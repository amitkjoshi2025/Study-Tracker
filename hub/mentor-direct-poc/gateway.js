'use strict';
// The fixed user-owned Worker is the only inference destination. The secret is never persisted.
const MentorGateway = (() => {
 const BASE='https://aj-study-mentor.amitkjoshi2025.workers.dev';
 const errorMessage = (status) => ({
  401:'Incorrect or expired Mentor secret. Use the MENTOR_SECRET configured in your Worker.',
  403:'Worker rejected the request. Check its allowed origin and free-plan model.',
  413:'Request too large. Shorten the excerpt or question.',
  429:'Rate limit or free quota reached. No paid fallback will be used.',
  503:'The Worker is unavailable, unconfigured, or its free quota is exhausted. No paid fallback will be used.'
 }[status] || 'AI request failed (HTTP '+status+'). No fallback was called.');
 function validateSecret(s){return typeof s==='string'&&s.length>=16&&s.length<=512&&!/[\r\n]/.test(s)}
 async function request(secret,path,payload,fetcher=fetch){
  if(!validateSecret(secret))throw Error('Enter the private Mentor secret (at least 16 characters).');
  let r;try{r=await fetcher(BASE+path,{method:payload?'POST':'GET',headers:{Authorization:'Bearer '+secret,...(payload?{'Content-Type':'application/json'}:{})},credentials:'omit',cache:'no-store',redirect:'error',...(payload?{body:JSON.stringify(payload)}:{}),signal:AbortSignal.timeout(65000)})}
  catch{throw Error('Connection failed, timed out or was blocked by the browser. No paid fallback will be used.')}
  if(!r.ok){const e=Error(errorMessage(r.status));e.status=r.status;throw e}
  const data=await r.json();if(path==='/health'&&!data.ready)throw Error('Worker did not report readiness.');if(path==='/chat'&&(typeof data.answer!=='string'||!data.answer.trim()))throw Error('Worker returned no answer.');return data;
 }
 function payload(q,{context='',evidence='',history=''}={}){
  if(!q.trim()||q.length>3000)throw Error('Question must contain 1–3000 characters (existing gateway limit).');
  if(context.length>4000)throw Error('Selected excerpt exceeds the gateway’s 4000-character limit. Shorten it before sending.');
  if(evidence.length>6000)throw Error('Portal evidence exceeds the gateway’s 6000-character limit. Select a shorter excerpt.');
  return {question:q,context,evidence,history:history.slice(-2500),specialty:'Automatic / context-aware'};
 }
 return {request,payload,validateSecret};
})();
if(typeof module!=='undefined')module.exports=MentorGateway;
