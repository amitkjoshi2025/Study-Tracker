/* Task planner: daily, weekly and monthly tasks linked to the trackers and the Latest page */
const GH_KEY='aj-study-github', CACHE='aj-tasks-v1', PENDING='aj-tasks-pending', DATA='tasks.json';
const TRACKERS={study:['Infrastructure','../'],security:['Security','../security/'],cloud:['Cloud','../cloud/']};
const PERIODS={day:['Today','Daily'],week:['This week','Weekly'],month:['This month','Monthly']};
const UNITS={reading:'pages',watching:'videos',handson:'labs'};
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){toast('This browser is not allowing saved data')}};
const ghConfig=()=>read(GH_KEY,null);
let docs=read(CACHE,{}), view='day', syncText=ghConfig()?'Connecting to GitHub…':'Saved on this device only';
let trackers={}, news=[], dlg=$('#dlg');

/* ---------- dates ---------- */
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const at=s=>new Date(s+'T12:00');
const today=()=>iso(new Date());
const addDays=(s,n)=>{const d=at(s);d.setDate(d.getDate()+n);return iso(d)};
const monday=s=>addDays(s,-((at(s).getDay()+6)%7));
const keyOf=(period,s)=>period==='day'?s:period==='week'?monday(s):s.slice(0,7);
const nice=s=>at(s.length===7?s+'-01':s).toLocaleDateString('en-IN',s.length===7?{month:'short',year:'numeric'}:{day:'numeric',month:'short'});
/* the day within a period on which a task is due: weekly on its start weekday, monthly on its start date */
function dueDate(t,key){
 if(t.period==='day')return key;
 if(t.period==='week')return addDays(key,(at(t.start).getDay()+6)%7);
 const [y,m]=key.split('-').map(Number),last=new Date(y,m,0).getDate();
 return key+'-'+String(Math.min(at(t.start).getDate(),last)).padStart(2,'0');
}

/* ---------- tasks ---------- */
const tasks=()=>Object.entries(docs).filter(([k,d])=>k.startsWith('task_')&&!d.deleted).map(([k,d])=>d);
const settings=()=>({morning:'07:00',evening:'20:00',...(docs.meta_settings||{})});
const occurs=(t,key)=>{const first=keyOf(t.period,t.start);return t.repeat?key>=first:key===first};
const prog=(t,key)=>(t.progress||{})[key]||{};
const isDone=(t,key)=>{const p=prog(t,key);return !!p.done||(t.target>0&&(p.amount||0)>=t.target)};
const share=(t,key)=>{const p=prog(t,key);return isDone(t,key)?1:t.target>0?Math.min(1,(p.amount||0)/t.target):t.hours>0?Math.min(1,(p.minutes||0)/(t.hours*60)):0};
/* what belongs to a period, including unfinished one-off tasks from earlier */
function listFor(period,key){
 return tasks().filter(t=>t.period===period&&(occurs(t,key)||(!t.repeat&&keyOf(period,t.start)<key&&!isDone(t,keyOf(period,t.start)))))
  .map(t=>({t,key:occurs(t,key)?key:keyOf(period,t.start),late:!occurs(t,key)}))
  .sort((a,b)=>isDone(a.t,a.key)-isDone(b.t,b.key)||(a.t.time||'99').localeCompare(b.t.time||'99')||a.t.title.localeCompare(b.t.title));
}
function summary(period,key){
 const a=tasks().filter(t=>t.period===period&&occurs(t,key));
 const units={};let planned=0,logged=0;
 for(const t of a){const p=prog(t,key);
  if(t.target>0){const u=units[t.unit||'units']||(units[t.unit||'units']=[0,0]);u[0]+=p.amount||0;u[1]+=t.target}
  planned+=(t.hours||0)*60;logged+=p.minutes||0}
 return {due:a.length,done:a.filter(t=>isDone(t,key)).length,units,planned,logged};
}
function streak(){
 let n=0,d=today();const first=summary('day',d);
 if(first.due&&first.done===first.due)n++;
 for(let i=0;i<365;i++){d=addDays(d,-1);const s=summary('day',d);if(!s.due)continue;if(s.done<s.due)break;n++}
 return n;
}

