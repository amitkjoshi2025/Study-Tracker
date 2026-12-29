"""Offline, shared speech engine. Never calls a hosted TTS API."""
import array
import os
from pathlib import Path
import re
import subprocess
import sys
import unicodedata
import tempfile
import wave
from pronunciation import normalize as technical_normalize, CURATED_TERMS, LEARNED_TERMS

# Every clip uses a common PCM format so FFmpeg concat cannot mix sample rates.
RATE = 22050
AUDIO_FILTER = 'highpass=f=65,loudnorm=I=-16:TP=-1.5:LRA=11'
VOICE = os.environ.get('PIPER_VOICE', '')
BACKUP = os.environ.get('PIPER_VOICE_BACKUP', '')
_engine = None
_failed = set()
_used = set()
KOKORO_MODEL = os.environ.get('KOKORO_MODEL', '')
KOKORO_VOICES = os.environ.get('KOKORO_VOICES', '')
# User-selected priority; the first mode uses the same pair as the approved demo.
KOKORO_ORDER = ('two-host-dialogue', 'af_heart', 'am_fenrir', 'bm_george', 'am_michael')
HOST_PAIR = {'Host':'af_heart', 'Expert':'am_fenrir'}
_kokoro = None
_kokoro_index = 0
_kokoro_unavailable = False


TERMS = {
    'SD-WAN':'S D WAN', 'SD-LAN':'S D LAN', 'SD-WLAN':'S D W LAN',
    'SASE':'sassy', 'SSE':'S S E', 'SIEM':'seem', 'SOAR':'soar', 'SOC':'S O C',
    'OEM':'O E M', 'RFx':'R F X', 'RFX':'R F X', 'RFP':'R F P', 'RFI':'R F I',
    'RFQ':'R F Q', 'RFC':'R F C', 'BFSI':'B F S I', 'BGP':'B G P',
    'DDoS':'D D O S', 'CVE':'C V E', 'CVSS':'C V S S', 'CISA':'sissa', 'KEV':'K E V',
    'PoC':'proof of concept', 'POC':'proof of concept', 'TCO':'total cost of ownership',
    'ROI':'R O I', 'SLA':'S L A', 'RTO':'R T O', 'RPO':'R P O', 'DRAM':'D RAM',
    'WLAN':'W LAN', 'IPsec':'I P sec', 'IPv4':'I P version four', 'IPv6':'I P version six',
    'AI':'A I', 'ML':'M L', 'GCP':'G C P', 'AWS':'A W S', 'HA':'H A',
    'EDR':'E D R', 'XDR':'X D R', 'MDR':'M D R', 'NDR':'N D R', 'ZTNA':'Z T N A',
    'HTTP':'H T T P', 'HTTPS':'H T T P S', 'QUIC':'quick', 'Meraki':'meh rah kee',
    'BGP-LS':'B G P L S', 'OSPF':'O S P F', 'IS-IS':'I S I S', 'VXLAN':'V X LAN',
    'EVPN':'E V P N', 'MPLS':'M P L S', 'VRF':'V R F', 'VLAN':'V LAN',
    'DNS':'D N S', 'DNSSEC':'D N S sec', 'DHCP':'D H C P', 'TCP':'T C P',
    'UDP':'U D P', 'TLS':'T L S', 'SSL':'S S L', 'VPN':'V P N', 'API':'A P I',
    'WAF':'W A F', 'CASB':'cas bee', 'DLP':'D L P', 'IAM':'I A M', 'MFA':'M F A',
    'SSO':'S S O', 'OT':'O T', 'IoT':'I O T', 'ICS':'I C S', 'SCADA':'skay duh',
    'LLDP':'L L D P', 'SNMP':'S N M P', 'TACACS+':'tack axe plus', 'NAC':'N A C',
    'CNCF':'C N C F', 'IETF':'I E T F', 'APNIC':'A P NIC', 'NIST':'nist',
    'ISO':'I S O', 'PCI DSS':'P C I D S S', 'HIPAA':'hip uh', 'GDPR':'G D P R',
    'VMware':'V M ware', 'vSphere':'V sphere', 'NSX':'N S X', 'FortiGate':'Forti gate',
    'Palo Alto':'Palo Alto', 'Wi-Fi':'why fie', '5G':'five G', '4G':'four G',
    'SMB':'S M B', 'SME':'S M E', 'B2B':'B to B', 'SaaS':'sass', 'IaaS':'eye ass',
    'PaaS':'pass', 'SAML':'sam el', 'OAuth':'O auth', 'CSPM':'C S P M', 'CNAPP':'C N app',
    'Gbps':'gigabits per second', 'Mbps':'megabits per second', 'Tbps':'terabits per second',
    'GB':'gigabytes', 'TB':'terabytes', 'ms':'milliseconds',
}
_PATTERN = re.compile(r'(?<![\w])(?:'+'|'.join(re.escape(t) for t in sorted(TERMS,key=len,reverse=True))+r')(?![\w])')
_DIGITS = dict(zip('0123456789','zero one two three four five six seven eight nine'.split()))

