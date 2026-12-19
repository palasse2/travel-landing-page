/* TravelReadz sales page — behaviour. No dependencies. */
(function () {
  'use strict';

  var cfg = window.TRZ_CONFIG || {};
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Apply central config (URL, labels, price) ---------- */
  function applyConfig() {
    var url = cfg.purchaseUrl || '#';
    document.querySelectorAll('[data-cta]').forEach(function (a) {
      a.setAttribute('href', url);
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

    if (/REPLACE/i.test(url) && window.console) {
      console.warn('[TravelReadz] Purchase URL is still a placeholder. Edit js/config.js.');
    }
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

  /* ---------- 5. Step strip arrows ---------- */
  function initStrip() {
    var strip = document.getElementById('steps-strip');
    if (!strip) return;
    document.querySelectorAll('[data-strip]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dir = btn.getAttribute('data-strip') === 'next' ? 1 : -1;
        strip.scrollBy({ left: dir * 276 * 2, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    });
    strip.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { strip.scrollBy({ left: 276, behavior: 'auto' }); }
      if (e.key === 'ArrowLeft') { strip.scrollBy({ left: -276, behavior: 'auto' }); }
    });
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
    var els = document.querySelectorAll('.pain-list li, .pillar, .who, .know-list li, .feature, .group-grid, .compare, .statement');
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

  /* ---------- 9. Track buy clicks (Google Analytics) ---------- */
  function initTracking() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-cta]');
      if (a && window.gtag) window.gtag('event', 'click_buy', { button_location: 'calculator_' + a.getAttribute('data-cta') });
    });
  }

  function init() {
    applyConfig();
    initNav();
    initAnchors();
    initFaq();
    initStrip();
    initSticky();
    initReveal();
    initLightbox();
    initTracking();
    var y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
