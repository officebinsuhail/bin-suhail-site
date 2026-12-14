// Generates one page per flagship product from the catalogue embedded in
// products.html, so the copy on a product page and the card in the collection
// can never disagree.
//
//   node tools/products.mjs
//
// Writes <id>.html at the repository root (the site is served flat, so pages
// cannot live in a subfolder without breaking every relative asset path) and
// refreshes their entries in sitemap.xml.
//
// What is generated from data: brand, model, category, description, the three
// highlights and the film. What is authored in this file: the headline, the
// "who it suits" and "what we confirm" copy, and the sector links. Nothing
// here invents a specification, price, stock level or delivery time.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { SITE } from './site.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LAST_MOD = '2026-11-30';
const COMPANY = 'Bin Suhail Office Equipment Trading LLC';
const PHONE = '+971 4 2727 105';
const EMAIL = 'info@binsuhail.ae';
const WHATSAPP = '971555791175';

/* ---------- shell: header/footer are sliced from careers.html ---------- */

const base = readFileSync(path.join(ROOT, 'careers.html'), 'utf8');
const bodyTop = base.slice(base.indexOf('<body'), base.indexOf('</header>') + '</header>'.length);
const footerTail = base.slice(base.indexOf('<footer class="ftr">'));

function grab(re, src = base) {
  const m = src.match(re);
  if (!m) throw new Error('missing block: ' + re);
  return m[0];
}
/* The catalogue is a shared, cacheable file rather than 9 KB inlined on every page. */
const catalogScript = '<script>document.documentElement.classList.add(\'js\');</script>\n<script src="./catalog.js" defer></script>';

/* ---------- catalogue (single source of truth) ---------- */

const catalog = JSON.parse(
  readFileSync(path.join(ROOT, 'catalog.js'), 'utf8').match(/window\.BS_CATALOG=(\[[\s\S]*\]);/)[1]
);
const byId = new Map(catalog.map((p) => [p.id, p]));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ARROW = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const PLAY = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/></svg>';

/* ---------- authored copy, one entry per page ---------- */

