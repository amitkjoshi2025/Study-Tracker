/* Public portal shell only. Never cache tokens, private data/API responses,
 * external subscriptions, paid videos, AI requests or learner records. */
const CACHE='aj-study-hub-public-v1';
const scope=new URL(self.registration.scope);
const paths=['','index.html','tracker.css','tracker.js','architect-plan.css','architect-plan.js','technology-catalog.css','technology-catalog-data.js','technology-catalog.js','technology-resource-catalog.csv','cloud/','cloud/index.html','security/','security/index.html','tasks/','tasks/index.html','tasks/tasks.js','latest/','latest/index.html','latest/data/news.json','mentor.css','mentor-core.js','mentor.js','mentor-voice.html','mentor-setup.html','manifest.webmanifest','icons/aj-hub-192.png','icons/aj-hub-512.png','icons/aj-hub-180.png'];
paths.push('latest/intelligence/','latest/intelligence/index.html','latest/intelligence/presales.html','latest/intelligence/oem.html','latest/intelligence/cybersecurity/','latest/intelligence/cybersecurity/index.html','latest/intelligence/cybersecurity/incidents/','latest/intelligence/cybersecurity/incidents/index.html','latest/intelligence/intelligence.css','latest/intelligence/briefing.css','latest/intelligence/daily-ui.js','latest/intelligence/bookmark-sync.js','latest/intelligence/intelligence.js','latest/intelligence/briefing.js','latest/intelligence/oem.js','latest/intelligence/cybersecurity/cyber.js','latest/intelligence/cybersecurity/incidents/incidents.js','latest/intelligence/cybersecurity/incidents/incidents.css');
const urls=new Set(paths.map(x=>new URL(x,scope).href));
const core=['','index.html','tracker.css','tracker.js','architect-plan.css','architect-plan.js','technology-catalog.css','technology-catalog-data.js','technology-catalog.js','mentor.css','mentor-core.js','mentor.js','manifest.webmanifest','icons/aj-hub-192.png','icons/aj-hub-512.png','cloud/','security/','tasks/','tasks/tasks.js','latest/','mentor-setup.html'];
core.push('latest/intelligence/','latest/intelligence/presales.html','latest/intelligence/oem.html','latest/intelligence/cybersecurity/','latest/intelligence/cybersecurity/incidents/','latest/intelligence/intelligence.css','latest/intelligence/briefing.css','latest/intelligence/daily-ui.js','latest/intelligence/bookmark-sync.js','latest/intelligence/intelligence.js','latest/intelligence/briefing.js','latest/intelligence/oem.js','latest/intelligence/cybersecurity/cyber.js','latest/intelligence/cybersecurity/incidents/incidents.js','latest/intelligence/cybersecurity/incidents/incidents.css');
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);await Promise.allSettled(core.map(async p=>{const u=new URL(p,scope).href,r=await fetch(u,{cache:'reload',credentials:'omit'});if(r.ok&&r.type!=='opaque')await cache.put(u,r)}));})());});
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith('aj-study-hub-public-')&&name!==CACHE)await caches.delete(name);await clients.claim()})()));
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET'||req.headers.has('Authorization'))return;
 const u=new URL(req.url);if(u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;u.search='';u.hash='';
 if(!urls.has(u.href))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const r=await fetch(req);if(r.ok&&r.type!=='opaque')await cache.put(u.href,r.clone());return r}catch{
 const cached=await cache.match(u.href);if(cached)return cached;
 if(req.mode==='navigate'){const alt=await cache.match(new URL(u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname.replace(/index\.html$/,''),scope).href);if(alt)return alt;return new Response('<!doctype html><meta name="viewport" content="width=device-width"><h1>AJ Study Hub is offline</h1><p>This page has not been cached. Reconnect and try again.</p>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}})}
 return new Response('Offline',{status:503});
 }})());
});
