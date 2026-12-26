import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';

const PORT = Number(process.env.PORT || 8088);
const HOST = process.env.HOST || '0.0.0.0';
const DIST_DIR = path.resolve(process.env.DIST_DIR || path.join(process.cwd(), 'dist'));
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(process.cwd(), 'data'));
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const STATE_FILE = path.join(DATA_DIR, 'family-state.json');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Optional sharp for server-side WebP compression of uploaded family photos
let sharpMod = null;
try {
  const m = await import('sharp');
  sharpMod = m.default ?? m;
} catch {
  sharpMod = null;
}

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
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ico': 'image/x-icon',
};

const COMPRESSIBLE = new Set(['.html', '.js', '.mjs', '.css', '.json', '.webmanifest', '.svg']);

function sendJson(res, status, payload) {
  const body = Buffer.from(JSON.stringify(payload));
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': body.length,
  });
  res.end(body);
}

function readBody(req, maxBytes = 15 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function safeJoin(root, urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath.split('?')[0]);
  } catch {
    return null;
  }
  const clean = path.normalize(decoded).replace(/^(\.\.[/\\])+/, '');
  const full = path.join(root, clean);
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

  if (req.method === 'HEAD') {
    res.writeHead(200, {
      'Content-Type': mime,
      'Cache-Control': cacheControl,
      ETag: etag,
      'Content-Length': stat.size,
    });
    res.end();
    return;
  }

  const acceptGzip = String(req.headers['accept-encoding'] || '').includes('gzip');
  const shouldGzip = acceptGzip && COMPRESSIBLE.has(ext) && stat.size > 1024;

  const headers = {
    'Content-Type': mime,
    'Cache-Control': cacheControl,
    ETag: etag,
  };

  if (shouldGzip) {
    headers['Content-Encoding'] = 'gzip';
    res.writeHead(200, headers);
    fs.createReadStream(filePath).pipe(zlib.createGzip({ level: 6 })).pipe(res);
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
    // Health endpoint for Docker HEALTHCHECK
    if (urlPath === '/api/health' && method === 'GET') {
      return sendJson(res, 200, {
        ok: true,
        service: 'shanhai-shijian',
        dataDir: DATA_DIR,
        sharpReady: Boolean(sharpMod),
        time: new Date().toISOString(),
      });
    }

    // Family shared state read
    if (urlPath === '/api/state' && method === 'GET') {
      const state = readStateFile();
      return sendJson(res, 200, { ok: true, state });
    }

    // Family shared state write (atomic + optimistic timestamp conflict guard)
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
      const nextState = {
        ...parsed,
        updatedAt: incomingUpdatedAt,
      };
      writeStateAtomic(nextState);
      return sendJson(res, 200, { ok: true, updatedAt: nextState.updatedAt });
    }

    // Custom family recipe photo upload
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

      if (sharpMod) {
        const outName = `${id}.webp`;
        const outPath = path.join(UPLOADS_DIR, outName);
        await sharpMod(buf)
          .rotate()
          .resize(1152, 864, { fit: 'cover', position: 'center' })
          .webp({ quality: 86, effort: 4 })
          .toFile(outPath);
        return sendJson(res, 200, { ok: true, url: `/uploads/${outName}` });
      }

      const outName = `${id}.${rawExt}`;
      fs.writeFileSync(path.join(UPLOADS_DIR, outName), buf);
      return sendJson(res, 200, { ok: true, url: `/uploads/${outName}` });
    }

    // Serve uploaded family photos
    if (urlPath.startsWith('/uploads/') && method === 'GET') {
      const target = safeJoin(UPLOADS_DIR, urlPath.replace(/^\/uploads\//, ''));
      if (!target || !fs.existsSync(target) || !fs.statSync(target).isFile()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      return serveFile(req, res, target, 'public, max-age=31536000, immutable');
    }

    // Static assets & SPA fallback
    if (method !== 'GET' && method !== 'HEAD') {
      res.writeHead(405);
      res.end('Method not allowed');
      return;
    }

    let filePath = safeJoin(DIST_DIR, urlPath === '/' ? 'index.html' : urlPath);
    if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      // Missing image or asset should return 404 instead of HTML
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
        : urlPath.startsWith('/images/') || urlPath.startsWith('/icons/')
        ? 'public, no-cache'
        : 'public, max-age=3600';

    return serveFile(req, res, filePath, cacheControl);
  } catch (err) {
    if (err?.message === 'PAYLOAD_TOO_LARGE') {
      return sendJson(res, 413, { ok: false, error: 'Payload too large' });
    }
    console.error('[NAS SERVER ERR]', err);
    return sendJson(res, 500, { ok: false, error: 'Internal server error' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`山海食笺 NAS server listening on http://${HOST}:${PORT}`);
  console.log(`  dist:    ${DIST_DIR}`);
  console.log(`  data:    ${DATA_DIR}`);
  console.log(`  sharp:   ${Boolean(sharpMod)}`);
});
