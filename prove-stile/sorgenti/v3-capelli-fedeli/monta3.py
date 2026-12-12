"""Montaggio finale nelle immagini del gioco. uso: python monta3.py [corpi|visi|corpi,visi] [CARTELLA_HANA]
Senza cartella scrive in assets/hana della repo.
Ripasso leggero solo su vestiti, pelle e occhi: MAI sui capelli (era lui a fare il bordo nero a tratti)."""
import sys, os, numpy as np
from PIL import Image, ImageFilter
import fedele as F
from fori import fori
from crisp import crisp
WHAT = sys.argv[1] if len(sys.argv) > 1 else 'corpi,visi'; HA = sys.argv[2] if len(sys.argv) > 2 else f'{F.RADICE}/assets/hana'
LAV = F.LAVORO
NAMES = ['divisa', 'cardigan', 'felpa', 'winter', 'date', 'kimono', 'toga', 'night']
EXPR = ['normal', 'calm', 'happy', 'proud', 'love', 'shy', 'heated', 'sleepy', 'pout', 'worried', 'teary', 'surprised', 'focus', 'wink']
FB, EB, MB = (392, 238, 628, 440), (398, 284, 622, 364), (486, 384, 556, 424)


def sharpen(rgb, k=0.8):
    hair = F.filt(F.grow(F.hair_of(rgb, np.ones(rgb.shape[:2], bool)), 3).astype(float), ImageFilter.GaussianBlur(2))[..., None]
    return rgb * hair + crisp(rgb, k) * (1 - hair)


def patch(base, layers, box):
    c = base.copy()
    for im, b in layers: c.alpha_composite(im, b[:2])
    s = sharpen(np.asarray(c.convert('RGB')).astype(float)); x0, y0, x1, y1 = box
    return Image.fromarray(np.concatenate([s[y0:y1, x0:x1], np.asarray(layers[-1][0])[..., 3:4]], -1).round().astype(np.uint8), 'RGBA')


if 'corpi' in WHAT:
    for n in NAMES:
        a = np.asarray(Image.open(f'{LAV}/corpi/{n}.png').convert('RGBA')).astype(float); A = a[..., 3] / 255
        A = np.where(F.grow(A > 0.3, 2), A, 0); A = np.where(A < 0.03, 0, np.where(A > 0.93, 1, A))   # via la polvere quasi invisibile dello sfondo
        for so in (0.8, 0.9, 0.985):
            buchi, _ = fori(A, so, 130, 0.2); A[buchi] = 1           # forellini già presenti nell'originale
        rgb = sharpen(a[..., :3]); far = ~F.grow(A > 0, 6); rgb[far] = (232, 170, 182)
        Image.fromarray(np.concatenate([rgb, A[..., None] * 255], -1).round().astype(np.uint8), 'RGBA').save(f'{HA}/body-{n}.webp', 'WEBP', quality=90, method=6, exact=True)
        print(n, os.path.getsize(f'{HA}/body-{n}.webp') // 1024, 'KB', flush=True)
if 'visi' in WHAT:
    H = f'{LAV}/hana'; o = lambda f: Image.open(f'{H}/{f}.webp').convert('RGBA')
    base = Image.open(f'{LAV}/corpi/divisa.png').convert('RGB').convert('RGBA')
    for e in EXPR: patch(base, [(o('face-' + e), FB)], FB).save(f'{HA}/face-{e}.webp', 'WEBP', quality=92, method=6)
    patch(base, [(o('face-normal'), FB), (o('eyes-closed'), EB)], EB).save(f'{HA}/eyes-closed.webp', 'WEBP', quality=92, method=6)
    patch(base, [(o('face-normal'), FB), (o('mouth-talk'), MB)], MB).save(f'{HA}/mouth-talk.webp', 'WEBP', quality=92, method=6)
    os.makedirs(f'{LAV}/closed_fin', exist_ok=True)
    for e in EXPR:
        p = f'{LAV}/closed/face-{e}.png'
        if os.path.exists(p): patch(base, [(Image.open(p).convert('RGBA'), FB)], FB).convert('RGB').save(f'{LAV}/closed_fin/face-{e}.png')
    print('visi ok')
