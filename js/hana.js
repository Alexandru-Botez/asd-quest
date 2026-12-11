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
  const reduceMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  /* ---------- Tier 2: WebGL Live-Illustration Mesh (zero dipendenze, fallback DOM trasparente) ---------- */
  const MESH_MOOD = {
    normal:    { speed: 1.50, amp: 1.00, tilt:  0.000, blush: 0.00 },
    calm:      { speed: 1.32, amp: 0.90, tilt:  0.004, blush: 0.00 },
    happy:     { speed: 1.95, amp: 1.22, tilt:  0.012, blush: 0.12 },
    proud:     { speed: 1.80, amp: 1.18, tilt:  0.015, blush: 0.08 },
    love:      { speed: 1.48, amp: 1.15, tilt: -0.018, blush: 0.55 },
    shy:       { speed: 1.58, amp: 1.05, tilt: -0.026, blush: 0.65 },
    heated:    { speed: 1.25, amp: 1.55, tilt:  0.022, blush: 0.85 },
    sleepy:    { speed: 1.05, amp: 1.35, tilt:  0.028, blush: 0.00 },
    pout:      { speed: 1.72, amp: 0.95, tilt: -0.030, blush: 0.18 },
    worried:   { speed: 1.85, amp: 0.92, tilt: -0.016, blush: 0.00 },
    teary:     { speed: 1.60, amp: 0.88, tilt: -0.020, blush: 0.12 },
    surprised: { speed: 2.15, amp: 1.25, tilt:  0.006, blush: 0.06 },
    focus:     { speed: 1.18, amp: 0.65, tilt:  0.002, blush: 0.00 },
    wink:      { speed: 1.70, amp: 1.08, tilt:  0.022, blush: 0.18 }
  };
  const SCENE_WIND = {
    aula: 0.95, biblio: 0.62, camera: 0.68, bar: 0.74,
    tempio: 1.35, fuochi: 1.30, sakura: 1.55, inverno: 1.65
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

  const VS_SRC = `
    attribute vec2 aUv;
    varying vec2 vUv;
    uniform float uTime;
    uniform vec2 uMouse;
    uniform vec2 uVel;
    uniform float uBreath;
    uniform float uBreathAmp;
    uniform float uWind;
    uniform float uTilt;
    uniform float uPat;
    uniform float uTalk;
    void main() {
      vUv = aUv;
      float u = aUv.x;
      float v = aUv.y;
      float asp = 1024.0 / 1536.0;
      vec2 p = vec2((u - 0.5) * 2.0, (0.5 - v) * 2.0);

      float upperMask = smoothstep(0.66, 0.28, v);
      p.y += uBreath * 0.009 * uBreathAmp * upperMask;

      vec2 chestD = vec2((u - 0.47) / 0.20, (v - 0.45) / 0.13);
      float chestMask = exp(-dot(chestD, chestD) * 1.5);
      p.x += (u - 0.47) * uBreath * 0.016 * uBreathAmp * chestMask;
      p.y += (0.45 - v) * uBreath * 0.014 * uBreathAmp * chestMask;

      /* rotazione rigida morbida dal bacino (nessuno shear laterale sul busto o sulle braccia) */
      float bodyMask = smoothstep(0.86, 0.46, v);
      vec2 hip = vec2(0.0, (0.5 - 0.88) * 2.0);
      float bAng = (sin(uTime * 0.82) * 0.005 - uMouse.x * 0.007) * bodyMask;
      float cb = cos(bAng), sb = sin(bAng);
      vec2 brel = p - hip;
      brel.x *= asp;
      vec2 brot = vec2(brel.x * cb - brel.y * sb, brel.x * sb + brel.y * cb);
      brot.x /= asp;
      p = hip + brot;

      /* inclinazione naturale della testa dal collo (nessuno spostamento orizzontale che deforma il collo) */
      float headMask = smoothstep(0.35, 0.25, v);
      vec2 neck = vec2(0.0, (0.5 - 0.31) * 2.0);
      float angle = (uTilt + sin(uTime * 0.72) * 0.010 - uMouse.x * 0.014 + uPat * 0.042) * headMask;
      float ca = cos(angle), sa = sin(angle);
      vec2 rel = p - neck;
      rel.x *= asp;
      vec2 rot = vec2(rel.x * ca - rel.y * sa, rel.x * sa + rel.y * ca);
      rot.x /= asp;
      p = neck + rot;
      p.y += (-uMouse.y * 0.005 - uPat * 0.014 + uTalk * 0.006) * headMask;

      /* ciuffo (ahoge) elastico e reattivo ma sempre contenuto */
      float ahogeMask = smoothstep(0.115, 0.065, v) * smoothstep(0.28, 0.38, u) * smoothstep(0.58, 0.48, u);
      float ahogeWave = sin(uTime * 3.1) * 0.012 * uWind + sin(uTime * 5.8) * 0.004 + uPat * sin(uTime * 16.0) * 0.020 - uVel.x * 0.016;
      p.x += ahogeWave * ahogeMask;
      p.y += (cos(uTime * 3.1) * 0.005 + uPat * 0.010) * ahogeMask;

      /* capelli lunghi a destra (solo oltre il braccio u > 0.68) e ciocche alte a sinistra (sopra la spalla v < 0.38) */
      float hairR = smoothstep(0.68, 0.77, u) * smoothstep(0.18, 0.32, v) * smoothstep(0.75, 0.62, v);
      float waveR = sin(uTime * 1.9 - v * 7.2) * 0.010 * uWind + sin(uTime * 3.0 - v * 11.5 + 1.1) * 0.003 * uWind - uVel.x * 0.012;
      p.x += waveR * hairR;
      p.y += cos(uTime * 1.9 - v * 6.0) * 0.0025 * uWind * hairR;

      float hairL = smoothstep(0.36, 0.28, u) * smoothstep(0.14, 0.22, v) * smoothstep(0.40, 0.30, v);
      float waveL = sin(uTime * 1.8 - v * 7.0 + 0.7) * 0.007 * uWind - uVel.x * 0.007;
      p.x += waveL * hairL;

      /* leggera brezza sul fondo della gonna/vestito (al centro, braccia e mani ferme) */
      float skirtMask = smoothstep(0.68, 0.80, v) * smoothstep(0.89, 0.81, v) * smoothstep(0.28, 0.36, u) * smoothstep(0.70, 0.62, u);
      p.x += sin(uTime * 1.45 - u * 4.5) * 0.005 * uWind * skirtMask;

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
    uniform float uFaceMix;
    uniform float uBlink;
    uniform float uMouthOn;
    uniform float uBlush;
    uniform vec4 uFaceBox;
    uniform vec4 uEyesBox;
    uniform vec4 uMouthBox;
    vec4 pm(vec4 c) { return vec4(c.rgb * c.a, c.a); }
    vec4 over(vec4 dst, vec4 src) { return src + dst * (1.0 - src.a); }
    bool inside(vec2 uv, vec4 b) { return uv.x >= b.x && uv.x <= b.z && uv.y >= b.y && uv.y <= b.w; }
    void main() {
      vec4 col = pm(texture2D(uBody, vUv));
      if (inside(vUv, uFaceBox)) {
        vec2 fuv = (vUv - uFaceBox.xy) / (uFaceBox.zw - uFaceBox.xy);
        vec4 fNew = pm(texture2D(uFace, fuv));
        vec4 fCol = uFaceMix < 0.999 ? mix(pm(texture2D(uFacePrev, fuv)), fNew, uFaceMix) : fNew;
        col = over(col, fCol);
      }
      if (uBlink > 0.5 && inside(vUv, uEyesBox)) {
        vec2 euv = (vUv - uEyesBox.xy) / (uEyesBox.zw - uEyesBox.xy);
        col = over(col, pm(texture2D(uEyes, euv)));
      }
      if (uMouthOn > 0.5 && inside(vUv, uMouthBox)) {
        vec2 muv = (vUv - uMouthBox.xy) / (uMouthBox.zw - uMouthBox.xy);
        col = over(col, pm(texture2D(uMouth, muv)));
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
    blink: 0, mouth: 0, talking: false,
    tx: 0, ty: 0, mx: 0, my: 0, vx: 0, vy: 0,
    windT: 0.95, wind: 0.95,
    speed: 1.5, amp: 1, tilt: 0, blush: 0,
    pat: 0, talk: 0, phase: 0, elapsed: 0, lastT: 0,
    cw: 0, ch: 0,

    init(canvas, host) {
      if (this.failed || reduceMotion() || !canvas || typeof canvas.getContext !== 'function' || typeof requestAnimationFrame !== 'function') return false;
      this.canvas = canvas; this.host = host;
      const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' })
        || canvas.getContext('experimental-webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
      if (!gl) { this.failed = true; return false; }
      this.gl = gl;

      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { gl.deleteShader(s); return null; }
        return s;
      };
      const vs = compile(gl.VERTEX_SHADER, VS_SRC), fs = compile(gl.FRAGMENT_SHADER, FS_SRC);
      if (!vs || !fs) { this.disable(); return false; }
      const prog = gl.createProgram();
      gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { this.disable(); return false; }
      this.prog = prog;
      gl.useProgram(prog);

      /* griglia 28x42 in coordinate UV (0..1) per deformazioni fluide su capelli, petto, collo e gonna */
      const cols = 28, rows = 42;
      const verts = new Float32Array((cols + 1) * (rows + 1) * 2);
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
      const ibo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

      /* texture vuota 1x1 trasparente per evitare warning WebGL durante il precaricamento */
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
        time: ul('uTime'), mouse: ul('uMouse'), vel: ul('uVel'), breath: ul('uBreath'),
        breathAmp: ul('uBreathAmp'), wind: ul('uWind'), tilt: ul('uTilt'), pat: ul('uPat'), talk: ul('uTalk'),
        body: ul('uBody'), facePrev: ul('uFacePrev'), face: ul('uFace'), eyes: ul('uEyes'), mouth: ul('uMouth'),
        faceMix: ul('uFaceMix'), blink: ul('uBlink'), mouthOn: ul('uMouthOn'), blush: ul('uBlush'),
        faceBox: ul('uFaceBox'), eyesBox: ul('uEyesBox'), mouthBox: ul('uMouthBox')
      };
      gl.uniform1i(this.u.body, 0); gl.uniform1i(this.u.facePrev, 1); gl.uniform1i(this.u.face, 2);
      gl.uniform1i(this.u.eyes, 3); gl.uniform1i(this.u.mouth, 4);
      const boxU = b => [b[0] / W, b[1] / H, b[2] / W, b[3] / H];
      gl.uniform4fv(this.u.faceBox, boxU(FACE_BOX));
      gl.uniform4fv(this.u.eyesBox, boxU(EYES_BOX));
      gl.uniform4fv(this.u.mouthBox, boxU(MOUTH_BOX));
      gl.clearColor(0, 0, 0, 0);

      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.pause(); if (this.host) this.host.classList.remove('gl-on'); this.active = false; });
      if (typeof document !== 'undefined' && document.addEventListener) {
        document.addEventListener('visibilitychange', () => { if (document.hidden) this.pause(); else this.resume(); });
      }
      if (typeof matchMedia === 'function') {
        const mq = matchMedia('(prefers-reduced-motion: reduce)');
        if (mq && mq.addEventListener) mq.addEventListener('change', () => { if (reduceMotion()) this.disable(); });
      }
      this.ensureTex(HANA + 'eyes-closed.webp');
      this.ensureTex(HANA + 'mouth-talk.webp');
      this.resume();
      return true;
    },

    ensureTex(src) {
      if (!this.gl || this.failed) return null;
      if (this.tex.has(src)) return this.tex.get(src);
      loadImg(src, img => {
        if (!this.gl || this.failed || this.tex.has(src)) return;
        const gl = this.gl, t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        try {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        } catch (e) {
          gl.deleteTexture(t);
          this.disable();
          return;
        }
        this.tex.set(src, t);
      });
      return null;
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
    setPointer(x, y) { this.tx = x; this.ty = y; },
    pulsePat() { this.pat = 1; },
    pause() { if (this.raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(this.raf); this.raf = 0; },
    resume() {
      if (this.failed || !this.gl || this.raf || reduceMotion() || (typeof document !== 'undefined' && document.hidden)) return;
      this.lastT = typeof performance !== 'undefined' ? performance.now() : Date.now();
      this.raf = requestAnimationFrame(t => this.frame(t));
    },
    disable() {
      this.failed = true; this.active = false; this.pause();
      if (this.host) this.host.classList.remove('gl-on');
    },

    frame(now) {
      this.raf = 0;
      if (this.failed || !this.gl || reduceMotion() || (typeof document !== 'undefined' && document.hidden)) return;
      const dt = Math.min(0.05, Math.max(0.004, (now - this.lastT) / 1000));
      this.lastT = now;
      this.elapsed += dt;

      const gl = this.gl, c = this.canvas;
      const dpr = Math.min(typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1, 2);
      const rw = Math.max(1, Math.round((c.clientWidth || 0) * dpr));
      const rh = Math.max(1, Math.round((c.clientHeight || 0) * dpr));
      if (rw > 4 && rh > 4 && (rw !== this.cw || rh !== this.ch)) {
        c.width = this.cw = rw; c.height = this.ch = rh;
        gl.viewport(0, 0, rw, rh);
      }

      const bodyT = this.ensureTex(HANA + 'body-' + this.outfit + '.webp');
      const faceT = this.ensureTex(HANA + 'face-' + this.face + '.webp');
      if (bodyT && faceT && rw > 4 && rh > 4) {
        const k = Math.min(1, dt * 3.8);
        const m = MESH_MOOD[this.face] || MESH_MOOD.normal;
        this.speed += (m.speed - this.speed) * Math.min(1, dt * 4);
        this.amp += (m.amp - this.amp) * Math.min(1, dt * 4);
        this.tilt += (m.tilt - this.tilt) * Math.min(1, dt * 4.5);
        this.blush += (m.blush - this.blush) * Math.min(1, dt * 4);
        this.wind += (this.windT - this.wind) * Math.min(1, dt * 2.5);
        this.phase += dt * this.speed;
        const breath = Math.pow(0.5 - 0.5 * Math.cos(this.phase), 1.35);

        const prevMx = this.mx, prevMy = this.my;
        this.mx += (this.tx - this.mx) * k;
        this.my += (this.ty - this.my) * k;
        const rawVx = (this.mx - prevMx) / Math.max(dt, 0.016);
        const rawVy = (this.my - prevMy) / Math.max(dt, 0.016);
        const instVx = Math.tanh(rawVx * 0.35);
        const instVy = Math.tanh(rawVy * 0.35);
        this.vx += (instVx - this.vx) * Math.min(1, dt * 4.5);
        this.vy += (instVy - this.vy) * Math.min(1, dt * 4.5);

        if (this.faceMix < 1) this.faceMix = Math.min(1, this.faceMix + dt / 0.16);
        if (this.pat > 0.001) this.pat *= Math.exp(-dt * 4.2); else this.pat = 0;
        const talkGoal = this.talking ? (0.5 + 0.5 * Math.sin(this.elapsed * 14)) : 0;
        this.talk += (talkGoal - this.talk) * Math.min(1, dt * 12);

        const facePrevT = this.ensureTex(HANA + 'face-' + this.facePrev + '.webp') || faceT;
        const eyesT = this.tex.get(HANA + 'eyes-closed.webp') || this.blank;
        const mouthT = this.tex.get(HANA + 'mouth-talk.webp') || this.blank;

        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, bodyT);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, facePrevT);
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, faceT);
        gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, eyesT);
        gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, mouthT);

        const u = this.u;
        gl.uniform1f(u.time, this.elapsed);
        gl.uniform2f(u.mouse, this.mx, this.my);
        gl.uniform2f(u.vel, this.vx, this.vy);
        gl.uniform1f(u.breath, breath);
        gl.uniform1f(u.breathAmp, this.amp);
        gl.uniform1f(u.wind, this.wind);
        gl.uniform1f(u.tilt, this.tilt);
        gl.uniform1f(u.pat, this.pat);
        gl.uniform1f(u.talk, this.talk);
        gl.uniform1f(u.faceMix, this.faceMix);
        gl.uniform1f(u.blink, this.blink);
        gl.uniform1f(u.mouthOn, this.mouth);
        gl.uniform1f(u.blush, this.blush);

        gl.drawElements(gl.TRIANGLES, this.idxCount, gl.UNSIGNED_SHORT, 0);
        if (!this.active) {
          this.active = true;
          if (this.host) this.host.classList.add('gl-on');
        }
      }
      this.raf = requestAnimationFrame(t => this.frame(t));
    }
  };

  A.Hana = {
    el: null, expr: 'normal', outfit: 'divisa', talkT: null, reactT: null, fadeT: null, lastEmoteAt: 0, tmp: null, mountedDom: false,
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
      LiveMesh.blink = 0; LiveMesh.mouth = 0;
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
      if (A.ui && A.ui.syncAva) A.ui.syncAva();
    },
    setPointer(x, y) { LiveMesh.setPointer(x, y); },
    /* reazioni corporee differenziate per emozione (non un solo salto uguale) */
    react(kind) {
      if (!this.el || reduceMotion()) return;
      if (kind !== 'pat' && this.patUntil && Date.now() < this.patUntil) return;
      const r = this.el.querySelector('.h-react');
      if (!r) return;
      const cls = 'r-' + (kind || REACT[this.expr] || 'nod');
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
      this.patUntil = Date.now() + 580;
      LiveMesh.pulsePat();
      this.react('pat');
      this.emote('♥', 'pink');
      this.spawnTouchFx(clientX, clientY, ['♥', '✦', '♥']);
    },
    spawnTouchFx(clientX, clientY, syms) {
      if (!this.el || reduceMotion() || typeof this.el.getBoundingClientRect !== 'function') return;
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
    /* bocca sincronizzata con le vocali e ritmo della voce durante la macchina da scrivere */
    talk(on) {
      clearInterval(this.talkT); this.talkT = null;
      LiveMesh.talking = !!on && !reduceMotion();
      if (!on) LiveMesh.mouth = 0;
      if (this.el) this.el.classList.toggle('talking', !!on && !reduceMotion());
      const m = this.el && this.el.querySelector('.h-mouth');
      if (!m) return;
      if (!on || reduceMotion() || !TALK.includes(this.expr)) { m.hidden = true; return; }
    },
    mouthStep(chunk, openTick) {
      const m = this.el && this.el.querySelector('.h-mouth');
      if (reduceMotion() || !TALK.includes(this.expr)) { LiveMesh.mouth = 0; if (m) m.hidden = true; return; }
      if (!chunk || /^[\s.,;:!?…—–-]+$/.test(chunk)) { LiveMesh.mouth = 0; if (m) m.hidden = true; return; }
      const open = /[aeiouàèéìòù]/i.test(chunk) && openTick;
      LiveMesh.mouth = open ? 1 : 0;
      if (m) m.hidden = !open;
    },
    blink(dbl) {
      const e = this.el && this.el.querySelector('.h-eyes');
      if (!BLINK.includes(this.expr) || reduceMotion()) return;
      LiveMesh.blink = 1;
      if (e) e.hidden = false;
      setTimeout(() => {
        LiveMesh.blink = 0;
        if (e) e.hidden = true;
        if (dbl) setTimeout(() => {
          if (BLINK.includes(this.expr)) {
            LiveMesh.blink = 1; if (e) e.hidden = false;
            setTimeout(() => { LiveMesh.blink = 0; if (e) e.hidden = true; }, 115);
          }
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
    tempio: () => rep(10, i => `<i class="ember" style="--x:${(7 + i * 9.3) % 92}%;--d:${7 + (i % 4) * 1.8}s;--dl:${-(i * 1.1).toFixed(1)}s;--s:${4 + (i % 3) * 2}px"></i>`)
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
      this.ch.innerHTML = '';
      this.show();
    },
    vars: {},
    fill(t) { let s = A.T(t); for (const k in this.vars) s = s.split('{' + k + '}').join(this.vars[k]); return s; },
    show() {
      const l = this.q.shift();
      if (!l) return;
      if (l.e) A.Hana.set(l.e);
      A.Hana.react(REACT[l.e || A.Hana.expr] || 'nod');
      this.full = this.fill(l.t);
      this.box.classList.toggle('more', this.q.length > 0 || !!this.after);
      clearTimeout(this.timer);
      if (reduceMotion()) { this.text.textContent = this.full; this.done(); return; }
      let i = 0, tickN = 0;
      this.typing = true; this.text.textContent = '';
      this.box.classList.add('speaking');
      A.Hana.talk(true);
      const step = () => {
        if (!this.typing) return;
        const ch = this.full.charAt(i);
        const isPause = /[.,;:!?…—]/.test(ch);
        const adv = isPause ? 1 : 2;
        const chunk = this.full.slice(i, i + adv);
        i = Math.min(this.full.length, i + adv);
        this.text.textContent = this.full.slice(0, i);
        tickN++;
        A.Hana.mouthStep(chunk, tickN % 2 === 1);
        if (i >= this.full.length) { this.done(); return; }
        const delay = /[.!?…]/.test(ch) ? 185 : /[,;:—]/.test(ch) ? 95 : 26;
        this.timer = setTimeout(step, delay);
      };
      this.timer = setTimeout(step, 24);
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
