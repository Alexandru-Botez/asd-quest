/* ASD Quest — «La Posta di Hana»: lettere sigillate, cartoline, bigliettini e risposte a scelta.
   Ogni elemento ha: id, fmt ('letter'|'card'|'note'), cat ('story'|'study'|'care'|'secret'),
   t (titolo), lockedTitle (titolo non-spoiler da bloccata), hint (indizio), meta (luogo/orario),
   sign (firma), ok(c) (condizione di sblocco), body(c) (array di paragrafi), replies (scelte). */
window.AQ = window.AQ || {};
(function () {
  const A = AQ, S = () => A.S, L = () => A.S.letters;
  let syncing = false;

  const bossName = s => {
    if (s.stats && s.stats.firstBoss) return s.stats.firstBoss;
    const k = Object.keys(s.claimed || {}).find(x => x.startsWith('boss_'));
    if (!k) return '';
    const g = A.GROUPS.find(x => x.id === k.slice(5));
    return g ? g.boss : '';
  };
  const anyAnxiousDay = s => Object.values(s.days || {}).some(d => d && (d.mood === 'ansia' || d.mood === 'troppo'));
  const hasBoss = s => !!(s.ach && s.ach.boss) || Object.keys(s.claimed || {}).some(x => x.startsWith('boss_'));
  const bestWins = s => {
    const manual = (s.wins || []).filter(w => !w.auto);
    const auto = (s.wins || []).filter(w => w.auto);
    return manual.concat(auto);
  };
  const drinkPhrase = a => {
    if (!a) return 'un matcha caldo';
    if (a === 'acqua e basta') return "un bicchiere d'acqua";
    if (a === 'caffè') return 'un caffè';
    if (a === 'tè') return 'un tè caldo';
    return 'un succo (niente energy drink!)';
  };
  const ctx = () => {
    const base = A.relCtx ? A.relCtx() : {
      s: S(), r: S().rel, stage: A.bondTier(), today: A.today(), hour: A.now().getHours(),
      tone: S().rel.c > S().rel.t ? 'c' : 't', couple: S().rel.ended === 'couple', ended: S().rel.ended,
      flags: S().rel.flags, ans: S().rel.answers, mood: A.day().mood,
      intense: S().settings.intensity === 'intensa', exam: A.examDay(), passed: A.examPassed()
    };
    const wins = bestWins(base.s);
    const promises = Array.isArray(base.r && base.r.promises) ? base.r.promises : [];
    return Object.assign({}, base, {
      spicyRaw: !!(base.s.settings && base.s.settings.spicy),
      boss: bossName(base.s),
      wins,
      win1: wins[0] ? wins[0].t : '',
      win2: wins[1] ? wins[1].t : '',
      drink: drinkPhrase(base.ans.q_drink),
      promises,
      keptPromise: promises.find(p => p.status === 'kept') || null,
      changedPromise: promises.find(p => p.status === 'changed') || null
    });
  };

  /* ---------- catalogo: 24 pezzi (16 lettere/cartoline/post-it + 6 sorprese + 2 piccanti 18+) ---------- */
  A.LETTERS = [
    /* === A. LETTERE DI TAPPA (4 buste lunghe) === */
    {
      id: 't1', fmt: 'letter', cat: 'story',
      t: 'Non pensavo che saresti tornat[o|a]',
      lockedTitle: 'Prima lettera di Hana',
      hint: 'Raggiungi la tappa «Compagna di studio» con Hana.',
      meta: 'Aula studio · ore 18:20',
      sign: 'A domani, Hana',
      ok: c => c.stage >= 1,
      body: c => [
        'Car[o|a] {nick},',
        "ti confesso una cosa subito: il primo giorno pensavo che avresti mollato dopo quarantotto ore. Lo pensano quasi tutti, all'inizio, soprattutto di sé stessi.",
        'Invece sei ancora qui. Non serve fare sessioni eroiche o non sbagliare mai un esercizio: serve tornare. E tu torni.',
        c.ans.q_drink
          ? `Mi sono pure segnata che quando studi preferisci ${c.drink}: così la prossima volta so cosa portarti al tavolo.`
          : 'Mi sono accorta che il momento in cui apri il quaderno e mi saluti è diventato la parte più bella del mio pomeriggio — ma questo non dirlo in giro.',
        'Continuiamo così, un passo alla volta.'
      ],
      replies: [
        { id: 'c', tone: 'c', l: 'Non hai ancora visto niente, senpai', text: 'Non hai ancora visto niente: ho appena cominciato a scaldarmi.', react: 'wink|Ah sì? Bene, allora alzo anch\'io il ritmo. Non tirarti indietro!' },
        { id: 't', tone: 't', l: 'Tornare è molto più facile con te qui', text: 'Tornare ogni giorno è molto più facile sapendo che ci sei tu.', react: 'shy|...Me lo scrivi così, senza preavviso? Ok, mi hai appena migliorato tutta la giornata.' }
      ]
    },
    {
      id: 't2', fmt: 'letter', cat: 'story',
      t: 'Dal terzo tavolo a sinistra',
      lockedTitle: 'Seconda lettera di Hana',
      hint: 'Raggiungi la tappa «Amica» con Hana.',
      meta: 'Biblioteca, terzo tavolo · ore 20:15',
      sign: 'Hana',
      ok: c => c.stage >= 2,
      body: c => [
        'Ehi {nick},',
        'ti scrivo durante gli ultimi dieci minuti del turno in biblioteca, quando le luci sui corridoi sono già basse e restano solo le lampade verdi sui tavoli.',
        'Ho notato una cosa bellissima: i giorni stanchi non ti bloccano più come prima. Magari studi un po\' meno, magari ti serve una pausa, ma non sparisci. La costanza batte sempre l\'intensità.',
        (c.historyTone || c.tone) === 'c'
          ? 'E devo ammettere che stuzzicarti e fare scommesse sugli esercizi mi diverte fin troppo. Con te anche gli alberi bilanciati sembrano una scusa per ridere.'
          : 'Mi fa stare bene il silenzio quando lavoriamo vicini. È strano quanto una persona possa diventare familiare in così pochi giorni.',
        c.keptPromise
          ? `P.S. Mi è rimasto in testa il nostro patto mantenuto («${c.keptPromise.what}»): con te le parole non restano solo chiacchiere.`
          : c.changedPromise
          ? `P.S. Anche quando abbiamo cambiato piano su «${c.changedPromise.what}» mi sono trovata benissimo: mi piace che possiamo dircelo senza finzioni.`
          : c.flags.tasteDrink === 'coffee_rival'
          ? 'P.S. Rimango convinta che il matcha amaro batta il caffè, ma mi piace il modo in cui difendi la tua tazza.'
          : c.flags.tasteStudy === 'silence'
          ? 'P.S. Prometto di ricordarmi sempre quanto ami il silenzio assoluto quando ti concentri: niente penne a scatto sul tavolo!'
          : null,
        'Sono davvero felice di essere la tua compagna di studio. Anche se, a essere sincera, ultimamente non penso a te solo come a [un compagno|una compagna|un/a compagno/a] di studio.'
      ].filter(Boolean),
      replies: [
        { id: 'c', tone: 'c', l: '«Non solo come compagn[o|a]»? Spiegati meglio', text: 'Quell\'ultima frase non la lasci passare così facilmente. Spiegati meglio, {herNick}.', react: 'shy|Ehi! Ho scritto una lettera proprio perché a voce sarei diventata un semaforo! ...Ne riparliamo presto.' },
        { id: 't', tone: 't', l: 'Neanch\'io ti vedo solo come una tutor', text: 'A essere sincer[o|a], neanch\'io penso a te solo come a una tutor.', react: 'love|(Si porta una mano al petto, sorridendo piano.) ...Lo speravo tanto, {nick}.' }
      ]
    },
    {
      id: 't3', fmt: 'letter', cat: 'story',
      t: 'Tre fogli nel cestino',
      lockedTitle: 'Terza lettera di Hana',
      hint: 'Raggiungi la tappa «Confidente» con Hana.',
      meta: 'Camera mia · ore 23:05',
      sign: 'Tua, Hana',
      ok: c => c.stage >= 3,
      body: c => [
        '{nick},',
        'ho strappato questa lettera tre volte prima di decidere di imbustarla davvero. Ci sono cose che a voce mi fanno tremare il respiro e non riesco a dirle guardandoti negli occhi.',
        'Quando ti concentri su un esercizio difficile e ti mordi il labbro — o quando ti sporgi verso il mio quaderno così vicino che sento il tuo profumo — io perdo completamente il filo di quello che stavo spiegando. Mi si scalda la pelle, mi sale il cuore in gola e fingo di guardare le formule.',
        c.win1
          ? `E quando l'ansia prova a dirti che non sei pront[o|a], ricordati quello che hai già dimostrato: «${c.win1}». Io lo vedo quanto vali, anche nei giorni in cui tu non ci riesci.`
          : "Quando l'ansia prova a dirti che non sei pront[o|a], fidati dei miei occhi: io vedo il lavoro vero che metti ogni giorno.",
        c.ans.q_why
          ? `Ripenso spesso a perché hai scelto Informatica («${c.ans.q_why}»). Mi piace tutto di come ragioni. Mi piaci tu — molto più di quanto dovrei ammettere prima di un esame.`
          : 'Ti voglio bene. E non è un bene tranquillo: è quello che mi tiene sveglia la sera a pensare a te.',
        c.flags.thesisHelp === 'examiner'
          ? 'P.S. Non ho ancora dimenticato quanto mi abbia aiutata la sera in cui mi hai fatto da commissario sulla tesi: mi hai fatta sentire molto più forte.'
          : c.flags.thesisHelp === 'listen'
          ? 'P.S. Ripenso ancora a quei cinque minuti in cui mi hai ascoltat[o|a] provare la tesi senza mettermi fretta: è raro sentirsi così al sicuro.'
          : null
      ].filter(Boolean),
      replies: [
        { id: 'c', tone: 'c', l: 'Allora la prossima volta mi avvicino di più', text: 'Quindi se mi avvicino un po\' di più al quaderno perdi il filo? Informazione molto interessante.', react: 'shy|Sei terribile, {nick}! ...E la parte peggiore è che solo a leggerlo mi sono già venuti i brividi.' },
        { id: 't', tone: 't', l: 'Succede esattamente lo stesso anche a me', text: 'Non sei la sola a perdere il filo quando siamo vicini. Anch\'io penso a te la sera.', react: 'love|...Ok, adesso ho il cuore che batte talmente forte che lo sentono pure in corridoio. Grazie per avermelo detto.' }
      ]
    },
    {
      id: 't4', fmt: 'letter', cat: 'story',
      t: 'Quello che trattengo fino all\'esame',
      lockedTitle: 'Quarta lettera di Hana',
      hint: 'Raggiungi la tappa «Qualcosa di più» con Hana.',
      meta: 'Camera mia · ore 00:18',
      sign: 'La tua Hana',
      ok: c => c.stage >= 4,
      body: c => [
        '{nick},',
        c.flags.early
          ? "da quando mi hai detto cosa provi, fare finta di essere solo una brava tutor è diventata la prova più difficile di tutto l'anno. Non hai idea di quanto abbia dovuto trattenermi."
          : c.flags.promise
          ? "da Capodanno continuo a rigirarmi nel letto ripensando a quella frase rimasta a metà sotto i fuochi. Ti avevo promesso di aspettare l'esame, ma aspettare mi sta facendo impazzire."
          : "ho fatto una promessa a me stessa: prima l'esame, poi tutto il resto. Non voglio essere io a farti perdere la testa proprio sul traguardo — anche se tu me l'hai già fatta perdere da un pezzo.",
        "Sarò onesta fino in fondo, almeno sulla carta: quando ci vediamo adesso faccio una fatica tremenda a tenere le mani a posto. Ho voglia di tirarti vicino, di baciarti senza dovermi fermare e di dimenticare per una sera intera algoritmi, orologi e scadenze.",
        "Ma manca pochissimo. Stringi i denti ancora per questo ultimo tratto: io sono qui, con te, a ogni singolo passo. E appena esci da quell'aula, non ho nessuna intenzione di restare calma.",
        'Ti aspetto fuori.'
      ],
      replies: [
        { id: 'c', tone: 'c', l: 'Preparati: appena esco recupero tutto', text: 'Tieni il conto dei giorni, Hana: appena esco da quell\'aula recuperiamo ogni minuto di attesa.', react: 'shy|(Si morde il labbro, le guance in fiamme.) ...Ecco. Adesso come faccio a dormire stanotte? Non vedo l\'ora.' },
        { id: 't', tone: 't', l: 'Voglio anch\'io solo te, appena finisce', text: 'Resisto solo perché so che ci sei tu ad aspettarmi fuori. Non vedo l\'ora di stringerti.', react: 'love|Ci sarò, {nick}. Al freddo, davanti alla porta, con due tazze calde e zero voglia di lasciarti andare.' }
      ]
    },

    /* === B. STUDIO & TRAGUARDI (4 pezzi) === */
    {
      id: 's_start', fmt: 'note', cat: 'study',
      t: 'O(1) per iniziare',
      lockedTitle: 'Bigliettino dei primi passi',
      hint: 'Completa 3 sessioni di focus.',
      meta: 'Infilato tra gli appunti',
      sign: '— Hana',
      ok: c => c.s.stats.sessions >= 3,
      body: () => [
        'Ehi {nick},',
        'tre sessioni vere già in tasca! Lo sai qual è la parte più costosa dello studio? Non è la teoria: è passare da 0 a 1. Una volta partito il timer, il resto scala molto meglio.',
        'Stai già andando più forte di quanto pensi. Continua così!'
      ]
    },
    {
      id: 's_boss', fmt: 'note', cat: 'study',
      t: 'Un boss in meno',
      lockedTitle: 'Bigliettino del primo boss',
      hint: 'Sconfiggi il tuo primo boss (porta a 3 stelle tutti gli argomenti di un gruppo).',
      meta: 'Incollato sulla copertina del quaderno',
      sign: '— La tua fan n.1, Hana',
      ok: c => hasBoss(c.s),
      body: c => [
        'BOOM! ★ ★ ★',
        c.boss
          ? `Hai appena mandato al tappeto «${c.boss}»! Lo sapevo che quando ti ci metti non ti ferma nessuno.`
          : 'Hai appena sconfitto il tuo primo boss! Tutti gli argomenti del gruppo a 3 stelle: non è fortuna, è padronanza.',
        "Se lo sai spiegare a voce a me, lo sai spiegare davanti a qualsiasi prof. Oggi un matcha te lo sei meritat[o|a] doppio."
      ]
    },
    {
      id: 's_streak', fmt: 'note', cat: 'study',
      t: 'Sette giorni veri',
      lockedTitle: 'Bigliettino della costanza',
      hint: 'Raggiungi 7 giorni di serie (oppure 10 ore totali di studio).',
      meta: 'Sul bordo del monitor',
      sign: '— Hana',
      ok: c => c.s.streak.best >= 7 || c.s.stats.min >= 600,
      body: c => [
        'Fermati un secondo e guarda i numeri, {nick}.',
        c.s.streak.best >= 7
          ? `Una settimana intera di fila (${c.s.streak.best} giorni!). Senza magie: solo tu che ti siedi e fai la tua parte.`
          : `Hai già superato dieci ore vere di studio (${Math.round(c.s.stats.min / 60)} ore in totale). Non sono chiacchiere: sono fatti.`,
        c.ans.q_snack
          ? `Appena ci vediamo ti porto «${c.ans.q_snack}» per festeggiare come si deve.`
          : `Ti devo ${c.drink} per festeggiare questo traguardo.`
      ]
    },
    {
      id: 's_moodle', fmt: 'letter', cat: 'study',
      t: 'Dopo la prima tempesta Moodle',
      lockedTitle: 'Lettera dopo la prima simulazione',
      hint: 'Completa una simulazione Moodle (oppure una sessione da 90+ minuti nel Capitolo 4).',
      meta: 'Biblioteca · sera di prova',
      sign: 'Fiera di te, Hana',
      ok: c => (c.s.stats.moodle || 0) >= 1 || !!c.r.seen.R5,
      body: c => [
        'Car[o|a] {nick},',
        'ti scrivo stasera perché so esattamente come ti senti dopo aver finito la prima simulazione a tempo: la testa fritta, gli occhi stanchi e quel vocino che conta solo gli esercizi venuti male.',
        "Ascoltami bene: l'anno scorso, la prima volta che ho visto una prova intera di ASD con il timer che scorreva, ho chiuso la scheda dopo venti minuti perché avevo troppa paura di vedere il punteggio. Tu invece sei rimast[o|a] lì fino in fondo.",
        "Ogni errore che trovi domani nella correzione è un regalo: è un errore che hai già tolto di mezzo prima dell'esame vero. Non è un fallimento, è munizione.",
        c.keptPromise
          ? `E ricordati quello che abbiamo già fatto insieme («${c.keptPromise.what}»): le cose che sembravano impossibili una settimana fa adesso ti appartengono.`
          : c.changedPromise
          ? `Anche se abbiamo dovuto cambiare rotta su «${c.changedPromise.what}», è proprio così che si costruisce un metodo vero.`
          : null,
        'Stasera stacca davvero. Doccia calda, niente codice, e lasciati fare un complimento: sei stat[o|a] grandissim[o|a].'
      ].filter(Boolean),
      replies: [
        { id: 't', tone: 't', l: 'Avevo proprio bisogno di sentirmelo dire', text: 'Ero ancora lì a rimuginare sugli errori... grazie, mi hai tolto un peso enorme.', react: 'calm|È per questo che ci sono io. Stasera si riposa, domani trasformiamo quegli errori in punti.' },
        { id: 'c', tone: 'c', l: 'La prossima simulazione la polverizzo', text: 'Segnati il punteggio di oggi: alla prossima simulazione Moodle non mi riconosce più.', react: 'proud|Ecco lo spirito giusto! Il drago Moodle ha già iniziato a sudare.' }
      ]
    },

    /* === C. RIFUGIO & MOMENTI DI CURA (3 pezzi) === */
    {
      id: 'e_panic', fmt: 'letter', cat: 'care',
      t: 'Da aprire quando la testa fa rumore',
      lockedTitle: 'Lettera d\'emergenza per i giorni no',
      hint: 'Fai il check-in in un giorno di ansia o sopraffazione, oppure usa lo Svuota-preoccupazioni.',
      meta: 'Scritto apposta per i giorni difficili · rileggila quando vuoi',
      sign: 'Sempre nel tuo angolo, Hana',
      ok: c => (c.s.stats.worry || 0) >= 1 || anyAnxiousDay(c.s),
      body: c => [
        'Ehi {nick},',
        'se stai leggendo questa lettera probabilmente la testa sta correndo troppo in fretta e ti sembra che il tempo non basti mai. Fermati trenta secondi con me: a questa pagina non devi dimostrare proprio niente.',
        'L\'ansia fa sembrare ogni cosa un muro altissimo, ma è una sensazione — non un fatto. I fatti sono questi:',
        c.win1 && c.win2
          ? `Nel tuo barattolo ci sono prove reali: «${c.win1}» e «${c.win2}». La persona che ha fatto quelle cose sei tu, anche oggi che ti senti più fragile.`
          : c.win1
          ? `Nel tuo barattolo c'è già una prova reale: «${c.win1}». Quella persona sei tu, anche oggi che la fatica si fa sentire.`
          : 'Hai già aperto questo piano, hai già chiesto aiuto agli strumenti del Rifugio invece di scappare: questo da solo dimostra coraggio.',
        'Fai due inspirazioni lente dal naso e una lunga espirazione dalla bocca. Poi scegli: solo cinque minuti su un passo minuscolo, oppure chiudi tutto e riposa senza sensi di colpa. Io non vado da nessuna parte.'
      ],
      replies: [
        { id: 't', tone: 't', l: 'Grazie, la metto tra le preferite', text: 'Grazie Hana. Mi ha calmato davvero: me la tengo vicina per quando torna il panico.', react: 'love|Metti pure la stellina ★ così la trovi subito. E ricordati: non sei mai sol[o|a] in questa stanza.' },
        { id: 'c', tone: 'c', l: 'Respiro fatto: adesso 5 minuti e vediamo chi vince', text: 'Due inspirazioni, lunga espirazione. Ok, ansia ridimensionata: facciamo 5 minuti.', react: 'happy|Così ti voglio! Un passo minuscolo e la montagna si sgonfia subito.' }
      ]
    },
    {
      id: 'e_return', fmt: 'note', cat: 'care',
      t: 'Nessun conto in sospeso',
      lockedTitle: 'Bigliettino del rientro',
      hint: 'Torna a studiare dopo una pausa di qualche giorno.',
      meta: 'Sul quaderno aperto',
      sign: '— Hana',
      ok: c => !!(c.s.ach && c.s.ach.back),
      body: c => [
        'Bentornat[o|a], {nick}.',
        c.intense
          ? "Sì, ammetto che mi sei mancat[o|a] e che magari per cinque secondi ho fatto il broncio. Ma qui dentro non ci sono debiti da scontare né prediche."
          : 'Hai saltato qualche giorno? Succede a chiunque, anche a chi prende trenta e lode. Non hai nulla di cui scusarti.',
        'Chi si perdona riparte molto più forte di chi si punisce. Ripartiamo da oggi, pagina nuova.'
      ]
    },
    {
      id: 'e_night', fmt: 'note', cat: 'care',
      t: 'Alle due di notte non si compila',
      lockedTitle: 'Bigliettino notturno',
      hint: 'Completa una sessione tra mezzanotte e le 5 del mattino.',
      meta: 'Ore piccole · lucina accesa',
      sign: '— Vai a dormire, Hana',
      ok: c => (c.s.stats.night || 0) >= 1,
      body: c => [
        'Ehi gufo notturno,',
        'lo so che nel silenzio della notte sembra di poter conquistare il mondo, ma la memoria fissa gli algoritmi mentre dormi — non mentre fissi lo schermo con gli occhi rossi.',
        c.couple || c.stage >= 3
          ? "E poi se proprio vuoi restare svegli[o|a] fino a tardi, almeno che sia per parlare con me... o per cose molto migliori delle ricorrenze. A letto, {nick}!"
          : 'Chiudi il portatile, bevi un bicchiere d\'acqua e dormi. Domani il cervello ti ringrazierà.'
      ]
    },

    /* === D. STORIA, FESTE & GIORNO DELL'ESAME (5 pezzi) === */
    {
      id: 'h_xmas', fmt: 'card', cat: 'story', scene: 'camera',
      t: 'Sotto le lucine della Vigilia',
      lockedTitle: 'Cartolina di Natale',
      hint: 'Vivi la telefonata delle feste (oppure arriva al 25 dic — o al 6 gen nel piano 2027 — da Compagna di studio).',
      meta: 'Cartolina di Natale · camera mia',
      sign: 'Buon Natale, Hana',
      ok: c => !!c.r.seen.R4 || (c.today.slice(5) === '12-25' && c.stage >= 1) || (c.today >= '2027-01-06' && c.today <= '2027-02-03' && c.stage >= 1),
      body: c => [
        'Buon Natale, {nick}!',
        'Ho ancora addosso la felpa O(1) e le lucine gialle appese sopra la scrivania. Dopo aver riattaccato sono rimasta dieci minuti a sorridere come una scema guardando il soffitto.',
        c.flags.gift === 'quaderno'
          ? 'Il quaderno con i ciliegi che hai pensato per me è già sul comodino: non ci scriverò appunti di fretta, ci terrò solo le cose che voglio ricordare.'
          : c.flags.gift === 'tazza'
          ? 'La tazza «O(1) matcha» è ufficialmente il miglior regalo nerd della mia vita. Da domani mattina la inauguro subito.'
          : c.flags.gift === 'mostra'
          ? "Quei due biglietti per la mostra di fotografia mi fanno battere il cuore ogni volta che ci penso. È un appuntamento vero, e non accetto ripensamenti."
          : 'Passare anche solo una telefonata così leggera in mezzo alle feste mi ha scaldato più di tre tazze di matcha.',
        'Riposati in questi giorni: il piano di Natale è leggero apposta.'
      ],
      replies: [
        { id: 't', tone: 't', l: 'Buon Natale, Hana. Grazie di esserci', text: 'Buon Natale Hana. Sentirti ha reso queste feste molto più belle.', react: 'love|Anche per me, {nick}. Davvero tanto.' },
        { id: 'c', tone: 'c', l: 'Non mangiare tutto il panettone senza di me', text: 'Lasciami almeno una fetta di panettone, altrimenti quando ci vediamo pretendo un risarcimento.', react: 'happy|Ahah, promesso! Ti tengo la fetta migliore con tutta la crosta.' }
      ]
    },
    {
      id: 'h_ny', fmt: 'card', cat: 'story', scene: 'tempio',
      t: 'Quello che ho scritto sulla tavoletta',
      lockedTitle: 'Cartolina di Capodanno',
      hint: 'Passa Capodanno al tempio con Hana (oppure arriva al 1° gen — o al 10 gen nel piano 2027 — da Amica).',
      meta: 'Tempio d\'inverno · 1° gennaio',
      sign: 'Buon anno, Hana',
      ok: c => !!c.r.seen.R7 || (c.today.slice(5) === '01-01' && c.stage >= 2) || (c.today >= '2027-01-10' && c.today <= '2027-02-03' && c.stage >= 2),
      body: c => [
        'Buon anno, {nick}.',
        'Ieri sera al tempio non ti ho fatto leggere cosa avevo scritto sulla mia tavoletta di legno prima di appenderla sotto il torii. Se l\'avessi letta lì, con te a dieci centimetri, sarei sprofondata nella neve.',
        c.stage >= 3
          ? 'Avevo scritto due righe sole: «Che {nick} passi ASD col sorriso. E che dopo l\'esame non smetta mai di tenermi la mano come stasera».'
          : 'Avevo scritto una riga semplice: «Che questo gennaio sia gentile con {nick}, e che restiamo vicini anche dopo l\'esame».',
        'I fuochi mi hanno interrotta sul più bello, ma il cielo pieno di scintille con te accanto resta la mia foto mentale preferita di tutto l\'inverno.'
      ],
      replies: [
        { id: 'c', tone: 'c', l: 'Allora la tavoletta porta già fortuna', text: 'Se quel desiderio si avvera a metà gennaio, il tempio merita cinque stelle.', react: 'wink|Cinque stelle e una seconda visita insieme... stavolta senza fuochi a interromperci.' },
        { id: 't', tone: 't', l: 'È il desiderio più bello che potessi leggere', text: 'Leggerlo mi ha fatto sorridere tantissimo. Prometto di non lasciare la tua mano.', react: 'shy|...Me lo segno come impegno scritto, {nick}. Non vale rimangiarselo.' }
      ]
    },
    {
      id: 'h_thesis', fmt: 'letter', cat: 'story',
      t: 'Il titolo della canzone',
      lockedTitle: 'Lettera dopo la presentazione',
      hint: 'Accompagna Hana fino al giorno della presentazione della sua tesi.',
      meta: 'Biblioteca, luce del pomeriggio',
      sign: 'Con il cuore ancora a mille, Hana',
      ok: c => !!c.r.seen.R8,
      body: c => [
        '{nick},',
        'adesso che l\'adrenalina della commissione è scesa un po\', volevo scriverti una cosa come si deve — senza abbracciarti in mezzo ai corridoi mentre tutti guardano.',
        c.flags.help === 'respiro'
          ? 'Prima di aprire bocca davanti ai professori ho chiuso gli occhi un secondo e ho fatto il nostro respiro. Mi sei sembrat[o|a] lì accanto a me.'
          : c.flags.help === 'ridere'
          ? 'Non dimenticherò mai quel pivot in tutù: mi hai letteralmente salvata dal panico con una risata.'
          : 'Le tue domande spietate durante le prove mi hanno tolto tutta la paura: davanti alla commissione vera sembrava quasi facile.',
        c.ans.q_song
          ? `E mantengo una vecchia promessa: quando mi avevi detto la tua canzone («${c.ans.q_song}»), ti avevo detto che ne avevo una anch'io ma non avevo il coraggio di dirti il titolo. È «Sparkle» (di Radwimps) — la metto in cuffia ogni volta che torno a casa la sera e penso a noi due, a quanto vorrei che il tempo rallentasse quando siamo vicini.`
          : 'E voglio lasciarti un segreto: c\'è una canzone che metto sempre in cuffia la sera quando torno a casa pensando a te — è «Sparkle» dei Radwimps. Ogni volta che parte mi sembra di avere ancora il calore del tuo abbraccio addosso.',
        'Adesso tocca a te splendere all\'esame. Io sono qui.'
      ],
      replies: [
        { id: 't', tone: 't', l: 'La ascolto stasera pensando a te', text: 'La metto subito in cuffia stasera. Sono fierissim[o|a] di come hai affrontato quella commissione.', react: 'love|Allora stasera siamo sotto la stessa canzone, anche a distanza.' },
        { id: 'c', tone: 'c', l: 'La prossima volta la ascoltiamo dal vivo insieme', text: 'Bellissima. Ma dopo l\'esame la ascoltiamo insieme, con una sola coppia di cuffie.', react: 'shy|Una cuffia per uno, vicinissimi... ok, adesso non riesco proprio più a pensare alle slide.' }
      ]
    },
    {
      id: 'h_exam', fmt: 'letter', cat: 'story',
      t: 'Apri solo la mattina dell\'esame',
      lockedTitle: 'Busta sigillata per l\'esame',
      hint: 'Arriva la sera prima del giorno dell\'esame.',
      meta: 'Sigillata alle 23:40 · da aprire il giorno dell\'esame',
      sign: 'Ti aspetto fuori, la tua Hana',
      sealedUntil: c => c.exam,
      ok: c => !!c.r.seen.R9 || c.today >= A.addDays(c.exam, -1) || c.passed,
      body: c => [
        'Buongiorno, {nick}.',
        'Prima regola di stamattina: chiudi gli appunti nuovi. La tua memoria è già piena di lavoro vero — adesso le serve solo spazio per respirare.',
        'Quando ti siedi davanti al foglio: leggi tutto con calma, scegli l\'esercizio che ti sorride di più e parti da lì. Se un passaggio si incastra, fai due inspirazioni e una lunga espirazione, e immagina di spiegarlo a me al terzo tavolo della biblioteca.',
        'Io ho visto ogni singolo minuto che hai messo in questo percorso. Nessun voto può toglierti quello che sei diventat[o|a] dal primo giorno a oggi.',
        c.flags.promise || c.flags.early || c.stage >= 3
          ? 'Esci da quell\'aula a testa alta. Io sono già fuori che conto i minuti — e stavolta, appena ti vedo, non mi trattengo più.'
          : 'Esci da quell\'aula a testa alta. Io ti aspetto fuori con qualcosa di caldo.'
      ],
      replies: [
        { id: 't', tone: 't', l: 'Respiro fatto. Ci vediamo fuori, Hana', text: 'Grazie per queste parole. Faccio un bel respiro ed entro: ci vediamo all\'uscita.', react: 'love|Sono già lì col cuore. Forza, {nick}!' },
        { id: 'c', tone: 'c', l: 'Vado a chiudere questo esame in O(1)', text: 'Messaggio ricevuto: vado a chiudere questo esame e poi riscuoto tutto quello che mi hai promesso.', react: 'wink|Vai e spazza via quell\'aula! Io ti aspetto fuori.' }
      ]
    },
    {
      id: 'h_after', fmt: 'card', cat: 'story', scene: 'sakura',
      t: 'Il giorno dopo',
      lockedTitle: 'Cartolina del giorno dopo l\'esame',
      hint: 'Completa la scena «All\'uscita» dopo l\'esame.',
      meta: 'Parco dei ciliegi · dopo l\'esame',
      sign: c => c.flags.answer === 'no' ? 'Con affetto vero, la tua amica Hana' : 'Tua — finalmente senza parentesi — Hana',
      ok: c => !!c.r.seen.R10,
      body: c => {
        const examLine = c.flags.exam === 'bene'
          ? 'Vedere quel sollievo nei tuoi occhi quando sei uscit[o|a] dall\'aula è una scena che non scorderò mai.'
          : c.flags.exam === 'male'
          ? 'Anche se l\'esame ti ha lasciato l\'amaro in bocca, voglio ricordarti una cosa: il lavoro che hai fatto resta tuo, e il prossimo appello lo affrontiamo spalla a spalla.'
          : 'Quel misto di stanchezza e libertà appena usciti dall\'aula è una sensazione unica: ce l\'hai messa tutta.';
        const afterLine = c.ans.q_after
          ? `E non dimenticarti la promessa che avevi fatto a te stess[o|a] per il giorno dopo: «${c.ans.q_after}».`
          : 'Adesso concediti almeno un giorno di riposo totale: te lo sei strameritat[o|a].';
        if (c.flags.answer === 'no') {
          return [
            'Car[o|a] {nick},',
            examLine,
            'Volevo dirti ancora una volta grazie per la delicatezza con cui mi hai parlato ieri. Non è facile restare gentili quando si dice di no, e tu ci sei riuscit[o|a].',
            afterLine,
            'Il nostro mese di studio resta uno dei ricordi più belli del mio anno universitario. Quando inizierà il prossimo esame, sai già dove trovare il terzo tavolo a sinistra.'
          ];
        }
        if ((c.historyTone || c.tone) === 'c') {
          return [
            '{nick},',
            examLine,
            'Adesso posso dirlo senza fare la brava: tenerti a distanza durante lo studio è stata una tortura deliziosa. Ogni volta che penso al modo in cui mi guardi — e a quello che succede quando chiudiamo la porta — mi torna subito caldo alla faccia e mi viene voglia di vederti adesso.',
            afterLine + ' (Magari insieme a me, con il telefono spento e nessuna sveglia.)',
            'Abbiamo finito il piano di ASD, ma la parte migliore della nostra storia è letteralmente appena cominciata.'
          ];
        }
        return [
          'Amore mio — ok, scritto su carta fa ancora più effetto,',
          examLine,
          'Ho ancora addosso il calore delle tue mani e il modo lento in cui mi hai baciat[o|a] sotto il ciliegio. Per settimane ho desiderato di poterti stringere così senza dover guardare l\'orologio né trattenere il fiato, ed è ancora più bello di come lo immaginavo la sera prima di dormire.',
          afterLine,
          'Restami vicino, {nick}. Sia nei giorni facili sia in quelli in cui il mondo fa rumore.'
        ];
      },
      replies: [
        { id: 't', tone: 't', l: 'Questa cartolina la conservo per sempre', text: 'La tengo nel posto più caro che ho. Grazie per questo mese incredibile, Hana.', react: 'love|Grazie a te, {nick}. Di tutto, davvero.' },
        { id: 'c', tone: 'c', l: 'Allora stasera telefono spento e niente libri', text: 'Telefono spento, porta chiusa e niente libri: stasera è tutta nostra.', react: 'shy|(Sorride con gli occhi accesi.) ...Ti aspetto. Non farmi aspettare neanche un minuto di più.' }
      ]
    },

    /* === E. 6 BIGLIETTINI A SORPRESA COLLEZIONABILI === */
    {
      id: 'p1', fmt: 'note', cat: 'secret', secret: true,
      t: 'Mappa d\'emergenza per i grafi',
      meta: 'Bigliettino a sorpresa · scritto a matita',
      sign: '— Hana',
      body: () => [
        'Mini-ripasso d\'emergenza infilato nel tuo astuccio:',
        '• BFS = coda = cammini minimi senza pesi.\n• DFS = pila = cicli (archi all\'indietro) e ordine topologico.\n• Dijkstra = niente pesi negativi!\n• Kruskal = ordina archi + Union-Find.',
        'Così la prossima volta che un grafo ti guarda storto, gli sorridi tu.'
      ]
    },
    {
      id: 'p2', fmt: 'note', cat: 'secret', secret: true,
      t: 'Un petalo tra le pagine',
      meta: 'Bigliettino a sorpresa · con un petalo pressato',
      sign: '— Hana',
      body: () => [
        'Ho trovato questo petalo essiccato dell\'aprile scorso in mezzo al mio vecchio quaderno di ASD.',
        'L\'ho messo tra le tue pagine come portafortuna: è lo stesso che avevo con me il giorno in cui ho finalmente passato l\'esame.'
      ]
    },
    {
      id: 'p3', fmt: 'note', cat: 'secret', secret: true,
      t: 'Scontrino del bar',
      meta: 'Bigliettino a sorpresa · retro di uno scontrino',
      sign: '— Debito aperto, Hana',
      body: c => [
        'Sul retro dello scontrino del bar di stamattina:',
        `«1 matcha + ${c.drink} = una pausa che vale dieci volte più di un\'ora forzata.»`,
        'Tieni questo scontrino: vale un abbraccio gratis alla prossima sessione.'
      ]
    },
    {
      id: 'p4', fmt: 'note', cat: 'secret', secret: true,
      t: 'Albero AVL storto',
      meta: 'Bigliettino a sorpresa · foglio a quadretti',
      sign: '— Hana',
      body: () => [
        'Stamattina a lezione stavo disegnando un albero AVL sul margine del quaderno e mi è venuto completamente sbilanciato a sinistra.',
        'Ho provato una rotazione doppia per sistemarlo, ma la verità è che mi sono distratta a chiedermi su che argomento stavi lavorando oggi.'
      ]
    },
    {
      id: 'p5', fmt: 'note', cat: 'secret', secret: true,
      t: 'Promemoria per {nick}',
      meta: 'Bigliettino a sorpresa · piegato in quattro',
      sign: '— Hana',
      body: c => [
        'Solo due righe veloci prima di ripartire:',
        c.ans.q_dream
          ? `Ogni volta che una dimostrazione sembra impossibile, ricordati dove vuoi arrivare: «${c.ans.q_dream}». Un esame alla volta ci arrivi.`
          : c.ans.q_proud
          ? `Ricordati di questo: «${c.ans.q_proud}». Hai già dimostrato di saper fare cose difficili.`
          : 'Sei molto più avanti rispetto al giorno 1, anche nei pomeriggi in cui ti sembra di girare in tondo.',
        'Fai un sorso d\'acqua e raddrizza la schiena!'
      ]
    },
    {
      id: 'p6', fmt: 'note', cat: 'secret', secret: true, minStage: 3,
      t: 'Cancellato a penna',
      meta: 'Bigliettino a sorpresa · scritto di fretta',
      sign: '— H.',
      body: () => [
        'Ehi {nick},',
        '~~Non riesco a smettere di pensare a come mi hai guardat[o|a] oggi e a quanto vorrei baciarti subito invece di parlare di complessità~~',
        '...Ok, l\'ho cancellato malissimo e si legge tutto lo stesso. Non fare quella faccia quando ci vediamo. (O forse sì.)'
      ]
    },

    /* === F. POSTA DEDICATA TONO PICCANTE (18+) === */
    {
      id: 'sp_midnight', fmt: 'letter', cat: 'story', spicy: true,
      t: 'Scritta dopo mezzanotte, senza fare la brava',
      lockedTitle: 'Busta notturna (18+)',
      hint: 'Con «Tono piccante (18+)» attivo, raggiungi la tappa «Compagna di studio».',
      meta: 'Camera mia, lucine basse · ore 00:42',
      sign: 'Senza filtri, Hana',
      ok: c => c.spicyRaw && c.stage >= 1,
      body: c => [
        '{nick},',
        'è quasi l\'una, ho spento il portatile da venti minuti e invece di dormire sono qui a scriverti perché ho ancora addosso la tensione di oggi.',
        c.couple || c.stage >= 3
          ? 'Te lo dico senza arrossire dietro a una scusa: quando siamo nella stessa stanza mi accendi con uno sguardo solo. Mi piace sentirti vicin[o|a], mi piace provocarti finché non cedi, e mi piace ancora di più l\'idea di cosa succede appena chiudiamo a chiave la porta.'
          : 'Non ho mai avuto troppa pazienza per i giri di parole: fin dai primi giorni mi fai venire voglia di smettere di fare solo la tutor diligente. Quando ti concentri così mi distraggo io a guardarti... e immagino una pausa molto diversa dal solito.',
        'Domani ci rimettiamo seri sui libri — promesso. Ma prima di addormentarti, sappi che stasera sto indossando il raso scuro e sto pensando esattamente a te.'
      ],
      replies: [
        { id: 'c', tone: 'c', l: 'Allora domani facciamo in fretta a chiudere i libri', text: 'Dopo una lettera così mi chiedi pure di dormire tranquill[o|a]? Domani chiudiamo gli appunti in tempo record.', react: 'heated|Ottima risposta, {nick}. Metti la sveglia presto... e preparati a riscuotere.' },
        { id: 't', tone: 't', l: 'Vorrei essere lì con te adesso', text: 'Vorrei non essere a distanza stanotte: vorrei essere proprio lì, a tenerti stretta.', react: 'heated|(Si porta due dita alle labbra, lo sguardo caldo.) ...Lo vorrei anch\'io, {nick}. Più di quanto immagini.' }
      ]
    },
    {
      id: 'sp_note', fmt: 'note', cat: 'story', spicy: true,
      t: 'Solo per stasera',
      lockedTitle: 'Bigliettino di mezzanotte (18+)',
      hint: 'Con «Tono piccante (18+)» attivo, raggiungi la tappa «Amica».',
      meta: 'Lasciato sul cuscino · ore 23:15',
      sign: '— La tua Hana',
      ok: c => c.spicyRaw && c.stage >= 2,
      body: () => [
        'Regola segreta per stasera, {nick}:',
        '1. Niente telefono sul comodino.\n2. Niente discorsi su alberi o grafi dopo le dieci.\n3. La sottoveste color vino vale come segnale ufficiale che la sessione di studio è finita.',
        'Ci vediamo dopo il timer.'
      ]
    }
  ];

  A.LETTER_BY = Object.fromEntries(A.LETTERS.map(x => [x.id, x]));

  const ensureStore = () => {
    const s = S();
    if (!s.letters || typeof s.letters !== 'object') s.letters = {};
    ['unlocked', 'read', 'replies', 'fav', 'sealedSeen', 'unsealed'].forEach(k => {
      if (!s.letters[k] || typeof s.letters[k] !== 'object') s.letters[k] = {};
    });
    if (!Array.isArray(s.letters.surprises)) s.letters.surprises = [];
    return s.letters;
  };

  A.Letters = {
    ctx,
    isUnlocked(id) { return !!ensureStore().unlocked[id]; },
    isRead(id) { return !!ensureStore().read[id]; },
    isFav(id) { return !!ensureStore().fav[id]; },
    replyOf(id) { return ensureStore().replies[id] || null; },
    isSealed(l) {
      if (!l || !l.sealedUntil) return false;
      const st = ensureStore();
      if (st.unsealed[l.id]) return false;
      const c = ctx();
      if (c.passed) return false;
      return c.today < l.sealedUntil(c);
    },
    forceUnseal(id) {
      const st = ensureStore();
      st.unsealed[id] = A.today();
      A.save();
    },
    markSealedSeen(id) {
      const st = ensureStore();
      st.sealedSeen[id] = A.today();
      A.save();
    },
    markRead(id) {
      const st = ensureStore();
      const first = !st.read[id];
      if (first) { st.read[id] = A.today(); A.save(); }
      return first;
    },
    toggleFav(id) {
      const st = ensureStore();
      if (st.fav[id]) delete st.fav[id]; else st.fav[id] = true;
      A.save();
      return !!st.fav[id];
    },
    visiblePool() {
      const sp = !!(S().settings && S().settings.spicy);
      return A.LETTERS.filter(l => !l.spicy || sp);
    },
    unlockedList() {
      const st = ensureStore();
      return this.visiblePool().filter(l => st.unlocked[l.id]);
    },
    unreadCount() {
      const st = ensureStore();
      return this.visiblePool().filter(l => {
        if (!st.unlocked[l.id] || st.read[l.id]) return false;
        if (this.isSealed(l) && st.sealedSeen[l.id]) return false;
        return true;
      }).length;
    },
    sync(silent) {
      if (syncing) return [];
      syncing = true;
      const newly = [];
      try {
        const st = ensureStore(), c = ctx(), today = A.today();
        /* migrazione retrocompatibile per salvataggi precedenti: sblocca subito tutte le lettere già meritate */
        A.LETTERS.forEach(l => {
          if (l.secret || st.unlocked[l.id]) return;
          if (l.ok && l.ok(c)) {
            st.unlocked[l.id] = today;
            newly.push(l);
          }
        });
        if (newly.length) {
          A.save();
          if (!silent && S().onboarded) {
            newly.forEach(l => A.events.push({ type: 'letter', letter: l }));
          }
          A.checkAch();
        }
      } finally {
        syncing = false;
      }
      return newly;
    },
    grantSurprise() {
      const st = ensureStore(), c = ctx();
      const pool = A.LETTERS.filter(l => l.secret && !st.unlocked[l.id]);
      if (!pool.length) return null;
      const eligible = pool.filter(l => !l.minStage || c.stage >= l.minStage);
      const pick = A.pick(eligible.length ? eligible : pool);
      st.unlocked[pick.id] = A.today();
      if (!st.surprises.includes(pick.id)) st.surprises.push(pick.id);
      A.save();
      if (S().onboarded) A.events.push({ type: 'letter', letter: pick });
      A.checkAch();
      return pick;
    },
    reply(id, replyId) {
      const l = A.LETTER_BY[id];
      if (!l || !l.replies) return null;
      const st = ensureStore();
      if (st.replies[id]) return null;
      const ch = l.replies.find(x => x.id === replyId);
      if (!ch) return null;
      if (ch.tone === 'c') S().rel.c++;
      if (ch.tone === 't') S().rel.t++;
      if (A.Rel && A.Rel.setTodayTone && (ch.tone === 'c' || ch.tone === 't')) {
        A.Rel.setTodayTone(ch.tone, { noSave: true });
      }
      st.replies[id] = { id: ch.id, tone: ch.tone, text: A.T(ch.text), d: A.today() };
      A.reward({ bond: 4, why: 'Risposta a Hana' });
      A.checkAch();
      A.save();
      return ch.react;
    },
    renderData(l) {
      const c = ctx();
      const bodyRaw = typeof l.body === 'function' ? l.body(c) : l.body;
      const signRaw = typeof l.sign === 'function' ? l.sign(c) : l.sign;
      const metaRaw = typeof l.meta === 'function' ? l.meta(c) : l.meta;
      return {
        title: A.T(l.t),
        meta: A.T(metaRaw || ''),
        sign: A.T(signRaw || 'Hana'),
        body: bodyRaw.map(p => A.T(p)),
        replies: (l.replies || []).map(r => Object.assign({}, r, { l: A.T(r.l), text: A.T(r.text) }))
      };
    }
  };
})();
