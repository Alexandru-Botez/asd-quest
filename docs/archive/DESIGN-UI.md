# Nuova interfaccia di ASD Quest: «Hana sempre presente»

> **Stato: documento storico / parzialmente superato.** La barra in alto, la vista *Oggi* e la *Tessera* sono state ridefinite in [DESIGN-BARRA.md](../DESIGN-BARRA.md), [DESIGN-OGGI.md](../DESIGN-OGGI.md) e [DESIGN-LIVELLI.md](../DESIGN-LIVELLI.md). Restano valide le regole trasversali su temi `light-dark()`, accessibilità (`44px`), gerarchia pulsanti e movimento ridotto.

## Cosa resta uguale

- Tema, colori (rosa ciliegio, prugna, verde acqua), font M PLUS Rounded 1c, modalità chiara e scura.
- Hana e gli scenari sono illustrazioni raster in `assets/` (WebP), generate con un'IA per immagini a partire da `docs/PROMPTS.md`: ogni vestito è un'immagine intera, ogni espressione un ritaglio del viso sovrapposto. Se un'immagine manca compare un popup d'errore, senza grafica di riserva.
- Tutta la logica del gioco: piano, sessioni, carte, missioni, relazione. Cambiano solo struttura della pagina, stili e markup delle viste.

## Cosa non va oggi (e perché)

| # | Difetto | Causa |
|---|---|---|
| 1 | Hana e il dialogo spariscono appena scorri: le risposte di Hana dopo un'azione finiscono fuori schermo | La scena è un blocco in cima alla pagina che scorre via |
| 2 | Su mobile barra di stato + schede fisse occupano ~250 px su 812 | Barra di stato su tre righe, schede alte 80 px, entrambe fisse |
| 3 | Su mobile il fumetto copre il viso di Hana e le schede oltre «Argomenti» sono tagliate | Dialogo a tutta larghezza sopra Hana; 7 schede in orizzontale |
| 4 | Il titolo della sezione finisce sotto la barra fissa quando cambi scheda | Lo scroll al cambio scheda non tiene conto delle due barre fisse |
| 5 | Colonne di altezze diverse, testi delle missioni spezzati («+40 XP · +12 / petali»), «giorni a fine piano» su due righe | Griglie senza regole comuni, testi lunghi in spazi stretti |
| 6 | Pulsanti di forme e pesi diversi affiancati, due pulsanti «principali» nello stesso pannello | Nessun set di componenti condiviso |
| 7 | Pannello «Oggi» sovraccarico: 2 pulsanti, 4 durate, 3 simulazioni, menu argomento | Tutte le scelte mostrate sempre |
| 8 | Lavagna e testa di Hana tagliate in alto su desktop | Scena larga e bassa, Hana alta il 106% |
| 9 | Pagina Carte: muro di «?» tutti uguali | Le carte non trovate non hanno un dorso |

## Struttura della pagina

### Desktop (≥ 1024 px)

```
┌──────────────────────────────────────────────────────────────┐
│ ASD Quest con Hana   ● Lv 1 ▬▬▬  🌸 20  🔥 3  32 gg   ⚙      │  barra di stato, 1 riga, 56 px
├───────────────────────┬──────────────────────────────────────┤
│                       │  Oggi  Percorso  Carte  Hana  Rifugio│  schede (fisse nella colonna)
│   scena + Hana        ├──────────────────────────────────────┤
│   (colonna fissa,     │                                      │
│    alta quanto lo     │   contenuto della sezione            │
│    schermo)           │   (scorre)                           │
│  ┌─────────────────┐  │                                      │
│  │ fumetto + scelte│  │                                      │
│  └─────────────────┘  │                                      │
└───────────────────────┴──────────────────────────────────────┘
```

- Colonna di sinistra: larga 38% (min 360, max 520 px), **fissa**, alta quanto lo schermo meno la barra di stato. Contiene scenario, Hana intera dalla testa in giù, timer e dialogo.
- Il dialogo sta in basso nella colonna e copre al massimo il busto di Hana, mai il viso. Le scelte sono pulsanti uno sotto l'altro, a tutta larghezza del fumetto.
- Colonna di destra: schede in alto (fisse dentro la colonna), sotto il contenuto che scorre. Larghezza massima del contenuto 880 px.

### Tablet (768–1023 px)

Stessa struttura, colonna di Hana al 42%. Le schede diventano solo icona + etichetta corta.

### Mobile (< 768 px)

