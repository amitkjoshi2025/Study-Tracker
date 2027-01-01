'use strict';
(()=>{
 const audioPlayer=$('audio'), playerSection=audioPlayer.closest('.player'), localPanel=$('localNarration');
 localPanel.hidden=true;
 playerSection.querySelector('strong').textContent='Kokoro background listening';
 $('track').textContent='Select Listen with Kokoro below an answer, or test the sample.';
 const panel=el('section',null,'panel');panel.id='kokoroPanel';panel.setAttribute('aria-label','Kokoro narration settings');
 const header=el('div',null,'playerHead'), desc=el('div');desc.append(el('strong','Kokoro · technical narrator'),el('small','Runs in your browser. No hosted voice API or Cloudflare AI voice charge.'));header.append(desc);
 const row=el('div',null,'actions'), voice=el('select');voice.setAttribute('aria-label','Kokoro voice');
 for(const [v,t] of [['am_fenrir','Fenrir · male technical mentor'],['bm_george','George · male architecture'],['am_michael','Michael · male consulting'],['af_heart','Heart · female presenter'],['dialogue','Heart + Fenrir · two-host introduction']]){const o=el('option',t);o.value=v;voice.append(o)}
 const sample=el('button','Test voice'), cancelBtn=el('button','Cancel'), downloadBtn=el('a','Download WAV');downloadBtn.hidden=true;cancelBtn.disabled=true;downloadBtn.download='AJ-Mentor-Kokoro.wav';
 const notice=el('small','First use downloads the model and runtime (90 MB or more). Use only on a device/network where permitted. Generation may take time. Audio is generated locally; assets come from jsDelivr and Hugging Face.');
 const status=el('p','Choose a voice, then click Test voice or Listen with Kokoro.','status');status.setAttribute('role','status');
 row.append(voice,sample,cancelBtn,downloadBtn);panel.append(header,row,notice,status);playerSection.prepend(panel);
 let worker=null,id=0,busy=false;
 const sampleText='Imagine your customer operates two data centres. When the primary circuit fails, BGP must converge predictably. Start with the business requirement, then validate routing policy, resilience, and the recovery time objective. Finally, define a proof of concept with measurable acceptance criteria.';
 const sayLocal=t=>status.textContent=t;
 function setBusy(v){busy=v;voice.disabled=v;sample.disabled=v;cancelBtn.disabled=!v;for(const b of document.querySelectorAll('[data-kokoro-listen]'))b.disabled=v}
 function cancel(){id++;worker?.terminate();worker=null;setBusy(false);sayLocal('Cancelled. The previous audio, if any, remains available.')}
 function generate(q,a){
  if(busy)return;if(!a?.trim())return sayLocal('No answer to narrate.');
  if(a.length>24000)return sayLocal('Answer exceeds 24,000 characters. Request a shorter section; no text was silently truncated.');
  const run=++id;setBusy(true);sayLocal('Starting browser narration…');
  try{
   if(!worker)worker=new Worker('./kokoro-worker.mjs?v=5.3',{type:'module'});
   worker.onmessage=({data:m})=>{if(m.id!==run||run!==id)return;if(m.status){sayLocal(m.status);return}setBusy(false);
    if(m.error){sayLocal('Generation failed — '+m.error+'. Check network/model access or use Device voice.');worker.terminate();worker=null;return}
    if(!(m.wav instanceof ArrayBuffer)||m.wav.byteLength<=44||!Number.isFinite(m.seconds)){sayLocal('No valid audio received.');return}
    audioPlayer.pause();if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=URL.createObjectURL(new Blob([m.wav],{type:'audio/wav'}));audioPlayer.src=audioUrl;audioPlayer.playbackRate=Number($('speed').value);hiddenStart=null;
    const title='Kokoro · '+m.voices.join(' + ');$('track').textContent=title+' · '+Math.round(m.seconds)+' seconds';downloadBtn.href=audioUrl;downloadBtn.hidden=false;downloadBtn.download='AJ-Mentor-Kokoro-'+m.voices.join('-')+'.wav';
    $('background').textContent='Play audio, switch tabs, then return to measure playback progress.';
    if('mediaSession' in navigator&&'MediaMetadata' in window){try{navigator.mediaSession.metadata=new MediaMetadata({title,artist:'AJ Mentor 5.3'});navigator.mediaSession.setActionHandler('play',()=>audioPlayer.play());navigator.mediaSession.setActionHandler('pause',()=>audioPlayer.pause());navigator.mediaSession.setActionHandler('stop',()=>{audioPlayer.pause();audioPlayer.currentTime=0})}catch{}}
    sayLocal('Audio ready · '+m.segments+' segments · '+Math.round(m.seconds)+' seconds.');audioPlayer.play().catch(()=>sayLocal('Audio ready. Press Play on the audio player.'));
   };
   worker.onerror=()=>{if(run!==id)return;cancel();sayLocal('Browser could not start the local worker. Check device policy and model access; no paid fallback.')};
   worker.postMessage({id:run,question:q,answer:a,voice:voice.value});
  }catch(e){setBusy(false);sayLocal('Unable to start Kokoro: '+e.message)}
 }
 sample.onclick=()=>generate('How do we approach enterprise network resilience?',sampleText);
 cancelBtn.onclick=cancel;
 $('audioFile').addEventListener('change',()=>{downloadBtn.hidden=true;downloadBtn.removeAttribute('href')});
 const backup=window.MentorNarrator?.addButton;
 window.MentorNarrator={addButton(tools,h){
  if(backup){backup(tools,h);const local=tools.firstElementChild;local.textContent='Device voice';local.setAttribute('aria-label','Read answer using device voice fallback');local.addEventListener('click',()=>{audioPlayer.pause();localPanel.hidden=false;})}
  const primary=el('button','🔊 Listen with Kokoro');primary.className='primary';primary.dataset.kokoroListen='1';primary.disabled=busy;primary.onclick=()=>generate(h.question,h.answer);tools.prepend(primary);
 }};
 window.addEventListener('pagehide',()=>{worker?.terminate()});
})();
