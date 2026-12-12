"""Ricava i livelli degli occhi di Hana dalle immagini del viso già nel gioco.

Uso (serve Pillow e NumPy, solo per chi prepara gli asset, non per giocare):
    python tools/build_eye_layers.py            # rigenera assets/hana/eyes-<espressione>.webp
    python tools/build_eye_layers.py --prova DIR  # salva anche gli atlanti in PNG in DIR, per guardarli
    python tools/build_eye_layers.py --chiusi DIR # occhi chiusi disegnati per ogni espressione:
                                                  # DIR/face-<espressione>.png, 236x202 come il viso

Non servono i disegni originali: legge assets/hana/face-<espressione>.webp ed
eyes-closed.webp (gli occhi chiusi disegnati per l'espressione normale).
Per ogni espressione con almeno un occhio aperto scrive un atlante di 4 strisce
(ognuna grande come EYES_BOX, 224x80, separate da PAD pixel trasparenti):
    0  bianco dell'occhio, con l'iride tolta e il bianco ricostruito sotto
    1  iride da sola (pupilla e riflessi compresi), completata dove era coperta
    2  occhio chiuso: pelle della stessa espressione (rossore compreso) e linea delle ciglia
    3  dati, opachi: R = apertura dell'occhio (dove l'iride può vedersi; ciglia,
       capelli e occhiali restano sopra), G = quando si chiude ogni pixel nel
       battito (0 in alto, 1 in basso), B = dove disegnare il bordo della palpebra
Lo shader di js/hana.js (LiveMesh) sposta la striscia 1 dentro l'apertura per far
seguire il cursore alle pupille e usa 2 e 3 per il battito di palpebre.
"""
import os
import sys
from collections import deque

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HANA = os.path.join(ROOT, 'assets', 'hana')
FACE_BOX = (392, 238, 628, 440)
EYES_BOX = (398, 284, 622, 364)
EX, EY = EYES_BOX[0] - FACE_BOX[0], EYES_BOX[1] - FACE_BOX[1]   # 6, 46: striscia dentro il viso
TW, TH = EYES_BOX[2] - EYES_BOX[0], EYES_BOX[3] - EYES_BOX[1]    # 224 x 80
PAD = 8
GLASSES = ('focus',)       # espressioni con gli occhiali: la montatura resta sempre davanti
CLOSED = {'calm': (0, 1), 'happy': (0, 1), 'wink': (0,)}
EXPRESSIONS = ['normal', 'calm', 'happy', 'proud', 'love', 'shy', 'heated', 'sleepy',
               'pout', 'worried', 'teary', 'surprised', 'focus', 'wink']
# Zone di ricerca degli occhi nel viso (centro e semiassi in pixel del ritaglio 236x202)
EYE_ZONES = [((63.0, 99.0), (40.0, 27.0)), ((175.0, 88.0), (43.0, 28.0))]

N8 = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
N4 = [(-1, 0), (1, 0), (0, -1), (0, 1)]


# ---------------------------------------------------------------- strumenti
def shift(a, dy, dx, fill=0):
    """a spostato di (dy, dx) senza avvolgere i bordi."""
    out = np.full_like(a, fill)
    h, w = a.shape[:2]
    ys, yd = (slice(0, h - dy), slice(dy, h)) if dy >= 0 else (slice(-dy, h), slice(0, h + dy))
    xs, xd = (slice(0, w - dx), slice(dx, w)) if dx >= 0 else (slice(-dx, w), slice(0, w + dx))
    out[yd, xd] = a[ys, xs]
    return out


def dilate(m, r=1):
    for _ in range(r):
        n = m.copy()
        for dy, dx in N8:
            n |= shift(m, dy, dx, False)
        m = n
    return m


def erode(m, r=1):
    return ~dilate(~m, r)


def components(m):
    """Componenti connesse (8-vicini) di una maschera: lista di array di indici (y, x)."""
    seen = np.zeros_like(m, bool)
    h, w = m.shape
    out = []
    for y0, x0 in zip(*np.nonzero(m)):
        if seen[y0, x0]:
            continue
        q = deque([(y0, x0)])
        seen[y0, x0] = True
        pts = []
        while q:
            y, x = q.popleft()
            pts.append((y, x))
            for dy, dx in N8:
                yy, xx = y + dy, x + dx
                if 0 <= yy < h and 0 <= xx < w and m[yy, xx] and not seen[yy, xx]:
                    seen[yy, xx] = True
                    q.append((yy, xx))
        out.append(np.array(pts))
    return out


