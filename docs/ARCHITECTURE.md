# Architettura tecnica di ASD Quest

Questo documento spiega come è organizzato il codice, in che ordine vengono caricati i moduli, come funziona lo stato salvato nel browser e quali convenzioni seguire quando si aggiungono contenuti o funzionalità (sia per sviluppatori umani sia per agenti AI).

---

## 1. Filosofia tecnica

- **Zero dipendenze e zero build step:** HTML5, CSS3 (con `light-dark()` e container queries) e JavaScript vanilla ES6.
- **Namespace globale unico (`window.AQ`):** ogni file JS è una IIFE che registra dati o funzioni su `window.AQ`. Non usa moduli ES (`import`/`export`) così l'app funziona anche aprendo direttamente `index.html` da disco (`file://`), senza server obbligatorio.
- **Stato persistito in `localStorage`:** chiave `asdquest.v1` con migrazione retrocompatibile automatica in `AQ.load()`.
- **Separazione contenuti / motore / UI:**
  - `data.js`, `js/story/*.js`, `letters.js` contengono contenuti e dichiarazioni;
  - `game.js` e `rel.js` contengono regole di stato e progressione;
  - `hana-rig.js`, `hana.js` e `dlg.js` gestiscono rig osseo/gesti, rendering WebGL/scenari (`assets/`) e motore dialogo typewriter;
  - `js/ui/*.js` e `ui.js` gestiscono viste, timer, modali, Sakura V4, Impostazioni e delega eventi;
  - `js/types.js` documenta i contratti `@typedef` (zero-build) e `docs/CODE_MAP.md` mantiene l'indice automatico di file, simboli e sezioni.

---

## 2. Ordine di caricamento degli script (INVARIABILE)

In `index.html` i fogli di stile modulari con `@layer` (`css/tokens.css`, `css/base.css`, `css/stage.css`, `css/views.css`, `css/hana-views.css`, `css/settings.css`, `css/emblem.css`, `css/responsive.css`) e gli script devono essere caricati **esattamente** nell'ordine verificato da `EXPECTED_CSS` ed `EXPECTED_SCRIPTS` in `tests/verify.js` (vedi anche l'indice sempre aggiornato in `docs/CODE_MAP.md`):

```text
 1. js/data.js            → Costanti di gioco: piano (PHASES), boss/argomenti (GROUPS, TOPICS),
                            34 carte (CARDS), missioni (QUESTS), tappe (BOND), vestiti (OUTFITS),
                            scenari (SCENES), regali, 29 traguardi (ACH), 11 titoli (TITLES),
                            ranghi Sakura (TIERS) e linee base (LINES).
 2. js/game.js            → Date locali (offset per test), stato AQ.S, persistenza/backup/migrazione,
                            resolver testi AQ.T(), XP/livelli/titoli, serie, missioni, Leitner,
                            registro Moodle, boss, coda AQ.events.
 3. js/hana-rig.js        → Motore 2.0: registro unico vestiti (OUTFIT_SPEC), maschera capelli (RIG),
                            scheletro 24 ossa (BONES, SKIN), gesti (GESTURES), fisica (Body) e regia (Director).
 4. js/hana.js            → Hana a immagini + WebGL LiveMesh (§4.3), occhi a livelli, facciata AQ.Hana,
                            popup errore asset, scenari (AQ.SCENE_SVG, AQ.drawScene).
 5. js/dlg.js             → Parser battute AQ.parseLine() e motore dialogo typewriter AQ.Dlg.
 6. js/story/scenes.js    → 14 scene principali della storia (AQ.STORY, AQ.SCENE_BY).
 7. js/story/dates.js     → 18 appuntamenti interattivi: amici, ripasso, coppia, 18+ (AQ.DATES).
 8. js/story/events.js    → 18 domande del giorno (AQ.QUESTIONS), assenze (AQ.ABSENCE), eventi (AQ.EVENTS).
 9. js/story/promises.js  → Ripasso esercizi (AQ.exerciseScene), 12 scene promesse (AQ.PROMISE_SCENES),
                            iniziative quotidiane di Hana (AQ.INITIATIVES).
10. js/rel.js             → Motore relazione (AQ.Rel): contesto relCtx() con doppio tono (storia + oggi),
                            regia unificata direct(), promesse, scene ramificate, domande, poke e assenze.
11. js/letters.js         → Sistema «La Posta di Hana» (AQ.LETTERS, AQ.LETTER_BY, AQ.Letters):
                            24 contenuti (16 principali + 6 sorprese + 2 piccanti 18+), busta a tempo e risposte.
12. js/ui/shared.js       → Helper UI puri, componenti base e stato effimero centralizzato (AQ._ui.st).
13. js/ui/sakura.js       → Emblema Sakura V4 su Canvas 2D, gemme e cinema promozioni (AQ.Sakura).
14. js/ui/study.js        → Viste di studio: Oggi, Percorso (Piano + Argomenti), Carte.
15. js/ui/hana.js         → Viste di Hana: Relazione, Posta, Stile, Tessera Sakura e Traguardi.
16. js/ui/rifugio.js      → Vista Il Rifugio, strumenti CBT/respiro, spezzettatore e template.
17. js/ui/settings.js     → Finestra Impostazioni a menu laterale, esportazione/importazione e backup.
18. js/ui.js              → Nucleo UI: HUD, modali, timer focus/esame, router SPA (14 route hash),
                            onboarding/greet, quiz, delega eventi (ACT, FORMS) e avvio boot().
```

