/* ASD Quest — Hana (illustrazioni raster in assets/hana), scenari (assets/scene) e sistema di dialogo.
   Ogni vestito è un'immagine intera; ogni espressione è un ritaglio del viso con i bordi sfumati,
   sovrapposto al vestito (tutte le immagini condividono la stessa inquadratura 1024×1536).
   Gli asset si rigenerano con tools/build_assets.py. Se un'immagine non si carica compare un popup d'errore.
   Interfaccia pubblica: A.Hana.{mount, draw, wear, set, talk, bounce, thumb} e A.drawScene. */
window.AQ = window.AQ || {};
(function () {
  const A = AQ;
  const HANA = 'assets/hana/', SCENE = 'assets/scene/';
  const W = 1024, H = 1536;
  /* riquadri in pixel delle immagini originali, uguali a quelli di tools/build_assets.py */
  const FACE_BOX = [392, 238, 628, 440], EYES_BOX = [398, 284, 622, 364], MOUTH_BOX = [486, 384, 556, 424];
  /* espressioni con occhi e bocca identici alla base: solo su queste palpebre e bocca si animano */
  const BLINK = ['normal'], TALK = ['normal', 'calm'];
  /* occhi a livelli (tools/build_eye_layers.py): eyes-<espressione>.webp, 4 strisce grandi come EYES_BOX
     separate da pad pixel: bianco, iride, occhio chiuso, dati (apertura, soglia del battito, bordo palpebra).
     gaze: di quanti pixel del disegno si sposta l'iride con lo sguardo al massimo */
  const EYE_ATLAS = { tw: EYES_BOX[2] - EYES_BOX[0], th: EYES_BOX[3] - EYES_BOX[1], pad: 8, tiles: 4, gaze: [7.5, 3.4] };
  EYE_ATLAS.h = EYE_ATLAS.th * EYE_ATLAS.tiles + EYE_ATLAS.pad * (EYE_ATLAS.tiles - 1);
  const OUTFIT_IDS = ['divisa', 'felpa', 'cardigan', 'winter', 'date', 'kimono', 'toga', 'night'];

  /* ---------- effetti sopra Hana (coordinate 1024×1536, animati in CSS) ---------- */
  const star = (x, y, s, cls) => `<g transform="translate(${x},${y})"><g class="${cls}"><path transform="scale(${s})" d="M0,-14 Q2.5,-2.5 14,0 Q2.5,2.5 0,14 Q-2.5,2.5 -14,0 Q-2.5,-2.5 0,-14 Z" fill="url(#starG)" stroke="#f0b443" stroke-width="1.2"/></g></g>`;
  const heart = (x, y, s, f, cls) => `<g transform="translate(${x},${y})"><g class="${cls}"><path transform="scale(${s})" d="M0,9 C-15,-3 -11,-17 0,-9 C11,-17 15,-3 0,9 Z" fill="${f}" stroke="#d94a72" stroke-width="1.2"/></g></g>`;
  const FX = {
    sparkles: star(790, 210, 3, 'fx-s1') + star(250, 280, 2.2, 'fx-s2') + star(770, 400, 1.6, 'fx-s3') + star(300, 150, 1.3, 'fx-s4'),
    sweat: `<g transform="translate(648,268)"><g class="fx-sw"><g transform="scale(2.6)"><path d="M0,0 C-9,16 -9,27 0,27 C9,27 9,16 0,0 Z" fill="#cdeeff" stroke="#6aaed6" stroke-width="2"/><path d="M-3,14 q-2,6 1,9" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></g></g></g>`,
    heart: heart(770, 230, 3.2, '#ff6f91', 'fx-h1') + heart(830, 330, 1.7, '#ff9fb6', 'fx-h2'),
    zzz: `<g font-family="M PLUS Rounded 1c, sans-serif" font-weight="800" fill="#8a6fa3" stroke="#fff" stroke-width="4" paint-order="stroke"><text class="fx-z1" x="680" y="250" font-size="56">z</text><text class="fx-z2" x="730" y="180" font-size="76">Z</text><text class="fx-z3" x="790" y="100" font-size="96">Z</text></g>`,
    blush: `<g class="fx-blush"><circle class="fx-b1" cx="765" cy="280" r="18" fill="url(#blushG)"/><circle class="fx-b2" cx="265" cy="310" r="14" fill="url(#blushG)"/><circle class="fx-b3" cx="810" cy="360" r="10" fill="url(#blushG)"/></g>`
  };
  const FX_DEFS = '<defs><radialGradient id="starG"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffe08a"/></radialGradient><radialGradient id="blushG"><stop offset="0" stop-color="#ff8fb1" stop-opacity=".85"/><stop offset="1" stop-color="#ff8fb1" stop-opacity="0"/></radialGradient></defs>';
  /* ritaglio del viso ed effetto per ogni espressione */
  const EXPR = {
    normal: '', happy: 'sparkles', proud: 'sparkles', calm: '', surprised: '', worried: 'sweat',
    focus: '', wink: '', sleepy: 'zzz', love: 'heart', pout: '', shy: 'blush', teary: '', heated: 'blush'
  };
  const REACT = {
    happy: 'joy', proud: 'joy', wink: 'joy',
    surprised: 'recoil',
    love: 'flutter', shy: 'flutter', heated: 'flutter',
    pout: 'huff',
    worried: 'shiver', teary: 'shiver',
    sleepy: 'droop'
  };
  const AUTO_EMOTE = {
    surprised: ['!', 'gold'],
    love: ['♥', 'pink'],
    proud: ['✦', 'gold'],
    heated: ['♥', 'warm'],
    pout: ['💢', 'pink'],
    wink: ['♪', 'teal']
  };

  const pct = (box, i, total) => (box[i] / total * 100).toFixed(3) + '%';
  const place = box => `left:${pct(box, 0, W)};top:${pct(box, 1, H)};width:${((box[2] - box[0]) / W * 100).toFixed(3)}%`;
  /* off: tutto fermo (sistema o Impostazioni); full: anche particelle, salti, parallasse e sguardo che segue il cursore */
  const motion = () => A.motion ? A.motion() : (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'full');
  const reduceMotion = () => motion() === 'off';
  const fullMotion = () => motion() === 'full';
  const outfitOf = o => OUTFIT_IDS.includes(o) ? o : 'divisa';

  /* ---------- popup se un'immagine non si carica ---------- */
  const failed = new Set();
  A.assetError = src => {
    if (failed.has(src) || typeof document === 'undefined' || !document.body) return;
    failed.add(src);
    let box = document.getElementById('assetErr');
    if (!box) {
      box = document.createElement('div');
      box.id = 'assetErr'; box.className = 'asset-err'; box.setAttribute('role', 'alertdialog'); box.setAttribute('aria-labelledby', 'assetErrT');
      box.innerHTML = `<div class="asset-err-box"><h3 id="assetErrT">Immagine non caricata</h3><p>Non riesco a caricare alcune immagini del gioco:</p><ul></ul><p class="small">Ricarica la pagina. Se il problema resta, controlla di avere la cartella <b>assets</b> accanto a index.html.</p><div class="row"><button type="button" class="btn" data-err="reload">Ricarica</button><button type="button" class="btn ghost" data-err="close">Chiudi</button></div></div>`;
      box.addEventListener('click', e => {
        const b = e.target.closest('[data-err]');
        if (!b) return;
        if (b.dataset.err === 'reload') location.reload(); else box.remove();
      });
      document.body.appendChild(box);
    }
    const li = document.createElement('li');
    li.textContent = src.replace(/^.*\/assets\//, 'assets/');
    box.querySelector('ul').appendChild(li);
    box.querySelector('[data-err="reload"]').focus();
  };
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('error', e => {
      const t = e.target, src = t && (t.currentSrc || t.src || (t.getAttribute && (t.getAttribute('href') || '')));
      if (src && /assets\/(hana|scene)\//.test(String(src.baseVal || src))) A.assetError(String(src.baseVal || src));
    }, true);
  }

  /* ---------- Tier 3: GPU Sub-Layer Rig (eye-tracking, testa 3D, molle, blink e labiale su tutte le 14 espressioni) ---------- */
  const MESH_MOOD = {
    normal:    { speed: 1.50, amp: 1.00, tilt:  0.000, blush: 0.00, eyeL: 1, eyeR: 1, gaze: 1.00, mouthTex: 1, mScale: 1.00 },
    calm:      { speed: 1.32, amp: 0.90, tilt:  0.004, blush: 0.00, eyeL: 0, eyeR: 0, gaze: 0.00, mouthTex: 1, mScale: 1.00 },
    happy:     { speed: 1.95, amp: 1.22, tilt:  0.012, blush: 0.12, eyeL: 0, eyeR: 0, gaze: 0.00, mouthTex: 0, mScale: 0.45 },
    proud:     { speed: 1.80, amp: 1.18, tilt:  0.015, blush: 0.08, eyeL: 1, eyeR: 1, gaze: 0.80, mouthTex: 0, mScale: 0.95 },
    love:      { speed: 1.48, amp: 1.15, tilt: -0.018, blush: 0.55, eyeL: 1, eyeR: 1, gaze: 1.00, mouthTex: 0, mScale: 0.85 },
    shy:       { speed: 1.22, amp: 1.25, tilt: -0.026, blush: 0.65, eyeL: 1, eyeR: 1, gaze: 0.78, mouthTex: 0, mScale: 0.90 },
    heated:    { speed: 1.25, amp: 1.55, tilt:  0.022, blush: 0.85, eyeL: 1, eyeR: 1, gaze: 0.82, mouthTex: 0, mScale: 0.90 },
    sleepy:    { speed: 1.05, amp: 1.35, tilt:  0.028, blush: 0.00, eyeL: 1, eyeR: 1, gaze: 0.55, mouthTex: 0, mScale: 0.45 },
    pout:      { speed: 1.72, amp: 0.95, tilt: -0.030, blush: 0.18, eyeL: 1, eyeR: 1, gaze: 0.35, mouthTex: 0, mScale: 0.70 },
    worried:   { speed: 1.85, amp: 0.92, tilt: -0.016, blush: 0.00, eyeL: 1, eyeR: 1, gaze: 0.90, mouthTex: 0, mScale: 0.80 },
    teary:     { speed: 1.60, amp: 0.88, tilt: -0.020, blush: 0.12, eyeL: 1, eyeR: 1, gaze: 0.95, mouthTex: 0, mScale: 0.85 },
    surprised: { speed: 2.15, amp: 1.25, tilt:  0.006, blush: 0.06, eyeL: 1, eyeR: 1, gaze: 1.05, mouthTex: 0, mScale: 0.45 },
    focus:     { speed: 1.18, amp: 0.65, tilt:  0.002, blush: 0.00, eyeL: 1, eyeR: 1, gaze: 0.90, mouthTex: 0, mScale: 0.95 },
    wink:      { speed: 1.70, amp: 1.08, tilt:  0.022, blush: 0.18, eyeL: 0, eyeR: 1, gaze: 1.00, mouthTex: 0, mScale: 0.45 }
  };
  /* atlante degli occhi dell'espressione: solo se ha almeno un occhio aperto nel disegno */
  const eyeAtlasOf = e => {
    const m = MESH_MOOD[e];
    return m && (m.eyeL || m.eyeR) ? HANA + 'eyes-' + e + '.webp' : null;
  };
  const SCENE_WIND = {
    aula: 0.95, biblio: 0.62, camera: 0.68, bar: 0.74,
    tempio: 1.35, fuochi: 1.30, sakura: 1.55, inverno: 1.65
  };
  /* elasticità del tessuto per ciascuno degli 8 vestiti (raso e maglia aderente più reattivi, kimono/toga più composti) */
  const OUTFIT_JIGGLE = {
    divisa: 1.00, felpa: 0.85, cardigan: 0.95, winter: 0.78,
    date: 1.18, kimono: 0.68, toga: 0.65, night: 1.28
  };
  /* quanto ondeggiano gonna e fiocco/colletto con ciascun vestito
     (felpa: sotto la felpa ci sono i leggings; appuntamento e serata: al collo c'è la pelle, niente fiocco) */
  const OUTFIT_RIG = {
    divisa:   { skirt: 1.00, rib: 1.00 }, felpa:  { skirt: 0.00, rib: 0.55 },
    cardigan: { skirt: 0.75, rib: 1.00 }, winter: { skirt: 0.60, rib: 0.50 },
    date:     { skirt: 1.00, rib: 0.00 }, kimono: { skirt: 0.30, rib: 0.25 },
    toga:     { skirt: 0.30, rib: 0.25 }, night:  { skirt: 0.80, rib: 0.00 }
  };

  /* ---------- pesi dei capelli per il vento, ricavati dalle immagini (nessuna immagine nuova) ----------
     I capelli di Hana stanno nello stesso punto in tutti i vestiti: un pixel è «capelli» se è rosa-capelli
     in almeno 3/4 dei vestiti E anche nel vestito indossato. Così maglione rosa, sciarpa e fiori del kimono
     restano fermi, e dove il tocco della toga copre i capelli non si muove niente. */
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
  /* per vestito: mezza larghezza della manica al gomito e al polso (px), quanto il braccio può staccarsi dal corpo
     (cappotto, kimono e toga lo trascinerebbero) e quanto petto e testa possono salire (il tocco della laurea sfiora il bordo dell'immagine) */
  const OUTFIT_ARM = {
    divisa:   { elbow: 44, wrist: 44, open: 1.0, up: 1.0 }, felpa:  { elbow: 60, wrist: 56, open: 1.0, up: 1.0 },
    cardigan: { elbow: 48, wrist: 46, open: 0.7, up: 1.0 }, winter: { elbow: 60, wrist: 62, open: 0.3, up: 1.0 },
    date:     { elbow: 46, wrist: 44, open: 1.0, up: 1.0 }, kimono: { elbow: 66, wrist: 84, open: 0.3, up: 1.0 },
    toga:     { elbow: 70, wrist: 96, open: 0.3, up: 0.0 }, night:  { elbow: 40, wrist: 40, open: 1.0, up: 1.0 }
  };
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
      const h = A.now ? A.now().getHours() : 12, f = LiveMesh.face;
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

  /* tempo base per carattere (ms) calibrato sull'emozione di Hana */
  const TALK_MS = {
    surprised: 24, happy: 27, proud: 28, wink: 28,
    normal: 33, focus: 34, pout: 34,
    calm: 39, love: 40, worried: 38, teary: 42,
    shy: 43, heated: 44, sleepy: 50
  };
  const imgCache = new Map();
  const loadImg = (src, cb) => {
    let rec = imgCache.get(src);
    if (!rec && typeof Image !== 'undefined') {
      const img = new Image();
      rec = { img, ok: false, err: false, cbs: [] };
      img.onload = () => { rec.ok = true; rec.cbs.splice(0).forEach(fn => fn(img)); };
      img.onerror = () => { rec.err = true; rec.cbs.length = 0; A.assetError(src); };
      img.src = src;
      imgCache.set(src, rec);
    }
    if (!rec) return;
    if (rec.ok && cb) cb(rec.img);
    else if (!rec.err && cb) rec.cbs.push(cb);
  };
  const mkSpring = () => ({ p: 0, v: 0 });
  const stepSpring = (sp, target, k, d, dt, cap) => {
    const a = (target - sp.p) * k - sp.v * d;
    sp.v += a * dt;
    sp.p += sp.v * dt;
    if (cap && Math.abs(sp.p) > cap) { sp.p = Math.sign(sp.p) * cap; sp.v *= 0.35; }
    return sp.p;
  };

  const VS_SRC = `
    attribute vec2 aUv;
    attribute float aHair;
    varying vec2 vUv;
    uniform float uGust;
    uniform float uHairOn;
    uniform float uSkirt;
    uniform float uRibAmt;
    uniform float uTime;
    uniform vec2 uHead;
    uniform float uAhoge;
    uniform float uHair;
    uniform float uRibbon;
    uniform vec3 uBust;
    uniform float uBreath;
    uniform float uBreathAmp;
    uniform float uWind;
    uniform float uTilt;
    uniform float uPat;
    uniform float uTalk;
    attribute vec4 aBone;
    attribute vec4 aWeight;
    uniform vec4 uBone[${BN * 2}];
    uniform float uBones;
    float rstep(float hi, float lo, float x) { return 1.0 - smoothstep(lo, hi, x); }
    vec2 bone(float i, vec2 q) {
      int k = int(i + 0.5) * 2;
      vec4 a = uBone[k], b = uBone[k + 1];
      return vec2(a.x * q.x + a.z * q.y + b.x, a.y * q.x + a.w * q.y + b.y);
    }
    void main() {
      vUv = aUv;
      /* 1 = ossa spente: le rotazioni di bacino e testa le fa lo shader; 0 = le fanno le ossa */
      float rigid = 1.0 - uBones;
      float u = aUv.x;
      float v = aUv.y;
      float asp = 1024.0 / 1536.0;
      vec2 p = vec2((u - 0.5) * 2.0, (0.5 - v) * 2.0);

      /* 1. Respiro organico di torace e spalle ancorato alla vita */
      float upperMask = rstep(0.66, 0.28, v);
      p.y += uBreath * 0.009 * uBreathAmp * upperMask;
      vec2 chestD = vec2((u - 0.45) / 0.20, (v - 0.46) / 0.13);
      float chestMask = exp(-dot(chestD, chestD) * 1.5);
      p.x += (u - 0.45) * uBreath * 0.014 * uBreathAmp * chestMask;
      p.y += (0.46 - v) * uBreath * 0.012 * uBreathAmp * chestMask;

      /* 1b. Fisica soft-body a molla del busto (due lobi con leggero sfasamento, squash-and-stretch morbido, braccia protette) */
      vec2 bLD = vec2((u - 0.375) / 0.118, (v - 0.475) / 0.070);
      vec2 bRD = vec2((u - 0.510) / 0.108, (v - 0.480) / 0.068);
      float bustGuard = smoothstep(0.38, 0.42, v) * rstep(0.58, 0.525, v) * smoothstep(0.25, 0.30, u) * rstep(0.62, 0.57, u);
      float mL = exp(-dot(bLD, bLD) * 1.40) * bustGuard;
      float mR = exp(-dot(bRD, bRD) * 1.40) * bustGuard;
      float mBust = clamp(mL + mR * 0.92, 0.0, 1.0);
      p.y += (uBust.y * mL + uBust.z * mR) * 0.033;
      p.x += uBust.x * mBust * 0.021;
      p.x += (u - 0.375) * (-uBust.y) * 0.052 * mL + (u - 0.510) * (-uBust.z) * 0.052 * mR;
      p.y += (0.475 - v) * uBust.y * 0.045 * mL + (0.480 - v) * uBust.z * 0.045 * mR;

      /* 2. Rotazione rigida morbida dal bacino (solo a ossa spente) */
      float bodyMask = rstep(0.86, 0.46, v);
      vec2 hip = vec2(0.0, (0.5 - 0.88) * 2.0);
      float bAng = (sin(uTime * 0.82) * 0.005 - uHead.x * 0.007) * bodyMask * rigid;
      float cb = cos(bAng), sb = sin(bAng);
      vec2 brel = p - hip;
      brel.x *= asp;
      vec2 brot = vec2(brel.x * cb - brel.y * sb, brel.x * sb + brel.y * cb);
      brot.x /= asp;
      p = hip + brot;

      /* 3. Testa: inclinazione dal collo (solo a ossa spente) + parallasse 3D Live2D su 3 piani (viso avanti, capelli dietro opposti) */
      float headMask = rstep(0.35, 0.25, v);
      vec2 neck = vec2(0.0, (0.5 - 0.31) * 2.0);
      float angle = (uTilt + sin(uTime * 0.72) * 0.010 - uHead.x * 0.016 + uPat * 0.044) * headMask * rigid;
      float ca = cos(angle), sa = sin(angle);
      vec2 rel = p - neck;
      rel.x *= asp;
      vec2 rot = vec2(rel.x * ca - rel.y * sa, rel.x * sa + rel.y * ca);
      rot.x /= asp;
      p = neck + rot;
      p.y += (-uHead.y * 0.006 - uPat * 0.014 - uTalk * 0.007) * headMask * rigid;

      /* 3-plane 3D head-turn parallax: viso (fronte) segue uHead, chioma posteriore contro-bilancia */
      float facePlane = rstep(0.32, 0.23, v) * smoothstep(0.10, 0.19, v) * smoothstep(0.30, 0.41, u) * rstep(0.70, 0.59, u);
      p.x += uHead.x * 0.011 * facePlane;
      p.y += -uHead.y * 0.006 * facePlane;
      float faceDist = length(vec2(u - 0.50, (v - 0.22) * 1.45));
      float backHead = smoothstep(0.16, 0.26, faceDist) * rstep(0.44, 0.30, v) * smoothstep(0.06, 0.14, v) * smoothstep(0.16, 0.28, u) * rstep(0.84, 0.72, u);
      p.x -= uHead.x * 0.007 * backHead;

      /* 4. Fiocco / colletto con fisica a molla leggera (quanto, dipende dal vestito) */
      float ribMask = smoothstep(0.30, 0.34, v) * rstep(0.43, 0.39, v) * smoothstep(0.36, 0.43, u) * rstep(0.58, 0.51, u) * uRibAmt;
      p.y += uRibbon * 0.0065 * ribMask;
      p.x += uRibbon * 0.003 * ribMask;

      /* raffiche: il vento cresce e cala piano (uGust 0..1 da una somma di onde lente non multiple) */
      float gustK = 0.55 + 0.45 * uGust;

      /* 5. Ciuffo (ahoge): solo i pixel di capelli sopra la testa, la punta si muove più della radice */
      float ahogeMask = aHair * uHairOn * rstep(0.080, 0.050, v) * smoothstep(0.33, 0.37, u) * rstep(0.53, 0.50, u);
      float ahogeWave = sin(uTime * 3.1) * 0.012 * uWind * gustK + sin(uTime * 5.8) * 0.004 + uAhoge * 0.022;
      p.x += ahogeWave * ahogeMask;
      p.y += (cos(uTime * 3.1) * 0.005 + abs(uAhoge) * 0.008) * ahogeMask;

      /* 6. Capelli lunghi su entrambi i lati: pesi dai pixel di capelli, ferma la radice e libere le punte */
      float side = 1.0 - smoothstep(0.37, 0.43, u) * rstep(0.63, 0.57, u);
      float hairW = aHair * uHairOn * side * smoothstep(0.20, 0.62, v);
      float lft = 1.0 - step(0.5, u);
      float waveH = (sin(uTime * 1.9 - v * 7.2 + lft * 0.7) * 0.012 + sin(uTime * 3.0 - v * 11.5 + 1.1 + lft * 0.4) * 0.0035) * uWind * gustK
                  + uGust * uGust * 0.004 * uWind + uHair * 0.015;
      p.x += waveH * hairW;
      p.y += cos(uTime * 1.9 - v * 6.0 + lft * 0.7) * 0.0025 * uWind * hairW;

      /* 7. Brezza sull'orlo della gonna (al centro, braccia e mani ferme; quanto, dipende dal vestito) */
      float skirtMask = smoothstep(0.68, 0.80, v) * rstep(0.89, 0.81, v) * smoothstep(0.28, 0.36, u) * rstep(0.70, 0.62, u) * uSkirt;
      p.x += sin(uTime * 1.45 - u * 4.5) * 0.009 * uWind * gustK * skirtMask;

      /* 8. Ossa: sul risultato, in pixel del disegno. Ogni vertice ne segue al massimo 4 */
      if (uBones > 0.001) {
        vec2 q = vec2((p.x * 0.5 + 0.5) * ${W}.0, (0.5 - p.y * 0.5) * ${H}.0);
        vec2 b = bone(aBone.x, q) * aWeight.x + bone(aBone.y, q) * aWeight.y + bone(aBone.z, q) * aWeight.z + bone(aBone.w, q) * aWeight.w;
        q = mix(q, b, uBones);
        p = vec2(q.x / ${W / 2}.0 - 1.0, 1.0 - q.y / ${H / 2}.0);
      }

      gl_Position = vec4(p, 0.0, 1.0);
    }`;
  const FS_SRC = `
    precision mediump float;
    varying vec2 vUv;
    uniform sampler2D uBody;
    uniform sampler2D uFacePrev;
    uniform sampler2D uFace;
    uniform sampler2D uEyeL;
    uniform sampler2D uMouth;
    uniform float uFaceMix;
    uniform float uBlink;
    uniform float uMouthOn;
    uniform float uBlush;
    uniform vec2 uGaze;
    uniform vec2 uEyeMask;
    uniform float uEyeOn;
    uniform float uUseMouthTex;
    uniform float uMouthScale;
    uniform vec4 uFaceBox;
    uniform vec4 uEyeBoxF;
    uniform vec4 uMouthBox;

    vec4 over(vec4 dst, vec4 src) { return src + dst * (1.0 - src.a); }
    bool inside(vec2 uv, vec4 b) { return uv.x >= b.x && uv.x <= b.z && uv.y >= b.y && uv.y <= b.w; }
    float rstep(float hi, float lo, float x) { return 1.0 - smoothstep(lo, hi, x); }

    /* occhi a livelli (vedi EYE_ATLAS): l'iride scorre dentro l'apertura, sotto ciglia, capelli e occhiali;
       nel battito la palpebra scende colonna per colonna con la pelle e il rossore della stessa espressione */
    vec4 eyeTile(float k, vec2 e) {
      return texture2D(uEyeL, vec2(e.x, (k * ${EYE_ATLAS.th + EYE_ATLAS.pad}.0 + clamp(e.y, 0.006, 0.994) * ${EYE_ATLAS.th}.0) / ${EYE_ATLAS.h}.0));
    }
    vec4 applyEyes(vec2 fuv, vec4 cur) {
      vec2 e = (fuv - uEyeBoxF.xy) / (uEyeBoxF.zw - uEyeBoxF.xy);
      if (e.x < 0.0 || e.x > 1.0 || e.y < 0.0 || e.y > 1.0) return cur;
      if ((e.x < 0.5 ? uEyeMask.x : uEyeMask.y) < 0.5) return cur;
      vec4 dat = eyeTile(3.0, e);
      if (dat.r > 0.003) {
        vec2 g = uGaze * vec2(${(EYE_ATLAS.gaze[0] / EYE_ATLAS.tw).toFixed(5)}, ${(EYE_ATLAS.gaze[1] / EYE_ATLAS.th).toFixed(5)});
        vec4 ir = eyeTile(1.0, clamp(e - g, 0.0, 1.0));
        cur = mix(cur, over(eyeTile(0.0, e), ir), dat.r);
      }
      if (uBlink > 0.01) {
        float d = uBlink * 1.15 - dat.g;
        cur = over(cur, eyeTile(2.0, e) * clamp(d / 0.15, 0.0, 1.0));
        float q = (d - 0.06) / 0.06;
        float edge = clamp(d / 0.02, 0.0, 1.0) * exp(-q * q) * dat.b * (1.0 - smoothstep(0.8, 1.0, uBlink));
        cur.rgb = mix(cur.rgb, vec3(0.17, 0.10, 0.12) * cur.a, edge * 0.85);
      }
      return cur;
    }

    /* labiale morbido universale per tutte le espressioni che non usano mouth-talk.webp */
    vec4 applyMouth(vec2 fuv, vec4 cur, float mAmt, float mScale) {
      vec2 mCtr = vec2(0.548, 0.815);
      vec2 mRad = vec2(0.110, 0.068);
      vec2 mRel = (fuv - mCtr) / mRad;
      float md = length(mRel);
      if (md > 1.05 || mAmt < 0.02) return cur;
      float mw = rstep(1.0, 0.25, md);
      float open = mAmt * mScale;
      vec2 muv = fuv;
      muv.y = mCtr.y + (fuv.y - mCtr.y) / (1.0 + open * 0.24 * mw);
      vec4 s = texture2D(uFace, clamp(muv, 0.002, 0.998));
      /* piccola fessura rosea naturale al centro delle labbra sulle vocali aperte */
      float slitD = length((fuv - (mCtr + vec2(0.0, 0.004))) / vec2(0.048 * (0.65 + 0.35 * open), max(0.004, 0.020 * open)));
      float slit = rstep(1.0, 0.25, slitD) * smoothstep(0.18, 0.85, open) * smoothstep(0.55, 0.92, mScale);
      s.rgb = mix(s.rgb, vec3(0.72, 0.35, 0.40), slit * 0.65);
      return vec4(mix(cur.rgb, s.rgb, mw), cur.a);
    }

    /* le texture arrivano già premoltiplicate (UNPACK_PREMULTIPLY_ALPHA): niente alone scuro sui bordi */
    void main() {
      vec4 col = texture2D(uBody, vUv);
      if (inside(vUv, uFaceBox)) {
        vec2 fuv = (vUv - uFaceBox.xy) / (uFaceBox.zw - uFaceBox.xy);
        vec4 fRaw = texture2D(uFace, fuv);
        if (uEyeOn > 0.5) fRaw = applyEyes(fuv, fRaw);
        if (uUseMouthTex < 0.5 && uMouthOn > 0.02) fRaw = applyMouth(fuv, fRaw, uMouthOn, uMouthScale);
        vec4 fNew = vec4(min(fRaw.rgb, vec3(fRaw.a)), fRaw.a);
        vec4 fCol = uFaceMix < 0.999 ? mix(texture2D(uFacePrev, fuv), fNew, uFaceMix) : fNew;
        col = over(col, fCol);
      }
      if (uUseMouthTex > 0.5 && uMouthOn > 0.02 && inside(vUv, uMouthBox)) {
        vec2 muv = (vUv - uMouthBox.xy) / (uMouthBox.zw - uMouthBox.xy);
        col = over(col, texture2D(uMouth, muv) * clamp(uMouthOn, 0.0, 1.0));
      }
      if (uBlush > 0.01 && col.a > 0.01) {
        vec2 ch = vec2((vUv.x - 0.50) / 0.16, (vUv.y - 0.245) / 0.055);
        float glow = exp(-dot(ch, ch) * 1.4) * uBlush * 0.11;
        col.rgb += vec3(0.95, 0.28, 0.48) * glow * col.a;
      }
      gl_FragColor = col;
    }`;

  const LiveMesh = {
    canvas: null, gl: null, prog: null, u: null, idxCount: 0,
    tex: new Map(), blank: null, active: false, failed: false, raf: 0,
    outfit: 'divisa', face: 'normal', facePrev: 'normal', faceMix: 1,
    blink: 0, blinkPhase: -1, blinkDbl: false,
    mouth: 0, mouthT: 0, talking: false,
    tx: 0, ty: 0, lastMoveAt: 0, saccX: 0, saccY: 0, nextSaccAt: 3.5,
    sGazeX: mkSpring(), sGazeY: mkSpring(),
    sHeadX: mkSpring(), sHeadY: mkSpring(),
    sAhoge: mkSpring(), sHair: mkSpring(), sRibbon: mkSpring(),
    sBustY: mkSpring(), sBustX: mkSpring(), sBustR: mkSpring(),
    jiggle: 1.0, prevBreath: 0,
    windT: 0.95, wind: 0.95,
    speed: 1.5, amp: 1, tilt: 0, blush: 0,
    pat: 0, talk: 0, talkKick: 0, nod: 0, nodT: -1, nextNodAt: 4, phase: 0, elapsed: 0, lastT: 0,
    cw: 0, ch: 0,
    /* texture rimpicciolite dal browser a ~1,5× la dimensione sullo schermo (niente seghettature) */
    texS: 1, scratch: null,
    /* contesto WebGL perso (telefono in background, GPU azzerata): si ricostruisce al ripristino */
    lost: false, listening: false, tick: null,
    /* al massimo ~72 fotogrammi al secondo, sempre un divisore intero del refresh dello schermo */
    rafMs: 1000 / 60, lastRaf: 0, skip: 0,
    /* pesi dei capelli per vestito (RIG), vento a raffiche, regole per vestito */
    eyeAtlas: EYE_ATLAS, eyeAtlasOf,
    rig: RIG, outfitRig: OUTFIT_RIG, rigState: '', hairW: new Map(), fallbackW: null, wbo: null, wKey: '', hairOn: 0, gust: 0.5,
    /* ossa (Motore 2.0): pesi per vestito, si accendono piano quando sono pronti */
    bones: BONES, skin: SKIN, body: Body, gestures: GESTURES, director: Director, outfitArm: OUTFIT_ARM,
    skinW: new Map(), bbo: null, sbo: null, boned: false, bonesOn: 0,

    frameEvery(ms) { return Math.max(1, Math.round(1000 / Math.max(1, ms) / 72)); },

    init(canvas, host) {
      if (this.failed || reduceMotion() || !canvas || typeof canvas.getContext !== 'function' || typeof requestAnimationFrame !== 'function') return false;
      this.canvas = canvas; this.host = host;
      /* niente antialiasing: i bordi sono tutti nella trasparenza delle immagini, il multisample costerebbe senza servire */
      const attrs = { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' };
      const gl = canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs);
      if (!gl) { this.failed = true; return false; }
      this.gl = gl;
      if (!this.tick) this.tick = t => this.frame(t);
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.onLost(); });
      canvas.addEventListener('webglcontextrestored', () => this.onRestored());
      if (!this.listening) {
        this.listening = true;
        if (typeof document !== 'undefined' && document.addEventListener) {
          document.addEventListener('visibilitychange', () => { if (document.hidden) this.pause(); else this.resume(); });
        }
        if (typeof matchMedia === 'function') {
          const mq = matchMedia('(prefers-reduced-motion: reduce)');
          if (mq && mq.addEventListener) mq.addEventListener('change', () => { if (reduceMotion()) this.sleep(); else this.resume(); });
        }
      }
      if (!this.setup()) { this.disable(); return false; }
      this.resume();
      return true;
    },

    onLost() {
      this.lost = true;
      this.sleep();
      this.tex.clear(); this.prog = null; this.wbo = this.bbo = this.sbo = null; this.blank = null;
    },
    onRestored() {
      this.lost = false;
      if (!this.gl || this.failed) return;
      if (!this.setup()) { this.disable(); return; }
      this.resume();
    },

    /* programma, griglia, texture e uniform: all'avvio e di nuovo dopo un contesto perso */
    setup() {
      const gl = this.gl;
      if (!gl || (gl.isContextLost && gl.isContextLost())) return false;
      this.tex.clear(); this.wKey = ''; this.cw = 0; this.ch = 0;
      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          if (typeof console !== 'undefined' && console.warn) console.warn('Hana shader:', gl.getShaderInfoLog(s));
          gl.deleteShader(s); return null;
        }
        return s;
      };
      const vs = compile(gl.VERTEX_SHADER, VS_SRC), fs = compile(gl.FRAGMENT_SHADER, FS_SRC);
      if (!vs || !fs) return false;
      const prog = gl.createProgram();
      gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        if (typeof console !== 'undefined' && console.warn) console.warn('Hana link:', gl.getProgramInfoLog(prog));
        return false;
      }
      this.prog = prog;
      gl.useProgram(prog);
      /* texture premoltiplicate al caricamento: il filtro mescola bene i bordi trasparenti (niente alone scuro) */
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

      /* griglia 96x144 in coordinate UV (0..1): con 64x96 le ossa lasciavano scalini tra maniche e capelli */
      const cols = GRID_C, rows = GRID_R, nv = (cols + 1) * (rows + 1);
      const verts = new Float32Array(nv * 2);
      let vi = 0;
      for (let r = 0; r <= rows; r++) {
        for (let c = 0; c <= cols; c++) { verts[vi++] = c / cols; verts[vi++] = r / rows; }
      }
      const indices = new Uint16Array(cols * rows * 6);
      let ii = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const a = r * (cols + 1) + c, b = a + 1, d = a + cols + 1, e = d + 1;
          indices[ii++] = a; indices[ii++] = b; indices[ii++] = d;
          indices[ii++] = b; indices[ii++] = e; indices[ii++] = d;
        }
      }
      this.idxCount = indices.length;
      const vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'aUv');
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      /* peso «capelli» per vertice: cambia con il vestito */
      this.wbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.wbo); gl.bufferData(gl.ARRAY_BUFFER, nv * 4, gl.DYNAMIC_DRAW);
      const wloc = gl.getAttribLocation(prog, 'aHair');
      gl.enableVertexAttribArray(wloc); gl.vertexAttribPointer(wloc, 1, gl.FLOAT, false, 0, 0);
      /* ossa e pesi di ogni vertice: cambiano con il vestito, vuoti finché non sono calcolati (uBones = 0) */
      const attr = (name, type, bytes) => {
        const b = gl.createBuffer(), l = gl.getAttribLocation(prog, name);
        gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, type, false, 0, 0);
        return b;
      };
      this.bbo = attr('aBone', gl.UNSIGNED_BYTE, nv * 4);
      this.sbo = attr('aWeight', gl.FLOAT, nv * 16);
      const ibo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

      const blank = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, blank);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
      this.blank = blank;

      const ul = n => gl.getUniformLocation(prog, n);
      this.u = {
        time: ul('uTime'), head: ul('uHead'), ahoge: ul('uAhoge'), hair: ul('uHair'), ribbon: ul('uRibbon'), bust: ul('uBust'),
        breath: ul('uBreath'), breathAmp: ul('uBreathAmp'), wind: ul('uWind'), tilt: ul('uTilt'), pat: ul('uPat'), talk: ul('uTalk'),
        bone: ul('uBone'), bones: ul('uBones'), gust: ul('uGust'), hairOn: ul('uHairOn'), skirt: ul('uSkirt'), ribAmt: ul('uRibAmt'),
        body: ul('uBody'), facePrev: ul('uFacePrev'), face: ul('uFace'), eyeL: ul('uEyeL'), mouth: ul('uMouth'),
        faceMix: ul('uFaceMix'), blink: ul('uBlink'), mouthOn: ul('uMouthOn'), blush: ul('uBlush'),
        gaze: ul('uGaze'), eyeMask: ul('uEyeMask'), eyeOn: ul('uEyeOn'),
        useMouthTex: ul('uUseMouthTex'), mouthScale: ul('uMouthScale'),
        faceBox: ul('uFaceBox'), eyeBoxF: ul('uEyeBoxF'), mouthBox: ul('uMouthBox')
      };
      gl.uniform1i(this.u.body, 0); gl.uniform1i(this.u.facePrev, 1); gl.uniform1i(this.u.face, 2);
      gl.uniform1i(this.u.eyeL, 3); gl.uniform1i(this.u.mouth, 4);
      const boxU = b => [b[0] / W, b[1] / H, b[2] / W, b[3] / H];
      gl.uniform4fv(this.u.faceBox, boxU(FACE_BOX));
      /* riquadro degli occhi dentro il ritaglio del viso */
      const fw = FACE_BOX[2] - FACE_BOX[0], fh = FACE_BOX[3] - FACE_BOX[1];
      gl.uniform4fv(this.u.eyeBoxF, [(EYES_BOX[0] - FACE_BOX[0]) / fw, (EYES_BOX[1] - FACE_BOX[1]) / fh, (EYES_BOX[2] - FACE_BOX[0]) / fw, (EYES_BOX[3] - FACE_BOX[1]) / fh]);
      gl.uniform4fv(this.u.mouthBox, boxU(MOUTH_BOX));
      gl.clearColor(0, 0, 0, 0);

      this.fit();
      const eyeSrc = eyeAtlasOf(this.face);
      if (eyeSrc) this.ensureTex(eyeSrc);
      this.ensureTex(HANA + 'mouth-talk.webp');
      return true;
    },

    /* dimensione della canvas in pixel reali; la scala delle texture cambia a scalini (1/8) per non ricaricarle a ogni pixel */
    fit() {
      const c = this.canvas, gl = this.gl;
      if (!c || !gl) return false;
      const dpr = Math.min(typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1, 2);
      const rw = Math.max(1, Math.round((c.clientWidth || 0) * dpr));
      const rh = Math.max(1, Math.round((c.clientHeight || 0) * dpr));
      if (rw > 4 && rh > 4 && (rw !== this.cw || rh !== this.ch)) {
        c.width = this.cw = rw; c.height = this.ch = rh;
        gl.viewport(0, 0, rw, rh);
        this.texS = Math.min(1, Math.ceil(rw * 1.5 / W * 8) / 8);
      }
      return rw > 4 && rh > 4;
    },

    /* il browser rimpicciolisce l'immagine con il suo filtro di qualità: sullo schermo resta liscia come l'<img> */
    shrink(img) {
      const s = this.texS;
      if (s >= 1 || typeof document === 'undefined') return img;
      try {
        const w = Math.max(2, Math.round((img.naturalWidth || img.width) * s)), h = Math.max(2, Math.round((img.naturalHeight || img.height) * s));
        const cv = this.scratch || (this.scratch = document.createElement('canvas'));
        cv.width = w; cv.height = h;
        const cx = cv.getContext('2d');
        if (!cx) return img;
        cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high';
        cx.drawImage(img, 0, 0, w, h);
        return cv;
      } catch (e) { return img; }
    },
    upload(t, img) {
      const gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.shrink(img)); } catch (e) { return false; }
      return true;
    },
    ensureTex(src) {
      if (!this.gl || this.failed || this.lost) return null;
      const rec = this.tex.get(src);
      if (rec) {
        if (rec.s !== this.texS) {
          const ir = imgCache.get(src);
          if (ir && ir.ok && this.upload(rec.t, ir.img)) rec.s = this.texS;
        }
        return rec.t;
      }
      loadImg(src, img => {
        if (!this.gl || this.failed || this.lost || this.tex.has(src)) return;
        const t = this.gl.createTexture();
        if (!this.upload(t, img)) {
          this.gl.deleteTexture(t);
          this.disable();
          return;
        }
        this.tex.set(src, { t, s: this.texS });
      });
      return null;
    },

    /* quando tutti i vestiti sono caricati, calcola i pesi dei capelli (una volta, nel tempo libero del browser) */
    buildRig() {
      if (this.rigState) return;
      const recs = OUTFIT_IDS.map(o => imgCache.get(HANA + 'body-' + o + '.webp'));
      if (recs.some(r => !r || (!r.ok && !r.err))) return;
      this.rigState = 'busy';
      const run = () => {
        try {
          const S = RIG_S, pw = (GRID_C + 1) * S, ph = (GRID_R + 1) * S;
          const cv = document.createElement('canvas'); cv.width = pw; cv.height = ph;
          const cx = cv.getContext('2d', { willReadFrequently: true });
          cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high';
          const masks = {};
          OUTFIT_IDS.forEach((o, i) => {
            if (!recs[i].ok) return;
            cx.clearRect(0, 0, pw, ph);
            cx.drawImage(recs[i].img, S / 2, S / 2, GRID_C * S, GRID_R * S);
            masks[o] = RIG.mask(cx.getImageData(0, 0, pw, ph).data, pw * ph);
          });
          const list = Object.values(masks);
          if (list.length < 3) throw new Error('vestiti insufficienti');
          const cons = RIG.consensus(list);
          for (const o in masks) this.hairW.set(o, RIG.weights(masks[o], cons, GRID_C, GRID_R, S));
          this.rigState = 'done';
          this.skinOf(this.outfit);
          this.warmSkins();
        } catch (e) { this.rigState = 'fail'; }
        this.wKey = '';
      };
      if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 1500 }); else setTimeout(run, 60);
    },

    /* pesi delle ossa: quelli del vestito indossato al primo uso, gli altri nel tempo libero del browser */
    skinOf(o) {
      if (this.rigState !== 'done' || !this.hairW.has(o)) return null;
      let k = this.skinW.get(o);
      if (!k) { k = SKIN.weights(o, this.hairW.get(o), GRID_C, GRID_R); this.skinW.set(o, k); }
      return k;
    },
    warmSkins() {
      if (typeof requestIdleCallback !== 'function') return;
      const next = () => {
        const o = OUTFIT_IDS.find(x => this.hairW.has(x) && !this.skinW.has(x));
        if (!o) return;
        this.skinOf(o);
        requestIdleCallback(next);
      };
      requestIdleCallback(next);
    },
    /* true = ci pensano le ossa (anche se il gesto in corso ha la precedenza); false = chi chiama usa l'animazione CSS */
    gesture(id, pri) {
      if (!this.active || !this.boned || !fullMotion()) return false;
      Body.start(id, pri);
      return true;
    },

    setOutfit(o) { this.outfit = o; this.ensureTex(HANA + 'body-' + o + '.webp'); },
    setExpr(e, instant) {
      if (e !== this.face) {
        this.facePrev = instant ? e : this.face;
        this.face = e;
        this.faceMix = instant ? 1 : 0;
      }
      this.ensureTex(HANA + 'face-' + e + '.webp');
      const eyeSrc = eyeAtlasOf(e);
      if (eyeSrc) this.ensureTex(eyeSrc);
      if (this.facePrev !== e) this.ensureTex(HANA + 'face-' + this.facePrev + '.webp');
    },
    setWind(sceneId) { this.windT = SCENE_WIND[sceneId] || 0.95; },
    setPointer(x, y, fromUser) {
      this.tx = Math.max(-1, Math.min(1, x || 0));
      this.ty = Math.max(-1, Math.min(1, y || 0));
      if (fromUser !== false) this.lastMoveAt = this.elapsed;
    },
    impulse(ah, hr, rb, by, bx) {
      if (!fullMotion()) return;
      this.sAhoge.v += ah || 0;
      this.sHair.v += hr || 0;
      this.sRibbon.v += rb || 0;
      if (by) { this.sBustY.v += by; this.sBustR.v += by * 0.72; }
      if (bx) this.sBustX.v += bx;
    },
    pulseBust(dirX, str) {
      if (!fullMotion()) return;
      const k = str == null ? 1 : str;
      const dx = Math.max(-1.5, Math.min(1.5, dirX || 0));
      this.sBustY.v += 11.5 * k;
      this.sBustR.v += 8.2 * k;
      this.sBustX.v += (dx ? dx * 6.5 : 3.2) * k;
      this.sRibbon.v += 3.8 * k;
      this.sHair.v += (dx * 1.6) * k;
    },
    pulsePat() { if (!fullMotion()) return; this.pat = 1; this.impulse(5.5, 1.8, 3.2, 6.8, 1.6); },
    /* cenno della testa sul ritmo della frase (punteggiatura e qualche parola accentata) */
    beat(s) { this.talkKick = Math.min(1, Math.max(this.talkKick, s || 0.5)); },
    triggerBlink(dbl) {
      const m = MESH_MOOD[this.face] || MESH_MOOD.normal;
      if (!m.eyeL && !m.eyeR) return;
      this.blinkPhase = 0;
      this.blinkDbl = !!dbl;
    },
    pause() { if (this.raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(this.raf); this.raf = 0; },
    resume() {
      if (this.failed || this.lost || !this.gl || !this.tick || this.raf || reduceMotion() || (typeof document !== 'undefined' && document.hidden)) return;
      this.lastT = typeof performance !== 'undefined' ? performance.now() : Date.now();
      this.lastRaf = 0; this.skip = 0;
      this.raf = requestAnimationFrame(this.tick);
    },
    disable() {
      this.failed = true; this.active = false; this.pause();
      if (this.host) this.host.classList.remove('gl-on');
    },
    /* movimento spento: ferma il ciclo e torna all'immagine statica, senza perdere il contesto WebGL */
    sleep() {
      this.pause(); this.active = false;
      if (this.host) this.host.classList.remove('gl-on');
    },

    frame(now) {
      this.raf = 0;
      if (reduceMotion()) { this.sleep(); return; }
      if (this.failed || this.lost || !this.gl || (typeof document !== 'undefined' && document.hidden)) return;
      if (this.gl.isContextLost && this.gl.isContextLost()) { this.onLost(); return; }
      /* refresh stimato dagli intervalli di requestAnimationFrame; si disegna 1 fotogramma ogni N (144 Hz → 72 fps, 120 Hz → 60) */
      const raw = this.lastRaf ? now - this.lastRaf : 0;
      this.lastRaf = now;
      if (raw > 2 && raw < 50) this.rafMs += (raw - this.rafMs) * 0.1;
      if (++this.skip < this.frameEvery(this.rafMs)) { this.raf = requestAnimationFrame(this.tick); return; }
      this.skip = 0;
      const dt = Math.min(0.04, Math.max(0.004, (now - this.lastT) / 1000));
      this.lastT = now;
      this.elapsed += dt;

      const gl = this.gl;
      const sized = this.fit();
      if (!this.rigState) this.buildRig();

      const bodyT = this.ensureTex(HANA + 'body-' + this.outfit + '.webp');
      const faceT = this.ensureTex(HANA + 'face-' + this.face + '.webp');
      if (bodyT && faceT && sized) {
        /* pesi dei capelli del vestito indossato: si caricano quando cambiano vestito o analisi */
        const wKey = this.outfit + ':' + this.rigState;
        if (wKey !== this.wKey) {
          this.wKey = wKey;
          const w = (this.rigState === 'done' && this.hairW.get(this.outfit)) || this.fallbackW || (this.fallbackW = RIG.fallback(GRID_C, GRID_R));
          gl.bindBuffer(gl.ARRAY_BUFFER, this.wbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, w);
          const sk = this.skinOf(this.outfit);
          this.boned = !!sk;
          if (sk) {
            gl.bindBuffer(gl.ARRAY_BUFFER, this.bbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, sk.idx);
            gl.bindBuffer(gl.ARRAY_BUFFER, this.sbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, sk.wei);
          } else { this.bonesOn = 0; Body.stop(); }
        }
        /* il vento sui capelli parte piano solo quando i pesi sono pronti (niente scatto al passaggio) */
        const ready = this.rigState === 'done' || this.rigState === 'fail';
        this.hairOn += ((ready ? 1 : 0) - this.hairOn) * Math.min(1, dt * 1.6);
        this.bonesOn = this.boned ? Math.min(1, this.bonesOn + dt / 1.2) : 0;
        /* raffiche: somma di onde lente a frequenze non multiple, il ciclo non si ripete mai uguale */
        const e = this.elapsed;
        this.gust = 0.5 + 0.5 * (0.5 * Math.sin(e * 0.21) + 0.3 * Math.sin(e * 0.53 + 1.7) + 0.2 * Math.sin(e * 1.27 + 0.4));
        const oRig = OUTFIT_RIG[this.outfit] || OUTFIT_RIG.divisa;
        const m = MESH_MOOD[this.face] || MESH_MOOD.normal;
        this.speed += (m.speed - this.speed) * Math.min(1, dt * 4);
        this.amp += (m.amp - this.amp) * Math.min(1, dt * 4);
        this.tilt += (m.tilt - this.tilt) * Math.min(1, dt * 4.5);
        this.blush += (m.blush - this.blush) * Math.min(1, dt * 4);
        /* Animazioni «Leggere»: solo respiro, palpebre e bocca (niente sguardo che segue, saccadi, cenni; brezza minima) */
        const lite = !fullMotion();
        this.wind += ((lite ? this.windT * 0.3 : this.windT) - this.wind) * Math.min(1, dt * 2.5);
        this.phase += dt * this.speed;
        const breath = Math.pow(0.5 - 0.5 * Math.cos(this.phase), 1.35);
        const breathVel = Math.tanh(((breath - this.prevBreath) / Math.max(dt, 0.016)) * 0.55);
        this.prevBreath = breath;
        this.jiggle += ((OUTFIT_JIGGLE[this.outfit] || 1.0) - this.jiggle) * Math.min(1, dt * 6);

        /* regia, poi la posa del gesto in corso */
        if (this.boned) {
          if (lite) { if (Body.g) Body.stop(); } else { const id = Director.step(this.elapsed); if (id) Body.start(id, PRI.regia); }
        }
        const pose = Body.advance(dt), look = v => Math.max(-1, Math.min(1, v + (pose.occX || 0)));

        /* micro-sguardi naturali (saccadi) quando il cursore è fermo da > 2.6 s */
        const idle = (this.elapsed - this.lastMoveAt) > 2.6;
        if (!lite && idle && this.elapsed >= this.nextSaccAt) {
          const ox = this.saccX, oy = this.saccY;
          const r = Math.random();
          if (r < 0.45) { this.saccX = 0; this.saccY = 0; }
          else if (r < 0.72) { this.saccX = (Math.random() - 0.5) * 0.55; this.saccY = 0.25 + Math.random() * 0.22; }
          else { this.saccX = (Math.random() < 0.5 ? -1 : 1) * (0.28 + Math.random() * 0.24); this.saccY = (Math.random() - 0.5) * 0.22; }
          this.nextSaccAt = this.elapsed + 2.2 + Math.random() * 2.8;
          /* si sbattono le palpebre spesso proprio mentre si sposta lo sguardo */
          if (Math.hypot(this.saccX - ox, this.saccY - oy) > 0.3 && this.blinkPhase < 0 && Math.random() < 0.45) this.triggerBlink(false);
        }
        const aimX = lite ? 0 : look(idle ? (this.tx * 0.25 + this.saccX) : this.tx);
        const aimY = lite ? 0 : idle ? (this.ty * 0.25 + this.saccY) : this.ty;

        /* sleepy: cenno assonnato ogni 5-9 s (la testa cala piano, poi si rialza di scatto con un doppio battito) */
        if (this.face === 'sleepy' && !lite) {
          if (Body.g) this.nextNodAt = Math.max(this.nextNodAt, this.elapsed + 3);
          if (this.nodT < 0 && this.elapsed >= this.nextNodAt) this.nodT = 0;
          if (this.nodT >= 0) {
            this.nodT += dt;
            const t = this.nodT;
            if (t < 1.5) this.nod = 0.9 * (t / 1.5) * (t / 1.5);
            else if (t < 1.9) this.nod = 0.9;
            else { this.nod = 0; this.nodT = -1; this.nextNodAt = this.elapsed + 5 + Math.random() * 4; this.triggerBlink(true); }
          }
        } else if (this.nodT >= 0 || this.nod) { this.nod = 0; this.nodT = -1; this.nextNodAt = this.elapsed + 3; }

        /* molle smorzate di 2° ordine: occhi -> testa -> ciuffo/capelli/fiocco + soft-body busto */
        const gx = stepSpring(this.sGazeX, aimX, 95, 16.5, dt, 1.0);
        const gy = stepSpring(this.sGazeY, aimY + this.nod * 0.5, 95, 16.5, dt, 1.0);
        const prevHx = this.sHeadX.p, prevHy = this.sHeadY.p;
        const hx = stepSpring(this.sHeadX, aimX * 0.85, 32, 10.5, dt, 1.0);
        const hy = stepSpring(this.sHeadY, aimY * 0.75 + this.nod, 32, 10.5, dt, 1.0);
        const headVel = Math.tanh(((hx - prevHx) / Math.max(dt, 0.016)) * 0.45);
        const headVelY = Math.tanh(((hy - prevHy) / Math.max(dt, 0.016)) * 0.45);
        const ah = stepSpring(this.sAhoge, -headVel * 0.85, 125, 8.5, dt, 1.0);
        const hr = stepSpring(this.sHair, -headVel * 0.75, 42, 7.8, dt, 1.0);
        const by = stepSpring(this.sBustY, -breathVel * 0.40 * this.amp - headVelY * 0.85 - Math.abs(headVel) * 0.24, 108, 4.4, dt, 1.0);
        const bx = stepSpring(this.sBustX, -headVel * 0.90, 82, 4.6, dt, 1.0);
        const byR = stepSpring(this.sBustR, by, 98, 4.8, dt, 1.0);
        const rb = stepSpring(this.sRibbon, (breath - 0.45) * 0.65 + by * 0.35, 88, 9.0, dt, 1.0);

        /* curva continua del battito di palpebre (0 -> 1 -> 0 in ~215ms) */
        if (this.blinkPhase >= 0) {
          this.blinkPhase += dt;
          const p = this.blinkPhase;
          if (p < 0.075) this.blink = p / 0.075;
          else if (p < 0.115) this.blink = 1;
          else if (p < 0.215) this.blink = 1 - (p - 0.115) / 0.10;
          else if (this.blinkDbl && p < 0.30) this.blink = 0;
          else if (this.blinkDbl && p < 0.37) this.blink = (p - 0.30) / 0.07;
          else if (this.blinkDbl && p < 0.40) this.blink = 1;
          else if (this.blinkDbl && p < 0.49) this.blink = 1 - (p - 0.40) / 0.09;
          else { this.blink = 0; this.blinkPhase = -1; this.blinkDbl = false; }
        } else {
          this.blink = 0;
        }

        /* labiale morbido con curva sillabica naturale */
        const mRate = this.mouthT > this.mouth ? 18 : 11;
        this.mouth += (this.mouthT - this.mouth) * Math.min(1, dt * mRate);
        if (this.mouth < 0.005) this.mouth = 0;

        if (this.faceMix < 1) this.faceMix = Math.min(1, this.faceMix + dt / 0.16);
        if (this.pat > 0.001) this.pat *= Math.exp(-dt * 4.2); else this.pat = 0;
        /* cenni del parlato: impulso sulla punteggiatura che si spegne da solo (niente metronomo fisso) */
        if (this.talkKick > 0.001) this.talkKick *= Math.exp(-dt * 7); else this.talkKick = 0;
        this.talk += (this.talkKick - this.talk) * Math.min(1, dt * 16);

        if (this.boned) Body.step(dt, { t: this.elapsed, breath, amp: this.amp, lite, hx, hy, tilt: this.tilt, pat: this.pat, talk: this.talk, outfit: this.outfit });

        const facePrevT = this.ensureTex(HANA + 'face-' + this.facePrev + '.webp') || faceT;
        const eyeSrc = eyeAtlasOf(this.face);
        const eyeT = eyeSrc ? this.ensureTex(eyeSrc) : null;
        const mouthT = this.ensureTex(HANA + 'mouth-talk.webp') || this.blank;

        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, bodyT);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, facePrevT);
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, faceT);
        gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, eyeT || this.blank);
        gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, mouthT);

        const u = this.u;
        gl.uniform1f(u.time, this.elapsed % 6283.185);
        gl.uniform2f(u.head, hx, hy);
        gl.uniform1f(u.ahoge, ah);
        gl.uniform1f(u.hair, hr);
        gl.uniform1f(u.ribbon, rb);
        gl.uniform3f(u.bust, bx * this.jiggle, by * this.jiggle, byR * this.jiggle);
        gl.uniform1f(u.breath, breath);
        gl.uniform1f(u.breathAmp, this.amp);
        gl.uniform1f(u.wind, this.wind);
        gl.uniform1f(u.gust, this.gust);
        gl.uniform1f(u.hairOn, this.hairOn);
        gl.uniform1f(u.bones, this.bonesOn);
        if (this.boned) gl.uniform4fv(u.bone, Body.mat);
        gl.uniform1f(u.skirt, oRig.skirt);
        gl.uniform1f(u.ribAmt, oRig.rib);
        gl.uniform1f(u.tilt, this.tilt);
        gl.uniform1f(u.pat, this.pat);
        gl.uniform1f(u.talk, this.talk);
        gl.uniform1f(u.faceMix, this.faceMix);
        /* sospiro, colpo di sonno e stiracchiata abbassano anche le palpebre */
        gl.uniform1f(u.blink, Math.max(this.blink, this.boned ? clamp01(Body.s.pal.p) : 0));
        gl.uniform1f(u.mouthOn, this.mouth);
        gl.uniform1f(u.blush, this.blush);
        gl.uniform2f(u.gaze, gx * m.gaze, gy * m.gaze);
        gl.uniform2f(u.eyeMask, m.eyeL, m.eyeR);
        /* finché l'atlante non è caricato gli occhi restano quelli del disegno (niente sguardo né battito) */
        gl.uniform1f(u.eyeOn, eyeT ? 1 : 0);
        gl.uniform1f(u.useMouthTex, m.mouthTex);
        gl.uniform1f(u.mouthScale, m.mScale);

        gl.drawElements(gl.TRIANGLES, this.idxCount, gl.UNSIGNED_SHORT, 0);
        if (!this.active) {
          this.active = true;
          if (this.host) this.host.classList.add('gl-on');
        }
      }
      this.raf = requestAnimationFrame(this.tick);
    }
  };

  A.Hana = {
    el: null, expr: 'normal', outfit: 'divisa', talkT: null, reactT: null, fadeT: null, mouthCloseT: null, mouthNextAt: 0, lastEmoteAt: 0, tmp: null, mountedDom: false,
    mesh: LiveMesh,
    mount(el) {
      this.el = el; this.mountedDom = false;
      /* precarica tutto in imgCache (condivisa con WebGL LiveMesh), così cambi di espressione/vestito non lampeggiano */
      if (typeof Image !== 'undefined') {
        [...OUTFIT_IDS.map(o => HANA + 'body-' + o + '.webp'), ...Object.keys(EXPR).map(e => HANA + 'face-' + e + '.webp'), HANA + 'eyes-closed.webp', HANA + 'mouth-talk.webp']
          .forEach(src => loadImg(src));
      }
      this.draw(); this.blinkLoop();
    },
    draw() {
      if (!this.el) return;
      const prevO = this.outfit;
      const o = outfitOf(this.tmp || A.S.outfit);
      this.outfit = o;
      if (!this.mountedDom || !this.el.querySelector('.h-body')) {
        this.mountedDom = true;
        this.el.innerHTML = `<div class="h-px"><div class="h-react"><div class="h-body">
          <img class="h-img h-base" src="${HANA}body-${o}.webp" alt="" draggable="false">
          <img class="h-img h-face-prev" src="${HANA}face-${this.expr}.webp" alt="" draggable="false" style="${place(FACE_BOX)}" hidden>
          <img class="h-img h-face" src="${HANA}face-${this.expr}.webp" alt="" draggable="false" style="${place(FACE_BOX)}">
          <img class="h-img h-eyes" src="${HANA}eyes-closed.webp" alt="" draggable="false" style="${place(EYES_BOX)}" hidden>
          <img class="h-img h-mouth" src="${HANA}mouth-talk.webp" alt="" draggable="false" style="${place(MOUTH_BOX)}" hidden>
        </div>
        <canvas class="h-gl" aria-hidden="true"></canvas>
        <svg class="h-fx" viewBox="0 0 ${W} ${H}" aria-hidden="true">${FX_DEFS}<g class="h-fxg"></g></svg></div>
        <div class="h-emotes" aria-hidden="true"></div></div>`;
        LiveMesh.init(this.el.querySelector('.h-gl'), this.el);
      } else {
        const base = this.el.querySelector('.h-base');
        if (base) base.src = HANA + 'body-' + o + '.webp';
      }
      this.el.dataset.outfit = o;
      LiveMesh.setOutfit(o);
      if (prevO && prevO !== o && !reduceMotion()) this.react('joy', 'dondolo');
      this.set(this.expr, true);
    },
    /* vestito temporaneo per le scene della storia (null = torna al vestito scelto) */
    wear(o) { this.tmp = o || null; this.draw(); },
    set(name, force) {
      if (!(name in EXPR)) name = 'normal';
      const prev = this.expr;
      if (!this.el || (!force && name === prev)) { this.expr = name; if (A.ui && A.ui.syncAva) A.ui.syncAva(); return; }
      this.expr = name;
      LiveMesh.setExpr(name, !!force);
      clearTimeout(this.mouthCloseT); this.mouthCloseT = null;
      LiveMesh.blink = 0; LiveMesh.blinkPhase = -1; LiveMesh.mouthT = 0;
      const face = this.el.querySelector('.h-face'), prevEl = this.el.querySelector('.h-face-prev'), fx = this.el.querySelector('.h-fxg');
      clearTimeout(this.fadeT);
      if (face) {
        if (!force && prev !== name && prevEl && !reduceMotion()) {
          prevEl.src = HANA + 'face-' + prev + '.webp';
          prevEl.hidden = false;
          prevEl.classList.remove('out');
          face.classList.add('enter');
          face.src = HANA + 'face-' + name + '.webp';
          void face.offsetWidth;
          face.classList.remove('enter');
          prevEl.classList.add('out');
          this.fadeT = setTimeout(() => { prevEl.hidden = true; prevEl.classList.remove('out'); }, 180);
        } else {
          if (prevEl) { prevEl.hidden = true; prevEl.classList.remove('out'); }
          face.classList.remove('enter');
          face.src = HANA + 'face-' + name + '.webp';
        }
      }
      if (fx) fx.innerHTML = EXPR[name] ? FX[EXPR[name]] : '';
      const eyes = this.el.querySelector('.h-eyes'), mouth = this.el.querySelector('.h-mouth');
      if (eyes) eyes.hidden = true;
      if (mouth) mouth.hidden = true;
      this.el.dataset.expr = name;
      if (!force && prev !== name && AUTO_EMOTE[name] && !reduceMotion()) {
        const now = Date.now();
        if (now - this.lastEmoteAt > 1100) { this.emote(AUTO_EMOTE[name][0], AUTO_EMOTE[name][1]); this.lastEmoteAt = now; }
      }
      /* un battito di palpebre al cambio d'espressione: è naturale e copre la dissolvenza tra i due visi */
      if (!force && prev !== name) this.blink(false);
      if (A.ui && A.ui.syncAva) A.ui.syncAva();
    },
    setPointer(x, y, fromUser) { LiveMesh.setPointer(x, y, fromUser); },
    /* reazioni corporee + impulsi sulle molle di ciuffo/capelli/fiocco.
       kind: joy, recoil, huff, flutter, shiver, droop, nod, pat, right e wrong (risposte); gesture: un gesto preciso; pri: PRI */
    react(kind, gesture, pri) {
      if (!this.el || !fullMotion()) return;
      if (kind !== 'pat' && this.patUntil && Date.now() < this.patUntil) return;
      const r = this.el.querySelector('.h-react');
      if (!r) return;
      const k = kind || REACT[this.expr] || 'nod';
      if (k === 'joy') LiveMesh.impulse(4.5, 1.4, 3.5, 9.2, 2.0);
      else if (k === 'recoil') LiveMesh.impulse(-6.0, -2.0, 4.5, 11.0, -2.4);
      else if (k === 'huff') LiveMesh.impulse(-4.0, -2.2, 1.5, 7.2, -3.8);
      else if (k === 'flutter') LiveMesh.impulse(2.8, 1.2, 2.0, 6.2, 4.6);
      else if (k === 'shiver') LiveMesh.impulse(1.4, 0.8, 1.2, 3.6, 3.2);
      else if (k === 'droop') LiveMesh.impulse(-1.2, -0.5, -0.8, -3.0, 0.8);
      else if (k === 'nod') LiveMesh.impulse(1.4, 0.5, 1.0, 3.2, 0.8);
      /* con le ossa si muove il corpo; senza WebGL resta l'animazione CSS di tutta la figura */
      const pool = gesture ? [gesture] : (k === 'joy' && JOY_BY_EXPR[this.expr]) || REACT_GESTURE[k] || REACT_GESTURE.nod;
      const fresh = pool.length > 1 ? pool.filter(g => g !== this.lastGesture) : pool;
      const id = fresh[Math.floor(Math.random() * fresh.length)];
      if (LiveMesh.gesture(id, pri == null ? PRI.evento : pri)) { this.lastGesture = id; return; }
      const cls = 'r-' + (k === 'right' ? 'joy' : k === 'wrong' ? 'nod' : k);
      clearTimeout(this.reactT);
      r.className = 'h-react';
      void r.offsetWidth;
      r.classList.add(cls);
      this.reactT = setTimeout(() => { r.classList.remove(cls); }, 700);
    },
    /* fumettino emote fluttuante (!, ♥, ✦, ♪) vicino alla testa di Hana */
    emote(sym, tone) {
      if (!this.el || reduceMotion()) return;
      const host = this.el.querySelector('.h-emotes');
      if (!host) return;
      while (host.children.length >= 3) host.firstChild.remove();
      const s = document.createElement('span');
      s.className = 'h-em ' + (tone || 'pink');
      s.textContent = sym;
      host.appendChild(s);
      setTimeout(() => s.remove(), 1200);
    },
    /* carezza sulla testa (headpat) e particelle dal punto toccato */
    pat(clientX, clientY) {
      if (!this.el || reduceMotion()) return;
      if (!fullMotion()) { this.emote('♥', 'pink'); return; }
      this.patUntil = Date.now() + 580;
      LiveMesh.pulsePat();
      this.react('pat', null, PRI.tocco);
      this.emote('♥', 'pink');
      this.spawnTouchFx(clientX, clientY, ['♥', '✦', '♥']);
    },
    /* impulso fisico del busto su tocco diretto o reazione */
    bounceBust(dirX, strength) {
      if (!fullMotion()) return;
      LiveMesh.pulseBust(dirX, strength);
    },
    bustTap(clientX, clientY, dirX) {
      if (!this.el || reduceMotion()) return;
      if (!fullMotion()) { this.emote('!', 'pink'); return; }
      this.patUntil = 0;
      LiveMesh.pulseBust(dirX, 1.05);
      this.react('flutter', 'sobbalzo', PRI.tocco);
      this.patUntil = Date.now() + 480;
      this.emote('!', 'pink');
      this.spawnTouchFx(clientX, clientY, ['♥', '✦']);
    },
    spawnTouchFx(clientX, clientY, syms) {
      if (!this.el || !fullMotion() || typeof this.el.getBoundingClientRect !== 'function') return;
      const host = this.el.querySelector('.h-emotes');
      if (!host) return;
      const rect = this.el.getBoundingClientRect();
      const rx = clientX != null ? ((clientX - rect.left) / (rect.width || 1) * 100) : 50;
      const ry = clientY != null ? ((clientY - rect.top) / (rect.height || 1) * 100) : 22;
      (syms || ['✦', '♥']).forEach((sym, i) => {
        const p = document.createElement('span');
        p.className = 'h-tap';
        p.textContent = sym;
        p.style.left = Math.max(12, Math.min(88, rx + (i - 1) * 9)) + '%';
        p.style.top = Math.max(4, Math.min(68, ry - 2)) + '%';
        p.style.animationDelay = (i * 80) + 'ms';
        host.appendChild(p);
        setTimeout(() => p.remove(), 980);
      });
    },
    /* bocca sincronizzata a ritmo sillabico naturale (~5-6 sillabe/s) su TUTTE le 14 espressioni */
    talk(on) {
      clearInterval(this.talkT); this.talkT = null;
      clearTimeout(this.mouthCloseT); this.mouthCloseT = null;
      this.mouthNextAt = 0;
      LiveMesh.talking = !!on && !reduceMotion();
      if (!on) LiveMesh.mouthT = 0;
      if (this.el) this.el.classList.toggle('talking', !!on && !reduceMotion());
      const m = this.el && this.el.querySelector('.h-mouth');
      if (!m) return;
      if (!on || reduceMotion() || !TALK.includes(this.expr)) { m.hidden = true; return; }
    },
    mouthStep(chunk, openTick) {
      const m = this.el && this.el.querySelector('.h-mouth');
      const now = Date.now();
      if (reduceMotion() || !chunk || /^[.,;:!?…—–-]+$/.test(chunk)) {
        clearTimeout(this.mouthCloseT); this.mouthCloseT = null;
        LiveMesh.mouthT = 0;
        if (m) m.hidden = true;
        this.mouthNextAt = now + 95;
        return;
      }
      if (openTick === false) {
        clearTimeout(this.mouthCloseT); this.mouthCloseT = null;
        LiveMesh.mouthT = 0;
        if (m) m.hidden = true;
        return;
      }
      if (/^\s+$/.test(chunk)) {
        if (now >= this.mouthNextAt - 45) {
          clearTimeout(this.mouthCloseT); this.mouthCloseT = null;
          LiveMesh.mouthT = 0;
          if (m) m.hidden = true;
        }
        return;
      }
      const wide = /[aouàòù]/i.test(chunk);
      const mid = /[eièéì]/i.test(chunk);
      if (!wide && !mid) return;
      if (openTick !== true && now < this.mouthNextAt) return;
      const amp = wide ? 1.0 : 0.62;
      LiveMesh.mouthT = amp;
      if (m) m.hidden = !TALK.includes(this.expr);
      const hold = wide ? 105 : 88;
      this.mouthNextAt = now + (wide ? 165 : 148);
      clearTimeout(this.mouthCloseT);
      this.mouthCloseT = setTimeout(() => {
        LiveMesh.mouthT = 0;
        if (m) m.hidden = true;
      }, hold);
    },
    blink(dbl) {
      if (reduceMotion()) return;
      LiveMesh.triggerBlink(dbl);
      const e = this.el && this.el.querySelector('.h-eyes');
      if (!e || !BLINK.includes(this.expr)) return;
      e.hidden = false;
      setTimeout(() => {
        e.hidden = true;
        if (dbl) setTimeout(() => {
          if (BLINK.includes(this.expr)) { e.hidden = false; setTimeout(() => { e.hidden = true; }, 115); }
        }, 110);
      }, 125);
    },
    blinkLoop() {
      const go = () => {
        this.blink(Math.random() < 0.24);
        setTimeout(go, 2400 + Math.random() * 3400);
      };
      setTimeout(go, 2000);
    },
    bounce() { this.react(); },
    /* cenno sul ritmo della frase: nel WebGL abbassa la testa, altrimenti un piccolo abbassamento di tutta la figura */
    beat(s) {
      if (!this.el || !fullMotion()) return;
      if (LiveMesh.active) { LiveMesh.beat(s); return; }
      const r = this.el.querySelector('.h-react');
      if (!r || !r.style) return;
      r.style.translate = `0 ${(1.2 + 2 * (s || 0.5)).toFixed(1)}px`;
      clearTimeout(this.beatT);
      this.beatT = setTimeout(() => { r.style.translate = ''; }, 140);
    },
    /* Impostazioni › Animazioni cambiata (o «riduci movimento» del sistema): adegua il WebGL e gli effetti in scena */
    applyMotion() {
      const m = motion();
      if (m === 'off') LiveMesh.sleep();
      else if (LiveMesh.gl) LiveMesh.resume();
      else if (this.el && !LiveMesh.failed) LiveMesh.init(this.el.querySelector('.h-gl'), this.el);
      if (m !== 'full') {
        Body.stop();
        LiveMesh.setPointer(0, 0, false);
        const host = this.el && this.el.querySelector('.h-emotes');
        if (host) host.querySelectorAll('.h-tap').forEach(p => p.remove());
      }
    },
    /* miniatura per la pagina Hana: il vestito intero, ritagliato in CSS dal busto in su */
    thumb: o => `<img src="${HANA}body-${outfitOf(o)}.webp" alt="" draggable="false">`
  };

  /* ---------- scenari e atmosfere vive per ciascuno degli 8 sfondi ---------- */
  /* Ogni funzione restituisce il contenuto di un <svg viewBox="0 0 800 500">, così miniature e cartoline
     continuano a funzionare. bar, fuochi e inverno sono pronti per le scene della storia. */
  const SCENE_IDS = ['aula', 'biblio', 'camera', 'tempio', 'sakura', 'bar', 'fuochi', 'inverno'];
  A.SCENE_SVG = {};
  SCENE_IDS.forEach(id => { A.SCENE_SVG[id] = () => `<image href="${SCENE}${id}.webp" x="0" y="0" width="800" height="500" preserveAspectRatio="xMidYMid slice"/>`; });

  const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const AMBIENT = {
    aula: () => '<span class="beam b1"></span><span class="beam b2"></span>' + rep(10, i => `<i class="mote" style="--x:${(8 + i * 9) % 94}%;--y:${14 + (i * 19) % 68}%;--d:${8 + (i % 5) * 2.2}s;--dl:${-(i * 1.3).toFixed(1)}s;--s:${4 + (i % 3) * 2}px"></i>`),
    biblio: () => '<span class="beam b1 soft"></span><span class="beam b2 soft"></span>' + rep(10, i => `<i class="mote warm" style="--x:${(6 + i * 9.5) % 92}%;--y:${12 + (i * 17) % 70}%;--d:${10 + (i % 4) * 2.5}s;--dl:${-(i * 1.7).toFixed(1)}s;--s:${3 + (i % 3) * 2}px"></i>`),
    sakura: () => rep(12, i => {
      const layer = i < 3 ? 'far' : i < 8 ? 'mid' : 'near';
      const dur = layer === 'far' ? 14 + i : layer === 'mid' ? 10 + (i % 4) : 7.5 + (i % 3);
      return `<i class="petal ${layer}" style="--x:${(5 + i * 8.3) % 96}%;--d:${dur}s;--dl:${-(i * 1.4).toFixed(1)}s"></i>`;
    }),
    inverno: () => '<span class="frost"></span>' + rep(16, i => `<i class="flake" style="--x:${(3 + i * 6.3) % 97}%;--d:${7 + (i % 5) * 2}s;--dl:${-(i * 0.9).toFixed(1)}s;--s:${4 + (i % 4) * 2}px;--drift:${(i % 2 ? 1 : -1) * (16 + (i % 4) * 10)}px"></i>`),
    fuochi: () => rep(10, i => `<i class="nstar" style="--x:${(6 + i * 9.4) % 94}%;--y:${6 + (i * 13) % 38}%;--d:${2.4 + (i % 4) * 0.8}s;--dl:${-(i * 0.6).toFixed(1)}s"></i>`)
      + '<span class="fw fw1" style="--x:24%;--y:22%;--c:#ff8db4"></span><span class="fw fw2" style="--x:72%;--y:16%;--c:#ffd166"></span><span class="fw fw3" style="--x:48%;--y:28%;--c:#6ae8d8"></span>',
    bar: () => rep(4, i => `<i class="steam" style="--x:${18 + i * 20}%;--d:${5.5 + i * 0.9}s;--dl:${-(i * 1.4).toFixed(1)}s"></i>`)
      + rep(8, i => `<i class="bokeh" style="--x:${(8 + i * 11.5) % 92}%;--y:${16 + (i * 17) % 62}%;--d:${9 + (i % 4) * 2}s;--dl:${-(i * 1.2).toFixed(1)}s;--s:${14 + (i % 4) * 7}px"></i>`),
    /* lanterne: posizioni in frazioni dell'immagine 1600×900 (l'aggancio all'inquadratura è in CSS) */
    tempio: () => [[0.054, 0.573, 3.1], [0.238, 0.623, 2.6], [0.326, 0.613, 3.7], [0.4275, 0.60, 2.9]]
      .map(([x, y, d], i) => `<i class="lantern" style="--lx:${x};--ly:${y};--d:${d}s;--dl:${-(i * 0.7).toFixed(1)}s"></i>`).join('')
      + rep(10, i =>`<i class="ember" style="--x:${(7 + i * 9.3) % 92}%;--d:${7 + (i % 4) * 1.8}s;--dl:${-(i * 1.1).toFixed(1)}s;--s:${4 + (i % 3) * 2}px"></i>`)
      + rep(4, i => `<i class="petal far" style="--x:${14 + i * 22}%;--d:${13 + i * 1.5}s;--dl:${-(i * 2.3).toFixed(1)}s"></i>`),
    camera: () => '<span class="lamp"></span>' + rep(8, i => `<i class="mote warm" style="--x:${(10 + i * 11) % 90}%;--y:${18 + (i * 15) % 64}%;--d:${11 + (i % 4) * 2}s;--dl:${-(i * 1.5).toFixed(1)}s;--s:${3 + (i % 3) * 2}px"></i>`)
  };
  const todOf = () => {
    const h = A.now ? A.now().getHours() : new Date().getHours();
    return h >= 5 && h < 11 ? 'morning' : h < 17 ? 'day' : h < 20 ? 'sunset' : 'night';
  };
  A.drawScene = (el, over) => {
    if (!el) return;
    const want = over || A.S.bg, id = want in A.SCENE_SVG ? want : 'aula';
    const prev = el.dataset.scene;
    if (prev && prev !== id && !reduceMotion()) {
      el.innerHTML = `<img class="scene-img scene-prev" src="${SCENE}${prev}.webp" alt="" draggable="false"><img class="scene-img scene-in" src="${SCENE}${id}.webp" alt="" draggable="false">`;
      setTimeout(() => { const p = el.querySelector('.scene-prev'); if (p) p.remove(); }, 380);
    } else {
      el.innerHTML = `<img class="scene-img" src="${SCENE}${id}.webp" alt="" draggable="false">`;
    }
    el.dataset.scene = id;
    el.dataset.tod = todOf();
    LiveMesh.setWind(id);
    const amb = typeof document !== 'undefined' && document.getElementById('amb');
    if (amb) {
      amb.dataset.scene = id;
      amb.innerHTML = AMBIENT[id] ? AMBIENT[id]() : '';
    }
  };

  /* ---------- dialogo con effetto macchina da scrivere e cadenza naturale ---------- */
  const EXPRS = Object.keys(EXPR);
  A.parseLine = s => {
    const i = s.indexOf('|');
    const head = i > 0 ? s.slice(0, i) : '';
    return EXPRS.includes(head) ? { e: head, t: s.slice(i + 1) } : { e: null, t: s };
  };
  A.Dlg = {
    q: [], typing: false, full: '', timer: null, choices: null, onEnd: null,
    init(box, text, ch) {
      this.box = box; this.text = text; this.ch = ch;
      box.addEventListener('click', e => { if (e.target.closest('button,input,select,textarea')) return; this.next(); });
      box.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === box) { e.preventDefault(); this.next(); } });
    },
    say(lines, opts = {}) {
      this.q = (Array.isArray(lines) ? lines : [lines]).map(x => A.parseLine(x));
      this.choices = opts.choices || null; this.onEnd = opts.onEnd || null; this.after = opts.after || null;
      this.firstLine = true;
      this.ch.innerHTML = '';
      this.show();
    },
    vars: {},
    fill(t) { let s = A.T(t); for (const k in this.vars) s = s.split('{' + k + '}').join(this.vars[k]); return s; },
    show() {
      const l = this.q.shift();
      if (!l) return;
      /* reazione col corpo solo quando l'emozione cambia (o un cenno sulla prima battuta):
         tre frasi «happy» di fila non devono essere tre salti uguali */
      const prevE = A.Hana.expr, first = this.firstLine;
      this.firstLine = false;
      if (l.e) A.Hana.set(l.e);
      if (l.e && l.e !== prevE) A.Hana.react(REACT[l.e] || 'nod', null, PRI.dialogo);
      else if (first) A.Hana.react('nod', null, PRI.dialogo);
      this.full = this.fill(l.t);
      this.box.classList.toggle('more', this.q.length > 0 || !!this.after);
      clearTimeout(this.timer);
      if (reduceMotion()) { this.text.textContent = this.full; this.done(); return; }
      const len = this.full.length;
      const exprBase = TALK_MS[A.Hana.expr] || 33;
      const base = Math.round(exprBase * (len > 105 ? Math.max(0.76, 105 / len) : 1));
      let i = 0;
      this.typing = true; this.text.textContent = '';
      this.box.classList.add('speaking');
      A.Hana.talk(true);
      const step = () => {
        if (!this.typing) return;
        const ch = this.full.charAt(i);
        const nextCh = this.full.charAt(i + 1);
        const prevCh = i > 0 ? this.full.charAt(i - 1) : '';
        i++;
        this.text.textContent = this.full.slice(0, i);
        A.Hana.mouthStep(ch);
        /* cenni sul ritmo: fine frase, virgole, e ogni tanto l'inizio di una parola */
        if (ch === '.' && prevCh === '.' && nextCh !== '.') A.Hana.beat(0.45);
        else if (ch === '…') A.Hana.beat(0.45);
        else if (/[.!?]/.test(ch) && nextCh !== '.') A.Hana.beat(1);
        else if (/[,;:—–]/.test(ch)) A.Hana.beat(0.55);
        else if (ch === ' ' && Math.random() < 0.18) A.Hana.beat(0.3);
        if (i >= len) { this.done(); return; }
        let delay;
        if (ch === '…') delay = 320;
        else if (ch === '.' && (nextCh === '.' || prevCh === '.')) delay = 135;
        else if (/[.!?]/.test(ch)) delay = nextCh === ' ' ? 295 : 230;
        else if (/[,;:—–]/.test(ch)) delay = 155;
        else if (ch === ' ') delay = Math.round(base * 1.35);
        else delay = Math.round(base * (0.88 + Math.random() * 0.24));
        this.timer = setTimeout(step, delay);
      };
      this.timer = setTimeout(step, 32);
    },
    done() {
      clearTimeout(this.timer); this.typing = false; this.text.textContent = this.full;
      this.box.classList.remove('speaking');
      A.Hana.talk(false);
      if (Math.random() < 0.35) setTimeout(() => A.Hana.blink(false), 180);
      if (!this.q.length) {
        if (this.choices) this.renderChoices();
        if (this.onEnd) { const f = this.onEnd; this.onEnd = null; f(); }
      }
    },
    renderChoices() {
      this.ch.innerHTML = '';
      this.choices.forEach((c, idx) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = c.primary ? 'choice primary' : 'choice'; b.textContent = c.label;
        b.style.setProperty('--ci', String(idx));
        b.addEventListener('click', () => { this.ch.innerHTML = ''; this.choices = null; c.fn(); });
        this.ch.appendChild(b);
      });
    },
    next() {
      if (this.typing) { this.done(); return; }
      if (this.q.length) this.show();
      else if (this.after && !this.choices) { const f = this.after; this.after = null; this.box.classList.remove('more'); f(); }
    }
  };
})();
