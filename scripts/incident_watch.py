"""Maintain a durable, evidence-tagged incident register from public feeds and editorial research."""
import datetime as dt
import hashlib, json, re, unicodedata
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
EDITOR=ROOT/'latest/intelligence/incident-editorial.json'
OUT=ROOT/'latest/data/incidents.json'
NIST='https://csrc.nist.gov/pubs/sp/800/61/r3/final'
CISA='https://www.cisa.gov/known-exploited-vulnerabilities-catalog'
# Defensive hypotheses, never attributed to a specific victim without evidence.
PROFILES={
 'payment':{'name':'Payment data exposure','boundary':'Transaction processing, privileged access and payment-data storage','prevent':'Minimize retained payment data; tokenize where appropriate; enforce strong authentication for privileged access; separate payment systems; validate third-party access and encryption key governance.','signals':'Unusual privileged access to payment systems, unexpected bulk data retrieval, abnormal service-account activity or changes to policy and logging.','telemetry':'Identity and access logs, payment application audit records, database monitoring, network egress and fraud monitoring.','response':'Preserve audit evidence, isolate affected access with business-owner approval, coordinate fraud monitoring with payment partners, validate containment and restore trusted services.','question':'Which payment services and sensitive data stores are critical, and can their access and retrieval activity be independently audited?','kpi':'Coverage of payment-data access logs, time to triage unusual access, time to notify accountable stakeholders, recovery verification.'},
 'web-payment':{'name':'Web checkout / third-party risk','boundary':'Browser checkout, approved scripts and external service dependencies','prevent':'Maintain an inventory of authorized checkout scripts and third-party providers, review necessity and permissions, apply restrictive browser security policy, and monitor integrity of payment pages.','signals':'Unapproved changes to payment-page content, unexpected external connections, unexpected script inventory changes or disruptions to integrity monitoring.','telemetry':'Web application change records, content integrity monitoring, browser security reports, egress metadata and supplier incident notifications.','response':'Coordinate safe isolation of suspect dependencies with the ecommerce owner, preserve web and change evidence, verify clean deployment and coordinate customer and payment-provider communication.','question':'Who owns checkout-page integrity, and can the customer prove that every active third-party script is authorized?','kpi':'Percentage of checkout scripts inventoried, time to detect unauthorized changes, integrity monitoring coverage, recovery test completion.'},
 'availability':{'name':'Critical service disruption','boundary':'Clinical or critical application availability, trust boundaries and recovery readiness','prevent':'Segment critical workloads, require strong access controls, maintain tested isolated backups, use risk-based patching and exercise service-specific downtime procedures.','signals':'Unusual service failures, unexpected identity or endpoint alerts, loss of monitoring visibility and abnormal privileged changes affecting critical services.','telemetry':'Endpoint detection, identity logs, service availability monitoring, network telemetry and backup health records.','response':'Coordinate with service and safety owners, preserve evidence, limit affected connections safely, use approved continuity procedures, validate clean recovery and restore according to service priority.','question':'Which workflows must continue safely during technology outages, and when was recovery last exercised with business owners?','kpi':'Critical-service monitoring coverage, time to acknowledge an alert, recovery objective fulfillment and tested restoration rate.'},
 'destructive':{'name':'Destructive intrusion and data loss','boundary':'Administrative trust, endpoint resilience, sensitive data and recovery systems','prevent':'Enforce privileged-access governance and segmentation, maintain isolated immutable backups, monitor critical changes, and test restoration from clean recovery environments.','signals':'Unexpected mass service or file failures, unusual privileged changes, endpoint protection disruptions, suspicious access to recovery infrastructure, and unexplained outbound transfers.','telemetry':'Endpoint, identity, backup administration, file access audit and network egress monitoring.','response':'Escalate to incident leadership, preserve forensic evidence, isolate affected environments with operations approval, maintain business communications and validate recovery independently.','question':'Can the organization recover if both production and ordinary administrative systems become untrusted?','kpi':'Verified restore coverage, privileged-access logging, mean time to contain, recovery time and integrity validation.'},
 'identity':{'name':'Identity / unauthorized access','boundary':'Authentication, privileged access and cloud or application permissions','prevent':'Enforce phishing-resistant authentication where appropriate, least privilege, conditional access, access reviews, secrets management and tested account recovery.','signals':'Unexpected account or privilege changes, unusual authentication patterns, service accounts behaving outside their expected role or loss of log visibility.','telemetry':'Identity provider, privileged access management and cloud audit logs, endpoint and application audit records.','response':'Preserve identity evidence, revoke or restrict suspect access under policy, validate account ownership, review affected permissions and confirm recovery with service owners.','question':'Can the security team trace an administrative action to an accountable identity and promptly revoke inappropriate access?','kpi':'Privileged account monitoring coverage, alert triage time, time to revoke access, access review completion.'},
 'general':{'name':'Reported cybersecurity incident','boundary':'Affected service and data access; exact security boundary unknown','prevent':'Inventory exposed services, maintain risk-based updates, use least privilege, segment critical systems, collect audit telemetry and exercise recovery.','signals':'Unexpected authentication, unusual service or data access, loss of logging visibility or unexpected service disruption; validate against normal activity.','telemetry':'Identity, endpoint, network, application and cloud audit logs, availability and backup health.','response':'Confirm affected assets, preserve evidence, coordinate safe containment, establish business impact and independently validate recovery.','question':'Which critical assets, accounts, services and third parties are in scope, and where is reliable security telemetry available?','kpi':'Asset and logging coverage, time to triage, time to contain and verified recovery completion.'}
}
EVENT=re.compile(r'\b(?:breach(?:ed)?|cyberattack|cyber attack|ransomware attack|cyber incident|hacked|compromised|data theft|data stolen)\b',re.I)
NOISE=re.compile(r'virtual event|webinar|in other news|could let|could allow|researchers uncover|researchers demonstrate|vulnerabilit|study|prediction|forecast|insurance|how to|prevent|tips|warns of attacks|campaign|attackers exploit|security flaw',re.I)
PREFIX=re.compile(r"^([A-Z][\wÀ-ž&.'-]*(?:\s+[A-Z][\wÀ-ž&.'-]*){0,5})\s+(?:confirms?|discloses?|reports?|warns?|says?|suffers?|hit\b|breach\b|cyberattack\b|data breach\b)",re.I)
def norm(s):
    return ''.join(x for x in unicodedata.normalize('NFKD',s.casefold()) if not unicodedata.combining(x))
