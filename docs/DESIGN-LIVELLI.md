# Redesign del sistema dei livelli: «Titoli dagli argomenti»

Stato: **implementato**. Scelta dell'utente: direzione **B · Titoli dagli argomenti**, completa (stemma, tessera, timbro), vista nel mockup locale `mockup/livelli.html`. Parte dalla barra già implementata (`docs/DESIGN-BARRA.md`).

Differenze rispetto alla proposta:

- i petali del livello e del titolo arrivano subito, insieme all'avviso dei premi (volano nella pillola della barra), non alla chiusura della scheda;
- all'epoca il gioco non aveva un'opzione propria per ridurre il movimento; ora c'è (Impostazioni › Aspetto › Animazioni): con «Leggere» e «Ferme» stemma, raggi e timbro restano fermi.

## Idea

Il **livello** continua a salire con gli XP, come oggi. Il **titolo** invece si guadagna solo se hai davvero studiato l'argomento. Per esempio «Domatore di AVL» richiede il livello 7 **e** l'argomento 8 «Alberi 2-3 e AVL» a 2 stelle. Così il titolo dice cosa sai, non quanto tempo hai passato nel gioco.

Restano **uguali**: la curva (`A.need(n) = 80 + 20 × n`), le fonti di XP, le stelle degli argomenti (`A.setStar`).

## 1. Titoli e requisiti

I titoli seguono gli argomenti veri del corso, nell'ordine dei capitoli. Requisiti in `AQ.TITLES`:

| Livello | Titolo | Argomenti richiesti | Stelle |
|---|---|---|---|
| 1 | Matricola | — | — |
| 2 | Recluta del Big-O | 2 · Complessità | ★ |
| 3 | Apprendista delle Strutture | 3 · Strutture dati, 4 · Strutture astratte | ★ |
| 5 | Giardiniere degli Alberi | 5 · Alberi, 7 · BST | ★ |
| 7 | Domatore di AVL | 8 · Alberi 2-3 e AVL | ★★ |
| 9 | Cacciatore dell'Idra | 6, 9, 10 · Ricerca e hash | ★★ |
| 11 | Maestro del Pivot | 11–14 · Ordinamento | ★★ |
| 13 | Esploratore dei Grafi | 15 · Grafi, 16 · Visite | ★★ |
| 15 | Tessitore di Union-Find | 17 · Union-Find | ★★ |
| 17 | Leggenda di Dijkstra | 18 · Grafi pesati, 19 · MST | ★★ |
| 20 | Asso dell'Esame | tutti i 19 argomenti | ★★★ |

Le stelle seguono il piano: ★ entro il 18 dic (Capitolo 1), ★★ entro il 23 dic (Capitolo 2), ★★★ entro il 12 gen (Capitolo 5). Chi segue il piano ottiene i titoli più o meno quando arriva al livello, e l'ultimo il giorno dell'esame.

Gli argomenti aggiunti a mano (`custom`) non contano nei requisiti, nemmeno per «Asso dell'Esame».

**Regole**

- Un titolo si ottiene quando **entrambe** le condizioni sono vere. Si controlla quando sale il livello e quando cambia una stella.
- **Una volta ottenuto, resta**, anche se poi togli una stella: le stelle si possono abbassare con un clic e perdere il titolo sarebbe frustrante.
- Il titolo mostrato è quello **di livello più alto** tra quelli ottenuti. Un titolo può arrivare prima di uno di livello più basso: per esempio hai il livello 9 e la ricerca a ★★, ma non ancora gli alberi a ★.
- **Profili già esistenti**: al primo avvio i titoli i cui requisiti sono già soddisfatti vengono assegnati in silenzio, senza schede né timbri.

## 2. Lo stemma

Il distintivo del livello diventa uno **stemma** a forma di scudo, con un metallo diverso per fascia:

