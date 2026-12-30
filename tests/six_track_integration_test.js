const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(p,'utf8');
const c=vm.createContext({console});
for(const p of ['foundation-curricula.js','foundation-resources.js'])vm.runInContext(read(p),c);
const task=read('tasks/tasks.js');
vm.runInContext(read('tracker-directory.js'),c);
const slugs=['study','cloud','security','programming','ai-ml','quantum'],names=[];
for(const slug of slugs){
 const path=slug==='study'?'index.html':slug+'/index.html';
 c.html=read(path);c.slug=slug;
 const cfg=vm.runInContext('parseTrackerConfig(html,slug)',c);
 assert.equal(cfg.app.slug,slug);
 assert(cfg.seed.items.length>0);
 assert(cfg.seed.items.every(i=>cfg.seed.tabs.some(t=>t[0]===i.tab)));
 assert(cfg.app.others.some(o=>o.href.endsWith('hub/integration.html')));
 for(const other of slugs.filter(k=>k!==slug)){
  const prefix=slug==='study'?'':'../', expected=prefix+(other==='study'?'':other+'/');
  assert(cfg.app.others.some(o=>o.href===expected),slug+' missing '+other);
 }
 names.push([cfg.app.cache,cfg.app.data,cfg.app.filesDb]);
 console.log(slug,cfg.seed.items.length+' task-linkable items');
}
for(let x=0;x<3;x++)assert.equal(new Set(names.map(n=>n[x])).size,6,'Stores must remain independent');
assert.equal(vm.runInContext('Object.keys(TRACKERS).length',c),6);
assert(task.includes('new=(study|security|cloud|programming|ai-ml|quantum|news)'));
assert(read('hub/index.html').includes('integration.html'));
assert(read('hub/index.html').includes('six-progress-grid'));
assert(read('hub/integration.html').includes('id="quantum"'));
assert(read('study-hub-sw.js').includes("'hub/integration.html'"));
console.log('PASS: six separate stores, same seed builders, task links and reciprocal navigation.');
