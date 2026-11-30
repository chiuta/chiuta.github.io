// Teste pentru paznicul de contrast din fff-texturi 1.2.0: textul de pe suprafețele cu textură fractală trebuie să rămână lizibil (WCAG 2.x: 4,5:1; 3:1 la text mare).
//   • unitare (Node): luminanța, rezolvarea opacității stratului de acoperire, eșantionarea plăcii;
//   • în browser: se randează suprafața cu textură opacă (Julia), se fotografiază FĂRĂ glife (-webkit-text-fill-color: transparent, culoarea rămâne cea citită de paznic)
//     și se măsoară contrastul real, pixel cu pixel, față de culoarea textului — fără paznic (probă de forță a testului) și cu paznic.
// Rulare: node tests/texturi-contrast.test.mjs [filtru-nume]. Browser: CHROMIUM_PATH sau Chrome/Chromium din locurile obișnuite; FFF_NODE_TOOLS = package.json cu playwright.
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const require = createRequire(process.env.FFF_NODE_TOOLS || '/opt/node-tools/package.json');
const HUB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = fs.readFileSync(path.join(HUB, 'tools', 'fff-texturi.js'), 'utf8');
const TX = require(path.join(HUB, 'tools', 'fff-texturi.js'));
const only = process.argv[2];
let pass = 0, fail = 0;
async function T(name, fn) {
  if (only && !name.includes(only)) return;
  const t0 = Date.now();
  try { await fn(); pass++; console.log('ok   ' + name + ' (' + (Date.now() - t0) + ' ms)'); }
  catch (e) { fail++; console.log('FAIL ' + name + '\n       ' + String(e.stack || e).split('\n').slice(0, 5).join('\n       ')); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const C = TX._contrast;
const ratio = (a, b) => { const x = Math.max(a, b), y = Math.min(a, b); return (x + 0.05) / (y + 0.05); };

/* ---------------- unitare ---------------- */
await T('luminanța WCAG: alb = 1, negru = 0, contrast alb/negru = 21', () => {
  ok(Math.abs(C.lum(255, 255, 255) - 1) < 1e-9 && C.lum(0, 0, 0) === 0, 'luminanța capetelor');
  ok(Math.abs(ratio(C.lum(255, 255, 255), C.lum(0, 0, 0)) - 21) < 1e-9, 'raportul alb/negru');
});

await T('eșantioane: grilă + cozi de opacitate + cozi de luminanță, în RGBA', async () => {
  const r = await TX.makeTexture('julia', {size: 96, raw: true, cpu: true, A: 1, seed: 3});
  const s = C.sample(r.image);
  ok(s instanceof Uint8Array && s.length % 4 === 0 && s.length >= 1024 * 4, 'dimensiune: ' + s.length);
  let lo = 255, hi = 0;
  for (let i = 0; i < s.length; i += 4) { const L = (s[i] * 77 + s[i + 1] * 150 + s[i + 2] * 29) >> 8; lo = Math.min(lo, L); hi = Math.max(hi, L); }
  ok(hi - lo > 60, 'plaja de luminanță a eșantioanelor e prea îngustă: ' + lo + '–' + hi);
});

await T('rezolvare: textură puternică peste text închis → acoperire > 0 și contrastul cerut atins; textură slabă → 0', async () => {
  const strong = C.sample((await TX.makeTexture('julia', {size: 96, raw: true, cpu: true, A: 1, seed: 3})).image);
  const base = [250, 250, 250], fgs = () => [{c: [17, 17, 17], a: 1, req: 4.5}];
  const sc = C.solve(strong, base, fgs(), true);
  ok(sc > 0.05, 'ar fi trebuit să acopere: ' + sc);
  const f = fgs(); f[0].L = C.lum(17, 17, 17);
  ok(C.worst(strong, base, f, sc, true) >= 1.0, 'după acoperire, contrastul nu atinge pragul');
  ok(C.worst(strong, base, f, Math.max(0, sc - 0.1), true) < 1.04 || sc <= 0.1, 'treapta nu e minimă');
  const weak = C.sample((await TX.makeTexture('parchment', {size: 96, raw: true, cpu: true, A: 0.05, seed: 3})).image);
  ok(C.solve(weak, base, fgs(), false) === 0, 'textura slabă nu trebuie atinsă');
});

await T('text mare (3:1) cere mai puțină acoperire decât text mic (4,5:1)', async () => {
  const smp = C.sample((await TX.makeTexture('julia', {size: 96, raw: true, cpu: true, A: 1, seed: 5})).image);
  const base = [235, 235, 235], mk = (req) => [{c: [60, 60, 60], a: 1, req}];
  const a = C.solve(smp, base, mk(4.5), true), b = C.solve(smp, base, mk(3), true);
  ok(b <= a, 'mare ' + b + ' vs mic ' + a);
});

await T('fundalul însuși nu atinge pragul → textura dispare (acoperire 1)', async () => {
  const smp = C.sample((await TX.makeTexture('julia', {size: 96, raw: true, cpu: true, A: 1, seed: 5})).image);
  ok(C.solve(smp, [255, 255, 255], [{c: [250, 250, 250], a: 1, req: 4.5}], true) === 1, 'text aproape alb pe alb');
});

await T('parseColor: rgb(), rgba() cu / și procent, transparent', () => {
  const a = C.parseColor('rgb(10, 20, 30)'), b = C.parseColor('rgba(10 20 30 / 50%)'), c = C.parseColor('transparent');
  ok(a[0] === 10 && a[3] === 1 && b[3] === 0.5 && c[3] === 0, JSON.stringify([a, b, c]));
});

/* ---------------- în browser ---------------- */
const {chromium} = require('playwright');
const CHROME = process.env.CHROMIUM_PATH || ['/usr/bin/google-chrome', '/opt/pw-browsers/chromium'].find((f) => fs.existsSync(f));
const ARGS = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({executablePath: CHROME, args: ARGS});
const NOBOOT = SRC.replace('T._boot();', '');
ok(NOBOOT !== SRC, 'nu s-a găsit apelul de pornire automată în sursă');

const csp = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:";
const page = (css, body) => '<!doctype html><html lang="ro" data-mode="light"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="' + csp + '"><title>t</title><style>' +
  'body{margin:0;background:#fff;font:16px system-ui;padding:20px}.win{background:rgba(255,255,255,.92);padding:24px;margin:0 0 20px;width:520px}' +
  '.ghost,.ghost *{-webkit-text-fill-color:transparent}' + css + '</style></head><body>' + body + '</body></html>';

async function open(html, cfg) {
  const ctx = await browser.newContext({viewport: {width: 900, height: 700}});
  await ctx.addInitScript(() => { window.FFF_TEXTURI_FORCE = 1; window.FFF_TEXTURI_SIZE = 256; });
  const pg = await ctx.newPage(); pg.__errs = [];
  pg.on('pageerror', (e) => pg.__errs.push(String((e && e.message) || e)));
  await pg.setContent(html);
  await pg.addScriptTag({content: NOBOOT});
  await pg.evaluate((c) => { window.FFF.texturi.configure(c); return window.FFF.texturi.start(); }, cfg);
  await pg.waitForTimeout(900);   // paznicul lucrează în felii după marcare
  return {ctx, pg};
}
const reader = await (await browser.newContext()).newPage();
// Contrastul minim, pixel cu pixel, dintre culoarea fg și fotografia elementului (fără glife).
async function minContrast(pg, sel, fg) {
  const buf = await pg.locator(sel).screenshot();
  return reader.evaluate(async ({b64, fg}) => {
    const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
    const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
    const cx = cv.getContext('2d'); cx.drawImage(im, 0, 0); const d = cx.getImageData(0, 0, cv.width, cv.height).data;
    const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    const L = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b), Lf = L(fg[0], fg[1], fg[2]);
    let min = 1e9;
    for (let i = 0; i < d.length; i += 4) { const l = L(d[i], d[i + 1], d[i + 2]), r = (Math.max(l, Lf) + 0.05) / (Math.min(l, Lf) + 0.05); if (r < min) min = r; }
    return min;
  }, {b64: buf.toString('base64'), fg});
}
const scrim = (pg, sel) => pg.evaluate((s) => { const e = document.querySelector(s); return {q: e.getAttribute('data-fffx-q'), mark: e.getAttribute('data-fffx'), v: getComputedStyle(e).getPropertyValue('--fffx-sc').trim()}; }, sel);
const JULIA = {m: 'julia', a: 3, seed: 7};

await T('text închis pe suprafață cu fractal opac: fără paznic contrastul cade, cu paznic ajunge la 4,5:1', async () => {
  const html = page('.win{color:#111}', '<section class="win ghost" id="w"><h2>Titlu</h2><p>Un paragraf de text, destul de lung ca fereastra să aibă conținut real.</p></section>');
  const off = await open(html, Object.assign({guard: false}, JULIA));
  const m0 = await minContrast(off.pg, '#w', [17, 17, 17]);
  ok((await scrim(off.pg, '#w')).mark === 'p', 'suprafața nu a primit textura (probă invalidă)');
  ok(m0 < 4.5, 'proba de forță: fără paznic contrastul ar trebui să fie < 4,5, dar e ' + m0.toFixed(2));
  await off.ctx.close();
  const on = await open(html, JULIA);
  const s = await scrim(on.pg, '#w'), m1 = await minContrast(on.pg, '#w', [17, 17, 17]);
  ok(s.q && s.v.indexOf('rgba(') === 0, 'paznicul nu a pus acoperirea: ' + JSON.stringify(s));
  ok(m1 >= 4.4, 'cu paznic contrastul minim e ' + m1.toFixed(2) + ' (fără: ' + m0.toFixed(2) + ')');
  ok(on.pg.__errs.length === 0, 'erori JS: ' + on.pg.__errs.join(' | '));
  console.log('       contrast minim: ' + m0.toFixed(2) + ' → ' + m1.toFixed(2) + ' · acoperire ' + s.v);
  await on.ctx.close();
});

await T('text deschis pe fundal întunecat: la fel', async () => {
  const html = page('body{background:#0d0f17}.win{background:rgba(14,16,28,.94);color:#f2f2f7}', '<section class="win ghost" id="w"><h2>Titlu</h2><p>Text deschis pe un fundal întunecat cu textură fractală.</p></section>');
  const off = await open(html, Object.assign({guard: false}, JULIA));
  const m0 = await minContrast(off.pg, '#w', [242, 242, 247]); await off.ctx.close();
  const on = await open(html, JULIA);
  const m1 = await minContrast(on.pg, '#w', [242, 242, 247]);
  ok(m0 < 4.5, 'proba de forță: ' + m0.toFixed(2));
  ok(m1 >= 4.4, 'cu paznic: ' + m1.toFixed(2));
  console.log('       contrast minim: ' + m0.toFixed(2) + ' → ' + m1.toFixed(2));
  await on.ctx.close();
});

await T('textul care stă pe un copil cu fundal propriu nu atrage acoperire pe părinte', async () => {
  const html = page('.win{color:#111}.in{background:#fff;padding:10px}', '<section class="win" id="w"><div class="in"><p>Text pe fundal propriu opac.</p></div></section>');
  const {ctx, pg} = await open(html, JULIA);
  const s = await scrim(pg, '#w');
  ok(s.mark === 'p' && !s.q, 'părintele nu trebuia acoperit: ' + JSON.stringify(s));
  await ctx.close();
});

await T('text mare: acoperire mai mică decât la text mic', async () => {
  const mk = (fs, id) => '<section class="win" id="' + id + '" style="color:#3a3a3a;font-size:' + fs + 'px"><p>Text</p></section>';
  const html = page('', mk(16, 'small') + mk(32, 'big'));
  const {ctx, pg} = await open(html, JULIA);
  const a = await scrim(pg, '#small'), b = await scrim(pg, '#big');
  const op = (v) => { const m = /,([\d.]+)\)$/.exec(v || ''); return m ? +m[1] : 0; };
  ok(op(a.v) > 0 && op(b.v) <= op(a.v), 'mic ' + a.v + ' · mare ' + b.v);
  await ctx.close();
});

