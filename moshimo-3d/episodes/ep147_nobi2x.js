// ep147_nobi2x (pop / arm A1 体の動作が倍々): もしも背伸びするたび身長が2倍になったら？
// 型は sp_geppu2x / ep145。台本・数字・小道具は自作。朝の背伸びを入り口に。
// 前提（試算）: 身長1.7m（仮定）、n回目 = 1.7m×2^n → 1回目3.4m・2回目6.8m・5回目54m・9回目870m・12回目6.96km・13回目13.9km
//   1階3m（仮定）→54m≈18階 / スカイツリー634m / 旅客機の高度 約10km
//   3回目（×8）: 体重60kg（仮定）×8³=30.7t、骨の太さ（断面）は×8² → 骨の負担8倍（2乗3乗の法則）
//   12回目: 気温は100mで0.65℃下がる（国際標準大気）→ −45℃、気圧 約413hPa＝地上の約4割 / 音速340m/s → 6963m÷340≈20秒
//   歩幅＝身長×0.45（仮定）→ 3.1km / 服は面積で×4096²≈1680万着分
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep147_nobi2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#9fdcff', '#bfe8a0', '#3f8fd8'];
const WHITE = M('#ffffff', 0.8), BONE = M('#f4efe2', 0.5), WIN = M('#2c3b6b', 0.3), ROOF = M('#d8443c', 0.6);
function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

function cloud(sc = 1) { const g = G(); for (const [x, y, r] of [[0, 0, 0.22], [0.22, -0.03, 0.17], [-0.22, -0.04, 0.16], [0.1, 0.1, 0.15]]) sph(r, WHITE, x, y, 0, g, 1.2, 0.8, 0.9); g.scale.setScalar(sc); return g; }
function makeJet() { // toy jet, nose toward -x
  const j = G(), f = caps(0.17, 1.1, '#ffffff', 0, 0, 0, j); f.rotation.z = Math.PI / 2;
  rbox(0.34, 0.04, 1.5, 0.02, '#35a7ff', 0.05, -0.04, 0, j); rbox(0.22, 0.04, 0.6, 0.02, '#35a7ff', 0.6, 0.02, 0, j); rbox(0.26, 0.34, 0.04, 0.02, '#35a7ff', 0.62, 0.2, 0, j);
  for (const z of [-0.42, 0.42]) { const e = cyl(0.075, 0.075, 0.3, '#9aa3ad', -0.02, -0.14, z, j); e.rotation.z = Math.PI / 2; }
  for (let i = 0; i < 6; i++) sph(0.035, WIN, -0.42 + i * 0.16, 0.07, 0.165, j);
  sph(0.07, WIN, -0.62, 0.06, 0.1, j, 1.3, 0.8, 0.8); return j; }
function makeTown() { const t = G(), r = rng(7), cols = ['#ff8a7a', '#6fb7ff', '#ffd66b', '#8fe0a8', '#c9a6ff', '#ffffff', '#ffb26b'];
  [[0.75, 7], [1.25, 10], [1.8, 13], [2.4, 16]].forEach(([rad, n], ri) => { for (let i = 0; i < n; i++) {
    const a = (i + (ri % 2) * 0.5) / n * Math.PI * 2, x = Math.cos(a) * rad, z = Math.sin(a) * rad; if (z < -1.9) continue;
    const w = 0.18 + r() * 0.12, h = 0.2 + r() * 0.45, b = G(); b.position.set(x, 0, z); b.rotation.y = r();
    rbox(w, h, w, 0.03, cols[Math.floor(r() * cols.length)], 0, h / 2, 0, b); rbox(w * 0.7, 0.04, w * 0.7, 0.02, '#5a6270', 0, h + 0.02, 0, b); t.add(b); } });
  return t; }
