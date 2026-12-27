"""Build a dated, evidence-linked focus brief from the latest collected resources."""
import json
import re
import datetime as dt
from pathlib import Path
from collections import Counter
ROOT=Path(__file__).resolve().parents[1]
NEWS=ROOT/'latest/data/news.json'
CAT=ROOT/'latest/intelligence/catalog.json'
OUT=ROOT/'latest/data/focus.json'
# Prioritize architecture-related signals over generic AI headlines.
RULES={
 'ent': ('Infrastructure architecture', ['BGP','OSPF / IS-IS','Switching','MPLS / Segment Routing','TCP/IP & DNS','Data Center','SD-WAN & SASE','Wireless & 5G','Automation','Service Provider'], 'Map the impact to availability, scale, operations and a measurable service KPI.', 'Build a small EVE-NG topology; document baseline, failure behavior and rollback.'),
 'sec': ('Security and resilience', ['Vulnerabilities','Firewall & Network Security','Identity','Zero Trust','SIEM, XDR & Hunting','GRC & Compliance','Cryptography'], 'Prioritize attack-surface reduction, evidence, recovery and operational staffing.', 'Draft a customer risk assessment, control matrix and PoC acceptance criteria.'),
 'cld': ('Cloud and cloud security', ['Architecture & Migration','Kubernetes & Containers','Cloud Security','AWS','Azure','Google Cloud','FinOps','Serverless & IaC'], 'Assess workload dependencies, landing-zone controls, recovery, data location and TCO.', 'Sketch a landing zone and compare migration patterns, cost drivers and security controls.')
}
def build(data, catalog, market=None):
    asof=dt.date.fromisoformat(data['updated'][:10])
    def recent(i):
        try:return 0 <= (asof-dt.date.fromisoformat(i['date'])).days <= 10
        except (ValueError,TypeError,KeyError):return False
    items=[i for i in data['items'] if recent(i) and i['kind']!='video' and not re.search(r'holiday|happy new year|year in review|sponsored',i['title'],re.I)]
    focus=[]
    for d,(name,topics,guidance,exercise) in RULES.items():
        pool=[i for i in items if i['domain']==d and set(i['topics'])&set(topics)]
        preferred={'ent':('rfc','blog'),'sec':('advisory','blog'),'cld':('rfc','blog')}[d]
        pool.sort(key=lambda i:(i['kind'] in preferred, i['kind']==preferred[0], i['date'],len(set(i['topics'])&set(topics))),reverse=True)
        if not pool: continue
        i=pool[0]
        focus.append(dict(title=name+': '+i['title'],focus=guidance,exercise=exercise,url=i['url'],source=i['source'],date=i['date'],item_id=i['id']))
    signals=[]
    for d in RULES:
        candidates=[x for x in (market or {}).get('radar',[]) if x.get('domain')==d and recent(x)]
        if candidates:
            latest=max(candidates,key=lambda x:x['date'])
            signals.append({**latest,'focus':RULES[d][2]})
    return dict(updated=data['updated'], focus=focus, market_signals=signals, topic_counts=dict(Counter(t for i in items for t in i['topics'])),cases=len(catalog['cases']),statistics=len(catalog['statistics']))
if __name__=='__main__':
    result=build(json.loads(NEWS.read_text()),json.loads(CAT.read_text()),json.loads((ROOT/'latest/market.json').read_text()))
    OUT.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print('Focus areas:',len(result['focus']))
