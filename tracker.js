const GH_KEY='aj-study-github';
const ghConfig=()=>{try{return JSON.parse(localStorage.getItem(GH_KEY))}catch(e){return null}};
const inClaude = !!(window.claude && window.claude.use);
const $ = (s,r=document)=>r.querySelector(s);
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TYPES = {reading:{name:'Reading',unit:'pages',per:'Pages per day',total:'Total pages',done:'Pages read',rate:50},
 watching:{name:'Watching',unit:'videos',per:'Videos per day',total:'Total videos',done:'Videos watched',rate:2},
 handson:{name:'Hands-on',unit:'labs',per:'Labs per day',total:'Total labs',done:'Labs done',rate:1}};
const SOURCES = {reading:['Book','Article','Blog','IEEE paper','RFC','Standard','Whitepaper','Documentation'],
 watching:['Video course','Vendor training','INE','Pluralsight','CBT Nuggets','Udemy',"O'Reilly",'LiveLessons','Orhan Ergun','Packt','YouTube','Other course'],
 handson:['Lab','AWS cloud lab','Azure cloud lab','Google Cloud lab','PNETLab','EVE-NG','Cisco Packet Tracer','Dynamips / GNS3','Cisco CML']};
const STATUS = {idle:'Not started',progress:'In progress',incomplete:'Incomplete',completed:'Completed'};

/* ---------- data: seed + saved changes (one record per changed thing, newest wins) ---------- */
const CACHE=APP.cache;
let docs={}; try{docs=JSON.parse(localStorage.getItem(CACHE))||{}}catch(e){}
let storageOK=true;
function cache(){try{localStorage.setItem(CACHE,JSON.stringify(docs))}catch(e){storageOK=false}}
let backend=null, syncText=inClaude?'Connecting to your cloud storage…':'Saved on this device';
const seedMap=Object.fromEntries(SEED.items.map(i=>[i.id,i]));
function put(id,data){docs[id]={...data,updatedAt:Date.now()};cache();backend&&backend.put(id,docs[id])}
function allItems(){
 const out=[];
 for(const s of SEED.items){const d=docs['item_'+s.id]; if(d&&d.deleted)continue; out.push(d?{...s,...d}:s)}
 for(const [k,d] of Object.entries(docs)) if(k.startsWith('item_')&&!seedMap[k.slice(5)]&&!d.deleted&&d.title&&tabName[d.tab]) out.push(d);
 for(const i of out){const to=SEED.alias?.[i.tab]?.[i.group];if(to)i.group=to}
 return out;
}
const getItem=id=>allItems().find(i=>i.id===id);
function saveItem(it){const {updatedAt,...d}=it;put('item_'+it.id,d)}
const custom=()=>docs.meta_sources||{reading:[],watching:[],handson:[]};
const sourcesFor=(t,cur)=>[...new Set([...SOURCES[t],...(custom()[t]||[]),...(cur?[cur]:[])])];
function addSource(t,name){const c={reading:[],watching:[],handson:[],...custom()};if(!sourcesFor(t).includes(name))c[t]=[...c[t],name];const {updatedAt,...d}=c;put('meta_sources',d)}

