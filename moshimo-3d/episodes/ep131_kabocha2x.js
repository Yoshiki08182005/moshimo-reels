// ep131_kabocha2x (pop / arm A2 食べる量が倍々): もしも冬至のかぼちゃを ひと口ごとに2倍食べられたら？
// 型は sp_geppu2x / ep127。台本・数字・小道具は自作。冬至（2026-12-22）のかぼちゃを入り口に。
// 前提（試算）: 1口目10g（仮定）、n口目 = 10g×2^(n-1) → 4口目80g・8口目1.28kg・18口目1,311kg・30口目5,369t
//   小鉢1皿80g（仮定）/ かぼちゃ1個 約1.2kg（トクバイニュース 2022）/ 世界一重いかぼちゃ 1,247kg（ギネス世界記録 2023）
//   冬至に全員1切れ50g×1.2億人（仮定）＝6,000t → 5,369t＝約9割
//   8口の合計2.55kg＞胃1.5L（仮定）/ 10口の合計10.23kg×0.91kcal/g（1個1,080g可食部で983kcal：トクバイ）＝9,311kcal÷2,000＝4.7日分
//   β-カロテン 3,900μg/100g（日本食品標準成分表）×10.23kg＝約400mg → 柑皮症（とりすぎで肌が黄色くなる。無害で、やめると戻る）
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep131_kabocha2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffcf8a', '#fff4e2', '#2f7a45'];
const RIND = M('#2f6b3c', 0.5), RIND2 = M('#3f8a4c', 0.5), FLESH = M('#ffa31a', 0.55), STEM = M('#8a6a3a', 0.7), PLT = M('#ffffff', 0.3), PINK = M('#ff9ab0', 0.5), SEED = M('#fff1c9', 0.6);
const SKIN = '#ffd3ad';

// whole pumpkin: base at y=0, ~0.36 wide, ~0.3 tall at scale 1
function pumpkin() { const g = G();
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; sph(0.11, i % 2 ? RIND : RIND2, Math.cos(a) * 0.08, 0.15, Math.sin(a) * 0.08, g, 1.1, 1.3, 1.1); }
  sph(0.14, RIND, 0, 0.15, 0, g, 1.05, 1.0, 1.05);
  cyl(0.022, 0.03, 0.07, STEM, 0, 0.31, 0, g); return g; }
// cooked wedge (orange flesh + green rind)
function wedge() { const g = G(); rbox(0.13, 0.07, 0.09, 0.025, FLESH, 0, 0, 0, g); rbox(0.13, 0.025, 0.095, 0.012, RIND, 0, -0.04, 0, g); return g; }
function pile() { const g = G(); g.userData.items = []; g.userData.ihome = [];
  const L = [[0.5, 10, 0.0], [0.34, 7, 0.25], [0.18, 5, 0.5], [0, 1, 0.74]];
  L.forEach(([r, n, y], j) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + j; const d = pumpkin();
    d.position.set(Math.cos(a) * r, y, Math.sin(a) * r); d.rotation.set(0.2 * Math.sin(i + j), a, 0.2 * Math.cos(i * 3 + j)); g.add(d); g.userData.items.push(d); g.userData.ihome.push(d.position.clone()); } });
  return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('pk1', pumpkin()); reg('giant', pumpkin()); reg('pile', pile()); reg('wd1', wedge());
  reg('kbowl', (() => { const g = G(); cyl(0.13, 0.08, 0.08, M('#3a5fa8', 0.35), 0, 0, 0, g); for (let i = 0; i < 4; i++) { const w = wedge(); w.scale.setScalar(0.55); w.position.set(-0.05 + (i % 2) * 0.09, 0.05 + (i > 1 ? 0.03 : 0), -0.03 + (i % 3) * 0.03); w.rotation.y = i; g.add(w); } return g; })());
  reg('stomach', (() => { const g = G(); sph(0.3, PINK, 0, 0, 0, g, 1.3, 0.9, 0.8); return g; })());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) g.userData.items.push(sph(0.05, i % 3 ? FLESH : SEED, 0, 0, 0, g, 1, 0.6, 1)); reg('crumbs', g); }
}
const PROPS = ['pk1', 'giant', 'pile', 'wd1', 'kbowl', 'stomach', 'crumbs'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const mouth = (s, w) => facePt(s, 0, -0.2, 0.42, w);
const chew = (u, lt) => { u.head.scale.set(1.16 + 0.04 * Math.sin(lt * 14), 0.97, 1.1); };
const bigMouth = (u) => u.face({ lid: 0, brow: 0.4, look: [0.3, 0], mouth: 'o', open: 1 });
// hold prop `name` in hand `side` at world point p (prop centre = hand)
function hold(s, w, side, p, name, sc, dy = 0) { const u = w.userData; u.reach(side, p); u.hand(side, 'gu');
  const d = s.P[name]; d.visible = true; d.scale.setScalar(sc); d.position.copy(p).add(V(0, dy * sc, 0)); d.rotation.set(0, w.rotation.y, 0); return d; }
function crumbs(s, lt, t0, o, life = 0.7) { if (lt < t0) return; const g = s.P.crumbs; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 3) * 0.08); const a = i * 2.39; it.visible = e < 1;
    it.position.set(o.x + Math.cos(a) * 0.5 * e, o.y + 0.4 * e - 0.9 * e * e, o.z + 0.2 + Math.sin(a) * 0.3 * e); it.scale.setScalar(0.05 * (1 - 0.5 * e)); }); }
