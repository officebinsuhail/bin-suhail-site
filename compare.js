/* Compare tray and matrix — loaded only by the pages that use it (see the script tags in the page head). */
(function () {
  'use strict';
  var BS = window.BS;
  if (!BS) return;
  var $ = BS.$, $$ = BS.$$, esc = BS.esc, CATALOG = BS.CATALOG || [], BYID = BS.BYID || {};
  var WA = BS.WA, EMAIL = BS.EMAIL, FORM_EP = BS.FORM_EP, IC_PLAY = BS.IC_PLAY, track = BS.track;
  var boot = function () {
    if (!BS.openModal) return;
    var openModal = BS.openModal;
    /* ---------------- compare ---------------- */
    var tray = $('[data-tray]');
    if (tray) {
      var picked = [];
      var draw = function () {
        tray.hidden = !picked.length;
        $('[data-tray-items]', tray).innerHTML = picked.map(function (id) { var p = BYID[id]; return '<span class="tray__it"><img src="./assets/products/' + id + '.webp" alt="">' + esc(p.model) + '<button type="button" aria-label="Remove ' + esc(p.model) + '" data-tray-rm="' + id + '">×</button></span>'; }).join('');
        $('[data-tray-count]', tray).textContent = picked.length + ' / 3 selected';
        $$('[data-compare]').forEach(function (c) { c.checked = picked.indexOf(c.getAttribute('data-compare')) > -1; c.disabled = !c.checked && picked.length >= 3; });
        $('[data-tray-go]', tray).disabled = picked.length < 2;
      };
      document.addEventListener('change', function (e) {
        var c = e.target.closest('[data-compare]'); if (!c) return;
        var id = c.getAttribute('data-compare');
        if (c.checked && picked.indexOf(id) < 0 && picked.length < 3) picked.push(id);
        if (!c.checked) picked = picked.filter(function (x) { return x !== id; });
        draw();
      });
      tray.addEventListener('click', function (e) { var r = e.target.closest('[data-tray-rm]'); if (r) { picked = picked.filter(function (x) { return x !== r.getAttribute('data-tray-rm'); }); draw(); } });
      $('[data-tray-clear]', tray).addEventListener('click', function () { picked = []; draw(); });
      $('[data-tray-go]', tray).addEventListener('click', function () {
        var ps = picked.map(function (id) { return BYID[id]; });
        /* A model only links to a page when that page is actually linked from the collection. */
        var pageOf = function (p) { var a = document.querySelector('.pcard a[href="./' + p.id + '.html"]'); return a ? './' + p.id + '.html' : ''; };
        var rows = [['Brand', function (p) { return esc(p.brand); }], ['Category', function (p) { return esc(p.catName); }], ['Overview', function (p) { return esc(p.desc); }]];
        for (var k = 0; k < 3; k++) (function (k) { rows.push(['Highlight ' + (k + 1), function (p) { return esc(p.points[k] || '—'); }]); })(k);
        rows.push(['Product film', function (p) { return p.video ? '<button class="link" type="button" data-video="' + p.video + '" data-title="' + esc(p.brand + ' ' + p.model) + '">' + IC_PLAY + 'Watch</button>' : '—'; }]);
        var flat = function (html) { var t = document.createElement('div'); t.innerHTML = html; return (t.textContent || '').trim(); };
        var differs = function (fn) { var v = ps.map(function (p) { return flat(fn(p)); }); return v.some(function (x) { return x !== v[0]; }); };
        var d = document.createElement('div'); d.className = 'cmpt';
        d.innerHTML = '<p class="cmpt__note"><span class="cmpt__flag" aria-hidden="true"></span>Rows marked with a dot differ between these ' + ps.length + ' models.</p>' +
          '<table><thead><tr><th></th>' + ps.map(function (p) {
            var pg = pageOf(p);
            return '<th><img src="./assets/products/' + p.id + '.webp" alt=""><span>' + esc(p.brand) + '</span>' + esc(p.model) + (pg ? '<a class="cmpt__more" href="' + pg + '">Full details →</a>' : '') + '</th>';
          }).join('') + '</tr></thead><tbody>' +
          rows.map(function (r) {
            return '<tr' + (differs(r[1]) ? ' class="is-diff"' : '') + '><th scope="row">' + r[0] + '</th>' + ps.map(function (p) { return '<td>' + r[1](p) + '</td>'; }).join('') + '</tr>';
          }).join('') +
          '<tr><th></th>' + ps.map(function (p) { return '<td><a class="btn btn--maroon btn--sm" href="./contact.html?product=' + encodeURIComponent(p.brand + ' ' + p.model) + '&type=quote">Get quote</a></td>'; }).join('') + '</tr></tbody></table>' +
          '<div class="cmpt__acts"><button class="btn btn--line btn--sm" type="button" data-cmp-copy>Copy summary</button><a class="btn btn--line btn--sm" target="_blank" rel="noopener" data-cmp-wa>Send on WhatsApp</a></div>' +
          '<textarea class="cmpt__txt" data-cmp-txt readonly hidden rows="4" aria-label="Comparison summary"></textarea>';
        var summary = function () {
          return ['Comparison from Bin Suhail Office Equipment — ' + ps.map(function (p) { return p.brand + ' ' + p.model; }).join(' vs ')]
            .concat(rows.map(function (r) { return r[0] + ': ' + ps.map(function (p) { return flat(r[1](p)); }).join(' | '); })).join('\n');
        };
        $('[data-cmp-wa]', d).href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(summary());
        var txt = $('[data-cmp-txt]', d);
        $('[data-cmp-copy]', d).addEventListener('click', function () {
          var b = this, full = summary();
          txt.value = full;
          var say = function (m) { b.textContent = m; setTimeout(function () { b.textContent = 'Copy summary'; }, 2400); };
          var reveal = function () { txt.hidden = false; txt.focus(); txt.select(); say('Selected — press Ctrl+C'); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(full).then(function () { say('Copied'); }, reveal);
          else reveal();
        });
        openModal('Compare machines', d, 'cmp');
      });
    }
  };
  /* Deferred scripts run at readyState 'interactive', before DOMContentLoaded and
     before the core app.js wiring has built the modal. Wait for the event; its
     listener was registered by app.js first, so it runs first. */
  if (document.readyState === 'complete') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})();
