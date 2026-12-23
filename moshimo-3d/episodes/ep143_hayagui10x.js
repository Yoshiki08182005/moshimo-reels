// ep143_hayagui10x (pop / arm B 体の能力が一発で10倍): もしも食べる速さが一発で10倍になったら？
// 型は sp_geppu2x / ep138。台本・数字・小道具は自作。12/24 クリスマスイブの食卓を入り口に。
// 前提（試算）: ケーキ1切れ5分・チキン1本3分・ホール8切れ・昼食15分・1日3食45分（いずれも仮定）を÷10
//   30秒 / 18秒 / 8×5分÷10＝4分 / 1.5分（自由時間45→58.5分＝+13.5分） / 40.5分×365＝246時間≒10.3日
//   満腹中枢は食べ始めて15〜20分（神奈川県・前橋市の資料）→15分で10食分、1食700kcal×10÷2,200kcal/日≒3.2日分（仮定）
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep143_hayagui10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffc8d4', '#fff4f6', '#e2463c'];
const CREAM = M('#fffaf2', 0.5), SPONGE = M('#f4d28a', 0.6), BERRY = M('#e8303f', 0.35), PLT = M('#ffffff', 0.3), PINK = M('#ff9ab0', 0.5), LEAF = M('#3fae4a', 0.5);

// strawberry, origin at center
function berry(r = 0.05) { const g = G(); sph(r, BERRY, 0, 0, 0, g, 1, 1.15, 1); sph(r * 0.45, LEAF, 0, r * 1.0, 0, g, 1.4, 0.4, 1.4); return g; }
// slice of shortcake: centered at origin, ~0.26 wide, strawberry on top
function slice() { const g = G();
  rbox(0.26, 0.2, 0.2, 0.03, CREAM, 0, 0, 0, g); rbox(0.262, 0.035, 0.202, 0.01, SPONGE, 0, 0.035, 0, g); rbox(0.262, 0.03, 0.202, 0.01, BERRY, 0, -0.03, 0, g);
  const b = berry(0.045); b.position.set(0.02, 0.15, 0); g.add(b); sph(0.04, CREAM, -0.07, 0.11, 0.03, g, 1, 0.7, 1); return g; }
