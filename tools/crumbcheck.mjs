// Verifies every page that renders a breadcrumb: exactly one BreadcrumbList in
// <head>, sequential positions, absolute item URLs on the configured origin,
// names matching the visible crumb text, and the last item equal to the page's
// own canonical URL.

import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE } from './site.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
const ON_SITE = new RegExp('^' + SITE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '/');

let bad = 0;
for (const f of readdirSync(ROOT).filter((n) => n.endsWith('.html')).sort()) {
  const html = readFileSync(path.join(ROOT, f), 'utf8');
  const nav = (html.match(/<nav class="crumbs"[^>]*>([\s\S]*?)<\/nav>/) || [])[1];
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const crumbs = blocks.filter((b) => b.includes('"BreadcrumbList"'));

  if (!nav) { console.log('n/a   ', f, '(no visible breadcrumb)'); continue; }

  const visibleNames = [...nav.matchAll(/<a href="[^"]+"[^>]*>([^<]+)<\/a>|<span>([^<]+)<\/span>/g)]
    .map((m) => decode(m[1] || m[2]))
    .filter((n) => n !== '/');

  const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || '';
  const problems = [];
  if (crumbs.length !== 1) problems.push(`blocks=${crumbs.length}`);

  let ld = null;
  if (crumbs.length === 1) {
    try { ld = JSON.parse(crumbs[0]); } catch (e) { problems.push('bad JSON: ' + e.message); }
  }
  if (ld) {
    const items = ld.itemListElement || [];
    if (ld['@context'] !== 'https://schema.org') problems.push('bad @context');
    if (items.length !== visibleNames.length) problems.push(`items=${items.length} visible=${visibleNames.length}`);
    items.forEach((it, i) => {
      if (it['@type'] !== 'ListItem') problems.push(`item${i + 1} @type`);
      if (it.position !== i + 1) problems.push(`item${i + 1} position=${it.position}`);
      if (!ON_SITE.test(it.item || '')) problems.push(`item${i + 1} url=${it.item}`);
      if (it.name !== visibleNames[i]) problems.push(`item${i + 1} name="${it.name}" vs visible "${visibleNames[i]}"`);
    });
    if (items.length && items[items.length - 1].item !== canonical) problems.push('last item != canonical');
  }

  // The block must sit in the document head.
  const headEnd = html.indexOf('</head>');
  const firstCrumbAt = html.indexOf('"BreadcrumbList"');
  if (headEnd === -1 || firstCrumbAt === -1 || firstCrumbAt > headEnd) problems.push('not in <head>');

  if (problems.length) bad++;
  console.log(`${problems.length ? 'BAD ' : 'OK  '} ${f.padEnd(20)} items=${ld ? ld.itemListElement.length : 0} ${problems.join('; ')}`);
}
console.log(bad === 0 ? 'ALL BREADCRUMBS VALID' : `${bad} PAGE(S) INVALID`);
process.exit(bad === 0 ? 0 : 1);