def digits(s):
    return ' '.join(_DIGITS[c] for c in s)

def speakable(text):
    """Transform speech only, preserving original written captions and source facts."""
    t = unicodedata.normalize('NFKC', str(text))
    t = re.sub(r'https?://[^\s]+', '', t)
    t = re.sub(r'[\U0001F000-\U0001FAFF\u2600-\u27BF\ufe0f]', ' ', t)
    t = t.translate(str.maketrans({'’':"'",'‘':"'",'“':'"','”':'"','…':'.','–':'-','—':', ','₹':' Indian rupees ','&':' and ','•':', '}))
    # Expand individual vulnerability identifiers without altering dates or identifiers in captions.
    t = re.sub(r'\bCVE-(\d{4})-(\d{4,})\b',lambda m:'C V E '+digits(m[1])+', '+digits(m[2]),t,flags=re.I)
    t = re.sub(r'\b802\.1[Xx]\b','eight oh two dot one X',t)
    t = re.sub(r'\b802\.11([a-z]+)?\b',lambda m:'eight oh two dot eleven'+(' '+ ' '.join(m[1].upper()) if m[1] else ''),t,flags=re.I)
    t = re.sub(r'(?<=\d)(?=(?:Gbps|Mbps|Tbps|GB|TB|ms)\b)', ' ', t)
    t = re.sub(r'\b(HTTP|TLS)\s*/?\s*(\d+(?:\.\d+)?)\b',lambda m:m[1]+' version '+m[2],t)
    t = technical_normalize(t)
    t = _PATTERN.sub(lambda m:TERMS[m[0]],t)
    t = re.sub(r'(?<=\d)\s*%', ' percent',t)
    # Speak protocol prefixes and model/version identifiers clearly. Do not change
    # numeric identifiers in written captions.
    t = re.sub(r'(?<![\w.])(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:/(\d{1,2}))?(?![\w.])',
        lambda m:' dot '.join(m.group(i) for i in range(1,5))+(' slash '+m[5] if m[5] else ''),t)

    t = t.replace('/', ' slash ')
    t = re.sub(r'\s+', ' ', t).strip()
    return t

def reset_voice_usage():
    _used.clear()
    _pronunciation_engines.clear()

PROFILE='kokoro-consultant-v4-fenrir'

def voice_info():
    return ' + '.join(sorted(_used)) if _used else 'No narration generated'

def profile_info():
    return {'narration_profile':PROFILE,'pronunciation_engine':', '.join(sorted(_pronunciation_engines)) or 'Offline text normalization','preferred_hosts':HOST_PAIR,'curated_speech_forms':len(CURATED_TERMS),'learned_initialisms':len(LEARNED_TERMS)}