/* ---------- saving and syncing ---------- */
function put(id,data){docs[id]={...data,updatedAt:Date.now()};write(CACHE,docs);syncSoon()}
function setSync(t){syncText=t;const e=$('#sync');if(e)e.textContent=t}
async function gh(cfg,path,opts={}){
 const r=await fetch('https://api.github.com/repos/'+cfg.repo+path,{cache:'no-store',...opts,headers:{Authorization:'Bearer '+cfg.token,Accept:'application/vnd.github+json'}});
 if(!r.ok){const e=new Error('GitHub '+r.status);e.status=r.status;throw e}
 return r.json();
}
const toB64=u8=>{let s='';for(let i=0;i<u8.length;i+=32768)s+=String.fromCharCode(...u8.subarray(i,i+32768));return btoa(s)};
const fromB64=s=>Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0));
async function ghRead(cfg,path){
 try{let f=await gh(cfg,'/contents/'+path);
  const content=f.content||(await gh(cfg,'/git/blobs/'+f.sha)).content;
  return {sha:f.sha,json:JSON.parse(new TextDecoder().decode(fromB64(content))||'{}')}}
 catch(e){if(e.status===404)return null;throw e}
}
/* merge one local store with its file in the data repository; the newer record wins */
async function syncStore(cacheKey,path){
 const cfg=ghConfig(); if(!cfg)return read(cacheKey,{});
 for(let n=0;n<3;n++){
  const file=await ghRead(cfg,path),remote=file?file.json:{},local=read(cacheKey,{});
  for(const [k,d] of Object.entries(remote))if((d.updatedAt||0)>(local[k]?.updatedAt||0))local[k]=d;
  write(cacheKey,local);
  if(!Object.entries(local).some(([k,d])=>(d.updatedAt||0)>(remote[k]?.updatedAt||0)))return local;
  try{await gh(cfg,'/contents/'+path,{method:'PUT',body:JSON.stringify({message:'Sync '+path,content:toB64(new TextEncoder().encode(JSON.stringify(local))),sha:file?.sha})});return local}
  catch(e){if(![409,422].includes(e.status)||n===2)throw e}
 }
}
let chain=Promise.resolve(),timer;
function syncSoon(){clearTimeout(timer);timer=setTimeout(sync,1200)}
function sync(){
 clearTimeout(timer);
 return chain=chain.then(async()=>{
  if(!ghConfig()){await flush();return}
  await syncStore(CACHE,DATA);docs=read(CACHE,{});await flush();setSync('Synced with GitHub');
  if(!dlg.open&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))render();
 }).catch(e=>setSync(e.status===401?'GitHub token expired or wrong. Connect again under Reminders & sync.':'Not synced yet. Your changes are kept on this device.'));
}

/* ---------- the three trackers ---------- */
async function loadTrackers(){
 await Promise.all(Object.entries(TRACKERS).map(async([slug,[name,path]])=>{
  try{const html=await (await fetch(path+'index.html',{cache:'no-cache'})).text();
   const grab=n=>JSON.parse(html.match(new RegExp('^const '+n+' ?= ?(\\{.*\\});?\\s*$','m'))[1]);
   trackers[slug]={name,path,app:grab('APP'),seed:grab('SEED')};
   await syncStore(trackers[slug].app.cache,trackers[slug].app.data).catch(()=>{});
  }catch(e){}
 }));
}
function trackerItems(slug){
 const T=trackers[slug];if(!T)return [];
 const d=read(T.app.cache,{}),seed=new Set(T.seed.items.map(i=>i.id)),names=Object.fromEntries(T.seed.tabs),out=[];
 for(const s of T.seed.items){const o=d['item_'+s.id];if(!o?.deleted)out.push({...s,...o})}
 for(const [k,o] of Object.entries(d))if(k.startsWith('item_')&&!seed.has(k.slice(5))&&!o.deleted&&o.title&&names[o.tab])out.push(o);
 return out.map(i=>({...i,tabName:names[i.tab]}));
}
/* amounts logged on a task are added to the linked tracker item, after fetching its newest copy */
let flushing=false;
async function flush(){
 if(flushing)return;flushing=true;
 try{
  let q=read(PENDING,[]);
  while(q.length){
   const {slug,id,n}=q[0],T=trackers[slug];if(!T)break;
   await syncStore(T.app.cache,T.app.data);
   const item=trackerItems(slug).find(i=>i.id===id);
   if(item){const {tabName,updatedAt,...i}=item,before=+i.done||0;let after=Math.max(0,before+n);if(i.total)after=Math.min(after,+i.total);
    const diff=after-before;
    if(diff){i.done=after;i.log={...(i.log||{})};i.log[today()]=Math.max(0,(i.log[today()]||0)+diff);if(!i.log[today()])delete i.log[today()];
     if(!i.start)i.start=today();
     if(i.total&&after>=+i.total){i.status='completed';i.completedOn=today()}else{i.status=after?'progress':'idle';i.completedOn=''}
     const d=read(T.app.cache,{});d['item_'+id]={...i,updatedAt:Date.now()};write(T.app.cache,d)}}
   q=read(PENDING,[]).slice(1);write(PENDING,q);
   await syncStore(T.app.cache,T.app.data);
  }
 }finally{flushing=false}
}

