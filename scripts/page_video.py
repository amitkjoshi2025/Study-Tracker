"""Daily executive voice-over briefings using local edition data only."""
import datetime as dt
import json
import re
import shutil
import subprocess
import tempfile
import textwrap
from pathlib import Path
from PIL import Image, ImageDraw
from video import ROOT, OUT, VOICE, font, wrap, plain, speak
from narration import AUDIO_FILTER, voice_info, reset_voice_usage
from focus_video import cue

def read(path):
    return json.loads((ROOT / path).read_text())

def short(value, limit=260):
    s = re.sub(r'\s+', ' ', str(value or '')).strip()
    return s if len(s) <= limit else s[:limit].rsplit(' ', 1)[0] + '…'

def chapter(title, source, narration, points, links=()):
    return dict(title=title, source=source, narration=narration, points=points,
                links=[{'label': label, 'url': url} for label, url in links if url and url.startswith('https://')])

def market(daily, catalog):
    rows = [chapter('Your executive intelligence briefing', 'Daily edition · '+daily['date'],
      'Welcome. Today we will connect market developments, customer needs and emerging technology to a senior solution architect conversation. Separate reported facts from discovery hypotheses, and prioritize business outcomes.',
      [('Market radar','What is changing'),('Customer cases','Evidence and discovery'),('Technology signals','What to validate')])]
    cases = {x['id']: x for x in catalog['cases']}
    for x in daily['market'][:5]:
        rows.append(chapter(short(x['title'],150), x['source']+' · '+(x.get('date') or 'date not stated'),
            f"Market radar. {x['source']} reported: {x['title']}. {short(x.get('excerpt'),210)}. Ask which business outcome is affected, who owns the budget and what measurable benefit would justify a change.",
            [('Reported headline',short(x['title'],160)),('Sales lens','Business outcome, buying trigger and budget owner')], [('Original report',x.get('url'))]))
    for x in sorted(daily['cases'], key=lambda x: not bool(cases.get(x.get('case_id'))))[:5]:
        case=cases.get(x.get('case_id'))
        if case:
            narration=f"Reviewed customer example, not necessarily new today. {case['customer']}, {case['vertical']}, {case['size']} size, {case['scope']} scope. The published pain point: {case['pain']} Requirement: {case['requirement']} The publisher describes {case['solution']} Reported outcome: {case['outcome']} Discovery: {case['presales']}"
            points=[('Customer segment',f"{case['vertical']} · {case['size']} · {case['scope']}"),('Pain and requirement',short(case['pain']+' '+case['requirement'],180)),('Presales focus',short(case['presales'],155))]
        else:
            narration=f"Research candidate, not a verified customer implementation. {x['source']} published: {x['title']}. {short(x.get('excerpt'),170)}. Review the evidence before attributing a business requirement, named customer, size or outcome."
            points=[('Evidence', 'Research candidate; customer facts not verified'),('Discovery','Check whether the paper reports a real implementation and measurable outcome')]
        rows.append(chapter(short(x['title'],145),x['source']+' · '+(x.get('date') or 'date not stated'),narration,points,[('Original case or research',x.get('url'))]))
    for x in daily['technology'][:5]:
        rows.append(chapter(short(x['title'],145),x['source']+' · '+(x.get('date') or 'date not stated'),
            f"Technology signal. {x['title']}, from {x['source']}. {short(x.get('excerpt'),200)}. Establish the maturity, interoperability, operational skills and evidence required for a proof of concept before making a customer recommendation.",
            [('Technology signal',short(x['title'],160)),('Architecture lens','Maturity, interoperability, operating model and proof of concept')],[('Original technical source',x.get('url'))]))
    rows.append(chapter('What to concentrate on', 'Illustrative discovery framework',
      'Start with business impact. For small customers, focus on limited operational capacity and predictable costs. For medium or regional customers, establish integration, repeatable support and growth requirements. For large global enterprises, quantify resilience, governance, interoperability and migration risk. Translate existing advisory consulting experience into a clear discovery question, an architectural decision and a measurable acceptance criterion.',
      [('Small','Capacity and cost'),('Medium / regional','Integration and growth'),('Enterprise / global','Resilience, governance and migration risk')]))
    return rows

