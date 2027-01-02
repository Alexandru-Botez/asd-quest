# Design: la relazione con Hana

Documento di design aggiornato dopo la revisione del gioco e il redesign del sistema lettere.

## Decisioni confermate

- La relazione è **romantica**, a fuoco lento.
- La **confessione arriva dopo l'esame**, cioè dopo l'ultima prova (la data impostata nelle Opzioni, dalle 18:00 oppure premendo «Ho fatto l'esame»). A Capodanno c'è solo una quasi-confessione.
- **Nessun rivale**, per ora. La gelosia è solo giocosa e riguarda abitudini, non persone.
- Puoi **rifiutare** la confessione: diventa un finale di amicizia profonda, senza penalità.
- Opzione **«Hana: dolce / intensa»** + interruttore indipendente **«Tono piccante (18+)»** (Formula B, combinabile sia con *Dolce* sia con *Intensa*): attiva dialoghi e provocazioni più diretti fin dall'inizio (crescenti con l'affinità), la nuova espressione `heated`, la `Sottoveste in raso` (`night`), 3 appuntamenti serali dedicati, varianti nelle scene chiave e 2 contenuti extra nella Posta. Nei giorni di `ansia`/`troppo` si mette in pausa da sola.
- **Tono:** flirt crescente, doppi sensi, baci, coccole, desiderio e tensione sensuale esplicita nelle tappe avanzate (*Confidente* → *Qualcosa di più* → *Insieme*, inclusi momenti in cui Hana si sente chiaramente eccitata o distratta dal desiderio); le scene più intime si chiudono con una dissolvenza. Niente descrizioni pornografiche esplicite.
- **Limiti fissi**, anche in modalità intensa:
  - mai broncio o gelosia nei giorni in cui al check-in dici di essere in ansia o sopraffatt[o|a];
  - dopo un'assenza di 2+ giorni in modalità intensa, Hana chiede prima con dolcezza se va tutto bene: se rispondi che eri in ansia o sopraffatt[o|a], il broncio si spegne subito;
  - nessun progresso tolto (affinità, petali, ricompense);
  - nessuna minaccia di lasciarti;
  - perdona entro la stessa conversazione;
  - il voto dell'esame non cambia la confessione.

## Hana

- **20 anni**, terzo anno di Informatica.
- Ha passato ASD l'anno scorso, ma **al secondo tentativo**: lo rivela più avanti, ed è il motivo per cui vuole aiutarti.
- Lavora part-time in **biblioteca**, ama il matcha, fotografa i ciliegi.
- **La sua paura:** parlare in pubblico. A gennaio deve presentare un progetto per la tesi, e in una scena sei tu ad aiutare lei.
- **Aspetto da adulta:** la «Divisa» è la **divisa del circolo universitario**. Nelle scene romantiche indossa vestiti casual (cardigan, felpa O(1)).

## Le tappe

Ogni tappa ha una soglia di affinità **e** una data minima, così chi studia tantissimo non brucia la storia in una settimana.

| Tappa | Affinità | Non prima del | Come ti parla Hana |
|---|---|---|---|
| Conoscente | 0 | — | Gentile e un po' formale, da tutor |
| Compagna di studio | 80 | 3 gen | Prime battute, soprannome scelto insieme |
| Amica | 220 | 10 gen | Confidenze personali, si percepisce il tono complice/tenero |
| Confidente | 400 | 16 gen | Imbarazzi, attrazione che traspare, mani che si sfiorano |
| Qualcosa di più | 600 | 24 gen | Flirt esplicito, tensione sensuale, doppi sensi, ma «prima l'esame» |
| **Insieme** | — | dopo l'esame | Solo se accetti la confessione: passione, baci, coccole, notti insieme |

Chi arriva all'esame a una tappa più bassa (`< Confidente`) riceve una versione dedicata e più graduale della confessione in `R10`, coerente con il percorso fatto.

## Il tono della relazione

Molte scelte (nelle scene della storia, negli appuntamenti e nelle risposte alle lettere) spostano due contatori nascosti:

- **Complice:** scherzi, sfide, provocazioni, flirt audace.
- **Tenero:** premure, protezione, confidenze, dolcezza diretta.

Quello più alto cambia davvero il modo in cui Hana ti parla da «Amica» in poi: nei saluti del giorno, a fine sessione, negli appuntamenti, nelle lettere e nei finali. Non ci sono risposte sbagliate: le scelte non tolgono mai affinità.

