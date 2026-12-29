# Free offline narration: Kokoro storytelling

The video pipeline uses Kokoro-82M locally on the public repository's standard GitHub-hosted runner. No hosted TTS calls, API key or paid voice subscription are required. Model source: https://huggingface.co/hexgrad/Kokoro-82M (Apache 2.0). ONNX runtime and weights: https://github.com/thewh1teagle/kokoro-onnx.

The preferred narration mode and automatic voice fallback are, in order:

1. Two-host dialogue: the host uses `af_heart`; the subject expert uses `am_fenrir`.
2. `af_heart`
3. `am_fenrir`
4. `bm_george`
5. `am_michael`

After all Kokoro voices fail, or if their shared model cannot load, the engine uses offline Piper John, Piper LJSpeech, then eSpeak NG. Once generation advances to a fallback, subsequent clips in the same process use that mode. A fallback single voice reads both dialogue roles. Actual voices and engines are recorded in video metadata.

All daily and weekly briefings share `scripts/narration.py` and `scripts/story.py`. The host introduces context and asks chapter-specific questions; the expert delivers source-based details. The narration adds conversational transitions but does not invent findings. Technical abbreviation expansion, source links and original written chapter data are retained. Audio clips are validated, normalized, and aligned with captions using measured durations. Subjective listening quality and challenging technical pronunciation still require listener review.

The sample is available at `latest/video/narration-preview.mp3`, with transcript and engine metadata in `latest/video/narration-preview.json`. The 07:00 IST daily start and weekly domain-video schedule remain unchanged; the longer neural synthesis may delay publication and the runner has a 75-minute job timeout. Existing videos are retained if regeneration fails.

Run tests with `python -m unittest discover -s tests -p test_narration.py`. No ElevenLabs key is used; the repository owner can delete or revoke any unused test key.

## V3 professional consultant delivery (previous release)

V3 maintains the approved fallback order and introduces a curated technical speech lexicon (`scripts/pronunciation.py`), optional Misaki phonetic input with tokenizer fallback, technical-density-dependent pace, longer speech units, and context-led host follow-ups. No new factual claims are inserted into the expert text. The measured audio unit boundaries remain exact; shorter visual captions use estimated internal timing. The model weights are unchanged.

The daily `scripts/vocabulary_watch.py` produces `latest/data/pronunciation-review.json` with evidence-linked unfamiliar terms. They are candidates, not verified new dictionary entries. Review their meaning and pronunciation against authoritative references before promoting them. The goal is 1,000 reviewed forms; the initial curated lexicon does not claim independent verification of every pronunciation.

The **Voice preview** at `latest/intelligence/voice-lab.html` provides the 3–5 minute target consultant demo, shared-script male auditions (Michael, Fenrir, George), and the vocabulary review queue. Auditions are comparisons only, not changes to production priority. Actual pronunciation engine and narration profile appear in metadata. Subjective listening and technical pronunciation require human validation.


## V4: Heart + Fenrir, continuous technical vocabulary
The preferred dialogue now uses Heart and Fenrir for every regenerated briefing
and the optional browser Kokoro mentor. The existing single-voice fallback order
is unchanged. Live mentor read-aloud uses the actual question as the host turn,
followed by the retained answer in expert voice; no extra AI call is needed.
The browser and the offline video pipeline share the same curated pronunciation
dictionary (generated from scripts/pronunciation.py). The initial dictionary now
covers over 1,300 technical speech forms across infrastructure, wireless, security,
cloud, AI, pre-sales and industry verticals. These are editorial readings, not
1,300 individually listener-verified pronunciations.

Every scheduled daily collection at 07:00 IST updates the source corpus and
pronunciation report. Explicit new initialisms can be safely added as letter
readings when stated in an authoritative source or matching evidence from two
publishers. Learned terms are bounded, persist across runs, include source links,
and cannot override curated speech rules. Ambiguous, word-like, or unsupported
terms stay in the review queue. The browser refreshes retrieved evidence and
speech rules every 15 minutes on demand. Neither the cloud language model nor
Kokoro neural weights are retrained; this is evidence refresh and pronunciation
adaptation, with no additional hosted model usage or paid service.
The voice preview and media rebuild run on the V4 deployment; existing recordings
remain available until replacement files have published successfully.
