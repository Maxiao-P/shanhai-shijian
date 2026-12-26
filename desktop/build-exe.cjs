/**
 * 一键打包脚本：cd desktop && npm run pack
 * 1. 清除 WorkBuddy / Electron 宿主注入的 ELECTRON_RUN_AS_NODE，避免 electron.exe 退化为纯 Node
 * 2. 保留已有 release 目录不移动、不删除，输出到独立目录 release-1.1.0
 * 3. 默认打包 NSIS 安装版，npm run pack:portable 独立构建绿色版
 * 4. 把成品复制到上级目录的「桌面版EXE」文件夹
 */
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const desktopDir = __dirname;
const portable = process.argv.includes('--portable');
const target = portable ? 'portable' : 'nsis';
const edition = portable ? '绿色版' : '安装版';
const output = require('./electron-builder.config.cjs').directories.output + (portable ? '-portable' : '');
const releaseDir = path.join(desktopDir, output);
const outDir = path.resolve(desktopDir, '..', '桌面版EXE');
const pkg = require('./package.json');

const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
if (!env.ELECTRON_BUILDER_BINARIES_MIRROR) {
  env.ELECTRON_BUILDER_BINARIES_MIRROR = 'https://npmmirror.com/mirrors/electron-builder-binaries/';
}

console.log('开始打包山海食笺 Windows x64 ' + edition);
const r = spawnSync(
  process.execPath,
  [path.join(desktopDir, 'node_modules', 'electron-builder', 'cli.js'), '--config', 'electron-builder.config.cjs', '--win', target, '--x64', '--config.directories.output=' + output],
  { cwd: desktopDir, env, stdio: 'inherit' }
);

if (r.status !== 0) {
  console.error('打包失败，退出码：', r.status);
  process.exit(r.status || 1);
}

fs.mkdirSync(outDir, { recursive: true });
const installerName = `山海食笺-${pkg.version}-${edition}.exe`;
const src = path.join(releaseDir, installerName);
const dst = path.join(outDir, installerName);
fs.copyFileSync(src, dst);
console.log('已输出成品：' + dst);
console.log('全部完成！成品目录：' + outDir);
