# AJ Study Hub (installable PWA)

Open https://amitkjoshi2025.github.io/Study-Tracker/hub/ from a regular browser. Install via a supported browser's own app menu on personal devices; installation is optional. An office asset must follow its administrator's device and network policies. No system software is required. The app caches selected public portal assets and data after access; current information requires internet access. Video files, authenticated requests, external API responses and personal data are not cached by the service worker.

The shared Mentor panel is attached to the existing tracker/intelligence pages. It supports:
- Claude Pro is the only AI engine. The portal prepares selected article, book, video, or resource context, and opens the private Mentor 3.1 Artifact. Paste the prepared prompt into its Question field, then Ask. The private Artifact link is stored only on this device and is never committed or included in URL parameters. First-time users configure it in Mentor settings. The Hub and floating launcher open AJ Mentor 3.1 directly; resource buttons open its supporting context and notes panel, not a separate AI engine. No ordinary Claude-chat shortcut is exposed.
- Native Claude read-aloud (including voice profiles, Airy + Buttery dialogue and 0.75×/0.80× rates) takes place inside the Artifact, subject to Claude usage and browser support. No embedded inference or automatic answer transfer. Browser speech synthesis and Kokoro playback are not offered by the Mentor; daily narration remains separate and unchanged.
- Dictation is optional and may use remote browser speech recognition with consent. The portal retains the technical glossary, local history, manual Claude answer import, notes, export and explicit opt-in private history sync.

The PWA uses the same site origin and current portal data. Existing infrastructure, cloud, security, task and intelligence seed data are not replaced. CI exercises the portal handoff and resource context with synthetic fixtures; authenticated Claude runtime playback is separate.

Cloud setup: https://amitkjoshi2025.github.io/Study-Tracker/mentor-cloud/setup.html


## Integrated infrastructure curriculum — 29 December 2026
The main Study Hub, previous narration engine, published videos, and existing single service worker are preserved. The Infrastructure tracker adds the 24-week architecture roadmap, 24 lab items, and the technology-first 95-entry source catalog (48 books, 32 courses, 15 references). The existing Hub links directly to the catalog and roadmap; its Mentor can retrieve the reviewed resource metadata and accepts selected resource context via Ask mentor buttons. The existing glossary is extended to 62 terms, learning depth and Career specialty, pronunciation-aware device speech, optional authenticated Whisper, and an explicit Save to study notes action. On non-tracker pages, notes wait locally for opening and syncing the relevant tracker. The actual cloud Worker still requires owner account setup; if already deployed, redeploy the new worker to enable Whisper. No live inference or actual device hardware is asserted from mocked tests.

## Six-track integration — 30 December 2026
- The Hub and each tracker link to all six domains. The read-only Hub progress view counts completed study-log items from this browser only; it does not combine or rewrite independent evidence scorecards or private stores.
- The task planner uses the shared public tracker directory and the existing foundation seed builder to load all six item lists. Task links and logged units work for Programming, AI/ML and Quantum Computing just as for the original tracks; completing a task does not complete a separate competency assessment.
- The integrated architecture & presales workbench has six explicitly fictional customer scenarios with deployment scope, integration patterns, risk/mitigation, discovery, commercial inputs and safe PoC acceptance. No actual buyer sizes, pricing or customer claims are implied.
- The Claude mentor can attach roadmap, project, comparison and cross-domain case context. In the three beginner tracks the prompt explicitly requests foundation-first explanation and safe examples. The Claude handoff uses the configured private Mentor 3.1 Artifact; daily video narration remains unchanged.
- The six-track editorial resource automation is scheduled independently every three days. The first scheduled occurrence is 1 January 2027 (9 AM IST); new source-backed entries remain candidates until personally selected.
