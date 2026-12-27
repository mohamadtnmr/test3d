"""Builds every tiling surface: stones that Poly Haven lacks are synthesised, woods are laid out as planks from real veneer scans."""
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from concurrent.futures import ProcessPoolExecutor
R, O = sys.argv[1], sys.argv[2]
rng = np.random.default_rng
def noise(shape, fy, fx, seed, octaves=5, gain=.5):  # periodic value noise via spectral upsample
    H, W = shape; out = np.zeros(shape, np.float32); a = 1; tot = 0; r = rng(seed)
    for o in range(octaves):
        gy, gx = max(1, int(fy * 2**o)), max(1, int(fx * 2**o))
        if gy > H or gx > W: break
        g = r.random((gy, gx)).astype(np.float32)
        y = np.arange(H) * gy / H; x = np.arange(W) * gx / W; y0 = y.astype(int); x0 = x.astype(int); ty = y - y0; tx = x - x0
        ty = (ty * ty * (3 - 2 * ty))[:, None]; tx = (tx * tx * (3 - 2 * tx))[None]
        y1 = (y0 + 1) % gy; x1 = (x0 + 1) % gx
        out += a * ((g[y0][:, x0] * (1 - tx) + g[y0][:, x1] * tx) * (1 - ty) + (g[y1][:, x0] * (1 - tx) + g[y1][:, x1] * tx) * ty); tot += a; a *= gain
    return out / tot
def warp(img, dy, dx):
    H, W = img.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; return img[(yy + dy).astype(int) % H, (xx + dx).astype(int) % W]
def ramp(t, stops):
    t = np.clip(t, 0, 1); xs = [s[0] for s in stops]; return np.stack([np.interp(t, xs, [s[1][k] for s in stops]) for k in range(3)], -1)
