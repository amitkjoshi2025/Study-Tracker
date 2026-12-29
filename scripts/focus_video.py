"""Weekly narrated, captioned presales briefing. Uses existing slideshow/TTS tools."""
import datetime as dt
import json
import subprocess
import tempfile
from pathlib import Path
from video import ROOT, OUT, slide, speak
from narration import profile_info, AUDIO_FILTER, voice_info, reset_voice_usage, speak_dialogue
from story import transcript, caption_segments
def cue(s):
    ms=round(s*1000)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02}.{ms%1000:03}'
def main():
    reset_voice_usage()
    brief=json.loads((ROOT/'latest/data/focus.json').read_text())
    cat=json.loads((ROOT/'latest/intelligence/catalog.json').read_text())
    if not brief['focus']: raise RuntimeError('No current focus material')
    rows=[('Weekly focus','Architecture and presales intelligence. Start with what the customer needs, rather than choosing a product.', 'Collection: '+brief['updated'][:10])]
    rows += [(f['title'], f['focus']+' '+f['exercise'], f['source']+' · '+f['date']) for f in brief['focus']]
    for m in brief.get('market_signals',[]):
        rows.append(('Market signal: '+m['title'],m['note']+' Suggested focus: '+m['focus'],m['date']+' · source linked in Market Radar'))
    for c in [next((x for x in cat['cases'] if x['id']==k),None) for k in ('luana','drata','voith')]:
        if c:rows.append((c['customer']+' | '+c['vertical'],c['scale']+'. '+c['pain']+' '+c['outcome']+' '+c['presales'],'Vendor study: '+c['publisher']))
    for s in cat['statistics'][::3]:
        rows.append((s['label']+' — '+str(s['value'])+s['unit'],s['context']+'. '+s['focus'],s['source']))
    rows.append(('What to concentrate on','Practice discovery. Quantify the pain, confirm the baseline, propose two architecture options, and define the proof of concept success criteria. Prepare a business value statement for sales and an evidence based industry message for marketing.','Suggested learning priorities'))
    OUT.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as folder:
        tmp=Path(folder); parts=[]; chapters=[]; captions=['WEBVTT','']; total=0
        for no,(title,body,foot) in enumerate(rows):
            png,wav=tmp/f'{no:02}.png',tmp/f'{no:02}.wav'
            slide(png,'ent',title,body,foot,str(no+1))
            narration=title+'. '+body
            secs,turns=speak_dialogue('focus',title,narration,no,no==len(rows)-1,wav)
            chapters.append({'at':round(total),'title':title,'transcript':transcript(turns)})
            cursor=total
            for role,sentence,duration in caption_segments(turns):
                captions.extend([str(len(captions)//4+1),cue(cursor)+' --> '+cue(cursor+duration),role+': '+sentence,''])
                cursor+=duration
            parts.append((png,wav,secs));total+=secs
        (tmp/'v.txt').write_text(''.join(f"file '{p}'\nduration {s:.3f}\n" for p,_,s in parts)+f"file '{parts[-1][0]}'\n")
        (tmp/'a.txt').write_text(''.join(f"file '{w}'\n" for _,w,_ in parts))
        output=tmp/'focus.mp4'
        subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',str(tmp/'v.txt'),'-f','concat','-safe','0','-i',str(tmp/'a.txt'),'-vf','fps=5,format=yuv420p','-c:v','libx264','-tune','stillimage','-crf','30','-af',AUDIO_FILTER,'-ar','44100','-c:a','aac','-ac','1','-b:a','64k','-t',f'{total:.2f}','-movflags','+faststart',str(output)],check=True)
        (OUT/'focus.vtt').write_text('\n'.join(captions))
        import shutil
        shutil.copyfile(output,OUT/'focus.mp4')
        (OUT/'focus.json').write_text(json.dumps(dict(made=brief['updated'][:10],seconds=round(total),voice=voice_info(),**profile_info(),chapters=chapters),ensure_ascii=False))
    print('Focus briefing generated:',round(total),'seconds')
if __name__=='__main__':main()
