# Motore 2.0: Hana con le ossa

Stato: **fase 1 implementata** in `js/hana.js`. Fasi 2 e 3: da approvare.

## Obiettivi

1. **Hana non sta più ferma come un manichino**: sposta il peso, sospira, alza le spalle, si guarda intorno.
2. **Gesti legati al gioco**: reagisce a risposte, sessioni, ora del giorno e tocchi con tutto il corpo, non solo con il viso.
3. **Nessuna perdita di qualità**: stesse immagini, stessa nitidezza, stessi movimenti fini di oggi.
4. **Una base sola** per le tre fasi: braccia staccate e mani nuove si aggiungono senza rifare il motore.

Fuori da questo lavoro: pose disegnate da capo, video, Live2D e Spine, modifiche ai dialoghi e alle regole del gioco.

## Le tre fasi

| Fase | Cosa si vede | Immagini nuove |
|---|---|---|
| **1. Ossa, gesti, regia** | 11 gesti, il corpo si muove a catena, le braccia restano vicino al corpo | nessuna |
| **2. Braccia staccate** | il braccio si alza e si piega senza tirare il vestito | 8 vestiti: braccia su un livello a parte, zona dietro ricostruita in locale |
| **3. Mani** | saluta, tiene la penna, mano sulla guancia | 5–6 mani, dal polso in giù |

Ogni fase ha la sua approvazione. Questo documento descrive nel dettaglio solo la fase 1.

## Cosa ha mostrato la prova

Provata con le immagini attuali, su tutti gli 8 vestiti e gli 11 gesti.

- Le pose si riconoscono e il disegno resta intero, anche su kimono e toga.
- Una griglia da 64×96 lasciava **scalini** tra manica e capelli. Con 96×144 e i pesi sfumati sono spariti.
- La mano si trascinava dietro l'orlo di cappotto e toga. Ora ogni vestito ha un **limite di apertura del braccio** (30% per cappotto, kimono e toga, 70% per il cardigan).
- Con la toga petto e testa **non salgono**: il tocco è a 12 pixel dal bordo dell'immagine e si taglierebbe.
- Costo nel gioco, sul computer di sviluppo: circa 0,04 ms a fotogramma, più circa 120 ms una volta sola all'avvio. Su un telefono vero **non è ancora misurato**.

**Limite della fase 1:** braccio e corpo sono lo stesso disegno. Il braccio può ruotare di 2–3 gradi; oltre, tira con sé il vestito. Per alzarlo davvero serve la fase 2.

## Struttura della fase 1

### Scheletro

24 ossa, in pixel del disegno (1024×1536):

- **Tronco**: radice, bacino, vita, petto, collo, testa.
- **Braccia**, per lato: spalla, braccio, avambraccio, mano.
- **Parti che inseguono**: gonna, due ciocche davanti (3 e 2 ossa), chioma dietro (3 ossa), ciuffo.

Ogni punto della griglia segue al massimo 4 ossa. I pesi si calcolano da soli dalle immagini, come già succede per i capelli: nessun lavoro a mano quando si aggiunge un vestito, a parte tre misure della manica e il limite di apertura.

### Ordine delle deformazioni

1. Prima i movimenti fini che ci sono già: respiro, busto, fiocco, vento, parallasse del viso, sguardo, battito, labiale.
2. Poi le ossa, sul risultato.

La rotazione rigida dal bacino e l'inclinazione della testa passano alle ossa, perché farebbero due volte lo stesso lavoro. Resta un solo disegno a fotogramma.

### Molle

Ogni canale (bacino, petto, spalle, testa, braccia, mani) ha la sua molla. I gesti danno solo le pose, le molle fanno il resto: il corpo parte prima, testa e mani arrivano dopo e superano di poco il punto. È questo ritardo a togliere l'effetto manichino.

## Gesti

| Gesto | Durata | Quando |
|---|---|---|
| Cambia gamba | 6,1 s | momenti calmi, studio |
| Si guarda intorno | 3,1 s | momenti calmi |
| Sospiro | 3,3 s | momenti calmi, studio, risposta sbagliata |
| Annuisce | 0,7 s | conferme, studio |
| Risatina | 1,7 s | risposta giusta, battute |
| Si dondola felice | 2,4 s | risposta giusta, premio, vestito nuovo |
| Alza le spalle | 1,4 s | risposta sbagliata, senza rimprovero |
| Sobbalzo | 1,5 s | sorpresa, tocco improvviso |
| Broncio | 2,8 s | scene in cui si offende |
| Colpo di sonno | 2,4 s | notte fonda |
| Si stiracchia un po' | 2,9 s | notte, fine sessione, pausa |

I gesti con un lato (cambia gamba, si guarda intorno, dondolo, stiracchiata) possono uscire anche a specchio, e ampiezza e velocità cambiano ogni volta di poco. Sospiro, colpo di sonno e stiracchiata chiudono gli occhi; quando si guarda intorno lo sguardo parte prima della testa.

