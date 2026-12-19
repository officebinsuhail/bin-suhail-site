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
  /* CRM relay: the Netlify function at /api/lead posts the enquiry into Bitrix24.
     It is optional — on hosts without functions (GitHub Pages) the same-origin
     call fails and the form falls back to the email relay above, so an enquiry
     is never lost. Point it elsewhere with window.BS_LEAD_ENDPOINT. */
  var LEAD_EP = window.BS_LEAD_ENDPOINT || (window.BS_LEAD_ENABLED === false ? '' : 'api/lead');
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
    BS.openModal = openModal;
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

  });

  /* Shared handles for the page-feature scripts (finder, compare, form). */
  var BS = window.BS = window.BS || {};
  BS.$ = $; BS.$$ = $$; BS.esc = esc; BS.CATALOG = CATALOG; BS.BYID = BYID; BS.WA = WA;
  BS.EMAIL = EMAIL; BS.FORM_EP = FORM_EP; BS.LEAD_EP = LEAD_EP; BS.ICON = ICON; BS.IC_PLAY = IC_PLAY; BS.track = track;
  BS.store = store; BS.REDUCED = REDUCED;

  /* ---------------- 3D viewer ----------------
     The module and its three.js import are fetched only when the section nears the
     viewport, so the home page pays nothing for it on first load. */
  document.addEventListener('DOMContentLoaded', function () {
    var v3d = $('[data-v3d]');
    if (!v3d) return;
    var loaded = false;
    var load = function () {
      if (loaded) return; loaded = true;
      var s = document.createElement('script');
      s.type = 'module'; s.src = './viewer3d.js'; s.setAttribute('data-v3d-lazy', '');
      document.head.appendChild(s);
    };
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-v3d-load]')) load();
    }, true);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { io.disconnect(); load(); }
      }, { rootMargin: '700px' });
      io.observe(v3d);
    } else load();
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
