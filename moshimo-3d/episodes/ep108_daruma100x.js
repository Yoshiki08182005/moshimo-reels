// ep108_daruma100x (pop / arm C 身近な物が一発で巨大化): もしもだるまが一発で100倍になったら？
// 型は sp_geppu2x / ep101。台本・数字・小道具は自作。
// 前提（試算）: だるま 高さ30cm（高崎だるま10号の寸法例 28×26×30cm）・重さ400g（仮定）
//   100倍 → 30m（10階建て、1階3m）/ 重さ 100³＝100万倍 → 400t ＝ ゾウ80頭（1頭5t）
//   目の直径4cm（仮定）→ 4m、面積12.6m² ＞ 6畳 9.72m²
//   倒すのに指1本0.5N（仮定）→ 力は重さに比例して100万倍 → 50万N ＝ 大人1000人（1人500N）
//   揺れ1往復0.6秒（仮定）→ 振り子と同じく√100＝10倍 → 6秒
//   30°傾けて離すと頭の速さ ≈ 30m×π/6 × 2π/6秒 ≈ 16.4m/s ≈ 時速59km
//   床：400t×9.8 ÷ 底面（直径20m）314m² ≈ 12,500N/m² ＝ 住宅の居室の床の基準1,800N/m²（建築基準法施行令85条）の約7倍
//   運ぶ：400t ÷ 10t ＝ 40台
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep108_daruma100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffcf6b', '#fff6e0', '#ff5a4f'];
const DR = M('#e2302a', 0.45), WH = M('#fff8ee', 0.7), BK = M('#1b1b1f', 0.5), GD = M('#f2c14e', 0.35), SKN = M('#ffe2c4', 0.7);

