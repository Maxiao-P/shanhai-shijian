const {dialog, ipcMain} = require('electron');
const data = require('./archive.cjs');

function registerDesktop({window, service}) {
  const filters = [{ name:'山海食笺备份', extensions:['shanhai'] }];
  let working = false;
  let reported = false;

  function trusted(event) {
    const win = window();
    const frame = event.senderFrame;
    return service() && win && !win.isDestroyed() && frame && event.sender === win.webContents &&
      frame === win.webContents.mainFrame && new URL(frame.url).origin === service().url;
  }

  require('./updates.cjs').registerUpdates({window,trusted});

  function report() {
    if (reported) return;
    reported = true;
    dialog.showErrorBox('本机数据读写异常', '请检查磁盘剩余空间和数据目录权限，重启后再试。');
  }

  ipcMain.handle('desktop:ready', async event => {
    if (!trusted(event)) return;
    const win = window();
    if (!win.isVisible()) await new Promise(resolve => win.once('show', resolve));
  });
  ipcMain.on('desktop:load', event => {
    try { event.returnValue = trusted(event) ? data.snapshot(service().dataDir) : null; }
    catch { event.returnValue = null; report(); }
  });
  ipcMain.on('desktop:prefs', (event, {generation, prefs}) => {
    try { if (trusted(event)) data.flush(service().dataDir, {generation, prefs}); }
    catch { report(); }
  });
  ipcMain.on('desktop:close', (event, captured) => {
    try {
      if (trusted(event)) data.flush(service().dataDir, captured);
      event.returnValue = true;
    } catch { event.returnValue = false; report(); }
  });

  async function run(event, captured, operation) {
    if (!trusted(event) || working) return {ok:false, message:'请稍后重试。'};
    working = true;
    try {
      const root = service().dataDir;
      data.flush(root, captured);
      return await operation(root);
    } catch (e) {
      const message = e.code === 'ENOSPC' ? '空间不足，请清理磁盘后重试。' :
        /^[\u4e00-\u9fff]/.test(e.message) ? e.message : '操作未完成，请检查文件、照片和目录权限。';
      return { ok:false, message };
    } finally { working = false; }
  }
  const canceled = { ok:false, message:'已取消，本机记录未更改。' };
  ipcMain.handle('desktop:backup', (event, captured) => run(event, captured, async root => {
    const { canceled:abort, filePath } = await dialog.showSaveDialog(window(), {
      title:'保存本机备份（含私人照片，未加密）', filters,
      defaultPath:'山海食笺-' + new Date().toISOString().slice(0,10) + '.shanhai',
    });
    if (abort || !filePath) return canceled;
    data.create(root, filePath);
    return {ok:true, message:'已导出备份。文件未加密，请妥善保管。'};
  }));
  ipcMain.handle('desktop:restore', (event, captured) => run(event, captured, async root => {
    const { canceled:abort, filePaths } = await dialog.showOpenDialog(window(), {
      title:'选择自己的山海食笺备份', filters, properties:['openFile'],
    });
    if (abort || !filePaths.length) return canceled;
    const pack = data.inspect(filePaths[0]);
    const { state:s, photos } = pack;
    const {response} = await dialog.showMessageBox(window(), {
      type:'warning', title:'恢复本机数据', message:'将备份替换到当前电脑？',
      detail:new Date(pack.date).toLocaleString('zh-CN') + ' 的备份\n' +
        (s?.savedIds.length || 0)+' 道收藏，'+(s?.customRecipes.length || 0)+' 道私房菜，'+
        Object.keys(photos).length+' 张照片，'+(s?.shoppingItems.length || 0)+' 条采买记录。\n\n' +
        '本机记录和设置将被覆盖。旧数据会留在原数据目录旁的 data.before- 时间戳文件夹中。确认后应用会重新加载。',
      buttons:['取消','替换并恢复'], cancelId:0, defaultId:0, noLink:true,
    });
    if (response !== 1) return canceled;
    data.restore(root, pack);
    return {ok:true, message:'已恢复，正在重新加载。'};
  }));
}
module.exports = {registerDesktop};