// big two-tier whole cake made of blocks (each block can be sucked away)
function pile() { const g = G(); g.userData.items = []; g.userData.ihome = [];
  cyl(0.66, 0.6, 0.05, PLT, 0, 0.025, 0, g);
  const add = (o, x, y, z) => { o.position.set(x, y, z); g.add(o); g.userData.items.push(o); g.userData.ihome.push(o.position.clone()); return o; };
  const tier = (R, n, y, w, h, d) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; const b = G();
      rbox(w, h, d, 0.03, CREAM, 0, 0, 0, b); rbox(w + 0.006, 0.06, d + 0.006, 0.01, BERRY, 0, -h * 0.1, 0, b); rbox(w + 0.004, 0.05, d + 0.004, 0.01, SPONGE, 0, h * 0.18, 0, b); rbox(w + 0.004, 0.05, d + 0.004, 0.01, SPONGE, 0, -h * 0.36, 0, b);
      b.rotation.y = -a + Math.PI / 2; add(b, Math.cos(a) * R, y, Math.sin(a) * R); }
    const c = G(); cyl(R * 0.75, R * 0.75, h * 0.98, CREAM, 0, 0, 0, c); add(c, 0, y, 0); };
  tier(0.4, 12, 0.22, 0.26, 0.34, 0.24); tier(0.22, 8, 0.56, 0.2, 0.3, 0.2);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(berry(0.055), Math.cos(a) * 0.22, 0.77, Math.sin(a) * 0.22); add((() => { const q = G(); sph(0.05, CREAM, 0, 0, 0, q, 1, 0.8, 1); return q; })(), Math.cos(a + 0.4) * 0.46, 0.41, Math.sin(a + 0.4) * 0.46); }
  add(berry(0.07), 0, 0.78, 0);
  return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('sl1', slice()); reg('sl2', slice()); reg('ber', berry(0.06)); reg('pile', pile());
  reg('chunk', (() => { const g = G(); rbox(0.36, 0.34, 0.34, 0.06, CREAM, 0, 0, 0, g); rbox(0.364, 0.05, 0.344, 0.01, BERRY, 0, -0.05, 0, g); rbox(0.364, 0.05, 0.344, 0.01, SPONGE, 0, 0.06, 0, g); const b = berry(0.06); b.position.set(0, 0.22, 0); g.add(b); return g; })());
  reg('dab', sph(0.045, CREAM, 0, 0, 0, null, 1.2, 0.7, 0.5));
  reg('stomach', (() => { const g = G(); sph(0.3, PINK, 0, 0, 0, g, 1.3, 0.9, 0.8); caps(0.05, 0.3, PINK, -0.32, 0.25, 0, g).rotation.z = -0.5; caps(0.05, 0.15, PINK, 0.42, -0.12, 0, g).rotation.z = 1.2; return g; })());
  reg('desk2', (() => { const d = G(); rbox(1.2, 0.06, 0.7, 0.02, '#e3b877', 0, 0.74, 0, d); for (const [x, z] of [[-0.54, -0.28], [0.54, -0.28], [-0.54, 0.28], [0.54, 0.28]]) cyl(0.025, 0.025, 0.72, '#9aa3ad', x, 0.36, z, d); return d; })());
  reg('leg', (() => { const g = G(); caps(0.075, 0.12, M('#c8752e', 0.5), 0, 0.06, 0, g); cyl(0.022, 0.022, 0.16, '#fff6e6', 0, -0.1, 0, g); sph(0.03, '#fff6e6', 0, -0.19, 0, g); return g; })());
  reg('bone', (() => { const g = G(); cyl(0.022, 0.022, 0.3, '#fff6e6', 0, 0, 0, g); sph(0.034, '#fff6e6', 0.015, 0.15, 0, g); sph(0.034, '#fff6e6', -0.015, 0.15, 0, g); sph(0.034, '#fff6e6', 0.015, -0.15, 0, g); sph(0.034, '#fff6e6', -0.015, -0.15, 0, g); return g; })());
  reg('plate', (() => { const g = G(); cyl(0.17, 0.13, 0.025, PLT, 0, 0, 0, g); return g; })());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) g.userData.items.push(sph(0.05, i % 3 ? CREAM : BERRY, 0, 0, 0, g)); reg('crumbs', g); }
}
const PROPS = ['leg', 'bone', 'plate', 'clock', 'dab', 'sl1', 'sl2', 'ber', 'pile', 'chunk', 'stomach', 'desk2', 'crumbs'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const mouth = (s, w) => facePt(s, 0, -0.2, 0.42, w);
const chew = (u, lt) => { u.head.scale.set(1.16 + 0.04 * Math.sin(lt * 14), 0.97, 1.1); };
const bigMouth = (u) => u.face({ lid: 0, brow: 0.4, look: [0.3, 0], mouth: 'o', open: 1 });
// hold cake slice `name` on the palm (hand `side`) of character w at world point p
function holdDr(s, w, side, p, name = 'sl1', sc = 0.7) { const u = w.userData; u.reach(side, p); u.hand(side, 'pa');
  const d = s.P[name]; d.visible = true; d.scale.setScalar(sc); d.position.copy(p).add(V(0, 0.1 * sc, 0)); d.rotation.set(0, w.rotation.y, 0); return d; }
// cake (pile) at (x,y,z) scale sc; from t0 every block is sucked into the hero's mouth
function pileAt(s, lt, x, z, sc = 1, t0 = 1e9, y = 0) { const g = s.P.pile; g.visible = true; g.position.set(x, y, z); g.scale.setScalar(sc); g.rotation.set(0, 0, 0);
  const m = mouth(s).sub(g.position).multiplyScalar(1 / sc); const n = g.userData.items.length;
  g.userData.items.forEach((d, i) => { const h = g.userData.ihome[i]; const d0 = t0 + (n - 1 - i) * 0.012; const e = ease(k(lt, d0, d0 + 0.32));
    d.visible = e < 0.98; d.position.lerpVectors(h, m, e); d.scale.setScalar(1 - 0.85 * e); });
  g.children[0].visible = lt < t0 + 0.6; return g; }

// cold-open event (replayed in "whole"): friend puts the last strawberry on a huge cake -> one bite, whole cake + strawberry vanish
function gobble(lt, s, t0) {
  const u = heroAt(s, -0.48, 0, 0.5, 0.55); const on = lt >= t0;
  pileAt(s, lt, 0.6, 0.15, 1.2, t0);
  const w = s.hero2; w.visible = true; w.position.set(1.55, 0, -0.15); w.rotation.set(0, -0.55, 0); const v = w.userData;
  const fe = ease(k(lt, t0 + 0.5, t0 + 0.85));
  if (fe < 0.98) { const p = facePt(s, -0.3, -0.45, 0.45, w); const q = p.clone().lerp(mouth(s), fe); v.reach('R', p); v.hand('R', 'gu');
    const b = s.P.ber; b.visible = true; b.position.copy(q).add(V(0, 0.06, 0)); b.scale.setScalar(1 - 0.8 * fe); }
  else { v.arm('R', 1.3, 0.6, 0.3); v.hand('R', 'pa'); }
  v.arm('L', on ? 2.6 : 0.4, 0.5, 0.3); v.hand('L', 'pa');
  v.face(on ? { lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.5, look: [-0.6, -0.2], mouth: 'smile' });
  u.hand('L', 'pa'); u.hand('R', 'pa');
  if (!on) { u.arm('L', 0.6, 0.6, 0.4); u.arm('R', 0.6, 0.6, 0.4); u.face({ lid: 0.1, brow: 0.5, look: [0.6, -0.4], mouth: 'smile' }); }
  else if (lt < t0 + 1.0) { u.body.rotation.x = 0.1; u.arm('L', 1.0, 1.1, 0.2); u.arm('R', 1.0, 1.1, 0.2); bigMouth(u); u.head.scale.setScalar(1 + 0.08 * Math.sin(lt * 30)); }
  else { u.arm('L', 0.5, 0.4, 0.6); u.arm('R', 0.5, 0.4, 0.6); chew(u, lt); u.face({ lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'flat' }); }
  return u;
}
// wall clock whose hands spin `sp` times faster than normal-ish
function clockAt(s, lt, x, y, z, sc = 1, sp = 1) { const c = s.P.clock; c.visible = true; c.position.set(x, y, z); c.scale.setScalar(sc); c.rotation.set(0, 0, 0);
  if (c.userData.hh) { c.userData.hh.rotation.z = -lt * 0.5 * sp; c.userData.mh.rotation.z = -lt * 6 * sp; } return c; }
// fast eating of a held slice: bites every 0.25 s from t0 for dur seconds, slice shrinks
function fastEat(s, lt, t0, dur, name = 'sl1') { const u = s.hero.userData; const e = k(lt, t0, t0 + dur);
  const bob = lt > t0 && lt < t0 + dur ? Math.abs(Math.sin(lt * 26)) : 0;
  if (e < 0.98) { const d = holdDr(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45).lerp(mouth(s).add(V(0.06, -0.12, 0.12)), lt > t0 ? 0.6 + 0.4 * bob : 0), name); d.scale.setScalar(0.7 * (1 - 0.85 * e)); }
  else { u.arm('R', 1.4, 0.6, 0.6); u.hand('R', 'pa'); }
  if (lt > t0 && lt < t0 + dur) { bigMouth(u); u.head.scale.setScalar(1 + 0.05 * bob); } return e; }
