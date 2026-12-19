/* Contact and quote form — loaded only by the pages that use it (see the script tags in the page head). */
(function () {
  'use strict';
  var BS = window.BS;
  if (!BS) return;
  var $ = BS.$, $$ = BS.$$, esc = BS.esc, CATALOG = BS.CATALOG || [], BYID = BS.BYID || {};
  var WA = BS.WA, EMAIL = BS.EMAIL, FORM_EP = BS.FORM_EP, LEAD_EP = BS.LEAD_EP || '', IC_PLAY = BS.IC_PLAY, track = BS.track;
  var boot = function () {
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
        /* Prefer the CRM (Bitrix24) relay; if it is absent or fails, send the
           same enquiry through the email relay so the lead still reaches sales. */
        var utm = {};
        try {
          var qs = new URLSearchParams(location.search);
          ['source', 'medium', 'campaign', 'content', 'term'].forEach(function (k) {
            var v = qs.get('utm_' + k); if (v) utm[k] = v;
          });
        } catch (e) {}
        var toCrm = function () {
          if (!LEAD_EP) return Promise.resolve(false);
          var body = JSON.stringify({
            type: (form.querySelector('[name=type]:checked') || {}).value || 'quote',
            label: label(),
            name: form.name.value.trim(),
            company: form.company.value.trim(),
            email: form.email.value.trim(),
            phone: form.phone.value.trim(),
            category: form.category.value || '',
            product: form.product.value.trim(),
            message: form.message.value.trim(),
            configuration: form.configuration.value || '',
            page: location.href,
            referrer: document.referrer || '',
            consent: !!form.consent.checked,
            utm: utm
          });
          return fetch(LEAD_EP, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: body })
            .then(function (r) { return r.ok ? r.json().catch(function () { return {}; }) : null; })
            .then(function (j) { return !!(j && (j.success === true || j.success === 'true')); })
            .catch(function () { return false; });
        };
        var toEmail = function () {
          return fetch(FORM_EP, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
            .then(function (r) { return r.json().catch(function () { return {}; }); })
            .then(function (j) { return !!(j && (j.success === 'true' || j.success === true)); });
        };
        toCrm().then(function (sent) {
          if (sent) { track('quote_crm'); return true; }
          return toEmail();
        })
          .then(function (ok) {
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
