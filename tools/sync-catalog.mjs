#!/usr/bin/env node
// sync-catalog — sincronizează catalogul din index.html cu aplicațiile reale (fără dependențe externe).
//
//   node tools/sync-catalog.mjs [--root DIR] [--check] [--no-sw]
//
//   --root DIR   directorul care conține depozitele <Nume>/ (implicit: părintele hub-ului, adică ..)
//   --check      nu scrie nimic; cod de ieșire 1 dacă catalogul e desincronizat sau are probleme
//   --no-sw      nu regenerează sw.js
//
// Ce face (pentru fiecare card `data-c="apps|<Nume>|title"`):
//   1. versiunea și data de pe card = cele REALE din index.html-ul aplicației (<meta application-version> / <meta last-updated>);
//      dacă app.json sau fff-info diferă de meta, avertizează (rulează `fff-kit/build.mjs info`).
//   2. linkurile Live/ReadMe: forma canonică (hub: /apps/<Nume>/ și blob/main/apps/<Nume>/README.md; depozit:
//      https://chiuta.github.io/<Nume>/ și https://github.com/chiuta/<Nume>); verifică că există index.html / README.md.
//   3. „offline” în descrieri (cele 8 limbi): doar dacă aplicația chiar funcționează offline: sw.js există,
//      fff-info declară serviceWorker:true și egress-ul e gol. Excepții calificate în text: OFFLINE_QUALIFIED.
//   4. data din subsol (8 limbi) = cea mai recentă dată de actualizare; contorul de aplicații = numărul de carduri.
//   4b. atributele pentru căutarea/filtrarea din catalog, pe fiecare card: data-cat (secțiunea), data-langs (limbile interfeței din
//      app.json → features.i18n) și data-off (full = service worker + nicio cerere externă · part = service worker, dar unele funcții
//      cer internet · no = fără service worker). Gazda declarată în fff.config.json → cspSelfTest.host (autotest CSP intenționat,
//      ex. ACORDAJ → example.com) nu se numără ca dependență externă.
//   4c. data/catalog-meta.json (stare, ultima schimbare de fond, fișe, înrudite, variante, capturi): `data-status` pe fiecare card (stare din meta sau derivată din versiune),
//      `data-variant-of` + `hidden` pe variantele ascunse în fișa hub-ului (Universul Observabil 1D/2D/3D), textul cardului = versiune (+ ultima schimbare de fond, dacă e cunoscută),
//      blocul <script type="application/json" id="catalog-meta"> încorporat în pagină, contoarele (aplicații single-file, secțiuni) derivate din lista de carduri.
//   5. recalculează hash-urile CSP ale scripturilor inline și regenerează sw.js al hub-ului (precache index + manifest + icoane;
//      NU interceptează nimic altceva, deci linkurile către aplicații și către depozite rămân neatinse).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {recomputeCspHashes} from '../fff-kit/lib/csp.mjs';
import {EXTERNAL, repoDir, buildRelations, loadEnvelopeInfo, relationEvidence, validateRelations, loadFlows, validateFlows, flowsByApp, loadMeta, deriveStatus, verText, variantOf, counts, validateMeta, coverageScore} from './catalog-meta-lib.mjs';

const HUB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const opt = {check: argv.includes('--check'), noSw: argv.includes('--no-sw')};
const ri = argv.indexOf('--root');
const ROOT = path.resolve(ri >= 0 ? argv[ri + 1] : path.join(HUB, '..'));

