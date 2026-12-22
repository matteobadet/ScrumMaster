// Decor « le camp de l'equipe », genere avec le moteur low-poly de la vitrine.
// La scene est rendue en calques : ce qui bouge est isole du decor fixe.

import { Scene, band, cloud, dome, fan, fbm, lupin, mountainRange, mulberry, pine } from './lowpoly';
import type { Peak, Poly, Vec } from './lowpoly';

const W = 1440;
const H = 800;

export interface Layer {
  id: string;
  className: string;
  svg: string;
}

const stops = (c: string[]) =>
  c.map((col, i) => `<stop offset="${(i / (c.length - 1)).toFixed(2)}" stop-color="${col}"/>`).join('');
const linear = (id: string, c: string[]) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops(c)}</linearGradient>`;
const fade = (id: string, col: string) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset="1" stop-color="${col}" stop-opacity="0.75"/></linearGradient>`;
const glow = (id: string, col: string, op: number) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="0.45" stop-color="${col}" stop-opacity="${op * 0.38}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;

function sky() {
  return `<defs>${linear('scSkyD', ['#5f9bc9', '#9cc3cf', '#f1d9bd', '#ffc58f'])}${linear('scSkyN', ['#080d24', '#14224a', '#2d3566', '#6b4a70'])}${fade('scHazeD', '#ffe2bd')}${fade('scHazeN', '#54517f')}${glow('scSun', '#ffe6ac', 1)}${glow('scMoon', '#e9ecff', 0.55)}${glow('scFire', '#ffb347', 1)}${glow('scLamp', '#ffc766', 0.95)}</defs>
<rect width="${W}" height="${H}" fill="url(#scSkyD)"/><rect class="dn-night" width="${W}" height="${H}" fill="url(#scSkyN)"/>`;
}

const haze = (y: number, h: number, o = 1) =>
  `<g opacity="${o}"><rect class="dn-day" x="0" y="${y}" width="${W}" height="${h}" fill="url(#scHazeD)"/><rect class="dn-night" x="0" y="${y}" width="${W}" height="${h}" fill="url(#scHazeN)"/></g>`;

function sunAndMoon() {
  return `<g class="dn-day"><circle cx="760" cy="300" r="220" fill="url(#scSun)"/><circle cx="760" cy="300" r="50" fill="#fff0cc"/></g>
<g class="dn-night"><circle cx="1270" cy="112" r="115" fill="url(#scMoon)"/><circle cx="1270" cy="112" r="30" fill="#f3efe2"/><circle cx="1261" cy="105" r="6" fill="#dcd7c9"/><circle cx="1280" cy="119" r="4" fill="#dcd7c9"/></g>`;
}

function stars() {
  const r = mulberry(17);
  let still = '';
  let twinkle = '';
  for (let i = 0; i < 110; i++) {
    const x = (r() * W).toFixed(0);
    const y = (r() * 320).toFixed(0);
    const rad = (0.6 + r() * 1.4).toFixed(1);
    if (i % 4 === 0) twinkle += `<circle class="tw" style="animation-delay:-${(r() * 4).toFixed(2)}s" cx="${x}" cy="${y}" r="${rad}" fill="#f4f1ff"/>`;
    else still += `<circle cx="${x}" cy="${y}" r="${rad}" fill="#f4f1ff" opacity="0.85"/>`;
  }
  return { still: `<g class="dn-night">${still}</g>`, twinkle: `<g class="dn-night">${twinkle}</g>` };
}

function snow(polys: Poly[], peaks: Peak[], base: number, seed: number): Poly[] {
  return polys.map((p) => {
    const cx = (p.pts[0][0] + p.pts[1][0] + p.pts[2][0]) / 3;
    const cy = (p.pts[0][1] + p.pts[1][1] + p.pts[2][1]) / 3;
    const capped = peaks.some(
      (k) => Math.abs(cx - k.x) < 100 && cy < base - k.h + k.h * 0.2 + (fbm(cx / 34, k.x / 90, seed) - 0.5) * k.h * 0.18,
    );
    return capped ? { ...p, mat: 'q' } : p;
  });
}