await T('schimbarea temei (culoarea textului): contrastul se recalculează', async () => {
  const css = 'html[data-mode=light] .win{color:#111;background:rgba(255,255,255,.92)}html[data-mode=dark] .win{color:#f2f2f7;background:rgba(14,16,28,.94)}';
  const html = page(css, '<section class="win ghost" id="w"><h2>Titlu</h2><p>Text care își schimbă culoarea odată cu tema.</p></section>');
  const {ctx, pg} = await open(html, JULIA);
  const m1 = await minContrast(pg, '#w', [17, 17, 17]);
  await pg.evaluate(() => document.documentElement.setAttribute('data-mode', 'dark'));
  await pg.waitForTimeout(1500);   // 150 ms de debounce + felii
  const m2 = await minContrast(pg, '#w', [242, 242, 247]);
  ok(m1 >= 4.4 && m2 >= 4.4, 'lumină ' + m1.toFixed(2) + ' · întuneric ' + m2.toFixed(2));
  await ctx.close();
});

await T('conținut adăugat mai târziu într-o fereastră texturată: contrastul se reia', async () => {
  const html = page('.win{color:#111}', '<section class="win ghost" id="w"><h2>Titlu</h2><p>Text inițial.</p></section>');
  const {ctx, pg} = await open(html, JULIA);
  await pg.evaluate(() => { const p = document.createElement('p'); p.textContent = 'Paragraf nou, culoare mai deschisă.'; p.style.color = '#555'; document.querySelector('#w').appendChild(p); });
  await pg.waitForTimeout(1500);
  const m = await minContrast(pg, '#w', [85, 85, 85]);
  ok(m >= 4.4, 'după conținut nou: ' + m.toFixed(2));
  await ctx.close();
});

