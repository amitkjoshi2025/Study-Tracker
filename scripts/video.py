"""Makes one 3 to 5 minute narrated slide video per domain from the week's top items."""
import json, os, re, shutil, subprocess, sys, tempfile, wave, datetime as dt
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / 'latest/data/news.json').read_text())
OUT = ROOT / 'latest/video'
NAMES = {'ent': 'Enterprise Infrastructure', 'sec': 'Security', 'cld': 'Cloud and Cloud Security'}
MIN_S, MAX_S = 185, 285
W, H = 1280, 720
VOICE = os.environ.get('PIPER_VOICE', '')

def font(size, bold=False):
    name = 'DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf'
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/' + name, size)

def wrap(draw, text, f, width):
    lines, line = [], ''
    for word in text.split():
        trial = (line + ' ' + word).strip()
        if draw.textlength(trial, font=f) <= width or not line:
            line = trial
        else:
            lines.append(line)
            line = word
    return lines + [line]

def plain(text):
    """Drops emoji, which the slide font and the voice cannot show or say."""
    return ''.join(ch for ch in text if ord(ch) < 0x2600)

def slide(path, domain, title, body='', foot='', number=''):
    title, body = plain(title), plain(body)
    im = Image.new('RGB', (W, H), '#eceefb')
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 96], fill='#2b1f73')
    d.text((64, 30), NAMES[domain], font=font(30, True), fill='#ffffff')
    if number:
        d.text((W - 64 - d.textlength(number, font=font(26)), 34), number, font=font(26), fill='#cfc8ff')
    y = 150
    for line in wrap(d, title, font(44, True), W - 128)[:4]:
        d.text((64, y), line, font=font(44, True), fill='#1c1748')
        y += 58
    y += 24
    for line in wrap(d, body, font(30), W - 128)[:max(0, (H - 90 - y) // 44)]:
        d.text((64, y), line, font=font(30), fill='#3d3866')
        y += 44
    d.text((64, H - 56), foot, font=font(24), fill='#5b3fe0')
    im.save(path)

def speakable(text):
    text = re.sub(r'https?://\S+', '', plain(text))
    # Speech-only glossary. Preserve spelling in slides and captions.
    terms = {'SD-WAN':'S D WAN', 'SD-LAN':'S D LAN', 'SASE':'sassy', 'SSE':'S S E',
             'SIEM':'seem', 'SOC':'S O C', 'SOAR':'soar', 'OEM':'O E M', 'RFx':'R F X',
             'RFP':'R F P', 'RFI':'R F I', 'RFQ':'R F Q', 'RFC':'R F C', 'BFSI':'B F S I',
             'BGP':'B G P', 'DDoS':'D D O S', 'CVE':'C V E', 'CISA':'sissa', 'KEV':'K E V',
             'PoC':'proof of concept', 'TCO':'total cost of ownership', 'SLA':'S L A',
             'DRAM':'D RAM', 'WLAN':'W LAN', 'IPsec':'I P sec', 'AI':'A I', 'GCP':'G C P',
             'AWS':'A W S', 'HA':'H A', 'EDR':'E D R', 'XDR':'X D R', 'ZTNA':'Z T N A',
             'HTTP':'H T T P', 'QUIC':'quick', 'Ruckus':'ruckus', 'Meraki':'meh rah kee'}
    for word, spoken in sorted(terms.items(), key=lambda item: -len(item[0])):
        text = re.sub(r'(?<![^\W_])' + re.escape(word) + r'(?![^\W_])', spoken, text)
    return re.sub(r'\s+', ' ', text.replace('₹', ' Indian rupees ').replace('…', '.').replace('&', ' and ').replace('/', ' ')).strip()

def speak(text, path):
    if VOICE:
        subprocess.run([sys.executable, '-m', 'piper', '-m', VOICE, '-f', str(path), '--sentence-silence', '0.35'],
                       input=speakable(text).encode(), check=True, capture_output=True)
    else:
        subprocess.run(['espeak-ng', '-s', '160', '-w', str(path), speakable(text)], check=True)
    with wave.open(str(path)) as w:
        return w.getnframes() / w.getframerate()

def build(domain):
    by_id = {i['id']: i for i in DATA['items']}
    picks = [by_id[x] for x in DATA['picks'][domain] if x in by_id]
    if len(picks) < 3:
        print(domain, 'skipped: not enough items')
        return
    tmp = Path(tempfile.mkdtemp())
    today = dt.date.today().strftime('%d %B %Y')
    parts, chapters, total = [], [], 0.0

    def add(n, narration, label, **kw):
        nonlocal total
        png, wav = tmp / f'{n:02}.png', tmp / f'{n:02}.wav'
        slide(png, domain, **kw)
        secs = speak(narration, wav)
        parts.append((png, wav, secs))
        chapters.append(dict(at=round(total), title=label))
        total += secs
        return secs

    add(0, f"Your {NAMES[domain]} briefing for {today}. Here is what is new this week.", 'Introduction',
        title='What is new this week', body=today)
    used = []
    for n, it in enumerate(picks, 1):
        if total >= MAX_S - 30:
            break
        text = it['excerpt']
        add(n, f"Item {n}. From {it['source']}. {it['title']}. {text}", it['title'],
            title=it['title'], body=text, foot=f"{it['source']}, {it['date']}", number=str(n))
        used.append(it)
    closing = 'That is the briefing. Open the Summary page to read the full articles.'
    if total < MIN_S:
        closing = 'To recap the headlines. ' + ' '.join(i['title'] + '.' for i in used) + ' ' + closing
    add(99, closing, 'Recap', title='Headlines in this briefing',
        body='   '.join(f'{n}. {i["title"][:70]}' for n, i in enumerate(used[:6], 1)), foot='Open the Summary page to read more')

    # join the narration, then show each slide for as long as its own narration
    (tmp / 'a.txt').write_text(''.join(f"file '{w}'\n" for _, w, _ in parts))
    (tmp / 'v.txt').write_text(''.join(f"file '{p}'\nduration {s:.3f}\n" for p, _, s in parts) + f"file '{parts[-1][0]}'\n")
    OUT.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(tmp / 'v.txt'),
                    '-f', 'concat', '-safe', '0', '-i', str(tmp / 'a.txt'), '-vf', 'fps=5,format=yuv420p',
                    '-c:v', 'libx264', '-tune', 'stillimage', '-crf', '30', '-c:a', 'aac', '-ac', '1', '-b:a', '40k',
                    '-t', f'{total:.2f}', '-movflags', '+faststart', str(OUT / f'{domain}.mp4')], check=True)
    (OUT / f'{domain}.json').write_text(json.dumps(dict(made=dt.date.today().isoformat(), seconds=round(total), voice='piper' if VOICE else 'espeak', chapters=chapters)))
    print(domain, f'{total:.0f}s', (OUT / f'{domain}.mp4').stat().st_size // 1024, 'KB')
    shutil.rmtree(tmp)

if __name__ == '__main__':
    for d in NAMES:
        build(d)
