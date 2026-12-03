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

import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import site_parts as SP
import build_site

HEADER = '  ' + SP.header('blog')
FOOTER = '  ' + SP.footer(build_site.guides_links(POSTS))


def head(title, desc, url, extra=''):
    return f'''<!DOCTYPE html>
<html lang="bn">
<head>
  {SP.GTM}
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
  {SP.FONTS}
  <link rel="stylesheet" href="/style.css" />
  <link rel="stylesheet" href="/blog/blog.css" />
  <script src="/script.js" defer></script>
  <script src="/blog/blog.js" defer></script>
  <meta name="google-adsense-account" content="ca-pub-7237759996121208" />
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7237759996121208" crossorigin="anonymous"></script>
{extra}</head>
<body class="blog-body" id="top">
{SP.SPRITE}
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
    'limda': ('Limda হোস্টিং', 'https://ap.limda.net/aff.php?aff=229'),
    'techdeal': ('TechDeal-এ দেখুন', 'https://www.techdeal.com.bd/?tracking=8kej2W990Z2LzbVU1ByVkvPFjoe2x5CA5ZoiqibYW9JMOcTEZqfUPhrThEzRDUtQ'),
}
AFF_BY_TAG = {
    'TECH GUIDE': ('নতুন স্কিল শিখতে চান?', '10 Minute School-এ বাংলায় নানা স্কিলের কোর্স আছে, পেমেন্ট করা যায় bKash দিয়ে।', ['tenms']),
    'VIDEO': ('নতুন স্কিল শিখতে চান?', '10 Minute School-এ বাংলায় নানা স্কিলের কোর্স আছে, পেমেন্ট করা যায় bKash দিয়ে।', ['tenms']),
    'CAREER': ('ক্যারিয়ারের প্রস্তুতি নিচ্ছেন?', 'স্কিল শেখার জন্য 10 Minute School, আর নিজের পোর্টফোলিও সাইটের জন্য দেশি হোস্টিং।', ['tenms', 'datahostbd']),
}
AFF_DEFAULT = ('ওয়েবসাইটের জন্য হোস্টিং খুঁজছেন?', 'এই বাংলাদেশি হোস্টিং কোম্পানিগুলোতে bKash বা Nagad দিয়ে পেমেন্ট করা যায়।', ['datahostbd', 'bdwebs', 'limda'])
AFF_NOTE = 'এগুলো আমাদের রেফারেল লিংক: এখান থেকে কিনলে ShuvroLabs একটা ছোট কমিশন পায়, আপনার দাম একই থাকে।'


SUPPORT = ('<aside class="support-mini" aria-label="Support ShuvroLabs"><p>এই লেখা কাজে লাগলে আমাদের ফ্রি গাইড লেখায় সাপোর্ট করতে পারেন।</p>'
           '<a class="btn btn-ghost btn-sm" href="/support/">সাপোর্ট করুন</a></aside>')

# manual AdSense unit, shown on blog posts only (the loader script is in head())
AD_UNIT = '''<div class="ad-slot">
<ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-7237759996121208" data-ad-slot="6647235485" data-ad-format="auto" data-full-width-responsive="true"></ins>
<script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
</div>'''


def aff_box(p, body):
    if 'data-aff=' in body:
        return ''
    title, desc, keys = AFF_BY_TAG.get(p['tag'], AFF_DEFAULT)
    links = ''.join(f'<a class="aff-btn" data-aff="{k}" href="{AFF_LINKS[k][1]}">{AFF_LINKS[k][0]} <span>↗</span></a>' for k in keys)
    return (f'<aside class="aff-mini" aria-label="Recommended tools"><p class="aff-mini-title">{title}</p><p class="aff-mini-desc">{desc}</p>'
            f'<div class="aff-box">{links}</div>'
            f'<p class="aff-mini-note">{AFF_NOTE}</p></aside>')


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
{AD_UNIT}
{related}
        </article>
      </div>
    </section>
  </main>
''' + FOOTER + '\n</body>\n</html>\n'
    os.makedirs(os.path.join(OUT, p['slug']), exist_ok=True)
    open(os.path.join(OUT, p['slug'], 'index.html'), 'w', encoding='utf-8').write(page)

