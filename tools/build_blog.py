"""Build the ShuvroLabs blog.

Usage: python3 tools/build_blog.py
Reads blog-src/posts.json and blog-src/posts/<slug>.html, writes shuvrolabs-site/blog/** and shuvrolabs-site/sitemap.xml.
"""
import os, json, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://www.shuvrolabs.tech'
OUT = os.path.join(ROOT, 'shuvrolabs-site', 'blog')
SRC = os.path.join(ROOT, 'blog-src', 'posts')

BN_DIGITS = str.maketrans('0123456789', '০১২৩৪৫৬৭৮৯')
BN_MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর']


def date_bn(iso):
    y, m, d = iso.split('-')
    return f'{int(d)} {BN_MONTHS[int(m) - 1]} {y}'.translate(BN_DIGITS)


POSTS = json.load(open(os.path.join(ROOT, 'blog-src', 'posts.json'), encoding='utf-8'))
POSTS.sort(key=lambda p: p['date'], reverse=True)

FB = 'https://www.facebook.com/profile.php?id=61595728853182'
LI = 'https://www.linkedin.com/company/144095780/'
MSG = 'https://m.me/61595728853182'

COFFEE_SVG = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 2.5v3M11.5 2.5v3"/></svg>'
CHAT_SVG = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5l1.3-3.9A8 8 0 1 1 8.5 19z"/></svg>'

HEADER = f'''  <a class="skip-link" href="#main">Skip to main content</a>
  <header class="site-header" id="site-header">
    <div class="container header-inner">
      <a class="brand" href="/" aria-label="ShuvroLabs home">
        <img class="brand-mark" src="/assets/shuvrolabs-mark-dark.png" alt="" width="40" height="36" />
        <span class="brand-name">ShuvroLabs<small>Digital Service Company</small></span>
      </a>
      <nav id="main-nav" class="main-nav" aria-label="Main navigation">
        <a href="/#services">Services</a>
        <a href="/#work">Work</a>
        <a href="/#pricing">Pricing</a>
        <a href="/blog/">Blog</a>
        <a href="/#about">About</a>
        <a href="/#support" class="nav-mobile-only">Support us</a>
        <a href="/#contact" class="btn btn-primary nav-mobile-only">Start a project</a>
      </nav>
      <div class="header-actions">
        <a class="btn btn-coffee btn-sm" href="/#support">{COFFEE_SVG}<span>Buy me a coffee</span></a>
        <a class="btn btn-primary btn-sm header-cta" href="/#contact">Start a project</a>
        <button id="menu-toggle" class="menu-toggle" type="button" aria-label="Open menu" aria-controls="main-nav" aria-expanded="false"><span></span><span></span><span></span></button>
      </div>
    </div>
  </header>'''

FOOTER = f'''  <a class="float-chat" href="{MSG}" target="_blank" rel="noopener noreferrer" aria-label="Chat with ShuvroLabs">{CHAT_SVG}<span>Chat with us</span></a>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="brand brand-light" href="/" aria-label="ShuvroLabs home"><img class="brand-mark" src="/assets/shuvrolabs-mark.png" alt="" width="40" height="36" /><span class="brand-name">ShuvroLabs<small>Digital Service Company</small></span></a>
          <p>Websites, apps, video and marketing for growing businesses. Based in Chattogram, working worldwide.</p>
          <a class="btn btn-coffee btn-sm" href="/#support">{COFFEE_SVG}<span>Buy me a coffee</span></a>
        </div>
        <div class="footer-col"><h4>Explore</h4><a href="/#services">Services</a><a href="/#work">Our work</a><a href="/#pricing">Pricing</a><a href="/blog/">Blog</a><a href="/#about">About</a></div>
        <div class="footer-col"><h4>Guides</h4>{''.join(f'<a href="/blog/{p["slug"]}/" lang="bn">{html.escape(p["title"].split(":")[0])}</a>' for p in POSTS[:4])}<a href="/blog/" lang="bn">সব লেখা →</a></div>
        <div class="footer-col"><h4>Connect</h4><a href="/#contact">Start a project</a><a href="{FB}" target="_blank" rel="noopener noreferrer">Facebook</a><a href="{LI}" target="_blank" rel="noopener noreferrer">LinkedIn</a></div>
      </div>
      <div class="footer-bottom"><span>© 2025 ShuvroLabs. All rights reserved.</span><span>Muhammad Hossain, Founder &amp; CEO</span><a href="#top">Back to top ↑</a></div>
    </div>
  </footer>'''


