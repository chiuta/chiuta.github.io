#!/usr/bin/env node
// build-app-pages — generează (idempotent) paginile statice de prezentare ale aplicațiilor, sitemap.xml și fluxurile Atom.
//   app/<slug>/index.html          engleză (x-default)         app/<slug>/<lang>/index.html   ro, fr, it, es, pt, de, hu
//   sitemap.xml                    toate paginile + xhtml:link hreflang (intrările din afara app/ se păstrează neschimbate)
//   feed.en.xml, feed.ro.xml, feed.xml (= engleza)  „Ce e nou”
// Sursa: DOAR datele din index.html (carduri, CONTENT în 8 limbi, X_I18N, #catalog-meta). Nu inventează text:
// ce lipsește într-o limbă lipsește și din pagină. Fără rețea, fără JavaScript în pagini, CSP cu hash pentru singurul <style>.
// Folosire: node tools/build-app-pages.mjs [--check]   (--check iese cu 1 dacă ceva diferă de ce ar genera)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const HUB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://chiuta.ro';
const LANGS = ['en', 'ro', 'fr', 'it', 'es', 'pt', 'de', 'hu'];
const LOCALE = {en: 'en_US', ro: 'ro_RO', fr: 'fr_FR', it: 'it_IT', es: 'es_ES', pt: 'pt_PT', de: 'de_DE', hu: 'hu_HU'};
const ENDONYM = {en: 'English', ro: 'Română', fr: 'Français', it: 'Italiano', es: 'Español', pt: 'Português', de: 'Deutsch', hu: 'Magyar'};
const check = process.argv.includes('--check');

/* ── Texte noi (singurele care nu există în index.html). Cele neromâne/neengleze sunt asistate de IA, nerevizuite nativ. ── */
const NEW = {
  en: {back: 'All apps', langNav: 'Language', home: 'chiuta.ro catalog', mit: 'MIT licence', aiNote: '', related: 'Related', page: 'Presentation page', stateLbl: 'Status', noOpen: 'No public web or install page yet; see the README.', cat: 'Section'},
  ro: {back: 'Toate aplicațiile', langNav: 'Limbă', home: 'Catalogul chiuta.ro', mit: 'Licență MIT', aiNote: '', related: 'Înrudite', page: 'Pagină de prezentare', stateLbl: 'Stare', noOpen: 'Încă nu are pagină publică sau de instalare; vezi README.', cat: 'Secțiune'},
  fr: {back: 'Toutes les applications', langNav: 'Langue', home: 'Catalogue chiuta.ro', mit: 'Licence MIT', aiNote: 'Traduction assistée par IA, non révisée par un locuteur natif.', related: 'Voir aussi', page: 'Page de présentation', stateLbl: 'État', noOpen: 'Pas encore de page publique ni d’installation ; voir le README.', cat: 'Section'},
  it: {back: 'Tutte le app', langNav: 'Lingua', home: 'Catalogo chiuta.ro', mit: 'Licenza MIT', aiNote: 'Traduzione assistita da IA, non rivista da un madrelingua.', related: 'Correlate', page: 'Pagina di presentazione', stateLbl: 'Stato', noOpen: 'Non ha ancora una pagina pubblica o di installazione; vedi il README.', cat: 'Sezione'},
  es: {back: 'Todas las aplicaciones', langNav: 'Idioma', home: 'Catálogo de chiuta.ro', mit: 'Licencia MIT', aiNote: 'Traducción asistida por IA, no revisada por un hablante nativo.', related: 'Relacionadas', page: 'Página de presentación', stateLbl: 'Estado', noOpen: 'Aún no tiene página pública ni de instalación; consulta el README.', cat: 'Sección'},
  pt: {back: 'Todas as aplicações', langNav: 'Idioma', home: 'Catálogo chiuta.ro', mit: 'Licença MIT', aiNote: 'Tradução assistida por IA, não revista por um falante nativo.', related: 'Relacionadas', page: 'Página de apresentação', stateLbl: 'Estado', noOpen: 'Ainda não tem página pública nem de instalação; veja o README.', cat: 'Secção'},
  de: {back: 'Alle Apps', langNav: 'Sprache', home: 'Katalog chiuta.ro', mit: 'MIT-Lizenz', aiNote: 'KI-gestützte Übersetzung, nicht von Muttersprachlern geprüft.', related: 'Verwandt', page: 'Vorstellungsseite', stateLbl: 'Status', noOpen: 'Noch keine öffentliche Seite oder Installation; siehe README.', cat: 'Bereich'},
  hu: {back: 'Összes alkalmazás', langNav: 'Nyelv', home: 'chiuta.ro katalógus', mit: 'MIT licenc', aiNote: 'MI-támogatott fordítás, anyanyelvi lektorálás nélkül.', related: 'Kapcsolódó', page: 'Bemutatóoldal', stateLbl: 'Állapot', noOpen: 'Még nincs nyilvános vagy telepítési oldala; lásd a README-t.', cat: 'Szakasz'},
};
const FEED = {
  en: {title: 'chiuta.ro: what is new', sub: 'Recent substantive changes and updates to the free, offline-first apps in the chiuta.ro catalog.', upd: 'Updated'},
  ro: {title: 'chiuta.ro: ce e nou', sub: 'Schimbări de fond și actualizări recente ale aplicațiilor gratuite, offline-first, din catalogul chiuta.ro.', upd: 'Actualizat'},
};

