"""Generate a short publicly playable sample of the installed offline voice."""
import json
from pathlib import Path
import subprocess
import tempfile
from narration import VOICE, BACKUP, AUDIO_FILTER, speak, voice_info, reset_voice_usage

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'latest/video'
SCRIPT=("Welcome to your Study Tracker intelligence briefing. "
        "Today, we connect customer needs with technical decisions. "
        "A regional healthcare organization needs resilient clinical systems. "
        "A global manufacturer needs secure, reliable operational technology. "
        "For pre-sales, confirm the RFP requirements, validate the SD-WAN and SASE design, "
        "and agree on measurable proof of concept criteria. "
        "For cyber intelligence, prioritize early detection, identity protection, and recovery. "
        "The key takeaway: lead with business outcomes.")
PROFILE='offline-anchor-v1'

def main():
    OUT.mkdir(parents=True,exist_ok=True)
    out=OUT/'narration-preview.mp3'
    meta=OUT/'narration-preview.json'
    expected='Piper '+Path(VOICE or BACKUP).stem if (VOICE or BACKUP) else 'eSpeak NG fallback'
    if out.exists() and meta.exists():
        try:
            prev=json.loads(meta.read_text())
            if prev.get('profile')==PROFILE and prev.get('voice')==expected:
                print('Existing narration preview is current:',expected)
                return
        except (ValueError,OSError):
            pass
    with tempfile.TemporaryDirectory() as d:
        wav=Path(d)/'preview.wav'; mp3=Path(d)/'preview.mp3'
        reset_voice_usage()
        seconds=speak(SCRIPT,wav)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(wav),'-af',AUDIO_FILTER,'-ar','44100','-ac','1','-b:a','96k',str(mp3)],check=True)
        if mp3.stat().st_size<1000:raise RuntimeError('Preview MP3 empty')
        out.write_bytes(mp3.read_bytes())
        meta.write_text(json.dumps({'profile':PROFILE,'voice':voice_info(),'seconds':round(seconds,2),'transcript':SCRIPT,
            'source':'https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/john/medium/MODEL_CARD'},indent=2))
        print('Offline narration preview:',voice_info(),round(seconds,2),'seconds')

if __name__=='__main__':main()