def head(title, desc, url, extra=''):
    return f'''<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#ffffff" />
  <title>{html.escape(title)}</title>
  <meta name="description" content="{html.escape(desc)}" />
  <link rel="canonical" href="{url}" />
  <meta property="og:site_name" content="ShuvroLabs" />
  <meta property="og:title" content="{html.escape(title)}" />
  <meta property="og:description" content="{html.escape(desc)}" />
  <meta property="og:url" content="{url}" />
  <meta property="og:image" content="{SITE}/assets/shuvrolabs-original.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" type="image/png" href="/assets/favicon.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/style.css" />
  <link rel="stylesheet" href="/blog/blog.css" />
  <script src="/blog/blog.js" defer></script>
  <meta name="google-adsense-account" content="ca-pub-7237759996121208" />
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7237759996121208" crossorigin="anonymous"></script>
{extra}</head>
<body class="blog-body" id="top">
'''


def ld(obj):
    return '  <script type="application/ld+json">\n' + json.dumps(obj, ensure_ascii=False, indent=2) + '\n  </script>\n'


os.makedirs(OUT, exist_ok=True)

# Small affiliate box added to post pages whose body has no affiliate button of its own.
# Keys must exist in shuvrolabs-site/blog/blog.js (AFFILIATE).
AFF_LINKS = {
    'datahostbd': ('DataHost BD হোস্টিং', 'https://www.datahostbd.com/?ref=MBSX4OVE'),
    'bdwebs': ('BDWebs হোস্টিং', 'https://cp.bdwebs.com/s/regular-number-44/614'),
    'tenms': ('10 Minute School কোর্স', 'https://10ms.io/pXtusR'),
}
AFF_BY_TAG = {
    'TECH GUIDE': ('নতুন স্কিল শিখতে চান?', ['tenms']),
    'VIDEO': ('ভিডিও এডিটিংসহ নতুন স্কিল শিখতে চান?', ['tenms']),
    'CAREER': ('ক্যারিয়ারের জন্য নতুন স্কিল শিখতে চান?', ['tenms', 'datahostbd']),
}
AFF_DEFAULT = ('নিজের ওয়েবসাইট শুরু করতে চান? bKash/Nagad-এ পেমেন্ট করা যায় এমন দেশি হোস্টিং:', ['datahostbd', 'bdwebs'])


SUPPORT = ('<aside class="support-mini" aria-label="Support ShuvroLabs"><p>এই লেখা কাজে লাগলে একটা কফি খাওয়াতে পারেন। bKash-এ ছোট সাপোর্টও আমাদের ফ্রি গাইড লিখতে সাহায্য করে।</p>'
           f'<a class="btn btn-coffee btn-sm" href="/#support">{COFFEE_SVG}<span>Buy me a coffee</span></a></aside>')


def aff_box(p, body):
    if 'data-aff=' in body:
        return ''
    label, keys = AFF_BY_TAG.get(p['tag'], AFF_DEFAULT)
    links = ''.join(f'<a class="aff-btn" data-aff="{k}" href="{AFF_LINKS[k][1]}">{AFF_LINKS[k][0]} <span>↗</span></a>' for k in keys)
    return (f'<aside class="aff-mini" aria-label="Affiliate links"><p class="aff-mini-title">{label}</p>'
            f'<div class="aff-box">{links}</div>'
            '<p class="aff-mini-note">এগুলো affiliate লিংক। কিনলে ShuvroLabs সামান্য কমিশন পায়, আপনার দাম বাড়ে না।</p></aside>')


