/* ASD Quest — la storia con Hana: scene, appuntamenti interattivi, domande del giorno, eventi casuali.
   Ogni battuta è "espressione|testo". Una battuta può essere una funzione del contesto c
   (c.stage, c.tone 'c'/'t', c.flags, c.ans, c.couple, c.intense, c.hour, c.today, c.exam...).
   Una scelta ha: l (etichetta), tone ('c' complice / 't' tenero), set (segni da salvare), lines, fx. */
window.AQ = window.AQ || {};
(function () {
  const A = AQ;

  /* ---------- scene della storia, in ordine di priorità ---------- */
  A.STORY = [
    { id: 'R10', t: "All'uscita", at: ['open', 'after'], bg: 'inverno', outfit: 'winter', bond: 20,
      ok: c => c.passed,
      beats: c => [
        { lines: [
            "surprised|{nick}! Sei uscit[o|a]!",
            "happy|(Ti corre incontro fuori dall'aula. Ha le guance rosse dal freddo e due bicchieri caldi in mano.) Allora... com'è andata? Dimmi tutto."
          ],
          ch: [
            { l: 'Bene, credo davvero', set: { exam: 'bene' }, lines: ['happy|Lo sapevo! Lo sapevo che ce l\'avresti fatta!', 'proud|Ogni giorno che hai aperto il quaderno si è appena ripagato con gli interessi.'] },
            { l: 'Non lo so, è stata tosta', set: { exam: 'boh' }, lines: ["calm|È normalissimo uscire così: vuol dire che hai spremuto ogni neurone che avevi.", "happy|Adesso non devi pensarci più per almeno ventiquattr'ore. È un ordine."] },
            { l: 'Male, ho paura di non averlo passato', set: { exam: 'male' }, lines: ["calm|Vieni qui. (Ti stringe forte un braccio.) Un voto non cancella un mese di lavoro: io l'ho visto, giorno per giorno.", "normal|Se servirà, il prossimo appello lo spazziamo via insieme. Ma adesso non è di questo che ti voglio parlare."] }
          ] },
        /* ramo alto (Confidente / Qualcosa di più): confessione piena e appassionata */
        { if: x => x.stage >= 3,
          lines: [
            "calm|(Camminate fino alla panchina vicino al ciliegio spoglio. Hana poggia i bicchieri e ti guarda senza riuscire a stare ferma.)",
            x => x.flags.early
              ? "shy|Ti ricordi quando hai provato a dirmi cosa provavi e io ti ho fermat[o|a]? Mi avevi promesso di richiedermelo dopo l'esame. Ma non resisto un secondo di più: stavolta parlo prima io."
              : x.flags.promise
              ? "shy|A Capodanno, sotto i fuochi, ti avevo promesso una cosa. E io le promesse le mantengo."
              : "shy|C'è una cosa che mi tengo dentro da settimane. Se non la dico adesso, mi scoppia il petto.",
            x => x.spicy
              ? "heated|Ho passato l'ultimo mese a fare la brava tutor mentre ogni volta che ti sedevi vicino a me mi veniva voglia di buttare via gli appunti, prenderti per mano e portarti in camera mia."
              : "shy|Ho passato l'ultimo mese a fare la brava tutor, a spiegarti alberi e grafi... mentre ogni volta che ti sedevi vicino a me mi si scaldava la faccia e perdevo il filo di quello che stavo dicendo.",
            x => x.spicy
              ? "heated|{nick}... mi piaci da impazzire. Non voglio solo studiare con te: ti voglio, davvero, e adesso che l'esame è finito non ho nessuna intenzione di fare la timida."
              : "teary|{nick}... mi piaci. Non come compagn[o|a] di studio. Mi piaci da morire. E sinceramente? Non ho più nessuna voglia di trattenermi.",
            "shy|(Deglutisce, rossa fino alle orecchie, ma non abbassa gli occhi.) Ecco. L'ho detto. Adesso tocca a te."
          ],
          ch: [
            { l: 'Anche tu mi piaci. Vieni qui.', tone: 't', set: { answer: 'si' }, lines: [
              'love|...Davvero?',
              'happy|(Si butta contro di te e ti stringe così forte da farti ridere.) Ok. Ok! Non so cosa si fa adesso: nei libri di ASD non c\'è scritto.',
              'shy|Però so cosa voglio fare domani: un appuntamento vero. Il nostro primo. Senza libri, senza timer... solo noi due.'
            ] },
            { l: 'Finalmente. Mi stavo trattenendo anch\'io, sai?', tone: 'c', set: { answer: 'si' }, lines: [
              'surprised|Cosa?! E me lo dici così, con quella faccia?!',
              'pout|Mi hai lasciata impazzire per settimane con le frasi a metà e gli sguardi di traverso...',
              'shy|(Ti afferra il bavero della giacca, avvicinandosi a pochi centimetri.) ...Domani usciamo. Appuntamento vero. E ti avviso: ho un mese di arretrati da recuperare.'
            ] },
            { l: 'Ti voglio bene, ma come amica', set: { answer: 'no' }, lines: [
              'calm|...Ok. (Respira piano e ti sorride con gli occhi un po\' lucidi.) Grazie per essere sincer[o|a]. Davvero.',
              "normal|Mi fa un po' male, non ti dirò una bugia. Ma preferisco mille volte la tua sincerità a un sì detto per pena.",
              "happy|E sai una cosa? Resti comunque la persona con cui preferisco studiare e ridere. Questo non cambia."
            ] }
          ] },
        /* ramo tappa bassa (< Confidente): confessione più timida e realistica */
        { if: x => x.stage < 3,
          lines: [
            "calm|(Camminate piano verso il parco. Hana rigira il bicchiere di matcha tra le mani.)",
            "shy|Sai... questo mese è volato. Forse non siamo riusciti a conoscerci quanto avrei voluto, tra appunti e scadenze.",
            "shy|Però mi sono accorta che non voglio che la nostra storia finisca oggi, insieme all'esame. Mi piaci, {nick}. Davvero.",
            "normal|Ti andrebbe se ricominciassimo da zero, senza libri in mezzo? Un appuntamento vero, domani?"
          ],
          ch: [
            { l: 'Sì, mi piacerebbe tantissimo', tone: 't', set: { answer: 'si' }, lines: [
              'love|(Il suo viso si illumina di colpo.) Sul serio? Avevo una paura tremenda che dicessi di no!',
              'happy|Allora domani si ricomincia da capo. Solo noi due, senza complessità asintotiche.'
            ] },
            { l: 'Solo se stavolta offri tu il matcha', tone: 'c', set: { answer: 'si' }, lines: [
              'wink|Affare fatto! Anzi, due matcha e una fetta di torta.',
              'shy|...Non hai idea di quanto mi hai appena fatta felice, {nick}.'
            ] },
            { l: 'Preferisco restare amici, mi trovo bene così', set: { answer: 'no' }, lines: [
              'calm|...Capisco. Grazie di avermelo detto con chiarezza, davvero.',
              'happy|Da amici veri, allora. E per il prossimo esame sai già chi chiamare.'
            ] }
          ] }
      ] },

    { id: 'R11', t: 'Primo appuntamento', at: ['open'], bg: 'inverno', outfit: 'winter', bond: 20,
      ok: c => c.flags.answer === 'si' && c.r.seen.R10 && c.r.seen.R10 < c.today,
      beats: [
        { lines: [
            "happy|Eccoti! Sei puntuale. Ok, ammetto tutto: mi sono cambiata tre volte prima di uscire e ho il cuore a milleduecento.",
            "calm|Il parco d'inverno è quasi vuoto, guarda... tra qualche mese questi rami saranno pieni di ciliegi. Ci torniamo, promesso.",
            "shy|(Ti sfiora le dita, poi intreccia la sua mano alla tua senza lasciarla.) Ecco. Senza scuse statistiche, stavolta. Hai le mani caldissime..."
          ] },
        { lines: [
            "love|(Vi fermate sotto il ciliegio grande. Hana si gira verso di te, ti accarezza la guancia, si alza in punta di piedi e ti bacia. All'inizio è breve e un po' timido; poi non si stacca, ti stringe il cappotto e il secondo bacio è lento, caldo, senza fiato.)",
            c => c.spicy ? "heated|...Ok. Era da settimane che morivo dalla voglia di farlo. E adesso ho ancora più caldo di prima." : "shy|...Ok. Era da settimane che avevo voglia di farlo. E adesso ho le ginocchia molli.",
            c => c.spicy ? "heated|(Ti guarda da sotto le ciglia, le labbra ancora rosse e un sorriso che non lascia dubbi.) E adesso dove mi porti, {nick}?" : "wink|(Sorride, gli occhi lucidi e un po' affamati.) E adesso dove mi porti, {nick}?"
          ],
          ch: [
            { l: 'Al bar per il matcha... e poi a casa', tone: 't', bg: 'bar', outfit: 'date', lines: [
              "love|Il nostro tavolino nell'angolo, dove facevamo finta di ripassare soltanto.",
              "shy|...E poi a casa tua, al caldo, senza nessuna fretta di tornare. Perfetto."
            ] },
            { l: 'Saltiamo il bar. Vieni con me adesso.', tone: 'c', bg: 'camera', outfit: c => c.spicy ? 'night' : 'felpa', fx: 'fade', lines: [
              c => c.spicy ? 'heated|Finalmente l\'hai detto... (Ti stringe forte la mano con gli occhi accesi.) Allora cammina più veloce, {nick}.' : 'surprised|Ah sì? Così dirett[o|a]... (Diventa rossa fino al collo, poi ti guarda con un sorriso che non lascia dubbi.)',
              c => c.spicy ? 'heated|(In camera toglie subito il cappotto. Le lucine calde illuminano il raso scuro mentre ti attira sul letto senza più alcuna fretta.) Stasera siamo solo noi due.' : "shy|...Non me lo faccio ripetere due volte. Cammina più veloce, {nick}.",
              "love|(Il bar resta vuoto. La serata continua al caldo, tra baci molto meno timidi e le luci soffuse della camera.)"
            ] },
            { l: 'Alla mostra di fotografia che ti ho regalato', tone: 't', outfit: 'date', if: c => c.flags.gift === 'mostra', set: { mostraSeen: true }, lines: [
              "surprised|Te lo sei ricordat[o|a]! I biglietti di Natale li ho tenuti nel portafoglio dal 24 dicembre!",
              "love|(Ti bacia di nuovo, ridendo.) Tra le foto, al buio delle sale, non prometto di guardare solo le pareti."
            ] }
          ] }
      ] },

    { id: 'R12', t: 'Epilogo', at: ['open'], bg: 'camera', outfit: 'felpa', bond: 10,
      /* parte almeno il giorno dopo R11 (o il giorno dopo il rifiuto in R10) per dare vero respiro narrativo */
      ok: c => (c.flags.answer === 'no' && c.r.seen.R10 && c.r.seen.R10 < c.today) || (!!c.r.seen.R11 && c.r.seen.R11 < c.today),
      beats: c => c.flags.answer === 'no' ? [
        { lines: [
            'calm|Sai, ci ho pensato tanto in questi giorni.',
            'happy|Mi hai detto di no con una gentilezza rara. E soprattutto non sei sparit[o|a]: sei rimast[o|a]. Questo dice tutto di te.',
            c.flags.exam === 'male'
              ? 'normal|E anche se l\'esame non è andato come speravi, hai costruito un metodo vero. Il prossimo appello lo vinciamo insieme.'
              : 'proud|Abbiamo fatto un mese incredibile. Il prossimo esame? Lo prepariamo insieme, se vuoi. Da amici veri.',
            'happy|Fine della prima storia. Ma il quaderno ha ancora un sacco di pagine bianche.'
          ] }
      ] : c.tone === 'c' ? [
        { lines: [
            'happy|Sai qual è la cosa più assurda? Un mese fa eri solo un nome in cima a un piano di studio.',
            'wink|Adesso sei [mio|mia|mio], {nick}. E non ho nessuna intenzione di restituirti.',
            c.r.seen.R6
              ? 'shy|Mi hai fatto passare la paura della tesi, mi hai tenuta testa sulle sfide... e adesso mi fai perdere la testa anche senza aprire un libro.'
              : 'shy|Mi hai tenuto testa ogni giorno su tutto... e adesso mi fai perdere la testa anche senza aprire un libro.',
            'love|Il prossimo esame lo prepariamo insieme. E per quanto riguarda le pause... beh, sai già come le passeremo.'
          ] },
        { fx: 'fade', lines: [
            'love|(Si sporge verso di te, ti sfila gli appunti di mano e spegne la lampada della scrivania con un sorriso complice.)',
            'happy|Fine della prima storia. Ma il quaderno ha ancora un sacco di pagine bianche — e noi abbiamo tutto il tempo del mondo.'
          ] }
      ] : [
        { lines: [
            "calm|Stasera ripensavo all'11 dicembre. Eri così tes[o|a]... e anch'io avevo paura di non essere abbastanza brava ad aiutarti.",
            c.r.seen.R6
              ? 'love|Tu mi hai aiutata a non avere paura di parlare davanti a tutti. Io ti ho aiutat[o|a] a non avere paura di sederti a studiare. Siamo pari.'
              : 'love|Giorno dopo giorno hai trasformato la paura in costanza, e standoti accanto hai cambiato anche me.',
            'shy|Vieni più vicino... resti qui ancora un po\'? Non ho nessuna voglia di lasciarti andare stasera.'
          ] },
        { fx: 'fade', lines: [
            'love|(Le luci calde restano accese fino a tardi. Ti stringe forte, il respiro lento contro la tua spalla, tra baci morbidi e frasi sussurrate.)',
            'happy|Fine della prima storia. Ma il quaderno ha ancora un sacco di pagine bianche.'
          ] }
      ],
      end: c => { c.r.ended = c.flags.answer === 'no' ? 'friend' : 'couple'; } },

    { id: 'R9', t: 'La sera prima', at: ['open', 'after'], bg: 'camera', outfit: 'felpa', bond: 5,
      ok: c => c.today === A.addDays(c.exam, -1) && c.hour >= 17 && !c.passed,
      beats: [
        { lines: [
            'calm|Ehi, {nick}. Domani è il giorno.',
            'normal|Stasera niente esercizi nuovi e niente maratone notturne. Solo uno sguardo veloce allo schema personale, doccia calda e a letto presto.',
            'calm|Facciamo un minuto di respiro insieme? Due inspirazioni dal naso, una lunga espirazione dalla bocca... senti come scendono le spalle?'
          ] },
        { lines: [
            "happy|Ho infilato una busta sigillata nella tua posta, nella pagina Hana. Non aprirla stasera, eh: è per domani mattina.",
            "happy|Domani ti aspetto all'uscita. Qualunque cosa succeda là dentro, io sarò lì fuori.",
            c => c.flags.promise || c.flags.early
              ? "shy|E poi... ho una cosa importante da dirti. Non vedo l'ora che arrivi domani sera."
              : 'love|Sono fiera di te. Lo sono già adesso, prima ancora che entri in aula.'
          ] }
      ] },

    { id: 'R7', t: 'Capodanno al tempio', at: ['open', 'after'], bg: 'tempio', outfit: 'kimono', bond: 15,
      ok: c => (c.today === '2026-12-31' && c.hour >= 18) || c.today === '2027-01-01',
      beats: [
        { lines: [
            "happy|Eccoti! Ti piace il kimono? Me l'ha prestato mia nonna. Giuro che mi sento elegante il doppio ma cammino alla metà della velocità.",
            "calm|(L'aria è gelida e le lanterne colorano di arancio la neve.) Qui la gente scrive un desiderio su una tavoletta di legno. Io ho appena appeso la mia. Tu cosa scriveresti?"
          ],
          ch: [
            { l: 'Passare ASD senza impazzire', tone: 'c', lines: ['wink|Classico e onesto! Il mio desiderio è... diciamo molto collegato al tuo.'] },
            { l: "Che quest'anno sia più leggero", tone: 't', lines: ['calm|Più leggero... sì. Lo sarà. Metà del peso me lo prendo io, promesso.'] }
          ] },
        { bg: 'fuochi', lines: [c => c.stage >= 3 ? [
          "shy|(Si ferma sotto il torii e si avvicina finché non senti il profumo del suo scialle. Ti prende una mano tra le sue.)",
          c.spicy ? "heated|{nick}, senti... quando mi stai così vicino non riesco a pensare a nessun esame. Ho voglia di tirarti sotto questo scialle e baciarti finché non ci manca il fiato." : "shy|{nick}, senti... c'è una cosa che mi gira in testa da giorni. Quando mi stai così vicino non riesco a pensare a nient'altro.",
          'love|Da quando studiamo insieme, io—',
          'surprised|(BOOM! Il cielo esplode d\'oro e di rosso.) ...I fuochi! È mezzanotte!',
          c.spicy ? 'heated|(Ti guarda con gli occhi accesi dalle scintille e si avvicina al tuo orecchio, a voce bassissima.) ...' : 'shy|(Ti guarda con le labbra socchiuse e gli occhi illuminati dalle scintille, poi si morde piano il labbro.) ...',
          "calm|Te lo dico dopo l'esame. Promesso. Altrimenti adesso ti bacio qui e non studiamo più fino a febbraio. Buon anno, {nick}."
        ] : ['happy|Guarda, i fuochi! È mezzanotte!', 'love|Sono davvero felice di essere qui con te, {nick}. Buon anno!']] }
      ],
      end: c => { if (c.stage >= 3) c.r.flags.promise = true; } },

    { id: 'R4', t: 'Vigilia al telefono', at: ['open', 'after'], bg: 'camera', outfit: 'felpa', bond: 15,
      ok: c => ((c.today === '2026-12-24' && c.hour >= 17) || c.today === '2026-12-25') && c.stage >= 1,
      beats: [
        { lines: [
            'happy|Pronto? Sono io! Non disturbo, vero? Con le feste in casa c\'è sempre caos...',
            "calm|Ho mangiato troppo panettone, sono sotto le coperte con la felpa O(1) e avevo proprio voglia di sentire la tua voce.",
            'normal|Ti ho preso un piccolo regalo, te lo do quando ci vediamo. E tu... hai pensato a qualcosa per me?'
          ],
          ch: [
            { l: 'Un quaderno con i ciliegi', tone: 't', set: { gift: 'quaderno' }, lines: ['love|Con i ciliegi?! Lo sai che li fotografo ogni primavera... te lo sei ricordat[o|a]. Non ci scriverò mai una brutta copia, giuro.'] },
            { l: 'Una tazza «O(1) matcha»', tone: 'c', set: { gift: 'tazza' }, lines: ['happy|Ahah! Accesso costante al matcha. È il regalo più nerd e più azzeccato che potessi ricevere.'] },
            { l: 'Due biglietti per una mostra di fotografia', tone: 't', set: { gift: 'mostra' }, lines: ['surprised|Due biglietti? Cioè... ci andiamo insieme?', "shy|Dopo l'esame. È un appuntamento? No, non rispondere. Lo decido io: sì, è un appuntamento."] }
          ] },
        { lines: [
            'calm|Senti, {nick}... ti volevo dire perché ho voluto aiutarti fin dal primo giorno.',
            "shy|L'anno scorso nessuno l'ha fatto con me, e non volevo che ti sentissi come mi sentivo io. Questa è una parte del perché.",
            c => c.stage >= 3
              ? "shy|L'altra parte... diciamo che stasera vorrei che non ci fosse un telefono in mezzo a noi due. Buon Natale, {nick}. Dormi bene."
              : "love|L'altra parte... te la dico un'altra volta. Buon Natale, {nick}. Dormi bene, eh."
          ] }
      ] },

    { id: 'R8', t: 'La presentazione', at: ['open', 'after'], bg: 'biblio', outfit: 'cardigan', bond: 15,
      ok: c => !!c.r.seen.R6 && c.r.seen.R6 < c.today && c.today >= '2027-01-03' && !c.passed,
      beats: [
        { lines: [
            'surprised|{nick}! {nick}! È andata! Ce l\'ho fatta!',
            'proud|La commissione ha fatto tre domande cattivissime e ho risposto a tutte. Senza bloccarmi. Neanche una volta!',
            c => c.flags.help === 'ridere' ? 'happy|A un certo punto ho pensato al pivot in tutù e mi è scappato un sorriso. Il relatore ha pensato che fossi sicurissima di me.'
              : c.flags.help === 'domande' ? 'wink|Le tue domande da commissario spietato erano molto peggio delle loro: ormai ero vaccinata.'
              : 'calm|Prima di entrare ho fatto due inspirazioni e una lunga espirazione. Esattamente come mi hai fatto fare tu.'
          ] },
        { lines: [
            'love|Vieni qui.',
            '(Ti butta le braccia al collo con tutta l\'adrenalina addosso. Senti il suo cuore che corre fortissimo contro il tuo. Alza il viso, rossa e senza fiato: le sue labbra sono a un soffio dalle tue...)',
            c => c.spicy ? 'heated|{nick}... sento il tuo respiro sulle labbra. Se mi baci adesso, ti giuro che non mi stacco più.' : 'shy|{nick}... sei troppo vicin[o|a]. Se non mi fermo adesso, non mi fermo più.'
          ],
          ch: [
            { l: 'La stringi ancora più forte e le baci la fronte', tone: 't', lines: [
              'shy|(Chiude gli occhi per un secondo e sospira contro il tuo collo.) ...Sei scorrett[o|a], lo sai?',
              "calm|Dopo l'esame. Ricordi? Io mantengo le promesse. Anche se mi stai rendendo difficilissimo aspettare."
            ] },
            { l: 'Le sussurri: «Conto i giorni anch\'io»', tone: 'c', lines: [
              'surprised|(Le sfugge un piccolo respiro sorpreso e diventa bordeaux fino alle orecchie.)',
              "shy|...Non dirmi queste cose in biblioteca! Adesso torna a studiare, prima che mandi all'aria tutte le nostre regole."
            ] }
          ] }
      ] },

    { id: 'R6', t: 'La sua paura', at: ['open', 'after'], bg: 'biblio', outfit: 'cardigan', bond: 15,
      /* finestra ampia: da Amica in poi, dal 29 dic fino a 2 giorni prima dell'esame, così non si perde mai per sbaglio */
      ok: c => c.stage >= 2 && c.today >= '2026-12-29' && c.today <= A.addDays(c.exam, -2) && !c.passed,
      beats: [
        { lines: [
            'worried|{nick}... posso chiederti un favore? Tra pochi giorni devo presentare il progetto della tesi davanti alla commissione.',
            'focus|(Apre il portatile sotto la lampada verde della biblioteca. Le mani le tremano appena sulla tastiera.) Ho preparato tutte le slide. Ma quando provo a parlare ad alta voce... guarda.',
            "worried|«Il mio progetto riguarda... ehm... l'ottimizzazione di...» Ecco. Mi si chiude la gola. Ogni singola volta."
          ],
          ch: [
            { l: 'Respiriamo insieme, come fai tu con me', tone: 't', set: { help: 'respiro' }, lines: [
              'calm|(Appoggia una mano sul petto e segue il tuo ritmo.) Due inspirazioni, una lunga espirazione... stai usando i miei trucchi contro di me.',
              "happy|Funziona davvero. Il cuore batte ancora forte, ma adesso è carica, non panico. Riprovo dall'inizio, guardando solo te."
            ] },
            { l: 'La fai ridere con una battuta assurda', tone: 'c', set: { help: 'ridere' }, lines: [
              "happy|Ahah! Smettila, non posso presentare la tesi immaginando il relatore con un pivot in tutù!",
              'calm|...Però mi hai appena tolto un macigno dalle spalle. Ok, riproviamo sul serio.'
            ] },
            { l: 'Le fai le domande più difficili da commissario', tone: 'c', set: { help: 'domande' }, lines: [
              'surprised|Modalità commissario spietato? Ok... ok. Chiedi pure, rispondo.',
              'proud|Ce l\'ho fatta! Non mi sono bloccata neanche una volta! Se reggo le tue domande, quelli veri sono una passeggiata.'
            ] }
          ] },
        { lines: ['love|Grazie, {nick}. Di solito sono sempre io quella che fa coraggio a te. Farsi salvare da te... è strano, e mi piace da impazzire.'] }
      ] },

    { id: 'R2', t: 'Il turno in biblioteca', at: ['open', 'after'], bg: 'biblio', outfit: 'cardigan', bond: 10,
      ok: c => c.stage >= 2,
      beats: [
        { lines: [
            'normal|Benvenut[o|a] nel mio regno! Il martedì e il giovedì faccio il turno qui in biblioteca. Con la lampada verde e il silenzio sembra quasi un rifugio segreto.',
            "calm|C'è una cosa che non ti ho mai detto. Io ASD l'ho passato... ma al secondo tentativo.",
            "teary|Al primo appello sono andata nel panico e ho consegnato in bianco l'esercizio sui grafi. Poi sono corsa in bagno e ho pianto per venti minuti."
          ],
          ch: [
            { l: "Anch'io ho una paura matta di fallire", tone: 't', lines: [
              'calm|Lo so. E non c\'è niente di cui vergognarsi: quella paura la conosco a memoria.',
              "love|La differenza è che tu non sei da sol[o|a] come lo ero io. Ci sono io qui accanto."
            ] },
            { l: 'Allora sei la prova vivente che si può fare', tone: 'c', lines: [
              'surprised|...Non l\'avevo mai vista così. Mi piace come ragioni.',
              'happy|Hai ragione: sono la prova vivente. E tu sarai la seconda, ci scommetto un matcha.'
            ] }
          ] },
        { lines: [
            'shy|Ecco perché ti ho voluto aiutare. Cioè... è uno dei motivi. Quello facile da dire ad alta voce.',
            'normal|Dai, torniamo ai libri prima che la bibliotecaria capo ci fulmini.'
          ] }
      ] },

    { id: 'R3b', t: 'Il conto del matcha', at: ['after'], bg: 'aula', bond: 8,
      ok: c => !!c.r.seen.R3 && c.r.seen.R3 < c.today,
      beats: c => c.flags.challenge === 'insieme' ? [
        { lines: [
            'happy|(Arriva al tavolo con due tazze calde di matcha.) Promessa mantenuta! Oggi niente sfide, solo squadra.',
            'calm|Sai che studiare fianco a fianco funziona molto meglio che gareggiare? Anche se un po\' di competizione non guasta mai.'
          ],
          ch: [
            { l: 'La prossima volta offro io, promesso', tone: 't', lines: ['love|Segnato! Non accetto rifiuti.'] },
            { l: 'Sì, ma solo perché avevi paura di perdere', tone: 'c', lines: ['pout|Ehi! Io gli heap li costruisco a occhi chiusi!', 'wink|...Ok, magari un po\' mi fa piacere che ci alleniamo insieme.'] }
          ] }
      ] : [
        { lines: [
            'wink|Ehi, {nick}! Giorno della resa dei conti: ieri abbiamo aperto la sfida degli esercizi. Allora, chi paga il matcha oggi?'
          ],
          ch: [
            { l: 'Ho vinto io, prepara il portafoglio', tone: 'c', set: { challengeRes: 'win' }, lines: [
              'surprised|Sul serio?! Fammi vedere quel quaderno... ok, ammetto la sconfitta con onore.',
              'happy|Un matcha pagato per [il vincitore|la vincitrice]! Ma la rivincita te la chiedo sui grafi.'
            ] },
            { l: 'Hai vinto tu, offro io con piacere', tone: 't', set: { challengeRes: 'lose' }, lines: [
              'proud|Ah! L\'esperienza della senpai vince ancora!',
              'shy|...Però ci sediamo al tavolino in fondo a berlo insieme, così non sembra una punizione.'
            ] },
            { l: 'Pareggio: ce lo offriamo a vicenda', tone: 't', set: { challengeRes: 'draw' }, lines: [
              'happy|Soluzione diplomatica approvata in O(1)! Due matcha e doppia pausa meritata.'
            ] }
          ] }
      ] },

    { id: 'R1', t: 'Un soprannome', at: ['after'], bg: 'aula', bond: 10,
      ok: c => c.stage >= 1,
      beats: [
        { lines: [
            "normal|Ehi, {name}... posso chiederti una cosa un po' stupida?",
            "shy|Studiamo insieme tutti i giorni e ti chiamo ancora per nome come all'appello del prof. Ti va se ti do un soprannome? Ho pensato a «Pivot» — perché intorno a te tutto si rimette in ordine."
          ],
          ch: [
            { l: 'Sì, «Pivot» mi piace', tone: 't', set: { nick: 'Pivot' }, lines: [
              'shy|...Detto ad alta voce suona più romantico di quanto avessi calcolato. Fai finta di niente!',
              'happy|Allora è ufficiale: da oggi sei Pivot.'
            ] },
            { l: 'Preferisco «Lambda»', tone: 'c', set: { nick: 'Lambda' }, lines: [
              'happy|«Lambda»! Compatto, elegante e un po\' misterioso. Mi piace ancora di più.',
              'wink|Aggiudicato: da oggi per me sei Lambda.'
            ] },
            { l: 'Solo se ne do uno anch\'io a te', tone: 'c', set: { nick: 'Pivot', askHerNick: true }, lines: [
              'surprised|Uno a me? Ok, giusto: patto equo. Come mi vuoi chiamare?'
            ] },
            { l: 'Mi piace come dici il mio nome', tone: 't', set: { nick: '' }, lines: [
              'shy|(Arrossisce di colpo.) Oh... ok. Non mi aspettavo questa risposta.',
              'love|Allora resto con {name}. Ma sappilo che da adesso lo dico con un tono diverso.'
            ] }
          ] },
        { if: c => !!c.flags.askHerNick,
          lines: ['wink|Dai, spara: come mi battezzi?'],
          ch: [
            { l: 'Senpai', tone: 'c', set: { herNick: 'Senpai' }, lines: ['shy|«Senpai»... ok, faccio finta di essere seria ma dentro sto facendo i salti.', 'happy|Senpai e Pivot. Sembriamo due algoritmi in coppia.'] },
            { l: 'Prof', tone: 'c', set: { herNick: 'Prof' }, lines: ['happy|«Prof»! Ma allora pretendo il massimo rispetto durante le sessioni, Pivot!', 'wink|Mi piace troppo.'] },
            { l: 'Hana-san', tone: 't', set: { herNick: 'Hana-san' }, lines: ['shy|Hana-san... suona dolcissimo detto da te. Ok, approvato!'] }
          ] },
        { lines: ['calm|Mi piace come suona. Buona giornata, {nick}.'] }
      ] },

    { id: 'R3', t: 'La sfida', at: ['after'], bg: 'aula', bond: 8,
      ok: c => c.stage >= 1 && c.today >= '2026-12-19',
      beats: [
        { lines: ['wink|Palestra degli esercizi aperta! Ti propongo una sfida.', 'focus|Domani, una sessione a testa sullo stesso argomento: chi risolve più esercizi vince. Chi perde offre il matcha.'],
          ch: [
            { l: 'Preparati a pagare', tone: 'c', set: { challenge: 'sfida' }, lines: ['happy|Ohh, che spavalderia! Mi piace.', 'wink|Attent[o|a] però: io gli heap li costruisco a occhi chiusi. In O(n), naturalmente. Domani tiriamo le somme!'] },
            { l: 'E se ci allenassimo insieme?', tone: 't', set: { challenge: 'insieme' }, lines: ['surprised|Insieme? Così non vale... cioè, vale. Anzi, è molto meglio.', 'love|Niente sfida, allora: ci alleniamo insieme. Il matcha però domani te lo porto lo stesso.'] }
          ] }
      ] },

    { id: 'R5', t: 'Prova generale', at: ['after'], bg: 'camera', outfit: 'felpa', bond: 12,
      ok: c => c.today >= '2026-12-28' && (c.last.mode === 'exam' || c.last.min >= 90),
      beats: [
        { lines: [
            'worried|Prova a tempo finita. Adesso tocca aspettare la correzione... la parte in cui lo stomaco fa le capriole.',
            "shy|(Si siede sul bordo della scrivania e allunga una mano verso la tua.) Posso tenerti la mano mentre controlli? È per la statistica, eh: riduce l'ansia del 37%.",
            'wink|Ok, il numero me lo sono inventato sul momento.'
          ],
          ch: [
            { l: 'Le stringi la mano e intrecci le dita', tone: 't', lines: [
              'love|(Le sue dita si chiudono subito intorno alle tue; il pollice ti sfiora piano la mano.) ...',
              "calm|Ecco. Qualunque punteggio esca, oggi hai retto una prova vera, lunga come quella d'esame. Questo conta più di tutto."
            ] },
            { l: 'Fonte? Voglio la bibliografia', tone: 'c', lines: [
              'happy|Fonte: Hana et al., 2026. Studio revisionato da me medesima, campione n = 2.',
              'shy|(Ti prende comunque la mano senza aspettare.) Dammi la mano e basta, {nick}.'
            ] }
          ] },
        { lines: ["normal|Domani si corregge con calma. Gli errori di oggi sono i punti dell'esame vero."] }
      ] },

    /* non ha un momento suo: parte dal pulsante «Dirle cosa provi» */
    { id: 'X1', t: 'Dirle cosa provi', at: [], bg: 'aula', bond: 5,
      ok: () => false,
      beats: [
        { lines: [
            'surprised|Aspetta... hai appena detto quello che penso che tu abbia detto?',
            c => c.spicy ? 'heated|(Si morde il labbro, guardandoti con un calore che toglie il fiato.) ...Anche io. E non hai idea di quanto mi faccia impazzire averti accanto ogni giorno e dovermi trattenere.' : 'shy|(Diventa rossa fino al collo e si copre la bocca con una mano.) ...Anche io. Da un bel po\'. E non hai idea di quanto faccia fatica a concentrarmi quando sei qui vicino.',
            "calm|Ma prima l'esame, {nick}. Se ci lasciamo andare adesso non apriamo più un libro nessuno dei due, lo so benissimo.",
            'love|(Ti sfiora la guancia con la punta delle dita, uno sguardo caldo e impaziente.) Promettimi che me lo richiedi appena esci da quell\'aula. Io non penserò ad altro.'
          ] }
      ],
      end: c => { c.r.flags.early = true; } }
  ];
  A.SCENE_BY = Object.fromEntries(A.STORY.map(s => [s.id, s]));

  /* ---------- appuntamenti interattivi: amici, ripasso, coppia ---------- */
  A.DATES = [
    { id: 'bar1', kind: 'amici', t: 'Matcha al bar', bg: 'bar', outfit: 'date', beats: [{ lines: [
      'happy|Due matcha, per favore! Uno per me e uno per la persona più costante che conosco.',
      c => c.ans.q_drink === 'caffè' || c.ans.q_drink === 'energy drink'
        ? `normal|Anzi, per te un ${c.ans.q_drink === 'caffè' ? 'caffè' : 'succo: niente energy drink con me'}. Me l'avevi detto tu.`
        : "calm|Hai fatto tutto l'obiettivo di oggi. Te lo sei meritat[o|a].",
      c => c.tone === 'c' ? 'wink|Non è un appuntamento, eh. È... rifornimento strategico.' : 'shy|Non è un appuntamento. È che... mi piace proprio stare qui con te.'
    ], ch: [
      { l: 'Sì sì, «rifornimento strategico»', tone: 'c', lines: ['pout|Ehi, non ridere! Ho detto che è strategico!', 'wink|...Però la schiuma sul naso te la pulisco io.'] },
      { l: 'Anche a me piace stare qui con te', tone: 't', lines: ['shy|(Abbassa lo sguardo nella tazza, sorridendo fino alle orecchie.) ...Bevi prima che si raffreddi, dai.'] }
    ] }] },

    { id: 'bar2', kind: 'amici', t: 'Tavolino nell\'angolo', bg: 'bar', outfit: 'date', beats: [{ lines: [
      'calm|Fuori piove e il tavolino nell\'angolo era libero. Sembra fatto apposta per noi.',
      c => c.stage >= 3
        ? 'shy|(Sotto il tavolo le vostre ginocchia si toccano. Hana sussulta appena, ma non sposta la gamba.) ...Fa caldo qui dentro, vero?'
        : 'happy|Un quarto d\'ora senza parlare di complessità o ricorrenze. Riusciamo a resistere?'
    ], ch: [
      { l: 'Non sposto il ginocchio nemmeno io', tone: 'c', if: c => c.stage >= 3, lines: ['shy|(Ti guarda dritt[o|a] negli occhi, le guance accese.) ...Stai giocando col fuoco, {nick}. Mi piace.'] },
      { l: 'Raccontami una cosa che non c\'entra con ASD', tone: 't', lines: ['happy|Allora: da piccola volevo fare la fotografa di viaggi. Poi ho scoperto che adoro anche capire come funzionano le cose dentro.'] },
      { l: 'Scommetto che la prima a citare un algoritmo sei tu', tone: 'c', lines: ['wink|Impossibile! Io ho una disciplina di ferro — cioè, O(1) di disciplina... ah, ho perso subito!'] }
    ] }] },

    { id: 'chiusura', kind: 'amici', t: 'Biblioteca dopo la chiusura', bg: 'biblio', outfit: 'cardigan', beats: [{ lines: [
      'normal|Ho le chiavi della biblioteca... tecnicamente non potrei restare dopo le otto. Vieni, ti faccio vedere la sezione dei libri vecchi.',
      "shy|C'è un'edizione del Cormen del 1990. Toccala piano.",
      c => c.stage >= 3
        ? 'shy|(Le vostre mani si sfiorano sulla stessa pagina. Lei si china vicino alla tua spalla; senti il suo respiro caldo vicino all\'orecchio.)'
        : 'happy|Due nerd in una biblioteca vuota sotto una sola lampada. È il mio posto felice.'
    ], ch: [
      { l: 'Le prendi piano la mano sulla pagina', tone: 't', lines: [c => c.stage >= 3 ? 'love|(Resta immobile un secondo, poi intreccia le dita alle tue.) ...Ok. Non stavo più leggendo da un pezzo.' : 'shy|Oh! Hai le mani fredde... tieni, le scaldiamo un secondo.'] },
      { l: '«Quindi siamo ufficialmente complici di effrazione»', tone: 'c', lines: ['wink|Shh! Se ci scopre la bibliotecaria capo diamo la colpa a Dijkstra.'] }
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
      { l: 'Restiamo ancora un po\', non ho sonno', tone: 't', lines: ['love|Sì... parliamo piano. Anche solo stare in silenzio sulla stessa chiamata mi basta.'] },
      { l: '«Cinque minuti» in notazione asintotica è O(infinito)', tone: 'c', lines: ['happy|(Ride piano nel microfono.) Ti odio quando hai ragione. Altri dieci minuti e poi basta!'] }
    ] }] },

    { id: 'parco', kind: 'amici', t: 'Passeggiata al parco', bg: 'sakura', beats: [{ lines: [
      'happy|Una passeggiata per staccare: il cervello consolida anche camminando.',
      'calm|Questo è il ciliegio che fotografo ogni aprile. Adesso è spoglio, ma guarda da vicino: ha già le gemme.',
      c => c.stage >= 4 ? "shy|Ad aprile ci torniamo insieme? ...E magari non solo per fotografare gli alberi. Fai finta che non l'abbia detto." : 'normal|Ad aprile te lo faccio vedere tutto rosa.'
    ], ch: [
      { l: 'Me lo segno già in calendario', tone: 't', lines: ['love|Promesso? Allora mi porto la macchina fotografica. E magari una foto la faccio a te.'] },
      { l: '«Fai finta che non l\'abbia detto» non funziona con me', tone: 'c', lines: ['shy|(Si nasconde metà faccia nella sciarpa.) ...Sapevo che non dovevo parlare!'] }
    ] }] },

    { id: 'omikuji', kind: 'amici', t: 'Di nuovo al tempio', bg: 'tempio', outfit: 'kimono', ok: c => c.today >= '2026-12-31' && c.today <= '2027-01-06', beats: [{ lines: [
      'calm|Siamo tornati al tempio. Di giorno, con la neve sui tetti, sembra un altro mondo.',
      "happy|Peschiamo l'omikuji, il biglietto della fortuna? ...«Grande fortuna»! E il tuo?"
    ], ch: [
      { l: '«Grande fortuna» anche il mio!', tone: 't', lines: ['love|Mi sa che persino il tempio fa il tifo per noi due.'] },
      { l: '«Piccola fortuna», ma in amore dice «imminente»', tone: 'c', lines: ['surprised|Ehi! Fammi vedere quel foglietto! ...', 'shy|...Ok, non me lo far vedere, sono già troppo rossa.'] }
    ] }] },

    { id: 'ripasso1', kind: 'ripasso', t: 'Ripassiamo insieme', bg: 'aula', beats: [{ lines: [
      'focus|Oggi era giorno di prova, quindi il nostro «appuntamento» è un ripasso leggero. Niente esercizi nuovi.',
      "normal|Dimmi tre cose che ti hanno dato filo da torcere nella prova. Solo tre. Domani le sistemiamo e diventano tre punti gratis."
    ], ch: [
      { l: 'Spiegamelo tu: con la tua voce lo capisco subito', tone: 't', lines: ['shy|Ah sì? Allora siediti più vicino che ti faccio lo schema sul foglio... e poi un matcha ce lo siamo guadagnati.'] },
      { l: 'Tre errori? Scommetto che domani li azzero tutti', tone: 'c', lines: ['wink|Così ti voglio! Aggressiv[o|a] sui grafi, zero pietà per Moodle.'] }
    ] }] },

    { id: 'ripasso2', kind: 'ripasso', t: 'Ripasso sul divano', bg: 'camera', outfit: 'felpa', beats: [{ lines: [
      'calm|Prova fatta. Adesso coperta, tisana e le tue flashcard, ma solo quelle leggere.',
      c => c.stage >= 4
        ? "shy|(Si appoggia alla tua spalla mentre legge le domande. Il suo profumo ti riempie la testa e le flashcard rallentano fino a fermarsi.) ...Scusa, qual era la domanda?"
        : 'happy|Io leggo la domanda, tu rispondi. Se sbagli niente penalità; se indovini, un biscotto.'
    ], ch: [
      { l: 'Posiamo le flashcard per cinque minuti', tone: 't', lines: [c => c.stage >= 4 ? 'love|(Appoggia la guancia contro la tua spalla e sospira.) ...Solo cinque minuti. Altrimenti non mi alzo più.' : 'calm|Approvato. Riposare insieme vale quanto ripassare.'] },
      { l: 'Se rispondo bene a tutte, voglio un premio migliore del biscotto', tone: 'c', lines: [c => c.stage >= 4 ? 'shy|(Si gira verso di te con un sorriso che scotta.) ...Dopo l\'esame mi ricorderai esattamente che premio vuoi.' : 'wink|Ambizios[o|a]! Allora preparati: adesso pesco le carte leggendarie.'] }
    ] }] },

    /* ---------- appuntamenti di coppia: romantici, passionali e sensuali ---------- */
    { id: 'c_bar', kind: 'coppia', t: 'Il nostro tavolino', bg: 'bar', outfit: 'date', beats: [{ lines: [
      'love|Il nostro tavolino. Il cameriere ormai ci guarda e sorride prima ancora che ordiniamo.',
      'wink|Stamattina mi ha chiesto se siamo fidanzati. Gli ho detto di sì e poi sono diventata viola per cinque minuti buoni.',
      'love|(Ti ruba un sorso di matcha, poi si sporge sul tavolino e ti bacia piano, lasciandoti il sapore dolce sulle labbra.)'
    ], ch: [
      { l: '«Torniamo a casa? Qui c\'è troppa gente»', tone: 'c', lines: ['shy|(Le si accendono gli occhi.) ...Bevi l\'ultimo sorso in fretta, allora.'] },
      { l: 'La baci di nuovo davanti a tutti', tone: 't', lines: ['love|(Ride contro le tue labbra.) Ok, adesso sono viola davvero. E non mi importa niente.'] }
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
            c => c.stage >= 3 ? 'heated|Mi sa che abbiamo perso tutti e due. Vieni qui e riscuoti il mio pegno.' : 'proud|Adesso il battito accelerato ce l\'abbiamo in due. Mi piace come ragioni.'
          ] },
          { l: '«Dimmi già qual è il tuo desiderio, Hana»', tone: 't', lines: [
            'heated|(Ti sfiora la guancia con la punta delle dita, la voce bassissima.) Che tu smetta di fare [il bravo studente|la brava studentessa|lo studente modello] per cinque minuti e mi guardi come stai facendo adesso.',
            'shy|...Ecco. Ho appena rovinato la mia stessa concentrazione per tutto domani.'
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

  /* ---------- domande del giorno: 0 leggere, 1 personali, 2 intime ---------- */
  const opt = (...l) => l;
  A.QUESTIONS = [
    { id: 'q_drink', lvl: 0, q: 'normal|Domanda del giorno! Tè o caffè quando studi?', opts: opt('tè', 'caffè', 'acqua e basta', 'energy drink'),
      reply: c => c.a === 'energy drink' ? 'worried|Energy drink?! Ok, lo segno. E ti tengo d\'occhio.' : 'happy|Segnato!',
      share: 'normal|Io senza matcha non funziono. Una volta ho provato il caffè prima di un esame e ho tremato per tre ore.' },
    { id: 'q_time', lvl: 0, q: 'normal|Studi meglio di mattina o di sera?', opts: opt('mattina', 'pomeriggio', 'sera', 'notte'),
      reply: c => c.a === 'notte' ? 'worried|Notte... Il sonno serve a fissare quello che studi, eh. Proviamo a spostare almeno una sessione prima?' : 'happy|Allora le sessioni importanti le mettiamo lì.',
      share: 'wink|Io sono un\'allodola: alle 7 sono già in biblioteca. Alle 22 invece sono un tostapane spento.' },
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
      reply: 'calm|Grazie per avermelo detto. Quando sarai stanc[o|a], te lo ricorderò.', share: 'wink|Io per un videogioco: volevo capire come facevano i nemici a trovarmi sempre. Era A*, ovviamente.' },
    { id: 'q_fear', lvl: 1, q: 'worried|Dell\'esame, cosa ti fa più paura?', opts: opt('lo scritto a tempo', "l'orale", 'bloccarmi', 'deludere qualcuno'),
      reply: c => c.a === 'bloccarmi' ? 'calm|Per il blocco c\'è lo svuota-preoccupazioni prima delle prove. Lo usiamo nei giorni di prova, va bene?' : c.a === "l'orale" ? 'normal|Per l\'orale le tre stelle degli argomenti: se lo sai spiegare a voce a me, lo sai spiegare a loro.' : 'calm|Lo alleniamo. Una cosa alla volta.',
      share: 'calm|Io avevo paura di deludere i miei. Poi ho scoperto che a loro importava molto meno del voto e molto più di me.' },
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
      share: 'wink|La mia? «Questa persona ha un piano di studio più ordinato del mio». Ero gelosa del tuo foglio di calcolo.' },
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
    { id: 'hana_slides', at: 'open', min: 2, cd: 7, ok: c => c.today >= '2026-12-21' && !c.r.seen.R8 && !c.passed, lines: ['worried|Sto rifacendo la quarta slide della mia tesi da due giorni... a volte anche chi fa la tutor si blocca.', 'calm|Vederti andare avanti comunque mi dà coraggio, sai?'] },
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
    { id: 'sp_couple_intense', at: 'open', spicy: true, couple: true, intense: true, w: 3, cd: 3, lines: ['heated|Stasera niente scuse e niente sonno precoce: finisci l\'obiettivo di oggi, poi sei interamente [mio|mia|mio].'] }
  ];
})();
