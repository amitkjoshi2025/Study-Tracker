"""Find unknown technical abbreviations in today's collected evidence.

Candidates are not promoted automatically: an acronym's meaning can be domain
specific, and a new article alone does not establish its pronunciation.
"""
import json
import re
from pathlib import Path
from pronunciation import TERMS, GROUPS, SOURCE_GROUP

ROOT=Path(__file__).resolve().parents[1]
TOKEN=re.compile(r'(?<![\w])(?:[A-Z][A-Z0-9]{2,11}(?:-[A-Z0-9]{2,10})?|[A-Z]{2,}[a-z]\d+)(?![\w])')
NOISE={'THE','AND','FOR','NOT','NEW','ALL','ALL','FROM','WITH','HTTP','HTTPS','URL','UTC','IST',
       'JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC','MON','TUE','WED','THU','FRI','SAT','SUN'}
def extract(data):
    found={}
    def walk(value,source='',title=''):
        if isinstance(value,list):
            for item in value:walk(item,source,title)
        elif isinstance(value,dict):
            url=next((value[k] for k in ('url','link','source_url','evidence_url') if isinstance(value.get(k),str) and value[k].startswith('https://')),source)
            heading=str(value.get('title',value.get('name',title)))[:160]
            for k,v in value.items():
                if k not in ('url','link','source_url','evidence_url','id','date','hash'):
                    walk(v,url,heading)
        elif isinstance(value,str) and not value.startswith(('http://','https://')):
            for match in TOKEN.finditer(value):
                term=match[0]
                if term in TERMS or term in NOISE or any(x in term for x in ('CVE-','RFC-','HTTP-')):continue
                item=found.setdefault(term,{'term':term,'occurrences':0,'examples':[],'status':'needs human verification'})
                item['occurrences']+=1
                example={'context':' '.join(value[max(0,match.start()-70):match.end()+70].split()),'title':title,'url':source}
                if source and example not in item['examples'] and len(item['examples'])<3:item['examples'].append(example)
    walk(data)
    return [v for v in sorted(found.values(),key=lambda x:(-x['occurrences'],x['term'])) if v['examples']]

def main():
    data=ROOT/'latest/data'
    sources=[]
    for name in ('daily.json','incidents.json','focus.json','news.json'):
        try:sources.append(json.loads((data/name).read_text()))
        except (OSError,ValueError):pass
    candidates=extract(sources)
    result={'speech_forms':len(TERMS),'target':1000,
            'note':'Curated speech forms; candidates are not verified definitions or pronunciations. No automatic promotion.',
            'verification_starting_points':{k:v[0] for k,v in GROUPS.items()},
            'candidates':candidates[:100]}
    (data/'pronunciation-review.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(f'Vocabulary: {len(TERMS)} curated speech forms; {len(candidates)} candidate terms (first 100 retained).')
if __name__=='__main__':main()
