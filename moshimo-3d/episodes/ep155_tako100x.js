// ep155_tako100x (pop / arm C 身近な物が一発で巨大化): もしも凧が一発で100倍になったら？
// 型は sp_geppu2x / ep153。台本・数字・小道具は自作。
// 前提（試算・仮定）: 角凧 縦60cm×横45cm・重さ100g・糸50m、風速5m/s・揚力係数0.75
//   引く力 ½×1.2×5²×0.27×0.75=3.0N≒300g。100倍：縦60m（1階3m→20階）、面積×1万=2,700㎡÷260.8㎡=テニスコート10面
//   引く力×1万=3t=車1.5t×2、紙と竹の厚さは同じ（仮定）→重さ×1万=1t、余り2t÷60kg=33人
//   踏ん張れる力30kg（仮定）→3t は100倍、風2倍→力4倍=12t=ゾウ6t×2
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep155_tako100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#cfe9ff', '#f2f9ff', '#d0372d'];
const SKIN = '#ffd3ad';
const PAPER = M('#fff6e0', 0.8), KRED = M('#e0362c', 0.6), KBLU = M('#2f5fb8', 0.6), STICK = M('#c9a46a', 0.7), STR = M('#f4f4f4', 0.5),
  GRAY = M('#9aa3ad', 0.8), GRAYD = M('#7f8892', 0.8), BLK = M('#222222', 0.4), WHITE = M('#ffffff', 0.5);
const Y1 = new THREE.Vector3(0, 1, 0);

// kite: unit height 1.0 (=60cm), width 0.75, origin at the center, faces +z
function kite() { const g = G();
  rbox(0.75, 1.0, 0.02, 0.008, PAPER, 0, 0, 0, g);
  for (const [w, h, x, y] of [[0.77, 0.05, 0, 0.49], [0.77, 0.05, 0, -0.49], [0.05, 1.0, 0.37, 0], [0.05, 1.0, -0.37, 0]]) rbox(w, h, 0.025, 0.006, KBLU, x, y, 0.002, g);
  const c = cyl(0.24, 0.24, 0.012, KRED, 0, 0.04, 0.014, g); c.rotation.x = Math.PI / 2;
  for (const [a] of [[0.64], [-0.64]]) { const s = rbox(0.022, 1.24, 0.02, 0.006, STICK, 0, 0, -0.02, g); s.rotation.z = a; }
  rbox(0.75, 0.022, 0.02, 0.006, STICK, 0, 0.25, -0.02, g);
  for (const sx of [-0.3, 0.3]) { const tl = cyl(0.008, 0.008, 1.05, STR, sx, -1.0, 0, g); for (let i = 0; i < 6; i++) { const b = rbox(0.09, 0.05, 0.01, 0.004, i % 2 ? KRED : KBLU, sx, -0.6 - i * 0.16, 0.005, g); b.rotation.z = (i % 2 ? 0.25 : -0.25); } }
  return g; }
function car() { const g = G(); rbox(1.0, 0.3, 0.5, 0.08, '#ff7a3d', 0, 0.3, 0, g); rbox(0.55, 0.26, 0.46, 0.08, '#ff9a66', -0.05, 0.56, 0, g);
  rbox(0.02, 0.18, 0.4, 0.01, '#bfe6ff', 0.22, 0.56, 0, g);
  for (const [x, z] of [[-0.32, 0.25], [-0.32, -0.25], [0.32, 0.25], [0.32, -0.25]]) { const w = cyl(0.11, 0.11, 0.07, '#23262f', x, 0.12, z, g); w.rotation.x = Math.PI / 2; } return g; }
