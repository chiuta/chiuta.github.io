#!/usr/bin/env node
// Lansează o versiune nouă (MINOR) cu actualizare automată v2 pentru aplicațiile single-file din catalog:
//   [pwa apply dacă lipsește sw.js] → upgrade-upd (bară 8 limbi + hash de build) → release --bump minor (kit, versiune, README-uri, fixcsp, info, check)
//   → upgrade-upd (hash-ul paginii finale) → CHANGELOG.md → verificări (check, versiune sw.js = meta).
//   node tools/rollout-upd.mjs <rădăcina cu depozitele> [--only a,b] [--skip a,b] [--date YYYY-MM-DD] [--report f.json] [--dry-run]
// Nu face commit și nu publică. Aplicațiile fără kit, fără versiune semver, quine (OmniHost) sau cu service worker propriu neacceptat sunt sărite, cu motiv.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {repoDir, loadMeta} from './catalog-meta-lib.mjs';

const HUB = fileURLToPath(new URL('..', import.meta.url));
const argv = process.argv.slice(2);
const ROOT = argv.find((a) => !a.startsWith('--'));
if (!ROOT) { console.error('folosire: rollout-upd.mjs <rădăcină> [--only a,b] [--skip a,b] [--date YYYY-MM-DD] [--report f.json] [--dry-run]'); process.exit(2); }
const opt = (n) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : undefined; };
const ONLY = opt('only') ? opt('only').split(',') : null, SKIP = new Set((opt('skip') || '').split(',').filter(Boolean));
const DATE = opt('date') || new Date().toISOString().slice(0, 10);
const DRY = argv.includes('--dry-run');
const REPORT = opt('report');
const SEMVER = /^\d+\.\d+\.\d+$/;