function pileAt(s, lt, x, z, sc = 1, t0 = 1e9) { const g = s.P.pile; g.visible = true; g.position.set(x, 0, z); g.scale.setScalar(sc); g.rotation.set(0, 0, 0);
  const m = mouth(s).sub(g.position).multiplyScalar(1 / sc); const n = g.userData.items.length;
  g.userData.items.forEach((d, i) => { const h = g.userData.ihome[i]; const d0 = t0 + (n - 1 - i) * 0.03; const e = ease(k(lt, d0, d0 + 0.32));
    d.visible = e < 0.98; d.position.lerpVectors(h, m, e); d.scale.setScalar(1 - 0.85 * e); }); return g; }

// cold-open event (replayed in "b18"): a giant pumpkin with the friend standing on top -> one bite, the pumpkin is gone, friend drops "ドスン"
const GX = 0.75, GS = 5.6, GH = 0.31 * GS;
function gobble(lt, s, t0) {
  const u = heroAt(s, -0.85, 0, 0.6, 0.5); const on = lt >= t0;
  const e = ease(k(lt, t0, t0 + 0.38)); const g = s.P.giant;
  if (e < 0.97) { g.visible = true; const m = mouth(s); g.position.set(GX + (m.x - GX) * e, (m.y - 0.1) * e, 0 + (m.z) * e); g.scale.setScalar(GS * (1 - 0.95 * e)); g.rotation.set(0, 0.3 + e * 3, 0); }
  // friend on top: falls when the pumpkin goes
  const w = s.hero2; w.visible = true; w.rotation.set(0, -0.45, 0); const v = w.userData;
  const ft = lt - (t0 + 0.12); let y = GH - 0.06;
  if (ft > 0) y = Math.max(0, GH - 0.06 - 9 * ft * ft);
  const landed = ft > 0 && y === 0; const lt0 = t0 + 0.12 + Math.sqrt((GH - 0.06) / 9);
  w.position.set(GX, y, 0);
  if (landed) { const q = ease(k(lt, lt0, lt0 + 0.12)) * (1 - ease(k(lt, lt0 + 0.12, lt0 + 0.45))); v.body.scale.set(1 + 0.15 * q, 1 - 0.2 * q, 1 + 0.15 * q); }
  if (!on) { v.arm('L', 0.4, 0.5, 0.3); v.arm('R', 2.6, 0.4, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.2, brow: 0.5, look: [-0.5, 0], mouth: 'smile' }); }
  else { v.arm('L', 2.7, 0.8, 0.2); v.arm('R', 2.7, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.5, 0.2], mouth: 'o', open: 1 }); }
  u.hand('L', 'pa'); u.hand('R', 'pa');
  if (!on) { u.arm('L', 0.6, 0.6, 0.4); u.arm('R', 0.6, 0.6, 0.4); u.face({ lid: 0.1, brow: 0.5, look: [0.6, 0.4], mouth: 'smile' }); }
  else if (lt < t0 + 0.9) { u.body.rotation.x = 0.1; u.arm('L', 1.0, 1.1, 0.2); u.arm('R', 1.0, 1.1, 0.2); bigMouth(u); u.head.scale.setScalar(1 + 0.08 * Math.sin(lt * 30)); }
  else { u.arm('L', 0.5, 0.4, 0.6); u.arm('R', 0.5, 0.4, 0.6); chew(u, lt); u.face({ lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'flat' }); }
  return u;
}