/* ── Citirea datelor din index.html ── */
const html = fs.readFileSync(path.join(HUB, 'index.html'), 'utf8');
function grabLiteral(name) {
  const k = html.indexOf('const ' + name + '=');
  if (k < 0) throw new Error('lipsește const ' + name + ' în index.html');
  const a = k + ('const ' + name + '=').length;
  let j = a, d = 0, q = null;
  for (; j < html.length; j++) {
    const c = html[j];
    if (q) { if (c === '\\') { j++; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; continue; }
    if (c === '{' || c === '[') d++;
    if (c === '}' || c === ']') { d--; if (d === 0) { j++; break; } }
  }
  return html.slice(a, j);
}
const CONTENT = JSON.parse(grabLiteral('CONTENT'));
const X = vm.runInNewContext('(' + grabLiteral('X_I18N') + ')', Object.create(null), {timeout: 2000});
const META = JSON.parse(/<script type="application\/json" id="catalog-meta">([\s\S]*?)<\/script>/.exec(html)[1]);
const appMeta = META.apps || {};
const rel = META.relations || {};

function attr(s, n) { const m = new RegExp('\\s' + n + '="([^"]*)"').exec(s); return m ? m[1] : null; }
const cards = html.split('<div class="app-card"').slice(1).map((c) => {
  const head = c.slice(0, c.indexOf('>'));
  const name = /data-c="apps\|([^|"]+)\|title"/.exec(c)[1];
  const links = [...c.matchAll(/<a class="card-link([^"]*)" href="([^"]*)"/g)].map((m) => ({cls: m[1].trim(), href: m[2]}));
  const live = links.find((l) => /live-link/.test(l.cls));
  const readme = links.find((l) => /github\.com/.test(l.href) && !/live-link|demo-link/.test(l.cls));
  const demo = links.find((l) => /demo-link/.test(l.cls));
  const ver = /class="card-ver" data-ver="([^"]*)" data-upd="([^"]*)"/.exec(c);
  return {
    name, slug: slugOf(name), cat: attr(head, 'data-cat'), langs: (attr(head, 'data-langs') || '').split(',').filter(Boolean),
    off: attr(head, 'data-off'), status: attr(head, 'data-status'), plat: attr(head, 'data-plat'),
    open: live ? live.href : null, readme: readme ? readme.href : null, demo: demo ? demo.href : null,
    ver: ver ? ver[1] : null, upd: ver ? ver[2] : null,
  };
});
function slugOf(n) { return n.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, ''); }
const slugs = new Set();
for (const c of cards) { if (slugs.has(c.slug)) throw new Error('slug dublat: ' + c.slug); slugs.add(c.slug); }
const bySlug = Object.fromEntries(cards.map((c) => [c.name, c]));
// Data „ultimei schimbări de fond” (catalog-meta) sau, în lipsă, data fișierului/aplicației din card (data-upd).
const dateOf = (c) => (appMeta[c.name] && appMeta[c.name].substantive) || c.upd || '2026-01-01';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pageUrl = (c, l) => `${ORIGIN}/app/${c.slug}/${l === 'en' ? '' : l + '/'}`;
const T = (l, k) => (X[l] && X[l][k]) || X.en[k];
const num = (l, n) => String(n).replace('.', l === 'en' || l === 'hu' ? '.' : ',');
const txt = (l, name, k) => { const a = (CONTENT[l] && CONTENT[l].apps && CONTENT[l].apps[name]) || null; return a && a[k] ? a[k] : null; };
const hasLang = (l, c) => !!txt(l, c.name, 'line');

