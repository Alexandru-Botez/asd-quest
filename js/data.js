/* ASD Quest — contenuti di gioco: piano, argomenti, carte, missioni, dialoghi. */
window.AQ = window.AQ || {};

/* Il piano di studio (dal tavolo originale, spostato al 17 dicembre con più spazio agli appunti). */
AQ.PLAN_END = '2027-01-12';
/* star: livello che tutti gli argomenti devono raggiungere entro la fine del capitolo (1 appunti, 2 esercizi, 3 orale). */
AQ.PHASES = [
  { id: 'p0', ch: 'Prologo', title: 'Il patto', from: '2026-12-01', to: '2026-12-16', min: 20,
    fase: 'Riscaldamento', hours: '20 minuti', desc: 'Conosci Hana e prova una sessione corta prima di iniziare.' },
  { id: 'p1', ch: 'Capitolo 1', title: 'Il quaderno disordinato', from: '2026-12-17', to: '2026-12-24', min: 180, star: 1,
    fase: 'Appunti', hours: '3 ore', desc: 'Passa da Notion a Obsidian e integra le dispense della prof.' },
  { id: 'p2', ch: 'Capitolo 2', title: 'La palestra degli esercizi', from: '2026-12-25', to: '2026-12-28', min: 150, star: 2,
    fase: 'Teoria → esercizi', hours: '2–3 ore', desc: 'Ripassa un argomento e rifai gli esercizi collegati.' },
  { id: 'p3', ch: 'Capitolo 3', title: 'La mappa segreta', from: '2026-12-29', to: '2026-12-31', min: 60,
    fase: 'Schema personale', hours: '1 ora', desc: 'Ricavalo tu dagli appunti, con passaggi chiave e complessità.' },
  { id: 'p4', ch: 'Capitolo 4', title: 'Le prove del drago Moodle', from: '2027-01-01', to: '2027-01-06', min: 150, alt: 60,
    fase: 'Scritti Moodle', hours: '2–3 ore prova · 1 ora correzione', desc: 'Alterna una prova a tempo e un giorno di correzione.' },
  { id: 'p5', ch: 'Capitolo 5', title: 'Le carte della memoria', from: '2027-01-07', to: '2027-01-12', min: 120, star: 3,
    fase: 'Anki + prove pratiche Moodle', hours: '2 ore, Anki incluso', desc: "Continua ad allenarti per lo scritto e rispondi a voce alle flashcard per l'orale." },
  { id: 'p6', ch: 'Epilogo', title: 'Ripasso di mantenimento', from: '2027-01-13', to: '2099-12-31', min: 60,
    fase: 'Mantenimento', hours: '1 ora', desc: 'Ripasso leggero, sonno, fiducia. Il lavoro grosso è fatto.' }
];

/* Argomenti del corso (dalla lista del corso, nell'ordine delle lezioni), raggruppati in "boss". */
AQ.GROUPS = [
  { id: 'fond', n: 'Fondamenti e strutture', boss: 'Il Golem Asintotico' },
  { id: 'tree', n: 'Alberi', boss: 'La Quercia Sbilanciata' },
  { id: 'search', n: 'Ricerca', boss: "L'Idra degli Hash" },
  { id: 'sort', n: 'Ordinamento', boss: 'La Chimera del Pivot' },
  { id: 'graph', n: 'Grafi', boss: 'Il Drago di Kruskal' }
];
AQ.TOPICS = [
  { id: 'a01', g: 'fond', n: '1 · Introduzione' },
  { id: 'a02', g: 'fond', n: '2 · Analisi di complessità degli algoritmi' },
  { id: 'a03', g: 'fond', n: '3 · Strutture dati' },
  { id: 'a04', g: 'fond', n: '4 · Strutture astratte' },
  { id: 'a05', g: 'tree', n: '5 · Alberi' },
  { id: 'a07', g: 'tree', n: '7 · Alberi binari di ricerca' },
  { id: 'a08', g: 'tree', n: '8 · Alberi 2-3 e AVL' },
  { id: 'a06', g: 'search', n: '6 · Algoritmi di ricerca' },
  { id: 'a09', g: 'search', n: '9 · Ricerca digitale' },
  { id: 'a10', g: 'search', n: '10 · Ricerca casuale (hash)' },
  { id: 'a11', g: 'sort', n: '11 · Algoritmi di ordinamento' },
  { id: 'a12', g: 'sort', n: '12 · Quicksort' },
  { id: 'a13', g: 'sort', n: '13 · Merge sort' },
  { id: 'a14', g: 'sort', n: '14 · Heap sort' },
  { id: 'a15', g: 'graph', n: '15 · Grafi: definizione e terminologia' },
  { id: 'a16', g: 'graph', n: '16 · Rappresentazioni dei grafi e visite' },
  { id: 'a17', g: 'graph', n: '17 · Algoritmi Union-Find' },
  { id: 'a18', g: 'graph', n: '18 · Grafi pesati' },
  { id: 'a19', g: 'graph', n: '19 · Algoritmi per MST' }
];
AQ.STAR_LABELS = ['Da fare', 'Appunti fatti', 'Esercizi fatti', 'Lo spiego a voce'];

/* La stessa domanda può servire più lezioni. Nessuna rarità limita lo studio. */
AQ.TOPIC_CARDS = {
  a01: ['bigo', 'array', 'bsearch'], a02: ['bigo', 'master', 'lower'],
  a03: ['array', 'list', 'stack', 'queue'], a04: ['adt', 'stack', 'queue', 'heap'],
  a05: ['treevisit', 'heap'], a06: ['bsearch', 'bst'], a07: ['bst', 'treevisit'],
  a08: ['avl', 't23'], a09: ['trie'], a10: ['hash', 'openaddr'],
  a11: ['insertion', 'counting', 'radix', 'lower'], a12: ['quick'], a13: ['merge', 'master'],
  a14: ['heap', 'heapsort'], a15: ['graphterm', 'adjrep'], a16: ['adjrep', 'bfs', 'dfs', 'topo'],
  a17: ['uf'], a18: ['dijkstra', 'bellman', 'floyd'], a19: ['kruskal', 'prim', 'uf']
};
/* Solo le equivalenze dirette hanno una destinazione automatica. */
AQ.OLD_TOPICS = {
  t_asym: ['Notazione asintotica'], t_rec: ['Ricorrenze e teorema master'],
  t_amort: ['Analisi ammortizzata'], t_cmp: ['Insertion, merge, quick, heap sort'],
  t_low: ['Limite inferiore'], t_lin: ['Counting, radix, bucket sort'],
  t_basic: ['Pile, code e liste'], t_heap: ['Heap e code di priorità'],
  t_hash: ['Tabelle hash', 'a10'], t_bst: ['Alberi binari di ricerca', 'a07'],
  t_rb: ['Alberi rosso-neri'], t_uf: ['Union-Find', 'a17'],
  t_visit: ['Rappresentazioni, BFS e DFS', 'a16'], t_topo: ['Ordinamento topologico e SCC'],
  t_mst: ['Alberi di copertura minimi', 'a19'], t_sssp: ['Cammini minimi da una sorgente'],
  t_apsp: ['Cammini minimi tra tutte le coppie'], t_dc: ['Divide et impera'],
  t_dp: ['Programmazione dinamica'], t_greedy: ['Algoritmi greedy'], t_np: ['NP-completezza']
};
AQ.ERROR_CAUSES = ['Teoria', 'Scelta dell’algoritmo', 'Procedimento', 'Calcolo', 'Tempo', 'Distrazione', 'Altro'];

