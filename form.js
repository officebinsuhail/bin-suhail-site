/* Contact and quote form — loaded only by the pages that use it (see the script tags in the page head). */
(function () {
  'use strict';
  var BS = window.BS;
  if (!BS) return;
  var $ = BS.$, $$ = BS.$$, esc = BS.esc, CATALOG = BS.CATALOG || [], BYID = BS.BYID || {};
  var WA = BS.WA, EMAIL = BS.EMAIL, FORM_EP = BS.FORM_EP, IC_PLAY = BS.IC_PLAY, track = BS.track;
  var boot = function () {
    /* ---------------- contact form ---------------- */
    var form = $('[data-form]');
    if (form) {
      var field = function (name) { return form.elements.namedItem(name); };
      var params = new URLSearchParams(location.search);
      if (params.get('product')) field('product').value = params.get('product');
      var tp = params.get('type'); if (tp && form.querySelector('[name=type][value="' + tp + '"]')) form.querySelector('[name=type][value="' + tp + '"]').checked = true;
      if (tp === 'service') field('category').value = 'Service or maintenance';
      var cfgText = params.get('config') || '';
      if (!cfgText && params.get('product')) { try { cfgText = sessionStorage.getItem('bs-config') || ''; if (cfgText.indexOf(params.get('product')) < 0) cfgText = ''; } catch (e) {} }
      if (cfgText) {
        field('configuration').value = cfgText;
        var cbox = $('[data-form-cfg]'); $('pre', cbox).textContent = cfgText; cbox.hidden = false;
        if (tp !== 'service') {
          var want = /sorter|sorting/i.test(cfgText) ? /cash sorting/i : /money counting/i;
          var oc = Array.prototype.filter.call(field('category').options, function (o) { return want.test(o.value); })[0]; if (oc) field('category').value = oc.value;
        }
      }
      if (params.get('sent') === '1') { $('[data-form-done]').hidden = false; }
      var label = function () { var v = (form.querySelector('[name=type]:checked') || {}).value; return v === 'demo' ? 'Product demo request' : v === 'service' ? 'Service visit request' : 'Quotation request'; };
      var lines = function () {
        return [label(), '', 'Name: ' + field('name').value.trim(), 'Company: ' + field('company').value.trim(), 'Email: ' + field('email').value.trim(), 'Phone: ' + field('phone').value.trim(), 
          'Category: ' + (field('category').value || '-'), 'Product: ' + (field('product').value.trim() || '-'), '', field('message').value.trim()].concat(field('configuration').value ? ['', '— Configuration —', field('configuration').value] : []).join('\n');
      };
      var wa = $('[data-wa-form]');
      var syncWa = function () { wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hello Bin Suhail,\n' + lines()); };
      form.addEventListener('input', syncWa); form.addEventListener('change', syncWa); syncWa();
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true;
        ['name', 'email', 'phone'].forEach(function (n) {
          var f = field(n), v = f.value.trim();
          var bad = !v || (n === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) || (n === 'phone' && v.replace(/\D/g, '').length < 7);
          f.setAttribute('aria-invalid', bad ? 'true' : 'false'); if (bad) ok = false;
        });
        var cb = field('consent'); cb.closest('label').classList.toggle('is-bad', !cb.checked); if (!cb.checked) ok = false;
        $('[data-form-err]').hidden = ok;
        if (!ok) { var first = $('[aria-invalid="true"]', form) || cb; first.focus(); return; }
        var subj = label() + (field('product').value.trim() ? ' — ' + field('product').value.trim() : '') + ' — ' + (field('company').value.trim() || field('name').value.trim());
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
        if (field('company_website') && field('company_website').value) { done(true); return; }
        var fd = new FormData(form);
        fd.append('_subject', subj);
        fd.append('_template', 'table');
        /* So replying in the inbox answers the customer, not the company. */
        fd.append('_replyto', field('email').value.trim());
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
  };
  /* Deferred scripts run at readyState 'interactive', before DOMContentLoaded and
     before the core app.js wiring has built the modal. Wait for the event; its
     listener was registered by app.js first, so it runs first. */
  if (document.readyState === 'complete') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})();
