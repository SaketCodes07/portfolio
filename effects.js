/* ============================================
   Visual effects: count-up and small enhancements.
   Independent from script.js; safe if any part is missing.
   ============================================ */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    /* ---------- Chip stagger index ---------- */
    document.querySelectorAll('.chip-row, .cert-skills').forEach(function (row) {
      Array.prototype.forEach.call(row.children, function (chip, i) { chip.style.setProperty('--i', i); });
    });

    /* ---------- Static role text ---------- */
    var rot = document.querySelector('[data-rotate]');
    if (rot) {
      var words = [];
      try { words = JSON.parse(rot.getAttribute('data-rotate')); } catch (e) {}
      if (words.length) {
        rot.textContent = words[0];
      }
    }

    /* ---------- Count-up numbers ---------- */
    var stats = document.querySelectorAll('.stat-val:not([data-leetcode-total])');
    if (stats.length && 'IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          io.unobserve(en.target);
          var el = en.target;
          var m = (el.textContent || '').match(/^(\d+)(.*)$/);
          if (!m) return;
          var target = parseInt(m[1], 10), suffix = m[2], start = performance.now(), dur = 1300;
          (function step(now) {
            var t = Math.min(1, (now - start) / dur);
            var eased = 1 - Math.pow(1 - t, 3);
            el.textContent = Math.round(target * eased) + suffix;
            if (t < 1) requestAnimationFrame(step);
          })(start);
        });
      }, { threshold: 0.4 });
      stats.forEach(function (s) { io.observe(s); });
    }
  });
})();
