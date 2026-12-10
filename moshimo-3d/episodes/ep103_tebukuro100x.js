// ep103_tebukuro100x (pop / arm C 身近な物が一発で巨大化): もしも手ぶくろが一発で100倍になったら？
// 型は sp_geppu2x / ep101。台本・数字・小道具は自作。
// 前提（試算・すべて仮定）: 毛糸の手ぶくろ 長さ25cm・幅12cm・片方50g、並太毛糸 40g＝80m
//   100倍 → 25m（1階3.1m で約8階建て）/ 重さ 100³＝100万倍 → 50t ＝ ゾウ10頭（1頭5t）
//   指の穴 直径2cm → 2m / 広げると 25m×12m＝300m²（テニスコート ダブルス 23.77×10.97≈261m²）
//   ふつうの毛糸で編み直す: 50t × 2m/g ＝ 1億m ＝ 10万km ＝ 地球(4万km) 2.5周
//   洗う: 学校のプール 25m×13m×1.1m ≈ 360t / ぬれると重さ2倍（仮定）→ 100t
//   落とすと 幅12m ÷ 1車線3.5m ≈ 3.4 → 3車線、運ぶのに 10t車 5台
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep103_tebukuro100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#7fc8ff', '#eef7ff', '#ff5a4f'];
const KNIT = M('#e8454a', 0.9), RIB = M('#f6f2ea', 0.95), DOT = M('#ffffff', 0.9), HOLE = M('#3a1418', 1.0);
const FLAT = -Math.PI / 2; // rotation.x to lay the glove flat (palm up, fingers toward -z, cuff toward +z)

