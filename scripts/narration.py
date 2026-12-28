"""Offline, shared speech engine. Never calls a hosted TTS API."""
import array
import os
from pathlib import Path
import re
import subprocess
import sys
import unicodedata
import wave

# Every clip uses a common PCM format so FFmpeg concat cannot mix sample rates.
RATE = 22050
AUDIO_FILTER = 'highpass=f=65,loudnorm=I=-16:TP=-1.5:LRA=11'
VOICE = os.environ.get('PIPER_VOICE', '')
BACKUP = os.environ.get('PIPER_VOICE_BACKUP', '')
_engine = None
_failed = set()
_used = set()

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
    t = _PATTERN.sub(lambda m:TERMS[m[0]],t)
    t = re.sub(r'(?<=\d)\s*%', ' percent',t)
    t = t.replace('/', ' slash ')
    t = re.sub(r'\s+', ' ', t).strip()
    return t

def reset_voice_usage():
    _used.clear()

def voice_info():
    return ' + '.join(sorted(_used)) if _used else 'No narration generated'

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
    pause=.23 if text.endswith('?') else .18 if text.endswith(('.', '!')) else .09
    with wave.open(str(path),'rb') as w:
        frames=w.readframes(w.getnframes())
    with wave.open(str(path),'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes(frames + b'\x00\x00'*round(RATE*pause))
    return _validate(path)

def speak(text, path):
    global _engine
    path=Path(path)
    spoken=speakable(text)
    if not spoken or not any(c.isalnum() for c in spoken):
        raise ValueError('Blank narration')
    raw=path.with_name(path.stem+'.raw.wav')
    candidates=[x for x in dict.fromkeys((VOICE,BACKUP)) if x]
    try:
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
