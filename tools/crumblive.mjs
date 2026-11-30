// Fetches the deployed pages and validates what a crawler actually receives:
// waits for the current deploy to serve BreadcrumbList on a known page, then
// checks the trail, its URLs and the canonical match over HTTP.
//
// Needs network access and a finished GitHub Pages deploy; run it after pushing.

import { SITE } from './site.mjs';

const pages = ['banks.html', 'industries.html', 'products.html', 'about.html', 'contact.html'];

for (let attempt = 1; attempt <= 20; attempt++) {
  const res = await fetch(`${SITE}/banks.html`, { cache: 'no-store' });
  const html = await res.text();
  if (html.includes('"BreadcrumbList"')) break;
  if (attempt === 20) throw new Error('deploy never picked up the breadcrumb');
  await new Promise((r) => setTimeout(r, 12000));
}

let bad = 0;
for (const p of pages) {
  const res = await fetch(`${SITE}/${p}`, { cache: 'no-store' });
  const html = await res.text();
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const raw = blocks.find((b) => b.includes('"BreadcrumbList"'));
  const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  const nav = (html.match(/<nav class="crumbs"[^>]*>([\s\S]*?)<\/nav>/) || [])[1] || '';
  const names = [...nav.matchAll(/<a href="[^"]+"[^>]*>([^<]+)<\/a>|<span>([^<]+)<\/span>/g)]
    .map((m) => (m[1] || m[2]).replace(/&amp;/g, '&').trim())
    .filter((n) => n !== '/');

  const problems = [];
  if (!raw) problems.push('no BreadcrumbList');
  let ld = null;
  if (raw) { try { ld = JSON.parse(raw); } catch (e) { problems.push('bad JSON'); } }
  if (ld) {
    const items = ld.itemListElement || [];
    if (items.length !== names.length) problems.push(`items=${items.length} visible=${names.length}`);
    items.forEach((it, i) => {
      if (it.position !== i + 1) problems.push(`pos${i + 1}`);
      if (it.name !== names[i]) problems.push(`name${i + 1}="${it.name}"`);
      if (!it.item?.startsWith(SITE + '/')) problems.push(`url${i + 1}`);
    });
    if (items.at(-1)?.item !== canonical) problems.push('last!=canonical');
  }
  if (problems.length) bad++;
  const trail = ld ? ld.itemListElement.map((i) => i.name).join(' > ') : '';
  console.log(`${problems.length ? 'BAD ' : 'OK  '} ${res.status} ${p.padEnd(18)} items=${ld ? ld.itemListElement.length : 0} ${trail} ${problems.join('; ')}`);
}
console.log(bad === 0 ? 'LIVE BREADCRUMBS VALID' : `${bad} LIVE PAGE(S) INVALID`);
process.exit(bad === 0 ? 0 : 1);
