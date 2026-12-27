import json, random, re, os
H = os.path.dirname(os.path.abspath(__file__))
mp = json.load(open(H + '/mp.json'))

def cen(p):
    v = list(map(float, re.split(r'[ ,]+', p.strip())))
    xs, ys = v[0::2], v[1::2]
    return sum(xs) / len(xs), sum(ys) / len(ys)

ORI = ['s', 'sw', 'se', 'w', 'e']
units = []
for i, b in enumerate(mp['b']):
    r = random.Random(1000 + i)
    cx, cy = cen(b['p'])
    st = r.choices(['a', 'r', 's'], [70, 20, 10])[0]
    u = {'id': b['n'], 't': b['t'], 'p': b['p'], 'cx': round(cx, 1), 'cy': round(cy, 1), 'st': st}
    views = ['city'] if cy > 420 else ['forest']
    if cx > 760: views.append('kazbek')
    if cx < 700: views.append('monastery')
    u['view'] = views
    u['ori'] = ORI[int(cx * 7 + cy) % 5]
    if b['t'] == 'v':
        beds = r.choice([4, 4, 5])
        u.update(area=r.randrange(290, 425, 5), plot=r.randrange(650, 1160, 10), beds=beds, baths=beds + 1, floors=2,
                 terr=r.randrange(48, 96, 2), pool=r.random() < .75, park=2)
    elif b['t'] == 'g':
        beds = r.choice([3, 3, 4])
        u.update(area=r.randrange(176, 252, 2), plot=r.randrange(120, 330, 5), beds=beds, baths=beds, floors=2,
                 terr=r.randrange(18, 40, 2), park=1)
    else:
        fl = r.choice([3, 4, 4])
        apts = []
        for f in range(1, fl + 1):
            for k, (ty, lo, hi) in enumerate([('a1', 56, 68), ('a2', 80, 94), ('a2', 86, 100), ('a3', 116, 136)]):
                pen = f == fl and k == 3
                a = {'n': '%s.%d%d' % (b['n'], f, k + 1), 'f': f, 'ty': 'ph' if pen else ty,
                     'area': r.randrange(lo, hi, 1) + (14 if pen else 0),
                     'beds': {'a1': 1, 'a2': 2, 'a3': 3}[ty], 'terr': (r.randrange(60, 96, 2) if pen else r.randrange(8, 22, 1)),
                     'st': r.choices(['a', 'r', 's'], [64, 20, 16])[0]}
                apts.append(a)
        u.update(floors=fl, apts=apts, area=sum(a['area'] for a in apts), park=len(apts))
    units.append(u)

W = 'w'
PLANS = {
    'v1': {'w': 16, 'h': 12, 'rooms': [
        ['living', 0, 0, 7, 7], ['dining', 7, 0, 4, 7], ['kitchen', 11, 0, 5, 7],
        ['study', 0, 7, 4, 5], ['hall', 4, 7, 4, 5], ['wc', 8, 7, 2, 2.5], ['laundry', 8, 9.5, 2, 2.5], ['guest', 10, 7, 6, 5]],
        'out': [['terrace', 0, -3.4, 11, 3.4], ['pool', 11, -4.4, 5, 4.4]], 'stairs': [6.7, 7.4, 1.1, 4.2]},
    'v2': {'w': 16, 'h': 12, 'rooms': [
        ['master', 0, 0, 6, 7], ['dressing', 6, 0, 2.5, 3.5], ['ensuite', 6, 3.5, 2.5, 2.5], ['bed2', 8.5, 0, 4, 6], ['bed3', 12.5, 0, 3.5, 6],
        ['bath', 0, 7, 3, 5], ['hall', 3, 7, 3, 5], ['lounge', 6, 6, 4.5, 6], ['bed4', 10.5, 6, 5.5, 6]],
        'out': [['balcony', 0, -1.8, 8.5, 1.8]], 'stairs': [4.9, 7.4, 1.0, 4.2]},
    'g1': {'w': 9, 'h': 11, 'rooms': [
        ['living', 0, 0, 9, 6], ['kitchen', 0, 6, 4.5, 5], ['hall', 4.5, 6, 2.5, 5], ['wc', 7, 6, 2, 2.2], ['storage', 7, 8.2, 2, 2.8]],
        'out': [['garden', 0, -6, 9, 6]], 'stairs': [6.25, 6.4, .65, 4.2]},
    'g2': {'w': 9, 'h': 11, 'rooms': [
        ['master', 0, 0, 5, 6], ['ensuite', 5, 0, 4, 3], ['bed2', 5, 3, 4, 3], ['bed3', 0, 6, 4.5, 5], ['bath', 4.5, 6, 2.5, 3], ['hall', 4.5, 9, 2.5, 2], ['study', 7, 6, 2, 5]],
        'out': [['balcony', 0, -1.6, 5, 1.6]], 'stairs': [6.3, 9.1, .6, 1.8]},
    'a1': {'w': 9, 'h': 7, 'rooms': [['livingk', 0, 0, 5.5, 7], ['bedroom', 5.5, 0, 3.5, 4], ['bath', 5.5, 4, 2, 3], ['hall', 7.5, 4, 1.5, 3]],
           'out': [['balcony', 0, -1.6, 5.5, 1.6]]},
    'a2': {'w': 11, 'h': 8.5, 'rooms': [['livingk', 0, 0, 6.5, 6], ['bedroom', 6.5, 0, 4.5, 4.5], ['bed2', 6.5, 4.5, 4.5, 4], ['bath', 0, 6, 2.5, 2.5], ['hall', 2.5, 6, 4, 2.5]],
           'out': [['terrace', 0, -1.8, 6.5, 1.8]]},
    'a3': {'w': 13, 'h': 10, 'rooms': [['living', 0, 0, 7, 6], ['kitchen', 7, 0, 4, 4], ['dressing', 11, 0, 2, 4], ['hall', 7, 4, 3, 2], ['master', 0, 6, 5, 4], ['ensuite', 5, 6, 2, 2.5], ['wc', 5, 8.5, 2, 1.5], ['bed2', 7, 6, 3, 4], ['bed3', 10, 4, 3, 6]],
           'out': [['terrace', 0, -2, 7, 2]]},
    'ph': {'w': 13, 'h': 10, 'rooms': [['living', 0, 0, 7, 6], ['kitchen', 7, 0, 4, 4], ['dressing', 11, 0, 2, 4], ['hall', 7, 4, 3, 2], ['master', 0, 6, 5, 4], ['ensuite', 5, 6, 2, 2.5], ['wc', 5, 8.5, 2, 1.5], ['bed2', 7, 6, 3, 4], ['bed3', 10, 4, 3, 6]],
           'out': [['roof', 0, -5, 13, 5]]},
}
out = 'window.MP=%s;window.PINS=%s;window.UNITS=%s;window.PLANS=%s;window.KPATH=%s;window.WM=%s;' % (
    json.dumps([{'t': b['t'], 'n': b['n'], 'p': b['p']} for b in mp['b']], separators=(',', ':')),
    json.dumps(mp['pins'], separators=(',', ':')), json.dumps(units, separators=(',', ':')),
    json.dumps(PLANS, separators=(',', ':')), json.dumps(open(H + '/k-path.txt').read()),
    open(H + '/wordmark.json').read())
open(H + '/../v2/assets/data.js', 'w').write(out)
print(len(units), len(out) // 1024, 'KB')
