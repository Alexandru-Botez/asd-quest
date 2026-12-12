/* ASD Quest — motore della relazione con Hana: tappe, scene, appuntamenti, domande del giorno, eventi.
   I contenuti (dialoghi) sono in story.js; qui ci sono solo le regole. */
(function () {
  const A = AQ, S = () => A.S, R = () => A.S.rel;
  const say = (l, o) => A.Dlg.say(l, o);
  const $ = id => document.getElementById(id);

  A.examDay = () => S().settings.exam || A.planEnd();
  /* l'esame è passato: pulsante «Ho fatto l'esame», oppure dalla sera (18:00) del giorno dell'esame */
  A.examPassed = () => { const k = A.today(), e = A.examDay(); return !!R().examDone || k > e || (k === e && A.now().getHours() >= 18); };

  const ensurePromises = r => { if (!Array.isArray(r.promises)) r.promises = []; return r.promises; };
  const historyToneOf = r => r.c > r.t ? 'c' : 't';
  const todayToneOf = (r, today) => (r.todayTone && r.todayTone.day === today) ? r.todayTone : null;
  const ctx = () => {
    const s = S(), r = s.rel, d = A.day(), stage = A.bondTier(), today = A.today();
    const promises = ensurePromises(r);
    const historyTone = historyToneOf(r);
    const tt = todayToneOf(r, today);
    const sceneTone = A.Rel.sceneTone || null;
    const seriousToday = !!(tt && tt.serious) || d.mood === 'ansia' || d.mood === 'troppo' || !!A.Rel.sceneSerious;
    /* il tono effettivo rispetta prima la serietà di oggi, poi l'ultima risposta nella scena, poi il tono di oggi, infine la storia */
    const tone = seriousToday ? 't' : (sceneTone || (tt ? tt.tone : historyTone));
    return {
      s, r, stage, today, hour: A.now().getHours(),
      tone, historyTone, todayTone: tt ? tt.tone : null, sceneTone, seriousToday,
      couple: r.ended === 'couple', ended: r.ended, flags: r.flags, ans: r.answers, mood: d.mood,
      promises,
      promiseOf: id => promises.find(p => p.id === id) || null,
      /* la modalità intensa e il tono piccante si spengono nei giorni di ansia, sopraffazione o momento serio */
      intense: s.settings.intensity === 'intensa' && d.mood !== 'ansia' && d.mood !== 'troppo' && !seriousToday,
      spicy: !!s.settings.spicy && d.mood !== 'ansia' && d.mood !== 'troppo' && !seriousToday,
      spicyRaw: !!s.settings.spicy,
      exam: A.examDay(), passed: A.examPassed(), last: A.Rel.last || {}
    };
  };
  A.relCtx = ctx;
  const resolve = (x, c) => {
    const out = [];
    (Array.isArray(x) ? x : x == null ? [] : [x]).forEach(l => {
      const v = typeof l === 'function' ? l(c) : l;
      if (Array.isArray(v)) out.push(...v.filter(Boolean)); else if (v) out.push(v);
    });
    return out;
  };
  const vars = () => {
    A.Dlg.vars.nick = R().nick || S().name || 'tu';
    A.Dlg.vars.herNick = R().flags.herNick || 'Hana';
  };
  const fade = () => {
    const st = $('stage');
    if (!st || A.motion() === 'off') return;
    const o = document.createElement('div'); o.className = 'fadeov'; st.appendChild(o);
    setTimeout(() => o.remove(), 3500);
  };
  const warm = () => {
    const st = $('stage');
    if (!st || A.motion() === 'off') return;
    const o = document.createElement('div'); o.className = 'warmov'; st.appendChild(o);
    setTimeout(() => o.remove(), 4200);
  };
  const apply = (x, c) => {
    if (x.tone === 'c') R().c++;
    if (x.tone === 't') R().t++;
    if (x.tone === 'c' || x.tone === 't' || x.serious) {
      const nextTone = x.serious ? 't' : x.tone;
      A.Rel.setTodayTone(nextTone, { serious: x.serious ? true : undefined, inScene: !!A.Rel.active });
    }
    if (x.set) {
      const patch = typeof x.set === 'function' ? x.set(c || ctx()) : x.set;
      if (patch) Object.entries(patch).forEach(([k, v]) => { if (k === 'nick') R().nick = v; else R().flags[k] = v; });
    }
    if (x.promise) {
      const p = typeof x.promise === 'function' ? x.promise(c || ctx()) : x.promise;
      if (p) A.Rel.addPromise(p);
    }
    if (x.exercise) {
      const { i, j, e, action } = x.exercise;
      if (S().exams[i]?.errors[j] !== e || e.solved) return;
      if (action === 'later') e.due = A.addDays(A.today(), 1);
      else A.retryMistake(i, j, action === 'solved');
    }
    if (x.resolvePromise) {
      const rp = typeof x.resolvePromise === 'function' ? x.resolvePromise(c || ctx()) : x.resolvePromise;
      if (rp && rp.id) A.Rel.resolvePromise(rp.id, rp.status, rp);
    }
    if (x.bond) A.reward({ bond: x.bond, why: x.bondWhy || 'Momento con Hana' });
  };

  A.Rel = {
    active: null, last: null, pokeT: [], sceneTone: null, sceneSerious: false,
    stageName() { return R().ended === 'couple' ? 'Insieme' : R().ended === 'friend' ? 'Amicizia profonda' : A.BOND[A.bondTier()].n; },
    historyTone() { return historyToneOf(R()); },
    todayTone() { const tt = todayToneOf(R(), A.today()); return tt ? tt.tone : null; },
    tone() { return ctx().tone; },
    setTodayTone(t, opts = {}) {
      if (t !== 'c' && t !== 't') return null;
      const r = R(), today = A.today();
      const prev = todayToneOf(r, today);
      const serious = opts.serious != null ? !!opts.serious : (t === 't' && !!(prev && prev.serious));
      r.todayTone = { tone: serious ? 't' : t, day: today, serious, weight: serious ? 3 : 2 };
      if (opts.inScene) {
        this.sceneTone = serious ? 't' : t;
        this.sceneSerious = serious;
      }
      if (!opts.noSave) A.save();
      return r.todayTone;
    },

    /* ----- saluti e fine sessione adattati a tappa, tono storico, tono di oggi e relazione ----- */
    greetLine(h) {
      const c = ctx(), L = A.LINES;
      if (c.seriousToday) {
        return c.historyTone === 'c'
          ? 'calm|Ehi {nick}... so che oggi hai qualcosa che ti pesa. Niente battute da tutor spietata: dimmi tu a che ritmo vuoi andare.'
          : 'calm|Ehi {nick}. Oggi andiamo piano, senza fretta e senza pressioni. Ci sono io.';
      }
      if (h < 5 || h >= 23) {
        if (c.spicy && (c.couple || c.stage >= 2)) return 'heated|{nick}, a quest\'ora tarda non riesco proprio a fare la seria... chiudi gli appunti e vieni a farmi compagnia, senza libri.';
        return A.pick(c.couple ? L.greet_night_couple : L.greet_night);
      }
      if (c.spicy) {
        if (c.couple) return A.pick(c.intense ? L.greet_spicy_couple_i : L.greet_spicy_couple_d);
        if (c.stage >= 4) return A.pick(L.greet_spicy_high);
        if (c.stage >= 2) return A.pick(L.greet_spicy_mid);
        return A.pick(L.greet_spicy_early);
      }
      if (c.couple) return A.pick(c.tone === 'c' ? L.greet_couple_c : L.greet_couple_t);
      const part = h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening';
      if (c.stage >= 2) return A.pick(L[`greet_${part}_${c.tone}`] || L[`greet_${part}`]);
      return A.pick(L[`greet_${part}`]);
    },
    sessionEndLine(min, mode) {
      const c = ctx(), L = A.LINES;
      if (mode === 'exam') return A.pick(c.couple || c.stage >= 3 ? L.exam_end_high : L.exam_end);
      if (c.seriousToday) {
        return 'calm|Hai retto {min} minuti anche in una giornata pesante, {nick}. Vale doppio oggi — fermati un attimo e respira.';
      }
      if (c.spicy) {
        if (c.couple) return A.pick(L.session_end_spicy_couple);
        if (c.stage >= 3) return A.pick(L.session_end_spicy_high);
        return A.pick(L.session_end_spicy_early);
      }
      if (c.couple) return A.pick(L.session_end_couple);
      if (c.stage >= 2) return A.pick(c.tone === 'c' ? L.session_end_c : L.session_end_t);
      return A.pick(L.session_end);
    },
    midLine() {
      const c = ctx(), L = A.LINES;
      if (c.spicy && Math.random() < 0.55) return A.pick(L.session_mid_spicy);
      if ((c.couple || c.stage >= 3) && Math.random() < 0.45) return A.pick(L.session_mid_high);
      return A.pick(L.session_mid);
    },

    /* ----- promesse con Hana: cosa avete deciso, quando riparlarne, com'è andata ----- */
    promises() { return ensurePromises(R()).slice(); },
    promiseOf(id) { return ensurePromises(R()).find(p => p.id === id) || null; },
    addPromise(spec) {
      if (!spec || !spec.id || !spec.what) return null;
      const list = ensurePromises(R()), today = A.today();
      const afterDay = spec.afterDay || A.addDays(today, spec.afterDays != null ? spec.afterDays : 1);
      const when = { at: spec.at || 'any', afterDay };
      const existing = list.find(p => p.id === spec.id);
      if (existing) {
        existing.what = spec.what;
        existing.when = when;
        existing.status = 'pending';
        existing.outcome = '';
        if (spec.topic != null) existing.topic = spec.topic;
        existing.updated = today;
        A.save();
        return existing;
      }
      const p = {
        id: spec.id, what: spec.what, when,
        status: 'pending', outcome: '', topic: spec.topic || '',
        created: today, updated: today, postpones: 0
      };
      list.unshift(p);
      if (list.length > 16) list.length = 16;
      A.save();
      return p;
    },
    resolvePromise(id, status, opts = {}) {
      const p = this.promiseOf(id);
      if (!p) return null;
      const today = A.today();
      p.status = status;
      p.updated = today;
      if (opts.outcome != null) p.outcome = opts.outcome;
      if (status === 'postponed') {
        p.postpones = (p.postpones || 0) + 1;
        p.when = {
          at: opts.at || p.when.at || 'any',
          afterDay: opts.afterDay || A.addDays(today, opts.days != null ? opts.days : 1)
        };
      }
      A.save();
      if (A.Letters) A.Letters.sync();
      return p;
    },
    exerciseFor(group) {
      const c = ctx();
      if (c.seriousToday || c.s.settings.quiet || c.s.session || A.offDay(c.today)) return null;
      return A.pendingErrors().find(({e}) => {
        const g = A.TOPICS.find(t => t.id === e.topicId)?.g;
        return e.due <= c.today && e.task && ['tree','graph'].includes(g) && (!group || g === group) && A.cardsFor(e.topicId).length;
      }) || null;
    },
    duePromise(at) {
      if (!S().onboarded || S().session || this.active) return null;
      const today = A.today(), list = ensurePromises(R());
      return list.find(p => (p.status === 'pending' || p.status === 'postponed')
        && (!['avl_teach','graphs_review'].includes(p.id) || (!ctx().seriousToday && !S().settings.quiet && !A.offDay(today)))
        && (!at || p.when.at === 'any' || p.when.at === at)
        && p.when.afterDay <= today) || null;
    },
    promiseScene(p) {
      if (!p) return null;
      const spec = A.PROMISE_SCENES && A.PROMISE_SCENES[p.id];
      const group = { avl_teach: 'tree', graphs_review: 'graph' }[p.id];
      const item = group && this.exerciseFor(group);
      const base = item ? A.exerciseScene(item, p) : spec ? (typeof spec === 'function' ? spec(p, ctx()) : spec) : {
        t: 'Una promessa tra noi',
        beats: [{
          lines: [
            `happy|Ehi {nick}, ti ricordi che avevamo deciso questo: «${p.what}»?`,
            p.status === 'postponed'
              ? 'calm|L’avevamo rimandato: se oggi ti va ci proviamo, altrimenti possiamo cambiare piano senza problemi.'
              : 'normal|Ha senso riprenderlo adesso, oppure oggi preferisci fare altro?'
          ],
          ch: [
            { l: 'Sì, manteniamo la promessa adesso', tone: 't', bond: 4, resolvePromise: { id: p.id, status: 'kept', outcome: 'mantenuta' },
              lines: ['happy|Così mi piaci! Quando manteniamo un patto insieme mi sembra che tutto scorra il doppio.'] },
            { l: 'Cambiamo idea: oggi mi serve altro', tone: 'c', bond: 2, resolvePromise: { id: p.id, status: 'changed', outcome: 'piano cambiato' },
              lines: ['calm|Nessun problema, davvero: cambiare piano quando serve fa parte dello studio. Me lo segno lo stesso!'] },
            { l: 'Rimandiamo a domani', tone: 't', resolvePromise: { id: p.id, status: 'postponed', days: 1, outcome: 'rimandata a domani' },
              lines: ['wink|Spostata a domani in O(1). Zero sensi di colpa, ci torniamo quando hai la testa fresca.'] }
          ]
        }]
      };
      return {
        id: 'prom_' + p.id,
        t: base.t || 'Una promessa tra noi',
        bg: base.bg,
        outfit: base.outfit,
        beats: base.beats,
        end: base.end,
        bond: base.bond || 0,
        promise: true,
        noSeen: true
      };
    },

    /* ----- iniziative di Hana: proposte quotidiane con gusti e piccoli disaccordi ----- */
    pickInitiative(at) {
      if (!S().onboarded || S().session || this.active || !Array.isArray(A.INITIATIVES)) return null;
      const c = ctx(), r = R();
      const ok = A.INITIATIVES.filter(sc => sc.at.includes(at)
        && !r.seen[sc.id]
        && c.stage >= (sc.min || 0)
        && (!sc.h || (c.hour >= sc.h[0] && c.hour < sc.h[1]))
        && (!sc.ok || sc.ok(c)));
      return ok[0] || null;
    },

    /* ----- scene: battute in sequenza, con supporto a conversazioni ramificate a più turni ----- */
    play(sc, opts = {}) {
      if (this.active) return;
      const replay = !!opts.replay;
      this.active = sc.id;
      this.sceneTone = null;
      this.sceneSerious = false;
      vars();
      if (sc.bg) A.drawScene($('scene'), typeof sc.bg === 'function' ? sc.bg(ctx()) : sc.bg);
      if (sc.outfit) A.Hana.wear(typeof sc.outfit === 'function' ? sc.outfit(ctx()) : sc.outfit);
      const badge = replay ? 'Dal diario' : sc.date ? 'Appuntamento' : sc.promise ? 'Promessa' : sc.initiative ? 'Hana propone' : 'Scena della storia';
      if (A.ui) A.ui.toast(`<b>♥ ${sc.t}</b><span>${badge}</span>`, 'pink');
      const rootBeats = typeof sc.beats === 'function' ? sc.beats(ctx()) : sc.beats;
      const runSeq = (seq, onDone) => {
        const list = Array.isArray(seq) ? seq : [];
        let i = 0;
        const next = () => {
          if (i >= list.length) { onDone(); return; }
          const b = list[i++], c = ctx();
          if (!b || (b.if && !b.if(c))) { next(); return; }
          runBeat(b, next);
        };
        next();
      };
      const runBeat = (b, onDone) => {
        const c = ctx();
        if (b.bg) A.drawScene($('scene'), typeof b.bg === 'function' ? b.bg(c) : b.bg);
        if (b.outfit) A.Hana.wear(typeof b.outfit === 'function' ? b.outfit(c) : b.outfit);
        if (b.fx === 'fade') fade();
        if (b.fx === 'warm') warm();
        const lines = resolve(b.lines, c);
        const ch = (b.ch || []).filter(x => !x.if || x.if(c));
        if (ch.length) {
          say(lines, { choices: ch.map(x => ({ label: A.T(x.l), fn: () => {
            if (!replay) { apply(x, ctx()); A.save(); vars(); }
            if (x.bg) A.drawScene($('scene'), typeof x.bg === 'function' ? x.bg(ctx()) : x.bg);
            if (x.outfit) A.Hana.wear(typeof x.outfit === 'function' ? x.outfit(ctx()) : x.outfit);
            if (x.fx === 'fade') fade();
            if (x.fx === 'warm') warm();
            const l2 = resolve(x.lines, ctx());
            const followUp = () => {
              const subNext = typeof x.next === 'function' ? x.next(ctx()) : x.next;
              if (Array.isArray(subNext) && subNext.length) { runSeq(subNext, onDone); return; }
              onDone();
            };
            const subCh = (x.ch || []).filter(y => !y.if || y.if(ctx()));
            if (subCh.length) {
              runBeat({ lines: l2, ch: subCh }, followUp);
            } else if (l2.length) {
              say(l2, { after: followUp });
            } else {
              followUp();
            }
          } })) });
        } else if (lines.length) say(lines, { after: onDone });
        else onDone();
      };
      const finish = () => {
        this.active = null;
        this.sceneTone = null;
        this.sceneSerious = false;
        A.Hana.wear(null); A.drawScene($('scene'));
        if (!replay) {
          if (!sc.noSeen) R().seen[sc.id] = A.today();
          if (sc.end) sc.end(ctx());
          if (sc.bond) A.reward({ bond: sc.bond, why: sc.t });
          if (A.Letters) A.Letters.sync();
          A.checkAch();
          A.save();
        }
        const chain = !replay && sc.chain ? sc.chain(ctx()) : null;
        if (A.ui) { A.ui.flush(); A.ui.render(); }
        if (chain && A.SCENE_BY[chain] && !R().seen[chain]) { this.play(A.SCENE_BY[chain], opts); return; }
        if (opts.done) opts.done();
      };
      runSeq(rootBeats, finish);
    },
    /* la prima scena della storia pronta per questo momento: 'open' (apertura) o 'after' (fine sessione) */
    sceneFor(at) {
      if (!S().onboarded || S().session || this.active) return null;
      const c = ctx();
      return A.STORY.find(sc => sc.at.includes(at) && !R().seen[sc.id] && sc.ok(c)) || null;
    },
    diary() { const r = R(); return A.STORY.filter(sc => r.seen[sc.id]).sort((x, y) => r.seen[x.id] < r.seen[y.id] ? -1 : r.seen[x.id] > r.seen[y.id] ? 1 : 0); },

    /* ----- appuntamenti: uno al giorno, dopo aver raggiunto l'obiettivo ----- */
    canDate() {
      const k = A.today();
      return S().onboarded && !S().session && !this.active && R().dateDay !== k && A.day(k).min >= A.target(k).min;
    },
    date(done) {
      if (!this.canDate()) return false;
      const c = ctx(), r = R();
      const kind = c.couple ? 'coppia' : A.target(c.today).kind === 'prova' ? 'ripasso' : 'amici';
      let pool = A.DATES.filter(x => x.kind === kind && (!x.spicy || c.spicy) && (!x.ok || x.ok(c)));
      let dt = null;
      /* se a Natale hai regalato i biglietti della mostra, al primo appuntamento di coppia disponibile la mostra ha priorità */
      if (kind === 'coppia' && c.flags.gift === 'mostra' && !r.flags.mostraSeen) {
        dt = pool.find(x => x.id === 'c_mostra') || null;
      }
      if (!dt && c.spicy) {
        const freshSpicy = pool.filter(x => x.spicy && x.id !== r.lastDate && !r.ev['dt_' + x.id]);
        if (freshSpicy.length) dt = A.pick(freshSpicy);
      }
      if (!dt) {
        if (pool.length > 1) pool = pool.filter(x => x.id !== r.lastDate);
        dt = A.pick(pool);
      }
      r.dateDay = c.today; r.lastDate = dt.id; r.ev['dt_' + dt.id] = c.today; A.checkAch(); A.save();
      this.play({ id: 'date_' + dt.id, t: dt.t, bg: dt.bg, outfit: dt.outfit, beats: dt.beats, end: dt.end, bond: 6, date: true }, { done });
      return true;
    },

    /* ----- dichiararsi prima dell'esame: Hana rimanda, ma se lo ricorda ----- */
    canConfess() { const c = ctx(); return c.stage >= 4 && !c.passed && !R().flags.early && !R().ended && !this.active; },
    confess(done) { if (this.canConfess()) this.play(A.SCENE_BY.X1, { done }); },
    examDone(done) {
      R().examDone = A.today(); A.save();
      if (A.Letters) A.Letters.sync();
      const sc = this.sceneFor('open');
      if (sc) this.play(sc, { done }); else if (done) done();
    },

    /* ----- domanda del giorno: le domande si fanno più personali con le tappe ----- */
    question() {
      const c = ctx(), r = R();
      if (r.qDay === c.today || !S().onboarded) return null;
      const lvl = c.couple || c.stage >= 4 ? 2 : c.stage >= 2 ? 1 : 0;
      const pool = A.QUESTIONS.filter(q => q.lvl <= lvl && r.answers[q.id] == null);
      if (!pool.length) return null;
      const top = Math.max(...pool.map(q => q.lvl));
      return pool.find(q => q.lvl === top);
    },
    answer(q, val) {
      R().answers[q.id] = String(val).slice(0, 140); R().qDay = A.today();
      if (q.seriousOpts && q.seriousOpts.includes(val)) this.setTodayTone('t', { serious: true, noSave: true });
      A.reward({ bond: 3, why: 'Una confidenza a Hana' });
      vars();
      const c = Object.assign(ctx(), { a: R().answers[q.id] });
      return resolve(q.reply, c).concat(resolve(q.share, ctx()));
    },
    questionFollowUp(q, val) {
      if (!q || !q.followUp) return null;
      const c = Object.assign(ctx(), { a: val != null ? val : R().answers[q.id] });
      const fu = typeof q.followUp === 'function' ? q.followUp(c) : q.followUp;
      if (!fu || !Array.isArray(fu.ch) || !fu.ch.length) return null;
      return {
        lines: resolve(fu.lines, c),
        ch: fu.ch.filter(x => !x.if || x.if(c)).map(x => ({
          label: A.T(x.l),
          run: () => {
            apply(x, ctx());
            A.save(); vars();
            return resolve(x.lines, ctx());
          }
        }))
      };
    },
    skipQ() { R().qDay = A.today(); A.save(); },

    /* ----- eventi casuali: separata la scelta dalla registrazione (si segna visto solo quando va a schermo) ----- */
    pickEvent(at) {
      const c = ctx(), r = R();
      const ok = A.EVENTS.filter(e => e.at === at && c.stage >= (e.min || 0) && (e.max == null || c.stage <= e.max)
        && (!e.couple || c.couple) && (!e.intense || c.intense) && (!e.spicy || c.spicy)
        && (!e.h || (c.hour >= e.h[0] && c.hour < e.h[1]))
        && (!e.need || r.answers[e.need] != null)
        && (!e.ok || e.ok(c))
        && !(e.once && r.ev[e.id])
        && !(e.cd && r.ev[e.id] && A.diffDays(r.ev[e.id], c.today) < e.cd));
      if (!ok.length) return null;
      const tot = ok.reduce((s, e) => s + (e.w || 1), 0);
      let x = Math.random() * tot, pick = ok[0];
      for (const e of ok) { x -= e.w || 1; if (x < 0) { pick = e; break; } }
      vars();
      return {
        id: pick.id,
        lines: resolve(pick.lines, c),
        commit: () => this.commitEvent(pick.id)
      };
    },
    commitEvent(id) {
      if (!id) return;
      R().ev[id] = A.today();
      A.save();
    },
    event(at, opts = {}) {
      const picked = this.pickEvent(at);
      if (!picked) return null;
      if (opts.commit !== false) picked.commit();
      return picked.lines;
    },
    poke(zone) {
      const now = Date.now();
      this.pokeT = this.pokeT.filter(t => now - t < 4000); this.pokeT.push(now);
      const c = ctx(), n = this.pokeT.length;
      vars();
      if (c.seriousToday && zone !== 'head' && n <= 2) {
        return [c.historyTone === 'c'
          ? 'calm|Niente punzecchiature oggi, {nick}: se hai voglia di stare un po\' tranquilli ci sono.'
          : 'calm|Sono qui accanto a te, {nick}. Nessuna fretta oggi.'];
      }
      if (R().pout === c.today && c.intense) { R().pout = null; A.save(); return ['pout|Non pensare di cavartela così...', "shy|...ok, forse un po' sì. Vieni qui."]; }
      if (zone === 'head' && n <= 2) {
        if (c.spicy) return [A.pick(c.couple || c.stage >= 3 ? [
          'heated|Mmh... accarezzarmi i capelli così mentre mi guardi con quello sguardo è sleale, {nick}.',
          'shy|Così mi sciogli del tutto... e poi non mi prendo la responsabilità di quello che succede dopo.'
        ] : [
          'shy|Ehi... mi spettini così. ...Però non ho detto di smettere, {nick}.',
          'heated|Mi piace quando sei così dolce... mi fai venire voglia di avvicinarmi ancora un po’.'
        ])];
        if (c.couple) return [A.pick([
          'love|Mmh... non smettere. È il mio premio preferito dopo lo studio.',
          'shy|Così mi fai fare le fusa, {nick}...'
        ])];
        if (c.stage >= 2) return [A.pick([
          'shy|Ehi! Mi spettini... però ammetto che è piacevole.',
          'happy|Hehe... grazie, {nick}. Mi ricarichi subito!'
        ])];
        return [A.pick([
          'shy|O-oh! Una carezza a sorpresa? ...Grazie, {nick}.',
          'happy|Hehe, sembro un gatto così! Dai, torniamo a fare squadra.'
        ])];
      }
      if (zone === 'bust' && n <= 2) {
        if (c.spicy) return [A.pick(c.couple || c.stage >= 3 ? [
          'heated|E-ehi, {nick}... se mi tocchi lì mentre parliamo di grafi non rispondo più di me.',
          'heated|Mmh... hai proprio voglia di distrarmi oggi, eh? ...Avvicinati allora.'
        ] : [
          'heated|Ehi! Mani piuttosto audaci, {nick}... però ammetto che mi fai arrossire.',
          'shy|O-oh! Non avvisare prima? ...Se continui così finiamo a studiare tutt\'altro.'
        ])];
        if (c.couple) return [A.pick([
          'shy|E-ehi, {nick}! ...Guarda che poi mi fai perdere il filo del discorso!',
          'love|Hehe... sempre a cercarmi, eh? ...Ok, ma prima finiamo almeno un capitolo.'
        ])];
        if (c.stage >= 2) return [A.pick([
          'shy|E-ehi! Dove metti le mani, {nick}?! ...Mi hai fatta sobbalzare!',
          'surprised|O-oh! Guarda che sono sensibile lì... torna a guardare lo schermo, dai!'
        ])];
        return [A.pick([
          'surprised|E-ehi! Dove clicchi, {nick}?! ...Concentrati su ASD!',
          'shy|O-oh! Mi hai fatta sobbalzare... le mani sugli appunti, grazie!'
        ])];
      }
      if (n === 3) {
        if (c.spicy) return [c.couple || c.stage >= 3 ? 'heated|Continua pure a toccarmi così... ma ti avviso che tra cinque secondi chiudo la porta a chiave.' : 'heated|Mani lunghe oggi, {nick}? ...Non ho detto di toglierle.'];
        if (c.couple) return ['shy|Ehi... se continui a toccarmi così, mi fai venire voglia di chiudere i libri subito.'];
        if (c.stage >= 4) return ['shy|Mmh... così mi fai venire i brividi. Smettila. O no, aspetta...'];
        return ['shy|Ehi... così mi fai il solletico.'];
      }
      if (n === 5) {
        if (c.spicy) return [c.couple || c.stage >= 3 ? 'heated|Basta provocarmi, {nick}. Adesso ti prendo per il colletto e non ti lascio respirare finché non mi chiedi tregua.' : 'heated|Ok, l\'hai voluto tu: smetti di fare finta di studiare e vieni più vicino.'];
        if (c.couple) return ['love|Basta, ti sei cercat[o|a] i guai. Adesso ti bacio finché non arrossisci tu.'];
        if (c.stage >= 4) return ['pout|Guarda che dopo l\'esame te la faccio pagare con gli interessi, {nick}.'];
        return c.stage >= 2 ? ['pout|Guarda che ti mordo.'] : ['surprised|Ok, ok, ci sono! Sono qui!'];
      }
      if (n > 5) return null;
      const ev = this.event('poke');
      if (ev) return ev;
      if (c.spicy) return [A.pick(c.couple || c.stage >= 3 ? [
        'heated|Mi tocchi così solo per farmi perdere la concentrazione, vero {nick}? Sta funzionando benissimo.',
        'heated|Sì? Se continui a cercarmi così, oggi gli appunti restano chiusi.',
        'proud|Attent[o|a] a come mi guardi, {nick}: stasera non ho nessuna voglia di fare la brava.'
      ] : [
        'heated|Ehi, {nick}... mi piace quando sei così dirett[o|a].',
        'proud|Stai cercando attenzione? Dimmi cosa vuoi davvero — senza giri di parole.'
      ])];
      if (c.couple) return [A.pick([
        'love|Sì, {nick}? Se vuoi un bacio basta chiedere.',
        'shy|Mi piace quando cerchi la mia attenzione così.',
        'wink|Ogni volta che mi tocchi così mi distrai ancora di più, lo sai vero?'
      ])];
      if (c.stage >= 4) return [A.pick([
        'shy|Ehi... non guardare me così, guarda gli appunti. Altrimenti non rispondo di me.',
        'love|Sì, {nick}? ...Mi si accelera il cuore anche solo così.'
      ])];
      return [A.pick(c.tone === 'c' ? ['wink|Sì? Hai bisogno di me o mi stai solo stuzzicando?', 'happy|Dimmi, {nick}!'] : ['happy|Ehi, {nick}! Sono qui.', 'calm|Dimmi tutto, ti ascolto.'])];
    },

    /* ----- apertura: assenza (mancanza, mai colpa) e ricordi di ieri (senza bruciare eventi finché non vanno a schermo) ----- */
    opening(opts = {}) {
      const c = ctx(), r = R(), out = { lines: [], absent: 0, checkAbsence: 0, event: null };
      if (r.lastOpen === c.today) return out;
      const gap = r.lastOpen ? A.studyGap(r.lastOpen, c.today) - 1 : 0;
      r.lastOpen = c.today; out.absent = gap;
      vars();
      if (opts.skipContent) { A.save(); return out; }
      if (gap >= 2 && c.intense && c.stage >= 1) {
        /* protezione anti-broncio: chiediamo prima se va tutto bene, così nei giorni di ansia resta dolce */
        out.checkAbsence = gap;
        out.abs = true;
      } else if (gap === 1 && c.intense && c.stage >= 1) {
        out.lines.push(...resolve(A.ABSENCE.i1, c));
        r.pout = c.today;
        out.abs = true;
      } else if (gap >= 2 && gap <= 3) {
        out.lines.push(...resolve(A.ABSENCE.soft, c));
        out.abs = true;
      }
      if (!out.lines.length && !out.checkAbsence && c.stage >= 1) {
        const yk = A.addDays(c.today, -1), y = A.S.days[yk];
        const w = A.S.wins.find(x => x.d === yk && x.auto && x.t.includes(' su '));
        if (y && (y.mood === 'ansia' || y.mood === 'troppo')) {
          out.lines.push(y.mood === 'ansia' ? 'calm|Ieri eri in ansia. Oggi come va? Ci sono, in ogni caso.' : 'calm|Ieri ti sentivi sopraffatt[o|a]. Oggi lo spezziamo in pezzi piccoli, se serve.');
        } else if (y && y.boss) {
          out.lines.push(`proud|Ieri hai sconfitto ${y.boss}! Me lo sono ancora segnato nel quaderno.`);
        } else if (y && y.moodle) {
          out.lines.push('calm|Ieri hai retto una simulazione Moodle intera. Oggi correggiamo con calma o facciamo un ripasso leggero?');
        } else if (w && Math.random() < 0.6) {
          out.lines.push(`normal|Ieri hai lavorato su ${w.t.split(' su ').pop()}. Ci torniamo sopra o cambiamo argomento?`);
        }
      }
      if (!out.abs && !opts.skipEvent && Math.random() < 0.35) {
        const ev = this.pickEvent('open');
        if (ev) {
          out.event = ev;
          out.lines.push(...ev.lines);
          if (opts.commitEvent) ev.commit();
        }
      }
      A.save();
      return out;
    },
    /* ----- regia unificata: 1. scena in scadenza -> 2. promessa pronta -> 3. novità/iniziativa/evento -> 4. abituale ----- */
    direct(at, opts = {}) {
      const c = ctx();
      if (at === 'open') {
        const sc = this.sceneFor('open');
        if (sc) {
          /* registra solo il passaggio di giornata, senza estrarre né bruciare eventi open */
          this.opening({ skipContent: true });
          return { kind: 'scene', priority: 1, scene: sc };
        }
        const op = this.opening({ skipEvent: true });
        if (op.checkAbsence) return { kind: 'absence', priority: 1, opening: op };
        const pr = !op.abs ? this.duePromise('open') : null;
        if (pr) return { kind: 'promise', priority: 2, promise: pr, scene: this.promiseScene(pr), opening: op };
        const init = !op.abs ? this.pickInitiative('open') : null;
        if (init) return { kind: 'initiative', priority: 3, scene: init, opening: op };
        const ev = !op.abs && (!op.lines.length || Math.random() < 0.45) ? this.pickEvent('open') : null;
        if (ev) return { kind: 'event', priority: 3, event: ev, opening: op };
        return { kind: 'routine', priority: 4, opening: op };
      }
      if (at === 'after') {
        const sc = this.sceneFor('after');
        if (sc) return { kind: 'scene', priority: 1, scene: sc };
        const pr = this.duePromise('after');
        if (pr) return { kind: 'promise', priority: 2, promise: pr, scene: this.promiseScene(pr) };
        const init = this.pickInitiative('after');
        if (init) return { kind: 'initiative', priority: 3, scene: init };
        const late = this.afterSession(opts.min || 0, opts.mode || 'focus');
        if (late.length) return { kind: 'novelty', priority: 3, lines: late };
        return { kind: 'routine', priority: 4, lines: [this.sessionEndLine(opts.min || 0, opts.mode || 'focus')] };
      }
      return { kind: 'routine', priority: 4, lines: [] };
    },
    resolveAbsence(gap, anxious) {
      const r = R();
      vars();
      if (anxious) {
        A.day().mood = 'ansia';
        A.emit('checkin');
        if (A.Letters) A.Letters.sync();
        A.save();
        return resolve(A.ABSENCE.anxious, ctx());
      }
      if (gap <= 3) r.pout = A.today();
      A.save();
      return resolve(gap <= 3 ? A.ABSENCE.i2 : A.ABSENCE.i4, ctx());
    },

    /* fine sessione: gelosia giocosa notturna e momenti sensuali nelle tappe alte */
    afterSession(min, mode) {
      this.last = { min, mode };
      const c = ctx();
      if (c.intense && c.stage >= 2 && c.hour >= 1 && c.hour < 4 && mode !== 'break') {
        return c.couple
          ? ['pout|Le ' + c.hour + ' di notte... chi ti tiene svegli[o|a]? Se non sono io, non vale.', 'shy|Chiudi tutto e vieni a letto. È un ordine. Con promessa di coccole.']
          : ['pout|Le ' + c.hour + ' di notte... chi ti tiene svegli[o|a]? Spero solo i grafi.', 'shy|Adesso a dormire. È un ordine. Affettuoso, ma un ordine.'];
      }
      if (c.spicy && mode !== 'break' && min >= 20 && c.hour >= 20 && Math.random() < 0.55) {
        return c.couple
          ? ['heated|La stanza è silenziosa, la sessione è finita e io indosso qualcosa di troppo leggero per parlare di algoritmi...', 'heated|Vieni qui, {nick}. Adesso spegniamo lo schermo.']
          : ['heated|Dopo una sessione così la sera tardi mi fai venire pensieri decisamente poco accademici, {nick}.', 'proud|Fai una pausa breve... o lasciati distrarre un momento da me.'];
      }
      if (c.couple && mode !== 'break' && min >= 25 && c.hour >= 21 && Math.random() < 0.5) {
        return ['shy|Sai che studiare con te la sera tardi sta diventando pericoloso per il mio autocontrollo?', 'love|Finisci il giro, poi posiamo tutto e ci prendiamo la nostra serata.'];
      }
      return [];
    },
    afterQuiz(n) {
      const c = ctx(), r = R();
      if (!c.intense || c.stage < 2 || n < 10 || r.ev.anki === c.today) return [];
      r.ev.anki = c.today; A.save();
      return [c.couple ? `pout|${n} carte di fila con Anki. Devo preoccuparmi? ...Vieni qui che ti faccio dimenticare le flashcard per cinque minuti.` : 'pout|Passi più tempo con Anki che con me, sai? ...Va bene, Anki è utile. Ma io sono più carina.'];
    }
  };
})();
