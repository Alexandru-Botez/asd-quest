/* ASD Quest — helper UI condivisi, componenti base e stato di navigazione centralizzato (AQ._ui).
   Caricato prima dei moduli di vista in js/ui/ e di js/ui.js (compatibile file://, zero dipendenze). */
window.AQ = window.AQ || {};
(function () {
  const A = AQ, S = () => A.S;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = s => esc(A.T(s));
  const say = (l, o) => A.Dlg.say(l, o);
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const reduceMotion = () => A.motion() === 'off';
  const fullMotion = () => A.motion() === 'full';
  const icon = id => `<svg class="ic line" aria-hidden="true"><use href="#${id}"/></svg>`;
  const meter = (v, max, cls) => `<div class="meter ${cls || ''}"><i style="width:${Math.min(100, max ? v / max * 100 : 0).toFixed(1)}%"></i></div>`;
  const bar = (v, max, cls) => `<div class="bar">${meter(v, max, cls)}<b>${v}/${max}</b></div>`;
  const ringSVG = (v, max) => `<svg viewBox="0 0 120 120" aria-hidden="true"><circle class="trk" cx="60" cy="60" r="50"/><circle class="arc" cx="60" cy="60" r="50" pathLength="100" style="stroke-dashoffset:${(100 - Math.min(100, max ? v / max * 100 : 0)).toFixed(1)}"/></svg>`;
  const vhead = (t, p) => `<header class="vhead"><h2>${t}</h2>${p ? `<p>${p}</p>` : ''}</header>`;
  const tiles = list => `<div class="tiles">${list.map(([v, l, c]) => `<div class="tile ${c || ''}"><b>${v}</b><span>${l}</span></div>`).join('')}</div>`;
  const stars = n => '★'.repeat(n);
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
  const LV_SHORT = ['', 'Appunti', 'Esercizi', 'Orale'];
  const inDays = n => n === 0 ? 'oggi' : n === 1 ? 'domani' : `tra ${n} giorni`;
  const topicName = id => A.allTopics().find(t => t.id === id)?.n || 'Argomento libero';
  const topicOptions = (selected, placeholder = 'Scegli un argomento') =>
    `<option value="">${esc(placeholder)}</option>` + A.GROUPS.map(g =>
      `<optgroup label="${esc(g.n)}">${A.allTopics().filter(x => x.g === g.id).map(x =>
        `<option value="${esc(x.id)}" ${selected === x.id ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</optgroup>`).join('');
  const examDurations = () => `<div class="chips" role="group" aria-label="Simulazione Moodle">${[[120, '2 h'], [150, '2 h 30'], [180, '3 h']].map(([m, l]) => `<button class="chip" data-act="exam" data-arg="${m}">${l}</button>`).join('')}</div>`;

  /* Stato efimero di navigazione/filtri centralizzato (non persistito in localStorage) */
  const st = {
    route: 'oggi', prevTab: null,
    simOpen: false, pathSub: 'piano', topicFilter: null, cardFilter: 'all',
    mailFilter: 'all', hanaSub: 'relazione', achFilter: 'all', justClaimed: new Set(),
    skTab: 'titles', skGallery: false, pickedRank: null, pickedBoss: null, skPaused: false,
    pendingStamp: null, focusTessera: false, hiTopics: null, moodReply: null,
    setModalOpen: false, setTab: 'tu', pendingImport: null, saveDebounce: null, exportFlash: null,
    frozeDay: null, bMode: 'sigh'
  };

  A._ui = {
    $, esc, T, say, cap, reduceMotion, fullMotion,
    icon, meter, bar, ringSVG, vhead, tiles, stars, rar, cardFace, flipCards,
    LV_SHORT, inDays, topicName, topicOptions, examDurations,
    st, fn: {}, views: {}
  };
})();