---

## 3. Schema dello stato (`localStorage["asdquest.v1"]`)

Definito in `AQ.fresh()` dentro `js/game.js`:

```js
{
  v: 1,
  created: 'YYYY-MM-DD',
  name: '',                 // nome del giocatore
  gender: 'n',              // 'm' | 'f' | 'n'
  onboarded: false,
  xp: 30,                   // parte da 30 (effetto gradiente obiettivo)
  petals: 20,               // valuta del negozio (guadagnata solo studiando)
  bond: 0,                  // punti affinità con Hana

  days: {
    'YYYY-MM-DD': {
      min: 0,               // minuti studiati oggi
      sessions: 0,          // sessioni complete oggi
      q: {},                // progresso missioni { questId: count }
      qs: null,             // array dei 3 questId assegnati oggi
      chest: false,         // scrigno giornaliero già aperto
      chestReady: false,    // tutte le missioni completate
      rest: false,          // giorno di riposo settimanale
      mood: null,           // 'ansia'|'troppo'|'noia'|'stanco'|'dubbio'|'bene'
      moodle: false,        // simulazione Moodle completata oggi
      boss: null            // nome del boss sconfitto oggi (se presente)
    }
  },
  streak: { count: 0, best: 0, last: null, freezes: 1 },
  cards: { cardId: { n: 1, box: 1, due: 'YYYY-MM-DD' } },
  review: { cardId: { box: 1, due: 'YYYY-MM-DD', last: null, grade: null } },
  starMax: {},              // livello massimo già pagato per argomento
  transferred: {},          // vecchio ID → nuovo ID o 'archive'
  legacyRaw: '',            // profilo di origine prima della migrazione del corso
  sessions: [],             // fino a 300 voci {day, min, topicId, result, mode, partial}
  exams: [],                // {day, min, score, errors: [{topicId, cause, task, due, tries, last, solved}]}
  pity: 0,                  // garanzia epica/leggendaria entro 10 pescate
  topics: { topicId: 0 },   // 0..3 stelle per argomento
  titles: [1],              // livelli dei titoli ottenuti (livello + argomenti a N stelle); restano anche se una stella scende
  lvPaid: 1,                // ultimo livello di cui sono stati dati i petali (10 + 2 × livello); vecchi salvataggi: livello attuale
  custom: [],               // argomenti personalizzati { id, g, n }
  ach: { achId: 'YYYY-MM-DD' },
  achClaimed: { achId: 'YYYY-MM-DD' }, // traguardi già riscattati (migrazione auto dai vecchi salvataggi)
  owned: { bg: ['aula'] },
  bg: 'aula',               // 'aula'|'biblio'|'camera'|'tempio'|'sakura'
  outfit: 'divisa',         // 'divisa'|'felpa'|'cardigan'|'winter'|'date'|'kimono'|'toga'|'night'

  /* Rifugio */
  wins: [{ d, t, auto }],   // barattolo delle vittorie (max 200)
  plans: [{ if, then, d }], // piani SE-ALLORA (max 20)
  woops: [{ w, o, ob, pl, d }],
  thoughts: [{ d, sit, th, ev, alt }],
  steps: { task: '', list: [{ t, done, rewarded }] },
  tools: {},                // strumenti usati per obiettivo tools5

  seen: {},                 // capitoli/avvisi già mostrati
  claimed: {},              // ricompense capitoli e boss_'groupId'
  letters: {
    unlocked:   { id: 'YYYY-MM-DD' },
    read:       { id: 'YYYY-MM-DD' },
    replies:    { id: { id, tone, text, d } },
    fav:        { id: true },
    surprises:  ['p1', ...],
    sealedSeen: { id: 'YYYY-MM-DD' },
    unsealed:   { id: 'YYYY-MM-DD' }
  },
  plan: null,             // { start, end, exam, weekdays } con domenica = 0
  oral: null,             // { day, result } con rotation, explanation o done
  settings: {
    compact: true,        // preferenza per schermi fino a 767 px
    sound: true, focus: 25, brk: 5,
    bundle: '', exam: '', quiet: false,
    intensity: 'dolce',     // 'dolce' | 'intensa'
    spicy: false,           // true = Tono piccante (18+), combinabile con dolce/intensa
    theme: 'system',        // 'system' | 'light' | 'dark' (applicato come data-theme su <html>)
    motion: 'full'          // 'full' | 'lite' | 'off' (data-motion su <html>; AQ.motion() = 'off' se il sistema chiede «riduci movimento»)
  },
  rel: {
    c: 0, t: 0,             // contatori cumulativi (historyTone): complice vs tenero
    todayTone: null,        // { tone: 'c'|'t', day: 'YYYY-MM-DD', serious: bool, weight: number } | null
    stage: 0,               // indice tappa 0..4 (da AQ.BOND)
    seen: { sceneId: 'YYYY-MM-DD' },
    flags: {},              // scelte salvate (gift, help, answer, exam, herNick, early, promise, ...)
    answers: {},            // risposte alle domande del giorno { q_id: valore }
    ev: {},                 // ultima data di ciascun evento casuale
    promises: [],           // impegni condivisi [{ id, what, when: { at, afterDay }, status, outcome, ... }]
    nick: '',               // soprannome scelto in R1 ('' = usa name)
    lastOpen: null, qDay: null, dateDay: null, lastDate: null,
    examDone: null, ended: null, // 'couple' | 'friend' | null
    pout: null
  },
  session: null,            // timer attivo salvato contro reload
  stats: { min: 0, sessions: 0, quiz: 0, worry: 0, moodle: 0, night: 0, breaks: 0, returns: 0, gifts: 0, firstBoss: '' }
}
```

