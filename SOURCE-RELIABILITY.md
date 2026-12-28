# Source reliability

The collector never reports a failed source as live. A source that fails retains
its last verified 15 records even beyond ordinary retention. Original publication
dates stay unchanged. Source Health reports reachable / cache only / unavailable,
fetch and newly collected counts, retained count, retrieval method, last known
success and independently refreshed publisher alternatives. Backup links do not
claim that a YouTube upload was fetched.

## YouTube official API (strongly recommended)

The existing daily workflow already passes a repository Actions secret named
`YOUTUBE_API_KEY` to the collector. No workflow permissions changes are needed.

1. In Google Cloud Console, create or select a project and enable **YouTube Data API v3**.
2. Create an API key and restrict its API access to YouTube Data API v3.
3. In this repository, Settings → Secrets and variables → Actions → New repository
   secret, create `YOUTUBE_API_KEY` with the key as its value. Do not commit the
   key, paste it in a chat, or add it to a public client.
4. The next scheduled collection automatically uses the official API first
   (channel uploads playlist, not a broad search). If it fails, it tries
   channel RSS and uploads playlist RSS. If all fail, it retains the last
   verified records and displays the failure visibly.

Standard API quota is sufficient for these small read-only requests under
normal conditions. The public RSS feeds and publisher backups do not require
the key. No external unofficial proxies are used. No provider can guarantee
continuous availability.

## Independent feeds

Publisher and subject-matched sources are gathered separately, including the
PreSales Collective podcast feed. A CISA KEV JSON failure falls back to the
CISA-maintained official GitHub mirror. Publisher archive links are manual
resources, rather than a claim of automatic video ingestion.

## Regression tests

Run `python tests/collector_resilience_test.py`. These simulate failures and do
not spend API quota or use private keys. Check the live Actions collection
separately for end-to-end provider availability.
