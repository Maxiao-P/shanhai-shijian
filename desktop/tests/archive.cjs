const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const archive = require('../archive.cjs');

test('desktop archive: photos, integrity, full disk, rename failure and restart', t => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'sj-archive-test-'));
  const root = path.join(tmp,'data');
  const entries = () => fs.readdirSync(tmp);
  const photo = 'dish-1782025055-33f4ea12.png';
  const photoFile = path.join(root,'uploads',photo);
  const photoContents = fs.readFileSync(path.resolve(__dirname,'../icon.png'));
  const backup = path.join(tmp,'原始.shanhai');
  const damaged = path.join(tmp,'损坏.shanhai');
  const base = {
    version:3, updatedAt:12, notes:{dish:{note:'清淡',cookedCount:2}},
    savedIds:['dish'], shoppingItems:[], avoidTags:['spicy'],
    customRecipes:[{
      id:'custom-1-a', name:'私房', pinyin:'私房', servings:2, summary:'小菜', image:'/uploads/'+photo,
      isCustom:true, chefTips:[], keyIngredients:[], flavorProfile:{spicy:0},
      ingredients:[{group:'主料',items:[{name:'菜',amount:5,unit:'克'}]}],
      steps:[{title:'清洗',instruction:'切菜'}],
    }],
  };
  const prefs = {'sj-display':JSON.stringify({theme:'dark',size:22}), 'wy-step-dish':'1'};
  fs.mkdirSync(path.dirname(photoFile),{recursive:true});
  fs.writeFileSync(photoFile,photoContents);
  fs.writeFileSync(path.join(root,'uploads','unreferenced.webp'),'unused');
  archive.flush(root,{state:base,prefs,generation:''});
  archive.create(root,backup);
  const valid = archive.inspect(backup);
  assert.deepEqual(Object.keys(valid.photos),[photo]);
  assert.deepEqual(valid.prefs,prefs);
  assert.throws(()=>archive.create(root,path.join(root,'family-state.json')));
  assert.throws(()=>archive.flush(root,{prefs:{'unknown':'value'},generation:''}));
  const bad = JSON.parse(fs.readFileSync(backup,'utf8'));
  bad.payload.photos[photo] = '';
  fs.writeFileSync(damaged,JSON.stringify(bad));
  assert.throws(()=>archive.inspect(damaged), /校验失败/);
  const unsafe = structuredClone(valid);
  unsafe.state.customRecipes[0].image='/uploads/../evil.png';
  assert.throws(()=>archive.restore(root,unsafe), /路径无效/);
  assert.deepEqual(archive.snapshot(root).state,base);
  const changed = { ...base, updatedAt:15, customRecipes:[], savedIds:[] };
  archive.flush(root,{state:changed,prefs:{},generation:''});
  fs.unlinkSync(photoFile);
  const failWrite=t.mock.method(fs,'writeFileSync',()=>{throw Error('ENOSPC')});
  assert.throws(()=>archive.restore(root,valid),/ENOSPC/);
  failWrite.mock.restore();
  assert.deepEqual(archive.snapshot(root).state,changed);
  const originalRename = fs.renameSync;
  const failSwitch = t.mock.method(fs,'renameSync',(a,b)=>{
    if(a.startsWith(root+'.restore-stage-') && b===root)throw Error('EPERM');
    return originalRename(a,b);
  });
  assert.throws(()=>archive.restore(root,valid),/EPERM/);
  failSwitch.mock.restore();
  assert.deepEqual(archive.snapshot(root).state,changed);
  originalRename(root,root+'.restore-pending');
  archive.recover(root);
  assert.deepEqual(archive.snapshot(root).state,changed);
  archive.restore(root,valid);
  assert.deepEqual(archive.snapshot(root).prefs,prefs);
  assert.deepEqual(fs.readFileSync(photoFile),photoContents);
  assert.deepEqual(archive.snapshot(root).state.notes,base.notes);
  const prior = entries().find(x=>x.startsWith('data.before-'));
  assert.deepEqual(archive.snapshot(path.join(tmp,prior)).state,changed);
  assert.throws(()=>archive.flush(root,{state:changed,prefs:{},generation:''}),/已更换/);
  assert(!entries().some(x=>x.includes('.restore-')));
  t.after(()=>{
    assert(tmp.startsWith(path.join(os.tmpdir(),'sj-archive-test-')));
    for (const f of fs.readdirSync(tmp,{recursive:true}).reverse()) {
      const item=path.join(tmp,f);
      if(fs.lstatSync(item).isDirectory())fs.rmdirSync(item);
      else fs.unlinkSync(item);
    }
    fs.rmdirSync(tmp);
  });
});