// Teste în browser pentru banda de confirmare a plicului (tools/fff-envelope.js și FFF.bridge din kit) și pentru panoul seifului (tools/fff-seif.js).
// Acoperă constatările auditului din 13 decembrie 2026: focusul inițial pe refuz, câmpuri ostile scurtate, eticheta de semnătură care nu
// pretinde verificare, importul într-un seif încuiat (nu îl mai înlocuiește).
// Rulare: node tests/envelope-ui.test.mjs. Browser: CHROMIUM_PATH sau Chromium/Chrome din locurile obișnuite; FFF_NODE_TOOLS = package.json cu playwright. Fără rețea.
import {createRequire} from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const require = createRequire(process.env.FFF_NODE_TOOLS || '/opt/node-tools/package.json');
const {chromium} = require('playwright');
const HUB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROMIUM_PATH || ['/opt/pw-browsers/chromium', '/usr/bin/google-chrome'].find((f) => fs.existsSync(f));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'fff-envui-'));
const PAGE = path.join(TMP, 'pagina.html');
fs.writeFileSync(PAGE, '<!doctype html><html lang="ro"><head><meta charset="utf-8"><title>t</title></head><body><main><h1>Test</h1><div id="h"></div></main></body></html>');
let pass = 0, fail = 0;
const ok = (c, n, i) => { if (c) { pass++; console.log('  ok   ' + n); } else { fail++; console.log('  FAIL ' + n + (i === undefined ? '' : ' :: ' + JSON.stringify(i).slice(0, 400))); } };

const browser = await chromium.launch({executablePath: CHROME, args: ['--no-sandbox']});
async function open(scripts) {
  const ctx = await browser.newContext({viewport: {width: 360, height: 640}, locale: 'ro-RO'});
  await ctx.route(/^https?:/, (r) => r.abort());
  const page = await ctx.newPage(); page.setDefaultTimeout(60000);
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('file://' + PAGE);
  for (const s of scripts) await page.addScriptTag(s);
  return {ctx, page, errors};
}
const LONG = 'X'.repeat(5000) + '\n\n\n' + 'Y'.repeat(5000);