function quad(a: Vec, b: Vec, c: Vec, d: Vec, mat: string, s: number, al = 0.6): Poly[] {
  const m: Vec = [(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4];
  return [
    { pts: [a, b, m], mat, s: s + 0.08, a: al },
    { pts: [b, c, m], mat, s: s - 0.05, a: al },
    { pts: [c, d, m], mat, s: s - 0.09, a: al },
    { pts: [d, a, m], mat, s: s + 0.02, a: al },
  ];
}

const shadow = (x: number, y: number, rx: number, ry: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#10142e" opacity="0.3"/>`;

// tente canadienne
function tent(S: Scene, x: number, base: number, w: number, h: number, mat: string) {
  const F: Vec = [x, base - h];
  const FL: Vec = [x - w / 2, base];
  const FR: Vec = [x + w / 2, base];
  const B: Vec = [x + w * 0.5, base - h * 0.9];
  const BR: Vec = [x + w * 0.98, base - 6];
  S.raw(shadow(x + w * 0.25, base + 3, w * 0.85, h * 0.09));
  S.polys([
    { pts: [F, B, FR], mat, s: 0.34, a: 1 },
    { pts: [B, BR, FR], mat, s: 0.24, a: 0.4 },
    { pts: [F, FL, FR], mat, s: 0.82, a: 1 },
    { pts: [[x, base - h * 0.62], [x - w * 0.17, base], [x + w * 0.17, base]], mat: 'k', s: 0.5, a: 0 },
  ]);
}

// ---- les gens ----

type Shirt = [string, string];
const SKIN = '#e8b08a';
const head = (hair: string, skin = SKIN) =>
  `<polygon points="-9,-80 0,-92 10,-80 6,-71 -5,-71" fill="${skin}"/><polygon points="-11,-82 0,-97 12,-83 9,-88 -3,-84" fill="${hair}"/>`;
const arm = (d: string, skin = SKIN) => `<path d="${d}" fill="none" stroke="${skin}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`;

function standing(x: number, y: number, k: number, shirt: Shirt, hair: string, arms: string, extra = '', skin = SKIN) {
  return `${shadow(x, y + 2, 22 * k, 5 * k)}<g class="prop" transform="translate(${x} ${y}) scale(${k})">
<polygon points="-10,0 -12,-30 -2,-30 -3,0" fill="#3f4a66"/><polygon points="3,0 2,-30 12,-30 10,0" fill="#2f3850"/>
<polygon points="-15,-30 -12,-66 0,-72 0,-30" fill="${shirt[0]}"/><polygon points="0,-30 0,-72 12,-66 15,-30" fill="${shirt[1]}"/>
${head(hair, skin)}${arms}${extra}</g>`;
}

// assis sur une buche, tourne vers la droite (dir = 1) ou la gauche (-1)
function sitting(x: number, y: number, k: number, dir: 1 | -1, shirt: Shirt, hair: string, skin = SKIN) {
  return `${shadow(x + 8 * dir, y + 2, 38 * k, 6 * k)}<g class="prop" transform="translate(${x} ${y}) scale(${k * dir} ${k})">
<polygon points="-26,0 -28,-20 14,-20 16,0" fill="#8a5a36"/><ellipse cx="-27" cy="-10" rx="6" ry="10" fill="#d29a66"/>
<path d="M-4 -22L20 -24L22 0" fill="none" stroke="#3f4a66" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
<polygon points="-15,-22 -12,-56 0,-62 0,-22" fill="${shirt[0]}"/><polygon points="0,-22 0,-62 11,-56 12,-22" fill="${shirt[1]}"/>
<g transform="translate(0 10)">${head(hair, skin)}</g>
${arm('M2 -50L12 -36L24 -40', skin)}<rect x="22" y="-48" width="10" height="11" rx="2" fill="#f4efe4"/><path d="M32 -46q6 3 0 7" fill="none" stroke="#f4efe4" stroke-width="2"/></g>`;
}

const note = (x: number, y: number, c: string, r = 0) =>
  `<rect x="${x}" y="${y}" width="23" height="20" rx="1.5" fill="${c}" transform="rotate(${r} ${x + 11} ${y + 10})"/><path d="M${x + 4} ${y + 7}h15M${x + 4} ${y + 12}h10" stroke="#4a4220" stroke-width="1.4" opacity="0.45" transform="rotate(${r} ${x + 11} ${y + 10})"/>`;

// le grand tableau sur chevalet, avec ses trois colonnes de notes
function board(x: number, y: number) {
  const colors = ['#ffe066', '#ff9fb2', '#9ad0ff'];
  const r = mulberry(73);
  let notes = '';
  const counts = [4, 3, 3];
  for (let c = 0; c < 3; c++) {
    const cx = x + 18 + c * 94;
    notes += `<rect x="${cx}" y="${y + 14}" width="68" height="7" rx="3" fill="${['#4fae7c', '#e2685a', '#4d86c8'][c]}"/>`;
    for (let i = 0; i < counts[c]; i++) notes += note(cx + (i % 2) * 40 + r() * 5, y + 30 + Math.floor(i / 2) * 29 + r() * 4 + (i % 2) * 8, colors[(c + (i > 2 ? 1 : 0)) % 3], (r() - 0.5) * 10);
  }
  return `<g class="prop"><path d="M${x + 30} ${y + 140}L${x + 6} ${y + 232}M${x + 270} ${y + 140}L${x + 294} ${y + 232}M${x + 150} ${y + 140}V${y + 215}" stroke="#6b4329" stroke-width="9" stroke-linecap="round"/>
<rect x="${x - 8}" y="${y - 8}" width="316" height="160" rx="10" fill="#a8703f"/><rect x="${x}" y="${y}" width="300" height="144" rx="5" fill="#fbf6ea"/>
<path d="M${x + 100} ${y + 8}v128M${x + 200} ${y + 8}v128" stroke="#d8cdb8" stroke-width="2"/>${notes}</g>`;
}

// bache tendue entre deux mats
function tarp(x: number, y: number, w: number) {
  const l = x - w / 2;
  const n = 8;
  let cloth = '';
  for (let i = 0; i < n; i++) {
    const a = l + (i / n) * w;
    const b = l + ((i + 1) / n) * w;
    const sag = (t: number) => Math.sin(t * Math.PI) * 22;
    const c = i % 2 ? '#efe0bd' : '#2f8a7c';
    cloth += `<polygon points="${a},${(y + sag(i / n)).toFixed(0)} ${b},${(y + sag((i + 1) / n)).toFixed(0)} ${b},${(y + 34 + sag((i + 1) / n)).toFixed(0)} ${a},${(y + 34 + sag(i / n)).toFixed(0)}" fill="${c}"/><polygon points="${a},${(y + 33 + sag(i / n)).toFixed(0)} ${b},${(y + 33 + sag((i + 1) / n)).toFixed(0)} ${(a + b) / 2},${(y + 52 + sag((i + 0.5) / n)).toFixed(0)}" fill="${c}"/>`;
  }
  return `<g class="prop"><path d="M${l} ${y}L${l - 70} ${y + 280}M${l + w} ${y}L${l + w + 70} ${y + 280}" stroke="#4a3b52" stroke-width="1.6" opacity="0.6"/>
<rect x="${l - 5}" y="${y - 14}" width="10" height="300" fill="#6b4329"/><rect x="${l + w - 5}" y="${y - 14}" width="10" height="300" fill="#5b3a22"/>${cloth}
<circle cx="${l}" cy="${y - 16}" r="7" fill="#f2b84b"/><circle cx="${l + w}" cy="${y - 16}" r="7" fill="#f2b84b"/></g>`;
}

const lantern = (x: number, y: number) =>
  `<circle class="dn-night" cx="${x}" cy="${y + 8}" r="40" fill="url(#scLamp)"/><path d="M${x} ${y - 8}v8" stroke="#3b2a3a" stroke-width="1.5"/><rect x="${x - 6}" y="${y}" width="12" height="16" rx="3" class="lamp"/><path d="M${x - 7} ${y}h14M${x - 7} ${y + 16}h14" stroke="#4a2f1c" stroke-width="3"/>`;

function garland(x0: number, y0: number, x1: number, y1: number, sag: number, n: number) {
  let s = `<path d="M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2} ${x1} ${y1}" fill="none" stroke="#3b2a3a" stroke-width="1.6"/>`;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag;
    if (i % 3 === 0) s += lantern(Math.round(x), Math.round(y) + 4);
    else s += `<polygon class="prop" points="${x - 7},${y} ${x + 7},${y} ${x},${y + 17}" fill="${['#e2685a', '#f4b63f', '#3f9d94'][i % 3]}"/>`;
  }
  return s;
}

function smoke(x: number, y: number) {
  const r = mulberry(67);
  let s = '';
  for (let i = 0; i < 6; i++) {
    let g = '';
    for (const [dx, dy, rad] of [[-6, 2, 8], [3, -3, 10], [9, 3, 7]] as const) {
      const pts = Array.from({ length: 10 }, (_, k) => {
        const t = (k / 10) * Math.PI * 2;
        const q = rad * (0.85 + r() * 0.3);
        return `${(x + dx + Math.cos(t) * q).toFixed(1)},${(y + dy + Math.sin(t) * q).toFixed(1)}`;
      });
      g += `<polygon points="${pts.join(' ')}"/>`;
    }
    s += `<g class="puff" style="animation-delay:-${(i * 1.4).toFixed(1)}s">${g}</g>`;
  }
  return s;
}

let cache: { layers: Layer[]; css: string } | null = null;

export function buildCamp() {
  if (cache) return cache;
  const scenes: { id: string; className: string; S: Scene }[] = [];
  const layer = (id: string, className = '') => {
    const S = new Scene();
    scenes.push({ id, className, S });
    return S;
  };
  const st = stars();

  const back = layer('ciel');
  back.raw(sky());
  back.raw(st.still);
  back.raw(sunAndMoon());
  layer('etoiles', 'sc-twinkle').raw(st.twinkle);

  layer('nuages', 'sc-drift').polys([
    ...cloud([{ x: 620, y: 140, r: 24 }, { x: 662, y: 124, r: 36 }, { x: 712, y: 140, r: 26 }], 160, 41),
    ...cloud([{ x: 1060, y: 208, r: 20 }, { x: 1096, y: 194, r: 30 }, { x: 1136, y: 208, r: 22 }], 224, 42),
  ]);

  const M = layer('montagnes');
  const peaks: Peak[] = [
    { x: 80, h: 300, k: 0.95 },
    { x: 340, h: 250, k: 1.2 },
    { x: 540, h: 320, k: 1.05 },
    { x: 900, h: 270, k: 1.15 },
    { x: 1090, h: 370, k: 1.05 },
    { x: 1200, h: 280, k: 1.5 },
    { x: 1400, h: 320, k: 1.0 },
  ];
  const far = mountainRange({ x0: -40, x1: 1480, base: 570, peaks, jag: 26, seed: 1021, mat: 'f', step: 46, noise: 14 });
  M.polys(snow(far.polys, peaks.filter((p) => p.h >= 300), 570, 43));
  M.raw(haze(360, 210));

  // la foret qui entoure la clairiere
  const V = layer('foret');
  const forest = (n: number, x0: number, x1: number, top: (x: number) => number, h: number, seed: number, mat: string) => {
    const r = mulberry(seed);
    Array.from({ length: n }, (_, i) => {
      const x = x0 + r() * (x1 - x0);
      return { x, base: top(x) + 5 + r() * 18, h: h * (0.6 + r() * 0.8), i };
    })
      .sort((a, b) => a.base - b.base)
      .forEach((t) => V.polys(pine(t.x, t.base, t.h, t.h * 0.27, seed + t.i, mat, 3)));
  };
  const h1 = (x: number) => 524 - 22 * Math.sin(x / 170 + 2) - 8 * Math.sin(x / 59);
  V.polys(band({ top: h1, x0: -20, x1: 1460, bottom: 640, step: 28, seed: 1031, mat: 'i', depth: 9, rim: 40 }));
  forest(130, -10, 1450, h1, 42, 1040, 'u');
  const h2 = (x: number) => 588 - 40 * Math.exp(-(((x - 80) / 260) ** 2)) - 36 * Math.exp(-(((x - 1420) / 200) ** 2)) + 6 * Math.sin(x / 90);
  V.polys(band({ top: h2, x0: -20, x1: 1460, bottom: 812, step: 36, seed: 1051, mat: 'g', depth: 13, noise: 34, rim: 130 }));
  forest(22, -10, 520, h2, 92, 1060, 't');
  forest(9, 1340, 1450, h2, 104, 1090, 't');

  // tentes au fond de la clairiere
  tent(V, 720, 622, 110, 82, 'n');
  tent(V, 1352, 636, 118, 88, 'n');

  // terre battue autour du tableau
  V.raw(`<ellipse cx="1030" cy="708" rx="330" ry="72" fill="#b98a5a" class="soil"/>`);

  // la bache, le tableau et les guirlandes
  V.raw(tarp(1018, 396, 390));
  V.raw(shadow(1018, 680, 190, 14));
  V.raw(board(868, 450));

  const L = layer('guirlandes');
  L.raw(garland(823, 392, 640, 452, 30, 9) + garland(1213, 392, 1392, 446, 30, 9));
  L.raw(lantern(870, 452) + lantern(1166, 452));

  // l'equipe
  const T = layer('equipe');
  // debout a gauche : montre une note du doigt
  T.raw(standing(846, 708, 1.22, ['#e2854a', '#b9622f'], '#3b2418', arm('M12 -62L28 -58L42 -70') + arm('M-12 -62L-19 -44L-12 -34')));
  // a droite : tient son bloc de notes
  T.raw(standing(1196, 712, 1.2, ['#5aa06a', '#3e7a4e'], '#2a1a28', arm('M-12 -62L-22 -46L-8 -44', '#b57b55') + arm('M12 -62L20 -46L6 -42', '#b57b55'), '<rect x="-12" y="-52" width="20" height="16" rx="1.5" fill="#ffe066"/>', '#b57b55'));
  T.raw(sitting(742, 752, 1.15, 1, ['#4d86c8', '#355f96'], '#c9772f'));
  T.raw(sitting(1290, 750, 1.15, -1, ['#c65d8a', '#98406a'], '#6b4329', '#f0c4a0'));

  // celle qui colle un post-it, vue de dos, bras qui bouge
  const Pz = layer('colle');
  Pz.raw(standing(1006, 716, 1.2, ['#8b6fc4', '#674fa0'], '#4a2f1c', arm('M-12 -62L-20 -44L-12 -36'), '<polygon points="-11,-82 0,-97 12,-83 10,-72 -9,-72" fill="#4a2f1c"/>'));
  layer('bras', 'sc-arm').raw(`<g transform="translate(1020 642)"><g class="arm prop"><path d="M0 0L20 -18L24 -46" fill="none" stroke="#e8b08a" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="14" y="-66" width="23" height="20" rx="1.5" fill="#ffe066"/></g></g>`);

  // table basse partagee et feu de camp
  const F = layer('premier-plan');
  F.raw(shadow(988, 778, 112, 10));
  F.polys([...quad([892, 742], [1084, 740], [1092, 756], [884, 758], 'w', 0.92, 1), ...quad([884, 758], [1092, 756], [1090, 766], [886, 768], 'w', 0.55)]);
  F.raw(`<g class="prop"><path d="M904 768l-8 18M1072 766l8 18M950 768v14M1028 766v14" stroke="#5b3a22" stroke-width="7" stroke-linecap="round"/>
<rect x="918" y="730" width="13" height="15" rx="2" fill="#e2685a"/><rect x="940" y="732" width="13" height="15" rx="2" fill="#f4efe4"/><rect x="1046" y="729" width="13" height="15" rx="2" fill="#3f9d94"/>
<polygon points="972,744 1008,743 1012,732 976,733" fill="#ffe066"/><polygon points="996,748 1026,747 1030,738 1000,739" fill="#ff9fb2"/><ellipse cx="1072" cy="744" rx="0" ry="0"/><path d="M962 744l20 -12" stroke="#4a3b52" stroke-width="4"/></g>`);
  F.raw(`<ellipse cx="640" cy="752" rx="130" ry="36" fill="url(#scFire)" opacity="0.4"/><ellipse class="dn-night" cx="640" cy="742" rx="250" ry="110" fill="url(#scFire)" opacity="0.5"/>`);
  for (let i = 0; i < 8; i++) {
    const t = (i / 8) * Math.PI * 2;
    F.polys(dome({ cx: 640 + Math.cos(t) * 44, base: 762 + Math.sin(t) * 12, w: 12, h: 9, seed: 1100 + i, mat: 's', step: 7 }));
  }
  F.polys([...quad([604, 758], [670, 740], [674, 748], [608, 766], 'w', 0.55, 0), ...quad([608, 742], [676, 758], [672, 766], [604, 750], 'w', 0.35, 0)]);

  layer('feu', 'sc-fire').raw(
    `<g transform="translate(640 752)"><path class="flame f1" d="M-22 0C-28 -20 -14 -26 -13 -46C-3 -32 3 -40 5 -62C16 -42 23 -36 19 -20C25 -24 28 -12 24 0Z" fill="#f2561f"/><path class="flame f2" d="M-14 0C-18 -14 -5 -20 -3 -38C5 -22 16 -24 14 0Z" fill="#ff9a2b"/><path class="flame f3" d="M-7 0C-9 -9 0 -13 1 -23C8 -13 10 -9 8 0Z" fill="#ffd966"/></g>`,
  );
  layer('fumee', 'sc-smoke').raw(smoke(645, 674));

  layer('oiseaux', 'sc-birds').raw(
    `<g class="dn-day" fill="none" stroke="#33405f" stroke-width="2.2" stroke-linecap="round"><path d="M880 210q9-9 18 0q9-9 18 0"/><path d="M932 188q7-7 14 0q7-7 14 0"/><path d="M850 244q5-5 10 0q5-5 10 0"/></g>`,
  );

  // herbes, fleurs et grands sapins
  const P = layer('herbes');
  const r = mulberry(1111);
  for (let i = 0; i < 30; i++) {
    const x = i < 15 ? r() * 520 : 1130 + r() * 310;
    P.polys(fan(x, 772 + r() * 34, 4, 16 + r() * 22, 1.7, 3, 'e', 1120 + i));
  }
  for (let i = 0; i < 40; i++) {
    const x = r() * 1440;
    if (x > 570 && x < 1150) continue;
    P.raw(`<circle cx="${x.toFixed(0)}" cy="${(700 + r() * 90).toFixed(0)}" r="${(2.2 + r() * 1.6).toFixed(1)}" fill="${i % 3 ? '#fbf3e4' : '#f6b93f'}"/>`);
  }
  for (let i = 0; i < 4; i++) P.polys(lupin(1352 + i * 26 + r() * 10, 808, 70 + r() * 50, 1160 + i));
  P.polys(fan(470, 816, 6, 90, 2.0, 10, 'o', 1171));
  P.polys(fan(1220, 818, 5, 76, 1.9, 9, 'o', 1172));
  P.polys(pine(40, 808, 350, 82, 1181, 't', 6));
  P.polys(pine(124, 820, 210, 54, 1182, 't', 5));
  P.polys(pine(1414, 808, 300, 74, 1183, 't', 6));

  const css = scenes.map((s) => s.S.css()).join('');
  cache = { layers: scenes.map(({ id, className, S }) => ({ id, className, svg: S.svg() })), css };
  return cache;
}
