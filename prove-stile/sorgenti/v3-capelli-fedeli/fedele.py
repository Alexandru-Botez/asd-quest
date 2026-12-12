"""Corpi nel nuovo stile con CAPELLI FEDELI all'originale.
- partenza: originale con i colori allungati sotto lo sfondo (mai bianco vicino ai bordi)
- mappa di libertà (DifferentialDiffusion): vestiti 1, capelli H, contorno 0.45, fermaglio e scritta 0
- trasparenza: quella originale, perché la sagoma resta quella
uso: python fedele.py [nomi,separati] [H]   -> corpi/<nome>.png RGBA (H = libertà dei capelli, 0.3)"""
import sys, os, io, json, time, urllib.request, urllib.parse, numpy as np
from PIL import Image, ImageFilter
QUI = os.path.dirname(os.path.abspath(__file__)); RADICE = os.path.abspath(f'{QUI}/../../..')   # radice della repo
ORIG = f'{QUI}/originali'                                     # i disegni di partenza: NON assets/hana, che ora ha quelli nuovi
LAVORO = os.environ.get('LAVORO', QUI)                        # dove si scrivono corpi/, hana/, closed/, closed_fin/
VESTITI = ['divisa', 'cardigan', 'felpa', 'winter', 'date', 'kimono', 'toga', 'night']
DEN = float(os.environ.get('DEN', '0.55'))
URL = os.environ.get('COMFY_URL', 'http://127.0.0.1:8188')
INPUT = os.environ.get('COMFY_INPUT', 'C:/AI/ComfyUI_windows_portable/ComfyUI/input')
JOBS = {j['name']: j for j in json.load(open(f'{QUI}/jobs_outfit.json', encoding='utf-8'))}


def filt(m, f): return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).round().astype(np.uint8)).filter(f)).astype(float) / 255
def grow(m, r): return filt(m, ImageFilter.MaxFilter(2 * r + 1)) > .5
def shrink(m, r): return filt(m, ImageFilter.MinFilter(2 * r + 1)) > .5


def hair_of(rgb, solid):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    m = (b > g + 5) & (r - g > 40) & (r > 165) & (b > 95) & solid
    return shrink(grow(m, 4), 4) & solid                      # chiude le linee scure fra le ciocche


def bleed(rgb, solid):
    """Colori allungati oltre la sagoma: per ogni pixel vuoto la media dei colori pieni più vicini."""
    out = rgb.copy(); todo = ~solid
    for s in (1.5, 3, 6, 12, 24, 48):
        w = filt(solid.astype(float), ImageFilter.GaussianBlur(s))
        c = np.stack([filt(rgb[..., i] / 255 * solid, ImageFilter.GaussianBlur(s)) for i in range(3)], -1) * 255
        ok = todo & (w > 0.06); out[ok] = np.clip(c[ok] / w[ok, None], 0, 255); todo &= ~ok
    out[todo] = (236, 222, 228)
    soft = np.stack([np.asarray(Image.fromarray(out[..., i].round().astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))) for i in range(3)], -1)
    return np.where(solid[..., None], rgb, soft)


def run(w):
    req = urllib.request.Request(URL + '/prompt', data=json.dumps({'prompt': w}).encode(), headers={'Content-Type': 'application/json'})
    pid = json.load(urllib.request.urlopen(req))['prompt_id']
    while True:
        h = json.load(urllib.request.urlopen(f'{URL}/history/{pid}'))
        if pid in h:
            if h[pid].get('status', {}).get('status_str') == 'error': raise RuntimeError(json.dumps(h[pid]['status'])[:900])
            ims = [i for n in h[pid]['outputs'].values() for i in n.get('images', [])]
            if ims: break
        time.sleep(1)
    q = urllib.parse.urlencode({k: ims[0][k] for k in ('filename', 'subfolder', 'type')})
    return Image.open(io.BytesIO(urllib.request.urlopen(f'{URL}/view?{q}').read())).convert('RGB')


