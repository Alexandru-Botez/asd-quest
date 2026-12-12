/* ASD Quest — Il Rifugio: vista, strumenti CBT/respiro, spezzettatore e template (AQ._ui.rifugio). */
window.AQ = window.AQ || {};
(function () {
  const A = AQ, S = () => A.S, U = A._ui;
  const { $, esc, T, say, vhead } = U;

  const TOOLS = [
    { id: 'respiro', n: 'Respiro guidato', d: 'Sospiro ciclico: due inspirazioni, una lunga espirazione. Abbassa l’attivazione in pochi minuti.', src: 'Balban et al., Cell Reports Medicine 2023' },
    { id: 'worry', n: 'Svuota-preoccupazioni', d: '10 minuti a scrivere le paure prima di una prova. Libera memoria di lavoro.', src: 'Ramirez & Beilock, Science 2011' },
    { id: 'reframe', n: 'Riformula il pensiero', d: 'Dal pensiero catastrofico a uno più equilibrato, guardando le prove.', src: 'Ristrutturazione cognitiva (CBT); Brooks 2014' },
    { id: 'passi', n: 'Spezzettatore', d: 'Trasforma un compito enorme in passi da 2 minuti. Il primo è sempre ridicolo.', src: 'Procrastinazione come regolazione dell’umore: Sirois & Pychyl 2013' },
    { id: 'piano', n: 'Piano SE-ALLORA e WOOP', d: 'Decidi in anticipo quando, dove e cosa fare se arriva l’ostacolo.', src: 'Gollwitzer & Sheeran 2006; Oettingen (WOOP)' },
    { id: 'vittorie', n: 'Barattolo delle vittorie', d: 'Le prove di quello che sai già fare, da rileggere quando ti senti insicur[o|a].', src: 'Autoefficacia: esperienze di padronanza' },
    { id: 'perdono', n: 'Perdonarsi', d: 'Hai rimandato? Perdonarti ti aiuta a rimandare meno la prossima volta.', src: 'Wohl, Pychyl & Bennett 2010' }
  ];
  const moodGo = k => { const m = A.LINES.mood[k]; U.st.moodReply = null; if (m.tool === 'focus') U.fn.startSession(25); else if (m.tool === 'five') U.fn.startSession(5, 'five'); else tools[m.tool](); };
  const vRifugio = () => {
    const d = A.day();
    return `<section>${vhead('Il Rifugio', 'Quando studiare fa paura, il problema di solito non è la pigrizia: è un’emozione da gestire. Qui ci sono strumenti brevi, scelti tra quelli con più prove scientifiche.')}
      <div class="stack">
      <article class="card"><h3>Come ti senti adesso?</h3>
        <div class="moods">${Object.entries(A.LINES.mood).map(([k, m]) => `<button class="mood-b ${d.mood === k ? 'on' : ''}" data-act="mood" data-arg="${k}"><i class="dot m-${k}"></i>${esc(m.l)}</button>`).join('')}</div>
        ${U.st.moodReply && A.LINES.mood[U.st.moodReply] ? `<div class="mood-reply"><p><b>Strumento consigliato per «${esc(A.LINES.mood[U.st.moodReply].l)}»</b><span class="small">Hana te lo spiega nel fumetto.</span></p>
          <div class="row"><button class="btn" data-act="moodgo" data-arg="${U.st.moodReply}">${esc(A.LINES.mood[U.st.moodReply].btn)}</button><button class="btn ghost" data-act="moodlater">Più tardi</button></div></div>` : ''}</article>
      <div><h3 class="sub" style="margin-top:8px">Strumenti</h3>
      <div class="tools">${TOOLS.map(t => `<button class="tool" data-act="tool" data-arg="${t.id}"><b>${esc(t.n)}</b><span>${T(t.d)}</span><small>${esc(t.src)}</small></button>`).join('')}</div></div>
      </div>
      <aside class="help"><b>Se l’ansia è forte o non passa</b>, parlane con qualcuno. Molte università hanno un servizio di counseling psicologico gratuito per gli studenti. Telefono Amico Italia: <span class="nw">02 2327 2327</span>. In emergenza: <span class="nw">112</span>. Hana è una compagna di studio, non sostituisce un professionista.</aside>
    </section>`;
  };
  /* ---------- strumenti del Rifugio ---------- */
  const tools = {
    respiro() {
      U.fn.modal(`<h2>Respiro guidato</h2>
        <div class="row" role="group"><button class="chip on" data-act="bmode" data-arg="sigh">Sospiro ciclico</button><button class="chip" data-act="bmode" data-arg="box">Respiro quadrato</button></div>
        <div class="breath"><div class="orb" id="orb"></div><p id="bTxt">${T('Pront[o|a] quando vuoi.')}</p></div>
        <div class="row"><button class="btn" data-act="bstart" data-arg="1">1 minuto</button><button class="btn soft" data-act="bstart" data-arg="3">3 minuti</button><button class="btn soft" data-act="bstart" data-arg="5">5 minuti</button></div>
        <p class="small">Sospiro ciclico: inspira dal naso, aggiungi un secondo piccolo respiro, poi espira lentamente dalla bocca. In uno studio del 2023 cinque minuti al giorno hanno migliorato l’umore più della sola meditazione.</p>`, 'calm');
      A.Hana.set('calm');
    },
    worry() {
      U.fn.modal(`<h2>Svuota-preoccupazioni</h2>
        <p class="small">Scrivi per 10 minuti, senza filtri, cosa ti preoccupa della prova o dell’esame. Non serve scrivere bene. Funziona meglio subito prima di una prova a tempo.</p>
        <p class="wtimer"><b id="wT">10:00</b> <button class="btn ghost" data-act="wstart">Avvia i 10 minuti</button></p>
        <textarea id="wBox" rows="9" placeholder="Ho paura che..."></textarea>
        <div class="row"><button class="btn" data-act="wdone">Ho finito</button></div>`);
    },
    reframe(pref) {
      const list = S().thoughts.slice(0, 4);
      U.fn.modal(`<h2>Riformula il pensiero</h2>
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
      U.fn.modal(`<h2>Spezzettatore</h2>
        <form data-form="task" class="row"><input name="task" maxlength="100" placeholder="Il compito che stai evitando" value="${esc(st.task)}"><button class="btn soft">Imposta</button></form>
        <div class="row"><button class="chip" data-act="tpl" data-arg="moodle">Esempio: prova Moodle</button><button class="chip" data-act="tpl" data-arg="topic">Esempio: argomento nuovo</button><button class="chip" data-act="tpl" data-arg="notes">Esempio: appunti</button></div>
        ${next ? `<p class="nextstep">Prossimo passo minuscolo: <b>${esc(next.t)}</b></p>` : st.list.length ? '<p class="nextstep">Tutti i passi fatti. Grande!</p>' : ''}
        <ul class="steps">${st.list.map((x, i) => `<li class="${x.done ? 'done' : ''}"><label><input type="checkbox" data-act="stepchk" data-arg="${i}" ${x.done ? 'checked' : ''}> ${esc(x.t)}</label><button class="mini" data-act="stepdel" data-arg="${i}" aria-label="Elimina">×</button></li>`).join('')}</ul>
        <form data-form="step" class="row"><input name="t" maxlength="100" placeholder="Aggiungi un passo che richiede meno di 2 minuti"><button class="btn">Aggiungi</button></form>
        <p class="small">Rimandiamo per evitare un’emozione spiacevole, non per pigrizia. Un primo passo ridicolmente piccolo abbassa quell’emozione abbastanza da iniziare.</p>`);
    },
    piano() {
      U.fn.modal(`<h2>Piano SE-ALLORA</h2>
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
      U.fn.modal(`<h2>Barattolo delle vittorie</h2>
        <form data-form="win" class="row"><input name="t" required maxlength="140" placeholder="Oggi ho capito come funziona Bellman-Ford"><button class="btn">Aggiungi</button></form>
        <div class="row"><button class="btn soft" data-act="drawwin" ${w.length ? '' : 'disabled'}>Pesca una vittoria a caso</button></div>
        <p class="nextstep" id="winPick" hidden></p>
        <ul class="wins">${w.slice(0, 30).map(x => `<li class="${x.auto ? 'auto' : ''}"><small>${A.fmtD(x.d)}</small> ${esc(x.t)}</li>`).join('') || '<li>Il barattolo è vuoto. Ogni sessione completata ci finisce dentro da sola.</li>'}</ul>`);
    },
    perdono() {
      U.fn.modal(`<h2>Perdonarsi</h2>
        <p>Se hai rimandato, prova a dirti, anche solo nella testa:</p>
        <blockquote>${T('Ho rimandato perché mi sentivo sopraffatt[o|a]. Succede a chiunque. Mi perdono, e adesso faccio un passo piccolo.')}</blockquote>
        <p class="small">In uno studio su studenti universitari, chi si era perdonato per aver rimandato lo studio del primo esame ha rimandato meno prima del secondo. Il motivo: meno emozioni negative legate allo studio.</p>
        <div class="row"><button class="btn" data-act="five">Faccio 5 minuti adesso</button><button class="btn ghost" data-act="close">Non ancora</button></div>`);
      say('calm|Non devi meritarti il perdono. Te lo do e basta. Poi, quando vuoi, un passo piccolo.');
    }
  };

  /* respiro: animazione guidata */
  const breathe = mins => {
    const P = U.st.bMode === 'sigh'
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
        A.emit('breathe'); A.reward({ bond: 2, why: 'Respiro con Hana' }); U.fn.flush(true);
        return;
      }
      const [l, ms, sc] = P[i % P.length];
      txt.textContent = l;
      orb.style.transitionDuration = ms + 'ms';
      orb.style.transform = `scale(${sc})`;
      i++; to = setTimeout(step, ms);
    };
    step();
    U.fn.setCleanup(() => { stopped = true; clearTimeout(to); });
  };

  const TPL = {
    moodle: ['Apro la pagina della prova su Moodle', 'Metto il telefono in un’altra stanza', 'Leggo solo il testo del primo esercizio', 'Scrivo cosa chiede, con parole mie', 'Faccio il primo esercizio senza guardare gli appunti', 'Segno i punti dove mi sono bloccat[o|a]'],
    topic: ['Apro gli appunti sull’argomento', 'Leggo solo la definizione', 'Scrivo un esempio piccolo a mano', 'Simulo l’algoritmo su 5 elementi', 'Scrivo la complessità e perché', 'Faccio un esercizio collegato'],
    notes: ['Apro Obsidian e Notion fianco a fianco', 'Creo la nota vuota con il titolo', 'Copio solo le definizioni', 'Aggiungo un esempio dalla dispensa', 'Collego la nota ad altre due']
  };

  U.views.rifugio = vRifugio;
  U.rifugio = { moodGo, tools, breathe, TPL };
})();
