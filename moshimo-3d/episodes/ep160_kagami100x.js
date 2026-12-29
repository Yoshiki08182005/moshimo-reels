// ep160_kagami100x (pop / arm C 身近な物が一発で巨大化): もしも鏡餅が一発で100倍の大きさになったら？
// 型は sp_geppu2x / ep153。台本・数字・小道具は自作。
// 前提（試算・仮定）: 5号の鏡餅 上380g＋下570g＝950g（通販の表示）、高さ15cm・下の餅の直径12cm（仮定）、みかん100g・直径6cm（仮定）
//   長さ×100：高さ15m（1階3m→5階）、重さ×100万＝950t＝大人60kg×15,833人
//   切り餅50g→1,900万個（東京都 約1,400万人）、もち223kcal/100g（日本食品標準成分表 八訂）→21.2億kcal÷2,000kcal＝105.9万人・1日
//   みかん100t、高さ12mから転がる（転がる球 v=√(10/7·g·h)）＝13m/s≒時速47km、mgh=11.8MJ＝時速100kmの車1.2t（463kJ）の25台
//   床：950t×9.8÷(π×6²=113㎡)＝82kPa＝8.4t/㎡、住宅の居室の床 1,800N/㎡（建築基準法施行令85条）の46倍
//   温め：ふつう芯まで10分（仮定）、熱の伝わる時間は大きさの2乗→×1万＝69日。乾いてひび割れ 2週間（仮定）×1万＝383年
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep160_kagami100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffe0c8', '#fff6ec', '#d0402f'];
const SKIN = '#ffd3ad';
const MOCHI = M('#fbf8f0', 0.55), WOOD = M('#e2b878', 0.6), WOODD = M('#b98a4a', 0.7), PAPER = M('#ffffff', 0.7), REDP = M('#e0453a', 0.6),
  ORA = M('#ff8a1e', 0.45), LEAF = M('#3f9a3a', 0.55), FLOOR = M('#c99a5e', 0.7);

// kagami mochi: unit height (top of mikan = 1.0), stand width 0.9. mikan is a child (userData.mk) so it can be hidden.
function kagami() { const g = G();
  rbox(0.86, 0.16, 0.86, 0.03, WOOD, 0, 0.08, 0, g); rbox(0.7, 0.06, 0.7, 0.02, WOODD, 0, 0.17, 0, g);
  const p = rbox(0.8, 0.012, 0.8, 0.004, PAPER, 0, 0.206, 0, g); p.rotation.y = Math.PI / 4;
  const r = rbox(0.84, 0.008, 0.84, 0.003, REDP, 0, 0.2, 0, g); r.rotation.y = Math.PI / 4;
  sph(0.4, MOCHI, 0, 0.36, 0, g, 1, 0.42, 1); sph(0.3, MOCHI, 0, 0.6, 0, g, 1, 0.42, 1);
  const mk = G(); mk.position.set(0, 0.84, 0); g.add(mk); sph(0.13, ORA, 0, 0, 0, mk, 1, 0.92, 1); sph(0.05, LEAF, 0.03, 0.12, 0, mk, 1.4, 0.4, 0.8);
  g.userData.mk = mk; return g; }
function mikan() { const g = G(); sph(1, ORA, 0, 0, 0, g, 1, 0.92, 1); sph(0.38, LEAF, 0.2, 0.92, 0, g, 1.4, 0.4, 0.8); return g; }
function bldg() { const g = G(); rbox(1.6, 6.0, 1.3, 0.05, '#9fb3c8', 0, 3.0, 0, g);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) rbox(0.34, 0.5, 0.02, 0.02, '#e8f4ff', -0.48 + c * 0.48, 0.6 + r * 1.2, 0.66, g);
  for (let r = 1; r < 5; r++) rbox(1.62, 0.05, 1.32, 0.01, '#7f93a8', 0, r * 1.2, 0, g); return g; }
