'use strict';
const install=document.getElementById('install'), status=document.getElementById('app-status');
let deferred;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;install.hidden=false;status.textContent='You can install this web app using the Install app button.'});
install.addEventListener('click',async()=>{if(!deferred)return;await deferred.prompt();const choice=await deferred.userChoice;status.textContent=choice.outcome==='accepted'?'Installation accepted.':'Installation is optional.';deferred=null;install.hidden=true});
window.addEventListener('appinstalled',()=>{install.hidden=true;status.textContent='Study Hub installed.'});
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)status.textContent='Running as an installed web app.';
else status.textContent='Open in your browser or use its Add to Home Screen / Install command if available.';
document.getElementById('open-mentor').addEventListener('click',()=>window.AJMentor?.open());
fetch('../latest/data/daily.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('not available');return r.json()}).then(d=>document.getElementById('edition').textContent='Latest collection: '+(d.updated||d.date||'date unavailable')).catch(()=>document.getElementById('edition').textContent='Latest data unavailable; cached pages may still work.');

document.getElementById('open-artifact-link')?.addEventListener('click',()=>window.AJMentor?.openArtifact());
document.getElementById('open-voice-bridge')?.addEventListener('click',()=>window.AJMentor?.openVoice());

// Read current saved copies only. No GitHub credentials, personal data uploads, or progress changes.
const hubTrackers={};
function showSixProgress(){
 const grid=document.getElementById('six-progress-grid');if(!grid)return;
 grid.replaceChildren();
 for(const [slug,[name,path]] of Object.entries(TRACKERS)){
  const a=document.createElement('a');a.href=path;a.className='progress-cell';
  const label=document.createElement('span');label.textContent=name;a.append(label);
  const track=hubTrackers[slug],summary=document.createElement('b'),note=document.createElement('small');
  if(!track){summary.textContent='—';note.textContent='Tracker data unavailable';}
  else{try{
   const docs=JSON.parse(localStorage.getItem(track.app.cache)||'{}');if(!docs||typeof docs!=='object'||Array.isArray(docs))throw Error('Invalid local records');
   const items=directoryItems(track.seed,docs),completed=items.filter(i=>i.status==='completed').length;
   summary.textContent=completed+' / '+items.length;note.textContent='Study-log items completed';
   const bar=document.createElement('progress');bar.max=Math.max(1,items.length);bar.value=completed;bar.setAttribute('aria-label',name+' study-log progress');a.append(summary,bar,note);
  }catch{summary.textContent='—';note.textContent='Local records unavailable';}}
  if(!summary.parentNode)a.append(summary,note);
  grid.append(a);
 }
}
if(typeof TRACKERS!=='undefined'&&document.getElementById('six-progress-grid')){
 Promise.all(Object.entries(TRACKERS).map(async([slug,[,path]])=>{try{const r=await fetch(path+'index.html',{cache:'no-cache'});if(!r.ok)throw Error('unavailable');hubTrackers[slug]=parseTrackerConfig(await r.text(),slug)}catch{}})).then(showSixProgress);
 addEventListener('storage',e=>{if(!e.key||Object.values(hubTrackers).some(t=>t.app.cache===e.key))showSixProgress()});
 addEventListener('pageshow',()=>{if(Object.keys(hubTrackers).length)showSixProgress()});
}
