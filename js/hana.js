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
    normal:    { speed: 1.50, amp: 1.00, tilt:  0.000, blush: 0.00, eyeL: 1, eyeR: 1, gaze: 1.00, ry: 0.072, eyeTex: 1, mouthTex: 1, mScale: 1.00 },
    calm:      { speed: 1.32, amp: 0.90, tilt:  0.004, blush: 0.00, eyeL: 0, eyeR: 0, gaze: 0.00, ry: 0.060, eyeTex: 0, mouthTex: 1, mScale: 1.00 },
    happy:     { speed: 1.95, amp: 1.22, tilt:  0.012, blush: 0.12, eyeL: 0, eyeR: 0, gaze: 0.00, ry: 0.060, eyeTex: 0, mouthTex: 0, mScale: 0.45 },
    proud:     { speed: 1.80, amp: 1.18, tilt:  0.015, blush: 0.08, eyeL: 1, eyeR: 1, gaze: 0.80, ry: 0.056, eyeTex: 0, mouthTex: 0, mScale: 0.95 },
    love:      { speed: 1.48, amp: 1.15, tilt: -0.018, blush: 0.55, eyeL: 1, eyeR: 1, gaze: 1.00, ry: 0.074, eyeTex: 0, mouthTex: 0, mScale: 0.85 },
    shy:       { speed: 1.22, amp: 1.25, tilt: -0.026, blush: 0.65, eyeL: 1, eyeR: 1, gaze: 0.78, ry: 0.052, eyeTex: 0, mouthTex: 0, mScale: 0.90 },
    heated:    { speed: 1.25, amp: 1.55, tilt:  0.022, blush: 0.85, eyeL: 1, eyeR: 1, gaze: 0.82, ry: 0.054, eyeTex: 0, mouthTex: 0, mScale: 0.90 },
    sleepy:    { speed: 1.05, amp: 1.35, tilt:  0.028, blush: 0.00, eyeL: 1, eyeR: 1, gaze: 0.55, ry: 0.048, eyeTex: 0, mouthTex: 0, mScale: 0.45 },
    pout:      { speed: 1.72, amp: 0.95, tilt: -0.030, blush: 0.18, eyeL: 1, eyeR: 1, gaze: 0.35, ry: 0.062, eyeTex: 0, mouthTex: 0, mScale: 0.70 },
    worried:   { speed: 1.85, amp: 0.92, tilt: -0.016, blush: 0.00, eyeL: 1, eyeR: 1, gaze: 0.90, ry: 0.068, eyeTex: 0, mouthTex: 0, mScale: 0.80 },
    teary:     { speed: 1.60, amp: 0.88, tilt: -0.020, blush: 0.12, eyeL: 1, eyeR: 1, gaze: 0.95, ry: 0.074, eyeTex: 0, mouthTex: 0, mScale: 0.85 },
    surprised: { speed: 2.15, amp: 1.25, tilt:  0.006, blush: 0.06, eyeL: 1, eyeR: 1, gaze: 1.05, ry: 0.102, eyeTex: 0, mouthTex: 0, mScale: 0.45 },
    focus:     { speed: 1.18, amp: 0.65, tilt:  0.002, blush: 0.00, eyeL: 1, eyeR: 1, gaze: 0.90, ry: 0.066, eyeTex: 0, mouthTex: 0, mScale: 0.95 },
    wink:      { speed: 1.70, amp: 1.08, tilt:  0.022, blush: 0.18, eyeL: 0, eyeR: 1, gaze: 1.00, ry: 0.074, eyeTex: 0, mouthTex: 0, mScale: 0.45 }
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
  const GRID_C = 64, GRID_R = 96, RIG_S = 4;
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
    float rstep(float hi, float lo, float x) { return 1.0 - smoothstep(lo, hi, x); }
    void main() {
      vUv = aUv;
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

      /* 2. Rotazione rigida morbida dal bacino (zero shear su braccia e busto) */
      float bodyMask = rstep(0.86, 0.46, v);
      vec2 hip = vec2(0.0, (0.5 - 0.88) * 2.0);
      float bAng = (sin(uTime * 0.82) * 0.005 - uHead.x * 0.007) * bodyMask;
      float cb = cos(bAng), sb = sin(bAng);
      vec2 brel = p - hip;
      brel.x *= asp;
      vec2 brot = vec2(brel.x * cb - brel.y * sb, brel.x * sb + brel.y * cb);
      brot.x /= asp;
      p = hip + brot;

      /* 3. Testa: inclinazione dal collo + parallasse 3D Live2D su 3 piani (viso avanti, capelli dietro opposti) */
      float headMask = rstep(0.35, 0.25, v);
      vec2 neck = vec2(0.0, (0.5 - 0.31) * 2.0);
      float angle = (uTilt + sin(uTime * 0.72) * 0.010 - uHead.x * 0.016 + uPat * 0.044) * headMask;
      float ca = cos(angle), sa = sin(angle);
      vec2 rel = p - neck;
      rel.x *= asp;
      vec2 rot = vec2(rel.x * ca - rel.y * sa, rel.x * sa + rel.y * ca);
      rot.x /= asp;
      p = neck + rot;
      p.y += (-uHead.y * 0.006 - uPat * 0.014 - uTalk * 0.007) * headMask;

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

      gl_Position = vec4(p, 0.0, 1.0);
    }`;
  const FS_SRC = `
    precision mediump float;
    varying vec2 vUv;
    uniform sampler2D uBody;
    uniform sampler2D uFacePrev;
    uniform sampler2D uFace;
    uniform sampler2D uEyes;
    uniform sampler2D uMouth;
    uniform float uShimmer;
    uniform float uFaceMix;
    uniform float uBlink;
    uniform float uMouthOn;
    uniform float uBlush;
    uniform vec2 uGaze;
    uniform vec2 uEyeMask;
    uniform float uEyeRy;
    uniform float uUseEyeTex;
    uniform float uUseMouthTex;
    uniform float uMouthScale;
    uniform vec4 uFaceBox;
    uniform vec4 uEyesBox;
    uniform vec4 uMouthBox;

    vec4 over(vec4 dst, vec4 src) { return src + dst * (1.0 - src.a); }
    bool inside(vec2 uv, vec4 b) { return uv.x >= b.x && uv.x <= b.z && uv.y >= b.y && uv.y <= b.w; }
    float rstep(float hi, float lo, float x) { return 1.0 - smoothstep(lo, hi, x); }

    /* eye-tracking pupille verdi + riflesso vivo + battito palpebre universale dentro la sclera */
    vec4 applyEye(vec2 fuv, vec4 cur, vec2 ctr, vec2 rad, vec2 gaze, float blinkAmt, float procBlink) {
      vec2 rel = (fuv - ctr) / rad;
      float d = length(rel);
      if (d > 1.12) return cur;

      float notSkin = 1.0 - smoothstep(0.045, 0.12, cur.r - cur.g);
      float isEm = smoothstep(0.01, 0.045, cur.g - cur.r);
      float lum = max(cur.r, max(cur.g, cur.b));
      float notLash = max(smoothstep(0.18, 0.34, lum), isEm);
      float interior = rstep(1.02, 0.74, d) * notSkin * notLash;

      vec4 outCol = cur;
      if (interior > 0.01 && (abs(gaze.x) > 0.002 || abs(gaze.y) > 0.002)) {
        vec2 gOff = gaze * vec2(0.032, 0.017);
        vec4 sh = texture2D(uFace, clamp(fuv - gOff, 0.002, 0.998));
        float shSkin = smoothstep(0.055, 0.13, sh.r - sh.g);
        float shEm = smoothstep(0.01, 0.045, sh.g - sh.r);
        float shLum = max(sh.r, max(sh.g, sh.b));
        float shLash = (1.0 - smoothstep(0.16, 0.30, shLum)) * (1.0 - shEm);
        float bad = clamp(max(shSkin, shLash), 0.0, 1.0);
        vec3 safeSclera = mix(vec3(0.78, 0.80, 0.86), vec3(0.95, 0.95, 0.97), smoothstep(-0.65, 0.25, rel.y));
        vec3 moved = mix(sh.rgb, safeSclera, bad * 0.92);
        outCol.rgb = mix(cur.rgb, moved, interior);
      }

      /* riflesso cristallino vivo sulla pupilla (segue la luce e brilla piano) */
      if (interior > 0.15 && blinkAmt < 0.7) {
        vec2 glPos = ctr + gaze * vec2(0.028, 0.014) + vec2(-0.015, -0.011);
        float gd = length((fuv - glPos) / vec2(0.015, 0.014));
        float glint = rstep(1.0, 0.1, gd) * interior * (1.0 - blinkAmt) * 0.26 * uShimmer;
        outCol.rgb = clamp(outCol.rgb + vec3(0.95, 1.0, 0.98) * glint, 0.0, 1.0);
      }

      /* battito di palpebre procedurale per tutte le espressioni senza eyes-closed.webp */
      if (procBlink > 0.5 && blinkAmt > 0.01) {
        float lidMask = rstep(1.04, 0.58, d) * notSkin;
        float topY = ctr.y - rad.y * 0.95;
        float closeY = ctr.y + rad.y * 0.42;
        float lidEdge = mix(topY, closeY, blinkAmt);
        float cover = rstep(lidEdge + 0.016, lidEdge - 0.010, fuv.y) * lidMask;
        float dl = (fuv.y - lidEdge) / 0.013;
        float lashLine = exp(-dl * dl) * rstep(0.96, 0.30, abs(rel.x)) * lidMask * smoothstep(0.08, 0.35, blinkAmt);
        vec3 lidSkin = vec3(0.96, 0.81, 0.75);
        vec3 lashDark = vec3(0.17, 0.10, 0.12);
        outCol.rgb = mix(outCol.rgb, lidSkin, cover * 0.94);
        outCol.rgb = mix(outCol.rgb, lashDark, lashLine * 0.88);
      }
      return outCol;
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
        float procBlink = 1.0 - uUseEyeTex;
        if (uEyeMask.x > 0.5) fRaw = applyEye(fuv, fRaw, vec2(0.268, 0.492), vec2(0.132, uEyeRy), uGaze, uBlink, procBlink);
        if (uEyeMask.y > 0.5) fRaw = applyEye(fuv, fRaw, vec2(0.742, 0.436), vec2(0.142, uEyeRy * 1.06), uGaze, uBlink, procBlink);
        if (uUseMouthTex < 0.5 && uMouthOn > 0.02) fRaw = applyMouth(fuv, fRaw, uMouthOn, uMouthScale);
        vec4 fNew = vec4(min(fRaw.rgb, vec3(fRaw.a)), fRaw.a);
        vec4 fCol = uFaceMix < 0.999 ? mix(texture2D(uFacePrev, fuv), fNew, uFaceMix) : fNew;
        col = over(col, fCol);
      }
      if (uUseEyeTex > 0.5 && uBlink > 0.01 && inside(vUv, uEyesBox)) {
        vec2 euv = (vUv - uEyesBox.xy) / (uEyesBox.zw - uEyesBox.xy);
        float wipe = rstep(uBlink + 0.16, uBlink - 0.16, euv.y) * smoothstep(0.0, 0.28, uBlink);
        vec4 ec = texture2D(uEyes, euv) * wipe;
        col = over(col, ec);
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
    rig: RIG, outfitRig: OUTFIT_RIG, rigState: '', hairW: new Map(), fallbackW: null, wbo: null, wKey: '', hairOn: 0, gust: 0.5,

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
      this.tex.clear(); this.prog = null; this.wbo = null; this.blank = null;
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

      /* griglia 64x96 in coordinate UV (0..1): abbastanza fitta da seguire le ciocche senza trascinare braccia e maniche */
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
        gust: ul('uGust'), hairOn: ul('uHairOn'), skirt: ul('uSkirt'), ribAmt: ul('uRibAmt'),
        body: ul('uBody'), facePrev: ul('uFacePrev'), face: ul('uFace'), eyes: ul('uEyes'), mouth: ul('uMouth'),
        shimmer: ul('uShimmer'), faceMix: ul('uFaceMix'), blink: ul('uBlink'), mouthOn: ul('uMouthOn'), blush: ul('uBlush'),
        gaze: ul('uGaze'), eyeMask: ul('uEyeMask'), eyeRy: ul('uEyeRy'),
        useEyeTex: ul('uUseEyeTex'), useMouthTex: ul('uUseMouthTex'), mouthScale: ul('uMouthScale'),
        faceBox: ul('uFaceBox'), eyesBox: ul('uEyesBox'), mouthBox: ul('uMouthBox')
      };
      gl.uniform1i(this.u.body, 0); gl.uniform1i(this.u.facePrev, 1); gl.uniform1i(this.u.face, 2);
      gl.uniform1i(this.u.eyes, 3); gl.uniform1i(this.u.mouth, 4);
      const boxU = b => [b[0] / W, b[1] / H, b[2] / W, b[3] / H];
      gl.uniform4fv(this.u.faceBox, boxU(FACE_BOX));
      gl.uniform4fv(this.u.eyesBox, boxU(EYES_BOX));
      gl.uniform4fv(this.u.mouthBox, boxU(MOUTH_BOX));
      gl.clearColor(0, 0, 0, 0);

      this.fit();
      this.ensureTex(HANA + 'eyes-closed.webp');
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
        } catch (e) { this.rigState = 'fail'; }
        this.wKey = '';
      };
      if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 1500 }); else setTimeout(run, 60);
    },

    setOutfit(o) { this.outfit = o; this.ensureTex(HANA + 'body-' + o + '.webp'); },
    setExpr(e, instant) {
      if (e !== this.face) {
        this.facePrev = instant ? e : this.face;
        this.face = e;
        this.faceMix = instant ? 1 : 0;
      }
      this.ensureTex(HANA + 'face-' + e + '.webp');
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
        }
        /* il vento sui capelli parte piano solo quando i pesi sono pronti (niente scatto al passaggio) */
        const ready = this.rigState === 'done' || this.rigState === 'fail';
        this.hairOn += ((ready ? 1 : 0) - this.hairOn) * Math.min(1, dt * 1.6);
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
        const aimX = lite ? 0 : idle ? (this.tx * 0.25 + this.saccX) : this.tx;
        const aimY = lite ? 0 : idle ? (this.ty * 0.25 + this.saccY) : this.ty;

        /* sleepy: cenno assonnato ogni 5-9 s (la testa cala piano, poi si rialza di scatto con un doppio battito) */
        if (this.face === 'sleepy' && !lite) {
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

        const facePrevT = this.ensureTex(HANA + 'face-' + this.facePrev + '.webp') || faceT;
        const eyesT = this.ensureTex(HANA + 'eyes-closed.webp') || this.blank;
        const mouthT = this.ensureTex(HANA + 'mouth-talk.webp') || this.blank;

        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, bodyT);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, facePrevT);
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, faceT);
        gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, eyesT);
        gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, mouthT);

        const u = this.u;
        gl.uniform1f(u.time, this.elapsed % 6283.185);
        gl.uniform1f(u.shimmer, 0.75 + 0.25 * Math.sin(this.elapsed * 2.8));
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
        gl.uniform1f(u.skirt, oRig.skirt);
        gl.uniform1f(u.ribAmt, oRig.rib);
        gl.uniform1f(u.tilt, this.tilt);
        gl.uniform1f(u.pat, this.pat);
        gl.uniform1f(u.talk, this.talk);
        gl.uniform1f(u.faceMix, this.faceMix);
        gl.uniform1f(u.blink, this.blink);
        gl.uniform1f(u.mouthOn, this.mouth);
        gl.uniform1f(u.blush, this.blush);
        gl.uniform2f(u.gaze, gx * m.gaze, gy * m.gaze);
        gl.uniform2f(u.eyeMask, m.eyeL, m.eyeR);
        gl.uniform1f(u.eyeRy, m.ry);
        gl.uniform1f(u.useEyeTex, m.eyeTex);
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
      if (prevO && prevO !== o && !reduceMotion()) this.react('joy');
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
    /* reazioni corporee differenziate per emozione + impulsi sulle molle di ciuffo/capelli/fiocco */
    react(kind) {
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
      const cls = 'r-' + k;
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
      this.react('pat');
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
      this.react('flutter');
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
      if (l.e && l.e !== prevE) A.Hana.react(REACT[l.e] || 'nod');
      else if (first) A.Hana.react('nod');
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
