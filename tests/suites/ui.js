/* Suite: ui — viste, Bento Hub, Barra unica, Impostazioni/Backup, Livelli/Tessera/Sakura V4 ed Emblema. */
module.exports = function runUi(T) {
  const { A, sandbox, TestDate, getEl, docListeners, indexHtml, assert, seedRichProfile } = T;
  seedRichProfile();

/* ---------- 9. Rendering viste UI (incluso Bento Hub Hana), riscatto traguardi e helpers ---------- */
['#oggi', '#mappa', '#argomenti', '#carte', '#hana', '#posta', '#stile', '#guardaroba', '#traguardi', '#tessera', '#rifugio', '#opzioni'].forEach(h => {
  sandbox.location.hash = h;
  A.ui.render();
  assert(getEl('view').innerHTML.length > 100, `Vista ${h} renderizzata`);
});
sandbox.location.hash = '#oggi';
A.ui.render();
const oggiHtml = getEl('view').innerHTML;
assert(!oggiHtml.includes('Hana consiglia'), 'Oggi non mostra più il box "Hana consiglia"');
assert(oggiHtml.includes('data-auto=""') && oggiHtml.includes('<option value="">Argomento libero</option>') && !/id="topicSel"[\s\S]*?<option value="[^"]+" selected>/.test(oggiHtml), 'Oggi seleziona "Argomento libero" di default');
sandbox.location.hash = '#relazione';
A.ui.render();
const relHtml = getEl('view').innerHTML;
assert(relHtml.includes('hana-hub') && !relHtml.includes('<h2>Hana</h2>'), 'Bento Hub presente e titolo superfluo "Hana" rimosso');
assert(relHtml.includes('shop-card') && relHtml.includes('rel-timeline') && relHtml.includes('Diario dei ricordi'), 'Relazione include timeline orizzontale, Negozio e Diario');
sandbox.location.hash = '#stile';
A.ui.render();
const stileHtml = getEl('view').innerHTML;
assert(stileHtml.includes('Vestiti di Hana') && stileHtml.includes('Scenari') && !stileHtml.includes('shop-card'), 'Stile contiene solo Vestiti e Scenari (Negozio spostato in Relazione)');
sandbox.location.hash = '#posta';
A.ui.render();
const postaHtml = getEl('view').innerHTML;
assert(postaHtml.includes('Posta di Hana') && postaHtml.includes('Prossime da sbloccare'), 'Sotto-vista Posta mostra Posta di Hana e indizi');
assert(!getEl('mailBadge').hidden, 'Badge notifiche visibile su Hana');

/* Test riscatto traguardi (singolo, doppio blocco, riscatta tutti e stelline) */
const preUnclaimed = A.achUnclaimedCount();
assert(preUnclaimed >= 2, `Attesi almeno 2 traguardi pronti da riscattare (mail5, mail10), trovati ${preUnclaimed}`);
sandbox.location.hash = '#traguardi';
A.ui.render();
const tragHtml = getEl('view').innerHTML;
assert(tragHtml.includes('stelline conquistate') && tragHtml.includes('Riscatta premio') && tragHtml.includes('Traguardo segreto'), 'Sotto-vista Traguardi mostra stelline, riscatto e segreti');
const xpBeforeClaim = A.S.xp, bondBeforeClaim = A.S.bond;
const claimedMail5 = A.claimAch('mail5');
assert(!!claimedMail5 && A.S.xp === xpBeforeClaim + claimedMail5.xp && A.S.bond === bondBeforeClaim + claimedMail5.bond, 'claimAch assegna XP e affinità corretti');
assert(A.claimAch('mail5') === null, 'Doppio riscatto dello stesso traguardo bloccato');
const restClaimed = A.claimAllAch();
assert(restClaimed.length === preUnclaimed - 1 && A.achUnclaimedCount() === 0, 'claimAllAch riscatta tutti i traguardi rimanenti');
const stInfo = A.achStars();
assert(stInfo.got > 0 && stInfo.max > stInfo.got, `Stelline conquistate valide (${stInfo.got}/${stInfo.max})`);

A.finishSession(150, { mode: 'exam', topic: 'Grafi' });
assert(A.S.stats.moodle >= 1 && A.Letters.isUnlocked('s_moodle') && !!A.S.ach.moodle1, 'Simulazione Moodle sblocca s_moodle e traguardo moodle1');
assert(A.Rel.greetLine(9).length > 5 && A.Rel.poke().length >= 1, 'Rel.greetLine e Rel.poke operativi');


/* ---------- 11. Test Barra unica (docs/DESIGN-BARRA.md) ---------- */
assert(/<header class="hud"[^>]*>[\s\S]*?<nav class="tabs" id="tabs"[\s\S]*?<\/header>/.test(indexHtml), 'Tabs spostate dentro header.hud (Barra unica)');
assert(indexHtml.includes('id="dayline"') && indexHtml.includes('id="navPill"') && indexHtml.includes('id="themeBtn"') && indexHtml.includes('id="hudAva"'), 'Elementi Barra unica presenti in index.html');
assert(!('dayline' in A.fresh()) && !('compact' in A.fresh()), 'Nessun campo nuovo aggiunto in AQ.fresh()');

/* Avatar sincronizzato con espressione e vestito di Hana */
A.S.outfit = 'cardigan';
A.Hana.draw();
A.Hana.set('proud', true);
assert(getEl('hudAvaB').getAttribute('src') === 'assets/hana/body-cardigan.webp', 'Avatar barra sincronizzato con il vestito');
assert(getEl('hudAvaF').getAttribute('src') === 'assets/hana/face-proud.webp', 'Avatar barra sincronizzato con l\'espressione');

/* Linea del giorno e stati fiamma (off / on / ice) */
const kBar = A.today(), tgBar = A.target(kBar).min;
A.S.days[kBar] = { min: 0, sessions: 0, q: {}, qs: null, chest: false, rest: false, mood: null };
A.S.streak = { count: 3, best: 3, last: A.addDays(kBar, -1), freezes: 1 };
A.ui.hud({ instant: true });
assert(getEl('cSt').classList.contains('st-off') && !getEl('dayline').classList.contains('full'), 'Fiamma spenta (st-off) prima dello studio di oggi');
A.S.streak.last = A.addDays(kBar, -2);
A.ui.hud({ instant: true });
assert(getEl('cSt').classList.contains('st-ice'), 'Fiamma ghiaccio (st-ice) quando una protezione copre un giorno saltato');
A.S.days[kBar].min = tgBar;
A.S.streak.last = kBar;
A.ui.hud({ instant: true });
assert(getEl('cSt').classList.contains('st-on') && getEl('dayline').classList.contains('full'), 'Fiamma accesa (st-on) e linea del giorno piena a obiettivo raggiunto');

/* Ultimi 7 giorni prima dell'esame -> pillola urgente */
A.S.settings.exam = A.addDays(kBar, 5);
A.ui.hud({ instant: true });
assert(getEl('cdBox').classList.contains('urgent') && getEl('cdN').textContent === '5', 'Pillola esame urgente negli ultimi 7 giorni');
A.S.settings.exam = A.addDays(kBar, 20);
A.ui.hud({ instant: true });
assert(!getEl('cdBox').classList.contains('urgent') && getEl('cdN').textContent === '20', 'Pillola esame non urgente oltre 7 giorni');

/* ---------- 12. Test Impostazioni a finestra pop-up e sistema salvataggio/backup ---------- */
assert(indexHtml.includes('data-act="settings"') && indexHtml.includes('id="gearBtn"'), 'Pulsante impostazioni apre finestra popup');
A.ui.openSettings('dati');
assert(!getEl('modal').hidden && getEl('modalBox').className.includes('settings-modal'), 'openSettings apre modal impostazioni con menu laterale');
assert(getEl('modalBox').innerHTML.includes('Salva su file (.json)') && getEl('modalBox').innerHTML.includes('id="dropzone"'), 'Sezione Salvataggio include esportazione file e dropzone');

/* Esportazione v2, parsing v2 + legacy v1, snapshot pre-import e rollback */
A.S.name = 'Elena'; A.S.xp = 420; A.S.stats.min = 195;
A.save(true);
const exp = A.exportBackup();
assert(exp.filename.startsWith('asd-quest-elena-') && exp.filename.endsWith('.json'), `Nome file export valido (${exp.filename})`);
const pV2 = A.parseBackup(exp.json);
assert(pV2.ok && pV2.format === 2 && pV2.summary.name === 'Elena' && pV2.summary.min === 195, 'parseBackup valida formato v2 con metadati');
const pV1 = A.parseBackup(JSON.stringify({ v: 1, name: 'Marco', xp: 250, petals: 40, bond: 90, days: {}, settings: { focus: 45, theme: 'dark' } }));
assert(pV1.ok && pV1.format === 1 && pV1.summary.name === 'Marco' && pV1.state.settings.focus === 45, 'parseBackup retrocompatibile con formato v1');
assert(!A.parseBackup('{"foo":123}').ok && !A.parseBackup('non-json').ok, 'parseBackup rifiuta file non validi');

/* Apply backup crea snapshot pre-import e restoreSnapshot ripristina Elena */
assert(A.applyBackup(pV1.state, 'pre-import') && A.S.name === 'Marco', 'applyBackup applica nuovo salvataggio');
const snap = A.getSnapshot();
assert(!!snap && snap.reason === 'pre-import' && snap.summary.name === 'Elena', 'Snapshot pre-import salvato correttamente');
assert(A.restoreSnapshot() && A.S.name === 'Elena', 'restoreSnapshot ripristina profilo precedente in 1 clic');

/* Recupero automatico da copia locale (.bak) se chiave primaria corrotta */
A.save(true);
sandbox.localStorage.setItem(A.KEY, '{corrotto');
const recovered = A.load();
assert(A.saveStatus.recovered === true && recovered.name === 'Elena', 'A.load recupera automaticamente da asdquest.v1.bak se il salvataggio primario è corrotto');


/* ---------- 14. Livelli e titoli dagli argomenti (docs/DESIGN-LIVELLI.md) ---------- */
{
  const xpFor = l => { let x = 0; for (let n = 1; n < l; n++) x += A.need(n); return x; };
  const T = lv => A.TITLES.find(t => t.lv === lv);
  assert(A.TITLES.length === 11 && A.TITLES.every(t => t.req === 'all' || t.req.every(id => A.TOPICS.some(x => x.id === id))), 'Titoli: 11, requisiti su argomenti esistenti');
  assert(!A.TITLES.some(t => /Greedy|DP/.test(t.n)), 'Titoli senza argomenti fuori programma (Greedy, DP)');
  assert(A.tier(1).id === 'bud' && A.TIERS.length === 11, 'Bocciolo iniziale e dieci ranghi Sakura');
  ['jade','amber','ruby','moon','ice','sky','arc','gold','diamond','iri'].forEach((id, idx) => {
    const lv = 2 * idx + 2;
    assert(A.tier(lv).id === id && A.tier(lv+1).id === id && A.tier(lv-1).id !== id, 'Evoluzione Sakura al livello ' + lv);
  });
  assert(A.tier(45).id==='iri', 'Sakura Divino resta attivo sopra il livello 20');

  A.S = A.fresh();
  assert(A.S.titles.join() === '1' && A.S.lvPaid === 1 && A.title() === 'Matricola', 'Profilo nuovo: solo «Matricola»');
  /* il solo livello non basta */
  A.events.length = 0;
  const p0 = A.S.petals;
  A.reward({ xp: xpFor(7) - A.S.xp + 5 });
  assert(A.levelInfo().lv === 7 && !A.S.titles.includes(2) && !A.S.titles.includes(7), 'Titolo non dato con il solo livello');
  const lvEv = A.events.find(e => e.type === 'level');
  const lvPet = [2, 3, 4, 5, 6, 7].reduce((a, n) => a + A.levelPetals(n), 0);
  assert(lvEv && lvEv.level === 7 && lvEv.p === lvPet && A.S.petals - p0 === lvPet, `Salto di più livelli: petali di ogni livello (${lvPet})`);
  assert(lvEv.tierUp && lvEv.tierUp.id === 'ruby' && lvEv.need && lvEv.need.lv === 7, 'Salto fino al 7: Fioritura e titolo mancante');
  A.ui.flush();
  /* la stella sblocca il titolo */
  A.events.length = 0;
  A.setStar('a08', 2);
  const tEv = A.events.find(e => e.type === 'title' && e.t.lv === 7);
  assert(A.S.titles.includes(7) && tEv && tEv.p === 20 && A.title() === 'Domatore di AVL', 'Titolo dato quando arriva la stella');
  A.ui.flush();
  /* togliere la stella non toglie il titolo */
  A.setStar('a08', 2);
  assert(A.S.topics.a08 === 1 && A.S.titles.includes(7), 'Titolo conservato dopo aver tolto la stella');
  /* i petali di un livello si danno una volta sola */
  const pPaid = A.S.lvPaid;
  assert(pPaid === 7, 'lvPaid aggiornato al livello raggiunto');
  /* Asso dell'Esame solo con tutti i 19 a tre stelle */
  A.S.xp = xpFor(20);
  A.TOPICS.forEach(t => { A.S.topics[t.id] = 3; });
  A.S.topics.a19 = 2;
  A.checkTitles(true);
  assert(!A.S.titles.includes(20) && A.S.titles.includes(17), '«Asso dell\'Esame» non dato con un argomento sotto le tre stelle');
  A.S.custom = [{ id: 'c1', g: 'fond', n: 'Extra' }];
  A.setStar('a19', 3);
  assert(A.S.titles.includes(20) && A.title() === "Asso dell'Esame", '«Asso dell\'Esame» con tutti i 19 a tre stelle (argomenti aggiunti a mano esclusi)');
  A.ui.flush();
  /* vista tessera */
  sandbox.location.hash = '#tessera';
  A.ui.render();
  const tessHtml = getEl('view').innerHTML;
  assert(tessHtml.includes('Tessera dello studente') && tessHtml.includes('tgrid') && tessHtml.includes('Asso dell'), 'Vista Tessera con stemma e collezione dei titoli');
  assert(tessHtml.includes('data-tier="iri" aria-current="step"') && tessHtml.includes(`aria-valuemax="480" aria-valuenow="${A.levelInfo().cur}"`), 'Tessera: fascia corrente e XP al prossimo livello');
  A.S = A.fresh();
  A.S.xp = xpFor(7);
  A.S.topics.a05 = 1;
  A.ui.render();
  assert(getEl('view').innerHTML.includes('data-act="lvtopic" data-arg="a07"'), 'Tessera: il titolo apre solo gli argomenti con stelle mancanti');
  assert(indexHtml.includes('id="lvBox" href="#tessera"'), 'Il livello nella barra apre la tessera');
  /* salvataggio vecchio: titoli in silenzio e nessun petalo arretrato */
  const old = A.fresh(); delete old.titles; delete old.lvPaid;
  old.xp = xpFor(9) + 10; old.petals = 33; old.topics = { a02: 1, a03: 1, a04: 1, a08: 2 };
  const mig = A.sanitizeState(old);
  assert(mig.lvPaid === 9 && mig.petals === 33, 'Salvataggio vecchio: lvPaid = livello attuale, nessun petalo arretrato');
  assert(mig.titles.join() === '1,2,3,7' && A.title(mig) === 'Domatore di AVL', 'Salvataggio vecchio: titoli già meritati assegnati in silenzio');
  const bad = A.sanitizeState(Object.assign(A.fresh(), { titles: [4, 'x', 7, 7], lvPaid: 999 }));
  assert(bad.titles.join() === '1,7' && bad.lvPaid === 1, 'Titoli e lvPaid ripuliti da valori non validi');
}

/* ---------- 15. Emblema e pezzi dei boss ---------- */
{
  A.S = A.fresh();
  A.events.length = 0;
  assert(A.emblemParts().length === 0, 'Emblema: profilo nuovo con tutte le sedi vuote');
  const graphTopics = A.TOPICS.filter(t => t.g === 'graph');
  const lastTopic = graphTopics[graphTopics.length - 1].id;
  graphTopics.slice(0, -1).forEach(t => { A.S.topics[t.id] = 3; });
  A.setStar(lastTopic, 2);
  assert(!A.events.some(e => e.type === 'emblem') && A.emblemParts().length === 0, 'Emblema: il pezzo aspetta la vittoria sul boss');
  const boss = A.setStar(lastTopic, 3);
  const piece = A.events.find(e => e.type === 'emblem');
  assert(boss.group.id === 'graph' && piece.group === 'graph' && piece.parts.join() === 'graph', 'Emblema: il boss dei grafi sblocca il pezzo dei grafi');
  A.events.length = 0;
  A.setStar(lastTopic, 3);
  A.setStar(lastTopic, 3);
  assert(A.emblemParts().join() === 'graph' && !A.events.some(e => e.type === 'emblem'), 'Emblema: togliere e ripristinare una stella non ripete la ricompensa');
  sandbox.location.hash = '#tessera';
  A.ui.render();
  const clickSk = (act,arg) => docListeners.click.forEach(fn=>fn({target:{closest:()=>({dataset:{act,arg}})},preventDefault(){}}));
  clickSk('sktab','bosses');
  assert(getEl('view').innerHTML.includes('Grafi · boss sconfitto') && getEl('lvMark').innerHTML.includes('data-parts="graph"'), 'Sakura: petalo dei Grafi in tessera e in barra');
  A.S = A.fresh();
  for (let lv = 1; lv < 14; lv++) A.S.xp += A.need(lv);
  A.S.xp += 210;
  assert(A.xpToRank(14)===0 && A.xpToRank(15)===120 && A.xpToRank(16)===500 && A.xpToRank(20)===2220, 'XP cumulativi dal 14 fino al 20');
  const savedMotionQuery = sandbox.matchMedia;
  sandbox.matchMedia = () => ({ matches: false });
  clickSk('skgallery','all');
  assert((getEl('view').innerHTML.match(/data-act="skpick"/g)||[]).length===10 && getEl('view').innerHTML.includes('data-act="skreplay" data-arg="14"'), 'Galleria con dieci ranghi e replica del rango attuale');
  clickSk('skpick','16');
  assert(getEl('view').innerHTML.includes('Mancano 500 XP') && !getEl('view').innerHTML.includes('data-act="skreplay"'), 'Rango futuro: requisito senza replica');
  const before = JSON.stringify(A.S), previous = getEl('modalBox').innerHTML;
  clickSk('skreplay','16');
  assert(getEl('modalBox').innerHTML===previous, 'Impossibile rivedere una promozione futura');
  clickSk('skreplay','12');
  assert(getEl('modalBox').innerHTML.includes('Replica') && JSON.stringify(A.S)===before, 'Rivedere una promozione non modifica il profilo');
  clickSk('close');
  A.S.settings.motion='off';
  clickSk('skpick','14');
  assert(!getEl('view').innerHTML.includes('data-act="skreplay"'), 'Nessuna replica animata con animazioni ferme');
  clickSk('skgallery','back');
  clickSk('sktab','titles');
  sandbox.matchMedia = savedMotionQuery;
  A.S.settings.motion = 'full';
  const saved = A.sanitizeState({ ...A.fresh(), claimed: { boss_tree: '2026-12-20', boss_fond: '2026-12-21', boss_unknown: '2026-12-22' } });
  assert(A.emblemParts(saved).join() === 'fond,tree', 'Emblema: recupera i pezzi dai boss del salvataggio senza dipendere dall’ordine di vittoria');
}

};