# blog index
cards = ''.join(f'''<a class="post-card" href="/blog/{p['slug']}/" data-tag="{p['tag']}"><span class="post-tag">{p['tag']}</span><h2>{html.escape(p['title'])}</h2><p>{html.escape(p['desc'])}</p><span class="read-more">পড়ুন · {p['read']} <span aria-hidden="true">→</span></span></a>''' for p in POSTS)
tags = []
for p in POSTS:
    if p['tag'] not in tags:
        tags.append(p['tag'])
tag_tabs = ''.join(f'<button class="tab" type="button" data-tag="{t}" aria-pressed="false">{t.title().replace('Seo', 'SEO')} <b>{sum(1 for p in POSTS if p["tag"] == t)}</b></button>' for t in tags)
title = 'ShuvroLabs Blog — ওয়েবসাইট, টেক ও ডিজিটাল মার্কেটিং গাইড'
desc = 'বাংলায় সহজ ভাষায় ওয়েবসাইট বানানো, ল্যাপটপ কেনা, Facebook মার্কেটিং আর ছোট ব্যবসার ডিজিটাল গ্রোথ নিয়ে প্র্যাকটিক্যাল গাইড।'
schema = ld({'@context': 'https://schema.org', '@type': 'Blog', 'name': 'ShuvroLabs Blog', 'url': SITE + '/blog/', 'inLanguage': 'bn',
             'blogPost': [{'@type': 'BlogPosting', 'headline': p['title'], 'url': f'{SITE}/blog/{p["slug"]}/'} for p in POSTS]})
page = head(title, desc, SITE + '/blog/', schema) + HEADER + f'''
  <main id="main">
    <section class="blog-hero blog-hero-dark dark dots glow-a">
      <div class="container">
        <span class="chip"><svg class="ic" aria-hidden="true"><use href="#i-spark"/></svg>ShuvroLabs guides &amp; playbooks</span>
        <h1>ওয়েবসাইট, টেক আর ডিজিটাল মার্কেটিং — <span class="text-hl">সহজ বাংলায়।</span></h1>
        <p>ছোট ব্যবসা, ছাত্র আর নতুন উদ্যোক্তাদের জন্য প্র্যাকটিক্যাল গাইড। যা নিজেরা কাজ করে শিখেছি, তাই লিখি।</p>
        <label class="blog-search"><svg class="ic" aria-hidden="true"><use href="#i-search"/></svg><span class="sr-only">Search guides</span><input type="search" id="post-search" placeholder="গাইড খুঁজুন: ওয়েবসাইট, Facebook, SEO..." autocomplete="off" /></label>
        <div class="blog-stats"><span><b>{len(POSTS)}</b> free guides</span><span><b>বাংলা</b> language</span><span><b>Weekly</b> new posts</span></div>
      </div>
    </section>
    <section class="post-list">
      <div class="container">
        <div class="tabs post-tabs" role="group" aria-label="Filter by topic"><button class="tab active" type="button" data-tag="all" aria-pressed="true">All <b>{len(POSTS)}</b></button>{tag_tabs}</div>
        <div class="post-grid">{cards}</div>
        <p class="post-empty" id="post-empty" hidden>কোনো লেখা মেলেনি। অন্য শব্দ দিয়ে খুঁজুন।</p>
      </div>
    </section>
  </main>
''' + FOOTER + '\n</body>\n</html>\n'
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(page)
print('built', len(POSTS) + 1, 'pages')


# sitemap
latest = max(p.get('updated', p['date']) for p in POSTS)
urls=[(SITE+'/','1.0',latest),(SITE+'/services/','0.9',latest),(SITE+'/about/','0.7',latest),(SITE+'/contact/','0.8',latest),(SITE+'/blog/','0.8',latest),(SITE+'/support/','0.3',latest)]+[(f"{SITE}/blog/{p['slug']}/",'0.7',p.get('updated', p['date'])) for p in POSTS]
sm='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{u}</loc><lastmod>{lm}</lastmod><priority>{pr}</priority></url>\n' for u,pr,lm in urls)+'</urlset>\n'
open(os.path.join(ROOT, 'shuvrolabs-site', 'sitemap.xml'), 'w', encoding='utf-8').write(sm)
print('sitemap', len(urls))

# main pages: shared header/footer + latest posts on the homepage
build_site.main()
