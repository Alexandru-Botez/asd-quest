# Hana con ChatGPT o Gemini: guida e prompt

Tutti i prompt sono pronti da copiare e incollare. Le parti tra `[ ]` sono le sole da cambiare.

Le immagini seguono il design della storia in [DESIGN-RELAZIONE.md](DESIGN-RELAZIONE.md):
- Hana ha 20 anni ed è al terzo anno di Informatica.
- La sua «divisa» è quella del circolo universitario, con camicetta e gonna.
- Servono anche vestiti ed espressioni per le scene romantiche e per gli appuntamenti.

## Ordine di lavoro

1. **Una sola chat per tutte le immagini di Hana.** Incolla la scheda, poi genera la base.
2. **Base:** rigenerala finché non ti piace davvero. È l'immagine da cui nasce tutto il resto.
3. **Animazione:** occhi chiusi e bocca aperta. Sono le modifiche più piccole, quindi le più facili.
4. **Espressioni**, poi **vestiti**: sempre modificando la base, mai da zero.
5. **Sfondi** in una **chat nuova**, perché non hanno niente a che fare con Hana.

**Se Hana cambia faccia, corpo o posizione:** carica di nuovo l'immagine base e scrivi «Parti da questa immagine». Se la chat diventa lunga, aprine una nuova, carica la base e incolla di nuovo la scheda.

**Sfondo trasparente:**
- ChatGPT di solito lo fa se glielo chiedi.
- Gemini spesso no: in quel caso va bene un grigio chiaro uniforme. Lo tolgo io.

**Scarica sempre l'immagine alla qualità massima**, in PNG se possibile.

**Se lo strumento rifiuta o attenua una richiesta**, togli le parole che insistono sul corpo e lascia «figura formosa». La base già generata conserva comunque le proporzioni nelle modifiche successive.

---

## 1. Scheda del personaggio (da incollare all'inizio della chat)

```
Ti chiedo di creare un personaggio originale per un gioco di studio in stile visual novel romantica. Si chiama Hana. Questa descrizione resta fissa per tutte le immagini che ti chiederò:
- Donna adulta di 20 anni, studentessa al terzo anno di Informatica. Viso dolce ma chiaramente adulto, gentile e solare, con un lato un po' scherzoso.
- Corporatura: figura formosa e femminile, seno abbondante, vita stretta e fianchi morbidi, curve armoniose e proporzionate.
- Capelli rosa pastello lunghi fino alla vita, lisci; frangia a ciocche morbide che arriva alle sopracciglia; due ciocche lunghe che scendono davanti alle spalle; un ciuffo ribelle in cima alla testa.
- Un fermaglio a forma di fiore di ciliegio bianco e rosa sul lato sinistro della testa (a destra nell'immagine).
- Occhi grandi verde acqua, con riflessi luminosi.
- Vestito principale, la divisa del circolo universitario: camicetta bianca aderente con un fiocco verde acqua al colletto, gilet in maglia viola prugna, gonna a pieghe viola prugna a vita alta, una piccola spilla a forma di fiore di ciliegio sul gilet.
- Stile: illustrazione anime pulita da visual novel, linee nette, colori morbidi, ombre cel-shading delicate, alta qualità. Niente testo, firme o filigrane.
- Niente effetti aggiunti come stelline, cuori o gocce di sudore: li aggiungo io nel gioco.
```

## 2. Immagine base

```
Disegna Hana in piedi, inquadrata dalla testa fino appena sopra le ginocchia, con le cosce interamente visibili (non tagliarla a metà coscia né in vita), leggermente girata di tre quarti verso sinistra, braccia rilassate lungo il corpo, con la divisa del circolo. Espressione serena con un leggero sorriso a bocca chiusa, sguardo verso chi guarda. Formato verticale 2:3, personaggio centrato con un po' di spazio sopra la testa. Sfondo trasparente; se non puoi, grigio chiaro uniforme senza ombre né pavimento.
```

Salvala come **`base.png`**.

## 3. Espressioni e animazione

