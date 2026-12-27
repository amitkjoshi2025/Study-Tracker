'use strict';
// Loaded before the portal so shared render functions can be called after initialization.
let daily=null, cyberLimit=5;
const shortDate=i=>i.date?i.date+(daily?.date===i.date?' · today':' · published'):'Library selection · publication date not verified';
function dailyCard(i,n){
  return '<article class="daily-item"><div class="daily-rank">'+String(n+1).padStart(2,'0')+'</div><div><p class="meta">'+esc(shortDate(i))+' · '+esc(i.source||'Source')+'</p><h3>'+esc(i.title)+'</h3>'+ (i.evidence?'<p class="evidence">'+esc(i.evidence)+'</p>':'')+
  '<p class="digest">'+esc(i.excerpt||i.note||'Open original source for context.')+'</p>'+ (i.vertical?'<p class="meta">'+esc([i.vertical,i.size,i.scope].filter(Boolean).join(' · '))+'</p>':'')+'<div class="actions">'+ext(i.url,'Read source')+(i.case_id?'<button data-case-open="'+esc(i.case_id)+'">Case details</button>':i.id?saveBtn(i.id):'')+'</div></div></article>';
}
function dailyColumn(title,field,target){
 let list=daily?.[field]||[];
 return '<section class="daily-column"><div class="daily-head"><h2>'+esc(title)+'</h2><span>'+list.length+' selected</span></div>'+ (list.length?list.map(dailyCard).join(''):'<p class="muted">No suitable source records yet. Check source health.</p>')+'<div class="daily-tail"><button data-view="'+target+'">Explore all '+(field==='cases'?'case studies':'resources')+'</button></div></section>';
}
function dailyHome(){
 return '<section class="daily-board"><div class="daily-title"><div><h2>Daily intelligence shortlist</h2><p>Up to seven selected per section. Newest evidence first; older sources retain their publication dates.</p></div><a class="cyber-link" href="cybersecurity/">Cybersecurity briefing ↗</a></div>'+
 (daily?'<p class="meta">Selection date: '+esc(daily.date)+' · case candidates are not verified customer facts</p><div class="daily-grid">'+dailyColumn('Market radar','market','Market & Technology')+dailyColumn('Potential customer case studies','cases','Case Studies')+dailyColumn('Technology signals','technology','Market & Technology')+'</div>':'<p>Daily selection is being generated. Full resources remain below.</p>')+'</section>';
}
function salesToolkit(){
 const resources=[
 ['Discovery & RFx','Document business objectives, scope, constraints, existing architecture, risks, evaluation criteria and commercial assumptions. Produce a requirements traceability matrix.'],
 ['Vendor discovery','Compare at least three suitable offerings by requirements, architecture, interoperability, support, licensing and exit strategy. Use Market Radar and direct vendor documentation; do not equate announcements with verified capabilities.'],
 ['Proof of concept','Agree test objectives, a baseline, success thresholds, failure / recovery scenarios and sign-off owners before installation.'],
 ['Business value','Translate technical change into downtime, service cost, staff hours and risk exposure. Validate each assumption with the customer.'],
 ['Sales & marketing','Identify stakeholder roles; qualify budget, buying trigger and procurement timing; develop an evidence-linked industry message.']
 ];
 return '<h2>Presales, sales & marketing toolkit</h2><p><a class="cyber-link" href="oem.html">Open source-backed OEM comparison</a></p><p class="muted">Reusable planning guidance, not facts about a specific customer.</p><div class="grid">'+resources.map(([t,b])=>card(t,'<p>'+esc(b)+'</p>')).join('')+'</div><section class="section"><h2>Illustrative ROI & TCO calculator</h2><article class="card"><p>Use one currency consistently; enter your own estimates. Undiscounted simple comparison; risk, tax and financing excluded.</p><div class="row roi">'+['Current annual cost','Proposed annual cost','Annual additional benefit','One-time transition cost','Years'].map((x,n)=>'<label>'+x+'<input id="roi'+n+'" type="number" min="'+(n===4?1:0)+'" value="'+[100000,80000,10000,30000,3][n]+'"></label>').join('')+'</div><div id="roiResult" class="metric"></div></article></section><section class="section"><h2>Vendor & market research</h2><div class="grid">'+(daily?.market||[]).map(sourceCard).join('')+'</div></section>';
}
function calculateROI(){
 const field=n=>Number(document.querySelector('#roi'+n)?.value),v=[0,1,2,3,4].map(field),r=document.querySelector('#roiResult');if(!r)return;
 if(v.some(x=>!Number.isFinite(x)||x<0)||v[4]<1){r.textContent='Enter valid non-negative costs and years.';return}
 const [current,proposed,benefit,transition,years]=v,net=current-proposed+benefit,investment=transition+proposed*years,netValue=net*years-transition;
 r.innerHTML='<small>Baseline TCO: '+esc((current*years).toLocaleString())+' · Proposed TCO: '+esc(investment.toLocaleString())+'</small><br>Net value: '+esc(netValue.toLocaleString())+'<br><small>Simple ROI: '+(investment>0?(100*netValue/investment).toFixed(1)+'%':'Not defined')+' · Payback: '+(net>0?(transition/net).toFixed(2)+' years':'Not achieved')+'</small>';
}
document.addEventListener('input',e=>{if(e.target.id.startsWith('roi'))calculateROI()});
document.addEventListener('click',e=>{let b=e.target.closest('[data-case-open]');if(!b)return;view='Case Studies';filters.q=catalog.cases.find(c=>c.id===b.dataset.caseOpen)?.customer||'';filters.size=filters.scope=filters.vertical='';render();window.scrollTo({top:0,behavior:'smooth'})});
