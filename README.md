# ASD Quest con Hana

Un gioco per preparare l'esame di **Algoritmi e Strutture Dati**, in stile visual novel. **Hana** è una compagna di studio che ti incoraggia, festeggia i progressi e ti aiuta quando procrastinazione e ansia si fanno sentire.

Il gioco segue questo piano di studio, dall'11 dicembre al 12 gennaio:

| Quando | Fase | Obiettivo |
|---|---|---|
| 11–18 dicembre | Appunti: passa da Notion a Obsidian e integra le dispense | 3 ore al giorno |
| 19–23 dicembre | Teoria → esercizi | 2–3 ore al giorno |
| 24–27 dicembre | Schema personale con passaggi chiave e complessità | 1 ora al giorno |
| 28 dicembre–5 gennaio | Scritti Moodle: prova a tempo e correzione a giorni alterni | 2–3 ore la prova, 1 ora la correzione |
| 6–12 gennaio | Anki + prove pratiche Moodle | 2 ore |

## Come si gioca

- **Oggi**: avvia una sessione di focus (15–50 minuti) o «Solo 5 minuti». Completa le 3 missioni del giorno per aprire lo scrigno.
- **Mappa**: i capitoli del piano, con un quadrato per ogni giorno e una ricompensa a fine capitolo.
- **Argomenti**: i 19 argomenti del corso, in 5 gruppi (Fondamenti e strutture, Alberi, Ricerca, Ordinamento, Grafi), ognuno con un boss. Una stella vuol dire appunti fatti, due esercizi fatti, tre che lo sai spiegare a voce.
- **Carte**: 34 carte da collezionare, dai concetti base alle leggendarie. Ogni carta è anche una domanda d'esame, ripassata con un sistema a scatole.
- **Rifugio**: check-in dell'umore, respiro guidato, svuota-preoccupazioni, riformulazione del pensiero, spezzettatore dei compiti, piani SE-ALLORA e WOOP, barattolo delle vittorie.
- **Hana**: affinità, posta di Hana (lettere, cartoline e bigliettini con risposte), diario delle scene, appuntamenti, vestiti, scenari, negozio e obiettivi.

Le scelte di design e gli studi su cui si basano sono spiegati in [RESEARCH.md](RESEARCH.md).

## Avvio

Non serve installare nulla: è HTML, CSS e JavaScript senza dipendenze.

- Apri `index.html` nel browser, oppure
- avvia un server locale dalla cartella del progetto:

```powershell
python -m http.server 8765
```

e vai su http://localhost:8765.

I progressi restano nel `localStorage` del browser. Dalla pagina **Opzioni** puoi copiare un backup e reimportarlo.

## Struttura

| File | Contenuto |
|---|---|
| `index.html` | Struttura della pagina |
| `css/style.css` | Stile, temi chiaro e scuro, animazioni |
| `js/data.js` | Piano, argomenti, carte, missioni, dialoghi |
| `js/game.js` | Stato, salvataggio, XP, serie, missioni, carte, boss |
| `js/hana.js` | Disegno SVG di Hana, espressioni, scenari, dialogo |
| `js/story.js` | Scene della storia, appuntamenti, domande del giorno, eventi |
| `js/rel.js` | Motore della relazione (tappe, tono, assenze, appuntamenti) |
| `js/letters.js` | Sistema Posta di Hana (lettere, cartoline, bigliettini, risposte) |
| `js/ui.js` | Viste, timer, strumenti del Rifugio, finestre |

## Personalizzare

- **Argomenti del tuo corso**: aggiungili dalla pagina Argomenti oppure modifica `AQ.TOPICS` in `js/data.js`.
- **Date del piano**: modifica `AQ.PHASES` in `js/data.js`.
- **Data dell'esame**: impostala nelle Opzioni per vedere il conto alla rovescia.

## Nota

Hana è una compagna di studio, non sostituisce un professionista. Se l'ansia è forte o persistente, rivolgiti al servizio di counseling psicologico della tua università.
