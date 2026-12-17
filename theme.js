/* nalarlab theme toggle.
   Production: serve this file as /theme.js and reference it with
   <script src="/theme.js"></script> in <head> — the homepage CSP
   (script-src 'self' + analytics) allows same-origin scripts but
   not inline ones. It must stay a classic, render-blocking script
   in <head> so data-theme is set before first paint (no flash).

   Cross-subdomain sync: the choice is stored in a cookie scoped to
   .nalarlab.loc.cc so nalarlab.loc.cc, qa.nalarlab.loc.cc and
   it.nalarlab.loc.cc follow each other. On load the priority is
   cookie > localStorage > prefers-color-scheme. Toggling writes
   both the cookie and localStorage; an existing localStorage choice
   with no cookie yet is migrated into the cookie on load so a theme
   picked before this sync existed still carries to the playgrounds.
   In preview (non-nalarlab origin) the cookie write simply does not
   stick and localStorage keeps the toggle working as before. */
(function () {
  var KEY = "nalarlab-theme";

  function validTheme(value) {
    return value === "light" || value === "dark" ? value : null;
  }

  function cookieTheme() {
    try {
      var parts = document.cookie ? document.cookie.split(";") : [];
      for (var i = 0; i < parts.length; i++) {
        var part = parts[i].trim();
        if (part.indexOf(KEY + "=") === 0) {
          return validTheme(decodeURIComponent(part.slice(KEY.length + 1)));
        }
      }
    } catch (e) {
      /* fall through to localStorage */
    }
    return null;
  }

  function storedTheme() {
    try {
      return validTheme(window.localStorage.getItem(KEY));
    } catch (e) {
      return null;
    }
  }

  function writeCookie(theme) {
    try {
      document.cookie =
        KEY + "=" + theme +
        "; domain=.nalarlab.loc.cc; path=/; max-age=31536000; SameSite=Lax; Secure";
    } catch (e) {
      /* Preview origin etc.: localStorage still applies for this site. */
    }
  }

  function writeStored(theme) {
    try {
      window.localStorage.setItem(KEY, theme);
    } catch (e) {
      /* Private mode etc.: theme still applies for this page view. */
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

  var fromCookie = cookieTheme();
  var fromStorage = storedTheme();
  var initial = fromCookie || fromStorage;
  if (fromCookie) {
    /* Keep this origin's localStorage in step with the shared cookie. */
    if (fromStorage !== fromCookie) writeStored(fromCookie);
  } else if (fromStorage) {
    /* Migrate a pre-sync choice so the playgrounds pick it up. */
    writeCookie(fromStorage);
  }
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
      writeCookie(next);
      writeStored(next);
    });
  });
})();
