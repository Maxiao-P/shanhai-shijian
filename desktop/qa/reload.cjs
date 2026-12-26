const { _electron }=require('../../scripts/.cache/qa/node_modules/playwright-core')
const fs=require('fs'),os=require('os'),path=require('path'),assert=require('node:assert/strict')
;(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sj-reload-'))
 const env={...process.env}
 delete env.ELECTRON_RUN_AS_NODE
 delete env.NODE_OPTIONS
 const app=await _electron.launch({executablePath:path.resolve('desktop/release-'+require('../package.json').version+'/win-unpacked/山海食笺.exe'),args:['--user-data-dir='+dir],env})
 try{
  await app.evaluate(({dialog})=>{global.errors=[];dialog.showErrorBox=(...args)=>global.errors.push(args)})
  const p=await app.firstWindow()
  p.setDefaultTimeout(12000)
  await p.locator('#shanhai-intro').waitFor()
  for(const [width,height] of [[1366,768],[1920,1080],[2560,1080],[3840,2160]]){
   await p.setViewportSize({width,height})
   await p.emulateMedia({colorScheme:width===2560?'dark':'light'})
   await Promise.all([p.waitForEvent('domcontentloaded'),app.evaluate(({BrowserWindow})=>{
     const wc=BrowserWindow.getAllWindows()[0].webContents
     wc.sendInputEvent({type:'keyDown',keyCode:'F5'})
     wc.sendInputEvent({type:'keyUp',keyCode:'F5'})
   })])
   await p.locator('#shanhai-intro canvas').waitFor()
   await p.waitForFunction(()=>!document.documentElement.hasAttribute('data-opening'))
   const a=await p.locator('#shanhai-intro .imprint').boundingBox()
   assert(a&&a.x>0&&a.x+a.width<width&&a.y+a.height<height)
   await p.keyboard.press('Escape')
   await p.locator('#hero-top img').first().waitFor()
   console.log(width,height,'PASS')
  }
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.reload()
  await p.locator('#hero-top img').first().waitFor()
  assert.equal(await p.locator('#shanhai-intro').count(),0)
  assert.deepEqual(await app.evaluate(()=>global.errors),[])
  console.log('PASS reduced motion, startup refresh, no native error boxes')
 }finally{await app.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
