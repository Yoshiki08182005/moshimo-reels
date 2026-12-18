// ep127_chicken2x (pop / arm A2 食べる量が倍々): もしもクリスマスのチキンを ひと口ごとに2倍かじれたら？
// 型は sp_geppu2x / ep124。台本・数字・小道具は自作。クリスマスのチキンを入り口に。
// 前提（試算）: 1口目10g（仮定）、n口目 = 10g×2^(n-1) → 5口目160g・6口目320g・8口目1.28kg・14口目81.9kg・31口目1.07万t
//   もも1本の食べる部分130g（仮定）/ 体重60kg（仮定）/ 国内の鶏肉 推定出回り量 年230万t（農畜産業振興機構 2023年度）÷365＝6,300t/日 → 1.7日分
//   口の開き6cm（仮定）：320g（1g/cm³）＝一辺6.8cm / 胃1.5L（仮定）：7口の合計1.27kg＋8口目1.28kg
//   10口の合計10.23kg×2.5kcal/g（仮定）＝2.56万kcal÷2,000kcal/日＝13日分 / 4口の合計150g＞130g＝4口で1本完食
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep127_chicken2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffd6a0', '#fff6ea', '#e2463c'];
const MEAT = M('#b8641f', 0.45), MEAT2 = M('#d58a3a', 0.5), BONE = M('#fff6e6', 0.6), PLT = M('#ffffff', 0.3), PINK = M('#ff9ab0', 0.5);

// drumstick: meat centered at origin, bone toward +x. length ~0.5 at scale 1
function drum() { const g = G();
  sph(0.13, MEAT, 0, 0, 0, g, 1.45, 1, 1); sph(0.07, MEAT2, -0.06, 0.07, 0.05, g, 1.3, 0.6, 0.8);
  const b = cyl(0.028, 0.034, 0.2, BONE, 0.25, 0, 0, g); b.rotation.z = Math.PI / 2;
  sph(0.04, BONE, 0.36, 0.025, 0, g); sph(0.04, BONE, 0.36, -0.025, 0, g); return g; }
function pile() { const g = G(); g.userData.items = []; g.userData.ihome = [];
  cyl(0.62, 0.55, 0.05, PLT, 0, 0.025, 0, g);
  const L = [[0.42, 9, 0.12], [0.3, 7, 0.32], [0.18, 5, 0.52], [0.08, 3, 0.72], [0, 1, 0.9]];
  L.forEach(([r, n, y], j) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + j; const d = drum();
    d.position.set(Math.cos(a) * r, y, Math.sin(a) * r); d.rotation.set(0.3 * Math.sin(i + j), -a + 0.4, 0.5 * Math.cos(i * 3 + j)); g.add(d); g.userData.items.push(d); g.userData.ihome.push(d.position.clone()); } });
  return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('dr1', drum()); reg('dr2', drum()); reg('pile', pile());
  reg('chunk', (() => { const g = G(); rbox(0.34, 0.3, 0.3, 0.1, MEAT, 0, 0, 0, g); sph(0.1, MEAT2, 0.06, 0.12, 0.1, g, 1.3, 0.5, 0.8); return g; })());
  reg('stomach', (() => { const g = G(); sph(0.3, PINK, 0, 0, 0, g, 1.3, 0.9, 0.8); caps(0.05, 0.3, PINK, -0.32, 0.25, 0, g).rotation.z = -0.5; caps(0.05, 0.15, PINK, 0.42, -0.12, 0, g).rotation.z = 1.2; return g; })());
  reg('desk2', (() => { const d = G(); rbox(1.2, 0.06, 0.7, 0.02, '#e3b877', 0, 0.74, 0, d); for (const [x, z] of [[-0.54, -0.28], [0.54, -0.28], [-0.54, 0.28], [0.54, 0.28]]) cyl(0.025, 0.025, 0.72, '#9aa3ad', x, 0.36, z, d); return d; })());
  reg('plate', (() => { const g = G(); cyl(0.2, 0.17, 0.03, PLT, 0, 0.015, 0, g); return g; })());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) g.userData.items.push(sph(0.05, M(i % 3 ? '#d58a3a' : '#ffe9c0', 0.7), 0, 0, 0, g)); reg('crumbs', g); }
}
const PROPS = ['dr1', 'dr2', 'pile', 'chunk', 'stomach', 'desk2', 'plate', 'crumbs'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const mouth = (s, w) => facePt(s, 0, -0.2, 0.42, w);
const chew = (u, lt) => { u.head.scale.set(1.16 + 0.04 * Math.sin(lt * 14), 0.97, 1.1); };
const bigMouth = (u) => u.face({ lid: 0, brow: 0.4, look: [0.3, 0], mouth: 'o', open: 1 });
// hold drumstick `name` in hand `side` of character w at world point p
function holdDr(s, w, side, p, name = 'dr1', sc = 0.7) { const u = w.userData; u.reach(side, p); u.hand(side, 'gu');
  const d = s.P[name]; d.visible = true; d.scale.setScalar(sc); d.position.copy(p); d.rotation.set(0, w.rotation.y, side === 'R' ? 1.3 : -1.3 + Math.PI); return d; }
function crumbs(s, lt, t0, o, life = 0.7) { if (lt < t0) return; const g = s.P.crumbs; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 3) * 0.08); const a = i * 2.39; it.visible = e < 1;
    it.position.set(o.x + Math.cos(a) * 0.5 * e, o.y + 0.4 * e - 0.9 * e * e, o.z + 0.2 + Math.sin(a) * 0.3 * e); it.scale.setScalar(0.05 * (1 - 0.5 * e)); }); }
