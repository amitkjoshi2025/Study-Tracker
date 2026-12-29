import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from pronunciation import CURATED_TERMS,validated_daily_rules,normalize
from vocabulary_watch import advance
import narration as n
class VoiceV4(unittest.TestCase):
    def test_pair_and_lexicon(self):
        self.assertEqual(n.HOST_PAIR,{'Host':'af_heart','Expert':'am_fenrir'})
        self.assertGreaterEqual(len(CURATED_TERMS),1000)
        self.assertEqual(n.speakable('PQC, EIGRP, QLoRA and FHIR'),'P Q C, E I G R P, Q low rah and fire')
    def test_evidence_learning(self):
        records=[{'title':'Experimental Quantum Link (EQL)','url':'https://www.rfc-editor.org/info/draft'},
                 {'title':'New Unknown Protocol (NUP)','url':'https://blog.example.com/a'},
                 {'title':'Network Resource Verification (NRV)','url':'https://vendor.example.com/a'},
                 {'title':'Network Resource Verification (NRV)','url':'https://research.example.com/b'},
                 {'title':'Unrelated words (ZZZ)','url':'https://www.nist.gov/test'}]
        data=advance(records,{},'2026-12-29')
        self.assertEqual(set(data['new']),{'EQL','NRV'})
        self.assertEqual(validated_daily_rules(data),{'EQL':'E Q L','NRV':'N R V'})
        self.assertEqual(advance([],data,'2026-12-30')['terms'],data['terms'])
        self.assertFalse(advance([],data,'2026-12-30')['new'])
        self.assertEqual(validated_daily_rules({'terms':{'BGP':{'status':'evidence-linked initialism'},'ZZZ':{'status':'unreviewed'},'abc':{'status':'evidence-linked initialism'}}}),{})
    def test_ambiguous_ordinary_words_unchanged(self):
        self.assertEqual(normalize('The customer asked about MAY and NEW supplies.'),'The customer asked about MAY and NEW supplies.')
if __name__=='__main__':unittest.main()
