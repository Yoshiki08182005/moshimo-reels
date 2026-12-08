// ep95_mochi2x (pop / arm A 原因を拡大): もしもお餅が焼くたびに2倍ふくらんだら？
// 型は sp_geppu2x / ep93。台本・数字・小道具は自作。
// 前提（試算）: 1個目 長さ5cm・50g（仮定）。焼くたびに大きさ2倍（重さは2³＝8倍、密度一定）
//   n個目の大きさ = 5cm×2^(n-1): 4個目40cm / 7個目3.2m（天井 約2.4m・仮定） / 9個目12.8m / 15個目819m（スカイツリー634m）
//   重さ = 50g×8^(n-1): 4個目25.6kg / 7個目13.1トン / 9個目839トン
//   もち 234kcal/100g（日本食品標準成分表2015年版（七訂））、1日2,000kcal（仮定）: 4個目 59,904kcal＝30日分 / 7個目 3.07億kcal＝1.5万人の1日分
//   焼ける時間は大きさの2乗に比例（熱の伝わり方の近似）: ふつう5分（仮定）×64²＝20,480分＝14.2日
//   お正月 1日3個（仮定）: 3日目の最後＝9個目12.8m / 29個目 5cm×2²⁸＝1.34万km＞地球の直径1.27万km＝10日目（1/10、鏡開き1/11の前）
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep95_mochi2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffb08a', '#fff3ea', '#ffd23a'];
const SPACE = ['#141a3a', '#232b55', '#ffd23a'];
const MOCHI = M('#fbf8ef', 0.85), MOCHI2 = M('#f3ecdc', 0.85), KOGE = M('#c98a3e', 0.6);

