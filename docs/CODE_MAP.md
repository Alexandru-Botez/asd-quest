# CODE_MAP — Indice automatico del repository

> File generato automaticamente da `node tools/gen_code_map.js` (verificato da `tests/verify.js`). Non modificare a mano: rigeneralo dopo cambiamenti a moduli o sezioni.

## 1. Script caricati in `index.html` (ordine fisso)

| # | File | Righe | ~Token | Esportazioni / Ruolo |
|---:|---|---:|---:|---|
| 1 | `js/data.js` | 366 | 10,228 | AQ.PLAN_END, AQ.PHASES, AQ.GROUPS, AQ.TOPICS, AQ.STAR_LABELS, AQ.TOPIC_CARDS, AQ.OLD_TOPICS, AQ.ERROR_CAUSES (+12) |
| 2 | `js/game.js` | 1127 | 13,643 | AQ.offset, AQ.now, AQ.dkey, AQ.today, AQ.parseD, AQ.addDays, AQ.diffDays, AQ.fmtD (+93) |
| 3 | `js/hana-rig.js` | 411 | 6,282 | Motore 2.0 di Hana: registro unificato vestiti, maschera capelli, scheletro 24 ossa, gesti |
| 4 | `js/hana.js` | 1217 | 16,507 | AQ.assetError, AQ.Hana, AQ.SCENE_SVG, AQ.drawScene |
| 5 | `js/dlg.js` | 112 | 1,309 | AQ.parseLine, AQ.Dlg |
| 6 | `js/story/scenes.js` | 492 | 9,906 | AQ.STORY, AQ.SCENE_BY |
| 7 | `js/story/dates.js` | 410 | 8,315 | AQ.DATES |
| 8 | `js/story/events.js` | 230 | 6,553 | AQ.QUESTIONS, AQ.ABSENCE, AQ.EVENTS |
| 9 | `js/story/promises.js` | 576 | 10,148 | AQ.exerciseScene, AQ.PROMISE_SCENES, AQ.INITIATIVES |
| 10 | `js/rel.js` | 666 | 8,364 | AQ.examDay, AQ.examPassed, AQ.relCtx, AQ.Rel |
| 11 | `js/letters.js` | 685 | 10,386 | AQ.LETTERS, AQ.LETTER_BY, AQ.Letters |
| 12 | `js/ui/shared.js` | 60 | 1,048 | helper UI condivisi, componenti base e stato di navigazione centralizzato (AQ._ui). |
| 13 | `js/ui/sakura.js` | 527 | 6,142 | AQ.Sakura |
| 14 | `js/ui/study.js` | 291 | 7,298 | viste di studio: Oggi, Percorso (Piano + Argomenti) e Carte (AQ._ui.views).  |
| 15 | `js/ui/hana.js` | 466 | 8,670 | viste di Hana: Relazione, Posta, Stile, Tessera Sakura e Traguardi (AQ._ui.views).  |
| 16 | `js/ui/rifugio.js` | 141 | 3,157 | Il Rifugio: vista, strumenti CBT/respiro, spezzettatore e template (AQ._ui.rifugio).  |
| 17 | `js/ui/settings.js` | 408 | 6,794 | Impostazioni a finestra con menu laterale e gestione salvataggi/backup (AQ._ui.settings).  |
| 18 | `js/ui.js` | 1564 | 21,963 | AQ.ui |

## 2. Fogli di stile, Tipi e Test

| File | Righe | ~Token | Contenuto |
|---|---:|---:|---|
| `css/style.css` | 1285 | 27,836 | 19 sezioni CSS |
| `css/emblem.css` | 102 | 1,625 | 0 sezioni CSS |
| `js/types.js` | 236 | 2,435 | @typedef: Gender, MotionMode, ThemeMode, IntensityMode, Tone, HanaExpr, HanaOutfit, SceneId, MoodId, SessionMode, DayLog, HanaPromise, TodayTone, RelState, RelCtx, DialogLine, StoryChoice, StoryBeat, StoryScene, LetterReply, LetterSpec, AQEvent, AQState |
| `tests/verify.js` | 1535 | 24,776 | Suite automatica zero-dipendenze + fitness functions |

## 3. Indice rapido delle sezioni chiave (salta direttamente alla riga)

