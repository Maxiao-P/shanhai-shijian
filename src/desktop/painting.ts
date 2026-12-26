export function ease(a:number,b:number,t:number) {
  const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return u*u*(3-2*u);
}
const lerp=(a:number,b:number,u:number)=>a+(b-a)*u;
function surface(w:number,h:number){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  return canvas.getContext('2d')!;
}
function randomSource(){
  let seed=91827;
  return ()=>((seed=seed*16807%2147483647)/2147483647);
}
function cloudSprite(){
  const s=surface(128,128),gradient=s.createRadialGradient(64,64,0,64,64,64);
  for (const [p,a] of [[0,1],[.32,.62],[.65,.19],[1,0]])gradient.addColorStop(p,'rgba(255,248,228,'+a+')');
  s.fillStyle=gradient;s.fillRect(0,0,128,128);
  return s.canvas;
}
export function painting(canvas:HTMLCanvasElement,meal:HTMLImageElement){
  const ctx=canvas.getContext('2d')!,puff=cloudSprite(),rand=randomSource();
  const steam=Array.from({length:100},()=>({age:rand(),spin:rand()*6.28,spread:rand()-.5}));
  let w=0,h=0;
  return (t:number,landing:DOMRect|null)=>{
    const ratio=Math.min(devicePixelRatio,1920/innerWidth,1200/innerHeight);
    if(w!==Math.round(innerWidth*ratio)||h!==Math.round(innerHeight*ratio)){
      w=canvas.width=Math.round(innerWidth*ratio);
      h=canvas.height=Math.round(innerHeight*ratio);
    }
    ctx.globalAlpha=1;
    ctx.clearRect(0,0,w,h);
    // Register to the actual hero's object-position at the end of the shot.
    const land=landing?ease(1.5,2,t):0;
    const x=(landing?.x||0)*ratio*land,y=(landing?.y||0)*ratio*land;
    const rw=lerp(w,(landing?.width||w)*ratio,land),rh=lerp(h,(landing?.height||h)*ratio,land);
    const k=Math.max(rw/meal.width,rh/meal.height);
    const dw=meal.width*k,dh=meal.height*k;
    const left=x+(rw-dw)*.60,top=y+(rh-dh)*.55;

    ctx.save();ctx.beginPath();ctx.rect(x,y,rw,rh);ctx.clip();
    ctx.drawImage(meal,left,top,dw,dh);
    const shade=ctx.createLinearGradient(x,0,x+rw,0);
    shade.addColorStop(0,'#faf2dfed');shade.addColorStop(.34,'#faf2dfa6');shade.addColorStop(.62,'#faf2df00');
    ctx.globalAlpha=.32+.68*land;ctx.fillStyle=shade;ctx.fillRect(x,y,rw,rh);
    ctx.restore();
    // Soft rising steam over the rice settles before the landing.
    const vapor=.65*(1-ease(1.1,1.65,t));
    const baseX=left+dw*.654,baseY=top+dh*.107;
    if(vapor>0)for(const p of steam){
      const a=(p.age+.48*t)%1;
      const z=1+.21*Math.sin(p.spin+3*a);
      const rise=Math.min(.33*h,Math.max(.12*h,baseY+.03*h));
      const cy=baseY-rise*a;
      const cx=baseX+dw*(.035*a*Math.sin(8*a-2*t)+p.spread*(.018+.095*a)*z);
      const r=dw*(.006+a*.054)*z;
      ctx.globalAlpha=.31*vapor*Math.sin(Math.PI*a)*(1-a*.5);
      ctx.drawImage(puff,cx-r,cy-r,r*2,r*2);
    }
    ctx.globalAlpha=1;
  };
}