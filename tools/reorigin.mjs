// Rewrites every absolute self-URL in the site from one origin to another.
//   node tools/reorigin.mjs https://old-origin https://new-origin
// Run after editing the SITE constant in tools/site.mjs.

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [FROM, TO] = process.argv.slice(2);
if (!FROM || !TO) {
  console.error('usage: node tools/reorigin.mjs <old-origin> <new-origin>');
  process.exit(1);
}

const targets = [
  ...readdirSync(ROOT).filter((f) => f.endsWith('.html')),
  'sitemap.xml',
  'robots.txt',
  'tools/legacy/build.py',
  'api_server.py',
];

for (const [i, f] of targets.entries()) {
  const p = `${ROOT}/${f}`;
  const before = readFileSync(p, 'utf8');
  const n = before.split(FROM).length - 1;
  const after = before.split(FROM).join(TO);
  if (after !== before) writeFileSync(p, after);
  console.log(String(i).padStart(2), f.padEnd(24), 'replaced', n);
}
