"""Сжать снятые картинки в ASTC. Запускает tools/pack_astc.mjs, сам по себе не нужен.
Файл: gzip, внутри длина описания, описание (JSON), дальше уровни от самого мелкого к полному; у стен в уровне подряд 17 слоёв."""
import glob, gzip, json, os, struct, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
import astc_encoder as a
Image.MAX_IMAGE_PIXELS = None
D = sys.argv[1]
M = json.load(open(D + '/meta.json'))
O, G, want = M['O'], M['G'], M['want']
X = np.arange(256) / 255.
LIN = np.where(X <= .04045, X / 12.92, ((X + .055) / 1.055) ** 2.4).astype(np.float32)


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)


def half(x):  # цвет складываем как свет, иначе вдали темнеет; x — числа 0..1
    h, w = x.shape[:2]
    if h > 1:
        x = (x[0::2] + x[1::2]) / 2
    if w > 1:
        x = (x[:, 0::2] + x[:, 1::2]) / 2
    return x


def pyramid(img, s, n):
    f = np.concatenate([LIN[img[..., :3]] if s else img[..., :3].astype(np.float32) / 255, img[..., 3:].astype(np.float32) / 255], 2)
    out = [img]
    for _ in range(n - 1):
        f = half(f)
        c = np.concatenate([srgb(f[..., :3]) if s else f[..., :3], f[..., 3:]], 2)
        out.append((c * 255 + .5).astype(np.uint8))
    return out


def press(x, b, s, q):
    h, w = x.shape[:2]
    c = a.ASTCContext(a.ASTCConfig(a.ASTCProfile.LDR_SRGB if s else a.ASTCProfile.LDR, b, b, 1, q), threads=1)
    return c.compress(a.ASTCImage(a.ASTCType.U8, w, h, 1, np.ascontiguousarray(x).tobytes()), a.ASTCSwizzle())


def save(name, layers, b, s, n=None, q=80, top=None, **k):
    h, w = layers[0].shape[:2]
    n = n or int(np.log2(max(w, h))) + 1
    P = [pyramid(x, s, n) for x in layers]
    L, B = [], []
    for v in range(n - 1, -1, -1):
        d = b''.join(press(p[v], b, s, q) for p in P)
        L.append([P[0][v].shape[1], P[0][v].shape[0], len(d)])
        B.append(d)
    if top:  # самый подробный уровень отдельным файлом: он докачивается, когда уже гуляют
        open(O + top + '.bin', 'wb').write(gzip.compress(B.pop(), 9, mtime=0))
    j = json.dumps({'w': w, 'h': h, 'b': b, 's': int(s), 'd': len(layers), 'L': L, **k}, ensure_ascii=False, separators=(',', ':')).encode()
    z = gzip.compress(struct.pack('<I', len(j)) + j + b''.join(B), 9, mtime=0)
    open(O + name + '.bin', 'wb').write(z)
    return f'{name}: на видеокарте {sum(l[2] for l in L) / 2**20:.2f} МБ, скачать {len(z) / 2**20:.2f}'


def raw(n, w, h):
    f = sorted(glob.glob(f'{D}/{n}.*'), key=lambda p: int(p.rsplit('.', 1)[1]))
    return np.concatenate([np.fromfile(p, np.uint8) for p in f]).reshape(h, w, 4)


jobs = []
for k in want:
    m = M['meta'].get(k)
    if k == 'list':  # ниже рисунка лист пустой: там место для картинок музеев
        def f(m=m):
            x = np.full((m['H'], m['w'], 4), 255, np.uint8)
            x[..., :3] = 136
            x[:m['h']] = raw('list', m['w'], m['h'])
            return save('list', [x], 8, True, 7, r=m['r'])
        jobs.append(f)
    elif k.startswith('m_'):
        jobs.append(lambda k=k, m=m: save(k, [raw(k, m['w'], m['h'])], 8, True, 7, r=m['r'], y=m['y']))
    elif k == 'steny':
        def g(c, b):
            L = [np.fromfile(f'{D}/steny_{c}{l}', np.uint8).reshape(1024, 1024, 4) for l in range(17)]
            return save('steny_' + c, [(half(x.astype(np.float32)) + .5).astype(np.uint8) for x in L], b, False, top='steny_' + c + '1')
        jobs += [lambda: g('a', 4), lambda: g('b', 5)]
    elif k == 'lyudi':
        os.makedirs(O + 'folk', exist_ok=True)

        def one(f, n, size, b):
            i = Image.open(f).convert('RGBA')
            if i.size != size:  # цвет и прозрачность уменьшаем порознь: под прозрачным у волос тоже цвет
                r, g_, b_, al = i.split()
                i = Image.merge('RGBA', [c.resize(size, Image.LANCZOS) for c in (r, g_, b_, al)])
            return save(n, [np.asarray(i)], b, True)
        for f in sorted(glob.glob(G + 'assets/folk/*_[ch].webp')):
            n, t = os.path.basename(f)[:-5].rsplit('_', 1)
            if t == 'h':
                jobs.append(lambda f=f, n=n: one(f, f'folk/{n}_h', (256, 256), 4))
            else:
                jobs.append(lambda f=f, n=n: one(f, f'folk/{n}_c', (512, 256), 5))
                jobs.append(lambda f=f, n=n: one(f, f'folk/{n}_m', (1024, 512), 5))
                if n in ('yak', 'oxy', 'fen', 'sol'):  # те, с кем говорят вплотную
                    jobs.append(lambda f=f, n=n: one(f, f'folk/{n}_v', (2048, 1024), 4))
        jobs.append(lambda: one(G + 'assets/leaf.webp', 'leaf', (1024, 512), 4))
with ThreadPoolExecutor(4) as T:
    R = list(T.map(lambda j: j(), jobs))
print('\n'.join(r for r in R if 'folk' not in r))
p = [r for r in R if 'folk' in r]
if p:
    print(len(p), 'картинок людей,', *p[:3], sep='\n  ')
