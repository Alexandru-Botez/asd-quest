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
const EXPECTED_SCRIPTS = ['js/data.js', 'js/game.js', 'js/hana.js', 'js/story.js', 'js/rel.js', 'js/letters.js', 'js/ui.js'];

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
    addEventListener: (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); },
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

const sandbox = {
  console, Math, Date, Object, Array, String, Number, Boolean, Set, Map, JSON, RegExp, Error,
  setTimeout: () => 1, clearTimeout: () => {}, setInterval: () => 1, clearInterval: () => {},
  matchMedia: () => ({ matches: true }),
  localStorage: {
    getItem: k => storage.has(k) ? storage.get(k) : null,
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: k => storage.delete(k)
  },
  location: { hash: '#oggi' },
  scrollTo: () => {},
  addEventListener: () => {},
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
    addEventListener: () => {}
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

/* ---------- 4. Controllo handler data-act e data-form in index.html e ui.js ---------- */
const uiSrc = fs.readFileSync(path.join(ROOT, 'js/ui.js'), 'utf8');
const actBlock = uiSrc.match(/const ACT = \{([\s\S]*?)\n  \};/);
const formBlock = uiSrc.match(/const FORMS = \{([\s\S]*?)\n  \};/);
assert(!!actBlock && !!formBlock, 'Blocchi ACT e FORMS individuati in js/ui.js');
const actKeys = new Set([...actBlock[1].matchAll(/^\s{4}([a-zA-Z0-9_]+)\s*:/gm)].map(m => m[1]));
const formKeys = new Set([...formBlock[1].matchAll(/^\s{4}([a-zA-Z0-9_]+)\s*:/gm)].map(m => m[1]));
// Shorthand methods/properties like `close,`
[...actBlock[1].matchAll(/^\s{4}([a-zA-Z0-9_]+)\s*,/gm)].forEach(m => actKeys.add(m[1]));

const combinedMarkup = indexHtml + '\n' + uiSrc;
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
A.offset = A.diffDays(A.dkey(new Date()), '2026-12-25');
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
A.offset = A.diffDays(A.dkey(new Date()), '2027-01-11');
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

A.offset = A.diffDays(A.dkey(new Date()), '2027-01-05');
assert(A.SCENE_BY.R6.ok(A.relCtx()), 'R6 raggiungibile anche il 5 gennaio');
A.S.rel.seen.R6 = '2027-01-05';
assert(!A.SCENE_BY.R8.ok(A.relCtx()), 'R8 aspetta il giorno dopo R6');
A.offset = A.diffDays(A.dkey(new Date()), '2027-01-06');
assert(A.SCENE_BY.R8.ok(A.relCtx()), 'R8 parte il giorno dopo R6');
A.S.rel.seen.R8 = '2027-01-06';
A.Letters.sync(true);
assert(A.Letters.isUnlocked('h_thesis') && A.Letters.renderData(A.LETTER_BY.h_thesis).body.join(' ').includes('Nuvole Bianche'), 'h_thesis cita q_song');

A.offset = A.diffDays(A.dkey(new Date()), '2027-01-13');
A.S.rel.seen.R10 = '2027-01-13'; A.S.rel.flags.answer = 'no';
assert(!A.SCENE_BY.R12.ok(A.relCtx()), 'R12 non parte lo stesso giorno del rifiuto in R10');
A.offset = A.diffDays(A.dkey(new Date()), '2027-01-14');
assert(A.SCENE_BY.R12.ok(A.relCtx()), 'R12 parte il giorno dopo');

A.S.bond = 30;
const lowBeats = A.SCENE_BY.R10.beats(A.relCtx()).filter(b => !b.if || b.if(A.relCtx()));
assert(lowBeats.length === 2 && lowBeats[1].lines.map(l => typeof l === 'function' ? l(A.relCtx()) : l).join(' ').includes('ricominciassimo da zero'), 'R10 ramo tappa bassa');
A.S.bond = 650;
const highBeats = A.SCENE_BY.R10.beats(A.relCtx()).filter(b => !b.if || b.if(A.relCtx()));
assert(highBeats.length === 2 && highBeats[1].lines.map(l => typeof l === 'function' ? l(A.relCtx()) : l).join(' ').includes('Mi piaci da morire'), 'R10 ramo tappa alta');

A.S.settings.intensity = 'intensa';
A.offset = A.diffDays(A.dkey(new Date()), '2027-01-04');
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
  A.STORY.forEach(sc => {
    const c = A.relCtx();
    const beats = typeof sc.beats === 'function' ? sc.beats(c) : sc.beats;
    beats.forEach(b => {
      (b.lines || []).forEach(l => {
        const v = typeof l === 'function' ? l(c) : l;
        (Array.isArray(v) ? v : [v]).filter(Boolean).forEach(s => { checkExpr(s, `story:${sc.id}`); checkText(A.T(s), `story:${sc.id}`, g); });
      });
      (b.ch || []).forEach(ch => {
        checkText(A.T(ch.l), `story:${sc.id}:ch`, g);
        (ch.lines || []).forEach(l => {
          const v = typeof l === 'function' ? l(c) : l;
          (Array.isArray(v) ? v : [v]).filter(Boolean).forEach(s => { checkExpr(s, `story:${sc.id}:ch`); checkText(A.T(s), `story:${sc.id}:ch`, g); });
        });
      });
    });
  });
  A.DATES.forEach(dt => {
    const c = A.relCtx();
    dt.beats.forEach(b => {
      (b.lines || []).forEach(l => {
        const v = typeof l === 'function' ? l(c) : l;
        (Array.isArray(v) ? v : [v]).filter(Boolean).forEach(s => { checkExpr(s, `date:${dt.id}`); checkText(A.T(s), `date:${dt.id}`, g); });
      });
      (b.ch || []).forEach(ch => {
        checkText(A.T(ch.l), `date:${dt.id}:ch`, g);
        (ch.lines || []).forEach(l => {
          const v = typeof l === 'function' ? l(c) : l;
          (Array.isArray(v) ? v : [v]).filter(Boolean).forEach(s => { checkExpr(s, `date:${dt.id}:ch`); checkText(A.T(s), `date:${dt.id}:ch`, g); });
        });
      });
    });
  });
  A.EVENTS.forEach(ev => {
    const c = A.relCtx();
    (ev.lines || []).forEach(l => {
      const v = typeof l === 'function' ? l(c) : l;
      (Array.isArray(v) ? v : [v]).filter(Boolean).forEach(s => { checkExpr(s, `event:${ev.id}`); checkText(A.T(s), `event:${ev.id}`, g); });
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
['#oggi', '#mappa', '#argomenti', '#carte', '#hana', '#posta', '#stile', '#guardaroba', '#traguardi', '#rifugio', '#opzioni'].forEach(h => {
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

console.log(`ASD Quest verify: ${pass} passed, ${fail} failed`);
if (failures.length) {
  console.error('FAILURES:\n - ' + failures.join('\n - '));
  process.exit(1);
}
