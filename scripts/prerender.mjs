import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SSR_OUT = path.join(ROOT, 'dist-ssr');
const SITE_URL = (process.env.SITE_URL || 'https://megamachineindex.mainindex.fun').replace(/\/$/, '');
const GTM_ID = process.env.GTM_ID || '';
const GA_ID = process.env.GA_ID || '';
const ADSENSE_CLIENT = process.env.ADSENSE_CLIENT || '';

function headExtra() {
  const out = [];
  if (GTM_ID) {
    out.push(
      `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');</script>`
    );
  }
  if (GA_ID) {
    out.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>`);
    out.push(
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>`
    );
  }
  if (ADSENSE_CLIENT) {
    out.push(
      `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>`
    );
  }
  return out.join('\n    ');
}

const BODY_EXTRA = GTM_ID
  ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
  : '';

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'machines.json'), 'utf8'));

await build({
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: 'dist-ssr',
    emptyOutDir: true,
  },
  logLevel: 'silent',
});

const entryUrl = pathToFileURL(path.join(SSR_OUT, 'entry-server.js')).href;
const { render } = await import(entryUrl);
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function fmtMeters(m) {
  if (m >= 1000) {
    const km = m / 1000;
    const mi = km * 0.621371;
    return `${km.toLocaleString('en-US', { maximumFractionDigits: 2 })} km (${mi.toLocaleString('en-US', { maximumFractionDigits: 2 })} mi)`;
  }
  const ft = Math.round(m * 3.28084);
  return `${m.toLocaleString('en-US', { maximumFractionDigits: 2 })} m (${ft.toLocaleString('en-US')} ft)`;
}

function fmtTons(t) {
  const st = Math.round(t * 1.10231);
  return `${t.toLocaleString('en-US', { maximumFractionDigits: 1 })} t (${st.toLocaleString('en-US')} short tons)`;
}

function fmtPower(mw) {
  if (mw === null || mw === undefined) return 'N/A';
  const hp = Math.round(mw * 1341.02);
  return `${mw.toLocaleString('en-US', { maximumFractionDigits: 2 })} MW (${hp.toLocaleString('en-US')} hp)`;
}

function writeRoute(routePath, title, description, extra = {}) {
  const appHtml = render(routePath);
  const canonical = `${SITE_URL}${routePath}`;
  let html = template.replace('<!--app-html-->', appHtml);
  const meta = [
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  ];
  if (extra.jsonLd) {
    meta.push(
      `<script type="application/ld+json">${JSON.stringify(extra.jsonLd).replaceAll('<', '\\u003c')}</script>`
    );
  }
  html = html.replace('<!--head-extra-->', [...meta, headExtra()].filter(Boolean).join('\n    '));
  html = html.replace('<!--body-extra-->', BODY_EXTRA);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(description)}" />\n    <link rel="canonical" href="${escapeHtml(canonical)}" />`
  );
  const rel = routePath === '/' ? 'index.html' : path.join(routePath.slice(1), 'index.html');
  const outPath = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
}

const domainsMap = new Map(data.domains.map((d) => [d.id, d]));
const erasMap = new Map(data.eras.map((e) => [e.id, e]));
const statusesMap = new Map(data.statuses.map((s) => [s.id, s]));

const LIST_ROUTES = [
  ['heaviest-land-machines', 'Heaviest Self-Propelled Land Machines — Top 10'],
  ['longest-vehicles-vessels', 'Longest Vehicles & Vessels — Top 10'],
  ['highest-power-output', 'Highest Power Output Engines & Turbines — Top 10'],
  ['greatest-heavy-lift', 'Greatest Heavy-Lift Cranes & Ships — Top 10'],
  ['largest-aircraft', 'Largest Aircraft Ever Built — Top 10'],
  ['giant-tunnel-borers', 'Giant Tunnel Boring Machines — Top 10'],
  ['super-heavy-haul-trucks', 'Super-Heavy Haul Trucks — Top 10'],
  ['largest-container-cruise', 'Largest Container & Cruise Ships — Top 10'],
];

