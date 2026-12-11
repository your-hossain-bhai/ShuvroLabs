/* ShuvroLabs client portal: shared helpers. Needs portal-config.js and the Supabase library first. */
(function () {
  'use strict';

  var cfg = window.PORTAL_CONFIG || {};
  var REMEMBER_KEY = 'slp-remember';

  function safeGet(store, key) { try { return store.getItem(key); } catch (e) { return null; } }
  function safeSet(store, key, val) { try { store.setItem(key, val); } catch (e) { /* storage blocked */ } }
  function safeDel(store, key) { try { store.removeItem(key); } catch (e) { /* storage blocked */ } }

  // "Keep me signed in" decides where the session lives: localStorage survives closing the
  // browser, sessionStorage does not. Reads look in both so an existing session is found.
  var authStorage = {
    getItem: function (k) { return safeGet(window.sessionStorage, k) || safeGet(window.localStorage, k); },
    setItem: function (k, v) {
      var remember = safeGet(window.localStorage, REMEMBER_KEY) !== 'no';
      safeSet(remember ? window.localStorage : window.sessionStorage, k, v);
      safeDel(remember ? window.sessionStorage : window.localStorage, k);
    },
    removeItem: function (k) { safeDel(window.localStorage, k); safeDel(window.sessionStorage, k); }
  };

  var configured = /^https:\/\/[a-z0-9-]+\.supabase\.(co|in)\/?$/i.test(cfg.supabaseUrl || '') && (cfg.supabaseAnonKey || '').length > 30;
  var sb = null;
  if (configured && window.supabase && window.supabase.createClient) {
    sb = window.supabase.createClient(cfg.supabaseUrl.replace(/\/$/, ''), cfg.supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit', storage: authStorage }
    });
  }

  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : String(v));
      });
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c === null || c === undefined || c === false) continue;
      if (Array.isArray(c)) c.forEach(function (x) { if (x) el.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); });
      else el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return el;
  }

  // inline stroke icons (paths only; markup is fixed, never user text)
  var ICONS = {
    check: '<path d="M5 12l5 5 9-10"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    download: '<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>',
    upload: '<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'
  };
  function icon(name, size, stroke) {
    var span = document.createElement('span');
    span.innerHTML = '<svg aria-hidden="true" width="' + (size || 18) + '" height="' + (size || 18) + '" viewBox="0 0 24 24" fill="none" stroke="' + (stroke || 'currentColor') + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
    return span.firstChild;
  }

  function showAlert(box, message, kind) {
    if (!box) return;
    box.className = 'alert alert-' + (kind || 'error');
    box.textContent = message;
    box.hidden = !message;
    if (message) box.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  }

  function busy(btn, on, label) {
    if (!btn) return;
    if (on) {
      btn.dataset.label = btn.dataset.label || btn.innerHTML;
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
      btn.textContent = '';
      btn.appendChild(h('span', { class: 'spinner', 'aria-hidden': 'true' }));
      btn.appendChild(document.createTextNode(label || 'Please wait…'));
    } else {
      btn.disabled = false;
      btn.removeAttribute('aria-busy');
      if (btn.dataset.label) btn.innerHTML = btn.dataset.label;
    }
  }

  // Supabase error messages, made friendlier
  function friendly(err) {
    var m = (err && (err.message || err.error_description || err.msg)) || String(err || '');
    if (/invalid login credentials/i.test(m)) return 'Email or password is wrong. Try again, or reset your password.';
    if (/email not confirmed/i.test(m)) return 'Please open the invitation email first to activate your account.';
    if (/signups? not allowed|signup is disabled/i.test(m)) return 'This email has no portal account. Accounts are invite-only: ask your ShuvroLabs project manager for an invite.';
    if (/rate limit|too many/i.test(m)) return 'Too many attempts. Please wait a minute and try again.';
    if (/should be different/i.test(m)) return 'Choose a password different from your old one.';
    if (/password should be at least/i.test(m)) return 'Password is too short. Use at least 10 characters.';
    if (/failed to fetch|network/i.test(m)) return 'Could not reach the server. Check your internet connection and try again.';
    if (/expired|invalid.*(token|link)|otp/i.test(m)) return 'This link has expired or was already used. Ask your project manager for a new invite, or reset your password.';
    return m || 'Something went wrong. Please try again.';
  }

  function wa(text) {
    var n = String(cfg.whatsappNumber || '').replace(/\D/g, '');
    return n ? 'https://wa.me/' + n + '?text=' + encodeURIComponent(text) : 'mailto:' + (cfg.supportEmail || '') + '?subject=' + encodeURIComponent(text);
  }

  var taka = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
  function money(n) { return '৳' + taka.format(Number(n) || 0); }
  function date(iso) {
    if (!iso) return '';
    var d = new Date(String(iso).length <= 10 ? iso + 'T00:00:00' : iso);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function notConfigured(container) {
    if (!container) return;
    container.prepend(h('div', { class: 'alert alert-info', role: 'status' },
      'The client portal is being set up and sign-in is not open yet. For now, reach us on ',
      h('a', { href: wa('Hi ShuvroLabs, I need help with my project.'), target: '_blank', rel: 'noopener noreferrer' }, 'WhatsApp'),
      '.'));
    container.querySelectorAll('input, button, select').forEach(function (el) { el.disabled = true; });
  }

  function toast(msg) {
    var t = h('div', { class: 'toast', role: 'status' }, msg);
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3500);
  }

  window.Portal = {
    cfg: cfg,
    sb: sb,
    configured: !!sb,
    rememberKey: REMEMBER_KEY,
    setRemember: function (on) { safeSet(window.localStorage, REMEMBER_KEY, on ? 'yes' : 'no'); },
    h: h, icon: icon, showAlert: showAlert, busy: busy, friendly: friendly, wa: wa,
    money: money, date: date, notConfigured: notConfigured, toast: toast,
    origin: window.location.origin
  };
})();
