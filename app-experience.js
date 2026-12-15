(() => {
'use strict';
const $=id=>document.getElementById(id), rows=[
['trades','Contractors & skilled trades','#6fc7ff','Estimates, job photos and crew schedules',['Estimates and invoices','Job tracking','Photo uploads']],
['wellness','Fitness & wellness','#e388f7','Workout plans, coaching and member check-ins',['Scheduling','Memberships','Notifications']],
['ai','AI-powered applications','#94a7ff','Support assistants, knowledge tools and internal workflows',['AI assistants','Customer portals','Reports and analytics']],
['retail','Restaurants & retail','#ffac78','Menus, ordering and customer experiences',['Online ordering','Payment processing','Notifications']],
['real-estate','Real estate','#73e4cf','Property showcases, inquiries and viewings',['Scheduling','Photo uploads','Customer management']],
['services','Service businesses','#ffcf79','Bookings, client records and reminders',['Customer management','Scheduling','Notifications']],
['education','Education & training','#a3a8ff','Lesson access and learner progress',['Memberships','Reports and analytics','Customer portals']],
['memberships','Memberships & subscriptions','#ff8bb8','Member onboarding, billing and gated content',['Memberships','Payment processing','Customer portals']],
['management','Business management','#80d9ff','Team dashboards and operational reporting',['Employee management','Job tracking','Reports and analytics']],
['startups','Entrepreneurs & startups','#93e694','Pilot products, waitlists and user workflows',['Customer management','Notifications','Reports and analytics']],
['custom','Custom application ideas','#d4a3ff','A starting point for an idea that doesn’t fit a label',['Customer portals','Reports and analytics','Custom features']]];
const alias={contractor:'trades',contractors:'trades',fitness:'wellness',restaurants:'retail','skilled-trades':'trades'};
const all=[...new Set(rows.flatMap(r=>r[4]))];
const query=new URLSearchParams(location.search);
const key=v=>rows.find(r=>r[0]===(Object.hasOwn(alias,v)?alias[v]:v));
let step=0,row=key(query.get('industry'))||rows[0],selected=new Set(),active='',logoURL='',captchaId=null,pending=false,done=false;
const text=(tag,s,cls)=>{const e=document.createElement(tag);e.textContent=s;if(cls)e.className=cls;return e;};
const layouts={
 trades:['WORK ORDERS','Kitchen remodel · In progress','Fence estimate · Awaiting approval'],
 wellness:['WEEKLY ACTIVITY','Workout plan · Week 3','Check-in · Friday'],
 ai:['ASSISTANT','How can I help your team?','Summarize today’s requests'],
 retail:['TODAY’S MENU','Garden bowl · Add +','House special · Add +'],
 'real-estate':['PROPERTY LISTINGS','Oak Street · Open house','Commerce Way · View photos'],
 services:['BOOKING CALENDAR','09:00 · Site visit','11:30 · Customer follow-up'],
 education:['COURSE LIBRARY','01 · Getting started','02 · Practice exercise'],
 memberships:['MEMBER OPTIONS','Starter · Explore','Plus · Compare benefits'],
 management:['TEAM OVERVIEW','Open jobs · 12','Staff assignments · Review'],
 startups:['PRODUCT ROADMAP','Pilot · Collect feedback','Next release · Review'],
 custom:['YOUR CONCEPT','Your first workflow','Your next feature']};
function mock(r){
 const spec=layouts[r[0]],v=text('div','','mini layout-'+r[0]);v.style.setProperty('--a',r[2]);v.append(text('strong',r[1]),text('small',spec[0]+' / CONCEPT'));
 if(r[0]==='wellness'||r[0]==='management'){
  const chart=text('div','','chart');[43,61,49,72,62,95,78].forEach((h,i)=>{const bar=document.createElement('i');bar.style.height=(h-(r[1].length+i)%13)+'%';chart.append(bar);});v.append(chart);
 }else if(r[0]==='services'){
  const slots=text('div','','mock-slots');['M','T','W','T','F'].forEach((d,i)=>slots.append(text('span',d,i===2?'chosen':'')));v.append(slots);
 }else if(r[0]==='education'||r[0]==='startups'){
  const track=text('div','','mock-track');track.append(text('i',''));v.append(track);
 }else if(r[0]==='real-estate'){
  const facade=text('div','','mock-facade');facade.append(text('i',''),text('i',''),text('i',''));v.append(facade);
 }else if(r[0]==='trades'||r[0]==='custom'){
  const tags=text('div','','mock-tags');(r[0]==='trades'?['ACTIVE','UP NEXT']:['PLAN','DESIGN']).forEach(d=>tags.append(text('span',d)));v.append(tags);
 }
 spec.slice(1).forEach(t=>v.append(text('span',t,'mock-row')));return v;
}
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
for(const r of rows){
 $('industry').append(new Option(r[1],r[0]));const c=text('article','','card');c.style.setProperty('--a',r[2]);c.append(mock(r),text('h3',r[1]),text('p',r[3]));const a=text('a','Open this concept ↗','btn secondary');a.href='#studio';a.setAttribute('aria-label','Open '+r[1]+' concept');a.onclick=()=>{choose(r);go(0,false);$('studio').querySelector('h2').setAttribute('tabindex','-1');$('studio').querySelector('h2').focus({preventScroll:true});};c.append(a);$('cards').append(c);
}
document.querySelectorAll('[data-hero]').forEach(e=>e.append(mock(key(e.dataset.hero))));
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