/* ---------- screens ---------- */
const VIEWS=[['day','Today'],['week','This week'],['month','This month'],['all','All tasks'],['progress','Progress'],['settings','Reminders & sync']];
const LINKS=[['../latest/','Latest reading and videos'],['../','Infrastructure tracker'],['../security/','Security tracker'],['../cloud/','Cloud tracker']];
function renderNav(){
 $('nav').innerHTML='<div class="brand">Task Planner</div><select id="jump" aria-label="Go to">'+
  VIEWS.map(([k,n])=>`<option value="${k}" ${k===view?'selected':''}>${n}</option>`).join('')+LINKS.map(([h,n])=>`<option value="open:${h}">${n}</option>`).join('')+'</select>'+
  VIEWS.map(([k,n])=>{const s=PERIODS[k]&&summary(k,keyOf(k,today()));return (k==='all'?'<hr>':'')+`<a href="#${k}" data-go="${k}" ${k===view?'aria-current="page"':''}>${n}${s?`<small>${s.done}/${s.due}</small>`:''}</a>`}).join('')+
  '<hr>'+LINKS.map(([h,n])=>`<a href="${h}">${n}</a>`).join('');
}
const head=t=>`<div class="head"><h1>${t}</h1><span class="sync" id="sync">${esc(syncText)}</span></div>`;
const unitText=u=>Object.entries(u).map(([k,[d,t]])=>`${d} of ${t} ${esc(k)}`).join(', ');
const hrs=m=>Math.round(m/6)/10;
function linkText(l){
 if(!l)return '';
 if(l.app==='news')return /^https?:\/\//i.test(l.url||'')?` <a href="${esc(l.url)}" target="_blank" rel="noopener">Read or watch</a>`:'';
 const T=trackers[l.app],i=T&&trackerItems(l.app).find(x=>x.id===l.id);
 return ` <a href="${TRACKERS[l.app]?.[1]||'../'}#${esc(i?.tab||'')}">${esc(TRACKERS[l.app]?.[0]||'')} tracker</a>`+(i&&i.total?` (${+i.done||0}/${+i.total} overall)`:'');
}
function card({t,key,late}){
 const p=prog(t,key),done=isDone(t,key);
 return `<article class="task ${done?'done':''}" data-id="${esc(t.id)}" data-key="${key}">
 <div class="top"><input type="checkbox" class="tick" data-tick ${done?'checked':''} aria-label="Done">
  <div class="what"><div class="title">${esc(t.title)}</div>
  <div class="tags">${PERIODS[t.period][1]}${t.repeat?', repeats':''}${t.time?', remind at '+esc(t.time):''}${late?`, <b style="color:var(--stop)">overdue from ${nice(key)}</b>`:''}${linkText(t.link)}</div></div></div>
 <div class="logs">
  ${t.target>0?`<label>Done <input type="number" min="0" step="any" inputmode="decimal" data-f="amount" value="${p.amount||''}" placeholder="0"> of ${t.target} ${esc(t.unit)}</label>`:''}
  <label>Time spent <input type="number" min="0" inputmode="numeric" data-f="minutes" value="${p.minutes||''}" placeholder="0"> min${t.hours?` of ${t.hours*60}`:''}</label>
 </div>
 <div class="meter"><i style="width:${Math.round(share(t,key)*100)}%"></i></div>
 <div class="acts"><a href="${esc(gcal(t))}" target="_blank" rel="noopener">Add to Google Calendar</a><button data-edit>Edit</button><button type="button" class="ajm-resource" data-ajm-resource="task">Ask mentor</button></div></article>`;
}
function renderPeriod(){
 const key=keyOf(view,today()),a=listFor(view,key),s=summary(view,key);
 $('main').innerHTML=head(PERIODS[view][0])+
 `<div class="stats"><div><b>${s.due?Math.round(s.done/s.due*100):0}%</b>${s.done} of ${s.due} tasks done</div>
  ${Object.entries(s.units).map(([u,[d,t]])=>`<div><b>${d}/${t}</b>${esc(u)}</div>`).join('')}
  <div><b>${hrs(s.logged)}</b>hours spent${s.planned?` of ${hrs(s.planned)}`:''}</div>${view==='day'?`<div><b>${streak()}</b>day streak</div>`:''}</div>
 <div class="bar"><span class="tags">${view==='day'?nice(key):view==='week'?'Week of '+nice(key):nice(key)}</span><span class="spacer"></span><button class="pri" data-add>Add task</button></div>`+
 (a.length?a.map(card).join(''):`<div class="empty">No ${PERIODS[view][1].toLowerCase()} tasks yet.<br><button class="pri" data-add>Add task</button></div>`);
}
function renderAll(){
 const a=tasks().sort((x,y)=>x.period.localeCompare(y.period)||x.start.localeCompare(y.start));
 $('main').innerHTML=head('All tasks')+`<div class="bar"><span class="spacer"></span><button class="pri" data-add>Add task</button></div>`+
 (a.length?a.map(t=>`<article class="task" data-id="${esc(t.id)}"><div class="top"><div class="what"><div class="title">${esc(t.title)}</div><div class="tags">${PERIODS[t.period][1]}, ${t.repeat?'repeats from':'for'} ${nice(t.start)}${t.time?', at '+esc(t.time):''}${linkText(t.link)}</div></div><button data-edit>Edit</button><button type="button" class="ajm-resource" data-ajm-resource="task">Ask mentor</button></div></article>`).join(''):'<div class="empty">No tasks yet.</div>');
}
function renderProgress(){
 const rows=(period,keys)=>keys.map(k=>{const s=summary(period,k),pc=s.due?Math.round(s.done/s.due*100):0;
  return `<span>${nice(k)}</span><div class="meter" title="${esc(unitText(s.units))}"><i style="width:${pc}%"></i></div><span>${s.due?`${s.done}/${s.due}, ${hrs(s.logged)} h`:'No tasks'}</span>`}).join('');
 const t=today(),days=[...Array(14)].map((_,i)=>addDays(t,-i)),weeks=[...Array(8)].map((_,i)=>addDays(monday(t),-7*i));
 const months=[...Array(6)].map((_,i)=>{const d=at(t.slice(0,7)+'-01');d.setMonth(d.getMonth()-i);return iso(d).slice(0,7)});
 $('main').innerHTML=head('Progress')+`<div class="stats"><div><b>${streak()}</b>day streak</div></div>`+
 [['Last 14 days',rows('day',days)],['Last 8 weeks',rows('week',weeks)],['Last 6 months',rows('month',months)]].map(([h,r])=>`<section class="panel"><h2>${h}</h2><p class="tags">Tasks done out of tasks due, with hours logged.</p><div class="bars">${r}</div></section>`).join('');
}

