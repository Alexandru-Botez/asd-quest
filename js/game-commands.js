/* ASD Quest — comandi centralizzati di stato (usati dalla UI al posto di mutazioni dirette + A.save).
   Caricato subito dopo js/game.js (compatibile file://, zero DOM). */
window.AQ = window.AQ || {};
(function () {
  const A = AQ;

  A.Session = {
    start(min, mode, topic) {
      const m = mode || 'focus', h = A.now().getHours();
      A.S.session = { mode: m, dur: min * 60000, start: Date.now(), paused: 0, pausedAt: null, topic: topic?.n || '', topicId: topic?.id || '', mid: 0 };
      if (m !== 'break' && h >= 5 && h < 11) A.emit('early');
      if (m !== 'break' && h >= 5 && h < 9) A.unlock('early');
      A.save();
      return A.S.session;
    },
    markMid(elapsedMin) {
      if (!A.S.session) return;
      A.S.session.mid = elapsedMin;
      A.save();
    },
    clear() {
      const prev = A.S.session;
      if (!prev) return null;
      A.S.session = null;
      A.save();
      return prev;
    },
    togglePause() {
      const s = A.S.session; if (!s) return null;
      if (s.pausedAt) { s.paused += Date.now() - s.pausedAt; s.pausedAt = null; } else s.pausedAt = Date.now();
      A.save();
      return s;
    },
    recordOutcome(log, topicId, level) {
      if (!log || !topicId) return false;
      log.topicId = topicId; log.result = +level;
      if ((A.S.topics[topicId] || 0) < +level) return 'advance';
      A.save();
      return 'saved';
    }
  };

  A.Rifugio = {
    setMood(k) {
      const d = A.day(), first = !d.mood;
      d.mood = k; A.save();
      A.emit('checkin');
      if (first) A.reward({ bond: 3, why: 'Check-in con Hana' });
      if (A.Letters) A.Letters.sync();
      return { first };
    },
    markRest() {
      if (!A.canRest()) return false;
      A.day().rest = true; A.markActive(); A.save();
      return true;
    },
    logWorry() {
      A.S.stats.worry++;
      A.emit('worry'); A.reward({ bond: 3, why: 'Svuota-preoccupazioni' });
      if (A.Letters) A.Letters.sync();
    },
    addReframe({ sit, th, ev, alt }) {
      A.S.thoughts.unshift({ d: A.today(), sit, th, ev, alt });
      A.emit('reframe'); A.reward({ bond: 2, why: 'Riformulazione' }); A.save();
    },
    addPlan(ifTxt, thenTxt) {
      A.S.plans.unshift({ if: ifTxt, then: thenTxt, d: A.today() });
      A.S.plans = A.S.plans.slice(0, 20);
      A.emit('plan'); A.save();
    },
    addWoop({ w, o, ob, pl }) {
      A.S.woops.unshift({ w, o, ob, pl, d: A.today() });
      A.S.plans.unshift({ if: ob, then: pl, d: A.today() });
      A.emit('plan'); A.checkAch(); A.save();
    },
    addWin(text) {
      A.S.wins.unshift({ d: A.today(), t: text });
      A.emit('win'); A.reward({ bond: 1, why: 'Vittoria salvata' }); A.save();
    },
    setTask(text) { A.S.steps.task = text; A.save(); },
    addStep(text) { A.S.steps.list.push({ t: text, done: false }); A.save(); },
    toggleStep(idx, done) {
      const it = A.S.steps.list[+idx]; if (!it) return false;
      it.done = !!done;
      const rewarded = it.done && !it.rewarded;
      if (rewarded) { it.rewarded = true; A.reward({ xp: 3, why: 'Micro-passo' }); A.emit('step'); }
      A.save();
      return rewarded;
    },
    deleteStep(idx) { A.S.steps.list.splice(+idx, 1); A.save(); },
    applyStepTemplate(fallbackTask, items) {
      const st = A.S.steps;
      st.task = st.task || fallbackTask;
      st.list = items.map(t => ({ t: A.T(t), done: false }));
      A.save();
    }
  };

  A.Profile = {
    completeOnboarding(name, gender) {
      A.S.name = String(name || '').trim().slice(0, 30);
      A.S.gender = gender;
      A.S.onboarded = true;
      A.S.seen.p0 = A.today();
      A.save(true);
    },
    markSeen(key, day) {
      const d = day || A.today();
      if (A.S.seen[key] === d) return false;
      A.S.seen[key] = d;
      A.save();
      return true;
    },
    setSetting(key, val) {
      A.S.settings[key] = val;
      A.save();
    },
    applySetting(key, rawVal) {
      const s = A.S, st = s.settings, fx = { redrawHana: false, redrawScene: false, applyTheme: false, spicyOpened: false };
      if (key === 'name') s.name = String(rawVal || '').trim().slice(0, 30);
      else if (key === 'gender' && ['m', 'f', 'n'].includes(rawVal)) s.gender = rawVal;
      else if (key === 'focus') st.focus = Math.max(5, Math.min(240, Math.round(+rawVal || 25)));
      else if (key === 'brk') st.brk = Math.max(1, Math.min(30, Math.round(+rawVal || 5)));
      else if (key === 'exam') { st.exam = String(rawVal || ''); if (A.Letters) A.Letters.sync(true); }
      else if (key === 'bundle') st.bundle = String(rawVal || '').trim().slice(0, 80);
      else if (key === 'quiet') st.quiet = !!rawVal;
      else if (key === 'sound') st.sound = !!rawVal;
      else if (key === 'intensity') st.intensity = rawVal === 'intensa' ? 'intensa' : 'dolce';
      else if (key === 'spicy') {
        const was = !!st.spicy;
        st.spicy = !!rawVal;
        if (!st.spicy && s.outfit === 'night') { s.outfit = 'divisa'; fx.redrawHana = true; }
        if (A.Letters) A.Letters.sync();
        if (!was && st.spicy) fx.spicyOpened = true;
      } else if (key === 'theme') {
        st.theme = ['light', 'dark'].includes(rawVal) ? rawVal : 'system';
        fx.applyTheme = true;
      } else if (key === 'motion') {
        st.motion = A.MOTIONS.includes(rawVal) ? rawVal : 'full';
        fx.applyTheme = true; fx.redrawScene = true;
      }
      A.save();
      return fx;
    },
    patchInputs({ name, focus, brk, exam, bundle }) {
      let changed = false;
      const s = A.S, st = s.settings;
      if (name != null) { const v = String(name).trim().slice(0, 30); if (v !== s.name) { s.name = v; changed = true; } }
      if (focus != null) { const v = Math.max(5, Math.min(240, Math.round(+focus || 25))); if (v !== st.focus) { st.focus = v; changed = true; } }
      if (brk != null) { const v = Math.max(1, Math.min(30, Math.round(+brk || 5))); if (v !== st.brk) { st.brk = v; changed = true; } }
      if (exam != null && exam !== st.exam) { st.exam = String(exam); if (A.Letters) A.Letters.sync(true); changed = true; }
      if (bundle != null) { const v = String(bundle).trim().slice(0, 80); if (v !== st.bundle) { st.bundle = v; changed = true; } }
      if (changed) A.save();
      return changed;
    },
    setOutfit(id) { A.S.outfit = id; A.save(); },
    selectScene(id) {
      const sc = A.SCENES.find(x => x.id === id);
      if (!sc) return false;
      if (A.sceneOpen(sc)) { A.S.bg = id; A.save(); return true; }
      return A.buy('bg', id);
    },
    addCustomTopic(group, name) {
      const n = String(name || '').trim(); if (!n) return false;
      A.S.custom.push({ id: 'c_' + Date.now().toString(36), g: group, n });
      A.save();
      return true;
    },
    addManualExam(day, min) {
      const i = A.S.exams.push({ day, min: +min, score: '', errors: [] }) - 1;
      A.save();
      return i;
    },
    setExamScore(index, mark) {
      A.S.exams[index].score = String(mark || '').trim().slice(0, 24);
      return A.save();
    }
  };
})();
