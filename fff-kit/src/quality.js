/* fff-kit · quality — „Calitate și securitate”: scoruri Lighthouse (declarate la build) + verificări făcute chiar acum, în browserul tău.
 * Model: pagina #/calitate de pe edart.fediverse.ro. Nimic nu pleacă din browser; nu face cereri de rețea.
 * Deschidere: FFF.quality.open() · adresa #calitate (și #/calitate, interceptată înaintea routerului aplicației) sau ?calitate / ?calitate=1 (pentru aplicații cu router propriu pe hash) · butonul din dialogul „Transparență”.
 * Scorurile Lighthouse vin din fff.config.json → "quality": {"scores":{"perf":100,"a11y":100,"bp":100,"seo":100},"date":"AAAA-LL-ZZ","tool":"Lighthouse 12","note":"…"} (ajunge în fff-info). */
(function () {
  'use strict';
  var F = window.FFF;
  if (!F || F.quality) return;
  var doc = document;
  var DISABLED = F.core && F.core.disabled;
  function T(k, v) { return F.t('quality', k, v); }

  function h(tag, attrs) {
    var e = doc.createElement(tag);
    if (attrs) for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k) && attrs[k] != null) {
      if (k === 'text') e.textContent = attrs[k]; else if (k === 'class') e.className = attrs[k]; else e.setAttribute(k, attrs[k]);
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      e.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c);
    }
    return e;
  }
  function svg(tag, attrs) {
    var e = doc.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
    return e;
  }
  function info() {
    var el = doc.getElementById('fff-info'), o = {};
    if (el) { try { o = JSON.parse(el.textContent || '{}') || {}; } catch (e) { o = {}; } }
    return o;
  }

  /* ---------- măsurători de performanță ---------- */
  var lcp = 0, cls = 0, obs = false;
  function observe() {
    if (obs) return; obs = true;
    try { new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { lcp = e.startTime; }); }).observe({type: 'largest-contentful-paint', buffered: true}); } catch (e) { /* ignorat */ }
    try { new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { if (!e.hadRecentInput) cls += e.value; }); }).observe({type: 'layout-shift', buffered: true}); } catch (e) { /* ignorat */ }
  }
  function ms(v) { return v >= 1000 ? (v / 1000).toFixed(2) + ' s' : Math.round(v) + ' ms'; }
  function row(ok, label, val) { return {ok: ok, label: label, val: val}; }

  function perfRows() {
    var nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
    var res = (performance.getEntriesByType && performance.getEntriesByType('resource')) || [];
    var fcpE = performance.getEntriesByName && performance.getEntriesByName('first-contentful-paint')[0];
    var fcp = fcpE && fcpE.startTime;
    var size = res.reduce(function (a, r) { return a + (r.transferSize || 0); }, 0) + (nav.transferSize || 0);
    var rows = [];
    rows.push(row(nav.responseStart != null ? nav.responseStart < 800 : null, T('ttfb'), nav.responseStart != null ? ms(nav.responseStart) : '—'));
    rows.push(row(fcp ? fcp < 1800 : null, T('fcp'), fcp ? ms(fcp) : '—'));
    rows.push(row(lcp ? lcp < 2500 : null, T('lcp'), lcp ? ms(lcp) : '—'));
    rows.push(row(cls < 0.1, T('cls'), cls.toFixed(3)));
    rows.push(row(nav.loadEventEnd ? nav.loadEventEnd < 3000 : null, T('load'), nav.loadEventEnd ? ms(nav.loadEventEnd) : '—'));
    rows.push(row(null, T('transfer'), size ? F.fmtBytes(size) : T('cached')));
    rows.push(row(null, T('requests'), String(res.length + 1)));
    return rows;
  }

  /* ---------- verificări de securitate / confidențialitate / acces ---------- */
  function cspInfo() {
    var m = doc.querySelector('meta[http-equiv="Content-Security-Policy" i]');
    var c = m ? (m.getAttribute('content') || '') : '';
    var script = '';
    c.split(';').forEach(function (d) {
      d = d.trim(); if (/^script-src(\s|$)/.test(d)) script = d; else if (!script && /^default-src(\s|$)/.test(d)) script = d;
    });
    return {present: !!m, unsafe: /'unsafe-(inline|eval)'/.test(script), policy: c};
  }
  function thirdParty() {
    var own = location.host, hosts = {};
    function add(u) { try { var x = new URL(u, location.href); if (/^https?:$/.test(x.protocol) && x.host !== own) hosts[x.host] = 1; } catch (e) { /* ignorat */ } }
    ((performance.getEntriesByType && performance.getEntriesByType('resource')) || []).forEach(function (r) { add(r.name); });
    [].slice.call(doc.querySelectorAll('script[src],link[rel~="stylesheet"],iframe[src]')).forEach(function (n) { add(n.src || n.href); });
    return Object.keys(hosts);
  }
  function a11yBasics() {
    var noAlt = [].slice.call(doc.images).filter(function (i) { return !i.hasAttribute('alt'); }).length;
    function nameless(n) {
      if (n.getAttribute('aria-label') || n.getAttribute('aria-labelledby') || n.getAttribute('title')) return false;
      if ((n.textContent || '').trim()) return false;
      if (n.querySelector('img[alt]:not([alt=""]),svg title,[aria-label]')) return false;
      return true;
    }
    var btn = [].slice.call(doc.querySelectorAll('button,[role="button"],a[href]')).filter(function (n) { return !n.closest('dialog.fff-dlg') && nameless(n); }).length;
    var unl = [].slice.call(doc.querySelectorAll('input:not([type=hidden]):not([type=button]):not([type=submit]),select,textarea')).filter(function (n) {
      if (n.closest('dialog.fff-dlg')) return false;
      if (n.getAttribute('aria-label') || n.getAttribute('aria-labelledby') || n.getAttribute('title')) return false;
      if (n.id && doc.querySelector('label[for="' + (window.CSS && CSS.escape ? CSS.escape(n.id) : n.id) + '"]')) return false;
      return !n.closest('label');
    }).length;
    return {noAlt: noAlt, btn: btn, unl: unl};
  }

  function secRows(done) {
    var rows = [], csp = cspInfo(), tp = thirdParty(), ab = a11yBasics();
    var lsN = 0; try { lsN = localStorage.length; } catch (e) { /* ignorat */ }
    var ck = doc.cookie ? doc.cookie.split(';').length : 0;
    rows.push(row(location.protocol === 'https:' || location.hostname === 'localhost' || location.protocol === 'file:', T('https'), location.protocol === 'file:' ? T('file_proto') : location.protocol.replace(':', '').toUpperCase()));
    rows.push(row(csp.present && !csp.unsafe, T('csp'), !csp.present ? T('csp_none') : csp.unsafe ? T('csp_weak') : T('csp_ok')));
    rows.push(row(ck === 0, T('cookies'), ck === 0 ? T('none') : String(ck)));
    rows.push(row(tp.length === 0, T('third'), tp.length === 0 ? T('none_third') : tp.length + ': ' + tp.slice(0, 4).join(', ')));
    var ref = doc.querySelector('meta[name="referrer"]');
    rows.push(row(!!ref || tp.length === 0, T('referrer'), ref ? ref.getAttribute('content') : T('default')));
    rows.push(row(null, T('storage'), lsN + ' ' + T('keys')));
    rows.push(row(!!doc.documentElement.getAttribute('lang'), T('lang'), doc.documentElement.getAttribute('lang') || '—'));
    rows.push(row(!!(doc.title || '').trim(), T('title_tag'), (doc.title || '—').slice(0, 60)));
    rows.push(row(!!doc.querySelector('meta[name="description"][content]'), T('desc'), doc.querySelector('meta[name="description"][content]') ? '✓' : '—'));
    rows.push(row(!!doc.querySelector('meta[name="viewport"]'), T('viewport'), doc.querySelector('meta[name="viewport"]') ? '✓' : '—'));
    rows.push(row(ab.noAlt === 0, T('alt'), ab.noAlt === 0 ? T('none_missing') : String(ab.noAlt)));
    rows.push(row(ab.btn === 0, T('names'), ab.btn === 0 ? T('none_missing') : String(ab.btn)));
    rows.push(row(ab.unl === 0, T('labels'), ab.unl === 0 ? T('none_missing') : String(ab.unl)));
    var man = !!doc.querySelector('link[rel="manifest"]');
    rows.push(row(man, T('manifest'), man ? '✓' : '—'));
    var swP = (navigator.serviceWorker && navigator.serviceWorker.getRegistration) ? navigator.serviceWorker.getRegistration() : Promise.resolve(null);
    var cP = (window.caches && caches.keys) ? caches.keys() : Promise.resolve([]);
    Promise.all([swP.catch(function () { return null; }), cP.catch(function () { return []; })]).then(function (r) {
      var reg = r[0], ks = r[1] || [];
      rows.push(row(reg ? true : null, T('sw'), reg ? T('active') : T('no_sw')));
      rows.push(row(reg && ks.length ? true : null, T('offline'), reg && ks.length ? T('offline_ok') : T('offline_unknown')));
      done(rows);
    });
  }

  /* ---------- UI ---------- */
  var dlg = null, lastFocus = null;
  function ring(key, label, v) {
    var c = v >= 90 ? '#146c2e' : v >= 50 ? '#8a5a00' : '#b3261e';
    var s = svg('svg', {viewBox: '0 0 36 36', width: '72', height: '72', 'aria-hidden': 'true', focusable: 'false'});
    s.appendChild(svg('circle', {cx: '18', cy: '18', r: '15.9', fill: 'none', stroke: '#8885', 'stroke-width': '3'}));
    s.appendChild(svg('circle', {cx: '18', cy: '18', r: '15.9', fill: 'none', stroke: c, 'stroke-width': '3', 'stroke-linecap': 'round', 'stroke-dasharray': v + ' 100', transform: 'rotate(-90 18 18)'}));
    var t = svg('text', {x: '18', y: '21.5', 'text-anchor': 'middle', 'font-size': '10', 'font-weight': '700', fill: 'currentColor'});
    t.textContent = String(v); s.appendChild(t);
    var w = h('div', {class: 'fff-q-score', role: 'img', 'aria-label': label + ': ' + v + '/100'}, s, h('span', {class: 'fff-sm', text: label}));
    return w;
  }
  function list(rows) {
    var ul = h('ul', {class: 'fff-list fff-q-list'});
    rows.forEach(function (r) {
      var mark = r.ok === true ? '✓ ' : r.ok === false ? '✗ ' : 'ℹ ';
      ul.appendChild(h('li', {class: r.ok === true ? 'fff-ok' : r.ok === false ? 'fff-bad' : ''}, h('span', {text: r.label}), ' — ', h('strong', {text: mark + r.val})));
    });
    return ul;
  }
  function section(id, title) {
    return h('section', {class: 'fff-sec', 'aria-labelledby': 'fff-q-' + id}, h('h3', {id: 'fff-q-' + id, text: title}));
  }
  function build() {
    var I = info(), Q = I.quality, a = F.app;
    var d = h('dialog', {class: 'fff-dlg', 'aria-labelledby': 'fff-q-title', lang: F.lang()});
    var inner = h('div', {class: 'fff-in'});
    var x = h('button', {type: 'button', class: 'fff-btn fff-x', text: '×', 'aria-label': T('close')});
    x.addEventListener('click', function () { api.close(); });
    inner.appendChild(h('div', {class: 'fff-hd'}, h('h2', {id: 'fff-q-title', text: T('title')}), x));
    inner.appendChild(h('p', {class: 'fff-mut', text: (I.name || a.name || '') + ' — ' + T('lead')}));
    if (Q && Q.scores) {
      var sc = section('sc', T('scores'));
      var wrap = h('div', {class: 'fff-q-scores'});
      [['perf', T('s_perf')], ['a11y', T('s_a11y')], ['bp', T('s_bp')], ['seo', T('s_seo')]].forEach(function (k) {
        if (typeof Q.scores[k[0]] === 'number') wrap.appendChild(ring(k[0], k[1], Q.scores[k[0]]));
      });
      sc.appendChild(wrap);
      sc.appendChild(h('p', {class: 'fff-mut fff-sm', text: T('measured', {date: Q.date || '—', tool: Q.tool || 'Lighthouse'}) + (Q.note ? ' · ' + Q.note : '')}));
      inner.appendChild(sc);
    }
    var ps = section('perf', T('perf_h')), pl = h('div', {role: 'status', 'aria-live': 'polite'}, h('p', {class: 'fff-mut', text: T('measuring')}));
    ps.appendChild(pl); inner.appendChild(ps);
    var ss = section('sec', T('sec_h')), sl = h('div', {role: 'status', 'aria-live': 'polite'}, h('p', {class: 'fff-mut', text: T('checking')}));
    ss.appendChild(sl); inner.appendChild(ss);
    var ms2 = section('meas', T('meas_h'));
    var u = h('ul', {class: 'fff-list'});
    ['m1', 'm2', 'm3', 'm4', 'm5'].forEach(function (k) { u.appendChild(h('li', {text: T(k)})); });
    ms2.appendChild(u);
    ms2.appendChild(h('p', {class: 'fff-mut fff-sm', text: T('note')}));
    inner.appendChild(ms2);
    d.appendChild(inner);
    d.addEventListener('click', function (e) { if (e.target === d) api.close(); });
    d.addEventListener('close', function () { if (dlg === d) { dlg = null; try { d.remove(); } catch (e) { /* ignorat */ } if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e2) { /* ignorat */ } } });
    setTimeout(function () {
      if (dlg !== d) return;
      pl.textContent = ''; pl.appendChild(list(perfRows()));
      secRows(function (rows) { if (dlg !== d) return; sl.textContent = ''; sl.appendChild(list(rows)); });
    }, 350);
    return d;
  }

  var api = F.quality = {
    state: DISABLED ? 'disabled' : 'ready',
    open: function () {
      if (DISABLED || dlg) return;
      lastFocus = doc.activeElement;
      dlg = build();
      doc.body.appendChild(dlg);
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      var f = dlg.querySelector('.fff-x'); if (f) f.focus();
    },
    close: function () { if (dlg) { var d = dlg; if (d.close) d.close(); else d.removeAttribute('open'); if (dlg === d) { dlg = null; try { d.remove(); } catch (e) { /* ignorat */ } } } },
    rows: function (cb) { cb({perf: perfRows()}); secRows(function (s) { cb({sec: s}); }); }
  };

  // #calitate / #/calitate: aplicațiile cu router propriu pe hash nu trebuie să vadă adresa (ar da „pagină negăsită”).
  // Ascultăm hashchange în faza de captură, înaintea routerului (kitul rulează în <head>, înaintea aplicației): deschidem dialogul,
  // oprim evenimentul pentru ceilalți ascultători și readucem hash-ul precedent prin replaceState (fără hashchange nou). Ruta aplicației rămâne neatinsă.
  var HASH_RX = /^#\/?calitate$/i, QRY_RX = /(^|[?&])calitate(=[^&]*)?(&|$)/;
  function isQ() { return HASH_RX.test(location.hash || ''); }
  var prevHash = isQ() ? '' : (location.hash || ''), wantOpen = QRY_RX.test(location.search || '');   // ?calitate se reține la încărcare: aplicația își poate rescrie singură query-ul
  function restore(h) { try { history.replaceState(history.state, '', location.pathname + location.search + (h === undefined ? prevHash : h)); } catch (e) { /* ignorat */ } }
  if (!DISABLED) {
    if (isQ()) { wantOpen = true; restore(); }   // încărcare directă pe #calitate: routerul vede adresa curată
    window.addEventListener('hashchange', function (ev) {
      if (isQ()) { var o = String(ev.oldURL || ''), i = o.indexOf('#'), oh = i < 0 ? '' : o.slice(i); ev.stopImmediatePropagation(); restore(HASH_RX.test(oh) ? prevHash : oh); api.open(); } else prevHash = location.hash || '';
    }, true);
  }
  function onHash() { if (wantOpen) { wantOpen = false; api.open(); } }
  F.ready(function () {
    if (DISABLED) return;
    observe();
    setTimeout(onHash, 0);
  });
  observe();
})();
