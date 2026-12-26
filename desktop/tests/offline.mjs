// Node 24. Run in repository root after vite build --mode desktop --outDir desktop-dist.
// Every request must remain on our unique local test server. All data is synthetic.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createRequire } from 'node:module';
import { ALL_RECIPES } from '../../src/data/recipes/index.ts';
import { HERBS } from '../../src/data/herbs.ts';
import { INGREDIENTS } from '../../src/data/ingredients.ts';
import { HERO_IMAGES } from '../../src/utils/assetUrl.ts';
import { startLocalServer } from '../server.cjs';

const require = createRequire(import.meta.url);
const { chromium } = require('../../scripts/.cache/qa/node_modules/playwright-core');
const distDir = path.resolve(process.argv[2] || 'desktop-dist');
await fs.access(path.join(distDir,'index.html'));
const dataDir = await fs.mkdtemp(path.join(os.tmpdir(),'shanhai-offline-'));
const state = async () => JSON.parse(await fs.readFile(path.join(dataDir,'family-state.json'),'utf8'));
const allowed = new Set();
const errors = [];
const key = 'shanhai_family_state_v3';
const id = 'bj-congbao-yangrou';
const note = '仅用于离线验收123';
const title = '离线测试小菜';
let browser, service;

async function start(preferredPort = 0) {
  const s = await startLocalServer({distDir,dataDir,preferredPort});
  assert.equal(s.server.address().address, '127.0.0.1');
  allowed.add(new URL(s.url).origin);
  return s;
}

async function verifyCatalog() {
  assert.equal(ALL_RECIPES.length,332);
  assert.equal(new Set(ALL_RECIPES.map(r=>r.id)).size,332);
  assert.equal(new Set(ALL_RECIPES.map(r=>r.image)).size,332);
  const volumes={home:168,pastry:32,fitness:52,herbs:32,wellness:48};
  for(const [v,count] of Object.entries(volumes))assert.equal(ALL_RECIPES.filter(r=>(r.volume||'home')===v).length,count);
  for(const r of ALL_RECIPES)assert(r.ingredients.length && r.steps.length && r.servings>0, r.id);
  const images = [...Object.values(HERO_IMAGES),...[...ALL_RECIPES,...HERBS,...INGREDIENTS].map(r=>r.image)];
  const queue = images.slice();
  await Promise.all(Array.from({length:6},async()=>{
    while(queue.length){
      const image=queue.pop();
      const u=new URL(image,service.url);
      assert.equal(u.origin,service.url);
      const res=await fetch(u,{redirect:'error'});
      assert(res.ok && res.headers.get('content-type').startsWith('image/'),image);
      const bytes=Buffer.from(await res.arrayBuffer());
      assert(bytes.length>128 && bytes.toString('ascii',8,12)==='WEBP',image);
      assert.equal(bytes.readUInt32LE(4)+8,bytes.length,image);
    }
  }));
  console.log('PASS complete catalog', volumes, images.length, 'photo assets via loopback');
}

async function visit(url) {
  const context = await browser.newContext({viewport:{width:1440,height:940},reducedMotion:'reduce'});
  await context.route('**/*',route=>{
    const u=new URL(route.request().url());
    if(allowed.has(u.origin)||/^(blob|data):$/.test(u.protocol))return route.continue();
    errors.push('external: '+u.origin);
    return route.abort();
  });
  context.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
  context.on('serviceworker',w=>errors.push('Unexpected worker '+w.url()));
  const page=await context.newPage();
  page.setDefaultTimeout(6000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window._testClip=t}}});
  });
  const read = page.waitForResponse(r=>r.url().endsWith('/api/state')&&r.request().method()==='GET');
  await page.goto(url);
  assert((await read).ok());
  await page.locator('.volume-cover img').first().waitFor();
  return page;
}

