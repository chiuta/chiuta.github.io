// Proba de actualizare automată a unei aplicații single-file (bara „versiune nouă” v2): pornire fără erori JS și fără încălcări CSP,
// service worker înregistrat și activ, pagina controlată după reîncărcare, apoi o republicare simulată (pagina modificată + hash nou în
// sw.js prin tools/upgrade-upd.mjs) trebuie să afișeze bara în limba paginii, iar „Actualizează” să aducă pagina nouă.
// Lucrează pe o copie în /tmp/smoke (nu atinge depozitul); rețeaua externă e blocată; serverul static e local.
// Cerințe: playwright (FFF_NODE_TOOLS = package.json al unui folder cu playwright; implicit /opt/node-tools) + Chromium (CHROMIUM_PATH).
//   node tests/upd-smoke.mjs <director public al aplicației> [--lang en]   → o linie JSON; cod de ieșire 1 la probleme
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require = createRequire(process.env.FFF_NODE_TOOLS || '/opt/node-tools/package.json');
const {chromium} = require('playwright');
const UPGRADE = fileURLToPath(new URL('../tools/upgrade-upd.mjs', import.meta.url));

const src = path.resolve(process.argv[2]);
const li = process.argv.indexOf('--lang'); const LANG = li > 0 ? process.argv[li + 1] : null;
const name = path.basename(src) === 'docs' || path.basename(src) === 'site' ? path.basename(path.dirname(src)) : path.basename(src);
const work = path.join('/tmp/smoke', name);
fs.rmSync(work, {recursive: true, force: true});
fs.mkdirSync(work, {recursive: true});
for (const f of fs.readdirSync(src)) if (!['.git', 'node_modules', 'tests', 'screenshot.png'].includes(f) && !/^screenshot\./.test(f)) fs.cpSync(path.join(src, f), path.join(work, f), {recursive: true});

