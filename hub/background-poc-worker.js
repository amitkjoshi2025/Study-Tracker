import {plan,encodeWav} from './background-audio-core.mjs';
import {loadRules} from './voice-lexicon.mjs';
let model,busy=false;
self.onmessage=async ({data:m})=>{
 const {id,text,voice}=m;if(busy)return;busy=true;
 const status=message=>self.postMessage({id,status:message});
 try{
  const chunks=plan(text,voice,await loadRules());
  if(!model){status('Loading Kokoro model — first use may download over 90 MB plus runtime assets.');const {KokoroTTS}=await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm');model=await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'q8',device:'wasm'});}
  const clips=[];let rate=0;
  for(let i=0;i<chunks.length;i++){const c=chunks[i];status(`Generating section ${i+1} of ${chunks.length} (${c.voice})…`);const a=await model.generate(c.text,{voice:c.voice,speed:1});const s=a.audio,r=a.sampling_rate;if(!s?.length||!s.some(v=>Math.abs(v)>.001)||!s.every(Number.isFinite)||!r||(rate&&rate!==r))throw Error('Kokoro returned invalid audio.');rate=r;clips.push(s);if(i<chunks.length-1)clips.push(new Float32Array(Math.round(rate*.22)));}
  const wav=encodeWav(clips,rate);self.postMessage({id,wav,sections:chunks.length,voices:[...new Set(chunks.map(c=>c.voice))]},[wav]);
 }catch(error){self.postMessage({id,error:String(error?.message??error).slice(0,240)});}finally{busy=false;}
};
