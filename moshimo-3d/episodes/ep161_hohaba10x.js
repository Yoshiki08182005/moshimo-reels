// ep161_hohaba10x (pop / arm B 体の能力が一発で10倍): もしも歩幅が一発で10倍になったら？
// 型は sp_geppu2x / ep159。台本・数字・小道具は自作。12/30＝帰省ラッシュの下りピーク（NEXCO予測、関越道で最大40km）を入り口に。
// 前提（試算）: ふつうの歩幅 70cm（仮定。目安「身長×0.45〜0.5」横浜市の健康づくり資料）、1秒に2歩（仮定）
//   10倍 7m（時速50km）／100倍 70m（時速504km）／1000倍 700m
//   プール25m ÷ 7m ≒ 3.6 → 4歩（ふつう36歩）／1日6,000歩（仮定）×7m＝42km＝フルマラソン
//   渋滞40km ÷ 70m ≒ 571歩 ÷ 2歩/秒 ≒ 4.8分／東京〜新大阪 552.6km（営業キロ）÷ 700m ≒ 789歩 ≒ 6.6分
//   風: 0.5×1.2kg/m3×(140m/s)^2 ≒ 11,760Pa × 正面0.7㎡ ≒ 8,200N ≒ 840kg重
//   靴: 1000倍 6,000歩×700m＝4,200km/日 ÷ 靴1足1,000km（仮定）≒ 4足／日本列島（北海道〜沖縄）約3,000km（仮定）
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep161_hohaba10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#bfe6ff', '#eef8ff', '#2f7fe0'];
const DUST = M('#e8e2d6', 0.9), ROAD = M('#5a5f6a', 0.8), WHITE = M('#ffffff', 0.6), DARK = M('#2a2c33', 0.5), GLASS = M('#bfe4ff', 0.3),
  WATER = M('#4fb8ff', 0.25), TAPE = M('#ffd23a', 0.5), FOOT = M('#3a3f5c', 0.7), POST = M('#e2463c', 0.5), SNOW = M('#ffffff', 0.7), MTN = M('#5a7fd0', 0.7),
  SHOE = M('#ffffff', 0.6), SOLE = M('#e2463c', 0.6), WIND = basic('#ffffff');

function dust(n = 6) { const g = G(); g.userData.p = Array.from({ length: n }, (_, i) => sph(0.1, DUST, 0, 0, 0, g)); return g; }
function puffs(st, lt, amp = 1, rise = 0.4, sp = 0.9, drift = 0) { st.userData.p.forEach((q, i) => { const a = ((lt * sp + i / st.userData.p.length) % 1);
  q.position.set(0.25 * Math.sin(i * 2.3) + drift * a, 0.05 + rise * a, 0.15 * Math.cos(i * 1.7)); q.scale.setScalar(Math.max(0.001, 0.1 * (0.5 + a) * amp)); }); }
function car(c) { const g = G(); rbox(0.72, 0.26, 0.4, 0.07, M(c, 0.5), 0, 0.22, 0, g); rbox(0.4, 0.2, 0.36, 0.06, GLASS, -0.04, 0.42, 0, g);
  for (const x of [-0.22, 0.22]) for (const z of [-0.18, 0.18]) { const w = cyl(0.08, 0.08, 0.06, DARK, x, 0.09, z, g); w.rotation.x = Math.PI / 2; } return g; }
function jam() { const g = G(); rbox(6.0, 0.03, 1.0, 0.01, ROAD, 0, 0.015, 0, g);
  for (let i = 0; i < 7; i++) rbox(0.35, 0.01, 0.05, 0.005, WHITE, -2.7 + i * 0.9, 0.035, 0, g);
  ['#e2463c', '#3f7fe0', '#ffffff', '#3fae4a', '#ffb02e', '#9b6bd8'].forEach((c, i) => { const o = car(c); o.position.set(-2.3 + i * 0.92, 0.03, 0.22 * (i % 2 ? -1 : 1)); g.add(o); }); return g; }
