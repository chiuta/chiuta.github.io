#!/usr/bin/env node
// Bara „versiune nouă” a unei aplicații (auto-update v2): 8 limbi, verificare la deschidere și la revenirea în filă,
// iar sw.js se schimbă la orice modificare a paginii (nu doar la creșterea versiunii). Idempotent.
//   node tools/upgrade-upd.mjs <director aplicație>   (rulează-l după fiecare modificare a index.html, înainte de publicare)
// Dacă pagina nu are încă blocul <script id="fff-upd"> (aplicație cu PWA din fff-kit/pwa, dar fără bară), îl adaugă înainte de </body>,
// împreună cu ascultătorul SKIP_WAITING din sw.js. sw.js acceptat: fff-pwa v1 (CACHE = PREFIX + VERSION[ + '.u…']) sau un
// service worker propriu cu `const CACHE = '<nume>.u…'`; alte forme sunt refuzate (cod de ieșire 1), ca să nu stricăm un worker necunoscut.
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

/* Blocul v1 (ro/en), așa cum a fost injectat în aplicații în noiembrie 2026; mai jos e adus la v2 prin aceleași înlocuiri ca la aplicațiile vechi. */
const V1 = "(function(){if(!navigator.serviceWorker||!/^https?:$/.test(location.protocol))return;var s=navigator.serviceWorker,had=!!s.controller,asked=false,done=false,bar=null,reg=null;function go(){if(!done){done=true;location.reload()}}function hide(){if(bar){bar.remove();bar=null}}function apply(){var w=reg&&reg.waiting;asked=true;if(!w){go();return}w.addEventListener('statechange',function(){if(w.state==='activated')go()});w.postMessage({type:'SKIP_WAITING'})}function show(){if(bar||!document.body)return;var m=null;try{m=document.querySelector('dialog:modal')}catch(e){}if(m){m.addEventListener('close',function(){setTimeout(show,0)},{once:true});return}var ro=/^ro\\b/i.test(document.documentElement.lang||'');bar=document.createElement('div');bar.id='fff-upd-bar';bar.setAttribute('role','region');bar.setAttribute('aria-label',ro?'Actualizare':'Update');bar.lang=ro?'ro':'en';bar.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;margin:0 auto;max-width:28em;z-index:2147483647;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:10px 12px;background:#111;color:#fff;border:2px solid #fff;border-radius:8px;font:16px/1.4 system-ui,sans-serif;text-align:start';var t=document.createElement('span');t.setAttribute('role','status');bar.appendChild(t);function btn(label,fn){var b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='font:inherit;min-height:44px;min-width:44px;margin:0;padding:6px 14px;background:#fff;color:#000;border:2px solid #fff;border-radius:6px;cursor:pointer';b.addEventListener('click',fn);bar.appendChild(b)}btn(ro?'Actualizează':'Update',apply);btn(ro?'Mai târziu':'Later',hide);bar.addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();hide()}});document.body.appendChild(bar);setTimeout(function(){t.textContent=ro?'Este disponibilă o versiune nouă.':'A new version is available.'},50)}function watch(w,prior){if(!w||!prior)return;function c(){if(w.state==='installed')show()}w.addEventListener('statechange',c);c()}s.addEventListener('controllerchange',function(){if(asked)go();else if(had)show();had=true});s.ready.then(function(r){reg=r;r.addEventListener('updatefound',function(){watch(r.installing,!!r.active)});if(r.waiting&&r.active)show();else watch(r.installing,!!r.active)}).catch(function(){})})();";
const SW_LINES = "/*fff-upd*/self.addEventListener('message',function(e){if(e.data&&(e.data==='SKIP_WAITING'||e.data.type==='SKIP_WAITING'))self.skipWaiting();});\nself.addEventListener('fetch',function(e){var u=new URL(e.request.url);if(e.request.method==='GET'&&u.origin===self.location.origin&&u.pathname.endsWith('/version.json')){e.stopImmediatePropagation();e.respondWith(fetch(e.request,{cache:'no-store'}));}});\n";

const open = '<script id="fff-upd">';
let a = html.lastIndexOf(open);
if (a < 0) {
  if (!/\bserviceWorker\b[\s\S]*?\.register\(/.test(html) && !/s\.register\('\.\/sw\.js'/.test(html)) { console.error('aplicația nu înregistrează sw.js: rulează întâi fff-kit/pwa/pwa.mjs apply'); process.exit(1); }
  const i = html.lastIndexOf('</body>');
  if (i < 0) { console.error('index.html fără </body>'); process.exit(1); }
  html = html.slice(0, i) + open + V1 + '</script>\n' + html.slice(i);
  a = html.lastIndexOf(open);
  console.log('bloc fff-upd: adăugat');
}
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
}
fs.writeFileSync(file('index.html'), html);
execFileSync('node', [fileURLToPath(new URL('../fff-kit/build.mjs', import.meta.url)), 'fixcsp', file('index.html')], {stdio: 'inherit'});
const build = createHash('sha256').update(fs.readFileSync(file('index.html'))).digest('hex').slice(0, 8);

/* sw.js: ascultătorul SKIP_WAITING (fără el, butonul „Actualizează” nu ar putea activa worker-ul nou) */
const cacheLine = /^.*\bCACHE\s*=.*$/m;
if (!sw.includes('/*fff-upd*/')) {
  if (!cacheLine.test(sw)) { console.error('sw.js necunoscut: nu găsesc linia CACHE = …'); process.exit(1); }
  sw = sw.replace(cacheLine, (m) => m + '\n' + SW_LINES.replace(/\n$/, ''));
  // worker-ul nou nu se mai activează singur la instalare: așteaptă „Actualizează” (sau închiderea filelor), ca pagina să nu amestece două versiuni
  sw = sw.replace(/\n[ \t]*await self\.skipWaiting\(\);[ \t]*(?=\n)/, '');
  console.log('sw.js: ascultător SKIP_WAITING adăugat');
}
/* cheia de cache primește hash-ul build-ului: orice republicare a paginii schimbă sw.js, deci browserul o detectează */
const forms = [
  [/(CACHE = PREFIX \+ VERSION \+ )'\.u[0-9a-f]*'/, `$1'.u${build}'`],                       // fff-pwa v1 + bară
  [/(CACHE = PREFIX \+ VERSION)(\s*;)/, `$1 + '.u${build}'$2`],                                // fff-pwa v1 fără sufix
  [/^(.*\b\w+\s*=\s*[^\n]*?)\.u[0-9a-f]*(["'])/m, `$1.u${build}$2`],                          // worker propriu: cheia de cache literală se termină în .u… („C="monstrarium-2.4.5.u1"”, „'shell-'+V+'.u1'”)
];
const hit = forms.find(([re]) => re.test(sw));
if (!hit) { console.error('sw.js necunoscut: lipsește CACHE = PREFIX + VERSION[ + .u…] sau o cheie de cache literală „….u1”'); process.exit(1); }
fs.writeFileSync(file('sw.js'), sw.replace(hit[0], hit[1]));
console.log('bară: ok · build ' + build);
