/* Invite activation and password reset page of the ShuvroLabs client portal */
(function () {
  'use strict';
  var P = window.Portal;
  var $ = function (id) { return document.getElementById(id); };
  var params = new URLSearchParams(window.location.search);
  var hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  var reset = params.get('mode') === 'reset' || hash.get('type') === 'recovery';

  function view(name) {
    $('loading').hidden = name !== 'loading';
    $('invalid').hidden = name !== 'invalid';
    $('ready').hidden = name !== 'ready';
  }

  $('invalid-wa').href = P.wa('Hi ShuvroLabs, my client portal link has expired. Please send me a new one.');

  if (!P.configured) { view('none'); P.notConfigured($('card')); return; }

  if (hash.get('error') || hash.get('error_description')) {
    $('invalid-text').textContent = P.friendly({ message: hash.get('error_description') || 'expired link' });
    view('invalid');
    history.replaceState(null, '', window.location.pathname + window.location.search);
    return;
  }

  // password strength
  var labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
  var colors = ['#b91c1c', '#b91c1c', '#b45309', '#1d4ed8', '#15803d'];
  function score(pw) {
    if (pw.length < 10) return 0;
    var s = 1;
    if (/[0-9]/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
    if (pw.length >= 16 && s < 4) s++;
    return Math.min(s, 4);
  }
  $('pw').addEventListener('input', function () {
    var s = score($('pw').value);
    document.querySelectorAll('.meter span').forEach(function (bar, i) { bar.style.background = i < s ? colors[s] : ''; });
    $('pw-strength').textContent = labels[s];
    $('pw-strength').style.color = colors[s];
  });
  $('pw-toggle').addEventListener('click', function () {
    var show = $('pw').type === 'password';
    $('pw').type = show ? 'text' : 'password';
    $('pw-toggle').textContent = show ? 'Hide' : 'Show';
  });
  $('phone').addEventListener('input', function () { this.value = this.value.replace(/\D/g, '').slice(0, 11); });

  if (reset) {
    document.title = 'Set a new password | ShuvroLabs Client Portal';
    $('steps').hidden = true;
    $('details').hidden = true;
    $('consent-row').hidden = true;
    $('title').textContent = 'Set a new password';
    $('lead').textContent = 'Choose a new password for your client portal account.';
    $('pw-label').textContent = 'New password';
    $('email-tag').textContent = 'Your account';
    $('submit').textContent = 'Save password and open dashboard';
  }

  var user = null;

  P.sb.auth.getSession().then(function (r) {
    var session = r.data && r.data.session;
    if (!session) { view('invalid'); return; }
    user = session.user;
    // drop the token from the address bar
    if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search);
    $('email').value = user.email || '';
    var meta = user.user_metadata || {};
    if (meta.full_name) $('name').value = meta.full_name;
    if (meta.phone) $('phone').value = String(meta.phone).replace(/^\+?880/, '');
    P.sb.from('profiles').select('full_name, phone').eq('id', user.id).maybeSingle().then(function (p) {
      if (p.data) {
        if (p.data.full_name && !$('name').value) $('name').value = p.data.full_name;
        if (p.data.phone && !$('phone').value) $('phone').value = String(p.data.phone).replace(/^\+?880/, '');
      }
    });
    view('ready');
    (reset ? $('pw') : $('name')).focus();
  }).catch(function () { view('invalid'); });

  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var alertBox = $('form-alert');
    var pw = $('pw').value;
    var name = $('name').value.trim();
    var phone = $('phone').value.trim();

    if (!reset) {
      if (name.length < 2) { P.showAlert(alertBox, 'Please enter your name.'); $('name').focus(); return; }
      phone = phone.replace(/^0/, '');
      if (phone && !/^1[3-9][0-9]{8}$/.test(phone)) { P.showAlert(alertBox, 'Enter a Bangladeshi mobile number, for example 01712345678.'); $('phone').focus(); return; }
      if (!$('consent').checked) { P.showAlert(alertBox, 'Please accept the Privacy Policy to continue.'); return; }
    }
    if (pw.length < 10) { P.showAlert(alertBox, 'Use at least 10 characters for your password.'); $('pw').focus(); return; }
    if (score(pw) < 2) { P.showAlert(alertBox, 'This password is easy to guess. Add numbers or symbols.'); $('pw').focus(); return; }

    P.showAlert(alertBox, '');
    P.busy($('submit'), true, 'Saving…');
    var fullPhone = phone ? '+880' + phone : null;
    var update = reset ? { password: pw } : { password: pw, data: { full_name: name, phone: fullPhone } };

    P.sb.auth.updateUser(update).then(function (r) {
      if (r.error) throw r.error;
      if (reset) return null;
      return P.sb.from('profiles').upsert({ id: user.id, full_name: name, phone: fullPhone }).then(function (p) {
        if (p.error) throw p.error;
      });
    }).then(function () {
      P.setRemember(true);
      window.location.replace('/portal/dashboard/' + (reset ? '' : '?welcome=1'));
    }).catch(function (err) {
      P.busy($('submit'), false);
      P.showAlert(alertBox, P.friendly(err));
    });
  });
})();
