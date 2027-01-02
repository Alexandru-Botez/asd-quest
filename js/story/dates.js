/* ASD Quest — appuntamenti interattivi con Hana: amici, ripasso, coppia e 18+ (AQ.DATES). */
window.AQ = window.AQ || {};
(function () {
  const A = AQ;

  /* ---------- appuntamenti interattivi: amici, ripasso, coppia ---------- */
  A.DATES = [
    { id: 'bar1', kind: 'amici', t: 'Matcha al bar', bg: 'bar', outfit: 'date', beats: [{ lines: [
      'happy|Due matcha, per favore! Uno per me e uno per la persona più costante che conosco.',
      c => c.flags.tasteDrink === 'coffee_rival'
        ? 'wink|Ok ok, scherzo: per te ho ordinato il tuo amato caffè, anche se continuo a pensare che il matcha amaro vinca a mani basse.'
        : c.flags.tasteDrink === 'matcha_convert'
        ? 'happy|E stavolta lo bevi davvero anche tu il matcha, come avevi promesso! Sono quasi commossa.'
        : c.ans.q_drink === 'caffè' || c.ans.q_drink === 'energy drink'
        ? `normal|Anzi, per te un ${c.ans.q_drink === 'caffè' ? 'caffè' : 'succo: niente energy drink con me'}. Me l'avevi detto tu.`
        : "calm|Hai fatto tutto l'obiettivo di oggi. Te lo sei meritat[o|a].",
      c => {
        const kept = c.promises.find(p => p.status === 'kept');
        if (kept) return `love|E sai cosa mi è piaciuto di più in questi giorni? Che abbiamo davvero mantenuto il nostro patto («${kept.what}»).`;
        return c.tone === 'c' ? 'wink|Non è un appuntamento, eh. È... rifornimento strategico.' : 'shy|Non è un appuntamento. È che... mi piace proprio stare qui con te.';
      }
    ], ch: [
      { l: 'Sì sì, «rifornimento strategico»', tone: 'c', lines: [
        'pout|Ehi, non ridere! Ho detto che è strategico!',
        'wink|Allora dimmi: cosa aggiungiamo all\'ordine per renderlo un rifornimento degno di questo nome?'
      ], ch: [
        { l: 'Un dolce da dividere a metà', tone: 't', lines: ['shy|(Arrossisce subito e spinge il piattino al centro.) ...Ok, forse un po\' sembra un appuntamento davvero.'] },
        { l: 'Un altro giro: il conto lo pago io', tone: 'c', lines: ['happy|Affare fatto! E in cambio la schiuma sul naso te la pulisco io.'] }
      ] },
      { l: 'Anche a me piace stare qui con te', tone: 't', lines: [
        'shy|(Abbassa lo sguardo nella tazza, sorridendo fino alle orecchie.) ...Non dire certe cose mentre sto bevendo, che mi va di traverso!',
        'calm|Senti... quando finisce questo esame, ci torniamo qui senza nemmeno un foglio nello zaino?'
      ], ch: [
        { l: 'Promesso: senza zaino e senza timer', tone: 't',
          promise: c => ({ id: 'matcha_celebrate', what: 'Tornare al bar per un matcha senza libri né timer', at: 'open', afterDay: A.addDays(c.today, 2) }),
          lines: ['love|Segnato. È ufficialmente la mia ricompensa preferita.'] },
        { l: 'Solo se prometti di non citare la notazione O-grande', tone: 'c',
          lines: ['wink|Impossibile, durerei O(1) minuti... però ci provo per te, {nick}.'] }
      ] }
    ] }] },

    { id: 'bar2', kind: 'amici', t: 'Tavolino nell\'angolo', bg: 'bar', outfit: 'date', beats: [{ lines: [
      'calm|Fuori piove e il tavolino nell\'angolo era libero. Sembra fatto apposta per noi.',
      c => c.stage >= 3
        ? 'shy|(Sotto il tavolo le vostre ginocchia si toccano. Hana sussulta appena, ma non sposta la gamba.) ...Fa caldo qui dentro, vero?'
        : 'happy|Un quarto d\'ora senza parlare di complessità o ricorrenze. Riusciamo a resistere?'
    ], ch: [
      { l: 'Non sposto il ginocchio nemmeno io', tone: 'c', if: c => c.stage >= 3, lines: [
        'shy|(Ti guarda dritt[o|a] negli occhi, le guance accese.) ...Stai giocando col fuoco, {nick}. Mi piace.',
        'calm|Senti... quando smette di piovere torniamo subito ai libri o allunghiamo un po\' la strada?'
      ], ch: [
        { l: 'Allunghiamo la strada, anche se piove ancora', tone: 't', lines: ['love|Abbiamo un ombrello solo... e sinceramente non mi dispiace per niente.'] },
        { l: 'Dipende: quanto tempo hai voglia di perdere con me?', tone: 'c', lines: ['wink|Con te non è mai tempo perso. Finiamo la tazza e poi vediamo dove ci porta la sera.'] }
      ] },
      { l: 'Raccontami una cosa che non c\'entra con ASD', tone: 't', lines: [
        'happy|Allora: da piccola volevo fare la fotografa di viaggi. Poi ho scoperto che adoro anche capire come funzionano le cose dentro.',
        'normal|E tu? Se avessi una macchina fotografica adesso, cosa ti verrebbe voglia di fotografare?'
      ], ch: [
        { l: 'Le luci della città riflesse sulla pioggia', tone: 't', lines: ['love|Abbiamo esattamente lo stesso occhio. Un pomeriggio ti presto la mia reflex!'] },
        { l: 'Te mentre fingi di non fissare il mio quaderno', tone: 'c', lines: ['shy|Ehi! Io non fisso nessuno... cioè, non così tanto! ...Sei terribile.'] }
      ] },
      { l: 'Scommetto che la prima a citare un algoritmo sei tu', tone: 'c', lines: [
        'wink|Impossibile! Io ho una disciplina di ferro — cioè, O(1) di disciplina... ah, ho perso subito!',
        'happy|Ok, penalità onesta: scegli tu cosa devo fare adesso per farmi perdonare.'
      ], ch: [
        { l: 'Scegli tu il prossimo posto dove usciremo', tone: 't', lines: ['love|Accettato! Conosco una libreria-caffè con le poltrone in fondo che ti farà impazzire.'] },
        { l: 'Un altro round: se perdi di nuovo offri un dolce', tone: 'c', lines: ['proud|Sfida accettata! Stavolta cucio la bocca con lo scotch... senza citare nessuna struttura dati!'] }
      ] }
    ] }] },

    { id: 'chiusura', kind: 'amici', t: 'Biblioteca dopo la chiusura', bg: 'biblio', outfit: 'cardigan', beats: [{ lines: [
      'normal|Ho le chiavi della biblioteca... tecnicamente non potrei restare dopo le otto. Vieni, ti faccio vedere la sezione dei libri vecchi.',
      "shy|C'è un'edizione del Cormen del 1990. Toccala piano.",
      c => c.stage >= 3
        ? 'shy|(Le vostre mani si sfiorano sulla stessa pagina. Lei si china vicino alla tua spalla; senti il suo respiro caldo vicino all\'orecchio.)'
        : 'happy|Due nerd in una biblioteca vuota sotto una sola lampada. È il mio posto felice.'
    ], ch: [
      { l: 'Le prendi piano la mano sulla pagina', tone: 't', lines: [
        c => c.stage >= 3 ? 'love|(Resta immobile un secondo, poi intreccia le dita alle tue.) ...Ok. Non stavo più leggendo da un pezzo.' : 'shy|Oh! Hai le mani fredde... tieni, le scaldiamo un secondo.',
        'calm|Si sta così bene qui nel silenzio... ti capita mai di desiderare che il tempo rallenti un po\'?'
      ], ch: [
        { l: 'Sì, soprattutto in momenti come questo', tone: 't', lines: ['love|(Ti appoggia piano la testa sulla spalla per un istante.) ...Anche a me, {nick}.'] },
        { l: 'Solo se non c\'è la bibliotecaria dietro lo scaffale', tone: 'c', lines: ['happy|(Ride soffocando il suono dietro una mano.) Shh! Che se ci sente ci mette a riordinare Fisica!'] }
      ] },
      { l: '«Quindi siamo ufficialmente complici di effrazione»', tone: 'c', lines: [
        'wink|Shh! Se ci scopre la bibliotecaria capo diamo la colpa a Dijkstra.',
        'normal|Guarda qui sul margine: qualcuno nel 1994 ha scritto «non capirò mai questo teorema». Ci lasciamo un bigliettino anche noi?'
      ], ch: [
        { l: 'Scriviamo: «Noi invece ci siamo riusciti insieme»', tone: 't', lines: ['love|Che bella idea... tra trent\'anni qualcuno lo troverà e sorriderà.'] },
        { l: 'Disegniamo un albero AVL con la faccina felice', tone: 'c', lines: ['happy|Firmato «Due complici in O(log n)»! Fatto!'] }
      ] }
    ] }] },

    { id: 'telefono', kind: 'amici', t: 'Telefonata notturna', bg: 'camera', outfit: 'felpa', beats: [{ lines: [
      'sleepy|Pronto... ti chiamo solo cinque minuti, poi dormiamo. Giuro.',
      "calm|(Senti il fruscio delle coperte dall'altra parte.) Com'è stata la giornata? Raccontami tutto, anche le cose noiose.",
      c => c.stage >= 4
        ? 'shy|...Sono passati quarantacinque minuti. La mia voce si è abbassata del tutto, vero? Vorrei tanto non avere uno schermo in mezzo adesso.'
        : c.stage >= 3
        ? 'shy|...Sono passati quaranta minuti. Ok, altri cinque. Ultimi. Forse.'
        : 'happy|Sentirti prima di dormire mi fa stare tranquilla.'
    ], ch: [
      { l: 'Restiamo ancora un po\', non ho sonno', tone: 't', lines: [
        'love|Sì... parliamo piano. Anche solo stare in silenzio sulla stessa chiamata mi basta.',
        'sleepy|Che cosa ti sta girando in testa prima di dormire stasera?'
      ], ch: [
        { l: 'Che sono felice di fare questo percorso con te', tone: 't', lines: ['love|(Un piccolo sorriso nella voce.) ...Adesso sì che posso chiudere gli occhi in pace. Buonanotte, {nick}.'] },
        { l: 'Qualche formula che ancora mi insegue', tone: 'c', lines: ['calm|Mettila fuori dalla porta fino a domattina: stanotte ci pensa il sonno a sistemarla.'] }
      ] },
      { l: '«Cinque minuti» in notazione asintotica è O(infinito)', tone: 'c', lines: [
        'happy|(Ride piano nel microfono.) Ti odio quando hai ragione. Altri dieci minuti e poi basta!',
        'wink|E stavolta scegli tu: parliamo dell\'esame o fingiamo per dieci minuti che non esista?'
      ], ch: [
        { l: 'Fingiamo che non esista: raccontami un sogno assurdo', tone: 'c', lines: ['happy|Stanotte ho sognato che il mio gatto discuteva la tesi al posto mio e prendeva pure la lode!'] },
        { l: 'Niente esame: dimmi solo cosa fai domani mattina', tone: 't', lines: ['calm|Sveglia presto, matcha caldo e poi ti tengo il posto. Buonanotte, {nick}.'] }
      ] },
      { l: 'Oggi una cosa mi pesa, posso parlarne?', tone: 't', serious: true, lines: [
        c => c.historyTone === 'c'
          ? 'calm|(La voce cambia subito: niente scherzi, solo attenzione piena.) Di solito con me ridi e sdrammatizzi... quindi se me lo chiedi così, sono tutta per te. Parla pure, senza fretta.'
          : 'calm|(Senti che si mette seduta sul letto per ascoltarti meglio.) Certo che puoi. Non guardare l\'ora: dimmi tutto quello che ti pesa.',
        'normal|Vuoi solo che ti ascolti in silenzio finché non ti svuoti, oppure domani alleggeriamo il ritmo insieme?'
      ], ch: [
        { l: 'Mi bastava solo qualcuno che ascoltasse sul serio', tone: 't', lines: [
          'love|Allora resto qui sulla linea quanto ti serve. Nessun consiglio non richiesto, nessun timer: solo io che ti ascolto.'
        ] },
        { l: 'Domani proviamo a fare una giornata più leggera', tone: 't',
          promise: c => ({ id: 'light_day', what: 'Partire piano domani con una giornata leggera senza pressioni', at: 'open', afterDay: A.addDays(c.today, 1) }),
          lines: [
            'calm|Promesso: domani mattina ti ricordo io di andare piano e di non pretendere la luna. Adesso dormi tranquill[o|a], {nick}.'
          ] }
      ] }
    ] }] },

    { id: 'parco', kind: 'amici', t: 'Passeggiata al parco', bg: 'sakura', beats: [{ lines: [
      'happy|Una passeggiata per staccare: il cervello consolida anche camminando.',
      'calm|Questo è il ciliegio che fotografo ogni aprile. Adesso è spoglio, ma guarda da vicino: ha già le gemme.',
      c => c.stage >= 4 ? "shy|Ad aprile ci torniamo insieme? ...E magari non solo per fotografare gli alberi. Fai finta che non l'abbia detto." : 'normal|Ad aprile te lo faccio vedere tutto rosa.'
    ], ch: [
      { l: 'Me lo segno già in calendario', tone: 't', lines: ['love|Promesso? Allora mi porto la macchina fotografica. E magari una foto la faccio a te.'] },
      { l: '«Fai finta che non l\'abbia detto» non funziona con me', tone: 'c', lines: ['shy|(Si nasconde metà faccia nella sciarpa.) ...Sapevo che non dovevo parlare!'] }
    ] }] },

    { id: 'omikuji', kind: 'amici', t: 'Di nuovo al tempio', bg: 'tempio', outfit: 'kimono', ok: c => c.today.slice(5) === '12-31' || c.today.slice(5) <= '01-06' || (!!c.r.seen.R7 && c.today >= '2027-01-02' && c.today <= '2027-01-31'), beats: [{ lines: [
      'calm|Siamo tornati al tempio. Di giorno, con la neve sui tetti, sembra un altro mondo.',
      "happy|Peschiamo l'omikuji, il biglietto della fortuna? ...«Grande fortuna»! E il tuo?"
    ], ch: [
      { l: '«Grande fortuna» anche il mio!', tone: 't', lines: ['love|Mi sa che persino il tempio fa il tifo per noi due.'] },
      { l: '«Piccola fortuna», ma in amore dice «imminente»', tone: 'c', lines: ['surprised|Ehi! Fammi vedere quel foglietto! ...', 'shy|...Ok, non me lo far vedere, sono già troppo rossa.'] }
    ] }] },

    { id: 'ripasso1', kind: 'ripasso', t: 'Ripassiamo insieme', bg: 'aula', beats: [{ lines: [
      'focus|Oggi era giorno di prova, quindi il nostro «appuntamento» è un ripasso leggero. Niente esercizi nuovi.',
      "normal|Dimmi sinceramente cosa ti ha messo più in difficoltà oggi: così decidiamo cosa ha davvero senso fare adesso."
    ], ch: [
      { l: 'Le rotazioni AVL', tone: 'c', set: { ripassoTopic: 'avl' }, lines: [
        'focus|Ah, gli AVL! Ti capisco: finché li guardi sui lucidi sembrano puliti, poi sulla carta ti si intrecciano i puntatori.',
        'normal|Quale passaggio ti blocca di più: capire quando serve la rotazione doppia (LR/RL) o aggiornare i fattori di bilanciamento?'
      ], ch: [
        { l: 'Distinguere LR e RL al volo', tone: 'c',
          promise: c => ({ id: 'avl_teach', what: 'Spiegarti le rotazioni AVL con lo schema a frecce', at: 'after', afterDay: A.addDays(c.today, 1), topic: 'tree' }),
          lines: [
            'happy|Perfetto, allora è solo questione di occhio: se il ramo fa uno zig-zag serve sempre la doppia, prima raddrizzi sotto e poi giri sopra.',
            'wink|Domani alla prossima pausa ti spiego io gli AVL con lo schema a frecce su un foglio pulito. Promesso!'
          ] },
        { l: 'Aggiornare i fattori di bilanciamento', tone: 't',
          promise: c => ({ id: 'avl_teach', what: 'Ripassare insieme i fattori di bilanciamento AVL', at: 'after', afterDay: A.addDays(c.today, 1), topic: 'tree' }),
          lines: [
            'calm|Un trucco che mi ha salvata: scrivi sempre l\'altezza del sottoalbero accanto al nodo, non il delta a mente.',
            'happy|Domani alla prossima pausa facciamo due alberi insieme così ti entra in automatico. Me lo segno come promessa!'
          ] }
      ] },
      { l: 'Il tempo', tone: 'c', set: { ripassoTopic: 'time' }, lines: [
        'worried|Il timer mette pressione anche quando le cose le sai bene. È normalissimo.',
        'focus|Dove senti che ti scappa via più tempo: all\'inizio a capire come impostare la traccia, o alla fine a rifinire ogni dettaglio?'
      ], ch: [
        { l: 'Parto troppo lent[o|a] sulla traccia', tone: 'c',
          promise: c => ({ id: 'time_plan', what: 'Provare la regola dei 3 minuti di scaletta alla prossima sessione', at: 'after', afterDay: c.today }),
          lines: [
            'normal|Allora proviamo la regola dei 3 minuti: prima di scrivere codice o formule, tre righe di scaletta grezza e via.',
            'proud|Alla prossima pausa mi dici com\'è andata con questa regola. Patto fatto?'
          ] },
        { l: 'Mi perdo a rifinire i dettagli', tone: 't',
          promise: c => ({ id: 'time_plan', what: 'Fermarti al 70% su un esercizio e passare avanti prima di rifinire', at: 'after', afterDay: A.addDays(c.today, 1) }),
          lines: [
            'calm|Il perfezionismo sotto esame è un ladro di punti travestito da diligenza. Quando un esercizio è al 70% giusto, passa avanti e torna dopo.',
            'happy|Domani alla pausa controlliamo insieme se sei riuscit[o|a] a lasciare andare la perfezione!'
          ] }
      ] },
      { l: 'Oggi vorrei solo compagnia', tone: 't', serious: true, set: { ripassoTopic: 'company' }, lines: [
        c => c.historyTone === 'c'
          ? 'calm|(Chiude subito il quaderno senza esitare e ti sorride piano.) Di solito provi a riderci sopra: grazie per avermelo detto senza maschere. I fogli restano chiusi.'
          : 'calm|(Chiude subito il quaderno senza esitare e ti sorride piano.) Allora i fogli restano chiusi. Hai fatto benissimo a dirmelo.',
        'shy|Come ti va di passarla questa mezz\'ora: restiamo qui tranquilli con qualcosa di caldo, oppure vuoi che ti racconti una cosa ridicola successa in biblioteca?'
      ], ch: [
        { l: 'Restiamo qui tranquilli insieme', tone: 't',
          promise: c => ({ id: 'company_break', what: 'Prenderci una pausa vera senza libri appena ti senti stanc[o|a]', at: 'open', afterDay: A.addDays(c.today, 1) }),
          lines: [
            'love|(Si siede più vicina e poggia la tazza tra di voi.) Silenzio buono, zero complessità asintotiche.',
            'calm|Domani controllo come stai prima ancora di parlare di studio, promesso.'
          ] },
        { l: 'Raccontami della biblioteca!', tone: 'c', set: { biblioStory: true },
          lines: [
            'happy|Oggi uno studente ha cercato «Alberi di ricerca» sullo scaffale di Botanica per venti minuti con faccia serissima!',
            'wink|...Ecco, adesso che ti ho fatt[o|a] ridere mi sento molto meglio anch\'io.'
          ] }
      ] }
    ] }] },

    { id: 'ripasso2', kind: 'ripasso', t: 'Ripasso sul divano', bg: 'camera', outfit: 'felpa', beats: [{ lines: [
      'calm|Prova fatta. Adesso coperta, tisana e le tue flashcard, ma solo quelle leggere.',
      c => c.stage >= 4
        ? "shy|(Si appoggia alla tua spalla mentre legge le domande. Il suo profumo ti riempie la testa e le flashcard rallentano fino a fermarsi.) ...Scusa, qual era la domanda?"
        : 'happy|Io leggo la domanda, tu rispondi. Se sbagli niente penalità; se indovini, un biscotto.'
    ], ch: [
      { l: 'Posiamo le flashcard per cinque minuti', tone: 't', lines: [
        c => c.stage >= 4 ? 'love|(Appoggia la guancia contro la tua spalla e sospira.) ...Solo cinque minuti. Altrimenti non mi alzo più.' : 'calm|Approvato. Riposare insieme vale quanto ripassare.',
        'normal|Ti faccio una domanda che non c\'entra con le carte: oggi come ti sei sentit[o|a] davvero?'
      ], ch: [
        { l: 'Stanc[o|a], ma qui con te scende tutta la tensione', tone: 't', lines: ['love|Allora allunghiamo la pausa di altri cinque minuti. La tisana è ancora calda.'] },
        { l: 'Caric[o|a]: dopo questa pausa mangio pure i biscotti', tone: 'c', lines: ['happy|Ecco il mio spirito preferito! Ne tengo metà da parte per quando ripartiamo.'] }
      ] },
      { l: 'Se rispondo bene a tutte, voglio un premio migliore del biscotto', tone: 'c', lines: [
        c => c.stage >= 4 ? 'shy|(Si gira verso di te con un sorriso che scotta.) ...Dopo l\'esame mi ricorderai esattamente che premio vuoi.' : 'wink|Ambizios[o|a]! Allora preparati: adesso pesco le carte leggendarie.',
        'focus|Prima carta da campione: quanto costa estrarre il minimo da un Min-Heap?'
      ], ch: [
        { l: 'O(log n)! E voglio il mio premio!', tone: 'c', lines: ['proud|Esatto, O(log n)! ...Ok, il premio migliore te lo sei appena prenotat[o|a].'] },
        { l: 'O(1) per leggerlo, O(log n) per estrarlo', tone: 'c', lines: ['happy|Precisissim[o|a]! Due biscotti e un sorriso di ammirazione pura.'] }
      ] }
    ] }] },

    /* ---------- appuntamenti di coppia: romantici, passionali e sensuali ---------- */
    { id: 'c_bar', kind: 'coppia', t: 'Il nostro tavolino', bg: 'bar', outfit: 'date', beats: [{ lines: [
      'love|Il nostro tavolino. Il cameriere ormai ci guarda e sorride prima ancora che ordiniamo.',
      'wink|Stamattina mi ha chiesto se siamo fidanzati. Gli ho detto di sì e poi sono diventata viola per cinque minuti buoni.',
      'love|(Ti ruba un sorso di matcha, poi si sporge sul tavolino e ti bacia piano, lasciandoti il sapore dolce sulle labbra.)'
    ], ch: [
      { l: '«Torniamo a casa? Qui c\'è troppa gente»', tone: 'c', lines: [
        'shy|(Le si accendono gli occhi.) ...Bevi l\'ultimo sorso in fretta, allora.',
        'wink|E una volta a casa, chi decide cosa si fa stasera?'
      ], ch: [
        { l: 'Decidi tu: mi fido dei tuoi piani', tone: 't', lines: ['love|Allora luci calde, nessuna fretta e il telefono in un\'altra stanza.'] },
        { l: 'Stasera non ti lascio decidere niente, comando io', tone: 'c', lines: ['shy|(Ti stringe la mano sotto il tavolo, arrossendo.) ...Cammina più veloce, {nick}.'] }
      ] },
      { l: 'La baci di nuovo davanti a tutti', tone: 't', lines: [
        'love|(Ride contro le tue labbra.) Ok, adesso sono viola davvero. E non mi importa niente.',
        'happy|Senti... non è strano pensare che un mese fa qui facevamo finta di parlare solo di alberi binari?'
      ], ch: [
        { l: 'La scusa degli alberi binari ha funzionato benissimo', tone: 'c', lines: ['wink|Il miglior algoritmo di ricerca della mia vita: complessità O(cuore).'] },
        { l: 'E rifarei ogni singolo pomeriggio uguale', tone: 't', lines: ['love|(Ti intreccia le dita sul tavolo.) Anch\'io, {nick}. Ogni singolo minuto.'] }
      ] }
    ] }] },

    { id: 'c_divano', kind: 'coppia', t: 'Film sul divano', bg: 'camera', outfit: 'felpa', beats: [
      { lines: [
          'calm|Film o studio? ...Film. Ma sul divano, luci spente, tutti e due sotto la stessa coperta.',
          'shy|(Dopo dieci minuti non sta più guardando lo schermo: ti traccia piano il profilo del collo con le dita, poi ti bacia sotto l\'orecchio con un respiro caldo.)'
        ],
        ch: [
          { l: 'La tiri sulle tue gambe e la baci senza fretta', tone: 't', fx: 'fade', lines: [
            'love|(Sospira contro la tua bocca e ti stringe le spalle.) ...Il film può aspettare.',
            'shy|(Lo schermo resta acceso a fare luce soffusa mentre vi perdete l\'uno nell\'altra. Nessuno saprà mai come finiva il film.)'
          ] },
          { l: '«Avevi detto che volevi vedere il film, bugiarda»', tone: 'c', fx: 'fade', lines: [
            'wink|(Ti mordicchia piano il labbro inferiore, ridendo a voce bassa.) Ho cambiato idea. Ho voglia di te, non del film.',
            'love|(La coperta scivola, il telecomando cade sul tappeto e la stanza si fa caldissima.)'
          ] }
        ] }
    ] },

    { id: 'c_notte', kind: 'coppia', t: 'Resta qui stanotte', bg: 'camera', outfit: c => c.spicy ? 'night' : 'felpa', beats: [
      { fx: 'warm', lines: [
          c => c.spicy
            ? 'heated|(Le lucine calde della camera sono le uniche accese. Hana indossa la sottoveste in raso scuro, si siede sul bordo del letto e ti tende la mano con uno sguardo che brucia.)'
            : 'shy|(Le lucine calde della camera sono le uniche accese. Hana indossa solo la felpa O(1) larga, si siede sul letto e ti tende la mano.)',
          'shy|Non guardare l\'orologio. Stasera non devi tornare a casa... resta qui con me.',
          'heated|(Quando ti avvicini ti tira giù accanto a sé. Ha il respiro accelerato e le guance accese.) Ogni volta che mi tocchi così mi si spegne completamente il cervello, {nick}...'
        ],
        ch: [
          { l: 'Le scosti i capelli dal collo e la baci lentamente', tone: 't', fx: 'fade', lines: [
            'love|(Chiude gli occhi e ti attira più vicino, le dita intrecciate nei tuoi capelli.) ...Sì. Proprio così. Non smettere.',
            'shy|(La lampada si spegne piano. Restano solo i respiri vicini, il calore sotto le coperte e una notte lunghissima.)'
          ] },
          { l: '«Allora stasera niente discorsi: solo noi»', tone: 'c', fx: 'fade', lines: [
            'shy|(Ride piano, senza fiato, tirandoti sopra di sé.) Finalmente hai capito come funziona il mio algoritmo preferito.',
            'love|(I baci si fanno profondi e impazienti; il mondo fuori dalla finestra sparisce del tutto fino a domani.)'
          ] }
        ] }
    ] },

    { id: 'c_studio_hot', kind: 'coppia', t: 'Ripasso... più o meno', bg: 'camera', outfit: 'felpa', beats: [
      { lines: [
          'wink|Ok, proviamo a ripassare un\'ora insieme da coppia seria. Niente distrazioni.',
          'shy|(Cinque minuti dopo è già seduta sul bracciolo della tua sedia, così vicina che senti il calore delle sue gambe. Ti sfiora il collo con le labbra mentre finge di leggere gli appunti.)',
          'shy|...Questo passaggio non mi convince. Mi sa che hai bisogno di un ripasso molto più pratico.'
        ],
        ch: [
          { l: 'Chiudi il quaderno di colpo e la tiri a te', tone: 'c', fx: 'fade', lines: [
            'happy|(Scoppia a ridere felice e ti avvolge le braccia al collo.) Sapevo che non avresti resistito più di cinque minuti!',
            'love|(Il quaderno resta chiuso sulla scrivania per il resto della serata.)'
          ] },
          { l: '«Cinque minuti di baci e poi torniamo ai libri»', tone: 't', fx: 'fade', lines: [
            'wink|Cinque minuti? ...Stavolta non ci credi neanche tu, {nick}.',
            'love|(I cinque minuti diventano un\'ora, tra baci lenti e risate a bassa voce.)'
          ] }
        ] }
    ] },

    { id: 'c_tel', kind: 'coppia', t: 'Non riattaccare', bg: 'camera', outfit: 'felpa', beats: [{ lines: [
      'sleepy|Non riesco a dormire. Sono sotto le coperte al buio e continuo a pensare a ieri sera...',
      'shy|(La voce le si fa bassissima e un po\' roca.) Mi manca il tuo respiro vicino. Dimmi una cosa prima che mi addormenti: se fossi qui nel mio letto adesso, cosa faresti?'
    ], ch: [
      { l: 'Ti stringerei forte e ti bacerei finché non ti addormenti', tone: 't', lines: [
        'love|(Un piccolo sospiro felice dall\'altra parte del telefono.) ...Mmmh. Adesso sì che riesco a chiudere gli occhi. Non riattaccare subito.'
      ] },
      { l: 'Di sicuro non ti farei dormire subito', tone: 'c', lines: [
        'shy|(Un gemito divertito e imbarazzato nel microfono.) {nick}! Non dirmi queste cose al telefono quando sei lontan[o|a]! Domani ti voglio qui alle otto in punto.'
      ] }
    ] }] },

    { id: 'c_parco', kind: 'coppia', t: 'Mani in tasca', bg: 'sakura', outfit: 'cardigan', beats: [{ lines: [
      'happy|Ciliegi ancora spogli, ma io mi sento già in primavera. Che frase sdolcinata, scusa.',
      '(Ti prende la mano e la infila nella tasca del suo cappotto, stretta alla sua.) Così non scappi.'
    ], ch: [
      { l: 'Non ho nessuna intenzione di scappare', tone: 't', lines: ['love|(Ti bacia al freddo, le guance caldissime.) Perfetto. Allora restiamo qui ancora un po\'.'] },
      { l: '«Chi ti dice che non stia rapendo io te?»', tone: 'c', lines: ['wink|Oh, se è un rapimento allora collaboro volentieri. Portami dove vuoi.'] }
    ] }] },

    { id: 'c_mostra', kind: 'coppia', t: 'Alla mostra di fotografia', bg: 'biblio', outfit: 'date',
      ok: c => c.flags.gift === 'mostra',
      beats: [{ lines: [
        'happy|Finalmente usiamo i tuoi biglietti di Natale! Guarda queste luci nelle sale... sembra tutto sospeso.',
        'shy|(Nell\'ultima sala non c\'è nessuno. Hana si avvicina piano e ti stringe la mano.) Le foto sono bellissime, ma io continuo a guardare te.'
      ], ch: [
        { l: 'La baci nel buio della sala', tone: 'c', lines: ['love|(Ricambia subito, ridendo piano contro le tue labbra.) Se c\'è una telecamera di sicurezza, adesso siamo famosi.'] },
        { l: '«Un giorno una mostra la facciamo con le tue foto di ciliegi»', tone: 't', lines: ['love|Solo se la foto di copertina la scegli tu. Grazie per questo regalo, {nick}.'] }
      ] }],
      end: c => { c.r.flags.mostraSeen = true; } },

    /* ---------- 3 nuovi appuntamenti dedicati al Tono piccante (18+) ---------- */
    { id: 'sp_scommessa', kind: 'amici', spicy: true, t: 'Scommessa senza libri', bg: 'camera', outfit: c => c.stage >= 2 ? 'night' : 'date', beats: [
      { fx: 'warm', lines: [
          'proud|Obiettivo del giorno chiuso! Adesso niente esercizi: facciamo un gioco diverso, una scommessa a turno.',
          c => c.stage >= 2
            ? 'heated|(Si siede sul bordo del letto nella sottoveste in raso e incrocia le gambe, guardandoti dritt[o|a] negli occhi.) Regola semplice: chi distoglie lo sguardo o arrossisce per primo deve esaudire un desiderio dell\'altro.'
            : 'heated|(Si sporge verso di te sopra il tavolo, sfiorandoti piano il polso.) Regola semplice: chi distoglie lo sguardo per primo paga pegno. E stavolta il pegno non è un matcha.'
        ],
        ch: [
          { l: 'Accetto e mi avvicino ancora di più', tone: 'c', lines: [
            'heated|(Non arretra di un millimetro; senti il suo respiro caldo vicino alle labbra.) ...Oh, ti piace giocare pesante, {nick}.',
            c => c.stage >= 3 ? 'heated|Mi sa che abbiamo perso tutti e due. Vieni qui e dimmi subito che pegno scegli.' : 'proud|Adesso il battito accelerato ce l\'abbiamo in due. Che pegno vuoi mettere sul tavolo?'
          ], ch: [
            { l: 'Voglio che domani sera togli di mezzo i libri prima delle nove', tone: 'c',
              promise: c => ({ id: 'late_night_date', what: 'Chiudere i libri presto e prenderci una serata tutta nostra', at: 'after', afterDay: A.addDays(c.today, 1) }),
              lines: ['heated|Pegno accettato... e ti avviso che domani sera non indosserò di certo la divisa, {nick}.'] },
            { l: 'Resta così vicina finché non mi dici tu basta', tone: 't',
              lines: ['heated|(Sorride piano contro il tuo collo, la voce calda.) ...Allora mettiti comod[o|a], perché non ho nessuna intenzione di dirlo.'] }
          ] },
          { l: '«Dimmi già qual è il tuo desiderio, Hana»', tone: 't', lines: [
            'heated|(Ti sfiora la guancia con la punta delle dita, la voce bassissima.) Che tu smetta di fare [il bravo studente|la brava studentessa|lo studente modello] per cinque minuti e mi guardi come stai facendo adesso.',
            'shy|...E tu? Se adesso ti concedo un desiderio senza filtri, cosa mi chiedi?'
          ], ch: [
            { l: 'Di vederci domani sera con le luci basse e zero appunti', tone: 't',
              promise: c => ({ id: 'late_night_date', what: 'Serata a luci basse senza appunti né timer', at: 'after', afterDay: A.addDays(c.today, 1) }),
              lines: ['heated|Promessa segnata. Domani sera chiudiamo la porta presto, {nick}.'] },
            { l: 'Di non farmi aspettare nemmeno cinque minuti: avvicinati adesso', tone: 'c',
              lines: ['heated|(Ride piano, gli occhi accesi, stringendoti il polso.) ...Così mi fai perdere del tutto la pazienza.'] }
          ] }
        ] }
    ] },

    { id: 'sp_biblio', kind: 'amici', spicy: true, t: 'Biblioteca chiusa — oltre l\'orario', bg: 'biblio', outfit: 'date',
      ok: c => c.stage >= 2,
      beats: [
        { fx: 'warm', lines: [
            'proud|Le luci centrali sono spente, la biblioteca è chiusa a chiave e siamo rimasti solo noi due tra gli scaffali in fondo.',
            'heated|(Si appoggia allo scaffale davanti a te e ti afferra delicatamente per il polso, tirandoti vicino finché quasi vi sfiorate.) Lo sai che il silenzio qui dentro fa sentire anche il respiro?',
            'heated|Smettila di fingere che siamo rimasti fino a quest\'ora per il Cormen, {nick}...'
          ],
          ch: [
            { l: 'Le scosti una ciocca dal viso e resti a un soffio', tone: 't', lines: [
              'heated|(Chiude gli occhi per mezzo secondo, le labbra socchiuse, stringendoti la giacca.) ...Se mi avvicino ancora un centimetro non rispondo più di niente.',
              'shy|Maledetto esame... non hai idea di cosa ti farò appena è finito.'
            ] },
            { l: '«E chi ha detto che volevo studiare?»', tone: 'c', lines: [
              'heated|(Le sfugge una risata bassa e calda contro il tuo collo.) Finalmente parli chiaro, {nick}.',
              'proud|Cinque minuti così, al buio tra gli scaffali... e poi ti riaccompagno, prima che perdiamo davvero la testa.'
            ] }
          ] }
      ] },

    { id: 'sp_notte', kind: 'coppia', spicy: true, t: 'Dopo le undici in camera', bg: 'camera', outfit: 'night', beats: [
      { fx: 'warm', lines: [
          'heated|(Sono passate le undici. Nella camera restano accese solo le lucine calde sul muro; Hana è in piedi davanti a te nella sottoveste in raso color vino, i capelli sciolti sulle spalle scoperte.)',
          'heated|Ho chiuso la porta a chiave e ho spento le notifiche. Ti ho guardat[o|a] studiare tutto il pomeriggio e adesso non ho più un briciolo di pazienza.',
          'heated|(Ti si avvicina piano, ti fa scivolare una mano dietro la nuca e ti guarda negli occhi con il respiro corto.) Vieni qui, {nick}. Dimmi cosa vuoi fare prima.'
        ],
        ch: [
          { l: 'La prendi per i fianchi e la baci lentamente sul collo', tone: 't', fx: 'fade', lines: [
            'heated|(Sospira piano contro la tua spalla, stringendoti forte a sé mentre il raso scivola sotto le tue mani.) ...Sì. Proprio così, senza fretta...',
            'love|(La lampada della scrivania si spegne. Restano solo le lucine calde, i vostri respiri vicinissimi e una notte intera davanti.)'
          ] },
          { l: 'La tiri subito sul letto: «Stasera comando io»', tone: 'c', fx: 'fade', lines: [
            'heated|(Un sorriso acceso e senza fiato mentre si lascia cadere sul letto trascinandoti con sé.) Era esattamente quello che volevo sentirti dire, {nick}.',
            'love|(I baci si fanno profondi e impazienti; fuori dalla finestra la città dorme, ma qui dentro la serata è appena iniziata.)'
          ] }
        ] }
    ] }
  ];
})();
