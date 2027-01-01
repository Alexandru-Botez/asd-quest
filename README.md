# ASD Quest con Hana

**ASD Quest** è una web app in stile visual novel per preparare l'esame universitario di **Algoritmi e Strutture Dati** (ASD). Combina un piano di studio guidato, tecniche di apprendimento basate su evidenze scientifiche, strumenti per gestire ansia e procrastinazione e una storia romantica a fuoco lento con **Hana** (studentessa del terzo anno che ha superato ASD al secondo tentativo).

Nessuna dipendenza, nessun account, nessun build step: è tutto HTML, CSS e JavaScript puro salvato nel browser.

---

## Avvio rapido

Puoi avviarlo in due modi:

1. **Direttamente dal file:** fai doppio clic su `index.html`.
2. **Con un server locale (consigliato):**
   ```bash
   python -m http.server 8765
   ```
   poi apri `http://localhost:8765` nel browser.

I progressi restano nel `localStorage` del browser (`asdquest.v1`). Dalla pagina **Opzioni** puoi esportare e reimportare un backup JSON in qualsiasi momento.

---

## Cosa trovi nell'app

- **Oggi:** timer di focus (15–50 min), modalità *«Solo 5 minuti»* per sbloccarsi, simulazioni scritte Moodle senza interruzioni (2–3 ore), 3 missioni giornaliere con scrigno, serie con protezioni e giorno di riposo settimanale.
- **Percorso:**
  - *Piano:* una timeline con le date in evidenza, il conto alla rovescia all'esame, i 5 capitoli dal 2 gennaio al 3 febbraio (6° appello UniFi) con lo stato di ogni giorno e la ricompensa di fine capitolo;
  - *Argomenti:* i 19 argomenti del corso divisi in 5 gruppi, ciascuno con un **boss** da sconfiggere portando tutti gli argomenti al livello «Orale» (appunti → esercizi → spiegazione a voce); ogni livello ha una scadenza legata a un capitolo.