def presales(d):
    rows=[chapter('Presales executive briefing','Source review · '+d['reviewed'],
      'Welcome to presales intelligence. We will turn market research, actual procurement documents and technical standards into customer discovery, solution qualification and executive communication. A source review date is not a daily procurement update. Always confirm the current status and amendments at the original portal.',
      [('Market','Demand and buying triggers'),('RFx','Compliance and bid qualification'),('Standards','Technical acceptance')])]
    for x in [x for x in d['market'] if not x.get('archive')][:3]:
        rows.append(chapter(short(x['title'],140),x['issuer']+' · '+(x.get('published') or 'date not stated'),
          f"{x['issuer']} reports: {x['summary']} Customer pain: {x.get('pain','Not stated')}. Presales: {x['presales']} Sales: {x['sales']} Marketing: {x['marketing']}",
          [('Customer pain',short(x.get('pain'),145)),('Presales',short(x['presales'],160)),('Sales and marketing',short(x['sales']+' '+x['marketing'],170))],[('Original research',x.get('source'))]))
    for x in [x for x in d['rfx'] if not x.get('archive')][:5]:
        rows.append(chapter(short(x['title'],145),x['issuer']+' · '+x.get('published','Date not stated'),
          f"Procurement example. {x['issuer']}, {x['type']}, vertical {x.get('vertical','Unknown')}, customer size {x.get('size','Unknown')}. Evidence status: {x['confidence']}. {x['summary']} Presales approach: {x['presales']} Sales qualification: {x['sales']} Status at source review: {x.get('status','Not established')}. Verify the deadline in the official portal before acting.",
          [('Segment and evidence',short(f"{x.get('vertical')} · {x.get('size')} · {x['confidence']}",150)),('Requirement',short(x['summary'],165)),('Presales / bid decision',short(x['presales']+' '+x['sales'],170))],[('Official listing',x.get('source')),('Original document',x.get('document'))]))
    for x in [x for x in d['standards'] if not x.get('archive')][:3]:
        rows.append(chapter(short(x['title'],145),x['issuer']+' · '+(x.get('published') or 'date not stated'),
          f"Standards watch. RFC {x['id']}. {x['title']}. {x['summary']} In a technical proposal, {x['presales']} Verify actual product support; a published standard does not prove implementation compatibility.",
          [('Specification',short(x['summary'],160)),('Customer acceptance',short(x['presales'],175))],[('RFC specification',x.get('source'))]))
    rows.append(chapter('Senior presales takeaway','Illustrative interview guidance',
        'Lead with discovery, not a product pitch. Document business outcomes, mandatory requirements, assumptions, commercial exclusions and risk owners. Build a traceable compliance matrix. Recommend measurable proof of concept criteria and a realistic transition plan. In an interview, explain how you would make the decision, not merely which technology you would select.',
        [('Discovery','Business outcomes and decision makers'),('Proposal','Compliance, assumptions and commercial risks'),('Interview','Tradeoffs and measurable acceptance criteria')]))
    return rows

def oem(d, day):
    products=d['products']; offset=dt.date.fromisoformat(day).toordinal()*5 % max(1,len(products))
    selected=(products[offset:]+products[:offset])[:5]
    rows=[chapter('OEM product intelligence','Source review · '+d['reviewed'],
      'Welcome to the OEM briefing. We will compare product capabilities, documented restrictions and commercial implications. This is a rotating review of the existing source library, not five new product announcements. A restriction belongs to the cited release or feature. A vendor case is not an independent benchmark.',
      [('Capabilities','Business value'),('Limitations','Release-specific evidence'),('Commercial','Licensing and proof of concept')])]
    for p in selected:
        limits=p.get('limitations',[]); l=limits[0] if limits else {}
        c=next(iter(p.get('cases',[])),{})
        rows.append(chapter(p['vendor']+' '+p['product'],p['vendor']+' · reviewed '+p.get('reviewed',d['reviewed']),
           f"{p['vendor']} {p['product']}. {p['documented']} Advantage: {p['advantages']} Documented limitation for {l.get('version','unspecified version')}: {l.get('detail','No sourced limitation in this item')}. Implementation tradeoff: {p['tradeoffs']} Commercial considerations: {p['commercial']} Customer fit: {p['fit']} {'Published experience: '+c['detail'] if c.get('detail') else 'No reviewed customer experience in this chapter.'} Validate: {p['validate']}",
           [('Advantage',short(p['advantages'],145)),('Version-specific limitation',short(l.get('detail','Not available'),190)),('Validation',short(p['validate'],155))],
           [('Product documentation',p.get('source')),('Limitation evidence',l.get('source')),('Commercial documentation',p.get('commercialSource')),('Published experience',c.get('source'))]))
    rows.append(chapter('What to validate before recommendation','Illustrative evaluation criteria',
      'Compare equivalent products using the same business use cases. Verify throughput with required features enabled, supported topology, high availability behavior, operational integrations, release lifecycle and migration rollback. Obtain a current commercial quote and validate all licensing assumptions. A strong architect can explain where a product fits, where it does not, and what evidence would change the recommendation.',
      [('Technical','Scale, interoperability, failure behavior'),('Commercial','License scope, support, operating cost'),('Decision','Comparable proof of concept and acceptance criteria')]))
    return rows