function pool() { const g = G(); rbox(3.4, 0.08, 1.3, 0.03, WHITE, 0, 0.04, 0, g); rbox(3.2, 0.05, 1.1, 0.02, WATER, 0, 0.07, 0, g);
  for (const z of [-0.27, 0, 0.27]) rbox(3.1, 0.02, 0.02, 0.005, TAPE, 0, 0.1, z, g); return g; }
function stride() { const g = G(); for (const x of [-0.35, 0.35]) sph(0.09, FOOT, x, 0.012, 0, g, 1, 0.08, 1.6);
  rbox(0.7, 0.012, 0.05, 0.005, TAPE, 0, 0.012, 0.28, g); for (const x of [-0.35, 0.35]) rbox(0.02, 0.012, 0.12, 0.005, TAPE, x, 0.014, 0.28, g); return g; }
function goal() { const g = G(); for (const x of [-0.9, 0.9]) cyl(0.04, 0.04, 1.9, POST, x, 0.95, 0, g); rbox(1.9, 0.3, 0.05, 0.03, POST, 0, 1.8, 0, g);
  rbox(1.8, 0.03, 0.02, 0.01, WHITE, 0, 0.9, 0, g); return g; }
function fuji() { const g = G(); cyl(0.12, 1.6, 1.3, MTN, 0, 0.65, 0, g); cyl(0.12, 0.5, 0.42, SNOW, 0, 1.12, 0, g); return g; }
function konbini() { const g = G(); rbox(1.6, 1.1, 0.8, 0.05, WHITE, 0, 0.55, 0, g); rbox(1.62, 0.16, 0.82, 0.03, M('#3fae4a', 0.5), 0, 0.95, 0, g);
  rbox(1.62, 0.08, 0.82, 0.02, M('#ffb02e', 0.5), 0, 0.84, 0, g); rbox(0.9, 0.6, 0.02, 0.02, GLASS, 0, 0.38, 0.41, g); return g; }
