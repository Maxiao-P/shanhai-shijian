import { useState } from 'react';
import { Updates, type UpdateApi } from './Updates';

type Outcome = {ok: boolean; message: string};
declare global {
  interface Window {
    shanhaiDesktop?: UpdateApi & { ready(): Promise<void>; backup(): Promise<Outcome>; restore(): Promise<Outcome> };
  }
}
export function readIntro(){
  try {
    const prefs=JSON.parse(localStorage.getItem('sj-intro') || '{}');
    return {enabled:prefs.enabled!==false, sound:prefs.sound!==false};
  } catch {return {enabled:true,sound:true}}
}

export function DesktopControls(){
  const [prefs,setPrefs]=useState(readIntro);
  const [busy,setBusy]=useState(false);
  const [note,setNote]=useState('');
  async function manage(action:'backup'|'restore'){
    if(!window.shanhaiDesktop || busy)return;
    setBusy(true);
    setNote('');
    try {
      const result=await window.shanhaiDesktop[action]();
      setNote(result.message);
    }catch{setNote('操作未完成，请检查文件和剩余空间。')}
    finally{setBusy(false)}
  }
  return <section className="desktop-settings">
    <div className="v-row"><h3>开屏</h3>
    <button type="button" onClick={()=>window.dispatchEvent(new Event('replay-intro'))}>重播山海赴宴</button></div>
    {([['enabled','启动时播放'],['sound','青瓷音效']] as const).map(([key,title])=>
      <div className="v-line" key={key} role="group" aria-label={title}>
        <b>{title}</b>{[true,false].map(value=><button key={String(value)} aria-pressed={value===prefs[key]} onClick={()=>{
          const next={...prefs,[key]:value};
          try{localStorage.setItem('sj-intro', JSON.stringify(next));setPrefs(next)}
          catch{setNote('开屏设置未保存，请检查可用空间。')}
        }}>{value?'开':'关'}</button>)}
      </div>)}
    <small>减少动效时，启动会直接进入首页。</small>
    {window.shanhaiDesktop && <>
      <h3>本机数据</h3>
      <p>备份包含私房菜照片、笔记和个人设置。文件未加密，请妥善保存。</p>
      <div className="v-actions">
        <button disabled={busy} onClick={()=>manage('backup')}>导出备份</button>
        <button disabled={busy} onClick={()=>manage('restore')}>从备份恢复</button>
      </div>
    </>}
    <p role="status">{note}</p>
    {window.shanhaiDesktop && <Updates api={window.shanhaiDesktop} />}
  </section>
}
