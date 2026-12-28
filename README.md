# Megamachines Index

An open, normalized reference atlas of 100 record-breaking megamachines across Land & Mining, Sea & Offshore, Air & Heavy Lift, Cranes & Rigging, Tunneling & Civil, Rail & Transport, and Energy & Industrial engineering. Built with Vite, React 19, TypeScript, Node 22 `node:sqlite`, and Natural Earth `d3-geo` maps—featuring true-scale silhouette overlays, mass/lift equivalencies, side-by-side machine comparisons, and eight curated Top 10 lists.

Part of the [mainindex.fun](https://mainindex.fun) network.

## Commands
- `npm run db` — rebuild `db/machines.sqlite` and `src/data/machines.json` from `db/seed/*.csv`
- `npm run dev` — start Vite dev server
- `npm run typecheck` — run TypeScript type checks
- `npm run lint` — run `oxlint` across `src` and `scripts`
- `npm test` — run Vitest dataset validation tests
- `npm run build` — build client bundle + SSR prerender all routes, `sitemap.xml`, `robots.txt`, and `404.html`

## Env vars (optional, build-time)
`SITE_URL`, `VITE_MEDIA_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_LANDMARK_SITE_URL`, `VITE_BRIDGE_SITE_URL`, `VITE_MOUNTAIN_SITE_URL`.

Target R2 bucket: `megamachine-index-media` (CDN: `https://megamachine.mainindex.fun`, pending provisioning). When `VITE_MEDIA_URL` is unset, `src/lib/media.ts` returns `null` so zero broken media elements render.

## License
MIT © Maciej (mac9001).