function cloudRing() { const g = G(); for (const [x, y, z, s] of [[-1.3, 0, -0.4, 1.4], [1.35, 0.1, -0.5, 1.5], [-0.6, -0.1, -1.0, 1.3], [0.7, 0.05, -1.1, 1.2], [-1.9, 0.15, 0.3, 1.1], [1.9, -0.05, 0.4, 1.2], [0, 0.1, -1.3, 1.4]]) { const c = cloud(s); c.position.set(x, y, z); g.add(c); } return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('jet', makeJet()); reg('town', makeTown()); reg('clouds', cloudRing());
  reg('ceil', (() => { const g = G(); rbox(6, 0.12, 2.6, 0.03, '#fff6e8', 0, 0, -0.9, g); rbox(0.5, 0.05, 0.5, 0.02, '#ffe9a8', 0.9, -0.08, -0.2, g); g.traverse(o => { o.castShadow = false; }); return g; })());
  reg('house', (() => { const g = G(); rbox(1.8, 1.05, 1.3, 0.04, '#fff1d6', 0, 0.525, 0, g); rbox(2.0, 0.12, 1.5, 0.03, ROOF, 0, 1.11, 0, g);
    for (const x of [-0.6, 0.6]) { rbox(0.32, 0.28, 0.02, 0.02, '#8fd0ff', x, 0.7, 0.66, g); } rbox(0.3, 0.5, 0.02, 0.02, '#a0683a', 0, 0.25, 0.66, g); return g; })());
  reg('debris', (() => { const g = G(); for (let i = 0; i < 8; i++) { const d = rbox(0.14, 0.05, 0.12, 0.01, ROOF, 0, 0, 0, g); d.userData.v = [Math.cos(i * 0.8) * 0.9, 1.2 + (i % 3) * 0.4, Math.sin(i * 0.8) * 0.5 + 0.4]; } return g; })());
  reg('bldg', (() => { const g = G(); rbox(0.8, 1.9, 0.8, 0.03, '#9ec3e6', 0, 0.95, 0, g); for (let r = 0; r < 9; r++) for (let c = 0; c < 3; c++) rbox(0.14, 0.1, 0.02, 0.01, WIN, -0.22 + c * 0.22, 0.2 + r * 0.19, 0.405, g); rbox(0.6, 0.05, 0.6, 0.02, '#5a6270', 0, 1.92, 0, g); return g; })());
  reg('tower', (() => { const g = G(); cyl(0.05, 0.16, 0.9, '#e8eef5', 0, 0.45, 0, g); sph(0.11, '#9aa3ad', 0, 0.82, 0, g, 1, 0.5, 1); cyl(0.03, 0.05, 0.3, '#e8eef5', 0, 1.05, 0, g); sph(0.06, '#9aa3ad', 0, 1.1, 0, g, 1, 0.5, 1); cyl(0.008, 0.02, 0.2, '#e8eef5', 0, 1.3, 0, g); return g; })());
  reg('bone', (() => { const g = G(); caps(0.07, 0.6, BONE, 0, 0, 0, g); for (const y of [-0.38, 0.38]) for (const x of [-0.06, 0.06]) sph(0.08, BONE, x, y, 0, g);
    const cr = rbox(0.12, 0.015, 0.02, 0.005, '#3a3d45', 0.02, 0.05, 0.07, g); cr.rotation.z = 0.6; const c2 = rbox(0.08, 0.015, 0.02, 0.005, '#3a3d45', -0.03, 0.0, 0.07, g); c2.rotation.z = -0.5; g.userData.crack = [cr, c2]; return g; })());
  reg('muffs', (() => { const g = G(); g.add(new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.035, 8, 28, Math.PI), M('#2c3b6b'))); for (const sx of [-1, 1]) sph(0.16, '#ff5a4f', sx * 0.45, 0, 0, g, 0.55, 1, 1); return g; })());
  reg('shirts', (() => { const g = G(); const cols = ['#ff8a7a', '#6fb7ff', '#ffd66b', '#8fe0a8', '#c9a6ff', '#ffffff']; for (let i = 0; i < 22; i++) { const b = rbox(0.5, 0.07, 0.4, 0.02, cols[i % 6], 0.02 * Math.sin(i * 2), 0.04 + i * 0.075, 0, g); b.rotation.y = 0.2 * Math.sin(i * 3); } return g; })());
}
const PROPS = ['jet', 'town', 'clouds', 'ceil', 'house', 'debris', 'bldg', 'tower', 'bone', 'muffs', 'shirts'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const stretch = (u, e = 1) => { u.arm('L', 2.9 * e + 0.3, 0.25, 0.1); u.arm('R', 2.9 * e + 0.3, 0.25, 0.1); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.scale.set(1, 1 + 0.06 * e, 1); };
const nnn = (u) => u.face({ lid: 0.9, brow: 0.6, look: [0, 0.2], mouth: 'o', open: 0.5 });
const shock = (u, look = [0, 0]) => u.face({ lid: 0, brow: -1, browY: 1, look, mouth: 'o', open: 1 });
function at2(s, x, z, sc, ry = -0.4) { const w = s.hero2; w.visible = true; w.position.set(x, 0, z); w.rotation.set(0, ry, 0); w.scale.setScalar(sc); return w.userData; }

// cold-open event (replayed in "b13"): tiny hero in town stretches -> shoots up above the clouds -> a jet bonks into the head
function grow(lt, s, t0, push = false) {
  const g = ease(k(lt, t0, t0 + 0.35)); const sc = 0.16 + 1.3 * g + 0.08 * Math.sin(Math.PI * k(lt, t0 + 0.3, t0 + 0.7));
  const u = heroAt(s, 0, 0, 0, 0, sc);
  const T = s.P.town; T.visible = true; const C = s.P.clouds; C.visible = true; C.position.set(0, 1.55, 0); C.position.x = 0.05 * Math.sin(lt);
  const v = at2(s, 0.55, 0.75, 0.16, -0.5); v.arm('L', 2.6, 0.8, 0.2); v.arm('R', 2.6, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); shock(v, [-0.3, 0.8]);
  const hit = t0 + 0.6, j = s.P.jet; j.visible = true; j.scale.setScalar(0.6);
  const hp = facePt(s, 0.95, 0.1, 0.1);
  if (lt < hit) { const a = k(lt, t0 + 0.05, hit); j.position.copy(hp).add(V(3.2 * (1 - a), 0.1, 0)); j.rotation.set(0, 0, 0); }
  else { const b = ease(k(lt, hit, hit + 1.0)); j.position.copy(hp).add(V(0.15 + 2.6 * b, 1.2 * b, -0.4 * b)); j.rotation.set(0.6 * b, 0, -4 * b); j.visible = b < 0.98; }
  u.head.rotation.z = lt > hit ? -0.25 * Math.sin(Math.PI * k(lt, hit, hit + 0.5)) : 0;
  if (lt < t0 + 0.4) { stretch(u, ease(k(lt, t0 - 0.2, t0 + 0.2))); nnn(u); }
  else if (lt < hit) { stretch(u, 1); u.face({ lid: 0.6, brow: 0.6, look: [0, 0.3], mouth: 'smile' }); }
  else if (!push || lt < hit + 1.1) { u.arm('L', 1.0, 1.0, 0.4); u.arm('R', 1.0, 1.0, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); shock(u, [0.5, 0]); }
  return u;
}
const plan = [
  // 0) cold open: tiny hero stretches -> giant above the clouds -> jet bonks the head -> push in "…あ、すみません♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0, 2.0, 9.5], p1: [0.15, 2.15, 4.9], l0: [0, 1.5, 0], l1: [0.1, 2.05, 0], hold: 1.5, dur: 2.2 },
    shake: [[0.75, 0.07, 0.6]], lines: [[0.2, 0.6], [0.75, 0.5]],
    sfx: [[0.0, 'whoosh_swing', -13], [0.2, 'whoosh_gust', -10], [0.3, 'comic_boyon', -11], [0.75, 'impact_don', -10], [1.0, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.2, text: 'のび〜ん!!', x: 330, y: 1300, rot: -6, color: YEL, size: 90, dur: 0.6 },
      { t: 0.75, text: 'ゴツン!!', x: 800, y: 560, rot: 8, color: RED, size: 86, dur: 0.8 },
      { t: 2.2, text: '…あ、すみません♪', x: 540, y: 1330, rot: -4, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { const u = grow(lt, s, 0.2, true);
      if (lt > 1.85) { u.arm('L', 2.5, 0.3, 1.6); u.hand('L', 'pa'); u.arm('R', 0.5, 0.4, 0.4); u.hand('R', 'pa'); u.head.rotation.z = 0.15 * ease(k(lt, 1.9, 2.3)); u.face({ lid: 0.5, brow: 0.7, look: [0.1, 0.1], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.8, 'comic_boyon', -12]],
    stamps: [{ t: 2.8, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); const e = Math.sin(Math.PI * k(lt, 0.6, 2.6)); stretch(u, e);
      if (lt > 2.8) { u.arm('L', 2.6, 0.5, 0); u.arm('R', 0.4, 0.4, 0.2); shock(u, [0.2, 0.3]); } else if (e > 0.5) nnn(u); else u.face({ lid: 0.4, brow: 0.6, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 2) 1st: 3.4 m, head bonks the ceiling
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['身長', '3.4m'],
    cam: { p0: [0.1, 1.8, 6.6], p1: [0.1, 1.8, 6.3], l0: [0.1, 2.0, 0] },
    shake: [[1.1, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_slide', -13], [1.1, 'impact_don', -11], [1.6, 'comic_tsukkomi', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1回目[3.4m]', y: 450, size: 88, border: CY, sub: '身長1.7m×2（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.8; return lt > t0 ? [{ t: t0, text: '天井に頭ゴツン', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.1, text: 'ゴツン!', x: 780, y: 980, rot: 8, color: RED, size: 70, dur: 0.9 }],
    act(lt, s) { const e = ease(k(lt, 0.7, 1.1)); const u = heroAt(s, -0.05, 0, 0.2, 0.1, 0.85 + 0.47 * e);
      const c = s.P.ceil; c.visible = true; c.position.set(0, 2.62, 0);
      if (lt < 1.1) { stretch(u, 1); nnn(u); } else { u.reach('L', facePt(s, -0.1, 0.42, 0.1)); u.hand('L', 'pa'); u.arm('R', 0.8, 0.9, 0.5); u.hand('R', 'pa'); u.head.rotation.x = 0.2; u.face({ lid: 0.45, brow: -1, browY: 1, look: [0.2, -0.3], mouth: 'o', open: 0.5 }); } } },
  // 3) 2nd: 6.8 m, head out of the roof
  { sc: 'st', say: ['b2'], pre: 0.12, pal: ['#c8f0e0', '#bfe8a0', '#2cb5a0'], show: [], hud: ['身長', '6.8m'], hero2: true,
    cam: { p0: [0.3, 1.6, 6.0], p1: [0.3, 1.6, 5.6], l0: [0.35, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.5, 'crack_rock', -12], [1.8, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '2回目[6.8m]', y: 450, size: 88, border: CY, sub: '1.7m×2²（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b2 + 1.9; return lt > t0 ? [{ t: t0, text: '2階の屋根から こんにちは', x: 540, y: 1470, h: 88, bg: YEL }] : []; },
    stamps: [{ t: 0.5, text: 'バキッ!', x: 260, y: 1000, rot: -8, color: RED, size: 70, dur: 0.9 }],
    act(lt, s) { const e = ease(k(lt, 0.3, 0.6)); const u = heroAt(s, 0, -0.5 + 0.5 * e, 0.0, 0.1);
      const h = s.P.house; h.visible = true; h.position.set(0, 0, 0);
      const d = s.P.debris; d.visible = lt > 0.5 && lt < 1.6; const f = lt - 0.5; d.children.forEach(c => { const v = c.userData.v; c.position.set(v[0] * f, 1.2 + v[1] * f - 2.5 * f * f, v[2] * f); c.rotation.set(f * 5, f * 3, 0); });
      const v = at2(s, 1.25, 0.6, 0.75, -0.6); v.arm('L', lt > 0.6 ? 2.5 : 0.3, 0.6, 0.2); v.arm('R', lt > 0.6 ? 2.5 : 0.3, 0.6, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); if (lt > 0.6) shock(v, [-0.4, 0.6]); else v.face({ lid: 0.2, brow: 0.3, look: [-0.4, 0], mouth: 'smile' });
      u.arm('L', 0.2, 0.15, 0.1); if (lt > 1.2) { u.reach('R', facePt(s, 0.55, 0.3 + 0.06 * Math.sin(lt * 9), 0.2)); u.hand('R', 'pa'); u.face({ lid: 0.3, brow: 0.6, look: [0.5, 0], mouth: 'smile' }); } else { u.arm('R', 0.2, 0.15, 0.1); shock(u, [0, 0.2]); } } },
  // 4) 5th: 54 m = 18-storey building
  { sc: 'st', say: ['b5'], pre: 0.12, pal: ['#ffd6a0', '#e8e0d0', '#ff7a2f'], show: [], hud: ['身長', '54m'],
    cam: { p0: [0.05, 1.5, 5.8], p1: [0.05, 1.5, 5.4], l0: [0.05, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'giant_step', -12], [2.6, 'end_kira', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '5回目[54m]', y: 450, size: 88, border: CY, sub: '1.7m×2⁵・1階3m（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b5 + 2.0; return lt > t0 ? [{ t: t0, text: 'ふつう 見上げる', x: 300, y: 1360, h: 72, bg: '#ffffff' }, { t: t0 + 0.4, text: 'あなた 18階と同じ', x: 760, y: 1460, h: 84, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.6, 0, 0.2, 0.35); const b = s.P.bldg; b.visible = true; b.position.set(0.68, 0, -0.1); b.rotation.set(0, -0.2, 0);
      const T = s.P.town; T.visible = true; T.scale.setScalar(0.6); T.position.set(0, 0, -0.6);
      u.reach('R', V(0.3, 1.25, 0.25)); u.hand('R', 'pa'); u.arm('L', 1.5, 0.6, 1.2); u.hand('L', 'choki');
      u.face(lt > 1.2 ? { lid: 0.3, brow: 0.7, look: [0.3, 0.2], mouth: 'smile' } : { lid: 0.1, brow: 0.3, look: [0.7, 0.1], mouth: 'o', open: 0.4 }); } },
  // 5) 9th: 870 m, looking down on a 634 m tower
  { sc: 'st', say: ['b9'], pre: 0.12, pal: ['#b8c8ff', '#d6e6c8', '#7a4cff'], show: [], hud: ['身長', '870m'], hudColor: YEL,
    cam: { p0: [0.05, 1.55, 5.8], p1: [0.05, 1.5, 5.4], l0: [0.05, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_surprise', -13], [2.6, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '9回目[870m]', y: 450, size: 88, border: CY, sub: '1.7m×2⁹（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b9 + 1.9; return lt > t0 ? [{ t: t0, text: 'スカイツリー634mより上', x: 540, y: 1460, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.5, 0, 0.2, 0.3); const t = s.P.tower; t.visible = true; t.position.set(0.62, 0, 0.1);
      const T = s.P.town; T.visible = true; T.scale.setScalar(0.35); T.position.set(0, 0, 0.2);
      const C = s.P.clouds; C.visible = true; C.scale.setScalar(0.7); C.position.set(0, 0.95, -0.3);
      u.head.rotation.x = 0.25; u.head.rotation.y = -0.25; u.reach('R', V(0.45, 1.05, 0.35)); u.hand('R', 'gu'); u.arm('L', 0.6, 1.1, 1.6); u.hand('L', 'pa');
      u.face(lt > 1.6 ? { lid: 0.5, brow: 0.8, look: [0.5, -0.6], mouth: 'smile' } : { lid: 0.1, brow: 0.2, look: [0.5, -0.7], mouth: 'o', open: 0.4 }); } },
  // 6) 13th: 14 km, the jet hits the face (replay of the cold open)
  { sc: 'st', say: ['b13'], pre: 0.12, pal: HOOK, show: [], hud: ['身長', '14km'], hudColor: YEL, hero2: true,
    cam: { p0: [0, 2.0, 9.5], p1: [0, 2.0, 9.1], l0: [0, 1.5, 0] },
    shake: [[1.65, 0.06, 0.5]], lines: [[1.65, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.1, 'whoosh_gust', -11], [1.65, 'impact_don', -11], [2.4, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '13回目[14km]', y: 450, size: 84, border: RED, sub: '旅客機は高度 約10km（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b13 + 2.3; return lt > t0 ? [{ t: t0, text: '飛行機が顔にゴツン', x: 540, y: 1470, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.65, text: 'ゴツン!', x: 790, y: 700, rot: 8, color: RED, size: 70, dur: 0.8 }],
    act(lt, s) { grow(lt, s, 1.1); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa'); shock(u, [0, 0.1]); } },
  // 8) 3rd: 30 t, bones creak
  { sc: 'st', say: ['hone'], pre: 0.12, pal: ['#ffd0dc', '#fff0f4', '#ff5a4f'], show: [], hud: ['体重', '30トン'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    shake: [[1.5, 0.03, 0.8]],
    sfx: [[0.3, 'text_pa', -10], [1.5, 'crack_rock', -12], [2.3, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '体重[30トン]', y: 450, size: 88, border: RED, sub: '60kg×8³・骨の太さは×8²（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.hone + 2.0; return lt > t0 ? [{ t: t0, text: '骨の負担は8倍', x: 540, y: 1460, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.5, text: 'ミシミシ…', x: 800, y: 1080, rot: 8, color: RED, size: 66, dur: 1.2 }],
    act(lt, s) { const e = ease(k(lt, 1.2, 1.8)); const u = heroAt(s, -0.35, 0, 0.3, 0.3); u.body.scale.set(1 + 0.05 * e, 1 - 0.08 * e, 1); u.body.position.x = 0.015 * Math.sin(lt * 40) * e;
      const b = s.P.bone; b.visible = true; b.position.set(0.72, 1.15, 0.3); b.rotation.set(0, 0, 0.3 + 0.03 * Math.sin(lt * 30) * e); b.userData.crack.forEach(c => { c.visible = e > 0.3; });
      u.arm('L', 0.4, 0.9, 1.2); u.arm('R', 0.4, 0.9, 1.2); u.hand('L', 'gu'); u.hand('R', 'gu');
      u.face(e > 0.4 ? { lid: 0.6, brow: -1, browY: 1, look: [0.5, -0.2], mouth: 'flat' } : { lid: 0.2, brow: 0.3, look: [0.5, -0.2], mouth: 'smile' }); } },
  // 9) 12th: head 45 deg colder, air 40 %
  { sc: 'st', say: ['samui', 'kuuki'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#3f8fd8'], show: [], hud: ['頭の上', '−45℃'], hudColor: RED,
    cam: { p0: [0.05, 1.6, 5.2], p1: [0.05, 1.55, 4.8], l0: [0.05, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'amb_wind', -16], [2.0, 'comic_shock2', -13]],
    cards(lt) { const a = this.lt.kuuki; return lt > a ? [{ t: a, text: '空気は[4割]', y: 450, size: 88, border: RED, sub: '7kmの気圧 約410hPa（標準大気）' }] : lt > 0.3 ? [{ t: 0.3, text: '頭は[−45℃]', y: 450, size: 88, border: RED, sub: '100mで0.65℃下がる（標準大気・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.samui + 1.6, t1 = this.lt.kuuki + 1.3; const r = []; if (lt > t0 && lt < t1) r.push({ t: t0, text: '地上5℃ → 頭は−40℃', x: 540, y: 1470, h: 84, bg: '#ffffff' }); if (lt > t1) r.push({ t: t1, text: '息が苦しい', x: 540, y: 1470, h: 88, bg: YEL }); return r; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.1); const C = s.P.clouds; C.visible = true; C.scale.setScalar(0.8); C.position.set(0, 0.6, -0.2);
      const m = s.P.muffs; m.visible = true; s.hero.updateMatrixWorld(true); m.position.copy(facePt(s, 0, 0.05, 0)); m.rotation.set(0, s.hero.rotation.y, 0);
      u.body.position.x = 0.012 * Math.sin(lt * 50); const late = lt > this.lt.kuuki;
      if (!late) { u.arm('L', 0.9, 1.0, 2.0); u.arm('R', 0.9, 1.0, 2.0); u.hand('L', 'gu'); u.hand('R', 'gu'); u.face({ lid: 0.7, brow: -1, browY: 1, look: [0, 0], mouth: 'flat' }); }
      else { u.reach('L', facePt(s, -0.15, -0.45, 0.35)); u.reach('R', facePt(s, 0.15, -0.45, 0.35)); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.4, brow: -1, browY: 1, look: [0, 0.3], mouth: 'o', open: 0.8 }); } } },
  // 10) good morning takes 20 s to reach the feet
  { sc: 'st', say: ['koe'], pre: 0.12, pal: ['#fff0a0', '#d6ecb0', '#ffb000'], show: [], hud: ['声', '20秒'], hudColor: RED, hero2: true,
    cam: { p0: [0.3, 1.7, 6.6], p1: [0.3, 1.7, 6.2], l0: [0.3, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'comic_boyon', -13], [2.0, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '声が届くまで[20秒]', y: 450, size: 78, border: RED, sub: '7km÷音速340m/s（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.koe + 1.6; return lt > t0 ? [{ t: t0, text: '返事は さらに20秒後', x: 540, y: 1470, h: 88, bg: YEL }] : []; },
    stamps: [{ t: 0.6, text: 'おはよ〜!', x: 330, y: 820, rot: -6, color: '#ffffff', size: 60, dur: 1.2 }, { t: 2.0, text: '……シーン', x: 800, y: 1250, rot: 6, color: '#ffffff', size: 56, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.35, 0, 0.0, 0.25, 1.1); const T = s.P.town; T.visible = true; T.scale.setScalar(0.45); T.position.set(0.3, 0, 0.3);
      const C = s.P.clouds; C.visible = true; C.scale.setScalar(0.85); C.position.set(0, 0.95, -0.4);
      const v = at2(s, 0.75, 0.9, 0.3, -0.3); v.arm('L', 0.3, 0.4, 0.2); v.arm('R', 0.3, 0.4, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.3, brow: 0.2, look: [-0.5, 0], mouth: 'flat' });
      u.head.rotation.x = 0.3; u.reach('R', facePt(s, 0.3, -0.15, 0.35)); u.hand('R', 'pa'); u.arm('L', 0.4, 0.3, 0.3); u.hand('L', 'pa');
      u.face(lt < 1.8 ? { lid: 0.1, brow: 0.5, look: [0.6, -0.6], mouth: 'o', open: 1 } : { lid: 0.5, brow: -1, browY: 1, look: [0.6, -0.6], mouth: 'flat' }); } },
  // 11) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#2cb5a0'], show: [], hud: ['服', '1700万着'], hudColor: RED,
    cam: { p0: [0.05, 1.6, 5.8], p1: [0.05, 1.6, 5.4], l0: [0.05, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'giant_step', -11], [1.9, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 1.7; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：1歩で3km', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：服が1700万着分', x: 540, y: 600, h: 80, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 2.0, text: 'えぇ〜っ!!', x: 800, y: 1200, rot: 8, color: RED, size: 66, dur: 1.0 }],
    act(lt, s) { const hop = ease(k(lt, 0.4, 1.0)); const u = heroAt(s, -1.2 + 0.7 * hop, 0.25 * Math.sin(Math.PI * hop), 0.3, 0.4);
      const T = s.P.town; T.visible = true; T.scale.setScalar(0.35); T.position.set(-0.6, 0, 0.3);
      const sh = s.P.shirts; sh.visible = lt > 1.6; sh.position.set(0.75, 0, 0.1); sh.scale.set(1, ease(k(lt, 1.6, 2.1)), 1);
      if (lt < 1.6) { u.arm('L', 1.6, 0.4, 0.2); u.arm('R', -0.8, 0.4, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.2, brow: 0.6, look: [0.6, 0], mouth: 'smile' }); }
      else { u.arm('L', 2.6, 0.8, 0.2); u.arm('R', 2.6, 0.8, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); shock(u, [0.6, 0.3]); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'したい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'こわい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); u.arm('R', 2.8, 0.3, 0.1); u.hand('R', 'pa');
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.P.bone.userData.crack.forEach(c => { c.visible = true; }); s.P.debris.children.forEach(c => { c.position.set(0, 0, 0); });
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[背伸び]するたび', '身長が[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['身長', '×2ずつ'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
