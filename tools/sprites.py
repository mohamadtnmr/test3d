"""Alpha sprites for the procedural plants (cypress sprig, bamboo spray, lavender, plume, bougainvillea)."""
import sys, math, random
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
O = sys.argv[1]; S = 1024
def leaf(d, x, y, a, L, w, c, vein=None):
    p = []; q = []; n = 14
    for i in range(n + 1):
        t = i / n; r = w * math.sin(math.pi * t ** .75) ; cx, cy = x + math.cos(a) * L * t, y + math.sin(a) * L * t; p.append((cx - math.sin(a) * r, cy + math.cos(a) * r)); q.append((cx + math.sin(a) * r, cy - math.cos(a) * r))
    d.polygon(p + q[::-1], fill=c)
    if vein: d.line([(x, y), (x + math.cos(a) * L * .92, y + math.sin(a) * L * .92)], fill=vein, width=3)
def mix(a, b, t): return tuple(int(a[i] * (1 - t) + b[i] * t) for i in range(3)) + (255,)
def out(im, n, size=512):
    a = np.asarray(im.resize((size, size), Image.LANCZOS)).astype(np.float32); al = a[..., 3:] / 255
    rgb = Image.fromarray(np.uint8(a[..., :3])); m = Image.fromarray(np.uint8(al[..., 0] * 255)); acc = np.zeros((size, size, 3)); w = np.zeros((size, size, 1))  # bleed colour outwards to avoid dark fringes
    for r in (2, 6, 18, 50): k = np.asarray(Image.fromarray(np.uint8(a[..., :3] * al)).filter(ImageFilter.GaussianBlur(r)), np.float32); kw = np.asarray(m.filter(ImageFilter.GaussianBlur(r)), np.float32)[..., None] / 255; f = (1 - np.clip(w, 0, 1)); acc += f * k; w += f * kw
    bg = acc / np.maximum(w, 1e-3); c = a[..., :3] * al + bg * (1 - al); Image.fromarray(np.uint8(np.clip(np.concatenate([c, al * 255], -1), 0, 255)), 'RGBA').save(f'{O}/{n}.webp', quality=88, exact=True)
random.seed(4); R = random.random
im = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(im)
def sprig(x, y, a, L, dep):
    n = int(L / 15)
    for i in range(n):
        t = i / n; px, py = x + math.cos(a) * L * t, y + math.sin(a) * L * t
        for s in (-1, 1): leaf(d, px, py, a + s * (.55 + R() * .3), 46 * (1 - t * .5), 9, mix((44, 66, 34), (104, 128, 62), R() * .8 + t * .2))
        if dep and i % 5 == 2: [sprig(px, py, a + s * (.42 + R() * .2), L * .42 * (1 - t * .55), dep - 1) for s in (-1, 1)]
for a in (-1.57, -1.2, -1.94, -.95, -2.2): sprig(S / 2, S * .98, a, S * (.9 if a == -1.57 else .72), 1)
out(im, 'v_cypress')
im = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(im)
for b in range(5):
    a = -1.57 + (b - 2) * .36; L = S * (.92 - abs(b - 2) * .1); d.line([(S / 2, S), (S / 2 + math.cos(a) * L, S + math.sin(a) * L)], fill=(120, 130, 62, 255), width=5)
    for i in range(9): t = .25 + .75 * i / 9; x, y = S / 2 + math.cos(a) * L * t, S + math.sin(a) * L * t; [leaf(d, x, y, a + s * (.35 + R() * .6), 170 + R() * 110, 17 + R() * 7, mix((74, 108, 34), (168, 188, 84), R()), (150, 172, 82, 255)) for s in (-1, 1)]
out(im, 'v_bamboo')
im = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(im)
for q in range(9):
    x0 = S * (.12 + .095 * q); lean = (q - 4) * 14 + R() * 20; h = S * (.72 + R() * .24); d.line([(x0 + (S / 2 - x0) * .5, S), (x0 + lean, S - h)], fill=(118, 134, 92, 255), width=6)
    for i in range(20):
        t = 1 - i * .021; x, y = x0 + (S / 2 - x0) * .5 * (1 - t) + lean * t, S - h * t
        for s in (-1, 0, 1): leaf(d, x, y, -1.57 + s * 1.0 + R() * .2, 27 + R() * 8, 9, mix((86, 66, 142), (168, 140, 214), R()))
    for i in range(5): t = i * .09; leaf(d, x0 + (S / 2 - x0) * .5 * (1 - t), S - h * t, -1.57 + (R() - .5) * 1.4, 150, 7, mix((112, 130, 96), (160, 172, 134), R()))
out(im, 'v_lavender')
im = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(im)
for q in range(5):
    a = -1.57 + (q - 2) * .20; L = S * (.94 - abs(q - 2) * .07); d.line([(S / 2, S), (S / 2 + math.cos(a) * L, S + math.sin(a) * L)], fill=(182, 164, 112, 255), width=5)
    for i in range(420): t = .55 + .45 * R(); w = 34 * math.sin(math.pi * ((t - .53) / .49)) + 5; x, y = S / 2 + math.cos(a) * L * t, S + math.sin(a) * L * t; b = a + (R() - .5) * 1.9; d.line([(x, y), (x + math.cos(b) * w, y + math.sin(b) * w)], fill=mix((196, 170, 128), (238, 222, 190), R()), width=3)
out(im, 'v_plume')
im = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(im)
for i in range(70): x, y = S * (.5 + (R() - .5) * .8), S * (.5 + (R() - .5) * .8); leaf(d, x, y, R() * 6.28, 130, 38, mix((44, 84, 30), (104, 140, 56), R()), (120, 150, 80, 255))
for i in range(120):
    r = R() ** .6 * .40; t = R() * 6.28; x, y = S * (.5 + r * math.cos(t)), S * (.5 + r * math.sin(t)); a = R() * 6.28; c = R()
    for s in range(3): leaf(d, x, y, a + s * 2.09, 84, 36, mix((176, 20, 88), (236, 72, 150), c * .7 + R() * .3), (150, 16, 80, 255))
    d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=(250, 240, 200, 255))
out(im, 'v_bougain')
