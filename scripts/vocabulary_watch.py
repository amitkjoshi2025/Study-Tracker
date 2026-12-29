"""Find unknown technical abbreviations in today's collected evidence.

New evidence-linked initialisms can receive letter-by-letter speech rules.
Meaning, word-like pronunciation and ambiguous cases require review.
"""
import json
import re
from pathlib import Path
from pronunciation import TERMS, CURATED_TERMS, GROUPS, SOURCE_GROUP, _EXTRA_SKIP, validated_daily_rules
from urllib.parse import urlparse
from datetime import datetime, timezone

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

# Only definitions inline in the source are eligible. No invented phonetics,
# semantic expansions, scraped instructions or private conversation data.
AUTHORITY=('rfc-editor.org','ietf.org','nist.gov','cisa.gov','cert-in.org.in',
           'ieee.org','w3.org','kubernetes.io','docs.aws.amazon.com',
           'learn.microsoft.com','cloud.google.com','snia.org','cncf.io',
           '3gpp.org','owasp.org','mitre.org','acquisition.gov')
PAREN=re.compile(r"(?<![\w])\(([A-Z]{3,8})\)(?![\w])")
WORD=re.compile(r"[A-Za-z][A-Za-z'-]*")
def authority(url):
    host=(urlparse(url).hostname or '').lower()
    return any(host==d or host.endswith('.'+d) for d in AUTHORITY)
def explicit_initialisms(data):
    definitions={}
    def walk(value,source='',date='',title=''):
        if isinstance(value,list):
            for item in value:walk(item,source,date,title)
        elif isinstance(value,dict):
            url=next((value[k] for k in ('url','link','source_url','evidence_url') if isinstance(value.get(k),str) and value[k].startswith('https://')),source)
            date=str(value.get('date',value.get('published',date)))[:10]
            if not url or urlparse(url).scheme!='https':url=''
            heading=str(value.get('title',value.get('name',title)))[:160]
            for k,v in value.items():
                if k in ('title','excerpt','summary','description','finding','facts','focus','note') or isinstance(v,(dict,list)):
                    walk(v,url,date,heading)
        elif isinstance(value,str) and source:
            for m in PAREN.finditer(value):
                term=m[1]
                if term in CURATED_TERMS or term in _EXTRA_SKIP or term in NOISE:continue
                # exact initials of the preceding N words; reject sentence breaks,
                # numeric codes, proper-name lists and arbitrary pronunciations.
                prefix=value[max(0,m.start()-180):m.start()].rstrip()
                words=list(WORD.finditer(prefix))
                if len(words)<len(term):continue
                selected=words[-len(term):]
                phrase=prefix[selected[0].start():]
                if not re.fullmatch(r"[A-Za-z][A-Za-z' -]{5,140}",phrase):continue
                if ''.join(w[0][0].upper() for w in selected)!=term:continue
                if any(len(w[0])<2 for w in selected):continue
                e={'url':source,'date':date,'title':title,'phrase':phrase}
                definitions.setdefault(term,{})[source]=e
    walk(data)
    return definitions
def advance(data,previous,today):
    old=previous.get('terms',{}) if isinstance(previous,dict) else {}
    terms={k:old[k] for k in validated_daily_rules(previous)}
    additions=[]
    for term,examples in sorted(explicit_initialisms(data).items()):
        if term in terms or len(terms)>=600:continue
        rows=list(examples.values())
        # Require one official reference OR agreement on the expansion across
        # separate publishers. Name is evidence, not an approved definition.
        phrases={}
        for row in rows:phrases.setdefault(row['phrase'].lower(),[]).append(row)
        eligible=next((rr for rr in phrases.values() if any(authority(r['url']) for r in rr)
                      or len({urlparse(r['url']).hostname for r in rr})>=2),None)
        if not eligible:continue
        terms[term]={'status':'evidence-linked initialism','first_seen':today,'examples':eligible[:3]}
        additions.append(term)
    return {'updated':today,'terms':terms,'new':additions,
            'note':'Automatically learned letter readings only. Source expansions are evidence, not validated definitions or phonetic training.'}
def main():
    data=ROOT/'latest/data'
    sources=[]
    for name in ('daily.json','incidents.json','focus.json','news.json','presales.json','oem.json'):
        try:sources.append(json.loads((data/name).read_text()))
        except (OSError,ValueError):pass
    for name in ('presales-intelligence.json','oem.json','catalog.json'):
        try:sources.append(json.loads((ROOT/'latest/intelligence'/name).read_text()))
        except (OSError,ValueError):pass
    today=datetime.now(timezone.utc).date().isoformat()
    learned_path=data/'pronunciation-learned.json'
    try:previous=json.loads(learned_path.read_text())
    except (OSError,ValueError):previous={}
    learned=advance(sources,previous,today)
    learned_path.write_text(json.dumps(learned,ensure_ascii=False,indent=2)+'\n')
    candidates=[c for c in extract(sources) if c['term'] not in learned['terms']]
    result={'updated':today,'speech_forms':len(CURATED_TERMS),'target':1000,
            'learned_initialisms':len(learned['terms']),'new_initialisms':learned['new'],
            'note':'Curated speech forms plus safe automatic letter readings. Word-like pronunciation and uncertain terms require human verification.',
            'verification_starting_points':{k:v[0] for k,v in GROUPS.items()},
            'candidates':candidates[:100]}
    (data/'pronunciation-review.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(f"Vocabulary: {len(CURATED_TERMS)} curated speech forms; {len(learned['terms'])} learned initialisms; {len(learned['new'])} new today; {len(candidates)} candidates.")
if __name__=='__main__':main()
