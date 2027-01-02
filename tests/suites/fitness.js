/* Suite: fitness — controlli architetturali, linter statici Blocco A, confini di layer, CSS @layer e freschezza doc. */
module.exports = function runFitness(T) {
  const { ROOT, fs, path, A, indexHtml, foundScripts, foundCss, EXPECTED_CSS, validExprs, assert } = T;
  const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const stripCommentsAndStrings = s => s
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '')
    .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '""');

  /* ---------- 21a. CSS (@layer), script e bilanciamento parentesi CSS ---------- */
  assert(
    JSON.stringify(foundCss) === JSON.stringify(EXPECTED_CSS),
    `Ordine CSS in index.html non valido: atteso [${EXPECTED_CSS.join(', ')}], trovato [${foundCss.join(', ')}]`
  );
  foundCss.concat(foundScripts).forEach(rel => assert(fs.existsSync(path.join(ROOT, rel)), `Asset codice presente su disco: ${rel}`));

  const tokensCss = read('css/tokens.css');
  assert(
    tokensCss.includes('@layer tokens, base, stage, views, hana, settings, emblem, responsive;'),
    'css/tokens.css dichiara l’ordine esplicito dei @layer CSS'
  );
  foundCss.forEach(rel => {
    const raw = read(rel);
    assert(/@layer\s+[a-z]+\s*\{/.test(raw), `${rel} racchiude le regole in un @layer CSS`);
    const clean = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"[^"]*"|'[^']*'/g, '');
    let d = 0, min = 0;
    for (const ch of clean) { if (ch === '{') d++; else if (ch === '}') { d--; if (d < min) min = d; } }
    assert(d === 0 && min === 0, `${rel} ha parentesi graffe CSS bilanciate (depth=${d}, min=${min})`);
  });

  /* ---------- 21b. File ignore e istruzioni multi-agente ---------- */
  ['.aiignore', '.claudeignore', '.cursorignore'].forEach(f => {
    const full = path.join(ROOT, f);
    const ok = fs.existsSync(full) && fs.readFileSync(full, 'utf8').includes('prove-stile/');
    assert(ok, `${f} presente e protegge il contesto escludendo prove-stile/`);
  });
  ['CLAUDE.md', '.github/copilot-instructions.md', '.github/PULL_REQUEST_TEMPLATE.md'].forEach(f => {
    const full = path.join(ROOT, f);
    const ok = fs.existsSync(full) && fs.readFileSync(full, 'utf8').includes('AGENTS.md');
    assert(ok, `${f} presente e collegato ad AGENTS.md`);
  });

  /* ---------- 21c. Doc-freshness: AGENTS.md snello e percorsi verificati ---------- */
  const agentsMd = read('AGENTS.md');
  assert(agentsMd.split('\n').length <= 120, `AGENTS.md resta snello (<=120 righe, attuale ${agentsMd.split('\n').length})`);
  const referencedPaths = [...new Set([...agentsMd.matchAll(/`((?:js|css|docs|tools|tests|prove-stile)\/[A-Za-z0-9_.\-\/]+\.(?:js|css|md|py))`/g)].map(m => m[1]))];
  assert(referencedPaths.length >= 15, `AGENTS.md contiene puntatori concreti ai moduli (${referencedPaths.length})`);
  referencedPaths.forEach(rel => assert(fs.existsSync(path.join(ROOT, rel)), `Percorso citato in AGENTS.md esistente: ${rel}`));

  /* ---------- 21d. Freschezza automatica di docs/CODE_MAP.md ---------- */
  const { buildMap } = require(path.join(ROOT, 'tools/gen_code_map.js'));
  const curMap = read('docs/CODE_MAP.md').replace(/\r\n/g, '\n');
  assert(curMap === buildMap(), 'docs/CODE_MAP.md allineato al codice (rigenera con: node tools/gen_code_map.js)');

  /* ---------- 21e. Single Source of Truth: OUTFITS <-> OUTFIT_SPEC e EXPR ---------- */
  const outfitSpec = A._hanaRig && A._hanaRig.OUTFIT_SPEC;
  assert(!!outfitSpec && A.OUTFITS.every(o => !!outfitSpec[o.id]), 'Ogni vestito in AQ.OUTFITS è registrato nel registro unico OUTFIT_SPEC');
  assert(!!A.Hana.EXPR && [...validExprs].every(e => e in A.Hana.EXPR), 'Ogni espressione valida è presente in AQ.Hana.EXPR');

  /* ---------- 21f. Linter statico Blocco A: import cross-modulo (anti-clamp01) ---------- */
  const providers = {
    'A._hanaRig': A._hanaRig,
    'U': A._ui,
    'U.fn': A._ui && A._ui.fn,
    'U.hana': A._ui && A._ui.hana,
    'U.sakura': A._ui && A._ui.sakura,
    'U.study': A._ui && A._ui.study,
    'U.rifugio': A._ui && A._ui.rifugio,
    'U.settings': A._ui && A._ui.settings,
    'U.session': A._ui && A._ui.session
  };
  let checkedImports = 0;
  foundScripts.forEach(rel => {
    const src = read(rel);
    for (const m of src.matchAll(/\b(?:const|let|var)\s*\{([^}]+)\}\s*=\s*(A\._hanaRig|U(?:\.[a-z]+)?)\b/g)) {
      const target = m[2], obj = providers[target];
      assert(!!obj, `Provider "${target}" disponibile a runtime per ${rel}`);
      if (!obj) continue;
      m[1].split(',').map(s => s.trim()).filter(Boolean).forEach(entry => {
        const key = entry.split(/[:=]/)[0].trim();
        if (!key || key.startsWith('...')) return;
        checkedImports++;
        assert(key in obj && obj[key] !== undefined, `Import "${key}" da ${target} in ${rel} è esportato a runtime`);
      });
    }
    /* Verifica accessi diretti U.<submod>.<prop> nei moduli UI */
    if (rel === 'js/ui.js' || rel.startsWith('js/ui/')) {
      for (const m of src.matchAll(/\bU\.(fn|hana|sakura|study|rifugio|settings|session)\.([A-Za-z0-9_]+)\b/g)) {
        const sub = A._ui && A._ui[m[1]];
        assert(!!sub && m[2] in sub, `Proprietà U.${m[1]}.${m[2]} usata in ${rel} esiste a runtime`);
      }
    }
  });
  assert(checkedImports >= 40, `Linter import cross-modulo ha verificato ${checkedImports} simboli`);

  /* Controllo extra specifico: ogni simbolo esportato da hana-rig usato in hana.js è importato o dichiarato */
  const hanaSrc = read('js/hana.js');
  const rigDestruct = hanaSrc.match(/const\s*\{([^}]+)\}\s*=\s*A\._hanaRig/);
  const rigImported = new Set(rigDestruct ? rigDestruct[1].split(',').map(s => s.trim().split(/[:=]/)[0].trim()).filter(Boolean) : []);
  ['clamp01', 'mkSpring', 'stepSpring', 'OUTFIT_RIG', 'OUTFIT_JIGGLE', 'OUTFIT_ARM', 'Body', 'Director'].forEach(sym => {
    assert(rigImported.has(sym) && typeof A._hanaRig[sym] !== 'undefined', `js/hana.js importa "${sym}" da A._hanaRig`);
  });

  /* ---------- 21g. Confini di layer, sicurezza file:// e assenza marker conflitto ---------- */
  const pureCore = ['js/data.js', 'js/game.js', 'js/game-commands.js', 'js/rel.js', 'js/letters.js', 'js/story/scenes.js', 'js/story/dates.js', 'js/story/events.js', 'js/story/promises.js'];
  pureCore.forEach(rel => {
    const clean = stripCommentsAndStrings(read(rel));
    assert(!/\bdocument\./.test(clean), `Confine Functional Core: ${rel} non accede a document.*`);
  });
  assert(!/\bA\.ui\b/.test(stripCommentsAndStrings(read('js/rel.js'))), 'Confine Functional Core: js/rel.js non dipende da A.ui (usa A.Rel.onEffect)');
  ['js/data.js', 'js/story/scenes.js', 'js/story/dates.js', 'js/story/events.js', 'js/story/promises.js'].forEach(rel => {
    assert(!/\bA\.save\s*\(/.test(stripCommentsAndStrings(read(rel))), `Dati puri: ${rel} non chiama A.save()`);
  });
  foundScripts.filter(f => f.startsWith('js/ui/')).forEach(rel => {
    assert(!/\bA\.save\s*\(/.test(stripCommentsAndStrings(read(rel))), `Confine UI: ${rel} usa comandi di game.js e non chiama A.save()`);
  });
  const uiSaves = (stripCommentsAndStrings(read('js/ui.js')).match(/\bA\.save\s*\(/g) || []).length;
  assert(uiSaves <= 2, `Confine UI: js/ui.js ha solo hook di chiusura pagina per A.save() (${uiSaves} <= 2)`);

  foundScripts.forEach(rel => {
    const clean = stripCommentsAndStrings(read(rel));
    assert(!/^\s*(?:import|export)\s/m.test(clean) && !/\brequire\s*\(/.test(clean), `Compatibilità file://: ${rel} senza import/export/require`);
  });

  /* Scansione anti-conflitti git su tutto il codice e la documentazione */
  const scanDirs = ['js', 'css', 'tests', 'tools', 'docs'];
  const scanFiles = ['index.html', 'AGENTS.md', 'README.md', 'CLAUDE.md'];
  const walk = dir => {
    if (!fs.existsSync(dir)) return;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) { if (ent.name !== 'archive') walk(full); }
      else if (/\.(js|css|md|html|json)$/.test(ent.name)) scanFiles.push(path.relative(ROOT, full).replace(/\\/g, '/'));
    }
  };
  scanDirs.forEach(d => walk(path.join(ROOT, d)));
  scanFiles.forEach(rel => {
    const raw = read(rel);
    assert(!/^(<<<<<<<|=======|>>>>>>>)/m.test(raw), `Nessun marcatore di conflitto git in ${rel}`);
  });

  /* ---------- 21h. Budget anti-monolite (JS, CSS, suite test) e assenza CSS morto ---------- */
  foundScripts.filter(f => f.startsWith('js/story/') || f.startsWith('js/ui/')).forEach(rel => {
    const nLines = read(rel).split('\n').length;
    assert(nLines <= 650, `Modulo ${rel} sotto budget anti-monolite (${nLines} <= 650 righe)`);
  });
  const uiLines = read('js/ui.js').split('\n').length;
  assert(uiLines <= 1400, `js/ui.js core resta compatto (${uiLines} <= 1400 righe)`);
  const gameLines = read('js/game.js').split('\n').length;
  assert(gameLines <= 1200, `js/game.js core resta compatto (${gameLines} <= 1200 righe)`);
  const hanaLines = read('js/hana.js').split('\n').length;
  assert(hanaLines <= 1200, `js/hana.js core resta compatto (${hanaLines} <= 1200 righe)`);
  foundCss.forEach(rel => {
    const nLines = read(rel).split('\n').length;
    assert(nLines <= 450, `Foglio stile ${rel} sotto budget anti-monolite (${nLines} <= 450 righe)`);
  });
  fs.readdirSync(path.join(ROOT, 'tests/suites')).filter(f => f.endsWith('.js')).forEach(f => {
    const nLines = read('tests/suites/' + f).split('\n').length;
    assert(nLines <= 550, `Suite tests/suites/${f} sotto budget (${nLines} <= 550 righe)`);
  });

  const allCssText = T.allCss();
  assert(allCssText.includes('.tt.locked .sk-gem'), 'Fix bug visivo: .tt.locked .sk-gem attivo nei CSS');
  ['.tess-cover', '.next-step', '.diary-grid', '.hana-seg'].forEach(dead => {
    assert(!allCssText.includes(dead), `Selettore CSS morto "${dead}" non è rientrato nei CSS`);
  });
};
