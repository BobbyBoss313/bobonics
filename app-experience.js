(() => {
'use strict';
const $=id=>document.getElementById(id), rows=[
 [
  "trades",
  "Contractors & Construction",
  "#ffc36e",
  "Estimates, job photos and crew schedules",
  [
   "Estimates and invoices",
   "Job tracking",
   "Photo uploads"
  ]
 ],
 [
  "wellness",
  "Fitness & Wellness",
  "#f184d4",
  "Workout plans, coaching and member check-ins",
  [
   "Scheduling",
   "Memberships",
   "Notifications"
  ]
 ],
 [
  "ai",
  "AI Applications",
  "#bd9dff",
  "Support assistants, knowledge tools and internal workflows",
  [
   "AI assistants",
   "Customer portals",
   "Reports and analytics"
  ]
 ],
 [
  "retail",
  "Restaurants & Food Delivery",
  "#ffad78",
  "Digital menus, online ordering and delivery updates",
  [
   "Online ordering",
   "Payment processing",
   "Notifications"
  ]
 ],
 [
  "real-estate",
  "Real Estate",
  "#a9dfae",
  "Property showcases, inquiries and viewings",
  [
   "Scheduling",
   "Photo uploads",
   "Customer management"
  ]
 ],
 [
  "services",
  "Service & Booking Apps",
  "#73e4d0",
  "Bookings, client records and reminders",
  [
   "Customer management",
   "Scheduling",
   "Notifications"
  ]
 ],
 [
  "ecommerce",
  "Retail & E-commerce",
  "#d0f485",
  "Product catalogs, carts and order tracking",
  [
   "Product catalogs",
   "Online ordering",
   "Payment processing"
  ]
 ],
 [
  "education",
  "Education & Training",
  "#ffd470",
  "Lesson access and learner progress",
  [
   "Memberships",
   "Reports and analytics",
   "Customer portals"
  ]
 ],
 [
  "memberships",
  "Memberships & Subscriptions",
  "#ff8bb8",
  "Member onboarding, billing and gated content",
  [
   "Memberships",
   "Payment processing",
   "Customer portals"
  ]
 ],
 [
  "management",
  "Business Management",
  "#80d9ff",
  "Team dashboards, task tracking and reporting",
  [
   "Employee management",
   "Job tracking",
   "Reports and analytics"
  ]
 ],
 [
  "startups",
  "Entrepreneurs & Startups",
  "#ffa797",
  "Pilot products, waitlists and user workflows",
  [
   "Customer management",
   "Notifications",
   "Reports and analytics"
  ]
 ],
 [
  "custom",
  "Custom App Development",
  "#e1a4ff",
  "A starting point for an idea that does not fit a category",
  [
   "Customer portals",
   "Reports and analytics",
   "Custom features"
  ]
 ]
];
const alias={contractor:'trades',contractors:'trades',fitness:'wellness',restaurants:'retail','food-delivery':'retail','e-commerce':'ecommerce','skilled-trades':'trades'};
const all=[...new Set(rows.flatMap(r=>r[4]))];
const query=new URLSearchParams(location.search);
const key=v=>rows.find(r=>r[0]===(Object.hasOwn(alias,v)?alias[v]:v));
let step=0,row=key(query.get('industry'))||rows[0],selected=new Set(),active='',logoURL='',captchaId=null,pending=false,done=false;
const text=(tag,s,cls)=>{const e=document.createElement(tag);e.textContent=s;if(cls)e.className=cls;return e;};
function finishControls(){ $('next').hidden=step===5||done;$('back').hidden=step===0||done;}
function render(){
 const name=$('app-name').value.trim()||'Your App';const body=$('preview-body');const color=$('accent').value;const phone=$('preview-phone');phone.className='phone '+$('style').value;phone.style.setProperty('--accent',color);body.replaceChildren();
 const head=text('div','','live-head');if(logoURL){const im=document.createElement('img');im.src=logoURL;im.alt='';head.append(im);}const label=text('div','');label.append(text('strong',name),text('small',row[0]==='custom'&&$('custom').value.trim()?$('custom').value.trim():row[1]));head.append(label);body.append(head);
 const modules=all.filter(x=>selected.has(x));const features=modules.length?modules:row[4];if(!features.includes(active))active=features[0];
 const panel=text('div','','live-panel');panel.append(text('b',active),text('span',selected.size?'Selected feature · concept module':'Example module · choose your own features'));body.append(panel);
 const choices=text('div','','live-modules');for(const f of features){const b=text('button',f);b.type='button';b.setAttribute('aria-pressed',String(f===active));b.addEventListener('click',()=>{active=f;render();Array.from(body.querySelectorAll('button')).find(x=>x.textContent===f)?.focus();});choices.append(b);}body.append(choices);
 if($('custom-feature').value.trim())body.append(text('p','Also requested: '+$('custom-feature').value.trim(),'small'));
}
function choose(r){row=r;$('industry').value=r[0];$('custom-wrap').hidden=r[0]!=='custom';$('suggestions').textContent='Suggested to start: '+r[4].join(', ')+'. Select what you need.';active='';render();}
function display(message,state){const s=$('status');s.textContent=message;s.dataset.state=state;if(state!=='working')s.focus();}
function go(n,focus=true){step=n;document.querySelectorAll('.step').forEach(e=>e.hidden=Number(e.dataset.step)!==step);$('progress').value=n+1;$('current-step').textContent='Step '+(n+1)+' of 6';finishControls();if(n===5){$('summary').textContent=[$('app-name').value.trim()||'Your App',row[1],selected.size?[...selected].join(', '):'Feature guidance requested',$('timeline').value,$('budget').value].join(' · ');mount();}if(focus)document.querySelector('.step:not([hidden]) h3').focus();}
function mount(){if(captchaId!==null||!window.turnstile)return;try{captchaId=window.turnstile.render('#verification',{sitekey:'0x4AAAAAAGm7WM47PyXBlUU5',action:'bobonics_inquiry',theme:'dark',size:'compact'});}catch(_){}}
for (const r of rows) $('industry').append(new Option(r[1], r[0]));
for (const a of document.querySelectorAll('[data-industry]')) {
 a.addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0) return;
  const concept=key(a.dataset.industry); if (!concept) return;
  e.preventDefault(); choose(concept); go(0,false);
  const url=new URL(location.href); url.searchParams.set('industry',concept[0]); url.hash='studio';
  if(location.protocol!=='file:') history.replaceState(history.state,'',url);
  const heading=$('studio').querySelector('h2'); heading.setAttribute('tabindex','-1');
  heading.focus({preventScroll:true}); heading.scrollIntoView({block:'start'});
 });
}
for(const f of all){const l=document.createElement('label');const ch=document.createElement('input');ch.type='checkbox';ch.value=f;ch.onchange=()=>{if(ch.checked){selected.add(f);active=f;}else selected.delete(f);render();};l.append(ch,document.createTextNode(f));$('features').append(l);}
$('industry').onchange=()=>choose(key($('industry').value));
for(const id of ['custom','app-name','accent','style','custom-feature'])$(id).addEventListener('input',render);
function removeLogo(){if(logoURL)URL.revokeObjectURL(logoURL);logoURL='';$('logo').value='';$('remove-logo').hidden=true;render();}
$('remove-logo').onclick=()=>{removeLogo();$('logo-help').textContent='Logo removed. The image was not uploaded.';};
$('logo').onchange=()=>{const f=$('logo').files?.[0];if(!f){removeLogo();return;}if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>2*1024*1024){removeLogo();$('logo-help').textContent='Choose PNG, JPG or WebP, up to 2 MB.';return;}if(logoURL)URL.revokeObjectURL(logoURL);logoURL=URL.createObjectURL(f);$('remove-logo').hidden=false;$('logo-help').textContent='Logo added to the local preview only.';render();};
function valid(){return [...document.querySelectorAll('[data-step="4"] input,[data-step="4"] textarea')].every(e=>e.reportValidity());}
$('next').onclick=()=>{if(step<5&&(step!==4||valid()))go(step+1);};$('back').onclick=()=>{if(step>0)go(step-1);};
function attribution(){return ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].map(k=>[k,(query.get(k)||'').replace(/[\r\n]/g,' ').slice(0,65)]).filter(x=>x[1]).map(x=>x.join('=')).join(' · ');}
$('app-quote').addEventListener('submit',async e=>{
 e.preventDefault();if(pending||done)return;if(step<5){$('next').click();return;}if(!valid()){go(4);valid();return;}
 mount();const form=e.currentTarget, data=Object.fromEntries(new FormData(form));if(!data['cf-turnstile-response']){display('Complete the verification and try again. If it isn’t loading, email sales@bobonics.com.','error');return;}
 data.message=[
 'BOBONICS App Development quote','Industry: '+row[1]+(row[0]==='custom'&&$('custom').value.trim()?' / '+$('custom').value.trim():''),
 'App name: '+($('app-name').value.trim()||'Not specified'),'Style: '+$('style').value+' / '+$('accent').value,
 'Features: '+([...selected].join(', ')||'Guidance requested'),'Other features: '+($('custom-feature').value.trim()||'None'),
 'Timeline: '+$('timeline').value,'Budget: '+$('budget').value,
 'Project: '+$('description').value.trim(),'Additional requirements: '+($('requirements').value.trim()||'None'),
 'Campaign attribution: '+(attribution()||'None')].join('\n');
 if(data.message.length>3000){display('The project notes are too long. Please shorten them and try again.','error');return;}
 pending=true;$('send').disabled=true;display('Sending…','working');const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),15000);
 try{const response=await fetch(form.getAttribute('action'),{method:'POST',credentials:'same-origin',headers:{'Accept':'application/json','Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify(data)});const result=await response.json();if(!response.ok||result.ok!==true)throw new Error('Not accepted');done=true;$('send').hidden=true;finishControls();display('Your app quote request was sent. BOBONICS will follow up at the email address you provided. No payment was collected.','success');}
 catch(_){display('We couldn’t confirm delivery. Your details are still here. Try again or email sales@bobonics.com.','error');}
 finally{clearTimeout(timer);pending=false;$('send').disabled=false;if(captchaId!==null){try{window.turnstile.reset(captchaId);}catch(_){}}}
});
choose(row);go(0,false);
})();
