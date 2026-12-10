/* ASD Quest — Hana (SVG disegnato a mano), scenari e sistema di dialogo. */
window.AQ = window.AQ || {};
(function () {
  const A = AQ;
  const C = {
    hair: '#f4a7c0', hairS: '#dc7c9d', hairH: '#ffd9e5', hairL: '#b45a7c',
    skin: '#ffe7da', skinS: '#f5c8b4', lash: '#3b2233', mouth: '#a8445a'
  };

  /* ---------- parti del viso ---------- */
  const eyeOpen = (big) => `
    <g class="eye-open">
      <ellipse rx="17" ry="${big ? 23 : 21}" fill="#fff"/>
      <ellipse cy="3" rx="${big ? 10 : 14}" ry="${big ? 13 : 18}" fill="url(#irisG)"/>
      <ellipse cy="4" rx="${big ? 4 : 7}" ry="${big ? 5 : 9}" fill="#0b3d3a"/>
      <circle cx="-5" cy="-6" r="${big ? 3.5 : 5}" fill="#fff"/>
      <circle cx="5" cy="9" r="2.3" fill="#fff" opacity=".9"/>
      <path d="M-19,-9 Q0,-29 19,-9 Q0,-22 -19,-9 Z" fill="${C.lash}"/>
      <path d="M-17,-11 L-25,-15 L-19,-6 Z" fill="${C.lash}"/>
      <path d="M-8,21 Q0,23 8,21" stroke="#c98a92" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    </g>`;
  const eyeHappy = `<path d="M-16,5 Q0,-14 16,5" stroke="${C.lash}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  const eyeClosed = `<path d="M-16,-1 Q0,11 16,-1" stroke="${C.lash}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-16,-1 L-22,-5" stroke="${C.lash}" stroke-width="3" stroke-linecap="round"/>`;
  const eyePair = (l, r) => `<g transform="translate(170,238)">${l}</g><g transform="translate(230,238) scale(-1,1)">${r}</g>`;

  const EYES = {
    open: () => eyePair(eyeOpen(), eyeOpen()),
    big: () => eyePair(eyeOpen(true), eyeOpen(true)),
    happy: () => eyePair(eyeHappy, eyeHappy),
    closed: () => eyePair(eyeClosed, eyeClosed),
    wink: () => eyePair(eyeOpen(), eyeHappy)
  };
  const brow = (dy1, dy2) => `<path d="M-14,${dy1} Q0,${Math.min(dy1, dy2) - 4} 14,${dy2}" stroke="${C.hairL}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
  const browPair = (a, b) => `<g transform="translate(170,238)">${brow(a, b)}</g><g transform="translate(230,238) scale(-1,1)">${brow(a, b)}</g>`;
  const BROWS = {
    normal: () => browPair(-33, -35),
    up: () => browPair(-40, -42),
    worried: () => browPair(-32, -42),
    focus: () => browPair(-38, -31)
  };
  const MOUTHS = {
    smile: `<path d="M189,290 Q200,299 211,290" stroke="${C.mouth}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    open: `<path d="M186,287 Q200,309 214,287 Q200,292 186,287 Z" fill="${C.mouth}"/><path d="M193,299 Q200,304 207,299 Q200,296 193,299 Z" fill="#ff9fb2"/>`,
    o: `<ellipse cx="200" cy="292" rx="5" ry="6.5" fill="${C.mouth}"/>`,
    flat: `<path d="M192,292 L208,292" stroke="${C.mouth}" stroke-width="3" stroke-linecap="round"/>`,
    wavy: `<path d="M188,293 Q194,287 200,293 Q206,299 212,293" stroke="${C.mouth}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    cat: `<path d="M187,289 Q193,296 200,289 Q207,296 213,289" stroke="${C.mouth}" stroke-width="3" fill="none" stroke-linecap="round"/>`
  };
  const sparkle = (x, y, s) => `<path transform="translate(${x},${y}) scale(${s})" d="M0,-12 Q2,-2 12,0 Q2,2 0,12 Q-2,2 -12,0 Q-2,-2 0,-12 Z" fill="#fff4b8" stroke="#f2b84b" stroke-width="1.5"/>`;
  const FX = {
    sparkles: sparkle(318, 120, 1.2) + sparkle(92, 150, 0.9) + sparkle(300, 190, 0.7),
    sweat: `<path d="M272,168 C264,182 264,192 272,192 C280,192 280,182 272,168 Z" fill="#bfe6ff" stroke="#6aaed6" stroke-width="2"/>`,
    heart: `<path transform="translate(306,132)" d="M0,8 C-14,-4 -10,-16 0,-9 C10,-16 14,-4 0,8 Z" fill="#ff6f91"/>`,
    zzz: `<text x="290" y="160" font-size="24" font-weight="800" fill="#8a6fa3">z</text><text x="310" y="130" font-size="32" font-weight="800" fill="#8a6fa3">Z</text>`
  };
  /* espressione = occhi, sopracciglia, bocca, rossore, effetti, occhiali */
  const EXPR = {
    normal: ['open', 'normal', 'smile', 1, ''],
    happy: ['happy', 'up', 'open', 2, 'sparkles'],
    proud: ['happy', 'normal', 'cat', 2, 'sparkles'],
    calm: ['closed', 'normal', 'smile', 1, ''],
    surprised: ['big', 'up', 'o', 1, ''],
    worried: ['open', 'worried', 'wavy', 0, 'sweat'],
    focus: ['open', 'focus', 'flat', 0, '', true],
    wink: ['wink', 'normal', 'open', 1, ''],
    sleepy: ['closed', 'worried', 'o', 0, 'zzz'],
    love: ['happy', 'up', 'cat', 3, 'heart']
  };

  /* ---------- vestiti ---------- */
  const OUT = {
    divisa: () => `
      <path d="M70,600 C74,470 112,392 180,360 Q200,368 220,360 C288,392 326,470 330,600 Z" fill="#45294f"/>
      <path d="M150,372 L200,452 L250,372 L266,382 L200,478 L134,382 Z" fill="#fff"/>
      <path d="M143,378 L200,466 L257,378" stroke="#1aa596" stroke-width="3" fill="none"/>
      <path d="M200,470 L166,454 L170,490 Z M200,470 L234,454 L230,490 Z" fill="#1aa596"/>
      <path d="M195,474 L184,530 L198,520 Z M205,474 L216,530 L202,520 Z" fill="#138b7e"/>
      <circle cx="200" cy="472" r="8" fill="#138b7e"/>`,
    felpa: () => `
      <path d="M70,600 C74,470 112,392 180,360 Q200,368 220,360 C288,392 326,470 330,600 Z" fill="#86d6c4"/>
      <path d="M142,368 Q200,420 258,368 Q246,348 200,350 Q154,348 142,368 Z" fill="#5fb6a3"/>
      <path d="M186,392 L184,456 M214,392 L216,456" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
      <rect x="179" y="454" width="10" height="14" rx="3" fill="#fff"/><rect x="211" y="454" width="10" height="14" rx="3" fill="#fff"/>
      <text x="200" y="540" text-anchor="middle" font-size="40" font-weight="800" fill="#fff" opacity=".92">O(1)</text>`,
    cardigan: () => `
      <path d="M70,600 C74,470 112,392 180,360 Q200,368 220,360 C288,392 326,470 330,600 Z" fill="#f0dcbc"/>
      <path d="M176,362 L200,600 L224,362 Q200,370 176,362 Z" fill="#fff"/>
      <path d="M176,362 L196,600 M224,362 L204,600" stroke="#d4b98f" stroke-width="3"/>
      <path d="M200,384 L184,374 L186,394 Z M200,384 L216,374 L214,394 Z" fill="#d9425b"/><circle cx="200" cy="384" r="5" fill="#b8344b"/>
      <circle cx="212" cy="480" r="5" fill="#b88d5a"/><circle cx="210" cy="530" r="5" fill="#b88d5a"/><circle cx="208" cy="580" r="5" fill="#b88d5a"/>`,
    kimono: () => {
      let dots = '';
      [[110, 470], [150, 540], [260, 450], [290, 540], [240, 580], [120, 580], [280, 490]].forEach(([x, y]) => {
        dots += `<g transform="translate(${x},${y})" fill="#ffd6dc" opacity=".8">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="5" ry="9" transform="rotate(${a}) translate(0,-8)"/>`).join('')}</g>`;
      });
      return `
      <path d="M70,600 C74,470 112,392 180,360 Q200,368 220,360 C288,392 326,470 330,600 Z" fill="#c93a4a"/>${dots}
      <path d="M178,360 L238,520 L254,512 L196,360 Z" fill="#fff5ea"/>
      <path d="M222,360 L180,470 L192,478 L238,362 Z" fill="#fff5ea"/>
      <rect x="96" y="530" width="208" height="70" fill="#f2c14e"/><rect x="96" y="560" width="208" height="8" fill="#c9952c"/>`;
    },
    toga: () => `
      <path d="M70,600 C74,470 112,392 180,360 Q200,368 220,360 C288,392 326,470 330,600 Z" fill="#2c2534"/>
      <path d="M176,362 L200,430 L224,362 Z" fill="#fff"/>
      <path d="M160,370 L176,600 L150,600 L140,380 Z M240,370 L224,600 L250,600 L260,380 Z" fill="#e2b33c"/>`
  };
  const hat = `<g><path d="M152,96 Q200,118 248,96 L248,72 L152,72 Z" fill="#241f2b"/>
    <path d="M200,32 L304,66 L200,100 L96,66 Z" fill="#2f2938"/><circle cx="200" cy="66" r="5" fill="#e2b33c"/>
    <path d="M200,66 L286,72 L288,126" stroke="#e2b33c" stroke-width="3" fill="none"/><rect x="282" y="122" width="12" height="20" rx="3" fill="#e2b33c"/></g>`;
  const flower = (x, y) => `<g transform="translate(${x},${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="7" ry="11" fill="#fff" stroke="#f08aa8" stroke-width="1.5" transform="rotate(${a}) translate(0,-9)"/>`).join('')}<circle r="5" fill="#ffd166"/></g>`;

  A.hanaSVG = (outfit) => `
  <svg viewBox="0 0 400 600" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="irisG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b5f5a"/><stop offset=".55" stop-color="#1aa596"/><stop offset="1" stop-color="#7fe3d3"/></linearGradient>
      <linearGradient id="hairG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.hair}"/><stop offset="1" stop-color="${C.hairS}"/></linearGradient>
    </defs>
    <g class="h-body">
      <path class="h-back" d="M200,74 C110,74 82,150 86,250 C90,350 76,450 64,600 L336,600 C324,450 310,350 314,250 C318,150 290,74 200,74 Z" fill="url(#hairG)"/>
      <path d="M184,298 L184,354 Q200,366 216,354 L216,298 Z" fill="${C.skinS}"/>
      <g class="h-outfit">${(OUT[outfit] || OUT.divisa)()}</g>
      <path d="M184,312 Q200,332 216,312 L216,324 Q200,338 184,324 Z" fill="#efb9a5" opacity=".7"/>
    </g>
    <g class="h-head">
      <path d="M140,172 C138,232 150,274 172,300 C184,312 192,319 200,319 C208,319 216,312 228,300 C250,274 262,232 260,172 C258,122 236,98 200,98 C164,98 142,122 140,172 Z" fill="${C.skin}"/>
      <g id="hBlush"></g>
      <g id="hEyes"></g>
      <path d="M199,268 L202,272" stroke="#d99a85" stroke-width="2" stroke-linecap="round"/>
      <g id="hMouth"></g>
      <path d="M130,232 C122,150 150,82 200,80 C250,82 278,150 270,232 Q264,202 254,188 Q252,202 247,216 Q240,194 237,178 Q229,196 221,208 Q214,188 207,174 Q200,192 193,206 Q186,186 180,176 Q172,196 161,212 Q156,194 150,186 Q146,206 140,222 Q136,226 130,232 Z" fill="url(#hairG)"/>
      <path d="M160,112 Q200,92 240,112 Q234,120 226,117 Q200,104 174,117 Q166,120 160,112 Z" fill="${C.hairH}" opacity=".8"/>
      <path class="h-lockL" d="M138,164 C124,226 128,300 120,384 C134,362 144,330 148,298 C152,262 148,226 152,188 Z" fill="${C.hair}"/>
      <path class="h-lockR" d="M262,164 C276,226 272,300 280,384 C266,362 256,330 252,298 C248,262 252,226 248,188 Z" fill="${C.hair}"/>
      ${outfit === 'toga' ? hat : `<path class="h-ahoge" d="M200,82 C194,52 214,34 230,40 C214,46 207,60 205,82 Z" fill="${C.hair}"/>`}
      ${flower(252, 136)}
      <g id="hBrows"></g>
      <g id="hGlasses"></g>
      <g id="hFx"></g>
    </g>
  </svg>`;

  A.Hana = {
    el: null, expr: 'normal',
    mount(el) { this.el = el; this.draw(); this.blinkLoop(); },
    draw() { if (!this.el) return; this.el.innerHTML = A.hanaSVG(A.S.outfit); this.set(this.expr, true); },
    set(name, force) {
      const e = EXPR[name] || EXPR.normal;
      if (!this.el || (!force && name === this.expr)) { this.expr = name; if (!force) return; }
      this.expr = name;
      const q = id => this.el.querySelector('#' + id);
      q('hEyes').innerHTML = EYES[e[0]]();
      q('hBrows').innerHTML = BROWS[e[1]]();
      q('hMouth').innerHTML = MOUTHS[e[2]];
      const b = e[3];
      q('hBlush').innerHTML = b ? `<ellipse cx="158" cy="268" rx="17" ry="8" fill="#ff8fa8" opacity="${0.18 + b * 0.16}"/><ellipse cx="242" cy="268" rx="17" ry="8" fill="#ff8fa8" opacity="${0.18 + b * 0.16}"/>` +
        (b >= 2 ? `<path d="M150,266 l5,-6 M158,268 l5,-6 M166,270 l5,-6 M234,270 l5,-6 M242,268 l5,-6 M250,266 l5,-6" stroke="#f06a8a" stroke-width="2" stroke-linecap="round"/>` : '') : '';
      q('hFx').innerHTML = e[4] ? FX[e[4]] : '';
      q('hGlasses').innerHTML = e[5] ? `<g stroke="#6b4256" stroke-width="3" fill="rgba(255,255,255,.14)"><rect x="149" y="217" width="42" height="40" rx="12"/><rect x="209" y="217" width="42" height="40" rx="12"/><path d="M191,234 Q200,228 209,234" fill="none"/></g>` : '';
      this.el.dataset.expr = name;
    },
    blinkLoop() {
      const go = () => {
        const g = this.el && this.el.querySelectorAll('.eye-open');
        if (g && g.length) { g.forEach(x => x.classList.add('blink')); setTimeout(() => g.forEach(x => x.classList.remove('blink')), 140); }
        setTimeout(go, 2500 + Math.random() * 3500);
      };
      setTimeout(go, 2000);
    },
    bounce() { if (!this.el) return; this.el.classList.remove('hop'); void this.el.offsetWidth; this.el.classList.add('hop'); }
  };

  /* ---------- scenari ---------- */
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stars = (n, w, h, seed) => { const r = rnd(seed); let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${(r() * w).toFixed(0)}" cy="${(r() * h).toFixed(0)}" r="${(0.6 + r() * 1.6).toFixed(1)}" fill="#fff" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`; return s; };
  A.SCENE_SVG = {
    aula: () => `
      <defs><linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9d8a"/><stop offset=".6" stop-color="#ffc79a"/><stop offset="1" stop-color="#ffe6c2"/></linearGradient></defs>
      <rect width="800" height="500" fill="#f7dccd"/>
      <rect x="430" y="40" width="330" height="300" fill="url(#skyA)"/>
      <circle cx="610" cy="260" r="54" fill="#fff3cf"/>
      <path d="M430,300 L470,300 L470,250 L500,250 L500,280 L540,280 L540,230 L575,230 L575,290 L640,290 L640,240 L680,240 L680,270 L720,270 L720,220 L760,220 L760,340 L430,340 Z" fill="#e88f86" opacity=".8"/>
      <g fill="none" stroke="#fff7ef" stroke-width="12"><rect x="430" y="40" width="330" height="300"/><path d="M595,40 V340 M430,190 H760"/></g>
      <path d="M410,30 Q440,200 420,360 L380,360 Q400,200 380,30 Z" fill="#f6a5b8"/>
      <rect x="30" y="80" width="320" height="180" rx="6" fill="#b7825a"/><rect x="42" y="92" width="296" height="156" fill="#2f5a4c"/>
      <g fill="#f4f1e8" font-size="26" font-weight="800"><text x="62" y="140">T(n) = 2T(n/2) + n</text><text x="62" y="186">= Θ(n log n)</text></g>
      <path d="M62,214 q30,-12 60,0 t60,0" stroke="#f4f1e8" stroke-width="3" fill="none"/>
      <rect x="0" y="380" width="800" height="120" fill="#e3b99c"/><rect x="0" y="380" width="800" height="10" fill="#d2a283"/>`,
    biblio: () => {
      const r = rnd(7); let books = '';
      const cols = ['#d9425b', '#1aa596', '#f2c14e', '#6b4f9c', '#3a7bd5', '#e88f3a', '#45294f'];
      for (let row = 0; row < 3; row++) { let x = 40; const y = 70 + row * 120; while (x < 760) { const w = 14 + r() * 18, h = 70 + r() * 28; books += `<rect x="${x.toFixed(0)}" y="${(y + 96 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="2" fill="${cols[Math.floor(r() * cols.length)]}"/>`; x += w + 3; } }
      return `<defs><radialGradient id="lampB" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="#fff1c9" stop-opacity=".9"/><stop offset="1" stop-color="#fff1c9" stop-opacity="0"/></radialGradient></defs>
        <rect width="800" height="500" fill="#7a4e36"/>${books}
        <g fill="#5b3725"><rect x="30" y="166" width="740" height="12"/><rect x="30" y="286" width="740" height="12"/><rect x="30" y="406" width="740" height="14"/></g>
        <rect width="800" height="500" fill="url(#lampB)"/><rect x="0" y="420" width="800" height="80" fill="#4a2c1d"/>`;
    },
    camera: () => `
      <defs><radialGradient id="lampC" cx=".2" cy=".75" r=".5"><stop offset="0" stop-color="#ffd37a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd37a" stop-opacity="0"/></radialGradient></defs>
      <rect width="800" height="500" fill="#2b2a4e"/>
      <rect x="440" y="50" width="300" height="260" fill="#141a3d"/>${stars(40, 300, 260, 11).replace(/<circle cx="(\d+)" cy="(\d+)"/g, (m, x, y) => `<circle cx="${440 + +x}" cy="${50 + +y}"`)}
      <circle cx="660" cy="120" r="34" fill="#fdf3c4"/><circle cx="674" cy="110" r="30" fill="#141a3d"/>
      <g fill="none" stroke="#3d3c6b" stroke-width="12"><rect x="440" y="50" width="300" height="260"/><path d="M590,50 V310"/></g>
      <rect x="60" y="90" width="120" height="160" rx="4" fill="#f4a7c0" opacity=".85"/><text x="120" y="180" text-anchor="middle" font-size="40" font-weight="800" fill="#2b2a4e">Θ</text>
      <rect x="0" y="360" width="800" height="140" fill="#3a3263"/><rect x="40" y="330" width="320" height="22" rx="4" fill="#8a5a3c"/>
      <path d="M110,330 L130,250 L170,240" stroke="#ddd" stroke-width="6" fill="none"/><path d="M150,226 L200,240 L180,262 Z" fill="#ffd37a"/>
      <rect width="800" height="500" fill="url(#lampC)"/>`,
    tempio: () => `
      <defs><linearGradient id="skyT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#191741"/><stop offset="1" stop-color="#4b3d70"/></linearGradient>
      <radialGradient id="lanT"><stop offset="0" stop-color="#ffb35c" stop-opacity=".8"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient></defs>
      <rect width="800" height="500" fill="url(#skyT)"/>${stars(70, 800, 300, 5)}
      <g fill="#d6402f"><rect x="150" y="110" width="500" height="26" rx="6"/><rect x="180" y="160" width="440" height="16"/><rect x="230" y="110" width="30" height="330"/><rect x="540" y="110" width="30" height="330"/></g>
      <rect x="130" y="96" width="540" height="18" rx="8" fill="#2b2033"/>
      ${[110, 690].map(x => `<circle cx="${x}" cy="300" r="70" fill="url(#lanT)"/><rect x="${x - 18}" y="276" width="36" height="48" rx="12" fill="#ff8f3a"/><rect x="${x - 3}" y="324" width="6" height="110" fill="#5a4048"/>`).join('')}
      <rect x="0" y="430" width="800" height="70" fill="#2a2240"/>`,
    sakura: () => {
      const r = rnd(3); let bl = '';
      for (let i = 0; i < 46; i++) bl += `<circle cx="${(80 + r() * 640).toFixed(0)}" cy="${(30 + r() * 200).toFixed(0)}" r="${(26 + r() * 34).toFixed(0)}" fill="${['#ffc4d6', '#ffb0c8', '#ffd9e5'][i % 3]}"/>`;
      return `<rect width="800" height="500" fill="#bfe5f2"/>
        <path d="M0,360 Q200,320 400,350 T800,340 L800,500 L0,500 Z" fill="#a9d68c"/>
        <path d="M380,500 C390,380 360,300 330,230 M390,330 C430,290 480,260 540,240 M372,280 C320,250 270,240 220,250" stroke="#7a4e36" stroke-width="26" fill="none" stroke-linecap="round"/>
        ${bl}<rect x="0" y="440" width="800" height="60" fill="#93c477"/>`;
    }
  };
  A.drawScene = el => {
    const id = A.S.bg in A.SCENE_SVG ? A.S.bg : 'aula';
    el.innerHTML = `<svg viewBox="0 0 800 500" preserveAspectRatio="xMinYMid slice" aria-hidden="true">${A.SCENE_SVG[id]()}</svg>`;
    el.dataset.scene = id;
  };

  /* ---------- dialogo con effetto macchina da scrivere ---------- */
  const EXPRS = Object.keys(EXPR);
  A.parseLine = s => {
    const i = s.indexOf('|');
    const head = i > 0 ? s.slice(0, i) : '';
    return EXPRS.includes(head) ? { e: head, t: s.slice(i + 1) } : { e: null, t: s };
  };
  A.Dlg = {
    q: [], typing: false, full: '', timer: null, choices: null, onEnd: null,
    init(box, text, ch) {
      this.box = box; this.text = text; this.ch = ch;
      box.addEventListener('click', e => { if (e.target.closest('button,input,select,textarea')) return; this.next(); });
      box.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === box) { e.preventDefault(); this.next(); } });
    },
    say(lines, opts = {}) {
      this.q = (Array.isArray(lines) ? lines : [lines]).map(x => A.parseLine(x));
      this.choices = opts.choices || null; this.onEnd = opts.onEnd || null;
      this.ch.innerHTML = '';
      this.show();
    },
    vars: {},
    fill(t) { let s = A.T(t); for (const k in this.vars) s = s.split('{' + k + '}').join(this.vars[k]); return s; },
    show() {
      const l = this.q.shift();
      if (!l) return;
      if (l.e) A.Hana.set(l.e);
      A.Hana.bounce();
      this.full = this.fill(l.t);
      this.box.classList.toggle('more', this.q.length > 0);
      clearInterval(this.timer);
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) { this.text.textContent = this.full; this.done(); return; }
      let i = 0; this.typing = true; this.text.textContent = '';
      this.timer = setInterval(() => {
        i += 2; this.text.textContent = this.full.slice(0, i);
        if (i >= this.full.length) this.done();
      }, 28);
    },
    done() {
      clearInterval(this.timer); this.typing = false; this.text.textContent = this.full;
      if (!this.q.length) {
        if (this.choices) this.renderChoices();
        if (this.onEnd) { const f = this.onEnd; this.onEnd = null; f(); }
      }
    },
    renderChoices() {
      this.ch.innerHTML = '';
      this.choices.forEach(c => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'choice'; b.textContent = c.label;
        b.addEventListener('click', () => { this.ch.innerHTML = ''; this.choices = null; c.fn(); });
        this.ch.appendChild(b);
      });
    },
    next() {
      if (this.typing) { this.done(); return; }
      if (this.q.length) this.show();
    }
  };
})();
