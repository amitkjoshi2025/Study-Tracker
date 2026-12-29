/* Optional private local speech, using the same preferred hosts as briefings. */
import {HOST_PAIR,loadRules,normalize,turns,units} from './voice-lexicon.mjs';
let tts;
function wav(samples,rate){const b=new ArrayBuffer(44+samples.length*2),v=new DataView(b),s=(p,t)=>{for(let i=0;i<t.length;i++)v.setUint8(p+i,t.charCodeAt(i))};s(0,'RIFF');v.setUint32(4,b.byteLength-8,true);s(8,'WAVE');s(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,'data');v.setUint32(40,samples.length*2,true);for(let i=0;i<samples.length;i++)v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true);return b}
self.onmessage=async e=>{const {id,type,text,question}=e.data;try{
 if(type==='load'){self.postMessage({id,progress:'Downloading optional Kokoro browser model…'});const {KokoroTTS}=await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm');tts=await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'q8',device:'wasm'});await loadRules();self.postMessage({id,result:true});return}
 if(type==='speak'&&tts){
  const lexicon=await loadRules();const clips=[],used=new Set();let rate=0,length=0;
  for(const turn of turns(question,text)){
   for(const chunk of units(normalize(turn.text,lexicon),310)){
    const preferred=HOST_PAIR[turn.role];
    for(const voice of [...new Set([preferred,'af_heart','am_fenrir','bm_george','am_michael'])]){
     try{const dense=(chunk.match(/\b[A-Z](?=\s+[A-Z]\b)|\d+/g)||[]).length;const speed=turn.role==='Host'?.955:Math.max(.90,.935-(dense>=6?.025:dense>=3?.01:0));
      const audio=await tts.generate(chunk,{voice,speed});const samples=audio.audio,sr=audio.sampling_rate;
      if(!samples?.length||!sr||(rate&&rate!==sr)||!samples.every(Number.isFinite)||!samples.some(x=>Math.abs(x)>.001))throw Error('Invalid audio');
      rate=sr;clips.push(samples,new Float32Array(Math.round(rate*(turn.role==='Host'?.35:.19))));length+=samples.length+clips.at(-1).length;used.add(voice);break;
     }catch(err){if(voice===[...new Set([preferred,'af_heart','am_fenrir','bm_george','am_michael'])].at(-1))throw Error('All Kokoro voices failed.')}
    }
   }
  }
  if(!length)throw Error('Nothing to pronounce');const merged=new Float32Array(length);let offset=0;for(const clip of clips){merged.set(clip,offset);offset+=clip.length}
  const data=wav(merged,rate);self.postMessage({id,result:{data,voice:[...used].join(' + '),dialogue:used.has(HOST_PAIR.Host)&&used.has(HOST_PAIR.Expert)}},[data]);return;
 }
 throw Error('Kokoro is not ready.');
}catch(err){self.postMessage({id,error:String(err?.message||err).slice(0,200)})}};
