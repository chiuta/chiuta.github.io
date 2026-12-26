/* Chiuță TV: auto-zapping printre filmulețele aplicațiilor din catalog.
   Fără cereri externe: filmulețele, subtitrările și miniaturile sunt pe același site (CSP: media-src 'self').
   Textele aplicațiilor se citesc din fișele de pe pagină, deci urmează limba aleasă; restul vin din t('tv…'). */
(function () {
'use strict';
var data = window.TVCH, sec = document.getElementById('tv');
if (!data || !sec || typeof window.t !== 'function') return;

var HEADLINE = ['Universul-Observabil', 'TerRa', 'Bolta', 'IncredibleCosmos', 'Hyper4D', 'orarium', 'MIRAJ', 'Sah-fara-frontiere', 'AcademiSearch'];

function $(id) { return document.getElementById(id); }
var screenEl = $('tv-screen'), vid = $('tv-v'), noise = $('tv-noise'), box = $('tv-set'), guide = $('tv-guide'), info = $('tv-info');
var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
var saveData = !!(navigator.connection && navigator.connection.saveData);
var stored = null; try { stored = localStorage.getItem('hub.anim'); } catch (e) {}
var autoAllowed = !reduce && !saveData && stored !== 'off';

/* ── canale: filmuleț + fișa corespunzătoare din catalog ───────────────── */
var bySlug = {}, cards = {}, groups = {}, cats = [];
data.items.forEach(function (r) { bySlug[r[0]] = { slug: r[0], dur: r[1], loc: ' ' + r[2] + ' ', noVtt: ' ' + r[3] + ' ', cat: '' }; });
Array.prototype.forEach.call(document.querySelectorAll('#apps-grid .app-card:not([data-variant-of])'), function (c) {
  var n = c.querySelector('.card-name'), m = n && (n.getAttribute('data-c') || '').match(/^apps\|([^|]+)\|/);
  if (!m || !bySlug[m[1]] || cards[m[1]]) return;
  var ch = bySlug[m[1]];
  ch.cat = c.getAttribute('data-cat') || '';
  cards[m[1]] = c;
  if (!groups[ch.cat]) { groups[ch.cat] = []; cats.push(ch.cat); }
  groups[ch.cat].push(ch);
});
/* întâi câteva „capete de afiș”, apoi pe rând câte una din fiecare secțiune, ca zapping-ul să sară între domenii */
var all = [], seen = {};
function add(ch) { if (ch && cards[ch.slug] && !seen[ch.slug]) { seen[ch.slug] = 1; all.push(ch); } }
HEADLINE.forEach(function (s) { add(bySlug[s]); });
for (var k = 0, more = true; more; k++) {
  more = false;
  cats.forEach(function (g) { if (k < groups[g].length) { more = true; add(groups[g][k]); } });
}
if (!all.length) return;

var list = all.slice(), idx = 0, cat = '', shuffled = false, dwell = 15, ccOn = true;
var want = false, started = false, userPaused = false, visible = false, hoverHold = false, focusHold = false;
var errCount = 0, failTimer = 0, osdTimer = 0, noiseRaf = 0, cardObs = null;
var dlg = document.getElementById('vlight');   // cât timp e deschis un video mare, TV-ul face pauză

/* ── ajutoare ─────────────────────────────────────────────────────────── */
function lang() { return (document.documentElement.lang || 'en').slice(0, 2); }
function paths(ch) {
  var l = lang(), loc = ch.loc.indexOf(' ' + l + ' ') > -1, base = 'demo/' + ch.slug + '/', dir = loc ? base + 'loc/' + l + '/' : base;
  var sl = (loc || ch.noVtt.indexOf(' ' + l + ' ') < 0) ? l : 'en';
  return { video: dir + 'video.mp4', vtt: dir + sl + '.vtt', sl: sl, poster: dir + 'poster.jpg' };
}
function txt(c, sel) { var e = c.querySelector(sel); return e ? e.textContent.trim() : ''; }
function name(ch) { return txt(cards[ch.slug], '.card-name') || ch.slug; }
function sectionTitle(id) { var h = id && document.getElementById(id), s = h && h.querySelector('.sec-title'); return s ? s.textContent.trim() : id; }
function label(el, key) { var s = t(key); el.setAttribute('aria-label', s); el.title = s; }
function opt(sel, value, text) { var o = document.createElement('option'); o.value = value; o.textContent = text; sel.appendChild(o); }
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

/* ── redare ───────────────────────────────────────────────────────────── */
function play() {
  var p = vid.play();
  if (p && p.catch) p.catch(function (e) { if (e && e.name === 'NotAllowedError') { want = false; ui(); } });
}
function sync() {
  if (want && visible && !document.hidden && !(dlg && dlg.open)) { if (vid.paused) play(); }
  else if (!vid.paused) vid.pause();
}
function setTrack() { for (var i = 0; i < vid.textTracks.length; i++) vid.textTracks[i].mode = ccOn ? 'showing' : 'disabled'; }
function setBar(f) { $('tv-prog').style.width = (Math.max(0, Math.min(1, f)) * 100).toFixed(2) + '%'; }
function limit() {
  var d = (isFinite(vid.duration) && vid.duration) ? vid.duration : (list[idx].dur || 30);
  return dwell ? Math.min(dwell, d) : d;
}
function load(user) {
  var p = paths(list[idx]);
  clearTimeout(failTimer);
  $('tv-msg').textContent = '';
  while (vid.firstChild) vid.removeChild(vid.firstChild);
  vid.poster = p.poster;
  vid.preload = (want && visible) ? 'auto' : 'none';
  vid.src = p.video;
  var tr = document.createElement('track');
  tr.kind = 'subtitles'; tr.srclang = p.sl; tr.label = p.sl.toUpperCase(); tr.src = p.vtt; tr.default = true;
  vid.appendChild(tr);
  setTrack(); setBar(0); fill(); mark(); watchCard();
  if (user) $('tv-live').textContent = $('tv-chan').textContent + ': ' + name(list[idx]);
  sync();
}
function flash() {
  if (reduce) return;
  screenEl.classList.remove('zap'); void screenEl.offsetWidth; screenEl.classList.add('zap');
  var ctx = noise.getContext && noise.getContext('2d'); if (!ctx) return;
  noise.width = 160; noise.height = 90;
  var img = ctx.createImageData(160, 90), d = img.data, n = 0;
  cancelAnimationFrame(noiseRaf);
  (function step() {
    for (var i = 0; i < d.length; i += 4) { var v = (Math.random() * 255) | 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    ctx.putImageData(img, 0, 0);
    if (++n < 12) noiseRaf = requestAnimationFrame(step);
  })();
}
function osd() {
  var n = String(idx + 1); if (n.length < 2) n = '0' + n;
  $('tv-num').textContent = 'CH ' + n; $('tv-name').textContent = name(list[idx]);
  screenEl.classList.add('osd');
  clearTimeout(osdTimer); osdTimer = setTimeout(function () { screenEl.classList.remove('osd'); }, 2800);
}
function go(i, user) { idx = ((i % list.length) + list.length) % list.length; flash(); load(user); osd(); }
function toggle() {
  if (want) { want = false; userPaused = true; } else { want = true; started = true; userPaused = false; visible = true; }
  sync(); ui();
}
function start() { want = true; started = true; userPaused = false; visible = true; vid.preload = 'auto'; sync(); ui(); osd(); }

/* ── afișare ──────────────────────────────────────────────────────────── */
function ui() {
  var b = $('tv-play');
  b.textContent = want ? '❚❚' : '▶︎';
  label(b, want ? 'tvPause' : 'tvPlay');
  $('tv-big').hidden = want;
  label($('tv-big'), 'tvPlay');
}
function fill() {
  var ch = list[idx], c = cards[ch.slug];
  $('tv-chan').textContent = t('tvChannel').replace('{n}', idx + 1).replace('{m}', list.length);
  $('tv-sec').textContent = sectionTitle(ch.cat);
  $('tv-title').textContent = name(ch);
  $('tv-line').textContent = txt(c, '.card-desc');
  var tag = txt(c, '.card-lang');
  $('tv-tags').textContent = tag ? '# ' + tag : '';
  var live = c.querySelector('a.live-link'), other = c.querySelector('a.card-link:not(.live-link)[href]');
  var o = $('tv-open'), r = $('tv-readme');
  if (live) { o.href = live.getAttribute('href'); o.textContent = t('tvOpen') + ' ↗'; }
  o.hidden = !live;
  if (other) { r.href = other.getAttribute('href'); r.textContent = t('tvReadme') + ' ↗'; }
  r.hidden = !other;
  vid.setAttribute('aria-label', name(ch));
}
function watchCard() {
  if (!window.MutationObserver) return;
  if (cardObs) cardObs.disconnect();
  cardObs = new MutationObserver(function () { fill(); });
  cardObs.observe(cards[list[idx].slug].querySelector('.card-body') || cards[list[idx].slug], { childList: true, subtree: true, characterData: true });
}
function buildGuide() {
  while (guide.firstChild) guide.removeChild(guide.firstChild);
  var f = document.createDocumentFragment();
  list.forEach(function (ch, i) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'tv-tile'; b.tabIndex = -1; b.setAttribute('data-i', i);
    var im = document.createElement('img'); im.loading = 'lazy'; im.decoding = 'async'; im.alt = ''; im.width = 132; im.height = 74; im.src = 'demo/' + ch.slug + '/poster.jpg';
    var s = document.createElement('span'); s.textContent = (i + 1) + ' · ' + name(ch);
    b.appendChild(im); b.appendChild(s); f.appendChild(b);
  });
  guide.appendChild(f);
}
function mark() {
  var tiles = guide.children;
  for (var i = 0; i < tiles.length; i++) { tiles[i].setAttribute('aria-current', i === idx ? 'true' : 'false'); tiles[i].tabIndex = i === idx ? 0 : -1; }
  var cur = tiles[idx];
  if (cur && guide.clientWidth) {
    var a = cur.getBoundingClientRect(), b = guide.getBoundingClientRect();
    guide.scrollBy({ left: (a.left + a.width / 2) - (b.left + b.width / 2), behavior: reduce ? 'auto' : 'smooth' });
  }
}
function buildCats() {
  var sel = $('tv-cat');
  while (sel.firstChild) sel.removeChild(sel.firstChild);
  opt(sel, '', t('tvAll'));
  cats.forEach(function (g) { opt(sel, g, sectionTitle(g)); });
  sel.value = cat;
}
function rebuild() {
  var cur = list[idx] && list[idx].slug;
  list = all.filter(function (ch) { return !cat || ch.cat === cat; });
  if (shuffled) shuffle(list);
  var j = -1;
  for (var i = 0; i < list.length; i++) if (list[i].slug === cur) { j = i; break; }
  if (shuffled && j > 0) { list.unshift(list.splice(j, 1)[0]); j = 0; }
  idx = j < 0 ? 0 : j;
  buildGuide();
  if (j < 0) { flash(); load(true); osd(); } else { fill(); mark(); }
}
function relabel() {
  [['tv-prev', 'tvPrev'], ['tv-next', 'tvNext'], ['tv-shuffle', 'tvShuffle'], ['tv-exit', 'tvExitFull']].forEach(function (p) { label($(p[0]), p[1]); });
  var cc = 'CC – ' + t('tvCC'); $('tv-cc').setAttribute('aria-label', cc); $('tv-cc').title = cc;   // numele accesibil conține textul vizibil
  label($('tv-full'), document.fullscreenElement === box || box.classList.contains('tv-cinema') ? 'tvExitFull' : 'tvFull');
  guide.setAttribute('aria-label', t('tvGuide'));
  $('tv-ctl').setAttribute('aria-label', t('tvTitle'));
  Array.prototype.forEach.call($('tv-dwell').options, function (o) { var n = +o.value; o.textContent = n ? t('tvSecs').replace('{n}', n) : t('tvWhole'); });
  $('tv-keys').textContent = t('tvKeys');
  screenEl.setAttribute('aria-label', t('tvTitle'));
  buildCats(); buildGuide(); ui();
}

/* ── ecran complet (cu variantă „cinema” unde nu există Fullscreen API) ── */
function cinema(on) {
  box.classList.toggle('tv-cinema', on);
  var w = sec.closest('.wrap'); if (w) w.classList.toggle('tv-lift', on);
  label($('tv-full'), on ? 'tvExitFull' : 'tvFull');
}
function full() {
  if (document.fullscreenElement) { document.exitFullscreen(); return; }
  if (box.classList.contains('tv-cinema')) { cinema(false); return; }
  if (box.requestFullscreen) box.requestFullscreen().catch(function () { cinema(true); });
  else cinema(true);
}

/* ── evenimente ───────────────────────────────────────────────────────── */
vid.addEventListener('loadedmetadata', setTrack);
vid.addEventListener('playing', function () { errCount = 0; $('tv-msg').textContent = ''; });
vid.addEventListener('timeupdate', function () {
  var lim = limit();
  setBar(vid.currentTime / lim);
  if (want && !(hoverHold || focusHold) && dwell && vid.currentTime >= lim - 0.05 && lim < vid.duration - 0.25) go(idx + 1, false);
});
vid.addEventListener('ended', function () {
  if (!want) return;
  if (hoverHold || focusHold) { vid.currentTime = 0; play(); } else go(idx + 1, false);
});
vid.addEventListener('error', function () {
  $('tv-msg').textContent = t('tvError');
  if (want && ++errCount < 4) failTimer = setTimeout(function () { go(idx + 1, false); }, 2500);
});

$('tv-prev').addEventListener('click', function () { hoverHold = false; go(idx - 1, true); });
$('tv-next').addEventListener('click', function () { hoverHold = false; go(idx + 1, true); });
$('tv-play').addEventListener('click', function () { hoverHold = false; toggle(); });
$('tv-big').addEventListener('click', start);
$('tv-shuffle').addEventListener('click', function () { shuffled = !shuffled; this.setAttribute('aria-pressed', shuffled ? 'true' : 'false'); rebuild(); });
$('tv-cat').addEventListener('change', function () { cat = this.value; rebuild(); });
$('tv-dwell').addEventListener('change', function () { dwell = +this.value; });
$('tv-cc').addEventListener('click', function () { ccOn = !ccOn; this.setAttribute('aria-pressed', ccOn ? 'true' : 'false'); setTrack(); });
$('tv-full').addEventListener('click', full);
$('tv-exit').addEventListener('click', full);
guide.addEventListener('click', function (e) {
  var b = e.target.closest('.tv-tile'); if (!b) return;
  hoverHold = false; go(+b.getAttribute('data-i'), true); start();
});

[info, guide].forEach(function (el) {
  el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hoverHold = true; });
  el.addEventListener('pointerleave', function () { hoverHold = false; });
});
info.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') hoverHold = true; });
function focusCheck() {
  var a = document.activeElement, visibleFocus = false;
  try { visibleFocus = !!(a && a.matches(':focus-visible')); } catch (e) { visibleFocus = true; }
  focusHold = visibleFocus && (info.contains(a) || guide.contains(a));
}
sec.addEventListener('focusin', focusCheck);
sec.addEventListener('focusout', function () { setTimeout(focusCheck, 0); });

