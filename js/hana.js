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

  A.Hana = {
    el: null, expr: 'normal', outfit: 'divisa', talkT: null, reactT: null, fadeT: null, lastEmoteAt: 0, tmp: null,
    mount(el) {
      this.el = el;
      /* precarica tutto, così i cambi di espressione non lampeggiano */
      if (typeof Image !== 'undefined') {
        [...OUTFIT_IDS.map(o => HANA + 'body-' + o + '.webp'), ...Object.keys(EXPR).map(e => HANA + 'face-' + e + '.webp'), HANA + 'eyes-closed.webp', HANA + 'mouth-talk.webp']
          .forEach(src => { const i = new Image(); i.onerror = () => A.assetError(src); i.src = src; });
      }
      this.draw(); this.blinkLoop();
    },
    draw() {
      if (!this.el) return;
      const prevO = this.outfit;
      const o = outfitOf(this.tmp || A.S.outfit);
      this.outfit = o;
      this.el.innerHTML = `<div class="h-px"><div class="h-react"><div class="h-body">
        <img class="h-img h-base" src="${HANA}body-${o}.webp" alt="" draggable="false">
        <img class="h-img h-face-prev" src="${HANA}face-${this.expr}.webp" alt="" draggable="false" style="${place(FACE_BOX)}" hidden>
        <img class="h-img h-face" src="${HANA}face-${this.expr}.webp" alt="" draggable="false" style="${place(FACE_BOX)}">
        <img class="h-img h-eyes" src="${HANA}eyes-closed.webp" alt="" draggable="false" style="${place(EYES_BOX)}" hidden>
        <img class="h-img h-mouth" src="${HANA}mouth-talk.webp" alt="" draggable="false" style="${place(MOUTH_BOX)}" hidden>
      </div>
      <svg class="h-fx" viewBox="0 0 ${W} ${H}" aria-hidden="true">${FX_DEFS}<g class="h-fxg"></g></svg></div>
      <div class="h-emotes" aria-hidden="true"></div></div>`;
      this.el.dataset.outfit = o;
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
      if (this.el) this.el.classList.toggle('talking', !!on && !reduceMotion());
      const m = this.el && this.el.querySelector('.h-mouth');
      if (!m) return;
      if (!on || reduceMotion() || !TALK.includes(this.expr)) { m.hidden = true; return; }
    },
    mouthStep(chunk, openTick) {
      const m = this.el && this.el.querySelector('.h-mouth');
      if (!m || reduceMotion() || !TALK.includes(this.expr)) return;
      if (!chunk || /^[\s.,;:!?…—–-]+$/.test(chunk)) { m.hidden = true; return; }
      const hasVowel = /[aeiouàèéìòù]/i.test(chunk);
      m.hidden = !(hasVowel && openTick);
    },
    blink(dbl) {
      const e = this.el && this.el.querySelector('.h-eyes');
      if (!e || !BLINK.includes(this.expr) || reduceMotion()) return;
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
