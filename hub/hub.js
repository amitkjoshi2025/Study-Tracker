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
