/* ==========================================================================
   AMEGO HOMES — STANDALONE GOOGLE ADS LANDING PAGE JAVASCRIPT (OPTIMIZED)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ─── GOOGLE SHEETS / ZAPIER WEBHOOK CONFIG ──────── */
  // ⚠️ Replace this placeholder with your actual Google Sheets Webhook / Zapier URL.
  // Form submissions will be posted as JSON to this endpoint.
  const GOOGLE_SHEETS_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbzJDwPhsh8LItda4cNMqoiuCMncp2hJRsnk1o843FIua6URRH0lWdcxYD02WOcsyA4ciA/exec';

  /* ─── FAQ ACCORDION ──────────────────────────────── */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all other FAQs
      faqItems.forEach(otherItem => {
        otherItem.classList.remove('active');
        otherItem.querySelector('.faq-answer').style.maxHeight = null;
      });

      // Toggle current FAQ
      if (!isActive) {
        item.classList.add('active');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  /* ─── HELPER: GET URL QUERY PARAMETERS ────────────── */
  const getQueryParam = (param) => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param) || '';
  };

  /* ─── FORM VALIDATION & WEBHOOK SUBMISSION ────────── */
  const leadForms = document.querySelectorAll('.cro-lead-form');

  leadForms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const submitBtn = form.querySelector('button[type="submit"]');
      const nameInput = form.querySelector('.input-name');
      const phoneInput = form.querySelector('.input-phone');

      const name = nameInput.value.trim();
      const phone = phoneInput.value.trim();

      // Basic Validation
      if (!name) {
        alert('Please enter your name.');
        nameInput.focus();
        return;
      }

      // Quick Indian Mobile format validation (ends in 10 digits, starts with 6-9)
      const cleanedPhone = phone.replace(/[\s-+]/g, '');
      const phoneRegex = /^[6-9]\d{9}$/;
      const last10Digits = cleanedPhone.slice(-10);

      if (!phoneRegex.test(last10Digits)) {
        alert('Please enter a valid 10-digit mobile number.');
        phoneInput.focus();
        return;
      }

      // Update button state to prevent double submits
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';

      // Capture Date and Time separately
      const now = new Date();
      const dateStr = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
      const timeStr = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0') + ':' + String(now.getSeconds()).padStart(2, '0');

      // Prepare data payload for Google Sheets integration
      const payload = {
        name: name,
        phone: last10Digits,
        date: dateStr,
        time: timeStr,
        utm_source: getQueryParam('utm_source'),
        utm_campaign: getQueryParam('utm_campaign'),
        utm_medium: getQueryParam('utm_medium'),
        gclid: getQueryParam('gclid'),
        timestamp: now.toISOString(),
        source: window.location.href
      };

      console.log('Submitting lead data to Google Sheets:', payload);

      // Submit to Google Sheets Webhook if configured
      let webhookSubmit = Promise.resolve();
      if (GOOGLE_SHEETS_WEBHOOK_URL && GOOGLE_SHEETS_WEBHOOK_URL !== 'YOUR_WEBHOOK_URL') {
        webhookSubmit = fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
          method: 'POST',
          mode: 'no-cors', // Standard for Google Apps Script Webhooks
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });
      } else {
        // Fallback simulation for offline testing / missing webhook
        webhookSubmit = new Promise((resolve) => setTimeout(resolve, 800));
      }

      // WhatsApp Chat Redirect setup (displayed ONLY on success thank-you screen)
      const waNumber = '919885457772';
      const waMessage = `Hi Amego Homes, I just submitted the form for a Free Consultation. My name is ${name}. Let's discuss my interior requirements!`;
      const encodedMessage = encodeURIComponent(waMessage);
      const waUrl = `https://api.whatsapp.com/send?phone=${waNumber}&text=${encodedMessage}`;

      webhookSubmit.then(() => {
        // Store lead info in sessionStorage to personalize thank-you page
        sessionStorage.setItem('lead_name', name);
        sessionStorage.setItem('lead_phone', last10Digits);
        // Redirect to thankyou.html, passing along search parameters (UTMs, GCLID, etc.)
        window.location.href = 'thankyou.html' + window.location.search;
      }).catch(err => {
        console.error('Webhook submission error:', err);
        alert('Submission failed. Please check your internet connection and try again.');
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Get Free Design Consultation';
      });
    });
  });

  /* ─── SMOOTH SCROLLING FOR INTERNAL ANCHORS ──────── */
  const internalLinks = document.querySelectorAll('a[href^="#"]');
  const headerEl = document.getElementById('site-header');
  internalLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        const headerHeight = headerEl.offsetHeight || 90;
        const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - headerHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
});