def visual(path, label, row, n, count):
    im=Image.new('RGB',(1280,720),'#10243c'); d=ImageDraw.Draw(im)
    d.rectangle((0,0,1280,92),fill='#17435a')
    d.text((58,28),'AJ  /  '+label.upper(),font=font(28,True),fill='#eef8fa')
    d.text((1140,28),f'{n:02}/{count:02}',font=font(24),fill='#a5dfd1')
    d.rectangle((58,102,1222,108),fill='#33546a')
    d.rectangle((58,102,58+int(1164*n/count),108),fill='#5bd6bc')
    # Fit the entire set of slide points rather than silently omitting a point.
    for size in (37,34,31,28):
        title_lines=wrap(d,plain(row['title']),font(size,True),1160)
        body_size=max(19,size-13)
        point_lines=[(title,wrap(d,plain(body),font(body_size),1150)) for title,body in row['points']]
        height=len(title_lines)*(size+8)+10+sum(24+len(lines)*(body_size+6)+10 for _,lines in point_lines)
        if height<=490:break
    y=138
    for line in title_lines:
        d.text((58,y),line,font=font(size,True),fill='white');y+=size+8
    y+=10
    for title,lines in point_lines:
        d.text((58,y),title.upper(),font=font(19,True),fill='#77d8c4');y+=24
        for line in lines:
            d.text((58,y),line,font=font(body_size),fill='#e4edf4');y+=body_size+6
        y+=10
    assert y<=638, 'Slide text overflow'
    d.line((58,648,1222,648),fill='#33546a',width=2)
    d.text((58,668),short(plain(row['source']),90),font=font(20),fill='#aac2d2')
    im.save(path)

def render(slug,label,rows,day,reviewed):
    reset_voice_usage()
    OUT.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as folder:
        tmp=Path(folder); parts=[]; chapters=[]; captions=['WEBVTT','']; total=0.0
        for n,row in enumerate(rows):
            png=tmp/f'{n:02}.png';visual(png,label,row,n+1,len(rows))
            chapters.append(dict(at=round(total,2),title=row['title'],source=row['source'],links=row['links'],transcript=row['narration']))
            sentences=[]
            for sentence in re.split(r'(?<=[.!?])\s+(?=[A-Z])',row['narration']):
                # Keep caption blocks readable; break longer sentences at a clause when possible.
                while len(sentence)>150:
                    choices=[m.end() for m in re.finditer(r'[,;:]\s+',sentence[:151]) if m.end()>=65]
                    cut=choices[-1] if choices else sentence.rfind(' ',0,151)
                    if cut<1:break
                    sentences.append(sentence[:cut].strip());sentence=sentence[cut:].strip()
                if sentence:sentences.append(sentence)
            for k,sentence in enumerate(sentences):
                wav=tmp/f'{n:02}-{k:02}.wav'
                seconds=speak(sentence,wav)
                if seconds <= 0: raise RuntimeError('Blank narration')
                parts.append((png,wav,seconds))
                captions.extend([str(len(parts)),cue(total)+' --> '+cue(total+seconds),textwrap.fill(sentence,width=76,break_long_words=False,break_on_hyphens=False),''])
                total+=seconds
        (tmp/'v.txt').write_text(''.join(f"file '{p}'\nduration {s:.3f}\n" for p,_,s in parts)+f"file '{parts[-1][0]}'\n")
        (tmp/'a.txt').write_text(''.join(f"file '{w}'\n" for _,w,_ in parts))
        output=tmp/'briefing.mp4'
        subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',str(tmp/'v.txt'),'-f','concat','-safe','0','-i',str(tmp/'a.txt'),'-vf','fps=5,format=yuv420p','-c:v','libx264','-tune','stillimage','-crf','29','-af',AUDIO_FILTER,'-ar','44100','-c:a','aac','-ac','1','-b:a','64k','-t',f'{total:.2f}','-movflags','+faststart',str(output)],check=True)
        probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_type:format=duration','-of','json',str(output)]))
        assert {'audio','video'} <= {s['codec_type'] for s in probe['streams']}
        assert abs(float(probe['format']['duration'])-total)<1 and len(chapters)>2
        shutil.copyfile(output,OUT/f'{slug}.mp4')
        (OUT/f'{slug}.vtt').write_text('\n'.join(captions),encoding='utf-8')
        (OUT/f'{slug}.json').write_text(json.dumps(dict(made=day,reviewed=reviewed,seconds=round(total),voice=voice_info(),chapters=chapters),ensure_ascii=False),encoding='utf-8')
    print(label,round(total),'seconds')

def main():
    daily=read('latest/data/daily.json'); day=daily['date']
    cat=read('latest/intelligence/catalog.json'); pre=read('latest/intelligence/presales-intelligence.json'); products=read('latest/intelligence/oem.json')
    failed=[]
    for slug,label,rows,reviewed in [
        ('market-brief','Market and technology',market(daily,cat),daily['date']),
        ('presales-brief','Presales intelligence',presales(pre),pre['reviewed']),
        ('oem-brief','OEM intelligence',oem(products,day),products['reviewed'])]:
        if len(rows)<3:
            print(label,'skipped: no source items; retaining prior edition')
            continue
        try:
            render(slug,label,rows,day,reviewed)
        except Exception as exc:
            failed.append(slug)
            print(label,'failed:',exc)
    if failed:raise RuntimeError('Briefings failed: '+', '.join(failed))

if __name__=='__main__':main()
