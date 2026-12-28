#!/usr/bin/env node
// tools/tv/build.mjs — generează tv/channels.js (vitrina „Chiuță TV”) din demo/manifest.json și din fișierele de pe disc.
// Folosire: node tools/tv/build.mjs          (scrie fișierul)
//           node tools/tv/build.mjs --check  (doar verifică că e la zi; iese cu 1 dacă nu)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const demo = path.join(root, 'demo');
const out = path.join(root, 'tv', 'channels.js');
const has = (...p) => fs.existsSync(path.join(demo, ...p));

const manifest = JSON.parse(fs.readFileSync(path.join(demo, 'manifest.json'), 'utf8'));
const langs = JSON.parse(fs.readFileSync(path.join(root, 'data', 'limbi.json'), 'utf8')).order;

const items = [];
for (const it of manifest.items) {
  const slug = it.slug;
  if (!/^[A-Za-z0-9._-]+$/.test(slug)) throw new Error('slug neașteptat: ' + slug);
  if (!has(slug, 'video.mp4') || !has(slug, 'poster.jpg')) continue;
  const loc = langs.filter((l) => has(slug, 'loc', l, 'video.mp4') && has(slug, 'loc', l, `${l}.vtt`));
  const noVtt = langs.filter((l) => !has(slug, `${l}.vtt`) && !loc.includes(l));
  items.push([slug, Math.round((it.duration || 0) * 10) / 10, loc.join(' '), noVtt.join(' ')]);
}

const text = '/* generat de tools/tv/build.mjs din demo/manifest.json; nu edita manual. [slug, durată (s), limbi cu video localizat, limbi fără subtitrare] */\n' +
  'window.TVCH={v:1,items:[\n' + items.map((r) => JSON.stringify(r)).join(',\n') + '\n]};\n';

// preîncărcarea din index.html trebuie să fie cadrul primului canal (elementul LCP)
const hub = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (!hub.includes(`<link rel="preload" as="image" href="demo/${items[0][0]}/poster.jpg"`)) { console.error(`index.html: preload-ul trebuie să indice demo/${items[0][0]}/poster.jpg`); process.exit(1); }

if (process.argv.includes('--check')) {
  const cur = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
  if (cur !== text) {
    console.error('tv/channels.js nu e la zi: rulează node tools/tv/build.mjs');
    process.exit(1);
  }
  console.log(`tv/channels.js la zi: ${items.length} canale.`);
} else {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, text);
  console.log(`tv/channels.js: ${items.length} canale.`);
}
