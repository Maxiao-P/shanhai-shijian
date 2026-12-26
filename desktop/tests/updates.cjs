const test=require('node:test');
const assert=require('node:assert/strict');
const {release,due}=require('../updates.cjs');
const sha='sha256:'+'b'.repeat(64);
function fixture(v){
  return {tag_name:'v'+v,draft:false,prerelease:false,assets:['Portable','Setup'].map(kind=>{
    const name='Shanhai-Shijian-'+v+'-'+kind+'.exe';
    return {name, size:321, digest:sha, state:'uploaded', browser_download_url:'https://github.com/Maxiao-P/shanhai-shijian/releases/download/v'+v+'/'+name};
  })};
}
test('select only a newer stable release and the matching edition',()=>{
  const j=fixture('1.10.0');
  assert.equal(release(j,'1.10.0',false),null);
  assert.equal(release(j,'2.0.0',false),null);
  assert.match(release(j,'1.9.10',true).name,/Portable/);
  assert.match(release(j,'1.9.10',false).name,/Setup/);
  for(const v of [{prerelease:true},{draft:true},{tag_name:'v1.12.0-beta'},{assets:[]}]){
    assert.throws(()=>release({...j,...v},'1.0.0',false));
  }
});
test('reject mismatched or incomplete release assets',()=>{
  for(const patch of [{digest:null},{digest:'sha256:123'},{browser_download_url:'https://example.com/file.exe'},{size:0},{size:2**31},{state:'starter'}]){
    const j=fixture('2.0.0');
    Object.assign(j.assets[0],patch);
    assert.throws(()=>release(j,'1.1.2',true));
  }
});
test('automatic check respects local calendar day',()=>{
  const last=+new Date(2026,11,31,23,59);
  assert(due(0));
  assert(!due(last,new Date(last+30000)));
  assert(due(last,new Date(last+60000)));
});