| Fascia | Livelli | Aspetto |
|---|---|---|
| Bronzo | 1–6 | gradiente rame |
| Argento | 7–14 | gradiente grigio-azzurro |
| Oro | 15–19 | gradiente dorato |
| Iridescente | 20+ | gradiente rosa-oro-verde acqua-lilla che scorre piano |

**Nella barra** l'anello XP resta (è il feedback degli XP). Al centro, al posto del cerchio verde acqua, c'è lo stemma con il numero del livello. Accanto ci sono il titolo e «XP».

Il metallo dipende dal **livello**, non dai titoli. I titoli sono la collezione, lo stemma è il grado.

## 3. La tessera dello studente

Nuova sezione **Tessera** nel riquadro di Hana, accanto a Traguardi, con l'indirizzo `#tessera`. L'anello nella barra porta qui invece che ai Traguardi. Il riquadro del menu di Hana mostra «Livello 4 · 3 titoli su 11».

Dall'alto in basso:

1. **La tessera**: una carta con gradiente rosa-viola e un riflesso che passa ogni 5 secondi.
   - in alto: «Università di Hana · Tessera» e «A.A. 2026/27»;
   - stemma grande, titolo attuale, «Livello 3 · 3 titoli su 11», barra XP;
   - lo spazio del timbro.
2. **I titoli**: una griglia di riquadri, uno per titolo, con stemma piccolo, nome e due righe di requisiti: «✓ Livello 7» e «○ 8 · Alberi 2-3 e AVL · ★★». Gli stati sono tre:
   - **ottenuto**: bordo verde acqua, stemma a colori;
   - **quasi**: il livello c'è ma manca l'argomento; bordo oro tratteggiato. Toccandolo si apre Percorso → Argomenti con l'argomento evidenziato;
   - **bloccato**: stemma grigio.

   Una riga sopra la griglia spiega i bordi.
3. Su telefono la tessera occupa tutta la larghezza e la griglia diventa una colonna.

## 4. I momenti

**Titolo nuovo** (il momento principale):

