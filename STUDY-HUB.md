# AJ Study Hub (installable PWA)

Open https://amitkjoshi2025.github.io/Study-Tracker/hub/ from a regular browser. Install via a supported browser's own app menu on personal devices; installation is optional. An office asset must follow its administrator's device and network policies. No system software is required. The app caches selected public portal assets and data after access; current information requires internet access. Video files, authenticated requests, external API responses and personal data are not cached by the service worker.

The shared Mentor panel is attached to the existing tracker/intelligence pages. It supports:
- Source-linked reference search over the current daily/news, incident, OEM, pre-sales and customer data, plus a curated technical glossary. Reference mode is explicitly not a generative model.
- Explicitly selected text, pasted excerpts, and the current chapter of published portal videos. No unrestricted external browser reads or third-party video transcript downloads.
- Optional Cloudflare Workers AI connection within the Workers Free allowance. Deployment requires the owner's Cloudflare account, AI binding and private secret. No key is committed. Keep the account Free and do not enable prepaid billing. The prepared worker only runs the selected model and fails closed on unauthorized requests.
- Optional browser-native AI or a small WebLLM model in a separate worker. Requires an explicit model-download authorization and compatible hardware. No automatic downloads on an office device.
- Speech-to-text via supported device/browser speech recognition (may use remote processing, with consent), device speech synthesis, and optional browser-local Kokoro model with the existing pronunciation map.
- Locally saved history, export, and explicit opt-in history synchronization with the existing private GitHub data repo. The existing token and tracker sync configuration are preserved. Never use public storage for personal records. The cloud access secret is held in memory or, if explicitly selected, the current tab's session storage only.

The PWA uses the same site origin and current portal data. Existing infrastructure, cloud, security, task and intelligence seed data are not replaced. The optional model downloads and real cloud inference require device/account validation; the CI tests exercise UI and reference mode with synthetic fixtures, plus the gateway with mocked AI inference.

Cloud setup: https://amitkjoshi2025.github.io/Study-Tracker/mentor-cloud/setup.html


## Integrated infrastructure curriculum — 29 December 2026
The main Study Hub, previous narration engine, published videos, and existing single service worker are preserved. The Infrastructure tracker adds the 24-week architecture roadmap, 24 lab items, and the technology-first 95-entry source catalog (48 books, 32 courses, 15 references). The existing Hub links directly to the catalog and roadmap; its Mentor can retrieve the reviewed resource metadata and accepts selected resource context via Ask mentor buttons. The existing glossary is extended to 62 terms, learning depth and Career specialty, pronunciation-aware device speech, optional authenticated Whisper, and an explicit Save to study notes action. On non-tracker pages, notes wait locally for opening and syncing the relevant tracker. The actual cloud Worker still requires owner account setup; if already deployed, redeploy the new worker to enable Whisper. No live inference or actual device hardware is asserted from mocked tests.

## Six-track integration — 30 December 2026
- The Hub and each tracker link to all six domains. The read-only Hub progress view counts completed study-log items from this browser only; it does not combine or rewrite independent evidence scorecards or private stores.
- The task planner uses the shared public tracker directory and the existing foundation seed builder to load all six item lists. Task links and logged units work for Programming, AI/ML and Quantum Computing just as for the original tracks; completing a task does not complete a separate competency assessment.
- The integrated architecture & presales workbench has six explicitly fictional customer scenarios with deployment scope, integration patterns, risk/mitigation, discovery, commercial inputs and safe PoC acceptance. No actual buyer sizes, pricing or customer claims are implied.
- The Claude mentor can attach roadmap, project, comparison and cross-domain case context. In the three beginner tracks the prompt explicitly requests foundation-first explanation and safe examples. The existing Claude handoff and voice workflow remain unchanged.
- The six-track editorial resource automation is scheduled independently every three days. The first scheduled occurrence is 1 January 2027 (9 AM IST); new source-backed entries remain candidates until personally selected.
