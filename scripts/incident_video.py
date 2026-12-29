"""Long-form defensive briefing; sourced facts separated from teaching hypotheses.
One synthesized utterance per chapter. Captions subdivided proportionally, not word-aligned.
"""
import json,re,subprocess,tempfile,shutil
from pathlib import Path
from video import ROOT, OUT, speak, font, wrap, plain
from narration import profile_info, AUDIO_FILTER, voice_info, reset_voice_usage, speak_dialogue
from story import transcript, caption_segments
from PIL import Image, ImageDraw
from focus_video import cue

def visual(path,title,points,foot,number,total):
    im=Image.new('RGB',(1280,720),'#10283a');d=ImageDraw.Draw(im)
    d.rectangle((0,0,1280,88),fill='#173e51')
    d.text((50,27),'AJ / INCIDENT INVESTIGATION',font=font(27,True),fill='#e5f3f7')
    d.text((1150,27),f'{number}/{total}',font=font(25),fill='#91e7cf')
    d.rectangle((50,102,1230,110),fill='#355463')
    d.rectangle((50,102,50+int(1180*number/total),110),fill='#51d5b3')
    title_lines=wrap(d,plain(title),font(39,True),1170);y=134
    for line in title_lines:
        d.text((50,y),line,font=font(39,True),fill='white');y+=48
    y+=15
    for sf in range(27,17,-1):
        lines=[(label,wrap(d,plain(body),font(sf),1170)) for label,body in points]
        if y+sum(33+len(ls)*(sf+7)+13 for _,ls in lines)<=640:break
    for label,ls in lines:
        d.text((50,y),label,font=font(22,True),fill='#91e7cf');y+=33
        for line in ls:
            d.text((50,y),line,font=font(sf),fill='#d9e6ee');y+=sf+7
        y+=13
    d.text((50,675),plain(foot)[:90],font=font(18),fill='#9ab4c6')
    im.save(path)
