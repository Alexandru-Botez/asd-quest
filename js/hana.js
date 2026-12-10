/* ASD Quest — Hana (illustrazione SVG a strati), scenari e sistema di dialogo.
   Struttura pensata per poter sostituire in futuro il disegno con sprite raster:
   l'interfaccia pubblica è A.Hana.{mount, draw, set, talk, bounce} e A.drawScene. */
window.AQ = window.AQ || {};
(function () {
  const A = AQ;

  /* ---------- palette ---------- */
  const C = {
    hairLine: '#a3466f', hairShade: '#d06e96', hairDeep: '#b0527e', hairHi: '#ffe6ee',
    skin: '#ffeee5', skinShade: '#f6c6b3', skinLine: '#d6927f',
    lash: '#2b1628', mouth: '#8c2d47', browC: '#b4577f'
  };

  /* ---------- occhi ---------- */
  const EYE = 'M-21,-4 C-19,-19 -4,-24 8,-22 C16,-20 21,-14 21,-6 C21,8 14,20 2,22 C-10,23 -20,12 -21,-4 Z';
  const LASH = 'M-23,-2 C-21,-20 -4,-28 9,-25 C17,-23 22,-16 23,-8 C18,-16 10,-20 0,-20 C-12,-20 -19,-12 -21,1 Z';
  const FLICK = 'M-21,-4 C-25,-7 -28,-11 -30,-16 C-25,-12 -22,-11 -18,-11 Z';
  const eyeOpen = big => {
    const rx = big ? 10 : 14, ry = big ? 13.5 : 18.5, cy = big ? 5 : 4;
    return `<g class="eye-open">
      <path d="${EYE}" fill="#fff"/>
      <g clip-path="url(#eyeClip)">
        <ellipse cx="1" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#irisG)"/>
        <path d="M${1 - rx * .7},${cy + ry * .45} Q1,${cy + ry * 1.05} ${1 + rx * .7},${cy + ry * .45} Q1,${cy + ry * .8} ${1 - rx * .7},${cy + ry * .45} Z" fill="#c8fff2" opacity=".75"/>
        <ellipse cx="1" cy="${cy + 1}" rx="${big ? 4 : 6.5}" ry="${big ? 5.5 : 9}" fill="#053532"/>
        <ellipse cx="1" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#06433e" stroke-width="1.6"/>
        <rect x="-24" y="-26" width="48" height="20" fill="url(#lidG)"/>
        <ellipse cx="-5" cy="-6" rx="${big ? 4 : 5.2}" ry="${big ? 5 : 6.4}" fill="#fff"/>
        <circle cx="7" cy="${big ? 11 : 10}" r="2.6" fill="#fff" opacity=".95"/>
        <circle cx="-6" cy="12" r="1.3" fill="#fff" opacity=".8"/>
      </g>
      <path d="${EYE}" fill="none" stroke="#caa0a8" stroke-width="1"/>
      <path d="${LASH}" fill="${C.lash}"/><path d="${FLICK}" fill="${C.lash}"/>
      <path d="M-17,-26 C-8,-32 8,-32 18,-24" stroke="#d9a196" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <path d="M-12,20 C-4,24 6,24 13,18" stroke="#b8767e" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    </g>`;
  };
  const eyeHappy = `<path d="M-19,6 C-13,-12 13,-12 19,6 C12,-4 -12,-4 -19,6 Z" fill="${C.lash}"/><path d="M-18,3 L-25,-1 L-17,-2 Z" fill="${C.lash}"/>`;
  const eyeClosed = `<path d="M-19,-3 C-10,11 10,11 19,-3 C10,4 -10,4 -19,-3 Z" fill="${C.lash}"/><path d="M-18,-2 L-26,-5 L-17,-6 Z" fill="${C.lash}"/><path d="M-8,10 l-2,4 M0,11 l0,4 M8,10 l2,4" stroke="${C.lash}" stroke-width="1.3" stroke-linecap="round"/>`;
  const at = (x, inner, mirror) => `<g transform="translate(${x},238)${mirror ? ' scale(-1,1)' : ''}">${inner}</g>`;
  const pair = (l, r) => at(171, l) + at(229, r, true);
  const EYES = {
    open: () => pair(eyeOpen(), eyeOpen()),
    big: () => pair(eyeOpen(true), eyeOpen(true)),
    happy: () => pair(eyeHappy, eyeHappy),
    closed: () => pair(eyeClosed, eyeClosed),
    wink: () => pair(eyeOpen(), eyeHappy)
  };
  const brow = (o, i) => `<path d="M-16,${o} Q0,${Math.min(o, i) - 6} 16,${i} Q0,${Math.min(o, i) - 2.5} -16,${o + 2.6} Z" fill="${C.browC}" opacity=".9"/>`;
  const browPair = (o, i) => at(171, brow(o, i)) + at(229, brow(o, i), true);
  const BROWS = { normal: () => browPair(-35, -37), up: () => browPair(-42, -44), worried: () => browPair(-34, -45), focus: () => browPair(-41, -33) };

  /* ---------- bocche ---------- */
  const MOUTHS = {
    smile: `<path d="M188,289 Q200,299 212,289" stroke="${C.mouth}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    open: `<path d="M186,286 Q200,283 214,286 Q211,306 200,308 Q189,306 186,286 Z" fill="${C.mouth}"/><path d="M190,301 Q200,295 210,301 Q206,307 200,307.5 Q194,307 190,301 Z" fill="#f27f97"/><path d="M188,287 Q200,285 212,287 L211,290 Q200,288.5 189,290 Z" fill="#fff"/>`,
    o: `<ellipse cx="200" cy="293" rx="5.5" ry="6.5" fill="${C.mouth}"/><ellipse cx="200" cy="296" rx="3.5" ry="2.5" fill="#f27f97"/>`,
    flat: `<path d="M192,292 Q200,293.5 208,292" stroke="${C.mouth}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    wavy: `<path d="M188,293 Q194,287 200,293 Q206,299 212,293" stroke="${C.mouth}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    cat: `<path d="M187,289 Q193,297 200,289 Q207,297 213,289" stroke="${C.mouth}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    talk: `<path d="M192,289 Q200,288 208,289 Q206,298 200,299 Q194,298 192,289 Z" fill="${C.mouth}"/><path d="M195,295 Q200,293 205,295 Q203,298.5 200,298.8 Q197,298.5 195,295 Z" fill="#f27f97"/>`
  };

  /* ---------- effetti ---------- */
  const star = (x, y, s) => `<path transform="translate(${x},${y}) scale(${s})" d="M0,-14 Q2.5,-2.5 14,0 Q2.5,2.5 0,14 Q-2.5,2.5 -14,0 Q-2.5,-2.5 0,-14 Z" fill="url(#starG)" stroke="#f0b443" stroke-width="1.2"/>`;
  const FX = {
    sparkles: star(320, 118, 1.2) + star(88, 152, .9) + star(304, 196, .65) + star(110, 96, .5),
    sweat: `<path d="M270,166 C261,182 261,193 270,193 C279,193 279,182 270,166 Z" fill="#cdeeff" stroke="#6aaed6" stroke-width="2"/><path d="M267,180 q-2,6 1,9" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    heart: `<path transform="translate(308,128) scale(1.2)" d="M0,9 C-15,-3 -11,-17 0,-9 C11,-17 15,-3 0,9 Z" fill="#ff6f91" stroke="#d94a72" stroke-width="1.5"/><path transform="translate(330,168) scale(.6)" d="M0,9 C-15,-3 -11,-17 0,-9 C11,-17 15,-3 0,9 Z" fill="#ff9fb6"/>`,
    zzz: `<g font-family="M PLUS Rounded 1c, sans-serif" font-weight="800" fill="#8a6fa3"><text x="286" y="166" font-size="22">z</text><text x="302" y="140" font-size="30">Z</text><text x="324" y="108" font-size="38">Z</text></g>`
  };
  /* occhi, sopracciglia, bocca, rossore (0–3), effetto, occhiali */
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
    love: ['happy', 'up', 'cat', 3, 'heart'],
    pout: ['open', 'focus', 'wavy', 2, ''],
    shy: ['open', 'worried', 'smile', 3, '']
  };

  /* ---------- capelli ---------- */
  const strand = (ax, ay, tx, ty, w, b) => `M${ax - w},${ay} C${ax - w + b},${ay + (ty - ay) * .55} ${tx - w * .35},${ty - 24} ${tx},${ty} C${tx + w * .35},${ty - 26} ${ax + w + b},${ay + (ty - ay) * .55} ${ax + w},${ay} Z`;
  const BANGS = [[158, 134, 132, 240, 17, -12], [244, 134, 270, 242, 17, 12], [170, 122, 160, 216, 17, -6], [234, 122, 246, 214, 17, 8], [188, 120, 176, 228, 15, -2], [216, 120, 228, 226, 15, 4], [203, 118, 200, 238, 13, 0]];
  const bangs = BANGS.map(b => `<path d="${strand(...b)}" fill="url(#hairG)" stroke="${C.hairLine}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${b[0] + b[5] * .3},${b[1] + 30} Q${(b[0] + b[2]) / 2 + b[5] * .5},${(b[1] + b[3]) / 2 + 8} ${b[2] + (b[2] - b[0]) * .05},${b[3] - 18}" stroke="${C.hairShade}" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>`).join('');
  const bangShadow = BANGS.map(b => `<path d="${strand(...b)}" transform="translate(0,9)"/>`).join('');
  /* calotta: copre le radici della frangia, così le ciocche escono dalla massa dei capelli */
  const CROWN_OUT = 'M128,222 C116,140 152,76 200,74 C248,76 284,140 272,222';
  const crown = `<path d="${CROWN_OUT} C264,186 246,150 200,146 C154,150 136,186 128,222 Z" fill="url(#hairG)"/>
      <path d="${CROWN_OUT}" fill="none" stroke="${C.hairLine}" stroke-width="1.6"/>
      <path d="M200,82 C182,96 166,118 158,150 M200,82 C192,100 188,124 186,146 M200,82 C210,100 214,124 216,146 M200,82 C220,98 236,118 244,150" stroke="${C.hairShade}" stroke-width="1.8" fill="none" opacity=".55" stroke-linecap="round"/>`;
  const ring = (() => {
    let up = '', down = '';
    for (let i = 0; i <= 12; i++) {
      const x = 146 + i * 9, y = 126 + ((x - 200) / 54) ** 2 * 14;
      up += `${i ? 'L' : 'M'}${x},${y - 5 + (i % 2) * 2} `;
      down = `L${x},${y + (i % 2 ? 4 : 13)} ` + down;
    }
    return `<path d="${up}${down}Z" fill="${C.hairHi}" opacity=".75"/><path d="M152,112 Q200,94 248,112" stroke="#fff" stroke-width="6" fill="none" opacity=".25" stroke-linecap="round"/>`;
  })();
  const LOCK_L = 'M140,150 C124,200 122,262 127,322 C130,362 124,402 114,434 C132,414 143,382 147,342 C151,300 151,250 155,204 C157,182 153,162 140,150 Z';
  const mirror = d => d.replace(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g, (m, x, y) => `${400 - x},${y}`);
  const LOCK_R = mirror(LOCK_L);
  const flower = (x, y) => `<g transform="translate(${x},${y}) rotate(12)">${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a})" d="M0,-2 C-9,-6 -10,-17 -4,-21 L0,-17 L4,-21 C10,-17 9,-6 0,-2 Z" fill="url(#petalG)" stroke="#e97a9c" stroke-width="1.2"/>`).join('')}<circle r="4.5" fill="#ffd166" stroke="#e7a53a"/>${[0, 60, 120, 180, 240, 300].map(a => `<circle transform="rotate(${a}) translate(0,-6.5)" r="1.3" fill="#e7a53a"/>`).join('')}</g>`;

  /* ---------- vestiti ---------- */
  const TORSO = 'M64,600 C66,500 96,424 152,390 C168,380 180,372 186,364 L214,364 C220,372 232,380 248,390 C304,424 334,500 336,600 Z';
  const ARMS = '<path d="M64,600 C66,500 96,424 152,390 C124,430 110,490 106,600 Z M336,600 C334,500 304,424 248,390 C276,430 290,490 294,600 Z" fill="#000" opacity=".13"/>';
  const folds = c => `<path d="M150,470 C160,520 158,560 152,600 M250,470 C240,520 242,560 248,600 M106,520 C112,560 114,580 112,600 M294,520 C288,560 286,580 288,600" stroke="${c}" stroke-width="2" fill="none" opacity=".4" stroke-linecap="round"/>`;
  const COLLAR = 'M184,366 L200,452 L216,366 C240,376 268,394 296,420 L200,496 L104,420 C132,394 160,376 184,366 Z';
  const OUT = {
    divisa: () => `
      <path d="${TORSO}" fill="url(#uniG)" stroke="#24112e" stroke-width="2"/>${ARMS}${folds('#1d0d25')}
      <path d="M186,364 L200,440 L214,364 Z" fill="url(#skinG)"/><path d="M190,414 L200,440 L210,414 Z" fill="#3b2049"/>
      <path d="${COLLAR}" transform="translate(0,6)" fill="#000" opacity=".18"/>
      <path d="${COLLAR}" fill="url(#collarG)" stroke="#bfb0c6" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M116,422 L200,486 L284,422 M126,420 L200,477 L274,420" stroke="#17a090" stroke-width="2.6" fill="none"/>
      <g transform="translate(200,474)">
        <path d="M0,0 C-14,-20 -44,-22 -46,-2 C-47,16 -18,18 0,4 Z" fill="url(#ribbonG)" stroke="#0b5e56" stroke-width="1.5"/>
        <path d="M0,0 C14,-20 44,-22 46,-2 C47,16 18,18 0,4 Z" fill="url(#ribbonG)" stroke="#0b5e56" stroke-width="1.5"/>
        <path d="M-34,-6 C-26,-8 -16,-4 -8,0 M34,-6 C26,-8 16,-4 8,0" stroke="#0b5e56" stroke-width="1.4" fill="none" opacity=".6"/>
        <path d="M-6,6 C-12,26 -18,46 -24,64 L-12,58 L-6,70 C-2,48 0,28 0,8 Z M6,6 C12,26 18,46 24,64 L12,58 L6,70 C2,48 0,28 0,8 Z" fill="url(#ribbonG)" stroke="#0b5e56" stroke-width="1.4"/>
        <rect x="-8" y="-7" width="16" height="15" rx="5" fill="#139183" stroke="#0b5e56" stroke-width="1.4"/>
      </g>`,
    felpa: () => `
      <path d="${TORSO}" fill="url(#mintG)" stroke="#3a8a7b" stroke-width="2"/>${ARMS}${folds('#2f7a6c')}
      <path d="M136,386 C146,346 254,346 264,386 C244,410 156,410 136,386 Z" fill="#5db3a0" stroke="#3a8a7b" stroke-width="2"/>
      <path d="M156,384 C170,366 230,366 244,384 C228,396 172,396 156,384 Z" fill="#3f9886"/>
      <path d="M184,394 C182,420 184,446 182,470 M216,394 C218,420 216,446 218,470" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <rect x="177" y="466" width="10" height="16" rx="3" fill="#e9edf2" stroke="#a7b3bd"/><rect x="213" y="466" width="10" height="16" rx="3" fill="#e9edf2" stroke="#a7b3bd"/>
      <path d="M118,566 C160,548 240,548 282,566" stroke="#3a8a7b" stroke-width="2.5" fill="none" opacity=".7"/>
      <text x="203" y="538" text-anchor="middle" font-family="M PLUS Rounded 1c, sans-serif" font-size="44" font-weight="800" fill="#2f7a6c" opacity=".35">O(1)</text>
      <text x="200" y="535" text-anchor="middle" font-family="M PLUS Rounded 1c, sans-serif" font-size="44" font-weight="800" fill="#fff">O(1)</text>`,
    cardigan: () => `
      <path d="${TORSO}" fill="url(#creamG)" stroke="#b79a70" stroke-width="2"/>${ARMS}${folds('#a3865c')}
      <path d="M178,362 L200,600 L222,362 Q200,372 178,362 Z" fill="#fff" stroke="#d8d2d8" stroke-width="1.5"/>
      <path d="M186,364 L178,388 L198,380 Z M214,364 L222,388 L202,380 Z" fill="#fff" stroke="#cfc6cf" stroke-width="1.5"/>
      <path d="M178,364 L196,600 M222,364 L204,600" stroke="#b79a70" stroke-width="3"/>
      <path d="M172,380 L190,600 M228,380 L210,600" stroke="#d9c39f" stroke-width="5" opacity=".7"/>
      <path d="M200,394 L182,382 L184,406 Z M200,394 L218,382 L216,406 Z" fill="#d9425b" stroke="#a8283f" stroke-width="1.3"/><circle cx="200" cy="394" r="5.5" fill="#b8344b"/>
      ${[470, 522, 574].map(y => `<circle cx="${212 - (y - 470) * .04}" cy="${y}" r="5.5" fill="#b88d5a" stroke="#8a6438"/><circle cx="${210.5 - (y - 470) * .04}" cy="${y - 1.5}" r="1.6" fill="#f1d3a8"/>`).join('')}`,
    kimono: () => {
      let p = '';
      [[110, 470], [150, 540], [262, 450], [292, 540], [242, 586], [122, 586], [282, 494], [90, 540]].forEach(([x, y], i) => {
        p += `<g transform="translate(${x},${y}) rotate(${i * 23}) scale(.9)" opacity=".85">${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a})" d="M0,-2 C-6,-4 -7,-11 -3,-14 L0,-11 L3,-14 C7,-11 6,-4 0,-2 Z" fill="#ffd6dc"/>`).join('')}<circle r="2.4" fill="#f2c14e"/></g>`;
      });
      return `
      <path d="${TORSO}" fill="url(#redG)" stroke="#7d1d2a" stroke-width="2"/>${ARMS}${p}${folds('#6d1622')}
      <path d="M182,358 L200,420 L218,358 Z" fill="url(#skinG)"/>
      <path d="M176,360 L192,358 L222,452 L208,462 Z" fill="#fff6ec" stroke="#d9c7b5" stroke-width="1.3"/>
      <path d="M188,359 L192,358 L220,448 L216,452 Z" fill="#f4a7c0"/>
      <path d="M208,358 L224,360 L198,528 L178,528 Z" fill="#000" opacity=".18" transform="translate(4,3)"/>
      <path d="M208,358 L224,360 L198,528 L178,528 Z" fill="#fff6ec" stroke="#d9c7b5" stroke-width="1.3"/>
      <path d="M208,358 L213,358.5 L186,528 L180,528 Z" fill="#f4a7c0"/>
      <path d="M96,528 L304,528 L304,600 L96,600 Z" fill="url(#obiG)" stroke="#a6761b" stroke-width="1.5"/>
      <path d="M96,560 L304,560" stroke="#c9952c" stroke-width="7"/><path d="M96,560 L304,560" stroke="#ff8fab" stroke-width="2.5"/>
      <circle cx="200" cy="560" r="7" fill="#ff8fab" stroke="#c9566f"/>`;
    },
    toga: () => `
      <path d="${TORSO}" fill="url(#gownG)" stroke="#120e18" stroke-width="2"/>${ARMS}${folds('#000')}
      <path d="M178,362 L200,432 L222,362 Z" fill="#fff" stroke="#ddd" stroke-width="1.2"/>
      <path d="M160,372 C150,440 156,520 170,600 L146,600 C134,520 132,440 142,380 Z M240,372 C250,440 244,520 230,600 L254,600 C266,520 268,440 258,380 Z" fill="url(#goldG)" stroke="#a37a16" stroke-width="1.4"/>
      <path d="M150,410 L162,416 M146,450 L158,454 M248,410 L238,416 M252,450 L242,454" stroke="#fff3c4" stroke-width="2" opacity=".7"/>`
  };
  const HAT = `<g>
    <path d="M150,100 Q200,124 250,100 L250,74 L150,74 Z" fill="#1d1824" stroke="#0d0a12" stroke-width="1.5"/>
    <path d="M200,30 L308,66 L200,102 L92,66 Z" fill="url(#hatG)" stroke="#0d0a12" stroke-width="1.5"/>
    <circle cx="200" cy="66" r="5" fill="#e2b33c"/>
    <path d="M200,66 L290,72 L292,124" stroke="#e2b33c" stroke-width="3" fill="none"/><path d="M286,120 L298,120 L300,148 L284,148 Z" fill="#e2b33c"/></g>`;

  const DEFS = `<defs>
    <linearGradient id="hairG" gradientUnits="userSpaceOnUse" x1="0" y1="70" x2="0" y2="440"><stop offset="0" stop-color="#f9bccf"/><stop offset=".5" stop-color="#f2a0bd"/><stop offset="1" stop-color="#e386aa"/></linearGradient>
    <linearGradient id="hairBack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0a0bc"/><stop offset="1" stop-color="#d77aa0"/></linearGradient>
    <linearGradient id="skinG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4ec"/><stop offset="1" stop-color="#ffe4d6"/></linearGradient>
    <linearGradient id="irisG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#073f3c"/><stop offset=".4" stop-color="#0f8579"/><stop offset=".75" stop-color="#2cc2ad"/><stop offset="1" stop-color="#9af2df"/></linearGradient>
    <linearGradient id="lidG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1628" stop-opacity=".55"/><stop offset="1" stop-color="#2b1628" stop-opacity="0"/></linearGradient>
    <radialGradient id="blushG"><stop offset="0" stop-color="#ff8aa6" stop-opacity=".75"/><stop offset="1" stop-color="#ff8aa6" stop-opacity="0"/></radialGradient>
    <radialGradient id="starG"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffe08a"/></radialGradient>
    <linearGradient id="petalG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffc2d4"/></linearGradient>
    <linearGradient id="uniG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3470"/><stop offset="1" stop-color="#36193f"/></linearGradient>
    <linearGradient id="collarG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ebe3ef"/></linearGradient>
    <linearGradient id="ribbonG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34c9b7"/><stop offset="1" stop-color="#0f8173"/></linearGradient>
    <linearGradient id="mintG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6e8d8"/><stop offset="1" stop-color="#69c3ae"/></linearGradient>
    <linearGradient id="creamG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e7cb"/><stop offset="1" stop-color="#e2c79c"/></linearGradient>
    <linearGradient id="redG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0485a"/><stop offset="1" stop-color="#a92637"/></linearGradient>
    <linearGradient id="obiG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7d070"/><stop offset="1" stop-color="#dca43a"/></linearGradient>
    <linearGradient id="gownG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3145"/><stop offset="1" stop-color="#1c1724"/></linearGradient>
    <linearGradient id="goldG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c99a24"/><stop offset=".5" stop-color="#f3d06a"/><stop offset="1" stop-color="#c99a24"/></linearGradient>
    <linearGradient id="hatG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3346"/><stop offset="1" stop-color="#211c29"/></linearGradient>
    <linearGradient id="lensG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#bfe8ff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>
    <clipPath id="faceClip"><path d="M142,176 C140,214 146,252 162,280 C174,300 188,316 200,318 C212,316 226,300 238,280 C254,252 260,214 258,176 C256,128 232,100 200,100 C168,100 144,128 142,176 Z"/></clipPath>
    <clipPath id="eyeClip"><path d="${EYE}"/></clipPath>
  </defs>`;

  A.hanaSVG = outfit => `
  <svg viewBox="0 0 400 600" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${DEFS}
    <g class="h-body">
      <path d="M200,70 C126,68 94,136 98,236 C102,330 86,430 68,520 C62,560 64,600 70,600 L330,600 C336,600 338,560 332,520 C314,430 298,330 302,236 C306,136 274,68 200,70 Z" fill="url(#hairBack)" stroke="${C.hairLine}" stroke-width="1.8"/>
      <path d="M150,240 C148,330 138,430 128,600 L272,600 C262,430 252,330 250,240 Z" fill="${C.hairDeep}"/>
      <path d="M104,300 C100,380 92,460 84,560 M120,330 C116,420 110,500 104,600 M296,300 C300,380 308,460 316,560 M280,330 C284,420 290,500 296,600" stroke="${C.hairLine}" stroke-width="1.5" fill="none" opacity=".35"/>
      <path d="M182,292 L182,356 Q200,370 218,356 L218,292 Z" fill="url(#skinG)" stroke="${C.skinLine}" stroke-width="1.4"/>
      <path d="M182,300 Q200,338 218,300 L218,328 Q200,346 182,328 Z" fill="${C.skinShade}" opacity=".85"/>
      <g class="h-outfit">${(OUT[outfit] || OUT.divisa)()}</g>
    </g>
    <g class="h-head">
      <path d="M142,176 C140,214 146,252 162,280 C174,300 188,316 200,318 C212,316 226,300 238,280 C254,252 260,214 258,176 C256,128 232,100 200,100 C168,100 144,128 142,176 Z" fill="url(#skinG)" stroke="${C.skinLine}" stroke-width="1.6"/>
      <g clip-path="url(#faceClip)">
        <path d="M142,176 C140,214 146,252 162,280 C152,250 150,214 156,182 Z" fill="${C.skinShade}" opacity=".5"/>
        <g fill="${C.skinShade}" opacity=".75">${bangShadow}</g>
      </g>
      <g id="hBlush"></g>
      <g id="hEyes"></g>
      <path d="M200,265 Q203.5,270 200,273.5" stroke="#d48f7f" stroke-width="1.7" fill="none" stroke-linecap="round"/>
      <g id="hMouth"></g>
      ${outfit === 'toga' ? '' : `<path class="h-ahoge" d="M196,92 C186,50 206,28 228,32 C212,40 206,56 208,92 Z" fill="url(#hairG)" stroke="${C.hairLine}" stroke-width="1.5"/><path class="h-ahoge" d="M204,76 C200,56 210,44 222,40" stroke="${C.hairShade}" stroke-width="1.5" fill="none" opacity=".6"/>`}
      ${bangs}${crown}${ring}
      <path class="h-lockL" d="${LOCK_L}" fill="url(#hairG)" stroke="${C.hairLine}" stroke-width="1.6"/>
      <path class="h-lockL" d="M146,206 C140,256 140,306 136,356 C142,326 146,286 149,246 Z" fill="${C.hairShade}" opacity=".55"/>
      <path class="h-lockR" d="${LOCK_R}" fill="url(#hairG)" stroke="${C.hairLine}" stroke-width="1.6"/>
      <path class="h-lockR" d="${mirror('M146,206 C140,256 140,306 136,356 C142,326 146,286 149,246 Z')}" fill="${C.hairShade}" opacity=".55"/>
      ${outfit === 'toga' ? HAT : ''}
      ${flower(254, 138)}
      <g id="hBrows"></g>
      <g id="hGlasses"></g>
      <g id="hFx"></g>
    </g>
  </svg>`;

  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  A.Hana = {
    el: null, expr: 'normal', talkT: null, tmp: null,
    mount(el) { this.el = el; this.draw(); this.blinkLoop(); },
    draw() { if (!this.el) return; this.el.innerHTML = A.hanaSVG(this.tmp || A.S.outfit); this.set(this.expr, true); },
    /* vestito temporaneo per le scene della storia (null = torna al vestito scelto) */
    wear(o) { this.tmp = o || null; this.draw(); },
    set(name, force) {
      if (!EXPR[name]) name = 'normal';
      if (!this.el || (!force && name === this.expr)) { this.expr = name; return; }
      this.expr = name;
      const e = EXPR[name], q = id => this.el.querySelector('#' + id);
      q('hEyes').innerHTML = EYES[e[0]]();
      q('hBrows').innerHTML = BROWS[e[1]]();
      q('hMouth').innerHTML = MOUTHS[e[2]];
      const b = e[3];
      q('hBlush').innerHTML = b ? `<ellipse cx="156" cy="268" rx="${20 + b * 2}" ry="${10 + b}" fill="url(#blushG)" opacity="${0.45 + b * 0.18}"/><ellipse cx="244" cy="268" rx="${20 + b * 2}" ry="${10 + b}" fill="url(#blushG)" opacity="${0.45 + b * 0.18}"/>` +
        (b >= 2 ? `<path d="M146,268 l5,-7 M154,270 l5,-7 M162,271 l5,-7 M234,271 l5,-7 M242,270 l5,-7 M250,268 l5,-7" stroke="#f0668a" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>` : '') : '';
      q('hFx').innerHTML = e[4] ? FX[e[4]] : '';
      q('hGlasses').innerHTML = e[5] ? `<g stroke="#5b3448" stroke-width="2.8"><rect x="147" y="216" width="46" height="42" rx="13" fill="url(#lensG)"/><rect x="207" y="216" width="46" height="42" rx="13" fill="url(#lensG)"/><path d="M193,234 Q200,228 207,234 M147,230 L136,226 M253,230 L264,226" fill="none"/></g><path d="M154,224 L166,238 M214,224 L226,238" stroke="#fff" stroke-width="2.4" opacity=".6" stroke-linecap="round"/>` : '';
      this.el.dataset.expr = name;
    },
    /* bocca che si muove mentre Hana "parla" (durante l'effetto macchina da scrivere) */
    talk(on) {
      clearInterval(this.talkT); this.talkT = null;
      const m = this.el && this.el.querySelector('#hMouth');
      if (!m) return;
      const rest = MOUTHS[(EXPR[this.expr] || EXPR.normal)[2]];
      if (!on || reduceMotion()) { m.innerHTML = rest; return; }
      let open = false;
      this.talkT = setInterval(() => { open = !open; m.innerHTML = open ? MOUTHS.talk : rest; }, 120);
    },
    blinkLoop() {
      const go = () => {
        const g = this.el && this.el.querySelectorAll('.eye-open');
        if (g && g.length) { g.forEach(x => x.classList.add('blink')); setTimeout(() => g.forEach(x => x.classList.remove('blink')), 130); }
        setTimeout(go, 2500 + Math.random() * 3500);
      };
      setTimeout(go, 2000);
    },
    bounce() { if (!this.el) return; this.el.classList.remove('hop'); void this.el.offsetWidth; this.el.classList.add('hop'); }
  };

  /* ---------- scenari ---------- */
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stars = (n, x0, y0, w, h, seed) => { const r = rnd(seed); let s = ''; for (let i = 0; i < n; i++) { const big = r() > .9; s += big ? star((x0 + r() * w).toFixed(0), (y0 + r() * h).toFixed(0), .25 + r() * .15) : `<circle cx="${(x0 + r() * w).toFixed(0)}" cy="${(y0 + r() * h).toFixed(0)}" r="${(0.5 + r() * 1.3).toFixed(1)}" fill="#fff" opacity="${(0.35 + r() * 0.65).toFixed(2)}"/>`; } return s; };
  const books = (x0, x1, yBase, seed, cols) => {
    const r = rnd(seed); let s = '', x = x0;
    while (x < x1) {
      const w = 12 + r() * 16, h = 62 + r() * 30, c = cols[Math.floor(r() * cols.length)];
      if (r() > .9 && x + 40 < x1) { s += `<rect x="${x.toFixed(0)}" y="${(yBase - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="2" fill="${c}" transform="rotate(-14 ${x.toFixed(0)} ${yBase})"/>`; x += w + 14; continue; }
      s += `<rect x="${x.toFixed(0)}" y="${(yBase - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="2" fill="${c}"/><rect x="${(x + 2).toFixed(0)}" y="${(yBase - h + 4).toFixed(0)}" width="2.5" height="${(h - 8).toFixed(0)}" fill="#fff" opacity=".22"/><rect x="${x.toFixed(0)}" y="${(yBase - h * .72).toFixed(0)}" width="${w.toFixed(0)}" height="4" fill="#000" opacity=".18"/>`;
      x += w + 2;
    }
    return s;
  };
  const blossomTree = (x, y, s, seed) => {
    const r = rnd(seed); let bl = '';
    for (let i = 0; i < 70; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 120;
      const cx = x + Math.cos(a) * d * 1.35, cy = y - 150 + Math.sin(a) * d * .7, rr = 16 + r() * 22;
      bl += `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${rr.toFixed(0)}" fill="${['#ffc3d5', '#ffb0c7', '#ffd8e4', '#ff9fbb'][i % 4]}"/>`;
    }
    for (let i = 0; i < 30; i++) bl += `<circle cx="${(x - 140 + r() * 280).toFixed(0)}" cy="${(y - 230 + r() * 150).toFixed(0)}" r="${(3 + r() * 5).toFixed(1)}" fill="#fff" opacity=".7"/>`;
    return `<g transform="translate(${x},${y}) scale(${s}) translate(${-x},${-y})">
      <path d="M${x - 16},${y + 130} C${x - 10},${y + 40} ${x - 26},${y - 40} ${x - 50},${y - 110} L${x - 36},${y - 116} C${x - 10},${y - 60} ${x + 4},${y - 10} ${x + 8},${y + 20} C${x + 30},${y - 40} ${x + 70},${y - 90} ${x + 110},${y - 120} L${x + 118},${y - 108} C${x + 70},${y - 70} ${x + 30},${y - 10} ${x + 20},${y + 130} Z" fill="url(#trunkG)"/>
      ${bl}</g>`;
  };

  A.SCENE_SVG = {
    aula: () => {
      let planks = ''; for (let i = 0; i < 14; i++) planks += `<path d="M${i * 66},382 L${i * 66 - 90},500" stroke="#c48c6c" stroke-width="2" opacity=".45"/>`;
      const win = (x, w) => `<rect x="${x}" y="36" width="${w}" height="280" fill="none" stroke="#fff8f0" stroke-width="14"/><rect x="${x + 7}" y="43" width="${w - 14}" height="266" fill="none" stroke="#e3c0ac" stroke-width="2"/><path d="M${x + w / 2},36 V316 M${x},176 H${x + w}" stroke="#fff8f0" stroke-width="9"/>`;
      return `<defs>
        <linearGradient id="aWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe5d4"/><stop offset="1" stop-color="#f2c8b0"/></linearGradient>
        <linearGradient id="aSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8f8f"/><stop offset=".45" stop-color="#ffb38e"/><stop offset="1" stop-color="#ffe1b4"/></linearGradient>
        <radialGradient id="aSun"><stop offset="0" stop-color="#fff6d8"/><stop offset=".35" stop-color="#ffd9a0" stop-opacity=".8"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient>
        <linearGradient id="aBeam" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3d9" stop-opacity=".55"/><stop offset="1" stop-color="#fff3d9" stop-opacity="0"/></linearGradient>
        <linearGradient id="aBoard" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#33665a"/><stop offset="1" stop-color="#22473d"/></linearGradient>
        <linearGradient id="aWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c99267"/><stop offset="1" stop-color="#9a6843"/></linearGradient>
        <linearGradient id="aFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8b996"/><stop offset="1" stop-color="#cf9774"/></linearGradient>
        <linearGradient id="aCurt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ef8fab"/><stop offset=".5" stop-color="#fbc3d3"/><stop offset="1" stop-color="#ef8fab"/></linearGradient>
        <clipPath id="aWin"><rect x="430" y="36" width="160" height="280"/><rect x="600" y="36" width="170" height="280"/></clipPath>
      </defs>
      <rect width="800" height="500" fill="url(#aWall)"/>
      <rect y="322" width="800" height="60" fill="#efc0a3"/><rect y="318" width="800" height="6" fill="#d9a385"/>
      <rect y="382" width="800" height="118" fill="url(#aFloor)"/>${planks}
      <g clip-path="url(#aWin)">
        <rect x="430" y="36" width="340" height="280" fill="url(#aSky)"/>
        <circle cx="612" cy="250" r="150" fill="url(#aSun)"/><circle cx="612" cy="250" r="36" fill="#fff7df"/>
        <g fill="#ffd0c6" opacity=".9"><ellipse cx="500" cy="104" rx="64" ry="12"/><ellipse cx="540" cy="94" rx="40" ry="11"/><ellipse cx="702" cy="132" rx="74" ry="12"/><ellipse cx="660" cy="124" rx="36" ry="9"/></g>
        <path d="M430,280 L452,280 L452,246 L478,246 L478,268 L506,268 L506,226 L534,226 L534,262 L566,262 L566,236 L600,236 L600,272 L640,272 L640,240 L668,240 L668,258 L700,258 L700,220 L734,220 L734,262 L770,262 L770,320 L430,320 Z" fill="#f1a08f" opacity=".75"/>
        <path d="M430,300 L470,300 L470,276 L520,276 L520,292 L560,292 L560,268 L620,268 L620,296 L680,296 L680,280 L740,280 L740,300 L770,300 L770,320 L430,320 Z" fill="#d9837c"/>
      </g>
      ${win(430, 160)}${win(600, 170)}
      <rect x="420" y="314" width="360" height="12" rx="3" fill="#fff6ee"/>
      <path d="M404,24 C420,120 400,220 418,336 L388,336 C376,220 396,120 380,24 Z" fill="url(#aCurt)"/><path d="M394,40 C404,140 390,240 400,330" stroke="#e07a98" stroke-width="2" fill="none" opacity=".5"/>
      <rect x="378" y="18" width="412" height="10" rx="5" fill="#c99267"/>
      <polygon points="440,60 590,60 430,500 150,500" fill="url(#aBeam)" opacity=".55"/><polygon points="610,60 760,60 640,500 420,500" fill="url(#aBeam)" opacity=".35"/>
      <polygon points="230,420 420,420 380,500 160,500" fill="#ffeacb" opacity=".4"/>
      <rect x="26" y="66" width="340" height="196" rx="8" fill="url(#aWood)"/><rect x="38" y="78" width="316" height="172" rx="3" fill="url(#aBoard)"/>
      <g fill="#fff" opacity=".06"><ellipse cx="120" cy="140" rx="70" ry="30"/><ellipse cx="260" cy="200" rx="60" ry="24"/></g>
      <g font-family="Caveat, 'Comic Sans MS', cursive" font-weight="700" fill="#f4f1e6">
        <text x="52" y="118" font-size="28">T(n) = 2T(n/2) + n</text><text x="66" y="156" font-size="28">= Θ(n log n)</text>
        <text x="52" y="204" font-size="22" opacity=".9">BFS → coda</text><text x="52" y="232" font-size="22" opacity=".9">DFS → pila</text></g>
      <g stroke="#f4f1e6" stroke-width="2" fill="none" opacity=".9"><path d="M296,174 L274,202 M296,174 L318,202 M274,202 L262,232 M274,202 L286,232"/>
        <circle cx="296" cy="174" r="10" fill="#2a5549"/><circle cx="274" cy="202" r="10" fill="#2a5549"/><circle cx="318" cy="202" r="10" fill="#2a5549"/><circle cx="262" cy="232" r="9" fill="#2a5549"/><circle cx="286" cy="232" r="9" fill="#2a5549"/></g>
      <g font-family="Caveat, cursive" font-size="13" font-weight="700" fill="#f4f1e6" text-anchor="middle"><text x="296" y="178">8</text><text x="274" y="206">3</text><text x="318" y="206">10</text><text x="262" y="236">1</text><text x="286" y="236">6</text></g>
      <rect x="32" y="258" width="328" height="10" rx="3" fill="#9a6843"/><rect x="250" y="252" width="22" height="6" rx="3" fill="#fff"/><rect x="280" y="252" width="16" height="6" rx="3" fill="#ffd0dc"/><rect x="90" y="248" width="40" height="12" rx="3" fill="#5a4a5a"/>
      <path d="M0,446 L360,446 L380,470 L0,470 Z" fill="url(#aWood)"/><rect y="470" width="390" height="30" fill="#8a5a39"/>
      <rect x="40" y="410" width="90" height="16" rx="2" fill="#2f86d6"/><rect x="46" y="394" width="82" height="16" rx="2" fill="#e5588a"/><rect x="36" y="426" width="98" height="20" rx="2" fill="#f2c14e"/>
      <path d="M170,446 L176,410 L196,410 L202,446 Z" fill="#7fd3c1"/><path d="M180,410 L176,382 M186,410 L190,378 M192,410 L198,386" stroke="#5a4a5a" stroke-width="3"/>`;
    },
    biblio: () => {
      const cols = ['#c0392b', '#1aa596', '#e0a526', '#6b4f9c', '#2f6fb3', '#d9733a', '#43294f', '#7d8b3a'];
      return `<defs>
        <linearGradient id="bWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e4532"/><stop offset="1" stop-color="#4a2d20"/></linearGradient>
        <linearGradient id="bSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b6fc9"/><stop offset=".6" stop-color="#b58ac8"/><stop offset="1" stop-color="#f6b2b8"/></linearGradient>
        <radialGradient id="bLamp" cx=".2" cy=".8" r=".7"><stop offset="0" stop-color="#ffd98a" stop-opacity=".7"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
        <linearGradient id="bShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f9a6f"/><stop offset="1" stop-color="#1f5c40"/></linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#bWall)"/>
      <path d="M300,300 L300,120 A70,70 0 0 1 440,120 L440,300 Z" fill="url(#bSky)"/>${stars(14, 305, 60, 130, 90, 4)}
      <circle cx="400" cy="100" r="14" fill="#fff4d6"/>
      <path d="M300,300 L300,120 A70,70 0 0 1 440,120 L440,300 Z M370,50 V300 M300,190 H440" stroke="#3a2218" stroke-width="8" fill="none"/>
      <rect x="292" y="296" width="156" height="12" fill="#3a2218"/>
      ${[0, 1].map(side => { const x0 = side ? 460 : 0, x1 = side ? 800 : 290; return `<rect x="${x0}" y="30" width="${x1 - x0}" height="400" fill="#3b2318"/>${[130, 240, 350].map((y, i) => books(x0 + 14, x1 - 14, y, 7 + i + side * 5, cols) + `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="12" fill="#2a170f"/><rect x="${x0}" y="${y}" width="${x1 - x0}" height="3" fill="#7a4e36"/>`).join('')}<rect x="${x0}" y="30" width="12" height="400" fill="#2a170f"/><rect x="${x1 - 12}" y="30" width="12" height="400" fill="#2a170f"/>`; }).join('')}
      <g stroke="#9a6843" stroke-width="7" stroke-linecap="round"><path d="M200,40 L250,440 M240,40 L290,440"/>${[80, 140, 200, 260, 320, 380].map(y => `<path d="M${205 + (y - 40) * .125},${y} L${245 + (y - 40) * .125},${y}"/>`).join('')}</g>
      <rect y="430" width="800" height="70" fill="#2e1a12"/><ellipse cx="400" cy="470" rx="300" ry="24" fill="#8a3a4a" opacity=".6"/>
      <rect x="0" y="440" width="430" height="20" rx="3" fill="#7a4a30"/><rect x="0" y="460" width="430" height="40" fill="#4b2c1c"/>
      <rect width="800" height="500" fill="url(#bLamp)"/>
      <rect x="112" y="430" width="48" height="10" rx="3" fill="#c9a24a"/><rect x="132" y="392" width="6" height="40" fill="#c9a24a"/>
      <path d="M96,392 L174,392 L162,364 L108,364 Z" fill="url(#bShade)" stroke="#164330" stroke-width="2"/><ellipse cx="135" cy="394" rx="34" ry="5" fill="#fff1c0" opacity=".9"/>
      <rect x="230" y="422" width="110" height="18" rx="2" fill="#f4ecd8"/><path d="M285,422 L285,440" stroke="#c9b99a" stroke-width="2"/>
      ${stars(22, 60, 120, 500, 300, 9).replace(/fill="#fff"/g, 'fill="#ffe8b0"')}`;
    },
    camera: () => {
      let bulbs = '';
      for (let i = 0; i <= 12; i++) { const x = 10 + i * 35, y = 58 + Math.sin(i / 12 * Math.PI) * 34; bulbs += `<circle cx="${x}" cy="${y + 8}" r="11" fill="#ffd58a" opacity=".25"/><circle cx="${x}" cy="${y + 8}" r="4.5" fill="#ffe7b0"/>`; }
      let lights = ''; const r = rnd(21);
      for (let i = 0; i < 26; i++) lights += `<rect x="${(480 + r() * 270).toFixed(0)}" y="${(230 + r() * 60).toFixed(0)}" width="3" height="4" fill="#ffd98a" opacity="${(0.5 + r() * .5).toFixed(2)}"/>`;
      return `<defs>
        <linearGradient id="cWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2a55"/><stop offset="1" stop-color="#1d1b3a"/></linearGradient>
        <linearGradient id="cSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1238"/><stop offset="1" stop-color="#2f2f70"/></linearGradient>
        <radialGradient id="cMoon"><stop offset="0" stop-color="#fff6d0" stop-opacity=".8"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/></radialGradient>
        <radialGradient id="cLamp" cx=".42" cy=".66" r=".5"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".6"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>
        <linearGradient id="cScreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2b4a"/><stop offset="1" stop-color="#0f1a30"/></linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#cWall)"/>
      <rect x="470" y="40" width="290" height="270" fill="url(#cSky)"/>${stars(46, 470, 40, 290, 170, 11)}
      <circle cx="680" cy="110" r="70" fill="url(#cMoon)"/><circle cx="680" cy="110" r="30" fill="#fdf3c4"/><circle cx="694" cy="100" r="27" fill="#141b48"/>
      <path d="M470,250 L500,250 L500,224 L530,224 L530,244 L566,244 L566,210 L600,210 L600,240 L640,240 L640,220 L680,220 L680,236 L720,236 L720,206 L760,206 L760,310 L470,310 Z" fill="#141640"/>${lights}
      <g fill="none" stroke="#3e3b70" stroke-width="12"><rect x="470" y="40" width="290" height="270"/><path d="M615,40 V310"/></g>
      <path d="M452,30 C470,140 448,240 466,330 L436,330 C424,240 446,140 430,30 Z M778,30 C770,140 790,240 780,330 L800,330 L800,30 Z" fill="#6a4f9c"/>
      <path d="M0,58 Q210,130 440,58" stroke="#5a557e" stroke-width="2" fill="none"/>${bulbs}
      <rect x="40" y="130" width="110" height="150" rx="4" fill="#f4a7c0"/><rect x="48" y="138" width="94" height="134" fill="#ffd9e5"/>
      <text x="95" y="226" text-anchor="middle" font-family="M PLUS Rounded 1c, sans-serif" font-size="62" font-weight="800" fill="#45294f">Θ</text>
      <rect x="180" y="150" width="70" height="80" rx="3" fill="#fff" transform="rotate(6 215 190)"/><rect x="187" y="157" width="56" height="52" fill="#7fd3c1" transform="rotate(6 215 190)"/>
      <rect x="280" y="190" width="140" height="10" fill="#4a3a6a"/><path d="M300,190 C296,170 310,160 316,176 C320,160 336,166 330,190 Z" fill="#4fae6a"/><rect x="300" y="186" width="30" height="16" rx="3" fill="#d9733a"/>
      <rect x="350" y="160" width="14" height="30" fill="#e0a526"/><rect x="366" y="166" width="12" height="24" fill="#1aa596"/><rect x="380" y="156" width="16" height="34" fill="#e5588a"/>
      <rect y="370" width="800" height="130" fill="#262248"/>
      <rect x="0" y="350" width="450" height="20" rx="3" fill="#8a5a3c"/><rect x="0" y="370" width="450" height="12" fill="#5e3c27"/>
      <path d="M140,350 L130,268 L280,268 L270,350 Z" fill="#cfd5e0"/><rect x="138" y="274" width="134" height="72" fill="url(#cScreen)"/>
      ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${146 + (i % 2) * 10}" y="${282 + i * 10}" width="${40 + ((i * 37) % 60)}" height="4" rx="2" fill="${['#7fe3d3', '#f4a7c0', '#ffd166', '#9fb6ff'][i % 4]}" opacity=".85"/>`).join('')}
      <path d="M110,350 L300,350 L310,358 L100,358 Z" fill="#aab2c0"/><rect x="138" y="274" width="134" height="72" fill="#9fe8ff" opacity=".08"/>
      <rect x="330" y="320" width="34" height="30" rx="5" fill="#fff"/><path d="M364,326 q14,4 0,16" stroke="#fff" stroke-width="4" fill="none"/><path d="M340,314 q-6,-10 2,-20 M352,312 q-6,-10 2,-20" stroke="#fff" stroke-width="2" fill="none" opacity=".4"/>
      <ellipse cx="420" cy="350" rx="20" ry="5" fill="#cfd5e0"/><path d="M420,348 L408,282 L372,262" stroke="#cfd5e0" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="408" cy="282" r="5" fill="#aab2c0"/><path d="M384,244 L352,282 L392,276 Z" fill="#ffd37a" stroke="#d9a740" stroke-width="1.5"/><path d="M352,282 L392,276 L330,350 L300,350 Z" fill="#ffe7a8" opacity=".18"/>
      <rect width="800" height="500" fill="url(#cLamp)"/>`;
    },
    tempio: () => {
      let path = ''; for (let i = 0; i < 7; i++) { const y = 420 + i * 12, w = 60 + i * 30; path += `<rect x="${400 - w / 2}" y="${y}" width="${w}" height="9" rx="2" fill="#5a5070" opacity="${.5 + i * .06}"/>`; }
      const lantern = (x, y) => `<circle cx="${x}" cy="${y}" r="56" fill="url(#tGlow)"/><path d="M${x},${y - 46} L${x},${y - 30}" stroke="#2b2033" stroke-width="2"/><rect x="${x - 18}" y="${y - 30}" width="36" height="8" rx="2" fill="#2b2033"/><rect x="${x - 20}" y="${y - 22}" width="40" height="46" rx="16" fill="#ff7a3a"/><path d="M${x - 20},${y - 8} H${x + 20} M${x - 20},${y + 6} H${x + 20}" stroke="#c84a1e" stroke-width="1.5"/><rect x="${x - 18}" y="${y + 24}" width="36" height="7" rx="2" fill="#2b2033"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="16" font-weight="800" fill="#7a1d10">福</text>`;
      let snow = ''; const r = rnd(13); for (let i = 0; i < 60; i++) snow += `<circle cx="${(r() * 800).toFixed(0)}" cy="${(r() * 420).toFixed(0)}" r="${(1 + r() * 2.2).toFixed(1)}" fill="#fff" opacity="${(0.4 + r() * .5).toFixed(2)}"/>`;
      return `<defs>
        <linearGradient id="tSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#110f33"/><stop offset=".6" stop-color="#3a2b62"/><stop offset="1" stop-color="#7d4a7a"/></linearGradient>
        <radialGradient id="tGlow"><stop offset="0" stop-color="#ffb35c" stop-opacity=".75"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient>
        <radialGradient id="tMoon"><stop offset="0" stop-color="#fff1d0" stop-opacity=".7"/><stop offset="1" stop-color="#fff1d0" stop-opacity="0"/></radialGradient>
        <linearGradient id="tRed" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8302a"/><stop offset=".5" stop-color="#e5503f"/><stop offset="1" stop-color="#a82a24"/></linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#tSky)"/>${stars(80, 0, 0, 800, 260, 5)}
      <circle cx="620" cy="90" r="90" fill="url(#tMoon)"/><circle cx="620" cy="90" r="34" fill="#fff4d8"/>
      <path d="M0,330 L120,250 L220,310 L340,230 L470,320 L600,240 L800,330 L800,420 L0,420 Z" fill="#2c2452"/>
      <path d="M0,370 L160,320 L300,360 L460,310 L640,360 L800,320 L800,430 L0,430 Z" fill="#1f1a3d"/>
      <rect x="226" y="140" width="30" height="300" fill="url(#tRed)"/><rect x="544" y="140" width="30" height="300" fill="url(#tRed)"/>
      <rect x="218" y="424" width="46" height="16" fill="#2b2033"/><rect x="536" y="424" width="46" height="16" fill="#2b2033"/>
      <rect x="190" y="178" width="420" height="18" fill="url(#tRed)"/><rect x="366" y="140" width="68" height="40" rx="3" fill="#2b2033"/><rect x="372" y="146" width="56" height="28" fill="#e2b33c"/>
      <text x="400" y="167" text-anchor="middle" font-size="18" font-weight="800" fill="#2b2033">合格</text>
      <path d="M140,118 Q400,140 660,118 L668,140 Q400,162 132,140 Z" fill="url(#tRed)"/><path d="M126,104 Q400,128 674,104 L678,120 Q400,146 122,120 Z" fill="#2b2033"/>
      <path d="M226,214 Q400,250 574,214" stroke="#e8d7a8" stroke-width="7" fill="none"/>
      ${[280, 340, 400, 460, 520].map(x => `<path d="M${x},${224 + (1 - ((x - 400) / 174) ** 2) * 14} l-6,10 l8,0 l-6,12" stroke="#fff" stroke-width="3" fill="none"/>`).join('')}
      ${lantern(110, 250)}${lantern(690, 250)}
      <rect y="430" width="800" height="70" fill="#e9e6f3"/><path d="M0,430 Q400,414 800,430" fill="#fff"/>${path}
      ${snow}`;
    },
    sakura: () => {
      let fallen = ''; const r = rnd(17); for (let i = 0; i < 40; i++) { const x = (r() * 800).toFixed(0), y = (420 + r() * 80).toFixed(0); fallen += `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.4" fill="#ffb7cb" transform="rotate(${(r() * 180).toFixed(0)} ${x} ${y})"/>`; }
      return `<defs>
        <linearGradient id="kSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ee"/><stop offset="1" stop-color="#e8f7fb"/></linearGradient>
        <linearGradient id="trunkG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a3626"/><stop offset=".5" stop-color="#8a5a3c"/><stop offset="1" stop-color="#5a3626"/></linearGradient>
        <linearGradient id="kGrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b6dd8e"/><stop offset="1" stop-color="#86bd66"/></linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#kSky)"/>
      <g fill="#fff" opacity=".9"><ellipse cx="160" cy="70" rx="70" ry="18"/><ellipse cx="200" cy="58" rx="44" ry="16"/><ellipse cx="560" cy="90" rx="90" ry="16"/><ellipse cx="610" cy="80" rx="40" ry="14"/></g>
      <path d="M0,330 Q140,280 300,320 T620,300 T800,310 L800,500 L0,500 Z" fill="#cde8c2"/>
      ${blossomTree(690, 330, .7, 31)}
      <path d="M0,360 Q200,330 420,356 T800,350 L800,500 L0,500 Z" fill="url(#kGrass)"/>
      <path d="M260,500 C300,440 380,400 520,370 L560,372 C440,410 380,450 360,500 Z" fill="#f1e2c4"/>
      ${blossomTree(180, 360, 1, 7)}
      <rect x="40" y="410" width="150" height="10" rx="3" fill="#9a6843"/><rect x="40" y="394" width="150" height="8" rx="3" fill="#b9825a"/><rect x="52" y="420" width="8" height="30" fill="#6b4430"/><rect x="170" y="420" width="8" height="30" fill="#6b4430"/>
      ${fallen}`;
    }
  };
  A.drawScene = (el, over) => {
    const want = over || A.S.bg, id = want in A.SCENE_SVG ? want : 'aula';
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
      this.choices = opts.choices || null; this.onEnd = opts.onEnd || null; this.after = opts.after || null;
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
      this.box.classList.toggle('more', this.q.length > 0 || !!this.after);
      clearInterval(this.timer);
      if (reduceMotion()) { this.text.textContent = this.full; this.done(); return; }
      let i = 0; this.typing = true; this.text.textContent = '';
      A.Hana.talk(true);
      this.timer = setInterval(() => {
        i += 2; this.text.textContent = this.full.slice(0, i);
        if (i >= this.full.length) this.done();
      }, 28);
    },
    done() {
      clearInterval(this.timer); this.typing = false; this.text.textContent = this.full;
      A.Hana.talk(false);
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
      else if (this.after && !this.choices) { const f = this.after; this.after = null; this.box.classList.remove('more'); f(); }
    }
  };
})();
