/* Bin Suhail AI — chat widget. Live answers from the AI backend, with a local catalogue fallback. */
(function () {
  'use strict';
  /* Backend location. Same-origin by default so the widget works wherever the
     site is served: /api/chat is proxied by Netlify to the chat function in
     production and by the Python server in local development. Override only
     when the backend lives elsewhere (?api=https://host or BS_CHAT_API). */
  var API = (function () {
    try {
      var q = new URLSearchParams(window.location.search).get('api');
      if (q) return q.replace(/\/$/, '');
    } catch (e) {}
    return (window.BS_CHAT_API || '').replace(/\/$/, '');
  })();
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var CATALOG = window.BS_CATALOG || [], BYID = {};
  CATALOG.forEach(function (p) { BYID[p.id] = p; });
  var PHONE = '+971 4 2727 105', EMAIL = 'info@binsuhail.ae';
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var GREETING = 'Hello — I\'m **Bin Suhail AI**. I can recommend money counters, cash sorters, coin machines and printers from our catalogue, explain features, or help you book a quote, demo or service visit. What do you need?';

  function md(text) {
    var cards = [], actions = false;
    text = text.replace(/\[\[product:([a-z0-9\-]+)\]\]/g, function (m, id) {
      var p = BYID[id]; if (!p) return '';
      if (cards.indexOf(id) < 0) cards.push(id);
      return '\u0001' + id + '\u0001';
    }).replace(/\[\[action:quote\]\]/g, function () { actions = true; return 'the quote form'; });
    var h = esc(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\u0001([a-z0-9\-]+)\u0001/g, function (m, id) { var p = BYID[id]; return '<strong>' + esc(p.brand + ' ' + p.model) + '</strong>'; });
    var out = [], list = false;
    h.split(/\n/).forEach(function (l) {
      var b = l.match(/^\s*(?:[-*•]|\d+\.)\s+(.*)/);
      if (b) { if (!list) { out.push('<ul>'); list = true; } out.push('<li>' + b[1] + '</li>'); return; }
      if (list) { out.push('</ul>'); list = false; }
      if (l.trim()) out.push('<p>' + l + '</p>');
    });
    if (list) out.push('</ul>');
    var html = out.join('');
    if (cards.length) html += '<div class="chat__cards">' + cards.map(function (id) {
      var p = BYID[id];
      return '<button type="button" class="chat__card" data-chat-quick="' + id + '"><img src="./assets/products/' + id + '.webp" alt=""><span><small>' + esc(p.brand) + '</small>' + esc(p.model) + '</span></button>';
    }).join('') + '</div>';
    if (actions || /quot|price|demo|service visit|book/i.test(text)) html += '<div class="chat__acts"><a href="./contact.html?type=quote" class="btn btn--maroon btn--sm">Request a quote</a><a href="https://wa.me/971555791175" target="_blank" rel="noopener" class="btn btn--glass btn--sm">WhatsApp</a></div>';
    return html;
  }

  /* Offline fallback: keyword retrieval over the catalogue */
  function local(q) {
    var s = q.toLowerCase();
    if (/\bprice|\bcost|how much|quot|discount/.test(s)) return 'Prices depend on model, configuration and quantity, so our sales team prepares a tailored quotation — usually after a short call about your volumes. Use [[action:quote]] or call **' + PHONE + '**.';
    if (/service|repair|breakdown|maint|technician|amc/.test(s)) return 'We provide monthly service, preventive maintenance, detailed reporting and live support. **Breakdown calls are attended within 24 hours.** Book a visit with [[action:quote]] or call **' + PHONE + '**.';
    if (/where|address|location|office|visit/.test(s)) return 'We are at **Blue Titan Elite Business Building, Office A-63, 1st Floor, Next to Al Sindagha City Centre, Dubai, UAE**. Call **' + PHONE + '** or email **' + EMAIL + '** before visiting.';
    if (/brand|represent|authori|distribut|agent/.test(s)) return 'We supply G+D, Hitachi, Cassida, Yuting, Ribao, Chihua, BCASH, Brother and HP · TROY. We hold written authorisations as **sole UAE distributor of BCASH**, **UAE agent of Tay-Chian** and **legal UAE agent of Kaixun**.';
    var cat = /coin/.test(s) ? 'coin-counting' : /sort|fitness|pocket/.test(s) ? 'cash-sorting' : /bind|bundl|strap/.test(s) ? 'note-binding' : /print|micr|cheque|check/.test(s) ? 'printers' : /count|note|cash|money|currenc|counterfeit|detect/.test(s) ? 'cash-counting' : null;
    var words = s.split(/\W+/).filter(function (w) { return w.length > 2; });
    var scored = CATALOG.map(function (p) {
      var hay = (p.brand + ' ' + p.model + ' ' + p.desc + ' ' + p.points.join(' ')).toLowerCase(), sc = 0;
      words.forEach(function (w) { if (hay.indexOf(w) > -1) sc += 1; });
      if (cat && p.cat === cat) sc += 3;
      return { p: p, sc: sc };
    }).filter(function (x) { return x.sc > 0; }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 3);
    if (!scored.length) return 'I can help with money counters, cash sorters, coin machines, binding machines and printers. Tell me your daily volume, currencies and whether you need counterfeit detection — or call **' + PHONE + '**.';
    return 'Here are models from our catalogue that match:\n' + scored.map(function (x) { return '- [[product:' + x.p.id + ']] — ' + x.p.desc; }).join('\n') + '\n\nFor a confirmed recommendation and price, use [[action:quote]].';
  }

  function boot() {
    var box = $('[data-chat]'); if (!box) return;
    var log = $('[data-chat-log]'), form = $('[data-chat-form]'), input = $('[data-chat-input]'), chipsWrap = $('[data-chat-chips]'), fab = $('[data-chat-toggle]');
    var store = window.BS_STORE || { get: function () { return null; }, set: function () {} };
    var hist = []; try { hist = JSON.parse(store.get('bs_chat') || '[]'); } catch (e) {}
    var busy = false;
    /* The static host has no /api/chat; after one 404/405 stop retrying it for the
       rest of the session and answer straight from the catalogue index. */
    var apiDead = false;
    var CAT_NOTE = '\n\nFrom our catalogue — our team can confirm model specifics on WhatsApp.';

    /* ---- handoff: carry the conversation to a human channel ---- */
    var WA = '971555791175';
    function plain(s) {
      return String(s)
        .replace(/\[\[product:([a-z0-9\-]+)\]\]/g, function (m, id) { var p = BYID[id]; return p ? p.brand + ' ' + p.model : ''; })
        .replace(/\[\[action:quote\]\]/g, 'request a quote')
        .replace(/\*\*/g, '').replace(/\u0001/g, '');
    }
    function transcript() {
      var msgs = hist.slice(-6).filter(function (m) { return m && m.content; });
      var t = msgs.map(function (m) { return (m.role === 'user' ? 'Me' : 'Assistant') + ': ' + plain(m.content); }).join('\n\n');
      return t.length > 1200 ? t.slice(0, 1197) + '…' : t;
    }
    function handoff() {
      var body = 'Hello Bin Suhail,\n\nI was using the assistant on your website.\n\n' + transcript() + '\n\n— sent from the website chat';
      var wa = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(body);
      var mail = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Website chat enquiry') + '&body=' + encodeURIComponent(body);
      return '<div class="chat__handoff"><span>Continue with our team</span>' +
        '<a class="btn btn--maroon btn--sm" href="' + wa + '" target="_blank" rel="noopener">WhatsApp</a>' +
        '<a class="btn btn--glass btn--sm" href="' + mail + '">Email this chat</a></div>';
    }

    function bubble(role, text, live) {
      var d = document.createElement('div'); d.className = 'msg msg--' + (role === 'user' ? 'me' : 'ai');
      d.innerHTML = role === 'user' ? '<p>' + esc(text) + '</p>' : md(text) + (live ? handoff() : '');
      log.appendChild(d); if (live && role !== 'user') d.classList.add('is-new');
      log.scrollTop = (live && role !== 'user') ? Math.max(0, d.offsetTop - 12) : log.scrollHeight; return d;
    }
    function render() {
      log.innerHTML = ''; bubble('assistant', GREETING);
      hist.forEach(function (m) { bubble(m.role, m.content); });
      chipsWrap.hidden = hist.length > 0;
    }
    function save() { store.set('bs_chat', JSON.stringify(hist.slice(-20))); }
    function open() { if (window.bsTrack) window.bsTrack('chat_open'); box.hidden = false; requestAnimationFrame(function () { box.classList.add('is-open'); }); fab.setAttribute('aria-expanded', 'true'); document.body.classList.add('chat-on'); if (!log.childNodes.length) render(); setTimeout(function () { input.focus(); }, 200); }
    function close() { box.classList.remove('is-open'); fab.setAttribute('aria-expanded', 'false'); document.body.classList.remove('chat-on'); setTimeout(function () { box.hidden = true; }, 300); }

    function send(text) {
      text = (text || '').trim(); if (!text || busy) return;
      if (box.hidden) open();
      busy = true; chipsWrap.hidden = true;
      hist.push({ role: 'user', content: text }); bubble('user', text, true); save();
      if (window.bsTrack) window.bsTrack('chat_message', { chars: text.length });
      var t = document.createElement('div'); t.className = 'msg msg--ai msg--typing'; t.innerHTML = '<span></span><span></span><span></span>'; log.appendChild(t); log.scrollTop = log.scrollHeight;
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var to = setTimeout(function () { if (ctrl) ctrl.abort(); }, 25000);
      var finish = function (reply) {
        clearTimeout(to); t.remove();
        hist.push({ role: 'assistant', content: reply }); bubble('assistant', reply, true); save(); busy = false;
      };
      if (apiDead) { finish(local(text) + CAT_NOTE); return; }
      fetch(API + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
        body: JSON.stringify({ messages: hist.slice(-10) }), signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) {
          if (r.status === 404 || r.status === 405) apiDead = true;
          return r.json().then(function (j) { if (!r.ok || !j.reply) throw new Error('bad'); return j.reply; });
        })
        .catch(function () { return local(text) + CAT_NOTE; })
        .then(finish);
    }

    fab.addEventListener('click', function () { box.hidden ? open() : close(); });
    $$('[data-chat-close]').forEach(function (b) { b.addEventListener('click', close); });
    $$('[data-chat-open]').forEach(function (b) { b.addEventListener('click', function () { if (window.BS_CLOSE_PAL) window.BS_CLOSE_PAL(); open(); }); });
    $$('[data-chat-ask]').forEach(function (b) { b.addEventListener('click', function () { open(); send(b.getAttribute('data-chat-ask')); }); });
    $$('button', chipsWrap).forEach(function (b) { b.addEventListener('click', function () { send(b.textContent); }); });
    form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value; input.value = ''; input.style.height = ''; send(v); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); } });
    input.addEventListener('input', function () { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 120) + 'px'; });
    log.addEventListener('click', function (e) { var c = e.target.closest('[data-chat-quick]'); if (c && window.BS_QUICK) window.BS_QUICK(c.getAttribute('data-chat-quick')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden && document.activeElement && box.contains(document.activeElement)) close(); });
    if (hist.length) render();
    // gentle nudge after a while on the page (once per visit)
    if (!store.get('bs_nudged')) setTimeout(function () { if (box.hidden) { fab.classList.add('is-nudge'); store.set('bs_nudged', '1'); setTimeout(function () { fab.classList.remove('is-nudge'); }, 6000); } }, 9000);
  }
  /* app.js loads this file when the page is idle, which can be after DOMContentLoaded. */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
