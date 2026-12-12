# Livelli, titoli e Sakura V4

La **Tessera** riunisce i progressi personali. La **Galleria Sakura** permette di esplorare i dieci ranghi e rivedere le promozioni raggiunte.

## Idea

Il **livello** continua a salire con gli XP, come oggi. Il **titolo** invece si guadagna solo se hai davvero studiato l'argomento. Per esempio «Domatore di AVL» richiede il livello 7 **e** l'argomento 8 «Alberi 2-3 e AVL» a 2 stelle. Così il titolo dice cosa sai, non quanto tempo hai passato nel gioco.

Restano **uguali**: la curva (`A.need(n) = 80 + 20 × n`), le fonti di XP, le stelle degli argomenti (`A.setStar`).

## 1. Titoli e requisiti

I titoli seguono gli argomenti veri del corso, nell'ordine dei capitoli. Requisiti in `AQ.TITLES`:

| Livello | Titolo | Argomenti richiesti | Stelle |
|---|---|---|---|
| 1 | Matricola | — | — |
| 2 | Recluta del Big-O | 2 · Complessità | ★ |
| 3 | Apprendista delle Strutture | 3 · Strutture dati, 4 · Strutture astratte | ★ |
| 5 | Giardiniere degli Alberi | 5 · Alberi, 7 · BST | ★ |
| 7 | Domatore di AVL | 8 · Alberi 2-3 e AVL | ★★ |
| 9 | Cacciatore dell'Idra | 6, 9, 10 · Ricerca e hash | ★★ |
| 11 | Maestro del Pivot | 11–14 · Ordinamento | ★★ |
| 13 | Esploratore dei Grafi | 15 · Grafi, 16 · Visite | ★★ |
| 15 | Tessitore di Union-Find | 17 · Union-Find | ★★ |
| 17 | Leggenda di Dijkstra | 18 · Grafi pesati, 19 · MST | ★★ |
| 20 | Asso dell'Esame | tutti i 19 argomenti | ★★★ |

Le stelle seguono il piano: ★ entro il 18 dic (Capitolo 1), ★★ entro il 23 dic (Capitolo 2), ★★★ entro il 12 gen (Capitolo 5). Chi segue il piano ottiene i titoli più o meno quando arriva al livello, e l'ultimo il giorno dell'esame.

Gli argomenti aggiunti a mano (`custom`) non contano nei requisiti, nemmeno per «Asso dell'Esame».

**Regole**

- Un titolo si ottiene quando **entrambe** le condizioni sono vere. Si controlla quando sale il livello e quando cambia una stella.
- **Una volta ottenuto, resta**, anche se poi togli una stella: le stelle si possono abbassare con un clic e perdere il titolo sarebbe frustrante.
- Il titolo mostrato è quello **di livello più alto** tra quelli ottenuti. Un titolo può arrivare prima di uno di livello più basso: per esempio hai il livello 9 e la ricerca a ★★, ma non ancora gli alberi a ★.
- **Profili già esistenti**: al primo avvio i titoli i cui requisiti sono già soddisfatti vengono assegnati in silenzio, senza schede né timbri.

## 2. Evoluzione del Sakura

Il livello 1 parte con un bocciolo di bronzo. A ogni livello pari dal 2 al 20 si sblocca un nuovo rango. Ai livelli dispari il Sakura conserva la forma del rango e acquista un accento luminoso. Dopo il 20 gli XP continuano a far salire il livello e il rango resta Sakura Divino.

| Livello | Rango | Promozione | Durata |
|---|---|---|---|
| 2 | Germoglio | Scintilla | 1,2 s |
| 4 | Bocciolo | Scintilla | 1,2 s |
| 6 | Fioritura | Scintilla | 1,2 s |
| 8 | Lunare | Scintilla | 1,2 s |
| 10 | Glaciale | Scintilla | 1,2 s |
| 12 | Celeste | Orbita celeste | 2,6 s |
| 14 | Arcano | Sigillo | 2,8 s |
| 16 | Imperiale | Incoronazione | 3,1 s |
| 18 | Leggendario | Frattura | 3,8 s |
| 20 | Sakura Divino | Eclissi | 5,4 s |

Ogni boss sconfitto illumina un petalo dello stemma personale nella barra e sulla tessera. I cinque petali corrispondono ai cinque gruppi del corso. La galleria e le promozioni mostrano l'aspetto completo del rango.

## 3. Tessera e galleria

Il livello nella barra apre `#tessera`, raggiungibile anche dalla sezione Hana. In alto si vedono livello, rango, titolo attivo e XP mancanti al livello successivo.

- **Titoli** mostra il prossimo obiettivo, gli argomenti da studiare e il collegamento alla collezione completa.
- **Petali** mostra i boss, gli argomenti ancora da portare all'orale e i petali conquistati.
- **Ranghi** mostra gli XP mancanti al prossimo rango, anche quando dista due livelli.
- **Galleria Sakura** permette di selezionare ciascun rango. Per quelli futuri indica gli XP mancanti. Per quelli raggiunti offre una replica senza premi e senza modifiche al profilo.

## 4. Promozioni e ricompense

Ogni livello assegna una sola volta 10 + 2 × livello petali. Se un premio fa saltare più livelli, la scheda riassume i petali ricevuti e mostra la promozione all'ultimo rango raggiunto. I titoli assegnano 20 petali ciascuno, 100 per «Asso dell'Esame». Il riepilogo della sessione precede le schede del livello e del titolo.

Con animazioni leggere, ferme o movimento ridotto di sistema si vede direttamente il fotogramma finale. Con animazioni complete si può mettere in pausa il bagliore di Sakura Divino. Il suono segue le impostazioni del gioco. Chiudendo la scheda si interrompono la scena e l'audio.

## 5. Implementazione e verifica

- `js/data.js` definisce i ranghi in `AQ.TIERS`, i titoli in `AQ.TITLES` e le frasi di Hana.
- `js/game.js` calcola il rango, gli XP mancanti e i petali dei boss dai dati già presenti nel salvataggio. La curva XP e i campi salvati restano invariati.
- `js/ui.js` usa `assets/sakura-v4.webp` per disegnare gli emblemi e le scene su canvas. `css/emblem.css` gestisce la tessera, la galleria e il movimento.
- Eseguire `node tests/verify.js`. Nel browser controllare anche la leggibilità su telefono, la navigazione fra le sezioni, la chiusura di una replica e la modalità con movimento ridotto.
