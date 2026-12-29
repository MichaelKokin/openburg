"""Картинки и посчитанный свет для телефона.
python3 tools/pack_tel.py [свет] [люди] [лица] [стены] [небо]   — без слов делает всё. Проверка свежести: python3 tools/pack_tel.py проверка
Свет переделывать после каждого пересчёта (tools/bake.sh, tools/mesto.mjs light). Нужны Pillow и numpy.

Свет и выкройки людей лежат не картинками, а байтами (читает game/js/bayty.js): Сафари раскрывает картинки в отдельном процессе,
виснет на этом и отдаёт пустоту — город выходил чёрным. Лица, стены и небо — обычные картинки, сразу нужного размера."""
import gzip, hashlib, json, os, struct, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G = R + '/game/'
A, T = G + 'assets/', G + 'assets/t/'
what = sys.argv[1:] or ['свет', 'люди', 'лица', 'стены', 'небо']
LIST = T + 'svet.json'
# Без свежей геометрии оставляем обычную сборку по исходникам.
packed = ('свет' in what or 'проверка' in what) and subprocess.run(
    ['node', R + '/tools/pack_geo.mjs', 'проверка'], stdout=subprocess.DEVNULL
).returncode == 0


def rows(w, p):  # строки снимка, нужные части города; места и Фонтанку берём целиком
    if not p:
        return None
    args = ['node', R + '/tools/tel_rows.mjs', w, p]
    if packed and os.path.isfile(T + 'geo_' + w + p + '.bin'):
        args.append('--packed')
    return json.loads(subprocess.run(args, capture_output=True, text=True, check=True).stdout)


def mark(src, r):
    return hashlib.sha1(open(src, 'rb').read() + json.dumps(r).encode()).hexdigest()[:12]


def bytes_(n, a, k, b=64):  # полосы по b строк; k: зелёный вычтен, разность с прошлой точкой, цвета порознь — так втрое плотнее
    h, w = a.shape[:2]
    j = json.dumps({'w': w, 'h': h, 'b': b, 'k': k}, separators=(',', ':')).encode()
    if k:
        g = a.copy()
        g[..., 0] -= a[..., 1]
        g[..., 2] -= a[..., 1]
        f = g.reshape(-1, 3)
        d = f.copy()
        d[1:] -= f[:-1]
        a = d.reshape(h, w, 3)
        a = b''.join(np.moveaxis(a[y:y + b], 2, 0).tobytes() for y in range(0, h, b))
    else:
        a = a.tobytes()
    z = gzip.compress(struct.pack('<I', len(j)) + j + a, 9, mtime=0)
    open(T + n + '.bin', 'wb').write(z)
    return f'{n}: {w}×{h}, {len(z) / 1e6:.2f} МБ'


def light(j):
    n, src, w, p = j
    r, a = rows(w, p), np.array(Image.open(src).convert('RGB'))
    if r:
        h = a.shape[0] // 2
        a = np.concatenate([a[x + s * h:y + s * h] for s in (0, 1) for x, y in r])
    return n, mark(src, r), bytes_(n, a, 1)


def folk(j):
    n, src = j
    return n, mark(src, None), bytes_(n, np.array(Image.open(src).convert('RGB')), 0)


def pic(j):
    src, dst, size, q = j
    i = Image.open(A + src)
    i.resize(size, Image.LANCZOS).save(T + dst, quality=q, method=6, exact=True)
    return dst, size


L = [('svet_' + w + p, A + f + '.webp', w, p) for w, p, f in (('m', 's', 'light'), ('m', 'l', 'light'), ('m', 'b', 'light'), ('cen', 'a', 'light_c'), ('cen', 'b', 'light_c'), ('fon', '', 'light_f'))]
L += [('svet_' + d, f'{G}places/{d}/light.webp', d, '') for d in sorted(os.listdir(G + 'places')) if os.path.exists(f'{G}places/{d}/light.webp')]
F = [('lyudi', A + 'folk.webp')]
was = json.load(open(LIST)) if os.path.exists(LIST) else {}
with ThreadPoolExecutor(max(1, min(4, int(os.environ.get('GEO_JOBS', '4'))))) as X:
    if 'проверка' in what:
        now = dict(X.map(lambda j: (j[0], mark(j[1], rows(j[2], j[3]))), L)) | {n: mark(s, None) for n, s in F}
        bad = [n for n in now if was.get(n) != now[n] or not os.path.exists(T + n + '.bin')]
        print('устарело: ' + ', '.join(bad) + ' — запустите python3 tools/pack_tel.py свет люди' if bad else 'свет и люди свежие')
        sys.exit(1 if bad else 0)
    for d in ('folk', 'tex', 'sky'):
        os.makedirs(T + d, exist_ok=True)
    jobs = []
    if 'лица' in what:
        for f in sorted(os.listdir(A + 'folk')):
            if not f.endswith('.webp'):
                continue
            k, t = f[:-5].rsplit('_', 1)
            if t == 'c':
                jobs += [('folk/' + f, f'folk/{k}_c.webp', (512, 256), 84), ('folk/' + f, f'folk/{k}_m.webp', (1024, 512), 84)]
            elif t == 'h':
                jobs.append(('folk/' + f, f'folk/{f}', (256, 256), 86))
    if 'стены' in what:
        jobs += [('tex/' + f, 'tex/' + f, (512, 1536), 84) for f in sorted(os.listdir(A + 'tex')) if f.endswith('.webp')]
    if 'небо' in what:
        jobs += [('sky/' + f, 'sky/' + f, (2048, 528), 86) for f in sorted(os.listdir(A + 'sky')) if not f.endswith('s.webp')]
        jobs.append(('leaf.webp', 'leaf.webp', (1024, 512), 88))
    for n, m, s in [*X.map(light, L if 'свет' in what else []), *X.map(folk, F if 'люди' in what else [])]:
        was[n] = m
        print(s)
    keep = {j[0] for j in L + F}
    json.dump({k: v for k, v in sorted(was.items()) if k in keep}, open(LIST, 'w'), separators=(',', ':'))
    if jobs:
        print(len([r for r in X.map(pic, jobs)]), 'картинок')
