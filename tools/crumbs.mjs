import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { SITE } from './site.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Pages whose breadcrumb is produced by the sector generator; leave them alone.
const GENERATED = ['banks', 'exchange-houses', 'cash-centres', 'hotels', 'retail', 'corporate', 'education', 'real-estate', 'construction', 'industries']
  .map((s) => `${s}.html`);

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

for (const f of readdirSync(ROOT).filter((n) => n.endsWith('.html')).sort()) {
  const p = `${ROOT}/${f}`;
  let html = readFileSync(p, 'utf8');

  const nav = (html.match(/<nav class="crumbs"[^>]*>([\s\S]*?)<\/nav>/) || [])[1];
  if (!nav) { console.log('skip  ', f, '(no breadcrumb)'); continue; }

  const items = [...nav.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>|<span>([^<]+)<\/span>/g)]
    .map((m) => (m[1]
      ? { name: decode(m[2].trim()), item: `${SITE}/${m[1].replace(/^\.\//, '')}` }
      : { name: decode(m[3].trim()), item: null }))
    .filter((c) => c.item !== null || c.name !== '/');

  if (!items.length) { console.log('skip  ', f, '(empty breadcrumb)'); continue; }

  // The trailing span is the current page: it takes the page's own URL.
  const pageUrl = f === 'index.html' ? `${SITE}/` : `${SITE}/${f}`;
  items[items.length - 1].item = pageUrl;

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.item })),
  };
  const block = `<script type="application/ld+json">${JSON.stringify(ld)}</script>`;

  if (GENERATED.includes(f)) {
    const has = /"@type":"BreadcrumbList"/.test(html);
    console.log(has ? 'gen    ' + f + ' (handled by tools/industries.mjs)' : 'MISS   ' + f + ' (run tools/industries.mjs first)');
    continue;
  }

  // Idempotent: drop any previous BreadcrumbList block before adding this one.
  html = html.replace(/\n?<script type="application\/ld\+json">\{"@context":"https:\/\/schema\.org","@type":"BreadcrumbList"[\s\S]*?<\/script>/g, '');

  const anchor = [...html.matchAll(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g)].pop();
  html = anchor
    ? html.replace(anchor[0], `${anchor[0]}\n${block}`)
    : html.replace('</head>', `${block}\n</head>`);

  writeFileSync(p, html);
  console.log('wrote ', f, '→', items.map((c) => c.name).join(' / '));
}
