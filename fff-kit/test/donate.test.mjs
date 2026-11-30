// Teste «Buy Me a Coffee» discret (kit 1.8.2, FFF.donate în core): ascuns la început, apare după utilizare activă, nu se suprapune, se retrage, amânare după clic.
// Rulare: node test/donate.test.mjs
import {makeApp, launch, check, summary, FIXTURE, sleep} from './_pw.mjs';

const DONATE = '<div id="tf-donate" class="tf-fx tf-br" role="complementary" aria-label="Buy Me a Coffee"><style>' +
  '#tf-donate{box-sizing:border-box;display:flex;justify-content:center;width:100%;padding:18px 12px;margin:0;position:relative;z-index:2147483000;font:600 13px/1 system-ui}' +
  '#tf-donate.tf-fx{position:fixed;width:auto;padding:0;margin:0}#tf-donate.tf-br{right:12px;bottom:12px}#tf-donate.tf-bl{left:12px;bottom:12px}#tf-donate.tf-tr{right:12px;top:12px}#tf-donate.tf-tl{left:12px;top:12px}' +
  '#tf-donate a{display:inline-flex;gap:8px;padding:9px 16px;border-radius:999px;background:#ffdd00;color:#1a1a1a;text-decoration:none;font:inherit;font-weight:700}</style>' +
  '<a href="https://buymeacoffee.com/echo.of.the.strings" target="_blank" rel="noopener">Buy Me a Coffee</a></div>';
const EXTRA = (extra) => FIXTURE.replace('</body>', DONATE + (extra || '') + '</body>');
const browser = await launch();
const SCREENS = [{n: 'desktop', v: {width: 1440, height: 900}, t: false}, {n: 'tabletă', v: {width: 820, height: 1180}, t: true}, {n: 'telefon', v: {width: 390, height: 844}, t: true}];
async function open(html, s, qs = '', init) {
  const app = makeApp(html, {slug: 'donate-demo', modules: 'core,store', info: false});
  const ctx = await browser.newContext({viewport: s.v, isMobile: s.t, hasTouch: s.t});
  await ctx.route(/^https?:/, (r) => r.abort());
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  if (init) await page.addInitScript(init);
  await page.goto(app.url + qs); await sleep(300);
  return {ctx, page, errors};
}
const vis = (page) => page.evaluate(() => { const e = document.getElementById('tf-donate'), cs = getComputedStyle(e), r = e.getBoundingClientRect(); return {on: e.classList.contains('tf-on'), vis: cs.visibility, op: +cs.opacity, cls: e.className, r: {l: r.left, t: r.top, w: r.width, h: r.height}, vw: innerWidth, vh: innerHeight}; });
const overlap = (a, b) => a.l < b.l + b.w && a.l + a.w > b.l && a.t < b.t + b.h && a.t + a.h > b.t;
const pulse = (page, sec) => page.evaluate((n) => { for (let i = 0; i < n; i++) { window.FFF.donate._set({last: Date.now()}); window.FFF.donate._tick(); } }, sec);

for (const s of SCREENS) {
  console.log(s.n);
  {
    const {ctx, page, errors} = await open(EXTRA(), s);
    let v = await vis(page);
    check('la început e ascuns (visibility:hidden) și nu are clasa tf-on', !v.on && v.vis === 'hidden', v);
    await pulse(page, 60); v = await vis(page);
    check('după 60 s de utilizare încă ascuns', !v.on, v);
    await pulse(page, 125); await sleep(700); v = await vis(page);
    check('după ~3 minute de utilizare activă apare', v.on && v.vis === 'visible' && v.op > 0.9, v);
    check('e în ecran', v.r.l >= 0 && v.r.t >= 0 && v.r.l + v.r.w <= v.vw && v.r.t + v.r.h <= v.vh, v);
    check('fără erori JS', errors.length === 0, errors);
    await ctx.close();
  }
  {
    // nu se suprapune: bară fixă jos-dreapta + buton fix jos-stânga + câmp fix sus
    const extra = '<div id="bar" style="position:fixed;right:0;bottom:0;width:260px;height:56px;background:#223;z-index:5"><button id="b1" style="width:100%;height:100%">Bară</button></div>' +
      '<button id="b2" style="position:fixed;left:8px;bottom:8px;width:90px;height:44px;z-index:5">Stânga</button>';
    const {ctx, page} = await open(EXTRA(extra), s);
    await pulse(page, 185); await sleep(700);
    const v = await vis(page);
    const bar = await page.evaluate(() => [...document.querySelectorAll('#bar,#b2')].map((e) => { const r = e.getBoundingClientRect(); return {l: r.left, t: r.top, w: r.width, h: r.height}; }));
    check('apare', v.on, v);
    check('nu acoperă bara fixă și butonul fix din colțurile de jos', bar.every((b) => !overlap(v.r, b)), {v, bar});
    await ctx.close();
  }
  {
    const {ctx, page} = await open(EXTRA(), s);
    await pulse(page, 185); await sleep(600);
    check('vizibil înainte de retragere', (await vis(page)).on);
    await page.evaluate(() => { window.FFF.donate.hide(); }); await sleep(700);
    const v = await vis(page);
    check('hide(): se retrage (tf-on dispare, visibility:hidden)', !v.on && v.vis === 'hidden', v);
    await ctx.close();
  }
}

