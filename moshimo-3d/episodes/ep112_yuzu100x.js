// ep112_yuzu100x (pop / arm C 身近な物が一発で巨大化): もしもゆずが一発で100倍になったら？
// 型は sp_geppu2x / ep110。台本・数字・小道具は自作。冬至（2026年は12/22、国立天文台）のゆず湯を入り口に。
// 前提（試算）: ゆず1個 直径7cm・120g（仮定）
//   100倍 → 直径7m（2階建ての家の高さ）/ 重さ 100³＝100万倍 → 120t ＝ ゾウ24頭（1頭5t）
//   球の体積 4/3π×3.5³ ≈ 180m³ ＝ 家のお風呂200Lの約900杯（皮の厚さは無視）
//   水面の円 π×3.5² ≈ 38m² ÷ 1人0.36m² ≈ 100人
//   果汁率20%（仮定）→ 24g×100万＝24t ≈ 24,000L ＝ ドラム缶200Lで120本
//   坂を高さ10m転がる（転がる球 v=√(10/7·g·h)）→ 11.8m/s ≈ 時速43km
//   180tの水を10℃→41℃：180,000×4.186kJ×31 ≈ 6,500kWh × 31円/kWh ≈ 20万円
//   道路の高さ制限 3.8m（車両制限令）＜ 7m
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep112_yuzu100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#8fd3f0', '#eef9ff', '#ffb31a'];
const YZ = M('#ffc61a', 0.55), YZD = M('#e8a90f', 0.6), LEAF = M('#3fae4a', 0.6), STEM = M('#6b4a2a', 0.7), WAT = M('#6cc8ff', 0.15), TUB = M('#ffffff', 0.4), PULP = M('#fff3b8', 0.7);

