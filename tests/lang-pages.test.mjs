// Teste pentru paginile statice pe limbă (<limbă>/index.html). Rulare: node tests/lang-pages.test.mjs — doar Node, fără browser.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HUB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reg = JSON.parse(fs.readFileSync(path.join(HUB, 'data', 'limbi.json'), 'utf8'));
const LANGS = reg.order, ORIGIN = 'https://chiuta.ro/';
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.error('  ✗ ' + m); } };
const hub = fs.readFileSync(path.join(HUB, 'index.html'), 'utf8');
const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
ok(LANGS.length === 27, `27 de limbi în registru, găsite ${LANGS.length}`);

// cardurile din hub: link live și README pe cheie
const cards = {};
for (const chunk of hub.split('<div class="app-card"').slice(1)) {
  const c = chunk.split('<div class="sec-head"')[0];
  const key = /data-c="apps\|([^|"]+)\|title"/.exec(c)[1];
  const live = /<a class="card-link live-link" href="([^"]+)"/.exec(c), rd = /<a class="card-link" href="([^"]+)"/.exec(c);
  cards[key] = {live: live && unesc(live[1]), readme: rd && unesc(rd[1])};
}
ok(Object.keys(cards).length === 172, `172 carduri în hub, găsite ${Object.keys(cards).length}`);
const expectedLinks = Object.values(cards).flatMap((c) => [c.live, c.readme].filter(Boolean)).sort();

// hreflang din index.html
const hubAlt = [...hub.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => m[1] + ' ' + m[2]);
ok(hubAlt.length === 28, `index.html: 28 alternate hreflang, găsite ${hubAlt.length}`);
const expectAlt = LANGS.map((l) => `${reg.languages[l].bcp47 || l} ${ORIGIN}${l}/`).concat(`x-default ${ORIGIN}`);
ok(JSON.stringify(hubAlt) === JSON.stringify(expectAlt), 'index.html: alternatele diferă de cele ale paginilor pe limbă');
ok(/new URLSearchParams\(location\.search\)\.get\('lang'\)/.test(hub), 'index.html nu citește ?lang=');

const titles = {};
let altRef = null;
for (const l of LANGS) {
  const f = path.join(HUB, l, 'index.html');
  if (!fs.existsSync(f)) { ok(false, `${l}/index.html lipsește`); continue; }
  const h = fs.readFileSync(f, 'utf8'), meta = reg.languages[l], bcp = meta.bcp47 || l;
  const tag = (re) => (re.exec(h) || [])[1];
  ok(new RegExp(`<html lang="${bcp}" dir="${meta.dir === 'rtl' ? 'rtl' : 'ltr'}">`).test(h), `${l}: lang/dir greșite`);
  ok(tag(/<link rel="canonical" href="([^"]+)">/) === `${ORIGIN}${l}/`, `${l}: canonical nu e el însuși`);
  const alt = [...h.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => m[1] + ' ' + m[2]);
  ok(alt.length === 28 && alt.includes(`${bcp} ${ORIGIN}${l}/`) && alt.includes(`x-default ${ORIGIN}`), `${l}: hreflang incomplet (${alt.length}) sau fără auto-referință`);
  ok(JSON.stringify(alt) === JSON.stringify(expectAlt), `${l}: hreflang diferit de index.html`);
  altRef = altRef || alt;
  ok(/<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">/.test(h), `${l}: CSP`);
  ok(!/<script/i.test(h), `${l}: conține <script>`);
  ok(!/ style="|<style/i.test(h), `${l}: stil inline`);
  ok(!/\son[a-z]+=/i.test(h.replace(/<a [^>]*>/g, '')), `${l}: handler inline`);
  // resurse: singura încărcare permisă e ../lang-pages.css; orice altceva cu http(s) trebuie să fie doar <a href>
  const loads = [...h.matchAll(/<(link|img|iframe|source|video|audio|embed|object)\b[^>]*?(?:href|src)="([^"]+)"/g)].filter((m) => !(m[1] === 'link' && /rel="(alternate|canonical)"/.test(m[0])));
  ok(loads.length === 1 && loads[0][2] === '../lang-pages.css', `${l}: resurse neașteptate: ${loads.map((m) => m[2]).join(', ')}`);
  ok(!/url\(|@import/.test(h), `${l}: url()/@import`);
  ok(/<a class="skip" href="#main">/.test(h) && /<header>/.test(h) && /<main id="main">/.test(h) && /<footer>/.test(h), `${l}: skip-link/repere`);
  ok((h.match(/<h1[ >]/g) || []).length === 1, `${l}: exact un h1`);
  ok(h.includes(`href="${ORIGIN}?lang=${l}"`), `${l}: lipsește linkul spre catalogul interactiv`);
  ok(/transparenta\.html/.test(h) && /confidentialitate\.html/.test(h) && /licente\.html/.test(h), `${l}: subsol`);
  const lis = h.split('<li>').slice(1).map((x) => x.split('</li>')[0]);
  ok(lis.length === 172, `${l}: ${lis.length} aplicații (așteptat 172)`);
  const links = lis.flatMap((li) => [...li.matchAll(/<a href="([^"]+)"/g)].map((m) => unesc(m[1]))).sort();
  ok(JSON.stringify(links) === JSON.stringify(expectedLinks), `${l}: linkurile aplicațiilor diferă de cele din carduri`);
  ok((h.match(/<h2 /g) || []).length === 19, `${l}: ${(h.match(/<h2 /g) || []).length} secțiuni (așteptat 19)`);
  // orice href absolut e doar pe <a> sau pe link rel alternate/canonical, meta og:*
  const abs = [...h.matchAll(/<(\w+)\b[^>]*?\b(?:href|src)="(https?:[^"]+)"/g)].filter((m) => m[1] !== 'a' && m[1] !== 'link');
  ok(abs.length === 0, `${l}: resurse http(s) în afara <a>`);
  titles[l] = unesc(tag(/<title>([^<]*)<\/title>/));
  ok(tag(/<meta name="description" content="([^"]+)">/), `${l}: fără meta description`);
}
// titlu localizat ≠ engleză, în afara limbilor care împart șirul
const SHARED = new Set(['en']);
for (const l of LANGS) if (!SHARED.has(l)) ok(titles[l] !== titles.en, `${l}: titlul e identic cu cel englezesc`);
ok(fs.existsSync(path.join(HUB, 'lang-pages.css')), 'lang-pages.css lipsește');
const css = fs.readFileSync(path.join(HUB, 'lang-pages.css'), 'utf8');
ok(/prefers-color-scheme: dark/.test(css) && /prefers-reduced-motion/.test(css), 'css: lipsesc prefers-color-scheme / prefers-reduced-motion');
ok(!/\/(?:[a-z]{2,3})\/index\.html/.test(fs.readFileSync(path.join(HUB, 'sw.js'), 'utf8').replace(/demo\/[^'"]*/g, '')), 'sw.js nu trebuie să pună în cache paginile pe limbă');
const sm = fs.readFileSync(path.join(HUB, 'sitemap.xml'), 'utf8');
ok(sm.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'), 'sitemap: lipsește xmlns:xhtml');
for (const l of LANGS) ok(sm.includes(`<loc>${ORIGIN}${l}/</loc>`), `sitemap: lipsește ${l}/`);
ok((sm.match(/<xhtml:link /g) || []).length === 28 * 28, 'sitemap: număr de xhtml:link');
console.log(fails ? `${fails} verificări eșuate` : `lang-pages.test: ok · ${LANGS.length} pagini × 172 aplicații`);
process.exit(fails ? 1 : 0);
