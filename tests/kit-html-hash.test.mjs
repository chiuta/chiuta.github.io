// Regresie: data-fff-hash se scrie și se citește numai pe eticheta reală <html>, nu pe primul «<html» din text
// (comentariul din CSS-ul kitului stă înaintea etichetei când <head> nu vine imediat după doctype). Fără browser.
// Rulare: node tests/kit-html-hash.test.mjs   (FFF_KIT = alt director de kit)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const HUB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KIT = path.resolve(process.env.FFF_KIT || path.join(HUB, 'fff-kit'));
const {applyKit, removeKit, runInfo, checkKit, findHtmlTag, htmlHash, setHtmlHash} = await import(path.join(KIT, 'build.mjs'));

let bad = 0;
const T = (name, fn) => { try { fn(); console.log('ok   ' + name); } catch (e) { bad++; console.log('FAIL ' + name + '\n       ' + e.message); } };
const ok = (c, m) => { if (!c) throw new Error(m); };
const canon = (h) => createHash('sha256').update(h.replace(/data-fff-hash="[0-9a-f]*"/g, 'data-fff-hash=""').replace(/"sha256":"[0-9a-f]*"/g, '"sha256":""')).digest('hex');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fff-html-hash-'));
let n = 0;
const app = (html) => { const d = path.join(tmp, 'a' + n++); fs.mkdirSync(d); fs.writeFileSync(path.join(d, 'index.html'), html); return d; };
const read = (d) => fs.readFileSync(path.join(d, 'index.html'), 'utf8');
const write = (d, h) => fs.writeFileSync(path.join(d, 'index.html'), h);
const hashErrors = (d) => checkKit(d, {lax: true}).errors.filter((e) => /SHA-256|stilul kitului/.test(e));
const realTag = (h) => (h.match(/\n<html lang="ro"(?: data-fff-hash="([0-9a-f]*)")?>\n<head>/) || [])[1] || '';

// forma aplicațiilor afectate: doctype, meta, comentariu-antet, apoi eticheta reală <html>
const PAGE = `<!DOCTYPE html>
<meta charset="UTF-8">
<!-- antet: <html> pomenit în comentariu -->
<html lang="ro">
<head>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'sha256-AAAA'">
<meta name="application-version" content="1.0.0">
<meta name="last-updated" content="2026-12-26">
<title>Probă</title>
</head>
<body><span id="app-version">v1.0.0</span><script>var s = '<html data-x="1">';</script></body>
</html>
`;
const built = () => { const d = app(PAGE); applyKit(d, {slug: 'proba', modules: 'core,label,bundle'}); runInfo(d, {slug: 'proba'}); return d; };

T('info scrie hash-ul pe eticheta reală <html>, nu în CSS-ul kitului', () => {
  const d = built(), h = read(d);
  ok(h.indexOf('<html>') >= 0 && h.indexOf('<html>') < h.indexOf('\n<html lang="ro"'), 'pagina de probă nu are «<html» înaintea etichetei reale');
  ok(realTag(h) === canon(h), `eticheta reală: «${realTag(h).slice(0, 12)}», calculat ${canon(h).slice(0, 12)}`);
  ok((h.match(/<html\b[^>]*\sdata-fff-hash="/g) || []).length === 1, 'atributul apare și în altă parte');
  ok(!hashErrors(d).length, hashErrors(d).join('; '));
});

T('check citește eticheta reală: hash învechit acolo = eroare, chiar dacă un comentariu îl are pe cel bun', () => {
  const d = built();
  const h = read(d).replace(/<html data-fff-hash="[0-9a-f]*">/g, '<html>').replace('<html>', '<html data-fff-hash="">')
    .replace(/\n<html lang="ro"(?: data-fff-hash="[0-9a-f]*")?>/, `\n<html lang="ro" data-fff-hash="${'0'.repeat(64)}">`);
  write(d, h.replace('<html data-fff-hash="">', `<html data-fff-hash="${canon(h)}">`));
  ok(hashErrors(d).some((e) => /SHA-256/.test(e)), 'check nu a observat hash-ul învechit');
});

T('pagină stricată de kitul vechi: info repară eticheta, comentariul din CSS și hash-ul CSP al stilului', () => {
  const d = built();
  write(d, read(d).replace('<html>', `<html data-fff-hash="${'a'.repeat(64)}">`).replace(/(\n<html lang="ro" data-fff-hash=")[0-9a-f]*/, `$1${'b'.repeat(64)}`));
  runInfo(d, {slug: 'proba'});
  const h = read(d);
  ok(realTag(h) === canon(h), 'eticheta reală a rămas învechită');
  ok(!/<html data-fff-hash=/.test(h), 'atributul a rămas în comentariul din CSS');
  ok(!hashErrors(d).length, hashErrors(d).join('; '));
  runInfo(d, {slug: 'proba'});
  ok(read(d) === h, 'info nu este idempotent');
});

T('pagină fără etichetă <html>: info o adaugă după doctype', () => {
  const d = app(PAGE.replace('<html lang="ro">\n', '').replace('</html>\n', ''));
  applyKit(d, {slug: 'proba', modules: 'core,label,bundle'});
  runInfo(d, {slug: 'proba'});
  const h = read(d);
  ok(h.startsWith(`<!DOCTYPE html>\n<html data-fff-hash="${canon(h)}">\n<meta charset="UTF-8">`), h.slice(0, 120));
  ok(!hashErrors(d).length, hashErrors(d).join('; '));
});

T('remove scoate atributul numai de pe eticheta reală', () => {
  const d = built();
  write(d, read(d).replace('<!-- antet: <html> pomenit în comentariu -->', '<!-- antet: <html data-fff-hash="00"> -->'));
  removeKit(d);
  const h = read(d);
  ok(h.includes('<!-- antet: <html data-fff-hash="00"> -->') && h.includes('\n<html lang="ro">\n'), h.slice(0, 200));
});

T('findHtmlTag ignoră comentarii, text brut, <template> și valori de atribut', () => {
  const decoys = '<!DOCTYPE html>\n<!--><!-- <html b> --!><meta content="<html c>"><style>/* <html d> */</style><SCRIPT>"<html e></scripts>"</SCRIPT>'
    + '<title><html f></title><textarea><html g></textarea><template><html h></template><iframe srcdoc="<html i>"></iframe><htmlx></htmlx><div data-a=x"y></div>';
  const page = decoys + '<HTML lang="ro" data-x=">">';
  const t = findHtmlTag(page);
  ok(t && page.slice(t.start, t.end) === '<HTML lang="ro" data-x=">">', t ? page.slice(t.start, t.end) : 'negăsită');
  ok(findHtmlTag(decoys) === null && htmlHash(decoys) === '', 'a găsit o etichetă într-un fals pozitiv');
  ok(setHtmlHash(page, 'ab') === decoys + '<HTML lang="ro" data-x=">" data-fff-hash="ab">', 'atributul nu a fost adăugat pe eticheta reală');
  ok(htmlHash(setHtmlHash(setHtmlHash(page, 'ab'), 'cd')) === 'cd', 'atributul existent nu a fost înlocuit');
});

fs.rmSync(tmp, {recursive: true, force: true});
console.log(bad ? `${bad} teste eșuate` : 'kit-html-hash: toate testele au trecut');
process.exit(bad ? 1 : 0);