function elephant() { const g = G(); sph(0.55, GRAY, 0, 0.95, 0, g, 1.35, 1, 1);
  for (const [x, z] of [[-0.45, 0.28], [-0.45, -0.28], [0.42, 0.28], [0.42, -0.28]]) cyl(0.15, 0.15, 0.6, GRAYD, x, 0.3, z, g);
  sph(0.36, GRAY, 0.78, 1.22, 0, g); for (const z of [-0.3, 0.3]) sph(0.3, GRAYD, 0.62, 1.25, z, g, 0.3, 1, 1);
  const t = cyl(0.08, 0.05, 0.6, GRAYD, 1.05, 0.88, 0, g); t.rotation.z = 0.25;
  for (const z of [-0.14, 0.14]) sph(0.04, BLK, 1.06, 1.33, z, g);
  for (const z of [-0.12, 0.12]) { const tk = cyl(0.03, 0.015, 0.22, WHITE, 1.02, 1.0, z, g); tk.rotation.z = 1.2; } return g; }
function bldg() { const g = G(); rbox(1.4, 6.0, 1.2, 0.05, '#9fb3c8', 0, 3.0, 0, g);
  for (let r = 0; r < 14; r++) for (let c = 0; c < 3; c++) rbox(0.28, 0.2, 0.02, 0.01, '#e8f4ff', -0.4 + c * 0.4, 0.4 + r * 0.4, 0.61, g); return g; }
function court() { const g = G(); rbox(2.4, 0.03, 1.1, 0.01, '#3d9a5a', 0, 0.015, 0, g);
  for (const z of [-0.5, 0.5]) rbox(2.3, 0.012, 0.02, 0.004, WHITE, 0, 0.035, z, g); for (const x of [-1.15, 1.15]) rbox(0.02, 0.012, 1.02, 0.004, WHITE, x, 0.035, 0, g);
  rbox(0.02, 0.12, 1.1, 0.005, WHITE, 0, 0.08, 0, g); return g; }
const COURTS = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9'];
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('kite', kite()); reg('mini', kite()); reg('bldg', bldg()); reg('car1', car()); reg('car2', car()); reg('ele1', elephant()); reg('ele2', elephant());
  for (const n of COURTS) reg(n, court());
  reg('str', cyl(0.014, 0.014, 1, STR)); reg('str2', cyl(0.014, 0.014, 1, STR));
}
const PROPS = ['kite', 'mini', 'bldg', 'car1', 'car2', 'ele1', 'ele2', 'str', 'str2', ...COURTS];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
function line(s, n, a, b, r = 1) { const o = s.P[n]; o.visible = true; const d = b.clone().sub(a); o.position.copy(a).add(b).multiplyScalar(0.5);
  o.scale.set(r, d.length(), r); o.quaternion.setFromUnitVectors(Y1, d.normalize()); return o; }
function kiteAt(s, n, sc, x, y, z, rx = -0.35, rz = 0) { const g = s.P[n]; g.visible = true; g.scale.setScalar(sc); g.position.set(x, y, z); g.rotation.set(rx, 0, rz); return g; }
// world point on the kite where the string is tied (a bit below the center, in front)
const tie = (g) => V(0, -0.12, 0.05).multiplyScalar(g.scale.x).applyEuler(g.rotation).add(g.position);
// mini kite held by its bottom in the right hand
function holdMini(s, p, sc = 0.42) { const u = s.hero.userData; const m = s.P.mini; m.visible = true; m.scale.setScalar(sc); m.rotation.set(0, s.hero.rotation.y, 0.15);
  m.position.copy(p).add(V(0, 0.5 * sc + 0.02, 0)); u.reach('R', p); u.hand('R', 'gu'); return m; }
// hero holds the string of kite g with the right hand at p
function holdStr(s, g, p, w = s.hero, n = 'str') { const u = w.userData; u.reach('R', p); u.hand('R', 'gu'); line(s, n, p, tie(g)); return u; }

