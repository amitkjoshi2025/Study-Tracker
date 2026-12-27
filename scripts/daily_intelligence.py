"""Daily shortlist built from dated source records. No invented news, metrics or attack steps."""
import datetime as dt
import json, re
from pathlib import Path
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parents[1]
CISA='https://www.cisa.gov/known-exploited-vulnerabilities-catalog'
PLAYBOOK='https://www.cisa.gov/sites/default/files/publications/Cybersecurity_Incident_Vulnerability_Response_Playbooks_508C.pdf'
CASE_RE=re.compile(r'case stud|customer stor|customer success|customer deployment|customer testimonial',re.I)
NOISE=re.compile(r'holiday|happy new year|year in review|sponsored|virtual event|webinar|register now|podcast',re.I)
# Defensive mechanisms: general class explanation, not an exploit recipe or a claim of incident attribution.
CLASSES=[
 (r'command injection|code execution|deserialization|buffer overflow|use.after.free|memory corruption|out.of.bounds','Execution / memory safety','Untrusted data can reach a component that fails to enforce safe execution or memory boundaries. If affected and exposed, unwanted code execution or service disruption may result.','Review vendor-fixed versions; restrict exposed services and monitor endpoint and service telemetry for unexpected execution or restarts.'),
 (r'sql injection|sql command','Database injection','Application data is not adequately separated from database commands; confidentiality or integrity can be affected within the application account’s permissions.','Apply vendor updates, enforce least-privilege database access and review unusual database activity and application errors.'),
 (r'authentication|auth bypass|access control|privilege|authorization|credential','Identity / authorization','Identity checks or permission boundaries fail to prevent unauthorized access or privilege changes. Consequences depend on the affected product and account scope.','Patch or mitigate per vendor; review account creation, administrative changes and access logs; enforce least privilege and isolate administration.'),
 (r'disclosure|sensitive information|observable discrepancy|path traversal|directory traversal|information exposure','Information exposure','An affected service may expose data outside its intended authorization boundary. The business impact depends on the information and exposure.','Apply vendor fixes; limit access and review access logs, data classification and evidence of unexpected retrieval.'),
 (r'cross.site scripting|xss|csrf','Web trust boundary','A web application may fail to enforce a browser or session trust boundary, risking unauthorized actions or exposure.','Patch vendor software, validate session controls, review web logs and check existing web protection coverage.'),
 (r'denial of service|resource exhaustion','Availability','Affected components may fail or become unavailable under unexpected input or resource use.','Apply vendor fix, test failover, and review uptime, resource saturation and restart telemetry.')]
def classify(title, description):
    for pat,name,mechanism,defence in CLASSES:
        if re.search(pat,title,re.I):return name,mechanism,defence
    return ('Other / verify advisory','The published vulnerability indicates a security control failure; the precise mechanism and impact require checking the official advisory.','Verify affected versions, exposure and vendor mitigation. Preserve relevant logs and confirm remediation with the asset owner.')
def day_age(asof,i):
    try:return (asof-dt.date.fromisoformat(i['date'][:10])).days
    except (KeyError,TypeError,ValueError):return 9999
def key(i):
    u=urlsplit(i.get('url','')); return (u.netloc.lower().removeprefix('www.'),u.path.rstrip('/'))
def unique(items):
    seen=set(); titles=set(); out=[]
    for x in items:
        k=key(x); t=re.sub(r'\W+',' ',x.get('title','').lower()).strip()
        if k in seen or t in titles:continue
        seen.add(k);titles.add(t);out.append(x)
    return out
def select(items,asof,limit=7,window=30):
    pool=unique(sorted((i for i in items if 0<=day_age(asof,i)<=window and not NOISE.search(i['title'])),key=lambda i:i['date'],reverse=True))
    out=[];counts={}
    # Newest first, no more than two from one source on first pass; fill real shortages.
    for i in pool:
        src=i.get('source') or urlsplit(i['url']).netloc
        if counts.get(src,0)>=2:continue
        counts[src]=counts.get(src,0)+1;out.append(i)
        if len(out)==limit:return out
    return (out+[i for i in pool if i not in out])[:limit]
