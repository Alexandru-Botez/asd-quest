# CODE_MAP — Indice automatico del repository

> File generato automaticamente da `node tools/gen_code_map.js` (verificato da `tests/verify.js`). Non modificare a mano: rigeneralo dopo cambiamenti a moduli o sezioni.

## 1. Script caricati in `index.html` (ordine fisso)

| # | File | Righe | ~Token | Esportazioni / Ruolo |
|---:|---|---:|---:|---|
| 1 | `js/data.js` | 366 | 10,234 | AQ.PLAN_END, AQ.PHASES, AQ.GROUPS, AQ.TOPICS, AQ.STAR_LABELS, AQ.TOPIC_CARDS, AQ.OLD_TOPICS, AQ.ERROR_CAUSES (+12) |
| 2 | `js/game.js` | 1301 | 15,366 | AQ.offset, AQ.now, AQ.dkey, AQ.today, AQ.parseD, AQ.addDays, AQ.diffDays, AQ.fmtD (+96) |
| 3 | `js/hana-rig.js` | 411 | 6,282 | Motore 2.0 di Hana: registro unificato vestiti, maschera capelli, scheletro 24 ossa, gesti |
| 4 | `js/hana.js` | 1217 | 16,507 | AQ.assetError, AQ.Hana, AQ.SCENE_SVG, AQ.drawScene |
| 5 | `js/dlg.js` | 112 | 1,309 | AQ.parseLine, AQ.Dlg |
| 6 | `js/story/scenes.js` | 492 | 9,906 | AQ.STORY, AQ.SCENE_BY |
| 7 | `js/story/dates.js` | 410 | 8,315 | AQ.DATES |
| 8 | `js/story/events.js` | 230 | 6,553 | AQ.QUESTIONS, AQ.ABSENCE, AQ.EVENTS |
| 9 | `js/story/promises.js` | 576 | 10,148 | AQ.exerciseScene, AQ.PROMISE_SCENES, AQ.INITIATIVES |
| 10 | `js/rel.js` | 652 | 8,263 | AQ.examDay, AQ.examPassed, AQ.relCtx, AQ.Rel |
| 11 | `js/letters.js` | 685 | 10,386 | AQ.LETTERS, AQ.LETTER_BY, AQ.Letters |
| 12 | `js/ui/shared.js` | 60 | 1,048 | helper UI condivisi, componenti base e stato di navigazione centralizzato (AQ._ui). |
| 13 | `js/ui/sakura.js` | 527 | 6,142 | AQ.Sakura |
| 14 | `js/ui/study.js` | 282 | 7,073 | viste di studio: Oggi, Percorso (Piano + Argomenti) e Carte (AQ._ui.views).  |
| 15 | `js/ui/hana.js` | 466 | 8,670 | viste di Hana: Relazione, Posta, Stile, Tessera Sakura e Traguardi (AQ._ui.views).  |
| 16 | `js/ui/rifugio.js` | 141 | 3,157 | Il Rifugio: vista, strumenti CBT/respiro, spezzettatore e template (AQ._ui.rifugio).  |
| 17 | `js/ui/settings.js` | 391 | 6,386 | Impostazioni a finestra con menu laterale e gestione salvataggi/backup (AQ._ui.settings).  |
| 18 | `js/ui.js` | 1552 | 21,659 | AQ.ui |

## 2. Fogli di stile, Tipi e Test

| File | Righe | ~Token | Contenuto |
|---|---:|---:|---|
| `css/tokens.css` | 36 | 649 | @layer tokens · ordine dei layer CSS, palette light-dark(), z-index e reset base.  |
| `css/base.css` | 213 | 4,316 | @layer base · barra superiore (HUD), layout principale, componenti riutilizzabili, modali e to |
| `css/stage.css` | 193 | 5,055 | @layer stage · stage di Hana (4 livelli, posture, atmosfere, fumetto e timer).  |
| `css/views.css` | 301 | 6,836 | @layer views · viste di studio: Oggi (Bento), Percorso, Argomenti/Boss, Carte e Rifugio.  |
| `css/hana-views.css` | 299 | 6,002 | @layer hana · sezione Hana: Hub Bento, Relazione, Negozio, Posta, Stile, Traguardi e Tessera.  |
| `css/settings.css` | 138 | 2,919 | @layer settings · finestra Impostazioni con menu laterale e gestione salvataggio/backup.  |
| `css/emblem.css` | 104 | 1,629 | @layer emblem · Sakura V4 · la miniatura in barra lascia visibile l’anello degli XP.  |
| `css/responsive.css` | 134 | 2,278 | @layer responsive · breakpoint desktop/tablet/mobile e preferenze di movimento ridotto.  |
| `js/types.js` | 236 | 2,435 | @typedef: Gender, MotionMode, ThemeMode, IntensityMode, Tone, HanaExpr, HanaOutfit, SceneId, MoodId, SessionMode, DayLog, HanaPromise, TodayTone, RelState, RelCtx, DialogLine, StoryChoice, StoryBeat, StoryScene, LetterReply, LetterSpec, AQEvent, AQState |
| `tests/verify.js` | 218 | 2,182 | Runner test zero-dipendenze (`--only=<suite>`, `--list`) |
| `tests/suites/core.js` | 490 | 8,088 | invarianti namespace, data-act/data-form, AQ.T(), migrazione, Posta base, P0/P1 e comandi Sessi |
| `tests/suites/fitness.js` | 163 | 2,365 | controlli architetturali, linter statici Blocco A, confini di layer, CSS @layer e freschezza do |
| `tests/suites/hana.js` | 306 | 5,642 | Animazioni Tier 1, preferenze movimento, WebGL Tier 2, Occhi Tier 3 e Motore 2.0.  |
| `tests/suites/rel.js` | 413 | 6,078 | storia, anti-broncio, scansione testi/genere, spicy 18+, dialogo evoluto, doppio tono e disacco |
| `tests/suites/ui.js` | 236 | 3,964 | viste, Bento Hub, Barra unica, Impostazioni/Backup, Livelli/Tessera/Sakura V4 ed Emblema.  |

