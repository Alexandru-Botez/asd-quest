/* ASD Quest — scene principali della storia con Hana (AQ.STORY, AQ.SCENE_BY). Vedi js/types.js per StoryScene. */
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
      /* festività reale (31 dic / 1° gen) + finestra di recupero per il 6° appello (2 gen – 3 feb 2027) da Confidente così non si perde flags.promise */
      ok: c => (c.today.slice(5) === '12-31' && c.hour >= 18) || c.today.slice(5) === '01-01' || (c.today >= '2027-01-16' && c.today <= '2027-01-28' && c.stage >= 3 && !c.passed),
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
      /* festività reale (24–25 dic) + finestra di recupero per il 6° appello (2–12 gen 2027) così non si perdono regalo e filo di R11 */
      ok: c => (((c.today.slice(5) === '12-24' && c.hour >= 17) || c.today.slice(5) === '12-25') || (c.today >= '2027-01-02' && c.today <= '2027-01-12' && !c.passed)) && c.stage >= 1,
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
      ok: c => !!c.r.seen.R6 && c.r.seen.R6 < c.today && c.today >= A.milestone('2027-01-21') && !c.passed,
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
      /* finestra ampia: da Amica in poi, dal 15 gen fino a 2 giorni prima dell'esame, così non si perde mai per sbaglio */
      ok: c => c.stage >= 2 && c.today >= A.milestone('2027-01-15') && c.today <= A.addDays(c.exam, -2) && !c.passed,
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
      ok: c => c.stage >= 1 && c.today >= A.milestone('2027-01-04'),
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
      ok: c => c.today >= A.milestone('2027-01-14') && (c.last.mode === 'exam' || c.last.min >= 90),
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
})();
