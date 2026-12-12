/* ASD Quest — nucleo interfaccia: HUD, modali, timer di focus, router, quiz, delega ACT/FORMS e boot.
   Viste e sottosistemi estratti in js/ui/{shared,sakura,study,hana,rifugio,settings}.js. */
(function () {
  const A = AQ, S = () => A.S, U = A._ui;
  const { $, esc, T, say, cap, reduceMotion, fullMotion, icon, meter, bar, tiles, stars, rar, cardFace, flipCards, LV_SHORT, inDays, topicName, topicOptions, examDurations } = U;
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
  /* movimento: «riduci movimento» del sistema o Impostazioni › Animazioni (reduceMotion/fullMotion in js/ui/shared.js) */
  /* se una finestra è aperta (o si apre subito dopo), l'avviso va dentro la finestra, così non la copre */
  const toast = (html, cls, onMount) => setTimeout(() => {
    const t = document.createElement('div');
    t.className = 'toast ' + (cls || ''); t.innerHTML = html;
    const box = $('#modalBox');
    if (!$('#modal').hidden && box && !box.classList.contains('settings-modal')) {
      let host = box.querySelector('.mtoasts');
      if (!host) { host = document.createElement('div'); host.className = 'mtoasts'; box.insertBefore(host, box.children[2] || null); }
      while (host.children.length >= 3) host.firstChild.remove();
      host.appendChild(t);
      if (onMount) onMount(t);
      return;
    }
    const tb = $('#toasts');
    while (tb.children.length >= 3) tb.firstChild.remove();
    tb.appendChild(t);
    if (onMount) onMount(t);
    setTimeout(() => t.classList.add('out'), 2800);
    setTimeout(() => t.remove(), 3300);
  }, 0);
  const lvQueue = [];
  let lvShowing = null;
  const hudPrev = { init: false, lv: 1, shownLv: 1, xp: 0, need: 100, pet: 0, st: 0, unread: 0 };
  const animTok = { pet: 0, xp: 0, st: 0, lv: 0 };
  const flush = (speak) => {
    const lines = [], gain = { xp: 0, p: 0, bond: 0, why: [] };
    A.events.splice(0).forEach(e => {
      if (e.type === 'toast') {
        gain.xp += e.xp || 0; gain.p += e.p || 0; gain.bond += e.bond || 0;
        if (e.why && !gain.why.includes(e.why)) gain.why.push(e.why);
      } else if (e.type === 'level' || e.type === 'title' || e.type === 'emblem') {
        /* Le schede entrano dopo il riepilogo o la scena in corso. */
        lvQueue.push({ ...e, source: document.activeElement });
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
        U.st.frozeDay = A.today();
        lines.push(A.pick(A.LINES.freeze));
      }
    });
    /* le ricompense arrivate insieme diventano un solo avviso */
    const parts = [];
    if (gain.xp) parts.push(`+${gain.xp} XP`);
    if (gain.p) parts.push(`+${gain.p} petali`);
    if (gain.bond) parts.push(`+${gain.bond} affinità`);
    const fly = gain.p > 0;
    if (parts.length) {
      const why = gain.why.length > 2 ? `${gain.why.slice(0, 2).join(' · ')} e altre ${gain.why.length - 2}` : gain.why.join(' · ');
      const onMount = fly ? el => flyPetals(el, $('#cPet'), Math.min(4, Math.max(3, Math.ceil(gain.p / 5)))) : null;
      toast(`<b>${parts.join(' · ')}</b><span>${esc(why)}</span>`, '', onMount);
    }
    hud({ fly });
    if (lvQueue.length) setTimeout(() => showLv(), reduceMotion() ? 0 : 420);
    if (speak && lines.length) say(lines);
    return lines;
  };

  /* coriandoli di petali per i momenti importanti */
  const burst = () => {
    if (!fullMotion()) return;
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

  /* ---------- barra in alto (docs/DESIGN-BARRA.md) ---------- */
  const tickNum = (el, from, to, fmtFn, key) => {
    if (!el) return;
    const tok = ++animTok[key];
    if (reduceMotion() || typeof requestAnimationFrame !== 'function' || typeof performance === 'undefined') {
      el.textContent = fmtFn ? fmtFn(to) : String(to);
      return;
    }
    const t0 = performance.now(), dur = 600;
    const step = t => {
      if (animTok[key] !== tok) return;
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      const v = Math.round(from + (to - from) * e);
      el.textContent = fmtFn ? fmtFn(v) : String(v);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const showPlus = (host, txt) => {
    if (!host || reduceMotion()) return;
    const p = document.createElement('span');
    p.className = 'plus'; p.setAttribute('aria-hidden', 'true'); p.textContent = txt;
    host.appendChild(p);
    setTimeout(() => p.remove(), 1000);
    host.classList.remove('bump'); void host.offsetWidth; host.classList.add('bump');
  };
  const flyPetals = (from, to, n) => {
    if (!fullMotion() || !from || !to || typeof from.getBoundingClientRect !== 'function' || typeof to.getBoundingClientRect !== 'function' || typeof document.createElementNS !== 'function' || !document.body) return;
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    if ((!a.width && !a.height) || (!b.width && !b.height)) return;
    for (let i = 0; i < n; i++) {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      p.setAttribute('viewBox', '0 0 60 60');
      p.setAttribute('aria-hidden', 'true');
      p.classList.add('fly-petal');
      p.innerHTML = '<use href="#petal" fill="currentColor"/>';
      const x0 = a.left + a.width / 2 + (i - (n - 1) / 2) * 16;
      const y0 = a.top + Math.min(12, a.height / 2);
      const x1 = b.left + b.width / 2 - 8;
      const y1 = b.top + b.height / 2 - 8;
      p.style.left = x0 + 'px'; p.style.top = y0 + 'px';
      document.body.appendChild(p);
      if (typeof p.animate === 'function') {
        const anim = p.animate([
          { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1 },
          { transform: `translate(${((x1 - x0) * 0.45 - 28 + i * 10).toFixed(1)}px,${((y1 - y0) * 0.55).toFixed(1)}px) rotate(${180 + i * 25}deg) scale(1.2)`, opacity: 1, offset: 0.5 },
          { transform: `translate(${(x1 - x0).toFixed(1)}px,${(y1 - y0).toFixed(1)}px) rotate(${380 + i * 30}deg) scale(.55)`, opacity: 0.2 }
        ], { duration: 660 + i * 95, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
        anim.onfinish = () => p.remove();
      } else {
        p.remove();
      }
    }
  };
  const sparks = host => {
    if (!host || !fullMotion()) return;
    for (let i = 0; i < 10; i++) {
      const sp = document.createElement('i');
      sp.className = 'spark'; sp.setAttribute('aria-hidden', 'true');
      const a = i / 10 * Math.PI * 2;
      sp.style.setProperty('--x', (Math.cos(a) * 34).toFixed(1) + 'px');
      sp.style.setProperty('--y', (Math.sin(a) * 34).toFixed(1) + 'px');
      host.appendChild(sp);
      setTimeout(() => sp.remove(), 720);
    }
  };
  const syncAva = () => {
    const b = $('#hudAvaB'), f = $('#hudAvaF');
    const o = (A.Hana && A.Hana.outfit) || 'divisa';
    const e = (A.Hana && A.Hana.expr) || 'normal';
    if (b) { const src = `assets/hana/body-${o}.webp`; if (b.getAttribute('src') !== src) b.setAttribute('src', src); }
    if (f) { const src = `assets/hana/face-${e}.webp`; if (f.getAttribute('src') !== src) f.setAttribute('src', src); }
  };
  const movePill = instant => {
    const nav = $('#tabs'), pill = $('#navPill');
    if (!nav || !pill) return;
    const act = nav.querySelector('a[aria-current="page"]');
    if (!act || typeof act.offsetWidth !== 'number' || !act.offsetWidth) {
      pill.style.opacity = '0';
      pill.style.width = '0px';
      return;
    }
    const wasHidden = pill.style.opacity === '0' || !pill.style.width || pill.style.width === '0px';
    if (instant || wasHidden || reduceMotion()) {
      pill.style.transition = 'none';
      pill.style.opacity = '1';
      pill.style.width = act.offsetWidth + 'px';
      pill.style.transform = `translateX(${act.offsetLeft}px)`;
      void pill.offsetWidth;
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => { pill.style.transition = ''; });
      else pill.style.transition = '';
      return;
    }
    pill.style.opacity = '1';
    pill.style.width = act.offsetWidth + 'px';
    pill.style.transform = `translateX(${act.offsetLeft}px)`;
  };
  const hud = (opts = {}) => {
    const li = A.levelInfo(), s = S(), k = A.today(), d = A.day(k), tg = A.target(k);
    const instant = !!opts.instant || !hudPrev.init || reduceMotion();

    /* livello e anello XP */
    const lvTitle = A.title(), lvTier = A.tier(li.lv), emblemParts = A.emblemParts();
    const pctOff = (100 - Math.min(100, li.need ? li.cur / li.need * 100 : 0)).toFixed(2);
    const lvBox = $('#lvBox'), lvMark = $('#lvMark'), lvT = $('#lvTitle'), xpBar = $('#xpBar'), xpTxt = $('#xpTxt'), lvRing = $('#lvRing');
    const lvDesc = `Livello ${li.lv} · ${lvTitle} · ${li.cur} / ${li.need} XP · ${lvTier.n} · ${emblemParts.length} petali dello stemma su ${A.GROUPS.length} · apri la tessera`;
    if (lvBox) { lvBox.title = lvDesc; lvBox.setAttribute('aria-label', lvDesc); }
    if (lvT) lvT.textContent = lvTitle;
    const paintMark = (lv, parts = emblemParts) => {
      hudPrev.shownLv = lv;
      const key = `${lv}:${parts.join(',')}`;
      if (lvMark && lvMark.dataset.emblem !== key) {
        lvMark.dataset.emblem = key;
        lvMark.innerHTML = emb(lv, { parts });
        paintSakura(lvMark);
      }
    };
    if (instant || li.lv < hudPrev.lv) {
      animTok.lv++; animTok.xp++;
      paintMark(li.lv);
      if (xpBar) xpBar.style.strokeDashoffset = pctOff;
      if (xpTxt) xpTxt.textContent = `${li.cur} / ${li.need} XP`;
    } else if (li.lv > hudPrev.lv) {
      const lvTok = ++animTok.lv; animTok.xp++;
      paintMark(hudPrev.shownLv);
      if (xpBar) xpBar.style.strokeDashoffset = '0';
      setTimeout(() => {
        if (animTok.lv !== lvTok) return;
        const current = A.levelInfo();
        paintMark(current.lv, A.emblemParts());
        if (lvRing && !reduceMotion()) { lvRing.classList.remove('popping'); void lvRing.offsetWidth; lvRing.classList.add('popping'); sparks(lvRing); }
        const offset = (100 - current.cur / current.need * 100).toFixed(2);
        if (xpBar) {
          xpBar.style.transition = 'none';
          xpBar.style.strokeDashoffset = '100';
          void xpBar.offsetWidth;
          if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => { xpBar.style.transition = ''; xpBar.style.strokeDashoffset = offset; });
          else { xpBar.style.transition = ''; xpBar.style.strokeDashoffset = offset; }
        }
        tickNum(xpTxt, 0, current.cur, v => `${v} / ${current.need} XP`, 'xp');
      }, 360);
    } else {
      paintMark(hudPrev.shownLv);
      if (li.lv === hudPrev.shownLv && (li.cur !== hudPrev.xp || li.need !== hudPrev.need)) {
        if (xpBar) xpBar.style.strokeDashoffset = pctOff;
        if (li.cur > hudPrev.xp) tickNum(xpTxt, hudPrev.xp, li.cur, v => `${v} / ${li.need} XP`, 'xp');
        else { animTok.xp++; if (xpTxt) xpTxt.textContent = `${li.cur} / ${li.need} XP`; }
      }
    }

    /* petali */
    const cPet = $('#cPet'), petN = $('#petN');
    if (cPet) {
      cPet.setAttribute('aria-label', `${s.petals} petali`);
      cPet.title = `${s.petals} petali · spendili nel Negozio di Hana o per pescare carte`;
    }
    if (instant || s.petals < hudPrev.pet) {
      animTok.pet++;
      if (petN) petN.textContent = s.petals;
    } else if (s.petals > hudPrev.pet) {
      const fromP = hudPrev.pet, toP = s.petals, diff = toP - fromP, pTok = ++animTok.pet;
      const go = () => {
        if (animTok.pet !== pTok) return;
        tickNum(petN, fromP, toP, null, 'pet');
        showPlus(cPet, '+' + diff);
      };
      if (opts.fly) setTimeout(go, 420); else go();
    }

    /* serie e stato della fiamma (spenta / accesa / ghiaccio) */
    const sv = A.streakView(), cSt = $('#cSt'), stN = $('#stN');
    const stState = (sv.willFreeze || U.st.frozeDay === k) ? 'ice'
      : (d.min > 0 || d.rest || s.streak.last === k) ? 'on'
      : 'off';
    const dayWord = sv.count === 1 ? 'giorno' : 'giorni';
    const frzWord = s.streak.freezes === 1 ? '1 protezione' : `${s.streak.freezes} protezioni`;
    const stNote = stState === 'ice'
      ? (sv.willFreeze ? 'una protezione coprirà il giorno saltato se studi oggi' : 'una protezione ha salvato la serie oggi')
      : stState === 'on' ? 'attiva oggi' : 'studia oggi per accenderla';
    const stDesc = `Serie: ${sv.count} ${dayWord} · ${stNote} · ${frzWord}`;
    if (cSt) {
      cSt.classList.toggle('st-off', stState === 'off');
      cSt.classList.toggle('st-on', stState === 'on');
      cSt.classList.toggle('st-ice', stState === 'ice');
      cSt.title = stDesc;
      cSt.setAttribute('aria-label', stDesc);
    }
    if (instant || sv.count < hudPrev.st) {
      animTok.st++;
      if (stN) stN.textContent = sv.count;
    } else if (sv.count > hudPrev.st) {
      tickNum(stN, hudPrev.st, sv.count, null, 'st');
      showPlus(cSt, '+' + (sv.count - hudPrev.st));
    }

    /* conto alla rovescia esame / fine piano */
    const n = A.examPassed() ? -1 : A.diffDays(k, A.examDay());
    const cdBox = $('#cdBox'), cdN = $('#cdN'), cdL = $('#cdL');
    const cdFull = n < 0 ? 'Esame concluso'
      : s.settings.exam ? (n === 0 ? 'Oggi è il giorno dell’esame!' : n === 1 ? '1 giorno all’esame' : `${n} giorni all’esame`)
      : (n === 0 ? 'Ultimo giorno del piano' : n === 1 ? '1 giorno a fine piano' : `${n} giorni a fine piano`);
    if (cdN) cdN.textContent = n >= 0 ? String(n) : '—';
    if (cdL) { cdL.textContent = n >= 0 ? 'g' : ''; cdL.hidden = n < 0; }
    if (cdBox) {
      cdBox.title = cdFull;
      cdBox.setAttribute('aria-label', cdFull);
      cdBox.classList.toggle('urgent', n >= 0 && n <= 7);
    }

    /* notifiche su Hana (lettere non lette + traguardi da riscattare) */
    const unread = (A.Letters ? A.Letters.unreadCount() : 0) + (A.achUnclaimedCount ? A.achUnclaimedCount() : 0);
    const mb = $('#mailBadge');
    const badgeChanged = hudPrev.init && unread !== hudPrev.unread;
    if (mb) { mb.textContent = unread > 9 ? '9+' : String(unread); mb.hidden = unread === 0; }
    if (!instant && unread > hudPrev.unread) {
      if (mb) { mb.classList.remove('bounce'); void mb.offsetWidth; mb.classList.add('bounce'); }
      const hTab = $('#tabs a[data-tab="hana"]');
      if (hTab) { hTab.classList.remove('beat'); void hTab.offsetWidth; hTab.classList.add('beat'); }
    }
    if (badgeChanged) movePill(true);

    /* linea del giorno */
    const dl = $('#dayline'), db = $('#dayBar'), dt = $('#dayTxt');
    const pct = tg.min ? Math.min(100, d.min / tg.min * 100) : 100;
    if (db) db.style.width = pct.toFixed(1) + '%';
    if (dl) {
      dl.classList.toggle('full', d.min >= tg.min);
      dl.setAttribute('aria-valuemax', String(tg.min));
      dl.setAttribute('aria-valuenow', String(d.min));
      dl.title = `Oggi: ${d.min} / ${tg.min} min${d.min >= tg.min ? ' · obiettivo raggiunto!' : ''}`;
    }
    if (dt && tg.kind === 'off') dt.textContent = 'giorno libero';
    else if (dt) dt.textContent = `oggi ${d.min}/${tg.min} min`;

    syncAva();
    hudPrev.init = true; hudPrev.lv = li.lv; hudPrev.xp = li.cur; hudPrev.need = li.need;
    hudPrev.pet = s.petals; hudPrev.st = sv.count; hudPrev.unread = unread;
  };

  /* ---------- finestre ---------- */
  let cleanup = null;
  const modal = (html, cls) => {
    if (cleanup) { cleanup(); cleanup = null; }
    if (cls !== 'lvup') lvShowing = null;
    const m = $('#modal');
    const box = $('#modalBox');
    box.className = 'box ' + (cls || '');
    box.innerHTML = `<button class="x" data-act="close" aria-label="Chiudi">×</button>` + html;
    if (cls === 'lvup') box.setAttribute('aria-labelledby', 'lvup-title');
    else box.removeAttribute('aria-labelledby');
    m.hidden = false;
    const f = box.querySelector('input,textarea,button:not(.x)');
    if (f) f.focus();
  };
  const close = (route) => {
    if (U.st.setModalOpen) {
      flushSettingsInputs();
      U.st.setModalOpen = false;
      U.st.pendingImport = null;
      const g = $('.gear');
      if (g) { g.setAttribute('aria-expanded', 'false'); g.setAttribute('aria-current', U.st.route === 'opzioni' ? 'page' : 'false'); }
    }
    if (cleanup) { cleanup(); cleanup = null; }
    const wasLv = lvShowing; lvShowing = null;
    $('#modal').hidden = true;
    if (route && location.hash !== route) location.hash = route;
    else render();
    if (wasLv) {
      if (!route) restoreLevelFocus(wasLv.source);
      afterLv(wasLv);
    }
    if (lvQueue.length) setTimeout(() => showLv(), reduceMotion() ? 0 : 260);
  };

  /* ---------- emblema, livelli e titoli (motore grafico in js/ui/sakura.js) ---------- */
  const sakuraRanks = A.Sakura.ranks;
  const emb = A.Sakura.emb;
  const paintSakura = A.Sakura.paint;
  const levelArt = A.Sakura.levelArt;
  const filmArt = A.Sakura.filmArt;
  function startFilm(rank, level = rank.from) {
    const box = $('#modalBox'), canvas = box.querySelector('.sk-cinema canvas');
    if (!canvas || !canvas.getContext) return;
    cleanup = A.Sakura.cinema(canvas, box.querySelector('.sk-line'), sakuraRanks.indexOf(rank), level);
  }

  const petRow = p => p ? `<p class="lvup-rw"><svg class="ic pink" aria-hidden="true"><use href="#petal"/></svg>+${p} petali</p>` : '';
  const restoreLevelFocus = source => {
    const act = source?.dataset?.act;
    const target = source?.isConnected && !source.closest('#modal') && source !== document.body ? source
      : act && Array.from(document.querySelectorAll('#view [data-act]')).find(el => el.dataset.act === act && el.dataset.arg === source.dataset.arg);
    (target || $('#lvBox')).focus({ preventScroll: true });
  };

  const showLv = () => {
    if (lvShowing || !lvQueue.length || !$('#modal').hidden || A.Rel.active) return;
    const e = lvQueue.shift();
    let html, kind, lv = e.level;
    const promotion = e.type === 'level' && e.tierUp;
    if (e.type === 'level') {
      const nd = e.need;
      const missing = nd ? A.titleMissing(nd) : [];
      kind = e.tierUp ? 'tier' : 'level';
      html = `${promotion ? filmArt(e.tierUp) : levelArt(e.level, { motion: kind })}
        ${e.tierUp ? `<p class="lvup-kicker">${esc(e.tierUp.n)}</p>` : ''}
        <h2 id="lvup-title">Livello ${e.level}!</h2>
        ${petRow(e.p)}
        ${missing.length ? `<div class="lvup-note"><strong>Per il titolo «${esc(nd.n)}»</strong>
          <span>${esc(nd.what)} · ${nd.st} ${nd.st === 1 ? 'stella' : 'stelle'}</span></div>
          <div class="lvup-actions"><button class="btn" data-act="lvtopic" data-arg="${esc(missing.join(','))}">${missing.length === 1 ? 'Vai all’argomento' : 'Vai agli argomenti'}</button><button class="btn ghost" data-act="close">Continua</button></div>`
          : '<div class="lvup-actions"><button class="btn" data-act="close">Continua</button></div>'}`;
    } else if (e.type === 'title') {
      const t = e.t;
      lv = t.lv;
      kind = 'title';
      html = `${levelArt(lv, { mark: stars(t.st), motion: kind })}
        <p class="lvup-kicker">Titolo sbloccato</p><h2 id="lvup-title">${esc(t.n)}</h2>
        ${petRow(e.p)}
        <div class="lvup-note"><strong>Livello ${t.lv} · ${t.st} ${t.st === 1 ? 'stella' : 'stelle'}</strong>
          <span>${esc(t.what)}</span></div>
        <div class="lvup-actions"><button class="btn" data-act="lvtess" data-arg="${t.lv}">Vedi la tessera</button><button class="btn ghost" data-act="close">Continua</button></div>`;
    } else {
      const group = A.GROUPS.find(g => g.id === e.group);
      const complete = e.parts.length === A.GROUPS.length;
      kind = complete ? 'complete' : 'join';
      html = `${levelArt(e.level, { parts: e.parts, joining: e.group, motion: kind })}
        <p class="lvup-kicker">${e.parts.length} petali dello stemma su ${A.GROUPS.length}</p>
        <h2 id="lvup-title">${complete ? 'Sakura completo!' : 'Un nuovo petalo si illumina'}</h2>
        <div class="lvup-note"><strong>${esc(group.n)}</strong><span>Boss sconfitto · ${esc(group.boss)}</span></div>
        <div class="lvup-actions"><button class="btn" data-act="lvtess">Vedi l’emblema</button><button class="btn ghost" data-act="close">Continua</button></div>`;
    }
    modal(html, 'lvup');
    if (promotion) startFilm(e.tierUp, e.level);
    else paintSakura($('#modalBox'));
    $('#modalBox').dataset.reveal = kind;
    lvShowing = e;
    if (e.type === 'level' && !promotion) sfx('level');
    if (A.Hana && A.Hana.emote) { A.Hana.emote('✦', 'gold'); A.Hana.react('joy'); }
  };
  const afterLv = e => {
    if (e.type === 'level') {
      if (lvQueue.some(x => x.type === 'title')) return; // parla la scheda del titolo
      const need = e.need && A.titleMissing(e.need).length;
      A.Dlg.vars.level = e.level; A.Dlg.vars.title = need ? e.need.n : A.title();
      if (!need && e.tierUp && e.level === e.tierUp.from) say(['proud|' + e.tierUp.line]);
      else say(A.pick(need ? A.LINES.levelup_need : A.LINES.levelup));
    } else if (e.type === 'title') {
      A.Dlg.vars.title = e.t.n;
      say(A.pick(A.LINES.title));
    }
  };

  /* ---------- timer di focus ---------- */
  let tickT = null;
  const remaining = () => { const s = S().session; const now = s.pausedAt || Date.now(); return s.dur - (now - s.start - s.paused); };
  const fmt = ms => { const t = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, p = n => String(n).padStart(2, '0'); return h ? `${h}:${p(m)}:${p(t % 60)}` : `${p(m)}:${p(t % 60)}`; };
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
    S().session = { mode, dur: min * 60000, start: Date.now(), paused: 0, pausedAt: null, topic: topic?.n || '', topicId: topic?.id || '', mid: 0 };
    if (mode !== 'break' && h >= 5 && h < 11) A.emit('early');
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
    sceneLayout(false);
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
    sceneLayout(S().settings.compact);
    document.title = 'ASD Quest con Hana';
  };
  const complete = () => {
    const s = S().session; if (!s) return;
    S().session = null; A.save(); stopTimerUI(); sfx('done');
    if (s.mode === 'break') { A.finishBreak(); flush(); say(A.LINES.brk_end, { choices: [{ label: 'Altra sessione', fn: () => startSession(S().settings.focus) }, { label: 'Basta per oggi', fn: () => say('calm|Ottimo lavoro oggi. Riposa bene, {name}.') }] }); render(); return; }
    const min = Math.round(s.dur / 60000);
    const res = A.finishSession(min, { early: s.early, topic: s.topic, topicId: s.topicId, mode: s.mode });
    const extra = flush();
    if (s.mode === 'five') {
      say(A.LINES.five_end.concat(extra), { choices: [{ label: 'Continuo per 20 minuti', fn: () => startSession(20) }, { label: 'Mi fermo qui', fn: () => say('calm|Va benissimo. 5 minuti sono 5 minuti in più di zero.') }] });
      render(); return;
    }
    A.Dlg.vars.min = min;
    A.Rel.last = { min, mode: s.mode };
    const dir = A.Rel.direct('after', { min, mode: s.mode });
    const lines = [A.Rel.sessionEndLine(min, s.mode)];
    if (res.hitTarget) lines.push(A.pick(A.LINES.target));
    if (res.overCap) lines.push(A.pick(A.LINES.over));
    const late = dir.kind === 'novelty' ? dir.lines : [];
    say(lines.concat(extra, late), storyChoices(dir));
    rewardModal(res);
  };
  const rewardModal = res => {
    modal(`
      <h2>Sessione completata</h2>
      ${tiles([[res.min, 'minuti', 'teal'], ['+' + res.xp, 'XP'], ['+' + res.p, 'petali', 'pink'], ['+' + res.bond, 'affinità', 'gold']])}
      ${res.exam ? `<button class="btn soft wide" data-act="examlog" data-arg="${S().exams.indexOf(res.exam)}">Annota punteggio ed errori</button>` :
        `<div class="study-block" id="reflection"><label class="field">Cosa hai completato?<select id="resultTopic">${topicOptions(res.log.topicId)}</select></label>
        <div class="row">${[1,2,3].map(n => `<button class="chip" data-act="outcome" data-arg="${n}">${LV_SHORT[n]}</button>`).join('')}</div>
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
    S().session = null; A.save(); stopTimerUI();
    if (s.mode !== 'break' && el >= 1) {
      A.finishSession(el, { partial: true, early: s.early, topic: s.topic, topicId: s.topicId, mode: s.mode });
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

  const resolvedTheme = () => {
    const t = S().settings.theme;
    if (t === 'light' || t === 'dark') return t;
    return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  };
  let resetParallax = () => {};
  /* tema e quantità di movimento scelti in Impostazioni › Aspetto (data-theme e data-motion su <html>) */
  const applyTheme = () => {
    const root = document.documentElement, t = S().settings.theme;
    if (root && root.dataset) {
      if (t === 'light' || t === 'dark') root.dataset.theme = t;
      else delete root.dataset.theme;
      root.dataset.motion = S().settings.motion || 'full';
    }
    if (!fullMotion()) resetParallax();
    const dark = resolvedTheme() === 'dark';
    const ic = $('#themeIc'), btn = $('#themeBtn');
    if (ic) ic.setAttribute('href', dark ? '#i-moon' : '#i-sun');
    if (btn) {
      btn.setAttribute('aria-label', dark ? 'Passa al tema chiaro' : 'Passa al tema scuro');
      btn.title = dark ? 'Tema scuro · passa al tema chiaro' : 'Tema chiaro · passa al tema scuro';
    }
  };
  const { openLetter, drawThumbs, skButton } = U.hana;
  const { moodGo, tools, breathe, TPL } = U.rifugio;
  const { SET_TABS, requestPersist, flashSaved, importPreviewHTML, openSettings, refreshDataPane, examHintText, syncSettingsVisuals, applySetting, flushSettingsInputs, stageImport, profileError, afterStateReplace, readImportFile } = U.settings;
  const vOggi = U.views.oggi, vPercorso = U.views.percorso, vCarte = U.views.carte, vRifugio = U.views.rifugio, vHana = U.views.hana, vOpzioni = U.views.opzioni;
  const VIEWS = {
    oggi: vOggi, percorso: () => vPercorso(), mappa: () => vPercorso('piano'), argomenti: () => vPercorso('argomenti'),
    carte: vCarte, rifugio: vRifugio,
    hana: () => vHana(), relazione: () => vHana('relazione'), posta: () => vHana('posta'), stile: () => vHana('stile'), guardaroba: () => vHana('stile'), traguardi: () => vHana('traguardi'), tessera: () => vHana('tessera'),
    opzioni: vOpzioni
  };
  const TAB = {
    oggi: 'oggi', percorso: 'percorso', mappa: 'percorso', argomenti: 'percorso',
    carte: 'carte', rifugio: 'rifugio',
    hana: 'hana', relazione: 'hana', posta: 'hana', stile: 'hana', guardaroba: 'hana', traguardi: 'hana', tessera: 'hana'
  };
  
  const render = () => {
    let h = location.hash.slice(1);
    if (!VIEWS[h]) h = 'oggi';
    const sel = $('#topicSel');
    const keep = sel && sel.dataset.day === A.today() && sel.value !== sel.dataset.auto ? sel.value : null;
    const nextTab = TAB[h] || null;
    const tabChanged = U.st.prevTab !== null && nextTab !== U.st.prevTab;
    if (h !== U.st.route && h === 'tessera' && !U.st.focusTessera) { U.st.skGallery=false; U.st.skTab='titles'; }
    U.st.route = h; U.st.prevTab = nextTab;
    document.querySelectorAll('#tabs a').forEach(a => a.setAttribute('aria-current', a.dataset.tab === nextTab ? 'page' : 'false'));
    $('.gear').setAttribute('aria-current', (h === 'opzioni' || U.st.setModalOpen) ? 'page' : 'false');
    if (h !== 'argomenti') U.st.hiTopics = null;
    $('#view').innerHTML = VIEWS[h]();
    if (nextTab === 'hana' && U.st.hanaSub === 'tessera') paintSakura($('#view'));
    if (h === 'tessera' && U.st.focusTessera) {
      U.st.pendingStamp = null;
      U.st.focusTessera = false;
      $('#tessera-title').focus({ preventScroll: true });
    }
    if (tabChanged && !reduceMotion()) {
      const v = $('#view');
      v.classList.remove('view-in'); void v.offsetWidth; v.classList.add('view-in');
    }
    if (keep != null && $('#topicSel') && (!keep || A.allTopics().some(t => t.id === keep))) $('#topicSel').value = keep;
    /* dopo il ritorno in cima del cambio di pagina, porta in vista l'argomento indicato */
    if (h === 'argomenti' && U.st.hiTopics && !U.st.hiTopics.scrolled) setTimeout(() => {
      if (!U.st.hiTopics || U.st.hiTopics.scrolled) return;
      const hl = document.querySelector('.topics li.hi');
      if (hl && typeof hl.scrollIntoView === 'function') {
        U.st.hiTopics.scrolled = true;
        hl.querySelector('button')?.focus({ preventScroll: true });
        hl.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' });
      }
    }, 150);
    topicLabel();
    if (nextTab === 'hana' && U.st.hanaSub === 'stile') drawThumbs();
    hud();
    movePill(!tabChanged);
    if (tabChanged && nextTab && !reduceMotion()) {
      const act = $('#tabs a[aria-current="page"]');
      if (act) { act.classList.remove('pop-ic'); void act.offsetWidth; act.classList.add('pop-ic'); }
    }
  };
  const topicLabel = () => { const sel = $('#topicSel'), l = $('#topicLbl'); if (sel && l) l.textContent = sel.value || 'nessuno'; };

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
  const sceneLayout = compact => {
    const st = $('#stage'), btn = $('#shrink');
    const mini = !!compact && !S().session && typeof matchMedia === 'function' && matchMedia('(max-width:767px)').matches;
    st.classList.toggle('compact', mini);
    if (A.Hana?.mesh) { if (mini) A.Hana.mesh.pause(); else A.Hana.mesh.resume(); }
    btn.setAttribute('aria-expanded', String(!mini));
    btn.setAttribute('aria-label', mini ? 'Mostra il dialogo con Hana' : 'Riduci la scena');
    btn.hidden = !!S().session;
  };
  const toStage = () => { sceneLayout(false); window.scrollTo(0,0); };
  /* scelte da offrire a fine sessione secondo la Regia: 1. scena -> 2. promessa -> 3. iniziativa + appuntamento */
  const storyChoices = dir => {
    const ch = [], d = dir || A.Rel.direct('after');
    if (d.kind === 'scene' && d.scene) ch.push({ label: '♥ Hana vuole dirti una cosa', fn: () => { close(); toStage(); A.Rel.play(d.scene); } });
    else if (d.kind === 'promise' && d.scene) ch.push({ label: `♥ Promessa: ${d.scene.t}`, fn: () => { close(); toStage(); A.Rel.play(d.scene, { done: () => say('happy|Allora, come vuoi proseguire?', { choices: startChoices() }) }); } });
    else if (d.kind === 'initiative' && d.scene) ch.push({ label: `♥ ${d.scene.t}`, fn: () => { close(); toStage(); A.Rel.play(d.scene, { done: () => say('happy|Grazie per la pausa! Torniamo a noi quando vuoi.', { choices: startChoices() }) }); } });
    if (A.Rel.canDate()) ch.push({ label: '♥ Esci con Hana', fn: () => { close(); toStage(); A.Rel.date(); } });
    return ch.length ? { choices: ch } : undefined;
  };
  const answered = (q, val) => {
    const l = A.Rel.answer(q, val);
    const fu = A.Rel.questionFollowUp ? A.Rel.questionFollowUp(q, val) : null;
    if (fu && fu.ch.length) {
      say(l.concat(flush(), fu.lines), {
        choices: fu.ch.map(x => ({
          label: x.label,
          fn: () => {
            const res = x.run();
            say(res.concat(flush()), { choices: startChoices() });
            render();
          }
        }))
      });
    } else {
      say(l.concat(flush()), { choices: startChoices() });
    }
    render();
  };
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
    const dir = A.Rel.direct('open');
    /* Priorità 1: scena della storia in scadenza (nessun evento casuale viene bruciato) */
    if (dir.kind === 'scene') {
      A.Rel.play(dir.scene, { done: () => say('happy|Allora, studiamo un po\'?', { choices: startChoices() }) });
      return;
    }
    const op = dir.opening || { lines: [], absent: 0, checkAbsence: 0 };
    const sv = A.streakView(), p = A.phaseOf(k);
    if (dir.kind === 'absence' && op.checkAbsence) {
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
    /* Priorità 2 (promessa pronta) o Priorità 3 (iniziativa di Hana) */
    if ((dir.kind === 'promise' || dir.kind === 'initiative') && dir.scene) {
      if (!s.seen[p.id]) { s.seen[p.id] = k; A.save(); }
      A.Rel.play(dir.scene, { done: () => say('happy|Allora, partiamo quando vuoi!', { choices: startChoices() }) });
      return;
    }
    const lines = op.lines.slice();
    /* Priorità 3 (evento giornaliero): si registra come mostrato solo adesso che va davvero a schermo */
    if (dir.kind === 'event' && dir.event) {
      dir.event.commit();
      lines.push(...dir.event.lines);
    }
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

  /* ---------- sessioni e registro Moodle ---------- */
  const studyHistory = () => {
    const rows = S().sessions.map(x => `<article><b>${esc(topicName(x.topicId))}</b>
      <p class="small">${A.fmtD(x.day)} · ${x.min} min · ${x.mode === 'exam' ? 'Moodle' : x.result ? LV_SHORT[x.result] : x.mode === 'five' ? 'Solo 5 minuti' : 'Focus'}${x.partial ? ' · interrotta' : ''}</p></article>`);
    modal(`<h2>Sessioni di studio</h2><p class="small">Le ultime 300 sessioni, dalla più recente.</p>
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
      modal(`<h2>Registro Moodle</h2>
        <p class="small">Le simulazioni a tempo vengono registrate qui. Aggiungi a mano il voto e gli esercizi da rifare.</p>
        <button class="btn soft" data-act="manualexam">Aggiungi una prova svolta</button>
        ${pending.length ? `<h3>Da correggere · ${pending.length}</h3><div class="study-list">${pending.map(x => errorRow(x.e,x.i,x.j)).join('')}</div>` : ''}
        <h3>Prove · ${exams.length}</h3><div class="study-list">${exams.map((x,i) => `<button class="btn soft" data-act="examlog" data-arg="${i}">
          ${A.fmtD(x.day)} · ${x.min} min · ${esc(x.score || 'Voto da inserire')} · ${x.errors.length} errori</button>`).reverse().join('') || '<p>Nessuna prova registrata.</p>'}</div>`);
      return;
    }
    const exam = exams[id], day = A.addDays(exam.day, 1);
    modal(`<button class="link log-back" data-act="examlog">← Tutte le prove</button>
      <h2>Moodle · ${A.fmtD(exam.day)} · ${exam.min} min</h2>
      <form class="row" data-form="score" data-index="${id}">
        <label class="field">Punteggio<input name="mark" placeholder="Es. 24/30" maxlength="24" value="${esc(exam.score)}"></label>
        <button class="btn soft">Salva voto</button></form>
      <div class="study-list">${exam.errors.map((e,j) => errorRow(e,id,j)).join('')}</div>
      <form class="form study-block" data-form="mistake" data-index="${id}">
        <h3>Aggiungi un errore</h3>
        <label class="field">Argomento<select name="subject" required>${topicOptions('')}</select></label>
        <label class="field">Causa<select name="cause">${A.ERROR_CAUSES.map(v => `<option>${esc(v)}</option>`).join('')}</select></label>
        <label class="field">Esercizio da rifare<textarea name="task" required maxlength="250" rows="2" placeholder="Es. Esercizio 3, ricostruire la rotazione AVL"></textarea></label>
        <label class="field">Quando riprovare<input name="due" type="date" required value="${day < A.today() ? A.today() : day}"></label>
        <button class="btn">Salva errore</button></form>`);
  };
  const saveLog = id => {
    if (!A.saveStatus.ok) toast(`<b>Salvataggio non riuscito</b><span>${esc(A.saveStatus.err)}</span>`);
    examLog(id); render();
  };

  /* ---------- quiz di ripasso ---------- */
  let quiz = null;
  const library = (id = '') => {
    const ids = A.cardsFor(id), cards = ids.map(x => A.CARDS.find(c => c.id === x));
    const scheduled = ids.filter(x => S().review[x]).length;
    modal(`<h2>Domande del corso</h2>
      <label class="field">Argomento<select id="courseTopic">${topicOptions(id, 'Tutto il corso')}</select></label>
      <p class="small">${ids.length} domande · ${scheduled} programmate. La pratica libera lascia invariati XP e scadenze.</p>
      ${ids.length ? `<div class="row"><button class="btn" data-act="practice" data-arg="${esc(id)}">Pratica libera</button>
        ${scheduled < ids.length ? `<button class="btn soft" data-act="schedule" data-arg="${esc(id)}">Programma le nuove · ${ids.length-scheduled}</button>` : ''}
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
      const remaining = A.dueCards().length;
      const recap = quiz.extra ? 'Pratica libera completata. Le scadenze e i punti restano invariati.' :
        `Ancora da ripassare oggi · ${remaining}. Le risposte «Non sapevo» tornano subito, quelle «Quasi» domani.`;
      const dates = quiz.extra ? '' : quiz.ids.map(id => {
        const c = A.CARDS.find(x => x.id === id), due = S().review[id]?.due;
        return due ? `<li>${esc(c.n)} · ${due <= A.today() ? 'oggi' : A.fmtD(due)}</li>` : '';
      }).join('');
      modal(`<h2>Ripasso finito</h2>${tiles([[quiz.ok + '/' + quiz.ids.length, 'sapute', 'teal']])}<p>${recap}</p>
        ${quiz.missed.length ? `<button class="btn wide" data-act="retryquiz">Riprova gli errori · ${quiz.missed.length}</button>` : ''}
        ${!quiz.extra && remaining > quiz.missed.length ? '<button class="btn soft wide" data-act="quiz">Continua il ripasso</button>' : ''}
        ${dates ? `<details class="study-block"><summary>Prossime scadenze</summary><ul>${dates}</ul></details>` : ''}
        <button class="btn ghost wide" data-act="close">Chiudi</button>`);
      say([quiz.ok === quiz.ids.length ? 'proud|Tutte giuste! La tua memoria è un heap ben bilanciato.' : 'happy|Ottimo ripasso. Hai trovato i punti su cui tornare!'].concat(quiz.extra ? [] : A.Rel.afterQuiz(quiz.ids.length)));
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
    archive: () => {
      const old = A.previousCampaign();
      if (!old) return;
      try { downloadJSON(JSON.stringify(old), 'asd-quest-campagna-' + (old.settings.exam || A.PLAN_END) + '.json'); }
      catch { toast('<b>Download non riuscito</b>'); }
    },
    close,
    theme: (a, b) => {
      S().settings.theme = resolvedTheme() === 'dark' ? 'light' : 'dark';
      A.save();
      if (b && !reduceMotion()) {
        b.classList.remove('spin');
        void b.offsetWidth;
        b.classList.add('spin');
        setTimeout(() => b.classList.remove('spin'), 400);
      }
      applyTheme();
      syncSettingsVisuals();
      if (U.st.route === 'opzioni' && !U.st.setModalOpen) render();
    },
    settings: tab => openSettings(tab),
    settab: tab => {
      if (!SET_TABS.some(t => t[0] === tab)) return;
      flushSettingsInputs();
      U.st.setTab = tab;
      const sh = $('#settingsShell'); if (!sh) return;
      sh.querySelectorAll('.set-item').forEach(b => {
        const on = b.dataset.arg === tab;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', String(on));
      });
      sh.querySelectorAll('.set-pane').forEach(p => { p.hidden = p.dataset.pane !== tab; });
      if (tab === 'dati') refreshDataPane();
      const sm = sh.querySelector('.set-main'); if (sm) sm.scrollTop = 0;
    },
    setval: arg => {
      const i = String(arg || '').indexOf(':');
      if (i < 1) return;
      applySetting(arg.slice(0, i), arg.slice(i + 1));
    },
    exercise: id => {
      const item = A.Rel.exerciseFor();
      if (!item || id !== item.i + ':' + item.j) return render();
      toStage();
      if (A.Rel.active) return toast('<b>Concludi prima il dialogo con Hana</b>');
      const group = A.TOPICS.find(t => t.id === item.e.topicId).g;
      const p = A.Rel.promiseOf(group === 'graph' ? 'graphs_review' : 'avl_teach');
      const due = p && ['pending','postponed'].includes(p.status) && p.when.afterDay <= A.today();
      A.Rel.play({ ...A.exerciseScene(item, due ? p : null), id: 'exercise', noSeen: true, promise: true });
    },
    oral: () => modal(`<p class="kicker">La Quercia Sbilanciata · orale facoltativo</p>
      <h2>Ribilancia l’AVL</h2><p>Inserisci in ordine <b>30, 10, 20</b> in un AVL vuoto. Disegna l’albero e spiega a voce quale nodo si sbilancia e perché la rotazione conserva l’ordine delle chiavi.</p>
      <p class="small">Nessuna registrazione. Stelle e vittorie restano invariate.</p>
      <p>Quali rotazioni hai scelto?</p>
      <button class="btn soft wide" data-act="rotation" data-arg="r">Solo a destra su 30</button>
      <button class="btn soft wide" data-act="rotation" data-arg="lr">Sinistra su 10, poi destra su 30</button>
      <button class="btn soft wide" data-act="rotation" data-arg="rl">Destra su 10, poi sinistra su 30</button>`),
    rotation: choice => {
      const ok = choice === 'lr';
      if (!ok && !A.recordOral('rotation')) return profileError();
      modal(`<p class="kicker">La Quercia Sbilanciata · verifica</p>
        <h2>${ok ? 'Rotazione corretta' : 'Rivediamo il caso sinistra-destra'}</h2>
        <p>30 ha a sinistra 10, che ha a destra 20. Il dislivello di 30 è due. Ruota a sinistra su 10 e poi a destra su 30.</p>
        <pre class="avl-tree" aria-label="Radice 20, figlio sinistro 10, figlio destro 30">    20
   /  \\
 10    30</pre>
        <p>Ora i sottoalberi hanno la stessa altezza. La visita in ordine resta 10, 20, 30, quindi la proprietà di ricerca è salva.</p>
        ${ok ? `<p>Hai spiegato sia il bilanciamento sia l’ordine?</p>
          <button class="btn wide" data-act="oralresult" data-arg="done">Sì, ho spiegato entrambi</button>
          <button class="btn soft wide" data-act="oralresult" data-arg="explanation">Riprendo la spiegazione domani</button>` :
          '<p>Domani ritroverai l’ordine delle rotazioni in Oggi.</p><button class="btn wide" data-act="close">Chiudi</button>'}`);
    },
    oralresult: result => {
      if (!A.recordOral(result)) return profileError();
      close(); toast(result === 'done' ? '<b>Prova completata</b>' : '<b>Ripasso previsto per domani</b>');
    },
    introduce: () => { toStage(); onboard(); },
    start: m => { close(); startSession(+m || S().settings.focus); },
    five: () => { close(); startSession(5, 'five'); },
    startbreak: () => { close(); startSession(S().settings.brk, 'break'); },
    dur: m => { S().settings.focus = +m; A.save(); render(); },
    cfilter: k => { U.st.cardFilter = k; render(); },
    mfilter: k => { U.st.mailFilter = k; render(); },
    hsub: k => {
      U.st.hanaSub = k;
      if (k === 'tessera') U.st.skGallery=false;
      if (location.hash === '#' + k) render();
      else location.hash = '#' + k;
    },
    afilter: k => { U.st.achFilter = k; render(); },
    claimach: id => {
      const a = A.claimAch(id); if (!a) return;
      U.st.justClaimed.add(id);
      setTimeout(() => { U.st.justClaimed.delete(id); }, 1300);
      sfx('level'); burst();
      const expr = a.tier === 'hana' ? 'love' : 'proud';
      say([`${expr}|${a.hana || `Traguardo «${a.n}» riscattato! Grande, {nick}!`}`].concat(flush()));
      render();
    },
    claimallach: () => {
      const list = A.claimAllAch(); if (!list.length) return;
      list.forEach(a => U.st.justClaimed.add(a.id));
      setTimeout(() => { list.forEach(a => U.st.justClaimed.delete(a.id)); }, 1300);
      sfx('level'); burst();
      say([`proud|Hai riscattato ${list.length} traguardi in un colpo solo! Sono fierissima di te, {nick}.`].concat(flush()));
      render();
    },
    exam: m => { if (!$('#modal').hidden) close(); startSession(+m, 'exam'); },
    date: () => { toStage(); if (!A.Rel.date(() => say('happy|Grazie per oggi. Torniamo ai libri, quando vuoi.', { choices: startChoices() }))) say('normal|Prima raggiungiamo l’obiettivo di oggi, poi usciamo. Promesso.'); },
    promise: id => {
      const p = A.Rel.promiseOf && A.Rel.promiseOf(id);
      if (!p) return;
      toStage();
      A.Rel.play(A.Rel.promiseScene(p), { done: () => { render(); say('happy|Allora, come vuoi proseguire?', { choices: startChoices() }); } });
    },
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
    legacydownload: () => downloadJSON(S().legacyRaw, 'asd-quest-originale.json'),
    history: studyHistory,
    examlog: id => examLog(id),
    manualexam: () => modal(`<h2>Prova svolta</h2><p class="small">L’inserimento manuale non assegna minuti o premi.</p>
      <form class="form" data-form="manualexam">
      <label class="field">Data<input name="day" type="date" required max="${A.today()}" value="${A.today()}"></label>
      <label class="field">Minuti impiegati<input name="minutes" type="number" min="1" max="480" required value="150"></label>
      <button class="btn">Registra la prova</button></form>`),
    attempt: arg => {
      const [i,j,solved] = arg.split(':').map(Number);
      A.retryMistake(i,j,!!solved);
      saveLog($('#modalBox form[data-form="score"]') ? i : undefined);
    },
    outcome: n => {
      const log = S().sessions[0], id = $('#resultTopic')?.value;
      if (!id || !log) { $('#resultTopic')?.focus(); return; }
      log.topicId = id; log.result = +n;
      if ((S().topics[id] || 0) < +n) ACT.star(id + ':' + n);
      else A.save();
      $('#reflection').textContent = (A.saveStatus.ok ? 'Registrato · ' : 'Salvataggio non riuscito · ') + topicName(id) + ' · ' + LV_SHORT[+n];
    },
    library: id => library(id),
    schedule: id => { A.schedule(A.cardsFor(id)); library(id); render(); },
    practice: id => startQuiz(A.cardsFor(id), true),
    topicdue: id => startQuiz(A.dueCards().filter(x => A.cardsFor(id).includes(x))),
    dueone: id => startQuiz(A.dueCards().filter(x => x === id)),
    retryquiz: () => startQuiz(quiz.missed.slice(), quiz.extra),
    quiz: () => startQuiz(),
    reveal: () => showQuiz(true),
    grade: g => {
      const id = quiz.ids[quiz.i];
      if (!id) return;
      if (!quiz.extra) A.answer(id, +g);
      if (+g === 2) quiz.ok++;
      if (+g === 0) quiz.missed.push(id);
      if (A.Hana && A.Hana.react) A.Hana.react(+g === 2 ? 'right' : +g === 0 ? 'wrong' : 'nod');
      quiz.i++; flush(); showQuiz();
    },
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
    tfilter: k => { U.st.topicFilter = k; render(); },
    lvtess: lv => { U.st.skGallery = false; U.st.skTab = lv ? 'all' : 'bosses'; U.st.pendingStamp = Number(lv) || null; U.st.focusTessera = true; close('#tessera'); },
    skpause: (_, button) => {
      U.st.skPaused = !U.st.skPaused;
      button.closest('.sk-hero').dataset.paused = String(U.st.skPaused);
      button.textContent = U.st.skPaused ? 'Riprendi bagliore' : 'Pausa bagliore';
    },
    sktab: key => {
      U.st.skTab = key;
      render();
      $(`[data-act="sktab"][data-arg="${key === 'all' ? 'titles' : key}"]`)?.focus({preventScroll:true});
    },
    skgallery: key => {
      U.st.skGallery = key === 'all';
      U.st.pickedRank = null;
      render();
      $('#tessera-title')?.focus();
    },
    skpick: lv => {
      U.st.pickedRank = Number(lv);
      render();
      $('.sk-item[aria-pressed="true"]')?.focus({preventScroll:true});
    },
    skboss: key => {
      U.st.pickedBoss = key;
      render();
      $('.sk-boss[aria-pressed="true"]')?.focus({preventScroll:true});
    },
    skreplay: lv => {
      const rank = sakuraRanks.find(r => r.from === Number(lv));
      if (!rank || rank.from > A.levelInfo().lv || !fullMotion()) return;
      modal(`${filmArt(rank)}
        <p class="lvup-kicker">Livello ${rank.from} · Replica</p>
        <h2 id="lvup-title">${esc(rank.n)}</h2>
        <div class="lvup-actions">${skButton('skreplay',rank.from,'↻ Rivedi','btn ghost')}<button class="btn" data-act="close">Chiudi</button></div>`, 'lvup');
      startFilm(rank);
    },

    lvtopic: ids => {
      U.st.hiTopics = String(ids || '').split(',').filter(Boolean);
      U.st.topicFilter = 'all';
      if ($('#modal').hidden) location.hash = '#argomenti';
      else close('#argomenti');
    },
    claim: id => {
      const p = A.phases().find(x => x.id === id), r = A.claimChapter(p);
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
      U.st.moodReply = k;
      say(m.say.concat(ex), { choices: [{ label: m.btn, fn: () => moodGo(k) }, { label: 'Più tardi', fn: () => { U.st.moodReply = null; render(); say('normal|Va bene. Io sono qui quando vuoi.'); } }] });
      render();
    },
    moodgo: k => moodGo(k),
    simtoggle: () => { U.st.simOpen = !U.st.simOpen; render(); },
    wday: x => {
      const k = A.today(), d = S().days[x], tg = A.target(x).min, m = d ? d.min : 0;
      const nm = A.fmtD(x, { weekday: 'long' }), N = nm.charAt(0).toUpperCase() + nm.slice(1);
      if (A.offDay(x)) say(`calm|${N} è un giorno libero. La serie è al sicuro.`);
      else if (x > k) say(`normal|${N}: ancora tutto da scrivere. Ci vediamo lì.`);
      else if (d && d.rest) say(`calm|${N}: giorno di riposo. Anche quello fa parte del piano.`);
      else if (x === k) say(m >= tg ? `proud|Oggi: ${m} minuti su ${tg}. Obiettivo fatto!` : `focus|Oggi: ${m} minuti su ${tg}. Ne mancano ${tg - m}.`);
      else say(m ? `${m >= tg ? 'proud' : 'normal'}|${N}: ${m} minuti su ${tg}.` : `calm|${N}: niente studio. Si riparte, senza sensi di colpa.`);
    },
    toreply: () => { const rb = $('#modalBox').querySelector('.reply-box'); if (rb) rb.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
    moodlater: () => { U.st.moodReply = null; render(); say('normal|Va bene. Io sono qui quando vuoi.'); },
    tool: id => tools[id](),
    bmode: (m, b) => { U.st.bMode = m; b.parentNode.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b)); },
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
    burn: () => modal(`<h2>Bruciato</h2><div class="burn" aria-hidden="true"></div><p>Il testo non è stato salvato.</p>
      <h3>Inizia la prova Moodle</h3>${examDurations()}<button class="btn ghost" data-act="close">Chiudi</button>`),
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
    progressfile: () => {
      const file = A.exportBackup('progress');
      try { downloadJSON(file.json, file.filename); }
      catch { toast('<b>Download non riuscito</b>'); }
    },
    erase: () => {
      close();
      modal(`<h2>Eliminare tutti i dati locali?</h2>
        <p>Perderai profilo, Rifugio, progressi, copie di sicurezza, campagna precedente e metadati in questo browser. L’operazione è irreversibile. Eventuali file già scaricati restano sul dispositivo.</p>
        <form class="form" data-form="erase"><label>Scrivi ELIMINA per confermare
          <input name="confirmErase" required pattern="ELIMINA" autocomplete="off"></label>
          <button class="btn danger">Elimina definitivamente</button></form>
        <button class="btn ghost" data-act="close">Annulla</button>`);
    },
    downloadsave: () => {
      const pack = A.exportBackup();
      requestPersist();
      try { downloadJSON(pack.json, pack.filename); }
      catch { toast('<b>Download non riuscito</b><span>Usa la copia del codice del profilo.</span>'); return; }
      U.st.exportFlash = 'dl';
      refreshDataPane();
      setTimeout(() => { if (U.st.exportFlash === 'dl') { U.st.exportFlash = null; refreshDataPane(); } }, 2000);
      flashSaved('Backup scaricato');
      toast(`<b>Salvataggio esportato</b><span>${esc(pack.filename)}</span>`);
    },
    sharesave: () => {
      const pack = A.exportBackup();
      requestPersist();
      try {
        const file = typeof File === 'function' ? new File([pack.json], pack.filename, { type: 'application/json' }) : null;
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ title: 'Salvataggio ASD Quest', text: 'Backup dei progressi di ASD Quest con Hana', files: [file] }).catch(() => {});
        } else if (navigator.share) {
          navigator.share({ title: 'Salvataggio ASD Quest', text: pack.json }).catch(() => {});
        }
      } catch (e) { /* annullato */ }
      refreshDataPane();
    },
    export: () => {
      const pack = A.exportBackup();
      const done = (selectFallback) => {
        U.st.exportFlash = 'cp';
        refreshDataPane();
        if (selectFallback) {
          const io = $('#ioBox');
          if (io) { io.value = pack.json; const det = io.closest('details'); if (det) det.open = true; io.select(); }
        }
        setTimeout(() => { if (U.st.exportFlash === 'cp') { U.st.exportFlash = null; refreshDataPane(); } }, 2000);
        flashSaved('Codice copiato');
      };
      try { navigator.clipboard.writeText(pack.json).then(() => done(false), () => done(true)); }
      catch (e) { done(true); }
    },
    import: () => { const io = $('#ioBox'); stageImport(io ? io.value : ''); },
    confirmimport: () => {
      if (!U.st.pendingImport || !U.st.pendingImport.ok) return;
      if (!A.applyBackup(U.st.pendingImport.state, 'pre-import')) return profileError();
      afterStateReplace('happy|Salvataggio importato! Bentornat[o|a], {nick}.');
      toast('<b>Salvataggio ripristinato</b><span>Il profilo precedente resta nella rete di sicurezza locale</span>');
    },
    cancelimport: () => {
      U.st.pendingImport = null;
      const box = $('#importPreview'); if (box) box.innerHTML = '';
      const f = $('#importFile'); if (f) f.value = '';
    },
    restoresnap: () => {
      if (!A.restoreSnapshot()) return profileError();
      afterStateReplace('happy|Ho recuperato il salvataggio precedente. Tutto al sicuro, {nick}!');
      toast('<b>Profilo precedente ripristinato</b><span>Puoi tornare indietro di nuovo in qualsiasi momento</span>');
    },
    reset: (a, b) => {
      if (b.dataset.sure) {
        if (!A.applyBackup(A.fresh(), 'pre-reset')) return profileError();
        clearTimeout(U.st.saveDebounce);
        stopTimerUI();
        hudPrev.init = false; U.st.frozeDay = null; U.st.pendingImport = null; U.st.setModalOpen = false;
        const g = $('.gear');
        if (g) { g.setAttribute('aria-expanded', 'false'); g.setAttribute('aria-current', 'false'); }
        $('#modal').hidden = true;
        location.hash = 'oggi'; applyTheme(); A.Hana.draw(); A.drawScene($('#scene')); render(); greet();
        toast('<b>Profilo azzerato</b><span>Una copia del profilo precedente è recuperabile in Impostazioni → Salvataggio</span>');
        return;
      }
      b.dataset.sure = '1'; b.textContent = 'Sicur' + (S().gender === 'f' ? 'a' : S().gender === 'm' ? 'o' : 'o/a') + '? Tocca di nuovo per cancellare tutto';
    }
  };
  /* ---------- moduli ---------- */
  const FORMS = {
    erase: f => {
      if (f.confirmErase.value !== 'ELIMINA') return;
      if (!A.eraseProfile()) return toast('<b>Cancellazione incompleta</b><span>Verifica i permessi del browser e riprova.</span>');
      erasedScreen();
    },
    transfer: f => {
      if (A.transferTopic(f.dataset.old, f.dest.value)) {
        render(); toast('<b>Progressi aggiornati</b>');
      } else toast('<b>Trasferimento non salvato</b>');
    },
    manualexam: f => {
      const i = S().exams.push({ day: f.day.value, min: +f.minutes.value, score: '', errors: [] }) - 1;
      A.save(); saveLog(i);
    },
    score: f => {
      const i = +f.dataset.index;
      S().exams[i].score = f.mark.value.trim().slice(0,24);
      if (A.save()) toast('<b>Punteggio salvato</b>');
      else toast(`<b>${esc(A.saveStatus.err)}</b>`);
    },
    mistake: f => {
      if (!f.task.value.trim()) { f.task.focus(); return; }
      const i = +f.dataset.index;
      A.addMistake(i, f.subject.value, f.cause.value, f.task.value, f.due.value);
      saveLog(i);
    },
    onboard: f => {
      S().name = f.name.value.trim().slice(0, 30); S().gender = f.gender.value; S().onboarded = true; S().seen.p0 = A.today();
      A.save(true); requestPersist(); close(); render();
      const p = A.phaseOf(A.today());
      say(A.LINES.after_intro.concat(A.LINES.chapter[p.id] || []), { choices: [{ label: 'Solo 5 minuti', fn: () => startSession(5, 'five') }, { label: `Focus · ${S().settings.focus} min`, fn: () => startSession(S().settings.focus) }] });
      S().seen[p.id] = A.today(); A.save();
    },
    settings: () => { flushSettingsInputs(); flashSaved('Salvato'); },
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
  const erasedScreen = () => {
    A.erased = true;
    clearTimeout(U.st.saveDebounce);
    clearInterval(tickT);
    A.S = A.fresh();
    location.replace('#eliminato');
    location.reload();
  };
  const boot = () => {
    if (location.hash === '#eliminato' && !A.saveMeta().savedAt && !S().onboarded) {
      document.body.innerHTML = '<main class="card"><h1>Dati locali eliminati</h1><p>Le copie salvate in questo browser sono state rimosse.</p><button class="btn" id="restart">Inizia un nuovo profilo</button></main>';
      $('#restart').addEventListener('click', () => { location.replace('#oggi'); location.reload(); });
      return;
    }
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
      if (e.target.id === 'courseTopic') { library(e.target.value); $('#courseTopic').focus(); return; }
      if (e.target.id === 'importFile' && e.target.files[0]) {
        readImportFile(e.target.files[0]);
      } else if (e.target.dataset && e.target.dataset.set) {
        const k = e.target.dataset.set;
        applySetting(k, e.target.type === 'checkbox' ? e.target.checked : e.target.value);
      }
    });
    document.addEventListener('input', e => {
      if (!e.target.dataset || !e.target.dataset.set || e.target.type === 'checkbox') return;
      const k = e.target.dataset.set, v = e.target.value;
      clearTimeout(U.st.saveDebounce);
      U.st.saveDebounce = setTimeout(() => applySetting(k, v), 320);
    });
    document.addEventListener('dragover', e => {
      const dz = e.target && e.target.closest ? e.target.closest('#dropzone') : null;
      if (!dz) return;
      e.preventDefault();
      dz.classList.add('drag');
    });
    document.addEventListener('dragleave', e => {
      const dz = e.target && e.target.closest ? e.target.closest('#dropzone') : null;
      if (dz && (!e.relatedTarget || !dz.contains(e.relatedTarget))) dz.classList.remove('drag');
    });
    document.addEventListener('drop', e => {
      const dz = e.target && e.target.closest ? e.target.closest('#dropzone') : null;
      if (!dz) return;
      e.preventDefault();
      dz.classList.remove('drag');
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) readImportFile(file);
    });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { flushSettingsInputs(); A.save(true); } });
    window.addEventListener('pagehide', () => { flushSettingsInputs(); A.save(true); });
    $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') close(); });
    document.addEventListener('keydown', e => {
      if ($('#modal').hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Tab' && lvShowing) {
        const box = $('#modalBox');
        const buttons = Array.from(box.querySelectorAll('button:not(:disabled)')).filter(button => button.getClientRects().length);
        const first = buttons[0], last = buttons[buttons.length - 1], active = document.activeElement;
        if (!box.contains(active) || active === (e.shiftKey ? first : last)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
      }
    });
    $('#hana').addEventListener('click', e => {
      if (A.Rel.active) return;
      const hEl = $('#hana');
      /* Invio/Spazio arrivano come click con detail 0 e coordinate (0,0): niente zona, è un semplice «parla con Hana» */
      const ptr = !!(e && e.detail > 0 && typeof e.clientX === 'number' && typeof e.clientY === 'number');
      const rect = ptr && hEl && typeof hEl.getBoundingClientRect === 'function' ? hEl.getBoundingClientRect() : null;
      const rx = rect && rect.width > 40 ? (e.clientX - rect.left) / rect.width : 0.5;
      const ry = rect && rect.height > 100 ? (e.clientY - rect.top) / rect.height : 0.5;
      const isHead = !!(rect && rect.height > 100 && ry < 0.28);
      const isBust = !!(rect && rect.height > 100 && !isHead && ry >= 0.37 && ry <= 0.56 && rx >= 0.25 && rx <= 0.66);
      if (!S().session) {
        if (isHead) A.Hana.pat(e.clientX, e.clientY);
        else if (isBust) A.Hana.bustTap(e.clientX, e.clientY, (rx - 0.44) * 3.0);
        else {
          if (A.Hana.bounceBust) A.Hana.bounceBust((rx - 0.45) * 1.4, 0.55);
          if (ptr) A.Hana.spawnTouchFx(e.clientX, e.clientY, ['✦']);
        }
        const l = A.Rel.poke(isHead ? 'head' : isBust ? 'bust' : 'body');
        if (l) say(l);
      } else if (S().session.mode !== 'exam') {
        if (isHead) A.Hana.pat(e.clientX, e.clientY);
        else if (isBust) {
          A.Hana.bustTap(e.clientX, e.clientY, (rx - 0.44) * 3.0);
          say('shy|E-ehi, siamo in sessione! Mani a posto finché non suona il timer!');
          return;
        }
        say('focus|Shh, siamo in sessione! Ne parliamo in pausa.');
      }
    });
    /* parallasse 2.5D morbida su desktop (si ferma da sola a riposo, zero CPU) */
    const stEl = $('#stage');
    if (stEl && typeof requestAnimationFrame === 'function' && typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, lastT = 0;
      /* smorzamento esponenziale sul tempo reale: stessa velocità a 60 Hz e a 144 Hz (≈ 0,1 per fotogramma a 60 Hz) */
      const tickPx = now => {
        const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 1 / 60;
        lastT = now;
        const k = 1 - Math.exp(-dt * 6.3);
        cx += (tx - cx) * k; cy += (ty - cy) * k;
        stEl.style.setProperty('--px', cx.toFixed(4));
        stEl.style.setProperty('--py', cy.toFixed(4));
        if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) raf = requestAnimationFrame(tickPx);
        else { cx = tx; cy = ty; stEl.style.setProperty('--px', cx.toFixed(4)); stEl.style.setProperty('--py', cy.toFixed(4)); raf = 0; lastT = 0; }
      };
      const kick = () => { if (!raf && fullMotion()) raf = requestAnimationFrame(tickPx); };
      /* Animazioni ridotte: la scena torna ferma al centro */
      resetParallax = () => {
        if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
        raf = 0; lastT = 0; tx = ty = cx = cy = 0;
        stEl.style.setProperty('--px', '0'); stEl.style.setProperty('--py', '0');
      };
      stEl.addEventListener('pointermove', e => {
        if (!fullMotion() || typeof stEl.getBoundingClientRect !== 'function') return;
        const r = stEl.getBoundingClientRect();
        if (!r.width || !r.height) return;
        tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
        ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
        kick();
      }, { passive: true });
      stEl.addEventListener('pointerleave', () => { tx = 0; ty = 0; kick(); }, { passive: true });
      /* Tier 3: sguardo e testa di Hana seguono il cursore su TUTTA la finestra (rispetto al suo viso) */
      window.addEventListener('pointermove', e => {
        if (!fullMotion() || !A.Hana || !A.Hana.setPointer) return;
        const hEl = $('#hana');
        if (!hEl || typeof hEl.getBoundingClientRect !== 'function') return;
        const hr = hEl.getBoundingClientRect();
        if (!hr.width || hr.height < 120) return;
        const fx = hr.left + hr.width * 0.50, fy = hr.top + hr.height * 0.22;
        const gx = Math.tanh((e.clientX - fx) / Math.max(320, (window.innerWidth || 1280) * 0.42));
        const gy = Math.tanh((e.clientY - fy) / Math.max(240, (window.innerHeight || 800) * 0.40));
        A.Hana.setPointer(gx, gy, true);
      }, { passive: true });
      document.addEventListener('pointerleave', () => { if (A.Hana && A.Hana.setPointer) A.Hana.setPointer(0, 0, false); }, { passive: true });
    }
    /* un'altra scheda ha salvato: ricarica lo stato invece di sovrascriverlo */
    window.addEventListener('storage', e => {
      if (e.key !== A.KEY || A.erased) return;
      if (e.newValue === null) return erasedScreen();
      A.S = A.load(); sceneLayout(S().settings.compact);
      if (S().session && !tickT) runTimer(); else if (!S().session && tickT) stopTimerUI();
      applyTheme(); A.Hana.draw(); A.drawScene($('#scene')); render();
    });
    const onScroll = () => { const h = $('#hud'); if (h) h.classList.toggle('compact', (window.scrollY || 0) > 30); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => movePill(true));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => movePill(true));
    window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); onScroll(); });
    // L'arrivo di una battuta non sposta i comandi sotto il dito.
    const preferredScene = () => sceneLayout(S().settings.compact);
    preferredScene();
    if (typeof matchMedia === 'function') matchMedia('(max-width:767px)').addEventListener?.('change', preferredScene);
    $('#shrink').addEventListener('click', e => {
      e.stopPropagation();
      S().settings.compact = !$('#stage').classList.contains('compact');
      preferredScene(); A.save();
    });
    $('#stage').addEventListener('click', e => {
      if ($('#stage').classList.contains('compact') && !e.target.closest('#shrink')) {
        e.stopPropagation(); toStage();
      }
    }, true);
    document.addEventListener('change', e => { if (e.target.id === 'topicSel') topicLabel(); });
    $('#hana').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#hana').click(); } });
    // Anche una scheda lasciata aperta deve recepire mezzanotte, la fine
    // della missione mattutina e la chiusura dell'appello.
    const timeSlot = () => [A.today(), A.now().getHours() >= 11, A.examPassed()].join('/');
    let shownSlot = timeSlot();
    const refreshClock = () => {
      const slot = timeSlot(), changed = slot !== shownSlot;
      shownSlot = slot;
      if (changed) {
        A.Letters.sync(true);
        const hint = $('#examHintPill');
        if (hint) hint.textContent = examHintText();
      }
      if (changed && ['oggi','percorso','mappa'].includes(U.st.route) && !(U.st.route === 'percorso' && U.st.pathSub === 'argomenti')) render();
      else if (!S().session || changed) hud();
    };
    setInterval(refreshClock, 60000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshClock(); });
    if (A.Letters) A.Letters.sync(true);
    render();
    onScroll();
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => movePill(true));
    if (S().session) runTimer(); // se il tempo è già scaduto, il primo tick chiude la sessione
    greet();
    if (!A.saveStatus.ok) toast(`<b>Salvataggio non riuscito</b><span>${esc(A.saveStatus.err)}</span>`);
    else if (A.saveStatus.recovered) toast('<b>Salvataggio recuperato</b><span>Ripristinato automaticamente dalla copia locale di sicurezza</span>');
    flush();
  };
  Object.assign(U.fn, { modal, close, setCleanup: fn => { cleanup = fn; }, render, hud, flush, toast, sfx, burst, applyTheme, resolvedTheme, stopTimerUI, runTimer, startSession, hudPrev, VIEWS, TAB });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  A.ui = { render, startSession, flush, toast, hud, syncAva, movePill, openSettings };
})();