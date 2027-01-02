/* Suite: rel — storia, anti-broncio, scansione testi/genere, spicy 18+, dialogo evoluto, doppio tono e disaccoppiamento DOM. */
module.exports = function runRel(T) {
  const { A, sandbox, TestDate, getEl, assert, checkExpr, checkText, seedRichProfile } = T;
  seedRichProfile();

/* ---------- 7. Flussi storia, orario esame e protezione anti-broncio ---------- */
const origNow = A.now;
A.S.rel.examDone = null;
A.now = () => new Date(2027, 1, 3, 14, 30, 0);
assert(!A.examPassed(), 'examPassed è FALSE alle 14:30 del giorno esame');
A.now = () => new Date(2027, 1, 3, 18, 5, 0);
assert(A.examPassed(), 'examPassed è TRUE alle 18:05 del giorno esame');
A.now = origNow;

A.offset = A.diffDays(A.dkey(new TestDate()), '2027-01-23');
assert(A.SCENE_BY.R6.ok(A.relCtx()), 'R6 raggiungibile anche il 23 gennaio');
A.S.rel.seen.R6 = '2027-01-23';
assert(!A.SCENE_BY.R8.ok(A.relCtx()), 'R8 aspetta il giorno dopo R6');
A.offset = A.diffDays(A.dkey(new TestDate()), '2027-01-24');
assert(A.SCENE_BY.R8.ok(A.relCtx()), 'R8 parte il giorno dopo R6');
A.S.rel.seen.R8 = '2027-01-24';
A.Letters.sync(true);
assert(A.Letters.isUnlocked('h_thesis') && A.Letters.renderData(A.LETTER_BY.h_thesis).body.join(' ').includes('Nuvole Bianche'), 'h_thesis cita q_song');

A.offset = A.diffDays(A.dkey(new TestDate()), '2027-02-04');
A.S.rel.seen.R10 = '2027-02-04'; A.S.rel.flags.answer = 'no';
assert(!A.SCENE_BY.R12.ok(A.relCtx()), 'R12 non parte lo stesso giorno del rifiuto in R10');
A.offset = A.diffDays(A.dkey(new TestDate()), '2027-02-05');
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


  /* Riallinea profilo ricco per il test Tono piccante (18+) anche in modalità --only=rel */
  A.offset = A.diffDays(A.dkey(new TestDate()), '2027-01-16');
  A.S.bond = 450; A.S.settings.spicy = false; A.day();
  A.Letters.sync(true);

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


  /* ---------- Disaccoppiamento DOM di js/rel.js tramite A.Rel.onEffect ---------- */
  {
    const prevFx = A.Rel.onEffect;
    const prevSay = A.Dlg.say;
    const seenFx = [];
    A.Rel.onEffect = (type, data) => seenFx.push([type, data]);
    A.Dlg.say = (lines, o) => { if (o && o.after) o.after(); };
    A.Rel.play({ id: 'test_fx_bridge', t: 'Test FX', bg: 'biblio', noSeen: true, beats: [{ fx: 'warm', lines: ['happy|Prova bridge.'] }] });
    A.Rel.onEffect = prevFx;
    A.Dlg.say = prevSay;
    assert(seenFx.some(e => e[0] === 'scene' && e[1] === 'biblio'), 'Rel.onEffect riceve cambio scena');
    assert(seenFx.some(e => e[0] === 'toast'), 'Rel.onEffect riceve toast');
    assert(seenFx.some(e => e[0] === 'fx' && e[1] === 'warm'), 'Rel.onEffect riceve effetto stage warm');
    assert(seenFx.some(e => e[0] === 'finish'), 'Rel.onEffect riceve evento finish');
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
  A.S.rel.seen.R2 = '2027-01-05';
  A.S.rel.lastOpen = '2027-01-16';
  A.offset = A.diffDays(A.dkey(new TestDate()), '2027-01-17');
  A.now = () => new Date(2027, 0, 17, 14, 0, 0);
  const d1 = A.Rel.direct('open');
  assert(d1.kind === 'scene' && d1.scene.id === 'R6' && Object.keys(A.S.rel.ev).length === 0, 'Regia: R6 (tesi) ha priorità 1 e NON brucia alcun evento open');

  /* Priorità 2: promessa pronta batte iniziative ed eventi */
  A.S.rel.seen.R6 = '2027-01-17';
  A.Rel.addPromise({ id: 'matcha_try', what: 'Assaggiare il matcha amaro', at: 'open', afterDay: '2027-01-17' });
  const d2 = A.Rel.direct('open');
  assert(d2.kind === 'promise' && d2.promise.id === 'matcha_try' && Object.keys(A.S.rel.ev).length === 0, 'Regia: promessa pronta ha priorità 2 e non brucia eventi');

  /* Priorità 3: pickEvent non segna visto finché non viene chiamato commit() */
  A.Rel.resolvePromise('matcha_try', 'changed', { outcome: 'resto al caffè' });
  const pickedEv = A.Rel.pickEvent('open');
  assert(!!pickedEv && !A.S.rel.ev[pickedEv.id], 'pickEvent seleziona senza segnare l’evento come già mostrato');
  pickedEv.commit();
  assert(A.S.rel.ev[pickedEv.id] === '2027-01-17', 'commit() registra l’evento solo quando effettivamente mostrato');

  /* 17d. Iniziativa di Hana (tesi di sera) + promessa pausa + callback il giorno dopo */
  A.S = A.fresh();
  A.S.onboarded = true;
  A.S.bond = 150;
  A.S.stats.sessions = 2;
  A.offset = A.diffDays(A.dkey(new TestDate()), '2027-01-08');
  A.now = () => new Date(2027, 0, 8, 19, 0, 0);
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
  A.S.rel.seen.R1 = '2027-01-05'; A.S.rel.seen.R3 = '2027-01-05'; A.S.rel.seen.R3b = '2027-01-06'; A.S.rel.seen.R4 = '2027-01-06';
  assert(A.Rel.direct('after', { min: 25, mode: 'focus' }).kind === 'promise', 'Alla pausa successiva senza scene in scadenza la Regia riprende la promessa thesis_pitch');
  A.Rel.resolvePromise('thesis_pitch', 'kept', { outcome: 'ascoltata in pausa' });
  A.offset = A.diffDays(A.dkey(new TestDate()), '2027-01-09');
  A.now = () => new Date(2027, 0, 9, 10, 0, 0);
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
  A.offset = A.diffDays(A.dkey(new TestDate()), '2027-01-12');
  A.now = () => new Date(2027, 0, 12, 15, 0, 0);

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
  assert(sanTone.rel.todayTone && sanTone.rel.todayTone.tone === 't' && sanTone.rel.todayTone.serious === true && sanTone.rel.todayTone.day === '2027-01-12', 'sanitizeState preserva rel.todayTone');
  const badTone = A.sanitizeState(Object.assign(A.fresh(), { rel: Object.assign(A.fresh().rel, { todayTone: { tone: 'x', day: 'bad' } }) }));
  assert(badTone.rel.todayTone === null, 'sanitizeState ripulisce rel.todayTone non valido');

  /* Il giorno successivo il tono torna naturalmente alla storia della relazione (complice) */
  A.offset = A.diffDays(A.dkey(new TestDate()), '2027-01-13');
  A.now = () => new Date(2027, 0, 13, 15, 0, 0);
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

  /* Raggiungibilità scene e cartoline festive nel 6° appello (2 gennaio – 3 febbraio 2027) */
  assert(A.SCENE_BY.R4.ok({ today: '2027-01-05', stage: 1, hour: 15, passed: false }), 'R4 (regalo delle feste) raggiungibile nel recupero 2–12 gen 2027');
  assert(!A.SCENE_BY.R4.ok({ today: '2027-01-20', stage: 3, hour: 19, passed: false }), 'R4 non scatta dopo la finestra di recupero di gennaio 2027');
  assert(A.SCENE_BY.R7.ok({ today: '2027-01-16', stage: 3, hour: 20, passed: false }), 'R7 (tempio/promessa) raggiungibile da Confidente nel recupero 16–28 gen 2027');
  assert(!A.SCENE_BY.R7.ok({ today: '2027-01-05', stage: 1, hour: 20, passed: false }), 'R7 non si brucia a inizio piano prima di Confidente');
  assert(A.LETTER_BY.h_xmas.ok({ today: '2027-01-06', stage: 1, r: { seen: {} } }), 'Cartolina h_xmas sbloccabile nel piano 2027');
  assert(A.LETTER_BY.h_ny.ok({ today: '2027-01-10', stage: 2, r: { seen: {} } }), 'Cartolina h_ny sbloccabile nel piano 2027');
  assert(A.DATES.find(x => x.id === 'omikuji').ok({ today: '2027-01-18', r: { seen: { R7: '2027-01-16' } } }), 'Appuntamento omikuji disponibile dopo R7 a gennaio 2027');

  A.now = origNow;
  A.offset = 0;
}

};