// kiri-mochi, origin = bottom center, ~1 wide at scale 1. puff = grilled & swollen
function mochi(puff = false) {
  const g = G();
  rbox(1.0, 0.34, 0.78, 0.1, puff ? M('#ecd3a0', 0.8) : MOCHI2, 0, 0.17, 0, g);
  if (puff) {
    sph(0.46, MOCHI, 0.06, 0.5, 0, g, 1.05, 0.95, 0.85);
    sph(0.24, MOCHI, -0.3, 0.38, 0.1, g);
  } else {
    for (const [x, z] of [[-0.25, 0.1], [0.2, -0.15]]) sph(0.08, KOGE, x, 0.34, z, g, 1.2, 0.25, 1);
  }
  return g;
}

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('big', mochi(true)); reg('small', mochi(true)); reg('raw', mochi(false));
  { const g = G(); cyl(0.035, 0.05, 1, MOCHI, 0, 0.5, 0, g); reg('strand', g); }
  reg('desk2', (() => { const d = G(); rbox(1.0, 0.06, 0.6, 0.02, '#e3b877', 0, 0.74, 0, d); for (const [x, z] of [[-0.44, -0.24], [0.44, -0.24], [-0.44, 0.24], [0.44, 0.24]]) cyl(0.025, 0.025, 0.72, '#9aa3ad', x, 0.36, z, d); return d; })());
  // room ceiling slab (for b7 / cold open)
  { const g = G(); rbox(6.0, 0.2, 3.0, 0.03, '#f6efe4', 0, 0, 0, g); reg('ceil', g); }
  { const g = G(); for (let i = 0; i < 8; i++) { const c = rbox(0.5, 0.12, 0.4, 0.03, '#f6efe4', 0, 0, 0, g); c.userData.i = i; } g.userData.items = g.children; reg('chunks', g); }
  // two-story house
  { const g = G(); rbox(4.2, 5.6, 3.6, 0.08, '#f4e3c8', 0, 2.8, 0, g);
    const r1 = rbox(3.0, 0.3, 4.0, 0.05, '#c0504a', -1.15, 6.25, 0, g); r1.rotation.z = 0.5; const r2 = rbox(3.0, 0.3, 4.0, 0.05, '#c0504a', 1.15, 6.25, 0, g); r2.rotation.z = -0.5;
    for (const y of [1.6, 4.3]) for (const x of [-1.1, 1.1]) rbox(0.9, 0.9, 0.06, 0.03, '#8fd0ff', x, y, 1.81, g);
    rbox(0.9, 1.7, 0.06, 0.03, '#9b6a3e', 0, 0.85, 1.81, g); reg('house', g); }
  { const g = G(); cyl(0.02, 0.07, 0.9, M('#d5dde8', 0.4), 0, 0.45, 0, g); cyl(0.07, 0.07, 0.05, '#4f7fb8', 0, 0.55, 0, g); cyl(0.05, 0.05, 0.035, '#4f7fb8', 0, 0.78, 0, g);
    cyl(0.003, 0.008, 0.12, '#ffffff', 0, 0.96, 0, g); reg('tower', g); }
  { const g = G(); sph(1, M('#3f8fe0', 0.5), 0, 0, 0, g);
    for (const [x, y, z, r] of [[0.5, 0.5, 0.6, 0.35], [-0.6, 0.1, 0.7, 0.3], [0.1, -0.5, 0.82, 0.28], [0.75, -0.2, 0.55, 0.25]]) sph(r, M('#5cbf6a', 0.6), x * 0.94, y * 0.94, z * 0.94, g, 1, 1, 0.5).lookAt(0, 0, 0);
    sph(0.3, M('#ffffff', 0.9), 0, 0.92, 0.2, g, 1.3, 0.35, 1.3); reg('earth', g); }
  { const g = G(); for (let i = 0; i < 60; i++) { const a = i * 2.39; sph(0.03 + (i % 3) * 0.015, M('#fff6c8', 0.2), Math.cos(a) * (2 + (i % 7)), 0.3 + ((i * 37) % 60) / 10, -3 - (i % 5) * 0.3, g); } reg('stars', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
function bigAt(s, x, y, z, sc, ry = 0.3, name = 'big') { const b = s.P[name]; b.visible = sc > 0.01; b.position.set(x, y, z); b.scale.setScalar(sc); b.rotation.set(0, ry, 0); return b; }
// one small mochi held in a hand
function pinch(s, u, side, p, sc = 0.09, name = 'small') { u.reach(side, p); u.hand(side, 'gu'); const b = s.P[name]; b.visible = true; b.scale.setScalar(sc); b.position.set(p.x, p.y - sc * 0.3, p.z + 0.05); b.rotation.set(0, 0, 0); return b; }
function strand(s, a, b) { const g = s.P.strand; const d = b.clone().sub(a); g.visible = d.length() > 0.02; g.position.copy(a); g.scale.set(1, d.length(), 1); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }
const pop = (lt, t0, s0, s1, d = 0.28) => { if (lt < t0) return s0; const e = k(lt, t0, t0 + d); const o = Math.sin(Math.PI * k(lt, t0 + d, t0 + d + 0.3)) * 0.08;
  return s0 + (s1 - s0) * (ease(e) + o * (e >= 1)); };

// the cold-open event (also replayed in b7). t0 = the mochi in the toaster puffs 3 m, the friend is launched up through the ceiling.
function puffBoom(lt, s, t0) {
  const d = s.P.desk2; d.visible = true; d.position.set(0.4, 0, -0.5);
  const mw = s.P.mw; mw.visible = true; mw.position.set(0.4, 0.77, -0.5); mw.rotation.set(0, -0.2, lt >= t0 ? -0.5 * ease(k(lt, t0, t0 + 0.2)) : 0); mw.scale.setScalar(0.9);
  bigAt(s, 1.2, lt < t0 ? 0.8 : 0.8 * (1 - ease(k(lt, t0, t0 + 0.3))), -1.0, lt < t0 ? 0.01 : pop(lt, t0, 0.1, 3.3, 0.3), -0.25);
  const c = s.P.ceil; c.visible = true; c.position.set(0.5, 3.1, -1.0);
  const ch = s.P.chunks; ch.visible = lt > t0 + 0.15; ch.userData.items.forEach((it, i) => { const e = k(lt, t0 + 0.15, t0 + 1.5); const a = i * 2.39;
    it.position.set(1.1 + Math.cos(a) * 1.6 * e, 3.2 + (3.5 * e - 4 * e * e), -0.8 + Math.sin(a) * 0.8 * e); it.rotation.set(e * (3 + i), e * 2, e * i); });
  const w = s.hero2; w.visible = true; const v = w.userData; const e = k(lt, t0 + 0.05, t0 + 1.4);
  w.position.set(1.2 + 0.8 * e, lt < t0 ? 0 : 2.9 * ease(k(lt, t0, t0 + 0.3)) + 4.5 * e, 0.1 + 0.4 * e); w.rotation.set(0, -0.5, -e * 6);
  v.arm('L', lt > t0 ? 2.6 : 0.6, 0.8, 0.2); v.arm('R', lt > t0 ? 2.6 : 0.9, 0.5, 0.6); v.hand('L', 'pa'); v.hand('R', 'pa');
  v.face(lt > t0 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.2, look: [-0.6, -0.4], mouth: 'smile' });
  const u = heroAt(s, -0.8, 0, 0.3, 0.35);
  if (lt < t0) { u.reach('R', V(0.1, 1.0, -0.3)); u.hand('R', 'pa'); u.face({ lid: 0.3, brow: 0.4, look: [0.6, -0.4], mouth: 'smile' }); }
  else { u.arm('R', 1.3, 0.7, 0.4); u.hand('R', 'pa'); u.body.rotation.x = -0.12 * (1 - k(lt, t0 + 0.6, t0 + 1.2)); u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.6], mouth: 'o', open: 0.9 }); }
  u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
  return u;
}

