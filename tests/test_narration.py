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
        n._kokoro=None;n._kokoro_index=0;n._kokoro_unavailable=False
        for name in ('KOKORO_MODEL','KOKORO_VOICES'):
            patcher=patch.object(n,name,'');patcher.start();self.addCleanup(patcher.stop)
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
    def test_kokoro_two_hosts(self):
        def fake_render(model,text,voice,path):
            with wave.open(str(path),'wb') as w:FakeVoice().synthesize_wav(text,w)
        with tempfile.TemporaryDirectory() as d,patch.object(n,'KOKORO_MODEL','model.onnx'),patch.object(n,'KOKORO_VOICES','voices.bin'),patch.object(n,'_load_kokoro',return_value=object()),patch.object(n,'_render_kokoro',side_effect=fake_render) as render:
            n.speak('Question?',pathlib.Path(d)/'host.wav',speaker='Host')
            n.speak('Answer.',pathlib.Path(d)/'expert.wav',speaker='Expert')
            self.assertEqual([x.args[2] for x in render.call_args_list],['af_heart','am_michael'])
            self.assertIn('two-host-dialogue',n.voice_info())
    def test_exact_kokoro_fallback_order(self):
        seen=[]
        def fake_render(model,text,voice,path):
            seen.append(voice)
            if len(seen)<5:raise RuntimeError('mock voice failure')
            with wave.open(str(path),'wb') as w:FakeVoice().synthesize_wav(text,w)
        with tempfile.TemporaryDirectory() as d,patch.object(n,'KOKORO_MODEL','model.onnx'),patch.object(n,'KOKORO_VOICES','voices.bin'),patch.object(n,'_load_kokoro',return_value=object()),patch.object(n,'_render_kokoro',side_effect=fake_render):
            n.speak('Answer.',pathlib.Path(d)/'expert.wav',speaker='Expert')
            self.assertEqual(seen,['am_michael','af_heart','am_fenrir','bm_george','am_michael'])
            n.speak('Next.',pathlib.Path(d)/'next.wav',speaker='Host')
            self.assertEqual(seen[-1],'am_michael')
            self.assertEqual(n.voice_info(),'Kokoro am_michael')
    def test_all_kokoro_modes_fail_then_piper(self):
        with tempfile.TemporaryDirectory() as d,patch.object(n,'KOKORO_MODEL','model.onnx'),patch.object(n,'KOKORO_VOICES','voices.bin'),patch.object(n,'_load_kokoro',return_value=object()),patch.object(n,'_render_kokoro',side_effect=RuntimeError('failed')) as k,patch.object(n,'VOICE','john.onnx'),patch.object(n,'BACKUP',''),patch.object(n,'_load_model',return_value=(FakeVoice(),None)):
            n.speak('Answer.',pathlib.Path(d)/'a.wav')
            self.assertEqual(k.call_count,5)
            self.assertEqual(n.voice_info(),'Piper john')
    def test_model_load_failure_skips_shared_weights(self):
        with tempfile.TemporaryDirectory() as d,patch.object(n,'KOKORO_MODEL','model.onnx'),patch.object(n,'KOKORO_VOICES','voices.bin'),patch.object(n,'_load_kokoro',side_effect=RuntimeError('broken model')) as k,patch.object(n,'VOICE','john.onnx'),patch.object(n,'BACKUP',''),patch.object(n,'_load_model',return_value=(FakeVoice(),None)):
            for i in range(2):n.speak('Answer.',pathlib.Path(d)/f'{i}.wav')
            self.assertEqual(k.call_count,1)
            self.assertEqual(n.voice_info(),'Piper john')
    def test_dialogue_keeps_evidence_and_actual_duration(self):
        from story import dialogue_segments
        source='The buyer reported 30 days of downtime. The deadline is 5 January 2027.'
        segments=dialogue_segments('presales','Procurement example',source,2)
        self.assertEqual(segments[0][0],'Host')
        self.assertEqual(' '.join(t for role,t in segments if role=='Expert'),source)
        with tempfile.TemporaryDirectory() as d,patch.object(n,'VOICE','john.onnx'),patch.object(n,'BACKUP',''),patch.object(n,'_load_model',return_value=(FakeVoice(),None)):
            path=pathlib.Path(d)/'dialogue.wav'
            secs,turns=n.speak_dialogue('presales','Procurement example',source,2,False,path)
            self.assertEqual(turns[0][0],'Host')
            self.assertAlmostEqual(secs,sum(x[2] for x in turns),places=3)
            self.assertEqual(len(turns),3)
if __name__=='__main__':unittest.main()
