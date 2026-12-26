const { app, BrowserWindow, Menu, shell, dialog, session } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { startLocalServer } = require('./server.cjs');
const { registerDesktop } = require('./data-ipc.cjs');
const { recover } = require('./archive.cjs');

app.setName('山海食笺');
app.commandLine.appendSwitch('lang', 'zh-CN');

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
  return;
}

let mainWindow = null;
let localService = null;
let isQuitting = false;
registerDesktop({ window: () => mainWindow, service: () => localService });

function resolveDistDir() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'dist');
  }
  const local = path.resolve(__dirname, '..', 'desktop-dist');
  return fs.existsSync(path.join(local,'index.html')) ? local : path.resolve(__dirname, '..', 'dist');
}

function buildAppMenu() {
  const template = [
    {
      label: '文件',
      submenu: [
        {
          label: '重新加载页面',
          accelerator: 'CmdOrCtrl+R',
          click: () => mainWindow && mainWindow.webContents.reload(),
        },
        { type: 'separator' },
        {
          label: '退出',
          accelerator: 'Alt+F4',
          click: () => app.quit(),
        },
      ],
    },
    {
      label: '视图',
      submenu: [
        { label: '放大', role: 'zoomIn' },
        { label: '缩小', role: 'zoomOut' },
        { label: '实际大小', role: 'resetZoom' },
        { type: 'separator' },
        {
          label: '全屏显示',
          accelerator: 'F11',
          click: () => {
            if (mainWindow) mainWindow.setFullScreen(!mainWindow.isFullScreen());
          },
        },
        {
          label: '开发者工具',
          accelerator: 'F12',
          click: () => mainWindow && mainWindow.webContents.toggleDevTools(),
        },
      ],
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '打开本机数据保存目录',
          click: () => {
            const dir = localService ? localService.dataDir : path.join(app.getPath('userData'), 'data');
            shell.openPath(dir);
          },
        },
        {
          label: '关于山海食笺',
          click: () => {
            if (!mainWindow) return;
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: '关于山海食笺',
              message: '山海食笺 · Windows 桌面版 v' + app.getVersion(),
              detail:
                '中华家常菜与食养五卷志。食谱、字体与图片均已内置，离线可用。\n\n收藏、采买、私房菜与照片保存在本机。换机前请在设置中导出备份。',
              buttons: ['好的'],
            });
          },
        },
      ],
    },
  ];
  return Menu.buildFromTemplate(template);
}

function createWindow(serverUrl) {
  const origin = new URL(serverUrl).origin;

  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 980,
    minHeight: 640,
    title: '山海食笺 — 中华家常菜与食养五卷志',
    backgroundColor: '#F6F1E7',
    autoHideMenuBar: true,
    show: false,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      autoplayPolicy: 'no-user-gesture-required',
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  Menu.setApplicationMenu(buildAppMenu());

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    try {
      if (new URL(url).origin === origin) return { action: 'deny' };
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    } catch {}
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    try {
      if (new URL(url).origin !== origin) {
        event.preventDefault();
        if (/^https?:\/\//i.test(url)) shell.openExternal(url);
      }
    } catch {
      event.preventDefault();
    }
  });

  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F5' && !input.control && !input.meta && !input.alt) {
      event.preventDefault();
      mainWindow.webContents.reload();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  const win = mainWindow;
  let committed = false;
  win.webContents.once('dom-ready', () => { committed = true; });
  async function open(retry) {
    try { await win.loadURL(serverUrl); }
    catch (err) {
      // A reload or shutdown can interrupt loadURL even after DOM ready.
      if (isQuitting || win.isDestroyed() || committed || err.code === 'ERR_ABORTED') return;
      if (retry) return setTimeout(() => {
        if (!isQuitting && !win.isDestroyed() && !committed && !win.webContents.isLoadingMainFrame()) open(false);
      }, 350);
      dialog.showErrorBox('山海食笺启动失败', `页面加载出错：${err.message}`);
    }
  }
  open(true);
}

// 1.0 kept preferences in localStorage, scoped to the last loopback port.
// Use only the old app's own cache index as a hint, never connect to that address.
function upgradePort() {
  const root = app.getPath('userData');
  if (fs.existsSync(path.join(root,'data','desktop-preferences.json'))) return 18088;
  try {
    const dir = path.join(root,'Service Worker','CacheStorage');
    const indexes = fs.readdirSync(dir).map(d => path.join(dir,d,'index.txt'))
      .filter(f => fs.existsSync(f)).sort((a,b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
    for (const file of indexes) {
      const idx = fs.readFileSync(file,'latin1');
      const port = Number(idx.match(/http:\/\/127\.0\.0\.1:(\d+)/)?.[1]);
      if (idx.includes('shanhai-shijian-') && port >= 1024 && port <= 65535) return port;
    }
  } catch { /* No compatible old cache. */ }
  return 18088;
}

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.whenReady().then(async () => {
  const distDir = resolveDistDir();
  if (!fs.existsSync(path.join(distDir, 'index.html'))) {
    dialog.showErrorBox(
      '未找到页面资源',
      `找不到 index.html：\n${distDir}\n\n请先执行 npm run build 生成 dist 后再打包。`
    );
    app.quit();
    return;
  }

  try {
    recover(path.join(app.getPath('userData'), 'data'));
    localService = await startLocalServer({
      distDir,
      dataDir: path.join(app.getPath('userData'), 'data'),
      host: '127.0.0.1',
      preferredPort: upgradePort(),
    });
  } catch (err) {
    dialog.showErrorBox('本地服务启动失败', String(err && err.message ? err.message : err));
    app.quit();
    return;
  }

  // Retire the old web build's offline cache without touching user preferences.
  await session.defaultSession.clearStorageData({
    origin: new URL(localService.url).origin, storages: ['serviceworkers', 'cachestorage']
  }).catch(err => console.warn(err.message));
  createWindow(localService.url);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0 && localService) {
      createWindow(localService.url);
    }
  });
});

app.on('before-quit', (event) => {
  if (isQuitting || !localService) return;
  isQuitting = true;
  event.preventDefault();
  const svc = localService;
  svc.close().finally(() => app.quit());
});

app.on('window-all-closed', () => {
  app.quit();
});