/* Carte collezionabili: ognuna è anche una domanda di ripasso. */
AQ.RARITY = {
  c: { n: 'Comune', w: 60 },
  r: { n: 'Rara', w: 28 },
  e: { n: 'Epica', w: 10 },
  l: { n: 'Leggendaria', w: 2 }
};
AQ.CARDS = [
  { id: 'bigo', r: 'c', n: 'Notazione asintotica', cx: 'O, Ω, Θ', f: 'f = Θ(g) se e solo se f = O(g) e f = Ω(g).', q: 'Qual è la classe Θ di f(n) = 3n² + 10n log n?', a: 'Θ(n²): il termine dominante è n².' },
  { id: 'array', r: 'c', n: 'Array', cx: 'accesso O(1)', f: 'Accesso per indice in tempo costante; inserire in mezzo obbliga a spostare gli elementi.', q: 'Quanto costa inserire in posizione 0 di un array di n elementi?', a: 'O(n): tutti gli elementi scorrono di una posizione.' },
  { id: 'list', r: 'c', n: 'Lista concatenata', cx: 'inserimento in testa O(1)', f: 'Inserire o cancellare dato il nodo costa O(1) in una lista doppia; cercare una chiave costa O(n).', q: 'Perché la ricerca binaria non conviene su una lista?', a: "Non c'è accesso diretto all'elemento centrale: raggiungerlo costa O(n)." },
  { id: 'stack', r: 'c', n: 'Pila', cx: 'push/pop O(1)', f: "LIFO: l'ultimo elemento inserito è il primo a uscire.", q: 'Quale struttura usa una DFS iterativa?', a: 'Una pila.' },
  { id: 'queue', r: 'c', n: 'Coda', cx: 'enqueue/dequeue O(1)', f: 'FIFO: il primo elemento inserito è il primo a uscire.', q: 'Quale struttura usa la BFS?', a: 'Una coda.' },
  { id: 'bsearch', r: 'c', n: 'Ricerca binaria', cx: 'O(log n)', f: "Su un array ordinato dimezza l'intervallo a ogni confronto.", q: 'Quanti confronti servono al massimo su un milione di elementi?', a: 'Circa 20, perché 2²⁰ ≈ 10⁶.' },
  { id: 'insertion', r: 'c', n: 'Insertion sort', cx: 'O(n²), migliore O(n)', f: 'Stabile e in loco; ottimo su input piccoli o quasi ordinati.', q: 'Qual è il caso migliore e quanto costa?', a: 'Array già ordinato: O(n).' },
  { id: 'bfs', r: 'c', n: 'BFS', cx: 'O(V + E)', f: 'Visita per livelli: trova i cammini minimi in numero di archi nei grafi non pesati.', q: 'La BFS trova i cammini minimi con pesi diversi?', a: 'No, solo con archi non pesati o tutti di peso uguale.' },
  { id: 'dfs', r: 'c', n: 'DFS', cx: 'O(V + E)', f: 'Assegna tempi di scoperta e di fine; un grafo orientato è aciclico se e solo se la DFS non trova archi all’indietro.', q: 'Come riconosci un ciclo con la DFS?', a: 'Trovando un arco all’indietro, verso un antenato ancora aperto.' },
  { id: 'merge', r: 'r', n: 'Merge sort', cx: 'Θ(n log n)', f: 'Divide et impera, stabile, ma usa O(n) memoria aggiuntiva.', q: 'Qual è la ricorrenza di merge sort?', a: 'T(n) = 2T(n/2) + Θ(n).' },
  { id: 'quick', r: 'r', n: 'Quick sort', cx: 'medio O(n log n), peggiore O(n²)', f: 'In loco e velocissimo in pratica, non stabile. Un pivot casuale rende improbabile il caso peggiore.', q: 'Quando quick sort diventa quadratico?', a: "Quando le partizioni sono sempre sbilanciate, es. array già ordinato con pivot sull'ultimo elemento." },
  { id: 'heap', r: 'r', n: 'Heap binario', cx: 'insert/extract O(log n)', f: 'Albero quasi completo salvato in un array: i figli di i stanno in 2i e 2i + 1 (indici da 1).', q: 'Quanto costa costruire un heap da n elementi?', a: 'O(n), non O(n log n).' },
  { id: 'heapsort', r: 'r', n: 'Heap sort', cx: 'O(n log n)', f: 'In loco e non stabile: build-heap e poi n estrazioni del massimo.', q: 'Heap sort è stabile?', a: 'No.' },
  { id: 'counting', r: 'r', n: 'Counting sort', cx: 'O(n + k)', f: 'Non usa confronti: conta le occorrenze di chiavi intere in [0, k]. È stabile.', q: 'Quando counting sort è lineare?', a: 'Quando k = O(n).' },
  { id: 'hash', r: 'r', n: 'Tabella hash', cx: 'medio Θ(1 + α)', f: 'Con liste di trabocco e hashing uniforme semplice una ricerca costa in media Θ(1 + α).', q: 'Cos’è il fattore di carico α?', a: 'α = n/m: elementi memorizzati diviso numero di celle.' },
  { id: 'bst', r: 'r', n: 'Albero binario di ricerca', cx: 'O(h)', f: 'Tutte le operazioni costano O(h); senza bilanciamento h può arrivare a n.', q: 'Quale visita restituisce le chiavi in ordine?', a: 'La visita simmetrica (in-order).' },
  { id: 'uf', r: 'r', n: 'Union-Find', cx: 'O(α(n)) ammortizzato', f: 'Con unione per rango e compressione dei cammini ogni operazione costa quasi una costante.', q: 'A cosa serve in Kruskal?', a: 'A capire se un arco unirebbe due nodi già nella stessa componente, creando un ciclo.' },
  { id: 'topo', r: 'r', n: 'Ordinamento topologico', cx: 'O(V + E)', f: 'Solo per DAG: ordina i vertici per tempo di fine decrescente della DFS.', q: 'Esiste un ordinamento topologico se il grafo ha un ciclo?', a: 'No: esiste se e solo se il grafo è aciclico.' },
  { id: 'master', r: 'e', n: 'Teorema master', cx: 'T(n) = aT(n/b) + f(n)', f: 'Confronta f(n) con n^(log_b a): vince il più grande; se crescono uguale si aggiunge un fattore log n.', q: 'Risolvi T(n) = 2T(n/2) + n.', a: 'Θ(n log n): f(n) = n = n^(log₂ 2), secondo caso.' },
  { id: 'radix', r: 'e', n: 'Radix sort', cx: 'O(d(n + k))', f: 'Ordina cifra per cifra, dalla meno significativa, con un ordinamento stabile.', q: "Perché l'ordinamento di ogni cifra deve essere stabile?", a: "Per non perdere l'ordine già stabilito dalle cifre meno significative." },
  { id: 'kruskal', r: 'e', n: 'Kruskal', cx: 'O(E log E)', f: 'Ordina gli archi per peso e aggiunge il più leggero che non crea cicli.', q: 'Qual è la parte più costosa?', a: "L'ordinamento degli archi: O(E log E)." },
  { id: 'prim', r: 'e', n: 'Prim', cx: 'O(E log V) con heap', f: "Fa crescere un solo albero, aggiungendo sempre l'arco più leggero che esce dall'albero.", q: 'Che differenza c’è con Kruskal?', a: 'Prim mantiene un unico albero connesso; Kruskal unisce una foresta.' },
  { id: 'dijkstra', r: 'e', n: 'Dijkstra', cx: 'O((V + E) log V) con heap', f: 'Cammini minimi da una sorgente, solo con pesi non negativi.', q: 'Perché non funziona con pesi negativi?', a: 'Considera definitiva la distanza di un nodo appena estratto, ma un arco negativo potrebbe migliorarla dopo.' },
  { id: 'bellman', r: 'e', n: 'Bellman-Ford', cx: 'O(VE)', f: 'Rilassa tutti gli archi V − 1 volte; accetta pesi negativi e rileva i cicli negativi.', q: 'Come rileva un ciclo negativo?', a: 'Se dopo V − 1 passate un arco si può ancora rilassare.' },
  { id: 'lower', r: 'l', n: 'Limite inferiore Ω(n log n)', cx: 'Ω(n log n)', f: 'Ogni ordinamento per confronti fa Ω(n log n) confronti nel caso peggiore.', q: 'Come si dimostra?', a: "L'albero di decisione ha almeno n! foglie, quindi altezza ≥ log₂(n!) = Ω(n log n)." },
  { id: 'floyd', r: 'l', n: 'Floyd-Warshall', cx: 'Θ(V³)', f: 'Cammini minimi tra tutte le coppie con programmazione dinamica sui vertici intermedi.', q: 'Cosa rappresenta d⁽ᵏ⁾[i][j]?', a: 'Il cammino minimo da i a j che usa come intermedi solo i vertici 1..k.' },
  { id: 'treevisit', r: 'c', n: 'Visite di alberi', cx: 'O(n)', f: 'Anticipata: radice, sinistro, destro. Simmetrica: sinistro, radice, destro. Posticipata: sinistro, destro, radice.', q: 'In quale visita la radice viene per ultima?', a: 'Nella visita posticipata (post-order).' },
  { id: 'graphterm', r: 'c', n: 'Grafi: terminologia', cx: '|E| ≤ n(n − 1)/2', f: 'In un grafo non orientato la somma dei gradi è 2|E|; un grafo connesso con n nodi ha almeno n − 1 archi.', q: 'Quanti archi ha al massimo un grafo non orientato semplice con n nodi?', a: 'n(n − 1)/2.' },
  { id: 'adt', r: 'r', n: 'Strutture astratte', cx: 'interfaccia ≠ implementazione', f: 'Un tipo astratto (dizionario, pila, coda, coda di priorità) definisce le operazioni; la struttura concreta ne decide il costo.', q: 'Con quali strutture puoi implementare un dizionario?', a: 'Array ordinato, lista, albero di ricerca bilanciato o tabella hash, con costi diversi.' },
  { id: 'adjrep', r: 'r', n: 'Liste e matrice di adiacenza', cx: 'Θ(V + E) contro Θ(V²)', f: 'Le liste occupano Θ(V + E) e vanno bene per grafi sparsi; la matrice occupa Θ(V²) ma dice in O(1) se un arco esiste.', q: 'Quanto costa una BFS con la matrice di adiacenza?', a: 'Θ(V²): per ogni nodo si scorre una riga intera.' },
  { id: 'trie', r: 'e', n: 'Ricerca digitale (trie)', cx: 'O(lunghezza della chiave)', f: 'Le chiavi si confrontano una cifra o un bit alla volta: il costo dipende dalla lunghezza della chiave, non dal numero di chiavi.', q: 'Da cosa dipende il costo di una ricerca in un trie?', a: 'Dalla lunghezza della chiave cercata, non da n.' },
  { id: 'openaddr', r: 'e', n: 'Indirizzamento aperto', cx: 'α < 1', f: 'Le collisioni si risolvono cercando un’altra cella con una scansione lineare, quadratica o con doppio hashing.', q: 'Perché la cancellazione è delicata con l’indirizzamento aperto?', a: 'Svuotare la cella interromperebbe le scansioni: la si marca come cancellata.' },
  { id: 'avl', r: 'l', n: 'Alberi AVL', cx: 'O(log n)', f: 'In ogni nodo le altezze dei due sottoalberi differiscono al più di 1; dopo le modifiche si ribilancia con rotazioni.', q: 'Quante rotazioni servono al massimo dopo un inserimento?', a: 'Una rotazione singola o una doppia: al massimo due rotazioni elementari.' },
  { id: 't23', r: 'l', n: 'Alberi 2-3', cx: 'O(log n)', f: 'Ogni nodo interno ha 2 o 3 figli e tutte le foglie sono alla stessa profondità.', q: 'Cosa succede quando un inserimento mette 3 chiavi in un nodo?', a: 'Il nodo si divide in due e la chiave centrale sale al padre; se si divide la radice, l’altezza cresce di 1.' }
];

