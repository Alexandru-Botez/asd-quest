/* ASD Quest — Motore 2.0 di Hana: registro unificato vestiti, maschera capelli, scheletro 24 ossa, gesti e regia.
   Vedi docs/DESIGN-MOTORE.md. Caricato prima di js/hana.js (compatibile file://, zero dipendenze). */
window.AQ = window.AQ || {};
(function () {
  const A = AQ;
  const W = 1024, H = 1536;
  const fullMotion = () => (A.motion ? A.motion() : 'full') === 'full';
  const mkSpring = () => ({ p: 0, v: 0 });
  const stepSpring = (sp, target, k, d, dt, cap) => {
    const a = (target - sp.p) * k - sp.v * d;
    sp.v += a * dt;
    sp.p += sp.v * dt;
    if (cap && Math.abs(sp.p) > cap) { sp.p = Math.sign(sp.p) * cap; sp.v *= 0.35; }
    return sp.p;
  };

  /* Registro unico (Single Source of Truth) per i parametri fisici e scheletrici di ogni vestito.
     jiggle: elasticità tessuto; skirt/rib: movimento gonna e fiocco; elbow/wrist/open/up: limiti manica e braccia. */
  const OUTFIT_SPEC = {
    divisa:   { jiggle: 1.00, skirt: 1.00, rib: 1.00, elbow: 44, wrist: 44, open: 1.0, up: 1.0 },
    felpa:    { jiggle: 0.85, skirt: 0.00, rib: 0.55, elbow: 60, wrist: 56, open: 1.0, up: 1.0 },
    cardigan: { jiggle: 0.95, skirt: 0.75, rib: 1.00, elbow: 48, wrist: 46, open: 0.7, up: 1.0 },
    winter:   { jiggle: 0.78, skirt: 0.60, rib: 0.50, elbow: 60, wrist: 62, open: 0.3, up: 1.0 },
    date:     { jiggle: 1.18, skirt: 1.00, rib: 0.00, elbow: 46, wrist: 44, open: 1.0, up: 1.0 },
    kimono:   { jiggle: 0.68, skirt: 0.30, rib: 0.25, elbow: 66, wrist: 84, open: 0.3, up: 1.0 },
    toga:     { jiggle: 0.65, skirt: 0.30, rib: 0.25, elbow: 70, wrist: 96, open: 0.3, up: 0.0 },
    night:    { jiggle: 1.28, skirt: 0.80, rib: 0.00, elbow: 40, wrist: 40, open: 1.0, up: 1.0 }
  };
  const OUTFIT_IDS = Object.keys(OUTFIT_SPEC);
  const OUTFIT_JIGGLE = Object.fromEntries(OUTFIT_IDS.map(k => [k, OUTFIT_SPEC[k].jiggle]));
  const OUTFIT_RIG = Object.fromEntries(OUTFIT_IDS.map(k => [k, { skirt: OUTFIT_SPEC[k].skirt, rib: OUTFIT_SPEC[k].rib }]));
  const OUTFIT_ARM = Object.fromEntries(OUTFIT_IDS.map(k => [k, { elbow: OUTFIT_SPEC[k].elbow, wrist: OUTFIT_SPEC[k].wrist, open: OUTFIT_SPEC[k].open, up: OUTFIT_SPEC[k].up }]));

  const GRID_C = 96, GRID_R = 144, RIG_S = 4;
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const RIG = {
    isHair(r, g, b, a) {
      if (a < 128) return 0;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (r < mx || b <= g || mx < 140 || r - g < 46) return 0;
      const s = (mx - mn) / mx;
      return s > 0.18 && s < 0.72 ? 1 : 0;
    },
    mask(data, n) {
      const m = new Uint8Array(n);
      for (let i = 0; i < n; i++) m[i] = RIG.isHair(data[i * 4], data[i * 4 + 1], data[i * 4 + 2], data[i * 4 + 3]);
      return m;
    },
    consensus(masks) {
      const n = masks[0].length, need = Math.ceil(masks.length * 0.75), out = new Uint8Array(n);
      for (let i = 0; i < n; i++) { let k = 0; for (const m of masks) k += m[i]; out[i] = k >= need ? 1 : 0; }
      return out;
    },
    /* maschere su una griglia (cols+1)·S × (rows+1)·S: ogni vertice sta al centro del suo blocco S×S */
    weights(own, cons, cols, rows, S) {
      const pw = (cols + 1) * S, w = new Float32Array((cols + 1) * (rows + 1));
      for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
        let k = 0;
        for (let y = r * S; y < r * S + S; y++) for (let x = c * S; x < c * S + S; x++) k += own[y * pw + x] & cons[y * pw + x];
        w[r * (cols + 1) + c] = sstep(0.04, 0.45, k / (S * S));
      }
      return w;
    },
    /* ripiego se le immagini non si possono leggere: le vecchie zone fisse (capelli ai lati + ciuffo) */
    fallback(cols, rows) {
      const w = new Float32Array((cols + 1) * (rows + 1));
      for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
        const u = c / cols, v = r / rows;
        const right = sstep(0.68, 0.77, u) * sstep(0.18, 0.32, v) * (1 - sstep(0.62, 0.75, v));
        const left = (1 - sstep(0.28, 0.36, u)) * sstep(0.14, 0.22, v) * (1 - sstep(0.30, 0.40, v));
        const tuft = (1 - sstep(0.058, 0.08, v)) * sstep(0.33, 0.37, u) * (1 - sstep(0.50, 0.53, u));
        w[r * (cols + 1) + c] = Math.max(right, left, tuft);
      }
      return w;
    }
  };
  /* ---------- Motore 2.0: ossa, gesti e regia (docs/DESIGN-MOTORE.md) ----------
     Le deformazioni fini (respiro, busto, vento, viso) restano nello shader; sul risultato agiscono 24 ossa.
     Nome, padre, perno in pixel del disegno. SX e DX sono quelle di chi guarda. */
  const BONES = [
    ['radice', -1, 490, 1536], ['bacino', 0, 490, 1010], ['vita', 1, 490, 950], ['petto', 2, 500, 760],
    ['collo', 3, 535, 515], ['testa', 4, 530, 450],
    ['spallaSX', 3, 430, 560], ['braccioSX', 6, 356, 570], ['avambSX', 7, 320, 880], ['manoSX', 8, 240, 1155],
    ['spallaDX', 3, 590, 560], ['braccioDX', 10, 668, 570], ['avambDX', 11, 676, 870], ['manoDX', 12, 736, 1155],
    ['gonna', 1, 490, 990],
    ['cioccaSX1', 3, 385, 470], ['cioccaSX2', 15, 310, 690], ['cioccaSX3', 16, 305, 860],
    ['cioccaDX1', 3, 608, 470], ['cioccaDX2', 18, 605, 740],
    ['chioma1', 3, 690, 400], ['chioma2', 20, 750, 680], ['chioma3', 21, 790, 880],
    ['ciuffo', 5, 498, 118]
  ];
  const BN = BONES.length, BI = {};
  BONES.forEach((b, i) => { BI[b[0]] = i; });
  const ARM_SX = [[356, 570], [322, 880], [242, 1155], [225, 1330]], ARM_DX = [[668, 570], [676, 870], [736, 1155], [750, 1330]];
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const SKIN = {
    blur: 5,
    /* quanto un punto appartiene al braccio: distanza dalla linea spalla-gomito-polso-dita, con raggio che segue la manica */
    arm(x, y, P, arm) {
      if (y <= 500) return 0;
      const i = y < P[1][1] ? 0 : y < P[2][1] ? 1 : 2, t = clamp01((y - P[i][1]) / (P[i + 1][1] - P[i][1]));
      const lx = P[i][0] + (P[i + 1][0] - P[i][0]) * t, left = x < 490;
      let q;
      /* fuori dal braccio c'è solo aria: lo segue, così la griglia non si ripiega sul bordo della mano */
      if (left ? x < lx : x > lx) q = 1 - sstep(1345, 1420, y);
      else {
        let d = 1e9;
        for (let k = 0; k < 3; k++) {
          const a = P[k], dx = P[k + 1][0] - a[0], dy = P[k + 1][1] - a[1];
          const h = clamp01(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy));
          d = Math.min(d, Math.hypot(x - a[0] - h * dx, y - a[1] - h * dy));
        }
        const rad = i === 0 ? 46 + (arm.elbow - 46) * t : i === 1 ? arm.elbow + (arm.wrist - arm.elbow) * t : arm.wrist + (36 - arm.wrist) * clamp01((y - P[2][1]) / 60);
        q = 1 - sstep(rad - 4, rad + 20, d);
      }
      /* dentro la gonna e le cosce la mano non comanda */
      const leg = left ? sstep(238, 262, x) : 1 - sstep(706, 730, x);
      return q * sstep(500, 600, y) * (1 - leg * sstep(1190, 1260, y));
    },
    /* pesi di ogni vertice: al massimo 4 ossa, somma 1. hair = pesi dei capelli del vestito (RIG.weights) */
    weights(outfit, hair, cols, rows) {
      const arm = OUTFIT_ARM[outfit] || OUTFIT_ARM.divisa, skirt = (OUTFIT_RIG[outfit] || OUTFIT_RIG.divisa).skirt;
      const row = cols + 1, nv = row * (rows + 1), D = BONES.map(() => new Float32Array(nv)), w = new Float32Array(BN);
      const chain = (ids, at, v, y) => {
        let q = v;
        ids.forEach((id, j) => {
          if (j === ids.length - 1) { w[id] += q; return; }
          const part = q * (1 - sstep(at[j][0], at[j][1], y));
          w[id] += part; q -= part;
        });
      };
      for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
        const x = c / cols * W, y = r / rows * H, k = r * row + c, h = hair ? hair[k] : 0;
        w.fill(0);
        let rem = 1;
        const take = (id, q) => { const v = rem * q; w[id] += v; rem -= v; };
        if (y < 118) take(BI.ciuffo, h * (1 - sstep(84, 118, y)) * sstep(350, 372, x) * (1 - sstep(512, 536, x)));
        /* ciocche e chioma: la radice segue la testa, le punte restano indietro */
        const low = h * sstep(430, 560, y);
        if (low > 0) {
          const v = rem * low;
          if (x < 440) chain([BI.cioccaSX1, BI.cioccaSX2, BI.cioccaSX3], [[620, 760], [800, 920]], v, y);
          else if (x < 628 || (x < 650 && y > 640)) chain([BI.cioccaDX1, BI.cioccaDX2], [[680, 820]], v, y);
          else chain([BI.chioma1, BI.chioma2, BI.chioma3], [[600, 760], [820, 940]], v, y);
          rem -= v;
        }
        const left = x < 490, q = SKIN.arm(x, y, left ? ARM_SX : ARM_DX, arm);
        if (q > 0) {
          const v = rem * q, b0 = left ? BI.spallaSX : BI.spallaDX;
          const sh = 1 - sstep(540, 640, y), el = sstep(830, 920, y), wr = sstep(1125, 1185, y);
          w[b0] += v * sh; w[b0 + 1] += v * (1 - sh) * (1 - el); w[b0 + 2] += v * (1 - sh) * el * (1 - wr); w[b0 + 3] += v * (1 - sh) * el * wr;
          rem -= v;
        }
        take(BI.testa, 1 - sstep(430, 500, y)); take(BI.collo, 1 - sstep(490, 560, y));
        take(BI.petto, 1 - sstep(690, 880, y)); take(BI.vita, 1 - sstep(890, 1030, y));
        take(BI.gonna, skirt * sstep(1030, 1300, y) * (1 - sstep(1335, 1365, y)) * 0.9);
        take(BI.bacino, 1 - sstep(1060, 1520, y)); w[BI.radice] += rem;
        for (let i = 0; i < BN; i++) D[i][k] = w[i];
      }
      /* sfumatura: i pesi di ossa vicine si mescolano su più celle (solo nel rettangolo occupato dall'osso) */
      let tmp = new Float32Array(nv);
      for (let i = 0; i < BN; i++) {
        let d = D[i], r0 = rows, r1 = -1, c0 = cols, c1 = -1;
        for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
          if (d[r * row + c] > 0) { if (r < r0) r0 = r; if (r > r1) r1 = r; if (c < c0) c0 = c; if (c > c1) c1 = c; }
        }
        if (r1 < 0) continue;
        tmp.fill(0);
        for (let n = 0; n < SKIN.blur; n++) {
          r0 = Math.max(0, r0 - 1); r1 = Math.min(rows, r1 + 1); c0 = Math.max(0, c0 - 1); c1 = Math.min(cols, c1 + 1);
          for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
            const k = r * row + c;
            tmp[k] = (d[k] * 2 + d[c ? k - 1 : k] + d[c < cols ? k + 1 : k] + d[r ? k - row : k] + d[r < rows ? k + row : k]) / 6;
          }
          const t = d; d = tmp; tmp = t;
        }
        D[i] = d;
      }
      const idx = new Uint8Array(nv * 4), wei = new Float32Array(nv * 4);
      for (let k = 0; k < nv; k++) {
        const o = k * 4;
        for (let i = 0; i < BN; i++) {
          const v = D[i][k];
          if (v <= wei[o + 3]) continue;
          let j = 3;
          while (j > 0 && v > wei[o + j - 1]) { wei[o + j] = wei[o + j - 1]; idx[o + j] = idx[o + j - 1]; j--; }
          wei[o + j] = v; idx[o + j] = i;
        }
        const sum = wei[o] + wei[o + 1] + wei[o + 2] + wei[o + 3];
        for (let j = 0; j < 4; j++) wei[o + j] = sum > 0 ? wei[o + j] / sum : j ? 0 : 1;
      }
      return { idx, wei };
    }
  };

  /* canali del corpo: ognuno ha la sua molla [rigidezza, smorzamento], così il bacino parte e testa e mani arrivano dopo.
     X, Y e spalle in pixel del disegno (su = positivo), R e braccia in gradi (braccia: verso l'esterno = positivo) */
  const CHANNELS = {
    bacX: [26, 9], bacY: [60, 13], bacR: [26, 9], vitaR: [30, 9.5], petR: [34, 10], petY: [60, 12], petS: [40, 11],
    colR: [44, 11], tesR: [40, 9.5], tesX: [44, 11], tesY: [60, 12], spSX: [85, 13], spDX: [85, 13],
    brSX: [26, 6.5], brDX: [26, 6.5], avSX: [20, 5.2], avDX: [20, 5.2], maSX: [24, 5.2], maDX: [24, 5.2],
    pal: [160, 22], tre: [160, 22]
  };
  /* gesti: [secondi, posa]. Le pose sono a scalino: la fluidità la danno le molle.
     In più: occX sposta lo sguardo, pal abbassa le palpebre, tre è un tremito. flip = può uscire a specchio */
  const GESTURES = {
    sospiro: { k: [[0, {}],
      [0.15, { petY: 9, petS: 1.6, spSX: 11, spDX: 11, tesY: 3, tesR: -1 }],
      [1.15, { petY: 10, petS: 1.8, spSX: 13, spDX: 13, tesY: 4, tesR: -1 }],
      [1.5, { petY: -6, petS: -1, spSX: -8, spDX: -8, tesY: -9, tesR: 2.2, colR: 1.5, brSX: 0.8, brDX: 0.8, pal: 1 }],
      [2.5, { petY: -4, spSX: -5, spDX: -5, tesY: -6, tesR: 1.8 }], [3.3, {}]] },
    peso: { flip: 1, k: [[0, {}],
      [0.1, { bacX: 15, bacR: 1.3, bacY: -3, vitaR: -2.3, petR: -1.2, spSX: 5, spDX: -4, colR: 1.2, tesR: 2.6, brSX: 0.8, brDX: 1.2 }],
      [3.5, { bacX: -12, bacR: -1, vitaR: 1.5, petR: 0.8, tesR: -1.8 }], [6.1, {}]] },
    spallucce: { k: [[0, {}], [0.05, { spSX: -5, spDX: -5 }],
      [0.2, { spSX: 24, spDX: 24, brSX: 1.7, brDX: 1.7, avSX: 1.2, avDX: 1.2, maSX: 5, maDX: 5, tesR: 5, colR: 2, tesY: -5, petY: 3 }], [1.35, {}]] },
    intorno: { flip: 1, k: [[0, {}], [0.05, { occX: -0.7 }],
      [0.2, { occX: -0.75, tesX: -11, tesR: -3, colR: -1.4, petR: -0.8, vitaR: -0.4 }],
      [1.4, { occX: 0.75, tesX: -11, tesR: -3, colR: -1.4, petR: -0.8 }],
      [1.55, { occX: 0.75, tesX: 11, tesR: 3.2, colR: 1.4, petR: 1, vitaR: 0.5, bacX: 5 }], [3.1, {}]] },
    risatina: { k: [[0, {}],
      [0.08, { spSX: 9, spDX: 9, petY: 4, tesR: 3, tesY: 3 }], [0.24, { spSX: -2, spDX: -2, petY: -3, tesR: 4, tesY: -2 }],
      [0.4, { spSX: 10, spDX: 10, petY: 5, tesR: 4.5, tesY: 3 }], [0.56, { spSX: -2, spDX: -2, petY: -3, tesR: 4.5, tesY: -2 }],
      [0.72, { spSX: 9, spDX: 9, petY: 4, tesR: 5, tesY: 2 }], [0.9, { tesR: 4.5, petR: 1, brSX: 1, brDX: 1 }], [1.7, {}]] },
    sobbalzo: { k: [[0, {}],
      [0.02, { petY: 18, spSX: 24, spDX: 24, tesY: 10, tesR: -3, vitaR: -1.2, brSX: 3.2, brDX: 3.2, maSX: 9, maDX: 9, bacY: 5 }],
      [0.3, { petY: 8, spSX: 16, spDX: 16, tesY: 2, tesR: -2.4, brSX: 2.6, brDX: 2.6, maSX: 6, maDX: 6 }],
      [1.2, { spSX: 9, spDX: 9, tesR: -1.5, brSX: 1.4, brDX: 1.4 }], [1.5, {}]] },
    broncio: { k: [[0, {}],
      [0.08, { petR: -2.2, vitaR: -1.4, tesR: -5, tesX: -10, colR: -2, spSX: 10, spDX: 16, bacX: -8, brSX: -0.8, brDX: -0.6 }], [2.8, {}]] },
    dondolo: { flip: 1, k: [[0, {}],
      [0.05, { bacX: 13, bacR: 1.2, vitaR: 1, petR: 1, tesR: 4, brSX: 2.6, brDX: -1 }], [0.6, { bacX: -13, bacR: -1.2, vitaR: -1, petR: -1, tesR: -4, brSX: -1, brDX: 2.6 }],
      [1.2, { bacX: 13, bacR: 1.2, vitaR: 1, petR: 1, tesR: 4, brSX: 2.6, brDX: -1 }], [1.8, { bacX: -13, bacR: -1.2, vitaR: -1, petR: -1, tesR: -4, brSX: -1, brDX: 2.6 }], [2.4, {}]] },
    sonno: { k: [[0, {}],
      [0.4, { tesY: -8, tesR: 4, colR: 2, spSX: -6, spDX: -6, petY: -3, pal: 0.6 }],
      [1, { tesY: -20, tesR: 8, colR: 4, spSX: -11, spDX: -11, petY: -8, petR: 1.2, vitaR: 0.8, pal: 1 }],
      [2, { tesY: 5, tesR: -2, colR: -0.5, spSX: 9, spDX: 9, petY: 5 }], [2.35, {}]] },
    stira: { flip: 1, k: [[0, {}],
      [0.3, { petY: 15, petS: 2.4, spSX: 22, spDX: 18, tesR: 6, tesY: 6, colR: 2, vitaR: 1.4, petR: 1.2, bacX: -7, brSX: 2.6, brDX: 2.6, maSX: -8, maDX: -8, pal: 1 }],
      [2.2, { petY: -5, spSX: -7, spDX: -7, tesY: -5 }], [2.9, {}]] },
    annuisce: { k: [[0, {}], [0.04, { tesY: 4 }], [0.16, { tesY: -14, colR: 0.6, petY: -2 }], [0.36, { tesY: 2 }], [0.52, { tesY: -11, petY: -1 }], [0.72, {}]] },
    /* reazioni brevi: prendono il posto delle animazioni CSS r-flutter, r-shiver, r-droop e r-pat */
    freme: { k: [[0, {}],
      [0.04, { spSX: 14, spDX: 14, tesR: -4, tesY: -6, petR: 1.2, vitaR: 0.8, brSX: -0.6, brDX: -0.6 }],
      [0.5, { spSX: 12, spDX: 12, tesR: 3, tesY: -6, petR: -1, vitaR: -0.8, brSX: -0.6, brDX: -0.6 }], [1.1, {}]] },
    brivido: { k: [[0, {}],
      [0.03, { tre: 1, spSX: 13, spDX: 13, tesY: -6, brSX: -0.6, brDX: -0.6 }], [0.5, { tre: 0.5, spSX: 10, spDX: 10, tesY: -5, brSX: -0.6, brDX: -0.6 }], [0.95, {}]] },
    cala: { k: [[0, {}], [0.1, { tesY: -10, tesR: 3, colR: 1.5, spSX: -8, spDX: -8, petY: -5 }], [1.5, {}]] },
    carezza: { k: [[0, {}], [0.03, { tesY: -4, spSX: 9, spDX: 9, tesR: 3 }], [0.45, { tesY: 2, spSX: 8, spDX: 8, tesR: -3, petY: 3 }], [1.2, {}]] }
  };
  /* gesto di ogni reazione; nella gioia, se l'espressione ha un carattere suo vince lei */
  const REACT_GESTURE = {
    joy: ['risatina', 'dondolo'], recoil: ['sobbalzo'], huff: ['broncio'], flutter: ['freme'], shiver: ['brivido'], droop: ['cala'],
    nod: ['annuisce'], pat: ['carezza'], right: ['dondolo', 'risatina', 'annuisce'], wrong: ['spallucce', 'sospiro']
  };
  const JOY_BY_EXPR = { proud: ['annuisce', 'dondolo'], wink: ['spallucce', 'risatina'] };
  const PRI = { regia: 0, dialogo: 1, evento: 2, tocco: 3 };
  const MIRROR_NEG = ['bacX', 'bacR', 'vitaR', 'petR', 'colR', 'tesR', 'tesX', 'occX'];
  const mirrorPose = P => {
    const o = {};
    for (const c in P) {
      if (MIRROR_NEG.includes(c)) o[c] = -P[c];
      else o[c.endsWith('SX') ? c.slice(0, -2) + 'DX' : c.endsWith('DX') ? c.slice(0, -2) + 'SX' : c] = P[c];
    }
    return o;
  };
  const REST = {}, DEG = 180 / Math.PI;
  const Body = {
    s: {}, hair: {}, g: null, gt: 0, pri: -1, keys: null, amp: 1, pace: 1, pose: REST,
    mat: new Float32Array(BN * 8), m: BONES.map(() => [1, 0, 0, 1, 0, 0]), loc: BONES.map(() => [0, 0, 0, 1, 1]),
    /* un gesto in corso cede solo a uno di pari o maggiore precedenza: tocco, evento, dialogo, regia */
    start(id, pri, rnd) {
      const G = GESTURES[id], p = pri || 0;
      if (!G || (this.g && p < this.pri)) return false;
      const R = rnd || Math.random, flip = G.flip && R() < 0.5;
      this.g = id; this.gt = 0; this.pri = p;
      this.amp = 0.9 + R() * 0.2; this.pace = 0.94 + R() * 0.12;
      this.keys = flip ? G.k.map(([t, P]) => [t, mirrorPose(P)]) : G.k;
      return true;
    },
    stop() { this.g = null; this.pri = -1; this.keys = null; this.pose = REST; },
    /* posa del momento (a scalino); a fine gesto il corpo torna a riposo da solo, con le molle */
    advance(dt) {
      if (!this.g) return this.pose;
      this.gt += dt * this.pace;
      const K = this.keys, n = K.length - 1;
      if (this.gt >= K[n][0]) { this.stop(); return this.pose; }
      let i = 0;
      while (i < n && this.gt >= K[i + 1][0]) i++;
      this.pose = K[i][1];
      return this.pose;
    },
    /* d: { t, breath, amp, lite, hx, hy, tilt, pat, talk, outfit } */
    step(dt, d) {
      const t = d.t, P = this.pose, s = this.s, arm = OUTFIT_ARM[d.outfit] || OUTFIT_ARM.divisa;
      /* a riposo: il peso passa piano da una gamba all'altra, le spalle seguono il respiro */
      const k = (d.lite ? 0.35 : 1) * d.amp, sway = Math.sin(t * 0.37);
      const idle = {
        bacX: (sway * 3.2 + Math.sin(t * 0.23 + 1) * 2) * k, bacR: sway * 0.22 * k, vitaR: -Math.sin(t * 0.37 - 0.35) * 0.34 * k,
        spSX: d.breath * 3.4 * k, spDX: d.breath * 3.2 * k, tesR: Math.sin(t * 0.29 + 0.6) * 0.5 * k,
        brSX: Math.sin(t * 0.61) * 0.22 * k, brDX: Math.sin(t * 0.57 + 2) * 0.22 * k
      };
      for (const c in CHANNELS) {
        let v = P[c] || 0;
        if (c !== 'pal' && c !== 'tre') v *= this.amp;
        if (c.startsWith('br') || c.startsWith('av') || c.startsWith('ma')) v *= arm.open;
        else if (v > 0 && (c === 'petY' || c === 'petS' || c === 'tesY' || c === 'bacY')) v *= arm.up;
        stepSpring(s[c] || (s[c] = mkSpring()), v + (idle[c] || 0), CHANNELS[c][0], CHANNELS[c][1], dt);
      }
      const q = c => s[c].p, vel = c => s[c].v;
      /* capelli, gonna e ciuffo inseguono: spinta opposta alla velocità di testa e bacino */
      const hs = n => this.hair[n] || (this.hair[n] = mkSpring()), lim = (v, m) => m * Math.tanh(v / m);
      const vT = vel('tesR') * 0.9 + vel('tesX') * 0.35 + vel('petR') * 0.8, vB = vel('bacX') * 0.05 + vel('bacR') * 0.5;
      const pull = lim(-vT * 0.11 - q('petR') * 0.5, 4);
      const l1 = stepSpring(hs('l1'), pull, 30, 5, dt), l2 = stepSpring(hs('l2'), l1 * 1.1, 22, 3.6, dt);
      const r1 = stepSpring(hs('r1'), pull, 26, 4.6, dt), r2 = stepSpring(hs('r2'), r1 * 1.1, 18, 3.2, dt);
      const sk = stepSpring(hs('sk'), lim(-vB * 0.55 - q('bacR') * 0.7, 3.2), 34, 4.4, dt);
      const tuft = stepSpring(hs('tuft'), lim(-vT * 0.5 - vel('tesY') * 0.12, 14), 120, 7, dt);
      /* gli stessi movimenti che lo shader fa come rotazioni rigide quando le ossa sono spente:
         oscillazione dal bacino (perno a y = 1351) e testa che segue sguardo, carezza e parlato */
      const hip = -(Math.sin(t * 0.82) * 0.005 - d.hx * 0.007), head = -(d.tilt + Math.sin(t * 0.72) * 0.010 - d.hx * 0.016 + d.pat * 0.044);
      const shake = q('tre') * Math.sin(t * 41) * 3.2;
      const set = (n, deg, x, y, sx, sy) => { const l = this.loc[BI[n]]; l[0] = deg; l[1] = x || 0; l[2] = y || 0; l[3] = sx || 1; l[4] = sy || 1; };
      set('bacino', q('bacR') + hip * DEG, q('bacX') + hip * 341, -q('bacY'));
      set('vita', q('vitaR'));
      set('petto', q('petR'), shake, -q('petY'), 1 + q('petS') * 0.006, 1 + q('petS') * 0.004);
      set('collo', q('colR'));
      set('testa', q('tesR') + head * DEG, q('tesX') + head * 26 + d.hx * 3 - shake * 0.5, -q('tesY') + d.hy * 4.6 + d.pat * 10.75 + d.talk * 5.4);
      set('spallaSX', 0, 0, -q('spSX')); set('braccioSX', q('brSX')); set('avambSX', q('avSX')); set('manoSX', q('maSX'));
      set('spallaDX', 0, 0, -q('spDX')); set('braccioDX', -q('brDX')); set('avambDX', -q('avDX')); set('manoDX', -q('maDX'));
      set('gonna', sk);
      set('cioccaSX1', l1); set('cioccaSX2', l1 * 0.9); set('cioccaSX3', l2 * 1.3);
      set('cioccaDX1', r1 * 0.7); set('cioccaDX2', r1 * 0.9);
      set('chioma1', r1 * 0.6); set('chioma2', r1 * 0.9); set('chioma3', r2 * 1.2);
      set('ciuffo', tuft);
      this.compose();
      return this.mat;
    },
    /* matrici 2×3 in pixel del disegno, dal padre ai figli: [a b c d tx ty] */
    compose() {
      for (let i = 0; i < BN; i++) {
        const b = BONES[i], l = this.loc[i], M = this.m[i], a = l[0] / DEG, c = Math.cos(a), s = Math.sin(a);
        const m0 = c * l[3], m1 = s * l[3], m2 = -s * l[4], m3 = c * l[4];
        const m4 = b[2] + l[1] - m0 * b[2] - m2 * b[3], m5 = b[3] + l[2] - m1 * b[2] - m3 * b[3];
        if (b[1] < 0) { M[0] = m0; M[1] = m1; M[2] = m2; M[3] = m3; M[4] = m4; M[5] = m5; }
        else {
          const R = this.m[b[1]];
          M[0] = R[0] * m0 + R[2] * m1; M[1] = R[1] * m0 + R[3] * m1;
          M[2] = R[0] * m2 + R[2] * m3; M[3] = R[1] * m2 + R[3] * m3;
          M[4] = R[0] * m4 + R[2] * m5 + R[4]; M[5] = R[1] * m4 + R[3] * m5 + R[5];
        }
        for (let j = 0; j < 6; j++) this.mat[i * 8 + j] = M[j];
      }
    }
  };

  /* regia: quando non succede niente sceglie un gesto ogni tanto. Sacchetto mescolato: ogni gesto esce una volta prima
     di ripetersi e mai due volte di fila. Tace mentre Hana parla, nelle scene della storia e con Animazioni ridotte */
  const MOMENTS = {
    calmo:  { g: ['peso', 'intorno', 'sospiro'], every: [10, 20] },
    studio: { g: ['peso', 'sospiro', 'annuisce'], every: [30, 60] },
    pausa:  { g: ['stira', 'peso', 'intorno', 'sospiro'], every: [10, 20] },
    notte:  { g: ['sonno', 'stira', 'sospiro', 'peso'], every: [12, 24] }
  };
  /* con un viso teso niente sonno né stiracchiate: solo i gesti neutri dei momenti calmi */
  const TENSE = ['worried', 'teary', 'pout', 'surprised'];
  const Director = {
    moments: MOMENTS, moment: '', bag: [], last: '', next: 8, checkAt: 0,
    now() {
      const s = A.S && A.S.session;
      if (s && !s.pausedAt) return s.mode === 'break' ? 'pausa' : 'studio';
      const h = A.now ? A.now().getHours() : 12, f = (A.Hana && A.Hana.mesh && A.Hana.mesh.face) || 'normal';
      return f === 'sleepy' || ((h >= 23 || h < 5) && !TENSE.includes(f)) ? 'notte' : 'calmo';
    },
    quiet() { return !fullMotion() || !!(A.Dlg && A.Dlg.typing) || !!(A.Rel && A.Rel.active); },
    wait(t, rnd) { const e = MOMENTS[this.moment || 'calmo'].every; this.next = t + e[0] + (rnd || Math.random)() * (e[1] - e[0]); },
    pick(rnd) {
      const R = rnd || Math.random;
      if (!this.bag.length) {
        this.bag = MOMENTS[this.moment || 'calmo'].g.map(g => [R(), g]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
        if (this.bag[0] === this.last) this.bag.push(this.bag.shift());
      }
      return (this.last = this.bag.shift());
    },
    /* una volta per fotogramma; t sono i secondi di animazione (a pagina nascosta non avanzano). Restituisce il gesto da fare */
    step(t, rnd) {
      if (t >= this.checkAt) {
        this.checkAt = t + 1;
        const m = this.now(), was = this.moment;
        if (m !== was) {
          this.moment = m; this.bag = [];
          this.wait(t, rnd);
          /* finita una sessione, o all'inizio della pausa, per prima cosa si sgranchisce */
          if (m === 'pausa' || was === 'studio') { this.bag = ['stira']; this.next = t + 5; }
        }
      }
      if (this.quiet()) { this.next = Math.max(this.next, t + 6); return null; }
      if (Body.g) { if (Body.pri > PRI.regia) this.next = Math.max(this.next, t + MOMENTS[this.moment].every[0] * 0.6); return null; }
      if (t < this.next) return null;
      const id = this.pick(rnd);
      this.wait(t, rnd);
      return id;
    }
  };

  A._hanaRig = {
    W, H, OUTFIT_SPEC, OUTFIT_IDS, OUTFIT_JIGGLE, OUTFIT_RIG, OUTFIT_ARM,
    GRID_C, GRID_R, RIG_S, sstep, clamp01, mkSpring, stepSpring,
    RIG, BONES, BN, BI, SKIN, CHANNELS, GESTURES, REACT_GESTURE, JOY_BY_EXPR, PRI, Body, Director
  };
})();
