/* ASD Quest — viste di studio: Oggi, Percorso (Piano + Argomenti) e Carte (AQ._ui.views). */
window.AQ = window.AQ || {};
(function () {
  const A = AQ, S = () => A.S, U = A._ui;
  const { esc, T, cap, icon, meter, bar, ringSVG, vhead, stars, rar, cardFace, LV_SHORT, inDays, topicName, topicOptions, examDurations } = U;

  /* settimana corrente: un giorno è «fatto» se hai studiato almeno un po' (come la serie) */
  const weekStrip = () => {
    const k = A.today(), dow = (A.parseD(k).getDay() + 6) % 7, mon = A.addDays(k, -dow);
    const petal = '<svg class="pt" aria-hidden="true"><use href="#petal"/></svg>';
    return `<div class="week" role="group" aria-label="Questa settimana: tocca un giorno per i dettagli">${['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((l, i) => {
      const x = A.addDays(mon, i), d = S().days[x], tg = A.target(x).min;
      let st = A.offDay(x) ? 'rest' : x > k ? 'fut' : d && d.rest ? 'rest' : d && d.min >= tg ? 'done' : d && d.min > 0 ? 'part' : x < k ? 'miss' : '';
      if (x === k) st += ' today';
      const name = A.fmtD(x, { weekday: 'long', day: 'numeric', month: 'short' });
      return `<button type="button" class="wd ${st}" data-act="wday" data-arg="${x}" aria-label="${name}${d && d.min ? ` · ${d.min} minuti` : ''}"><i>${/done|part/.test(st) ? petal : ''}</i>${l}</button>`;
    }).join('')}</div>`;
  };
  const vOggi = () => {
    const s = S(), k = A.today(), p = A.phaseOf(k), t = A.target(k), d = A.day(k), qs = A.questsFor(k);
    const sv = A.streakView(), due = A.dueCards().length, ses = s.session;
    const next = ses ? null : A.nextStudy();
    const pending = A.pendingErrors().length;
    const dates = `${esc(p.ch)} · ${A.fmtD(p.from)}${p.id === 'p6' ? '' : ' – ' + A.fmtD(p.to)}`;
    const qDone = qs.filter(q => q.done).length;
    const quests = `<article class="card btile quests-t"><div class="ch"><h3>Missioni di oggi</h3><span class="val">${qDone}/${qs.length}</span></div>
        <ul class="qlist">${qs.map(q => `<li class="${q.done ? 'done' : ''}"><div class="qtxt"><b>${esc(q.t)}</b><small>+${q.xp} XP · +${q.p} petali</small></div>
          <div class="qrow">${bar(q.prog, q.n)}<span class="qchest" title="${q.done ? 'Missione fatta' : 'Da fare'}">${icon('i-chest')}</span></div></li>`).join('')}</ul>
        ${d.chestReady && !d.chest ? `<button class="btn gold wide" data-act="chest">${icon('i-chest')} Apri lo scrigno del giorno</button>` : d.chest ? '<p class="note">Scrigno aperto · domani arrivano missioni nuove.</p>' : `<div class="ticks" role="img" aria-label="${qDone} missioni su ${qs.length}: completale tutte per lo scrigno">${qs.map((q, i) => `<i class="${i < qDone ? 'on' : ''}"></i>`).join('')}<span>${icon('i-chest')} scrigno</span></div>`}
      </article>`;
    if (ses) {
      const lbl = ses.mode === 'exam' ? 'Modalità Esame' : ses.mode === 'break' ? 'Pausa' : ses.mode === 'five' ? 'Solo 5 minuti' : 'Sessione di focus';
      return `<section class="stack">
        <article class="card hot session-card"><p class="kicker">Sessione in corso</p><h2>${lbl}${ses.topic ? ` · ${esc(ses.topic)}` : ''}</h2>
          <p class="small">${ses.mode === 'exam' ? 'Come allo scritto vero: niente messaggi fino alla fine. Il timer è accanto a Hana.' : 'Il timer è accanto a Hana. Qui sotto trovi solo quello che serve adesso.'}</p>
          <div><p class="small">Minuti di oggi, prima di questa sessione</p>${bar(d.min, t.min, 'thick')}</div>
          ${ses.mode === 'exam' ? '' : '<div class="row"><button class="btn soft" data-act="tool" data-arg="vittorie">Metti una vittoria nel barattolo</button><button class="btn soft" data-act="tool" data-arg="passi">Spezzettatore</button></div>'}
        </article>
        ${ses.mode === 'exam' ? '' : quests}
      </section>`;
    }
    const hot = t.kind === 'prova', met = d.min >= t.min, f = s.settings.focus;
    const h = A.now().getHours(), greet = h < 5 ? 'Notte fonda' : h < 12 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera';
    const phaseDay = p.id === 'p6' ? 'Mantenimento' : `giorno ${Math.max(1, A.diffDays(p.from, k) + 1)} di ${A.diffDays(p.from, p.to) + 1}`;
    const face = e => `<span class="hface" aria-hidden="true"><img src="assets/hana/face-${e}.webp" alt=""></span>`;
    const sims = examDurations();
    const durs = `<div class="chips durs" role="group" aria-label="Durata del focus">${[15, 25, 45, 50].map(m => `<button class="chip ${m === f ? 'on' : ''}" data-act="dur" data-arg="${m}" aria-pressed="${m === f}">${m}</button>`).join('')}</div>`;
    const topicSel = `<select id="topicSel" data-day="${k}" data-auto="${esc(next?.topicId || '')}" aria-label="Su cosa lavori?">${topicOptions(next?.topicId, 'Argomento libero')}</select>`;
    const exercise = A.Rel.exerciseFor();
    const recovery = A.recovery();
    const suggestion = next && (!hot || next.oral || exercise) ? `<div class="study-tip"><div><b>Hana consiglia · ${next.min} min</b>
      <p>${esc(topicName(next.topicId))} · ${esc(next.why)}</p></div>
      ${next.oral ? '<button class="btn soft sm" data-act="oral">Riprova a voce</button>' :
        exercise && next.exam === exercise.i && next.mistake === exercise.j ? `<button class="btn soft sm" data-act="exercise" data-arg="${exercise.i}:${exercise.j}">Prova con Hana</button>` :
        next.exam != null ? `<button class="btn soft sm" data-act="examlog" data-arg="${next.exam}">Correggi</button>` :
        next.card ? `<button class="btn soft sm" data-act="dueone" data-arg="${esc(next.card)}">Ripassa</button>` : ''}</div>` : '';
    const links = `<div class="hero-links"><button class="link" data-act="five">Solo 5 minuti</button>${hot ? '' : `<button class="link" data-act="simtoggle" aria-expanded="${U.st.simOpen}">Simulazione Moodle ${U.st.simOpen ? '▾' : '▸'}</button>`}</div>${!hot && U.st.simOpen ? sims : ''}`;
    const bundle = s.settings.bundle ? `<p class="note pink">Premio abbinato: ${esc(s.settings.bundle)}</p>` : '';
    let hero;
    if (t.kind === 'off' && !met) {
      hero = `<article class="card hero rest-h"><h2>Giorno libero</h2>
        <p>La serie è al sicuro. Oggi le missioni sono facoltative.</p>
        <button class="btn soft" data-act="start" data-arg="${f}">Focus facoltativo · ${f} min</button>${links}</article>`;
    } else if (d.rest && !met) {
      hero = `<article class="card hero rest-h">
        <div class="hero-main">${face('calm')}<div class="txt"><p class="kicker">Giorno di riposo</p><h2>Oggi ricarichi le energie</h2><p>La serie è salva. Riposare fa parte del piano: domani si riparte.</p></div></div>
        <div class="hero-links"><button class="link" data-act="start" data-arg="${f}">Studio comunque · ${f} min</button></div>
      </article>`;
    } else if (met) {
      const canDate = A.Rel.canDate(), dated = s.rel.dateDay === k;
      hero = `<article class="card hero goal-h">
        <div class="hero-main">${face('proud')}<div class="txt"><p class="kicker">Obiettivo raggiunto</p><h2>Obiettivo di oggi fatto!</h2><p>${d.min}/${t.min} min. Da qui ogni minuto è un bonus.</p></div></div>
        ${canDate ? '<button class="btn big pink wide" data-act="date">♥ Esci con Hana</button>' : dated ? '<p class="note pink">Appuntamento di oggi fatto ♥</p>' : ''}
        <div class="hero-opts"><button class="btn soft" data-act="start" data-arg="${f}">Altri ${f} min</button>${durs}${topicSel}</div>
        ${links}${bundle}
      </article>`;
    } else {
      hero = `<article class="card hero">
        ${hot ? `<div class="sim-banner"><b>Oggi è giorno di prova</b><span>Simulazione Moodle a tempo, senza interruzioni</span>${sims}</div>` : ''}
        <div class="hero-main"><div class="goalring">${ringSVG(d.min, t.min)}<div><b>${d.min}</b><span>/ ${t.min} min</span></div></div>
          <div class="txt"><p class="kicker">Prossimo passo · ${esc(t.label)}</p><h2>${esc(p.title)}</h2><p><b>${esc(p.fase)}.</b> ${esc(p.desc)}</p></div></div>
        ${suggestion}
        ${recovery ? `<p class="small">Se ti va, dedica i primi ${recovery} minuti al passaggio rimasto in sospeso. L’obiettivo di oggi resta uguale.</p>` : ''}
        <div class="hero-opts">${durs}${topicSel}</div>
        <button class="btn big wide" data-act="start" data-arg="${f}">Inizia focus · ${f} min</button>
        ${links}${bundle}
      </article>`;
    }
    const owned = Object.keys(s.cards).length, mood = d.mood && A.LINES.mood[d.mood];
    return `<section class="bento">
      <div class="quick-start">
        <button class="btn" data-act="start" data-arg="${f}">Focus · ${f} min</button>
        <button class="btn soft" data-act="five">Solo 5 minuti</button>
        ${!s.onboarded ? '<button class="link" data-act="introduce">Presentati a Hana</button>' : ''}
      </div>
      <header class="greet"><h2>${greet}${s.name ? `, ${esc(s.name)}` : ''}</h2><p>${A.fmtD(k, { weekday: 'long', day: 'numeric', month: 'long' })} · ${esc(p.ch)}, ${phaseDay}${hot ? ' · <b class="pink-txt">giorno di prova</b>' : ''}</p></header>
      ${hero}
      <div class="study-nav"><button class="link" data-act="examlog">Registro Moodle${pending ? ' · ' + pending + ' da rifare' : ''}</button>
        <button class="link" data-act="history">Sessioni di studio · ${s.sessions.length}</button></div>
      ${quests}
      <article class="card btile streak-t"><div class="ch"><h3>Serie</h3><span class="val">${sv.count} ${sv.count === 1 ? 'giorno' : 'giorni'}</span></div>
        ${weekStrip()}
        <p class="small">Record <b>${s.streak.best}</b> · protezioni <b>${s.streak.freezes}</b>. Per tenerla viva bastano 5 minuti totali di studio al giorno.</p>
        ${d.rest || t.kind === 'off' ? '' : A.canRest() ? '<button class="btn ghost sm" data-act="rest">Oggi mi riposo · 1 volta a settimana</button>' : ''}
      </article>
      <article class="card btile small-t"><div class="ch"><h3>Ripasso</h3><span class="big-n">${due}</span></div>
        <p class="small">${due ? (due === 1 ? 'carta da ripassare oggi.' : 'carte da ripassare oggi.') : owned ? 'Nessuna carta in scadenza oggi.' : 'Puoi esercitarti su tutte le domande, anche prima della prima pesca.'}</p>
        <button class="btn soft wide" data-act="quiz">${due ? 'Ripassa' : 'Ripasso libero'}</button>
      </article>
      <article class="card btile mood-t"><div class="ch"><h3>Come stai?</h3>${mood ? `<span class="val">${esc(mood.l)}</span>` : ''}</div>
        ${mood ? `<p class="small">Check-in di oggi fatto.</p><button class="btn soft wide" data-act="moodgo" data-arg="${d.mood}">${esc(mood.btn)}</button>` : `<div class="mood-mini">${Object.entries(A.LINES.mood).map(([mk, m]) => `<button class="mchip" data-act="mood" data-arg="${mk}"><i class="dot m-${mk}"></i>${esc(m.l)}</button>`).join('')}</div>`}
      </article>
      <article class="card btile plan-t"><div class="ch"><h3>Piano SE-ALLORA</h3><span class="val">${s.plans.length}</span></div>
        <p class="small">${s.plans.length ? `Se <b>${esc(s.plans[0].if)}</b>, allora <b>${esc(s.plans[0].then)}</b>.` : 'Decidi prima cosa fare quando arriva l’ostacolo.'}</p>
        <button class="btn soft wide" data-act="tool" data-arg="piano">${s.plans.length ? 'Nuovo piano' : 'Crea il primo piano'}</button>
      </article>
    </section>`;
  };

  const vPercorso = sub => {
    U.st.pathSub = sub || U.st.pathSub;
    const seg = `<nav class="seg" aria-label="Percorso"><a href="#mappa" aria-current="${U.st.pathSub === 'piano' ? 'page' : 'false'}">Piano</a><a href="#argomenti" aria-current="${U.st.pathSub === 'argomenti' ? 'page' : 'false'}">Argomenti</a></nav>`;
    return `<section>${seg}${U.st.pathSub === 'argomenti' ? vArgomenti() : vPiano()}</section>`;
  };
  /* ---------- Percorso: date ben visibili (timeline A) ---------- */
  const WD1 = ['D', 'L', 'M', 'M', 'G', 'V', 'S'];
  const HOLI = { '12-25': 'Natale', '01-01': 'Capodanno' };
  const dayN = k => A.parseD(k).getDate();
  const wdS = k => A.fmtD(k, { weekday: 'short' }).replace('.', '');
  const mon3 = k => A.fmtD(k, { month: 'short' }).replace('.', '');
  const monL = k => A.fmtD(k, { month: 'long' });
  const dShort = k => `${wdS(k)} ${dayN(k)} ${mon3(k)}`;
  const dLong = k => A.fmtD(k, { weekday: 'long', day: 'numeric', month: 'long' });
  const phEnd = p => p.id === 'p6' ? A.addDays(p.from, 6) : p.to;
  const activeGoal = () => { const t = A.today(); return A.phases().find(p => p.star && t <= p.to) || null; };

  const pathHero = () => {
    const t = A.today(), p = A.phaseOf(t), tg = A.target(t), exam = A.examDay(), left = A.diffDays(t, exam);
    const chs = A.phases().filter(x => x.id !== 'p0' && x.id !== 'p6');
    const start = chs[0].from, total = A.diffDays(start, A.planEnd()) + 1;
    const nDay = Math.max(0, Math.min(total, A.diffDays(start, t) + 1));
    let line;
    if (tg.kind === 'off') line = 'Giorno libero · studio facoltativo';
    else if (p.id === 'p0') line = `Prologo · il Capitolo 1 inizia <b>${inDays(A.diffDays(t, start))}</b>`;
    else if (p.id === 'p6') line = 'Epilogo · il lavoro grosso è fatto';
    else line = `${esc(p.ch)} · <b>giorno ${A.diffDays(p.from, t) + 1} di ${A.diffDays(p.from, p.to) + 1}</b> · ${tg.kind === 'std' ? 'obiettivo' : tg.kind === 'prova' ? 'prova a tempo ·' : 'correzione ·'} ${tg.min} min`;
    const cd = A.examPassed() ? '' : left > 0 ? `<div class="countdown"><b>${left}</b><span><strong>${left === 1 ? 'giorno' : 'giorni'} all’esame</strong>${dLong(exam)}</span></div>`
      : left === 0 ? '<div class="countdown"><b>!</b><span><strong>Oggi è l’esame</strong>in bocca al lupo</span></div>' : '';
    const pos = Math.max(0, Math.min(total, A.diffDays(start, t) + 0.5));
    const segs = chs.map(x => {
      const L = A.diffDays(x.from, x.to) + 1, f = Math.max(0, Math.min(L, A.diffDays(x.from, t) + 0.5)) / L;
      return `<span class="ph-${x.id}" style="flex:${L}"><i style="width:${(f * 100).toFixed(1)}%"></i></span>`;
    }).join('');
    return `<section class="path-hero">
      <div class="ph-top"><div><span class="oggi">Oggi</span><h2>${cap(dLong(t))}</h2><p>${line}</p></div>${cd}</div>
      <div class="tbar" role="img" aria-label="Giorno ${nDay} di ${total} del piano">${segs}<b class="tnow" style="left:${(pos / total * 100).toFixed(2)}%"></b></div>
      <div class="tlab"><span>${dShort(start)} · inizio</span><span>${nDay} di ${total} giorni</span><span>${dShort(A.planEnd())} · fine piano</span></div>
    </section>`;
  };

  const dayStrip = (st, t) => `<div class="dstrip" style="--n:${Math.min(10, st.days.length)}">${st.days.map(x => {
    const isT = x.k === t, kind = A.target(x.k).kind, h = HOLI[x.k.slice(5)] || '';
    const pct = x.st === 'done' ? 100 : x.tg ? Math.min(100, Math.round(x.min / x.tg * 100)) : 0;
    const sub = isT ? 'oggi' : x.st === 'rest' ? 'riposo' : x.st === 'future' ? (h || (kind === 'prova' ? 'prova' : kind === 'corr' ? 'corr.' : '')) : x.min ? `${x.min}′` : '—';
    const lab = `${dLong(x.k)}: ${x.st === 'rest' ? 'riposo' : x.st === 'future' ? `obiettivo ${x.tg} minuti` : `${x.min} di ${x.tg} minuti`}${kind === 'prova' ? ', prova a tempo' : kind === 'corr' ? ', correzione' : ''}`;
    return `<span class="dd ${x.st}${isT ? ' is-today' : ''}${kind !== 'std' ? ' k-' + kind : ''}${h ? ' holi' : ''}" title="${lab}"><i aria-hidden="true">${WD1[A.parseD(x.k).getDay()]}</i><span class="dr" style="--p:${pct}" role="img" aria-label="${lab}"><em>${dayN(x.k)}</em></span><small aria-hidden="true">${sub}</small></span>`;
  }).join('')}</div>`;

  const dateCol = (a, b, big) => {
    const one = a === b, same = a.slice(0, 7) === b.slice(0, 7);
    return `<div class="tl-date${big ? ' big' : ''}"><b>${one ? dayN(a) : `${dayN(a)}${same ? '–' : ' → '}${dayN(b)}`}</b><span>${same ? monL(a) : `${mon3(a)} → ${mon3(b)}`}</span><small>${one ? A.fmtD(a, { weekday: 'long' }) : `${wdS(a)} → ${wdS(b)}`}</small></div>`;
  };

  const vPiano = () => {
    const t = A.today(), s = S(), all = A.allTopics();
    const list = A.phases().filter(p => p.id !== 'p6' || t > A.planEnd());
    const items = list.map(p => {
      const st = A.phaseStats(p), end = phEnd(p), cur = t >= p.from && t <= end, past = st.over;
      const skipped = p.id === 'p0' && st.total === 0;
      const canClaim = past && !s.claimed[p.id] && p.id !== 'p0';
      const claim = canClaim ? `<button class="btn gold" data-act="claim" data-arg="${p.id}">Riscatta la ricompensa del capitolo</button>` : s.claimed[p.id] ? '<p class="note">Ricompensa riscattata.</p>' : '';
      const num = p.id === 'p0' ? 'P' : p.id === 'p6' ? 'E' : p.ch.replace(/\D/g, '');
      const chip = cur ? `In corso · giorno ${A.diffDays(p.from, t) + 1} di ${A.diffDays(p.from, end) + 1}` : skipped ? 'Saltato' : past ? 'Concluso' : cap(inDays(A.diffDays(t, p.from)));
      const score = skipped ? '<b>—</b><span>saltato</span>' : past || cur ? `<b>${st.met}/${st.total}</b><span>giorni a obiettivo</span>` : `<b>${st.total}</b><span>giorni</span>`;
      const goal = p.star && !past ? `<div class="tl-goal"><span>Argomenti tutti a <b>«${LV_SHORT[p.star]}»</b> entro <b class="due">${dShort(p.to)}</b> · ${all.filter(x => (s.topics[x.id] || 0) >= p.star).length} di ${all.length}</span><a href="#argomenti">Vai agli argomenti →</a></div>` : '';
      const fase = p.id === 'p6' ? 'Prima settimana di mantenimento' : p.alt ? `${p.fase} · prova a tempo e correzione a giorni alterni` : `${p.fase} · ${p.hours} al giorno`;
      return `<li class="tl-item ph-${p.id}${cur ? ' cur' : ''}${past ? ' past' : ''}">${dateCol(p.from, end, cur)}
        <div class="tl-rail" aria-hidden="true"><span class="tl-node">${past ? '✓' : num}</span></div>
        <details class="tl-card"${cur || canClaim ? ' open' : ''}><summary><div class="tl-head"><span class="pchip">${chip}</span><h3>${esc(p.title)}</h3><p>${esc(p.ch)} · ${esc(fase)}</p></div><div class="score">${score}</div></summary>
          <div class="body">${skipped ? `<p class="note">${T('Hai iniziato il gioco dopo il Prologo: sei partit[o|a] dal Capitolo 1.')}</p>` : ''}${st.total ? dayStrip(st, t) : ''}${goal}${claim}</div>
        </details></li>`;
    });
    const exam = s.rel.examDone || A.examDay(), passed = A.examPassed();
    const left = A.diffDays(t, exam), next = list.findIndex(p => p.from > exam);
    const status = passed ? 'Esame concluso' : `Scritto Moodle e orale · ${left ? inDays(left) : 'è oggi!'}`;
    items.splice(next < 0 ? items.length : next, 0, `<li class="tl-item exam${passed ? ' past' : ''}">${dateCol(exam, exam, !passed)}
      <div class="tl-rail" aria-hidden="true"><span class="tl-node">${passed ? '✓' : '★'}</span></div>
      <div class="tl-card"><div class="tl-head"><h3>Esame di Algoritmi e Strutture Dati</h3><p>${status}</p></div>
      ${!passed && left === 0 ? '<button class="btn soft" data-act="examdone">Ho fatto l’esame</button>' : ''}</div></li>`);
    return `${pathHero()}
    ${A.previousCampaign() ? '<div class="row"><button class="link" data-act="archive">Scarica la campagna precedente</button></div>' : ''}
    <div class="legend"><span><i class="dr lg done"></i>obiettivo raggiunto</span><span><i class="dr lg part" style="--p:50"></i>un po’ di studio</span><span><i class="dr lg rest"></i>riposo</span><span><i class="dr lg today"></i>oggi</span><span><i class="lg-k">prova</i>giorno di prova Moodle</span></div>
    <ol class="tl">${items.join('')}</ol>`;
  };

  const migration = (s, preview = false) => {
    const old = A.oldProgress(s);
    if (!old.length && !s.legacyRaw) return '';
    const pending = old.filter(id => !s.transferred[id]);
    const options = A.TOPICS.map(t => `<option value="${esc(t.id)}">${esc(t.n)}</option>`).join('');
    return `<details class="study-block" ${pending.length ? 'open' : ''}>
      <summary>Progressi del vecchio corso · ${pending.length} da confermare</summary>
      <p class="small">Le corrispondenze certe conservano il livello più alto. Per le altre scegli la destinazione${preview ? ' dopo l’importazione in Percorso → Argomenti' : ''}. Nessun premio duplicato.</p>
      <div class="study-list">${old.map(id => {
        const to = s.transferred[id], title = A.OLD_TOPICS[id][0];
        const dest = to === 'archive' ? 'Archiviato' : A.TOPICS.find(t => t.id === to)?.n;
        return `<article><b>${esc(title)} · ${stars(s.topics[id])}</b>
          ${dest || preview ? `<p class="small">${esc(dest || 'Da associare manualmente')}</p>` :
          `<form class="row" data-form="transfer" data-old="${esc(id)}"><select required aria-label="Destinazione di ${esc(title)}" name="dest">
          <option value="">Scegli una destinazione</option>${options}<option value="archive">Conserva solo in archivio</option></select>
          <button class="btn soft sm">Conferma</button></form>`}</article>`;
      }).join('')}</div>
      ${!preview && s.legacyRaw ? '<button class="link" data-act="legacydownload">Scarica il profilo originale</button>' : ''}</details>`;
  };
  const vArgomenti = () => {
    const s = S(), t = A.today(), g0 = activeGoal(), all = A.allTopics(), lvOf = x => s.topics[x.id] || 0;
    const f = U.st.topicFilter === 'todo' && !g0 ? 'all' : U.st.topicFilter || (g0 ? 'todo' : 'all');
    let banner;
    if (g0) {
      const got = all.filter(x => lvOf(x) >= g0.star).length, miss = all.length - got, dl = s.plan ? Math.max(1, A.phases().flatMap(p => p.study || []).filter(k => k >= t && k <= g0.to).length) : A.diffDays(t, g0.to) + 1;
      banner = `<section class="goal-hero ph-${g0.id}"><div class="gh-top"><div><span class="pchip">Obiettivo del ${esc(g0.ch)}</span><h2>Tutti gli argomenti a «${LV_SHORT[g0.star]}»</h2>
        <p>${miss ? `Ne ${miss === 1 ? 'manca' : 'mancano'} ${miss} · circa ${Math.ceil(miss / dl)} al giorno` : 'Obiettivo raggiunto: ottimo lavoro!'}</p></div>
        <div class="due-box"><small>entro</small><b>${wdS(g0.to)} ${dayN(g0.to)}</b><small>${mon3(g0.to)} · ${dl === 1 ? 'ultimo giorno' : `${dl} giorni`}</small></div></div>
        <div class="gh-bar">${meter(got, all.length, 'pinkbar thick')}<b>${got} / ${all.length}</b></div></section>`;
    } else banner = vhead('Argomenti e boss', 'Porta un gruppo a «Orale» su tutti gli argomenti per sconfiggere il suo boss.');
    const lvls = `<div class="lvls">${[1, 2, 3].map(n => { const p = A.phases().find(x => x.star === n); return `<div class="lvl l${n}${g0 && g0.star === n ? ' on' : ''}"><div><span class="lnum">${n}</span><b>${LV_SHORT[n]}</b></div><small><span class="lch">${esc(p.ch)} · </span>entro <b>${dShort(p.to)}</b></small></div>`; }).join('')}</div>`;
    const ord = A.GROUPS.flatMap(g => all.filter(x => x.g === g.id));
    const num = x => (String(x.n).match(/^(\d+)/) || [0, '+'])[1];
    const cnt = n => all.filter(x => lvOf(x) >= n).length;
    const heat = `<section class="card heat"><div class="ch"><h3>Colpo d’occhio</h3><span class="small">${all.length} argomenti</span></div>
      <div class="hm" style="--n:${ord.length}" role="img" aria-label="${cnt(1)} argomenti con appunti, ${cnt(2)} con esercizi, ${cnt(3)} che sai spiegare a voce, su ${all.length}">
        <span></span>${ord.map(x => `<span class="hn" title="${esc(x.n)}">${num(x)}</span>`).join('')}
        ${[1, 2, 3].map(n => `<span class="hl l${n}">${LV_SHORT[n]}</span>${ord.map(x => `<span class="hc l${n}${lvOf(x) >= n ? ' on' : g0 && g0.star === n ? ' due' : ''}"></span>`).join('')}`).join('')}
      </div>
      <div class="hg" style="grid-template-columns:var(--hl) ${A.GROUPS.map(g => `${all.filter(x => x.g === g.id).length}fr`).join(' ')}"><span></span>${A.GROUPS.map(g => `<span class="g-${g.id}" title="${esc(g.n)}">${esc(g.n)}</span>`).join('')}</div></section>`;
    const fl = [g0 && ['todo', `Da fare entro il ${dayN(g0.to)} ${mon3(g0.to)}`, all.filter(x => lvOf(x) < g0.star).length], ['all', 'Tutti', all.length], ['done', 'Completati', all.filter(x => lvOf(x) === 3).length]].filter(Boolean);
    const chips = `<div class="chips tfil" role="group" aria-label="Mostra">${fl.map(([k, l, n]) => `<button class="chip${f === k ? ' on' : ''}" data-act="tfilter" data-arg="${k}" aria-pressed="${f === k}">${l} · ${n}</button>`).join('')}</div>`;
    const show = x => f === 'todo' ? lvOf(x) < g0.star : f === 'done' ? lvOf(x) === 3 : true;
    const row = x => { const l = lvOf(x); return `<li${U.st.hiTopics && U.st.hiTopics.includes(x.id) ? ' class="hi"' : ''}><span class="tn">${esc(x.n)}<small>${A.STAR_LABELS[l]}</small>
        ${A.cardsFor(x.id).length ? `<button class="link topic-practice" data-act="library" data-arg="${esc(x.id)}">Ripassa · ${A.cardsFor(x.id).length}</button>` : '<small>Nessuna domanda collegata</small>'}</span><span class="lsegs" role="group" aria-label="Livello di ${esc(x.n)}">${[1, 2, 3].map(n => `<button class="ls l${n}${n <= l ? ' on' : ''}${g0 && n === g0.star && l < n ? ' next' : ''}" data-act="star" data-arg="${x.id}:${n}" aria-pressed="${n <= l}" title="${A.STAR_LABELS[n]}">${LV_SHORT[n]}</button>`).join('')}</span></li>`; };
    const groups = A.GROUPS.map(g => {
      const hp = A.bossHP(g.id), dead = !!s.claimed['boss_' + g.id], vis = all.filter(x => x.g === g.id && show(x));
      return `<article class="card boss g-${g.id}${dead ? ' dead' : ''}"><div class="boss-h"><span class="gbadge" aria-hidden="true">${esc(g.n.charAt(0))}</span><div class="boss-t">
        <div class="li-top"><h3>${esc(g.n)}</h3><span class="bname">${esc(g.boss)}</span></div>
        <div class="hprow">${meter(hp.left, hp.max, 'hpbar')}<span class="hp">${dead ? 'Sconfitto' : `PV ${hp.left}/${hp.max}`}</span></div></div></div>
        ${g.id === 'tree' ? `<div class="study-tip"><div><b>La Quercia Sbilanciata · orale facoltativo</b>
          <p>${A.oralTip() ? 'Da riprendere · ' + A.oralTip() : s.oral ? 'Prova completata · ' + A.fmtD(s.oral.day) : 'Tre chiavi, una rotazione doppia da spiegare a voce.'}</p></div>
          <button class="btn soft sm" data-act="oral">${s.oral ? 'Riprova' : 'Prova a voce'}</button></div>` : ''}
        ${vis.length ? `<ul class="topics">${vis.map(row).join('')}</ul>` : `<p class="small">${f === 'todo' ? 'Niente da fare qui per questo traguardo.' : f === 'done' ? 'Ancora nessun argomento completato.' : 'Nessun argomento.'}</p>`}</article>`;
    }).join('');
    return `${migration(s)}${banner}${lvls}${heat}${chips}<div class="bosses">${groups}</div>
      <h3 class="sub">Aggiungi un argomento del tuo corso</h3>
      <form class="row" data-form="addtopic"><input name="n" required maxlength="60" placeholder="Alberi AVL"><select name="g">${A.GROUPS.map(g => `<option value="${g.id}">${esc(g.n)}</option>`).join('')}</select><button class="btn">Aggiungi</button></form>`;
  };

  const vCarte = () => {
    const s = S(), owned = Object.keys(s.cards).length, due = A.dueCards().length;
    const RO = { l: 0, e: 1, r: 2, c: 3 };
    /* prima le carte trovate (dalla più rara), poi i dorsi da trovare */
    const list = A.CARDS.filter(c => U.st.cardFilter === 'all' || (U.st.cardFilter === 'have') === !!s.cards[c.id])
      .sort((a, b) => (!!s.cards[b.id] - !!s.cards[a.id]) || (s.cards[a.id] ? RO[a.r] - RO[b.r] : 0));
    return `<section>${vhead('Carte', `${owned} di ${A.CARDS.length} concetti d’esame trovati. Arrivano con le sessioni da 20 minuti in su; ogni 10 pescate almeno una è epica.`)}
      <div class="study-tip"><div><b>Domande del corso</b><p>Tutte le ${A.CARDS.length} domande sono disponibili, anche a collezione vuota.</p></div>
        <button class="btn soft" data-act="library">Studia per argomento</button></div>
      <div class="rtiles">${['c', 'r', 'e', 'l'].map(r => { const tot = A.CARDS.filter(c => c.r === r).length, have = A.CARDS.filter(c => c.r === r && s.cards[c.id]).length; return `<div class="rtile r-${r}"><div class="li-top"><span>${rar(r)}</span><b>${have}/${tot}</b></div>${meter(have, tot)}</div>`; }).join('')}</div>
      <div class="row"><button class="btn" data-act="quiz">${due ? `Ripassa ${due} ${due === 1 ? 'carta' : 'carte'}` : 'Ripasso libero'}</button><button class="btn soft" data-act="extraroll" ${s.petals < 30 ? 'disabled' : ''}>Pesca extra · 30 petali</button><span class="small">Epica garantita entro ${10 - s.pity} pescate</span></div>
      <div class="chips" style="margin-top:16px" role="group" aria-label="Mostra">${[['all', 'Tutte'], ['have', 'Trovate'], ['miss', 'Da trovare']].map(([k, l]) => `<button class="chip ${U.st.cardFilter === k ? 'on' : ''}" data-act="cfilter" data-arg="${k}">${l}</button>`).join('')}</div>
      <div class="cards">${list.map(c => s.cards[c.id]
        ? `<button class="cardmini r-${c.r}" data-act="card" data-arg="${c.id}"><span class="rl">${rar(c.r)}</span><b>${esc(c.n)}</b><small>${esc(c.cx)}</small>${s.cards[c.id].n > 1 ? `<i>×${s.cards[c.id].n}</i>` : ''}<em class="box">Scatola ${s.cards[c.id].box}</em></button>`
        : `<div class="cardmini locked r-${c.r}" role="img" aria-label="Carta ${rar(c.r).toLowerCase()} non ancora trovata"><svg viewBox="0 0 60 60" aria-hidden="true"><use href="#petal"/></svg><span class="rl">${rar(c.r)}</span></div>`).join('') || '<p class="small">Nessuna carta qui.</p>'}</div></section>`;
  };

  Object.assign(U.views, {
    oggi: vOggi,
    percorso: vPercorso,
    piano: vPiano,
    argomenti: vArgomenti,
    carte: vCarte
  });
})();