// Aplicații cu „offline” calificat în text („nu e complet offline”, „snapshot învechit offline”): nu sunt oprite de regulă.
// Intrări EXTERNE: proiecte care nu sunt aplicații HTML dintr-un singur fișier (fără app.json / index.html de verificat aici).
// Cardul lor se întreține de mână (versiune, dată, linkuri); sunt numărate în contor, dar nu sunt verificate ca aplicațiile fff.
// Proiecte Rust (nu aplicații HTML single-file), fiecare cu site propriu: OSATURA (osatura.chiuta.ro), VERIGA (veriga.chiuta.ro), TEZAUR (tezaur.chiuta.ro), LegatorOCR (legatorocr.chiuta.ro); cod în github.com/chiuta/<Nume>.
// FENARIUM și MENSURA: aplicații single-file care poartă acum <meta application-version>/<meta last-updated>; rămân aici (fără verificările complete ale fișei), dar cardul lor urmează metadatele din depozit.
// Cardurile EXTERNE urmează versiunea și data din <meta> (sau app.json) când depozitul e pe disc și le are; la proiectele fără ele (Rust, extensii) se țin de mână, iar la --root se afișează o notă dacă Cargo.toml spune altceva.
/* EXTERNAL: vezi catalog-meta-lib.mjs (listă comună cu make-fixtures --check) */
const LANG_ORDER = ['en', 'ro', 'fr', 'it', 'es', 'pt', 'de', 'hu'];
const OFFLINE_QUALIFIED = new Set(['TerRa', 'VietAR', 'Pendulul']);   // Pendulul: fișierul salvat se citește offline; aplicația nu înregistrează service worker
const OFFLINE_RE = /offline|fără conexiune|hors ligne|hors-ligne|senza connessione|sin conexión|sem ligação|sem conexão|ohne verbindung|internet nélkül/i;

const read = (p) => fs.readFileSync(p, 'utf8');
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const problems = [], changes = [], notes = [];
const warn = (m) => problems.push(m);

const meta = loadMeta(HUB);
const VARIANT = variantOf(meta);
const indexPath = path.join(HUB, 'index.html');
let html = read(indexPath);
const orig = html;

/* ---- CONTENT (descrieri în 8 limbi) ---- */
const cm = html.match(/const CONTENT=(\{[\s\S]*?\});\nfunction applyContent/);
if (!cm) throw new Error('nu găsesc `const CONTENT=` în index.html');
const CONTENT = vm.runInNewContext('(' + cm[1] + ')');
for (const f of fs.readdirSync(path.join(HUB, 'i18n')).filter((n) => /^hub-content\.[a-z]+\.js$/.test(n))) vm.runInNewContext(read(path.join(HUB, 'i18n', f)), {__hubContent: (l, c) => { CONTENT[l] = c; }});

/* ---- surse de adevăr per aplicație ---- */
function metaOf(h, name) {
  const m = h.match(new RegExp(`<meta\\b[^>]*\\bname=["']${name}["'][^>]*>`, 'i'));
  if (!m) return '';
  const c = m[0].match(/\bcontent=("([^"]*)"|'([^']*)')/i);
  return c ? (c[2] ?? c[3]) : '';
}
function locate(key) {
  const repo = repoDir(ROOT, key), hub = path.join(HUB, 'apps', key);
  if (fs.existsSync(path.join(repo, 'index.html'))) return {dir: repo, pub: repo, hub: false};
  if (fs.existsSync(path.join(repo, 'docs', 'index.html'))) return {dir: repo, pub: path.join(repo, 'docs'), hub: false};   // GitHub Pages din /docs (ex. Pendulul)
  if (fs.existsSync(path.join(hub, 'index.html'))) return {dir: hub, pub: hub, hub: true};
  return null;
}
function truth(key) {
  const loc = locate(key);
  if (!loc) return {key, missing: true};
  const h = read(path.join(loc.pub, 'index.html'));
  let app = null;
  for (const d of [loc.pub, loc.dir]) { try { app = JSON.parse(read(path.join(d, 'app.json'))); break; } catch { /* fără app.json aici */ } }
  const info = app || {};
  const version = metaOf(h, 'application-version') || info.version || '';
  const updated = metaOf(h, 'last-updated') || info.updated || '';
  if (app && app.version && version && app.version !== version) warn(`${key}: app.json spune v${app.version}, index.html v${version} (rulează fff-kit/build.mjs info)`);
  let cfg = {};
  try { cfg = JSON.parse(read(path.join(loc.dir, 'fff.config.json'))); } catch { /* fără fff.config.json */ }
  const selfTest = new Set([cfg.cspSelfTest, info.cspSelfTest].filter((x) => x && x.intentional && x.host).map((x) => x.host));
  const eg = (info.egress || []).map((e) => (typeof e === 'string' ? e : e.host)).filter((h) => !selfTest.has(h));
  const langs = (info.features && Array.isArray(info.features.i18n) ? info.features.i18n : []).filter((l) => LANG_ORDER.includes(l));
  const swFile = fs.existsSync(path.join(loc.pub, 'sw.js'));
  const swDecl = !!(info.features && info.features.pwa && info.features.pwa.serviceWorker);
  const off = swFile && swDecl ? (eg.length ? 'part' : 'full') : 'no';
  return {key, ...loc, version, updated, egress: eg, langs, off, swFile, swDecl, readme: fs.existsSync(path.join(loc.dir, 'README.md')), hasApp: !!app};
}