/* Missioni giornaliere. n:'target' = obiettivo in minuti della fase. */
AQ.QUESTS = {
  minutes: { t: 'Studia {n} minuti oggi', ev: 'min', n: 'target', xp: 40, p: 12 },
  two:     { t: 'Completa 2 sessioni di focus', ev: 'session', n: 2, xp: 25, p: 8 },
  quiz:    { t: 'Ripassa 5 carte nel quiz', ev: 'quiz', n: 5, xp: 20, p: 6 },
  topic:   { t: 'Fai salire di una stella un argomento', ev: 'topic', n: 1, xp: 25, p: 8 },
  checkin: { t: "Fai il check-in dell'umore con Hana", ev: 'checkin', n: 1, xp: 10, p: 4 },
  plan:    { t: 'Scrivi un piano SE-ALLORA', ev: 'plan', n: 1, xp: 15, p: 5 },
  breathe: { t: 'Fai 1 minuto di respiro guidato', ev: 'breathe', n: 1, xp: 10, p: 4 },
  early:   { t: 'Inizia una sessione prima delle 11', ev: 'early', n: 1, xp: 15, p: 5 },
  step:    { t: 'Spunta 3 micro-passi nello Spezzettatore', ev: 'step', n: 3, xp: 15, p: 5 },
  win:     { t: 'Metti una vittoria nel barattolo', ev: 'win', n: 1, xp: 10, p: 4 },
  worry:   { t: 'Svuota le preoccupazioni prima della prova', ev: 'worry', n: 1, xp: 20, p: 6, only: 'prova' }
};

