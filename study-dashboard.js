/* Read-only statistical overview. Calculations never mutate learner records. */
const DASH_TYPES=['reading','watching','handson'];
const DASH_STATES=['completed','progress','incomplete','idle'];
const DASH_UNITS={reading:'pages',watching:'videos',handson:'labs'};
let dashFilter={tab:'',type:'',period:14};
const dashNum=n=>Number.isFinite(Number(n))?Math.max(0,Number(n)):0;
const dashPct=(n,d)=>d>0?Math.round(n/d*100):0;
const dashFmt=n=>n.toLocaleString('en-IN',{maximumFractionDigits:1});
const dashCount=(a,s)=>a.filter(i=>(DASH_STATES.includes(i.status)?i.status:'idle')===s).length;
function dashboardStats(items,date,period,dayShift){
 const state=Object.fromEntries(DASH_STATES.map(s=>[s,dashCount(items,s)]));
 const units=Object.fromEntries(DASH_TYPES.map(t=>{
  const a=items.filter(i=>i.type===t), known=a.filter(i=>dashNum(i.total)>0);
  const total=known.reduce((s,i)=>s+dashNum(i.total),0);
  const done=known.reduce((s,i)=>s+Math.min(dashNum(i.done),dashNum(i.total)),0);
  const left=known.filter(i=>i.status!=='completed').reduce((s,i)=>s+Math.max(0,dashNum(i.total)-dashNum(i.done)),0);
  return [t,{items:a.length,known:known.length,unknown:a.length-known.length,total,done,left,completed:dashCount(a,'completed')}];
 }));
 const days=Array.from({length:period},(_,i)=>({date:dayShift(date,i-period+1),reading:0,watching:0,handson:0}));
 const dayMap=new Map(days.map(d=>[d.date,d])),actualDays=new Set();
 for(const i of items)for(const [d,n] of Object.entries(i.log||{})){
  if(!DASH_TYPES.includes(i.type)||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(d)||d>date||dashNum(n)<=0)continue;
  actualDays.add(d);const rec=dayMap.get(d);if(rec)rec[i.type]+=dashNum(n);
 }
 let streak=0,d=actualDays.has(date)?date:dayShift(date,-1);
 while(actualDays.has(d)){streak++;d=dayShift(d,-1)}
 const pending=items.filter(i=>i.status!=='completed');
 const dated=pending.filter(i=>typeof i.end==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(i.end));
 const overdue=dated.filter(i=>i.end<date),upcoming=dated.filter(i=>i.end>=date&&i.end<=dayShift(date,6));
 const active=pending.filter(i=>i.status==='progress');
 const high=pending.filter(i=>i.priority==='Must');
 const rank=i=>i.end&&i.end<date?0:i.end&&i.end<=dayShift(date,6)?1:i.status==='progress'?2:i.priority==='Must'?3:i.status==='incomplete'?4:5;
 const queue=pending.filter(i=>!i.start||i.start<=date||i.end&&i.end<=dayShift(date,6)).sort((a,b)=>rank(a)-rank(b)||(a.end||'9999').localeCompare(b.end||'9999')||((a.priority==='Must'?0:1)-(b.priority==='Must'?0:1))||a.title.localeCompare(b.title));
 return {state,units,days,streak,active,overdue,upcoming,high,queue,activeDays:days.filter(d=>DASH_TYPES.some(t=>d[t]>0)).length,dated:dated.length,unplanned:pending.length-dated.length,total:items.length};
}
function dashBar(parts,total){
 return '<div class="dash-stack" role="img" aria-label="'+esc(parts.map(([key,n])=>STATUS[key]+': '+n).join(', '))+'">'+parts.map(([k,n])=>n?'<i class="dash-'+k+'" style="width:'+n/Math.max(1,total)*100+'%"></i>':'').join('')+'</div>';
}
function dashItemList(items,empty,limit=6){
 if(!items.length)return '<p class="dash-empty">'+esc(empty)+'</p>';
 return '<div class="dash-list">'+items.slice(0,limit).map(i=>'<button type="button" class="dash-item" data-port="'+esc(i.id)+'"><span><b>'+esc(i.title)+'</b><small>'+esc(tabName[i.tab]||i.tab)+' · '+esc(TYPES[i.type]?.name||i.type)+' · '+esc(i.priority||'No priority')+(i.end?' · '+esc(nice(i.end)):'')+'</small></span><span aria-hidden="true">›</span></button>').join('')+'</div>'+(items.length>limit?'<small class="dash-muted">Showing '+limit+' of '+items.length+'; use the domain list to see the remainder.</small>':'');
}
function dashDomainOpen(tab,type,done,priority){
 go(tab);flt.type=type||'all';flt.done=done||false;flt.pri=priority||'';renderTab();
}
function dashChart(s,t){
 const entries=s.days,peak=Math.max(1,...entries.map(d=>d[t])),sum=entries.reduce((n,d)=>n+d[t],0),last=entries.at(-1)[t];
 return '<div class="dash-chart" style="--series:var(--'+({reading:'read',watching:'watch',handson:'lab'}[t])+')"><div class="dash-chart-head"><span>'+esc(TYPES[t].name)+'</span><b>'+dashFmt(sum)+' '+DASH_UNITS[t]+'</b></div><div class="dash-columns" role="img" aria-label="'+esc(entries.map(d=>d.date+': '+d[t]+' '+DASH_UNITS[t]).join('; '))+'">'+entries.map(d=>'<div title="'+esc(d.date+': '+dashFmt(d[t])+' '+DASH_UNITS[t])+'"><i style="height:'+(d[t]/peak*100)+'%"></i></div>').join('')+'</div><div class="dash-axis"><span>'+esc(entries[0].date.slice(5))+'</span><span>Today: '+dashFmt(last)+'</span><span>'+esc(entries.at(-1).date.slice(5))+'</span></div></div>';
}
function renderStudyDashboard(){
 const all=allItems(), a=all.filter(i=>(!dashFilter.tab||i.tab===dashFilter.tab)&&(!dashFilter.type||i.type===dashFilter.type)), s=dashboardStats(a,today(),dashFilter.period,addDays);
 const pct=dashPct(s.state.completed,s.total), fg=typeof focusOverall==='function'?focusOverall():null, ap=typeof practiceProgress==='function'?practiceProgress(dashFilter.tab):null;
 const options=(list,current,placeholder)=>'<option value="">'+esc(placeholder)+'</option>'+list.map(([v,l])=>'<option value="'+esc(v)+'" '+(v===current?'selected':'')+'>'+esc(l)+'</option>').join('');
 const domainRows=SEED.tabs.filter(([k])=>!dashFilter.tab||k===dashFilter.tab).map(([k,n])=>{
  const subset=a.filter(i=>i.tab===k),count=Object.fromEntries(DASH_STATES.map(x=>[x,dashCount(subset,x)])),p=dashPct(count.completed,subset.length);
  return '<div class="dash-domain"><button data-dash-tab="'+esc(k)+'" class="dash-domain-link">'+esc(n)+'</button><span class="dash-domain-numbers">'+count.completed+' / '+subset.length+'</span>'+dashBar(DASH_STATES.map(x=>[x,count[x]]),subset.length)+'<b>'+p+'%</b><span class="dash-domain-detail">'+count.progress+' active · '+count.incomplete+' incomplete · '+count.idle+' not started</span></div>';
 }).join('');
 const unitRows=DASH_TYPES.filter(t=>!dashFilter.type||dashFilter.type===t).map(t=>{
  const u=s.units[t],p=dashPct(u.done,u.total);
  return '<article class="dash-unit" style="--series:var(--'+({reading:'read',watching:'watch',handson:'lab'}[t])+')"><div><span>'+esc(TYPES[t].name)+'</span><b>'+dashFmt(u.left)+'</b><small>'+DASH_UNITS[t]+' remaining with known totals</small></div><div class="dash-unit-track"><i style="width:'+p+'%"></i></div><p>'+dashFmt(u.done)+' / '+dashFmt(u.total)+' logged or recorded in known totals · '+p+'%</p><small>'+u.completed+' of '+u.items+' items marked complete · '+u.unknown+' without a usable total</small></article>';
 }).join('');
 $('main').innerHTML='<div class="dash-page"><div class="head"><div><p class="dash-eyebrow">'+(APP.eyebrow?esc(APP.eyebrow):APP.slug==='cloud'?'CLOUD INFRASTRUCTURE':APP.slug==='security'?'SECURITY ARCHITECTURE':'ENTERPRISE INFRASTRUCTURE')+'</p><h1>Study performance</h1><p class="dash-muted">Know what to study next, what is due, and how you are progressing.</p></div>'+syncLine()+'</div>'+
 '<div class="dash-filter"><label>Technology<select id="dashTab">'+options(SEED.tabs,dashFilter.tab,'All technologies')+'</select></label><label>Activity<select id="dashType">'+options(DASH_TYPES.map(t=>[t,TYPES[t].name]),dashFilter.type,'All activities')+'</select></label><label>Log window<select id="dashPeriod">'+[7,14,30].map(n=>'<option value="'+n+'" '+(n===dashFilter.period?'selected':'')+'>'+n+' days</option>').join('')+'</select></label><button id="dashReset">Reset filters</button></div>'+
 '<section class="dash-hero"><article class="dash-completion"><div class="dash-donut" style="--pct:'+pct+'%" role="img" aria-label="'+pct+' percent of items marked complete"><div><b>'+pct+'%</b><small>item completion</small></div></div><div><h2>'+s.state.completed+' of '+s.total+' completed</h2><p>Completion is based on item status, not pages or hours.</p>'+dashBar(DASH_STATES.map(x=>[x,s.state[x]]),s.total)+'<div class="dash-status-grid">'+DASH_STATES.map(x=>'<span><i class="dash-'+x+'"></i><b>'+s.state[x]+'</b> '+esc(STATUS[x])+'</span>').join('')+'</div></div></article>'+
 '<article class="dash-kpi"><span>Study streak</span><b>'+s.streak+' <small>days</small></b><p>'+s.activeDays+' of '+dashFilter.period+' days with positive logged activity</p></article><article class="dash-kpi"><span>Overdue targets</span><b class="'+(s.overdue.length?'dash-warn':'')+'">'+s.overdue.length+'</b><p>'+s.upcoming.length+' due within 7 days · '+s.unplanned+' unfinished without target</p></article><article class="dash-kpi"><span>High-priority backlog</span><b>'+s.high.length+'</b><p>'+s.active.length+' currently in progress</p></article></section>'+
 (typeof domainResourceStats==='function'?domainDashboardShortcuts():'<section class="dash-shortcuts"><a href="#competency" data-go="competency"><span>Architect competency</span><b>Assess job readiness</b><small>14 domains · evidence-based self-assessment · industry cases &amp; presales drafts</small></a><a href="#focus" data-go="focus" aria-label="Open focused study guide"><span>Focused study</span><b>Read / watch only what matters</b><small>'+(fg?fg.done+' / '+fg.total+' priority study blocks checked across the catalogue':'Topic-aligned reading & viewing guidance')+'</small></a><a href="#catalog" data-go="catalog" aria-label="Open technology catalog"><span>Resource catalogue</span><b>Open technology catalog</b><small>Compare editions, providers and scope</small></a><a href="#architect" data-go="architect" aria-label="Open architect study plan"><span>Architect roadmap</span><b>Open architect study plan</b><small>24 weeks · design evidence</small></a>'+(ap?'<a href="#practice" id="dashPractice" aria-label="Open architecture practice"><span>Customer architecture</span><b>Design, integrate & troubleshoot</b><small>'+ap.reviewed+' / '+ap.total+' self-reviewed cases'+(dashFilter.tab?' in selected technology':'')+'</small></a>':'')+'</section>')+
 '<section class="dash-section"><div class="dash-section-head"><h2>Workload by learning method</h2><span>Separate units; unknown totals excluded</span></div><div class="dash-units">'+unitRows+'</div></section>'+
 '<div class="dash-split"><section class="panel dash-panel"><div class="dash-section-head"><h2>Study activity</h2><span>Last '+dashFilter.period+' days</span></div>'+DASH_TYPES.filter(t=>!dashFilter.type||dashFilter.type===t).map(t=>dashChart(s,t)).join('')+'<p class="dash-muted">Logs only; editing a total or marking complete does not backfill activity. Each series uses its own scale.</p></section><section class="panel dash-panel"><div class="dash-section-head"><h2>Next study priorities</h2><span>Deadline → active → must study</span></div>'+dashItemList(s.queue,'No unfinished items under these filters.')+'<p class="dash-muted">A suggested queue, not a change to your study plan. Open an item to edit its target or log progress.</p></section></div>'+
 '<section class="panel dash-panel"><div class="dash-section-head"><h2>Technology progress</h2><span>Completed / tracked items</span></div><div class="dash-domain-list">'+domainRows+'</div>'+legend+'</section>'+
 '<div class="dash-split"><section class="panel dash-panel"><div class="dash-section-head"><h2>Overdue</h2><span>'+s.overdue.length+' items</span></div>'+dashItemList([...s.overdue].sort((a,b)=>a.end.localeCompare(b.end)),'No overdue dated items.')+'</section><section class="panel dash-panel"><div class="dash-section-head"><h2>Due in the next 7 days</h2><span>'+s.upcoming.length+' items</span></div>'+dashItemList([...s.upcoming].sort((a,b)=>a.end.localeCompare(b.end)),'Nothing due in the next 7 days.')+'</section></div>'+
 '<details class="panel dash-panel"><summary>All in-progress study items ('+s.active.length+')</summary><div class="dash-active">'+(s.active.length?s.active.map(i=>card(i)).join(''):'<p class="dash-empty">Start a resource from a technology tab or the focused study guide.</p>')+'</div></details></div>';
 const root=$('main');const practice=root.querySelector('#dashPractice');if(practice)practice.onclick=e=>{e.preventDefault();if(dashFilter.tab)practiceOpenTab(dashFilter.tab);else practiceOpenWeek(1)};root.querySelector('#dashTab').onchange=e=>{dashFilter.tab=e.target.value;renderStudyDashboard()};root.querySelector('#dashType').onchange=e=>{dashFilter.type=e.target.value;renderStudyDashboard()};root.querySelector('#dashPeriod').onchange=e=>{dashFilter.period=Number(e.target.value);renderStudyDashboard()};root.querySelector('#dashReset').onclick=()=>{dashFilter={tab:'',type:'',period:14};renderStudyDashboard()};
 root.querySelectorAll('[data-dash-tab]').forEach(b=>b.onclick=()=>dashDomainOpen(b.dataset.dashTab,dashFilter.type));
}


