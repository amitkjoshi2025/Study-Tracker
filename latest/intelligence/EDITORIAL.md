# Evidence review workflow

Daily GitHub Actions collects feeds at 07:00 IST, builds the shortlist and incident register, and creates the video. An editor can update these public research files **without** editing private user data:
- incident-editorial.json: preserve stable IDs; use a new ID for a distinct incident. Record organization, aliases, vertical, first public report, last review, profile, evidence level, facts, unknowns, and dated source links. Use a primary statement or reliable secondary reporting; never present a headline as a confirmed root cause. Mark historical cases. Avoid actionable exploit details, alleged leaked personal information, credential material and unverified technical indicators.
- catalog.json: add only traceable vendor/customer case studies; include actual documented requirements and outcomes, leave size/scope unknown when not established. Date the review; preserve previous entries. No invented numbers.
- oem.json: source official vendor documentation; separate documented capabilities from fit hypotheses; do not invent pricing, rankings or unpublished functionality.

At 7, 14, 30 and 60 days from first report, recheck original and reputable independent sources. Unresolved findings remain unknown. Related organization headlines are leads, not verified incident linkage. An editor updates last_reviewed only after conducting a search. No new evidence should be explicitly stated in facts/unknowns as appropriate.
The workflow stores only public incident metadata, not live customer telemetry. Any real customer alerting requires a separately approved SIEM/SOC integration. Videos are synthetic presenter-led, not human avatars; captions use estimated per-sentence timing for the long edition.