def blur(a, r): return np.asarray(Image.fromarray(np.uint8(np.clip(a, 0, 1) * 255)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
def nor(h, s):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * s; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * s
    n = np.stack([-dx, dy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); return n * .5 + .5
def save(name, col, h=None, rough=None, s=6, q=86, size=None):
    def w(a, f, q):
        im = Image.fromarray(np.uint8(np.clip(a, 0, 1) * 255));
        if size: im = im.resize(size, Image.LANCZOS)
        im.save(f'{O}/{f}.webp', quality=q, method=5)
    w(col, name + '_d', q)
    if h is not None: w(nor(h, s), name + '_n', 88)
    if rough is not None: w(np.repeat(rough[..., None], 3, -1), name + '_r', 80)
    return name
def travertine(name, seed, light, mid, dark, tiles, vein=1.0):  # tiles: (cols, rows) of slabs; texture covers cols x rows slabs, vein runs horizontally
    N = 2048 if name == 'trav' else 1536; r = rng(seed); C, Rr = tiles; col = np.zeros((N, N, 3), np.float32); H = np.zeros((N, N), np.float32); Ro = np.zeros((N, N), np.float32)
    band = noise((N, N), 26, 2, seed, 5, .55); band = warp(band, (noise((N, N), 3, 4, seed + 1, 4) - .5) * 90, 0); fine = noise((N, N), 150, 7, seed + 2, 3); cloud = noise((N, N), 5, 4, seed + 3, 4)
    pore = noise((N, N), 190, 60, seed + 4, 2); pm = noise((N, N), 34, 5, seed + 5, 3); holes = np.clip((pore - .70) * 7, 0, 1) * np.clip((pm - .52) * 7, 0, 1)
    t = np.clip((band - .5) * 1.9 * vein + .5 + (fine - .5) * .35 + (cloud - .5) * .5, 0, 1); full = ramp(t, [(0, dark), (.35, mid), (.7, light), (1, light)]); full *= (1 - .42 * holes)[..., None]
    sw, sh = N // C, N // Rr; g = 3
    for j in range(Rr):
        for i in range(C):
            y0, x0 = j * sh, i * sw; oy, ox = int(r.integers(0, N)), int(r.integers(0, N)); f = r.random() < .5
            ys = (np.arange(sh) + oy) % N; xs = (np.arange(sw) + ox) % N; xs = xs[::-1] if f else xs
            b = .955 + r.random() * .09; col[y0:y0 + sh, x0:x0 + sw] = full[ys][:, xs] * b; H[y0:y0 + sh, x0:x0 + sw] = 1 - holes[ys][:, xs] * .8; Ro[y0:y0 + sh, x0:x0 + sw] = .36 + .4 * holes[ys][:, xs] + .12 * (1 - t[ys][:, xs])
    for j in range(Rr): col[j * sh:j * sh + g] *= .52; H[j * sh:j * sh + g] = .25; Ro[j * sh:j * sh + g] = .9
    for i in range(C): col[:, i * sw:i * sw + g] *= .52; H[:, i * sw:i * sw + g] = .25; Ro[:, i * sw:i * sw + g] = .9
    return save(name, col, H, Ro, 2.2)
def veins(N, seed, freq, width, wa, oct=5):
    n = noise((N, N), freq, freq, seed, oct, .55); n = warp(n, (noise((N, N), 3, 3, seed + 9, 5) - .5) * wa, (noise((N, N), 3, 3, seed + 10, 5) - .5) * wa); return np.exp(-((np.abs(n - .5)) / width) ** 1.1)
def calacatta():
    N = 2048; base = noise((N, N), 3, 3, 40, 5); v = veins(N, 41, 2, .012, 520) * np.clip(noise((N, N), 3, 3, 50, 3) * 2.4 - .7, 0, 1); v2 = veins(N, 43, 5, .010, 300) * .45 * np.clip(noise((N, N), 4, 4, 51, 3) * 2.4 - .8, 0, 1); halo = blur(veins(N, 41, 2, .05, 520) * np.clip(noise((N, N), 3, 3, 50, 3) * 2.4 - .7, 0, 1), 9)
    col = ramp(base, [(0, (.86, .85, .835)), (.5, (.93, .925, .915)), (1, (.965, .96, .95))]); g = np.array([.42, .39, .36]); au = np.array([.70, .57, .40])
    col = col * (1 - .30 * halo[..., None]) + .30 * halo[..., None] * np.array([.68, .65, .62]); m = np.clip(v + v2, 0, 1)[..., None] * .8; gm = noise((N, N), 4, 4, 55, 3)[..., None]; col = col * (1 - m) + m * (g * (1 - gm) + au * gm)
    return save('calacatta', col, None, None, q=88)
def onyx():  # book-matched honey onyx: left half mirrored
    N = 1024; f = noise((N, N), 3, 5, 70, 6, .55); f = warp(f, (noise((N, N), 2, 2, 71, 5) - .5) * 420, (noise((N, N), 2, 2, 72, 5) - .5) * 300); b = .5 + .5 * np.sin(f * 34 + noise((N, N), 6, 6, 73, 4) * 5)
    t = np.clip(.55 * b + .55 * (f - .5) * 1.8 + .22, 0, 1); col = ramp(t, [(0, (.40, .20, .075)), (.28, (.55, .29, .11)), (.55, (.80, .53, .25)), (.8, (.92, .75, .50)), (1, (.97, .91, .78))])
    w = veins(N, 75, 4, .012, 260)[..., None] * .6; col = col * (1 - w) + w * np.array([.98, .94, .86]); return save('onyx', np.concatenate([col, col[:, ::-1]], 1), None, None, q=88)
def load(t, k): return np.asarray(Image.open(f'{R}/tex/{t}_{k}.jpg').convert('RGB'), np.float32) / 255
def planks(name, src, rows, grain_x, tint=(1, 1, 1), sat=1, gain=1, gap=3, vary=.16, W=1024, H=1024, lens=(1, ), gd=.35, bright=0, rb=0):
    d = load(src, 'Diffuse'); ro = load(src, 'Rough')[..., 0]
    if not grain_x: d = d.transpose(1, 0, 2); ro = ro.T
    l = d.mean(-1, keepdims=True); d = np.clip(((l + (d - l) * sat) * np.array(tint)) * gain + bright, 0, 1); S = d.shape[0]; r = rng(len(name) * 13 + rows)
    col = np.zeros((H, W, 3), np.float32); hh = np.ones((H, W), np.float32); rr = np.zeros((H, W), np.float32); ph = H // rows
    for j in range(rows):
        n = lens[j % len(lens)]; off = int(r.random() * W) if n > 0 else 0
        for i in range(max(1, n)):
            pw = W // max(1, n); ox, oy = r.integers(0, S, 2); b = 1 + (r.random() - .5) * 2 * vary; xs = (np.arange(pw) + ox) % S; ys = (np.arange(ph) + oy) % S; dst = (np.arange(pw) + off + i * pw) % W
            col[j * ph:(j + 1) * ph][:, dst] = d[ys][:, xs] * b; rr[j * ph:(j + 1) * ph][:, dst] = ro[ys][:, xs]
            if n > 0: e = (off + i * pw) % W; ee = np.arange(e, e + max(1, gap - 1)) % W; col[j * ph:(j + 1) * ph, ee] *= gd; hh[j * ph:(j + 1) * ph, ee] = 0
        col[j * ph:j * ph + gap] *= gd; hh[j * ph:j * ph + gap] = 0
    g = col.mean(-1); return save(name, col, hh * .9 + g * .25, np.clip(rr + rb, .05, 1), 3)
def scan(name, src, tint=(1, 1, 1), sat=1, gain=1, contrast=1, q=84, size=1024):
    d = load(src, 'Diffuse'); l = d.mean(-1, keepdims=True); m = d.mean((0, 1), keepdims=True); d = (m + (d - m) * contrast); l = d.mean(-1, keepdims=True); d = (l + (d - l) * sat) * np.array(tint) * gain
    Image.fromarray(np.uint8(np.clip(d, 0, 1) * 255)).resize((size, size)).save(f'{O}/{name}_d.webp', quality=q)
    for k, s in (('nor_gl', '_n'), ('Rough', '_r')): Image.open(f'{R}/tex/{src}_{k}.jpg').convert('RGB').resize((size, size)).save(f'{O}/{name}{s}.webp', quality=86)
    return name + ' mean ' + str(np.clip(d, 0, 1).mean((0, 1)).round(2))
def mosaic():
    N = 1024; r = rng(5); n = 32; c = N // n; base = np.array([.30, .52, .55]); a = r.random((n, n, 1)); col = base * (.78 + .42 * a) + r.random((n, n, 3)) * .04; col = np.repeat(np.repeat(col, c, 0), c, 1); h = np.ones((N, N)); 
    for i in range(n): 
        for ax in (0, 1):
            ix = [slice(None)] * 2; ix[ax] = slice(i * c, i * c + 3); col[tuple(ix)] = (.62, .72, .72); h[tuple(ix)] = 0
    return save('mosaic', col, h, None, 2)
def art(k):
    W, H = (768, 1024) if k not in (1, 4) else (1536, 768); r = rng(100 + k); im = Image.new('RGB', (W * 2, H * 2)); d = ImageDraw.Draw(im); W2, H2 = W * 2, H * 2
    P = [[(235, 226, 210), (190, 92, 52), (38, 36, 34), (214, 168, 110), (120, 132, 112)], [(232, 224, 212), (34, 44, 52), (176, 140, 96), (150, 74, 46), (205, 196, 180)], [(226, 218, 204), (96, 108, 88), (52, 58, 48), (200, 170, 126), (176, 104, 70)], [(238, 232, 222), (28, 28, 30), (196, 60, 40), (222, 178, 84), (140, 150, 156)], [(224, 214, 198), (60, 84, 92), (196, 124, 78), (30, 32, 36), (234, 206, 160)], [(240, 234, 224), (180, 150, 120), (92, 72, 58), (212, 190, 160), (44, 40, 38)]][k]
    d.rectangle([0, 0, W2, H2], fill=P[0])
    if k in (0, 3):
        for i in range(5): x, y, s = r.uniform(.15, .85) * W2, r.uniform(.15, .85) * H2, r.uniform(.14, .34) * W2; d.ellipse([x - s, y - s, x + s, y + s], fill=P[1 + i % 4]); 
        for i in range(4): x, y = r.uniform(0, .7) * W2, r.uniform(0, .8) * H2; d.rectangle([x, y, x + r.uniform(.05, .35) * W2, y + r.uniform(.02, .3) * H2], fill=P[(i + 2) % 5])
    elif k in (1, 4):
        for i in range(9):
            b = H2 * (.22 + .09 * i); pts = [(x, b + 70 * np.sin(x / W2 * (3 + i * .5) + i * 1.7) + 40 * np.sin(x / W2 * 11 + i)) for x in range(0, W2 + 40, 40)]; d.polygon(pts + [(W2, H2), (0, H2)], fill=tuple(int(P[i % 5][c] * .6 + P[(i + 1) % 5][c] * .4) for c in range(3)))
        s = H2 * .13; d.ellipse([W2 * .68 - s, H2 * .2 - s, W2 * .68 + s, H2 * .2 + s], fill=P[3])
    else:
        x, y = W2 * .5, H2 * .5
        for i in range(26): a = i * .42; q = W2 * (.40 - i * .013); d.arc([x - q, y - q * 1.25, x + q, y + q * 1.25], a * 57 + 20, a * 57 + 300, fill=P[1 + i % 4], width=int(26 - i * .6))
    a = np.asarray(im.resize((W, H), Image.LANCZOS), np.float32) / 255; g = noise((H, W), 60, 60, k, 3); a = a * (.9 + .2 * g[..., None]); Image.fromarray(np.uint8(np.clip(a, 0, 1) * 255)).save(f'{O}/art{k}.webp', quality=86); return f'art{k}'
def rug(k):
    N = 1024; w = np.asarray(Image.fromarray(np.uint8(load('hessian_230', 'Diffuse').mean(-1)*255)).resize((N,N)),np.float32); w = w / w.mean(); A = [((.80, .76, .69), (.66, .59, .50)), ((.72, .68, .60), (.43, .44, .36)), ((.83, .78, .71), (.63, .38, .26))][k]; y, x = np.mgrid[0:N, 0:N] / N
    n = noise((N, N), 7, 7, 200 + k, 4); t = np.clip((n - .47) * 9, 0, 1) * .5 if k == 0 else (np.clip(np.sin((x + .035 * np.sin(y * 18)) * 44) * 6, 0, 1) * .55 if k == 1 else np.clip(np.sin(np.hypot(x - .5, (y - .5)) * 66) * 6, 0, 1) * .5)
    col = (np.array(A[0]) * (1 - t[..., None]) + np.array(A[1]) * t[..., None]) * (.55 + .45 * w[..., None]) * (.93 + .14 * noise((N, N), 60, 60, 9, 2)[..., None]); save(f'rug{k}', col, w * .5, None, 3); return f'rug{k}'
def books():
    W, H = 1024, 256; im = Image.new('RGB', (W, H), (20, 18, 16)); d = ImageDraw.Draw(im); r = rng(3); x = 0; pal = [(226, 218, 204), (46, 48, 50), (150, 78, 50), (96, 104, 88), (198, 172, 132), (60, 76, 90), (236, 232, 224), (120, 44, 38), (30, 30, 32), (180, 160, 140)]
    while x < W:
        w = int(r.integers(14, 42)); h = int(r.integers(150, 246)); c = pal[int(r.integers(0, 10))]; d.rectangle([x, H - h, x + w - 2, H], fill=c); e = tuple(int(v * .7) if sum(c) > 380 else min(255, int(v * 1.9 + 40)) for v in c)
        d.rectangle([x + w * .3, H - h * .85, x + w * .62, H - h * .4], fill=e); d.line([x, H - h * .12, x + w - 3, H - h * .12], fill=e, width=3); x += w
    im.save(f'{O}/books.webp', quality=86); return 'books'
JOBS = [(travertine, ('trav', 11, (.86, .795, .70), (.77, .69, .58), (.68, .585, .47), (2, 4), .8)), (travertine, ('travfloor', 21, (.875, .835, .765), (.82, .77, .69), (.72, .65, .56), (2, 2), .55)), (travertine, ('stonedark', 31, (.33, .315, .30), (.265, .255, .245), (.17, .165, .16), (2, 4), .8)),
  (calacatta, ()), (onyx, ()), (mosaic, ()), (books, ()),
  (planks, ('ceil', 'walnut_veneer', 10, False, (1.02, .97, .92), .95, .92, 3, .13, 1024, 1024, (0, ), .22)), (planks, ('oakfloor', 'oak_veneer_01', 5, False, (1.02, .97, .90), .62, 1.12, 2, .09, 2048, 1024, (1, ), .45, .05)),
  (planks, ('deck', 'teak_veneer', 8, True, (.86, .82, .78), .62, .82, 7, .14, 1024, 1024, (1, 0), .16)), (planks, ('slatwood', 'walnut_veneer', 1, False, (1, .95, .88), 1, .95, 0, 0)), (planks, ('smoked', 'smoked_walnut_veneer', 1, True, (.86, .82, .78), .8, .62, 0, 0)), (planks, ('blackoak', 'black_oak_veneer', 1, True, (1, .95, .9), .8, .55, 0, 0))]
JOBS += [(art, (k, )) for k in range(6)] + [(rug, (k, )) for k in range(3)]
JOBS += [(scan, a) for a in [('plaster', 'painted_plaster_wall', (1.03, 1, .955), .4, 1.24, .6), ('plasterwarm', 'beige_wall_001', (1.03, .99, .93), .9, 1.0), ('concrete', 'concrete_wall_008', (1.04, 1, .98), .45, 1.05), ('linen', 'rough_linen', (1, 1, 1), 0, 1.45), ('boucle', 'curly_teddy_natural', (1.02, 1, .97), .7, 1.12), ('herring', 'poly_wool_herringbone', (1, .98, .95), .4, 1.3), ('cognac', 'fabric_leather_01', (1.05, .95, .85), 1, 1.1), ('velvet', 'velour_velvet', (1, 1, 1), 0, 1.6), ('knit', 'knitted_fleece', (1, 1, 1), 0, 2.2), ('gravel', 'clean_pebbles', (1.05, 1.02, .97), .6, 1.35), ('river', 'ganges_river_pebbles', (1, 1, 1), .7, 1.05), ('grass', 'leafy_grass', (.74, .96, .52), .85, .8), ('soil', 'brown_mud_leaves_01', (1, .95, .9), .8, .8), ('asphalt', 'clean_asphalt', (1, 1, 1), .5, 1.1), ('paver', 'granite_tile', (1.12, 1.07, 1.0), .5, 1.7), ('charcoal', 'rectangular_facade_tiles', (1, .97, .94), .6, .9), ('kitkat', 'long_white_tiles', (1, .98, .95), .7, 1.0), ('terry', 'terry_cloth', (1, 1, 1), 0, 2.6)]]
def run(j): return j[0](*j[1])
if __name__ == '__main__':
    sel = sys.argv[3:]; jobs = [j for j in JOBS if not sel or (j[1] and str(j[1][0]) in sel) or j[0].__name__ in sel]
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(run, jobs): print(r)
