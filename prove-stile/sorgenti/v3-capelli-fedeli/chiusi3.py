"""Occhi chiusi disegnati dal modello su OGNI espressione (per il battito di ciglia).
Per ogni espressione con gli occhi aperti: divisa + viso nuovo -> si cancellano solo gli occhi aperti
-> inpainting a 1024 px con 'closed eyes' -> si rimette solo la zona degli occhi (pelle e ciocche identiche fuori).
Esce closed/face-<e>.png (236x202, coordinate del viso) da dare a build_eye_layers.py --chiusi.
uso: python chiusi3.py [nomi,separati]   (dopo visi3.py; seme 22 e denoise 0.6, quelli scelti)"""
import sys, os, io, json, time, importlib.util, urllib.request, urllib.parse, numpy as np
from PIL import Image, ImageFilter

import fedele as F
LAV = F.LAVORO; SEED = int(os.environ.get('SEED', '22')); DEN = float(os.environ.get('DEN', '0.6'))
spec = importlib.util.spec_from_file_location('bel', f'{F.RADICE}/tools/build_eye_layers.py')
bel = importlib.util.module_from_spec(spec); spec.loader.exec_module(bel)
bel.HANA = f'{LAV}/hana'                        # sempre i visi NON ripassati
ONLY = sys.argv[1].split(',') if len(sys.argv) > 1 else None

URL, INPUT = F.URL, F.INPUT
FX, FY = 392, 238
CROP = (292, 128, 740, 544); CW, CH = CROP[2] - CROP[0], CROP[3] - CROP[1]
RW, RH = 1024, 952
OX, OY = FX - CROP[0], FY - CROP[1]                 # viso dentro il ritaglio: (100, 110)

STYLE = ('highres, extremely detailed, illustration, great quality, masterpiece, best quality, amazing quality, very aesthetic, absurdres, '
         'artist:rella, artist:konya karasue, artist:an_yasuri, artist:kieed, artist:ruoganzhao, artist:yolanda, year 2023')
CHAR = ('1girl, solo, adult woman, portrait, face focus, close-up, very long straight pastel pink hair, wispy bangs, '
        'beautiful detailed face, (both eyes closed:1.5), (long eyelashes:1.1), relaxed eyelids, natural blink')
MOOD = {'normal': 'gentle smile, soft blush', 'proud': 'smug, confident, blush', 'love': 'gentle smile, heavy blush',
        'shy': 'shy, heavy blush', 'heated': 'heavy blush', 'sleepy': 'sleepy', 'pout': 'pout, puffed cheeks',
        'worried': 'worried, furrowed brow', 'teary': 'tears, heavy blush', 'surprised': 'raised eyebrows',
        'focus': '(round glasses:1.3), thin-rimmed purple glasses, serious', 'wink': 'happy, blush'}
NEG = ('lowres, jpeg artifacts, worst quality, watermark, signature, text, logo, very displeasing, low quality, bad anatomy, '
       'disfigured, chibi, child, loli, blurry, (open eyes:1.4), eyeball, iris, pupils, green eyes, aqua eyes, sclera, ^_^, '
       'cherries, red hair, dark pink hair, (hair over eyes:1.3), (hair between eyes:1.2), bangs covering eyes')


def wf(pos, seed, den):
    return {
        '1': {'class_type': 'CheckpointLoaderSimple', 'inputs': {'ckpt_name': 'chosen-mix_XLV4.1.safetensors'}},
        '1b': {'class_type': 'CLIPSetLastLayer', 'inputs': {'clip': ['1', 1], 'stop_at_clip_layer': -2}},
        '2': {'class_type': 'CLIPTextEncode', 'inputs': {'text': pos, 'clip': ['1b', 0]}},
        '3': {'class_type': 'CLIPTextEncode', 'inputs': {'text': NEG, 'clip': ['1b', 0]}},
        '4': {'class_type': 'LoadImage', 'inputs': {'image': 'closed_in.png'}},
        '5': {'class_type': 'LoadImage', 'inputs': {'image': 'closed_mask.png'}},
        '6': {'class_type': 'ImageToMask', 'inputs': {'image': ['5', 0], 'channel': 'red'}},
        '7': {'class_type': 'VAEEncode', 'inputs': {'pixels': ['4', 0], 'vae': ['1', 2]}},
        '8': {'class_type': 'SetLatentNoiseMask', 'inputs': {'samples': ['7', 0], 'mask': ['6', 0]}},
        '9': {'class_type': 'DifferentialDiffusion', 'inputs': {'model': ['1', 0]}},
        '10': {'class_type': 'KSampler', 'inputs': {'model': ['9', 0], 'positive': ['2', 0], 'negative': ['3', 0],
               'latent_image': ['8', 0], 'seed': seed, 'steps': 32, 'cfg': 5, 'sampler_name': 'dpmpp_2m',
               'scheduler': 'karras', 'denoise': den}},
        '11': {'class_type': 'VAEDecode', 'inputs': {'samples': ['10', 0], 'vae': ['1', 2]}},
        '12': {'class_type': 'SaveImage', 'inputs': {'images': ['11', 0], 'filename_prefix': 'closed'}},
    }


