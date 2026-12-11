/* Dashboard of the ShuvroLabs client portal */
(function () {
  'use strict';
  var P = window.Portal, h = P.h;
  var $ = function (id) { return document.getElementById(id); };
  var MAX_MB = 25, FILES_SHOWN = 6;

  var state = { user: null, profile: null, projects: [], projectId: null, files: [], showAllFiles: false };

  function view(name) {
    $('loading').hidden = name !== 'loading';
    $('empty').hidden = name !== 'empty';
    $('project').hidden = name !== 'project';
  }

  function greet(name) {
    var hr = new Date().getHours();
    var part = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    var first = (name || '').trim().split(/\s+/)[0];
    return first ? part + ', ' + first : part;
  }
  function initials(name, email) {
    var src = (name || '').trim() || (email || '').split('@')[0];
    var parts = src.split(/[\s._-]+/).filter(Boolean);
    return ((parts[0] || '?')[0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
  }

  function setContactLinks() {
    var proj = current();
    var label = proj ? ' (' + proj.name + ')' : '';
    $('msg-team').href = P.wa('Hi ShuvroLabs, a message about my project' + label + ': ');
    $('req-change').href = P.wa('Hi ShuvroLabs, I would like to request a change' + label + ': ');
    $('nav-support').href = P.wa('Hi ShuvroLabs, I need help with the client portal' + label + '.');
    $('empty-wa').href = P.wa('Hi ShuvroLabs, I just activated my client portal account.');
  }

  function current() {
    for (var i = 0; i < state.projects.length; i++) if (state.projects[i].id === state.projectId) return state.projects[i];
    return null;
  }

  // ---------- boot ----------
  if (!P.configured) { window.location.replace('/portal/'); return; }

  var leaving = false;
  function toLogin() { if (!leaving) { leaving = true; window.location.replace('/portal/'); } }

  P.sb.auth.onAuthStateChange(function (event) {
    if (event === 'SIGNED_OUT') toLogin();
  });

  $('signout').addEventListener('click', function () {
    P.busy($('signout'), true, 'Signing out…');
    P.sb.auth.signOut().finally(toLogin);
  });

  $('today').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  setContactLinks();

  P.sb.auth.getSession().then(function (r) {
    var session = r.data && r.data.session;
    if (!session) { window.location.replace('/portal/'); return; }
    if (window.location.hash && /access_token=/.test(window.location.hash)) history.replaceState(null, '', window.location.pathname);
    state.user = session.user;
    if (/[?&]welcome=1/.test(window.location.search)) {
      P.toast('Your account is ready. Welcome!');
      history.replaceState(null, '', window.location.pathname);
    }
    return Promise.all([loadProfile(), loadProjects()]);
  }).catch(function (err) {
    view('none');
    P.showAlert($('page-alert'), P.friendly(err));
  });

  // ---------- profile ----------
  function loadProfile() {
    var u = state.user, meta = u.user_metadata || {};
    $('acc-email').textContent = u.email || '';
    return P.sb.from('profiles').select('full_name, phone, company').eq('id', u.id).maybeSingle().then(function (r) {
      state.profile = r.data || {};
      var name = state.profile.full_name || meta.full_name || '';
      var phone = state.profile.phone || meta.phone || '';
      $('greeting').textContent = greet(name);
      $('account-name').textContent = name || u.email || 'Your account';
      $('avatar').textContent = initials(name, u.email);
      $('acc-name').value = name;
      $('acc-phone').value = String(phone).replace(/^\+?880/, '');
    });
  }

  $('acc-phone').addEventListener('input', function () { this.value = this.value.replace(/\D/g, '').slice(0, 11); });
  $('acc-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('acc-name').value.trim();
    var phone = $('acc-phone').value.trim().replace(/^0/, '');
    if (name.length < 2) { P.showAlert($('acc-alert'), 'Please enter your name.'); return; }
    if (phone && !/^1[3-9][0-9]{8}$/.test(phone)) { P.showAlert($('acc-alert'), 'Enter a Bangladeshi mobile number, for example 01712345678.'); return; }
    P.busy($('acc-save'), true, 'Saving…');
    var row = { id: state.user.id, full_name: name, phone: phone ? '+880' + phone : null };
    P.sb.from('profiles').upsert(row).then(function (r) {
      P.busy($('acc-save'), false);
      if (r.error) { P.showAlert($('acc-alert'), P.friendly(r.error)); return; }
      P.sb.auth.updateUser({ data: { full_name: row.full_name, phone: row.phone } });
      P.showAlert($('acc-alert'), 'Saved.', 'ok');
      $('greeting').textContent = greet(name);
      $('account-name').textContent = name;
      $('avatar').textContent = initials(name, state.user.email);
    });
  });

  // ---------- projects ----------
  function loadProjects() {
    return P.sb.from('projects').select('*').order('created_at', { ascending: false }).then(function (r) {
      if (r.error) throw r.error;
      state.projects = r.data || [];
      if (!state.projects.length) { view('empty'); return; }
      var sel = $('project-select');
      sel.textContent = '';
      state.projects.forEach(function (p) { sel.appendChild(h('option', { value: p.id }, p.name)); });
      sel.hidden = state.projects.length < 2;
      var saved = null;
      try { saved = localStorage.getItem('slp-project'); } catch (e) { /* ignore */ }
      state.projectId = state.projects.some(function (p) { return p.id === saved; }) ? saved : state.projects[0].id;
      sel.value = state.projectId;
      return loadProject();
    });
  }

  $('project-select').addEventListener('change', function () {
    state.projectId = this.value;
    state.showAllFiles = false;
    try { localStorage.setItem('slp-project', state.projectId); } catch (e) { /* ignore */ }
    view('loading');
    loadProject().catch(function (err) { P.showAlert($('page-alert'), P.friendly(err)); });
  });

  function loadProject() {
    var pid = state.projectId;
    setContactLinks();
    return Promise.all([
      P.sb.from('milestones').select('*').eq('project_id', pid).order('position', { ascending: true }),
      P.sb.from('invoices').select('*').eq('project_id', pid).order('created_at', { ascending: true }),
      loadFiles()
    ]).then(function (res) {
      if (res[0].error) throw res[0].error;
      if (res[1].error) throw res[1].error;
      renderProject(current(), res[0].data || []);
      renderInvoices(res[1].data || []);
      view('project');
    });
  }

  function renderProject(p, ms) {
    $('project-name').textContent = p.name;
    var meta = [p.website, p.started_on ? 'started ' + P.date(p.started_on) : ''].filter(Boolean).join(' · ');
    $('project-meta').textContent = meta;
    $('project-meta').hidden = !meta;
    $('project-status').textContent = p.status_label || 'In progress';

    var done = ms.filter(function (m) { return m.status === 'done'; }).length;
    var pct = (p.progress !== null && p.progress !== undefined) ? p.progress : (ms.length ? Math.round(done / ms.length * 100) : 0);
    $('progress-num').textContent = pct + '%';
    $('progress-sub').textContent = ms.length ? done + ' of ' + ms.length + ' milestones done' : '';
    $('progress-bar').setAttribute('aria-valuenow', pct);
    requestAnimationFrame(function () { $('progress-bar').firstElementChild.style.width = pct + '%'; });

    var next = ms.filter(function (m) { return m.status !== 'done'; })[0];
    $('next-title').textContent = next ? next.title : (ms.length ? 'All done' : 'Planning');
    var nd = $('next-date');
    nd.textContent = '';
    if (next && next.due_on) { nd.appendChild(P.icon('calendar', 16)); nd.appendChild(document.createTextNode(' Planned for ' + P.date(next.due_on))); }
    else nd.textContent = next ? 'Date to be confirmed' : '';
    nd.style.display = 'flex'; nd.style.alignItems = 'center'; nd.style.gap = '6px';

    var tl = $('timeline');
    tl.textContent = '';
    ms.forEach(function (m) {
      var st = ['done', 'current', 'todo'].indexOf(m.status) >= 0 ? m.status : 'todo';
      var label = st === 'done' ? 'Done' : st === 'current' ? 'In progress' : 'Coming up';
      var dot = h('span', { class: 'tl-dot' });
      if (st === 'done') dot.appendChild(P.icon('check', 14, '#fff'));
      tl.appendChild(h('li', { class: st },
        h('div', { class: 'tl-rail' }, dot, h('span', { class: 'tl-line' })),
        h('div', { class: 'tl-body' },
          h('b', null, m.title, h('span', { class: 'sr-only' }, ' (' + label + ')')),
          m.note ? h('span', null, m.note) : null,
          m.due_on && st !== 'done' ? h('span', null, 'Planned for ' + P.date(m.due_on)) : null)));
    });
    $('timeline-empty').hidden = ms.length > 0;

    var hasAction = !!(p.client_action_title && p.client_action_title.trim());
    $('waiting').hidden = !hasAction;
    if (hasAction) {
      $('waiting-title').textContent = p.client_action_title;
      $('waiting-body').textContent = p.client_action_body || '';
      $('waiting-body').hidden = !p.client_action_body;
    }
  }

  // ---------- invoices ----------
  function renderInvoices(list) {
    var body = $('inv-body');
    body.textContent = '';
    var due = 0, dueCount = 0, dueNote = '';
    list.forEach(function (inv) {
      var open = inv.status === 'due' || inv.status === 'overdue';
      if (open) {
        due += Number(inv.amount_bdt) || 0;
        dueCount++;
        if (!dueNote) dueNote = inv.status === 'overdue' ? 'Overdue' : (inv.due_note || (inv.due_on ? 'Due ' + P.date(inv.due_on) : 'Due'));
      }
      var chip;
      if (inv.status === 'paid') chip = h('span', { class: 'chip chip-ok' }, 'Paid' + (inv.paid_via ? ' · ' + inv.paid_via : ''));
      else if (inv.status === 'overdue') chip = h('span', { class: 'chip chip-bad' }, 'Overdue');
      else chip = h('span', { class: 'chip chip-warn' }, inv.due_note || (inv.due_on ? 'Due ' + P.date(inv.due_on) : 'Due'));

      var action = null;
      if (open) {
        var safePay = /^https:\/\//i.test(inv.pay_url || '') ? inv.pay_url : null;
        action = h('a', {
          class: 'pay-btn', target: '_blank', rel: 'noopener noreferrer',
          href: safePay || P.wa('Hi ShuvroLabs, I want to pay invoice ' + inv.number + ' (' + P.money(inv.amount_bdt) + '). How should I pay?')
        }, 'Pay now');
      } else if (inv.paid_on) {
        action = h('span', { class: 'sub' }, P.date(inv.paid_on));
      }
      body.appendChild(h('tr', null,
        h('th', { scope: 'row' }, inv.number),
        h('td', { style: 'color:var(--ink-2)' }, inv.description || ''),
        h('td', { class: 'num' }, P.money(inv.amount_bdt)),
        h('td', null, chip),
        h('td', { class: 'end' }, action)));
    });
    $('inv-wrap').hidden = !list.length;
    $('inv-empty').hidden = !!list.length;
    $('due-amount').textContent = P.money(due);
    $('due-note').textContent = due ? dueNote : (list.length ? 'Nothing due right now' : 'No invoices yet');
    $('due-note').style.color = due ? 'var(--warn)' : '';
    $('due-note').style.fontWeight = due ? '600' : '';
    $('nav-due').hidden = !dueCount;
    $('nav-due').textContent = dueCount + ' due';
  }

  // ---------- files ----------
  function loadFiles() {
    return P.sb.from('project_files').select('*').eq('project_id', state.projectId).order('created_at', { ascending: false }).then(function (r) {
      if (r.error) throw r.error;
      state.files = r.data || [];
      renderFiles();
    });
  }

  function extClass(name) {
    var ext = (name.split('.').pop() || '').toLowerCase();
    if (ext === 'pdf') return ['PDF', 'pdf'];
    if (/^(doc|docx|txt|rtf|odt)$/.test(ext)) return ['DOC', 'doc'];
    if (/^(xls|xlsx|csv)$/.test(ext)) return ['XLS', 'doc'];
    if (/^(png|jpe?g|gif|webp|heic|svg)$/.test(ext)) return ['IMG', 'img'];
    if (/^(mp4|mov)$/.test(ext)) return ['VID', 'img'];
    return [(ext || 'file').slice(0, 3).toUpperCase(), ''];
  }
  function size(bytes) {
    if (!bytes) return '';
    return bytes > 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }

  function renderFiles() {
    var ul = $('file-list');
    ul.textContent = '';
    var list = state.showAllFiles ? state.files : state.files.slice(0, FILES_SHOWN);
    list.forEach(function (f) {
      var e = extClass(f.name);
      var meta = [f.category, f.uploaded_by === 'client' ? 'uploaded by you' : 'shared by ShuvroLabs', P.date(f.created_at), size(f.size_bytes)].filter(Boolean).join(' · ');
      var btn = h('button', { type: 'button', class: 'file', title: 'Download ' + f.name },
        h('span', { class: 'file-ext ' + e[1], 'aria-hidden': 'true' }, e[0]),
        h('span', { class: 'file-text' }, h('b', null, f.name), h('span', null, meta)),
        P.icon('download', 18));
      btn.addEventListener('click', function () { download(f, btn); });
      ul.appendChild(h('li', null, btn));
    });
    $('files-empty').hidden = state.files.length > 0;
    $('files-more').hidden = state.showAllFiles || state.files.length <= FILES_SHOWN;
    $('files-more').textContent = 'Show all ' + state.files.length + ' files';
  }
  $('files-more').addEventListener('click', function () { state.showAllFiles = true; renderFiles(); });

  function download(f, btn) {
    btn.setAttribute('aria-busy', 'true');
    P.sb.storage.from('project-files').createSignedUrl(f.storage_path, 60, { download: f.name }).then(function (r) {
      btn.removeAttribute('aria-busy');
      if (r.error || !r.data) { P.toast('Could not open this file. Please try again.'); return; }
      window.location.href = r.data.signedUrl;
    });
  }

  document.querySelectorAll('[data-upload]').forEach(function (b) {
    b.addEventListener('click', function () { $('file-input').click(); });
  });

  $('file-input').addEventListener('change', function () {
    var files = Array.prototype.slice.call(this.files || []);
    this.value = '';
    if (!files.length) return;
    var tooBig = files.filter(function (f) { return f.size > MAX_MB * 1048576; });
    if (tooBig.length) {
      P.showAlert($('upload-alert'), tooBig.map(function (f) { return f.name; }).join(', ') + ' is larger than ' + MAX_MB + ' MB. Send big files by Google Drive link on WhatsApp instead.');
      files = files.filter(function (f) { return f.size <= MAX_MB * 1048576; });
      if (!files.length) return;
    } else {
      P.showAlert($('upload-alert'), '');
    }
    var buttons = document.querySelectorAll('[data-upload]');
    buttons.forEach(function (b) { P.busy(b, true, 'Uploading ' + files.length + '…'); });
    var done = 0, failed = [];
    var uploads = files.map(function (file, i) {
      var clean = file.name.normalize('NFKD').replace(/[^\w.\-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(-120) || 'file';
      var path = state.user.id + '/' + state.projectId + '/' + (Date.now() + i) + '-' + clean;
      return P.sb.storage.from('project-files').upload(path, file, { upsert: false, contentType: file.type || undefined }).then(function (r) {
        if (r.error) failed.push(file.name); else done++;
      });
    });
    Promise.all(uploads).then(function () {
      buttons.forEach(function (b) { P.busy(b, false); });
      if (failed.length) P.showAlert($('upload-alert'), 'Could not upload: ' + failed.join(', ') + '. Please try again.');
      if (done) P.toast(done === 1 ? 'File uploaded. Thank you!' : done + ' files uploaded. Thank you!');
      state.showAllFiles = false;
      return loadFiles();
    }).catch(function (err) {
      buttons.forEach(function (b) { P.busy(b, false); });
      P.showAlert($('upload-alert'), P.friendly(err));
    });
  });

  // highlight the section in the side menu
  var links = document.querySelectorAll('.side a[href^="#"]');
  links.forEach(function (a) {
    a.addEventListener('click', function () {
      links.forEach(function (x) { x.removeAttribute('aria-current'); });
      a.setAttribute('aria-current', 'page');
    });
  });
})();