def matches(alias,title):
    return bool(re.search(r'(?<!\w)'+re.escape(norm(alias))+r'(?!\w)',norm(title)))
def date(s):return dt.date.fromisoformat(s[:10])
def safe_date(s):
    try:return date(s)
    except (ValueError,TypeError,IndexError):return dt.date.min
def source(i):
    return {'date':i['date'],'publisher':i['source'],'type':'Feed report; not independently verified','url':i['url'],'finding':i.get('excerpt') or i['title'],'title':i['title']}
def actual_candidates(news,day):
    return sorted([i for i in news['items'] if i.get('domain')=='sec' and i.get('kind') in ('news','advisory','blog') and i.get('excerpt') and EVENT.search(i['title']) and not NOISE.search(i['title']) and 0<=(day-safe_date(i.get('date',''))).days<=3],key=lambda i:i['date'],reverse=True)
def profile(title):
    t=title.lower()
    if 'skimm' in t:return 'web-payment'
    if 'card data' in t or 'credit card' in t:return 'payment'
    if 'disruption' in t or 'outage' in t:return 'availability'
    if 'credential' in t or 'unauthorized access' in t:return 'identity'
    return 'general'
def next_review(day,first):
    return next((first+dt.timedelta(days=n) for n in (7,14,30,60) if first+dt.timedelta(days=n)>day),None)