def add(rows,title,points,foot,text):rows.append((title,points,foot,text))
def chapters(data):
    records={x['id']:x for x in data['records']}
    cases=[records[x] for x in data['daily_ids'] if x in records]
    # If the report pool is sparse, use the historic Sony lesson as an explicitly separate teaching case.
    if len(cases)<3:
        cases += [x for x in records.values() if x.get('historical')][:1]
    rows=[]
    add(rows,'Incident investigation | '+data['date'],[('Today','Reported incidents • evidence boundaries • prevention • early detection'),('Method','Separate verified impact from defensive hypotheses and revisit emerging evidence.')],'Source-linked daily investigation',f"""Welcome to your extended incident investigation. This is an analyst-led study session, not an operational threat feed. We have {len(data['daily_ids'])} current incident selections from public reports. We will walk through each slowly enough to understand business impact, controls and monitoring. Publication dates do not tell us exactly when an intrusion began. When an organization announces a breach, the first statement is often intentionally narrow because investigators are still validating evidence. A good architect distinguishes three things: confirmed impact, an unknown technical cause, and a defensive hypothesis to test in the customer's environment. We will use that format throughout. You do not need to know the attacker's exact procedure to build a useful defensive plan. You need to know which services are valuable, which control boundaries are important, which telemetry exists and how teams will respond. We will also discuss what to collect in a follow-up a week later. Keep a notebook open and record questions for a customer discovery meeting. The specific signals in this briefing are examples to validate, not confirmed indicators from the reported incidents.""")
    for number,c in enumerate(cases,1):
        d=c['defense']; name=c['organization']; flag='Historical teaching case' if c.get('historical') else c['evidence_level']; foot=f"{flag} | Original source links in incident register"; facts=c['facts']; unknown=c['unknowns']
        add(rows,f'{name} | What is known',[('Source status',flag),('Documented report',facts),('Open questions',unknown)],foot,f"""Let's turn to {name}. The classification for this case is {flag}. The sector is {c['vertical']}. Here is the information documented in the register. {facts} Now listen carefully to the distinction between a report and a technical finding. {unknown} We should not fill gaps with common attack stories just because they sound plausible. In a presales discussion, frame the impact around who depends on the affected service, whether information was exposed, how business continuity was maintained and how recovery will be validated. A follow-up should look for an updated organization statement, government advisory or a credible forensic report. Record the source date and confidence, and retain earlier information so that a later correction is visible.""")
        add(rows,f'{name} | Security boundary',[('Boundary',d['boundary']),('Defensive design',d['prevent']),('Evidence','General architecture guidance; not the actual intrusion sequence.')],foot,f"""Now let's discuss the architectural lesson for {name}. The defensive boundary to examine is {d['boundary']}. This is a study hypothesis, not an assertion that the victim lacked these safeguards. {d['prevent']} Where an outside service is involved, the relationship should have a named business owner, an inventory entry, a change approval process, and a way to remove access safely if required. The architecture diagram should identify the customer-facing service, identity provider, application dependencies, security control boundaries and recovery resources. In a proposal, include an acceptance criterion: demonstrate that normal authorized workflows continue to operate while unauthorized access is rejected and relevant events are visible. Avoid claiming that one preventive control could have guaranteed a different outcome in this case.""")
        add(rows,f'{name} | Earlier warning',[('Investigate',d['signals']),('Required telemetry',d['telemetry']),('Validation','Compare with normal activity; test coverage and triage ownership.')],foot,f"""Let's shift from prevention to detection. For this incident category, we would investigate the following defensive warning signals. {d['signals']} The telemetry we would ask the customer to collect includes {d['telemetry']} These are example signals, not confirmed indicators from {name}. Alerting works only when the relevant data arrives in time, has an accountable owner and is interpreted in its business context. A planned system change, a scheduled data export or an authorized recovery exercise may create unusual-looking events, so a single anomaly should not automatically be labelled malicious. Instead, correlate independent evidence, such as an identity event and an unexpected application operation, and have an analyst check approved change records and asset criticality. For a presales proof of concept, use approved synthetic or recorded benign test events to demonstrate that a detection reaches the correct responder. This is early detection, not a guarantee that tomorrow's attack can be predicted.""")
        add(rows,f'{name} | Response and value',[('Response',d['response']),('Discovery',d['question']),('Measure',d['kpi'])],foot,f"""The next question is what the customer can do when an incident is suspected. {d['response']} Containment should not be automatic if it could cause unanticipated disruption to a critical workflow; the responsible team should follow its approved procedure. Preserve records for the investigation, establish a communications channel that is not dependent on the affected systems, and verify the integrity of restored services rather than relying on the fact that a system simply restarted. Here is the customer discovery question I want you to practice: {d['question']} Use measurable outcomes such as {d['kpi']} For a small organization, a managed service may be a practical way to obtain monitoring and response coverage. A regional organization might need a consistent policy across locations, and a global enterprise may require common governance with regional response ownership. """)
    add(rows,'SOC workshop | Design a useful alert',[('Inputs','Identity • endpoint • network • application • cloud • recovery'),('Alert quality','Data freshness • context • analyst triage • approved escalation'),('Measure','Time to acknowledge and validate; service owner sign-off.')],'NIST CSF 2.0 incident response guidance',"""Let's finish with a practical design exercise that you can reuse for every customer. Draw the customer's critical services and list which identity, endpoint, network, application and cloud logs are available. Also include backup health and recovery administration because continuity depends on them. Now choose one high-priority business service. Describe an authorized event and a suspicious deviation in conceptual terms. Determine which approved data sources would show the deviation and what independent evidence would help an analyst distinguish it from normal operations. Record the alert's purpose, expected context, accountable responder and escalation policy. Agree on how to test the proposed detection using synthetic events in a controlled test environment. Measure whether the signal arrived, whether a responder acknowledged it and whether the responder could identify the affected asset. Ask whether alert noise can be reduced without losing important coverage. Establish retention and privacy requirements with customer stakeholders rather than collecting everything without a defined purpose. The strongest presales deliverable is an evidence-linked design that connects the proposed control to a documented business risk and a measurable proof of concept.""")
    add(rows,'Follow-up | Evidence before conclusions',[('Day 7','Recheck the organization, regulator or incident responder.'),('Days 14 / 30 / 60','Record confirmed updates and unresolved evidence.'),('Presales deliverable','Risk statement • control map • test criteria • business value.')],'Source register + NIST SP 800-61 Rev. 3',"""Before you close today's briefing, choose one of the incidents and write a short investigation record. Include the organization, sector, first public report date, the most recent source, what is documented, what is still unknown and the consequences for business continuity or information protection. Then list preventive hypotheses and early-warning opportunities separately from verified incident indicators. A week later, look for the organization's latest statement or a relevant public investigative report. Follow again at fourteen, thirty and sixty days where appropriate. A related headline about the same organization is a lead; it might concern another matter, so verify linkage before adding it as a confirmed update. Your record should preserve the date of review and original source link. If no further information is available, say so. For your own skill development, use a separate historical investigation such as Sony Pictures to study resilience and data protection without treating it as fresh news. Finally, prepare a two-minute customer-facing explanation: what happened at a high level, why the business should care, which controls are worth evaluating and how to measure success. That is how an architect translates threat intelligence into responsible customer value. Thank you for joining today's incident investigation.""")
    return rows
