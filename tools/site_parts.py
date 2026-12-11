"""Shared header, footer and icon sprite for every ShuvroLabs page.

Used by tools/build_site.py (main pages) and tools/build_blog.py (blog pages).
Edit the menu, footer or contact details here, then run:
    python3 tools/build_site.py && python3 tools/build_blog.py
"""

EMAIL = 'muhammadhossain.27.2001@gmail.com'
PHONE = '01884-810350'
WA = 'https://wa.me/8801884810350?text=' + 'Hi%20ShuvroLabs!%20I%20found%20you%20on%20your%20website%20and%20want%20to%20discuss%20a%20project.'
FB = 'https://www.facebook.com/profile.php?id=61595728853182'
LI = 'https://www.linkedin.com/company/144095780/'
GH = 'https://github.com/your-hossain-bhai'
MSG = 'https://m.me/61595728853182'

# Google Tag Manager, loaded on every page (main pages via build_site.py, blog via build_blog.py)
GTM_ID = 'GTM-KV6Q9372'
GTM = ("<!-- Google Tag Manager -->\n"
       "  <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});"
       "var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;"
       "j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})"
       "(window,document,'script','dataLayer','" + GTM_ID + "');</script>\n"
       "  <!-- End Google Tag Manager -->")

SPRITE = '''<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
    <symbol id="i-arrow-up" viewBox="0 0 24 24"><path d="M7 17L17 7M8 7h9v9"/></symbol>
    <symbol id="i-chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></symbol>
    <symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol>
    <symbol id="i-check-circle" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.8"/></symbol>
    <symbol id="i-spark" viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/></symbol>
    <symbol id="i-web" viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/></symbol>
    <symbol id="i-phone" viewBox="0 0 24 24"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18h2"/></symbol>
    <symbol id="i-chip" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4M10 10h4v4h-4z"/></symbol>
    <symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></symbol>
    <symbol id="i-trend" viewBox="0 0 24 24"><path d="M3 17l6-6 4 4 8-8M15 7h6v6"/></symbol>
    <symbol id="i-target" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/></symbol>
    <symbol id="i-video" viewBox="0 0 24 24"><rect x="2.5" y="6" width="13" height="12" rx="2"/><path d="M15.5 10.5l6-3.5v10l-6-3.5"/></symbol>
    <symbol id="i-layers" viewBox="0 0 24 24"><path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5"/></symbol>
    <symbol id="i-compass" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></symbol>
    <symbol id="i-coffee" viewBox="0 0 24 24"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 2.5v3M11.5 2.5v3"/></symbol>
    <symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></symbol>
    <symbol id="i-share" viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></symbol>
    <symbol id="i-star" viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.8z"/></symbol>
    <symbol id="i-copy" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/></symbol>
    <symbol id="i-chat" viewBox="0 0 24 24"><path d="M4 19.5l1.3-3.9A8 8 0 1 1 8.5 19z"/></symbol>
    <symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6 8.5-6"/></symbol>
    <symbol id="i-call" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></symbol>
    <symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></symbol>
    <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol>
    <symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></symbol>
    <symbol id="i-cart" viewBox="0 0 24 24"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3.5h3l2.4 11.2a1.6 1.6 0 0 0 1.6 1.3h8.4a1.6 1.6 0 0 0 1.6-1.2l1.6-6.8H6.4"/></symbol>
    <symbol id="i-book" viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></symbol>
    <symbol id="i-food" viewBox="0 0 24 24"><path d="M7 2v8a2 2 0 0 0 2 2v10M5 2v6M9 2v6M17 22V2c-2.5 1.5-3.5 4-3.5 8h3.5"/></symbol>
    <symbol id="i-health" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/></symbol>
    <symbol id="i-home" viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></symbol>
    <symbol id="i-leaf" viewBox="0 0 24 24"><path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l7-7"/></symbol>
    <symbol id="i-rocket" viewBox="0 0 24 24"><path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M9 13l2 2M14.5 4.5C17 3 21 3 21 3s0 4-1.5 6.5L13 16l-5-5z"/><circle cx="15.5" cy="8.5" r="1.5"/></symbol>
    <symbol id="i-scissors" viewBox="0 0 24 24"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/></symbol>
    <symbol id="i-plane" viewBox="0 0 24 24"><path d="M10.5 13.5L3 11l1.5-1.5 8 .5 4-4.5a2 2 0 0 1 3 3l-4.5 4 .5 8L14 22l-2.5-7.5L8 18v3l-1.5 1-1-3.5L2 17.5 3 16h3z"/></symbol>
    <symbol id="i-building" viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/></symbol>
    <symbol id="i-gear" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></symbol>
    <symbol id="i-github" viewBox="0 0 24 24"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></symbol>
    <symbol id="i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></symbol>
    <symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></symbol>
    <symbol id="i-moon" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z"/></symbol>
    <symbol id="i-monitor" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></symbol>
  </defs>
</svg>'''


