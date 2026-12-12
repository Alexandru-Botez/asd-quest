#!/usr/bin/env node
/* ASD Quest — suite di verifica automatica zero-dipendenze (Node.js >= 18).
   Uso: node tests/verify.js
   Controlla ordine script in index.html, sintassi, espressioni/scenari/vestiti validi,
   handler data-act/data-form, accordi di genere (m/f/n), migrazione salvataggi,
   motore relazione, Posta di Hana e rendering di tutte le viste. */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const EXPECTED_SCRIPTS = [
  'js/data.js', 'js/game.js', 'js/hana-rig.js', 'js/hana.js', 'js/dlg.js',
  'js/story/scenes.js', 'js/story/dates.js', 'js/story/events.js', 'js/story/promises.js',
  'js/rel.js', 'js/letters.js',
  'js/ui/shared.js', 'js/ui/sakura.js', 'js/ui/study.js', 'js/ui/hana.js', 'js/ui/rifugio.js', 'js/ui/settings.js', 'js/ui.js'
];

let pass = 0, fail = 0;
const failures = [];
const assert = (cond, msg) => {
  if (cond) pass++;
  else { fail++; failures.push(msg); }
};

/* ---------- 1. Controllo index.html e ordine script ---------- */
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const foundScripts = [...indexHtml.matchAll(/<script\s+src="([^"]+)"/g)].map(m => m[1]);
assert(
  JSON.stringify(foundScripts) === JSON.stringify(EXPECTED_SCRIPTS),
  `Ordine script in index.html non valido: atteso [${EXPECTED_SCRIPTS.join(', ')}], trovato [${foundScripts.join(', ')}]`
);

/* ---------- 2. Ambientazione DOM/Browser minimale per eseguire tutti i 7 moduli ---------- */
const storage = new Map();
function makeEl(id = '') {
  const attrs = {}, dataset = {}, listeners = {};
  const cls = new Set();
  return {
    id, tagName: 'DIV', hidden: false, innerHTML: '', textContent: '', value: '', checked: false, disabled: false,
    style: { setProperty() {} },
    dataset,
    classList: {
      add: (...c) => c.forEach(x => cls.add(x)),
      remove: (...c) => c.forEach(x => cls.delete(x)),
      toggle: (x, f) => { const on = f !== undefined ? !!f : !cls.has(x); if (on) cls.add(x); else cls.delete(x); return on; },
      contains: x => cls.has(x)
    },
    setAttribute: (k, v) => { attrs[k] = String(v); },
    getAttribute: k => attrs[k],
    removeAttribute: k => { delete attrs[k]; },
    addEventListener: (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); },
    _on: listeners,
    appendChild: () => {},
    insertBefore: () => {},
    remove: () => {},
    focus: () => {},
    select: () => {},
    click: () => {},
    querySelector: () => makeEl(),
    querySelectorAll: () => [],
    closest: () => null,
    parentNode: { title: '', querySelectorAll: () => [] },
    children: []
  };
}

const byId = new Map();
const getEl = id => { if (!byId.has(id)) byId.set(id, makeEl(id)); return byId.get(id); };
const gearEl = makeEl('gear');

const docListeners = {};
const clockBase = new Date(2026, 11, 12, 14).getTime();
class TestDate extends Date {
  constructor(...args) { super(...(args.length ? args : [TestDate.now()])); }
  static now() { return clockBase; }
}
let seed = 20261212;
const testMath = Object.create(Math);
testMath.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const windowListeners = {};
const sandbox = {
  console, Math: testMath, Date: TestDate, Object, Array, String, Number, Boolean, Set, Map, JSON, RegExp, Error,
  setTimeout: () => 1, clearTimeout: () => {}, setInterval: () => 1, clearInterval: () => {},
  matchMedia: () => ({ matches: true }),
  localStorage: {
    getItem: k => storage.has(k) ? storage.get(k) : null,
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: k => storage.delete(k)
  },
  location: { hash: '#oggi' },
  scrollTo: () => {},
  addEventListener: (ev, fn) => { (windowListeners[ev] ||= []).push(fn); },
  document: {
    readyState: 'complete',
    title: 'ASD Quest',
    getElementById: id => getEl(id),
    querySelector: sel => {
      if (sel.startsWith('#')) return getEl(sel.slice(1));
      if (sel === '.gear') return gearEl;
      return makeEl();
    },
    querySelectorAll: () => [],
    createElement: tag => Object.assign(makeEl(), { tagName: tag.toUpperCase() }),
    addEventListener: (ev, fn) => { (docListeners[ev] ||= []).push(fn); }
  }
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

for (const relPath of foundScripts) {
  const code = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  vm.runInContext(code, sandbox, { filename: relPath });
}

const A = sandbox.AQ;

/* ---------- 3. Invarianti strutturali: namespace, scenari, vestiti, espressioni ---------- */
assert(A && A.CARDS && A.STORY && A.Rel && A.Letters && A.ui, 'Namespace AQ completi');
assert(A.LETTERS.length === 24, `Attese 24 lettere/cartoline/bigliettini (22 base + 2 spicy), trovate ${A.LETTERS.length}`);
assert(A.STORY.length === 14, `Attese 14 scene della storia, trovate ${A.STORY.length}`);
assert(A.DATES.length === 18, `Attesi 18 appuntamenti interattivi (15 base + 3 spicy), trovati ${A.DATES.length}`);
assert(A.ACH.length === 29, `Attesi 29 traguardi, trovati ${A.ACH.length}`);
assert(A.ACH.filter(a => a.secret).length === 3, 'Attesi 3 traguardi segreti');

const validScenes = new Set(Object.keys(A.SCENE_SVG));
const validOutfits = new Set(A.OUTFITS.map(o => o.id));
const validExprs = new Set(['normal', 'happy', 'proud', 'calm', 'surprised', 'worried', 'focus', 'wink', 'sleepy', 'love', 'pout', 'shy', 'teary', 'heated']);

const checkExpr = (line, where) => {
  if (typeof line !== 'string') return;
  const i = line.indexOf('|');
  if (i > 0 && i < 16 && /^[a-z]+$/.test(line.slice(0, i))) {
    assert(validExprs.has(line.slice(0, i)), `Espressione sconosciuta "${line.slice(0, i)}" in ${where}`);
  }
};

A.STORY.forEach(sc => {
  if (sc.bg) assert(validScenes.has(sc.bg), `Scenario non valido "${sc.bg}" in story:${sc.id}`);
  if (sc.outfit) assert(validOutfits.has(sc.outfit), `Vestito non valido "${sc.outfit}" in story:${sc.id}`);
});
A.DATES.forEach(dt => {
  if (dt.bg && typeof dt.bg === 'string') assert(validScenes.has(dt.bg), `Scenario non valido "${dt.bg}" in date:${dt.id}`);
  if (dt.outfit && typeof dt.outfit === 'string') assert(validOutfits.has(dt.outfit), `Vestito non valido "${dt.outfit}" in date:${dt.id}`);
});
A.LETTERS.forEach(l => {
  if (l.fmt === 'card') assert(validScenes.has(l.scene), `Scenario cartolina non valido "${l.scene}" in letter:${l.id}`);
  (l.replies || []).forEach(r => checkExpr(r.react, `letter:${l.id}:reply:${r.id}`));
});

/* ---------- 4. Controllo handler data-act e data-form in index.html e moduli UI ---------- */
const uiSrc = fs.readFileSync(path.join(ROOT, 'js/ui.js'), 'utf8');
const allUiSrc = foundScripts.filter(f => f === 'js/ui.js' || f.startsWith('js/ui/')).map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
const actBlock = uiSrc.match(/const ACT = \{([\s\S]*?)\n  \};/);
const formBlock = uiSrc.match(/const FORMS = \{([\s\S]*?)\n  \};/);
assert(!!actBlock && !!formBlock, 'Blocchi ACT e FORMS individuati in js/ui.js');
const actKeys = new Set([...actBlock[1].matchAll(/^\s{4}([a-zA-Z0-9_]+)\s*:/gm)].map(m => m[1]));
const formKeys = new Set([...formBlock[1].matchAll(/^\s{4}([a-zA-Z0-9_]+)\s*:/gm)].map(m => m[1]));
// Shorthand methods/properties like `close,`
[...actBlock[1].matchAll(/^\s{4}([a-zA-Z0-9_]+)\s*,/gm)].forEach(m => actKeys.add(m[1]));

const combinedMarkup = indexHtml + '\n' + allUiSrc;
[...combinedMarkup.matchAll(/data-act="([a-zA-Z0-9_]+)"/g)].forEach(m => {
  assert(actKeys.has(m[1]), `data-act="${m[1]}" non trovato in ACT di js/ui.js`);
});
[...combinedMarkup.matchAll(/data-form="([a-zA-Z0-9_]+)"/g)].forEach(m => {
  assert(formKeys.has(m[1]), `data-form="${m[1]}" non trovato in FORMS di js/ui.js`);
});

/* ---------- 5. Test AQ.T() (2 e 3 forme di genere + segnaposto) ---------- */
A.S.name = 'Alex'; A.S.rel.nick = 'Pivot'; A.S.rel.flags.herNick = 'Senpai';
A.S.gender = 'm';
assert(A.T('Ciao {nick}, [un compagno|una compagna|un/a compagno/a] pront[o|a] per {herNick}') === 'Ciao Pivot, un compagno pronto per Senpai', 'AQ.T maschile');
A.S.gender = 'f';
assert(A.T('Ciao {nick}, [un compagno|una compagna|un/a compagno/a] pront[o|a] per {herNick}') === 'Ciao Pivot, una compagna pronta per Senpai', 'AQ.T femminile');
A.S.gender = 'n';
assert(A.T('Ciao {nick}, [un compagno|una compagna|un/a compagno/a] pront[o|a] per {herNick}') === 'Ciao Pivot, un/a compagno/a pronto/a per Senpai', 'AQ.T neutro');

/* ---------- 6. Migrazione salvataggio legacy e Posta di Hana ---------- */
const oldSave = {
  v: 1, name: 'Sara', gender: 'f', onboarded: true,
  xp: 500, petals: 100, bond: 450,
  claimed: { boss_fond: '2026-12-15' },
  ach: { first: '2026-12-11' },
  days: { '2026-12-12': { min: 180, mood: 'ansia' } },
  streak: { count: 7, best: 7, last: '2026-12-24', freezes: 1 },
  wins: [{ d: '2026-12-20', t: 'Capito Dijkstra a memoria' }],
  letters: {},
  rel: { c: 3, t: 1, stage: 2, seen: { R4: '2026-12-24' }, flags: { gift: 'mostra' }, answers: { q_drink: 'caffè', q_why: 'amo risolvere problemi', q_song: 'Nuvole Bianche' }, ev: {}, nick: 'Lambda' },
  stats: { min: 650, sessions: 5, quiz: 10, worry: 1 }
};
sandbox.localStorage.setItem(A.KEY, JSON.stringify(oldSave));
A.offset = A.diffDays(A.dkey(new TestDate()), '2026-12-25');
A.S = A.load();
assert(A.S.letters && typeof A.S.letters.unlocked === 'object', 'Migrazione salvataggio legacy letters: {}');
assert(!!A.S.achClaimed.first, 'Migrazione salvataggio legacy segna ach esistenti come già riscattati');
const newly = A.Letters.sync(true);
assert(newly.length === 8, `Migrazione: attese 8 lettere sbloccate, trovate ${newly.length}`);
assert(A.Letters.unreadCount() === 8, `Attese 8 lettere non lette, trovate ${A.Letters.unreadCount()}`);

assert(A.Letters.renderData(A.LETTER_BY.s_boss).body.join(' ').includes('Il Golem Asintotico'), 's_boss cita il boss sconfitto');
assert(A.Letters.renderData(A.LETTER_BY.e_panic).body.join(' ').includes('Capito Dijkstra a memoria'), 'e_panic cita una vittoria reale');
assert(A.Letters.renderData(A.LETTER_BY.h_xmas).body.join(' ').includes('mostra di fotografia'), 'h_xmas cita il regalo di Natale');

/* Risposte a scelta e obiettivi posta */
const b0 = A.S.bond, c0 = A.S.rel.c;
const react = A.Letters.reply('t1', 'c');
assert(!!react && A.S.bond === b0 + 4 && A.S.rel.c === c0 + 1, 'Risposta assegna +4 affinità e sposta il tono');
assert(A.Letters.reply('t1', 't') === null, 'Doppia risposta bloccata');
['t2', 't3', 'e_panic', 'h_xmas'].forEach(id => assert(!!A.Letters.reply(id, 't'), `Risposta a ${id} riuscita`));
assert(!!A.S.ach.mail5, 'Obiettivo mail5 sbloccato');

/* Pool 6 bigliettini a sorpresa */
const surprises = [];
for (let i = 0; i < 6; i++) { const n = A.Letters.grantSurprise(); if (n) surprises.push(n.id); }
assert(surprises.length === 6 && new Set(surprises).size === 6, 'Tutti e 6 i bigliettini sorpresa sbloccabili');
assert(A.Letters.grantSurprise() === null, '7ª sorpresa gestita senza errori');
assert(!!A.S.ach.mail10, 'Obiettivo mail10 sbloccato');

/* Busta sigillata a tempo h_exam */
A.S.settings.exam = '2027-01-12';
A.offset = A.diffDays(A.dkey(new TestDate()), '2027-01-11');
A.Letters.sync(true);
assert(A.Letters.isUnlocked('h_exam') && A.Letters.isSealed(A.LETTER_BY.h_exam), 'h_exam sbloccata e sigillata alla vigilia');
A.Letters.markSealedSeen('h_exam');
const unreadBefore = A.Letters.unreadCount();
A.Letters.forceUnseal('h_exam');
assert(!A.Letters.isSealed(A.LETTER_BY.h_exam) && A.Letters.unreadCount() === unreadBefore + 1, 'Apertura manuale h_exam funziona');
A.Letters.markRead('h_exam');

/* ---------- 7. Flussi storia, orario esame e protezione anti-broncio ---------- */
const origNow = A.now;
A.S.rel.examDone = null;
A.now = () => new Date(2027, 0, 12, 14, 30, 0);
assert(!A.examPassed(), 'examPassed è FALSE alle 14:30 del giorno esame');
A.now = () => new Date(2027, 0, 12, 18, 5, 0);
assert(A.examPassed(), 'examPassed è TRUE alle 18:05 del giorno esame');
A.now = origNow;

A.offset = A.diffDays(A.dkey(new TestDate()), '2027-01-05');
assert(A.SCENE_BY.R6.ok(A.relCtx()), 'R6 raggiungibile anche il 5 gennaio');
A.S.rel.seen.R6 = '2027-01-05';
assert(!A.SCENE_BY.R8.ok(A.relCtx()), 'R8 aspetta il giorno dopo R6');
A.offset = A.diffDays(A.dkey(new TestDate()), '2027-01-06');
assert(A.SCENE_BY.R8.ok(A.relCtx()), 'R8 parte il giorno dopo R6');
A.S.rel.seen.R8 = '2027-01-06';
A.Letters.sync(true);
assert(A.Letters.isUnlocked('h_thesis') && A.Letters.renderData(A.LETTER_BY.h_thesis).body.join(' ').includes('Nuvole Bianche'), 'h_thesis cita q_song');

A.offset = A.diffDays(A.dkey(new TestDate()), '2027-01-13');
A.S.rel.seen.R10 = '2027-01-13'; A.S.rel.flags.answer = 'no';
assert(!A.SCENE_BY.R12.ok(A.relCtx()), 'R12 non parte lo stesso giorno del rifiuto in R10');
A.offset = A.diffDays(A.dkey(new TestDate()), '2027-01-14');
assert(A.SCENE_BY.R12.ok(A.relCtx()), 'R12 parte il giorno dopo');

A.S.bond = 30;
const lowBeats = A.SCENE_BY.R10.beats(A.relCtx()).filter(b => !b.if || b.if(A.relCtx()));
assert(lowBeats.length === 2 && lowBeats[1].lines.map(l => typeof l === 'function' ? l(A.relCtx()) : l).join(' ').includes('ricominciassimo da zero'), 'R10 ramo tappa bassa');
A.S.bond = 650;
const highBeats = A.SCENE_BY.R10.beats(A.relCtx()).filter(b => !b.if || b.if(A.relCtx()));
assert(highBeats.length === 2 && highBeats[1].lines.map(l => typeof l === 'function' ? l(A.relCtx()) : l).join(' ').includes('Mi piaci da morire'), 'R10 ramo tappa alta');

A.S.settings.intensity = 'intensa';
A.offset = A.diffDays(A.dkey(new TestDate()), '2027-01-04');
A.S.rel.lastOpen = '2027-01-01';
A.S.days['2027-01-04'] = { min: 0, sessions: 0, q: {}, qs: null, chest: false, rest: false, mood: null };
const op = A.Rel.opening();
assert(op.checkAbsence === 2, 'Assenza >= 2 giorni in Intensa attiva checkAbsence');
const anxLines = A.Rel.resolveAbsence(2, true);
assert(A.day().mood === 'ansia' && !A.S.rel.pout && anxLines.length === 2, 'Check ansia spegne subito il broncio');

/* Tutti gli appuntamenti devono avere scelte interattive */
A.DATES.forEach(d => {
  const beats = typeof d.beats === 'function' ? d.beats(A.relCtx()) : d.beats;
  assert(beats.some(b => b.ch && b.ch.length > 0), `Appuntamento ${d.id} ha scelte`);
});

/* ---------- 8. Scansione testi, espressioni e accordi di genere in m/f/n ---------- */
const checkText = (txt, label, gender) => {
  if (/\[[^|\]]+\|[^\]]+\]/.test(txt)) assert(false, `Tag genere non risolto in ${label} (${gender}): ${txt}`);
  if (/\{(name|nick|herNick)\}/.test(txt)) assert(false, `Segnaposto non risolto in ${label} (${gender}): ${txt}`);
  if (/\bun compagna\b/i.test(txt)) assert(false, `Errore "un compagna" in ${label} (${gender})`);
  if (/\buna compagno\b/i.test(txt)) assert(false, `Errore "una compagno" in ${label} (${gender})`);
};

