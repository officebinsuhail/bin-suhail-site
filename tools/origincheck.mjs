// Verifies that every page, the sitemap and robots.txt point at the origin in
// tools/site.mjs, that no stale origin survives, and that every JSON-LD block
// parses. Redirect stubs are checked for a relative canonical instead.

import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE } from './site.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LIVE = SITE;

let bad = 0;
const pages = readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort();

for (const f of pages) {
  const html = readFileSync(path.join(ROOT, f), 'utf8');
  const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || '';
  const ogUrl = (html.match(/<meta property="og:url" content="([^"]+)"/) || [])[1] || '';
  const ogImg = (html.match(/<meta property="og:image" content="([^"]+)"/) || [])[1] || '';
  const expected = f === 'index.html' ? `${LIVE}/` : `${LIVE}/${f}`;
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  let ldOk = true;
  for (const b of blocks) { try { JSON.parse(b); } catch { ldOk = false; } }
  const stale = (html.match(/uaeofficeequipment\.com/g) || []).length;
  if (['catalogue.html', 'quote.html', 'solutions.html'].includes(f) || /http-equiv="refresh"/.test(html)) {
    const okStub = stale === 0 && canonical.startsWith('./');
    if (!okStub) bad++;
    console.log(`${okStub ? 'OK ' : 'BAD'} ${f.padEnd(22)} redirect stub → ${canonical}`);
    continue;
  }
  const ok = canonical === expected && ogUrl === expected && ogImg.startsWith(`${LIVE}/assets/`) && ldOk && stale === 0;
  if (!ok) bad++;
  console.log(`${ok ? 'OK ' : 'BAD'} ${f.padEnd(22)} canonical=${canonical.replace(LIVE, '') || '(none)'} og=${ogUrl.replace(LIVE, '') || '(none)'} ld=${blocks.length}${ldOk ? '' : '(BAD_JSON)'} stale=${stale}`);
}

for (const f of ['sitemap.xml', 'robots.txt']) {
  const txt = readFileSync(path.join(ROOT, f), 'utf8');
  const stale = (txt.match(/uaeofficeequipment\.com/g) || []).length;
  const urls = [...txt.matchAll(/<loc>([^<]+)<\/loc>|Sitemap: (\S+)/g)].map((m) => m[1] || m[2]);
  const wrongHost = urls.filter((u) => !u.startsWith(LIVE)).length;
  const ok = stale === 0 && wrongHost === 0 && urls.length > 0;
  if (!ok) bad++;
  console.log(`${ok ? 'OK ' : 'BAD'} ${f.padEnd(22)} urls=${urls.length} wrongHost=${wrongHost} stale=${stale}`);
}

console.log(bad === 0 ? 'ALL SELF-URLS CONSISTENT' : `${bad} PROBLEM(S)`);
process.exit(bad === 0 ? 0 : 1);
