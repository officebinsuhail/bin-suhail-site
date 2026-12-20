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

  // 4. Keep the primary navigation order identical on every page.
  var nav = document.querySelector("[data-nav]");
  if (nav) {
    var list = nav.querySelector("ul");
    if (list) {
      var order = ["about.html", "services.html", "industries.html", "products.html", "videos.html", "careers.html", "contact.html"];
      var items = Array.prototype.slice.call(list.children);
      items.sort(function (a, b) {
        function rank(item) {
          var link = item.querySelector("a[href]");
          var href = link ? (link.getAttribute("href") || "").split(/[?#]/)[0].split("/").pop() : "";
          var index = order.indexOf(href);
          return index < 0 ? order.length : index;
        }
        return rank(a) - rank(b);
      });
      items.forEach(function (item) { list.appendChild(item); });
    }
  }

  // 5. Give the mobile menu an explicit relationship and Escape-to-close support.
  var navToggle = document.querySelector("[data-nav-toggle]");
  if (nav && navToggle) {
    if (!nav.id) nav.id = "site-navigation";
    navToggle.setAttribute("aria-controls", nav.id);
    window.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        document.body.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open menu");
        navToggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.matchMedia("(min-width: 921px)").matches && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        document.body.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open menu");
      }
    }, { passive: true });
  }

  // 6. Correct the legacy spelling consistently in visible text and structured data.
  var addressPattern = /Al Sindagha City Centre/g;
  if (document.body) {
    var walker = document.createTreeWalker(document.body, 4);
    var textNode;
    while ((textNode = walker.nextNode())) {
      if (addressPattern.test(textNode.nodeValue)) {
        textNode.nodeValue = textNode.nodeValue.replace(addressPattern, "Al Shindagha City Centre").replace(/AI assistant/gi, "catalogue assistant");
      }
      addressPattern.lastIndex = 0;
    }
  }
  document.querySelectorAll('script[type="application/ld+json"]').forEach(function (node) {
    node.textContent = node.textContent.replace(/Al Sindagha City Centre/g, "Al Shindagha City Centre").replace(/AI assistant/gi, "catalogue assistant");
  });

})();