const routes = [
  {
    path: '/',
    title: 'Megamachines Index — World Record-Breaking Engineering Atlas & Specs',
    description: `Explore ${data.counts.machines} real-world record-breaking megamachines across ${data.counts.domains} domains and ${data.counts.countries} nations with true-scale SVG overlays and Natural Earth maps.`,
  },
  {
    path: '/machines/',
    title: 'All Megamachines — Complete Directory | Megamachines Index',
    description: `Filter and sort all ${data.counts.machines} excavators, offshore cranes, ships, aircraft, TBMs, trains, and energy titans by domain, nation, era, status, mass, length, height, and power.`,
  },
  {
    path: '/compare/',
    title: 'Compare Megamachines — Head-to-Head Spec Tool | Megamachines Index',
    description: 'Side-by-side comparison of any two megamachines across length, height, operating mass, payload or lift capacity, megawatts, and proportional SVG profiles.',
  },
  {
    path: '/lists/',
    title: 'Top 10 Megamachine Lists — Curated Rankings | Megamachines Index',
    description: 'Eight curated Top 10 lists spanning heaviest land machines, longest vehicles, highest power output, heavy-lift cranes, giant TBMs, haul trucks, aircraft, and ships.',
  },
  {
    path: '/about/',
    title: 'About Megamachines Index — Methodology & Sources',
    description: 'How Megamachines Index compiles normalized SQLite specifications, true-scale SVG overlays, and mass/lift equivalencies across 100 record-breaking machines.',
  },
  {
    path: '/contact/',
    title: 'Contact Megamachines Index',
    description: 'Submit factual spec corrections, updated operational statuses, or nominations for Megamachines Index.',
  },
  {
    path: '/privacy/',
    title: 'Privacy Policy — Megamachines Index',
    description: 'Privacy Policy for Megamachines Index.',
  },
  {
    path: '/terms/',
    title: 'Terms of Use — Megamachines Index',
    description: 'Terms of Use for Megamachines Index.',
  },
];

for (const [id, title] of LIST_ROUTES) {
  routes.push({
    path: `/lists/${id}/`,
    title: `${title} | Megamachines Index`,
    description: `Explore the ${title} ranking derived from Megamachines Index’s normalized database of ${data.counts.machines} record-breaking machines.`,
  });
}

for (const d of data.domains) {
  routes.push({
    path: `/domains/${d.id}/`,
    title: `${d.name} Megamachines — Megamachines Index`,
    description: d.description,
  });
}

for (const c of data.countries) {
  routes.push({
    path: `/countries/${c.id}/`,
    title: `${c.name} Megamachines — Megamachines Index`,
    description: `Record-breaking megamachines built in or flagged to ${c.name} with verified dimensions, power output, coordinates, and engineering notes.`,
  });
}

for (const e of data.eras) {
  routes.push({
    path: `/eras/${e.id}/`,
    title: `${e.name} Megamachines — Megamachines Index`,
    description: e.description,
  });
}

for (const st of data.statuses) {
  routes.push({
    path: `/statuses/${st.id}/`,
    title: `${st.name} Megamachines — Megamachines Index`,
    description: st.description,
  });
}

