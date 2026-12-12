# AGENTS.md — Guida per agenti AI su ASD Quest

Questo file raccoglie tutto ciò che un agente AI deve sapere prima di leggere, modificare o testare **ASD Quest con Hana**.

---

## 1. Panoramica rapida

- **Cos'è:** web app single-page in italiano per preparare l'esame universitario di *Algoritmi e Strutture Dati* (ASD), che unisce timer di studio/gamification, strumenti psicologici anti-procrastinazione e visual novel romantica con Hana.
- **Stack:** HTML5 + CSS3 + JavaScript vanilla ES6, **zero dipendenze**, **zero build step**, **zero bundler**. Deve sempre funzionare sia con `python -m http.server 8765` sia aprendo direttamente `index.html` via `file://`.
- **Namespace:** tutto vive su `window.AQ` tramite IIFE (niente ES modules `import`/`export` per compatibilità `file://`).
- **Lingua:** tutta la UI, i dialoghi, le lettere e la documentazione sono in **italiano**.

---

## 2. Mappa del repository

```text
.
├── index.html              # Struttura SPA, sprite SVG, barra di stato, stage Hana, viste
├── css/
│   └── style.css           # Tema chiaro/scuro (light-dark), layout desktop+mobile, posta/lettere
├── js/                     # ORDINE DI CARICAMENTO FISSO IN index.html:
│   ├── data.js             # 1. Piano di studio, argomenti/boss, 34 carte, missioni, obiettivi, linee base
│   ├── game.js             # 2. Stato AQ.S, localStorage, AQ.T(), XP, serie, missioni, Leitner, boss
│   ├── hana.js             # 3. Hana con immagini (13 espressioni, 7 vestiti), 8 scenari, popup errore immagini, AQ.Dlg typewriter
│   ├── story.js            # 4. 14 scene storia, 15 appuntamenti interattivi, 18 domande, 40+ eventi
│   ├── rel.js              # 5. Motore relazione AQ.Rel (tappe, tono c/t, assenze, saluti, poke)
│   ├── letters.js          # 6. «La Posta di Hana»: 16 lettere/cartoline/post-it + 6 sorprese + risposte
│   └── ui.js               # 7. Rendering viste, timer focus/esame, Rifugio, modali, delega ACT/FORMS
├── assets/
│   ├── hana/               # body-<vestito>.webp + face-<espressione>.webp (ritagli sfumati), eyes-<espressione>.webp (occhi a livelli), eyes-closed, mouth-talk
│   └── scene/              # <scenario>.webp
├── tools/
│   ├── build_assets.py     # Rigenera assets/ dalle PNG generate (serve Pillow, solo per chi prepara le immagini)
│   └── build_eye_layers.py # Ricava gli occhi a livelli (eyes-<espressione>.webp) dai face-*.webp (--chiusi DIR: occhi chiusi disegnati)
├── prove-stile/            # Sorgenti delle immagini di Hana (non usata dal gioco): leggi sorgenti/v3-capelli-fedeli/LEGGIMI.md
├── tests/
│   └── verify.js           # Suite automatica zero-dipendenze (Node.js >= 18)
├── docs/
│   ├── ARCHITECTURE.md     # Schema stato localStorage, DSL scene/lettere, ricette dettagliate
│   ├── DESIGN-MOTORE.md    # Motore 2.0: ossa, gesti e regia di Hana (fase 1 fatta, braccia e mani da approvare)
│   ├── DESIGN-RELAZIONE.md # Design narrativo, tappe, tono, limiti etici, posta di Hana
│   ├── DESIGN-UI.md        # Regole di layout, tipografia, componenti, accessibilità
│   └── RESEARCH.md         # Basi scientifiche delle meccaniche di studio e del Rifugio
├── AGENTS.md               # Questo file (istruzioni per agenti AI)
└── README.md               # Guida introduttiva per umani
```

Per dettagli tecnici completi (schema `localStorage`, DSL di scene e lettere, eventi) leggi `docs/ARCHITECTURE.md`.

---

## 3. Regole obbligatorie (NON rompere questi invarianti)

### Codice e architettura
1. **Nessuna dipendenza esterna o bundler:** non aggiungere `npm install`, React, Tailwind, CDN JS o ES modules (`type="module"`).
2. **Ordine degli script in `index.html`:** mantenere sempre `data.js → game.js → hana.js → story.js → rel.js → letters.js → ui.js`.
3. **Migrazione salvataggi (`localStorage["asdquest.v1"]`):** qualsiasi nuovo campo aggiunto a `AQ.fresh()` in `js/game.js` **deve** essere gestito anche in `AQ.load()` così i vecchi salvataggi non si rompono mai.
4. **Sicurezza XSS:** in `js/ui.js`, qualsiasi stringa utente o dinamica inserita in HTML deve passare da `esc(...)` o `T(...)`.
5. **UI & Accessibilità (vedi `docs/DESIGN-UI.md`):**
   - usare `light-dark(...)` e variabili CSS già definite in `:root` (deve funzionare sia in chiaro sia in scuro);
   - aree toccabili minime `44px`;
   - rispettare il movimento: `@media (prefers-reduced-motion: reduce)` e la scelta Impostazioni › Aspetto › Animazioni (`data-motion` su `<html>`: `full` / `lite` / `off`; in JS `AQ.motion()`, dove «riduci movimento» del sistema vale sempre `off`). Effetti decorativi (particelle, salti, parallasse, coriandoli) solo con `AQ.motion() === 'full'`;
   - un solo pulsante principale (`.btn` verde acqua) per scheda.

