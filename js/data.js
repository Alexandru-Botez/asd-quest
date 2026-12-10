/* ASD Quest — contenuti di gioco: piano, argomenti, carte, missioni, dialoghi. */
window.AQ = window.AQ || {};

/* Il piano di studio (dal tavolo originale, spostato all'11 dicembre). */
AQ.PLAN_END = '2027-01-12';
AQ.PHASES = [
  { id: 'p0', ch: 'Prologo', title: 'Il patto', from: '2026-12-01', to: '2026-12-10', min: 20,
    fase: 'Riscaldamento', hours: '20 minuti', desc: 'Conosci Hana e prova una sessione corta prima di iniziare.' },
  { id: 'p1', ch: 'Capitolo 1', title: 'Il quaderno disordinato', from: '2026-12-11', to: '2026-12-18', min: 180,
    fase: 'Appunti', hours: '3 ore', desc: 'Passa da Notion a Obsidian e integra le dispense della prof.' },
  { id: 'p2', ch: 'Capitolo 2', title: 'La palestra degli esercizi', from: '2026-12-19', to: '2026-12-23', min: 150,
    fase: 'Teoria → esercizi', hours: '2–3 ore', desc: 'Ripassa un argomento e rifai gli esercizi collegati.' },
  { id: 'p3', ch: 'Capitolo 3', title: 'La mappa segreta', from: '2026-12-24', to: '2026-12-27', min: 60,
    fase: 'Schema personale', hours: '1 ora', desc: 'Ricavalo tu dagli appunti, con passaggi chiave e complessità.' },
  { id: 'p4', ch: 'Capitolo 4', title: 'Le prove del drago Moodle', from: '2026-12-28', to: '2027-01-05', min: 150, alt: 60,
    fase: 'Scritti Moodle', hours: '2–3 ore prova · 1 ora correzione', desc: 'Alterna una prova a tempo e un giorno di correzione.' },
  { id: 'p5', ch: 'Capitolo 5', title: 'Le carte della memoria', from: '2027-01-06', to: '2027-01-12', min: 120,
    fase: 'Anki + prove pratiche Moodle', hours: '2 ore, Anki incluso', desc: "Continua ad allenarti per lo scritto e rispondi a voce alle flashcard per l'orale." },
  { id: 'p6', ch: 'Epilogo', title: "Il giorno dell'esame", from: '2027-01-13', to: '2099-12-31', min: 60,
    fase: 'Mantenimento', hours: '1 ora', desc: 'Ripasso leggero, sonno, fiducia. Il lavoro grosso è fatto.' }
];

