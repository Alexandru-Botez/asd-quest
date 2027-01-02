# AGENTS.md — Guida rapida per agenti AI su ASD Quest

Indice operativo snello (progressive disclosure): leggi solo questo file all'avvio, poi apri `docs/CODE_MAP.md`, `js/types.js` o i documenti tematici **solo** quando il compito tocca quel dominio.

---

## 1. Stack e orientamento rapido

- **Cos'è:** SPA in italiano per preparare *Algoritmi e Strutture Dati* (timer focus/esame, ripasso Leitner, Rifugio anti-ansia, visual novel con Hana).
- **Stack:** HTML5 + CSS3 + JS vanilla ES6 su `window.AQ` (IIFE), **zero dipendenze**, **zero build step**, **zero bundler**, compatibile con `file://` e `python -m http.server 8765`.
- **Mappa aggiornata (file, righe, simboli e sezioni):** leggi `docs/CODE_MAP.md` (generata automaticamente e verificata da `tests/verify.js`).
- **Contratti dati (`AQState`, `RelCtx`, `StoryScene`, `LetterSpec`, `AQEvent`):** leggi `js/types.js` prima di modificare stato o DSL.
- **File ignorati (`.aiignore`, `.claudeignore`, `.cursorignore`):** `prove-stile/` e `assets/` sono esclusi dalle ricerche di routine; apri `prove-stile/sorgenti/v3-capelli-fedeli/LEGGIMI.md` solo se devi rigenerare immagini.

---

## 2. Dove intervenire

| Compito | File da leggere/modificare | Doc on-demand |
|---|---|---|
| Piano, argomenti, carte, missioni, obiettivi, titoli | `js/data.js` | `docs/ARCHITECTURE.md` |
| Stato `AQ.S`, salvataggi/backup, comandi `Session`/`Rifugio`/`Profile`, XP, serie, Leitner, boss | `js/game.js`, `js/game-commands.js` (`js/types.js`) | `docs/ARCHITECTURE.md` |
| Scene storia / appuntamenti / domande-eventi / promesse-iniziative | `js/story/scenes.js`, `js/story/dates.js`, `js/story/events.js`, `js/story/promises.js` | `docs/DESIGN-RELAZIONE.md` |
| Motore relazione puro (`AQ.Rel`, zero DOM, hook `onEffect`), regia, doppio tono, promesse | `js/rel.js` | `docs/DESIGN-RELAZIONE.md` |
| Posta di Hana (lettere, cartoline, sorprese, risposte) | `js/letters.js` | `docs/DESIGN-RELAZIONE.md` |
| Ossa, gesti, regia di Hana e registro vestiti (`OUTFIT_SPEC`) | `js/hana-rig.js` | `docs/DESIGN-MOTORE.md` |
| WebGL `LiveMesh`, shader, espressioni, scenari | `js/hana.js`, `js/hana-scenes.js` | `docs/ARCHITECTURE.md` |
| Parser battute (`AQ.parseLine`) e typewriter (`AQ.Dlg`) | `js/dlg.js` | — |
| Viste UI: Oggi/Percorso/Carte · Hana · Rifugio · Impostazioni · Sakura | `js/ui/study.js`, `js/ui/hana.js`, `js/ui/rifugio.js`, `js/ui/settings.js`, `js/ui/sakura.js` | `docs/DESIGN-OGGI.md`, `docs/DESIGN-LIVELLI.md` |
| HUD, modali, timer, registro Moodle, quiz, router, delega `ACT`/`FORMS`, `boot` | `js/ui.js`, `js/ui/session.js`, `js/ui/shared.js`, `index.html` | `docs/DESIGN-BARRA.md` |
| Stili modulari (`@layer`) e Sakura V4 | `css/tokens.css`, `css/base.css`, `css/stage.css`, `css/views.css`, `css/hana-views.css`, `css/settings.css`, `css/emblem.css`, `css/responsive.css` | `docs/DESIGN-BARRA.md` |
| Test modulari e linter architetturali (`--only=core\|rel\|ui\|hana\|fitness`) | `tests/verify.js`, `tests/suites/fitness.js` | — |

---

## 3. Invarianti e mine vaganti (NON rompere)

1. **Zero bundler / zero ES modules:** niente `npm install`, CDN JS o `type="module"` (deve aprirsi via `file://`).
2. **Ordine script/CSS fisso e confini di layer:** verificati da `tests/suites/fitness.js`. Core puro (`data`, `game`, `rel`, `letters`, `story/*`) senza `document.*`; `rel.js` senza `A.ui` (usa `A.Rel.onEffect`); mutazioni di stato UI tramite comandi in `game.js` (`A.Session`, `A.Rifugio`, `A.Profile`, senza `A.save()` in `js/ui/*.js`). Se aggiungi o sposti file, aggiorna `index.html`, `tests/verify.js` e rigenera `docs/CODE_MAP.md`.
3. **Retrocompatibilità salvataggi (`localStorage["asdquest.v1"]`):** ogni nuovo campo in `AQ.fresh()` va normalizzato anche in `AQ.sanitizeState()` dentro `js/game.js`.
4. **Sicurezza XSS:** ogni testo dinamico/utente nei template HTML passa da `esc(...)` o `T(...)` (da `js/ui/shared.js`).
5. **UI, temi e movimento:** usa `light-dark(...)` e variabili in `:root`; bersagli toccabili `>= 44px`; rispetta `AQ.motion()` (`full` / `lite` / `off`, dove `prefers-reduced-motion: reduce` vale sempre `off`); effetti decorativi solo con `AQ.motion() === 'full'`; un solo pulsante primario `.btn` per scheda.
6. **Italiano e genere (`AQ.T()`):** usa `[o|a]` (es. `pront[o|a]`), `[m|f|n]` quando serve forma neutra dedicata, `{nick}` (fallback `{name}`) e `{herNick}`.
7. **Espressioni, scenari e vestiti:** la sorgente di verità è nel codice (`AQ.Hana.EXPR`, `AQ.SCENE_SVG`, `AQ.OUTFITS` e `AQ._hanaRig.OUTFIT_SPEC`). Un nuovo vestito va aggiunto in `AQ.OUTFITS` (`js/data.js`) e in `OUTFIT_SPEC` (`js/hana-rig.js`).
8. **Immagini di Hana (ATTENZIONE):** non eseguire `tools/build_assets.py` sullo stile attuale (sovrascrive tutto `assets/` con il vecchio flusso). Lo stile corrente si rigenera in locale con ComfyUI seguendo `prove-stile/sorgenti/v3-capelli-fedeli/LEGGIMI.md`; dopo modifiche ai visi rigenera gli occhi a livelli con `tools/build_eye_layers.py`.
9. **Tono e limiti etici di Hana:** studentessa universitaria adulta (20 anni); tappe alte e `settings.spicy` ammettono flirt esplicito e scene intime con dissolvenza (`fx: 'fade'`), senza pornografia esplicita. **Mai** sensi di colpa o penalità su XP/affinità/petali; **mai** broncio/gelosia o tono piccante nei giorni con umore `ansia`/`troppo` o `seriousToday`.

---

## 4. Comandi di verifica obbligatori

Dopo ogni modifica esegui:

```bash
node tools/gen_code_map.js          # obbligatorio se hai cambiato struttura/sezioni/righe dei moduli
node tests/verify.js                # obbligatorio: tutte le suite + linter architetturali (o --only=fitness|rel|ui|hana|core)
```

Per test manuale nel browser: `python -m http.server 8765` → `http://localhost:8765` (data virtuale da console: `AQ.offset = N`).
