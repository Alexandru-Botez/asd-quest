"""Prova braccio: muove il braccio staccato sopra la base ricostruita (spalla + gomito).
uso: python arm_anim.py SCRATCH BASE_ID OUT_DIR"""
import sys, math, numpy as np
from PIL import Image, ImageFilter, ImageDraw

SP, BID, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
sys.path.insert(0, SP)
from arm_mask import dilate                                   # noqa: E402

SHOULDER = (662, 540)        # perno spalla
ELBOW = (708, 880)           # perno gomito
CUT = 880                    # sopra: braccio, sotto: avambraccio + mano

m = np.load(SP + '/arm_masks.npz'); X0, Y0, X1, Y1 = m['box']
full = Image.open('assets/hana/body-divisa.webp').convert('RGBA')
W, H = full.size
src = np.asarray(full).astype(float)
armm = np.zeros((H, W), bool); armm[Y0:Y1, X0:X1] = m['arm']
alpha = np.asarray(Image.fromarray((dilate(armm, 2) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))).astype(float) / 255
alpha *= src[..., 3] / 255
base = Image.open(f'{SP}/arm/base_{BID}.png').convert('RGBA')
# la base ricostruita era su bianco: rimette la trasparenza originale fuori dalla zona ricostruita
ba = np.asarray(base).astype(float)
hole = dilate(armm, 6)
ba[..., 3] = np.where(hole, 255, src[..., 3])
white = (ba[..., :3].min(-1) > 248) & hole
ba[..., 3] = np.where(white, 0, ba[..., 3])
base = Image.fromarray(ba.astype(np.uint8))


def layer(rows):
    a = alpha.copy(); a[~rows] = 0
    o = src.copy(); o[..., 3] = a * 255
    return Image.fromarray(o.astype(np.uint8))


yy = np.arange(H)[:, None] * np.ones((1, W))
# sovrapposizione di 14px al gomito, sfumata, per non aprire una fessura quando si piega
upper = layer(yy < CUT + 14)
ua = np.asarray(upper).astype(float); fade = np.clip((CUT + 14 - yy) / 14, 0, 1); ua[..., 3] *= fade
upper = Image.fromarray(ua.astype(np.uint8))
lower = layer(yy >= CUT - 2)


def rot(img, ang, c):
    return img.rotate(ang, resample=Image.BICUBIC, center=c)


def rotp(p, ang, c):
    a = math.radians(-ang); dx, dy = p[0] - c[0], p[1] - c[1]
    return (c[0] + dx * math.cos(a) - dy * math.sin(a), c[1] + dx * math.sin(a) + dy * math.cos(a))


def frame(sh, el):
    f = base.copy()
    e2 = rotp(ELBOW, sh, SHOULDER)
    lo = rot(lower, sh, SHOULDER); lo = rot(lo, el, e2)
    f.alpha_composite(lo)
    f.alpha_composite(rot(upper, sh, SHOULDER))
    bg = Image.new('RGBA', f.size, (255, 255, 255, 255)); bg.alpha_composite(f)
    return bg.convert('RGB')


import os
os.makedirs(OUT, exist_ok=True)
keys = [(0, 0), (3, 0), (6, 0), (9, 0), (6, 8), (4, 16), (2, 24), (0, 30), (0, 15), (0, 0), (-2, 0), (0, 0)]
seq = []
for a, b in keys:
    for t in range(6):
        seq.append((a, b, t))
frames = []
for i in range(len(keys)):
    (a0, b0), (a1, b1) = keys[i], keys[(i + 1) % len(keys)]
    for t in range(6):
        k = (1 - math.cos(math.pi * t / 6)) / 2
        frames.append(frame(a0 + (a1 - a0) * k, b0 + (b1 - b0) * k).crop((380, 380, 1000, 1420)))
small = [f.resize((310, 520), Image.LANCZOS) for f in frames]
small[0].save(OUT + '/braccio.gif', save_all=True, append_images=small[1:], duration=60, loop=0)
# tavola dei fotogrammi chiave, a grandezza piena
pick = [(0, 0, 'fermo'), (9, 0, 'spalla +9°'), (4, 16, 'gomito +16°'), (0, 30, 'gomito +30°')]
big = [frame(a, b).crop((380, 380, 1000, 1420)) for a, b, _ in pick]
s = Image.new('RGB', (620 * 4 + 30, 1060), (255, 255, 255)); d = ImageDraw.Draw(s)
for i, (im, (_, _, t)) in enumerate(zip(big, pick)):
    s.paste(im, (i * 630, 20)); d.text((i * 630 + 6, 4), t, fill=(0, 0, 0))
s.save(OUT + '/braccio-pose.png')
Image.fromarray(np.asarray(base)).save(OUT + '/base-senza-braccio.png')
print('fotogrammi', len(frames))
