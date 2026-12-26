// Claritas: extensia REALĂ (dist/chromium construit cu build.py din chiuta/Claritas), cu panoul ei (popup.html) deschis într-un cadru injectat într-un cadru peste o pagină-exemplu
// cu contrast slab (claritas-article.html, documentul principal, ca cifrele panoului să descrie articolul). Singura modificare față de pachetul publicat: manifestul copiei de demo listează popup.html & co. în web_accessible_resources,
// ca să poată fi afișat în cadru; codul panoului și al scripturilor de conținut e identic. Totul e ce a făcut extensia; nu există montaj.
//   cp -r <Claritas>/dist/chromium /tmp/claritas-ext && (editează web_accessible_resources) && xvfb-run -a node tools/demo-ext/record.mjs claritas /tmp/claritas-ext demo/Claritas
import path from 'node:path';
export default {
  async setup(page, { sleep, root }) {
    const ctx = page.context(); let [sw] = ctx.serviceWorkers(); if (!sw) sw = await ctx.waitForEvent('serviceworker'); const id = new URL(sw.url()).host;
    await page.goto('file://' + path.join(root, 'scenarios', 'claritas-article.html')); await sleep(600);
    await page.evaluate((id) => {
      document.body.style.paddingRight = '416px';
      const f = document.createElement('iframe'); f.title = 'Claritas panel'; f.src = 'chrome-extension://' + id + '/popup.html';
      f.style.cssText = 'position:fixed;top:8px;right:8px;width:400px;height:704px;border:2px solid #2a2a30;border-radius:6px;background:#fff';
      document.body.appendChild(f);
    }, id);
    await sleep(2500);
    const box = page.frameLocator('iframe').locator('[data-k="autoFix"]');
    await box.uncheck(); await sleep(1500);   // pornim de la starea „înainte”, cu contrast slab
    await page.evaluate(() => { const f = document.querySelector('iframe'); f.src = f.src; }); await sleep(2500);   // reîncarcă panoul, ca să numere 0 corectate
  },
  async run(page, { sleep, mark }) {
    await sleep(100);
    const pop = () => page.frames().find((f) => f.url().includes('popup.html'));
    const click = async (sel, ms) => { try { await pop().locator(sel).first().click({ timeout: 3000 }); } catch (e) { console.log('  pas omis', sel, String(e.message).split('\n')[0].slice(0, 70)); } await sleep(ms); };
    // derulează panoul până când elementul ajunge sub bara lipită de sus
    const show = async (sel, ms) => { await pop().evaluate((sel) => { const h = document.querySelector('.sticky').offsetHeight; scrollBy({ top: document.querySelector(sel).getBoundingClientRect().top - h - 12, behavior: 'smooth' }); }, sel); await sleep(ms); };
    await sleep(2000); await click('[data-k="autoFix"]', 1600);
    // panoul numără la deschidere: îl redeschidem (noul cadru se încarcă ascuns, apoi îl înlocuiește pe cel vechi, fără clipire)
    await page.evaluate(() => new Promise((ok) => { const o = document.querySelector('iframe'), n = o.cloneNode(); n.style.visibility = 'hidden'; n.onload = () => setTimeout(() => { n.style.visibility = ''; o.remove(); ok(); }, 1500); document.body.appendChild(n); }));
    await sleep(1800); mark();                               // 1 — contrast slab, apoi corectat
    await click('#qTheme', 2600); await click('#qTheme', 2600); await click('#qTheme', 2600); mark();  // 2 — temele
    await click('#qPlus', 1000); await click('#qPlus', 1200); await click('#t-text', 1000); await show('#p-text [data-k="lineHeight"]', 2400); mark();  // 3 — textul
    await click('#t-read', 400); await show('#p-read', 1400); await click('#qRead', 3200); mark();     // 4 — citire
    await click('#t-tools', 1000); await click('#auditBtn', 900); await show('#auditStats', 3200); mark();  // 5 — audit
    await click('#t-prof', 500); await show('#p-prof', 1200); await click('#p-prof button', 2600);    // 6 — profil
    await sleep(1200);
  },
};
