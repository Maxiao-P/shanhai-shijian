const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {pipeline} = require('node:stream/promises');

const repo = 'Maxiao-P/shanhai-shijian';
const latest = 'https://api.github.com/repos/' + repo + '/releases/latest';
const base = 'https://github.com/' + repo + '/releases/';
const versionPattern = /^(0|[1-9]\d{0,7})\.(0|[1-9]\d{0,7})\.(0|[1-9]\d{0,7})$/;
function release(json,current,portable) {
  const version=String(json.tag_name || '').replace(/^v/,'');
  if (!versionPattern.test(version) || json.tag_name!=='v'+version || json.draft!==false || json.prerelease!==false) throw Error('release');
  const installed=current.split('.').map(Number);
  const diff=version.split('.').map((v,i)=>Number(v)-installed[i]).find(n=>n!==0);
  if (!(diff>0)) return null;
  const name='Shanhai-Shijian-'+version+(portable?'-Portable.exe':'-Setup.exe');
  const url=base+'download/v'+version+'/'+name;
  const a=json.assets?.find(item=>item.name===name && item.state==='uploaded');
  if (!a || a.browser_download_url!==url || !/^sha256:[a-f0-9]{64}$/.test(a.digest) ||
      !Number.isSafeInteger(a.size) || a.size<=0 || a.size>1024**3) throw Error('asset');
  const notes=String(json.body||'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/^[#* ]+/gm,'').trim().slice(0,1800);
  return {version,name,url,size:a.size,sha:a.digest.slice(7),notes};
}
function due(last,now=new Date()){
  return !last || new Date(last).toDateString()!==now.toDateString();
}
async function save(response,asset,folder,signal,progress){
  if(response.status!==200 || !response.body)throw Error('network');
  const dir=await fs.promises.mkdtemp(path.join(folder,'Shanhai-'+asset.version+'-'));
  const dest=path.join(dir,asset.name),tmp=dest+'.part';
  try{
    let bytes=0,last=-1;
    const hash=createHash('sha256');
    await pipeline(response.body,async function* (chunks){
      for await (const chunk of chunks){
        bytes+=chunk.length;
        if(bytes>asset.size)throw Error('digest');
        hash.update(chunk);
        const percent=Math.floor(bytes*100/asset.size);
        if(percent!==last){last=percent;progress(last)}
        yield chunk;
      }
    },fs.createWriteStream(tmp,{flags:'wx'}),{signal});
    if(bytes!==asset.size||hash.digest('hex')!==asset.sha)throw Error('digest');
    signal.throwIfAborted();
    // Keep Windows' Internet Zone checks when the file is opened by the user.
    if(process.platform==='win32')await fs.promises.writeFile(tmp+':Zone.Identifier','[ZoneTransfer]\r\nZoneId=3\r\nHostUrl='+asset.url+'\r\n');
    await fs.promises.rename(tmp,dest);
    return dest;
  }catch(e){
    await fs.promises.unlink(tmp).catch(()=>{});
    await fs.promises.rmdir(dir).catch(()=>{});
    throw e;
  }
}
function registerUpdates({window,trusted}){
  const {app,net,shell,ipcMain}=require('electron');
  const current=app.getVersion(),portable=!!process.env.PORTABLE_EXECUTABLE_DIR;
  const prefsFile=path.join(app.getPath('userData'),'update-check.json');
  let prefs={auto:true,last:0};
  try{
    const v=JSON.parse(fs.readFileSync(prefsFile,'utf8'));
    prefs={auto:v.auto!==false,last:Number(v.last)||0};
  }catch{}
  function persist(next){
    fs.writeFileSync(prefsFile+'.tmp',JSON.stringify(next));
    fs.renameSync(prefsFile+'.tmp',prefsFile);
    prefs=next;
  }
  let offer=null,checking=null,download=null,saved=null;
  const info=()=>({current,portable,auto:prefs.auto,done:!!saved,offer:offer&&{version:offer.version,notes:offer.notes,size:offer.size}});
  const request=(url,signal)=>net.fetch(url,{signal,cache:'no-store',credentials:'omit',headers:{'User-Agent':'Shanhai-Shijian','Accept':url===latest?'application/vnd.github+json':'application/octet-stream'}});
  async function check(manual){
    if(download)return info();
    if(!manual&&(!prefs.auto||!due(prefs.last)))return info();
    if(!checking)checking=(async()=>{
      try{
        persist({...prefs,last:Date.now()});
        const res=await request(latest,AbortSignal.timeout(12000));
        if(!res.ok)throw Error('network');
        const next=release(await res.json(),current,portable);
        if(next?.sha!==offer?.sha)saved=null;
        offer=next;
        return info();
      }catch(e){
        return {...info(),error:e.message==='asset'?'新版文件或校验信息不完整，请稍后重试。':'暂时无法检查更新，请稍后重试。'};
      }finally{queueMicrotask(()=>{checking=null})}
    })();
    return checking;
  }
  let autoStarted=false;
  ipcMain.handle('desktop:update',async(event,action)=>{
    if(!trusted(event))throw Error('untrusted frame');
    if(action==='auto'){
      if(autoStarted)return info();
      autoStarted=true;
      return check(false);
    }
    if(action==='check')return check(true);
    if(action==='enable'||action==='disable'){
      try{persist({...prefs,auto:action==='enable'})}catch{return {...info(),error:'设置未保存，请检查磁盘空间。'}}
    }
    if(action==='cancel')download?.abort();
    if(action==='show'&&saved){
      if(!fs.existsSync(saved)){saved=null;return {...info(),error:'文件已移动或删除，请重新下载。'}}
      shell.showItemInFolder(saved);
    }
    if(action==='page')await shell.openExternal(base+'latest');
    if(action!=='download'||!offer||download||checking)return info();
    const controller=download=new AbortController();
    const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(15*60*1000)]);
    const asset=offer;
    try{
      const res=await request(asset.url,signal);
      saved=await save(res,asset,app.getPath('downloads'),signal,n=>{
        if(window()&&!window().isDestroyed())window().webContents.send('desktop:progress',n);
      });
      return {...info(),done:true};
    }catch(e){
      return {...info(),error:controller.signal.aborted?'已取消下载。':e.message==='digest'?'文件校验失败，已丢弃下载。':'下载未完成，请检查网络和下载目录，或前往发布页。'};
    }finally{download=null}
  });
  app.on('before-quit',()=>download?.abort());
}
module.exports={registerUpdates,release,due,save,latest};
