"""Collects new reading and video items from the feeds in latest/sources.json.
Writes latest/data/news.json. A source that fails keeps its earlier items."""
import json, re, html, hashlib, time, calendar, datetime as dt, urllib.request, urllib.parse, os
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import feedparser

ROOT = Path(__file__).resolve().parents[1]
CFG = json.loads((ROOT / 'latest/sources.json').read_text())
OUT = ROOT / 'latest/data/news.json'
NOW = dt.datetime.now(dt.timezone.utc)
KEEP_DAYS = 45
UA = 'Mozilla/5.0 (compatible; StudyTrackerFeeds/1.0; +https://github.com/amitkjoshi2025/Study-Tracker)'

def fetch(url, tries=2):
    # the source list is edited automatically, so never open anything but web addresses
    if not url.startswith(('https://', 'http://')):
        raise ValueError('not a web address')
    for n in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': '*/*', 'Cookie': 'CONSENT=YES+1', 'Accept-Language': 'en-US,en'})
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read(8_000_000)
        except Exception:
            if n == tries - 1:
                raise
            time.sleep(3)

def clean(s):
    s = re.sub(r'(?is)<(script|style|figure).*?</\1>', ' ', s or '')
    s = html.unescape(re.sub(r'<[^>]+>', ' ', s))
    s = re.sub(r'^\s*arXiv:\S+\s+Announce Type:\s*\S+\s+Abstract:\s*', '', s)
    s = re.sub(r'\s*The post .{0,300}? appeared first on .*$', '', re.sub(r'\s+', ' ', s))
    return s.strip()

def excerpt(s, limit=280):
    out = ''
    for part in re.split(r'(?<=[.!?])\s+', clean(s)):
        if out and len(out) + len(part) > limit:
            break
        out = (out + ' ' + part).strip()
    if len(out) > limit:
        out = out[:limit].rsplit(' ', 1)[0] + '…'
    return out

def has(text, word):
    return re.search(r'(?<![a-z0-9])' + re.escape(word) + ('' if word.endswith(('-', 'cryptograph')) else r's?(?![a-z0-9])'), text) is not None

def topics_for(text, domain):
    text = text.lower()
    return [t for t, words in CFG['topics'][domain].items() if any(has(text, w) for w in words)]

def auto_domain(text, fallback='ent'):
    scores = {d: len(topics_for(text, d)) for d in ('ent', 'sec', 'cld')}
    best = max(scores, key=scores.get)
    return best if scores[best] else fallback

def make(url, title, source, kind, domain, date, text, fallback='ent', **extra):
    title = clean(title)
    both = title + ' ' + clean(text)[:600]
    if domain == 'auto':
        domain = auto_domain(both, fallback)
    return dict(id='n' + hashlib.sha1(url.encode()).hexdigest()[:12], url=url, title=title[:220], source=source,
                kind=kind, domain=domain, date=date, excerpt=excerpt(text), topics=topics_for(both, domain),
                related_domains=[d for d in ('ent','sec','cld') if d != domain and topics_for(both,d)], **extra)

def entry_date(e):
    t = e.get('published_parsed') or e.get('updated_parsed')
    if not t:
        return None
    d = dt.datetime.fromtimestamp(calendar.timegm(t), dt.timezone.utc)
    return min(d, NOW).strftime('%Y-%m-%d')

def read_feed(f):
    err = None
    for url in [f['url']] + f.get('alt', []):
        try:
            parsed = feedparser.parse(fetch(url))
            # arXiv announces nothing at weekends, so its feed is then empty but working
            if not parsed.entries and not (f.get('may_be_empty') and parsed.get('version')):
                raise ValueError('no entries in the feed')
            found = []
            for e in parsed.entries[:60]:
                link = e.get('link', '')
                if not link.startswith(('http://', 'https://')):
                    continue
                body = e.get('summary') or (e.get('content') or [{}])[0].get('value', '')
                title = e.get('title', 'Untitled')
                if f.get('title_prefix'):
                    title = f['title_prefix'] + title
                if f.get('require_topic'):
                    text = title + ' ' + clean(body)[:600]
                    if not any(topics_for(clean(text), d) for d in ('ent', 'sec', 'cld')):
                        continue
                found.append(make(link, title, f['name'], f['kind'], f['domain'],
                                  entry_date(e), body, f.get('fallback', 'ent')))
            found.sort(key=lambda i: i['date'] or '', reverse=True)
            return f['name'], found[:f.get('max', 15)], None
        except Exception as ex:
            err = f'{type(ex).__name__}: {ex}'[:160]
    return f['name'], [], err

def read_kev():
    try:
        data = json.loads(fetch(CFG['kev']))
        found = [make(f"https://nvd.nist.gov/vuln/detail/{v['cveID']}", f"Actively exploited: {v['cveID']}, {v['vulnerabilityName']}",
                      'CISA Exploited Vulnerabilities', 'advisory', 'sec', v['dateAdded'], v.get('shortDescription', ''),
                      vendor=v.get('vendorProject',''), product=v.get('product',''), required_action=v.get('requiredAction',''), due_date=v.get('dueDate',''), ransomware=v.get('knownRansomwareCampaignUse','Unknown'))
                 for v in data['vulnerabilities']]
        found.sort(key=lambda i: i['date'], reverse=True)
        return 'CISA Exploited Vulnerabilities', found[:15], None
    except Exception as ex:
        return 'CISA Exploited Vulnerabilities', [], f'{type(ex).__name__}: {ex}'[:160]

def channel_id(handle):
    page = fetch('https://www.youtube.com/' + handle).decode('utf-8', 'replace')
    for pat in (r'feeds/videos\.xml\?channel_id=(UC[\w-]{22})', r'"externalId":"(UC[\w-]{22})"',
                r'<link rel="canonical" href="https://www\.youtube\.com/channel/(UC[\w-]{22})"'):
        m = re.search(pat, page)
        if m:
            return m.group(1)
    raise ValueError('channel id not found')

def youtube_api(c, cid):
    key=os.environ.get('YOUTUBE_API_KEY','')
    if not key: return None
    if not cid and c.get('handle','').startswith('@'):
        params=urllib.parse.urlencode({'part':'id','forHandle':c['handle'],'key':key})
        payload=json.loads(fetch('https://www.googleapis.com/youtube/v3/channels?'+params,1))
        cid=next((x['id'] for x in payload.get('items',[])),None)
    if not cid: return None
    params=urllib.parse.urlencode({'part':'snippet','playlistId':'UU'+cid[2:],'maxResults':12,'key':key})
    payload=json.loads(fetch('https://www.googleapis.com/youtube/v3/playlistItems?'+params,1))
    found=[]
    for entry in payload.get('items',[]):
        sn=entry['snippet']; vid=sn.get('resourceId',{}).get('videoId')
        if not vid or '#shorts' in sn.get('title','').lower(): continue
        found.append(make('https://www.youtube.com/watch?v='+vid,sn['title'],c['name'],'video',c['domain'],sn.get('publishedAt','')[:10] or None,sn.get('description',''),video=vid))
    return found[:8] if found else None

def read_channel(c, known):
    name = c['name'] + ' (YouTube)'
    try:
        key = c.get('handle') or c['feed']
        cid = c.get('id') or known.get(key)
        for h in ([] if cid or c.get('feed') else [c['handle']] + c.get('alt', [])):
            try:
                cid = channel_id(h)
                break
            except Exception as ex:
                problem = ex
        if not c.get('feed'):
            if not cid:
                raise problem
            known[key] = cid
        last = None
        # the channel feed fails at times, so try the uploads playlist as well
        for url in ([c['feed']] if c.get('feed') else
                    [f'https://www.youtube.com/feeds/videos.xml?channel_id={cid}',
                     f'https://www.youtube.com/feeds/videos.xml?playlist_id=UU{cid[2:]}']):
            try:
                parsed = feedparser.parse(fetch(url, 3))
                if parsed.entries:
                    break
            except Exception as ex:
                last = ex
        else:
            raise last or ValueError('no videos in the feed')
        found = []
        for e in parsed.entries:
            vid = e.get('yt_videoid')
            if not vid or '/shorts/' in e.get('link', '') or '#shorts' in e.get('title', '').lower():
                continue
            found.append(make(f'https://www.youtube.com/watch?v={vid}', e.get('title', ''), c['name'], 'video',
                              c['domain'], entry_date(e), e.get('summary', ''), video=vid))
        return name, found[:8], None
    except Exception as ex:
        try:
            found=youtube_api(c,c.get('id') or known.get(c.get('handle') or c.get('feed')))
            if found: return name,found,None
        except Exception:
            # Never expose API key or URL in an error message.
            return name, [], 'YouTube RSS and API fallback failed'
        return name, [], f'{type(ex).__name__}: {ex}'[:160]

def age(i):
    return (NOW.date() - dt.date.fromisoformat(i['date'])).days

def pick(items, domain, days=10, limit=12):
    """Newest items that match a study topic, mixing sources and kinds."""
    pool = [i for i in items if i['domain'] == domain and i['kind'] != 'video' and age(i) <= days and i['excerpt']
            and 'sponsored' not in (i['title'] + i['excerpt']).lower()]
    core=lambda i: any(t not in ('AI & Emerging Tech','Market & Presales') for t in i['topics'])
    pool.sort(key=lambda i: (core(i), bool(i['topics']), i['date']), reverse=True)
    out, per_source, per_kind, per_topic = [], {}, {}, {}
    for i in pool:
        if per_source.get(i['source'], 0) >= 2 or per_kind.get(i['kind'], 0) >= 7:
            continue
        key=next((t for t in i['topics'] if t not in ('AI & Emerging Tech','Market & Presales')), 'General / emerging')
        if per_topic.get(key,0)>=3:
            continue
        per_topic[key]=per_topic.get(key,0)+1
        out.append(i)
        per_source[i['source']] = per_source.get(i['source'], 0) + 1
        per_kind[i['kind']] = per_kind.get(i['kind'], 0) + 1
        if len(out) == limit:
            break
    return out

def main():
    old = json.loads(OUT.read_text()) if OUT.exists() else {}
    before = {i['id']: i for i in old.get('items', [])}
    known = old.get('channels', {})
    with ThreadPoolExecutor(8) as ex:
        results = list(ex.map(read_feed, CFG['feeds']))
    results.append(read_kev())
    with ThreadPoolExecutor(4) as ex:
        results += list(ex.map(lambda c: read_channel(c, known), CFG['channels']))

    merged = dict(before)
    status = []
    for name, found, err in results:
        status.append(dict(source=name, ok=err is None, count=len(found), error=err))
        for i in found:
            prev = before.get(i['id'])
            i['date'] = i['date'] or (prev or {}).get('date') or NOW.strftime('%Y-%m-%d')
            i['seen'] = (prev or {}).get('seen') or NOW.strftime('%Y-%m-%d')
            merged[i['id']] = i
    items = sorted((i for i in merged.values() if age(i) <= (90 if i['kind'] == 'video' else KEEP_DAYS)),
                   key=lambda i: (i['date'], i['seen']), reverse=True)
    picks = {d: [i['id'] for i in pick(items, d)] for d in ('ent', 'sec', 'cld')}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(dict(updated=NOW.isoformat(timespec='minutes'), items=items, picks=picks,
                                   status=status, channels=known), ensure_ascii=False, separators=(',', ':')))
    for s in status:
        print(('ok  ' if s['ok'] else 'FAIL'), s['count'], s['source'], s['error'] or '')
    print(len(items), 'items kept')

if __name__ == '__main__':
    main()

