import {normalize,units,HOST_PAIR} from './voice-lexicon.mjs';
export const MAX_TEXT=8000;
export function plan(text,voice,rules={}){
 text=String(text??'').trim();if(!text||text.length>MAX_TEXT)throw Error('Enter 1–8000 characters.');
 if(!['am_fenrir','af_heart','dialogue'].includes(voice))throw Error('Unknown voice.');
 let turns;
 if(voice==='dialogue'){
  // Only explicit speaker labels; never silently rewrite or alternate factual text.
  const lines=text.split(/\r?\n/);let current=null;turns=[];
  for(const line of lines){const m=line.match(/^\s*(Host|Expert)\s*:\s*(.*)$/i);if(m){current={voice:HOST_PAIR[m[1].toLowerCase()==='host'?'Host':'Expert'],text:m[2]};turns.push(current);}else if(line.trim()){if(!current)throw Error('Dialogue needs Host: and Expert: labels.');current.text+=' '+line.trim();}}
  if(new Set(turns.map(t=>t.voice)).size!==2)throw Error('Provide both Host: and Expert: turns.');
 }else turns=[{voice,text}];
 const chunks=turns.flatMap(t=>units(normalize(t.text,rules),300).map(text=>({voice:t.voice,text})));
 if(!chunks.length)throw Error('Nothing to pronounce.');return chunks;
}
export function encodeWav(clips,rate){
 if(!Number.isInteger(rate)||rate<8000||rate>96000||!clips.length)throw Error('Invalid audio rate.');
 let n=0;for(const clip of clips){if(!clip.length||!clip.every(Number.isFinite))throw Error('Invalid audio samples.');n+=clip.length;}
 if(n>rate*1800)throw Error('Audio exceeds 30 minutes.');
 const buf=new ArrayBuffer(44+n*2),v=new DataView(buf),str=(p,s)=>{for(let i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i));};
 str(0,'RIFF');v.setUint32(4,buf.byteLength-8,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,n*2,true);
 let off=44;for(const clip of clips)for(const sample of clip){v.setInt16(off,Math.round(Math.max(-1,Math.min(1,sample))*32767),true);off+=2;}return buf;
}