### Italiano, genere e contenuti narrativi
6. **Accordo di genere obbligatorio:** il giocatore può scegliere maschile (`m`), femminile (`f`) o neutro (`n`). Usa **sempre** i tag di `AQ.T()`:
   - `[o|a]` → es. `pront[o|a]`, `tornat[o|a]`;
   - `[m|f|n]` → quando la forma neutra richiede un testo dedicato, es. `[un compagno|una compagna|un/a compagno/a]`.
   - Usa `{nick}` (fallback automatico a `{name}`) nei dialoghi e nelle lettere dopo l'onboarding; usa `{herNick}` per il soprannome di Hana.
7. **Espressioni, scenari e vestiti validi:**
   - Espressioni (`"expr|testo"`): `normal`, `happy`, `proud`, `calm`, `surprised`, `worried`, `focus`, `wink`, `sleepy`, `love`, `pout`, `shy`, `teary`, `heated`.
   - Scenari (`bg`/`scene`): `aula`, `biblio`, `camera`, `tempio`, `sakura` (nel negozio); `bar`, `fuochi` (tempio con i fuochi), `inverno` (parco d'inverno) solo per scene e appuntamenti.
   - Vestiti (`outfit`): `divisa`, `felpa`, `cardigan`, `winter`, `date`, `kimono`, `toga`, `night` (`night` visibile quando è attivo `settings.spicy`).
   - **Immagini di Hana:** tutte condividono l'inquadratura 1024×1536 della base; lo stile attuale si rigenera in locale con ComfyUI seguendo `prove-stile/sorgenti/v3-capelli-fedeli/LEGGIMI.md`. `tools/build_assets.py <cartella PNG>` è il percorso precedente: riscrive tutto `assets/` dalle PNG che riceve, quindi non usarlo con i disegni vecchi. Non c'è grafica di riserva: se un'immagine non si carica compare un popup d'errore.
8. **Tono e limiti etici di Hana (vedi `docs/DESIGN-RELAZIONE.md`):**
   - Hana è una studentessa universitaria adulta di **20 anni** (terzo anno di Informatica).
   - Nelle tappe alte (*Confidente* → *Qualcosa di più* → *Insieme*) sono previsti flirt esplicito, doppi sensi, desiderio, baci appassionati e momenti intimi/sensuali che chiudono con dissolvenza (`fx: 'fade'`), senza descrizioni pornografiche esplicite.
   - **Limiti fissi inviolabili:** mai senso di colpa o punizioni; mai togliere XP/affinità/petali; mai broncio o gelosia nei giorni con check-in `ansia` o `troppo` (inclusa la protezione `checkAbsence` in `opening()`); il voto dell'esame non blocca la confessione; il rifiuto della confessione resta dolce e senza penalità.

---

## 4. Dove intervenire per i compiti più frequenti

| Compito | File da modificare |
|---|---|
| Modificare piano di studio, argomenti, carte o missioni | `js/data.js` |
| Modificare regole XP, serie, Leitner, negozio o salvataggio | `js/game.js` |
| Aggiungere/modificare scene storia, appuntamenti, domande o eventi | `js/story.js` (e `js/rel.js` se servono nuove regole) |
| Aggiungere/modificare lettere, cartoline, bigliettini o risposte | `js/letters.js` |
| Modificare gesti, ossa o regia di Hana | `GESTURES`, `BONES`, `Director` in `js/hana.js` (vedi `docs/DESIGN-MOTORE.md`) |
| Modificare immagini di Hana, espressioni o scenari | `assets/` (Hana: `prove-stile/sorgenti/v3-capelli-fedeli/`) e `js/hana.js` |
| Modificare viste, modali, badge, timer o strumenti del Rifugio | `js/ui.js`, `css/style.css`, `index.html` |

---

## 5. Verifica obbligatoria prima di concludere

Dopo qualsiasi modifica al codice o ai testi, esegui la suite automatica zero-dipendenze:

```bash
node tests/verify.js
```

Lo script controlla automaticamente:
- sintassi e ordine di caricamento di tutti gli script in `index.html`;
- assenza di espressioni, scenari o vestiti inesistenti;
- validità di tutti i `data-act` e `data-form` renderizzati in `ui.js`;
- assenza di tag `[o|a]` o `{nick}` non risolti ed errori di genere su tutti i testi in `m`, `f`, `n`;
- migrazione dei salvataggi legacy (`letters: {}`), sistema posta (22 elementi, busta sigillata, risposte, sorprese), flussi della storia (`R6`, `R8`, `R10`, `R12`), protezione anti-broncio e rendering completo di tutte le 7 viste.

Per test manuale nel browser:
```bash
python -m http.server 8765
```
e apri `http://localhost:8765` (puoi spostare la data virtuale dalla console con `AQ.offset = N`).