/* Argomenti tipici di ASD, raggruppati in "boss". */
AQ.GROUPS = [
  { id: 'fond', n: 'Fondamenti', boss: 'Il Golem Asintotico' },
  { id: 'sort', n: 'Ordinamento', boss: 'La Chimera del Pivot' },
  { id: 'ds', n: 'Strutture dati', boss: "L'Idra degli Hash" },
  { id: 'graph', n: 'Grafi', boss: 'Il Drago di Dijkstra' },
  { id: 'tech', n: 'Tecniche', boss: 'Il Mago della DP' }
];
AQ.TOPICS = [
  { id: 't_asym', g: 'fond', n: 'Notazione asintotica' },
  { id: 't_rec', g: 'fond', n: 'Ricorrenze e teorema master' },
  { id: 't_amort', g: 'fond', n: 'Analisi ammortizzata' },
  { id: 't_cmp', g: 'sort', n: 'Insertion, merge, quick, heap sort' },
  { id: 't_low', g: 'sort', n: 'Limite inferiore Ω(n log n)' },
  { id: 't_lin', g: 'sort', n: 'Counting, radix, bucket sort' },
  { id: 't_basic', g: 'ds', n: 'Pile, code e liste' },
  { id: 't_heap', g: 'ds', n: 'Heap e code di priorità' },
  { id: 't_hash', g: 'ds', n: 'Tabelle hash' },
  { id: 't_bst', g: 'ds', n: 'Alberi binari di ricerca' },
  { id: 't_rb', g: 'ds', n: 'Alberi rosso-neri' },
  { id: 't_uf', g: 'ds', n: 'Union-Find' },
  { id: 't_visit', g: 'graph', n: 'Rappresentazioni, BFS e DFS' },
  { id: 't_topo', g: 'graph', n: 'Ordinamento topologico e SCC' },
  { id: 't_mst', g: 'graph', n: 'Alberi di copertura minimi' },
  { id: 't_sssp', g: 'graph', n: 'Cammini minimi da una sorgente' },
  { id: 't_apsp', g: 'graph', n: 'Cammini minimi tra tutte le coppie' },
  { id: 't_dc', g: 'tech', n: 'Divide et impera' },
  { id: 't_dp', g: 'tech', n: 'Programmazione dinamica' },
  { id: 't_greedy', g: 'tech', n: 'Algoritmi greedy' },
  { id: 't_np', g: 'tech', n: 'NP-completezza (base)' }
];
AQ.STAR_LABELS = ['Da fare', 'Appunti fatti', 'Esercizi fatti', 'Lo spiego a voce'];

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
  { id: 'greedy', r: 'r', n: 'Algoritmi greedy', cx: 'scelta localmente ottima', f: 'Funzionano quando valgono la proprietà della scelta greedy e la sottostruttura ottima.', q: 'Nella selezione di attività, per cosa si ordina?', a: 'Per tempo di fine crescente.' },
  { id: 'master', r: 'e', n: 'Teorema master', cx: 'T(n) = aT(n/b) + f(n)', f: 'Confronta f(n) con n^(log_b a): vince il più grande; se crescono uguale si aggiunge un fattore log n.', q: 'Risolvi T(n) = 2T(n/2) + n.', a: 'Θ(n log n): f(n) = n = n^(log₂ 2), secondo caso.' },
  { id: 'radix', r: 'e', n: 'Radix sort', cx: 'O(d(n + k))', f: 'Ordina cifra per cifra, dalla meno significativa, con un ordinamento stabile.', q: "Perché l'ordinamento di ogni cifra deve essere stabile?", a: "Per non perdere l'ordine già stabilito dalle cifre meno significative." },
  { id: 'rbt', r: 'e', n: 'Albero rosso-nero', cx: 'O(log n)', f: 'Un nodo rosso ha figli neri e ogni cammino verso le foglie ha lo stesso numero di nodi neri.', q: "Qual è l'altezza massima con n nodi interni?", a: '2 log₂(n + 1).' },
  { id: 'kruskal', r: 'e', n: 'Kruskal', cx: 'O(E log E)', f: 'Ordina gli archi per peso e aggiunge il più leggero che non crea cicli.', q: 'Qual è la parte più costosa?', a: "L'ordinamento degli archi: O(E log E)." },
  { id: 'prim', r: 'e', n: 'Prim', cx: 'O(E log V) con heap', f: "Fa crescere un solo albero, aggiungendo sempre l'arco più leggero che esce dall'albero.", q: 'Che differenza c’è con Kruskal?', a: 'Prim mantiene un unico albero connesso; Kruskal unisce una foresta.' },
  { id: 'dijkstra', r: 'e', n: 'Dijkstra', cx: 'O((V + E) log V) con heap', f: 'Cammini minimi da una sorgente, solo con pesi non negativi.', q: 'Perché non funziona con pesi negativi?', a: 'Considera definitiva la distanza di un nodo appena estratto, ma un arco negativo potrebbe migliorarla dopo.' },
  { id: 'bellman', r: 'e', n: 'Bellman-Ford', cx: 'O(VE)', f: 'Rilassa tutti gli archi V − 1 volte; accetta pesi negativi e rileva i cicli negativi.', q: 'Come rileva un ciclo negativo?', a: 'Se dopo V − 1 passate un arco si può ancora rilassare.' },
  { id: 'dp', r: 'e', n: 'Programmazione dinamica', cx: 'LCS O(mn)', f: 'Serve sottostruttura ottima con sottoproblemi sovrapposti: ognuno si risolve una sola volta.', q: 'Che differenza c’è con il divide et impera?', a: 'Nel divide et impera i sottoproblemi sono indipendenti; nella DP si sovrappongono e si memorizzano.' },
  { id: 'knap', r: 'e', n: 'Zaino 0/1', cx: 'O(nW)', f: 'Si risolve con la DP in tempo pseudo-polinomiale; la scelta greedy funziona solo per lo zaino frazionario.', q: 'Perché O(nW) non è polinomiale?', a: "Perché l'input codifica W in log W bit: O(nW) è esponenziale nella lunghezza di W." },
  { id: 'huffman', r: 'e', n: 'Codici di Huffman', cx: 'O(n log n)', f: 'Unisce sempre i due simboli meno frequenti e produce un codice prefisso ottimo.', q: 'Quale struttura dati usa?', a: 'Una coda di priorità (min-heap) sulle frequenze.' },
  { id: 'amort', r: 'l', n: 'Analisi ammortizzata', cx: 'O(1) ammortizzato', f: 'Un array dinamico che raddoppia quando è pieno ha inserimenti in O(1) ammortizzato.', q: 'Perché raddoppiare e non crescere di una costante k?', a: 'Crescendo di k, n inserimenti costano Θ(n²/k); raddoppiando il totale resta Θ(n).' },
  { id: 'lower', r: 'l', n: 'Limite inferiore Ω(n log n)', cx: 'Ω(n log n)', f: 'Ogni ordinamento per confronti fa Ω(n log n) confronti nel caso peggiore.', q: 'Come si dimostra?', a: "L'albero di decisione ha almeno n! foglie, quindi altezza ≥ log₂(n!) = Ω(n log n)." },
  { id: 'scc', r: 'l', n: 'Componenti fortemente connesse', cx: 'O(V + E)', f: 'Una DFS sul grafo, poi una DFS sul grafo trasposto in ordine decrescente dei tempi di fine.', q: 'Su quale grafo si fa la seconda DFS?', a: 'Sul grafo trasposto, con gli archi invertiti.' },
  { id: 'floyd', r: 'l', n: 'Floyd-Warshall', cx: 'Θ(V³)', f: 'Cammini minimi tra tutte le coppie con programmazione dinamica sui vertici intermedi.', q: 'Cosa rappresenta d⁽ᵏ⁾[i][j]?', a: 'Il cammino minimo da i a j che usa come intermedi solo i vertici 1..k.' },
  { id: 'np', r: 'l', n: 'NP-completezza', cx: 'P ⊆ NP', f: 'Un problema è NP-completo se sta in NP e ogni problema in NP si riduce a lui in tempo polinomiale.', q: 'Qual è stato il primo problema dimostrato NP-completo?', a: 'SAT, con il teorema di Cook-Levin.' }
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
AQ.TITLES = [
  [1, 'Matricola'], [3, 'Apprendista degli Array'], [5, 'Guardia delle Pile'], [7, 'Custode degli Heap'],
  [9, 'Sentinella degli Hash'], [11, 'Guida dei Grafi'], [13, 'Stratega Greedy'], [15, 'Artista della DP'],
  [17, 'Leggenda di Dijkstra'], [20, "Asso dell'Esame"]
];