## Le scene della storia

| # | Scena | Quando | Luogo | Cosa succede | Scelte |
|---|---|---|---|---|---|
| R1 | **Un soprannome** | Compagna di studio, dopo una sessione | Aula | Hana propone un soprannome; puoi davvero scegliere il tuo (`Pivot`, `Lambda`, il tuo nome) e opzionalmente uno per lei (`Senpai`, `Prof`, `Hana-san`) | Scelta reale del soprannome per te e per lei; usato poi ovunque |
| R2 | **Il turno in biblioteca** | Amica | Biblioteca | Ti confessa di aver fallito ASD al primo tentativo e di aver pianto in bagno | Risposta tenera o complice |
| R3 | **La sfida** | Dal 4 gen, palestra degli esercizi | Aula | Ti sfida: chi risolve più esercizi offre il matcha | Accetti la sfida (complice) / proponi di allenarvi insieme (tenero) |
| R3b | **Il conto del matcha** | Il giorno dopo R3, dopo una sessione | Aula | Chiude il filo di R3: tirate le somme della sfida (o del primo allenamento insieme) davanti al matcha | Com'è andata la sfida / commento tenero o scherzoso |
| R4 | **Vigilia al telefono** | 24 dic sera – 25 dic (recupero 2–12 gen 2027) | Camera | Telefonata notturna, scambio di regali, prima mezza confessione del perché ti aiuta | Regalo per lei (`quaderno`, `tazza`, `mostra`) ricordato nelle lettere e nel post-esame |
| R5 | **Prova generale** | Prima prova Moodle, dal 14 gen | Camera | Ti tiene la mano mentre aspetti i risultati, «per la statistica» | Stringi la mano / scherzi sulla bibliografia |
| R6 | **La sua paura** | Da Amica, dal 15 gen fino a 2 giorni prima dell'esame | Biblioteca | Prova la presentazione della tesi davanti a te e si blocca (finestra ampia per non perderla) | Respiro insieme / la fai ridere / le fai le domande difficili |
| R7 | **Capodanno al tempio** | 31 dic sera – 1 gen (recupero 16–28 gen 2027 da Confidente) | Tempio | Kimono, tavolette ema, lanterne. Da Confidente: quasi-confessione carica di tensione, interrotta dai fuochi | Desiderio sulla tavoletta; sotto Confidente diventa un momento dolce d'amicizia |
| R8 | **La presentazione** | Il giorno dopo R6 (dal 21 gen), prima dell'esame | Biblioteca | La tesi va bene grazie al tuo aiuto. Ti abbraccia forte, quasi-bacio carico di desiderio, si ferma solo per la promessa | Ricambi con dolcezza / la stuzzichi con tensione complice |
| R9 | **La sera prima** | Sera prima dell'esame | Camera | Calma, respiro ciclico, nessuna pressione; ti lascia la busta sigillata per la mattina dell'esame | — |
| R10 | **All'uscita** | Dopo l'esame (dalle 18:00 o con il pulsante «Ho fatto l'esame») | Parco | Chiede com'è andata (`bene` / `non so` / `male`), poi si dichiara (versione intensa e appassionata da Confidente in su; più graduale a tappe basse) | Accetti (tenero) / Accetti provocandola (complice) / Rifiuti con dolcezza |
| R11 | **Primo appuntamento** | Il giorno dopo R10, se hai accettato | Parco, poi bar o casa | Primo appuntamento vero, primo bacio appassionato, tensione crescente | Al bar / Saltiamo il bar (dissolvenza sensuale) / Alla mostra fotografica (se regalata a Natale) |
| R12 | **Epilogo** | Il giorno dopo R11 (o il giorno dopo il rifiuto in R10) | Varia | Tre finali coerenti con le scene vissute (cita la tesi solo se vista R6): coppia complice, coppia tenera, amicizia profonda | — |

**Dichiararti prima (`X1`).** Dalla tappa «Qualcosa di più», nella pagina Hana compare il pulsante «Dirle cosa provi». Prima dell'esame Hana ammette di provare la stessa attrazione e di fare fatica a concentrarsi, ma ti chiede di aspettare l'esame. Il gioco se lo ricorda in `R10` e nelle lettere.

## Gli appuntamenti

- Si sbloccano quando raggiungi l'**obiettivo del giorno**, al massimo **uno al giorno**: «Esci con Hana».
- **Ogni appuntamento è interattivo** (almeno una scelta che sposta `complice`/`tenero` e cambia la risposta finale) e ci sono **più varianti** per evitare ripetizioni.
- Luoghi: bar (2 varianti), biblioteca dopo la chiusura, telefonata notturna, parco, tempio durante Capodanno, ripasso leggero (2 varianti nei giorni di prova Moodle).
- **Dopo la confessione (coppia):** appuntamenti romantici e passionali, inclusi *Il nostro tavolino*, *Film sul divano*, *Resta qui stanotte*, *Ripasso... più o meno*, *Non riattaccare*, *Mani in tasca* e l'appuntamento speciale *Alla mostra di fotografia* (se le hai regalato i biglietti a Natale). Le scene più intime si chiudono con una dissolvenza.

## Le domande di Hana e la memoria viva

Una volta al giorno, all'apertura, Hana ti fa una domanda (leggera → personale → intima) e condivide qualcosa di sé. Tutte le risposte vengono salvate e riprese non solo negli eventi casuali ma anche nelle **lettere** e nelle scene (inclusa la rivelazione della canzone di Hana dopo la presentazione della tesi).

Hana reagisce anche ai dati reali di gioco: simulazioni Moodle da 2–3 ore (con linee di decompressione dedicate), boss sconfitti, vittorie nel barattolo, giorni di ansia e record di serie.

## Il Sistema Lettere («La Posta di Hana»)

Il sistema lettere è completamente rinnovato (`js/letters.js`) e salvato in `S().letters`:

- **Tre formati distinti** (anche graficamente):
  - **Buste sigillate** (lettere lunghe, luogo/orario, sigillo a petalo, firma evolutiva);
  - **Bigliettini / Post-it** (brevi note infilate tra gli appunti);
  - **Cartoline** (con intestazione illustrata dagli scenari del gioco).
- **24 contenuti totali (22 base + 2 dedicati al Tono piccante 18+):**
  - **4 buste di tappa** (riscritte, dinamiche per tono, risposte salvate, barattolo vittorie e tensione romantica/sensuale crescente);
  - **4 traguardi di studio** (3 sessioni, primo boss sconfitto col suo nome esatto, 7 giorni di serie / 10 ore, prima simulazione Moodle);
  - **3 momenti del Rifugio / cura** (lettera d'emergenza *«Da aprire quando la testa fa rumore»* con le tue vittorie reali, bigliettino di perdono al rientro, bigliettino notturno);
  - **5 lettere di storia e feste** (cartolina di Natale col regalo scelto, cartolina di Capodanno con il desiderio sull'ema, lettera dopo la tesi che rivela la canzone di Hana, **busta sigillata a tempo** *«Apri solo la mattina dell'esame»*, lettera del giorno dopo in 3 versioni secondo il finale e l'esito dell'esame);
  - **6 bigliettini a sorpresa collezionabili** (sbloccati quando esce la sorpresa *"Hana ti ha lasciato un biglietto"* a fine sessione oppure facendo regali nel negozio).
- **Risposta a scelta:** alle lettere lunghe e alle cartoline puoi rispondere scegliendo tra 2–3 opzioni; la risposta sposta `complice`/`tenero`, assegna `+4 affinità` la prima volta, resta salvata in calce alla lettera e fa reagire Hana nel fumetto.
- **Indizi e UX:** le lettere principali ancora bloccate mostrano un **indizio chiaro** su come sbloccarle; un **badge numerico** sulla scheda Hana avvisa quando c'è posta non letta; puoi filtrare la posta e mettere ★ alle lettere preferite.

## Tono e contenuti per tappa

| Tappa | Cosa può succedere |
|---|---|
| Fino a «Amica» | Battute, complimenti, imbarazzi, primi segnali del tono complice/tenero |
| Confidente | Flirt chiaro, sguardi che indugiano, contatto casuale, prima tensione sensuale |
| Qualcosa di più | Flirt esplicito, doppi sensi, attrazione dichiarata, irrequietezza serale, quasi-bacio |
| Insieme | Baci appassionati, coccole, provocazioni sensuali, desiderio esplicito senza volgarità, scene intime che si chiudono con una dissolvenza |

## Rimandato

- **Dopo l'epilogo:** possibile estensione futura con un nuovo piano per il prossimo esame, già da coppia o amici.
- **Grafica:** la sostituzione dell'SVG con illustrazioni raster resta indipendente dalla logica di gioco.
