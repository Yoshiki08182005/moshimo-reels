// ep99_kairo100x (pop / arm C 身近な物が一発で巨大化): もしも使い捨てカイロが一発で100倍になったら？
// 型は sp_geppu2x / ep97。台本・数字・小道具は自作。
// 前提（試算）: カイロ 13cm×10cm・中身50g・うち鉄粉25g・持続12時間（いずれも仮定。実測は持続7〜16時間：岩手県 製品テスト）
//   100倍 → 13m×10m＝130㎡（教室64㎡の約2つ）、1人0.5㎡で260人
//   重さ 100³＝100万倍 → 50t ＝ ゾウ10頭（1頭5t）＝10t車5台
//   熱：鉄→酸化鉄 412kJ/mol(Fe) → 25g で約184kJ/個、12時間で平均約4.3W
//   熱を出す速さは空気にふれる面積に比例（仮定）→ 1万倍 ＝ 約43kW ＝ 1kWストーブ43台
//   持ち ＝ 熱の量100万倍 ÷ 速さ1万倍 ＝ 100倍 → 1200時間 ＝ 50日
//   総熱量 1.84×10^11 J ＝ 灯油(36.7MJ/L) 約5,000L ×120円/L（仮定）＝ 約60万円
//   酸素 Fe 4.48×10^5 mol ×0.75 ＝ 3.4×10^5 mol → 空気 約3.6万m³ ＝ 体育館(6,000m³・仮定) 約6つ
//   値段 1個30円（仮定）×100万 ＝ 3,000万円 / ごみ 50t ÷ 880g/人日（環境省 2022年度）＝ 約155年
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep99_kairo100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ff9a5a', '#fff1e6', '#ffd23a'];
const PAD = M('#fbfbf7', 0.85), PADE = M('#eceae2', 0.85), STRIPE = M('#ff7a3a', 0.6), HEAT = M('#fff1e4', 0.95), GLOW = M('#ff6a2a', 0.25);