/* ---------- add and edit ---------- */
function form(task,preset={}){
 const t=task||{period:PERIODS[view]?view:'day',start:today(),repeat:false,title:'',unit:'',target:'',hours:'',time:'',link:null,...preset};
 const src=t.link?.app||'';
 dlg.innerHTML=`<form method="dialog"><h2>${task?'Edit task':'Add a task'}</h2><div class="form">
 <label>Take it from<select name="src"><option value="">My own task</option>${Object.entries(TRACKERS).map(([k,[n]])=>`<option value="${k}" ${src===k?'selected':''}>${n} tracker</option>`).join('')}<option value="news" ${src==='news'?'selected':''}>Latest reading and videos</option></select></label>
 <label>Search the list<input name="find" type="search" placeholder="Type part of a name" autocomplete="off"></label>
 <label class="wide">Item<select name="pick" size="5"></select></label>
 <label class="wide">Task<input name="title" required value="${esc(t.title)}" autocomplete="off"></label>
 <label>How often<select name="period">${Object.entries(PERIODS).map(([k,[,n]])=>`<option value="${k}" ${t.period===k?'selected':''}>${n}</option>`).join('')}</select></label>
 <label>Repeat<select name="repeat"><option value="">Only this once</option><option value="1" ${t.repeat?'selected':''}>Every day, week or month</option></select></label>
 <label>Start or due date<input type="date" name="start" required value="${t.start}"></label>
 <label>Reminder time (optional)<input type="time" name="time" value="${t.time||''}"></label>
 <label>Planned amount<input type="number" min="0" step="any" name="target" value="${t.target||''}"></label>
 <label>Unit<input name="unit" value="${esc(t.unit||'')}" placeholder="pages, videos, labs"></label>
 <label>Planned hours<input type="number" min="0" step="0.25" name="hours" value="${t.hours||''}"></label>
 </div><div class="row">${task?'<button type="button" id="del" style="margin-right:auto">Delete</button>':''}<button type="button" id="cancel">Cancel</button><button class="pri">Save task</button></div></form>`;
 const f=$('form',dlg),el=f.elements;let link=t.link;
 const options=()=>{
  const s=el.src.value,q=el.find.value.toLowerCase();
  const list=s==='news'?news.map(i=>({id:i.id,title:i.title,extra:i.source})):s?trackerItems(s).filter(i=>(i.status!=='completed'||i.id===link?.id)).map(i=>({id:i.id,title:i.title,extra:i.tabName+', '+i.type})):[];
  const hits=list.filter(i=>(i.title+' '+i.extra).toLowerCase().includes(q)).sort((a,b)=>(b.id===link?.id)-(a.id===link?.id)).slice(0,200);
  el.pick.innerHTML=hits.map(i=>`<option value="${esc(i.id)}" ${i.id===link?.id?'selected':''}>${esc(i.title.slice(0,90))} (${esc(i.extra)})</option>`).join('');
  el.pick.closest('label').hidden=el.find.closest('label').hidden=!s;
 };
 const pick=()=>{
  const s=el.src.value,id=el.pick.value;if(!id)return;
  if(s==='news'){const i=news.find(x=>x.id===id);link={app:'news',id,url:i.url};el.title.value=(i.kind==='video'?'Watch: ':'Read: ')+i.title;el.unit.value='';el.target.value=''}
  else{const i=trackerItems(s).find(x=>x.id===id);link={app:s,id};el.title.value=i.title;el.unit.value=UNITS[i.type]||'';
   const days={day:1,week:7,month:30}[el.period.value],per=+i.perDay||{reading:50,watching:2,handson:1}[i.type],left=i.total?Math.max(i.total-(i.done||0),0):Infinity;
   el.target.value=Math.min(per*days,left)||''}
 };
 el.src.onchange=()=>{link=null;el.find.value='';options()};el.find.oninput=options;el.pick.onchange=pick;el.period.onchange=()=>{if(link&&link.app!=='news')pick()};
 options();if(preset.link&&!task){el.pick.value=preset.link.id;pick()}
 $('#cancel',dlg).onclick=()=>dlg.close();
 const del=$('#del',dlg);
 if(del)del.onclick=()=>{if(!del.dataset.sure){del.dataset.sure=1;del.textContent='Tap again to delete';return}put('task_'+t.id,{...t,deleted:true});dlg.close();render()};
 f.onsubmit=()=>{
  const id=t.id||'t'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  put('task_'+id,{...t,id,title:el.title.value.trim(),period:el.period.value,repeat:!!el.repeat.value,start:el.start.value,time:el.time.value,
   target:+el.target.value||0,unit:el.unit.value.trim(),hours:+el.hours.value||0,link:el.src.value?link:null,progress:t.progress||{}});
  if(!task)view=el.period.value;
  setTimeout(render,0);toast('Task saved');
 };
 dlg.showModal();
}
function log(id,key,field,value){
 const t=docs['task_'+id];if(!t)return;
 const p={...prog(t,key)},before=p.amount||0;
 if(field==='done'){p.done=value;
  if(t.target>0){p.amount=value?Math.max(before,t.target):0}}
 else{p[field]=Math.max(0,+value||0);if(field==='amount'&&t.target>0)p.done=p.amount>=t.target}
 const diff=(p.amount||0)-before;
 if(diff&&t.link&&t.link.app!=='news')write(PENDING,[...read(PENDING,[]),{slug:t.link.app,id:t.link.id,n:diff}]);
 put('task_'+id,{...t,progress:{...(t.progress||{}),[key]:p}});render();
}

