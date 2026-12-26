#!/usr/bin/env node
// Generează subtitrările WebVTT + transcript pentru limbile suplimentare (peste cele 8 de bază),
// pornind de la <slug>/en.vtt (timpii rămân identici) și de la data/demo-i18n/<lg>.json
// (cheie = replica engleză exactă, valoare = traducerea). Titlurile aplicațiilor rămân neschimbate.
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(process.argv[2] || '.');
const I18N = path.join(root, 'data/demo-i18n');
const man = JSON.parse(fs.readFileSync(path.join(root, 'demo/manifest.json'), 'utf8'));
const langs = fs.readdirSync(I18N).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).sort();
const titles = new Set(man.items.map(i => i.title));
const tr = Object.fromEntries(langs.map(l => [l, JSON.parse(fs.readFileSync(path.join(I18N, l + '.json'), 'utf8'))]));
const SEP = ' — ';
function t(l, s) {
  if (tr[l][s]) return tr[l][s];
  const f = s.replace(/\s*\n\s*/g, ' ');
  if (f !== s) return t(l, f);
  if (titles.has(s)) return s;
  const i = s.indexOf(SEP);
  if (i > 0 && titles.has(s.slice(0, i))) { const x = tr[l][s.slice(i + SEP.length)]; if (x) return s.slice(0, i) + SEP + x; }
  throw new Error(l + ': lipsește „' + s + '"');
}
function conv(l, vtt) {
  return vtt.replace(/\s+$/, '').split('\n\n').map(b => {
    const ls = b.split('\n'); const k = ls.findIndex(x => x.includes('-->'));
    if (k < 0) return b;
    return [...ls.slice(0, k + 1), t(l, ls.slice(k + 1).join('\n'))].join('\n');
  }).join('\n\n') + '\n';
}
let n = 0;
for (const it of man.items) {
  const todo = langs.filter(l => !it.vtt[l]); // doar limbile lipsă (demo-urile native au unele subtitrări scrise direct)
  if (!todo.length) continue;
  const d = path.join(root, 'demo', it.slug);
  const en = fs.readFileSync(path.join(d, 'en.vtt'), 'utf8');
  const tp = path.join(d, 'transcript.json'); const tj = JSON.parse(fs.readFileSync(tp, 'utf8'));
  for (const l of todo) {
    fs.writeFileSync(path.join(d, l + '.vtt'), conv(l, en)); n++;
    tj[l] = tj.en.map(s => t(l, s));
    it.vtt[l] = it.slug + '/' + l + '.vtt';
  }
  fs.writeFileSync(tp, JSON.stringify(tj, null, 1) + '\n');
}
for (const sec of Object.keys(man.reels)) {
  const r = man.reels[sec];
  const f = path.join(root, 'demo/reels', sec + '.en.vtt'); if (!fs.existsSync(f)) continue;
  const en = fs.readFileSync(f, 'utf8');
  for (const l of langs.filter(x => !(r.vtt && r.vtt[x]))) {
    fs.writeFileSync(path.join(root, 'demo/reels', sec + '.' + l + '.vtt'), conv(l, en)); n++;
    if (r.vtt) r.vtt[l] = 'reels/' + sec + '.' + l + '.vtt';
  }
}
man.langs = [...new Set([...man.langs, ...langs])];
fs.writeFileSync(path.join(root, 'demo/manifest.json'), JSON.stringify(man, null, 1) + '\n');
console.log('subtitrări scrise:', n, 'limbi:', langs.join(','));