/* Affinità con Hana: livelli, vestiti, lettere. */
AQ.BOND = [
  { at: 0, n: 'Conoscente' }, { at: 80, n: 'Compagna di studio' }, { at: 220, n: 'Amica' },
  { at: 450, n: 'Amica del cuore' }, { at: 750, n: 'Kokoro' }
];
AQ.OUTFITS = [
  { id: 'divisa', n: 'Divisa', tier: 0 },
  { id: 'felpa', n: 'Felpa O(1)', tier: 1 },
  { id: 'cardigan', n: 'Cardigan', tier: 2 },
  { id: 'kimono', n: 'Kimono di Capodanno', tier: 3, event: ['2026-12-31', '2027-01-06'] },
  { id: 'toga', n: 'Toga di laurea', tier: 4, after: '2027-01-12' }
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
AQ.LETTERS = [
  { tier: 1, t: 'Prima lettera', b: ['Car[o|a] {name},', 'ti confesso una cosa: quando ci siamo conosciuti pensavo che avresti mollato dopo due giorni. Lo pensano tutti, all\'inizio, anche di sé stessi.', 'Invece sei ancora qui. Non serve essere perfetti: serve tornare. E tu torni.', 'A domani,', 'Hana'] },
  { tier: 2, t: 'Seconda lettera', b: ['Car[o|a] {name},', 'ho notato che i giorni difficili non ti fermano più come prima. Magari studi meno, ma studi.', 'Sai che la costanza batte l\'intensità? Un\'ora al giorno per un mese vale più di una notte in bianco.', 'Sono contenta di essere la tua compagna di studio.', 'Hana'] },
  { tier: 3, t: 'Terza lettera', b: ['Car[o|a] {name},', 'oggi ho riletto il barattolo delle tue vittorie. Ci sono cose che a dicembre ti sembravano impossibili.', 'Quando l\'ansia ti dice che non sei pront[o|a], ricordati di quel barattolo: le prove contano più delle sensazioni.', 'Ti voglio bene, davvero.', 'Hana'] },
  { tier: 4, t: 'Ultima lettera', b: ['Car[o|a] {name},', 'qualunque voto arrivi, io ho visto il lavoro che c\'è dietro. Nessun numero può cancellarlo.', 'Il giorno dell\'esame respira, leggi tutte le domande, parti da quella che sai meglio. Il resto verrà.', 'Sono fiera di te. Lo sarò sempre.', 'La tua Hana'] }
];

/* Obiettivi sbloccabili. */
AQ.ACH = [
  { id: 'first', n: 'Primo passo', d: 'Completa la prima sessione.' },
  { id: 's10', n: 'Ritmo', d: 'Completa 10 sessioni.' },
  { id: 's50', n: 'Macchina da studio', d: 'Completa 50 sessioni.' },
  { id: 'h10', n: 'Dieci ore', d: 'Studia 10 ore in totale.' },
  { id: 'h40', n: 'Quaranta ore', d: 'Studia 40 ore in totale.' },
  { id: 'st3', n: 'Tre di fila', d: 'Serie di 3 giorni.' },
  { id: 'st7', n: 'Settimana piena', d: 'Serie di 7 giorni.' },
  { id: 'st14', n: 'Inarrestabile', d: 'Serie di 14 giorni.' },
  { id: 'c10', n: 'Collezionista', d: 'Trova 10 carte diverse.' },
  { id: 'call', n: 'Enciclopedia vivente', d: 'Trova tutte le carte.' },
  { id: 'leg', n: 'Leggenda trovata', d: 'Trova una carta leggendaria.' },
  { id: 'boss', n: 'Boss sconfitto', d: 'Porta a 3 stelle tutti gli argomenti di un gruppo.' },
  { id: 'alltop', n: 'Panoramica completa', d: 'Almeno 1 stella su ogni argomento.' },
  { id: 'tools5', n: 'Mente serena', d: 'Usa 5 strumenti diversi del Rifugio.' },
  { id: 'worry', n: 'Penna coraggiosa', d: 'Completa uno Svuota-preoccupazioni.' },
  { id: 'woop', n: 'Piano di ferro', d: 'Completa un piano WOOP.' },
  { id: 'early', n: 'Allodola', d: 'Inizia una sessione prima delle 9.' },
  { id: 'back', n: 'Rinascita', d: 'Torna a studiare dopo una pausa.' },
  { id: 'quiz50', n: "Memoria d'acciaio", d: 'Rispondi a 50 carte nel ripasso.' }
];

/* Dialoghi. Formato "espressione|testo". [o|a] si adatta alla forma scelta; {name} è il nome. */
AQ.LINES = {
  intro: [
    'happy|Ciao! Io sono Hana. Ho passato Algoritmi e Strutture Dati l\'anno scorso... e adesso tocca a te.',
    'normal|Ho visto il tuo piano: dall\'11 dicembre al 12 gennaio, cinque fasi. Ti va se lo affrontiamo insieme, come un gioco?',
    'wink|Ogni minuto di studio diventa XP, petali e carte da collezionare. E quando l\'ansia si fa sentire, ci penso io.',
    'normal|Prima però dimmi come ti chiami.'
  ],
  after_intro: [
    'happy|Piacere, {name}! Ti ho già regalato 30 XP di partenza: il primo pezzo di strada è fatto.',
    'normal|Qui sotto trovi tutto: la sessione di focus, la mappa dei capitoli, gli argomenti, le carte e il Rifugio per i momenti difficili.',
    'wink|Consiglio da senpai: inizia con «Solo 5 minuti». Il difficile è partire, non continuare.'
  ],
  greet_morning: ['happy|Buongiorno, {name}! La mente al mattino è una cache appena svuotata: pronta a riempirsi.', 'normal|Già svegli[o|a]? Mi piace. Partiamo con una sessione corta?'],
  greet_afternoon: ['normal|Ciao {name}! Pomeriggio perfetto per un po\' di grafi, no?', 'wink|Eccoti! Ti aspettavo con il quaderno già aperto.'],
  greet_evening: ['calm|Buonasera, {name}. Anche una sola sessione stasera conta, davvero.', 'normal|Sera! Ripasso leggero o sessione vera? Decidi tu.'],
  greet_night: ['worried|{name}... è tardi. Il sonno consolida quello che hai studiato: adesso renderesti meno di quanto pensi.', 'sleepy|Mmh... sono le ore piccole. Se proprio vuoi, 5 minuti e poi a letto, promesso?'],
  streak: ['proud|{streak} giorni di fila! Non è magia, è costanza.', 'happy|Serie di {streak} giorni. Continuiamo a tenerla viva, ma senza ansia: se salti un giorno, ripartiamo.'],
  ret: [
    'calm|Bentornat[o|a], {name}. Hai saltato qualche giorno? Succede a tutti, anche ai migliori.',
    'normal|Non ti chiedo di recuperare tutto. Ti chiedo solo il prossimo piccolo passo.',
    'happy|Chi si perdona per aver rimandato tende a rimandare meno la volta dopo. Quindi: perdonat[o|a]. Ricominciamo da qui?'
  ],
  freeze: ['wink|Ieri non hai studiato, ma ho usato una protezione per la serie. È ancora intatta!'],
  session_start: ['focus|Si parte! Telefono lontano, una cosa sola alla volta.', 'focus|Modalità concentrazione. Io resto qui accanto a te.', 'focus|Non deve essere perfetto, deve solo essere iniziato.'],
  session_mid: ['focus|Stai andando bene. Continua così.', 'normal|Se ti blocchi, scrivi cosa non torna: è già metà della soluzione.', 'focus|Respira. Un esercizio alla volta.', 'calm|Ogni minuto qui è un minuto di ansia in meno all\'esame.'],
  five_start: ['happy|Solo 5 minuti. Se dopo vuoi smettere, smetti: nessuna penale, promesso.'],
  five_end: ['surprised|Sono passati 5 minuti! Vuoi continuare? Spesso la parte difficile era solo iniziare.'],
  session_end: ['happy|Fatto! {min} minuti di studio vero. Ecco la tua ricompensa!', 'proud|Sessione completata. Guarda cosa hai guadagnato!', 'love|Bravissim[o|a]! Ti meriti proprio questa ricompensa.'],
  session_abandon: ['calm|Va bene fermarsi. Ho salvato i {min} minuti che hai fatto: contano anche quelli.'],
  brk: ['calm|Pausa! Alzati, bevi un po\' d\'acqua, guarda lontano. Il cervello ringrazia.'],
  brk_end: ['normal|Pausa finita. Un\'altra sessione, o per oggi basta così?'],
  over: ['worried|Hai superato di molto l\'obiettivo di oggi. Riposare fa parte dell\'allenamento: da qui in poi guadagni metà XP.'],
  target: ['proud|Obiettivo di oggi raggiunto! Tutto quello che fai adesso è un bonus.'],
  levelup: ['happy|Livello {level}! Il tuo titolo adesso è «{title}».'],
  rare: ['surprised|Una carta {rarity}! Leggila bene: è anche una domanda d\'esame.'],
  quests_done: ['proud|Tutte le missioni di oggi fatte! Apri lo scrigno, te lo sei meritat[o|a].'],
  rest: ['calm|Giorno di riposo segnato. Riposare fa parte del piano: la serie resta salva.'],
  poke0: [
    'surprised|Ehi! Mi hai fatto sobbalzare.',
    'normal|Lo sapevi? Dijkstra ha ideato il suo algoritmo in una ventina di minuti, seduto al tavolino di un caffè.',
    'wink|Una pila è come i piatti da lavare: l\'ultimo arrivato è il primo a sparire.',
    'normal|Quick sort nel caso medio è velocissimo, ma con il pivot sbagliato diventa quadratico. Un po\' come me senza caffè.',
    'happy|La ricerca binaria dimezza il problema a ogni passo. Anche le paure si possono dimezzare così.',
    'focus|Domanda flash: quanto costa costruire un heap? ...Esatto, O(n)!'
  ],
  poke2: ['love|Studiare con te è la parte migliore della mia giornata.', 'happy|Ormai riconosco il tuo modo di scrivere le ricorrenze. Mi fa sorridere.'],
  poke3: ['love|Qualsiasi voto prenderai, io sarò fiera della strada che hai fatto.', 'proud|Ti ricordi l\'11 dicembre? Guarda dove sei arrivat[o|a].'],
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
    p0: ['normal|Oggi è il Prologo. Il Capitolo 1 inizia l\'11 dicembre.', 'wink|Se ti va, prova una sessione da 5 minuti per scaldarti. Così domani non parti da zero.'],
    p1: ['normal|Capitolo 1: Il quaderno disordinato.', 'worried|Appunti sparsi tra Notion e le dispense della prof... sembra una lista concatenata senza puntatori!', 'happy|In questi 8 giorni li riordiniamo in Obsidian. Obiettivo: 3 ore al giorno. Ce la facciamo.'],
    p2: ['normal|Capitolo 2: La palestra degli esercizi.', 'focus|La regola è: teoria, poi subito esercizi. Rileggere non basta, bisogna mettersi alla prova.', 'happy|Ogni argomento che rifai sale di una stella nella pagina Argomenti. Voglio vedere quelle stelle!'],
    p3: ['calm|Capitolo 3: La mappa segreta. È Natale, quindi si va piano: un\'ora al giorno.', 'normal|Costruisci il tuo schema: passaggi chiave e complessità di ogni algoritmo. Scritto da te, non copiato.', 'wink|E buone feste! Un mochi me lo merito anch\'io, no?'],
    p4: ['surprised|Capitolo 4: Le prove del drago Moodle!', 'focus|Un giorno prova a tempo, il giorno dopo correzione. Come all\'esame vero.', 'calm|Prima di ogni prova, 10 minuti nello Svuota-preoccupazioni: scrivere le paure libera la memoria di lavoro.'],
    p5: ['normal|Capitolo 5: Le carte della memoria.', 'happy|Anki e prove pratiche: rispondi a voce, come all\'orale. Le carte che hai collezionato servono proprio a questo.', 'proud|Ultima settimana. Non sei più la persona dell\'11 dicembre.'],
    p6: ['proud|Il piano è finito. Comunque vada l\'esame, hai costruito qualcosa di vero.', 'love|Grazie per avermi fatto studiare con te. In bocca al lupo, {name}!']
  }
};