/* ---------- calendar ---------- */
const stamp=(d,time)=>d.replace(/-/g,'')+(time?'T'+time.replace(':','')+'00':'');
function rrule(t){
 if(!t.repeat)return '';
 if(t.period!=='month')return 'FREQ='+(t.period==='day'?'DAILY':'WEEKLY');
 const n=at(t.start).getDate();
 return 'FREQ=MONTHLY;BYMONTHDAY='+(n>28?[28,29,30,31].filter(x=>x<=n).join(',')+';BYSETPOS=-1':n);
}
function times(t){
 const d=dueDate(t,keyOf(t.period,t.start));
 if(!t.time)return [stamp(d),stamp(addDays(d,1))];
 const end=new Date(d+'T'+t.time);end.setMinutes(end.getMinutes()+(t.hours?t.hours*60:30));
 return [stamp(d,t.time),stamp(iso(end),String(end.getHours()).padStart(2,'0')+':'+String(end.getMinutes()).padStart(2,'0'))];
}
function gcal(t){
 const p=new URLSearchParams({action:'TEMPLATE',text:t.title,dates:times(t).join('/'),ctz:'Asia/Kolkata'});
 if(t.repeat)p.set('recur','RRULE:'+rrule(t));
 return 'https://calendar.google.com/calendar/render?'+p;
}
function ics(){
 const text=s=>String(s).replace(/([\;,])/g,'\\$1').replace(/\n/g,'\\n');
 const events=tasks().map(t=>{const [a,b]=times(t),type=t.time?'':';VALUE=DATE';
  return ['BEGIN:VEVENT','UID:'+t.id+'@study-tracker','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART'+type+':'+a,'DTEND'+type+':'+b,
   ...(t.repeat?['RRULE:'+rrule(t)]:[]),'SUMMARY:'+text(t.title),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+text(t.title),'TRIGGER:PT0M','END:VALARM','END:VEVENT'].join('\r\n')});
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//study-tracker//tasks//EN',...events,'END:VCALENDAR',''].join('\r\n');
}

