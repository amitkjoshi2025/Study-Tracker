const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..');const context=vm.createContext({document:{addEventListener:()=>{}},docs:{},console});
for(const file of ['technology-catalog-data.js','study-focus-data.js','study-dashboard.js','study-focus.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context);
const exec=s=>JSON.parse(vm.runInContext('JSON.stringify('+s+')',context));
const sample=[
 {id:'a',title:'Alpha',type:'reading',total:100,done:40,status:'progress',priority:'Must',end:'2026-12-28',log:{'2026-12-28':20,'2026-12-29':20}},
 {id:'b',title:'Beta',type:'watching',total:10,done:15,status:'completed',log:{'2026-12-29':4}},
 {id:'c',title:'Gamma',type:'handson',total:1,done:0,status:'idle',end:'2027-01-02',log:{'2026-12-27':0}},
 {id:'d',title:'Delta',type:'watching',total:null,done:3,status:'progress',log:{'2026-12-30':7}},
];
context.sample=sample;
const before=JSON.stringify(sample);
const result=exec("dashboardStats(sample,'2026-12-29',7,(date,n)=>{const x=new Date(date+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)})");
assert.deepEqual(result.state,{completed:1,progress:2,incomplete:0,idle:1});
assert.equal(result.units.reading.left,60);assert.equal(result.units.watching.done,10);assert.equal(result.units.watching.unknown,1);assert.equal(result.units.handson.left,1);
assert.equal(result.overdue.length,1);assert.equal(result.upcoming.length,1);assert.equal(result.streak,2);assert.equal(result.activeDays,2);
assert.equal(result.days.at(-1).reading,20);assert.equal(result.days.at(-1).watching,4);assert.equal(result.queue[0].id,'a');assert.equal(JSON.stringify(sample),before);
const a=exec("INFRA_CATALOG.map(r=>({id:r.id,guide:focusGuide(r)}))");
assert.equal(a.length,95);assert.equal(a.filter(x=>x.guide.verified).length,29);
assert(a.every(x=>x.guide.blocks.some(b=>b.priority==='must')&&x.guide.source.startsWith('https://')));
assert(a.every(x=>new Set(x.guide.blocks.map(b=>b.id)).size===x.guide.blocks.length));
assert(a.filter(x=>!x.guide.verified).every(x=>x.guide.blocks.every(b=>!b.extent)));
assert(a.find(x=>x.id==='B17').guide.blocks.some(b=>b.extent==='pp. 426–619'));
assert.equal(exec("focusOverall().done"),0);
vm.runInContext("docs.meta_focus_v1_B17_b={done:true};",context);
assert.equal(exec("focusOverall().done"),1);
assert(exec("focusMatching(INFRA_CATALOG.find(r=>r.id==='B17'),{...FOCUS_DEFAULT,q:'BGP',evidence:'confirmed'})"));
console.log('PASS: dashboard arithmetic, independent units, deadline/queue, date logs, 95 guide mappings, independent progress.');
