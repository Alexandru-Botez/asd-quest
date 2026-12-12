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
  /* movimento: «riduci movimento» del sistema o Impostazioni › Animazioni (A.motion in game.js) */
  const reduceMotion = () => A.motion() === 'off';
  const fullMotion = () => A.motion() === 'full';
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
  let lvShowing = null, pendingStamp = null, focusTessera = false, hiTopics = null;
  const hudPrev = { init: false, lv: 1, shownLv: 1, xp: 0, need: 100, pet: 0, st: 0, unread: 0 };
  const animTok = { pet: 0, xp: 0, st: 0, lv: 0 };
  let frozeDay = null;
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
        frozeDay = A.today();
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
    const stState = (sv.willFreeze || frozeDay === k) ? 'ice'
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
  let cleanup = null, setModalOpen = false, setTab = 'tu', pendingImport = null, saveDebounce = null, exportFlash = null;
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
    if (setModalOpen) {
      flushSettingsInputs();
      setModalOpen = false;
      pendingImport = null;
      const g = $('.gear');
      if (g) { g.setAttribute('aria-expanded', 'false'); g.setAttribute('aria-current', cur === 'opzioni' ? 'page' : 'false'); }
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

  /* ---------- emblema, livelli e titoli ---------- */
  // Un unico atlante locale per barra, tessera e promozioni.
  const sakuraFrames = [
    [216,204,152,152], [575,204,155,155], [938,204,155,155], [1298,204,154,154], [1658,204,146,146],
    [216,571,186,186], [577,571,173,173], [930,571,176,213], [1284,570,170,213], [1658,572,202,233]
  ];
  const sakuraAtlas = document.createElement('img');
  sakuraAtlas.src = 'assets/sakura-v4.webp';
  const sakuraRanks = A.TIERS.slice(1);
  const frameFor = lv => Math.max(0, sakuraRanks.indexOf(A.tier(lv)));
  const emb = (lv, { parts = A.emblemParts(), sample = false, mark = lv } = {}) =>
    `<canvas width="440" height="440" class="sk-gem" data-level="${lv}" data-mark="${esc(mark)}" data-parts="${sample ? 'all' : parts.join(',')}" aria-hidden="true">${esc(mark)}</canvas>`;

  // Prima del livello 2, cinque piccoli sepali di bronzo racchiudono il numero.
  function drawBud(ctx, parts) {
    ctx.save();
    A.GROUPS.forEach((g, n) => {
      ctx.save();
      ctx.rotate(n*2*Math.PI/5);
      const shade = ctx.createLinearGradient(-38,-128,32,-55);
      const lit = parts?.includes(g.id);
      shade.addColorStop(0, lit ? '#d4ffc2' : '#f3c4a4');
      shade.addColorStop(.45, lit ? '#92ca79' : '#c98762');
      shade.addColorStop(1, lit ? '#326851' : '#65364b');
      ctx.fillStyle=shade;
      ctx.beginPath();
      ctx.moveTo(0,-134);
      ctx.bezierCurveTo(58,-104,55,-61,0,-23);
      ctx.bezierCurveTo(-55,-61,-58,-104,0,-134);
      ctx.fill(); ctx.lineWidth=4; ctx.strokeStyle='#ffddb7'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0,-122); ctx.quadraticCurveTo(-10,-94,0,-65);
      ctx.strokeStyle='#fff0ce85'; ctx.lineWidth=2; ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }
  function paintGem(ctx, lv, mark, parts, compact = false) {
    const [x,y,w,h] = sakuraFrames[frameFor(lv)];
    const bud = lv === 1;
    const size = compact ? 70 : 46;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0,0,w,h,0,0,Math.PI*2);
    ctx.moveTo(size,0);
    ctx.arc(0,0,size,0,Math.PI*2);
    ctx.clip('evenodd');
    if (bud) drawBud(ctx, parts);
    else if (sakuraAtlas.naturalWidth) ctx.drawImage(sakuraAtlas,x-w,y-h,2*w,2*h,-w,-h,2*w,2*h);
    ctx.globalCompositeOperation = 'source-over';
    // Le cinque sedi sono sempre nello stesso ordine, a partire dall'alto.
    if (!bud && parts) A.GROUPS.forEach((g, index) => {
      if (parts.includes(g.id)) return;
      ctx.save();
      ctx.rotate(index * Math.PI * 2 / 5);
      const shade = ctx.createRadialGradient(0,-103,10,0,-103,63);
      shade.addColorStop(0, '#1a0e32b8');
      shade.addColorStop(.71, '#180c2b85');
      shade.addColorStop(1, '#16082400');
      ctx.fillStyle = shade;
      ctx.fillRect(-65,-168,130,130);
      ctx.restore();
    });
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    const bg = ctx.createLinearGradient(0,-size,0,size);
    bg.addColorStop(0,'#361235'); bg.addColorStop(1,'#100716');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(0,0,size+.6,0,Math.PI*2); ctx.fill();
    if (compact || bud) {
      ctx.lineWidth = compact ? 5 : 2;
      ctx.strokeStyle = '#ffdbab'; ctx.stroke();
    }
    ctx.fillStyle = '#ffedce';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = compact ? 'bold 108px system-ui' : 'bold 74px "Times New Roman",serif';
    ctx.fillText(String(mark),0,compact ? 2 : 5,size*1.72);
    ctx.restore();
  }

  function paintSakura(root) {
    root.querySelectorAll('canvas.sk-gem').forEach(canvas => {
      const lv = Number(canvas.dataset.level), parts = canvas.dataset.parts;
      const ctx = canvas.getContext('2d');
      const compact = !!canvas.closest('.lv-mark, .tt-head');
      const [,,w,h] = sakuraFrames[frameFor(lv)];
      const zoom = 218 / Math.max(w,h);
      ctx.save(); ctx.clearRect(0,0,440,440); ctx.translate(220,220); ctx.scale(zoom,zoom);
      paintGem(ctx, lv, canvas.dataset.mark, parts === 'all' ? null : parts.split(','), compact);
      const edge = ctx.createRadialGradient(0,0,0,0,0,Math.max(w,h));
      edge.addColorStop(.8,'#000'); edge.addColorStop(1,'#0000');
      ctx.globalCompositeOperation = 'destination-in'; ctx.fillStyle = edge;
      ctx.fillRect(-w,-h,2*w,2*h); ctx.restore();
    });
  }
  sakuraAtlas.onload = () => paintSakura(document);

  const levelArt = (lv, opts) => `<div class="lvup-art sk-static" data-motion="${opts.motion}" aria-hidden="true">${emb(lv, opts)}</div>`;
  const filmArt = rank => `<div class="lvup-art sk-cinema">
    <canvas aria-label="Promozione a ${esc(rank.n)}"></canvas>
    <p class="sk-line"><b>Hana</b> «${esc(rank.line)}»</p>
  </div>`;
  function startFilm(rank, level = rank.from) {
    const box = $('#modalBox'), canvas = box.querySelector('.sk-cinema canvas');
    if (!canvas || !canvas.getContext) return;
    const stop = sakuraCinema(canvas, box.querySelector('.sk-line'), sakuraRanks.indexOf(rank), level);
    cleanup = stop;
  }


  const stars = n => '★'.repeat(n);
  // Scene Sakura. Ogni riproduzione ha orologio, audio e cancellazione propri.
  function sakuraCinema(canvas, line, i, level) {
    const c = canvas.getContext('2d');
    const durations=[1200,1200,1200,1200,1200,2600,2800,3100,3800,5400];
    const duration=()=>durations[i];
    let t=0, token=0, loaded=false, stopped=false, width,height,R;
    function badge(k,old){
      const lv = old ? sakuraRanks[i].from - 1 : level;
      paintGem(c,lv,lv,null);
    }
    const hue=['#b4e37c','#ffa447','#fd657e','#dfc8ff','#65edfe','#658aff','#d481ff','#ffc752','#caf4ff','#ff91cc'];
    const pi=Math.PI, turn=pi*2, clamp=x=>Math.min(1,Math.max(0,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x)};

    let seed=714;
    const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
    const dust=Array.from({length:185},()=>({a:random()*turn,b:random(),z:random(),d:random(),q:random()}));

    function dot(x,y,r,color,alpha=1){
     c.save(); c.globalAlpha=clamp(alpha); c.fillStyle=color; c.beginPath();c.arc(x,y,r,0,turn);c.fill();c.restore();
    }
    function glow(x,y,r,color,power){
     if(power<=0)return;
     const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(.34,color+'76');g.addColorStop(1,color+'00');
     c.save();c.globalAlpha=clamp(power);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
    }
    function star(x,y,r,color,alpha){
     if(alpha<=0)return;
     glow(x,y,r*1.7,color,.34*alpha);
     c.save();c.translate(x,y);c.globalAlpha=clamp(alpha);c.fillStyle=color;c.beginPath();c.moveTo(0,-r);
     for(let j=0;j<4;j++){c.quadraticCurveTo(.09*r,-.09*r,r,0);c.rotate(pi/2)}
     c.closePath();c.fill();c.restore();
    }

    function arc(radius,angle,sweep,color,power,stroke){
     c.save();c.globalAlpha=clamp(power);c.lineWidth=stroke;c.strokeStyle=color;c.beginPath();c.arc(0,0,radius,angle,angle+sweep);c.stroke();c.restore();
    }
    function petal(p,x,y,u,weight=1){
     c.save();c.translate(x,y);c.rotate(p.a+u*(3.7+p.d*3));c.scale(1,Math.hypot(.14,Math.cos(8*u+p.a)));
     c.globalAlpha=weight*Math.sin(pi*u)*.82;
     const paint=c.createLinearGradient(-5,-6,4,8);paint.addColorStop(0,'#fff6dd');paint.addColorStop(.4,'#ffb3cf');paint.addColorStop(1,'#e43887');
     c.fillStyle=paint;c.beginPath();c.moveTo(0,8);
     c.bezierCurveTo(-10,2,-6,-10,-2,-7);c.lineTo(0,-5);c.lineTo(2,-7);c.bezierCurveTo(6,-10,10,2,0,8);c.fill();c.restore();
    }
    const prog=(a,b)=>clamp((t-a)/(b-a)),ease=(a,b)=>smooth(prog(a,b)),pulse=(at,span)=>Math.exp(-((t-at)**2)/(span**2));
    const polar=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];
    const gold='#ffe1a0',ice='#a4eaff',rose='#ff79b2';
    const beat=n=>[.585,.585,.585,.585,.585,.670,.679,.675,.724,.776][i]+n*[.075,.075,.075,.075,.075,.057,.055,.057,.046,.039][i];
    function finishPetals(){
     if(t<beat(0)-.12||t>=1)return;
     const radius=[0,97,104,101,104,106,108,105,104,103][i],end=beat(4);
     const sustain=i<5?.054:i<8?.044:.034;
     c.save();c.globalCompositeOperation='screen';
     for(let j=0;j<5;j++){
       const at=beat(j),a=-pi/2+j*turn/5,s=pulse(at,sustain)*(1-ease(.95,1));
       if(s<.003)continue;
       const [x,y]=polar(a,radius);
       glow(x,y,70,hue[i],s*.72);
       const [sx,sy]=polar(a-.28+ease(at-sustain*1.6,at+sustain*1.6)*.56,radius+4);
       star(sx,sy,(i<5?18:26),i===8?'#dffaff':'#fff3c9',s);
       beam(sx,sy,45,gold,.52*s,a+.45);
     }
     const seal=pulse(end+.021,.029)*(1-ease(.96,1));
     if(i>=3) {
       const y=[0,0,0,121,125,56,142,146,153,163][i];
       star(0,y,16+1.6*i,'#ffedbc',seal);
       beam(0,y,108,gold,seal*.57);
     }
     c.restore();
    }
    function flowingEdge(k,u){
     if(u<=0)return;
     if(u>=1){badge(k,false);return}
     const y=243-500*u,edge=x=>y+23*Math.cos(x/73+1.1*u)+.00085*x*x;
     const pts=Array.from({length:61},(_,n)=>[n*8-240,edge(n*8-240)]);
     c.save();c.beginPath();c.moveTo(-240,260);
     for(const p of pts)c.lineTo(...p);
     c.lineTo(240,260);c.closePath();c.clip();badge(k,false);c.restore();
     const amount=Math.sin(pi*u);
     for(const w of [19,8,2])stroke(pts,w>2?hue[k]:gold,amount*1.38/w,w);
     const x=314*(u-.5);
     star(x,edge(x),22,gold,amount);
     beam(x,edge(x),142,gold,amount*.8);
    }
    function stroke(pts,color,alpha,w=1){
     c.save();c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.globalAlpha=clamp(alpha);c.strokeStyle=color;
     c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.stroke();c.restore();
    }
    function beam(x,y,r,color,intensity,rotation=0){
     if(intensity<.001)return;
     c.save();c.translate(x,y);c.rotate(rotation);c.scale(1,.042);glow(0,0,r,color,intensity);
     c.scale(1,.18);glow(0,0,r*.86,'#fffada',intensity);c.restore();
    }
    function gem(x,y,r,a,tint,alpha){
     if(r<.1||alpha<.004)return;
     c.save();c.translate(x,y);c.rotate(a*.36);c.scale(r,r);
     const project=([X,Y,Z])=>{
       const z=X*Math.sin(a)+Z*Math.cos(a),q=4/(4+z*.87+Y*.36);
       return [q*(X*Math.cos(a)-Z*Math.sin(a)),q*(Y*.94-z*.34),z*.87+Y*.36];
     };
     let pts=Array.from({length:6},(_,n)=>project([.53*Math.cos(n*pi/3),-.17,.53*Math.sin(n*pi/3)]));
     const top=project([0,-1.15,0]),bot=project([0,1.3,0]);
     let faces=[];
     for(let n=0;n<6;n++)for(const p of [top,bot])faces.push([pts[n],pts[(n+1)%6],p]);
     const depth=f=>f[0][2]+f[1][2]+f[2][2];
     faces.sort((a,b)=>depth(b)-depth(a));
     c.globalCompositeOperation='source-over';c.globalAlpha=clamp(alpha);
     for(const [u,v,w] of faces){
       c.beginPath();c.moveTo(u[0],u[1]);c.lineTo(v[0],v[1]);c.lineTo(w[0],w[1]);c.closePath();
       const g=c.createLinearGradient(u[0],u[1],w[0],w[1]);
       g.addColorStop(0,u[2]<v[2]?'#fffffb':tint);g.addColorStop(1,w===top?'#fffade':u[2]<v[2]?tint:'#4e2974');
       c.fillStyle=g;c.fill();c.strokeStyle='#fffbecaa';c.lineWidth=.025;c.stroke();
     }
     c.restore();
    }
    function burst(start,end,tint,total,pink=false){
     const u=prog(start,end); if(u<=0||u>=1)return;
     for(let n=0;n<total;n++){
       const p=dust[n],q=clamp((u-.17*p.d)/.83),a=p.a+.21*q;
       const z=1/(1.14+.6*p.q-.78*q),travel=(1-Math.exp(-4*q))*(155+409*p.b);
       const x=Math.cos(a)*travel*z,y=Math.sin(a)*travel*z+q*q*155-89*q;
       const opacity=(1-smooth((q-.35)/.65))*clamp(8*q);
       if(pink&&n%4===0){
         c.save();c.translate(x,y);c.scale(z*(.45+p.q),z*(.45+p.q));petal(p,0,0,q);c.restore();
       }else if(!pink&&n%7===0)gem(x,y,z*(5+p.d*10),p.a+q*7,tint,opacity);
       else if(n%3===0)star(x,y,(5+p.q*10)*z,'#fff2d6',opacity);
       else stroke([[x,y],[x-Math.cos(a)*(1-q)*23,y-Math.sin(a)*(1-q)*23]],tint,opacity*.88,1.4);
     }
    }
    function seal(){
     const tint=hue[i],fade=ease(.03,.24)*(1-ease(.52,.81)),form=ease(.16,.635),finish=ease(.44,.67);
     const old=1-ease(.125,.395);
     c.save();c.globalAlpha=old;badge(i-1,true);c.restore();
     glow(0,0,245,tint,.28*fade);
     const amount=i===6?5:i===7?7:3;
     const rad=170-63*form;
     if(i===5){
      for(let n=-1;n<=1;n++){
       const theta=.3+n+6*t,radial=220+n*14-42*finish;
       c.save();c.rotate(-.19+(n*.68-.94+t*1.6)*(1-finish));c.scale(1,.35-.11*finish);
       arc(radial,theta,5.6,tint,fade,3);arc(radial-5,theta,5.6,'#fffae4',fade,1.5);
       star(...polar(theta+5.6,radial),14,gold,fade);
       c.restore();
      }
     }else if(i===6){
      for(let n=0;n<2;n++){
        const r=176+n*25-(24+n*25)*finish;
        arc(r,0,turn,gold,.82*fade,1.1);
        const points=Array.from({length:6},(_,j)=>polar(j*2*turn/5-pi/2+(n?1:-1)*(1.56-2.1*t)*(1-finish),r));
        stroke(points,n?gold:tint,fade*.9,1.65);
        for(let j=0;j<5;j++)star(...points[j],10,gold,fade);
      }
     }else{
       for(const side of [-1,1]){
        c.save();c.scale(side,1);
        const tip=2.52*ease(.06,.597),radius=166-14*finish;
        arc(radius,pi/2,tip,gold,fade,1.75);
        star(...polar(pi/2+tip,radius),17,gold,fade);
        for(let n=0;n<10;n++){
          const a=pi/2+.52+.184*n,p=fade*smooth((tip-.52-.184*n)/.225);
          if(!p)continue;
          c.save();c.translate(...polar(a,radius));c.rotate(a+pi/2+(n%2?-.59:.59)*p);
          c.scale(p,p);
          const leaf=c.createLinearGradient(0,-6,0,6);leaf.addColorStop(0,'#ffbd50');leaf.addColorStop(.48,'#fffada');leaf.addColorStop(.51,'#e7952a');leaf.addColorStop(1,'#ffdc84');
          c.beginPath();c.moveTo(0,0);c.bezierCurveTo(8,-9,24,-6,34,0);c.bezierCurveTo(24,5,10,9,0,0);c.fillStyle=leaf;c.globalAlpha=p;c.fill();c.restore();
        }
        c.restore();
       }
     }
     flowingEdge(i,ease(.38,.72));
     for(let n=0;n<amount;n++){
       const a=turn*n/amount-pi/2-(1-form)*3.95,dist=rad+(1-ease(.05,.4))*135;
       let [x,y]=polar(a,dist);
       if(i===5){y=y*.43-x*.19}
       if(i===7){
         const side=Math.sign(n-3),offset=Math.abs(n-3);
         const v=ease(.115+.028*offset,.625+.015*offset);
         const angle=pi*.5+v*(pi-.138*offset);
         x=side*Math.cos(angle)*(178+11*offset);y=172*Math.sin(angle)-10*v+offset*9;
       }
       const p=fade*(1-ease(.535,.692)),size=18+5*Math.cos(a);
       glow(x,y,50,tint,p*.65);gem(x,y,size,a*2+form*2.7,tint,p);
     }
     burst(.594,.904,tint,46);
     if(i===7)beam(0,-161,190,gold,pulse(.666,.044));
    }
    function fracture(){
     const charge=ease(.03,.34),breakup=prog(.32,.68),hit=pulse(.36,.045);
     const split=breakup*breakup,fade=1-ease(.45,.65);
     glow(0,0,330,ice,charge*.36*(1-ease(.55,.97)));
     if(t<=.32)badge(7,true);
     for(let n=0;n<10;n++){
       const a=-pi/2+turn*n/10+.055;
       const crack=(j)=>{const a=-pi/2+turn*j/10+.055;return [[0,0],polar(a,55),polar(a+.09,98),polar(a-.048,133),polar(a,304)]};
       const l=crack(n),r=crack(n+1);
       c.save();c.translate(...polar(a+pi/10,split*(460+180*dust[n].z)));c.rotate(split*(n%2?.72:-.72));
       if(breakup>0&&fade>0){
         c.save();c.beginPath();for(const p of [...l,...r.reverse()])c.lineTo(...p);c.closePath();c.clip();c.globalAlpha=fade;badge(7,true);c.restore();
       }
       if(fade>0){
        c.save();c.beginPath();c.arc(0,0,201*ease(.07+n*.01,.305+n*.002),0,turn);c.clip();
        stroke(l,ice,charge*.48*fade,5);stroke(l,'#ffffff',charge*fade,1.6);c.restore();
       }
       c.restore();
     }
     beam(0,0,730,ice,hit,-.17);glow(0,0,252,'#e1fdff',hit*.63);
     burst(.34,.79,ice,84);
     const build=ease(.455,.74);
     for(let j=0;j<10;j++){
       const a=j*turn/10-pi/2;
       const d=(j%5)*.009,u=ease(.425+d,.67+d),r=334-190*u;
       const size=Math.sin(pi*u);
       stroke([polar(a,r),polar(a,r+65*size)],ice,.65*size,1.6);
       gem(...polar(a,r),24+28*u,a*2.8+u*3,ice,size);
     }
     if(build>0){
        c.save();c.beginPath();
        for(let n=0;n<20;n++)c.lineTo(...polar(-pi/2+n*pi/10,build*258*(n%2===0?1.32:1)));
        c.closePath();c.clip();badge(8,false);c.restore();
     }
     const blast=pulse(.7,.058);
     for(let n=0;n<5;n++)beam(0,0,356,ice,blast*.29,n*pi/5-pi/2);
     arc(140+260*ease(.65,.97),0,turn,'#ddfaff',blast,2);
    }
    function eclipse(){
     const rise=ease(.025,.328),dark=ease(.22,.38)*(1-ease(.54,.71)),sun=ease(.15,.34)*(1-ease(.58,.83));
     const impact=pulse(.615,.05),bloom=ease(.58,.80);
     if(t<.32){c.save();c.globalAlpha=1-ease(.12,.32);badge(8,true);c.restore()}
     const r=143-96*ease(.39,.60)+165*bloom;
     glow(0,0,330,rose,sun*.78);
     if(t<.68){
       c.save();c.globalCompositeOperation='source-over';
       const y=-476*(1-rise);
       dot(0,y,r,'#120718',rise*(1-ease(.56,.68)));
       c.translate(0,y);arc(r,.27,pi-.54,gold,.72*rise*(1-ease(.235,.34)),1.6);c.restore();
     }
     if(sun>0){
       for(let j=0;j<88;j++){
         const p=dust[j],a=p.a+t*.7,L=(12+98*p.b)*(.86+.14*Math.cos(t*22+p.a));
         stroke([polar(a,r),polar(a,r+L)],j%2?gold:rose,dark*p.z*.4,.6+p.q);
       }
       const sweep=ease(.16,.34)*turn;
       for(const w of [28,11,4,1.5])arc(r,-pi/2,sweep,w>5?rose:gold,sun*2.4/w,w);
       arc(r+12,pi/2-t*3,sweep,gold,sun*.65,1);
       star(...polar(-pi/2+sweep,r),30,'#ffffe3',sun);
     }
     for(let j=0;j<5;j++){
       const target=-pi/2+j*turn/5,progress=prog(.16+j*.016,.61);
       const a=target-3.85*(1-smooth(progress)),rad=50+355*(1-progress**2);
       const p=Math.sin(pi*progress);
       if(p>0){
         for(let q=1;q<=34;q++){
           const tail=q/34,prev=Math.max(0,progress-tail*.132);
           dot(...polar(target-3.85*(1-smooth(prev)),50+355*(1-prev**2)),3.45*(1-tail),j%2?gold:rose,p*(1-tail));
         }
         star(...polar(a,rad),26,'#fff7dd',p);
       }
     }
     if(t>=.80)badge(9,false);
     else if(bloom>0){
       for(let n=0;n<5;n++){
        const a=-pi/2+turn*n/5,amount=ease(.572+.02*n,.72+.02*n);
        if(!amount)continue;
        c.save();c.beginPath();c.moveTo(0,0);c.arc(0,0,242*amount,a-pi/5-.004,a+pi/5+.004);c.closePath();c.clip();badge(9,false);c.restore();
       }
     }
     beam(0,0,690,'#fff0bd',impact);glow(0,0,245,'#fff2db',impact);
     burst(.606,.951,rose,118,true);
     for(let n=0;n<40;n++){
       const p=dust[83+n],u=clamp((t-.05-.42*p.b)/.51);
       if(!u||u===1)continue;
       let x=(p.q-.5)*1220+74*Math.sin(6*u+p.a),y=-325+713*u;
       const alpha=smooth((Math.hypot(x,y)-72)/61)*(1-smooth((y-190)/45)*smooth((267-Math.abs(x))/54)*ease(.59,.77));
       c.save();c.translate(x,y);let size=1+p.d*1.6;c.scale(size,size);petal(p,0,0,u,alpha);c.restore();
     }
     const curtain=ease(.02,.16)*(1-ease(.61,.86));
     if(curtain){
       c.save();c.globalCompositeOperation='source-over';c.fillStyle='#0c0112';c.setTransform(1,0,0,1,0,0);
       const bar=canvas.height*.105*curtain;c.fillRect(0,0,canvas.width,bar);c.fillRect(0,canvas.height-bar,canvas.width,bar);c.restore();
     }
    }
    function draw(){
     if(!loaded||!width)return;
     const k=i,eff=.36+.065*k, phase=prog, f=ease(.32,.68), spark=Math.sin(pi*phase(.29,.64));

     const color=hue[k],oldHue=hue[Math.max(0,k-1)];
     c.save();c.fillStyle='#1b021b';c.fillRect(0,0,width,height);
     c.translate(width/2,height/2);c.scale(R/200,R/200);
     c.globalCompositeOperation='screen';
     glow(0,-20,400,oldHue,.13*(1-f));glow(0,-18,414,color,.14*f);
     for(const p of dust){
       const x=(p.q-.5)*1220,y=(p.b-.5)*490,light=.26+.15*Math.cos(8*t+p.a);
       if(Math.hypot(x,y)<190)continue;
       if(p.z<.12)star(x,y,3+p.d*6,'#ffe1ac',light*1.6);else dot(x,y,.45+p.d*1.2,'#fce5cc',light);
     }
     if(i===9)eclipse();
     else if(i===8)fracture();
     else if(i>=5)seal();
     else{
     const ring=smooth(phase(.04,.44)), ang=-pi/2+ring*1.45;
     if(t>0&&t<1){
       for(let j=0;j<5;j++){
        const theta=ang+j*turn/5,rad=187-133*ring,amount=Math.sin(pi*ring);
        arc(rad,theta-.84,.84,'#ffdea4',.7*amount,1.3);
        star(rad*Math.cos(theta),rad*Math.sin(theta),13,'#fff2cd',amount);
       }
     }
     c.globalCompositeOperation='source-over';
     const b=239*f;
     if(f<1){
       c.save();c.beginPath();c.rect(-220,-220,440,440);c.arc(0,0,b,0,turn,true);c.clip('evenodd');badge(i-1,true);c.restore();
     }
     if(f>0){
       c.save();c.beginPath();c.arc(0,0,b,0,turn);c.clip();badge(i,false);c.restore();
     }
     c.globalCompositeOperation='screen';
     if(f>0&&f<1){
       const power=Math.sin(pi*f);
       for(const thickness of [34,15,5,1.6])arc(b,0,turn,thickness>5?color:'#fff1c6',power*3/thickness,thickness);
       for(let j=0;j<5;j++){let a=-pi/2+j*turn/5;star(b*Math.cos(a),b*Math.sin(a),20,'#fff6d8',power)}
     }
     if(t>0&&t<1){
      glow(0,0,155,'#fff1c7',.48*spark);
      for(let n=0;n<Math.round(139*eff);n++){
        let p=dust[n],u=clamp((t-.05-.12*p.d)/.29),a=p.a+u*1.2,r=35+(1-u*u)*260*p.b;
        if(u<1)dot(Math.cos(a)*r,Math.sin(a)*r,1+p.q*1.65,'#ffe8b8',Math.sin(u*pi)*.91);
        u=clamp((t-.42-.11*p.z)/(.33+.14*p.d));if(!u||u===1)continue;
        const v=(180+365*p.b)*(1-Math.exp(-3.2*u)),z=1/(1.35+(p.z-.5)*u),x=Math.cos(p.a)*v*z,y=Math.sin(p.a)*v*z+115*u*u-51*u;
        if(n%4===0)star(x,y,3+9*p.d,'#fff4cd',Math.sin(pi*u));else dot(x,y,p.q*2+.6,p.d<.4?color:'#ffe5ae',Math.sin(pi*u));
      }
     }
     }
     finishPetals();
     c.restore();

     line.style.opacity=String(ease(beat(2),.968));
    }

    function resize(){
     width=canvas.clientWidth;height=canvas.clientHeight;if(!width)return;
     const dpr=Math.min(2.5,window.devicePixelRatio||1);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
     c.setTransform(dpr,0,0,dpr,0,0);R=Math.min(width*.44,height*.405);draw();
    }
    let audio,voices=[];
    function silence(){
     for(const v of voices){try{v.stop()}catch{}}
     voices=[];
    }
    function score(){
     silence();
     if(!S().settings.sound||!window.AudioContext||!fullMotion())return;
     try{
     audio=ac=ac||new window.AudioContext();audio.resume().catch(()=>{});
     const now=audio.currentTime;
     function note(at,freq,vol,len,slide=1){
       if(t>at)return;
       const o=audio.createOscillator(),g=audio.createGain(),start=now+(at-t)*duration()/1000;

       o.frequency.setValueAtTime(freq,start);o.frequency.exponentialRampToValueAtTime(freq*slide,start+len*.66);
       g.gain.setValueAtTime(.0001,start);g.gain.linearRampToValueAtTime(vol,start+.024);
       g.gain.exponentialRampToValueAtTime(.0001,start+len);
       o.connect(g);g.connect(audio.destination);o.start(start);o.stop(start+len+.01);voices.push(o);
     }
     const when=i===9?.615:i===8?.7:i>=5?.62:.47;
     if(i===9){
       note(.045,146.83,.061,2.4,.75);note(.12,220,.045,2.25,.84);
       [293.66,440,587.33,659.26,880].forEach((f,j)=>note(.31+j*.058,f,.032,1.05));
     }else if(i===8){
       note(.02,147,.063,1.25,2.2);note(.35,170,.105,1,.28);
       for(let j=0;j<12;j++)note(.35+.012*j,970+2300*dust[j].q,.017,.24,.68);
     }else [392,494,587].forEach((f,j)=>note(.09+.11*j,f,.034,.51));
     if(i>=5)note(when,196,.049,1.1,.5);
     const base=i===9?293.66:i===8?392:i===6?415.30:523.25;
     note(when,base,.037,.89);
     const chord=[1,1.25,1.5,2,2.5];
     chord.forEach((ratio,j)=>{
       let at=beat(j)-.016*1000/duration();
       note(at,base*ratio,.028,j===4?1.12:.64);note(at,base*ratio*2.004,.005,.35);
     });
     if(i>=5)note(beat(4),base*.5,.029,.96);
     }catch{/* audio non disponibile */}
    }

    let start;
    const frame = now => {
      if (stopped || !canvas.isConnected) return;
      t = fullMotion() ? clamp((now-start)/duration()) : 1;
      draw();
      if (t < 1) token=requestAnimationFrame(frame);
    };
    const run = () => {
      if (stopped || !canvas.isConnected) return;
      loaded=true;
      resize();
      if (!fullMotion() || !sakuraAtlas.naturalWidth) { t=1; draw(); return; }
      start=performance.now();
      score();
      token=requestAnimationFrame(frame);
    };
    if (sakuraAtlas.complete) run();
    else {
      sakuraAtlas.addEventListener('load',run,{once:true});
      sakuraAtlas.addEventListener('error',run,{once:true});
    }
    window.addEventListener('resize',resize);
    return () => {
      stopped=true;
      cancelAnimationFrame(token);
      silence();
      window.removeEventListener('resize',resize);
      sakuraAtlas.removeEventListener('load',run);
      sakuraAtlas.removeEventListener('error',run);
    };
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
  const tiles = list => `<div class="tiles">${list.map(([v, l, c]) => `<div class="tile ${c || ''}"><b>${v}</b><span>${l}</span></div>`).join('')}</div>`;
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
      let st = A.offDay(x) ? 'rest' : x > k ? 'fut' : d && d.rest ? 'rest' : d && d.min >= tg ? 'done' : d && d.min > 0 ? 'part' : x < k ? 'miss' : '';
      if (x === k) st += ' today';
      const name = A.fmtD(x, { weekday: 'long', day: 'numeric', month: 'short' });
      return `<button type="button" class="wd ${st}" data-act="wday" data-arg="${x}" aria-label="${name}${d && d.min ? ` · ${d.min} minuti` : ''}"><i>${/done|part/.test(st) ? petal : ''}</i>${l}</button>`;
    }).join('')}</div>`;
  };
  let setupOpen = false, simOpen = false;

  const topicName = id => A.allTopics().find(t => t.id === id)?.n || 'Argomento libero';
  const topicOptions = (selected, placeholder = 'Scegli un argomento') =>
    `<option value="">${esc(placeholder)}</option>` + A.GROUPS.map(g =>
      `<optgroup label="${esc(g.n)}">${A.allTopics().filter(x => x.g === g.id).map(x =>
        `<option value="${esc(x.id)}" ${selected === x.id ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</optgroup>`).join('');
  const examDurations = () => `<div class="chips" role="group" aria-label="Simulazione Moodle">${[[120, '2 h'], [150, '2 h 30'], [180, '3 h']].map(([m, l]) => `<button class="chip" data-act="exam" data-arg="${m}">${l}</button>`).join('')}</div>`;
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
    const links = `<div class="hero-links"><button class="link" data-act="five">Solo 5 minuti</button>${hot ? '' : `<button class="link" data-act="simtoggle" aria-expanded="${simOpen}">Simulazione Moodle ${simOpen ? '▾' : '▸'}</button>`}</div>${!hot && simOpen ? sims : ''}`;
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
  let topicFilter = null;
  const vArgomenti = () => {
    const s = S(), t = A.today(), g0 = activeGoal(), all = A.allTopics(), lvOf = x => s.topics[x.id] || 0;
    const f = topicFilter === 'todo' && !g0 ? 'all' : topicFilter || (g0 ? 'todo' : 'all');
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
    const row = x => { const l = lvOf(x); return `<li${hiTopics && hiTopics.includes(x.id) ? ' class="hi"' : ''}><span class="tn">${esc(x.n)}<small>${A.STAR_LABELS[l]}</small>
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

  let cardFilter = 'all';
  const vCarte = () => {
    const s = S(), owned = Object.keys(s.cards).length, due = A.dueCards().length;
    const RO = { l: 0, e: 1, r: 2, c: 3 };
    /* prima le carte trovate (dalla più rara), poi i dorsi da trovare */
    const list = A.CARDS.filter(c => cardFilter === 'all' || (cardFilter === 'have') === !!s.cards[c.id])
      .sort((a, b) => (!!s.cards[b.id] - !!s.cards[a.id]) || (s.cards[a.id] ? RO[a.r] - RO[b.r] : 0));
    return `<section>${vhead('Carte', `${owned} di ${A.CARDS.length} concetti d’esame trovati. Arrivano con le sessioni da 20 minuti in su; ogni 10 pescate almeno una è epica.`)}
      <div class="study-tip"><div><b>Domande del corso</b><p>Tutte le ${A.CARDS.length} domande sono disponibili, anche a collezione vuota.</p></div>
        <button class="btn soft" data-act="library">Studia per argomento</button></div>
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

  /* tessera dello studente: stemma, titolo, collezione dei titoli (docs/DESIGN-LIVELLI.md) */
  // Solo stato di navigazione. XP, titoli e boss restano nel salvataggio originale.
  let skTab = 'titles', skGallery = false, pickedRank = null, pickedBoss = null, skPaused = false;
  const skButton = (act, arg, label, cls = 'sk-link', attrs = '') =>
    `<button type="button" class="${cls}" data-act="${act}" data-arg="${esc(arg)}" ${attrs}>${label}</button>`;
  const replayButton = (rank, label = 'Rivedi promozione') => rank.from > 1 && rank.from <= A.levelInfo().lv && fullMotion()
    ? skButton('skreplay', rank.from, '↻ ' + esc(label), 'sk-play') : '';

  function sakuraGallery(li, tier) {
    const chosen = sakuraRanks.find(r => r.from === pickedRank) || (tier.from === 1 ? sakuraRanks[0] : tier);
    const got = li.lv >= chosen.from, active = chosen === tier;
    const desc = active ? 'Rango attuale' : got ? 'Rango ottenuto' : 'Da sbloccare';
    return `<section class="sk-card" aria-label="Galleria Sakura">
      <header class="sk-head"><h2 id="tessera-title" tabindex="-1">Galleria Sakura</h2>${skButton('skgallery','back','← Tessera')}</header>
      <div class="sk-album">
        <div class="sk-row"><strong>${sakuraRanks.filter(t => t.from <= li.lv).length}/10 ranghi</strong>
        <span>Liv. ${li.lv} · ${li.cur}/${li.need} XP</span></div>
        <div class="sk-grid">${sakuraRanks.map(r => {
          const locked = r.from > li.lv;
          return skButton('skpick',r.from,`${emb(r.from,{sample:true})}<span class="sk-full">${esc(r.n)}</span><span class="sk-short">Liv. ${r.from}</span>${locked ? '<span aria-hidden="true" class="sk-key">🔒</span>' : ''}`,
            'sk-item'+(locked ? ' sk-locked' : ''),
            `aria-label="Livello ${r.from} · ${esc(r.n)} · ${locked ? 'da sbloccare' : r===tier ? 'attuale' : 'ottenuto'}" aria-pressed="${r===chosen}"`);
        }).join('')}</div>
      </div>
      <div class="sk-selection" aria-live="polite">
        ${emb(chosen.from,{sample:true})}
        <div><p class="sk-label">${desc} · Livello ${chosen.from}</p><h3>${esc(chosen.n)}</h3>
        ${got ? replayButton(chosen) : `<p>Mancano ${A.xpToRank(chosen.from).toLocaleString('it-IT')} XP.</p>`}
        ${got && !fullMotion() ? '<p class="small">Per rivedere la promozione scegli Animazioni complete in Aspetto.</p>' : ''}
        </div>
      </div>
    </section>`;
  }
  function bossPanel(parts) {
    const selected = A.GROUPS.find(g => g.id === pickedBoss) || A.GROUPS.find(g => !parts.includes(g.id)) || A.GROUPS[0];
    const topics = A.allTopics().filter(x => x.g === selected.id);
    const missing = topics.filter(x => (S().topics[x.id] || 0) < 3);
    const won = parts.includes(selected.id);
    return `<div class="sk-label">Un petalo per ogni boss</div>
      <div class="sk-bosses">${A.GROUPS.map(g => {
        const earned = parts.includes(g.id);
        return skButton('skboss',g.id,`<b aria-hidden="true">${earned ? '✓' : '○'}</b><span>${g.id==='fond'?'Fondamenti':esc(g.n)}</span>`,
          'sk-boss'+(earned?' sk-earned':''),`aria-pressed="${selected===g}" aria-label="${esc(g.n)} · ${earned?'boss sconfitto':'da completare'}"`);
      }).join('')}</div>
      <div class="sk-boss-status" aria-live="polite"><strong>${esc(selected.boss)}</strong>
        <p>${won ? 'Boss sconfitto · Petalo conquistato' : `${topics.length-missing.length} su ${topics.length} argomenti all’orale`}</p>
        ${!won && missing.length ? skButton('lvtopic', missing.map(x=>x.id).join(','),'Apri gli argomenti mancanti →') : '<a class="sk-link" href="#argomenti">Vedi in Percorso →</a>'}
      </div>`;
  }


  const vTessera = () => {
    const s = S(), li = A.levelInfo(), now = A.titleNow(), tier = A.tier(li.lv);

    const stampLv = pendingStamp, parts = A.emblemParts();

    const requirement = (done, text) => `<span class="tt-req${done ? ' ok' : ''}">
      <span class="tt-check" role="img" aria-label="${done ? 'Requisito raggiunto' : 'Requisito da raggiungere'}">${done ? '✓' : ''}</span><span>${text}</span></span>`;
    const tile = t => {
      const own = s.titles.includes(t.lv), lvOk = li.lv >= t.lv;
      const miss = A.titleMissing(t);
      const st = t === now ? 'current' : own ? 'own' : lvOk && miss.length ? 'near' : 'locked';
      const status = { current: 'Titolo attuale', own: 'Ottenuto', near: 'Da studiare', locked: 'Da sbloccare' }[st];
      const study = t.st ? `${esc(t.what)} <span class="tt-stars" role="img" aria-label="${t.st} ${t.st === 1 ? 'stella' : 'stelle'}">${stars(t.st)}</span>` : 'Iscrizione';
      const inner = `<span class="tt-head">${emb(t.lv, { parts })}<span><small class="tt-state">${status}</small><strong>${esc(t.n)}</strong></span></span>
        ${requirement(lvOk || own, `Livello ${t.lv}`)}
        ${requirement(!miss.length || own, study)}`;
      return `<li class="tt-item">${st === 'near'
        ? `<button type="button" class="tt near" data-act="lvtopic" data-arg="${esc(miss.join(','))}">${inner}
          <span class="tt-link">Apri ${miss.length === 1 ? 'l’argomento' : 'gli argomenti'} <span aria-hidden="true">→</span></span></button>`
        : `<div class="tt ${st}${stampLv === t.lv ? ' new' : ''}">${inner}</div>`}</li>`;
    };
    const xpWidth = (li.cur / li.need * 100).toFixed(2) + '%';
    if (skGallery) return sakuraGallery(li, tier);
    const next = sakuraRanks.find(r => r.from > li.lv);
    const target = A.TITLES.find(t => !s.titles.includes(t.lv));
    const miss = target ? A.titleMissing(target) : [];
    const panel = skTab === 'bosses' ? bossPanel(parts) : skTab === 'ranks' ?
      `<div class="sk-row"><span class="sk-label">${next ? 'Prossimo rango' : 'Rango massimo'}</span>${skButton('skgallery','all','Tutti i ranghi →')}</div>
      <div class="sk-selection">${emb((next || tier).from,{sample:true})}<div>
        <h3>${esc((next||tier).n)}</h3>
        ${next ? `<p>Livello ${next.from} · Mancano ${A.xpToRank(next.from)} XP.</p>` : '<p>Il livello continua a salire con gli XP.</p>'}
        ${replayButton(tier, 'Rivedi ' + tier.n)}
      </div></div>` :
      `<div class="sk-row"><span class="sk-label">${target ? 'Prossimo titolo' : 'Collezione completa'}</span>
        ${skButton('sktab','all','Vedi tutti →')}</div>
      ${target ? `<h3>${esc(target.n)}</h3>
        ${requirement(li.lv>=target.lv, `Livello ${target.lv}${li.lv<target.lv?' · Mancano '+A.xpToRank(target.lv)+' XP':''}`)}
        ${requirement(!miss.length,esc(target.what)+' · '+LV_SHORT[target.st])}
        ${miss.length ? skButton('lvtopic',miss.join(','),miss.length===1?'Apri l’argomento →':'Apri gli argomenti →') : ''}` : '<h3>Hai ottenuto tutti i titoli!</h3>'}`;
    return `<section class="sk-card" aria-label="Tessera dello studente">
      <header class="sk-head"><h2 id="tessera-title" tabindex="-1">${s.name ? 'Tessera di '+esc(s.name) : 'Tessera dello studente'}</h2>
      ${skButton('skgallery','all','Galleria Sakura →')}</header>
      <div class="sk-hero" data-tier="${tier.id}" aria-current="step" data-paused="${skPaused}">
        <div class="sk-bio"><span class="sk-label">Livello ${li.lv}</span>
          <div class="sk-name">${esc(tier.n)}</div>
          <div class="sk-current">${esc(now.n)}</div>
          <b>${li.cur}</b> / ${li.need} XP
          <div class="sk-track" role="progressbar" aria-label="XP al livello successivo" aria-valuemin="0" aria-valuemax="${li.need}" aria-valuenow="${li.cur}"><i style="width:${xpWidth}"></i></div>
          <small>${li.need-li.cur} XP al livello ${li.lv+1}</small>
          ${tier.id === 'iri' && fullMotion() ? skButton('skpause','',skPaused ? 'Riprendi bagliore' : 'Pausa bagliore','sk-pause') : ''}
        </div>
        <div class="sk-crest" role="img" aria-label="Sakura · ${parts.length} petali su 5" data-boost="${li.lv>1 && li.lv%2===1}">${emb(li.lv,{parts})}</div>
      </div>
      ${stampLv ? `<p class="tess-stamp" role="status">✦ Titolo registrato · ${esc(A.TITLES.find(t=>t.lv===stampLv)?.n)}</p>` : ''}
      <nav class="sk-tabs" aria-label="Dettagli della tessera">
        ${[['titles','Titoli',s.titles.length,11],['bosses','Petali',parts.length,5],['ranks','Ranghi',sakuraRanks.filter(t=>li.lv>=t.from).length,10]].map(([key,label,count,total]) =>
          skButton('sktab',key,`${label} · ${count}/${total}`,'sk-tab',`aria-pressed="${skTab===key || key==='titles' && skTab==='all'}"`)).join('')}
      </nav>
      <div class="sk-body" ${skTab==='all'?'hidden':''}>${panel}</div>
      <div class="tess-titles sk-body" ${skTab==='all'?'':'hidden'}>
        <div class="sk-row"><h3>Collezione dei titoli</h3>${skButton('sktab','titles','← Indietro')}</div>
        <p class="small">Servono il livello e le stelle indicate per ogni materia.</p>
        <ul class="tgrid">${A.TITLES.map(tile).join('')}</ul>
      </div>
    </section>`;
  };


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
      { k: 'tessera', ic: '🎓', t: 'Tessera', val: `Livello ${A.levelInfo().lv}`, sub: `${s.titles.length} ${s.titles.length === 1 ? 'titolo' : 'titoli'} su ${A.TITLES.length}`, badge: '', bcls: '' },
      { k: 'traguardi', ic: '★', t: 'Traguardi', val: `${stars.got}/${stars.max} ★`, sub: unclaimedAch ? `${unclaimedAch} ${unclaimedAch === 1 ? 'premio pronto' : 'premi pronti'}` : `${unlockedAch}/${A.ACH.length} sbloccati`, badge: unclaimedAch ? String(unclaimedAch) : '', bcls: 'gold' }
    ];
    const hub = `<nav class="hana-hub${hanaSub === 'tessera' ? ' hub-tessera' : ''}" aria-label="Sezioni Hana">${hubTiles.map(x => `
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
          <div class="thumbs">${A.OUTFITS.filter(o => !o.spicy || s.settings.spicy).map(o => { const open = A.outfitOpen(o); return `<button class="thumb ${s.outfit === o.id ? 'on' : ''}" data-act="outfit" data-arg="${o.id}" ${open ? '' : 'disabled'}><span class="pic" data-outfit="${o.id}"></span><b>${esc(o.n)}</b><small>${open ? (s.outfit === o.id ? 'Indossato' : 'Disponibile') : o.event ? `«${esc(A.BOND[o.tier].n)}» o 31 dic – 6 gen` : o.after ? `«${esc(A.BOND[o.tier].n)}» o dopo il ${A.fmtD(A.planEnd())}` : `Tappa «${esc(A.BOND[o.tier].n)}»`}</small></button>`; }).join('')}</div>
        </article>
        <article class="card">
          <div class="ch"><div><p class="kicker">Atmosfera</p><h3>Scenari</h3></div><span class="pill">${esc(curScene)}</span></div>
          <div class="thumbs">${A.SCENES.map(c => { const open = A.sceneOpen(c); return `<button class="thumb scene-t ${s.bg === c.id ? 'on' : ''}" data-act="bg" data-arg="${c.id}" ${!open && s.petals < c.cost ? 'disabled' : ''}><span class="pic"><svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${A.SCENE_SVG[c.id] ? A.SCENE_SVG[c.id]() : ''}</svg></span><b>${esc(c.n)}</b><small>${open ? (s.bg === c.id ? 'In uso' : 'Disponibile') : `${c.cost} petali${c.event ? ' · gratis 31 dic – 6 gen' : ''}`}</small></button>`; }).join('')}</div>
        </article>
      </div>`;
    } else if (hanaSub === 'traguardi') {
      body = `<div class="hana-pane">${vTraguardi()}</div>`;
    } else if (hanaSub === 'tessera') {
      body = `<div class="hana-pane">${vTessera()}</div>`;
    } else {
      const rc = A.relCtx ? A.relCtx() : { historyTone: A.Rel.tone(), tone: A.Rel.tone(), todayTone: null, seriousToday: false };
      const tnWord = x => x === 'c' ? 'Complice' : 'Tenero';
      const toneLbl = r.ended === 'couple'
        ? (rc.seriousToday ? 'Insieme · Oggi: Serio' : 'Insieme ♥')
        : r.ended === 'friend'
        ? 'Amicizia vera'
        : rc.seriousToday
        ? (tier >= 2 ? `${tnWord(rc.historyTone)} · Oggi: Serio` : 'Oggi: Serio')
        : tier >= 2
        ? (rc.todayTone && rc.todayTone !== rc.historyTone ? `${tnWord(rc.historyTone)} · Oggi: ${tnWord(rc.todayTone)}` : `Tono: ${tnWord(rc.historyTone)}`)
        : (rc.todayTone ? `Oggi: ${tnWord(rc.todayTone)}` : `${s.bond} punti`);
      const timeline = `<ol class="rel-timeline" aria-label="Tappe della relazione">
        ${A.BOND.map((b, i) => {
          const done = couple || i < tier, cur = !couple && i === tier;
          const tip = `${b.n}${i <= tier ? ' (raggiunta)' : ` · ${b.at} punti${b.from ? ' dal ' + A.fmtD(A.milestone(b.from)) : ''}`}`;
          return `<li class="${cur ? 'on' : done ? 'done' : ''}" title="${esc(tip)}"><i>${done ? '✓' : i + 1}</i><span>${STAGE_SHORT[i]}</span></li>`;
        }).join('')}
        <li class="${couple ? 'on' : r.ended === 'friend' ? 'done' : ''}" title="${couple ? 'Insieme (raggiunta)' : r.ended === 'friend' ? 'Amicizia profonda' : 'Insieme · dopo l’esame'}"><i>♥</i><span>${couple ? 'Insieme' : r.ended === 'friend' ? 'Amici' : 'Esame'}</span></li>
      </ol>`;
      const nextHint = next
        ? (next.from && k < A.milestone(next.from) && s.bond >= next.at
          ? `<b>Punti raggiunti!</b> «${esc(next.n)}» si sblocca il ${A.fmtD(A.milestone(next.from))}.`
          : `Mancano <b>${Math.max(0, next.at - s.bond)} punti</b> per «${esc(next.n)}»${next.from && k < A.milestone(next.from) ? ` (non prima del ${A.fmtD(A.milestone(next.from))})` : ''}.`)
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
        ${(() => {
          const plist = A.Rel.promises ? A.Rel.promises() : [];
          if (!plist.length) return '';
          const stLbl = { pending: 'In attesa', postponed: 'Rimandata', kept: 'Mantenuta ✓', changed: 'Cambiata' };
          return `<article class="card full promise-card">
            <div class="ch"><div><p class="kicker">Impegni & memoria condivisa</p><h3>Promesse con Hana</h3></div><span class="val">${plist.filter(p => p.status === 'kept').length}/${plist.length} mantenute</span></div>
            <div class="promise-list">${plist.slice(0, 6).map(p => {
              const open = p.status === 'pending' || p.status === 'postponed';
              const whenTxt = p.when.afterDay > k ? `Dal ${A.fmtD(p.when.afterDay)}` : p.when.at === 'after' ? 'Alla prossima pausa' : 'Pronta ora';
              return `<div class="promise-item st-${p.status}"><div><b>${T(p.what)}</b><small>${open ? whenTxt : `${stLbl[p.status]}${p.outcome ? ' · ' + esc(p.outcome) : ''}`}</small></div>${open ? `<button class="btn sm soft" data-act="promise" data-arg="${esc(p.id)}">Riprendi</button>` : `<span class="mtag ${p.status === 'kept' ? 'teal' : ''}">${stLbl[p.status]}</span>`}</div>`;
            }).join('')}</div>
          </article>`;
        })()}
      </div>`;
    }
    return `<section>${hub}${body}</section>`;
  };
  /* miniature dei vestiti: Hana inquadrata dal busto in su */
  const drawThumbs = () => document.querySelectorAll('.pic[data-outfit]').forEach(el => { el.innerHTML = A.Hana.thumb(el.dataset.outfit); });

  /* ---------- Impostazioni a finestra con menu laterale + Salvataggio & Dati ---------- */
  const SET_TABS = [
    ['tu', 'Profilo', 'i-user'],
    ['studio', 'Studio', 'i-clock'],
    ['hana', 'Hana', 'i-heart'],
    ['aspetto', 'Aspetto', 'i-palette'],
    ['dati', 'Salvataggio', 'i-db']
  ];
  const fmtBytes = n => n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1).replace('.', ',')} KB`;
  const fmtHours = min => min < 60 ? `${min} min` : `${Math.floor(min / 60)}h${min % 60 ? ' ' + (min % 60) + 'm' : ''}`;
  const fmtRelTime = iso => {
    if (!iso) return 'mai';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return 'mai';
    const now = A.now(), k = A.dkey(d), tk = A.today(), yk = A.addDays(tk, -1);
    const hm = d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
    if (k === tk) return `oggi alle ${hm}`;
    if (k === yk) return `ieri alle ${hm}`;
    return `${d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })}, ${hm}`;
  };
  const needsExportHint = (meta, sum) => {
    const active = sum.min >= 20 || sum.sessions >= 1 || sum.cards >= 2;
    if (!active) return false;
    if (!meta.lastExportAt) return true;
    const age = Date.now() - Date.parse(meta.lastExportAt);
    return Number.isFinite(age) && age > 7 * 864e5;
  };
  const requestPersist = () => {
    try { if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* opzionale */ }
  };
  const flashSaved = (msg) => {
    const el = $('#setSaveInd');
    if (!el) return;
    const ok = A.saveStatus.ok;
    el.className = 'save-ind ' + (ok ? 'ok pulse' : 'err');
    el.innerHTML = `<i></i>${esc(ok ? (msg || 'Salvato') : (A.saveStatus.err || 'Errore salvataggio'))}`;
    setTimeout(() => { if (el && el.classList) el.classList.remove('pulse'); }, 900);
  };
  const downloadJSON = (json, name) => {
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url; link.download = name;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const importPreviewHTML = () => {
    if (!pendingImport) return '';
    if (pendingImport.error) {
      return `<div class="imp-box err" role="alert"><div class="imp-head"><strong>${icon('i-warn')} Impossibile leggere il salvataggio</strong></div><p class="small">${esc(pendingImport.error)}</p><div class="row"><button type="button" class="btn sm ghost" data-act="cancelimport">Chiudi avviso</button></div></div>`;
    }
    const p = pendingImport, curSum = A.saveSummary(S()), ps = p.summary;
    const olderWarn = ps.min < curSum.min ? `<p class="imp-warn">${icon('i-warn')}<span>Questo file ha meno minuti di studio (${fmtHours(ps.min)}) del profilo attuale (${fmtHours(curSum.min)}). Prima di importare salveremo comunque una copia di sicurezza del profilo attuale.</span></p>` : '';
    return `<div class="imp-box ok">
      <div class="imp-head"><strong>Anteprima salvataggio pronto</strong><span class="pill">v${p.format}${p.exportedAt ? ' · ' + esc(fmtRelTime(p.exportedAt)) : ''}</span></div>
      <div class="save-stats compact">
        <div class="sstat"><b>${esc(ps.name)}</b><small>Profilo</small></div>
        <div class="sstat"><b>Lv ${ps.lv}</b><small>${esc(ps.title)}</small></div>
        <div class="sstat"><b>${fmtHours(ps.min)}</b><small>Serie ${ps.streak}g</small></div>
        <div class="sstat"><b>${ps.cards}/${A.CARDS.length}</b><small>${esc(ps.stage)}</small></div>
      </div>
      ${migration(p.state, true)}${olderWarn}
      <div class="row"><button type="button" class="btn" data-act="confirmimport">${icon('i-check')} Ripristina questo salvataggio</button><button type="button" class="btn ghost" data-act="cancelimport">Annulla</button></div>
    </div>`;
  };
  const dataPaneHTML = () => {
    const s = S(), meta = A.saveMeta(), sum = A.saveSummary(s), snap = A.getSnapshot();
    const size = A.saveStatus.size || meta.size || JSON.stringify(s).length;
    const warn = needsExportHint(meta, sum);
    const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
    const snapLbl = snap ? ({ 'pre-import': 'prima dell’ultimo import', 'pre-reset': 'prima dell’ultimo reset', 'pre-plan': 'prima del cambio di piano', undo: 'dallo stato precedente' }[snap.reason] || 'come copia locale') : '';
    return `<div class="set-head"><h3>Salvataggio e condivisione</h3><p class="small">Ogni progresso si salva automaticamente in questo browser con una copia locale di emergenza. Scarica un file per fare backup o spostare il gioco su un altro dispositivo.</p></div>
      <div class="set-card save-health ${A.saveStatus.ok ? '' : 'is-err'}">
        <div class="sh-top">
          <div class="sh-status"><i class="sdot ${A.saveStatus.ok ? 'ok' : 'err'}"></i><div><b>${A.saveStatus.ok ? 'Salvataggio automatico attivo' : esc(A.saveStatus.err || 'Archiviazione non disponibile')}</b><small>Salvato: ${esc(fmtRelTime(meta.savedAt || A.saveStatus.savedAt))} · File: ${esc(fmtRelTime(meta.lastExportAt))}</small></div></div>
          <span class="pill">${fmtBytes(size)} · protetto</span>
        </div>
        <div class="save-stats">
          <div class="sstat"><b>Lv ${sum.lv}</b><small>${esc(sum.title)}</small></div>
          <div class="sstat"><b>${fmtHours(sum.min)}</b><small>${sum.sessions} ${sum.sessions === 1 ? 'sessione' : 'sessioni'}</small></div>
          <div class="sstat"><b>${sum.cards}/${A.CARDS.length}</b><small>Carte</small></div>
          <div class="sstat"><b>${esc(sum.stage)}</b><small>${sum.ach}/${A.ACH.length} traguardi</small></div>
        </div>
        ${warn ? `<p class="save-tip">Consiglio: salva un file <code>.json</code> di tanto in tanto per tenere i tuoi progressi al sicuro anche fuori dal browser.</p>` : ''}
      </div>

      <div class="set-card">
        <div class="sc-title"><h4>Backup completo · dati personali</h4><p class="small">File, condivisione e codice includono nome, progressi, calendario, registro Moodle, errori, sessioni, lettere, risposte e storia con Hana, umore, pensieri riformulati, piani e vittorie del Rifugio, impostazioni ed eventuale profilo originale migrato. Il foglio bruciato non viene salvato. Le copie di emergenza e la campagna precedente restano nel browser.</p></div>
        <div class="save-cta">
          <button type="button" class="btn ${exportFlash === 'dl' ? 'ok-flash' : ''}" data-act="downloadsave">${icon(exportFlash === 'dl' ? 'i-check' : 'i-download')} ${exportFlash === 'dl' ? 'File scaricato!' : 'Salva su file (.json)'}</button>
          <button type="button" class="btn soft ${exportFlash === 'cp' ? 'ok-flash' : ''}" data-act="export">${icon(exportFlash === 'cp' ? 'i-check' : 'i-copy')} ${exportFlash === 'cp' ? 'Copiato!' : 'Copia codice'}</button>
          ${canShare ? `<button type="button" class="btn ghost" data-act="sharesave">Condividi…</button>` : ''}
        </div>
      </div>

      <div class="set-card">
        <div class="sc-title"><h4>Solo progressi</h4><p class="small">XP, petali, titoli, stelle del corso, carte e scadenze, totali di studio, boss, traguardi di studio e carte, premi dei capitoli. Esclude identità, relazione, Rifugio, cronologia, prove, argomenti personali e calendario. Importandolo riparti con un profilo nuovo.</p></div>
        <button class="btn soft" data-act="progressfile">Scarica solo progressi</button>
      </div>
      <div class="set-card">
        <div class="sc-title"><h4>Importa da file</h4><p class="small">Ripristina un salvataggio da un altro computer, telefono o backup precedente. Vedrai l’anteprima prima di sostituire i dati.</p></div>
        <label class="dropzone" id="dropzone" for="importFile">
          <span class="dz-ic" aria-hidden="true">${icon('i-upload')}</span>
          <strong>Trascina qui il file .json oppure clicca per sceglierlo</strong>
          <small>Compatibile con tutti i salvataggi ASD Quest (nuovi file .json e vecchi backup)</small>
          <input type="file" accept=".json,application/json" id="importFile" hidden>
        </label>
        <div id="importPreview">${importPreviewHTML()}</div>
        <details class="paste-drawer">
          <summary>Oppure incolla un codice backup copiato</summary>
          <div class="paste-in">
            <textarea id="ioBox" rows="3" placeholder="Incolla qui il testo JSON del backup..."></textarea>
            <button type="button" class="btn sm soft" data-act="import">Analizza codice</button>
          </div>
        </details>
      </div>

      ${snap ? `<div class="set-card snap-card">
        <div class="snap-row">
          <div><h4>Rete di sicurezza locale</h4><p class="small">Copia automatica salvata ${esc(snapLbl)} (${esc(fmtRelTime(snap.savedAt))}): <b>${esc(snap.summary.name)}</b> · Lv ${snap.summary.lv} · ${fmtHours(snap.summary.min)}</p></div>
          <button type="button" class="btn sm soft" data-act="restoresnap">${icon('i-undo')} Ripristina</button>
        </div>
      </div>` : ''}

      <div class="set-card danger-zone">
        <div class="sc-title"><h4>Zona pericolosa</h4><p class="small">Cancella i progressi in questo browser per ricominciare dal giorno 1. Prima della cancellazione salviamo una copia recuperabile qui sopra.</p></div>
        <div class="row">
          <button type="button" class="btn sm ghost" data-act="downloadsave">${icon('i-download')} Scarica prima un backup</button>
          <button type="button" class="btn sm danger" data-act="reset">Ricomincia da zero</button>
          <button type="button" class="btn sm danger" data-act="erase">Elimina definitivamente</button>
        </div>
      </div>`;
  };
  const renderSettingsShell = (inModal) => {
    const s = S(), st = s.settings, g = s.gender === 'f' ? 'a' : s.gender === 'm' ? 'o' : 'o/a';
    const meta = A.saveMeta(), sum = A.saveSummary(s), warn = needsExportHint(meta, sum);
    const examHint = examHintText();
    return `<div class="settings-shell ${inModal ? 'in-modal' : 'inline'}" id="settingsShell">
      <aside class="set-nav" aria-label="Categorie impostazioni">
        <div class="set-nav-top"><h2>Impostazioni</h2></div>
        <div class="set-menu" role="tablist">
          ${SET_TABS.map(([k, lbl, ic]) => `<button type="button" class="set-item ${setTab === k ? 'on' : ''}" role="tab" aria-selected="${setTab === k}" data-act="settab" data-arg="${k}">${icon(ic)}<span>${lbl}</span>${k === 'dati' && warn ? '<i class="set-dot" aria-hidden="true" title="Consigliato un backup su file"></i>' : ''}</button>`).join('')}
        </div>
        <div class="set-foot">
          <span class="save-ind ${A.saveStatus.ok ? 'ok' : 'err'}" id="setSaveInd"><i></i>${A.saveStatus.ok ? 'Salvato automaticamente' : esc(A.saveStatus.err || 'Errore')}</span>
        </div>
      </aside>
      <div class="set-main">
        <form class="set-form" data-form="settings">
          <div class="set-pane" data-pane="tu" role="tabpanel" ${setTab === 'tu' ? '' : 'hidden'}>
            <div class="set-head"><h3>Profilo</h3><p class="small">Il tuo nome e il modo in cui Hana si rivolge a te nei dialoghi e nelle lettere.</p></div>
            <div class="set-card profile-banner">
              <span class="pb-badge" aria-hidden="true">${sum.lv}</span>
              <div><b>${esc(sum.name)}</b><small>Livello ${sum.lv} · ${esc(sum.title)} · ${fmtHours(sum.min)} di studio · ${esc(sum.stage)}</small></div>
            </div>
            <div class="set-card">
              <label class="field">Il tuo nome<input name="name" data-set="name" maxlength="30" placeholder="Come ti chiami?" value="${esc(s.name)}"></label>
              <div class="field">
                <span class="flbl">Come vuoi che Hana ti parli?</span>
                <div class="seg-ctrl" role="group" aria-label="Genere nei dialoghi">
                  ${[['m', 'Maschile', 'pronto'], ['f', 'Femminile', 'pronta'], ['n', 'Neutro', 'pronto/a']].map(([v, l, ex]) => `<button type="button" class="seg-btn ${s.gender === v ? 'on' : ''}" data-act="setval" data-arg="gender:${v}" aria-pressed="${s.gender === v}"><b>${l}</b><small>${ex}</small></button>`).join('')}
                </div>
              </div>
            </div>
          </div>

          <div class="set-pane" data-pane="studio" role="tabpanel" ${setTab === 'studio' ? '' : 'hidden'}>
            <div class="set-head"><h3>Studio e sessioni</h3><p class="small">Durata predefinita del timer, data della prova e notifiche durante il focus.</p></div>
            <div class="set-card">
              <div class="set-split">
                <div><b>Durata Focus</b><small>Minuti di ogni sessione standard</small></div>
                <div class="preset-row">
                  ${[15, 25, 45, 50].map(m => `<button type="button" class="chip sm ${st.focus === m ? 'on' : ''}" data-act="setval" data-arg="focus:${m}">${m}m</button>`).join('')}
                  <input class="num-in" name="focus" data-set="focus" type="number" min="5" max="240" aria-label="Minuti di focus" value="${st.focus}">
                </div>
              </div>
              <div class="set-div"></div>
              <div class="set-split">
                <div><b>Durata Pausa</b><small>Riposo consigliato tra due sessioni</small></div>
                <div class="preset-row">
                  ${[3, 5, 10, 15].map(m => `<button type="button" class="chip sm ${st.brk === m ? 'on' : ''}" data-act="setval" data-arg="brk:${m}">${m}m</button>`).join('')}
                  <input class="num-in" name="brk" data-set="brk" type="number" min="1" max="30" aria-label="Minuti di pausa" value="${st.brk}">
                </div>
              </div>
            </div>
            <div class="set-card">
              <div class="set-split">
                <label class="field" style="flex:1">Data dell’esame (facoltativa)<input name="exam" data-set="exam" type="date" value="${esc(st.exam)}" ${s.plan ? 'disabled' : ''}>${s.plan ? '<small>Data fissata dal piano già applicato.</small>' : ''}</label>
                <span class="pill" id="examHintPill">${esc(examHint)}</span>
              </div>
              <label class="field">Premio abbinato<input name="bundle" data-set="bundle" maxlength="80" placeholder="Qualcosa che ti concedi solo mentre studi (es. playlist lo-fi)" value="${esc(st.bundle)}"></label>
              <label class="sw-row">
                <span><b>Modalità silenziosa in sessione</b><small>Niente messaggi di Hana durante il focus (come in Modalità Esame)</small></span>
                <span class="switch"><input type="checkbox" name="quiet" data-set="quiet" ${st.quiet ? 'checked' : ''}><i></i></span>
              </label>
            </div>
          </div>

          <div class="set-pane" data-pane="hana" role="tabpanel" ${setTab === 'hana' ? '' : 'hidden'}>
            <div class="set-head"><h3>Hana</h3><p class="small">Scegli come si comporta Hana e gestisci i suoni del gioco.</p></div>
            <div class="set-card">
              <span class="flbl">Carattere</span>
              <div class="choice-cards" role="group" aria-label="Carattere di Hana">
                <button type="button" class="ccard ${st.intensity !== 'intensa' ? 'on' : ''}" data-act="setval" data-arg="intensity:dolce" aria-pressed="${st.intensity !== 'intensa'}">
                  <div class="cc-top"><b>Dolce</b><span class="cc-chk">${icon('i-check')}</span></div>
                  <small>Sempre accogliente e comprensiva, anche quando salti qualche giorno.</small>
                </button>
                <button type="button" class="ccard ${st.intensity === 'intensa' ? 'on' : ''}" data-act="setval" data-arg="intensity:intensa" aria-pressed="${st.intensity === 'intensa'}">
                  <div class="cc-top"><b>Intensa</b><span class="cc-chk">${icon('i-check')}</span></div>
                  <small>Broncio leggero e gelosia giocosa se sparisci, ma perdona subito e torna dolce se sei in ansia o sopraffatt${g}.</small>
                </button>
              </div>
            </div>
            <div class="set-card">
              <label class="sw-row">
                <span><b>Tono piccante (18+) <em class="tag18">18+</em></b><small>Hana più diretta, provocante e sensuale fin dall’inizio (combinabile con Dolce o Intensa). Sblocca appuntamenti serali, sottoveste in raso e posta extra; si sospende da sola nei giorni di ansia.</small></span>
                <span class="switch"><input type="checkbox" name="spicy" data-set="spicy" ${st.spicy ? 'checked' : ''}><i></i></span>
              </label>
              <div class="set-div"></div>
              <label class="sw-row">
                <span><b>Effetti sonori</b><small>Piccoli toni morbidi all’inizio e fine sessione, carte e traguardi</small></span>
                <span class="switch"><input type="checkbox" name="sound" data-set="sound" ${st.sound ? 'checked' : ''}><i></i></span>
              </label>
            </div>
          </div>

          <div class="set-pane" data-pane="aspetto" role="tabpanel" ${setTab === 'aspetto' ? '' : 'hidden'}>
            <div class="set-head"><h3>Aspetto</h3><p class="small">Scegli i colori dell’interfaccia e quanto si muovono Hana e la scena. Il cambio è immediato.</p></div>
            <div class="set-card">
              <span class="flbl">Tema</span>
              <div class="theme-cards" role="group" aria-label="Tema dell'interfaccia">
                ${[['system', 'Sistema', 'Segue il dispositivo'], ['light', 'Chiaro', 'Rosa pastello e crema'], ['dark', 'Scuro', 'Prugna morbido da sera']].map(([v, l, d]) => {
                  const on = (st.theme || 'system') === v;
                  return `<button type="button" class="tcard t-${v} ${on ? 'on' : ''}" data-act="setval" data-arg="theme:${v}" aria-pressed="${on}">
                    <span class="tprev" aria-hidden="true"><i></i><i></i></span>
                    <b>${l}</b><small>${d}</small>
                  </button>`;
                }).join('')}
              </div>
            </div>
            <div class="set-card">
              <span class="flbl" id="motionLbl">Animazioni</span>
              <div class="seg-ctrl" role="group" aria-labelledby="motionLbl">
                ${[['full', 'Complete', 'Tutto vivo'], ['lite', 'Leggere', 'Respiro e palpebre'], ['off', 'Ferme', 'Niente movimento']].map(([v, l, d]) => {
                  const on = (st.motion || 'full') === v;
                  return `<button type="button" class="seg-btn ${on ? 'on' : ''}" data-act="setval" data-arg="motion:${v}" aria-pressed="${on}"><b>${l}</b><small>${d}</small></button>`;
                }).join('')}
              </div>
              <p class="small">«Leggere» toglie particelle, parallasse, salti e sguardo che segue il cursore: Hana respira, sbatte le palpebre e parla.${typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches ? ' <b>Il tuo sistema chiede di ridurre il movimento</b>, quindi ora restano ferme comunque.' : ''}</p>
            </div>
          </div>

          <div class="set-pane" data-pane="dati" id="setDataPane" role="tabpanel" ${setTab === 'dati' ? '' : 'hidden'}>
            ${dataPaneHTML()}
          </div>
        </form>
      </div>
    </div>`;
  };
  const openSettings = (tab) => {
    if (tab && SET_TABS.some(t => t[0] === tab)) setTab = tab;
    pendingImport = null;
    setModalOpen = true;
    modal(renderSettingsShell(true), 'settings-modal');
    const g = $('.gear');
    if (g) { g.setAttribute('aria-expanded', 'true'); g.setAttribute('aria-current', 'page'); }
  };
  const refreshDataPane = () => {
    const dp = $('#setDataPane');
    if (dp) dp.innerHTML = dataPaneHTML();
  };
  const examHintText = () => {
    if (A.examPassed()) return 'Esame concluso';
    if (!S().settings.exam) return 'Fine piano: ' + A.fmtD(A.planEnd());
    return cap(inDays(A.diffDays(A.today(), A.examDay())));
  };
  const syncSettingsVisuals = () => {
    const sh = $('#settingsShell'); if (!sh) return;
    const s = S(), st = s.settings;
    sh.querySelectorAll('[data-act="setval"]').forEach(b => {
      const [k, v] = (b.dataset.arg || '').split(':');
      const on = k === 'gender' ? s.gender === v
        : k === 'focus' ? st.focus === +v
        : k === 'brk' ? st.brk === +v
        : k === 'intensity' ? (v === 'intensa' ? st.intensity === 'intensa' : st.intensity !== 'intensa')
        : k === 'theme' ? (st.theme || 'system') === v
        : k === 'motion' ? (st.motion || 'full') === v : false;
      b.classList.toggle('on', on);
      if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', String(on));
    });
    const fIn = sh.querySelector('input[data-set="focus"]'), bIn = sh.querySelector('input[data-set="brk"]');
    if (fIn && document.activeElement !== fIn) fIn.value = st.focus;
    if (bIn && document.activeElement !== bIn) bIn.value = st.brk;
    const eh = $('#examHintPill');
    if (eh) eh.textContent = examHintText();
    const pb = sh.querySelector('.profile-banner');
    if (pb) {
      const sum = A.saveSummary(s);
      const b = pb.querySelector('b'), sm = pb.querySelector('small');
      if (b) b.textContent = sum.name;
      if (sm) sm.textContent = `Livello ${sum.lv} · ${sum.title} · ${fmtHours(sum.min)} di studio · ${sum.stage}`;
    }
  };
  const applySetting = (key, rawVal) => {
    const s = S(), st = s.settings;
    if (key === 'name') s.name = String(rawVal || '').trim().slice(0, 30);
    else if (key === 'gender' && ['m', 'f', 'n'].includes(rawVal)) s.gender = rawVal;
    else if (key === 'focus') st.focus = Math.max(5, Math.min(240, Math.round(+rawVal || 25)));
    else if (key === 'brk') st.brk = Math.max(1, Math.min(30, Math.round(+rawVal || 5)));
    else if (key === 'exam') { st.exam = String(rawVal || ''); A.Letters.sync(true); }
    else if (key === 'bundle') st.bundle = String(rawVal || '').trim().slice(0, 80);
    else if (key === 'quiet') st.quiet = !!rawVal;
    else if (key === 'sound') st.sound = !!rawVal;
    else if (key === 'intensity') st.intensity = rawVal === 'intensa' ? 'intensa' : 'dolce';
    else if (key === 'spicy') {
      const was = !!st.spicy;
      st.spicy = !!rawVal;
      if (!st.spicy && s.outfit === 'night') { s.outfit = 'divisa'; A.Hana.draw(); }
      if (A.Letters) A.Letters.sync();
      if (!was && st.spicy) say(['heated|Ah, quindi togliamo i filtri, {nick}? ...Bene. Avevo giusto voglia di smettere di fare solo la brava tutor.'].concat(flush()));
    } else if (key === 'theme') {
      st.theme = ['light', 'dark'].includes(rawVal) ? rawVal : 'system';
      applyTheme();
    } else if (key === 'motion') {
      st.motion = A.MOTIONS.includes(rawVal) ? rawVal : 'full';
      applyTheme();
      if (A.Hana.applyMotion) A.Hana.applyMotion();
      A.drawScene($('#scene'));
    }
    A.save();
    requestPersist();
    hud();
    syncSettingsVisuals();
    flashSaved('Salvato');
    if (setModalOpen && cur !== 'opzioni' && VIEWS[cur]) {
      $('#view').innerHTML = VIEWS[cur]();
      if (TAB[cur] === 'hana' && hanaSub === 'stile') drawThumbs();
    }
  };
  const flushSettingsInputs = () => {
    clearTimeout(saveDebounce);
    const sh = $('#settingsShell'); if (!sh) return;
    let changed = false;
    const s = S(), st = s.settings;
    const g = sel => sh.querySelector(sel);
    const nIn = g('input[data-set="name"]'); if (nIn && nIn.value.trim().slice(0, 30) !== s.name) { s.name = nIn.value.trim().slice(0, 30); changed = true; }
    const fIn = g('input[data-set="focus"]'); if (fIn) { const v = Math.max(5, Math.min(240, Math.round(+fIn.value || 25))); if (v !== st.focus) { st.focus = v; changed = true; } }
    const bIn = g('input[data-set="brk"]'); if (bIn) { const v = Math.max(1, Math.min(30, Math.round(+bIn.value || 5))); if (v !== st.brk) { st.brk = v; changed = true; } }
    const eIn = g('input[data-set="exam"]'); if (eIn && eIn.value !== st.exam) { st.exam = eIn.value; A.Letters.sync(true); changed = true; }
    const buIn = g('input[data-set="bundle"]'); if (buIn && buIn.value.trim().slice(0, 80) !== st.bundle) { st.bundle = buIn.value.trim().slice(0, 80); changed = true; }
    if (changed) { A.save(); hud(); }
  };
  const stageImport = (txt) => {
    const parsed = A.parseBackup(txt);
    pendingImport = parsed.ok ? parsed : { error: parsed.error };
    const box = $('#importPreview');
    if (box) box.innerHTML = importPreviewHTML();
    else pendingImport = null; // la finestra è stata chiusa mentre il file era in lettura
  };
  const profileError = () => {
    const msg = A.saveStatus.err || 'Controlla la copia di sicurezza.';
    if (!A.saveStatus.ok) { flashSaved(); refreshDataPane(); }
    toast(`<b>Operazione annullata. Profilo invariato.</b><span>${esc(msg)}</span>`);
    const box = $('#importPreview');
    if (box) box.innerHTML = `<p class="note" role="alert">Profilo invariato. ${esc(msg)}</p>` + importPreviewHTML();
  };
  const afterStateReplace = (line) => {
    clearTimeout(saveDebounce);
    stopTimerUI();
    hudPrev.init = false; frozeDay = null; pendingImport = null;
    if (A.Letters) A.Letters.sync(true);
    applyTheme(); A.Hana.draw(); A.drawScene($('#scene'));
    if (setModalOpen) {
      $('#modalBox').innerHTML = `<button class="x" data-act="close" aria-label="Chiudi">×</button>` + renderSettingsShell(true);
    }
    render();
    if (line) {
      A.Rel.active = A.Rel.sceneTone = null;
      A.Rel.sceneSerious = false;
      say(line);
    }
    if (S().session) runTimer();
  };
  const vOpzioni = () => `<section class="settings-inline">${renderSettingsShell(false)}</section>`;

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
  let cur = 'oggi', prevTab = null;
  const render = () => {
    let h = location.hash.slice(1);
    if (!VIEWS[h]) h = 'oggi';
    const sel = $('#topicSel');
    const keep = sel && sel.dataset.day === A.today() && sel.value !== sel.dataset.auto ? sel.value : null;
    const nextTab = TAB[h] || null;
    const tabChanged = prevTab !== null && nextTab !== prevTab;
    if (h !== cur && h === 'tessera' && !focusTessera) { skGallery=false; skTab='titles'; }
    cur = h; prevTab = nextTab;
    document.querySelectorAll('#tabs a').forEach(a => a.setAttribute('aria-current', a.dataset.tab === nextTab ? 'page' : 'false'));
    $('.gear').setAttribute('aria-current', (h === 'opzioni' || setModalOpen) ? 'page' : 'false');
    if (h !== 'argomenti') hiTopics = null;
    $('#view').innerHTML = VIEWS[h]();
    if (nextTab === 'hana' && hanaSub === 'tessera') paintSakura($('#view'));
    if (h === 'tessera' && focusTessera) {
      pendingStamp = null;
      focusTessera = false;
      $('#tessera-title').focus({ preventScroll: true });
    }
    if (tabChanged && !reduceMotion()) {
      const v = $('#view');
      v.classList.remove('view-in'); void v.offsetWidth; v.classList.add('view-in');
    }
    if (keep != null && $('#topicSel') && (!keep || A.allTopics().some(t => t.id === keep))) $('#topicSel').value = keep;
    /* dopo il ritorno in cima del cambio di pagina, porta in vista l'argomento indicato */
    if (h === 'argomenti' && hiTopics && !hiTopics.scrolled) setTimeout(() => {
      if (!hiTopics || hiTopics.scrolled) return;
      const hl = document.querySelector('.topics li.hi');
      if (hl && typeof hl.scrollIntoView === 'function') {
        hiTopics.scrolled = true;
        hl.querySelector('button')?.focus({ preventScroll: true });
        hl.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' });
      }
    }, 150);
    topicLabel();
    if (nextTab === 'hana' && hanaSub === 'stile') drawThumbs();
    hud();
    movePill(!tabChanged);
    if (tabChanged && nextTab && !reduceMotion()) {
      const act = $('#tabs a[aria-current="page"]');
      if (act) { act.classList.remove('pop-ic'); void act.offsetWidth; act.classList.add('pop-ic'); }
    }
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
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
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
      if (cur === 'opzioni' && !setModalOpen) render();
    },
    settings: tab => openSettings(tab),
    settab: tab => {
      if (!SET_TABS.some(t => t[0] === tab)) return;
      flushSettingsInputs();
      setTab = tab;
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
    dur: m => { S().settings.focus = +m; A.save(); setupOpen = true; render(); },
    cfilter: k => { cardFilter = k; render(); },
    mfilter: k => { mailFilter = k; render(); },
    hsub: k => {
      hanaSub = k;
      if (k === 'tessera') skGallery=false;
      if (location.hash === '#' + k) render();
      else location.hash = '#' + k;
    },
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
    tfilter: k => { topicFilter = k; render(); },
    lvtess: lv => { skGallery = false; skTab = lv ? 'all' : 'bosses'; pendingStamp = Number(lv) || null; focusTessera = true; close('#tessera'); },
    skpause: (_, button) => {
      skPaused = !skPaused;
      button.closest('.sk-hero').dataset.paused = String(skPaused);
      button.textContent = skPaused ? 'Riprendi bagliore' : 'Pausa bagliore';
    },
    sktab: key => {
      skTab = key;
      render();
      $(`[data-act="sktab"][data-arg="${key === 'all' ? 'titles' : key}"]`)?.focus({preventScroll:true});
    },
    skgallery: key => {
      skGallery = key === 'all';
      pickedRank = null;
      render();
      $('#tessera-title')?.focus();
    },
    skpick: lv => {
      pickedRank = Number(lv);
      render();
      $('.sk-item[aria-pressed="true"]')?.focus({preventScroll:true});
    },
    skboss: key => {
      pickedBoss = key;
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
      hiTopics = String(ids || '').split(',').filter(Boolean);
      topicFilter = 'all';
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
      moodReply = k;
      say(m.say.concat(ex), { choices: [{ label: m.btn, fn: () => moodGo(k) }, { label: 'Più tardi', fn: () => { moodReply = null; render(); say('normal|Va bene. Io sono qui quando vuoi.'); } }] });
      render();
    },
    moodgo: k => moodGo(k),
    simtoggle: () => { simOpen = !simOpen; render(); },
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
      exportFlash = 'dl';
      refreshDataPane();
      setTimeout(() => { if (exportFlash === 'dl') { exportFlash = null; refreshDataPane(); } }, 2000);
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
        exportFlash = 'cp';
        refreshDataPane();
        if (selectFallback) {
          const io = $('#ioBox');
          if (io) { io.value = pack.json; const det = io.closest('details'); if (det) det.open = true; io.select(); }
        }
        setTimeout(() => { if (exportFlash === 'cp') { exportFlash = null; refreshDataPane(); } }, 2000);
        flashSaved('Codice copiato');
      };
      try { navigator.clipboard.writeText(pack.json).then(() => done(false), () => done(true)); }
      catch (e) { done(true); }
    },
    import: () => { const io = $('#ioBox'); stageImport(io ? io.value : ''); },
    confirmimport: () => {
      if (!pendingImport || !pendingImport.ok) return;
      if (!A.applyBackup(pendingImport.state, 'pre-import')) return profileError();
      afterStateReplace('happy|Salvataggio importato! Bentornat[o|a], {nick}.');
      toast('<b>Salvataggio ripristinato</b><span>Il profilo precedente resta nella rete di sicurezza locale</span>');
    },
    cancelimport: () => {
      pendingImport = null;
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
        clearTimeout(saveDebounce);
        stopTimerUI();
        hudPrev.init = false; frozeDay = null; pendingImport = null; setModalOpen = false;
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
  const readImportFile = file => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { pendingImport = { error: 'File troppo grande (massimo 5 MB).' }; const box = $('#importPreview'); if (box) box.innerHTML = importPreviewHTML(); return; }
    const r = new FileReader();
    r.onload = () => stageImport(String(r.result || ''));
    r.onerror = () => { pendingImport = { error: 'Errore nella lettura del file.' }; const box = $('#importPreview'); if (box) box.innerHTML = importPreviewHTML(); };
    r.readAsText(file);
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
    clearTimeout(saveDebounce);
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
      clearTimeout(saveDebounce);
      saveDebounce = setTimeout(() => applySetting(k, v), 320);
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
    document.addEventListener('toggle', e => { if (e.target.id === 'setup') setupOpen = e.target.open; }, true);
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
      if (changed && ['oggi','percorso','mappa'].includes(cur) && !(cur === 'percorso' && pathSub === 'argomenti')) render();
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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  A.ui = { render, startSession, flush, toast, hud, syncAva, movePill, openSettings };
})();
