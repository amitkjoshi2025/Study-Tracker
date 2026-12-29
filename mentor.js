/* Shared, optional mentoring panel. Chat and connection secrets stay out of tracker sync. */
(function(){
'use strict';
const C=window.AJMentorCore;if(!C)return;
const script=document.currentScript,base=new URL('./',script.src),appName='AJ AI Technical Mentor';
const get=(id)=>document.getElementById(id),mk=(tag,text,cls)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;if(cls)el.className=cls;return el};
const qs=(s,r=document)=>r.querySelector(s);
let context={},messages=[],endpoint='',secret='',busy=false,controller=null,installEvent=null,recording=null,recStream=null,recognition=null,voiceFrame=null,audio=null,audioURL=null,voiceJob=0,voiceReady=false,voiceTimer=null;
let lastAnswer=null,stored=[],dbPromise=null;
const localGet=(key,def='')=>{try{return localStorage.getItem(key)||def}catch{return def}};
const localSet=(key,v)=>{try{localStorage.setItem(key,v)}catch{}};
const endpointKey='aj-mentor-endpoint-v1';endpoint=localGet(endpointKey);
const shell=mk('div',null,'ajm-shell');
shell.innerHTML=`<button type="button" id="ajm-launch" class="ajm-launch" aria-haspopup="dialog"><span aria-hidden="true">✦</span> AI Technical Mentor</button>
<dialog id="ajm-dialog" class="ajm-dialog" aria-labelledby="ajm-title">
 <header class="ajm-head"><div><span class="ajm-brand">AJ Study Hub</span><h2 id="ajm-title">AI Technical Mentor</h2><div id="ajm-state" class="ajm-state">Local study guide · AI not connected</div></div><button id="ajm-close" type="button" aria-label="Close mentor">✕</button></header>
 <div class="ajm-body">
 <div class="ajm-pair"><label>Mentor mode<select id="ajm-mode"></select></label><label>Depth<select id="ajm-depth"><option>Foundation</option><option selected>Professional</option><option>Architect</option></select></label></div>
 <section class="ajm-context"><div class="ajm-line"><strong>Study context</strong><button type="button" id="ajm-clear-context">Clear</button></div><p id="ajm-context-label">No resource selected</p><label>Optional excerpt or transcript<textarea id="ajm-excerpt" rows="3" maxlength="2400" placeholder="Paste a short, non-confidential excerpt or video transcript."></textarea></label><button type="button" id="ajm-selection">Use selected text from this page</button><p class="ajm-muted">External articles and videos are not automatically read or transcribed.</p></section>
 <div class="ajm-prompts"><button type="button" data-ajm-prompt="Explain the foundation and packet or data flow, with an example.">Explain</button><button type="button" data-ajm-prompt="Explain the abbreviations, spelling and pronunciation.">Terminology</button><button type="button" data-ajm-prompt="What are the design decisions and trade-offs?">Design</button><button type="button" data-ajm-prompt="Give me a safe lab and troubleshooting validation.">Lab</button><button type="button" data-ajm-prompt="Quiz me with one scenario and then evaluate my answer.">Quiz</button></div>
 <div id="ajm-chat" class="ajm-chat" aria-live="polite" aria-label="Mentor conversation"><p class="ajm-muted">Ask a question about a technology or your current resource. The built-in glossary works without an AI connection.</p></div>
 <form id="ajm-form"><label for="ajm-question">Your question</label><textarea id="ajm-question" rows="2" required maxlength="1600" placeholder="How does BGP select paths?"></textarea><div class="ajm-actions"><button id="ajm-ask" type="submit" class="ajm-primary">Ask mentor</button><button type="button" id="ajm-mic">🎙 Dictate</button><button type="button" id="ajm-record" hidden>Record (Whisper)</button><button type="button" id="ajm-cancel" hidden>Cancel</button></div></form>
 <div class="ajm-actions"><button id="ajm-copy" type="button">Copy AI prompt</button><button id="ajm-read" type="button" disabled>Listen</button><button id="ajm-stop" type="button">Stop audio</button><button id="ajm-save" type="button" disabled>Save answer</button><button id="ajm-save-note" type="button" hidden>Save to study notes</button><button id="ajm-new" type="button">New chat</button></div>
 <div id="ajm-status" class="ajm-muted" role="status"></div>
 <details class="ajm-details" id="ajm-ai-details"><summary>Connect free AI</summary><p>Optional Cloudflare Workers AI connection. A configured private Worker and its own access code are required. Use Workers Free only; no automatic paid fallback. Only your question, selected context and recent chat are sent when connected, never the tracker token or progress.</p>
 <label>Worker HTTPS URL<input id="ajm-endpoint" type="url" placeholder="https://your-mentor.workers.dev"></label><label>Mentor access code (not your GitHub token)<input id="ajm-secret" type="password" autocomplete="off" minlength="24" placeholder="Enter on each session"></label><label class="ajm-check"><input id="ajm-consent" type="checkbox"> I allow non-confidential question/context to be sent to this Worker.</label><label class="ajm-check"><input id="ajm-remember" type="checkbox"> Remember this connection only in this browser tab (personal device)</label><div class="ajm-actions"><button id="ajm-connect" type="button">Connect / test</button><button id="ajm-disconnect" type="button">Disconnect</button></div><p><a id="ajm-setup" target="_blank" rel="noopener noreferrer">One-time setup instructions ↗</a></p></details>
 <details class="ajm-details"><summary>Voice and pronunciation</summary><div class="ajm-pair"><label>Speech engine<select id="ajm-engine"><option value="browser">Browser voice (no model download)</option><option value="kokoro">Kokoro neural voice (optional model download)</option></select></label><label>Voice<select id="ajm-voice"></select></label></div><label>Speaking pace <input type="range" id="ajm-rate" min="0.75" max="1.15" step=".05" value=".9"></label><label class="ajm-check"><input type="checkbox" id="ajm-pronounce" checked> Expand technical abbreviations for speech</label><p class="ajm-muted">Browser speech and dictation may use the browser or OS online speech service. Whisper is optional; audio is sent to the connected Worker only after recording. Kokoro loads an approximately 90 MB model plus runtime into a sandbox; no installation, but the download may be blocked on managed devices. Do not dictate confidential work data.</p></details>
 <details class="ajm-details"><summary>Saved answers on this device</summary><div class="ajm-actions"><button id="ajm-export" type="button">Export notes</button><button id="ajm-clear-saved" type="button">Clear saved notes</button></div><div id="ajm-saved-list"></div><p class="ajm-muted">Saved answers use this browser's IndexedDB. Saving to study notes explicitly uses your existing private tracker sync.</p></details>
 <details class="ajm-details"><summary>Install AJ Study Hub / sync</summary><p id="ajm-install-help">No installation is necessary on an office laptop. Use the portal in your browser. On Android, use Chrome's Install app / Add to Home screen. On iPhone or iPad, use Safari → Share → Add to Home Screen.</p><div class="ajm-actions"><button type="button" id="ajm-install">Install web app</button><a id="ajm-sync">Backup &amp; sync ↗</a></div><p class="ajm-muted">Connect your private study-tracker-data repository once per device under Backup &amp; sync. Offline changes remain local until a successful sync. The public portal and its free AI connection are separate.</p></details>
 </div></dialog>`;
document.body.append(shell);
const dlg=get('ajm-dialog'),question=get('ajm-question'),chat=get('ajm-chat');
function status(s){get('ajm-status').textContent=s}
function engineState(s){get('ajm-state').textContent=s}
function safeURL(s){try{const u=new URL(s);return u.protocol==='https:'?u.href:''}catch{return ''}}
function allowedWorker(s){try{const u=new URL(s);return u.protocol==='https:'&&u.hostname.endsWith('.workers.dev')&&!u.username&&!u.password&&!u.port&&u.pathname==='/'&&!u.search&&!u.hash?u.origin:''}catch{return ''}}
for(const m of Object.keys(C.MODES))get('ajm-mode').append(mk('option',m));
get('ajm-endpoint').value=endpoint;
const tabKey='aj-mentor-tab-session-v1';
try{const saved=JSON.parse(sessionStorage.getItem(tabKey)||'null');if(saved&&allowedWorker(saved.endpoint)&&typeof saved.code==='string'&&saved.code.length>=24){endpoint=allowedWorker(saved.endpoint);secret=saved.code;get('ajm-endpoint').value=endpoint;get('ajm-consent').checked=true;get('ajm-remember').checked=true;engineState('AI connection remembered in this tab');get('ajm-record').hidden=!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder)}}catch{}
get('ajm-setup').href=new URL('mentor-setup.html',base).href;
get('ajm-sync').href=new URL('index.html#settings',base).href;
function setContext(c){context=C.contextOf(c);get('ajm-context-label').textContent=(context.title||'No resource selected')+(context.source?' · '+context.source:'')+(context.url?' · source link attached':'');get('ajm-excerpt').value=context.excerpt||''}
function currentContext(){return {...context,excerpt:get('ajm-excerpt').value}}
function pageContext(){const h=qs('main h1')||qs('h1');return {title:h?.textContent||document.title,source:document.title}}
let selected='';
document.addEventListener('selectionchange',()=>{const s=getSelection();if(s&&!s.isCollapsed&&!dlg.contains(s.anchorNode))selected=C.clean(s.toString(),2400)});
function open(c){if(c)setContext(c);else if(!context.title)setContext(pageContext());if(!dlg.open)dlg.showModal();question.focus();loadSaved();}
function close(){stopAudio();stopDictation();if(controller)controller.abort();dlg.close()}
get('ajm-launch').onclick=()=>open(pageContext());get('ajm-close').onclick=close;
dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
get('ajm-clear-context').onclick=()=>setContext({});
get('ajm-selection').onclick=()=>{if(!selected)return status('Select text on the portal before opening the mentor.');get('ajm-excerpt').value=selected;status('Selected text attached. Review before asking.');};
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-ajm-resource]');if(!b)return;
 e.preventDefault();
 const card=b.closest('article,.arch-detail,.task,.executive-brief');
 let data={title:b.getAttribute('data-ajm-title')||qs('h3,h2,.title',card||document)?.textContent||document.title,source:document.title};
 const link=card&&[...card.querySelectorAll('a[href]')].find(a=>safeURL(a.getAttribute('href')));
 data.url=link?.href||'';data.excerpt=b.getAttribute('data-ajm-excerpt')||'';
 if(['news','intelligence'].includes(b.dataset.ajmResource)&&card)data.excerpt=qs('p',card)?.textContent||'';
 if(b.dataset.ajmResource==='catalog'&&card)data.excerpt=qs('.cat-focus p',card)?.textContent||'';
 if(b.dataset.ajmResource==='week'&&card)data.excerpt=qs('.arch-section p',card)?.textContent||'';
 open(data);
});
// Intelligence pages render articles asynchronously; use an idempotent, scoped observer.
if(location.pathname.includes('/latest/intelligence/')){
 const root=qs('main'); let queued=false;
 const attach=()=>{queued=false;for(const card of root?.querySelectorAll('article,.executive-brief')||[]){
  if(!qs('h2,h3',card)||qs('[data-ajm-resource]',card))continue;
  const button=mk('button','Ask mentor','ajm-resource');button.type='button';button.dataset.ajmResource='intelligence';card.append(button);
 }};
 attach();if(root)new MutationObserver(()=>{if(!queued){queued=true;queueMicrotask(attach)}}).observe(root,{childList:true,subtree:true});
}
document.querySelectorAll('[data-ajm-prompt]').forEach(b=>b.onclick=()=>{question.value=b.dataset.ajmPrompt;question.focus()});
function addMessage(role,text,kind='',sources=[]){const box=mk('section',null,'ajm-msg '+role);box.append(mk('div',role==='user'?'You':kind||'AI mentor','ajm-msg-label'),mk('p',text));if(sources.length){const ul=mk('ul');for(const s of sources){const url=safeURL(s.url);if(!url)continue;const li=mk('li'),a=mk('a',s.title||url);a.href=url;a.target='_blank';a.rel='noopener noreferrer';li.append(a);ul.append(li)}box.append(ul)}chat.append(box);box.scrollIntoView({block:'nearest'});return box;}
function rememberAnswer(text,kind,req,sources=[]){lastAnswer={text:C.clean(text,18000),kind,question:req.question,context:req.context,mode:req.mode,sources,createdAt:Date.now()};get('ajm-read').disabled=false;get('ajm-save').disabled=false;get('ajm-save-note').hidden=false}
function setBusy(v){busy=v;get('ajm-ask').disabled=v;get('ajm-cancel').hidden=!v;}
async function workerCall(path,payload,signal,raw=false){
 const r=await fetch(endpoint+path,{method:path==='/health'?'GET':'POST',credentials:'omit',cache:'no-store',redirect:'error',headers:{Authorization:'Bearer '+secret,...(payload?{'Content-Type':raw?'audio/wav':'application/json'}:{})},body:payload?(raw?payload:JSON.stringify(payload)):undefined,signal});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(r.status===429?'Free AI allowance or rate limit reached. Try again later; no paid fallback.':r.status===401?'Access code rejected.':r.status===403?'Worker origin, free plan or model access rejected.':j.error||'Worker request failed ('+r.status+').');return j;
}
get('ajm-connect').onclick=async()=>{
 const target=allowedWorker(get('ajm-endpoint').value.trim()),code=get('ajm-secret').value.trim();
 if(!target||code.length<24||!get('ajm-consent').checked)return status('Enter a workers.dev HTTPS origin, a 24+ character mentor access code, and consent.');
 endpoint=target;secret=code;get('ajm-connect').disabled=true;
 try{const r=await workerCall('/health',null,AbortSignal.timeout(12000));if(r.service!=='AJ AI Technical Mentor'||!r.ready)throw Error('Worker AI binding or configuration is not ready.');localSet(endpointKey,endpoint);try{if(get('ajm-remember').checked)sessionStorage.setItem(tabKey,JSON.stringify({endpoint,code:secret}));else sessionStorage.removeItem(tabKey)}catch{}get('ajm-secret').value='';engineState('AI connected · confirm Workers Free plan');get('ajm-record').hidden=!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder);status('Connection verified. Ask a non-confidential question.');}
 catch(e){secret='';try{sessionStorage.removeItem(tabKey)}catch{}engineState('Local study guide · AI not connected');status(e.message||'Could not connect');}
 finally{get('ajm-connect').disabled=false}
};
get('ajm-disconnect').onclick=()=>{if(controller)controller.abort();secret='';try{sessionStorage.removeItem(tabKey)}catch{}get('ajm-secret').value='';get('ajm-consent').checked=false;get('ajm-remember').checked=false;get('ajm-record').hidden=true;engineState('Local study guide · AI not connected');status('Disconnected. No access code retained.');};
get('ajm-form').onsubmit=async e=>{
 e.preventDefault();if(busy||!question.value.trim())return;
 const req=C.buildRequest(question.value,currentContext(),get('ajm-mode').value,get('ajm-depth').value,messages);
 addMessage('user',req.question);question.value='';setBusy(true);controller=new AbortController();let answer;
 try{
  if(secret&&get('ajm-consent').checked&&navigator.onLine){status('Mentor is thinking…');const res=await workerCall('/ask',req,controller.signal);if(controller.signal.aborted)throw new DOMException('Cancelled','AbortError');if(typeof res.answer!=='string'||!res.answer.trim())throw Error('No answer received.');answer={text:res.answer,kind:'AI response · '+C.clean(res.model,100),sources:req.context.url?[{title:'Context source (not independently verified)',url:req.context.url}]:[]};status('AI answer: verify technical details against the cited original or official documentation.');}
  else{answer=C.localAnswer(req.question,req.context,req.mode);status(secret&&!navigator.onLine?'Offline: local study guide only.':'Local study aid; connect AI for deeper dialogue.');}
  addMessage('assistant',answer.text,answer.kind,answer.sources);messages.push({role:'user',text:req.question},{role:'assistant',text:answer.text});messages=messages.slice(-12);rememberAnswer(answer.text,answer.kind,req,answer.sources);
 }catch(err){status(err.name==='AbortError'?'Question cancelled.':err.message||'AI request failed.');if(err.name!=='AbortError'&&dlg.open){question.value=req.question;addMessage('assistant','No generated answer was returned. You can retry, disconnect and use the local glossary, or copy the question into your existing chat.','Connection error');}}
 finally{setBusy(false);controller=null}
};
get('ajm-cancel').onclick=()=>controller?.abort();
get('ajm-copy').onclick=async()=>{const q=question.value||lastAnswer?.question||'Explain this technology and give a practical example.';try{await navigator.clipboard.writeText(C.exportPrompt(C.buildRequest(q,currentContext(),get('ajm-mode').value,get('ajm-depth').value,[])));status('Prompt copied. Paste it into your existing AI chat.');}catch{status('Clipboard blocked. Select and copy the question manually.');}};
get('ajm-new').onclick=()=>{if(controller)controller.abort();stopAudio();messages=[];lastAnswer=null;chat.replaceChildren(mk('p','New conversation. Ask a question.','ajm-muted'));get('ajm-read').disabled=true;get('ajm-save').disabled=true;get('ajm-save-note').hidden=true;question.value='';status('Conversation cleared. Explicitly saved answers are retained.');};
function stopDictation(){try{recognition?.abort()}catch{}recognition=null;if(recording?.state==='recording')try{recording.stop()}catch{};recStream?.getTracks().forEach(t=>t.stop());recStream=null;}
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR){get('ajm-mic').disabled=true;get('ajm-mic').title='Browser speech recognition unavailable; use keyboard dictation or connected Whisper.'}
get('ajm-mic').onclick=()=>{
 if(!SR)return;if(recognition){stopDictation();return}
 if(!confirm('Dictation may send microphone audio to your browser speech service. Do not dictate confidential information. Continue?'))return;
 try{const r=new SR();recognition=r;r.lang='en-IN';r.interimResults=false;r.continuous=false;r.onresult=e=>{question.value=C.clean(question.value+' '+e.results[0][0].transcript,1600);question.focus();status('Review the transcript before sending.');};r.onerror=e=>status('Dictation unavailable: '+e.error);r.onend=()=>{recognition=null;get('ajm-mic').textContent='🎙 Dictate'};r.start();get('ajm-mic').textContent='Stop dictation';status('Listening…')}catch(e){recognition=null;status('Microphone permission or browser support unavailable.')}
};
get('ajm-record').onclick=async()=>{
 if(recording?.state==='recording'){recording.stop();return}
 if(!secret||!get('ajm-consent').checked)return status('Connect AI and consent first.');
 if(!confirm('Record up to 30 seconds and send only this audio to your private Cloudflare Worker for transcription?'))return;
 try{recStream=await navigator.mediaDevices.getUserMedia({audio:true});const rec=new MediaRecorder(recStream);recording=rec;const chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.onstop=async()=>{clearTimeout(timer);recStream?.getTracks().forEach(t=>t.stop());recStream=null;recording=null;get('ajm-record').textContent='Record (Whisper)';if(!dlg.open||!secret||!get('ajm-consent').checked)return;try{const blob=new Blob(chunks,{type:rec.mimeType});const wav=await toWav(blob);if(wav.size>1200000)throw Error('Recording is too large. Try a shorter question.');status('Transcribing…');const j=await workerCall('/transcribe',wav,AbortSignal.timeout(30000),true);question.value=C.clean(question.value+' '+j.text,1600);status('Review the technical terms in the transcript before sending.');}catch(e){status(e.message||'Transcription failed. Use typed input.');}};rec.start();const timer=setTimeout(()=>{if(rec.state==='recording')rec.stop()},30000);get('ajm-record').textContent='Stop recording';status('Recording up to 30 seconds…');}catch(e){recStream?.getTracks().forEach(t=>t.stop());recStream=null;status('Microphone or recording not available.');}
};
async function toWav(blob){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Audio conversion unsupported by this browser.');const ac=new AC();try{const buf=await ac.decodeAudioData(await blob.arrayBuffer()),len=Math.min(Math.floor(buf.duration*16000),480000),off=new OfflineAudioContext(1,len,16000),src=off.createBufferSource();src.buffer=buf;src.connect(off.destination);src.start();const out=(await off.startRendering()).getChannelData(0),ab=new ArrayBuffer(44+out.length*2),dv=new DataView(ab);const str=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i))};str(0,'RIFF');dv.setUint32(4,36+out.length*2,true);str(8,'WAVE');str(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,16000,true);dv.setUint32(28,32000,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);str(36,'data');dv.setUint32(40,out.length*2,true);out.forEach((v,i)=>dv.setInt16(44+i*2,Math.max(-1,Math.min(1,v))*32767,true));return new Blob([ab],{type:'audio/wav'})}finally{await ac.close()}}
function fillVoices(){const sel=get('ajm-voice'),old=sel.value;sel.replaceChildren();if(get('ajm-engine').value==='kokoro'){for(const [id,label] of [['am_fenrir','Fenrir · US male'],['bm_george','George · UK male'],['am_michael','Michael · US male'],['af_heart','Heart · US female']]){const o=mk('option',label);o.value=id;sel.append(o)}sel.value=old&&[...sel.options].some(o=>o.value===old)?old:'bm_george'}else{const def=mk('option','Default English voice');def.value='';sel.append(def);for(const v of (window.speechSynthesis?.getVoices?.()||[]).filter(v=>/^en/i.test(v.lang))){const o=mk('option',v.name+' · '+v.lang);o.value=v.voiceURI;if(v.localService)o.textContent+=' (local)';sel.append(o)}if([...sel.options].some(o=>o.value===old))sel.value=old;else{const preferred=[...sel.options].find(o=>/George|Daniel|David|Male|Ravi|Ryan/i.test(o.textContent));if(preferred)sel.value=preferred.value}}}
if('speechSynthesis'in window){fillVoices();speechSynthesis.addEventListener('voiceschanged',fillVoices)}else{get('ajm-engine').value='kokoro';fillVoices()}
get('ajm-engine').onchange=()=>{stopAudio();fillVoices()};
function stopAudio(){voiceJob++;clearTimeout(voiceTimer);if('speechSynthesis'in window)speechSynthesis.cancel();if(audio){audio.pause();audio=null}if(audioURL){URL.revokeObjectURL(audioURL);audioURL=null}if(voiceFrame){voiceFrame.remove();voiceFrame=null;voiceReady=false}}
function browserSpeak(txt){if(!('speechSynthesis'in window))return status('Browser speech is unsupported; select optional Kokoro.');const v=speechSynthesis.getVoices().find(x=>x.voiceURI===get('ajm-voice').value),rate=Number(get('ajm-rate').value),chunks=(typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('en',{granularity:'sentence'}).segment(txt)].map(x=>x.segment):txt.match(/[^.!?\n]+[.!?\n]?/g))||[txt];let i=0;const job=voiceJob;const next=()=>{if(job!==voiceJob||i>=chunks.length)return;const u=new SpeechSynthesisUtterance(chunks[i++].trim());u.lang=v?.lang||'en-IN';if(v)u.voice=v;u.rate=rate;u.onend=next;u.onerror=()=>status('Voice playback stopped or unavailable.');speechSynthesis.speak(u)};next();status('Speaking with selected browser voice.');}
function kokoroSpeak(txt){if(!confirm('Kokoro may download approximately 90 MB plus runtime into the browser and use local device resources. Continue?'))return;
 const job=++voiceJob;voiceFrame=document.createElement('iframe');voiceFrame.hidden=true;voiceFrame.title='Isolated optional neural speech';voiceFrame.sandbox='allow-scripts';voiceFrame.src=new URL('mentor-voice.html',base).href;document.body.append(voiceFrame);status('Loading isolated Kokoro model. This may take time…');
 voiceTimer=setTimeout(()=>{if(job===voiceJob){stopAudio();status('Kokoro did not load. Use the browser voice on this device.');}},120000);
 const config={type:'speak',job,text:txt.slice(0,5000),voice:get('ajm-voice').value,speed:Number(get('ajm-rate').value)};
 voiceFrame.onload=()=>{if(job===voiceJob)voiceFrame?.contentWindow?.postMessage(config,'*')};
}
window.addEventListener('message',e=>{if(!voiceFrame||e.source!==voiceFrame.contentWindow||e.origin!=='null'||e.data?.job!==voiceJob)return;const d=e.data;if(d.type==='progress')status(C.clean(d.message,180));if(d.type==='error'){stopAudio();status('Kokoro not available on this device. Switch to browser voice.')}if(d.type==='audio'&&d.buffer instanceof ArrayBuffer){clearTimeout(voiceTimer);audioURL=URL.createObjectURL(new Blob([d.buffer],{type:'audio/wav'}));audio=new Audio(audioURL);audio.play().then(()=>status('Playing Kokoro neural voice.')).catch(()=>status('Playback blocked. Select browser voice or try Listen again.'));audio.onended=()=>{stopAudio();status('Audio complete.')}}});
get('ajm-read').onclick=()=>{if(!lastAnswer)return;stopAudio();const txt=get('ajm-pronounce').checked?C.pronounce(lastAnswer.text):lastAnswer.text;if(get('ajm-engine').value==='kokoro')kokoroSpeak(txt);else browserSpeak(txt)};
get('ajm-stop').onclick=()=>{stopAudio();status('Audio stopped.')};
function db(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const r=indexedDB.open('aj-study-mentor-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('answers',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});return dbPromise;}
async function dbOp(mode,fn){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('answers',mode),rq=fn(tx.objectStore('answers'));tx.oncomplete=()=>resolve(rq.result);tx.onerror=()=>reject(tx.error)})}
async function loadSaved(){try{stored=(await dbOp('readonly',s=>s.getAll())).sort((a,b)=>b.createdAt-a.createdAt);const list=get('ajm-saved-list');list.replaceChildren();for(const n of stored){const details=mk('details');details.append(mk('summary',n.question),mk('p',n.text),mk('small',n.kind+' · '+new Date(n.createdAt).toLocaleDateString()));const del=mk('button','Delete');del.onclick=async()=>{await dbOp('readwrite',s=>s.delete(n.id));loadSaved()};details.append(del);list.append(details)}}catch{status('IndexedDB not available; copy or export answers instead.')}}
get('ajm-save').onclick=async()=>{if(!lastAnswer)return;try{await dbOp('readwrite',s=>s.put({...lastAnswer,id:crypto.randomUUID()}));await loadSaved();status('Answer saved on this device only.');}catch{status('Device storage unavailable. Copy the answer or save to tracker notes.')}};
get('ajm-save-note').onclick=()=>{if(!lastAnswer)return;try{
 if(window.AJStudySaveMentorNote){window.AJStudySaveMentorNote(lastAnswer);status('Saved to this tracker’s notes. Remote sync depends on your connection.');return;}
 const key=location.pathname.includes('/cybersecurity/')?'aj-security-v1':'aj-study-v1',raw=localStorage.getItem(key),docs=raw?JSON.parse(raw):{};
 if(!docs||Array.isArray(docs)||typeof docs!=='object')throw Error('Invalid local store');
 const note=lastAnswer,now=Date.now(),id='note_mentor_'+crypto.randomUUID();
 docs[id]={title:('Mentor · '+note.question).slice(0,180),body:[note.kind,note.mode,note.context?.title,note.context?.url,note.text].filter(Boolean).join('\n\n').slice(0,22000),link:'',created:now,updatedAt:now};
 localStorage.setItem(key,JSON.stringify(docs));status('Saved to local '+(key==='aj-security-v1'?'Security':'Infrastructure')+' tracker notes. Open that tracker to sync.');
 }catch{status('Note could not be saved. Use Save answer or copy the text.');}};
get('ajm-export').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(stored,null,2)],{type:'application/json'})),a=mk('a');a.href=url;a.download='AJ-mentor-notes.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)};
get('ajm-clear-saved').onclick=async()=>{if(confirm('Clear saved mentor answers on this device? Study tracker notes are unaffected.')){await dbOp('readwrite',s=>s.clear());loadSaved();status('Local saved answers cleared.')}};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;get('ajm-install').textContent='Install AJ Study Hub'});
get('ajm-install').onclick=async()=>{if(installEvent){await installEvent.prompt();await installEvent.userChoice;installEvent=null}else status('Use Chrome/Edge menu → Install app; Safari on iPhone/iPad → Share → Add to Home Screen. No install is needed on office devices.')};
window.addEventListener('appinstalled',()=>{installEvent=null;status('AJ Study Hub installed.');});
if('serviceWorker'in navigator&&(location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname)))navigator.serviceWorker.register(new URL('sw.js',base).href,{scope:base.pathname}).catch(()=>{});
window.AJMentor={open,setContext};
})();
