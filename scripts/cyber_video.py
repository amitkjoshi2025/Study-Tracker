"""Daily anchor-style, evidence-linked security briefing, with readable cards and timed captions."""
import json, re, subprocess, tempfile, shutil
from pathlib import Path
from PIL import Image, ImageDraw
from video import ROOT, OUT, font, wrap, speak, plain
from narration import profile_info, AUDIO_FILTER, voice_info, reset_voice_usage, speak_dialogue
from story import transcript, caption_segments
from focus_video import cue

def clip(s,n=350):
    s=str(s or '')
    return s if len(s)<=n else s[:n].rsplit(' ',1)[0]+'…'
def visual(path,title,points,foot,number,total):
    im=Image.new('RGB',(1280,720),'#0e2031');d=ImageDraw.Draw(im)
    d.rectangle((0,0,1280,92),fill='#17394c')
    d.text((58,29),'AJ  /  CYBER INTELLIGENCE',font=font(27,True),fill='#e5f3f7')
    d.text((1150,29),f'{number}/{total}',font=font(26),fill='#99e5d3')
    d.rectangle((58,105,1222,112),fill='#365363')
    d.rectangle((58,105,58+int(1164*number/total),112),fill='#51d5b3')
    y=145
    for line in wrap(d,plain(title),font(40,True),1160)[:3]:
        d.text((60,y),line,font=font(40,True),fill='white');y+=49
    y+=13
    for label,body in points:
        d.text((60,y),label,font=font(23,True),fill='#83e1c8');y+=30
        lines=wrap(d,plain(body),font(26),1140)
        available=max(0,(630-y)//34)
        for line in lines[:available]:
            d.text((62,y),line,font=font(26),fill='#d9e6ee');y+=34
        y+=13
    d.text((60,670),clip(plain(foot),75),font=font(20),fill='#9ab4c6')
    im.save(path)
def build(data):
    reset_voice_usage()
    c=data['cyber']; rows=[]
    rows.append(('Security briefing | '+data['date'],[('Today’s agenda','Known exploited vulnerabilities, selected headlines and the customer conversation.')], 'Daily source collection', 'Welcome to your cybersecurity briefing. I am your virtual security analyst. Today we will separate confirmed exploitation from potential impact, walk through the security control failures and close with customer discovery questions.'))
    for i,v in enumerate(c['vulnerabilities'][:5],1):
        title=v['cve']+' • '+v['class']
        product=v['title'].split(', ',1)[-1]
        pts=[('Watchlist',clip(product,145)),('Mechanism',clip(v['mechanism'],200)),('Defensive action',clip(v['defence'],205))]
        intro=['First, let’s look at','Next on the watchlist,','Our third item is','Moving on to','The final vulnerability in this edition is'][i-1]
        narrative=f"{intro} {v['cve']}. CISA lists it as known exploited. The affected product is described in the linked CVE record as {product}. In general, {v['mechanism']} What should a security team do? {v['defence']} Confirm the asset owner and vendor guidance before claiming exposure."
        rows.append((title,pts,'CISA KEV addition '+v['date']+' · CVE link on dashboard',narrative))
    for i,x in enumerate(c['news'][:2]):
        rows.append(('News watch | '+clip(x['title'],130),[('Reported by',x['source']+' · '+x['date']),('Key question','What is confirmed, which service is affected, and what remains unknown?')], 'Original source in cybersecurity news',f"Now for {'our first' if i==0 else 'another'} news item. {x['source']} reports: {x['title']}. Read the linked article for the verified details. In the customer conversation, ask which business service is exposed, what evidence exists, and who owns incident response. Do not assume the attack method from a headline."))
    rows.append(('What to concentrate on', [('Small / regional','Inventory, backups, patch ownership and managed support.'),('Mid-market','Vulnerability SLAs, network visibility and SOC integration.'),('Enterprise / global','Governance, service criticality, evidence, change windows and recovery.')], 'Defensive discovery · customer validation required', 'Here is your takeaway. For a small customer, start with inventory and patch ownership. For a mid-market customer, ask about patch service levels, network visibility and security operations. For global enterprises, connect security priorities to critical business services, change governance, evidence and recovery. A strong presales discussion connects risk to a measurable outcome.'))
    OUT.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as folder:
        tmp=Path(folder); parts=[]; chapters=[]; captions=['WEBVTT','']; total=0
        # Sentence-sized captions avoid one long cue per chapter; time aligned to actual speech files.
        for n,(title,points,foot,narration) in enumerate(rows):
            png=tmp/f'{n:02}.png';visual(png,title,points,foot,n+1,len(rows))
            wav=tmp/f'{n:02}.wav'
            seconds,turns=speak_dialogue('cyber',title,narration,n,n==len(rows)-1,wav)
            chapters.append(dict(at=round(total),title=title,transcript=transcript(turns)))
            parts.append((png,wav,seconds))
            cursor=total
            for role,sentence,secs in caption_segments(turns):
                captions.extend([str(len(captions)//4+1),cue(cursor)+' --> '+cue(cursor+secs),role+': '+sentence,''])
                cursor+=secs
            total+=seconds
        (tmp/'v.txt').write_text(''.join(f"file '{p}'\nduration {s:.3f}\n" for p,_,s in parts)+f"file '{parts[-1][0]}'\n")
        (tmp/'a.txt').write_text(''.join(f"file '{w}'\n" for _,w,_ in parts))
        output=tmp/'cyber.mp4'
        subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',str(tmp/'v.txt'),'-f','concat','-safe','0','-i',str(tmp/'a.txt'),'-vf','fps=5,format=yuv420p','-c:v','libx264','-tune','stillimage','-crf','30','-af',AUDIO_FILTER,'-ar','44100','-c:a','aac','-ac','1','-b:a','64k','-t',f'{total:.2f}','-movflags','+faststart',str(output)],check=True)
        shutil.copyfile(output,OUT/'cyber.mp4');(OUT/'cyber.vtt').write_text('\n'.join(captions))
        (OUT/'cyber.json').write_text(json.dumps(dict(made=data['date'],seconds=round(total),voice=voice_info(),**profile_info(),chapters=chapters),ensure_ascii=False))
    print('Daily cyber briefing:',round(total),'seconds')
if __name__=='__main__':
    build(json.loads((ROOT/'latest/data/daily.json').read_text()))
    # This entry point already runs every day in production and smoke workflows.
    from page_video import main as page_briefings
    page_briefings()

