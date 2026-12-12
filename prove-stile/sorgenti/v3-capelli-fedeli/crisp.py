"""Ripassata morbida delle linee: scurisce solo le linee (mai schiarisce). La maschera delle linee è calcolata
su una luminosità leggermente sfocata, così non nascono puntini neri sulle linee sottili."""
import numpy as np
from PIL import Image, ImageFilter


def _blur(a, r):
    if a.ndim == 2:
        im = Image.fromarray(np.clip(a, 0, 255).astype(np.float32), 'F')
        return np.asarray(im.filter(ImageFilter.GaussianBlur(r))).astype(float) if False else _blur(np.repeat(a[..., None], 3, -1), r)[..., 0]
    im = Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(r))).astype(float)


def crisp(a, k=1.0):
    a = a.astype(float)
    lum = a @ np.array([0.299, 0.587, 0.114])
    soft = _blur(lum, 0.8)
    ink = np.clip((_blur(lum, 3.0) - soft - 3) / 45, 0, 1)
    ink = _blur(ink * 255, 0.6) / 255
    return np.clip(a * (1 - 0.5 * k * ink[..., None]), 0, 255)