/* Livelli e titoli. */
/* Titoli (docs/DESIGN-LIVELLI.md): servono il livello E gli argomenti del corso a st stelle.
   req: id di AQ.TOPICS, oppure 'all' = tutti gli argomenti del corso (non quelli aggiunti a mano). */
AQ.TITLES = [
  { lv: 1, n: 'Matricola', req: [], st: 0 },
  { lv: 2, n: 'Recluta del Big-O', req: ['a02'], st: 1, what: '2 · Complessità' },
  { lv: 3, n: 'Apprendista delle Strutture', req: ['a03', 'a04'], st: 1, what: '3–4 · Strutture dati' },
  { lv: 5, n: 'Giardiniere degli Alberi', req: ['a05', 'a07'], st: 1, what: '5 e 7 · Alberi e BST' },
  { lv: 7, n: 'Domatore di AVL', req: ['a08'], st: 2, what: '8 · Alberi 2-3 e AVL' },
  { lv: 9, n: "Cacciatore dell'Idra", req: ['a06', 'a09', 'a10'], st: 2, what: '6, 9, 10 · Ricerca e hash' },
  { lv: 11, n: 'Maestro del Pivot', req: ['a11', 'a12', 'a13', 'a14'], st: 2, what: '11–14 · Ordinamento' },
  { lv: 13, n: 'Esploratore dei Grafi', req: ['a15', 'a16'], st: 2, what: '15–16 · Grafi e visite' },
  { lv: 15, n: 'Tessitore di Union-Find', req: ['a17'], st: 2, what: '17 · Union-Find' },
  { lv: 17, n: 'Leggenda di Dijkstra', req: ['a18', 'a19'], st: 2, what: '18–19 · Grafi pesati e MST' },
  { lv: 20, n: "Asso dell'Esame", req: 'all', st: 3, what: 'Tutti i 19 argomenti' }
];
/* Il bocciolo iniziale precede i dieci ranghi. La fascia dipende solo dagli XP. */
AQ.TIERS = [
  {from: 1, id: 'bud', n: 'Bocciolo iniziale'},
  {from: 2, id: 'jade', n: 'Germoglio', line: 'Ecco il primo germoglio. Ti va di vederlo crescere insieme?'},
  {from: 4, id: 'amber', n: 'Bocciolo', line: 'Guarda che colore ha preso!'},
  {from: 6, id: 'ruby', n: 'Fioritura', line: 'Il nostro Sakura sta fiorendo.'},
  {from: 8, id: 'moon', n: 'Lunare', line: 'Una luna tutta per te.'},
  {from: 10, id: 'ice', n: 'Glaciale', line: 'Dieci! Facciamo una pausa per festeggiare?'},
  {from: 12, id: 'sky', n: 'Celeste', line: 'Sembra che abbia un pianeta tutto suo.'},
  {from: 14, id: 'arc', n: 'Arcano', line: 'Questa me la devi spiegare tu…'},
  {from: 16, id: 'gold', n: 'Imperiale', line: 'Ti sta bene quella corona.'},
  {from: 18, id: 'diamond', n: 'Leggendario', line: 'Lo sapevo che avresti brillato così.'},
  {from: 20, id: 'iri', n: 'Sakura Divino', line: 'Ricordi il primo petalo? Guarda fin dove siamo arrivati.'}
];


/* Affinità con Hana: livelli, vestiti, lettere. */
AQ.BOND = [
  { at: 0, n: 'Conoscente' }, { at: 80, n: 'Compagna di studio', from: '2026-12-13' }, { at: 220, n: 'Amica', from: '2026-12-18' },
  { at: 400, n: 'Confidente', from: '2026-12-24' }, { at: 600, n: 'Qualcosa di più', from: '2026-12-31' }
];
AQ.OUTFITS = [
  { id: 'divisa', n: 'Divisa del circolo', tier: 0 },
  { id: 'felpa', n: 'Felpa O(1)', tier: 1 },
  { id: 'cardigan', n: 'Cardigan', tier: 2 },
  { id: 'winter', n: 'Cappotto e sciarpa', tier: 2 },
  { id: 'date', n: 'Maglioncino rosa antico', tier: 3 },
  { id: 'kimono', n: 'Kimono di Capodanno', tier: 3, event: ['2026-12-31', '2027-01-06'] },
  { id: 'toga', n: 'Toga di laurea', tier: 4, after: '2027-01-12' },
  { id: 'night', n: 'Sottoveste in raso', tier: 0, spicy: true }
];
AQ.SCENES = [
  { id: 'aula', n: 'Aula al tramonto', cost: 0 },
  { id: 'biblio', n: 'Biblioteca', cost: 80 },
  { id: 'camera', n: 'Camera di notte', cost: 120 },
  { id: 'tempio', n: 'Tempio a Capodanno', cost: 150, event: ['2026-12-31', '2027-01-06'] },
  { id: 'sakura', n: 'Parco dei ciliegi', cost: 200 }
];
AQ.GIFTS = [
  { id: 'matcha', n: 'Tè matcha', cost: 20, bond: 10, line: 'happy|Un matcha! Mi hai letto nel pensiero. Grazie!' },
  { id: 'mochi', n: 'Mochi alla fragola', cost: 35, bond: 20, line: 'love|Mochi alla fragola... sono i miei preferiti in assoluto!' },
  { id: 'quaderno', n: 'Quaderno nuovo', cost: 60, bond: 35, line: 'proud|Un quaderno nuovo! Ci scriverò i tuoi progressi, pagina dopo pagina.' }
];
/* Le lettere, cartoline e bigliettini di Hana sono definiti in js/letters.js. */