def build(news,market,catalog):
    asof=dt.datetime.fromisoformat(news['updated']).astimezone(dt.timezone(dt.timedelta(hours=5,minutes=30))).date()
    items=[i for i in news['items'] if i.get('kind')!='video']
    radar=[{**i,'source':i.get('source') or urlsplit(i['url']).netloc,'kind':i.get('type','market')} for i in market.get('radar',[])]
    market_items=unique(select(radar,asof,limit=3)+select([i for i in items if i['kind']=='market' and i.get('excerpt')],asof))[:7]
    market_items.sort(key=lambda i:i['date'],reverse=True)
    candidate=[{**i,'evidence':'Candidate • title/excerpt match, not a verified customer case'} for i in items if CASE_RE.search(i['title']+' '+i.get('excerpt',''))]
    cases=select(candidate,asof,limit=3,window=30)
    # Keep vetted backlog distinct; rotate rather than repeatedly show the same first five.
    reviewed=catalog['cases']; start=asof.toordinal()%len(reviewed) if reviewed else 0
    for c in (reviewed[start:]+reviewed[:start]):
        if len(cases)>=7:break
        if any(key(i)==key(c) for i in cases):continue
        cases.append({'title':c['customer'],'url':c['url'],'source':c['publisher'],'excerpt':c['pain']+' '+c['outcome'],'evidence':'Reviewed library • not new today','case_id':c['id'],'vertical':c['vertical'],'size':c['size'],'scope':c['scope'],'date':None})
    technology_pool=[i for i in items if i['kind'] in ('rfc','research','blog') and i.get('topics') and i.get('excerpt') and not CASE_RE.search(i['title']) and any(t not in ('AI & Emerging Tech','Market & Presales') for t in i['topics'])]
    # Include each technical domain, then use most recent remaining evidence.
    tech=[]
    for d in ('ent','sec','cld'):
        pool=[i for i in technology_pool if i['domain']==d]
        practical=select([i for i in pool if i['kind'] in ('rfc','blog')],asof,limit=2,window=14)
        tech+=unique(practical+select(pool,asof,limit=2,window=14))[:2]
    tech=unique(tech+select(technology_pool,asof,limit=7,window=30))[:7]
    tech.sort(key=lambda i:i['date'],reverse=True)
    kevs=[]
    # Ranking: active exploitation and latest catalog additions; no invented CVSS or customer severity.
    for i in select([i for i in items if i['source']=='CISA Exploited Vulnerabilities'],asof,limit=10,window=45):
        cve=re.search(r'CVE-\d{4}-\d+',i['title'],re.I)
        if not cve:continue
        cls,mechanism,defence=classify(i['title'],i.get('excerpt',''))
        kevs.append({**i,'cve':cve.group().upper(),'class':cls,'mechanism':mechanism,'defence':defence,'kev_url':CISA,'priority':'Known exploited • verify customer exposure','business':'Treat affected internet-facing and mission-critical services first; assess confidentiality, integrity, availability, operational disruption and recovery requirements.'})
    sec=[i for i in items if i['domain']=='sec' and i['source']!='CISA Exploited Vulnerabilities' and i['kind'] in ('news','advisory','blog','market') and i.get('excerpt')]
    news_top=select(sec,asof,limit=7,window=14)
    videos=select([i for i in news['items'] if i['domain']=='sec' and i['kind']=='video'],asof,limit=7,window=45)
    return {'updated':news['updated'],'date':asof.isoformat(),'market':market_items,'cases':cases,'technology':tech,'cyber':{'vulnerabilities':kevs,'news':news_top,'videos':videos,'kev_source':CISA,'response_playbook':PLAYBOOK,'kev_status':next((x for x in news.get('status',[]) if x['source']=='CISA Exploited Vulnerabilities'),None)}}
def main():
    read=lambda p:json.loads((ROOT/p).read_text())
    out=build(read('latest/data/news.json'),read('latest/market.json'),read('latest/intelligence/catalog.json'))
    (ROOT/'latest/data/daily.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
    print('Daily shortlists',*[len(out[k]) for k in ('market','cases','technology')],'KEV',len(out['cyber']['vulnerabilities']))
if __name__=='__main__':main()
