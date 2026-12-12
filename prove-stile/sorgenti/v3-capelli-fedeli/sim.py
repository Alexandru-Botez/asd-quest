import sys, os, numpy as np
from PIL import Image
sys.path.insert(0, sys.argv[1] + '/tools')
import build_eye_layers as B
out = sys.argv[2]
names = sys.argv[3].split(',')
GX, GY = 7.5, 3.4
def tiles(img):
    a = np.asarray(img).astype(float) / 255
    a[..., :3] *= a[..., 3:4]                       # premoltiplica come il browser
    return [a[i*(B.TH+B.PAD):i*(B.TH+B.PAD)+B.TH] for i in range(4)]
def samp(t, x, y):                                  # bilineare con clamp
    h, w = t.shape[:2]
    x = np.clip(x, 0, w-1.001); y = np.clip(y, 0, h-1.001)
    x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); fx = (x-x0)[..., None]; fy = (y-y0)[..., None]
    return (t[y0, x0]*(1-fx)*(1-fy) + t[y0, x0+1]*fx*(1-fy) + t[y0+1, x0]*(1-fx)*fy + t[y0+1, x0+1]*fx*fy)
def render(face, T, gx, gy, blink):
    f = face[B.EY:B.EY+B.TH, B.EX:B.EX+B.TW].copy()
    f[..., :3] *= f[..., 3:4]
    yy, xx = np.mgrid[0:B.TH, 0:B.TW].astype(float)
    sc, ir, cl, da = T
    irs = samp(ir, xx - gx*GX, yy - gy*GY)
    eye = irs + sc * (1 - irs[..., 3:4])
    o = da[..., 0:1]
    f = f * (1 - o) + eye * o
    if blink > 0.01:
        d = blink * 1.15 - da[..., 1:2]
        kk = np.clip(d / 0.15, 0, 1)
        f = f * (1 - cl[..., 3:4] * kk) + cl * kk
        edge = np.clip(d / 0.02, 0, 1) * np.exp(-((d - 0.06) / 0.06) ** 2) * da[..., 2:3] * (1 - np.clip((blink - 0.8) / 0.2, 0, 1))
        f[..., :3] = f[..., :3] * (1 - edge * 0.85) + np.array([0.17, 0.10, 0.12]) * f[..., 3:4] * edge * 0.85
    a = f[..., 3:4]
    return np.where(a > 0, f[..., :3] / np.maximum(a, 1e-6), 1) * a + (1 - a)
rows = []
for n in names:
    face = B.load(f'face-{n}.webp')
    T = tiles(Image.open(f'{sys.argv[1]}/assets/hana/eyes-{n}.webp').convert('RGBA'))
    base = render(face, T, 0, 0, 0)
    orig = face[B.EY:B.EY+B.TH, B.EX:B.EX+B.TW]; orig = orig[..., :3]*orig[..., 3:4] + (1-orig[..., 3:4])
    print(n, 'differenza a riposo: media %.4f  max %.3f' % (np.abs(base-orig).mean(), np.abs(base-orig).max()))
    cells = [orig, render(face, T, 1, 0, 0), render(face, T, -1, 0, 0), render(face, T, 0, 1, 0), render(face, T, 0, -1, 0),
             render(face, T, 0, 0, 0.35), render(face, T, 0, 0, 0.7), render(face, T, 0, 0, 1)]
    rows.append(np.concatenate([np.concatenate(cells[:4], 1), np.concatenate(cells[4:], 1)], 0))
sheet = np.concatenate(rows, 0)
Image.fromarray((np.clip(sheet, 0, 1)*255).astype(np.uint8)).resize((sheet.shape[1]*2, sheet.shape[0]*2), Image.LANCZOS).save(out)