def build(news,editor,prior=None):
    day=dt.datetime.fromisoformat(news['updated']).astimezone(dt.timezone(dt.timedelta(hours=5,minutes=30))).date()
    records={x['id']:x.copy() for x in (prior or {}).get('records',[])}
    # Preserve report candidates and review history; editorial facts supersede only fields supplied.
    for e in editor.get('incidents',[]):
        old=records.get(e['id'],{})
        records[e['id']]={**old,**e,'related_reports':old.get('related_reports',[]),'reviews':old.get('reviews',[])}
    pool=actual_candidates(news,day)
    for i in pool:
        matching=[r for r in records.values() if not r.get('historical') and 0<=(day-safe_date(r['first_report'])).days<=60 and any(matches(a,i['title']) or matches(a,i['excerpt']) for a in r.get('aliases',[]))]
        if matching:continue
        m=PREFIX.match(i['title'])
        org=m.group(1).strip() if m else ''
        if not org or org.lower() in {'hackers','attackers','researchers','security researchers','threat actors','company','a company'}:continue
        ident='candidate-'+hashlib.sha256((norm(org)+'|'+i['date']).encode()).hexdigest()[:12]
        records[ident]={'id':ident,'organization':org,'aliases':[org],'vertical':'Unverified','first_report':i['date'],'last_reviewed':None,'profile':profile(i['title']),'evidence_level':'Unreviewed media candidate','facts':'A collected report describes an incident; independent validation is pending. '+i['excerpt'],'unknowns':'Incident identity, affected systems, entry method, impact and other technical claims require independent verification.','sources':[source(i)],'related_reports':[],'reviews':[]}
    # Review new feed reports against existing organizations, not automatically factual incident linkage.
    for r in records.values():
        if r.get('historical'):continue
        first=safe_date(r['first_report'])
        known={x['url'] for x in r.get('sources',[])+r.get('related_reports',[])}
        for i in news['items']:
            if i.get('domain')!='sec' or i.get('kind') not in ('news','advisory','blog') or not i.get('excerpt') or not EVENT.search(i['title']):continue
            if i['url'] in known or not first<=safe_date(i.get('date',''))<=day or (day-first).days>60:continue
            if any(matches(a,i['title']) for a in r.get('aliases',[])):
                r['related_reports'].append(source(i));known.add(i['url'])
        r['related_reports']=sorted(r['related_reports'],key=lambda x:x['date'],reverse=True)[:20]
        elapsed=(day-first).days
        for milestone in (7,14,30,60):
            if elapsed>=milestone and not any(x['day']==milestone for x in r['reviews']):
                r['reviews'].append({'day':milestone,'checked':day.isoformat(),'status':'Editorial review recorded' if r.get('last_reviewed') and safe_date(r['last_reviewed'])>=first+dt.timedelta(days=milestone) else 'Awaiting source verification','note':'Matching reports are leads, not confirmed updates. No new matched source does not establish that no new evidence exists.'})
        for review in r['reviews']:
            if r.get('last_reviewed') and safe_date(r['last_reviewed'])>=first+dt.timedelta(days=review['day']):
                review['status']='Editorial review recorded'
                review['editorial_date']=r['last_reviewed']
        nxt=next_review(day,first)
        r['next_check']=nxt.isoformat() if nxt else None
        r['defense']=PROFILES.get(r.get('profile'),PROFILES['general'])
        r['latest_report']=max([r['first_report']]+[x['date'] for x in r.get('sources',[])+r.get('related_reports',[])])
    historical=[r for r in records.values() if r.get('historical')]
    for r in historical:r['defense']=PROFILES.get(r.get('profile'),PROFILES['general'])
    recent=[r for r in records.values() if not r.get('historical') and 0<=(day-safe_date(r.get('latest_report',r['first_report']))).days<=3]
    # Prefer primary/editorial cases; target two or three but do not invent replacements.
    recent.sort(key=lambda r:(r['evidence_level']!='Unreviewed media candidate',r['latest_report'],r['first_report']),reverse=True)
    watch=[r['id'] for r in recent[:3]]
    followups=[r['id'] for r in records.values() if not r.get('historical') and any(x['status']=='Awaiting source verification' for x in r['reviews'])]
    return {'date':day.isoformat(),'updated':news['updated'],'editorial_reviewed':editor.get('reviewed'),'daily_ids':watch,'followup_ids':followups,'records':list(records.values()),'guidance':[{'title':'NIST Incident Response CSF 2.0','url':NIST},{'title':'CISA Known Exploited Vulnerabilities','url':CISA}]}
def main():
    read=lambda p:json.loads(p.read_text())
    prior=read(OUT) if OUT.exists() else None
    out=build(read(ROOT/'latest/data/news.json'),read(EDITOR),prior)
    OUT.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
    print('Daily incidents:',out['daily_ids'],'Followups:',len(out['followup_ids']))
if __name__=='__main__':main()
