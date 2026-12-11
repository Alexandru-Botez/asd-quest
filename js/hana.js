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

  /* ---------- effetti sopra Hana (coordinate 1024×1536) ---------- */
  const star = (x, y, s) => `<path transform="translate(${x},${y}) scale(${s})" d="M0,-14 Q2.5,-2.5 14,0 Q2.5,2.5 0,14 Q-2.5,2.5 -14,0 Q-2.5,-2.5 0,-14 Z" fill="url(#starG)" stroke="#f0b443" stroke-width="1.2"/>`;
  const heart = (x, y, s, f) => `<path transform="translate(${x},${y}) scale(${s})" d="M0,9 C-15,-3 -11,-17 0,-9 C11,-17 15,-3 0,9 Z" fill="${f}" stroke="#d94a72" stroke-width="1.2"/>`;
  const FX = {
    sparkles: star(790, 210, 3) + star(250, 280, 2.2) + star(770, 400, 1.6) + star(300, 150, 1.3),
    sweat: `<g transform="translate(648,268) scale(2.6)"><path d="M0,0 C-9,16 -9,27 0,27 C9,27 9,16 0,0 Z" fill="#cdeeff" stroke="#6aaed6" stroke-width="2"/><path d="M-3,14 q-2,6 1,9" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></g>`,
    heart: heart(770, 230, 3.2, '#ff6f91') + heart(830, 330, 1.7, '#ff9fb6'),
    zzz: `<g font-family="M PLUS Rounded 1c, sans-serif" font-weight="800" fill="#8a6fa3" stroke="#fff" stroke-width="4" paint-order="stroke"><text x="680" y="250" font-size="56">z</text><text x="730" y="180" font-size="76">Z</text><text x="790" y="100" font-size="96">Z</text></g>`
  };
  const FX_DEFS = '<defs><radialGradient id="starG"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffe08a"/></radialGradient></defs>';
  /* ritaglio del viso ed effetto per ogni espressione */
  const EXPR = {
    normal: '', happy: 'sparkles', proud: 'sparkles', calm: '', surprised: '', worried: 'sweat',
    focus: '', wink: '', sleepy: 'zzz', love: 'heart', pout: '', shy: '', teary: '', heated: ''
  };

  const pct = (box, i, total) => (box[i] / total * 100).toFixed(3) + '%';
  const place = box => `left:${pct(box, 0, W)};top:${pct(box, 1, H)};width:${((box[2] - box[0]) / W * 100).toFixed(3)}%`;
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    el: null, expr: 'normal', outfit: 'divisa', talkT: null, tmp: null,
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
      const o = outfitOf(this.tmp || A.S.outfit);
      this.outfit = o;
      this.el.innerHTML = `<div class="h-body">
        <img class="h-img h-base" src="${HANA}body-${o}.webp" alt="" draggable="false">
        <img class="h-img h-face" src="${HANA}face-normal.webp" alt="" draggable="false" style="${place(FACE_BOX)}">
        <img class="h-img h-eyes" src="${HANA}eyes-closed.webp" alt="" draggable="false" style="${place(EYES_BOX)}" hidden>
        <img class="h-img h-mouth" src="${HANA}mouth-talk.webp" alt="" draggable="false" style="${place(MOUTH_BOX)}" hidden>
      </div>
      <svg class="h-fx" viewBox="0 0 ${W} ${H}" aria-hidden="true">${FX_DEFS}<g class="h-fxg"></g></svg>`;
      this.el.dataset.outfit = o;
      this.set(this.expr, true);
    },
    /* vestito temporaneo per le scene della storia (null = torna al vestito scelto) */
    wear(o) { this.tmp = o || null; this.draw(); },
    set(name, force) {
      if (!(name in EXPR)) name = 'normal';
      if (!this.el || (!force && name === this.expr)) { this.expr = name; if (A.ui && A.ui.syncAva) A.ui.syncAva(); return; }
      this.expr = name;
      const face = this.el.querySelector('.h-face'), fx = this.el.querySelector('.h-fxg');
      if (face) face.src = HANA + 'face-' + name + '.webp';
      if (fx) fx.innerHTML = EXPR[name] ? FX[EXPR[name]] : '';
      const eyes = this.el.querySelector('.h-eyes'), mouth = this.el.querySelector('.h-mouth');
      if (eyes) eyes.hidden = true;
      if (mouth) mouth.hidden = true;
      this.el.dataset.expr = name;
      if (A.ui && A.ui.syncAva) A.ui.syncAva();
    },
    /* bocca che si muove mentre Hana "parla" (durante l'effetto macchina da scrivere) */
    talk(on) {
      clearInterval(this.talkT); this.talkT = null;
      const m = this.el && this.el.querySelector('.h-mouth');
      if (!m) return;
      m.hidden = true;
      if (!on || reduceMotion() || !TALK.includes(this.expr)) return;
      this.talkT = setInterval(() => { m.hidden = !m.hidden; }, 130);
    },
    blinkLoop() {
      const go = () => {
        const e = this.el && this.el.querySelector('.h-eyes');
        if (e && BLINK.includes(this.expr) && !reduceMotion()) { e.hidden = false; setTimeout(() => { e.hidden = true; }, 140); }
        setTimeout(go, 2500 + Math.random() * 3500);
      };
      setTimeout(go, 2000);
    },
    bounce() { if (!this.el) return; this.el.classList.remove('hop'); void this.el.offsetWidth; this.el.classList.add('hop'); },
    /* miniatura per la pagina Hana: il vestito intero, ritagliato in CSS dal busto in su */
    thumb: o => `<img src="${HANA}body-${outfitOf(o)}.webp" alt="" draggable="false">`
  };

  /* ---------- scenari ---------- */
  /* Ogni funzione restituisce il contenuto di un <svg viewBox="0 0 800 500">, così miniature e cartoline
     continuano a funzionare. bar, fuochi e inverno sono pronti per le scene della storia. */
  const SCENE_IDS = ['aula', 'biblio', 'camera', 'tempio', 'sakura', 'bar', 'fuochi', 'inverno'];
  A.SCENE_SVG = {};
  SCENE_IDS.forEach(id => { A.SCENE_SVG[id] = () => `<image href="${SCENE}${id}.webp" x="0" y="0" width="800" height="500" preserveAspectRatio="xMidYMid slice"/>`; });
  A.drawScene = (el, over) => {
    if (!el) return;
    const want = over || A.S.bg, id = want in A.SCENE_SVG ? want : 'aula';
    el.innerHTML = `<img class="scene-img" src="${SCENE}${id}.webp" alt="" draggable="false">`;
    el.dataset.scene = id;
  };

  /* ---------- dialogo con effetto macchina da scrivere ---------- */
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
      A.Hana.bounce();
      this.full = this.fill(l.t);
      this.box.classList.toggle('more', this.q.length > 0 || !!this.after);
      clearInterval(this.timer);
      if (reduceMotion()) { this.text.textContent = this.full; this.done(); return; }
      let i = 0; this.typing = true; this.text.textContent = '';
      A.Hana.talk(true);
      this.timer = setInterval(() => {
        i += 2; this.text.textContent = this.full.slice(0, i);
        if (i >= this.full.length) this.done();
      }, 28);
    },
    done() {
      clearInterval(this.timer); this.typing = false; this.text.textContent = this.full;
      A.Hana.talk(false);
      if (!this.q.length) {
        if (this.choices) this.renderChoices();
        if (this.onEnd) { const f = this.onEnd; this.onEnd = null; f(); }
      }
    },
    renderChoices() {
      this.ch.innerHTML = '';
      this.choices.forEach(c => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = c.primary ? 'choice primary' : 'choice'; b.textContent = c.label;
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
