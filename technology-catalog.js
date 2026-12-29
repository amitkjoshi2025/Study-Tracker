/* Infrastructure-only curated library. No automatic writes to learner records. */
const CAT_FILTER_DEFAULT = {domain:'',scope:'',kind:'',level:'',year:'',provider:'',week:'',q:'',sort:'plan'};
let catFilter = {...CAT_FILTER_DEFAULT};
const catalogGroups = [...new Set(INFRA_CATALOG.map(x=>x.domain))];
const catalogById = Object.fromEntries(INFRA_CATALOG.map(r=>[r.id,r]));
const catalogGroupLabel = x => x.scope === 'Neutral' ? 'Vendor-neutral / technology-first' : 'OEM / product implementation';
const catTrackId = r => 'cat-v2-'+r.id.toLowerCase();
const catNormalize = s => String(s||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'');
const catSafeLink = u => typeof u==='string' && /^https:\/\//i.test(u);
const catUnknown = 'Not publicly confirmed';
function catalogCounts(list=INFRA_CATALOG){
 const counts={Book:{Neutral:0,OEM:0},'Video / course':{Neutral:0,OEM:0},Reference:{Neutral:0,OEM:0}};
 for(const r of list)counts[r.kind][r.scope]++;
 return counts;
}
function catalogMatches(r,f) {
 const q=String(f.q||'').trim().toLowerCase();
 const hay=[r.title,r.topic,r.domain,r.creator,r.provider,r.publisher,r.vendor,r.focus,r.isbn,r.id,r.note].filter(Boolean).join(' ').toLowerCase();
 return (!f.domain||r.domain===f.domain)&&(!f.scope||r.scope===f.scope)&&(!f.kind||r.kind===f.kind)&&
 (!f.level||r.level===f.level)&&(!f.provider||(r.provider||r.publisher)===f.provider)&&(!f.year||(f.year==='unknown'?r.year===null:String(r.year)===f.year))&&
 (!f.week||r.weeks.includes(Number(f.week)))&&(!q||q.split(/\s+/).every(t=>hay.includes(t)));
}
function catalogSelection(f=catFilter){
 const rank={Core:0,Alternative:1,Deep:2,Reference:3};
 const kinds={Book:0,'Video / course':1,Reference:2};
 const rows=INFRA_CATALOG.filter(r=>catalogMatches(r,f));
 return rows.sort((a,b)=>{
   if(f.sort==='newest')return (b.year??-1)-(a.year??-1)||a.title.localeCompare(b.title);
   if(f.sort==='title')return a.title.localeCompare(b.title);
   return catalogGroups.indexOf(a.domain)-catalogGroups.indexOf(b.domain)||kinds[a.kind]-kinds[b.kind]||
          (a.scope==='Neutral'?0:1)-(b.scope==='Neutral'?0:1)||(rank[a.priority]??9)-(rank[b.priority]??9)||a.title.localeCompare(b.title);
 });
}
function catExisting(r, items=allItems()){
 const linked=items.find(i=>i.id===catTrackId(r)||i.catalogId===r.id);
 if(linked)return {item:linked,linked:true};
 if(r.kind==='Reference')return null;
 const key=catNormalize(r.title);
 const type=r.kind==='Book'?'reading':'watching';
 // An exact normalized title is offered for inspection, never silently linked/overwritten.
 const item=items.find(i=>i.type===type&&catNormalize(i.title)===key);
 return item?{item,linked:false}:null;
}
function catMakeItem(r,old){
 if(r.kind==='Reference')return null;
 if(old?.id===catTrackId(r)&&old.catalogId===r.id)return {...old,deleted:false};
 const type=r.kind==='Book'?'reading':'watching';
 return {id:catTrackId(r),catalogId:r.id,tab:r.tab,type,group:r.topic,title:r.title,
  source:type==='reading'?'Book':r.provider||'Video course',url:r.sourceUrl,
  priority:r.priority==='Core'?'Must':r.priority==='Alternative'?'Nice':'Should',
  total:type==='reading'?r.pageCount:r.videoCount,done:0,status:'idle',perDay:type==='reading'?TYPES.reading.rate:TYPES.watching.rate};
}
function catAdd(r){
 if(!r||r.kind==='Reference')return;
 const existing=catExisting(r);
 if(existing){if(!existing.linked){toast('An existing title matches. Open and verify its edition first.');return;}return catOpen(existing.item);}
 const item=catMakeItem(r,docs['item_'+catTrackId(r)]);
 saveItem(item);renderNav();renderCatalogResults();
 toast('Resource added to your tracker');
}
function catOpen(item){
 if(!item)return;
 go(item.tab);flt.done=status(item)==='completed';flt.q=item.title;renderTab();
}
function catOpenWeek(week){
 catFilter={...CAT_FILTER_DEFAULT,week:String(week)};
 go('catalog');
}
function catField(label,value) {return '<div><dt>'+esc(label)+'</dt><dd>'+esc(value===null||value===undefined||value===''?catUnknown:value)+'</dd></div>';}
function catCatalogMeta(r){
 if(!r)return '';
 if(r.kind==='Book')return catField('Author / editor',r.creator)+catField('Publisher',r.publisher)+catField(r.dateType==='Copyright year'?'Copyright year':'Publication year',r.year)+catField('Edition / date',r.date)+catField('Pages',r.pageCount===null?null:r.pageCount.toLocaleString('en-IN'))+catField('ISBN / edition identifier',r.isbn);
 if(r.kind==='Video / course')return catField('Provider',r.provider)+catField('Instructor / presenter',r.creator)+catField('Publication year',r.year)+catField('Release / update evidence',r.date)+catField('Video count',r.videoCount===null?null:r.videoCount.toLocaleString('en-IN'))+catField('Length / course time',r.durationLabel)+catField('Lectures (not videos)',r.lectureCount)+catField('Labs (not videos)',r.labCount);
 return catField('Source organization',r.provider)+catField('Version / date',r.date);
}
function catTrackerMeta(item){
 const r=catalogById[item.catalogId];
 if(!r)return '';
 const details=r.kind==='Book'?[r.creator,r.publisher,r.date,r.pageCount===null?'Page count not confirmed':r.pageCount+' source-listed pages',r.isbn?'ISBN '+r.isbn:'']:[r.provider,r.creator,r.date,r.videoCount===null?'Video count not confirmed':r.videoCount+' videos',r.durationLabel,r.lectureCount===null?'':r.lectureCount+' lectures',r.labCount===null?'':r.labCount+' labs'];
 return '<div class="cat-tracker-meta"><b>'+esc(catalogGroupLabel(r))+' · '+esc(r.topic)+'</b><p>'+esc(details.filter(Boolean).join(' · '))+'</p><p>Research snapshot '+esc(r.checked)+' · your editable tracking total is separate from source metadata.</p><a href="#catalog" data-go="catalog">Browse technology catalog</a> · '+(catSafeLink(r.sourceUrl)?'<a href="'+esc(r.sourceUrl)+'" rel="noopener noreferrer" target="_blank">Verify source</a>':'')+'</div>';
}
function catCard(r,items){
 const exists=catExisting(r,items),isBook=r.kind==='Book',isVideo=r.kind==='Video / course';
 const sourceLink=catSafeLink(r.sourceUrl)?'<a class="cat-link" href="'+esc(r.sourceUrl)+'" target="_blank" rel="noopener noreferrer">Publisher / course source ↗</a>':'';
 const evidence=(r.evidenceUrls||[]).filter(catSafeLink).map((u,i)=>'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">Additional evidence '+(i+1)+' ↗</a>').join(' ');
 const track=r.kind==='Reference'?'':exists?
  '<button type="button" data-cat-open="'+esc(exists.item.id)+'">'+(exists.linked?'Open tracked item':'Inspect matching tracker title')+'</button>':
  '<button class="pri" type="button" data-cat-add="'+esc(r.id)+'">Add to my tracker</button>';
 return '<article class="cat-resource '+(r.scope==='Neutral'?'cat-neutral':'cat-oem')+'" data-cat-id="'+esc(r.id)+'"><header><div class="cat-chips"><span class="cat-chip cat-scope">'+esc(r.scope==='Neutral'?'Vendor-neutral':'OEM · '+(r.vendor||'Product'))+'</span><span class="cat-chip">'+esc(r.kind)+'</span><span class="cat-chip">'+esc(r.priority)+'</span></div><p class="cat-topic">'+esc(r.topic)+' · '+esc(r.level)+'</p><h3>'+esc(r.title)+'</h3></header><dl class="cat-meta">'+catCatalogMeta(r)+'</dl>'+
  (isBook?'<p class="cat-provenance">'+esc(r.pageBasis)+'</p>':isVideo?'<p class="cat-provenance">'+esc(r.videoBasis)+'. Duration is the provider-listed or explicitly calculated course length, not a study quota.</p>':'')+
  '<div class="cat-focus"><b>Study these topics</b><p>'+esc(r.focus)+'</p></div><p class="cat-provenance">Week '+esc(r.weeks.join(', '))+' · '+esc(r.access||'Check source access')+'</p>'+
  (r.note?'<p class="cat-provenance">'+esc(r.note)+'</p>':'')+
  (exists&&!exists.linked?'<p class="cat-alert">Matching legacy title: inspect edition and progress. No automatic merge.</p>':'')+
  '<div class="cat-actions">'+track+sourceLink+evidence+(typeof focusOpenResource==='function'?'<button type="button" data-focus-resource="'+esc(r.id)+'">Focused chapters / lessons</button>':'')+'<button type="button" class="ajm-resource" data-ajm-resource="catalog">Ask mentor</button></div><p class="cat-checked">Metadata checked '+esc(r.checked)+'</p></article>';
}
function catOptions(values,selected,allLabel) {
 return '<option value="">'+esc(allLabel)+'</option>'+values.map(([v,n])=>'<option value="'+esc(v)+'" '+(String(v)===String(selected)?'selected':'')+'>'+esc(n)+'</option>').join('');
}
function renderCatalog(){
 const root=$('main'),counts=catalogCounts(),books=counts.Book,videos=counts['Video / course'];
 const list=INFRA_CATALOG;
 const opts=(arr)=>arr.map(x=>[x,x]);
 const years=[...new Set(list.filter(x=>x.year!==null).map(x=>x.year))].sort((a,b)=>b-a).map(y=>[String(y),String(y)]);
 const providers=[...new Set(list.map(x=>x.provider||x.publisher).filter(Boolean))].sort();
 root.innerHTML='<div class="head"><h1>Technology resource catalog</h1>'+syncLine()+'</div>'+
  '<section class="panel cat-hero"><div><h2>Technology first, implementation second</h2><p>Use neutral foundations to understand the technology; compare real OEM implementations afterwards. A balanced shortlist, not a requirement to finish every book or course.</p><p class="cat-provenance">Research snapshot: 28 Dec 2026. Missing metadata is explicitly marked. Product version and update dates are not treated as original publication dates.</p><p><a href="latest/#research">Browse newly verified books, courses and references</a> — separate editorial review feed, targeted every 3 days.</p></div>'+
  '<div class="cat-balance"><div><b>Books — '+(books.Neutral+books.OEM)+'</b><div class="cat-bar"><span style="width:'+(books.Neutral/(books.Neutral+books.OEM)*100)+'%"></span><span></span></div><small>'+books.Neutral+' neutral · '+books.OEM+' OEM</small></div><div><b>Video / courses — '+(videos.Neutral+videos.OEM)+'</b><div class="cat-bar"><span style="width:'+(videos.Neutral/(videos.Neutral+videos.OEM)*100)+'%"></span><span></span></div><small>'+videos.Neutral+' neutral · '+videos.OEM+' OEM</small></div><small>Balance by resource count, not viewing hours. '+(counts.Reference.Neutral+counts.Reference.OEM)+' references excluded.</small></div></section>'+
  '<section class="panel cat-controls" aria-label="Resource filters"><div class="cat-filtergrid">'+
  '<label>Technology<select id="catDomain">'+catOptions(opts(catalogGroups),catFilter.domain,'All technologies')+'</select></label>'+
  '<label>Perspective<select id="catScope">'+catOptions([['Neutral','Vendor-neutral / technology-first'],['OEM','OEM / product-specific']],catFilter.scope,'Both perspectives')+'</select></label>'+
  '<label>Resource type<select id="catKind">'+catOptions(opts(['Book','Video / course','Reference']),catFilter.kind,'All resource types')+'</select></label>'+
  '<label>Learning level<select id="catLevel">'+catOptions(opts(['Foundation','Professional','Advanced','Design','Reference']),catFilter.level,'All levels')+'</select></label>'+
  '<label>Publication / copyright year<select id="catYear">'+catOptions([...years.filter(([y])=>y),['unknown','Not publicly confirmed']],catFilter.year,'All source-listed years')+'</select></label>'+
  '<label>Provider / publisher<select id="catProvider">'+catOptions(opts(providers),catFilter.provider,'All providers')+'</select></label>'+
  '<label>Roadmap week<select id="catWeek">'+catOptions(Array.from({length:24},(_,i)=>[String(i+1),'Week '+(i+1)+' — '+(typeof ARCH_WEEKS!=='undefined'?ARCH_WEEKS[i].topic:'')]),catFilter.week,'All weeks')+'</select></label>'+
  '<label>Sort<select id="catSort">'+[['plan','Technology, then neutral before OEM'],['newest','Newest confirmed publication'],['title','Title A–Z']].map(([v,l])=>'<option value="'+v+'" '+(catFilter.sort===v?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label></div>'+
  '<div class="cat-searchrow"><label class="cat-search">Search specific topics, title, ISBN, author or OEM<input type="search" id="catQ" placeholder="e.g. BGP, QoS, VXLAN, DNS, Aruba" value="'+esc(catFilter.q)+'"></label><button type="button" id="catReset">Reset filters</button><a href="technology-resource-catalog.csv" download>Export research CSV</a></div><p class="cat-provenance">Select one primary book/course per technology. Older standards-based books are references where relevant; provider course updates and unconfirmed release years remain separate.</p></section>'+
  '<div id="catSummary" class="cat-summary" role="status" aria-live="polite"></div><div id="catResults"></div>';
 const map={catDomain:'domain',catScope:'scope',catKind:'kind',catLevel:'level',catYear:'year',catProvider:'provider',catWeek:'week',catSort:'sort'};
 Object.entries(map).forEach(([id,key])=>{root.querySelector('#'+id).onchange=e=>{catFilter[key]=e.target.value;renderCatalogResults();}});
 root.querySelector('#catQ').oninput=e=>{catFilter.q=e.target.value;renderCatalogResults()};
 root.querySelector('#catReset').onclick=()=>{catFilter={...CAT_FILTER_DEFAULT};renderCatalog()};
 renderCatalogResults();
}
function renderCatalogResults(){
 const result=$('#catResults'),summary=$('#catSummary');if(!result||!summary)return;
 const rows=catalogSelection(),counts=catalogCounts(rows),items=allItems();
 summary.textContent=rows.length+' resources shown · '+counts.Book.Neutral+' neutral / '+counts.Book.OEM+' OEM books · '+counts['Video / course'].Neutral+' neutral / '+counts['Video / course'].OEM+' OEM courses'+(counts.Reference.Neutral+counts.Reference.OEM?' · '+(counts.Reference.Neutral+counts.Reference.OEM)+' references':'');
 if(!rows.length){result.innerHTML='<div class="empty">No matching resources. Change the topic or filters.</div>';return}
 if(catFilter.sort==='plan'){
  result.innerHTML=catalogGroups.filter(d=>rows.some(r=>r.domain===d)).map(d=>{
   const group=rows.filter(r=>r.domain===d);
   return '<section class="cat-domain"><h2>'+esc(d)+'</h2><div class="cat-grid">'+group.map(r=>catCard(r,items)).join('')+'</div></section>';
  }).join('');
 }else result.innerHTML='<div class="cat-grid">'+rows.map(r=>catCard(r,items)).join('')+'</div>';
 result.querySelectorAll('[data-cat-add]').forEach(button=>button.onclick=()=>catAdd(catalogById[button.dataset.catAdd]));
 result.querySelectorAll('[data-cat-open]').forEach(button=>button.onclick=()=>catOpen(getItem(button.dataset.catOpen)));
}
