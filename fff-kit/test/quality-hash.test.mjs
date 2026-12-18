// #calitate / #/calitate pe aplicații cu router propriu pe hash: dialogul se deschide, routerul nu vede adresa, hash-ul precedent rămâne. Rulare: node test/quality-hash.test.mjs
import {makeApp, launch} from './_pw.mjs';
const HTML = `<!doctype html><html lang="ro"><head><meta charset="utf-8"><title>Router</title><meta name="application-version" content="1.0.0"><meta name="last-updated" content="2026-12-18"></head>
<body><section id="s1">Acasă</section><section id="s2" style="display:none">Alta</section><span id="app-version">1.0.0</span>
<script>window.__routes=[];function r(){var h=location.hash||'#/';window.__routes.push(h);document.title='R'+h;}
window.addEventListener('hashchange',r);if(!location.hash)location.hash='#/home';r();</script></body></html>`;
let ok = 0, bad = 0;
const check = (n, c, x) => { if (c) { ok++; console.log('  ok   ' + n); } else { bad++; console.log('  FAIL ' + n, x === undefined ? '' : JSON.stringify(x)); } };
const app = makeApp(HTML, {slug: 'router-fff', modules: 'core,dialog,label,quality'});
const browser = await launch();
const st = (p) => p.evaluate(() => { const d = document.querySelector('dialog.fff-dlg[open]'); return d ? d.querySelectorAll('.fff-sec').length : 0; });
{
  const p = await browser.newPage();
  await p.goto(app.url); await p.waitForTimeout(500);
  await p.evaluate(() => { window.__routes.length = 0; location.hash = '#calitate'; }); await p.waitForTimeout(500);
  check('hashchange #calitate deschide dialogul', (await st(p)) > 0);
  check('routerul nu a văzut #calitate', (await p.evaluate(() => window.__routes)).length === 0, await p.evaluate(() => window.__routes));
  check('hash-ul precedent este readus', (await p.evaluate(() => location.hash)) === '#/home');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await p.evaluate(() => { location.hash = '#/calitate'; }); await p.waitForTimeout(500);
  check('#/calitate deschide dialogul', (await st(p)) > 0);
  check('rutele aplicației neatinse (#/calitate nu ajunge la router)', !(await p.evaluate(() => window.__routes)).some((x) => /calitate/i.test(x)));
  await p.close();
}
{
  const p = await browser.newPage();
  await p.goto(app.url + '#calitate'); await p.waitForTimeout(1000);
  check('încărcare directă pe #calitate: dialog deschis', (await st(p)) > 0);
  check('încărcare directă: routerul nu a văzut #calitate', !(await p.evaluate(() => window.__routes)).some((x) => /calitate/i.test(x)), await p.evaluate(() => window.__routes));
  await p.close();
}
{
  const p = await browser.newPage();   // ?calitate rămâne valid chiar dacă aplicația își rescrie query-ul înainte de ready
  await p.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => history.replaceState(null, '', location.pathname + '?calitate=&v=x')); });
  await p.goto(app.url + '?calitate'); await p.waitForTimeout(1000);
  check('?calitate deschide dialogul și după rescrierea query-ului', (await st(p)) > 0);
  await p.close();
}
await browser.close();
console.log(`quality-hash: ${ok} ok, ${bad} eșuate`);
process.exit(bad ? 1 : 0);