def keep(m, pred):
    out = np.zeros_like(m, bool)
    for c in components(m):
        if pred(c):
            out[c[:, 0], c[:, 1]] = True
    return out


def fill(img, known, todo, smooth=60):
    """Riempie i pixel `todo` a partire da quelli `known`: prima a cipolla (media dei vicini
    già noti, anello dopo anello), poi qualche passo di diffusione per ammorbidire."""
    img = img.copy()
    k = known.copy()
    left = todo & ~k
    while left.any():
        acc = np.zeros_like(img)
        cnt = np.zeros(img.shape[:2])
        for dy, dx in N8:
            kk = shift(k, dy, dx, False)
            acc += shift(img, dy, dx) * kk[..., None]
            cnt += kk
        ring = left & (cnt > 0)
        if not ring.any():
            break
        img[ring] = acc[ring] / cnt[ring][:, None]
        k |= ring
        left &= ~ring
    free = todo & ~known
    for _ in range(smooth):
        avg = sum(shift(img, dy, dx) for dy, dx in N4) / 4.0
        img[free] = avg[free]
    return img


def ellipse(shape, c, r):
    yy, xx = np.mgrid[0:shape[0], 0:shape[1]]
    return ((xx + 0.5 - c[0]) / r[0]) ** 2 + ((yy + 0.5 - c[1]) / r[1]) ** 2 <= 1.0


def load(name):
    return np.asarray(Image.open(os.path.join(HANA, name)).convert('RGBA')).astype(float) / 255.0


# ---------------------------------------------------------------- classificazione dei pixel
def classes(rgb, glasses=False):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx = rgb.max(-1)
    mn = rgb.min(-1)
    sat = (mx - mn) / np.maximum(mx, 1e-6)
    # restano sempre davanti: rosa dei capelli (b > g) e montatura scura degli occhiali (malva)
    hair = (b > g + 0.03) & (r - g > 0.10) & (mx > 0.45)
    if glasses:
        hair |= (b >= g - 0.015) & (r - g > 0.12) & (mx > 0.2)
    green = (g > r + 0.04) & (mx > 0.12)                                  # iride verde-acqua
    return {
        'hair': hair,
        'light_hair': (b > g + 0.03) & (r - g > 0.10) & (mx > 0.72),      # rosa chiaro, senza ombre né montatura
        'skin': (r > g + 0.02) & (g >= b - 0.03) & (mx > 0.62) & (r - b > 0.06),
        'clean_skin': (r > g + 0.04) & (g >= b - 0.02) & (mx > 0.86) & (g > 0.60) & (r - b > 0.12),
        'white': (mn > 0.55) & (r - b < 0.07) & (sat < 0.30),             # bianco o grigio-azzurro
        'green': green,
        'pupil': (mx < 0.42) & (g >= r - 0.03),                           # pupilla scura verdastra
        'lash': (mx < 0.36) & (r > g + 0.01),                             # ciglia piene
        'dark': (mx < 0.50) & (r > g),                                    # ciglia e loro bordo scuro
        'ink': ~hair & ~green & ((mx < 0.84) | (g < 0.58)),               # ciglia, linee e loro sfumature
    }


def closing(m, r):
    return erode(dilate(m, r), r)


