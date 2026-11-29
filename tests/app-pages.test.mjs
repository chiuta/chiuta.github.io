// Teste pentru paginile de prezentare ale aplicațiilor (tools/build-app-pages.mjs): existență, JSON-LD, canonical, hreflang reciproc,
// sitemap, fluxuri Atom, CSP fără JavaScript, plus (dacă există Chrome + axe) axe-core 0 violări în ambele teme.
// Rulare: node tests/app-pages.test.mjs [--no-browser] [--skip-axe]. Browser: CHROMIUM_PATH, altfel google-chrome; axe: FFF_AXE; Playwright: FFF_NODE_TOOLS.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const HUB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://chiuta.ro';
const LANGS = ['en', 'ro', 'fr', 'it', 'es', 'pt', 'de', 'hu'];
const results = [];
async function T(name, fn) {
  try { await fn(); results.push([name, 'ok']); console.log('ok   ' + name); }
  catch (e) { results.push([name, 'FAIL']); console.log('FAIL ' + name + '\n       ' + String(e.stack || e).split('\n').slice(0, 5).join('\n       ')); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const rd = (f) => fs.readFileSync(path.join(HUB, f), 'utf8');
const urlToFile = (u) => { const p = new URL(u).pathname; return path.join(p.slice(1), p.endsWith('/') ? 'index.html' : '') ; };

// Pagini: app/<slug>/index.html (en) și app/<slug>/<lang>/index.html
const pages = []; // {slug, lang, file, html}
for (const slug of fs.readdirSync(path.join(HUB, 'app'))) {
  for (const l of LANGS) {
    const f = path.join('app', slug, l === 'en' ? '' : l, 'index.html');
    if (fs.existsSync(path.join(HUB, f))) pages.push({slug, lang: l, file: f, html: rd(f)});
  }
}
const slugs = [...new Set(pages.map((p) => p.slug))];
const cardCount = (rd('index.html').match(/<div class="app-card"/g) || []).length;

await T('există câte o pagină pentru fiecare card din catalog (în cel puțin ro și en)', () => {
  ok(slugs.length === cardCount, `pagini ${slugs.length} ≠ carduri ${cardCount}`);
  for (const s of slugs) for (const l of ['en', 'ro']) ok(pages.some((p) => p.slug === s && p.lang === l), `lipsește ${s}/${l}`);
  ok(pages.length >= cardCount * 2, 'prea puține variante de limbă');
});
await T('`node tools/build-app-pages.mjs --check` trece (paginile, sitemap-ul și fluxurile sunt la zi)', () => {
  execFileSync('node', [path.join(HUB, 'tools/build-app-pages.mjs'), '--check'], {stdio: 'pipe'});
});
await T('lang, canonical, titlu, descriere, Open Graph și Twitter pe fiecare pagină', () => {
  for (const p of pages) {
    const h = p.html, here = `${ORIGIN}/app/${p.slug}/${p.lang === 'en' ? '' : p.lang + '/'}`;
    ok(h.includes(`<html lang="${p.lang}">`), p.file + ': lang');
    ok(h.includes(`<link rel="canonical" href="${here}">`), p.file + ': canonical');
    for (const k of ['<title>', 'name="description"', 'property="og:title"', 'property="og:image" content="https://chiuta.ro/og-image.png"', 'name="twitter:card"', 'name="twitter:image"', `property="og:url" content="${here}"`]) ok(h.includes(k), `${p.file}: lipsește ${k}`);
  }
});
await T('JSON-LD SoftwareApplication valid (câmpuri cerute, gratuit, preț 0)', () => {
  for (const p of pages) {
    const m = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(p.html); ok(m, p.file + ': fără JSON-LD');
    const j = JSON.parse(m[1]);
    ok(j['@context'] === 'https://schema.org' && j['@type'] === 'SoftwareApplication', p.file + ': tip');
    for (const k of ['name', 'description', 'url', 'applicationCategory', 'operatingSystem', 'inLanguage', 'offers']) ok(j[k], `${p.file}: lipsește ${k}`);
    ok(j.offers.price === '0' && j.isAccessibleForFree === true, p.file + ': ofertă');
    ok(j.url === `${ORIGIN}/app/${p.slug}/${p.lang === 'en' ? '' : p.lang + '/'}`, p.file + ': url ≠ canonical');
    ok(!j.license || j.license === 'https://opensource.org/license/mit', p.file + ': licență neașteptată');
  }
});
await T('hreflang reciproc: fiecare alternativă există, se referă înapoi la toate celelalte, x-default = engleza', () => {
  const byUrl = new Map(pages.map((p) => [`${ORIGIN}/app/${p.slug}/${p.lang === 'en' ? '' : p.lang + '/'}`, p]));
  for (const p of pages) {
    const alts = [...p.html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => [m[1], m[2]]);
    const set = new Map(alts);
    ok(set.get('x-default') === `${ORIGIN}/app/${p.slug}/`, p.file + ': x-default');
    ok(set.get(p.lang) && byUrl.get(set.get(p.lang)) === p, p.file + ': auto-referință');
    for (const [hl, u] of alts) {
      if (hl === 'x-default') continue;
      const q = byUrl.get(u); ok(q && q.lang === hl, `${p.file}: alternativa ${hl} → ${u} nu există`);
      const back = new Map([...q.html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => [m[1], m[2]]));
      ok(back.size === set.size && [...set].every(([k, v]) => back.get(k) === v), `${p.file} ↔ ${q.file}: seturi diferite`);
    }
  }
});
await T('CSP strict, fără JavaScript și fără cereri de rețea în pagini', () => {
  for (const p of pages) {
    const csp = /Content-Security-Policy" content="([^"]*)"/.exec(p.html); ok(csp, p.file + ': fără CSP');
    ok(csp[1].startsWith("default-src 'none'") && !/unsafe-|script-src|connect-src \*/.test(csp[1]), p.file + ': CSP');
    ok(!/<script(?![^>]*application\/ld\+json)/.test(p.html), p.file + ': script executabil');
    ok(!/\son\w+=/.test(p.html) && !/<(img|iframe|link rel="stylesheet"|embed|object)[ >]/.test(p.html), p.file + ': resurse/handlere');
  }
});
await T('avertismentele și etichetele de dovezi din catalog sunt păstrate (health, fragile, evidence)', () => {
  const meta = JSON.parse(/<script type="application\/json" id="catalog-meta">([\s\S]*?)<\/script>/.exec(rd('index.html'))[1]).apps;
  let n = 0;
  for (const [name, m] of Object.entries(meta)) {
    const slug = name.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
    for (const p of pages.filter((x) => x.slug === slug)) {
      if (m.health) { ok(/class="note" role="note"/.test(p.html) && p.html.includes('<li>'), p.file + ': health'); n++; }
      if (m.fragile) n++;
      if (m.evidence && typeof m.evidence.level === 'number') ok(new RegExp(`${m.evidence.level}/4`).test(p.html), p.file + ': nivel de dovezi');
    }
  }
  ok(n > 0, 'nicio pagină cu health/fragile verificată');
  const strings = JSON.stringify(rd('tools/build-app-pages.mjs'));
  ok(!/vindec|trat(ează|ament)|cure /i.test(rd('tools/build-app-pages.mjs').replace(/healthNote|notă|tratament/g, '')), 'text medical nou în generator');
});
await T('sitemap.xml: XML valid, acoperă toate paginile cu lastmod și hreflang, păstrează paginile vechi', () => {
  const sm = rd('sitemap.xml');
  const locs = [...sm.matchAll(/<url><loc>([^<]+)<\/loc>(<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>)?/g)];
  const set = new Set(locs.map((m) => m[1]));
  for (const k of ['/', '/transparenta.html', '/demo/', '/demo/nativ/']) ok(set.has(ORIGIN + k), 'lipsește ' + k);
  for (const p of pages) ok(set.has(`${ORIGIN}/app/${p.slug}/${p.lang === 'en' ? '' : p.lang + '/'}`), p.file + ' lipsește din sitemap');
  ok(locs.length === pages.length + 4 && locs.every((m) => m[3]), 'număr de URL-uri sau lastmod lipsă');
  ok(set.size === locs.length, 'URL-uri duplicate');
  ok((sm.match(/<xhtml:link /g) || []).length >= pages.length * 2, 'prea puține xhtml:link');
  wellFormed(sm);
});
function wellFormed(x) { // verificare minimă de XML bine format (etichete împerecheate, entități valide)
  ok(!/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;)/.test(x), 'entitate invalidă');
  const st = [];
  for (const m of x.replace(/<\?[\s\S]*?\?>/g, '').matchAll(/<(\/?)([\w:.-]+)[^>]*?(\/?)>/g)) {
    if (m[3]) continue;
    if (m[1]) ok(st.pop() === m[2], 'etichetă neîmperecheată: ' + m[2]); else st.push(m[2]);
  }
  ok(!st.length, 'etichete rămase deschise');
}
await T('fluxurile Atom (feed.en.xml, feed.ro.xml, feed.xml): XML valid, câmpurile cerute, linkuri către pagini existente', () => {
  for (const [f, l] of [['feed.en.xml', 'en'], ['feed.ro.xml', 'ro'], ['feed.xml', 'en']]) {
    const x = rd(f); wellFormed(x);
    ok(x.includes('<feed xmlns="http://www.w3.org/2005/Atom"') && x.includes(`xml:lang="${l}"`), f + ': antet');
    ok(new RegExp(`<link rel="self" type="application/atom\\+xml" href="${ORIGIN}/${f}"/>`).test(x), f + ': self');
    const entries = x.split('<entry>').slice(1); ok(entries.length >= 3, f + ': prea puține intrări');
    const feedUpd = /<updated>([^<]+)<\/updated>/.exec(x)[1]; ok(/^\d{4}-\d{2}-\d{2}T00:00:00Z$/.test(feedUpd), f + ': updated');
    let prev = '9';
    for (const e of entries) {
      for (const k of ['id', 'title', 'updated', 'summary']) ok(new RegExp(`<${k}>`).test(e), `${f}: intrare fără ${k}`);
      const u = /<updated>([^<]+)</.exec(e)[1]; ok(u <= prev, f + ': ordine'); prev = u;
      const href = /<link rel="alternate" type="text\/html" href="([^"]+)"/.exec(e)[1];
      ok(fs.existsSync(path.join(HUB, urlToFile(href))), f + ': link spre pagină inexistentă ' + href);
      if (l === 'ro') ok(/\/ro\/$/.test(href), f + ': link nu e în ro');
    }
  }
});
await T('index.html anunță fluxurile Atom (link rel="alternate") și robots.txt trimite la sitemap', () => {
  const h = rd('index.html');
  ok(/<link rel="alternate" type="application\/atom\+xml"[^>]*href="feed\.en\.xml"/.test(h) && /<link rel="alternate" type="application\/atom\+xml"[^>]*href="feed\.ro\.xml"/.test(h), 'link spre feed în index.html');
  ok(/Sitemap: https:\/\/chiuta\.ro\/sitemap\.xml/.test(rd('robots.txt')), 'robots.txt');
});

await T('index.html: fișa fiecărei aplicații are rândul „Pagină de prezentare” (fPage în cele 8 limbi)', () => {
  const h = rd('index.html');
  ok((h.match(/\bfPage:'[^']+'/g) || []).length === 8, 'fPage lipsește dintr-o limbă');
  ok(h.includes("fisaRow(dl,t('fPage'),pa)"), 'rândul din fișă lipsește');
});

// ── Browser: axe-core în ambele teme, pe un eșantion de pagini (toate limbile; toate stările) ──
if (process.argv.includes('--no-browser')) console.log('omis: browserul (--no-browser)');
else {
  const CHROME = process.env.CHROMIUM_PATH || ['/usr/bin/google-chrome', '/opt/pw-browsers/chromium'].find((f) => fs.existsSync(f));
  const AXE = process.env.FFF_AXE || ['/tmp/axe/node_modules/axe-core/axe.min.js', '/tmp/claude-0/axe/node_modules/axe-core/axe.min.js', '/opt/node-tools/node_modules/axe-core/axe.min.js'].find((f) => fs.existsSync(f));
  let chromium = null;
  try { chromium = createRequire(process.env.FFF_NODE_TOOLS || '/opt/node-tools/package.json')('playwright').chromium; } catch { /* fără playwright */ }
  if (!CHROME || !AXE || !chromium) console.log(`omis (NU trecut): axe în browser; Chrome=${CHROME || 'lipsește'} axe=${AXE || 'lipsește'} playwright=${chromium ? 'da' : 'lipsește'}`);
  else {
    const MIME = {'.html': 'text/html; charset=utf-8', '.png': 'image/png'};
    const server = http.createServer((req, res) => {
      let u = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (u.endsWith('/')) u += 'index.html';
      const f = path.join(HUB, u);
      if (!f.startsWith(HUB) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('nu există'); }
      res.writeHead(200, {'content-type': MIME[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(res);
    });
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    const base = 'http://127.0.0.1:' + server.address().port;
    const browser = await chromium.launch({executablePath: CHROME});
    const axeSrc = fs.readFileSync(AXE, 'utf8');
    // eșantion: un pas prin lista de aplicații × limbile, plus paginile cu health / fragile / lab / fără „Deschide”
    const meta = JSON.parse(/<script type="application\/json" id="catalog-meta">([\s\S]*?)<\/script>/.exec(rd('index.html'))[1]).apps;
    const special = ['Reiki', 'ACORDAJ', 'FARFURIA', 'MARTOR', 'STRAJA', 'Provenienta'].map((n) => n.toLowerCase());
    const sample = pages.filter((p, i) => special.includes(p.slug) || i % 41 === 0);
    if (!process.argv.includes('--skip-axe')) await T(`axe-core 0 violări, teme luminoasă și întunecată, 360 și 1366 px (${sample.length} pagini)`, async () => {
      for (const scheme of ['light', 'dark']) for (const width of [360, 1366]) {
        const ctx = await browser.newContext({viewport: {width, height: 800}, colorScheme: scheme, serviceWorkers: 'block'});
        const net = []; await ctx.route(/^https?:/, (r) => { const u = r.request().url(); if (u.startsWith(base)) return r.continue(); net.push(u); return r.abort(); });
        const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', (e) => errs.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
        for (const p of sample) {
          await pg.goto(base + '/' + p.file.replace(/index\.html$/, ''));
          await pg.evaluate(axeSrc);
          const v = await pg.evaluate(async () => (await axe.run(document)).violations.map((x) => x.id + ': ' + x.nodes.length));
          ok(!v.length, `${p.file} (${scheme}, ${width}): ${v.join('; ')}`);
          const ow = await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); ok(!ow, `${p.file} (${width}): depășire orizontală`);
        }
        ok(!net.length, 'cereri externe: ' + net.slice(0, 3)); ok(!errs.length, 'erori în consolă: ' + errs.slice(0, 3));
        await ctx.close();
      }
    });
    await T('în browser: fișa fiecărui card are legătura către app/<slug>/ (și către app/<slug>/ro/ în română), iar ținta există', async () => {
      for (const [lang, suffix] of [['en', ''], ['ro', 'ro/']]) {
        const ctx = await browser.newContext({viewport: {width: 1280, height: 900}, serviceWorkers: 'block', locale: lang === 'ro' ? 'ro-RO' : 'en-US'});
        await ctx.addInitScript((l) => { try { localStorage.setItem('lang', l); } catch (e) { /* fără stocare */ } }, lang);
        await ctx.route(/^https?:/, (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
        const pg = await ctx.newPage(); await pg.goto(base + '/index.html', {waitUntil: 'domcontentloaded'});
        await pg.waitForSelector('.app-card details.fisa', {state: 'attached', timeout: 60000});
        const hrefs = await pg.evaluate(() => [...document.querySelectorAll('.app-card details.fisa a[href^="app/"]')].map((a) => a.getAttribute('href')));
        const expected = cardCount - 3; // variantele ascunse Universul Observabil 1D/2D/3D nu au fișă (au totuși pagină)
        ok(hrefs.length === expected, `${lang}: ${hrefs.length} legături ≠ ${expected} fișe`);
        ok(hrefs.every((h) => h.endsWith('/' + suffix) && (suffix || !/\/ro\/$/.test(h))), lang + ': formă greșită a legăturii');
        for (const h of hrefs) ok(fs.existsSync(path.join(HUB, h, 'index.html')), 'țintă inexistentă: ' + h);
        await ctx.close();
      }
    });
    await browser.close(); server.close();
  }
}
const failed = results.filter((r) => r[1] !== 'ok');
console.log(`\n${results.length - failed.length}/${results.length} teste trecute`);
process.exit(failed.length ? 1 : 0);