const pages = [
  {
    id: 'ih-110',
    headline: 'A teller-line counter with <span class="grad">Hitachi image processing behind it.</span>',
    lede:
      'Built for branches that count the same notes every day and need the sensor to be right the first time. Supplied, installed and serviced by our own team in Dubai.',
    suits: [
      'Bank branches counting single-currency stacks at the teller line or in the back office.',
      'Cash offices that need the count and the authenticity check in one pass.',
      'Teams that would rather monitor machine health remotely than wait for a breakdown call.',
    ],
    checks: [
      'Your currencies and series. Not every model reads every series, and we confirm coverage model by model before quoting.',
      'Peak-hour volume rather than average daily volume — a branch is judged at 4pm on a Thursday.',
      'Whether counts need to be exported or printed for end-of-day reconciliation.',
    ],
    industries: [
      ['Banks & financial institutions', './banks.html'],
      ['Cash centres & cash-in-transit', './cash-centres.html'],
    ],
  },
  {
    id: 'xpecto',
    headline: 'Mixed stacks, <span class="grad">counted in one pass.</span>',
    lede:
      'Multi-currency counting with simultaneous counterfeit detection, for counters that receive several currencies before lunch and cannot pre-sort by hand.',
    suits: [
      'Exchange houses and remittance counters handling several currencies in a shift.',
      'Hotel front desks taking payment in the guest’s own currency.',
      'Retail groups banking multi-currency takings from a single cash office.',
    ],
    checks: [
      'The exact currencies and series you handle — coverage changes with series updates.',
      'Whether your staff receive pre-sorted or genuinely mixed stacks.',
      'Whether you need sorting by year of release or by note orientation.',
    ],
    industries: [
      ['Exchange houses', './exchange-houses.html'],
      ['Hotels, resorts & casinos', './hotels.html'],
      ['Retail & supermarkets', './retail.html'],
    ],
  },
  {
    id: 'bps-c2-3',
    headline: 'Three pockets for <span class="grad">a cash centre that cannot stop.</span>',
    lede:
      'The three-pocket BPS C2 routes notes by fitness, denomination and orientation, with an external display for operators working on the floor.',
    suits: [
      'Cash centres and cash-in-transit operators processing sealed deposits at volume.',
      'Branch back offices that separate fit from unfit notes before the notes leave the building.',
      'Operations that need more than two output destinations without a second machine.',
    ],
    checks: [
      'Shift volumes and currency mix, so the machine is sized with headroom for peak days.',
      'The routing rules your team needs — which notes go to which pocket, and why.',
      'What your operations team has to see at the end of a shift, and whether the model exports it.',
    ],
    industries: [
      ['Cash centres & cash-in-transit', './cash-centres.html'],
      ['Banks & financial institutions', './banks.html'],
    ],
  },
  {
    id: 'c300',
    headline: 'Coin counting, sorting and rolling <span class="grad">in one machine.</span>',
    lede:
      'For retail, hospitality and transport counters where change arrives in bags and has to leave as a reconciled figure — or as rolled coin.',
    suits: [
      'Supermarkets and retail cash offices turning till bags into a bankable total.',
      'Hotels, bars and outlets where coin builds up across shifts.',
      'Any counter that still hands rolled coin to the bank or back out as float.',
    ],
    checks: [
      'Your coin mix and diameters, including any currency outside the UAE dirham.',
      'Whether you need rolling, bagging or both — the workflow decides the model.',
      'Whether counts and batch reports need to be printed or exported.',
    ],
    industries: [
      ['Retail & supermarkets', './retail.html'],
      ['Hotels, resorts & casinos', './hotels.html'],
    ],
  },
  {
    id: 'bcash-nw102',
    headline: 'Counted notes, <span class="grad">finished as sealed bundles.</span>',
    lede:
      'Strapping that turns a counted stack into a uniform bundle which reconciles against the machine report. Bin Suhail is the sole UAE distributor of BCASH currency-handling machines.',
    suits: [
      'Bank branches and cash centres preparing bundles for the vault or for transit.',
      'Retail groups that bank in standard bundles across many stores.',
      'Any cash office where the bundle and the count sheet have to agree at audit.',
    ],
    checks: [
      'Your bundle size and strap specification, so straps and machines match.',
      'Where binding sits in your line — after counting, after sorting, or both.',
      'Consumable supply: straps are the item that stops a binding line, and we hold them locally.',
    ],
    industries: [
      ['Banks & financial institutions', './banks.html'],
      ['Cash centres & cash-in-transit', './cash-centres.html'],
      ['Retail & supermarkets', './retail.html'],
    ],
  },
  {
    id: 'bps-c1',
    headline: 'Banknote processing for branches that <span class="grad">cannot afford a second pass.</span>',
    lede:
      'Flexible, powerful and robust banknote processing system for bank branches and cash centres. Supplied, installed and serviced by our own team in Dubai.',
    suits: [
      'Bank branches running high-value single-currency counts where a miscount costs more than the machine.',
      'Cash centres processing sealed deposits and needing authentication, sorting and reporting in one unit.',
      'Operations that want one platform to cover several currencies rather than a counter per currency.',
    ],
    checks: [
      'Your currencies and series, confirmed model by model before quoting.',
      'Peak-hour volume rather than average daily volume.',
      'Whether counts, reports and images need to be exported for end-of-day reconciliation.',
    ],
    industries: [
      ['Banks & financial institutions', './banks.html'],
      ['Cash centres & cash-in-transit', './cash-centres.html'],
    ],
  },
  {
    id: '9900r',
    headline: 'High-speed counting for <span class="grad">counters that never slow down.</span>',
    lede:
      'A Cassida high-speed banknote counter for cash offices and back rooms where the stack never waits. Supplied, installed and serviced by our own team in Dubai.',
    suits: [
      'Retail cash offices turning over large volumes of single-currency notes.',
      'Exchange houses and remittance counters with steady daily throughput.',
      'Bank back offices that need a dependable counter behind the teller line.',
    ],
    checks: [
      'Your currency and series, so counterfeit detection is configured for what you actually handle.',
      'Batch sizes and how many notes arrive per shift.',
      'Whether you need value counting, piece counting or both.',
    ],
    industries: [
      ['Retail & supermarkets', './retail.html'],
      ['Exchange houses', './exchange-houses.html'],
      ['Banks & financial institutions', './banks.html'],
    ],
  },
  {
    id: 'st-350',
    headline: 'Sorting that separates <span class="grad">fit from unfit before notes leave.</span>',
    lede:
      'Hitachi iSorter ST-350 for operations that need notes sorted and graded before they return to circulation. Supplied, installed and serviced by our own team in Dubai.',
    suits: [
      'Cash centres separating fit from unfit notes before notes leave the building.',
      'Bank back offices that grade notes for ATM replenishment.',
      'Any operation where note condition affects whether it goes back into circulation.',
    ],
    checks: [
      'Your routing rules — which notes go where, and why.',
      'Shift volumes and currency mix, so the machine is sized with headroom.',
      'What your team has to see at the end of a shift, and whether the model exports it.',
    ],
    industries: [
      ['Cash centres & cash-in-transit', './cash-centres.html'],
      ['Banks & financial institutions', './banks.html'],
    ],
  },
  {
    id: 'coinmax',
    headline: 'Coin handling built for <span class="grad">counters that still bank coin.</span>',
    lede:
      'Cassida Coinmax coin counter, sorter and roller for retail, hospitality and transport counters where change arrives in bags. Supplied, installed and serviced by our own team in Dubai.',
    suits: [
      'Supermarkets and retail cash offices turning till bags into a bankable total.',
      'Hotels, bars and outlets where coin builds up across shifts.',
      'Any counter that still hands rolled coin to the bank or back out as float.',
    ],
    checks: [
      'Your coin mix and diameters, including any currency outside the UAE dirham.',
      'Whether you need rolling, bagging or both — the workflow decides the model.',
      'Whether counts and batch reports need to be printed or exported.',
    ],
    industries: [
      ['Retail & supermarkets', './retail.html'],
      ['Hotels, resorts & casinos', './hotels.html'],
    ],
  },
  {
    id: 'ch-765',
    headline: 'Binding that turns counted stacks <span class="grad">into audit-ready bundles.</span>',
    lede:
      'Chihua CH-765 note binding machine for cash offices and branches that need counted notes finished as uniform bundles. Supplied, installed and serviced by our own team in Dubai.',
    suits: [
      'Bank branches and cash centres preparing bundles for the vault or for transit.',
      'Retail groups that bank in standard bundles across many stores.',
      'Any cash office where the bundle and the count sheet have to agree at audit.',
    ],
    checks: [
      'Your bundle size and strap specification, so straps and machines match.',
      'Where binding sits in your line — after counting, after sorting, or both.',
      'Consumable supply: straps are the item that stops a binding line, and we hold them locally.',
    ],
    industries: [
      ['Banks & financial institutions', './banks.html'],
      ['Cash centres & cash-in-transit', './cash-centres.html'],
      ['Retail & supermarkets', './retail.html'],
    ],
  },
];