/* ── Categorii și sistem de operare derivate din datele existente (fără afirmații noi) ── */
const CATEGORY = {jocuri: 'GameApplication', 'rust-jocuri': 'GameApplication', educatie: 'EducationalApplication', stiinta: 'EducationalApplication', 'rust-stiinta': 'EducationalApplication', teren: 'EducationalApplication', cultura: 'ReferenceApplication', literatura: 'EntertainmentApplication', sunet: 'MultimediaApplication', confidentialitate: 'SecurityApplication', extensii: 'BrowserApplication', gospodarie: 'LifestyleApplication'};
function osOf(c) {
  if (c.plat !== 'native') return 'Web browser';
  const en = ((txt('en', c.name, 'line') || '') + ' ' + (txt('en', c.name, 'detail') || ''));
  const o = [];
  if (/Android/i.test(en)) o.push('Android');
  if (/iPhone|iPad|\bIPA\b|\biOS\b/.test(en)) o.push('iOS');
  if (/Windows/.test(en)) o.push('Windows');
  if (/macOS/.test(en)) o.push('macOS');
  if (/Linux/.test(en)) o.push('Linux');
  if (!o.length && c.cat === 'extensii') return 'Web browser (extension)';
  return o.length ? o.join(', ') : 'See README';
}
function licenseOf(c) {
  const en = (txt('en', c.name, 'detail') || '');
  const m = /licen[cs]es?[^.]*/i.exec(en);
  if (!m) return 'https://opensource.org/license/mit'; // regula portofoliului: MIT (GHID-AUTORI § 0)
  const t = m[0];
  if (/\bMIT\b/.test(t) && !/AGPL|GPL|MPL|Apache|BSD/.test(t)) return 'https://opensource.org/license/mit';
  return null; // licențe multiple sau diferite: nu afirmăm MIT, README-ul rămâne sursa
}

