const fs = require('node:fs');
const path = require('node:path');

// Prefer the Electron zip already cached on this machine to avoid re-downloading ~145MB.
const localElectronZip = path.join(
  process.env.LOCALAPPDATA || '',
  'electron',
  'Cache',
  '81a88082f2544068e7b917dcf52b8e4cbfee1381073bb8b9f3c543b027d0dba5',
  'electron-v43.3.0-win32-x64.zip'
);

/** @type {import('electron-builder').Configuration} */
module.exports = {
  appId: 'com.shanhaishijian.desktop',
  productName: '山海食笺',
  executableName: '山海食笺',
  electronVersion: '43.3.0',
  ...(fs.existsSync(localElectronZip) ? { electronDist: localElectronZip } : {}),

  directories: {
    output: 'release-' + require('./package.json').version,
    buildResources: 'build',
  },

  files: [
    '*.cjs',
    '!build-exe.cjs',
    '!electron-builder.config.cjs',
    'preload.js',
    'package.json',
    'icon.png',
  ],

  extraResources: [
    {
      from: '../desktop-dist',
      to: 'dist',
      filter: ['**/*'],
    },
  ],

  asar: true,
  compression: 'normal',

  win: {
    icon: 'build/icon.png',
    target: [
      { target: 'nsis', arch: ['x64'] },
    ],
  },

  portable: {
    artifactName: '山海食笺-${version}-绿色版.${ext}',
    requestExecutionLevel: 'user',
  },
  nsis: {
    oneClick: false,
    perMachine: false,
    allowToChangeInstallationDirectory: true,
    allowElevation: true,
    createDesktopShortcut: true,
    createStartMenuShortcut: true,
    shortcutName: '山海食笺',
    uninstallDisplayName: '山海食笺',
    deleteAppDataOnUninstall: false,
    artifactName: '山海食笺-${version}-安装版.${ext}',
  },
};
