import { readIntro } from './Controls';
import { HERO_IMAGES } from '../utils/assetUrl';
import { ease, painting } from './painting';
import celadon from './celadon.wav';
import './intro.css';

function picture(url:string){
  const img = new Image();
  img.src=url;
  return img.decode().then(()=>img);
}
function reveal(){document.documentElement.removeAttribute('data-opening')}
function reduced(){
  try {if(JSON.parse(localStorage.getItem('sj-display')||'{}').quiet)return true}catch{}
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}
export function start(){
  window.addEventListener('replay-intro',()=>play(true));
  if(!readIntro().enabled||reduced())return reveal();
  play(false);
}
function play(replay:boolean){
  if(document.getElementById('shanhai-intro'))return;
  const dialog=document.createElement('dialog');
  dialog.id='shanhai-intro';
  dialog.setAttribute('aria-label','山海赴宴，点击或按 Esc 跳过');
  dialog.innerHTML='<canvas></canvas><div class="imprint"><span>山</span><span>海</span><span>食</span><span>笺</span><b><i>食</i><i>山</i><i>笺</i><i>海</i></b></div><button class="skip" type="button">跳过　Esc</button>';
  const title=dialog.querySelector<HTMLElement>('.imprint')!;
  const seal=title.querySelector('b')!;
  const letters=Array.from(title.querySelectorAll('span'));
  const skip=dialog.querySelector('button')!;
  document.body.appendChild(dialog);
  const canvas=dialog.querySelector('canvas')!;
  const chime=readIntro().sound?new Audio(celadon):null;
  let raf=0,finished=false,sounded=false;
  const timeout=window.setTimeout(()=>close(true),6300);
  function close(interrupted:boolean){
    if(finished)return;
    finished=true;
    clearTimeout(timeout);
    cancelAnimationFrame(raf);
    window.removeEventListener('keydown',intercept,true);
    if(interrupted&&chime&&sounded){
      const fade=window.setInterval(()=>{
        chime.volume=Math.max(0,chime.volume-.2);
        if(chime.volume<.01){chime.pause();clearInterval(fade)}
      },12);
    }
    dialog.close();
    dialog.remove();
    reveal();
  }
  function intercept(e:KeyboardEvent){
    e.stopImmediatePropagation();
    if(e.key==='Escape'||e.key==='Enter'||e.key===' '){e.preventDefault();close(true)}
  }
  dialog.style.background='#f7eedc';
  dialog.showModal();
  window.addEventListener('keydown',intercept,true);
  dialog.onclick=e=>{e.stopPropagation();close(true)};
  dialog.oncancel=e=>{e.preventDefault();close(true)};
  Promise.all([picture(HERO_IMAGES.home),window.shanhaiDesktop?.ready(),
    document.fonts.load('700 64px "Noto Serif SC"','山海食笺')]).then(([meal])=>{
    if(finished)return;
    const draw=painting(canvas,meal);
    const hero=replay?null:document.querySelector('#hero-top img');
    let origin=-1;
    function tick(now:number){
      if(finished)return;
      if(origin<0)origin=now;
      const t=(now-origin)/1000;
      if(t>=2)return close(false);
      try{
        const rect=hero?.getBoundingClientRect();
        draw(t,rect&&rect.top>=0&&rect.height>0?rect:null);
        if(dialog.style.background){
          dialog.style.background='';
          reveal();
        }
        skip.style.opacity=String(.85*(1-ease(1.32,1.62,t)));
        title.style.opacity=String(1-ease(1.68,1.94,t));
        for(let i=0;i<letters.length;i++){
          const s=ease(0.08+i*.065,.45+i*.065,t);
          letters[i].style.opacity=String(s);
          letters[i].style.transform='translateY('+((1-s)*.09)+'em)';
        }
        const stamp=ease(.83,1.01,t);
        seal.style.opacity=String(stamp);
        seal.style.transform='scale('+(1+.55*(1-stamp))+') rotate(-3deg)';
        if(t>=1&&!sounded&&chime){
          sounded=true;
          void chime.play().catch(()=>{});
        }
        dialog.style.opacity=String(1-ease(replay?1.68:1.83,2,t));
        raf=requestAnimationFrame(tick);
      }catch{close(true)}
    }
    raf=requestAnimationFrame(tick);
  }).catch(()=>close(true));
}