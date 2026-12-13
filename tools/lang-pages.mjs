#!/usr/bin/env node
// lang-pages — pagini statice de intrare pe limbă (<limbă>/index.html), pentru hreflang real.
// Hubul schimbă limba prin JavaScript pe un singur URL, deci motoarele de căutare nu pot lega limbile între ele;
// aici fiecare limbă a interfeței (data/limbi.json) are o pagină HTML fără JavaScript, cu lista completă a aplicațiilor.
//   node tools/lang-pages.mjs          scrie <limbă>/index.html pentru fiecare limbă
//   node tools/lang-pages.mjs --check  iese cu 1 dacă fișierele nu sunt la zi
// Texte: CONTENT și T din index.html (limbile de bază) și data/hub-i18n/<limbă>.json + apps/<limbă>.json (celelalte), cu engleza ca rezervă cheie cu cheie.
// Linkurile aplicațiilor (live, README) vin din cardurile din index.html. Fără scripturi, fără cereri externe.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const HUB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://chiuta.ro/';
const check = process.argv.includes('--check');
const reg = JSON.parse(fs.readFileSync(path.join(HUB, 'data', 'limbi.json'), 'utf8'));
const LANGS = reg.order;
const CORE = ['en', 'ro', 'fr', 'it', 'es', 'pt', 'de', 'hu'];
const html = fs.readFileSync(path.join(HUB, 'index.html'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

// ---- texte ----
const CONTENT = JSON.parse(html.match(/const CONTENT=(\{[\s\S]*?\});\nfunction applyContent/)[1]);
const tStart = html.indexOf('\nconst T = {') + 1, tEnd = html.indexOf('\n};\n', tStart) + 3;
const T = vm.runInNewContext('(function(){' + html.slice(tStart, tEnd) + ';return T;})()');
const cStart = html.indexOf('\nconst CTRL = {') + 1, cEnd = html.indexOf('\n};\n', cStart) + 3;
const CTRL = vm.runInNewContext('(function(){' + html.slice(cStart, cEnd) + ';return CTRL;})()');
const dict = {};
for (const l of LANGS) {
  if (CORE.includes(l)) { dict[l] = {T: T[l] || {}, CTRL: CTRL[l] || {}, sections: CONTENT[l].sections || {}, misc: CONTENT[l].misc || {}, apps: CONTENT[l].apps || {}}; continue; }
  const d = JSON.parse(fs.readFileSync(path.join(HUB, 'data', 'hub-i18n', `${l}.json`), 'utf8'));
  const af = path.join(HUB, 'data', 'hub-i18n', 'apps', `${l}.json`);
  dict[l] = {T: d.T || {}, CTRL: d.CTRL || {}, sections: d.sections || {}, misc: d.misc || {}, apps: fs.existsSync(af) ? JSON.parse(fs.readFileSync(af, 'utf8')).apps || {} : {}};
}

// ---- carduri ----
const cards = [];
for (const chunk of html.split('<div class="app-card"').slice(1)) {
  const c = chunk.split('<div class="sec-head"')[0];
  const cat = /data-cat="([^"]+)"/.exec(c)[1];
  const key = /data-c="apps\|([^|"]+)\|title"/.exec(c)[1];
  const live = /<a class="card-link live-link" href="([^"]+)"/.exec(c);
  const readme = /<a class="card-link" href="([^"]+)"/.exec(c);
  cards.push({cat, key, live: live && unesc(live[1]), readme: readme && unesc(readme[1])});
}
const cats = [...new Set(cards.map((c) => c.cat))];

// ---- pagină ----
const pick = (l, get) => { const v = get(dict[l]); if (typeof v === 'string' && v.trim()) return {t: v.trim(), lang: l}; const e = get(dict.en); return {t: String(e || '').trim(), lang: 'en'}; };
const tag = (o, l) => (o.lang === l ? '' : ` lang="${o.lang}"`);
const href = (l) => ORIGIN + l + '/';