const plan = [
  // 0) cold open: friend tops a huge cake -> hero eats the whole cake at 10x speed in a blink -> push in "…ごちそうさま♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.35, 2.0, 7.8], p1: [-0.3, 1.45, 3.8], l0: [0.35, 1.2, 0], l1: [-0.48, 1.4, 0.5], hold: 1.5, dur: 2.2 },
    shake: [[0.25, 0.07, 0.6]], lines: [[0.25, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -13], [0.22, 'comic_eat', -9], [0.3, 'whoosh_gust', -11], [0.75, 'comic_eat', -11], [1.0, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: 'シュババッ!!', x: 560, y: 1300, rot: -6, color: YEL, size: 90, dur: 0.8 },
      { t: 0.85, text: 'えっ!?', x: 790, y: 560, rot: 8, color: '#ffffff', size: 74, dur: 0.8 },
      { t: 2.2, text: '…ごちそうさま♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 60, dur: 0.8 }],
    act(lt, s) { const u = gobble(lt, s, 0.25);
      if (lt > 1.6) { s.hero.rotation.y = 0.25; u.arm('R', 2.3, 0.3, 0.9); u.hand('R', 'gu'); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4));
        const d = s.P.dab; d.visible = true; d.position.copy(facePt(s, 0.2, -0.14, 0.4)); d.rotation.set(0, s.hero.rotation.y, 0); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffc8d4', '#fff4f6', '#e2463c'], show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.9, 'comic_boyon', -12]],
    stamps: [{ t: 2.9, text: '10倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdDr(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45));
      u.arm('L', lt > 2.9 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.9 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 2) one slice: 5 min -> 30 s
  { sc: 'st', say: ['cake'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: ['clock'], hud: ['食べる速さ', '×10'],
    cam: { p0: [0.1, 1.65, 5.0], p1: [0.1, 1.6, 4.7], l0: [0.1, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'whoosh_swing', -13], [1.7, 'comic_eat', -11], [2.6, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1切れ[30秒]', y: 450, size: 88, border: CY, sub: 'ふつう5分（仮定）÷10（試算）' }] : []; },
    tags(lt) { const a = this.lt.cake + 0.4, b = this.lt.cake + 1.8; const r = [];
      if (lt > a) r.push({ t: a, text: 'ふつう 5分', x: 300, y: 1450, h: 90, bg: '#ffffff' });
      if (lt > b) r.push({ t: b, text: 'あなた 30秒', x: 780, y: 1450, h: 96, bg: YEL }); return r; },
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.3, 0.3); clockAt(s, lt, 1.05, 2.15, -0.8, 1.0, lt > 1.6 ? 10 : 1);
      const e = fastEat(s, lt, 1.6, 1.0); u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa');
      if (lt <= 1.6) u.face({ lid: 0.2, brow: 0.4, look: [0.4, -0.3], mouth: 'smile' });
      else if (e >= 0.98) { chew(u, lt); u.face({ lid: 0.6, brow: 0.7, look: [0.2, 0.1], mouth: 'flat' }); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); } } },
  // 3) chicken leg: 18 s -> just the bone
  { sc: 'st', say: ['chicken'], pre: 0.12, pal: ['#ffd6a0', '#fff6ea', '#ff7a2f'], show: [], hud: ['チキン', '18秒'],
    cam: { p0: [0.1, 1.65, 4.8], p1: [0.1, 1.6, 4.5], l0: [0.1, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_eat', -11], [1.2, 'comic_eat', -12], [1.6, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'チキン1本[18秒]', y: 450, size: 84, border: CY, sub: 'ふつう3分（仮定）÷10（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.chicken + 1.6; return lt > t0 ? [{ t: t0, text: 'あっという間に骨だけ', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.0, text: 'ガツガツッ!', x: 800, y: 1050, rot: 8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.3, 0.3); const bob = lt > 0.8 && lt < 1.5 ? Math.abs(Math.sin(lt * 26)) : 0;
      const p = facePt(s, 0.3, -0.38, 0.5).lerp(mouth(s).add(V(0.06, -0.1, 0.12)), lt > 0.8 && lt < 1.5 ? 0.6 + 0.4 * bob : 0);
      u.reach('R', p); u.hand('R', 'gu'); const o = s.P[lt < 1.5 ? 'leg' : 'bone']; o.visible = true; o.position.copy(p).add(V(0, 0.1, 0.02)); o.rotation.set(0, 0, lt < 1.5 ? 0.3 : 0.2); o.scale.setScalar(1.4);
      u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa');
      if (bob) bigMouth(u); else if (lt >= 1.5) { chew(u, lt); u.face({ lid: 0.5, brow: 0.6, look: [0.4, 0.2], mouth: 'smile' }); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); }
      else u.face({ lid: 0.1, brow: 0.5, look: [0.5, -0.3], mouth: 'smile' }); } },
  // 4) whole cake in 4 min (replay of the cold open)
  { sc: 'st', say: ['whole'], pre: 0.12, pal: HOOK, show: [], hud: ['ホール', '4分'], hudColor: YEL, hero2: true,
    cam: { p0: [0.35, 2.0, 7.8], p1: [0.35, 1.95, 7.4], l0: [0.35, 1.2, 0] },
    shake: [[1.1, 0.06, 0.5]], lines: [[1.1, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.1, 'comic_eat', -10], [1.15, 'whoosh_gust', -12], [2.2, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ホール[4分]', y: 450, size: 88, border: RED, sub: '8切れ×5分÷10（仮定・試算）' }] : []; },
    stamps: [{ t: 1.1, text: 'シュババッ!', x: 300, y: 1050, rot: -8, color: RED, size: 64, dur: 0.8 }],
    act(lt, s) { gobble(lt, s, 1.1); } },
  // 5) lunch break: 15 min -> 1.5 min, +13 min free
  { sc: 'st', say: ['lunch'], pre: 0.12, pal: ['#c8f0e0', '#f0fff8', '#2cb5a0'], show: ['clock'], hud: ['食事', '1分半'],
    cam: { p0: [0.2, 1.7, 5.4], p1: [0.2, 1.65, 5.0], l0: [0.2, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_eat', -12], [2.2, 'end_kira', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '食事[1分半]', y: 450, size: 88, border: CY, sub: '昼食15分（仮定）÷10（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.lunch + 2.0; return lt > t0 ? [{ t: t0, text: '自由時間 ＋13分', x: 540, y: 1460, h: 104, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.45, 0.0, 0.45, 0.45); const d = s.P.desk2; d.visible = true; d.position.set(0.55, 0, 0.1);
      clockAt(s, lt, 1.0, 2.2, -0.8, 1.0, 10); const pl = s.P.plate; pl.visible = true; pl.position.set(0.4, 0.8, 0.2);
      const e = fastEat(s, lt, 0.6, 1.2);
      if (e >= 0.98) { s.hero.position.y = 0.06 * Math.abs(Math.sin(lt * 7)); u.arm('L', 2.6, 0.5, 0.2); u.arm('R', 2.6, 0.5, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.2, brow: 0.6, look: [0, 0.3], mouth: 'o', open: 0.5 }); }
      else { u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa'); if (lt <= 0.6) u.face({ lid: 0.2, brow: 0.4, look: [0.4, -0.3], mouth: 'smile' }); } } },
  // 6) a year: 40 min/day -> 10 days
  { sc: 'st', say: ['year'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#7a4cff'], show: ['clock'], hud: ['1年で', '10日分'], hudColor: YEL,
    cam: { p0: [0.1, 1.65, 5.2], p1: [0.1, 1.6, 4.8], l0: [0.1, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'text_tin', -13], [2.4, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1年で[10日分]', y: 450, size: 88, border: CY, sub: '1日40.5分×365日＝246時間（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.year + 0.6; return lt > t0 ? [{ t: t0, text: '1日3食で 40分うく', x: 540, y: 1460, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.3, 0, 0.3, 0.3); clockAt(s, lt, 0.75, 1.75, -0.2, 1.4, 40);
      u.reach('R', V(0.5, 1.6, 0.0)); u.hand('R', 'pa'); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki');
      u.face(lt > 1.6 ? { lid: 0.4, brow: 0.7, look: [0.3, 0.3], mouth: 'smile' } : { lid: 0, brow: -0.6, browY: 1, look: [0.6, 0.3], mouth: 'o', open: 0.6 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdDr(s, s.hero, 'R', facePt(s, 0.35, -0.8, 0.4)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) fullness signal only after 15 min
  { sc: 'st', say: ['full'], pre: 0.12, pal: ['#b8c8ff', '#eef1ff', '#7a4cff'], show: ['clock'], hud: ['満腹', '15分後'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_eat', -12], [2.2, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '満腹は[15分後]', y: 450, size: 84, border: RED, sub: '食べ始めて15〜20分（神奈川県）' }] : []; },
    act(lt, s) { const u = heroAt(s, -0.45, 0, 0.3, 0.35); clockAt(s, lt, 0.9, 2.15, -0.8, 1.0, 10);
      fastEat(s, lt, 0.9, 1.4); u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa');
      const g = s.P.stomach; g.visible = true; g.position.set(0.75, 1.15, 0.4); g.rotation.set(0, -0.2, 0); g.scale.setScalar(0.55 + 0.02 * Math.sin(lt * 6));
      if (lt > 2.4) { chew(u, lt); u.face({ lid: 0.3, brow: -0.6, browY: 1, look: [0.6, 0.6], mouth: 'flat' }); } else if (lt <= 0.9) u.face({ lid: 0.2, brow: 0.4, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 9) 10 meals = 3 days of calories
  { sc: 'st', say: ['ten'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#ff7a2f'], show: [], hud: ['15分で', '10食分'], hudColor: RED,
    cam: { p0: [0.1, 1.65, 5.4], p1: [0.1, 1.6, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_boyon', -12], [1.8, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[3日分]のカロリー', y: 450, size: 76, border: RED, sub: '1食700kcal×10÷2,200（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.ten + 0.6; return lt > t0 ? [{ t: t0, text: '満腹の前に 10食分', x: 540, y: 1460, h: 92, bg: YEL }] : []; },
    act(lt, s) { const e = ease(k(lt, 0.6, 1.4)); const u = heroAt(s, -0.1, 0, 0.3, 0.15);
      u.body.scale.set(1 + 0.45 * e, 1 - 0.05 * e, 1 + 0.45 * e); u.arm('L', 0.4, 1.0 + 0.4 * e, 0.3); u.arm('R', 0.4, 1.0 + 0.4 * e, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(e > 0.5 ? { lid: 0.7, brow: -1, browY: 1, look: [0, 0], mouth: 'flat' } : { lid: 0.3, brow: 0.3, look: [0.3, 0], mouth: 'smile' }); } },
  // 10) taste lasts only 30 s
  { sc: 'st', say: ['taste'], pre: 0.12, pal: ['#ffd0dc', '#fff0f4', '#ff5a4f'], show: [], hud: ['味わう', '30秒'], hudColor: RED,
    cam: { p0: [0.05, 1.65, 4.9], p1: [0.05, 1.6, 4.6], l0: [0.05, 1.42, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '味わう[30秒]', y: 450, size: 88, border: RED, sub: 'ふつう5分の1/10（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.taste + 1.4; return lt > t0 ? [{ t: t0, text: 'お皿が もうからっぽ', x: 540, y: 1460, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.4, text: 'あれ…?', x: 790, y: 1050, rot: 8, color: RED, size: 64, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.15, 0, 0.3, 0.2); const p = facePt(s, 0.3, -0.42, 0.5); u.reach('R', p); u.hand('R', 'pa');
      const pl = s.P.plate; pl.visible = true; pl.position.copy(p).add(V(0, 0.04, 0)); pl.rotation.set(0.7, 0, 0); pl.scale.setScalar(1.3);
      u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.head.rotation.x = 0.2;
      u.face(lt > 1.3 ? { lid: 0.4, brow: -1, browY: 1, look: [0.3, -0.6], mouth: 'flat' } : { lid: 0.2, brow: 0.3, look: [0.3, -0.6], mouth: 'o', open: 0.3 }); } },
  // 11) good news / bad news: done first, waits 13 min for family
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#3f8fd8'], show: ['clock'], hud: ['家族を', '13分待つ'], hudColor: RED, hero2: true,
    cam: { p0: [0.05, 1.7, 6.4], p1: [0.05, 1.65, 6.0], l0: [0.05, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.1, 'end_kira', -13], [2.0, 'text_pa', -11], [2.6, 'comic_stupid', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 1.6; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：昼休み＋13分', x: 540, y: 470, h: 84, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：食卓で13分ひま', x: 540, y: 600, h: 84, bg: RED, fg: '#ffffff' }); return r; },
    act(lt, s) { const u = heroAt(s, -0.68, 0, 0.35, 0.45); clockAt(s, lt, 1.75, 1.9, -1.2, 0.8, 3);
      const w = s.hero2; w.visible = true; w.position.set(0.7, 0, 0.1); w.rotation.set(0, -0.5, 0); const v = w.userData;
      const bite = Math.sin(Math.PI * ((lt * 0.6) % 1)); holdDr(s, w, 'R', facePt(s, -0.3, -0.6, 0.45, w).lerp(mouth(s, w), 0.5 * bite), 'sl2', 0.7);
      v.arm('L', 0.4, 0.3, 0.2); v.hand('L', 'pa'); v.face({ lid: 0.4, brow: 0.6, look: [0, -0.2], mouth: bite > 0.7 ? 'o' : 'smile', open: 0.5 });
      const pl = s.P.plate; pl.visible = true; const p = facePt(s, 0.25, -0.65, 0.45); u.reach('R', p); u.hand('R', 'pa'); pl.position.copy(p).add(V(0, 0.04, 0));
      u.arm('L', 1.3, 0.9, 1.5); u.hand('L', 'gu'); u.head.rotation.z = 0.12 * Math.sin(lt * 1.5);
      u.face(lt > 1.6 ? { lid: 0.7, brow: -0.5, look: [0.6, 0], mouth: 'flat' } : { lid: 0.2, brow: 0.6, look: [0.3, 0.2], mouth: 'smile' }); } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '食べたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdDr(s, s.hero, 'R', facePt(s, 0.32, -0.65, 0.45));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.P.clock.rotation.set(0, 0, 0); s.P.pile.userData.items.forEach(d => { d.visible = true; }); s.P.crumbs.userData.items.forEach(it => { it.visible = true; });
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[食べる速さ]が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['食べる速さ', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
