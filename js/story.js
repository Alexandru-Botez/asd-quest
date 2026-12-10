/* ASD Quest — la storia con Hana: scene, appuntamenti, domande del giorno, eventi casuali.
   Ogni battuta è "espressione|testo". Una battuta può essere una funzione del contesto c
   (c.stage, c.tone 'c'/'t', c.flags, c.ans, c.couple, c.hour, c.today, c.exam...).
   Una scelta ha: l (etichetta), tone ('c' complice / 't' tenero), set (segni da salvare), lines. */
window.AQ = window.AQ || {};
(function () {
  const A = AQ;

  /* ---------- scene della storia, in ordine di priorità ---------- */
  A.STORY = [
    { id: 'R10', t: "All'uscita", at: ['open', 'after'], bg: 'sakura', outfit: 'cardigan', bond: 20,
      ok: c => c.passed,
      beats: [
        { lines: ["surprised|{nick}! Sei uscit[o|a]! Allora... com'è andata?"],
          ch: [
            { l: 'Bene, credo', set: { exam: 'bene' }, lines: ['happy|Lo sapevo! Lo sapevo!'] },
            { l: 'Non lo so', set: { exam: 'boh' }, lines: ["calm|È normale non saperlo. Vuol dire che hai dato tutto quello che avevi."] },
            { l: 'Male', set: { exam: 'male' }, lines: ["calm|Vieni qui. Un voto non cancella un mese di lavoro: io l'ho visto, giorno per giorno.", "normal|Se serve, il prossimo appello lo prepariamo insieme. Ma adesso non è di questo che ti voglio parlare."] }
          ] },
        { lines: [
            c => c.flags.early ? "shy|Ti ricordi quando hai provato a dirmi cosa provavi, e io ti ho fermat[o|a]? Mi avevi promesso di richiedermelo dopo. Ma stavolta lo dico prima io."
              : c.flags.promise ? "shy|A Capodanno ti avevo promesso una cosa. E io le promesse le mantengo."
              : "shy|C'è una cosa che mi tengo dentro da un po'. Se non la dico adesso, non la dico più.",
            "love|{nick}... mi piaci. Non come compagn[o|a] di studio. Mi piaci e basta. Da un bel po', credo.",
            "shy|Ecco. L'ho detto. Adesso puoi anche dire qualcosa, eh."],
          ch: [
            { l: 'Anche tu mi piaci', tone: 't', set: { answer: 'si' }, lines: ['love|...Davvero?', "happy|Ok. Ok! Non so cosa si fa adesso. Nei libri di ASD non c'è scritto.", 'love|Domani usciamo. Un appuntamento vero. Il primo.'] },
            { l: 'Ci ho messo meno di te a capirlo', tone: 'c', set: { answer: 'si' }, lines: ['surprised|Cosa?! E non mi hai detto niente?!', 'pout|Mi hai lasciata soffrire per settimane con le frasi a metà...', 'love|...Domani usciamo. Appuntamento vero. E paghi tu, per punizione.'] },
            { l: 'Ti voglio bene, ma come amica', set: { answer: 'no' }, lines: ['calm|...Ok. Grazie per essere sincer[o|a]. Davvero.', 'normal|Mi fa un po\' male, non ti dirò di no. Ma preferisco mille volte la verità.', "happy|E sai una cosa? Resti la persona con cui preferisco studiare. Questo non cambia."] }
          ] }
      ],
      chain: c => c.flags.answer === 'no' ? 'R12' : null },

    { id: 'R11', t: 'Primo appuntamento', at: ['open'], bg: 'sakura', outfit: 'cardigan', bond: 20,
      ok: c => c.flags.answer === 'si' && c.r.seen.R10 && c.r.seen.R10 < c.today,
      beats: [
        { lines: ["happy|Eccoti! Sei puntuale. Ok, sono un po' nervosa. Tantissimo nervosa.", "calm|Il parco d'inverno è bello lo stesso, no? Tra qualche mese qui sarà tutto rosa. Ti ci porto.", 'shy|Possiamo... camminare tenendoci per mano? Senza scuse statistiche, stavolta.'] },
        { lines: ['love|(Camminate piano. A un certo punto Hana si ferma, si alza in punta di piedi e ti bacia. Breve, un po\' goffo, bellissimo.)', "shy|...Era da Capodanno che ci pensavo.", 'happy|E adesso? Dove andiamo?'],
          ch: [
            { l: 'Al bar, per il matcha', tone: 't', lines: ["love|Il tavolino nell'angolo, dove abbiamo fatto il primo ripasso. Perfetto."] },
            { l: 'Dove vuoi, ma prima ti bacio di nuovo', tone: 'c', lines: ['surprised|Ah sì? ...', 'love|(Stavolta è meno goffo. Molto meno.)', 'wink|Programma approvato.'] }
          ] }
      ],
      chain: () => 'R12' },

    { id: 'R12', t: 'Epilogo', at: ['open'], bg: 'camera', outfit: 'felpa', bond: 10,
      ok: c => (c.flags.answer === 'no' && c.r.seen.R10) || !!c.r.seen.R11,
      beats: c => c.flags.answer === 'no' ? [
        { lines: ['calm|Sai, ci ho pensato tanto in questi giorni.', 'happy|Mi hai detto di no con una gentilezza che non mi aspettavo. E sei rimast[o|a]. Questo dice tutto di te.', 'proud|Abbiamo fatto un mese incredibile. Il prossimo esame? Lo prepariamo insieme, se vuoi. Da amici veri.', 'happy|Fine della prima storia. Ma il quaderno ha ancora un sacco di pagine bianche.'] }
      ] : c.tone === 'c' ? [
        { lines: ['happy|Sai qual è la cosa buffa? Un mese fa eri un nome in un piano di studio.', 'wink|Adesso sei il mio {nick}. Il mio e basta.', 'love|Il prossimo esame lo prepariamo insieme. E le pause... le passiamo insieme anche quelle.', "calm|Grazie per essere tornat[o|a] ogni giorno. Anche quelli difficili.", 'happy|Fine della prima storia. Ma il quaderno ha ancora un sacco di pagine bianche.'] }
      ] : [
        { lines: ["calm|Stasera ripensavo all'11 dicembre. Eri così tes[o|a]... e anch'io.", 'love|Tu mi hai aiutata a non avere paura di parlare. Io ti ho aiutat[o|a] a non avere paura di studiare. Siamo pari.', 'shy|Resti un altro po\' al telefono? Non ho voglia di riattaccare.'] },
        { fx: 'fade', lines: ['love|(Restate al telefono fino a tardi. Lo schermo si spegne a metà di una frase.)', 'happy|Fine della prima storia. Ma il quaderno ha ancora un sacco di pagine bianche.'] }
      ],
      end: c => { c.r.ended = c.flags.answer === 'no' ? 'friend' : 'couple'; } },

    { id: 'R9', t: 'La sera prima', at: ['open', 'after'], bg: 'camera', outfit: 'felpa', bond: 5,
      ok: c => c.today === A.addDays(c.exam, -1) && c.hour >= 17 && !c.passed,
      beats: [
        { lines: ['calm|Ehi. Domani è il giorno.', 'normal|Stasera niente esercizi nuovi. Solo uno sguardo allo schema personale, poi doccia calda e a letto presto.', 'calm|Un minuto di respiro insieme? Due inspirazioni dal naso, una lunga espirazione dalla bocca...'] },
        { lines: ["happy|Domani ti aspetto all'uscita. Qualunque cosa succeda là dentro, io sarò lì fuori.",
          c => c.flags.promise || c.flags.early ? 'shy|E poi... ho una cosa da dirti. Te l\'ho promesso.' : 'love|Sono fiera di te. Lo sono già adesso.'] }
      ] },

    { id: 'R7', t: 'Capodanno al tempio', at: ['open', 'after'], bg: 'tempio', outfit: 'kimono', bond: 15,
      ok: c => (c.today === '2026-12-31' && c.hour >= 18) || c.today === '2027-01-01',
      beats: [
        { lines: ["happy|Eccoti! Ti piace il kimono? Me l'ha prestato mia nonna.", 'calm|Qui la gente scrive un desiderio su una tavoletta di legno. Io ho scritto il mio. E tu?'],
          ch: [
            { l: 'Passare ASD', tone: 'c', lines: ['wink|Classico! Il mio è... un po\' collegato al tuo.'] },
            { l: "Che quest'anno sia più leggero", tone: 't', lines: ['calm|Più leggero... sì. Lo sarà. Metà del peso lo porto io.'] }
          ] },
        { lines: [c => c.stage >= 3 ? [
          "shy|{nick}, senti... c'è una cosa che volevo dirti da un po'.",
          'love|Da quando studiamo insieme, io—',
          'surprised|(BOOM! Il cielo esplode di colori.) ...I fuochi! È mezzanotte!',
          'shy|...',
          "calm|Te lo dico dopo l'esame. Promesso. Adesso guardiamo i fuochi."
        ] : ['happy|Guarda, i fuochi! È mezzanotte!', 'love|Sono felice di essere qui con te, {nick}. Buon anno.']] }
      ],
      end: c => { if (c.stage >= 3) c.r.flags.promise = true; } },

    { id: 'R4', t: 'Vigilia al telefono', at: ['open', 'after'], bg: 'camera', outfit: 'felpa', bond: 15,
      ok: c => ((c.today === '2026-12-24' && c.hour >= 17) || c.today === '2026-12-25') && c.stage >= 1,
      beats: [
        { lines: ['happy|Pronto? Sono io! Non disturbo, vero? Con le feste...', "calm|Ho mangiato troppo panettone e sono sul letto con la felpa O(1). Volevo sentirti.", 'normal|Ti ho preso un regalo, te lo do quando ci vediamo. E tu... hai pensato a qualcosa per me?'],
          ch: [
            { l: 'Un quaderno con i ciliegi', tone: 't', set: { gift: 'quaderno' }, lines: ['love|Con i ciliegi?! Lo sai che li fotografo ogni primavera... te lo sei ricordat[o|a].'] },
            { l: 'Una tazza «O(1) matcha»', tone: 'c', set: { gift: 'tazza' }, lines: ['happy|Ahah! Accesso costante al matcha. È il regalo più nerd e più bello che potessi ricevere.'] },
            { l: 'Due biglietti per una mostra di fotografia', tone: 't', set: { gift: 'mostra' }, lines: ['surprised|Due biglietti? Cioè... ci andiamo insieme?', "shy|Dopo l'esame. È un appuntamento? No, non rispondere. Lo decido io: sì."] }
          ] },
        { lines: ['calm|Senti, {nick}... ti volevo dire perché ho voluto aiutarti.', "shy|L'anno scorso nessuno l'ha fatto con me, e non volevo che ti sentissi come mi sentivo io. Questa è una parte del perché.", "love|L'altra parte... te la dico un'altra volta. Buon Natale. Dormi bene, eh."] }
      ] },

    { id: 'R8', t: 'La presentazione', at: ['open', 'after'], bg: 'biblio', outfit: 'cardigan', bond: 15,
      ok: c => !!c.r.seen.R6 && c.today >= '2027-01-03' && !c.passed,
      beats: [
        { lines: ['surprised|{nick}! {nick}! È andata!', 'proud|La commissione ha fatto tre domande e ho risposto a tutte. Senza bloccarmi. Neanche una volta!',
          c => c.flags.help === 'ridere' ? 'happy|A un certo punto ho pensato al pivot in tutù e mi è scappato un sorriso. Il relatore ha pensato che fossi sicurissima.'
            : c.flags.help === 'domande' ? 'wink|Le tue domande erano molto più cattive delle loro.'
            : 'calm|Prima di entrare ho fatto due inspirazioni e una lunga espirazione. Come mi hai fatto fare tu.'] },
        { lines: ['love|Vieni qui.', '(Ti abbraccia forte. Senti il suo cuore che batte. Alza lo sguardo: è vicinissima...)'],
          ch: [
            { l: "Ricambia l'abbraccio", tone: 't', lines: ['shy|...', "calm|Dopo l'esame. Ricordi? Io mantengo le promesse. Ma è difficilissimo."] },
            { l: 'Sei diventata tutta rossa', tone: 'c', lines: ['pout|Non è vero! È il riscaldamento della biblioteca!', "shy|...Dopo l'esame. Ricordi? Adesso torna a studiare, prima che cambi idea."] }
          ] }
      ] },

    { id: 'R6', t: 'La sua paura', at: ['open', 'after'], bg: 'biblio', outfit: 'cardigan', bond: 15,
      ok: c => c.stage >= 3 && c.today >= '2026-12-29' && c.today <= '2027-01-02',
      beats: [
        { lines: ['worried|{nick}... posso chiederti un favore? Il 3 gennaio presento il progetto della tesi davanti alla commissione.', 'focus|Ho preparato le slide. Ma quando provo a parlare ad alta voce... guarda.', "worried|«Il mio progetto riguarda... ehm... l'ottimizzazione di...» Ecco. Mi blocco. Ogni volta."],
          ch: [
            { l: 'Respiriamo insieme, come fai tu con me', tone: 't', set: { help: 'respiro' }, lines: ['calm|Due inspirazioni, una lunga espirazione... Sto usando i miei trucchi contro di me.', "happy|Funziona. Il cuore batte ancora, ma adesso è carica, non paura."] },
            { l: 'La fai ridere', tone: 'c', set: { help: 'ridere' }, lines: ["happy|Ahah! Smettila, non posso presentare pensando a un pivot in tutù!", 'calm|...Però adesso le spalle non mi fanno più male. Riproviamo.'] },
            { l: 'Le fai le domande più difficili', tone: 'c', set: { help: 'domande' }, lines: ['surprised|Domande da commissario cattivo? Ok... ok. Rispondo.', 'proud|Ce l\'ho fatta! Se reggo le tue domande, la commissione è una passeggiata.'] }
          ] },
        { lines: ['love|Grazie. Di solito sono io che aiuto te. È strano, e mi piace.'] }
      ] },

    { id: 'R2', t: 'Il turno in biblioteca', at: ['open', 'after'], bg: 'biblio', outfit: 'cardigan', bond: 10,
      ok: c => c.stage >= 2,
      beats: [
        { lines: ['normal|Benvenut[o|a] nel mio regno! Il martedì e il giovedì faccio il turno qui in biblioteca.', "calm|C'è una cosa che non ti ho mai detto. Io ASD l'ho passato... ma al secondo tentativo.", "worried|Al primo appello ho consegnato in bianco l'esercizio sui grafi. Poi sono andata in bagno e ho pianto per venti minuti."],
          ch: [
            { l: "Anch'io ho paura di fallire", tone: 't', lines: ['calm|Lo so. Per questo ti sto vicina: conosco quella paura a memoria.', "love|Ma tu non sei da sol[o|a] come lo ero io. Questa è la differenza."] },
            { l: 'Allora sei la prova che si può fare', tone: 'c', lines: ['surprised|...Non ci avevo mai pensato così.', 'happy|Hai ragione. Sono la prova vivente. E tu sarai la seconda, ci scommetto un matcha.'] }
          ] },
        { lines: ['shy|Ecco perché ti ho voluto aiutare. Cioè... è uno dei motivi.', 'normal|Dai, torniamo ai libri prima che la bibliotecaria capo ci sgridi.'] }
      ] },

    { id: 'R1', t: 'Un soprannome', at: ['after'], bg: 'aula', bond: 10,
      ok: c => c.stage >= 1,
      beats: [
        { lines: ["normal|Ehi, {name}... posso chiederti una cosa un po' stupida?", "shy|Studiamo insieme tutti i giorni e ti chiamo ancora per nome, come all'appello. Ti va se ti do un soprannome?"],
          ch: [
            { l: 'Sentiamo', tone: 't', set: { nick: 'Pivot' }, lines: ['happy|Allora... «Pivot». Perché tutto il resto si mette in ordine intorno a te.', 'shy|...Detto ad alta voce suona più romantico di quanto volessi. Fai finta di niente.'] },
            { l: 'Solo se io ne do uno a te', tone: 'c', set: { nick: 'Pivot', herNick: 'Senpai' }, lines: ['surprised|Uno a me? E quale?', 'wink|«Senpai»? ...Ok, mi piace troppo. Allora tu sei «Pivot»: tutto si ordina intorno a te.', 'shy|Senpai e Pivot. Sembriamo due algoritmi in coppia.'] },
            { l: 'Basta che non sia «O(n²)»', tone: 'c', set: { nick: 'Pivot' }, lines: ['happy|Ahah! No, tu sei decisamente più efficiente. Facciamo «Pivot».', 'wink|Ma se rimandi la prossima sessione, per un giorno torni O(n²). Patti chiari.'] }
          ] },
        { lines: ['calm|Pivot. Mi piace come suona. Buona giornata, {nick}.'] }
      ] },

    { id: 'R3', t: 'La sfida', at: ['after'], bg: 'aula', bond: 8,
      ok: c => c.stage >= 1 && c.today >= '2026-12-19',
      beats: [
        { lines: ['wink|Palestra degli esercizi aperta! Ti propongo una sfida.', 'focus|Domani, una sessione a testa sullo stesso argomento: chi risolve più esercizi vince. Chi perde offre il matcha.'],
          ch: [
            { l: 'Preparati a pagare', tone: 'c', lines: ['happy|Ohh, che spavalderia! Mi piace.', 'wink|Attent[o|a] però: io gli heap li costruisco a occhi chiusi. In O(n), naturalmente.'] },
            { l: 'E se ci allenassimo insieme?', tone: 't', lines: ['surprised|Insieme? Così non vale... cioè, vale. Anzi, è meglio.', 'love|Niente sfida, allora: ci alleniamo insieme. Il matcha però te lo offro lo stesso.'] }
          ] }
      ] },

    { id: 'R5', t: 'Prova generale', at: ['after'], bg: 'camera', bond: 12,
      ok: c => c.today >= '2026-12-28' && (c.last.mode === 'exam' || c.last.min >= 90),
      beats: [
        { lines: ['worried|Prova a tempo finita. Adesso tocca aspettare la correzione... la parte peggiore.', "shy|Posso tenerti la mano mentre controlli? È per la statistica, eh: riduce l'ansia del 37%.", 'wink|Il numero me lo sono inventato.'],
          ch: [
            { l: 'Le stringi la mano', tone: 't', lines: ['love|...', "calm|Ecco. Qualunque punteggio esca, oggi hai fatto una prova vera, lunga come quella d'esame. Questo conta."] },
            { l: 'Fonte? Voglio la bibliografia', tone: 'c', lines: ['happy|Fonte: Hana et al., 2026. Studio revisionato da me medesima.', 'wink|Dammi la mano e basta, {nick}.'] }
          ] },
        { lines: ["normal|Domani si corregge. Gli errori di oggi sono i punti dell'esame vero."] }
      ] },

    /* non ha un momento suo: parte dal pulsante «Dirle cosa provi» */
    { id: 'X1', t: 'Dirle cosa provi', at: [], bg: 'aula', bond: 5,
      ok: () => false,
      beats: [
        { lines: ['surprised|Cosa... cosa provo io?', 'shy|(Diventa rossissima.) ...Anche io. Credo. Cioè, sì.', "calm|Ma prima l'esame. Se ne parliamo adesso non studiamo più nessuno dei due, lo so.", 'love|Promettimi che me lo richiedi dopo. Io ci sarò.'] }
      ],
      end: c => { c.r.flags.early = true; } }
  ];
  A.SCENE_BY = Object.fromEntries(A.STORY.map(s => [s.id, s]));

  /* ---------- appuntamenti: amici (ambigui), ripasso (giorni di prova), coppia ---------- */
  A.DATES = [
    { id: 'bar', kind: 'amici', t: 'Matcha al bar', bg: 'biblio', beats: [{ lines: [
      'happy|Due matcha, per favore! Uno per me e uno per la persona più costante che conosco.',
      c => c.tone === 'c' ? 'wink|Non è un appuntamento, eh. È... rifornimento strategico.' : 'shy|Non è un appuntamento. È che... mi piace stare qui con te.',
      c => c.ans.q_drink === 'caffè' || c.ans.q_drink === 'energy drink' ? `normal|Anzi, per te un ${c.ans.q_drink === 'caffè' ? 'caffè' : 'succo: niente energy drink con me'}. Me l'avevi detto tu.` : "calm|Hai fatto tutto l'obiettivo di oggi. Te lo sei meritat[o|a]."] }] },
    { id: 'chiusura', kind: 'amici', t: 'Biblioteca dopo la chiusura', bg: 'biblio', outfit: 'cardigan', beats: [{ lines: [
      'normal|Ho le chiavi della biblioteca... tecnicamente non potrei. Vieni, ti faccio vedere la sezione dei libri antichi.',
      'shy|C\'è un\'edizione del Cormen del 1990. Toccala piano.',
      c => c.stage >= 3 ? '(Le vostre mani si sfiorano sulla stessa pagina. Nessuno dei due la sposta.)' : 'happy|Due nerd in una biblioteca vuota. È il mio posto felice.'] }] },
    { id: 'telefono', kind: 'amici', t: 'Telefonata notturna', bg: 'camera', outfit: 'felpa', beats: [{ lines: [
      'sleepy|Pronto... ti chiamo solo cinque minuti, poi dormiamo. Giuro.',
      "calm|Com'è stata la giornata? Raccontami tutto, anche le cose noiose.",
      c => c.stage >= 3 ? 'shy|...Sono passati quaranta minuti. Ok, altri cinque. Ultimi. Forse.' : 'happy|Buonanotte, {nick}. Domani si ricomincia.'] }] },
    { id: 'parco', kind: 'amici', t: 'Passeggiata al parco', bg: 'sakura', beats: [{ lines: [
      'happy|Una passeggiata per staccare: il cervello consolida anche camminando.',
      'calm|Questo è il ciliegio che fotografo ogni aprile. Adesso è spoglio, ma ha già le gemme.',
      c => c.stage >= 4 ? 'shy|Ad aprile ci torniamo insieme? ...Fai finta che non l\'abbia detto in quel modo.' : 'normal|Ad aprile te lo faccio vedere fiorito.'] }] },
    { id: 'omikuji', kind: 'amici', t: 'Di nuovo al tempio', bg: 'tempio', outfit: 'kimono', ok: c => c.today >= '2026-12-31' && c.today <= '2027-01-06', beats: [{ lines: [
      'calm|Siamo tornati al tempio. Di giorno è tutto diverso.',
      "happy|Peschiamo l'omikuji, il biglietto della fortuna? ...«Grande fortuna»! E il tuo?",
      'wink|Anche il tuo! Mi sa che il tempio tifa per noi.'] }] },
    { id: 'ripasso1', kind: 'ripasso', t: 'Ripassiamo insieme', bg: 'aula', beats: [{ lines: [
      'focus|Oggi era giorno di prova, quindi il nostro «appuntamento» è un ripasso leggero. Niente esercizi nuovi.',
      "normal|Dimmi tre cose che hai sbagliato nella prova. Solo tre. Domani le correggiamo e diventano tre punti.",
      c => c.stage >= 3 ? 'shy|E poi un matcha. Quello non è ripasso, quello è... per me.' : 'happy|Visto? Anche ripassare può essere carino.'] }] },
    { id: 'ripasso2', kind: 'ripasso', t: 'Ripasso sul divano', bg: 'camera', outfit: 'felpa', beats: [{ lines: [
      'calm|Prova fatta. Adesso coperta, tisana e le tue flashcard, ma solo quelle facili.',
      'happy|Io leggo la domanda, tu rispondi. Se sbagli... niente penalità. Se indovini, un biscotto.',
      c => c.stage >= 4 ? "shy|(Si appoggia alla tua spalla mentre legge. Le flashcard rallentano parecchio.)" : 'proud|Sette su dieci. Sei più pront[o|a] di quanto credi.'] }] },
    { id: 'c_bar', kind: 'coppia', t: 'Il nostro tavolino', bg: 'biblio', outfit: 'cardigan', beats: [{ lines: [
      'love|Il nostro tavolino. Il cameriere ormai ci conosce.',
      'wink|Mi ha chiesto se siamo una coppia. Gli ho detto di sì e sono diventata viola.',
      'love|(Ti ruba un sorso di matcha. Poi un bacio.)'] }] },
    { id: 'c_divano', kind: 'coppia', t: 'Film sul divano', bg: 'camera', outfit: 'felpa', beats: [
      { lines: ['calm|Film o studio? ...Film. Ma sul divano, sotto la coperta.'] },
      { fx: 'fade', lines: ['love|(Si accoccola contro di te. Dopo dieci minuti nessuno dei due sta più guardando il film.)', 'shy|...Che film era?'] }] },
    { id: 'c_tel', kind: 'coppia', t: 'Non riattaccare', bg: 'camera', outfit: 'felpa', beats: [{ lines: [
      'sleepy|Non riesco a dormire. Parlami finché non mi addormento?',
      'love|...Mi piace la tua voce quando è stanca.',
      'sleepy|(Si addormenta al telefono. Senti il suo respiro lento e non riattacchi subito.)'] }] },
    { id: 'c_parco', kind: 'coppia', t: 'Mani in tasca', bg: 'sakura', outfit: 'cardigan', beats: [{ lines: [
      'happy|Ciliegi ancora spogli, ma io sono in fiore lo stesso. Che frase sdolcinata, scusa.',
      '(Ti prende la mano e la infila nella tasca del suo cappotto, insieme alla sua.)',
      'wink|Così non scappi.'] }] }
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
    { id: 'q_song', lvl: 2, q: 'shy|C\'è una canzone che ti fa pensare a qualcuno?', free: 'Titolo e artista, se vuoi',
      reply: 'happy|Me la ascolto stasera.', share: 'shy|Io ne ho una. Ma il titolo non te lo dico. Non ancora.' },
    { id: 'q_future', lvl: 2, q: 'calm|Fra un anno, dove ti vedi?', free: 'Anche solo una sensazione',
      reply: 'love|Mi piace questo futuro.', share: c => c.couple ? 'love|Io? Qui. Con te. Anche se le materie saranno altre.' : 'shy|Io spero ancora qui, a studiare con te. Anche se le materie saranno altre.' }
  ];

  /* ---------- assenze: mancanza, mai colpa ---------- */
  A.ABSENCE = {
    soft: ['happy|Bentornat[o|a]! Mi sei mancat[o|a] un po\'. Ripartiamo con calma?'],
    i1: [c => c.couple ? 'pout|Ieri sera ti ho aspettat[o|a] con il telefono in mano... vabbè, ora sei qui. Vieni qui.' : 'pout|Ti ho aspettat[o|a] ieri sera... vabbè, ora sei qui.'],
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
    /* tappe 1-2: complicità */
    { id: 'nick1', at: 'poke', min: 1, cd: 4, ok: c => !!c.r.nick, lines: ['happy|{nick}! Mi piace sempre di più questo soprannome.'] },
    { id: 'senpai', at: 'poke', min: 1, cd: 5, ok: c => c.flags.herNick === 'Senpai', lines: ['shy|Quando mi chiami Senpai faccio finta di niente, ma dentro faccio i salti.'] },
    { id: 'ricorrenze', at: 'poke', min: 2, cd: 5, lines: ['happy|Ormai riconosco il tuo modo di scrivere le ricorrenze. Mi fa sorridere.'] },
    { id: 'parte', at: 'poke', min: 2, cd: 5, lines: ['love|Studiare con te è la parte migliore della mia giornata.'] },
    { id: 'drink', at: 'poke', min: 1, cd: 6, need: 'q_drink', lines: [c => `happy|Ti ho portato un ${c.ans.q_drink === 'acqua e basta' ? "bicchiere d'acqua" : c.ans.q_drink}. Mi ricordo, eh.`] },
    { id: 'snack', at: 'poke', min: 1, cd: 6, need: 'q_snack', lines: [c => `wink|Ho trovato «${c.ans.q_snack}» al bar e ho pensato a te.`] },
    { id: 'why', at: 'open', min: 2, cd: 7, need: 'q_why', lines: [c => `calm|Mi ricordo perché hai scelto Informatica: «${c.ans.q_why}». Tienilo a mente quando ti stanchi.`] },
    { id: 'fear', at: 'open', min: 2, cd: 4, need: 'q_fear', ok: c => A.target(c.today).kind === 'prova', lines: [c => `focus|Mi avevi detto che hai paura di questo: ${c.ans.q_fear}. Oggi alleniamo proprio quello.`] },
    { id: 'after', at: 'open', min: 2, cd: 5, need: 'q_after', ok: c => A.diffDays(c.today, c.exam) <= 7 && A.diffDays(c.today, c.exam) >= 0, lines: [c => `happy|Il giorno dopo l'esame: ${c.ans.q_after}. Me l'hai promesso, e io controllo.`] },
    { id: 'record', at: 'open', min: 1, cd: 6, ok: c => c.s.streak.best >= 5, lines: [c => `proud|Il tuo record è di ${c.s.streak.best} giorni di fila. All'inizio non ci avrei scommesso. Adesso sì.`] },
    { id: 'vocale', at: 'open', min: 2, cd: 4, h: [21, 24], lines: ['sleepy|(Ti arriva un vocale.) «Sei ancora svegli[o|a]? Anch\'io. Niente, volevo solo sentirti. Ciao.»'] },
    { id: 'mattino', at: 'open', min: 2, cd: 4, h: [6, 10], lines: ['happy|Buongiorno! Ti ho tenuto il posto in biblioteca, terzo tavolo a sinistra.'] },
    /* tappe 3-4: tensione */
    { id: 'dorme', at: 'poke', min: 3, cd: 6, lines: ['sleepy|Zzz... (Si è addormentata sul libro.)', '(Le metti addosso la tua giacca. Lei sorride nel sonno.)'] },
    { id: 'mani', at: 'poke', min: 3, cd: 5, lines: ['shy|Le nostre mani si sono sfiorate sulla tastiera. ...Non era voluto. Credo.'] },
    { id: 'fissare', at: 'poke', min: 4, cd: 4, lines: ['shy|Mi stai fissando.', 'love|...Non ho detto di smettere.'] },
    { id: 'quasi', at: 'poke', min: 4, cd: 6, ok: c => !c.passed, lines: ['shy|A volte vorrei che l\'esame fosse domani. Così, dopo, potrei dirti...', 'surprised|...Niente! Studia!'] },
    { id: 'promessa', at: 'open', min: 4, cd: 6, ok: c => !c.passed && (c.flags.promise || c.flags.early), lines: ["shy|Ogni tanto ci penso, a quello che ti devo dire dopo l'esame. Tu ci pensi?", 'focus|...Ok, adesso basta pensarci. Si studia.'] },
    /* insieme */
    { id: 'c_bacio', at: 'poke', couple: true, cd: 2, lines: ['love|(Ti dà un bacio sulla guancia.) Questo è per la sessione di oggi.'] },
    { id: 'c_coperta', at: 'poke', couple: true, cd: 4, lines: ['shy|Vieni qui sotto la coperta. Cinque minuti di coccole e poi studiamo. Sei minuti. Dieci.'] },
    { id: 'c_nome', at: 'poke', couple: true, cd: 4, lines: ['love|{nick}... niente. Mi piace dirlo.'] },
    { id: 'c_morso', at: 'poke', couple: true, cd: 5, lines: ['wink|Se finisci la sessione, dopo hai diritto a un bacio. Se la finisci bene, a due.'] },
    { id: 'c_buongiorno', at: 'open', couple: true, cd: 2, h: [5, 12], lines: ['love|Buongiorno, amore. ...L\'ho detto. Ok, l\'ho detto. Ciao.'] }
  ];
})();
