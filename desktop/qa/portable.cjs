const {chromium}=require('../../scripts/.cache/qa/node_modules/playwright-core')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {spawn}=require('node:child_process')
const assert=require('node:assert/strict')
const wait=require('node:timers/promises').setTimeout
const root=fs.mkdtempSync(path.join(os.tmpdir(),'sj-portable-'))
const profile=path.join(root,'profile')
const filename='山海食笺-'+require('../package.json').version+'-绿色版.exe'
const env={...process.env}
delete env.ELECTRON_RUN_AS_NODE
delete env.NODE_OPTIONS
async function launch(file,first){
  const portFile=path.join(profile,'DevToolsActivePort')
  if(fs.existsSync(portFile)) fs.unlinkSync(portFile)
  const proc=spawn(file,['--user-data-dir='+profile,'--remote-debugging-port=0'],{env,windowsHide:true})
  const exit=new Promise(resolve=>proc.once('exit',resolve))
  for(let i=0;i<300&&!fs.existsSync(portFile)&&proc.exitCode===null;i++)await wait(100)
  const port=Number(fs.readFileSync(portFile,'utf8').split('\n')[0])
  const browser=await chromium.connectOverCDP('http://127.0.0.1:'+port)
  const ctx=browser.contexts()[0]
  const p=ctx.pages()[0]||await ctx.waitForEvent('page')
  try{
    await p.locator('#reading').waitFor({state:'attached',timeout:15000})
    assert(await p.evaluate(()=>!!window.shanhaiDesktop))
    const update=await p.evaluate(()=>window.shanhaiDesktop.update('info'))
    assert.equal(update.portable,true)
    assert.equal(update.current,require('../package.json').version)
    if(first){
      await p.locator('#shanhai-intro').waitFor({timeout:4500})
      await p.keyboard.press('Escape')
      await p.evaluate(()=>localStorage.setItem('sj-intro',JSON.stringify({enabled:false,sound:false})))
      await wait(1100)
      assert(fs.existsSync(path.join(profile,'data','desktop-preferences.json')))
    }else{
      await wait(500)
      assert.equal(await p.locator('#shanhai-intro').count(),0)
      assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('sj-intro')).enabled),false)
    }
    await p.locator('#hero-top img').first().evaluate(img=>img.decode())
    console.log('PASS',first?'portable startup and preference save':'moved executable and preference reload')
  }finally{
    await p.evaluate(()=>window.close()).catch(()=>{})
    await browser.close()
    await Promise.race([exit,wait(6000,null,{ref:false})])
    assert.equal(proc.exitCode,0)
  }
}
;(async()=>{
  const orig=path.resolve(__dirname,'../../桌面版EXE',filename)
  await launch(orig,true)
  const moved=path.join(root,'便携 测试.exe')
  fs.copyFileSync(orig,moved)
  await launch(moved,false)
  fs.unlinkSync(moved)
})().catch(e=>{console.error(e);process.exitCode=1})