// kairo pouch standing in the XY plane, origin = bottom center, 1.3 wide x 1.0 tall at scale 1
function kairo() {
  const g = G();
  rbox(1.3, 1.0, 0.06, 0.03, PADE, 0, 0.5, 0, g);
  rbox(1.18, 0.88, 0.12, 0.08, PAD, 0, 0.5, 0, g);
  rbox(1.0, 0.13, 0.02, 0.03, STRIPE, 0, 0.72, 0.065, g);
  sph(0.11, STRIPE, -0.3, 0.38, 0.06, g, 1, 1, 0.2); sph(0.11, STRIPE, 0.3, 0.38, 0.06, g, 1, 1, 0.2);
  return g;
}

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('big', kairo()); reg('small', kairo());
  reg('desk2', (() => { const d = G(); rbox(1.0, 0.06, 0.6, 0.02, '#e3b877', 0, 0.74, 0, d); for (const [x, z] of [[-0.44, -0.24], [0.44, -0.24], [-0.44, 0.24], [0.44, 0.24]]) cyl(0.025, 0.025, 0.72, '#9aa3ad', x, 0.36, z, d); return d; })());
  reg('mug', (() => { const g = G(); cyl(0.06, 0.06, 0.13, '#5ab0ff', 0, 0.065, 0, g); return g; })());
  for (const n of ['ele1', 'ele2', 'ele3', 'ele4', 'ele5']) { const g = G(); const gray = M('#9aa3b5', 0.7); sph(0.6, gray, 0, 0.75, 0, g, 1.25, 0.85, 0.9); sph(0.36, gray, 0.75, 0.95, 0, g);
    for (const [x, z] of [[-0.4, 0.3], [-0.4, -0.3], [0.4, 0.3], [0.4, -0.3]]) cyl(0.15, 0.15, 0.5, gray, x, 0.25, z, g);
    const tr = cyl(0.07, 0.11, 0.5, gray, 1.05, 0.7, 0, g); tr.rotation.z = 0.25;
    for (const z of [0.3, -0.3]) sph(0.26, M('#b7bfce', 0.7), 0.6, 1.0, z, g, 0.3, 1, 1);
    for (const z of [0.16, -0.16]) sph(0.04, '#1b1b1f', 1.0, 1.05, z * 0.9, g); reg(n, g); }
  // electric stoves (43), origin bottom
  { const g = G(); g.userData.items = []; for (let i = 0; i < 43; i++) { const s = G(); rbox(0.34, 0.5, 0.14, 0.04, '#eef0f4', 0, 0.25, 0, s);
      for (const y of [0.18, 0.3, 0.42]) rbox(0.24, 0.04, 0.02, 0.02, GLOW, 0, y, 0.075, s); g.add(s); g.userData.items.push(s); } reg('stoves', g); }
  // heat puffs (rising) / burst puffs / air puffs
  { const g = G(); g.userData.items = []; for (let i = 0; i < 8; i++) g.userData.items.push(sph(0.35, HEAT, 0, 0, 0, g)); reg('heat', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) g.userData.items.push(sph(0.16, M('#ffffff', 0.9), 0, 0, 0, g)); reg('puffs', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 14; i++) g.userData.items.push(sph(0.12, M('#bfe8ff', 0.9), 0, 0, 0, g)); reg('air', g); }
  // gyms (simple halls)
  for (let n = 0; n < 6; n++) { const g = G(); rbox(3.0, 1.6, 2.0, 0.08, '#d8dde8', 0, 0.8, 0, g); const r = cyl(1.05, 1.05, 3.04, '#7f9cc9', 0, 1.6, 0, g); r.rotation.z = Math.PI / 2; r.scale.set(1, 1, 0.55);
    rbox(0.7, 0.9, 0.04, 0.03, '#8fd0ff', 0, 0.55, 1.01, g); reg('gym' + n, g); }
  // kerosene tank (18L, red)
  { const g = G(); rbox(0.3, 0.42, 0.2, 0.04, '#e8463c', 0, 0.21, 0, g); cyl(0.04, 0.04, 0.06, '#2b3340', 0.08, 0.45, 0, g); reg('tank', g); }
  // trucks (origin bottom center, length ~9 at scale 1)
  for (let n = 0; n < 5; n++) { const g = G(); const col = ['#ff8a5a', '#35b0a0', '#3f6fbf', '#ffd23a', '#c79bff'][n % 5];
    rbox(2.0, 2.6, 2.4, 0.15, col, 3.2, 1.7, 0, g); rbox(1.2, 0.9, 2.42, 0.08, '#8fd0ff', 3.4, 2.3, 0, g);
    rbox(6.2, 2.6, 2.4, 0.1, '#f2f2f2', -0.9, 2.1, 0, g); rbox(8.4, 0.4, 2.2, 0.05, '#3a4250', 0.2, 0.75, 0, g);
    for (const x of [-3.0, -1.6, 3.2]) for (const z of [1.15, -1.15]) { const w = cyl(0.5, 0.5, 0.3, '#1f2328', x, 0.5, z, g); w.rotation.x = Math.PI / 2; }
    reg('truck' + n, g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
function bigAt(s, x, z, sc, ry = 0.2) { const b = s.P.big; b.visible = sc > 0.01; b.position.set(x, 0, z); b.scale.setScalar(sc); b.rotation.set(0, ry, 0); return b; }
// flat on the ground (like a carpet); (x,z) = center
function bigFlat(s, x, z, sc, ry = 0) { const b = s.P.big; b.visible = true; b.scale.setScalar(sc); b.rotation.order = 'YXZ'; b.rotation.set(-Math.PI / 2, ry, 0); b.position.set(x, 0.07 * sc, z + 0.5 * sc); return b; }
function smallIn(s, u, side, p, shake = 0) { u.reach(side, p); u.hand(side, 'pa'); const b = s.P.small; b.visible = true; b.scale.setScalar(0.13); b.rotation.set(0, s.hero.rotation.y, shake);
  b.position.set(p.x, p.y - 0.06, p.z + 0.05); return b; }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0, dir = V(0, 0, 0.6)) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + (Math.cos(a) * 1.1 * sp + dir.x) * e, o.y + (1.2 * e - 0.6 * e * e) * sp + 0.1, o.z + (Math.sin(a) * 0.8 * sp + dir.z) * e);
    it.scale.setScalar(0.6 + e * 1.4); }); }