const plan = [
  // 0) cold open: giant pumpkin (friend on top) gone in one bite -> friend drops -> push in on hero "…ホクホク♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.1, 2.3, 9.0], p1: [-0.6, 1.45, 3.9], l0: [0.0, 1.6, 0], l1: [-0.85, 1.4, 0.6], hold: 1.5, dur: 2.2 },
    shake: [[0.25, 0.07, 0.6], [0.75, 0.05, 0.3]], lines: [[0.25, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -13], [0.22, 'comic_eat', -9], [0.3, 'whoosh_gust', -11], [0.75, 'impact_don', -12], [1.0, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: 'ガブーッ!!', x: 330, y: 1250, rot: -6, color: YEL, size: 90, dur: 0.8 },
      { t: 0.8, text: 'ドスン!', x: 790, y: 1350, rot: 8, color: '#ffffff', size: 72, dur: 0.8 },
      { t: 2.2, text: '…ホクホク♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const u = gobble(lt, s, 0.25);
      if (lt > 1.6) { s.hero.rotation.y = 0.25; u.arm('R', 2.3, 0.3, 0.9); u.hand('R', 'gu'); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.6, 'comic_boyon', -12]],
    stamps: [{ t: 2.6, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); hold(s, s.hero, 'R', facePt(s, 0.32, -0.62, 0.45), 'pk1', 0.75, -0.15);
      u.arm('L', lt > 2.6 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.6 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 2) 1st bite: 10 g
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#2f7a45'], show: [], hud: ['ひと口', '10g'],
    cam: { p0: [0.1, 1.65, 5.0], p1: [0.1, 1.6, 4.7], l0: [0.1, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.1, 'comic_eat', -12], [2.0, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと口[10g]', y: 450, size: 88, border: CY, sub: '1口目の量（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.8; return lt > t0 ? [{ t: t0, text: '煮物のひとかけら', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.3, 0.3); const e = Math.sin(Math.PI * k(lt, 0.9, 1.4));
      const d = hold(s, s.hero, 'R', facePt(s, 0.3, -0.55, 0.45).lerp(mouth(s).add(V(0.06, 0, 0.12)), e), 'wd1', 0.7, 0.06); if (lt > 1.15) d.scale.setScalar(0.45);
      u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa');
      if (e > 0.3) bigMouth(u); else if (lt > 1.4) { chew(u, lt); u.face({ lid: 0.5, brow: 0.6, look: [0.4, 0], mouth: 'flat' }); }
      else u.face({ lid: 0.2, brow: 0.4, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 3) 4th bite: 80 g = a whole side dish
  { sc: 'st', say: ['b4'], pre: 0.12, pal: ['#bfe3ff', '#eef8ff', '#2f7a45'], show: [], hud: ['ひと口', '80g'],
    note: '小鉢1皿80g（仮定）',
    cam: { p0: [0.1, 1.65, 5.0], p1: [0.1, 1.6, 4.7], l0: [0.1, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.1, 'comic_eat', -10], [2.5, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと口[80g]', y: 450, size: 88, border: CY, sub: '10g×2³（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b4 + 2.2; return lt > t0 ? [{ t: t0, text: '小鉢1皿をパクッ', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 2.2, text: 'パクッ!', x: 800, y: 1050, rot: 8, color: RED, size: 70, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.3, 0.3); const e = ease(k(lt, 1.9, 2.2));
      const p = facePt(s, 0.3, -0.62, 0.45); hold(s, s.hero, 'R', p, 'kbowl', 1.1, -0.02);
      if (e < 0.98) { const w = s.P.wd1; w.visible = true; w.scale.setScalar(0.9 * (1 - 0.6 * e)); w.position.copy(p).add(V(0, 0.1, 0)).lerp(mouth(s), e); }
      u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa');
      if (lt > 1.5 && lt < 2.2) bigMouth(u);
      else if (lt >= 2.2) { chew(u, lt); u.face({ lid: 0.6, brow: 0.7, look: [0.2, 0.1], mouth: 'flat' }); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); }
      else u.face({ lid: 0.2, brow: 0.5, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 4) 8th bite: 1.3 kg = a whole pumpkin
  { sc: 'st', say: ['b8'], pre: 0.12, pal: ['#ffc0c8', '#fff0f2', '#2f7a45'], show: [], hud: ['ひと口', '1.3kg'],
    note: 'かぼちゃ1個 約1.2kg（トクバイ 2022）',
    cam: { p0: [0.1, 1.65, 5.0], p1: [0.1, 1.6, 4.7], l0: [0.1, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.0, 'comic_eat', -9], [2.4, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと口[1.3kg]', y: 450, size: 88, border: CY, sub: '10g×2⁷（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b8 + 2.2; return lt > t0 ? [{ t: t0, text: '丸ごと1個をパクッ', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 2.0, text: 'ガブッ!', x: 800, y: 1050, rot: 8, color: RED, size: 70, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.3, 0.3); const e = ease(k(lt, 1.8, 2.1));
      if (e < 0.98) { const p = facePt(s, 0.0, -0.7, 0.5); u.reach('L', p.clone().add(V(-0.2, 0, 0))); u.reach('R', p.clone().add(V(0.2, 0, 0))); u.hand('L', 'pa'); u.hand('R', 'pa');
        const g = s.P.pk1; g.visible = true; g.scale.setScalar(1.1 * (1 - 0.85 * e)); g.position.copy(p).add(V(0, -0.15, 0)).lerp(mouth(s), e); }
      else { u.arm('R', 1.4, 0.6, 0.6); u.hand('R', 'pa'); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); }
      if (lt > 1.4 && lt < 2.1) bigMouth(u);
      else if (lt >= 2.1) { chew(u, lt); u.face({ lid: 0.6, brow: 0.7, look: [0.2, 0.1], mouth: 'flat' }); }
      else u.face({ lid: 0.1, brow: 0.6, look: [0.0, -0.4], mouth: 'smile' });
      crumbs(s, lt, 2.05, mouth(s)); } },
  // 5) 18th bite: 1.3 t = world's biggest pumpkin (replay of the cold open)
  { sc: 'st', say: ['b18'], pre: 0.12, pal: HOOK, show: [], hud: ['ひと口', '1.3トン'], hudColor: YEL, hero2: true,
    note: '世界一重いかぼちゃ1,247kg（ギネス 2023）',
    cam: { p0: [0.1, 2.3, 9.0], p1: [0.1, 2.25, 8.6], l0: [0.0, 1.6, 0] },
    shake: [[1.4, 0.06, 0.5]], lines: [[1.4, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.4, 'comic_eat', -10], [1.45, 'whoosh_gust', -12], [1.95, 'impact_don', -13], [3.0, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと口[1.3トン]', y: 450, size: 86, border: RED, sub: '10g×2¹⁷（試算）' }] : []; },
    stamps: [{ t: 1.4, text: 'ガブーッ!', x: 300, y: 1050, rot: -8, color: RED, size: 66, dur: 0.8 }, { t: 1.95, text: 'ドスン!', x: 790, y: 1300, rot: 8, color: '#ffffff', size: 62, dur: 0.7 }],
    act(lt, s) { gobble(lt, s, 1.4); } },
  // 6) 30th bite: 5,000 t = almost all of Japan's winter-solstice pumpkin
  { sc: 'st', say: ['b30'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#e2802c'], show: [], hud: ['ひと口', '5千トン'], hudColor: YEL,
    note: '全員1切れ50g×1.2億人＝6千t（仮定）',
    cam: { p0: [-0.1, 2.4, 9.4], p1: [-0.1, 2.3, 8.8], l0: [-0.1, 1.7, -0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'comic_surprise', -12], [2.6, 'whoosh_gust', -12], [3.3, 'comic_eat', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと口[5千トン]', y: 450, size: 84, border: RED, sub: '10g×2²⁹（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b30 + 2.4; return lt > t0 ? [{ t: t0, text: '日本中の冬至ぶんの9割', x: 540, y: 1180, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -1.15, 0, 1.2, 0.5); pileAt(s, lt, 0.9, -1.6, 3.6, 2.6);
      const up = lt > 1.4 && lt < 2.6; u.hand('L', 'pa'); u.hand('R', 'pa');
      if (lt >= 2.6) { u.arm('L', 1.0, 1.1, 0.2); u.arm('R', 1.0, 1.1, 0.2); if (lt < 3.4) bigMouth(u); else { chew(u, lt); u.face({ lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'flat' }); } }
      else { u.arm('L', up ? 2.6 : 0.5, 0.5, 0.2); u.arm('R', up ? 2.6 : 0.5, 0.5, 0.2); u.head.rotation.x = -0.25;
        u.face(up ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0.7], mouth: 'o', open: 1 } : { lid: 0.2, brow: 0.3, look: [0.5, 0.6], mouth: 'o', open: 0.3 }); } } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); hold(s, s.hero, 'R', facePt(s, 0.35, -0.8, 0.4), 'pk1', 0.75, -0.15); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) stomach full: 2.55 kg in 8 bites
  { sc: 'st', say: ['i'], pre: 0.12, pal: ['#b8c8ff', '#eef1ff', '#7a4cff'], show: [], hud: ['胃袋', '満杯'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_boyon', -12], [1.6, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '8口で[2.5kg]', y: 450, size: 84, border: RED, sub: '合計2.55kg＞胃1.5L（仮定・試算）' }] : []; },
    act(lt, s) { const e = ease(k(lt, 0.5, 1.4)); const u = heroAt(s, -0.35, 0, 0.3, 0.3);
      u.body.scale.set(1 + 0.25 * e, 1, 1 + 0.3 * e); u.arm('L', 0.5, 0.9, 0.9); u.arm('R', 0.5, 0.9, 0.9); u.hand('L', 'pa'); u.hand('R', 'pa');
      const g = s.P.stomach; g.visible = true; g.position.set(0.7, 1.2, 0.4); g.rotation.set(0, -0.2, 0); g.scale.setScalar(0.7 + 0.55 * e + 0.03 * Math.sin(lt * 10) * e);
      u.face(e > 0.6 ? { lid: 0.5, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.25 } : { lid: 0.2, brow: 0.2, look: [0.5, 0], mouth: 'smile' }); } },
  // 9) 10 bites: 4.7 days of calories
  { sc: 'st', say: ['kcal'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#ff7a2f'], show: [], hud: ['10口', '4.7日分'], hudColor: RED,
    cam: { p0: [0.1, 1.65, 5.4], p1: [0.1, 1.6, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_boyon', -12], [1.8, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[4.7日分]のカロリー', y: 450, size: 76, border: RED, sub: '10.2kg×0.91kcal/g÷2000kcal（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.kcal + 0.9; return lt > t0 ? [{ t: t0, text: '10口で 合計10.2kg', x: 540, y: 1460, h: 90, bg: YEL }] : []; },
    act(lt, s) { const e = ease(k(lt, 0.6, 1.2)); const u = heroAt(s, -0.1, 0, 0.3, 0.15);
      u.body.scale.set(1 + 0.45 * e, 1 - 0.05 * e, 1 + 0.45 * e); u.arm('L', 0.4, 1.0 + 0.4 * e, 0.3); u.arm('R', 0.4, 1.0 + 0.4 * e, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(e > 0.5 ? { lid: 0.7, brow: -1, browY: 1, look: [0, 0], mouth: 'flat' } : { lid: 0.3, brow: 0.3, look: [0.3, 0], mouth: 'smile' }); } },
  // 10) hands turn yellow (carotenemia)
  { sc: 'st', say: ['kiiro'], pre: 0.12, pal: ['#d8f0ff', '#f4fbff', '#ff9a1a'], show: [], hud: ['手が', '黄色'], hudColor: RED,
    note: 'β-カロテン 3,900μg/100g（日本食品標準成分表）',
    cam: { p0: [0.05, 1.6, 4.6], p1: [0.05, 1.55, 4.3], l0: [0.05, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_surprise', -12], [2.0, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '手が[黄色]に!?', y: 450, size: 84, border: RED, sub: '柑皮症：無害で、やめると戻る' }] : []; },
    stamps: [{ t: 1.2, text: 'えっ!?', x: 800, y: 1080, rot: 8, color: RED, size: 66, dur: 1.0 }],
    act(lt, s) { const e = ease(k(lt, 0.4, 1.2)); const u = heroAt(s, -0.05, 0, 0.4, 0.1);
      M(SKIN).color.set(SKIN).lerp(new THREE.Color('#ffb02e'), 0.75 * e);
      const p = facePt(s, 0, -0.75, 0.5); u.reach('L', p.clone().add(V(-0.17, 0, 0))); u.reach('R', p.clone().add(V(0.17, 0, 0))); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.2 ? { lid: 0, brow: -1, browY: 1, look: [0, -0.5], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.3, look: [0, -0.5], mouth: 'smile' }); } },
  // 11) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#3f8fd8'], show: [], hud: ['皮も', '種も'], hudColor: RED,
    cam: { p0: [0.05, 1.65, 5.2], p1: [0.05, 1.6, 4.8], l0: [0.05, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_eat', -11], [1.3, 'end_kira', -13], [2.5, 'crack_rock', -13], [2.9, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.2; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：包丁いらず', x: 540, y: 470, h: 84, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：皮も種も口の中', x: 540, y: 600, h: 84, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 2.5, text: 'ガリッ!!', x: 800, y: 1150, rot: 8, color: RED, size: 70, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.35, 0.2); const e = ease(k(lt, 0.8, 1.1));
      if (e < 0.98) { const p = facePt(s, 0.0, -0.7, 0.5); u.reach('L', p.clone().add(V(-0.2, 0, 0))); u.reach('R', p.clone().add(V(0.2, 0, 0))); u.hand('L', 'pa'); u.hand('R', 'pa');
        const g = s.P.pk1; g.visible = true; g.scale.setScalar(1.1 * (1 - 0.85 * e)); g.position.copy(p).add(V(0, -0.15, 0)).lerp(mouth(s), e); }
      else if (lt < 2.4) { u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.arm('R', 0.5, 0.4, 0.3); u.hand('R', 'pa'); }
      else { u.reach('L', mouth(s).add(V(-0.12, -0.05, 0.12))); u.hand('L', 'pa'); u.arm('R', 0.5, 0.4, 0.3); u.hand('R', 'pa'); }
      if (lt < 0.6) u.face({ lid: 0.1, brow: 0.6, look: [0, -0.4], mouth: 'smile' });
      else if (lt < 1.1) bigMouth(u);
      else if (lt < 2.4) { chew(u, lt); u.face({ lid: 0.6, brow: 0.7, look: [0.2, 0], mouth: 'flat' }); }
      else { chew(u, lt); u.face({ lid: 0, brow: -1, browY: 1, look: [0.3, 0], mouth: 'o', open: 0.4 }); u.head.rotation.z = 0.05 * Math.sin(lt * 20); crumbs(s, lt, 2.5, mouth(s)); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); hold(s, s.hero, 'R', facePt(s, 0.32, -0.62, 0.45), 'pk1', 0.75, -0.15);
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  M(SKIN).color.set(SKIN);
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.P.pile.userData.items.forEach(d => { d.visible = true; }); s.P.crumbs.userData.items.forEach(it => { it.visible = true; });
  s.hero.scale.setScalar(1); s.hero2.position.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[冬至のかぼちゃ]を', 'ひと口ごとに[2倍]食べられたら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['かぼちゃ', '×2ずつ'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