- **`js/game.js`**: L6: date locali · L26: stato e sistema di salvataggio · L50: livelli e titoli (servono già al caricamento del salvataggio) · L565: testi · L574: fasi e obiettivi · L591: livelli · L646: missioni · L717: serie (con protezioni e giorni di riposo) · L753: sessioni di studio · L815: carte: pesca con garanzia · L876: prove Moodle e suggerimento per la prossima sessione · L926: argomenti e boss · L971: obiettivi e riscatto · L1067: vestiti e sfondi · L1100: capitoli
- **`js/hana.js`**: L24: effetti sopra Hana (coordinate 1024×1536, animati in CSS) · L65: popup se un'immagine non si carica · L94: Tier 3: GPU Sub-Layer Rig (eye-tracking, testa 3D, molle, blink e labiale su tutte le 14 espressioni) · L1160: scenari e atmosfere vive per ciascuno degli 8 sfondi
- **`js/rel.js`**: L110: saluti e fine sessione adattati a tappa, tono storico, tono di oggi e relazione · L155: promesse con Hana: cosa avete deciso, quando riparlarne, com'è andata · L255: iniziative di Hana: proposte quotidiane con gusti e piccoli disaccordi · L267: scene: battute in sequenza, con supporto a conversazioni ramificate a più turni · L352: appuntamenti: uno al giorno, dopo aver raggiunto l'obiettivo · L380: dichiararsi prima dell'esame: Hana rimanda, ma se lo ricorda · L390: domanda del giorno: le domande si fanno più personali con le tappe · L427: eventi casuali: separata la scelta dalla registrazione (si segna visto solo quando va a schermo) · L547: apertura: assenza (mancanza, mai colpa) e ricordi di ieri (senza bruciare eventi finché non vanno a schermo) · L591: regia unificata: 1. scena in scadenza -> 2. promessa pronta -> 3. novità/iniziativa/evento -> 4. abituale
- **`js/ui.js`**: L6: suoni · L22: notifiche a comparsa ed eventi · L105: barra in alto (docs/DESIGN-BARRA.md) · L344: finestre · L379: emblema, livelli e titoli (motore grafico in js/ui/sakura.js) · L457: timer di focus · L654: onboarding · L771: sessioni e registro Moodle · L815: quiz di ripasso · L861: azioni · L1271: moduli · L1346: avvio
- **`css/style.css`**: L31: barra unica in alto + linea del giorno (docs/DESIGN-BARRA.md) · L127: struttura · L133: scena con Hana viva (Tier 1: posture, parallasse 2.5D, atmosfere) · L243: atmosfere vive per tutti gli 8 scenari (.amb) · L327: componenti · L401: Oggi · L422: Percorso: timeline con le date in colonna · L507: Argomenti: livelli legati alle date · L555: Carte · L592: Hana · L593: Hana: Bento Hub Vivo, Relazione, Negozio e Diario · L692: Traguardi (schede progresso + riscatto + stelline conquistate) · L791: Rifugio · L821: Impostazioni a finestra con menu laterale + Salvataggio · L988: desktop compatto e tablet · L1010: mobile: barra compatta in alto, striscia di Hana, sezioni in basso · L1088: popup: immagine non caricata · L1095: Oggi a riquadri (docs/DESIGN-OGGI.md) · L1170: Tessera, titoli e promozioni

## 4. Documentazione (`docs/`)

- `docs/ARCHITECTURE.md` (306 righe) — Architettura tecnica di ASD Quest
- `docs/DESIGN-BARRA.md` (80 righe) — Redesign della barra in alto e delle schede: «Barra unica»
- `docs/DESIGN-LIVELLI.md` (80 righe) — Livelli, titoli e Sakura V4
- `docs/DESIGN-MOTORE.md` (138 righe) — Motore 2.0: Hana con le ossa
- `docs/DESIGN-OGGI.md` (96 righe) — Redesign della sezione Oggi — «Bento di Hana»
- `docs/DESIGN-RELAZIONE.md` (116 righe) — Design: la relazione con Hana
- `docs/DESIGN-UI.md` (191 righe) — Nuova interfaccia di ASD Quest: «Hana sempre presente»
- `docs/PROMPTS.md` (126 righe) — Hana con ChatGPT o Gemini: guida e prompt
- `docs/RESEARCH.md` (169 righe) — La ricerca dietro ASD Quest