function shoe() { const g = G(); rbox(0.26, 0.04, 0.12, 0.02, SOLE, 0, 0.02, 0, g); rbox(0.24, 0.1, 0.11, 0.04, SHOE, -0.01, 0.08, 0, g); sph(0.035, DARK, 0.09, 0.03, 0.06, g, 1, 0.6, 0.3); return g; }
function shoes() { const g = G(); for (let i = 0; i < 4; i++) { const o = shoe(); o.position.set(-0.45 + i * 0.3, 0, 0); o.rotation.y = 0.3 * Math.sin(i * 2); g.add(o); } return g; }
function winds() { const g = G(); g.userData.l = Array.from({ length: 8 }, () => { const m = cyl(0.012, 0.012, 1, WIND, 0, 0, 0, g); m.rotation.z = Math.PI / 2; return m; }); return g; }
function wind(o, lt, cx, cy, cz, sp = 3) { o.visible = true; o.userData.l.forEach((m, i) => { const a = (lt * sp + i / 8) % 1; m.position.set(cx + 2.4 - 4.8 * a, cy + 0.25 * ((i * 5) % 8) - 0.9, cz + 0.2 * Math.sin(i)); m.scale.set(1, 0.6 + 0.4 * (i % 3), 1); }); }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('jam', jam()); reg('pool', pool()); reg('stride', stride()); reg('goal', goal()); reg('fuji', fuji()); reg('konbini', konbini());
  reg('shoe1', shoe()); reg('shoes', shoes()); reg('winds', winds()); reg('dust', dust()); reg('dust2', dust());
}
const PROPS = ['jam', 'pool', 'stride', 'goal', 'fuji', 'konbini', 'shoe1', 'shoes', 'winds', 'dust', 'dust2'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, w = s.hero) { w.visible = true; w.rotation.order = 'YXZ'; w.position.set(x, y, z); w.rotation.set(0, ry, 0); w.scale.setScalar(1); return w.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
// a giant step: arc from x0 to x1 during [t0, t1], arms swing, lean forward
function leap(s, lt, x0, x1, z, t0, t1, h = 1.2, ry = 0.7, w = s.hero) { const e = ease(k(lt, t0, t1)); const air = lt > t0 && lt < t1;
  const u = heroAt(s, x0 + (x1 - x0) * e, h * Math.sin(Math.PI * e), z, ry, w);
  if (air) { w.rotation.x = 0.35; u.arm('L', 2.3, 0.3, 0.2); u.arm('R', -0.9, 0.3, 0.2); u.hand('L', 'pa'); u.hand('R', 'gu'); }
  else { u.arm('L', 0.3, 0.35, 0.2); u.arm('R', 0.3, 0.35, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); }
  return { u, e, air }; }
// landing dust at (x, z) after time t
function landDust(s, n, lt, t, x, z) { if (lt < t || lt > t + 1.4) return; const d = s.P[n]; d.visible = true; d.position.set(x, 0, z); puffs(d, lt - t, 1.6 * (1 - k(lt, t, t + 1.4)), 0.35, 1.1); }
const SCARED = { lid: 0, brow: -1, browY: 1, look: [0, 0.2], mouth: 'o', open: 1 };
const GRIN = { lid: 0.25, brow: 0.6, look: [0.2, 0.1], mouth: 'smile' };

// cold-open event (replayed in "juutai"): one step over the whole traffic jam; the wind blows the friend into the sky
function overJam(lt, s, t0, friend = true) {
  const J = s.P.jam; J.visible = true; J.position.set(0, 0, -0.55);
  const { u, air } = leap(s, lt, -1.5, 0.55, 0.35, t0, t0 + 0.9, 1.9, 0.75);
  u.face(air ? { lid: 0, brow: 0.8, look: [0.4, 0], mouth: 'o', open: 0.6 } : (lt < t0 ? { lid: 0.2, brow: 0.6, look: [0.5, 0], mouth: 'smile' } : GRIN));
  landDust(s, 'dust', lt, t0 + 0.9, 0.55, 0.35);
  const w = s.hero2;
  if (friend) { w.visible = true; w.rotation.order = 'YXZ'; const v = w.userData; const fe = k(lt, t0 + 0.55, t0 + 1.6) ** 0.7;
    w.position.set(1.35 + 2.0 * fe, 4.2 * Math.sin(Math.PI * 0.5 * fe), 0.2 - 0.8 * fe); w.rotation.set(0, -0.5 + 6 * fe, -0.6 * fe);
    if (fe <= 0) { v.arm('L', 0.4, 0.4, 0.2); v.arm('R', 1.3, 0.6, 1.0); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.6, brow: -0.6, look: [-0.6, 0], mouth: 'flat' }); }
    else { v.arm('L', 2.6, 0.9, 0.3); v.arm('R', 2.6, 0.9, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 1 }); }
    if (lt > t0 + 0.5 && lt < t0 + 1.6) wind(s.P.winds, lt, 1.6, 1.3, 0.1, 2.5); }
  return u;
}
const plan = [
  // 0) cold open: one step over the traffic jam -> friend blown away -> push in "…渋滞、関係ない♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.0, 2.4, 10.5], p1: [0.45, 1.48, 4.0], l0: [0.0, 1.3, 0], l1: [0.5, 1.42, 0.35], hold: 1.5, dur: 2.2 },
    shake: [[1.2, 0.08, 0.6]], lines: [[0.1, 1.2]],
    sfx: [[0.0, 'whoosh_swing', -11], [0.25, 'whoosh_gust', -10], [1.2, 'giant_step', -9], [1.25, 'comic_surprise', -11], [2.3, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: 'ひとまたぎ!!', x: 540, y: 560, rot: -6, color: RED, size: 92, dur: 1.0 },
      { t: 1.2, text: 'ズドン', x: 760, y: 1330, rot: 8, color: '#ffffff', size: 76, dur: 0.8 },
      { t: 2.2, text: '…渋滞、関係ない♪', x: 540, y: 1330, rot: -5, color: '#ffffff', size: 60, dur: 0.8 }],
    act(lt, s) { const u = overJam(lt, s, 0.08);
      if (lt > 1.8) { u.arm('R', 1.5, 0.6, 0.8); u.hand('R', 'choki'); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); u.face({ lid: 0.45, brow: 0.6, look: [0.1, 0.1], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.4, 'whoosh_swing', -12]],
    stamps: [{ t: 2.5, text: '10倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const { u } = leap(s, lt, -0.3, 0.3, 0.3, 2.4, 3.0, 0.4, 0.3); u.face(lt < 2.4 ? { lid: 0.3, brow: 0.5, look: [0.3, -0.3], mouth: 'smile' } : { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 }); } },
  // 2) normal: 70 cm
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#d6ecff', '#f4faff', '#3f7fe0'], show: [], hud: ['歩幅', '70cm'],
    cam: { p0: [0.2, 1.55, 4.8], p1: [0.2, 1.5, 4.5], l0: [0.1, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふつうの歩幅[約70cm]', y: 450, size: 82, border: CY, sub: '目安は身長×0.45〜0.5（横浜市資料）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.6; return lt > t0 ? [{ t: t0, text: '1秒に2歩（仮定）', x: 540, y: 1450, h: 90, bg: YEL }] : []; },
    act(lt, s) { const F = s.P.stride; F.visible = true; F.position.set(0, 0, 0.75);
      const u = heroAt(s, -0.1, 0.03 * Math.abs(Math.sin(lt * 5)), 0.15, 0.2); u.arm('L', 0.5 * Math.sin(lt * 5), 0.3, 0.2); u.arm('R', -0.5 * Math.sin(lt * 5), 0.3, 0.2);
      u.hand('L', 'gu'); u.hand('R', 'gu'); u.head.rotation.x = 0.25; u.face({ lid: 0.3, brow: 0.2, look: [0, -0.6], mouth: 'flat' }); } },
  // 3) 10x: 7 m, pool in 4 steps
  { sc: 'st', say: ['pool'], pre: 0.12, pal: ['#c8f2ff', '#effcff', '#1fa0d8'], show: [], hud: ['10倍', '7m'],
    cam: { p0: [0.0, 1.8, 7.0], p1: [0.0, 1.75, 6.6], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_swing', -12], [1.9, 'comic_boyon', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1歩[7m]', y: 450, size: 90, border: CY, sub: '70cm×10（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.pool + 1.9; return lt > t0 ? [{ t: t0, text: 'ふつう 36歩', x: 290, y: 1450, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 4歩', x: 770, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { const P = s.P.pool; P.visible = true; P.position.set(0, 0, -0.3);
      const p = (lt * 0.8) % 1; const { u } = leap(s, p, -0.5, 0.5, 0.75, 0.0, 1.0, 0.4, 0.8); u.face({ lid: 0, brow: 0.8, look: [0.3, -0.2], mouth: 'o', open: 0.6 }); } },
  // 4) 6000 steps = full marathon
  { sc: 'st', say: ['marathon'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['10倍', '42km'],
    cam: { p0: [0.2, 1.6, 5.6], p1: [0.2, 1.55, 5.2], l0: [0.1, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'end_kira', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '6000歩＝[42km]', y: 450, size: 88, border: CY, sub: '1日6000歩（仮定）×7m' }] : []; },
    tags(lt) { const t0 = this.lt.marathon + 1.4; return lt > t0 ? [{ t: t0, text: '毎日フルマラソン', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const Gl = s.P.goal; Gl.visible = true; Gl.position.set(0, 0, -0.4);
      const u = heroAt(s, 0, 0.03 * Math.abs(Math.sin(lt * 6)), 0.35, 0.1); u.arm('L', 2.6, 0.6, 0.2); u.arm('R', 2.6, 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.6, brow: 0.7, look: [0, 0.2], mouth: 'smile' }); } },
  // 5) 100x: 70 m, overtake a 40 km jam in 5 min (replay of the cold open)
  { sc: 'st', say: ['juutai'], pre: 0.12, pal: HOOK, show: [], hud: ['100倍', '70m'], hero2: true,
    cam: { p0: [0.0, 2.4, 10.4], p1: [0.0, 2.3, 10.0], l0: [0.0, 1.3, 0] },
    shake: [[1.6, 0.05, 0.5]], lines: [[0.7, 1.6]],
    sfx: [[0.3, 'text_pa', -10], [0.7, 'whoosh_gust', -11], [1.6, 'giant_step', -10], [1.7, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '渋滞40kmを[5分]', y: 450, size: 86, border: RED, sub: '1歩70m・1秒2歩（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.juutai + 2.2; return lt > t0 ? [{ t: t0, text: '帰省ラッシュの山（NEXCO予測）', x: 540, y: 1460, h: 80, bg: YEL }] : []; },
    stamps: [{ t: 0.8, text: 'ひとまたぎ!!', x: 760, y: 1080, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { overJam(lt, s, 0.7); } },
  // 6) 1000x: Tokyo -> Osaka in 6.5 min
  { sc: 'st', say: ['osaka'], pre: 0.12, pal: ['#ffe8c8', '#fff8ee', '#f08a24'], show: [], hud: ['1000倍', '700m'], hudColor: YEL,
    cam: { p0: [0.0, 1.8, 7.2], p1: [0.0, 1.75, 6.8], l0: [0.0, 1.3, 0] },
    lines: [[0.6, 2.4]],
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_slide', -12], [1.8, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '東京→大阪[6分半]', y: 450, size: 84, border: RED, sub: '552.6km（新幹線の営業キロ）÷700m' }] : []; },
    tags(lt) { const t0 = this.lt.osaka + 1.8; return lt > t0 ? [{ t: t0, text: '富士山もひとまたぎ', x: 540, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { const Fj = s.P.fuji; Fj.visible = true; Fj.position.set(0.2, 0, -1.6);
      const p = (lt * 0.6) % 1; const { u } = leap(s, p, -0.45, 0.45, 0.4, 0.0, 1.0, 0.5, 0.8); u.face({ lid: 0.3, brow: 0.8, look: [0.3, -0.3], mouth: 'smile' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.arm('L', 1.4, 0.5, 1.2); u.arm('R', 1.4, 0.5, 1.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(SCARED); } },
  // 8) 840 kg of wind
  { sc: 'st', say: ['kaze'], pre: 0.12, pal: ['#d9dde8', '#f3f5fa', '#5a6fa0'], show: [], hud: ['100倍', '時速500km'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.5], p1: [0.1, 1.55, 5.2], l0: [0.1, 1.2, 0] },
    shake: [[0.4, 0.02, 2.4]],
    sfx: [[0.1, 'amb_wind', -13], [0.3, 'text_pa', -10], [1.8, 'whoosh_gust', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '体に[840kg]の風', y: 450, size: 86, border: RED, sub: '秒速140m・正面0.7㎡（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.kaze + 2.2; return lt > t0 ? [{ t: t0, text: '前に進めない', x: 540, y: 1460, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.8, text: 'ブオォォ', x: 800, y: 1120, rot: 8, color: RED, size: 70, dur: 1.4 }],
    act(lt, s) { const u = heroAt(s, 0.1, 0, 0.35, 0.25); s.hero.rotation.x = 0.4; wind(s.P.winds, lt, 0.1, 1.3, 0.9, 2.2);
      u.arm('L', 1.5, 0.2, 1.4); u.arm('R', 1.5, 0.2, 1.4); u.hand('L', 'gu'); u.hand('R', 'gu'); u.head.rotation.z = 0.05 * Math.sin(lt * 20);
      u.face({ lid: 0.8, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.7 }); } },
  // 9) can't stop at the convenience store
  { sc: 'st', say: ['konbini'], pre: 0.12, pal: ['#d8f0c8', '#f6fff0', '#3fae4a'], show: [], hud: ['1000倍', '1歩700m'], hudColor: RED,
    cam: { p0: [0.0, 1.9, 7.6], p1: [0.0, 1.85, 7.2], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_slide', -12], [1.9, 'comic_stupid', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'コンビニを[通りすぎる]', y: 450, size: 80, border: RED, sub: '家から数百mでも1歩700m（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.konbini + 1.9; return lt > t0 ? [{ t: t0, text: 'おでん、買えない', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.6, text: 'あっ…', x: 800, y: 1080, rot: 8, color: '#ffffff', size: 70, dur: 1.2 }],
    act(lt, s) { const Kb = s.P.konbini; Kb.visible = true; Kb.position.set(-0.6, 0, -1.0);
      const { u, air } = leap(s, lt, -1.2, 0.35, 0.4, 0.7, 1.6, 1.0, 0.9);
      if (!air && lt > 1.6) { s.hero.rotation.y = -0.4; u.arm('R', 1.6, 0.8, 0.2); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 0.8 }); }
      else u.face({ lid: 0.3, brow: 0.6, look: [0.3, 0], mouth: 'smile' }); landDust(s, 'dust', lt, 1.6, 0.35, 0.4); } },
  // 10) 4 pairs of shoes a day
  { sc: 'st', say: ['kutsu'], pre: 0.12, pal: ['#ffd6e4', '#fff2f7', '#e2467c'], show: [], hud: ['1000倍', '靴4足/日'], hudColor: RED,
    cam: { p0: [0.1, 1.55, 4.6], p1: [0.1, 1.5, 4.3], l0: [0.1, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '靴が[1日4足]', y: 450, size: 88, border: RED, sub: '1日4200km・靴1足1000km（仮定）' }] : []; },
    stamps: [{ t: 1.2, text: 'ボロッ', x: 800, y: 1100, rot: 8, color: '#ffffff', size: 70, dur: 1.2 }],
    act(lt, s) { const Sh = s.P.shoes; Sh.visible = true; Sh.position.set(0.1, 0, 0.9);
      const u = heroAt(s, -0.1, 0, 0.3, 0.15); const p = facePt(s, 0.25, -0.5, 0.42); u.reach('R', p); u.hand('R', 'pa');
      const o = s.P.shoe1; o.visible = true; o.position.copy(p).add(V(0, 0.03, 0.03)); o.rotation.set(0.3, 0.4, 0.2 * Math.sin(lt * 4));
      u.arm('L', 1.3, 0.5, 1.2); u.hand('L', 'pa'); u.face({ lid: 0.5, brow: -1, browY: 1, look: [0.3, -0.2], mouth: 'flat' }); } },
  // 11) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0c0', '#f2fff0', '#3fae4a'], show: [], hud: ['1000倍', '1日4200km'], hudColor: RED,
    cam: { p0: [0.0, 1.7, 6.2], p1: [0.0, 1.65, 5.8], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'end_kira', -13], [2.4, 'whoosh_slide', -12], [3.5, 'comic_stupid', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 1.8; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：渋滞と無縁', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：散歩で日本を出る', x: 540, y: 595, h: 80, bg: RED, fg: '#ffffff' }); return r; },
    note: '1日4200km・日本列島 約3000km（仮定）',
    act(lt, s) { if (lt < 1.8) { const u = heroAt(s, 0.0, 0, 0.5, 0.2); u.arm('R', 1.5, 0.6, 0.8); u.hand('R', 'choki'); u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa'); u.face(GRIN); }
      else { const p = (lt * 0.7) % 1; const { u } = leap(s, p, -0.65, 0.05, 0.5, 0.0, 1.0, 0.35, 0.8); u.face(SCARED); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 800, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 800, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1497, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); u.arm('L', 0.5 * Math.sin(lt * 4), 0.3, 0.2); u.arm('R', 1.5, 0.6, 0.8); u.hand('R', 'choki'); u.hand('L', 'gu');
      u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero.rotation.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[歩幅]が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['歩幅', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