// yuzu: origin bottom center, diameter 1.0 at scale 1
function yuzu() { const g = G(); sph(0.5, YZ, 0, 0.47, 0, g, 1, 0.94, 1);
  for (let i = 0; i < 14; i++) { const a = i * 2.39, b = 0.4 + (i % 5) * 0.22; sph(0.035, YZD, Math.cos(a) * Math.sin(b) * 0.49, 0.47 + Math.cos(b) * 0.46, Math.sin(a) * Math.sin(b) * 0.49, g); }
  cyl(0.03, 0.04, 0.06, STEM, 0, 0.95, 0, g); const lf = sph(0.12, LEAF, 0.1, 0.97, 0, g, 1.4, 0.25, 0.7); lf.rotation.z = -0.3; return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('big', yuzu()); reg('small', yuzu()); reg('roll', yuzu());
  // bathtub (origin bottom center, 1.3 x 0.55 x 0.75)
  reg('tub', (() => { const g = G(); rbox(1.3, 0.5, 0.75, 0.08, TUB, 0, 0.25, 0, g); rbox(1.18, 0.04, 0.63, 0.02, WAT, 0, 0.46, 0, g); return g; })());
  // 2-storey house, height 1.0 at scale 1
  reg('house', (() => { const g = G(); rbox(0.8, 0.66, 0.6, 0.02, '#f4e3c8', 0, 0.33, 0, g);
    const r1 = rbox(0.5, 0.04, 0.66, 0.01, '#c8503c', -0.2, 0.8, 0, g); r1.rotation.z = 0.68; const r2 = rbox(0.5, 0.04, 0.66, 0.01, '#c8503c', 0.2, 0.8, 0, g); r2.rotation.z = -0.68;
    for (const y of [0.18, 0.48]) for (const x of [-0.22, 0.22]) rbox(0.14, 0.12, 0.01, 0.005, '#7fc4ff', x, y, 0.3, g); rbox(0.12, 0.2, 0.01, 0.005, '#8a5a3a', 0, 0.1, 0.301, g); return g; })());
  for (const n of ['ele1', 'ele2', 'ele3', 'ele4', 'ele5']) { const g = G(); const gray = M('#9aa3b5', 0.7); sph(0.6, gray, 0, 0.75, 0, g, 1.25, 0.85, 0.9); sph(0.36, gray, 0.75, 0.95, 0, g);
    for (const [x, z] of [[-0.4, 0.3], [-0.4, -0.3], [0.4, 0.3], [0.4, -0.3]]) cyl(0.15, 0.15, 0.5, gray, x, 0.25, z, g);
    const tr = cyl(0.07, 0.11, 0.5, gray, 1.05, 0.7, 0, g); tr.rotation.z = 0.25;
    for (const z of [0.3, -0.3]) sph(0.26, M('#b7bfce', 0.7), 0.6, 1.0, z, g, 0.3, 1, 1);
    for (const z of [0.16, -0.16]) sph(0.04, '#1b1b1f', 1.0, 1.05, z * 0.9, g); reg(n, g); }
  // hollowed yuzu bath (origin bottom, diameter 1 at scale 1): bowl + water + pulp rim
  reg('ybowl', (() => { const g = G(); cyl(0.5, 0.3, 0.5, YZ, 0, 0.25, 0, g); cyl(0.49, 0.49, 0.03, PULP, 0, 0.5, 0, g); cyl(0.45, 0.45, 0.03, WAT, 0, 0.515, 0, g); return g; })());
  // bathing crowd heads (on the bowl)
  { const g = G(); g.userData.items = []; const cols = ['#ffd3ad', '#f2c49c', '#ffdcb8'];
    for (let i = 0; i < 40; i++) { const p = G(); sph(0.085, cols[i % 3], 0, 0.0, 0, p); sph(0.06, '#2b2320', 0, 0.05, -0.02, p, 1, 0.6, 1); rbox(0.09, 0.03, 0.06, 0.01, '#ffffff', 0, 0.09, 0, p); g.add(p); g.userData.items.push(p); } reg('ppl', g); }
  // drums
  { const g = G(); g.userData.items = []; for (let i = 0; i < 15; i++) { const d = G(); cyl(0.29, 0.29, 0.88, M('#2f7fd8', 0.4), 0, 0.44, 0, d); for (const y of [0.3, 0.6]) cyl(0.3, 0.3, 0.03, M('#1f5fae', 0.4), 0, y, 0, d); cyl(0.26, 0.26, 0.01, M('#ffd23a', 0.4), 0, 0.885, 0, d); g.add(d); g.userData.items.push(d); } reg('drums', g); }
  // slope (top at x=-4 high, bottom at x=+4)
  reg('slope', (() => { const g = G(); const p = rbox(9, 0.2, 3, 0.05, '#a6c98a', 0, 0, 0, g); p.rotation.z = -0.3; return g; })());
  // tunnel frame: opening height 1 at scale 1, width 1.4
  reg('tunnel', (() => { const g = G(); const c = '#8f97a3'; rbox(0.3, 1.0, 0.6, 0.02, c, -0.85, 0.5, 0, g); rbox(0.3, 1.0, 0.6, 0.02, c, 0.85, 0.5, 0, g); rbox(2.0, 0.35, 0.6, 0.02, c, 0, 1.17, 0, g);
    rbox(1.4, 1.0, 0.05, 0.01, '#2b2f3a', 0, 0.5, -0.3, g); rbox(0.9, 0.16, 0.02, 0.01, '#ffffff', 0, 1.17, 0.31, g); return g; })());
  // truck bed
  reg('truck', (() => { const g = G(); rbox(2.6, 0.12, 1.1, 0.03, '#d9dee6', 0, 0.55, 0, g); rbox(0.8, 0.9, 1.1, 0.06, '#3f8fd8', 1.75, 0.75, 0, g); rbox(0.3, 0.3, 0.02, 0.03, '#bfe6ff', 2.15, 0.95, 0.4, g);
    for (const x of [-0.9, 0.2, 1.7]) for (const z of [0.5, -0.5]) { const w = cyl(0.22, 0.22, 0.14, '#222', x, 0.22, z, g); w.rotation.x = Math.PI / 2; } return g; })());
  // splash / steam puffs
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) g.userData.items.push(sph(0.16, M('#bfe9ff', 0.3), 0, 0, 0, g)); reg('splash', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 10; i++) g.userData.items.push(sph(0.2, M('#ffffff', 0.95), 0, 0, 0, g)); reg('steam', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
function bigAt(s, x, z, sc, ry = 0, y = 0) { const b = s.P.big; b.visible = sc > 0.01; b.position.set(x, y, z); b.scale.setScalar(sc); b.rotation.set(0, ry, 0); return b; }
function smallIn(s, u, side, p) { u.reach(side, p); u.hand(side, 'pa'); const b = s.P.small; b.visible = true; b.scale.setScalar(0.22); b.rotation.set(0, s.hero.rotation.y, 0);
  b.position.set(p.x, p.y - 0.03, p.z + 0.05); return b; }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0, dir = V(0, 0, 0.6), sz = 0.16) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + (Math.cos(a) * 1.1 * sp + dir.x) * e, o.y + (1.2 * e - 0.6 * e * e) * sp + 0.1, o.z + (Math.sin(a) * 0.8 * sp + dir.z) * e);
    it.scale.setScalar(sz * (0.6 + e * 1.4)); }); }