> **Regola di retrocompatibilità:** ogni nuovo campo aggiunto in `AQ.fresh()` deve essere inizializzato in sicurezza anche in `AQ.load()` (e per oggetti annidati come `rel` o `letters`, verificare esplicitamente le sotto-chiavi). Non cambiare mai `v: 1` o `AQ.KEY` senza migrazione.

---

### Sostituzione del profilo

`AQ.parseBackup()` legge il profilo v1 o il contenitore v2, controlla la struttura e normalizza giorni, carte e timer prima dell’anteprima. Una sessione priva dei tempi necessari viene ignorata. Il caricamento locale prova anche `.bak` se la struttura principale è danneggiata.

Importazione, ripristino e reset passano per `AQ.applyBackup()`. Prima si scrive il profilo uscente in `.snap`, poi il nuovo in `.bak` e infine nella chiave primaria. Lo stato in memoria cambia solo dopo l’ultima scrittura. In caso di errore si tenta di ripristinare le copie precedenti in ordine inverso e si segnala il problema. I metadati restano facoltativi. Le scritture su chiavi diverse di localStorage non costituiscono una transazione atomica.

Il cambio di piano archivia anche il profilo uscente in `asdquest.v1.campaign`, indipendente da `.snap`. La copia di soli progressi parte da `AQ.fresh()` e trasferisce esclusivamente campi ammessi. Esclude anche `legacyRaw` e i traguardi del Rifugio e di Hana. Il nome file e il riepilogo derivano dalla copia ridotta. `AQ.eraseProfile()` rimuove le cinque chiavi del gioco. Il blocco delle scritture evita che la chiusura della pagina ricrei il profilo.

