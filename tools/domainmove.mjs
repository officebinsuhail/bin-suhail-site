// Moves the site to its own domain in one step.
//
//   bun tools/domainmove.mjs binsuhail.ae            # check DNS, then move
//   bun tools/domainmove.mjs binsuhail.ae --check    # DNS readiness only, no writes
//   bun tools/domainmove.mjs binsuhail.ae --force    # move even if DNS is not ready
//
// Does, in order:
//   0. checks that DNS already points the domain at GitHub Pages,
//   1. rewrites every absolute self-URL (same work as tools/reorigin.mjs),
//   2. points SITE in tools/site.mjs at the new origin,
//   3. writes the CNAME file GitHub Pages reads to serve the custom domain.
//
// Run it from a clean working tree and read `git diff` before pushing. Because
// step 3 switches Pages over the moment it is pushed, the DNS records below must
// already be live: GitHub then redirects the github.io URL to the new domain.
//
// DNS at the registrar for binsuhail.ae:
//   A     @      185.199.108.153
//   A     @      185.199.109.153
//   A     @      185.199.110.153
//   A     @      185.199.111.153
//   CNAME www    officebinsuhail.github.io
//
// The custom domain serves the repository at the root, so no /bin-suhail-site
// segment remains in any URL. Afterwards: Settings -> Pages -> tick "Enforce
// HTTPS" once the certificate has been issued, then
// `bun tools/origincheck.mjs && bun tools/crumblive.mjs`.

import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const APEX_A = ['185.199.108.153', '185.199.109.153', '185.199.110.153', '185.199.111.153'];
const WWW_CNAME = 'officebinsuhail.github.io';

const argv = process.argv.slice(2);
const flags = new Set(argv.filter((a) => a.startsWith('--')));
const arg = (argv.find((a) => !a.startsWith('--')) || '').trim();

for (const f of flags) {
  if (f !== '--check' && f !== '--force') {
    console.error(`Unknown option: ${f}\nusage: bun tools/domainmove.mjs <domain> [--check] [--force]`);
    process.exit(1);
  }
}
if (!arg) {
  console.error('usage: bun tools/domainmove.mjs <domain>   e.g. binsuhail.ae');
  console.error('       --check   report DNS readiness only, write nothing');
  console.error('       --force   move even when DNS is not ready yet');
  process.exit(1);
}

const origin = `https://${arg.replace(/^https?:\/\//i, '').replace(/\/+$/, '')}`;
let host;
try {
  host = new URL(origin).host;
} catch {
  console.error(`Not a usable domain: ${arg}`);
  process.exit(1);
}
if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(host)) {
  console.error(`Expected a bare domain such as binsuhail.ae, got: ${host}`);
  process.exit(1);
}

// ---- step 0: DNS preflight (DNS-over-HTTPS, so it works behind any resolver)
async function resolve(name, type) {
  const url = `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { accept: 'application/dns-json' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const j = await r.json();
    return { ok: true, answers: Array.isArray(j.Answer) ? j.Answer : [] };
  } catch (e) {
    return { ok: false, error: String((e && e.message) || e) };
  } finally {
    clearTimeout(timer);
  }
}

const uniq = (list) => [...new Set(list)];
const short = (list) => (list.length ? list.join(', ') : 'none');

async function preflight() {
  console.log(`DNS preflight for ${host}`);
  const apex = await resolve(host, 'A');
  const wwwName = `www.${host}`;
  const www = await resolve(wwwName, 'CNAME');

  if (!apex.ok || !www.ok) {
    console.log(`  could not reach the resolver (${(apex.ok ? www : apex).error})`);
    console.log('  DNS was not verified; the move will proceed unless you stop it.');
    return { ready: false, checked: false };
  }

  const a = uniq(apex.answers.filter((x) => x.type === 1).map((x) => x.data));
  const missing = APEX_A.filter((ip) => !a.includes(ip));
  const foreign = a.filter((ip) => !APEX_A.includes(ip));
  console.log(`  A     @     ${missing.length ? 'MISSING' : 'ok     '}  ${short(a)}`);
  if (foreign.length) console.log(`               other addresses still published: ${short(foreign)}`);
  if (missing.length) console.log(`               GitHub Pages needs: ${short(missing)}`);

  const cn = uniq(www.answers.filter((x) => x.type === 5).map((x) => String(x.data).replace(/\.$/, '').toLowerCase()));
  const wwwA = uniq(www.answers.filter((x) => x.type === 1).map((x) => x.data));
  const cnameOk = cn.includes(WWW_CNAME);
  const flatOk = wwwA.length > 0 && wwwA.every((ip) => APEX_A.includes(ip));
  console.log(`  CNAME www   ${cnameOk || flatOk ? 'ok     ' : 'MISSING'}  ${short(cn.concat(flatOk ? wwwA : []))}`);
  if (!cnameOk && !flatOk) console.log(`               expected ${WWW_CNAME}`);

  const ready = !missing.length && (cnameOk || flatOk);
  console.log(ready ? '  DNS is ready.\n' : '  DNS is not serving this site yet.\n');
  return { ready, checked: true };
}

const dns = await preflight();

if (flags.has('--check')) {
  if (!dns.checked) process.exit(2);
  process.exit(dns.ready ? 0 : 1);
}

if (dns.checked && !dns.ready && !flags.has('--force')) {
  console.error(
    'Stopping: pushing CNAME while DNS is not live would take the site offline.\n' +
      'Add the records above, wait for them to propagate, then run this again.\n' +
      'Use --force only if you know the records are already right.',
  );
  process.exit(1);
}

const sitePath = path.join(ROOT, 'tools/site.mjs');
const siteSrc = readFileSync(sitePath, 'utf8');
const current = (siteSrc.match(/export const SITE = '([^']+)'/) || [])[1];
if (!current) {
  console.error('tools/site.mjs has no SITE constant; edit it by hand.');
  process.exit(1);
}
if (current === origin) {
  console.log(`Already on ${origin} — nothing to do.`);
  process.exit(0);
}

console.log(`Moving ${current}  ->  ${origin}\n`);

const re = spawnSync(process.execPath, [path.join(ROOT, 'tools/reorigin.mjs'), current, origin], {
  stdio: 'inherit',
});
if (re.status !== 0) {
  console.error('\nreorigin.mjs failed; CNAME and tools/site.mjs left untouched.');
  process.exit(re.status || 1);
}

writeFileSync(sitePath, siteSrc.replace(/export const SITE = '[^']+'/, `export const SITE = '${origin}'`));
console.log('   tools/site.mjs        SITE updated');

writeFileSync(path.join(ROOT, 'CNAME'), `${host}\n`);
console.log(`   CNAME                 ${host}`);

console.log(`\nNext:
  1. git diff — every canonical, og:url, og:image, hreflang, JSON-LD url,
     sitemap.xml and robots.txt should now carry ${origin}.
  2. bun tools/origincheck.mjs && bun tools/faqcheck.mjs && bun tools/crumbcheck.mjs
  3. Only once the DNS records are live, commit and push CNAME with the rest.
     GitHub redirects the github.io URL to the custom domain as soon as CNAME
     is on the branch, so pushing before DNS is live takes the site offline.
  4. Settings -> Pages: confirm the custom domain, wait for the certificate,
     then tick "Enforce HTTPS".`);