/* ---------- page rendering ---------- */

function head({ title, desc, url, image, jsonld }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#050b1a">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="product">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="${COMPANY}">
<meta property="og:locale" content="en_AE">
<meta name="geo.region" content="AE-DU">
<meta name="geo.placename" content="Dubai">
<link rel="alternate" hreflang="en-ae" href="${url}">
<link rel="alternate" hreflang="x-default" href="${url}">
<link rel="icon" href="./assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://api.fontshare.com" crossorigin>
<link href="https://api.fontshare.com/v2/css?f[]=clash-display@500,600&f[]=satoshi@400,500,700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="./style.css">
<link rel="stylesheet" href="./assets/modern.css">
${catalogScript}
<script src="./effects.js" defer></script>
<script src="./app.js" defer></script>
${[].concat(jsonld).map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
<script src="./assets/modern.js" defer></script>
</head>
`;
}

const bodyOpen = () =>
  bodyTop
    .replace(/<body data-page="[^"]*"/, '<body data-page="products"')
    .replace('<a href="./products.html">', '<a href="./products.html" aria-current=page>');

function page(p, spec) {
  const name = `${p.brand} ${p.model}`;
  const url = `${SITE}/${p.id}.html`;
  const image = `${SITE}/assets/products/${p.id}.webp`;

  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    brand: { '@type': 'Brand', name: p.brand },
    model: p.model,
    category: p.catName,
    description: p.desc,
    image: [image],
    url,
  };
  const crumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Products', item: `${SITE}/products.html` },
      { '@type': 'ListItem', position: 3, name, item: url },
    ],
  };

  const ticks = p.points.map((x) => `<li><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg><span>${esc(x)}</span></li>`).join('');
  const suits = spec.suits.map((s, n) => `      <div class="mv spotlight" data-reveal data-delay="${n * 80}"><p class="eyebrow">0${n + 1}</p><p>${esc(s)}</p></div>`).join('\n');
  const checks = spec.checks.map((s, n) => `      <div class="mv spotlight" data-reveal data-delay="${n * 80}"><p class="eyebrow">0${n + 1}</p><p>${esc(s)}</p></div>`).join('\n');
  const inds = spec.industries.map(([t, href]) => `<li><a class="link" href="${href}">${esc(t)}</a></li>`).join('');
  const pageIds = new Set(pages.map((q) => q.id));
  const siblings = catalog.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 5)
    .map((x) => {
      const hasPage = pageIds.has(x.id) || existsSync(path.join(ROOT, `${x.id}.html`));
      const href = hasPage ? `./${x.id}.html` : `./products.html#${x.cat}`;
      return `<li><a class="link" href="${href}">${esc(x.brand + ' ' + x.model)}</a></li>`;
    }).join('');

  const film = p.video
    ? `<button class="btn btn--glass btn--lg" type="button" data-video="${p.video}" data-title="${esc(name)}">${PLAY}Watch the film</button>`
    : '';

  return `${head({
    title: `${name} — ${p.catName} in Dubai | Bin Suhail`,
    desc: `${p.desc} Supplied, installed and serviced in Dubai and across the UAE by ${COMPANY}.`,
    url,
    image,
    jsonld: [productLd, crumbLd],
  })}
${bodyOpen()}
<main id="main">
<section class="phero">
  <canvas class="phero__shader" data-shader aria-hidden="true"></canvas>
  <div class="phero__stone" aria-hidden="true"></div>
  <div class="wrap phero__in">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="./index.html">Home</a><span>/</span><a href="./products.html">Products</a><span>/</span><span>${esc(name)}</span></nav>
    <p class="eyebrow" data-reveal>${esc(p.brand)} · ${esc(p.catName)}</p>
    <h1 class="phero__title" data-split>${spec.headline}</h1>
    <p class="phero__lede" data-reveal data-delay="150">${esc(spec.lede)}</p>
    <div class="hero__actions" data-reveal data-delay="250">
      <a class="btn btn--maroon btn--lg" href="./contact.html?product=${encodeURIComponent(name)}&type=quote" data-magnetic>Request a quote ${ARROW}</a>
      <a class="btn btn--glass btn--lg" href="./contact.html?product=${encodeURIComponent(name)}&type=demo">Book a demo</a>
      ${film}
    </div>
    <p class="phero__lede" data-reveal data-delay="300" style="margin-top:1rem">${esc(name)} · supplied, installed and serviced by our own team · breakdown attendance within 24 hours</p>
  </div>
</section>

<section class="sec">
  <div class="wrap split">
    <div class="split__media" data-reveal data-tilt>
      <img src="./assets/products/${p.id}.webp" alt="${esc(name)} ${esc(p.catName.toLowerCase())} machine" width="800" height="800" decoding="async">
    </div>
    <div class="split__copy">
      <p class="eyebrow">The machine</p>
      <h2 class="sec__title" data-split>${esc(name)}.</h2>
      <p data-reveal>${esc(p.desc)}</p>
      <ul class="ticks">${ticks}</ul>
      <p class="phero__lede">Call <a class="link" href="tel:+97142727105">${PHONE}</a> or message us on WhatsApp for availability and a quotation.</p>
    </div>
  </div>
</section>

<section class="sec sec--panel">
  <div class="wrap">
    <div class="sec__head">
      <div><p class="eyebrow">Who it suits</p><h2 class="sec__title" data-split>Where this one earns its place.</h2></div>
      <p class="sec__lede" data-reveal>If your situation is not on this list, say so — the honest answer may be a different model, and we will tell you.</p>
    </div>
    <div class="mvs">
${suits}
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec__head">
      <div><p class="eyebrow">Before you buy</p><h2 class="sec__title" data-split>What we confirm before we quote.</h2></div>
      <p class="sec__lede" data-reveal>A quotation is only useful if the machine fits the work. These are the questions we ask first.</p>
    </div>
    <div class="mvs">
${checks}
    </div>
  </div>
</section>

<section class="sec sec--stone">
  <div class="wrap split split--rev">
    <div class="split__copy">
      <p class="eyebrow">Where it fits</p>
      <h2 class="sec__title" data-split>Part of a workflow, not a shelf.</h2>
      <p data-reveal>The same machine is specified differently for a teller line, a cash centre and a store cash office. These pages set out the workflow each one has to survive.</p>
      <ul class="ticks">${inds}</ul>
      <p data-reveal>Other models in ${esc(p.catName.toLowerCase())}:</p>
      <ul class="ticks">${siblings}</ul>
      <p><a class="btn btn--glass" href="./products.html#${p.cat}">See the full collection ${ARROW}</a></p>
    </div>
    <div class="split__media" data-reveal data-tilt><img src="./assets/treasury-room.jpg" alt="Cash-handling equipment in a Dubai office" loading="lazy" width="1600" height="900" decoding="async"></div>
  </div>
</section>

<section class="sec sec--panel">
  <div class="wrap">
    <div class="ftr__cta glass">
      <div><p class="eyebrow">Next step</p><h2 class="ftr__title">Tell us your volumes. <span class="grad">We will confirm the configuration.</span></h2></div>
      <div class="ftr__cta-actions">
        <a class="btn btn--maroon btn--lg" href="./contact.html?product=${encodeURIComponent(name)}&type=quote" data-magnetic>Request a quote ${ARROW}</a>
        <a class="btn btn--glass btn--lg" href="https://wa.me/${WHATSAPP}" target="_blank" rel="noopener">WhatsApp our team</a>
      </div>
    </div>
  </div>
</section>
</main>
${footerTail}`;
}

/* ---------- write pages ---------- */

let written = 0;
for (const spec of pages) {
  const p = byId.get(spec.id);
  if (!p) throw new Error(`catalogue has no product "${spec.id}"`);
  writeFileSync(path.join(ROOT, `${spec.id}.html`), page(p, spec));
  written++;
}

/* ---------- sitemap ---------- */

const sitemapPath = path.join(ROOT, 'sitemap.xml');
let sitemap = readFileSync(sitemapPath, 'utf8');
for (const spec of pages) {
  sitemap = sitemap.replace(new RegExp(`\\n?  <url>\\n\\s*<loc>[^<]*/${spec.id}\\.html</loc>[\\s\\S]*?</url>`, 'g'), '');
}
const blocks = pages
  .map(
    (spec) => `  <url>
    <loc>${SITE}/${spec.id}.html</loc>
    <lastmod>${LAST_MOD}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
`
  )
  .join('');
sitemap = sitemap.replace('</urlset>', `${blocks}</urlset>`);
writeFileSync(sitemapPath, sitemap);

console.log('wrote', written, 'product pages:', pages.map((p) => `${p.id}.html`).join(', '));
console.log('sitemap entries now:', (sitemap.match(/<loc>/g) || []).length);
