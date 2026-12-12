/* ASD Quest — scene delle promesse, ripasso esercizi e iniziative di Hana (AQ.exerciseScene, AQ.PROMISE_SCENES, AQ.INITIATIVES). */
window.AQ = window.AQ || {};
(function () {
  const A = AQ;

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
