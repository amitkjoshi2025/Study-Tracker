"""Generate a short listenable sample of the selected offline dialogue voices."""
import json
from pathlib import Path
import subprocess
import tempfile
import wave
from narration import (VOICE,BACKUP,KOKORO_MODEL,KOKORO_VOICES,RATE,AUDIO_FILTER,
                       speak,voice_info,reset_voice_usage)

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'latest/video'
DIALOGUE=[
    ('Host','Imagine a CIO says, we need SD-WAN across all our factories. What would you ask first?'),
    ('Expert','I would start with the business problem. Are outages affecting production? Which applications are critical? The technology decision comes later.'),
    ('Host','And how would you explain the value to a CFO?'),
    ('Expert','Show the cost of downtime, compare the architecture options, and agree on measurable proof of concept outcomes. That turns a technical proposal into business advice.'),
]
PROFILE='kokoro-dialogue-v2'

def main():
    OUT.mkdir(parents=True,exist_ok=True)
    out=OUT/'narration-preview.mp3';meta=OUT/'narration-preview.json'
    expected=('Kokoro two-host-dialogue (af_heart) + Kokoro two-host-dialogue (am_michael)' if KOKORO_MODEL and KOKORO_VOICES
              else 'Piper '+Path(VOICE or BACKUP).stem if VOICE or BACKUP else 'eSpeak NG fallback')
    if out.exists() and meta.exists():
        try:
            prev=json.loads(meta.read_text())
            if prev.get('profile')==PROFILE and prev.get('voice')==expected:
                print('Existing dialogue preview is current:',expected);return
        except (ValueError,OSError):pass
    with tempfile.TemporaryDirectory() as d:
        d=Path(d);wav=d/'preview.wav';mp3=d/'preview.mp3'
        reset_voice_usage();seconds=0
        with wave.open(str(wav),'wb') as combined:
            combined.setnchannels(1);combined.setsampwidth(2);combined.setframerate(RATE)
            for i,(role,line) in enumerate(DIALOGUE):
                part=d/f'{i}.wav';seconds+=speak(line,part,speaker=role)
                with wave.open(str(part),'rb') as source:combined.writeframes(source.readframes(source.getnframes()))
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(wav),'-af',AUDIO_FILTER,'-ar','44100','-ac','1','-b:a','96k',str(mp3)],check=True)
        if mp3.stat().st_size<1000:raise RuntimeError('Preview MP3 empty')
        out.write_bytes(mp3.read_bytes())
        meta.write_text(json.dumps({'profile':PROFILE,'voice':voice_info(),'seconds':round(seconds,2),
            'transcript':'\n'.join(role+': '+line for role,line in DIALOGUE),
            'source':'https://huggingface.co/hexgrad/Kokoro-82M'},indent=2))
        print('Offline dialogue preview:',voice_info(),round(seconds,2),'seconds')
if __name__=='__main__':main()
