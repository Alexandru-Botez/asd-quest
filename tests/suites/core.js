/* Suite: core — invarianti namespace, data-act/data-form, AQ.T(), migrazione, Posta base, P0/P1 e comandi Session/Rifugio/Profile. */
module.exports = function runCore(T) {
  const { ROOT, fs, path, vm, A, sandbox, TestDate, clockBase, storage, getEl, docListeners, windowListeners, indexHtml, foundScripts, assert, validScenes, validOutfits, validExprs, checkExpr } = T;

/* ---------- 3. Invarianti strutturali: namespace, scenari, vestiti, espressioni ---------- */
assert(A && A.CARDS && A.STORY && A.Rel && A.Letters && A.ui, 'Namespace AQ completi');
assert(A.LETTERS.length === 24, `Attese 24 lettere/cartoline/bigliettini (22 base + 2 spicy), trovate ${A.LETTERS.length}`);
assert(A.STORY.length === 14, `Attese 14 scene della storia, trovate ${A.STORY.length}`);
assert(A.DATES.length === 18, `Attesi 18 appuntamenti interattivi (15 base + 3 spicy), trovati ${A.DATES.length}`);
assert(A.ACH.length === 29, `Attesi 29 traguardi, trovati ${A.ACH.length}`);
assert(A.ACH.filter(a => a.secret).length === 3, 'Attesi 3 traguardi segreti');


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


  /* ---------- Comandi centralizzati A.Session / A.Rifugio / A.Profile ---------- */
  {
    A.S = A.fresh(); storage.clear(); A.offset = 0;
    const sess = A.Session.start(25, 'focus', A.TOPICS[0]);
    assert(!!sess && A.S.session.dur === 1500000 && A.S.session.topicId === A.TOPICS[0].id, 'A.Session.start crea e salva sessione');
    A.Session.markMid(10);
    assert(A.S.session.mid === 10, 'A.Session.markMid aggiorna checkpoint');
    A.Session.togglePause();
    assert(!!A.S.session.pausedAt, 'A.Session.togglePause mette in pausa');
    A.Session.togglePause();
    assert(!A.S.session.pausedAt, 'A.Session.togglePause riprende');
    const cleared = A.Session.clear();
    assert(!!cleared && A.S.session === null, 'A.Session.clear chiude sessione');

    A.Rifugio.setMood('bene');
    assert(A.day().mood === 'bene' && A.S.bond >= 3, 'A.Rifugio.setMood registra umore e premia primo check-in');
    A.Rifugio.addPlan('Se sono bloccato', 'Faccio 5 minuti');
    assert(A.S.plans.length === 1 && A.S.plans[0].if === 'Se sono bloccato', 'A.Rifugio.addPlan salva piano');
    A.Rifugio.addWin('Capito heap sort');
    assert(A.S.wins[0].t === 'Capito heap sort', 'A.Rifugio.addWin salva vittoria');
    A.Rifugio.setTask('Ripasso alberi');
    A.Rifugio.addStep('Leggere AVL');
    assert(A.Rifugio.toggleStep(0, true) === true && A.S.steps.list[0].done, 'A.Rifugio.toggleStep premia una sola volta');
    assert(A.Rifugio.toggleStep(0, true) === false, 'A.Rifugio.toggleStep non premia due volte');
    A.Rifugio.deleteStep(0);
    assert(A.S.steps.list.length === 0, 'A.Rifugio.deleteStep rimuove passo');

    A.Profile.completeOnboarding('Alex', 'm');
    assert(A.S.onboarded && A.S.name === 'Alex' && A.S.gender === 'm', 'A.Profile.completeOnboarding salva profilo');
    A.Profile.setOutfit('casual');
    assert(A.S.outfit === 'casual', 'A.Profile.setOutfit aggiorna vestito');
    assert(A.Profile.addCustomTopic('tree', 'Alberi B') && A.S.custom.length === 1, 'A.Profile.addCustomTopic aggiunge argomento');
    const exIdx = A.Profile.addManualExam(A.today(), 120);
    assert(exIdx === 0 && A.Profile.setExamScore(0, '28/30') && A.S.exams[0].score === '28/30', 'A.Profile.addManualExam e setExamScore operativi');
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
  clock(A.addDays(A.PHASES[4].from, 2), 14);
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
  assert(!ids().includes('early') && ids().includes('worry'), 'Giorno di prova pomeridiano con missioni fattibili');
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
  const prevNow = A.now;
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
  reset(); const p1Start = A.PHASES[1].from; at(p1Start,1);
  A.finishSession(1,{partial:true});
  assert(!A.S.streak.count, 'Un solo minuto non basta');
  A.finishSession(4,{partial:true});
  assert(A.S.streak.count === 1, 'Cinque minuti cumulativi mantengono la serie');
  A.day().min = 265;
  assert(A.finishSession(15).xp === 10 && !A.S.ach.night_owl && !A.S.ach.maratona, 'Dimezza solo i minuti oltre soglia e non premia lo studio notturno');
  A.finishBreak();
  assert(!!A.S.ach.night_owl, 'Pausa completata dopo lo studio');
  at(A.addDays(p1Start,1)); A.day().rest = true; A.markActive();
  at(A.addDays(p1Start,2)); A.finishSession(5,{mode:'five'});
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
  assert(A.nextStudy().topicId !== first.topicId && first.why.includes(String(+A.PHASES[1].to.slice(-2))), 'Proposta legata alla scadenza con rotazione degli argomenti');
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
  assert(JSON.stringify(A.PHASES) === model && A.milestone(A.PHASES[2].from) === plan.phases[2].study[0], 'Tappe adattate senza mutare il calendario originale');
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
  A.now = prevNow;
  A.erased = false;
}
};
