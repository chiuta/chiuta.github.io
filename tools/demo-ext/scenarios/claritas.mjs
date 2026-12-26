// Claritas: extensia REALĂ (dist/chromium construit cu build.py din chiuta/Claritas), cu panoul ei (popup.html) deschis într-un cadru alături de o pagină-exemplu
// cu contrast slab (claritas-article.html). Singura modificare față de pachetul publicat: manifestul copiei de demo listează popup.html & co. în web_accessible_resources,
// ca să poată fi afișat în cadru; codul panoului și al scripturilor de conținut e identic. Totul e ce a făcut extensia; nu există montaj.
//   cp -r <Claritas>/dist/chromium /tmp/claritas-ext && (editează web_accessible_resources) && xvfb-run -a node tools/demo-ext/record.mjs claritas /tmp/claritas-ext demo/Claritas
import path from 'node:path';
export default {
  async run(page, { sleep, mark, root }) {
    const ctx = page.context(); let [sw] = ctx.serviceWorkers(); if (!sw) sw = await ctx.waitForEvent('serviceworker'); const id = new URL(sw.url()).host;
    await page.goto('file://' + path.join(root, 'scenarios', 'claritas-stage.html')); await sleep(600);
    await page.evaluate((id) => { document.getElementById('pop').src = 'chrome-extension://' + id + '/popup.html'; }, id);
    await sleep(3400); mark();                                                                       // 1 — pagina și panoul
    const pop = () => page.frames().find((f) => f.url().includes('popup.html'));
    const click = async (sel, ms) => { try { await pop().locator(sel).first().click({ timeout: 3000 }); } catch (e) { console.log('  pas omis', sel, String(e.message).split('\n')[0].slice(0, 70)); } await sleep(ms); };
    await click('#qTheme', 2600); await click('#qTheme', 2600); await click('#qTheme', 2600); mark();  // 2 — temele
    await click('#qPlus', 1200); await click('#qPlus', 1600); await click('#t-text', 2200); mark();   // 3 — textul
    await click('#t-read', 1600); await click('#qRead', 3200); mark();                               // 4 — citire
    await click('#t-tools', 1400); await click('#auditBtn', 3600); mark();                           // 5 — audit
    await click('#t-prof', 1200); await click('#p-prof button', 2600);                               // 6 — profil
    await sleep(1200);
  },
};