### Calendario e missioni

`AQ.PHASES` e `AQ.PLAN_END` definiscono il modello originale. Le viste e le regole usano `AQ.phases()` e `AQ.planEnd()`. `AQ.makePlan()` ricostruisce le date dalle preferenze senza modificare lo stato. L’interfaccia non permette più di creare piani personalizzati: questa logica resta per i salvataggi che ne hanno già uno. Riserva una giornata a ogni capitolo e una seconda alla correzione di Moodle. Distribuisce le altre secondo le durate originali. I giorni liberi sono esclusi da obiettivi di capitolo, assenze e interruzioni della serie. La missione facoltativa da cinque minuti permette comunque di giocare. `AQ.milestone()` colloca le tappe della relazione nella stessa frazione del rispettivo capitolo. Le festività seguono giorno e mese reali.

`AQ.examDay()` usa la data scelta o, in mancanza, la fine del piano. `AQ.examPassed()` considera conclusa la prova dalla conferma esplicita o dalle 18 locali del giorno dell’appello. In mantenimento la timeline riepiloga la prima settimana, mentre Oggi continua senza un limite di sette giorni.

`AQ.questsFor()` conserva i progressi e sostituisce automaticamente gli obiettivi irrealizzabili di oggi. La missione mattutina viene accreditata all’avvio di una sessione di studio dalle 5 alle 10:59. La scelta sostitutiva è deterministica e viene salvata. L’evento in corso ha precedenza sulla sostituzione, così anche l’ultima stella disponibile viene conteggiata.

### Studio, compatibilità e progressione

`AQ.Rel.exerciseFor()` seleziona un errore aperto in scadenza. Le promesse sui grafi e sugli alberi possono usare `AQ.exerciseScene()` al posto della domanda generica. Il rinvio sposta la data senza consumare tentativi. La risposta sulla carta e la conferma di aver risolto l’esercizio sono passaggi distinti. `AQ.recordOral()` conserva l’ultimo esito della prova AVL separatamente da stelle e boss.

`AQ.TOPIC_CARDS` collega argomenti e carte. La fonte delle scadenze è `review`. Le carte possedute mantengono anche scatola e scadenza per compatibilità con i vecchi client. La pratica libera evita `AQ.answer()`. `AQ.collect()` attiva solo le domande prive di programmazione. Il ripasso programmato conta una volta per giorno e ID anche se la risposta sbagliata torna subito disponibile.

`cleanStudy()` inizializza i nuovi dati in fase di caricamento e anteprima. Le corrispondenze dirette di `AQ.OLD_TOPICS` conservano il massimo tra i due programmi. Per le altre serve una scelta esplicita. `transferred` evita riapplicazioni dopo una correzione manuale. I vecchi ID dei traguardi `night_owl` e `maratona` sono conservati per non ripagare traguardi già ottenuti. Ora corrispondono alla pausa completata e al rientro dopo un giorno di riposo.