Usa sempre questo modello e cambia solo la parte tra `[ ]`:

```
Prendi esattamente l'immagine base di Hana e cambia SOLO l'espressione del viso: [ESPRESSIONE]. Tutto il resto deve restare identico: posa, posizione, inquadratura dalla testa fino a sopra le ginocchia, dimensioni, corporatura, capelli, fermaglio, vestiti, colori e sfondo.
```

| File | Al posto di `[ESPRESSIONE]` scrivi | Dove si usa |
|---|---|---|
| `blink.png` | occhi chiusi e rilassati, bocca uguale a prima | Battito delle palpebre |
| `talk.png` | bocca leggermente aperta come se stesse parlando a metà frase, occhi uguali a prima | Bocca che parla |
| `happy.png` | felicissima: occhi chiusi ad arco sorridenti, sorriso largo a bocca aperta, guance leggermente rosse | Ricompense, livelli |
| `calm.png` | calma e dolce: occhi chiusi, sorriso morbido a bocca chiusa | Rifugio, respiro |
| `surprised.png` | sorpresa: occhi spalancati, sopracciglia alzate, piccola bocca a forma di O | Carte rare, eventi |
| `worried.png` | preoccupata e nervosa: sopracciglia inclinate verso l'alto al centro, sorriso incerto e un po' storto | Ansia, la sua presentazione (R6) |
| `focus.png` | concentrata: porta occhiali sottili e tondi con montatura prugna, sguardo serio e determinato, bocca dritta | Modalità Esame |
| `sleepy.png` | assonnata: occhi socchiusi e pesanti, sta sbadigliando con la bocca aperta, senza muovere le mani | Studio notturno |
| `love.png` | imbarazzata e felice: rossore marcato sulle guance, occhi socchiusi e dolci, sorriso timido | Scene romantiche |
| `pout.png` | broncio offeso ma tenero: guance gonfie, labbra imbronciate, sguardo di lato, leggero rossore | Modalità intensa, gelosia giocosa |
| `tease.png` | sorrisetto malizioso e complice: un sopracciglio alzato, occhi socchiusi, mezzo sorriso di lato | Tono complice, sfide, flirt |
| `teary.png` | commossa: occhi lucidi con una lacrima trattenuta, sorriso emozionato, guance rosse | Confidenze (R2), confessione (R10) |
| `wink.png` | fa l'occhiolino con l'occhio destro, sorriso aperto e allegro | Facoltativa |
| `heated.png` (`Hana-sguardo-intenso.png`) | sguardo intenso e sensuale: occhi socchiusi e caldi, rossore marcato, labbra leggermente dischiuse | Tono piccante (18+), scene intime |

## 4. Vestiti

```
Prendi esattamente l'immagine base di Hana e cambia SOLO i vestiti in: [VESTITO]. Viso, espressione, corporatura, capelli, fermaglio, posa, inquadratura dalla testa fino a sopra le ginocchia, dimensioni e sfondo devono restare identici.
```

| File | Al posto di `[VESTITO]` scrivi | Dove si usa |
|---|---|---|
| `felpa.png` | felpa oversize verde menta con cappuccio e lacci bianchi, con la scritta bianca «O(1)» sul petto, e leggings scuri | Studio a casa, telefonate (R4, R5) |
| `cardigan.png` | cardigan morbido color crema con bottoni marroni sopra una camicetta bianca con un piccolo fiocco rosso al colletto, gonna lunga color cammello | Turno in biblioteca (R2, R6, R8) |
| `date.png` | maglioncino aderente a coste rosa antico con lo scollo a barchetta, gonna a pieghe corta color crema, una sottile collana dorata | Appuntamenti al bar e in biblioteca |
| `winter.png` | cappotto invernale color cammello aperto sopra un maglione bianco, sciarpa lunga rosa, guanti bianchi | Parco d'inverno, confessione e primo appuntamento (R10, R11) |
| `kimono.png` | kimono rosso con un motivo di fiori di ciliegio rosa chiaro, colletto bianco incrociato a V e una fascia obi dorata in vita | Capodanno al tempio (R7) |
| `toga.png` | toga di laurea nera con una stola dorata sulle spalle e il cappello da laureata nero con la nappina dorata (lascia visibile il fermaglio) | Ricompensa finale |
| `night.png` (`Hana-raso-vino.png`) | sottoveste corta e aderente in raso lucido color vino scuro con spalline sottilissime, scollo a V profondo bordato di pizzo fine e orlo a metà coscia | Tono piccante (18+), serate in camera |

