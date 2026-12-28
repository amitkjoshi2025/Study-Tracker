"""Collects new reading and video items from the feeds in latest/sources.json.
Writes latest/data/news.json. A source that fails keeps its earlier items."""
import json, re, html, hashlib, time, calendar, datetime as dt, urllib.request, urllib.parse, urllib.error, os, random
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import feedparser

ROOT = Path(__file__).resolve().parents[1]
CFG = json.loads((ROOT / 'latest/sources.json').read_text())
OUT = ROOT / 'latest/data/news.json'
NOW = dt.datetime.now(dt.timezone.utc)
KEEP_DAYS = 45
UA = 'Mozilla/5.0 (compatible; StudyTrackerFeeds/1.0; +https://github.com/amitkjoshi2025/Study-Tracker)'

def fetch(url, tries=3):
    if not url.startswith(('https://', 'http://')):
        raise ValueError('not a web address')
    for n in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': '*/*', 'Accept-Language': 'en-US,en'})
            with urllib.request.urlopen(req, timeout=20) as r:
                return r.read(8_000_000)
        except (urllib.error.URLError, TimeoutError) as ex:
            if isinstance(ex, urllib.error.HTTPError):
                if ex.code not in (408, 429, 500, 502, 503, 504):
                    raise
                retry = ex.headers.get('Retry-After', '') if ex.headers else ''
                if retry:
                    try: delay = int(retry)
                    except ValueError:
                        # Date-valued Retry-After: avoid an early retry.
                        raise
                    if delay > 20: raise
                else: delay = 2 ** (n+1)
            else: delay = 2 ** (n+1)
            if n == tries-1: raise
            time.sleep(max(0, delay) + random.uniform(0.1, 1.0))

def error_text(ex):
    # Do not publish URLs, credentials, request bodies or API keys.
    if isinstance(ex, urllib.error.HTTPError):
        return f'HTTP {ex.code}'
    if isinstance(ex, urllib.error.URLError):
        return 'Network connection error'
    return type(ex).__name__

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
            return f['name'], found[:f.get('max', 15)], None, 'Primary feed' if url == f['url'] else 'Alternate feed'
        except Exception as ex:
            err = error_text(ex)
    return f['name'], [], err, 'Unavailable'

def read_kev():
    name='CISA Exploited Vulnerabilities'
    last='Catalog unavailable'
    for url in [CFG['kev']] + CFG.get('kev_alt', []):
        try:
            data=json.loads(fetch(url))
            vulnerabilities=data['vulnerabilities']
            if not isinstance(vulnerabilities,list) or not vulnerabilities or (data.get('count') is not None and int(data['count']) != len(vulnerabilities)):
                raise ValueError('Invalid catalog')
            found = [make(f"https://nvd.nist.gov/vuln/detail/{v['cveID']}", f"Actively exploited: {v['cveID']}, {v['vulnerabilityName']}",
                          name, 'advisory', 'sec', v['dateAdded'], v.get('shortDescription', ''),
                          vendor=v.get('vendorProject',''), product=v.get('product',''), required_action=v.get('requiredAction',''), due_date=v.get('dueDate',''), ransomware=v.get('knownRansomwareCampaignUse','Unknown'))
                     for v in vulnerabilities]
            found.sort(key=lambda i: i['date'], reverse=True)
            return name,found[:15],None,'Primary CISA catalog' if url == CFG['kev'] else 'Official CISA mirror'
        except Exception as ex:
            last=error_text(ex)
    return name,[],last,'Unavailable'

def channel_id(handle):
    page = fetch('https://www.youtube.com/' + handle).decode('utf-8', 'replace')
    for pat in (r'feeds/videos\.xml\?channel_id=(UC[\w-]{22})', r'"externalId":"(UC[\w-]{22})"',
                r'<link rel="canonical" href="https://www\.youtube\.com/channel/(UC[\w-]{22})"'):
        m = re.search(pat, page)
        if m:
            return m.group(1)
    raise ValueError('channel id not found')

def youtube_api(c, cid):
    key=os.environ.get('YOUTUBE_API_KEY','').strip()
    if not key: return None
    params={'part':'contentDetails','key':key}
    if cid: params['id']=cid
    elif c.get('handle','').startswith('@'): params['forHandle']=c['handle']
    elif c.get('handle','').startswith('user/'): params['forUsername']=c['handle'][5:]
    else: return None
    payload=json.loads(fetch('https://www.googleapis.com/youtube/v3/channels?'+urllib.parse.urlencode(params),2))
    channels=payload.get('items',[])
    if not channels: raise ValueError('Channel not found')
    playlist=channels[0]['contentDetails']['relatedPlaylists']['uploads']
    params=urllib.parse.urlencode({'part':'snippet,contentDetails,status','playlistId':playlist,'maxResults':20,'key':key})
    payload=json.loads(fetch('https://www.googleapis.com/youtube/v3/playlistItems?'+params,2))
    if not isinstance(payload.get('items'),list): raise ValueError('Invalid playlist response')
    found=[]
    for entry in payload['items']:
        sn=entry['snippet']; vid=sn.get('resourceId',{}).get('videoId')
        published=entry.get('contentDetails',{}).get('videoPublishedAt','')[:10]
        if not vid or not published or entry.get('status',{}).get('privacyStatus') in ('private','unlisted') or '#shorts' in sn.get('title','').lower(): continue
        found.append(make('https://www.youtube.com/watch?v='+vid,sn['title'],c['name'],'video',c['domain'],published,sn.get('description',''),video=vid))
    return found[:8]

def read_channel(c, known):
    name=c['name']+' (YouTube)'
    cache_key=c.get('handle') or c.get('feed')
    cid=c.get('id') or known.get(cache_key)
    errors=[]
    # Use the official API first when the repository's optional secret is set.
    # No unofficial proxies, access-control bypasses or invented upload dates.
    if not c.get('feed') and os.environ.get('YOUTUBE_API_KEY','').strip():
        try:
            found=youtube_api(c,cid)
            if found is not None: return name,found,None,'YouTube Data API'
        except Exception as ex: errors.append('API: '+error_text(ex))
    if not cid and not c.get('feed'):
        for handle in [c['handle']]+c.get('alt',[]):
            try:
                cid=channel_id(handle)
                known[cache_key]=cid
                break
            except Exception as ex: errors.append('Channel: '+error_text(ex))
    if not c.get('feed') and not cid:
        return name,[],'; '.join(errors) or 'Channel ID unavailable','Unavailable'
    urls=[(c['feed'],'Publisher video feed')] if c.get('feed') else [
        (f'https://www.youtube.com/feeds/videos.xml?channel_id={cid}','YouTube channel RSS'),
        (f'https://www.youtube.com/feeds/videos.xml?playlist_id=UU{cid[2:]}','YouTube uploads RSS')]
    for url,method in urls:
        try:
            parsed=feedparser.parse(fetch(url,3))
            if not parsed.entries: raise ValueError('No feed entries')
            found=[]
            for e in parsed.entries:
                vid=e.get('yt_videoid')
                # Publisher RSS may provide a normal watch link rather than yt:videoId.
                link=e.get('link','')
                if not vid:
                    u=urllib.parse.urlparse(link)
                    if u.hostname in ('youtube.com','www.youtube.com','m.youtube.com'):
                        vid=urllib.parse.parse_qs(u.query).get('v',[None])[0]
                    elif u.hostname=='youtu.be': vid=u.path.strip('/')
                date=entry_date(e)
                if not vid or not re.fullmatch(r'[A-Za-z0-9_-]{11}',vid) or not date or '/shorts/' in link or '#shorts' in e.get('title','').lower(): continue
                found.append(make(f'https://www.youtube.com/watch?v={vid}',e.get('title',''),c['name'],'video',c['domain'],date,e.get('summary',''),video=vid))
            if found: return name,found[:8],None,method
            raise ValueError('No dated videos')
        except Exception as ex: errors.append(method+': '+error_text(ex))
    if not c.get('feed') and not os.environ.get('YOUTUBE_API_KEY','').strip():
        errors.append('Data API key not configured')
    return name,[],'; '.join(errors),'Unavailable'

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

def source_key(name):
    return name[:-10] if name.endswith(' (YouTube)') else name

def merge_collection(old, results, known):
    before={i['id']:i for i in old.get('items',[])}
    merged=dict(before)
    old_status={s['source']:s for s in old.get('status',[])}
    checked=NOW.isoformat(timespec='minutes')
    status=[]
    for name,found,err,method in results:
        previous=old_status.get(name,{})
        last=checked if err is None else previous.get('last_success') or (old.get('updated') if previous.get('ok') else None)
        status.append(dict(source=name,ok=err is None,count=len(found),new_count=sum(i['id'] not in before for i in found),error=err,method=method,checked=checked,last_success=last))
        for i in found:
            prev=before.get(i['id'])
            i['date']=i['date'] or (prev or {}).get('date') or NOW.strftime('%Y-%m-%d')
            i['seen']=(prev or {}).get('seen') or NOW.strftime('%Y-%m-%d')
            merged[i['id']]=i
    # Keep the last verified records of an unavailable source, even when its
    # normal history window expires. Preserve original dates; never mark as new.
    retain=set()
    for s in status:
        if s['ok']: continue
        cached=sorted((i for i in before.values() if i['source']==source_key(s['source'])),key=lambda i:i['date'],reverse=True)
        retain.update(i['id'] for i in cached[:15])
    items=sorted((i for i in merged.values() if i['id'] in retain or age(i)<=(90 if i['kind']=='video' else KEEP_DAYS)),key=lambda i:(i['date'],i['seen']),reverse=True)
    lookup={s['source']:s for s in status}
    channels={c['name']+' (YouTube)':c for c in CFG['channels']}
    for s in status:
        cached=[i for i in items if i['source']==source_key(s['source'])]
        s['cached_count']=len(cached)
        s['latest_cached']=max((i['date'] for i in cached),default=None)
        s['state']='fresh' if s['ok'] else 'cached' if cached else 'unavailable'
        c=channels.get(s['source'],{})
        if c.get('backup_url'): s['backup_url']=c['backup_url']
        s['backup_sources']=[dict(source=name,available=bool(lookup.get(name,{}).get('ok')),count=lookup.get(name,{}).get('count',0)) for name in c.get('backup_sources',[])]
    picks={d:[i['id'] for i in pick(items,d)] for d in ('ent','sec','cld')}
    return dict(updated=checked,items=items,picks=picks,status=status,channels=known)

def main():
    old=json.loads(OUT.read_text()) if OUT.exists() else {}
    known=old.get('channels',{})
    with ThreadPoolExecutor(8) as ex:
        results=list(ex.map(read_feed,CFG['feeds']))
    results.append(read_kev())
    # Limit simultaneous requests to the same provider to reduce throttling.
    with ThreadPoolExecutor(2) as ex:
        results+=list(ex.map(lambda c:read_channel(c,known),CFG['channels']))
    data=merge_collection(old,results,known)
    OUT.parent.mkdir(parents=True,exist_ok=True)
    temporary=OUT.with_suffix('.tmp')
    temporary.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
    temporary.replace(OUT)
    for s in data['status']:
        print(s['state'],s['count'],s['source'],s['method'],s['error'] or '', 'retained:',s['cached_count'])
    print(len(data['items']),'items kept')

if __name__ == '__main__':
    main()