function page(l) {
  const meta = reg.languages[l], bcp = meta.bcp47 || l;
  const tl = pick(l, (d) => d.T.taglineStrong).t, rest = pick(l, (d) => d.T.taglineRest).t.replace(/^[\s—–-]+/, '');
  const note = pick(l, (d) => d.T.noteTxt).t;
  const open = pick(l, (d) => d.misc.open).t, gh = pick(l, (d) => d.misc.github).t;
  const transp = pick(l, (d) => d.T.transpLink).t;
  const title = `A.I. Chiuță — ${tl}`;
  const desc = `${tl}: ${rest}`;
  const alt = LANGS.map((x) => `<link rel="alternate" hreflang="${reg.languages[x].bcp47 || x}" href="${href(x)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${ORIGIN}">`;
  let body = '';
  for (const cat of cats) {
    const st = pick(l, (d) => (d.sections[cat] || {}).title), si = pick(l, (d) => (d.sections[cat] || {}).intro);
    body += `<section aria-labelledby="s-${cat}">\n<h2 id="s-${cat}"${tag(st, l)}>${esc(st.t)}</h2>\n${si.t ? `<p${tag(si, l)}>${esc(si.t)}</p>\n` : ''}<ul class="apps">\n`;
    for (const c of cards.filter((x) => x.cat === cat)) {
      const nm = pick(l, (d) => (d.apps[c.key] || {}).title), ln = pick(l, (d) => (d.apps[c.key] || {}).line);
      const links = [c.live && `<a href="${esc(c.live)}" rel="noopener">${esc(open)}</a>`, c.readme && `<a href="${esc(c.readme)}" rel="noopener">README</a>`].filter(Boolean).join(' · ');
      body += `<li><h3 translate="no">${esc(nm.t || c.key)}</h3><p${tag(ln, l)}>${esc(ln.t)}</p><p class="links">${links}</p></li>\n`;
    }
    body += '</ul>\n</section>\n';
  }
  return `<!DOCTYPE html>
<html lang="${bcp}" dir="${meta.dir === 'rtl' ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${href(l)}">
${alt}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${href(l)}">
<meta property="og:locale" content="${bcp.replace('-', '_')}">
<meta property="og:image" content="${ORIGIN}og-image.png">
<link rel="stylesheet" href="../lang-pages.css">
</head>
<body>
<a class="skip" href="#main">${esc(pick(l, (d) => d.CTRL && d.CTRL.skip).t || 'Skip to content')}</a>
<header>
<p class="brand">A.I. Chiuță</p>
<h1>${esc(tl)}</h1>
</header>
<main id="main">
<p class="intro">${esc(rest)}</p>
<p class="intro">${esc(note)}</p>
<p><a class="cta" href="${ORIGIN}?lang=${l}">${esc(open)} — chiuta.ro</a></p>
${body}</main>
<footer>
<p><a href="../transparenta.html">${esc(transp)}</a> · <a href="../confidentialitate.html">Confidențialitate · Privacy</a> · <a href="../licente.html">Licențe · Licences</a> · <a href="https://github.com/chiuta" rel="noopener">${esc(gh)}</a></p>
</footer>
</body>
</html>
`;
}

let bad = 0, total = 0;
for (const l of LANGS) {
  const f = path.join(HUB, l, 'index.html'), out = page(l);
  total += out.length;
  if (check) { if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== out) { console.error(`învechit: ${l}/index.html`); bad++; } continue; }
  fs.mkdirSync(path.dirname(f), {recursive: true});
  if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== out) fs.writeFileSync(f, out);
}
if (check) { if (bad) { console.error('rulează: node tools/lang-pages.mjs'); process.exit(1); } console.log(`lang-pages ok · ${LANGS.length} pagini · ${cards.length} aplicații · ${cats.length} secțiuni`); }
else console.log(`lang-pages: ${LANGS.length} pagini · ${cards.length} aplicații · ${cats.length} secțiuni · ${(total / 1024).toFixed(0)} KB`);
