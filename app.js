(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EMAIL = 'binsuoe1@emirates.net.ae', WA = '971555791175';
  var CATALOG = window.BS_CATALOG || [];
  var BYID = {}; CATALOG.forEach(function (p) { BYID[p.id] = p; });
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ICON = function (d) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; };
  var IC_CHECK = ICON('<path d="m5 12 4.5 4.5L19 7"/>'), IC_PLAY = ICON('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>'),
      IC_ARROW = ICON('<path d="M5 12h14M13 6l6 6-6 6"/>');

  /* ---- per-visit store: kept in the tab (window.name) so choices last for this visit only ---- */
  var mem = {};
  var store = {
    get: function (k) {
      if (k in mem) return mem[k];
      try { var o = JSON.parse(window.name || '{}'); return o && o[k] != null ? o[k] : null; } catch (e) { return null; }
    },
    set: function (k, v) {
      mem[k] = v;
      try { var o = {}; try { o = JSON.parse(window.name || '{}') || {}; } catch (e) {} o[k] = v; window.name = JSON.stringify(o); } catch (e) {}
    }
  };
  window.BS_STORE = store;

  document.addEventListener('DOMContentLoaded', function () {
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

    /* header */
    var hdr = $('[data-hdr]'), top = $('[data-top]');
    var onScroll = function () {
      if (hdr) hdr.classList.toggle('is-scrolled', scrollY > 30);
      if (top) top.classList.toggle('is-on', scrollY > 900);
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    if (top) top.addEventListener('click', function () { scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }); });

    /* mobile nav */
    var nav = $('[data-nav]'), tog = $('[data-nav-toggle]');
    var setNav = function (open) {
      if (!nav) return;
      nav.classList.toggle('is-open', open); document.body.classList.toggle('nav-open', open);
      tog.setAttribute('aria-expanded', open ? 'true' : 'false'); tog.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    if (tog) tog.addEventListener('click', function () { setNav(!nav.classList.contains('is-open')); });
    if (nav) $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });

    /* ---------------- cookie banner: asked on every visit ---------------- */
    var ck = $('[data-cookie]');
    var choose = function (v) {
      store.set('bs_consent', v);
      try { document.cookie = 'bs_consent=' + v + '; path=/; SameSite=Lax'; } catch (e) {}
      ck.classList.add('is-out'); setTimeout(function () { ck.hidden = true; ck.classList.remove('is-out'); }, 400);
      document.documentElement.setAttribute('data-consent', v);
    };
    if (ck) {
      var prev = store.get('bs_consent');
      if (prev) document.documentElement.setAttribute('data-consent', prev);
      else setTimeout(function () { ck.hidden = false; $('[data-cookie-accept]', ck).focus({ preventScroll: true }); }, 900);
      $('[data-cookie-accept]', ck).addEventListener('click', function () { choose('all'); });
      $('[data-cookie-essential]', ck).addEventListener('click', function () { choose('essential'); });
      $$('[data-cookie-settings]').forEach(function (b) { b.addEventListener('click', function () { ck.hidden = false; }); });
    }

    /* ---------------- modal ---------------- */
    var modal = $('[data-modal]'), mbody = $('[data-modal-body]'), mtitle = $('[data-modal-title]'), lastFocus = null;
    var openModal = function (title, node, kind) {
      lastFocus = document.activeElement;
      mbody.innerHTML = ''; mbody.appendChild(node); mtitle.textContent = title;
      modal.className = 'modal' + (kind ? ' modal--' + kind : '');
      modal.hidden = false; document.body.classList.add('is-locked');
      $('.modal__x', modal).focus();
    };
    var closeModal = function () {
      if (!modal || modal.hidden) return;
      var v = $('video', mbody); if (v) v.pause();
      mbody.innerHTML = ''; modal.hidden = true; document.body.classList.remove('is-locked');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    window.BS_CLOSE_MODAL = closeModal;
    $$('[data-modal-close]', modal).forEach(function (b) { b.addEventListener('click', closeModal); });

    var videoNode = function (key) {
      var v = document.createElement('video');
      v.controls = true; v.autoplay = true; v.playsInline = true; v.preload = 'auto';
      v.poster = './assets/video/' + (key === 'showreel' ? 'showreel-poster' : key) + '.jpg';
      v.src = './assets/video/' + key + '.mp4';
      if (key === 'showreel') { v.muted = true; v.loop = true; }
      return v;
    };
    var quickView = function (id) {
      var p = BYID[id]; if (!p) return;
      var name = p.brand + ' ' + p.model, q = encodeURIComponent(name);
      var d = document.createElement('div'); d.className = 'qv';
      d.innerHTML = '<div class="qv__stage"><img src="./assets/products/' + p.id + '.webp" alt="' + esc(name) + '"></div>' +
        '<div class="qv__info"><p class="eyebrow">' + esc(p.brand) + ' · ' + esc(p.catName) + '</p><h3>' + esc(p.model) + '</h3><p class="qv__desc">' + esc(p.desc) + '</p>' +
        '<ul class="ticks">' + p.points.map(function (x) { return '<li>' + IC_CHECK + '<span>' + esc(x) + '</span></li>'; }).join('') + '</ul>' +
        '<div class="row-btns"><a class="btn btn--maroon" href="./contact.html?product=' + q + '&type=quote">Get a quote</a><a class="btn btn--glass" href="./contact.html?product=' + q + '&type=demo">Book a demo</a>' +
        '<a class="btn btn--glass" target="_blank" rel="noopener" href="https://wa.me/' + WA + '?text=' + encodeURIComponent('Hello Bin Suhail, I am interested in the ' + name + '.') + '">WhatsApp</a></div>' +
        (p.video ? '<div class="qv__video"><p class="eyebrow">Product film</p></div>' : '') + '</div>';
      if (p.video) { var v = videoNode(p.video); v.autoplay = false; v.preload = 'metadata'; $('.qv__video', d).appendChild(v); }
      openModal(name, d, 'qv');
    };
    window.BS_QUICK = quickView;

    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-video],[data-lightbox],[data-quick]');
      if (!t) return;
      e.preventDefault();
      if (t.hasAttribute('data-video')) {
        var v = videoNode(t.getAttribute('data-video'));
        openModal(t.getAttribute('data-title') || 'Video', v, 'video');
        var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
      } else if (t.hasAttribute('data-lightbox')) {
        var im = document.createElement('img'); im.src = t.getAttribute('data-lightbox'); im.alt = t.getAttribute('data-title') || '';
        openModal(t.getAttribute('data-title') || 'Document', im, 'doc');
      } else quickView(t.getAttribute('data-quick'));
    });

    /* ---------------- command palette ---------------- */
    var pal = $('[data-palette]'), pin = $('[data-palette-input]'), plist = $('[data-palette-list]'), sel = 0;
    var PAGES = [['Home', 'index.html'], ['Products', 'products.html'], ['Video gallery', 'videos.html'], ['Services', 'services.html'],
      ['About & credentials', 'about.html'], ['Contact & quote', 'contact.html'], ['Book a service visit', 'contact.html?type=service'],
      ['Book a product demo', 'contact.html?type=demo'], ['Privacy policy', 'privacy.html'], ['Cookie policy', 'cookies.html']];
    var renderPal = function () {
      var q = pin.value.trim().toLowerCase(), items = [];
      CATALOG.forEach(function (p) {
        var hay = (p.brand + ' ' + p.model + ' ' + p.catName + ' ' + p.desc).toLowerCase();
        if (!q || hay.indexOf(q) > -1) items.push({ k: 'p', p: p });
      });
      PAGES.forEach(function (g) { if (!q || g[0].toLowerCase().indexOf(q) > -1) items.push({ k: 'g', g: g }); });
      items = items.slice(0, q ? 12 : 9); sel = 0;
      plist.innerHTML = items.length ? items.map(function (it, i) {
        if (it.k === 'p') return '<li role="option"><button type="button" data-pal-quick="' + it.p.id + '"><img src="./assets/products/' + it.p.id + '.webp" alt=""><span><strong>' + esc(it.p.brand + ' ' + it.p.model) + '</strong><small>' + esc(it.p.catName) + '</small></span>' + IC_ARROW + '</button></li>';
        return '<li role="option"><a href="./' + it.g[1] + '"><span class="palette__pg">' + IC_ARROW + '</span><span><strong>' + esc(it.g[0]) + '</strong><small>Page</small></span></a></li>';
      }).join('') : '<li class="palette__none">No matches — try another word, or ask our AI assistant.</li>';
      mark();
    };
    var mark = function () { $$('li > *', plist).forEach(function (el, i) { el.classList.toggle('is-sel', i === sel); }); };
    var openPal = function () { pal.hidden = false; document.body.classList.add('is-locked'); pin.value = ''; renderPal(); setTimeout(function () { pin.focus(); }, 30); };
    var closePal = function () { if (pal.hidden) return; pal.hidden = true; document.body.classList.remove('is-locked'); };
    window.BS_CLOSE_PAL = closePal;
    $$('[data-palette-open]').forEach(function (b) { b.addEventListener('click', openPal); });
    $$('[data-palette-close]').forEach(function (b) { b.addEventListener('click', closePal); });
    if (pin) {
      pin.addEventListener('input', renderPal);
      pin.addEventListener('keydown', function (e) {
        var els = $$('li > *', plist).filter(function (x) { return x.tagName !== 'LI'; });
        if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, els.length - 1); mark(); e.preventDefault(); }
        if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); mark(); e.preventDefault(); }
        if (e.key === 'Enter' && els[sel]) { els[sel].click(); e.preventDefault(); }
      });
      plist.addEventListener('click', function (e) { var b = e.target.closest('[data-pal-quick]'); if (b) { closePal(); quickView(b.getAttribute('data-pal-quick')); } });
    }

    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? openPal() : closePal(); }
      if (e.key === 'Escape') { closeModal(); closePal(); setNav(false); }
    });

    /* ---------------- background videos ---------------- */
    var bgVids = $$('video[autoplay]');
    if ('IntersectionObserver' in window) {
      var vio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (REDUCED) { e.target.pause(); return; }
          if (e.isIntersecting) { var p = e.target.play(); if (p && p.catch) p.catch(function () {}); } else e.target.pause();
        });
      }, { threshold: 0.15 });
      bgVids.forEach(function (v) { vio.observe(v); });
    }

    /* spotlight tabs */
    var tabs = $$('[data-spot]');
    var playPanel = function (i) {
      $$('[data-spot-panel]').forEach(function (p) {
        var on = p.getAttribute('data-spot-panel') === String(i); p.hidden = !on;
        var v = $('video', p); if (!v) return;
        if (on) { if (!v.src && v.dataset.src) v.src = v.dataset.src + '#t=30'; if (!REDUCED) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } }
        else v.pause();
      });
      tabs.forEach(function (t) { t.setAttribute('aria-selected', t.getAttribute('data-spot') === String(i) ? 'true' : 'false'); });
    };
    if (tabs.length) {
      tabs.forEach(function (t) { t.addEventListener('click', function () { playPanel(t.getAttribute('data-spot')); }); });
      var stg = $('.spot__stage');
      new IntersectionObserver(function (es) {
        var cur = $('[data-spot-panel]:not([hidden]) video');
        if (es[0].isIntersecting) { if (!cur.src) playPanel($('[data-spot][aria-selected="true"]').getAttribute('data-spot')); else if (!REDUCED) cur.play().catch(function () {}); }
        else if (cur) cur.pause();
      }, { threshold: 0.3 }).observe(stg);
    }

    /* video durations */
    $$('[data-dur]').forEach(function (el) {
      var v = document.createElement('video'); v.preload = 'metadata'; v.muted = true;
      v.src = './assets/video/' + el.getAttribute('data-dur') + '.mp4';
      v.addEventListener('loadedmetadata', function () {
        var s = Math.round(v.duration); if (!isFinite(s)) return;
        el.textContent = Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); v.removeAttribute('src'); v.load();
      });
    });

    /* ---------------- filters + search ---------------- */
    var bar = $('[data-filterbar]');
    if (bar) {
      var chips = $$('[data-filter]', bar), input = $('[data-search-input]'), empty = $('[data-empty]'), current = 'all';
      var apply = function () {
        var q = input ? input.value.trim().toLowerCase() : '', shown = 0;
        $$('[data-cat]').forEach(function (c) {
          var ok = (current === 'all' || c.getAttribute('data-cat') === current) && (!q || (c.getAttribute('data-search') || c.textContent.toLowerCase()).indexOf(q) > -1);
          c.hidden = !ok; if (ok) { shown++; c.classList.add('in'); }
        });
        $$('[data-group]').forEach(function (g) { g.hidden = !$$('[data-cat]:not([hidden])', g).length; });
        var also = $('#also'); if (also) also.hidden = current !== 'all' || !!q;
        if (empty) empty.hidden = shown > 0;
      };
      chips.forEach(function (ch) { ch.addEventListener('click', function () {
        current = ch.getAttribute('data-filter');
        chips.forEach(function (c) { c.setAttribute('aria-pressed', c === ch ? 'true' : 'false'); }); apply();
      }); });
      if (input) input.addEventListener('input', apply);
      var fromHash = function () {
        var h = location.hash.replace('#', ''), hc = chips.filter(function (c) { return c.getAttribute('data-filter') === h; })[0];
        if (hc) { hc.click(); var g = document.getElementById(h); if (g) setTimeout(function () { g.scrollIntoView(); }, 50); }
      };
      fromHash(); addEventListener('hashchange', fromHash);
      var qp = new URLSearchParams(location.search).get('p'); if (qp && BYID[qp]) setTimeout(function () { quickView(qp); }, 300);
    }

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
        var rows = [['Brand', function (p) { return esc(p.brand); }], ['Category', function (p) { return esc(p.catName); }], ['Overview', function (p) { return esc(p.desc); }]];
        for (var k = 0; k < 3; k++) (function (k) { rows.push(['Highlight ' + (k + 1), function (p) { return esc(p.points[k] || '—'); }]); })(k);
        rows.push(['Product film', function (p) { return p.video ? '<button class="link" type="button" data-video="' + p.video + '" data-title="' + esc(p.brand + ' ' + p.model) + '">' + IC_PLAY + 'Watch</button>' : '—'; }]);
        var d = document.createElement('div'); d.className = 'cmpt';
        d.innerHTML = '<table><thead><tr><th></th>' + ps.map(function (p) { return '<th><img src="./assets/products/' + p.id + '.webp" alt=""><span>' + esc(p.brand) + '</span>' + esc(p.model) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th>' + ps.map(function (p) { return '<td>' + r[1](p) + '</td>'; }).join('') + '</tr>'; }).join('') +
          '<tr><th></th>' + ps.map(function (p) { return '<td><a class="btn btn--maroon btn--sm" href="./contact.html?product=' + encodeURIComponent(p.brand + ' ' + p.model) + '&type=quote">Get quote</a></td>'; }).join('') + '</tr></tbody></table>';
        openModal('Compare machines', d, 'cmp');
      });
    }

    /* ---------------- contact form ---------------- */
    var form = $('[data-form]');
    if (form) {
      var params = new URLSearchParams(location.search);
      if (params.get('product')) form.product.value = params.get('product');
      var tp = params.get('type'); if (tp && form.querySelector('[name=type][value="' + tp + '"]')) form.querySelector('[name=type][value="' + tp + '"]').checked = true;
      if (tp === 'service') form.category.value = 'Service or maintenance';
      var cfgText = params.get('config') || '';
      if (!cfgText && params.get('product')) { try { cfgText = sessionStorage.getItem('bs-config') || ''; if (cfgText.indexOf(params.get('product')) < 0) cfgText = ''; } catch (e) {} }
      if (cfgText) {
        form.configuration.value = cfgText;
        var cbox = $('[data-form-cfg]'); $('pre', cbox).textContent = cfgText; cbox.hidden = false;
        var want = /sorter|sorting/i.test(cfgText) ? /cash sorting/i : /money counting/i;
        var oc = Array.prototype.filter.call(form.category.options, function (o) { return want.test(o.value); })[0]; if (oc) form.category.value = oc.value;
      }
      if (params.get('sent') === '1') { $('[data-form-done]').hidden = false; }
      var label = function () { var v = (form.querySelector('[name=type]:checked') || {}).value; return v === 'demo' ? 'Product demo request' : v === 'service' ? 'Service visit request' : 'Quotation request'; };
      var lines = function () {
        return [label(), '', 'Name: ' + form.name.value.trim(), 'Company: ' + form.company.value.trim(), 'Email: ' + form.email.value.trim(), 'Phone: ' + form.phone.value.trim(),
          'Category: ' + (form.category.value || '-'), 'Product: ' + (form.product.value.trim() || '-'), '', form.message.value.trim()].concat(form.configuration.value ? ['', '— Configuration —', form.configuration.value] : []).join('\n');
      };
      var wa = $('[data-wa-form]');
      var syncWa = function () { wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hello Bin Suhail,\n' + lines()); };
      form.addEventListener('input', syncWa); form.addEventListener('change', syncWa); syncWa();
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true;
        ['name', 'email', 'phone'].forEach(function (n) {
          var f = form[n], v = f.value.trim();
          var bad = !v || (n === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) || (n === 'phone' && v.replace(/\D/g, '').length < 7);
          f.setAttribute('aria-invalid', bad ? 'true' : 'false'); if (bad) ok = false;
        });
        var cb = form.consent; cb.closest('label').classList.toggle('is-bad', !cb.checked); if (!cb.checked) ok = false;
        $('[data-form-err]').hidden = ok;
        if (!ok) { var first = $('[aria-invalid="true"]', form) || cb; first.focus(); return; }
        var subj = label() + (form.product.value.trim() ? ' — ' + form.product.value.trim() : '') + ' — ' + (form.company.value.trim() || form.name.value.trim());
        var href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(lines());
        $('[data-mailto]').href = href;
        var btn = $('button[type=submit]', form); btn.disabled = true; btn.setAttribute('aria-busy', 'true');
        var done = function (sent) {
          btn.disabled = false; btn.removeAttribute('aria-busy');
          $('[data-form-done]').hidden = false;
          $('[data-form-done-title]').textContent = sent ? 'Thank you — your request has been received.' : 'Almost there.';
          $('[data-form-done-text]').hidden = !sent; $('[data-form-fallback]').hidden = sent;
          if (sent) { form.reset(); try { sessionStorage.removeItem('bs-config'); } catch (e) {} }
          $('[data-form-done]').scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
        // Post to the form's own action so it works under any base path —
        // 'fetch("/")' resolves to the domain root and misses Netlify Forms
        // entirely when the site is served from a subdirectory.
        fetch(form.action || location.pathname, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() })
          .then(function (r) { done(r.ok); }).catch(function () { done(false); });
      });
    }
  });
})();
