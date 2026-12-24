# Redesign acceptance checks

Upstream Zephyrex21/ai-data-analyst-agent at 3c612a3, MIT. The reference run passed lint, build, 397 tests, 150 numeric checks, 15 plans, 116 local language cases, 26 graph cases and 17 release cases.

Compare sample sales totals, spreadsheet imports, card controls, provenance, saved history, Studio state and joins at 390, 768 and 1440 pixels. Verify hosted services independently of local checks.

## Redesign run

- Passed lint and production build. The Pyodide package emits browser compatibility notices during bundling.
- Passed 399 tests across 48 files. History error checks use a mocked Supabase client.
- Matched all baseline offline benchmark counts.
- Passed Chromium responsive checks at 390, 768 and 1440 pixels. The redesign test checks the North total of 361,540.22, evidence, empty search recovery, sorting, pagination, keyboard focus and retained Studio output at mobile and desktop sizes.
- Passed advanced, relational, graph, plan and memory browser checks. These runs serve the packaged DuckDB binaries locally and block or mock inference requests.
- The SQL limit message indicates when exactly 5,000 rows were returned. It does not assume that additional rows exist.
- Live model replies, authenticated history, Safari and physical-device testing remain unverified.

## Running the branch

Use Node 24, npm ci and npm run dev for local analysis. For the browser checks run npm run build, npm run preview and then node eval/redesign.cjs with Playwright Chromium installed. For hosted model requests set a provider key from .env.local.example in Vercel. See README_AUTH_SETUP.md for the optional account integration.
