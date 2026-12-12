/* ASD Quest — stato, salvataggio e regole di gioco (XP, missioni, serie, carte). */
window.AQ = window.AQ || {};
(function () {
  const A = AQ;

  /* ---------- date locali ---------- */
  A.offset = 0; // giorni di spostamento, solo per test
  A.now = () => new Date(Date.now() + A.offset * 864e5);
  A.dkey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  A.today = () => A.dkey(A.now());
  A.parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  A.addDays = (s, n) => { const d = A.parseD(s); d.setDate(d.getDate() + n); return A.dkey(d); };
  A.diffDays = (a, b) => Math.round((A.parseD(b) - A.parseD(a)) / 864e5);
  A.fmtD = (s, opt) => A.parseD(s).toLocaleDateString('it-IT', opt || { day: 'numeric', month: 'short' });

  /* ---------- quantità di movimento (Impostazioni › Aspetto › Animazioni) ----------
     full = tutto; lite = Hana respira e sbatte le palpebre, niente particelle, parallasse e salti;
     off = tutto fermo. «Riduci movimento» del sistema vince sempre e vale come off. */
  A.MOTIONS = ['full', 'lite', 'off'];
  A.motion = () => {
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return 'off';
    const m = A.S && A.S.settings && A.S.settings.motion;
    return m === 'lite' || m === 'off' ? m : 'full';
  };

  /* ---------- stato e sistema di salvataggio ---------- */
  A.KEY = 'asdquest.v1';
  A.BAK_KEY = 'asdquest.v1.bak';
  A.SNAP_KEY = 'asdquest.v1.snap';
  A.META_KEY = 'asdquest.v1.meta';
  A.ARCHIVE_KEY = 'asdquest.v1.campaign';
  A.fresh = () => ({
    v: 1, created: A.today(), name: '', gender: 'n', onboarded: false,
    xp: 30, petals: 20, bond: 0, titles: [1], lvPaid: 1,
    days: {}, streak: { count: 0, best: 0, last: null, freezes: 1 },
    cards: {}, pity: 0, topics: {}, custom: [], ach: {}, achClaimed: {},
    review: {}, starMax: {}, transferred: {}, legacyRaw: '', sessions: [], exams: [],
    owned: { bg: ['aula'] }, bg: 'aula', outfit: 'divisa',
    wins: [], plans: [], woops: [], thoughts: [], steps: { task: '', list: [] },
    tools: {}, seen: {}, letters: { unlocked: {}, read: {}, replies: {}, fav: {}, surprises: [], sealedSeen: {} }, claimed: {},
    plan: null, oral: null,
    settings: { compact: true, sound: true, focus: 25, brk: 5, bundle: '', exam: '', quiet: false, intensity: 'dolce', spicy: false, theme: 'system', motion: 'full' },
    /* relazione con Hana: tono (c = complice, t = tenero), tono di oggi, scene viste, scelte, risposte, eventi, promesse */
    rel: { c: 0, t: 0, todayTone: null, stage: 0, seen: {}, flags: {}, answers: {}, ev: {}, promises: [], nick: '', lastOpen: null, qDay: null, dateDay: null, lastDate: null, examDone: null, ended: null, pout: null },
    session: null, stats: { min: 0, sessions: 0, quiz: 0, worry: 0, moodle: 0, night: 0, breaks: 0, returns: 0, gifts: 0, firstBoss: '' }
  });

  const num = (v, def, min = 0) => { const n = Number(v); return Number.isFinite(n) && n >= min ? n : def; };

  /* ---------- livelli e titoli (servono già al caricamento del salvataggio) ---------- */
  A.need = n => 80 + 20 * n;
  A.levelInfo = (xp = A.S.xp) => {
    let lv = 1, rest = xp;
    while (rest >= A.need(lv)) { rest -= A.need(lv); lv++; }
    return { lv, cur: rest, need: A.need(lv) };
  };
  /* titoli: livello E argomenti del corso a st stelle; una volta ottenuti restano */
  A.titleReqIds = t => t.req === 'all' ? A.TOPICS.map(x => x.id) : t.req;
  A.titleTopicsOk = (t, st = A.S) => A.titleReqIds(t).every(id => ((st.topics || {})[id] || 0) >= t.st);
  A.titleReady = (t, st = A.S) => A.levelInfo(num(st.xp, 0, 0)).lv >= t.lv && A.titleTopicsOk(t, st);
  A.titleMissing = (t, st = A.S) => A.titleReqIds(t).filter(id => ((st.topics || {})[id] || 0) < t.st);
  A.titleNow = (st = A.S) => { const own = (st && st.titles) || [1]; return A.TITLES.filter(t => own.includes(t.lv)).pop() || A.TITLES[0]; };
  A.title = (st = A.S) => A.titleNow(st).n;
  A.tier = lv => { let t = A.TIERS[0]; A.TIERS.forEach(x => { if (lv >= x.from) t = x; }); return t; };
  A.xpToRank = target => {
    const { lv, cur } = A.levelInfo();
    let remaining = -cur;
    for (let n = lv; n < target; n++) remaining += A.need(n);
    return Math.max(0, remaining);
  };

  const readJSON = key => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } };
  // Blocca anche gli autosalvataggi pendenti e quelli di pagehide.
  A.erased = false;
  const writeRaw = (key, str) => {
    if (A.erased) throw new Error('Profilo eliminato');
    localStorage.setItem(key, str);
  };
  A.eraseProfile = () => {
    try {
      for (const key of [A.ARCHIVE_KEY, A.SNAP_KEY, A.BAK_KEY, A.META_KEY, A.KEY]) {
        localStorage.removeItem(key);
        if (localStorage.getItem(key) !== null) throw new Error('Rimozione incompleta');
      }
      A.erased = true;
      A.S = A.fresh();
      return true;
    } catch (e) { return saveError(e); }
  };
  const record = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const validDay = k => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k) && A.dkey(A.parseD(k)) === k;
  /* Le date del corso originale sono il modello. Conserviamo solo i parametri. */
  A.makePlan = spec => {
    if (!record(spec)) return null;
    const { start, end, exam, weekdays } = spec;
    if (![start,end,exam].every(validDay) || start < '1901-01-01' || exam > '2098-12-31'
        || end < start || exam < end || A.diffDays(start, exam) > 365 || !Array.isArray(weekdays)) return null;
    const week = [1,2,3,4,5,6,0].filter(n => weekdays.includes(n));
    const days = [];
    for (let k = start; k <= end; k = A.addDays(k, 1)) {
      if (week.includes(A.parseD(k).getDay())) days.push(k);
    }
    if (days.length < 6) return null;
    const phases = A.PHASES.map(p => ({ ...p }));
    Object.assign(phases[0], { from: A.addDays(start,-10), to: A.addDays(start,-1) });
    Object.assign(phases[6], { from: A.addDays(end,1) });
    // Quote proporzionali, con almeno un giorno per capitolo e due per prova e correzione.
    const sizes = [1,1,1,2,1], weights = [8,5,4,9,7];
    for (let i = 6; i < days.length; i++) {
      const deficit = weights.map((w,j) => w * days.length / 33 - sizes[j]);
      sizes[deficit.indexOf(Math.max(...deficit))]++;
    }
    let pos = 0;
    sizes.forEach((size,i) => {
      const p = phases[i+1];
      p.from = i ? days[pos] : start;
      p.study = days.slice(pos, pos + size);
      pos += size;
      p.to = i === 4 ? end : A.addDays(days[pos], -1);
    });
    return { spec: { start, end, exam, weekdays: week }, phases, days };
  };
  let cachedSpec, cachedPlan;
  const calendar = () => {
    const spec = A.S?.plan;
    if (spec !== cachedSpec) { cachedPlan = A.makePlan(spec); cachedSpec = spec; }
    return cachedPlan;
  };
  A.phases = () => calendar()?.phases || A.PHASES;
  A.planEnd = () => calendar()?.spec.end || A.PLAN_END;
  A.milestone = (date, state = A.S) => {
    const plan = state === A.S ? calendar() : A.makePlan(state.plan);
    if (!plan) return date;
    const i = A.PHASES.findIndex(p => p.from <= date && date <= p.to);
    const p = A.PHASES[i], days = plan.phases[i]?.study;
    if (!days) return date;
    return days[Math.round(A.diffDays(p.from,date) * (days.length-1) / A.diffDays(p.from,p.to))];
  };
  A.offDay = k => {
    const plan = calendar();
    return !!plan && k >= plan.spec.start && k <= plan.spec.end && !plan.spec.weekdays.includes(A.parseD(k).getDay());
  };
  A.recovery = () => {
    const k = A.today(), days = calendar()?.days, i = days?.indexOf(k);
    if (!(i > 0) || A.S.days[k]?.min) return 0;
    const prev = days[i-1], d = A.S.days[prev];
    if (prev < A.S.created || d?.rest) return 0;
    return Math.max(0, Math.min(15, A.target(prev).min - (d?.min || 0)));
  };
  A.studyGap = (a,b) => {
    let n = A.diffDays(a,b);
    const spec = calendar()?.spec;
    if (spec && n > 1) {
      for (let k = a < spec.start ? spec.start : A.addDays(a,1); k < b && k <= spec.end; k = A.addDays(k,1)) {
        if (A.offDay(k)) n--;
      }
    }
    return n;
  };
  const count = v => Math.floor(num(v, 0));
  const emptyDay = () => ({ min: 0, sessions: 0, q: {}, qs: null, chest: false, rest: false, mood: null });
  const validProfile = s => record(s) && (s.v === undefined || s.v === 1)
    && ['xp', 'days', 'settings', 'rel'].some(k => Object.hasOwn(s, k))
    && (s.xp === undefined || (Number.isFinite(s.xp) && s.xp >= 0 && s.xp <= Number.MAX_SAFE_INTEGER));
  const validState = s => validProfile(s)
    && ['days','settings','rel','cards','stats','topics','review','starMax','transferred'].every(k => s[k] === undefined || record(s[k]))
    && ['sessions','exams'].every(k => s[k] === undefined || Array.isArray(s[k]))
    && Object.entries(s.days || {}).every(([k,d]) => validDay(k) && record(d));

  const cleanDay = raw => {
    const d = { ...emptyDay(), ...raw, min: count(raw.min), sessions: count(raw.sessions), q: {} };
    if (record(raw.q)) for (const id of Object.keys(A.QUESTS)) {
      if (Object.hasOwn(raw.q, id)) d.q[id] = count(raw.q[id]);
    }
    d.q.minutes = Math.max(d.min, d.q.minutes || 0);
    if (!Array.isArray(d.qs) || d.qs.length !== 3 || !d.qs.includes('minutes') ||
        new Set(d.qs).size !== 3 || !d.qs.every(id => typeof id === 'string' && Object.hasOwn(A.QUESTS, id))) d.qs = null;
    if (typeof d.mood !== 'string' || !Object.hasOwn(A.LINES.mood, d.mood)) d.mood = null;
    return d;
  };
  const cleanSession = s => {
    if (!record(s) || !['focus','five','break','exam'].includes(s.mode) ||
        !Number.isSafeInteger(s.dur) || s.dur < 60000 || s.dur > 240 * 60000 ||
        !Number.isSafeInteger(s.start) || s.start <= 0 ||
        (s.pausedAt != null && (!Number.isSafeInteger(s.pausedAt) || s.pausedAt < s.start))) return null;
    return { ...s, paused: count(s.paused), pausedAt: s.pausedAt || null,
      early: s.early === true, topic: typeof s.topic === 'string' ? s.topic : '' };
  };

  const transfer = (s, oldId, dest) => {
    if (!Object.hasOwn(A.OLD_TOPICS, oldId) || !s.topics[oldId] || s.transferred[oldId]) return false;
    if (dest !== 'archive' && !A.TOPICS.some(t => t.id === dest)) return false;
    if (dest !== 'archive') {
      s.topics[dest] = Math.max(s.topics[dest] || 0, s.topics[oldId]);
      s.starMax[dest] = Math.max(s.starMax[dest] || 0, s.topics[dest]);
    }
    s.transferred[oldId] = dest;
    return true;
  };
  A.oldProgress = s => Object.keys(A.OLD_TOPICS).filter(id => s.topics[id] > 0);
  A.transferTopic = (id, dest) => {
    const s = A.S, next = { topics: { ...s.topics }, starMax: { ...s.starMax }, transferred: { ...s.transferred } };
    if (!transfer(next, id, dest)) return false;
    const prev = { topics: s.topics, starMax: s.starMax, transferred: s.transferred };
    Object.assign(s, next);
    if (A.save()) return true;
    Object.assign(s, prev);
    return false;
  };
  const cleanReview = c => ({
    box: Math.max(1, Math.min(5, count(c.box))), due: validDay(c.due) ? c.due : A.today(),
    last: validDay(c.last) ? c.last : null, grade: [0,1,2].includes(c.grade) ? c.grade : null
  });
  const cleanStudy = (s, raw) => {
    const ids = new Set(A.TOPICS.concat(s.custom).map(t => t.id));
    const topic = id => ids.has(id) ? id : '';
    if (typeof s.legacyRaw !== 'string') s.legacyRaw = '';
    const old = A.oldProgress(s);
    const retired = Object.keys(raw.cards || {}).some(id => !s.cards[id]);
    if ((old.length || retired) && !s.legacyRaw) s.legacyRaw = JSON.stringify(raw);
    for (const id of ids) s.starMax[id] = Math.min(3, Math.max(count(s.starMax[id]), s.topics[id] || 0));
    for (const id of old) {
      const dest = A.OLD_TOPICS[id][1];
      if (dest) transfer(s, id, dest);
    }
    const review = {};
    for (const {id} of A.CARDS) {
      const entry = record(s.review[id]) ? s.review[id] : s.cards[id];
      if (entry) review[id] = cleanReview(entry);
    }
    s.review = review;
    if (s.session) s.session.topicId = topic(s.session.topicId) || A.TOPICS.concat(s.custom).find(t => t.n === s.session.topic)?.id || '';
    s.sessions = s.sessions.filter(x => record(x) && validDay(x.day) && count(x.min)).slice(0, 300).map(x => ({
      day: x.day, min: count(x.min), topicId: topic(x.topicId), result: Math.min(3, count(x.result)),
      mode: ['exam','five','focus'].includes(x.mode) ? x.mode : 'focus', partial: !!x.partial
    }));
    s.exams = s.exams.filter(x => record(x) && validDay(x.day)).map(x => ({
      day: x.day, min: count(x.min), score: typeof x.score === 'string' ? x.score.slice(0, 24) : '',
      errors: (Array.isArray(x.errors) ? x.errors : []).filter(record).map(e => ({
        topicId: topic(e.topicId), cause: A.ERROR_CAUSES.includes(e.cause) ? e.cause : 'Altro',
        task: typeof e.task === 'string' ? e.task.slice(0, 250) : '',
        due: validDay(e.due) ? e.due : A.addDays(x.day, 1),
        tries: count(e.tries), last: validDay(e.last) ? e.last : null, solved: !!e.solved
      }))
    }));
  };

  A.sanitizeState = raw => {
    const f = A.fresh();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return f;
    const s = Object.assign({}, raw);
    const legacyAch = s.achClaimed === undefined;
    const legacyLv = s.lvPaid === undefined || s.titles === undefined;
    for (const k in f) {
      if (s[k] === undefined || s[k] === null) s[k] = f[k];
      else if (Array.isArray(f[k])) { if (!Array.isArray(s[k])) s[k] = f[k]; }
      else if (f[k] && typeof f[k] === 'object' && k !== 'session') {
        s[k] = typeof s[k] === 'object' && !Array.isArray(s[k]) ? Object.assign({}, f[k], s[k]) : f[k];
      }
    }
    s.v = 1;
    s.name = typeof s.name === 'string' ? s.name.slice(0, 30) : '';
    if (!['m', 'f', 'n'].includes(s.gender)) s.gender = 'n';
    s.onboarded = !!s.onboarded;
    if (!validDay(s.created)) s.created = f.created;
    s.settings.compact = s.settings.compact !== false;
    s.plan = A.makePlan(s.plan)?.spec || null;
    if (s.plan) s.settings.exam = s.plan.exam;
    s.rel.stage = Math.min(A.BOND.length - 1, count(s.rel.stage));
    s.oral = record(s.oral) && validDay(s.oral.day) && ['rotation','explanation','done'].includes(s.oral.result)
      ? { day: s.oral.day, result: s.oral.result } : null;
    if (!validDay(s.settings.exam)) s.settings.exam = '';
    if (!validDay(s.streak.last)) s.streak.last = null;
    for (const k of ['examDone','lastOpen','dateDay','qDay']) if (!validDay(s.rel[k])) s.rel[k] = null;
    for (const k in f.stats) if (typeof f.stats[k] === 'number') s.stats[k] = count(s.stats[k]);
    for (const id of Object.keys(s.topics)) s.topics[id] = Math.min(3, count(s.topics[id]));
    if (!A.OUTFITS.some(o => o.id === s.outfit)) s.outfit = f.outfit;
    if (!A.SCENES.some(sc => sc.id === s.bg)) s.bg = f.bg;
    if (typeof s.settings.bundle !== 'string') s.settings.bundle = '';
    s.session = cleanSession(s.session);
    for (const k of Object.keys(s.days)) {
      if (validDay(k) && record(s.days[k])) s.days[k] = cleanDay(s.days[k]);
      else delete s.days[k];
    }
    for (const k of ['plans','thoughts','wins','woops']) s[k] = s[k].filter(record);
    s.wins = s.wins.map(w => validDay(w.d) ? w : { ...w, d: s.created });
    if (Array.isArray(s.steps.list)) s.steps.list = s.steps.list.filter(record);
    s.xp = Math.round(num(s.xp, f.xp, 0));
    s.petals = Math.round(num(s.petals, f.petals, 0));
    s.bond = Math.round(num(s.bond, f.bond, 0));
    s.pity = Math.round(num(s.pity, 0, 0));
    /* livelli e titoli (docs/DESIGN-LIVELLI.md): niente premi arretrati sui salvataggi precedenti */
    const lvNow = A.levelInfo(s.xp).lv;
    s.lvPaid = legacyLv ? lvNow : Math.max(1, Math.min(lvNow, Math.round(num(s.lvPaid, lvNow, 1))));
    const titleLvs = new Set(A.TITLES.map(t => t.lv));
    s.titles = [...new Set([1].concat(s.titles).map(Number))].filter(l => titleLvs.has(l)).sort((a, b) => a - b);
    s.streak.count = Math.round(num(s.streak.count, 0, 0));
    s.streak.best = Math.max(s.streak.count, Math.round(num(s.streak.best, 0, 0)));
    s.streak.freezes = Math.min(2, Math.round(num(s.streak.freezes, 1, 0)));
    if (!Array.isArray(s.owned.bg) || !s.owned.bg.length) s.owned.bg = ['aula'];
    if (!s.owned.bg.includes('aula')) s.owned.bg.unshift('aula');
    if (!Array.isArray(s.steps.list)) s.steps.list = [];
    /* migrazione salvataggi precedenti al sistema "Riscatta": gli obiettivi già sbloccati erano già stati premiati */
    if (legacyAch && s.ach && typeof s.ach === 'object') {
      Object.keys(s.ach).forEach(id => { s.achClaimed[id] = s.ach[id]; });
    }
    /* salvataggi di versioni precedenti: via le carte non più nel mazzo, gruppi vecchi → Fondamenti */
    const cardIds = new Set(A.CARDS.map(c => c.id)), groupIds = new Set(A.GROUPS.map(g => g.id));
    for (const id of Object.keys(s.cards)) {
      const card = s.cards[id];
      if (!cardIds.has(id) || !record(card)) { delete s.cards[id]; continue; }
      s.cards[id] = { n: Math.max(1, count(card.n)), box: Math.max(1, Math.min(5, count(card.box))),
        due: validDay(card.due) ? card.due : A.today() };
    }
    s.custom = s.custom.filter(t => record(t) && typeof t.n === 'string' && typeof t.id === 'string' && /^[\w-]+$/.test(t.id)).map(t => {
      const copy = Object.assign({}, t);
      if (!groupIds.has(copy.g)) copy.g = 'fond';
      return copy;
    });
    cleanStudy(s, raw);
    ['seen', 'flags', 'answers', 'ev'].forEach(k => { if (!record(s.rel[k])) s.rel[k] = {}; });
    const tt = s.rel.todayTone;
    s.rel.todayTone = (tt && typeof tt === 'object' && (tt.tone === 'c' || tt.tone === 't') && typeof tt.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(tt.day))
      ? { tone: tt.tone, day: tt.day, serious: !!tt.serious, weight: Math.max(1, Math.min(3, Math.round(num(tt.weight, 1, 1)))) }
      : null;
    const pStatuses = new Set(['pending', 'kept', 'changed', 'postponed']);
    const pAts = new Set(['open', 'after', 'any']);
    s.rel.promises = Array.isArray(s.rel.promises)
      ? s.rel.promises.filter(p => p && typeof p === 'object' && typeof p.id === 'string' && typeof p.what === 'string').map(p => ({
        id: p.id.slice(0, 48),
        what: p.what.slice(0, 140),
        when: {
          at: p.when && pAts.has(p.when.at) ? p.when.at : 'any',
          afterDay: p.when && typeof p.when.afterDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.when.afterDay) ? p.when.afterDay : A.today()
        },
        status: pStatuses.has(p.status) ? p.status : 'pending',
        outcome: typeof p.outcome === 'string' ? p.outcome.slice(0, 140) : '',
        topic: typeof p.topic === 'string' ? p.topic.slice(0, 32) : '',
        created: typeof p.created === 'string' ? p.created : A.today(),
        updated: typeof p.updated === 'string' ? p.updated : A.today(),
        postpones: Math.max(0, Math.round(num(p.postpones, 0, 0)))
      }))
      : [];
    ['unlocked', 'read', 'replies', 'fav', 'sealedSeen', 'unsealed'].forEach(k => { if (!record(s.letters[k])) s.letters[k] = {}; });
    s.letters.unlocked = { ...s.letters.unlocked };
    s.rel.seen = { ...s.rel.seen };
    for (const dates of [s.letters.unlocked, s.rel.seen, s.ach]) {
      for (const id of Object.keys(dates)) if (dates[id] && !validDay(dates[id])) dates[id] = s.created;
    }
    if (!Array.isArray(s.letters.surprises)) s.letters.surprises = [];
    s.settings.focus = Math.max(5, Math.min(240, Math.round(num(s.settings.focus, 25, 5))));
    s.settings.brk = Math.max(1, Math.min(30, Math.round(num(s.settings.brk, 5, 1))));
    s.settings.sound = s.settings.sound !== false;
    s.settings.quiet = !!s.settings.quiet;
    s.settings.intensity = s.settings.intensity === 'intensa' ? 'intensa' : 'dolce';
    s.settings.spicy = !!s.settings.spicy;
    if (!['system', 'light', 'dark'].includes(s.settings.theme)) s.settings.theme = 'system';
    if (!A.MOTIONS.includes(s.settings.motion)) s.settings.motion = 'full';
    if (!s.settings.spicy && s.outfit === 'night') s.outfit = 'divisa';
    if (legacyLv) A.TITLES.forEach(t => { if (!s.titles.includes(t.lv) && A.titleReady(t, s)) s.titles.push(t.lv); });
    s.titles.sort((a, b) => a - b);
    return s;
  };

  A.saveStatus = { ok: true, err: null, savedAt: null, size: 0, recovered: false };
  A.saveMeta = () => {
    const m = readJSON(A.META_KEY);
    return Object.assign({ savedAt: null, size: 0, lastExportAt: null, exports: 0 }, m && typeof m === 'object' ? m : {});
  };
  const writeMeta = patch => {
    try {
      const next = Object.assign(A.saveMeta(), patch || {});
      writeRaw(A.META_KEY, JSON.stringify(next));
      return next;
    } catch (e) { return A.saveMeta(); }
  };

  A.saveSummary = (st = A.S) => {
    const s = st || A.fresh();
    let lv = 1, rest = num(s.xp, 0, 0);
    while (rest >= 80 + 20 * lv) { rest -= 80 + 20 * lv; lv++; }
    const title = A.title(s);
    const tier = A.bondTier(num(s.bond, 0, 0), s);
    const stage = s.rel?.ended === 'couple' ? 'Insieme' : s.rel?.ended === 'friend' ? 'Amicizia profonda' : A.BOND[tier].n;
    const min = num(s.stats && s.stats.min, 0, 0) || Object.values(s.days || {}).reduce((acc, d) => acc + num(d && d.min, 0, 0), 0);
    const days = Object.values(s.days || {}).filter(d => d && (d.min > 0 || d.rest)).length;
    return {
      name: s.name || 'Profilo senza nome',
      lv, title, xp: num(s.xp, 0, 0), petals: num(s.petals, 0, 0),
      min, sessions: num(s.stats && s.stats.sessions, 0, 0), days,
      streak: num(s.streak && s.streak.count, 0, 0),
      cards: Object.keys(s.cards || {}).length,
      ach: Object.keys(s.ach || {}).length,
      stage
    };
  };

  A.load = () => {
    A.saveStatus.recovered = false;
    let raw = readJSON(A.KEY);
    if (!validState(raw)) {
      const bak = readJSON(A.BAK_KEY);
      if (validState(bak)) {
        raw = bak;
        A.saveStatus.recovered = true;
      } else if (!validProfile(raw)) raw = null; // senza copia recupera almeno i campi leggibili
    }
    const clean = A.sanitizeState(raw);
    const meta = A.saveMeta();
    A.saveStatus.savedAt = meta.savedAt;
    A.saveStatus.size = meta.size || 0;
    if (A.saveStatus.recovered) {
      try { writeRaw(A.KEY, JSON.stringify(clean)); } catch (e) { saveError(e); }
    }
    return clean;
  };

  let lastBakAt = 0;
  const saveError = e => {
    A.saveStatus.ok = false;
    A.saveStatus.err = e && e.name === 'QuotaExceededError' ? 'Spazio di archiviazione del browser pieno' : 'Archiviazione locale non disponibile';
    return false;
  };
  const saved = json => {
    const savedAt = new Date().toISOString();
    A.saveStatus = { ok: true, err: null, savedAt, size: json.length, recovered: A.saveStatus.recovered };
    writeMeta({ savedAt, size: json.length });
    return true;
  };
  A.save = (forceBak) => {
    try {
      const json = JSON.stringify(A.S);
      writeRaw(A.KEY, json);
      const now = Date.now();
      const hasProgress = A.S.onboarded || A.S.xp > 30 || Object.keys(A.S.days || {}).length > 0;
      if (hasProgress && (forceBak || now - lastBakAt > 4000)) {
        try { writeRaw(A.BAK_KEY, json); lastBakAt = now; } catch (e) { /* bak opzionale se quota stretta */ }
      }
      return saved(json);
    } catch (e) { return saveError(e); }
  };

  /* snapshot di sicurezza prima di import o reset (permettere annullamento in 1 clic) */
  const snapshotJSON = reason => JSON.stringify({ reason, savedAt: new Date().toISOString(), summary: A.saveSummary(A.S), state: A.S });
  A.getSnapshot = () => {
    const sn = readJSON(A.SNAP_KEY);
    if (!sn || !validState(sn.state)) return null;
    const state = A.sanitizeState(sn.state);
    return { ...sn, state, summary: A.saveSummary(state) };
  };
  A.restoreSnapshot = () => {
    const sn = A.getSnapshot();
    return !!sn && A.applyBackup(sn.state, 'undo');
  };

  /* esportazione portabile (formato v2 con metadati, retrocompatibile in lettura con v1) */
  // Lista positiva. Non copiare campi liberi, dati del Rifugio o copie storiche.
  A.progressOnly = () => {
    const s = A.S, out = A.fresh();
    for (const key of ['xp','petals','lvPaid','pity']) out[key] = count(s[key]);
    out.titles = A.TITLES.filter(t => s.titles.includes(t.lv)).map(t => t.lv);
    for (const key of ['min','sessions','quiz','moodle']) out.stats[key] = count(s.stats[key]);
    for (const { id } of A.TOPICS) {
      out.topics[id] = count(s.topics[id]);
      out.starMax[id] = count(s.starMax[id]);
    }
    for (const { id } of A.CARDS) {
      const c = s.cards[id];
      if (c) out.cards[id] = { n: count(c.n), box: count(c.box), due: validDay(c.due) ? c.due : A.today() };
      if (s.review[id]) out.review[id] = cleanReview(s.review[id]);
    }
    for (const { id } of A.GROUPS) {
      if (s.claimed['boss_' + id]) out.claimed['boss_' + id] = out.created;
    }
    for (const { id, cat } of A.ACH) {
      if (cat !== 'studio' && cat !== 'carte') continue;
      if (s.ach[id]) out.ach[id] = out.created;
      if (s.achClaimed[id]) out.achClaimed[id] = out.created;
    }
    for (const { id } of A.PHASES) if (s.claimed[id]) out.claimed[id] = out.created;
    return out;
  };
  A.exportBackup = (mode = 'full') => {
    const exportedAt = new Date().toISOString();
    const limited = mode === 'progress';
    const state = limited ? A.progressOnly() : A.S;
    const summary = A.saveSummary(state);
    const envelope = { app: 'asd-quest', format: 2, exportedAt, summary, state };
    const json = JSON.stringify(envelope, null, 2);
    const slug = limited ? 'progressi' : (state.name || 'salvataggio').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'salvataggio';
    const filename = `asd-quest-${slug}-${A.today()}.json`;
    const meta = A.saveMeta();
    if (!limited) writeMeta({ lastExportAt: exportedAt, exports: (meta.exports || 0) + 1 });
    return { json, filename, exportedAt, summary, size: json.length };
  };

  /* validazione e anteprima di un backup (.json v2 o testo v1) prima di sovrascrivere */
  A.parseBackup = txt => {
    if (typeof txt !== 'string' || !txt.trim()) return { ok: false, error: 'Il file o il testo è vuoto.' };
    if (txt.length > 5 * 1024 * 1024) return { ok: false, error: 'File troppo grande (massimo 5 MB).' };
    let raw;
    try { raw = JSON.parse(txt.trim()); } catch (e) { return { ok: false, error: 'Il file non è un JSON valido.' }; }
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: 'Formato del backup non riconosciuto.' };
    let stateRaw = null, format = 1, exportedAt = null;
    if (raw.app === 'asd-quest' && (raw.format === 2 || raw.format === undefined)) {
      stateRaw = raw.state;
      format = raw.format || 2;
      exportedAt = typeof raw.exportedAt === 'string' ? raw.exportedAt : null;
    } else if (raw.app === undefined && raw.v === 1) {
      stateRaw = raw;
      format = 1;
    } else {
      return { ok: false, error: 'Questo file non sembra un salvataggio di ASD Quest.' };
    }
    if (!validState(stateRaw)) return { ok: false, error: 'I dati del profilo sono incompleti o incompatibili.' };
    const state = A.sanitizeState(stateRaw);
    const summary = A.saveSummary(state);
    return { ok: true, state, summary, format, exportedAt, size: txt.length };
  };

  A.previousCampaign = () => {
    const old = readJSON(A.ARCHIVE_KEY);
    return validState(old) ? A.sanitizeState(old) : null;
  };
  A.applyPlan = spec => {
    const plan = A.makePlan(spec);
    if (!plan || A.S.session) return false;
    const s = A.S, k = A.today(), today = s.days[k];
    if (JSON.stringify(plan.spec) === JSON.stringify(s.plan)) return true;
    const days = { ...s.days };
    // Una missione già pagata resta completata anche se il nuovo piano alza la soglia.
    if (today?.q.minutes >= A.target(k).min) days[k] = { ...today, minutesPaid: true };
    return A.applyBackup({ ...s, days, plan: plan.spec, settings: { ...s.settings, exam: plan.spec.exam },
      rel: { ...s.rel, examDone: null, stage: Math.max(s.rel.stage, A.bondTier()) } }, 'pre-plan');
  };
  A.applyBackup = (state, reason = 'pre-import') => {
    if (!validState(state)) return false;
    // La chiave primaria è l'ultima scrittura: le altre schede vedono solo profili confermati.
    const undo = [];
    try {
      const next = A.sanitizeState(state), json = JSON.stringify(next);
      const writes = [[A.SNAP_KEY, snapshotJSON(reason)], [A.BAK_KEY, json]];
      if (reason === 'pre-plan') writes.unshift([A.ARCHIVE_KEY, JSON.stringify(A.S)]);
      for (const [key, value] of writes) {
        const old = localStorage.getItem(key);
        writeRaw(key, value);
        undo.push([key, old]);
      }
      writeRaw(A.KEY, json);
      A.S = next;
      lastBakAt = Date.now();
      return saved(json);
    } catch (e) {
      saveError(e);
      for (const [key, old] of undo.reverse()) {
        try { if (old === null) localStorage.removeItem(key); else writeRaw(key, old); }
        catch { A.saveStatus.err = 'Copia locale non ripristinata. Scarica subito il profilo attivo.'; }
      }
      return false;
    }
  };

  A.S = A.load();

  /* ---------- testi ---------- */
  A.T = s => String(s)
    .replace(/\[([^|\]]*)\|([^|\]]*)(?:\|([^\]]*))?\]/g, (m, a, b, n) =>
      A.S.gender === 'm' ? a : A.S.gender === 'f' ? b : (n !== undefined ? n : a + '/' + b))
    .replace(/\{name\}/g, A.S.name || 'tu')
    .replace(/\{nick\}/g, (A.S.rel && A.S.rel.nick) || A.S.name || 'tu')
    .replace(/\{herNick\}/g, (A.S.rel && A.S.rel.flags && A.S.rel.flags.herNick) || 'Hana');
  A.pick = arr => arr[Math.floor(Math.random() * arr.length)];

  /* ---------- fasi e obiettivi ---------- */
  A.phaseOf = k => A.phases().find(p => k >= p.from && k <= p.to) || A.phases()[k < A.phases()[0].from ? 0 : 6];
  A.target = k => {
    const p = A.phaseOf(k);
    if (A.offDay(k)) return { min: 5, label: 'Giorno libero · studio facoltativo', kind: 'off' };
    if (p.alt) {
      const i = p.study ? p.study.indexOf(k) : A.diffDays(p.from, k);
      return i % 2 === 0 ? { min: p.min, label: 'Giorno di prova a tempo', kind: 'prova' } : { min: p.alt, label: 'Giorno di correzione', kind: 'corr' };
    }
    return { min: p.min, label: p.fase, kind: 'std' };
  };
  A.day = k => {
    k = k || A.today();
    if (!A.S.days[k]) A.S.days[k] = emptyDay();
    return A.S.days[k];
  };

  /* ---------- livelli ---------- */
  A.titlePetals = t => t.lv >= 20 ? 100 : 20;
  /* assegna i titoli pronti; silent = senza schede né premi (salvataggi vecchi) */
  A.checkTitles = silent => {
    const got = [];
    A.TITLES.forEach(t => {
      if (A.S.titles.includes(t.lv) || !A.titleReady(t)) return;
      A.S.titles.push(t.lv); got.push(t);
    });
    if (!got.length) return got;
    A.S.titles.sort((a, b) => a - b);
    if (!silent) got.forEach(t => {
      const p = A.titlePetals(t);
      A.S.petals += p;
      ev('toast', { p, why: 'Titolo «' + t.n + '»' });
      ev('title', { t, p });
    });
    return got;
  };
  /* la tappa richiede sia i punti sia la data minima, così la storia non si brucia in pochi giorni */
  A.bondTier = (b = A.S.bond, state = A.S) => {
    let i = 0;
    A.BOND.forEach((t, j) => {
      if (b >= t.at && (!t.from || A.today() >= A.milestone(t.from, state) || (state.plan && state.rel.stage >= j))) i = j;
    });
    return i;
  };
  A.syncStage = () => { const t = A.bondTier(); if (t > A.S.rel.stage) { A.S.rel.stage = t; ev('bond', { tier: t }); if (A.Letters) A.Letters.sync(true); A.save(); } };

  /* Coda di eventi che l'interfaccia mostra (toast, dialoghi). */
  A.events = [];
  const ev = (type, data) => A.events.push(Object.assign({ type }, data || {}));

  A.levelPetals = n => 10 + 2 * n;
  A.reward = ({ xp = 0, p = 0, bond = 0, why = '' }) => {
    const before = A.levelInfo().lv;
    A.S.xp += xp; A.S.petals += p; A.S.bond += bond;
    const after = A.levelInfo().lv;
    ev('toast', { xp, p, bond, why });
    if (after > before) {
      /* petali di ogni livello attraversato, dati una volta sola */
      let lp = 0;
      for (let n = Math.max(A.S.lvPaid, before) + 1; n <= after; n++) lp += A.levelPetals(n);
      A.S.lvPaid = Math.max(A.S.lvPaid, after);
      if (lp) { A.S.petals += lp; ev('toast', { p: lp, why: 'Livello ' + after }); }
      /* titolo di uno dei livelli raggiunti a cui manca ancora l'argomento */
      const need = A.TITLES.filter(t => t.lv > before && t.lv <= after && !A.titleTopicsOk(t)).pop() || null;
      const tierUp = A.tier(after).id !== A.tier(before).id ? A.tier(after) : null;
      ev('level', { level: after, p: lp, need, tierUp });
      A.checkTitles();
    }
    A.syncStage();
    A.save();
  };

  /* ---------- missioni ---------- */
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  A.questsFor = (k, incoming) => {
    const d = A.day(k);
    let changed = false;
    if (!d.qs) {
      const t = A.target(k);
      const fewCards = A.dueCards().filter(id => A.S.review[id].last !== k).length < 5;
      const pool = Object.keys(A.QUESTS).filter(id => id !== 'minutes' && id !== 'worry' && !(id === 'quiz' && fewCards));
      let r = hash(k);
      const picks = [];
      if (t.kind === 'prova') picks.push('worry');
      while (picks.length < 2) {
        r = Math.imul(r ^ (r >>> 13), 1103515245) >>> 0;
        const id = pool[r % pool.length];
        if (!picks.includes(id)) picks.push(id);
      }
      d.qs = ['minutes'].concat(picks);
      changed = true;
    }
    // Sostituisci solo gli obiettivi irrealizzabili, mai quelli già guadagnati.
    // L'evento in arrivo può essere proprio l'ultima stella disponibile.
    if (k === A.today() && !d.chestReady && !d.chest) {
      const blocked = id => {
        if (id === incoming || d.q[id] >= A.QUESTS[id].n) return false;
        if (id === 'early') return A.now().getHours() >= 11 && !(A.S.session?.early && A.S.session.mode !== 'break');
        if (id === 'topic') return A.allTopics().every(t => Math.max(A.S.starMax[t.id] || 0, A.S.topics[t.id] || 0) >= 3);
        if (id === 'quiz') return (d.q.quiz || 0) + A.dueCards().filter(x => A.S.review[x].last !== k).length < 5;
        return false;
      };
      d.qs.forEach((id, i) => {
        if (!blocked(id)) return;
        const available = ['plan','step','win','breathe','checkin'].filter(x => !d.qs.includes(x));
        const sameXP = available.filter(x => A.QUESTS[x].xp === A.QUESTS[id].xp);
        const choices = sameXP.length ? sameXP : available;
        d.qs[i] = choices[hash(k + id) % choices.length];
        changed = true;
      });
    }
    if (changed && !incoming && k === A.today()) A.save();
    return d.qs.map(id => {
      const q = A.QUESTS[id];
      const n = q.n === 'target' ? A.target(k).min : q.n;
      const prog = id === 'minutes' && d.minutesPaid === true ? n : Math.min(n, d.q[id] || 0);
      return { id, t: q.t.replace('{n}', n), n, prog, done: prog >= n, xp: q.xp, p: q.p };
    });
  };
  A.emit = (evName, amount = 1) => {
    const k = A.today(), d = A.day(k);
    const qs = A.questsFor(k, evName);
    qs.forEach(q => {
      if (A.QUESTS[q.id].ev !== evName || q.done) return;
      d.q[q.id] = (d.q[q.id] || 0) + amount;
      if (d.q[q.id] >= q.n) { A.reward({ xp: q.xp, p: q.p, why: 'Missione: ' + q.t }); ev('quest', { q }); }
    });
    if (A.questsFor(k).every(q => q.done) && !d.chestReady) { d.chestReady = true; ev('allquests'); }
    if (evName !== 'min' && evName !== 'session') { A.S.tools[evName] = true; A.checkAch(); }
    A.save();
  };
  A.openChest = () => {
    const d = A.day();
    if (!d.chestReady || d.chest) return null;
    d.chest = true;
    const p = 10 + Math.floor(Math.random() * 31);
    const out = { p, card: null };
    A.reward({ xp: 20, p, bond: 5, why: 'Scrigno del giorno' });
    if (Math.random() < 0.5) out.card = A.roll();
    A.save();
    return out;
  };

  /* ---------- serie (con protezioni e giorni di riposo) ---------- */
  A.streakView = () => {
    const st = A.S.streak, t = A.today();
    if (!st.last) return { count: 0, broken: false };
    const gap = A.studyGap(st.last, t);
    if (gap <= 1) return { count: st.count, broken: false };
    const missed = gap - 1;
    return missed <= st.freezes ? { count: st.count, broken: false, willFreeze: missed } : { count: 0, broken: true, was: st.count };
  };
  A.markActive = () => {
    const st = A.S.streak, t = A.today();
    if (st.last === t) return;
    let returned = false, froze = 0;
    if (!st.last) st.count = 1;
    else {
      const gap = A.studyGap(st.last, t);
      if (gap === 1) st.count++;
      else if (gap > 1) {
        const missed = gap - 1;
        if (missed <= st.freezes) { st.freezes -= missed; st.count++; froze = missed; }
        else { st.count = 1; returned = true; }
      }
    }
    st.last = t; st.best = Math.max(st.best, st.count);
    if (st.count % 7 === 0) st.freezes = Math.min(2, st.freezes + 1);
    if (froze) ev('freeze');
    if (returned) A.unlock('back');
    A.checkAch();
    A.save();
  };
  A.canRest = () => {
    const t = A.today();
    for (let i = 0; i < 7; i++) { const d = A.S.days[A.addDays(t, -i)]; if (d && d.rest) return false; }
    return true;
  };

  /* ---------- sessioni di studio ---------- */
  A.finishBreak = () => {
    if (!A.day().sessions) return;
    A.S.stats.breaks++;
    A.checkAch(); A.save();
  };
  A.finishSession = (min, opts = {}) => {
    const k = A.today(), d = A.day(k), t = A.target(k);
    const before = d.min, full = !opts.partial;
    const topic = A.allTopics().find(x => x.id === opts.topicId || (!opts.topicId && x.n === opts.topic));
    const log = { day: k, min, mode: opts.mode || 'focus', topicId: topic?.id || '', result: 0, partial: !full };
    A.S.sessions.unshift(log);
    A.S.sessions.length = Math.min(300, A.S.sessions.length);
    let exam = null;
    d.min += min; A.S.stats.min += min;
    if (full) {
      d.sessions++; A.S.stats.sessions++;
      if (A.now().getHours() < 5) A.S.stats.night++; // la lettera notturna resta disponibile
      if (opts.mode === 'exam') {
        exam = { day: k, min, score: '', errors: [] };
        A.S.exams.push(exam);
        A.S.stats.moodle = (A.S.stats.moodle || 0) + 1;
        d.moodle = true;
      }
    }
    const extra = Math.min(min, Math.max(0, d.min - (t.kind === 'off' ? 60 : t.min) * 1.5)), overCap = extra > 0;
    const xp = Math.round(min - extra / 2);
    if (before < 5 && d.min >= 5 && A.S.days[A.addDays(k,-1)]?.rest) A.S.stats.returns++;
    const p = Math.floor(min / 5) || (full ? 1 : 0);
    const bond = Math.floor(min / 5) || (full ? 1 : 0);
    A.reward({ xp, p, bond, why: `${min} minuti di studio` });
    if (d.min >= 5) A.markActive();
    if (opts.early) A.emit('early', 1); // timer delle versioni precedenti
    A.emit('min', min);
    if (full) A.emit('session', 1);
    const res = { min, xp, p, bond, overCap, log, exam, cards: [], surprise: null, hitTarget: before < t.min && d.min >= t.min };
    if (full && min >= 20) res.cards.push(A.roll());
    if (full && min >= 15 && Math.random() < 0.2) {
      const s = A.pick([
        { t: 'Hana ti ha preparato un tè: +15 petali', p: 15 },
        { t: 'Pioggia di petali: +25 petali', p: 25 },
        { t: 'Hana ti ha lasciato un biglietto: +10 affinità', bond: 10, note: true },
        { t: 'Carta bonus!', card: true }
      ]);
      if (s.card) res.cards.push(A.roll());
      else {
        A.reward({ p: s.p || 0, bond: s.bond || 0, why: 'Sorpresa' });
        if (s.note && A.Letters) {
          const note = A.Letters.grantSurprise();
          if (note) { res.surpriseNote = note; res.surprise = `Hana ti ha lasciato un bigliettino: «${A.T(note.t)}» (+10 affinità)`; }
        }
      }
      if (!res.surprise) res.surprise = s.t;
    }
    A.S.wins.unshift({ d: k, t: `Sessione da ${min} minuti${opts.topic ? ' su ' + opts.topic : ''}`, auto: true });
    A.S.wins = A.S.wins.slice(0, 200);
    if (A.Letters) A.Letters.sync();
    A.checkAch();
    A.save();
    return res;
  };

  /* ---------- carte: pesca con garanzia ---------- */
  A.roll = () => {
    A.S.pity++;
    let r;
    if (A.S.pity >= 10) r = Math.random() < 0.8 ? 'e' : 'l';
    else {
      const tot = Object.values(A.RARITY).reduce((s, x) => s + x.w, 0);
      let x = Math.random() * tot;
      for (const k in A.RARITY) { x -= A.RARITY[k].w; if (x < 0) { r = k; break; } }
      r = r || 'c';
    }
    if (r === 'e' || r === 'l') A.S.pity = 0;
    const pool = A.CARDS.filter(c => c.r === r);
    const card = A.pick(pool);
    const own = A.S.cards[card.id];
    let isNew = false;
    if (!own) { A.collect(card.id); isNew = true; }
    else { own.n++; A.reward({ p: 5, why: 'Carta doppia' }); }
    if (r === 'l') A.unlock('leg');
    A.checkAch();
    A.save();
    return { card, isNew };
  };

  /* Ripasso a scatole (Leitner): giusto = intervallo più lungo. */
  A.GAPS = [0, 0, 1, 2, 4, 7];
  A.cardsFor = topicId => !topicId ? A.CARDS.map(c => c.id) :
    Object.hasOwn(A.TOPIC_CARDS, topicId) ? A.TOPIC_CARDS[topicId] : [];
  A.collect = id => {
    const r = A.S.review[id] ||= cleanReview({});
    const c = A.S.cards[id] ||= { n: 0, box: r.box, due: r.due };
    c.n++;
  };
  A.schedule = ids => {
    for (const id of ids) if (A.CARDS.some(c => c.id === id)) A.S.review[id] ||= cleanReview({});
    A.save();
  };
  A.dueCards = () => {
    const r = A.S.review, k = A.today();
    return Object.keys(r).filter(id => r[id].due <= k).sort((a,b) =>
      Number(r[a].last === k) - Number(r[b].last === k) || r[a].due.localeCompare(r[b].due));
  };
  A.answer = (id, grade) => {
    const c = A.S.review[id], k = A.today();
    if (!c || c.due > k || ![0,1,2].includes(grade)) return false;
    const first = c.last !== k;
    if (grade === 2) c.box = Math.min(5, c.box + 1);
    else if (grade === 0) c.box = 1;
    c.due = A.addDays(k, grade === 1 ? 1 : A.GAPS[c.box]);
    c.last = k; c.grade = grade;
    if (A.S.cards[id]) Object.assign(A.S.cards[id], { box: c.box, due: c.due });
    if (first) {
      A.S.stats.quiz++;
      A.reward({ xp: 3, why: 'Ripasso' });
      A.emit('quiz', 1);
      A.checkAch();
    }
    A.save();
    return true;
  };

  /* ---------- prove Moodle e suggerimento per la prossima sessione ---------- */
  A.addMistake = (index, topicId, cause, task, due) => {
    const exam = A.S.exams[index];
    if (!exam || !A.allTopics().some(t => t.id === topicId) || !A.ERROR_CAUSES.includes(cause) ||
        !task.trim() || !validDay(due)) return false;
    exam.errors.push({ topicId, cause, task: task.trim().slice(0,250), due, tries: 0, last: null, solved: false });
    return A.save();
  };
  A.retryMistake = (i, j, solved) => {
    const e = A.S.exams[i]?.errors[j];
    if (!e || e.solved) return false;
    e.tries++; e.last = A.today(); e.solved = solved;
    if (!solved) e.due = A.addDays(e.last, 1);
    return A.save();
  };
  A.pendingErrors = () => A.S.exams.flatMap((exam, i) => exam.errors.map((e,j) => ({ e, i, j })))
    .filter(x => !x.e.solved).sort((a,b) => a.e.due.localeCompare(b.e.due));
  A.recordOral = result => {
    if (!['rotation','explanation','done'].includes(result)) return false;
    const old = A.S.oral;
    A.S.oral = { day: A.today(), result };
    if (A.save()) return true;
    A.S.oral = old;
    return false;
  };
  A.oralTip = () => ({ rotation: 'Ordine delle rotazioni AVL', explanation: 'Spiegare equilibrio e ordine delle chiavi' })[A.S.oral?.result];
  A.nextStudy = () => {
    const k = A.today(), s = A.S, all = A.allTopics(), first = A.pendingErrors()[0];
    const focus = s.settings.focus;
    if (first && first.e.due <= k) return { topicId: first.e.topicId, exam: first.i, mistake: first.j, min: focus,
      why: 'Correzione Moodle · ' + first.e.task };
    if (A.oralTip() && s.oral.day < k) return { topicId: 'a08', oral: true, min: 5, why: A.oralTip() };
    const due = A.dueCards(), card = due.find(id => s.review[id].grade === 0) || due[0];
    if (card) {
      const t = all.find(x => A.cardsFor(x.id).includes(card));
      const why = s.review[card].grade === 0 ? 'Da riprovare' : 'Ripasso in scadenza';
      return { topicId: t?.id || '', card, min: focus, why: why + ' · ' + A.CARDS.find(x => x.id === card).n };
    }
    const goal = A.phases().find(p => p.star && k <= p.to);
    const remaining = all.filter(t => (s.topics[t.id] || 0) < (goal?.star || 3));
    const candidates = remaining.length ? remaining : all;
    const last = id => s.sessions.find(x => x.topicId === id)?.day || '';
    const topic = candidates.slice().sort((a,b) => last(a.id).localeCompare(last(b.id)))[0];
    if (!topic) return null;
    const level = Math.min(3, (s.topics[topic.id] || 0) + 1);
    const action = ['','Completa gli appunti','Fai un esercizio','Spiegalo a voce'][level];
    return { topicId: topic.id, min: focus, why: remaining.length && goal ?
      action + ' entro il ' + A.fmtD(goal.to) : 'Consolida un argomento che non ripassi da un po’' };
  };

  /* ---------- argomenti e boss ---------- */
  A.allTopics = () => A.TOPICS.concat(A.S.custom);
  A.emblemParts = (s = A.S) => A.GROUPS.filter(g => s.claimed?.['boss_' + g.id]).map(g => g.id);
  A.setStar = (id, lv) => {
    const cur = A.S.topics[id] || 0, paid = Math.max(cur, A.S.starMax[id] || 0);
    if (lv === cur) lv = cur - 1; // ri-cliccare la stella la toglie
    lv = Math.max(0, Math.min(3, lv));
    A.S.topics[id] = lv;
    let gained = 0;
    A.S.starMax[id] = Math.max(paid, lv);
    if (lv > paid) {
      for (let s = paid + 1; s <= lv; s++) gained += [0, 15, 25, 40][s];
      A.reward({ xp: gained, p: Math.round(gained / 4), why: 'Argomento migliorato' });
      A.emit('topic', 1);
    }
    const t = A.allTopics().find(x => x.id === id);
    let boss = null;
    if (t) {
      const g = t.g, list = A.allTopics().filter(x => x.g === g);
      if (list.every(x => (A.S.topics[x.id] || 0) >= 3) && !A.S.claimed['boss_' + g]) {
        A.S.claimed['boss_' + g] = A.today();
        A.reward({ xp: 150, p: 40, bond: 20, why: 'Boss sconfitto' });
        const pool = A.CARDS.filter(c => c.r === 'e');
        const card = A.pick(pool);
        A.collect(card.id);
        boss = { group: A.GROUPS.find(x => x.id === g), card };
        if (!A.S.stats.firstBoss && boss.group) A.S.stats.firstBoss = boss.group.boss;
        A.day().boss = boss.group ? boss.group.boss : true;
        ev('emblem', { group: g, parts: A.emblemParts(), level: A.levelInfo().lv });
        A.unlock('boss');
        if (A.Letters) A.Letters.sync();
      }
    }
    A.checkTitles();
    A.checkAch();
    A.save();
    return boss;
  };
  A.bossHP = g => {
    const list = A.allTopics().filter(x => x.g === g);
    const max = list.length * 3;
    const got = list.reduce((s, x) => s + (A.S.topics[x.id] || 0), 0);
    return { max, left: max - got };
  };

  /* ---------- obiettivi e riscatto ---------- */
  A.unlock = id => {
    if (A.S.ach[id]) return;
    A.S.ach[id] = A.today();
    const a = A.ACH.find(x => x.id === id);
    ev('ach', { a });
    A.save();
  };
  A.claimAch = id => {
    const s = A.S;
    if (!s.ach[id] || s.achClaimed[id]) return null;
    const a = A.ACH.find(x => x.id === id);
    if (!a) return null;
    s.achClaimed[id] = A.today();
    A.reward({ xp: a.xp || 30, p: a.p || 10, bond: a.bond || 0, why: 'Traguardo: ' + a.n });
    A.save();
    return a;
  };
  A.claimAllAch = () => {
    const s = A.S;
    const ready = A.ACH.filter(a => s.ach[a.id] && !s.achClaimed[a.id]);
    if (!ready.length) return [];
    let xp = 0, p = 0, bond = 0;
    ready.forEach(a => {
      s.achClaimed[a.id] = A.today();
      xp += a.xp || 30; p += a.p || 10; bond += a.bond || 0;
    });
    A.reward({ xp, p, bond, why: `${ready.length} traguardi riscattati` });
    A.save();
    return ready;
  };
  A.achUnclaimedCount = () => A.ACH.filter(a => A.S.ach[a.id] && !A.S.achClaimed[a.id]).length;
  A.achStars = () => {
    const max = A.ACH.reduce((sum, a) => sum + (a.stars || 1), 0);
    const got = A.ACH.reduce((sum, a) => sum + (A.S.ach[a.id] ? (a.stars || 1) : 0), 0);
    return { got, max };
  };
  A.achProgress = a => {
    const s = A.S, st = s.stats, owned = Object.keys(s.cards).length;
    const bestStreak = Math.max(s.streak.count || 0, s.streak.best || 0);
    const bosses = A.emblemParts(s).length;
    const topics1 = A.allTopics().filter(t => (s.topics[t.id] || 0) >= 1).length;
    const tools = ['checkin', 'breathe', 'worry', 'reframe', 'step', 'plan', 'win'].filter(k => s.tools[k]).length;
    const replies = Object.keys((s.letters && s.letters.replies) || {}).length;
    const mailCount = Object.keys((s.letters && s.letters.unlocked) || {}).length;
    const surp = ((s.letters && s.letters.surprises) || []).length;
    const map = {
      first: [st.sessions, 1], s10: [st.sessions, 10], s50: [st.sessions, 50],
      h10: [Math.floor((st.min || 0) / 60), 10, 'h'], h40: [Math.floor((st.min || 0) / 60), 40, 'h'],
      st3: [bestStreak, 3, 'gg'], st7: [bestStreak, 7, 'gg'], st14: [bestStreak, 14, 'gg'],
      moodle1: [st.moodle || 0, 1], night_owl: [st.breaks, 1], maratona: [st.returns, 1],
      c10: [owned, 10], call: [owned, A.CARDS.length], quiz50: [st.quiz || 0, 50],
      alltop: [topics1, A.allTopics().length], boss: [bosses, 1], boss_all: [bosses, A.GROUPS.length],
      worry: [st.worry || 0, 1], woop: [s.woops.length, 1], tools5: [tools, 5],
      date1: [s.rel.dateDay || s.rel.lastDate ? 1 : 0, 1],
      mail5: [replies, 5], mail10: [mailCount, 10], surprises_all: [surp, 6],
      story_end: [s.rel.ended ? 1 : 0, 1], gift3: [st.gifts || 0, 3]
    };
    const m = map[a.id];
    const done = !!s.ach[a.id];
    if (!m) return { cur: done ? 1 : 0, max: 1, unit: '', pct: done ? 100 : 0 };
    const cur = done ? m[1] : Math.min(m[1], m[0]);
    return { cur, max: m[1], unit: m[2] || '', pct: m[1] ? Math.round(cur / m[1] * 100) : 0 };
  };
  A.checkAch = () => {
    const s = A.S, st = s.stats, owned = Object.keys(s.cards).length;
    const bestStreak = Math.max(s.streak.count || 0, s.streak.best || 0);
    if (st.sessions >= 1) A.unlock('first');
    if (st.sessions >= 10) A.unlock('s10');
    if (st.sessions >= 50) A.unlock('s50');
    if (st.min >= 600) A.unlock('h10');
    if (st.min >= 2400) A.unlock('h40');
    if (bestStreak >= 3) A.unlock('st3');
    if (bestStreak >= 7) A.unlock('st7');
    if (bestStreak >= 14) A.unlock('st14');
    if ((st.moodle || 0) >= 1) A.unlock('moodle1');
    if (st.breaks >= 1) A.unlock('night_owl');
    if (st.returns >= 1) A.unlock('maratona');
    if (owned >= 10) A.unlock('c10');
    if (owned >= A.CARDS.length) A.unlock('call');
    if (A.allTopics().every(t => (s.topics[t.id] || 0) >= 1)) A.unlock('alltop');
    if (A.GROUPS.some(g => !!s.claimed['boss_' + g.id])) A.unlock('boss');
    if (A.GROUPS.every(g => !!s.claimed['boss_' + g.id])) A.unlock('boss_all');
    const tools = ['checkin', 'breathe', 'worry', 'reframe', 'step', 'plan', 'win'].filter(k => s.tools[k]).length;
    if (tools >= 5) A.unlock('tools5');
    if (st.worry >= 1) A.unlock('worry');
    if (s.woops.length >= 1) A.unlock('woop');
    if (st.quiz >= 50) A.unlock('quiz50');
    if (s.rel && (s.rel.dateDay || s.rel.lastDate)) A.unlock('date1');
    if (s.letters && Object.keys(s.letters.replies || {}).length >= 5) A.unlock('mail5');
    if (s.letters && Object.keys(s.letters.unlocked || {}).length >= 10) A.unlock('mail10');
    if (s.letters && (s.letters.surprises || []).length >= 6) A.unlock('surprises_all');
    if (s.rel && s.rel.ended) A.unlock('story_end');
    if ((st.gifts || 0) >= 3) A.unlock('gift3');
  };

  /* ---------- vestiti e sfondi ---------- */
  const inEvent = e => {
    if (!e) return false;
    const [a,b] = e.map(x => x.slice(5)), k = A.today().slice(5);
    return a <= b ? k >= a && k <= b : k >= a || k <= b;
  };
  A.outfitOpen = o => (!o.spicy || !!A.S.settings.spicy) && (A.bondTier() >= o.tier || inEvent(o.event) || (o.after && A.today() > A.planEnd()));
  A.sceneOpen = sc => sc.cost === 0 || A.S.owned.bg.includes(sc.id) || inEvent(sc.event);
  A.buy = (kind, id) => {
    if (kind === 'bg') {
      const sc = A.SCENES.find(x => x.id === id);
      if (!sc || A.sceneOpen(sc) || A.S.petals < sc.cost) return false;
      A.S.petals -= sc.cost; A.S.owned.bg.push(id); A.S.bg = id;
    } else if (kind === 'gift') {
      const g = A.GIFTS.find(x => x.id === id);
      if (!g || A.S.petals < g.cost) return false;
      A.S.petals -= g.cost;
      A.S.stats.gifts = (A.S.stats.gifts || 0) + 1;
      A.reward({ bond: g.bond, why: 'Regalo per Hana' });
      if (A.Letters && [1, 3, 5].includes(A.S.stats.gifts)) A.Letters.grantSurprise();
      if (A.Letters) A.Letters.sync();
      A.checkAch();
    } else if (kind === 'freeze') {
      if (A.S.petals < 50 || A.S.streak.freezes >= 2) return false;
      A.S.petals -= 50; A.S.streak.freezes++;
    } else if (kind === 'roll') {
      if (A.S.petals < 30) return false;
      A.S.petals -= 30;
    }
    A.save();
    return true;
  };

  /* ---------- capitoli ---------- */
  A.phaseStats = p => {
    const t = A.today();
    const end = p.to > A.planEnd() && p.id === 'p6' ? A.addDays(p.from, 6) : p.to;
    const days = [];
    const from = p.id === 'p0' && A.S.created > p.from ? A.S.created : p.from;
    for (let k = from; k <= end; k = A.addDays(k, 1)) {
      const d = A.S.days[k], tg = A.target(k).min;
      if (A.offDay(k)) { days.push({ k, st: 'rest', min: d?.min || 0, tg, off: true }); continue; }
      let st = 'future';
      if (k < t) st = d && d.rest ? 'rest' : d && d.min >= tg ? 'done' : d && d.min > 0 ? 'part' : 'miss';
      else if (k === t) st = d && d.min >= tg ? 'done' : 'today';
      days.push({ k, st, min: d ? d.min : 0, tg });
    }
    const met = days.filter(x => !x.off && (x.st === 'done' || x.st === 'rest')).length;
    return { days, met, total: days.filter(x => !x.off).length, over: t > end };
  };
  A.claimChapter = p => {
    const s = A.phaseStats(p);
    if (!s.total || !s.over || A.S.claimed[p.id]) return null;
    A.S.claimed[p.id] = A.today();
    const ratio = s.met / s.total;
    const xp = Math.round(60 + 140 * ratio), pt = Math.round(20 + 60 * ratio);
    A.reward({ xp, p: pt, bond: 15, why: 'Fine di ' + p.ch });
    return { xp, p: pt, ratio };
  };

  /* ---------- comandi centralizzati di stato (usati dalla UI al posto di mutazioni dirette + A.save) ---------- */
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
