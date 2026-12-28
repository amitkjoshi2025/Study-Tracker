"""Offline regression tests: no live network or credentials required."""
import sys, unittest, json, datetime as dt
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
# The collector's normal runtime installs feedparser. Stub it only for these
# network-independent tests; every parser call below is explicitly mocked.
try:
    import feedparser
except ImportError:
    import types
    sys.modules['feedparser']=types.SimpleNamespace(parse=lambda _: None)
import collect as c

class Resilience(unittest.TestCase):
    def setUp(self):
        self.channel=next(x for x in c.CFG['channels'] if x['name']=='IETF')
        self.now=c.NOW
        self.old_date=(self.now.date()-dt.timedelta(days=100)).isoformat()
        self.item=c.make('https://www.youtube.com/watch?v=ABCDEFGHIJK','Old verified video','IETF','video','ent',self.old_date,'',video='ABCDEFGHIJK')
        self.item['seen']=self.old_date
        self.old={'updated':self.old_date+'T07:00+00:00','items':[self.item],
                  'status':[{'source':'IETF (YouTube)','ok':True,'count':1}]}
    def test_channel_source_cache_survives_expiration(self):
        data=c.merge_collection(self.old,[('IETF (YouTube)',[],'HTTP 503','Unavailable')],{})
        self.assertEqual(data['items'][0]['date'],self.old_date)
        self.assertEqual(data['items'][0]['seen'],self.old_date)
        status=data['status'][0]
        self.assertFalse(status['ok'])
        self.assertEqual(status['cached_count'],1)
        self.assertEqual(status['state'],'cached')
        self.assertEqual(status['last_success'],self.old['updated'])
        self.assertEqual(status['new_count'],0)
        self.assertTrue(status['backup_url'].startswith('https://'))
    def test_no_cache_honestly_unavailable(self):
        data=c.merge_collection({},[('IETF (YouTube)',[],'HTTP 503','Unavailable')],{})
        self.assertEqual(data['status'][0]['state'],'unavailable')
    def test_api_first(self):
        with patch.dict(c.os.environ,{'YOUTUBE_API_KEY':'test-only'}),patch.object(c,'youtube_api',return_value=[self.item]),patch.object(c,'fetch',side_effect=AssertionError('RSS should not run')):
            name,items,error,method=c.read_channel(self.channel,{})
        self.assertEqual(method,'YouTube Data API')
        self.assertIsNone(error)
        self.assertEqual(len(items),1)
    def test_rss_fallback_and_no_key_leak(self):
        from types import SimpleNamespace
        entry={'yt_videoid':'ABCDEFGHIJK','published_parsed':self.now.utctimetuple(),'title':'Verified title','link':'https://www.youtube.com/watch?v=ABCDEFGHIJK'}
        with patch.dict(c.os.environ,{'YOUTUBE_API_KEY':'secret-test'}),patch.object(c,'youtube_api',side_effect=ValueError('secret-test')),patch.object(c,'fetch',side_effect=[HTTPError('https://example.org',503,'Service unavailable',{},None),b'<xml>']),patch.object(c.feedparser,'parse',return_value=SimpleNamespace(entries=[entry])):
            name,items,error,method=c.read_channel(self.channel,{})
        self.assertEqual(method,'YouTube uploads RSS')
        self.assertIsNone(error)
        self.assertEqual(len(items),1)
    def test_total_outage_reports_key_not_configured(self):
        with patch.dict(c.os.environ,{'YOUTUBE_API_KEY':''}),patch.object(c,'fetch',side_effect=HTTPError('https://example.org',503,'Service unavailable',{},None)):
            name,items,error,method=c.read_channel(self.channel,{})
        self.assertEqual(method,'Unavailable')
        self.assertIn('HTTP 503',error)
        self.assertIn('key not configured',error)
        self.assertEqual(items,[])
    def test_official_kev_mirror(self):
        payload={'count':1,'vulnerabilities':[{'cveID':'CVE-2026-12345','vulnerabilityName':'Test entry','dateAdded':self.now.date().isoformat()}]}
        with patch.object(c,'fetch',side_effect=[HTTPError('https://example.org',503,'Unavailable',{},None),json.dumps(payload).encode()]):
            name,items,error,method=c.read_kev()
        self.assertEqual(method,'Official CISA mirror')
        self.assertIsNone(error)
        self.assertEqual(len(items),1)
    def test_api_publication_not_playlist_date(self):
        payloads=[{'items':[{'contentDetails':{'relatedPlaylists':{'uploads':'UUtest'}}}]},{'items':[{'snippet':{'title':'Example','publishedAt':'2026-12-27T00:00:00Z','resourceId':{'videoId':'ABCDEFGHIJK'}},'contentDetails':{'videoPublishedAt':'2026-11-25T00:00:00Z'}}]}]
        with patch.dict(c.os.environ,{'YOUTUBE_API_KEY':'test-only'}),patch.object(c,'fetch',side_effect=[json.dumps(x).encode() for x in payloads]):
            items=c.youtube_api(self.channel,self.channel['id'])
        self.assertEqual(items[0]['date'],'2026-11-25')

if __name__=='__main__':unittest.main()
