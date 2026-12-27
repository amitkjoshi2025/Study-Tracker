import json, sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'scripts'))
from daily_intelligence import build, classify, key
read=lambda x:json.loads((root/x).read_text())
d=build(read('latest/data/news.json'),read('latest/market.json'),read('latest/intelligence/catalog.json'))
for field in ('market','cases','technology'):
    assert 5<=len(d[field])<=7,(field,len(d[field]))
    assert len({key(x) for x in d[field]})==len(d[field])
    assert all(x.get('date') or x.get('evidence','').startswith('Reviewed library') for x in d[field])
assert all(x.get('evidence') for x in d['cases'])
assert len(d['cyber']['vulnerabilities'])<=10
assert all(x['source']=='CISA Exploited Vulnerabilities' and x['cve'].startswith('CVE-') for x in d['cyber']['vulnerabilities'])
assert classify('Example SQL command vulnerability','')[0]=='Database injection'
assert len({x['id'] for x in read('latest/intelligence/catalog.json')['cases']})==len(read('latest/intelligence/catalog.json')['cases'])
print('Daily shortlist, deduplication, source labels and defensive classifications validated.')
