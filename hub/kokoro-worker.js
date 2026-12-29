/* Optional local voice model. Loads only after an explicit request. */
let tts,lexicon;
function normalize(text){
 if(!lexicon)return text;
 const pattern=new RegExp('(?<![\\w])(?:'+Object.keys(lexicon).sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&')).join('|')+')(?![\\w])','g');
 return text.replace(pattern,k=>lexicon[k]).replace(/https?:\/\/\S+/g,'').replace(/[*#`]/g,' ').replace(/\s+/g,' ').trim();
}
function wav(samples,rate){const b=new ArrayBuffer(44+samples.length*2),v=new DataView(b),s=(p,t)=>{for(let i=0;i<t.length;i++)v.setUint8(p+i,t.charCodeAt(i))};s(0,'RIFF');v.setUint32(4,b.byteLength-8,true);s(8,'WAVE');s(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,'data');v.setUint32(40,samples.length*2,true);for(let i=0;i<samples.length;i++)v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true);return b}
self.onmessage=async e=>{const {id,type,text}=e.data;try{
 if(type==='load'){self.postMessage({id,progress:'Downloading optional Kokoro browser model…'});const {KokoroTTS}=await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm');tts=await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'q8',device:'wasm'});try{lexicon=await fetch(new URL('pronunciation.json',self.location.href)).then(r=>r.json())}catch{};self.postMessage({id,result:true});return}
 if(type==='speak'&&tts){const original=String(text||'').slice(0,2500);const spoken=normalize(original);if(!spoken)throw Error('Nothing to pronounce');for(const voice of ['am_michael','af_heart','am_fenrir','bm_george']){try{const audio=await tts.generate(spoken,{voice,speed:.94});const samples=audio.audio,rate=audio.sampling_rate;if(!samples?.length||!rate)throw Error('No audio');const data=wav(samples,rate);self.postMessage({id,result:{data,voice}},[data]);return}catch(err){}}throw Error('All Kokoro voices failed.')}
 throw Error('Kokoro is not ready.');
}catch(err){self.postMessage({id,error:String(err?.message||err).slice(0,200)})}};
