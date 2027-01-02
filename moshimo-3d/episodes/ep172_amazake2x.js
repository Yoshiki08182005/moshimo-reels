// ep172_amazake2x (pop / arm A2 食べる・飲む量が倍々): もしも初詣の甘酒を1杯飲むたび2倍になったら？
// 型は sp_geppu2x / ep167。台本・数字・小道具は自作。1/2〜3の初詣を入り口に。
// 前提（試算）: 1杯目150mL（紙コップ・仮定）、n杯目 = 150mL×2^(n-1)、1mL≒1g（仮定）
//   麹甘酒 105kcal/100g（麹甘酒の分析例・日本醸造協会誌 2017）
//   7杯目 9.6L＝バケツ1杯（10L・仮定） / 8杯目 19.2L＝20,160kcal＝大人2,000kcal（仮定）の10日分
//   12杯目 307L＝浴槽200L（仮定）の1.5杯 / 21杯目 157m³＝157トン、コップ高さ8cm×(2^20)^(1/3)＝8.1m＝約3階建て
//   4杯の合計 2.25L ＞ 胃1.5L（仮定） / 冷める時間は大きさの2乗に比例：1杯5分（仮定）×101.6² ≒ 36日
//   1杯100円（仮定）→ 21杯目 100×2^20 = 1億486万円 / 重さは2倍ずつ、紙の強さは追いつかず つぶれる（二乗三乗則）
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep172_amazake2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffe3b8', '#fff8ec', '#d8342c'];
const CUPW = M('#fbfaf6', 0.6), CUPR = M('#d8342c', 0.5), AMA = M('#f3ead2', 0.3), TORII = M('#e0442a', 0.5), TORIIK = M('#2a2424', 0.5),
  PINK = M('#ff9ab0', 0.5), BILL = M('#e9dfb8', 0.7), BAND = M('#c84a3a', 0.6), STEAM = M('#ffffff', 0.9), BUCK = M('#4a9be0', 0.5);

// paper cup of amazake, origin at bottom, height 0.1 at scale 1
function pcup() { const g = G(); cyl(0.045, 0.033, 0.1, CUPW, 0, 0.05, 0, g); cyl(0.0455, 0.04, 0.025, CUPR, 0, 0.07, 0, g);
  cyl(0.046, 0.046, 0.005, CUPW, 0, 0.1, 0, g); cyl(0.041, 0.041, 0.006, AMA, 0, 0.094, 0, g); return g; }
function torii() { const g = G(); for (const x of [-1.2, 1.2]) cyl(0.13, 0.15, 3.4, TORII, x, 1.7, 0, g);
  rbox(3.4, 0.22, 0.3, 0.05, TORIIK, 0, 3.5, 0, g); rbox(3.0, 0.16, 0.22, 0.04, TORII, 0, 3.2, 0, g); rbox(0.16, 0.34, 0.16, 0.03, TORII, 0, 3.32, 0, g);
  rbox(2.9, 0.14, 0.2, 0.04, TORII, 0, 2.75, 0, g); return g; }
function splash() { const g = G(); g.userData.d = [];
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const d = sph(0.14 + 0.07 * (i % 3), AMA, 0, 0, 0, g); d.userData.v = [-1.2 - (i % 4) * 0.5 + Math.cos(a) * 0.6, 2.2 + (i % 5) * 0.5, Math.sin(a) * 0.9]; g.userData.d.push(d); }
  return g; }
function steam() { const g = G(); g.userData.p = []; for (let i = 0; i < 7; i++) { const p = sph(0.08, STEAM, 0, 0, 0, g); g.userData.p.push(p); } return g; }
function cash() { const g = G(); g.userData.st = [];
  for (let i = 0; i < 12; i++) { const s = G(); rbox(0.32, 0.16, 0.15, 0.01, BILL, 0, 0.08, 0, s); rbox(0.06, 0.162, 0.152, 0.005, BAND, 0, 0.08, 0, s);
    s.position.set((i % 4 - 1.5) * 0.34, Math.floor(i / 4) * 0.165, 0); g.add(s); g.userData.st.push(s); } return g; }