function riseHeat(s, lt, x, y, z, spread = 0.6, h = 2.2, sz = 0.3) { const st = s.P.heat; st.visible = true;
  st.userData.items.forEach((it, i) => { const e = ((lt * 0.35 + i / 8) % 1); it.position.set(x + Math.sin(i * 2.1 + lt) * spread, y + e * h, z + Math.cos(i * 1.3) * spread * 0.5); it.scale.setScalar(sz * (0.6 + e) * (1 - e * 0.6)); }); }
const pop = (lt, t0, s0, s1, d = 0.28) => { if (lt < t0) return s0; const e = k(lt, t0, t0 + d); const o = Math.sin(Math.PI * k(lt, t0 + d, t0 + d + 0.3)) * 0.08;
  return s0 + (s1 - s0) * (ease(e) + o * (e >= 1)); };

// cold-open event (replayed in "weight"): shaking the kairo -> it pops 100x, desk squashed, friend blown away
function kairoBoom(lt, s, t0, hx = -0.8, friend = true) {
  const d = s.P.desk2; const hit = lt >= t0 + 0.08;
  d.visible = true; d.position.set(0.6, 0, 0.2); if (hit) d.scale.set(1.15, 0.3, 1.15);
  const mg = s.P.mug; mg.visible = true; const me = k(lt, t0 + 0.05, t0 + 1.0); mg.position.set(0.6 - 2.2 * me, 0.77 + 4 * me - 2 * me * me, 0.2 + me); mg.rotation.set(me * 8, 0, me * 5);
  const u = heroAt(s, hx, 0, 0.45, 0.4);
  if (lt < t0) { const p = facePt(s, 0.22, -0.4, 0.42); smallIn(s, u, 'R', p, Math.sin(lt * 40) * 0.3); u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
    u.face({ lid: 0.3, brow: 0.5, look: [0.3, -0.3], mouth: 'smile' }); }
  else { u.arm('R', 1.3, 0.7, 0.4); u.arm('L', 1.3, 0.7, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.x = -0.12 * (1 - k(lt, t0 + 0.6, t0 + 1.2));
    u.face({ lid: 0, brow: -1, browY: 1, look: [0.4, 0.5], mouth: 'o', open: 0.9 }); }
  bigAt(s, 0.9, -1.6, pop(lt, t0, 0.13, 3.4), -0.15);
  if (lt < t0) s.P.big.visible = false;
  if (lt >= t0) { burstItems(s.P.puffs, lt, t0 + 0.02, V(0.8, 1.4, -0.8), 1.2, 1.1, V(0.2, 0, 0.6)); riseHeat(s, lt, 0.9, 3.0, -1.6, 1.4, 2.5, 0.5); }
  if (friend) { const w = s.hero2; w.visible = true; const fe2 = k(lt, t0 + 0.05, t0 + 0.9); const v = w.userData;
    w.position.set(1.4 + 1.6 * fe2, 9 * fe2 * fe2 + 3 * fe2, 0.7); w.rotation.set(0, -0.6, fe2 * 6);
    v.arm('L', lt > t0 ? 2.6 : 0.3, 0.5, 0.3); v.arm('R', lt > t0 ? 2.6 : 0.3, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
    v.face(lt > t0 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.5], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.3, look: [-0.6, -0.2], mouth: 'smile' }); }
  return u;
}