['m', 'f', 'n'].forEach(g => {
  A.S.gender = g;
  A.LETTERS.forEach(l => {
    const rd = A.Letters.renderData(l);
    [rd.title, rd.meta, rd.sign, ...rd.body, ...rd.replies.map(r => r.l + ' ' + r.text + ' ' + A.T(r.react))].forEach(t => checkText(t, `letter:${l.id}`, g));
  });
  ['no', 'si'].forEach(ans => {
    A.S.rel.flags.answer = ans;
    ['c', 't'].forEach(tn => {
      A.S.rel.c = tn === 'c' ? 5 : 0; A.S.rel.t = tn === 't' ? 5 : 0;
      A.Letters.renderData(A.LETTER_BY.h_after).body.forEach(t => checkText(t, `h_after:${ans}:${tn}`, g));
    });
  });
  const checkChoices = (chs, label, g, c) => {
    (chs || []).forEach(ch => {
      checkText(A.T(ch.l), `${label}:ch`, g);
      (ch.lines || []).forEach(l => {
        const v = typeof l === 'function' ? l(c) : l;
        (Array.isArray(v) ? v : [v]).filter(Boolean).forEach(s => { checkExpr(s, `${label}:ch`); checkText(A.T(s), `${label}:ch`, g); });
      });
      if (ch.ch) checkChoices(ch.ch, `${label}:ch2`, g, c);
      if (ch.next) {
        const nb = typeof ch.next === 'function' ? ch.next(c) : ch.next;
        (nb || []).forEach(b => {
          (b.lines || []).forEach(l => {
            const v = typeof l === 'function' ? l(c) : l;
            (Array.isArray(v) ? v : [v]).filter(Boolean).forEach(s => { checkExpr(s, `${label}:next`); checkText(A.T(s), `${label}:next`, g); });
          });
          if (b.ch) checkChoices(b.ch, `${label}:next`, g, c);
        });
      }
    });
  };
  A.STORY.forEach(sc => {
    const c = A.relCtx();
    const beats = typeof sc.beats === 'function' ? sc.beats(c) : sc.beats;
    beats.forEach(b => {
      (b.lines || []).forEach(l => {
        const v = typeof l === 'function' ? l(c) : l;
        (Array.isArray(v) ? v : [v]).filter(Boolean).forEach(s => { checkExpr(s, `story:${sc.id}`); checkText(A.T(s), `story:${sc.id}`, g); });
      });
      checkChoices(b.ch, `story:${sc.id}`, g, c);
    });
  });
  A.DATES.forEach(dt => {
    const c = A.relCtx();
    dt.beats.forEach(b => {
      (b.lines || []).forEach(l => {
        const v = typeof l === 'function' ? l(c) : l;
        (Array.isArray(v) ? v : [v]).filter(Boolean).forEach(s => { checkExpr(s, `date:${dt.id}`); checkText(A.T(s), `date:${dt.id}`, g); });
      });
      checkChoices(b.ch, `date:${dt.id}`, g, c);
    });
  });
  (A.INITIATIVES || []).forEach(sc => {
    const c = A.relCtx();
    const beats = typeof sc.beats === 'function' ? sc.beats(c) : sc.beats;
    beats.forEach(b => {
      (b.lines || []).forEach(l => {
        const v = typeof l === 'function' ? l(c) : l;
        (Array.isArray(v) ? v : [v]).filter(Boolean).forEach(s => { checkExpr(s, `init:${sc.id}`); checkText(A.T(s), `init:${sc.id}`, g); });
      });
      checkChoices(b.ch, `init:${sc.id}`, g, c);
    });
  });
  Object.entries(A.PROMISE_SCENES || {}).forEach(([pid, fn]) => {
    const c = A.relCtx();
    const sc = fn({ id: pid, what: 'Promessa di prova', when: { at: 'after', afterDay: A.today() }, status: 'pending' }, c);
    sc.beats.forEach(b => {
      (b.lines || []).forEach(l => {
        const v = typeof l === 'function' ? l(c) : l;
        (Array.isArray(v) ? v : [v]).filter(Boolean).forEach(s => { checkExpr(s, `prom:${pid}`); checkText(A.T(s), `prom:${pid}`, g); });
      });
      checkChoices(b.ch, `prom:${pid}`, g, c);
    });
  });
  A.EVENTS.forEach(ev => {
    const c = A.relCtx();
    (ev.lines || []).forEach(l => {
      const v = typeof l === 'function' ? l(c) : l;
      (Array.isArray(v) ? v : [v]).filter(Boolean).forEach(s => { checkExpr(s, `event:${ev.id}`); checkText(A.T(s), `event:${ev.id}`, g); });
    });
  });
  A.QUESTIONS.forEach(q => {
    const sampleAnswers = q.opts ? q.opts : ['risposta di prova'];
    checkExpr(q.q, `question:${q.id}`); checkText(A.T(q.q), `question:${q.id}`, g);
    sampleAnswers.forEach(ans => {
      const c = Object.assign(A.relCtx(), { a: ans });
      const rep = typeof q.reply === 'function' ? q.reply(c) : q.reply;
      (Array.isArray(rep) ? rep : [rep]).filter(Boolean).forEach(s => { checkExpr(s, `question:${q.id}:reply`); checkText(A.T(s), `question:${q.id}:reply`, g); });
      const sh = typeof q.share === 'function' ? q.share(c) : q.share;
      (Array.isArray(sh) ? sh : [sh]).filter(Boolean).forEach(s => { checkExpr(s, `question:${q.id}:share`); checkText(A.T(s), `question:${q.id}:share`, g); });
      if (q.followUp) {
        const fu = typeof q.followUp === 'function' ? q.followUp(c) : q.followUp;
        if (fu) {
          (fu.lines || []).forEach(l => {
            const v = typeof l === 'function' ? l(c) : l;
            (Array.isArray(v) ? v : [v]).filter(Boolean).forEach(s => { checkExpr(s, `question:${q.id}:fu`); checkText(A.T(s), `question:${q.id}:fu`, g); });
          });
          checkChoices(fu.ch, `question:${q.id}:fu`, g, c);
        }
      }
    });
  });
  Object.entries(A.LINES).forEach(([k, v]) => {
    if (Array.isArray(v)) v.forEach(s => { checkExpr(s, `LINES.${k}`); checkText(A.T(s), `LINES.${k}`, g); });
  });
  A.ACH.forEach(a => {
    checkText(A.T(a.n), `ach:${a.id}:n`, g);
    checkText(A.T(a.d), `ach:${a.id}:d`, g);
    if (a.hana) checkText(A.T(a.hana), `ach:${a.id}:hana`, g);
  });
});

/* ---------- 9. Rendering viste UI (incluso Bento Hub Hana), riscatto traguardi e helpers ---------- */
['#oggi', '#mappa', '#argomenti', '#carte', '#hana', '#posta', '#stile', '#guardaroba', '#traguardi', '#tessera', '#rifugio', '#opzioni'].forEach(h => {
  sandbox.location.hash = h;
  A.ui.render();
  assert(getEl('view').innerHTML.length > 100, `Vista ${h} renderizzata`);
});
sandbox.location.hash = '#relazione';
A.ui.render();
const relHtml = getEl('view').innerHTML;
assert(relHtml.includes('hana-hub') && !relHtml.includes('<h2>Hana</h2>'), 'Bento Hub presente e titolo superfluo "Hana" rimosso');
assert(relHtml.includes('shop-card') && relHtml.includes('rel-timeline') && relHtml.includes('Diario dei ricordi'), 'Relazione include timeline orizzontale, Negozio e Diario');
sandbox.location.hash = '#stile';
A.ui.render();
const stileHtml = getEl('view').innerHTML;
assert(stileHtml.includes('Vestiti di Hana') && stileHtml.includes('Scenari') && !stileHtml.includes('shop-card'), 'Stile contiene solo Vestiti e Scenari (Negozio spostato in Relazione)');
sandbox.location.hash = '#posta';
A.ui.render();
const postaHtml = getEl('view').innerHTML;
assert(postaHtml.includes('Posta di Hana') && postaHtml.includes('Prossime da sbloccare'), 'Sotto-vista Posta mostra Posta di Hana e indizi');
assert(!getEl('mailBadge').hidden, 'Badge notifiche visibile su Hana');

/* Test riscatto traguardi (singolo, doppio blocco, riscatta tutti e stelline) */
const preUnclaimed = A.achUnclaimedCount();
assert(preUnclaimed >= 2, `Attesi almeno 2 traguardi pronti da riscattare (mail5, mail10), trovati ${preUnclaimed}`);
sandbox.location.hash = '#traguardi';
A.ui.render();
const tragHtml = getEl('view').innerHTML;
assert(tragHtml.includes('stelline conquistate') && tragHtml.includes('Riscatta premio') && tragHtml.includes('Traguardo segreto'), 'Sotto-vista Traguardi mostra stelline, riscatto e segreti');
const xpBeforeClaim = A.S.xp, bondBeforeClaim = A.S.bond;
const claimedMail5 = A.claimAch('mail5');
assert(!!claimedMail5 && A.S.xp === xpBeforeClaim + claimedMail5.xp && A.S.bond === bondBeforeClaim + claimedMail5.bond, 'claimAch assegna XP e affinità corretti');
assert(A.claimAch('mail5') === null, 'Doppio riscatto dello stesso traguardo bloccato');
const restClaimed = A.claimAllAch();
assert(restClaimed.length === preUnclaimed - 1 && A.achUnclaimedCount() === 0, 'claimAllAch riscatta tutti i traguardi rimanenti');
const stInfo = A.achStars();
assert(stInfo.got > 0 && stInfo.max > stInfo.got, `Stelline conquistate valide (${stInfo.got}/${stInfo.max})`);

A.finishSession(150, { mode: 'exam', topic: 'Grafi' });
assert(A.S.stats.moodle >= 1 && A.Letters.isUnlocked('s_moodle') && !!A.S.ach.moodle1, 'Simulazione Moodle sblocca s_moodle e traguardo moodle1');
assert(A.Rel.greetLine(9).length > 5 && A.Rel.poke().length >= 1, 'Rel.greetLine e Rel.poke operativi');

/* ---------- 10. Test Tono piccante (18+) Formula B ---------- */
assert(!A.outfitOpen(A.OUTFITS.find(o => o.id === 'night')), 'Sottoveste night bloccata quando spicy è OFF');
assert(A.Letters.visiblePool().length === 22, 'Pool posta senza spicy è 22');
A.S.settings.spicy = true;
A.S.days[A.today()].mood = 'bene';
assert(A.outfitOpen(A.OUTFITS.find(o => o.id === 'night')), 'Sottoveste night sbloccata quando spicy è ON');
assert(A.Letters.visiblePool().length === 24, 'Pool posta con spicy è 24');
A.Letters.sync(true);
assert(A.Letters.isUnlocked('sp_midnight') && A.Letters.isUnlocked('sp_note'), 'Lettere spicy sbloccate con spicy ON');
const gl = A.Rel.greetLine(14);
assert(/^(heated|proud|love)\|/.test(gl), `greetLine usa linee spicy quando spicy è ON (got: ${gl})`);
A.S.days[A.today()].mood = 'ansia';
assert(!A.relCtx().spicy, 'Tono piccante si sospende automaticamente nei giorni di ansia');
sandbox.location.hash = '#stile'; A.ui.render();
assert(getEl('view').innerHTML.includes('Sottoveste in raso'), 'Sottoveste in raso visibile in Stile con spicy ON');
sandbox.location.hash = '#opzioni'; A.ui.render();
assert(getEl('view').innerHTML.includes('Tono piccante (18+)'), 'Toggle Tono piccante (18+) presente in Opzioni');

/* ---------- 11. Test Barra unica (docs/DESIGN-BARRA.md) ---------- */
assert(/<header class="hud"[^>]*>[\s\S]*?<nav class="tabs" id="tabs"[\s\S]*?<\/header>/.test(indexHtml), 'Tabs spostate dentro header.hud (Barra unica)');
assert(indexHtml.includes('id="dayline"') && indexHtml.includes('id="navPill"') && indexHtml.includes('id="themeBtn"') && indexHtml.includes('id="hudAva"'), 'Elementi Barra unica presenti in index.html');
assert(!('dayline' in A.fresh()) && !('compact' in A.fresh()), 'Nessun campo nuovo aggiunto in AQ.fresh()');