`AQ.nextStudy()` dà precedenza alle correzioni scadute anche oltre il capitolo Moodle, poi alle carte da riprovare e al programma. A parità di obiettivo privilegia gli argomenti meno recenti.

## 4. Convenzioni e mini-DSL dei contenuti

### 4.1 Testi adattivi al genere e segnaposto (`AQ.T()`)
`AQ.T(str)` in `js/game.js` trasforma:
- `[maschile|femminile]` → es. `pront[o|a]` diventa `pronto` (`m`), `pronta` (`f`), `pronto/a` (`n`).
- `[maschile|femminile|neutro]` → forma neutra esplicita quando `a/b` non basta, es. `[un compagno|una compagna|un/a compagno/a]`.
- `{name}` → nome del giocatore (`AQ.S.name || 'tu'`).
- `{nick}` → soprannome scelto in `R1`, con fallback automatico a `{name}`.
- `{herNick}` → soprannome dato a Hana in `R1`, con fallback a `'Hana'`.

In `AQ.Dlg.fill()` vengono poi sostituiti eventuali segnaposto temporanei in `AQ.Dlg.vars` (`{min}`, `{streak}`, `{level}`, `{title}`, `{rarity}`).

### 4.2 Formato delle battute di Hana (`"espressione|testo"`)
Le 14 espressioni valide definite in `js/hana.js` (`AQ.Hana.EXPR`) sono:
`normal`, `happy`, `proud`, `calm`, `surprised`, `worried`, `focus`, `wink`, `sleepy`, `love`, `pout`, `shy`, `teary`, `heated`.
Ogni espressione corrisponde a `assets/hana/face-<espressione>.webp`.

Se manca il prefisso (es. didascalie tra parentesi), l'espressione corrente di Hana resta invariata.

### 4.3 Scenari e vestiti validi
- **Scenari (`AQ.SCENES` / `AQ.SCENE_SVG`):** `aula`, `biblio`, `camera`, `tempio`, `sakura` nel negozio; `bar`, `fuochi`, `inverno` disponibili solo per scene e appuntamenti.
- **Vestiti (`AQ.OUTFITS` + `AQ._hanaRig.OUTFIT_SPEC`):** `divisa`, `felpa`, `cardigan`, `winter`, `date`, `kimono`, `toga`, `night` (immagini `assets/hana/body-<vestito>.webp`; `night` visibile con `settings.spicy`). Tutti i parametri fisici/scheletrici di un vestito vivono in un unico registro `OUTFIT_SPEC` in `js/hana-rig.js`.

**Hana viva in WebGL (`LiveMesh` in `js/hana.js`).** Il vestito è disegnato su una griglia 96×144 deformata nel vertex shader
(respiro, busto, ciuffo, capelli, fiocco, gonna, poi le 24 ossa del corpo); il viso dell'espressione è composto nello
shader sopra la testa in movimento. Regole:

- **Capelli al vento senza zone fisse:** all'avvio, quando tutti i vestiti sono caricati, si legge ogni `body-*.webp`
  rimpicciolito e si cercano i pixel rosa-capelli (`RIG.isHair`). Un pixel conta come capelli se è rosa in almeno 3/4 dei vestiti
  **e** nel vestito indossato: maglione rosa, sciarpa e fiori del kimono restano fermi, e il tocco della toga non ondeggia.
  Se le immagini non si possono leggere si usano le vecchie zone fisse (`RIG.fallback`).
- **Gonna e fiocco per vestito:** `OUTFIT_RIG` (0 = fermo, 1 = pieno); con la felpa niente gonna (sotto ci sono i leggings).
  Un nuovo vestito va aggiunto anche qui e in `OUTFIT_JIGGLE`, con i capelli nella stessa posizione degli altri.
