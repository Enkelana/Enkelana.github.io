// Sjellja e faqes. Çdo pjesë është opsionale: pa JavaScript faqja lexohet e plotë,
// vetëm butoni i temës, nënvizimi i seksionit aktiv dhe zbulimi gjatë rrëshqitjes
// nuk veprojnë.
(function () {
  "use strict";

  var root = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Tema ---------- */

  var KEY = "enkelana-site-theme";

  function systemTheme() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme) {
    if (theme === "light" || theme === "dark") root.setAttribute("data-theme", theme);
    else root.removeAttribute("data-theme");
  }

  try {
    applyTheme(localStorage.getItem(KEY));
  } catch (e) {
    /* localStorage mund të jetë i bllokuar — s'prish punë */
  }

  function wireTheme() {
    var btn = document.querySelector("[data-theme-toggle]");
    if (!btn) return;

    function label() {
      var now = root.getAttribute("data-theme") || systemTheme();
      btn.setAttribute("aria-label", now === "dark" ? btn.dataset.labelLight : btn.dataset.labelDark);
    }

    label();

    btn.addEventListener("click", function () {
      var now = root.getAttribute("data-theme") || systemTheme();
      var next = now === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem(KEY, next); } catch (e) { /* injoro */ }
      label();
      // Mbaj ngjyrën e shiritit të shfletuesit në hap me temën
      var meta = document.querySelector('meta[name="theme-color"]:not([media])');
      if (meta) meta.setAttribute("content", next === "dark" ? "#0c0c0b" : "#fcfcfb");
    });
  }

  /* ---------- Koka që ndryshon kur rrëshqet ---------- */

  function wireHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    var ticking = false;

    function update() {
      if (window.scrollY > 8) header.setAttribute("data-scrolled", "");
      else header.removeAttribute("data-scrolled");
      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });

    update();
  }

  /* ---------- Seksioni aktiv në navigim ---------- */

  function wireScrollSpy() {
    var links = Array.prototype.slice.call(
      document.querySelectorAll('.site-nav a[href^="#"]')
    );
    if (!links.length || !("IntersectionObserver" in window)) return;

    var map = new Map();
    links.forEach(function (a) {
      var el = document.getElementById(a.getAttribute("href").slice(1));
      if (el) map.set(el, a);
    });
    if (!map.size) return;

    var visible = new Set();

    function paint() {
      var best = null;
      map.forEach(function (a, el) {
        if (!visible.has(el)) return;
        if (!best || el.getBoundingClientRect().top < best.getBoundingClientRect().top) best = el;
      });
      links.forEach(function (a) { a.removeAttribute("aria-current"); });
      if (best) map.get(best).setAttribute("aria-current", "true");
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) visible.add(en.target);
        else visible.delete(en.target);
      });
      paint();
    }, { rootMargin: "-25% 0px -60% 0px", threshold: 0 });

    map.forEach(function (a, el) { io.observe(el); });
  }

  /* ---------- Zbulimi gjatë rrëshqitjes ---------- */

  function wireReveal() {
    if (reduced.matches || !("IntersectionObserver" in window)) return;

    var targets = document.querySelectorAll(
      ".section-head, .timeline > li, .cards > li, .grid-2 > *, .stats > li, " +
      ".plain-grid > *, .contact-list"
    );
    if (!targets.length) return;

    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        obs.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    Array.prototype.forEach.call(targets, function (el, i) {
      el.classList.add("reveal");
      // Vonesë e vogël brenda të njëjtit grup, që të mos hyjnë të gjitha njëherësh
      var sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(sibs, 5) * 55 + "ms";
      io.observe(el);
    });
  }

  /* ---------- Shiriti i progresit, aty ku CSS-ja s'e bën vetë ---------- */

  function wireProgress() {
    var bar = document.querySelector(".progress");
    if (!bar) return;
    if (CSS.supports && CSS.supports("animation-timeline: scroll()")) return;

    var ticking = false;

    function update() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? window.scrollY / h : 0;
      bar.style.transform = "scaleX(" + Math.min(1, Math.max(0, p)) + ")";
      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });

    window.addEventListener("resize", update, { passive: true });
    update();
  }

  /* ---------- Shkëndijat në sfond ---------- */

  function wireSparkles() {
    var cv = document.getElementById("sparkles");
    if (!cv || reduced.matches) return;

    var ctx = cv.getContext("2d");
    if (!ctx) return;

    var dots = [];
    var raf = null;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    function accent() {
      var c = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
      return c || "#ff6fa5";
    }

    function size() {
      cv.width = Math.floor(cv.clientWidth * dpr);
      cv.height = Math.floor(cv.clientHeight * dpr);
      // Sa më e gjerë faqja, aq më shumë grërrime — por me tavan.
      var n = Math.min(70, Math.round((cv.clientWidth * cv.clientHeight) / 22000));
      dots = [];
      for (var i = 0; i < n; i++) {
        dots.push({
          x: Math.random() * cv.width,
          y: Math.random() * cv.height,
          r: (Math.random() * 1.4 + 0.5) * dpr,
          a: Math.random() * 0.5 + 0.2,
          vy: (Math.random() * 0.22 + 0.06) * dpr,
          tw: Math.random() * Math.PI * 2
        });
      }
    }

    function frame() {
      var col = accent();
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        d.y -= d.vy;
        d.tw += 0.02;
        if (d.y < -4) { d.y = cv.height + 4; d.x = Math.random() * cv.width; }
        ctx.globalAlpha = d.a * (0.55 + 0.45 * Math.sin(d.tw));
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = window.requestAnimationFrame(frame);
    }

    function start() { if (raf === null) frame(); }
    function stop() { if (raf !== null) { window.cancelAnimationFrame(raf); raf = null; } }

    size();
    start();

    var t = null;
    window.addEventListener("resize", function () {
      window.clearTimeout(t);
      t = window.setTimeout(size, 200);
    }, { passive: true });

    // Mos u rrotullo kot kur skeda rri në prapavijë.
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });

    reduced.addEventListener("change", function () {
      if (reduced.matches) { stop(); ctx.clearRect(0, 0, cv.width, cv.height); }
      else start();
    });
  }

  /* ---------- Nisja ---------- */

  function init() {
    wireTheme();
    wireHeader();
    wireScrollSpy();
    wireReveal();
    wireProgress();
    wireSparkles();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
