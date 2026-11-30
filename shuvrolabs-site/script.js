(() => {
  'use strict';

  // ===== SETTINGS =====
  const CONFIG = {
    // WhatsApp number in international format, digits only. Leave empty to hide the WhatsApp button.
    whatsappNumber: '8801884810350',
    // Free access key from https://web3forms.com. With a key, the form sends inquiries straight to your inbox.
    // Left empty, the form falls back to opening the visitor's email app.
    web3formsKey: 'be745639-fc4b-4b9a-a0d9-52a91002ebcb',
    contactEmail: 'muhammadhossain.27.2001@gmail.com'
  };
  // ====================

  document.documentElement.classList.add('js');

  // WhatsApp links
  const waText = encodeURIComponent('Hi ShuvroLabs! I found you on your website and want to discuss a project.');
  const waUrl = CONFIG.whatsappNumber ? `https://wa.me/${CONFIG.whatsappNumber}?text=${waText}` : '';
  if (waUrl) {
    document.querySelectorAll('[data-whatsapp]').forEach(el => { el.href = waUrl; el.hidden = false; });
    const floatChat = document.getElementById('float-chat');
    if (floatChat) {
      floatChat.href = waUrl;
      floatChat.setAttribute('aria-label', 'Chat with ShuvroLabs on WhatsApp');
      const label = floatChat.querySelector('span');
      if (label) label.textContent = 'WhatsApp us';
    }
  }

  // Header + mobile menu
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('main-nav');
  const closeMenu = () => {
    if (!nav || !toggle) return;
    nav.classList.remove('open');
    toggle.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('menu-is-open');
  };
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const opening = !nav.classList.contains('open');
      if (opening && header) nav.style.setProperty('--nav-top', `${Math.max(0, header.getBoundingClientRect().bottom)}px`);
      nav.classList.toggle('open', opening);
      toggle.classList.toggle('open', opening);
      toggle.setAttribute('aria-expanded', String(opening));
      toggle.setAttribute('aria-label', opening ? 'Close menu' : 'Open menu');
      document.body.classList.toggle('menu-is-open', opening);
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
    window.addEventListener('resize', () => { if (window.innerWidth > 960) closeMenu(); });
  }
  if (header) {
    const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 10);
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();
  }

  // Reveal on scroll
  const revealTargets = document.querySelectorAll('.section-head, .service-card, .work-card, .price-card, .process li, .offer-box, .about-grid > *, .coffee-card, .help-card, .faq-list, .contact-form');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduce) {
    revealTargets.forEach(el => el.setAttribute('data-reveal', ''));
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('revealed'); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    revealTargets.forEach(el => io.observe(el));
  }

  // Filter tabs (services and projects)
  const setupFilter = (buttonSelector, itemSelector, key, attr) => {
    const buttons = [...document.querySelectorAll(buttonSelector)];
    const items = [...document.querySelectorAll(itemSelector)];
    buttons.forEach(button => button.addEventListener('click', () => {
      const selected = button.dataset[key];
      buttons.forEach(b => {
        const active = b === button;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      items.forEach(item => {
        const groups = (item.getAttribute(attr) || '').split(' ');
        item.hidden = !(selected === 'all' || groups.includes(selected));
        if (!item.hidden) item.classList.add('revealed');
      });
    }));
  };
  setupFilter('[data-sfilter]', '.service-card', 'sfilter', 'data-group');
  setupFilter('[data-filter]', '.work-card', 'filter', 'data-category');

  // Pre-select a service in the form
  const serviceSelect = document.getElementById('service-select');
  document.querySelectorAll('[data-service]').forEach(el => {
    el.addEventListener('click', () => {
      const service = el.dataset.service;
      if (serviceSelect && service) serviceSelect.value = service;
    });
  });

  // Copy helper
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      ta.remove();
      return ok;
    }
  };

  // bKash copy button
  const copyBtn = document.getElementById('copy-bkash');
  const copyStatus = document.getElementById('copy-status');
  if (copyBtn) {
    const label = copyBtn.querySelector('span');
    copyBtn.addEventListener('click', async () => {
      const ok = await copyText(copyBtn.dataset.copy);
      if (copyStatus) copyStatus.textContent = ok ? 'Number copied. Thank you for the coffee! ☕' : 'Could not copy. Please note the number: 01884-810350';
      if (ok && label) {
        label.textContent = 'Copied!';
        setTimeout(() => { label.textContent = 'Copy number'; }, 2200);
      }
    });
  }

  // Share the site
  const shareLink = document.getElementById('share-site');
  if (shareLink) {
    shareLink.addEventListener('click', async (e) => {
      e.preventDefault();
      const data = { title: 'ShuvroLabs', text: 'Websites, apps, video and marketing for growing businesses.', url: 'https://www.shuvrolabs.tech/' };
      if (navigator.share) {
        try { await navigator.share(data); } catch (err) { /* user closed the share sheet */ }
        return;
      }
      const ok = await copyText(data.url);
      const small = shareLink.querySelector('small');
      if (small) {
        const before = small.textContent;
        small.textContent = ok ? 'Link copied. Paste it anywhere to share!' : 'Copy this link: www.shuvrolabs.tech';
        setTimeout(() => { small.textContent = before; }, 2600);
      }
    });
  }

  // Year
  const year = document.getElementById('current-year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Contact form
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = document.getElementById('form-feedback');
  const submitButton = form.querySelector('.submit-button');
  const contactEmail = CONFIG.contactEmail;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    if (values.get('botcheck')) return;
    const name = String(values.get('name') || '').trim();
    const email = String(values.get('email') || '').trim();
    const service = String(values.get('service') || '').trim();
    const message = String(values.get('message') || '').trim();
    const phone = String(values.get('phone') || '').trim();
    if (!name || !email || !service || message.length < 10) {
      status.textContent = 'Please complete all required fields before sending.';
      return;
    }
    const subject = `[ShuvroLabs Project Inquiry] ${service} — ${name}`;
    const body = `Hello ShuvroLabs,\n\nI'd like to discuss a new project.\n\nName: ${name}\nEmail: ${email}\nPhone/WhatsApp: ${phone || '-'}\nInterested in: ${service}\n\nProject details:\n${message}\n\nThank you,\n${name}`;
    if (CONFIG.web3formsKey) {
      submitButton.disabled = true;
      status.textContent = 'Sending your inquiry...';
      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: CONFIG.web3formsKey, subject, from_name: 'ShuvroLabs Website', name, email, phone, service, message })
        });
        const result = await response.json();
        if (!result.success) throw new Error(result.message || 'Send failed');
        form.reset();
        status.textContent = 'Thank you! Your inquiry has been sent. We will reply within 24 hours.';
      } catch (error) {
        status.textContent = `Sorry, the message could not be sent. Please email us at ${contactEmail}.`;
      } finally {
        submitButton.disabled = false;
      }
      return;
    }
    status.textContent = 'Your email app should open with the inquiry ready. Press Send there to finish.';
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();
