// Teste FFF.share (kit 1.8.2): bara de distribuire este STRÂNSĂ implicit pe orice ecran; alegerea utilizatorului se păstrează.
// Rulare: node test/share.test.mjs
import {makeApp, launch, check, summary, FIXTURE, sleep} from './_pw.mjs';

const browser = await launch();
const app = makeApp(FIXTURE, {slug: 'share-demo', modules: 'core,store,view,a11y,share', info: false});
const FORCE = app.url + '?fffshare=1';   // browserul automatizat nu montează bara fără acest parametru

const SCREENS = [
  {name: 'desktop 1440×900', viewport: {width: 1440, height: 900}, touch: false},
  {name: 'tabletă 820×1180', viewport: {width: 820, height: 1180}, touch: true},
  {name: 'telefon 390×844', viewport: {width: 390, height: 844}, touch: true},
  {name: 'telefon orizontal 844×390', viewport: {width: 844, height: 390}, touch: true}
];

async function open(s, {init, url = FORCE} = {}) {
  const ctx = await browser.newContext({viewport: s.viewport, isMobile: s.touch, hasTouch: s.touch, deviceScaleFactor: 2});
  await ctx.route(/^https?:/, (r) => r.abort());
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  if (init) await page.addInitScript(init);
  await page.goto(url); await sleep(400);
  return {ctx, page, errors};
}
const state = (page) => page.evaluate(() => {
  const r = document.querySelector('[data-fff-share]'); if (!r) return null;
  const tog = r.querySelector('.fff-share-tog'), list = r.querySelector('.fff-share-list');
  const b = tog.getBoundingClientRect();
  return {closed: r.classList.contains('fff-share-closed'), expanded: tog.getAttribute('aria-expanded'), listShown: getComputedStyle(list).display !== 'none',
    visibleBtns: [...r.querySelectorAll('.fff-share-btn')].filter((e) => { const x = e.getBoundingClientRect(); return x.width > 0 && x.height > 0; }).length,
    tog: {w: b.width, h: b.height, inView: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight}};
});

for (const s of SCREENS) {
  console.log(s.name);
  {
    const {ctx, page, errors} = await open(s);
    const st = await state(page);
    check('bara există', !!st);
    check('implicit strânsă: clasa fff-share-closed, aria-expanded=false', !!st && st.closed && st.expanded === 'false', st);
    check('implicit strânsă: lista de rețele nu se vede, rămâne un singur buton', !!st && !st.listShown && st.visibleBtns === 1, st);
    check('butonul rămas e în ecran', !!st && st.tog.inView, st);
    check('fără erori JS', errors.length === 0, errors);

    await page.click('.fff-share-tog'); await sleep(150);
    const open1 = await state(page);
    check('clic pe buton: se desface (rețele vizibile, aria-expanded=true)', !!open1 && !open1.closed && open1.expanded === 'true' && open1.listShown && open1.visibleBtns > 3, open1);
    await page.click('.fff-share-tog'); await sleep(150);
    const shut = await state(page);
    check('clic din nou: se strânge', !!shut && shut.closed && shut.visibleBtns === 1, shut);
    await ctx.close();
  }
  {
    // Alegerea utilizatorului (desfăcută) se păstrează la reîncărcare.
    const {ctx, page} = await open(s);
    await page.click('.fff-share-tog'); await sleep(150);
    await page.reload(); await sleep(400);
    const st = await state(page);
    check('desfăcută de utilizator → rămâne desfăcută după reîncărcare', !!st && !st.closed && st.listShown, st);
    await ctx.close();
  }
  {
    // Alegerea „strâns” explicită rămâne strânsă.
    const {ctx, page} = await open(s);
    await page.evaluate(() => { try { localStorage.setItem('fff.share-demo.share', JSON.stringify('1')); } catch (e) { /* ignorat */ } });
    await page.reload(); await sleep(400);
    const st = await state(page);
    check('valoare salvată „strâns” → strânsă', !!st && st.closed, st);
    await ctx.close();
  }
}

await browser.close();
summary('share');
