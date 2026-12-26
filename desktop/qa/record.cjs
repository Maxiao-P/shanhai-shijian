const {chromium}=require('../../scripts/.cache/qa/node_modules/playwright-core')
const {startLocalServer}=require('../server.cjs')
const fs=require('fs'),path=require('path'),os=require('os')
;(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sj-video-'))
 console.log(dir)
 const srv=await startLocalServer({distDir:path.resolve('desktop-dist'),dataDir:dir,host:'127.0.0.1',preferredPort:0})
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage({viewport:{width:1440,height:810}})
 page.on('pageerror',console.error)
 await page.addInitScript(()=>{
  const raf=requestAnimationFrame,timeout=setTimeout
  window.setTimeout=(fn,n,...args)=>timeout(fn,n===6300?120000:n,...args)
  window.requestAnimationFrame=fn=>{
   if(new Error().stack.includes('/assets/intro-')){window.shFrame=fn;return -1}
   return raf(fn)
  }
 })
 await page.goto(srv.url)
 await page.waitForFunction(()=>!!window.shFrame,null,{timeout:7000})
 await page.evaluate(()=>document.fonts.ready)
 for(let i=0;i<=60;i++){
  await page.evaluate(i=>{const f=window.shFrame;window.shFrame=null;f(100+i*1000/30)},i)
  await page.screenshot({type:'jpeg',quality:95,path:path.join(dir,'f'+String(i).padStart(3,'0')+'.jpg')})
 }
 for(let i=61;i<84;i++)fs.copyFileSync(path.join(dir,'f060.jpg'),path.join(dir,'f'+String(i).padStart(3,'0')+'.jpg'))
 }finally{await browser.close();await srv.close()}
})().catch(e=>{console.error(e);process.exitCode=1})