var sx = null, sy = 0;
screenEl.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; sx = e.clientX; sy = e.clientY; });
screenEl.addEventListener('pointerup', function (e) {
  if (sx === null) return;
  var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(idx + (dx > 0 ? -1 : 1), true);
  else if (Math.abs(dx) < 8 && Math.abs(dy) < 8) toggle();
});
screenEl.addEventListener('pointercancel', function () { sx = null; });

sec.addEventListener('keydown', function (e) {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  var tag = e.target.tagName || '';
  if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    var inGuide = guide.contains(e.target), rtl = document.documentElement.dir === 'rtl';
    go(idx + (((e.key === 'ArrowRight') !== rtl) ? 1 : -1), true);
    if (inGuide && guide.children[idx]) guide.children[idx].focus({ preventScroll: true });
  } else if ((e.key === ' ' || e.key === 'k') && tag !== 'BUTTON' && tag !== 'A') { e.preventDefault(); toggle(); }
  else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); full(); }
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('tv-cinema')) cinema(false); });
document.addEventListener('fullscreenchange', function () { label($('tv-full'), document.fullscreenElement === box ? 'tvExitFull' : 'tvFull'); });
document.addEventListener('visibilitychange', sync);

function init() {
  sec.hidden = false;
  var cta = $('tv-cta');
  if (cta) {
    cta.hidden = false;
    cta.addEventListener('click', function () { start(); sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
  }
  relabel();
  load(false);
  if (!autoAllowed) $('tv-msg').textContent = t('tvManual');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var r = es[es.length - 1].intersectionRatio;
      visible = r >= 0.35;
      if (visible && autoAllowed && !started && !userPaused) { want = true; started = true; vid.preload = 'auto'; ui(); osd(); }
      sync();
    }, { threshold: [0, 0.35, 0.7] }).observe(screenEl);
  } else visible = true;
  if (window.MutationObserver) {
    if (dlg) new MutationObserver(sync).observe(dlg, { attributes: true, attributeFilter: ['open'] });
    new MutationObserver(function () { relabel(); load(false); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    var secObs = new MutationObserver(function () { buildCats(); fill(); });
    cats.forEach(function (g) { var h = document.getElementById(g), s = h && h.querySelector('.sec-title'); if (s) secObs.observe(s, { childList: true, characterData: true, subtree: true }); });
  }
}
if (document.readyState === 'complete') init(); else document.addEventListener('DOMContentLoaded', init);
})();
