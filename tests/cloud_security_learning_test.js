const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
for(const [slug,n] of [['cloud',14],['security',16]]){
 const c=vm.createContext({APP:{slug},docs:{}});
 for(const f of ['domain-learning-common.js',slug+'-learning-data.js','domain-resources.js','domain-guidance.js','competency.js','domain-learning.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c,{filename:f});
 const data=JSON.parse(vm.runInContext('JSON.stringify({tabs:COMP_TABS,dimensions:COMP_DIMENSIONS,cases:COMP_CASES,resources:DOMAIN_RESOURCES,plan:DOMAIN_PLAN,refs:DOMAIN_REFS,stats:domainResourceStats(),score:compStats()})',c));
 const {tabs,dimensions,cases,resources,plan,refs,stats,score}=data,keys=tabs.map(x=>x[0]);
 assert.equal(tabs.length,n);assert.equal(dimensions.length,5);assert.equal(score.total,n*5);assert.equal(score.max,n*20);assert.equal(score.points,0);
 assert.equal(plan.length,n);assert.deepEqual(plan.map(r=>r[0]).sort(),keys.slice().sort());assert.equal(cases.length,8);
 assert.equal(new Set(resources.map(r=>r.id)).size,resources.length);
 for(const kind of ['book','course']){
  const rows=resources.filter(r=>r.kind===kind);assert.ok(rows.length>=(kind==='book'?6:8));
  assert.equal(rows.filter(r=>r.scope==='neutral').length,rows.filter(r=>r.scope==='oem').length);
 }
 for(const r of resources){assert.ok(r.title&&r.person&&r.year&&r.extent&&r.read&&r.skim&&r.defer&&r.checked,r.id);assert.match(r.url,/^https:\/\//);assert.ok(r.topics.length);for(const k of r.topics)assert.ok(keys.includes(k),k)}
 for(const k of keys){assert.ok(resources.some(r=>r.topics.includes(k)),k+' resource');assert.ok(cases.some(r=>r.domains.includes(k)),k+' case')}
 for(const c of cases){assert.ok(c.domains.every(k=>keys.includes(k)));assert.ok(c.scales);}
 for(const r of refs){assert.ok(keys.includes(r[0]));assert.match(r[2],/^https:\/\//)}
 assert.equal(vm.runInContext("compRating({level:4,evidence:' '})",c),0);
 assert.equal(vm.runInContext("compRating({level:4,evidence:'Design evidence'})",c),4);
 assert.equal(vm.runInContext("compCaseReviewed({evidence:'example',gates:{discovery:true,design:true,failure:true,validation:false}})",c),false);
 console.log('PASS',slug,n+' technology areas',resources.length+' balanced resources',cases.length+' cases',score.total+' competency dimensions');
}
