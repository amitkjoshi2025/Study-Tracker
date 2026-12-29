/* Pure retrieval helpers. No third-party text is trusted as instructions. */
(function(g){'use strict';
const STOP=new Set('what is the a an of and or for in on how to it this that with me explain please from perspective can you about are be do does help tell difference between compare meaning spelling pronounce pronunciation technical more details why where when'.split(' '));
function words(t){return [...new Set(String(t||'').toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g)||[])].filter(x=>x.length>1&&!STOP.has(x))}
function clean(t,n=950){return String(t||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,n)}
function safeURL(x){try{const u=new URL(x);return u.protocol==='https:'?u.href:''}catch{return ''}}
function documentRow(o,kind,base){
 const title=clean(o.title||o.product||o.customer||o.organization||o.name,180);if(!title)return null;
 const url=safeURL(o.url||o.document||o.source||o.sources?.[0]?.url||base);
 let detail=[o.excerpt,o.summary,o.description,o.note,o.facts,o.unknowns,o.documented,o.advantages,o.tradeoffs,o.pain,o.requirements,o.technology,o.presales,o.focus,o.exercise,o.transcript].filter(x=>typeof x==='string').join(' ');
 if(Array.isArray(o.limitations))detail+=' '+o.limitations.map(x=>x.detail||'').join(' ');
 if(!detail)detail=title;
 return {title,excerpt:clean(detail,1800),url,kind,date:clean(o.date||o.published||o.last_reviewed||'',50)};
}
function rank(question,docs,max=5){const q=words(question);if(!q.length)return [];return docs.map(d=>{
 const title=new Set(words(d.title)), text=new Set(words(d.excerpt));let score=0;
 for(const t of q){if(title.has(t))score+=5;else if(text.has(t))score+=2;else if(t.length>5&&([...title,...text].some(x=>x.startsWith(t.slice(0,-1)))))score+=1;}
 return {d,score};}).filter(x=>x.score>=2).sort((a,b)=>b.score-a.score).slice(0,max).map(x=>x.d)}
function definitions(question,glossary){const q=String(question||'').toUpperCase();return Object.entries(glossary||{}).filter(([k])=>new RegExp('(^|[^A-Z0-9])'+k.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&')+'([^A-Z0-9]|$)').test(q)).sort((a,b)=>b[0].length-a[0].length).slice(0,5).map(([term,d])=>({title:term+' — '+d.full,excerpt:d.definition,url:safeURL(d.url),kind:'Reference definition',date:''}))}
function localAnswer(question,defs,results,context){
 const sections=[];
 if(defs.length)sections.push('Reference definitions:\n'+defs.map(d=>d.title+'\n'+d.excerpt).join('\n\n'));
 if(context)sections.push('Selected context (your excerpt, not an independent verification):\n'+clean(context,700));
 if(results.length)sections.push('Relevant portal evidence:\n'+results.slice(0,4).map(d=>'• '+d.title+(d.date?' ('+d.date+')':'')+'\n'+clean(d.excerpt,400)).join('\n\n'));
 return sections.length?'Reference mode — no generative model is active.\n\n'+sections.join('\n\n')+'\n\nEnable the cloud or optional browser AI in settings for a synthesized explanation or follow-up.': 'Reference mode: I could not find enough matching information. Select a passage, attach a video chapter, or enable an AI engine in settings. I will not invent an answer.';
}
function dedupe(docs){const keys=new Set();return docs.filter(d=>{if(!d)return false;const k=d.title.toLowerCase()+'|'+d.url;if(keys.has(k))return false;keys.add(k);return true})}
function mergeHistory(local,remote){const all=new Map();for(const v of [...remote,...local])if(v&&typeof v.id==='string'&&Number.isFinite(v.updatedAt)&&(!all.has(v.id)||v.updatedAt>=all.get(v.id).updatedAt))all.set(v.id,v);return [...all.values()].sort((a,b)=>a.updatedAt-b.updatedAt).slice(-150)}
const API={words,clean,safeURL,documentRow,rank,definitions,localAnswer,dedupe,mergeHistory};if(typeof module!=='undefined')module.exports=API;else g.AJMentorCore=API;
})(typeof globalThis!=='undefined'?globalThis:this);
