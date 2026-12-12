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
            { l: 'Male, ho paura di non averlo passato', tone: 't', serious: true, set: { exam: 'male' }, lines: [
              c => c.historyTone === 'c'
                ? "calm|Vieni qui. (Ti stringe forte un braccio.) Di solito ci scherzi sempre sopra, quindi se me lo dici così so quanto ti pesa. Un voto non cancella un mese di lavoro: io l'ho visto, giorno per giorno."
                : "calm|Vieni qui. (Ti stringe forte un braccio.) Un voto non cancella un mese di lavoro: io l'ho visto, giorno per giorno.",
              "normal|Se servirà, il prossimo appello lo spazziamo via insieme. Ma adesso non è di questo che ti voglio parlare."
            ] }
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
      ] : c.historyTone === 'c' ? [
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
            "calm|Stasera ripensavo al nostro primo giorno. Eri così tes[o|a]... e anch'io avevo paura di non essere abbastanza brava ad aiutarti.",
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
      ok: c => (c.today.slice(5) === '12-31' && c.hour >= 18) || c.today.slice(5) === '01-01',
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
      ok: c => ((c.today.slice(5) === '12-24' && c.hour >= 17) || c.today.slice(5) === '12-25') && c.stage >= 1,
      beats: [
        { lines: [
            'happy|Pronto? Sono io! Non disturbo, vero? Con le feste in casa c\'è sempre caos...',
            "calm|Ho mangiato troppo panettone, sono sotto le coperte con la felpa O(1) e avevo proprio voglia di sentire la tua voce.",
            'normal|Ti ho preso un piccolo regalo, te lo do quando ci vediamo. E tu... hai pensato a qualcosa per me?'
          ],
          ch: [
            { l: 'Un quaderno con i ciliegi', tone: 't', set: { gift: 'quaderno' }, lines: [
              'love|Con i ciliegi?! Lo sai che li fotografo ogni primavera... te lo sei ricordat[o|a]. Non ci scriverò mai una brutta copia, giuro.',
              'shy|Cosa dovrei scrivere sulla prima pagina, secondo te?'
            ], ch: [
              { l: 'La prima cosa che faremo dopo l\'esame', tone: 't', lines: ['love|Allora la lascio mezza vuota per adesso... e la riempiamo insieme appena esci da quell\'aula.'] },
              { l: 'Tutte le volte che ho avuto ragione sugli algoritmi', tone: 'c', lines: ['wink|Ahah, allora resterà quasi tutto bianco! ...Però una pagina te la concedo volentieri.'] }
            ] },
            { l: 'Una tazza «O(1) matcha»', tone: 'c', set: { gift: 'tazza' }, lines: [
              'happy|Ahah! Accesso costante al matcha. È il regalo più nerd e più azzeccato che potessi ricevere.',
              'wink|Secondo te se la porto in biblioteca al turno la bibliotecaria capo mi fa storie?'
            ], ch: [
              { l: 'Dille che è materiale didattico per la tesi', tone: 'c', lines: ['happy|Geniale! «Tazza O(1): supporto essenziale alla ricerca». Approvato!'] },
              { l: 'Portala pure: così pensi a me mentre fai il turno', tone: 't', lines: ['shy|...Come se avessi bisogno di una tazza per pensarti, {nick}. Ma la porto lo stesso.'] }
            ] },
            { l: 'Due biglietti per una mostra di fotografia', tone: 't', set: { gift: 'mostra' }, lines: [
              'surprised|Due biglietti? Cioè... ci andiamo insieme?',
              "shy|Dopo l'esame. È un appuntamento? No, non rispondere. Lo decido io: sì, è un appuntamento."
            ], ch: [
              { l: 'È un appuntamento vero: non accetto ripensamenti', tone: 't', lines: ['love|Segnato sul calendario col pennarello rosa. Non vedo l\'ora, davvero.'] },
              { l: 'Dipende: dopo la mostra dove mi porti?', tone: 'c', lines: ['wink|Oh, adesso fai pure richieste? ...Lasciati sorprendere, {nick}.'] }
            ] }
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
      ok: c => !!c.r.seen.R6 && c.r.seen.R6 < c.today && c.today >= A.milestone('2027-01-03') && !c.passed,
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
      ok: c => c.stage >= 2 && c.today >= A.milestone('2026-12-29') && c.today <= A.addDays(c.exam, -2) && !c.passed,
      beats: [
        { lines: [
            'worried|{nick}... posso chiederti un favore? Tra pochi giorni devo presentare il progetto della tesi davanti alla commissione.',
            'focus|(Apre il portatile sotto la lampada verde della biblioteca. Le mani le tremano appena sulla tastiera.) Ho preparato tutte le slide. Ma quando provo a parlare ad alta voce... guarda.',
            "worried|«Il mio progetto riguarda... ehm... l'ottimizzazione di...» Ecco. Mi si chiude la gola. Ogni singola volta."
          ],
          ch: [
            { l: 'Respiriamo insieme, come fai tu con me', tone: 't', set: { help: 'respiro' }, lines: [
              'calm|(Appoggia una mano sul petto e segue il tuo ritmo.) Due inspirazioni, una lunga espirazione... stai usando i miei trucchi contro di me.',
              "happy|Funziona davvero. Riprovo la prima frase guardando solo te: «Il mio progetto ottimizza le query dinamiche su grafi sparsi...» Com'è andata la voce stavolta?"
            ], ch: [
              { l: 'Ferma e sicura: si sente che ci credi davvero', tone: 't', lines: ['love|(Sorride sollevata.) Ok, allora mi basta immaginare che in prima fila ci sei tu.'] },
              { l: 'Perfetta: tieni quel mezzo secondo di pausa dopo il titolo', tone: 'c', lines: ['proud|Annotato in grassetto sulle slide! Con la tua regia non sbaglio più.'] }
            ] },
            { l: 'La fai ridere con una battuta assurda', tone: 'c', set: { help: 'ridere' }, lines: [
              "happy|Ahah! Smettila, non posso presentare la tesi immaginando il relatore con un pivot in tutù!",
              'calm|...Però mi hai appena tolto un macigno dalle spalle. Adesso sul serio: secondo te parto dal problema o subito dai risultati?'
            ], ch: [
              { l: 'Dal problema: agganci subito chi ascolta', tone: 'c', lines: ['focus|Hai ragione, così capiscono subito perché serviva inventare qualcosa di nuovo. Ripartiamo da lì!'] },
              { l: 'Dalla parte che ti entusiasma di più', tone: 't', lines: ['shy|Quando parlo della mia struttura ad albero dinamica mi si accendono gli occhi... sì, parto da quella!'] }
            ] },
            { l: 'Le fai le domande più difficili da commissario', tone: 'c', set: { help: 'domande' }, lines: [
              'surprised|Modalità commissario spietato? Ok... ok. Chiedi pure, rispondo.',
              'proud|Ce l\'ho fatta! Non mi sono bloccata neanche una volta! Dimmi una cosa: se mi chiedono i limiti del mio metodo, come la gioco?'
            ], ch: [
              { l: 'Dichiara tu il limite prima che te lo chiedano', tone: 'c', lines: ['happy|Mossa da scacchi! Glielo tolgo di bocca e mostro già come lo gestisco. Sei un genio!'] },
              { l: 'Rispondi con calma: conosci quel lavoro meglio di chiunque', tone: 't', lines: ['love|Hai ragione... ci ho lavorato mesi, lo so davvero. Grazie per avermelo ricordato.'] }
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
            { l: "Anch'io ho una paura matta di fallire", tone: 't', serious: true, lines: [
              c => c.historyTone === 'c'
                ? 'calm|Anche quando di solito ci scherzi sopra per alleggerire, so bene quanto pesa quella paura. Non c\'è niente di cui vergognarsi.'
                : 'calm|Lo so. E non c\'è niente di cui vergognarsi: quella paura la conosco a memoria.',
              "normal|Dimmi la verità: qual è la parte che ti mette più in ansia quando pensi all'appello?"
            ], ch: [
              { l: 'Restare con il foglio bianco sui grafi', tone: 't',
                promise: c => ({ id: 'graphs_review', what: 'Fare insieme uno schema anti-panico sui grafi', at: 'after', afterDay: A.addDays(c.today, 1), topic: 'graph' }),
                lines: [
                  'love|Allora facciamo un patto: domani alla pausa costruiamo insieme uno schema anti-panico sui grafi, passo per passo.',
                  'calm|La differenza rispetto a me l\'anno scorso è che tu non sei da sol[o|a]. Ci sono io qui accanto.'
                ] },
              { l: 'Non riuscire a dimostrare quanto ho studiato', tone: 't',
                lines: [
                  'calm|Quella è la paura più ingiusta di tutte, lo so bene.',
                  'love|Per questo ci alleniamo a spiegarlo a voce qui, senza voti in mezzo. Ci sono io accanto a te.'
                ] }
            ] },
            { l: 'Allora sei la prova vivente che si può fare', tone: 'c', lines: [
              'surprised|...Non l\'avevo mai vista così. Mi piace come ragioni.',
              'wink|Vuoi mettere alla prova la tua teoria con una scommessa da biblioteca?'
            ], ch: [
              { l: 'Ci sto: se passo i grafi offri tu il matcha', tone: 'c',
                promise: c => ({ id: 'graphs_review', what: 'Sfida lampo sui grafi con matcha in palio', at: 'after', afterDay: A.addDays(c.today, 1), topic: 'graph' }),
                lines: ['happy|Segnato sul quaderno! Domani alla pausa vediamo chi conosce meglio BFS e Dijkstra.'] },
              { l: 'Solo se stavolta mi racconti come hai superato il secondo appello', tone: 't',
                lines: [
                  'calm|Ho smesso di studiare da sola fino alle tre e ho iniziato a disegnare gli alberi a mano, uno al giorno.',
                  'happy|Esattamente il metodo che stiamo facendo insieme adesso. E tu sarai la seconda prova vivente!'
                ] }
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
      ok: c => c.stage >= 1 && c.today >= A.milestone('2026-12-19'),
      beats: [
        { lines: ['wink|Palestra degli esercizi aperta! Ti propongo una sfida.', 'focus|Domani, una sessione a testa sullo stesso argomento: chi risolve più esercizi vince. Chi perde offre il matcha.'],
          ch: [
            { l: 'Preparati a pagare', tone: 'c', set: { challenge: 'sfida' }, lines: [
              'happy|Ohh, che spavalderia! Mi piace.',
              'wink|Attent[o|a] però: io gli heap li costruisco a occhi chiusi, in O(n). Su che terreno vuoi giocare domani?'
            ], ch: [
              { l: 'Alberi e rotazioni: ti sfido in casa tua', tone: 'c',
                promise: c => ({ id: 'challenge_duel', what: 'Sfida di esercizi su alberi e rotazioni con matcha in palio', at: 'after', afterDay: A.addDays(c.today, 1), topic: 'tree' }),
                lines: ['proud|Coraggios[o|a]! Alberi e rotazioni contro di me? Domani tiro fuori la penna rossa!'] },
              { l: 'Grafi e cammini minimi: zero sconti', tone: 'c',
                promise: c => ({ id: 'challenge_duel', what: 'Sfida di esercizi sui grafi con matcha in palio', at: 'after', afterDay: A.addDays(c.today, 1), topic: 'graph' }),
                lines: ['wink|Sfida sui grafi accettata! Preparati a vedere un Dijkstra da manuale domani.'] }
            ] },
            { l: 'E se ci allenassimo insieme?', tone: 't', set: { challenge: 'insieme' }, lines: [
              'surprised|Insieme? Così non vale... cioè, vale. Anzi, è molto meglio.',
              'calm|Allora il matcha domani te lo porto lo stesso. Come preferisci organizzare la sessione in coppia?'
            ], ch: [
              { l: 'Un esercizio a testa spiegandocelo a voce', tone: 't',
                promise: c => ({ id: 'study_team', what: 'Allenarci insieme spiegandoci un esercizio a testa a voce', at: 'after', afterDay: A.addDays(c.today, 1) }),
                lines: ['love|Il mio metodo preferito: spiegare a voce fissa tutto il doppio. Affare fatto!'] },
              { l: 'Stesso esercizio in parallelo e poi confronto', tone: 'c',
                promise: c => ({ id: 'study_team', what: 'Fare lo stesso esercizio in parallelo e confrontare le soluzioni', at: 'after', afterDay: A.addDays(c.today, 1) }),
                lines: ['happy|Così vediamo subito due modi diversi di ragionare sullo stesso problema. A domani, squadra!'] }
            ] }
          ] }
      ] },

    { id: 'R5', t: 'Prova generale', at: ['after'], bg: 'camera', outfit: 'felpa', bond: 12,
      ok: c => c.today >= A.milestone('2026-12-28') && (c.last.mode === 'exam' || c.last.min >= 90),
      beats: [
        { lines: [
            'worried|Prova a tempo finita. Adesso tocca aspettare la correzione... la parte in cui lo stomaco fa le capriole.',
            "shy|(Si siede sul bordo della scrivania e allunga una mano verso la tua.) Posso tenerti la mano mentre controlli? È per la statistica, eh: riduce l'ansia del 37%.",
            'wink|Ok, il numero me lo sono inventato sul momento.'
          ],
          ch: [
            { l: 'Le stringi la mano e intrecci le dita', tone: 't', lines: [
              'love|(Le sue dita si chiudono subito intorno alle tue; il pollice ti sfiora piano la mano.) ...',
              "calm|Ecco. Qualunque punteggio esca, oggi hai retto una prova vera. Vuoi guardare subito gli errori o aspettare domani?"
            ], ch: [
              { l: 'Aspettiamo domani a mente fresca', tone: 't', lines: ['happy|Scelta da professionista. Adesso si stacca e si respira.'] },
              { l: 'Guardiamo solo l\'esercizio che mi è riuscito meglio', tone: 't', lines: ['love|Geniale: partire da quello che ha funzionato toglie subito il veleno all\'ansia.'] }
            ] },
            { l: 'Fonte? Voglio la bibliografia', tone: 'c', lines: [
              'happy|Fonte: Hana et al., 2026. Studio revisionato da me medesima, campione n = 2.',
              'shy|(Ti prende comunque la mano senza aspettare.) E il campione n = 2 cosa dice: ha funzionato almeno un po\'?'
            ], ch: [
              { l: 'Dati confermati: ansia dimezzata in O(1)', tone: 'c', lines: ['wink|Pubblichiamo subito il paper! E il campione va replicato anche dopo l\'esame, per rigore scientifico.'] },
              { l: 'Sì... averti accanto mi ha davvero calmat[o|a]', tone: 't', lines: ['love|(Ti stringe un po\' più forte.) Allora non la tolgo finché non scende del tutto il battito.'] }
            ] },
            { l: 'Questa prova mi ha pesato davvero', tone: 't', serious: true, lines: [
              c => c.historyTone === 'c'
                ? 'calm|(Smette subito di scherzare e ti guarda con tutta la serietà che ha.) Di solito con me ci ridi sopra... quindi se me lo dici così, ti ascolto sul serio.'
                : 'calm|(Abbassa il quaderno e ti stringe piano entrambe le mani.) Grazie per non aver fatto finta che vada tutto bene.',
              'normal|Dimmi cosa ti aiuta di più adesso: sfogarti due minuti senza parlare di voti, oppure chiudere tutto e rendere più leggera anche domani?'
            ], ch: [
              { l: 'Sfogarmi due minuti senza parlare di voti', tone: 't', lines: [
                'calm|Sono tutta orecchie. Non correggo, non faccio schemi, non parlo di punteggi. Ci sono solo io qui con te.'
              ] },
              { l: 'Chiudiamo tutto e teniamo leggera anche domani', tone: 't',
                promise: c => ({ id: 'light_day', what: 'Tenere la giornata leggera senza inseguire la perfezione', at: 'open', afterDay: A.addDays(c.today, 1) }),
                lines: [
                  'love|Patto firmato. Per oggi il computer si spegne, e domani mattina partiamo piano senza forzare. Te lo ricordo io.'
                ] }
            ] }
          ] },
        { lines: [c => c.seriousToday ? "calm|Stasera solo riposo vero, {nick}. Domani si vede con tutta la calma del mondo." : "normal|Domani si corregge con calma. Gli errori di oggi sono i punti dell'esame vero."] }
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

    { id: 'omikuji', kind: 'amici', t: 'Di nuovo al tempio', bg: 'tempio', outfit: 'kimono', ok: c => (c.today.slice(5) === '12-31' || c.today.slice(5) <= '01-06'), beats: [{ lines: [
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

  /* ---------- scene delle promesse: mantenere, cambiare idea o rimandare ---------- */
  /* Il quesito controlla un concetto. Solo chi studia conferma la soluzione
     dell'esercizio originale. Il testo libero resta nel dialogo in textContent. */
  A.exerciseScene = (item, p) => {
    const { e, i, j } = item, exam = A.S.exams[i];
    const cards = A.cardsFor(e.topicId).map(id => A.CARDS.find(x => x.id === id));
    const task = e.task.replace(/[|{}\[\]]/g, ' ').replace(/\s+/g,' ').trim();
    const card = cards.find(c => task.toLowerCase().includes(c.n.toLowerCase())) || cards[0];
    const [question, answer] = e.topicId === 'a19'
      ? ['Tra Prim e Kruskal, quale fa crescere un solo albero?', 'Prim estende un solo albero. Kruskal unisce componenti diverse di una foresta.']
      : [card.q, card.a];
    const when = exam.day === A.addDays(A.today(),-1) ? 'Ieri' : 'Il ' + A.fmtD(exam.day);
    const later = { l: 'Rimandiamo a domani', exercise: { i, j, e, action: 'later' },
      resolvePromise: p && { id: p.id, status: 'postponed', days: 1 },
      lines: ['calm|Va bene, lo teniamo per domani.'] };
    const rate = solved => ({
      l: solved ? 'Ho rifatto anche l’esercizio e torna' : 'Vorrei riprovarlo domani',
      exercise: { i, j, e, action: solved ? 'solved' : 'retry' },
      resolvePromise: p && { id: p.id, status: 'kept', outcome: 'ripasso svolto insieme' },
      bond: p ? 5 : 0,
      lines: [solved ? 'proud|Segnato! Hai collegato la regola al tuo esercizio.' : 'calm|Abbiamo fatto un passo. Domani ripartiamo da qui.']
    });
    return { t: 'Un esercizio con Hana', beats: [{
      lines: [`normal|{nick}, ${when.toLowerCase()} hai annotato «${task}». Ti va di riprenderlo insieme?`,
        'focus|' + question + ' Prova a rispondere a voce.'],
      ch: [{ l: 'Ho risposto, confrontiamo', lines: ['happy|' + answer,
        'normal|Ora riprova il tuo esercizio. Come va?'], ch: [rate(true), rate(false), later] }, later]
    }] };
  };

  A.PROMISE_SCENES = {
    avl_teach: (p, c) => ({
      t: 'La promessa sugli AVL',
      bg: 'aula',
      beats: [{
        lines: [
          `happy|Ehi {nick}! Ricordi la nostra promessa? «${p.what}».`,
          p.status === 'postponed'
            ? 'calm|L\'avevamo rimandata: ho tenuto qui il foglio con lo schema a frecce. La facciamo adesso o preferisci cambiare piano?'
            : 'focus|Ho già preparato un foglio bianco e due penne colorate per le rotazioni. Ci mettiamo cinque minuti adesso?'
        ],
        ch: [
          { l: 'Sì, spiegameli adesso!', tone: 't',
            lines: [
              'happy|Perfetto! Guarda: freccia sinistra-destra significa sempre «prima gira il figlio, poi gira la radice».',
              'normal|Proviamo un caso veloce: se inserisco un nodo nel sottoalbero sinistro del figlio destro, cosa fai per prima cosa?'
            ], ch: [
              { l: 'Rotazione a destra sul figlio, poi a sinistra sulla radice', tone: 'c', set: { avlMastered: true }, bond: 5, resolvePromise: { id: p.id, status: 'kept', outcome: 'risposta data insieme' },
                lines: ['proud|Centro pieno! L\'hai visto subito senza esitare. Promessa mantenuta e tre punti d\'esame già in tasca!'] },
              { l: 'Me lo fai rivedere con il disegnino?', tone: 't', resolvePromise: { id: p.id, status: 'postponed', days: 1 },
                lines: ['calm|(Si sporge vicino a te e disegna le due frecce piano piano.) Eccolo qui: prima raddrizzi il gomito, poi ruoti in alto. Adesso è tuo!'] }
            ] },
          { l: 'Cambiamo idea: oggi preferisco i grafi', tone: 'c', bond: 3, resolvePromise: { id: p.id, status: 'changed', outcome: 'spostato sui grafi' },
            lines: [
              'normal|Cambiare argomento quando la testa chiama altro è una scelta intelligente, non una sconfitta.',
              'wink|Metto via gli AVL e teniamo freschi i grafi: segno anche questo cambio di rotta nel mio quaderno!'
            ] },
          { l: 'Rimandiamo alla prossima pausa', tone: 't', resolvePromise: { id: p.id, status: 'postponed', days: 1, at: 'after', outcome: 'rimandata' },
            lines: ['calm|Nessuna fretta: tengo il foglio degli AVL nella cartellina fino a domani. Riposa la testa adesso.'] }
        ]
      }]
    }),
    time_plan: p => ({
      t: 'Il patto sul tempo',
      bg: 'aula',
      beats: [{
        lines: [
          `focus|Ehi {nick}, ti ricordi il nostro patto sul tempo? «${p.what}».`,
          'normal|Com\'è andata con il ritmo? Vuoi metterlo in pratica adesso o cambiamo strategia?'
        ],
        ch: [
          { l: 'L\'ho provato e ha funzionato!', tone: 'c', bond: 5, resolvePromise: { id: p.id, status: 'kept', outcome: 'ritmo migliorato' },
            lines: ['proud|Fantastico! Vedi che il problema non era non sapere le cose, ma solo il modo di attaccare il foglio?', 'happy|Ce lo teniamo come regola fissa fino all\'esame!'] },
          { l: 'Ho cambiato metodo: mi trovo meglio andando per blocchi', tone: 'c', bond: 3, resolvePromise: { id: p.id, status: 'changed', outcome: 'metodo a blocchi' },
            lines: ['happy|Ancora meglio! Quando trovi un trucco tuo vale il doppio di uno mio. Promessa aggiornata col tuo metodo!'] },
          { l: 'Rimandiamo a domani, oggi sono stanc[o|a]', tone: 't', resolvePromise: { id: p.id, status: 'postponed', days: 1, outcome: 'rimandata' },
            lines: ['calm|Giusto così: la gestione del tempo si allena a mente lucida. Ne riparliamo domani.'] }
        ]
      }]
    }),
    thesis_pitch: p => ({
      t: 'Cinque minuti per la tesi di Hana',
      bg: 'biblio', outfit: 'cardigan',
      beats: [{
        lines: [
          'shy|Ehi {nick}... eccoci alla pausa che avevamo promesso per la mia presentazione di tesi!',
          'worried|Ho tagliato due frasi ridondanti proprio mentre studiavi. Hai ancora quei cinque minuti per sentirmi?'
        ],
        ch: [
          { l: 'Certo! Vai, ti ascolto', tone: 't', bond: 5,
            set: c => ({ thesisHelp: 'listen', thesisHelpDay: c.today }),
            resolvePromise: { id: p.id, status: 'kept', outcome: 'ascoltata in pausa' },
            lines: [
              'focus|(Prende fiato e attacca con voce ferma.) «Il mio lavoro analizza come ridurre il costo medio delle query dinamiche su grafi sparsi...»',
              'happy|...Sono arrivata in fondo alla prima slide senza impappinarmi! Mantenere questa promessa mi ha tolto un peso enorme.'
            ] },
          { l: 'Facciamo meglio: ti interrogo da commissario', tone: 'c', bond: 5,
            set: c => ({ thesisHelp: 'examiner', thesisHelpDay: c.today }),
            resolvePromise: { id: p.id, status: 'kept', outcome: 'simulazione commissario' },
            lines: [
              'surprised|Cambio di ruolo a sorpresa? Ok, ci sto: spara la domanda più cattiva!',
              'proud|(Risponde d\'un fiato, poi ride sollevata.) Sai che mi è servito tantissimo? Adesso la commissione vera mi fa molta meno paura.'
            ] },
          { l: 'Scusa, oggi cambiamo piano: riposiamoci e basta', tone: 't', bond: 2,
            resolvePromise: { id: p.id, status: 'changed', outcome: 'pausa di riposo insieme' },
            lines: ['calm|(Chiude il portatile con un sorriso sincero.) Hai ragione, siamo cotti entrambi. Stasera stacchiamo e la mia tesi aspetta.'] },
          { l: 'Rimandiamo a domani', tone: 't', resolvePromise: { id: p.id, status: 'postponed', days: 1, at: 'after', outcome: 'rimandata' },
            lines: ['normal|Nessun problema, davvero! Me la ripasso una volta da sola e domani te la faccio sentire meglio.'] }
        ]
      }]
    }),
    company_break: p => ({
      t: 'La pausa senza libri',
      bg: 'bar', outfit: 'date',
      beats: [{
        lines: [
          'calm|Ciao {nick}. Ieri mi avevi detto che avevi bisogno solo di compagnia, e io avevo promesso di controllare come stai prima di parlare di studio.',
          'normal|Come gira la testa oggi?'
        ],
        ch: [
          { l: 'Molto meglio: restiamo cinque minuti così e poi partiamo', tone: 't', bond: 4, resolvePromise: { id: p.id, status: 'kept', outcome: 'pausa serena' },
            lines: ['love|Sono felicissima di sentirtelo dire. Un respiro tranquillo insieme e poi facciamo una sessione leggera.'] },
          { l: 'Oggi mi sento carichissim[o|a], saltiamo la pausa e studiamo!', tone: 'c', bond: 3, resolvePromise: { id: p.id, status: 'changed', outcome: 'partiti subito' },
            lines: ['happy|Adoro questo cambio di marcia! Allora teniamo la pausa da parte come premio per dopo.'] },
          { l: 'Ancora un po\' giù: rimandiamo le chiacchiere a domani', tone: 't', resolvePromise: { id: p.id, status: 'postponed', days: 1, at: 'open', outcome: 'rimandata' },
            lines: ['calm|Va benissimo. Nessun obbligo di parlare: io resto qui tranquilla, anche solo per 5 minuti se ti va.'] }
        ]
      }]
    }),
    matcha_try: p => ({
      t: 'La prova del matcha',
      bg: 'bar', outfit: 'date',
      beats: [{
        lines: [
          'wink|Allora {nick}: promessa sul tavolo! Mi avevi detto che avresti assaggiato il mio matcha amaro.',
          'happy|La tazza è calda e pronta. Che fai, mantieni la parola o diserti verso il caffè?'
        ],
        ch: [
          { l: 'Lo assaggio davvero... ok, non è male!', tone: 't', bond: 4, set: { tasteDrink: 'matcha_convert' }, resolvePromise: { id: p.id, status: 'kept', outcome: 'matcha approvato' },
            lines: ['happy|VITTORIA! Lo sapevo che serviva solo quello preparato bene e non la bustina del supermercato!'] },
          { l: 'L\'ho assaggiato ma cambio bandiera: viva il caffè!', tone: 'c', bond: 3, set: { tasteDrink: 'coffee_rival' }, resolvePromise: { id: p.id, status: 'changed', outcome: 'resto team caffè' },
            lines: ['pout|Tragico... ma almeno hai avuto il coraggio di provarlo! Restiamo rivali giurati di tazza.'] },
          { l: 'Rimandiamo a domani, oggi non mi sento coraggios[o|a]', tone: 'c', resolvePromise: { id: p.id, status: 'postponed', days: 1, outcome: 'rimandata' },
            lines: ['wink|Ahah, accetto la tregua temporanea! Domani però non scappi.'] }
        ]
      }]
    }),
    graphs_review: p => ({
      t: 'Lo schema sui grafi',
      bg: 'biblio', outfit: 'cardigan',
      beats: [{
        lines: [
          `focus|Ehi {nick}! Ho tenuto pronto il foglio per la nostra promessa: «${p.what}».`,
          'normal|Ho riassunto BFS, DFS, Dijkstra e Kruskal in quattro righe pulite. Ci buttiamo cinque minuti adesso o cambi programma?'
        ],
        ch: [
          { l: 'Sì, facciamolo adesso!', tone: 't',
            lines: [
              'happy|Grande! Regola d\'oro: senza pesi è BFS; pesi positivi è Dijkstra; se ci sono pesi negativi scatta Bellman-Ford.',
              'focus|Test fulmineo: per trovare se un grafo orientato ha un ciclo, usi BFS o DFS?'
            ], ch: [
              { l: 'DFS cercando archi all\'indietro!', tone: 'c', bond: 5, resolvePromise: { id: p.id, status: 'kept', outcome: 'risposta data insieme' }, lines: ['proud|Esatto! Archi all\'indietro nella ricorsione. Il foglio bianco sui grafi è ufficialmente sconfitto!'] },
              { l: 'Me lo segno accanto a DFS così non lo scordo più', tone: 't', resolvePromise: { id: p.id, status: 'postponed', days: 1 }, lines: ['calm|Bravissim[o|a]: scriverlo a mano con le tue parole lo fissa dieci volte meglio.'] }
            ] },
          { l: 'Oggi preferisco ripassare un altro capitolo', tone: 'c', bond: 3, resolvePromise: { id: p.id, status: 'changed', outcome: 'spostato su altro argomento' },
            lines: ['normal|Nessun problema: i grafi non scappano. Seguire l\'argomento che senti più urgente oggi è la mossa giusta.'] },
          { l: 'Rimandiamo a domani', tone: 't', resolvePromise: { id: p.id, status: 'postponed', days: 1, at: 'after', outcome: 'rimandata' },
            lines: ['calm|Perfetto: infilo lo schema dei grafi nella tua cartellina per domani.'] }
        ]
      }]
    }),
    light_day: p => ({
      t: 'Una giornata più leggera',
      bg: 'camera', outfit: 'felpa',
      beats: [{
        lines: [
          `calm|Buongiorno {nick}. Mi sono ricordata la nostra promessa: «${p.what}».`,
          'normal|Prima di guardare qualsiasi numero o obiettivo: oggi come ti senti davvero?'
        ],
        ch: [
          { l: 'Mantengo il patto: oggi andiamo piano, passi piccoli', tone: 't', serious: true, bond: 4, resolvePromise: { id: p.id, status: 'kept', outcome: 'ritmo leggero rispettato' },
            lines: ['love|Bravissim[o|a]. Anche solo 15 minuti sereni valgono oro oggi: niente fretta e nessuna pressione.'] },
          { l: 'Oggi mi sento riposat[o|a], torniamo pure al ritmo normale!', tone: 'c', bond: 3, resolvePromise: { id: p.id, status: 'changed', outcome: 'ritmo normale ripreso' },
            lines: ['happy|Che bello sentirtelo dire! Allora togliamo il freno a mano, ma se ti stanchi fai un fischio subito.'] },
          { l: 'Rimandiamo a domani il check-in, oggi vado a sensazione', tone: 't', resolvePromise: { id: p.id, status: 'postponed', days: 1, at: 'open', outcome: 'rimandata' },
            lines: ['calm|Va benissimo: fidati del tuo ritmo e io ti seguo.'] }
        ]
      }]
    }),
    challenge_duel: p => ({
      t: 'La sfida del matcha',
      bg: 'aula',
      beats: [{
        lines: [
          `wink|Resa dei conti, {nick}! Avevamo promesso: «${p.what}».`,
          'focus|Ho una domanda lampo pronta sul tavolo. Giochiamo adesso, cambiamo patto in squadra, o spostiamo a domani?'
        ],
        ch: [
          { l: 'Spara la domanda: vinco io!', tone: 'c', bond: 5, resolvePromise: { id: p.id, status: 'kept', outcome: 'sfida disputata' },
            lines: [
              'focus|Pront[o|a]? In un grafo pesato con archi tutti positivi, qual è la complessità di Dijkstra con heap binario?'
            ], ch: [
              { l: 'O((V + E) log V)!', tone: 'c', lines: ['surprised|...Ok, risposta impeccabile in mezzo secondo. Il matcha lo offro io con onore!'] },
              { l: 'O(V²), ma con l\'heap si abbassa a O((V + E) log V)', tone: 't', lines: ['proud|Addirittura entrambe le versioni! Pareggio di classe: due matcha al bar appena stacchiamo!'] }
            ] },
          { l: 'Cambiamo idea: niente gara, studiamo in squadra', tone: 't', bond: 3, resolvePromise: { id: p.id, status: 'changed', outcome: 'trasformata in studio in coppia' },
            lines: ['love|Sai che sotto sotto speravo dicessi questo? Molto meglio collaborare che fare a gara.'] },
          { l: 'Rimandiamo a domani', tone: 'c', resolvePromise: { id: p.id, status: 'postponed', days: 1, at: 'after', outcome: 'rimandata' },
            lines: ['wink|Ti do un giorno extra di allenamento! Domani non faccio sconti, eh.'] }
        ]
      }]
    }),
    study_team: p => ({
      t: 'Allenamento di squadra',
      bg: 'aula',
      beats: [{
        lines: [
          `happy|Ehi squadra! Eccoci al nostro patto: «${p.what}».`,
          'normal|Vuoi che proviamo un mini-scambio a voce adesso o preferisci cambiare piano oggi?'
        ],
        ch: [
          { l: 'Sì, partiamo subito insieme!', tone: 't', bond: 5, resolvePromise: { id: p.id, status: 'kept', outcome: 'sessione di squadra fatta' },
            lines: [
              'proud|Adoro lavorare così! Spiegami in una frase perché una Tabella Hash può degradare a O(n): io poi ti faccio l\'esempio degli alberi.',
              'happy|Ecco, detta così è limpidissima. Squadra imbattibile!'
            ] },
          { l: 'Oggi preferisco ripassare in silenzio da sol[o|a]', tone: 'c', bond: 3, resolvePromise: { id: p.id, status: 'changed', outcome: 'studio individuale scelto' },
            lines: ['calm|Giustissimo: a volte serve silenzio puro per sedimentare. Io resto accanto a te senza disturbare.'] },
          { l: 'Rimandiamo alla prossima pausa', tone: 't', resolvePromise: { id: p.id, status: 'postponed', days: 1, at: 'after', outcome: 'rimandata' },
            lines: ['happy|Nessun problema: teniamo l\'allenamento in coppia pronto per domani!'] }
        ]
      }]
    }),
    anti_block: p => ({
      t: 'Il rituale anti-blocco',
      bg: 'biblio', outfit: 'cardigan',
      beats: [{
        lines: [
          'calm|Ehi {nick}, ti ricordi che avevamo promesso di preparare il nostro rituale anti-blocco prima delle prove?',
          'normal|Sono tre passi da 60 secondi: 1) due respiri lunghi, 2) cerchi la domanda più familiare, 3) scrivi solo l\'idea in italiano prima delle formule. Lo proviamo insieme adesso?'
        ],
        ch: [
          { l: 'Sì, fissiamolo insieme adesso', tone: 't', bond: 5, resolvePromise: { id: p.id, status: 'kept', outcome: 'rituale anti-blocco pronto' },
            lines: [
              'love|(Ti guarda tranquilla.) Respira... scegli il punto d\'attacco... scrivi l\'idea a parole tue.',
              'proud|Adesso non entri più in aula a mani nude: hai una procedura collaudata anche se arriva il panico.'
            ] },
          { l: 'Ho già un mio trucco diverso, uso quello', tone: 'c', bond: 3, resolvePromise: { id: p.id, status: 'changed', outcome: 'trucco personale adottato' },
            lines: ['happy|Ancora meglio! Un rituale cucito addosso a te funziona sempre il doppio.'] },
          { l: 'Rimandiamo a domani', tone: 't', resolvePromise: { id: p.id, status: 'postponed', days: 1, at: 'after', outcome: 'rimandata' },
            lines: ['calm|Con calma: lo riprendiamo domani quando sei più fresc[o|a].'] }
        ]
      }]
    }),
    matcha_celebrate: p => ({
      t: 'Matcha senza zaino',
      bg: 'bar', outfit: 'date',
      beats: [{
        lines: [
          'happy|Ehi {nick}! Ricordi cosa ci eravamo promessi al bar? «Tornare al bar per un matcha senza libri né timer»!',
          'shy|Oggi lo zaino lo lasciamo giù per dieci minuti e ci prendiamo questa pausa sul serio?'
        ],
        ch: [
          { l: 'Sì, dieci minuti tutti nostri', tone: 't', bond: 5, resolvePromise: { id: p.id, status: 'kept', outcome: 'pausa al bar senza libri' },
            lines: ['love|(Solleva la tazza sorridendo.) Al nostro tavolino nell\'angolo, senza nemmeno un esercizio in vista. Mi ci voleva proprio.'] },
          { l: 'Cambiamo posto: meglio due passi all\'aria aperta', tone: 'c', bond: 3, resolvePromise: { id: p.id, status: 'changed', outcome: 'passeggiata al posto del bar' },
            lines: ['happy|Bell\'idea! Prendiamo le tazze d\'asporto e camminiamo un po\' al fresco.'] },
          { l: 'Rimandiamo a domani', tone: 't', resolvePromise: { id: p.id, status: 'postponed', days: 1, at: 'open', outcome: 'rimandata' },
            lines: ['calm|Il nostro tavolino ci aspetta anche domani. Promessa ancora viva!'] }
        ]
      }]
    }),
    late_night_date: (p, c) => ({
      t: 'La serata promessa',
      bg: 'camera', outfit: c && c.spicy ? 'night' : 'felpa',
      beats: [{
        lines: [
          c && c.spicy
            ? 'heated|(Le lucine calde sono accese e i libri sono già chiusi sullo scaffale.) Ti ricordi la nostra promessa di ieri, {nick}?'
            : 'calm|(I libri sono chiusi sulla scrivania e la lampada calda illumina la stanza.) Ti ricordi la serata tranquilla che ci eravamo promessi?',
          c && c.spicy
            ? 'heated|Ho mantenuto la mia parte: niente appunti e porta chiusa. Adesso dimmi se mantieni la tua.'
            : 'shy|Vuoi prenderti questa pausa adesso o preferisci rimandare?'
        ],
        ch: [
          { l: 'Promessa mantenuta: adesso chiudiamo il mondo fuori', tone: 'c', bond: 5, resolvePromise: { id: p.id, status: 'kept', outcome: 'serata tutta nostra' },
            lines: [c2 => c2.spicy
              ? 'heated|(Ti attira vicino con un sorriso che scotta.) Finalmente smetti di fare [il diligente|la diligente|chi studia sempre]. Stasera siamo solo noi.'
              : 'love|(Ti sorride piano e si siede accanto a te.) Niente fretta e niente timer: solo noi due per un po\'.'] },
          { l: 'Cambiamo ritmo: stasera mi va solo di chiacchierare tranquilli', tone: 't', bond: 3, resolvePromise: { id: p.id, status: 'changed', outcome: 'chiacchierata rilassata' },
            lines: ['calm|(Ti fa posto accanto a sé con un sorriso morbido.) Mi piace moltissimo anche così. Parliamo senza pensieri.'] },
          { l: 'Rimandiamo a domani sera', tone: 't', resolvePromise: { id: p.id, status: 'postponed', days: 1, at: 'after', outcome: 'rimandata' },
            lines: ['shy|Va bene... ma domani sera non accetto altre scuse, {nick}.'] }
        ]
      }]
    })
  };

  /* ---------- iniziative di Hana: reciprocità quotidiana, gusti e piccoli disaccordi ---------- */
  A.INITIATIVES = [
    {
      id: 'I_thesis_rehearsal', t: 'Cinque minuti per la mia tesi?', initiative: true,
      at: ['open', 'after'], min: 1, h: [17, 24], bg: 'biblio', outfit: 'cardigan', bond: 6,
      ok: c => !c.passed && !c.r.seen.R8 && (c.s.stats.sessions >= 1 || c.stage >= 1),
      beats: [{
        lines: [
          'worried|Ehi {nick}... so che stavi pensando al tuo ripasso, ma posso chiederti un favore fuori programma?',
          'shy|Ho solo cinque minuti liberi prima che chiudano le aule e dovrei provare ad alta voce l\'inizio della mia presentazione di tesi. Da sola davanti allo specchio mi inceppo sempre.'
        ],
        ch: [
          { l: 'Ti ascolto subito', tone: 't',
            set: c => ({ thesisHelp: 'listen', thesisHelpDay: c.today }),
            lines: [
              'happy|Grazie davvero! Ok, respiro... «Buongiorno alla commissione. Il mio lavoro affronta il bilanciamento dinamico su grafi sparsi in tempo quasi lineare...»',
              'worried|(Si ferma e ti guarda un po\' tesa.) Dimmi la verità: sono partita troppo veloce o il filo si capiva?'
            ], ch: [
              { l: 'Chiarissima: fai solo una pausa dopo la prima frase', tone: 't',
                lines: ['love|(Segna subito una riga rossa sugli appunti.) Pausa dopo il titolo... sì, cambia completamente il respiro! Grazie {nick}.'] },
              { l: 'Un filo rapida all\'inizio, ma poi sei diventata sicurissima', tone: 'c',
                lines: ['shy|Ah, mi hai sgamata! I primi dieci secondi ho sempre il cuore in gola, poi parto. Me lo ricorderò la prossima volta!'] }
            ] },
          { l: 'Ti faccio da commissario', tone: 'c',
            set: c => ({ thesisHelp: 'examiner', thesisHelpDay: c.today }),
            lines: [
              'surprised|Subito in modalità commissione?! ...Ok, mi piace. Fammi pure sudare, così quella vera sembra facile.',
              'focus|(Espone l\'attacco con determinazione e poi incrocia le braccia.) Ecco. Spara la domanda più scomoda che hai.'
            ], ch: [
              { l: '«Perché non basta una struttura standard più semplice?»', tone: 'c',
                lines: ['proud|Ottima domanda! Perché sui grafi dinamici ricostruire da zero costa O(V+E) a ogni aggiornamento, mentre qui ammortizziamo il costo! ...Ehi, l\'ho detta senza tremare!'] },
              { l: '«E nel caso peggiore quanto regge davvero?»', tone: 'c',
                lines: ['happy|Nel caso peggiore resta logaritmica sul grado massimo, con costante bassa in pratica! ...Ok, mi hai appena dato una botta di fiducia incredibile.'] }
            ] },
          { l: 'Vediamoci alla prossima pausa', tone: 't',
            set: c => ({ thesisHelp: 'later', thesisHelpDay: c.today }),
            promise: c => ({ id: 'thesis_pitch', what: 'Ascoltare cinque minuti dell\'inizio della tesi di Hana', at: 'after', afterDay: c.today }),
            lines: [
              'calm|Giusto! Prima la tua sessione, non voglio spezzarti il ritmo.',
              'happy|Allora ce la segniamo come promessa per la prossima pausa: cinque minuti giusti giusti e poi torniamo ai libri!'
            ] }
        ]
      }]
    },
    {
      id: 'I_taste_drink', t: 'Matcha amaro contro tutto il resto', initiative: true,
      at: ['open', 'after'], min: 1, bg: 'bar', outfit: 'date', bond: 4,
      ok: c => (c.s.stats.sessions >= 2 || !!c.ans.q_drink),
      beats: [{
        lines: [
          'proud|Devo mettere una cosa in chiaro una volta per tutte, {nick}: il matcha amaro senza zucchero è oggettivamente la bevanda migliore per studiare algoritmi.',
          c => c.ans.q_drink === 'caffè'
            ? 'wink|Lo so che hai detto di preferire il caffè, ma il caffè ti dà un picco e poi ti crolla. Difendi la tua posizione!'
            : 'normal|Niente sciroppi, niente tachicardia. Dimmi la verità: sei con me o siamo su due fronti opposti?'
        ],
        ch: [
          { l: 'Il caffè batte il matcha 10 a 0', tone: 'c', set: { tasteDrink: 'coffee_rival' },
            lines: [
              'pout|Dieci a zero?! Questa è una dichiarazione di guerra accademica!',
              'wink|Però mi piace quando non mi dai ragione solo per farmi contenta. Allora cosa beviamo se usciamo insieme?'
            ], ch: [
              { l: 'Ognuno difende la sua tazza allo stesso tavolo', tone: 'c',
                lines: ['happy|Tregua onorevole accettata! Caffè contro matcha, ma allo stesso tavolino nell\'angolo.'] },
              { l: 'Ti porto io un caffè fatto bene e vediamo se cambi idea', tone: 't',
                lines: ['shy|...Se me lo prepari tu potrei persino fare un\'eccezione e assaggiarlo. Ma solo un sorso!'] }
            ] },
          { l: 'Ammettilo: il matcha amaro sa di prato', tone: 'c', set: { tasteDrink: 'matcha_truce' },
            lines: [
              'surprised|Di prato?! Ehi, quello che hai bevuto tu era sicuramente una polverina triste da distributore!',
              'pout|Non ti perdono finché non ne provi uno vero... o almeno finché non ammetti che ha un bel colore.'
            ], ch: [
              { l: 'Ok, il colore verde è stupendo — come i tuoi occhi', tone: 't',
                lines: ['shy|(Diventa rossa di colpo e nasconde la faccia dietro la tazza.) ...Colpo bassissimo, {nick}! Tregua forzata!'] },
              { l: 'Allora la prossima volta lo provo davvero, promesso', tone: 'c',
                promise: c => ({ id: 'matcha_try', what: 'Assaggiare il vero matcha amaro di Hana', at: 'open', afterDay: A.addDays(c.today, 1) }),
                lines: ['happy|Presa in parola! Domani ti porto quello buono e voglio il verdetto onesto.'] }
            ] },
          { l: 'Mi hai incuriosit[o|a]: la prossima volta lo provo', tone: 't', set: { tasteDrink: 'matcha_convert' },
            promise: c => ({ id: 'matcha_try', what: 'Assaggiare il vero matcha amaro di Hana', at: 'open', afterDay: A.addDays(c.today, 1) }),
            lines: [
              'happy|Sì! Sapevo di poterti convincere con argomenti solidi.',
              'love|Me lo segno come promessa per domani: ti faccio preparare il migliore del bar.'
            ] }
        ]
      }]
    },
    {
      id: 'I_taste_ds', t: 'AVL contro Alberi Rosso-Neri', initiative: true,
      at: ['after'], min: 1, bg: 'aula', bond: 4,
      ok: c => c.s.stats.sessions >= 3 || (c.s.topics.a08 || 0) >= 1,
      beats: [{
        lines: [
          'focus|Confessione da informatica pura durante la pausa: per me gli alberi AVL sono dieci volte più eleganti degli Alberi Rosso-Neri.',
          'pout|I Rosso-Neri hanno mille casi di ricolorazione e sembrano sempre un compromesso. Dimmi che non sei team Rosso-Neri!'
        ],
        ch: [
          { l: 'Team Rosso-Neri: meno rotazioni in inserimento!', tone: 'c', set: { tasteDs: 'rb' },
            lines: [
              'surprised|Oh! Mi rispondi pure con la complessità ammortizzata delle rotazioni?',
              'wink|Ok, rispetto l\'avversari[o|a]. Ma in ricerca pura gli AVL restano più bassi, e su questo non cedo di un millimetro!'
            ], ch: [
              { l: 'Dipende dal workload: in scrittura vinco io', tone: 'c', lines: ['happy|Ahah, mi stai proprio piacendo quando mi tieni testa così! Pareggio tecnico, per oggi.'] },
              { l: 'Va bene, ti lascio gli AVL se mi aiuti coi grafi', tone: 't', lines: ['love|Scambio equissimo. Insieme copriamo tutto il programma!'] }
            ] },
          { l: 'Team Tabelle Hash: O(1) medio e chiudo il libro', tone: 'c', set: { tasteDs: 'hash' },
            lines: [
              'happy|Ahah! Pragmatismo puro! Però se ti chiedono l\'ordinamento o il successore che fai?',
              'wink|Ammetti che ogni tanto un bell\'albero bilanciato ti salva la vita!'
            ], ch: [
              { l: 'Solo quando me lo spieghi tu', tone: 't', lines: ['shy|...Ecco, adesso ho perso il filo della discussione tecnica. Hai vinto tu!'] },
              { l: 'Ordino dopo, intanto ho risparmiato fatica!', tone: 'c', lines: ['pout|Sei incorreggibile... però mi hai fatta ridere, quindi te la passo.'] }
            ] },
          { l: 'Team AVL anch\'io: puliti e leggibili', tone: 't', set: { tasteDs: 'avl' },
            lines: [
              'happy|Finalmente qualcuno con buon gusto algoritmico!',
              'proud|Quando una struttura è chiara da disegnare a mano significa che è fatta bene. Squadra perfetta!'
            ] }
        ]
      }]
    },
    {
      id: 'I_hana_break', t: 'Stasera decido io la pausa', initiative: true,
      at: ['after'], min: 2, bg: 'camera', outfit: 'felpa', bond: 5,
      ok: c => (c.last.min || 0) >= 20,
      beats: [{
        lines: [
          'happy|Sessione chiusa! E stavolta non ti chiedo «cosa vuoi fare»: la pausa la scelgo io.',
          'wink|Ho voglia di staccare davvero cinque minuti. Ti va una sfida lampo di 30 secondi oppure preferisci raccontarmi com\'è andata la tua giornata fuori da ASD?'
        ],
        ch: [
          { l: 'Raccontiamoci la giornata, zero algoritmi', tone: 't',
            lines: [
              'calm|Sì, mi mancava parlare del resto del mondo. Comincio io: oggi ho perso l\'autobus per cinque secondi ma in compenso ho visto un tramonto pazzesco.',
              'love|E a te? Qual è stata una piccola cosa bella di oggi?'
            ], ch: [
              { l: 'Senza dubbio questo momento con te', tone: 't', lines: ['shy|(Sorride piano, lo sguardo caldo.) ...Sei sempre capace di sorprendermi, {nick}.'] },
              { l: 'Aver chiuso questa sessione senza rimandare', tone: 'c', lines: ['proud|E fai bene a esserne fier[o|a]! È una vittoria vera.'] }
            ] },
          { l: 'Vai di sfida lampo!', tone: 'c',
            lines: [
              'focus|Pront[o|a]? Hai un array quasi ordinato con al massimo 3 inversioni: Insertion Sort o Merge Sort?',
              'wink|Tre... due... uno!'
            ], ch: [
              { l: 'Insertion Sort: quasi lineare in O(n)!', tone: 'c', lines: ['proud|BOOM! Perfetto, lineare su array quasi ordinati! Hai i riflessi caldissimi oggi.'] },
              { l: 'Merge Sort, vado sul sicuro in O(n log n)', tone: 't', lines: ['happy|Prudente e corretto! Su quasi ordinati però Insertion Sort vola in O(n): ecco un trucco gratis per l\'orale!'] }
            ] },
          { l: 'Adesso vorrei restare sul pezzo, recuperiamo domani', tone: 't',
            promise: c => ({ id: 'company_break', what: 'Recuperare la pausa chiacchiere decisa da Hana', at: 'open', afterDay: A.addDays(c.today, 1) }),
            lines: ['calm|Rispetto assoluto per il tuo flusso! Me la segno per domani, così non ci scappa.'] }
        ]
      }]
    },
    {
      id: 'I_heavy_check', t: 'Come la stai reggendo davvero?', initiative: true,
      at: ['open', 'after'], min: 1, bg: 'camera', outfit: 'felpa', bond: 5,
      ok: c => c.s.stats.sessions >= 3,
      beats: [{
        lines: [
          'calm|Ehi {nick}, fermiamoci trenta secondi prima di pensare ai grafi o al timer.',
          'normal|Non la risposta automatica da «tutto ok»: oggi come la stai reggendo davvero tutta questa preparazione?'
        ],
        ch: [
          { l: 'Questa cosa oggi mi pesa davvero', tone: 't', serious: true,
            set: c => ({ heavyDay: c.today }),
            lines: [
              c => c.historyTone === 'c'
                ? 'calm|(Smette subito di sorridere per scherzo e ti guarda con tutta la serietà che ha.) Di solito con me ci ridi sopra... quindi se oggi mi dici che ti pesa, metto via tutto e ti ascolto sul serio.'
                : 'calm|(Chiude subito gli appunti e si avvicina di un passo.) Grazie per avermelo detto senza maschere. Oggi non devi dimostrare niente a nessuno.',
              'normal|Dimmi cosa ti serve adesso per respirare un po\': rallentiamo il passo oggi, vuoi solo sfogarti, oppure preferisci che ti strappi una risata?'
            ], ch: [
              { l: 'Rallentiamo oggi: un passo piccolo e zero pressioni', tone: 't',
                promise: c => ({ id: 'light_day', what: 'Tenere la giornata leggera con passi piccoli', at: 'open', afterDay: A.addDays(c.today, 1) }),
                lines: ['love|Accordo chiuso. Oggi vale qualsiasi passo minuscolo, e domani mattina ricontrollo come stai prima di aprire qualsiasi libro.'] },
              { l: 'Mi serviva solo dirlo ad alta voce senza minimizzare', tone: 't',
                lines: ['calm|Sono felice che tu l\'abbia fatto con me. Resta qui un minuto a respirare: quando sei pront[o|a], decidi tu il prossimo passo.'] },
              { l: 'Adesso però fammi una battuta o scoppio davvero', tone: 'c',
                lines: ['wink|Subito: un albero binario entra in un bar e il barista gli chiede «perché così sbilanciato oggi?»... Ok, pessima, ma almeno ti ho fatt[o|a] alzare gli occhi al cielo!'] }
            ] },
          { l: 'Un po\' di stanchezza c\'è, ma reggo il passo', tone: 't',
            lines: [
              'happy|Onestà perfetta: riconoscere la stanchezza prima di bruciarsi è la vera abilità da esame.',
              'normal|Preferisci una sessione corta adesso o una pausa breve prima di ripartire?'
            ], ch: [
              { l: 'Sessione corta e mirata', tone: 'c', lines: ['proud|15 o 25 minuti puliti valgono più di due ore a vuoto. Ci sto!'] },
              { l: 'Cinque minuti di respiro e poi via', tone: 't', lines: ['calm|Ottima scelta. Un sorso d\'acqua, spalle giù, e si riparte con calma.'] }
            ] },
          { l: 'Alla grande: oggi gli algoritmi tremano', tone: 'c',
            lines: [
              'happy|Ecco la carica che mi piace! Ma giurami che se domani cambia il vento me lo dici lo stesso, eh.',
              'wink|Allora, quale argomento smontiamo per primo?'
            ], ch: [
              { l: 'Quello che mi spaventa di più, subito', tone: 'c', lines: ['proud|Coraggio da capolista! Attaccarlo a mente fresca è il colpo migliore.'] },
              { l: 'Parto da uno che so bene per scaldarmi', tone: 't', lines: ['happy|Strategia furbissima: prendi slancio e poi il resto scende da solo!'] }
            ] }
        ]
      }]
    },
    {
      id: 'I_taste_study', t: 'Silenzio, pioggia o musica?', initiative: true,
      at: ['open', 'after'], min: 1, bg: 'biblio', outfit: 'cardigan', bond: 4,
      ok: c => c.s.stats.sessions >= 4 || !!c.ans.q_music,
      beats: [{
        lines: [
          'normal|Piccolo dibattito da tavolo di studio, {nick}: per me l\'atmosfera perfetta è rumore di pioggia leggera e luce calda della lampada.',
          'wink|Il silenzio assoluto da tomba mi fa sentire ogni ticchettio dell\'orologio, e la musica con le parole mi fa scrivere il ritornello dentro il codice! Tu da che parte stai?'
        ],
        ch: [
          { l: 'Silenzio assoluto: zero distrazioni', tone: 'c', set: { tasteStudy: 'silence' },
            lines: [
              'surprised|Silenzio totale?! Con te non posso nemmeno far cliccare la penna a scatto allora!',
              'wink|Però ammetto che quando studi così sembri in modalità laser. Come fai a non farti distrarre dai pensieri?'
            ], ch: [
              { l: 'Scrivo subito su carta prima che scappino', tone: 't', lines: ['happy|Furbo! Carta e penna battono sempre il rimuginare in silenzio.'] },
              { l: 'Mi concentro così tanto che sparisce il resto', tone: 'c', lines: ['pout|Un po\' ti invidio... ma guai se fai sparire anche me quando ti porto il matcha!'] }
            ] },
          { l: 'Musica in cuffia tutta la vita!', tone: 'c', set: { tasteStudy: 'music' },
            lines: [
              'pout|Ribelle! Non ci credo che riesci a dimostrare un teorema con la batteria nelle orecchie!',
              'happy|Ma sono curiosa: che genere tieni di sottofondo quando devi spingere forte?'
            ], ch: [
              { l: 'Colonne sonore epiche o lo-fi strumentale', tone: 't', lines: ['love|Ok, così ritiro metà delle proteste: studiare i grafi con una colonna sonora epica è effettivamente geniale!'] },
              { l: 'Quello che capita, basta che dia ritmo', tone: 'c', lines: ['wink|Anima caotica! Un giorno mi fai sentire la tua playlist e faccio io il test scientifico.'] }
            ] },
          { l: 'Pioggia e luce calda: stavolta siamo d\'accordo!', tone: 't', set: { tasteStudy: 'rain' },
            lines: [
              'happy|Sì! Finalmente un punto su cui non litighiamo!',
              'calm|Pioggia sui vetri, due tazze calde e zero fretta... dovremmo brevettare questa combinazione.'
            ], ch: [
              { l: 'È ufficialmente l\'atmosfera del nostro angolo', tone: 't', lines: ['love|«Il nostro angolo»... mi piace tantissimo come suona, {nick}.'] },
              { l: 'Solo perché oggi non voglio discutere sul matcha', tone: 'c', lines: ['wink|Tregua apprezzatissima! Sul matcha però la discussione resta aperta!'] }
            ] }
        ]
      }]
    },
    {
      id: 'I_spicy_tease', t: 'Cinque minuti senza fare la tutor', initiative: true,
      at: ['after'], min: 1, bg: 'camera', outfit: c => c.stage >= 2 ? 'night' : 'date', bond: 5,
      ok: c => c.spicy && (c.last.min || 0) >= 15,
      beats: [{
        fx: 'warm',
        lines: [
          'heated|(Chiude il tuo quaderno con due dita e si siede proprio davanti a te, uno sguardo acceso che non ha nulla di accademico.)',
          'heated|Basta fare la tutor diligente per cinque minuti, {nick}. Ti ho guardat[o|a] concentrarti per tutta la sessione e adesso voglio tutta la tua attenzione su di me.'
        ],
        ch: [
          { l: 'Hai già tutta la mia attenzione, avvicinati', tone: 'c',
            lines: [
              'heated|(Sorride piano, scivolando abbastanza vicina da farti sentire il calore del suo respiro.) Mi piace quando non perdi tempo in giri di parole.',
              'proud|Dimmi: la prossima volta chiudiamo i libri prima e ci prendiamo una serata vera?'
            ], ch: [
              { l: 'Promesso: domani sera niente appunti, solo noi', tone: 'c',
                promise: c => ({ id: 'late_night_date', what: 'Chiudere presto i libri per una serata senza filtri con Hana', at: 'after', afterDay: A.addDays(c.today, 1) }),
                lines: ['heated|Pres[o|a] in parola, {nick}. Domani sera non mi accontento di cinque minuti.'] },
              { l: 'Non serve aspettare domani per farti arrossire adesso', tone: 'c',
                lines: ['heated|(Le sfugge un respiro caldo mentre ti stringe il polso.) ...Sei pericolos[o|a] quando smetti di studiare.'] }
            ] },
          { l: 'Mi distrai apposta per mettermi alla prova, vero?', tone: 't',
            lines: [
              'heated|(Ti sfiora la guancia ridendo piano.) E se ti dicessi che non è una prova, ma solo che mi fai venire voglia di tenerti vicin[o|a]?',
              'shy|Preferisci che resti qui così altri due minuti o che torni al mio posto da brava ragazza?'
            ], ch: [
              { l: 'Resta esattamente dove sei', tone: 't',
                lines: ['heated|(Si appoggia contro di te con un sorriso caldissimo.) Ottima risposta, {nick}.'] },
              { l: 'Torna al tuo posto... ma domani sera ti voglio tutta per me', tone: 'c',
                promise: c => ({ id: 'late_night_date', what: 'Serata solo per noi due appena finito il focus', at: 'after', afterDay: A.addDays(c.today, 1) }),
                lines: ['heated|Affare fatto. Me lo segno come promessa e inizio già a contare le ore.'] }
            ] }
        ]
      }]
    }
  ];
})();