def eye_layers(face, glasses=False):
    """Analizza un viso (H x W x 3|4, 0..1): per ogni occhio aperto le maschere dei livelli."""
    rgb = face[..., :3]
    h, w = rgb.shape[:2]
    C = classes(rgb, glasses)
    eyes = []
    for c, r in EYE_ZONES:
        zone = ellipse((h, w), c, r)
        green = zone & (C['green'] | (C['pupil'] & dilate(C['green'], 2)))
        G = keep(green, lambda p: len(p) >= 25)
        if G.sum() < 25:
            eyes.append(None)            # occhio chiuso nel disegno: niente livelli
            continue
        ys, xs = np.nonzero(G)
        x0, x1 = np.percentile(xs, 1), np.percentile(xs, 99)
        y0, y1 = np.percentile(ys, 1), np.percentile(ys, 99)
        icx, irx = (x0 + x1) / 2 + 0.5, (x1 - x0) / 2 + 1.5
        icy = (y0 + y1) / 2 + 0.5
        iry = max((y1 - y0) / 2 + 1.5, irx * 1.15)
        E = ellipse((h, w), (icx, icy), (irx, iry))
        inner = ellipse((h, w), (icx, icy), (irx * 0.8, iry * 0.84))
        core = ((inner & ~C['hair'] & ~C['lash'] & ~C['skin']) | (E & (C['green'] | C['pupil']))) & zone
        core = keep(core, lambda p: len(p) >= 12)
        wide = ellipse((h, w), c, (r[0] * 1.15, r[1] * 1.6))       # ciglia e occhi grandi escono dalla zona
        W = wide & C['white'] & ~core
        W = keep(W, lambda p: (dilate(core, 2)[p[:, 0], p[:, 1]]).any() or (len(p) >= 40 and zone[p[:, 0], p[:, 1]].mean() > 0.5))
        # apertura: bianco + iride + le sfumature fra i due (il bordo scuro dell'iride compreso)
        O = closing(W | core, 2) & wide & ~C['hair'] & ~C['lash']
        O = keep(O, lambda p: len(p) >= 15)
        Wc = W & O
        I = O & ~Wc & dilate(E, 2)
        # ciglia scure e il loro alone attaccati all'apertura: li copre la palpebra chiusa
        # (le ombre dei capelli lì vicino restano)
        near = dilate(O, 2)
        dark = C['dark'] & ~C['hair']
        L = keep(wide & (dark | (C['ink'] & dilate(dark, 2))) & ~O & ~C['hair'], lambda p: near[p[:, 0], p[:, 1]].any())
        eyes.append({'I': I, 'W': Wc, 'O': O, 'E': E, 'L': L})
    return C, eyes


# ---------------------------------------------------------------- strisce
def sclera_tile(rgb, eye):
    """Bianco dell'occhio dove c'era l'iride: colore della riga di bianco più vicina, poi ammorbidito."""
    out = rgb.copy()
    I, W = eye['I'], eye['W']
    known = erode(W, 1) if erode(W, 1).sum() >= 10 else W
    todo = (I | (eye['E'] & dilate(eye['O'], 3) & ~eye['O'])) & ~W   # il bianco visibile resta com'è
    rows = np.nonzero(known.any(1))[0]
    if rows.size == 0:
        # nessun bianco visibile (occhio socchiuso): bianco leggermente azzurrato come ripiego
        out[todo] = (0.93, 0.93, 0.96)
        return out
    for y in np.nonzero(todo.any(1))[0]:
        ry = rows[np.argmin(np.abs(rows - y))]
        xs = np.nonzero(known[ry])[0]
        out[y, todo[y]] = np.median(rgb[ry, xs], axis=0)
    return fill(out, known, todo, smooth=40)


def iris_tile(rgb, eye):
    """Iride completa: i pezzi coperti da ciglia, capelli o palpebre si riempiono dal bordo visibile."""
    I, E, W = eye['I'], eye['E'], eye['W']
    alpha = I | (E & ~W)
    col = fill(rgb, I, alpha & ~I, smooth=12)
    return col, alpha


def lid_transfer(closed_art):
    """Dalla tavola degli occhi chiusi ricava le ciglia come ombra moltiplicativa sulla pelle."""
    C = classes(closed_art)
    known = C['clean_skin']
    ink = ~known & ~C['hair']
    base = fill(closed_art, known, ink, smooth=80)
    k = np.clip(closed_art / np.maximum(base, 1e-3), 0.0, 1.1)
    mask = keep((k.mean(-1) < 0.93) & ink, lambda p: len(p) >= 6)
    k[~mask] = 1.0
    return k, mask


