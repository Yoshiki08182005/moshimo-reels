// ep138_cake2x (pop / arm A2 食べる量が倍々): もしもクリスマスケーキを ひと口ごとに2倍食べられたら？
// 型は sp_geppu2x / ep127。台本・数字・小道具は自作。12/24〜25のクリスマスケーキを入り口に。
// 前提（試算）: 1口目10g（仮定）、n口目 = 10g×2^(n-1) → 5口目160g・7口目640g・8口目1.28kg・14口目81.9kg・20口目5,243kg
//   ケーキ1個100g（仮定）・ショートケーキ1個378kcal（農林水産省）→3.78kcal/g / 5号ホール800g（仮定）/ 体重60kg（仮定）/ ゾウ1頭5t（仮定）
//   ケーキの密度0.5g/cm³（仮定）：640g＝一辺10.9cm＞口6cm（仮定） / 胃1.5L（仮定）：8口の合計2.55kg
//   10口の合計10.23kg×3.78kcal/g＝3.87万kcal÷2,000kcal/日＝19日分 / 4口の合計150g＞100g＝4口で1個完食
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep138_cake2x.voice.json', import.meta.url))).json();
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
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) g.userData.items.push(sph(0.05, i % 3 ? CREAM : BERRY, 0, 0, 0, g)); reg('crumbs', g); }
}
const PROPS = ['dab', 'sl1', 'sl2', 'ber', 'pile', 'chunk', 'stomach', 'desk2', 'crumbs'];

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

