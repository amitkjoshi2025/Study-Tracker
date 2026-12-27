'use strict';
// Opt-in reuse of the existing browser-local tracker connection; private repo only.
const SYNC_PREF='aj-intelligence-sync-enabled',SYNC_STATE='aj-intelligence-bookmark-records-v1',SYNC_PATH='intelligence/bookmarks-v1.json';
let records={},syncBusy=false,syncPending=false,syncTimer,syncMessage='Not enabled';
try{records=JSON.parse(localStorage.getItem(SYNC_STATE)||'{}')||{}}catch{}
const isEnabled=()=>localStorage.getItem(SYNC_PREF)==='yes';
function syncPanel(){return '<section class="section card"><h3>Private repository bookmark sync</h3><p class="muted">Optional: reuse the existing tracker connection on this device. Only your intelligence bookmarks and deletion timestamps are stored in a separate file of your verified private repository. No credentials are copied to that file.</p><p id="syncStatus">'+esc(syncMessage)+'</p><div class="actions"><button id="toggleSync">'+(isEnabled()?'Disable sync':'Enable sync')+'</button><button id="syncNow" '+(!isEnabled()?'disabled':'')+'>Sync now</button><a href="../../">Manage tracker connection</a></div></section>'}
function statusSync(msg){syncMessage=msg;const el=document.querySelector('#syncStatus');if(el)el.textContent=msg}
function recordChange(id,item){records[id]={at:new Date().toISOString(),item:item||null};try{localStorage.setItem(SYNC_STATE,JSON.stringify(records))}catch{}if(isEnabled()){clearTimeout(syncTimer);syncTimer=setTimeout(syncBookmarks,1200)}}
function syncConfig(){try{const c=JSON.parse(localStorage.getItem('aj-study-github')||'null');return c&&/^[\w.-]+\/[\w.-]+$/.test(c.repo)&&typeof c.token==='string'?c:null}catch{return null}}
const validId=id=>/^[\w-]{1,80}$/.test(id)&&!['__proto__','constructor','prototype'].includes(id);
const validRecord=r=>r&&typeof r.at==='string'&&Number.isFinite(Date.parse(r.at))&&(r.item===null||(r.item&&typeof r.item==='object'&&typeof r.item.url==='string'&&safe(r.item.url)!=='#'&&(r.item.title||r.item.customer)));
function reconcile(remote){
 for(const [id,r] of Object.entries(remote||{})){if(!validId(id)||!validRecord(r))continue;const old=records[id];if(!old||r.at>old.at||(r.at===old.at&&r.item===null))records[id]=r}
 const result={};for(const [id,r] of Object.entries(records))if(validId(id)&&validRecord(r)&&r.item)result[id]=r.item;
 saved=result;localStorage.setItem('aj-intelligence-library-v1',JSON.stringify(saved));localStorage.setItem(SYNC_STATE,JSON.stringify(records));
}
async function syncBookmarks(){
 if(!isEnabled())return;if(syncBusy){syncPending=true;return;}
 const c=syncConfig();if(!c){statusSync('Connect the private data repository under the existing tracker’s Backup & sync first.');return}
 syncBusy=true;statusSync('Syncing…');
 try{
  const base='https://api.github.com/repos/'+c.repo;const headers={Authorization:'Bearer '+c.token,Accept:'application/vnd.github+json'};
  const req=(p,opts={})=>fetch(base+p,{cache:'no-store',...opts,headers:{...headers,...opts.headers}});
  const verify=await req('');if(!verify.ok||!(await verify.json()).private)throw Error('A verified private repository is required.');
  // Migrate local bookmarks only once, retaining deletion records.
  for(const [id,item] of Object.entries(saved))if(validId(id)&&!records[id])records[id]={at:'1970-01-01T00:00:00.000Z',item};
  for(let attempt=0;attempt<3;attempt++){
   const r=await req('/contents/'+SYNC_PATH);let before=null,remote={};
   if(r.ok){before=await r.json();remote=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(before.content),x=>x.charCodeAt(0))));}
   else if(r.status!==404)throw Error('Private bookmark file could not be read.');
   if(before&&(remote.version!==1||!remote.records||Array.isArray(remote.records)||typeof remote.records!=='object'))throw Error('Unrecognized remote bookmark format; no write performed.');
   reconcile(remote.records||{});
   if(before&&JSON.stringify(remote.records)===JSON.stringify(records)){statusSync('Bookmarks synced.');break}
   const bytes=new TextEncoder().encode(JSON.stringify({version:1,records}));let binary='';for(const b of bytes)binary+=String.fromCharCode(b);
   const body={message:'Sync intelligence bookmarks',content:btoa(binary)};if(before)body.sha=before.sha;
   const w=await req('/contents/'+SYNC_PATH,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
   if(w.ok){statusSync('Bookmarks synced.');break}
   if(![409,422].includes(w.status)||attempt===2)throw Error('Sync conflict or write permission unavailable. Local data retained.');
  }
 }catch(e){statusSync('Sync unavailable: '+e.message)}finally{syncBusy=false;if(view==='My Library')render();if(syncPending){syncPending=false;setTimeout(syncBookmarks,250)}}
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='toggleSync'){if(isEnabled()){localStorage.removeItem(SYNC_PREF);statusSync('Sync disabled; local bookmarks retained.');render()}else{if(!syncConfig()){statusSync('Connect the existing tracker first.');return}localStorage.setItem(SYNC_PREF,'yes');render();syncBookmarks()}}else if(b.id==='syncNow')syncBookmarks()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&isEnabled())syncBookmarks()});
