import json,sys,datetime as dt
from pathlib import Path
root=Path(__file__).resolve().parents[1];sys.path.insert(0,str(root/'scripts'))
from incident_watch import build
news=json.loads((root/'latest/data/news.json').read_text());editor=json.loads((root/'latest/intelligence/incident-editorial.json').read_text())
d=build(news,editor)
assert len(d['daily_ids'])<=3
assert 'sony-pictures-2014' not in d['daily_ids']
assert len({x['id'] for x in d['records']})==len(d['records'])
assert all(x['defense']['signals'] for x in d['records'])
assert next(x for x in d['records'] if x['id']=='nexi-2026-12')['last_reviewed']=='2026-12-27'
later={**news,'updated':'2027-01-04T06:00+00:00'}
second=build(later,editor,d)
assert 'nexi-2026-12' in second['followup_ids']
n=next(x for x in second['records'] if x['id']=='nexi-2026-12')
assert any(x['day']==7 and x['status']=='Awaiting source verification' for x in n['reviews'])
editor2=json.loads(json.dumps(editor));editor2['incidents'][0]['last_reviewed']='2027-01-04'
third=build(later,editor2,second);n=next(x for x in third['records'] if x['id']=='nexi-2026-12')
assert any(x['status']=='Editorial review recorded' for x in n['reviews'])
assert not any(x['id']=='sony-pictures-2014' and x['id'] in third['followup_ids'] for x in third['records'])
print('Incident selection, historical isolation, 7-day review and editorial update passed')
