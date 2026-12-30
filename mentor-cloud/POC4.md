# AJ Mentor 4.0 PoC evidence connector

This branch is separate from main. Do not replace the production worker or change the 3.1 artifact.

`claude-mcp-poc.mjs` adds two read-only tools:
- `lookup_portal_url`: exact normalized public portal URL match, explicitly marked indexed excerpt. Tracking parameters and fragments are removed, meaningful query parameters are retained.
- `fetch_public_article`: bounded original-source evidence on explicitly supported public HTTPS paths (Dealroom news and RFC Editor RFC pages), subject to source terms and robots policy. No redirects, arbitrary domains, credentials, private hosts, query strings, login, paywall or access-control bypass. HTML requires the Cloudflare HTMLRewriter runtime and article paragraph markup. Even successful extracts are labelled partial.

## Test
`node tests/claude-mcp-poc.test.mjs`
Tests use simulated HTTP responses, not live origin requests; HTMLRewriter and Cloudflare free-tier CPU limits still require deployment tests. The existing GitHub daily dataset dated 2026-12-30 contains the exact Dealroom URL (market record dated 2026-12-21).

## Deployment boundary
Create a **new** free-tier Worker only, with the PoC module as its script and a new private MCP_SECRET binding (at least 24 characters, never committed). No production Worker edits, billing upgrades, or public proxy. Check /health and verify authenticated JSON-RPC tools/list, then add the isolated endpoint as an approved Claude custom connector using a supported authentication flow. Do not assume that the bearer authentication method works with every Claude client. Authorize only read-only tools. Verify real HTTPS fetch, robots handling, source extraction and response status, then connect the 4.0 Artifact to the new tool explicitly. Keep the existing portal search and manual excerpt fallback if approval or source access fails. Do not merge this branch or deploy production until PoC acceptance.