/* ---- carduri ---- */
const parts = html.split('<div class="app-card"');
const keys = [];
const bySection = {}, covCards = {};
const lastSec = (txt, prev) => { const m = [...txt.matchAll(/<div class="sec-head[^"]*" id="([^"]+)"/g)]; return m.length ? m[m.length - 1][1] : prev; };
let curSec = lastSec(parts[0], '');
for (let i = 1; i < parts.length; i++) {
  const km = parts[i].match(/data-c="apps\|([^|"]+)\|title"/);
  if (!km) { warn(`card #${i} fără data-c="apps|…|title"`); continue; }
  const key = km[1];
  keys.push(key);
  const sec = curSec;
  (bySection[sec] ||= []).push(key);
  curSec = lastSec(parts[i], curSec);   // secțiunea următoare începe după coada acestui card
  if (EXTERNAL.has(key)) {
    if (!/<span class="card-ver"/.test(parts[i])) warn(`${key}: cardul nu are <span class="card-ver">`);
    // acoperire: limbile și platforma vin din meta.coverage (sau din cardul scris de mână); data-plat se scrie aici
    const cov = (meta.apps[key] || {}).coverage;
    const cur = (parts[i].match(/^[^>]*? data-langs="([^"]*)"/) || [])[1] || '';
    const langs = cov ? cov.langs : cur.split(',').filter(Boolean);
    const plat = cov ? cov.platform : (meta.kinds[key] === 'engine' ? 'native' : 'web');
    if (!langs.length) warn(`${key}: fără limbi de acoperire (coverage.langs în catalog-meta)`);
    { const te = parts[i].indexOf('>'); let tag = parts[i].slice(0, te); const before = tag;
      if (/ data-langs="/.test(tag)) tag = tag.replace(/ data-langs="[^"]*"/, ` data-langs="${langs.join(',')}"`); else tag = ` data-langs="${langs.join(',')}"` + tag;
      if (/ data-plat="/.test(tag)) tag = tag.replace(/ data-plat="[^"]*"/, ` data-plat="${plat}"`); else tag = /( data-status="[^"]*")/.test(tag) ? tag.replace(/( data-status="[^"]*")/, `$1 data-plat="${plat}"`) : tag + ` data-plat="${plat}"`;
      if (tag !== before) changes.push(`${key}: acoperire → ${langs.join(',')} · ${plat}`);
      parts[i] = tag + parts[i].slice(te); }
    covCards[key] = {n: langs.length, plat, langs};
    // versiune + dată: când depozitul e pe disc și poartă <meta application-version>/<meta last-updated> (sau app.json), cardul extern le urmează;
    // proiectele fără aceste metadate (Rust, extensii) rămân întreținute de mână
    { const x = truth(key);
      if (x.missing || !x.version) {
        // fără <meta>: proiect Rust; compar doar cu Cargo.toml din clonă, ca să prind un card rămas în urmă (nu e eroare: cardul se ține de mână)
        try {
          const ct = read(path.join(repoDir(ROOT, key), 'Cargo.toml'));
          const sec = ct.split(/^\[(?=package\]|workspace\.package\])/m).slice(1).map((b) => b.match(/^version\s*=\s*"([^"]+)"/m)).find(Boolean);
          const cv = sec && sec[1], cardV = (parts[i].match(/<span class="card-ver" data-ver="([^"]*)"/) || [])[1] || '';
          if (cv && cardV !== cv && !cardV.startsWith(cv + '-')) notes.push(`${key}: cardul spune v${cardV}, Cargo.toml din depozit v${cv} (card extern, întreținut de mână)`);
        } catch { /* fără Cargo.toml pe disc */ }
      }
      if (!x.missing && x.version && x.updated) {
        const want = `<span class="card-ver" data-ver="${x.version}" data-upd="${x.updated}">${verText(x.version, (meta.apps[key] || {}).substantive)}</span>`;
        parts[i] = parts[i].replace(/<span class="card-ver"[^>]*>[^<]*<\/span>/, (m) => { if (m !== want) changes.push(`${key} (extern): ${m.replace(/<[^>]+>/g, '')} → ${want.replace(/<[^>]+>/g, '')}`); return want; });
      } }
    continue;
  }
  const t = truth(key);
  if (t.missing) { warn(`${key}: nu există ${ROOT}/${key}/index.html și nici apps/${key}/index.html`); continue; }
  if (!t.version) { warn(`${key}: fără versiune în index.html`); continue; }
  // 0. atribute de filtrare (idempotent)
  const status = deriveStatus(t.version, (meta.apps[key] || {}).status);
  const cov = (meta.apps[key] || {}).coverage;
  const langs = cov ? cov.langs : t.langs, plat = cov ? cov.platform : (meta.kinds[key] === 'engine' ? 'native' : 'web');
  if (!langs.length) warn(`${key}: fără limbi de acoperire (aplicația nu declară features.i18n; adaugă coverage.langs în catalog-meta)`);
  covCards[key] = {n: langs.length, plat, langs};
  const attrs = ` data-cat="${sec}" data-langs="${langs.join(',')}" data-off="${t.off}" data-status="${status}" data-plat="${plat}"` + (VARIANT[key] ? ` data-variant-of="${VARIANT[key]}" hidden` : '');
  parts[i] = parts[i].replace(/^( data-cat="[^"]*")?( data-langs="[^"]*")?( data-off="[^"]*")?( data-status="[^"]*")?( data-plat="[^"]*")?( data-variant-of="[^"]*" hidden)?/, (m) => { if (m !== attrs) changes.push(`${key}: filtre${m ? '' : ' (nou)'} → ${sec} · ${t.langs.length} limbi · offline ${t.off} · ${status}${VARIANT[key] ? ' · variantă' : ''}`); return attrs; });
  // 1. versiune + dată
  const want = `<span class="card-ver" data-ver="${t.version}" data-upd="${t.updated}">${verText(t.version, (meta.apps[key] || {}).substantive)}</span>`;
  parts[i] = parts[i].replace(/<span class="card-ver"[^>]*>[^<]*<\/span>/, (m) => { if (m !== want) changes.push(`${key}: ${m.replace(/<[^>]+>/g, '')} → ${want.replace(/<[^>]+>/g, '')}`); return want; });
  if (!/<span class="card-ver"/.test(parts[i])) warn(`${key}: cardul nu are <span class="card-ver">`);
  // 2. linkuri
  const live = t.hub ? `/apps/${key}/` : `https://chiuta.github.io/${key}/`;
  const rdm = t.hub ? `https://github.com/chiuta/chiuta.github.io/blob/main/apps/${key}/README.md` : `https://github.com/chiuta/${key}#readme`;
  parts[i] = parts[i].replace(/(<a class="card-link live-link" href=")([^"]*)(")/, (m, a, h, c) => { if (h !== live) changes.push(`${key}: Live ${h} → ${live}`); return a + live + c; });
  parts[i] = parts[i].replace(/(<a class="card-link" href=")([^"]*)(")/, (m, a, h, c) => { if (h !== rdm) changes.push(`${key}: ReadMe ${h} → ${rdm}`); return a + rdm + c; });
  if (!t.readme) warn(`${key}: lipsește README.md în ${t.dir}`);
  // 3. „offline” doar unde e adevărat
  const claims = Object.keys(CONTENT).filter((l) => CONTENT[l].apps && CONTENT[l].apps[key] && OFFLINE_RE.test(CONTENT[l].apps[key].line || ''));
  if (claims.length && !OFFLINE_QUALIFIED.has(key)) {
    const why = [];
    if (!t.swFile) why.push('lipsește sw.js');
    if (t.hasApp && !t.swDecl) why.push('fff-info: serviceWorker:false');
    if (t.egress.length) why.push('egress: ' + t.egress.join(', '));
    if (why.length) warn(`${key}: descrierea (${claims.join(',')}) spune „offline”, dar ${why.join('; ')}`);
  }
}
html = parts.join('<div class="app-card"');
const uniq = new Set(keys);
if (uniq.size !== keys.length) warn(`carduri duplicate: ${keys.filter((k, i) => keys.indexOf(k) !== i).join(', ')}`);

/* ---- contor, dată în subsol ---- */
const dates = [...html.matchAll(/data-upd="(\d{4}-\d\d-\d\d)"/g)].map((m) => m[1]).sort();
const latest = dates[dates.length - 1];
if (latest) {
  const [Y, M, D] = latest.split('-'), mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+M - 1];
  const before = html;
  html = html.replace(/(copyright:'[^']*?updated )\d+ \w+ \d{4}/, `$1${+D} ${mon} ${Y}`);
  html = html.replace(/(copyright:'[^']*?)(\d\d\.\d\d\.\d{4})(')/g, `$1${D}.${M}.${Y}$3`);
  html = html.replace(/(copyright:'[^']*?frissítve: )\d{4}\. \d\d\. \d\d\./, `$1${Y}. ${M}. ${D}.`);
  html = html.replace(/(data-i18n="copyright">[^<]*?)(\d\d\.\d\d\.\d{4})/, `$1${D}.${M}.${Y}`);
  if (html !== before) changes.push(`subsol: data → ${latest}`);
}
const nCards = keys.length;
const nSections = (html.match(/<div class="sec-head/g) || []).length;
const nativeKeys = new Set(html.split('<div class="app-card"').slice(1).filter((p) => / data-plat="native"/.test(p.slice(0, p.indexOf('>')))).map((p) => (p.match(/data-c="apps\|([^|"]+)\|title"/) || [])[1]));
const cnt = counts(meta, keys, nSections, nativeKeys);
problems.push(...validateMeta(meta, keys, bySection));
const FLOWS = loadFlows(HUB);
problems.push(...validateFlows(FLOWS, keys));
// Etapa 9: relații cu justificare (≥2 pe card, inclusiv variantele ascunse, fiecare cu motiv verificabil) → data/relations.json (generat, verificat la --check)
const EVID = relationEvidence(meta, FLOWS, loadEnvelopeInfo(HUB));
problems.push(...validateRelations(EVID, keys, {topics: meta.topics}));
{
  const rel = Object.values(EVID).sort((x, y) => (x.a + '|' + x.b).localeCompare(y.a + '|' + y.b)).map((e) => ({a: e.a, b: e.b, reasons: e.reasons, ...(e.why ? {why: e.why} : {})}));
  const relJson = JSON.stringify({schema: 1, note: 'Generat de tools/sync-catalog.mjs din data/catalog-meta.json, data/flows.json și registrul de plicuri; nu se editează de mână. Fiecare relație are cel puțin un motiv verificabil (vezi relationEvidence în tools/catalog-meta-lib.mjs).', count: rel.length, relations: rel}, null, 1) + '\n';
  const rp = path.join(HUB, 'data', 'relations.json');
  const cur = fs.existsSync(rp) ? read(rp) : '';
  if (cur !== relJson) { changes.push('data/relations.json actualizat (' + rel.length + ' relații)'); if (!opt.check) fs.writeFileSync(rp, relJson); }
}
for (const [k, v] of Object.entries(meta.apps)) if (v.screenshot && !fs.existsSync(path.join(HUB, v.screenshot))) problems.push(`catalog-meta: ${k}: captura ${v.screenshot} nu există în hub`);
// Contor „aplicații” = aplicații single-file (inclusiv variantele ascunse în fișa hub-ului); proiectele de alt tip (OSATURA, VERIGA, TEZAUR) sunt în secțiunea lor.
html = html.replace(/(id="stat-native">)\d+(<)/, (m, a, b) => `${a}${cnt.installable}${b}`);
html = html.replace(/(id="stat-repos">)\d+(<)/, (m, a, b) => { if (m !== `${a}${cnt.singleFile}${b}`) changes.push(`contor aplicații → ${cnt.singleFile}`); return `${a}${cnt.singleFile}${b}`; });
html = html.replace(/(id="stat-sections">)\d+(<)/, (m, a, b) => { if (m !== `${a}${nSections}${b}`) changes.push(`contor secțiuni → ${nSections}`); return `${a}${nSections}${b}`; });
{
  // metadatele încorporate (JSON; nu se execută, deci nu intră în hash-urile CSP)
  const emb = {schema: meta.schema, policy: meta.policy, kinds: meta.kinds, variants: meta.variants, related: meta.related, topics: meta.topics, relations: buildRelations(meta), flows: {defs: FLOWS.flows.map((f) => ({id: f.id, name: f.name, summary: f.summary})), byApp: flowsByApp(FLOWS)}, apps: {}};
  for (const [k, v] of Object.entries(meta.apps)) {
    const o = {};
    for (const f of ['fisa', 'substantive', 'screenshot', 'screenshotAlt', 'score', 'measured', 'evidence', 'health', 'fragile', 'checked']) if (v[f]) o[f] = v[f];
    if (Object.keys(o).length) emb.apps[k] = o;
  }
  const block = `window.__catalogMeta=${JSON.stringify(emb).replace(/</g, '\\u003c')};\n`;
  const mp2 = path.join(HUB, 'catalog-meta.js');
  if (!fs.existsSync(mp2) || read(mp2) !== block) { changes.push('catalog-meta.js actualizat'); if (!opt.check) fs.writeFileSync(mp2, block); }
}
// Cifrele scrise în <meta name="description"> și în manifest vin din același contor; og:updated_time urmează cea mai nouă dată din carduri.
const setCounts = (t) => t.replace(/\d+( free, open,? single-file)/g, `${cnt.singleFile}$1`).replace(/plus \d+ installable programs/g, `plus ${cnt.installable} installable programs`);
{ const h2 = setCounts(html).replace(/(<meta property="og:updated_time" content=")[^"]*(")/, (m, a, b) => latest ? `${a}${latest}${b}` : m); if (h2 !== html) changes.push('cifre din descriere / og:updated_time'); html = h2; }
{ const mp = path.join(HUB, 'manifest.webmanifest'); if (fs.existsSync(mp)) { const cur = read(mp), next = setCounts(cur); if (cur !== next) { changes.push('manifest: cifra aplicațiilor'); if (!opt.check) fs.writeFileSync(mp, next); } } }
// Filmulețele demo existente pe disc: pagina nu cere fișiere care lipsesc.
{
  const has = (k, ...p) => fs.existsSync(path.join(HUB, 'demo', k, ...p));
  const obj = (list) => `{${list.map((k) => `'${k}':1`).join(',')}}`;
  const want = `var NODEMO=${obj(keys.filter((k) => !has(k)))}, NOLOC=${obj(keys.filter((k) => has(k) && !has(k, 'loc')))};`;
  const still = `STILL=${obj(keys.filter((k) => has(k) && !has(k, 'video.mp4')))}`;   // doar imagine: fără redare, fără fereastră video
  html = html.replace(/STILL=\{[^}]*\}/, (m) => { if (m !== still) changes.push('lista demo-urilor doar cu imagine'); return still; });
  const re = /var NODEMO=\{[^}]*\}, NOLOC=\{[^}]*\};/;
  if (!re.test(html)) problems.push('index.html nu are lista NODEMO/NOLOC');
  else html = html.replace(re, (m) => { if (m !== want) changes.push('lista filmulețelor demo'); return want; });
}

/* ---- CSP + sw.js ---- */
html = recomputeCspHashes(html).html;
const sha = (s) => createHash('sha256').update(s).digest('hex');

function swSource(version) {
  return `/* fff-hub sw · generat de tools/sync-catalog.mjs · fără cereri externe, fără importScripts.
   Atinge DOAR pagina principală a hub-ului și paginile statice (index, transparenta, confidentialitate, licente, manifest, icoane). Orice alt URL (/apps/…, depozitele, linkurile externe)
   trece neatins către rețea / către service worker-ul propriu al aplicației. */
'use strict';
var VERSION = ${JSON.stringify(version)};
var PREFIX = 'fff-chiuta-hub-', CACHE = PREFIX + VERSION;
var SCOPE = new URL(self.registration.scope);
var SHELL = ['./', './index.html', './transparenta.html', './confidentialitate.html', './licente.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './catalog-meta.js', './discover.js', './i18n/hub-ui.js', './i18n/hub-content.fr.js', './i18n/hub-content.it.js', './i18n/hub-content.es.js', './i18n/hub-content.pt.js', './i18n/hub-content.de.js', './i18n/hub-content.hu.js'].concat(${JSON.stringify(fs.readdirSync(path.join(HUB, 'fonts')).filter((f) => f.endsWith('.woff2')).sort().map((f) => './fonts/' + f))});
var OWN = SHELL.map(function (u) { return new URL(u, SCOPE).pathname; });
OWN.push(new URL('./index.html', SCOPE).pathname);

self.addEventListener('install', function (e) {
  e.waitUntil((async function () {
    var c = await caches.open(CACHE);
    var r = await fetch('./index.html', {cache: 'reload'});
    if (!r.ok) throw new Error('index.html ' + r.status);
    await c.put('./index.html', r.clone());
    await c.put('./', r);
    await Promise.all(SHELL.slice(2).map(function (u) { return c.add(new Request(u, {cache: 'reload'})).catch(function () {}); }));
    // fără skipWaiting aici: o versiune nouă așteaptă până apasă utilizatorul „Actualizează” (sau se închid filele)
  })());
});

self.addEventListener('message', function (e) { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    var keys = await caches.keys();
    await Promise.all(keys.filter(function (k) { return k.indexOf(PREFIX) === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    await self.clients.claim();
  })());
});

// Doar pagina hub-ului: cache-first cu revalidare în fundal. Restul cererilor: nicio interceptare.
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || r.headers.has('range')) return;
  var u = new URL(r.url);
  if (u.origin !== self.location.origin || OWN.indexOf(u.pathname) < 0) return;
  var nav = r.mode === 'navigate';
  var pg = ['./transparenta.html', './confidentialitate.html', './licente.html'].filter(function (x) { return u.pathname === new URL(x, SCOPE).pathname; })[0] || './index.html';
  var pageUrl = new URL(pg, SCOPE).href;
  var key = nav ? new Request(pageUrl) : r;
  function update() {
    return fetch(nav ? pageUrl : r, {cache: 'no-cache'}).then(function (res) {
      if (res && res.status === 200 && res.type === 'basic' && !res.redirected) {
        var cp = res.clone();
        return caches.open(CACHE).then(async function (c) {
          // o pagină schimbată nu intră în cache-ul versiunii vechi: întâi se cere service worker-ul nou, care își face cache-ul lui
          var old = nav && pg === './index.html' ? await c.match(key) : null;
          if (old && (await old.text()) !== (await cp.clone().text())) {
            await self.registration.update().catch(function () {});
            if (self.registration.installing || self.registration.waiting) return res;
          }
          await c.put(key, cp);
          return res;
        });
      }
      return res;
    });
  }
  e.respondWith(caches.open(CACHE).then(function (c) { return c.match(key); }).then(function (hit) {
    if (hit) { e.waitUntil(update().catch(function () {})); return hit; }
    return update().catch(function () { return Response.error(); });
  }));
});
`;
}
const swPath = path.join(HUB, 'sw.js');
const swVersion = 'h' + sha(html).slice(0, 8);
const swNew = swSource(swVersion);
const swOld = fs.existsSync(swPath) ? read(swPath) : '';
if (!opt.noSw && swNew !== swOld) changes.push(`sw.js → ${swVersion}`);
if (!fs.existsSync(path.join(HUB, 'manifest.webmanifest'))) warn('lipsește manifest.webmanifest (rulează fff-kit/pwa/pwa.mjs apply)');
if (!/rel="manifest"/.test(html)) warn('index.html nu leagă manifestul');

/* ---- ieșire ---- */
changes.forEach((c) => console.log('schimbare  ' + c));
problems.forEach((p) => console.log('PROBLEMĂ    ' + p));
for (const n of notes) console.log('notă       ' + n);
console.log(`${nCards} carduri · ${changes.length} schimbări · ${problems.length} probleme · cea mai recentă dată ${latest}`);
if (opt.check) process.exit(changes.length || problems.length ? 1 : 0);
if (html !== orig) fs.writeFileSync(indexPath, html);
if (!opt.noSw) fs.writeFileSync(swPath, swNew);
process.exit(problems.length ? 1 : 0);