// glove: origin = cuff bottom center, fingers along +y, length 1.0 at scale 1, width ~0.5, palm faces +z
function glove() {
  const g = G();
  const cf = cyl(0.2, 0.21, 0.24, RIB, 0, 0.12, 0, g); cf.scale.z = 0.5;
  for (const y of [0.06, 0.18]) { const r = cyl(0.212, 0.212, 0.025, KNIT, 0, y, 0, g); r.scale.z = 0.5; }
  const ho = cyl(0.17, 0.17, 0.01, HOLE, 0, -0.002, 0, g); ho.scale.z = 0.42;
  rbox(0.46, 0.44, 0.17, 0.08, KNIT, 0, 0.45, 0, g);
  [[-0.165, 0.24], [-0.055, 0.29], [0.055, 0.27], [0.165, 0.21]].forEach(([x, l]) => caps(0.056, l - 0.11, KNIT, x, 0.64 + (l - 0.11) / 2, 0, g));
  const th = caps(0.062, 0.14, KNIT, 0.27, 0.47, 0, g); th.rotation.z = -0.7;
  for (const [x, y] of [[0, 0.47], [-0.1, 0.38], [0.1, 0.38], [-0.1, 0.56], [0.1, 0.56]]) sph(0.03, DOT, x, y, 0.086, g, 1, 1, 0.4);
  return g;
}
function bldg() { const g = G(); rbox(2.4, 6.3, 2.0, 0.08, '#b9c6d8', 0, 3.15, 0, g); rbox(2.5, 0.12, 2.1, 0.04, '#8a96a8', 0, 6.33, 0, g);
  for (let f = 0; f < 8; f++) for (const x of [-0.75, 0, 0.75]) rbox(0.48, 0.4, 0.04, 0.03, '#8fd0ff', x, 0.45 + f * 0.76, 1.01, g); return g; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('big', glove()); reg('small', glove()); reg('small2', glove());
  reg('desk2', (() => { const d = G(); rbox(1.0, 0.06, 0.6, 0.02, '#e3b877', 0, 0.74, 0, d); for (const [x, z] of [[-0.44, -0.24], [0.44, -0.24], [-0.44, 0.24], [0.44, 0.24]]) cyl(0.025, 0.025, 0.72, '#9aa3ad', x, 0.36, z, d); return d; })());
  reg('bldg', bldg());
  for (let n = 1; n <= 10; n++) { const g = G(); const gray = M('#9aa3b5', 0.7); sph(0.6, gray, 0, 0.75, 0, g, 1.25, 0.85, 0.9); sph(0.36, gray, 0.75, 0.95, 0, g);
    for (const [x, z] of [[-0.4, 0.3], [-0.4, -0.3], [0.4, 0.3], [0.4, -0.3]]) cyl(0.15, 0.15, 0.5, gray, x, 0.25, z, g);
    const tr = cyl(0.07, 0.11, 0.5, gray, 1.05, 0.7, 0, g); tr.rotation.z = 0.25;
    for (const z of [0.3, -0.3]) sph(0.26, M('#b7bfce', 0.7), 0.6, 1.0, z, g, 0.3, 1, 1);
    for (const z of [0.16, -0.16]) sph(0.04, '#1b1b1f', 1.0, 1.05, z * 0.9, g); reg('ele' + n, g); }
  // tennis court 4.0 x 1.85
  reg('court', (() => { const g = G(); rbox(4.3, 0.04, 2.15, 0.01, '#2f7f52', 0, 0.02, 0, g); rbox(4.0, 0.05, 1.85, 0.01, '#3f9a5a', 0, 0.03, 0, g);
    const W = M('#ffffff', 0.8); for (const z of [-0.92, 0.92]) rbox(4.0, 0.06, 0.03, 0.005, W, 0, 0.035, z, g); for (const x of [-2.0, 2.0]) rbox(0.03, 0.06, 1.85, 0.005, W, x, 0.035, 0, g);
    rbox(0.03, 0.06, 1.85, 0.005, W, 0, 0.035, 0, g); rbox(0.03, 0.22, 2.0, 0.005, '#f2f2f2', 0, 0.13, 0, g); return g; })());
  // earth + 3 yarn rings
  reg('earth', (() => { const g = G(); sph(0.8, M('#3f8fe0', 0.5), 0, 0, 0, g); for (const [x, y, z, s] of [[0.4, 0.3, 0.6, 0.35], [-0.5, -0.2, 0.55, 0.3], [0.1, -0.5, 0.6, 0.25], [-0.2, 0.55, 0.5, 0.22]]) sph(s, M('#4fbf6a', 0.6), x, y, z, g, 1, 0.8, 0.5);
    g.userData.rings = [0.3, -0.5, 1.1].map((tl) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.88 + Math.abs(tl) * 0.04, 0.028, 8, 72), KNIT); r.rotation.set(Math.PI / 2 + tl, 0, tl * 0.5); g.add(r); return r; }); return g; })());
  reg('yarn', (() => { const g = G(); sph(0.5, KNIT, 0, 0, 0, g); for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 6, 40), M('#c8323a', 0.9)); r.rotation.set(i * 0.7, i * 1.1, 0); g.add(r); } return g; })());
  // pool 5 x 2.6
  reg('pool', (() => { const g = G(); rbox(5.4, 0.3, 3.0, 0.05, '#dfe6ee', 0, 0.15, 0, g); rbox(4.9, 0.05, 2.5, 0.02, M('#4fb6e8', 0.15), 0, 0.29, 0, g);
    for (const z of [-0.6, 0, 0.6]) rbox(4.8, 0.02, 0.03, 0.005, '#ffffff', 0, 0.32, z, g); return g; })());
  // rain
  { const g = G(); g.userData.items = []; for (let i = 0; i < 46; i++) g.userData.items.push(caps(0.016, 0.22, M('#8fc8ff', 0.3), 0, 0, 0, g)); reg('rain', g); }
  // road along x, 4 lanes (z -2.1 .. 2.1)
  reg('road', (() => { const g = G(); rbox(14, 0.03, 4.4, 0.01, '#4a4f58', 0, 0.015, 0, g);
    for (const z of [-2.12, 2.12]) rbox(14, 0.04, 0.06, 0.01, '#ffffff', 0, 0.035, z, g);
    for (const z of [-1.05, 1.05]) for (let x = -6.5; x < 7; x += 1.2) rbox(0.6, 0.04, 0.05, 0.01, '#ffffff', x, 0.035, z, g);
    rbox(14, 0.04, 0.06, 0.01, YEL, 0, 0.035, 0, g); return g; })());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) g.userData.items.push(sph(0.16, M('#ffffff', 0.9), 0, 0, 0, g)); reg('puffs', g); }
  for (let n = 0; n < 5; n++) { const g = G(); const col = ['#ff8a5a', '#3f6fbf', '#3fb37a', '#ffd23a', '#c79bff'][n];
    rbox(2.0, 2.6, 2.4, 0.15, col, 3.2, 1.7, 0, g); rbox(1.2, 0.9, 2.42, 0.08, '#8fd0ff', 3.4, 2.3, 0, g);
    rbox(6.2, 2.6, 2.4, 0.1, '#f2f2f2', -0.9, 2.1, 0, g); rbox(8.4, 0.4, 2.2, 0.05, '#3a4250', 0.2, 0.75, 0, g);
    for (const x of [-3.0, -1.6, 3.2]) for (const z of [1.15, -1.15]) { const w = cyl(0.5, 0.5, 0.3, '#1f2328', x, 0.5, z, g); w.rotation.x = Math.PI / 2; }
    reg('truck' + n, g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
// upright giant glove (fingers up)
function bigUp(s, x, z, sc, ry = 0, tilt = 0) { const b = s.P.big; b.visible = sc > 0.01; b.position.set(x, 0, z); b.scale.setScalar(sc); b.rotation.set(0, ry, tilt); return b; }
// glove lying flat (palm up, cuff toward camera)
function bigFlat(s, x, y, z, sc, ry = 0) { const b = s.P.big; b.visible = true; b.position.set(x, y + 0.1 * sc, z); b.scale.setScalar(sc); b.rotation.order = 'YXZ'; b.rotation.set(FLAT, ry, 0); return b; }
// small glove worn on / held in a hand (covers the hand, fingers up)
function gloveOn(s, u, side, p, name = 'small') { u.reach(side, p); u.hand(side, 'pa'); const b = s.P[name]; b.visible = true; b.scale.setScalar(0.34); b.rotation.set(0, s.hero.rotation.y, side === 'L' ? 0.15 : -0.15);
  b.position.set(p.x, p.y - 0.15, p.z + 0.03); return b; }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0, dir = V(0, 0, 0.6)) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + (Math.cos(a) * 1.1 * sp + dir.x) * e, o.y + (1.2 * e - 0.6 * e * e) * sp + 0.1, o.z + (Math.sin(a) * 0.8 * sp + dir.z) * e);
    it.scale.setScalar(0.16 * (0.6 + e * 1.4)); }); }