/* Avatar sincronizzato con espressione e vestito di Hana */
A.S.outfit = 'cardigan';
A.Hana.draw();
A.Hana.set('proud', true);
assert(getEl('hudAvaB').getAttribute('src') === 'assets/hana/body-cardigan.webp', 'Avatar barra sincronizzato con il vestito');
assert(getEl('hudAvaF').getAttribute('src') === 'assets/hana/face-proud.webp', 'Avatar barra sincronizzato con l\'espressione');

/* Linea del giorno e stati fiamma (off / on / ice) */
const kBar = A.today(), tgBar = A.target(kBar).min;
A.S.days[kBar] = { min: 0, sessions: 0, q: {}, qs: null, chest: false, rest: false, mood: null };
A.S.streak = { count: 3, best: 3, last: A.addDays(kBar, -1), freezes: 1 };
A.ui.hud({ instant: true });
assert(getEl('cSt').classList.contains('st-off') && !getEl('dayline').classList.contains('full'), 'Fiamma spenta (st-off) prima dello studio di oggi');
A.S.streak.last = A.addDays(kBar, -2);
A.ui.hud({ instant: true });
assert(getEl('cSt').classList.contains('st-ice'), 'Fiamma ghiaccio (st-ice) quando una protezione copre un giorno saltato');
A.S.days[kBar].min = tgBar;
A.S.streak.last = kBar;
A.ui.hud({ instant: true });
assert(getEl('cSt').classList.contains('st-on') && getEl('dayline').classList.contains('full'), 'Fiamma accesa (st-on) e linea del giorno piena a obiettivo raggiunto');

/* Ultimi 7 giorni prima dell'esame -> pillola urgente */
A.S.settings.exam = A.addDays(kBar, 5);
A.ui.hud({ instant: true });
assert(getEl('cdBox').classList.contains('urgent') && getEl('cdN').textContent === '5', 'Pillola esame urgente negli ultimi 7 giorni');
A.S.settings.exam = A.addDays(kBar, 20);
A.ui.hud({ instant: true });
assert(!getEl('cdBox').classList.contains('urgent') && getEl('cdN').textContent === '20', 'Pillola esame non urgente oltre 7 giorni');

/* ---------- 12. Test Impostazioni a finestra pop-up e sistema salvataggio/backup ---------- */
assert(indexHtml.includes('data-act="settings"') && indexHtml.includes('id="gearBtn"'), 'Pulsante impostazioni apre finestra popup');
A.ui.openSettings('dati');
assert(!getEl('modal').hidden && getEl('modalBox').className.includes('settings-modal'), 'openSettings apre modal impostazioni con menu laterale');
assert(getEl('modalBox').innerHTML.includes('Salva su file (.json)') && getEl('modalBox').innerHTML.includes('id="dropzone"'), 'Sezione Salvataggio include esportazione file e dropzone');

/* Esportazione v2, parsing v2 + legacy v1, snapshot pre-import e rollback */
A.S.name = 'Elena'; A.S.xp = 420; A.S.stats.min = 195;
A.save(true);
const exp = A.exportBackup();
assert(exp.filename.startsWith('asd-quest-elena-') && exp.filename.endsWith('.json'), `Nome file export valido (${exp.filename})`);
const pV2 = A.parseBackup(exp.json);
assert(pV2.ok && pV2.format === 2 && pV2.summary.name === 'Elena' && pV2.summary.min === 195, 'parseBackup valida formato v2 con metadati');
const pV1 = A.parseBackup(JSON.stringify({ v: 1, name: 'Marco', xp: 250, petals: 40, bond: 90, days: {}, settings: { focus: 45, theme: 'dark' } }));
assert(pV1.ok && pV1.format === 1 && pV1.summary.name === 'Marco' && pV1.state.settings.focus === 45, 'parseBackup retrocompatibile con formato v1');
assert(!A.parseBackup('{"foo":123}').ok && !A.parseBackup('non-json').ok, 'parseBackup rifiuta file non validi');

/* Apply backup crea snapshot pre-import e restoreSnapshot ripristina Elena */
assert(A.applyBackup(pV1.state, 'pre-import') && A.S.name === 'Marco', 'applyBackup applica nuovo salvataggio');
const snap = A.getSnapshot();
assert(!!snap && snap.reason === 'pre-import' && snap.summary.name === 'Elena', 'Snapshot pre-import salvato correttamente');
assert(A.restoreSnapshot() && A.S.name === 'Elena', 'restoreSnapshot ripristina profilo precedente in 1 clic');

/* Recupero automatico da copia locale (.bak) se chiave primaria corrotta */
A.save(true);
sandbox.localStorage.setItem(A.KEY, '{corrotto');
const recovered = A.load();
assert(A.saveStatus.recovered === true && recovered.name === 'Elena', 'A.load recupera automaticamente da asdquest.v1.bak se il salvataggio primario è corrotto');

/* ---------- 13. Test Animazioni Tier 1 (rig Hana, headpat, atmosfere per tutti gli 8 scenari) ---------- */
assert(indexHtml.includes('id="amb"'), 'Contenitore atmosfera dinamica #amb presente in index.html');
A.Hana.draw();
assert(getEl('hana').innerHTML.includes('h-px') && getEl('hana').innerHTML.includes('h-react') && getEl('hana').innerHTML.includes('h-face-prev') && getEl('hana').innerHTML.includes('h-emotes') && getEl('hana').innerHTML.includes('h-gl'), 'Rig multistrato di Hana e canvas WebGL Tier 2 montati correttamente');
assert(typeof A.Hana.react === 'function' && typeof A.Hana.emote === 'function' && typeof A.Hana.pat === 'function' && typeof A.Hana.mouthStep === 'function' && typeof A.Hana.setPointer === 'function' && !!A.Hana.mesh, 'API Tier 1 + Tier 2 su A.Hana presenti');
A.Hana.setPointer(0.5, -0.3);
assert(A.Hana.mesh.tx === 0.5 && A.Hana.mesh.ty === -0.3, 'Puntatore WebGL LiveMesh aggiornato correttamente');
assert(typeof A.Hana.mesh.triggerBlink === 'function' && typeof A.Hana.mesh.impulse === 'function' && !!A.Hana.mesh.sGazeX && !!A.Hana.mesh.sAhoge && !!A.Hana.mesh.sRibbon, 'Motore Tier 3 (molle fisiche, eye-tracking, blink universale) attivo');
assert(!!A.Hana.mesh.sBustY && !!A.Hana.mesh.sBustX && !!A.Hana.mesh.sBustR && typeof A.Hana.mesh.pulseBust === 'function' && typeof A.Hana.bustTap === 'function', 'Fisica soft-body a molle del busto (sBustY/sBustX/sBustR + bustTap) attiva');
A.Hana.mesh.sBustY.v = 0; A.Hana.mesh.sBustX.v = 0;
{ const mm = sandbox.matchMedia; sandbox.matchMedia = () => ({ matches: false }); A.Hana.mesh.pulseBust(0.8, 1); sandbox.matchMedia = mm; }
assert(A.Hana.mesh.sBustY.v > 5 && A.Hana.mesh.sBustX.v > 1, 'pulseBust applica impulso elastico verticale e laterale al busto');
A.Hana.set('normal', true);
const prevMM = sandbox.matchMedia;
sandbox.matchMedia = () => ({ matches: false });
A.Hana.talk(true);
A.Hana.mouthStep('a');
assert(A.Hana.mesh.mouthT === 1.0, 'Labiale sillabico: vocale larga apre a 1.0');
A.Hana.mouthStep('e');
assert(A.Hana.mesh.mouthT === 1.0, 'Labiale sillabico: throttling naturale evita sfarfallio ravvicinato tra lettere');
A.Hana.mouthStep('.');
assert(A.Hana.mesh.mouthT === 0, 'Labiale sillabico: la punteggiatura chiude subito la bocca');
A.Hana.mouthStep('e', true);
assert(A.Hana.mesh.mouthT === 0.62, 'Labiale sillabico: vocale media apre a 0.62');
A.Hana.talk(false);
sandbox.matchMedia = prevMM;
A.Hana.set('focus', true);
A.Hana.mesh.triggerBlink(false);
assert(A.Hana.mesh.blinkPhase === 0, 'Blink universale si attiva anche su espressioni diverse da normal (es. focus)');
A.Hana.set('happy', true);
A.Hana.mesh.blinkPhase = -1;
A.Hana.mesh.triggerBlink(false);
assert(A.Hana.mesh.blinkPhase === -1, 'Blink disattivato automaticamente sulle espressioni a occhi chiusi (happy)');
A.Hana.set('normal', true);
A.Hana.setPointer(0, 0);
A.Rel.pokeT = [];
['m', 'f', 'n'].forEach(g => {
  A.S.gender = g; A.Rel.pokeT = [];
  const hp = A.Rel.poke('head');
  assert(Array.isArray(hp) && hp.length >= 1, `Headpat restituisce battuta valida (${g})`);
  hp.forEach(line => { checkExpr(line, `headpat:${g}`); checkText(A.T(line), `headpat:${g}`, g); });
  A.Rel.pokeT = [];
  const bp = A.Rel.poke('bust');
  assert(Array.isArray(bp) && bp.length >= 1, `Tocco busto restituisce battuta valida (${g})`);
  bp.forEach(line => { checkExpr(line, `bust:${g}`); checkText(A.T(line), `bust:${g}`, g); });
});
const expectedAmb = { aula: 'beam', biblio: 'beam', sakura: 'petal', inverno: 'flake', fuochi: 'fw', bar: 'steam', tempio: 'ember', camera: 'lamp' };
Object.entries(expectedAmb).forEach(([scId, cls]) => {
  A.drawScene(getEl('scene'), scId);
  assert(getEl('amb').dataset.scene === scId && getEl('amb').innerHTML.includes(cls), `Atmosfera dinamica "${cls}" attiva per scenario ${scId}`);
  assert(['morning', 'day', 'sunset', 'night'].includes(getEl('scene').dataset.tod), `Fascia oraria data-tod impostata su scenario ${scId}`);
});

/* ---------- 14. Livelli e titoli dagli argomenti (docs/DESIGN-LIVELLI.md) ---------- */
{
  const xpFor = l => { let x = 0; for (let n = 1; n < l; n++) x += A.need(n); return x; };
  const T = lv => A.TITLES.find(t => t.lv === lv);
  assert(A.TITLES.length === 11 && A.TITLES.every(t => t.req === 'all' || t.req.every(id => A.TOPICS.some(x => x.id === id))), 'Titoli: 11, requisiti su argomenti esistenti');
  assert(!A.TITLES.some(t => /Greedy|DP/.test(t.n)), 'Titoli senza argomenti fuori programma (Greedy, DP)');
  assert(A.tier(1).id === 'bud' && A.TIERS.length === 11, 'Bocciolo iniziale e dieci ranghi Sakura');
  ['jade','amber','ruby','moon','ice','sky','arc','gold','diamond','iri'].forEach((id, idx) => {
    const lv = 2 * idx + 2;
    assert(A.tier(lv).id === id && A.tier(lv+1).id === id && A.tier(lv-1).id !== id, 'Evoluzione Sakura al livello ' + lv);
  });
  assert(A.tier(45).id==='iri', 'Sakura Divino resta attivo sopra il livello 20');

  A.S = A.fresh();
  assert(A.S.titles.join() === '1' && A.S.lvPaid === 1 && A.title() === 'Matricola', 'Profilo nuovo: solo «Matricola»');
  /* il solo livello non basta */
  A.events.length = 0;
  const p0 = A.S.petals;
  A.reward({ xp: xpFor(7) - A.S.xp + 5 });
  assert(A.levelInfo().lv === 7 && !A.S.titles.includes(2) && !A.S.titles.includes(7), 'Titolo non dato con il solo livello');
  const lvEv = A.events.find(e => e.type === 'level');
  const lvPet = [2, 3, 4, 5, 6, 7].reduce((a, n) => a + A.levelPetals(n), 0);
  assert(lvEv && lvEv.level === 7 && lvEv.p === lvPet && A.S.petals - p0 === lvPet, `Salto di più livelli: petali di ogni livello (${lvPet})`);
  assert(lvEv.tierUp && lvEv.tierUp.id === 'ruby' && lvEv.need && lvEv.need.lv === 7, 'Salto fino al 7: Fioritura e titolo mancante');
  A.ui.flush();
  /* la stella sblocca il titolo */
  A.events.length = 0;
  A.setStar('a08', 2);
  const tEv = A.events.find(e => e.type === 'title' && e.t.lv === 7);
  assert(A.S.titles.includes(7) && tEv && tEv.p === 20 && A.title() === 'Domatore di AVL', 'Titolo dato quando arriva la stella');
  A.ui.flush();
  /* togliere la stella non toglie il titolo */
  A.setStar('a08', 2);
  assert(A.S.topics.a08 === 1 && A.S.titles.includes(7), 'Titolo conservato dopo aver tolto la stella');
  /* i petali di un livello si danno una volta sola */
  const pPaid = A.S.lvPaid;
  assert(pPaid === 7, 'lvPaid aggiornato al livello raggiunto');
  /* Asso dell'Esame solo con tutti i 19 a tre stelle */
  A.S.xp = xpFor(20);
  A.TOPICS.forEach(t => { A.S.topics[t.id] = 3; });
  A.S.topics.a19 = 2;
  A.checkTitles(true);
  assert(!A.S.titles.includes(20) && A.S.titles.includes(17), '«Asso dell\'Esame» non dato con un argomento sotto le tre stelle');
  A.S.custom = [{ id: 'c1', g: 'fond', n: 'Extra' }];
  A.setStar('a19', 3);
  assert(A.S.titles.includes(20) && A.title() === "Asso dell'Esame", '«Asso dell\'Esame» con tutti i 19 a tre stelle (argomenti aggiunti a mano esclusi)');
  A.ui.flush();
  /* vista tessera */
  sandbox.location.hash = '#tessera';
  A.ui.render();
  const tessHtml = getEl('view').innerHTML;
  assert(tessHtml.includes('Tessera dello studente') && tessHtml.includes('tgrid') && tessHtml.includes('Asso dell'), 'Vista Tessera con stemma e collezione dei titoli');
  assert(tessHtml.includes('data-tier="iri" aria-current="step"') && tessHtml.includes(`aria-valuemax="480" aria-valuenow="${A.levelInfo().cur}"`), 'Tessera: fascia corrente e XP al prossimo livello');
  A.S = A.fresh();
  A.S.xp = xpFor(7);
  A.S.topics.a05 = 1;
  A.ui.render();
  assert(getEl('view').innerHTML.includes('data-act="lvtopic" data-arg="a07"'), 'Tessera: il titolo apre solo gli argomenti con stelle mancanti');
  assert(indexHtml.includes('id="lvBox" href="#tessera"'), 'Il livello nella barra apre la tessera');
  /* salvataggio vecchio: titoli in silenzio e nessun petalo arretrato */
  const old = A.fresh(); delete old.titles; delete old.lvPaid;
  old.xp = xpFor(9) + 10; old.petals = 33; old.topics = { a02: 1, a03: 1, a04: 1, a08: 2 };
  const mig = A.sanitizeState(old);
  assert(mig.lvPaid === 9 && mig.petals === 33, 'Salvataggio vecchio: lvPaid = livello attuale, nessun petalo arretrato');
  assert(mig.titles.join() === '1,2,3,7' && A.title(mig) === 'Domatore di AVL', 'Salvataggio vecchio: titoli già meritati assegnati in silenzio');
  const bad = A.sanitizeState(Object.assign(A.fresh(), { titles: [4, 'x', 7, 7], lvPaid: 999 }));
  assert(bad.titles.join() === '1,7' && bad.lvPaid === 1, 'Titoli e lvPaid ripuliti da valori non validi');
}