Le reazioni (`A.Hana.react`: joy, recoil, huff, flutter, shiver, droop, nod, pat) hanno gli stessi nomi di prima. Ognuna usa le ossa; per flutter, shiver, droop e pat ci sono quattro gesti brevi in più (freme, brivido, cala, carezza). Nuove: `right` e `wrong`, per «Sapevo» e «Non sapevo» nel ripasso. Senza WebGL restano le animazioni CSS `r-*`, che muovono la figura intera.

## Regia

Sceglie un gesto ogni tanto e lascia respirare Hana tra uno e l'altro.

- **Sacchetto mescolato**: ogni gesto esce una volta prima di ripetersi, mai due uguali di fila.
- **Pause**: 10–20 s nei momenti calmi e in pausa, 12–24 s di notte (dalle 23 alle 5), 30–60 s durante una sessione di studio, per non distrarre. La prova in `mockup/motore.html` (file locale, non nel repository) usa tempi più corti.
- **Precedenze**: tocco, poi evento del gioco, poi dialogo, poi regia. Un gesto interrotto torna a riposo con le molle, senza scatti.
- **Dialoghi**: mentre Hana parla e nelle scene della storia la regia tace, perché espressione e gesto li decide la battuta. Dopo una battuta aspetta almeno 6 secondi.
- **Fine sessione e inizio pausa**: per prima cosa si sgranchisce.
- **Espressione**: la regia non cambia il viso scelto dal gioco. Con un viso teso (preoccupata, in lacrime, imbronciata, sorpresa) niente sonno né stiracchiate.

## Accessibilità e prestazioni

| Movimento (Impostazioni › Aspetto) | Comportamento |
|---|---|
| Complete | gesti e regia |
| Leggere | solo respiro e piccoli spostamenti, nessun gesto |
| Ferme | immagini ferme, come oggi |

- Pagina nascosta: tutto fermo, come oggi.
- Limite attuale di circa 72 fotogrammi al secondo invariato.
- I pesi si calcolano nei momenti liberi, un vestito alla volta. Finché non sono pronti Hana si muove come adesso.
- Se il calcolo fallisce o manca WebGL, si torna al comportamento attuale.
- Obiettivo sul telefono: nessun calo visibile. Se succede, si riduce la griglia (`GRID_C`, `GRID_R`).

## File toccati

- `js/hana.js`: scheletro (`BONES`), pesi (`SKIN`), gesti (`GESTURES`), corpo (`Body`), regia (`Director`), ultimo passo dello shader.
- `js/ui.js`: una riga, la reazione alle risposte del ripasso.
- `css/style.css`: nessuna modifica, le animazioni `r-*` servono ancora senza WebGL.
- `tests/verify.js`: sezione 17b.
- `docs/ARCHITECTURE.md`: sezione sul motore.

## Controlli

- I pesi di ogni punto sommano a 1 e usano ossa esistenti, per tutti i vestiti.
- Ogni gesto parte e finisce a riposo, con valori dentro i limiti.
- La regia non ripete due volte di fila lo stesso gesto, tace nei dialoghi e con «Leggere» o «Ferme».
- Tutti i nomi di reazione usati dal gioco esistono ancora.
- A mano: 8 vestiti con i gesti più forti, confronto a riposo tra motore vecchio e nuovo, formato telefono, perdita e ripristino della grafica. Resta la prova su un telefono vero.

## Rischi

| Rischio | Come lo gestisco |
|---|---|
| A riposo Hana sembra diversa da prima | confronto affiancato: cambiano solo pochi pixel, per il dondolio lento |
| Telefono lento | da provare su un telefono vero, griglia ridotta se serve |
| Troppi gesti distraggono | pause lunghe nello studio, «Leggere» li spegne |
| Ciocca davanti al braccio | nella fase 1 non si nota; nella fase 2 serve un livello «capelli davanti» |

## Aggiungere un gesto o un vestito

- **Gesto**: una voce in `GESTURES` che parte e finisce con la posa vuota, poi il nome in `REACT_GESTURE` (se risponde a un evento) o in `MOMENTS` (se lo sceglie la regia).
- **Vestito**: una voce in `OUTFIT_ARM` con mezza larghezza della manica a gomito e polso, apertura del braccio e salita.

## Come il motore prepara le fasi 2 e 3

- **Fase 2**: le ossa di spalla, gomito e polso ci sono già. Si aggiungono i livelli «braccio» e «capelli davanti» sopra il corpo, con gli stessi pesi. La prova dell'11 dicembre 2026 sul vecchio disegno ha dato 3 basi buone su 6, circa 23 s l'una. Gli script sono in `prove-stile/sorgenti/braccio/`.
- **Fase 3**: la mano è un'immagine agganciata all'osso del polso, quindi si cambia come oggi si cambia il viso.