function car() { const g = G(); rbox(0.9, 0.26, 0.44, 0.08, '#3d7be0', 0, 0.24, 0, g); rbox(0.5, 0.22, 0.4, 0.08, '#bfe6ff', -0.05, 0.45, 0, g);
  for (const [x, z] of [[-0.3, 0.21], [-0.3, -0.21], [0.3, 0.21], [0.3, -0.21]]) { const w = cyl(0.1, 0.1, 0.06, '#23262f', x, 0.1, z, g); w.rotation.x = Math.PI / 2; } return g; }
function person(c) { const g = G(); caps(0.09, 0.16, c, 0, 0.18, 0, g); sph(0.08, SKIN, 0, 0.42, 0, g); return g; }
function crowd() { const g = G(); const cs = ['#ff6f8f', '#3d7be0', '#3fae5a', '#ffb43a', '#9b6be0'];
  for (let i = 0; i < 40; i++) { const p = person(cs[i % 5]); p.position.set(-2.2 + (i % 10) * 0.48, 0, -0.6 + Math.floor(i / 10) * 0.42 + ((i * 7) % 3) * 0.03); g.add(p); } return g; }
function kiriGrid() { const g = G(); rbox(3.9, 0.8, 1.1, 0.04, WOODD, 0.0, -0.4, -0.33, g); for (let i = 0; i < 36; i++) { const b = rbox(0.3, 0.1, 0.22, 0.03, MOCHI, -1.6 + (i % 9) * 0.4, 0.05 + Math.floor(i / 18) * 0.12, -0.5 + Math.floor((i % 18) / 9) * 0.34, g); b.userData.i = i; } return g; }
function plank() { const g = G(); rbox(4.0, 0.12, 2.6, 0.02, FLOOR, 0, -0.06, 0, g); for (let i = -3; i <= 3; i++) rbox(0.02, 0.122, 2.6, 0.004, WOODD, i * 0.55, -0.06, 0, g); return g; }
function crack() { const g = G(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; const c = rbox(0.9, 0.01, 0.05, 0.004, '#3a2a1a', Math.cos(a) * 0.9, 0.003, Math.sin(a) * 0.9, g); c.rotation.y = -a; } return g; }
function clockP() { const g = G(); const f = cyl(0.32, 0.32, 0.06, '#ffffff', 0, 0, 0, g); f.rotation.x = Math.PI / 2; const r = cyl(0.35, 0.35, 0.05, RED, 0, 0, -0.02, g); r.rotation.x = Math.PI / 2;
  const hA = G(); hA.position.z = 0.04; g.add(hA); rbox(0.04, 0.22, 0.02, 0.01, '#23262f', 0, 0.1, 0, hA);
  const hB = G(); hB.position.z = 0.05; g.add(hB); rbox(0.03, 0.28, 0.02, 0.01, '#23262f', 0, 0.13, 0, hB); g.userData.h = [hA, hB]; return g; }