const plan = [
  // 0) cold open: shake the kairo -> BOOM 100x, desk squashed, friend to the sky -> push in, leaning on it "…ぬくっ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.2, 2.4, 8.4], p1: [-0.5, 1.5, 2.8], l0: [0.3, 1.8, 0], l1: [-0.75, 1.42, 0.4], hold: 1.2, dur: 1.4 },
    shake: [[0.15, 0.07, 0.5]], lines: [[0.15, 0.7]],
    sfx: [[0.0, 'text_tin', -11], [0.13, 'impact_doon', -9], [0.15, 'comic_boyon', -10], [0.3, 'collapse', -14], [0.4, 'whoosh_gust', -13], [2.3, 'text_tin', -12]],
    stamps: [{ t: 0.12, text: 'ドドーン!!', x: 560, y: 1420, rot: -6, color: YEL, size: 92, dur: 1.0 },
      { t: 2.1, text: '…ぬくっ♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 64, dur: 0.9 }],
    act(lt, s) { const u = kairoBoom(lt, s, 0.15, -0.8);
      if (lt > 1.6) { u.arm('R', 0.5, 0.6, 0.3); u.arm('L', 0.5, 0.6, 0.3); u.body.rotation.x = -0.1;
        u.face({ lid: 0.7, brow: 0.6, look: [0, 0], mouth: 'smile' }); u.head.rotation.z = 0.14 * ease(k(lt, 1.9, 2.3)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ff8a5a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.15); const p = facePt(s, 0.25, -0.38, 0.42); smallIn(s, u, 'R', p, lt < 2.0 ? Math.sin(lt * 30) * 0.25 : 0);
      u.arm('L', lt > 2.2 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.6, look: [0.5, -0.2], mouth: 'smile' }); } },
  // 2) size: 13 cm -> 13 m, 260 people hot carpet
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['カイロ', '13m'], hero2: true,
    cam: { p0: [0.0, 20.0, 27.0], p1: [0.0, 19.0, 25.5], l0: [0.0, 0.5, -2.5] },
    shake: [[0.9, 0.05, 0.4]], lines: [[0.9, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.85, 'comic_boyon', -11], [0.9, 'giant_step', -11], [3.0, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '13cm → [13m]', y: 450, size: 80, border: CY, sub: '13cm×10cmは仮定（試算）' }] : []; },
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: '260人が座れる（1人0.5㎡）', x: 540, y: 1600, h: 92, bg: YEL }] : []; },
    stamps: [{ t: 0.9, text: 'ボンッ!', x: 820, y: 1250, rot: 8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { const sc = lt < 0.85 ? 0.6 : pop(lt, 0.85, 0.6, 10, 0.35); bigFlat(s, 0, -1.5, sc);
      const u = heroAt(s, -1.6, 0.13 * sc, 1.5, 0.3, 2.6);
      if (lt < 0.85) { u.arm('R', 1.2, 0.4, 0.8); u.face({ lid: 0.4, brow: 0.3, look: [0.6, -0.5], mouth: 'smile' }); }
      else { u.arm('R', 2.5, 0.6, 0.2); u.face({ lid: 0, brow: -1, browY: 1, look: [0.3, 0.6], mouth: 'o', open: 0.9 }); }
      u.hand('R', 'pa'); u.arm('L', lt > 2.6 ? 2.5 : 0.3, 0.5, 0.2); u.hand('L', 'pa');
      const w = s.hero2; w.visible = lt > 2.0; w.position.set(1.8, 0.13 * sc, 0.8); w.rotation.set(0, -0.4, 0); w.scale.setScalar(2.6); const v = w.userData; v.arm('L', 0.6, 0.6, 0.4); v.arm('R', 0.6, 0.6, 0.4);
      v.face({ lid: 0.7, brow: 0.6, look: [0, 0], mouth: 'smile' }); } },
  // 3) weight 50 t = 10 elephants (replay of the cold open)
  { sc: 'st', say: ['weight'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff8a5a'], show: [], hud: ['重さ', '50トン'], hudColor: YEL, hero2: true,
    cam: { p0: [-0.3, 2.0, 8.6], p1: [-0.3, 1.95, 8.2], l0: [-0.3, 1.7, 0] },
    lines: [[1.2, 0.5]], shake: [[1.2, 0.06, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.1, 'impact_doon', -10], [1.15, 'comic_boyon', -12], [1.3, 'whoosh_gust', -14], [3.0, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '重さ [100万倍]', y: 430, size: 80, border: YEL, sub: '100×100×100、中身50g→50トン（試算）' }] : []; },
    tags(lt) { const t0 = 2.8; return lt > t0 ? [{ t: t0, text: 'ゾウ10頭分（1頭5t）', x: 540, y: 1600, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.1, text: 'ドドーン!', x: 800, y: 1250, rot: 8, color: RED, size: 66, dur: 0.9 }],
    act(lt, s) { kairoBoom(lt, s, 1.1, -0.7);
      ['ele1', 'ele2', 'ele3', 'ele4', 'ele5'].forEach((n, i) => { const e = s.P[n]; const t1 = 2.6 + i * 0.12; e.visible = lt > t1; e.scale.setScalar(0.42); e.position.set(-3.2 + (i % 3) * 0.85, 0.12 * Math.sin(Math.PI * k(lt, t1, t1 + 0.3)), -0.6 - Math.floor(i / 3) * 0.9); e.rotation.set(0, 0.3, 0); });
      if (lt > 2.4) { const u = s.hero.userData; u.arm('R', 1.4, 0.5, 0.3); u.face({ lid: 0, brow: -0.9, browY: 1, look: [-0.6, 0.1], mouth: 'o', open: 0.8 }); } } },
  // 4) heat power x10,000 = 43 stoves
  { sc: 'st', say: ['power'], pre: 0.12, pal: ['#ff9a6b', '#fff0e6', '#ffd23a'], show: [], hud: ['熱', '43kW'], hudColor: YEL,
    cam: { p0: [0.3, 2.2, 7.4], p1: [0.3, 2.1, 7.0], l0: [0.3, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_pico', -12], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '熱の出る速さ [1万倍]', y: 430, size: 74, border: YEL, sub: '空気にふれる面積に比例と仮定（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.power + 2.4; return lt > t0 ? [{ t: t0, text: '電気ストーブ（1kW）43台分', x: 540, y: 1600, h: 92, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { bigAt(s, 1.6, -2.4, 3.0, -0.25); riseHeat(s, lt, 1.6, 2.6, -2.2, 1.2, 2.5, 0.4);
      const st = s.P.stoves; st.visible = true; st.userData.items.forEach((it, i) => { const t1 = 1.4 + i * 0.03; const r = Math.floor(i / 11), c = i % 11;
        it.visible = lt > t1; it.position.set(-2.6 + c * 0.42, 0.1 * Math.sin(Math.PI * k(lt, t1, t1 + 0.2)), -0.2 - r * 0.42); });
      const u = heroAt(s, -0.6, 0, 1.0, 0.2); const p = facePt(s, 0.25, -0.4, 0.42); smallIn(s, u, 'R', p);
      u.arm('L', lt > 1.4 ? 1.6 : 0.4, 0.5, lt > 1.4 ? -0.6 : 0.2); u.hand('L', 'pa');
      u.face(lt > 1.6 ? { lid: 0.1, brow: 0.6, look: [-0.5, -0.4], mouth: 'o', open: 0.7 } : { lid: 0.4, brow: 0.4, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 5) lasts 100x: 12 h -> 50 days
  { sc: 'st', say: ['long'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: ['clock'], hud: ['持ち', '50日'], hudColor: YEL,
    cam: { p0: [0.2, 2.0, 6.4], p1: [0.2, 1.9, 6.0], l0: [0.2, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'sparkle', -13], [2.4, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '12時間 → [50日]', y: 430, size: 78, border: YEL, sub: '熱の量100万倍÷速さ1万倍（試算）' }] : []; },
    note: '持続12時間は仮定（実測7〜16時間：岩手県）',
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: '今日つけたら 1月末までぬくぬく', x: 540, y: 1600, h: 92, bg: CY }] : []; },
    act(lt, s) { const c = s.P.clock; c.position.set(-1.4, 2.0, -1.0); c.scale.setScalar(1.4); if (c.userData.hh) { c.userData.hh.rotation.z = -lt * 3; c.userData.mh.rotation.z = -lt * 36; }
      bigFlat(s, 0.3, -0.6, 2.4);
      const u = heroAt(s, 0.4, 0.31, -0.4, -0.1);
      u.arm('L', 2.6, 0.5, 0.2); u.arm('R', 2.6, 0.5, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.head.rotation.z = 0.15; u.face(lt > 1.4 ? { lid: 0.85, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.5, brow: 0.5, look: [0, 0], mouth: 'smile' }); } },
  // 6) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 7) air: 6 gyms of air
  { sc: 'st', say: ['air'], pre: 0.12, pal: ['#7fc8ff', '#e6f4ff', '#ff5a4f'], show: [], hud: ['空気', '体育館6つ'], hudColor: RED,
    cam: { p0: [0.0, 3.2, 9.0], p1: [0.0, 3.0, 8.5], l0: [0.0, 1.3, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_gust', -13], [2.2, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '空気 [3.6万m³]', y: 430, size: 80, border: RED, sub: '鉄25トンがさびる酸素の量（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: '閉めきった部屋では酸欠に注意', x: 540, y: 1600, h: 92, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { bigAt(s, 0.0, -2.6, 3.0, 0);
      for (let n = 0; n < 6; n++) { const g = s.P['gym' + n]; const t1 = 0.6 + n * 0.12; g.visible = lt > t1; g.scale.setScalar(0.45); g.position.set(-3.6 + (n % 2) * 7.2 - (n % 2 ? 0 : 0), 0, -3.6 + Math.floor(n / 2) * 1.3); g.rotation.set(0, n % 2 ? -0.5 : 0.5, 0); }
      const a = s.P.air; a.visible = true; a.userData.items.forEach((it, i) => { const e = ((lt * 0.5 + i / 14) % 1); const sx = (i % 2 ? 1 : -1) * (3.2 - i * 0.05);
        it.position.set(sx * (1 - e), 1.0 + Math.sin(i) * 0.6 + e * 0.5, -3.0 + Math.cos(i) * 0.8); it.scale.setScalar(0.8 * (1 - e * 0.7)); });
      const u = heroAt(s, -0.4, 0, 1.2, 0.2);
      u.arm('R', 1.6, 0.5, 1.5); u.arm('L', 0.6, 0.4, 0.3); u.hand('R', 'pa'); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0, brow: -1, browY: 1, look: [0.3, 0.3], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.2, look: [0.5, 0.2], mouth: 'o', open: 0.4 }); } },
  // 8) price 30 million yen vs kerosene 600k
  { sc: 'st', say: ['price'], pre: 0.12, pal: ['#ffd23a', '#fff8dc', '#ff5a4f'], show: [], hud: ['値段', '3000万円'], hudColor: RED, hero2: true,
    cam: { p0: [0.0, 1.7, 5.6], p1: [0.0, 1.65, 5.2], l0: [0.0, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'coin_toss', -12], [2.4, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[3000万円]', y: 430, size: 84, border: RED, sub: '1個30円は仮定×100万（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.price + 1.6; return lt > t0 ? [{ t: t0, text: '同じ熱は灯油5000Lで約60万円', x: 540, y: 1600, h: 92, bg: YEL }] : []; },
    note: '灯油1L 120円は仮定',
    act(lt, s) { const u = heroAt(s, -0.7, 0, 0.4, 0.3); const p = facePt(s, 0.28, -0.4, 0.42); smallIn(s, u, 'R', p);
      u.arm('L', lt > 1.6 ? 1.7 : 0.4, 0.5, lt > 1.6 ? 1.5 : 0.3); u.hand('L', 'pa');
      u.face(lt > 1.6 ? { lid: 0.7, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.4 } : { lid: 0.2, brow: 0.4, look: [0.6, -0.2], mouth: 'o', open: 0.5 });
      const w = s.hero2; w.visible = true; w.position.set(0.75, 0, 0.3); w.rotation.set(0, -0.35, 0); const v = w.userData;
      const tk = s.P.tank; tk.visible = lt > 1.4; const q = V(0.45, 0.82, 0.6); v.reach('R', q); v.hand('R', 'gu'); tk.position.set(q.x, q.y - 0.42, q.z); tk.rotation.set(0, -0.35, 0);
      v.arm('L', 0.4, 0.4, 0.2); v.hand('L', 'pa'); v.face({ lid: 0.4, brow: 0.6, look: [-0.5, 0], mouth: 'smile' }); } },
  // 9) trash 50 t = 155 years
  { sc: 'st', say: ['trash'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ff5a4f'], show: [], hud: ['ごみ', '50トン'], hudColor: RED,
    cam: { p0: [0.3, 2.8, 7.0], p1: [0.3, 2.7, 6.6], l0: [0.3, 1.0, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'giant_step', -14], [1.6, 'comic_pico', -12], [2.6, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[50トン]のごみ', y: 430, size: 80, border: RED, sub: '10トン車5台分（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.trash + 2.0; return lt > t0 ? [{ t: t0, text: '1人1日880gで 約155年分', x: 540, y: 1600, h: 96, bg: YEL }] : []; },
    note: '1人1日のごみ880g（環境省 2022年度）',
    act(lt, s) { bigAt(s, 1.6, -4.6, 3.0, -0.2);
      for (let n = 0; n < 5; n++) { const tr = s.P['truck' + n]; const t1 = 0.6 + n * 0.15; tr.visible = lt > t1; tr.scale.setScalar(0.12);
        tr.position.set(-0.9 + n * 1.0, 0.1 * Math.sin(Math.PI * k(lt, t1, t1 + 0.25)), -1.4); tr.rotation.set(0, 0.35, 0); }
      const u = heroAt(s, -0.6, 0, 1.2, 0.3); u.arm('R', 2.0, 0.4, 1.2); u.hand('R', 'pa'); u.arm('L', 0.4, 0.5, 0.2); u.hand('L', 'pa');
      u.head.rotation.z = 0.12;
      u.face(lt > 2.0 ? { lid: 0.5, brow: -1, browY: 1, look: [0.5, -0.2], mouth: 'flat' } : { lid: 0.3, brow: 0.2, look: [0.6, -0.3], mouth: 'o', open: 0.4 }); } },
  // 10) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 1.4, -1.8, 2.6, -0.3 + Math.sin(lt) * 0.1); riseHeat(s, lt, 1.4, 2.4, -1.7, 0.8, 1.8, 0.3);
      const u = heroAt(s, -0.3, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); smallIn(s, u, 'R', facePt(s, 0.28, -0.4, 0.42));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['big', 'small', 'desk2', 'mug', 'ele1', 'ele2', 'ele3', 'ele4', 'ele5', 'stoves', 'heat', 'puffs', 'air', 'tank',
  ...Array.from({ length: 6 }, (_, n) => 'gym' + n), ...Array.from({ length: 5 }, (_, n) => 'truck' + n)];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[カイロ]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['カイロ', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