console.log('text și butoane mici sub colțuri');
for (const s of SCREENS) {
  // rânduri de text fixe (ca un ceas/dată) lângă colțurile de jos: butonul nu trebuie să atingă niciun rând
  const extra = '<p id="t1" style="position:fixed;right:20px;bottom:30px;margin:0;font:16px/20px sans-serif">Luni, 30 noiembrie 2026</p>' +
    '<p id="t2" style="position:fixed;left:20px;bottom:30px;margin:0;font:16px/20px sans-serif">Text în stânga jos</p>';
  const {ctx, page} = await open(EXTRA(extra), s);
  await pulse(page, 185); await sleep(700);
  const v = await vis(page);
  const tr = await page.evaluate(() => ['t1', 't2'].map((id) => { const r = document.getElementById(id).getBoundingClientRect(); return {l: r.left, t: r.top, w: r.width, h: r.height}; }));
  check(s.n + ': apare și nu atinge rândurile de text din colțurile de jos', v.on && tr.every((x) => !overlap(v.r, x)), {v, tr});
  await ctx.close();
}

console.log('comportament');
{
  // a doua zi: amânarea a expirat → după prag apare din nou
  const {ctx, page} = await open(EXTRA(), SCREENS[0]);
  await page.evaluate(() => { localStorage.setItem('fff.donate-demo.donate', JSON.stringify({l: Date.now() - 864e5, x: Date.now() - 1000})); });
  await page.reload(); await sleep(400);
  await pulse(page, 185); await sleep(600);
  check('ziua următoare: amânarea expirată → reapare după prag', (await vis(page)).on);
  await ctx.close();
}
{
  const {ctx, page} = await open(EXTRA(), SCREENS[0]);
  await page.evaluate(() => { localStorage.setItem('fff.donate-demo.donate', JSON.stringify({l: Date.now() - 3600e3, x: Date.now() + 3600e3})); });
  await page.reload(); await sleep(400);
  await pulse(page, 400); await sleep(400);
  check('în aceeași zi după clic: nu reapare', !(await vis(page)).on);
  await ctx.close();
}
{
  const s = SCREENS[0];
  const {ctx, page} = await open(EXTRA(), s);
  await pulse(page, 185); await sleep(600);
  await page.evaluate(() => document.querySelector('#tf-donate a').addEventListener('click', (e) => e.preventDefault(), {capture: true}));
  await page.evaluate(() => { const a = document.querySelector('#tf-donate a'); a.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true})); });
  await sleep(700);
  const st = await page.evaluate(() => window.FFF.donate.state());
  const d = new Date(); d.setHours(24, 0, 0, 0);
  check('clic pe link: se retrage până la începutul zilei următoare (store.x = miezul nopții locale)', !st.visible && Math.abs(st.store.x - d.getTime()) < 5000, st);
  await ctx.close();
}
{
  const {ctx, page} = await open(EXTRA('<dialog id="d" open>modal</dialog>'), SCREENS[0]);
  await pulse(page, 190); await sleep(500);
  check('cât timp e o fereastră deschisă (dialog[open]) nu apare', !(await vis(page)).on);
  await page.evaluate(() => document.getElementById('d').removeAttribute('open'));
  await pulse(page, 15); await sleep(600);
  check('după închiderea ferestrei apare', (await vis(page)).on);
  await ctx.close();
}
{
  const {ctx, page} = await open(EXTRA(), SCREENS[0]);
  await page.evaluate(() => { const i = document.getElementById('note'); i.focus(); });
  await pulse(page, 190); await sleep(500);
  check('cât scrii într-un câmp nu apare', !(await vis(page)).on);
  await ctx.close();
}
{
  const {ctx, page} = await open(EXTRA(), SCREENS[0]);
  await page.evaluate(() => { window.FFF.donate._set({acc: 500, next: 180}); });
  // fără activitate (last vechi): nu numără
  await page.evaluate(() => { window.FFF.donate._set({last: Date.now() - 60000, acc: 0}); for (let i = 0; i < 300; i++) window.FFF.donate._tick(); });
  check('fără acțiuni ale utilizatorului (inactiv > 30 s) nu se adună timp de utilizare', !(await vis(page)).on);
  await ctx.close();
}
{
  const {ctx, page} = await open(EXTRA(), SCREENS[0], '?donate=1');
  await sleep(4200);
  check('?donate=1: apare după ~2 s (previzualizare)', (await vis(page)).on);
  await ctx.close();
}
{
  const html = EXTRA().replace('<head>', '<head><meta name="fff-donate" content="off">');
  const {ctx, page} = await open(html, SCREENS[0]);
  const v = await vis(page);
  check('<meta fff-donate=off>: comportamentul vechi (vizibil din start)', v.vis === 'visible' && v.op === 1, v);
  await ctx.close();
}
{
  const {ctx, page} = await open(EXTRA(), SCREENS[0], '?kiosk=1');
  await pulse(page, 400); await sleep(400);
  check('?kiosk=1: nu apare niciodată', !(await vis(page)).on);
  await ctx.close();
}
{
  const {ctx, page} = await open(EXTRA(), SCREENS[0]);
  await page.evaluate(() => { document.getElementById('tf-donate').classList.remove('tf-fx'); document.getElementById('tf-donate').style.position = 'relative'; });
  await pulse(page, 185); await sleep(600);
  const v = await vis(page);
  check('variantă în flux (nu fixă): apare după prag și rămâne (nu se retrage singură)', v.on, v);
  await ctx.close();
}

await browser.close();
summary('donate');
