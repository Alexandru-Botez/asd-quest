import numpy as np
from collections import deque
def fori(A, soglia=0.9, maxpx=90, minalfa=0.0):
    """Isole trasparenti piccole e chiuse (non collegate allo sfondo): maschera e lista."""
    low = A < soglia; h, w = A.shape; seen = np.zeros_like(low); out = np.zeros_like(low); L = []
    for y, x in zip(*np.nonzero(low)):
        if seen[y, x]: continue
        q = deque([(y, x)]); seen[y, x] = True; P = []
        while q:
            a, b = q.popleft(); P.append((a, b))
            for n in (-1, 0, 1):
                for m in (-1, 0, 1):
                    c, d = a + n, b + m
                    if 0 <= c < h and 0 <= d < w and low[c, d] and not seen[c, d]: seen[c, d] = True; q.append((c, d))
        if len(P) <= maxpx:
            P = np.array(P); 
            if A[P[:, 0], P[:, 1]].min() >= minalfa and P[:, 0].min() > 0 and P[:, 1].min() > 0 and P[:, 0].max() < h - 1 and P[:, 1].max() < w - 1 and A[max(0,P[:,0].min()-2):P[:,0].max()+3, max(0,P[:,1].min()-2):P[:,1].max()+3].mean() > 0.5:
                out[P[:, 0], P[:, 1]] = True; L.append((int(P[:, 1].mean()), int(P[:, 0].mean()), len(P), round(float(A[P[:, 0], P[:, 1]].min()), 2)))
    return out, L
