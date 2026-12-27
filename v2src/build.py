import json, re, os, shutil, urllib.parse, subprocess
H = os.path.dirname(os.path.abspath(__file__))
OUT = H + '/../v2'
os.makedirs(OUT + '/assets', exist_ok=True)
subprocess.run(['python3', H + '/data.py'], check=True)
K = open(H + '/k-path.txt').read()
wm = json.load(open(H + '/wordmark.json'))
ks = 200 / 179.1
KSVG = f'<svg viewBox="0 0 191 179.1" aria-hidden="true"><path class="kp" d="{K}"/></svg>'
LOCK = (f'<svg viewBox="0 0 {300 + wm["w1"]:.0f} 210" role="img" aria-label="King\'s Garden Collection">'
        f'<path class="lk" transform="translate(0 6) scale({ks:.4f})" d="{K}"/>'
        f'<path class="lw" transform="translate(300 0)" d="{wm["d1"]}{wm["d2"]}"/></svg>')
WORD = f'<svg viewBox="0 0 {wm["w1"]:.0f} 210" aria-hidden="true"><path d="{wm["d1"]}{wm["d2"]}"/></svg>'
fav = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 231 219"><rect x="-20" y="-20" width="231" height="219" fill="#16241a"/><path fill="#a6aa8c" d="{K}"/></svg>'
FAV = urllib.parse.quote(fav)
mask = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 191 179.1"><path d="{K}"/></svg>'
MASK = 'url("data:image/svg+xml,' + urllib.parse.quote(mask) + '")'
part = open(H + '/partials.html').read()
P = {m.group(1): m.group(2).strip() for m in re.finditer(r'<!--(\w+)-->(.*?)<!--/\1-->', part, re.S)}
def fill(s):
    for _ in range(3):
        for k, v in P.items():
            s = s.replace('{{%s}}' % k, v)
    return s.replace('{{K}}', KSVG).replace('{{LOCKUP}}', LOCK).replace('{{WORD}}', WORD).replace('{{FAVICON}}', FAV)
for name in ['index', 'residence']:
    open(f'{OUT}/{name}.html', 'w').write(fill(open(f'{H}/{name}.src.html').read()))
css = open(H + '/site.css').read().replace(':root{', ':root{--kmask:%s;' % MASK, 1)
open(OUT + '/assets/site.css', 'w').write(css)
for f in ['site.js', 'home.js', 'res.js', 'i18n.js']:
    shutil.copy(f'{H}/{f}', f'{OUT}/assets/{f}')
keys = set(re.findall(r'data-i="([^"]+)"', open(OUT + '/index.html').read() + open(OUT + '/residence.html').read()))
js = open(H + '/home.js').read() + open(H + '/res.js').read()
keys |= set(re.findall(r"t\('([a-z0-9_]+)'\)", js))
src = open(H + '/i18n.js').read()
for lang in ['ru', 'ka']:
    blk = re.search(lang + r':\{(.*?)\n\}', src, re.S).group(1)
    have = set(re.findall(r'(?:^|[,{\n])([a-z0-9_]+):', blk))
    miss = sorted(k for k in keys if k not in have)
    print(lang, 'missing', miss)
print('built')