- **Carte:** 34 carte collezionabili (Comuni, Rare, Epiche, Leggendarie con garanzia epica ogni 10 pescate). Ogni carta è una domanda d'esame ripassata con un sistema a scatole distanziato (Leitner).
- **Hana** *(Bento Hub in cima con 5 tessere vive: Relazione · Posta · Stile · Tessera · Traguardi)*:
  - **Relazione, Negozio & Diario:** timeline orizzontale delle 6 tappe da *Conoscente* a *Insieme*, doppio tono *Complice* / *Tenero* (storia della relazione + tono di oggi), modalità *Dolce* o *Intensa* (+ *Tono piccante 18+*), 18 **appuntamenti interattivi** (15 base + 3 dedicati 18+), **Promesse condivise**, **Negozio** con regali visivi e protezione serie, e **Diario dei ricordi** per rileggere le 14 scene della storia;
  - **Posta di Hana:** 24 contenuti (16 buste/cartoline/post-it + 6 bigliettini a sorpresa + 2 extra 18+, inclusa lettera d'emergenza per l'ansia e busta sigillata fino alla mattina dell'esame), con **risposte a scelta**, **indizi** di sblocco, preferite ★ e badge non lette;
  - **Stile:** personalizzazione estetica con Vestiti e Scenari di Hana;
  - **Tessera dello studente** con XP, 11 titoli legati agli argomenti e 5 petali che si illuminano sconfiggendo i boss. Il Sakura evolve ogni due livelli dal 2 al 20. Dalla **Galleria Sakura** puoi vedere quanto manca al prossimo rango e rivedere le promozioni conquistate. Per aprire la tessera tocca il livello nella barra in alto.
  - **Traguardi:** 29 obiettivi in 4 fasce (*Bronzo / Argento / Oro / Hana*, inclusi 3 segreti), contatore delle **stelline conquistate (`★`)**, barre di avanzamento live, box *Vicini al traguardo* e **riscatto premio animato**.
- **Rifugio:** check-in dell'umore, respiro guidato (sospiro ciclico / respiro quadrato), svuota-preoccupazioni con timer da 10 minuti, riformulazione cognitiva, spezzettatore di compiti, piani SE-ALLORA + WOOP, barattolo delle vittorie e scheda perdonarsi.
- **Opzioni:** nome, genere (`m`/`f`/`n`), durate timer, data esame, premio abbinato, carattere di Hana (*Dolce*/*Intensa*), suoni, tema, animazioni (*Complete*/*Leggere*/*Ferme*) e backup.

---

## Come organizzare il ripasso

- **Oggi** propone un’attività in base alle correzioni in scadenza, agli errori del quiz e al prossimo obiettivo. Puoi cambiare argomento e durata. A fine focus scegli se registrare appunti, esercizi o spiegazione orale. La cronologia conserva le ultime 300 sessioni.
- **Carte → Studia per argomento** e **Percorso → Argomenti → Ripassa** danno accesso alle 34 domande anche senza averle pescate. La pratica libera lascia invariati i progressi. Con «Programma le nuove» aggiungi le domande al ripasso di oggi senza cambiare le scadenze esistenti.
- Nel **ripasso programmato**, «Non sapevo» permette di riprovare subito e «Quasi» ripropone la carta domani. Il riepilogo mostra le date esatte. Solo il primo tentativo per carta e giorno assegna XP e conta per la missione.
- **Oggi → Registro Moodle** conserva le prove a tempo. Puoi inserire una prova esterna, annotare voto, causa dell’errore ed esercizio, poi segnare un tentativo riuscito o ritentare domani. L’inserimento è manuale e locale. Le prove esterne non aggiungono minuti o premi.
- **Percorso → Argomenti** mostra le associazioni con il vecchio corso. Le equivalenze certe sono automatiche. Puoi confermare le altre, conservarle in archivio e scaricare il profilo originale. Il backup include anche la cronologia, il registro e l’eventuale profilo precedente.

La serie richiede cinque minuti complessivi di studio al giorno, salvo riposo e protezioni. Correggere una stella è sempre possibile. Il premio si ottiene solo superando il massimo raggiunto su quell’argomento.

## Ripasso e orale con Hana

- **Oggi** propone un ripasso con Hana per gli errori di grafi e alberi in scadenza. Puoi rimandare senza registrare un tentativo. Dopo la risposta, conferma se hai rifatto anche l’esercizio originale.
- **Percorso → Argomenti → Alberi** offre una prova orale facoltativa sulla Quercia Sbilanciata. Confronta la spiegazione con la soluzione e scegli cosa riprendere. L’app non registra l’audio e conserva le vittorie già ottenute.
- **Su telefono** trovi Focus e Solo 5 minuti in alto. La freccia accanto a Hana salva la preferenza di visualizzazione. Durante il timer la scena si apre per mostrare i comandi.

## Scegliere quali dati conservare

In **Opzioni → Dati**, il backup completo include anche i testi del Rifugio, le risposte, il registro e l’eventuale profilo originale migrato. La campagna precedente si scarica separatamente. La copia **Solo progressi** trasferisce i risultati di studio, le carte con le scadenze e i premi del corso in un profilo nuovo. Importare una copia sostituisce il profilo attivo.

**Ricomincia da zero** lascia una copia recuperabile. **Elimina definitivamente** richiede di digitare `ELIMINA` e rimuove anche le copie locali e i metadati. I file già scaricati restano sul dispositivo.

## Il piano di studio predefinito

| Date | Capitolo | Fase | Obiettivo |
|---|---|---|---|
| 2–9 gennaio | Capitolo 1 · *Il quaderno disordinato* | Appunti (Notion → Obsidian + dispense) | 3 ore / giorno |
| 10–14 gennaio | Capitolo 2 · *La palestra degli esercizi* | Teoria → esercizi | 2–3 ore / giorno |
| 15–18 gennaio | Capitolo 3 · *La mappa segreta* | Schema personale (passaggi e complessità) | 1 ora / giorno |
| 19–27 gennaio | Capitolo 4 · *Le prove del drago Moodle* | Scritti Moodle (prova e correzione a giorni alterni) | 2–3 h prova · 1 h correzione |
| 28 gen – 3 feb | Capitolo 5 · *Le carte della memoria* | Anki + prove pratiche Moodle (6° appello UniFi: 3 febbraio 2027) | 2 ore / giorno |

---

## Struttura del progetto

```text
asd-quest/
├── index.html              # Struttura della pagina e ordine di caricamento script
├── css/                    # Stili modulari con @layer: tokens, base, stage, views, hana-views, settings, emblem, responsive
├── js/
│   ├── data.js             # Piano, argomenti, 34 carte, missioni, obiettivi, linee base
│   ├── game.js             # Stato, localStorage/backup, comandi Session/Rifugio/Profile, AQ.T(), XP, serie, Leitner, boss
│   ├── hana-rig.js         # Motore 2.0: registro vestiti OUTFIT_SPEC, 24 ossa, gesti e regia
│   ├── hana.js             # Hana WebGL LiveMesh, occhi a livelli e scenari (assets/)
│   ├── dlg.js              # Parser battute (AQ.parseLine) e motore dialogo typewriter (AQ.Dlg)
│   ├── story/              # Contenuti narrativi modulari: scenes.js, dates.js, events.js, promises.js
│   ├── rel.js              # Motore puro della relazione (zero DOM, hook onEffect, regia, promesse, doppio tono)
│   ├── letters.js          # Sistema «La Posta di Hana» (24 lettere/cartoline/post-it + risposte)
│   ├── ui/                 # Viste e sottosistemi UI: shared, sakura, study, hana, rifugio, settings
│   ├── ui.js               # Nucleo UI: HUD, modali, timer, router SPA, delega ACT/FORMS, boot
│   └── types.js            # Contratti JSDoc @typedef (zero-build, per IDE e agenti AI)
├── tools/
│   ├── gen_code_map.js     # Rigenera/verifica docs/CODE_MAP.md (zero dipendenze)
│   └── build_eye_layers.py # Ricava gli atlanti occhi a livelli dai face-*.webp
├── tests/
│   ├── verify.js           # Runner test zero-dipendenze (--only=<suite>, --list)
│   └── suites/             # Suite per dominio: core.js, rel.js, ui.js, hana.js, fitness.js
├── docs/
│   ├── CODE_MAP.md         # Indice automatico di moduli, simboli, sezioni e doc
│   ├── ARCHITECTURE.md     # Guida tecnica: script, stato, DSL e ricette di modifica
│   ├── DESIGN-*.md         # Specifiche di barra, Oggi, livelli/Sakura, Motore 2.0, relazione
│   ├── archive/            # Documenti storici superati (ignorati dagli agenti AI)
│   └── RESEARCH.md         # Studi scientifici dietro le meccaniche di studio e il Rifugio
├── AGENTS.md               # Indice snello e invarianti per agenti AI
└── README.md               # Questo file
```

---

## Personalizzare il corso

- **Argomenti del tuo corso:** aggiungili direttamente dalla pagina *Percorso → Argomenti* oppure modifica `AQ.TOPICS` in `js/data.js`.
- Per cambiare le date usa **Percorso → Piano**. Il modello predefinito è in `AQ.PHASES` in `js/data.js`.
- **Data dell'esame:** impostala nella pagina **Opzioni** per attivare il conto alla rovescia, la busta della mattina dell'esame e la scena finale *All'uscita*.
- **Nuovi contenuti (carte, scene, lettere):** consulta le ricette pronte in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## Test e sviluppo (anche per agenti AI)

La suite di verifica automatica non richiede installazioni (`npm` non serve):

```bash
node tests/verify.js
```

Il workflow `.github/workflows/verify.yml` esegue la suite a ogni push e pull request. I test usano un orologio e una sequenza casuale deterministici.

Verifica sintassi e ordine di caricamento di tutti gli script, coerenza di espressioni/scenari/vestiti/azioni UI, accordi di genere in tutte e tre le forme (`m`/`f`/`n`), migrazione dei salvataggi e rendering di tutte le viste.

Se stai lavorando sul progetto con un **agente AI**, il punto di ingresso è [AGENTS.md](AGENTS.md) insieme a [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## Nota importante

Hana è una compagna di studio, non sostituisce un professionista. Se l'ansia è forte o persistente, rivolgiti al servizio di counseling psicologico della tua università (Telefono Amico Italia: `02 2327 2327` · Emergenze: `112`).
