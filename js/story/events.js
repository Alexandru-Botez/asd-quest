/* ASD Quest — domande del giorno, messaggi di assenza ed eventi casuali/richiami (AQ.QUESTIONS, AQ.ABSENCE, AQ.EVENTS). */
window.AQ = window.AQ || {};
(function () {
  const A = AQ;

  /* ---------- domande del giorno: 0 leggere, 1 personali, 2 intime ---------- */
  const opt = (...l) => l;
  A.QUESTIONS = [
    { id: 'q_drink', lvl: 0, q: 'normal|Domanda del giorno! Tè o caffè quando studi?', opts: opt('tè', 'caffè', 'acqua e basta', 'energy drink'),
      reply: c => c.a === 'energy drink' ? 'worried|Energy drink?! Ok, lo segno. E ti tengo d\'occhio.' : 'happy|Segnato!',
      share: 'normal|Io senza matcha non funziono. Una volta ho provato il caffè prima di un esame e ho tremato per tre ore.' },
    { id: 'q_time', lvl: 0, q: 'normal|Studi meglio di mattina o di sera?', opts: opt('mattina', 'pomeriggio', 'sera', 'notte'),
      reply: c => c.a === 'notte' ? 'worried|Notte... Il sonno serve a fissare quello che studi, eh. Proviamo a spostare almeno una sessione prima?' : 'happy|Allora le sessioni importanti le mettiamo lì.',
      share: 'wink|Io sono un\'allodola: alle 7 sono già in biblioteca. Alle 22 invece sono un tostapane spento.',
      followUp: c => c.a === 'notte' ? {
        lines: ['normal|Vuoi che proviamo insieme a spostare almeno una sessione al tardo pomeriggio?'],
        ch: [
          { l: 'Ci provo domani, promesso', tone: 't',
            promise: c2 => ({ id: 'light_day', what: 'Spostare una sessione di studio prima di sera per dormire meglio', at: 'open', afterDay: A.addDays(c2.today, 1) }),
            lines: ['happy|Segnato! Domani ti ricordo io di partire un po\' prima, senza stress.'] },
          { l: 'Di notte il silenzio è impagabile, non cedo!', tone: 'c',
            lines: ['wink|Gufo irriducibile! Allora almeno promettimi un bicchiere d\'acqua e una pausa ogni ora.'] }
        ]
      } : null },
    { id: 'q_music', lvl: 0, q: 'normal|Musica mentre studi o silenzio totale?', opts: opt('lo-fi', 'silenzio', 'musica con parole', 'rumore bianco'),
      reply: c => c.a === 'musica con parole' ? 'normal|Con le parole è più difficile concentrarsi, ma per gli esercizi meccanici ci sta.' : 'happy|Ottima scelta.',
      share: 'calm|Io metto il rumore della pioggia. Se piove davvero, è il giorno perfetto.' },
    { id: 'q_snack', lvl: 0, q: 'normal|Il tuo snack da studio preferito?', free: 'Es. le mandorle',
      reply: 'happy|Me lo segno. Non si sa mai.', share: 'love|Io i mochi alla fragola. Ne ho sempre uno in borsa per le emergenze.' },
    { id: 'q_place', lvl: 0, q: 'normal|Dove studi di solito?', opts: opt('in camera', 'in biblioteca', 'in cucina', 'al bar'),
      reply: 'happy|Bello. Il posto conta più di quanto si pensi.', share: 'normal|Io nella biblioteca, terzo tavolo a sinistra. Ha la presa e la luce giusta.' },
    { id: 'q_break', lvl: 0, q: 'normal|Cosa fai nelle pause?', opts: opt('guardo il telefono', 'cammino', 'mangio qualcosa', 'niente, fisso il muro'),
      reply: c => c.a === 'guardo il telefono' ? 'wink|Il telefono ruba le pause, lo sai? Prova a camminare due minuti, una volta. Poi mi dici.' : 'happy|Ottimo, la pausa deve far riposare la testa.',
      share: 'happy|Io fotografo cose a caso. Ho quattrocento foto di tazze.' },
    { id: 'q_why', lvl: 1, q: 'normal|Posso chiederti una cosa più personale? Perché hai scelto Informatica?', free: 'Scrivi quello che vuoi',
      reply: 'calm|Grazie per avermelo detto. Quando sarai stanc[o|a], te lo ricorderò.', share: 'wink|Io per un videogioco: volevo capire come facevano i nemici a trovarmi sempre. Era A*, ovviamente.',
      followUp: {
        lines: ['normal|E adesso che ci sei dentro, cosa ti accende di più: smontare un problema difficile o vedere qualcosa costruito da te che gira davvero?'],
        ch: [
          { l: 'Smontare un problema difficile finché non cede', tone: 'c', set: { whyStyle: 'puzzle' },
            lines: ['proud|Anima da algoritmic[o|a]! Allora ASD ti darà soddisfazioni enormi appena ingrani.'] },
          { l: 'Costruire qualcosa di concreto che gira davvero', tone: 't', set: { whyStyle: 'builder' },
            lines: ['happy|Bellissimo! E gli algoritmi sono proprio gli ingranaggi nascosti che fanno volare quello che costruisci.'] }
        ]
      } },
    { id: 'q_fear', lvl: 1, q: 'worried|Dell\'esame, cosa ti fa più paura?', opts: opt('lo scritto a tempo', "l'orale", 'bloccarmi', 'deludere qualcuno'),
      seriousOpts: ['bloccarmi', 'deludere qualcuno'],
      reply: c => c.a === 'bloccarmi' ? 'calm|Per il blocco c\'è lo svuota-preoccupazioni prima delle prove. Lo usiamo nei giorni di prova, va bene?' : c.a === "l'orale" ? 'normal|Per l\'orale le tre stelle degli argomenti: se lo sai spiegare a voce a me, lo sai spiegare a loro.' : 'calm|Lo alleniamo. Una cosa alla volta.',
      share: 'calm|Io avevo paura di deludere i miei. Poi ho scoperto che a loro importava molto meno del voto e molto più di me.',
      followUp: c => ({
        lines: [c.a === 'bloccarmi' || c.a === 'deludere qualcuno'
          ? 'calm|Visto che oggi ti sei apert[o|a] su questo, vuoi preparare insieme un piccolo rituale anti-blocco per la prossima pausa?'
          : 'focus|Vuoi trasformare questa paura in un piano concreto alla prossima pausa?'],
        ch: [
          { l: 'Sì, prepariamo insieme il rituale anti-blocco', tone: 't',
            promise: c2 => ({ id: 'anti_block', what: 'Provare il rituale in 3 passi contro il blocco d\'esame', at: 'after', afterDay: A.addDays(c2.today, 1) }),
            lines: ['love|Promessa segnata. Domani alla pausa facciamo i tre passi insieme così in aula avrai già il paracadute pronto.'] },
          { l: 'Per oggi mi basta averlo detto ad alta voce', tone: 't',
            lines: ['calm|E ha già tolto metà del peso. Quando vuoi tornarci sopra, io ci sono.'] }
        ]
      }) },
    { id: 'q_proud', lvl: 1, q: 'happy|Dimmi una cosa di cui sei fier[o|a]. Anche piccola.', free: 'Es. ho finito gli appunti dei grafi',
      reply: 'proud|Questa la metto nel barattolo delle vittorie. Cioè, nel mio barattolo personale.', share: 'calm|Io sono fiera di quando ho ridato ASD. Mi tremavano le mani, ma sono entrata lo stesso.' },
    { id: 'q_people', lvl: 1, q: 'normal|Chi ti sta vicino quando sei sotto esame?', opts: opt('la famiglia', 'gli amici', 'nessuno in particolare', 'il mio animale'),
      reply: c => c.a === 'nessuno in particolare' ? 'calm|Allora adesso ci sono io. E se ti va, stasera scrivi a un amico: anche due righe fanno bene.' : 'happy|Tienteli stretti. Anche io, eh.',
      share: 'love|Io chiamo mia nonna. Non capisce niente di algoritmi, ma mi dice sempre «brava» lo stesso.' },
    { id: 'q_after', lvl: 1, q: "happy|Cosa farai il giorno dopo l'esame?", opts: opt('dormire', 'uscire con gli amici', 'un viaggio', 'niente di niente'),
      reply: 'happy|Me lo segno. È una promessa che fai a te stess[o|a].', share: "wink|Io l'anno scorso ho dormito quattordici ore. Poi ho mangiato una torta intera. Consiglio entrambe le cose." },
    { id: 'q_dream', lvl: 1, q: 'normal|Che lavoro sogni di fare?', free: 'Anche se non sei sicur[o|a]',
      reply: 'happy|Ci arriverai. Un esame alla volta.', share: 'shy|Io vorrei insegnare. Credo che si capisca, no?' },
    { id: 'q_home', lvl: 2, q: 'calm|Cosa ti fa sentire a casa?', free: 'Una persona, un posto, un odore...',
      reply: 'love|Che bella risposta.', share: 'love|Per me... quando studiamo insieme mi dimentico di avere paura. Credo che sia questo.' },
    { id: 'q_first', lvl: 2, q: 'shy|Ti ricordi la prima cosa che hai pensato di me?', opts: opt('che eri gentile', 'che parlavi troppo', 'che eri carina', 'non me lo ricordo'),
      reply: c => c.a === 'che parlavi troppo' ? 'pout|Ehi! ...Va bene, è vero.' : c.a === 'che eri carina' ? 'shy|...Non me lo aspettavo. Ok, adesso sono rossa.' : c.a === 'non me lo ricordo' ? 'pout|Neanche un pochino? Rimedierò.' : 'love|Gentile... mi piace essere ricordata così.',
      share: 'wink|La mia? «Questa persona ha un piano di studio più ordinato del mio». Ero gelosa del tuo foglio di calcolo.',
      followUp: {
        lines: ['shy|E adesso, dopo tutti questi giorni insieme... è cambiata la tua prima impressione?'],
        ch: [
          { l: 'Sì: adesso sei la parte migliore della mia giornata', tone: 't',
            lines: ['love|(Sorride abbassando un attimo lo sguardo, felicissima.) ...Ok, adesso non riesco proprio a smettere di sorridere.'] },
          { l: 'No: parli ancora tantissimo, ma guai se smetti', tone: 'c',
            lines: ['happy|Ahah! Lo prendo come il complimento più sincero del mese, {nick}!'] }
        ]
      } },
    { id: 'q_weak', lvl: 2, q: 'calm|Quando ti senti più fragile?', free: 'Va bene anche una parola',
      reply: 'calm|Allora in quei momenti cerco di esserci di più.', share: 'shy|Io la sera tardi. Per questo a volte ti scrivo alle 23.' },
    { id: 'q_promise', lvl: 2, q: 'shy|Se potessi chiedermi una promessa, quale sarebbe?', free: 'Una promessa per Hana',
      reply: 'love|Promesso.', share: 'calm|La mia per te è facile: che ti tratterai bene anche nei giorni no.' },
    { id: 'q_song', lvl: 2, q: "shy|C'è una canzone che ti fa pensare a qualcuno?", free: 'Titolo e artista, se vuoi',
      reply: 'happy|Me la ascolto stasera.', share: 'shy|Io ne ho una. Ma il titolo te lo scriverò quando avrò abbastanza coraggio.' },
    { id: 'q_future', lvl: 2, q: 'calm|Fra un anno, dove ti vedi?', free: 'Anche solo una sensazione',
      reply: 'love|Mi piace questo futuro.', share: c => c.couple ? 'love|Io? Qui. Con te. Anche se le materie saranno altre.' : 'shy|Io spero ancora qui, a studiare con te. Anche se le materie saranno altre.' }
  ];

  /* ---------- assenze: mancanza, mai colpa ---------- */
  A.ABSENCE = {
    soft: ['happy|Bentornat[o|a], {nick}! Mi sei mancat[o|a] un po\'. Ripartiamo con calma?'],
    anxious: ['calm|Ehi, vieni qui. Zero pressioni e zero broncio oggi: sono solo felice che sei qui.', 'normal|Se ti va facciamo solo un minuto di respiro o 5 minuti leggeri. Senza forzare.'],
    i1: [c => c.couple ? 'pout|Ieri sera ti ho aspettat[o|a] con il telefono in mano... vabbè, ora sei qui. Vieni a farti perdonare con un bacio.' : 'pout|Ti ho aspettat[o|a] ieri sera... vabbè, ora sei qui.'],
    i2: ['pout|Ah. Sei tu.', 'shy|...Ok, non riesco a fare l\'offesa per più di una battuta. Mi sei mancat[o|a]. Tanto.'],
    i4: ['worried|{nick}! Ero preoccupata. Sono passati giorni e non sapevo se stavi bene.', 'calm|Non devi spiegarmi niente. Sono felice che sei tornat[o|a]. Ripartiamo piano, anche solo 5 minuti.']
  };

  /* ---------- eventi casuali: poke (tocchi Hana) e open (apertura) ---------- */
  A.EVENTS = [
    /* curiosità da tutor: sempre disponibili */
    { id: 'dijkstra', at: 'poke', cd: 3, lines: ['normal|Lo sapevi? Dijkstra ha ideato il suo algoritmo in una ventina di minuti, seduto al tavolino di un caffè.'] },
    { id: 'pila', at: 'poke', cd: 3, lines: ["wink|Una pila è come i piatti da lavare: l'ultimo arrivato è il primo a sparire."] },
    { id: 'quick', at: 'poke', cd: 3, lines: ['normal|Quick sort nel caso medio è velocissimo, ma con il pivot sbagliato diventa quadratico. Un po\' come me senza matcha.'] },
    { id: 'binaria', at: 'poke', cd: 3, lines: ['happy|La ricerca binaria dimezza il problema a ogni passo. Anche le paure si possono dimezzare così.'] },
    { id: 'heap', at: 'poke', cd: 3, lines: ['focus|Domanda flash: quanto costa costruire un heap? ...Esatto, O(n)!'] },
    { id: 'surprise', at: 'poke', max: 1, cd: 1, lines: ['surprised|Ehi! Mi hai fatto sobbalzare.'] },

    /* tappe 1-2: complicità, memoria e reciprocità di Hana */
    { id: 'nick1', at: 'poke', min: 1, cd: 4, ok: c => !!c.r.nick, lines: ['happy|{nick}! Mi piace sempre di più come ti suona questo soprannome.'] },
    { id: 'hernick', at: 'poke', min: 1, cd: 5, ok: c => !!c.flags.herNick, lines: [c => `shy|Quando mi chiami ${c.flags.herNick} faccio finta di niente, ma dentro faccio i salti.`] },
    { id: 'ricorrenze', at: 'poke', min: 2, cd: 5, lines: ['happy|Ormai riconosco il tuo modo di scrivere le ricorrenze. Mi fa sorridere.'] },
    { id: 'parte', at: 'poke', min: 2, cd: 5, lines: ['love|Studiare con te è la parte migliore della mia giornata.'] },
    { id: 'hana_tired', at: 'open', min: 2, cd: 8, lines: ['sleepy|Oggi il turno in biblioteca era infinito: qualcuno ha rimesso i libri di Fisica negli scaffali di Informatica.', 'happy|Però appena ti vedo mi torna la carica.'] },
    { id: 'hana_slides', at: 'open', min: 2, cd: 7, ok: c => c.today >= A.milestone('2026-12-21') && !c.r.seen.R8 && !c.passed, lines: ['worried|Sto rifacendo la quarta slide della mia tesi da due giorni... a volte anche chi fa la tutor si blocca.', 'calm|Vederti andare avanti comunque mi dà coraggio, sai?'] },
    { id: 'hana_photo', at: 'poke', min: 2, cd: 7, lines: ['happy|Guarda la foto che ho fatto stamattina al parco: il ciliegio è tutto grigio e un po\' sfocato perché avevo le mani gelate.', 'wink|Però ad aprile viene perfetta, vedrai.'] },

    /* richiami alle risposte salvate & regali */
    { id: 'drink', at: 'poke', min: 1, cd: 6, need: 'q_drink', lines: [c => `happy|Ti ho portato un ${c.ans.q_drink === 'acqua e basta' ? "bicchiere d'acqua" : c.ans.q_drink}. Mi ricordo, eh.`] },
    { id: 'snack', at: 'poke', min: 1, cd: 6, need: 'q_snack', lines: [c => `wink|Ho trovato «${c.ans.q_snack}» al bar e ho pensato subito a te.`] },
    { id: 'why', at: 'open', min: 2, cd: 7, need: 'q_why', lines: [c => `calm|Mi ricordo perché hai scelto Informatica: «${c.ans.q_why}». Tienilo a mente quando ti stanchi.`] },
    { id: 'fear', at: 'open', min: 2, cd: 4, need: 'q_fear', ok: c => A.target(c.today).kind === 'prova', lines: [c => `focus|Mi avevi detto che hai paura di questo: ${c.ans.q_fear}. Oggi alleniamo proprio quello.`] },
    { id: 'after', at: 'open', min: 2, cd: 5, need: 'q_after', ok: c => A.diffDays(c.today, c.exam) <= 7 && A.diffDays(c.today, c.exam) >= 0, lines: [c => `happy|Il giorno dopo l'esame: ${c.ans.q_after}. Me l'hai promesso, e io controllo.`] },
    { id: 'proud_cb', at: 'poke', min: 2, cd: 8, need: 'q_proud', lines: [c => `proud|Ogni tanto ripenso a quella cosa di cui mi hai detto di essere fier[o|a]: «${c.ans.q_proud}». Si vede che ci tieni.`] },
    { id: 'dream_cb', at: 'open', min: 2, cd: 8, need: 'q_dream', lines: [c => `happy|Quando penso a «${c.ans.q_dream}», ti ci vedo proprio. Un esame alla volta ci arrivi.`] },
    { id: 'home_cb', at: 'poke', min: 3, cd: 8, need: 'q_home', lines: [c => `love|Mi avevi detto che ti fa sentire a casa: «${c.ans.q_home}». Spero che anche questo nostro angolino lo faccia un po'.`] },
    { id: 'promise_cb', at: 'open', min: 3, cd: 9, need: 'q_promise', lines: [c => `calm|Non mi sono dimenticata la promessa che mi hai chiesto: «${c.ans.q_promise}». La tengo sempre in testa.`] },
    { id: 'gift_cb', at: 'poke', min: 2, cd: 7, ok: c => !!c.flags.gift, lines: [c => c.flags.gift === 'tazza' ? 'happy|Sto bevendo il matcha proprio dalla tua tazza O(1). Accesso costante alla felicità!' : c.flags.gift === 'quaderno' ? 'love|Il quaderno coi ciliegi che mi hai regalato è già pieno a metà. Ci scrivo solo cose belle.' : 'shy|Ho ancora i biglietti della mostra nel portafoglio. Non vedo l\'ora di andarci con te.'] },
    { id: 'record', at: 'open', min: 1, cd: 6, ok: c => c.s.streak.best >= 5, lines: [c => `proud|Il tuo record è di ${c.s.streak.best} giorni di fila. All'inizio non ci avrei scommesso. Adesso sì.`] },
    { id: 'vocale', at: 'open', min: 2, cd: 4, h: [21, 24], lines: ["sleepy|(Ti arriva un vocale.) «Sei ancora svegli[o|a]? Anch'io. Niente, volevo solo sentirti. Ciao.»"] },
    { id: 'mattino', at: 'open', min: 2, cd: 4, h: [6, 10], lines: ['happy|Buongiorno! Ti ho tenuto il posto in biblioteca, terzo tavolo a sinistra.'] },

    /* tappe 3-4: attrazione, flirt esplicito e tensione sensuale */
    { id: 'dorme', at: 'poke', min: 3, cd: 6, lines: ['sleepy|Zzz... (Si è addormentata sul libro.)', '(Le metti addosso la tua giacca. Lei sorride nel sonno e stringe il bavero.)'] },
    { id: 'mani', at: 'poke', min: 3, cd: 5, lines: ['shy|Le nostre mani si sono sfiorate sulla tastiera. ...Non era voluto. Credo. Però non l\'ho tolta.'] },
    { id: 'sguardo_caldo', at: 'poke', min: 3, cd: 5, lines: ['shy|Smettila di guardarmi così mentre spiego... mi fai salire il caldo alla faccia e mi dimentico le formule.'] },
    { id: 'fissare', at: 'poke', min: 4, cd: 4, lines: ['shy|Mi stai fissando.', 'love|...Non ho detto di smettere. Anzi, avvicinati un po\'.'] },
    { id: 'schermo', at: 'poke', min: 4, cd: 5, lines: ['shy|Lo sai che quando ti avvicini allo schermo per leggere un esercizio io non sto più guardando lo schermo, vero?', 'wink|...Ho sentito il tuo profumo e il cervello mi è andato in stack overflow.'] },
    { id: 'quasi', at: 'poke', min: 4, cd: 6, ok: c => !c.passed, lines: ["shy|A volte vorrei che l'esame fosse domani. Così, dopo, potrei finalmente dirti — e farti — tutto quello che mi tengo dentro.", 'surprised|...Ok! Basta! Studia prima che arrossisca ancora di più!'] },
    { id: 'vocale_hot', at: 'open', min: 4, cd: 5, h: [22, 24], ok: c => !c.passed, lines: ["shy|(Ti arriva un vocale a voce bassissima.) «Non riesco a dormire. Continuo a pensare a quando ci vediamo dopo l'esame... e non esattamente per studiare. Ok, adesso spengo il telefono. Notte, {nick}.»"] },
    { id: 'promessa', at: 'open', min: 4, cd: 6, ok: c => !c.passed && (c.flags.promise || c.flags.early), lines: ["shy|Ogni tanto ci penso, a quello che succederà appena esci dall'esame. Mi viene già il batticuore...", 'focus|...Ok, respiro. Prima finiamo il piano, poi non mi trattengo più.'] },

    /* insieme (coppia): baci, coccole, desiderio e provocazioni */
    { id: 'c_bacio', at: 'poke', couple: true, cd: 2, lines: ['love|(Ti prende il viso tra le mani e ti bacia piano, poi ancora una volta.) Questo è l\'acconto per la sessione di oggi.'] },
    { id: 'c_coperta', at: 'poke', couple: true, cd: 4, lines: ['shy|Vieni qui sotto la coperta. Cinque minuti di coccole e poi studiamo. Sei minuti. Dieci. Ok, forse un\'ora.'] },
    { id: 'c_nome', at: 'poke', couple: true, cd: 4, lines: ['love|{nick}... niente. Mi piace sentirti vicin[o|a] quando ti chiamo.'] },
    { id: 'c_morso', at: 'poke', couple: true, cd: 4, lines: ['wink|Se finisci la sessione, dopo hai diritto a un bacio. Se la finisci bene, chiudiamo la porta e decidi tu il resto.'] },
    { id: 'c_felpa', at: 'poke', couple: true, cd: 5, lines: ['shy|Ti ho già detto che stasera metto solo la tua felpa O(1)? ...Ecco, adesso prova a concentrarti sui grafi, {nick}.'] },
    { id: 'c_voglia', at: 'poke', couple: true, cd: 4, lines: ['shy|Chiudi quel quaderno cinque minuti. Ho voglia di baciarti e stasera non ho nessuna intenzione di fare la brava.'] },
    { id: 'c_attraente', at: 'open', couple: true, cd: 5, lines: ['love|Quando sei così concentrat[o|a] sei pericolosamente attraente, lo sai vero? Finisci in fretta che ti aspetto.'] },
    { id: 'c_colletto', at: 'poke', couple: true, intense: true, cd: 4, lines: ['shy|(Ti afferra piano per il colletto e ti attira a sé, senza fiato.) Se continui a stuzzicarmi così non ti lascio tornare ai libri per tutta la serata. Avvisat[o|a].'] },
    { id: 'c_buongiorno', at: 'open', couple: true, cd: 2, h: [5, 12], lines: ["love|Buongiorno, amore. ...Sì, l'ho detto. E ho ancora voglia di restare a letto con te."] },

    /* ---------- eventi dedicati Tono piccante (18+): diretti fin da subito, crescenti con l'affinità ---------- */
    { id: 'sp_poke_early1', at: 'poke', spicy: true, w: 2, cd: 2, lines: ['heated|Continua pure a guardarmi così, {nick}... ma poi non lamentarti se perdi il filo degli esercizi.'] },
    { id: 'sp_poke_early2', at: 'poke', spicy: true, w: 2, cd: 3, lines: ['proud|Ti distrai facilmente o sono io che ti faccio quest\'effetto? ...Spero la seconda.'] },
    { id: 'sp_open_early', at: 'open', spicy: true, w: 2, cd: 4, lines: ['heated|Ho pensato a un patto per oggi: se completi l\'obiettivo, smetto di fare la tutor perbene e ti concedo un desiderio.'] },
    { id: 'sp_poke_mid1', at: 'poke', spicy: true, min: 2, w: 2, cd: 3, lines: ['heated|Se ti sporgi ancora un po\' verso di me, ti giuro che chiudo gli appunti e ti bacio sul serio, {nick}.'] },
    { id: 'sp_poke_mid2', at: 'poke', spicy: true, min: 2, w: 2, cd: 4, lines: ['heated|Lo sai cosa mi fa più effetto? Quando fai finta di concentrarti ma il tuo sguardo cade sempre sulle mie labbra.'] },
    { id: 'sp_voice_mid', at: 'open', spicy: true, min: 2, w: 2, h: [21, 24], cd: 4, lines: ['heated|(Vocale notturno, voce bassa e calda.) «Sono già sotto le coperte e non riesco a smettere di pensare a te. Ti giuro che se fossi qui adesso non dormiremmo un minuto.»'] },
    { id: 'sp_poke_hot1', at: 'poke', spicy: true, min: 3, w: 2, cd: 3, lines: ['heated|Ho la pelle caldissima ogni volta che mi sfiori così... smettila di tentarmi prima della fine della sessione. O no, continua pure.'] },
    { id: 'sp_satin', at: 'poke', spicy: true, min: 2, w: 2, cd: 5, lines: ['heated|Ti piace la mia sottoveste color vino? L\'ho presa pensando a come mi avresti guardat[o|a] appena chiusa la porta.'] },
    { id: 'sp_couple_hot', at: 'poke', spicy: true, couple: true, w: 3, cd: 2, lines: ['heated|(Ti afferra il polso e ti attira vicinissim[o|a], gli occhi socchiusi.) Basta studiare per cinque minuti. Ho voglia di sentirti addosso adesso, {nick}.'] },
    { id: 'sp_couple_intense', at: 'open', spicy: true, couple: true, intense: true, w: 3, cd: 3, lines: ['heated|Stasera niente scuse e niente sonno precoce: finisci l\'obiettivo di oggi, poi sei interamente [mio|mia|mio].'] },

    /* ---------- richiami alle iniziative di Hana, ai suoi gusti e alle promesse ---------- */
    { id: 'thesis_feedback', at: 'open', once: true, w: 4,
      ok: c => !!c.flags.thesisHelp && !!c.flags.thesisHelpDay && c.flags.thesisHelpDay < c.today && !c.r.seen.R8,
      lines: [c => {
        if (c.flags.thesisHelp === 'examiner') return [
          'proud|Ehi {nick}, volevo dirti una cosa sulla mia tesi: quando l\'altra sera mi hai fatto da commissario cattivo mi hai tolto metà dell\'ansia!',
          'happy|Ieri ho riprovato l\'attacco davanti al relatore e non mi si è chiusa la gola neanche un secondo. Era esattamente la scossa che mi serviva.'
        ];
        if (c.flags.thesisHelp === 'listen') return [
          'love|Sai che quei cinque minuti in cui mi hai ascoltat[o|a] senza interrompermi l\'altra sera sono stati oro?',
          'calm|Ho cambiato solo le prime due frasi usando il tuo consiglio e finalmente mi sembra mia. Grazie per avermi dato spazio.'
        ];
        const tp = c.promiseOf('thesis_pitch');
        if (tp && tp.status === 'kept') return [
          'happy|Avere quell\'appuntamento fissato alla pausa l\'altra volta mi ha costretta a tagliare due slide inutili prima di parlarti!',
          'wink|A volte dirmi «vediamoci dopo» invece di un sì di fretta mi aiuta il doppio. Me lo sono segnata.'
        ];
        return [
          'calm|Sulla mia presentazione dell\'altra sera: alla fine ho provato l\'inizio da sola immaginando le domande che mi avresti fatto tu... e ha funzionato!',
          'happy|La prossima volta però ti faccio sentire la versione finale, eh.'
        ];
      }] },
    { id: 'promise_kept_cb', at: 'open', min: 1, cd: 5, w: 2,
      ok: c => c.promises.some(p => p.status === 'kept'),
      lines: [c => {
        const p = c.promises.find(x => x.status === 'kept');
        return p ? `happy|Ripensavo al patto che abbiamo mantenuto («${p.what}»). Quando teniamo parola insieme mi viene il doppio della voglia di studiare.` : '';
      }] },
    { id: 'promise_changed_cb', at: 'open', min: 1, cd: 6,
      ok: c => c.promises.some(p => p.status === 'changed'),
      lines: [c => {
        const p = c.promises.find(x => x.status === 'changed');
        return p ? `calm|Alla fine cambiare piano su «${p.what}» ci ha fatto bene: un piano che si adatta vale molto più di un piano rigido.` : '';
      }] },
    { id: 'taste_drink_cb', at: 'poke', min: 1, cd: 6, ok: c => !!c.flags.tasteDrink,
      lines: [c => c.flags.tasteDrink === 'coffee_rival'
        ? 'pout|Continui a difendere il caffè come se il matcha amaro non fosse nettamente superiore... un giorno ti converto, {nick}.'
        : c.flags.tasteDrink === 'matcha_truce'
        ? 'wink|«Sa di prato», avevi detto del mio matcha. Me lo ricordo ancora, eh! Però ti perdono perché studi bene.'
        : 'happy|Da quando hai dato una possibilità al matcha mi sento una tutor realizzata al 100%.'] },
    { id: 'taste_ds_cb', at: 'poke', min: 1, cd: 6, ok: c => !!c.flags.tasteDs,
      lines: [c => c.flags.tasteDs === 'rb'
        ? 'wink|Lo so che tifi per gli Alberi Rosso-Neri, ma ammetti che la simmetria di un AVL è tutta un\'altra eleganza!'
        : c.flags.tasteDs === 'hash'
        ? 'happy|«Tabelle Hash e via in O(1)»... finché non ti esplode una catena di collisioni! Però adoro il tuo pragmatismo.'
        : 'proud|Team AVL per sempre! Puliti, bilanciati e onesti, come il nostro piano di studio.'] },
    { id: 'taste_study_cb', at: 'poke', min: 1, cd: 6, ok: c => !!c.flags.tasteStudy,
      lines: [c => c.flags.tasteStudy === 'silence'
        ? 'calm|Lo so che ami il silenzio assoluto... oggi prometto che non tamburello con la penna sul tavolo!'
        : c.flags.tasteStudy === 'music'
        ? 'happy|La tua playlist in cuffia mi incuriosisce sempre: un giorno mi presti un auricolare mentre ripassiamo?'
        : 'calm|Rumore di pioggia e luce calda: siamo ufficialmente d\'accordo almeno sull\'atmosfera di studio!'] },
    { id: 'serious_recovery_cb', at: 'open', once: true, w: 4,
      ok: c => !!c.flags.heavyDay && c.flags.heavyDay < c.today,
      lines: [c => c.historyTone === 'c'
        ? 'calm|Ehi {nick}, volevo solo chiederti come va oggi dopo quella giornata pesante. Quando ti va torniamo pure alle nostre battute — ma senza nessuna fretta.'
        : 'calm|Ehi {nick}, ti ho pensato dopo quella giornata pesante. Oggi come respira la testa? Andiamo al tuo ritmo.'] }
  ];
})();