def wf(j, img, msk):
    pos = j['pos'].replace('(pure white background:1.35), (simple background:1.35), ', '(simple background:1.2), ')
    return {'1': {'class_type': 'CheckpointLoaderSimple', 'inputs': {'ckpt_name': j['ckpt']}},
            '1b': {'class_type': 'CLIPSetLastLayer', 'inputs': {'clip': ['1', 1], 'stop_at_clip_layer': -2}},
            '2': {'class_type': 'CLIPTextEncode', 'inputs': {'text': pos, 'clip': ['1b', 0]}},
            '3': {'class_type': 'CLIPTextEncode', 'inputs': {'text': j['neg'], 'clip': ['1b', 0]}},
            '4': {'class_type': 'LoadImage', 'inputs': {'image': img}}, '5': {'class_type': 'LoadImage', 'inputs': {'image': msk}},
            '6': {'class_type': 'ImageToMask', 'inputs': {'image': ['5', 0], 'channel': 'red'}},
            '7': {'class_type': 'VAEEncode', 'inputs': {'pixels': ['4', 0], 'vae': ['1', 2]}},
            '8': {'class_type': 'SetLatentNoiseMask', 'inputs': {'samples': ['7', 0], 'mask': ['6', 0]}},
            '9': {'class_type': 'DifferentialDiffusion', 'inputs': {'model': ['1', 0]}},
            '10': {'class_type': 'KSampler', 'inputs': {'model': ['9', 0], 'positive': ['2', 0], 'negative': ['3', 0], 'latent_image': ['8', 0],
                   'seed': 136345093, 'steps': 32, 'cfg': 5, 'sampler_name': 'dpmpp_2m', 'scheduler': 'karras', 'denoise': DEN}},
            '11': {'class_type': 'VAEDecode', 'inputs': {'samples': ['10', 0], 'vae': ['1', 2]}},
            '12': {'class_type': 'SaveImage', 'inputs': {'images': ['11', 0], 'filename_prefix': 'fedele'}}}


if __name__ == '__main__':
    NAMES = sys.argv[1].split(',') if len(sys.argv) > 1 else VESTITI; H = float(sys.argv[2]) if len(sys.argv) > 2 else 0.3
    OUT = f'{LAVORO}/corpi'; os.makedirs(OUT, exist_ok=True)
    for n in NAMES:
        t = time.time()
        og = np.asarray(Image.open(f'{ORIG}/body-{n}.webp').convert('RGBA')).astype(float); A = og[..., 3] / 255; solid = A > 0.45          # i pixel di bordo hanno già il loro colore (contorno sottile compreso)
        base = bleed(og[..., :3], solid); hair = hair_of(og[..., :3], solid)
        fr = np.ones(A.shape)
        edge = grow(~solid, 10) & solid; fr[edge] = 0.45
        fr[~solid] = 0.2
        fr[grow(hair, 2)] = np.minimum(fr[grow(hair, 2)], H)
        fr = filt(fr, ImageFilter.GaussianBlur(3))
        yy, xx = np.mgrid[0:1536, 0:1024]
        fl = filt((((xx - 645) / 48) ** 2 + ((yy - 246) / 48) ** 2 < 1).astype(float), ImageFilter.GaussianBlur(4)); fr *= 1 - fl
        if n == 'felpa':
            petto = np.zeros(A.shape); petto[470:1290, :] = 1; fr *= 1 - 0.55 * filt(petto, ImageFilter.GaussianBlur(14))   # niente lettere inventate
            gambe = np.zeros(A.shape); gambe[1260:1536, 400:620] = 1; fr *= 1 - 0.6 * filt(gambe, ImageFilter.GaussianBlur(14))
            tx = np.zeros(A.shape); tx[540:720, 330:660] = 1; og3 = og[..., :3]
            txt = grow((og3.min(-1) > 200) & (og3.max(-1) - og3.min(-1) < 40) & (tx > 0), 5); fr *= 1 - filt(txt.astype(float), ImageFilter.GaussianBlur(3))
        Image.fromarray(base.round().astype(np.uint8)).save(f'{INPUT}/fed_{n}.png')
        Image.fromarray((fr * 255).round().astype(np.uint8)).convert('RGB').save(f'{INPUT}/fed_{n}_m.png')
        out = np.asarray(run(wf(JOBS[n], f'fed_{n}.png', f'fed_{n}_m.png'))).astype(float)
        rgba = np.concatenate([out, og[..., 3:4]], -1).round().astype(np.uint8)
        Image.fromarray(rgba, 'RGBA').save(f'{OUT}/{n}.png'); print(f'{n} H={H} {time.time() - t:.0f} s', flush=True)
