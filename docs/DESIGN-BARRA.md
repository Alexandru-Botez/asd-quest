# Redesign della barra in alto e delle schede: «Barra unica»

Stato: **implementato**. Direzione scelta: **A · Barra unica**.

Riferimenti dal catalogo [ui-catalogue](https://github.com/Danil0v3s/ui-catalogue): «Moving nav pill» e «Shared Layout Animation Tab Navigation» per la pillola che scivola, «Hide Nav on Scroll» per la barra che si compatta, Duolingo web per le pillole dei numeri. Ne riprendiamo solo gli schemi d'interfaccia.

## Obiettivi

1. **Una sola barra** invece di due: si recuperano circa 54–60 px in altezza su computer.
2. **Gerarchia chiara**: prima dove sei (scheda), poi chi sei (livello), poi le risorse (petali, serie, esame).
3. **Feedback visibile**: quando guadagni qualcosa, la barra reagisce, non solo l'avviso in basso.
4. Animazioni brevi e gentili, tutte spente con «riduci movimento».

Fuori da questo lavoro: la scena di Hana, i contenuti delle sezioni, la barra della sessione in corso.

## Struttura

### Computer (≥ 1024 px)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ (Hana) ASD Quest con Hana │ [Oggi] Percorso Carte Hana Rifugio │ (3) Studente  🌸20 🔥3 32 g ☾ ⚙ │
├══════════════ linea del giorno: minuti di oggi / obiettivo ═════════════════┤
```

- **Sinistra**: viso di Hana in un cerchio (corpo + viso sovrapposto, come la miniatura del gioco) e il titolo «ASD Quest con Hana». Toccare il viso apre la scheda Hana.
- **Centro**: le cinque schede, spostate da sopra i contenuti dentro la barra. La scheda attiva ha una **pillola rosa che scivola** da una scheda all'altra.
- **Destra**:
  - **livello** con **anello XP** attorno al numero, titolo e «XP» accanto;
  - pillola **petali**;
  - pillola **serie** con la fiamma;
  - pillola **esame** dorata «32 g» (testo completo nel tooltip e per i lettori di schermo);
  - pulsante **tema** (sole/luna) e **opzioni** (ingranaggio).
- Sotto la barra, la **linea del giorno**: 4 px che si riempiono con i minuti di oggi rispetto all'obiettivo; a destra la scritta «oggi 40/180 min». A obiettivo raggiunto diventa verde-oro.
- La riga delle schede sopra i contenuti sparisce.

Da 1024 a 1180 px: spariscono «con Hana», il titolo del livello e la scritta della linea del giorno. Da 768 a 1023 px: le schede mostrano solo l'icona (il nome resta nel tooltip e nell'etichetta accessibile), la scheda attiva mostra anche il nome.

### Telefono (< 768 px)

- **In alto** una barra compatta: viso di Hana, anello del livello (senza testo), poi petali, serie, esame, tema e opzioni. La linea del giorno subito sotto.
- **In basso** le schede come oggi, con la stessa **pillola che scivola** (rosa chiaro dietro icona e nome).
- Sotto i 380 px la pillola dell'esame si nasconde, come adesso.

## Animazioni

| Evento | Animazione | Durata |
|---|---|---|
| Cambio scheda | la pillola scivola con effetto molla; l'icona della scheda nuova fa un piccolo scatto | 450 ms |
| Premio con petali | dall'avviso partono 3–4 petali che volano fino alla pillola dei petali; il numero sale cifra per cifra; compare «+6» che svanisce; la pillola fa un piccolo rimbalzo | 600–900 ms |
| XP guadagnati | l'anello si riempie con effetto molla, il testo «XP» conta | 600 ms |
| Livello nuovo | l'anello si chiude, il numero fa un salto con 10 scintille, il titolo cambia | 700 ms |
| Studio di oggi | la linea del giorno si allunga | 800 ms |
| Serie | fiamma **grigia** se oggi non hai ancora studiato; **accesa** con un leggero tremolio dopo lo studio di oggi; **azzurra con cristallo di ghiaccio** quando una protezione copre un giorno saltato | continua solo da accesa |
| Lettera o traguardo nuovo | il numero sulla scheda Hana rimbalza e il cuore batte due volte | 600 ms |
| Ultimi 7 giorni prima dell'esame | la pillola dorata pulsa piano | 2,2 s, continua |
| Passaggio del mouse | icone delle schede: piccolo scatto; ingranaggio: ruota di 90°; viso di Hana: saltello | 300–500 ms |
| Cambio tema | sole/luna ruota mentre cambiano i colori | 350 ms |
| Scorrimento della pagina | la barra si compatta: spariscono i testi secondari (titolo, «con Hana», scritta XP), l'anello si rimpicciolisce. **L'altezza resta la stessa** per non far saltare la scena di Hana | 300 ms |

Con `prefers-reduced-motion: reduce` niente movimento: i numeri cambiano subito, la pillola si sposta senza scivolare, la fiamma e la pillola dell'esame restano ferme.

## Viso di Hana nella barra

Mostra la stessa espressione e lo stesso vestito della scena (contenta, fiera, preoccupata, assonnata…). `A.Hana.set()` salva l'espressione corrente in `A.Hana.expr` e `A.Hana.draw()` il vestito in `A.Hana.outfit`; `A.ui.syncAva()` li legge a ogni aggiornamento. Su telefono, quando la scena è ridotta a striscia, il viso nella barra resta (sono due cose diverse: la striscia parla, la barra è un collegamento).

## Dettagli tecnici

- **`index.html`**: la `<nav class="tabs">` entra nell'`<header class="hud">` tra titolo e livello; nuovi elementi per anello XP, pillole, pulsante tema, linea del giorno. Gli id chiave usati da `hud()` sono `lvBox`, `lvMark`, `lvTitle`, `xpBar`, `xpTxt`, `petN`, `stN`, `cdN`, `mailBadge`.
- **`js/ui.js`**:
  - `hud()` ricorda i valori precedenti (livello, XP, petali, serie, notifiche) e lancia le animazioni solo quando cambiano;
  - `flush()` passa all'aggiornamento della barra il riquadro dell'avviso, così i petali volano da lì;
  - pillola delle schede: posizione calcolata dalla scheda attiva al cambio di vista, al caricamento dei font e al ridimensionamento;
  - pulsante tema: alterna chiaro/scuro e salva `settings.theme` (campo già esistente);
  - compattazione: un solo ascoltatore di scorrimento passivo che mette `.compact` sull'header.
- **`js/hana.js`**: `set()` memorizza l'espressione corrente in `A.Hana.expr` e `draw()` il vestito in `A.Hana.outfit`, sincronizzando il viso nella barra.
- **`css/style.css`**: nuove regole per header, anello, pillole, fiamma a 3 stati, linea del giorno, pillola delle schede (computer e telefono), keyframes. Rimosse le regole della vecchia riga delle schede.
- **Nessun campo nuovo** in `AQ.fresh()`.
- Regole del repository: testi con `esc()`/`T()`, colori con `light-dark()`, bersagli ≥ 44 px (le pillole hanno area cliccabile estesa a ≥ 44 px), `aria-current` sulle schede, `aria-label` sulle pillole, niente animazioni con `prefers-reduced-motion`. Il codice funziona anche nel sandbox di `tests/verify.js` con controlli prima dell'uso di API browser non presenti nel VM.