```
┌───────────────────────┐
│ ● Lv1 ▬▬  🌸20 🔥3  ⚙ │  barra di stato, 1 riga, 48 px
├───────────────────────┤
│ scena     ┌────────┐  │  striscia di Hana, fissa, ~34% dello schermo
│ fumetto   │  Hana  │  │  Hana a mezzo busto a destra,
│ + scelte  │        │  │  fumetto a sinistra: non si sovrappongono
├───────────────────────┤
│                       │
│ contenuto (scorre)    │
│                       │
├───────────────────────┤
│ ⌂   ◎   ▦   ♡   ☂     │  barra delle sezioni in basso, 60 px
└───────────────────────┘
```

- Spazio fisso totale ~ 48 + 34% + 60 px: più contenuto visibile di adesso, e Hana resta sempre a vista.
- La striscia si può ridurre (pulsante ▾) a una riga con la faccina di Hana e l'ultima frase: tocca per riaprirla.
- Durante una sessione la striscia mostra il timer ad anello al posto del fumetto.

## Navigazione: da 7 a 5 sezioni + impostazioni

| Sezione | Contiene | Icona |
|---|---|---|
| Oggi | ciò che va fatto oggi | casa |
| Percorso | Mappa del piano + Argomenti (boss), con un selettore in alto | sentiero |
| Carte | collezione e ripasso | carte |
| Hana | relazione, lettere, diario, negozio, vestiti, scenari, tessera (livello e titoli), traguardi | cuore |
| Rifugio | strumenti per i momenti difficili | ombrello |
| Opzioni | ingranaggio nella barra di stato | ⚙ |

