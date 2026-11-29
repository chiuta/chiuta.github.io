#!/usr/bin/env node
// Pune în sitemap.xml un <lastmod> care urmează conținutul paginilor, nu memoria cuiva.
// Ține în data/sitemap-state.json hash-ul fiecărei pagini și data la care s-a schimbat ultima dată; fără git (clonele din CI sunt superficiale).
//   node tools/sitemap-lastmod.mjs            actualizează starea și sitemap.xml (data de azi pentru paginile schimbate)
//   node tools/sitemap-lastmod.mjs --date 2026-12-01
//   node tools/sitemap-lastmod.mjs --check    iese cu 1 dacă o pagină s-a schimbat fără ca lastmod să fie reînnoit
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const HUB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITEMAP = path.join(HUB, 'sitemap.xml');
const STATE = path.join(HUB, 'data', 'sitemap-state.json');
const ORIGIN = 'https://chiuta.ro/';
const args = process.argv.slice(2);
const check = args.includes('--check');
const di = args.indexOf('--date');
const today = di >= 0 ? args[di + 1] : new Date().toISOString().slice(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) { console.error('data trebuie să fie AAAA-LL-ZZ'); process.exit(2); }

const xml = fs.readFileSync(SITEMAP, 'utf8');
const urls = [...xml.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod><\/url>/g)].map((m) => ({loc: m[1], lastmod: m[2]}));
if (!urls.length) { console.error('sitemap.xml nu conține intrări <url>'); process.exit(2); }
const fileOf = (loc) => { const p = loc.slice(ORIGIN.length); return p === '' || p.endsWith('/') ? p + 'index.html' : p; };
const sha = (f) => createHash('sha256').update(fs.readFileSync(path.join(HUB, f))).digest('hex');
let state = {}; try { state = JSON.parse(fs.readFileSync(STATE, 'utf8')); } catch { /* prima rulare */ }

const stale = [];
const next = {};
for (const u of urls) {
  const f = fileOf(u.loc);
  if (!fs.existsSync(path.join(HUB, f))) { console.error('lipsește fișierul pentru ' + u.loc + ' (' + f + ')'); process.exit(2); }
  const h = sha(f), prev = state[f];
  const changed = !prev || prev.sha256 !== h;
  next[f] = changed ? {sha256: h, date: today} : prev;
  if (changed || u.lastmod !== next[f].date) stale.push(f + (changed ? ' (conținut schimbat)' : ' (lastmod ≠ stare)'));
  u.lastmod = next[f].date;
}
if (check) {
  if (stale.length) { console.error('lastmod învechit pentru:\n  ' + stale.join('\n  ') + '\nrulează: node tools/sitemap-lastmod.mjs'); process.exit(1); }
  console.log('sitemap-lastmod ok · ' + urls.length + ' pagini');
  process.exit(0);
}
let out = xml;
for (const u of urls) out = out.replace(new RegExp('(<loc>' + u.loc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '</loc><lastmod>)[^<]+(</lastmod>)'), '$1' + u.lastmod + '$2');
fs.writeFileSync(SITEMAP, out);
fs.mkdirSync(path.dirname(STATE), {recursive: true});
fs.writeFileSync(STATE, JSON.stringify(next, null, 1) + '\n');
console.log('sitemap-lastmod: ' + (stale.length ? stale.length + ' pagini actualizate' : 'neschimbat'));