/* ---------- calculations ---------- */
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>iso(new Date());
const addDays=(s,n)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return iso(d)};
const nice=s=>s?new Date(s+'T12:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'';
const status=i=>i.status||'idle';
const rate=i=>i.perDay||TYPES[i.type].rate;
function calc(i){
 const total=+i.total||0, done=+i.done||0, left=Math.max(total-done,0);
 const days= total&&rate(i)>0 ? Math.ceil(left/rate(i)) : null;
 let finish='';
 if(days){const from=i.start&&i.start>today()?i.start:today();finish=addDays(from,days-((i.log||{})[today()]?0:1))}
 const pct= status(i)==='completed'?100: total?Math.min(100,Math.round(done/total*100)):0;
 let note='';
 if(status(i)!=='completed'&&i.end&&days){const have=Math.round((new Date(i.end+'T12:00')-new Date(today()+'T12:00'))/864e5)+1;
  note= have<=0?'Target date has passed': finish>i.end?`Needs ${Math.ceil(left/have)} a day to hit target`:'On track for target'}
 return {total,done,left,days,finish,pct,note};
}
function complete(i){i.status='completed';i.completedOn=today();if(i.total)i.done=+i.total}
function logUnits(i,n){
 const before=+i.done||0; let after=Math.max(0,before+n); if(i.total)after=Math.min(after,+i.total);
 const d=after-before; if(!d)return;
 i.done=after; i.log={...(i.log||{})}; i.log[today()]=Math.max(0,(i.log[today()]||0)+d); if(!i.log[today()])delete i.log[today()];
 if(!i.start)i.start=today();
 if(i.total&&after>=+i.total)complete(i); else i.status='progress';
}

/* ---------- navigation ---------- */
let view=location.hash.slice(1)||'overview';
let flt={type:'all',done:false,q:'',pri:'',group:''};
const tabName=Object.fromEntries(SEED.tabs);
const views=[['overview','Overview'],...(typeof renderCompetency==='function'?[['competency',APP.learning?'Competency scorecard':'Architect competency']]:[]),...(APP.slug==='study'&&typeof renderPractice==='function'?[['practice','Architecture in practice']]:[]),...(APP.slug==='study'&&typeof renderFocus==='function'?[['focus','Focused study guide']]:[]),...(APP.slug==='study'&&typeof renderCatalog==='function'?[['catalog','Technology resource catalog']]:[]),...(APP.slug==='study'&&typeof renderArchitectPlan==='function'?[['architect','Architect study plan']]:[]),...(typeof renderDomainFocus==='function'?[['focus','Focused study guide'],['catalog','Research-backed resource catalogue'],['architect',APP.learning?'Learning roadmap':'Architect study roadmap'],['comparison',APP.learning?'Technology & tool comparison':'Technology & OEM comparison']]:[]),...(typeof renderFoundationProjects==='function'?[['projects','Project studio']]:[]),...SEED.tabs,['notes','Notes'],['settings','Backup & sync']];
function go(v){view=v;flt={type:'all',done:false,q:'',pri:'',group:''};try{history.replaceState(null,'','#'+v)}catch(e){}render();scrollTo(0,0)}
addEventListener('hashchange',()=>{const v=location.hash.slice(1)||'overview';if(v!==view)go(v)});
function renderNav(){
 const items=allItems();
 const count=k=>{const a=items.filter(i=>i.tab===k);return a.filter(i=>status(i)==='completed').length+'/'+a.length};
 const nav=$('nav');
 nav.innerHTML='<div class="brand">'+APP.brand+'</div><select id="jump" aria-label="Go to tab">'+
  views.map(([k,n])=>`<option value="${k}" ${k===view?'selected':''}>${esc(n)}</option>`).join('')+(inClaude?'':APP.others.map(o=>`<option value="open:${o.href}">${o.name}</option>`).join(''))+'</select>'+
  views.map(([k,n])=>(k===SEED.tabs[0][0]||k==='notes'?'<hr>':'')+`<a href="#${k}" data-go="${k}" ${k===view?'aria-current="page"':''}>${esc(n)}${tabName[k]?`<small>${count(k)}</small>`:''}</a>`+(APP.subtabs&&tabName[k]&&k===view?subsOf(k).map(g=>`<a class="sub" href="#${k}" data-go="${k}" data-grp="${esc(g)}" ${flt.group===g?'aria-current="true"':''}>${esc(groupName(g))}<small>${items.filter(i=>i.tab===k&&inGroup(i,g)).length}</small></a>`).join(''):'')).join('')+(inClaude?'':'<hr>'+APP.others.map(o=>`<a href="${o.href}">${o.name}</a>`).join(''));
}
const syncLine=()=>`<span class="sync" id="sync">${esc(syncText)}</span>`;
function setSync(t){syncText=t;const e=$('#sync');if(e)e.textContent=t}

/* ---------- views ---------- */
function render(){
 if(!views.some(v=>v[0]===view))view='overview';
 renderNav();
 if(view==='overview'&&typeof renderStudyDashboard==='function')return renderStudyDashboard();
 if(view==='competency'&&typeof renderCompetency==='function')return renderCompetency();
 if(view==='focus'&&typeof renderDomainFocus==='function')return renderDomainFocus();
 if(view==='catalog'&&typeof renderDomainCatalog==='function')return renderDomainCatalog();
 if(view==='architect'&&typeof renderDomainPlan==='function')return renderDomainPlan();
 if(view==='projects'&&typeof renderFoundationProjects==='function')return renderFoundationProjects();
 if(view==='comparison'&&typeof renderDomainCompare==='function')return renderDomainCompare();
 if(view==='practice'&&APP.slug==='study'&&typeof renderPractice==='function')return renderPractice();
 if(view==='focus'&&APP.slug==='study'&&typeof renderFocus==='function')return renderFocus();
 if(view==='architect'&&APP.slug==='study'&&typeof renderArchitectPlan==='function')return renderArchitectPlan();
 if(view==='catalog'&&APP.slug==='study'&&typeof renderCatalog==='function')return renderCatalog();
 ({overview:renderOverview,notes:renderNotes,settings:renderSettings}[view]||renderTab)();
}
const ports=a=>`<div class="ports">${a.map(i=>`<button class="port ${status(i)}" data-port="${esc(i.id)}" title="${esc(i.title)} (${STATUS[status(i)]})" aria-label="${esc(i.title)}, ${STATUS[status(i)]}"></button>`).join('')}</div>`;
const legend=`<div class="legend"><span><i></i>Not started</span><span><i style="background:var(--prog)"></i>In progress</span><span><i style="background:var(--stop)"></i>Incomplete</span><span><i style="background:var(--done)"></i>Completed</span></div>`;
function renderOverview(){
 const a=allItems();
 let pagesToday=0; const days=new Set();
 for(const i of a)for(const [d,n] of Object.entries(i.log||{})){days.add(d);if(d===today()&&i.type==='reading')pagesToday+=n}
 let streak=0,d=today(); if(!days.has(d))d=addDays(d,-1); while(days.has(d)){streak++;d=addDays(d,-1)}
 const active=a.filter(i=>status(i)==='progress');
 $('main').innerHTML=`<div class="head"><h1>Where your study stands</h1>${syncLine()}</div>
 <div class="stats"><div><b>${a.filter(i=>status(i)==='completed').length}</b>completed of ${a.length}</div><div><b>${active.length}</b>in progress</div><div><b>${pagesToday}</b>pages read today</div><div><b>${streak}</b>day streak</div></div>
 ${APP.slug==='study'&&typeof renderCatalog==='function'?'<section class="panel arch-cta"><div><h2>Technology resource catalog</h2><p>Balanced, source-backed books and courses. Find the exact topic, edition and study length before adding it to your tracker.</p></div><a href="#catalog" data-go="catalog">Open technology catalog</a></section>':''}
 ${APP.slug==='study'&&typeof renderArchitectPlan==='function'?'<section class="panel arch-cta"><div><h2>Study with a plan</h2><p>24 weekly outcomes, labs and portfolio evidence.</p></div><a href="#architect" data-go="architect">Open architect study plan</a></section>':''}
 <section class="panel rack">${SEED.tabs.map(([k,n])=>{const x=a.filter(i=>i.tab===k);return `<div class="rackrow"><a href="#${k}" data-go="${k}">${esc(n)}</a>${ports(x)}<span>${x.length?Math.round(x.filter(i=>status(i)==='completed').length/x.length*100):0}%</span></div>`}).join('')}${legend}</section>
 <h2 class="group">In progress now</h2>
 <div id="list">${active.length?active.map(i=>card(i)).join(''):'<div class="empty">Nothing is in progress. Open a technology tab and log your first pages to start the clock.</div>'}</div>`;
}
const groupsOf=tab=>[...new Set([...(SEED.groups?.[tab]||[]),...allItems().filter(i=>i.tab===tab).map(i=>i.group).filter(Boolean)])];
const OTHER='~other';
const inGroup=(i,g)=>g===OTHER?!i.group:i.group===g;
const groupName=g=>g===OTHER?'Other':g;
/* sub-tabs: the sub-topics, plus "Other" for items that have none */
const subsOf=tab=>{const g=groupsOf(tab);return APP.other&&g.length&&allItems().some(i=>i.tab===tab&&!i.group)?[...g,OTHER]:g};
/* manual order: one saved list of ids per tab and category; new items go at the end */
const orderKey=(tab,type)=>'meta_order_'+tab+'_'+type;
function ordered(list,tab,type){const pos=new Map((docs[orderKey(tab,type)]?.ids||[]).map((id,n)=>[id,n]));return [...list].sort((a,b)=>(pos.get(a.id)??1e9)-(pos.get(b.id)??1e9))}
function moveItem(id,to){
 const item=getItem(id),shown=[...document.querySelectorAll('#list .item.'+item.type)].map(e=>e.dataset.id),from=shown.indexOf(id);
 const j=Math.max(0,Math.min(shown.length-1,to));
 if(from<0||j===from)return renderList();
 const ids=ordered(allItems().filter(i=>i.tab===item.tab&&i.type===item.type),item.tab,item.type).map(i=>i.id);
 ids.splice(ids.indexOf(id),1);
 ids.splice(ids.indexOf(shown[j])+(j>from?1:0),0,id);
 put(orderKey(item.tab,item.type),{ids});
 renderList();
 document.querySelector(`#list .item[data-id="${CSS.escape(id)}"]`)?.scrollIntoView({block:'nearest'});
}
function renderTab(){
 $('main').innerHTML=`<div class="head"><h1>${esc(tabName[view])}</h1>${syncLine()}</div>
 ${APP.slug==='study'&&typeof renderCatalog==='function'?'<section class="panel arch-cta"><div><h2>Research-backed catalog</h2><p>This tracker retains your existing titles, personal totals and progress. Verified editions and course metrics are in the technology catalog.</p></div><button type="button" id="catalogForTab">Find curated resources</button>'+(typeof focusOpenTab==='function'?'<button type="button" data-focus-tab="'+esc(view)+'">Focused study guide</button>':'')+(typeof practiceOpenTab==='function'?'<button type="button" id="practiceForTab">Customer designs & integration</button>':'')+'</section>':''}
 ${typeof renderDomainFocus==='function'?'<section class="panel arch-cta"><div><h2>'+ (APP.learning?'Foundation-first guidance':'Architecture-first guidance')+'</h2><p>'+ (APP.learning?'Open the matched reading and viewing recommendations, then complete the practical checkpoint.':'Focused resources, competency and customer design practice without replacing existing study items.')+'</p></div><button id="domainFocusForTab" type="button">Open focused study</button></section>':''}
 ${APP.subtabs?'<div class="subtabs" id="subtabs" role="group" aria-label="Sections"></div>':''}
 <section class="panel" id="panel"></section>
 <div class="bar">
  <div class="seg" role="group" aria-label="Category">${[['all','All','accent'],['reading','Reading','read'],['watching','Watching','watch'],['handson','Hands-on','lab']].map(([k,n,c])=>`<button data-type="${k}" style="--c:var(--${c})" aria-pressed="${flt.type===k}">${n}</button>`).join('')}</div>
  <div class="seg" role="group" aria-label="Section"><button data-sec="0" aria-pressed="${!flt.done}">Active <span id="na"></span></button><button data-sec="1" style="--c:var(--done)" aria-pressed="${flt.done}">Completed <span id="nc"></span></button></div>
  <input type="search" id="q" placeholder="Search this tab" aria-label="Search this tab" value="${esc(flt.q)}">
  <select id="pri" aria-label="Priority"><option value="">Any priority</option>${['Must','Should','Nice'].map(p=>`<option ${flt.pri===p?'selected':''}>${p}</option>`).join('')}</select>
  ${APP.subtabs?'':`<select id="grp" aria-label="Sub-topic" style="max-width:230px"><option value="">All sub-topics</option>${groupsOf(view).map(g=>`<option ${flt.group===g?'selected':''}>${esc(g)}</option>`).join('')}</select>`}
  <span class="spacer"></span><button class="pri" data-add>Add item</button>
 </div><div id="list"></div>`;
 const domainBtn=$('#domainFocusForTab');if(domainBtn)domainBtn.onclick=()=>domainFocusOpen(domainForTrackerTab(view));
 const practiceBtn=$('#practiceForTab');if(practiceBtn)practiceBtn.onclick=()=>practiceOpenTab(view);
 const catBtn=$('#catalogForTab');if(catBtn)catBtn.onclick=()=>{const domain=view==='sp'?'MPLS & service provider':(typeof INFRA_CATALOG!=='undefined'?INFRA_CATALOG.find(r=>r.tab===view)?.domain:'');catFilter={...CAT_FILTER_DEFAULT,domain:domain||''};go('catalog')};
 renderList();
}
function renderList(){
 const whole=allItems().filter(i=>i.tab===view);
 const a=flt.group?whole.filter(i=>inGroup(i,flt.group)):whole;
 if(APP.subtabs){const bar=$('#subtabs'),x=bar.scrollLeft;bar.hidden=!subsOf(view).length;
  bar.innerHTML=['',...subsOf(view)].map(g=>`<button data-grp="${esc(g)}" aria-pressed="${flt.group===g}">${esc(groupName(g)||'All sections')}<small>${g?whole.filter(i=>inGroup(i,g)).length:whole.length}</small></button>`).join('');bar.scrollLeft=x}
 const done=a.filter(i=>status(i)==='completed');
 $('#na').textContent=a.length-done.length;$('#nc').textContent=done.length;
 $('#panel').innerHTML=ports(a)+legend;
 const q=flt.q.toLowerCase();
 const list=a.filter(i=>(status(i)==='completed')===flt.done&&(flt.type==='all'||i.type===flt.type)&&(!flt.pri||i.priority===flt.pri)&&(!flt.group||inGroup(i,flt.group))&&(!q||(i.title+' '+i.source+' '+(i.group||'')).toLowerCase().includes(q)));
 if(!list.length){
  $('#list').innerHTML=`<div class="empty">${flt.done?'Finished items land here. Mark one Completed, or log its last page.':flt.type==='handson'?'No labs here yet. Add your first AWS, Azure, PNETLab, EVE-NG or Packet Tracer lab.':'Nothing matches. Change the filters or add an item.'}${flt.done?'':'<br><button class="pri" data-add>Add item</button>'}</div>`;return}
 let html='';
 for(const t of ['reading','watching','handson']){
  const x=list.filter(i=>i.type===t); if(!x.length)continue;
  let rows=x;
  if(APP.reorder)rows=ordered(x,view,t);
  else rows.sort((p,r)=>(status(r)==='progress')-(status(p)==='progress'));
  html+=`<h2 class="group">${TYPES[t].name}</h2>`+rows.map((i,n)=>card(i,APP.reorder?{n:n+1,of:rows.length}:null)).join('');
 }
 $('#list').innerHTML=html;
}
const opt=(arr,cur)=>arr.map(s=>`<option ${s===cur?'selected':''}>${esc(s)}</option>`).join('');
function card(i,at){
 const T=TYPES[i.type],c=calc(i),id=esc(i.id);
 return `<article class="item ${i.type}" data-id="${id}">
 <div class="top">${at?`<div class="ord"><button data-move="-1" aria-label="Move up" title="Move up" ${at.n===1?'disabled':''}>▲</button><input type="number" inputmode="numeric" data-pos min="1" max="${at.of}" value="${at.n}" aria-label="Position in list"><button data-move="1" aria-label="Move down" title="Move down" ${at.n===at.of?'disabled':''}>▼</button></div>`:''}<div class="what"><div class="title">${esc(i.title)}</div>
  <div class="tags"><b>${T.name}</b>, ${esc(i.source)}${i.group?', '+esc(i.group):''}${i.priority?', '+i.priority+(i.type==='watching'?' watch':' read'):''}${view==='overview'?', '+esc(tabName[i.tab]):''}${i.hasNotes?', you have notes':''}${/^https?:\/\//i.test(i.url||'')?` <a href="${esc(i.url)}" target="_blank" rel="noopener">Open</a>`:''}</div></div>
  <select class="status ${status(i)}" data-f="status" aria-label="Status">${Object.entries(STATUS).map(([k,n])=>`<option value="${k}" ${status(i)===k?'selected':''}>${n}</option>`).join('')}</select></div>
 <div class="ajm-item-action"><button type="button" class="ajm-resource" data-ajm-resource="tracker">Ask mentor</button></div>
 ${APP.slug==='study'&&typeof catTrackerMeta==='function'?catTrackerMeta(i):''}
 ${APP.slug==='study'&&typeof focusTrackerLink==='function'?focusTrackerLink(i):''}
 ${i.planWeek&&APP.slug==='study'&&typeof renderArchitectPlan==='function'?`<p class="tags">Architect roadmap • Week ${Number(i.planWeek)||0} · <a href="#architect" data-go="architect" data-arch-return="${Number(i.planWeek)||0}">View plan and evidence criteria</a></p>`:''}
 <div class="cols">
  <label>Source<select data-f="source">${opt(sourcesFor(i.type,i.source),i.source)}<option value="__new">Add a new name…</option></select></label>
  <label>${T.total}<input type="number" min="0" inputmode="numeric" data-f="total" value="${i.total??''}"></label>
  <label>${T.done}<input type="number" min="0" inputmode="numeric" data-f="done" value="${i.done??''}" placeholder="0"></label>
  <label>${T.per}<input type="number" min="0" step="any" inputmode="decimal" data-f="perDay" value="${rate(i)}"></label>
  <label>Days needed<span class="out">${status(i)==='completed'?'Done':c.days===null?'Add total':c.days}</span></label>
  <label>Start date<input type="date" data-f="start" value="${i.start||''}"></label>
  <label>End date (target)<input type="date" data-f="end" value="${i.end||''}" min="${i.start||''}"></label>
  <label>${status(i)==='completed'?'Finished on':'Projected finish'}<span class="out">${nice(status(i)==='completed'?i.completedOn:c.finish)||'–'}</span></label>
  ${status(i)==='completed'?'':`<label>Add today (${(i.log||{})[today()]||0} so far)<span class="logbox"><input type="number" inputmode="numeric" data-log aria-label="${T.unit} done today" placeholder="${T.unit}"><button data-logbtn>Log</button></span></label>`}
 </div>
 <div class="meter" title="${c.pct}%"><i style="width:${c.pct}%"></i></div>
 <div class="acts">${c.note?`<span class="tags" style="margin-right:auto">${c.note}</span>`:''}${i.type==='reading'&&!i.total?'<button data-find>Find page count</button>':''}${inClaude?'':'<button data-task>Add task</button>'}<button data-note>Add note</button><button data-edit>Edit</button></div>
 </article>`;
}
function refresh(){
 const y=scrollY;
 const f=document.activeElement, key=f&&f.closest('[data-id]')&&f.dataset.f?[f.closest('[data-id]').dataset.id,f.dataset.f]:null;
 renderNav(); if(tabName[view])renderList(); else render();
 if(key){const e=[...document.querySelectorAll('[data-id]')].find(x=>x.dataset.id===key[0]);e&&$(`[data-f="${key[1]}"]`,e)?.focus({preventScroll:true})}
 scrollTo(0,y);
}
let toastTimer;
function toast(msg,undo){
 const t=$('#toast');t.innerHTML=`<span></span>${undo?'<button>Undo</button>':''}`;t.firstChild.textContent=msg;t.style.display='flex';
 if(undo)t.lastChild.onclick=()=>{undo();t.style.display='none';refresh()};
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.style.display='none',6000);
}
function change(id,fn){
 const old=getItem(id), it={...old}; fn(it); saveItem(it);
 if(status(old)!=='completed'&&status(it)==='completed')toast('Moved to Completed',()=>saveItem(old));
 setTimeout(refresh,0);
}