/* ---------- 15. Emblema e pezzi dei boss ---------- */
{
  A.S = A.fresh();
  A.events.length = 0;
  assert(A.emblemParts().length === 0, 'Emblema: profilo nuovo con tutte le sedi vuote');
  const graphTopics = A.TOPICS.filter(t => t.g === 'graph');
  const lastTopic = graphTopics[graphTopics.length - 1].id;
  graphTopics.slice(0, -1).forEach(t => { A.S.topics[t.id] = 3; });
  A.setStar(lastTopic, 2);
  assert(!A.events.some(e => e.type === 'emblem') && A.emblemParts().length === 0, 'Emblema: il pezzo aspetta la vittoria sul boss');
  const boss = A.setStar(lastTopic, 3);
  const piece = A.events.find(e => e.type === 'emblem');
  assert(boss.group.id === 'graph' && piece.group === 'graph' && piece.parts.join() === 'graph', 'Emblema: il boss dei grafi sblocca il pezzo dei grafi');
  A.events.length = 0;
  A.setStar(lastTopic, 3);
  A.setStar(lastTopic, 3);
  assert(A.emblemParts().join() === 'graph' && !A.events.some(e => e.type === 'emblem'), 'Emblema: togliere e ripristinare una stella non ripete la ricompensa');
  sandbox.location.hash = '#tessera';
  A.ui.render();
  const clickSk = (act,arg) => docListeners.click.forEach(fn=>fn({target:{closest:()=>({dataset:{act,arg}})},preventDefault(){}}));
  clickSk('sktab','bosses');
  assert(getEl('view').innerHTML.includes('Grafi · boss sconfitto') && getEl('lvMark').innerHTML.includes('data-parts="graph"'), 'Sakura: petalo dei Grafi in tessera e in barra');
  A.S = A.fresh();
  for (let lv = 1; lv < 14; lv++) A.S.xp += A.need(lv);
  A.S.xp += 210;
  assert(A.xpToRank(14)===0 && A.xpToRank(15)===120 && A.xpToRank(16)===500 && A.xpToRank(20)===2220, 'XP cumulativi dal 14 fino al 20');
  const savedMotionQuery = sandbox.matchMedia;
  sandbox.matchMedia = () => ({ matches: false });
  clickSk('skgallery','all');
  assert((getEl('view').innerHTML.match(/data-act="skpick"/g)||[]).length===10 && getEl('view').innerHTML.includes('data-act="skreplay" data-arg="14"'), 'Galleria con dieci ranghi e replica del rango attuale');
  clickSk('skpick','16');
  assert(getEl('view').innerHTML.includes('Mancano 500 XP') && !getEl('view').innerHTML.includes('data-act="skreplay"'), 'Rango futuro: requisito senza replica');
  const before = JSON.stringify(A.S), previous = getEl('modalBox').innerHTML;
  clickSk('skreplay','16');
  assert(getEl('modalBox').innerHTML===previous, 'Impossibile rivedere una promozione futura');
  clickSk('skreplay','12');
  assert(getEl('modalBox').innerHTML.includes('Replica') && JSON.stringify(A.S)===before, 'Rivedere una promozione non modifica il profilo');
  clickSk('close');
  A.S.settings.motion='off';
  clickSk('skpick','14');
  assert(!getEl('view').innerHTML.includes('data-act="skreplay"'), 'Nessuna replica animata con animazioni ferme');
  clickSk('skgallery','back');
  clickSk('sktab','titles');
  sandbox.matchMedia = savedMotionQuery;
  A.S.settings.motion = 'full';
  const saved = A.sanitizeState({ ...A.fresh(), claimed: { boss_tree: '2026-12-20', boss_fond: '2026-12-21', boss_unknown: '2026-12-22' } });
  assert(A.emblemParts(saved).join() === 'fond,tree', 'Emblema: recupera i pezzi dai boss del salvataggio senza dipendere dall’ordine di vittoria');
}

