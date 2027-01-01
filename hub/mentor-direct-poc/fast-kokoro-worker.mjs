import {loadRules,normalize,units} from '../voice-lexicon.mjs';
const voices=new Set(['am_fenrir','af_heart','bm_george','am_michael','dialogue']);
let engine,busy=false,engineDevice=null;
function plan(question,answer,voice,rules){
 if(!voices.has(voice)||typeof answer!=='string'||!answer.trim()||answer.length>24000)throw Error('Choose a voice and an answer of 1–24,000 characters.');
 const format=s=>String(s).replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g,'$1').replace(/```[\s\S]*?```/g,'Code example available in the written answer.').replace(/^[\s]*[-•]\s+/gm,'').replace(/\|/g,', ').replace(/\n{2,}/g,'. ');
 const turns=voice==='dialogue'?[{voice:'af_heart',text:'Let us explore this question. '+String(question||'What should an enterprise consider?').slice(0,600)},{voice:'am_fenrir',text:answer}]:[{voice,text:answer}];
 const segments=[];for(const turn of turns){let t=normalize(format(turn.text),rules);if(!segments.length&&t.length>110){let slice=t.slice(0,129);let cut=[...slice.matchAll(/[.!?;]\s/g)].map(m=>m.index+1).filter(n=>n>=30).at(0)||slice.lastIndexOf(' ');if(cut<30)cut=110;segments.push({voice:turn.voice,text:t.slice(0,cut).trim()});t=t.slice(cut).trim()}segments.push(...units(t,220).map(text=>({voice:turn.voice,text})))}
 if(!segments.length)throw Error('No speakable text.');return segments;
}
function wav(clips,rate){
 let n=clips.reduce((s,c)=>s+c.length,0);if(!Number.isInteger(rate)||rate<8000||rate>96000||!n||n>rate*1800)throw Error('Generated audio exceeded the safe duration limit or was invalid.');
 const b=new ArrayBuffer(44+n*2),d=new DataView(b),str=(p,s)=>{for(let i=0;i<s.length;i++)d.setUint8(p+i,s.charCodeAt(i))};str(0,'RIFF');d.setUint32(4,b.byteLength-8,true);str(8,'WAVE');str(12,'fmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,rate,true);d.setUint32(28,rate*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);str(36,'data');d.setUint32(40,n*2,true);
 let p=44;for(const c of clips)for(const x of c){d.setInt16(p,Math.round(Math.max(-1,Math.min(1,x))*32767),true);p+=2}return b;
}

async function loadEngine(mode,status){
 if(engine)return engineDevice;
 status('Loading Kokoro library…');
 const {KokoroTTS}=await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm');
 let gpu=false;
 if(mode==='auto' && self.navigator?.gpu){try{gpu=!!(await self.navigator.gpu.requestAdapter())}catch{}}
 if(gpu){
  try{status('WebGPU detected. Loading GPU model (first use may download over 320 MB)…');engine=await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'fp32',device:'webgpu'});engineDevice='WebGPU';return engineDevice}catch(e){status('WebGPU initialization unavailable. Falling back to the smaller CPU model…');engine=null;engineDevice=null}
 }
 status('Loading CPU model (first use may download 90 MB or more)…');engine=await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'q8',device:'wasm'});engineDevice='CPU / WASM';return engineDevice;
}
self.onmessage=async({data:m})=>{
 if(busy)return;busy=true;let stage='Starting';
 const status=s=>{stage=s;self.postMessage({id:m.id,status:s})};
 try{
  let device=await loadEngine(m.mode,status);
  if(m.action==='prepare'){self.postMessage({id:m.id,prepared:true,device});return}
  status('Preparing technical pronunciation…');
  const rules=await loadRules();const segments=plan(m.question,m.answer,m.voice,rules);
  let rate=0,clips=[],samples=0;
  for(let i=0;i<segments.length;i++){const c=segments[i];status('Generating section '+(i+1)+' of '+segments.length+' · '+device);
   let a;try{a=await engine.generate(c.text,{voice:c.voice,speed:1})}catch(err){if(engineDevice!=='WebGPU')throw err;engine=null;engineDevice=null;status('GPU inference error. Switching to CPU…');device=await loadEngine('cpu',status);a=await engine.generate(c.text,{voice:c.voice,speed:1})}
   const s=a.audio,r=a.sampling_rate;if(!s?.length||!Number.isInteger(r)||r<8000||r>96000||(rate&&r!==rate)||!s.every(Number.isFinite)||!s.some(x=>Math.abs(x)>.001))throw Error('Invalid or silent generated audio.');
   rate=r;const parts=[s];if(i<segments.length-1)parts.push(new Float32Array(Math.round(rate*.16)));for(const part of parts){clips.push(part);samples+=part.length}if(samples>rate*1800)throw Error('Audio exceeds 30 minutes; split the answer.');
   const partial=wav(parts,rate);self.postMessage({id:m.id,partial,section:i+1,total:segments.length,seconds:parts.reduce((n,c)=>n+c.length,0)/rate,device},[partial]);
  }
  const data=wav(clips,rate);self.postMessage({id:m.id,wav:data,seconds:samples/rate,segments:segments.length,voices:[...new Set(segments.map(c=>c.voice))],device},[data]);
 }catch(e){self.postMessage({id:m.id,error:stage+': '+String(e?.message||e).slice(0,300)});}finally{busy=false;}
};
export {plan,wav};
