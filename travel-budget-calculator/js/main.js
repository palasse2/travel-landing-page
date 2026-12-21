/* TravelReadz sales page — behaviour. No dependencies. */
(function () {
  'use strict';

  var cfg = window.TRZ_CONFIG || {};
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Apply central config (URL, labels, price) ---------- */
  function applyConfig() {
    // Keep the link written in index.html unless config.js holds a real URL.
    var url = cfg.purchaseUrl && !/REPLACE/i.test(cfg.purchaseUrl) ? cfg.purchaseUrl : '';
    document.querySelectorAll('[data-cta]').forEach(function (a) {
      if (url) a.setAttribute('href', url);
      var label = cfg.cta && cfg.cta[a.getAttribute('data-cta')];
      if (label) a.textContent = label;
      if (/^https?:/i.test(url)) a.setAttribute('rel', 'noopener');
    });

    var hasPrice = !!(cfg.price && String(cfg.price).trim());
    document.querySelectorAll('[data-price-line]').forEach(function (line) {
      line.hidden = !hasPrice;
      if (!hasPrice) return;
      var p = line.querySelector('[data-price]');
      var n = line.querySelector('[data-price-note]');
      if (p) p.textContent = cfg.price;
      if (n) n.textContent = cfg.priceNote || '';
    });
  }

  /* ---------- 2. Mobile navigation ---------- */
  function initNav() {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('site-nav');
    if (!toggle || !nav) return;

    function set(open) {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    toggle.addEventListener('click', function () { set(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); toggle.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 960) set(false); });
  }

  /* ---------- 3. Move focus to the target after an in-page jump ---------- */
  function initAnchors() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href').slice(1);
      var target = id && document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (history.pushState) history.pushState(null, '', '#' + id);
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  }

  /* ---------- 4. FAQ: one open at a time ---------- */
  function initFaq() {
    var list = document.getElementById('faq-list');
    if (!list) return;
    list.addEventListener('toggle', function (e) {
      if (!e.target.open) return;
      list.querySelectorAll('details[open]').forEach(function (d) { if (d !== e.target) d.open = false; });
    }, true);
  }

  /* ---------- 5. Tabs (all panels stay visible without JavaScript) ---------- */
  function initTabs() {
    var list = document.getElementById('tabs');
    if (!list) return;
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[data-tab]'));
    function panel(t) { return document.getElementById('panel-' + t.getAttribute('data-tab')); }
    function select(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panel(t).hidden = !on;
      });
    }
    list.setAttribute('role', 'tablist');
    list.classList.add('ready');
    tabs.forEach(function (t, i) {
      t.id = 'tab-' + t.getAttribute('data-tab');
      t.setAttribute('role', 'tab');
      t.setAttribute('aria-controls', panel(t).id);
      panel(t).setAttribute('role', 'tabpanel');
      panel(t).setAttribute('aria-labelledby', t.id);
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        var next = tabs[(i + d + tabs.length) % tabs.length];
        select(next); next.focus();
      });
    });
    select(tabs[0]);
  }

  /* ---------- Show the remaining questions ---------- */
  function initMore() {
    var btn = document.getElementById('faq-more');
    var list = document.getElementById('faq-list');
    if (!btn || !list) return;
    btn.hidden = false;
    list.classList.add('collapsed');
    btn.addEventListener('click', function () {
      var closed = list.classList.toggle('collapsed');
      btn.setAttribute('aria-expanded', String(!closed));
      btn.textContent = closed ? 'Show all questions' : 'Show fewer questions';
    });
  }

  /* ---------- Numbers count up once when seen ---------- */
  function initCount() {
    var els = document.querySelectorAll('[data-count]');
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, end = parseFloat(el.getAttribute('data-count'));
        var dec = Number(el.getAttribute('data-dec') || 0), start = null;
        function step(ts) {
          if (start === null) start = ts;
          var p = Math.min((ts - start) / 1100, 1);
          el.textContent = (end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 6. Sticky mobile CTA ---------- */
  function initSticky() {
    var bar = document.getElementById('sticky-cta');
    var hero = document.querySelector('.hero');
    var final = document.getElementById('get-it');
    if (!bar || !hero || !('IntersectionObserver' in window)) return;

    var heroGone = false, finalVisible = false;
    function update() {
      var show = heroGone && !finalVisible;
      bar.classList.toggle('show', show);
      bar.setAttribute('aria-hidden', String(!show));
      bar.querySelector('a').tabIndex = show ? 0 : -1;
    }
    new IntersectionObserver(function (en) { heroGone = !en[0].isIntersecting && en[0].boundingClientRect.top < 0; update(); }).observe(hero);
    if (final) new IntersectionObserver(function (en) { finalVisible = en[0].isIntersecting; update(); }).observe(final);
  }

  /* ---------- 7. Subtle reveal on scroll ---------- */
  function initReveal() {
    var els = document.querySelectorAll('.pillar, .who, .tool, .settle, .problem-bridge');
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    els.forEach(function (el) { el.classList.add('reveal'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 8. Click / tap a screenshot to enlarge ---------- */
  function initLightbox() {
    if (typeof HTMLDialogElement === 'undefined') return;
    var dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.setAttribute('aria-label', 'Enlarged screenshot');
    dlg.innerHTML = '<button type="button" class="lightbox-close" aria-label="Close">&times;</button>';
    document.body.appendChild(dlg);
    var big = null;
    document.querySelectorAll('.browser img, .phone img').forEach(function (img) {
      img.classList.add('zoomable');
      img.addEventListener('click', function () {
        if (!big) { big = document.createElement('img'); dlg.appendChild(big); }
        big.src = img.currentSrc || img.src;
        big.alt = img.alt;
        dlg.showModal();
      });
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.lightbox-close')) dlg.close(); });
  }

  function init() {
    applyConfig();
    initNav();
    initAnchors();
    initFaq();
    initTabs();
    initMore();
    initCount();
    initSticky();
    initReveal();
    initLightbox();
    var y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
