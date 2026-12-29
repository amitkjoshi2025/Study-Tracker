'use strict';
const byId=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const audio=(file,label,version)=>{const e=el('audio');e.controls=true;e.preload='none';e.src='../video/'+file+'?v='+encodeURIComponent(version);e.setAttribute('aria-label',label);return e;};
async function loadJson(url){const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error('not published');return r.json();}
function details(label,body){const e=el('details');e.append(el('summary',label),el('p',body,'voice-transcript'));return e;}
async function preview(){
  try{
    const d=await loadJson('../video/narration-preview.json');
    const version=d.profile||'v2';
    byId('preview-status').textContent=version+' · '+d.voice+' · '+Math.round(d.seconds)+' seconds'+(d.pronunciation_engine?' · '+d.pronunciation_engine:'');
    byId('preview').append(audio('narration-preview.mp3','Consultant dialogue',version),details('Read the sample transcript',d.transcript||''));
    const list=byId('auditions');
    for(const a of d.auditions||[]){
      if(!/^audition-(am_michael|am_fenrir|bm_george)\.mp3$/.test(a.file))continue;
      const card=el('article',undefined,'card');card.append(el('h3',a.voice),audio(a.file,a.voice,version),el('p',Math.round(a.seconds)+' seconds'));list.append(card);
    }
    if(!list.children.length)list.append(el('p','Comparison clips are not yet published.'));
    else list.after(details('Shared comparison script',d.audition_transcript||''));
  }catch(e){byId('preview-status').textContent='The preview has not been published yet.';byId('auditions').append(el('p','Awaiting audition clips.'));}
}
async function vocabulary(){
  try{
    const d=await loadJson('../data/pronunciation-review.json');
    byId('vocab-status').textContent=d.speech_forms+' curated speech forms · '+(d.learned_initialisms||0)+' learned initialisms · '+(d.new_initialisms?.length||0)+' newly learned · '+d.candidates.length+' review candidates · '+(d.updated||'last published edition');
    for(const c of d.candidates.slice(0,20)){
      const row=el('details',undefined,'voice-candidate');row.append(el('summary',c.term+' · '+c.occurrences+' mentions'));
      for(const ex of c.examples||[]){row.append(el('p',ex.context));if(typeof ex.url==='string'&&ex.url.startsWith('https://')){const link=el('a',ex.title||'Source');link.href=ex.url;link.target='_blank';link.rel='noopener noreferrer';row.append(link);}}byId('terms').append(row);
    }
    const learned=el('a','Daily learned letter readings and sources');learned.href='../data/pronunciation-learned.json';byId('terms').append(learned,el('p','Automatic learning only adds verified-pattern letter readings; it does not train model weights or infer definitions.'));const link=el('a','View complete candidate report');link.href='../data/pronunciation-review.json';byId('terms').append(link);
  }catch(e){byId('vocab-status').textContent='The daily vocabulary report is not yet available.';}
}
preview();vocabulary();
