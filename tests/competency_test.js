const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const context=vm.createContext({assert,docs:{}});
for(const f of ['competency-data.js','competency.js'])vm.runInContext(fs.readFileSync(f,'utf8'),context);
vm.runInContext(`
assert.equal(Object.keys(COMP_DOMAINS).length,14);
assert.equal(COMP_DIMENSIONS.length,5);
assert.equal(COMP_CASES.length,8);
assert.equal(COMP_ARTIFACTS.length,5);
assert.equal(new Set(COMP_CASES.map(c=>c.id)).size,8);
for(const c of COMP_CASES){assert.equal(c.scales.length,4);assert.equal(c.flow.length,c.links.length+1);assert.equal(c.risk.length,3);assert(c.domains.every(d=>COMP_DOMAINS[d]));assert(c.question&&c.answer&&c.output)}
for(const p of Object.values(COMP_DOMAINS))assert.equal(p.length,5);
assert.equal(compStats().max,280);assert.equal(compStats().total,70);assert.equal(compStats().rated,0);assert.equal(compStats().points,0);
const record={};for(const [d] of COMP_DIMENSIONS)record[d]={level:3,evidence:'sanitized evidence'};
docs[compKey('basic')]=record;
assert.equal(compStats().points,15);assert.equal(compStats().rated,5);assert.equal(compStats().architect,1);
record.explain.evidence=' ';assert.equal(compStats().points,12);assert.equal(compStats().architect,0);
record.explain={level:5,evidence:'invalid'};assert.equal(compStats().rated,4);
assert(!compCaseReviewed({evidence:'x',gates:{discovery:true,design:true,failure:true}}));
assert(compCaseReviewed({evidence:'x',gates:{discovery:true,design:true,failure:true,validation:true}}));
for(const a of COMP_ARTIFACTS){assert(!compArtifactReviewed({reviewed:true,fields:{}},a));assert(compArtifactReviewed({reviewed:true,fields:Object.fromEntries(a.fields.map(([k])=>[k,'draft']))},a))}
`,context);
console.log('PASS: 70 dimensions, 280 points, 8 scenarios, 40 deliverable templates; evidence gates and independent ratings.');
