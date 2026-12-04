// Ndërrimi i temës: ruan zgjedhjen, por nis nga ajo e sistemit.
(function () {
  "use strict";

  var KEY = "enkelana-site-theme";
  var root = document.documentElement;

  function systemTheme() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function apply(theme) {
    if (theme === "light" || theme === "dark") {
      root.setAttribute("data-theme", theme);
    } else {
      root.removeAttribute("data-theme");
    }
  }

  var stored = null;
  try {
    stored = localStorage.getItem(KEY);
  } catch (e) {
    /* localStorage mund të jetë i bllokuar — s'prish punë */
  }
  apply(stored);

  function wire() {
    var btn = document.querySelector("[data-theme-toggle]");
    if (!btn) return;

    function label() {
      var current = root.getAttribute("data-theme") || systemTheme();
      btn.setAttribute(
        "aria-label",
        current === "dark" ? btn.dataset.labelLight : btn.dataset.labelDark
      );
    }

    label();

    btn.addEventListener("click", function () {
      var current = root.getAttribute("data-theme") || systemTheme();
      var next = current === "dark" ? "light" : "dark";
      apply(next);
      try {
        localStorage.setItem(KEY, next);
      } catch (e) {
        /* injoro */
      }
      label();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wire);
  } else {
    wire();
  }
})();