await T('textura rămâne acolo unde nu strică: text închis pe pergament slab, fără acoperire', async () => {
  const html = page('.win{color:#111}', '<section class="win" id="w"><h2>Titlu</h2><p>Text.</p></section>');
  const {ctx, pg} = await open(html, {m: 'parchment', a: 1, seed: 7});
  const s = await scrim(pg, '#w');
  ok(s.mark === 'p' && !s.q, 'textura slabă a fost estompată fără rost: ' + JSON.stringify(s));
  await ctx.close();
});

await T('oprit și pornit din nou: regulile de acoperire sunt reinstalate', async () => {
  const html = page('.win{color:#111}', '<section class="win" id="w"><h2>Titlu</h2><p>Text de verificat.</p></section>');
  const {ctx, pg} = await open(html, JULIA);
  const before = await scrim(pg, '#w'); ok(before.v, 'lipsește acoperirea inițială');
  await pg.evaluate(() => { window.FFF.texturi.set(false); window.FFF.texturi.set(true); });
  await pg.waitForTimeout(1200);
  const after = await scrim(pg, '#w');
  ok(after.v === before.v, 'după repornire: ' + JSON.stringify(after) + ' vs ' + JSON.stringify(before));
  await ctx.close();
});

await browser.close();
console.log('\n' + (fail ? fail + ' eșuate din ' + (pass + fail) : pass + '/' + pass + ' teste trecute'));
process.exit(fail ? 1 : 0);
