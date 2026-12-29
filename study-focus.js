/* Independent section checklist; does not change full-book progress. */
const FOCUS_DEFAULT={domain:'',scope:'',kind:'',week:'',q:'',priority:'Core',evidence:'',resource:''};
let focusFilter={...FOCUS_DEFAULT};
const focusLabels={must:'Study now',review:'Review / deepen',defer:'Defer for now'};
function focusGuide(r){
 const exact=FOCUS_VERIFIED[r.id];if(exact)return {...exact,verified:true};
 const d=FOCUS_DOMAINS[r.domain]||['Technology behavior and design','Defer repeated material, not fundamentals.','Demonstrate a design and test.'];
 return {source:r.sourceUrl,verified:false,blocks:[
  focusB('topic-core','must','Find these topics in the source',r.focus),
  focusB('topic-review','review','Use as a gap check',d[0]),
  focusB('topic-defer','defer','Lower priority for this study pass',d[1])
 ]};
}
function focusKey(r,block){return 'meta_focus_v1_'+r.id+'_'+block.id}
function focusChecked(r,block){return docs[focusKey(r,block)]?.done===true}
function focusOverall(){
 let done=0,total=0,verified=0;
 for(const r of INFRA_CATALOG){const g=focusGuide(r);if(g.verified)verified++;for(const b of g.blocks.filter(b=>b.priority==='must')){total++;if(focusChecked(r,b))done++}}
 return {done,total,verified};
}
function focusMatching(r,f=focusFilter){
 const g=focusGuide(r),q=f.q.trim().toLowerCase(),hay=[r.title,r.topic,r.domain,r.id,r.focus,r.provider,r.creator,r.vendor,...g.blocks.map(b=>b.locator+' '+b.topic)].filter(Boolean).join(' ').toLowerCase();
 return (!f.domain||r.domain===f.domain)&&(!f.scope||r.scope===f.scope)&&(!f.kind||r.kind===f.kind)&&(!f.week||r.weeks.includes(Number(f.week)))&&(!f.priority||r.priority===f.priority)&&(!f.evidence||(f.evidence==='confirmed'?g.verified:!g.verified))&&(!f.resource||r.id===f.resource)&&(!q||q.split(/\s+/).every(x=>hay.includes(x)));
}
function focusOpenResource(id){focusFilter={...FOCUS_DEFAULT,priority:'',resource:id};go('focus')}
function focusOpenWeek(week){focusFilter={...FOCUS_DEFAULT,priority:'',week:String(week)};go('focus')}
function focusOpenTab(tab){focusFilter={...FOCUS_DEFAULT,priority:'',domain:INFRA_CATALOG.find(r=>r.tab===tab)?.domain||''};go('focus')}
function focusTrackerLink(i){
 const r=i.catalogId?catalogById[i.catalogId]:INFRA_CATALOG.find(r=>r.kind!=='Reference'&&catNormalize(r.title)===catNormalize(i.title));
 return r?'<button type="button" class="focus-inline-link" data-focus-resource="'+esc(r.id)+'">Focused chapters / lessons'+(i.catalogId?'':' · verify edition')+'</button>':'';
}
function focusCard(r){
 const g=focusGuide(r),must=g.blocks.filter(b=>b.priority==='must'),completed=must.filter(b=>focusChecked(r,b)).length,domain=FOCUS_DOMAINS[r.domain];
 const title=r.kind==='Book'?'Read':r.kind==='Video / course'?'Watch':'Reference';
 return '<article class="focus-card" data-focus-card="'+esc(r.id)+'"><header><div><p class="focus-meta">'+esc(r.domain)+' · '+esc(r.scope==='Neutral'?'Vendor-neutral':'OEM · '+(r.vendor||'product'))+' · '+esc(r.priority)+'</p><h3>'+esc(r.title)+'</h3><p class="focus-meta">'+esc([r.creator,r.provider||r.publisher,r.year?'Year '+r.year:'Year unconfirmed',r.kind==='Book'?r.pageCount+' pages':r.durationLabel,r.videoCount!=null?r.videoCount+' videos':null,'Week '+r.weeks.join(', ')].filter(Boolean).join(' · '))+'</p></div><span class="focus-evidence '+(g.verified?'confirmed':'topic')+'">'+(g.verified?'Verified outline':'Topic guidance')+'</span></header>'+
 '<div class="focus-progress"><div><b>'+completed+' / '+must.length+'</b> priority blocks checked</div><div role="progressbar" aria-label="Priority study blocks" aria-valuemin="0" aria-valuemax="'+must.length+'" aria-valuenow="'+completed+'"><i style="width:'+dashPct(completed,must.length)+'%"></i></div></div>'+
 '<p class="focus-explain">'+(g.verified?'Public publisher/provider index verified '+FOCUS_CHECKED+'. Range and clip durations, when shown, follow that index. Topic summaries and priorities are recommendations.':'Exact chapter, page or lesson numbering was not verified. Search for these topics in your copy; no inferred page range or clip count.')+'</p>'+
 '<div class="focus-blocks">'+['must','review','defer'].map(p=>{let blocks=g.blocks.filter(b=>b.priority===p);return !blocks.length?'':'<section><h4 class="focus-'+p+'">'+focusLabels[p]+'</h4>'+blocks.map(b=>'<div class="focus-block">'+(p==='defer'?'<span class="focus-arrow" aria-hidden="true">↳</span>':'<input type="checkbox" data-focus-check="'+esc(b.id)+'" aria-label="'+esc('Mark '+b.locator+' — '+b.topic+' studied')+'" '+(focusChecked(r,b)?'checked':'')+'>')+'<div><b>'+esc(b.locator)+'</b><p>'+esc(b.topic)+'</p>'+(b.extent?'<small>'+esc(b.extent)+'</small>':'')+'</div></div>').join('')+'</section>'}).join('')+'</div>'+
 (domain?'<div class="focus-output"><b>Prove your understanding</b><p>'+esc(domain[2])+'</p></div>':'')+
 '<footer><a href="'+esc(g.source)+'" target="_blank" rel="noopener noreferrer">'+(g.verified?'Verify outline / open source':'Open source and locate topics')+' ↗</a><button type="button" data-focus-catalog="'+esc(r.id)+'">Full '+title.toLowerCase()+' metadata</button></footer></article>';
}
function renderFocus(){
 const root=$('main'),stats=focusOverall(),opts=(x)=>x.map(v=>[v,v]);
 root.innerHTML='<div class="focus-page"><div class="head"><div><p class="dash-eyebrow">TARGETED LEARNING</p><h1>Focused study guide</h1><p class="dash-muted">Select the technology, then study the highest-value chapters or lessons first.</p></div>'+syncLine()+'</div>'+
 '<section class="focus-summary panel"><div><h2>Learn with purpose</h2><p>Study now = essential for the selected technology; Review = deepen or fill gaps; Defer = return if a specific project, certification or skill gap requires it. Never skip a foundation you cannot demonstrate.</p></div><div><b>'+stats.verified+' / '+INFRA_CATALOG.length+'</b><span>source-confirmed outlines</span></div><div><b>'+stats.done+' / '+stats.total+'</b><span>priority study blocks checked</span></div></section>'+
 '<section class="panel focus-filters" aria-label="Study guide filters"><div class="cat-filtergrid">'+
 '<label>Technology<select id="focusDomain">'+catOptions(opts(catalogGroups),focusFilter.domain,'All technologies')+'</select></label>'+
 '<label>Perspective<select id="focusScope">'+catOptions([['Neutral','Vendor-neutral'],['OEM','OEM']],focusFilter.scope,'Both')+'</select></label>'+
 '<label>Type<select id="focusKind">'+catOptions(opts(['Book','Video / course','Reference']),focusFilter.kind,'All resources')+'</select></label>'+
 '<label>Roadmap week<select id="focusWeek">'+catOptions(Array.from({length:24},(_,i)=>[String(i+1),'Week '+(i+1)+' — '+(typeof ARCH_WEEKS!=='undefined'?ARCH_WEEKS[i].topic:'')]),focusFilter.week,'All weeks')+'</select></label>'+
 '<label>Priority<select id="focusPriority">'+catOptions(opts(['Core','Deep','Alternative','Reference']),focusFilter.priority,'All priorities')+'</select></label>'+
 '<label>Evidence<select id="focusEvidence">'+catOptions([['confirmed','Verified chapter / lesson outlines'],['topic','Topic guidance only']],focusFilter.evidence,'All evidence levels')+'</select></label></div>'+
 '<div class="cat-searchrow"><label class="cat-search">Search technology or resource<input type="search" id="focusQ" placeholder="e.g. OSPF, EVPN, Wireshark, SD-WAN" value="'+esc(focusFilter.q)+'"></label><button id="focusReset">Show all resources</button></div>'+
 (focusFilter.resource?'<p class="focus-explain">Selected resource: '+esc(catalogById[focusFilter.resource]?.title||focusFilter.resource)+'</p>':'')+
 '<p class="focus-explain">Page ranges are printed-page TOC intervals when published (may include assessments and chapter reviews); ebook pagination varies. Course durations are displayed only where provider outlines confirmed them. Multiple provider skill counts may overlap, so selected skill numbers are not summed. Checklists sync via your existing tracker setup, independently of whole-resource pages/video totals.</p></section>'+
 '<div id="focusResultSummary" role="status" class="cat-summary"></div><div id="focusResults" class="focus-grid"></div></div>';
 for(const [id,key] of Object.entries({focusDomain:'domain',focusScope:'scope',focusKind:'kind',focusWeek:'week',focusPriority:'priority',focusEvidence:'evidence'}))root.querySelector('#'+id).onchange=e=>{focusFilter.resource='';focusFilter[key]=e.target.value;renderFocusResults()};
 root.querySelector('#focusQ').oninput=e=>{focusFilter.resource='';focusFilter.q=e.target.value;renderFocusResults()};
 root.querySelector('#focusReset').onclick=()=>{focusFilter={...FOCUS_DEFAULT,priority:''};renderFocus()};
 renderFocusResults();
}
function renderFocusResults(){
 const result=$('#focusResults'),summary=$('#focusResultSummary');if(!result||!summary)return;
 const rows=INFRA_CATALOG.filter(r=>focusMatching(r)).sort((a,b)=>catalogGroups.indexOf(a.domain)-catalogGroups.indexOf(b.domain)||Number(!!FOCUS_VERIFIED[b.id])-Number(!!FOCUS_VERIFIED[a.id])||(a.scope==='Neutral'?0:1)-(b.scope==='Neutral'?0:1));
 summary.textContent=rows.length+' resources · '+rows.filter(r=>focusGuide(r).verified).length+' verified outlines · '+rows.filter(r=>!focusGuide(r).verified).length+' topic-only guides';
 result.innerHTML=rows.length?rows.map(focusCard).join(''):'<div class="empty">No matching guides. Change filters or select all resources.</div>';
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-focus-resource],[data-focus-catalog],[data-focus-week],[data-focus-tab]');if(!t)return;e.preventDefault();
 if(t.dataset.focusResource)return focusOpenResource(t.dataset.focusResource);
 if(t.dataset.focusWeek)return focusOpenWeek(Number(t.dataset.focusWeek));
 if(t.dataset.focusTab)return focusOpenTab(t.dataset.focusTab);
 if(t.dataset.focusCatalog){const r=catalogById[t.dataset.focusCatalog];if(r){catFilter={...CAT_FILTER_DEFAULT,q:r.id};go('catalog')}}
});
document.addEventListener('change',e=>{
 const el=e.target;if(!el.matches('[data-focus-check]'))return;
 const r=catalogById[el.closest('[data-focus-card]')?.dataset.focusCard],b=r&&focusGuide(r).blocks.find(b=>b.id===el.dataset.focusCheck);
 if(!r||!b||b.priority==='defer')return;
 put(focusKey(r,b),{done:el.checked,resource:r.id,block:b.id});
 const card=el.closest('[data-focus-card]'),tmp=document.createElement('template');tmp.innerHTML=focusCard(r);
 card.querySelector('.focus-progress').replaceWith(tmp.content.querySelector('.focus-progress'));
 const s=focusOverall(),top=$('.focus-summary');if(top)top.lastElementChild.querySelector('b').textContent=s.done+' / '+s.total;
});
