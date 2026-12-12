"""Prova braccio: maschere del braccio (manica + mano) e dei capelli davanti, su body-divisa."""
import sys, numpy as np
from PIL import Image

SRC = 'assets/hana/body-divisa.webp'
OUT = sys.argv[1]
X0, Y0, X1, Y1 = 560, 500, 820, 1350           # zona del braccio a destra di chi guarda


def shift(m, dx, dy):
    o = np.zeros_like(m)
    h, w = m.shape
    o[max(dy, 0):h + min(dy, 0), max(dx, 0):w + min(dx, 0)] = m[max(-dy, 0):h + min(-dy, 0), max(-dx, 0):w + min(-dx, 0)]
    return o


def dilate(m, r):
    o = m.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if dx * dx + dy * dy <= r * r:
                o |= shift(m, dx, dy)
    return o


def erode(m, r):
    return ~dilate(~m, r)


def largest(m):
    from collections import deque
    h, w = m.shape
    lab = np.zeros(m.shape, int); best, bl, n = 0, 0, 0
    for y, x in zip(*np.nonzero(m)):
        if lab[y, x]: continue
        n += 1; q = deque([(y, x)]); lab[y, x] = n; c = 0
        while q:
            cy, cx = q.popleft(); c += 1
            for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                if 0 <= ny < h and 0 <= nx < w and m[ny, nx] and not lab[ny, nx]:
                    lab[ny, nx] = n; q.append((ny, nx))
        if c > best: best, bl = c, n
    return lab == bl


def fill_holes(m):
    from collections import deque
    h, w = m.shape
    out = np.zeros_like(m); q = deque()
    for y in range(h):
        for x in (0, w - 1):
            if not m[y, x] and not out[y, x]: out[y, x] = True; q.append((y, x))
    for x in range(w):
        for y in (0, h - 1):
            if not m[y, x] and not out[y, x]: out[y, x] = True; q.append((y, x))
    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
            if 0 <= ny < h and 0 <= nx < w and not m[ny, nx] and not out[ny, nx]:
                out[ny, nx] = True; q.append((ny, nx))
    return ~out


im = Image.open(SRC).convert('RGBA')
a = np.asarray(im).astype(float)
rgb = a[..., :3]; al = a[..., 3]
roi = rgb[Y0:Y1, X0:X1]; ral = al[Y0:Y1, X0:X1]
r, g, b = roi[..., 0], roi[..., 1], roi[..., 2]
mx, mn = roi.max(-1), roi.min(-1)
opaque = ral > 200
sleeve = opaque & (mn > 150) & (mx - mn < 45) & (b >= g - 5)          # bianco/lavanda della camicia
skin = opaque & (r > 190) & (g > 150) & (g >= b + 8) & (r - b > 25)     # mano
hair = opaque & (b > g + 8) & (r - g > 40)                             # rosa dei capelli
arm = largest(erode(dilate(sleeve | skin, 3), 3))
arm = fill_holes(arm)
front_hair = arm & hair
arm_px = dilate(arm & ~hair, 1) & opaque & ~(hair & ~dilate(arm & ~hair, 0))
np.savez_compressed(OUT + '/arm_masks.npz', arm=arm, front_hair=front_hair, arm_px=arm_px, box=np.array([X0, Y0, X1, Y1]))

vis = Image.fromarray(roi.astype(np.uint8)).convert('RGB')
v = np.asarray(vis).astype(float)
v[arm_px] = v[arm_px] * 0.5 + np.array([0, 120, 255]) * 0.5
v[front_hair] = v[front_hair] * 0.4 + np.array([255, 200, 0]) * 0.6
Image.fromarray(v.astype(np.uint8)).save(OUT + '/arm_mask_vis.png')
print('braccio px', int(arm_px.sum()), 'capelli davanti px', int(front_hair.sum()))
