/**
 * 山海食笺 - 桌面版内置本地服务
 * 与 server/nas-server.mjs 接口保持一致（静态资源 + SPA 回退 + /api/state + /api/upload + /uploads）。
 * 默认仅监听 127.0.0.1，不暴露到局域网，也不会触发 Windows 防火墙弹窗。
 * 上传图片由前端 canvas 预先压缩为 WebP（最大 1152px），因此服务端直接安全落盘即可，无需原生 sharp 依赖。
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const zlib = require('node:zlib');

const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
};

const COMPRESSIBLE = new Set(['.html', '.js', '.mjs', '.css', '.json', '.webmanifest', '.svg']);

function startLocalServer(options) {
  const {
    distDir: rawDistDir,
    dataDir: rawDataDir,
    host = '127.0.0.1',
    preferredPort = 18088,
  } = options || {};

  const DIST_DIR = path.resolve(rawDistDir);
  const DATA_DIR = path.resolve(rawDataDir);
  const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
  const STATE_FILE = path.join(DATA_DIR, 'family-state.json');

  fs.mkdirSync(UPLOADS_DIR, { recursive: true });

  function sendJson(res, status, payload) {
    const body = Buffer.from(JSON.stringify(payload));
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Length': body.length,
    });
    res.end(body);
  }

  function readBody(req, maxBytes) {
    return new Promise((resolve, reject) => {
      const chunks = [];
      let total = 0;
      let settled = false;
      req.on('data', (chunk) => {
        if (settled) return;
        total += chunk.length;
        if (total > maxBytes) {
          settled = true;
          const err = new Error('PAYLOAD_TOO_LARGE');
          reject(err);
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });
      req.on('end', () => {
        if (!settled) {
          settled = true;
          resolve(Buffer.concat(chunks));
        }
      });
      req.on('error', (err) => {
        if (!settled) {
          settled = true;
          reject(err);
        }
      });
    });
  }

  function safeJoin(root, urlPath) {
    let decoded;
    try {
      decoded = decodeURIComponent(String(urlPath || '').split('?')[0]);
    } catch {
      return null;
    }
    const clean = path
      .normalize(decoded)
      .replace(/^(\.\.[/\\])+/, '')
      .replace(/^[/\\]+/, '');
    const full = path.resolve(root, clean);
    if (full !== root && !full.startsWith(root + path.sep)) return null;
    return full;
  }

  function readStateFile() {
    if (!fs.existsSync(STATE_FILE)) return null;
    try {
      return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    } catch {
      return null;
    }
  }

  function writeStateAtomic(stateObj) {
    const tmp = `${STATE_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(stateObj, null, 2), 'utf8');
    fs.renameSync(tmp, STATE_FILE);
  }

  function serveFile(req, res, filePath, cacheControl) {
    const ext = path.extname(filePath).toLowerCase();
    const mime = MIME_MAP[ext] || 'application/octet-stream';
    const stat = fs.statSync(filePath);
    const etag = `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;

    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304, { ETag: etag, 'Cache-Control': cacheControl });
      res.end();
      return;
    }

    const headers = {
      'Content-Type': mime,
      'Cache-Control': cacheControl,
      ETag: etag,
      'X-Content-Type-Options': 'nosniff',
    };

    if (req.method === 'HEAD') {
      res.writeHead(200, { ...headers, 'Content-Length': stat.size });
      res.end();
      return;
    }

    const acceptGzip = String(req.headers['accept-encoding'] || '').includes('gzip');
    const shouldGzip = acceptGzip && COMPRESSIBLE.has(ext) && stat.size > 1024;

    if (shouldGzip) {
      headers['Content-Encoding'] = 'gzip';
      res.writeHead(200, headers);
      fs.createReadStream(filePath)
        .pipe(zlib.createGzip({ level: 6 }))
        .pipe(res);
    } else {
      headers['Content-Length'] = stat.size;
      res.writeHead(200, headers);
      fs.createReadStream(filePath).pipe(res);
    }
  }

  const server = http.createServer(async (req, res) => {
    const method = req.method || 'GET';
    const urlPath = (req.url || '/').split('?')[0];

    try {
      if (urlPath === '/api/health' && method === 'GET') {
        return sendJson(res, 200, {
          ok: true,
          service: 'shanhai-shijian',
          mode: 'desktop',
          dataDir: DATA_DIR,
          time: new Date().toISOString(),
        });
      }

      if (urlPath === '/api/state' && method === 'GET') {
        const state = readStateFile();
        return sendJson(res, 200, { ok: true, state });
      }

      if (urlPath === '/api/state' && method === 'PUT') {
        const raw = await readBody(req, 20 * 1024 * 1024);
        let parsed;
        try {
          parsed = JSON.parse(raw.toString('utf8'));
        } catch {
          return sendJson(res, 400, { ok: false, error: 'Malformed JSON' });
        }
        if (!parsed || typeof parsed !== 'object' || parsed.version !== 3) {
          return sendJson(res, 400, { ok: false, error: 'Invalid state schema' });
        }
        const incomingUpdatedAt = typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now();
        const existing = readStateFile();
        if (existing && typeof existing.updatedAt === 'number' && existing.updatedAt > incomingUpdatedAt) {
          return sendJson(res, 409, { ok: false, error: 'Stale state', state: existing });
        }
        const nextState = { ...parsed, updatedAt: incomingUpdatedAt };
        writeStateAtomic(nextState);
        return sendJson(res, 200, { ok: true, updatedAt: nextState.updatedAt });
      }

      if (urlPath === '/api/upload' && method === 'POST') {
        const raw = await readBody(req, 12 * 1024 * 1024);
        let parsed;
        try {
          parsed = JSON.parse(raw.toString('utf8'));
        } catch {
          return sendJson(res, 400, { ok: false, error: 'Malformed JSON' });
        }
        const dataUrl = String(parsed?.dataUrl || '');
        const match = dataUrl.match(/^data:image\/(webp|jpeg|jpg|png);base64,([A-Za-z0-9+/=]+)$/);
        if (!match) {
          return sendJson(res, 400, { ok: false, error: 'Only webp/jpeg/png data URLs allowed' });
        }
        const rawExt = match[1] === 'jpeg' || match[1] === 'jpg' ? 'jpg' : match[1];
        const buf = Buffer.from(match[2], 'base64');
        if (buf.length > 8 * 1024 * 1024) {
          return sendJson(res, 413, { ok: false, error: 'Image too large (max 8MB)' });
        }
        const id = `dish-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
        const outName = `${id}.${rawExt}`;
        fs.writeFileSync(path.join(UPLOADS_DIR, outName), buf);
        return sendJson(res, 200, { ok: true, url: `/uploads/${outName}` });
      }

      if (urlPath.startsWith('/uploads/') && method === 'GET') {
        const target = safeJoin(UPLOADS_DIR, urlPath.replace(/^\/uploads\//, ''));
        if (!target || !fs.existsSync(target) || !fs.statSync(target).isFile()) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        return serveFile(req, res, target, 'public, max-age=31536000, immutable');
      }

      if (method !== 'GET' && method !== 'HEAD') {
        res.writeHead(405);
        res.end('Method not allowed');
        return;
      }

      let filePath = safeJoin(DIST_DIR, urlPath === '/' ? 'index.html' : urlPath);
      if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        if (/\.(webp|png|jpg|jpeg|svg|js|css|woff2?|ico|json|webmanifest)$/i.test(urlPath)) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        filePath = path.join(DIST_DIR, 'index.html');
      }

      const base = path.basename(filePath);
      const cacheControl =
        base === 'index.html' || base === 'sw.js' || base === 'manifest.webmanifest'
          ? 'no-cache'
          : urlPath.startsWith('/assets/')
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=3600';

      return serveFile(req, res, filePath, cacheControl);
    } catch (err) {
      if (err && err.message === 'PAYLOAD_TOO_LARGE') {
        if (!res.headersSent) sendJson(res, 413, { ok: false, error: 'Payload too large' });
        return;
      }
      console.error('[desktop server error]', err);
      if (!res.headersSent) {
        sendJson(res, 500, { ok: false, error: 'Internal server error' });
      }
    }
  });

  server.keepAliveTimeout = 65000;

  function listenOn(port) {
    return new Promise((resolve, reject) => {
      const onError = (err) => {
        server.off('listening', onListening);
        reject(err);
      };
      const onListening = () => {
        server.off('error', onError);
        const addr = server.address();
        resolve(typeof addr === 'object' && addr ? addr.port : port);
      };
      server.once('error', onError);
      server.once('listening', onListening);
      server.listen(port, host);
    });
  }

  return (async () => {
    let port;
    try {
      port = await listenOn(preferredPort);
    } catch (err) {
      if (err && err.code === 'EADDRINUSE') {
        port = await listenOn(0);
      } else {
        throw err;
      }
    }
    return {
      server,
      port,
      url: `http://${host}:${port}`,
      dataDir: DATA_DIR,
      close: () =>
        new Promise((resolve) => {
          try {
            server.close(() => resolve());
            if (typeof server.closeAllConnections === 'function') {
              server.closeAllConnections();
            }
            setTimeout(resolve, 1500).unref?.();
          } catch {
            resolve();
          }
        }),
    };
  })();
}

module.exports = { startLocalServer };
