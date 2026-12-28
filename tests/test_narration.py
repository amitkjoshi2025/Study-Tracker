import importlib
import pathlib
import sys
import tempfile
import unittest
from unittest.mock import patch
import wave
import array
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/'scripts'))
import narration as n

class FakeVoice:
    def synthesize_wav(self, text, w, syn_config=None):
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(n.RATE)
        w.writeframes(array.array('h',[500,-500]*11025).tobytes())

class NarrationTests(unittest.TestCase):
    def setUp(self):
        n._failed.clear();n._engine=None;n.reset_voice_usage()
    def test_acronyms_and_identifiers(self):
        t=n.speakable("RFP, SD-WAN, SASE, IPv6, CVE-2026-12345, 802.1X, 10Gbps, 95%.")
        for expected in ('R F P','S D WAN','sassy','I P version six','C V E two zero two six, one two three four five','eight oh two dot one X','10 gigabits per second','95 percent'):
            self.assertIn(expected,t)
    def test_captions_unchanged(self):
        original="Review https://example.com and AI."
        self.assertEqual(n.speakable(original),"Review and A I.")
        self.assertEqual(original,"Review https://example.com and AI.")
    def test_blank_rejected(self):
        with self.assertRaises(ValueError):n.speak("https://example.com",pathlib.Path('not-created.wav'))
    def test_cached_primary_and_pause(self):
        with tempfile.TemporaryDirectory() as d, patch.object(n,'VOICE','john.onnx'), patch.object(n,'BACKUP','backup.onnx'), patch.object(n,'_load_model',return_value=(FakeVoice(),None)) as load:
            a=pathlib.Path(d)/'one.wav';b=pathlib.Path(d)/'two.wav'
            self.assertAlmostEqual(n.speak('Welcome.',a),1.18,places=2)
            self.assertAlmostEqual(n.speak('Ready?',b),1.23,places=2)
            self.assertEqual(load.call_count,1)
            self.assertEqual(n.voice_info(),'Piper john')
    def test_neural_fallback_no_repeated_failure(self):
        with tempfile.TemporaryDirectory() as d, patch.object(n,'VOICE','primary.onnx'), patch.object(n,'BACKUP','backup.onnx'), patch.object(n,'_load_model',side_effect=[RuntimeError('model unavailable'),(FakeVoice(),None)]) as load:
            for i in range(2): n.speak('Welcome.',pathlib.Path(d)/f'{i}.wav')
            self.assertEqual(load.call_count,2)
            self.assertEqual(n.voice_info(),'Piper backup')
    def test_espeak_fallback(self):
        def fake_run(args,**kwargs):
            raw=pathlib.Path(args[args.index('-w')+1])
            with wave.open(str(raw),'wb') as w: FakeVoice().synthesize_wav('',w)
        with tempfile.TemporaryDirectory() as d, patch.object(n,'VOICE',''),patch.object(n,'BACKUP',''),patch.object(n.subprocess,'run',side_effect=fake_run):
            self.assertGreater(n.speak('Welcome.',pathlib.Path(d)/'a.wav'),1)
            self.assertEqual(n.voice_info(),'eSpeak NG fallback')
    def test_invalid_silent_clip(self):
        with tempfile.TemporaryDirectory() as d:
            path=pathlib.Path(d)/'silent.wav'
            with wave.open(str(path),'wb') as w:
                w.setnchannels(1);w.setsampwidth(2);w.setframerate(n.RATE);w.writeframes(b'\x00\x00'*n.RATE)
            with self.assertRaises(ValueError):n._validate(path)
if __name__=='__main__':unittest.main()