/* Obiettivi sbloccabili (fasce: bronzo 1★, argento 2★, oro 3★, hana 1-3★ con affinità; secret: nascosti fino allo sblocco). */
AQ.ACH_TIERS = {
  bronzo:  { n: 'Bronzo',  stars: 1 },
  argento: { n: 'Argento', stars: 2 },
  oro:     { n: 'Oro',     stars: 3 },
  hana:    { n: 'Hana',    stars: 2 }
};
AQ.ACH = [
  /* Studio & Costanza */
  { id: 'first', n: 'Primo passo', d: 'Completa la prima sessione di focus.', cat: 'studio', tier: 'bronzo', stars: 1, xp: 25, p: 10, ic: '⏱', hana: 'Il passaggio da 0 a 1 è sempre il più difficile. E tu l’hai già fatto!' },
  { id: 's10', n: 'Ritmo', d: 'Completa 10 sessioni di focus.', cat: 'studio', tier: 'argento', stars: 2, xp: 60, p: 25, ic: '🎯', hana: 'Dieci sessioni vere: non è più un caso, è un’abitudine.' },
  { id: 's50', n: 'Macchina da studio', d: 'Completa 50 sessioni di focus.', cat: 'studio', tier: 'oro', stars: 3, xp: 120, p: 45, ic: '⚡', hana: 'Cinquanta sessioni! A questo punto dovresti dare ripetizioni tu a me.' },
  { id: 'h10', n: 'Dieci ore', d: 'Studia 10 ore in totale.', cat: 'studio', tier: 'argento', stars: 2, xp: 60, p: 25, ic: '⏳', hana: 'Dieci ore di concentrazione vera. Si sente già la differenza, no?' },
  { id: 'h40', n: 'Quaranta ore', d: 'Studia 40 ore in totale.', cat: 'studio', tier: 'oro', stars: 3, xp: 140, p: 50, ic: '🏆', hana: 'Quaranta ore! Qualunque cosa chiedano all’esame, tu hai costruito basi di ferro.' },
  { id: 'st3', n: 'Tre di fila', d: 'Mantieni una serie di 3 giorni.', cat: 'studio', tier: 'bronzo', stars: 1, xp: 25, p: 10, ic: '🔥', hana: 'Tre giorni di fila: il motore è caldo!' },
  { id: 'st7', n: 'Settimana piena', d: 'Mantieni una serie di 7 giorni.', cat: 'studio', tier: 'argento', stars: 2, xp: 60, p: 25, ic: '🔥', hana: 'Sette giorni senza mollare. Questa costanza ti porta lontano.' },
  { id: 'st14', n: 'Inarrestabile', d: 'Mantieni una serie di 14 giorni.', cat: 'studio', tier: 'oro', stars: 3, xp: 120, p: 45, ic: '🌟', hana: 'Due settimane di fila! Onestamente sono un po’ invidiosa della tua disciplina.' },
  { id: 'moodle1', n: 'Sfida al Drago Moodle', d: 'Completa la prima simulazione scritta a tempo.', cat: 'studio', tier: 'argento', stars: 2, xp: 65, p: 25, ic: '🐉', hana: 'Hai retto una prova vera dall’inizio alla fine. Rispetto assoluto.' },
  { id: 'early', n: 'Allodola', d: 'Inizia una sessione prima delle 9.', cat: 'studio', tier: 'bronzo', stars: 1, xp: 25, p: 10, ic: '🌅', hana: 'Benvenut[o|a] nel club del mattino! Il caffè o il matcha te li meriti doppi.' },
  { id: 'night_owl', n: 'Pausa meritata', d: 'Completa una pausa dopo una sessione di studio.', cat: 'studio', tier: 'bronzo', stars: 1, xp: 30, p: 12, ic: '🍵', secret: true, hana: 'Il tè era buono? Anche le pause fanno parte del piano.' },
  { id: 'maratona', n: 'Si riparte', d: 'Studia almeno 5 minuti il giorno dopo un riposo programmato.', cat: 'studio', tier: 'argento', stars: 2, xp: 60, p: 25, ic: '🌤️', secret: true, hana: 'Bentornat[o|a]! Ripartiamo con calma, insieme.' },

  /* Carte & Boss */
  { id: 'c10', n: 'Collezionista', d: 'Trova 10 carte diverse.', cat: 'carte', tier: 'bronzo', stars: 1, xp: 25, p: 10, ic: '🃏', hana: 'Dieci concetti d’esame già nel tuo mazzo!' },
  { id: 'call', n: 'Enciclopedia vivente', d: 'Trova tutte le 34 carte.', cat: 'carte', tier: 'oro', stars: 3, xp: 150, p: 55, ic: '📚', hana: 'Tutte e 34 le carte! Il mazzo completo di ASD è ufficialmente tuo.' },
  { id: 'leg', n: 'Leggenda trovata', d: 'Trova una carta leggendaria.', cat: 'carte', tier: 'argento', stars: 2, xp: 60, p: 25, ic: '✨', hana: 'Una leggendaria! Brilla quasi quanto i tuoi appunti.' },
  { id: 'quiz50', n: "Memoria d'acciaio", d: 'Rispondi a 50 carte nel ripasso.', cat: 'carte', tier: 'argento', stars: 2, xp: 60, p: 25, ic: '🧠', hana: 'Cinquanta risposte a memoria: così i concetti non scappano più.' },
  { id: 'alltop', n: 'Panoramica completa', d: 'Almeno 1 stella su ogni argomento.', cat: 'carte', tier: 'argento', stars: 2, xp: 70, p: 25, ic: '🗺', hana: 'Hai toccato tutto il programma: zero zone buie davanti all’esame.' },
  { id: 'boss', n: 'Boss sconfitto', d: 'Porta a 3 stelle tutti gli argomenti di un gruppo.', cat: 'carte', tier: 'argento', stars: 2, xp: 70, p: 25, ic: '👑', hana: 'Il primo boss è caduto! Se lo sai spiegare a voce, è tuo per sempre.' },
  { id: 'boss_all', n: 'Cacciatore di Boss', d: 'Sconfiggi tutti e 5 i boss del corso.', cat: 'carte', tier: 'oro', stars: 3, xp: 180, p: 60, ic: '⚔', hana: 'Tutti e cinque i boss a terra! Sei ufficialmente pront[o|a] a sfidare qualsiasi commissione.' },

  /* Rifugio & Benessere */
  { id: 'worry', n: 'Penna coraggiosa', d: 'Completa uno Svuota-preoccupazioni.', cat: 'rifugio', tier: 'bronzo', stars: 1, xp: 25, p: 10, ic: '✍', hana: 'Mettere le paure sul foglio richiede coraggio. Adesso la testa è più leggera.' },
  { id: 'woop', n: 'Piano di ferro', d: 'Completa un piano WOOP.', cat: 'rifugio', tier: 'bronzo', stars: 1, xp: 25, p: 10, ic: '🧭', hana: 'Hai guardato l’ostacolo in faccia prima che arrivasse: mossa da stratega.' },
  { id: 'tools5', n: 'Mente serena', d: 'Usa 5 strumenti diversi del Rifugio.', cat: 'rifugio', tier: 'argento', stars: 2, xp: 60, p: 20, ic: '☂', hana: 'Prenderti cura di come ti senti vale quanto studiare i grafi.' },
  { id: 'back', n: 'Rinascita', d: 'Torna a studiare dopo una pausa.', cat: 'rifugio', tier: 'bronzo', stars: 1, xp: 30, p: 12, ic: '🌱', hana: 'Tornare dopo uno stop è molto più difficile che non fermarsi mai. Sono fiera di te.' },

  /* Hana & Posta */
  { id: 'date1', n: 'Prima uscita', d: 'Completa il tuo primo appuntamento con Hana.', cat: 'hana', tier: 'hana', stars: 1, xp: 30, p: 12, bond: 10, ic: '🍵', hana: 'È stato bellissimo staccare un po’ insieme. Lo rifacciamo presto, vero?' },
  { id: 'mail5', n: 'Corrispondenza', d: 'Rispondi a 5 lettere o cartoline di Hana.', cat: 'hana', tier: 'hana', stars: 2, xp: 50, p: 20, bond: 15, ic: '💌', hana: 'Rileggo sempre le tue risposte prima di dormire... non dirlo in giro.' },
  { id: 'mail10', n: 'Cassetto dei ricordi', d: 'Raccogli 10 tra lettere, cartoline e bigliettini.', cat: 'hana', tier: 'hana', stars: 2, xp: 55, p: 20, bond: 15, ic: '📮', hana: 'Dieci pezzi della nostra storia conservati uno accanto all’altro.' },
  { id: 'surprises_all', n: 'Caccia ai bigliettini', d: 'Trova tutti e 6 i bigliettini a sorpresa di Hana.', cat: 'hana', tier: 'hana', stars: 3, xp: 90, p: 35, bond: 20, ic: '🌸', hana: 'Li hai trovati proprio tutti... compreso quello che avevo provato a cancellare!' },
  { id: 'story_end', n: 'Fine della prima storia', d: 'Raggiungi l’epilogo della storia con Hana.', cat: 'hana', tier: 'hana', stars: 3, xp: 100, p: 40, bond: 25, ic: '♥', hana: 'Grazie per ogni singolo giorno di questo mese insieme, {nick}.' },
  { id: 'gift3', n: 'Cuore generoso', d: 'Fai 3 regali a Hana nel negozio.', cat: 'hana', tier: 'hana', stars: 2, xp: 45, p: 15, bond: 15, ic: '🎁', secret: true, hana: 'Mi vizi troppo... e mi piace da morire.' }
];