def ic(name, cls='ic'):
    return f'<svg class="{cls}" aria-hidden="true"><use href="#i-{name}"/></svg>'


# Services: the single list used by the mega menu, footer, services page and forms.
SERVICES = [
    ('web', 'web', 'Web development', 'Web Design & Development',
     ['Business websites', 'Landing pages', 'E-commerce stores', 'Web apps & dashboards', 'Website fixes & speed']),
    ('apps', 'phone', 'Mobile apps', 'Mobile App Development',
     ['Flutter apps for Android & iOS', 'Login, database & admin panel', 'Play Store publishing', 'App UI/UX design', 'API integrations']),
    ('marketing', 'trend', 'Digital marketing', 'Digital Marketing',
     ['Facebook page management', 'Meta ads setup', 'Content calendar', 'Lead generation', 'Monthly reports']),
    ('seo', 'search', 'SEO & local search', 'SEO & Search Visibility',
     ['Google Business Profile', 'On-page SEO', 'Keyword research', 'Search Console setup', 'Speed & technical fixes']),
    ('branding', 'layers', 'Branding & design', 'Branding & UI/UX',
     ['Logo & brand kit', 'Social media templates', 'Packaging & print', 'Pitch decks', 'UI design']),
    ('video', 'video', 'Video editing', 'Video Editing & Production',
     ['Reels, Shorts & TikTok', 'Promo & product videos', 'Captions & subtitles', 'Motion graphics', 'Colour & sound']),
]


LANGS = [('en','English'),('bn','বাংলা'),('hi','हिन्दी'),('ur','اردو'),('ar','العربية'),('zh-CN','中文'),('es','Español'),('fr','Français'),('de','Deutsch'),('pt','Português'),('ru','Русский'),('ja','日本語'),('ko','한국어'),('ms','Bahasa Melayu'),('id','Bahasa Indonesia'),('tr','Türkçe'),('it','Italiano')]


def prefs():
    langs = ''.join(f'<button type="button" class="pref-opt" data-lang="{c}" lang="{c}">{n}</button>' for c, n in LANGS if c not in ('en', 'bn'))
    return f'''<div class="pref">
          <button class="icon-btn" id="lang-btn" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="lang-menu" title="Language / ভাষা">{ic('globe')}<span class="lang-code notranslate" translate="no">EN</span></button>
          <div class="pref-menu lang-menu notranslate" id="lang-menu" translate="no" hidden>
            <div class="pref-quick"><button type="button" class="pref-opt" data-lang="en">English</button><button type="button" class="pref-opt" data-lang="bn" lang="bn">বাংলা</button></div>
            <div class="pref-label">More languages</div>
            <div class="pref-grid">{langs}</div>
            <p class="pref-note">Translations other than the original page use Google Translate.</p>
          </div>
        </div>
        <div class="pref">
          <button class="icon-btn" id="theme-btn" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="theme-menu" title="Theme: system">{ic('sun', 'ic t-light')}{ic('moon', 'ic t-dark')}{ic('monitor', 'ic t-system')}<span class="sr-only">Theme</span></button>
          <div class="pref-menu theme-menu" id="theme-menu" hidden>
            <button type="button" class="pref-opt" data-theme-set="light">{ic('sun')} Light</button>
            <button type="button" class="pref-opt" data-theme-set="dark">{ic('moon')} Dark</button>
            <button type="button" class="pref-opt" data-theme-set="system">{ic('monitor')} System</button>
          </div>
        </div>'''


def nav_link(href, label, key, active):
    cur = ' aria-current="page"' if key == active else ''
    return f'<a class="nav-link" href="{href}"{cur}>{label}</a>'


import datetime as _dt
YEAR = _dt.date.today().year