function plate() { const g = G(); cyl(1.0, 1.05, 0.18, '#5a5f6e', 0, 0.09, 0, g); cyl(0.95, 0.95, 0.02, M('#ff5a3a', 0.4), 0, 0.19, 0, g); return g; }
function hammer() { const g = G(); cyl(0.03, 0.03, 0.6, WOODD, 0, 0.3, 0, g); const h = cyl(0.09, 0.09, 0.3, WOOD, 0, 0.62, 0, g); h.rotation.z = Math.PI / 2; return g; }
function kiri1() { return rbox(0.16, 0.06, 0.12, 0.02, MOCHI); }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('kg', kagami()); reg('mini', kagami()); reg('mk', mikan()); reg('bldg', bldg()); reg('xcar', car()); reg('xcrowd', crowd()); reg('kiri', kiriGrid());
  reg('plank', plank()); reg('crack', crack()); reg('xclock', clockP()); reg('plate', plate()); reg('ham', hammer()); reg('k1', kiri1());
}
const PROPS = ['kg', 'mini', 'mk', 'bldg', 'xcar', 'xcrowd', 'kiri', 'plank', 'crack', 'xclock', 'plate', 'ham', 'k1'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
function holdMini(s, p, sc = 0.5) { const u = s.hero.userData; const m = s.P.mini; m.visible = true; m.scale.setScalar(sc); m.rotation.set(0, s.hero.rotation.y, 0);
  m.position.copy(p).add(V(0, -0.05, 0)); m.userData.mk.visible = true; u.reach('R', p); u.hand('R', 'pa'); return m; }
function kgAt(s, sc, x, z, ry = 0, top = true) { const g = s.P.kg; g.visible = true; g.scale.setScalar(sc); g.position.set(x, 0, z); g.rotation.set(0, ry, 0); g.userData.mk.visible = top; return g; }

// cold-open event (replayed in "size"): the kagami mochi pops to 100x, its mikan drops off and bounces the friend into the sky
const KX = 1.0, KZ = -1.0, KS = 6.0;
function grow(lt, s, t0) {
  const u = heroAt(s, -1.0, 0, 1.4, 0.3);
  const e = k(lt, t0, t0 + 0.35); const sc = e <= 0 ? 0.9 : 0.9 + (KS - 0.9) * (ease(e) + 0.12 * Math.sin(e * Math.PI) * (1 - e));
  const fall = lt > t0 + 0.4; kgAt(s, sc, KX, KZ, 0, !fall);
  const LX = KX + 1.9, LZ = KZ + 1.3, R = 0.13 * KS;
  if (fall) { const m = s.P.mk; m.visible = true; m.scale.setScalar(R); const f = k(lt, t0 + 0.4, t0 + 0.85);
    let x = KX + (LX - KX) * f, z = KZ + (LZ - KZ) * f, y = 0.84 * KS + (R - 0.84 * KS) * f * f + 1.2 * Math.sin(f * Math.PI);
    if (f >= 1) { const r = lt - (t0 + 0.85); x = LX + 2.5 * r; y = R + Math.abs(Math.sin(r * 6)) * 0.6 * Math.exp(-r * 2); m.rotation.z = -r * 3; }
    m.position.set(x, y, z); }
  const w = s.hero2; w.visible = true; const v = w.userData; const ft = lt - (t0 + 0.85);
  if (ft < 0) { w.position.set(LX, 0, LZ + 0.2); w.rotation.set(0, -0.4, 0); v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 2.4, 0.4, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
    v.face(lt > t0 + 0.4 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.6], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.5, look: [-0.4, 0.2], mouth: 'smile' }); }
  else { w.position.set(LX + 2.0 * ft, 13 * ft - 3 * ft * ft, LZ + 0.2 + 1.0 * ft); w.rotation.set(0, -0.3, -6 * ft); w.visible = ft < 1.1;
    v.arm('L', 2.7, 0.8, 0.2); v.arm('R', 2.7, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 }); }
  u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
  u.face(lt < t0 + 1.2 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.5], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.5, look: [0.5, 0.3], mouth: 'smile' });
  return u;
}

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [1.0, 3.8, 17.5], p1: [-1.15, 1.48, 5.0], l0: [1.4, 3.0, -0.4], l1: [-1.0, 1.36, 1.4], hold: 1.5, dur: 2.2 },
    shake: [[0.25, 0.08, 0.5], [0.97, 0.06, 0.4]], lines: [[0.15, 0.8]],
    sfx: [[0.0, 'whoosh_slide', -12], [0.12, 'impact_don', -10], [0.55, 'comic_fall', -12], [0.97, 'comic_boyon', -10], [1.05, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.12, text: 'ドーン!!', x: 540, y: 560, rot: -6, color: YEL, size: 104, dur: 0.8 },
      { t: 0.97, text: 'ボヨーン!!', x: 760, y: 900, rot: 8, color: '#ffffff', size: 70, dur: 0.8 },
      { t: 2.2, text: '…縁起いいでしょ♪', x: 540, y: 1330, rot: -5, color: '#ffffff', size: 60, dur: 0.8 }],
    act(lt, s) { const u = grow(lt, s, 0.12);
      if (lt > 1.55) { u.arm('L', 0.4, 0.4, 0.2); u.arm('R', 2.5, 0.5, 0.3); u.hand('L', 'pa'); u.hand('R', 'choki'); u.head.rotation.z = -0.12;
        u.face({ lid: 0.55, brow: 0.6, look: [0.1, 0], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.0, 'comic_boyon', -12]],
    stamps: [{ t: 2.0, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdMini(s, facePt(s, 0.3, -0.62, 0.42)); u.arm('L', 0.3, 0.3, 0.2); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, 0.2], mouth: 'smile' }); } },
  // 2) normal: 15 cm / 950 g
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#fbe7c6', '#fff8ec', '#c98a2a'], show: [], hud: ['鏡餅', '高さ15cm'],
    note: '5号 上380g＋下570g（通販の表示）',
    cam: { p0: [0.2, 1.5, 5.0], p1: [0.2, 1.45, 4.6], l0: [0.2, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.8, 'text_pa', -11], [3.5, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふつうは[15cm]', y: 450, size: 88, border: CY, sub: '家庭用の5号（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 2.8; return lt > t0 ? [{ t: t0, text: '重さ 950g', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { kgAt(s, 0.9, 0.55, 0.2, -0.2); const u = heroAt(s, -0.35, 0, 0.45, 0.25);
      u.reach('R', V(0.5, 0.86 + 0.02 * Math.sin(lt * 4), 0.3)); u.hand('R', 'pa'); u.arm('L', 1.0, 0.6, 1.0); u.hand('L', 'choki');
      u.face(lt > 2.8 ? { lid: 0.5, brow: 0.6, look: [0.4, 0.1], mouth: 'o', open: 0.3 } : { lid: 0.2, brow: 0.4, look: [0.5, 0.2], mouth: 'smile' }); } },
  // 3) 15 m (replay of cold open) + 5-story building
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#bfe3ff', '#eef8ff', '#1f6fd0'], show: [], hud: ['高さ', '15m'], hero2: true,
    note: '15cm×100・1階3m（試算）',
    cam: { p0: [0.0, 3.8, 15.5], p1: [0.0, 3.7, 14.6], l0: [0.0, 3.0, -0.8] },
    shake: [[0.45, 0.05, 0.4], [1.3, 0.05, 0.4]], lines: [[0.4, 0.6]],
    sfx: [[0.4, 'whoosh_slide', -12], [0.45, 'impact_don', -11], [1.3, 'comic_boyon', -12], [2.4, 'text_pa', -11]],
    stamps: [{ t: 0.45, text: 'ドーン!!', x: 640, y: 1120, rot: -6, color: YEL, size: 76, dur: 0.8 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '高さ[15m]', y: 450, size: 88, border: CY, sub: '15cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.size + 2.3; return lt > t0 ? [{ t: t0, text: '5階建てと同じ', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { grow(lt, s, 0.45); const b = s.P.bldg; b.visible = lt > 2.0; b.position.set(-3.0, 0, -1.2); b.scale.set(1, ease(k(lt, 2.0, 2.5)) + 0.001, 1); } },
  // 4) 950 t = 16,000 adults
  { sc: 'st', say: ['weight'], pre: 0.12, pal: ['#ffe1a8', '#fff7e6', '#d07a1a'], show: [], hud: ['重さ', '950トン'], hudColor: YEL,
    note: '950g×100万・大人60kg（試算）',
    cam: { p0: [0.2, 3.0, 11.0], p1: [0.2, 2.9, 10.4], l0: [0.0, 1.6, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'giant_fall', -13], [3.3, 'text_pa', -11], [4.6, 'comic_tsukkomi', -12]],
    shake: [[1.6, 0.05, 0.4]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[950トン]', y: 450, size: 92, border: CY, sub: '950g×100万（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.weight + 3.3; return lt > t0 ? [{ t: t0, text: '大人 1万6千人ぶん', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const e = ease(k(lt, 1.0, 1.6)); const g = kgAt(s, 3.6, -1.6, -1.4); g.position.y = 6 * (1 - e);
      const c = s.P.xcrowd; c.visible = lt > 3.1; c.position.set(1.5, 0, -0.9); c.scale.setScalar(0.85 * ease(k(lt, 3.1, 3.5)) + 0.001);
      const u = heroAt(s, -0.6, 0, 1.7, 0.2); u.reach('R', V(-1.2, 1.9, 1.4)); u.hand('R', 'choki'); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
      u.face(lt > 4.4 ? { lid: 0.85, brow: -1, browY: 1, look: [0.6, 0.0], mouth: 'flat' } : { lid: 0, brow: -0.9, browY: 1, look: [-0.5, 0.5], mouth: 'o', open: 0.6 }); } },
  // 5) 19 million kiri mochi
  { sc: 'st', say: ['kiri'], pre: 0.12, pal: ['#e4f5c8', '#f7fdec', '#4f9a2a'], show: [], hud: ['切り餅', '1900万個'],
    note: '切り餅50g・東京都 約1,400万人',
    cam: { p0: [0.2, 2.4, 7.0], p1: [0.2, 2.3, 6.5], l0: [0.2, 1.0, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_pico', -13], [1.4, 'comic_pico', -13], [3.4, 'comic_jajean', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[1900万個]', y: 450, size: 92, border: CY, sub: '切り餅1個50g（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.kiri + 3.4; return lt > t0 ? [{ t: t0, text: '東京の人 全員に配れる', x: 540, y: 620, h: 92, bg: YEL }] : []; },
    act(lt, s) { const g = s.P.kiri; g.visible = true; g.position.set(0.7, 0.8, -0.9); const n = Math.floor(36 * k(lt, 0.8, 2.6));
      g.children.forEach((b, i) => { if (i > 0) b.visible = i - 1 < n; });
      const u = heroAt(s, -0.6, 0, 0.9, 0.35); const p = facePt(s, 0.32, -0.55, 0.42); const m = s.P.k1; m.visible = true; m.position.copy(p).add(V(0, 0.05, 0)); m.rotation.set(0, 0.35, 0);
      u.reach('R', p); u.hand('R', 'pa'); u.arm('L', 2.6, 0.6, 0.2); u.hand('L', 'pa');
      u.face(lt > 3.4 ? { lid: 0.4, brow: 0.6, look: [0.3, 0.3], mouth: 'smile' } : { lid: 0, brow: -0.6, browY: 1, look: [0.5, -0.2], mouth: 'o', open: 0.5 }); } },
  // 6) mikan 100 t rolling 47 km/h
  { sc: 'st', say: ['mikan'], pre: 0.12, pal: ['#ffd6b0', '#fff2e4', '#e0701a'], show: [], hud: ['みかん', '100トン'], hero2: true,
    note: '高さ12mから転がる（試算）',
    cam: { p0: [0.0, 2.6, 10.0], p1: [0.0, 2.5, 9.4], l0: [0.0, 1.6, 0] },
    shake: [[2.9, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [2.4, 'whoosh_gust', -13], [2.9, 'impact_don', -12], [3.1, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '時速[47km]', y: 450, size: 88, border: CY, sub: 'みかん100トン（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.mikan + 3.1; return lt > t0 ? [{ t: t0, text: '車25台の衝突ぶんの勢い', x: 540, y: 620, h: 88, bg: YEL }] : []; },
    act(lt, s) { const m = s.P.mk; m.visible = true; m.scale.setScalar(0.9); const r = k(lt, 2.2, 4.2); m.position.set(-4.5 + 8 * r, 0.9, -1.2); m.rotation.z = -8 * r;
      const c = s.P.xcar; c.visible = true; const hit = lt > 2.9; const ct = lt - 2.9;
      if (hit) { c.position.set(0.8 + 2.5 * ct, 0.0 + 6 * ct - 6 * ct * ct, -0.7); c.rotation.set(0, 0.2, -5 * ct); } else c.position.set(0.8, 0, -0.7);
      const u = heroAt(s, -1.0, 0, 1.6, 0.4); const w = s.hero2; w.visible = true; w.position.set(1.0, 0, 1.6); w.rotation.set(0, -0.4, 0); const v = w.userData;
      u.reach('R', V(-1.6, 1.6, 0.8)); u.hand('R', 'choki'); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
      v.arm('L', 1.2, 0.8, 1.6); v.arm('R', 1.2, 0.8, 1.6); v.hand('L', 'pa'); v.hand('R', 'pa');
      u.face(hit ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.3], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.4, look: [-0.5, 0.3], mouth: 'smile' });
      v.face(hit ? { lid: 0, brow: -1, browY: 1, look: [-0.3, 0.4], mouth: 'o', open: 1 } : { lid: 0.2, brow: -0.6, browY: 1, look: [-0.6, 0.1], mouth: 'o', open: 0.4 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdMini(s, facePt(s, 0.3, -0.68, 0.42)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) floor 8 t/m2 = 46x house floor
  { sc: 'st', say: ['floor'], pre: 0.12, pal: ['#c9d4f0', '#e9eefa', '#4a5fb0'], show: [], hud: ['床', '46倍'], hudColor: RED, hero2: true,
    note: '住宅の床 1,800N/㎡（建築基準法施行令）',
    cam: { p0: [0.2, 3.0, 9.4], p1: [0.2, 2.9, 8.8], l0: [0.2, 1.6, 0] },
    shake: [[2.4, 0.04, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [2.3, 'crack_rock', -12], [3.0, 'collapse', -14], [3.9, 'text_pa', -11]],
    stamps: [{ t: 2.4, text: 'ミシミシ…', x: 300, y: 1180, rot: -6, color: '#ffffff', size: 62, dur: 1.2 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1㎡に[8トン]', y: 450, size: 88, border: RED, sub: '950トン÷113㎡（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.floor + 3.9; return lt > t0 ? [{ t: t0, text: '家の床の 46倍', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const sink = 0.5 * ease(k(lt, 2.3, 3.4)); const p = s.P.plank; p.visible = true; p.position.set(-0.9, -sink, -1.0); p.rotation.set(0, 0, 0.06 * sink);
      const g = kgAt(s, 3.2, -0.9, -1.0); g.position.y = -sink; const c = s.P.crack; c.visible = lt > 2.3; c.position.set(-0.9, 0.005 - sink, -1.0); c.scale.setScalar(1.5);
      const w = s.hero2; w.visible = true; w.position.set(1.6, 0, 0.6); w.rotation.set(0, -0.3, 0); const v = w.userData; const bad = lt > 2.3;
      v.arm('L', 1.2, 0.8, 1.6); v.arm('R', 1.2, 0.8, 1.6); v.hand('L', 'pa'); v.hand('R', 'pa'); w.position.x += bad ? 0.015 * Math.sin(lt * 50) : 0;
      v.face(bad ? { lid: 0, brow: -1, browY: 1, look: [-0.5, 0.2], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.3, look: [-0.5, 0.3], mouth: 'smile' });
      const u = heroAt(s, 0.5, 0, 1.6, 0.1); u.reach('R', V(-0.2, 1.4, 1.0)); u.hand('R', 'choki'); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
      u.face(bad ? { lid: 0, brow: -1, browY: 1, look: [-0.6, -0.2], mouth: 'o', open: 0.7 } : { lid: 0.2, brow: -0.6, browY: 1, look: [-0.5, 0.3], mouth: 'flat' }); } },
  // 9) heat to the core: 69 days
  { sc: 'st', say: ['bake'], pre: 0.12, pal: ['#ffd6e0', '#fff1f4', '#d0466e'], show: [], hud: ['温める', '69日'], hudColor: RED,
    note: 'ふつう10分（仮定）×大きさ²＝1万倍',
    cam: { p0: [0.4, 2.4, 7.6], p1: [0.4, 2.3, 7.0], l0: [0.2, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'countdown_tick', -14], [2.6, 'text_pa', -11], [3.5, 'comic_stupid', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '芯まで[69日]', y: 450, size: 88, border: RED, sub: '熱は大きさの2乗（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.bake + 3.4; return lt > t0 ? [{ t: t0, text: 'お正月が終わる', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const pl = s.P.plate; pl.visible = true; pl.position.set(-1.0, 0, -1.2); pl.scale.set(2.2, 1, 2.2); const g = kgAt(s, 2.6, -1.0, -1.2); g.position.y = 0.2;
      const c = s.P.xclock; c.visible = true; c.position.set(1.4, 2.3, -0.6); c.scale.setScalar(1.3); const [hA, hB] = c.userData.h; hB.rotation.z = -lt * 14; hA.rotation.z = -lt * 1.2;
      const u = heroAt(s, 0.6, 0, 1.4, -0.1); const sleepy = lt > 3.4;
      if (sleepy) { u.arm('L', 0.2, 0.3, 0.2); u.arm('R', 0.2, 0.3, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.z = 0.25; u.face({ lid: 0.9, brow: -1, browY: 1, look: [0, -0.2], mouth: 'flat' }); }
      else { u.reach('R', V(1.3, 2.0, -0.4)); u.hand('R', 'choki'); u.arm('L', 1.0, 0.6, 1.0); u.hand('L', 'gu'); u.face({ lid: 0.2, brow: -0.6, browY: 1, look: [0.6, 0.5], mouth: 'o', open: 0.4 }); } } },
  // 10) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0e4', '#effbf6', '#1aa37a'], show: [], hud: ['割れるまで', '380年'], hudColor: RED,
    note: 'もち223kcal/100g・乾燥2週間（仮定）×1万',
    cam: { p0: [0.0, 2.6, 9.0], p1: [0.0, 2.5, 8.4], l0: [0.0, 1.7, -0.6] },
    sfx: [[0.3, 'comic_pico', -12], [3.4, 'temple_bell', -14], [3.5, 'comic_shock2', -13], [5.3, 'comic_boyon', -12]],
    shake: [[3.4, 0.03, 0.3]],
    stamps: [{ t: 3.45, text: 'カーン!!', x: 560, y: 900, rot: -6, color: YEL, size: 80, dur: 0.9 }],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 3.4; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：106万人の1日ぶん', x: 540, y: 470, h: 78, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：割れるまで380年', x: 540, y: 600, h: 78, bg: RED, fg: '#ffffff' }); return r; },
    act(lt, s) { const late = lt > 3.2; kgAt(s, 3.4, -0.6, -1.6);
      const c = s.P.xcrowd; c.visible = !late; c.position.set(0.3, 0, 0.0); c.scale.setScalar(0.6);
      const u = heroAt(s, 0.9, 0, 1.2, -0.3);
      if (!late) { u.arm('L', 2.6, 0.6, 0.2); u.arm('R', 2.6, 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.4, brow: 0.6, look: [0.2, 0.4], mouth: 'smile' }); }
      else { const sw = k(lt, 3.2, 3.4); const bounce = lt > 3.4 ? Math.exp(-(lt - 3.4) * 4) * Math.sin((lt - 3.4) * 30) * 0.3 : 0;
        const p = V(0.4 - 0.25 * sw, 1.8 - 0.6 * sw + bounce, 0.9); const h = s.P.ham; h.visible = true; h.position.copy(p).add(V(0, -0.3, 0)); h.rotation.set(0, 0, 0.9 - 1.4 * sw + bounce);
        u.reach('R', p); u.hand('R', 'gu'); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
        u.face(lt > 3.5 ? { lid: 0, brow: -1, browY: 1, look: [-0.4, 0.3], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 1, look: [-0.5, 0.2], mouth: 'flat' }); } } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.35, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.1, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '飾りたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'ふつうでいい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1495, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.0, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdMini(s, facePt(s, 0.3, -0.64, 0.42)); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa');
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
  pop: true, title: ['もしも[鏡餅]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['鏡餅', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
