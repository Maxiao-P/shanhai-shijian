const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const { _electron }=require('../../scripts/.cache/qa/node_modules/playwright-core');
const net = require('node:net');

test('Electron: startup preferences, fallback port, backup and restore using a disposable profile',async()=>{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'sj-preference-test-'));
  const profile=path.join(tmp,'profile');
  const backupPath=path.join(tmp,'archive.shanhai');
  const env = {...process.env};
  delete env.ELECTRON_RUN_AS_NODE;
  delete env.NODE_OPTIONS;
  async function run(fn) {
    const app=await _electron.launch({args:[path.resolve(__dirname,'..'),'--user-data-dir='+profile,'--disable-background-networking'],executablePath:require('../node_modules/electron'),env});
    try {
      const p=await app.firstWindow();
      assert.equal(await app.evaluate(({app})=>app.getPath('userData')),profile);
      await p.waitForFunction(()=>window.shanhaiDesktop && localStorage.getItem('sj-display'),null,{timeout:6000});
      await Promise.race([p.evaluate(()=>window.shanhaiDesktop.ready()),new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout')),3000).unref())]);
      await app.evaluate(({dialog},f)=>{
        dialog.showSaveDialog=async()=>({canceled:false,filePath:f});
        dialog.showOpenDialog=async()=>({canceled:false,filePaths:[f]});
        dialog.showMessageBox=async()=>({response:1});
      },backupPath);
      await fn(p);
    } finally {await app.close();}
  }
  let port;
  await run(async p=>{
    port=Number(new URL(p.url()).port);
    await p.evaluate(()=>localStorage.setItem('sj-intro','sample'));
    const result=await p.evaluate(()=>window.shanhaiDesktop.backup());
    assert(result.ok,JSON.stringify(result));
    await p.evaluate(()=>localStorage.setItem('sj-intro','modified'));
    await p.reload();
    await p.waitForLoadState('domcontentloaded');
    assert.equal(await p.evaluate(()=>localStorage.getItem('sj-intro')),'modified');
  });
  const blocker = net.createServer();
  await new Promise((resolve,reject)=>blocker.on('error',reject).listen(port,'127.0.0.1',resolve));
  try {
    await run(async p=>{
      assert.notEqual(Number(new URL(p.url()).port),port);
      assert.equal(await p.evaluate(()=>localStorage.getItem('sj-intro')),'modified');
      const n=p.waitForEvent('domcontentloaded',{timeout:5000});
      const result=await p.evaluate(()=>window.shanhaiDesktop.restore());
      assert(result.ok,JSON.stringify(result));
      await n;
      assert.equal(await p.evaluate(()=>localStorage.getItem('sj-intro')),'sample');
    });
  } finally {blocker.close();}
  await run(async p=>assert.equal(await p.evaluate(()=>localStorage.getItem('sj-intro')),'sample'));
});