const plan = [
  // 0) cold open: the mochi puffs 3 m in the toaster, the friend flies through the ceiling -> push in, he stretches a mochi: "…びよーん♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: ['mw'], hero2: true,
    cam: { p0: [0.2, 2.2, 8.4], p1: [-0.6, 1.5, 2.7], l0: [0.3, 1.8, 0], l1: [-0.8, 1.44, 0.3], hold: 1.2, dur: 1.4 },
    shake: [[0.12, 0.07, 0.5]], lines: [[0.12, 0.7]],
    sfx: [[0.1, 'impact_doon', -9], [0.12, 'comic_boyon', -10], [0.3, 'collapse', -13], [0.35, 'whoosh_gust', -12], [1.8, 'comic_eat', -12], [2.3, 'text_tin', -11]],
    stamps: [{ t: 0.1, text: 'プクーーッ!!', x: 540, y: 1420, rot: -6, color: YEL, size: 92, dur: 1.0 },
      { t: 2.1, text: '…びよーん♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 64, dur: 0.9 }],
    act(lt, s) { const u = puffBoom(lt, s, 0.12);
      if (lt > 1.6) { u.arm('L', 0.3, 0.5, 0.2); const m = facePt(s, 0.02, -0.2, 0.42); const e = ease(k(lt, 1.8, 2.5));
        const hp = facePt(s, 0.1 + 0.3 * e, -0.22 - 0.12 * e, 0.42 + 0.1 * e); pinch(s, u, 'R', hp, 0.11); strand(s, m, V(hp.x, hp.y, hp.z + 0.05));
        u.face({ lid: 0.6, brow: 0.5, look: [0, 0], mouth: 'o', open: 0.25 }); u.head.rotation.z = -0.1 * e; } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ff8a5a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_pico', -11]],
    stamps: [{ t: 2.2, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.15);
      pinch(s, u, 'R', facePt(s, 0.3, lt > 2.2 ? -0.1 : -0.3, 0.45), lt > 2.2 ? 0.18 : 0.09);
      u.arm('L', 0.9, 0.6, 0.9); u.hand('L', 'pa');
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.4, 0], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.6, look: [0.5, -0.2], mouth: 'smile' }); } },
  // 2) first: 5 cm
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['お餅', '5cm'],
    cam: { p0: [0.15, 1.5, 3.9], p1: [0.15, 1.48, 3.6], l0: [0.15, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1個目 [5cm]', y: 450, size: 80, border: CY, sub: '長さ5cm・50gは仮定（試算）' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: 'いつもの切り餅', x: 540, y: 1600, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0, 0, 0.2, 0.1); pinch(s, u, 'R', facePt(s, 0.3, -0.15, 0.5), 0.09, 'raw');
      u.arm('L', 0.4, 0.5, 0.2); u.hand('L', 'pa'); u.face({ lid: 0.3, brow: 0.3, look: [0.5, 0], mouth: 'smile' }); } },
  // 3) b4: 40 cm, 26 kg, a month of calories
  { sc: 'st', say: ['b4'], pre: 0.12, pal: ['#ffb36b', '#fff1e3', '#35d0ff'], show: [], hud: ['4個目', '40cm'], hudColor: YEL,
    cam: { p0: [0.1, 1.5, 3.9], p1: [0.1, 1.48, 3.6], l0: [0.15, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_boyon', -11], [2.4, 'comic_surprise', -13]],
    stamps: [{ t: 0.8, text: 'プクッ', x: 820, y: 900, rot: 8, color: RED, size: 64, dur: 0.8 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '4個目 [40cm・26kg]', y: 450, size: 72, border: YEL, sub: '234kcal/100g（七訂）×25.6kg（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b4 + 2.2; return lt > t0 ? [{ t: t0, text: '約6万kcal＝1か月分', x: 540, y: 1600, h: 92, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const u = heroAt(s, -0.35, 0, 0.2, 0.25); const sc = pop(lt, 0.8, 0.12, 0.42);
      bigAt(s, 0.35, 0, 0.0, sc * 1.0, -0.3); s.P.big.position.y = 0.8 - 0.0 * sc;
      const d = s.P.desk2; d.visible = true; d.position.set(0.35, 0, -0.05); d.scale.set(0.7, 1.05, 0.8);
      u.reach('R', V(0.1, 0.95, 0.1)); u.hand('R', 'pa');
      u.arm('L', lt > 0.8 ? 1.2 : 0.3, 0.6, lt > 0.8 ? 1.4 : 0.2); u.hand('L', 'pa');
      u.face(lt > 0.8 ? { lid: 0, brow: -0.8, browY: 1, look: [0.7, -0.2], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.3, look: [0.6, -0.3], mouth: 'smile' }); } },
  // 4) b7: 3.2 m, through the ceiling (replay of the cold open)
  { sc: 'st', say: ['b7'], pre: 0.12, pal: HOOK, show: ['mw'], hud: ['7個目', '3.2m'], hudColor: YEL, hero2: true,
    cam: { p0: [0.4, 2.2, 8.0], p1: [0.4, 2.1, 7.5], l0: [0.3, 1.8, 0] },
    lines: [[0.9, 0.5]], shake: [[0.9, 0.06, 0.4]],
    sfx: [[0.9, 'impact_doon', -10], [0.95, 'comic_boyon', -12], [1.1, 'collapse', -13], [2.4, 'text_pa', -11]],
    stamps: [{ t: 0.9, text: 'バリーン!', x: 820, y: 1150, rot: 8, color: YEL, size: 68, dur: 0.8 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '7個目 [3.2m]', y: 450, size: 80, border: RED, sub: '天井の高さ 約2.4m（仮定・試算）' }] : []; },
    act(lt, s) { puffBoom(lt, s, 0.85); } },
  // 5) b15: 819 m, taller than the tallest tower
  { sc: 'st', say: ['b15'], pre: 0.12, pal: ['#7fc8ff', '#e6f4ff', '#ffd23a'], show: [], hud: ['15個目', '819m'], hudColor: YEL,
    cam: { p0: [0.0, 1.9, 6.6], p1: [0.0, 1.9, 6.2], l0: [0.0, 2.0, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'comic_boyon', -11], [1.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '15個目 [819m]', y: 430, size: 78, border: CY, sub: '5cm×2¹⁴（試算）' }] : []; },
    tags(lt) { const t0 = 1.3; return lt > t0 ? [{ t: t0, text: 'スカイツリー（634m）超え', x: 540, y: 1600, h: 92, bg: YEL }] : []; },
    act(lt, s) { const tw = s.P.tower; tw.visible = true; tw.position.set(-1.5, 0, -1.6); tw.scale.setScalar(3.4);
      bigAt(s, 1.4, 0, -1.6, pop(lt, 0.6, 0.6, 4.2, 0.4), -0.3);
      const u = heroAt(s, 0.1, 0, 0.6, 0.1); u.arm('R', 2.2, 0.7, 0.2); u.hand('R', 'pa'); u.arm('L', 0.4, 0.5, 0.2); u.hand('L', 'pa');
      u.head.rotation.x = -0.25; u.face({ lid: 0, brow: -0.6, browY: 1, look: [0.3, 0.8], mouth: 'o', open: 0.7 }); } },
  // 6) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 7) bake: 2 weeks to cook through
  { sc: 'st', say: ['bake'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ff5a4f'], show: ['mw', 'clock'], hud: ['焼ける時間', '2週間'], hudColor: RED,
    cam: { p0: [0.1, 1.5, 4.4], p1: [0.1, 1.45, 4.1], l0: [0.15, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'countdown_tick', -13], [3.0, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '7個目は [約14日]', y: 430, size: 80, border: RED, sub: 'ふつう5分（仮定）×64²（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'ふつう 5分', x: 300, y: 1600, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: '7個目 2週間', x: 780, y: 1600, h: 84, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const d = s.P.desk2; d.visible = true; d.position.set(0.6, 0, -0.2);
      const mw = s.P.mw; mw.position.set(0.6, 0.77, -0.2); mw.rotation.set(0, -0.2, 0); mw.scale.setScalar(1.1);
      const c = s.P.clock; c.position.set(1.2, 2.0, -0.9); c.rotation.set(0, -0.2, 0);
      const u = heroAt(s, -0.45, 0, 0.4, 0.35); u.reach('R', V(0.25, 1.05, 0.05)); u.hand('R', 'pa'); u.arm('L', lt > 2.0 ? 1.3 : 0.3, 0.5, lt > 2.0 ? 1.5 : 0.2); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.8 } : { lid: 0.6, brow: -0.3, look: [0.7, -0.2], mouth: 'flat' }); } },
  // 8) kcal: 13 t = 15,000 people's day
  { sc: 'st', say: ['kcal'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff8a5a'], show: [], hud: ['7個目', '13トン'], hudColor: RED, hero2: true,
    cam: { p0: [0.0, 1.8, 6.6], p1: [0.0, 1.75, 6.2], l0: [0.0, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'comic_pico', -12], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '7個目 [13トン]', y: 430, size: 80, border: YEL, sub: '234kcal/100g・1人1日2000kcal（試算）' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: '1万5千人の1日分', x: 540, y: 1600, h: 100, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 0.4, 0, -1.6, 3.3, -0.3);
      const u = heroAt(s, -0.75, 0, 0.6, 0.3); u.reach('R', V(-0.35, 1.2, -0.3)); u.hand('R', 'pa'); u.arm('L', 0.5, 0.6, 0.3); u.hand('L', 'pa');
      u.face(lt > 1.6 ? { lid: 0, brow: -0.8, browY: 1, look: [0.5, 0.3], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.3, look: [0.6, 0.5], mouth: 'smile' });
      const w = s.hero2; w.visible = true; w.position.set(1.0, 0, 0.9); w.rotation.set(0, -0.4, 0); const v = w.userData;
      v.arm('L', 0.4, 0.4, 0.2); v.arm('R', 1.4, 0.5, 1.5); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.4, 0.4], mouth: 'o', open: 0.8 }); } },
  // 9) sanga: 3 a day -> day 3 = 12.8 m, house squashed
  { sc: 'st', say: ['sanga'], pre: 0.12, pal: ['#ff9a8a', '#ffeeea', '#ffd23a'], show: [], hud: ['お正月', '1日3個'], hudColor: RED,
    cam: { p0: [-0.2, 3.0, 15.0], p1: [-0.2, 3.0, 14.3], l0: [-0.2, 3.3, 0] },
    lines: [[1.3, 0.5]], shake: [[1.3, 0.07, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.2, 'giant_fall', -11], [1.3, 'collapse', -12], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '3日目 9個目 [12.8m]', y: 430, size: 72, border: YEL, sub: '1日3個は仮定・重さ839トン（試算）' }] : []; },
    tags(lt) { const t0 = 1.7; return lt > t0 ? [{ t: t0, text: '家がペシャンコ', x: 540, y: 1600, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.3, text: 'ムギュッ', x: 300, y: 1250, rot: -8, color: RED, size: 66, dur: 0.9 }],
    act(lt, s) { const h = s.P.house; h.visible = true; h.position.set(-0.5, 0, -3.0); h.rotation.set(0, 0.25, 0);
      const sq = ease(k(lt, 1.3, 1.5)); h.scale.set(1 + 0.15 * sq, 1 - 0.75 * sq, 1 + 0.15 * sq);
      bigAt(s, -0.5, 5.6 * (1 - ease(k(lt, 0.9, 1.3))) + 6.6 * (1 - 0.75 * sq), -3.0, 11.0, 0.4);
      const u = heroAt(s, 1.0, 0, 5.0, -0.3, 1.25); u.arm('L', lt > 1.3 ? 2.5 : 0.4, 0.6, 0.2); u.hand('L', 'pa'); u.arm('R', lt > 1.3 ? 2.5 : 0.4, 0.6, 0.2); u.hand('R', 'pa');
      u.face(lt > 1.3 ? { lid: 0, brow: -1, browY: 1, look: [-0.6, 0.5], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.2, look: [-0.6, 0.6], mouth: 'flat' }); } },
  // 10) earth: day 10, bigger than the Earth, before kagami-biraki
  { sc: 'st', say: ['earth'], pre: 0.12, pal: SPACE, show: [], hud: ['29個目', '1.3万km'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 6.4], p1: [0.0, 1.55, 6.0], l0: [0.0, 1.7, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_boyon', -11], [2.4, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '29個目 [1.3万km]', y: 430, size: 76, border: RED, sub: '地球の直径 約1.27万km（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: '1月10日（鏡開きは11日）', x: 540, y: 1600, h: 92, bg: YEL }] : []; },
    act(lt, s) { const st = s.P.stars; st.visible = true;
      const e = s.P.earth; e.visible = true; e.position.set(-1.3, 2.5, -1.4); e.scale.setScalar(0.7); e.rotation.y = lt * 0.3;
      bigAt(s, 1.2, 0, -1.6, pop(lt, 0.9, 0.4, 2.0, 0.4), lt * 0.2 - 0.3); s.P.big.position.y = 2.3 - 0.5 * s.P.big.scale.x;
      const u = heroAt(s, 0, 0, 0.8, 0); u.arm('L', 1.3, 0.5, 1.5); u.arm('R', 1.3, 0.5, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 0.9 ? { lid: 0, brow: -1, browY: 1, look: [0.4, 0.5], mouth: 'o', open: 0.9 } : { lid: 0.2, brow: -0.4, look: [-0.4, 0.5], mouth: 'flat' }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '焼く', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'やめておく', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 1.4, 0, -1.4, 2.6, -0.3 + lt * 0.2);
      const u = heroAt(s, -0.3, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); pinch(s, u, 'L', facePt(s, -0.32, -0.35, 0.4), 0.09);
      u.arm('R', 1.5, 0.6, 0.8); u.hand('R', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['big', 'small', 'raw', 'strand', 'desk2', 'ceil', 'chunks', 'house', 'tower', 'earth', 'stars'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].quaternion.identity(); s.P[n].visible = false; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしもお餅が焼くたびに', '[2倍]ふくらんだら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['お餅', '×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
