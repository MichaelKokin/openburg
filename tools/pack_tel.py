"""Картинки для телефона: те же самые, только сразу нужного размера, чтобы айфон не распаковывал большие на ходу.
python3 tools/pack_tel.py [свет] [лица] [стены] [небо]   — без слов делает всё. Свет переделывать после каждого пересчёта света."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A, T = R + '/game/assets/', R + '/game/assets/t/'
what = sys.argv[1:] or ['свет', 'лица', 'стены', 'небо']


def light(j):
    w, p, f = j
    rows = json.loads(subprocess.run(['node', R + '/tools/tel_rows.mjs', w, p], capture_output=True, text=True, check=True).stdout)
    i = Image.open(A + f + '.webp').convert('RGB')
    h, H = json.load(open(A + f + '.json'))['h'], sum(b - a for a, b in rows)
    o = Image.new('RGB', (2048, H * 2))
    for s in (0, 1):
        y = 0
        for a, b in rows:
            o.paste(i.crop((0, a + s * h, 2048, b + s * h)), (0, y + s * H))
            y += b - a
    n = T + 'light_' + w + p + '.webp'
    o.save(n, lossless=True, quality=70, method=4, exact=True)
    return n, o.size


def pic(j):
    src, dst, size, q = j
    i = Image.open(A + src)
    i.resize(size, Image.LANCZOS).save(T + dst, quality=q, method=6, exact=True)
    return dst, size


jobs = []
for d in ('folk', 'tex', 'sky'):
    os.makedirs(T + d, exist_ok=True)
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
L = [('m', 's', 'light'), ('m', 'l', 'light'), ('m', 'b', 'light'), ('cen', 'a', 'light_c'), ('cen', 'b', 'light_c')] if 'свет' in what else []
with ThreadPoolExecutor(3) as X:
    for r in X.map(light, L):
        print(*r)
    print(len([r for r in X.map(pic, jobs)]), 'картинок')