const pop = (lt, t0, s0, s1, d = 0.28) => { if (lt < t0) return s0; const e = k(lt, t0, t0 + d); const o = Math.sin(Math.PI * k(lt, t0 + d, t0 + d + 0.3)) * 0.08;
  return s0 + (s1 - s0) * (ease(e) + o * (e >= 1)); };
function friendFly(s, lt, t0) { const w = s.hero2; w.visible = true; const fe2 = k(lt, t0 + 0.05, t0 + 0.9); const v = w.userData;
  w.position.set(1.5 + 1.8 * fe2, 9 * fe2 * fe2 + 3 * fe2, 0.8); w.rotation.set(0, -0.6, fe2 * 6);
  v.arm('L', lt > t0 ? 2.6 : 0.3, 0.5, 0.3); v.arm('R', lt > t0 ? 2.6 : 0.3, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
  v.face(lt > t0 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.5], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.3, look: [-0.6, -0.2], mouth: 'smile' }); }

// cold-open event (replayed in "weight"): glove in hand pops 100x (fingers up), desk squashed, friend blown away
function gloveBoom(lt, s, t0, hx = -0.8, big = 4.2) {
  const d = s.P.desk2; d.visible = true; d.position.set(0.7, 0, 0.3); if (lt >= t0 + 0.08) d.scale.set(1.15, 0.3, 1.15);
  const u = heroAt(s, hx, 0, 0.45, 0.4);
  if (lt < t0) { gloveOn(s, u, 'R', facePt(s, 0.3, -0.42, 0.42)); u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
    u.face({ lid: 0.3, brow: 0.5, look: [0.3, -0.3], mouth: 'smile' }); s.P.big.visible = false; }
  else { u.arm('R', 1.3, 0.7, 0.4); u.arm('L', 1.3, 0.7, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.x = -0.12 * (1 - k(lt, t0 + 0.6, t0 + 1.2));
    u.face({ lid: 0, brow: -1, browY: 1, look: [0.4, 0.5], mouth: 'o', open: 0.9 });
    const sc = pop(lt, t0, 0.24, big); bigUp(s, 1.0, -1.7, sc, -0.15, 0.05 * Math.sin(Math.max(0, lt - t0) * 5) * Math.exp(-(lt - t0)));
    burstItems(s.P.puffs, lt, t0 + 0.02, V(0.9, 1.4, -0.8), 1.2, 1.1, V(0.2, 0, 0.6)); }
  friendFly(s, lt, t0);
  return u;
}

const plan = [
  // 0) cold open: glove pops 100x, friend to the sky -> push in, hero wearing the other (normal) glove "…片っぽ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.2, 2.6, 9.0], p1: [-0.5, 1.45, 3.5], l0: [0.4, 2.0, 0], l1: [-0.72, 1.36, 0.4], hold: 1.3, dur: 1.3 },
    shake: [[0.15, 0.07, 0.5]], lines: [[0.15, 0.7]],
    sfx: [[0.0, 'text_tin', -11], [0.13, 'impact_doon', -9], [0.15, 'comic_boyon', -10], [0.3, 'collapse', -14], [0.4, 'whoosh_gust', -13], [2.2, 'comic_pico', -11]],
    stamps: [{ t: 0.12, text: 'ドドーン!!', x: 560, y: 1300, rot: -6, color: YEL, size: 92, dur: 1.0 },
      { t: 0.7, text: 'ひゅ〜ん', x: 800, y: 520, rot: 8, color: '#ffffff', size: 60, dur: 0.8 },
      { t: 2.15, text: '…片っぽ♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 64, dur: 0.85 }],
    act(lt, s) { const u = gloveBoom(lt, s, 0.15, -0.8);
      if (lt > 1.6) { u.body.rotation.x = 0; gloveOn(s, u, 'R', facePt(s, 0.24, -0.08, 0.42), 'small2'); u.arm('L', 0.5, 0.6, 0.3); u.hand('L', 'pa');
        u.face({ lid: lt > 2.1 ? 0.75 : 0.2, brow: 0.6, look: [0, 0], mouth: 'smile' }); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffb0b0', '#fff0f0', '#ff5a4f'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.15); gloveOn(s, u, 'R', facePt(s, 0.32, -0.3, 0.4)); gloveOn(s, u, 'L', facePt(s, -0.32, -0.3 + (lt > 2.2 ? 0.5 : 0), 0.4), 'small2');
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.6, look: [0.5, -0.2], mouth: 'smile' }); } },
  // 2) size: 25 cm -> 25 m = 8-storey building
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['手ぶくろ', '25m'],
    cam: { p0: [0.6, 3.6, 19.0], p1: [0.6, 3.4, 18.0], l0: [0.6, 2.9, -1.5] },
    shake: [[0.9, 0.05, 0.4]], lines: [[0.9, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.85, 'comic_boyon', -11], [0.9, 'giant_step', -11], [2.8, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '25cm → [25m]', y: 450, size: 80, border: CY, sub: '手ぶくろの長さ25cmは仮定（試算）' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: '8階建てのビルと同じ', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 0.9, text: 'ボンッ!', x: 760, y: 1180, rot: 8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { bigUp(s, -1.3, -2.6, lt < 0.85 ? 0.24 : pop(lt, 0.85, 0.24, 6.3, 0.35), 0.2);
      const b = s.P.bldg; b.visible = true; b.position.set(3.0, 0, -2.8); b.rotation.set(0, -0.25, 0);
      const u = heroAt(s, 1.0, 0, 2.6, -0.2, 1.3);
      if (lt < 0.85) { u.arm('R', 1.2, 0.4, 0.8); u.face({ lid: 0.4, brow: 0.3, look: [-0.6, -0.5], mouth: 'smile' }); }
      else { u.arm('R', 2.5, 0.6, 0.2); u.face({ lid: 0, brow: -1, browY: 1, look: [-0.5, 0.6], mouth: 'o', open: 0.9 }); }
      u.hand('R', 'pa'); u.arm('L', lt > 2.3 ? 2.5 : 0.3, 0.5, 0.2); u.hand('L', 'pa'); } },
  // 3) weight 50 t = 10 elephants (replay of the cold open)
  { sc: 'st', say: ['weight'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff8a3a'], show: [], hud: ['重さ', '50トン'], hudColor: YEL, hero2: true,
    cam: { p0: [-0.3, 2.2, 9.4], p1: [-0.3, 2.15, 9.0], l0: [-0.3, 1.9, 0] },
    lines: [[1.1, 0.5]], shake: [[1.1, 0.06, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'impact_doon', -10], [1.05, 'comic_boyon', -12], [1.2, 'whoosh_gust', -14], [2.9, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '重さ [100万倍]', y: 430, size: 80, border: YEL, sub: '100×100×100、片方50g→50トン（試算）' }] : []; },
    tags(lt) { const t0 = 2.7; return lt > t0 ? [{ t: t0, text: 'ゾウ10頭分（1頭5t）', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.0, text: 'ドドーン!', x: 800, y: 1200, rot: 8, color: RED, size: 66, dur: 0.9 }],
    act(lt, s) { gloveBoom(lt, s, 1.0, -0.7, 3.6);
      for (let i = 0; i < 10; i++) { const e = s.P['ele' + (i + 1)]; const t1 = 2.5 + i * 0.08; e.visible = lt > t1; e.scale.setScalar(0.34);
        e.position.set(-3.7 + (i % 5) * 0.72, 0.12 * Math.sin(Math.PI * k(lt, t1, t1 + 0.3)), -0.5 - Math.floor(i / 5) * 0.8); e.rotation.set(0, 0.3, 0); }
      if (lt > 2.3) { const u = s.hero.userData; u.arm('R', 1.4, 0.5, 0.3); u.face({ lid: 0, brow: -0.9, browY: 1, look: [-0.6, 0.1], mouth: 'o', open: 0.8 }); } } },
  // 4) finger hole 2 m: friend crawls into the cuff like a tunnel
  { sc: 'st', say: ['yubi'], pre: 0.12, pal: ['#ffd9a0', '#fff6e6', '#ff8a3a'], show: [], hud: ['指の穴', '直径2m'], hudColor: YEL, hero2: true,
    cam: { p0: [1.2, 2.2, 7.6], p1: [1.1, 2.1, 7.2], l0: [0.3, 1.2, -0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.3, 'whoosh_slide', -13], [2.4, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '2cm → [2m]', y: 430, size: 80, border: YEL, sub: '指の穴の直径2cmは仮定（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'しゃがんで通れるトンネル', x: 540, y: 1450, h: 92, bg: CY }] : []; },
    act(lt, s) { bigFlat(s, -0.6, 0, 0.4, 6.0, 0.25);
      const w = s.hero2; w.visible = true; const v = w.userData; const e = k(lt, 0.8, 2.8);
      w.position.set(-0.1 - 0.5 * e, 0, 2.0 - 1.6 * e); w.rotation.set(0, Math.PI + 0.25, 0); v.body.rotation.x = 0.5;
      v.arm('L', 1.6, 0.4, 0.2); v.arm('R', 1.6, 0.4, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.3, brow: 0.5, look: [0, 0], mouth: 'smile' });
      const u = heroAt(s, 1.15, 0, 2.0, -0.5); u.arm('R', 1.5, 0.5, 1.2); u.hand('R', 'choki'); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0.3, brow: 0.6, look: [0.3, 0.2], mouth: 'smile' } : { lid: 0, brow: -0.6, browY: 1, look: [-0.6, -0.2], mouth: 'o', open: 0.6 }); } },
  // 5) spread out = one tennis court
  { sc: 'st', say: ['court'], pre: 0.12, pal: ['#c8f0b0', '#f2fbe9', '#3f6fbf'], show: [], hud: ['広さ', 'テニスコート'], hudColor: YEL,
    cam: { p0: [0.0, 8.5, 7.6], p1: [0.0, 8.0, 7.2], l0: [0.0, 0.3, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [0.7, 'whoosh_swing', -12], [1.5, 'sparkle', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '25m×12m＝[300m²]', y: 430, size: 76, border: YEL, sub: 'コートはダブルス約261m²（試算）' }] : []; },
    act(lt, s) { const c = s.P.court; c.visible = true; c.position.set(1.15, 0, -1.4); c.rotation.set(0, Math.PI / 2, 0);
      const e = ease(k(lt, 0.5, 1.1)); const b = bigFlat(s, -1.25, 0, 0.6, 4.1, 0); b.rotation.set(FLAT * e, 0, 0); b.position.y = 0.1 * 4.1 * e + 0.02;
      const u = heroAt(s, 0.1, 0, 2.2, 0); u.arm('R', 2.4, 0.6, 0.2); u.arm('L', 2.4, 0.6, 0.2); u.hand('R', 'pa'); u.hand('L', 'pa');
      u.face(lt > 1.2 ? { lid: 0, brow: 0.2, browY: 1, look: [0, 0.5], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.4, look: [-0.4, 0.3], mouth: 'smile' }); } },
  // 6) knit it again with normal yarn: 100,000 km = 2.5 laps of the earth
  { sc: 'st', say: ['ito'], pre: 0.12, pal: ['#1f3a6b', '#2d4f8a', YEL], show: [], hud: ['毛糸', '10万km'], hudColor: YEL,
    cam: { p0: [0.1, 1.8, 6.3], p1: [0.1, 1.75, 5.9], l0: [0.2, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_swing', -13], [1.5, 'whoosh_swing', -13], [2.0, 'whoosh_swing', -13], [2.5, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '毛糸 [10万km]', y: 430, size: 80, border: YEL, sub: '並太40gで80m（仮定）×50トン（試算）' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: '地球2周半', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    act(lt, s) { const E = s.P.earth; E.visible = true; E.position.set(0.75, 2.1, -0.9); E.rotation.set(0.3, lt * 0.5, 0);
      E.userData.rings.forEach((r, i) => { r.visible = lt > 1.0 + i * 0.5; r.scale.setScalar(0.4 + 0.6 * ease(k(lt, 1.0 + i * 0.5, 1.4 + i * 0.5))); });
      const u = heroAt(s, -0.42, 0, 0.5, 0.35); const p = facePt(s, 0.3, -0.5, 0.4); u.reach('R', p); u.hand('R', 'gu');
      const y = s.P.yarn; y.visible = true; y.scale.setScalar(0.18); y.position.set(p.x + 0.02, p.y + 0.08, p.z + 0.08); y.rotation.set(lt * 3, lt * 2, 0);
      u.arm('L', 2.5, 0.6, 0.2); u.hand('L', 'pa'); u.face(lt > 2.0 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0.5], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.4, look: [0.5, 0.4], mouth: 'smile' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) washing needs a whole school pool
  { sc: 'st', say: ['pool'], pre: 0.12, pal: ['#8fe3ff', '#eefaff', '#ff5a4f'], show: [], hud: ['洗たく', 'プール1杯'], hudColor: RED,
    cam: { p0: [0.0, 4.4, 7.6], p1: [0.0, 4.2, 7.2], l0: [0.0, 0.7, -0.6] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'impact_don', -13], [1.6, 'comic_pico', -13], [2.2, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '水 [約360トン]', y: 430, size: 80, border: RED, sub: '25m×13m×深さ1.1mのプール（試算）' }] : []; },
    act(lt, s) { const p = s.P.pool; p.visible = true; p.position.set(0, 0, -1.2);
      const e = k(lt, 0.5, 0.9); bigFlat(s, 2.0, -0.15 + 2.5 * (1 - e) + 0.03 * Math.sin(lt * 4), -1.25, 4.0, Math.PI / 2);
      burstItems(s.P.puffs, lt, 0.9, V(0, 0.4, -1.2), 1.4, 1.2, V(0, 0, 0.4));
      const u = heroAt(s, 1.3, 0, 1.4, -0.3); u.arm('R', lt > 1.8 ? 1.5 : 0.5, 0.5, lt > 1.8 ? 1.4 : 0.3); u.arm('L', 0.4, 0.4, 0.2); u.hand('R', 'pa'); u.hand('L', 'pa');
      u.face(lt > 1.8 ? { lid: 0.6, brow: -1, browY: 1, look: [0, 0], mouth: 'flat' } : { lid: 0, brow: -0.8, browY: 1, look: [-0.6, -0.3], mouth: 'o', open: 0.8 }); } },
  // 9) wet in the rain: 100 t, hero cannot lift it
  { sc: 'st', say: ['wet'], pre: 0.12, pal: ['#9aa8c0', '#e6ebf3', '#ff5a4f'], show: [], hud: ['ぬれると', '100トン'], hudColor: RED,
    cam: { p0: [1.0, 2.4, 7.8], p1: [1.0, 2.3, 7.4], l0: [-0.4, 1.0, -0.3] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'giant_fall', -13], [2.0, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '50t → [100t]', y: 430, size: 80, border: RED, sub: 'ぬれると重さ2倍は仮定（試算）' }] : []; },
    act(lt, s) { const b = bigFlat(s, 0.2, 0, 0.1, 4.4, Math.PI / 2); b.scale.z = 4.6 * (1 - 0.15 * ease(k(lt, 1.0, 1.4)));
      const r = s.P.rain; r.visible = true; r.userData.items.forEach((d, i) => { const ph = ((lt * 1.6 + i * 0.137) % 1); d.position.set(-3.5 + (i * 0.37) % 7, 4.5 - ph * 4.6, -2.5 + (i * 0.53) % 3.5); });
      const u = heroAt(s, 0.95, 0, 0.35, -1.0); const tug = Math.sin(lt * 18) * 0.02; u.reach('L', V(0.3, 0.62 + tug, 0.6)); u.reach('R', V(0.35, 0.62 + tug, -0.1)); u.hand('L', 'gu'); u.hand('R', 'gu');
      u.body.rotation.x = 0.25; u.face({ lid: 0.7, brow: -1, browY: 1, look: [0, -0.2], mouth: 'flat' }); } },
  // 10) drop one: blocks 3 lanes, 5 trucks to carry
  { sc: 'st', say: ['lost'], pre: 0.12, pal: ['#ffd23a', '#fff8dc', '#ff5a4f'], show: [], hud: ['落とし物', '3車線'], hudColor: RED,
    cam: { p0: [0.0, 7.6, 8.4], p1: [0.0, 7.2, 8.0], l0: [0.0, 0.3, -0.6] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'impact_don', -12], [1.4, 'comic_surprise', -12], [2.6, 'giant_step', -14], [3.2, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '道路 [3車線] ふさぐ', y: 430, size: 76, border: RED, sub: '幅12m÷1車線3.5m（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.lost + 2.6; return lt > t0 ? [{ t: t0, text: '運ぶのに10トン車5台', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const rd = s.P.road; rd.visible = true; rd.position.set(0, 0, -1.0);
      const e = k(lt, 0.3, 0.6); bigFlat(s, 0.6, 1.5 * (1 - e), 0.3, 3.6, 0.0);
      for (let n = 0; n < 5; n++) { const tr = s.P['truck' + n]; tr.scale.setScalar(0.12); tr.rotation.set(0, 0, 0);
        if (n < 2) { tr.visible = true; tr.position.set(-1.5 - n * 1.2, 0, -1.55 + n * 1.05); }
        else { const t1 = 2.6 + (n - 2) * 0.2; tr.visible = lt > t1; tr.position.set(3.0 + (n - 2) * 0.0, 0.1 * Math.sin(Math.PI * k(lt, t1, t1 + 0.25)), -2.3 + (n - 2) * 1.0 + (n === 4 ? 0.2 : 0)); } }
      const u = heroAt(s, -1.25, 0, 1.3, 0.3); u.arm('L', 2.5, 0.6, 0.2); u.arm('R', 2.5, 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.4 ? { lid: 0, brow: -1, browY: 1, look: [0.4, 0.3], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: -0.4, look: [0.5, -0.4], mouth: 'o', open: 0.4 }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.7, 5.6], p1: [0.05, 1.65, 5.3], l0: [0.1, 1.45, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { bigUp(s, 1.7, -2.6, 3.2, -0.3, Math.sin(lt * 1.5) * 0.04);
      const u = heroAt(s, -0.35, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); gloveOn(s, u, 'R', facePt(s, 0.34, -0.15 + 0.08 * Math.sin(lt * 6), 0.4), 'small2');
      u.arm('L', 0.5, 0.5, 0.3); u.hand('L', 'pa'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['big', 'small', 'small2', 'desk2', 'bldg', 'ele1', 'ele2', 'ele3', 'ele4', 'ele5', 'ele6', 'ele7', 'ele8', 'ele9', 'ele10', 'court', 'earth', 'yarn', 'pool', 'rain', 'road', 'puffs', 'truck0', 'truck1', 'truck2', 'truck3', 'truck4'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[手ぶくろ]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['手ぶくろ', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
