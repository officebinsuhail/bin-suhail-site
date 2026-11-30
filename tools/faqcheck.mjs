// Verifies the generated industry pages: every sector page carries exactly one
// FAQPage whose question count matches the visible FAQ entries, the hub carries
// none, and the Industries nav item is still marked as the current page.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sectors = ['banks', 'exchange-houses', 'cash-centres', 'hotels', 'retail', 'corporate', 'education', 'real-estate', 'construction'];
const pages = [...sectors, 'industries'];

let bad = 0;
for (const p of pages) {
  const html = readFileSync(path.join(ROOT, `${p}.html`), 'utf8');
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const types = [];
  for (const b of blocks) {
    try { types.push(JSON.parse(b)['@type']); }
    catch (e) { types.push('PARSE_ERROR:' + e.message); bad++; }
  }
  const faqCount = types.filter((t) => t === 'FAQPage').length;
  const expectedFaq = p === 'industries' ? 0 : 1;
  const ariaOk = (html.match(/<a href="\.\/industries\.html" aria-current=page>Industries<\/a>/g) || []).length;
  const faqVisible = (html.match(/class="faq"/g) || []).length;
  const q = blocks.filter((b) => b.includes('FAQPage'));
  const qs = q.length ? JSON.parse(q[0]).mainEntity.length : 0;
  const answersMatch = qs === faqVisible;
  const ok = faqCount === expectedFaq && ariaOk === 1 && answersMatch;
  if (!ok) bad++;
  console.log(`${ok ? 'OK ' : 'BAD'} ${p.padEnd(16)} ld=[${types.join(', ')}] faqLd=${faqCount} faqVisible=${faqVisible} questions=${qs} ariaCurrent=${ariaOk}`);
}
console.log(bad === 0 ? 'ALL PAGES PASS' : `${bad} PAGE(S) FAILED`);
process.exit(bad === 0 ? 0 : 1);
