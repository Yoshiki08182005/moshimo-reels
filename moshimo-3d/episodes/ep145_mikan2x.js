// ep145_mikan2x (pop / arm A2 食べる量が倍々): もしもみかんを1回ごとに2倍食べられたら？
// 型は sp_geppu2x / ep138。台本・数字・小道具は自作。冬のこたつのみかんを入り口に。
// 前提（試算）: みかん1個100g・可食部80g（仮定）、n回目 = 2^(n-1)個 → 4回目8個・6回目32個（累計63個）・11回目1024個（102kg）・17回目65,536個（6.55t）
//   1人あたり年4.4kg＝約44個（農林水産省 食料需給表・平成25年、愛媛県資料）＜累計63個 / 段ボール1箱10kg（仮定）
//   5回の累計31個×80g＝2.5kg＞胃1.5L（仮定） / β-カロテン30mg/日で柑皮症（医療情報サイト）・みかん100gに約1mg（仮定）→約38個＜累計63個
//   1個むくのに30秒（仮定）×512個＝4.3時間 / ゾウ1頭6t前後（仮定）
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep145_mikan2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffd08a', '#fff4e2', '#ff7a1a'];
const ORG = M('#ff8a1c', 0.45), LEAF = M('#3fae4a', 0.5), STEM = M('#5a7a2a', 0.6), PEEL = M('#ffa33a', 0.6), PINK = M('#ff9ab0', 0.5),
  BOX = M('#c8935a', 0.8), FUTON = M('#d8443c', 0.7), TOP = M('#b07a45', 0.5), PALM = M('#ffd000', 0.35);

// mikan, origin at center
function mk(r = 0.07, leaf = true) { const g = G(); sph(r, ORG, 0, 0, 0, g, 1, 0.82, 1); sph(r * 0.18, STEM, 0, r * 0.8, 0, g, 1, 0.5, 1);
  if (leaf) { const l = sph(r * 0.4, LEAF, r * 0.28, r * 0.9, 0, g, 1.3, 0.25, 0.6); l.rotation.z = -0.4; } return g; }
// pyramid of mikans; every one can be sucked away
function pile() { const g = G(); g.userData.items = []; g.userData.ihome = []; const r = 0.07, d = 0.135;
  for (let L = 0, n = 6; n > 0; L++, n--) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const o = mk(r, (i + j + L) % 3 === 0); o.position.set((i - (n - 1) / 2) * d, r * 0.85 + L * 0.1, (j - (n - 1) / 2) * d); o.rotation.y = (i * 7 + j * 3) * 0.7;
    g.add(o); g.userData.items.push(o); g.userData.ihome.push(o.position.clone()); }
  return g; }
function box2() { const g = G(); rbox(0.6, 0.36, 0.42, 0.02, BOX, 0, 0.18, 0, g); rbox(0.3, 0.1, 0.01, 0.01, '#ffffff', 0, 0.22, 0.215, g);
  for (const [x, z] of [[-0.18, -0.1], [0, -0.1], [0.18, -0.1], [-0.18, 0.1], [0, 0.1], [0.18, 0.1]]) { const m = mk(0.075, false); m.position.set(x, 0.38, z); g.add(m); } return g; }