def run(w):
    req = urllib.request.Request(URL + '/prompt', data=json.dumps({'prompt': w}).encode(), headers={'Content-Type': 'application/json'})
    pid = json.load(urllib.request.urlopen(req))['prompt_id']
    while True:
        h = json.load(urllib.request.urlopen(f'{URL}/history/{pid}'))
        if pid in h:
            st = h[pid].get('status', {})
            if st.get('status_str') == 'error': raise RuntimeError(json.dumps(st)[:800])
            ims = [i for n in h[pid]['outputs'].values() for i in n.get('images', [])]
            if ims: break
        time.sleep(1)
    i = ims[0]
    q = urllib.parse.urlencode({'filename': i['filename'], 'subfolder': i['subfolder'], 'type': i['type']})
    return Image.open(io.BytesIO(urllib.request.urlopen(f'{URL}/view?{q}').read())).convert('RGB')


def diffuse(img, hole, iters=300, known=None):
    known = ~hole if known is None else known & ~hole
    f = img.copy(); w = known.astype(float); f[hole] = 0
    for _ in range(iters):
        pad = np.pad(f * w[..., None], ((1, 1), (1, 1), (0, 0)), mode='edge'); pw = np.pad(w, 1, mode='edge')
        s = pad[:-2, 1:-1] + pad[2:, 1:-1] + pad[1:-1, :-2] + pad[1:-1, 2:]
        sw = pw[:-2, 1:-1] + pw[2:, 1:-1] + pw[1:-1, :-2] + pw[1:-1, 2:]
        upd = hole & (sw > 0) & (w == 0)
        if not upd.any(): break
        f[upd] = s[upd] / sw[upd, None]; w = np.where(upd, 1.0, w)
    out = img.copy(); out[hole] = f[hole]; return out


def skin(x):
    r, g, b = x[..., 0], x[..., 1], x[..., 2]
    return (r > 215) & (g > 172) & (b > 150) & (r - b > 15) & (r - b < 90)


body = Image.open(f'{LAV}/corpi/divisa.png').convert('RGB').convert('RGBA')
os.makedirs(f'{LAV}/closed', exist_ok=True)
for name in bel.EXPRESSIONS:
    if ONLY and name not in ONLY: continue
    face = bel.load(f'face-{name}.webp')
    _, eyes = bel.eye_layers(face, name in bel.GLASSES)
    for i in bel.CLOSED.get(name, ()): eyes[i] = None
    if all(e is None for e in eyes): continue
    t = time.time()
    comp = body.copy(); comp.alpha_composite(Image.open(f'{LAV}/hana/face-{name}.webp').convert('RGBA'), (FX, FY))
    full = np.asarray(comp.convert('RGB')).astype(float)
    crop = full[CROP[1]:CROP[3], CROP[0]:CROP[2]].copy()
    m = np.zeros((CH, CW), bool)
    for e in eyes:
        if e is None: continue
        em = np.zeros((CH, CW), bool); em[OY:OY + face.shape[0], OX:OX + face.shape[1]] = e['O'] | e['L']
        m |= em
    hole = bel.dilate(m, 2)
    # riempimento solo con la pelle (con i capelli il modello ridisegnava ciocche al posto della palpebra)
    pre = diffuse(crop, hole, known=skin(crop))
    # traccia della palpebra chiusa: riga scura curva poco sopra il bordo basso dell'apertura
    for e in eyes:
        if e is None: continue
        O = np.zeros((CH, CW), bool); O[OY:OY + face.shape[0], OX:OX + face.shape[1]] = e['O']
        Lm = np.zeros((CH, CW), bool); Lm[OY:OY + face.shape[0], OX:OX + face.shape[1]] = e['L']
        ink = crop[Lm].mean(0) if Lm.sum() > 20 else np.array([90., 50., 50.])
        cols = np.nonzero(O.any(0))[0]
        top = np.array([np.nonzero(O[:, x])[0].min() for x in cols], float)
        bot = np.array([np.nonzero(O[:, x])[0].max() for x in cols], float)
        line = bel.smooth1d(bot - 0.22 * (bot - top), 3)
        for x, y in zip(cols, line):
            y0 = int(round(y))
            pre[max(0, y0 - 1):y0 + 1, x] = ink
    Image.fromarray(pre.round().astype(np.uint8)).resize((RW, RH), Image.LANCZOS).save(f'{INPUT}/closed_in.png')
    zone = bel.dilate(m, 7)
    mk = Image.fromarray((zone * 255).astype(np.uint8)).resize((RW, RH), Image.BILINEAR).filter(ImageFilter.GaussianBlur(5))
    mk.save(f'{INPUT}/closed_mask.png')
    out = np.asarray(run(wf(f'{STYLE}, {CHAR}, {MOOD[name]}', SEED, DEN)).resize((CW, CH), Image.LANCZOS)).astype(float)
    # pelle: stessa media della pelle attorno all'occhio originale
    ring = bel.dilate(m, 16) & ~zone
    rs, os_ = ring & skin(crop), zone & skin(out)
    if rs.sum() > 80 and os_.sum() > 80:
        out = np.where(os_[..., None], np.clip(out + (crop[rs].mean(0) - out[os_].mean(0)), 0, 255), out)
    wgt = np.asarray(Image.fromarray((zone * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.5))).astype(float) / 255
    wgt = np.maximum(wgt, bel.dilate(m, 4).astype(float))[..., None]
    res = out * wgt + crop * (1 - wgt)
    art = res[OY:OY + face.shape[0], OX:OX + face.shape[1]]
    Image.fromarray(art.round().astype(np.uint8)).save(f'{LAV}/closed/face-{name}.png')
    print(f'{name:10} occhi {"".join("A" if e else "-" for e in eyes)}  {time.time() - t:.1f} s', flush=True)