const pop = (lt, t0, s0, s1, d = 0.28) => { if (lt < t0) return s0; const e = k(lt, t0, t0 + d); const o = Math.sin(Math.PI * k(lt, t0 + d, t0 + d + 0.3)) * 0.08;
  return s0 + (s1 - s0) * (ease(e) + o * (e >= 1)); };

// cold-open event (replayed in "size"): drop a yuzu into the bath -> it pops 100x, tub crushed, water splash, friend flies to the sky
function yuzuBoom(lt, s, t0) {
  const tb = s.P.tub; const hit = lt >= t0 + 0.05;
  tb.visible = true; tb.position.set(0.5, 0, 0.3); if (hit) tb.scale.set(1.2, 0.25, 1.2);
  const u = heroAt(s, -0.75, 0, 0.6, 0.45);
  if (lt < t0) { const sm = s.P.small; sm.visible = true; sm.scale.setScalar(0.17); const f = k(lt, t0 - 0.12, t0); sm.position.set(0.45, 1.0 - 0.55 * f, 0.35);
    u.arm('R', 1.3, 0.4, 0.3); u.hand('R', 'pa'); u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa');
    u.face({ lid: 0.4, brow: 0.5, look: [0.5, -0.4], mouth: 'smile' }); }
  else { u.arm('R', 1.3, 0.7, 0.4); u.arm('L', 1.3, 0.7, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.x = -0.12 * (1 - k(lt, t0 + 0.6, t0 + 1.2));
    u.face({ lid: 0, brow: -1, browY: 1, look: [0.4, 0.5], mouth: 'o', open: 0.9 }); }
  const sc = pop(lt, t0, 0.17, 4.6); if (lt >= t0) bigAt(s, 0.5, -2.6, sc, 0.2);
  if (lt >= t0) burstItems(s.P.splash, lt, t0 + 0.02, V(0.6, 0.4, 0.2), 1.5, 1.1, V(0.3, 0, 0.6), 0.25);
  const w = s.hero2; w.visible = true; const tf = t0 + 0.2; const fe2 = k(lt, tf, tf + 1.4); const v = w.userData;
  w.position.set(1.7 + 1.0 * fe2, 6 * fe2 * fe2 + 2.5 * fe2, 0.5); w.rotation.set(0, -0.6, -fe2 * 6);
  const scared = lt > t0;
  v.arm('L', scared ? 2.6 : 0.3, 0.5, 0.3); v.arm('R', scared ? 2.6 : 0.3, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
  v.face(scared ? { lid: 0, brow: -1, browY: 1, look: [-0.3, 0.5], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.3, look: [-0.6, -0.2], mouth: 'smile' });
  return u;
}

const plan = [
  // 0) cold open: plop into the bath -> 100x yuzu bursts the tub -> friend flies away in the splash -> push in, smug hero "…ぽっかぽか♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.5, 3.0, 11.5], p1: [-0.45, 1.5, 2.9], l0: [0.6, 2.4, -1.0], l1: [-0.7, 1.42, 0.55], hold: 1.5, dur: 2.2 },
    shake: [[0.2, 0.07, 0.5], [0.6, 0.05, 0.4]], lines: [[0.2, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -13], [0.2, 'impact_doon', -9], [0.22, 'comic_boyon', -10], [0.3, 'collapse', -14], [0.5, 'whoosh_gust', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.2, text: 'ザッパーン!!', x: 330, y: 1300, rot: -6, color: YEL, size: 88, dur: 0.8 },
      { t: 0.7, text: 'ヒューン!', x: 780, y: 700, rot: 8, color: '#ffffff', size: 72, dur: 0.8 },
      { t: 2.2, text: '…ぽっかぽか♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { const u = yuzuBoom(lt, s, 0.2);
      if (lt > 1.6) { u.body.rotation.x = 0; s.P.tub.visible = false; smallIn(s, u, 'R', facePt(s, 0.24, -0.4, 0.42));
        u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki');
        u.face({ lid: 0.45, brow: 0.7, look: [0, 0], mouth: 'smile' }); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#8fd3f0', '#eef9ff', '#ff8a3a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.4, 'comic_boyon', -12]],
    stamps: [{ t: 2.4, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.15); smallIn(s, u, 'R', facePt(s, 0.27, -0.42, 0.42));
      u.arm('L', lt > 2.4 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.4 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.6, look: [0.5, -0.2], mouth: 'smile' }); } },
  // 2) size: 7 cm -> 7 m = 2-storey house (replay of the cold open)
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#3fae4a'], show: [], hud: ['ゆず', '7m'], hero2: true,
    cam: { p0: [1.2, 3.6, 15.5], p1: [1.2, 3.5, 14.8], l0: [1.2, 2.5, -2.0] },
    shake: [[0.95, 0.06, 0.5]], lines: [[0.9, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.88, 'impact_doon', -11], [0.9, 'comic_boyon', -12], [2.8, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '7cm → [7m]', y: 450, size: 80, border: CY, sub: '直径7cmのゆずの100倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.size + 2.0; return lt > t0 ? [{ t: t0, text: '2階建ての家と同じ', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 0.95, text: 'ザブーン!', x: 300, y: 1000, rot: -8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { yuzuBoom(lt, s, 0.85);
      const h = s.P.house; h.visible = true; h.position.set(3.6, 0, -3.4); h.scale.setScalar(4.6); h.rotation.set(0, -0.35, 0); } },
  // 3) weight 120 t = 24 elephants
  { sc: 'st', say: ['weight'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff8a3a'], show: [], hud: ['重さ', '120トン'], hudColor: YEL,
    cam: { p0: [0.0, 3.2, 13.5], p1: [0.0, 3.1, 12.8], l0: [0.0, 2.1, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'giant_step', -12], [1.4, 'giant_step', -12], [2.8, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '120g → [120トン]', y: 450, size: 80, border: YEL, sub: '重さ120gは仮定、100×100×100倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.weight + 2.8; return lt > t0 ? [{ t: t0, text: 'ゾウ24頭分', x: 540, y: 1450, h: 104, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, -0.6, -2.9, 4.0, 0.1);
      ['ele1', 'ele2', 'ele3', 'ele4', 'ele5'].forEach((n, i) => { const e = s.P[n]; const t1 = 0.8 + i * 0.25; e.visible = lt > t1;
        e.position.set(-2.4 + i * 1.1, 0.15 * Math.sin(Math.PI * k(lt, t1, t1 + 0.25)), -0.4); e.rotation.set(0, Math.PI * 0.5, 0); e.scale.setScalar(0.75); });
      const u = heroAt(s, 1.5, 0, 1.9, -0.3); u.arm('L', 1.6, 0.6, 1.2); u.hand('L', 'pa'); u.arm('R', lt > 1.5 ? 2.4 : 0.4, 0.5, 0.2); u.hand('R', 'pa');
      u.face(lt > 1.5 ? { lid: 0, brow: -1, browY: 1, look: [-0.5, 0.3], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.2, look: [-0.5, 0.1], mouth: 'o', open: 0.4 }); } },
  // 4) hollow it out: 900 home baths
  { sc: 'st', say: ['ofuro'], pre: 0.12, pal: ['#a8e4ff', '#effaff', '#ffb31a'], show: [], hud: ['くり抜くと', 'お風呂900杯'],
    cam: { p0: [0.0, 3.4, 11.0], p1: [0.0, 3.3, 10.4], l0: [0.0, 1.7, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_swing', -13], [1.8, 'comic_pico', -13], [3.4, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'お風呂 [900杯分]', y: 450, size: 80, border: CY, sub: '球の体積180m³÷1杯200L（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.ofuro + 2.4; return lt > t0 ? [{ t: t0, text: 'お湯 180トン', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    act(lt, s) { const b = s.P.ybowl; b.visible = true; b.position.set(-0.6, 0, -2.4); b.scale.set(4.4, 3.4 * ease(k(lt, 0.2, 0.7)) + 0.01, 4.4);
      const tb = s.P.tub; tb.visible = true; tb.position.set(2.0, 0, 1.0); tb.rotation.set(0, -0.4, 0);
      const u = heroAt(s, 1.2, 0, 2.2, -0.4); u.arm('R', 1.2, 0.5, 0.6); u.hand('R', 'pa'); u.arm('L', lt > 1.6 ? 2.5 : 1.0, 0.5, 0.4); u.hand('L', 'pa');
      u.face(lt > 1.6 ? { lid: 0, brow: -1, browY: 1, look: [-0.6, 0.3], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.5, look: [-0.5, 0.2], mouth: 'smile' }); } },
  // 5) 100 people bathe together
  { sc: 'st', say: ['minna'], pre: 0.12, pal: ['#ffd0a8', '#fff3e8', '#35b0a0'], show: [], hud: ['ゆず湯', '100人'],
    cam: { p0: [0.0, 4.6, 8.6], p1: [0.0, 4.4, 8.0], l0: [0.0, 1.6, -1.2] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_pico', -13], [1.5, 'comic_pico', -13], [2.4, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[100人]で ゆず湯', y: 450, size: 80, border: YEL, sub: '水面38m²÷1人0.36m²（試算）' }] : []; },
    act(lt, s) { const b = s.P.ybowl; b.visible = true; b.position.set(0, 0, -1.4); b.scale.set(4.4, 3.0, 4.4); const top = 3.0 * 0.53;
      const c = s.P.ppl; c.visible = true; c.userData.items.forEach((p, i) => { const r = 0.4 + 1.5 * Math.sqrt((i + 0.5) / 40); const a = i * 2.39; const t1 = 0.3 + i * 0.03;
        p.visible = lt > t1; p.scale.setScalar(1.6); p.position.set(Math.cos(a) * r, top + 0.05 + 0.03 * Math.sin(lt * 4 + i), -1.4 + Math.sin(a) * r); p.rotation.set(0, a, 0); });
      const st = s.P.steam; st.visible = true; st.userData.items.forEach((it, i) => { const e = ((lt * 0.4 + i / 10) % 1); it.visible = true; it.position.set(-1.6 + (i % 5) * 0.8, top + 0.3 + e * 1.6, -1.6 + (i % 3) * 0.6); it.scale.setScalar(0.3 * (1 - e) + 0.08); });
      const u = heroAt(s, 1.15, 0, 2.7, -0.4); u.arm('L', 1.7, 0.6, 1.0); u.hand('L', 'pa'); u.arm('R', 0.6, 0.4, 0.2); u.hand('R', 'pa');
      u.face({ lid: 0.6, brow: 0.6, look: [-0.5, 0.3], mouth: 'smile' }); } },
  // 6) juice: 24 t = 120 drums
  { sc: 'st', say: ['shiru'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hud: ['果汁', 'ドラム缶120本'],
    cam: { p0: [0.0, 2.8, 10.0], p1: [0.0, 2.7, 9.4], l0: [0.0, 1.5, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_pico', -13], [1.6, 'comic_pico', -13], [3.0, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '果汁 [24トン]', y: 450, size: 80, border: YEL, sub: '果汁率20%（仮定）・1本200L（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.shiru + 2.4; return lt > t0 ? [{ t: t0, text: 'ドラム缶 120本', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, -1.5, -2.6, 3.0, 0.3, 0); s.P.big.scale.y = 3.0 * (1 - 0.25 * ease(k(lt, 0.4, 1.4)));
      const d = s.P.drums; d.visible = true; d.userData.items.forEach((it, i) => { const t1 = 0.8 + i * 0.12; it.visible = lt > t1; const r = Math.floor(i / 5), c = i % 5;
        it.position.set(0.3 + c * 0.65, 0.2 * Math.max(0, 1 - k(lt, t1, t1 + 0.2)), -1.6 + r * 0.65); });
      const u = heroAt(s, 1.9, 0, 1.8, -0.4); u.arm('L', 1.3, 0.5, 0.8); u.hand('L', 'pa'); u.arm('R', 0.5, 0.4, 0.2); u.hand('R', 'pa');
      u.face(lt > 2.4 ? { lid: 0, brow: -0.8, browY: 1, look: [-0.5, 0.2], mouth: 'o', open: 0.7 } : { lid: 0.4, brow: 0.5, look: [-0.5, 0], mouth: 'smile' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) {
      const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) rolling down a 10 m slope: 120 t at 43 km/h
  { sc: 'st', say: ['korogaru'], pre: 0.12, pal: ['#ffb3a8', '#fff0ec', '#2b2f45'], show: [], hud: ['転がると', '時速43km'], hudColor: RED, hero2: true,
    cam: { p0: [-1.0, 3.0, 13.0], p1: [-1.0, 2.9, 12.4], l0: [-1.2, 1.8, -1.0] },
    shake: [[2.2, 0.05, 0.5]], lines: [[1.0, 1.2]],
    sfx: [[0.3, 'text_pa', -10], [0.8, 'giant_fall', -13], [2.2, 'impact_doon', -11], [2.3, 'whoosh_gust', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '120トンが [時速43km]', y: 450, size: 74, border: RED, sub: '高さ10mの坂を転がる球（試算）' }] : []; },
    stamps: [{ t: 2.2, text: 'ゴロゴロ!!', x: 760, y: 820, rot: 8, color: YEL, size: 70, dur: 1.0 }],
    act(lt, s) { const sl = s.P.slope; sl.visible = true; sl.position.set(-2.0, 1.2, -2.6);
      const e = k(lt, 0.6, 2.6); const x = -6.5 + 6.0 * e * e; const r = 1.4; const rl = s.P.roll; rl.visible = true; rl.scale.setScalar(2 * r);
      rl.position.set(x, Math.max(0, 1.3 - 0.3093 * (x + 2.0)), -2.6); rl.rotation.set(0, 0, -(x + 6.5) / r);
      const w = s.hero2; w.visible = true; const v = w.userData; const run = k(lt, 1.0, 3.0);
      w.position.set(1.6 + 1.6 * run, 0.1 * Math.abs(Math.sin(lt * 14)), 0.4); w.rotation.set(0, Math.PI / 2 - 0.3, 0);
      v.arm('L', 2.6, 0.5, 0.3); v.arm('R', 2.6, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.5, 0.3], mouth: 'o', open: 1 });
      const u = heroAt(s, -0.9, 0, 2.6, 0.5); u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [-0.6, 0.4], mouth: 'o', open: 0.9 }); } },
  // 9) heating the water: 200,000 yen
  { sc: 'st', say: ['wakasu'], pre: 0.12, pal: ['#ffd27a', '#fff4dc', '#ff5a4f'], show: [], hud: ['電気代', '20万円'], hudColor: RED,
    cam: { p0: [0.0, 3.4, 11.0], p1: [0.0, 3.3, 10.4], l0: [0.0, 1.7, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'coin_toss', -12], [1.4, 'coin_toss', -12], [2.2, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '沸かすだけで [20万円]', y: 450, size: 74, border: RED, sub: '180tを10→41℃・31円/kWh（試算）' }] : []; },
    stamps: [{ t: 1.6, text: 'チャリーン…', x: 330, y: 1020, rot: -6, color: '#ffffff', size: 60, dur: 1.2 }],
    act(lt, s) { const b = s.P.ybowl; b.visible = true; b.position.set(-0.8, 0, -2.2); b.scale.set(4.4, 3.0, 4.4); const top = 3.0 * 0.53;
      const st = s.P.steam; st.visible = true; st.userData.items.forEach((it, i) => { const e = ((lt * 0.5 + i / 10) % 1); it.visible = true; it.position.set(-2.4 + (i % 5) * 0.8, top + 0.3 + e * 2.0, -2.4 + (i % 3) * 0.6); it.scale.setScalar(0.4 * (1 - e) + 0.1); });
      const u = heroAt(s, 1.4, 0, 2.0, -0.5); u.arm('L', 1.3, 0.3, 0.3); u.arm('R', 1.3, 0.3, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.z = 0.1;
      u.face(lt > 1.6 ? { lid: 0.5, brow: -1, browY: 1, look: [-0.4, 0.3], mouth: 'flat' } : { lid: 0.1, brow: -0.6, browY: 1, look: [-0.6, 0.4], mouth: 'o', open: 0.6 }); } },
  // 10) height limit 3.8 m: can't pass the tunnel
  { sc: 'st', say: ['hakobu'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#ff5a4f'], show: [], hud: ['高さ制限', '3.8m'], hudColor: RED,
    cam: { p0: [1.0, 3.0, 13.5], p1: [1.0, 2.9, 12.8], l0: [0.4, 2.0, -1.0] },
    shake: [[1.6, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_slide', -13], [1.6, 'impact_don', -10], [2.6, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '高さ制限 [3.8m]', y: 450, size: 80, border: RED, sub: '道路の高さの上限（車両制限令）＜7m' }] : []; },
    stamps: [{ t: 1.6, text: 'ガツン!', x: 330, y: 1000, rot: -6, color: YEL, size: 70, dur: 1.0 }],
    act(lt, s) { const tn = s.P.tunnel; tn.visible = true; tn.position.set(-1.6, 0, -2.0); tn.scale.set(2.2, 2.0, 2.2);
      const e = ease(k(lt, 0.5, 1.6)); const bounce = lt > 1.6 ? 0.25 * Math.sin(Math.PI * k(lt, 1.6, 2.0)) : 0; const tx = 4.6 - 3.0 * e + bounce;
      const tr = s.P.truck; tr.visible = true; tr.position.set(tx, 0, -2.0); tr.scale.setScalar(1.2); tr.rotation.set(0, Math.PI, 0);
      bigAt(s, tx + 0.2, -2.0, 3.7, 0, 0.75 * 1.2 - 0.05);
      const u = heroAt(s, 0.6, 0, 1.8, -0.2); u.arm('L', lt > 1.6 ? 2.6 : 1.2, 0.5, 0.5); u.arm('R', lt > 1.6 ? 2.6 : 0.4, 0.5, 0.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.6 ? { lid: 0, brow: -1, browY: 1, look: [0.4, 0.5], mouth: 'o', open: 1 } : { lid: 0.3, brow: -0.3, look: [0.6, 0.3], mouth: 'o', open: 0.4 }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 2.0, -2.8, 2.6, -0.3);
      const u = heroAt(s, -0.3, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); smallIn(s, u, 'R', facePt(s, 0.27, -0.42, 0.42));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['big', 'small', 'roll', 'tub', 'house', 'ele1', 'ele2', 'ele3', 'ele4', 'ele5', 'ybowl', 'ppl', 'drums', 'slope', 'tunnel', 'truck', 'splash', 'steam'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[ゆず]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['ゆず', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
