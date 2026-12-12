#!/usr/bin/env node
/* ASD Quest — Generatore automatico di docs/CODE_MAP.md (zero dipendenze, Node.js >= 18).
   Uso:
     node tools/gen_code_map.js          -> rigenera docs/CODE_MAP.md
     node tools/gen_code_map.js --check  -> verifica che docs/CODE_MAP.md sia aggiornato (per CI/verify.js) */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'docs', 'CODE_MAP.md');

const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const statsOf = text => {
  const lines = text.split('\n').length;
  const kb = (Buffer.byteLength(text, 'utf8') / 1024).toFixed(1);
  const tok = Math.round(text.length / 4);
  return { lines, kb, tok };
};

function extractSections(text) {
  const out = [];
  text.split('\n').forEach((line, i) => {
    const m = line.match(/\/\*\s*-{3,}\s*(.+?)\s*-{3,}\s*\*\//);
    if (m) out.push(`L${i + 1}: ${m[1].trim()}`);
  });
  return out;
}

function extractExports(text) {
  const set = new Set();
  for (const m of text.matchAll(/^\s{0,2}(?:A|AQ)\.([A-Za-z_][A-Za-z0-9_]*)\s*=/gm)) {
    if (!m[1].startsWith('_')) set.add('AQ.' + m[1]);
  }
  return [...set];
}

function extractTypedefs(text) {
  const out = [];
  for (const m of text.matchAll(/@typedef\s+\{[^}]+\}\s+([A-Za-z_][A-Za-z0-9_]*)/g)) out.push(m[1]);
  return out;
}

function buildMap() {
  const indexHtml = read('index.html');
  const styles = [...indexHtml.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/g)].map(m => m[1]);
  const scripts = [...indexHtml.matchAll(/<script\s+src="([^"]+)"/g)].map(m => m[1]);

  const out = [];
  out.push('# CODE_MAP — Indice automatico del repository');
  out.push('');
  out.push('> File generato automaticamente da `node tools/gen_code_map.js` (verificato da `tests/verify.js`). Non modificare a mano: rigeneralo dopo cambiamenti a moduli o sezioni.');
  out.push('');

  out.push('## 1. Script caricati in `index.html` (ordine fisso)');
  out.push('');
  out.push('| # | File | Righe | ~Token | Esportazioni / Ruolo |');
  out.push('|---:|---|---:|---:|---|');
  scripts.forEach((rel, idx) => {
    const txt = read(rel);
    const st = statsOf(txt);
    const ex = extractExports(txt);
    const firstComment = (txt.match(/^\/\*\s*(.+?)(?:\n|\*\/)/) || [])[1] || '';
    const desc = ex.length ? ex.slice(0, 8).join(', ') + (ex.length > 8 ? ` (+${ex.length - 8})` : '') : firstComment.replace(/^ASD Quest\s*[—-]\s*/, '').slice(0, 90);
    out.push(`| ${idx + 1} | \`${rel}\` | ${st.lines} | ${st.tok.toLocaleString('en-US')} | ${desc} |`);
  });
  out.push('');

  out.push('## 2. Fogli di stile, Tipi e Test');
  out.push('');
  out.push('| File | Righe | ~Token | Contenuto |');
  out.push('|---|---:|---:|---|');
  const suiteFiles = fs.existsSync(path.join(ROOT, 'tests', 'suites'))
    ? fs.readdirSync(path.join(ROOT, 'tests', 'suites')).filter(f => f.endsWith('.js')).sort().map(f => 'tests/suites/' + f)
    : [];
  for (const rel of [...styles, 'js/types.js', 'tests/verify.js', ...suiteFiles]) {
    const txt = read(rel);
    const st = statsOf(txt);
    const firstComment = (txt.match(/^\/\*\s*(.+?)(?:\n|\*\/)/) || [])[1] || '';
    let info = '';
    if (rel === 'js/types.js') info = `@typedef: ${extractTypedefs(txt).join(', ')}`;
    else if (rel === 'tests/verify.js') info = 'Runner test zero-dipendenze (`--only=<suite>`, `--list`)';
    else if (rel.startsWith('tests/suites/')) info = firstComment.replace(/^Suite:\s*[a-z]+\s*[—-]\s*/i, '').slice(0, 95);
    else {
      const layer = (txt.match(/@layer\s+([a-z]+)\s*\{/) || [])[1];
      const desc = firstComment.replace(/^ASD Quest\s*[—-]\s*/, '').slice(0, 80);
      info = (layer ? `@layer ${layer} · ` : '') + (desc || `${extractSections(txt).length} sezioni CSS`);
    }
    out.push(`| \`${rel}\` | ${st.lines} | ${st.tok.toLocaleString('en-US')} | ${info} |`);
  }
  out.push('');

  out.push('## 3. Indice rapido delle sezioni chiave (salta direttamente alla riga)');
  out.push('');
  const landmarks = ['js/game.js', 'js/hana-rig.js', 'js/hana.js', 'js/rel.js', 'js/ui.js'];
  for (const rel of landmarks) {
    const secs = extractSections(read(rel));
    if (!secs.length) continue;
    out.push(`- **\`${rel}\`**: ${secs.join(' · ')}`);
  }
  out.push('');

  out.push('## 4. Documentazione (`docs/`)');
  out.push('');
  const docFiles = fs.readdirSync(path.join(ROOT, 'docs'))
    .filter(f => f.endsWith('.md') && f !== 'CODE_MAP.md')
    .sort();
  for (const f of docFiles) {
    const rel = 'docs/' + f;
    const txt = read(rel);
    const st = statsOf(txt);
    const h1 = (txt.match(/^#\s+(.+)$/m) || [])[1] || f;
    out.push(`- \`${rel}\` (${st.lines} righe) — ${h1}`);
  }
  out.push('');
  return out.join('\n');
}

if (require.main === module) {
  const generated = buildMap();
  if (process.argv.includes('--check')) {
    const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') : '';
    if (cur !== generated) {
      console.error('CODE_MAP non aggiornato: esegui `node tools/gen_code_map.js`');
      process.exit(1);
    }
    console.log('CODE_MAP ok');
  } else {
    fs.writeFileSync(OUT, generated, 'utf8');
    const st = statsOf(generated);
    console.log(`Generated docs/CODE_MAP.md (${st.lines} lines, ~${st.tok} tokens)`);
  }
}

module.exports = { buildMap };