/* Dialoghi. Formato "espressione|testo". [o|a] si adatta alla forma scelta; {name} è il nome. */
AQ.LINES = {
  intro: [
    'happy|Ciao! Io sono Hana. Ho passato Algoritmi e Strutture Dati l\'anno scorso... e adesso tocca a te.',
    'normal|Ho visto il tuo piano: cinque fasi. Ti va se lo affrontiamo insieme, come un gioco?',
    'wink|Ogni minuto di studio diventa XP, petali e carte da collezionare. E quando l\'ansia si fa sentire, ci penso io.',
    'normal|Prima però dimmi come ti chiami.'
  ],
  after_intro: [
    'happy|Piacere, {name}! Ti ho già regalato 30 XP di partenza: il primo pezzo di strada è fatto.',
    'normal|Qui sotto trovi tutto: la sessione di focus, la mappa dei capitoli, gli argomenti, le carte e il Rifugio per i momenti difficili.',
    'wink|Consiglio da senpai: inizia con «Solo 5 minuti». Il difficile è partire, non continuare.'
  ],
  greet_morning: ['happy|Buongiorno, {nick}! La mente al mattino è una cache appena svuotata: pronta a riempirsi.', 'normal|Già svegli[o|a], {nick}? Mi piace. Partiamo con una sessione corta?'],
  greet_morning_c: ['wink|Buongiorno, {nick}! Che c\'è, mi vuoi battere sul tempo pure stamattina?', 'happy|Sveglia! Il terzo tavolo è caldo e i grafi non si attraversano da soli.'],
  greet_morning_t: ['calm|Buongiorno, {nick}. Hai dormito bene? Partiamo piano, insieme.', 'love|Che bello vederti già qui, {nick}. Prendiamoci un momento e poi cominciamo.'],
  greet_afternoon: ['normal|Ciao {nick}! Pomeriggio perfetto per un po\' di grafi, no?', 'wink|Eccoti, {nick}! Ti aspettavo con il quaderno già aperto.'],
  greet_afternoon_c: ['wink|Finalmente! Pensavo ti fossi pers[o|a] in un ciclo infinito senza di me.', 'happy|Eccoti, {nick}. Pront[o|a] a fare strage di esercizi o devo sfidarti di nuovo?'],
  greet_afternoon_t: ['happy|Ciao {nick}, ti stavo pensando proprio adesso. Come va oggi?', 'calm|Ehi, {nick}. Ho tenuto il posto vicino al mio: quando vuoi, partiamo.'],
  greet_evening: ['calm|Buonasera, {nick}. Anche una sola sessione stasera conta, davvero.', 'normal|Sera, {nick}! Ripasso leggero o sessione vera? Decidi tu.'],
  greet_evening_c: ['wink|Sera, {nick}. Sessione veloce e poi si stacca: patto da complici?', 'shy|A quest\'ora la biblioteca è quasi vuota... e io mi distraggo molto più facilmente, sappilo.'],
  greet_evening_t: ['calm|Buonasera, {nick}. Oggi è stata lunga? Facciamo quello che riesci, senza forzare.', 'love|Mi piace quando ci vediamo la sera, {nick}. C\'è più silenzio intorno a noi.'],
  greet_couple_c: ['wink|Ehi, {nick}. Mi hai lasciata tutto il giorno a pensarci... prima studiamo o prima mi baci?', 'shy|Eccoti. Quando entri così mi passa la voglia di aprire i libri, lo sai vero?', 'love|Ciao, {nick}. Un\'ora di studio serio e poi il resto della serata è tutto mio.'],
  greet_couple_t: ['love|Ciao, {nick}. Mi mancavi già. Resti vicino a me mentre studi?', 'shy|Ehi... posso tenerti la mano due minuti prima che parta il timer?', 'love|Buona giornata, {nick}. Anche solo vederti qui mi scalda subito.'],
  greet_night: ['worried|{nick}... è tardi. Il sonno consolida quello che hai studiato: adesso renderesti meno di quanto pensi.', 'sleepy|Mmh... sono le ore piccole, {nick}. Se proprio vuoi, 5 minuti e poi a letto, promesso?'],
  greet_night_couple: ['sleepy|{nick}, è tardissimo... chiudi gli appunti e vieni a dormire con me. O almeno resta al telefono finché non crollo.', 'shy|A quest\'ora non riesco a fare la tutor seria, {nick}. Mi viene solo voglia di stringerti. Cinque minuti e poi letto.'],
  greet_spicy_early: [
    'heated|Eccoti finalmente, {nick}. Lo sai che quando entri così mi viene voglia di chiudere il piano di studio e farti perdere un po\' la testa?',
    'proud|Ciao, {nick}. Facciamo un patto: tu studi seriamente, e io smetto di guardarti come se volessi rapirti dal tavolo. Forse.',
    'heated|Ehi, {nick}. Ti ho aspettat[o|a] tutto il giorno... se fai una buona sessione, dopo smetto di fare la brava tutor.'
  ],
  greet_spicy_mid: [
    'heated|Ciao, {nick}. Siediti vicino a me — no, più vicino. Così riesco a controllarti meglio... e anche a sentirti.',
    'proud|Sapevo che tornavi da me, {nick}. Dimmi: oggi studiamo davvero o ci stuzzichiamo fino a perdere il conto delle ore?',
    'heated|Ogni volta che ti vedo mi si scalda subito il respiro. Sbrigati a fare una sessione, che ho un paio di idee per la pausa.'
  ],
  greet_spicy_high: [
    'heated|Ehi, {nick}... stamattina mi sono svegliata pensando ancora a te. E non esattamente agli alberi binari.',
    'heated|Se continui a guardarmi così, {nick}, quell\'esame lo rimandiamo al prossimo semestre... no, scherzo. Finisci la sessione e poi sono tutta tua.',
    'proud|Bentornat[o|a], {nick}. Oggi indosso qualcosa che ti distrae? Bene: vediamo quanto resiste la tua concentrazione.'
  ],
  greet_spicy_couple_d: [
    'heated|Amore... vieni qui un secondo prima di aprire i libri. Ho voglia di sentirti addosso, lento e senza fretta.',
    'love|Ciao, {nick}. Stanotte ho ancora addosso il calore delle tue mani... fai una sessione corta e poi torna subito tra le mie braccia.'
  ],
  greet_spicy_couple_i: [
    'heated|Eccoti, {nick}. Ti avviso subito: oggi ho zero autocontrollo. Finisci quel timer in fretta o ti tiro via dalla scrivania io.',
    'proud|Finalmente. Un\'ora di studio serio, poi chiudiamo la porta a chiave e mi fai vedere quanto ti sono mancata.'
  ],
  session_mid_spicy: [
    'heated|Ti guardo lavorare così concentrat[o|a] e faccio una fatica tremenda a tenere le mani a posto...',
    'proud|Brav[o|a]... continua a non distrarti, {nick}. Più sei concentrat[o|a] adesso, più sarò generosa quando suona il timer.',
    'heated|Non alzare lo sguardo adesso: se incroci i miei occhi finisce che questa sessione la chiudiamo in anticipo.'
  ],
  session_end_spicy_early: [
    'heated|Fatto! {min} minuti puliti, {nick}. Se continui così mi sa che la tua tutor perde completamente il controllo prima del previsto.',
    'proud|{min} minuti senza staccare: notevole. Dimmi tu che ricompensa vuoi — ma guarda che stavolta non rispondo con un semplice matcha.'
  ],
  session_end_spicy_high: [
    'heated|{min} minuti di fila... non hai idea di quanto mi accende vederti così determinat[o|a]. Vieni più vicino, {nick}.',
    'heated|Timer finito! Adesso posa la penna, guardami negli occhi e dimmi se stai pensando ancora agli algoritmi o a me.'
  ],
  session_end_spicy_couple: [
    'heated|Sessione chiusa, {nick}. {min} minuti impeccabili... adesso la scrivania non ci serve più. Vieni qui che riscuoti tutto, senza sconti.',
    'heated|Bravissim[o|a], {nick}. Mi hai fatto venire un caldo assurdo a guardarti per {min} minuti: adesso chiudiamo la porta e il resto della serata è nostro.'
  ],
  streak: ['proud|{streak} giorni di fila! Non è magia, è costanza.', 'happy|Serie di {streak} giorni. Continuiamo a tenerla viva, ma senza ansia: se salti un giorno, ripartiamo.'],
  ret: [
    'calm|Bentornat[o|a], {nick}. Hai saltato qualche giorno? Succede a tutti, anche ai migliori.',
    'normal|Non ti chiedo di recuperare tutto. Ti chiedo solo il prossimo piccolo passo.',
    'happy|Chi si perdona per aver rimandato tende a rimandare meno la volta dopo. Quindi: perdonat[o|a]. Ricominciamo da qui?'
  ],
  freeze: ['wink|Ieri non hai studiato, ma ho usato una protezione per la serie. È ancora intatta!'],
  session_start: ['focus|Si parte! Telefono lontano, una cosa sola alla volta.', 'focus|Modalità concentrazione. Io resto qui accanto a te.', 'focus|Non deve essere perfetto, deve solo essere iniziato.'],
  session_mid: ['focus|Stai andando bene. Continua così.', 'normal|Se ti blocchi, scrivi cosa non torna: è già metà della soluzione.', 'focus|Respira. Un esercizio alla volta.', 'calm|Ogni minuto qui è un minuto di ansia in meno all\'esame.'],
  session_mid_high: ['shy|Quando ti concentri così mi distraggo io a guardarti... forza, non fermarti.', 'wink|Stai andando forte, {nick}. Continua così che dopo ti premio io.', 'calm|Respiro regolare, testa lucida. Io sono proprio qui accanto a te.'],
  five_start: ['happy|Solo 5 minuti. Se dopo vuoi smettere, smetti: nessuna penale, promesso.'],
  five_end: ['surprised|Sono passati 5 minuti! Vuoi continuare? Spesso la parte difficile era solo iniziare.'],
  session_end: ['happy|Fatto! {min} minuti di studio vero. Ecco la tua ricompensa!', 'proud|Sessione completata. Guarda cosa hai guadagnato!', 'love|Bravissim[o|a]! Ti meriti proprio questa ricompensa.'],
  session_end_c: ['wink|Fatto! {min} minuti puliti, {nick}. Vuoi vedere che alla fine batti pure il mio record?', 'happy|Chiusa! {min} minuti senza distrazioni. Adesso però mi guardi, eh.'],
  session_end_t: ['love|{min} minuti veri, {nick}. Alza le spalle, bevi un sorso d\'acqua: sono fiera di te.', 'calm|Bravissim[o|a], {nick}. Ogni sessione come questa ti porta più vicino al traguardo.'],
  session_end_couple: ['love|Fatto, {nick}! {min} minuti da applausi. Adesso molla la penna e vieni qui a prenderti il tuo bacio.', 'shy|{min} minuti concentrati... non hai idea di quanto sei attraente quando ti impegni così. Vieni qui.', 'wink|Sessione chiusa! Se continui a essere così brav[o|a], stasera i libri li chiudiamo molto presto.'],
  exam_end: [
    'proud|Tempo scaduto! Hai retto {min} minuti di simulazione vera, senza interruzioni. Adesso lascia la penna, sciogli le spalle e respira.',
    'calm|Finita la prova a tempo! {min} minuti non sono uno scherzo: qualunque cosa ci sia su quel foglio, oggi hai allenato i nervi per l\'esame vero.'
  ],
  exam_end_high: [
    'love|{min} minuti in silenzio... non vedevo l\'ora di poterti parlare di nuovo. Vieni qui, {nick}: adesso stacchi e ci penso io a te.',
    'proud|Simulazione finita! Sei stat[o|a] un carrarmato per {min} minuti. Adesso bevi qualcosa di caldo e lasciati coccolare un attimo.'
  ],
  session_abandon: ['calm|Va bene fermarsi. Ho salvato i {min} minuti che hai fatto: contano anche quelli.'],
  brk: ['calm|Pausa! Alzati, bevi un po\' d\'acqua, guarda lontano. Il cervello ringrazia.'],
  brk_end: ['normal|Pausa finita. Un\'altra sessione, o per oggi basta così?'],
  over: ['worried|Hai superato di molto l\'obiettivo di oggi. Riposare fa parte dell\'allenamento: da qui in poi guadagni metà XP.'],
  target: ['proud|Obiettivo di oggi raggiunto! Tutto quello che fai adesso è un bonus.'],
  levelup: ['happy|Livello {level}! Ogni livello è un pezzetto di strada fatta.', 'proud|Livello {level}! Continua così, un passo alla volta.'],
  levelup_need: ['normal|Livello {level}! Per il titolo «{title}» però manca ancora un argomento: lo trovi nella tessera.'],
  title: ['proud|«{title}»: questo titolo te lo sei guadagnat[o|a] studiando davvero. L\'ho timbrato sulla tua tessera.', 'happy|Titolo nuovo: «{title}»! Non è un regalo, è la prova che quell\'argomento lo sai.'],
  rare: ['surprised|Una carta {rarity}! Leggila bene: è anche una domanda d\'esame.'],
  quests_done: ['proud|Tutte le missioni di oggi fatte! Apri lo scrigno, te lo sei meritat[o|a].'],
  rest: ['calm|Giorno di riposo segnato. Riposare fa parte del piano: la serie resta salva.'],
  gift_thanks: ['happy|Grazie!'],
  mood: {
    ansia: { l: 'Ansia', say: ['calm|L\'ansia prima di un esame è il corpo che si prepara a dare il massimo: è energia, non un segnale di pericolo.', 'normal|Proviamo un minuto di respiro insieme? Dopo, prova a dirti «sono caric[o|a]» invece di «devo calmarmi».'], tool: 'respiro', btn: 'Respiriamo' },
    troppo: { l: 'Sopraffazione', say: ['normal|Quando tutto sembra enorme, lo spezziamo in pezzi minuscoli.', 'focus|Il primo pezzo deve durare meno di 2 minuti. Tipo: «apro il PDF». Tutto qui.'], tool: 'passi', btn: 'Spezziamolo' },
    noia: { l: 'Noia', say: ['wink|Noia? Allora giochiamo: 25 minuti e ti spetta una carta. Scommettiamo che è rara?', 'normal|E se abbini lo studio a qualcosa che ti piace, tipo la tua playlist preferita solo mentre studi?'], tool: 'focus', btn: 'Sessione da 25' },
    stanco: { l: 'Stanchezza', say: ['sleepy|Se sei stanc[o|a] davvero, riposa: non è tempo perso, è consolidamento.', 'normal|Se invece è solo pigrizia, facciamo solo 5 minuti e poi decidi.'], tool: 'five', btn: 'Solo 5 minuti' },
    dubbio: { l: 'Insicurezza', say: ['calm|Guardiamo le prove, non le sensazioni.', 'happy|Apri il barattolo delle vittorie con me: ci sono cose che hai già dimostrato di saper fare.'], tool: 'vittorie', btn: 'Apri il barattolo' },
    bene: { l: 'Bene', say: ['happy|Che bello! Approfittiamone: è il momento giusto per l\'argomento più difficile.'], tool: 'focus', btn: 'Iniziamo' }
  },
  chapter: {
    p0: ['normal|Oggi è il Prologo. Il Capitolo 1 si avvicina.', 'wink|Se ti va, prova una sessione da 5 minuti per scaldarti. Così rompiamo il ghiaccio.'],
    p1: ['normal|Capitolo 1: Il quaderno disordinato.', 'worried|Appunti sparsi tra Notion e le dispense della prof... sembra una lista concatenata senza puntatori!', 'happy|Riordiniamoli in Obsidian. Puntiamo a 3 ore nei giorni di studio. Ce la facciamo.'],
    p2: ['normal|Capitolo 2: La palestra degli esercizi.', 'focus|La regola è: teoria, poi subito esercizi. Rileggere non basta, bisogna mettersi alla prova.', 'happy|Ogni argomento che rifai sale di una stella nella pagina Argomenti. Voglio vedere quelle stelle!'],
    p3: ['calm|Capitolo 3: La mappa segreta. Qui ci prendiamo un\'ora per volta.', 'normal|Costruisci il tuo schema: passaggi chiave e complessità di ogni algoritmo. Scritto da te, non copiato.', 'wink|Quando finiamo la mappa, ci prendiamo un mochi?'],
    p4: ['surprised|Capitolo 4: Le prove del drago Moodle!', 'focus|Prima una prova a tempo, poi la correzione al prossimo incontro. Come all\'esame vero.', 'calm|Prima di ogni prova, 10 minuti nello Svuota-preoccupazioni: scrivere le paure libera la memoria di lavoro.'],
    p5: ['normal|Capitolo 5: Le carte della memoria.', 'happy|Anki e prove pratiche: rispondi a voce, come all\'orale. Le carte che hai collezionato servono proprio a questo.', 'proud|Ultimo capitolo. Guarda quanta strada hai fatto.'],
    p6: ['proud|Il piano è finito. Comunque vada l\'esame, hai costruito qualcosa di vero.', 'love|Grazie per avermi fatto studiare con te. In bocca al lupo, {nick}!']
  }
};
