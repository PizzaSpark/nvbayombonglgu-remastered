"""Mirror the original nvbayombonglgu.com pages 1:1 into public/classic/.

Each page keeps its original markup, Astra/Elementor CSS, fonts and JS
(menus, animations, lightbox, carousel, tabs), all served locally.
Changes made: assets and page links point at the local copy, <img> tags use
the optimized WebP from src/content/media.json, third-party trackers are
dropped, pages are noindex, and the design toggle is added.

usage: python scripts/mirror-classic.py
"""
import ast, hashlib, json, os, re, sys, urllib.request, urllib.parse
from html import unescape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'classic')
ORIGIN = 'https://nvbayombonglgu.com'
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36'}

src = open(os.path.join(ROOT, 'scripts', 'scrape.py'), encoding='utf-8').read()
PAGES = ast.literal_eval(re.search(r'PAGES = (\[.*?\n\])', src, re.S).group(1))
MEDIA = json.load(open(os.path.join(ROOT, 'src', 'content', 'media.json'), encoding='utf-8'))


def get(url, binary=False):
    r = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60)
    data = r.read()
    return data if binary else data.decode('utf-8', 'replace')


def save(rel, data):
    path = os.path.join(OUT, *rel.split('/'))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'wb').write(data if isinstance(data, bytes) else data.encode('utf-8'))


done = set()


def fetch_asset(rel):
    """rel like 'wp-content/x/y.css' (no query). Downloads it and, for CSS, what it references."""
    rel = urllib.parse.unquote(rel.split('?')[0].split('#')[0])
    if rel in done:
        return
    done.add(rel)
    url = ORIGIN + '/' + urllib.parse.quote(rel)
    try:
        data = get(url, binary=True)
    except Exception as e:
        print('  ! missing', rel, e)
        return
    if rel.endswith('.css'):
        css = data.decode('utf-8', 'replace')
        css = local_media(css.replace(ORIGIN + '/wp-', '/classic/wp-'))
        for u in re.findall(r'url\(\s*[\'"]?([^\'")]+)', css):
            if u.startswith('data:') or u.startswith('http') or u.startswith('/media/'):
                continue
            if u.startswith('/classic/'):
                fetch_asset(u[len('/classic/'):])
            else:
                fetch_asset(urllib.parse.urljoin(rel, u))
        data = css.encode('utf-8')
    save(rel, data)


def presized(url):
    """Remote images the original requests at an exact size or crop (its CDN's
    /cdn-cgi/image/w=…/ or ?w=…&h=… URLs). The layout depends on that exact file,
    so the mirror keeps them as they are, wherever they appear."""
    return ('cdn-cgi/image/' in url and re.search(r'[,/]w=\d+', url) is not None) or re.search(r'[?&]w=\d+', url) is not None


def local_media(text):
    """Other remote media (full-size originals) -> the optimized local copy."""
    for url, a in MEDIA.items():
        if presized(url):
            continue
        for v in (url, url.replace('&', '&amp;')):
            if v in text:
                text = text.replace(v, a['src'])
    return text


def google_fonts(html):
    """Self-host the Google Fonts stylesheet(s)."""
    def repl(m):
        href = unescape(m.group(1))
        css = get(href)
        for u in set(re.findall(r'url\((https://fonts\.gstatic\.com/[^)]+)\)', css)):
            name = 'fonts/' + u.split('/s/')[-1].replace('/', '-')
            if name not in done:
                save(name, get(u, binary=True))
                done.add(name)
            css = css.replace(u, '/classic/' + name)
        key = 'fonts/google-%s.css' % hashlib.sha1(href.encode()).hexdigest()[:10]
        save(key, css)
        return m.group(0).replace(m.group(1), '/classic/' + key)
    return re.sub(r'<link[^>]+href=[\'"](https://fonts\.googleapis\.com/css[^\'"]+)[\'"][^>]*>', repl, html)


def page_path(slug):
    return '/classic/' if slug == 'home' else f'/classic/{slug}/'


def spa_path(slug):
    return '/' if slug == 'home' else f'/{slug}'


TOGGLE = '''
<style>
#design-toggle{position:fixed;bottom:20px;right:20px;z-index:2147483000;display:flex;align-items:center;gap:6px;padding:4px 6px 4px 10px;border-radius:999px;background:rgba(255,255,255,.92);border:1px solid rgba(0,0,0,.1);box-shadow:0 6px 20px rgba(0,0,0,.12);font:600 11px/1 system-ui,-apple-system,Segoe UI,sans-serif;color:#1d2327;cursor:pointer;backdrop-filter:blur(8px)}
#design-toggle .sw{width:24px;height:14px;border-radius:999px;background:#c9c9c9;position:relative;transition:background .2s}
#design-toggle .sw:after{content:"";position:absolute;top:2px;left:2px;width:10px;height:10px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.3);transition:transform .2s}
#design-toggle:hover .sw{background:#123d2c}#design-toggle:hover .sw:after{transform:translateX(10px)}
#design-report{position:fixed;bottom:48px;right:20px;z-index:2147483000;display:flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.92);border:1px solid rgba(0,0,0,.1);box-shadow:0 6px 20px rgba(0,0,0,.12);font:600 11px/1 system-ui,-apple-system,Segoe UI,sans-serif;color:#1d2327!important;text-decoration:none!important;backdrop-filter:blur(8px)}
#design-report:hover{background:#fff}
@media (max-width:921px){#design-toggle{bottom:16px;right:16px}#design-report{bottom:44px;right:16px}}
</style>
<a id="design-report" href="/stats?design=remastered">&#128202; Remaster report</a>
<button id="design-toggle" type="button" title="Switch to the remastered design" aria-label="Switch to the remastered design"><span>Original</span><span class="sw"></span></button>
<script>document.getElementById('design-toggle').onclick=function(){try{localStorage.setItem('bayombong-design','remastered')}catch(e){}location.href=__TARGET__}</script>
'''