// cold-open event (replayed in "size"): the friend's kite pops to 100x and yanks the friend into the sky
const K0 = [1.75, 2.5, 0.5], K1 = [1.5, 4.8, -2.6], KS = 5.6;
function grow(lt, s, t0) {
  const u = heroAt(s, -1.0, 0, 1.4, 0.3);
  const e = k(lt, t0, t0 + 0.35); const ee = e <= 0 ? 0 : ease(e) + 0.12 * Math.sin(e * Math.PI) * (1 - e);
  const ft = lt - (t0 + 0.15); const rise = ft > 0 ? 3.0 * ft : 0;
  const g = kiteAt(s, 'kite', 0.55 + (KS - 0.55) * ee, K0[0] + (K1[0] - K0[0]) * ee, K0[1] + (K1[1] - K0[1]) * ee + rise + 0.05 * Math.sin(lt * 3), K0[2] + (K1[2] - K0[2]) * ee, -0.35, 0.06 * Math.sin(lt * 2.3));
  const w = s.hero2; w.visible = true; const v = w.userData;
  if (ft < 0) { w.position.set(1.05, 0, 0.9); w.rotation.set(0, -0.35, 0); holdStr(s, g, facePt(s, 0.25, 0.05, 0.3, w), w); v.arm('L', 0.3, 0.3, 0.2); v.hand('L', 'pa');
    v.face({ lid: 0.3, brow: 0.5, look: [0.3, 0.5], mouth: 'smile' }); }
  else { w.position.set(1.05 + 0.6 * ft, 11 * ft - 2 * ft * ft, 0.9 - 2.2 * ft); w.rotation.set(0, -0.35, -1.2 * ft); w.visible = ft < 1.3;
    if (w.visible) { holdStr(s, g, facePt(s, 0.1, 0.55, 0.1, w), w); v.reach('L', facePt(s, -0.05, 0.5, 0.1, w)); v.hand('L', 'gu'); }
    v.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 }); }
  u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
  u.face(lt < t0 + 1.1 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.6], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.5, look: [0.5, 0.4], mouth: 'smile' });
  return u;
}

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.2, 4.0, 15.5], p1: [-1.15, 1.48, 5.0], l0: [0.2, 3.6, -0.8], l1: [-1.0, 1.36, 1.4], hold: 1.5, dur: 2.2 },
    shake: [[0.3, 0.08, 0.6]], lines: [[0.2, 0.8]],
    sfx: [[0.0, 'whoosh_slide', -12], [0.15, 'impact_don', -10], [0.4, 'comic_surprise', -12], [0.5, 'whoosh_slide', -13], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.15, text: 'ブワッ!!', x: 560, y: 560, rot: -6, color: YEL, size: 104, dur: 0.9 },
      { t: 0.5, text: 'わ〜!?', x: 820, y: 320, rot: 8, color: '#ffffff', size: 64, dur: 0.9 },
      { t: 2.2, text: '…よくあがった♪', x: 540, y: 1330, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { const u = grow(lt, s, 0.12);
      if (lt > 1.55) { u.arm('L', 0.4, 0.4, 0.2); u.arm('R', 2.5, 0.5, 0.3); u.hand('L', 'pa'); u.hand('R', 'choki'); u.head.rotation.z = -0.12;
        u.face({ lid: 0.55, brow: 0.6, look: [0.1, 0], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.0, 'comic_boyon', -12]],
    stamps: [{ t: 2.0, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdMini(s, facePt(s, 0.32, -0.6, 0.42)); u.arm('L', 0.3, 0.3, 0.2); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, 0.2], mouth: 'smile' }); } },
  // 2) normal: 60 cm / 300 g
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#d6f0ff', '#f2fbff', '#1f7fc0'], show: [], hud: ['凧', '縦60cm'],
    note: '角凧 縦60cm・風速5m/s（仮定）',
    cam: { p0: [0.25, 1.75, 6.0], p1: [0.25, 1.7, 5.6], l0: [0.3, 1.6, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.85, 'text_pa', -11], [3.5, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふつうは[60cm]', y: 450, size: 88, border: CY, sub: 'お正月の角凧' }] : []; },
    tags(lt) { const t0 = this.lt.first + 2.85; return lt > t0 ? [{ t: t0, text: '引く力 300g', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const g = kiteAt(s, 'kite', 0.6, 0.95, 2.45 + 0.08 * Math.sin(lt * 2), -0.8, -0.3, 0.1 * Math.sin(lt * 1.7)); const u = heroAt(s, -0.05, 0, 0.6, 0.2);
      holdStr(s, g, facePt(s, 0.3, -0.35, 0.4)); u.arm('L', 1.0, 0.6, 1.0); u.hand('L', 'choki');
      u.face(lt > 2.85 ? { lid: 0.5, brow: 0.6, look: [0.4, 0.1], mouth: 'o', open: 0.3 } : { lid: 0.2, brow: 0.4, look: [0.6, 0.6], mouth: 'smile' }); } },
  // 3) 60 m (replay of cold open) + building
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#bfe3ff', '#eef8ff', '#1f6fd0'], show: [], hud: ['縦', '60m'], hero2: true,
    note: '縦60cm×100・1階3m（試算）',
    cam: { p0: [0.0, 4.0, 16.0], p1: [0.0, 3.9, 15.0], l0: [0.0, 3.5, -0.8] },
    shake: [[0.55, 0.05, 0.5]], lines: [[0.4, 0.6]],
    sfx: [[0.4, 'whoosh_slide', -12], [0.55, 'impact_don', -11], [0.7, 'comic_surprise', -13], [2.2, 'text_pa', -11]],
    stamps: [{ t: 0.55, text: 'ブワッ!!', x: 640, y: 1120, rot: -6, color: YEL, size: 76, dur: 0.9 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '縦[60m]', y: 450, size: 88, border: CY, sub: '60cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.size + 2.1; return lt > t0 ? [{ t: t0, text: '20階建てのビルと同じ', x: 540, y: 620, h: 92, bg: YEL }] : []; },
    act(lt, s) { grow(lt, s, 0.55); const b = s.P.bldg; b.visible = lt > 1.9; b.position.set(-3.0, 0, -1.6); b.scale.set(1, 0.95 * ease(k(lt, 1.9, 2.4)) + 0.001, 1); } },
  // 4) area x10,000 = 10 tennis courts
  { sc: 'st', say: ['area'], pre: 0.12, pal: ['#e4f5c8', '#f7fdec', '#4f9a2a'], show: [], hud: ['面積', '×1万'],
    note: '2,700㎡÷テニスコート261㎡（試算）',
    cam: { p0: [0.0, 4.0, 7.6], p1: [0.0, 3.8, 7.1], l0: [0.0, 0.9, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'comic_boyon', -12], [2.45, 'comic_jajean', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '面積[1万倍]', y: 450, size: 88, border: CY, sub: '2,700㎡（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.area + 2.4; return lt > t0 ? [{ t: t0, text: 'テニスコート 10面ぶん', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const g = kiteAt(s, 'kite', 4.6, 0, 0.03, -1.4, -Math.PI / 2, 0);
      COURTS.forEach((n, i) => { const c = s.P[n]; c.visible = lt > 1.3 + i * 0.1; c.scale.setScalar(0.66); c.position.set(-0.83 + (i % 2) * 1.66, 0.06, -3.1 + Math.floor(i / 2) * 0.8); });
      const u = heroAt(s, 0.0, 0.06 + 0.05 * Math.abs(Math.sin(lt * 9)), 1.6, 0);
      if (lt > 2.4) { u.arm('L', 0.3, 1.5, 0.1); u.arm('R', 0.3, 1.5, 0.1); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.6], mouth: 'o', open: 0.7 }); }
      else { u.arm('L', 2.5, 0.5, 0.3); u.arm('R', 2.5, 0.5, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.3, brow: 0.6, look: [0, 0.6], mouth: 'smile' }); } } },
  // 5) pull 3 t = 2 cars
  { sc: 'st', say: ['pull'], pre: 0.12, pal: ['#ffe1a8', '#fff7e6', '#d07a1a'], show: [], hud: ['引く力', '3トン'], hudColor: YEL,
    note: '300g×1万・乗用車1.5t（試算）',
    cam: { p0: [0.55, 2.0, 7.8], p1: [0.55, 1.95, 7.3], l0: [0.55, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.9, 'impact_don', -13], [2.6, 'text_pa', -11], [3.3, 'comic_tsukkomi', -12]],
    shake: [[1.9, 0.03, 0.3]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[3トン]', y: 450, size: 92, border: CY, sub: '300g×1万（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.pull + 2.55; return lt > t0 ? [{ t: t0, text: '車 2台ぶん', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const g = kiteAt(s, 'kite', 3.2, -1.2, 5.3, -3.2, -0.35, 0.05 * Math.sin(lt * 2));
      ['car1', 'car2'].forEach((n, i) => { const c = s.P[n]; const t1 = 2.4 + i * 0.25; c.visible = lt > t1; c.position.set(0.85 + i * 1.0, 1.5 * (1 - ease(k(lt, t1, t1 + 0.25))), 0.2 - i * 0.4); c.rotation.set(0, -0.5, 0); });
      const u = heroAt(s, -0.25, 0, 1.3, 0.25); s.hero.rotation.z = -0.12; holdStr(s, g, facePt(s, -0.2, -0.1, 0.42)); u.reach('L', facePt(s, -0.05, -0.3, 0.42)); u.hand('L', 'gu');
      u.face(lt > 3.2 ? { lid: 0.85, brow: -1, browY: 1, look: [0.6, 0.0], mouth: 'flat' } : { lid: 0, brow: -0.9, browY: 1, look: [-0.4, 0.6], mouth: 'o', open: 0.6 }); } },
  // 6) 33 adults can hang on it
  { sc: 'st', say: ['ride'], pre: 0.12, pal: ['#ffd6e0', '#fff1f4', '#d0466e'], show: [], hud: ['ぶら下がれる', '33人'], hudColor: YEL, hero2: true,
    note: '凧の重さ1t（仮定）・大人60kg（試算）',
    cam: { p0: [0.0, 2.7, 9.2], p1: [0.0, 2.6, 8.6], l0: [0.0, 2.3, -0.4] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'comic_boyon', -12], [2.5, 'text_pa', -11]],
    stamps: [{ t: 2.6, text: 'ぶら〜ん', x: 300, y: 1150, rot: -8, color: '#ffffff', size: 64, dur: 1.0 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '大人[33人]', y: 450, size: 88, border: CY, sub: '余りの2トンで（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.ride + 2.5; return lt > t0 ? [{ t: t0, text: 'ぶら下がれる', x: 540, y: 620, h: 92, bg: YEL }] : []; },
    act(lt, s) { const g = kiteAt(s, 'kite', 3.0, 2.8, 6.4, -3.2, -0.35, 0.05 * Math.sin(lt * 2)); const A = V(-3.2, 0.2, 1.4), B = tie(g); line(s, 'str', A, B);
      const up = ease(k(lt, 1.4, 2.2)) * 0.5; const sw = 0.06 * Math.sin(lt * 3);
      const P1 = A.clone().lerp(B, 0.34), P2 = A.clone().lerp(B, 0.5);
      const u = heroAt(s, P1.x + 0.05, P1.y - 2.05 + up, P1.z + 0.15, 0.2); s.hero.rotation.z = sw; u.reach('R', P1.clone().add(V(0.06, 0, 0))); u.reach('L', P1.clone().add(V(-0.1, -0.08, 0))); u.hand('R', 'gu'); u.hand('L', 'gu');
      u.face({ lid: 0.3, brow: 0.6, look: [0.3, 0.3], mouth: 'smile' });
      const w = s.hero2; w.visible = true; w.position.set(P2.x + 0.05, P2.y - 2.05 + up, P2.z + 0.15); w.rotation.set(0, -0.2, -sw); const v = w.userData;
      v.reach('R', P2.clone().add(V(0.06, 0, 0))); v.reach('L', P2.clone().add(V(-0.1, -0.08, 0))); v.hand('R', 'gu'); v.hand('L', 'gu');
      v.face({ lid: 0.5, brow: 0.6, look: [-0.3, 0.3], mouth: 'smile' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdMini(s, facePt(s, 0.32, -0.7, 0.42)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) dragged: 30 kg vs 3 t
  { sc: 'st', say: ['drag'], pre: 0.12, pal: ['#c9d4f0', '#e9eefa', '#4a5fb0'], show: [], hud: ['引く力', '100倍'], hudColor: RED,
    note: '踏ん張れる力30kg（仮定）',
    cam: { p0: [0.3, 1.9, 7.2], p1: [0.3, 1.85, 6.8], l0: [0.3, 1.4, 0] },
    lines: [[3.3, 0.8]],
    sfx: [[0.3, 'text_pa', -10], [2.2, 'whoosh_slide', -13], [3.3, 'comic_shock2', -13], [3.5, 'text_pa', -11]],
    stamps: [{ t: 2.4, text: 'ズザザ…', x: 330, y: 1250, rot: -6, color: '#ffffff', size: 62, dur: 1.4 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '踏ん張り[30kg]', y: 450, size: 84, border: RED, sub: '人の力（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.drag + 3.3; return lt > t0 ? [{ t: t0, text: '100倍の力で引きずられる', x: 540, y: 620, h: 88, bg: YEL }] : []; },
    act(lt, s) { const g = kiteAt(s, 'kite', 3.2, 3.2, 5.4, -3.0, -0.35, 0.05 * Math.sin(lt * 2));
      const go = lt > 2.0 ? (lt - 2.0) * 0.75 : 0; const u = heroAt(s, -0.35 + Math.min(go, 1.2), 0, 1.0, -0.35); s.hero.rotation.z = lt > 2.0 ? 0.32 : 0.12;
      holdStr(s, g, facePt(s, 0.3, -0.25, 0.42)); u.reach('L', facePt(s, 0.15, -0.4, 0.42)); u.hand('L', 'gu');
      u.face(lt > 2.0 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.3], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: -0.6, browY: 1, look: [0.5, 0.5], mouth: 'flat' }); } },
  // 9) wind x2 -> 12 t = 2 elephants
  { sc: 'st', say: ['wind'], pre: 0.12, pal: ['#d9ecf2', '#f1f8fb', '#2a7f9a'], show: [], hud: ['風2倍', '12トン'], hudColor: RED,
    note: '力は風速の2乗・ゾウ6t（試算）',
    cam: { p0: [0.4, 2.3, 8.8], p1: [0.4, 2.25, 8.3], l0: [0.4, 1.6, 0] },
    lines: [[0.2, 1.2]],
    sfx: [[0.2, 'whoosh_slide', -12], [1.5, 'text_pa', -10], [3.4, 'giant_fall', -13], [3.7, 'impact_don', -13], [4.4, 'comic_tsukkomi', -12]],
    shake: [[3.6, 0.04, 0.4]],
    cards(lt) { return lt > 1.45 ? [{ t: 1.45, text: '力は[4倍]', y: 450, size: 88, border: RED, sub: '風速5→10m/s（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.wind + 2.45; return lt > t0 ? [{ t: t0, text: '12トン＝ゾウ 2頭ぶん', x: 540, y: 620, h: 92, bg: YEL }] : []; },
    act(lt, s) { const g = kiteAt(s, 'kite', 3.0, -0.2, 5.8, -3.4, -0.35, 0.18 * Math.sin(lt * 7));
      ['ele1', 'ele2'].forEach((n, i) => { const e = s.P[n]; const t1 = 3.35 + i * 0.25; e.visible = lt > t1; e.scale.setScalar(0.85); e.position.set(0.75 + i * 1.25, 1.8 * (1 - ease(k(lt, t1, t1 + 0.25))), 0.1 - i * 0.5); e.rotation.set(0, -2.4, 0); });
      const u = heroAt(s, -0.3, 0, 1.3, 0.2); s.hero.position.x += 0.02 * Math.sin(lt * 40); holdStr(s, g, facePt(s, -0.1, 0.1, 0.42)); u.reach('L', facePt(s, -0.1, -0.1, 0.42)); u.hand('L', 'gu');
      u.face(lt > 3.5 ? { lid: 0.85, brow: -1, browY: 1, look: [0.6, 0], mouth: 'flat' } : { lid: 0, brow: -1, browY: 1, look: [0.1, 0.6], mouth: 'o', open: 0.7 }); } },
  // 10) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0e4', '#effbf6', '#1aa37a'], show: [], hud: ['風がやむと', '1トン'], hudColor: RED, hero2: true,
    note: '紙と竹の厚さは同じ→重さ×1万（仮定）',
    cam: { p0: [0.0, 2.8, 9.4], p1: [0.0, 2.7, 8.8], l0: [0.0, 2.2, -0.6] },
    sfx: [[0.3, 'comic_pico', -12], [3.6, 'whoosh_slide', -13], [4.6, 'impact_don', -12], [4.75, 'comic_shock2', -13], [5.8, 'comic_boyon', -12]],
    shake: [[4.6, 0.05, 0.4]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.6; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：33人で空中散歩', x: 540, y: 470, h: 78, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：1トンが落ちてくる', x: 540, y: 600, h: 78, bg: RED, fg: '#ffffff' }); return r; },
    act(lt, s) { const late = lt > 3.6; const w = s.hero2; w.visible = true; const v = w.userData;
      if (!late) { const g = kiteAt(s, 'kite', 2.6, 0.2, 6.0 + 0.1 * Math.sin(lt * 2), -2.5, -0.35, 0.05 * Math.sin(lt * 2)); const B = tie(g);
        const P1 = V(-0.55, 3.6, -0.2), P2 = V(0.75, 3.4, -0.2);
        line(s, 'str', P1, B); line(s, 'str2', P2, B);
        const u = heroAt(s, P1.x, P1.y - 2.05, P1.z + 0.1, 0.2); u.reach('R', P1); u.reach('L', P1.clone().add(V(-0.1, -0.1, 0))); u.hand('R', 'gu'); u.hand('L', 'gu'); s.hero.rotation.z = 0.06 * Math.sin(lt * 3);
        u.face({ lid: 0.4, brow: 0.6, look: [0.2, 0.4], mouth: 'smile' });
        w.position.set(P2.x, P2.y - 2.05, P2.z + 0.1); w.rotation.set(0, -0.2, -0.06 * Math.sin(lt * 3)); v.reach('R', P2); v.reach('L', P2.clone().add(V(-0.1, -0.1, 0))); v.hand('R', 'gu'); v.hand('L', 'gu');
        v.face({ lid: 0.5, brow: 0.6, look: [-0.3, 0.3], mouth: 'smile' }); }
      else { const e = ease(k(lt, 3.7, 4.6)); const g = kiteAt(s, 'kite', 3.4, 0.0, 7.5 * (1 - e) + 0.03, -2.6, -0.35 - 0.6 * e, 0.3 * (1 - e)); g.position.y = 7.5 * (1 - e) + 1.2 * e;
        const u = heroAt(s, -0.75, 0, 1.4, 0.15); u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.4, 0.5], mouth: 'o', open: 0.8 });
        w.position.set(0.75, 0, 1.4); w.rotation.set(0, -0.15, 0); v.arm('L', 1.2, 0.8, 1.6); v.arm('R', 1.2, 0.8, 1.6); v.hand('L', 'pa'); v.hand('R', 'pa');
        v.face(lt > 4.6 ? { lid: 0.8, brow: -1, browY: 1, look: [-0.3, -0.2], mouth: 'flat' } : { lid: 0, brow: -1, browY: 1, look: [-0.3, 0.5], mouth: 'o', open: 0.8 }); } } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.35, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.1, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'あげたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'こわい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1495, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.0, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdMini(s, facePt(s, 0.32, -0.66, 0.42)); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa');
      u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  M(SKIN).color.set(SKIN);
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero2.position.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[凧]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['凧', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