console.log('banda plicului (tools/fff-envelope.js)');
{
  const {ctx, page, errors} = await open([{path: path.join(HUB, 'tools', 'fff-envelope.js')}]);
  const r = await page.evaluate((LONG) => {
    const E = window.FFF.envelope; window.__imp = 0;
    const env = E.normalize({fff: 2, type: 'text/plain', title: LONG, payload: 'x', created: '2026-12-13T00:00:00Z', app: LONG, source: {label: LONG}, evidence: {level: 1, note: LONG},
      sig: {alg: 'HMAC-SHA256', kdf: 'PBKDF2-SHA256', it: 600000, salt: 'AAAA', mac: 'AAAA'}});
    const d = E.banner(env, () => { window.__imp++; });
    const b = d.querySelectorAll('button'), box = d.getBoundingClientRect();
    return {focusOnNo: document.activeElement === b[1], focusOnImport: document.activeElement === b[0], text: d.textContent, len: d.textContent.length, h: box.height, top: box.top, vh: innerHeight};
  }, LONG);
  ok(r.focusOnNo && !r.focusOnImport, 'focusul inițial e pe «Nu», nu pe «Importă»', r);
  await page.keyboard.press('Enter'); await page.waitForTimeout(150);
  ok(await page.evaluate(() => window.__imp === 0 && !document.querySelector('[role=alertdialog]')), 'Enter imediat după apariția benzii NU importă (banda se închide)');
  ok(r.len < 900 && r.top >= 0 && r.h < r.vh, 'câmpuri ostile de 10 000 de caractere: banda rămâne scurtă și în ecran', {len: r.len, h: r.h, top: r.top});
  ok(/neverificat/.test(r.text) && !/· semnat$/.test(r.text), 'un câmp sig nevalidat nu e prezentat drept «semnat»', r.text.slice(-80));
  const langs = await page.evaluate(() => { const I = window.FFF.envelope.I18N; return Object.keys(I).map((l) => l + ':' + I[l].sigYes); });
  ok(langs.length === 8 && new Set(langs.map((x) => x.split(':')[1])).size === 8 && langs.every((x) => /\(/.test(x)), 'eticheta semnăturii spune «neverificată» în toate cele 8 limbi', langs);
  // importul explicit merge în continuare
  await page.evaluate(() => { const E = window.FFF.envelope; E.banner(E.create({type: 'text/plain', title: 'T', payload: 'x', app: 'a'}), () => { window.__imp++; }); });
  await page.click('[role=alertdialog] button >> nth=0'); await page.waitForTimeout(150);
  ok(await page.evaluate(() => window.__imp === 1), 'apăsarea pe «Importă» importă');
  ok(errors.length === 0, '0 erori de pagină', errors);
  await ctx.close();
}

console.log('banda FFF.bridge (kit)');
{
  const kit = (m) => fs.readFileSync(path.join(HUB, 'fff-kit', 'src', m + '.js'), 'utf8');
  const i18n = JSON.parse(fs.readFileSync(path.join(HUB, 'fff-kit', 'i18n', 'bridge.json'), 'utf8'));
  const {ctx, page, errors} = await open([{content: kit('core')}, {content: 'FFF.registerI18n("bridge", ' + JSON.stringify(i18n) + ');'}, {content: kit('bridge')}]);
  const r = await page.evaluate((LONG) => {
    window.__imp = 0;
    const d = window.FFF.bridge.banner({fff: 1, type: 'text/plain', src: LONG, title: LONG, data: 'x'}, () => { window.__imp++; });
    const b = d.querySelectorAll('button'), box = d.getBoundingClientRect();
    return {focusOnNo: document.activeElement === b[1], len: d.textContent.length, h: box.height, top: box.top, vh: innerHeight};
  }, LONG);
  ok(r.focusOnNo, 'focusul inițial e pe refuz', r);
  await page.keyboard.press('Enter'); await page.waitForTimeout(150);
  ok(await page.evaluate(() => window.__imp === 0), 'Enter imediat NU importă');
  ok(r.len < 400 && r.top >= 0 && r.h < r.vh, 'sursă și titlu ostile: scurtate', r);
  ok(errors.length === 0, '0 erori de pagină', errors);
  await ctx.close();
}

console.log('seif: importul unui plic keys/vault');
{
  const {ctx, page, errors} = await open([{path: path.join(HUB, 'tools', 'fff-envelope.js')}, {path: path.join(HUB, 'tools', 'fff-seif.js')}]);
  const IT = 2000;   // iterații mici doar pentru viteză; calea de cod e aceeași
  const made = await page.evaluate(async (IT) => {
    const S = window.FFFSeif, E = window.FFF.envelope;
    window.__st = new Map();
    const mine = await S.seal({anthropic: 'sk-AL-MEU-0001'}, 'parola-mea-lunga', {it: IT});
    window.__st.set('seif-keys', mine);
    const other = await S.seal({openai: 'sk-STRAIN-9999'}, 'parola-straina-1');
    window.__panel = S.panel({host: document.getElementById('h'), store: {get: (k) => window.__st.get(k), set: (k, v) => window.__st.set(k, v), remove: (k) => window.__st.delete(k)}, app: 'vaultcrypt', it: IT});
    return {mine, envText: E.serialize(S.toEnvelope(other, {app: 'x'}))};
  }, IT);
  const f = path.join(TMP, 'strain.fff.json'); fs.writeFileSync(f, made.envText);
  const importFile = async () => {
    await page.click('[data-fff-recv]');
    const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.click('[role=menu] button >> nth=0')]);
    await fc.setFiles(f);
    await page.waitForSelector('[role=alertdialog] button'); await page.click('[role=alertdialog] button >> nth=0');
  };
  await importFile(); await page.waitForTimeout(600);
  const locked = await page.evaluate((mine) => ({same: window.__st.get('seif-keys') === mine, asked: !!document.getElementById('fffs-pwi')}), made.mine);
  ok(locked.same && !locked.asked, 'seif încuiat: importul nu cere parola plicului și NU înlocuiește seiful existent', locked);
  // după deblocare, importul unește cheile
  // (seiful de test are iterații sub pragul de producție, deci îl deblocăm prin API-ul intern al panoului: introducem parola în formular ar cere ≥ 600 000)
  const merged = await page.evaluate(async ({IT}) => {
    const S = window.FFFSeif; window.__st.set('seif-keys', await S.seal({anthropic: 'sk-AL-MEU-0001'}, 'parola-mea-lunga'));
    window.__panel.render(); return true;
  }, {IT});
  await page.fill('#fffs-pw', 'parola-mea-lunga'); await page.click('.fffs-f button[type=submit]');
  await page.waitForSelector('.fffs-row', {timeout: 60000});
  await importFile();
  await page.waitForSelector('#fffs-pwi'); await page.fill('#fffs-pwi', 'parola-straina-1'); await page.click('.fffs-ask button[type=submit]');
  await page.waitForFunction(() => document.querySelectorAll('.fffs-list .fffs-row').length === 2, null, {timeout: 60000});
  const fin = await page.evaluate(async () => { const S = window.FFFSeif; try { return await S.open(window.__st.get('seif-keys'), 'parola-mea-lunga', {minIt: 1000}); } catch (e) { return String(e.message); } });
  ok(merged && fin && fin.anthropic === 'sk-AL-MEU-0001' && fin.openai === 'sk-STRAIN-9999', 'seif deblocat: cheile din plic se unesc cu cele existente, sub parola utilizatorului', fin);
  ok(errors.length === 0, '0 erori de pagină', errors);
  await ctx.close();
}

await browser.close();
try { fs.rmSync(TMP, {recursive: true, force: true}); } catch { /* ignorat */ }
console.log(`\nenvelope-ui: ${pass} ok, ${fail} eșuate`);
process.exit(fail ? 1 : 0);
