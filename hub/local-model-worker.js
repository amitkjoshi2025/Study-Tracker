/* Only explicit opt-in sends data to this isolated worker. No browser localStorage access. */
let engine;
self.onmessage=async e=>{const {id,type,instruction,prompt}=e.data;
 try{
  if(type==='load'){
   if(!navigator.gpu)throw Error('WebGPU unavailable in this worker.');
   const {CreateMLCEngine}=await import('https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm');
   engine=await CreateMLCEngine('Llama-3.2-1B-Instruct-q4f32_1-MLC',{initProgressCallback:p=>self.postMessage({id,progress:p.text||'Downloading model…'})});
   self.postMessage({id,result:true});return;
  }
  if(type==='ask'&&engine){
   const d=await engine.chat.completions.create({messages:[{role:'system',content:instruction},{role:'user',content:prompt.slice(0,7500)}],max_tokens:400,temperature:0.3});
   self.postMessage({id,result:d.choices?.[0]?.message?.content||''});return;
  }
  throw Error('Model not loaded.');
 }catch(err){self.postMessage({id,error:String(err?.message||err).slice(0,200)})}
};
