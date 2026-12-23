// ep142_juubako100x (pop / arm C 身近な物が一発で巨大化): もしもおせちの重箱が一発で100倍になったら？
// 型は sp_geppu2x / ep137。台本・数字・小道具は自作。
// 前提（試算）: 三段重 ひと辺18cm・高さ15cm・3〜4人前・中身1.5kg・黒豆1粒0.7g（すべて仮定）
//   ひと辺×100＝18m、高さ×100＝15m（1階3mで5階）、体積×100万＝4,860m³（プール25×13×1.2m＝390m³で12杯）
//   黒豆0.7g×100万＝700kg（軽自動車なみ）、平均2万9296円（帝国データバンク 2027年正月おせち調査）×100万＝293億円
//   3.5人前×100万＝350万人分（横浜市 約377万人・国勢調査2020）、ふた 18×18×1m×0.5t/m³＝162t（ゾウ6tで27頭）
//   中身は100万箱ぶん ÷ 1日1箱 ＝ 2,740年
import { run, THREE, V, clamp, ease, canvasTex } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep142_juubako100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const YAX = new THREE.Vector3(0, 1, 0);
const rnd = (i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
const HOOK = ['#ffe08a', '#fff7dc', '#d8283c'];
const LAC = M('#1d1416', 0.25), LRED = M('#b3172b', 0.35), GOLD = M('#f2c14e', 0.3), WIN = M('#bfe6ff', 0.3), WALL = M('#f0e6d6', 0.7), ROOF = M('#c8553d', 0.6);
const BEAN = M('#1a1420', 0.15);
const SKIN = '#ffd3ad';
const FOOD = [['#1a1420', 'bean'], ['#ff6b4a', 'ebi'], ['#ffd23a', 'tama'], ['#ffb3c6', 'kama'], ['#ffc83a', 'kuri'], ['#f0a020', 'kazu']];

// food piece (~0.1 size)
function food(i) { const g = G(); const [c, t] = FOOD[i % FOOD.length];
  if (t === 'bean') { for (let j = 0; j < 3; j++) sph(0.035, BEAN, (j - 1) * 0.05, 0.03, 0.02 * j, g); }
  else if (t === 'ebi') { const m = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.022, 8, 16, Math.PI * 1.3), M(c, 0.4)); m.rotation.x = -Math.PI / 2; m.position.y = 0.03; m.castShadow = true; g.add(m); }
  else if (t === 'tama') rbox(0.12, 0.06, 0.08, 0.015, c, 0, 0.03, 0, g);
  else if (t === 'kama') { rbox(0.12, 0.05, 0.06, 0.02, c, 0, 0.035, 0, g); rbox(0.12, 0.03, 0.065, 0.01, '#ffffff', 0, 0.012, 0, g); }
  else if (t === 'kuri') sph(0.045, c, 0, 0.04, 0, g);
  else rbox(0.11, 0.04, 0.05, 0.02, c, 0, 0.02, 0, g);
  return g; }
// 3-tier box: width 1, bottom at origin; tiers 0.28 each (top at 0.84); top tier open with food
function jubako(withFood = true) { const g = G();
  for (let i = 0; i < 3; i++) { const y = i * 0.28; rbox(1.0, 0.27, 1.0, 0.03, LAC, 0, y + 0.135, 0, g); rbox(1.01, 0.025, 1.01, 0.01, GOLD, 0, y + 0.02, 0, g); }
  rbox(0.92, 0.02, 0.92, 0.01, LRED, 0, 0.83, 0, g);
  for (const x of [-0.155, 0.155]) rbox(0.015, 0.06, 0.92, 0.005, LRED, x, 0.85, 0, g);
  for (const z of [-0.155, 0.155]) rbox(0.92, 0.06, 0.015, 0.005, LRED, 0, 0.85, z, g);
  if (withFood) for (let cx = -1; cx <= 1; cx++) for (let cz = -1; cz <= 1; cz++) { const n = (cx + 1) * 3 + cz + 1;
    for (let j = 0; j < 2; j++) { const f = food(n); f.position.set(cx * 0.3 + (j - 0.5) * 0.12, 0.84, cz * 0.3 + (j - 0.5) * 0.06); f.scale.setScalar(1.1); g.add(f); } }
  return g; }
