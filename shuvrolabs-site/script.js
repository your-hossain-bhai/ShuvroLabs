(() => {
  'use strict';

  // Client portal: Supabase invite and password-reset emails land on the site root by default.
  // Send those links on to the portal's activation page, keeping the token in the hash.
  if (!location.pathname.startsWith('/portal/') && /(^|[#&])(type=(invite|recovery|signup|magiclink)|error_code=)/.test(location.hash)) {
    location.replace('/portal/activate/' + (/type=recovery/.test(location.hash) ? '?mode=reset' : '') + location.hash);
    return;
  }

  // ===== SETTINGS =====
  const CONFIG = {
    // WhatsApp number in international format, digits only.
    whatsappNumber: '8801884810350',
    // Free access key from https://web3forms.com. With a key, the form sends inquiries straight to your inbox.
    // Left empty, the form falls back to opening the visitor's email app.
    web3formsKey: 'be745639-fc4b-4b9a-a0d9-52a91002ebcb',
    contactEmail: 'muhammadhossain.27.2001@gmail.com'
  };
  // ====================

  // old bookmarks to the homepage support section
  if (location.pathname === '/' && location.hash === '#support') location.replace('/support/');

  document.documentElement.classList.add('js');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // WhatsApp links get a ready-made greeting
  const waText = encodeURIComponent('Hi ShuvroLabs! I found you on your website and want to discuss a project.');
  const waUrl = CONFIG.whatsappNumber ? `https://wa.me/${CONFIG.whatsappNumber}?text=${waText}` : '';
  if (waUrl) document.querySelectorAll('[data-whatsapp], #float-chat').forEach(el => { el.href = waUrl; el.hidden = false; });

  // ---------- Header, mobile menu, mega menu ----------
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('main-nav');
  const megaItems = [...document.querySelectorAll('.has-mega')];
  const closeMega = (except) => megaItems.forEach(item => {
    if (item === except) return;
    item.classList.remove('open');
    const b = item.querySelector('.mega-toggle');
    if (b) b.setAttribute('aria-expanded', 'false');
  });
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
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { closeMenu(); closeMega(); }));
    window.addEventListener('resize', () => { if (window.innerWidth > 1100) closeMenu(); });
  }
  megaItems.forEach(item => {
    const btn = item.querySelector('.mega-toggle');
    if (!btn) return;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const opening = !item.classList.contains('open');
      closeMega(item);
      item.classList.toggle('open', opening);
      btn.setAttribute('aria-expanded', String(opening));
    });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.has-mega')) closeMega(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeMega(); closeMenu(); } });
  if (header) {
    const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 10);
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();
  }


  // ---------- Theme: light / dark / system ----------
  const themeBtn = document.getElementById('theme-btn');
  const themeMenu = document.getElementById('theme-menu');
  const langBtn = document.getElementById('lang-btn');
  const langMenu = document.getElementById('lang-menu');
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
  };
  const applyTheme = (mode) => {
    if (mode === 'light' || mode === 'dark') document.documentElement.setAttribute('data-theme', mode);
    else { document.documentElement.removeAttribute('data-theme'); mode = 'system'; }
    if (themeBtn) { themeBtn.dataset.state = mode; themeBtn.title = `Theme: ${mode}`; }
    document.querySelectorAll('[data-theme-set]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.themeSet === mode)));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const dark = mode === 'dark' || (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      if (!meta.dataset.light) meta.dataset.light = meta.content;
      meta.content = dark ? '#0b1120' : meta.dataset.light;
    }
  };
  applyTheme(store.get('sl-theme') || 'system');
  document.querySelectorAll('[data-theme-set]').forEach(b => {
    b.setAttribute('role', 'menuitemradio');
    b.addEventListener('click', () => {
      const mode = b.dataset.themeSet;
      store.set('sl-theme', mode === 'system' ? null : mode);
      applyTheme(mode);
      closePrefs();
    });
  });

  // ---------- Language: original page, or Google Translate into any language ----------
  const origLang = (document.documentElement.lang || 'en').slice(0, 2);
  const LABELS = { en: 'EN', bn: 'বাং' };
  const cookieDomains = () => {
    const h = location.hostname;
    const parts = h.split('.');
    const list = ['', h, '.' + h];
    if (parts.length > 2) list.push('.' + parts.slice(-2).join('.'));
    return list;
  };
  const setTransCookie = (value) => {
    cookieDomains().forEach(d => {
      const dom = d ? `;domain=${d}` : '';
      document.cookie = value
        ? `googtrans=${value};path=/${dom}`
        : `googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/${dom}`;
    });
  };
  const target = store.get('sl-lang') || origLang;
  if (langBtn) {
    const code = langBtn.querySelector('.lang-code');
    if (code) code.textContent = LABELS[target] || target.slice(0, 2).toUpperCase();
  }
  document.querySelectorAll('.pref-opt[data-lang]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.lang === target)));
  if (target !== origLang) {
    setTransCookie(`/${origLang}/${target}`);
    const holder = document.createElement('div');
    holder.id = 'gt-el';
    document.body.appendChild(holder);
    window.googleTranslateElementInit = () => {
      try { new window.google.translate.TranslateElement({ pageLanguage: origLang, autoDisplay: false }, 'gt-el'); } catch (e) { /* translation unavailable */ }
    };
    const gt = document.createElement('script');
    gt.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    gt.async = true;
    document.body.appendChild(gt);
  } else {
    setTransCookie(null);
  }
  document.querySelectorAll('.pref-opt[data-lang]').forEach(b => b.addEventListener('click', () => {
    const lang = b.dataset.lang;
    if (lang === target) { closePrefs(); return; }
    // English and Bangla are remembered as the reader's language across the whole site.
    store.set('sl-lang', lang);
    setTransCookie(lang === origLang ? null : `/${origLang}/${lang}`);
    location.reload();
  }));

  // ---------- Small menus ----------
  const prefPairs = [[langBtn, langMenu], [themeBtn, themeMenu]].filter(([b, m]) => b && m);
  function closePrefs(except) {
    prefPairs.forEach(([b, m]) => { if (b === except) return; m.hidden = true; b.setAttribute('aria-expanded', 'false'); });
  }
  prefPairs.forEach(([b, m]) => {
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const opening = m.hidden;
      closePrefs(b);
      m.hidden = !opening;
      b.setAttribute('aria-expanded', String(opening));
      if (opening) closeMenu();
    });
    m.addEventListener('click', (e) => e.stopPropagation());
  });
  document.addEventListener('click', () => closePrefs());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePrefs(); });

  // ---------- Reveal on scroll ----------
  const revealTargets = document.querySelectorAll('.section-head, .head-row, .svc-card, .need-card, .work-card, .why-card, .ind-card, .step-card, .price-card, .offer-box, .home-posts .post-card, .coffee-card, .help-card, .faq-list, .small-card, .approach, .banner-strip, .story-grid > *');
  if ('IntersectionObserver' in window && !reduceMotion) {
    revealTargets.forEach(el => el.setAttribute('data-reveal', ''));
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('revealed'); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -30px 0px' });
    revealTargets.forEach(el => io.observe(el));
  }

  // ---------- Filter tabs ----------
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
  setupFilter('[data-sfilter]', '.svc-card[data-group]', 'sfilter', 'data-group');
  setupFilter('[data-filter]', '.work-card', 'filter', 'data-category');

  // ---------- Copy helper ----------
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
      if (copyStatus) copyStatus.textContent = ok ? 'Number copied. Thank you for your support.' : 'Could not copy. Please note the number: 01884-810350';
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
        try { await navigator.share(data); } catch (err) { /* share sheet closed */ }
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


  // ---------- Cursor dot (desktop only) ----------
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    dot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot);
    let x = 0, y = 0, cx = 0, cy = 0, running = false;
    const loop = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      dot.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      if (Math.abs(x - cx) > 0.3 || Math.abs(y - cy) > 0.3) requestAnimationFrame(loop); else running = false;
    };
    window.addEventListener('mousemove', (e) => {
      x = e.clientX; y = e.clientY;
      dot.classList.add('on');
      dot.classList.toggle('big', !!e.target.closest('a, button, summary, label, input, select, textarea'));
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener('mouseleave', () => dot.classList.remove('on'));
  }

  // ---------- Contact form ----------
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = document.getElementById('form-feedback');
  const submitButton = form.querySelector('.submit-button');
  const serviceBoxes = [...form.querySelectorAll('input[name="services"]')];

  // Pre-select a service from the link, e.g. /contact/?service=web
  const wanted = new URLSearchParams(window.location.search).get('service');
  if (wanted) serviceBoxes.forEach(box => { if (box.dataset.key === wanted) box.checked = true; });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (status) status.textContent = '';
    const values = new FormData(form);
    if (values.get('botcheck')) return;
    const services = serviceBoxes.filter(b => b.checked).map(b => b.value);
    if (serviceBoxes.length && !services.length) {
      status.textContent = 'Please choose at least one service in step 1.';
      serviceBoxes[0].focus();
      return;
    }
    if (!form.reportValidity()) return;
    const get = (k) => String(values.get(k) || '').trim();
    const name = get('name');
    const email = get('email');
    const phone = get('phone');
    const company = get('company');
    const budget = get('budget') || 'Not sure yet';
    const timeline = get('timeline') || 'Flexible';
    const message = get('message');
    const service = services.join(', ');
    if (!name || !email || message.length < 10) {
      status.textContent = 'Please complete all required fields before sending.';
      return;
    }
    const subject = `[ShuvroLabs Project Inquiry] ${service} — ${name}`;
    const body = `Hello ShuvroLabs,\n\nI'd like to discuss a new project.\n\nName: ${name}\nEmail: ${email}\nPhone/WhatsApp: ${phone || '-'}\nBusiness/website: ${company || '-'}\nInterested in: ${service}\nBudget: ${budget}\nTimeline: ${timeline}\n\nProject details:\n${message}\n\nThank you,\n${name}`;
    if (CONFIG.web3formsKey) {
      submitButton.disabled = true;
      status.textContent = 'Sending your inquiry...';
      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: CONFIG.web3formsKey, subject, from_name: 'ShuvroLabs Website', name, email, phone, company, service, budget, timeline, message })
        });
        const result = await response.json();
        if (!result.success) throw new Error(result.message || 'Send failed');
        form.reset();
        status.textContent = 'Thank you! Your inquiry has been sent. We will reply within 24 hours.';
      } catch (error) {
        status.textContent = `Sorry, the message could not be sent. Please email us at ${CONFIG.contactEmail} or WhatsApp 01884-810350.`;
      } finally {
        submitButton.disabled = false;
      }
      return;
    }
    status.textContent = 'Your email app should open with the inquiry ready. Press Send there to finish.';
    window.location.href = `mailto:${CONFIG.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();
