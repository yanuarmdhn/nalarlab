/* nalarlab theme toggle.
   Production: serve this file as /theme.js and reference it with
   <script src="/theme.js"></script> in <head> — the homepage CSP
   (script-src 'self' + analytics) allows same-origin scripts but
   not inline ones. It must stay a classic, render-blocking script
   in <head> so data-theme is set before first paint (no flash). */
(function () {
  var KEY = "nalarlab-theme";

  function storedTheme() {
    try {
      var value = window.localStorage.getItem(KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch (e) {
      return null;
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "light" ? "#ffffff" : "#14181d");
    }
    var button = document.getElementById("themeToggle");
    if (button) {
      var isLight = theme === "light";
      button.setAttribute("aria-pressed", isLight ? "true" : "false");
      button.setAttribute(
        "aria-label",
        isLight ? "Switch to dark theme" : "Switch to light theme"
      );
    }
  }

  var initial = storedTheme();
  if (!initial) {
    initial =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark";
  }
  applyTheme(initial);

  document.addEventListener("DOMContentLoaded", function () {
    applyTheme(document.documentElement.getAttribute("data-theme") || initial);
    var button = document.getElementById("themeToggle");
    if (!button) return;
    button.addEventListener("click", function () {
      var next =
        document.documentElement.getAttribute("data-theme") === "light"
          ? "dark"
          : "light";
      applyTheme(next);
      try {
        window.localStorage.setItem(KEY, next);
      } catch (e) {
        /* Private mode etc.: theme still applies for this page view. */
      }
    });
  });
})();
