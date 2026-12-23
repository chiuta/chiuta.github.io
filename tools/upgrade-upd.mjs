#!/usr/bin/env node
// Actualizează bara „versiune nouă” dintr-o aplicație: 8 limbi, verificare la revenirea în filă,
// iar sw.js se schimbă la orice modificare a paginii (nu doar la creșterea versiunii). Idempotent.
//   node tools/upgrade-upd.mjs <director aplicație>   (rulează-l după fiecare modificare a index.html, înainte de publicare)
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

const dir = process.argv[2];
if (!dir) { console.error('folosire: upgrade-upd.mjs <director>'); process.exit(2); }
const file = (n) => path.join(dir, n);
let html = fs.readFileSync(file('index.html'), 'utf8');
let sw = fs.readFileSync(file('sw.js'), 'utf8');

const M = {ro:['Actualizare','Este disponibilă o versiune nouă.','Actualizează','Mai târziu'],en:['Update','A new version is available.','Update','Later'],fr:['Mise à jour','Une nouvelle version est disponible.','Mettre à jour','Plus tard'],it:['Aggiornamento','È disponibile una nuova versione.','Aggiorna','Più tardi'],es:['Actualización','Hay una versión nueva disponible.','Actualizar','Más tarde'],pt:['Atualização','Está disponível uma nova versão.','Atualizar','Mais tarde'],de:['Aktualisierung','Eine neue Version ist verfügbar.','Aktualisieren','Später'],hu:['Frissítés','Új verzió érhető el.','Frissítés','Később']};

const open = '<script id="fff-upd">';
const a = html.lastIndexOf(open);
if (a < 0) { console.error('aplicația nu are blocul fff-upd'); process.exit(1); }
const b = html.indexOf('</script>', a);
let js = html.slice(a + open.length, b);
if (!js.includes('/*l8*/')) {
  const swap = (from, to) => { if (!js.includes(from)) { console.error('bloc fff-upd necunoscut, lipsește: ' + from); process.exit(1); } js = js.replace(from, () => to); };
  swap("var ro=/^ro\\b/i.test(document.documentElement.lang||'');", `/*l8*/var M=${JSON.stringify(M)},l=(document.documentElement.lang||'en').slice(0,2).toLowerCase(),x=M[l]||M.en;`);
  swap("bar.setAttribute('aria-label',ro?'Actualizare':'Update');bar.lang=ro?'ro':'en';", "bar.setAttribute('aria-label',x[0]);bar.lang=M[l]?l:'en';");
  swap("btn(ro?'Actualizează':'Update',apply);btn(ro?'Mai târziu':'Later',hide);", 'btn(x[2],apply);btn(x[3],hide);');
  swap("t.textContent=ro?'Este disponibilă o versiune nouă.':'A new version is available.'", 't.textContent=x[1]');
  swap('s.ready.then(function(r){reg=r;', "document.addEventListener('visibilitychange',function(){if(!document.hidden&&reg)reg.update().catch(function(){})});s.ready.then(function(r){reg=r;");
  html = html.slice(0, a + open.length) + js + html.slice(b);
  fs.writeFileSync(file('index.html'), html);
}
execFileSync('node', [fileURLToPath(new URL('../fff-kit/build.mjs', import.meta.url)), 'fixcsp', file('index.html')], {stdio: 'inherit'});
const build = createHash('sha256').update(fs.readFileSync(file('index.html'))).digest('hex').slice(0, 8);
const re = /(CACHE = PREFIX \+ VERSION \+ )'\.u[0-9a-f]*'/;
if (!re.test(sw)) { console.error('sw.js necunoscut: lipsește CACHE = PREFIX + VERSION + .u…'); process.exit(1); }
fs.writeFileSync(file('sw.js'), sw.replace(re, `$1'.u${build}'`));
console.log('bară: ok · build ' + build);