// cold-open event (replayed in "b14"): friend puts the last strawberry on a huge cake -> one bite, whole cake + strawberry vanish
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
const plan = [
  // 0) cold open: friend tops a huge cake with a strawberry -> one bite, the whole cake + strawberry vanish -> push in "…あまっ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.35, 2.0, 7.8], p1: [-0.3, 1.45, 3.8], l0: [0.35, 1.2, 0], l1: [-0.48, 1.4, 0.5], hold: 1.5, dur: 2.2 },
    shake: [[0.25, 0.07, 0.6]], lines: [[0.25, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -13], [0.22, 'comic_eat', -9], [0.3, 'whoosh_gust', -11], [0.75, 'comic_eat', -11], [1.0, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: 'パクーッ!!', x: 560, y: 1300, rot: -6, color: YEL, size: 90, dur: 0.8 },
      { t: 0.85, text: 'ズゾゾッ!', x: 790, y: 560, rot: 8, color: '#ffffff', size: 70, dur: 0.8 },
      { t: 2.2, text: '…あまっ♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const u = gobble(lt, s, 0.25);
      if (lt > 1.6) { s.hero.rotation.y = 0.25; u.arm('R', 2.3, 0.3, 0.9); u.hand('R', 'gu'); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4));
        const d = s.P.dab; d.visible = true; d.position.copy(facePt(s, 0.2, -0.14, 0.4)); d.rotation.set(0, s.hero.rotation.y, 0); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffc8d4', '#fff4f6', '#e2463c'], show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.9, 'comic_boyon', -12]],
    stamps: [{ t: 2.9, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdDr(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45));
      u.arm('L', lt > 2.9 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.9 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 2) 1st bite: 10 g
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['ひと口', '10g'],
    cam: { p0: [0.1, 1.65, 5.0], p1: [0.1, 1.6, 4.7], l0: [0.1, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.1, 'comic_eat', -12], [2.0, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと口[10g]', y: 450, size: 88, border: CY, sub: '1口目の量（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.9; return lt > t0 ? [{ t: t0, text: 'ふつうのひと口', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.3, 0.3); const e = Math.sin(Math.PI * k(lt, 0.9, 1.4));
      holdDr(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45).lerp(mouth(s).add(V(0.08, -0.12, 0.12)), e));
      u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa');
      if (e > 0.3) bigMouth(u); else if (lt > 1.4) { chew(u, lt); u.face({ lid: 0.5, brow: 0.6, look: [0.4, 0], mouth: 'flat' }); }
      else u.face({ lid: 0.2, brow: 0.4, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 3) 5th bite: 160 g = a whole piece in one bite
  { sc: 'st', say: ['b5'], pre: 0.12, pal: ['#c8f0e0', '#f0fff8', '#2cb5a0'], show: [], hud: ['ひと口', '160g'],
    cam: { p0: [0.1, 1.65, 5.0], p1: [0.1, 1.6, 4.7], l0: [0.1, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.2, 'comic_eat', -10], [2.6, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと口[160g]', y: 450, size: 88, border: CY, sub: '10g×2⁴（試算）・1個100g（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.b5 + 2.4; return lt > t0 ? [{ t: t0, text: 'ケーキ1個をパクッ', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 2.3, text: 'パクッ!', x: 800, y: 1050, rot: 8, color: RED, size: 70, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.3, 0.3); const e = ease(k(lt, 2.0, 2.3));
      if (e < 0.98) { const d = holdDr(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45).lerp(mouth(s).add(V(0, -0.1, 0)), e)); d.scale.setScalar(0.7 * (1 - 0.8 * e)); }
      else { u.arm('R', 1.4, 0.6, 0.6); u.hand('R', 'pa'); }
      u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa');
      if (lt > 1.6 && lt < 2.3) bigMouth(u);
      else if (lt >= 2.3) { chew(u, lt); u.face({ lid: 0.6, brow: 0.7, look: [0.2, 0.1], mouth: 'flat' }); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); }
      else u.face({ lid: 0.2, brow: 0.5, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 4) 8th bite: 1.3 kg = the family's whole cake on the table
  { sc: 'st', say: ['b8'], pre: 0.12, pal: ['#ffd6a0', '#fff6ea', '#ff7a2f'], show: [], hud: ['ひと口', '1.3kg'],
    cam: { p0: [0.3, 1.75, 5.4], p1: [0.3, 1.7, 5.0], l0: [0.3, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_eat', -10], [1.65, 'whoosh_gust', -13], [2.6, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと口[1.3kg]', y: 450, size: 88, border: CY, sub: '10g×2⁷（試算）・ホール800g（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.b8 + 2.3; return lt > t0 ? [{ t: t0, text: 'ホールケーキまるごと', x: 540, y: 1460, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.6, text: 'ズボッ!', x: 820, y: 1050, rot: 8, color: RED, size: 70, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.45, 0, 0.45, 0.5); const d = s.P.desk2; d.visible = true; d.position.set(0.55, 0, 0.1);
      pileAt(s, lt, 0.55, 0.1, 0.42, 1.6, 0.77);
      u.hand('L', 'pa'); u.hand('R', 'pa');
      if (lt < 1.6) { u.reach('R', V(0.3, 0.95, 0.3)); u.arm('L', 0.4, 0.3, 0.2); u.face({ lid: 0.1, brow: 0.5, look: [0.6, -0.6], mouth: 'smile' }); }
      else if (lt < 2.4) { u.arm('L', 1.0, 1.1, 0.2); u.arm('R', 1.0, 1.1, 0.2); bigMouth(u); }
      else { u.arm('L', 0.5, 0.4, 0.6); u.arm('R', 1.5, 0.6, 0.8); u.hand('R', 'choki'); chew(u, lt); u.face({ lid: 0.55, brow: 0.6, look: [0.3, 0], mouth: 'flat' }); } } },
  // 5) 14th bite: 82 kg (replay of the cold open)
  { sc: 'st', say: ['b14'], pre: 0.12, pal: HOOK, show: [], hud: ['ひと口', '82kg'], hudColor: YEL, hero2: true,
    cam: { p0: [0.35, 2.0, 7.8], p1: [0.35, 1.95, 7.4], l0: [0.35, 1.2, 0] },
    shake: [[1.3, 0.06, 0.5]], lines: [[1.3, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.3, 'comic_eat', -10], [1.35, 'whoosh_gust', -12], [2.8, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと口[82kg]', y: 450, size: 88, border: RED, sub: '10g×2¹³（試算）・体重60kg（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.b14 + 2.6; return lt > t0 ? [{ t: t0, text: '自分の体重より重い', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.3, text: 'パクーッ!', x: 300, y: 1050, rot: -8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { gobble(lt, s, 1.3); } },
  // 6) 20th bite: 5 t = one elephant of cake
  { sc: 'st', say: ['b20'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#2cb5a0'], show: [], hud: ['ひと口', '5トン'], hudColor: YEL,
    cam: { p0: [-0.1, 2.4, 9.4], p1: [-0.1, 2.3, 8.8], l0: [-0.1, 1.7, -0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'comic_surprise', -12], [3.0, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと口[5トン]', y: 450, size: 88, border: RED, sub: '10g×2¹⁹（試算）・ゾウ約5t（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.b20 + 2.0; return lt > t0 ? [{ t: t0, text: 'ゾウ1頭分のケーキ', x: 540, y: 1470, h: 100, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -1.15, 0, 1.2, 0.5); pileAt(s, lt, 0.9, -1.6, 3.6);
      const up = lt > 1.4; u.arm('L', up ? 2.6 : 0.5, 0.5, 0.2); u.arm('R', up ? 2.6 : 0.5, 0.5, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.head.rotation.x = -0.25; u.face(up ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0.7], mouth: 'o', open: 1 } : { lid: 0.2, brow: 0.3, look: [0.5, 0.6], mouth: 'o', open: 0.3 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdDr(s, s.hero, 'R', facePt(s, 0.35, -0.8, 0.4)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) 7th bite: 640 g won't fit in the mouth
  { sc: 'st', say: ['kuchi'], pre: 0.12, pal: ['#ffd0dc', '#fff0f4', '#ff5a4f'], show: [], hud: ['ひと口', '640g'], hudColor: RED,
    cam: { p0: [0.05, 1.65, 5.0], p1: [0.05, 1.6, 4.7], l0: [0.05, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'comic_tsukkomi', -12], [2.4, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと口[640g]', y: 450, size: 84, border: RED, sub: '一辺11cm＞口6cm（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.kuchi + 2.3; return lt > t0 ? [{ t: t0, text: '口に入らない', x: 540, y: 1460, h: 104, bg: YEL }] : []; },
    stamps: [{ t: 1.4, text: 'むぐぐ…!', x: 790, y: 1050, rot: 8, color: RED, size: 64, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.15, 0, 0.3, 0.2); const push = 0.03 * Math.sin(lt * 12) * (lt > 1.3 ? 1 : 0);
      const p = mouth(s).add(V(0.02, -0.02, 0.2 + push)); const c = s.P.chunk; c.visible = true; c.position.copy(p); c.rotation.set(0.1, 0.2, 0.1);
      u.reach('L', p.clone().add(V(-0.19, -0.05, 0.02))); u.reach('R', p.clone().add(V(0.19, -0.05, 0.02))); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.3, brow: -1, browY: 1, look: [0, 0.2], mouth: 'o', open: 1 }); u.head.rotation.z = 0.06 * Math.sin(lt * 9); } },
  // 9) 8th bite: stomach full
  { sc: 'st', say: ['i'], pre: 0.12, pal: ['#b8c8ff', '#eef1ff', '#7a4cff'], show: [], hud: ['胃袋', '満杯'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_boyon', -12], [1.4, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '胃袋[パンパン]', y: 450, size: 84, border: RED, sub: '合計2.55kg＞胃1.5L（仮定・試算）' }] : []; },
    act(lt, s) { const e = ease(k(lt, 0.5, 1.4)); const u = heroAt(s, -0.35, 0, 0.3, 0.3);
      u.body.scale.set(1 + 0.25 * e, 1, 1 + 0.3 * e); u.arm('L', 0.5, 0.9, 0.9); u.arm('R', 0.5, 0.9, 0.9); u.hand('L', 'pa'); u.hand('R', 'pa');
      const g = s.P.stomach; g.visible = true; g.position.set(0.7, 1.2, 0.4); g.rotation.set(0, -0.2, 0); g.scale.setScalar(0.7 + 0.55 * e + 0.03 * Math.sin(lt * 10) * e);
      u.face(e > 0.6 ? { lid: 0.5, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.25 } : { lid: 0.2, brow: 0.2, look: [0.5, 0], mouth: 'smile' }); } },
  // 10) 10 bites: 19 days of calories
  { sc: 'st', say: ['kcal'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#ff7a2f'], show: [], hud: ['10口', '19日分'], hudColor: RED,
    cam: { p0: [0.1, 1.65, 5.4], p1: [0.1, 1.6, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_boyon', -12], [1.8, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[19日分]のカロリー', y: 450, size: 76, border: RED, sub: '1個378kcal（農水省）から試算' }] : []; },
    tags(lt) { const t0 = this.lt.kcal + 0.9; return lt > t0 ? [{ t: t0, text: '10口で 合計10.2kg', x: 540, y: 1460, h: 90, bg: YEL }] : []; },
    act(lt, s) { const e = ease(k(lt, 0.6, 1.2)); const u = heroAt(s, -0.1, 0, 0.3, 0.15);
      u.body.scale.set(1 + 0.45 * e, 1 - 0.05 * e, 1 + 0.45 * e); u.arm('L', 0.4, 1.0 + 0.4 * e, 0.3); u.arm('R', 0.4, 1.0 + 0.4 * e, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(e > 0.5 ? { lid: 0.7, brow: -1, browY: 1, look: [0, 0], mouth: 'flat' } : { lid: 0.3, brow: 0.3, look: [0.3, 0], mouth: 'smile' }); } },
  // 11) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#3f8fd8'], show: [], hud: ['家族の', 'ケーキも'], hudColor: RED, hero2: true,
    cam: { p0: [0.05, 1.7, 6.4], p1: [0.05, 1.65, 6.0], l0: [0.05, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_eat', -12], [1.1, 'end_kira', -13], [2.5, 'comic_eat', -10], [2.9, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.0; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：4口で1個完食', x: 540, y: 470, h: 84, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：家族のぶんも消える', x: 540, y: 600, h: 84, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 2.6, text: 'あぁ〜っ!!', x: 800, y: 1150, rot: 8, color: RED, size: 70, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.68, 0, 0.35, 0.45);
      const w = s.hero2; w.visible = true; w.position.set(0.7, 0, 0.1); w.rotation.set(0, -0.5, 0); const v = w.userData;
      const fe = ease(k(lt, 2.4, 2.7));
      if (fe < 0.98) { const d = holdDr(s, w, 'R', facePt(s, -0.3, -0.6, 0.45, w).lerp(mouth(s), fe), 'sl2', 0.7 * (1 - 0.8 * fe)); } else { v.arm('R', 1.3, 0.6, 0.3); v.hand('R', 'pa'); }
      v.arm('L', lt > 2.6 ? 2.6 : 0.4, 0.5, 0.3); v.hand('L', 'pa');
      v.face(lt > 2.6 ? { lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.5, look: [-0.5, -0.2], mouth: 'smile' });
      if (lt < 0.8) { holdDr(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45)); u.face({ lid: 0.2, brow: 0.5, look: [0.4, -0.2], mouth: 'smile' }); }
      else if (lt < 2.3) { u.arm('R', 2.3, 0.3, 0.9); u.hand('R', 'gu'); chew(u, lt); u.face({ lid: 0.6, brow: 0.7, look: [0.2, 0], mouth: 'flat' }); }
      else { u.arm('R', 0.5, 0.5, 0.3); u.hand('R', 'pa'); if (lt < 2.75) bigMouth(u); else { chew(u, lt); u.face({ lid: 0.2, brow: -1, browY: 1, look: [0.6, 0], mouth: 'flat' }); } }
      u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa'); } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdDr(s, s.hero, 'R', facePt(s, 0.32, -0.65, 0.45));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.P.pile.userData.items.forEach(d => { d.visible = true; }); s.P.crumbs.userData.items.forEach(it => { it.visible = true; });
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[クリスマスケーキ]を', 'ひと口ごとに[2倍]食べられたら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['ケーキ', '×2ずつ'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
