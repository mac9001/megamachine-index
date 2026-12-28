# AGENTS.md: Megamachines Index

Rules for any agent (Claude, Gemini, other). Shared project knowledge, pipelines and tool gotchas live in **https://github.com/mac9001/agent-code** (start with its `AGENTS.md`, then `docs/sites/`). This file holds only what is specific to this repo.

## Working rules
- One open PR per repo: add to it instead of opening new ones, push rarely (every push triggers a build). Tell Maciej when the batch is ready; do not merge unless he says so.
- No secrets in git. Ask before spending credits, posting socially, or changing domains/DNS.
- Future AI/media assets: **dark backgrounds**, **no baked-in words** (English names only), and inspect generated images by eye before publishing.

## This repo
Normalized global atlas of 100 record-breaking megamachines across Land & Mining, Sea & Offshore, Air & Heavy Lift, Cranes & Rigging, Tunneling & Civil, Rail & Transport, and Energy & Industrial engineering. Vite + React + TypeScript + `d3-geo`/`topojson-client`/`world-atlas`, deployed as static assets on Cloudflare Workers (`wrangler.jsonc`, `name: "megamachine-index"`, `previews: {}`). Hub id: `megamachines`. Default `SITE_URL`: `https://megamachineindex.mainindex.fun`.

## Commands
`npm run db`, `dev`, `typecheck`, `lint`, `test`, `build`. Per-route OG/Twitter tags, canonicals, `sitemap.xml`, `robots.txt`, `404.html`, and JSON-LD `@graph` (`TechArticle`, `FAQPage`, `BreadcrumbList`) are generated in `scripts/prerender.mjs`.

## Dataset & Schema
Normalized CSV seeds live under `db/seed/`: `domains.csv` (7), `countries.csv`, `eras.csv` (6), `statuses.csv` (5), `machines.csv` (100 ranked megamachines), and `machine_crosslinks.csv`. `scripts/build-db.mjs` enforces foreign keys and `CHECK` constraints via Node 22 `node:sqlite`, computes mass/length/height/power rankings, and outputs `db/machines.sqlite` + `src/data/machines.json`.

## Env & Media
Build-time env: `SITE_URL`, `VITE_MEDIA_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_LANDMARK_SITE_URL`, `VITE_BRIDGE_SITE_URL`, `VITE_MOUNTAIN_SITE_URL`.
Target R2 bucket: `megamachine-index-media`. Proposed CDN: `https://megamachine.mainindex.fun` (wire via `VITE_MEDIA_URL`; `src/lib/media.ts` returns `null` when unset so zero broken `<img>` or `<video>` tags render).
About, Contact, Privacy, and Terms pages are included for AdSense readiness.