function lid() { const g = G(); rbox(1.04, 0.09, 1.04, 0.03, LAC, 0, 0.045, 0, g); rbox(1.05, 0.02, 1.05, 0.01, GOLD, 0, 0.01, 0, g);
  const m = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 8, 24), GOLD); m.rotation.x = -Math.PI / 2; m.position.y = 0.095; g.add(m); return g; }
function stick(m, a, b) { const d = b.clone().sub(a); const l = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(YAX, d.normalize()); m.scale.set(1, l, 1); m.visible = true; }
function house(fl, w = 1.6) { const g = G(); const h = fl * 0.85;
  rbox(w, h, 1.3, 0.05, WALL, 0, h / 2, 0, g);
  for (let f = 0; f < fl; f++) for (const c of [-1, 1]) rbox(0.36, 0.4, 0.04, 0.04, WIN, c * w * 0.25, 0.45 + f * 0.85, 0.66, g);
  const r = cyl(0, w * 0.78, 0.6, ROOF, 0, h + 0.3, 0, g); r.rotation.y = Math.PI / 4; r.scale.z = 0.85; return g; }
function tower(fl) { const g = G(); const h = fl * 0.85, w = 2.2;
  rbox(w, h, 1.4, 0.05, '#cfd8e6', 0, h / 2, 0, g);
  for (let f = 0; f < fl; f++) for (const c of [-1.5, -0.5, 0.5, 1.5]) rbox(0.36, 0.45, 0.04, 0.04, WIN, c * 0.48, 0.45 + f * 0.85, 0.71, g);
  return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('small', jubako()); reg('giant', jubako()); reg('lid', lid()); reg('glid', lid());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 30; i++) { const o = G(); sph(0.09, BEAN, 0, 0, 0, o); sph(0.02, '#ffffff', 0.04, 0.05, 0.06, o); g.add(o); g.userData.items.push(o); } reg('goods', g); }
  reg('tower', tower(5));
  { const g = G(); g.userData.items = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.3; const h = house(1 + (i % 2), 1.1); h.position.set(Math.cos(a) * 3.0, 0, Math.sin(a) * 1.6 - 1.0); h.rotation.y = -a + Math.PI / 2; h.scale.setScalar(0.5); g.add(h); g.userData.items.push(h); } reg('town', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 6; i++) { const b = G(); rbox(0.34, 0.16, 0.008, 0.01, '#5fae6b', 0, 0, 0, b); rbox(0.3, 0.12, 0.004, 0.008, '#cfe9c8', 0, 0, 0.005, b); g.add(b); g.userData.items.push(b); } reg('bills', g); }
  { const g = G(); rbox(3.2, 0.12, 1.7, 0.04, '#ffffff', 0, 0.06, 0, g); rbox(3.0, 0.1, 1.5, 0.03, '#4fb8ff', 0, 0.09, 0, g);
    for (let i = 1; i < 6; i++) rbox(0.02, 0.02, 1.5, 0.01, '#ffffff', -1.5 + i * 0.5, 0.15, 0, g); reg('pool', g); }
  { const g = G(); rbox(0.7, 0.8, 0.05, 0.02, '#ffffff', 0, 0, 0, g); rbox(0.7, 0.16, 0.06, 0.02, RED, 0, 0.34, 0, g); g.userData.items = [];
    for (let i = 0; i < 4; i++) { const p = G(); p.position.set(0, 0.26, 0.035 + i * 0.004); rbox(0.66, 0.6, 0.006, 0.004, '#ffffff', 0, -0.3, 0, p);
      for (let j = 0; j < 3; j++) rbox(0.5, 0.03, 0.002, 0.001, '#9aa1ad', 0, -0.15 - j * 0.14, 0.004, p); g.add(p); g.userData.items.push(p); } reg('cal', g); }
}
const PROPS = ['small', 'giant', 'lid', 'glid', 'goods', 'tower', 'town', 'bills', 'pool', 'cal'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
// hold the small box with both hands at its sides; p = box center
function holdBox(s, p, sc = 0.36, lidOn = true) { const w = s.hero, u = w.userData; const d = s.P.small; d.visible = true; d.scale.setScalar(sc);
  d.position.copy(p).add(V(0, -0.45 * sc, 0)); d.rotation.set(0, w.rotation.y, 0);
  const side = V(0.5 * sc + 0.03, -0.05 * sc, 0).applyEuler(new THREE.Euler(0, w.rotation.y, 0));
  u.reach('L', p.clone().sub(side)); u.reach('R', p.clone().add(side)); u.hand('L', 'pa'); u.hand('R', 'pa');
  if (lidOn) { const l = s.P.lid; l.visible = true; l.scale.setScalar(sc); l.position.copy(d.position).add(V(0, 0.84 * sc, 0)); l.rotation.copy(d.rotation); }
  return d; }
// beans shooting out of o along dir, falling to the floor
function pour(s, lt, t0, o, dir, sp = 5, sc = 1, n = 30) { if (lt < t0) return; const g = s.P.goods; g.visible = true; const t = lt - t0;
  g.userData.items.forEach((it, i) => { if (i >= n) { it.visible = false; return; } const td = t - 0.03 * i * rnd(i + 3); if (td < 0) { it.visible = false; return; }
    const v = dir.clone().multiplyScalar(sp * (0.55 + 0.6 * rnd(i))).add(V((rnd(i + 7) - 0.5) * sp * 0.5, (rnd(i + 8) - 0.2) * sp * 0.45, (rnd(i + 9) - 0.5) * sp * 0.5));
    const gy = 6; const fl = 0.09 * sc; const a = 0.5 * gy, b = v.y, c0 = o.y - fl; const tl = (b + Math.sqrt(b * b + 4 * a * c0)) / (2 * a); const tt = Math.min(td, tl);
    const roll = Math.max(0, td - tl) * 0.8;
    it.position.set(o.x + v.x * (tt + roll), Math.max(fl, o.y + v.y * tt - a * tt * tt), o.z + v.z * (tt + roll)); const sp2 = td * 6; it.rotation.set(sp2 + i, sp2 * 0.7 + i * 2, sp2 * 0.4); it.scale.setScalar(sc); it.visible = true; }); }

// cold-open event (replayed in "bean"): hero lifts the giant lid -> giant black beans burst out -> friend flies away
const GX = -0.45, GS = 1.5;
const MOUTH = V(GX, GS * 0.86, 0), MDIR = V(0.75, 1, 0.15).normalize();
function blast(lt, s, t0) {
  const u = heroAt(s, -1.35, 0, 0.95, 0.5); const on = lt >= t0;
  const g = s.P.giant; g.visible = true; const kick = on ? 1 + 0.06 * Math.exp(-(lt - t0) * 6) * Math.cos((lt - t0) * 30) : 1;
  g.scale.set(GS, GS * kick, GS); g.position.set(GX, 0, 0); g.rotation.set(0, 0.25, 0);
  const l = s.P.glid; l.visible = true; l.scale.setScalar(GS); const ft0 = Math.max(0, lt - t0);
  const pre = ease(k(lt, t0 - 0.35, t0));
  l.position.set(GX - 0.6 * ft0, GS * 0.84 + 0.08 * pre + 4 * ft0 - 3 * ft0 * ft0, -0.5 * ft0); l.rotation.set(-0.15 * pre - 3 * ft0, 0.25, 0.4 * ft0); l.visible = ft0 < 1.4;
  pour(s, lt, t0, MOUTH.clone(), MDIR, 6.0, 2.6);
  const hp = V(GX - 0.62, GS * 0.86 + 0.1 * pre, 0.55);
  if (!on || lt - t0 < 0.15) { u.reach('L', hp.clone().add(V(-0.1, 0, 0))); u.reach('R', hp.clone().add(V(0.15, 0, 0.12))); u.hand('L', 'gu'); u.hand('R', 'gu'); }
  const w = s.hero2; w.visible = true; const v = w.userData; const ft = lt - (t0 + 0.2);
  if (ft < 0) { w.position.set(1.7, 0, 0.5); w.rotation.set(0, -0.6, 0); v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 1.3, 0.4, 0.6); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.2, brow: 0.5, look: [-0.6, -0.2], mouth: 'smile' }); }
  else { w.position.set(1.7 + 3 * ft, 10 * ft - 3 * ft * ft, 0.5 - 1.5 * ft); w.rotation.set(0, -0.6, -5 * ft); w.visible = ft < 1.0;
    v.arm('L', 2.7, 0.8, 0.2); v.arm('R', 2.7, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 }); }
  if (!on) { u.face({ lid: 0.1, brow: 0.6, look: [0.6, 0.4], mouth: 'smile' }); }
  else if (lt - t0 < 1.3) { u.arm('L', 2.5, 0.8, 0.3); u.arm('R', 2.5, 0.8, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.7, 0.3], mouth: 'o', open: 1 }); u.head.rotation.x = -0.1; }
  return u;
}

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.2, 2.7, 11.8], p1: [-1.0, 1.45, 4.3], l0: [0.2, 1.7, 0], l1: [-1.35, 1.4, 0.95], hold: 1.5, dur: 2.2 },
    shake: [[0.25, 0.08, 0.6]], lines: [[0.25, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -14], [0.22, 'impact_doon', -9], [0.3, 'collapse', -12], [0.4, 'whoosh_gust', -10], [0.55, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: 'ゴロゴロッ!!', x: 600, y: 560, rot: -6, color: YEL, size: 92, dur: 0.9 },
      { t: 0.55, text: 'うわ〜', x: 840, y: 330, rot: 8, color: '#ffffff', size: 64, dur: 0.9 },
      { t: 2.2, text: '…まめ、でかっ', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const u = blast(lt, s, 0.25);
      if (lt > 1.55) { const p = facePt(s, 0.3, -0.42, 0.45); const it = s.P.goods.userData.items[2]; it.position.copy(p).add(V(0.02, 0.12, 0.03)); it.scale.setScalar(1.6); it.rotation.set(0.2, 0.3, 0);
        u.reach('R', p); u.hand('R', 'gu'); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa'); u.head.rotation.x = 0; u.head.rotation.z = -0.12;
        u.face({ lid: 0.55, brow: 0.6, look: [0.1, 0], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.6, 'comic_boyon', -12]],
    stamps: [{ t: 2.6, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdBox(s, facePt(s, 0, -0.62, 0.42));
      u.face(lt > 2.6 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 2) normal: 18 cm / 3-4 servings
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffd1dc', '#fff3f6', '#d8283c'], show: [], hud: ['重箱', '18cm'],
    note: 'ひと辺18cm・高さ15cm・3段（仮定）',
    cam: { p0: [0.1, 1.6, 5.2], p1: [0.1, 1.55, 4.9], l0: [0.1, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'text_pa', -11], [2.4, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふつうは[18cm]', y: 450, size: 88, border: CY, sub: 'お正月の三段重' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.6; return lt > t0 ? [{ t: t0, text: '3〜4人前', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.05, 0, 0.3, 0.2); const p = facePt(s, 0.05, -0.6, 0.45); holdBox(s, p, 0.36, lt < 1.2);
      if (lt >= 1.2) { const l = s.P.lid; l.visible = true; l.scale.setScalar(0.36); l.position.set(0.75, 0.0, 0.2); }
      u.face(lt > 1.3 ? { lid: 0.6, brow: 0.7, look: [0.2, -0.5], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.2, -0.4], mouth: 'smile' }); } },
  // 3) 18 m / 5 floors
  { sc: 'st', say: ['len'], pre: 0.12, pal: ['#bfe3ff', '#eef8ff', '#d8283c'], show: [], hud: ['ひと辺', '18m'],
    note: '1階3m（仮定）',
    cam: { p0: [0.4, 2.3, 10.5], p1: [0.4, 2.2, 9.9], l0: [0.4, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.8, 'giant_step', -12], [2.6, 'comic_surprise', -13]],
    shake: [[2.0, 0.04, 0.4]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと辺[18m]', y: 450, size: 88, border: CY, sub: '18cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.len + 1.9; return lt > t0 ? [{ t: t0, text: '高さ15m＝ビル5階', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.55, 0, 1.6, -0.3, 0.45);
      const b = s.P.tower; b.visible = true; b.position.set(1.6, 0, -1.2); b.scale.setScalar(0.42);
      const e = ease(k(lt, 1.6, 2.0)); const g = s.P.giant; g.visible = true; g.scale.setScalar(2.1); g.position.set(-0.75, 5 * (1 - e), -1.2); g.rotation.set(0, 0.2, 0);
      const l = s.P.glid; l.visible = true; l.scale.setScalar(2.1); l.position.set(-0.75, 5 * (1 - e) + 2.1 * 0.84, -1.2); l.rotation.set(0, 0.2, 0);
      u.arm('L', 2.6, 0.5, 0.2); u.arm('R', 2.6, 0.5, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.x = -0.3;
      u.face(lt > 2.0 ? { lid: 0, brow: -1, browY: 1, look: [-0.3, 0.7], mouth: 'o', open: 1 } : { lid: 0.2, brow: 0.3, look: [-0.3, 0.6], mouth: 'o', open: 0.3 }); } },
  // 4) bean 1 m / 700 kg (replay of cold open)
  { sc: 'st', say: ['bean'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#d8283c'], show: [], hud: ['黒豆1粒', '700kg'], hudColor: YEL, hero2: true,
    note: '黒豆1粒0.7g（仮定）×100万倍',
    cam: { p0: [-0.1, 2.7, 11.8], p1: [-0.1, 2.6, 11.0], l0: [-0.1, 1.6, 0] },
    shake: [[0.5, 0.05, 0.5]], lines: [[0.5, 0.6]],
    sfx: [[0.45, 'impact_doon', -11], [0.55, 'collapse', -12], [2.4, 'comic_surprise', -13]],
    stamps: [{ t: 0.5, text: 'ゴロゴロッ!!', x: 640, y: 1050, rot: -6, color: YEL, size: 74, dur: 0.9 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '黒豆1粒[1m]', y: 450, size: 88, border: CY, sub: '1cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.bean + 1.9; return lt > t0 ? [{ t: t0, text: '約700kg＝軽自動車なみ', x: 540, y: 640, h: 88, bg: YEL }] : []; },
    act(lt, s) { const u = blast(lt, s, 0.5);
      if (lt > 2.2) { u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.head.rotation.x = 0; u.face({ lid: 0, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.6 }); } } },
  // 5) 29.3 billion yen
  { sc: 'st', say: ['yen'], pre: 0.12, pal: ['#e2d4ff', '#f6f1ff', '#7a4cff'], show: [], hud: ['お値段', '293億円'], hudColor: YEL,
    note: '平均2万9296円（帝国データバンク2026）',
    cam: { p0: [0.1, 1.65, 5.0], p1: [0.1, 1.6, 4.6], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'coin_toss', -12], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '重箱[100万個]ぶん', y: 450, size: 80, border: CY, sub: '体積100³＝100万倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.yen + 2.6; return lt > t0 ? [{ t: t0, text: 'なんと 293億円', x: 540, y: 1180, h: 104, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.1);
      const g = s.P.bills; g.visible = true; g.userData.items.forEach((b, i) => { const e = k(lt, 0.7 + i * 0.15, 1.8 + i * 0.15); b.position.set(-0.6 + i * 0.25, 2.6 - 2.6 * e, 0.8 + 0.1 * Math.sin(i)); b.rotation.set(0.5 + lt * 2 + i, i, 0.3 * i); b.visible = e > 0 && e < 1; });
      const p = facePt(s, 0, -0.7, 0.55); u.reach('L', p.clone().add(V(-0.2, 0, 0))); u.reach('R', p.clone().add(V(0.2, 0, 0))); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 2.4 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.5, look: [0, 0.4], mouth: 'smile' }); } },
  // 6) 3.5 million people
  { sc: 'st', say: ['people'], pre: 0.12, pal: ['#ffd7a8', '#fff5ea', '#ff7a2f'], show: [], hud: ['何人前？', '350万人'], hudColor: YEL,
    note: '横浜市 約377万人（国勢調査2020）',
    cam: { p0: [0.2, 2.4, 7.6], p1: [0.2, 2.3, 7.1], l0: [0.2, 1.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'comic_pico', -12], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[350万人]ぶん', y: 450, size: 88, border: CY, sub: '3.5人前×100万（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.people + 1.6; return lt > t0 ? [{ t: t0, text: 'ほぼ横浜市まるごと', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.7, 0.05 * Math.abs(Math.sin(lt * 4)), 1.5, -0.25, 0.8);
      const t = s.P.town; t.visible = true; const g = s.P.giant; g.visible = true; g.scale.setScalar(1.5); g.position.set(-0.4, 0, -1.0); g.rotation.set(0, 0.3, 0);
      u.arm('L', 2.7, 0.6, 0.2); u.arm('R', 2.2 + 0.3 * Math.sin(lt * 8), 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.5, brow: 0.6, look: [0, 0.2], mouth: 'o', open: 0.7 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdBox(s, facePt(s, 0, -0.65, 0.42));
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) lid 160 t
  { sc: 'st', say: ['lid'], pre: 0.12, pal: ['#ffb08a', '#ffeadf', '#d8401f'], show: [], hud: ['ふた', '160トン'], hudColor: RED,
    note: '厚さ1m・木0.5t/m³（仮定）',
    cam: { p0: [0.4, 1.8, 6.4], p1: [0.4, 1.75, 6.0], l0: [0.1, 1.3, 0] },
    shake: [[1.6, 0.03, 0.3]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_fall', -13], [1.6, 'giant_step', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふた[160トン]', y: 450, size: 88, border: RED, sub: '18m×18m×1m（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.lid + 1.6; return lt > t0 ? [{ t: t0, text: 'ゾウ27頭ぶん', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.75, 0, 1.0, -0.35, 1.0); u.body.rotation.x = 0.06;
      const g = s.P.giant; g.visible = true; g.scale.setScalar(1.9); g.position.set(-1.0, 0, -0.9); g.rotation.set(0, 0.15, 0);
      const l = s.P.glid; l.visible = true; l.scale.setScalar(1.9); const up = 0.03 * Math.max(0, Math.sin(lt * 9)) * (lt < 1.6 ? 1 : 0);
      l.position.set(-1.0, 1.9 * 0.84 + up, -0.9); l.rotation.set(0, 0.15, 0);
      const hp = V(-0.05, 1.62 + up, 0.0); u.reach('L', hp.clone().add(V(-0.15, 0, 0.05))); u.reach('R', hp.clone().add(V(0.1, 0, 0.25))); u.hand('L', 'gu'); u.hand('R', 'gu');
      u.face(lt > 1.6 ? { lid: 0.7, brow: -1, browY: 1, look: [0.4, 0], mouth: 'flat' } : { lid: 0.85, brow: -0.8, browY: 1, look: [-0.3, 0.2], mouth: 'o', open: 0.5 }); } },
  // 9) fridge = 12 pools
  { sc: 'st', say: ['cold'], pre: 0.12, pal: ['#d8f0ff', '#f4fbff', '#35a0ff'], show: [], hud: ['冷やす場所', 'プール12杯'], hudColor: RED,
    note: 'プール25×13×1.2m（仮定）',
    cam: { p0: [0.3, 2.2, 6.6], p1: [0.3, 2.1, 6.2], l0: [0.3, 1.0, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_surprise', -13], [2.2, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'プール[12杯]ぶん', y: 450, size: 84, border: RED, sub: '4,860m³÷390m³（試算）' }] : []; },
    act(lt, s) { const u = heroAt(s, 0.8, 0, 1.4, -0.3, 0.9); u.body.position.x = 0.012 * Math.sin(lt * 40);
      const p = s.P.pool; p.visible = true; p.position.set(-0.3, 0, -0.4); p.scale.setScalar(0.9);
      const g = s.P.giant; g.visible = true; g.scale.setScalar(0.8); g.position.set(-1.0, 0.15, -0.4); g.rotation.set(0, 0.2, 0);
      const q = facePt(s, 0, -0.55, 0.3); u.reach('L', q.clone().add(V(0.18, 0, 0))); u.reach('R', q.clone().add(V(-0.18, 0.04, 0))); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.2 ? { lid: 0, brow: -1, browY: 1, look: [-0.5, -0.2], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.2, look: [-0.5, -0.3], mouth: 'flat' }); } },
  // 10) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0e4', '#effbf6', '#1aa37a'], show: [], hud: ['1日1箱で', '2700年'], hudColor: RED, hero2: true,
    note: '中身は100万箱ぶん（試算）',
    cam: { p0: [0.0, 1.8, 6.2], p1: [0.0, 1.75, 5.8], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'comic_pico', -12], [2.8, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.8; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：親戚全員 呼び放題', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：1日1箱でも2700年', x: 540, y: 600, h: 80, bg: RED, fg: '#ffffff' }); return r; },
    act(lt, s) { const late = lt > 2.8; const u = heroAt(s, -0.7, 0, 0.6, 0.25);
      const g = s.P.giant; g.visible = true; g.scale.setScalar(2.2); g.position.set(0, 0, -2.6); g.rotation.set(0, 0.1, 0);
      const w = s.hero2; w.visible = true; w.position.set(0.7, 0, 0.6); w.rotation.set(0, -0.25, 0); const v = w.userData;
      if (!late) { u.arm('L', 2.6, 0.6, 0.2); u.arm('R', 2.6, 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.5, brow: 0.6, look: [0.3, 0], mouth: 'smile' });
        v.arm('L', 2.6, 0.6, 0.2); v.arm('R', 2.6, 0.6, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.5, brow: 0.6, look: [-0.3, 0], mouth: 'smile' }); }
      else { u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.face({ lid: 0, brow: -1, browY: 1, look: [0.3, 0.3], mouth: 'o', open: 0.7 });
        v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 0.3, 0.3, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.8, brow: -1, browY: 1, look: [-0.3, -0.2], mouth: 'flat' });
        const c = s.P.cal; c.visible = true; c.position.set(0, 1.85, -0.4); c.scale.setScalar(0.75); c.userData.items.forEach((pg, i) => { const f = k(lt, 3.0 + i * 0.4, 3.25 + i * 0.4); pg.rotation.x = -Math.PI * 0.9 * f; pg.visible = f < 0.99; }); } } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.35, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.1, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1495, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdBox(s, facePt(s, 0, -0.62, 0.42));
      u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  M(SKIN).color.set(SKIN);
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.P.goods.userData.items.forEach(o => { o.visible = true; o.scale.setScalar(1); });
  s.hero.scale.setScalar(1); s.hero2.position.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[おせちの重箱]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['重箱', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
