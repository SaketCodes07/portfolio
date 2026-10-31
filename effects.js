/* ============================================
   Visual effects: progress bar, typing text, count-up,
   featured slider, emoji reactions.
   Independent from script.js; safe if any part is missing.
   ============================================ */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  /* ---------- Emoji burst (also used by other pages) ---------- */
  window.burstEmoji = function (emoji, x, y) {
    if (reduce || !emoji) return;
    var cx = typeof x === 'number' ? x : window.innerWidth / 2;
    var cy = typeof y === 'number' ? y : window.innerHeight * 0.6;
    for (var i = 0; i < 16; i++) {
      var p = document.createElement('span');
      p.className = 'emoji-particle';
      p.textContent = emoji;
      p.style.left = cx + 'px';
      p.style.top = cy + 'px';
      document.body.appendChild(p);
      var angle = (Math.PI * 2 * i) / 16 + Math.random() * 0.5;
      var dist = 70 + Math.random() * 130;
      var dx = Math.cos(angle) * dist;
      var dy = Math.sin(angle) * dist - 90;
      var rot = (Math.random() - 0.5) * 120;
      var anim = p.animate(
        [
          { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 1 },
          { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(1.2) rotate(' + rot + 'deg)', opacity: 1, offset: 0.55 },
          { transform: 'translate(calc(-50% + ' + dx * 1.15 + 'px), calc(-50% + ' + (dy + 120) + 'px)) scale(0.8) rotate(' + rot * 1.5 + 'deg)', opacity: 0 }
        ],
        { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' }
      );
      anim.onfinish = (function (el) { return function () { el.remove(); }; })(p);
    }
  };

  ready(function () {
    /* ---------- Scroll progress bar ---------- */
    var bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var ticking = false;
    function updateBar() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(updateBar); }
    }, { passive: true });
    updateBar();

    /* ---------- Chip stagger index ---------- */
    document.querySelectorAll('.chip-row, .cert-skills').forEach(function (row) {
      Array.prototype.forEach.call(row.children, function (chip, i) { chip.style.setProperty('--i', i); });
    });

    /* ---------- Typing / rotating role text ---------- */
    var rot = document.querySelector('[data-rotate]');
    if (rot) {
      var words = [];
      try { words = JSON.parse(rot.getAttribute('data-rotate')); } catch (e) {}
      if (words.length) {
        if (reduce) {
          rot.textContent = words[0];
        } else {
          var wi = 0, ci = 0, deleting = false;
          (function tick() {
            var w = words[wi];
            rot.textContent = w.slice(0, ci);
            var delay = deleting ? 35 : 75;
            if (!deleting && ci === w.length) { deleting = true; delay = 1500; }
            else if (deleting && ci === 0) { deleting = false; wi = (wi + 1) % words.length; delay = 350; }
            else { ci += deleting ? -1 : 1; }
            setTimeout(tick, delay);
          })();
        }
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

    /* ---------- Featured slider ---------- */
    var slider = document.querySelector('.slider');
    if (slider) {
      var slides = Array.prototype.slice.call(slider.querySelectorAll('.slide'));
      var dotsBox = document.querySelector('.slider-dots');
      var current = 0, paused = false, timer = null;

      slides.forEach(function (_, i) {
        var d = document.createElement('button');
        d.className = 'slider-dot';
        d.type = 'button';
        d.setAttribute('aria-label', 'Go to slide ' + (i + 1));
        d.addEventListener('click', function () { goTo(i); });
        dotsBox.appendChild(d);
      });
      var dots = dotsBox.querySelectorAll('.slider-dot');

      function mark(i) {
        current = i;
        slides.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
        dots.forEach(function (d, k) { d.classList.toggle('is-active', k === i); });
      }
      function goTo(i) {
        i = (i + slides.length) % slides.length;
        slider.scrollTo({ left: slides[i].offsetLeft - slides[0].offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
        mark(i);
      }
      var scrollT;
      slider.addEventListener('scroll', function () {
        clearTimeout(scrollT);
        scrollT = setTimeout(function () {
          var left = slider.scrollLeft + slides[0].offsetLeft, best = 0, bestD = Infinity;
          slides.forEach(function (s, k) {
            var d = Math.abs(s.offsetLeft - left);
            if (d < bestD) { bestD = d; best = k; }
          });
          mark(best);
        }, 90);
      }, { passive: true });

      var prev = document.querySelector('[data-slide="prev"]');
      var next = document.querySelector('[data-slide="next"]');
      if (prev) prev.addEventListener('click', function () { goTo(current - 1); });
      if (next) next.addEventListener('click', function () { goTo(current + 1); });
      slider.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); }
      });

      function start() {
        if (reduce) return;
        stop();
        timer = setInterval(function () { if (!paused && !document.hidden) goTo(current + 1); }, 5200);
      }
      function stop() { if (timer) clearInterval(timer); }
      ['mouseenter', 'focusin', 'touchstart'].forEach(function (ev) { slider.addEventListener(ev, function () { paused = true; }, { passive: true }); });
      ['mouseleave', 'focusout', 'touchend'].forEach(function (ev) { slider.addEventListener(ev, function () { paused = false; }, { passive: true }); });

      mark(0);
      start();
    }

    /* ---------- Emoji reaction dock ---------- */
    var dock = document.createElement('div');
    dock.className = 'react-dock';
    dock.innerHTML =
      '<div class="react-tray" role="group" aria-label="Send a reaction">' +
      ['🔥', '💙', '🚀', '🤝', '🎉'].map(function (e) {
        return '<button type="button" class="react-emoji" aria-label="React with ' + e + '">' + e + '</button>';
      }).join('') +
      '</div>' +
      '<button type="button" class="react-main" aria-label="Open reactions" aria-expanded="false">✨</button>';
    document.body.appendChild(dock);
    var main = dock.querySelector('.react-main');
    main.addEventListener('click', function () {
      var open = dock.classList.toggle('open');
      main.setAttribute('aria-expanded', open);
    });
    dock.querySelectorAll('.react-emoji').forEach(function (b) {
      b.addEventListener('click', function () {
        var r = b.getBoundingClientRect();
        window.burstEmoji(b.textContent, r.left + r.width / 2, r.top + r.height / 2);
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && dock.classList.contains('open')) {
        dock.classList.remove('open');
        main.setAttribute('aria-expanded', 'false');
      }
    });
  });
})();
