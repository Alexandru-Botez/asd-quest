"""Prova braccio: ricostruisce con ComfyUI la parte di busto/capelli/sfondo nascosta dal braccio.
uso: python arm_inpaint.py SCRATCH"""
import sys, json, time, os, urllib.request, urllib.parse, numpy as np
from PIL import Image, ImageFilter

SP = sys.argv[1]
URL = 'http://127.0.0.1:8188'
INPUT = 'C:/AI/ComfyUI_windows_portable/ComfyUI/input'
CX0, CY0, CX1, CY1 = 432, 470, 944, 1366      # ritaglio 512x896 attorno al braccio
S = 1.5                                         # lavora a 768x1344

sys.path.insert(0, SP)
from arm_mask import dilate                      # noqa: E402  (riusa la dilatazione)

m = np.load(SP + '/arm_masks.npz'); X0, Y0, X1, Y1 = m['box']
full = Image.open('assets/hana/body-divisa.webp').convert('RGBA')
bg = Image.new('RGBA', full.size, (255, 255, 255, 255)); bg.alpha_composite(full)
rgb = np.asarray(bg.convert('RGB')).astype(float)
arm = np.zeros(rgb.shape[:2], bool); arm[Y0:Y1, X0:X1] = m['arm']
hole = dilate(arm, 6)

# riempimento iniziale: diffusione dei colori dai bordi verso l'interno
crop = rgb[CY0:CY1, CX0:CX1].copy(); hm = hole[CY0:CY1, CX0:CX1]
known = ~hm; f = crop.copy(); f[hm] = 0; w = known.astype(float)
for it in range(400):
    pad = np.pad(f * w[..., None], ((1, 1), (1, 1), (0, 0)), mode='edge'); pw = np.pad(w, 1, mode='edge')
    s = pad[:-2, 1:-1] + pad[2:, 1:-1] + pad[1:-1, :-2] + pad[1:-1, 2:]
    sw = pw[:-2, 1:-1] + pw[2:, 1:-1] + pw[1:-1, :-2] + pw[1:-1, 2:]
    upd = hm & (sw > 0)
    f[upd] = s[upd] / sw[upd, None]; w = np.where(upd, 1.0, w)
crop[hm] = f[hm]
W, H = int(512 * S), int(896 * S)
Image.fromarray(crop.astype(np.uint8)).resize((W, H), Image.LANCZOS).save(INPUT + '/arm_prefill.png')
mimg = Image.fromarray((hm * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR).filter(ImageFilter.GaussianBlur(3))
mimg.save(INPUT + '/arm_mask.png')

POS = ('masterpiece, best quality, amazing quality, very aesthetic, absurdres, anime illustration, '
       '1girl, (side of waist:1.2), (side of purple ribbed sweater vest:1.2), side of purple pleated skirt, '
       'long straight pastel pink hair strands hanging behind, light pink hair, same hair color, '
       '(white background:1.2), clean lineart, soft shading, flat lighting')
NEG = ('dark hair, red hair, magenta hair, shadow, (arm:1.4), (hand:1.4), (sleeve:1.4), fingers, white sleeve, extra arms, worst quality, low quality, lowres, '
       'jpeg artifacts, watermark, text, blurry, bad anatomy')


def wf(seed, denoise, ckpt):
    return {
        '1': {'class_type': 'CheckpointLoaderSimple', 'inputs': {'ckpt_name': ckpt}},
        '2': {'class_type': 'CLIPTextEncode', 'inputs': {'text': POS, 'clip': ['1', 1]}},
        '3': {'class_type': 'CLIPTextEncode', 'inputs': {'text': NEG, 'clip': ['1', 1]}},
        '4': {'class_type': 'LoadImage', 'inputs': {'image': 'arm_prefill.png'}},
        '5': {'class_type': 'LoadImage', 'inputs': {'image': 'arm_mask.png'}},
        '6': {'class_type': 'ImageToMask', 'inputs': {'image': ['5', 0], 'channel': 'red'}},
        '7': {'class_type': 'VAEEncode', 'inputs': {'pixels': ['4', 0], 'vae': ['1', 2]}},
        '8': {'class_type': 'SetLatentNoiseMask', 'inputs': {'samples': ['7', 0], 'mask': ['6', 0]}},
        '9': {'class_type': 'DifferentialDiffusion', 'inputs': {'model': ['1', 0]}},
        '10': {'class_type': 'KSampler', 'inputs': {'model': ['9', 0], 'positive': ['2', 0], 'negative': ['3', 0],
               'latent_image': ['8', 0], 'seed': seed, 'steps': 30, 'cfg': 5, 'sampler_name': 'dpmpp_2m',
               'scheduler': 'karras', 'denoise': denoise}},
        '11': {'class_type': 'VAEDecode', 'inputs': {'samples': ['10', 0], 'vae': ['1', 2]}},
        '12': {'class_type': 'SaveImage', 'inputs': {'images': ['11', 0], 'filename_prefix': 'arm_inp'}},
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
    import io
    return Image.open(io.BytesIO(urllib.request.urlopen(f'{URL}/view?{q}').read())).convert('RGB')


os.makedirs(SP + '/arm', exist_ok=True)
feather = np.asarray(Image.fromarray((hole[CY0:CY1, CX0:CX1] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))).astype(float)[..., None] / 255
feather = np.maximum(feather, hm[..., None].astype(float))
JOBS = [(s, 1.0, 'chosen-mix_XLV4.1.safetensors') for s in (11, 12, 13, 14, 15, 16)]
for seed, den, ck in JOBS:
    t = time.time()
    out = np.asarray(run(wf(seed, den, ck)).resize((512, 896), Image.LANCZOS)).astype(float)
    ref = rgb[CY0:CY1, CX0:CX1]; ring = dilate(hm, 40) & ~dilate(hm, 4)
    def pinkm(x): return (x[..., 2] > x[..., 1] + 8) & (x[..., 0] - x[..., 1] > 40)
    rs, os_ = ring & pinkm(ref), hm & pinkm(out)
    if rs.sum() > 500 and os_.sum() > 500:
        mu_r, sd_r = ref[rs].mean(0), ref[rs].std(0) + 1e-3
        mu_o, sd_o = out[os_].mean(0), out[os_].std(0) + 1e-3
        corr = (out - mu_o) / sd_o * sd_r + mu_r
        out = np.where(os_[..., None], np.clip(corr, 0, 255), out)
    base = rgb.copy()
    base[CY0:CY1, CX0:CX1] = out * feather + rgb[CY0:CY1, CX0:CX1] * (1 - feather)
    Image.fromarray(base.astype(np.uint8)).save(f'{SP}/arm/base_{seed}.png')
    print(f'base_{seed} ({ck[:6]}, denoise {den})  {time.time() - t:.1f} s', flush=True)