/* ── CSS unic, cu hash în CSP ── */
const CSS = `:root{color-scheme:light dark;--bg:#fff;--fg:#1a1a24;--mut:#4a4a5a;--ln:#c9c9d6;--card:#f5f5fa;--ac:#0b4fb3;--on:#fff}
@media (prefers-color-scheme:dark){:root{--bg:#0f0e1a;--fg:#ececf4;--mut:#b4b4c6;--ln:#3a3956;--card:#181730;--ac:#9cc2ff;--on:#0f0e1a}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:1rem/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--ac)}a:focus-visible{outline:3px solid var(--ac);outline-offset:2px}
.wrap{max-width:46rem;margin:0 auto;padding:1rem 1.25rem 3rem}
header.top{display:flex;flex-wrap:wrap;gap:.5rem 1.25rem;justify-content:space-between;align-items:center;padding:.5rem 0 1rem;border-bottom:1px solid var(--ln)}
nav ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:.25rem .75rem}
h1{font-size:2rem;line-height:1.2;margin:1.5rem 0 .25rem;overflow-wrap:anywhere}h2{font-size:1.15rem;margin:2rem 0 .5rem}
.lead{font-size:1.1rem;margin:.5rem 0 1rem}.sec{color:var(--mut);margin:0}
.bd{display:flex;flex-wrap:wrap;gap:.5rem;list-style:none;margin:1rem 0;padding:0}
.bd li{border:1px solid var(--ln);border-radius:999px;padding:.1rem .7rem;background:var(--card);font-size:.9rem}
.act{display:flex;flex-wrap:wrap;gap:.75rem;margin:1.25rem 0}
.btn{display:inline-block;padding:.6rem 1.1rem;border-radius:.5rem;border:2px solid var(--ac);text-decoration:none;font-weight:600}
.btn.pri{background:var(--ac);color:var(--on)}
.note{border-left:4px solid var(--ac);background:var(--card);padding:.5rem .9rem;margin:1rem 0}
dl{margin:0}dt{font-weight:700;margin-top:1rem}dd{margin:.15rem 0 0}
.rel{display:flex;flex-wrap:wrap;gap:.5rem;list-style:none;padding:0}.rel a{display:inline-block;padding:.25rem .7rem;border:1px solid var(--ln);border-radius:.5rem}
footer{margin-top:2.5rem;padding-top:1rem;border-top:1px solid var(--ln);color:var(--mut);font-size:.9rem}`;
const CSS_HASH = crypto.createHash('sha256').update(CSS).digest('base64');
const CSP = `default-src 'none'; style-src 'sha256-${CSS_HASH}'; img-src 'self'; base-uri 'none'; form-action 'none'`;