/* ---------- 16. Animazioni: correzioni Tier 1 e Impostazioni › Aspetto › Animazioni ---------- */
{
  const mmSys = sandbox.matchMedia;
  const noReduce = () => { sandbox.matchMedia = () => ({ matches: false }); };
  const prevMotion = A.S.settings.motion;
  assert(A.fresh().settings.motion === 'full', 'Animazioni: profilo nuovo con animazioni complete');
  assert(A.sanitizeState(Object.assign(A.fresh(), { settings: { motion: 'turbo' } })).settings.motion === 'full', 'Animazioni: valore non valido → complete');
  assert(A.sanitizeState(Object.assign(A.fresh(), { settings: { motion: 'lite' } })).settings.motion === 'lite', 'Animazioni: «Leggere» conservata al caricamento');
  noReduce();
  A.S.settings.motion = 'lite';
  assert(A.motion() === 'lite', 'A.motion segue la scelta in Impostazioni');
  sandbox.matchMedia = mmSys;
  assert(A.motion() === 'off', 'A.motion: «riduci movimento» del sistema vince sempre');
  noReduce();
  const m = A.Hana.mesh;
  m.sBustY.v = 0; m.pat = 0; m.pulseBust(0.8, 1); m.pulsePat();
  assert(m.sBustY.v === 0 && m.pat === 0, 'Leggere: nessun impulso fisico su busto e testa');
  A.S.settings.motion = 'off';
  assert(A.motion() === 'off', 'Ferme: A.motion off anche senza impostazione di sistema');
  A.S.settings.motion = 'full';
  m.talkKick = 0; m.beat(1);
  assert(m.talkKick === 1, 'Cenni del parlato: impulso sulla punteggiatura (niente metronomo)');
  /* tre battute con la stessa emozione: un solo salto */
  A.Hana.set('normal', true);
  const reacts = [], oR = A.Hana.react;
  A.Hana.react = k => { reacts.push(k); };
  A.Dlg.say(['happy|Uno.', 'happy|Due.', 'happy|Tre.']);
  for (let i = 0; i < 6; i++) A.Dlg.next();
  A.Hana.react = oR;
  assert(reacts.join() === 'joy', `Tre battute «happy» di fila: un solo salto di gioia (${reacts.join()})`);
  /* Invio su Hana (click con detail 0 e coordinate 0,0): niente carezza automatica */
  const hanaClick = (getEl('hana')._on.click || [])[0];
  const zones = [], oPoke = A.Rel.poke, oPat = A.Hana.pat, oSess = A.S.session, oActive = A.Rel.active;
  let patted = 0;
  A.Rel.poke = z => { zones.push(z); return null; };
  A.Hana.pat = () => { patted++; };
  A.S.session = null; A.Rel.active = false;
  if (hanaClick) hanaClick({ detail: 0, clientX: 0, clientY: 0 });
  A.Rel.poke = oPoke; A.Hana.pat = oPat; A.S.session = oSess; A.Rel.active = oActive;
  assert(!!hanaClick && zones.join() === 'body' && patted === 0, `Tastiera su Hana: zona «corpo», nessuna carezza (${zones.join()})`);
  /* tempio: lanterne */
  A.drawScene(getEl('scene'), 'tempio');
  assert(getEl('amb').innerHTML.includes('class="lantern"') && (getEl('amb').innerHTML.match(/class="lantern"/g) || []).length === 4, 'Tempio: 4 lanterne con bagliore');
  /* Impostazioni › Aspetto: scelta Animazioni */
  A.ui.openSettings('aspetto');
  const setHtml = getEl('modalBox').innerHTML;
  assert(['full', 'lite', 'off'].every(v => setHtml.includes(`data-arg="motion:${v}"`)), 'Impostazioni › Aspetto: Animazioni Complete / Leggere / Ferme');
  sandbox.matchMedia = mmSys;
  A.S.settings.motion = prevMotion;
  const css = fs.readFileSync(path.join(ROOT, 'css/style.css'), 'utf8');
  assert(css.includes(':root[data-motion=off]') && css.includes(':root[data-motion=lite]'), 'CSS: regole per Animazioni Ferme e Leggere');
  assert(!/\.hana\.talking \.h-react\{animation/.test(css), 'CSS: niente oscillazione fissa a metronomo mentre Hana parla');
}

/* ---------- 16b. WebGL di Hana (Tier 2): pesi dei capelli, vestiti, fotogrammi, contesto perso ---------- */
{
  const m = A.Hana.mesh, R = m.rig;
  /* fotogrammi: sempre un divisore intero del refresh, ~72 al massimo */
  assert(m.frameEvery(1000 / 144) === 2 && m.frameEvery(1000 / 120) === 2 && m.frameEvery(1000 / 60) === 1 && m.frameEvery(1000 / 240) === 3,
    'WebGL: 144 Hz → 1 fotogramma su 2, 120 Hz → 1 su 2, 60 Hz → tutti, 240 Hz → 1 su 3');
  /* colore dei capelli */
  assert(R.isHair(240, 150, 175, 255) === 1 && R.isHair(205, 95, 130, 255) === 1, 'Capelli: rosa chiaro e rosa in ombra riconosciuti');
  assert(R.isHair(250, 220, 205, 255) === 0 && R.isHair(30, 30, 35, 255) === 0 && R.isHair(240, 150, 175, 0) === 0 && R.isHair(120, 40, 70, 255) === 0,
    'Capelli: pelle, nero del tocco, trasparente e bordeaux del gilet esclusi');
  /* consenso: capelli solo dove sono rosa in almeno 3/4 dei vestiti */
  const cons = R.consensus([[1, 1, 0, 1], [1, 1, 0, 0], [1, 1, 1, 0], [1, 0, 0, 0]].map(a => Uint8Array.from(a)));
  assert(Array.from(cons).join() === '1,1,0,0', `Capelli: consenso tra i vestiti (${Array.from(cons).join()})`);
  /* pesi per vertice: blocco pieno = 1, vuoto = 0, rosa ma non nel consenso (tocco/sciarpa) = 0 */
  const ones = new Uint8Array(16).fill(1), none = new Uint8Array(16);
  const w1 = R.weights(ones, ones, 1, 1, 2), w0 = R.weights(ones, none, 1, 1, 2);
  assert(w1.length === 4 && w1.every(x => x === 1) && w0.every(x => x === 0), 'Capelli: pesi 1 dove sono capelli, 0 dove il vestito copre i capelli');
  const fb = R.fallback(64, 96), at = (u, v) => fb[Math.round(v * 96) * 65 + Math.round(u * 64)];
  assert(fb.length === 65 * 97 && at(0.74, 0.45) > 0.5 && at(0.5, 0.5) === 0, 'Capelli: ripiego con le vecchie zone se le immagini non si leggono');
  /* regole per vestito: tutti gli 8, felpa senza gonna, appuntamento e serata senza fiocco */
  const OR = m.outfitRig, ids = ['divisa', 'felpa', 'cardigan', 'winter', 'date', 'kimono', 'toga', 'night'];
  assert(ids.every(o => OR[o] && OR[o].skirt >= 0 && OR[o].skirt <= 1 && OR[o].rib >= 0 && OR[o].rib <= 1), 'Vestiti: gonna e fiocco definiti per tutti gli 8');
  assert(OR.felpa.skirt === 0 && OR.date.rib === 0 && OR.night.rib === 0 && OR.toga.skirt < 0.5, 'Vestiti: leggings, pelle al collo e toga restano composti');
  /* contesto WebGL perso: torna l'immagine statica e il ciclo non riparte finché la grafica non è ripristinata */
  const saved = { gl: m.gl, tick: m.tick, raf: m.raf, host: m.host };
  const raf = sandbox.requestAnimationFrame; let asked = 0;
  sandbox.requestAnimationFrame = () => { asked++; return 7; };
  const mmL = sandbox.matchMedia; sandbox.matchMedia = () => ({ matches: false });
  const hostCls = new Set(['gl-on']);
  m.host = { classList: { add: c => hostCls.add(c), remove: c => hostCls.delete(c) } };
  m.gl = {}; m.tick = () => {}; m.raf = 0; m.active = true; m.tex.set('x', { t: 1, s: 1 });
  m.onLost();
  m.resume();
  assert(m.lost && !m.active && !hostCls.has('gl-on') && m.tex.size === 0 && asked === 0 && m.raf === 0,
    'Contesto WebGL perso: Hana statica visibile, texture scartate, nessun disegno finché non torna');
  m.lost = false; m.gl = saved.gl; m.tick = saved.tick; m.raf = saved.raf; m.host = saved.host;
  sandbox.requestAnimationFrame = raf; sandbox.matchMedia = mmL;
  const hanaSrc = fs.readFileSync(path.join(ROOT, 'js/hana.js'), 'utf8');
  assert(hanaSrc.includes("'webglcontextrestored'") && hanaSrc.includes('UNPACK_PREMULTIPLY_ALPHA_WEBGL') && hanaSrc.includes('antialias: false'),
    'WebGL: ripristino del contesto, texture premoltiplicate, niente multisample inutile');
}

/* ---------- 17. Occhi a livelli (Tier 3): atlanti per espressione, sguardo e battito ---------- */
{
  const m = A.Hana.mesh, EA = m.eyeAtlas;
  assert(EA.tw === 224 && EA.th === 80 && EA.tiles === 4 && EA.h === 80 * 4 + EA.pad * 3, 'Occhi: atlante di 4 strisce grandi come EYES_BOX');
  const exprs = ['normal', 'calm', 'happy', 'proud', 'love', 'shy', 'heated', 'sleepy', 'pout', 'worried', 'teary', 'surprised', 'focus', 'wink'];
  const closedArt = ['calm', 'happy'];
  assert(closedArt.every(e => m.eyeAtlasOf(e) === null), 'Occhi: niente atlante dove il disegno ha già gli occhi chiusi');
  const bad = [];
  exprs.filter(e => !closedArt.includes(e)).forEach(e => {
    const src = m.eyeAtlasOf(e);
    const file = src && path.join(ROOT, src);
    if (!file || !fs.existsSync(file)) { bad.push(e + ': manca'); return; }
    const b = fs.readFileSync(file);
    /* WebP senza perdita (VP8L): la striscia dei dati ha tre canali indipendenti, la compressione li rovinerebbe */
    const bits = b.readUInt32LE(21), w = (bits & 0x3fff) + 1, h = ((bits >>> 14) & 0x3fff) + 1;
    if (b.toString('ascii', 12, 16) !== 'VP8L' || b[20] !== 0x2f) bad.push(e + ': non è WebP senza perdita');
    else if (w !== EA.tw || h !== EA.h) bad.push(`${e}: ${w}x${h}`);
  });
  assert(bad.length === 0, 'Occhi: atlante senza perdita e della misura giusta per ogni espressione con occhi aperti' + (bad.length ? ' (' + bad.join(', ') + ')' : ''));
  const hanaSrc = fs.readFileSync(path.join(ROOT, 'js/hana.js'), 'utf8');
  assert(hanaSrc.includes('applyEyes') && !hanaSrc.includes('lidSkin') && !hanaSrc.includes('applyEye('),
    'Occhi: niente più palpebra finta a colore fisso né sguardo ricampionato a euristica');
  /* finché l'atlante non è arrivato gli occhi restano quelli del disegno */
  assert(/uniform1f\(u\.eyeOn, eyeT \? 1 : 0\)/.test(hanaSrc), 'Occhi: sguardo e battito solo con l\'atlante caricato');
}

/* ---------- 17b. Motore 2.0: ossa, gesti e regia (docs/DESIGN-MOTORE.md) ---------- */
{
  const m = A.Hana.mesh, B = m.body, BO = m.bones, G = m.gestures, D = m.director;
  const ids = ['divisa', 'felpa', 'cardigan', 'winter', 'date', 'kimono', 'toga', 'night'];
  /* scheletro: ogni osso viene dopo il padre (le matrici si compongono in ordine) e il perno sta nel disegno */
  assert(BO.length === 24 && BO[0][1] === -1 && BO.every((b, i) => i === 0 || (b[1] >= 0 && b[1] < i)) && BO.every(b => b[2] >= 0 && b[2] <= 1024 && b[3] >= 0 && b[3] <= 1536),
    'Ossa: 24, padre sempre prima del figlio, perni dentro il disegno');
  assert(ids.every(o => { const a = m.outfitArm[o]; return a && a.elbow > 20 && a.wrist > 20 && a.open > 0 && a.open <= 1 && a.up >= 0 && a.up <= 1; }) && m.outfitArm.toga.up === 0,
    'Ossa: misure della manica e limiti per tutti gli 8 vestiti (con la toga petto e testa non salgono)');
  /* pesi: somma 1, ossa esistenti, testa sulla testa, mani sulle mani, fondo fermo */
  const cols = 96, rows = 144, hair = m.rig.fallback(cols, rows), badW = [];
  const at = (k, x, y) => { const i = Math.round(y / 1536 * rows) * (cols + 1) + Math.round(x / 1024 * cols); const r = {}; for (let j = 0; j < 4; j++) { const n = BO[k.idx[i * 4 + j]][0]; r[n] = (r[n] || 0) + k.wei[i * 4 + j]; } return r; };
  ids.forEach(o => {
    const k = m.skin.weights(o, hair, cols, rows), nv = (cols + 1) * (rows + 1);
    if (k.idx.length !== nv * 4 || k.wei.length !== nv * 4) { badW.push(o + ': misura'); return; }
    for (let i = 0; i < nv; i++) {
      let sum = 0;
      for (let j = 0; j < 4; j++) { sum += k.wei[i * 4 + j]; if (k.idx[i * 4 + j] >= BO.length || !(k.wei[i * 4 + j] >= 0)) { badW.push(`${o}: osso o peso non valido`); return; } }
      if (Math.abs(sum - 1) > 1e-4) { badW.push(`${o}: somma ${sum}`); return; }
    }
    if (!(at(k, 512, 300).testa > 0.9)) badW.push(o + ': il viso non segue la testa');
    if (!(at(k, 225, 1260).manoSX > 0.6 && at(k, 745, 1260).manoDX > 0.6)) badW.push(o + ': le mani non seguono il polso');
    if (!(at(k, 490, 1536).radice > 0.8)) badW.push(o + ': il fondo non è fermo');
    if ((at(k, 266, 1290).manoSX || 0) > 0.3 || (at(k, 704, 1290).manoDX || 0) > 0.3) badW.push(o + ': la mano trascina la gonna');
  });
  assert(badW.length === 0, 'Ossa: pesi validi per tutti i vestiti' + (badW.length ? ' (' + badW.join(', ') + ')' : ''));

  /* a riposo, senza respiro né sguardo, ogni matrice è quasi l'identità */
  const still = { t: 0, breath: 0, amp: 0, lite: false, hx: 0, hy: 0, tilt: 0, pat: 0, talk: 0, outfit: 'divisa' };
  const reset = () => { B.stop(); Object.values(B.s).concat(Object.values(B.hair)).forEach(s => { s.p = 0; s.v = 0; }); };
  reset(); B.step(1 / 60, still);
  assert(BO.every((b, i) => { const M = B.m[i]; return Math.abs(M[0] - 1) < 1e-3 && Math.abs(M[1]) < 1e-3 && Math.abs(M[4]) < 1 && Math.abs(M[5]) < 1; }), 'Ossa: a riposo il corpo resta dov\'è il disegno');

  /* gesti: partono e finiscono a riposo, tempi crescenti, canali esistenti, nessuna posa fuori misura */
  const badG = [], CH = ['occX'].concat(Object.keys(B.s));
  for (const g in G) {
    const K = G[g].k;
    if (Object.keys(K[0][1]).length || Object.keys(K[K.length - 1][1]).length) badG.push(g + ': non parte o non finisce a riposo');
    if (K.some((x, i) => i && x[0] <= K[i - 1][0]) || K[K.length - 1][0] > 7) badG.push(g + ': tempi');
    K.forEach(([, P]) => { for (const c in P) if (!CH.includes(c) || Math.abs(P[c]) > (/R$|^(br|av|ma)/.test(c) ? 10 : 26)) badG.push(`${g}: ${c}=${P[c]}`); });
  }
  assert(Object.keys(G).length === 15 && badG.length === 0, 'Gesti: 11 gesti e 4 reazioni, pose valide' + (badG.length ? ' (' + badG.join(', ') + ')' : ''));
  /* ogni gesto, su ogni vestito: le molle restano limitate e alla fine il corpo torna fermo */
  const badS = [];
  ids.forEach(o => { for (const g in G) {
    reset(); B.start(g, 2, () => 0.99);
    let peak = 0;
    for (let i = 0; i < 60 * 11; i++) { B.advance(1 / 60); B.step(1 / 60, { ...still, t: i / 60, outfit: o }); for (const c in B.s) peak = Math.max(peak, Math.abs(B.s[c].p)); }
    const left = Math.max(...Object.keys(B.s).map(c => Math.abs(B.s[c].p)));
    if (B.g || left > 0.05 || !(peak < 40)) badS.push(`${o}/${g}: picco ${peak.toFixed(1)}, resto ${left.toFixed(2)}`);
  } });
  assert(badS.length === 0, 'Gesti: su ogni vestito il corpo torna a riposo senza scatti' + (badS.length ? ' (' + badS.slice(0, 4).join(', ') + ')' : ''));
  /* la toga non spinge mai il tocco oltre il bordo: petto e testa non salgono */
  reset(); B.start('stira', 2, () => 0.99);
  let rise = 0;
  for (let i = 0; i < 180; i++) { B.advance(1 / 60); B.step(1 / 60, { ...still, outfit: 'toga' }); rise = Math.max(rise, B.s.petY.p, B.s.tesY.p, B.s.petS.p); }
  assert(rise < 1, `Toga: stiracchiandosi il tocco resta dentro l'immagine (salita ${rise.toFixed(2)} px)`);

  /* precedenze: tocco, evento, dialogo, regia */
  reset();
  assert(B.start('peso', 0) && B.start('annuisce', 1) && !B.start('intorno', 0) && B.g === 'annuisce' && B.start('carezza', 3) && !B.start('risatina', 2) && B.g === 'carezza',
    'Gesti: precedenza tocco > evento > dialogo > regia');
  reset();

  /* tutte le reazioni usate dal gioco portano a gesti esistenti */
  const src = ['js/hana.js', 'js/ui.js', 'js/rel.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
  const asked = [], oG = m.gesture;
  m.gesture = (id, pri) => { asked.push([id, pri]); return true; };
  const mmS = sandbox.matchMedia, motS = A.S.settings.motion;
  sandbox.matchMedia = () => ({ matches: false }); A.S.settings.motion = 'full';
  A.Hana.patUntil = 0;
  for (const e of ['happy', 'proud', 'wink']) { A.Hana.set(e, true); for (const k of ['joy', 'recoil', 'huff', 'flutter', 'shiver', 'droop', 'nod', 'pat', 'right', 'wrong']) for (let i = 0; i < 6; i++) A.Hana.react(k); }
  assert(asked.length === 180 && asked.every(([id, p]) => G[id] && p === 2), 'Reazioni: ogni nome porta a un gesto che esiste');
  asked.length = 0; A.Hana.react('joy', 'dondolo', 1);
  assert(asked.join() === 'dondolo,1', 'Reazioni: gesto e precedenza si possono scegliere');
  assert(/A\.Hana\.react\(\+g === 2 \? 'right' : \+g === 0 \? 'wrong' : 'nod'\)/.test(src), 'Ripasso: «Sapevo» e «Non sapevo» hanno una reazione del corpo');
  m.gesture = oG;
  assert(m.gesture('peso', 0) === false && !B.g, 'Senza WebGL: nessun gesto con le ossa, resta l\'animazione CSS');

  /* regia */
  const sv = { active: A.Rel.active, typing: A.Dlg.typing, session: A.S.session, now: A.now, face: m.face };
  const hour = h => { A.now = () => { const d = new Date(sv.now()); d.setHours(h); return d; }; };
  A.Rel.active = null; A.Dlg.typing = false; A.S.session = null; m.face = 'normal'; hour(15);
  const dirReset = () => Object.assign(D, { moment: '', bag: [], last: '', next: 8, checkAt: 0 });
  const run = (sec, t0 = 0) => { const out = []; for (let t = t0; t < t0 + sec; t += 0.25) { const g = D.step(t); if (g) out.push([t, g]); } return out; };
  dirReset();
  const calm = run(1800);
  assert(calm.length > 60 && calm.every((x, i) => !i || (x[1] !== calm[i - 1][1] && x[0] - calm[i - 1][0] >= 10)) && new Set(calm.map(x => x[1])).size === 3,
    `Regia: nei momenti calmi un gesto ogni 10-20 s, mai due uguali di fila (${calm.length} in mezz'ora)`);
  dirReset(); A.S.session = { mode: 'focus', pausedAt: null };
  const study = run(1800);
  assert(study.length >= 28 && study.length <= 62 && study.every((x, i) => !i || x[0] - study[i - 1][0] >= 30) && !study.some(x => x[1] === 'intorno' || x[1] === 'stira'),
    `Regia: mentre si studia un gesto ogni 30-60 s (${study.length} in mezz'ora)`);
  A.S.session = null;
  const after = run(30, 1800);
  assert(after.length > 0 && after[0][1] === 'stira', 'Regia: finita la sessione Hana si sgranchisce');
  dirReset(); hour(2);
  assert(run(600).some(x => x[1] === 'sonno'), 'Regia: di notte arriva il colpo di sonno');
  dirReset(); m.face = 'worried';
  assert(!run(600).some(x => x[1] === 'sonno' || x[1] === 'stira'), 'Regia: con un viso preoccupato niente sonno né stiracchiate');
  m.face = 'normal';
  dirReset(); hour(15); A.Dlg.typing = true;
  assert(run(120).length === 0, 'Regia: tace mentre Hana parla');
  A.Dlg.typing = false;
  const next = run(60, 120);
  assert(next.length > 0 && next[0][0] >= 125.5, 'Regia: dopo una battuta aspetta almeno 6 secondi');
  dirReset(); A.Rel.active = { id: 'x' };
  assert(run(120).length === 0, 'Regia: tace nelle scene della storia');
  A.Rel.active = null;
  for (const v of ['lite', 'off']) { dirReset(); A.S.settings.motion = v; assert(run(120).length === 0, `Regia: nessun gesto con Animazioni «${v}»`); }
  A.S.settings.motion = 'full';
  B.start('broncio', 1); A.Hana.applyMotion();
  assert(B.g === 'broncio', 'Animazioni complete: il gesto in corso continua');
  A.S.settings.motion = 'lite'; A.Hana.applyMotion();
  assert(!B.g, 'Passando a «Leggere» il gesto in corso si ferma');
  A.Rel.active = sv.active; A.Dlg.typing = sv.typing; A.S.session = sv.session; A.now = sv.now; m.face = sv.face;
  sandbox.matchMedia = mmS; A.S.settings.motion = motS; dirReset(); reset();
  A.Hana.set('normal', true);
  /* lo shader passa il controllo alle ossa solo quando ci sono */
  assert(src.includes('uniform vec4 uBone[${BN * 2}]') && (src.match(/Mask \* rigid;/g) || []).length === 3, 'Shader: bacino e testa non ruotano due volte');
}

/* ---------- 18. Sistema dialogo evoluto: 2° turno, promesse, Regia anti-bug e iniziativa di Hana ---------- */
{
  const origNow = A.now;
  A.S = A.fresh();
  A.S.onboarded = true;
  A.S.name = 'Alex';
  A.S.bond = 300; // tappa 2 (Amica)
  A.offset = A.diffDays(A.dkey(new TestDate()), '2026-12-30');
  A.now = () => new Date(2026, 11, 30, 19, 30, 0);

  /* 17a. Secondo turno ramificato in «Ripassiamo insieme» */
  const rip1 = A.DATES.find(d => d.id === 'ripasso1');
  const ch1 = rip1.beats[0].ch;
  assert(ch1.length === 3 && ch1.map(x => x.l).join('|') === 'Le rotazioni AVL|Il tempo|Oggi vorrei solo compagnia', 'Ripassiamo insieme offre le 3 risposte reali (AVL, tempo, compagnia)');
  assert(ch1.every(x => Array.isArray(x.ch) && x.ch.length === 2), 'Ogni risposta di Ripassiamo insieme apre un secondo turno con scelte distinte');

  /* Esecuzione completa di 2 turni su A.Rel.play (ramo AVL -> promette avl_teach) */
  let capturedChoices = null;
  const origSay = A.Dlg.say;
  A.Dlg.say = (lines, opts = {}) => {
    capturedChoices = opts.choices || null;
    if (!opts.choices && opts.after) opts.after();
  };
  A.Rel.play({ id: 'test_rip1', t: rip1.t, beats: rip1.beats, noSeen: true });
  assert(capturedChoices && capturedChoices.length === 3 && capturedChoices[0].label === 'Le rotazioni AVL', 'Play apre il 1° turno di Ripassiamo insieme');
  capturedChoices[0].fn();
  assert(capturedChoices && capturedChoices.length === 2 && capturedChoices[0].label === 'Distinguere LR e RL al volo', 'Play apre il 2° turno specifico per AVL');
  capturedChoices[0].fn();
  A.Dlg.say = origSay;
  const pAvl = A.Rel.promiseOf('avl_teach');
  assert(!!pAvl && pAvl.status === 'pending' && pAvl.when.at === 'after' && pAvl.when.afterDay === '2026-12-31', 'La scelta nel 2° turno registra la promessa avl_teach con cosa/quando/stato');

  /* 17b. Promesse: rimandare, mantenere, cambiare idea + migrazione salvataggio + lettere */
  assert(!A.Rel.duePromise('after'), 'Promessa per domani non è ancora dovuta oggi');
  A.offset = A.diffDays(A.dkey(new TestDate()), '2026-12-31');
  A.now = () => new Date(2026, 11, 31, 15, 0, 0);
  assert(A.Rel.duePromise('after')?.id === 'avl_teach', 'Il giorno dopo la promessa avl_teach diventa pronta alla pausa');
  A.Rel.resolvePromise('avl_teach', 'postponed', { days: 1, outcome: 'rimandata' });
  assert(A.Rel.promiseOf('avl_teach').status === 'postponed' && A.Rel.promiseOf('avl_teach').when.afterDay === '2027-01-01' && !A.Rel.duePromise('after'), 'Rimandare una promessa sposta afterDay a domani');
  A.Rel.resolvePromise('avl_teach', 'kept', { outcome: 'schema AVL fatto insieme' });
  assert(A.Rel.promiseOf('avl_teach').status === 'kept', 'Promessa segnata come mantenuta');
  const sanProm = A.sanitizeState(JSON.parse(JSON.stringify(A.S)));
  assert(sanProm.rel.promises.length === 1 && sanProm.rel.promises[0].id === 'avl_teach' && sanProm.rel.promises[0].status === 'kept', 'sanitizeState preserva rel.promises correttamente');
  assert(A.Letters.renderData(A.LETTER_BY.t2).body.join(' ').includes('Spiegarti le rotazioni AVL'), 'La lettera t2 richiama la promessa mantenuta');
  sandbox.location.hash = '#relazione';
  A.ui.render();
  assert(getEl('view').innerHTML.includes('Promesse con Hana') && getEl('view').innerHTML.includes('Mantenuta'), 'La vista Relazione mostra le promesse con Hana');

  /* 17c. Regia (A.Rel.direct) e fix bug apertura: la scena R6 NON brucia gli eventi open (es. hana_tired) */
  A.S = A.fresh();
  A.S.onboarded = true;
  A.S.bond = 300;
  A.S.rel.seen.R2 = '2026-12-20';
  A.S.rel.lastOpen = '2026-12-29';
  A.offset = A.diffDays(A.dkey(new TestDate()), '2026-12-30');
  A.now = () => new Date(2026, 11, 30, 14, 0, 0);
  const d1 = A.Rel.direct('open');
  assert(d1.kind === 'scene' && d1.scene.id === 'R6' && Object.keys(A.S.rel.ev).length === 0, 'Regia: R6 (tesi) ha priorità 1 e NON brucia alcun evento open');

  /* Priorità 2: promessa pronta batte iniziative ed eventi */
  A.S.rel.seen.R6 = '2026-12-30';
  A.Rel.addPromise({ id: 'matcha_try', what: 'Assaggiare il matcha amaro', at: 'open', afterDay: '2026-12-30' });
  const d2 = A.Rel.direct('open');
  assert(d2.kind === 'promise' && d2.promise.id === 'matcha_try' && Object.keys(A.S.rel.ev).length === 0, 'Regia: promessa pronta ha priorità 2 e non brucia eventi');

  /* Priorità 3: pickEvent non segna visto finché non viene chiamato commit() */
  A.Rel.resolvePromise('matcha_try', 'changed', { outcome: 'resto al caffè' });
  const pickedEv = A.Rel.pickEvent('open');
  assert(!!pickedEv && !A.S.rel.ev[pickedEv.id], 'pickEvent seleziona senza segnare l’evento come già mostrato');
  pickedEv.commit();
  assert(A.S.rel.ev[pickedEv.id] === '2026-12-30', 'commit() registra l’evento solo quando effettivamente mostrato');

  /* 17d. Iniziativa di Hana (tesi di sera) + promessa pausa + callback il giorno dopo */
  A.S = A.fresh();
  A.S.onboarded = true;
  A.S.bond = 150;
  A.S.stats.sessions = 2;
  A.offset = A.diffDays(A.dkey(new TestDate()), '2026-12-22');
  A.now = () => new Date(2026, 11, 22, 19, 0, 0);
  const initSc = A.Rel.pickInitiative('open');
  assert(!!initSc && initSc.id === 'I_thesis_rehearsal', 'La sera Hana propone l’iniziativa sulla sua tesi (I_thesis_rehearsal)');
  A.Dlg.say = (lines, opts = {}) => {
    capturedChoices = opts.choices || null;
    if (!opts.choices && opts.after) opts.after();
  };
  A.Rel.play(initSc);
  assert(capturedChoices && capturedChoices.length === 3 && capturedChoices[2].label === 'Vediamoci alla prossima pausa', 'Iniziativa tesi offre ascolto, commissario o prossima pausa');
  capturedChoices[2].fn();
  A.Dlg.say = origSay;
  assert(A.S.rel.flags.thesisHelp === 'later' && !!A.Rel.promiseOf('thesis_pitch'), 'Scegliere «Vediamoci alla prossima pausa» salva la promessa thesis_pitch');
  assert(A.Rel.direct('after', { min: 25, mode: 'focus' }).kind === 'scene', 'Regia after: una scena della storia pronta (R1) ha precedenza sulla promessa');
  A.S.rel.seen.R1 = '2026-12-20'; A.S.rel.seen.R3 = '2026-12-20'; A.S.rel.seen.R3b = '2026-12-21';
  assert(A.Rel.direct('after', { min: 25, mode: 'focus' }).kind === 'promise', 'Alla pausa successiva senza scene in scadenza la Regia riprende la promessa thesis_pitch');
  A.Rel.resolvePromise('thesis_pitch', 'kept', { outcome: 'ascoltata in pausa' });
  A.offset = A.diffDays(A.dkey(new TestDate()), '2026-12-23');
  A.now = () => new Date(2026, 11, 23, 10, 0, 0);
  const fbEv = A.EVENTS.find(e => e.id === 'thesis_feedback');
  assert(!!fbEv && fbEv.ok(A.relCtx()) && fbEv.lines[0](A.relCtx()).join(' ').includes('appuntamento fissato alla pausa'), 'Il giorno dopo Hana racconta quale gesto le è servito davvero');

  A.now = origNow;
  A.offset = 0;
}

/* ---------- 19. Tono a doppio livello (storia + tono di oggi), follow-up domande e scene estese ---------- */
{
  const origNow = A.now, origSay = A.Dlg.say;
  A.S = A.fresh();
  A.S.onboarded = true;
  A.S.name = 'Alex';
  A.S.bond = 320; // tappa 2 (Amica)
  A.S.stats.sessions = 5;
  A.S.rel.c = 15; A.S.rel.t = 2; // storia chiaramente scherzosa/complice
  A.S.settings.spicy = true;
  A.S.settings.intensity = 'intensa';
  A.offset = A.diffDays(A.dkey(new TestDate()), '2026-12-26');
  A.now = () => new Date(2026, 11, 26, 15, 0, 0);

  /* 18a. Contrasto tra storia complice (r.c=15) e confidenza seria oggi */
  assert(A.Rel.historyTone() === 'c' && A.Rel.tone() === 'c' && !A.relCtx().seriousToday, 'In partenza il tono segue la storia della relazione (complice)');
  assert(A.relCtx().spicy && A.relCtx().intense, 'Prima del momento serio, spicy e intense sono attivi');

  const heavyInit = A.INITIATIVES.find(x => x.id === 'I_heavy_check');
  assert(!!heavyInit, 'Iniziativa I_heavy_check presente');
  let capLines = [], capCh = null;
  A.Dlg.say = (lines, opts = {}) => {
    capLines = Array.isArray(lines) ? lines : [lines];
    capCh = opts.choices || null;
    if (!opts.choices && opts.after) opts.after();
  };
  A.Rel.play(heavyInit);
  assert(capCh && capCh.length === 3 && capCh[0].label === 'Questa cosa oggi mi pesa davvero', 'I_heavy_check offre la scelta «Questa cosa oggi mi pesa davvero»');
  capCh[0].fn();
  assert(A.Rel.historyTone() === 'c' && A.Rel.tone() === 't' && A.relCtx().seriousToday && A.relCtx().sceneTone === 't', 'Dopo «Questa cosa oggi mi pesa davvero», la storia resta complice ma oggi Hana ti prende subito sul serio');
  assert(!A.relCtx().spicy && !A.relCtx().intense, 'Nel momento serio spicy e intense si sospendono subito');
  assert(capLines.join(' ').includes('Di solito con me ci ridi sopra'), 'Hana riconosce esplicitamente il contrasto con il tuo tono abituale');
  assert(capCh && capCh.length === 3, 'I_heavy_check apre il 2° turno con 3 scelte di supporto');
  capCh[0].fn(); // «Rallentiamo oggi: un passo piccolo e zero pressioni» (tone: 't', senza serious esplicito)
  A.Dlg.say = origSay;

  assert(A.Rel.historyTone() === 'c' && A.Rel.todayTone() === 't' && A.relCtx().seriousToday, 'La scelta tenera del 2° turno preserva seriousToday per tutta la giornata');
  assert(!!A.Rel.promiseOf('light_day'), 'La scelta del 2° turno salva la promessa light_day');
  assert(A.Rel.greetLine(14).includes('niente battute da tutor spietata') || A.Rel.greetLine(14).includes('Niente battute da tutor spietata'), 'greetLine si adatta subito al momento serio rispettando historyTone === c');
  A.Rel.pokeT = [];
  assert(A.Rel.poke('body').join(' ').includes('Niente punzecchiature oggi'), 'poke resta delicato durante una giornata seria');
  sandbox.location.hash = '#relazione';
  A.ui.render();
  assert(getEl('view').innerHTML.includes('Complice · Oggi: Serio'), 'Il badge in Relazione mostra sia la storia (Complice) sia il tono di oggi (Serio)');

  /* sanitizeState preserva rel.todayTone e scarta valori corrotti */
  const sanTone = A.sanitizeState(JSON.parse(JSON.stringify(A.S)));
  assert(sanTone.rel.todayTone && sanTone.rel.todayTone.tone === 't' && sanTone.rel.todayTone.serious === true && sanTone.rel.todayTone.day === '2026-12-26', 'sanitizeState preserva rel.todayTone');
  const badTone = A.sanitizeState(Object.assign(A.fresh(), { rel: Object.assign(A.fresh().rel, { todayTone: { tone: 'x', day: 'bad' } }) }));
  assert(badTone.rel.todayTone === null, 'sanitizeState ripulisce rel.todayTone non valido');

  /* Il giorno successivo il tono torna naturalmente alla storia della relazione (complice) */
  A.offset = A.diffDays(A.dkey(new TestDate()), '2026-12-27');
  A.now = () => new Date(2026, 11, 27, 15, 0, 0);
  assert(A.Rel.todayTone() === null && !A.relCtx().seriousToday && A.Rel.tone() === 'c' && A.relCtx().spicy, 'Il giorno dopo il tono torna naturalmente alla storia della relazione e riattiva spicy');
  const recEv = A.EVENTS.find(e => e.id === 'serious_recovery_cb');
  assert(!!recEv && recEv.ok(A.relCtx()), 'Il giorno dopo un giorno pesante diventa disponibile il check-in gentile serious_recovery_cb');

  /* 18b. Risposta tenera a una lettera sposta todayTone senza cancellare historyTone */
  A.Letters.sync(true);
  assert(!!A.Letters.reply('t1', 't'), 'Risposta tenera a t1 riuscita');
  assert(A.Rel.historyTone() === 'c' && A.Rel.todayTone() === 't' && A.Rel.tone() === 't', 'Risposta tenera alla lettera sposta il tono di oggi a tenero tenendo la storia complice');
  sandbox.location.hash = '#relazione';
  A.ui.render();
  assert(getEl('view').innerHTML.includes('Complice · Oggi: Tenero'), 'Il badge in Relazione mostra «Complice · Oggi: Tenero»');

  /* 18c. Domanda del giorno q_fear: seriousOpts + 2° turno con promessa anti_block */
  const qFear = A.QUESTIONS.find(q => q.id === 'q_fear');
  const ansLines = A.Rel.answer(qFear, 'bloccarmi');
  assert(ansLines.length >= 2 && A.relCtx().seriousToday, 'Rispondere «bloccarmi» a q_fear attiva seriousToday');
  const fu = A.Rel.questionFollowUp(qFear, 'bloccarmi');
  assert(!!fu && fu.ch.length === 2, 'q_fear apre un 2° turno di follow-up con 2 scelte');
  const fuRes = fu.ch[0].run();
  assert(fuRes.length >= 1 && !!A.Rel.promiseOf('anti_block'), 'Il 2° turno di q_fear registra la promessa anti_block');

  /* 18d. Copertura 2° turni estesi, promesse dedicate e protezione spicy su I_spicy_tease */
  ['R2', 'R3', 'R4', 'R5', 'R6'].forEach(id => {
    const sc = A.SCENE_BY[id];
    const beats = typeof sc.beats === 'function' ? sc.beats(A.relCtx()) : sc.beats;
    assert(beats.some(b => (b.ch || []).some(ch => Array.isArray(ch.ch) && ch.ch.length >= 2)), `Scena storia ${id} ha conversazione con 2° turno`);
  });
  ['bar1', 'bar2', 'chiusura', 'telefono', 'ripasso1', 'ripasso2', 'c_bar', 'sp_scommessa'].forEach(id => {
    const dt = A.DATES.find(x => x.id === id);
    assert(dt && dt.beats.some(b => (b.ch || []).some(ch => Array.isArray(ch.ch) && ch.ch.length >= 2)), `Appuntamento ${id} ha conversazione con 2° turno`);
  });
  assert(A.SCENE_BY.R5.beats[0].ch.some(ch => ch.serious), 'R5 include un\'opzione seria/vulnerabile');
  assert(A.DATES.find(x => x.id === 'telefono').beats[0].ch.some(ch => ch.serious), 'Telefonata notturna include un\'opzione seria/vulnerabile');
  ['avl_teach', 'time_plan', 'thesis_pitch', 'company_break', 'matcha_try', 'graphs_review', 'light_day', 'challenge_duel', 'study_team', 'anti_block', 'matcha_celebrate', 'late_night_date'].forEach(pid => {
    assert(typeof A.PROMISE_SCENES[pid] === 'function', `Scena dedicata presente per la promessa ${pid}`);
  });
  const spInit = A.INITIATIVES.find(x => x.id === 'I_spicy_tease');
  A.Rel.last = { min: 25, mode: 'focus' };
  assert(!!spInit && !spInit.ok(A.relCtx()), 'I_spicy_tease resta sospesa durante seriousToday');
  A.S.rel.todayTone = null;
  assert(spInit.ok(A.relCtx()), 'I_spicy_tease si attiva normalmente con spicy attivo in una giornata serena');

  A.now = origNow;
  A.offset = 0;
}

/* ---------- 19. P0: profili, appello e missioni ---------- */
{
  const origNow = A.now, originalWrite = sandbox.localStorage.setItem;
  const clock = (day, hour) => { A.now = () => new Date(day + 'T' + String(hour).padStart(2, '0') + ':00:00'); };
  const view = route => { sandbox.location.hash = '#' + route; A.ui.render(); return getEl('view').innerHTML; };
  const click = (act, extra = {}) => {
    const b = { dataset: { act, ...extra } };
    docListeners.click.forEach(fn => fn({ target: { closest: () => b }, preventDefault() {} }));
  };
  clock('2026-12-30', 14);
  const k = A.today();
  storage.clear();
  A.S = A.fresh();
  A.S.name = 'Prima';
  A.save(true);
  const incoming = A.parseBackup(JSON.stringify({ v: 1, xp: 90, name: 'Dopo',
    days: { [k]: { min: 15 } }, cards: { avl: { n: 1 } }, session: { mode: 'focus' } }));
  assert(incoming.ok && incoming.state.days[k].q?.minutes === 15 && !incoming.state.session &&
    incoming.state.cards.avl.box === 1 && incoming.state.cards.avl.due === k, 'Normalizza giorni, carte e timer incompleti');
  for (const bad of [{app:'asd-quest',format:2,state:[]}, {app:'asd-quest',format:2,state:{}},
    {app:'asd-quest',format:3,state:{xp:2}}, {v:1,days:[]}, {v:1,xp:20,days:{[k]:null}}]) {
    assert(!A.parseBackup(JSON.stringify(bad)).ok, 'Rifiuta un profilo non valido prima della conferma');
  }
  const failWrite = key => { sandbox.localStorage.setItem = (keyIn, value) => {
    if (keyIn === key) throw Object.assign(new Error('quota'), {name:'QuotaExceededError'});
    originalWrite(keyIn, value);
  }; };
  assert(A.applyBackup(incoming.state) && A.S.name === 'Dopo', 'Importazione di un giorno parziale');
  try { assert(view('oggi').includes('15'), 'Giorno incompleto visualizzabile'); }
  catch (e) { assert(false, 'Giorno incompleto non renderizzato: ' + e.message); }
  for (const key of [A.SNAP_KEY, A.BAK_KEY, A.KEY]) {
    const before = A.S, stored = [A.KEY, A.BAK_KEY, A.SNAP_KEY].map(x => storage.get(x));
    failWrite(key);
    assert(!A.restoreSnapshot() && A.S === before && !A.saveStatus.ok, 'Ripristino fallito conserva il profilo attivo: ' + key);
    assert(!A.applyBackup(A.fresh()) && A.S === before, 'Importazione fallita senza sostituzione: ' + key);
    click('reset', {sure:'1'});
    assert(A.S === before && [A.KEY,A.BAK_KEY,A.SNAP_KEY].every((x,i) => storage.get(x) === stored[i]), 'Reset fallito conserva anche copia e annullamento: ' + key);
    sandbox.localStorage.setItem = originalWrite;
  }
  assert(A.restoreSnapshot() && A.S.name === 'Prima' && A.getSnapshot().summary.name === 'Dopo', 'Annullamento ancora disponibile dopo errore');
  click('reset', {sure:'1'});
  assert(!A.S.name && A.restoreSnapshot() && A.S.name === 'Prima', 'Reset riuscito e recuperabile');
  storage.set(A.KEY, '[]');
  assert(A.load().name === 'Prima' && A.saveStatus.recovered, 'Profilo principale strutturalmente corrotto recuperato da .bak');
  const partial = { v: 1, xp: 100, days: { [k]: { min: 42, qs: ['minutes','missing','early'] }, bad: null } };
  storage.delete(A.BAK_KEY);
  storage.set(A.KEY, JSON.stringify(partial));
  const salvaged = A.load();
  assert(salvaged.xp === 100 && salvaged.days[k].min === 42 && !salvaged.days.bad && !salvaged.days[k].qs, 'Senza .bak recupera i giorni leggibili e rigenera le missioni sconosciute');
  A.S = A.fresh();
  A.S.bond = 650;
  assert(A.saveSummary().stage === A.Rel.stageName(), 'Anteprima del backup rispetta le date della relazione');

  A.S = A.fresh();
  A.S.settings.exam = '2027-02-20';
  clock('2027-02-04', 14);
  const future = view('mappa');
  assert(future.includes('<b>16</b><span><strong>giorni all’esame') && future.includes('febbraio') && !future.includes('Fatto. Comunque') &&
    getEl('cdN').textContent === '16', 'Appello spostato dopo il piano, stessa data per HUD e timeline');
  assert(!view('oggi').includes('23 di 7') && view('oggi').includes('Mantenimento'), 'Mantenimento senza contatore oltre il limite');
  clock('2027-02-20', 14);
  assert(view('mappa').includes('Oggi è l’esame') && !A.examPassed(), 'Giorno della prova');
  clock('2027-02-20', 18);
  assert(view('mappa').includes('exam past') && !getEl('cdBox').classList.contains('urgent'), 'Fine prova coerente con la storia alle 18');
  clock('2026-12-15', 12);
  A.S.settings.exam = '2026-12-20';
  const earlyExam = view('mappa');
  assert(earlyExam.includes('<b>5</b><span><strong>giorni all’esame') && earlyExam.indexOf('tl-item exam') < earlyExam.indexOf('tl-item ph-p3'), 'Appello anticipato in ordine cronologico');
  A.S.rel.examDone = A.today();
  assert(view('mappa').includes('exam past') && getEl('cdN').textContent === '—', 'Conferma manuale chiude il conto alla rovescia');
  A.S = A.fresh();
  assert(A.examDay() === A.PLAN_END && view('mappa').includes('fine piano'), 'Appello predefinito alla fine del piano');

  clock(k, 14);
  A.S = A.fresh();
  for (const c of A.CARDS.slice(0,5)) A.collect(c.id);
  const ids = () => A.questsFor(k).map(q => q.id);
  assert(!ids().includes('early') && ids().includes('worry'), '30 dicembre: prova pomeridiana con missioni fattibili');
  const d = A.day();
  d.qs = ['minutes','worry','early']; d.q = {minutes:120,worry:1};
  clock(k, 10);
  assert(ids().includes('early'), 'Prima delle 11 la missione è ancora disponibile');
  clock(k, 11);
  const replaced = ids();
  assert(!replaced.includes('early') && new Set(replaced).size === 3 && d.q.minutes === 120 && d.q.worry === 1, 'Cambio gratuito alle 11 preserva le altre missioni');
  A.S = A.load();
  assert(ids().join() === replaced.join(), 'Sostituzione persistita');
  A.emit('min',30);
  const q = A.QUESTS[replaced[2]];
  A.emit(q.ev, q.n);
  assert(A.openChest() && !A.openChest(), 'Scrigno riscattabile una sola volta dopo la sostituzione');
  const xpAfterChest = A.S.xp;
  A.emit(q.ev, q.n);
  assert(A.S.xp === xpAfterChest && !A.openChest(), 'Né missione né scrigno pagano due volte');
  A.S = A.fresh();
  A.day().qs = ['minutes','topic','early'];
  A.TOPICS.forEach(t => { A.S.topics[t.id] = 3; });
  const double = ids();
  assert(new Set(double).size === 3 && !double.includes('early') && !double.includes('topic'), 'Due sostituzioni simultanee senza duplicati');
  A.S = A.fresh();
  A.day().qs = ['minutes','early','topic'];
  A.day().q.early = 1;
  A.TOPICS.forEach(t => { A.S.topics[t.id] = 3; });
  assert(ids().includes('early') && !ids().includes('topic'), 'Missione finita protetta e nessuna stella impossibile');
  A.S = A.fresh();
  A.day().qs = ['minutes','early','topic'];
  A.TOPICS.forEach(t => { A.S.topics[t.id] = 3; });
  A.S.topics.a01 = 2;
  A.setStar('a01',3);
  assert(A.day().q.topic === 1 && ids().includes('topic'), 'Ultima stella assegnata prima di rivalutare la fattibilità');
  A.S = A.fresh();
  A.day().qs = ['minutes','early','step'];
  clock(k,10);
  A.ui.startSession(120,'exam');
  clock(k,12);
  assert(ids().includes('early') && A.day().q.early === 1, 'Prova iniziata prima delle 11 valida anche oltre le 11');
  A.S = A.fresh();
  clock(k,10);
  A.day().qs = ['minutes','early','step'];
  A.ui.startSession(5,'break');
  assert(!A.day().q.early, 'Una pausa non completa la missione mattutina');
  A.S.session = null;
  sandbox.document.visibilityState = 'visible';
  docListeners.visibilitychange.forEach(fn => fn());
  view('oggi');
  clock(k,11);
  docListeners.visibilitychange.forEach(fn => fn());
  assert(!getEl('view').innerHTML.includes('prima delle 11'), 'Ritorno alla scheda alle 11 aggiorna Oggi senza ricaricare');
  A.now = origNow;
}

/* ---------- 20. P1: dalla prima lezione alla correzione dell'ultima prova ---------- */
{
  const at = (day, hour = 14) => { A.now = () => new Date(day + 'T' + String(hour).padStart(2,'0') + ':00:00'); };
  const reset = () => { storage.clear(); A.events.length = 0; A.S = A.fresh(); };
  const click = (act, arg) => {
    const b = { dataset: { act, arg } };
    docListeners.click.forEach(fn => fn({ target: { closest: () => b }, preventDefault() {} }));
  };
  at('2026-12-12'); reset();
  const coverage = new Set(A.TOPICS.flatMap(t => A.cardsFor(t.id)));
  assert(coverage.size === 34 && A.CARDS.every(c => coverage.has(c.id)), 'Tutte le 34 carte sono raggiungibili dal corso');
  assert(A.TOPICS.every(t => A.cardsFor(t.id).length > 0) && !A.cardsFor('c_nuovo').length, 'Copertura dei 19 argomenti e vuoto per temi personalizzati');
  click('library','a08');
  assert(getEl('modalBox').innerHTML.includes('Alberi AVL') && getEl('modalBox').innerHTML.includes('Alberi 2-3'), 'Entrambe le leggendarie accessibili senza aver pescato');
  click('practice','a08'); click('reveal'); click('grade','0'); click('reveal'); click('grade','2');
  assert(!Object.keys(A.S.review).length && A.S.xp === 30 && A.S.stats.quiz === 0, 'La pratica è neutra');
  click('schedule','a08');
  assert(A.dueCards().length === 2 && !Object.keys(A.S.cards).length, 'Studio e collezione indipendenti');
  click('topicdue','a08'); click('grade','0'); click('grade','1');
  assert(A.dueCards().join() === 'avl' && A.S.review.t23.due === '2026-12-13', 'Errore oggi, quasi domani');
  assert(getEl('modalBox').innerHTML.includes('Riprova gli errori') && A.nextStudy().card === 'avl', 'Riepilogo e Oggi propongono la domanda sbagliata');
  const paid = A.S.xp;
  click('retryquiz'); click('grade','2');
  assert(!A.dueCards().length && A.S.xp === paid && A.S.stats.quiz === 2, 'Un solo premio per domanda e giorno');
  A.collect('avl'); A.schedule(['avl']); A.S = A.load();
  assert(A.S.cards.avl.box === 2 && A.S.review.avl.due === '2026-12-13', 'Pescata e programmazione non azzerano la scatola');
  const before = JSON.stringify(A.S.review);
  click('practice','a08'); click('grade','0');
  assert(JSON.stringify(A.S.review) === before && !A.answer('avl',2), 'Nessun anticipo o alterazione in pratica libera');
  at('2026-12-13');
  assert(A.answer('avl',2) && A.S.review.avl.due === '2026-12-15' && A.S.stats.quiz === 3, 'Ripasso il giorno successivo');
  reset();
  const legacy = { v:1, xp:72, petals:33, topics:{t_bst:3,t_hash:2,t_heap:1,t_mst:3,a10:3}, cards:{
    hash:{n:2,box:4,due:'2026-12-24'},rbt:{n:1,box:2,due:'2026-12-22'}}, ach:{night_owl:'2026-12-11'} };
  const p = A.parseBackup(JSON.stringify(legacy));
  assert(p.ok && p.state.topics.a07 === 3 && p.state.topics.a10 === 3 && p.state.topics.a19 === 3 && !p.state.topics.a14, 'Migra equivalenze, mai declassare, attendi conferma per heap');
  assert(JSON.parse(p.state.legacyRaw).cards.rbt.box === 2 && p.state.review.hash.box === 4, 'Archivio originale e scatola legacy');
  A.applyBackup(p.state);
  assert(A.transferTopic('t_heap','a14') && !A.transferTopic('t_heap','a04'), 'Conferma unica di un’associazione incerta');
  A.setStar('a07',3); A.S = A.load();
  assert(A.S.topics.a07 === 2 && A.S.starMax.a07 === 3 && A.S.achClaimed.night_owl, 'Ricarica non riapplica la migrazione e conserva traguardi storici');
  A.setStar('a07',3); A.setStar('a14',1); A.setStar('a14',1);
  assert(A.S.xp === 72 && A.S.petals === 33 && A.S.topics.a14 === 1, 'Ripristinare stelle migrate non ripaga');
  const v2 = A.parseBackup(A.exportBackup().json);
  assert(v2.ok && v2.state.legacyRaw === p.state.legacyRaw && v2.state.transferred.t_heap === 'a14', 'Esportazione e reimportazione idempotenti');
  reset();
  A.day().qs = ['minutes','step','plan'];
  A.setStar('a08',1); A.setStar('a08',1); A.S = A.load(); A.setStar('a08',1);
  assert(A.S.xp === 45 && A.S.petals === 24, 'Una sola prima stella pagata anche dopo reload');
  A.setStar('a08',2);
  assert(A.S.xp === 70, 'La seconda stella vale solo i 25 XP nuovi');
  reset(); at('2026-12-14',1);
  A.finishSession(1,{partial:true});
  assert(!A.S.streak.count, 'Un solo minuto non basta');
  A.finishSession(4,{partial:true});
  assert(A.S.streak.count === 1, 'Cinque minuti cumulativi mantengono la serie');
  A.day().min = 265;
  assert(A.finishSession(15).xp === 10 && !A.S.ach.night_owl && !A.S.ach.maratona, 'Dimezza solo i minuti oltre soglia e non premia lo studio notturno');
  A.finishBreak();
  assert(!!A.S.ach.night_owl, 'Pausa completata dopo lo studio');
  at('2026-12-15'); A.day().rest = true; A.markActive();
  at('2026-12-16'); A.finishSession(5,{mode:'five'});
  assert(!!A.S.ach.maratona, 'Ripresa dopo il giorno di riposo');
  reset(); at('2027-01-05',23);
  const exam = A.finishSession(150,{mode:'exam'}).exam;
  exam.score = '22/30';
  assert(A.addMistake(0,'a08','Procedimento','Rotazione doppia','2027-01-06'), 'Registra errore del 5 gennaio');
  assert(!A.addMistake(0,'missing','Calcolo','Prova','2027-01-06'), 'Rifiuta argomenti mancanti');
  at('2027-01-06',0); A.S = A.load();
  assert(A.nextStudy().exam === 0 && A.nextStudy().topicId === 'a08' && A.S.exams[0].score === '22/30', 'Dopo mezzanotte la correzione segue la prova anche nel capitolo 5');
  A.retryMistake(0,0,false);
  assert(A.nextStudy().exam == null && A.pendingErrors()[0].e.due === '2027-01-07', 'Errore rinviato di un giorno');
  at('2027-01-07'); A.retryMistake(0,0,true);
  assert(!A.pendingErrors().length && A.S.exams[0].errors[0].tries === 2, 'Secondo tentativo risolto resta nel registro');
  const res = A.finishSession(25,{mode:'focus',topicId:'a08'});
  getEl('resultTopic').value = 'a08'; click('outcome','2');
  assert(res.log.result === 2 && res.log.topicId === 'a08' && res.log.min === 25 && A.S.topics.a08 === 2, 'Riflessione finale con ID, durata, risultato e stelle');
  A.S = A.fresh();
  windowListeners.storage.forEach(fn => fn({key:A.KEY}));
  assert(A.S.sessions[0].result === 2 && A.S.exams[0].errors[0].solved, 'Cambio scheda recupera registro e cronologia');
  reset(); at('2026-12-12');
  const first = A.nextStudy();
  A.finishSession(5,{mode:'five',topicId:first.topicId});
  assert(A.nextStudy().topicId !== first.topicId && first.why.includes('18'), 'Proposta legata alla scadenza con rotazione degli argomenti');
  reset();
  const five = A.CARDS.slice(0,5).map(c => c.id);
  A.schedule(five);
  A.day().qs = ['minutes','quiz','step'];
  A.answer(five[0],0); A.answer(five[0],0);
  assert(A.day().q.quiz === 1 && A.questsFor(A.today()).some(q => q.id === 'quiz'), 'Il tentativo ripetuto non duplica la missione né la rende impossibile');
  five.slice(1).forEach(id => A.answer(id,2));
  assert(A.day().q.quiz === 5 && A.S.stats.quiz === 5, 'Cinque domande distinte completano la missione a collezione vuota');
  reset();
  A.S = A.sanitizeState({v:1,xp:70,topics:{t_heap:1}});
  const write = sandbox.localStorage.setItem;
  sandbox.localStorage.setItem = () => { throw new Error('Storage'); };
  assert(!A.transferTopic('t_heap','a14') && !A.S.topics.a14 && !A.S.transferred.t_heap, 'Conferma non salvata ripetibile');
  sandbox.localStorage.setItem = write;
  assert(A.transferTopic('t_heap','archive') && !A.S.topics.a14 && A.S.topics.t_heap === 1, 'Archivio conserva i progressi senza attribuire stelle');

  // Nuovo contesto di esecuzione per ogni apertura, solo localStorage in comune.
  const reopen = () => {
    const page = { ...sandbox, location:{hash:'#oggi'}, document:{...sandbox.document,addEventListener(){}}, addEventListener(){} };
    delete page.AQ;
    page.window = page.globalThis = page;
    vm.createContext(page);
    for (const file of foundScripts) vm.runInContext(fs.readFileSync(path.join(ROOT,file),'utf8'),page,{filename:file});
    return page.AQ;
  };
  reset();
  A.S.session = {mode:'exam',dur:7200000,start:clockBase - 600000,paused:0,pausedAt:null};
  A.save(true);
  const running = reopen();
  assert(running.S.session?.mode === 'exam' && !running.S.exams.length, 'Riapertura della simulazione in corso senza esito prematuro');
  running.S.session.start = clockBase - 7200001;
  running.save(true);
  const finished = reopen();
  assert(!finished.S.session && finished.S.exams.length === 1 && finished.S.stats.min === 120, 'Simulazione scaduta registrata alla riapertura');
  const again = reopen();
  assert(again.S.exams.length === 1 && again.S.stats.moodle === 1 && again.S.stats.min === 120, 'Ricaricare non accredita due volte la prova');

  /* P2 · calendario, promesse, orale facoltativo e isolamento dei dati */
  at('2027-03-01'); reset();
  const spec = {start:'2027-03-01',end:'2027-03-31',exam:'2027-04-02',weekdays:[1,3,5]};
  const model = JSON.stringify(A.PHASES), plan = A.makePlan(spec);
  assert(plan.days.length === 14 && !A.S.plan && !storage.size, 'Anteprima del piano senza scritture');
  assert(!A.makePlan({...spec,weekdays:[]}) && !A.makePlan({...spec,exam:'2027-03-23'})
    && !A.makePlan({...spec,start:'2027-02-29'}) && !A.makePlan({...spec,exam:'2037-01-01'}), 'Validazione intervallo e disponibilità');
  for (const n of [6,7,10,33,90,365]) {
    const dates = A.makePlan({...spec, weekdays:[0,1,2,3,4,5,6],end:A.addDays(spec.start,n-1),exam:A.addDays(spec.start,n)});
    const parts = dates.phases.slice(1,6);
    assert(parts.every(p => p.study.length > 0) && parts[3].study.length >= 2 &&
      parts.flatMap(p => p.study).join() === dates.days.join() && dates.days.length === n, 'Copertura esatta delle giornate · ' + n);
  }
  A.S.name = 'Fittizio'; A.S.rel.examDone = '2027-01-12'; A.S.bond = 500; A.S.rel.stage = 3;
  A.S.topics.a08 = 3; A.S.claimed.boss_tree = A.today(); A.save(true);
  const oldWrite = sandbox.localStorage.setItem;
  for (const key of [A.ARCHIVE_KEY,A.SNAP_KEY,A.BAK_KEY,A.KEY]) {
    sandbox.localStorage.setItem = (k,v) => { if (k === key) throw Error('quota'); oldWrite(k,v); };
    assert(!A.applyPlan(spec) && !A.S.plan && !A.previousCampaign() && !A.getSnapshot(), 'Rollback nuovo appello · ' + key);
    sandbox.localStorage.setItem = oldWrite;
  }
  assert(A.applyPlan(spec) && A.previousCampaign().rel.examDone === '2027-01-12' && !A.examPassed(), 'Nuovo appello e vecchia campagna indipendenti');
  A.S = A.load();
  assert(A.examDay() === spec.exam && A.S.topics.a08 === 3 && A.bondTier() === 3 && A.S.claimed.boss_tree, 'Riapertura senza regressione di tappe e vittorie');
  assert(JSON.stringify(A.PHASES) === model && A.milestone('2026-12-19') === plan.phases[2].study[0], 'Tappe adattate senza mutare il calendario originale');
  const p4 = A.phases()[4];
  assert(A.phaseStats(p4).total === p4.study.length && p4.study.every((k,j) => A.target(k).kind === (j%2 ? 'corr':'prova')), 'Prova e correzione alternano solo sui giorni disponibili');
  A.markActive(); at('2027-03-02');
  assert(A.offDay(A.today()) && !A.recovery(), 'Giorno libero');
  at('2027-03-03');
  assert(!A.streakView().willFreeze && A.recovery() === 15, 'Recupero limitato al blocco iniziale');
  A.markActive();
  assert(A.S.streak.count === 2 && A.S.streak.freezes === 1,'Nessuna protezione consumata nei giorni liberi');
  assert(!A.SCENE_BY.R4.ok({today:'2027-03-25',stage:3,hour:19}) &&
    A.SCENE_BY.R4.ok({today:'2027-12-25',stage:3,hour:19}) && A.SCENE_BY.R7.ok({today:'2028-01-01',hour:12}), 'Festività reali anche negli anni successivi');
  const victory = JSON.stringify(A.S.claimed), rewards = [A.S.xp,A.S.bond,A.S.petals].join();
  click('oral'); click('rotation','r');
  assert(A.S.oral.result === 'rotation' && getEl('modalBox').innerHTML.includes('sinistra su 10'), 'Rotazione errata con soluzione');
  at('2027-03-05');
  assert(A.nextStudy().oral && A.nextStudy().topicId === 'a08','L’orale ritorna in Oggi');
  click('rotation','lr'); click('oralresult','explanation');
  assert(A.load().oral.result === 'explanation', 'Punto debole della spiegazione persistito');
  click('oralresult','done');
  assert(!A.oralTip() && JSON.stringify(A.S.claimed) === victory && rewards === [A.S.xp,A.S.bond,A.S.petals].join(), 'Orale facoltativo e senza premi duplicati');

  at('2027-03-06'); reset(); A.S.onboarded = true;
  A.S.exams.push({day:'2027-03-05',min:120,errors:[]});
  A.addMistake(0,'a19',A.ERROR_CAUSES[0],'Esercizio 17 · Prim e Kruskal',A.today());
  A.addMistake(0,'a08',A.ERROR_CAUSES[1],'Esercizio 20 · AVL',A.today());
  const gp = A.Rel.addPromise({id:'graphs_review',what:'Grafi',at:'after',afterDays:0});
  const tp = A.Rel.addPromise({id:'avl_teach',what:'AVL',at:'after',afterDays:0});
  const note = A.S.exams[0].errors[0], sayBefore = A.Dlg.say;
  let answers;
  A.Dlg.say = (lines, opts = {}) => { answers = opts.choices; if (!answers && opts.after) opts.after(); };
  for (const mood of ['ansia','troppo']) {
    A.day().mood = mood;
    assert(!A.Rel.exerciseFor() && !A.Rel.duePromise('after'), 'Nessun richiamo automatico · ' + mood);
  }
  A.day().mood = null;
  assert(A.Rel.promiseScene(tp).beats[0].lines.join().includes('Esercizio 20'), 'Promessa AVL collegata alla prova giusta');
  const scene = A.Rel.promiseScene(gp);
  assert(scene.beats[0].lines.join().includes('Esercizio 17') && scene.beats[0].lines.join().includes('solo albero'), 'Richiamo puntuale su Prim');
  A.Rel.play(scene); answers[1].fn();
  assert(!note.tries && !note.solved && note.due === '2027-03-07' && gp.status === 'postponed' && !A.S.bond,'Rinvio neutro');
  at('2027-03-07'); A.Rel.play(A.Rel.promiseScene(gp)); answers[0].fn();
  assert(gp.status !== 'kept' && !note.solved, 'Nessun credito prima della verifica');
  answers[0].fn(); A.Dlg.say = sayBefore;
  assert(note.solved && note.tries === 1 && gp.status === 'kept' && !A.Rel.exerciseFor('graph'), 'Soluzione esplicita sul solo esercizio selezionato');

  const secret = 'NOME_PRIVATO';
  A.S.name = secret; A.S.legacyRaw = secret; A.S.thoughts.push(secret); A.S.rel.answers.q = secret;
  A.S.exams[0].score = secret; A.S.settings.bundle = secret; A.S.letters.replies.a = secret;
  A.S.achClaimed.worry = A.today(); A.S.topics.a08 = 2; A.S.claimed.boss_graph = A.today();
  A.S.stats.min = 190; A.S.review.avl = {due:A.today(),box:1,grade:0,private:secret};
  A.S.custom = [{id:'private',n:secret,g:'tree'}]; A.S.extra = secret;
  A.save(true);
  const reduced = A.exportBackup('progress'), pub = A.parseBackup(reduced.json);
  assert(pub.ok && !reduced.json.includes(secret) && !reduced.filename.includes(secret.toLowerCase()) && !A.saveMeta().lastExportAt, 'Export ridotto senza dati liberi o falso backup completo');
  assert(pub.state.topics.a08 === 2 && pub.state.stats.min === 190 && pub.state.claimed.boss_graph &&
    pub.state.review.avl.grade === 0 && !pub.state.achClaimed.worry && pub.state.exams.length === 0, 'Progressi didattici ripristinabili separatamente');
  assert(A.exportBackup().json.includes(secret) && A.S.name === secret,'Profilo completo intatto');
  assert(A.applyPlan(spec) && A.previousCampaign().name === secret,'Archivio separato prima della cancellazione');
  storage.set('esterno','intatto');
  const removeBefore = sandbox.localStorage.removeItem;
  sandbox.localStorage.removeItem = () => { throw Error('no'); };
  assert(!A.eraseProfile() && A.S.name === secret, 'Errore cancellazione segnalato');
  sandbox.localStorage.removeItem = removeBefore;
  assert(A.eraseProfile() && !A.save(true) && storage.size === 1 && storage.get('esterno') === 'intatto' &&
    !A.load().name && !A.previousCampaign(), 'Cancellazione circoscritta a tutte le copie ASD Quest, anche dopo pagehide');
}

/* ---------- 21. Fitness functions: modularità, ignore AI, Single Source of Truth e freschezza doc ---------- */
{
  /* 21a. Tutti i CSS e gli script dichiarati in index.html esistono su disco */
  const foundCss = [...indexHtml.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/g)].map(m => m[1]);
  assert(foundCss.includes('css/style.css') && foundCss.includes('css/emblem.css'), 'index.html carica css/style.css e css/emblem.css');
  foundCss.concat(foundScripts).forEach(rel => assert(fs.existsSync(path.join(ROOT, rel)), `Asset codice presente su disco: ${rel}`));

  /* 21b. File ignore per agenti AI presenti e filtrano prove-stile/ */
  ['.aiignore', '.claudeignore', '.cursorignore'].forEach(f => {
    const full = path.join(ROOT, f);
    const ok = fs.existsSync(full) && fs.readFileSync(full, 'utf8').includes('prove-stile/');
    assert(ok, `${f} presente e protegge il contesto escludendo prove-stile/`);
  });

  /* 21c. Doc-freshness: ogni percorso locale citato in AGENTS.md esiste realmente */
  const agentsMd = fs.readFileSync(path.join(ROOT, 'AGENTS.md'), 'utf8');
  assert(agentsMd.split('\n').length <= 120, `AGENTS.md resta snello (<=120 righe, attuale ${agentsMd.split('\n').length})`);
  const referencedPaths = [...new Set([...agentsMd.matchAll(/`((?:js|css|docs|tools|tests|prove-stile)\/[A-Za-z0-9_.\-\/]+\.(?:js|css|md|py))`/g)].map(m => m[1]))];
  assert(referencedPaths.length >= 15, `AGENTS.md contiene puntatori concreti ai moduli (${referencedPaths.length})`);
  referencedPaths.forEach(rel => assert(fs.existsSync(path.join(ROOT, rel)), `Percorso citato in AGENTS.md esistente: ${rel}`));

  /* 21d. Freschezza automatica di docs/CODE_MAP.md */
  const { buildMap } = require(path.join(ROOT, 'tools/gen_code_map.js'));
  const curMap = fs.readFileSync(path.join(ROOT, 'docs/CODE_MAP.md'), 'utf8').replace(/\r\n/g, '\n');
  assert(curMap === buildMap(), 'docs/CODE_MAP.md allineato al codice (rigenera con: node tools/gen_code_map.js)');

  /* 21e. Single Source of Truth: OUTFITS <-> OUTFIT_SPEC e validExprs <-> AQ.Hana.EXPR */
  const outfitSpec = A._hanaRig && A._hanaRig.OUTFIT_SPEC;
  assert(!!outfitSpec && A.OUTFITS.every(o => !!outfitSpec[o.id]), 'Ogni vestito in AQ.OUTFITS è registrato nel registro unico OUTFIT_SPEC');
  assert(!!A.Hana.EXPR && [...validExprs].every(e => e in A.Hana.EXPR), 'Ogni espressione valida è presente in AQ.Hana.EXPR');

  /* 21f. Budget anti-monolite sui moduli estratti + assenza selettori CSS morti rimossi */
  foundScripts.filter(f => f.startsWith('js/story/') || f.startsWith('js/ui/')).forEach(rel => {
    const nLines = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n').length;
    assert(nLines <= 650, `Modulo ${rel} sotto budget anti-monolite (${nLines} <= 650 righe)`);
  });
  const uiLines = fs.readFileSync(path.join(ROOT, 'js/ui.js'), 'utf8').split('\n').length;
  assert(uiLines <= 1700, `js/ui.js core resta compatto (${uiLines} <= 1700 righe)`);
  const cssNow = fs.readFileSync(path.join(ROOT, 'css/style.css'), 'utf8');
  assert(cssNow.includes('.tt.locked .sk-gem'), 'Fix bug visivo: .tt.locked .sk-gem attivo in css/style.css');
  ['.tess-cover', '.next-step', '.diary-grid', '.hana-seg'].forEach(dead => {
    assert(!cssNow.includes(dead), `Selettore CSS morto "${dead}" non è rientrato in css/style.css`);
  });
}

console.log(`ASD Quest verify: ${pass} passed, ${fail} failed`);
if (failures.length) {
  console.error('FAILURES:\n - ' + failures.join('\n - '));
  process.exit(1);
}
