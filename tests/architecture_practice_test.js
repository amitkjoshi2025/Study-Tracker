const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),seed=JSON.parse(html.match(/^const SEED = (.*);$/m)[1]);
const ctx=vm.createContext({docs:{},SEED:seed});
for(const file of ['architect-plan.js','architecture-practice-data.js','architecture-practice.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
const cases=JSON.parse(vm.runInContext('JSON.stringify(PRACTICE_CASES)',ctx));
assert.equal(cases.length,24);assert.equal(new Set(cases.map(c=>c.week)).size,24);
assert.deepEqual(new Set(cases.map(c=>c.tab)),new Set(seed.tabs.map(([k])=>k)));
for(const [i,c] of cases.entries()){
 assert.equal(c.week,i+1);assert.equal(c.scales.length,4);assert.equal(new Set(c.scales).size,4);
 assert(c.scales.every(s=>s.length>35));assert.equal(c.integrations.length,2);assert(c.integrations.every(x=>x.length===3&&x.every(Boolean)));
 assert(c.failure.length===3&&c.failure.every(Boolean));assert(c.question&&c.answer&&c.scenario&&c.artifact&&c.acceptance);
}
assert.equal(vm.runInContext('practiceProgress().total',ctx),24);
assert.equal(vm.runInContext('practiceProgress("sdx").total',ctx),2);
assert.equal(vm.runInContext('practiceReviewed({evidence:" ",gates:Object.fromEntries(PRACTICE_GATES.map(([k])=>[k,true]))})',ctx),false);
vm.runInContext('docs[practiceKey(10)]={evidence:"Fictional HLD; failover not yet tested",gates:Object.fromEntries(PRACTICE_GATES.map(([k])=>[k,true]))}',ctx);
assert.equal(vm.runInContext('practiceProgress("sdx").reviewed',ctx),1);
assert.equal(vm.runInContext('practiceProgress().reviewed',ctx),1);
const gateTest='({evidence:"HLD and untested gaps",gates:Object.fromEntries(ARCH_GATES.map(([k])=>[k,true]))})';
for(const mode of ['walkthrough','demo','trace'])assert.equal(vm.runInContext('archReady(null,{...'+gateTest+',validationMode:'+JSON.stringify(mode)+'})',ctx),true);
assert.equal(vm.runInContext('archReady({status:"idle"},{...'+gateTest+',validationMode:"lab"})',ctx),false);
assert.equal(vm.runInContext('archReady({status:"completed"},'+gateTest+')',ctx),true);
assert.equal(vm.runInContext('archReady(null,{...'+gateTest+',validationMode:"unknown"})',ctx),false);
console.log('PASS: all 24 weekly cases, 96 scale patterns, 48 integrations, all 14 technology tabs, review progress, non-lab and legacy checkpoint gates.');
