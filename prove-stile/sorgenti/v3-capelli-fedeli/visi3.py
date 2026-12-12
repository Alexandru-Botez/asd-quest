"""Visi nuovi con la frangia fedele all'originale. uso: python visi3.py [espressioni,separate]   (dopo fedele.py)
Esce hana/face-*.webp, eyes-closed.webp, mouth-talk.webp (non ripassati)."""
import sys, os, time, numpy as np
from PIL import Image, ImageFilter
import fedele as F
from testi import STYLE, CHAR, NEG, EXPR, EXTRA, FACE_BOX, CROP, EYE_T, iris_mask, patch
ONLY = sys.argv[1].split(',') if len(sys.argv) > 1 else None
LAV = F.LAVORO; RW, RH = 1024, 952
os.makedirs(f'{LAV}/hana', exist_ok=True)
body = Image.open(f'{LAV}/corpi/divisa.png').convert('RGB').convert('RGBA')
ogb = Image.open(f'{F.ORIG}/body-divisa.webp').convert('RGBA')
jobs = [(e, FACE_BOX, t, [('face-' + e, FACE_BOX)]) for e, t in EXPR.items()] + [(k, b, t, [('face-' + base, FACE_BOX), (k, b)]) for k, (b, base, t) in EXTRA.items()]
for name, box, tags, layers in jobs:
    if ONLY and name not in ONLY: continue
    t0 = time.time(); comp = body.copy(); ref = ogb.copy()
    for f, bx in layers:
        p = Image.open(f'{F.ORIG}/{f}.webp').convert('RGBA'); comp.alpha_composite(p, bx[:2]); ref.alpha_composite(p, bx[:2])
    r = np.asarray(ref).astype(float); hair = F.hair_of(r[..., :3], r[..., 3] > 115)
    # guance e labbra rosa non sono capelli
    rr, gg, bb = r[..., 0], r[..., 1], r[..., 2]; hair &= ~((bb < gg + 8) & (rr > 225))
    fr = np.ones(hair.shape); fr[F.grow(hair, 1)] = 0.5; fr = F.filt(fr, ImageFilter.GaussianBlur(1.5))
    yy, xx = np.mgrid[0:1536, 0:1024]; fr *= 1 - F.filt((((xx - 645) / 48) ** 2 + ((yy - 246) / 48) ** 2 < 1).astype(float), ImageFilter.GaussianBlur(3))
    comp.convert('RGB').crop(CROP).resize((RW, RH), Image.LANCZOS).save(f'{F.INPUT}/v3_{name}.png')
    Image.fromarray((fr * 255).round().astype(np.uint8)).crop(CROP).resize((RW, RH), Image.BILINEAR).convert('RGB').save(f'{F.INPUT}/v3_{name}_m.png')
    F.DEN = 0.45
    out = F.run(F.wf(dict(ckpt='chosen-mix_XLV4.1.safetensors', pos=f'{STYLE}, {CHAR}, {tags}', neg=NEG), f'v3_{name}.png', f'v3_{name}_m.png'))
    out = out.resize((CROP[2] - CROP[0], CROP[3] - CROP[1]), Image.LANCZOS)
    full = np.asarray(comp.convert('RGB')).astype(float).copy(); full[CROP[1]:CROP[3], CROP[0]:CROP[2]] = np.asarray(out).astype(float)
    x0, y0, x1, y1 = box; a = full[y0:y1, x0:x1]; im = iris_mask(a)
    if im.sum() > 150:                                                # iride: colore di Hana, con maschera sfumata
        w = F.filt(im.astype(float), ImageFilter.GaussianBlur(1))[..., None]; a += (EYE_T - a[im].mean(0)) * w; full[y0:y1, x0:x1] = a.clip(0, 255)
    fn = name if name in EXTRA else 'face-' + name
    patch(full, box).save(f'{LAV}/hana/{fn}.webp', 'WEBP', quality=95, method=6)
    print(f'{fn} {time.time() - t0:.0f} s', flush=True)
