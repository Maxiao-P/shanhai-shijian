import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

type Info = {
  current:string; portable:boolean; auto:boolean; error?:string; done?:boolean;
  offer:{version:string; notes:string; size:number}|null;
};
type Action='info'|'auto'|'check'|'enable'|'disable'|'download'|'cancel'|'page'|'show';
export type UpdateApi={
  update(action:Action):Promise<Info>;
  progress(cb:(percent:number)=>void):()=>void;
};

export function Updates({api}:{api:UpdateApi}) {
  const [info,set]=useState<Info>();
  const [notice,notify]=useState(false);
  const [status,say]=useState('');
  const [busy,work]=useState<'check'|'download'|null>(null);
  const [percent,progress]=useState(0);
  const section=useRef<HTMLElement>(null);
  const manuallyChecked=useRef(false);
  useEffect(()=>{
    let disposed=false;
    const stop=api.progress(progress);
    api.update('info').then(v=>{if(!disposed)set(v)}).catch(()=>{});
    const timer=setTimeout(async()=>{
      if(manuallyChecked.current)return;
      try{
        const v=await api.update('auto');
        if(disposed||manuallyChecked.current||v.error||!v.offer||!v.auto||v.done)return;
        set(prev=>{
          if(prev?.auto===false)return prev;
          return v;
        });
        notify(!document.querySelector('#reading[open]'));
      }catch{ /* Offline startup never needs a prompt. */ }
    },7000);
    return ()=>{disposed=true;stop();clearTimeout(timer)};
  },[api]);
  if(!info)return null;
  async function run(action:Action){
    if(action==='check'||action==='download'){
      manuallyChecked.current=true;
      work(action);say('');notify(false);progress(0);
    }
    try{
      const v=await api.update(action);
      if(['show','page','cancel'].includes(action)&&!v.error)return;
      if(action==='disable')notify(false);
      set(v);
      say(v.error||(action==='check'&&!v.offer?'已是最新版本。':''));
    }catch{say('操作未完成，请稍后重试。')}
    finally{if(action==='check'||action==='download')work(null)}
  }
  function open(){
    notify(false);
    const panel=section.current?.closest('dialog');
    if(panel&&!panel.open)panel.showModal();
    section.current?.focus({preventScroll:true});
    section.current?.scrollIntoView({block:'start'});
  }
  const offer=info.offer;
  return <section ref={section} tabIndex={-1} className="sj-update" aria-label="关于与更新">
    <div className="v-row"><h3>关于与更新</h3><small>{info.portable?'绿色版':'安装版'} · v{info.current}</small></div>
    <div className="v-line" role="group" aria-label="启动时检查更新">
      <b>启动时检查更新</b>
      {[true,false].map(on=><button key={String(on)} disabled={!!busy} aria-pressed={info.auto===on}
        onClick={()=>run(on?'enable':'disable')}>{on?'开':'关'}</button>)}
    </div>
    <small>每天最多自动检查一次，仅向 GitHub 查询公开版本。</small>
    <div className="v-row"><button disabled={!!busy} onClick={()=>run('check')}>{busy==='check'?'正在检查…':'检查更新'}</button>
      <button onClick={()=>run('page')}>查看发布页 ↗</button></div>
    {offer&&<div className="sj-release">
      <b>发现新版本 v{offer.version}</b>
      <p className="sj-notes" tabIndex={0}>{offer.notes}</p>
      {info.done?<><b>SHA-256 校验通过</b>
        <p>{info.portable?'请退出应用，再用下载的绿色版替换旧文件。':'请退出应用，再运行下载的安装程序。'}</p>
        <button onClick={()=>run('show')}>打开所在文件夹</button></>:
       busy==='download'?<div className="v-row"><progress value={percent} max={100} aria-label="下载进度"/>{percent}%<button onClick={()=>run('cancel')}>取消下载</button></div>:
       <><small>保存到「下载」文件夹，校验后需手动{info.portable?'替换':'安装'}。文件未签名。</small>
       <div className="v-actions"><button disabled={!!busy} onClick={()=>run('download')}>下载{info.portable?'绿色版':'安装版'} · {Math.ceil(offer.size/1048576)} MB</button></div></>}
    </div>}
    {status&&<p role="status">{status}</p>}
    <div className="v-row"><button onClick={()=>section.current?.closest('dialog')?.close()}>返回食笺</button></div>
    {notice&&info.auto&&offer&&createPortal(<aside className="sj-new-version" aria-label="版本提醒">
      <button onClick={open}>发现新版 v{offer.version}　查看更新 →</button>
      <button onClick={()=>notify(false)}>稍后提醒</button>
    </aside>,document.body)}
  </section>;
}