## 3. Indice rapido delle sezioni chiave (salta direttamente alla riga)

- **`js/game.js`**: L6: date locali · L26: stato e sistema di salvataggio · L50: livelli e titoli (servono già al caricamento del salvataggio) · L565: testi · L574: fasi e obiettivi · L591: livelli · L646: missioni · L717: serie (con protezioni e giorni di riposo) · L753: sessioni di studio · L815: carte: pesca con garanzia · L876: prove Moodle e suggerimento per la prossima sessione · L926: argomenti e boss · L971: obiettivi e riscatto · L1067: vestiti e sfondi · L1100: capitoli · L1127: comandi centralizzati di stato (usati dalla UI al posto di mutazioni dirette + A.save)
- **`js/hana.js`**: L24: effetti sopra Hana (coordinate 1024×1536, animati in CSS) · L65: popup se un'immagine non si carica · L94: Tier 3: GPU Sub-Layer Rig (eye-tracking, testa 3D, molle, blink e labiale su tutte le 14 espressioni) · L1160: scenari e atmosfere vive per ciascuno degli 8 sfondi
- **`js/rel.js`**: L98: saluti e fine sessione adattati a tappa, tono storico, tono di oggi e relazione · L143: promesse con Hana: cosa avete deciso, quando riparlarne, com'è andata · L243: iniziative di Hana: proposte quotidiane con gusti e piccoli disaccordi · L255: scene: battute in sequenza, con supporto a conversazioni ramificate a più turni · L338: appuntamenti: uno al giorno, dopo aver raggiunto l'obiettivo · L366: dichiararsi prima dell'esame: Hana rimanda, ma se lo ricorda · L376: domanda del giorno: le domande si fanno più personali con le tappe · L413: eventi casuali: separata la scelta dalla registrazione (si segna visto solo quando va a schermo) · L533: apertura: assenza (mancanza, mai colpa) e ricordi di ieri (senza bruciare eventi finché non vanno a schermo) · L577: regia unificata: 1. scena in scadenza -> 2. promessa pronta -> 3. novità/iniziativa/evento -> 4. abituale
- **`js/ui.js`**: L6: suoni · L22: notifiche a comparsa ed eventi · L105: barra in alto (docs/DESIGN-BARRA.md) · L344: finestre · L379: emblema, livelli e titoli (motore grafico in js/ui/sakura.js) · L457: timer di focus · L651: onboarding · L765: sessioni e registro Moodle · L809: quiz di ripasso · L855: azioni · L1255: moduli · L1318: avvio

## 4. Documentazione (`docs/`)

- `docs/ARCHITECTURE.md` (306 righe) — Architettura tecnica di ASD Quest
- `docs/DESIGN-BARRA.md` (80 righe) — Redesign della barra in alto e delle schede: «Barra unica»
- `docs/DESIGN-LIVELLI.md` (80 righe) — Livelli, titoli e Sakura V4
- `docs/DESIGN-MOTORE.md` (138 righe) — Motore 2.0: Hana con le ossa
- `docs/DESIGN-OGGI.md` (96 righe) — Redesign della sezione Oggi — «Bento di Hana»
- `docs/DESIGN-RELAZIONE.md` (116 righe) — Design: la relazione con Hana
- `docs/PROMPTS.md` (126 righe) — Hana con ChatGPT o Gemini: guida e prompt
- `docs/RESEARCH.md` (169 righe) — La ricerca dietro ASD Quest
