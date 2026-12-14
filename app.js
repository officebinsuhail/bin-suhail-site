(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EMAIL = 'info@binsuhail.ae', WA = '971555791175';
  /* Static hosting cannot accept a POST, so the enquiry is relayed by a form service
     that emails it to the sales inbox. FormSubmit needs no account: the first
     submission triggers a one-off activation email, after which every enquiry is
     delivered. Swap the endpoint (or set window.BS_FORM_ENDPOINT) to use another
     relay without touching the rest of the form. */
  var FORM_EP = window.BS_FORM_ENDPOINT || 'https://formsubmit.co/ajax/' + EMAIL;
  var CONSENT_AGE = 15552000; /* 180 days */
  var cookieGet = function (k) {
    try {
      var m = document.cookie.match(new RegExp('(?:^|;\\s*)' + k + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : null;
    } catch (e) { return null; }
  };
  var CATALOG = window.BS_CATALOG || [];
  var BYID = {}; CATALOG.forEach(function (p) { BYID[p.id] = p; });
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ICON = function (d) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; };
  var IC_CHECK = ICON('<path d="m5 12 4.5 4.5L19 7"/>'), IC_PLAY = ICON('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>'),
      IC_ARROW = ICON('<path d="M5 12h14M13 6l6 6-6 6"/>');

  /* ---- store: localStorage, falling back to the tab (window.name) when storage is blocked ---- */
  var mem = {};
  var key = function (k) { return 'bs_' + String(k).replace(/^bs_/, ''); };
  var store = {
    get: function (k) {
      if (k in mem) return mem[k];
      try { var v = localStorage.getItem(key(k)); if (v != null) return v; } catch (e) {}
      try { var o = JSON.parse(window.name || '{}'); return o && o[k] != null ? o[k] : null; } catch (e) { return null; }
    },
    set: function (k, v) {
      mem[k] = v;
      try { localStorage.setItem(key(k), v); return; } catch (e) {}
      try { var o = {}; try { o = JSON.parse(window.name || '{}') || {}; } catch (e) {} o[k] = v; window.name = JSON.stringify(o); } catch (e) {}
    },
    del: function (k) { delete mem[k]; try { localStorage.removeItem(key(k)); } catch (e) {} }
  };
  window.BS_STORE = store;

  /* ---------------- analytics --------------
     The provider script is only fetched once a visitor has chosen "Accept all"
     AND a provider is configured here (or in window.BS_ANALYTICS before this
     script runs). Paste the identifier the provider gives you:
       plausible   -> your domain, e.g. 'binsuhail.ae'
       umami       -> the website id (a UUID) from Umami Cloud
       goatcounter -> your code, e.g. 'binsuhail' (binsuhail.goatcounter.com)
     Leave both empty and nothing is loaded: events stay in the browser. */
  var ANALYTICS = { provider: '', id: '' };
  var aOn = false, aLoaded = false, aQueue = [];
  var aSend = function (name, d) {
    try { if (window.plausible) window.plausible(name, { props: d }); } catch (e) {}
    try { if (window.umami && window.umami.track) window.umami.track(name, d); } catch (e) {}
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, event: true }); } catch (e) {}
  };
  var loadAnalytics = function () {
    var cfg = window.BS_ANALYTICS || ANALYTICS;
    var p = String(cfg.provider || '').toLowerCase(), id = String(cfg.id || '');
    if (!p || !id || aOn) return;
    var src = '', attrs = {};
    if (p === 'plausible') { src = 'https://plausible.io/js/script.js'; attrs['data-domain'] = id; }
    else if (p === 'umami') { src = 'https://cloud.umami.is/script.js'; attrs['data-website-id'] = id; }
    else if (p === 'goatcounter') { src = 'https://gc.zgo.at/count.js'; attrs['data-goatcounter'] = 'https://' + id + '.goatcounter.com/count'; }
    else return;
    var s = document.createElement('script');
    s.src = src; s.defer = true; s.async = true;
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) s.setAttribute(k, attrs[k]);
    /* Events raised while the script downloads are held, then replayed in order. */
    s.onload = function () {
      aLoaded = true;
      var q = aQueue; aQueue = [];
      q.forEach(function (e) { aSend(e[0], e[1]); });
    };
    aOn = true;
    document.head.appendChild(s);
  };

  /* ---------------- funnel measurement ----------------
     Emits to window.dataLayer, Plausible, Umami or GoatCounter when one of them is
     on the page, and to window.BS_ANALYTICS_ENDPOINT if it is set. Nothing leaves the
     browser unless the visitor chose "Accept all"; the last 40 events stay in
     localStorage (bs_events) so the wiring can be inspected in devtools. */
  var evlog = [];
  var track = window.bsTrack = function (name, props) {
    var d = { page: (location.pathname.split('/').pop() || 'index.html'), consent: document.documentElement.getAttribute('data-consent') || 'none' };
    if (props) for (var k in props) if (Object.prototype.hasOwnProperty.call(props, k)) d[k] = props[k];
    evlog.push({ name: name, props: d, at: new Date().toISOString() });
    try { localStorage.setItem('bs_events', JSON.stringify(evlog.slice(-40))); } catch (e) {}
    try { (window.dataLayer = window.dataLayer || []).push({ event: name, bs: d }); } catch (e) {}
    if (d.consent !== 'all') return false;
    if (aOn) {
      if (aLoaded) aSend(name, d);
      else if (aQueue.length < 40) aQueue.push([name, d]);
    }
    var ep = window.BS_ANALYTICS_ENDPOINT;
    if (ep) {
      try {
        var body = JSON.stringify({ name: name, props: d });
        if (navigator.sendBeacon) navigator.sendBeacon(ep, body);
        else fetch(ep, { method: 'POST', body: body, keepalive: true });
      } catch (e) {}
    }
    return true;
  };

  /* Fire once, when a results panel is actually shown. */
  var onReveal = function (el, fn) {
    if (!el) return;
    var fired = false;
    var check = function () { if (!fired && !el.hidden && el.offsetParent !== null) { fired = true; fn(); } };
    check();
    try { new MutationObserver(check).observe(el, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] }); } catch (e) {}
  };

  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    if (t.closest('a[href*="wa.me"]')) track('whatsapp_click', { from: (location.pathname.split('/').pop() || 'index.html') });
    if (t.closest('[data-tray-go]')) track('compare_open', { models: document.querySelectorAll('[data-compare]:checked').length });
    if (t.closest('[data-cmp-wa]')) track('compare_share', { channel: 'whatsapp' });
    if (t.closest('[data-cmp-copy]')) track('compare_share', { channel: 'copy' });
  }, true);

  document.addEventListener('DOMContentLoaded', function () {
    onReveal($('[data-finder-results]'), function () {
      track('finder_complete', { models: $$('#finder .finder__list .finder__card').length });
    });
    onReveal($('[data-srouter-results]'), function () {
      track('router_complete', { matched: $$('.svc.is-match').length });
    });
  });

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
    var dock = function () {
      var h = (ck && !ck.hidden) ? Math.round(ck.getBoundingClientRect().height + 14) : 0;
      document.documentElement.style.setProperty('--ck-dock', h + 'px');
    };
    var setCk = function (open) { ck.hidden = !open; document.body.classList.toggle('cookie-on', open); dock(); };
    var reflect = function (v) {
      document.documentElement.setAttribute('data-consent', v);
      if (v === 'all') loadAnalytics();
      $$('[data-cookie-accept], [data-cookie-essential]', ck).forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.hasAttribute('data-cookie-accept') ? v === 'all' : v === 'essential'));
      });
    };
    var choose = function (v) {
      store.set('bs_consent', v);
      store.set('bs_consent_at', new Date().toISOString());
      try { document.cookie = 'bs_consent=' + v + '; path=/; max-age=' + CONSENT_AGE + '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : ''); } catch (e) {}
      reflect(v);
      track('consent', { choice: v });
      ck.classList.add('is-out'); setTimeout(function () { setCk(false); ck.classList.remove('is-out'); }, 400);
      document.documentElement.setAttribute('data-consent', v);
    };
    if (ck) {
      /* The cookie outlives localStorage (cleared storage, Safari's script-storage
         limits), so it is the durable record and seeds the store when it is empty. */
      var prev = store.get('bs_consent') || cookieGet('bs_consent');
      if (prev) { store.set('bs_consent', prev); reflect(prev); }
      else setTimeout(function () { setCk(true); $('[data-cookie-accept]', ck).focus({ preventScroll: true }); }, 900);
      $('[data-cookie-accept]', ck).addEventListener('click', function () { choose('all'); });
      $('[data-cookie-essential]', ck).addEventListener('click', function () { choose('essential'); });
      $$('[data-cookie-settings]').forEach(function (b) { b.addEventListener('click', function () { setCk(true); }); });
      var rT; window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(dock, 120); });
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
        if (tp !== 'service') {
          var want = /sorter|sorting/i.test(cfgText) ? /cash sorting/i : /money counting/i;
          var oc = Array.prototype.filter.call(form.category.options, function (o) { return want.test(o.value); })[0]; if (oc) form.category.value = oc.value;
        }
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
        var waFail = $('[data-wa-send]');
        if (waFail) waFail.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hello Bin Suhail,\n' + lines());
        var btn = $('button[type=submit]', form); btn.disabled = true; btn.setAttribute('aria-busy', 'true');
        var done = function (sent) {
          btn.disabled = false; btn.removeAttribute('aria-busy');
          $('[data-form-done]').hidden = false;
          $('[data-form-done-title]').textContent = sent ? 'Thank you — your request has been received.' : 'Almost there.';
          $('[data-form-done-text]').hidden = !sent; $('[data-form-fallback]').hidden = sent;
          if (sent) { form.reset(); try { sessionStorage.removeItem('bs-config'); } catch (e) {} }
          $('[data-form-done]').scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
        /* Honeypot: a bot that fills the hidden field gets a success page and no send. */
        if (form.company_website && form.company_website.value) { done(true); return; }
        var fd = new FormData(form);
        fd.append('_subject', subj);
        fd.append('_template', 'table');
        /* So replying in the inbox answers the customer, not the company. */
        fd.append('_replyto', form.email.value.trim());
        fd.append('_captcha', 'false');
        track('quote_submit', { type: (form.querySelector('[name=type]:checked') || {}).value || 'quote' });
        fetch(FORM_EP, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
          .then(function (r) { return r.json().catch(function () { return {}; }); })
          .then(function (j) {
            var ok = !!(j && (j.success === 'true' || j.success === true));
            track(ok ? 'quote_sent' : 'quote_failed');
            done(ok);
          })
          .catch(function () { track('quote_failed'); done(false); });
      });
    }
  });

  /* ---------------- chat widget ----------------
     Its markup ships with every page, but the script is only fetched once the page
     is idle, so it never competes with the first paint. */
  var loadChat = function () {
    if (document.querySelector('script[data-chat-lazy]')) return;
    var s = document.createElement('script');
    s.src = './chat.js'; s.defer = true; s.setAttribute('data-chat-lazy', '');
    document.head.appendChild(s);
  };
  var whenIdle = window.requestIdleCallback ? function (f) { window.requestIdleCallback(f, { timeout: 2000 }); } : function (f) { setTimeout(f, 900); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { whenIdle(loadChat); });
  else whenIdle(loadChat);
})();
