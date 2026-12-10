/* ASD Quest — interfaccia: viste, timer di focus, Rifugio, finestre. */
(function () {
  const A = AQ, S = () => A.S;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = s => esc(A.T(s));
  const say = (l, o) => A.Dlg.say(l, o);

  /* ---------- suoni ---------- */
  let ac = null;
  const sfx = kind => {
    if (!S().settings.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const notes = { start: [523, 659], done: [523, 659, 784, 1047], level: [659, 784, 988, 1319], card: [880, 1175, 1568], tick: [740] }[kind] || [660];
      notes.forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.11;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.45);
      });
    } catch (e) { /* audio non disponibile */ }
  };

  /* ---------- notifiche a comparsa ed eventi ---------- */
  const toast = (html, cls) => {
    const t = document.createElement('div');
    t.className = 'toast ' + (cls || ''); t.innerHTML = html;
    $('#toasts').appendChild(t);
    setTimeout(() => t.classList.add('out'), 2800);
    setTimeout(() => t.remove(), 3300);
  };
  const flush = (speak) => {
    const lines = [];
    A.events.splice(0).forEach(e => {
      if (e.type === 'toast') {
        const parts = [];
        if (e.xp) parts.push(`+${e.xp} XP`);
        if (e.p) parts.push(`+${e.p} petali`);
        if (e.bond) parts.push(`+${e.bond} affinità`);
        if (parts.length) toast(`<b>${parts.join(' · ')}</b><span>${esc(e.why)}</span>`);
      } else if (e.type === 'level') {
        sfx('level'); burst();
        A.Dlg.vars.level = e.level; A.Dlg.vars.title = e.title;
        lines.push(A.pick(A.LINES.levelup));
      } else if (e.type === 'ach') {
        toast(`<b>Obiettivo sbloccato</b><span>${esc(e.a ? e.a.n : '')}</span>`, 'gold');
      } else if (e.type === 'allquests') {
        lines.push(A.pick(A.LINES.quests_done));
      } else if (e.type === 'bond') {
        toast(`<b>Nuova tappa: ${esc(A.BOND[e.tier].n)}</b><span>Nuova lettera e nuovo vestito nella pagina Hana</span>`, 'pink');
        lines.push('love|Il nostro legame è cresciuto. Ti ho scritto una lettera: la trovi nella pagina Hana.');
      } else if (e.type === 'freeze') {
        lines.push(A.pick(A.LINES.freeze));
      }
    });
    hud();
    if (speak && lines.length) say(lines);
    return lines;
  };

  /* coriandoli di petali per i momenti importanti */
  const burst = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const st = $('#stage');
    for (let i = 0; i < 22; i++) {
      const p = document.createElement('i');
      p.className = 'confetti';
      p.style.left = (35 + Math.random() * 30) + '%';
      p.style.setProperty('--dx', (Math.random() * 360 - 180) + 'px');
      p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      p.style.animationDelay = (Math.random() * 0.2) + 's';
      st.appendChild(p);
      setTimeout(() => p.remove(), 1600);
    }
  };

  /* ---------- barra in alto ---------- */
  const hud = () => {
    const li = A.levelInfo(), s = S();
    $('#lvN').textContent = li.lv;
    $('#lvTitle').textContent = A.title(li.lv);
    $('#xpBar').style.width = (li.cur / li.need * 100).toFixed(1) + '%';
    $('#xpTxt').textContent = `${li.cur} / ${li.need} XP`;
    $('#petN').textContent = s.petals;
    const sv = A.streakView();
    $('#stN').textContent = sv.count;
    $('#stFrz').textContent = sv.count === 1 ? 'giorno di fila' : 'giorni di fila';
    $('#stFrz').parentNode.title = `Serie di giorni · ${s.streak.freezes} protezioni`;
    const goal = s.settings.exam || A.PLAN_END, n = A.diffDays(A.today(), goal);
    $('#cdN').textContent = n >= 0 ? n : '—';
    $('#cdL').textContent = n < 0 ? 'piano concluso' : s.settings.exam ? (n === 1 ? 'giorno all’esame' : 'giorni all’esame') : (n === 1 ? 'giorno a fine piano' : 'giorni a fine piano');
  };

  /* ---------- finestre ---------- */
  let cleanup = null;
  const modal = (html, cls) => {
    if (cleanup) { cleanup(); cleanup = null; }
    const m = $('#modal');
    $('#modalBox').className = 'box ' + (cls || '');
    $('#modalBox').innerHTML = `<button class="x" data-act="close" aria-label="Chiudi">×</button>` + html;
    m.hidden = false;
    const f = $('#modalBox').querySelector('input,textarea,button:not(.x)');
    if (f) f.focus();
  };
  const close = () => { if (cleanup) { cleanup(); cleanup = null; } $('#modal').hidden = true; render(); };

  /* ---------- carte ---------- */
  const rar = r => A.RARITY[r].n;
  const cardFace = (c, full) => `
    <div class="cf r-${c.r}">
      <div class="cf-top"><span>${rar(c.r)}</span><span>${esc(c.cx)}</span></div>
      <h4>${esc(c.n)}</h4>
      <p>${esc(c.f)}</p>
      ${full ? `<div class="qa"><p><b>Domanda:</b> ${esc(c.q)}</p><details><summary>Mostra risposta</summary><p>${esc(c.a)}</p></details></div>` : ''}
    </div>`;
  const flipCards = cards => cards.map((x, i) => `
    <button class="flip r-${x.card.r}" data-act="flip" data-arg="${x.card.r}" aria-label="Gira la carta ${i + 1}">
      <span class="back"><svg viewBox="0 0 60 60"><use href="#petal"/></svg><em>${x.card.r === 'e' || x.card.r === 'l' ? 'Brilla...' : 'Carta misteriosa'}</em></span>
      <span class="front">${cardFace(x.card)}${x.isNew ? '<i class="new">Nuova</i>' : '<i class="dup">Doppia · +5 petali</i>'}</span>
    </button>`).join('');

  /* ---------- timer di focus ---------- */
  let tickT = null;
  const remaining = () => { const s = S().session; const now = s.pausedAt || Date.now(); return s.dur - (now - s.start - s.paused); };
  const fmt = ms => { const t = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, p = n => String(n).padStart(2, '0'); return h ? `${h}:${p(m)}:${p(t % 60)}` : `${p(m)}:${p(t % 60)}`; };
  const startSession = (min, mode) => {
    if (S().session) return;
    mode = mode || 'focus';
    const h = A.now().getHours();
    const sel = $('#topicSel');
    S().session = { mode, dur: min * 60000, start: Date.now(), paused: 0, pausedAt: null, topic: sel ? sel.value : '', early: h >= 5 && h < 11, mid: 0 };
    if (mode !== 'break' && h >= 5 && h < 9) A.unlock('early');
    A.save(); sfx('start');
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    if (mode === 'five') say(A.LINES.five_start);
    else if (mode === 'exam') { A.Hana.set('focus'); say(['focus|Modalità Esame: ' + (min / 60).toLocaleString('it-IT', { maximumFractionDigits: 1 }) + ' ore come allo scritto vero. Da adesso sto zitta fino alla fine.', 'calm|Leggi tutte le domande, poi parti da quella che sai meglio. In bocca al lupo!']); }
    else if (mode === 'break') { A.Hana.set('calm'); say(A.LINES.brk); }
    else {
      const lines = [A.pick(A.LINES.session_start)];
      if (h < 5) lines.unshift('worried|Sono le ' + h + ' di notte... facciamo questa e poi a dormire, va bene?');
      if (S().settings.bundle) lines.push('wink|E ricordati il tuo premio abbinato: ' + S().settings.bundle.replace(/[|]/g, '/'));
      say(lines);
    }
    runTimer(); render(); flush();
  };
  const runTimer = () => {
    clearInterval(tickT);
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
      s.mid = elapsedMin; A.save(); say(A.pick(A.LINES.session_mid));
    }
    if (r <= 0) complete();
  };
  const stopTimerUI = () => {
    clearInterval(tickT); tickT = null;
    $('#timer').hidden = true; $('#stage').classList.remove('in-session');
    document.title = 'ASD Quest con Hana';
  };
  const complete = () => {
    const s = S().session; if (!s) return;
    S().session = null; A.save(); stopTimerUI(); sfx('done');
    if (s.mode === 'break') { say(A.LINES.brk_end, { choices: [{ label: 'Altra sessione', fn: () => startSession(S().settings.focus) }, { label: 'Basta per oggi', fn: () => say('calm|Ottimo lavoro oggi. Riposa bene, {name}.') }] }); render(); return; }
    const min = Math.round(s.dur / 60000);
    const res = A.finishSession(min, { early: s.early, topic: s.topic });
    const extra = flush();
    if (s.mode === 'five') {
      say(A.LINES.five_end.concat(extra), { choices: [{ label: 'Continuo per 20 minuti', fn: () => startSession(20) }, { label: 'Mi fermo qui', fn: () => say('calm|Va benissimo. 5 minuti sono 5 minuti in più di zero.') }] });
      render(); return;
    }
    A.Dlg.vars.min = min;
    const lines = [A.pick(A.LINES.session_end)];
    if (res.hitTarget) lines.push(A.pick(A.LINES.target));
    if (res.overCap) lines.push(A.pick(A.LINES.over));
    const late = A.Rel.afterSession(min, s.mode);
    say(lines.concat(extra, late), storyChoices());
    rewardModal(res);
  };
  const rewardModal = res => {
    modal(`
      <h2>Sessione completata</h2>
      <p class="rw"><span>+${res.xp} XP</span><span>+${res.p} petali</span><span>+${res.bond} affinità</span></p>
      ${res.overCap ? '<p class="note">Oltre il 150% dell’obiettivo l’XP si dimezza: riposare fa parte del piano.</p>' : ''}
      ${res.surprise ? `<p class="note pink">Sorpresa: ${esc(res.surprise)}</p>` : ''}
      ${res.cards.length ? `<p class="hint">Tocca la carta per girarla.</p><div class="flips">${flipCards(res.cards)}</div>` : '<p class="hint">Le sessioni da 20 minuti in su fanno trovare una carta.</p>'}
      <div class="row">
        <button class="btn" data-act="startbreak">Pausa da ${S().settings.brk} min</button>
        <button class="btn soft" data-act="start" data-arg="${S().settings.focus}">Un’altra sessione</button>
        <button class="btn ghost" data-act="close">Basta per ora</button>
      </div>`, 'reward');
  };
  const abandon = () => {
    const s = S().session; if (!s) return;
    const el = Math.floor((s.dur - remaining()) / 60000);
    S().session = null; A.save(); stopTimerUI();
    if (s.mode !== 'break' && el >= 1) {
      A.finishSession(el, { partial: true, early: s.early, topic: s.topic });
      A.Dlg.vars.min = el;
      say([A.pick(A.LINES.session_abandon)].concat(flush()));
    } else if (s.mode !== 'break') say('calm|Nessun problema. Quando vuoi, riproviamo: anche solo 5 minuti.');
    render();
  };
  const togglePause = () => {
    const s = S().session; if (!s) return;
    if (s.pausedAt) { s.paused += Date.now() - s.pausedAt; s.pausedAt = null; } else s.pausedAt = Date.now();
    A.save(); tick();
  };

  /* ---------- viste ---------- */
  const meter = (v, max, cls) => `<div class="meter ${cls || ''}"><i style="width:${Math.min(100, max ? v / max * 100 : 0).toFixed(1)}%"></i></div>`;
  const stars = n => '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n);

  const vOggi = () => {
    const s = S(), k = A.today(), p = A.phaseOf(k), t = A.target(k), d = A.day(k), qs = A.questsFor(k);
    const sv = A.streakView(), due = A.dueCards().length;
    const topics = A.allTopics().map(x => `<option>${esc(x.n)}</option>`).join('');
    const ses = s.session;
    return `
    <section class="grid g-oggi">
      <article class="panel chapter">
        <p class="kicker">${esc(p.ch)} · ${A.fmtD(p.from)}${p.id === 'p6' ? '' : ' – ' + A.fmtD(p.to)}</p>
        <h2>${esc(p.title)}</h2>
        <p class="lead"><b>${esc(p.fase)}.</b> ${esc(p.desc)}</p>
        <div class="goal"><span class="big">${d.min}</span><span>/ ${t.min} min oggi</span><em>${esc(t.label)}</em></div>
        ${meter(d.min, t.min, 'thick')}
        ${ses ? `<p class="note">Sessione in corso: il timer è nella scena qui sopra.</p>` : `
        <div class="start">
          <button class="btn big" data-act="start" data-arg="${s.settings.focus}">Inizia focus · ${s.settings.focus} min</button>
          <button class="btn soft" data-act="five">Solo 5 minuti</button>
        </div>
        <div class="chips" role="group" aria-label="Durata">${[15, 25, 45, 50].map(m => `<button class="chip ${m === s.settings.focus ? 'on' : ''}" data-act="dur" data-arg="${m}">${m} min</button>`).join('')}</div>
        <div class="chips exam ${t.kind === 'prova' ? 'hot' : ''}" role="group" aria-label="Simulazione Moodle"><span>Simulazione Moodle, senza interruzioni${t.kind === 'prova' ? ' · oggi è giorno di prova' : ''}:</span>${[[120, '2 h'], [150, '2 h 30'], [180, '3 h']].map(([m, l]) => `<button class="chip" data-act="exam" data-arg="${m}">${l}</button>`).join('')}</div>
        <label class="field">Su cosa lavori? <select id="topicSel"><option value="">Scegli un argomento (facoltativo)</option>${topics}</select></label>`}
        ${s.settings.bundle ? `<p class="bundle">Premio abbinato: ${esc(s.settings.bundle)}</p>` : ''}
      </article>
      <article class="panel">
        <h3>Missioni di oggi</h3>
        <ul class="quests">${qs.map(q => `<li class="${q.done ? 'done' : ''}"><div><span>${esc(q.t)}</span><small>+${q.xp} XP · +${q.p} petali</small></div>${meter(q.prog, q.n)}<b>${q.prog}/${q.n}</b></li>`).join('')}</ul>
        ${d.chestReady && !d.chest ? `<button class="btn gold wide" data-act="chest">Apri lo scrigno del giorno</button>` : d.chest ? '<p class="note">Scrigno aperto. Torna domani per nuove missioni.</p>' : '<p class="note">Completa tutte e tre le missioni per aprire lo scrigno.</p>'}
      </article>
      <article class="panel">
        <h3>Serie e ripasso</h3>
        <div class="statrow"><div><b>${sv.count}</b><span>giorni di fila</span></div><div><b>${s.streak.best}</b><span>record</span></div><div><b>${s.streak.freezes}</b><span>protezioni</span></div></div>
        <p class="small">Basta una sessione, anche da 5 minuti, per tenere viva la serie. Ogni 7 giorni guadagni una protezione che copre un giorno saltato.</p>
        ${d.rest ? '<p class="note">Oggi è giorno di riposo.</p>' : A.canRest() ? '<button class="btn ghost wide" data-act="rest">Oggi mi riposo (1 volta a settimana)</button>' : ''}
        <button class="btn soft wide" data-act="quiz">Ripassa le carte${due ? ` · ${due} da ripassare` : ''}</button>
        ${s.plans.length ? `<h4>I tuoi piani SE-ALLORA</h4><ul class="plans">${s.plans.slice(0, 3).map(x => `<li>Se <b>${esc(x.if)}</b>, allora <b>${esc(x.then)}</b>.</li>`).join('')}</ul>` : `<p class="small">Nessun piano SE-ALLORA: crealo nel <a href="#rifugio">Rifugio</a>.</p>`}
      </article>
    </section>`;
  };

  const vMappa = () => {
    const t = A.today();
    return `<section class="band-in"><h2 class="vt">Mappa dei capitoli</h2><p class="lead">Ogni quadrato è un giorno. Pieno: obiettivo raggiunto. A metà: hai studiato un po’. Rosa: riposo.</p>
    <ol class="chapters">${A.PHASES.filter(p => p.id !== 'p6' || t > A.PLAN_END).map(p => {
      const st = A.phaseStats(p), cur = t >= p.from && t <= p.to;
      return `<li class="chap ${cur ? 'cur' : ''} ${st.over ? 'past' : ''}">
        <div class="ch-head"><div><p class="kicker">${esc(p.ch)} · ${A.fmtD(p.from)} – ${A.fmtD(p.id === 'p6' ? A.addDays(p.from, 6) : p.to)}</p><h3>${esc(p.title)}</h3><p>${esc(p.fase)} · ${esc(p.hours)} al giorno</p></div>
        <div class="ch-score"><b>${st.met}/${st.total}</b><span>giorni a obiettivo</span></div></div>
        <div class="days">${st.days.map(x => `<span class="dc ${x.st}" title="${A.fmtD(x.k, { weekday: 'short', day: 'numeric', month: 'short' })}: ${x.min}/${x.tg} min"><em>${A.parseD(x.k).getDate()}</em></span>`).join('')}</div>
        ${st.over && !S().claimed[p.id] && p.id !== 'p0' ? `<button class="btn gold" data-act="claim" data-arg="${p.id}">Riscatta la ricompensa del capitolo</button>` : S().claimed[p.id] ? '<p class="note">Ricompensa riscattata.</p>' : ''}
      </li>`;
    }).join('')}</ol></section>`;
  };

  const vArgomenti = () => {
    const s = S();
    return `<section class="band-in"><h2 class="vt">Argomenti e boss</h2>
      <p class="lead">Una stella: appunti fatti. Due: esercizi fatti. Tre: lo sai spiegare a voce, come all’orale. Porta tutto un gruppo a tre stelle per sconfiggere il suo boss.</p>
      <div class="groups">${A.GROUPS.map(g => {
        const hp = A.bossHP(g.id), dead = !!s.claimed['boss_' + g.id];
        return `<article class="panel grp ${dead ? 'dead' : ''}">
          <div class="boss"><div><p class="kicker">${esc(g.n)}</p><h3>${esc(g.boss)}</h3></div><span class="hp">${dead ? 'Sconfitto' : `${hp.left} PV`}</span></div>
          ${meter(hp.left, hp.max, 'hpbar')}
          <ul class="topics">${A.allTopics().filter(x => x.g === g.id).map(x => {
            const lv = s.topics[x.id] || 0;
            return `<li><span>${esc(x.n)}<small>${A.STAR_LABELS[lv]}</small></span><span class="stars" role="group" aria-label="Livello di ${esc(x.n)}">${[1, 2, 3].map(n => `<button class="st ${n <= lv ? 'on' : ''}" data-act="star" data-arg="${x.id}:${n}" aria-label="${A.STAR_LABELS[n]}" title="${A.STAR_LABELS[n]}">★</button>`).join('')}</span></li>`;
          }).join('')}</ul>
        </article>`;
      }).join('')}</div>
      <form class="panel addtopic" data-form="addtopic"><h3>Aggiungi un argomento del tuo corso</h3>
        <div class="row"><input name="n" required maxlength="60" placeholder="Es. Alberi AVL"><select name="g">${A.GROUPS.map(g => `<option value="${g.id}">${esc(g.n)}</option>`).join('')}</select><button class="btn">Aggiungi</button></div>
      </form></section>`;
  };

  const vCarte = () => {
    const s = S(), owned = Object.keys(s.cards).length, due = A.dueCards().length;
    const by = r => A.CARDS.filter(c => c.r === r && s.cards[c.id]).length + '/' + A.CARDS.filter(c => c.r === r).length;
    return `<section class="band-in"><h2 class="vt">Collezione: ${owned} di ${A.CARDS.length} carte</h2>
      <p class="lead">Ogni carta è un concetto d’esame. Le trovi con le sessioni da 20 minuti in su; ogni 10 pescate ne arriva almeno una epica. Ripassarle con il quiz è il modo più efficace per ricordarle.</p>
      <div class="cbar"><span class="pill r-c">Comuni ${by('c')}</span><span class="pill r-r">Rare ${by('r')}</span><span class="pill r-e">Epiche ${by('e')}</span><span class="pill r-l">Leggendarie ${by('l')}</span></div>
      <div class="row"><button class="btn" data-act="quiz">Ripasso${due ? ` · ${due} oggi` : ''}</button><button class="btn soft" data-act="extraroll" ${s.petals < 30 ? 'disabled' : ''}>Pesca extra · 30 petali</button><span class="small">Garanzia epica tra ${10 - s.pity} pescate</span></div>
      <div class="cards">${A.CARDS.map(c => s.cards[c.id]
        ? `<button class="cardmini r-${c.r}" data-act="card" data-arg="${c.id}"><span class="rl">${rar(c.r)}</span><b>${esc(c.n)}</b><small>${esc(c.cx)}</small>${s.cards[c.id].n > 1 ? `<i>×${s.cards[c.id].n}</i>` : ''}<em class="box">Scatola ${s.cards[c.id].box}</em></button>`
        : `<div class="cardmini locked r-${c.r}"><span class="rl">${rar(c.r)}</span><b>?</b></div>`).join('')}</div></section>`;
  };

  const TOOLS = [
    { id: 'respiro', n: 'Respiro guidato', d: 'Sospiro ciclico: due inspirazioni, una lunga espirazione. Abbassa l’attivazione in pochi minuti.', src: 'Balban et al., Cell Reports Medicine 2023' },
    { id: 'worry', n: 'Svuota-preoccupazioni', d: '10 minuti a scrivere le paure prima di una prova. Libera memoria di lavoro.', src: 'Ramirez & Beilock, Science 2011' },
    { id: 'reframe', n: 'Riformula il pensiero', d: 'Dal pensiero catastrofico a uno più equilibrato, guardando le prove.', src: 'Ristrutturazione cognitiva (CBT); Brooks 2014' },
    { id: 'passi', n: 'Spezzettatore', d: 'Trasforma un compito enorme in passi da 2 minuti. Il primo è sempre ridicolo.', src: 'Procrastinazione come regolazione dell’umore: Sirois & Pychyl 2013' },
    { id: 'piano', n: 'Piano SE-ALLORA e WOOP', d: 'Decidi in anticipo quando, dove e cosa fare se arriva l’ostacolo.', src: 'Gollwitzer & Sheeran 2006; Oettingen (WOOP)' },
    { id: 'vittorie', n: 'Barattolo delle vittorie', d: 'Le prove di quello che sai già fare, da rileggere quando ti senti insicur[o|a].', src: 'Autoefficacia: esperienze di padronanza' },
    { id: 'perdono', n: 'Perdonarsi', d: 'Hai rimandato? Perdonarti ti aiuta a rimandare meno la prossima volta.', src: 'Wohl, Pychyl & Bennett 2010' }
  ];
  let moodReply = null;
  const moodGo = k => { const m = A.LINES.mood[k]; moodReply = null; if (m.tool === 'focus') startSession(25); else if (m.tool === 'five') startSession(5, 'five'); else tools[m.tool](); };
  const vRifugio = () => {
    const d = A.day();
    return `<section class="band-in"><h2 class="vt">Il Rifugio</h2>
      <p class="lead">Quando studiare fa paura, il problema di solito non è la pigrizia: è un’emozione da gestire. Qui ci sono strumenti brevi, scelti tra quelli con più prove scientifiche.</p>
      <article class="panel mood"><h3>Come ti senti adesso?</h3>
        <div class="moods">${Object.entries(A.LINES.mood).map(([k, m]) => `<button class="mood-b ${d.mood === k ? 'on' : ''}" data-act="mood" data-arg="${k}"><i class="dot m-${k}"></i>${esc(m.l)}</button>`).join('')}</div>
        ${moodReply && A.LINES.mood[moodReply] ? `<div class="mood-reply" aria-live="polite"><span class="who-s">Hana</span>${A.LINES.mood[moodReply].say.map(l => `<p>${esc(A.Dlg.fill(A.parseLine(l).t))}</p>`).join('')}
          <div class="row"><button class="btn" data-act="moodgo" data-arg="${moodReply}">${esc(A.LINES.mood[moodReply].btn)}</button><button class="btn ghost" data-act="moodlater">Più tardi</button></div></div>` : ''}</article>
      <div class="tools">${TOOLS.map(t => `<button class="tool" data-act="tool" data-arg="${t.id}"><b>${esc(t.n)}</b><span>${T(t.d)}</span><small>${esc(t.src)}</small></button>`).join('')}</div>
      <aside class="help"><b>Se l’ansia è forte o non passa</b>, parlane con qualcuno. Molte università hanno un servizio di counseling psicologico gratuito per gli studenti. Telefono Amico Italia: <span class="nw">02 2327 2327</span>. In emergenza: <span class="nw">112</span>. Hana è una compagna di studio, non sostituisce un professionista.</aside>
    </section>`;
  };

  const vHana = () => {
    const s = S(), r = s.rel, tier = A.bondTier(), next = A.BOND[tier + 1], couple = r.ended === 'couple', k = A.today();
    const nearExam = !r.examDone && !A.examPassed() && A.diffDays(k, A.examDay()) <= 2;
    const diary = A.Rel.diary();
    return `<section class="band-in"><h2 class="vt">Hana</h2>
      <div class="grid g-hana">
        <article class="panel"><h3>Relazione: ${esc(A.Rel.stageName())}</h3>
          ${meter(next ? s.bond - A.BOND[tier].at : 1, next ? next.at - A.BOND[tier].at : 1, 'pinkbar')}
          <p class="small">${next ? `${s.bond} punti · prossima tappa «${esc(next.n)}» a ${next.at} punti${next.from && k < next.from ? `, non prima del ${A.fmtD(next.from)}` : ''}` : `${s.bond} punti`}. I punti crescono con lo studio, i check-in, le domande di Hana e gli appuntamenti.</p>
          <ol class="stages">${A.BOND.map((b, i) => `<li class="${i === tier && !couple ? 'on' : ''}"><span>${esc(b.n)}</span><small>${i <= tier ? 'raggiunta' : `${b.at} punti${b.from ? ' · dal ' + A.fmtD(b.from) : ''}`}</small></li>`).join('')}<li class="${couple ? 'on' : ''}"><span>Insieme</span><small>${couple ? 'raggiunta' : r.ended === 'friend' ? 'amicizia profonda' : 'dopo l’esame'}</small></li></ol>
          <div class="row">
            <button class="btn" data-act="date" ${A.Rel.canDate() ? '' : 'disabled'}>${r.dateDay === k ? 'Appuntamento di oggi fatto' : A.Rel.canDate() ? (couple ? 'Appuntamento con Hana' : 'Esci con Hana') : 'Esci con Hana · dopo l’obiettivo di oggi'}</button>
            ${A.Rel.canConfess() ? '<button class="btn soft" data-act="confess">Dirle cosa provi</button>' : ''}
            ${nearExam ? '<button class="btn ghost" data-act="examdone">Ho fatto l’esame</button>' : ''}
          </div>
          <h4>Lettere</h4>
          <div class="row">${A.LETTERS.map(l => tier >= l.tier ? `<button class="btn soft" data-act="letter" data-arg="${l.tier}">${esc(l.t)}</button>` : `<button class="btn ghost" disabled>${esc(l.t)} · ${esc(A.BOND[l.tier].n)}</button>`).join('')}</div>
          <h4>Diario</h4>
          ${diary.length ? `<ul class="diary">${diary.map(sc => `<li><span>${esc(sc.t)} <small>${A.fmtD(r.seen[sc.id])}</small></span><button class="btn ghost" data-act="replay" data-arg="${sc.id}">Rileggi</button></li>`).join('')}</ul>` : '<p class="small">Le scene che vivrete insieme finiranno qui, da rileggere quando vuoi.</p>'}
        </article>
        <article class="panel"><h3>Negozio · ${s.petals} petali</h3>
          <ul class="shop">${A.GIFTS.map(g => `<li><span>${esc(g.n)}<small>+${g.bond} affinità</small></span><button class="btn soft" data-act="gift" data-arg="${g.id}" ${s.petals < g.cost ? 'disabled' : ''}>${g.cost}</button></li>`).join('')}
          <li><span>Protezione della serie<small>copre un giorno saltato · max 2</small></span><button class="btn soft" data-act="buyfreeze" ${s.petals < 50 || s.streak.freezes >= 2 ? 'disabled' : ''}>50</button></li></ul>
        </article>
      </div>
      <h3 class="sub">Vestiti</h3>
      <div class="opts">${A.OUTFITS.map(o => { const open = A.outfitOpen(o); return `<button class="opt ${s.outfit === o.id ? 'on' : ''}" data-act="outfit" data-arg="${o.id}" ${open ? '' : 'disabled'}><b>${esc(o.n)}</b><small>${open ? (s.outfit === o.id ? 'Indossato' : 'Disponibile') : o.event ? `Affinità «${esc(A.BOND[o.tier].n)}» o 31 dic – 6 gen` : o.after ? `Affinità «${esc(A.BOND[o.tier].n)}» o dopo il 12 gen` : `Affinità «${esc(A.BOND[o.tier].n)}»`}</small></button>`; }).join('')}</div>
      <h3 class="sub">Scenari</h3>
      <div class="opts">${A.SCENES.map(c => { const open = A.sceneOpen(c); return `<button class="opt ${s.bg === c.id ? 'on' : ''}" data-act="bg" data-arg="${c.id}" ${!open && s.petals < c.cost ? 'disabled' : ''}><b>${esc(c.n)}</b><small>${open ? (s.bg === c.id ? 'In uso' : 'Disponibile') : `${c.cost} petali${c.event ? ' · gratis 31 dic – 6 gen' : ''}`}</small></button>`; }).join('')}</div>
      <h3 class="sub">Obiettivi · ${Object.keys(s.ach).length}/${A.ACH.length}</h3>
      <div class="achs">${A.ACH.map(a => `<div class="ach ${s.ach[a.id] ? 'on' : ''}"><b>${esc(a.n)}</b><small>${esc(a.d)}</small></div>`).join('')}</div>
    </section>`;
  };

  const vOpzioni = () => {
    const s = S(), st = s.settings;
    return `<section class="band-in"><h2 class="vt">Opzioni</h2>
      <form class="panel form" data-form="settings">
        <label class="field">Il tuo nome<input name="name" maxlength="30" value="${esc(s.name)}"></label>
        <fieldset class="field"><legend>Come vuoi che Hana ti parli?</legend>
          ${[['m', 'Al maschile (pronto)'], ['f', 'Al femminile (pronta)'], ['n', 'Neutro (pronto/a)']].map(([v, l]) => `<label class="radio"><input type="radio" name="gender" value="${v}" ${s.gender === v ? 'checked' : ''}> ${l}</label>`).join('')}
        </fieldset>
        <div class="row2">
          <label class="field">Focus (minuti)<input name="focus" type="number" min="5" max="240" value="${st.focus}"></label>
          <label class="field">Pausa (minuti)<input name="brk" type="number" min="1" max="30" value="${st.brk}"></label>
        </div>
        <label class="field">Data dell’esame, cioè dell’ultima prova (facoltativa)<input name="exam" type="date" value="${esc(st.exam)}"></label>
        ${s.rel.examDone || A.examPassed() ? '' : '<p class="row"><button type="button" class="btn ghost" data-act="examdone">Ho fatto l’esame</button></p>'}
        <fieldset class="field"><legend>Carattere di Hana</legend>
          <label class="radio"><input type="radio" name="intensity" value="dolce" ${st.intensity !== 'intensa' ? 'checked' : ''}> Dolce</label>
          <label class="radio"><input type="radio" name="intensity" value="intensa" ${st.intensity === 'intensa' ? 'checked' : ''}> Intensa: broncio quando sparisci, un po’ di gelosia giocosa</label>
          <small>In modalità intensa Hana non ti toglie mai niente e perdona subito. Nei giorni in cui al check-in dici di essere in ansia o sopraffatt${S().gender === 'f' ? 'a' : S().gender === 'm' ? 'o' : 'o/a'}, torna dolce.</small>
        </fieldset>
        <label class="field">Premio abbinato: qualcosa che ti concedi solo mentre studi<input name="bundle" maxlength="80" placeholder="Es. la mia playlist lo-fi preferita" value="${esc(st.bundle)}"></label>
        <label class="radio"><input type="checkbox" name="sound" ${st.sound ? 'checked' : ''}> Suoni</label>
        <label class="radio"><input type="checkbox" name="quiet" ${st.quiet ? 'checked' : ''}> Niente messaggi di Hana durante le sessioni (come in Modalità Esame)</label>
        <button class="btn">Salva</button>
      </form>
      <article class="panel"><h3>Backup dei progressi</h3>
        <p class="small">I progressi restano solo in questo browser. Copia il backup per spostarli o conservarli.</p>
        <div class="row"><button class="btn soft" data-act="export">Copia il backup</button><label class="btn ghost file">Importa da file<input type="file" accept=".json,application/json" id="importFile" hidden></label></div>
        <textarea id="ioBox" rows="4" placeholder="Oppure incolla qui un backup e premi Importa"></textarea>
        <div class="row"><button class="btn ghost" data-act="import">Importa dal testo</button><button class="btn danger" data-act="reset">Ricomincia da zero</button></div>
      </article></section>`;
  };

  const VIEWS = { oggi: vOggi, mappa: vMappa, argomenti: vArgomenti, carte: vCarte, rifugio: vRifugio, hana: vHana, opzioni: vOpzioni };
  let cur = 'oggi';
  const render = () => {
    let h = location.hash.slice(1);
    if (!VIEWS[h]) h = 'oggi';
    const keep = $('#topicSel') ? $('#topicSel').value : '';
    cur = h;
    document.querySelectorAll('#tabs a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + h ? 'page' : 'false'));
    $('#view').innerHTML = VIEWS[h]();
    if (keep && $('#topicSel')) $('#topicSel').value = keep;
    hud();
  };

  /* ---------- strumenti del Rifugio ---------- */
  const tools = {
    respiro() {
      modal(`<h2>Respiro guidato</h2>
        <div class="row" role="group"><button class="chip on" data-act="bmode" data-arg="sigh">Sospiro ciclico</button><button class="chip" data-act="bmode" data-arg="box">Respiro quadrato</button></div>
        <div class="breath"><div class="orb" id="orb"></div><p id="bTxt">Pronto quando vuoi.</p></div>
        <div class="row"><button class="btn" data-act="bstart" data-arg="1">1 minuto</button><button class="btn soft" data-act="bstart" data-arg="3">3 minuti</button><button class="btn soft" data-act="bstart" data-arg="5">5 minuti</button></div>
        <p class="small">Sospiro ciclico: inspira dal naso, aggiungi un secondo piccolo respiro, poi espira lentamente dalla bocca. In uno studio del 2023 cinque minuti al giorno hanno migliorato l’umore più della sola meditazione.</p>`, 'calm');
      A.Hana.set('calm');
    },
    worry() {
      modal(`<h2>Svuota-preoccupazioni</h2>
        <p class="small">Scrivi per 10 minuti, senza filtri, cosa ti preoccupa della prova o dell’esame. Non serve scrivere bene. Funziona meglio subito prima di una prova a tempo.</p>
        <p class="wtimer"><b id="wT">10:00</b> <button class="btn ghost" data-act="wstart">Avvia i 10 minuti</button></p>
        <textarea id="wBox" rows="9" placeholder="Ho paura che..."></textarea>
        <div class="row"><button class="btn" data-act="wdone">Ho finito</button></div>`);
    },
    reframe(pref) {
      const list = S().thoughts.slice(0, 4);
      modal(`<h2>Riformula il pensiero</h2>
        <form data-form="reframe" class="form">
          <label class="field">Cosa sta succedendo?<input name="sit" maxlength="140" placeholder="Domani ho la prova Moodle sui grafi"></label>
          <label class="field">Il pensiero automatico<textarea name="th" rows="2" maxlength="300" placeholder="Non passerò mai questo esame">${esc(pref || '')}</textarea></label>
          <label class="field">Le prove contro questo pensiero<textarea name="ev" rows="2" maxlength="300" placeholder="Ho fatto 3 prove e la media sale"></textarea></label>
          <label class="field">Un pensiero più equilibrato<textarea name="alt" rows="2" maxlength="300" placeholder="È difficile, ma mi sto preparando e sto migliorando"></textarea></label>
          <button class="btn">Salva</button>
        </form>
        <p class="tip">Trucco: se senti il cuore che batte, invece di «devo calmarmi» prova a dire «sono caric${A.S.gender === 'f' ? 'a' : A.S.gender === 'm' ? 'o' : 'o/a'}». Riformulare l’ansia come eccitazione ha migliorato le prestazioni negli studi di Brooks (2014) e Jamieson (2010).</p>
        ${list.length ? `<h4>Ultime riformulazioni</h4><ul class="plans">${list.map(x => `<li><s>${esc(x.th)}</s> → <b>${esc(x.alt)}</b></li>`).join('')}</ul>` : ''}`);
    },
    passi() {
      const st = S().steps, next = st.list.find(x => !x.done);
      modal(`<h2>Spezzettatore</h2>
        <form data-form="task" class="row"><input name="task" maxlength="100" placeholder="Il compito che stai evitando" value="${esc(st.task)}"><button class="btn soft">Imposta</button></form>
        <div class="row"><button class="chip" data-act="tpl" data-arg="moodle">Esempio: prova Moodle</button><button class="chip" data-act="tpl" data-arg="topic">Esempio: argomento nuovo</button><button class="chip" data-act="tpl" data-arg="notes">Esempio: appunti</button></div>
        ${next ? `<p class="nextstep">Prossimo passo minuscolo: <b>${esc(next.t)}</b></p>` : st.list.length ? '<p class="nextstep">Tutti i passi fatti. Grande!</p>' : ''}
        <ul class="steps">${st.list.map((x, i) => `<li class="${x.done ? 'done' : ''}"><label><input type="checkbox" data-act="stepchk" data-arg="${i}" ${x.done ? 'checked' : ''}> ${esc(x.t)}</label><button class="mini" data-act="stepdel" data-arg="${i}" aria-label="Elimina">×</button></li>`).join('')}</ul>
        <form data-form="step" class="row"><input name="t" maxlength="100" placeholder="Aggiungi un passo che richiede meno di 2 minuti"><button class="btn">Aggiungi</button></form>
        <p class="small">Rimandiamo per evitare un’emozione spiacevole, non per pigrizia. Un primo passo ridicolmente piccolo abbassa quell’emozione abbastanza da iniziare.</p>`);
    },
    piano() {
      modal(`<h2>Piano SE-ALLORA</h2>
        <form data-form="plan" class="form">
          <label class="field">SE (situazione o ostacolo)<input name="if" required maxlength="120" placeholder="sono le 9 e ho finito colazione"></label>
          <label class="field">ALLORA (azione precisa)<input name="then" required maxlength="120" placeholder="apro Obsidian e faccio una sessione da 25 minuti"></label>
          <button class="btn">Salva il piano</button>
        </form>
        <h3>WOOP in 4 passi</h3>
        <form data-form="woop" class="form">
          <label class="field">Desiderio: cosa vuoi ottenere?<input name="w" required maxlength="120" placeholder="Passare lo scritto di ASD"></label>
          <label class="field">Risultato: come ti sentirai? Immaginalo bene.<input name="o" required maxlength="160" placeholder="Leggero, fiero, con le vacanze libere"></label>
          <label class="field">Ostacolo interiore: cosa ti fermerà?<input name="ob" required maxlength="120" placeholder="Apro il telefono quando un esercizio è difficile"></label>
          <label class="field">Piano: se arriva l’ostacolo, cosa fai?<input name="pl" required maxlength="120" placeholder="metto il telefono in un’altra stanza e scrivo dove mi blocco"></label>
          <button class="btn soft">Salva il WOOP</button>
        </form>
        <p class="small">Decidere in anticipo «quando succede X faccio Y» ha un effetto medio-grande sul raggiungere gli obiettivi (meta-analisi su 94 studi).</p>`);
    },
    vittorie() {
      const w = S().wins;
      modal(`<h2>Barattolo delle vittorie</h2>
        <form data-form="win" class="row"><input name="t" required maxlength="140" placeholder="Oggi ho capito come funziona Bellman-Ford"><button class="btn">Aggiungi</button></form>
        <div class="row"><button class="btn soft" data-act="drawwin" ${w.length ? '' : 'disabled'}>Pesca una vittoria a caso</button></div>
        <p class="nextstep" id="winPick" hidden></p>
        <ul class="wins">${w.slice(0, 30).map(x => `<li class="${x.auto ? 'auto' : ''}"><small>${A.fmtD(x.d)}</small> ${esc(x.t)}</li>`).join('') || '<li>Il barattolo è vuoto. Ogni sessione completata ci finisce dentro da sola.</li>'}</ul>`);
    },
    perdono() {
      modal(`<h2>Perdonarsi</h2>
        <p>Se hai rimandato, prova a dirti, anche solo nella testa:</p>
        <blockquote>${T('Ho rimandato perché mi sentivo sopraffatt[o|a]. Succede a chiunque. Mi perdono, e adesso faccio un passo piccolo.')}</blockquote>
        <p class="small">In uno studio su studenti universitari, chi si era perdonato per aver rimandato lo studio del primo esame ha rimandato meno prima del secondo. Il motivo: meno emozioni negative legate allo studio.</p>
        <div class="row"><button class="btn" data-act="five">Faccio 5 minuti adesso</button><button class="btn ghost" data-act="close">Non ancora</button></div>`);
      say('calm|Non devi meritarti il perdono. Te lo do e basta. Poi, quando vuoi, un passo piccolo.');
    }
  };

  /* respiro: animazione guidata */
  let bMode = 'sigh';
  const breathe = mins => {
    const P = bMode === 'sigh'
      ? [['Inspira dal naso', 2000, 1], ['Un altro piccolo respiro', 1000, 1.18], ['Espira lentamente dalla bocca', 6000, 0.55]]
      : [['Inspira', 4000, 1.12], ['Trattieni', 4000, 1.12], ['Espira', 4000, 0.55], ['Trattieni', 4000, 0.55]];
    const end = Date.now() + mins * 60000;
    let i = 0, to = null, stopped = false;
    const orb = $('#orb'), txt = $('#bTxt');
    const step = () => {
      if (stopped) return;
      if (Date.now() >= end) {
        txt.textContent = 'Fatto. Come va adesso?';
        orb.style.transform = 'scale(.75)';
        A.emit('breathe'); A.reward({ bond: 2, why: 'Respiro con Hana' }); flush(true);
        return;
      }
      const [l, ms, sc] = P[i % P.length];
      txt.textContent = l;
      orb.style.transitionDuration = ms + 'ms';
      orb.style.transform = `scale(${sc})`;
      i++; to = setTimeout(step, ms);
    };
    step();
    cleanup = () => { stopped = true; clearTimeout(to); };
  };

  const TPL = {
    moodle: ['Apro la pagina della prova su Moodle', 'Metto il telefono in un’altra stanza', 'Leggo solo il testo del primo esercizio', 'Scrivo cosa chiede, con parole mie', 'Faccio il primo esercizio senza guardare gli appunti', 'Segno i punti dove mi sono bloccat[o|a]'],
    topic: ['Apro gli appunti sull’argomento', 'Leggo solo la definizione', 'Scrivo un esempio piccolo a mano', 'Simulo l’algoritmo su 5 elementi', 'Scrivo la complessità e perché', 'Faccio un esercizio collegato'],
    notes: ['Apro Obsidian e Notion fianco a fianco', 'Creo la nota vuota con il titolo', 'Copio solo le definizioni', 'Aggiungo un esempio dalla dispensa', 'Collego la nota ad altre due']
  };

  /* ---------- onboarding ---------- */
  const onboard = () => {
    modal(`<h2>Piacere di conoscerti</h2>
      <form data-form="onboard" class="form">
        <label class="field">Come ti chiami?<input name="name" required maxlength="30" autocomplete="given-name"></label>
        <fieldset class="field"><legend>Come vuoi che Hana ti parli?</legend>
          <label class="radio"><input type="radio" name="gender" value="m"> Al maschile (pronto)</label>
          <label class="radio"><input type="radio" name="gender" value="f"> Al femminile (pronta)</label>
          <label class="radio"><input type="radio" name="gender" value="n" checked> Neutro (pronto/a)</label>
        </fieldset>
        <button class="btn big">Iniziamo</button>
      </form>`, 'onb');
  };

  const startChoices = () => [{ label: `Inizia focus · ${S().settings.focus} min`, fn: () => startSession(S().settings.focus) }, { label: 'Solo 5 minuti', fn: () => startSession(5, 'five') }, { label: 'Come mi sento', fn: () => { location.hash = 'rifugio'; } }];
  const toStage = () => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  /* scelte da offrire a fine sessione: una scena della storia o l'appuntamento del giorno */
  const storyChoices = () => {
    const ch = [], sc = A.Rel.sceneFor('after');
    if (sc) ch.push({ label: '♥ Hana vuole dirti una cosa', fn: () => { close(); toStage(); A.Rel.play(sc); } });
    if (A.Rel.canDate()) ch.push({ label: '♥ Esci con Hana', fn: () => { close(); toStage(); A.Rel.date(); } });
    return ch.length ? { choices: ch } : undefined;
  };
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const answered = (q, val) => { const l = A.Rel.answer(q, val); say(l.concat(flush()), { choices: startChoices() }); render(); };
  const askQuestion = (lines, q) => {
    const skip = { label: 'Te lo dico dopo', fn: () => { A.Rel.skipQ(); say('normal|Va bene, me lo dici domani.', { choices: startChoices() }); } };
    const ch = q.free
      ? [{ label: 'Rispondi', fn: () => modal(`<h2>Hana ti chiede</h2><p>${esc(A.Dlg.fill(A.parseLine(q.q).t))}</p><form data-form="qa" data-q="${q.id}" class="form"><input name="a" required maxlength="140" placeholder="${T(q.free)}"><button class="btn">Rispondi</button></form>`) }, skip]
      : q.opts.map(o => ({ label: cap(A.T(o)), fn: () => answered(q, o) })).concat(skip);
    say(lines.concat(q.q), { choices: ch });
  };
  const greet = () => {
    const s = S(), k = A.today(), h = A.now().getHours();
    if (!s.onboarded) { say(A.LINES.intro, { choices: [{ label: 'Presentati', fn: onboard }] }); return; }
    if (s.session) { say('focus|Bentornat[o|a]! La sessione è ancora in corso: continuiamo.'); return; }
    A.syncStage(); flush();
    const op = A.Rel.opening();
    const sc = A.Rel.sceneFor('open');
    if (sc) { A.Rel.play(sc, { done: () => say('happy|Allora, studiamo un po\'?', { choices: startChoices() }) }); return; }
    const lines = op.lines.slice(), sv = A.streakView(), p = A.phaseOf(k);
    if (op.abs) { if (sv.broken) s.seen.ret = k; }
    else if (sv.broken && sv.was > 0 && s.seen.ret !== k) { s.seen.ret = k; lines.unshift(...A.LINES.ret); }
    else {
      lines.unshift(A.pick(h < 5 || h >= 23 ? A.LINES.greet_night : h < 12 ? A.LINES.greet_morning : h < 18 ? A.LINES.greet_afternoon : A.LINES.greet_evening));
      if (sv.willFreeze) lines.push('wink|Hai saltato un giorno, ma se studi oggi una protezione terrà viva la serie.');
      else if (sv.count >= 2) { A.Dlg.vars.streak = sv.count; lines.push(A.pick(A.LINES.streak)); }
    }
    if (!s.seen[p.id]) { s.seen[p.id] = k; lines.push(...A.LINES.chapter[p.id]); }
    A.save();
    const q = A.Rel.question();
    if (q) askQuestion(lines, q); else say(lines, { choices: startChoices() });
  };

  /* ---------- quiz di ripasso ---------- */
  let quiz = null;
  const startQuiz = () => {
    const owned = Object.keys(S().cards);
    if (!owned.length) { modal('<h2>Ripasso</h2><p>Non hai ancora carte. Completa una sessione da 20 minuti per trovare la prima.</p>'); return; }
    let ids = A.dueCards();
    let extra = false;
    if (!ids.length) { ids = owned; extra = true; }
    ids = ids.sort(() => Math.random() - 0.5).slice(0, 10);
    quiz = { ids, i: 0, ok: 0, extra };
    showQuiz();
  };
  const showQuiz = (reveal) => {
    if (quiz.i >= quiz.ids.length) {
      modal(`<h2>Ripasso finito</h2><p class="rw"><span>${quiz.ok}/${quiz.ids.length} sapute</span></p><p class="small">Le carte sbagliate tornano domani, quelle giuste tra qualche giorno. Rispondere a memoria fissa i concetti molto più che rileggere.</p><div class="row"><button class="btn" data-act="close">Chiudi</button></div>`);
      say([quiz.ok === quiz.ids.length ? 'proud|Tutte giuste! La tua memoria è un heap ben bilanciato.' : 'happy|Ottimo ripasso. Gli errori di oggi sono le risposte giuste di domani.'].concat(A.Rel.afterQuiz(quiz.ids.length)));
      return;
    }
    const c = A.CARDS.find(x => x.id === quiz.ids[quiz.i]);
    modal(`<p class="kicker">${quiz.extra ? 'Ripasso libero' : 'Ripasso del giorno'} · ${quiz.i + 1} di ${quiz.ids.length}</p>
      <div class="cf r-${c.r} quizc"><div class="cf-top"><span>${rar(c.r)}</span><span>${esc(c.n)}</span></div><h4>${esc(c.q)}</h4>
      ${reveal ? `<p class="ans">${esc(c.a)}</p><p class="small">${esc(c.f)}</p>` : '<p class="small">Rispondi ad alta voce o su carta, poi controlla.</p>'}</div>
      <div class="row">${reveal ? `<button class="btn" data-act="grade" data-arg="2">Sapevo</button><button class="btn soft" data-act="grade" data-arg="1">Quasi</button><button class="btn ghost" data-act="grade" data-arg="0">Non sapevo</button>` : `<button class="btn" data-act="reveal">Mostra risposta</button>`}</div>`, 'quiz');
  };

  /* ---------- azioni ---------- */
  const ACT = {
    close,
    start: m => { close(); startSession(+m || S().settings.focus); },
    five: () => { close(); startSession(5, 'five'); },
    startbreak: () => { close(); startSession(S().settings.brk, 'break'); },
    dur: m => { S().settings.focus = +m; A.save(); render(); },
    exam: m => startSession(+m, 'exam'),
    date: () => { toStage(); if (!A.Rel.date(() => say('happy|Grazie per oggi. Torniamo ai libri, quando vuoi.', { choices: startChoices() }))) say('normal|Prima raggiungiamo l’obiettivo di oggi, poi usciamo. Promesso.'); },
    confess: () => { toStage(); A.Rel.confess(() => render()); },
    examdone: () => { toStage(); A.Rel.examDone(() => render()); render(); },
    replay: id => { const sc = A.SCENE_BY[id]; if (sc && !A.Rel.active) { toStage(); A.Rel.play(sc, { replay: true }); } },
    pause: togglePause,
    stop: () => {
      const s = S().session; if (!s) return;
      if (s.mode === 'break') { abandon(); return; }
      say('worried|Vuoi davvero fermarti? I minuti fatti finora restano tuoi.', { choices: [{ label: 'Sì, mi fermo', fn: abandon }, { label: 'No, continuo', fn: () => say('focus|Così mi piace. Avanti!') }] });
    },
    chest: () => {
      const r = A.openChest(); if (!r) return;
      sfx('card'); burst();
      flush();
      modal(`<h2>Scrigno del giorno</h2><p class="rw"><span>+20 XP</span><span>+${r.p} petali</span><span>+5 affinità</span></p>${r.card ? `<div class="flips">${flipCards([r.card])}</div>` : '<p class="small">Niente carta questa volta. Domani chissà...</p>'}<div class="row"><button class="btn" data-act="close">Grazie Hana</button></div>`, 'reward');
      render();
    },
    flip: (r, b) => {
      if (b.classList.contains('open')) return;
      b.classList.add('open'); sfx('card');
      if (r === 'e' || r === 'l') { A.Dlg.vars.rarity = rar(r).toLowerCase(); say(A.pick(A.LINES.rare)); burst(); }
      render();
    },
    rest: () => {
      if (!A.canRest()) return;
      A.day().rest = true; A.markActive(); A.save(); flush();
      say(A.LINES.rest); render();
    },
    quiz: () => startQuiz(),
    reveal: () => showQuiz(true),
    grade: g => { const id = quiz.ids[quiz.i]; A.answer(id, +g); if (+g === 2) quiz.ok++; quiz.i++; flush(); showQuiz(); },
    extraroll: () => {
      if (!A.buy('roll')) return;
      const r = A.roll(); flush();
      modal(`<h2>Pesca extra</h2><div class="flips">${flipCards([r])}</div><div class="row"><button class="btn" data-act="close">Chiudi</button></div>`, 'reward');
    },
    card: id => { const c = A.CARDS.find(x => x.id === id); modal(cardFace(c, true), 'cardv'); },
    star: arg => {
      const [id, n] = arg.split(':');
      const boss = A.setStar(id, +n);
      const ex = flush();
      if (boss) {
        sfx('level'); burst();
        say([`surprised|Hai sconfitto ${boss.group.boss}!`, `proud|Come premio: la carta epica «${boss.card.n}». Te la sei guadagnata.`].concat(ex));
      } else if (ex.length) say(ex);
      else if ((S().topics[id] || 0) === 3) say('proud|Tre stelle: se lo sai spiegare a voce, lo sai davvero.');
      render();
    },
    claim: id => {
      const p = A.PHASES.find(x => x.id === id), r = A.claimChapter(p);
      if (r) { sfx('level'); burst(); say([`proud|${p.ch} completato: ${Math.round(r.ratio * 100)}% dei giorni a obiettivo.`].concat(flush())); }
      render();
    },
    mood: k => {
      const d = A.day(), m = A.LINES.mood[k], first = !d.mood;
      d.mood = k; A.save();
      A.emit('checkin');
      if (first) A.reward({ bond: 3, why: 'Check-in con Hana' });
      const ex = flush();
      moodReply = k;
      say(m.say.concat(ex), { choices: [{ label: m.btn, fn: () => moodGo(k) }, { label: 'Più tardi', fn: () => { moodReply = null; render(); say('normal|Va bene. Io sono qui quando vuoi.'); } }] });
      render();
    },
    moodgo: k => moodGo(k),
    moodlater: () => { moodReply = null; render(); say('normal|Va bene. Io sono qui quando vuoi.'); },
    tool: id => tools[id](),
    bmode: (m, b) => { bMode = m; b.parentNode.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b)); },
    bstart: m => { if (cleanup) cleanup(); breathe(+m); },
    wstart: (a, b) => {
      b.disabled = true;
      const end = Date.now() + 600000;
      const iv = setInterval(() => {
        const el = $('#wT'); if (!el) { clearInterval(iv); return; }
        const r = end - Date.now(); el.textContent = fmt(r);
        if (r <= 0) { clearInterval(iv); el.textContent = 'Tempo!'; sfx('tick'); }
      }, 500);
      cleanup = () => clearInterval(iv);
      $('#wBox').focus();
    },
    wdone: () => {
      const txt = ($('#wBox') || {}).value || '';
      if (txt.trim().length < 10) { say('normal|Scrivi ancora un po’: anche frasi spezzate vanno benissimo.'); return; }
      S().stats.worry++; A.emit('worry'); A.reward({ bond: 3, why: 'Svuota-preoccupazioni' });
      const first = txt.split(/[.!?\n]/).find(x => x.trim().length > 5) || '';
      modal(`<h2>Fatto</h2><p>Hai messo le preoccupazioni sul foglio, fuori dalla testa. Adesso puoi:</p>
        <div class="row"><button class="btn" data-act="burn">Bruciare il foglio</button><button class="btn soft" data-act="toreframe" data-arg="${esc(first.trim().slice(0, 200))}">Riformulare un pensiero</button></div>`);
      say(['calm|Brava mente. Ora quelle paure occupano un foglio, non la tua memoria di lavoro.'].concat(flush()));
    },
    burn: () => { modal('<h2>Bruciato</h2><div class="burn" aria-hidden="true"></div><p>Il testo è stato cancellato: non è salvato da nessuna parte.</p><div class="row"><button class="btn" data-act="start" data-arg="' + S().settings.focus + '">Inizio la prova</button><button class="btn ghost" data-act="close">Chiudi</button></div>'); },
    toreframe: t => tools.reframe(t),
    tpl: k => { const st = S().steps; st.task = st.task || { moodle: 'Prova Moodle a tempo', topic: 'Studiare un argomento nuovo', notes: 'Sistemare gli appunti' }[k]; st.list = TPL[k].map(t => ({ t: A.T(t), done: false })); A.save(); tools.passi(); },
    stepchk: (i, b) => {
      const it = S().steps.list[+i]; if (!it) return;
      it.done = b.checked;
      if (it.done && !it.rewarded) { it.rewarded = true; A.reward({ xp: 3, why: 'Micro-passo' }); A.emit('step'); flush(); }
      A.save(); tools.passi();
    },
    stepdel: i => { S().steps.list.splice(+i, 1); A.save(); tools.passi(); },
    drawwin: () => { const w = A.pick(S().wins); const el = $('#winPick'); el.hidden = false; el.textContent = `${A.fmtD(w.d)}: ${w.t}`; say('proud|Vedi? Questa l’hai fatta tu. Le prove contano più delle sensazioni.'); },
    letter: t => { const l = A.LETTERS.find(x => x.tier === +t); modal(`<div class="letter"><h2>${esc(l.t)}</h2>${l.b.map(x => `<p>${T(x)}</p>`).join('')}</div>`, 'letterv'); A.Hana.set('love'); },
    gift: id => { const g = A.GIFTS.find(x => x.id === id); if (A.buy('gift', id)) { sfx('card'); say([g.line].concat(flush())); render(); } },
    buyfreeze: () => { if (A.buy('freeze')) { say('wink|Protezione comprata. Se un giorno salti, la serie resta salva.'); render(); hud(); } },
    outfit: id => { S().outfit = id; A.save(); A.Hana.draw(); say(A.pick(['happy|Ti piace? Mi sento già più motivata!', 'love|Questo vestito è il mio preferito. Grazie!'])); render(); },
    bg: id => {
      const sc = A.SCENES.find(x => x.id === id);
      if (A.sceneOpen(sc)) S().bg = id; else if (!A.buy('bg', id)) return;
      A.save(); A.drawScene($('#scene')); render(); hud();
    },
    export: (a, b) => {
      const txt = JSON.stringify(S());
      $('#ioBox').value = txt;
      const ok = () => { b.textContent = 'Copiato'; setTimeout(() => { b.textContent = 'Copia il backup'; }, 1600); };
      try { navigator.clipboard.writeText(txt).then(ok, () => { $('#ioBox').select(); b.textContent = 'Selezionato: copia con Ctrl+C'; }); } catch (e) { $('#ioBox').select(); }
    },
    import: () => importText($('#ioBox').value),
    reset: (a, b) => {
      if (b.dataset.sure) { try { localStorage.removeItem(A.KEY); } catch (e) { } A.S = A.fresh(); A.save(); location.hash = 'oggi'; A.Hana.draw(); A.drawScene($('#scene')); render(); greet(); return; }
      b.dataset.sure = '1'; b.textContent = 'Sicur' + (S().gender === 'f' ? 'a' : S().gender === 'm' ? 'o' : 'o/a') + '? Tocca di nuovo per cancellare tutto';
    }
  };
  const importText = txt => {
    try {
      const o = JSON.parse(txt);
      if (!o || typeof o !== 'object' || o.v !== 1) throw new Error('formato');
      localStorage.setItem(A.KEY, JSON.stringify(o));
      A.S = A.load(); A.Hana.draw(); A.drawScene($('#scene')); render();
      say('happy|Backup importato! Bentornat[o|a], {name}.');
    } catch (e) { say('worried|Questo testo non sembra un backup di ASD Quest.'); }
  };

  /* ---------- moduli ---------- */
  const FORMS = {
    onboard: f => {
      S().name = f.name.value.trim().slice(0, 30); S().gender = f.gender.value; S().onboarded = true; S().seen.p0 = A.today();
      A.save(); close(); render();
      const p = A.phaseOf(A.today());
      say(A.LINES.after_intro.concat(A.LINES.chapter[p.id] || []), { choices: [{ label: 'Solo 5 minuti', fn: () => startSession(5, 'five') }, { label: `Focus · ${S().settings.focus} min`, fn: () => startSession(S().settings.focus) }] });
      S().seen[p.id] = A.today(); A.save();
    },
    settings: f => {
      const s = S();
      s.name = f.name.value.trim().slice(0, 30) || s.name;
      s.gender = f.gender.value || s.gender;
      s.settings.focus = Math.max(5, Math.min(240, +f.focus.value || 25));
      s.settings.quiet = f.quiet.checked;
      s.settings.brk = Math.max(1, Math.min(30, +f.brk.value || 5));
      s.settings.exam = f.exam.value || '';
      s.settings.bundle = f.bundle.value.trim();
      s.settings.sound = f.sound.checked;
      s.settings.intensity = f.intensity.value === 'intensa' ? 'intensa' : 'dolce';
      A.save(); render(); say('happy|Salvato!');
    },
    addtopic: f => {
      const n = f.n.value.trim(); if (!n) return;
      S().custom.push({ id: 'c_' + Date.now().toString(36), g: f.g.value, n });
      A.save(); render(); say('normal|Aggiunto. Ora anche questo conta per il boss del gruppo.');
    },
    reframe: f => {
      const th = f.th.value.trim(), alt = f.alt.value.trim();
      if (!th || !alt) { say('normal|Scrivi almeno il pensiero automatico e quello più equilibrato.'); return; }
      S().thoughts.unshift({ d: A.today(), sit: f.sit.value.trim(), th, ev: f.ev.value.trim(), alt });
      A.emit('reframe'); A.reward({ bond: 2, why: 'Riformulazione' }); A.save();
      say(['proud|Ottimo lavoro. Il pensiero nuovo non deve essere positivo a tutti i costi: basta che sia più vero.'].concat(flush()));
      tools.reframe();
    },
    qa: f => { const q = A.QUESTIONS.find(x => x.id === f.dataset.q), v = f.a.value.trim(); if (!q || !v) return; close(); answered(q, v); },
    task: f => { S().steps.task = f.task.value.trim(); A.save(); tools.passi(); },
    step: f => { const t = f.t.value.trim(); if (!t) return; S().steps.list.push({ t, done: false }); A.save(); tools.passi(); },
    plan: f => {
      S().plans.unshift({ if: f.if.value.trim(), then: f.then.value.trim(), d: A.today() });
      S().plans = S().plans.slice(0, 20);
      A.emit('plan'); A.save();
      say(['happy|Piano salvato! Lo trovi anche nella pagina Oggi.'].concat(flush()));
      tools.piano();
    },
    woop: f => {
      const w = { w: f.w.value.trim(), o: f.o.value.trim(), ob: f.ob.value.trim(), pl: f.pl.value.trim(), d: A.today() };
      S().woops.unshift(w);
      S().plans.unshift({ if: w.ob, then: w.pl, d: A.today() });
      A.emit('plan'); A.checkAch(); A.save();
      say(['proud|WOOP completato. Hai guardato l’ostacolo in faccia e hai già la risposta pronta.'].concat(flush()));
      tools.piano();
    },
    win: f => {
      S().wins.unshift({ d: A.today(), t: f.t.value.trim() });
      A.emit('win'); A.reward({ bond: 1, why: 'Vittoria salvata' }); A.save();
      say(['happy|Dentro il barattolo! Rileggilo quando hai dubbi.'].concat(flush()));
      tools.vittorie();
    }
  };

  /* ---------- avvio ---------- */
  const boot = () => {
    A.drawScene($('#scene'));
    A.Hana.mount($('#hana'));
    A.Dlg.init($('#dlg'), $('#dlgText'), $('#choices'));
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b || b.disabled) return;
      if (b.tagName === 'INPUT' && b.type === 'checkbox') { ACT[b.dataset.act](b.dataset.arg, b); return; }
      e.preventDefault();
      const f = ACT[b.dataset.act];
      if (f) f(b.dataset.arg, b);
    });
    document.addEventListener('submit', e => {
      const f = e.target.closest('[data-form]'); if (!f) return;
      e.preventDefault();
      FORMS[f.dataset.form] && FORMS[f.dataset.form](f);
    });
    document.addEventListener('change', e => {
      if (e.target.id === 'importFile' && e.target.files[0]) {
        const r = new FileReader(); r.onload = () => importText(r.result); r.readAsText(e.target.files[0]);
      }
    });
    $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) close(); });
    $('#hana').addEventListener('click', () => {
      if (A.Rel.active) return;
      if (!S().session) { const l = A.Rel.poke(); if (l) say(l); }
      else if (S().session.mode !== 'exam') say('focus|Shh, siamo in sessione! Ne parliamo in pausa.');
    });
    /* un'altra scheda ha salvato: ricarica lo stato invece di sovrascriverlo */
    window.addEventListener('storage', e => {
      if (e.key !== A.KEY) return;
      A.S = A.load();
      if (S().session && !tickT) runTimer(); else if (!S().session && tickT) stopTimerUI();
      A.Hana.draw(); A.drawScene($('#scene')); render();
    });
    /* sfumatura ai lati delle schede quando ce ne sono altre fuori vista */
    const tabsEl = $('#tabs');
    const fade = () => { tabsEl.classList.toggle('fl', tabsEl.scrollLeft > 4); tabsEl.classList.toggle('fr', tabsEl.scrollLeft + tabsEl.clientWidth < tabsEl.scrollWidth - 4); };
    tabsEl.addEventListener('scroll', fade, { passive: true }); window.addEventListener('resize', fade); fade();
    window.addEventListener('hashchange', () => {
      render();
      const tabs = $('#tabs'), top = tabs.getBoundingClientRect().top + window.scrollY - $('.hud').offsetHeight;
      if (window.scrollY > top) window.scrollTo(0, top);
    });
    const setH = () => document.documentElement.style.setProperty('--hudH', $('.hud').offsetHeight + 'px');
    setH(); window.addEventListener('resize', setH);
    $('#hana').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#hana').click(); } });
    setInterval(() => { if (!S().session) hud(); }, 60000);
    render();
    if (S().session) runTimer(); // se il tempo è già scaduto, il primo tick chiude la sessione
    greet();
    flush();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  A.ui = { render, startSession, flush, toast };
})();
