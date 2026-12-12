/* ASD Quest — parser delle battute (AQ.parseLine) e motore dialogo typewriter con cadenza naturale (AQ.Dlg).
   Caricato subito dopo js/hana.js (compatibile file://, zero dipendenze). */
window.AQ = window.AQ || {};
(function () {
  const A = AQ;

  /* tempo base per carattere (ms) calibrato sull'emozione di Hana */
  const TALK_MS = {
    surprised: 24, happy: 27, proud: 28, wink: 28,
    normal: 33, focus: 34, pout: 34,
    calm: 39, love: 40, worried: 38, teary: 42,
    shy: 43, heated: 44, sleepy: 50
  };

  /* ---------- dialogo con effetto macchina da scrivere e cadenza naturale ---------- */
  const EXPRS = Object.keys((A.Hana && A.Hana.EXPR) || {});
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
      if (l.e && l.e !== prevE) A.Hana.react((A.Hana.REACT && A.Hana.REACT[l.e]) || 'nod', null, A.Hana.PRI ? A.Hana.PRI.dialogo : 1);
      else if (first) A.Hana.react('nod', null, A.Hana.PRI ? A.Hana.PRI.dialogo : 1);
      this.full = this.fill(l.t);
      this.box.classList.toggle('more', this.q.length > 0 || !!this.after);
      clearTimeout(this.timer);
      if (A.motion && A.motion() === 'off') { this.text.textContent = this.full; this.done(); return; }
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
