/* fff-kit · core · v1.2.0 — fără rețea, fără dependențe. Definește window.FFF. */
(function () {
  'use strict';
  /* anti-clickjacking: GitHub Pages nu trimite X-Frame-Options; dacă pagina e încadrată de o origine străină (sau într-un iframe sandbox),
     conținutul aplicației e ascuns și apare doar un mesaj minimal tradus cu un link către pagină într-o fereastră nouă. */
  function frameGuard() {
    var M = {
      ro: ['Această pagină nu poate fi încadrată în alt site.', 'Deschide-o într-o fereastră nouă'],
      en: ['This page cannot be embedded in another site.', 'Open it in a new window'],
      fr: ['Cette page ne peut pas être intégrée dans un autre site.', 'Ouvrez-la dans une nouvelle fenêtre'],
      it: ['Questa pagina non può essere incorporata in un altro sito.', 'Aprila in una nuova finestra'],
      es: ['Esta página no se puede incrustar en otro sitio.', 'Ábrela en una ventana nueva'],
      pt: ['Esta página não pode ser incorporada noutro site.', 'Abra-a numa nova janela'],
      hu: ['Ez az oldal nem ágyazható be másik webhelyre.', 'Nyisd meg új ablakban'],
      de: ['Diese Seite kann nicht in eine andere Website eingebettet werden.', 'In einem neuen Fenster öffnen']
    };
    var d = document, de = d.documentElement;
    var l = (de.getAttribute('lang') || '').slice(0, 2).toLowerCase();
    if (!M[l]) l = ((navigator.languages && navigator.languages[0]) || navigator.language || '').slice(0, 2).toLowerCase();
    var m = M[l] || M.en, box = null;
    function hideKids(b) {
      for (var i = 0; i < b.children.length; i++) if (b.children[i] !== box) b.children[i].style.setProperty('display', 'none', 'important');
    }
    function build() {
      var b = d.body;
      if (!b || box) return;
      box = d.createElement('div');
      box.setAttribute('data-fff-frameguard', '');
      box.setAttribute('role', 'alert');
      box.style.cssText = 'display:block;box-sizing:border-box;margin:0;padding:24px 16px;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1b1b1f;background:#fff;text-align:center';
      var p = d.createElement('p'); p.textContent = m[0]; p.style.cssText = 'margin:0 0 12px';
      var a = d.createElement('a');
      a.href = window.self.location.href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = m[1];
      a.style.cssText = 'color:#0b57d0;text-decoration:underline;font-weight:600';
      box.appendChild(p); box.appendChild(a);
      hideKids(b);
      b.appendChild(box);
      b.style.setProperty('display', 'block', 'important');
      de.style.display = '';
      if (window.MutationObserver) new MutationObserver(function () { hideKids(b); if (box.parentNode !== b) b.appendChild(box); }).observe(b, {childList: true});
    }
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', build); else build();
  }
  try {
    if (window.top !== window.self) {
      /* 1.8.3: se verifică FIECARE strămoș, nu doar `top`: un cadru străin aflat între două pagini de aceeași origine
         (top de aceeași origine → cadru străin → aplicație) rămânea nevăzut. */
      var __cross = false, __w = window, __n = 0;
      try { while (__w !== __w.parent && __n++ < 64) { __w = __w.parent; void __w.location.href; } } catch (e) { __cross = true; }
      if (__cross) {
        document.documentElement.style.display = 'none';   // ascuns până când mesajul e gata (nimic din aplicație nu rămâne vizibil)
        try { window.top.location = window.self.location.href; } catch (e2) {}
        try { frameGuard(); } catch (e4) {}
      }
    }
  } catch (e3) {}
  /* ---------- stocare indisponibilă → stocare în memorie (1.8.1) ----------
   * Cu „blochează toate cookie-urile / datele site-urilor”, într-un WebView fără DOM storage sau într-un iframe fără allow-same-origin,
   * `window.localStorage` aruncă SecurityError (sau lipsește), iar o aplicație care îl folosește direct se oprea la pornire (pagină goală).
   * Punem în loc o stocare doar în memorie (dispare la închiderea paginii), cu aceeași interfață — inclusiv `localStorage.cheie = valoare`,
   * `in`, `delete`, `Object.keys` când există Proxy. Nu atinge o stocare care funcționează. `FFF.storageVolatile` devine true.
   * Pentru `localStorage`, modulele kitului (FFF.store, observatorul de chei, copia de siguranță) lucrează pe aceeași memorie: vezi `memShim` mai jos. */
  var memShim = null;
  (function () {
    ['localStorage', 'sessionStorage'].forEach(function (name) {
      var bad = false;
      try { var s0 = window[name]; if (!s0 || typeof s0.getItem !== 'function') bad = true; else s0.getItem('fff.__probe'); } catch (e) { bad = true; }
      if (!bad) return;
      var has = Object.prototype.hasOwnProperty, data = {};
      var api = {
        getItem: function (k) { k = String(k); return has.call(data, k) ? data[k] : null; },
        setItem: function (k, v) { data[String(k)] = String(v); },
        removeItem: function (k) { delete data[String(k)]; },
        clear: function () { data = {}; },
        key: function (i) { var ks = Object.keys(data); i = +i; return i >= 0 && i < ks.length ? ks[i] : null; }
      };
      try { Object.defineProperty(api, 'length', {configurable: true, get: function () { return Object.keys(data).length; }}); } catch (e1) { /* ignorat */ }
      var store = api;
      if (typeof Proxy === 'function') {
        try {
          store = new Proxy(api, {
            get: function (t, p) {
              if (p in t) return t[p];
              return typeof p === 'string' && has.call(data, p) ? data[p] : undefined;
            },
            set: function (t, p, v) { if (typeof p === 'string') data[p] = String(v); return true; },
            has: function (t, p) { return p in t || (typeof p === 'string' && has.call(data, p)); },
            deleteProperty: function (t, p) { if (typeof p === 'string') delete data[p]; return true; },
            ownKeys: function () { return Object.keys(data); },
            getOwnPropertyDescriptor: function (t, p) { return typeof p === 'string' && has.call(data, p) ? {value: data[p], writable: true, enumerable: true, configurable: true} : undefined; }
          });
        } catch (e2) { store = api; }
      }
      try { Object.defineProperty(window, name, {configurable: true, enumerable: true, get: function () { return store; }}); }
      catch (e3) { try { window[name] = store; } catch (e4) { /* ignorat */ } }
      (window.FFF = window.FFF || {}).storageVolatile = true;
      if (name === 'localStorage') memShim = {api: api};
      try { if (window.console && console.warn) console.warn('[fff] ' + name + ' indisponibil în acest browser: modificările se păstrează doar până la închiderea paginii'); } catch (e5) { /* ignorat */ }
    });
  })();
  var KIT_VERSION = '1.8.5';
  var F = (window.FFF = window.FFF || {});
  if (F.core && F.core.version) return; // idempotent la dublă încărcare
  var SUP = ['ro', 'en', 'fr', 'it', 'es', 'pt', 'hu', 'de'];
  var doc = document;

  /* ---------- clipboard sigur: refuzul de permisiune nu mai produce o excepție neprinsă ----------
   * navigator.clipboard.writeText respinge cu NotAllowedError când pagina nu are focus sau permisiunea e refuzată.
   * Încercăm întâi API-ul, apoi execCommand('copy'); dacă nici acesta nu merge, respingerea rămâne (apelantul o poate prinde),
   * dar dacă nimeni n-o prinde, o marcăm ca tratată, ca pagina să rămână stabilă. */
  try {
    var cb = navigator.clipboard;
    if (cb && typeof cb.writeText === 'function' && !cb.__fffSafe) {
      var rawWrite = cb.writeText.bind(cb);
      var legacyCopy = function (t) {
        var ta = doc.createElement('textarea');
        ta.value = String(t); ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        (doc.body || doc.documentElement).appendChild(ta); ta.select();
        var ok = false; try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
        ta.remove(); return ok;
      };
      cb.writeText = function (t) {
        var p; try { p = rawWrite(t); } catch (e) { p = Promise.reject(e); }
        return p.catch(function (err) { if (legacyCopy(t)) return; throw err; });
      };
      try { Object.defineProperty(cb, '__fffSafe', {value: true}); } catch (e) { cb.__fffSafe = true; }
    }
  } catch (e5) {}
  window.addEventListener('unhandledrejection', function (ev) {
    var r = ev && ev.reason;
    if (r && (r.name === 'NotAllowedError' || r.name === 'SecurityError') && /clipboard|permission/i.test(String(r.message || ''))) ev.preventDefault();
  });

  /* ---------- meta / app ---------- */
  function meta(name) {
    var m = doc.querySelector('meta[name="' + name + '"]');
    return m ? (m.getAttribute('content') || '') : '';
  }
  function guessSlug() {
    var p = (location.pathname || '').split('/').filter(Boolean);
    var s = p.length ? p[p.length - 1] : '';
    if (/\.html?$/i.test(s)) s = p.length > 1 ? p[p.length - 2] : '';
    s = s.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
    return s || 'app';
  }
  var SLUG = (meta('fff-app') || '').trim() || guessSlug();
  var DISABLED = (meta('fff-disable') || '').trim() || '';
  function computeApp() {
    return {slug: SLUG, name: doc.title || SLUG, version: meta('application-version'), updated: meta('last-updated')};
  }
  var appCache = null;
  Object.defineProperty(F, 'app', {
    enumerable: true, configurable: true,
    get: function () {
      if (doc.readyState === 'loading') return computeApp();
      return appCache || (appCache = computeApp());
    }
  });

  /* ---------- bus ---------- */
  var L = {};
  var bus = {
    on: function (ev, fn) { (L[ev] = L[ev] || []).push(fn); return function () { bus.off(ev, fn); }; },
    off: function (ev, fn) { if (L[ev]) L[ev] = L[ev].filter(function (f) { return f !== fn; }); },
    once: function (ev, fn) { var off = bus.on(ev, function (d) { off(); fn(d); }); return off; },
    emit: function (ev, data) {
      (L[ev] || []).slice().forEach(function (f) { try { f(data); } catch (e) { if (window.console) console.error('[fff] bus', ev, e); } });
    }
  };
  F.bus = bus;

  /* ---------- i18n ---------- */
  var I18N = (F._i18n = F._i18n || {});
  var i18nLoaded = false;
  function mergeLang(mod, obj) {
    var d = (I18N[mod] = I18N[mod] || {});
    for (var l in obj) if (Object.prototype.hasOwnProperty.call(obj, l)) {
      d[l] = Object.assign(d[l] || {}, obj[l]);
    }
  }
  function loadI18nJson() {
    var el = doc.getElementById('fff-i18n');
    if (!el) return;
    i18nLoaded = true;
    try {
      var j = JSON.parse(el.textContent || '{}');
      for (var m in j) if (Object.prototype.hasOwnProperty.call(j, m)) mergeLang(m, j[m]);
    } catch (e) { if (window.console) console.error('[fff] i18n', e); }
  }
  F.registerI18n = function (mod, obj) { mergeLang(mod, obj || {}); };
  function lsGetRaw(k) { try { return LS ? origGet.call(LS, k) : null; } catch (e) { return null; } }

  var LS = null;
  try { LS = window.localStorage; } catch (e) { LS = null; }
  var P = window.Storage ? window.Storage.prototype : null;
  if (memShim) P = memShim.api;   // stocare în memorie: observatorul și freeze() lucrează pe metodele ei, nu pe cele ale Storage.prototype (care nu se aplică pe ea)
  var origGet = P && P.getItem, origSet = P && P.setItem, origRem = P && P.removeItem, origClr = P && P.clear;

  F.lang = function () {
    var l = (doc.documentElement.getAttribute('lang') || '').slice(0, 2).toLowerCase();
    if (SUP.indexOf(l) >= 0) return l;
    var ks = ['lang', 'language', 'locale'];
    for (var i = 0; i < ks.length; i++) {
      var v = lsGetRaw(ks[i]);
      if (v) { v = String(v).replace(/^"|"$/g, '').slice(0, 2).toLowerCase(); if (SUP.indexOf(v) >= 0) return v; }
    }
    var n = ((navigator.languages && navigator.languages[0]) || navigator.language || '').slice(0, 2).toLowerCase();
    return SUP.indexOf(n) >= 0 ? n : 'en';
  };
  var langObs = null, langFns = [];
  F.onLang = function (fn) {
    langFns.push(fn);
    if (!langObs && window.MutationObserver) {
      var last = F.lang();
      langObs = new MutationObserver(function () {
        var now = F.lang();
        if (now === last) return;
        last = now;
        langFns.slice().forEach(function (f) { try { f(now); } catch (e) { if (window.console) console.error(e); } });
        bus.emit('lang', now);
      });
      langObs.observe(doc.documentElement, {attributes: true, attributeFilter: ['lang']});
    }
    return function () { langFns = langFns.filter(function (f) { return f !== fn; }); };
  };
  F.t = function (mod, key, vars) {
    if (!i18nLoaded) loadI18nJson();
    var d = I18N[mod] || {};
    var s = (d[F.lang()] || {})[key];
    if (s == null) s = (d.en || {})[key];
    if (s == null) s = (d.ro || {})[key];
    if (s == null) s = key;
    if (vars) for (var k in vars) if (Object.prototype.hasOwnProperty.call(vars, k)) s = String(s).split('{' + k + '}').join(String(vars[k]));
    return s;
  };

  /* ---------- observator de stocare ---------- */
  var INDEX_KEY = 'fff.' + SLUG + '.__keys';
  var PFX = 'fff.' + SLUG + '.';
  var idx = null; // Set de chei ale aplicației (fără prefix fff.)
  function loadIdx() {
    if (idx) return idx;
    idx = new Set();
    try {
      var raw = origGet && LS ? origGet.call(LS, INDEX_KEY) : null;
      if (raw) JSON.parse(raw).forEach(function (k) { if (typeof k === 'string') idx.add(k); });
    } catch (e) { /* index corupt: se reface */ }
    return idx;
  }
  function saveIdx() {
    try { if (LS && origSet) origSet.call(LS, INDEX_KEY, JSON.stringify(Array.from(idx).sort())); } catch (e) { /* plin: ignorat */ }
  }
  /* momentul ultimei scrieri pe cheie (folosit de FFF.sync): {cheie: ms}, în fff.<slug>.__mt (exclus din chei/export, ca __keys), scris cu amânare */
  var MT_KEY = 'fff.' + SLUG + '.__mt', mt = null, mtTimer = 0;
  function loadMt() {
    if (mt) return mt;
    mt = Object.create(null);
    try {
      var raw = origGet && LS ? origGet.call(LS, MT_KEY) : null;
      if (raw) { var o = JSON.parse(raw); Object.keys(o).forEach(function (k) { if (typeof o[k] === 'number') mt[k] = o[k]; }); }
    } catch (e) { /* corupt: se reface */ }
    return mt;
  }
  function touch(k) {
    k = String(k);
    if (k.indexOf('fff.') === 0) return;
    loadMt()[k] = Date.now();
    if (mtTimer) return;
    mtTimer = setTimeout(function () {
      mtTimer = 0;
      try { if (LS && origSet) origSet.call(LS, MT_KEY, JSON.stringify(mt)); } catch (e) { /* plin: ignorat */ }
    }, 400);
  }
  F.mtime = function (k) { return loadMt()[String(k)] || 0; };
  F.mtimeClear = function () { mt = Object.create(null); clearTimeout(mtTimer); mtTimer = 0; try { if (LS && origRem) origRem.call(LS, MT_KEY); } catch (e) { /* ignorat */ } };
  /* chei ale ALTEI aplicații de pe aceeași origine, declarate în fff-info `foreignKeys` („prefix*” = prefix): nu intră în index, export sau ștergere */
  var foreignList = null;
  function isForeign(k) {
    if (!foreignList) {
      var el = doc.getElementById('fff-info');
      if (!el) return false;   // încă neparsat: se reîncearcă
      try { foreignList = [].concat(JSON.parse(el.textContent || '{}').foreignKeys || []); } catch (e) { foreignList = []; }
    }
    return foreignList.some(function (p) { p = String(p); return p.charAt(p.length - 1) === '*' ? k.indexOf(p.slice(0, -1)) === 0 : k === p; });
  }
  /* momentul unei scrieri contează la sincronizare doar după prima acțiune a omului (altfel valorile implicite de la pornire par „mai noi”) */
  var acted = false;
  ['pointerdown', 'keydown'].forEach(function (t) { doc.addEventListener(t, function () { acted = true; }, true); });
  function userActed() { return acted || !!(navigator.userActivation && navigator.userActivation.hasBeenActive); }
  function track(k) {
    k = String(k);
    if (k.indexOf('fff.') === 0 || isForeign(k)) return;
    var s = loadIdx();
    if (!s.has(k)) { s.add(k); saveIdx(); }
  }
  function untrack(k) {
    k = String(k);
    var s = loadIdx();
    if (s.delete(k)) saveIdx();
  }
  var observing = false;
  if (!DISABLED && LS && P && origGet && origSet && origRem && origClr) {
    try {
      P.getItem = function getItem(k) {
        var v = origGet.apply(this, arguments);
        if (v !== null && this === LS) { try { track(k); } catch (e) { /* nu strica aplicația */ } }
        return v;
      };
      P.setItem = function setItem(k, v) {
        var old = null;
        if (this === LS) { try { old = origGet.call(this, k); } catch (e) { /* idem */ } }
        var r = origSet.apply(this, arguments);
        if (this === LS) { try { track(k); if (old !== String(v) && userActed()) touch(k); } catch (e) { /* idem */ } }
        return r;
      };
      P.removeItem = function removeItem(k) {
        var r = origRem.apply(this, arguments);
        if (this === LS) { try { untrack(k); } catch (e) { /* idem */ } }
        return r;
      };
      P.clear = function clear() {
        var r = origClr.apply(this, arguments);
        if (this === LS) { idx = new Set(); }
        return r;
      };
      observing = true;
    } catch (e) { observing = false; }
  }

  /* ---------- FFF.store ---------- */
  var mem = Object.create(null), frozen = false;   // fără prototip: chei ca __proto__/constructor/toString sunt chei obișnuite
  function lsOk() { return !!(LS && origGet); }
  var store = {
    get: function (k, d) {
      if (lsOk()) {
        try { var v = origGet.call(LS, PFX + k); if (v == null) return d; return JSON.parse(v); } catch (e) { /* cade în memorie */ }
      }
      return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
    },
    set: function (k, v) {
      if (frozen) return false;
      if (lsOk()) {
        try { origSet.call(LS, PFX + k, JSON.stringify(v)); delete mem[k]; return true; } catch (e) { /* memorie */ }
      }
      mem[k] = v; return false;
    },
    remove: function (k) {
      if (frozen) return;
      if (lsOk()) { try { origRem.call(LS, PFX + k); } catch (e) { /* ignorat */ } }
      delete mem[k];
    },
    keys: function () {
      var out = [];
      try {
        if (LS) for (var i = 0; i < LS.length; i++) {
          var n = LS.key(i);
          if (n && n.indexOf(PFX) === 0 && n !== INDEX_KEY && n !== MT_KEY) out.push(n.slice(PFX.length));
        }
      } catch (e) { /* ignorat */ }
      Object.keys(mem).forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); });
      return out.sort();
    },
    /** Cheile (nume complete din localStorage) care aparțin aplicației: indexate + ale kitului (fff.<slug>.*). */
    indexKeys: function () {
      var out = new Set();
      var present = Object.create(null);
      try { if (LS) for (var i = 0; i < LS.length; i++) present[LS.key(i)] = 1; } catch (e) { /* ignorat */ }
      loadIdx().forEach(function (k) { if (present[k] && !isForeign(k)) out.add(k); });
      Object.keys(present).forEach(function (n) { if (n.indexOf(PFX) === 0 && n !== INDEX_KEY && n !== MT_KEY) out.add(n); });
      return Array.from(out).sort();
    },
    /** Citire/scriere brută pentru modulele kitului (ocolește observatorul). */
    raw: {
      get: function (k) { return lsOk() ? origGet.call(LS, k) : null; },
      set: function (k, v) { if (frozen) return; if (!lsOk()) throw new Error('no-storage'); origSet.call(LS, k, v); },
      remove: function (k) { if (!frozen && lsOk()) origRem.call(LS, k); }
    },
    prefix: PFX,
    indexKey: INDEX_KEY,
    mtKey: MT_KEY,
    /** Blochează orice scriere în stocare până la reîncărcare (restaurare/ștergere): handlerele pagehide/beforeunload ale aplicației
     *  nu mai pot suprascrie datele tocmai scrise. Înlocuiește Storage.prototype.setItem/removeItem/clear cu no-op, oprește put/add/delete/clear
     *  din IndexedDB și blochează scrierile FFF.store. NU poate opri atribuirea directă localStorage.cheie = valoare. Ireversibil (până la reload). */
    freeze: function () {
      if (frozen) return;
      frozen = true;
      var noop = function () {};
      if (P) ['setItem', 'removeItem', 'clear'].forEach(function (n) {
        try { Object.defineProperty(P, n, {value: noop, writable: true, configurable: true}); } catch (e) { try { P[n] = noop; } catch (e2) { /* ignorat */ } }
      });
      try {
        var OS = window.IDBObjectStore && window.IDBObjectStore.prototype;
        if (OS) {
          var fake = function () {
            return {readyState: 'pending', result: undefined, error: null, onsuccess: null, onerror: null,
              addEventListener: noop, removeEventListener: noop, dispatchEvent: function () { return false; }};
          };
          ['put', 'add', 'delete', 'clear'].forEach(function (n) { try { Object.defineProperty(OS, n, {value: fake, writable: true, configurable: true}); } catch (e) { /* ignorat */ } });
        }
      } catch (e3) { /* ignorat */ }
    },
    frozen: function () { return frozen; },
    forget: function (k) { if (observing) untrack(k); },
    remember: function (k) { if (observing) track(k); },
    available: function () { return lsOk() && !memShim; },   // „disponibilă” = durabilă: pe stocarea în memorie întoarce false (vezi FFF.storageVolatile)
    observing: function () { return observing; }
  };
  F.store = store;

  /* ---------- sha256 ---------- */
  var K256 = null, H256 = null;
  function frac(x) { return Math.floor((x - Math.floor(x)) * 4294967296) >>> 0; }
  function initConsts() {
    K256 = []; H256 = [];
    for (var n = 2, c = 0; c < 64; n++) {
      var p = true;
      for (var d = 2; d * d <= n; d++) if (n % d === 0) { p = false; break; }
      if (p) { if (c < 8) H256.push(frac(Math.sqrt(n))); K256.push(frac(Math.cbrt(n))); c++; }
    }
  }
  function sha256js(bytes) {
    if (!K256) initConsts();
    var l = bytes.length, bl = l * 8;
    var padded = new Uint8Array(((l + 9 + 63) >> 6) << 6);
    padded.set(bytes); padded[l] = 0x80;
    var dv = new DataView(padded.buffer);
    dv.setUint32(padded.length - 8, Math.floor(bl / 4294967296)); dv.setUint32(padded.length - 4, bl >>> 0);
    var h = H256.slice(), w = new Uint32Array(64);
    function rr(x, n) { return (x >>> n) | (x << (32 - n)); }
    for (var o = 0; o < padded.length; o += 64) {
      for (var i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (i = 16; i < 64; i++) {
        var s0 = rr(w[i - 15], 7) ^ rr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        var s1 = rr(w[i - 2], 17) ^ rr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      var a = h[0], b = h[1], c = h[2], d2 = h[3], e = h[4], f = h[5], g = h[6], hh = h[7];
      for (i = 0; i < 64; i++) {
        var S1 = rr(e, 6) ^ rr(e, 11) ^ rr(e, 25), ch = (e & f) ^ (~e & g);
        var t1 = (hh + S1 + ch + K256[i] + w[i]) | 0;
        var S0 = rr(a, 2) ^ rr(a, 13) ^ rr(a, 22), mj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + mj) | 0;
        hh = g; g = f; f = e; e = (d2 + t1) | 0; d2 = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      h[0] = (h[0] + a) | 0; h[1] = (h[1] + b) | 0; h[2] = (h[2] + c) | 0; h[3] = (h[3] + d2) | 0;
      h[4] = (h[4] + e) | 0; h[5] = (h[5] + f) | 0; h[6] = (h[6] + g) | 0; h[7] = (h[7] + hh) | 0;
    }
    return h.map(function (v) { return ('00000000' + (v >>> 0).toString(16)).slice(-8); }).join('');
  }
  function toBytes(x) {
    if (typeof x === 'string') return Promise.resolve(new TextEncoder().encode(x));
    if (x instanceof Uint8Array) return Promise.resolve(x);
    if (x instanceof ArrayBuffer) return Promise.resolve(new Uint8Array(x));
    if (ArrayBuffer.isView(x)) return Promise.resolve(new Uint8Array(x.buffer, x.byteOffset, x.byteLength));
    if (x && typeof x.arrayBuffer === 'function') return x.arrayBuffer().then(function (b) { return new Uint8Array(b); });
    return Promise.reject(new TypeError('sha256: tip neacceptat'));
  }
  F.sha256 = function (x) {
    return toBytes(x).then(function (b) {
      var sub = window.crypto && window.crypto.subtle;
      if (sub) {
        return sub.digest('SHA-256', b).then(function (h) {
          return Array.prototype.map.call(new Uint8Array(h), function (v) { return ('0' + v.toString(16)).slice(-2); }).join('');
        });
      }
      return sha256js(b);
    });
  };

  /* ---------- download / pickFile ---------- */
  F.download = function (name, data, mime) {
    var blob = data instanceof Blob ? data : new Blob([data], {type: mime || 'application/octet-stream'});
    var url = URL.createObjectURL(blob);
    var a = doc.createElement('a');
    a.href = url; a.download = name; a.hidden = true;
    (doc.body || doc.documentElement).appendChild(a);
    a.click();
    setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 4000);
    return blob.size;
  };
  /** Rezolvă cu File sau null dacă utilizatorul anulează. */
  F.pickFile = function (accept) {
    return new Promise(function (res) {
      var i = doc.createElement('input');
      i.type = 'file'; i.hidden = true;
      if (accept) i.accept = accept;
      var done = false;
      function fin(v) { if (done) return; done = true; i.remove(); res(v); }
      i.addEventListener('change', function () { fin(i.files && i.files[0] ? i.files[0] : null); });
      i.addEventListener('cancel', function () { fin(null); });
      (doc.body || doc.documentElement).appendChild(i);
      i.click();
    });
  };

  /* ---------- «Buy Me a Coffee» discret (kit 1.8.2) ----------
   * Butonul de susținere (#tf-donate, pus de fiecare aplicație) nu mai stă pe ecran tot timpul: apare abia după câteva minute de utilizare ACTIVĂ
   * (pagina vizibilă și o acțiune a utilizatorului în ultimele 30 s), într-un colț liber (nu acoperă alte elemente fixe, butoane, câmpuri sau text),
   * rămâne ~20 s (cât timp e deasupra lui mouse-ul sau focusul nu dispare), mai revine după alte câteva minute de utilizare (cel mult de 3 ori pe vizită,
   * cel mult o dată la 6 ore) și, după un clic pe el dispare până a doua zi (ora locală), apoi reapare după alte câteva minute de utilizare. Nu se arată în ferestre modale, cât scrii într-un câmp, în kiosk/încorporat.
   * Starea se ține în FFF.store (cheia «donate»: ultima afișare și amânarea). <meta name="fff-donate" content="off"> păstrează comportamentul vechi (mereu vizibil);
   * content="<secunde>" schimbă pragul (implicit 180). ?donate=1 îl arată imediat (previzualizare). API: FFF.donate.{show, hide, state}. */
  (function () {
    var de = doc.documentElement, Q = location.search || '', SHOW_S = 180, VIS_S = 20, AGAIN_S = 600, MAX = 3, GAP = 6 * 3600e3;
    var acc = 0, last = Date.now(), shown = 0, nextAt = SHOW_S, hideT = 0, hov = false, busy = 0, active = false, tick = 0, el = null, off = false;
    function nextDay() { var d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime(); }      // începutul zilei următoare (ora locală)
    function sget() { try { return F.store && F.store.get ? (F.store.get('donate', null) || {}) : {}; } catch (e) { return {}; } }
    function sset(o) { try { if (F.store && F.store.set) F.store.set('donate', o); } catch (e) { /* ignorat */ } }
    de.classList.add('fff-donate');                         // ascuns din prima desenare; fără JS rămâne vizibil ca înainte
    if (/[?&](kiosk|embed|nodonate)=(1|true)\b/.test(Q)) { var nop = function () { return false; }; F.donate = {show: nop, hide: nop, state: function () { return {active: false, visible: false}; }, _tick: nop, _set: nop}; return; }
    function metaV() { return (meta('fff-donate') || '').trim().toLowerCase(); }
    function node() { return el && el.isConnected !== false && doc.contains(el) ? el : (el = doc.getElementById('tf-donate')); }
    function blocked() {
      try {
        if (doc.querySelector('dialog[open], [aria-modal="true"]:not([hidden]), .fff-a11y-panel')) return true;
        var a = doc.activeElement, t = a && a.tagName;
        return !!(a && (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT' || a.isContentEditable));
      } catch (e) { return false; }
    }
    function occupied(h) {
      if (!h || h === doc.body || h === de) return false;
      if (h.closest && h.closest('#tf-donate')) return false;
      if (h.closest && h.closest('a,button,input,select,textarea,summary,label,canvas,video,iframe,img,svg,[role=button],[role=link],[role=tab],[tabindex]')) return true;
      for (var n = h.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && /\S/.test(n.nodeValue)) return true;
      return false;
    }
    function hits(r, vw, vh) {
      // grilă deasă (pas ~10 px) pe dreptunghiul mărit cu 6 px: un rând de text sau un buton mic nu trebuie să scape printre puncte
      var pad = 6, x0 = Math.max(0, r.left - pad), x1 = Math.min(vw - 1, r.right + pad), y0 = Math.max(0, r.top - pad), y1 = Math.min(vh - 1, r.bottom + pad);
      if (r.left < 0 || r.top < 0 || r.right > vw || r.bottom > vh) return true;
      var nx = Math.max(2, Math.ceil((x1 - x0) / 10)), ny = Math.max(2, Math.ceil((y1 - y0) / 10)), i, j;
      for (j = 0; j <= ny; j++) for (i = 0; i <= nx; i++) {
        if (occupied(doc.elementFromPoint(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny))) return true;
      }
      return false;
    }
    function obstacles(self, vw, vh) {
      var out = [], all = doc.body ? doc.body.getElementsByTagName('*') : [], n = Math.min(all.length, 6000), i;
      for (i = 0; i < n; i++) {
        var e = all[i];
        if (e === self || (self && self.contains(e)) || e.offsetParent !== null) {
          if (!(e !== self && /^(HEADER|NAV|ASIDE|FOOTER)$/.test(e.tagName) && e.offsetParent !== null)) continue;
        }
        var cs = getComputedStyle(e);
        if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
        if (cs.visibility === 'hidden' || cs.display === 'none' || cs.pointerEvents === 'none' || parseFloat(cs.opacity) < 0.05 || parseInt(cs.zIndex, 10) < 0) continue;
        var r = e.getBoundingClientRect();
        if (r.width < 2 || r.height < 2 || r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) continue;
        if (r.width >= vw * 0.9 && r.height >= vh * 0.9) continue;     // pânză/strat de fundal, nu un obstacol
        out.push(r);
      }
      return out;
    }
    function place(e) {
      var vw = doc.documentElement.clientWidth || innerWidth, vh = innerHeight, cls = ['tf-br', 'tf-bl', 'tf-tr', 'tf-tl'], k, c, m = 6, keep = e.className, keepB = e.style.bottom, keepT = e.style.top;
      var obs = obstacles(e, vw, vh), prefer = (/\btf-(br|bl|tr|tl)\b/.exec(keep) || [0, 'br'])[1], order = [prefer].concat(['br', 'bl', 'tr', 'tl'].filter(function (x) { return x !== prefer; }));
      e.classList.add('tf-fx');
      for (c = 0; c < order.length; c++) {
        cls.forEach(function (x) { e.classList.remove(x); }); e.classList.add('tf-' + order[c]);
        var bottomSide = order[c].charAt(0) === 'b';
        for (k = 0; k < 4; k++) {
          var off2 = k * 52;
          if (bottomSide) { e.style.top = ''; e.style.bottom = off2 ? 'calc(' + (12 + off2) + 'px + env(safe-area-inset-bottom,0px))' : ''; }
          else { e.style.bottom = ''; e.style.top = off2 ? (12 + off2) + 'px' : ''; }
          var r = e.getBoundingClientRect(), bad = r.width < 2 || r.left < 0 || r.right > vw || r.top < 0 || r.bottom > vh;
          for (var j = 0; !bad && j < obs.length; j++) { var o = obs[j]; if (r.left < o.right + m && r.right > o.left - m && r.top < o.bottom + m && r.bottom > o.top - m) bad = true; }
          if (!bad && !hits(r, vw, vh)) return true;
        }
      }
      e.className = keep; e.style.bottom = keepB; e.style.top = keepT;
      return false;
    }
    function hide() { clearTimeout(hideT); var e = node(); if (e) e.classList.remove('tf-on'); }
    function arm() { clearTimeout(hideT); hideT = setTimeout(function () { if (hov) return arm(); hide(); }, (hov ? 6 : VIS_S) * 1000); }
    function reveal(force) {
      var e = node(); if (!e) return false;
      if (!force && blocked()) return false;
      var inflow = getComputedStyle(e).position !== 'fixed' && !e.classList.contains('tf-fx');
      if (!inflow && !place(e)) return false;
      e.classList.add('tf-on'); shown++; sset({l: Date.now(), x: sget().x || 0});
      if (!inflow) arm();
      return true;
    }
    function bind(e) {
      if (e.__fffD) return; e.__fffD = 1;
      e.addEventListener('mouseenter', function () { hov = true; });
      e.addEventListener('mouseleave', function () { hov = false; });
      e.addEventListener('focusin', function () { hov = true; });
      e.addEventListener('focusout', function () { hov = false; });
      e.addEventListener('click', function (ev) { var a = ev.target && ev.target.closest ? ev.target.closest('a') : null; if (a) { sset({l: Date.now(), x: nextDay()}); hide(); } });
    }
    function step() {
      var e = node(); if (!e) return;
      bind(e);
      if (de.classList.contains('fff-donate') === false) return;
      if (doc.hidden || Date.now() - last > 30000) return;
      acc++;
      if (acc >= nextAt && !e.classList.contains('tf-on')) {
        var st = sget();
        if ((st.x && st.x > Date.now()) || (st.l && Date.now() - st.l < GAP && !(st.x && st.x <= Date.now())) || shown >= MAX) { if (shown >= MAX || (st.x && st.x > Date.now())) { clearInterval(tick); tick = 0; } else nextAt = acc + 600; return; }
        if (reveal(false)) nextAt = acc + AGAIN_S; else nextAt = acc + 12;     // blocat/fără loc liber: se reîncearcă curând
      }
    }
    function start() {
      var v = metaV();
      if (v === 'off' || v === '0' || v === 'false') { off = true; de.classList.remove('fff-donate'); return; }
      if (/^\d+$/.test(v)) { SHOW_S = Math.max(5, +v); nextAt = SHOW_S; }
      if (/[?&]donate=1\b/.test(Q)) { SHOW_S = nextAt = 2; }
      var mark = function () { last = Date.now(); };
      ['pointerdown', 'keydown', 'scroll', 'wheel', 'touchstart', 'mousemove'].forEach(function (ev) { doc.addEventListener(ev, mark, {passive: true, capture: true}); });
      window.addEventListener('resize', function () { var e = node(); if (e && e.classList.contains('tf-on') && getComputedStyle(e).position === 'fixed' && !place(e)) hide(); });
      tick = setInterval(step, 1000);
    }
    F.donate = {
      show: function () { return reveal(true); }, hide: hide,
      state: function () { return {active: !off, seconds: acc, next: nextAt, shown: shown, visible: !!(node() && node().classList.contains('tf-on')), store: sget()}; },
      _tick: step, _set: function (o) { if (o && o.acc != null) acc = o.acc; if (o && o.last != null) last = o.last; if (o && o.next != null) nextAt = o.next; }
    };
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start, {once: true}); else start();
  })();

  /* ---------- instalare PWA (doar reținem evenimentul, nu îl blocăm) ---------- */
  var core = F.core = {
    version: KIT_VERSION,
    slug: SLUG,
    disabled: DISABLED || false,
    installEvent: null,
    modules: function () { return (meta('fff-modules') || '').split(',').filter(Boolean); }
  };
  window.addEventListener('beforeinstallprompt', function (e) { core.installEvent = e; bus.emit('installable', e); });
  window.addEventListener('appinstalled', function () { core.installEvent = null; bus.emit('installed'); });

  F.version = KIT_VERSION;
  F.ready = function (fn) {
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { fn(); }, {once: true});
    else fn();
  };
  F.fmtBytes = function (n) {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1048576).toFixed(2) + ' MB';
  };
})();
