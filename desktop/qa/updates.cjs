const {_electron}=require('../../scripts/.cache/qa/node_modules/playwright-core');
const assert=require('node:assert/strict'),fs=require('fs'),os=require('os'),path=require('path');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'sj-update-'));
const current=require('../package.json').version;
const next='1.1.3';
const exe=process.argv.includes('--packaged')?path.resolve('desktop/release-'+current+'/win-unpacked/山海食笺.exe'):require('../node_modules/electron');
async function run(kind){
 const env={...process.env};
 delete env.ELECTRON_RUN_AS_NODE;
 delete env.NODE_OPTIONS;
 if(kind==='Portable')env.PORTABLE_EXECUTABLE_DIR=root;
 const profile=path.join(root,kind);
 const args=['--user-data-dir='+profile,...(path.basename(exe)==='electron.exe'?[path.resolve('desktop')]:[])];
 const app=await _electron.launch({args,executablePath:exe,env,timeout:20000});
 try{
  const p=await app.firstWindow();
  p.setDefaultTimeout(16000);
  p.on('pageerror',e=>console.error('renderer',e.message));
  await p.waitForSelector('.sj-update',{state:'attached'});
  await p.keyboard.press('Escape');
  const info=await p.evaluate(()=>window.shanhaiDesktop.update('info'));
  assert.equal(info.current,current);assert.equal(info.portable,kind==='Portable');
  if(kind==='live'){
    const result=await p.evaluate(()=>window.shanhaiDesktop.update('check'));
    console.log('GitHub',result);
    assert(!result.error&&!result.offer);
    return;
  }
  await app.evaluate(({app,net},{root,next})=>{
    app.setPath('downloads',root);
    global.count=0;
    global.fixture='normal';
    net.fetch=async(url,options)=>{
      if(global.fixture==='offline')throw Error('offline');
      if(url.includes('/releases/latest')){
        global.count++;
        return Response.json({tag_name:'v'+next,prerelease:false,draft:false,body:'新增测试菜谱',assets:['Setup','Portable'].map(kind=>{
          const name='Shanhai-Shijian-'+next+'-'+kind+'.exe';
          return {name,size:3,state:'uploaded',browser_download_url:'https://github.com/Maxiao-P/shanhai-shijian/releases/download/v'+next+'/'+name,
          digest:'sha256:ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'};
        })});
      }
      global.file=url;
      if(global.fixture==='cancel')return new Promise((_,reject)=>options.signal.addEventListener('abort',()=>reject(Error('stop'))));
      return new Response(global.fixture==='bad'?'bad':'abc');
    }
  },{root,next});
  if(kind==='Setup'){
    await p.locator('.sj-new-version button').first().click();
    await p.evaluate(()=>window.shanhaiDesktop.update('auto'));
    assert.equal(await app.evaluate(()=>global.count),1);
  }else{
    await p.locator('button[aria-label="阅读与显示"]:visible').first().click();
    await p.getByRole('button',{name:'检查更新',exact:true}).click();
  }
  const panel=p.locator('.sj-update');
  const dl=panel.getByRole('button',{name:/下载(安装|绿色)版/});
  await dl.waitFor();
  await panel.evaluate(el=>el.scrollIntoView({block:'end'}));
  await p.screenshot({path:path.join(__dirname,'update-'+kind+'.png')});
  const mode=v=>app.evaluate((_,v)=>global.fixture=v,v);
  await mode('bad');await dl.click();
  await panel.getByText(/文件校验失败/).waitFor();
  await mode('cancel');await dl.click();await panel.getByText('取消下载').click();
  await panel.getByText(/已取消下载/).waitFor();
  await mode('normal');await dl.click();
  await panel.getByText(/SHA-256 校验通过/).waitFor();
  assert((await app.evaluate(()=>global.file)).endsWith(kind+'.exe'));
  const files=fs.readdirSync(root,{recursive:true}).filter(s=>s.endsWith('.exe')||s.endsWith('.part'));
  assert(!files.some(x=>x.endsWith('.part')));
  const filename=path.join(root,files.find(x=>x.endsWith(kind+'.exe')));
  assert.equal(fs.readFileSync(filename,'utf8'),'abc');
  assert.match(fs.readFileSync(filename+':Zone.Identifier','utf8'),/ZoneId=3/);
  await mode('offline');await panel.getByText('检查更新',{exact:true}).click();
  await panel.getByText(/暂时无法检查更新/).waitFor();
  await panel.getByRole('button',{name:'关',exact:true}).click();
  await p.waitForFunction(()=>document.querySelector('.sj-update .v-line button:last-child').getAttribute('aria-pressed')==='true');
  await p.reload();await p.waitForSelector('.sj-update',{state:'attached'});
  assert.equal((await p.evaluate(()=>window.shanhaiDesktop.update('info'))).auto,false);
  console.log('PASS',kind,'notice, download, digest, cancel, offline, persistent opt-out');
 }finally{await app.close()}
}
(async()=>{console.log(root);for(const kind of (process.argv.includes('--live')?['live']:['Setup','Portable']))await run(kind)})().catch(e=>{console.error(e);process.exitCode=1})