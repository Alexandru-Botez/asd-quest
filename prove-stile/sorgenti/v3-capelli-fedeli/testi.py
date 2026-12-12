"""Testi (prompt), riquadri e piccole funzioni per i visi di Hana."""
import numpy as np
from PIL import Image

def iris_mask(x):
    r, g, b = x[..., 0], x[..., 1], x[..., 2]
    return (g > r + 25) & (b > r + 10)

FACE_BOX = (392, 238, 628, 440); EYES_BOX = (398, 284, 622, 364); MOUTH_BOX = (486, 384, 556, 424)

CROP = (292, 128, 740, 544)              # testa con un po' di contesto, 448x416

FEATHER = 8

HAIR_T = np.array([242., 156., 169.]); EYE_T = np.array([79., 139., 124.])

STYLE = ('highres, extremely detailed, illustration, great quality, masterpiece, best quality, amazing quality, very aesthetic, absurdres, '
         'detailed eyes, artist:rella, artist:konya karasue, artist:an_yasuri, artist:kieed, artist:ruoganzhao, artist:yolanda, year 2023')

CHAR = ('1girl, solo, adult woman, portrait, face focus, close-up, looking at viewer, very long straight pastel pink hair, wispy bangs, '
        'two long sidelocks, small curved ahoge, single white and pink cherry blossom hair ornament on left side of head, '
        '(aqua green eyes:1.15), sparkling detailed eyes, beautiful detailed face')

NEG = ('lowres, jpeg artifacts, worst quality, watermark, signature, text, logo, very displeasing, low quality, bad anatomy, disfigured, '
       'malformed, multiple girls, chibi, child, loli, blurry, yellow eyes, blue eyes, cherries, fruit, red hair, dark pink hair, '
       'asymmetrical eyes, cross-eyed')

EXPR = {
    'normal': 'gentle warm closed-mouth smile, soft blush',
    'happy': '(closed eyes:1.2), ^_^, (open mouth:1.2), big happy smile, blush',
    'proud': 'half-closed eyes, smug, confident smirk, closed mouth, blush',
    'calm': '(closed eyes:1.3), serene, gentle closed-mouth smile, blush',
    'surprised': '(wide-eyed:1.2), surprised, (small open mouth:1.2), round mouth',
    'worried': 'worried, furrowed brow, frown, closed mouth, slight blush',
    'focus': '(round glasses:1.3), thin-rimmed purple glasses, serious, focused, closed mouth',
    'wink': '(one eye closed:1.3), wink, open mouth smile, happy, blush',
    'sleepy': '(half-closed eyes:1.3), sleepy, (yawning:1.2), open mouth',
    'love': 'moved, gentle smile, (heavy blush:1.2), teary eyes, parted lips',
    'pout': '(pout:1.3), puffed cheeks, looking to the side, closed mouth',
    'shy': 'shy, embarrassed, (heavy blush:1.3), looking to the side, closed-mouth smile',
    'teary': '(tears:1.2), teary eyes, happy tears, heavy blush, parted lips smile',
    'heated': 'half-closed eyes, (heavy blush:1.3), intense gaze, parted lips',
}

EXTRA = {'eyes-closed': (EYES_BOX, 'normal', '(closed eyes:1.3), gentle closed-mouth smile, soft blush'),
         'mouth-talk': (MOUTH_BOX, 'normal', 'talking, (slightly open mouth:1.2), smile, soft blush')}

def patch(arr, box):
    x0, y0, x1, y1 = box
    crop = np.concatenate([arr[y0:y1, x0:x1], np.full((y1 - y0, x1 - x0, 1), 255.)], -1)
    h, w = crop.shape[:2]
    ramp = lambda n: np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / FEATHER, 0, 1)
    crop[:, :, 3] *= np.outer(ramp(h), ramp(w))
    return Image.fromarray(crop.round().astype(np.uint8), 'RGBA')
