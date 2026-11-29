#!/usr/bin/env node
// Pune în CSP-ul hubului hash-urile blocurilor <style> inline, ca style-src să nu mai conțină 'unsafe-inline'.
//   node tools/style-csp.mjs          rescrie meta CSP din index.html (idempotent)
//   node tools/style-csp.mjs --check  iese cu 1 dacă CSP-ul nu corespunde stilurilor sau mai există atribute style="…" în marcaj
// Atributele style="…" sunt interzise (style-src-attr 'none'): valorile dinamice se pun prin CSSOM (el.style.x = …) sau prin clase/atribute data-*.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const HUB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(HUB, process.argv.find((a) => a.endsWith('.html')) || 'index.html');
const check = process.argv.includes('--check');
let html = fs.readFileSync(file, 'utf8');

// blocurile <style> reale (nu cele din șiruri de caractere ale scripturilor)
const noScripts = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (m) => ' '.repeat(m.length));
const bodies = [...noScripts.matchAll(/<style\b[^>]*>/gi)].map((m) => {
  const end = html.indexOf('</style>', m.index + m[0].length);
  return html.slice(m.index + m[0].length, end);
});
const hashes = [...new Set(bodies.map((b) => `'sha256-${createHash('sha256').update(b, 'utf8').digest('base64')}'`))].sort();
const attrs = [...noScripts.matchAll(/<[a-z][^>]*\sstyle\s*=/gi)].length;

const re = /(<meta http-equiv="Content-Security-Policy" content=")([^"]*)(")/i;
const m = html.match(re);
if (!m) { console.error('lipsește meta CSP'); process.exit(2); }
const strip = (c) => c.replace(/(^|;)\s*style-src(-attr|-elem)?\b[^;]*/gi, '$1').replace(/;\s*;/g, ';').replace(/^\s*;\s*/, '').replace(/;\s*$/, '');
const wanted = `style-src 'self' ${hashes.join(' ')}; style-src-attr 'none'`;
const next = strip(m[2]) + '; ' + wanted;
const problems = [];
if (attrs) problems.push(`${attrs} elemente cu atribut style="…" în marcaj`);
if (/'unsafe-inline'/.test(m[2].replace(/script-src[^;]*/i, '').replace(/style-src[^;]*/i, ''))) problems.push("'unsafe-inline' în altă directivă");
const same = (a, b) => { const k = (c) => c.split(';').map((x) => x.trim()).filter(Boolean).sort().join(';'); return k(a) === k(b); };
if (check) {
  if (!same(m[2], next)) problems.push('style-src nu corespunde blocurilor <style> (rulează: node tools/style-csp.mjs)');
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  console.log(`style-csp ok · ${hashes.length} hash-uri, fără atribute style`);
} else {
  if (attrs) { console.error(problems.join('\n')); process.exit(1); }
  if (!same(m[2], next)) { html = html.replace(re, (_, a, _b, c) => a + next + c); fs.writeFileSync(file, html); console.log(`style-csp: rescris · ${hashes.length} hash-uri`); }
  else console.log('style-csp: neschimbat');
}
