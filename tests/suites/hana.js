/* Suite: hana — Animazioni Tier 1, preferenze movimento, WebGL Tier 2, Occhi Tier 3 e Motore 2.0. */
module.exports = function runHana(T) {
  const { ROOT, fs, path, A, sandbox, getEl, indexHtml, assert, checkExpr, checkText, seedRichProfile } = T;
  seedRichProfile();

/* ---------- 13. Test Animazioni Tier 1 (rig Hana, headpat, atmosfere per tutti gli 8 scenari) ---------- */
assert(indexHtml.includes('id="amb"'), 'Contenitore atmosfera dinamica #amb presente in index.html');
A.Hana.draw();
assert(getEl('hana').innerHTML.includes('h-px') && getEl('hana').innerHTML.includes('h-react') && getEl('hana').innerHTML.includes('h-face-prev') && getEl('hana').innerHTML.includes('h-emotes') && getEl('hana').innerHTML.includes('h-gl'), 'Rig multistrato di Hana e canvas WebGL Tier 2 montati correttamente');
assert(typeof A.Hana.react === 'function' && typeof A.Hana.emote === 'function' && typeof A.Hana.pat === 'function' && typeof A.Hana.mouthStep === 'function' && typeof A.Hana.setPointer === 'function' && !!A.Hana.mesh, 'API Tier 1 + Tier 2 su A.Hana presenti');
A.Hana.setPointer(0.5, -0.3);
assert(A.Hana.mesh.tx === 0.5 && A.Hana.mesh.ty === -0.3, 'Puntatore WebGL LiveMesh aggiornato correttamente');
assert(typeof A.Hana.mesh.triggerBlink === 'function' && typeof A.Hana.mesh.impulse === 'function' && !!A.Hana.mesh.sGazeX && !!A.Hana.mesh.sAhoge && !!A.Hana.mesh.sRibbon, 'Motore Tier 3 (molle fisiche, eye-tracking, blink universale) attivo');
assert(!!A.Hana.mesh.sBustY && !!A.Hana.mesh.sBustX && !!A.Hana.mesh.sBustR && typeof A.Hana.mesh.pulseBust === 'function' && typeof A.Hana.bustTap === 'function', 'Fisica soft-body a molle del busto (sBustY/sBustX/sBustR + bustTap) attiva');
A.Hana.mesh.sBustY.v = 0; A.Hana.mesh.sBustX.v = 0;
{ const mm = sandbox.matchMedia; sandbox.matchMedia = () => ({ matches: false }); A.Hana.mesh.pulseBust(0.8, 1); sandbox.matchMedia = mm; }
assert(A.Hana.mesh.sBustY.v > 5 && A.Hana.mesh.sBustX.v > 1, 'pulseBust applica impulso elastico verticale e laterale al busto');
A.Hana.set('normal', true);
const prevMM = sandbox.matchMedia;
sandbox.matchMedia = () => ({ matches: false });
A.Hana.talk(true);
A.Hana.mouthStep('a');
assert(A.Hana.mesh.mouthT === 1.0, 'Labiale sillabico: vocale larga apre a 1.0');
A.Hana.mouthStep('e');
assert(A.Hana.mesh.mouthT === 1.0, 'Labiale sillabico: throttling naturale evita sfarfallio ravvicinato tra lettere');
A.Hana.mouthStep('.');
assert(A.Hana.mesh.mouthT === 0, 'Labiale sillabico: la punteggiatura chiude subito la bocca');
A.Hana.mouthStep('e', true);
assert(A.Hana.mesh.mouthT === 0.62, 'Labiale sillabico: vocale media apre a 0.62');
A.Hana.talk(false);
sandbox.matchMedia = prevMM;
A.Hana.set('focus', true);
A.Hana.mesh.triggerBlink(false);
assert(A.Hana.mesh.blinkPhase === 0, 'Blink universale si attiva anche su espressioni diverse da normal (es. focus)');
A.Hana.set('happy', true);
A.Hana.mesh.blinkPhase = -1;
A.Hana.mesh.triggerBlink(false);
assert(A.Hana.mesh.blinkPhase === -1, 'Blink disattivato automaticamente sulle espressioni a occhi chiusi (happy)');
A.Hana.set('normal', true);
A.Hana.setPointer(0, 0);
A.Rel.pokeT = [];
['m', 'f', 'n'].forEach(g => {
  A.S.gender = g; A.Rel.pokeT = [];
  const hp = A.Rel.poke('head');
  assert(Array.isArray(hp) && hp.length >= 1, `Headpat restituisce battuta valida (${g})`);
  hp.forEach(line => { checkExpr(line, `headpat:${g}`); checkText(A.T(line), `headpat:${g}`, g); });
  A.Rel.pokeT = [];
  const bp = A.Rel.poke('bust');
  assert(Array.isArray(bp) && bp.length >= 1, `Tocco busto restituisce battuta valida (${g})`);
  bp.forEach(line => { checkExpr(line, `bust:${g}`); checkText(A.T(line), `bust:${g}`, g); });
});
const expectedAmb = { aula: 'beam', biblio: 'beam', sakura: 'petal', inverno: 'flake', fuochi: 'fw', bar: 'steam', tempio: 'ember', camera: 'lamp' };
Object.entries(expectedAmb).forEach(([scId, cls]) => {
  A.drawScene(getEl('scene'), scId);
  assert(getEl('amb').dataset.scene === scId && getEl('amb').innerHTML.includes(cls), `Atmosfera dinamica "${cls}" attiva per scenario ${scId}`);
  assert(['morning', 'day', 'sunset', 'night'].includes(getEl('scene').dataset.tod), `Fascia oraria data-tod impostata su scenario ${scId}`);
});


/* ---------- 16. Animazioni: correzioni Tier 1 e Impostazioni › Aspetto › Animazioni ---------- */
{
  const mmSys = sandbox.matchMedia;
  const noReduce = () => { sandbox.matchMedia = () => ({ matches: false }); };
  const prevMotion = A.S.settings.motion;
  assert(A.fresh().settings.motion === 'full', 'Animazioni: profilo nuovo con animazioni complete');
  assert(A.sanitizeState(Object.assign(A.fresh(), { settings: { motion: 'turbo' } })).settings.motion === 'full', 'Animazioni: valore non valido → complete');
  assert(A.sanitizeState(Object.assign(A.fresh(), { settings: { motion: 'lite' } })).settings.motion === 'lite', 'Animazioni: «Leggere» conservata al caricamento');
  noReduce();
  A.S.settings.motion = 'lite';
  assert(A.motion() === 'lite', 'A.motion segue la scelta in Impostazioni');
  sandbox.matchMedia = mmSys;
  assert(A.motion() === 'off', 'A.motion: «riduci movimento» del sistema vince sempre');
  noReduce();
  const m = A.Hana.mesh;
  m.sBustY.v = 0; m.pat = 0; m.pulseBust(0.8, 1); m.pulsePat();
  assert(m.sBustY.v === 0 && m.pat === 0, 'Leggere: nessun impulso fisico su busto e testa');
  A.S.settings.motion = 'off';
  assert(A.motion() === 'off', 'Ferme: A.motion off anche senza impostazione di sistema');
  A.S.settings.motion = 'full';
  m.talkKick = 0; m.beat(1);
  assert(m.talkKick === 1, 'Cenni del parlato: impulso sulla punteggiatura (niente metronomo)');
  /* tre battute con la stessa emozione: un solo salto */
  A.Hana.set('normal', true);
  const reacts = [], oR = A.Hana.react;
  A.Hana.react = k => { reacts.push(k); };
  A.Dlg.say(['happy|Uno.', 'happy|Due.', 'happy|Tre.']);
  for (let i = 0; i < 6; i++) A.Dlg.next();
  A.Hana.react = oR;
  assert(reacts.join() === 'joy', `Tre battute «happy» di fila: un solo salto di gioia (${reacts.join()})`);
  /* Invio su Hana (click con detail 0 e coordinate 0,0): niente carezza automatica */
  const hanaClick = (getEl('hana')._on.click || [])[0];
  const zones = [], oPoke = A.Rel.poke, oPat = A.Hana.pat, oSess = A.S.session, oActive = A.Rel.active;
  let patted = 0;
  A.Rel.poke = z => { zones.push(z); return null; };
  A.Hana.pat = () => { patted++; };
  A.S.session = null; A.Rel.active = false;
  if (hanaClick) hanaClick({ detail: 0, clientX: 0, clientY: 0 });
  A.Rel.poke = oPoke; A.Hana.pat = oPat; A.S.session = oSess; A.Rel.active = oActive;
  assert(!!hanaClick && zones.join() === 'body' && patted === 0, `Tastiera su Hana: zona «corpo», nessuna carezza (${zones.join()})`);
  /* tempio: lanterne */
  A.drawScene(getEl('scene'), 'tempio');
  assert(getEl('amb').innerHTML.includes('class="lantern"') && (getEl('amb').innerHTML.match(/class="lantern"/g) || []).length === 4, 'Tempio: 4 lanterne con bagliore');
  /* Impostazioni › Aspetto: scelta Animazioni */
  A.ui.openSettings('aspetto');
  const setHtml = getEl('modalBox').innerHTML;
  assert(['full', 'lite', 'off'].every(v => setHtml.includes(`data-arg="motion:${v}"`)), 'Impostazioni › Aspetto: Animazioni Complete / Leggere / Ferme');
  sandbox.matchMedia = mmSys;
  A.S.settings.motion = prevMotion;
  const css = T.allCss();
  assert(css.includes(':root[data-motion=off]') && css.includes(':root[data-motion=lite]'), 'CSS: regole per Animazioni Ferme e Leggere');
  assert(!/\.hana\.talking \.h-react\{animation/.test(css), 'CSS: niente oscillazione fissa a metronomo mentre Hana parla');
}


/* ---------- 16b. WebGL di Hana (Tier 2): pesi dei capelli, vestiti, fotogrammi, contesto perso ---------- */
{
  const m = A.Hana.mesh, R = m.rig;
  /* fotogrammi: sempre un divisore intero del refresh, ~72 al massimo */
  assert(m.frameEvery(1000 / 144) === 2 && m.frameEvery(1000 / 120) === 2 && m.frameEvery(1000 / 60) === 1 && m.frameEvery(1000 / 240) === 3,
    'WebGL: 144 Hz → 1 fotogramma su 2, 120 Hz → 1 su 2, 60 Hz → tutti, 240 Hz → 1 su 3');
  /* colore dei capelli */
  assert(R.isHair(240, 150, 175, 255) === 1 && R.isHair(205, 95, 130, 255) === 1, 'Capelli: rosa chiaro e rosa in ombra riconosciuti');
  assert(R.isHair(250, 220, 205, 255) === 0 && R.isHair(30, 30, 35, 255) === 0 && R.isHair(240, 150, 175, 0) === 0 && R.isHair(120, 40, 70, 255) === 0,
    'Capelli: pelle, nero del tocco, trasparente e bordeaux del gilet esclusi');
  /* consenso: capelli solo dove sono rosa in almeno 3/4 dei vestiti */
  const cons = R.consensus([[1, 1, 0, 1], [1, 1, 0, 0], [1, 1, 1, 0], [1, 0, 0, 0]].map(a => Uint8Array.from(a)));
  assert(Array.from(cons).join() === '1,1,0,0', `Capelli: consenso tra i vestiti (${Array.from(cons).join()})`);
  /* pesi per vertice: blocco pieno = 1, vuoto = 0, rosa ma non nel consenso (tocco/sciarpa) = 0 */
  const ones = new Uint8Array(16).fill(1), none = new Uint8Array(16);
  const w1 = R.weights(ones, ones, 1, 1, 2), w0 = R.weights(ones, none, 1, 1, 2);
  assert(w1.length === 4 && w1.every(x => x === 1) && w0.every(x => x === 0), 'Capelli: pesi 1 dove sono capelli, 0 dove il vestito copre i capelli');
  const fb = R.fallback(64, 96), at = (u, v) => fb[Math.round(v * 96) * 65 + Math.round(u * 64)];
  assert(fb.length === 65 * 97 && at(0.74, 0.45) > 0.5 && at(0.5, 0.5) === 0, 'Capelli: ripiego con le vecchie zone se le immagini non si leggono');
  /* regole per vestito: tutti gli 8, felpa senza gonna, appuntamento e serata senza fiocco */
  const OR = m.outfitRig, ids = ['divisa', 'felpa', 'cardigan', 'winter', 'date', 'kimono', 'toga', 'night'];
  assert(ids.every(o => OR[o] && OR[o].skirt >= 0 && OR[o].skirt <= 1 && OR[o].rib >= 0 && OR[o].rib <= 1), 'Vestiti: gonna e fiocco definiti per tutti gli 8');
  assert(OR.felpa.skirt === 0 && OR.date.rib === 0 && OR.night.rib === 0 && OR.toga.skirt < 0.5, 'Vestiti: leggings, pelle al collo e toga restano composti');
  /* contesto WebGL perso: torna l'immagine statica e il ciclo non riparte finché la grafica non è ripristinata */
  const saved = { gl: m.gl, tick: m.tick, raf: m.raf, host: m.host };
  const raf = sandbox.requestAnimationFrame; let asked = 0;
  sandbox.requestAnimationFrame = () => { asked++; return 7; };
  const mmL = sandbox.matchMedia; sandbox.matchMedia = () => ({ matches: false });
  const hostCls = new Set(['gl-on']);
  m.host = { classList: { add: c => hostCls.add(c), remove: c => hostCls.delete(c) } };
  m.gl = {}; m.tick = () => {}; m.raf = 0; m.active = true; m.tex.set('x', { t: 1, s: 1 });
  m.onLost();
  m.resume();
  assert(m.lost && !m.active && !hostCls.has('gl-on') && m.tex.size === 0 && asked === 0 && m.raf === 0,
    'Contesto WebGL perso: Hana statica visibile, texture scartate, nessun disegno finché non torna');
  m.lost = false; m.gl = saved.gl; m.tick = saved.tick; m.raf = saved.raf; m.host = saved.host;
  sandbox.requestAnimationFrame = raf; sandbox.matchMedia = mmL;
  const hanaSrc = fs.readFileSync(path.join(ROOT, 'js/hana.js'), 'utf8');
  assert(hanaSrc.includes("'webglcontextrestored'") && hanaSrc.includes('UNPACK_PREMULTIPLY_ALPHA_WEBGL') && hanaSrc.includes('antialias: false'),
    'WebGL: ripristino del contesto, texture premoltiplicate, niente multisample inutile');
}

/* ---------- 17. Occhi a livelli (Tier 3): atlanti per espressione, sguardo e battito ---------- */
{
  const m = A.Hana.mesh, EA = m.eyeAtlas;
  assert(EA.tw === 224 && EA.th === 80 && EA.tiles === 4 && EA.h === 80 * 4 + EA.pad * 3, 'Occhi: atlante di 4 strisce grandi come EYES_BOX');
  const exprs = ['normal', 'calm', 'happy', 'proud', 'love', 'shy', 'heated', 'sleepy', 'pout', 'worried', 'teary', 'surprised', 'focus', 'wink'];
  const closedArt = ['calm', 'happy'];
  assert(closedArt.every(e => m.eyeAtlasOf(e) === null), 'Occhi: niente atlante dove il disegno ha già gli occhi chiusi');
  const bad = [];
  exprs.filter(e => !closedArt.includes(e)).forEach(e => {
    const src = m.eyeAtlasOf(e);
    const file = src && path.join(ROOT, src);
    if (!file || !fs.existsSync(file)) { bad.push(e + ': manca'); return; }
    const b = fs.readFileSync(file);
    /* WebP senza perdita (VP8L): la striscia dei dati ha tre canali indipendenti, la compressione li rovinerebbe */
    const bits = b.readUInt32LE(21), w = (bits & 0x3fff) + 1, h = ((bits >>> 14) & 0x3fff) + 1;
    if (b.toString('ascii', 12, 16) !== 'VP8L' || b[20] !== 0x2f) bad.push(e + ': non è WebP senza perdita');
    else if (w !== EA.tw || h !== EA.h) bad.push(`${e}: ${w}x${h}`);
  });
  assert(bad.length === 0, 'Occhi: atlante senza perdita e della misura giusta per ogni espressione con occhi aperti' + (bad.length ? ' (' + bad.join(', ') + ')' : ''));
  const hanaSrc = fs.readFileSync(path.join(ROOT, 'js/hana.js'), 'utf8');
  assert(hanaSrc.includes('applyEyes') && !hanaSrc.includes('lidSkin') && !hanaSrc.includes('applyEye('),
    'Occhi: niente più palpebra finta a colore fisso né sguardo ricampionato a euristica');
  /* finché l'atlante non è arrivato gli occhi restano quelli del disegno */
  assert(/uniform1f\(u\.eyeOn, eyeT \? 1 : 0\)/.test(hanaSrc), 'Occhi: sguardo e battito solo con l\'atlante caricato');
}

/* ---------- 17b. Motore 2.0: ossa, gesti e regia (docs/DESIGN-MOTORE.md) ---------- */
{
  const m = A.Hana.mesh, B = m.body, BO = m.bones, G = m.gestures, D = m.director;
  const ids = ['divisa', 'felpa', 'cardigan', 'winter', 'date', 'kimono', 'toga', 'night'];
  /* scheletro: ogni osso viene dopo il padre (le matrici si compongono in ordine) e il perno sta nel disegno */
  assert(BO.length === 24 && BO[0][1] === -1 && BO.every((b, i) => i === 0 || (b[1] >= 0 && b[1] < i)) && BO.every(b => b[2] >= 0 && b[2] <= 1024 && b[3] >= 0 && b[3] <= 1536),
    'Ossa: 24, padre sempre prima del figlio, perni dentro il disegno');
  assert(ids.every(o => { const a = m.outfitArm[o]; return a && a.elbow > 20 && a.wrist > 20 && a.open > 0 && a.open <= 1 && a.up >= 0 && a.up <= 1; }) && m.outfitArm.toga.up === 0,
    'Ossa: misure della manica e limiti per tutti gli 8 vestiti (con la toga petto e testa non salgono)');
  /* pesi: somma 1, ossa esistenti, testa sulla testa, mani sulle mani, fondo fermo */
  const cols = 96, rows = 144, hair = m.rig.fallback(cols, rows), badW = [];
  const at = (k, x, y) => { const i = Math.round(y / 1536 * rows) * (cols + 1) + Math.round(x / 1024 * cols); const r = {}; for (let j = 0; j < 4; j++) { const n = BO[k.idx[i * 4 + j]][0]; r[n] = (r[n] || 0) + k.wei[i * 4 + j]; } return r; };
  ids.forEach(o => {
    const k = m.skin.weights(o, hair, cols, rows), nv = (cols + 1) * (rows + 1);
    if (k.idx.length !== nv * 4 || k.wei.length !== nv * 4) { badW.push(o + ': misura'); return; }
    for (let i = 0; i < nv; i++) {
      let sum = 0;
      for (let j = 0; j < 4; j++) { sum += k.wei[i * 4 + j]; if (k.idx[i * 4 + j] >= BO.length || !(k.wei[i * 4 + j] >= 0)) { badW.push(`${o}: osso o peso non valido`); return; } }
      if (Math.abs(sum - 1) > 1e-4) { badW.push(`${o}: somma ${sum}`); return; }
    }
    if (!(at(k, 512, 300).testa > 0.9)) badW.push(o + ': il viso non segue la testa');
    if (!(at(k, 225, 1260).manoSX > 0.6 && at(k, 745, 1260).manoDX > 0.6)) badW.push(o + ': le mani non seguono il polso');
    if (!(at(k, 490, 1536).radice > 0.8)) badW.push(o + ': il fondo non è fermo');
    if ((at(k, 266, 1290).manoSX || 0) > 0.3 || (at(k, 704, 1290).manoDX || 0) > 0.3) badW.push(o + ': la mano trascina la gonna');
  });
  assert(badW.length === 0, 'Ossa: pesi validi per tutti i vestiti' + (badW.length ? ' (' + badW.join(', ') + ')' : ''));

  /* a riposo, senza respiro né sguardo, ogni matrice è quasi l'identità */
  const still = { t: 0, breath: 0, amp: 0, lite: false, hx: 0, hy: 0, tilt: 0, pat: 0, talk: 0, outfit: 'divisa' };
  const reset = () => { B.stop(); Object.values(B.s).concat(Object.values(B.hair)).forEach(s => { s.p = 0; s.v = 0; }); };
  reset(); B.step(1 / 60, still);
  assert(BO.every((b, i) => { const M = B.m[i]; return Math.abs(M[0] - 1) < 1e-3 && Math.abs(M[1]) < 1e-3 && Math.abs(M[4]) < 1 && Math.abs(M[5]) < 1; }), 'Ossa: a riposo il corpo resta dov\'è il disegno');

  /* gesti: partono e finiscono a riposo, tempi crescenti, canali esistenti, nessuna posa fuori misura */
  const badG = [], CH = ['occX'].concat(Object.keys(B.s));
  for (const g in G) {
    const K = G[g].k;
    if (Object.keys(K[0][1]).length || Object.keys(K[K.length - 1][1]).length) badG.push(g + ': non parte o non finisce a riposo');
    if (K.some((x, i) => i && x[0] <= K[i - 1][0]) || K[K.length - 1][0] > 7) badG.push(g + ': tempi');
    K.forEach(([, P]) => { for (const c in P) if (!CH.includes(c) || Math.abs(P[c]) > (/R$|^(br|av|ma)/.test(c) ? 10 : 26)) badG.push(`${g}: ${c}=${P[c]}`); });
  }
  assert(Object.keys(G).length === 15 && badG.length === 0, 'Gesti: 11 gesti e 4 reazioni, pose valide' + (badG.length ? ' (' + badG.join(', ') + ')' : ''));
  /* ogni gesto, su ogni vestito: le molle restano limitate e alla fine il corpo torna fermo */
  const badS = [];
  ids.forEach(o => { for (const g in G) {
    reset(); B.start(g, 2, () => 0.99);
    let peak = 0;
    for (let i = 0; i < 60 * 11; i++) { B.advance(1 / 60); B.step(1 / 60, { ...still, t: i / 60, outfit: o }); for (const c in B.s) peak = Math.max(peak, Math.abs(B.s[c].p)); }
    const left = Math.max(...Object.keys(B.s).map(c => Math.abs(B.s[c].p)));
    if (B.g || left > 0.05 || !(peak < 40)) badS.push(`${o}/${g}: picco ${peak.toFixed(1)}, resto ${left.toFixed(2)}`);
  } });
  assert(badS.length === 0, 'Gesti: su ogni vestito il corpo torna a riposo senza scatti' + (badS.length ? ' (' + badS.slice(0, 4).join(', ') + ')' : ''));
  /* la toga non spinge mai il tocco oltre il bordo: petto e testa non salgono */
  reset(); B.start('stira', 2, () => 0.99);
  let rise = 0;
  for (let i = 0; i < 180; i++) { B.advance(1 / 60); B.step(1 / 60, { ...still, outfit: 'toga' }); rise = Math.max(rise, B.s.petY.p, B.s.tesY.p, B.s.petS.p); }
  assert(rise < 1, `Toga: stiracchiandosi il tocco resta dentro l'immagine (salita ${rise.toFixed(2)} px)`);

  /* precedenze: tocco, evento, dialogo, regia */
  reset();
  assert(B.start('peso', 0) && B.start('annuisce', 1) && !B.start('intorno', 0) && B.g === 'annuisce' && B.start('carezza', 3) && !B.start('risatina', 2) && B.g === 'carezza',
    'Gesti: precedenza tocco > evento > dialogo > regia');
  reset();

  /* tutte le reazioni usate dal gioco portano a gesti esistenti */
  const src = ['js/hana.js', 'js/ui/session.js', 'js/ui.js', 'js/rel.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
  const asked = [], oG = m.gesture;
  m.gesture = (id, pri) => { asked.push([id, pri]); return true; };
  const mmS = sandbox.matchMedia, motS = A.S.settings.motion;
  sandbox.matchMedia = () => ({ matches: false }); A.S.settings.motion = 'full';
  A.Hana.patUntil = 0;
  for (const e of ['happy', 'proud', 'wink']) { A.Hana.set(e, true); for (const k of ['joy', 'recoil', 'huff', 'flutter', 'shiver', 'droop', 'nod', 'pat', 'right', 'wrong']) for (let i = 0; i < 6; i++) A.Hana.react(k); }
  assert(asked.length === 180 && asked.every(([id, p]) => G[id] && p === 2), 'Reazioni: ogni nome porta a un gesto che esiste');
  asked.length = 0; A.Hana.react('joy', 'dondolo', 1);
  assert(asked.join() === 'dondolo,1', 'Reazioni: gesto e precedenza si possono scegliere');
  assert(/A\.Hana\.react\(\+g === 2 \? 'right' : \+g === 0 \? 'wrong' : 'nod'\)/.test(src), 'Ripasso: «Sapevo» e «Non sapevo» hanno una reazione del corpo');
  m.gesture = oG;
  assert(m.gesture('peso', 0) === false && !B.g, 'Senza WebGL: nessun gesto con le ossa, resta l\'animazione CSS');

  /* regia */
  const sv = { active: A.Rel.active, typing: A.Dlg.typing, session: A.S.session, now: A.now, face: m.face };
  const hour = h => { A.now = () => { const d = new Date(sv.now()); d.setHours(h); return d; }; };
  A.Rel.active = null; A.Dlg.typing = false; A.S.session = null; m.face = 'normal'; hour(15);
  const dirReset = () => Object.assign(D, { moment: '', bag: [], last: '', next: 8, checkAt: 0 });
  const run = (sec, t0 = 0) => { const out = []; for (let t = t0; t < t0 + sec; t += 0.25) { const g = D.step(t); if (g) out.push([t, g]); } return out; };
  dirReset();
  const calm = run(1800);
  assert(calm.length > 60 && calm.every((x, i) => !i || (x[1] !== calm[i - 1][1] && x[0] - calm[i - 1][0] >= 10)) && new Set(calm.map(x => x[1])).size === 3,
    `Regia: nei momenti calmi un gesto ogni 10-20 s, mai due uguali di fila (${calm.length} in mezz'ora)`);
  dirReset(); A.S.session = { mode: 'focus', pausedAt: null };
  const study = run(1800);
  assert(study.length >= 28 && study.length <= 62 && study.every((x, i) => !i || x[0] - study[i - 1][0] >= 30) && !study.some(x => x[1] === 'intorno' || x[1] === 'stira'),
    `Regia: mentre si studia un gesto ogni 30-60 s (${study.length} in mezz'ora)`);
  A.S.session = null;
  const after = run(30, 1800);
  assert(after.length > 0 && after[0][1] === 'stira', 'Regia: finita la sessione Hana si sgranchisce');
  dirReset(); hour(2);
  assert(run(600).some(x => x[1] === 'sonno'), 'Regia: di notte arriva il colpo di sonno');
  dirReset(); m.face = 'worried';
  assert(!run(600).some(x => x[1] === 'sonno' || x[1] === 'stira'), 'Regia: con un viso preoccupato niente sonno né stiracchiate');
  m.face = 'normal';
  dirReset(); hour(15); A.Dlg.typing = true;
  assert(run(120).length === 0, 'Regia: tace mentre Hana parla');
  A.Dlg.typing = false;
  const next = run(60, 120);
  assert(next.length > 0 && next[0][0] >= 125.5, 'Regia: dopo una battuta aspetta almeno 6 secondi');
  dirReset(); A.Rel.active = { id: 'x' };
  assert(run(120).length === 0, 'Regia: tace nelle scene della storia');
  A.Rel.active = null;
  for (const v of ['lite', 'off']) { dirReset(); A.S.settings.motion = v; assert(run(120).length === 0, `Regia: nessun gesto con Animazioni «${v}»`); }
  A.S.settings.motion = 'full';
  B.start('broncio', 1); A.Hana.applyMotion();
  assert(B.g === 'broncio', 'Animazioni complete: il gesto in corso continua');
  A.S.settings.motion = 'lite'; A.Hana.applyMotion();
  assert(!B.g, 'Passando a «Leggere» il gesto in corso si ferma');
  A.Rel.active = sv.active; A.Dlg.typing = sv.typing; A.S.session = sv.session; A.now = sv.now; m.face = sv.face;
  sandbox.matchMedia = mmS; A.S.settings.motion = motS; dirReset(); reset();
  A.Hana.set('normal', true);
  /* lo shader passa il controllo alle ossa solo quando ci sono */
  assert(src.includes('uniform vec4 uBone[${BN * 2}]') && (src.match(/Mask \* rigid;/g) || []).length === 3, 'Shader: bacino e testa non ruotano due volte');
}

};
