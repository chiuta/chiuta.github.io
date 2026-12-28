/* fff-hub sw · generat de tools/sync-catalog.mjs · fără cereri externe, fără importScripts.
   Atinge DOAR pagina principală a hub-ului și paginile statice (index, transparenta, confidentialitate, licente, manifest, icoane). Orice alt URL (/apps/…, depozitele, linkurile externe)
   trece neatins către rețea / către service worker-ul propriu al aplicației. */
'use strict';
var VERSION = "h703a3106";
var PREFIX = 'fff-chiuta-hub-', CACHE = PREFIX + VERSION;
var SCOPE = new URL(self.registration.scope);
var SHELL = ['./', './index.html', './transparenta.html', './confidentialitate.html', './licente.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './catalog-meta.js', './discover.js', './i18n/hub-ui.js', './i18n/hub-content.fr.js', './i18n/hub-content.it.js', './i18n/hub-content.es.js', './i18n/hub-content.pt.js', './i18n/hub-content.de.js', './i18n/hub-content.hu.js'].concat(["./fonts/364e35749cb6.woff2","./fonts/4df48909a11f.woff2","./fonts/5f904ab66112.woff2","./fonts/a1a88d4def5b.woff2","./fonts/ab4f1b2298f5.woff2","./fonts/c692485ed72b.woff2","./fonts/ca5d4ca6ed0f.woff2","./fonts/f350845aec7e.woff2"]);
var OWN = SHELL.map(function (u) { return new URL(u, SCOPE).pathname; });
OWN.push(new URL('./index.html', SCOPE).pathname);

self.addEventListener('install', function (e) {
  e.waitUntil((async function () {
    var c = await caches.open(CACHE);
    var r = await fetch('./index.html', {cache: 'reload'});
    if (!r.ok) throw new Error('index.html ' + r.status);
    await c.put('./index.html', r.clone());
    await c.put('./', r);
    await Promise.all(SHELL.slice(2).map(function (u) { return c.add(new Request(u, {cache: 'reload'})).catch(function () {}); }));
    // fără skipWaiting aici: o versiune nouă așteaptă până apasă utilizatorul „Actualizează” (sau se închid filele)
  })());
});

self.addEventListener('message', function (e) { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    var keys = await caches.keys();
    await Promise.all(keys.filter(function (k) { return k.indexOf(PREFIX) === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    await self.clients.claim();
  })());
});

// Doar pagina hub-ului: cache-first cu revalidare în fundal. Restul cererilor: nicio interceptare.
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || r.headers.has('range')) return;
  var u = new URL(r.url);
  if (u.origin !== self.location.origin || OWN.indexOf(u.pathname) < 0) return;
  var nav = r.mode === 'navigate';
  var pg = ['./transparenta.html', './confidentialitate.html', './licente.html'].filter(function (x) { return u.pathname === new URL(x, SCOPE).pathname; })[0] || './index.html';
  var pageUrl = new URL(pg, SCOPE).href;
  var key = nav ? new Request(pageUrl) : r;
  function update() {
    return fetch(nav ? pageUrl : r, {cache: 'no-cache'}).then(function (res) {
      if (res && res.status === 200 && res.type === 'basic' && !res.redirected) {
        var cp = res.clone();
        return caches.open(CACHE).then(async function (c) {
          // o pagină schimbată nu intră în cache-ul versiunii vechi: întâi se cere service worker-ul nou, care își face cache-ul lui
          var old = nav && pg === './index.html' ? await c.match(key) : null;
          if (old && (await old.text()) !== (await cp.clone().text())) {
            await self.registration.update().catch(function () {});
            if (self.registration.installing || self.registration.waiting) return res;
          }
          await c.put(key, cp);
          return res;
        });
      }
      return res;
    });
  }
  e.respondWith(caches.open(CACHE).then(function (c) { return c.match(key); }).then(function (hit) {
    if (hit) { e.waitUntil(update().catch(function () {})); return hit; }
    return update().catch(function () { return Response.error(); });
  }));
});