// pile of drumsticks at (x,z) scale sc; from t0 every drumstick is sucked into the hero's mouth
function pileAt(s, lt, x, z, sc = 1, t0 = 1e9) { const g = s.P.pile; g.visible = true; g.position.set(x, 0, z); g.scale.setScalar(sc); g.rotation.set(0, 0, 0);
  const m = mouth(s).sub(g.position).multiplyScalar(1 / sc); const n = g.userData.items.length;
  g.userData.items.forEach((d, i) => { const h = g.userData.ihome[i]; const d0 = t0 + (n - 1 - i) * 0.018; const e = ease(k(lt, d0, d0 + 0.32));
    d.visible = e < 0.98; d.position.lerpVectors(h, m, e); d.scale.setScalar(1 - 0.85 * e); });
  g.children[0].visible = lt < t0 + 0.55; return g; }

// cold-open event (replayed in "b14"): one bite -> a whole mountain of chicken (and the friend's piece) vanishes into the mouth
function gobble(lt, s, t0) {
  const u = heroAt(s, -0.48, 0, 0.5, 0.55); const on = lt >= t0;
  pileAt(s, lt, 0.55, 0.2, 1, t0);
  const w = s.hero2; w.visible = true; w.position.set(1.4, 0, -0.1); w.rotation.set(0, -0.55, 0); const v = w.userData;
  const fe = ease(k(lt, t0 + 0.5, t0 + 0.85));
  if (fe < 0.98) { const p = facePt(s, -0.25, -0.55, 0.45, w); const d = holdDr(s, w, 'R', p.lerp(mouth(s), fe), 'dr2', 0.75 * (1 - 0.8 * fe)); }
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
  // 0) cold open: one bite -> mountain of chicken + friend's piece sucked in -> push in, chewing hero "…もぐ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.35, 2.0, 7.8], p1: [-0.3, 1.45, 3.8], l0: [0.35, 1.2, 0], l1: [-0.48, 1.4, 0.5], hold: 1.5, dur: 2.2 },
    shake: [[0.25, 0.07, 0.6]], lines: [[0.25, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -13], [0.22, 'comic_eat', -9], [0.3, 'whoosh_gust', -11], [0.75, 'comic_eat', -11], [1.0, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: 'ガブーッ!!', x: 560, y: 1300, rot: -6, color: YEL, size: 90, dur: 0.8 },
      { t: 0.85, text: 'ズゾゾッ!', x: 790, y: 560, rot: 8, color: '#ffffff', size: 70, dur: 0.8 },
      { t: 2.2, text: '…もぐ♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const u = gobble(lt, s, 0.25);
      if (lt > 1.6) { s.hero.rotation.y = 0.25; u.arm('R', 2.3, 0.3, 0.9); u.hand('R', 'gu'); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffd6a0', '#fff6ea', '#e2463c'], show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.9, 'comic_boyon', -12]],
    stamps: [{ t: 2.9, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdDr(s, s.hero, 'R', facePt(s, 0.3, -0.55, 0.45));
      u.arm('L', lt > 2.9 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.9 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 2) 1st bite: 10 g
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['ひと口', '10g'],
    cam: { p0: [0.1, 1.65, 5.0], p1: [0.1, 1.6, 4.7], l0: [0.1, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.1, 'comic_eat', -12], [2.0, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと口[10g]', y: 450, size: 88, border: CY, sub: '1口目の量（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.9; return lt > t0 ? [{ t: t0, text: 'ふつうのひと口', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.3, 0.3); const e = Math.sin(Math.PI * k(lt, 0.9, 1.4));
      holdDr(s, s.hero, 'R', facePt(s, 0.3, -0.55, 0.45).lerp(mouth(s).add(V(0.08, 0, 0.12)), e));
      u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa');
      if (e > 0.3) bigMouth(u); else if (lt > 1.4) { chew(u, lt); u.face({ lid: 0.5, brow: 0.6, look: [0.4, 0], mouth: 'flat' }); }
      else u.face({ lid: 0.2, brow: 0.4, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 3) 5th bite: 160 g = a whole leg in one bite
  { sc: 'st', say: ['b5'], pre: 0.12, pal: ['#ffc0c8', '#fff0f2', '#e2463c'], show: [], hud: ['ひと口', '160g'],
    note: 'もも1本の食べる部分130g（仮定）',
    cam: { p0: [0.1, 1.65, 5.0], p1: [0.1, 1.6, 4.7], l0: [0.1, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.2, 'comic_eat', -10], [2.6, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと口[160g]', y: 450, size: 88, border: CY, sub: '10g×2⁴（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b5 + 2.4; return lt > t0 ? [{ t: t0, text: 'もも1本をパクッ', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 2.3, text: 'パクッ!', x: 800, y: 1050, rot: 8, color: RED, size: 70, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.3, 0.3); const e = ease(k(lt, 2.0, 2.3));
      if (e < 0.98) { const d = holdDr(s, s.hero, 'R', facePt(s, 0.3, -0.55, 0.45).lerp(mouth(s), e)); d.scale.setScalar(0.7 * (1 - 0.8 * e)); }
      else { u.arm('R', 1.4, 0.6, 0.6); u.hand('R', 'pa'); }
      u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa');
      if (lt > 1.6 && lt < 2.3) bigMouth(u);
      else if (lt >= 2.3) { chew(u, lt); u.face({ lid: 0.6, brow: 0.7, look: [0.2, 0.1], mouth: 'flat' }); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); }
      else u.face({ lid: 0.2, brow: 0.5, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 4) 14th bite: 82 kg (replay of the cold open)
  { sc: 'st', say: ['b14'], pre: 0.12, pal: ['#ffd6a0', '#fff6ea', '#e2463c'], show: [], hud: ['ひと口', '82kg'], hudColor: YEL, hero2: true,
    note: '体重60kg（仮定）',
    cam: { p0: [0.35, 2.0, 7.8], p1: [0.35, 1.95, 7.4], l0: [0.35, 1.2, 0] },
    shake: [[1.3, 0.06, 0.5]], lines: [[1.3, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.3, 'comic_eat', -10], [1.35, 'whoosh_gust', -12], [2.8, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと口[82kg]', y: 450, size: 88, border: RED, sub: '10g×2¹³（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b14 + 2.6; return lt > t0 ? [{ t: t0, text: '自分の体重より重い', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.3, text: 'ガブーッ!', x: 300, y: 1050, rot: -8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { gobble(lt, s, 1.3); } },
  // 5) 31st bite: 10,000 t = 1.7 days of Japan's chicken
  { sc: 'st', say: ['b31'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#2cb5a0'], show: [], hud: ['ひと口', '1万トン'], hudColor: YEL,
    note: '国内の鶏肉 年230万t（農畜産業振興機構）',
    cam: { p0: [-0.1, 2.4, 9.4], p1: [-0.1, 2.3, 8.8], l0: [-0.1, 1.7, -0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'comic_surprise', -12], [3.2, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと口[1万トン]', y: 450, size: 84, border: RED, sub: '10g×2³⁰（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b31 + 2.9; return lt > t0 ? [{ t: t0, text: '日本の鶏肉 1.7日分', x: 540, y: 1470, h: 100, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -1.15, 0, 1.2, 0.5); pileAt(s, lt, 0.9, -1.6, 3.4);
      const up = lt > 1.4; u.arm('L', up ? 2.6 : 0.5, 0.5, 0.2); u.arm('R', up ? 2.6 : 0.5, 0.5, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.head.rotation.x = -0.25; u.face(up ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0.7], mouth: 'o', open: 1 } : { lid: 0.2, brow: 0.3, look: [0.5, 0.6], mouth: 'o', open: 0.3 }); } },
  // 6) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdDr(s, s.hero, 'R', facePt(s, 0.35, -0.75, 0.4)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 7) 6th bite: 320 g won't fit in the mouth
  { sc: 'st', say: ['kuchi'], pre: 0.12, pal: ['#ffd0dc', '#fff0f4', '#ff5a4f'], show: [], hud: ['ひと口', '320g'], hudColor: RED,
    cam: { p0: [0.05, 1.65, 5.0], p1: [0.05, 1.6, 4.7], l0: [0.05, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'comic_tsukkomi', -12], [2.4, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと口[320g]', y: 450, size: 84, border: RED, sub: '一辺6.8cm＞口6cm（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.kuchi + 2.3; return lt > t0 ? [{ t: t0, text: '口に入らない', x: 540, y: 1460, h: 104, bg: YEL }] : []; },
    stamps: [{ t: 1.4, text: 'むぐぐ…!', x: 790, y: 1050, rot: 8, color: RED, size: 64, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.15, 0, 0.3, 0.2); const push = 0.03 * Math.sin(lt * 12) * (lt > 1.3 ? 1 : 0);
      const p = mouth(s).add(V(0.02, 0, 0.18 + push)); const c = s.P.chunk; c.visible = true; c.position.copy(p); c.rotation.set(0.1, 0.2, 0.1);
      u.reach('L', p.clone().add(V(-0.17, -0.05, 0.02))); u.reach('R', p.clone().add(V(0.17, -0.05, 0.02))); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.3, brow: -1, browY: 1, look: [0, 0.2], mouth: 'o', open: 1 }); u.head.rotation.z = 0.06 * Math.sin(lt * 9); } },
  // 8) 8th bite: stomach full
  { sc: 'st', say: ['i'], pre: 0.12, pal: ['#b8c8ff', '#eef1ff', '#7a4cff'], show: [], hud: ['胃袋', '満杯'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_boyon', -12], [1.4, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '胃袋[パンパン]', y: 450, size: 84, border: RED, sub: '合計2.55kg＞胃1.5L（仮定・試算）' }] : []; },
    act(lt, s) { const e = ease(k(lt, 0.5, 1.4)); const u = heroAt(s, -0.35, 0, 0.3, 0.3);
      u.body.scale.set(1 + 0.25 * e, 1, 1 + 0.3 * e); u.arm('L', 0.5, 0.9, 0.9); u.arm('R', 0.5, 0.9, 0.9); u.hand('L', 'pa'); u.hand('R', 'pa');
      const g = s.P.stomach; g.visible = true; g.position.set(0.7, 1.2, 0.4); g.rotation.set(0, -0.2, 0); g.scale.setScalar(0.7 + 0.55 * e + 0.03 * Math.sin(lt * 10) * e);
      u.face(e > 0.6 ? { lid: 0.5, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.25 } : { lid: 0.2, brow: 0.2, look: [0.5, 0], mouth: 'smile' }); } },
  // 9) 10 bites: 13 days of calories
  { sc: 'st', say: ['kcal'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#ff7a2f'], show: [], hud: ['10口', '13日分'], hudColor: RED,
    cam: { p0: [0.1, 1.65, 5.4], p1: [0.1, 1.6, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_boyon', -12], [1.8, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[13日分]のカロリー', y: 450, size: 76, border: RED, sub: '10.2kg×2.5kcal/g÷2000kcal（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.kcal + 0.9; return lt > t0 ? [{ t: t0, text: '10口で 合計10.2kg', x: 540, y: 1460, h: 90, bg: YEL }] : []; },
    act(lt, s) { const e = ease(k(lt, 0.6, 1.2)); const u = heroAt(s, -0.1, 0, 0.3, 0.15);
      u.body.scale.set(1 + 0.45 * e, 1 - 0.05 * e, 1 + 0.45 * e); u.arm('L', 0.4, 1.0 + 0.4 * e, 0.3); u.arm('R', 0.4, 1.0 + 0.4 * e, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(e > 0.5 ? { lid: 0.7, brow: -1, browY: 1, look: [0, 0], mouth: 'flat' } : { lid: 0.3, brow: 0.3, look: [0.3, 0], mouth: 'smile' }); } },
  // 10) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#3f8fd8'], show: [], hud: ['友だちの', 'チキンも'], hudColor: RED, hero2: true,
    cam: { p0: [0.05, 1.7, 6.4], p1: [0.05, 1.65, 6.0], l0: [0.05, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_eat', -12], [1.1, 'end_kira', -13], [2.5, 'comic_eat', -10], [2.9, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.2; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：4口で1本完食', x: 540, y: 470, h: 84, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：友だちのも消える', x: 540, y: 600, h: 84, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 2.6, text: 'あぁ〜っ!!', x: 800, y: 1150, rot: 8, color: RED, size: 70, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.68, 0, 0.35, 0.45);
      const w = s.hero2; w.visible = true; w.position.set(0.7, 0, 0.1); w.rotation.set(0, -0.5, 0); const v = w.userData;
      const fe = ease(k(lt, 2.4, 2.7));
      if (fe < 0.98) { const d = holdDr(s, w, 'R', facePt(s, -0.3, -0.55, 0.45, w).lerp(mouth(s), fe), 'dr2', 0.7 * (1 - 0.8 * fe)); } else { v.arm('R', 1.3, 0.6, 0.3); v.hand('R', 'pa'); }
      v.arm('L', lt > 2.6 ? 2.6 : 0.4, 0.5, 0.3); v.hand('L', 'pa');
      v.face(lt > 2.6 ? { lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.5, look: [-0.5, -0.2], mouth: 'smile' });
      if (lt < 0.8) { holdDr(s, s.hero, 'R', facePt(s, 0.3, -0.55, 0.45)); u.face({ lid: 0.2, brow: 0.5, look: [0.4, -0.2], mouth: 'smile' }); }
      else if (lt < 2.3) { u.arm('R', 2.3, 0.3, 0.9); u.hand('R', 'gu'); chew(u, lt); u.face({ lid: 0.6, brow: 0.7, look: [0.2, 0], mouth: 'flat' }); }
      else { u.arm('R', 0.5, 0.5, 0.3); u.hand('R', 'pa'); if (lt < 2.75) bigMouth(u); else { chew(u, lt); u.face({ lid: 0.2, brow: -1, browY: 1, look: [0.6, 0], mouth: 'flat' }); } }
      u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa'); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdDr(s, s.hero, 'R', facePt(s, 0.32, -0.6, 0.45));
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
  pop: true, title: ['もしも[クリスマスのチキン]を', 'ひと口ごとに[2倍]かじれたら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['チキン', '×2ずつ'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
