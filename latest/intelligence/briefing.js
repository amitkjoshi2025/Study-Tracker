'use strict';
(async function(){
  const section=document.querySelector('[data-briefing]');
  if(!section)return;
  const slug=section.dataset.briefing;
  if(!['market-brief','presales-brief','oem-brief'].includes(slug))return;
  const base='../video/'+slug;
  const status=section.querySelector('[role=status]');
  const el=(name,text,cls)=>{const n=document.createElement(name);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
  try{
    const response=await fetch(base+'.json',{cache:'no-store'});
    if(!response.ok)throw Error('not published');
    const data=await response.json();
    if(!data.made||!Array.isArray(data.chapters)||!data.chapters.length)throw Error('invalid metadata');
    const version='?edition='+encodeURIComponent(data.made+"-"+(data.narration_profile||"v2"));
    status.textContent='Video edition: '+data.made+' · Source collection/review: '+data.reviewed+' · '+Math.floor(data.seconds/60)+'m '+data.seconds%60+'s · '+data.voice;
    const grid=el('div',null,'briefing-grid');
    const video=el('video');
    video.controls=true;video.playsInline=true;video.preload='metadata';
    video.src=base+'.mp4'+version;
    video.setAttribute('aria-label','Narrated executive briefing');
    const track=el('track');track.kind='captions';track.srclang='en';track.label='English captions';track.src=base+'.vtt'+version;video.append(track);
    video.addEventListener('error',()=>{status.textContent='The video file is not ready. Read the chapter transcript and original sources below.';});
    const chapters=el('div',null,'briefing-chapters');chapters.append(el('h3','Chapters and key evidence'));
    for(const c of data.chapters){
      const details=el('details');const mins=Math.floor(c.at/60),secs=Math.floor(c.at%60);
      details.append(el('summary',mins+':'+String(secs).padStart(2,'0')+' · '+c.title));
      const btn=el('button','Jump to chapter');btn.type='button';
      btn.addEventListener('click',()=>{video.currentTime=c.at;video.play().catch(()=>{});});
      details.append(btn,el('p',c.source,'briefing-source'),el('p',c.transcript));
      const links=el('div',null,'briefing-links');
      for(const l of c.links||[]){if(!l.url.startsWith('https://'))continue;const a=el('a',l.label);a.href=l.url;a.target='_blank';a.rel='noopener noreferrer';links.append(a);}
      details.append(links);chapters.append(details);
    }
    grid.append(video,chapters);section.append(grid);
    const download=el('a','Download MP4');download.href=base+'.mp4'+version;download.download=slug+'.mp4';
    section.append(download);
  }catch(error){status.textContent='The first narrated edition has not been published yet. The intelligence content below remains available.';}
})();
