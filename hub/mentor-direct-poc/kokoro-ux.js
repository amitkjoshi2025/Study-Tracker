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
 const sample=el('button','Play voice sample'), liveTest=el('button','Generate test locally'), cancelBtn=el('button','Cancel'), downloadBtn=el('a','Download WAV');downloadBtn.hidden=true;cancelBtn.disabled=true;downloadBtn.download='AJ-Mentor-Kokoro.wav';
 const notice=el('small','Voice samples play instantly from the portal. Live answer narration first downloads the model and runtime (90 MB or more). Use only on a device/network where permitted. Generation may take time. Audio is generated locally; assets come from jsDelivr and Hugging Face.');
 const status=el('p','Choose a voice and play a sample instantly, or generate a live recording.','status');status.setAttribute('role','status');
 row.append(voice,sample,liveTest,cancelBtn,downloadBtn);panel.append(header,row,notice,status);$('drop').after(panel);
 let worker=null,id=0,busy=false,timer=null,started=0,stage='',audioKind='';
 const sampleText='When a WAN link fails, BGP helps restore predictable enterprise connectivity.';
 const sayLocal=t=>{stage=t;status.textContent=t+(busy?' · '+Math.floor((Date.now()-started)/1000)+'s elapsed':'')};
 function setBusy(v){busy=v;voice.disabled=v;sample.disabled=v;liveTest.disabled=v;cancelBtn.disabled=!v;clearInterval(timer);if(v){started=Date.now();timer=setInterval(()=>{status.textContent=stage+' · '+Math.floor((Date.now()-started)/1000)+'s elapsed. Keep this tab open or cancel.'},1000)}for(const b of document.querySelectorAll('[data-kokoro-listen]')){b.disabled=v;b.textContent=v?'Generating audio…':'🔊 Listen with Kokoro'}}
 function cancel(){id++;worker?.terminate();worker=null;setBusy(false);sayLocal('Cancelled. The previous audio, if any, remains available.')}
 function generate(q,a){
  if(busy)return;if(!a?.trim())return sayLocal('No answer to narrate.');
  if(a.length>24000)return sayLocal('Answer exceeds 24,000 characters. Request a shorter section; no text was silently truncated.');
  const run=++id;setBusy(true);sayLocal('Starting browser narration…');panel.scrollIntoView({block:'nearest',behavior:'smooth'});
  try{
   if(!worker)worker=new Worker('./kokoro-worker.mjs?v=5.3',{type:'module'});
   worker.onmessage=({data:m})=>{if(m.id!==run||run!==id)return;if(m.status){sayLocal(m.status);return}setBusy(false);
    if(m.error){sayLocal('Generation failed — '+m.error+'. Check network/model access or use Device voice.');worker.terminate();worker=null;return}
    if(!(m.wav instanceof ArrayBuffer)||m.wav.byteLength<=44||!Number.isFinite(m.seconds)){sayLocal('No valid audio received.');return}
    audioPlayer.pause();if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=URL.createObjectURL(new Blob([m.wav],{type:'audio/wav'}));audioKind='generated';audioPlayer.src=audioUrl;audioPlayer.playbackRate=Number($('speed').value);hiddenStart=null;
    const title='Kokoro · '+m.voices.join(' + ');$('track').textContent=title+' · '+Math.round(m.seconds)+' seconds';downloadBtn.href=audioUrl;downloadBtn.hidden=false;downloadBtn.download='AJ-Mentor-Kokoro-'+m.voices.join('-')+'.wav';
    $('background').textContent='Play audio, switch tabs, then return to measure playback progress.';
    if('mediaSession' in navigator&&'MediaMetadata' in window){try{navigator.mediaSession.metadata=new MediaMetadata({title,artist:'AJ Mentor 5.3'});navigator.mediaSession.setActionHandler('play',()=>audioPlayer.play());navigator.mediaSession.setActionHandler('pause',()=>audioPlayer.pause());navigator.mediaSession.setActionHandler('stop',()=>{audioPlayer.pause();audioPlayer.currentTime=0})}catch{}}
    sayLocal('Audio ready · '+m.segments+' segments · '+Math.round(m.seconds)+' seconds.');audioPlayer.play().catch(()=>sayLocal('Audio ready. Press Play on the audio player.'));
   };
   worker.onerror=()=>{if(run!==id)return;cancel();sayLocal('Browser could not start the local worker. Check device policy and model access; no paid fallback.')};
   worker.postMessage({id:run,question:q,answer:a,voice:voice.value});
  }catch(e){setBusy(false);sayLocal('Unable to start Kokoro: '+e.message)}
 }
 const previews={am_fenrir:['audition-am_fenrir.mp3','Fenrir'],am_michael:['audition-am_michael.mp3','Michael'],bm_george:['audition-bm_george.mp3','George'],af_heart:['narration-preview.mp3','Heart + Fenrir (dialogue including Heart)'],dialogue:['narration-preview.mp3','Heart + Fenrir']};
 sample.onclick=()=>{
  if(busy)return;const [file,label]=previews[voice.value];audioPlayer.pause();if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null}audioKind='preview';hiddenStart=null;downloadBtn.hidden=true;downloadBtn.removeAttribute('href');
  const src=new URL('../../latest/video/'+file+'?v=kokoro-consultant-v4-fenrir',location.href).href;
  audioPlayer.src=src;audioPlayer.playbackRate=Number($('speed').value);$('track').textContent='Recorded voice sample · '+label;$('background').textContent='Play the sample, then switch tabs to test background playback.';
  if('mediaSession' in navigator&&'MediaMetadata' in window){try{navigator.mediaSession.metadata=new MediaMetadata({title:'Kokoro preview · '+label,artist:'AJ Mentor'});navigator.mediaSession.setActionHandler('play',()=>audioPlayer.play());navigator.mediaSession.setActionHandler('pause',()=>audioPlayer.pause());navigator.mediaSession.setActionHandler('stop',()=>{audioPlayer.pause();audioPlayer.currentTime=0})}catch{}}
  sayLocal('Loading recorded sample · '+label+' (no model download).');audioPlayer.play().then(()=>sayLocal('Playing recorded sample · '+label+'. To test fresh narration, choose Generate test locally.')).catch(e=>sayLocal('Sample could not play: '+e.message+'. Try Play on the player.'));
 };
 liveTest.onclick=()=>generate('How do we approach enterprise network resilience?',sampleText);
 audioPlayer.addEventListener('error',()=>{if(audioKind==='preview')sayLocal('Recorded sample unavailable. Try Generate test locally or Device voice.');else if(audioKind==='generated')sayLocal('Audio could not be played by this browser. Try downloading the WAV.');});
 cancelBtn.onclick=cancel;
 $('audioFile').addEventListener('change',()=>{audioKind='import';downloadBtn.hidden=true;downloadBtn.removeAttribute('href')});
 const backup=window.MentorNarrator?.addButton;
 window.MentorNarrator={addButton(tools,h){
  if(backup){backup(tools,h);const local=tools.firstElementChild;local.textContent='Device voice';local.setAttribute('aria-label','Read answer using device voice fallback');local.addEventListener('click',()=>{audioPlayer.pause();localPanel.hidden=false;})}
  const primary=el('button','🔊 Listen with Kokoro');primary.className='primary';primary.dataset.kokoroListen='1';primary.disabled=busy;if(busy)primary.textContent='Generating audio…';primary.onclick=()=>generate(h.question,h.answer);tools.prepend(primary);
 }};
 window.addEventListener('pagehide',()=>{clearInterval(timer);worker?.terminate()});
})();