- **Ossa, gesti e regia (Motore 2.0, [DESIGN-MOTORE.md](DESIGN-MOTORE.md)):** `BONES` è lo scheletro, `SKIN.weights` ricava i pesi
  di ogni vestito (4 ossa per vertice, calcolati nel tempo libero), `Body` muove i canali del corpo con una molla ciascuno,
  `GESTURES` contiene le pose e `Director` sceglie un gesto ogni tanto quando non succede niente. `A.Hana.react(kind, gesto, pri)`
  è l'ingresso per gli eventi: la precedenza è tocco > evento > dialogo > regia. Finché i pesi non sono pronti, o senza WebGL,
  valgono le rotazioni rigide dello shader e le animazioni CSS `r-*`. Solo con Animazioni «Complete» ci sono gesti e regia.
  Un nuovo vestito va aggiunto anche in `OUTFIT_ARM`.
- **Vento a raffiche:** `SCENE_WIND` per scenario, modulato da onde lente a frequenze non multiple.
- **Qualità:** le texture sono rimpicciolite dal browser a ~1,5× la dimensione sullo schermo (a scalini di 1/8, ricaricate se la
  scena cambia molto dimensione) e caricate premoltiplicate; niente antialiasing multisample.
- **Prestazioni:** si disegna un fotogramma ogni N di `requestAnimationFrame`, con N intero scelto dal refresh stimato
  (≈72 fps a 144 Hz, 60 a 120 Hz, tutti a 60 Hz). Ciclo fermo con scheda nascosta, scena ridotta o Animazioni «Ferme».
- **Contesto WebGL perso** (telefono in background, GPU azzerata): torna subito l'immagine statica; al ripristino si ricostruiscono
  programma, griglia e texture. Se il WebGL non parte resta sempre l'Hana a immagini.
- **Occhi a livelli:** per ogni espressione con almeno un occhio aperto c'è `assets/hana/eyes-<espressione>.webp`
  (WebP senza perdita, 4 strisce grandi come `EYES_BOX`: bianco dell'occhio con l'iride tolta, iride da sola, occhio chiuso,
  dati). Lo shader (`applyEyes`) fa scorrere l'iride solo dentro l'apertura, quindi ciglia, ciocche e montatura degli occhiali
  restano davanti; nel battito la palpebra scende colonna per colonna seguendo la forma dell'occhio, con la pelle e il rossore
  della stessa espressione. Gli atlanti si ricavano dai `face-*.webp` con `python tools/build_eye_layers.py` (lo lancia anche
  `build_assets.py`): **dopo aver cambiato un viso vanno rigenerati**. Con
  `--chiusi DIR` usa gli occhi chiusi disegnati per ogni espressione (`DIR/face-<espressione>.png`, 236×202): quelli attuali
  sono in `prove-stile/sorgenti/v3-capelli-fedeli/closed_fin`, senza l'opzione tutte le espressioni ricavano la palpebra da `eyes-closed.webp`. Finché un atlante non è caricato gli occhi restano quelli
  del disegno. `calm` e `happy` hanno già gli occhi chiusi e non ne hanno; in `wink` si muove solo l'occhio destro.

### 4.4 Scene della storia e appuntamenti (`js/story/*.js`)
```js
{
  id: 'R3b',
  t: 'Titolo nel diario',
  at: ['after'],            // 'open' (apertura), 'after' (fine sessione), [] (manuale)
  bg: 'aula',               // opzionale: scenario temporaneo
  outfit: 'cardigan',       // opzionale: vestito temporaneo
  bond: 8,                  // affinità bonus alla fine
  ok: c => boolean,         // condizione di attivazione
  beats: c => [             // array o funzione(c) di beat
    {
      if: x => boolean,     // opzionale: salta il beat se falso
      fx: 'fade',           // opzionale: dissolvenza scura (.fadeov)
      lines: ['happy|...'], // stringhe o funzioni(c)
      ch: [                 // opzionale: scelte del giocatore
        { l: 'Etichetta', tone: 'c', set: { chiave: 'val' }, fx: 'fade', if: x => true, lines: ['...'] }
      ]
    }
  ],
  end: c => { ... },        // opzionale: side-effect a fine scena
  chain: c => 'ID'          // opzionale: scena da avviare subito dopo
}
```

