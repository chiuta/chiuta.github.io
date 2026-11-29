/* fff-frameguard · anti-clickjacking pentru paginile hubului (index, demo/, demo/nativ/). GitHub Pages nu trimite X-Frame-Options,
   iar un <meta> CSP nu poate seta frame-ancestors. Dacă pagina e încadrată, conținutul se ascunde și apare un mesaj cu link către pagină.
   Fără rețea, fără dependențe, ES5. Aceeași idee ca frameGuard() din fff-kit/src/core.js, într-un fișier extern (CSP: script-src 'self'). */
(function () {
  'use strict';
  var framed = false;
  try { framed = window.self !== window.top; } catch (e) { framed = true; }
  if (!framed) return;
  var de = document.documentElement;
  var l = (de.getAttribute('lang') || 'en').slice(0, 2).toLowerCase();
  var ro = l === 'ro';
  de.style.setProperty('visibility', 'hidden', 'important');
  function show() {
    var b = document.body; if (!b) return;
    for (var i = 0; i < b.children.length; i++) b.children[i].style.setProperty('display', 'none', 'important');
    var box = document.createElement('div');
    box.setAttribute('role', 'alert');
    box.style.cssText = 'visibility:visible;font:16px/1.5 system-ui,sans-serif;padding:24px;max-width:36em;margin:auto;color:#111;background:#fff';
    var p = document.createElement('p');
    p.textContent = ro ? 'Această pagină nu poate fi încadrată în alt site.' : 'This page cannot be embedded in another site.';
    var a = document.createElement('a');
    a.href = location.href; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.textContent = ro ? 'Deschide-o într-o fereastră nouă' : 'Open it in a new window';
    box.appendChild(p); box.appendChild(a); b.appendChild(box);
    try { new MutationObserver(function (ms) { for (var j = 0; j < ms.length; j++) for (var k = 0; k < ms[j].addedNodes.length; k++) { var n = ms[j].addedNodes[k]; if (n !== box && n.nodeType === 1) n.style.setProperty('display', 'none', 'important'); } }).observe(b, {childList: true}); } catch (e) {}
    de.style.removeProperty('visibility'); b.style.setProperty('visibility', 'visible', 'important');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
})();