/* ---------- reminders ---------- */
/* same rules as reminder-setup/remind.py; each reminder has a key so it is shown once */
function dueNow(now=new Date()){
 const t=iso(now),clock=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'),s=settings(),out=[];
 const mins=x=>+x.slice(0,2)*60 + +x.slice(3);
 const inWindow=x=>x&&mins(clock)>=mins(x)&&mins(clock)-mins(x)<180;
 const open=['day','week','month'].flatMap(p=>listFor(p,keyOf(p,t))).filter(x=>!isDone(x.t,x.key));
 const list=open.slice(0,8).map(x=>'• '+x.t.title).join('\n')+(open.length>8?`\n…and ${open.length-8} more`:'');
 if(inWindow(s.morning)&&open.length)out.push({key:'morning:'+t,title:`Today's plan: ${open.length} open`,body:list});
 if(inWindow(s.evening)&&open.length)out.push({key:'evening:'+t,title:`Evening check: ${open.length} still open`,body:list});
 for(const x of open)if(inWindow(x.t.time)&&dueDate(x.t,x.key)===t)out.push({key:'task:'+x.t.id+':'+t,title:'Task due',body:x.t.title});
 return out;
}
async function remindHere(){
 if(!('Notification'in window)||Notification.permission!=='granted')return;
 const reg=await navigator.serviceWorker.getRegistration();if(!reg)return;
 const shown=read('aj-tasks-shown',{});
 for(const r of dueNow())if(!shown[r.key]){shown[r.key]=Date.now();reg.showNotification(r.title,{body:r.body,tag:r.key})}
 for(const [k,v] of Object.entries(shown))if(Date.now()-v>7*864e5)delete shown[k];
 write('aj-tasks-shown',shown);
}
const b64url=u8=>toB64(u8).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64url=s=>fromB64(s.replace(/-/g,'+').replace(/_/g,'/'));
async function makeKeys(){
 const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign']);
 const pub=new Uint8Array(await crypto.subtle.exportKey('raw',k.publicKey)),priv=(await crypto.subtle.exportKey('jwk',k.privateKey)).d;
 const {updatedAt,...s}=docs.meta_settings||{};put('meta_settings',{...s,vapid:b64url(pub)});
 renderSettings(priv);
}
async function enableHere(){
 try{
  if(!settings().vapid){toast('Create the notification key first');return}
  if(await Notification.requestPermission()!=='granted'){toast('Notifications are blocked for this site');return}
  await navigator.serviceWorker.register('sw.js');const reg=await navigator.serviceWorker.ready;
  const old=await reg.pushManager.getSubscription();if(old)await old.unsubscribe();
  const sub=(await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:unb64url(settings().vapid)})).toJSON();
  const hash=b64url(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(sub.endpoint)))).slice(0,16);
  put('sub_'+hash,{sub,device:/Android/.test(navigator.userAgent)?'Android phone':'Computer'});
  reg.showNotification('Notifications are on',{body:'Reminders for your tasks will appear like this.'});renderSettings();
 }catch(e){toast('Could not turn on notifications: '+e.message)}
}
function renderSettings(privateKey){
 const s=settings(),cfg=ghConfig(),subs=Object.entries(docs).filter(([k,d])=>k.startsWith('sub_')&&!d.deleted);
 $('main').innerHTML=head('Reminders & sync')+
 `<section class="panel"><h2>Sync</h2>${cfg?`<p>Connected to ${esc(cfg.repo)}. The trackers use the same connection.</p>`:`<p>Use a fine-grained token that can access only your private data repository, with Contents set to read and write.</p><form id="gf" class="form"><label>Data repository<input name="repo" required value="amitkjoshi2025/study-tracker-data"></label><label>Access token<input name="token" type="password" required autocomplete="off"></label><div class="row wide"><button class="pri">Connect</button></div></form>`}</section>
 <section class="panel"><h2>Reminder times</h2><form id="tf" class="form"><label>Morning plan<input type="time" name="morning" value="${s.morning}"></label><label>Evening check<input type="time" name="evening" value="${s.evening}"></label><div class="row wide"><button class="pri">Save times</button></div></form><p class="tags">A task with its own time also gets a reminder then.</p></section>
 <section class="panel"><h2>1. Phone and desktop notifications</h2>
  <p>Step 1: create a key once. Step 2: turn notifications on, on your Android phone and on your computer.</p>
  ${privateKey?`<p><b>Copy this private key now</b> into the data repository as an Actions secret named <b>VAPID_PRIVATE_KEY</b>. It is not saved here.</p><textarea class="key" rows="2" readonly>${esc(privateKey)}</textarea>`:''}
  <div class="row"><button id="keys">${s.vapid?'Make a new key':'Create the notification key'}</button><button class="pri" id="on">Turn on for this device</button></div>
  <p class="tags">${subs.length?'Turned on for: '+subs.map(([,d])=>esc(d.device)).join(', '):'No device is set up yet.'}</p></section>
 <section class="panel"><h2>2. Calendar reminders</h2><p>Use "Add to Google Calendar" on a task for on-time alerts, or download all tasks and import the file.</p><div class="row"><button id="ics">Download calendar file</button></div></section>
 <section class="panel"><h2>3. WhatsApp through CallMeBot</h2><p>CallMeBot is a free third-party service for personal use. It will see your number and the task text.</p><p>Get your API key by following <a href="https://www.callmebot.com/blog/free-api-whatsapp-messages/" target="_blank" rel="noopener">CallMeBot's instructions</a>, then add two Actions secrets to the data repository: <b>CALLMEBOT_PHONE</b> and <b>CALLMEBOT_APIKEY</b>.</p></section>`;
 $('#gf')&&($('#gf').onsubmit=async e=>{e.preventDefault();const el=e.target.elements,c={repo:el.repo.value.trim(),token:el.token.value.trim()};
  try{const r=await gh(c,'');if(!r.private){toast('That repository is public. Use a private one.');return}}catch(x){toast('Could not open that repository');return}
  write(GH_KEY,c);await sync();renderSettings()});
 $('#tf').onsubmit=e=>{e.preventDefault();const {updatedAt,...old}=docs.meta_settings||{};put('meta_settings',{...old,morning:e.target.elements.morning.value,evening:e.target.elements.evening.value});toast('Times saved')};
 $('#keys').onclick=()=>{if(s.vapid&&!confirm('A new key stops current notifications until you update the secret and turn each device on again. Continue?'))return;makeKeys()};
 $('#on').onclick=enableHere;
 $('#ics').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics()],{type:'text/calendar'}));a.download='study-tasks.ics';a.click()};
}

