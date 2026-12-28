import sys
from pathlib import Path
import unittest
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import narration as n
from pronunciation import TERMS,normalize
from story import chunks,caption_segments,dialogue_segments
from vocabulary_watch import extract

class V3Tests(unittest.TestCase):
    def test_dictionary_and_context(self):
        self.assertGreaterEqual(len(TERMS),500)
        text='SRv6, BGP-LS, RoCEv2, NVMe-oF, RFC 9293, RFP, SMB, 802.1X, TLS 1.3, 10Gbps'
        spoken=n.speakable(text)
        for expected in ['S R version six','B G P L S','rocky version two','N V M E over fabrics','R F C 9293','R F P','S M B','eight oh two dot one X','T L S version 1.3','10 gigabits per second']:
            self.assertIn(expected,spoken)
        self.assertEqual(normalize('the primary control path'), 'the primary control path')
    def test_pace(self):
        self.assertLess(n.delivery_speed('Review B G P and 192 168 1 0','am_michael'),n.delivery_speed('A useful customer discussion.','am_michael'))
        self.assertLess(n.delivery_speed('A useful customer discussion.','am_michael'),1)
    def test_sentences_and_captions(self):
        source='First determine the application path. Then establish latency and packet loss. Finally verify the business requirements.'
        units=list(chunks(source))
        self.assertEqual(units,[source])
        cues=list(caption_segments([('Expert',source,9.5)],limit=55))
        self.assertAlmostEqual(sum(s for _,_,s in cues),9.5)
        self.assertEqual(' '.join(t for _,t,_ in cues),source)
    def test_context_followup_keeps_source(self):
        body=('The customer reported an issue with the existing access network. '*6)+' Discovery: '+('Ask about measurable service requirements. '*5)
        turns=dialogue_segments('market','Campus network',body,1)
        self.assertGreaterEqual(sum(r=='Host' for r,_ in turns),2)
        content=' '.join(t for r,t in turns if r=='Expert')
        self.assertEqual(content,' '.join(body.replace('Discovery:','For a discovery meeting, consider this:').split()))
    def test_unknown_candidates_require_evidence(self):
        data=[{'title':'New ABCXYZ system','url':'https://example.org/source','summary':'ABCXYZ and BGP are mentioned.'},{'summary':'ZZZZZZ not linked'}]
        result=extract(data)
        self.assertEqual([x['term'] for x in result],['ABCXYZ'])
        self.assertEqual(result[0]['status'],'needs human verification')
        self.assertEqual(result[0]['examples'][0]['url'],'https://example.org/source')
    def test_misaki_unavailable_falls_back(self):
        with patch.object(n,'_g2p_failed',{'en-us'}):
            self.assertIsNone(n.phonetic_input('hello','en-us'))
    def test_voice_order_unchanged(self):
        self.assertEqual(n.KOKORO_ORDER,('two-host-dialogue','af_heart','am_fenrir','bm_george','am_michael'))
if __name__=='__main__':unittest.main()
