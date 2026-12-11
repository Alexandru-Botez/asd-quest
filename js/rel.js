/* ASD Quest — motore della relazione con Hana: tappe, scene, appuntamenti, domande del giorno, eventi.
   I contenuti (dialoghi) sono in story.js; qui ci sono solo le regole. */
(function () {
  const A = AQ, S = () => A.S, R = () => A.S.rel;
  const say = (l, o) => A.Dlg.say(l, o);
  const $ = id => document.getElementById(id);

  A.examDay = () => S().settings.exam || A.PLAN_END;
  /* l'esame è passato: pulsante «Ho fatto l'esame», oppure dalla sera (18:00) del giorno dell'esame */
  A.examPassed = () => { const k = A.today(), e = A.examDay(); return !!R().examDone || k > e || (k === e && A.now().getHours() >= 18); };

  const ctx = () => {
    const s = S(), r = s.rel, d = A.day(), stage = A.bondTier();
    return {
      s, r, stage, today: A.today(), hour: A.now().getHours(), tone: r.c > r.t ? 'c' : 't',
      couple: r.ended === 'couple', ended: r.ended, flags: r.flags, ans: r.answers, mood: d.mood,
      /* la modalità intensa e il tono piccante si spengono nei giorni di ansia o sopraffazione */
      intense: s.settings.intensity === 'intensa' && d.mood !== 'ansia' && d.mood !== 'troppo',
      spicy: !!s.settings.spicy && d.mood !== 'ansia' && d.mood !== 'troppo',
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
    if (!st || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const o = document.createElement('div'); o.className = 'fadeov'; st.appendChild(o);
    setTimeout(() => o.remove(), 3500);
  };
  const warm = () => {
    const st = $('stage');
    if (!st || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const o = document.createElement('div'); o.className = 'warmov'; st.appendChild(o);
    setTimeout(() => o.remove(), 4200);
  };
  const apply = x => {
    if (x.tone === 'c') R().c++;
    if (x.tone === 't') R().t++;
    if (x.set) Object.entries(x.set).forEach(([k, v]) => { if (k === 'nick') R().nick = v; else R().flags[k] = v; });
  };

  A.Rel = {
    active: null, last: null, pokeT: [],
    stageName() { return R().ended === 'couple' ? 'Insieme' : R().ended === 'friend' ? 'Amicizia profonda' : A.BOND[A.bondTier()].n; },
    tone() { return R().c > R().t ? 'c' : 't'; },

    /* ----- saluti e fine sessione adattati a tappa, tono e relazione ----- */
    greetLine(h) {
      const c = ctx(), L = A.LINES;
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

    /* ----- scene: battute in sequenza, con scelte che spostano il tono e salvano dei segni ----- */
    play(sc, opts = {}) {
      if (this.active) return;
      const replay = !!opts.replay;
      this.active = sc.id; vars();
      if (sc.bg) A.drawScene($('scene'), typeof sc.bg === 'function' ? sc.bg(ctx()) : sc.bg);
      if (sc.outfit) A.Hana.wear(typeof sc.outfit === 'function' ? sc.outfit(ctx()) : sc.outfit);
      if (A.ui) A.ui.toast(`<b>♥ ${sc.t}</b><span>${replay ? 'Dal diario' : sc.date ? 'Appuntamento' : 'Scena della storia'}</span>`, 'pink');
      const beats = typeof sc.beats === 'function' ? sc.beats(ctx()) : sc.beats;
      let i = 0;
      const next = () => {
        if (i >= beats.length) { finish(); return; }
        const b = beats[i++], c = ctx();
        if (b.if && !b.if(c)) { next(); return; }
        if (b.bg) A.drawScene($('scene'), typeof b.bg === 'function' ? b.bg(c) : b.bg);
        if (b.outfit) A.Hana.wear(typeof b.outfit === 'function' ? b.outfit(c) : b.outfit);
        if (b.fx === 'fade') fade();
        if (b.fx === 'warm') warm();
        const lines = resolve(b.lines, c);
        const ch = (b.ch || []).filter(x => !x.if || x.if(c));
        if (ch.length) {
          say(lines, { choices: ch.map(x => ({ label: A.T(x.l), fn: () => {
            if (!replay) { apply(x); A.save(); vars(); }
            if (x.bg) A.drawScene($('scene'), typeof x.bg === 'function' ? x.bg(ctx()) : x.bg);
            if (x.outfit) A.Hana.wear(typeof x.outfit === 'function' ? x.outfit(ctx()) : x.outfit);
            if (x.fx === 'fade') fade();
            if (x.fx === 'warm') warm();
            const l2 = resolve(x.lines, ctx());
            if (l2.length) say(l2, { after: next }); else next();
          } })) });
        } else if (lines.length) say(lines, { after: next });
        else next();
      };
      const finish = () => {
        this.active = null;
        A.Hana.wear(null); A.drawScene($('scene'));
        if (!replay) {
          R().seen[sc.id] = A.today();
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
      next();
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
      A.reward({ bond: 3, why: 'Una confidenza a Hana' });
      vars();
      return resolve(q.reply, Object.assign(ctx(), { a: R().answers[q.id] })).concat(resolve(q.share, ctx()));
    },
    skipQ() { R().qDay = A.today(); A.save(); },

    /* ----- eventi casuali con condizioni, attesa e «già visto» ----- */
    event(at) {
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
      r.ev[pick.id] = c.today; A.save(); vars();
      return resolve(pick.lines, c);
    },
    poke(zone) {
      const now = Date.now();
      this.pokeT = this.pokeT.filter(t => now - t < 4000); this.pokeT.push(now);
      const c = ctx(), n = this.pokeT.length;
      vars();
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

    /* ----- apertura: assenza (mancanza, mai colpa) e ricordi dei giorni scorsi ----- */
    opening() {
      const c = ctx(), r = R(), out = { lines: [], absent: 0, checkAbsence: 0 };
      if (r.lastOpen === c.today) return out;
      const gap = r.lastOpen ? A.diffDays(r.lastOpen, c.today) - 1 : 0;
      r.lastOpen = c.today; out.absent = gap;
      vars();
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
      if (!out.abs && Math.random() < 0.35) { const e = this.event('open'); if (e) out.lines.push(...e); }
      A.save();
      return out;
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
