/* Single-session progressive enhancement. Only loaded by the home document. */
(() => {
  'use strict';
  const KEY='bobonics:entrance:entered:v1';
  const root=location.pathname==='/' || location.pathname==='/index.html';
  if(!root) return;
  const replay=document.documentElement.dataset.bbPreview==='1' && new URLSearchParams(location.search).get('replay')==='1';
  let memory;
  try{
    memory=window.sessionStorage;
    if(!replay&&memory.getItem(KEY)==='1')return;
    // Existing anchored/deep links and navigation within this site must never be gated.
    if(location.hash || (!replay&&document.referrer && new URL(document.referrer).origin===location.origin)){
      memory.setItem(KEY,'1');return;
    }
    // Fail open if storage is unavailable rather than trapping repeat visitors.
    memory.setItem(KEY,'0');
  }catch{return;}
  const dialog=document.createElement('dialog');
  if(typeof dialog.showModal!=='function'||!document.body)return;
  dialog.id='bb-entrance';
  dialog.setAttribute('aria-label','Welcome to BOBONICS Business Solutions. Your Business, Enhanced.');
  dialog.innerHTML=`
   <div class="bb-entrance-scene" aria-hidden="true">
    <div class="bb-entrance-energy"></div><div class="bb-entrance-floor"></div>
    <div class="bb-entrance-horizon"></div><div class="bb-entrance-reflection"></div>
    <canvas class="bb-entrance-canvas"></canvas>
   </div>
   <div class="bb-entrance-content">
    <div class="bb-emblem">
     <img src="/assets/entrance-b.webp" width="542" height="399" alt="" aria-hidden="true">
     <svg viewBox="0 0 542 399" aria-hidden="true" focusable="false">
      <path class="bb-ring-track" pathLength="1000" d="M25 354 C -8 320 59 245 169 164 C 269 88 425 -7 502 15 C 565 33 540 114 463 188 C 371 276 211 377 101 389 C 58 394 26 383 25 354 Z"/>
      <path class="bb-ring-runner" pathLength="1000" d="M25 354 C -8 320 59 245 169 164 C 269 88 425 -7 502 15 C 565 33 540 114 463 188 C 371 276 211 377 101 389 C 58 394 26 383 25 354 Z"/>
     </svg>
    </div>
    <div class="bb-name"><img src="/assets/entrance-name.webp" width="1487" height="177" alt="BOBONICS"></div>
    <div class="bb-subtitle"><img src="/assets/entrance-subtitle.webp" width="1303" height="88" alt="BUSINESS SOLUTIONS"></div>
    <div class="bb-tagline"><img src="/assets/entrance-tagline.webp" width="1493" height="103" alt="Your Business, Enhanced."></div>
    <button type="button" class="bb-enter"><span class="bb-enter-bolt" aria-hidden="true">⚡</span><span>ENTER BOBONICS</span></button>
   </div>`;
  const enter=dialog.querySelector('.bb-enter');
  const canvas=dialog.querySelector('canvas');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let raf=0, exiting=false, closed=false, start=0, warpStart=0, width=0,height=0, dpr=1, timer=0,last=0;
  let stars=[];
  let ctx=null;
  const unlock=()=>{
    document.documentElement.classList.remove('bb-entrance-active');
    document.body.classList.remove('bb-entrance-active');
  };
  const finish=()=>{
    if(closed)return;closed=true;
    clearTimeout(timer);cancelAnimationFrame(raf);
    window.removeEventListener('resize',size);
    document.removeEventListener('visibilitychange',visibility);
    try{memory.setItem(KEY,'1')}catch{}
    if(replay){try{const u=new URL(location.href);u.searchParams.delete('replay');history.replaceState(null,'',u.href)}catch{}}
    if(dialog.open)dialog.close();
    dialog.remove();
    unlock();
    // Restore a natural keyboard starting point without jumping the viewport.
    const heading=document.querySelector('main h1, h1');
    if(heading){const had=heading.hasAttribute('tabindex');if(!had)heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});if(!had)heading.addEventListener('blur',()=>heading.removeAttribute('tabindex'),{once:true});}
  };
  const dismiss=(instant=false)=>{
    if(exiting||closed)return;
    exiting=true;try{memory.setItem(KEY,'1')}catch{}
    if(instant||reduced.matches){finish();return;}
    warpStart=performance.now();dialog.classList.add('bb-warp');enter.disabled=true;
    timer=window.setTimeout(finish,650);
  };
  const size=()=>{
    if(!ctx)return;
    width=canvas.clientWidth;height=canvas.clientHeight;
    dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.max(1,width*dpr);canvas.height=Math.max(1,height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const n=width<650?38:64;
    stars=Array.from({length:n},(_,i)=>({x:Math.random()*width,y:Math.random()*height,r:.4+Math.random()*1.3,a:.12+Math.random()*.50,v:.06+Math.random()*.20,p:Math.random()*6.28,i}));
  };
  const draw=(now)=>{
    if(closed||!ctx||document.hidden||reduced.matches){raf=0;return;}
    if(now-last<31){raf=requestAnimationFrame(draw);return;}
    last=now;if(!start)start=now;
    ctx.clearRect(0,0,width,height);
    const t=(now-start)/1000;
    const cx=width*.5,cy=height*.46;
    if(exiting){
      const p=Math.min(1,(now-warpStart)/550);
      ctx.lineCap='round';
      stars.forEach((s)=>{
        const dx=s.x-cx,dy=s.y-cy;const len=Math.hypot(dx,dy)||1;
        const speed=1+p*p*2.6;
        const x=cx+dx*speed,y=cy+dy*speed;
        const tail=8+p*p*(80+len*.28);
        ctx.strokeStyle='rgba(45,162,255,'+(s.a*(.3+.65*p))+')';ctx.lineWidth=1+p;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-dx/len*tail,y-dy/len*tail);ctx.stroke();
      });
    }else{
      stars.forEach(s=>{
        const x=(s.x+t*s.v*28)%width, y=(s.y-t*s.v*12+height)%height;
        ctx.fillStyle='rgba(83,181,255,'+(s.a*(.62+.38*Math.sin(t*.7+s.p)))+')';
        ctx.beginPath();ctx.arc(x,y,s.r,0,Math.PI*2);ctx.fill();
      });
    }
    raf=requestAnimationFrame(draw);
  };
  function visibility(){if(!ctx)return;cancelAnimationFrame(raf);raf=0;if(!document.hidden&&!closed&&!reduced.matches)raf=requestAnimationFrame(draw);}
  enter.addEventListener('click',()=>dismiss(false));
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss(true)});
  dialog.addEventListener('close',()=>{if(!closed)finish()});
  try{
    document.body.append(dialog);
    dialog.showModal();
    document.documentElement.classList.add('bb-entrance-active');
    document.body.classList.add('bb-entrance-active');
    if(!reduced.matches){ctx=canvas.getContext('2d');if(ctx){size();window.addEventListener('resize',size);document.addEventListener('visibilitychange',visibility);raf=requestAnimationFrame(draw);}}
    // A missed or broken asset must not keep visitors out.
    for(const img of dialog.querySelectorAll('img'))img.addEventListener('error',()=>dismiss(true),{once:true});
  }catch{closed=true;dialog.remove();unlock();}
})();