for (const m of data.machines) {
  const domain = domainsMap.get(m.domain_id);
  const era = erasMap.get(m.era_id);
  const status = statusesMap.get(m.status_id);

  const faqEntities = [
    {
      '@type': 'Question',
      name: `Who built ${m.name} and when was it introduced?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${m.name} was built by ${m.manufacturer} (${m.country_name}) and introduced in ${m.year_introduced}, placing it in the ${era?.name ?? m.era_id} era. Its primary build or operating site is ${m.location_label}.`,
      },
    },
    {
      '@type': 'Question',
      name: `How large and heavy is ${m.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${m.name} measures ${fmtMeters(m.length_m)} long, ${fmtMeters(m.width_m)} wide, and ${fmtMeters(m.height_m)} tall, with a recorded primary mass of ${fmtTons(m.mass_tons)} (ranking #${m.mass_rank} overall in Megamachines Index).`,
      },
    },
    {
      '@type': 'Question',
      name: `What engineering record does ${m.name} hold?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: m.record_note,
      },
    },
    {
      '@type': 'Question',
      name: `What is ${m.name}’s power rating and lifting or payload capacity?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${m.power_mw !== null ? `Installed power output is rated at ${fmtPower(m.power_mw)} (#${m.power_rank} among powered machines in the atlas). ` : 'No single prime-mover megawatt rating is published for this structure. '}${m.payload_or_lift_tons !== null ? `Its rated single lift, cargo, or payload capacity is ${fmtTons(m.payload_or_lift_tons)}.` : 'Its primary metric is continuous throughput or structural scale rather than discrete lifting tonnage.'}`,
      },
    },
    {
      '@type': 'Question',
      name: `What is the current operational status of ${m.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${m.name} is currently classified as ${status?.name ?? m.status_id} inside the ${domain?.name ?? m.domain_name} domain.`,
      },
    },
    {
      '@type': 'Question',
      name: `How does ${m.name} compare to everyday objects in scale?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `At ${m.length_m} m long, it spans ${(m.length_m / 4.7).toFixed(1)} mid-size sedans parked bumper to bumper, ${(m.length_m / 12).toFixed(1)} city buses, or ${(m.length_m / 105).toFixed(2)} regulation football fields. By mass, it equals roughly ${Math.round(m.mass_tons / 1.5).toLocaleString('en-US')} sedans or ${(m.mass_tons / 183).toLocaleString('en-US', { maximumFractionDigits: 2 })} empty Boeing 747 airliners.`,
      },
    },
  ];

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Megamachines Index', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: domain?.name ?? m.domain_name, item: `${SITE_URL}/domains/${m.domain_id}/` },
    { '@type': 'ListItem', position: 3, name: m.country_name, item: `${SITE_URL}/countries/${m.country_id}/` },
    { '@type': 'ListItem', position: 4, name: m.name, item: `${SITE_URL}/machines/${m.id}/` },
  ];

  routes.push({
    path: `/machines/${m.id}/`,
    title: `${m.name} — Specs, True-Scale Size, Map & Records | Megamachines Index`,
    description: `${m.name} (${m.manufacturer}, ${m.year_introduced}): ${fmtTons(m.mass_tons)}, ${fmtMeters(m.length_m)} long, ${m.power_mw !== null ? `${m.power_mw} MW` : domain?.name}. ${m.summary}`.slice(0, 160),
    extra: {
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'TechArticle',
            headline: `${m.name} Engineering Specifications & Scale Dossier`,
            name: m.name,
            description: m.summary,
            url: `${SITE_URL}/machines/${m.id}/`,
            about: {
              '@type': 'Thing',
              name: m.name,
              sameAs: m.wikipedia_slug ? `https://en.wikipedia.org/wiki/${m.wikipedia_slug}` : undefined,
            },
            author: {
              '@type': 'Organization',
              name: 'Megamachines Index',
              url: SITE_URL,
            },
            publisher: {
              '@type': 'Organization',
              name: 'mainindex.fun',
              url: 'https://mainindex.fun',
            },
          },
          {
            '@type': 'FAQPage',
            mainEntity: faqEntities,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbItems,
          },
        ],
      },
    },
  });
}

for (const r of routes) {
  writeRoute(r.path, r.title, r.description, r.extra);
}

fs.copyFileSync(path.join(DIST, 'index.html'), path.join(DIST, '404.html'));
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`, 'utf8');
const sitemapUrls = routes
  .map((r) => `  <url><loc>${escapeHtml(`${SITE_URL}${r.path}`)}</loc></url>`)
  .join('\n');
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`,
  'utf8'
);

fs.rmSync(SSR_OUT, { recursive: true, force: true });
console.log(`Prerendered ${routes.length} routes + sitemap.xml + robots.txt + 404.html.`);