def closed_tile(rgb, C, eyes, k, kmask, ref_eyes, art=None, own=False, glasses=False):
    """Occhio chiuso con la pelle di questa espressione e le ciglia della tavola, allineate occhio per occhio."""
    h, w = rgb.shape[:2]
    out = rgb.copy()
    cover = np.zeros((h, w), bool)
    for eye, ref in zip(eyes, ref_eyes):
        if eye is None:
            continue
        # apertura, ciglia e i puntini di bianco rimasti fra le ciocche
        stray = C['white'] & dilate(eye['O'] | eye['L'], 3)
        R = dilate(eye['O'] | eye['L'] | stray, 1) & ~C['hair']
        dx = dy = 0
        if ref is not None:
            # allineamento: centro e fondo dell'apertura rispetto all'espressione normale
            ys, xs = np.nonzero(eye['O'])
            rys, rxs = np.nonzero(ref['O'])
            dx = int(np.clip(round(xs.mean() - rxs.mean()), -4, 4))
            dy = int(np.clip(round(np.percentile(ys, 92) - np.percentile(rys, 92)), -6, 6))
        zone_k = shift(kmask, dy, dx, False) & dilate(R, 8) & ~C['hair']
        region = R | zone_k
        if own:
            # disegno completo fatto su questo viso: si usa tutta la zona ridisegnata, ciocche comprese
            changed = keep(np.abs(art - rgb).max(-1) > 0.035, lambda p: len(p) >= 12)
            region = (dilate(changed, 1) & dilate(eye['O'] | eye['L'], 14)) | R
            if glasses:
                # la montatura è quella del viso: via le sue linee e i pezzi viola ridisegnati
                rim = (rgb.max(-1) < 0.62) & ~dilate(eye['O'] | eye['L'], 1)
                violet = (art[..., 2] > art[..., 0] + 0.02) & (art[..., 2] > art[..., 1] + 0.06)
                region &= ~dilate(keep(rim, lambda p: len(p) >= 20) | violet, 1)
        if art is not None:
            out[region] = art[region]
        else:
            # pelle pulita; ai lati dell'occhio anche i capelli (le punte delle ciglia finiscono fra le ciocche)
            xs_o = np.nonzero(eye['O'].any(0))[0]
            beside = np.zeros((h, w), bool)
            beside[:, :max(0, xs_o.min() - 2)] = True
            beside[:, xs_o.max() + 3:] = True
            known = (C['clean_skin'] & ~dilate(region, 1)) | (C['light_hair'] & ~dilate(eye['O'], 5) & beside)
            box = dilate(region, 14)
            base = fill(rgb, known & box, box & ~known, smooth=90)
            kk = shift(k, dy, dx, 1.0)
            out[region] = np.clip(base[region] * kk[region], 0, 1)
        cover |= region
    return out, cover


def smooth1d(v, r=3):
    pad = np.pad(v, r, mode='edge')
    return np.convolve(pad, np.ones(2 * r + 1) / (2 * r + 1), mode='valid')


def blink_map(eyes, cover):
    """Soglia di chiusura per pixel: la palpebra scende seguendo il bordo alto e basso dell'apertura."""
    h, w = cover.shape
    T = np.ones((h, w))
    band = np.zeros((h, w), bool)
    yy = np.arange(h)[:, None]
    for eye in eyes:
        if eye is None:
            continue
        O = eye['O']
        cols = np.nonzero(O.any(0))[0]
        top = np.array([np.nonzero(O[:, x])[0].min() for x in cols], float)
        bot = np.array([np.nonzero(O[:, x])[0].max() for x in cols], float)
        xa, xb = max(0, cols.min() - 14), min(w - 1, cols.max() + 14)
        xs = np.arange(xa, xb + 1)
        topx = smooth1d(np.interp(xs, cols, top), 2) - 0.5
        botx = smooth1d(np.interp(xs, cols, bot), 2) + 0.5
        t = (yy - topx[None, :]) / np.maximum(3.0, botx - topx)[None, :]
        sub = cover[:, xa:xb + 1]
        T[:, xa:xb + 1] = np.where(sub, np.clip(t, 0, 1), T[:, xa:xb + 1])
        band |= dilate(O, 1)
    return T, band


# ---------------------------------------------------------------- atlante
def premul(rgb, a):
    return np.dstack([rgb * a[..., None], a])


def crop(a):
    return a[EY:EY + TH, EX:EX + TW]


