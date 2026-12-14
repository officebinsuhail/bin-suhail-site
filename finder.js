/* Product finder and service router — loaded only by the pages that use it (see the script tags in the page head). */
(function () {
  'use strict';
  var BS = window.BS;
  if (!BS) return;
  var $ = BS.$, $$ = BS.$$, esc = BS.esc, CATALOG = BS.CATALOG || [], BYID = BS.BYID || {};
  var WA = BS.WA, EMAIL = BS.EMAIL, FORM_EP = BS.FORM_EP, IC_PLAY = BS.IC_PLAY, track = BS.track;
  var boot = function () {
    /* ---------------- product finder ---------------- */
    var finder = $('[data-finder]');
    if (finder) {
      var fSteps = $$('[data-finder-steps] .finder__step'), fDots = $$('[data-finder-progress] .finder__dot');
      var fResults = $('[data-finder-results]'), fList = $('[data-finder-list]'), fAnswers = {}, fIndex = 0;
      /* Only phrases that actually appear in a machine's own catalogue copy are used,
         so the shortlist explains itself without inventing specifications. */
      var fWords = {
        volume: { low: ['compact', 'tabletop'], mid: ['per minute', 'branch'], high: ['per minute', 'pockets', 'branch'], vhigh: ['cash centre', 'throughput', 'pockets'], na: [] },
        currency: { mixed: ['mixed', 'multi-currency', 'currencies'], single: [], na: [] },
        detect: { yes: ['counterfeit', 'detection', 'detect', 'cis', 'uv'], no: [], unsure: [] }
      };
      var fBack = $('[data-finder-back]');
      var fShow = function (n) {
        if (n >= fSteps.length) {
          fSteps.forEach(function (s) { s.hidden = true; }); fResults.hidden = false;
          fDots.forEach(function (d) { d.classList.add('is-on'); }); fDraw();
          if (fBack) fBack.hidden = false; return;
        }
        fIndex = n; fSteps.forEach(function (s, i) { s.hidden = i !== n; }); fResults.hidden = true;
        fDots.forEach(function (d, i) { d.classList.toggle('is-on', i <= n); });
        if (fBack) fBack.hidden = n === 0;
      };
      var fLabels = { cat: 'Equipment', volume: 'Daily volume', currency: 'Currencies', detect: 'Counterfeit detection' };
      var fMatch = function (hay, w) {
        try { return new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(hay); }
        catch (e) { return hay.indexOf(w) > -1; }
      };
      var fDraw = function () {
        var phrases = [];
        ['currency', 'detect', 'volume'].forEach(function (k) {
          var a = fAnswers[k]; if (a) (fWords[k][a.val] || []).forEach(function (w) { phrases.push(w); });
        });
        var cat = fAnswers.cat && fAnswers.cat.val;
        var pool = CATALOG.filter(function (p) { return !cat || cat === 'all' || p.cat === cat; });
        var scored = pool.map(function (p) {
          var hay = (p.desc + ' ' + (p.points || []).join(' ')).toLowerCase(), why = [];
          phrases.forEach(function (w) { if (fMatch(hay, w)) why.push(w); });
          return { p: p, why: why };
        });
        scored.sort(function (a, b) { return b.why.length - a.why.length; });
        var cfg = ['Product finder answers'].concat(
          ['cat', 'volume', 'currency', 'detect'].map(function (k) { return fAnswers[k] ? (fLabels[k] + ': ' + fAnswers[k].label) : ''; }).filter(Boolean)
        ).join('\n');
        $('[data-finder-list]').innerHTML = scored.slice(0, 3).map(function (r) {
          var p = r.p, name = p.brand + ' ' + p.model;
          var why = r.why.length ? ('Why it fits: “' + r.why.slice(0, 3).join('”, “') + '”.') : 'One of the models listed in the category you chose.';
          return '<article class="finder__card"><img src="./assets/products/' + p.id + '.webp" alt="' + esc(name) + '" loading="lazy" width="600" height="600">' +
            '<h4>' + esc(name) + '</h4><p>' + esc(p.desc) + '</p><p class="finder__why">' + esc(why) + '</p>' +
            '<a class="btn btn--maroon btn--sm" href="./contact.html?type=quote&product=' + encodeURIComponent(name) + '&config=' + encodeURIComponent(cfg) + '">Get quote</a></article>';
        }).join('') || '<p class="finder__none">Nothing in that category. <a class="link" href="./contact.html">Ask our team</a> — we supply more than is listed here.</p>';
        var go = $('[data-finder-quote]');
        if (go) go.href = './contact.html?type=quote' + (scored[0] ? '&product=' + encodeURIComponent(scored[0].p.brand + ' ' + scored[0].p.model) : '') + '&config=' + encodeURIComponent(cfg);
      };
      finder.addEventListener('click', function (e) {
        var b = e.target.closest('[data-finder-opt]'); if (!b) return;
        var key = b.getAttribute('data-finder-opt');
        fAnswers[key] = { val: b.getAttribute('data-val'), label: b.textContent.trim() };
        $$('[data-finder-opt="' + key + '"]', finder).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        fShow(fIndex + 1);
      });
      if (fBack) fBack.addEventListener('click', function () { fShow(fResults.hidden ? Math.max(0, fIndex - 1) : fSteps.length - 1); });
      $('[data-finder-reset]').addEventListener('click', function () {
        fAnswers = {}; $$('[data-finder-opt]', finder).forEach(function (x) { x.removeAttribute('aria-pressed'); }); fShow(0);
        finder.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      fShow(0);
    }

    /* ---------------- service router ---------------- */
    var router = $('[data-srouter]');
    if (router) {
      var rSteps = $$('[data-srouter-steps] .finder__step'), rDots = $$('[data-srouter-progress] .finder__dot');
      var rRes = $('[data-srouter-results]'), rList = $('[data-srouter-list]'), rBack = $('[data-srouter-back]'), rAns = {}, rIdx = 0;
      /* Copy is taken from the service descriptions already on this page. */
      var SVC = {
        monthly: ['Monthly service', 'Comprehensive maintenance, software updates and proactive monitoring to catch issues early.'],
        breakdown: ['Breakdown & complaint calls', 'Swift repair of critical equipment — breakdown calls are attended within 24 hours.'],
        preventive: ['Preventive maintenance', 'Inspections and hardware checks that stop problems before they occur.'],
        reporting: ['Detailed reporting', 'Performance and maintenance history, so you can plan proactively.'],
        it: ['IT expert services', 'Skilled IT resources and technology for the wider office, not only the cash machines.'],
        corporate: ['Corporate solutions', 'A secure environment and streamlined processes across the organisation.'],
        live: ['Live support', 'Real-time technical help that keeps disruption to a minimum.']
      };
      var NEED = {
        down: ['breakdown', 'live'], prevent: ['preventive', 'monthly'], report: ['reporting', 'monthly'],
        it: ['it', 'live'], corporate: ['corporate', 'it'], unsure: ['monthly', 'preventive', 'live']
      };
      var rShow = function (n) {
        if (n >= rSteps.length) {
          rSteps.forEach(function (s) { s.hidden = true; }); rRes.hidden = false;
          rDots.forEach(function (d) { d.classList.add('is-on'); }); rDraw();
          if (rBack) rBack.hidden = false; return;
        }
        rIdx = n; rSteps.forEach(function (s, i) { s.hidden = i !== n; }); rRes.hidden = true;
        rDots.forEach(function (d, i) { d.classList.toggle('is-on', i <= n); });
        if (rBack) rBack.hidden = n === 0;
      };
      var rDraw = function () {
        var need = rAns.need ? rAns.need.val : 'unsure', when = rAns.when ? rAns.when.val : 'week';
        var ids = (NEED[need] || NEED.unsure).slice();
        if (when === 'now' && ids.indexOf('breakdown') < 0) ids.unshift('breakdown');
        if (when === 'plan' && ids.indexOf('preventive') < 0) ids.push('preventive');
        ids = ids.slice(0, 3);
        rList.innerHTML = ids.map(function (id) {
          return '<article class="finder__card"><h4>' + esc(SVC[id][0]) + '</h4><p>' + esc(SVC[id][1]) + '</p>' +
            '<button type="button" class="link" data-svc-jump="' + id + '">See it below ↓</button></article>';
        }).join('');
        $$('.svc[data-svc]').forEach(function (c) { c.classList.toggle('is-match', ids.indexOf(c.getAttribute('data-svc')) > -1); });
        var cfg = 'Service router answers\nNeeded: ' + (rAns.need ? rAns.need.label : '-') + '\nTimeframe: ' + (rAns.when ? rAns.when.label : '-');
        $('[data-srouter-go]').href = './contact.html?type=service&config=' + encodeURIComponent(cfg);
      };
      $$('[data-srouter-opt]', router).forEach(function (b) {
        b.addEventListener('click', function () {
          var key = b.getAttribute('data-srouter-opt');
          rAns[key] = { val: b.getAttribute('data-val'), label: b.textContent.trim() };
          $$('[data-srouter-opt="' + key + '"]', router).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          rShow(rIdx + 1);
        });
      });
      rList.addEventListener('click', function (e) {
        var b = e.target.closest('[data-svc-jump]'); if (!b) return;
        var card = $('.svc[data-svc="' + b.getAttribute('data-svc-jump') + '"]'); if (!card) return;
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      if (rBack) rBack.addEventListener('click', function () { rShow(rRes.hidden ? Math.max(0, rIdx - 1) : rSteps.length - 1); });
      $('[data-srouter-reset]').addEventListener('click', function () {
        rAns = {}; $$('.svc[data-svc]').forEach(function (c) { c.classList.remove('is-match'); });
        $$('[data-srouter-opt]', router).forEach(function (x) { x.removeAttribute('aria-pressed'); });
        rShow(0); router.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      rShow(0);
    }
  };
  /* Deferred scripts run at readyState 'interactive', before DOMContentLoaded and
     before the core app.js wiring has built the modal. Wait for the event; its
     listener was registered by app.js first, so it runs first. */
  if (document.readyState === 'complete') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})();
