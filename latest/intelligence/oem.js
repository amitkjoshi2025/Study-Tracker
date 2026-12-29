'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function link(u,label){try{if(new URL(u).protocol!=='https:')return ''}catch{return ''}return '<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>'}
const pair=(name,value)=>value?'<dt>'+esc(name)+'</dt><dd>'+esc(value)+'</dd>':'';
const limit=x=>'<div class="limit"><strong>'+esc(x.type)+' · '+esc(x.version)+'</strong>'+esc(x.detail)+'<div>'+link(x.source,'OEM restriction / release notes')+'</div></div>';
const evidence=x=>'<div class="case"><span class="badge">'+esc(x.type)+'</span><strong>'+esc(x.title)+'</strong><p>'+esc(x.detail)+'</p>'+link(x.source,'Original evidence')+'</div>';
function card(x){return '<article><p class="meta">'+esc(x.vendor)+' · '+esc(x.category||'Unclassified')+'</p><h2>'+esc(x.product)+'</h2><div>'+ (x.scale||[]).map(s=>'<span class="badge">'+esc(s)+'</span>').join('')+'</div><p class="meta">Source scope: '+esc(x.version||'Product family')+' · Reviewed '+esc(x.reviewed||'Unknown')+'</p><p><strong>Documented capabilities:</strong> '+esc(x.documented)+'</p><div class="links">'+link(x.source,'OEM capability documentation')+'</div>'+(x.advantages?'<div class="adv"><strong>Potential advantage:</strong> '+esc(x.advantages)+'</div>':'')+((x.limitations||[]).map(limit).join('')||'<p class="muted">No release-specific restriction verified yet; not evidence of absence.</p>')+'<details><summary>Trade-offs, licensing &amp; implementation</summary><dl>'+pair('Disadvantages / design trade-offs (analysis)',x.tradeoffs)+pair('Commercial and support considerations',x.commercial)+pair('Customer fit (hypothesis)',x.fit)+pair('Presales / PoC validation',x.validate)+'</dl>'+link(x.commercialSource,'OEM licensing / commercial documentation')+'<h3>Implementation evidence</h3>'+((x.cases||[]).map(evidence).join('')||'<p class="muted">No reviewed public customer case for this entry yet. This does not imply zero implementation issues.</p>')+'<p class="meta">Reviewed: '+esc(x.reviewed||'Unknown')+'</p></details></article>';}
function opts(id,values){$(id).innerHTML='<option value="">All</option>'+[...new Set(values)].filter(Boolean).sort().map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('')}
async function init(){let r=await fetch('oem.json',{cache:'no-store'});if(!r.ok)throw Error();let d=await r.json();let p=d.products;
$('edition').textContent='Reviewed '+d.reviewed+' · '+d.scope;
$('product-count').textContent=p.length;$('category-count').textContent=new Set(p.map(x=>x.category)).size;$('limit-count').textContent=p.reduce((n,x)=>n+(x.limitations||[]).length,0);$('case-count').textContent=p.reduce((n,x)=>n+(x.cases||[]).length,0);
opts('vendor',p.map(x=>x.vendor));opts('category',p.map(x=>x.category));opts('scale',p.flatMap(x=>x.scale||[]));
function filter(){let q=$('query').value.toLowerCase().trim();let items=p.filter(x=>(!$('vendor').value||x.vendor===$('vendor').value)&&(!$('category').value||x.category===$('category').value)&&(!$('scale').value||(x.scale||[]).includes($('scale').value))&&(!q||JSON.stringify(x).toLowerCase().includes(q)));$('results').textContent=items.length+' of '+p.length+' product families';$('products').innerHTML=items.map(card).join('')||'<p class="empty">No matching product evidence. Change filters.</p>'}
for(let id of ['query','vendor','category','scale'])$(id).addEventListener(id==='query'?'input':'change',filter);filter();
const controls=['compare-a','compare-b','compare-c','compare-d'];
function option(x,i){return '<option value="'+i+'">'+esc(x.vendor+' — '+x.product)+'</option>'}
$('compare-a').innerHTML=p.map(option).join('');
function setOptions(reset=false){
 const a=Number($('compare-a').value),used=new Set([a]);
 for(const id of controls.slice(1)){
   const el=$(id),old=reset?'':el.value;
   const candidates=p.map((x,i)=>({x,i})).filter(({x,i})=>x.category===p[a].category&&!used.has(i));
   el.innerHTML='<option value="">'+(id==='compare-b'?'Choose second product':'Not selected')+'</option>'+candidates.map(({x,i})=>option(x,i)).join('');
   if(old!==''&&candidates.some(({i})=>String(i)===old))el.value=old;
   else if(reset&&id==='compare-b'&&candidates.length)el.value=String(candidates[0].i);
   if(el.value!=='')used.add(Number(el.value));
   el.disabled=!candidates.length;
 }
 compare();
}
function compare(){
 const chosen=controls.map(id=>$(id).value).filter(v=>v!=='').map(v=>p[Number(v)]);
 if(chosen.length<2){$('comparison').innerHTML='<p class="muted">Choose another reviewed product in this category when available.</p>';return}
 const rows=[
 ['Source scope / review',x=>esc((x.version||'Product family')+' · '+(x.reviewed||'Unknown'))],
 ['Documented capabilities',x=>esc(x.documented)+'<div>'+link(x.source,'OEM source')+'</div>'],
 ['Potential advantages',x=>esc(x.advantages)],
 ['Documented restrictions',x=>(x.limitations||[]).map(limit).join('')||'<span class="muted">Not verified; not evidence of absence.</span>'],
 ['Design trade-offs',x=>esc(x.tradeoffs)],
 ['Commercial checks',x=>esc(x.commercial)+'<div>'+link(x.commercialSource,'Commercial source')+'</div>'],
 ['Potential customer fit',x=>esc(x.fit)],
 ['PoC / integration validation',x=>esc(x.validate)],
 ['Implementation experience',x=>(x.cases||[]).map(v=>link(v.source,v.title)).join('<br>')||'<span class="muted">Not yet reviewed.</span>']
 ];
 $('comparison').innerHTML='<table><thead><tr><th>Evaluation</th>'+chosen.map(x=>'<th>'+esc(x.product)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([label,render])=>'<tr><th scope="row">'+esc(label)+'</th>'+chosen.map(x=>'<td>'+render(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
$('compare-a').addEventListener('change',()=>setOptions(true));
for(const id of controls.slice(1))$(id).addEventListener('change',()=>setOptions());
setOptions(true);
$('poc').innerHTML=d.poc.map(x=>'<li>'+esc(x)+'</li>').join('');
}
init().catch(()=>{$('results').textContent='OEM intelligence data is unavailable. Refresh the page.';$('results').className='error'});
