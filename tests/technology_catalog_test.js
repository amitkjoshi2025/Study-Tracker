/* Run with node tests/technology_catalog_test.js. Requires no network. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),seed=JSON.parse(fs.readFileSync(path.join(root,'index.html'),'utf8').match(/^const SEED = (.*);$/m)[1]);
const legacy=seed.items.map(i=>({...i}));
let recorded=[];
const ctx=vm.createContext({
 allItems:()=>legacy,docs:{},TYPES:{reading:{rate:50},watching:{rate:2}},
 esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
 saveItem:i=>recorded.push(i),renderNav:()=>{},toast:()=>{},$:()=>null
});
for(const f of ['technology-catalog-data.js','technology-catalog.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
const run=s=>JSON.parse(vm.runInContext('JSON.stringify('+s+')',ctx));
const list=run('INFRA_CATALOG'),stats=run('catalogCounts()');
assert.deepEqual(stats.Book,{Neutral:24,OEM:24});
assert.deepEqual(stats['Video / course'],{Neutral:16,OEM:16});
assert.equal(stats.Reference.Neutral+stats.Reference.OEM,15);
assert.equal(new Set(list.map(x=>x.id)).size,list.length);
assert.equal(list.length,95);
const tabs=new Set(seed.tabs.map(t=>t[0]));
assert(list.every(r=>tabs.has(r.tab)&&r.topic&&r.focus&&r.checked==='2026-12-28'&&r.sourceUrl.startsWith('https://')&&r.weeks.every(w=>w>=1&&w<=24)));
assert(list.filter(r=>r.kind==='Book').every(r=>Number.isInteger(r.pageCount)&&r.pageCount>0&&r.creator&&r.publisher&&r.year&&r.isbn));
assert(list.filter(r=>r.kind==='Video / course').every(r=>r.videoCount===null||Number.isInteger(r.videoCount)&&r.videoCount>0));
assert.equal(list.find(r=>r.id==='B33').scope,'OEM');
assert.equal(list.find(r=>r.id==='C13').videoCount,null);
assert.equal(list.find(r=>r.id==='C13').lectureCount,28);
assert.equal(list.find(r=>r.id==='C35').durationMinutes,null);
assert.equal(list.find(r=>r.id==='C06').videoCount,470);
assert.equal(list.find(r=>r.id==='C09').videoCount,256);
assert.equal(list.find(r=>r.id==='C09').labCount,59);
assert.equal(list.find(r=>r.id==='B07').year,2025);
assert.equal(list.find(r=>r.id==='B07').pageCount,720);
assert.equal(list.find(r=>r.id==='C15').year,null);
assert(run("catalogSelection({...CAT_FILTER_DEFAULT,scope:'Neutral',kind:'Book'})").length===24);
assert(run("catalogSelection({...CAT_FILTER_DEFAULT,q:'VXLAN',domain:'Data center'})").every(r=>r.domain==='Data center'));
assert(run("catalogSelection({...CAT_FILTER_DEFAULT,week:'7'})").every(r=>r.weeks.includes(7)));
assert(run("catalogSelection({...CAT_FILTER_DEFAULT,year:'unknown'})").every(r=>r.year===null));
assert.equal(run("catMakeItem(catalogById.C13)").total,null);
assert.equal(run("catMakeItem(catalogById.B07)").total,720);
assert.equal(run("catMakeItem(catalogById.C09)").total,256);
assert.equal(run("catMakeItem(catalogById.R01)"),null);
assert.equal(run("catMakeItem(catalogById.B07,{id:'cat-v2-b07',catalogId:'B07',done:8,deleted:true})").done,8);
const legacyCopy=JSON.stringify(legacy);
assert.equal(run("catExisting(catalogById.B07,[{id:'user-original',type:'reading',title:catalogById.B07.title,done:42}])").linked,false);
assert.equal(JSON.stringify(legacy),legacyCopy);
assert.equal(recorded.length,0);
assert(run("catCard(catalogById.C13,[])").includes('Not publicly confirmed'));
assert(run("catCard({...catalogById.B07,title:'<script>alert(1)</script>'},[])").includes('&lt;script&gt;'));
assert(!run("catCard({...catalogById.B07,sourceUrl:'javascript:alert(1)'},[])").includes('javascript:alert'));
vm.runInContext("catAdd(catalogById.B01)",ctx);
assert.equal(recorded.length,1);
assert.equal(recorded[0].id,'cat-v2-b01');
assert.equal(recorded[0].total,340);
assert.equal(JSON.stringify(legacy),legacyCopy);
console.log('PASS: 24/24 books, 16/16 courses, 15 separate references; source metadata, dates, counts, filtering, tracker item creation and legacy safety.');