## 5. Sfondi (in una chat nuova)

Incolla prima questo:

```
Ti chiedo alcuni sfondi per una visual novel romantica in stile anime. Regole fisse per tutti: illustrazione dipinta pulita e dettagliata, luce morbida, formato orizzontale 16:9, inquadratura ad altezza occhi, nessuna persona, nessun testo leggibile salvo dove lo chiedo. La metà destra dell'immagine deve essere più semplice e senza oggetti importanti, perché lì starà il personaggio: metti gli elementi principali nella metà sinistra.
```

Poi uno alla volta. **Dal secondo in poi** aggiungi in fondo: «Usa lo stesso identico stile di disegno delle immagini precedenti».

| File | Prompt | Scene |
|---|---|---|
| `aula.png` | Aula universitaria al tramonto. A sinistra una lavagna verde con formule scritte col gesso (per esempio «T(n) = 2T(n/2) + n») e un piccolo albero binario disegnato. Grandi finestre da cui entra di lato la luce arancione del tramonto, banchi in legno. | R1, R3 |
| `biblio.png` | Biblioteca universitaria accogliente di sera, poco prima della chiusura. A sinistra un grande scaffale di legno pieno di libri colorati con una scala appoggiata. Un bancone di prestito, un tavolo con una lampada verde accesa e libri aperti, una finestra ad arco con il cielo blu-viola del crepuscolo. | R2, R6, R8 |
| `camera.png` | Camera di una studentessa di notte. A sinistra una scrivania con un portatile acceso, una tazza fumante e una lampada da tavolo. Lucine calde appese al muro, una finestra con la luna e le luci della città. Atmosfera tranquilla e accogliente. | R4, R5, R9 |
| `tempio.png` | Tempio shintoista la notte di Capodanno. A sinistra un grande torii rosso. Lanterne di carta accese, neve leggera che cade, cielo stellato. Atmosfera calma e festosa. | R7 |
| `tempio-fuochi.png` | Lo stesso tempio di Capodanno, stessa inquadratura, ma nel cielo esplodono grandi fuochi d'artificio colorati che illuminano la neve e il torii. | R7, il momento interrotto |
| `bar.png` | Piccolo bar accogliente in stile giapponese, di pomeriggio. A sinistra il bancone in legno con tazze di matcha, una lavagnetta con il menù disegnato senza scritte leggibili e piante. Luce calda dalle vetrine, tavolini per due. | Appuntamenti, R11 |
| `parco-inverno.png` | Parco cittadino in inverno, al tramonto. A sinistra un viale di alberi spogli coperti di neve e una panchina di legno. Lampioni che si accendono, cielo rosa e arancione, fiato che si condensa nell'aria fredda. | R10, R11 |
| `sakura.png` | Parco in primavera, di giorno. A sinistra un grande ciliegio in piena fioritura con petali che cadono. Un vialetto, una panchina di legno, prato verde e cielo azzurro con poche nuvole. | Epilogo, ricompense |

---

## Quando hai finito

Metti tutti i file in una cartella, ad esempio `Download\hana`, con i nomi delle tabelle, e dimmi dov'è.

Puoi anche procedere per gruppi, e questo è l'ordine che conviene:
1. base, animazione ed espressioni principali (fino a `love.png`);
2. gli sfondi già usati oggi (`aula`, `biblio`, `camera`, `tempio`, `sakura`);
3. il resto, che serve alle scene romantiche.

Prima di usare le immagini nel gioco, controlla che i termini d'uso dello strumento ti lascino i diritti su quello che generi.