function kotatsu() { const g = G(); rbox(1.5, 0.36, 1.1, 0.12, FUTON, 0, 0.2, 0, g); rbox(1.2, 0.05, 0.85, 0.02, TOP, 0, 0.42, 0, g); return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('m1', mk(0.08)); reg('m2', mk(0.08)); reg('m3', mk(0.08)); reg('pile', pile()); reg('kot', kotatsu());
  { const g = G(); for (let i = 0; i < 10; i++) { const b = box2(); b.position.set((i % 5 - 2) * 0.66, Math.floor(i / 5) * 0.37, 0); g.add(b); } reg('boxes', g); }
  reg('box1', box2());
  reg('stomach', (() => { const g = G(); sph(0.3, PINK, 0, 0, 0, g, 1.3, 0.9, 0.8); caps(0.05, 0.3, PINK, -0.32, 0.25, 0, g).rotation.z = -0.5; caps(0.05, 0.15, PINK, 0.42, -0.12, 0, g).rotation.z = 1.2; return g; })());
  { const g = G(); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 0.05 + 0.3 * Math.sqrt(i / 40); const p = sph(0.06, PEEL, Math.cos(a) * r, 0.02 + 0.5 * (1 - r / 0.35) * 0.5 + (i % 3) * 0.02, Math.sin(a) * r, g, 1, 0.25, 0.8); p.rotation.set(i, i * 2, 0); } reg('peels', g); }
  reg('palmL', sph(0.075, PALM, 0, 0, 0, null, 1, 1, 0.3)); reg('palmR', sph(0.075, PALM, 0, 0, 0, null, 1, 1, 0.3));
}
const PROPS = ['m1', 'm2', 'm3', 'pile', 'kot', 'boxes', 'box1', 'stomach', 'peels', 'palmL', 'palmR'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const mouth = (s, w) => facePt(s, 0, -0.2, 0.42, w);
const chew = (u, lt) => { u.head.scale.set(1.16 + 0.04 * Math.sin(lt * 14), 0.97, 1.1); };
const bigMouth = (u) => u.face({ lid: 0, brow: 0.4, look: [0.3, 0], mouth: 'o', open: 1 });
// hold mikan `name` on the palm of character w at world point p
function holdM(s, w, side, p, name = 'm1', sc = 1) { const u = w.userData; u.reach(side, p); u.hand(side, 'pa');
  const d = s.P[name]; d.visible = true; d.scale.setScalar(sc); d.position.copy(p).add(V(0, 0.08 * sc, 0)); d.rotation.set(0, w.rotation.y, 0); return d; }
// pile at (x,y,z) scale sc; from t0 every mikan is sucked into the hero's mouth
function pileAt(s, lt, x, z, sc = 1, t0 = 1e9, y = 0) { const g = s.P.pile; g.visible = true; g.position.set(x, y, z); g.scale.setScalar(sc); g.rotation.set(0, 0, 0);
  const m = mouth(s).sub(g.position).multiplyScalar(1 / sc); const n = g.userData.items.length;
  g.userData.items.forEach((d, i) => { const h = g.userData.ihome[i]; const d0 = t0 + (n - 1 - i) * 0.006; const e = ease(k(lt, d0, d0 + 0.3));
    d.visible = e < 0.98; d.position.lerpVectors(h, m, e); d.scale.setScalar(1 - 0.85 * e); });
  return g; }

// cold-open event (replayed in "b11"): friend tops a giant mikan pyramid -> one slurp, the whole pile vanishes, friend spins away
function gobble(lt, s, t0) {
  const u = heroAt(s, -0.55, 0, 0.5, 0.55); const on = lt >= t0;
  pileAt(s, lt, 0.85, -0.4, 2.5, t0);
  const w = s.hero2; w.visible = true; const fe = ease(k(lt, t0 + 0.05, t0 + 0.9));
  w.position.set(1.95 + 0.9 * fe, 0.6 * Math.sin(Math.PI * fe), 0.3 - 0.6 * fe); w.rotation.set(0, -0.55 + 6.3 * fe, -0.5 * Math.sin(Math.PI * fe)); const v = w.userData;
  if (!on) { holdM(s, w, 'R', facePt(s, -0.35, -0.3, 0.45, w), 'm2', 1.1); v.arm('L', 0.4, 0.5, 0.3); v.hand('L', 'pa'); v.face({ lid: 0.3, brow: 0.5, look: [-0.6, -0.2], mouth: 'smile' }); }
  else { v.arm('L', 2.6, 0.9, 0.3); v.arm('R', 2.6, 0.9, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 1 }); }
  u.hand('L', 'pa'); u.hand('R', 'pa');
  if (!on) { u.arm('L', 0.6, 0.6, 0.4); u.arm('R', 0.6, 0.6, 0.4); u.face({ lid: 0.1, brow: 0.5, look: [0.6, -0.4], mouth: 'smile' }); }
  else if (lt < t0 + 1.0) { u.body.rotation.x = 0.1; u.arm('L', 1.0, 1.1, 0.2); u.arm('R', 1.0, 1.1, 0.2); bigMouth(u); u.head.scale.setScalar(1 + 0.08 * Math.sin(lt * 30)); }
  else { u.arm('L', 0.5, 0.4, 0.6); u.arm('R', 0.5, 0.4, 0.6); chew(u, lt); u.face({ lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'flat' }); }
  return u;
}
const plan = [
  // 0) cold open: friend tops a giant mikan pyramid -> one slurp, everything vanishes, friend spins away -> push in "…あと1個♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.6, 2.3, 9.2], p1: [-0.35, 1.45, 3.8], l0: [0.6, 1.2, 0], l1: [-0.55, 1.4, 0.5], hold: 1.5, dur: 2.2 },
    shake: [[0.25, 0.07, 0.6]], lines: [[0.25, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -13], [0.22, 'comic_eat', -9], [0.3, 'whoosh_gust', -11], [0.75, 'comic_eat', -11], [1.0, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: 'ズゾゾーッ!!', x: 520, y: 1300, rot: -6, color: YEL, size: 90, dur: 0.8 },
      { t: 0.85, text: 'うわぁ〜!', x: 800, y: 560, rot: 8, color: '#ffffff', size: 70, dur: 0.8 },
      { t: 2.2, text: '…あと1個♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const u = gobble(lt, s, 0.25);
      if (lt > 1.6) { s.hero.rotation.y = 0.25; holdM(s, s.hero, 'R', facePt(s, 0.32, -0.45, 0.45), 'm1', 1); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); u.face({ lid: 0.45, brow: 0.6, look: [0.1, 0.1], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.9, 'comic_boyon', -12]],
    stamps: [{ t: 2.9, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdM(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45));
      u.arm('L', lt > 2.9 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.9 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 2) 1st: one mikan at the kotatsu
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['みかん', '1個'],
    cam: { p0: [0.1, 1.7, 5.2], p1: [0.1, 1.65, 4.9], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.3, 'comic_eat', -12], [2.0, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1回目[1個]', y: 450, size: 88, border: CY, sub: '1個100g（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.9; return lt > t0 ? [{ t: t0, text: 'こたつで ふつうのみかん', x: 540, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, -0.35, 0.1); const kt = s.P.kot; kt.visible = true; kt.position.set(0, 0, 0.45);
      const e = Math.sin(Math.PI * k(lt, 1.1, 1.6));
      holdM(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45).lerp(mouth(s).add(V(0.08, -0.12, 0.12)), e), 'm1', 1 - 0.3 * e);
      u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa');
      if (e > 0.3) bigMouth(u); else if (lt > 1.6) { chew(u, lt); u.face({ lid: 0.5, brow: 0.6, look: [0.4, 0], mouth: 'flat' }); }
      else u.face({ lid: 0.2, brow: 0.4, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 3) 4th: 8 mikans = family of four's share
  { sc: 'st', say: ['b4'], pre: 0.12, pal: ['#c8f0e0', '#f0fff8', '#2cb5a0'], show: [], hud: ['みかん', '8個'],
    cam: { p0: [0.2, 1.75, 5.4], p1: [0.2, 1.7, 5.0], l0: [0.2, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_eat', -10], [1.65, 'whoosh_gust', -13], [2.6, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '4回目[8個]', y: 450, size: 88, border: CY, sub: '1個×2³（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b4 + 2.3; return lt > t0 ? [{ t: t0, text: '家族4人ぶん', x: 540, y: 1460, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.6, text: 'ズボッ!', x: 820, y: 1050, rot: 8, color: RED, size: 70, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.5, 0, 0.0, 0.45); const kt = s.P.kot; kt.visible = true; kt.position.set(0.55, 0, 0.1);
      const g = pileAt(s, lt, 0.55, 0.1, 0.42, 1.6, 0.45); g.userData.items.forEach((d, i) => { if (i < 83) d.visible = false; });
      u.hand('L', 'pa'); u.hand('R', 'pa');
      if (lt < 1.6) { u.reach('R', V(0.3, 0.75, 0.2)); u.arm('L', 0.4, 0.3, 0.2); u.face({ lid: 0.1, brow: 0.5, look: [0.6, -0.6], mouth: 'smile' }); }
      else if (lt < 2.4) { u.arm('L', 1.0, 1.1, 0.2); u.arm('R', 1.0, 1.1, 0.2); bigMouth(u); }
      else { u.arm('L', 0.5, 0.4, 0.6); u.arm('R', 1.5, 0.6, 0.8); u.hand('R', 'choki'); chew(u, lt); u.face({ lid: 0.55, brow: 0.6, look: [0.3, 0], mouth: 'flat' }); } } },
  // 4) 6th: total 63 > a year's worth
  { sc: 'st', say: ['b6'], pre: 0.12, pal: ['#ffd6a0', '#fff6ea', '#ff7a2f'], show: [], hud: ['合計', '63個'],
    cam: { p0: [0.1, 1.65, 5.2], p1: [0.1, 1.6, 4.8], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'comic_eat', -11], [2.8, 'end_kira', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '合計[63個]', y: 450, size: 88, border: CY, sub: '1人あたり年4.4kg（農水省）' }] : []; },
    tags(lt) { const t0 = this.lt.b6 + 2.4; return lt > t0 ? [{ t: t0, text: 'ふつう 1年で約44個', x: 300, y: 1360, h: 76, bg: '#ffffff' }, { t: t0 + 0.4, text: 'あなた 1日で63個', x: 760, y: 1460, h: 84, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.15, 0, 0.3, 0.2); const b = s.P.box1; b.visible = true; b.position.set(0.75, 0, 0.2); b.rotation.set(0, -0.3, 0);
      const e = Math.sin(Math.PI * k(lt, 1.1, 1.5));
      holdM(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45).lerp(mouth(s).add(V(0.06, -0.1, 0.12)), e), 'm1');
      holdM(s, s.hero, 'L', facePt(s, -0.32, -0.65, 0.45), 'm2');
      if (e > 0.3) bigMouth(u); else if (lt > 2.4) u.face({ lid: 0.4, brow: 0.7, look: [0.2, 0.2], mouth: 'smile' }); else { chew(u, lt); u.face({ lid: 0.5, brow: 0.6, look: [0.4, 0], mouth: 'flat' }); } } },
  // 5) 11th: 1024 = 10 boxes (replay of the cold open)
  { sc: 'st', say: ['b11'], pre: 0.12, pal: HOOK, show: [], hud: ['みかん', '1024個'], hudColor: YEL, hero2: true,
    cam: { p0: [0.6, 2.3, 9.2], p1: [0.6, 2.25, 8.8], l0: [0.6, 1.2, 0] },
    shake: [[1.3, 0.06, 0.5]], lines: [[1.3, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.3, 'comic_eat', -10], [1.35, 'whoosh_gust', -12], [2.8, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '11回目[1024個]', y: 450, size: 84, border: RED, sub: '102kg・1箱10kg（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b11 + 2.6; return lt > t0 ? [{ t: t0, text: '段ボール10箱ぶん', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.3, text: 'ズゾゾッ!', x: 300, y: 1050, rot: -8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { gobble(lt, s, 1.3); } },
  // 6) 17th: 6.5 t = an elephant
  { sc: 'st', say: ['b17'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#2cb5a0'], show: [], hud: ['みかん', '6.5トン'], hudColor: YEL,
    cam: { p0: [-0.1, 2.4, 9.4], p1: [-0.1, 2.3, 8.8], l0: [-0.1, 1.7, -0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'comic_surprise', -12], [3.0, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '17回目[6.5トン]', y: 450, size: 84, border: RED, sub: '2¹⁶個×100g（試算）・ゾウ約6t（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.b17 + 2.0; return lt > t0 ? [{ t: t0, text: 'ゾウ1頭分のみかん', x: 540, y: 1470, h: 100, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -1.15, 0, 1.2, 0.5); pileAt(s, lt, 0.9, -1.6, 4.2);
      const up = lt > 1.4; u.arm('L', up ? 2.6 : 0.5, 0.5, 0.2); u.arm('R', up ? 2.6 : 0.5, 0.5, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.head.rotation.x = -0.25; u.face(up ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0.7], mouth: 'o', open: 1 } : { lid: 0.2, brow: 0.3, look: [0.5, 0.6], mouth: 'o', open: 0.3 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdM(s, s.hero, 'R', facePt(s, 0.35, -0.8, 0.4)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) 5 times: 2.5 kg, stomach full
  { sc: 'st', say: ['i'], pre: 0.12, pal: ['#b8c8ff', '#eef1ff', '#7a4cff'], show: [], hud: ['胃袋', '満杯'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_boyon', -12], [1.4, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '胃袋[パンパン]', y: 450, size: 84, border: RED, sub: '31個の中身2.5kg＞胃1.5L（仮定）' }] : []; },
    act(lt, s) { const e = ease(k(lt, 0.5, 1.4)); const u = heroAt(s, -0.35, 0, 0.3, 0.3);
      u.body.scale.set(1 + 0.25 * e, 1, 1 + 0.3 * e); u.arm('L', 0.5, 0.9, 0.9); u.arm('R', 0.5, 0.9, 0.9); u.hand('L', 'pa'); u.hand('R', 'pa');
      const g = s.P.stomach; g.visible = true; g.position.set(0.7, 1.2, 0.4); g.rotation.set(0, -0.2, 0); g.scale.setScalar(0.7 + 0.55 * e + 0.03 * Math.sin(lt * 10) * e);
      u.face(e > 0.6 ? { lid: 0.5, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.25 } : { lid: 0.2, brow: 0.2, look: [0.5, 0], mouth: 'smile' }); } },
  // 9) yellow palms (carotenemia)
  { sc: 'st', say: ['kiiro'], pre: 0.12, pal: ['#fff0a0', '#fffbe0', '#ffb000'], show: [], hud: ['手のひら', 'まっ黄色'], hudColor: RED,
    cam: { p0: [0.05, 1.55, 4.6], p1: [0.05, 1.5, 4.3], l0: [0.05, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_surprise', -12], [1.6, 'comic_tsukkomi', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '手が[黄色]に', y: 450, size: 88, border: RED, sub: '柑皮症（β-カロテンのとりすぎ）' }] : []; },
    tags(lt) { const t0 = this.lt.kiiro + 1.2; return lt > t0 ? [{ t: t0, text: '量を減らせば 元にもどる', x: 540, y: 1460, h: 80, bg: '#ffffff' }] : []; },
    stamps: [{ t: 0.9, text: 'きいろっ!?', x: 800, y: 1080, rot: 8, color: RED, size: 66, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.3, 0.05); const e = ease(k(lt, 0.2, 0.7));
      const pl = facePt(s, -0.52, -0.45 + 0.4 * e, 0.45), pr = facePt(s, 0.52, -0.45 + 0.4 * e, 0.45);
      u.reach('L', pl); u.reach('R', pr); u.hand('L', 'pa'); u.hand('R', 'pa');
      for (const [n, p] of [['palmL', pl], ['palmR', pr]]) { const d = s.P[n]; d.visible = e > 0.5; d.position.copy(p).add(V(0, 0.03, 0.12)); d.scale.set(0.11, 0.13, 0.04); }
      u.face(lt > 0.8 ? { lid: 0, brow: -1, browY: 1, look: [0, -0.4], mouth: 'o', open: 0.9 } : { lid: 0.2, brow: 0.3, look: [0, -0.4], mouth: 'flat' }); } },
  // 10) 10th: 512 to peel = 4 hours
  { sc: 'st', say: ['muku'], pre: 0.12, pal: ['#ffd0dc', '#fff0f4', '#ff5a4f'], show: [], hud: ['皮むき', '4時間'], hudColor: RED,
    cam: { p0: [0.1, 1.65, 5.2], p1: [0.1, 1.6, 4.9], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_pico', -13], [1.8, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'むくだけで[4時間]', y: 450, size: 80, border: RED, sub: '512個×1個30秒（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.muku + 1.5; return lt > t0 ? [{ t: t0, text: '食べる前に夜が明ける', x: 540, y: 1460, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.25, 0, 0.3, 0.25); const pe = s.P.peels; pe.visible = true; pe.position.set(0.55, 0, 0.55); pe.scale.setScalar(0.7 + 0.5 * k(lt, 0, 2.5));
      const wig = 0.05 * Math.sin(lt * 18);
      holdM(s, s.hero, 'L', facePt(s, -0.05, -0.75, 0.5), 'm1'); u.reach('R', facePt(s, 0.08 + wig, -0.68, 0.52)); u.hand('R', 'gu');
      u.face({ lid: 0.6, brow: -1, browY: 1, look: [0, -0.5], mouth: 'flat' }); u.head.rotation.x = 0.15; } },
  // 11) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#3f8fd8'], show: [], hud: ['家族の', 'みかんも'], hudColor: RED, hero2: true,
    cam: { p0: [0.05, 1.7, 6.4], p1: [0.05, 1.65, 6.0], l0: [0.05, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.1, 'end_kira', -13], [2.5, 'comic_eat', -10], [2.9, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.0; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：1年分が6回で完了', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：家族のぶんも消える', x: 540, y: 600, h: 80, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 2.6, text: 'あぁ〜っ!!', x: 800, y: 1150, rot: 8, color: RED, size: 70, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.68, 0, 0.35, 0.45);
      const w = s.hero2; w.visible = true; w.position.set(0.7, 0, 0.1); w.rotation.set(0, -0.5, 0); const v = w.userData;
      const fe = ease(k(lt, 2.4, 2.7));
      if (fe < 0.98) holdM(s, w, 'R', facePt(s, -0.3, -0.6, 0.45, w).lerp(mouth(s), fe), 'm2', 1 - 0.8 * fe); else { v.arm('R', 1.3, 0.6, 0.3); v.hand('R', 'pa'); }
      v.arm('L', lt > 2.6 ? 2.6 : 0.4, 0.5, 0.3); v.hand('L', 'pa');
      v.face(lt > 2.6 ? { lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.5, look: [-0.5, -0.2], mouth: 'smile' });
      if (lt < 0.8) { holdM(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45)); u.face({ lid: 0.2, brow: 0.5, look: [0.4, -0.2], mouth: 'smile' }); }
      else if (lt < 2.3) { u.arm('R', 2.3, 0.3, 0.9); u.hand('R', 'gu'); chew(u, lt); u.face({ lid: 0.6, brow: 0.7, look: [0.2, 0], mouth: 'flat' }); }
      else { u.arm('R', 0.5, 0.5, 0.3); u.hand('R', 'pa'); if (lt < 2.75) bigMouth(u); else { chew(u, lt); u.face({ lid: 0.2, brow: -1, browY: 1, look: [0.6, 0], mouth: 'flat' }); } }
      u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa'); } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdM(s, s.hero, 'R', facePt(s, 0.32, -0.65, 0.45));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.P.pile.userData.items.forEach(d => { d.visible = true; });
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[みかん]を', '1回ごとに[2倍]食べられたら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['みかん', '×2ずつ'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