const metaOf = (h, n) => { const m = h.match(new RegExp(`<meta\\b[^>]*\\bname=["']${n}["'][^>]*>`, 'i')); if (!m) return ''; const c = m[0].match(/\bcontent=("([^"]*)"|'([^']*)')/i); return c ? (c[2] ?? c[3]) : ''; };
const run = (args, cwd) => execFileSync('node', args, {cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']});
const pubOf = (dir) => ['', 'docs', 'site'].map((d) => path.join(dir, d)).find((d) => fs.existsSync(path.join(d, 'index.html')));

const KIT_NOTES = {
  quality: 'dialogul „Calitate și securitate” se deschide și la #/calitate, fără să încurce routerul aplicației',
  bundle: 'copiile de siguranță salvate sub un slug cu majuscule (18–23 decembrie 2026) sunt recunoscute și aduse la slugul curent, fără suprascriere',
  history: 'istoricul (instantaneele) salvat sub un slug cu majuscule (18–23 decembrie 2026) e copiat în baza curentă, fără suprascriere',
};
const UPD_LINE = 'Actualizare automată v2: bara „Este disponibilă o versiune nouă” apare în cele 8 limbi ale interfeței, versiunea nouă se caută la deschidere și la revenirea în filă, iar orice republicare a paginii (nu doar schimbarea numărului de versiune) e detectată; pagina se reîncarcă doar după „Actualizează”.';
const PWA_LINE = 'Instalabilă ca aplicație (PWA): manifest, icoane-monogramă și service worker; după prima deschidere funcționează și offline. Deschisă din fișier (file://) rămâne la fel ca înainte.';

function changelogEntry(text, version, lines) {
  const m = text.match(/^## .*$/m);
  let head = `## ${version} — ${DATE}`;
  if (m) {
    const h = m[0];
    if (/^## \[[^\]]+\] [-–—] \d{4}/.test(h)) head = `## [${version}] - ${DATE}`;
    else if (/^## v\d/.test(h)) head = `## v${version} — ${DATE}`;
    else if (/^## \d[^ ]* \(\d{4}-\d\d-\d\d\)/.test(h)) head = `## ${version} (${DATE})`;
    else if (/^## \d[^ ]* [-–] \d{4}/.test(h)) head = `## ${version} ${h.match(/ ([-–]) \d{4}/)[1]} ${DATE}`;
  }
  const entry = `${head}\n\n${lines.map((l) => '- ' + l).join('\n')}\n\n`;
  if (!m) return text.replace(/\n*$/, '\n\n') + entry.replace(/\n+$/, '\n');
  const i = text.indexOf(m[0]);
  return text.slice(0, i) + entry + text.slice(i);
}

const meta = loadMeta(HUB);
const keys = (ONLY || Object.keys(meta.apps)).filter((k) => !SKIP.has(k));
const report = {date: DATE, dryRun: DRY, apps: []};
const {releaseApp, checkKit} = await (async () => { const b = await import('../fff-kit/build.mjs'); const r = await import('../fff-kit/lib/release.mjs'); return {...b, ...r}; })();

for (const key of keys) {
  const dir = repoDir(ROOT, key);
  const rep = {key, status: 'skip', why: '', from: '', to: '', changed: [], kitDrift: [], pwaApplied: false, warnings: []};
  report.apps.push(rep);
  const pub = fs.existsSync(dir) ? pubOf(dir) : null;
  if (!pub) { rep.why = 'fără index.html'; continue; }
  const html0 = fs.readFileSync(path.join(pub, 'index.html'), 'utf8');
  if (!/fff:kit:start/.test(html0)) { rep.why = 'fără kit (program nativ / pagină de prezentare)'; continue; }
  const v0 = metaOf(html0, 'application-version');
  if (!SEMVER.test(v0)) { rep.why = v0 ? `versiune ne-semver „${v0}”` : 'fără <meta application-version>'; continue; }
  let app = {}; try { app = JSON.parse(fs.readFileSync(path.join(pub, 'app.json'), 'utf8')); } catch { try { app = JSON.parse(fs.readFileSync(path.join(dir, 'app.json'), 'utf8')); } catch { /* fără */ } }
  if (!app.slug) { rep.why = 'fără app.json / slug'; continue; }
  const hasSw = fs.existsSync(path.join(pub, 'sw.js'));
  if (!hasSw && /quine/i.test(html0) && /outerHTML/.test(html0)) { rep.why = 'quine (își salvează propriul index.html): fără service worker, prin design (același criteriu ca fff-kit/pwa)'; continue; }
  const ownSw = hasSw && !/\/\*fff-upd\*\//.test(fs.readFileSync(path.join(pub, 'sw.js'), 'utf8')) && !/fff-pwa v1/.test(fs.readFileSync(path.join(pub, 'sw.js'), 'utf8'));
  if (ownSw) { rep.why = 'service worker propriu, fără blocul fff-upd: rămâne cu mecanismul lui de actualizare'; continue; }
  if (!hasSw && /serviceWorker\s*\.\s*register|rel=["']manifest["'][^>]*href=["'](?!manifest\.webmanifest)/.test(html0.replace(/<!--fff:info:start-->[\s\S]*?<!--fff:info:end-->/, ''))) { rep.why = 'PWA propriu fără sw.js alăturat: neatins'; continue; }
  rep.from = v0;
  if (DRY) { rep.status = 'ar lansa'; rep.pwaApplied = !hasSw; continue; }
  try {
    const before = checkKit(pub, {});
    rep.kitDrift = (before.warns.find((w) => /deriv/.test(w)) || '').replace(/^.*\(([^)]*)\).*$/s, '$1').split(/,\s*/).filter((x) => x && KIT_NOTES[x]);
    if (!hasSw) { run([path.join(HUB, 'fff-kit/pwa/pwa.mjs'), 'apply', pub, '--slug', app.slug], HUB); rep.pwaApplied = true; }
    // #app-version rămas în urmă (text sau atribute data-tf-… / data-i18n-… cu altă versiune/dată decât meta): se aliniază la versiunea veche,
    // ca bump-ul din release să-l ducă la cea nouă; altfel pagina ar afișa în continuare o versiune greșită (constatat la VOIAJOR, FrequencyLaboratory)
    { const d0 = metaOf(html0, 'last-updated'), re = /(<([a-z0-9]+)\b[^>]*\bid=["']app-version["'][^>]*>)([^<]*)(<\/\2>)/i;
      const norm = (s) => s.replace(/(?<![\d.])\d+\.\d+\.\d+(?![\d.])/g, v0).replace(/(?<![\d-])\d{4}-\d\d-\d\d(?![\d-])/g, (x) => d0 || x);
      const h1 = fs.readFileSync(path.join(pub, 'index.html'), 'utf8');
      const h2 = h1.replace(re, (m, a, tag, text, c) => a.replace(/(\sdata-[a-z0-9-]+=")([^"]*)(")/gi, (mm, p, val, q) => p + norm(val) + q) + norm(text) + c);
      if (h2 !== h1) { fs.writeFileSync(path.join(pub, 'index.html'), h2); rep.warnings.push('#app-version afișa altă versiune/dată decât meta: aliniat'); } }
    run([path.join(HUB, 'tools/upgrade-upd.mjs'), pub], HUB);
    const r = releaseApp(pub, {bump: 'minor', date: DATE, tests: true, readme: true, kit: true});
    rep.to = r.to; rep.warnings.push(...r.warnings);
    if (!r.ok) { rep.status = 'EROARE'; rep.why = r.errors.join(' | '); continue; }
    run([path.join(HUB, 'tools/upgrade-upd.mjs'), pub], HUB);
    /* CHANGELOG */
    const lines = [UPD_LINE];
    if (rep.pwaApplied) lines.push(PWA_LINE);
    if (rep.kitDrift.length) lines.push(`fff-kit 1.8.3 (sursa din hub, reinjectată): ${rep.kitDrift.map((m) => `modulul ${m} — ${KIT_NOTES[m]}`).join('; ')}.`);
    const clp = path.join(dir, 'CHANGELOG.md');
    const cl = fs.existsSync(clp) ? fs.readFileSync(clp, 'utf8') : `# Jurnal de modificări — ${key}\n\n`;
    fs.writeFileSync(clp, changelogEntry(cl, r.to, lines));
    /* sitemap.xml: <lastmod> al paginii (release nu îl atinge; ar rămâne la data lansării trecute) */
    for (const sp of [path.join(pub, 'sitemap.xml'), path.join(dir, 'sitemap.xml')]) {
      if (!fs.existsSync(sp)) continue;
      const t = fs.readFileSync(sp, 'utf8'), t2 = t.replace(/(<lastmod>)\d{4}-\d\d-\d\d/g, `$1${DATE}`);
      if (t2 !== t) fs.writeFileSync(sp, t2);
      break;
    }
    /* verificări finale */
    const after = checkKit(pub, {});
    if (!after.ok) { rep.status = 'EROARE'; rep.why = 'check final: ' + after.errors.join(' | '); continue; }
    if (after.warns.some((w) => /deriv/.test(w))) rep.warnings.push('derivă de kit după release: ' + after.warns.find((w) => /deriv/.test(w)));
    const html1 = fs.readFileSync(path.join(pub, 'index.html'), 'utf8'), sw1 = fs.readFileSync(path.join(pub, 'sw.js'), 'utf8');
    const v1 = metaOf(html1, 'application-version');
    if (v1 !== r.to) { rep.status = 'EROARE'; rep.why = `meta application-version „${v1}” ≠ ${r.to}`; continue; }
    const swv = (sw1.match(/VERSION = "([^"]+)"/) || [])[1];
    if (swv && swv !== v1) { rep.status = 'EROARE'; rep.why = `sw.js VERSION „${swv}” ≠ ${v1}`; continue; }
    if (!/\/\*l8\*\//.test(html1) || !/\.u[0-9a-f]{8}/.test(sw1)) { rep.status = 'EROARE'; rep.why = 'bara v2 sau hash-ul de build lipsesc după release'; continue; }
    if (metaOf(html1, 'last-updated') !== DATE) rep.warnings.push(`last-updated „${metaOf(html1, 'last-updated')}” ≠ ${DATE}`);
    rep.changed = r.changed; rep.status = 'ok';
  } catch (e) { rep.status = 'EROARE'; rep.why = (e.stderr ? String(e.stderr).trim().split('\n').pop() + ' · ' : '') + e.message.slice(0, 300); }
}
for (const a of report.apps) console.log(`${a.status.padEnd(8)} ${a.key.padEnd(28)} ${a.from ? a.from + ' → ' + (a.to || '?') : ''}${a.pwaApplied ? ' +pwa' : ''}${a.kitDrift.length ? ' kit:' + a.kitDrift.join(',') : ''}${a.why ? '  · ' + a.why.slice(0, 140) : ''}${a.warnings.length ? '  ! ' + a.warnings.length + ' avert.' : ''}`);
const n = (s) => report.apps.filter((a) => a.status === s).length;
console.log(JSON.stringify({ok: n('ok'), erori: n('EROARE'), sarite: n('skip'), total: report.apps.length}));
if (REPORT) fs.writeFileSync(REPORT, JSON.stringify(report, null, 1) + '\n');
process.exit(n('EROARE') ? 1 : 0);
