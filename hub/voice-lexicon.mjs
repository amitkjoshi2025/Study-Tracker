/* Shared browser speech normalization. Evidence may add only letter readings. */
let cached, loadedAt=0;
export const HOST_PAIR=Object.freeze({Host:'af_heart',Expert:'am_fenrir'});
export function dailyRules(payload,base={}){
 const result={};if(!payload||typeof payload.terms!=='object'||Array.isArray(payload.terms)||!payload.terms)return result;
 for(const [k,v] of Object.entries(payload.terms).slice(0,600))
   if(/^[A-Z]{3,8}$/.test(k)&&!Object.hasOwn(base,k)&&v?.status==='evidence-linked initialism')result[k]=k.split('').join(' ');
 return result;
}
export async function loadRules(){
 if(cached&&Date.now()-loadedAt<900000)return cached;
 const b=await fetch(new URL('pronunciation.json',import.meta.url),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Lexicon unavailable');return r.json()}).catch(()=>cached||{});
 const d=await fetch(new URL('../latest/data/pronunciation-learned.json',import.meta.url),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Daily rules unavailable');return r.json()}).catch(()=>null);
 cached={...b,...dailyRules(d,b)};loadedAt=Date.now();return cached;
}
const digits=s=>s.split('').map(c=>'zero one two three four five six seven eight nine'.split(' ')[Number(c)]).join(' ');
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export function normalize(text,lexicon={}){
 let value=String(text||'').normalize('NFKC').replace(/https?:\/\/\S+/g,'').replace(/[*#`]/g,' ')
   .replace(/\bCVE-(\d{4})-(\d{4,})\b/gi,(_,a,b)=>'C V E '+digits(a)+', '+digits(b))
   .replace(/\b802\.1x\b/gi,'eight oh two dot one X')
   .replace(/\b802\.11([a-z]+)?\b/gi,(_,a)=>'eight oh two dot eleven'+(a?' '+a.toUpperCase().split('').join(' '):''))
   .replace(/(?<=\d)(?=(?:Gbps|Mbps|Tbps|GB|TB|ms)\b)/g,' ')
   .replace(/\b(HTTP|TLS)\s*\/?\s*(\d+(?:\.\d+)?)\b/g,(_,a,b)=>a+' version '+b);
 const keys=Object.keys(lexicon).sort((a,b)=>b.length-a.length);
 if(keys.length)value=value.replace(new RegExp('(?<![\\w])(?:'+keys.map(esc).join('|')+')(?![\\w])','g'),k=>lexicon[k]);
 return value.replace(/(?<=\d)\s*%/g,' percent').replace(/(?<![\w.])(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\/(\d{1,2}))?(?![\w.])/g,(_,a,b,c,d,e)=>[a,b,c,d].join(' dot ')+(e?' slash '+e:'')).replace(/\//g,' slash ').replace(/\s+/g,' ').trim();
}
export function units(text,limit=300){
 const result=[];let remaining=String(text||'').replace(/\s+/g,' ').trim();
 while(remaining.length>limit){const part=remaining.slice(0,limit+1),marks=[...part.matchAll(/[.!?;,:]\s/g)].map(m=>m.index+1).filter(i=>i>100);let cut=marks.at(-1)||part.lastIndexOf(' ');if(cut<1)cut=limit;result.push(remaining.slice(0,cut).trim());remaining=remaining.slice(cut).trim()}
 if(remaining)result.push(remaining);return result;
}
export function turns(question,answer){
 return [{role:'Host',text:question?('Let us explore this question. '+String(question).slice(0,600)):'Let us explore the technical explanation.'},...units(String(answer||'').slice(0,2500)).map(text=>({role:'Expert',text}))];
}