def rewrite(slug, html):
    # Drop third-party / WordPress-only bits.
    html = re.sub(r'<script[^>]*src=[\'"]https://cdn-reach\.hostinger\.com[^>]*></script>', '', html)
    html = re.sub(r'<script[^>]*type=[\'"]speculationrules[\'"][^>]*>.*?</script>', '', html, flags=re.S)
    html = re.sub(r'<script[^>]*>[^<]*_wpemojiSettings.*?</script>', '', html, flags=re.S)
    html = re.sub(r'<script[^>]*id=[\'"]wp-emoji[^>]*>.*?</script>', '', html, flags=re.S)
    html = re.sub(r'<link[^>]+rel=[\'"](?:https://api\.w\.org/|EditURI|shortlink|alternate|canonical|dns-prefetch|preconnect)[\'"][^>]*>\s*', '', html)
    html = re.sub(r'<meta name=[\'"]robots[\'"][^>]*>', '', html)
    html = html.replace('<head>', '<head>\n<meta name="robots" content="noindex">', 1)
    html = google_fonts(html)

    # <img>: optimized WebP where we have one, no srcset.
    def img(m):
        tag = m.group(0)
        s = re.search(r'\ssrc=[\'"]([^\'"]+)', tag)
        if not s:
            return tag
        url = unescape(s.group(1))
        hit = MEDIA.get(url) or MEDIA.get(url.split('?')[0])
        if not hit or presized(url):
            return tag
        tag = re.sub(r'\s(?:srcset|sizes)=([\'"]).*?\1', '', tag)
        return tag.replace(s.group(1), hit['src'])
    html = re.sub(r'<img\b[^>]*>', img, html)
    html = local_media(html)

    # Internal page links -> mirrored pages.
    for s, url in PAGES:
        base = url.rstrip('/')
        for v in (url, base, base + '/'):
            html = html.replace(f'href="{v}"', f'href="{page_path(s)}"').replace(f"href='{v}'", f"href='{page_path(s)}'")
    for pid, s in (('2649', 'business-permit-and-licensing'), ('2658', 'downloadables'), ('3849', 'food-dining')):
        html = re.sub(r'href=[\'"]%s/\?p=%s[\'"]' % (re.escape(ORIGIN), pid), f'href="{page_path(s)}"', html)

    # Assets -> local copy.
    html = html.replace(ORIGIN + '/wp-', '/classic/wp-').replace(ORIGIN.replace('/', '\\/') + '\\/wp-', '\\/classic\\/wp-')
    html = html.replace('"siteurl":"' + ORIGIN.replace('/', '\\/'), '"siteurl":"\\/classic')

    for rel in set(re.findall(r'/classic/(wp-(?:content|includes)/[^"\'\s)\\<>]+)', html)):
        fetch_asset(rel)
    for rel in set(re.findall(r'\\/classic\\/(wp-(?:content|includes)\\/[^"\'\s)<>]+?)(?=["\'])', html)):
        r = rel.replace('\\/', '/')
        if re.search(r'\.\w{2,5}$', r):
            fetch_asset(r)

    html = html.replace('</body>', TOGGLE.replace('__TARGET__', json.dumps(spa_path(slug))) + '</body>', 1)
    return html


# Elementor loads these on demand (not referenced in the HTML).
EL = 'wp-content/plugins/elementor/assets/'
ON_DEMAND = [EL + 'js/chunks/%s.min.js' % c for c in (
    'background-slideshow', 'background-video', 'contact-buttons', 'container-grid-container', 'container-shapes',
    'lightbox-lightbox', 'image-carousel', 'nested-accordion', 'nested-tabs', 'section-shapes', 'section-stretched-section',
    'text-editor', 'text-path', 'wp-audio', 'accordion', 'alert', 'counter', 'progress', 'tabs', 'toggle', 'video',
    'floating-bars', 'handles-position')] + [
    EL + 'lib/dialog/dialog.min.js', EL + 'lib/share-link/share-link.min.js',
    EL + 'css/conditionals/lightbox.min.css', EL + 'css/conditionals/dialog.min.css',
]


def main():
    only = set(sys.argv[1:])
    for rel in ON_DEMAND:
        fetch_asset(rel)
    for slug, url in PAGES:
        if only and slug not in only:
            continue
        print('page', slug)
        html = rewrite(slug, get(url))
        rel = 'index.html' if slug == 'home' else f'{slug}/index.html'
        save(rel, html)
    json.dump([s for s, _ in PAGES], open(os.path.join(OUT, 'pages.json'), 'w'), indent=0)
    print('assets', len(done))


if __name__ == '__main__':
    main()
