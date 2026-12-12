/* ASD Quest — viste di Hana: Relazione, Posta, Stile, Tessera Sakura e Traguardi (AQ._ui.views). */
window.AQ = window.AQ || {};
(function () {
  const A = AQ, S = () => A.S, U = A._ui;
  const { $, esc, T, fullMotion, icon, meter, bar, stars, LV_SHORT } = U;
  const sakuraRanks = A.Sakura.ranks, emb = A.Sakura.emb;

  /* nelle lettere lunghe, un invito a scorrere finché il riquadro della risposta non è visibile */
  const replyHint = () => {
    const box = $('#modalBox'), hint = box && box.querySelector('.scroll-hint'), rb = box && box.querySelector('.reply-box');
    if (!hint || !rb || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([en]) => { hint.hidden = en.isIntersecting; }, { root: box, threshold: 0.35 });
    io.observe(rb);
    U.fn.setCleanup(() => io.disconnect());
  };
  const fmtLabel = f => f === 'note' ? 'Bigliettino' : f === 'card' ? 'Cartolina' : 'Busta';
  const letterText = p => esc(p).replace(/~~([\s\S]+?)~~/g, '<s>$1</s>').replace(/\n/g, '<br>');
  const openLetter = id => {
    const l = A.LETTER_BY && A.LETTER_BY[id];
    if (!l || !A.Letters.isUnlocked(id)) return;
    if (A.Letters.isSealed(l)) {
      A.Letters.markSealedSeen(id);
      const unlockDay = A.fmtD(l.sealedUntil(A.Letters.ctx()));
      U.fn.modal(`<div class="letter-sheet fmt-letter sealed-sheet">
        <div class="lhead"><span class="pill">Busta sigillata</span><span class="small">Apri il ${esc(unlockDay)}</span></div>
        <div class="seal-big" aria-hidden="true"><svg viewBox="0 0 60 60"><use href="#petal"/></svg></div>
        <h2>${T(l.t)}</h2>
        <p class="small">Hana ha chiuso questa busta con un sigillo di cera: è pensata per essere letta la mattina dell’esame (${esc(unlockDay)}).</p>
        <p class="note pink">«Non sbirciare prima della mattina dell’esame, eh! Ti porterà fortuna.»</p>
        <div class="row" style="justify-content:center"><button class="btn" data-act="close">Aspetto la mattina dell’esame</button><button class="btn ghost sm" data-act="unseal" data-arg="${l.id}">Il mio esame è oggi, aprila</button></div>
      </div>`, 'letterv');
      A.Hana.set('wink');
      U.fn.hud();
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
    U.fn.modal(`<article class="letter-sheet fmt-${l.fmt} ${first ? 'fresh-open' : ''}">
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
    U.fn.hud();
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
      if (U.st.mailFilter === 'unread') return !L.isRead(l.id);
      if (U.st.mailFilter === 'letter') return l.fmt === 'letter' || l.fmt === 'card';
      if (U.st.mailFilter === 'note') return l.fmt === 'note';
      if (U.st.mailFilter === 'fav') return L.isFav(l.id);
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

    const lockedHtml = U.st.mailFilter === 'all' && (lockedMain.length || secretsFound < secretsTotal) ? `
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
        ${[['all', 'Tutte'], ['unread', `Da leggere${unread ? ` (${unread})` : ''}`], ['letter', 'Buste e cartoline'], ['note', 'Bigliettini'], ['fav', 'Preferite ★']].map(([k, lbl]) => `<button class="chip ${U.st.mailFilter === k ? 'on' : ''}" data-act="mfilter" data-arg="${k}">${lbl}</button>`).join('')}
      </div>
      ${visible.length ? `<div class="mail-grid">${visible.map(itemHtml).join('')}</div>` : `<p class="small">${U.st.mailFilter === 'all' ? 'Non hai ancora ricevuto posta. Completa qualche sessione o sali di tappa con Hana: i primi bigliettini arrivano presto!' : 'Nessuna lettera in questa sezione.'}</p>`}
      ${lockedHtml}
    </article>`;
  };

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
      if (U.st.achFilter === 'ready') return !!s.ach[a.id] && !s.achClaimed[a.id];
      if (U.st.achFilter === 'all') return true;
      return a.cat === U.st.achFilter;
    }).sort((a, b) => {
      const rank = x => {
        const done = !!s.ach[x.id], cl = !!s.achClaimed[x.id];
        if (done && !cl) return 0;
        if (U.st.justClaimed.has(x.id)) return 1;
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
      const hidden = a.secret && !done, popped = U.st.justClaimed.has(a.id);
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
        ${U.st.achFilter === 'all' && near.length ? `<div class="ach-near"><span class="kicker">Vicini al traguardo</span><div class="near-grid">${near.map(({ a, p }) => `<div class="near-item"><span class="near-ic">${a.ic}</span><div class="near-txt"><div class="li-top"><span>${esc(a.n)}</span><b class="num">${p.cur}/${p.max}${p.unit ? ' ' + p.unit : ''}</b></div>${meter(p.cur, p.max)}</div></div>`).join('')}</div></div>` : ''}
      </article>
      <div class="chips" role="group" aria-label="Filtra traguardi">
        ${cats.map(([k, lbl]) => `<button class="chip ${U.st.achFilter === k ? 'on' : ''}" data-act="afilter" data-arg="${k}">${lbl}</button>`).join('')}
      </div>
      <div class="ach-grid">${list.length ? list.map(cardHtml).join('') : '<p class="small">Nessun traguardo in questa categoria.</p>'}</div>
    </div>`;
  };

  const GIFT_ICONS = { matcha: '🍵', mochi: '🍓', quaderno: '📓' };
  const BG_NAMES = { aula: 'Aula', biblio: 'Biblioteca', camera: 'Camera', tempio: 'Tempio', fuochi: 'Tempio', sakura: 'Parco', bar: 'Bar', inverno: 'Parco d’inverno' };
  const STAGE_SHORT = ['Conos.', 'Comp.', 'Amica', 'Confid.', '+ di più'];

  /* tessera dello studente: stemma, titolo, collezione dei titoli (docs/DESIGN-LIVELLI.md) */
  // Solo stato di navigazione. XP, titoli e boss restano nel salvataggio originale.
  const skButton = (act, arg, label, cls = 'sk-link', attrs = '') =>
    `<button type="button" class="${cls}" data-act="${act}" data-arg="${esc(arg)}" ${attrs}>${label}</button>`;
  const replayButton = (rank, label = 'Rivedi promozione') => rank.from > 1 && rank.from <= A.levelInfo().lv && fullMotion()
    ? skButton('skreplay', rank.from, '↻ ' + esc(label), 'sk-play') : '';

  function sakuraGallery(li, tier) {
    const chosen = sakuraRanks.find(r => r.from === U.st.pickedRank) || (tier.from === 1 ? sakuraRanks[0] : tier);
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
    const selected = A.GROUPS.find(g => g.id === U.st.pickedBoss) || A.GROUPS.find(g => !parts.includes(g.id)) || A.GROUPS[0];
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

    const stampLv = U.st.pendingStamp, parts = A.emblemParts();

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
    if (U.st.skGallery) return sakuraGallery(li, tier);
    const next = sakuraRanks.find(r => r.from > li.lv);
    const target = A.TITLES.find(t => !s.titles.includes(t.lv));
    const miss = target ? A.titleMissing(target) : [];
    const panel = U.st.skTab === 'bosses' ? bossPanel(parts) : U.st.skTab === 'ranks' ?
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
      <div class="sk-hero" data-tier="${tier.id}" aria-current="step" data-paused="${U.st.skPaused}">
        <div class="sk-bio"><span class="sk-label">Livello ${li.lv}</span>
          <div class="sk-name">${esc(tier.n)}</div>
          <div class="sk-current">${esc(now.n)}</div>
          <b>${li.cur}</b> / ${li.need} XP
          <div class="sk-track" role="progressbar" aria-label="XP al livello successivo" aria-valuemin="0" aria-valuemax="${li.need}" aria-valuenow="${li.cur}"><i style="width:${xpWidth}"></i></div>
          <small>${li.need-li.cur} XP al livello ${li.lv+1}</small>
          ${tier.id === 'iri' && fullMotion() ? skButton('skpause','',U.st.skPaused ? 'Riprendi bagliore' : 'Pausa bagliore','sk-pause') : ''}
        </div>
        <div class="sk-crest" role="img" aria-label="Sakura · ${parts.length} petali su 5" data-boost="${li.lv>1 && li.lv%2===1}">${emb(li.lv,{parts})}</div>
      </div>
      ${stampLv ? `<p class="tess-stamp" role="status">✦ Titolo registrato · ${esc(A.TITLES.find(t=>t.lv===stampLv)?.n)}</p>` : ''}
      <nav class="sk-tabs" aria-label="Dettagli della tessera">
        ${[['titles','Titoli',s.titles.length,11],['bosses','Petali',parts.length,5],['ranks','Ranghi',sakuraRanks.filter(t=>li.lv>=t.from).length,10]].map(([key,label,count,total]) =>
          skButton('sktab',key,`${label} · ${count}/${total}`,'sk-tab',`aria-pressed="${U.st.skTab===key || key==='titles' && U.st.skTab==='all'}"`)).join('')}
      </nav>
      <div class="sk-body" ${U.st.skTab==='all'?'hidden':''}>${panel}</div>
      <div class="tess-titles sk-body" ${U.st.skTab==='all'?'':'hidden'}>
        <div class="sk-row"><h3>Collezione dei titoli</h3>${skButton('sktab','titles','← Indietro')}</div>
        <p class="small">Servono il livello e le stelle indicate per ogni materia.</p>
        <ul class="tgrid">${A.TITLES.map(tile).join('')}</ul>
      </div>
    </section>`;
  };


  const vHana = sub => {
    if (sub) U.st.hanaSub = sub === 'guardaroba' ? 'stile' : sub;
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
    const hub = `<nav class="hana-hub${U.st.hanaSub === 'tessera' ? ' hub-tessera' : ''}" aria-label="Sezioni Hana">${hubTiles.map(x => `
      <button type="button" class="hub-tile ${U.st.hanaSub === x.k ? 'on' : ''}" data-act="hsub" data-arg="${x.k}" aria-current="${U.st.hanaSub === x.k ? 'page' : 'false'}">
        <div class="hub-top"><span class="hub-ic" aria-hidden="true">${x.ic}</span>${x.badge ? `<b class="sbadge ${x.bcls}">${x.badge}</b>` : ''}</div>
        <strong class="hub-t">${x.t}</strong>
        <span class="hub-val">${esc(x.val)}</span>
        <small class="hub-sub">${esc(x.sub)}</small>
      </button>`).join('')}</nav>`;

    let body = '';
    if (U.st.hanaSub === 'posta') {
      body = `<div class="hana-pane grid">${vMailCard()}</div>`;
    } else if (U.st.hanaSub === 'stile') {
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
    } else if (U.st.hanaSub === 'traguardi') {
      body = `<div class="hana-pane">${vTraguardi()}</div>`;
    } else if (U.st.hanaSub === 'tessera') {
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

  U.views.hana = vHana;
  U.hana = { openLetter, drawThumbs, skButton };
})();
