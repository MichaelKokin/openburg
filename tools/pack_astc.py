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


def press(x, b, s, q, wa=1.):
    h, w = x.shape[:2]
    g = a.ASTCConfig(a.ASTCProfile.LDR_SRGB if s else a.ASTCProfile.LDR, b, b, 1, q)
    if wa != 1:  # сколько внимания четвёртому каналу
        g.cw_a_weight = wa
    c = a.ASTCContext(g, threads=1)
    return c.compress(a.ASTCImage(a.ASTCType.U8, w, h, 1, np.ascontiguousarray(x).tobytes()), a.ASTCSwizzle())


def save(name, layers, b, s, n=None, q=80, cut=0, wa=1., **k):
    h, w = layers[0].shape[:2]
    n = n or int(np.log2(max(w, h))) + 1
    P = [pyramid(x, s, n) for x in layers]
    L, B = [], []
    for v in range(n - 1, -1, -1):
        d = b''.join(press(p[v], b, s, q, wa) for p in P)
        L.append([P[0][v].shape[1], P[0][v].shape[0], len(d)])
        B.append(d)
    if cut:  # самые подробные уровни отдельными файлами: они докачиваются следом
        for i, d in enumerate(B[-cut:]):
            open(f'{O}{name}{i + 1}.bin', 'wb').write(gzip.compress(d, 9, mtime=0))
        del B[-cut:]
        k['c'] = cut
    j = json.dumps({'w': w, 'h': h, 'b': b, 's': int(s), 'd': len(layers), 'L': L, **k}, ensure_ascii=False, separators=(',', ':')).encode()
    z = gzip.compress(struct.pack('<I', len(j)) + j + b''.join(B), 9, mtime=0)
    open(O + name + '.bin', 'wb').write(z)
    return f'{name}: на видеокарте {sum(l[2] for l in L) / 2**20:.2f} МБ, скачать {len(z) / 2**20:.2f}'


def raw(n, w, h):
    f = sorted(glob.glob(f'{D}/{n}.*'), key=lambda p: int(p.rsplit('.', 1)[1]))
    return np.concatenate([np.fromfile(p, np.uint8) for p in f]).reshape(h, w, 4)


def web(k, x):  # тот же лист обычной картинкой: для Сафари на компьютере
    f = f'{G}assets/t/{k}.webp'
    Image.fromarray(x[..., :3]).save(f, quality=90, method=5, use_sharp_yuv=True)
    return f'{k}.webp: {os.path.getsize(f) / 2**20:.2f} МБ'


jobs = []
for k in want:
    m = M['meta'].get(k)
    if k == 'list':  # ниже рисунка лист пустой: там место для картинок музеев
        def f(m=m):
            x = np.full((m['H'], m['w'], 4), 255, np.uint8)
            x[..., :3] = 136
            x[:m['h']] = raw('list', m['w'], m['h'])
            return save('list', [x], 8, True, 7, r=m['r']) + '\n' + web('list', x[:m['h']])
        jobs.append(f)
    elif k.startswith('m_'):
        def f(k=k, m=m):
            x = raw(k, m['w'], m['h'])
            return save(k, [x], 8, True, 7, r=m['r'], y=m['y']) + '\n' + web(k, x)
        jobs.append(f)
    elif k == 'steny':
        def g(c):
            L = [np.fromfile(f'{D}/steny_{c}{l}', np.uint8).reshape(1024, 1024, 4) for l in range(17)]
            if c == 'a':  # цвет — во все 1024 точки, как на компьютере; в четвёртом канале высота, ей хватит грубой
                return save('steny_a', L, 6, False, q=90, cut=2, wa=.35)
            for x in L:  # четвёртый канал рельефа игра не читает, а места он просит больше самого рельефа
                x[..., 3] = 255
            return save('steny_b', [(half(x.astype(np.float32)) + .5).astype(np.uint8) for x in L], 4, False, q=95, cut=1)
        jobs += [lambda: g('a'), lambda: g('b')]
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