// daruma: origin bottom center, height 1.0 at scale 1; userData.b = inner group (tilt around the bottom)
function daruma(oneEye = true) {
  const g = G(), b = G(); g.add(b);
  sph(0.5, DR, 0, 0.47, 0, b, 0.93, 0.95, 0.87);
  sph(0.27, SKN, 0, 0.62, 0.3, b, 1.05, 0.85, 0.5);           // face
  for (const sx of [-1, 1]) {
    sph(0.085, WH, sx * 0.11, 0.66, 0.42, b, 1, 1, 0.35);       // eye whites
    const br = rbox(0.13, 0.035, 0.03, 0.015, BK, sx * 0.11, 0.77, 0.42, b); br.rotation.z = -sx * 0.25; // brows
    const mu = rbox(0.12, 0.03, 0.03, 0.014, BK, sx * 0.07, 0.52, 0.43, b); mu.rotation.z = sx * 0.35;   // mustache
  }
  sph(0.045, BK, -0.11, 0.66, 0.45, b, 1, 1, 0.3);              // one eye painted (viewer's left)
  if (!oneEye) sph(0.045, BK, 0.11, 0.66, 0.45, b, 1, 1, 0.3);
  sph(0.14, GD, 0, 0.3, 0.38, b, 1.3, 0.7, 0.3);                // gold belly mark
  sph(0.06, DR, 0, 0.3, 0.42, b, 1, 1, 0.3);
  g.userData.b = b; return g;
}

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('big', daruma()); reg('small', daruma());
  reg('desk2', (() => { const d = G(); rbox(1.0, 0.06, 0.6, 0.02, '#e3b877', 0, 0.74, 0, d); for (const [x, z] of [[-0.44, -0.24], [0.44, -0.24], [-0.44, 0.24], [0.44, 0.24]]) cyl(0.025, 0.025, 0.72, '#9aa3ad', x, 0.36, z, d); return d; })());
  // 10-storey building, height 1.0 at scale 1
  reg('bldg', (() => { const g = G(); rbox(0.42, 1.0, 0.4, 0.02, '#cfd8e6', 0, 0.5, 0, g);
    for (let f = 0; f < 10; f++) for (const x of [-0.12, 0, 0.12]) rbox(0.07, 0.05, 0.01, 0.005, '#7fc4ff', x, 0.06 + f * 0.096, 0.2, g); return g; })());
  for (const n of ['ele1', 'ele2', 'ele3', 'ele4', 'ele5']) { const g = G(); const gray = M('#9aa3b5', 0.7); sph(0.6, gray, 0, 0.75, 0, g, 1.25, 0.85, 0.9); sph(0.36, gray, 0.75, 0.95, 0, g);
    for (const [x, z] of [[-0.4, 0.3], [-0.4, -0.3], [0.4, 0.3], [0.4, -0.3]]) cyl(0.15, 0.15, 0.5, gray, x, 0.25, z, g);
    const tr = cyl(0.07, 0.11, 0.5, gray, 1.05, 0.7, 0, g); tr.rotation.z = 0.25;
    for (const z of [0.3, -0.3]) sph(0.26, M('#b7bfce', 0.7), 0.6, 1.0, z, g, 0.3, 1, 1);
    for (const z of [0.16, -0.16]) sph(0.04, '#1b1b1f', 1.0, 1.05, z * 0.9, g); reg(n, g); }
  // tatami 6-jo (2.7 x 3.6)
  reg('tatami', (() => { const g = G(); for (let i = 0; i < 6; i++) { const x = (i % 3) * 0.9 - 0.9, z = Math.floor(i / 3) * 1.8 - 0.9;
    rbox(0.88, 0.06, 1.78, 0.02, '#cfd98a', x, 0.03, z, g); rbox(0.9, 0.065, 0.04, 0.01, '#3f5a3a', x, 0.035, z - 0.88, g); } return g; })());
  // crowd of tiny people
  { const g = G(); g.userData.items = []; const cols = ['#ff7a5a', '#35b0a0', '#3f6fbf', '#ffd23a', '#c79bff', '#ff9ad0'];
    for (let i = 0; i < 48; i++) { const p = G(); caps(0.09, 0.14, cols[i % 6], 0, 0.16, 0, p); sph(0.085, '#ffd3ad', 0, 0.38, 0, p); g.add(p); g.userData.items.push(p); } reg('ppl', g); }
  // two-storey house
  reg('house', (() => { const g = G(); rbox(4.0, 3.8, 3.6, 0.1, '#f3e6d3', 0, 1.9, 0, g);
    for (const s of [-1, 1]) { const r = rbox(2.9, 0.18, 3.9, 0.05, '#4a6fa5', s * 1.0, 4.6, 0, g); r.rotation.z = -s * 0.62; }
    for (const [x, y] of [[-1.0, 2.9], [1.0, 2.9], [-1.0, 1.2]]) rbox(0.8, 0.8, 0.05, 0.04, '#8fd0ff', x, y, 1.81, g);
    rbox(0.8, 1.5, 0.05, 0.04, '#9a6a3e', 1.0, 0.75, 1.81, g); return g; })());
  // dust puffs
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) g.userData.items.push(sph(0.16, M('#ffffff', 0.9), 0, 0, 0, g)); reg('puffs', g); }
  // 40 mini trucks
  { const g = G(); g.userData.items = []; for (let i = 0; i < 40; i++) { const t = G(); const col = ['#ff8a5a', '#3f6fbf', '#35b0a0', '#ffd23a'][i % 4];
      rbox(0.2, 0.26, 0.24, 0.03, col, 0.32, 0.17, 0, t); rbox(0.62, 0.26, 0.24, 0.02, '#f2f2f2', -0.09, 0.21, 0, t);
      for (const x of [-0.28, 0.32]) for (const z of [0.12, -0.12]) { const w = cyl(0.05, 0.05, 0.03, '#1f2328', x, 0.05, z, t); w.rotation.x = Math.PI / 2; }
      g.add(t); g.userData.items.push(t); } reg('trucks', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
function bigAt(s, x, z, sc, ry = 0, tilt = 0, bow = 0) { const b = s.P.big; b.visible = sc > 0.01; b.position.set(x, 0, z); b.scale.setScalar(sc); b.rotation.set(0, ry, 0); b.userData.b.rotation.set(bow, 0, tilt); return b; }
function smallIn(s, u, side, p) { u.reach(side, p); u.hand(side, 'pa'); const b = s.P.small; b.visible = true; b.scale.setScalar(0.24); b.rotation.set(0, s.hero.rotation.y, 0);
  b.position.set(p.x, p.y - 0.1, p.z + 0.06); return b; }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0, dir = V(0, 0, 0.6)) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + (Math.cos(a) * 1.1 * sp + dir.x) * e, o.y + (1.2 * e - 0.6 * e * e) * sp + 0.1, o.z + (Math.sin(a) * 0.8 * sp + dir.z) * e);
    it.scale.setScalar(0.16 * (0.6 + e * 1.4)); }); }