/* ---------- page count lookup ---------- */
const cleanTitle=t=>t.replace(/\((19|20)?\d\d\s*\)|\(.*?notes\)/gi,' ').replace(/_/g,' ').replace(/\s+/g,' ').trim();
const score=(q,t)=>{const w=s=>new Set(s.toLowerCase().match(/[a-z0-9]+/g)||[]);const a=w(q),b=w(t);let n=0;a.forEach(x=>b.has(x)&&n++);return n/Math.max(a.size,b.size,1)};
async function getJSON(u){const r=await fetch(u,{signal:AbortSignal.timeout(9000)});if(!r.ok)throw new Error(r.status);return r.json()}
async function findPages(title){
 const q=cleanTitle(title);
 if(inClaude){
  const sample=await window.claude.use('sample'); if(!sample)throw new Error('unavailable');
  const r=await sample.json(`Give the page count of this technical book. Title: ${JSON.stringify(q)}. Reply with only JSON: {"matches":[{"title":"","authors":"","edition":"","pages":0}]} with up to 3 editions you actually know. If you do not know the book, return {"matches":[]}. Do not guess.`);
  return (r.matches||[]).filter(m=>+m.pages>0).map(m=>({title:String(m.title),info:[m.authors,m.edition,'from Claude’s knowledge, please verify'].filter(Boolean).join(', '),pages:Math.round(+m.pages)}));
 }
 const res=await Promise.allSettled([
  getJSON('https://www.googleapis.com/books/v1/volumes?maxResults=8&q='+encodeURIComponent(q)).then(j=>(j.items||[]).map(({volumeInfo:v})=>({title:v.title+(v.subtitle?': '+v.subtitle:''),info:[(v.authors||[]).join(' & '),(v.publishedDate||'').slice(0,4),'Google Books'].filter(Boolean).join(', '),pages:v.pageCount}))),
  getJSON('https://openlibrary.org/search.json?limit=8&fields=title,author_name,first_publish_year,number_of_pages_median&q='+encodeURIComponent(q+' language:eng')).then(j=>(j.docs||[]).map(d=>({title:d.title,info:[(d.author_name||[]).slice(0,2).join(' & '),d.first_publish_year,'Open Library'].filter(Boolean).join(', '),pages:d.number_of_pages_median})))
 ]);
 if(res.every(r=>r.status==='rejected'))throw new Error('offline');
 return res.flatMap(r=>r.value||[]).filter(m=>m.pages>0).map(m=>({...m,s:score(q,m.title)})).filter(m=>m.s>.25).sort((a,b)=>b.s-a.s).slice(0,5);
}
async function showMatches(box,title,input){
 box.textContent='Searching for the page count…';
 try{
  const m=await findPages(title);
  if(!box.isConnected)return;
  if(!m.length){box.textContent='No page count found for this title. Type it in the total field.';return}
  if(!input.value&&(m[0].s??1)>=.6)input.value=m[0].pages;
  box.innerHTML='<span>Pick the closest match, then check the count against your copy:</span>'+m.map(x=>`<button type="button" data-pages="${x.pages}"><b>${x.pages} pages</b> — ${esc(x.title)} (${esc(x.info)})</button>`).join('');
  box.querySelectorAll('button').forEach(b=>b.onclick=()=>input.value=b.dataset.pages);
 }catch(e){box.textContent='The page search could not run right now. Type the total, or try again.'}
}

