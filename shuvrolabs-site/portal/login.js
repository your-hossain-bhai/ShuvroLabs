/* Sign-in page of the ShuvroLabs client portal */
(function () {
  'use strict';
  var P = window.Portal;
  var $ = function (id) { return document.getElementById(id); };
  var DASH = '/portal/dashboard/';

  var signinView = $('signin-view'), forgotView = $('forgot-view');

  function show(view) {
    signinView.hidden = view !== 'signin';
    forgotView.hidden = view !== 'forgot';
    var first = (view === 'signin' ? $('email') : $('forgot-email'));
    if (first) first.focus();
  }
  $('to-forgot').addEventListener('click', function () {
    $('forgot-email').value = $('email').value;
    show('forgot');
  });
  $('to-signin').addEventListener('click', function () { show('signin'); });

  if (!P.configured) { P.notConfigured($('card')); return; }

  // errors Supabase sends back in the address, e.g. an expired link
  var hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  if (hash.get('error_description')) {
    P.showAlert($('signin-alert'), P.friendly({ message: hash.get('error_description') }));
    history.replaceState(null, '', window.location.pathname);
  }

  // already signed in: go straight to the dashboard
  P.sb.auth.getSession().then(function (r) {
    if (r.data && r.data.session) window.location.replace(DASH);
  });

  if (P.cfg.googleSignIn) {
    $('google-wrap').hidden = false;
    $('google-btn').addEventListener('click', function () {
      P.setRemember(true);
      P.busy($('google-btn'), true, 'Opening Google…');
      P.sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: P.origin + DASH } }).then(function (r) {
        if (r.error) { P.busy($('google-btn'), false); P.showAlert($('signin-alert'), P.friendly(r.error)); }
      });
    });
  }

  $('signin-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var email = $('email').value.trim(), password = $('password').value;
    if (!email || !password) { P.showAlert($('signin-alert'), 'Enter your email and password.'); return; }
    P.showAlert($('signin-alert'), '');
    P.setRemember($('remember').checked);
    P.busy($('signin-btn'), true, 'Signing in…');
    P.sb.auth.signInWithPassword({ email: email, password: password }).then(function (r) {
      if (r.error) {
        P.busy($('signin-btn'), false);
        P.showAlert($('signin-alert'), P.friendly(r.error));
        $('password').select();
        return;
      }
      window.location.replace(DASH);
    }).catch(function (err) {
      P.busy($('signin-btn'), false);
      P.showAlert($('signin-alert'), P.friendly(err));
    });
  });

  $('forgot-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var email = $('forgot-email').value.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) { P.showAlert($('forgot-alert'), 'Enter a valid email address.'); return; }
    P.busy($('forgot-btn'), true, 'Sending…');
    P.sb.auth.resetPasswordForEmail(email, { redirectTo: P.origin + '/portal/activate/?mode=reset' }).then(function (r) {
      P.busy($('forgot-btn'), false);
      if (r.error && !/not found|no user/i.test(r.error.message || '')) {
        P.showAlert($('forgot-alert'), P.friendly(r.error));
        return;
      }
      // same message whether or not the email has an account
      P.showAlert($('forgot-alert'), 'If this email has a portal account, a reset link is on its way. Check your inbox and spam folder.', 'ok');
    });
  });
})();
