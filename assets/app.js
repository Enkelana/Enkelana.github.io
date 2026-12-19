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
    // CSS-ja e bën vetë aty ku e mbështet; mos e bëj dy herë.
    if (CSS.supports && CSS.supports("animation-timeline: view()")) return;

    var targets = document.querySelectorAll(
      ".section-head, .timeline > li, .cards > li, .grid-2 > *, .stats > li, " +
      ".plain-grid > *, .media-list > li, .site-card, .contact-list"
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

  /* ---------- Gjurmët e qarkut në sfond ----------
     Vija me kënde të drejta, si pistat e një plate elektronike. Mbi secilën
     rrëshqet një dritë; kur drita kalon pranë një nyjeje, nyja ndizet.
     E gjitha vizatohet në canvas, pa bibliotekë. */

  function wireCircuit() {
    var cv = document.getElementById("circuit");
    if (!cv || reduced.matches) return;

    var ctx = cv.getContext("2d");
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var traces = [];
    var raf = null;
    var tick = 0;
    var col = { a: "#ff6fa5", b: "#e8c07d" };

    function readColours() {
      var cs = getComputedStyle(document.documentElement);
      col.a = cs.getPropertyValue("--accent").trim() || col.a;
      col.b = cs.getPropertyValue("--accent-2").trim() || col.b;
    }

    /* Një gjurmë: nis diku në rrjetë dhe ecën me kthesa 90°. */
    function makeTrace(w, h, grid) {
      var pts = [];
      var x = Math.round((Math.random() * w) / grid) * grid;
      var y = Math.round((Math.random() * h) / grid) * grid;
      var horiz = Math.random() < 0.5;
      var dir = Math.random() < 0.5 ? 1 : -1;
      var legs = 4 + Math.floor(Math.random() * 5);

      pts.push({ x: x, y: y });

      for (var i = 0; i < legs; i++) {
        var span = (2 + Math.floor(Math.random() * 5)) * grid * dir;
        if (horiz) x += span; else y += span;

        // Brenda kornizës: po doli, kthehu nga ana tjetër.
        if (x < 0 || x > w) { dir = -dir; x = Math.min(Math.max(x, 0), w); }
        if (y < 0 || y > h) { dir = -dir; y = Math.min(Math.max(y, 0), h); }

        pts.push({ x: x, y: y });
        horiz = !horiz;
        if (Math.random() < 0.35) dir = -dir;
      }

      // Gjatësitë kumulative, që drita të ecë me shpejtësi të njëjtë kudo.
      var acc = [0];
      var total = 0;
      for (var k = 1; k < pts.length; k++) {
        total += Math.abs(pts[k].x - pts[k - 1].x) + Math.abs(pts[k].y - pts[k - 1].y);
        acc.push(total);
      }
      if (total < grid) return null;

      return {
        pts: pts,
        acc: acc,
        len: total,
        head: Math.random() * total,
        speed: (0.35 + Math.random() * 0.5) * dpr,
        gold: Math.random() < 0.35
      };
    }

    function at(tr, d) {
      var a = tr.acc;
      for (var i = 1; i < a.length; i++) {
        if (d <= a[i]) {
          var t = (d - a[i - 1]) / (a[i] - a[i - 1] || 1);
          var p = tr.pts[i - 1], q = tr.pts[i];
          return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t };
        }
      }
      return tr.pts[tr.pts.length - 1];
    }

    function size() {
      cv.width = Math.floor(cv.clientWidth * dpr);
      cv.height = Math.floor(cv.clientHeight * dpr);
      var grid = 54 * dpr;
      var n = Math.min(18, Math.max(6, Math.round((cv.width * cv.height) / (190000 * dpr))));
      traces = [];
      for (var i = 0; i < n; i++) {
        var tr = makeTrace(cv.width, cv.height, grid);
        if (tr) traces.push(tr);
      }
      readColours();
    }

    function drawStatic() {
      ctx.lineCap = "square";
      ctx.lineJoin = "miter";
      for (var i = 0; i < traces.length; i++) {
        var tr = traces[i];
        ctx.strokeStyle = tr.gold ? col.b : col.a;
        ctx.globalAlpha = 0.1;
        ctx.lineWidth = 1 * dpr;
        ctx.beginPath();
        ctx.moveTo(tr.pts[0].x, tr.pts[0].y);
        for (var k = 1; k < tr.pts.length; k++) ctx.lineTo(tr.pts[k].x, tr.pts[k].y);
        ctx.stroke();

        // Nyjet në çdo kthesë
        ctx.globalAlpha = 0.16;
        ctx.fillStyle = tr.gold ? col.b : col.a;
        for (var j = 0; j < tr.pts.length; j++) {
          ctx.beginPath();
          ctx.arc(tr.pts[j].x, tr.pts[j].y, 2 * dpr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function drawPulse(tr) {
      var tail = 90 * dpr;
      var steps = 14;
      var c = tr.gold ? col.b : col.a;

      ctx.lineCap = "round";
      for (var i = 0; i < steps; i++) {
        var d0 = tr.head - (tail * i) / steps;
        var d1 = tr.head - (tail * (i + 1)) / steps;
        if (d1 < 0) break;
        var p = at(tr, d0), q = at(tr, d1);
        ctx.globalAlpha = 0.5 * (1 - i / steps);
        ctx.strokeStyle = c;
        ctx.lineWidth = 1.6 * dpr;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }

      // Koka, me shkëlqim
      var h = at(tr, tr.head);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = c;
      ctx.shadowColor = c;
      ctx.shadowBlur = 10 * dpr;
      ctx.beginPath();
      ctx.arc(h.x, h.y, 1.9 * dpr, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Nyja më e afërt ndizet kur drita i kalon pranë
      for (var k = 0; k < tr.pts.length; k++) {
        var dist = Math.abs(tr.acc[k] - tr.head);
        if (dist < 26 * dpr) {
          ctx.globalAlpha = 0.75 * (1 - dist / (26 * dpr));
          ctx.beginPath();
          ctx.arc(tr.pts[k].x, tr.pts[k].y, 3.4 * dpr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function frame() {
      if (++tick % 90 === 0) readColours();
      ctx.clearRect(0, 0, cv.width, cv.height);
      drawStatic();
      for (var i = 0; i < traces.length; i++) {
        var tr = traces[i];
        tr.head += tr.speed;
        if (tr.head > tr.len + 90 * dpr) tr.head = 0;
        drawPulse(tr);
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
      t = window.setTimeout(function () { size(); }, 200);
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
    wireCircuit();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
