/* ASD Quest — scenari e atmosfere vive per ciascuno degli 8 sfondi.
   Caricato subito dopo js/hana.js (compatibile file://, zero dipendenze). */
window.AQ = window.AQ || {};
(function () {
  const A = AQ;
  const SCENE = 'assets/scene/';
  const reduceMotion = () => !!(A.motion && A.motion() === 'off');

  /* Ogni funzione restituisce il contenuto di un <svg viewBox="0 0 800 500">, così miniature e cartoline
     continuano a funzionare. bar, fuochi e inverno sono pronti per le scene della storia. */
  const SCENE_IDS = ['aula', 'biblio', 'camera', 'tempio', 'sakura', 'bar', 'fuochi', 'inverno'];
  A.SCENE_SVG = {};
  SCENE_IDS.forEach(id => { A.SCENE_SVG[id] = () => `<image href="${SCENE}${id}.webp" x="0" y="0" width="800" height="500" preserveAspectRatio="xMidYMid slice"/>`; });

  const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const AMBIENT = {
    aula: () => '<span class="beam b1"></span><span class="beam b2"></span>' + rep(10, i => `<i class="mote" style="--x:${(8 + i * 9) % 94}%;--y:${14 + (i * 19) % 68}%;--d:${8 + (i % 5) * 2.2}s;--dl:${-(i * 1.3).toFixed(1)}s;--s:${4 + (i % 3) * 2}px"></i>`),
    biblio: () => '<span class="beam b1 soft"></span><span class="beam b2 soft"></span>' + rep(10, i => `<i class="mote warm" style="--x:${(6 + i * 9.5) % 92}%;--y:${12 + (i * 17) % 70}%;--d:${10 + (i % 4) * 2.5}s;--dl:${-(i * 1.7).toFixed(1)}s;--s:${3 + (i % 3) * 2}px"></i>`),
    sakura: () => rep(12, i => {
      const layer = i < 3 ? 'far' : i < 8 ? 'mid' : 'near';
      const dur = layer === 'far' ? 14 + i : layer === 'mid' ? 10 + (i % 4) : 7.5 + (i % 3);
      return `<i class="petal ${layer}" style="--x:${(5 + i * 8.3) % 96}%;--d:${dur}s;--dl:${-(i * 1.4).toFixed(1)}s"></i>`;
    }),
    inverno: () => '<span class="frost"></span>' + rep(16, i => `<i class="flake" style="--x:${(3 + i * 6.3) % 97}%;--d:${7 + (i % 5) * 2}s;--dl:${-(i * 0.9).toFixed(1)}s;--s:${4 + (i % 4) * 2}px;--drift:${(i % 2 ? 1 : -1) * (16 + (i % 4) * 10)}px"></i>`),
    fuochi: () => rep(10, i => `<i class="nstar" style="--x:${(6 + i * 9.4) % 94}%;--y:${6 + (i * 13) % 38}%;--d:${2.4 + (i % 4) * 0.8}s;--dl:${-(i * 0.6).toFixed(1)}s"></i>`)
      + '<span class="fw fw1" style="--x:24%;--y:22%;--c:#ff8db4"></span><span class="fw fw2" style="--x:72%;--y:16%;--c:#ffd166"></span><span class="fw fw3" style="--x:48%;--y:28%;--c:#6ae8d8"></span>',
    bar: () => rep(4, i => `<i class="steam" style="--x:${18 + i * 20}%;--d:${5.5 + i * 0.9}s;--dl:${-(i * 1.4).toFixed(1)}s"></i>`)
      + rep(8, i => `<i class="bokeh" style="--x:${(8 + i * 11.5) % 92}%;--y:${16 + (i * 17) % 62}%;--d:${9 + (i % 4) * 2}s;--dl:${-(i * 1.2).toFixed(1)}s;--s:${14 + (i % 4) * 7}px"></i>`),
    /* lanterne: posizioni in frazioni dell'immagine 1600×900 (l'aggancio all'inquadratura è in CSS) */
    tempio: () => [[0.054, 0.573, 3.1], [0.238, 0.623, 2.6], [0.326, 0.613, 3.7], [0.4275, 0.60, 2.9]]
      .map(([x, y, d], i) => `<i class="lantern" style="--lx:${x};--ly:${y};--d:${d}s;--dl:${-(i * 0.7).toFixed(1)}s"></i>`).join('')
      + rep(10, i => `<i class="ember" style="--x:${(7 + i * 9.3) % 92}%;--d:${7 + (i % 4) * 1.8}s;--dl:${-(i * 1.1).toFixed(1)}s;--s:${4 + (i % 3) * 2}px"></i>`)
      + rep(4, i => `<i class="petal far" style="--x:${14 + i * 22}%;--d:${13 + i * 1.5}s;--dl:${-(i * 2.3).toFixed(1)}s"></i>`),
    camera: () => '<span class="lamp"></span>' + rep(8, i => `<i class="mote warm" style="--x:${(10 + i * 11) % 90}%;--y:${18 + (i * 15) % 64}%;--d:${11 + (i % 4) * 2}s;--dl:${-(i * 1.5).toFixed(1)}s;--s:${3 + (i % 3) * 2}px"></i>`)
  };
  const todOf = () => {
    const h = A.now ? A.now().getHours() : new Date().getHours();
    return h >= 5 && h < 11 ? 'morning' : h < 17 ? 'day' : h < 20 ? 'sunset' : 'night';
  };
  A.drawScene = (el, over) => {
    if (!el) return;
    const want = over || A.S.bg, id = want in A.SCENE_SVG ? want : 'aula';
    const prev = el.dataset.scene;
    if (prev && prev !== id && !reduceMotion()) {
      el.innerHTML = `<img class="scene-img scene-prev" src="${SCENE}${prev}.webp" alt="" draggable="false"><img class="scene-img scene-in" src="${SCENE}${id}.webp" alt="" draggable="false">`;
      setTimeout(() => { const p = el.querySelector('.scene-prev'); if (p) p.remove(); }, 380);
    } else {
      el.innerHTML = `<img class="scene-img" src="${SCENE}${id}.webp" alt="" draggable="false">`;
    }
    el.dataset.scene = id;
    el.dataset.tod = todOf();
    if (A.Hana && typeof A.Hana._setWind === 'function') A.Hana._setWind(id);
    const amb = typeof document !== 'undefined' && document.getElementById('amb');
    if (amb) {
      amb.dataset.scene = id;
      amb.innerHTML = AMBIENT[id] ? AMBIENT[id]() : '';
    }
  };
})();
