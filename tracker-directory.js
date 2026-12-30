/* Public tracker definitions + read-only seed overlay. No credentials or writes. */
const TRACKERS={study:['Infrastructure','../'],security:['Security','../security/'],cloud:['Cloud','../cloud/'],programming:['Programming','../programming/'],'ai-ml':['AI & ML','../ai-ml/'],quantum:['Quantum Computing','../quantum/']};
// Read literal APP config; reuse the foundation seed builder rather than duplicating inventories.
function parseTrackerConfig(html,slug){
 const grab=n=>{const marker='const '+n;const line=html.split('\n').find(l=>l.includes(marker));if(!line)throw Error('Missing '+n);const raw=line.slice(line.indexOf('=',line.indexOf(marker)+marker.length)+1).trim();const end=raw.lastIndexOf('};');if(end<0||raw[0]!=='{')throw Error('Invalid '+n);return JSON.parse(raw.slice(0,end+1))};
 const app=grab('APP');
 if(app.slug!==slug||!app.cache||!app.data)throw Error('Tracker config mismatch');
 const seed=app.learning===true&&typeof foundationSeed==='function'?foundationSeed(slug):grab('SEED');
 if(!Array.isArray(seed.items)||!Array.isArray(seed.tabs))throw Error('Invalid tracker seed');
 return {app,seed};
}
function directoryItems(seed,d){
 const ids=new Set(seed.items.map(i=>i.id)),names=Object.fromEntries(seed.tabs),out=[];
 for(const s of seed.items){const o=d['item_'+s.id];if(!o?.deleted)out.push({...s,...o})}
 for(const [k,o] of Object.entries(d))if(k.startsWith('item_')&&!ids.has(k.slice(5))&&!o.deleted&&o.title&&names[o.tab])out.push(o);
 return out.map(i=>({...i,tabName:names[i.tab]}));
}
