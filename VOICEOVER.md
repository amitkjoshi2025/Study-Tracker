# Free offline narration

No hosted TTS requests or subscription are used by the video pipeline. The preferred voice is Piper `en_US-john-medium`, a US English male voice whose source recordings are documented as public domain: https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/john/medium/MODEL_CARD. The existing LJSpeech Piper model and eSpeak NG provide fallback if the preferred model is unavailable or fails validation. Voice models are downloaded during CI; inference is local on the runner.

All daily and weekly briefings share `scripts/narration.py`. It expands technical abbreviations for speech without changing written captions, uses a cached neural model, gently slows delivery, adds short rhetorical rests, validates non-silent mono PCM, and applies consistent output loudness during rendering. Each video's JSON reports the actual engine(s) used. No synthetic voice is an exact Darian reproduction. Subjective voice quality and difficult technical pronunciation should be reviewed by a listener. Incident chapter captions remain estimated from chapter durations; the daily page videos use actual clip durations.

A short preview is generated at `latest/video/narration-preview.mp3` with its transcript and voice metadata in `latest/video/narration-preview.json`. The normal 07:00 IST schedule and weekly domain-video schedule are unchanged. The deployment commit requests one refresh of all videos.

Run local tests with `python -m unittest discover -s tests -p test_narration.py`. The ElevenLabs test workflow is removed; the account owner can also delete the unused ELEVENLABS_API_KEY repository secret and revoke the test key on ElevenLabs if desired.
