/* Formspree for johnsbmbtreeservice.com: the quote forms (#quote-form) and the chat lead form.
   window.BMB_FORMSPREE_ENDPOINT is the ONE place that holds the endpoint.
   !!! PLACEHOLDER !!! Replace REPLACE_WITH_FORMSPREE_FORM_ID with the ID of a Formspree form whose
   recipient is johnsbmbtreeservice@gmail.com (verified). Until then, submissions cannot be delivered.
   Quote forms: sent with fetch + Accept: application/json. Success (response ok) shows the
   #anchor-thank-you card, as before. On a network error, 5xx or 429, falls back to a native
   form.submit() so the lead is not lost. On any other 4xx (e.g. 422 validation), shows the inline
   error and does not resubmit. Runs in the capture phase, so the older per-page submit handlers
   do not also send. */
(function () {
  var ENDPOINT = 'https://formspree.io/f/REPLACE_WITH_FORMSPREE_FORM_ID'; // PLACEHOLDER
  window.BMB_FORMSPREE_ENDPOINT = ENDPOINT;

  var MSG_FALLBACK = 'Sending your request the standard way. If nothing happens, please call or text (228) 213-3019.';
  var MSG_REJECTED = 'Your request could not be sent. Please check your details and try again, or call or text (228) 213-3019 directly.';

  function isQuoteForm(form) {
    return form && form.tagName === 'FORM' && form.id === 'quote-form';
  }

  function applyEndpoint() {
    var f = document.getElementById('quote-form');
    if (f) f.action = ENDPOINT; // native fallback uses this; no-JS uses the HTML action
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyEndpoint);
  else applyEndpoint();

  function tracksLead() {
    // Keep the generate_lead event only on pages whose previous handler fired it.
    return Array.prototype.some.call(document.scripts, function (s) {
      return !s.src && /generate_lead/.test(s.textContent) && /quote-form/.test(s.textContent);
    });
  }

  function submitButtons(form) {
    return Array.prototype.filter.call(form.elements, function (el) {
      return (el.tagName === 'BUTTON' && (el.getAttribute('type') || 'submit') === 'submit') ||
        (el.tagName === 'INPUT' && el.type === 'submit');
    });
  }

  function setBusy(form, busy) {
    submitButtons(form).forEach(function (b) {
      if (busy) {
        if (!b.disabled) {
          b.disabled = true;
          b.setAttribute('data-formspree-disabled', '');
          b.setAttribute('data-formspree-label', b.textContent);
          b.textContent = b.textContent.indexOf('\u2026') >= 0 ? 'Sending\u2026' : 'Sending...';
        }
      } else if (b.hasAttribute('data-formspree-disabled')) {
        b.disabled = false;
        b.textContent = b.getAttribute('data-formspree-label');
        b.removeAttribute('data-formspree-disabled');
        b.removeAttribute('data-formspree-label');
      }
    });
    form.setAttribute('aria-busy', busy ? 'true' : 'false');
  }

  function feedbackBox(form) {
    var box = form.querySelector('#quote-feedback');
    if (!box) {
      box = form.querySelector('[data-formspree-error]');
      if (!box) {
        box = document.createElement('div');
        box.setAttribute('data-formspree-error', '');
        box.className = 'full';
        box.setAttribute('aria-live', 'polite');
        box.style.cssText = 'display: none; font-size: 0.9rem; font-weight: 600; color: #b02a37; text-align: center;';
        var btnRow = submitButtons(form)[0];
        btnRow = btnRow && btnRow.closest ? btnRow.closest('.full') : null;
        if (btnRow && btnRow.parentNode === form) form.insertBefore(box, btnRow);
        else form.appendChild(box);
      }
    }
    return box;
  }

  function showError(form, msg) {
    var box = feedbackBox(form);
    box.textContent = msg;
    box.style.display = 'block';
  }

  function hideError(form) {
    var box = form.querySelector('#quote-feedback') || form.querySelector('[data-formspree-error]');
    if (box) box.style.display = 'none';
  }

  function showThanks(form) {
    var city = form.querySelector('#q-city');
    var keepCity = city ? city.defaultValue : '';
    form.reset();
    if (city && keepCity) city.value = keepCity;
    var panel = document.getElementById('quote-panel');
    var backdrop = document.getElementById('quote-backdrop');
    if (panel) panel.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');
    var thanks = document.getElementById('anchor-thank-you');
    if (thanks) {
      thanks.style.display = 'block';
      thanks.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function fallback(form) {
    showError(form, MSG_FALLBACK);
    form.action = ENDPOINT;
    form.__fsDone = true;
    HTMLFormElement.prototype.submit.call(form);
  }

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!isQuoteForm(form)) return;
    if (typeof form.checkValidity === 'function' && !form.checkValidity()) return; // native validation
    e.preventDefault();
    e.stopPropagation();
    if (form.__fsSending || form.__fsDone) return;
    if (!window.fetch || !window.FormData) { fallback(form); return; }

    form.__fsSending = true;
    hideError(form);
    setBusy(form, true);
    form.action = ENDPOINT;
    var lead = tracksLead();

    fetch(ENDPOINT, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
      .then(function (res) {
        if (!res.ok) {
          var err = new Error('HTTP ' + res.status);
          err.status = res.status;
          throw err;
        }
        form.__fsSending = false;
        setBusy(form, false);
        showThanks(form);
        if (lead && typeof window.gtag === 'function') { try { window.gtag('event', 'generate_lead'); } catch (x) {} }
      })
      .catch(function (err) {
        form.__fsSending = false;
        var st = err && err.status;
        if (st && st >= 400 && st < 500 && st !== 429) {
          showError(form, MSG_REJECTED);
          setBusy(form, false);
          return;
        }
        setBusy(form, false);
        fallback(form);
      });
  }, true);

  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    Array.prototype.forEach.call(document.forms, function (f) {
      if (isQuoteForm(f)) { f.__fsSending = false; f.__fsDone = false; setBusy(f, false); }
    });
  });
})();
