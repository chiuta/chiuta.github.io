#!/usr/bin/env node
// Construiește demo/i18n/<lg>.json pentru limbile suplimentare ale paginii demo/:
//   ui + intros (traduse, data/demo-i18n-ui/<lg>.json), titlurile secțiunilor și
//   descrierile/etichetele aplicațiilor (din data/hub-i18n). Pagina le încarcă la cerere.
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(process.argv[2] || '.');
const man = JSON.parse(fs.readFileSync(path.join(root, 'demo/manifest.json'), 'utf8'));
const UI = path.join(root, 'data/demo-i18n-ui');
const out = path.join(root, 'demo/i18n'); fs.mkdirSync(out, { recursive: true });
const langs = fs.readdirSync(UI).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).sort();
for (const l of langs) {
  const ui = JSON.parse(fs.readFileSync(path.join(UI, l + '.json'), 'utf8'));
  const hub = JSON.parse(fs.readFileSync(path.join(root, 'data/hub-i18n', l + '.json'), 'utf8'));
  const apps = JSON.parse(fs.readFileSync(path.join(root, 'data/hub-i18n/apps', l + '.json'), 'utf8')).apps;
  const sections = {}, intros = {}, items = {};
  for (const k of Object.keys(man.sections)) {
    sections[k] = hub.sections?.[k]?.title || man.sections[k].en;
    intros[k] = ui.intros[k] || hub.sections?.[k]?.intro || man.intros[k].en;
  }
  for (const it of man.items) { const a = apps[it.slug]; if (a) items[it.slug] = { line: a.line, tag: (a.tags || [])[0] || '' }; }
  fs.writeFileSync(path.join(out, l + '.json'), JSON.stringify({ ui: ui.ui, sections, intros, items }));
}
console.log('demo/i18n:', langs.length, 'limbi');
