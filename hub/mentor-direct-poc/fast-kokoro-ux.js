'use strict';
(()=>{
 const a=$('audio'), p=a.closest('.player'), local=$('localNarration');
 local.hidden=true;p.querySelector('strong').textContent='Fast Kokoro audio player';$('track').textContent='Choose a voice sample or listen to a Mentor answer.';
 const panel=el('section',null,'panel');panel.id='kokoroFast';panel.setAttribute('aria-label','Fast Kokoro narration');
 const h=el('div',null,'playerHead'), heading=el('div');heading.append(el('strong','Kokoro · progressive narration'),el('small','Listen to the first completed section while the remaining sections generate.'));h.append(heading);
 const row=el('div',null,'actions'), voice=el('select'), mode=el('select');voice.setAttribute('aria-label','Kokoro voice');mode.setAttribute('aria-label','Acceleration');
 const opts=(node,items)=>{for(const [v,t] of items){const o=el('option',t);o.value=v;node.append(o)}};
 opts(voice,[['am_fenrir','Fenrir · technical mentor'],['bm_george','George · architecture'],['am_michael','Michael · consulting'],['af_heart','Heart · presenter'],['dialogue','Heart + Fenrir · introduction']]);
 opts(mode,[['auto','Automatic · WebGPU if available'],['cpu','CPU · smaller first download']]);
 const preview=el('button','Play voice sample'), prepare=el('button','Prepare voice engine'), test=el('button','Generate quick test'), cancelBtn=el('button','Cancel generation'), resume=el('button','▶ Resume / play'), replay=el('button','Replay full audio'), saveBtn=el('a','Download WAV');
 cancelBtn.disabled=resume.disabled=replay.disabled=true;saveBtn.hidden=true;saveBtn.download='AJ-Mentor-Kokoro.wav';
 const note=el('small','Local CPU model downloads ~90 MB or more; WebGPU may download over 320 MB on first use. No installation or paid voice API. Use only where your device policy permits.');
 const status=el('p','Play a recorded sample, optionally prepare the engine, or ask a question.','status');status.setAttribute('role','status');
 const detail=el('small','Audio cache: 0 recordings · this tab only');detail.setAttribute('role','status');
 row.append(voice,mode,preview,prepare,test,cancelBtn);const playback=el('div',null,'actions');playback.append(resume,replay,saveBtn);panel.append(h,row,playback,note,status,detail);$('drop').after(panel);
 let worker=null,workerMode=null,engineReady=false,engineDevice='',id=0,busy=false,timer=null,started=0,stage='',job=null,kind='',hidden=null;
 const cache=new Map();let cacheBytes=0;const MAX=48*1024*1024, MAX_ITEMS=3;
 const previews={am_fenrir:['audition-am_fenrir.mp3','Fenrir'],am_michael:['audition-am_michael.mp3','Michael'],bm_george:['audition-bm_george.mp3','George'],af_heart:['narration-preview.mp3','Heart + Fenrir (dialogue including Heart)'],dialogue:['narration-preview.mp3','Heart + Fenrir']};
 const cacheKey=(q,t,v)=>JSON.stringify([v,q,t]);
 function cacheAdd(key,data){if(data.wav.byteLength>MAX)return;if(cache.has(key)){cacheBytes-=cache.get(key).wav.byteLength;cache.delete(key)}while(cache.size>=MAX_ITEMS||cacheBytes+data.wav.byteLength>MAX){const k=cache.keys().next().value;cacheBytes-=cache.get(k).wav.byteLength;cache.delete(k)}cache.set(key,data);cacheBytes+=data.wav.byteLength}
 function describe(){let s='Audio cache: '+cache.size+' recording'+(cache.size===1?'':'s')+' · this tab only';if(engineReady)s+=' · Engine ready: '+engineDevice;if(job?.clips.length)s+=' · '+job.clips.length+'/'+(job.total||'?')+' sections ready';detail.textContent=s}
 function show(t){stage=t;status.textContent=t+(busy?' · '+Math.floor((Date.now()-started)/1000)+'s elapsed':'');describe()}
 function setBusy(v){busy=v;voice.disabled=mode.disabled=preview.disabled=prepare.disabled=test.disabled=v;cancelBtn.disabled=!v;clearInterval(timer);if(v){started=Date.now();timer=setInterval(()=>{status.textContent=stage+' · '+Math.floor((Date.now()-started)/1000)+'s elapsed';describe()},1000)}for(const b of document.querySelectorAll('[data-fast-listen]')){b.disabled=v;b.textContent=v?'Generating audio…':'🔊 Listen with Kokoro'}}
 function clearDownload(){saveBtn.hidden=true;saveBtn.removeAttribute('href');replay.disabled=true;if(job?.downloadUrl){URL.revokeObjectURL(job.downloadUrl);job.downloadUrl=null}}
 function replaceSource(src,tag){a.pause();if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null}audioUrl=src.startsWith('blob:')?src:null;a.src=src;a.playbackRate=Number($('speed').value);kind=tag;hiddenStart=null}
 function media(title){if('mediaSession' in navigator&&'MediaMetadata' in window){try{navigator.mediaSession.metadata=new MediaMetadata({title,artist:'AJ Mentor 5.4'});navigator.mediaSession.setActionHandler('play',manualPlay);navigator.mediaSession.setActionHandler('pause',()=>a.pause());navigator.mediaSession.setActionHandler('stop',stopPlayback)}catch{}}}
 function attemptPlay(){a.play().catch(()=>show('Audio ready. Press Resume / play or the native Play button.'))}
 function clipPosition(){if(kind!=='queue'||!job)return a.currentTime||0;return job.clips.slice(0,Math.max(0,job.index)).reduce((n,c)=>n+c.seconds,0)+(a.currentTime||0)}
 function playClip(i){if(!job||i<0||i>=job.clips.length||job.stopped)return;job.index=i;job.waiting=false;const c=job.clips[i];replaceSource(URL.createObjectURL(new Blob([c.wav],{type:'audio/wav'})),'queue');const title='Kokoro · section '+(i+1)+' of '+(job.total||'?');$('track').textContent=title;media(title);resume.disabled=false;attemptPlay()}
 function advance(){if(!job||kind!=='queue'||job.stopped)return;const n=job.index+1;if(n<job.clips.length)playClip(n);else if(!job.complete){job.waiting=true;show('Waiting for the next section. Playback resumes when it is ready.')}else show(job.failed?'Available sections finished. Generation was interrupted.':'Playback complete. Replay or download the full audio.')}
 function manualPlay(){if(kind==='queue'&&job){job.stopped=false;if(job.waiting||job.index<0||a.ended){const n=job.index+1;if(n<job.clips.length)playClip(n);else if(job.complete&&job.clips.length)playClip(0);else show('Waiting for the first or next section.');return}}if(a.getAttribute('src'))attemptPlay()}
 function stopPlayback(){if(job)job.stopped=true;a.pause();if(a.readyState)a.currentTime=0;show('Stopped. Use Resume / play to continue.')}
 function clearJob(){clearDownload();job=null;a.pause();if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null}a.removeAttribute('src');a.load();kind='';hidden=null;resume.disabled=true}
 function killWorker(){worker?.terminate();worker=null;workerMode=null;engineReady=false;engineDevice=''}
 function cancel(){id++;killWorker();setBusy(false);if(job){job.complete=true;job.failed=true;job.waiting=false}show('Generation cancelled. Available audio remains playable.')}
 function finishDownload(data){job.full=data.wav;job.complete=true;job.total=data.segments;job.downloadUrl=URL.createObjectURL(new Blob([data.wav],{type:'audio/wav'}));saveBtn.href=job.downloadUrl;saveBtn.hidden=false;replay.disabled=false;saveBtn.download='AJ-Mentor-Kokoro-'+data.voices.join('-')+'.wav';cacheAdd(job.key,data);describe()}
 function playFull(data){replaceSource(URL.createObjectURL(new Blob([data.wav],{type:'audio/wav'})),'full');$('track').textContent='Kokoro · full recording · '+Math.round(data.seconds)+' seconds';media('Kokoro full recording');resume.disabled=false;attemptPlay()}
 function cached(key){const c=cache.get(key);if(!c)return null;cache.delete(key);cache.set(key,c);return c}
 function start(action,q='',text=''){
  if(busy)return;
  if(action==='generate'&&(!text.trim()||text.length>24000)){show('Enter 1–24,000 characters; no text was silently truncated.');return}
  if(action==='generate'){const key=cacheKey(q,text,voice.value), c=cached(key);clearJob();job={key,clips:[],index:-1,total:0,complete:false,waiting:false,stopped:false,failed:false,downloadUrl:null};if(c){finishDownload(c);playFull(c);show('Playing cached recording — no regeneration.');return}}
  if(worker&&workerMode!==mode.value)killWorker();
  const run=++id;setBusy(true);show(action==='prepare'?'Preparing local engine…':'Starting progressive narration…');panel.scrollIntoView({block:'nearest',behavior:'smooth'});
  try{if(!worker){worker=new Worker('./fast-kokoro-worker.mjs?v=5.4',{type:'module'});workerMode=mode.value}
   worker.onmessage=({data:m})=>{if(m.id!==run||run!==id)return;
    if(m.status){show(m.status);return}
    if(m.prepared){engineReady=true;engineDevice=m.device;setBusy(false);show('Voice engine prepared · '+m.device+'. Your next request can reuse it.');return}
    if(m.partial instanceof ArrayBuffer){if(!job||m.partial.byteLength<=44||!Number.isFinite(m.seconds))return;engineReady=true;engineDevice=m.device;job.total=m.total;job.clips.push({wav:m.partial,seconds:m.seconds});describe();if(!job.stopped&&(job.index<0||job.waiting))playClip(job.index+1);show('Section '+m.section+'/'+m.total+' ready · '+m.device+(job.waiting?' · waiting':' · audio can play while remaining sections generate'));return}
    setBusy(false);
    if(m.error){if(job){job.complete=true;job.failed=true}killWorker();show('Generation failed — '+m.error+'. Available audio is retained; try CPU or Device voice.');return}
    if(!job||!(m.wav instanceof ArrayBuffer)||m.wav.byteLength<=44||!Number.isFinite(m.seconds)){show('No complete audio received.');return}
    engineReady=true;engineDevice=m.device;finishDownload(m);show('Full audio ready · '+Math.round(m.seconds)+' seconds · '+m.device+'. Playback queue continues; Replay full audio is also available.');
   };
   worker.onerror=()=>{if(run!==id)return;cancel();show('Browser could not run the voice worker. Check device policy or use Device voice.')};worker.postMessage({id:run,action,mode:mode.value,voice:voice.value,question:q,answer:text});
  }catch(e){setBusy(false);show('Unable to start voice generation: '+e.message)}
 }
 preview.onclick=()=>{if(busy)return;clearJob();const [file,label]=previews[voice.value];replaceSource(new URL('../../latest/video/'+file+'?v=kokoro-consultant-v4-fenrir',location.href).href,'preview');$('track').textContent='Recorded voice sample · '+label;media('Kokoro sample · '+label);resume.disabled=false;show('Playing recorded sample · '+label+' — no model download.');attemptPlay()};
 prepare.onclick=()=>start('prepare');
 test.onclick=()=>start('generate','How does BGP help enterprise resilience?','When a WAN link fails, BGP helps restore predictable enterprise connectivity. In a design review, validate the routing policy and recovery time.');
 cancelBtn.onclick=cancel;resume.onclick=manualPlay;replay.onclick=()=>{if(!job?.full)return;const c=cache.get(job.key)||{wav:job.full,seconds:job.clips.reduce((n,x)=>n+x.seconds,0)};job.stopped=true;playFull(c);show('Replaying complete audio.');};
 $('stop').onclick=stopPlayback;
 a.addEventListener('ended',advance);
 a.addEventListener('play',()=>{if(kind==='queue'&&job)job.stopped=false});
 a.addEventListener('error',()=>{if(kind)show('Audio playback failed. Replay the complete file when ready or try another browser.')});
 $('audioFile').addEventListener('change',()=>{if(busy)cancel();clearDownload();job=null;kind='import';resume.disabled=false});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){hidden=kind&&!a.paused&&!a.ended?{pos:clipPosition(),job}:null}else if(hidden){if(hidden.job===job){const delta=clipPosition()-hidden.pos;$('background').textContent=delta>.3?'Background playback advanced '+delta.toFixed(1)+' seconds.':'No playback advance detected; browser or OS may restrict it.'}hidden=null}});
 const backup=window.MentorNarrator?.addButton;window.MentorNarrator={addButton(tools,answer){if(backup){backup(tools,answer);const b=tools.firstElementChild;b.textContent='Device voice';b.setAttribute('aria-label','Read with device voice');b.addEventListener('click',()=>{if(busy)cancel();a.pause();if(job)job.stopped=true;local.hidden=false;})}const b=el('button',busy?'Generating audio…':'🔊 Listen with Kokoro');b.className='primary';b.dataset.fastListen='1';b.disabled=busy;b.onclick=()=>start('generate',answer.question,answer.answer);tools.prepend(b)}};
 window.addEventListener('pagehide',()=>{clearInterval(timer);killWorker();clearDownload();});
})();