Gli indirizzi vecchi (#mappa, #argomenti, #opzioni) continuano a funzionare e aprono la sezione giusta.

## Regole comuni

- **Spaziature**: solo 4, 8, 12, 16, 24, 32, 48 px.
- **Angoli**: 12 px (elementi piccoli), 20 px (schede), pillola (chip e barre).
- **Testo**: 13 / 15 / 17 / 20 / 26 / 34 px. Numeri grandi con cifre a larghezza fissa, così non saltano.
- **Pulsanti**, tutti alti 44 px (36 i piccoli):
  - *principale*: verde acqua pieno, **uno solo per scheda**;
  - *secondario*: rosa tenue;
  - *leggero*: solo bordo.
- **Schede**: intestazione con titolo a sinistra e azione/valore a destra, corpo, eventuale piede. Nelle griglie, le schede della stessa riga hanno la stessa altezza.
- **Righe di elenco** (missioni, piani, diario): titolo a sinistra, valore a destra su una riga sola; sotto, barra di avanzamento a tutta larghezza.
- **Barre di avanzamento**: 8 px normali, 14 px quelle principali, sempre con il numero accanto.
- **Finestre**: al centro su desktop, foglio che sale dal basso su mobile.
- **Avvisi**: in alto al centro, sopra la barra di stato, si chiudono da soli.
- **Accessibilità**: aree toccabili ≥ 44 px, focus sempre visibile, contrasto AA, animazioni spente con «riduci movimento» o con Impostazioni › Aspetto › Animazioni «Ferme»; «Leggere» lascia solo respiro, palpebre e parlato di Hana.

## Le schermate

### Oggi

1. **Prossimo passo** (scheda principale):
   - capitolo e titolo;
   - anello dei minuti di oggi (es. 45/180);
   - pulsante principale «Inizia focus · 25 min»;
   - sotto, in piccolo, «Solo 5 minuti».
2. **Durata e argomento**: una riga compatta «25 min ▾ · Argomento ▾». Aprendola compaiono le durate (15/25/45/50) e la sezione «Simulazione Moodle» (2 h / 2 h 30 / 3 h). Nei giorni di prova la simulazione è già aperta ed evidenziata.
3. **Serie**: riga dei giorni della settimana (L M M G V S D) con i giorni fatti pieni, numero della serie, record e protezioni. Sotto, «Oggi mi riposo» come pulsante leggero.
4. **Missioni**: elenco di tre righe e scrigno in fondo.
5. **Ripasso**: «12 carte da ripassare» + pulsante.
6. **Piani SE-ALLORA**: massimo tre, poi link al Rifugio.

Desktop: 1 in alto a tutta larghezza, poi 3+4 e 5+6 affiancati. Mobile: tutto in colonna, nello stesso ordine.

### Percorso

- **Selettore** «Piano · Argomenti».
- **Piano** (direzione A, «timeline con le date in colonna», scelta dai mockup):
  - In alto un riquadro **Oggi**: data di oggi grande, capitolo e giorno («giorno 5 di 8»), obiettivo in minuti, **conto alla rovescia** dei giorni all'esame e una barra di tutto il piano divisa per capitoli, con un segno su oggi.
  - Sotto, la timeline: a sinistra una **colonna con le date grandi** («11–18 / DICEMBRE / ven → ven»), al centro la linea con i nodi, a destra la scheda del capitolo. Ogni capitolo ha il suo colore (1 rosa, 2 verde acqua, 3 lilla, 4 oro, 5 blu).
  - Il capitolo in corso è aperto: striscia dei giorni con lettera del giorno, anello che si riempie con i minuti, «oggi» evidenziato, e l'obiettivo degli argomenti con la sua data. Nel Capitolo 4 i giorni futuri mostrano «prova» / «corr.»; Natale e Capodanno sono segnati.
  - Gli altri capitoli sono chiusi e mostrano «Tra N giorni» o «Concluso». In fondo la tappa dell'**esame** (12 gennaio).
  - Su telefono la colonna delle date si stringe e il capitolo in corso prende tutta la larghezza.
- **Argomenti**:
  - In alto l'**obiettivo del capitolo** con la sua scadenza («Tutti gli argomenti ad Appunti · entro ven 18 dic»), quanti ne mancano e quanti al giorno.
  - Le tre stelle diventano tre **livelli con una data**: Appunti (fine Cap. 1), Esercizi (fine Cap. 2), Orale (fine Cap. 5). Il legame sta in `star` dentro `AQ.PHASES`.
  - **Colpo d'occhio**: griglia argomenti × livelli, raggruppata per boss.
  - Filtri: «Da fare entro …» (predefinito finché c'è un obiettivo), «Tutti», «Completati».
  - Un boss per riga: iniziale del gruppo, nome del boss, punti vita; ogni argomento ha tre pulsanti Appunti · Esercizi · Orale (stessa logica delle stelle).

### Carte

- In alto quattro tessere per rarità (Comune, Rara, Epica, Leggendaria), ciascuna con «6/11» e una barra.
- Filtri a chip e pulsante «Ripassa».
- Griglia di carte con proporzione fissa: 2 colonne su mobile, 4 su tablet, 6 su desktop.
- Le carte non trovate mostrano un **dorso**: colore della rarità, petalo e motivo a quadretti, invece di «?».

### Hana

- Prima riga: **Relazione** (tappa, barra, prossimo passo, pulsanti Appuntamento / Dirle cosa provi) e **Lettere**.
- Poi **Diario** (righe con «Rileggi»), **Negozio**, **Vestiti** e **Scenari** come miniature cliccabili, **Traguardi**.

### Rifugio

- «Come ti senti adesso?» come sei pulsanti grandi con icona, due righe da tre su mobile.
- Gli strumenti in una griglia regolare: titolo, una riga di descrizione, fonte in piccolo.
- Il riquadro dei contatti di aiuto resta in fondo, sempre visibile.

### Opzioni

Gruppi separati:
- **Tu**: nome, genere;
- **Studio**: durate, data esame;
- **Hana**: carattere, suoni;
- **Dati**: esporta, importa, azzera.

Ogni gruppo ha il suo pulsante «Salva».

### Durante una sessione

- Nella colonna (o striscia) di Hana compare il **timer ad anello grande**, con Pausa e Termina sotto.
- Il contenuto a destra mostra solo la scheda della sessione: argomento, obiettivo, «Metti una vittoria nel barattolo». Il resto è nascosto finché la sessione non finisce.
- In modalità esame Hana mette gli occhiali e la scheda mostra solo il tempo.

### Fine sessione

Finestra di riepilogo:
- tre tessere: minuti, XP, petali;
- carta trovata, se c'è;
- un solo pulsante «Continua».

Le scelte «Hana vuole dirti una cosa» ed «Esci con Hana» restano nel fumetto.

## Come lo realizzo

1. `index.html`: nuova struttura a griglia (barra di stato, colonna di Hana, colonna del contenuto, barra delle sezioni mobile).
2. `css/style.css`: riscritto da zero sulle regole comuni, sempre con le stesse variabili di colore.
3. `js/ui.js`: nuovo markup delle viste e unione Mappa + Argomenti in Percorso. Logica invariata.
4. `js/hana.js`: piccoli ritocchi di inquadratura (Hana intera nella colonna, mezzo busto nella striscia).
5. Prove a 375, 768, 1024, 1280 e 1440 px, in chiaro e in scuro. Le prove coprono: nessuno scorrimento orizzontale, niente coperto dalle barre, sessione, esame, scene della storia, finestre, salvataggio vecchio.

## Fuori da questo lavoro

- Nuova grafica di Hana e degli scenari (in sospeso).
- Nuove funzioni di gioco.
