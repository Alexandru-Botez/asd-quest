/* ASD Quest — timer di focus, registro sessioni/Moodle e quiz di ripasso (AQ._ui.session).
   Caricato dopo js/ui/shared.js e prima di js/ui.js (zero mutazioni dirette senza comandi core). */
window.AQ = window.AQ || {};
(function () {
  const A = AQ, S = () => A.S, U = A._ui;
  const { $, esc, say, tiles, rar, flipCards, LV_SHORT, topicName, topicOptions } = U;

  /* ---------- timer di focus ---------- */
  let tickT = null;
  const remaining = () => { const s = S().session; const now = s.pausedAt || Date.now(); return s.dur - (now - s.start - s.paused); };
  const fmt = ms => { const t = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, p = n => String(n).padStart(2, '0'); return h ? `${h}:${p(m)}:${p(t % 60)}` : `${p(m)}:${p(t % 60)}`; };
  const isRunning = () => !!tickT;

  const startSession = (min, mode) => {
    if (S().session) return;
    // Il timer sostituisce il dialogo. Una scena interrotta resta disponibile.
    if (A.Rel.active) {
      A.Rel.active = A.Rel.sceneTone = null;
      A.Rel.sceneSerious = false;
      A.Hana.wear(null); A.drawScene($('#scene'));
    }
    mode = mode || 'focus';
    const h = A.now().getHours();
    const sel = $('#topicSel');
    const topic = mode !== 'break' && mode !== 'exam' && A.allTopics().find(x => x.id === sel?.value);
    A.Session.start(min, mode, topic);
    U.fn.sfx('start');
    window.scrollTo(0, 0);
    if (mode === 'five') say(A.LINES.five_start);
    else if (mode === 'exam') { A.Hana.set('focus'); say(['focus|Modalità Esame: ' + (min / 60).toLocaleString('it-IT', { maximumFractionDigits: 1 }) + ' ore come allo scritto vero. Da adesso sto zitta fino alla fine.', 'calm|Leggi tutte le domande, poi parti da quella che sai meglio. In bocca al lupo!']); }
    else if (mode === 'break') { A.Hana.set('calm'); say(A.LINES.brk); }
    else {
      const lines = [A.pick(A.LINES.session_start)];
      if (h < 5) lines.unshift('worried|Sono le ' + h + ' di notte... facciamo questa e poi a dormire, va bene?');
      if (S().settings.bundle) lines.push('wink|E ricordati il tuo premio abbinato: ' + S().settings.bundle.replace(/[|]/g, '/'));
      say(lines);
    }
    runTimer(); U.fn.render(); U.fn.flush();
  };
  const runTimer = () => {
    clearInterval(tickT);
    U.fn.sceneLayout(false);
    $('#timer').hidden = false;
    $('#stage').classList.add('in-session');
    tickT = setInterval(tick, 250); tick();
  };
  const tick = () => {
    const s = S().session;
    if (!s) return;
    const r = remaining(), frac = Math.max(0, r / s.dur);
    $('#tTime').textContent = fmt(r);
    $('#tTime').classList.toggle('long', r > 3600000);
    $('#tLbl').textContent = s.pausedAt ? 'In pausa' : s.mode === 'break' ? 'Pausa' : s.mode === 'five' ? 'Solo 5 minuti' : s.mode === 'exam' ? 'Modalità Esame' : (s.topic || 'Focus');
    $('#tArc').style.strokeDashoffset = (100 - frac * 100).toFixed(2);
    $('#tPause').textContent = s.pausedAt ? 'Riprendi' : 'Pausa';
    document.title = `${fmt(r)} · ASD Quest`;
    const elapsedMin = Math.floor((s.dur - r) / 60000);
    if (s.mode === 'focus' && !S().settings.quiet && !s.pausedAt && elapsedMin > 0 && elapsedMin % 10 === 0 && s.mid !== elapsedMin && r > 60000) {
      A.Session.markMid(elapsedMin); say(A.Rel.midLine());
    }
    if (r <= 0) complete();
  };
  const stopTimerUI = () => {
    clearInterval(tickT); tickT = null;
    $('#timer').hidden = true; $('#stage').classList.remove('in-session');
    U.fn.sceneLayout(S().settings.compact);
    document.title = 'ASD Quest con Hana';
  };
  const complete = () => {
    const s = A.Session.clear(); if (!s) return;
    stopTimerUI(); U.fn.sfx('done');
    if (s.mode === 'break') { A.finishBreak(); U.fn.flush(); say(A.LINES.brk_end, { choices: [{ label: 'Altra sessione', fn: () => startSession(S().settings.focus) }, { label: 'Basta per oggi', fn: () => say('calm|Ottimo lavoro oggi. Riposa bene, {name}.') }] }); U.fn.render(); return; }
    const min = Math.round(s.dur / 60000);
    const res = A.finishSession(min, { early: s.early, topic: s.topic, topicId: s.topicId, mode: s.mode });
    const extra = U.fn.flush();
    if (s.mode === 'five') {
      say(A.LINES.five_end.concat(extra), { choices: [{ label: 'Continuo per 20 minuti', fn: () => startSession(20) }, { label: 'Mi fermo qui', fn: () => say('calm|Va benissimo. 5 minuti sono 5 minuti in più di zero.') }] });
      U.fn.render(); return;
    }
    A.Dlg.vars.min = min;
    A.Rel.last = { min, mode: s.mode };
    const dir = A.Rel.direct('after', { min, mode: s.mode });
    const lines = [A.Rel.sessionEndLine(min, s.mode)];
    if (res.hitTarget) lines.push(A.pick(A.LINES.target));
    if (res.overCap) lines.push(A.pick(A.LINES.over));
    const late = dir.kind === 'novelty' ? dir.lines : [];
    say(lines.concat(extra, late), U.fn.storyChoices(dir));
    rewardModal(res);
  };
  const rewardModal = res => {
    U.fn.modal(`
      <h2>Sessione completata</h2>
      ${tiles([[res.min, 'minuti', 'teal'], ['+' + res.xp, 'XP'], ['+' + res.p, 'petali', 'pink'], ['+' + res.bond, 'affinità', 'gold']])}
      ${res.exam ? `<button class="btn soft wide" data-act="examlog" data-arg="${S().exams.indexOf(res.exam)}">Annota punteggio ed errori</button>` :
        `<div class="study-block" id="reflection"><label class="field">Cosa hai completato?<select id="resultTopic">${topicOptions(res.log.topicId)}</select></label>
        <div class="row">${[1, 2, 3].map(n => `<button class="chip" data-act="outcome" data-arg="${n}">${LV_SHORT[n]}</button>`).join('')}</div>
        <small>Facoltativo · aggiorna le stelle solo se avanzi.</small></div>`}
      ${res.overCap ? '<p class="note">Oltre il 150% dell’obiettivo l’XP si dimezza: riposare fa parte del piano.</p>' : ''}
      ${res.surprise ? `<p class="note pink">Sorpresa: ${esc(res.surprise)}${res.surpriseNote ? ` <button class="link" data-act="letter" data-arg="${res.surpriseNote.id}">Leggilo ora</button>` : ''}</p>` : ''}
      ${res.cards.length ? `<p class="hint">Tocca la carta per girarla.</p><div class="flips">${flipCards(res.cards)}</div>` : '<p class="hint">Le sessioni da 20 minuti in su fanno trovare una carta.</p>'}
      <button class="btn big wide" data-act="close">Continua</button>
      <div class="row" style="justify-content:center;gap:24px"><button class="link" data-act="startbreak">Pausa da ${S().settings.brk} min</button><button class="link" data-act="start" data-arg="${S().settings.focus}">Un’altra sessione</button></div>`, 'reward');
  };
  const abandon = () => {
    const s = S().session; if (!s) return;
    const el = Math.floor((s.dur - remaining()) / 60000);
    A.Session.clear(); stopTimerUI();
    if (s.mode !== 'break' && el >= 1) {
      A.finishSession(el, { partial: true, early: s.early, topic: s.topic, topicId: s.topicId, mode: s.mode });
      A.Dlg.vars.min = el;
      say([A.pick(A.LINES.session_abandon)].concat(U.fn.flush()));
    } else if (s.mode !== 'break') say('calm|Nessun problema. Quando vuoi, riproviamo: anche solo 5 minuti.');
    U.fn.render();
  };
  const togglePause = () => {
    if (!A.Session.togglePause()) return;
    tick();
  };

  /* ---------- sessioni e registro Moodle ---------- */
  const studyHistory = () => {
    const rows = S().sessions.map(x => `<article><b>${esc(topicName(x.topicId))}</b>
      <p class="small">${A.fmtD(x.day)} · ${x.min} min · ${x.mode === 'exam' ? 'Moodle' : x.result ? LV_SHORT[x.result] : x.mode === 'five' ? 'Solo 5 minuti' : 'Focus'}${x.partial ? ' · interrotta' : ''}</p></article>`);
    U.fn.modal(`<h2>Sessioni di studio</h2><p class="small">Le ultime 300 sessioni, dalla più recente.</p>
      <div class="study-list">${rows.join('') || '<p>La prima sessione comparirà qui.</p>'}</div>`);
  };
  const errorRow = (e, i, j) => `<article>
    <b>${esc(topicName(e.topicId))} · ${esc(e.cause)}</b><p>${esc(e.task)}</p>
    <p class="small">${e.solved ? 'Risolto il ' + A.fmtD(e.last) : e.due <= A.today() ? 'Da rifare oggi' : 'Ripeti il ' + A.fmtD(e.due)}
    ${e.tries ? ' · Tentativi ' + e.tries + (!e.solved ? ' · Ultimo da rivedere' : '') : ''}</p>
    ${e.solved ? '' : `<div class="row"><button class="btn soft sm" data-act="attempt" data-arg="${i}:${j}:1">Risolto</button>
    <button class="btn ghost sm" data-act="attempt" data-arg="${i}:${j}:0">Riprova domani</button></div>`}</article>`;
  const examLog = id => {
    const exams = S().exams, pending = A.pendingErrors();
    if (id == null || !exams[id]) {
      U.fn.modal(`<h2>Registro Moodle</h2>
        <p class="small">Le simulazioni a tempo vengono registrate qui. Aggiungi a mano il voto e gli esercizi da rifare.</p>
        <button class="btn soft" data-act="manualexam">Aggiungi una prova svolta</button>
        ${pending.length ? `<h3>Da correggere · ${pending.length}</h3><div class="study-list">${pending.map(x => errorRow(x.e, x.i, x.j)).join('')}</div>` : ''}
        <h3>Prove · ${exams.length}</h3><div class="study-list">${exams.map((x, i) => `<button class="btn soft" data-act="examlog" data-arg="${i}">
          ${A.fmtD(x.day)} · ${x.min} min · ${esc(x.score || 'Voto da inserire')} · ${x.errors.length} errori</button>`).reverse().join('') || '<p>Nessuna prova registrata.</p>'}</div>`);
      return;
    }
    const exam = exams[id], day = A.addDays(exam.day, 1);
    U.fn.modal(`<button class="link log-back" data-act="examlog">← Tutte le prove</button>
      <h2>Moodle · ${A.fmtD(exam.day)} · ${exam.min} min</h2>
      <form class="row" data-form="score" data-index="${id}">
        <label class="field">Punteggio<input name="mark" placeholder="Es. 24/30" maxlength="24" value="${esc(exam.score)}"></label>
        <button class="btn soft">Salva voto</button></form>
      <div class="study-list">${exam.errors.map((e, j) => errorRow(e, id, j)).join('')}</div>
      <form class="form study-block" data-form="mistake" data-index="${id}">
        <h3>Aggiungi un errore</h3>
        <label class="field">Argomento<select name="subject" required>${topicOptions('')}</select></label>
        <label class="field">Causa<select name="cause">${A.ERROR_CAUSES.map(v => `<option>${esc(v)}</option>`).join('')}</select></label>
        <label class="field">Esercizio da rifare<textarea name="task" required maxlength="250" rows="2" placeholder="Es. Esercizio 3, ricostruire la rotazione AVL"></textarea></label>
        <label class="field">Quando riprovare<input name="due" type="date" required value="${day < A.today() ? A.today() : day}"></label>
        <button class="btn">Salva errore</button></form>`);
  };
  const saveLog = id => {
    if (!A.saveStatus.ok) U.fn.toast(`<b>Salvataggio non riuscito</b><span>${esc(A.saveStatus.err)}</span>`);
    examLog(id); U.fn.render();
  };

  /* ---------- quiz di ripasso ---------- */
  let quiz = null;
  const library = (id = '') => {
    const ids = A.cardsFor(id), cards = ids.map(x => A.CARDS.find(c => c.id === x));
    const scheduled = ids.filter(x => S().review[x]).length;
    U.fn.modal(`<h2>Domande del corso</h2>
      <label class="field">Argomento<select id="courseTopic">${topicOptions(id, 'Tutto il corso')}</select></label>
      <p class="small">${ids.length} domande · ${scheduled} programmate. La pratica libera lascia invariati XP e scadenze.</p>
      ${ids.length ? `<div class="row"><button class="btn" data-act="practice" data-arg="${esc(id)}">Pratica libera</button>
        ${scheduled < ids.length ? `<button class="btn soft" data-act="schedule" data-arg="${esc(id)}">Programma le nuove · ${ids.length - scheduled}</button>` : ''}
        ${ids.some(x => A.dueCards().includes(x)) ? `<button class="btn soft" data-act="topicdue" data-arg="${esc(id)}">Ripasso di oggi</button>` : ''}</div>
        <div class="study-list">${cards.map(c => {
          const r = S().review[c.id];
          return `<details><summary>${esc(c.n)} <small>· ${r ? (r.due <= A.today() ? 'oggi' : A.fmtD(r.due)) : 'libera'}</small></summary>
            <p>${esc(c.q)}</p><details><summary>Mostra risposta</summary><p>${esc(c.a)}</p><p class="small">${esc(c.f)}</p></details></details>`;
        }).join('')}</div>` : '<p>Nessuna domanda collegata a questo argomento. Puoi scegliere un altro tema.</p>'}`, 'quiz');
  };
  const startQuiz = (ids = A.dueCards().slice(0, 10), extra = false) => {
    if (!ids.length) { library(); return; }
    quiz = { ids, i: 0, ok: 0, missed: [], extra };
    showQuiz();
  };
  const showQuiz = (reveal) => {
    if (quiz.i >= quiz.ids.length) {
      const rem = A.dueCards().length;
      const recap = quiz.extra ? 'Pratica libera completata. Le scadenze e i punti restano invariati.' :
        `Ancora da ripassare oggi · ${rem}. Le risposte «Non sapevo» tornano subito, quelle «Quasi» domani.`;
      const dates = quiz.extra ? '' : quiz.ids.map(id => {
        const c = A.CARDS.find(x => x.id === id), due = S().review[id]?.due;
        return due ? `<li>${esc(c.n)} · ${due <= A.today() ? 'oggi' : A.fmtD(due)}</li>` : '';
      }).join('');
      U.fn.modal(`<h2>Ripasso finito</h2>${tiles([[quiz.ok + '/' + quiz.ids.length, 'sapute', 'teal']])}<p>${recap}</p>
        ${quiz.missed.length ? `<button class="btn wide" data-act="retryquiz">Riprova gli errori · ${quiz.missed.length}</button>` : ''}
        ${!quiz.extra && rem > quiz.missed.length ? '<button class="btn soft wide" data-act="quiz">Continua il ripasso</button>' : ''}
        ${dates ? `<details class="study-block"><summary>Prossime scadenze</summary><ul>${dates}</ul></details>` : ''}
        <button class="btn ghost wide" data-act="close">Chiudi</button>`);
      say([quiz.ok === quiz.ids.length ? 'proud|Tutte giuste! La tua memoria è un heap ben bilanciato.' : 'happy|Ottimo ripasso. Hai trovato i punti su cui tornare!'].concat(quiz.extra ? [] : A.Rel.afterQuiz(quiz.ids.length)));
      return;
    }
    const c = A.CARDS.find(x => x.id === quiz.ids[quiz.i]);
    U.fn.modal(`<p class="kicker">${quiz.extra ? 'Ripasso libero' : 'Ripasso del giorno'} · ${quiz.i + 1} di ${quiz.ids.length}</p>
      <div class="cf r-${c.r} quizc"><div class="cf-top"><span>${rar(c.r)}</span><span>${esc(c.n)}</span></div><h4>${esc(c.q)}</h4>
      ${reveal ? `<p class="ans">${esc(c.a)}</p><p class="small">${esc(c.f)}</p>` : '<p class="small">Rispondi ad alta voce o su carta, poi controlla.</p>'}</div>
      <div class="row">${reveal ? `<button class="btn grade ok" data-act="grade" data-arg="2">Sapevo</button><button class="btn grade mid" data-act="grade" data-arg="1">Quasi</button><button class="btn grade no" data-act="grade" data-arg="0">Non sapevo</button>` : `<button class="btn" data-act="reveal">Mostra risposta</button>`}</div>`, 'quiz');
  };
  const retryQuiz = () => startQuiz(quiz.missed.slice(), quiz.extra);
  const gradeQuiz = g => {
    const id = quiz.ids[quiz.i];
    if (!id) return;
    if (!quiz.extra) A.answer(id, +g);
    if (+g === 2) quiz.ok++;
    if (+g === 0) quiz.missed.push(id);
    if (A.Hana && A.Hana.react) A.Hana.react(+g === 2 ? 'right' : +g === 0 ? 'wrong' : 'nod');
    quiz.i++; U.fn.flush(); showQuiz();
  };

  U.session = {
    fmt, isRunning, startSession, runTimer, stopTimerUI, abandon, togglePause,
    studyHistory, examLog, saveLog,
    library, startQuiz, showQuiz, retryQuiz, gradeQuiz
  };
})();
