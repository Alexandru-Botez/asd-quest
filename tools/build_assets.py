"""Converte le immagini generate di Hana e degli scenari negli asset leggeri del gioco.

Uso (serve Pillow e NumPy, solo per chi prepara gli asset, non per giocare):
    python tools/build_assets.py "C:/Users/<utente>/Desktop/hana"

Le immagini di Hana devono avere tutte la stessa inquadratura della base
(Hana-tre-quarti.png): le espressioni cambiano solo il viso, i vestiti solo il corpo.
Lo script produce:
    assets/hana/body-<vestito>.webp   figura intera per ogni vestito
    assets/hana/face-<espressione>.webp  ritaglio del viso, bordi sfumati
    assets/hana/eyes-closed.webp, assets/hana/mouth-talk.webp  per palpebre e bocca
    assets/hana/eyes-<espressione>.webp  occhi a livelli (vedi tools/build_eye_layers.py)
    assets/scene/<scenario>.webp
e stampa le espressioni su cui si possono usare palpebre e bocca animate.
"""
import os
import sys

import numpy as np
from PIL import Image

import build_eye_layers

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'Hana-tre-quarti.png'
BODIES = {
    'divisa': 'Hana-tre-quarti.png', 'felpa': 'Hana-felpa-menta.png', 'cardigan': 'Hana-cardigan-crema.png',
    'winter': 'Hana-inverno.png', 'date': 'Hana-rosa-antico.png', 'kimono': 'Hana-kimono-rosso.png',
    'toga': 'Hana-laurea.png', 'night': 'Hana-raso-vino.png',
}
FACES = {
    'normal': 'Hana-tre-quarti.png', 'happy': 'Hana-felicissima.png', 'proud': 'Hana-complice.png',
    'calm': 'Hana-occhi-chiusi.png', 'surprised': 'Hana-sorpresa.png', 'worried': 'Hana-preoccupata-v2.png',
    'focus': 'Hana-concentrata.png', 'wink': 'Hana-occhiolino.png', 'sleepy': 'Hana-assonnata.png',
    'love': 'Hana-commossa.png', 'pout': 'Hana-imbronciata.png', 'shy': 'Hana-imbarazzata.png',
    'teary': 'Hana-commossa-v2.png', 'heated': 'Hana-sguardo-intenso.png',
}
SCENES = {
    'aula': 'aula-universitaria-al-tramonto.png', 'biblio': 'biblioteca-universitaria-al-crepuscolo.png',
    'camera': 'camera-studentessa-di-notte.png', 'tempio': 'santuario-shintoista-capodanno.png',
    'sakura': 'parco-primaverile-ciliegio.png', 'bar': 'bar-giapponese-matcha.png',
    'fuochi': 'santuario-shintoista-capodanno-fuochi.png', 'inverno': 'parco-cittadino-inverno-tramonto.png',
}
# Riquadri (x0, y0, x1, y1) nelle coordinate 1024x1536 delle immagini di Hana.
FACE_BOX = (392, 238, 628, 440)
EYES_BOX = (398, 284, 622, 364)
MOUTH_BOX = (486, 384, 556, 424)
FEATHER = 8


def load(src, name):
    return Image.open(os.path.join(src, name)).convert('RGBA')


def patch(img, box):
    """Ritaglia il riquadro e sfuma i bordi: sotto c'è lo stesso disegno, quindi la cucitura sparisce."""
    crop = np.array(img.crop(box)).astype(float)
    h, w = crop.shape[:2]
    ramp = lambda n: np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / FEATHER, 0, 1)
    mask = np.outer(ramp(h), ramp(w))
    crop[:, :, 3] *= mask
    return Image.fromarray(crop.round().astype(np.uint8), 'RGBA')


def same(a, b, box, tol=40, max_px=25):
    x0, y0, x1, y1 = box
    d = np.abs(a[y0:y1, x0:x1].astype(int) - b[y0:y1, x0:x1].astype(int)).max(axis=2) > tol
    return int(d.sum()) <= max_px


def main(src):
    hana = os.path.join(ROOT, 'assets', 'hana')
    scene = os.path.join(ROOT, 'assets', 'scene')
    os.makedirs(hana, exist_ok=True)
    os.makedirs(scene, exist_ok=True)
    base = np.array(load(src, BASE))

    for key, name in BODIES.items():
        load(src, name).save(os.path.join(hana, f'body-{key}.webp'), 'WEBP', quality=88, method=6)
    blink, talk = [], []
    for key, name in FACES.items():
        img = load(src, name)
        patch(img, FACE_BOX).save(os.path.join(hana, f'face-{key}.webp'), 'WEBP', quality=92, method=6)
        arr = np.array(img)
        if same(arr, base, EYES_BOX):
            blink.append(key)
        if same(arr, base, MOUTH_BOX):
            talk.append(key)
    patch(load(src, 'Hana-battito-palpebre.png'), EYES_BOX).save(os.path.join(hana, 'eyes-closed.webp'), 'WEBP', quality=92, method=6)
    patch(load(src, 'Hana-bocca-socchiusa-v2.png'), MOUTH_BOX).save(os.path.join(hana, 'mouth-talk.webp'), 'WEBP', quality=92, method=6)

    for key, name in SCENES.items():
        img = Image.open(os.path.join(src, name)).convert('RGB')
        img.resize((1600, 900), Image.LANCZOS).save(os.path.join(scene, f'{key}.webp'), 'WEBP', quality=84, method=6)

    # occhi a livelli ricavati dai visi appena scritti (sguardo che segue il cursore e battito per ogni espressione)
    build_eye_layers.main([])

    total = sum(os.path.getsize(os.path.join(d, f)) for d in (hana, scene) for f in os.listdir(d))
    print('palpebre animate:', blink)
    print('bocca animata:', talk)
    print(f'totale asset: {total / 1024:.0f} KB')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