/* ── Pagina unei aplicații într-o limbă ── */
function renderPage(c, l) {
  const m = appMeta[c.name] || {};
  const N = NEW[l], t = (k) => T(l, k);
  const line = txt(l, c.name, 'line'), detail = txt(l, c.name, 'detail');
  const sec = CONTENT[l].sections && CONTENT[l].sections[c.cat];
  const fisa = m.fisa ? (m.fisa[l] || null) : null;
  const url = pageUrl(c, l);
  const stLabel = {stable: t('stStable'), experimental: t('stExperimental'), alpha: t('stAlpha'), lab: t('stLab')}[c.status] || c.status;
  const offLabel = {full: t('bdOffFull'), part: t('bdOffPart'), no: t('bdOffNo')}[c.off];
  const badges = [`${N.stateLbl}: ${stLabel}`, offLabel, c.plat === 'native' ? t('platNativeLong') : t('platWebLong')].filter(Boolean);
  const health = !!m.health, fragile = !!m.fragile;
  if (health) badges.push(t('bdHealth'));
  if (fragile) badges.push(t('bdFragile'));
  const ev = m.evidence && typeof m.evidence.level === 'number' ? m.evidence.level : null;
  if (ev !== null) badges.push(`${t('fEvid')} ${ev}/4: ${t('ev' + ev)}`);
  const notes = [];
  if (health) notes.push(t('healthNote'));
  if (fragile) notes.push(t('fragileNote'));
  if (ev === 0) notes.push(t('evMode'));
  if (c.cat === 'cultura' && CONTENT[l].misc && CONTENT[l].misc.cultureNote) notes.push(CONTENT[l].misc.cultureNote);
  if (c.status === 'lab') { const sc = m.measured && m.measured.score != null ? num(l, m.measured.score) : '?'; notes.push(X[l].labNote ? X[l].labNote(sc) : ''); }
  const dl = [];
  const row = (k, v, lang) => { if (v) dl.push(`<dt>${esc(k)}</dt><dd${lang && lang !== l ? ` lang="${lang}"` : ''}>${esc(v)}</dd>`); };
  row(t('fCe'), detail);
  // „pentru”, „limite”, „cifre”: din fișa în limba paginii, altfel din engleză cu lang marcat (ca în hub)
  const fl = m.fisa ? (m.fisa[l] ? l : (m.fisa.en ? 'en' : null)) : null, ff = fl ? m.fisa[fl] : null;
  if (ff) { row(t('fPentru'), ff.pentru, fl); row(t('fLimite'), ff.limite, fl); row(t('fCifre'), ff.cifre, fl); }
  if (m.measured && m.measured.score != null) row(t('fMeasured'), `${num(l, m.measured.score)} / 10 · ${m.measured.date}${m.measured.tests === 0 ? ' · 0 tests' : ''}`);
  row(t('fVersiune'), c.ver ? `v${c.ver}` : null);
  row(t('fSubst'), m.substantive || t('fSubstNone'));
  row(t('fCov'), c.langs.length ? c.langs.join(', ') : null);
  const relNames = (rel[c.name] || []).filter((n) => bySlug[n]);
  const relHtml = relNames.length ? `<h2>${esc(N.related)}</h2><ul class="rel">${relNames.map((n) => `<li><a href="${pageHref(c, bySlug[n], l)}">${esc(txt(l, n, 'title') || n)}</a></li>`).join('')}</ul>` : '';
  const acts = [];
  if (c.open) acts.push(`<a class="btn pri" href="${esc(c.open)}" rel="noopener noreferrer" aria-label="${esc((CONTENT[l].misc.open || 'Open') + ' — ' + c.name)}">${esc(CONTENT[l].misc.open || 'Open')}</a>`);
  if (c.readme) acts.push(`<a class="btn" href="${esc(c.readme)}" rel="noopener noreferrer" aria-label="README — ${esc(c.name)}">README</a>`);
  if (c.demo) acts.push(`<a class="btn" href="/${esc(c.demo)}" aria-label="${esc((CONTENT[l].misc.nativeDemo || 'Demo') + ' — ' + c.name)}">${esc(CONTENT[l].misc.nativeDemo || 'Demo')}</a>`);
  const alt = LANGS.filter((x) => hasLang(x, c));
  const hreflangs = alt.map((x) => `<link rel="alternate" hreflang="${x}" href="${pageUrl(c, x)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${pageUrl(c, 'en')}">`;
  const first = (line.split(/(?<=[.!?])\s/)[0] || '').replace(/[.:\s]+$/, '');
  const title = `${c.name}${first && first.length <= 80 ? ' · ' + first : ''} | chiuta.ro`;
  const license = licenseOf(c);
  const ld = {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: c.name, description: line, url,
    applicationCategory: CATEGORY[c.cat] || 'UtilitiesApplication', operatingSystem: osOf(c),
    offers: {'@type': 'Offer', price: '0', priceCurrency: 'USD'}, isAccessibleForFree: true,
    inLanguage: c.langs.length ? c.langs : [l], dateModified: dateOf(c),
    author: {'@type': 'Person', name: 'Alexandru-Ionuț Chiuță', url: ORIGIN + '/'},
  };
  if (c.ver) ld.softwareVersion = c.ver;
  if (license) ld.license = license;
  if (c.open) ld.installUrl = c.open;
  if (c.readme) ld.sameAs = [c.readme];
  const ldJson = JSON.stringify(ld).replace(/</g, '\\u003c');
  const og = `${ORIGIN}/og-image.png`;
  const nav = alt.map((x) => x === l ? `<li><span aria-current="page" lang="${x}">${ENDONYM[x]}</span></li>` : `<li><a href="${pageHref(c, c, l, x)}" lang="${x}" hreflang="${x}">${ENDONYM[x]}</a></li>`).join('');
  return `<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark light">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title>
<meta name="description" content="${esc(line)}">
<meta name="author" content="Alexandru-Ionuț Chiuță">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${url}">
${hreflangs}
<link rel="icon" href="${rootPrefix(l)}icon-192.png" type="image/png">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(c.name)}">
<meta property="og:description" content="${esc(line)}">
<meta property="og:image" content="${og}">
<meta property="og:image:alt" content="${esc(c.name)}: chiuta.ro">
<meta property="og:site_name" content="A.I. Chiuță">
<meta property="og:locale" content="${LOCALE[l]}">
${alt.filter((x) => x !== l).map((x) => `<meta property="og:locale:alternate" content="${LOCALE[x]}">`).join('\n')}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(c.name)}">
<meta name="twitter:description" content="${esc(line)}">
<meta name="twitter:image" content="${og}">
<meta name="twitter:image:alt" content="${esc(c.name)}: chiuta.ro">
<script type="application/ld+json">${ldJson}</script>
<style>${CSS}</style>
</head>
<body>
<div class="wrap">
<header class="top">
<a href="/">${esc(N.home)}</a>
<nav aria-label="${esc(N.langNav)}"><ul>${nav}</ul></nav>
</header>
<main>
<h1>${esc(c.name)}</h1>
${sec ? `<p class="sec">${esc(N.cat)}: ${esc(sec.title)}</p>` : ''}
<p class="lead">${esc(line)}</p>
<ul class="bd">${badges.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
${notes.filter(Boolean).map((n) => `<p class="note" role="note">${esc(n)}</p>`).join('\n')}
<div class="act">${acts.join('') || `<p>${esc(N.noOpen)}</p>`}</div>
<h2>${esc(t('fisaBtn'))}</h2>
<dl>${dl.join('')}</dl>
${relHtml}
</main>
<footer>
<p><a href="/">${esc(N.back)}</a> · ${esc(N.mit)}${N.aiNote ? ` · ${esc(N.aiNote)}` : ''}</p>
</footer>
</div>
</body>
</html>
`;
}
function rootPrefix() { return '/'; }
// legături interne rădăcină-relative (merg și pe un server local); canonicul rămâne absolut
function pageHref(from, to, l, forceLang) { return pageUrl(to, forceLang || l).slice(ORIGIN.length); }

/* ── Sitemap ── */
function renderSitemap() {
  const cur = fs.existsSync(path.join(HUB, 'sitemap.xml')) ? fs.readFileSync(path.join(HUB, 'sitemap.xml'), 'utf8') : '';
  const keep = [...cur.matchAll(/<url><loc>([^<]*)<\/loc>(?:<lastmod>([^<]*)<\/lastmod>)?<\/url>/g)].filter((m) => !m[1].startsWith(ORIGIN + '/app/'));
  const out = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'];
  for (const m of keep) out.push(`  <url><loc>${m[1]}</loc>${m[2] ? `<lastmod>${m[2]}</lastmod>` : ''}</url>`);
  for (const c of cards) {
    const alt = LANGS.filter((x) => hasLang(x, c));
    const links = alt.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${pageUrl(c, x)}"/>`).concat(`<xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl(c, 'en')}"/>`).join('');
    for (const l of alt) out.push(`  <url><loc>${pageUrl(c, l)}</loc><lastmod>${dateOf(c)}</lastmod>${links}</url>`);
  }
  out.push('</urlset>', '');
  return out.join('\n');
}

/* ── Atom „Ce e nou” ── */
function feedEntries() {
  const count = {};
  for (const c of cards) count[c.upd] = (count[c.upd] || 0) + 1;
  // „Schimbare de fond” = dată de fond din catalog-meta; sau data proprie a aplicației dacă nu e data unei sincronizări în masă (> 20 de carduri).
  return cards.filter((c) => (appMeta[c.name] && appMeta[c.name].substantive) || (c.upd && count[c.upd] <= 20))
    .map((c) => ({c, d: dateOf(c)})).sort((a, b) => b.d.localeCompare(a.d) || a.c.name.localeCompare(b.c.name)).slice(0, 40);
}
function renderFeed(l, selfFile) {
  const F = FEED[l], es = feedEntries();
  const updated = es.length ? es[0].d : '2026-01-01';
  const lines = ['<?xml version="1.0" encoding="UTF-8"?>', `<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${l}">`,
    `  <id>${ORIGIN}/${selfFile}</id>`, `  <title>${esc(F.title)}</title>`, `  <subtitle>${esc(F.sub)}</subtitle>`,
    `  <updated>${updated}T00:00:00Z</updated>`, `  <link rel="self" type="application/atom+xml" href="${ORIGIN}/${selfFile}"/>`, `  <link rel="alternate" type="text/html" href="${ORIGIN}/"/>`,
    `  <author><name>Alexandru-Ionuț Chiuță</name><uri>${ORIGIN}/</uri></author>`, '  <rights>MIT</rights>'];
  for (const {c, d} of es) {
    const line = txt(l, c.name, 'line') || txt('en', c.name, 'line') || '';
    lines.push('  <entry>', `    <id>${pageUrl(c, l)}#${d}${c.ver ? '-v' + c.ver : ''}</id>`, `    <title>${esc(c.name + (c.ver ? ' v' + c.ver : ''))}</title>`,
      `    <link rel="alternate" type="text/html" href="${pageUrl(c, l)}"/>`, `    <updated>${d}T00:00:00Z</updated>`, `    <summary>${esc(line)}</summary>`, '  </entry>');
  }
  lines.push('</feed>', '');
  return lines.join('\n');
}

/* ── Scriere / verificare ── */
const files = new Map();
for (const c of cards) for (const l of LANGS) if (hasLang(l, c)) files.set(path.join('app', c.slug, l === 'en' ? '' : l, 'index.html'), renderPage(c, l));
files.set('sitemap.xml', renderSitemap());
files.set('feed.en.xml', renderFeed('en', 'feed.en.xml'));
files.set('feed.ro.xml', renderFeed('ro', 'feed.ro.xml'));
files.set('feed.xml', renderFeed('en', 'feed.xml'));

const bad = [];
const appDir = path.join(HUB, 'app');
const existing = [];
(function walk(d) { if (!fs.existsSync(d)) return; for (const e of fs.readdirSync(d, {withFileTypes: true})) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else existing.push(path.relative(HUB, p)); } })(appDir);
for (const [rel, body] of files) {
  const p = path.join(HUB, rel);
  const cur = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
  if (cur !== body) { bad.push(rel); if (!check) { fs.mkdirSync(path.dirname(p), {recursive: true}); fs.writeFileSync(p, body); } }
}
const stale = existing.filter((f) => !files.has(f));
for (const f of stale) { bad.push('(învechit) ' + f); if (!check) fs.rmSync(path.join(HUB, f)); }
if (!check) for (const e of fs.existsSync(appDir) ? fs.readdirSync(appDir) : []) { /* directoare goale rămase după ștergeri */ const walkRm = (d) => { for (const x of fs.readdirSync(d, {withFileTypes: true})) if (x.isDirectory()) walkRm(path.join(d, x.name)); if (!fs.readdirSync(d).length) fs.rmdirSync(d); }; const p = path.join(appDir, e); if (fs.statSync(p).isDirectory()) walkRm(p); }
const pages = [...files.keys()].filter((f) => f.startsWith('app')).length;
if (check) {
  if (bad.length) { console.error(`app-pages: ${bad.length} fișiere nu sunt la zi (rulează node tools/build-app-pages.mjs):\n  ` + bad.slice(0, 10).join('\n  ')); process.exit(1); }
  console.log(`app-pages: la zi (${pages} pagini, sitemap, 3 fluxuri)`);
} else console.log(`app-pages: ${pages} pagini · ${bad.length} fișiere scrise/șterse`);
