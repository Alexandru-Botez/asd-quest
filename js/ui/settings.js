/* ASD Quest — Impostazioni a finestra con menu laterale e gestione salvataggi/backup (AQ._ui.settings). */
window.AQ = window.AQ || {};
(function () {
  const A = AQ, S = () => A.S, U = A._ui;
  const { $, esc, say, cap, icon, inDays } = U;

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
    if (!U.st.pendingImport) return '';
    if (U.st.pendingImport.error) {
      return `<div class="imp-box err" role="alert"><div class="imp-head"><strong>${icon('i-warn')} Impossibile leggere il salvataggio</strong></div><p class="small">${esc(U.st.pendingImport.error)}</p><div class="row"><button type="button" class="btn sm ghost" data-act="cancelimport">Chiudi avviso</button></div></div>`;
    }
    const p = U.st.pendingImport, curSum = A.saveSummary(S()), ps = p.summary;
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
          <button type="button" class="btn ${U.st.exportFlash === 'dl' ? 'ok-flash' : ''}" data-act="downloadsave">${icon(U.st.exportFlash === 'dl' ? 'i-check' : 'i-download')} ${U.st.exportFlash === 'dl' ? 'File scaricato!' : 'Salva su file (.json)'}</button>
          <button type="button" class="btn soft ${U.st.exportFlash === 'cp' ? 'ok-flash' : ''}" data-act="export">${icon(U.st.exportFlash === 'cp' ? 'i-check' : 'i-copy')} ${U.st.exportFlash === 'cp' ? 'Copiato!' : 'Copia codice'}</button>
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
          ${SET_TABS.map(([k, lbl, ic]) => `<button type="button" class="set-item ${U.st.setTab === k ? 'on' : ''}" role="tab" aria-selected="${U.st.setTab === k}" data-act="settab" data-arg="${k}">${icon(ic)}<span>${lbl}</span>${k === 'dati' && warn ? '<i class="set-dot" aria-hidden="true" title="Consigliato un backup su file"></i>' : ''}</button>`).join('')}
        </div>
        <div class="set-foot">
          <span class="save-ind ${A.saveStatus.ok ? 'ok' : 'err'}" id="setSaveInd"><i></i>${A.saveStatus.ok ? 'Salvato automaticamente' : esc(A.saveStatus.err || 'Errore')}</span>
        </div>
      </aside>
      <div class="set-main">
        <form class="set-form" data-form="settings">
          <div class="set-pane" data-pane="tu" role="tabpanel" ${U.st.setTab === 'tu' ? '' : 'hidden'}>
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

          <div class="set-pane" data-pane="studio" role="tabpanel" ${U.st.setTab === 'studio' ? '' : 'hidden'}>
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

          <div class="set-pane" data-pane="hana" role="tabpanel" ${U.st.setTab === 'hana' ? '' : 'hidden'}>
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

          <div class="set-pane" data-pane="aspetto" role="tabpanel" ${U.st.setTab === 'aspetto' ? '' : 'hidden'}>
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

          <div class="set-pane" data-pane="dati" id="setDataPane" role="tabpanel" ${U.st.setTab === 'dati' ? '' : 'hidden'}>
            ${dataPaneHTML()}
          </div>
        </form>
      </div>
    </div>`;
  };
  const openSettings = (tab) => {
    if (tab && SET_TABS.some(t => t[0] === tab)) U.st.setTab = tab;
    U.st.pendingImport = null;
    U.st.setModalOpen = true;
    U.fn.modal(renderSettingsShell(true), 'settings-modal');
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
      if (!was && st.spicy) say(['heated|Ah, quindi togliamo i filtri, {nick}? ...Bene. Avevo giusto voglia di smettere di fare solo la brava tutor.'].concat(U.fn.flush()));
    } else if (key === 'theme') {
      st.theme = ['light', 'dark'].includes(rawVal) ? rawVal : 'system';
      U.fn.applyTheme();
    } else if (key === 'motion') {
      st.motion = A.MOTIONS.includes(rawVal) ? rawVal : 'full';
      U.fn.applyTheme();
      if (A.Hana.applyMotion) A.Hana.applyMotion();
      A.drawScene($('#scene'));
    }
    A.save();
    requestPersist();
    U.fn.hud();
    syncSettingsVisuals();
    flashSaved('Salvato');
    if (U.st.setModalOpen && U.st.route !== 'opzioni' && U.fn.VIEWS[U.st.route]) {
      $('#view').innerHTML = U.fn.VIEWS[U.st.route]();
      if (U.fn.TAB[U.st.route] === 'hana' && U.st.hanaSub === 'stile') U.hana.drawThumbs();
    }
  };
  const flushSettingsInputs = () => {
    clearTimeout(U.st.saveDebounce);
    const sh = $('#settingsShell'); if (!sh) return;
    let changed = false;
    const s = S(), st = s.settings;
    const g = sel => sh.querySelector(sel);
    const nIn = g('input[data-set="name"]'); if (nIn && nIn.value.trim().slice(0, 30) !== s.name) { s.name = nIn.value.trim().slice(0, 30); changed = true; }
    const fIn = g('input[data-set="focus"]'); if (fIn) { const v = Math.max(5, Math.min(240, Math.round(+fIn.value || 25))); if (v !== st.focus) { st.focus = v; changed = true; } }
    const bIn = g('input[data-set="brk"]'); if (bIn) { const v = Math.max(1, Math.min(30, Math.round(+bIn.value || 5))); if (v !== st.brk) { st.brk = v; changed = true; } }
    const eIn = g('input[data-set="exam"]'); if (eIn && eIn.value !== st.exam) { st.exam = eIn.value; A.Letters.sync(true); changed = true; }
    const buIn = g('input[data-set="bundle"]'); if (buIn && buIn.value.trim().slice(0, 80) !== st.bundle) { st.bundle = buIn.value.trim().slice(0, 80); changed = true; }
    if (changed) { A.save(); U.fn.hud(); }
  };
  const stageImport = (txt) => {
    const parsed = A.parseBackup(txt);
    U.st.pendingImport = parsed.ok ? parsed : { error: parsed.error };
    const box = $('#importPreview');
    if (box) box.innerHTML = importPreviewHTML();
    else U.st.pendingImport = null; // la finestra è stata chiusa mentre il file era in lettura
  };
  const profileError = () => {
    const msg = A.saveStatus.err || 'Controlla la copia di sicurezza.';
    if (!A.saveStatus.ok) { flashSaved(); refreshDataPane(); }
    U.fn.toast(`<b>Operazione annullata. Profilo invariato.</b><span>${esc(msg)}</span>`);
    const box = $('#importPreview');
    if (box) box.innerHTML = `<p class="note" role="alert">Profilo invariato. ${esc(msg)}</p>` + importPreviewHTML();
  };
  const afterStateReplace = (line) => {
    clearTimeout(U.st.saveDebounce);
    U.fn.stopTimerUI();
    U.fn.hudPrev.init = false; U.st.frozeDay = null; U.st.pendingImport = null;
    if (A.Letters) A.Letters.sync(true);
    U.fn.applyTheme(); A.Hana.draw(); A.drawScene($('#scene'));
    if (U.st.setModalOpen) {
      $('#modalBox').innerHTML = `<button class="x" data-act="close" aria-label="Chiudi">×</button>` + renderSettingsShell(true);
    }
    U.fn.render();
    if (line) {
      A.Rel.active = A.Rel.sceneTone = null;
      A.Rel.sceneSerious = false;
      say(line);
    }
    if (S().session) U.fn.runTimer();
  };
  const vOpzioni = () => `<section class="settings-inline">${renderSettingsShell(false)}</section>`;

  const readImportFile = file => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { U.st.pendingImport = { error: 'File troppo grande (massimo 5 MB).' }; const box = $('#importPreview'); if (box) box.innerHTML = importPreviewHTML(); return; }
    const r = new FileReader();
    r.onload = () => stageImport(String(r.result || ''));
    r.onerror = () => { U.st.pendingImport = { error: 'Errore nella lettura del file.' }; const box = $('#importPreview'); if (box) box.innerHTML = importPreviewHTML(); };
    r.readAsText(file);
  };


  U.views.opzioni = vOpzioni;
  U.settings = {
    SET_TABS, fmtHours, requestPersist, flashSaved, importPreviewHTML, dataPaneHTML,
    renderSettingsShell, openSettings, refreshDataPane, examHintText, syncSettingsVisuals,
    applySetting, flushSettingsInputs, stageImport, profileError, afterStateReplace, readImportFile
  };
})();
