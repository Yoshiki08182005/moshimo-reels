// ep144_chicken100x (pop / arm C 身近な物が一発で巨大化): もしもイブのチキンが一発で100倍になったら？
// 型は sp_geppu2x / ep142。台本・数字・小道具は自作。
// 前提（試算）: 骨つきもも1本 長さ15cm・200g・約300kcal・骨の太さ2cm・揚げ時間15分（すべて仮定）
//   長さ×100＝15m（1階3mで5階）、重さ×100万＝200t（ゾウ6tで33頭）、3億kcal÷2,000kcal＝15万人の1日分
//   100万本ぶん＝100万人（仙台市 約110万人・国勢調査2020）
//   熱が中まで伝わる時間は大きさの2乗：15分×1万＝約104日 → 12/24に揚げ始めて4月7日ごろ
//   骨の太さ2cm×100＝2m、100万本÷(4人×365日)＝685年
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep144_chicken100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const rnd = (i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
const HOOK = ['#ffe08a', '#fff7dc', '#d8283c'];
const MEAT = M('#c9741f', 0.45), CRISP = M('#a8561a', 0.5), BONE = M('#f6efe0', 0.4), FRILL = M('#ffffff', 0.5);
const WIN = M('#bfe6ff', 0.3), WALL = M('#f0e6d6', 0.7), ROOF = M('#c8553d', 0.6);
const SKIN = '#ffd3ad';

// drumstick along +Y, origin at the bone end, length 1
function leg() { const g = G();
  sph(0.06, BONE, -0.035, 0.035, 0, g); sph(0.06, BONE, 0.035, 0.035, 0, g);
  cyl(0.034, 0.038, 0.32, BONE, 0, 0.2, 0, g);
  cyl(0.055, 0.045, 0.06, FRILL, 0, 0.3, 0, g);
  sph(0.2, MEAT, 0, 0.64, 0, g, 1, 1.7, 1);
  for (let i = 0; i < 14; i++) { const a = i * 2.4, y = 0.45 + (i % 7) * 0.075; const r = 0.2 * Math.sqrt(Math.max(0.05, 1 - ((y - 0.64) / 0.34) ** 2));
    sph(0.035, CRISP, Math.cos(a) * r * 0.97, y, Math.sin(a) * r * 0.97, g, 1, 0.6, 1); }
  return g; }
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
  reg('small', leg()); reg('giant', leg());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 18; i++) { const o = leg(); g.add(o); g.userData.items.push(o); } reg('rain', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 24; i++) { const o = G(); sph(0.07, CRISP, 0, 0, 0, o, 1, 0.7, 1); g.add(o); g.userData.items.push(o); } reg('crumbs', g); }
  reg('tower', tower(5));
  { const g = G(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.3; const h = house(1 + (i % 2), 1.1); h.position.set(Math.cos(a) * 3.0, 0, Math.sin(a) * 1.6 - 1.0); h.rotation.y = -a + Math.PI / 2; h.scale.setScalar(0.5); g.add(h); } reg('town', g); }
  { const g = G(); cyl(1.25, 1.1, 1.2, M('#3a3d46', 0.35), 0, 0.6, 0, g); cyl(1.2, 1.2, 0.03, M('#f2b83a', 0.15), 0, 1.13, 0, g);
    const h = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.06, 8, 32), M('#2a2c33', 0.3)); h.rotation.x = Math.PI / 2; h.position.y = 1.2; g.add(h);
    g.userData.items = []; for (let i = 0; i < 16; i++) { const b = sph(0.06, M('#fff4c8', 0.2), 0, 0, 0, g); g.userData.items.push(b); } reg('pot', g); }
  { const g = G(); rbox(0.7, 0.8, 0.05, 0.02, '#ffffff', 0, 0, 0, g); rbox(0.7, 0.16, 0.06, 0.02, RED, 0, 0.34, 0, g); g.userData.items = [];
    for (let i = 0; i < 4; i++) { const p = G(); p.position.set(0, 0.26, 0.035 + i * 0.004); rbox(0.66, 0.6, 0.006, 0.004, '#ffffff', 0, -0.3, 0, p);
      for (let j = 0; j < 3; j++) rbox(0.5, 0.03, 0.002, 0.001, '#9aa1ad', 0, -0.15 - j * 0.14, 0.004, p); g.add(p); g.userData.items.push(p); } reg('cal', g); }
}
const PROPS = ['small', 'giant', 'rain', 'crumbs', 'tower', 'town', 'pot', 'cal'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
// hold the small drumstick in the right hand by the bone; p = hand point
function holdLeg(s, p, sc = 0.5, tilt = -0.35) { const w = s.hero, u = w.userData; const d = s.P.small; d.visible = true; d.scale.setScalar(sc);
  d.rotation.set(0, w.rotation.y, tilt); const off = V(0, 0.18 * sc, 0).applyEuler(d.rotation); d.position.copy(p).sub(off);
  u.reach('R', p); u.hand('R', 'gu'); return d; }
// giant lying on its side: bone end at (x, z), meat toward +X rotated by ry
function lay(s, sc, x, z, ry = 0, dropY = 0) { const g = s.P.giant; g.visible = true; g.scale.setScalar(sc);
  g.rotation.set(0, ry, -Math.PI / 2, 'YXZ'); g.position.set(x, 0.2 * sc + dropY, z); return g; }
function crumbs(s, lt, t0, o, sp = 4, sc = 1) { if (lt < t0) return; const g = s.P.crumbs; g.visible = true; const t = lt - t0;
  g.userData.items.forEach((it, i) => { const v = V((rnd(i) - 0.5) * sp, (0.5 + rnd(i + 5)) * sp * 0.8, (rnd(i + 9) - 0.3) * sp * 0.6);
    const y = o.y + v.y * t - 4 * t * t; it.position.set(o.x + v.x * t, Math.max(0.05, y), o.z + v.z * t); it.scale.setScalar(sc); it.rotation.set(t * 5 + i, i, 0); it.visible = true; }); }

// cold-open event (replayed in "weight"): giant drumstick drops from the sky -> friend flies away
const GS = 2.7, GX = -1.0, GZ = -0.6;
function blast(lt, s, t0) {
  const u = heroAt(s, -1.45, 0, 1.0, 0.45); const on = lt >= t0;
  const fall = 1 - ease(k(lt, t0 - 0.3, t0)); const bounce = on ? 0.15 * Math.exp(-(lt - t0) * 7) * Math.abs(Math.sin((lt - t0) * 18)) : 0;
  lay(s, GS, GX, GZ, -0.25, 7 * fall * fall + bounce);
  crumbs(s, lt, t0, V(GX + 1.2, 0.2, GZ + 0.3), 5, 1.4);
  const w = s.hero2; w.visible = true; const v = w.userData; const ft = lt - (t0 + 0.1);
  if (ft < 0) { w.position.set(1.6, 0, 0.6); w.rotation.set(0, -0.6, 0); v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 1.3, 0.4, 0.6); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.2, brow: 0.5, look: [-0.6, 0.4], mouth: 'o', open: 0.4 }); }
  else { w.position.set(1.6 + 3 * ft, 10 * ft - 3 * ft * ft, 0.6 - 1.5 * ft); w.rotation.set(0, -0.6, -5 * ft); w.visible = ft < 1.0;
    v.arm('L', 2.7, 0.8, 0.2); v.arm('R', 2.7, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 }); }
  if (!on) { u.arm('L', 2.4, 0.6, 0.2); u.arm('R', 2.4, 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.1, brow: 0.6, look: [0.6, 0.6], mouth: 'smile' }); }
  else { u.arm('L', 2.5, 0.8, 0.3); u.arm('R', 2.5, 0.8, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.7, 0.3], mouth: 'o', open: 1 }); u.head.rotation.x = -0.1; }
  return u;
}

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.2, 2.7, 11.8], p1: [-1.1, 1.45, 4.4], l0: [0.0, 1.5, 0], l1: [-1.45, 1.4, 1.0], hold: 1.5, dur: 2.2 },
    shake: [[0.25, 0.08, 0.6]], lines: [[0.25, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -14], [0.22, 'impact_doon', -9], [0.3, 'giant_fall', -12], [0.4, 'whoosh_gust', -10], [0.55, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: 'ドスーン!!', x: 600, y: 560, rot: -6, color: YEL, size: 96, dur: 0.9 },
      { t: 0.55, text: 'うわ〜', x: 840, y: 330, rot: 8, color: '#ffffff', size: 64, dur: 0.9 },
      { t: 2.2, text: '…ちょっと大きめ♪', x: 540, y: 1330, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { const u = blast(lt, s, 0.25);
      if (lt > 1.55) { holdLeg(s, facePt(s, 0.3, -0.5, 0.42), 0.42, -0.5); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa'); u.head.rotation.x = 0; u.head.rotation.z = -0.12;
        u.face({ lid: 0.55, brow: 0.6, look: [0.1, 0], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.6, 'comic_boyon', -12]],
    stamps: [{ t: 2.6, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdLeg(s, facePt(s, 0.3, -0.55, 0.4)); u.arm('L', 0.3, 0.3, 0.2); u.hand('L', 'pa');
      u.face(lt > 2.6 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, 0.2], mouth: 'smile' }); } },
  // 2) normal: 15 cm / 200 g
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffd1dc', '#fff3f6', '#d8283c'], show: [], hud: ['チキン', '15cm'],
    note: '骨つきもも1本 15cm・200g（仮定）',
    cam: { p0: [0.1, 1.6, 5.2], p1: [0.1, 1.55, 4.9], l0: [0.1, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'text_pa', -11], [2.4, 'comic_eat', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふつうは[15cm]', y: 450, size: 88, border: CY, sub: 'クリスマスの骨つきチキン' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.8; return lt > t0 ? [{ t: t0, text: '200グラム', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.05, 0, 0.3, 0.2); const bite = lt > 2.3 && lt < 2.9;
      holdLeg(s, facePt(s, bite ? 0.12 : 0.32, bite ? -0.3 : -0.55, 0.45), 0.5, bite ? -1.1 : -0.35); u.arm('L', 0.3, 0.3, 0.2); u.hand('L', 'pa');
      u.face(bite ? { lid: 0.5, brow: 0.6, look: [0.3, 0], mouth: 'o', open: 0.8 } : lt > 2.9 ? { lid: 0.7, brow: 0.7, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.4, -0.1], mouth: 'smile' }); } },
  // 3) 15 m / 5 floors
  { sc: 'st', say: ['len'], pre: 0.12, pal: ['#bfe3ff', '#eef8ff', '#d8283c'], show: [], hud: ['長さ', '15m'],
    note: '1階3m（仮定）',
    cam: { p0: [0.4, 2.3, 10.5], p1: [0.4, 2.2, 9.9], l0: [0.4, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.8, 'giant_step', -12], [2.6, 'comic_surprise', -13]],
    shake: [[2.0, 0.04, 0.4]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '長さ[15m]', y: 450, size: 88, border: CY, sub: '15cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.len + 1.9; return lt > t0 ? [{ t: t0, text: 'ビル5階ぶん', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.55, 0, 1.6, -0.3, 0.45);
      const b = s.P.tower; b.visible = true; b.position.set(1.6, 0, -1.2); b.scale.setScalar(0.42);
      const e = ease(k(lt, 1.6, 2.0)); const g = s.P.giant; g.visible = true; g.scale.setScalar(1.8); g.position.set(-0.75, 5 * (1 - e), -1.2); g.rotation.set(0, 0.3, 0.05);
      u.arm('L', 2.6, 0.5, 0.2); u.arm('R', 2.6, 0.5, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.x = -0.3;
      u.face(lt > 2.0 ? { lid: 0, brow: -1, browY: 1, look: [-0.3, 0.7], mouth: 'o', open: 1 } : { lid: 0.2, brow: 0.3, look: [-0.3, 0.6], mouth: 'o', open: 0.3 }); } },
  // 4) 200 t (replay of cold open)
  { sc: 'st', say: ['weight'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#d8283c'], show: [], hud: ['重さ', '200トン'], hudColor: YEL, hero2: true,
    note: '重さは100×100×100＝100万倍',
    cam: { p0: [-0.1, 2.7, 11.8], p1: [-0.1, 2.6, 11.0], l0: [-0.1, 1.6, 0] },
    shake: [[0.5, 0.05, 0.5]], lines: [[0.5, 0.6]],
    sfx: [[0.45, 'impact_doon', -11], [0.55, 'giant_fall', -12], [2.6, 'comic_surprise', -13]],
    stamps: [{ t: 0.5, text: 'ドスーン!!', x: 640, y: 1050, rot: -6, color: YEL, size: 74, dur: 0.9 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '重さ[200トン]', y: 450, size: 88, border: CY, sub: '200g×100万（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.weight + 3.0; return lt > t0 ? [{ t: t0, text: 'ゾウ33頭ぶん', x: 540, y: 640, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = blast(lt, s, 0.5);
      if (lt > 2.2) { u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.head.rotation.x = 0; u.face({ lid: 0, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.6 }); } } },
  // 5) 300 million kcal
  { sc: 'st', say: ['kcal'], pre: 0.12, pal: ['#e2d4ff', '#f6f1ff', '#7a4cff'], show: [], hud: ['カロリー', '3億kcal'], hudColor: YEL,
    note: '1本300kcal・1人1日2,000kcal（仮定）',
    cam: { p0: [0.1, 1.65, 5.0], p1: [0.1, 1.6, 4.6], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_boyon', -13], [2.8, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[3億]キロカロリー', y: 450, size: 80, border: CY, sub: '300kcal×100万（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.kcal + 2.4; return lt > t0 ? [{ t: t0, text: '15万人の1日ぶん', x: 540, y: 1180, h: 104, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.1);
      const g = s.P.rain; g.visible = true; g.userData.items.forEach((b, i) => { const e = k(lt, 0.6 + i * 0.12, 1.7 + i * 0.12); b.scale.setScalar(0.35);
        b.position.set(-1.3 + (i % 9) * 0.32, 3.0 - 3.0 * e, 0.2 + 0.6 * rnd(i)); b.rotation.set(lt * 3 + i, i, lt * 2 + i); b.visible = e > 0 && e < 1; });
      u.arm('L', 2.5, 0.6, 0.2); u.hand('L', 'pa'); holdLeg(s, facePt(s, 0.35, -0.55, 0.42));
      u.face(lt > 2.4 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.5, look: [0, 0.6], mouth: 'smile' }); } },
  // 6) 1 million people
  { sc: 'st', say: ['people'], pre: 0.12, pal: ['#ffd7a8', '#fff5ea', '#ff7a2f'], show: [], hud: ['何人前？', '100万人'], hudColor: YEL,
    note: '仙台市 約110万人（国勢調査2020）',
    cam: { p0: [0.2, 2.4, 7.6], p1: [0.2, 2.3, 7.1], l0: [0.2, 1.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'comic_pico', -12], [2.8, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[100万人]ぶん', y: 450, size: 88, border: CY, sub: '1人1本×100万本（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.people + 1.9; return lt > t0 ? [{ t: t0, text: 'ほぼ仙台市まるごと', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.9, 0.05 * Math.abs(Math.sin(lt * 4)), 1.5, -0.25, 0.8);
      s.P.town.visible = true; lay(s, 1.6, -1.4, -1.0, 0.2);
      u.arm('L', 2.7, 0.6, 0.2); u.arm('R', 2.2 + 0.3 * Math.sin(lt * 8), 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.5, brow: 0.6, look: [0, 0.2], mouth: 'o', open: 0.7 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdLeg(s, facePt(s, 0.32, -0.6, 0.42)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) 100 days to fry
  { sc: 'st', say: ['fry'], pre: 0.12, pal: ['#ffb08a', '#ffeadf', '#d8401f'], show: [], hud: ['揚げ時間', '100日'], hudColor: RED,
    note: 'ふつう15分（仮定）×大きさ²＝1万倍',
    cam: { p0: [0.1, 2.0, 6.8], p1: [0.1, 1.95, 6.3], l0: [-0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_fall', -13], [2.4, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '火が通るまで[100日]', y: 450, size: 80, border: RED, sub: '15分×1万＝約104日（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.fry + 2.2; return lt > t0 ? [{ t: t0, text: '食べごろは 4月', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.7, 0, 1.1, -0.35);
      const p = s.P.pot; p.visible = true; p.position.set(-0.8, 0, -0.6); p.scale.setScalar(1.1);
      p.userData.items.forEach((b, i) => { const ph = (lt * 1.5 + rnd(i)) % 1; b.position.set((rnd(i + 2) - 0.5) * 1.8, 1.15 + ph * 0.15, (rnd(i + 4) - 0.5) * 1.8); b.scale.setScalar(0.06 * (1 - ph) + 0.01); });
      const g = s.P.giant; g.visible = true; g.scale.setScalar(2.4); g.position.set(-0.55, 2.0, -0.6); g.rotation.set(0, 0.3, Math.PI * 0.82);
      const c = s.P.cal; c.visible = true; c.position.set(1.0, 2.25, -0.2); c.scale.setScalar(0.6); c.userData.items.forEach((pg, i) => { const f = k(lt, 0.8 + i * 0.35, 1.05 + i * 0.35); pg.rotation.x = -Math.PI * 0.9 * f; pg.visible = f < 0.99; });
      u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 2.2 ? { lid: 0.7, brow: -1, browY: 1, look: [-0.3, 0], mouth: 'flat' } : { lid: 0, brow: -1, browY: 1, look: [-0.5, 0.3], mouth: 'o', open: 0.6 }); } },
  // 9) bone 2 m thick
  { sc: 'st', say: ['bone'], pre: 0.12, pal: ['#d8f0ff', '#f4fbff', '#35a0ff'], show: [], hud: ['骨の太さ', '2m'], hudColor: RED,
    note: '骨の太さ2cm（仮定）×100',
    cam: { p0: [0.6, 1.6, 5.0], p1: [0.55, 1.55, 4.6], l0: [0.3, 1.25, -0.2] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_tsukkomi', -13], [2.4, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '骨の太さ[2m]', y: 450, size: 88, border: RED, sub: '2cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.bone + 2.4; return lt > t0 ? [{ t: t0, text: 'つかめない', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const sc = 6; const g = s.P.giant; g.visible = true; g.scale.setScalar(sc); g.rotation.set(0, -0.6, Math.PI / 2, 'YXZ'); g.position.set(0.0, 0.2 * sc, -0.6);
      const u = heroAt(s, 0.75, 0, 0.1, -0.8); const wob = 0.03 * Math.sin(lt * 14);
      u.reach('L', V(0.3, 1.5 + wob, -0.3)); u.reach('R', V(0.36, 0.98 - wob, -0.2)); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.body.rotation.x = 0.05;
      u.face(lt > 2.3 ? { lid: 0.7, brow: -1, browY: 1, look: [0.6, 0], mouth: 'flat' } : { lid: 0.85, brow: -0.8, browY: 1, look: [-0.4, 0.2], mouth: 'o', open: 0.5 }); } },
  // 10) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0e4', '#effbf6', '#1aa37a'], show: [], hud: ['家族4人で', '685年'], hudColor: RED, hero2: true,
    note: '100万本÷(4人×365日)（試算）',
    cam: { p0: [0.0, 1.8, 6.2], p1: [0.0, 1.75, 5.8], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'comic_pico', -12], [2.3, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.3; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：ずっと冷めない', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：毎日食べても685年', x: 540, y: 600, h: 80, bg: RED, fg: '#ffffff' }); return r; },
    act(lt, s) { const late = lt > 2.3; const u = heroAt(s, -0.7, 0, 0.6, 0.25);
      lay(s, 2.2, -1.2, -2.6, 0.1);
      const w = s.hero2; w.visible = true; w.position.set(0.7, 0, 0.6); w.rotation.set(0, -0.25, 0); const v = w.userData;
      if (!late) { u.arm('L', 2.6, 0.6, 0.2); u.arm('R', 2.6, 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.5, brow: 0.6, look: [0.3, 0], mouth: 'smile' });
        v.arm('L', 2.6, 0.6, 0.2); v.arm('R', 2.6, 0.6, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.5, brow: 0.6, look: [-0.3, 0], mouth: 'smile' }); }
      else { u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.face({ lid: 0, brow: -1, browY: 1, look: [0.3, 0.3], mouth: 'o', open: 0.7 });
        v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 0.3, 0.3, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.8, brow: -1, browY: 1, look: [-0.3, -0.2], mouth: 'flat' });
        const c = s.P.cal; c.visible = true; c.position.set(0, 1.85, -0.4); c.scale.setScalar(0.75); c.userData.items.forEach((pg, i) => { const f = k(lt, 2.5 + i * 0.4, 2.75 + i * 0.4); pg.rotation.x = -Math.PI * 0.9 * f; pg.visible = f < 0.99; }); } } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.35, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.1, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '食べたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1495, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdLeg(s, facePt(s, 0.32, -0.55, 0.42)); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa');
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
  pop: true, title: ['もしも[イブのチキン]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['チキン', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
