(() => {
  "use strict";
  document.querySelectorAll("[data-inquiry-form]").forEach(form => {
    const button = form.querySelector('[type=submit]');
    const result = form.querySelector('[role=status]');
    const captcha = form.querySelector('.cf-turnstile');
    let pending = false;

    function display(message, state, focus = true) {
      result.textContent = message;
      result.dataset.state = state;
      if (focus) result.focus();
    }
    function resetVerification() {
      if (typeof window.turnstile?.reset === 'function') {
        try { window.turnstile.reset(captcha); } catch (_) { /* Widget may be unavailable. */ }
      }
    }

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (pending || !form.reportValidity()) return;
      const fields = new FormData(form);
      if (!fields.get('cf-turnstile-response')) {
        display('Please complete the verification and try again. If verification isn’t loading, email sales@bobonics.com.', 'error');
        return;
      }
      pending = true;
      button.disabled = true;
      display('Sending…', 'working', false);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      try {
        const response = await fetch(form.getAttribute('action'), {
          method: 'POST',
          headers: {'Accept': 'application/json', 'Content-Type': 'application/json'},
          credentials: 'same-origin',
          body: JSON.stringify(Object.fromEntries(fields)),
          signal: controller.signal
        });
        const json = await response.json();
        if (!response.ok || json.ok !== true) throw new Error('Not accepted');
        const quote = fields.get('kind') === 'quote';
        form.reset();
        display(quote
          ? 'Your quote request was sent. We’ll reply to the email address you provided.'
          : 'Your message was sent. We’ll reply to the email address you provided.', 'success');
      } catch (_) {
        display('We couldn’t confirm delivery. Your message is still here. You can try again or email sales@bobonics.com.', 'error');
      } finally {
        clearTimeout(timer);
        resetVerification();
        button.disabled = false;
        pending = false;
      }
    });
  });
})();