const pop = (lt, t0, s0, s1, d = 0.28) => { if (lt < t0) return s0; const e = k(lt, t0, t0 + d); const o = Math.sin(Math.PI * k(lt, t0 + d, t0 + d + 0.3)) * 0.08;
  return s0 + (s1 - s0) * (ease(e) + o * (e >= 1)); };
// roly-poly swing: first leans to viewer's left (away), then swings hard to the right and settles
const swing = (e) => e <= 0 ? 0 : 0.42 * Math.sin(e * 2 * Math.PI / 1.4 + Math.PI) * Math.exp(-e * 0.9);

// cold-open event (replayed in "back"): poke -> daruma pops 100x, swings back, friend flies to the sky
function darumaBoom(lt, s, t0, grow = true) {
  const d = s.P.desk2; const hit = grow && lt >= t0 + 0.08;
  d.visible = grow; d.position.set(0.5, 0, 0.3); if (hit) d.scale.set(1.15, 0.3, 1.15);
  const u = heroAt(s, -0.8, 0, 0.45, 0.4);
  if (lt < t0) { const sm = s.P.small; sm.visible = true; sm.scale.setScalar(0.3); sm.position.set(0.5, 0.77, 0.3); sm.rotation.set(0, -0.2, 0);
    u.reach('R', V(0.42, 1.0, 0.42)); u.hand('R', 'gu'); u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
    u.face({ lid: 0.3, brow: 0.5, look: [0.5, -0.4], mouth: 'smile' }); }
  else { u.arm('R', 1.3, 0.7, 0.4); u.arm('L', 1.3, 0.7, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.x = -0.12 * (1 - k(lt, t0 + 0.6, t0 + 1.2));
    u.face({ lid: 0, brow: -1, browY: 1, look: [0.4, 0.5], mouth: 'o', open: 0.9 }); }
  const sc = grow ? pop(lt, t0, 0.3, 4.2) : 4.2;
  bigAt(s, 0.5, -1.8, sc, -0.15, swing(lt - t0 - 0.1));
  if (grow && lt < t0) s.P.big.visible = false;
  if (lt >= t0) burstItems(s.P.puffs, lt, t0 + 0.02, V(0.5, 0.4, -0.6), 1.3, 1.1, V(0, 0, 0.6));
  const w = s.hero2; w.visible = true; const tf = t0 + 0.55; const fe2 = k(lt, tf, tf + 0.9); const v = w.userData;
  w.position.set(2.0 + 2.2 * fe2, 9 * fe2 * fe2 + 3 * fe2, 0.4); w.rotation.set(0, -0.6, -fe2 * 6);
  const scared = lt > t0;
  v.arm('L', scared ? 2.6 : 0.3, 0.5, 0.3); v.arm('R', scared ? 2.6 : 0.3, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
  v.face(scared ? { lid: 0, brow: -1, browY: 1, look: [-0.3, 0.5], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.3, look: [-0.6, -0.2], mouth: 'smile' });
  return u;
}

const plan = [
  // 0) cold open: poke -> 100x daruma swings back -> friend to the sky -> push in, smug hero "…おきあがりっ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.4, 2.8, 9.6], p1: [-0.5, 1.5, 2.8], l0: [0.6, 2.0, 0], l1: [-0.75, 1.42, 0.4], hold: 1.5, dur: 2.2 },
    shake: [[0.15, 0.07, 0.5], [0.7, 0.05, 0.4]], lines: [[0.15, 0.8]],
    sfx: [[0.0, 'text_tin', -11], [0.13, 'impact_doon', -9], [0.15, 'comic_boyon', -10], [0.3, 'collapse', -14], [0.7, 'whoosh_gust', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.12, text: 'ドドーン!!', x: 330, y: 1300, rot: -6, color: YEL, size: 92, dur: 0.8 },
      { t: 0.75, text: 'ボヨーン!', x: 760, y: 700, rot: 8, color: '#ffffff', size: 72, dur: 0.8 },
      { t: 2.2, text: '…おきあがりっ♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 60, dur: 0.8 }],
    act(lt, s) { const u = darumaBoom(lt, s, 0.15, true);
      if (lt > 1.6) { u.body.rotation.x = 0; smallIn(s, u, 'R', facePt(s, 0.24, -0.42, 0.42)); s.P.small.userData.b.rotation.z = Math.sin(lt * 9) * 0.3;
        u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki');
        u.face({ lid: 0.45, brow: 0.7, look: [0, 0], mouth: 'smile' }); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ff8a3a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.15); smallIn(s, u, 'R', facePt(s, 0.25, -0.4, 0.42)); s.P.small.userData.b.rotation.z = Math.sin(lt * 4) * 0.2;
      u.arm('L', lt > 2.2 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.6, look: [0.5, -0.2], mouth: 'smile' }); } },
  // 2) size: 30 cm -> 30 m = 10-storey building
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['だるま', '30m'],
    cam: { p0: [0.4, 4.4, 22.0], p1: [0.4, 4.2, 21.0], l0: [0.4, 3.8, -2.0] },
    shake: [[0.9, 0.05, 0.4]], lines: [[0.9, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.85, 'comic_boyon', -11], [0.9, 'giant_step', -11], [2.8, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '30cm → [30m]', y: 450, size: 80, border: CY, sub: '高さ30cm（10号の例）の100倍（試算）' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: '10階建てのビルと同じ', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 0.9, text: 'ボンッ!', x: 300, y: 1000, rot: -8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { bigAt(s, -2.4, -3.5, lt < 0.85 ? 0.3 : pop(lt, 0.85, 0.3, 8.0, 0.35), 0.2);
      const bd = s.P.bldg; bd.visible = true; bd.position.set(3.4, 0, -3.5); bd.scale.set(8, 8, 8); bd.rotation.set(0, -0.2, 0);
      const u = heroAt(s, 1.3, 0, 8.0, -0.3, 1.4);
      if (lt < 0.85) { u.arm('R', 1.2, 0.4, 0.8); u.face({ lid: 0.4, brow: 0.3, look: [-0.6, -0.5], mouth: 'smile' }); }
      else { u.arm('R', 2.5, 0.6, 0.2); u.face({ lid: 0, brow: -1, browY: 1, look: [-0.6, 0.6], mouth: 'o', open: 0.9 }); }
      u.hand('R', 'pa'); u.arm('L', lt > 2.4 ? 2.5 : 0.3, 0.5, 0.2); u.hand('L', 'pa'); } },
  // 3) weight 400 t = 80 elephants
  { sc: 'st', say: ['weight'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff8a3a'], show: [], hud: ['重さ', '400トン'], hudColor: YEL,
    cam: { p0: [0.0, 2.6, 10.4], p1: [0.0, 2.5, 9.8], l0: [0.0, 1.9, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'giant_step', -12], [1.4, 'giant_step', -12], [2.6, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '400g → [400トン]', y: 450, size: 80, border: YEL, sub: '重さ400gは仮定、100×100×100倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.weight + 2.4; return lt > t0 ? [{ t: t0, text: 'ゾウ80頭分', x: 540, y: 1450, h: 104, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 0.0, -4.0, 4.6, 0.1, Math.sin(lt * 1.2) * 0.04);
      ['ele1', 'ele2', 'ele3', 'ele4', 'ele5'].forEach((n, i) => { const e = s.P[n]; const t1 = 0.8 + i * 0.25; e.visible = lt > t1;
        e.position.set(-3.6 + i * 1.8, 0.15 * Math.sin(Math.PI * k(lt, t1, t1 + 0.25)), -0.6); e.rotation.set(0, Math.PI * 0.5, 0); e.scale.setScalar(0.75); });
      const u = heroAt(s, 1.5, 0, 1.9, -0.3); u.arm('L', 1.6, 0.6, 1.2); u.hand('L', 'pa'); u.arm('R', lt > 1.5 ? 2.4 : 0.4, 0.5, 0.2); u.hand('R', 'pa');
      u.face(lt > 1.5 ? { lid: 0, brow: -1, browY: 1, look: [-0.5, 0.3], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.2, look: [-0.5, 0.1], mouth: 'o', open: 0.4 }); } },
  // 4) one eye = 4 m > a 6-jo room
  { sc: 'st', say: ['eye'], pre: 0.12, pal: ['#ffd0d6', '#fff2f4', '#3f6fbf'], show: [], hud: ['目玉', '4m'],
    cam: { p0: [0.2, 3.0, 12.0], p1: [0.2, 3.0, 11.4], l0: [0.2, 3.9, -3.0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_pico', -12], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '目玉 直径[4m]', y: 450, size: 80, border: CY, sub: '目の直径4cmは仮定。面積12.6m²（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.eye + 2.2; return lt > t0 ? [{ t: t0, text: '6畳（9.7m²）より広い', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 0.4, -4.2, 7.0, 0, 0, 0);
      const tm = s.P.tatami; tm.visible = lt > 1.0; tm.position.set(-1.1, 0, 4.4); tm.rotation.set(0, 0.25, 0); tm.scale.setScalar(0.8 * ease(k(lt, 1.0, 1.3)) + 0.001);
      const u = heroAt(s, 1.3, 0, 5.4, -0.4); u.arm('L', 2.2, 0.3, 0.4); u.hand('L', 'choki'); u.arm('R', 0.4, 0.5, 0.2); u.hand('R', 'pa');
      u.head.rotation.x = -0.25; u.face({ lid: 0.1, brow: -0.6, browY: 1, look: [-0.3, 0.8], mouth: 'o', open: 0.6 }); } },
  // 5) push: 1000 adults to tip it
  { sc: 'st', say: ['push'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hud: ['倒すには', '1000人'],
    cam: { p0: [0.0, 3.4, 11.0], p1: [0.0, 3.2, 10.4], l0: [0.0, 2.0, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_pico', -13], [1.8, 'comic_pico', -13], [3.0, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '大人 [1000人]', y: 450, size: 80, border: YEL, sub: '指1本0.5N×100万倍＝50万N（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.push + 2.6; return lt > t0 ? [{ t: t0, text: '受験のお守り 最強', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 1.6, -2.8, 5.0, -0.2, 0.03 * Math.sin(lt * 3));
      const c = s.P.ppl; c.visible = true; c.userData.items.forEach((p, i) => { const r = Math.floor(i / 12), col = i % 12; const t1 = 0.4 + i * 0.015;
        p.visible = lt > t1; p.scale.setScalar(1.3); p.position.set(-4.4 + r * 0.45 + 0.05 * Math.sin(lt * 8 + i), 0, -3.8 + col * 0.38); p.rotation.set(0, Math.PI / 2, -0.25); });
      const u = heroAt(s, -1.4, 0, 1.2, 0.8); u.body.rotation.z = -0.15; u.arm('L', 1.6, 0.2, 0.1); u.arm('R', 1.6, 0.2, 0.1); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.7, brow: -1, look: [0.6, 0], mouth: 'flat' }); } },
  // 6) slow wobble: 6 s per swing
  { sc: 'st', say: ['yura'], pre: 0.12, pal: ['#8fe3ff', '#eefaff', '#ff8a3a'], show: ['clock'], hud: ['1往復', '6秒'],
    cam: { p0: [0.0, 2.2, 8.4], p1: [0.0, 2.1, 8.0], l0: [0.0, 1.9, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_boyon', -14], [2.8, 'comic_boyon', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ゆらゆら [6秒]', y: 450, size: 80, border: CY, sub: '0.6秒（仮定）×√100（試算）' }] : []; },
    act(lt, s) { bigAt(s, 1.4, -3.0, 4.6, -0.2, 0.18 * Math.sin(lt * 2 * Math.PI / 6 * 1.6));
      const c = s.P.clock; c.position.set(-2.2, 2.5, -1.4); c.scale.setScalar(1.2); if (c.userData.hh) { c.userData.hh.rotation.z = -lt * 0.5; c.userData.mh.rotation.z = -lt * 6; }
      const u = heroAt(s, -0.8, 0, 1.0, 0.3); const bow = Math.max(0, Math.sin(lt * 2 * Math.PI / 6 * 1.6)); u.body.rotation.x = 0.35 * bow;
      u.arm('L', 0.2, 0.2, 0.1); u.arm('R', 0.2, 0.2, 0.1); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.6, brow: 0.4, look: [0, -0.2], mouth: 'smile' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) {
      const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) swings back at 60 km/h (replay of the cold open)
  { sc: 'st', say: ['back'], pre: 0.12, pal: ['#ffb3a8', '#fff0ec', '#2b2f45'], show: [], hud: ['頭の速さ', '時速60km'], hudColor: RED, hero2: true,
    cam: { p0: [0.4, 2.8, 9.8], p1: [0.4, 2.7, 9.4], l0: [0.6, 2.0, 0] },
    shake: [[0.95, 0.06, 0.5]], lines: [[0.9, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.7, 'whoosh_gust', -12], [0.95, 'impact_doon', -11], [1.2, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '時速 [60km]', y: 450, size: 80, border: RED, sub: '30°傾けて離すと（振り子で近似・試算）' }] : []; },
    stamps: [{ t: 0.95, text: 'ドーン!', x: 780, y: 760, rot: 8, color: YEL, size: 70, dur: 0.8 }],
    act(lt, s) { darumaBoom(lt, s, 0.4, false); } },
  // 9) floor: 7x the standard -> floor gives way
  { sc: 'st', say: ['floor'], pre: 0.12, pal: ['#ffd27a', '#fff4dc', '#ff5a4f'], show: [], hud: ['床', '基準の7倍'], hudColor: RED,
    cam: { p0: [0.0, 3.4, 13.0], p1: [0.0, 3.3, 12.4], l0: [0.0, 2.6, -1.5] },
    shake: [[1.1, 0.06, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.1, 'collapse', -11], [1.15, 'impact_doon', -12], [2.6, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '床の基準の [7倍]', y: 450, size: 80, border: RED, sub: '住宅の床1,800N/m²（建築基準法施行令）' }] : []; },
    stamps: [{ t: 1.15, text: 'メキメキッ!', x: 320, y: 1000, rot: -6, color: YEL, size: 64, dur: 1.0 }],
    act(lt, s) { const e = k(lt, 0.4, 1.1); const sq = k(lt, 1.1, 1.5);
      const h = s.P.house; h.visible = true; h.position.set(0.0, 0, -2.6); h.rotation.set(0, 0.2, 0); h.scale.set(1, 1 - 0.55 * ease(sq), 1);
      const hy = 5.2 * (1 - 0.55 * ease(sq)); bigAt(s, 0.0, -2.6, 4.4, 0.1, 0.04 * Math.sin(lt * 5) * sq); s.P.big.position.y = (1 - e) * 9 + hy * e - (1 - e) * 0;
      if (lt > 1.1) burstItems(s.P.puffs, lt, 1.1, V(0, 0.4, -1.0), 1.6, 1.0, V(0, 0, 1.0));
      const u = heroAt(s, 2.6, 0, 2.2, -0.4); u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.1 ? { lid: 0, brow: -1, browY: 1, look: [-0.6, 0.3], mouth: 'o', open: 1 } : { lid: 0.3, brow: -0.4, look: [-0.6, 0.6], mouth: 'o', open: 0.4 }); } },
  // 10) 40 trucks to carry it
  { sc: 'st', say: ['truck'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff5a4f'], show: [], hud: ['10t車', '40台'], hudColor: RED,
    cam: { p0: [0.0, 3.6, 11.0], p1: [0.0, 3.5, 10.4], l0: [0.0, 2.2, -1.6] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'comic_pico', -13], [1.6, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'トラック [40台]', y: 450, size: 80, border: RED, sub: '400トン÷10トン（試算）' }] : []; },
    act(lt, s) { bigAt(s, -0.4, -2.2, 3.4, -0.2);
      const tr = s.P.trucks; tr.visible = true; tr.userData.items.forEach((it, i) => { const t1 = 0.4 + i * 0.03; const r = Math.floor(i / 8), c = i % 8;
        it.visible = lt > t1; it.position.set(-3.6 + c * 0.85 + 0.6 * (1 - ease(k(lt, t1, t1 + 0.3))), 0, 0.2 + r * 0.55); it.rotation.set(0, 0, 0); it.scale.setScalar(1.0); });
      const u = heroAt(s, 0.9, 0, 3.2, -0.3); u.arm('L', 1.6, 0.5, 1.5); u.hand('L', 'pa'); u.arm('R', 0.5, 0.4, 0.3); u.hand('R', 'pa');
      u.face(lt > 1.6 ? { lid: 0.5, brow: -1, browY: 1, look: [-0.5, 0], mouth: 'flat' } : { lid: 0.2, brow: -0.5, browY: 1, look: [-0.6, -0.1], mouth: 'o', open: 0.6 }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 1.7, -2.6, 3.0, -0.3, Math.sin(lt * 1.5) * 0.1);
      const u = heroAt(s, -0.3, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); smallIn(s, u, 'R', facePt(s, 0.28, -0.42, 0.42)); s.P.small.userData.b.rotation.z = Math.sin(lt * 5) * 0.2;
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['big', 'small', 'desk2', 'bldg', 'ele1', 'ele2', 'ele3', 'ele4', 'ele5', 'tatami', 'ppl', 'house', 'puffs', 'trucks'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  for (const n of ['big', 'small']) s.P[n].userData.b.rotation.set(0, 0, 0);
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[だるま]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['だるま', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