def build(data):
    reset_voice_usage()
    rows=chapters(data);OUT.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as folder:
        tmp=Path(folder);parts=[];total=0
        for n,(title,points,foot,text) in enumerate(rows):
            png,wav=tmp/f'{n:02}.png',tmp/f'{n:02}.wav'
            visual(png,title,points,foot,n+1,len(rows))
            secs,turns=speak_dialogue('incident',title,text,n,n==len(rows)-1,wav)
            parts.append((png,wav,secs,title,turns));total+=secs
        # Normalize only modest rate differences to 15–20 minutes; no silence or repeated filler.
        target=min(1180,max(920,total))
        speed=max(.85,min(1.25,total/target))
        duration=total/speed
        captions=['WEBVTT',''];timeline=[];cursor=0;idx=1
        for _,_,secs,title,turns in parts:
            timeline.append({'at':round(cursor),'title':title,'transcript':transcript(turns)})
            elapsed=0
            for role,sentence,segment_seconds in caption_segments(turns):
                start=cursor+elapsed/speed;elapsed+=segment_seconds
                end=cursor+elapsed/speed
                captions.extend([str(idx),cue(start)+' --> '+cue(end),role+': '+sentence,'']);idx+=1
            cursor+=secs/speed
        (tmp/'v.txt').write_text(''.join(f"file '{p}'\nduration {s/speed:.3f}\n" for p,_,s,_,_ in parts)+f"file '{parts[-1][0]}'\n")
        (tmp/'a.txt').write_text(''.join(f"file '{w}'\n" for _,w,_,_,_ in parts))
        output=tmp/'incidents.mp4'
        subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',str(tmp/'v.txt'),'-f','concat','-safe','0','-i',str(tmp/'a.txt'),'-vf','fps=3,format=yuv420p','-af',f'atempo={speed:.6f},{AUDIO_FILTER}','-c:v','libx264','-tune','stillimage','-crf','31','-ar','44100','-c:a','aac','-ac','1','-b:a','64k','-t',f'{duration:.2f}','-movflags','+faststart',str(output)],check=True)
        shutil.copyfile(output,OUT/'incidents.mp4')
        (OUT/'incidents.vtt').write_text('\n'.join(captions))
        (OUT/'incidents-transcript.txt').write_text('\n\n'.join(title+'\n'+transcript(turns) for _,_,_,title,turns in parts))
        (OUT/'incidents.json').write_text(json.dumps({'made':data['date'],'seconds':round(duration),'voice':voice_info(),**profile_info(),'chapters':timeline,'caption_timing':'Measured speech-unit boundaries; estimated internal cue timings, adjusted by playback rate'},ensure_ascii=False))
        print('Incident briefing:',round(duration),'seconds,',len(parts),'chapters')
if __name__=='__main__':build(json.loads((ROOT/'latest/data/incidents.json').read_text()))