def build(name, face, ref_eyes, k, kmask, closed_art, own=False):
    rgb = face[..., :3]
    C, eyes = eye_layers(face, name in GLASSES)
    # occhi chiusi per disegno (come eyeL/eyeR di MESH_MOOD in js/hana.js): non fidarsi del riconoscimento
    for i in CLOSED.get(name, ()):
        eyes[i] = None
    if all(e is None for e in eyes):
        return None, eyes
    h, w = rgb.shape[:2]
    sc = rgb.copy()
    sc_a = np.zeros((h, w))
    ir = np.zeros_like(rgb)
    ir_a = np.zeros((h, w))
    O = np.zeros((h, w))
    for eye in eyes:
        if eye is None:
            continue
        s = sclera_tile(rgb, eye)
        reg = dilate(eye['O'], 3)
        sc[reg] = s[reg]
        sc_a[reg] = 1.0
        col, al = iris_tile(rgb, eye)
        ir[al] = col[al]
        ir_a[al] = 1.0
        O[eye['O']] = 1.0
    art = None
    if (own or name == 'normal') and closed_art is not None:
        art = closed_art
    cl, cover = closed_tile(rgb, C, eyes, k, kmask, ref_eyes, art, own, name in GLASSES)
    cov = cover.astype(float)
    # bordo morbido di un pixel per la pelle della palpebra (non per i capelli vicini)
    soft = np.clip((cov * 4 + sum(shift(cov, dy, dx) for dy, dx in N4)) / 8.0, 0, 1) * dilate(cover, 1)
    T, band = blink_map(eyes, cover)
    data = np.dstack([O, T, band.astype(float), np.ones((h, w))])
    tiles = [premul(sc, sc_a), premul(ir, ir_a), premul(cl, soft), data]
    atlas = np.zeros((TH * 4 + PAD * 3, TW, 4))
    for i, t in enumerate(tiles):
        atlas[i * (TH + PAD):i * (TH + PAD) + TH] = crop(t)
    # il file salva colori non premoltiplicati (il browser li premoltiplica al caricamento)
    a = atlas[..., 3:4]
    col = np.where(a > 0, atlas[..., :3] / np.maximum(a, 1e-6), 0)
    rgba = np.dstack([np.clip(col, 0, 1), a])
    return Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), 'RGBA'), eyes


def main(argv):
    proof = argv[argv.index('--prova') + 1] if '--prova' in argv else None
    own_dir = argv[argv.index('--chiusi') + 1] if '--chiusi' in argv else None
    closed = load('eyes-closed.webp')
    normal = load('face-normal.webp')
    # tavola degli occhi chiusi incollata sul viso normale, nelle coordinate del viso
    art = normal[..., :3].copy()
    a = closed[..., 3:4]
    art[EY:EY + TH, EX:EX + TW] = closed[..., :3] * a + art[EY:EY + TH, EX:EX + TW] * (1 - a)
    k, kmask = lid_transfer(art)
    _, ref_eyes = eye_layers(normal)
    made = []
    for name in EXPRESSIONS:
        face = load(f'face-{name}.webp')
        own = os.path.join(own_dir, f'face-{name}.png') if own_dir else None
        if own and os.path.exists(own):
            # occhi chiusi disegnati proprio su questo viso: niente allineamento, ciglia ricavate da lì
            art_e = np.asarray(Image.open(own).convert('RGB')).astype(float) / 255.0
            k_e, kmask_e = lid_transfer(art_e)
            img, eyes = build(name, face, [None, None], k_e, kmask_e, art_e, own=True)
        else:
            img, eyes = build(name, face, ref_eyes, k, kmask, art)
        path = os.path.join(HANA, f'eyes-{name}.webp')
        if img is None:
            if os.path.exists(path):
                os.remove(path)
            continue
        # senza perdita: la striscia dei dati ha tre canali indipendenti, la compressione li rovinerebbe
        img.save(path, 'WEBP', lossless=True, method=6, exact=True)
        made.append((name, ''.join('A' if e else '-' for e in eyes), os.path.getsize(path)))
        if proof:
            os.makedirs(proof, exist_ok=True)
            img.save(os.path.join(proof, f'eyes-{name}.png'))
    for name, open_, size in made:
        print(f'eyes-{name}.webp  occhi aperti {open_}  {size / 1024:.1f} KB')


if __name__ == '__main__':
    main(sys.argv[1:])
