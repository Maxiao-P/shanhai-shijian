// Inspect real installer payloads without applying NSIS registry or shortcut changes.
// Usage: node desktop/qa/accept.cjs [--baseline] [--unpacked | --dev]   (Windows x64)
// Requires the project's Playwright-core QA cache and Electron Builder's cached 7za.
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const {spawn, execFileSync} = require('node:child_process');
const assert = require('node:assert/strict');
const net = require('node:net');
const { _electron } = require('../../scripts/.cache/qa/node_modules/playwright-core');
const base = path.resolve(__dirname,'../..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'sj-accept-'));
const flags = new Set(process.argv.slice(2));
const fixture = path.join(tmp,'upgrade-profile');
const env = {...process.env};
delete env.NODE_OPTIONS;
delete env.ELECTRON_RUN_AS_NODE;
const results = [];
const check = (step,info={}) => {
  const record={step,...info};
  console.log(JSON.stringify(record));
  results.push(record);
  fs.writeFileSync(path.join(tmp,'report.json'),JSON.stringify(results,null,2))
};
function extract(version){
  if(flags.has('--dev') && version!=='1.0.0'){
    assert(fs.existsSync(path.join(base,'desktop-dist','index.html')),'Build desktop-dist first');
    return path.join(base,'desktop','node_modules','electron','dist','electron.exe')
  }
  if(flags.has('--unpacked')||flags.has('--dev')) return path.join(base,'desktop',version==='1.0.0'?'release':'release-'+version,'win-unpacked','山海食笺.exe')
  const cache = path.join(os.homedir(),'AppData','Local','electron-builder','Cache');
  const tool = fs.readdirSync(cache,{recursive:true}).find(p=>/^7zip@.*[\\/]7za\.exe$/.test(p));
  assert(tool,'7za absent from electron-builder cache');
  const file = path.join(base,'桌面版EXE','山海食笺-'+version+'-安装版.exe');
  assert(fs.existsSync(file),'Missing '+file);
  const dir=path.join(tmp,version);
  execFileSync(path.join(cache,tool),['x','-bd','-y','-o'+dir,file],{windowsHide:true,stdio:'pipe'});
  check('extract '+version,{bytes:fs.statSync(file).size});
  return path.join(dir,'山海食笺.exe');
}
const argsFor=(dir,exe)=>['--user-data-dir='+dir,'--disable-background-networking','--no-first-run','--disable-component-update',
  ...(path.basename(exe)==='electron.exe'?[path.join(base,'desktop')]:[])];
const intro = '#shanhai-intro[open]';
const reading = '#reading[open]';
async function run(exe,profile,name,fn){
  const errors=[];
  const t=Date.now();
  assert(profile.startsWith(tmp+path.sep),'No access to installed profile');
  const electron=await _electron.launch({executablePath:exe,args:argsFor(profile,exe),env,timeout:20000,cwd:path.dirname(exe)});
  try{
    const data=await electron.evaluate(({app})=>({path:app.getPath('userData'),version:app.getVersion()}));
    assert.equal(fs.realpathSync(data.path),fs.realpathSync(profile));
    const p=await electron.firstWindow({timeout:12000});
    p.setDefaultTimeout(5000);
    p.on('pageerror',e=>errors.push(e.message));
    await p.waitForURL(/^http:\/\/127\.0\.0\.1:/,{waitUntil:'domcontentloaded'});
    const port=Number(new URL(p.url()).port);
    await p.locator('#reading').waitFor({state:'attached'});
    const elapsed=Date.now()-t;
    await fn({p,electron,port,t,elapsed,version:data.version,profile,exe});
    assert.deepEqual(errors,[]);
    check(name,{version:data.version,port,readingMountedMs:elapsed,errors});
  } finally {await electron.close()}
}
const settings = async p=>{
  if(!await p.locator(reading).isVisible())await p.locator('button[aria-label="阅读与显示"]:visible').first().click();
  await p.locator(reading).waitFor();
};
const choice = async(p,label,option)=>{
  const row = p.locator('#reading .v-line').filter({hasText:label});
  await row.getByRole('button',{name:option,exact:true}).click();
}
const display = p=>p.evaluate(()=>JSON.parse(localStorage.getItem('sj-display')));
async function baseline({p,version,profile}){
  assert.equal(version,'1.0.0');
  await settings(p);
  await choice(p,'字号','较大');
  await p.locator(reading).getByText('完成',{exact:true}).click();
  assert.equal((await display(p)).size,18);
  const payload=await p.evaluate(async()=>{
    const call=async(url,method,data)=> {
      const r=await fetch(url,{method,headers:{'content-type':'application/json'},body:JSON.stringify(data)});
      if(!r.ok)throw Error('Fixture failed '+r.status);
      return r.json();
    }
    const canvas=document.createElement('canvas');
    canvas.width=10;canvas.height=10;
    const pic=await call('/api/upload','POST',{dataUrl:canvas.toDataURL()});
    const dish='bj-congbao-yangrou';
    const custom={
      id:'custom-qa-01',isCustom:true,createdAt:Date.now(),name:'QA 私房菜',pinyin:'qa',summary:'样例',
      volume:'home',mealRole:'veg',category:'dish',cuisineId:'beijing',subTag:'家常',
      prepTime:1,cookTime:1,servings:2,difficulty:'新手快手',flavorProfile:{spicy:0},
      keyIngredients:[],chefTips:[],image:pic.url,
      ingredients:[{group:'主料',items:[{name:'清水',amount:1,unit:'杯'}]}],
      steps:[{title:'倒入杯中',instruction:'完成'}]
    };
    const shopping={id:'qa',recipeId:dish,recipeName:'葱爆羊肉',name:'大葱',amount:1,unit:'根',checked:true};
    const state={version:3,updatedAt:Date.now(),savedIds:[dish],customRecipes:[custom],shoppingItems:[shopping],notes:{[dish]:{note:'QA 独立样例',cookedCount:3}},avoidTags:['offal'],weeklyPlan:Object.fromEntries(['mon','tue','wed','thu','fri','sat','sun'].map(k=>[k,{lunch:[],dinner:[]}]))};
    await call('/api/state','PUT',state);
    return pic.url;
  });
  assert.match(payload,/^\/uploads\/dish-[\w-]+\.png$/);
  assert(fs.existsSync(path.join(profile,'data',payload)));
  await p.reload();
  await p.locator('button[aria-label*="收藏 1"]').first().waitFor({state:'attached'});
  assert.equal((await display(p)).size,18);
  check('旧版测试档案已保存',{photo:payload});
}
async function main(){
  console.log('临时测试目录',tmp);
  const old = extract('1.0.0');
  await run(old,fixture,'原版启动与资料持久化',baseline);
  if(flags.has('--baseline'))return;
  const next = extract(require('../package.json').version);
  await upgradeTests(next)
}
main().catch(e=>{console.error(e);process.exitCode=1});

async function upgradeTests(executable){
  const archive = path.join(tmp,'测试资料.shanhai');
  const fresh = path.join(tmp,'new-profile');
  const verifySaved = async p=>{
    await p.locator('button[aria-label*="收藏 1"]').first().waitFor({state:'attached'});
    const snapshot = await p.evaluate(async()=>{
      const {state}=await (await fetch('/api/state')).json();
      const image=await fetch(state.customRecipes[0].image);
      return {state,photo:image.ok && image.headers.get('content-type')==='image/png'};
    });
    const {state,photo}=snapshot;
    assert.deepEqual(state.savedIds,['bj-congbao-yangrou']);
    assert.equal(state.notes[state.savedIds[0]].note,'QA 独立样例');
    assert.equal(state.customRecipes[0].name,'QA 私房菜');
    assert.equal(state.shoppingItems[0].checked,true);
    assert.deepEqual(state.avoidTags,['offal']);
    assert(photo);
  };
  const waitOpen = async p=>p.locator(intro).waitFor({timeout:3000});
  const waitEnd = async p=>p.locator(intro).waitFor({state:'hidden',timeout:6000});
  async function skip(p,key='Escape'){
    await waitOpen(p);
    if(key==='mouse')await p.mouse.click(150,150);
    else await p.keyboard.press(key);
    await waitEnd(p);
    assert(!await p.locator('.recipe-detail:visible').count());
  }
  const closeSettings = p=>p.locator(reading).getByRole('button',{name:'完成',exact:true}).click();
  const play = p=>p.locator(reading).getByRole('button',{name:/重播山海赴宴/}).click();
  const dialogFixtures=async (electron,file,confirm=true)=>{
    // Only stub native chooser dialogs in this isolated Electron process.
    await electron.evaluate(({dialog},{file,confirm})=>{
      dialog.showSaveDialog=async()=>({canceled:false,filePath:file});
      dialog.showOpenDialog=async()=>({canceled:false,filePaths:[file]});
      dialog.showMessageBox=async()=>({response:confirm?1:0,checkboxChecked:false});
    },{file,confirm});
  };
  let prefPort;
  await run(executable,fixture,'升级保留档案、设置和照片；退出开屏与重播',async({p,port,electron,version})=>{
    assert.equal(version,require('../package.json').version);
    prefPort=port;
    assert.equal((await display(p)).size,18);
    await skip(p);
    await verifySaved(p);
    await settings(p);
    await choice(p,'字号','特大');
    await choice(p,'青瓷音效','关');
    await play(p);
    await skip(p,'mouse');
    await p.locator(reading).waitFor();
    await choice(p,'启动时播放','关');
    await closeSettings(p);
    await dialogFixtures(electron,archive);
    const backup=await p.evaluate(()=>window.shanhaiDesktop.backup());
    assert.equal(backup.ok,true,backup.message);
    assert(fs.statSync(archive).size>100);
    check('导出备份',{bytes:fs.statSync(archive).size});
    await p.evaluate(()=>window.scrollTo({top:650,behavior:'instant'}));
    const scroll=await p.evaluate(()=>scrollY);
    assert(scroll>0);
    await electron.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].minimize());
    const code=await new Promise((resolve,reject)=>{
      const child=spawn(executable,argsFor(fixture,executable),{env,stdio:'ignore',windowsHide:true});
      const timer=setTimeout(()=>{child.kill();reject(new Error('Second instance did not exit'))},8000);
      child.once('exit',n=>{clearTimeout(timer);resolve(n)});
      child.once('error',reject);
    });
    assert.equal(code,0);
    await p.waitForTimeout(350);
    assert.equal(await electron.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().filter(w=>w.isVisible()&&!w.isMinimized()).length),1);
    assert(Math.abs(await p.evaluate(()=>scrollY)-scroll)<=1);
    assert(!await p.locator(intro).count());
    check('重复启动还原主窗口并保留滚动位置');
  });
  const hold=net.createServer(s=>s.destroy());
  await new Promise((ok,fail)=>hold.once('error',fail).listen(prefPort,'127.0.0.1',ok));
  try{
    await run(executable,fixture,'本机端口切换后保留设置和资料',async({p,port})=>{
      assert.notEqual(port,prefPort);
      await p.waitForTimeout(700);
      assert(!await p.locator(intro).count());
      assert.equal((await display(p)).size,22);
      await verifySaved(p);
      await settings(p);
      await choice(p,'启动时播放','开');
      await choice(p,'动态效果','减少');
      await closeSettings(p);
    });
  }finally{hold.close()}
  await run(executable,fixture,'减少动态效果优先，并切回标准播放',async({p})=>{
    await p.waitForTimeout(700);
    assert(!await p.locator(intro).count());
    assert((await display(p)).quiet);
    await settings(p);
    await choice(p,'动态效果','跟随系统');
    await choice(p,'青瓷音效','开');
    await closeSettings(p);
  });
  await run(executable,fresh,'全新档案、完整播放与换机还原',async({p,electron,t})=>{
    await waitOpen(p);
    const start=Date.now();
    await p.screenshot({path:path.join(tmp,'intro.png')});
    await waitEnd(p);
    check('开屏时间采样',{observedIntroMs:Date.now()-start,launchToHomeMs:Date.now()-t});
    assert(Date.now()-start>1200);
    await p.locator('.volume-cover h1').first().waitFor();
    await p.screenshot({path:path.join(tmp,'home.png')});
    const readState = ()=>p.evaluate(async()=>(await (await fetch('/api/state')).json()).state);
    const blank=await readState();
    assert(!blank?.savedIds?.length);
    const invalid=path.join(tmp,'损坏备份.shanhai');
    fs.writeFileSync(invalid,fs.readFileSync(archive).subarray(0,100));
    await dialogFixtures(electron,invalid);
    const failure=await p.evaluate(()=>window.shanhaiDesktop.restore());
    assert.equal(failure.ok,false);
    assert.deepEqual(await readState(),blank);
    await dialogFixtures(electron,archive,false);
    assert.equal((await p.evaluate(()=>window.shanhaiDesktop.restore())).ok,false);
    assert.deepEqual(await readState(),blank);
    await dialogFixtures(electron,archive,true);
    const [result]=await Promise.all([
      p.evaluate(()=>window.shanhaiDesktop.restore()),
      p.waitForEvent('domcontentloaded',{timeout:6000})
    ]);
    assert.equal(result.ok,true,result.message);
    await verifySaved(p);
    assert.equal((await display(p)).size,22);
    assert(!await p.locator(intro).count());
    check('无效备份、取消与正常恢复');
  });
  await run(executable,fresh,'恢复后重启保留资料',async({p})=>{
    await verifySaved(p);
    assert.equal((await display(p)).size,22);
    assert(!await p.locator(intro).count());
  });
}