/* ---------- events ---------- */
function toast(m){const e=$('#toast');e.textContent=m;e.style.display='flex';clearTimeout(e.t);e.t=setTimeout(()=>e.style.display='none',3500)}
function render(){renderNav();({day:renderPeriod,week:renderPeriod,month:renderPeriod,all:renderAll,progress:renderProgress,settings:()=>renderSettings()})[view]()}
function go(v){view=v;try{history.replaceState(null,'','#'+v)}catch(e){}render();scrollTo(0,0)}
document.addEventListener('click',e=>{
 const t=e.target.closest('button,a[data-go]');if(!t||dlg.contains(t))return;
 if(t.dataset.go){e.preventDefault();return go(t.dataset.go)}
 if('add' in t.dataset)return form(null);
 if('edit' in t.dataset)form(docs['task_'+t.closest('[data-id]').dataset.id]);
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='jump'){if(el.value.startsWith('open:'))return void(location.href=el.value.slice(5));return go(el.value)}
 const c=el.closest('.task[data-key]');if(!c)return;
 if('tick' in el.dataset)log(c.dataset.id,c.dataset.key,'done',el.checked);
 else if(el.dataset.f)log(c.dataset.id,c.dataset.key,el.dataset.f,el.value);
});
addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sync().then(remindHere)});

/* ---------- start ---------- */
(async()=>{
 const start=location.hash.slice(1);
 if(VIEWS.some(([k])=>k===start))view=start;
 render();
 await Promise.all([loadTrackers(),fetch('../latest/data/news.json',{cache:'no-cache'}).then(r=>r.json()).then(d=>news=d.items).catch(()=>{})]);
 await sync();render();
 if('serviceWorker'in navigator&&'Notification'in window&&Notification.permission==='granted')await navigator.serviceWorker.register('sw.js').catch(()=>{});
 /* links from the trackers and the Latest page: #new=<source>:<item id> */
 const m=start.match(/^new=(study|security|cloud|news):([\w-]+)$/);
 if(m){try{history.replaceState(null,'','#day')}catch(e){}
  if(m[1]==='news'&&!news.some(i=>i.id===m[2]))toast('That article is no longer in the latest list');
  else form(null,{link:{app:m[1],id:m[2]}})}
 remindHere();setInterval(remindHere,60000);
})();