function bucket() { const g = G(); cyl(0.17, 0.13, 0.26, BUCK, 0, 0.13, 0, g); cyl(0.155, 0.155, 0.01, AMA, 0, 0.24, 0, g); return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('c1', pcup()); reg('c2', pcup()); reg('big', pcup()); reg('torii', torii()); reg('splash', splash()); reg('steam', steam()); reg('cash', cash()); reg('bucket', bucket());
  reg('stomach', (() => { const g = G(); sph(0.3, PINK, 0, 0, 0, g, 1.3, 0.9, 0.8); caps(0.05, 0.3, PINK, -0.32, 0.25, 0, g).rotation.z = -0.5; caps(0.05, 0.15, PINK, 0.42, -0.12, 0, g).rotation.z = 1.2; return g; })());
}
const PROPS = ['c1', 'c2', 'big', 'torii', 'splash', 'steam', 'cash', 'bucket', 'stomach'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const mouth = (s, w) => facePt(s, 0, -0.2, 0.42, w);
// small cup held in one hand (palm under the cup)
function holdC(s, w, side, p, name = 'c1', sc = 1.6) { const u = w.userData; u.reach(side, p); u.hand(side, 'pa');
  const d = s.P[name]; d.visible = true; d.scale.setScalar(sc); d.position.copy(p).add(V(0, 0.01, 0)); d.rotation.set(0, w.rotation.y, 0); return d; }
function bigAt(s, x, y, z, sc, ry = 0) { const b = s.P.big; b.visible = true; b.position.set(x, y, z); b.scale.setScalar(sc); b.rotation.set(0, ry, 0); return b; }
function toriiAt(s, x, z, sc = 1, ry = 0) { const t = s.P.torii; t.visible = true; t.position.set(x, 0, z); t.scale.setScalar(sc); t.rotation.set(0, ry, 0); return t; }
function steamAt(s, p, sc, lt) { const g = s.P.steam; g.visible = true; g.position.copy(p); g.scale.setScalar(sc);
  g.userData.p.forEach((q, i) => { const f = ((lt * 0.5 + i / 7) % 1); q.position.set(Math.sin(i * 2.1 + lt) * 0.15, f * 1.2, Math.cos(i * 1.7) * 0.1); q.scale.setScalar(0.08 * (0.6 + f) * (1 - f * 0.6)); }); }
// cold-open event (replayed in "b21"): a 3-storey paper cup in front of the torii tips over, the amazake wave launches the friend into the sky
function tip(lt, s, t0) {
  toriiAt(s, -1.9, -2.3, 1.0, 0.1);
  const u = heroAt(s, -0.95, 0, 0.6, 0.5); const on = lt >= t0;
  const f = ease(k(lt, t0 - 0.3, t0 + 0.15)); const b = bigAt(s, 2.5, 0, -2.0, 34, -0.3); b.rotation.z = 0.85 * f;
  const sp = s.P.splash; const e = k(lt, t0, t0 + 1.3); sp.visible = on && e < 1; sp.position.set(0.5, 2.6, -0.8);
  sp.userData.d.forEach(d => { const [vx, vy, vz] = d.userData.v; d.position.set(vx * e * 1.6, vy * e * 1.6 - 4.9 * e * e * 1.4, vz * e + 1.4 * e); });
  const w = s.hero2; w.visible = true; const fe = k(lt, t0 + 0.05, t0 + 0.95) ** 0.7; const v = w.userData;
  w.position.set(0.55 - 2.6 * fe, 3.6 * Math.sin(Math.PI * 0.5 * fe), 0.35 - 0.8 * fe); w.rotation.set(0, -0.5 - 7 * fe, 0.6 * fe);
  if (!on) { holdC(s, w, 'R', facePt(s, -0.3, -0.55, 0.45, w), 'c2'); v.arm('L', 0.5, 0.4, 0.3); v.hand('L', 'pa'); v.face({ lid: 0.3, brow: 0.5, look: [-0.6, -0.1], mouth: 'smile' }); }
  else { v.arm('L', 2.6, 0.9, 0.3); v.arm('R', 2.6, 0.9, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 1 }); }
  if (!on) { holdC(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45)); u.arm('L', 0.5, 0.4, 0.3); u.hand('L', 'pa'); u.face({ lid: 0.2, brow: 0.5, look: [0.5, 0.2], mouth: 'o', open: 0.4 }); }
  else if (lt < t0 + 1.2) { u.arm('L', 2.6, 0.8, 0.2); u.arm('R', 2.6, 0.8, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.x = -0.15; u.face({ lid: 0, brow: -1, browY: 1, look: [0.7, 0.4], mouth: 'o', open: 1 }); }
  else { u.arm('L', 0.6, 0.5, 0.4); holdC(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45)); u.face({ lid: 0.4, brow: 0.6, look: [0.6, 0.2], mouth: 'smile' }); }
  return u;
}
const plan = [
  // 0) cold open: giant cup tips over at the shrine, friend surfs away -> push in "…あったまる〜♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.15, 3.6, 10.5], p1: [-0.8, 1.48, 4.0], l0: [0.3, 1.6, 0], l1: [-0.95, 1.42, 0.6], hold: 1.4, dur: 2.2 },
    shake: [[0.3, 0.08, 0.6]], lines: [[0.3, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -12], [0.3, 'impact_doon', -9], [0.4, 'comic_boyon', -11], [0.9, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.3, text: 'ザッパーン!!', x: 600, y: 1300, rot: -6, color: YEL, size: 92, dur: 0.9 },
      { t: 0.85, text: 'うわぁ〜!', x: 300, y: 560, rot: -8, color: '#ffffff', size: 70, dur: 0.8 },
      { t: 2.2, text: '…あったまる〜♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { const u = tip(lt, s, 0.3);
      if (lt > 1.6) { s.hero.rotation.y = 0.25; const p = facePt(s, 0.3, -0.45, 0.45).lerp(mouth(s).add(V(0.02, -0.12, 0.12)), ease(k(lt, 1.7, 2.1)));
        holdC(s, s.hero, 'R', p); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'pa'); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4));
        u.face(lt > 2.15 ? { lid: 0.85, brow: 0.7, look: [0.1, 0.1], mouth: 'smile' } : { lid: 0.5, brow: 0.6, look: [0.1, 0], mouth: 'o', open: 0.3 }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.5, 'comic_boyon', -12]],
    stamps: [{ t: 2.6, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { toriiAt(s, 0.1, -2.3, 0.9); const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdC(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45));
      u.arm('L', lt > 2.5 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.5 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 2) 1st: 150 mL paper cup
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['甘酒', '150mL'],
    cam: { p0: [0.1, 1.6, 4.4], p1: [0.1, 1.55, 4.1], l0: [0.1, 1.32, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_eat', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1杯目[150mL]', y: 450, size: 88, border: CY, sub: '紙コップ1杯（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.4; return lt > t0 ? [{ t: t0, text: '初詣の甘酒', x: 540, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.1);
      const e = Math.sin(Math.PI * k(lt, 0.8, 1.8));
      const c = holdC(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45).lerp(mouth(s).add(V(0.04, -0.12, 0.12)), e)); c.rotation.z = 0.6 * e;
      u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa');
      if (e > 0.3) u.face({ lid: 0.8, brow: 0.6, look: [0, -0.3], mouth: 'o', open: 0.3 }); else if (lt > 1.8) u.face({ lid: 0.85, brow: 0.7, look: [0.2, 0], mouth: 'smile' });
      else u.face({ lid: 0.2, brow: 0.4, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 3) 7th: 9.6 L, a bucket
  { sc: 'st', say: ['b7'], pre: 0.12, pal: ['#c8ecff', '#f0faff', '#2a8fe0'], show: [], hud: ['甘酒', '9.6L'], hudColor: YEL,
    cam: { p0: [0.05, 1.5, 4.8], p1: [0.05, 1.45, 4.5], l0: [0.05, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.7, 'comic_boyon', -12], [2.2, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '7杯目[9.6L]', y: 450, size: 88, border: CY, sub: '150mL×2⁶（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b7 + 2.0; return lt > t0 ? [{ t: t0, text: 'バケツ1杯', x: 540, y: 1460, h: 100, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.4, 0, 0.35, 0.3); const g = ease(k(lt, 0.5, 0.9));
      const b = s.P.bucket; b.visible = true; b.position.set(0.42, 0, 0.45); b.scale.setScalar(0.8 + 0.9 * g);
      u.reach('R', V(0.3, 0.2 + 0.2 * g, 0.45)); u.hand('R', 'pa'); u.arm('L', lt > 2.0 ? 2.6 : 0.5, 0.6, 0.3); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0, brow: -1, browY: 1, look: [0.5, -0.4], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.3, look: [0.6, -0.5], mouth: 'o', open: 0.3 }); } },
  // 4) 8th: 20,000 kcal, 10 days of an adult
  { sc: 'st', say: ['b8'], pre: 0.12, pal: ['#ffd8b0', '#fff3e6', '#ff8a2a'], show: [], hud: ['カロリー', '2万kcal'], hudColor: YEL,
    cam: { p0: [0.05, 1.7, 5.4], p1: [0.05, 1.65, 5.0], l0: [0.05, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'giant_step', -12], [2.6, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '8杯目[19.2L]', y: 450, size: 86, border: CY, sub: '麹甘酒105kcal/100g（醸造協会誌 2017）' }] : []; },
    tags(lt) { const a = this.lt.b8 + 0.6, b = this.lt.b8 + 2.4; const r = [];
      if (lt > a) r.push({ t: a, text: '20,160kcal', x: 290, y: 1480, h: 88, bg: '#ffffff' });
      if (lt > b) r.push({ t: b, text: '大人の10日分', x: 770, y: 1480, h: 88, bg: YEL }); return r; },
    note: '大人1日2,000kcal（仮定）',
    act(lt, s) { const u = heroAt(s, -0.5, 0, 0.5, 0.35); const g = ease(k(lt, 0.5, 0.9)); const b = bigAt(s, 0.6, 0, 0, 4 + 1.2 * g, -0.2);
      u.reach('R', V(0.32, 0.42, 0.25)); u.hand('R', 'pa'); u.arm('L', lt > 2.5 ? 2.6 : 0.5, 0.6, 0.3); u.hand('L', 'pa');
      if (lt > 2.5) u.body.scale.set(1.15, 1, 1.2);
      u.face(lt > 2.5 ? { lid: 0, brow: -1, browY: 1, look: [0.5, -0.2], mouth: 'o', open: 0.9 } : { lid: 0.2, brow: 0.5, look: [0.6, -0.2], mouth: 'o', open: 0.3 }); } },
  // 5) 12th: 307 L = amazake bath
  { sc: 'st', say: ['b12'], pre: 0.12, pal: ['#ffd6e6', '#fff0f6', '#e04a8a'], show: [], hud: ['甘酒', '307L'], hudColor: YEL,
    cam: { p0: [0.0, 1.9, 5.2], p1: [0.0, 1.8, 4.6], l0: [0.0, 1.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_boyon', -12], [2.4, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '12杯目[307L]', y: 450, size: 86, border: CY, sub: '浴槽200L（仮定）の1.5杯（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b12 + 2.3; return lt > t0 ? [{ t: t0, text: '甘酒風呂', x: 540, y: 1470, h: 104, bg: YEL }] : []; },
    stamps: [{ t: 2.5, text: 'ごくらく〜', x: 800, y: 1100, rot: 8, color: '#ffffff', size: 62, dur: 1.2 }],
    act(lt, s) { const b = bigAt(s, 0, 0, 0, 10, 0.2); const u = heroAt(s, 0, -0.45 + 0.02 * Math.sin(lt * 2), -0.05, 0.15);
      u.arm('L', 1.3, 1.2, 0.6); u.arm('R', 1.3, 1.2, 0.6); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.z = 0.08 * Math.sin(lt * 1.5);
      u.face(lt > 2.2 ? { lid: 0.85, brow: 0.7, look: [0, 0], mouth: 'smile' } : { lid: 0.1, brow: 0.3, look: [0.3, -0.4], mouth: 'o', open: 0.4 }); } },
  // 6) 21st: 157 t, 3 storeys (replay of the cold open)
  { sc: 'st', say: ['b21'], pre: 0.12, pal: HOOK, show: [], hud: ['甘酒', '157トン'], hudColor: YEL, hero2: true,
    cam: { p0: [0.15, 3.6, 10.5], p1: [0.15, 3.5, 10.0], l0: [0.3, 1.6, 0] },
    shake: [[1.3, 0.06, 0.5]], lines: [[1.3, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.95, 'whoosh_swing', -13], [1.3, 'impact_doon', -10], [1.45, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '21杯目[157トン]', y: 450, size: 84, border: RED, sub: 'コップ高さ8.1m（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b21 + 2.4; return lt > t0 ? [{ t: t0, text: '約3階建て', x: 540, y: 1460, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.3, text: 'ザッパーン!', x: 800, y: 1050, rot: 8, color: RED, size: 70, dur: 0.8 }],
    act(lt, s) { tip(lt, s, 1.3); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdC(s, s.hero, 'R', facePt(s, 0.35, -0.8, 0.4)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) 4 cups: 2.25 L, stomach full
  { sc: 'st', say: ['i'], pre: 0.12, pal: ['#b8c8ff', '#eef1ff', '#7a4cff'], show: [], hud: ['胃袋', '限界'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_boyon', -12], [3.0, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '胃袋[パンパン]', y: 450, size: 84, border: RED, sub: '4杯で2.25L＞胃1.5L（仮定）' }] : []; },
    act(lt, s) { const e = ease(k(lt, 0.6, 2.6)); const u = heroAt(s, -0.35, 0, 0.3, 0.3);
      u.body.scale.set(1 + 0.25 * e, 1, 1 + 0.3 * e); u.arm('L', 0.5, 0.9, 0.9); u.hand('L', 'pa');
      holdC(s, s.hero, 'R', facePt(s, 0.5, -0.75, 0.5), 'c1', 2.6);
      const g = s.P.stomach; g.visible = true; g.position.set(0.8, 1.25, 0.4); g.rotation.set(0, -0.2, 0); g.scale.setScalar(0.7 + 0.55 * e + 0.03 * Math.sin(lt * 10) * e);
      u.face(e > 0.6 ? { lid: 0.5, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.25 } : { lid: 0.2, brow: 0.2, look: [0.5, 0], mouth: 'smile' }); } },
  // 9) 21st takes a month to cool
  { sc: 'st', say: ['hot'], pre: 0.12, pal: ['#ffc2a8', '#fff0ea', '#ff5a2a'], show: [], hud: ['冷めるまで', '約1か月'], hudColor: RED,
    cam: { p0: [0.2, 1.8, 6.6], p1: [0.2, 1.75, 6.2], l0: [0.2, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_gust', -14], [3.0, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '冷めるまで[約36日]', y: 450, size: 80, border: RED, sub: '冷める時間は大きさの2乗（試算）' }] : []; },
    note: '1杯なら5分で飲みごろ（仮定）',
    tags(lt) { const t0 = this.lt.hot + 2.8; return lt > t0 ? [{ t: t0, text: 'ずっとアツアツ', x: 540, y: 1470, h: 96, bg: YEL }] : []; },
    act(lt, s) { const b = bigAt(s, 1.0, 0, -1.2, 22, -0.2); steamAt(s, V(1.0, 2.3, -1.2), 2.6, lt);
      const u = heroAt(s, -0.55, 0, 0.6, 0.35); const f = Math.sin(lt * 14);
      u.arm('L', 1.6 + 0.3 * f, 0.5, 0.9); u.hand('L', 'pa'); u.arm('R', 1.6 - 0.3 * f, 0.5, 0.9); u.hand('R', 'pa');
      u.face(lt > 2.8 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0.3], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: -0.5, look: [0.6, 0.3], mouth: 'flat' }); } },
  // 10) price of the 21st: 100 million yen
  { sc: 'st', say: ['okane'], pre: 0.12, pal: ['#fff0a0', '#fffbe0', '#ffb000'], show: [], hud: ['お値段', '1億円'], hudColor: RED,
    cam: { p0: [0.15, 1.6, 5.2], p1: [0.15, 1.55, 4.9], l0: [0.15, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'coin_toss', -12], [1.6, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '21杯目[1億円]', y: 450, size: 84, border: RED, sub: '1杯100円（仮定）×2²⁰（試算）' }] : []; },
    stamps: [{ t: 1.6, text: 'ひぇっ!', x: 820, y: 1080, rot: 8, color: RED, size: 70, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.5, 0, 0.3, 0.35); const c = s.P.cash; c.visible = true; c.position.set(0.75, 0, 0.1); c.rotation.set(0, -0.3, 0);
      const e = k(lt, 0.4, 1.6); c.userData.st.forEach((st, i) => { st.visible = i < Math.ceil(e * 12); });
      holdC(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45));
      if (lt > 1.5) { u.arm('L', 1.3, 0.3, 1.8); u.hand('L', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, -0.3], mouth: 'o', open: 0.9 }); }
      else { u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa'); u.face({ lid: 0.2, brow: 0.4, look: [0.6, -0.3], mouth: 'smile' }); } } },
  // 11) good news / bad news: warm body, but the paper cup collapses under its own weight
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0c0', '#f2fff0', '#3fae4a'], show: [], hud: ['紙コップ', 'ぺしゃんこ'], hudColor: RED,
    cam: { p0: [0.2, 1.8, 6.8], p1: [0.2, 1.75, 6.4], l0: [0.2, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'end_kira', -13], [3.2, 'collapse', -12], [3.4, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.3; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：体ぽっかぽか', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：コップがつぶれる', x: 540, y: 600, h: 80, bg: RED, fg: '#ffffff' }); return r; },
    note: '重さは2倍ずつ、紙の強さは追いつかない（試算）',
    stamps: [{ t: 3.3, text: 'ぐしゃっ!', x: 800, y: 1120, rot: 8, color: RED, size: 70, dur: 1.0 }],
    act(lt, s) { const q = ease(k(lt, 3.0, 3.4)); const b = bigAt(s, 1.0, 0, -1.0, 16, -0.2); b.scale.set(16 * (1 + 0.35 * q), 16 * (1 - 0.7 * q), 16 * (1 + 0.35 * q));
      if (q < 0.5) steamAt(s, V(1.0, 1.75, -1.0), 2.0, lt);
      const u = heroAt(s, -0.6, 0, 0.6, 0.35);
      if (lt < 2.3) { holdC(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45)); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.85, brow: 0.7, look: [0, 0.1], mouth: 'smile' }); }
      else { u.arm('L', 2.6, 0.8, 0.2); u.arm('R', 2.6, 0.8, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face(lt > 3.2 ? { lid: 0, brow: -1, browY: 1, look: [0.6, -0.2], mouth: 'o', open: 1 } : { lid: 0.2, brow: 0.3, look: [0.6, 0.2], mouth: 'o', open: 0.3 }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'おかわりする', x: 310, y: 1020, h: 104, bg: CY }, { t: t0 + 0.2, text: '1杯でいい', x: 770, y: 1020, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1410, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1490, h: 64, bg: YEL }] : []; },
    act(lt, s) { toriiAt(s, 0.1, -2.3, 0.9); const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdC(s, s.hero, 'R', facePt(s, 0.32, -0.65, 0.45));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.P.cash.userData.st.forEach(d => { d.visible = true; });
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも初詣の[甘酒]が', '1杯ごとに[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['甘酒', '×2ずつ'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