### 4.5 Lettere, cartoline e bigliettini (`js/letters.js`)
```js
{
  id: 'id_unico',
  fmt: 'letter',            // 'letter' (busta) | 'card' (cartolina) | 'note' (bigliettino)
  cat: 'story',             // 'story' | 'study' | 'care' | 'secret'
  scene: 'sakura',          // richiesto se fmt === 'card'
  secret: false,            // true = pool bigliettini a sorpresa (no indizio singolo)
  t: 'Titolo visibile da sbloccata',
  lockedTitle: 'Titolo non-spoiler da bloccata',
  hint: 'Indizio chiaro su come sbloccarla.',
  meta: 'Luogo · orario',
  sign: 'Firma (stringa o fn(c))',
  sealedUntil: c => c.exam, // opzionale: resta sigillata fino alla data
  ok: c => boolean,         // condizione di sblocco automatico in AQ.Letters.sync()
  body: c => ['Paragrafo 1', 'Paragrafo 2'], // supporta \n e ~~barrato~~
  replies: [                // opzionale: risposta a scelta (+4 affinità, sposta c/t)
    { id: 'c', tone: 'c', l: 'Testo pulsante', text: 'Risposta salvata', react: 'wink|Reazione di Hana' }
  ]
}
```

### 4.6 Eventi e delega UI (`AQ.events`, `data-act`, `data-form`)
- `game.js` e `letters.js` non manipolano il DOM: spingono oggetti tipizzati in `AQ.events` (`toast`, `level`, `title`, `emblem`, `ach`, `allquests`, `bond`, `letter`, `freeze`). `rel.js` gestisce le transizioni di scena (`fade`/`warm` su `#stage`) e chiama `AQ.ui` a fine scena per sincronizzare toast e vista.
- `ui.js` svuota la coda con `flush(speak)` per mostrare toast, suoni, coriandoli e aggiornare `#mailBadge` e la barra di stato.
- Tutti i click sui controlli passano da un singolo listener delegato su `document` tramite `data-act="chiaveInACT"` e `data-arg="valore"`, e tutti i form tramite `data-form="chiaveInFORMS"` (validati su tutti i moduli `js/ui/*.js` da `tests/verify.js`).
- Tutto l'HTML dinamico inserito via template string passa sempre da `esc(...)` (o `T(...)`, che fa `esc(AQ.T(s))`) per prevenire XSS.

---

## 5. Ricette rapide per modifiche comuni

- **Aggiungere una carta di ripasso:** aggiungi un oggetto in `AQ.CARDS` (`js/data.js`) con `id`, `r` (`c|r|e|l`), `n`, `cx`, `f`, `q`, `a`.
- **Aggiungere un argomento:** aggiungi in `AQ.TOPICS` (`js/data.js`) associandolo a uno dei `g` in `AQ.GROUPS`.
- **Aggiungere una lettera o cartolina:** aggiungi un oggetto in `AQ.LETTERS` (`js/letters.js`) con `ok(c)`, `lockedTitle`, `hint`, `body(c)` e (opzionale) `replies`. Verrà sincronizzata, mostrata con indizio e protetta dal badge non lette automaticamente.
- **Aggiungere un appuntamento:** aggiungi in `AQ.DATES` (`js/story/dates.js`) con `kind` (`'amici'|'ripasso'|'coppia'`) e almeno una scelta `ch`.
- **Aggiornare la mappa del codice dopo cambi strutturali:** esegui `node tools/gen_code_map.js`.
- **Testare senza aspettare i giorni reali:** dalla console del browser puoi spostare la data virtuale con `AQ.offset = 10` (avanza di 10 giorni) e chiamare `AQ.Letters.sync(); AQ.ui.render();`.
- **Verificare prima di ogni commit:** esegui `node tests/verify.js`.