const click=(page,name)=>page.getByRole('button',{name,exact:true}).first().click();
async function saved(page,predicate) {
  const tail=await page.waitForResponse(r=>r.url().endsWith('/api/state') && r.request().method()==='PUT' && predicate(r.request().postDataJSON()));
  assert(tail.ok());
  assert(predicate(await state()));
}
function checkLabels(page){
  return page.locator('body').innerText().then(text=>assert.doesNotMatch(text,/极空间|连接局域网|同步至 NAS/));
}

try {
  service=await start();
  await verifyCatalog();
  browser=await chromium.launch({channel:'chrome',headless:true});
  const link=()=>service.url+'/?recipe='+id+'#home';
  const p=await visit(link());
  const detail=p.getByRole('dialog',{name:'葱爆羊肉'});
  await detail.waitFor();await checkLabels(p);
  await click(detail,'收藏食谱');
  await click(detail,'增加一人份');
  await click(detail,'加入采买清单');
  await detail.locator('textarea').fill(note);
  await click(detail,'复制做法');
  await detail.getByText('已复制',{exact:true}).waitFor();
  const clip=await p.evaluate(()=>window._testClip);
  assert(clip.includes('葱爆羊肉（3 人份）')&&!clip.includes(note)&&!clip.includes('127.0.0.1'));
  await click(detail,'进入专注下厨');
  await click(p,'下一步');
  await p.waitForFunction(k=>localStorage.getItem(k)==='1','wy-step-'+id);
  await click(p,'退出');
  await detail.waitFor({state:'hidden'});
  await click(p,'+ 录入私房菜');
  const custom=p.getByRole('dialog',{name:'录入家庭私房菜'});
  await custom.waitFor();await checkLabels(p);
  await custom.getByPlaceholder('菜名，如：外婆红烧小排').fill(title);
  await custom.getByPlaceholder('食材名').first().fill('青菜');
  await custom.getByPlaceholder('写清火候、水量与细节…').first().fill('洗净后炒熟');
  const uploaded=p.waitForResponse(r=>r.url().endsWith('/api/upload'));
  await custom.locator('input[type=file]').setInputFiles(path.join(distDir,ALL_RECIPES[0].image));
  assert((await uploaded).ok());
  await custom.locator('img[src^="/uploads/"]').waitFor();
  const ready=saved(p,s=>s.customRecipes.some(x=>x.name===title));
  await click(custom,'收入私房菜谱');
  await ready;
  const data=await state();
  assert(data.savedIds.includes(id)&&data.shoppingItems.length&&data.notes[id].note===note);
  const photo=data.customRecipes[0].image;
  assert(photo.startsWith('/uploads/'));
  assert.equal((await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)).updatedAt,data.updatedAt);
  console.log('PASS save, 3 servings, shopping, private note, plain-text clipboard, cooking, custom dish + upload');
  await p.context().close();
  // Occupy the previous port while opening an independent client with empty storage.
  const old=service;
  service=await start(old.port);
  assert.notEqual(old.port,service.port);
  await old.close();
  const next=await visit(link());
  await next.waitForFunction(({key,note,id})=>JSON.parse(localStorage.getItem(key))?.notes[id]?.note===note,{key,note,id});
  const hydrated=await next.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  assert.deepEqual(hydrated,data);
  assert((await fetch(service.url+photo)).headers.get('content-type')?.startsWith('image/'));
  assert.equal(await next.getByRole('dialog',{name:'葱爆羊肉'}).locator('textarea').inputValue(),note);
  await next.context().close();
  console.log('PASS fresh browser state recovered on a different port');
  for (const volume of Object.keys(HERO_IMAGES)){
    const v=await visit(service.url+'/#'+volume);
    const cover=v.locator('[data-cover="'+volume+'"] img');
    await cover.waitFor();
    await cover.evaluate(el=>el.decode());
    await checkLabels(v);
    await v.context().close();
  }
  assert.deepEqual(errors,[]);
  console.log('PASS five volume covers. No external requests, service workers, missing responses or renderer errors.');
} finally {
  await browser?.close();
  await service?.close();
  await fs.rm(dataDir,{recursive:true,force:true});
}