/* ---------- add / edit dialog ---------- */
const dlg=$('#dlg');
function itemForm(item,tab){
 const i=item||{tab:tab||SEED.tabs[0][0],type:TYPES[flt.type]?flt.type:'reading'};
 dlg.innerHTML=`<form method="dialog"><h2>${item?'Edit item':'Add an item'}</h2><div class="form">
 <label>Technology tab<select name="tab">${SEED.tabs.map(([k,n])=>`<option value="${k}" ${k===i.tab?'selected':''}>${esc(n)}</option>`).join('')}</select></label>
 <label>Category<select name="type">${Object.entries(TYPES).map(([k,t])=>`<option value="${k}" ${k===i.type?'selected':''}>${t.name}</option>`).join('')}</select></label>
 <label class="wide">Book, course or lab name<input name="title" required value="${esc(i.title||'')}" autocomplete="off"></label>
 <div class="matches" aria-live="polite"></div>
 <label>Source<select name="source"></select></label>
 <label>New source name (optional)<input name="newsource" placeholder="e.g. A Cloud Guru"></label>
 <label><span data-l="total"></span><input type="number" min="0" name="total" value="${i.total??''}"></label>
 <label><span data-l="per"></span><input type="number" min="0" step="any" name="perDay" value="${item?rate(i):''}"></label>
 <label>Start date<input type="date" name="start" value="${i.start||''}"></label>
 <label>End date (target)<input type="date" name="end" value="${i.end||''}"></label>
 <label>Sub-topic (optional)<input name="group" list="groups" value="${esc(i.group||(flt.group===OTHER?'':flt.group)||'')}"><datalist id="groups">${groupsOf(i.tab).map(g=>`<option value="${esc(g)}">`).join('')}</datalist></label>
 <label>Priority<select name="priority"><option value="">None</option>${opt(['Must','Should','Nice'],i.priority)}</select></label>
 </div><div class="row">${item?'<button type="button" id="del" style="margin-right:auto;color:var(--stop)">Delete</button>':''}<button type="button" id="cancel">Cancel</button><button class="pri" value="ok">${item?'Save':'Add item'}</button></div></form>`;
 const f=$('form',dlg),el=f.elements,box=$('.matches',dlg);
 const sync=()=>{const t=el.type.value;el.source.innerHTML=opt(sourcesFor(t,t===i.type?i.source:''),i.source);
  $('[data-l=total]',dlg).textContent=TYPES[t].total;$('[data-l=per]',dlg).textContent=TYPES[t].per;el.perDay.placeholder=TYPES[t].rate};
 sync();el.type.onchange=sync;
 let timer,last=i.title||'';
 const look=()=>{const v=el.title.value.trim();if(el.type.value==='reading'&&el.source.value==='Book'&&v.length>5&&v!==last){last=v;el.total.value='';showMatches(box,v,el.total)}};
 el.title.oninput=()=>{clearTimeout(timer);timer=setTimeout(look,1100)};el.title.onchange=look;
 $('#cancel',dlg).onclick=()=>dlg.close();
 const del=$('#del',dlg);
 if(del)del.onclick=()=>{if(!del.dataset.sure){del.dataset.sure=1;del.textContent='Tap again to delete';return}
  saveItem({...item,deleted:true});dlg.close();refresh();toast('Item deleted',()=>saveItem({...item,deleted:false}))};
 f.onsubmit=()=>{
  clearTimeout(timer);
  const t=el.type.value,ns=el.newsource.value.trim();if(ns)addSource(t,ns);
  const n={...(item||{id:'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}),tab:el.tab.value,type:t,title:el.title.value.trim(),source:ns||el.source.value,
   total:+el.total.value||0,perDay:+el.perDay.value||TYPES[t].rate,start:el.start.value,end:el.end.value,group:el.group.value.trim(),priority:el.priority.value};
  saveItem(n);setTimeout(refresh,0);toast(item?'Saved':'Added to '+tabName[n.tab]);
 };
 dlg.showModal();
}

/* ---------- notes & files ---------- */
window.AJStudySaveMentorNote=function(n){
 if(!n||typeof n.text!=='string'||typeof n.question!=='string')throw Error('Invalid note');
 const title=('Mentor · '+n.question).slice(0,180),body=[n.kind,n.mode,n.context?.title,n.context?.url,n.text].filter(Boolean).join('\n\n').slice(0,22000);
 const key='note_mentor_'+(/^[\w-]{1,100}$/.test(n.id||'')?n.id:(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)));
 if(docs[key]&&!docs[key].deleted)return false;
 put(key,{title,body,link:'',created:Date.now()});if(view==='notes')renderNotes();return true;
};

let pendingLink='';
const allNotes=()=>Object.entries(docs).filter(([k,d])=>k.startsWith('note_')&&!d.deleted).map(([k,d])=>({key:k,...d})).sort((a,b)=>b.created-a.created);
function renderNotes(){
 const items=allItems(),name=Object.fromEntries(items.map(i=>[i.id,i.title]));
 $('main').innerHTML=`<div class="head"><h1>Notes</h1>${syncLine()}</div>
 <p>From Samsung Notes: open a note, choose Save as file (PDF, image or text), then upload it here.</p>
 <form class="panel" id="nf"><div class="form" style="margin-top:0">
  <label class="wide">Title<input name="title" placeholder="e.g. OSPF LSA types"></label>
  <label class="wide">Note<textarea name="body" rows="4"></textarea></label>
  <label>Attach a file<input type="file" name="file" ${inClaude?'accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.txt,.md"':''}></label>
  <label>Linked to<select name="link"><option value="">General</option>${SEED.tabs.map(([k,n])=>`<optgroup label="${esc(n)}">${items.filter(i=>i.tab===k).map(i=>`<option value="${esc(i.id)}" ${i.id===pendingLink?'selected':''}>${esc(i.title.slice(0,70))}</option>`).join('')}</optgroup>`).join('')}</select></label>
 </div><div class="row"><button class="pri">Save note</button></div></form>
 <div class="bar"><input type="search" id="nq" placeholder="Search notes" aria-label="Search notes"></div>
 <div class="notes" id="nl"></div>`;
 pendingLink='';
 const draw=q=>{const list=allNotes().filter(n=>(n.title+' '+n.body+' '+(n.file?.name||'')+' '+(name[n.link]||'')).toLowerCase().includes(q.toLowerCase()));
  $('#nl').innerHTML=list.length?list.map(n=>`<div class="panel note" data-note-key="${esc(n.key)}"><h2>${esc(n.title||n.file?.name||'Untitled note')}</h2>
   <div class="tags">${nice(n.created&&iso(new Date(n.created)))}${n.link&&name[n.link]?', '+esc(name[n.link]):''}</div>
   ${n.body?`<p>${esc(n.body)}</p>`:''}
   ${n.file?.asset&&/^image\//.test(n.file.type)?`<img alt="${esc(n.file.name)}" src="/_blob/${encodeURIComponent(n.file.asset)}">`:''}
   ${n.file?`<div><button data-open>Open ${esc(n.file.name)}</button></div>`:''}
   <div class="acts"><button data-delnote>Delete</button></div></div>`).join(''):'<div class="empty">No notes yet. Write one above or upload an exported file.</div>'};
 draw('');
 $('#nq').oninput=e=>draw(e.target.value);
 $('#nf').onsubmit=async e=>{
  e.preventDefault();const el=e.target.elements,file=el.file.files[0];
  if(!el.title.value.trim()&&!el.body.value.trim()&&!file){toast('Write something or attach a file first');return}
  const key='note_'+Date.now().toString(36);const btn=$('button',e.target);
  const n={title:el.title.value.trim(),body:el.body.value,link:el.link.value,created:Date.now()};
  if(file){btn.disabled=true;btn.textContent='Uploading…';
   try{n.file=await saveFile(key,file)}catch(err){toast(err.userMessage||'The file could not be saved. Use PDF, image or text under '+(inClaude?'32':'10')+' MB.');btn.disabled=false;btn.textContent='Save note';return}}
  put(key,n);renderNotes();toast('Note saved');
 };
}
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open(APP.filesDb,1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const idbDo=async(mode,fn)=>{const db=await idb();return new Promise((ok,no)=>{const t=db.transaction('f',mode),rq=fn(t.objectStore('f'));t.oncomplete=()=>ok(rq.result);t.onerror=()=>no(t.error)})};
async function saveFile(key,file){
 const meta={name:file.name,type:file.type,size:file.size};
 if(inClaude){
  const assets=await window.claude.use('assets'); if(!assets)throw {userMessage:'File upload is not available in this view. Type the note instead.'};
  const ext=file.name.split('.').pop().toLowerCase(),type={pdf:'application/pdf',txt:'text/plain',md:'text/markdown',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif'}[ext];
  if(!type)throw {userMessage:'Upload a PDF, image or text file. In Samsung Notes choose Save as file, then PDF.'};
  const r=await assets.upload(file,{type});return {...meta,type,asset:r.id};
 }
 if(file.size>10e6)throw {userMessage:'Keep each file under 10 MB.'};
 await idbDo('readwrite',s=>s.put(file,key));
 if(backend?.putFile){try{await backend.putFile(key,file)}catch(e){toast('File kept on this device; it did not sync')}}
 return meta;
}
async function openFile(key){
 const n=docs[key];
 if(n.file.asset){const a=document.createElement('a');a.href='/_blob/'+encodeURIComponent(n.file.asset);a.target='_blank';a.rel='noopener';document.body.append(a);a.click();a.remove();return}
 let blob=await idbDo('readonly',s=>s.get(key));
 if(!blob&&backend?.getFile)blob=await backend.getFile(key,n.file.type);
 if(!blob){toast('This file is stored on the device that uploaded it');return}
 download(n.file.name,blob);
}

/* ---------- backup, export, settings ---------- */
async function download(name,blob){
 if(inClaude){const d=await window.claude.use('downloads');if(!d){toast('Downloads are not available in this view');return}
  try{await d.save({filename:name,data:blob})}catch(e){toast('Download was not completed')}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
const loadScript=(src,integrity)=>new Promise((ok,no)=>{const s=document.createElement('script');s.integrity=integrity;s.crossOrigin='anonymous';s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)});
async function exportExcel(){
 try{if(!window.XLSX)await loadScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js','sha512-r22gChDnGvBylk90+2e/ycr3RVrDi8DIOkIGNhJlKfuyQM4tIRAI062MaV8sfjQKYVGjOBaZBOA87z+IhZE9DA==')}catch(e){toast('Excel export needs an internet connection');return}
 const wb=XLSX.utils.book_new(),a=allItems();
 for(const [k,n] of SEED.tabs){
  const rows=a.filter(i=>i.tab===k).map(i=>{const c=calc(i);return {Category:TYPES[i.type].name,Source:i.source,'Sub-topic':i.group||'',Name:i.title,Priority:i.priority||'',Status:STATUS[status(i)],Total:i.total||'',Done:i.done||0,'Per day':rate(i),'Days needed':c.days??'','Start date':i.start||'','End date':i.end||'','Completed on':i.completedOn||''}});
  const ws=XLSX.utils.json_to_sheet(rows);ws['!cols']=[10,16,18,60,9,12,8,8,8,12,12,12,12].map(w=>({wch:w}));
  XLSX.utils.book_append_sheet(wb,ws,n.replace(/[\\\/?*\[\]:]/g,'-').slice(0,31));
 }
 download(APP.slug+'-tracker.xlsx',new Blob([XLSX.write(wb,{type:'array',bookType:'xlsx'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
}
function renderSettings(){
 $('main').innerHTML=`<div class="head"><h1>Backup & sync</h1>${syncLine()}</div>
 <section class="panel"><h2>Export</h2><p>The Excel file has one sheet per technology tab. The backup file holds your progress and typed notes, and can be restored here or in another copy of this app. Uploaded files are not inside it.</p>
 <div class="bar"><button class="pri" id="xl">Download Excel</button><button id="bk">Download backup</button></div>
 <h2>Restore</h2><p>Choose a backup file. For each entry, the newer version is kept.</p><input type="file" id="rs" accept=".json"></section>
 ${inClaude?'':ghConfig()?`<section class="panel" style="margin-top:12px"><h2>GitHub sync</h2><p>Connected to ${esc(ghConfig().repo)} on this device.</p><div class="bar"><button class="pri" id="gsync">Sync now</button><button id="gout">Disconnect this device</button></div></section>`:`<section class="panel" style="margin-top:12px"><h2>GitHub sync</h2><p>Do this once on each device. Use a fine-grained token that can access only your private data repository, with Contents set to read and write. The token stays in this browser.</p><form id="gf" class="form"><label>Data repository<input name="repo" required pattern="[\\w.\\-]+/[\\w.\\-]+" value="amitkjoshi2025/study-tracker-data"></label><label>Access token<input name="token" type="password" required autocomplete="off"></label><div class="row wide"><button class="pri">Connect</button></div></form></section>`}`;
 $('#xl').onclick=exportExcel;
 $('#bk').onclick=()=>download(APP.slug+'-backup-'+today()+'.json',new Blob([JSON.stringify(docs)],{type:'application/json'}));
 $('#rs').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());let n=0;
   for(const [k,v] of Object.entries(d))if(/^(item|note|meta)_[\w-]+$/.test(k)&&v&&typeof v==='object'&&(v.updatedAt||0)>(docs[k]?.updatedAt||0)){docs[k]=v;backend&&backend.put(k,v);n++}
   cache();renderNav();toast(n+' entries restored')}catch(err){toast('That file is not a study tracker backup')}};
 $('#gsync')&&($('#gsync').onclick=()=>ghSync());
 $('#gout')&&($('#gout').onclick=()=>{localStorage.removeItem(GH_KEY);location.reload()});
 $('#gf')&&($('#gf').onsubmit=async e=>{e.preventDefault();const el=e.target.elements,cfg={repo:el.repo.value.trim(),token:el.token.value.trim()};
  try{const r=await gh(cfg,'');if(!r.private){toast('That repository is public. Use a private one for your data.');return}}
  catch(err){toast('Could not open that repository. Check the name and the token access.');return}
  localStorage.setItem(GH_KEY,JSON.stringify(cfg));startGitHub();await ghSync();renderSettings()});
}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
 const t=e.target.closest('button,a[data-go]');if(!t||dlg.contains(t))return;
 if(t.dataset.go){e.preventDefault();if(t.dataset.archReturn&&APP.slug==='study'&&typeof renderArchitectPlan==='function')archWeek=Number(t.dataset.archReturn);const g=t.dataset.grp;if(g===undefined)return go(t.dataset.go);flt.group=g;renderNav();return renderTab()}
 if(t.dataset.grp!==undefined){flt.group=t.dataset.grp;renderNav();return renderTab()}
 if(t.dataset.port){const i=getItem(t.dataset.port);if(view!==i.tab)go(i.tab);flt.done=status(i)==='completed';flt.q=i.title;return renderTab()}
 if(t.dataset.type){flt.type=t.dataset.type;return renderTab()}
 if(t.dataset.sec){flt.done=t.dataset.sec==='1';return renderTab()}
 if('add' in t.dataset)return itemForm(null,view);
 const noteEl=t.closest('[data-note-key]');
 if(noteEl){const k=noteEl.dataset.noteKey;
  if('open' in t.dataset)return openFile(k);
  if('delnote' in t.dataset){const {updatedAt,...d}=docs[k];put(k,{...d,deleted:true});renderNotes();toast('Note deleted',()=>put(k,d))}return}
 const card=t.closest('[data-id]');if(!card)return;const id=card.dataset.id;
 if(t.dataset.move){const at=+$('[data-pos]',card).value-1+ +t.dataset.move;moveItem(id,at);$(`.item[data-id="${CSS.escape(id)}"] [data-move="${t.dataset.move}"]:enabled`)?.focus({preventScroll:true});return}
 if('logbtn' in t.dataset){const n=+$('[data-log]',card).value;if(n)change(id,i=>logUnits(i,n));else $('[data-log]',card).focus()}
 if('task' in t.dataset)location.href=(APP.slug==='study'?'':'../')+'tasks/#new='+APP.slug+':'+id;
 if('edit' in t.dataset)itemForm(getItem(id));
 if('note' in t.dataset){pendingLink=id;go('notes')}
 if('find' in t.dataset){itemForm(getItem(id));showMatches($('.matches',dlg),getItem(id).title,$('[name=total]',dlg))}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('[data-log]')){e.preventDefault();e.target.nextElementSibling.click()}});
document.addEventListener('input',e=>{if(e.target.id==='q'){flt.q=e.target.value;renderList()}});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='jump'){if(el.value.startsWith('open:'))return void(location.href=el.value.slice(5));return go(el.value)}
 if(el.id==='pri'){flt.pri=el.value;return renderList()}
 if(el.id==='grp'){flt.group=el.value;return renderList()}
 if('pos' in el.dataset){const at=Math.round(+el.value)-1;return el.value===''?renderList():moveItem(el.closest('[data-id]').dataset.id,at)}
 const card=el.closest('[data-id]'),f=el.dataset.f;if(!card||!f)return;
 const id=card.dataset.id,v=el.value;
 if(f==='source'&&v==='__new'){const input=document.createElement('input');input.placeholder='Type the name, then Enter';el.replaceWith(input);input.focus();
  input.onkeydown=k=>{if(k.key==='Enter')input.blur();if(k.key==='Escape'){input.value='';input.blur()}};
  input.onblur=()=>{const n=input.value.trim();if(n){const t=getItem(id).type;addSource(t,n);change(id,i=>i.source=n)}else refresh()};return}
 change(id,i=>{
  if(f==='status'){if(v==='completed')complete(i);else{i.completedOn='';i.status=v;if(v==='progress'&&!i.start)i.start=today()}}
  else if(f==='done'){i.done=Math.max(0,+v||0);if(i.total&&i.done>=i.total)complete(i);else{i.status=i.done?'progress':'idle';i.completedOn=''}}
  else if(f==='total'){i.total=Math.max(0,+v||0)}
  else if(f==='perDay')i.perDay=Math.max(0,+v||0);
  else i[f]=v;
 });
});

/* ---------- cloud backends ---------- */
function merge(remote,fromServer){
 let changed=false;
 for(const [k,d] of Object.entries(remote))if((d.updatedAt||0)>(docs[k]?.updatedAt||0)){docs[k]=d;changed=true}
 if(fromServer)for(const [k,d] of Object.entries(docs))if((d.updatedAt||0)>(remote[k]?.updatedAt||0))backend.put(k,d);
 if(changed){cache();const a=document.activeElement;if(!dlg.open&&!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))refresh()}
}
const queue={};
function writer(write){return (id,d)=>{queue[id]=(queue[id]||Promise.resolve()).then(()=>write(id,JSON.parse(JSON.stringify(d)))).catch(()=>setSync('A change has not reached the cloud yet. It is kept on this device.'))}}
async function startClaude(){
 const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
 const uid=user&&await user.id();
 if(!db||!uid){setSync('Cloud storage is not available here. Saved in this browser only.');return}
 const col=db.collection('data/users/'+uid);
 let first=true;
 backend={put:writer((id,d)=>col.doc(id).set(d))};
 col.onSnapshot(s=>{
  const server=!s.metadata?.fromCache, remote={};s.docs.forEach(x=>remote[x.id]=x.data());
  merge(remote,first&&server);if(server){first=false;setSync('Synced to your cloud storage')}
 },()=>setSync('Cloud sync stopped. Reload the page to reconnect.'));
}
async function gh(cfg,path,opts={}){
 const r=await fetch('https://api.github.com/repos/'+cfg.repo+path,{cache:'no-store',...opts,headers:{Authorization:'Bearer '+cfg.token,Accept:'application/vnd.github+json'}});
 if(!r.ok)throw Object.assign(new Error('GitHub '+r.status),{status:r.status});
 return r.json();
}
const toB64=buf=>{const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const fromB64=s=>Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0));
async function ghRead(cfg,path){
 let meta; try{meta=await gh(cfg,'/contents/'+path)}catch(e){if(e.status===404)return null;throw e}
 return {sha:meta.sha,bytes:fromB64((await gh(cfg,'/git/blobs/'+meta.sha)).content)};
}
const ghWrite=(cfg,path,bytes,sha)=>gh(cfg,'/contents/'+path,{method:'PUT',body:JSON.stringify({message:'Update '+path,content:toB64(bytes),...(sha?{sha}:{})})});
let ghChain=Promise.resolve(),ghTimer;
/* pull, keep the newer copy of each entry, push back only if this device had something newer */
async function ghSyncOnce(){
 const cfg=ghConfig(); if(!cfg)return;
 for(let attempt=0;attempt<3;attempt++){
  const file=await ghRead(cfg,APP.data);
  const remote=file?JSON.parse(new TextDecoder().decode(file.bytes)):{};
  merge(remote,false);
  if(!Object.entries(docs).some(([k,d])=>(d.updatedAt||0)>(remote[k]?.updatedAt||0)))break;
  try{await ghWrite(cfg,APP.data,new TextEncoder().encode(JSON.stringify(docs)),file?.sha);break}
  catch(e){if(![409,422].includes(e.status)||attempt===2)throw e}
 }
 setSync('Synced with GitHub');
}
function ghSync(){
 clearTimeout(ghTimer);ghTimer=null;
 return ghChain=ghChain.then(ghSyncOnce).catch(e=>setSync(e.status===401?'GitHub token expired or wrong. Connect again under Backup & sync.':'Not synced yet. Your changes are kept on this device.'));
}
function startGitHub(){
 setSync('Connecting to GitHub…');
 backend={put(){setSync('Saving…');clearTimeout(ghTimer);ghTimer=setTimeout(ghSync,2500)},
  async putFile(k,file){await ghWrite(ghConfig(),APP.files+k,await file.arrayBuffer())},
  async getFile(k,type){const f=await ghRead(ghConfig(),APP.files+k);return f&&new Blob([f.bytes],{type})}};
 ghSync();
}
addEventListener('storage',e=>{if(e.key!==CACHE||!e.newValue)return;try{merge(JSON.parse(e.newValue),false)}catch(x){return}if(!inClaude&&ghConfig())ghSync()});
addEventListener('visibilitychange',()=>{if(!inClaude&&ghConfig()&&(document.visibilityState==='visible'||ghTimer))ghSync()});
render();
if(inClaude)startClaude().catch(()=>setSync('Cloud storage did not connect. Saved in this browser only.'));
else if(ghConfig())startGitHub();
if(!inClaude){addEventListener('online',()=>{if(ghConfig())ghSync()});setInterval(()=>{if(ghConfig()&&document.visibilityState==='visible'&&navigator.onLine)ghSync()},120000)}


