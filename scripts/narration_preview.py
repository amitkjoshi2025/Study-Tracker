"""Free technical consultant audition with identical three male voice readings."""
import json
from pathlib import Path
import subprocess
import tempfile
import wave
import narration as n
from story import chunks

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'latest/video'
PROFILE=n.PROFILE
# Illustrative example only, not an actual customer or claim.
DIALOGUE=[
 ('Host','Imagine we are advising a manufacturing company with fifty sites. Some applications are in the data center and others are in AWS and Azure. The CIO says the network is slow and wants SD-WAN. Where would you begin?'),
 ('Expert','I would start by understanding the business problem, not by choosing an OEM. Which applications are critical to production? Are the users experiencing delay, packet loss, or simply peaks in demand? I would establish a baseline for latency, jitter, throughput, and availability. Then I would compare application paths and existing capacity, including the cost of disruption.'),
 ('Host','So moving to a new WAN architecture may not solve everything. What would you check in the network?'),
 ('Expert','Exactly. First, inspect routing and segmentation. BGP, OSPF, and VRFs may all be relevant. Check the MTU and TCP retransmissions. Verify DNS, DHCP, and TLS version 1.3 without assuming that they are the cause. A link advertised at 10 Gbps does not, by itself, establish application performance. We should test the paths and record the results.'),
 ('Host','What if the customer is also considering a modern data center fabric?'),
 ('Expert','We could evaluate VXLAN EVPN, segment routing, and network automation. But we need to be precise about the requirement. For a storage or AI workload, RDMA and RoCE version two might be useful, subject to the actual workload, switch capabilities and congestion design. A general office environment may need something much simpler. Interoperability and failure recovery need to be demonstrated.'),
 ('Host','And security? The customer asks about SASE, SSE, ZTNA, and SIEM. How do we put them in perspective?'),
 ('Expert','Start with the trust boundaries and application access. Evaluate identity, MFA, segmentation, and the operational response to alerts. Review relevant CVE and CVSS information using their original advisories. Do not promise protection merely because a product contains a particular feature. Explain the limits, then agree on a proof of concept with clear acceptance criteria.'),
 ('Host','How would you turn this into a credible proposal for the CFO and the IT leadership team?'),
 ('Expert','Use the RFP and discovery findings to make the requirements traceable. Compare the total cost of ownership, support model, and migration effort. Document the HLD, the bill of materials, the risk register, the SLA, and the rollback plan. Define RTO and RPO with the customer rather than imposing generic targets. Put the architectural decision and its limitations on one clear page.'),
 ('Host','What should we take into our next customer meeting?'),
 ('Expert','Ask better questions before offering better answers. A senior architect needs to connect evidence, business outcomes, and technical trade offs. Start with measurable requirements. Validate the design in a controlled lab. Show the alternatives and explain why you recommend one of them. That is the difference between listing product features and providing useful technical advice.'),
]
AUDITION='The CIO asks whether SD-WAN will solve slow applications. I would not start with a product. I would first examine BGP and OSPF routing, TCP retransmissions, DNS, and the application path. Then we can compare VXLAN EVPN, SASE, and ZTNA where they fit the requirement. Demonstrate the SLA and proof of concept results, and discuss the total cost of ownership and risk with the CFO.'

def convert(wav,mp3):
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(wav),'-af',n.AUDIO_FILTER,'-ar','44100','-ac','1','-b:a','96k',str(mp3)],check=True)
    if mp3.stat().st_size<1000:raise RuntimeError('Preview MP3 empty')

def main():
    OUT.mkdir(parents=True,exist_ok=True)
    out=OUT/'narration-preview.mp3';meta=OUT/'narration-preview.json'
    if out.exists() and meta.exists():
        try:
            prev=json.loads(meta.read_text())
            if prev.get('profile')==PROFILE and len(prev.get('auditions',[]))==3 and all((OUT/a['file']).exists() for a in prev['auditions']):
                print('Existing V4 preview and auditions are current');return
        except (ValueError,OSError,KeyError):pass
    with tempfile.TemporaryDirectory() as d:
        d=Path(d);wav=d/'preview.wav';mp3=d/'preview.mp3'
        n.reset_voice_usage();seconds=0
        with wave.open(str(wav),'wb') as combined:
            combined.setnchannels(1);combined.setsampwidth(2);combined.setframerate(n.RATE)
            for i,(role,line) in enumerate(DIALOGUE):
                for j,unit in enumerate(chunks(line)):
                    part=d/f'{i}-{j}.wav';seconds+=n.speak(unit,part,speaker=role)
                    with wave.open(str(part),'rb') as source:combined.writeframes(source.readframes(source.getnframes()))
        convert(wav,mp3);out.write_bytes(mp3.read_bytes())
        voice=n.voice_info();details=n.profile_info()
        auditions=[]
        if n.KOKORO_MODEL and n.KOKORO_VOICES:
            try:
                model=n._kokoro or n._load_kokoro()
                for voice_id in ('am_michael','am_fenrir','bm_george'):
                    try:
                        raw=d/(voice_id+'.raw.wav');sample=d/(voice_id+'.wav');encoded=d/(voice_id+'.mp3')
                        n._render_kokoro(model,n.speakable(AUDITION),voice_id,raw)
                        secs=n._standardize(raw,sample,AUDITION);convert(sample,encoded)
                        filename='audition-'+voice_id+'.mp3'
                        (OUT/filename).write_bytes(encoded.read_bytes())
                        auditions.append({'voice':voice_id,'file':filename,'seconds':round(secs,2)})
                    except Exception as exc:print('Audition failed:',voice_id,type(exc).__name__)
            except Exception as exc:print('Audition model failed:',type(exc).__name__)
        meta.write_text(json.dumps({'profile':PROFILE,'voice':voice,'seconds':round(seconds,2),
          **details,'transcript':'\n'.join(role+': '+line for role,line in DIALOGUE),
          'audition_transcript':AUDITION,'auditions':auditions,
          'source':'https://huggingface.co/hexgrad/Kokoro-82M'},indent=2))
        print('Offline V4 dialogue preview:',voice,round(seconds,2),'seconds',len(auditions),'auditions')
if __name__=='__main__':main()
