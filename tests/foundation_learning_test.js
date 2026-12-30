const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
for(const [slug,modules,weeks,count,initialCount] of [['programming',12,16,24,24],['ai-ml',14,28,27,27],['quantum',12,24,28,28]]){
 const c=vm.createContext({APP:{slug},docs:{},console});
 for(const file of ['foundation-curricula.js','foundation-resources.js','foundation-learning.js'])vm.runInContext(fs.readFileSync(file,'utf8'),c);
 const result=vm.runInContext(`({modules:F_TRACK.modules.length,weeks:fWeeks,resources:F_RES.length,projects:F_TRACK.projects.length,
 ids:F_TRACK.modules.map(m=>m.id),covered:F_TRACK.modules.every(m=>F_RES.some(r=>r.topics.includes(m.id))),
 valid:F_RES.every(r=>r.topics.length&&r.topics.every(t=>F_MOD[t])&&r.url.startsWith('https://')&&r.year&&r.extent&&r.author&&r.checked&&r.study&&r.skim&&r.defer),
 kinds:[...new Set(F_RES.map(r=>r.kind))],unique:new Set(F_RES.map(r=>r.id)).size,validKinds:F_RES.every(r=>['book','course','article','blog','paper','reference'].includes(r.kind)),candidateSeed: F_RES.filter(r=>!F_INITIAL[APP.slug].includes(r.id)).every(r=>!foundationSeed(APP.slug).items.some(i=>i.id==='learn-'+r.id)),approvedSeed: F_INITIAL[APP.slug].every(id=>{const r=F_RES.find(r=>r.id===id), item=foundationSeed(APP.slug).items.find(i=>i.id==='learn-'+id);return r&&item&&item.tab===r.topics[0]&&item.url===r.url&&item.catalogRef===id&&item.type===(r.kind==='course'?'watching':'reading')}),paperReading:F_RES.filter(r=>r.kind==='paper').every(r=>foundationItem(r).type==='reading'&&foundationItem(r).source==='Technical paper'),seed:foundationSeed(APP.slug),comp:F_COMPARE[APP.slug].length,initial:fStats(),
 gate:fComplete({checks:Object.fromEntries(F_CHECKS.map(([k])=>[k,true]))}),
 positive:fComplete({checks:Object.fromEntries(F_CHECKS.map(([k])=>[k,true])),evidence:'verified'}),
 badRating:fRating({level:3,evidence:''}),goodRating:fRating({level:3,evidence:'validated'}),range:fRating({level:5,evidence:'validated'})})`,c);
 assert.equal(result.modules,modules);assert.equal(result.weeks,weeks);assert(result.resources>=count);assert.equal(result.unique,result.resources);assert(result.validKinds&&result.candidateSeed&&result.approvedSeed&&result.paperReading);for(const kind of ['book','course','article','blog','paper','reference'])assert(result.kinds.includes(kind),slug+' missing '+kind);assert.equal(result.seed.items.length,modules+initialCount);assert.equal(result.projects,4);assert.equal(result.comp,4);assert(result.covered&&result.valid);assert.equal(new Set(result.ids).size,modules);assert.equal(new Set(result.seed.items.map(i=>i.id)).size,result.seed.items.length);assert(result.seed.items.every(i=>result.ids.includes(i.tab)));assert.equal(result.initial.done,0);assert.equal(result.initial.proficient,0);assert.equal(result.gate,false);assert.equal(result.positive,true);assert.equal(result.badRating,0);assert.equal(result.goodRating,3);assert.equal(result.range,0);
 console.log(slug, modules+' checkpoints',weeks+' weeks',result.resources+' resources',result.seed.items.length+' tracked items');
}

require('./six_track_integration_test.js');