def _load_model(path):
    try:
        from piper_tts import PiperVoice, SynthesisConfig
    except ImportError:
        from piper import PiperVoice, SynthesisConfig
    return PiperVoice.load(path), SynthesisConfig(length_scale=1.05, noise_scale=0.55, noise_w_scale=0.45)

def _validate(path):
    with wave.open(str(path),'rb') as w:
        if (w.getnchannels(),w.getsampwidth(),w.getframerate()) != (1,2,RATE) or w.getnframes()<RATE//20:
            raise ValueError('Unexpected or empty PCM clip')
        samples=array.array('h', w.readframes(w.getnframes()))
        if sys.byteorder != 'little': samples.byteswap()
        if not samples or max(abs(min(samples)),abs(max(samples))) < 32:
            raise ValueError('Silent clip')
        return len(samples) / RATE

def _standardize(raw, path, text):
    with wave.open(str(raw),'rb') as w:
        fmt=(w.getnchannels(),w.getsampwidth(),w.getframerate())
    if fmt != (1,2,RATE):
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(raw),'-ac','1','-ar',str(RATE),'-c:a','pcm_s16le',str(path)],check=True,timeout=90)
    else:
        os.replace(raw,path)
    _validate(path)
    # Short rhetorical rests are included in the actual caption and slide timing.
    pause=.30 if text.endswith('?') else .18 if text.endswith(('.', '!')) else .07
    with wave.open(str(path),'rb') as w:
        frames=w.readframes(w.getnframes())
    with wave.open(str(path),'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes(frames + b'\x00\x00'*round(RATE*pause))
    return _validate(path)

def _load_kokoro():
    from kokoro_onnx import Kokoro
    return Kokoro(KOKORO_MODEL,KOKORO_VOICES)

_g2p_cache={}
_g2p_failed=set()
_pronunciation_engines=set()

def delivery_speed(spoken,voice):
    # Expert voices read identifiers and dense material more deliberately.
    dense=len(re.findall(r'\b[A-Z](?=\s+[A-Z]\b)|\d+',spoken))
    base=.955 if voice.startswith(('af_','bf_')) else .935
    return max(.90,base-(.025 if dense>=6 else .01 if dense>=3 else 0))

def phonetic_input(spoken,lang):
    # Misaki is designed for Kokoro. The original ONNX tokenizer remains
    # available if optional phonetic processing is unavailable.
    if lang in _g2p_failed:return None
    try:
        if lang not in _g2p_cache:
            from misaki import en, espeak
            british=lang=='en-gb'
            _g2p_cache[lang]=en.G2P(trf=False,british=british,fallback=espeak.EspeakFallback(british=british))
        phonemes,_=_g2p_cache[lang](spoken)
        if not phonemes or '❓' in phonemes or '�' in phonemes:return None
        return phonemes
    except Exception as exc:
        _g2p_failed.add(lang)
        print('Misaki unavailable; using Kokoro tokenizer:',type(exc).__name__,file=sys.stderr)
        return None

def _render_kokoro(model, spoken, voice, path):
    import numpy as np
    import soundfile as sf
    lang='en-gb' if voice.startswith('b') else 'en-us'
    speed=delivery_speed(spoken,voice)
    phonemes=phonetic_input(spoken,lang)
    if phonemes:
        try:
            vocab=getattr(getattr(model,'tokenizer',None),'vocab',None)
            if vocab and any(c not in vocab and not c.isspace() for c in phonemes):
                raise ValueError('Phoneme outside model vocabulary')
            audio,sr=model.create(phonemes,voice=voice,speed=speed,lang=lang,is_phonemes=True)
            _pronunciation_engines.add('Misaki')
        except Exception as exc:
            print('Phonetic input fallback:',type(exc).__name__,file=sys.stderr)
            audio,sr=model.create(spoken,voice=voice,speed=speed,lang=lang)
            _pronunciation_engines.add('Kokoro tokenizer')
    else:
        audio,sr=model.create(spoken,voice=voice,speed=speed,lang=lang)
        _pronunciation_engines.add('Kokoro tokenizer')
    audio=np.asarray(audio,dtype=np.float32).reshape(-1)
    if sr<=0 or len(audio)<sr//20 or not np.isfinite(audio).all() or np.max(np.abs(audio))<0.001:
        raise ValueError('Invalid Kokoro audio')
    sf.write(str(path),audio,sr,subtype='PCM_16')

def _try_kokoro(spoken, path, raw, speaker):
    global _kokoro, _kokoro_index, _kokoro_unavailable
    if not (KOKORO_MODEL and KOKORO_VOICES) or _kokoro_unavailable:
        return None
    if _kokoro is None:
        try:
            _kokoro=_load_kokoro()
        except Exception as exc:
            _kokoro_unavailable=True
            print('Kokoro model unavailable; all voices share its weights:',type(exc).__name__,file=sys.stderr)
            return None
    while _kokoro_index<len(KOKORO_ORDER):
        mode=KOKORO_ORDER[_kokoro_index]
        voice=HOST_PAIR.get(speaker,'am_fenrir') if mode=='two-host-dialogue' else mode
        try:
            _render_kokoro(_kokoro, spoken, voice, raw)
            seconds=_standardize(raw,path,spoken)
            _used.add('Kokoro '+mode+(' ('+voice+')' if mode=='two-host-dialogue' else ''))
            return seconds
        except Exception as exc:
            print('Kokoro fallback:',mode,voice,type(exc).__name__,file=sys.stderr)
            raw.unlink(missing_ok=True);path.unlink(missing_ok=True)
            _kokoro_index+=1
    return None

def speak(text, path, speaker='Expert'):
    global _engine
    path=Path(path)
    spoken=speakable(text)
    if not spoken or not any(c.isalnum() for c in spoken):
        raise ValueError('Blank narration')
    raw=path.with_name(path.stem+'.raw.wav')
    candidates=[x for x in dict.fromkeys((VOICE,BACKUP)) if x]
    try:
        seconds=_try_kokoro(spoken,path,raw,speaker)
        if seconds is not None:return seconds
        for model in candidates:
            if model in _failed: continue
            try:
                if _engine is None or _engine[0]!=model:
                    voice,conf=_load_model(model); _engine=(model,voice,conf)
                _,voice,conf=_engine
                with wave.open(str(raw),'wb') as wav:
                    voice.synthesize_wav(spoken,wav,syn_config=conf)
                seconds=_standardize(raw,path,spoken)
                _used.add('Piper '+Path(model).stem)
                return seconds
            except Exception as exc:
                _failed.add(model); _engine=None
                print('Narration fallback:',Path(model).stem,type(exc).__name__,file=sys.stderr)
                raw.unlink(missing_ok=True);path.unlink(missing_ok=True)
        subprocess.run(['espeak-ng','-v','en-us','-s','150','-p','42','-a','95','-w',str(raw),spoken],check=True,timeout=120,capture_output=True)
        seconds=_standardize(raw,path,spoken)
        _used.add('eSpeak NG fallback')
        return seconds
    finally:
        raw.unlink(missing_ok=True)


def speak_dialogue(section,title,body,index,last,path):
    """Return one chapter WAV and actual duration per labelled spoken segment."""
    from story import dialogue_segments
    path=Path(path)
    segments=dialogue_segments(section,title,body,index,last)
    timed=[]
    with tempfile.TemporaryDirectory(dir=path.parent) as folder:
        folder=Path(folder)
        paths=[]
        for i,(role,text) in enumerate(segments):
            part=folder/f'{i:03}.wav'
            secs=speak(text,part,speaker=role)
            timed.append((role,text,secs));paths.append(part)
        with wave.open(str(path),'wb') as out:
            out.setnchannels(1);out.setsampwidth(2);out.setframerate(RATE)
            for part in paths:
                with wave.open(str(part),'rb') as src:
                    out.writeframes(src.readframes(src.getnframes()))
    return _validate(path),timed
