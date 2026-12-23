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
   <button type="button" class="bb-motion-control" aria-pressed="false"><span class="bb-motion-icon" aria-hidden="true"></span><span class="bb-motion-label">Pause motion</span></button>
   <div class="bb-entrance-content">
    <div class="bb-emblem">
     <img src="/assets/entrance-b.webp" width="542" height="399" alt="" aria-hidden="true">
     <svg viewBox="0 0 542 399" aria-hidden="true" focusable="false">
      <path class="bb-ring-track" pathLength="1000" d="M25 354 C -8 320 59 245 169 164 C 269 88 425 -7 502 15 C 565 33 540 114 463 188 C 371 276 211 377 101 389 C 58 394 26 383 25 354 Z"/>
      <path class="bb-ring-runner" pathLength="1000" d="M25 354 C -8 320 59 245 169 164 C 269 88 425 -7 502 15 C 565 33 540 114 463 188 C 371 276 211 377 101 389 C 58 394 26 383 25 354 Z"/>
     <path class="bb-ring-runner bb-ring-second" pathLength="1000" d="M25 354 C -8 320 59 245 169 164 C 269 88 425 -7 502 15 C 565 33 540 114 463 188 C 371 276 211 377 101 389 C 58 394 26 383 25 354 Z"/>
     </svg>
    </div>
    <div class="bb-name"><img src="/assets/entrance-name.webp" width="1487" height="177" alt="BOBONICS"></div>
    <div class="bb-subtitle"><img src="/assets/entrance-subtitle.webp" width="1303" height="88" alt="BUSINESS SOLUTIONS"></div>
    <div class="bb-tagline"><img src="/assets/entrance-tagline.webp" width="1493" height="103" alt="Your Business, Enhanced."></div>
    <button type="button" class="bb-enter" autofocus><span class="bb-enter-bolt" aria-hidden="true">⚡</span><span>ENTER BOBONICS</span></button>
   </div>`;
  const enter=dialog.querySelector('.bb-enter');
  const canvas=dialog.querySelector('canvas');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const motionButton=dialog.querySelector('.bb-motion-control');
  let motion=!reduced.matches;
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
    if(instant||!motion){finish();return;}
    warpStart=performance.now();dialog.classList.add('bb-warp');enter.disabled=true;
    timer=window.setTimeout(finish,820);
  };

  // Lightweight procedural sci-fi environment: moving tunnel architecture,
  // luminous orbital hardware, and perspective star flight. No video or third-party calls.
  const TAU=Math.PI*2;
  const size=()=>{
    if(!ctx)return;
    width=canvas.clientWidth;height=canvas.clientHeight;
    dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.max(1,width*dpr);canvas.height=Math.max(1,height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const n=width<650?70:125;
    stars=Array.from({length:n},()=>({x:(Math.random()-.5)*2.4,y:(Math.random()-.5)*2.4,z:.025+Math.random()*1.2,sz:.5+Math.random()*1.5,phase:Math.random()*TAU,tint:Math.random(),v:.07+Math.random()*.13}));
    if(!motion)paint(performance.now(),true);
  };
  const line=(a,b,color,w=1)=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()};
  function arc(cx,cy,rx,ry,tilt,start,end,color,lw){
    ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,tilt,start,end);ctx.stroke()
  }
  function point(cx,cy,rx,ry,tilt,a){
    const x=rx*Math.cos(a),y=ry*Math.sin(a);
    return [cx+x*Math.cos(tilt)-y*Math.sin(tilt),cy+x*Math.sin(tilt)+y*Math.cos(tilt)];
  }
  function paint(now,still=false){
    if(!ctx||!width||!height)return;
    if(!start)start=now;
    const t=still?2.4:(now-start)/1000;
    const dt=still?0:Math.min(.05,Math.max(.01,(now-(last||now-33))/1000));
    const cx=width*.5,cy=height*.43;
    const scale=Math.min(width,height),f=Math.max(width,height)*.40;
    const warp=exiting?Math.min(1,(now-warpStart)/760):0;
    const energy=warp?1+warp*8:1;
    ctx.clearRect(0,0,width,height);ctx.lineCap='round';ctx.lineJoin='round';

    // Starfield moves outward continuously, with a bright central vanishing point.
    for(const st of stars){
      if(!still){st.z-=dt*st.v*energy;if(st.z<.028){st.z=1.2;st.x=(Math.random()-.5)*2.4;st.y=(Math.random()-.5)*2.4}}
      const px=cx+st.x*f/st.z*.36,py=cy+st.y*f/st.z*.36;
      const pz=st.z+(warp?.23:.055);
      const qx=cx+st.x*f/pz*.36,qy=cy+st.y*f/pz*.36;
      if(px< -70||px>width+70||py< -70||py>height+70)continue;
      const alt=st.tint>.83;
      const alpha=Math.min(.88,.21+(.95-st.z)*.52);
      line([qx,qy],[px,py],alt?'rgba(149,166,255,'+alpha+')':'rgba(36,177,255,'+alpha+')',warp?1.2+warp*2:Math.max(.6,st.sz*.7));
      if(!warp){ctx.fillStyle='rgba(183,234,255,'+(alpha*.62)+')';ctx.beginPath();ctx.arc(px,py,Math.min(1.8,st.sz),0,TAU);ctx.fill()}
    }

    // Forward flight through an architectural light tunnel. Crisp angled ribs,
    // repeated at diminishing depths, slide past the camera; no fake text or UI.
    const tunnelW=width*.54,tunnelH=height*.56;
    for(let i=0;i<10;i++){
      const z=((i/10+t*(warp?.68:.12))%1);
      const q=.10+Math.pow(z,2.15)*1.08;
      const x=tunnelW*q,y=tunnelH*q;
      const a=(.10+z*.26)*(1-warp*.35);
      const L=[[cx-x,cy-y*.58],[cx-x*.76,cy-y],[cx+x*.76,cy-y],[cx+x,cy-y*.58],[cx+x,cy+y*.64],[cx+x*.72,cy+y],[cx-x*.72,cy+y],[cx-x,cy+y*.64]];
      ctx.strokeStyle='rgba(14,82,145,'+(a*.65)+')';ctx.lineWidth=1;ctx.beginPath();L.forEach((p,j)=>j?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.stroke();
      // alternating cyan panels near the edge, bright strips travel outward
      for(const k of [0,2,4,6]){
        const p=L[k],n=L[(k+1)%8];
        const p1=[p[0]+(n[0]-p[0])*.17,p[1]+(n[1]-p[1])*.17],p2=[p[0]+(n[0]-p[0])*.78,p[1]+(n[1]-p[1])*.78];
        line(p1,p2,'rgba(0,111,215,'+a+')',2+z*2);
        line(p1,p2,'rgba(67,213,255,'+(a*.93)+')',Math.max(1,z*1.4));
      }
    }

    // Metallic holographic reactor — slow rotating segmented arcs and
    // distinct 3D ellipses behind the levitating chrome B.
    const rcx=cx,rcy=height*.32,rx=Math.min(width*.46,scale*.39),ry=rx*.72;
    const fade=1-warp*.35;
    ctx.save();
    const glow=ctx.createRadialGradient(rcx,rcy,0,rcx,rcy,rx*1.25);
    glow.addColorStop(0,'rgba(0,127,255,.17)');glow.addColorStop(.64,'rgba(0,81,180,.09)');glow.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=glow;ctx.fillRect(rcx-rx*1.4,rcy-rx*1.4,rx*2.8,rx*2.8);
    arc(rcx,rcy,rx,ry,-.20,0,TAU,'rgba(20,105,190,'+(.40*fade)+')',1.2);
    arc(rcx,rcy,rx*1.12,ry*1.12,.25,0,TAU,'rgba(10,106,193,'+(.25*fade)+')',1);
    arc(rcx,rcy,rx*.91,ry*.92,.2,0,TAU,'rgba(33,173,240,'+(.14*fade)+')',1);
    for(let i=0;i<9;i++){
      const a=t*.39+i*TAU/9;
      arc(rcx,rcy,rx,ry,-.20,a,a+.36,'rgba(11,104,218,'+(.37*fade)+')',5);
      arc(rcx,rcy,rx,ry,-.20,a+.02,a+.29,'rgba(98,221,255,'+(.63*fade)+')',2);
      const p=point(rcx,rcy,rx,ry,-.20,a+.4),q=point(rcx,rcy,rx*1.08,ry*1.08,-.20,a+.4);
      line(p,q,'rgba(65,180,241,'+(.48*fade)+')',1.4);
    }
    for(let i=0;i<5;i++){
      const a=-t*.55+i*TAU/5;
      arc(rcx,rcy,rx*1.12,ry*.60,.64,a,a+.54,'rgba(43,161,255,'+(.52*fade)+')',2.6);
      const p=point(rcx,rcy,rx*1.12,ry*.60,.64,a+.52);
      ctx.fillStyle='rgba(179,247,255,.78)';ctx.beginPath();ctx.arc(...p,2.1,0,TAU);ctx.fill();
    }
    ctx.restore();

    // Perspective runway, moving blue lane markers and circuit tracers.
    const hy=height*.70;
    line([0,hy],[width,hy],'rgba(19,120,213,.30)',1);
    const floorY=height*1.1;
    for(let i=-7;i<=7;i++){
      const x=cx+i*width*.16;
      line([cx+i*10,hy],[x,floorY],'rgba(12,91,171,.25)',1);
      const z=(t*.23+i*.13+5)%1;
      const u=Math.pow(z,2.2);
      const v=Math.min(1,u+.075+z*.04);
      const p=[cx+i*10+(x-cx-i*10)*u,hy+(floorY-hy)*u];
      const q=[cx+i*10+(x-cx-i*10)*v,hy+(floorY-hy)*v];
      line(p,q,'rgba(48,176,255,'+(0.18+z*.35)+')',1+z*1.8);
    }
    for(let i=0;i<8;i++){
      const z=(i/8+t*.19)%1,q=z*z;
      const y=hy+(floorY-hy)*q;
      const w=width*(.055+q*.65);
      line([cx-w,y],[cx+w,y],'rgba(18,106,195,'+(.08+q*.19)+')',1);
    }
    // During entry the tunnel accelerates toward the visitor.
    if(warp){
      const lines=width<650?28:48;
      for(let i=0;i<lines;i++){
        const a=i*TAU/lines+.017*Math.sin(i*7);
        const r0=(scale*.12+scale*.22*warp)*(1+(i%5)*.07);
        const r1=r0+scale*(.09+.48*warp)*(1+(i%3)*.18);
        const c=Math.cos(a),s=Math.sin(a);
        line([cx+c*r0,cy+s*r0],[cx+c*r1*1.6,cy+s*r1],'rgba(74,200,255,'+(.12+warp*.42)+')',1.5+warp*2);
      }
    }
  }
  const draw=(now)=>{
    if(closed||!ctx||document.hidden||!motion){raf=0;return;}
    if(now-last<31){raf=requestAnimationFrame(draw);return;}
    paint(now);last=now;raf=requestAnimationFrame(draw);
  };
  function visibility(){
    if(!ctx)return;cancelAnimationFrame(raf);raf=0;
    if(!document.hidden&&!closed&&motion)raf=requestAnimationFrame(draw);
  }
  function updateMotion(){
    dialog.classList.toggle('bb-motion-off',!motion);
    motionButton.setAttribute('aria-pressed',String(!motion));
    motionButton.classList.toggle('bb-play',!motion);
    motionButton.querySelector('.bb-motion-label').textContent=motion?'Pause motion':'Play motion';
    cancelAnimationFrame(raf);raf=0;
    if(motion&&!closed&&!document.hidden)raf=requestAnimationFrame(draw);
    else paint(performance.now(),true);
  }
  motionButton.addEventListener('click',()=>{if(!exiting){motion=!motion;updateMotion()}});
  enter.addEventListener('click',()=>dismiss(false));
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss(true)});
  dialog.addEventListener('close',()=>{if(!closed)finish()});
  try{
    document.body.append(dialog);
    dialog.showModal();
    document.documentElement.classList.add('bb-entrance-active');
    document.body.classList.add('bb-entrance-active');
    ctx=canvas.getContext('2d');if(ctx){size();window.addEventListener('resize',size);document.addEventListener('visibilitychange',visibility);}updateMotion();
    // A missed or broken asset must not keep visitors out.
    for(const img of dialog.querySelectorAll('img'))img.addEventListener('error',()=>dismiss(true),{once:true});
  }catch{closed=true;dialog.remove();unlock();}
})();