const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.txt': 'text/plain', '.xml': 'application/xml', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg'};
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const fp = path.join(work, p);
  if (!fp.startsWith(work) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, {'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream', 'Cache-Control': 'no-cache'});
  fs.createReadStream(fp).pipe(res);
});
await new Promise((r) => server.listen(0, 'localhost', r));
const base = `http://localhost:${server.address().port}/`;
const out = {app: name, ok: false, errors: [], csp: [], console: [], steps: {}};
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium', args: ['--no-sandbox']});
const ctx = await browser.newContext({locale: LANG || 'ro-RO', viewport: {width: 1100, height: 800}});
await ctx.route('**/*', (route) => route.request().url().startsWith(base) ? route.continue() : route.abort());
await ctx.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(e.violatedDirective + ' ' + (e.blockedURI || '') + ' ' + (e.sourceFile || '') + ':' + e.lineNumber)); });
const page = await ctx.newPage();
let cur = 'pornire';
page.on('pageerror', (e) => out.errors.push(`[${cur}] ` + String(e.message || e).slice(0, 200)));
page.on('console', (m) => { if (m.type() === 'error') out.console.push(m.text().slice(0, 200)); });
const T = 25000;
try {
  await page.goto(base, {waitUntil: 'load', timeout: T});
  if (LANG) { await page.evaluate((l) => { try { localStorage.setItem('__lang_probe', l); } catch (e) { /* */ } }, LANG); }
  const meta = await page.evaluate(() => (document.querySelector('meta[name="application-version"]') || {}).content || '');
  const shown = await page.evaluate(() => (document.querySelector('#app-version') || {}).textContent || '');
  out.steps.version = meta; out.steps.shown = shown.trim().slice(0, 40);
  if (shown && !shown.includes(meta)) out.errors.push(`#app-version „${shown.trim().slice(0, 40)}” nu conține ${meta}`);
  // waitForFunction nu așteaptă un predicat async (promisiunea e deja „adevărată”): interogăm cu evaluate, în buclă
  const until = async (fn, what) => { const end = Date.now() + T; while (!(await page.evaluate(fn).catch(() => false))) { if (Date.now() > end) throw new Error('timeout: ' + what); await page.waitForTimeout(300); } };
  await until(() => navigator.serviceWorker && navigator.serviceWorker.getRegistration().then((r) => !!(r && (r.active || r.installing || r.waiting))), 'service worker înregistrat');
  await until(() => navigator.serviceWorker.getRegistration().then((r) => !!(r && r.active && r.active.state === 'activated')), 'service worker activat');
  await page.waitForTimeout(500);
  out.steps.sw = 'înregistrat';
  if (await page.$('#fff-upd-bar')) out.errors.push('bara apare la prima pornire (fals pozitiv)');
  cur = 'a doua pornire';
  await page.reload({waitUntil: 'load', timeout: T});
  if (!await page.evaluate(() => !!navigator.serviceWorker.controller)) { await page.waitForTimeout(1500); await page.reload({waitUntil: 'load', timeout: T}); out.steps.secondReload = true; }
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, {timeout: T, polling: 300});
  out.steps.controlled = true;
  await page.waitForTimeout(800); // verificarea de actualizare de la deschidere e asincronă
  if (await page.$('#fff-upd-bar')) out.errors.push('bara apare la a doua pornire, fără versiune nouă');
  out.csp.push(...await page.evaluate(() => window.__csp));
  cur = 'după republicare';
  /* republicare simulată */
  const ip = path.join(work, 'index.html');
  { const h = fs.readFileSync(ip, 'utf8'), i = h.lastIndexOf('</body>'); fs.writeFileSync(ip, h.slice(0, i) + '<!--republish-->\n' + h.slice(i)); }   // ultimul </body>: primul poate fi într-un șir JS
  execFileSync('node', [UPGRADE, work], {stdio: 'ignore'});
  await page.reload({waitUntil: 'load', timeout: T});
  let bar = null;
  try { bar = await page.waitForSelector('#fff-upd-bar', {timeout: T}); } catch {
    const modal = await page.evaluate(() => { let d = null; try { d = document.querySelector('dialog:modal'); } catch (e) { /* */ } return d ? (d.id || d.getAttribute('aria-label') || 'dialog') : null; });
    if (modal) { out.steps.modal = modal; await page.keyboard.press('Escape'); await page.evaluate(() => { let d = null; try { d = document.querySelector('dialog:modal'); } catch (e) { /* */ } if (d) d.close(); }); bar = await page.waitForSelector('#fff-upd-bar', {timeout: 8000}).catch(() => null); }
  }
  if (!bar) throw new Error('bara „versiune nouă” nu a apărut după republicare');
  await page.waitForTimeout(150);
  out.steps.bar = await bar.evaluate((b) => ({lang: b.lang, label: b.getAttribute('aria-label'), text: b.querySelector('span').textContent, buttons: [...b.querySelectorAll('button')].map((x) => x.textContent)}));
  const pl = await page.evaluate(() => (document.documentElement.lang || '').slice(0, 2).toLowerCase());
  if (out.steps.bar.lang !== (['ro', 'en', 'fr', 'it', 'es', 'pt', 'de', 'hu'].includes(pl) ? pl : 'en')) out.errors.push(`bara în „${out.steps.bar.lang}”, pagina în „${pl}”`);
  cur = 'după Actualizează';
  await Promise.all([page.waitForNavigation({waitUntil: 'load', timeout: T}).catch(() => null), bar.evaluate((b) => b.querySelector('button').click())]);
  await page.waitForFunction(() => document.documentElement.outerHTML.includes('<!--republish-->') || /republish/.test(document.body.innerHTML), null, {timeout: T, polling: 300}).catch(() => null);
  out.steps.updated = await page.evaluate(() => document.documentElement.outerHTML.includes('<!--republish-->'));
  if (!out.steps.updated) {
    await page.reload({waitUntil: 'load', timeout: T});
    out.steps.updated = await page.evaluate(() => document.documentElement.outerHTML.includes('<!--republish-->'));
    if (out.steps.updated) out.steps.note = 'pagina nouă a apărut abia la a doua reîncărcare';
    else out.errors.push('după „Actualizează” pagina rămâne cea veche');
  }
  out.csp.push(...await page.evaluate(() => window.__csp));
} catch (e) { out.errors.push('probă: ' + String(e.message || e).slice(0, 200)); }
await browser.close(); server.close();
out.console = out.console.filter((c) => !/net::ERR_FAILED|Failed to load resource|ERR_BLOCKED_BY_CLIENT|favicon/.test(c)).slice(0, 5);
out.csp = [...new Set(out.csp)].slice(0, 5);
out.ok = out.errors.length === 0 && out.csp.length === 0;
console.log(JSON.stringify(out));
process.exit(out.ok ? 0 : 1);
