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
  /* se una finestra è aperta (o si apre subito dopo), l'avviso va dentro la finestra, così non la copre */
  const toast = (html, cls) => setTimeout(() => {
    const t = document.createElement('div');
    t.className = 'toast ' + (cls || ''); t.innerHTML = html;
    const box = $('#modalBox');
    if (!$('#modal').hidden && box) {
      let host = box.querySelector('.mtoasts');
      if (!host) { host = document.createElement('div'); host.className = 'mtoasts'; box.insertBefore(host, box.children[2] || null); }
      while (host.children.length >= 3) host.firstChild.remove();
      host.appendChild(t);
      return;
    }
    const tb = $('#toasts');
    while (tb.children.length >= 3) tb.firstChild.remove();
    tb.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2800);
    setTimeout(() => t.remove(), 3300);
  }, 0);
  const flush = (speak) => {
    const lines = [], gain = { xp: 0, p: 0, bond: 0, why: [] };
    A.events.splice(0).forEach(e => {
      if (e.type === 'toast') {
        gain.xp += e.xp || 0; gain.p += e.p || 0; gain.bond += e.bond || 0;
        if (e.why && !gain.why.includes(e.why)) gain.why.push(e.why);
      } else if (e.type === 'level') {
        sfx('level'); burst();
        A.Dlg.vars.level = e.level; A.Dlg.vars.title = e.title;
        lines.push(A.pick(A.LINES.levelup));
      } else if (e.type === 'ach') {
        toast(`<b>★ Traguardo raggiunto!</b><span>${esc(e.a ? e.a.n : '')} · Riscatta in Hana → Traguardi</span>`, 'gold');
      } else if (e.type === 'allquests') {
        lines.push(A.pick(A.LINES.quests_done));
      } else if (e.type === 'bond') {
        toast(`<b>Nuova tappa: ${esc(A.BOND[e.tier].n)}</b><span>Nuova lettera e nuovo vestito nella pagina Hana</span>`, 'pink');
        lines.push('love|Il nostro legame è cresciuto. Ti ho lasciato una nuova busta nella posta, nella pagina Hana.');
      } else if (e.type === 'letter') {
        const lbl = e.letter.fmt === 'note' ? 'Nuovo bigliettino da Hana' : e.letter.fmt === 'card' ? 'Nuova cartolina da Hana' : 'Nuova lettera da Hana';
        toast(`<b>✉ ${lbl}</b><span>«${esc(A.T(e.letter.t))}»</span>`, 'pink');
      } else if (e.type === 'freeze') {
        lines.push(A.pick(A.LINES.freeze));
      }
    });
    /* le ricompense arrivate insieme diventano un solo avviso */
    const parts = [];
    if (gain.xp) parts.push(`+${gain.xp} XP`);
    if (gain.p) parts.push(`+${gain.p} petali`);
    if (gain.bond) parts.push(`+${gain.bond} affinità`);
    if (parts.length) {
      const why = gain.why.length > 2 ? `${gain.why.slice(0, 2).join(' · ')} e altre ${gain.why.length - 2}` : gain.why.join(' · ');
      toast(`<b>${parts.join(' · ')}</b><span>${esc(why)}</span>`);
    }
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
    const unread = (A.Letters ? A.Letters.unreadCount() : 0) + (A.achUnclaimedCount ? A.achUnclaimedCount() : 0);
    const mb = $('#mailBadge');
    if (mb) { mb.textContent = unread > 9 ? '9+' : String(unread); mb.hidden = unread === 0; }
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
      s.mid = elapsedMin; A.save(); say(A.Rel.midLine());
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
    const res = A.finishSession(min, { early: s.early, topic: s.topic, mode: s.mode });
    const extra = flush();
    if (s.mode === 'five') {
      say(A.LINES.five_end.concat(extra), { choices: [{ label: 'Continuo per 20 minuti', fn: () => startSession(20) }, { label: 'Mi fermo qui', fn: () => say('calm|Va benissimo. 5 minuti sono 5 minuti in più di zero.') }] });
      render(); return;
    }
    A.Dlg.vars.min = min;
    const lines = [A.Rel.sessionEndLine(min, s.mode)];
    if (res.hitTarget) lines.push(A.pick(A.LINES.target));
    if (res.overCap) lines.push(A.pick(A.LINES.over));
    const late = A.Rel.afterSession(min, s.mode);
    say(lines.concat(extra, late), storyChoices());
    rewardModal(res);
  };
  const tiles = list => `<div class="tiles">${list.map(([v, l, c]) => `<div class="tile ${c || ''}"><b>${v}</b><span>${l}</span></div>`).join('')}</div>`;
  const rewardModal = res => {
    modal(`
      <h2>Sessione completata</h2>
      ${tiles([[res.min, 'minuti', 'teal'], ['+' + res.xp, 'XP'], ['+' + res.p, 'petali', 'pink'], ['+' + res.bond, 'affinità', 'gold']])}
      ${res.overCap ? '<p class="note">Oltre il 150% dell’obiettivo l’XP si dimezza: riposare fa parte del piano.</p>' : ''}
      ${res.surprise ? `<p class="note pink">Sorpresa: ${esc(res.surprise)}${res.surpriseNote ? ` <button class="link" data-act="letter" data-arg="${res.surpriseNote.id}">Leggilo ora</button>` : ''}</p>` : ''}
      ${res.cards.length ? `<p class="hint">Tocca la carta per girarla.</p><div class="flips">${flipCards(res.cards)}</div>` : '<p class="hint">Le sessioni da 20 minuti in su fanno trovare una carta.</p>'}
      <button class="btn big wide" data-act="close">Continua</button>
      <div class="row" style="justify-content:center;gap:24px"><button class="link" data-act="startbreak">Pausa da ${S().settings.brk} min</button><button class="link" data-act="start" data-arg="${S().settings.focus}">Un’altra sessione</button></div>`, 'reward');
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
  const bar = (v, max, cls) => `<div class="bar">${meter(v, max, cls)}<b>${v}/${max}</b></div>`;
  const ringSVG = (v, max) => `<svg viewBox="0 0 120 120" aria-hidden="true"><circle class="trk" cx="60" cy="60" r="50"/><circle class="arc" cx="60" cy="60" r="50" pathLength="100" style="stroke-dashoffset:${(100 - Math.min(100, max ? v / max * 100 : 0)).toFixed(1)}"/></svg>`;
  const vhead = (t, p) => `<header class="vhead"><h2>${t}</h2>${p ? `<p>${p}</p>` : ''}</header>`;
  const icon = id => `<svg class="ic line" aria-hidden="true"><use href="#${id}"/></svg>`;
  /* settimana corrente: un giorno è «fatto» se hai studiato almeno un po' (come la serie) */
  const weekStrip = () => {
    const k = A.today(), dow = (A.parseD(k).getDay() + 6) % 7, mon = A.addDays(k, -dow);
    const petal = '<svg class="pt" aria-hidden="true"><use href="#petal"/></svg>';
    return `<div class="week" role="group" aria-label="Questa settimana: tocca un giorno per i dettagli">${['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((l, i) => {
      const x = A.addDays(mon, i), d = S().days[x], tg = A.target(x).min;
      let st = x > k ? 'fut' : d && d.rest ? 'rest' : d && d.min >= tg ? 'done' : d && d.min > 0 ? 'part' : x < k ? 'miss' : '';
      if (x === k) st += ' today';
      const name = A.fmtD(x, { weekday: 'long', day: 'numeric', month: 'short' });
      return `<button type="button" class="wd ${st}" data-act="wday" data-arg="${x}" aria-label="${name}${d && d.min ? ` · ${d.min} minuti` : ''}"><i>${/done|part/.test(st) ? petal : ''}</i>${l}</button>`;
    }).join('')}</div>`;
  };
  let setupOpen = false, simOpen = false;

  const vOggi = () => {
    const s = S(), k = A.today(), p = A.phaseOf(k), t = A.target(k), d = A.day(k), qs = A.questsFor(k);
    const sv = A.streakView(), due = A.dueCards().length, ses = s.session;
    const topics = A.GROUPS.map(g => `<optgroup label="${esc(g.n)}">${A.allTopics().filter(x => x.g === g.id).map(x => `<option>${esc(x.n)}</option>`).join('')}</optgroup>`).join('');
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
    const pEnd = p.id === 'p6' ? A.addDays(p.from, 6) : p.to, dayN = Math.max(1, A.diffDays(p.from, k) + 1), dayTot = A.diffDays(p.from, pEnd) + 1;
    const face = e => `<span class="hface" aria-hidden="true"><img src="assets/hana/face-${e}.webp" alt=""></span>`;
    const sims = `<div class="chips" role="group" aria-label="Simulazione Moodle">${[[120, '2 h'], [150, '2 h 30'], [180, '3 h']].map(([m, l]) => `<button class="chip" data-act="exam" data-arg="${m}">${l}</button>`).join('')}</div>`;
    const durs = `<div class="chips durs" role="group" aria-label="Durata del focus">${[15, 25, 45, 50].map(m => `<button class="chip ${m === f ? 'on' : ''}" data-act="dur" data-arg="${m}" aria-pressed="${m === f}">${m}</button>`).join('')}</div>`;
    const topicSel = `<select id="topicSel" aria-label="Su cosa lavori?"><option value="">Argomento: nessuno in particolare</option>${topics}</select>`;
    const links = `<div class="hero-links"><button class="link" data-act="five">Solo 5 minuti</button>${hot ? '' : `<button class="link" data-act="simtoggle" aria-expanded="${simOpen}">Simulazione Moodle ${simOpen ? '▾' : '▸'}</button>`}</div>${!hot && simOpen ? sims : ''}`;
    const bundle = s.settings.bundle ? `<p class="note pink">Premio abbinato: ${esc(s.settings.bundle)}</p>` : '';
    let hero;
    if (d.rest && !met) {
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
        <div class="hero-opts">${durs}${topicSel}</div>
        <button class="btn big wide" data-act="start" data-arg="${f}">Inizia focus · ${f} min</button>
        ${links}${bundle}
      </article>`;
    }
    const owned = Object.keys(s.cards).length, mood = d.mood && A.LINES.mood[d.mood];
    return `<section class="bento">
      <header class="greet"><h2>${greet}${s.name ? `, ${esc(s.name)}` : ''}</h2><p>${A.fmtD(k, { weekday: 'long', day: 'numeric', month: 'long' })} · ${esc(p.ch)}, giorno ${dayN} di ${dayTot}${hot ? ' · <b class="pink-txt">giorno di prova</b>' : ''}</p></header>
      ${hero}
      ${quests}
      <article class="card btile streak-t"><div class="ch"><h3>Serie</h3><span class="val">${sv.count} ${sv.count === 1 ? 'giorno' : 'giorni'}</span></div>
        ${weekStrip()}
        <p class="small">Record <b>${s.streak.best}</b> · protezioni <b>${s.streak.freezes}</b>. Basta una sessione, anche da 5 minuti, per tenerla viva.</p>
        ${d.rest ? '' : A.canRest() ? '<button class="btn ghost sm" data-act="rest">Oggi mi riposo · 1 volta a settimana</button>' : ''}
      </article>
      <article class="card btile small-t"><div class="ch"><h3>Ripasso</h3><span class="big-n">${due}</span></div>
        <p class="small">${due ? (due === 1 ? 'carta da ripassare oggi.' : 'carte da ripassare oggi.') : owned ? 'Nessuna carta in scadenza oggi.' : 'Le carte arrivano con le sessioni da 20 minuti in su.'}</p>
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

  let pathSub = 'piano';
  const vPercorso = sub => {
    pathSub = sub || pathSub;
    const seg = `<nav class="seg" aria-label="Percorso"><a href="#mappa" aria-current="${pathSub === 'piano' ? 'page' : 'false'}">Piano</a><a href="#argomenti" aria-current="${pathSub === 'argomenti' ? 'page' : 'false'}">Argomenti</a></nav>`;
    return `<section>${seg}${pathSub === 'argomenti' ? vArgomenti() : vPiano()}</section>`;
  };
  /* ---------- Percorso: date ben visibili (timeline A) ---------- */
  const WD1 = ['D', 'L', 'M', 'M', 'G', 'V', 'S'];
  const LV_SHORT = ['', 'Appunti', 'Esercizi', 'Orale'];
  const HOLI = { '12-25': 'Natale', '01-01': 'Capodanno' };
  const dayN = k => A.parseD(k).getDate();
  const wdS = k => A.fmtD(k, { weekday: 'short' }).replace('.', '');
  const mon3 = k => A.fmtD(k, { month: 'short' }).replace('.', '');
  const monL = k => A.fmtD(k, { month: 'long' });
  const dShort = k => `${wdS(k)} ${dayN(k)} ${mon3(k)}`;
  const dLong = k => A.fmtD(k, { weekday: 'long', day: 'numeric', month: 'long' });
  const phEnd = p => p.id === 'p6' ? A.addDays(p.from, 6) : p.to;
  const inDays = n => n === 0 ? 'oggi' : n === 1 ? 'domani' : `tra ${n} giorni`;
  const activeGoal = () => { const t = A.today(); return A.PHASES.find(p => p.star && t <= p.to) || null; };

  const pathHero = () => {
    const t = A.today(), p = A.phaseOf(t), tg = A.target(t), left = A.diffDays(t, A.PLAN_END);
    const chs = A.PHASES.filter(x => x.id !== 'p0' && x.id !== 'p6');
    const start = chs[0].from, total = A.diffDays(start, A.PLAN_END) + 1;
    const nDay = Math.max(0, Math.min(total, A.diffDays(start, t) + 1));
    let line;
    if (p.id === 'p0') line = `Prologo · il Capitolo 1 inizia <b>${inDays(A.diffDays(t, start))}</b>`;
    else if (p.id === 'p6') line = 'Epilogo · il lavoro grosso è fatto';
    else line = `${esc(p.ch)} · <b>giorno ${A.diffDays(p.from, t) + 1} di ${A.diffDays(p.from, p.to) + 1}</b> · ${tg.kind === 'std' ? 'obiettivo' : tg.kind === 'prova' ? 'prova a tempo ·' : 'correzione ·'} ${tg.min} min`;
    const cd = left > 0 ? `<div class="countdown"><b>${left}</b><span><strong>${left === 1 ? 'giorno' : 'giorni'} all’esame</strong>${dLong(A.PLAN_END)}</span></div>`
      : left === 0 ? '<div class="countdown"><b>!</b><span><strong>Oggi è l’esame</strong>in bocca al lupo</span></div>' : '';
    const pos = Math.max(0, Math.min(total, A.diffDays(start, t) + 0.5));
    const segs = chs.map(x => {
      const L = A.diffDays(x.from, x.to) + 1, f = Math.max(0, Math.min(L, A.diffDays(x.from, t) + 0.5)) / L;
      return `<span class="ph-${x.id}" style="flex:${L}"><i style="width:${(f * 100).toFixed(1)}%"></i></span>`;
    }).join('');
    return `<section class="path-hero">
      <div class="ph-top"><div><span class="oggi">Oggi</span><h2>${cap(dLong(t))}</h2><p>${line}</p></div>${cd}</div>
      <div class="tbar" role="img" aria-label="Giorno ${nDay} di ${total} del piano">${segs}<b class="tnow" style="left:${(pos / total * 100).toFixed(2)}%"></b></div>
      <div class="tlab"><span>${dShort(start)} · inizio</span><span>${nDay} di ${total} giorni</span><span>${dShort(A.PLAN_END)} · esame</span></div>
    </section>`;
  };

  const dayStrip = (st, t) => `<div class="dstrip" style="--n:${st.days.length}">${st.days.map(x => {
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
    const list = A.PHASES.filter(p => p.id !== 'p6' || t > A.PLAN_END);
    const items = list.map(p => {
      const st = A.phaseStats(p), end = phEnd(p), cur = t >= p.from && t <= end, past = st.over;
      const skipped = p.id === 'p0' && st.total === 0;
      const canClaim = past && !s.claimed[p.id] && p.id !== 'p0';
      const claim = canClaim ? `<button class="btn gold" data-act="claim" data-arg="${p.id}">Riscatta la ricompensa del capitolo</button>` : s.claimed[p.id] ? '<p class="note">Ricompensa riscattata.</p>' : '';
      const num = p.id === 'p0' ? 'P' : p.id === 'p6' ? 'E' : p.ch.replace(/\D/g, '');
      const chip = cur ? `In corso · giorno ${A.diffDays(p.from, t) + 1} di ${A.diffDays(p.from, end) + 1}` : skipped ? 'Saltato' : past ? 'Concluso' : cap(inDays(A.diffDays(t, p.from)));
      const score = skipped ? '<b>—</b><span>saltato</span>' : past || cur ? `<b>${st.met}/${st.total}</b><span>giorni a obiettivo</span>` : `<b>${st.total}</b><span>giorni</span>`;
      const goal = p.star && !past ? `<div class="tl-goal"><span>Argomenti tutti a <b>«${LV_SHORT[p.star]}»</b> entro <b class="due">${dShort(p.to)}</b> · ${all.filter(x => (s.topics[x.id] || 0) >= p.star).length} di ${all.length}</span><a href="#argomenti">Vai agli argomenti →</a></div>` : '';
      const fase = p.alt ? `${p.fase} · prova a tempo e correzione a giorni alterni` : `${p.fase} · ${p.hours} al giorno`;
      return `<li class="tl-item ph-${p.id}${cur ? ' cur' : ''}${past ? ' past' : ''}">${dateCol(p.from, end, cur)}
        <div class="tl-rail" aria-hidden="true"><span class="tl-node">${past ? '✓' : num}</span></div>
        <details class="tl-card"${cur || canClaim ? ' open' : ''}><summary><div class="tl-head"><span class="pchip">${chip}</span><h3>${esc(p.title)}</h3><p>${esc(p.ch)} · ${esc(fase)}</p></div><div class="score">${score}</div></summary>
          <div class="body">${skipped ? `<p class="note">${T('Hai iniziato il gioco dopo il Prologo: sei partit[o|a] dal Capitolo 1.')}</p>` : ''}${st.total ? dayStrip(st, t) : ''}${goal}${claim}</div>
        </details></li>`;
    });
    if (t <= A.PLAN_END) {
      const left = A.diffDays(t, A.PLAN_END);
      items.push(`<li class="tl-item exam">${dateCol(A.PLAN_END, A.PLAN_END, true)}<div class="tl-rail" aria-hidden="true"><span class="tl-node">★</span></div>
        <div class="tl-card"><div class="tl-head"><h3>Esame di Algoritmi e Strutture Dati</h3><p>Scritto Moodle e orale · ${left ? inDays(left) : 'è oggi!'}</p></div></div></li>`);
    } else {
      items.splice(items.length - 1, 0, `<li class="tl-item exam past">${dateCol(A.PLAN_END, A.PLAN_END)}<div class="tl-rail" aria-hidden="true"><span class="tl-node">✓</span></div><div class="tl-card"><div class="tl-head"><h3>Esame</h3><p>Fatto. Comunque sia andata, ce l’hai messa tutta.</p></div></div></li>`);
    }
    return `${pathHero()}
    <div class="legend"><span><i class="dr lg done"></i>obiettivo raggiunto</span><span><i class="dr lg part" style="--p:50"></i>un po’ di studio</span><span><i class="dr lg rest"></i>riposo</span><span><i class="dr lg today"></i>oggi</span><span><i class="lg-k">prova</i>giorno di prova Moodle</span></div>
    <ol class="tl">${items.join('')}</ol>`;
  };

  let topicFilter = null;
  const vArgomenti = () => {
    const s = S(), t = A.today(), g0 = activeGoal(), all = A.allTopics(), lvOf = x => s.topics[x.id] || 0;
    const f = topicFilter === 'todo' && !g0 ? 'all' : topicFilter || (g0 ? 'todo' : 'all');
    let banner;
    if (g0) {
      const got = all.filter(x => lvOf(x) >= g0.star).length, miss = all.length - got, dl = A.diffDays(t, g0.to) + 1;
      banner = `<section class="goal-hero ph-${g0.id}"><div class="gh-top"><div><span class="pchip">Obiettivo del ${esc(g0.ch)}</span><h2>Tutti gli argomenti a «${LV_SHORT[g0.star]}»</h2>
        <p>${miss ? `Ne ${miss === 1 ? 'manca' : 'mancano'} ${miss} · circa ${Math.ceil(miss / dl)} al giorno` : 'Obiettivo raggiunto: ottimo lavoro!'}</p></div>
        <div class="due-box"><small>entro</small><b>${wdS(g0.to)} ${dayN(g0.to)}</b><small>${mon3(g0.to)} · ${dl === 1 ? 'ultimo giorno' : `${dl} giorni`}</small></div></div>
        <div class="gh-bar">${meter(got, all.length, 'pinkbar thick')}<b>${got} / ${all.length}</b></div></section>`;
    } else banner = vhead('Argomenti e boss', 'Porta un gruppo a «Orale» su tutti gli argomenti per sconfiggere il suo boss.');
    const lvls = `<div class="lvls">${[1, 2, 3].map(n => { const p = A.PHASES.find(x => x.star === n); return `<div class="lvl l${n}${g0 && g0.star === n ? ' on' : ''}"><div><span class="lnum">${n}</span><b>${LV_SHORT[n]}</b></div><small><span class="lch">${esc(p.ch)} · </span>entro <b>${dShort(p.to)}</b></small></div>`; }).join('')}</div>`;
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
    const row = x => { const l = lvOf(x); return `<li><span class="tn">${esc(x.n)}<small>${A.STAR_LABELS[l]}</small></span><span class="lsegs" role="group" aria-label="Livello di ${esc(x.n)}">${[1, 2, 3].map(n => `<button class="ls l${n}${n <= l ? ' on' : ''}${g0 && n === g0.star && l < n ? ' next' : ''}" data-act="star" data-arg="${x.id}:${n}" aria-pressed="${n <= l}" title="${A.STAR_LABELS[n]}">${LV_SHORT[n]}</button>`).join('')}</span></li>`; };
    const groups = A.GROUPS.map(g => {
      const hp = A.bossHP(g.id), dead = !!s.claimed['boss_' + g.id], vis = all.filter(x => x.g === g.id && show(x));
      return `<article class="card boss g-${g.id}${dead ? ' dead' : ''}"><div class="boss-h"><span class="gbadge" aria-hidden="true">${esc(g.n.charAt(0))}</span><div class="boss-t">
        <div class="li-top"><h3>${esc(g.n)}</h3><span class="bname">${esc(g.boss)}</span></div>
        <div class="hprow">${meter(hp.left, hp.max, 'hpbar')}<span class="hp">${dead ? 'Sconfitto' : `PV ${hp.left}/${hp.max}`}</span></div></div></div>
        ${vis.length ? `<ul class="topics">${vis.map(row).join('')}</ul>` : `<p class="small">${f === 'todo' ? 'Niente da fare qui per questo traguardo.' : f === 'done' ? 'Ancora nessun argomento completato.' : 'Nessun argomento.'}</p>`}</article>`;
    }).join('');
    return `${banner}${lvls}${heat}${chips}<div class="bosses">${groups}</div>
      <h3 class="sub">Aggiungi un argomento del tuo corso</h3>
      <form class="row" data-form="addtopic"><input name="n" required maxlength="60" placeholder="Alberi AVL"><select name="g">${A.GROUPS.map(g => `<option value="${g.id}">${esc(g.n)}</option>`).join('')}</select><button class="btn">Aggiungi</button></form>`;
  };

  let cardFilter = 'all';
  const vCarte = () => {
    const s = S(), owned = Object.keys(s.cards).length, due = A.dueCards().length;
    const RO = { l: 0, e: 1, r: 2, c: 3 };
    /* prima le carte trovate (dalla più rara), poi i dorsi da trovare */
    const list = A.CARDS.filter(c => cardFilter === 'all' || (cardFilter === 'have') === !!s.cards[c.id])
      .sort((a, b) => (!!s.cards[b.id] - !!s.cards[a.id]) || (s.cards[a.id] ? RO[a.r] - RO[b.r] : 0));
    return `<section>${vhead('Carte', `${owned} di ${A.CARDS.length} concetti d’esame trovati. Arrivano con le sessioni da 20 minuti in su; ogni 10 pescate almeno una è epica.`)}
      <div class="rtiles">${['c', 'r', 'e', 'l'].map(r => { const tot = A.CARDS.filter(c => c.r === r).length, have = A.CARDS.filter(c => c.r === r && s.cards[c.id]).length; return `<div class="rtile r-${r}"><div class="li-top"><span>${rar(r)}</span><b>${have}/${tot}</b></div>${meter(have, tot)}</div>`; }).join('')}</div>
      <div class="row"><button class="btn" data-act="quiz">${due ? `Ripassa ${due} ${due === 1 ? 'carta' : 'carte'}` : 'Ripasso libero'}</button><button class="btn soft" data-act="extraroll" ${s.petals < 30 ? 'disabled' : ''}>Pesca extra · 30 petali</button><span class="small">Epica garantita entro ${10 - s.pity} pescate</span></div>
      <div class="chips" style="margin-top:16px" role="group" aria-label="Mostra">${[['all', 'Tutte'], ['have', 'Trovate'], ['miss', 'Da trovare']].map(([k, l]) => `<button class="chip ${cardFilter === k ? 'on' : ''}" data-act="cfilter" data-arg="${k}">${l}</button>`).join('')}</div>
      <div class="cards">${list.map(c => s.cards[c.id]
        ? `<button class="cardmini r-${c.r}" data-act="card" data-arg="${c.id}"><span class="rl">${rar(c.r)}</span><b>${esc(c.n)}</b><small>${esc(c.cx)}</small>${s.cards[c.id].n > 1 ? `<i>×${s.cards[c.id].n}</i>` : ''}<em class="box">Scatola ${s.cards[c.id].box}</em></button>`
        : `<div class="cardmini locked r-${c.r}" role="img" aria-label="Carta ${rar(c.r).toLowerCase()} non ancora trovata"><svg viewBox="0 0 60 60" aria-hidden="true"><use href="#petal"/></svg><span class="rl">${rar(c.r)}</span></div>`).join('') || '<p class="small">Nessuna carta qui.</p>'}</div></section>`;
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
  const applyTheme = () => {
    const root = document.documentElement, t = S().settings.theme;
    if (!root || !root.dataset) return;
    if (t === 'light' || t === 'dark') root.dataset.theme = t;
    else delete root.dataset.theme;
  };
  /* nelle lettere lunghe, un invito a scorrere finché il riquadro della risposta non è visibile */
  const replyHint = () => {
    const box = $('#modalBox'), hint = box && box.querySelector('.scroll-hint'), rb = box && box.querySelector('.reply-box');
    if (!hint || !rb || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([en]) => { hint.hidden = en.isIntersecting; }, { root: box, threshold: 0.35 });
    io.observe(rb);
    cleanup = () => io.disconnect();
  };
  const moodGo = k => { const m = A.LINES.mood[k]; moodReply = null; if (m.tool === 'focus') startSession(25); else if (m.tool === 'five') startSession(5, 'five'); else tools[m.tool](); };
  const vRifugio = () => {
    const d = A.day();
    return `<section>${vhead('Il Rifugio', 'Quando studiare fa paura, il problema di solito non è la pigrizia: è un’emozione da gestire. Qui ci sono strumenti brevi, scelti tra quelli con più prove scientifiche.')}
      <div class="stack">
      <article class="card"><h3>Come ti senti adesso?</h3>
        <div class="moods">${Object.entries(A.LINES.mood).map(([k, m]) => `<button class="mood-b ${d.mood === k ? 'on' : ''}" data-act="mood" data-arg="${k}"><i class="dot m-${k}"></i>${esc(m.l)}</button>`).join('')}</div>
        ${moodReply && A.LINES.mood[moodReply] ? `<div class="mood-reply"><p><b>Strumento consigliato per «${esc(A.LINES.mood[moodReply].l)}»</b><span class="small">Hana te lo spiega nel fumetto.</span></p>
          <div class="row"><button class="btn" data-act="moodgo" data-arg="${moodReply}">${esc(A.LINES.mood[moodReply].btn)}</button><button class="btn ghost" data-act="moodlater">Più tardi</button></div></div>` : ''}</article>
      <div><h3 class="sub" style="margin-top:8px">Strumenti</h3>
      <div class="tools">${TOOLS.map(t => `<button class="tool" data-act="tool" data-arg="${t.id}"><b>${esc(t.n)}</b><span>${T(t.d)}</span><small>${esc(t.src)}</small></button>`).join('')}</div></div>
      </div>
      <aside class="help"><b>Se l’ansia è forte o non passa</b>, parlane con qualcuno. Molte università hanno un servizio di counseling psicologico gratuito per gli studenti. Telefono Amico Italia: <span class="nw">02 2327 2327</span>. In emergenza: <span class="nw">112</span>. Hana è una compagna di studio, non sostituisce un professionista.</aside>
    </section>`;
  };

  let mailFilter = 'all';
  const fmtLabel = f => f === 'note' ? 'Bigliettino' : f === 'card' ? 'Cartolina' : 'Busta';
  const letterText = p => esc(p).replace(/~~([\s\S]+?)~~/g, '<s>$1</s>').replace(/\n/g, '<br>');
  const openLetter = id => {
    const l = A.LETTER_BY && A.LETTER_BY[id];
    if (!l || !A.Letters.isUnlocked(id)) return;
    if (A.Letters.isSealed(l)) {
      A.Letters.markSealedSeen(id);
      const unlockDay = A.fmtD(l.sealedUntil(A.Letters.ctx()));
      modal(`<div class="letter-sheet fmt-letter sealed-sheet">
        <div class="lhead"><span class="pill">Busta sigillata</span><span class="small">Apri il ${esc(unlockDay)}</span></div>
        <div class="seal-big" aria-hidden="true"><svg viewBox="0 0 60 60"><use href="#petal"/></svg></div>
        <h2>${T(l.t)}</h2>
        <p class="small">Hana ha chiuso questa busta con un sigillo di cera: è pensata per essere letta la mattina dell’esame (${esc(unlockDay)}).</p>
        <p class="note pink">«Non sbirciare prima della mattina dell’esame, eh! Ti porterà fortuna.»</p>
        <div class="row" style="justify-content:center"><button class="btn" data-act="close">Aspetto la mattina dell’esame</button><button class="btn ghost sm" data-act="unseal" data-arg="${l.id}">Il mio esame è oggi, aprila</button></div>
      </div>`, 'letterv');
      A.Hana.set('wink');
      hud();
      return;
    }
    const first = A.Letters.markRead(id);
    const d = A.Letters.renderData(l);
    const fav = A.Letters.isFav(id);
    const rep = A.Letters.replyOf(id);
    const recDate = S().letters.unlocked[id];
    const banner = l.fmt === 'card' && l.scene && A.SCENE_SVG && A.SCENE_SVG[l.scene]
      ? `<div class="postcard-art"><svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${A.SCENE_SVG[l.scene]()}</svg><span class="postmark">HANA ♥ ASD</span></div>`
      : '';
    const replyHtml = d.replies.length
      ? rep
        ? `<div class="reply-saved"><span class="kicker">La tua risposta · ${A.fmtD(rep.d)}</span><p>«${esc(rep.text)}»</p></div>`
        : `<div class="reply-box"><h4>Rispondi a Hana <small>+4 affinità</small></h4><div class="reply-opts">${d.replies.map(r => `<button class="btn soft wide" data-act="lreply" data-arg="${l.id}:${r.id}">${esc(r.l)}</button>`).join('')}</div></div>`
      : '';
    modal(`<article class="letter-sheet fmt-${l.fmt} ${first ? 'fresh-open' : ''}">
      ${banner}
      <div class="lhead">
        <div><span class="pill">${fmtLabel(l.fmt)}</span>${d.meta ? `<span class="small lmeta">${esc(d.meta)}</span>` : ''}</div>
        <button class="fav-btn ${fav ? 'on' : ''}" data-act="lfav" data-arg="${l.id}" aria-label="${fav ? 'Togli dalle preferite' : 'Salva tra le preferite'}" title="${fav ? 'Togli dalle preferite' : 'Preferita'}">${icon('i-star')}</button>
      </div>
      <h2>${esc(d.title)}</h2>
      <div class="lbody">${d.body.map(p => `<p>${letterText(p)}</p>`).join('')}</div>
      <footer class="lfoot"><span class="lsign">${esc(d.sign)}</span>${recDate ? `<small>Ricevuta il ${A.fmtD(recDate)}</small>` : ''}</footer>
    </article>${replyHtml}${d.replies.length && !rep ? '<button class="scroll-hint" data-act="toreply" hidden>Scorri per rispondere ↓</button>' : ''}`, 'letterv');
    replyHint();
    A.Hana.set(id === 'sp_midnight' || id === 'sp_note' || (S().settings.spicy && (id === 't4' || id === 'p6')) ? 'heated' : id === 't3' || id === 't4' || id === 'p6' ? 'shy' : id === 'e_panic' || id === 'h_exam' ? 'calm' : 'love');
    hud();
  };

  const vMailCard = () => {
    const L = A.Letters, st = S().letters;
    const all = L.visiblePool ? L.visiblePool() : A.LETTERS;
    const unlocked = all.filter(l => L.isUnlocked(l.id));
    const unread = L.unreadCount();
    const sealedN = unlocked.filter(l => !L.isRead(l.id) && L.isSealed(l) && st.sealedSeen[l.id]).length;
    const secretsTotal = all.filter(l => l.secret).length;
    const secretsFound = all.filter(l => l.secret && L.isUnlocked(l.id)).length;
    const lockedMain = all.filter(l => !l.secret && !L.isUnlocked(l.id));

    const sorted = unlocked.slice().sort((a, b) => {
      const au = !L.isRead(a.id) && !(L.isSealed(a) && st.sealedSeen[a.id]) ? 1 : 0;
      const bu = !L.isRead(b.id) && !(L.isSealed(b) && st.sealedSeen[b.id]) ? 1 : 0;
      if (au !== bu) return bu - au;
      const af = L.isFav(a.id) ? 1 : 0, bf = L.isFav(b.id) ? 1 : 0;
      if (af !== bf) return bf - af;
      return (st.unlocked[b.id] || '').localeCompare(st.unlocked[a.id] || '');
    });
    const visible = sorted.filter(l => {
      if (mailFilter === 'unread') return !L.isRead(l.id);
      if (mailFilter === 'letter') return l.fmt === 'letter' || l.fmt === 'card';
      if (mailFilter === 'note') return l.fmt === 'note';
      if (mailFilter === 'fav') return L.isFav(l.id);
      return true;
    });

    const itemHtml = l => {
      const read = L.isRead(l.id), sealed = L.isSealed(l), fav = L.isFav(l.id), rep = L.replyOf(l.id);
      const cls = `mail-item fmt-${l.fmt} ${sealed ? 'sealed' : !read ? 'unread' : 'read'}`;
      const badge = sealed
        ? `<span class="mtag gold">Sigillata</span>`
        : !read
        ? `<span class="mtag pink">Nuova</span>`
        : rep
        ? `<span class="mtag teal">Risposto ♥</span>`
        : `<span class="mtag">${fmtLabel(l.fmt)}</span>`;
      return `<button class="${cls}" data-act="letter" data-arg="${l.id}">
        <span class="micon">${sealed ? icon('i-lock') : l.fmt === 'note' ? '<svg class="ic pink"><use href="#petal"/></svg>' : icon('i-mail')}</span>
        <span class="mtxt"><b>${T(l.t)}</b><small>${sealed ? `Si apre il ${A.fmtD(l.sealedUntil(L.ctx()))}` : `${fmtLabel(l.fmt)} · ${A.fmtD(st.unlocked[l.id])}`}</small></span>
        <span class="mright">${fav ? '<span class="mstar" aria-label="Preferita">★</span>' : ''}${badge}</span>
      </button>`;
    };

    const lockedHtml = mailFilter === 'all' && (lockedMain.length || secretsFound < secretsTotal) ? `
      <details class="mail-locked" ${unlocked.length < 3 ? 'open' : ''}>
        <summary><span>Prossime da sbloccare · indizi (${lockedMain.length + (secretsTotal - secretsFound)})</span>${icon('i-down')}</summary>
        <div class="mail-grid locked-grid">
          ${lockedMain.map(l => `<div class="mail-item locked"><span class="micon">${icon('i-lock')}</span><span class="mtxt"><b>${esc(l.lockedTitle || 'Lettera di Hana')}</b><small>${esc(l.hint)}</small></span><span class="mtag">${fmtLabel(l.fmt)}</span></div>`).join('')}
          ${secretsFound < secretsTotal ? `<div class="mail-item locked secret-hint"><span class="micon"><svg class="ic pink"><use href="#petal"/></svg></span><span class="mtxt"><b>Bigliettini a sorpresa (${secretsFound}/${secretsTotal})</b><small>Possono arrivare come sorpresa a fine sessione oppure facendo regali a Hana nel negozio.</small></span><span class="mtag">Sorpresa</span></div>` : ''}
        </div>
      </details>` : '';

    return `<article class="card full mail-card">
      <div class="ch"><div><h3>Posta di Hana</h3><p class="small">Lettere sigillate, cartoline e bigliettini. Rispondi alle buste per approfondire il legame.</p></div><span class="val">${unlocked.length}/${all.length}${unread ? ` · <em class="pink-txt">${unread} ${unread === 1 ? 'nuova' : 'nuove'}</em>` : ''}${sealedN ? ` · ${sealedN} ${sealedN === 1 ? 'sigillata' : 'sigillate'}` : ''}</span></div>
      <div class="chips" role="group" aria-label="Filtra la posta">
        ${[['all', 'Tutte'], ['unread', `Da leggere${unread ? ` (${unread})` : ''}`], ['letter', 'Buste e cartoline'], ['note', 'Bigliettini'], ['fav', 'Preferite ★']].map(([k, lbl]) => `<button class="chip ${mailFilter === k ? 'on' : ''}" data-act="mfilter" data-arg="${k}">${lbl}</button>`).join('')}
      </div>
      ${visible.length ? `<div class="mail-grid">${visible.map(itemHtml).join('')}</div>` : `<p class="small">${mailFilter === 'all' ? 'Non hai ancora ricevuto posta. Completa qualche sessione o sali di tappa con Hana: i primi bigliettini arrivano presto!' : 'Nessuna lettera in questa sezione.'}</p>`}
      ${lockedHtml}
    </article>`;
  };

  let hanaSub = 'relazione';
  let achFilter = 'all';
  const justClaimed = new Set();

  const vTraguardi = () => {
    const s = S(), stars = A.achStars(), unclaimed = A.achUnclaimedCount();
    const unlockedCount = A.ACH.filter(a => !!s.ach[a.id]).length;
    const tiers = ['bronzo', 'argento', 'oro', 'hana'];
    const near = A.ACH
      .filter(a => !s.ach[a.id] && !a.secret)
      .map(a => ({ a, p: A.achProgress(a) }))
      .filter(x => x.p.pct > 0 && x.p.pct < 100)
      .sort((x, y) => y.p.pct - x.p.pct)
      .slice(0, 2);

    const list = A.ACH.filter(a => {
      if (achFilter === 'ready') return !!s.ach[a.id] && !s.achClaimed[a.id];
      if (achFilter === 'all') return true;
      return a.cat === achFilter;
    }).sort((a, b) => {
      const rank = x => {
        const done = !!s.ach[x.id], cl = !!s.achClaimed[x.id];
        if (done && !cl) return 0;
        if (justClaimed.has(x.id)) return 1;
        if (!done && !x.secret) return 2;
        if (done && cl) return 3;
        return 4;
      };
      const ra = rank(a), rb = rank(b);
      if (ra !== rb) return ra - rb;
      if (ra === 2) return A.achProgress(b).pct - A.achProgress(a).pct;
      return 0;
    });

    const starRow = (n, lit, animate) => `<span class="ach-stars ${lit ? 'lit' : ''} ${animate ? 'pop' : ''}" aria-label="${n} ${n === 1 ? 'stella' : 'stelle'}">${Array.from({ length: n }, (_, i) => `<i style="--si:${i}">★</i>`).join('')}</span>`;
    const rewardPill = a => `+${a.xp} XP · +${a.p} 🌸${a.bond ? ` · +${a.bond} ♥` : ''}`;

    const cardHtml = (a, idx) => {
      const done = !!s.ach[a.id], cl = !!s.achClaimed[a.id], ready = done && !cl;
      const hidden = a.secret && !done, popped = justClaimed.has(a.id);
      const prog = A.achProgress(a);
      const tm = A.ACH_TIERS[a.tier] || A.ACH_TIERS.bronzo;
      const stateCls = ready ? 'ready' : cl ? 'claimed' : hidden ? 'locked secret' : 'locked';
      return `<article class="ach-card tier-${a.tier} ${stateCls} ${popped ? 'just-claimed' : ''}" style="--i:${idx}">
        <div class="ach-ic" aria-hidden="true"><span>${hidden ? '✦' : a.ic}</span>${popped ? '<div class="ach-sparks"><i></i><i></i><i></i><i></i><i></i><i></i></div>' : ''}</div>
        <div class="ach-body">
          <div class="ach-top">
            <div class="ach-meta"><span class="ach-tier">${esc(tm.n)}</span>${starRow(a.stars || 1, done, popped)}</div>
            <span class="ach-rew">${rewardPill(a)}</span>
          </div>
          <h4>${hidden ? 'Traguardo segreto' : esc(a.n)}</h4>
          <p class="small">${hidden ? '??? · Scoprilo continuando a studiare o a parlare con Hana.' : esc(a.d)}</p>
          <div class="ach-foot">
            ${ready
              ? `<button class="btn gold wide claim-btn" data-act="claimach" data-arg="${a.id}">Riscatta premio</button>`
              : cl
              ? `<div class="ach-done"><b>✓ Riscattato il ${A.fmtD(s.ach[a.id])}</b>${a.hana ? `<small>Hana: «${T(a.hana)}»</small>` : ''}</div>`
              : hidden
              ? `<span class="small">Segreto</span>`
              : `<div class="bar">${meter(prog.cur, prog.max, 'ach-bar')}<b>${prog.cur}/${prog.max}${prog.unit ? ' ' + prog.unit : ''}</b></div>`
            }
          </div>
        </div>
      </article>`;
    };

    const cats = [['all', 'Tutti']];
    if (unclaimed > 0) cats.push(['ready', `Da riscattare (${unclaimed})`]);
    cats.push(['studio', 'Studio'], ['carte', 'Carte & Boss'], ['rifugio', 'Rifugio'], ['hana', 'Hana']);

    return `<div class="stack">
      <article class="card ach-hero">
        <div class="ach-hero-top">
          <div class="ach-star-badge"><span class="big-star" aria-hidden="true">★</span><div><b class="num">${stars.got}<span>/${stars.max}</span></b><small>stelline conquistate · ${unlockedCount}/${A.ACH.length} traguardi</small></div></div>
          ${unclaimed >= 2 ? `<button class="btn gold claim-btn" data-act="claimallach">Riscatta tutti (${unclaimed})</button>` : unclaimed === 1 ? '<span class="pill gold-pill">1 premio pronto da riscattare!</span>' : ''}
        </div>
        ${meter(stars.got, stars.max, 'thick goldbar')}
        <div class="tier-pills">${tiers.map(t => {
          const tot = A.ACH.filter(a => a.tier === t).length;
          const got = A.ACH.filter(a => a.tier === t && s.ach[a.id]).length;
          return `<span class="tpill tier-${t}"><i></i><b>${A.ACH_TIERS[t].n}</b><small class="num">${got}/${tot}</small></span>`;
        }).join('')}</div>
        ${achFilter === 'all' && near.length ? `<div class="ach-near"><span class="kicker">Vicini al traguardo</span><div class="near-grid">${near.map(({ a, p }) => `<div class="near-item"><span class="near-ic">${a.ic}</span><div class="near-txt"><div class="li-top"><span>${esc(a.n)}</span><b class="num">${p.cur}/${p.max}${p.unit ? ' ' + p.unit : ''}</b></div>${meter(p.cur, p.max)}</div></div>`).join('')}</div></div>` : ''}
      </article>
      <div class="chips" role="group" aria-label="Filtra traguardi">
        ${cats.map(([k, lbl]) => `<button class="chip ${achFilter === k ? 'on' : ''}" data-act="afilter" data-arg="${k}">${lbl}</button>`).join('')}
      </div>
      <div class="ach-grid">${list.length ? list.map(cardHtml).join('') : '<p class="small">Nessun traguardo in questa categoria.</p>'}</div>
    </div>`;
  };

  const GIFT_ICONS = { matcha: '🍵', mochi: '🍓', quaderno: '📓' };
  const BG_NAMES = { aula: 'Aula', biblio: 'Biblioteca', camera: 'Camera', tempio: 'Tempio', fuochi: 'Tempio', sakura: 'Parco', bar: 'Bar', inverno: 'Parco d’inverno' };
  const STAGE_SHORT = ['Conos.', 'Comp.', 'Amica', 'Confid.', '+ di più'];

  const vHana = sub => {
    if (sub) hanaSub = sub === 'guardaroba' ? 'stile' : sub;
    const s = S(), r = s.rel, tier = A.bondTier(), next = A.BOND[tier + 1], couple = r.ended === 'couple', k = A.today();
    const nearExam = !r.examDone && !A.examPassed() && A.diffDays(k, A.examDay()) <= 2;
    const diary = A.Rel.diary(), canDate = A.Rel.canDate();
    const unreadMail = A.Letters ? A.Letters.unreadCount() : 0;
    const unlockedMail = A.Letters ? A.Letters.unlockedList().length : 0;
    const unclaimedAch = A.achUnclaimedCount ? A.achUnclaimedCount() : 0;
    const unlockedAch = A.ACH.filter(a => !!s.ach[a.id]).length;
    const stars = A.achStars ? A.achStars() : { got: 0, max: 0 };
    const curOutfit = (A.OUTFITS.find(o => o.id === s.outfit) || A.OUTFITS[0]).n;
    const curScene = (A.SCENES.find(c => c.id === s.bg) || A.SCENES[0]).n;

    const totalMail = A.Letters && A.Letters.visiblePool ? A.Letters.visiblePool().length : A.LETTERS.length;
    const hubTiles = [
      { k: 'relazione', ic: '♥', t: 'Relazione', val: `${A.Rel.stageName()} · ${s.bond} pt`, sub: canDate ? 'Appuntamento pronto!' : 'Negozio & Diario', badge: canDate ? '●' : '', bcls: 'teal' },
      { k: 'posta', ic: '✉', t: 'Posta', val: `${unlockedMail}/${totalMail} ricevute`, sub: unreadMail ? `${unreadMail} ${unreadMail === 1 ? 'nuova' : 'nuove'}` : 'Tutto letto', badge: unreadMail ? String(unreadMail) : '', bcls: 'pink' },
      { k: 'stile', ic: '👗', t: 'Stile', val: curOutfit, sub: curScene, badge: '', bcls: '' },
      { k: 'traguardi', ic: '★', t: 'Traguardi', val: `${stars.got}/${stars.max} ★`, sub: unclaimedAch ? `${unclaimedAch} ${unclaimedAch === 1 ? 'premio pronto' : 'premi pronti'}` : `${unlockedAch}/${A.ACH.length} sbloccati`, badge: unclaimedAch ? String(unclaimedAch) : '', bcls: 'gold' }
    ];
    const hub = `<nav class="hana-hub" aria-label="Sezioni Hana">${hubTiles.map(x => `
      <button type="button" class="hub-tile ${hanaSub === x.k ? 'on' : ''}" data-act="hsub" data-arg="${x.k}" aria-current="${hanaSub === x.k ? 'page' : 'false'}">
        <div class="hub-top"><span class="hub-ic" aria-hidden="true">${x.ic}</span>${x.badge ? `<b class="sbadge ${x.bcls}">${x.badge}</b>` : ''}</div>
        <strong class="hub-t">${x.t}</strong>
        <span class="hub-val">${esc(x.val)}</span>
        <small class="hub-sub">${esc(x.sub)}</small>
      </button>`).join('')}</nav>`;

    let body = '';
    if (hanaSub === 'posta') {
      body = `<div class="hana-pane grid">${vMailCard()}</div>`;
    } else if (hanaSub === 'stile') {
      body = `<div class="hana-pane stack">
        <article class="card">
          <div class="ch"><div><p class="kicker">Personalizzazione</p><h3>Vestiti di Hana</h3></div><span class="pill">${esc(curOutfit)}</span></div>
          <div class="thumbs">${A.OUTFITS.filter(o => !o.spicy || s.settings.spicy).map(o => { const open = A.outfitOpen(o); return `<button class="thumb ${s.outfit === o.id ? 'on' : ''}" data-act="outfit" data-arg="${o.id}" ${open ? '' : 'disabled'}><span class="pic" data-outfit="${o.id}"></span><b>${esc(o.n)}</b><small>${open ? (s.outfit === o.id ? 'Indossato' : 'Disponibile') : o.event ? `«${esc(A.BOND[o.tier].n)}» o 31 dic – 6 gen` : o.after ? `«${esc(A.BOND[o.tier].n)}» o dopo il 12 gen` : `Tappa «${esc(A.BOND[o.tier].n)}»`}</small></button>`; }).join('')}</div>
        </article>
        <article class="card">
          <div class="ch"><div><p class="kicker">Atmosfera</p><h3>Scenari</h3></div><span class="pill">${esc(curScene)}</span></div>
          <div class="thumbs">${A.SCENES.map(c => { const open = A.sceneOpen(c); return `<button class="thumb scene-t ${s.bg === c.id ? 'on' : ''}" data-act="bg" data-arg="${c.id}" ${!open && s.petals < c.cost ? 'disabled' : ''}><span class="pic"><svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${A.SCENE_SVG[c.id] ? A.SCENE_SVG[c.id]() : ''}</svg></span><b>${esc(c.n)}</b><small>${open ? (s.bg === c.id ? 'In uso' : 'Disponibile') : `${c.cost} petali${c.event ? ' · gratis 31 dic – 6 gen' : ''}`}</small></button>`; }).join('')}</div>
        </article>
      </div>`;
    } else if (hanaSub === 'traguardi') {
      body = `<div class="hana-pane">${vTraguardi()}</div>`;
    } else {
      const toneLbl = r.ended === 'couple' ? 'Insieme ♥' : r.ended === 'friend' ? 'Amicizia vera' : tier >= 2 ? (A.Rel.tone() === 'c' ? 'Tono: Complice' : 'Tono: Tenero') : `${s.bond} punti`;
      const timeline = `<ol class="rel-timeline" aria-label="Tappe della relazione">
        ${A.BOND.map((b, i) => {
          const done = couple || i < tier, cur = !couple && i === tier;
          const tip = `${b.n}${i <= tier ? ' (raggiunta)' : ` · ${b.at} punti${b.from ? ' dal ' + A.fmtD(b.from) : ''}`}`;
          return `<li class="${cur ? 'on' : done ? 'done' : ''}" title="${esc(tip)}"><i>${done ? '✓' : i + 1}</i><span>${STAGE_SHORT[i]}</span></li>`;
        }).join('')}
        <li class="${couple ? 'on' : r.ended === 'friend' ? 'done' : ''}" title="${couple ? 'Insieme (raggiunta)' : r.ended === 'friend' ? 'Amicizia profonda' : 'Insieme · dopo l’esame'}"><i>♥</i><span>${couple ? 'Insieme' : r.ended === 'friend' ? 'Amici' : 'Esame'}</span></li>
      </ol>`;
      const nextHint = next
        ? (next.from && k < next.from && s.bond >= next.at
          ? `<b>Punti raggiunti!</b> «${esc(next.n)}» si sblocca il ${A.fmtD(next.from)}.`
          : `Mancano <b>${Math.max(0, next.at - s.bond)} punti</b> per «${esc(next.n)}»${next.from && k < next.from ? ` (non prima del ${A.fmtD(next.from)})` : ''}.`)
        : couple ? 'Siete insieme: gli appuntamenti di coppia e le lettere speciali sono sbloccati.' : 'Hai raggiunto l’ultima tappa prima dell’esame.';

      body = `<div class="hana-pane grid">
        <article class="card rel-card">
          <div class="ch"><div><p class="kicker">Legame con Hana</p><h3>${esc(A.Rel.stageName())}</h3></div><span class="pill">${esc(toneLbl)}</span></div>
          ${timeline}
          ${meter(next ? s.bond - A.BOND[tier].at : 1, next ? next.at - A.BOND[tier].at : 1, 'pinkbar thick')}
          <p class="small">${nextHint}</p>
          <div class="rel-acts">
            <button class="btn ${canDate ? '' : 'ghost'} wide" data-act="date">${r.dateDay === k ? 'Appuntamento di oggi fatto' : couple ? '♥ Appuntamento con Hana' : '♥ Esci con Hana'}</button>
            ${A.Rel.canConfess() || nearExam ? `<div class="row">${A.Rel.canConfess() ? '<button class="btn soft" data-act="confess">Dirle cosa provi</button>' : ''}${nearExam ? '<button class="btn ghost" data-act="examdone">Ho fatto l’esame</button>' : ''}</div>` : ''}
            ${canDate || r.dateDay === k ? '' : '<p class="small">Si esce dopo aver raggiunto l’obiettivo di oggi.</p>'}
          </div>
        </article>

        <article class="card shop-card">
          <div class="ch"><div><p class="kicker">Regali & Protezioni</p><h3>Negozio</h3></div><span class="pill">🌸 ${s.petals} petali</span></div>
          <div class="gift-grid">${A.GIFTS.map(g => `
            <button class="gift-tile" data-act="gift" data-arg="${g.id}" ${s.petals < g.cost ? 'disabled' : ''}>
              <span class="gift-ic" aria-hidden="true">${GIFT_ICONS[g.id] || '🎁'}</span>
              <b>${esc(g.n)}</b>
              <span class="gift-eff">+${g.bond} ♥</span>
              <span class="gift-cost">${g.cost} 🌸</span>
            </button>`).join('')}</div>
          <div class="freeze-row">
            <div><b>🛡 Protezione serie</b><small>Copre 1 giorno saltato · ne hai ${s.streak.freezes}/2</small></div>
            <button class="btn sm soft" data-act="buyfreeze" ${s.petals < 50 || s.streak.freezes >= 2 ? 'disabled' : ''}>50 🌸</button>
          </div>
          <p class="small">Regalare qualcosa a Hana fa salire l’affinità e ogni tanto lascia un bigliettino a sorpresa nella Posta.</p>
        </article>

        <article class="card full diary-card">
          <div class="ch"><div><p class="kicker">Scene vissute</p><h3>Diario dei ricordi</h3></div><span class="val">${diary.length} ${diary.length === 1 ? 'scena' : 'scene'}</span></div>
          ${diary.length
            ? `<div class="diary-tiles">${diary.map(sc => `<div class="diary-tile"><div><b>${esc(sc.t)}</b><small>${A.fmtD(r.seen[sc.id])}${sc.bg && BG_NAMES[sc.bg] ? ' · ' + BG_NAMES[sc.bg] : ''}</small></div><button class="btn sm ghost" data-act="replay" data-arg="${sc.id}">Rileggi</button></div>`).join('')}</div>`
            : '<p class="small">Le scene che vivrete insieme finiranno qui, pronte da rileggere quando vuoi.</p>'}
        </article>
      </div>`;
    }
    return `<section>${hub}${body}</section>`;
  };
  /* miniature dei vestiti: Hana inquadrata dal busto in su */
  const drawThumbs = () => document.querySelectorAll('.pic[data-outfit]').forEach(el => { el.innerHTML = A.Hana.thumb(el.dataset.outfit); });

  const vOpzioni = () => {
    const s = S(), st = s.settings, g = s.gender === 'f' ? 'a' : s.gender === 'm' ? 'o' : 'o/a';
    return `<section>${vhead('Opzioni')}
      <form class="settings" data-form="settings">
        <article class="card"><h3>Tu</h3>
          <label class="field">Il tuo nome<input name="name" maxlength="30" value="${esc(s.name)}"></label>
          <fieldset class="field"><legend>Come vuoi che Hana ti parli?</legend>
            ${[['m', 'Al maschile (pronto)'], ['f', 'Al femminile (pronta)'], ['n', 'Neutro (pronto/a)']].map(([v, l]) => `<label class="radio"><input type="radio" name="gender" value="${v}" ${s.gender === v ? 'checked' : ''}> ${l}</label>`).join('')}
          </fieldset>
        </article>
        <article class="card"><h3>Studio</h3>
          <div class="row2">
            <label class="field">Focus (minuti)<input name="focus" type="number" min="5" max="240" value="${st.focus}"></label>
            <label class="field">Pausa (minuti)<input name="brk" type="number" min="1" max="30" value="${st.brk}"></label>
          </div>
          <label class="field">Data dell’esame, cioè dell’ultima prova (facoltativa)<input name="exam" type="date" value="${esc(st.exam)}"></label>
          <label class="field">Premio abbinato: qualcosa che ti concedi solo mentre studi<input name="bundle" maxlength="80" placeholder="La mia playlist lo-fi preferita" value="${esc(st.bundle)}"></label>
          <label class="radio"><input type="checkbox" name="quiet" ${st.quiet ? 'checked' : ''}> Niente messaggi di Hana durante le sessioni (come in Modalità Esame)</label>
        </article>
        <article class="card"><h3>Hana</h3>
          <fieldset class="field"><legend>Carattere</legend>
            <label class="radio"><input type="radio" name="intensity" value="dolce" ${st.intensity !== 'intensa' ? 'checked' : ''}> Dolce</label>
            <label class="radio"><input type="radio" name="intensity" value="intensa" ${st.intensity === 'intensa' ? 'checked' : ''}> Intensa: broncio quando sparisci, un po’ di gelosia giocosa</label>
          </fieldset>
          <p class="small">In modalità intensa Hana non ti toglie mai niente e perdona subito. Nei giorni in cui al check-in dici di essere in ansia o sopraffatt${g}, torna dolce.</p>
          <label class="radio spicy-opt"><input type="checkbox" name="spicy" ${st.spicy ? 'checked' : ''}> <span><b>Tono piccante (18+)</b>: Hana più diretta, provocante e sensuale (combinabile con Dolce o Intensa)</span></label>
          <p class="small">Attiva dialoghi e provocazioni più spinte fin dall’inizio (crescenti con l’affinità), appuntamenti serali dedicati, la sottoveste in raso e posta extra. Le scene più intime si chiudono con una dissolvenza e nei giorni di ansia si mette in pausa da sola.</p>
          <label class="radio"><input type="checkbox" name="sound" ${st.sound ? 'checked' : ''}> Suoni</label>
        </article>
        <article class="card"><h3>Aspetto</h3>
          <fieldset class="field"><legend>Tema</legend>
            ${[['system', 'Come il sistema'], ['light', 'Chiaro'], ['dark', 'Scuro']].map(([v, l]) => `<label class="radio"><input type="radio" name="theme" value="${v}" ${(st.theme || 'system') === v ? 'checked' : ''}> ${l}</label>`).join('')}
          </fieldset>
        </article>
        <div class="save-bar"><button class="btn big">Salva opzioni</button></div>
      </form>
      <article class="card" style="margin-top:16px"><h3>Dati</h3>
        <p class="small">I progressi restano solo in questo browser. Copia il backup per spostarli o conservarli.</p>
        <div class="row"><button class="btn soft" data-act="export">Copia il backup</button><label class="btn ghost file">Importa da file<input type="file" accept=".json,application/json" id="importFile" hidden></label></div>
        <textarea id="ioBox" rows="4" placeholder="Oppure incolla qui un backup e premi Importa"></textarea>
        <div class="row"><button class="btn ghost" data-act="import">Importa dal testo</button><button class="btn danger" data-act="reset">Ricomincia da zero</button></div>
      </article></section>`;
  };

  const VIEWS = {
    oggi: vOggi, percorso: () => vPercorso(), mappa: () => vPercorso('piano'), argomenti: () => vPercorso('argomenti'),
    carte: vCarte, rifugio: vRifugio,
    hana: () => vHana(), relazione: () => vHana('relazione'), posta: () => vHana('posta'), stile: () => vHana('stile'), guardaroba: () => vHana('stile'), traguardi: () => vHana('traguardi'),
    opzioni: vOpzioni
  };
  const TAB = {
    oggi: 'oggi', percorso: 'percorso', mappa: 'percorso', argomenti: 'percorso',
    carte: 'carte', rifugio: 'rifugio',
    hana: 'hana', relazione: 'hana', posta: 'hana', stile: 'hana', guardaroba: 'hana', traguardi: 'hana'
  };
  let cur = 'oggi';
  const render = () => {
    let h = location.hash.slice(1);
    if (!VIEWS[h]) h = 'oggi';
    const keep = $('#topicSel') ? $('#topicSel').value : '';
    cur = h;
    document.querySelectorAll('#tabs a').forEach(a => a.setAttribute('aria-current', a.dataset.tab === TAB[h] ? 'page' : 'false'));
    $('.gear').setAttribute('aria-current', h === 'opzioni' ? 'page' : 'false');
    $('#view').innerHTML = VIEWS[h]();
    if (keep && $('#topicSel')) $('#topicSel').value = keep;
    topicLabel();
    if (TAB[h] === 'hana' && hanaSub === 'stile') drawThumbs();
    hud();
  };
  const topicLabel = () => { const sel = $('#topicSel'), l = $('#topicLbl'); if (sel && l) l.textContent = sel.value || 'nessuno'; };

  /* ---------- strumenti del Rifugio ---------- */
  const tools = {
    respiro() {
      modal(`<h2>Respiro guidato</h2>
        <div class="row" role="group"><button class="chip on" data-act="bmode" data-arg="sigh">Sospiro ciclico</button><button class="chip" data-act="bmode" data-arg="box">Respiro quadrato</button></div>
        <div class="breath"><div class="orb" id="orb"></div><p id="bTxt">${T('Pront[o|a] quando vuoi.')}</p></div>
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
  const expand = () => { const st = $('#stage'); if (st && st.classList.contains('compact')) { st.classList.remove('compact'); $('#shrink').setAttribute('aria-expanded', 'true'); $('#shrink').setAttribute('aria-label', 'Riduci la scena'); } };
  const toStage = expand;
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
    const sv = A.streakView(), p = A.phaseOf(k);
    if (op.checkAbsence) {
      const gap = op.checkAbsence;
      if (sv.broken) s.seen.ret = k;
      A.save();
      const afterAbs = extraLines => {
        const lines = extraLines.slice();
        if (!s.seen[p.id]) { s.seen[p.id] = k; lines.push(...A.LINES.chapter[p.id]); }
        A.save();
        const q = A.Rel.question();
        if (q) askQuestion(lines, q); else say(lines, { choices: startChoices() });
      };
      say('worried|Ehi, {nick}... sono passati un paio di giorni. Tutto bene?', {
        choices: [
          { label: 'Giorni pesanti / ero in ansia', fn: () => { const l = A.Rel.resolveAbsence(gap, true); render(); afterAbs(l.concat(flush())); } },
          { label: "Ho perso un po' il ritmo, scusa", fn: () => { const l = A.Rel.resolveAbsence(gap, false); render(); afterAbs(l); } }
        ]
      });
      return;
    }
    const lines = op.lines.slice();
    if (op.abs) { if (sv.broken) s.seen.ret = k; }
    else if (sv.broken && sv.was > 0 && s.seen.ret !== k) { s.seen.ret = k; lines.unshift(...A.LINES.ret); }
    else {
      lines.unshift(A.Rel.greetLine(h));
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
      modal(`<h2>Ripasso finito</h2>${tiles([[quiz.ok + '/' + quiz.ids.length, 'sapute', 'teal']])}<p class="small">Le carte sbagliate tornano domani, quelle giuste tra qualche giorno. Rispondere a memoria fissa i concetti molto più che rileggere.</p><button class="btn wide" data-act="close">Chiudi</button>`);
      say([quiz.ok === quiz.ids.length ? 'proud|Tutte giuste! La tua memoria è un heap ben bilanciato.' : 'happy|Ottimo ripasso. Gli errori di oggi sono le risposte giuste di domani.'].concat(A.Rel.afterQuiz(quiz.ids.length)));
      return;
    }
    const c = A.CARDS.find(x => x.id === quiz.ids[quiz.i]);
    modal(`<p class="kicker">${quiz.extra ? 'Ripasso libero' : 'Ripasso del giorno'} · ${quiz.i + 1} di ${quiz.ids.length}</p>
      <div class="cf r-${c.r} quizc"><div class="cf-top"><span>${rar(c.r)}</span><span>${esc(c.n)}</span></div><h4>${esc(c.q)}</h4>
      ${reveal ? `<p class="ans">${esc(c.a)}</p><p class="small">${esc(c.f)}</p>` : '<p class="small">Rispondi ad alta voce o su carta, poi controlla.</p>'}</div>
      <div class="row">${reveal ? `<button class="btn grade ok" data-act="grade" data-arg="2">Sapevo</button><button class="btn grade mid" data-act="grade" data-arg="1">Quasi</button><button class="btn grade no" data-act="grade" data-arg="0">Non sapevo</button>` : `<button class="btn" data-act="reveal">Mostra risposta</button>`}</div>`, 'quiz');
  };

  /* ---------- azioni ---------- */
  const ACT = {
    close,
    start: m => { close(); startSession(+m || S().settings.focus); },
    five: () => { close(); startSession(5, 'five'); },
    startbreak: () => { close(); startSession(S().settings.brk, 'break'); },
    dur: m => { S().settings.focus = +m; A.save(); setupOpen = true; render(); },
    cfilter: k => { cardFilter = k; render(); },
    mfilter: k => { mailFilter = k; render(); },
    hsub: k => { hanaSub = k; render(); },
    afilter: k => { achFilter = k; render(); },
    claimach: id => {
      const a = A.claimAch(id); if (!a) return;
      justClaimed.add(id);
      setTimeout(() => { justClaimed.delete(id); }, 1300);
      sfx('level'); burst();
      const expr = a.tier === 'hana' ? 'love' : 'proud';
      say([`${expr}|${a.hana || `Traguardo «${a.n}» riscattato! Grande, {nick}!`}`].concat(flush()));
      render();
    },
    claimallach: () => {
      const list = A.claimAllAch(); if (!list.length) return;
      list.forEach(a => justClaimed.add(a.id));
      setTimeout(() => { list.forEach(a => justClaimed.delete(a.id)); }, 1300);
      sfx('level'); burst();
      say([`proud|Hai riscattato ${list.length} traguardi in un colpo solo! Sono fierissima di te, {nick}.`].concat(flush()));
      render();
    },
    exam: m => startSession(+m, 'exam'),
    date: () => { toStage(); if (!A.Rel.date(() => say('happy|Grazie per oggi. Torniamo ai libri, quando vuoi.', { choices: startChoices() }))) say('normal|Prima raggiungiamo l’obiettivo di oggi, poi usciamo. Promesso.'); },
    confess: () => { toStage(); A.Rel.confess(() => render()); },
    examdone: () => { toStage(); A.Rel.examDone(() => render()); render(); },
    replay: id => { const sc = A.SCENE_BY[id]; if (sc && !A.Rel.active) { toStage(); A.Rel.play(sc, { replay: true }); } },
    pause: togglePause,
    stop: () => {
      const s = S().session; if (!s) return;
      if (s.mode === 'break') { abandon(); return; }
      say('worried|Vuoi davvero fermarti? I minuti fatti finora restano tuoi.', { choices: [{ label: 'Sì, mi fermo', fn: abandon }, { label: 'No, continuo', primary: true, fn: () => say('focus|Così mi piace. Avanti!') }] });
    },
    chest: () => {
      const r = A.openChest(); if (!r) return;
      sfx('card'); burst();
      flush();
      modal(`<h2>Scrigno del giorno</h2>${tiles([['+20', 'XP', 'teal'], ['+' + r.p, 'petali', 'pink'], ['+5', 'affinità', 'gold']])}${r.card ? `<div class="flips">${flipCards([r.card])}</div>` : '<p class="small">Niente carta questa volta. Domani chissà...</p>'}<button class="btn big wide" data-act="close">Grazie Hana</button>`, 'reward');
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
      modal(`<h2>Pesca extra</h2><div class="flips">${flipCards([r])}</div><button class="btn wide" data-act="close">Chiudi</button>`, 'reward');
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
    tfilter: k => { topicFilter = k; render(); },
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
      if (A.Letters) A.Letters.sync();
      const ex = flush();
      moodReply = k;
      say(m.say.concat(ex), { choices: [{ label: m.btn, fn: () => moodGo(k) }, { label: 'Più tardi', fn: () => { moodReply = null; render(); say('normal|Va bene. Io sono qui quando vuoi.'); } }] });
      render();
    },
    moodgo: k => moodGo(k),
    simtoggle: () => { simOpen = !simOpen; render(); },
    wday: x => {
      const k = A.today(), d = S().days[x], tg = A.target(x).min, m = d ? d.min : 0;
      const nm = A.fmtD(x, { weekday: 'long' }), N = nm.charAt(0).toUpperCase() + nm.slice(1);
      if (x > k) say(`normal|${N}: ancora tutto da scrivere. Ci vediamo lì.`);
      else if (d && d.rest) say(`calm|${N}: giorno di riposo. Anche quello fa parte del piano.`);
      else if (x === k) say(m >= tg ? `proud|Oggi: ${m} minuti su ${tg}. Obiettivo fatto!` : `focus|Oggi: ${m} minuti su ${tg}. Ne mancano ${tg - m}.`);
      else say(m ? `${m >= tg ? 'proud' : 'normal'}|${N}: ${m} minuti su ${tg}.` : `calm|${N}: niente studio. Si riparte, senza sensi di colpa.`);
    },
    toreply: () => { const rb = $('#modalBox').querySelector('.reply-box'); if (rb) rb.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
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
      if (A.Letters) A.Letters.sync();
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
    letter: id => openLetter(id),
    unseal: id => { A.Letters.forceUnseal(id); openLetter(id); hud(); },
    lfav: id => { A.Letters.toggleFav(id); openLetter(id); },
    lreply: arg => {
      const [id, rid] = arg.split(':');
      const react = A.Letters.reply(id, rid);
      if (react) { sfx('card'); openLetter(id); say([react].concat(flush())); hud(); }
    },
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
      A.S = A.load(); if (A.Letters) A.Letters.sync(true); A.Hana.draw(); A.drawScene($('#scene')); render();
      say('happy|Backup importato! Bentornat[o|a], {nick}.');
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
      const wasSpicy = !!s.settings.spicy;
      s.settings.intensity = f.intensity.value === 'intensa' ? 'intensa' : 'dolce';
      s.settings.spicy = !!(f.spicy && f.spicy.checked);
      if (!s.settings.spicy && s.outfit === 'night') { s.outfit = 'divisa'; A.Hana.draw(); }
      s.settings.theme = ['light', 'dark'].includes(f.theme.value) ? f.theme.value : 'system';
      applyTheme();
      if (A.Letters) A.Letters.sync();
      A.save(); render();
      if (!wasSpicy && s.settings.spicy) say(['heated|Ah, quindi togliamo i filtri, {nick}? ...Bene. Avevo giusto voglia di smettere di fare solo la brava tutor.'].concat(flush()));
      else say(['happy|Salvato!'].concat(flush()));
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
    applyTheme();
    /* su mobile lo scroll verso un elemento tiene conto dell'altezza di Hana in alto */
    const stage = document.querySelector('.stage');
    if (stage && typeof ResizeObserver !== 'undefined') new ResizeObserver(() => document.documentElement.style.setProperty('--stage-h', stage.offsetHeight + 'px')).observe(stage);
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
    window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
    /* su mobile la striscia di Hana si può ridurre; si riapre da sola quando Hana parla */
    $('#shrink').addEventListener('click', e => {
      e.stopPropagation();
      const st = $('#stage'), mini = st.classList.toggle('compact');
      e.currentTarget.setAttribute('aria-expanded', String(!mini));
      e.currentTarget.setAttribute('aria-label', mini ? 'Mostra la scena' : 'Riduci la scena');
    });
    $('#stage').addEventListener('click', e => { if (!e.target.closest('#shrink')) expand(); }, true);
    const say0 = A.Dlg.say.bind(A.Dlg);
    A.Dlg.say = (l, o) => { expand(); return say0(l, o); };
    document.addEventListener('toggle', e => { if (e.target.id === 'setup') setupOpen = e.target.open; }, true);
    document.addEventListener('change', e => { if (e.target.id === 'topicSel') topicLabel(); });
    $('#hana').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#hana').click(); } });
    setInterval(() => { if (!S().session) hud(); }, 60000);
    if (A.Letters) A.Letters.sync(true);
    render();
    if (S().session) runTimer(); // se il tempo è già scaduto, il primo tick chiude la sessione
    greet();
    flush();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  A.ui = { render, startSession, flush, toast };
})();
