"""Fill the shared header, footer, icons and latest blog posts into the main pages.

Usage: python3 tools/build_site.py   (tools/build_blog.py also runs this)
Each page keeps marker comments such as <!-- SITE:HEADER services --><!-- /SITE:HEADER -->;
everything between a marker pair is replaced on every run, so edit tools/site_parts.py instead.
"""
import os, re, json, html, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import site_parts as P

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE_DIR = os.path.join(ROOT, 'shuvrolabs-site')
PAGES = ['index.html', 'services/index.html', 'about/index.html', 'contact/index.html', 'support/index.html', 'privacy/index.html']
# pages that already end with their own big call to action
NO_FOOTER_CTA = {'index.html'}

BN_DIGITS = str.maketrans('0123456789', '০১২৩৪৫৬৭৮৯')
BN_MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর']


def date_bn(iso):
    y, m, d = iso.split('-')
    return f'{int(d)} {BN_MONTHS[int(m) - 1]} {y}'.translate(BN_DIGITS)


def load_posts():
    posts = json.load(open(os.path.join(ROOT, 'blog-src', 'posts.json'), encoding='utf-8'))
    posts.sort(key=lambda p: p['date'], reverse=True)
    return posts


def guides_links(posts):
    return ''.join(f'<a href="/blog/{p["slug"]}/" lang="bn">{html.escape(p["title"].split(":")[0].split("?")[0])}</a>' for p in posts[:4])


def fill(text, name, content):
    pat = re.compile(r'(<!-- SITE:' + name + r'(?: [a-z]+)? -->)(.*?)(<!-- /SITE:' + name + r' -->)', re.S)
    return pat.sub(lambda m: m.group(1) + '\n' + content + '\n  ' + m.group(3), text)


def main():
    posts = load_posts()
    guides = guides_links(posts)
    latest = '\n'.join(
        f'<a class="post-card" href="/blog/{p["slug"]}/" lang="bn"><span class="post-tag">{p["tag"]}</span>'
        f'<h3>{html.escape(p["title"])}</h3><p>{html.escape(p["desc"])}</p>'
        f'<span class="read-more">{date_bn(p["date"])} · পড়তে {p["read"]} <span aria-hidden="true">→</span></span></a>'
        for p in posts[:3])
    for rel in PAGES:
        path = os.path.join(SITE_DIR, rel)
        if not os.path.exists(path):
            continue
        t = open(path, encoding='utf-8').read()
        m = re.search(r'<!-- SITE:HEADER ([a-z]+) -->', t)
        active = m.group(1) if m else ''
        t = fill(t, 'GTM', '  ' + P.GTM)
        t = fill(t, 'FONTS', '  ' + P.FONTS)
        t = fill(t, 'SPRITE', P.SPRITE)
        t = fill(t, 'HEADER', '  ' + P.header(active))
        t = fill(t, 'FOOTER', '  ' + P.footer(guides, cta=rel not in NO_FOOTER_CTA))
        A, B = '<!-- LATEST_POSTS:START -->', '<!-- LATEST_POSTS:END -->'
        if A in t and B in t:
            t = t[:t.index(A) + len(A)] + '\n' + latest + '\n' + t[t.index(B):]
        open(path, 'w', encoding='utf-8').write(t)
    print('site pages', len(PAGES))


if __name__ == '__main__':
    main()