# post pages
for p in POSTS:
    url = f'{SITE}/blog/{p["slug"]}/'
    body = open(os.path.join(SRC, p['slug'] + '.html'), encoding='utf-8').read()
    others = [o for o in POSTS if o is not p][:3]
    related = '<div class="related"><h2>আরও পড়ুন</h2><ul>' + ''.join(
        f'<li><a href="/blog/{o["slug"]}/">{html.escape(o["title"])}</a></li>' for o in others) + '</ul></div>'
    schema = ld({
        '@context': 'https://schema.org', '@type': 'BlogPosting',
        'headline': p['title'], 'description': p['desc'], 'inLanguage': 'bn',
        'datePublished': p['date'], 'dateModified': p.get('updated', p['date']), 'mainEntityOfPage': url,
        'image': f'{SITE}/assets/shuvrolabs-original.png',
        'author': {'@type': 'Organization', 'name': 'ShuvroLabs', 'url': SITE + '/'},
        'publisher': {'@type': 'Organization', 'name': 'ShuvroLabs',
                      'logo': {'@type': 'ImageObject', 'url': f'{SITE}/assets/shuvrolabs-original.png'}},
    })
    page = head(p['title'] + ' | ShuvroLabs', p['desc'], url, schema) + HEADER + f'''
  <main id="main">
    <section class="blog-hero">
      <div class="container">
        <div class="eyebrow"><a href="/blog/">Blog</a> / {p['tag']}</div>
        <h1>{html.escape(p['title'])}</h1>
        <p>{html.escape(p['desc'])}</p>
        <div class="blog-meta"><span>ShuvroLabs</span><span>{date_bn(p['date'])}</span><span>পড়তে {p['read']}</span></div>
      </div>
    </section>
    <section class="article-wrap">
      <div class="container">
        <article class="article">
{body}
{aff_box(p, body)}
{SUPPORT}
{related}
        </article>
      </div>
    </section>
  </main>
''' + FOOTER + '\n</body>\n</html>\n'
    os.makedirs(os.path.join(OUT, p['slug']), exist_ok=True)
    open(os.path.join(OUT, p['slug'], 'index.html'), 'w', encoding='utf-8').write(page)

# blog index
cards = ''.join(f'''<a class="post-card" href="/blog/{p['slug']}/"><span class="post-tag">{p['tag']}</span><h2>{html.escape(p['title'])}</h2><p>{html.escape(p['desc'])}</p><span class="read-more">পড়ুন · {p['read']} <span aria-hidden="true">→</span></span></a>''' for p in POSTS)
title = 'ShuvroLabs Blog — ওয়েবসাইট, টেক ও ডিজিটাল মার্কেটিং গাইড'
desc = 'বাংলায় সহজ ভাষায় ওয়েবসাইট বানানো, ল্যাপটপ কেনা, Facebook মার্কেটিং আর ছোট ব্যবসার ডিজিটাল গ্রোথ নিয়ে প্র্যাকটিক্যাল গাইড।'
schema = ld({'@context': 'https://schema.org', '@type': 'Blog', 'name': 'ShuvroLabs Blog', 'url': SITE + '/blog/', 'inLanguage': 'bn',
             'blogPost': [{'@type': 'BlogPosting', 'headline': p['title'], 'url': f'{SITE}/blog/{p["slug"]}/'} for p in POSTS]})
page = head(title, desc, SITE + '/blog/', schema) + HEADER + f'''
  <main id="main">
    <section class="blog-hero">
      <div class="container">
        <div class="eyebrow">ShuvroLabs Blog</div>
        <h1>ওয়েবসাইট, টেক আর ডিজিটাল মার্কেটিং — সহজ বাংলায়।</h1>
        <p>ছোট ব্যবসা, ছাত্র আর নতুন উদ্যোক্তাদের জন্য প্র্যাকটিক্যাল গাইড। যা নিজেরা কাজ করে শিখেছি, তাই লিখি।</p>
      </div>
    </section>
    <section class="post-list">
      <div class="container"><div class="post-grid">{cards}</div></div>
    </section>
  </main>
''' + FOOTER + '\n</body>\n</html>\n'
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(page)
print('built', len(POSTS) + 1, 'pages')

# sitemap
latest = max(p.get('updated', p['date']) for p in POSTS)
urls=[(SITE+'/','1.0',latest),(SITE+'/blog/','0.8',latest)]+[(f"{SITE}/blog/{p['slug']}/",'0.7',p.get('updated', p['date'])) for p in POSTS]
sm='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{u}</loc><lastmod>{lm}</lastmod><priority>{pr}</priority></url>\n' for u,pr,lm in urls)+'</urlset>\n'
open(os.path.join(ROOT, 'shuvrolabs-site', 'sitemap.xml'), 'w', encoding='utf-8').write(sm)
print('sitemap', len(urls))
