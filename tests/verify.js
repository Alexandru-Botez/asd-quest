#!/usr/bin/env node
/* ASD Quest — runner di verifica automatica zero-dipendenze (Node.js >= 18).
   Uso:
     node tests/verify.js                 # esegue tutte le suite
     node tests/verify.js --only=fitness  # esegue una o più suite (es. --only=rel,ui)
     node tests/verify.js --list          # elenca le suite disponibili */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const EXPECTED_CSS = [
  'css/tokens.css', 'css/base.css', 'css/stage.css', 'css/views.css',
  'css/hana-views.css', 'css/settings.css', 'css/emblem.css', 'css/responsive.css'
];
const EXPECTED_SCRIPTS = [
  'js/data.js', 'js/game.js', 'js/game-commands.js', 'js/hana-rig.js', 'js/hana.js', 'js/hana-scenes.js', 'js/dlg.js',
  'js/story/scenes.js', 'js/story/dates.js', 'js/story/events.js', 'js/story/promises.js',
  'js/rel.js', 'js/letters.js',
  'js/ui/shared.js', 'js/ui/sakura.js', 'js/ui/study.js', 'js/ui/hana.js', 'js/ui/rifugio.js', 'js/ui/settings.js', 'js/ui/session.js', 'js/ui.js'
];
const SUITES = [
  ['core', './suites/core.js'],
  ['rel', './suites/rel.js'],
  ['ui', './suites/ui.js'],
  ['hana', './suites/hana.js'],
  ['fitness', './suites/fitness.js']
];

const argv = process.argv.slice(2);
if (argv.includes('--list')) {
  console.log('Suite disponibili:', SUITES.map(s => s[0]).join(', '));
  process.exit(0);
}
const onlyArg = argv.find(a => a.startsWith('--only='));
const wanted = onlyArg ? new Set(onlyArg.slice(7).split(',').map(s => s.trim()).filter(Boolean)) : null;
if (wanted) {
  const known = new Set(SUITES.map(s => s[0]));
  for (const w of wanted) {
    if (!known.has(w)) {
      console.error(`Suite sconosciuta "${w}". Disponibili: ${[...known].join(', ')}`);
      process.exit(1);
    }
  }
}

let pass = 0, fail = 0;
const failures = [];
const assert = (cond, msg) => {
  if (cond) pass++;
  else { fail++; failures.push(msg); }
};

/* ---------- 1. Controllo index.html e ordine script ---------- */
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const foundCss = [...indexHtml.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/g)].map(m => m[1]);
const foundScripts = [...indexHtml.matchAll(/<script\s+src="([^"]+)"/g)].map(m => m[1]);
assert(
  JSON.stringify(foundScripts) === JSON.stringify(EXPECTED_SCRIPTS),
  `Ordine script in index.html non valido: atteso [${EXPECTED_SCRIPTS.join(', ')}], trovato [${foundScripts.join(', ')}]`
);

/* ---------- 2. Ambientazione DOM/Browser minimale ---------- */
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
const origNow = A.now;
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
const checkText = (txt, label, gender) => {
  if (/\[[^|\]]+\|[^\]]+\]/.test(txt)) assert(false, `Tag genere non risolto in ${label} (${gender}): ${txt}`);
  if (/\{(name|nick|herNick)\}/.test(txt)) assert(false, `Segnaposto non risolto in ${label} (${gender}): ${txt}`);
  if (/\bun compagna\b/i.test(txt)) assert(false, `Errore "un compagna" in ${label} (${gender})`);
  if (/\buna compagno\b/i.test(txt)) assert(false, `Errore "una compagno" in ${label} (${gender})`);
};

/* Profilo progredito condiviso: permette a ogni suite di girare anche isolata (--only=...) */
const seedRichProfile = () => {
  A.now = origNow;
  A.erased = false;
  A.offset = 0;
  const save = {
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
  storage.clear();
  sandbox.localStorage.setItem(A.KEY, JSON.stringify(save));
  A.offset = A.diffDays(A.dkey(new TestDate()), '2027-01-16');
  A.S = A.load();
  A.Letters.sync(true);
  A.Letters.reply('t1', 'c');
  ['t2', 't3', 'e_panic', 'h_xmas'].forEach(id => A.Letters.reply(id, 't'));
  for (let i = 0; i < 6; i++) A.Letters.grantSurprise();
  A.S.settings.exam = '2027-02-03';
  A.offset = A.diffDays(A.dkey(new TestDate()), '2027-02-02');
  A.Letters.sync(true);
  A.Letters.markSealedSeen('h_exam');
  A.Letters.forceUnseal('h_exam');
  A.Letters.markRead('h_exam');
};

const allCss = () => foundCss.map(rel => fs.readFileSync(path.join(ROOT, rel), 'utf8')).join('\n');

const T = {
  ROOT, fs, path, vm, A, sandbox, TestDate, clockBase, storage, getEl, gearEl, makeEl,
  docListeners, windowListeners, indexHtml, foundScripts, foundCss, EXPECTED_CSS, EXPECTED_SCRIPTS,
  assert, validScenes, validOutfits, validExprs, checkExpr, checkText, seedRichProfile, allCss
};

const activeSuites = SUITES.filter(([name]) => !wanted || wanted.has(name));
for (const [name, rel] of activeSuites) {
  require(rel)(T);
}

const label = wanted ? ` (${[...wanted].join(',')})` : '';
console.log(`ASD Quest verify${label}: ${pass} passed, ${fail} failed`);
if (failures.length) {
  console.error('FAILURES:\n - ' + failures.join('\n - '));
  process.exit(1);
}
