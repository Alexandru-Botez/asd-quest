# Redesign della sezione Oggi — «Bento di Hana»

Stato: **approvato e implementato** (dicembre 2026). Differenze rispetto alla bozza: sotto i 620 px i riquadri vanno in una sola colonna (Ripasso e «Come stai?» affiancati erano troppo stretti per le sei emozioni); su computer «Come stai?» occupa 4 colonne su 6 e il Piano SE-ALLORA è una riga intera compatta. La classe dei riquadri è `.btile` perché `.tile` era già usata dalle tessere dei premi. Scelta dell'utente: direzione **C (Bento di Hana)** con le migliorie **1** (saluto), **2** (settimana viva), **3** (missioni con premio visibile), **4** (durate sempre visibili), **6** (stato «obiettivo raggiunto»).

Riferimenti dal catalogo [ui-catalogue](https://github.com/Danil0v3s/ui-catalogue): Gentler Streak (dashboard a riquadri), Duolingo (missioni con scrigno), Brilliant (settimana della serie), Headspace (saluto e piano del giorno), Tiimo (scelta rapida della durata). Ne riprendiamo solo gli schemi d'interfaccia, non grafica né testi.

## Obiettivi

1. Capire in un colpo d'occhio **cosa fare adesso** e **quanto manca**.
2. Rendere visibili i **premi** (scrigno, serie, appuntamento con Hana).
3. Usare lo **stesso linguaggio visivo** del Bento Hub della pagina Hana (riquadri con icona, titolo, valore, sottotitolo, badge).
4. Meno clic per partire: niente pannello «Durata · Argomento» chiuso.

Fuori da questo lavoro: la vista «Sessione in corso» (resta com'è, eredita solo gli stili nuovi delle missioni), la barra in alto e le altre sezioni.

## Struttura

```
┌──────────────────────────────────────────────────────────┐
│ Buonasera, Alex                                           │  1 · saluto (testo, non card)
│ giovedì 11 dicembre · Capitolo 1, giorno 1 di 8           │
├──────────────────────────────────────────────────────────┤
│ ◯ 0/180   Il quaderno disordinato                         │  PROSSIMO PASSO (riquadro grande)
│  anello   Appunti. Passa da Notion a Obsidian…            │
│           [15] [25] [45] [50]   Argomento ▾               │  4 · durate sempre visibili
│           [ Inizia focus · 25 min ]  Solo 5 minuti        │
│           Simulazione Moodle ▸                            │
├────────────────────────────┬─────────────────────────────┤
│ MISSIONI  1/3              │ SERIE  3 giorni              │
│ Studia 180 min  ▓▓░░ 🎁    │  ❀ ❀ ❀ ◌ ◎ · ·              │  2 · settimana viva
│ Check-in        ▓▓▓▓ 🎁    │  L M M G V S D               │
│ Vittoria        ░░░░ 🎁    │ record 5 · protezioni 1      │
│ ●●○ → scrigno              │ Oggi mi riposo               │  3 · premio visibile
├──────────────┬─────────────┴──┬──────────────────────────┤
│ RIPASSO  3   │ COME STAI?     │ PIANO SE-ALLORA           │  riquadri piccoli
│ [Ripassa]    │ 😊 😟 …        │ Se…, allora… · Nuovo      │
└──────────────┴────────────────┴──────────────────────────┘
```

**Desktop** (colonna dei contenuti ~760 px): saluto; Prossimo passo a tutta larghezza; Missioni + Serie affiancate; tre riquadri piccoli in riga.
**Mobile**: tutto in colonna in quest'ordine: saluto, Prossimo passo, **Missioni**, Serie, poi Ripasso e Come stai affiancati, Piano a tutta larghezza.
Le larghezze seguono le container query già usate dalla griglia (`@container (max-width:620px)`).

## I riquadri

### 1 · Saluto
- Riga grande: «Buongiorno / Buon pomeriggio / Buonasera / Notte fonda» + «, nome» se c'è (5–12, 12–18, 18–24, 0–5).
- Riga piccola: data lunga · «Capitolo N, giorno X di Y» (dal capitolo corrente). Nei giorni di prova: «· giorno di prova» in rosa.
- Non è una card: testo libero sopra la griglia, come l'intestazione delle altre sezioni.

### Prossimo passo (riquadro grande)
- A sinistra l'**anello** dei minuti di oggi, più grande di adesso (es. 112 px su desktop, 88 px su mobile).
- Titolo e descrizione del capitolo come ora.
- **4 · Durate**: pillole 15 / 25 / 45 / 50 sempre visibili (quella scelta piena). Tocco = cambia la durata salvata, come oggi.
- **Argomento**: menu compatto accanto alle pillole («Argomento ▾»), con i gruppi già introdotti.
- Pulsante principale **«Inizia focus · N min»** a tutta larghezza del riquadro, «Solo 5 minuti» come link sotto.
- **Simulazione Moodle**:
  - nei giorni di prova, banner rosa in cima al riquadro: «Oggi è giorno di prova · Simulazione 2 h · 2 h 30 · 3 h»;
  - negli altri giorni, link discreto «Simulazione Moodle ▸» che apre le tre durate sul posto.
- Premio abbinato: resta come nota in fondo, se impostato.

### 6 · Stato «obiettivo raggiunto»
Quando i minuti di oggi arrivano al traguardo, il riquadro cambia aspetto:
- bordo verde acqua, anello pieno con spunta;
- **ritratto rotondo di Hana fiera** (dal viso `face-proud.webp`, già negli asset) accanto al titolo «Obiettivo di oggi fatto!»;
- sottotitolo: «180/180 min. Da qui ogni minuto è un bonus.»;
- pulsante principale **«Esci con Hana»** se l'appuntamento è disponibile; se è già stato fatto: «Appuntamento di oggi fatto ♥» come nota;
- pulsante secondario **«Altri N min»** per continuare a studiare; pillole e simulazione restano raggiungibili in piccolo.
- Nei giorni di riposo il riquadro mostra invece «Oggi ricarichi le energie» con il ritratto calmo e il link «Studio comunque».

### Missioni (3 · premio visibile)
- Ogni missione: titolo, barra, e in fondo alla barra una **piccola icona scrigno** (nuovo simbolo `i-chest` nello sprite) che si colora quando la missione è fatta. La ricompensa (+XP · +petali) va sotto il titolo in piccolo.
- In fondo una **barra a tre tacche** «●●○ → scrigno»: si riempie a ogni missione; a 3/3 diventa il pulsante dorato «Apri lo scrigno del giorno» (come ora). Scrigno aperto: nota «Scrigno aperto · domani nuove missioni».

### Serie (2 · settimana viva)
- Sette giorni L–D come pulsanti tondi:
  - studiato con obiettivo raggiunto: **petalo pieno**;
  - studiato senza obiettivo: petalo a metà;
  - riposo: cerchio lavanda (come nella legenda del piano);
  - oggi: anello rosa;
  - futuro: puntino.
- **Tocco su un giorno** = Hana lo dice nel fumetto: «Martedì: 45 minuti su 180.» / «Domenica: giorno di riposo.» / «Oggi: ancora 120 minuti.» Nessun dato nuovo da salvare.
- Sotto: «record N · protezioni N» in una riga, poi «Oggi mi riposo» come ora.

### Riquadri piccoli
- **Ripasso**: numero di carte da ripassare grande, pulsante «Ripassa» (o «Ripasso libero»).
- **Come stai?**: le sei emozioni del Rifugio come pillole piccole; un tocco fa il check-in (stessa azione del Rifugio, quindi conta anche per la missione). Dopo il check-in: «Oggi: Ansia · Respiriamo ▸».
- **Piano SE-ALLORA**: l'ultimo piano su una riga + «Nuovo piano».

## Dettagli tecnici

- Solo `js/ui.js` (vista `vOggi`, `weekStrip`, nuova azione per il tocco sui giorni), `css/style.css` e un simbolo `i-chest` in `index.html`. Nessun campo nuovo in `AQ.fresh()`: si usano dati già salvati (`days`, `settings.focus`, `mood`, `rel.dateDay`).
- Riquadri come `.card` con le stesse regole di bordo e ombra del Bento Hub; griglia `grid-template-columns` a 6 colonne su desktop (hero 6, missioni 3, serie 3, piccoli 2+2+2), 2 colonne sotto 620 px, 1 colonna sotto 380 px.
- Testi con `esc()`/`T()` e tag di genere `[o|a]`; colori con `light-dark()`; bersagli tattili ≥ 44 px (i giorni della settimana inclusi); nessuna animazione con `prefers-reduced-motion`.
- Verifica: computer 1280 px e telefono 375 px, temi chiaro e scuro, stati: nuovo giorno, a metà, obiettivo raggiunto, giorno di prova, giorno di riposo, sessione in corso. `node tests/verify.js` dove Node è disponibile.
