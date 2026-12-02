(() => {
  'use strict';

  // ===== AFFILIATE LINKS: paste your own affiliate links here =====
  // Only programs that pay in Bangladesh via bKash / Nagad / Rocket.
  // After each program approves you, copy your tracking link from its
  // affiliate dashboard and replace the plain link below.
  // Every link on the blog with data-aff="KEY" uses the value for that KEY.
  const AFFILIATE = {
    datahostbd: 'https://www.datahostbd.com/?ref=MBSX4OVE',  // DataHost BD: bKash, Nagad, bank
    bdwebs: 'https://cp.bdwebs.com/s/regular-number-44/614',      // BDWebs web hosting (aff 614): bKash, Rocket, Nagad
    tenms: 'https://10ms.io/pXtusR',                           // 10 Minute School: bKash
    hostinger: 'https://www.hostinger.com/?REFERRALCODE=2N6MDHOSSQEW',  // Hostinger referral: PayPal / wire / Hostinger balance
    limda: 'https://ap.limda.net/aff.php?aff=229',               // Limda BDIX hosting (aff 229)
    techdeal: 'https://www.techdeal.com.bd/?tracking=8kej2W990Z2LzbVU1ByVkvPFjoe2x5CA5ZoiqibYW9JMOcTEZqfUPhrThEzRDUtQ'  // TechDeal gadgets; the ?tracking= code works on any techdeal.com.bd product URL
  };
  // ================================================================

  document.querySelectorAll('[data-aff]').forEach(link => {
    const url = AFFILIATE[link.dataset.aff];
    if (url) link.href = url;
    link.rel = 'sponsored noopener noreferrer';
    link.target = '_blank';
  });

  // Blog index: search + topic tabs
  const search = document.getElementById('post-search');
  const cards = [...document.querySelectorAll('.post-grid .post-card')];
  const tabs = [...document.querySelectorAll('.post-tabs .tab')];
  const empty = document.getElementById('post-empty');
  let tag = 'all';
  const apply = () => {
    const q = (search ? search.value : '').trim().toLowerCase();
    let shown = 0;
    cards.forEach(card => {
      const ok = (tag === 'all' || card.dataset.tag === tag) && (!q || card.textContent.toLowerCase().includes(q));
      card.hidden = !ok;
      if (ok) shown++;
    });
    if (empty) empty.hidden = shown > 0;
  };
  if (search) search.addEventListener('input', apply);
  tabs.forEach(t => t.addEventListener('click', () => {
    tag = t.dataset.tag;
    tabs.forEach(b => { b.classList.toggle('active', b === t); b.setAttribute('aria-pressed', String(b === t)); });
    apply();
  }));

  // Header, menu and footer behaviour come from /script.js.
})();
