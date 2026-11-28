/* modern.js — progressive enhancement only. No dependency on the site's own
   scripts, and every feature is applied only where the browser supports it. */
(function () {
  "use strict";

  // 1. Speculation Rules: prerender top-level navigation so page changes feel
  //    instant in Chromium browsers. Falls back silently everywhere else.
  try {
    if (HTMLScriptElement.supports && HTMLScriptElement.supports("speculationrules")) {
      var rules = {
        prerender: [
          {
            source: "document",
            where: {
              and: [
                { href_matches: "/*" },
                { not: { href_matches: "/*#" } },
                { not: { selector_matches: "[data-no-prerender]" } },
                { not: { selector_matches: "a[target]" } }
              ]
            },
            eagerness: "moderate"
          }
        ]
      };
      var el = document.createElement("script");
      el.type = "speculationrules";
      el.textContent = JSON.stringify(rules);
      document.head.appendChild(el);
    }
  } catch (_e) {}

  // 2. Mark the current year in any [data-year] slot (footers).
  var y = String(new Date().getFullYear());
  document.querySelectorAll("[data-year]").forEach(function (node) {
    if (!node.textContent || node.textContent.trim() === "") node.textContent = y;
  });

  // 3. View-transition-safe back navigation: browsers that restore from cache
  //    can leave the page mid-transition; this clears the transient state.
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) document.documentElement.style.removeProperty("view-transition-name");
  });
})();
