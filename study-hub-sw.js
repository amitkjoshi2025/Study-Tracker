/* Study Hub: public static shell, network-first data, no private/API caching. */
const CACHE='aj-study-hub-shell-v21';
const ROOT=new URL('./',self.location.href);
const SHELL=['hub/','hub/index.html','hub/integration.html','tasks/index.html','tasks/tasks.js','tracker-directory.js','index.html','cloud/','cloud/index.html','security/','security/index.html','tasks/','hub/manifest.webmanifest','hub/hub.css','hub/hub.js','hub/mentor.js','hub/mentor.css','hub/mentor-core.js','hub/icon-192.png','hub/icon-512.png','hub/glossary.json','hub/pronunciation.json','hub/voice-lexicon.mjs','hub/kokoro-worker.js','architect-plan.css','architect-plan.js','technology-catalog.css','technology-catalog-data.js','technology-catalog.js','technology-catalog-reference.json','study-dashboard.css','study-dashboard.js','study-focus-data.js','study-focus.js','architecture-practice-data.js','architecture-practice.js','architecture-practice.css','competency-data.js','competency.js','competency.css','domain-learning-common.js','cloud-learning-data.js','security-learning-data.js','domain-resources.js','domain-guidance.js','domain-learning.js','domain-learning.css','tracker.js','tracker.css','foundation-curricula.js','foundation-resources.js','foundation-learning.js','foundation-learning.css','programming/','programming/index.html','ai-ml/','ai-ml/index.html','quantum/','quantum/index.html'];
const PUBLIC_DATA=new Set(['latest/data/daily.json','latest/data/news.json','latest/data/incidents.json','latest/data/focus.json','latest/data/pronunciation-review.json','latest/data/pronunciation-learned.json','latest/intelligence/catalog.json','latest/intelligence/oem.json','latest/intelligence/research-resources.json','latest/intelligence/presales-intelligence.json','technology-catalog-reference.json']);
const STATIC=new Set(['tracker.js','tracker.css','architect-plan.css','architect-plan.js','technology-catalog.css','technology-catalog-data.js','technology-catalog.js','technology-resource-catalog.csv','index.html','cloud/index.html','security/index.html','tasks/index.html','tasks/tasks.js','latest/index.html','latest/intelligence/index.html','latest/intelligence/presales.html','latest/intelligence/oem.html','latest/intelligence/cybersecurity/index.html','latest/intelligence/cybersecurity/incidents/index.html','latest/intelligence/voice-lab.html',...SHELL]);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(SHELL.map(p=>c.add(new URL(p,ROOT)))))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('aj-study-hub-shell-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname)||e.request.headers.has('Authorization'))return;
 let rel=u.pathname.slice(ROOT.pathname.length);if(!rel||rel.endsWith('/'))rel+='index.html';
 const isVideoMeta=/^latest\/video\/[a-z\-]+\.json$/.test(rel);
 const publicAsset=STATIC.has(rel)||rel==='hub/index.html'||rel==='hub/mentor.html'||PUBLIC_DATA.has(rel)||isVideoMeta||/^latest\/intelligence\/[a-z\/-]+\.(js|css)$/.test(rel);
 if(!publicAsset)return;
 const key=new URL(u.pathname,ROOT); // ignore public cache-busting query only
 e.respondWith((async()=>{const c=await caches.open(CACHE);try {
   const r=await fetch(e.request,{cache:'no-cache'});if(r.ok&&r.type==='basic')await c.put(key,r.clone());return r;
 }catch(err){const cached=await c.match(key)||await c.match(e.request);if(cached)return cached;if(e.request.mode==='navigate')return (await c.match(new URL('hub/',ROOT)))||Response.error();return Response.error()}})());
});