- scheda al centro con Hana fiera, lo stemma del titolo che **gira su se stesso**, «Titolo nuovo: «Domatore di AVL»» e una riga su cosa l'ha sbloccato («8 · Alberi 2-3 e AVL a 2 stelle»);
- pulsanti «Vedi la tessera» e «Continua». Se apri la tessera, ci cade sopra il **timbro** «Titolo nuovo!» con un colpo (si ingrandisce, poi si posa ruotato) e il riquadro del titolo pulsa d'oro;
- una ricompensa piccola: **+20 petali** (+100 per «Asso dell'Esame»).

**Livello nuovo:**

- scheda più semplice: stemma con il nuovo numero, «Livello 8!», **+10 + 2 × livello petali** (per esempio livello 8 → +26);
- se il livello ha un titolo ma manca l'argomento, la scheda lo dice: «Per «Domatore di AVL» manca: 8 · Alberi 2-3 e AVL a ★★», con il pulsante «Vai all'argomento»;
- se cambia fascia, c'è la pillola «Stemma d'argento» (o d'oro, o iridescente) e lo stemma gira.

**Regole comuni:**

- **Ordine con gli altri dialoghi**: prima il riepilogo della sessione, poi la scheda del livello e poi quella del titolo, se arrivano insieme. Mai a metà di un dialogo di Hana.
- La frase di Hana (`levelup`, più una nuova serie `title`) viene detta dopo la chiusura.
- Ogni scheda si chiude anche con Esc o toccando fuori. Il focus va sul primo pulsante e poi torna dove era. `role="dialog"` e `aria-modal="true"`.

## 5. Animazioni

| Evento | Animazione | Durata |
|---|---|---|
| XP guadagnati | già nella barra: anello che si riempie e numero che conta | — |
| Livello nuovo | anello della barra che si chiude, poi la scheda entra | 550 ms |
| Cambio fascia o titolo | lo stemma gira su se stesso con effetto molla | 700 ms |
| Timbro sulla tessera | cade grande e si posa ruotato di −12° | 600 ms |
| Riquadro del titolo nuovo | alone oro che si allarga e svanisce | 1,4 s |
| Riflesso sulla tessera | passa ogni 5 s, solo mentre la tessera è visibile | continuo |
| Stemma iridescente | il gradiente scorre piano | 4 s, continuo |
| Chiusura scheda | i petali contano nella pillola della barra, «+N» svanisce | 600 ms |

Tutto spento con `prefers-reduced-motion` o con l'opzione del gioco: il timbro è già posato e lo stemma resta fermo.

## 6. Dettagli tecnici

- **`js/data.js`**:
  - `AQ.TITLES` diventa `[{ lv, n, req: ['a08'], st: 2 }, …]`; per «Asso dell'Esame» `req: 'all'`;
  - `AQ.TIERS = [{ from: 1, id: 'br', n: 'bronzo' }, { from: 7, id: 'ag', n: 'argento' }, { from: 15, id: 'au', n: 'oro' }, { from: 20, id: 'iri', n: 'iridescente' }]`;
  - nuove frasi `AQ.LINES.title`.
- **`js/game.js`**:
  - `A.titleReady(t)` controlla livello e stelle (solo argomenti del corso, non `custom`);
  - `A.checkTitles(silent)` aggiunge a `S.titles` i titoli pronti e non ancora ottenuti; se non è `silent` emette `ev('title', { t })` e dà i petali. Si chiama in `A.reward()` dopo il cambio di livello e in `A.setStar()`;
  - `A.title()` restituisce il titolo di livello più alto tra quelli ottenuti (sempre almeno «Matricola»);
  - `A.tier(lv)` restituisce la fascia;
  - nell'evento `level` vanno i petali del livello (`10 + 2 × n`, dati una volta per livello) e, se c'è, il titolo che manca con l'argomento mancante.
- **Stato salvato** (regola di `AQ.fresh()` / `load()`):
  - `titles: [1]` (livelli dei titoli ottenuti) e `lvPaid: 1` (ultimo livello di cui sono stati dati i petali);
  - in `load()`, se mancano: `lvPaid` = livello attuale (niente premi arretrati), `titles` = `[1]` seguito da `A.checkTitles(true)`.
- **`js/ui.js`**:
  - nella barra lo stemma dentro `#lvRing` (classe di fascia sull'elemento) e `#lvBox` con `href="#tessera"`;
  - nuova vista `vTessera()` come sezione `tessera` di Hana, con la rotta `tessera`;
  - riquadro «Tessera» nel menu di Hana;
  - `flush()` mette in coda le schede `level` e `title` nell'ordine indicato;
  - il link dai riquadri «quasi» apre `#argomenti` ed evidenzia l'argomento.
- **`css/style.css`**: `.emb` con le fasce `.t-br/.t-ag/.t-au/.t-iri`, `.tess`, `.stamp`, `.tt` (ottenuto/quasi/bloccato), schede `.lvup`, keyframes; colori `light-dark()`, bersagli ≥ 44 px.
- Testi con `esc()`/`T()`. Il codice deve funzionare nel sandbox di `tests/verify.js`, da estendere con:
  - titolo non dato con il solo livello;
  - titolo dato quando arriva la stella;
  - titolo conservato dopo aver tolto la stella;
  - «Asso dell'Esame» solo con tutti i 19 a ★★★;
  - profilo vecchio: titoli assegnati in silenzio e nessun petalo arretrato;
  - fasce dello stemma ai livelli 6/7, 14/15, 19/20.

## Verifica

- Computer 1280 px, telefono 375 px; tema chiaro e scuro; «riduci movimento».
- Casi:
  - profilo nuovo;
  - livello senza titolo;
  - livello con titolo ma argomento mancante (scheda con «Vai all'argomento»);
  - stella che sblocca un titolo;
  - livello e titolo insieme a fine sessione (ordine delle schede);
  - cambio di fascia;
  - profilo vecchio.
- Strumenti: `node tests/verify.js` dove Node è disponibile.