def header(active=''):
    mega = ''.join(
        f'<div class="mega-col"><a class="mega-title" href="/services/#{sid}"><span class="mega-ic">{ic(icon)}</span>{title}</a>'
        + ''.join(f'<a class="mega-item" href="/services/#{sid}">{item}</a>' for item in items[:4])
        + f'<a class="mega-more" href="/services/#{sid}">Explore {title[0].lower() + title[1:] if not title.startswith("SEO") else title} {ic("arrow")}</a></div>'
        for sid, icon, title, _, items in SERVICES)
    svc_cur = ' aria-current="page"' if active == 'services' else ''
    return f'''<a class="skip-link" href="#main">Skip to main content</a>
  <header class="site-header" id="site-header">
    <div class="container header-inner">
      <a class="brand" href="/" aria-label="ShuvroLabs home">
        <img class="brand-mark" src="/assets/shuvrolabs-mark-dark.png" alt="" width="40" height="36" />
        <span class="brand-name notranslate" translate="no">ShuvroLabs<small>Your Vision. Our Creation.</small></span>
      </a>
      <nav id="main-nav" class="main-nav" aria-label="Main navigation">
        <div class="nav-pill">
          {nav_link('/', 'Home', 'home', active)}
          <div class="nav-item has-mega">
            <a class="nav-link" href="/services/"{svc_cur}>Services</a><button class="mega-toggle" type="button" aria-expanded="false" aria-label="Show all services">{ic('chev')}</button>
            <div class="mega"><div class="mega-panel"><div class="mega-grid">{mega}</div>
              <div class="mega-foot"><span>Not sure what you need? We'll help you pick.</span><a class="btn btn-primary btn-sm" href="/contact/">Get a free plan {ic('arrow')}</a></div>
            </div></div>
          </div>
          {nav_link('/#work', 'Work', 'work', active)}
          {nav_link('/#pricing', 'Pricing', 'pricing', active)}
          {nav_link('/about/', 'About', 'about', active)}
          {nav_link('/blog/', 'Blog', 'blog', active)}
          {nav_link('/contact/', 'Contact', 'contact', active)}
        </div>
        <a href="/portal/" class="nav-link nav-mobile-only">Client login</a>
        <a href="/contact/" class="btn btn-primary nav-mobile-only">Discuss your project {ic('arrow-up')}</a>
      </nav>
      <div class="header-actions">
        {prefs()}
        <a class="header-login" href="/portal/">Client login</a>
        <a class="btn btn-primary btn-sm header-cta" href="/contact/">Discuss your project {ic('arrow-up')}</a>
        <button id="menu-toggle" class="menu-toggle" type="button" aria-label="Open menu" aria-controls="main-nav" aria-expanded="false"><span></span><span></span><span></span></button>
      </div>
    </div>
  </header>'''


def footer(guides='', cta=True):
    svc = ''.join(f'<a href="/services/#{sid}">{title}</a>' for sid, _, title, _, _ in SERVICES)
    guides_col = f'<div class="footer-col"><h4>Free guides</h4>{guides}<a href="/blog/" lang="bn">সব লেখা →</a></div>' if guides else ''
    cta_html = f'''<div class="footer-cta">
        <div><h2>Let's build what's next for your business.</h2><p>Free 15-minute call. Written quote. Pay half after you approve.</p></div>
        <div class="footer-cta-actions"><a class="btn btn-primary btn-lg" href="/contact/">Discuss your project {ic('arrow-up')}</a><a class="btn btn-dark-ghost btn-lg" href="{WA}" target="_blank" rel="noopener noreferrer">{ic('chat')} WhatsApp</a></div>
      </div>''' if cta else ''
    return f'''<a class="float-chat" id="float-chat" href="{WA}" target="_blank" rel="noopener noreferrer" aria-label="Chat with ShuvroLabs on WhatsApp">{ic('chat')}<span>WhatsApp us</span></a>
  <footer class="site-footer">
    <div class="container">
      {cta_html}
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="brand brand-light" href="/" aria-label="ShuvroLabs home"><img class="brand-mark" src="/assets/shuvrolabs-mark.png" alt="" width="40" height="36" /><span class="brand-name notranslate" translate="no">ShuvroLabs<small>Digital Service Company</small></span></a>
          <p class="footer-motto">Your Vision. <span>Our Creation.</span></p>
          <p>ShuvroLabs is a digital service company in Chattogram, Bangladesh. We build websites and apps, design brands, edit videos and run marketing for growing businesses.</p>
          <ul class="footer-contact">
            <li>{ic('mail')}<a href="mailto:{EMAIL}">{EMAIL}</a></li>
            <li>{ic('call')}<a href="{WA}" target="_blank" rel="noopener noreferrer">{PHONE} (WhatsApp)</a></li>
            <li>{ic('pin')}<span>Chattogram, Bangladesh · Working worldwide</span></li>
          </ul>
        </div>
        <div class="footer-col"><h4>Quick links</h4><a href="/">Home</a><a href="/services/">Services</a><a href="/#work">Our work</a><a href="/#pricing">Pricing</a><a href="/about/">About us</a><a href="/blog/">Blog</a><a href="/contact/">Contact</a><a href="/support/">Support us</a><a href="/portal/">Client login</a><a href="/privacy/">Privacy Policy</a></div>
        <div class="footer-col"><h4>Services</h4>{svc}</div>
        {guides_col}
      </div>
      <div class="footer-bottom"><span>© {YEAR} ShuvroLabs · Your Vision. Our Creation. · All rights reserved.</span><div class="footer-social"><a href="{FB}" target="_blank" rel="noopener noreferrer">Facebook</a><a href="{LI}" target="_blank" rel="noopener noreferrer">LinkedIn</a><a href="{GH}" target="_blank" rel="noopener noreferrer">GitHub</a><a href="/privacy/">Privacy</a><a href="#top">Back to top ↑</a></div></div>
    </div>
  </footer>'''


FONTS = '''<script>(function(){try{var t=localStorage.getItem('sl-theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t);}catch(e){}})();</script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />'''
