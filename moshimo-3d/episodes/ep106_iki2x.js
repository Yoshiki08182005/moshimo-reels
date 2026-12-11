// ep106_iki2x (pop / arm A1 体の動作が倍々): もしも白い息が吐くたびに2倍大きくなったら？
// 型は sp_geppu2x / ep104。台本・数字・小道具は自作。
// 前提（試算・仮定）: 1回の息 0.5L（成人安静時の1回換気量 約500mL）、呼吸 1分16回。n回目 = 0.5L × 2^(n-1)
//   5回目 8L（2Lペットボトル4本）/ 10回目 256L ＞ お風呂1杯 約200L / 17回目 32.8m³ ＞ 6畳の部屋 約23m³（9.7m²×2.4m）
//   21回目 524m³ ＞ 25mプール 約400m³（仮定）/ 33回目 215万m³ ＝ 東京ドーム(124万m³)の1.7杯、33÷16＝2.1分
//   落とし穴: 肺の容量 約6L（仮定）＜ 5回目8L / 閉め切った6畳で 吐いた合計511L×CO2 4%（仮定）→ +880ppm＋外気400 ≒ 1,280ppm ＞ 1,000ppm（建築物衛生法の基準）
//   45回目 88億m³ ÷ 東京23区 627km² ＝ 14m、45÷16 ＝ 2.8分
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep106_iki2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#8cc6ff', '#eef6ff', '#ff5a4f'];
const WM = M('#ffffff', 0.95);
// fixed pseudo-random blob layout (unit sphere)
const BLOB = Array.from({ length: 16 }, (_, i) => { const a = i * 2.39996, y = 1 - (i + 0.5) / 8; const r = Math.sqrt(Math.max(0, 1 - y * y));
  return [Math.cos(a) * r * 0.7, y * 0.45, Math.sin(a) * r * 0.5, 0.42 + (i % 4) * 0.06]; });

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  for (const n of ['c1', 'c2']) { const g = G(); g.userData.items = []; for (let i = 0; i < 22; i++) g.userData.items.push(sph(1, WM, 0, 0, 0, g)); reg(n, g); }
  { const g = G(); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.17; cyl(0.07, 0.07, 0.5, M('#bfe6ff', 0.2), x, 0.25, 0, g); cyl(0.071, 0.071, 0.12, M('#ff6a4a', 0.5), x, 0.3, 0, g); cyl(0.03, 0.05, 0.08, M('#bfe6ff', 0.2), x, 0.54, 0, g); cyl(0.032, 0.032, 0.04, M('#3f7fe0', 0.5), x, 0.6, 0, g); } reg('bottles', g); }
  { const g = G(); rbox(1.3, 0.55, 0.75, 0.12, '#ffffff', 0, 0.3, 0, g); rbox(1.12, 0.05, 0.58, 0.03, M('#5ec8f0', 0.15), 0, 0.53, 0, g); cyl(0.04, 0.04, 0.2, '#c0c6cc', -0.5, 0.65, -0.3, g); reg('tub', g); }
  { const g = G(); rbox(4.2, 0.08, 3.2, 0.02, '#d8a86a', 0, 0.0, 0, g); rbox(4.2, 2.6, 0.1, 0.02, '#f3ead8', 0, 1.3, -1.6, g); rbox(0.1, 2.6, 3.2, 0.02, '#ece0c8', -2.1, 1.3, 0, g);
    rbox(1.2, 0.9, 0.05, 0.02, '#9fd8ff', 0.8, 1.6, -1.53, g); rbox(1.3, 0.06, 0.08, 0.02, '#ffffff', 0.8, 1.6, -1.5, g); rbox(0.06, 1.0, 0.08, 0.02, '#ffffff', 0.8, 1.6, -1.5, g); reg('room', g); }
  { const g = G(); rbox(4.6, 0.3, 2.2, 0.06, '#ffffff', 0, 0.15, 0, g); rbox(4.3, 0.05, 1.9, 0.02, M('#36a9ef', 0.15), 0, 0.29, 0, g);
    for (let i = 0; i < 5; i++) rbox(4.2, 0.02, 0.03, 0.01, i % 2 ? '#ff5a4f' : '#ffffff', 0, 0.32, -0.76 + i * 0.38, g); reg('pool', g); }
  { const g = G(); sph(1.6, '#f4f6f8', 0, 0, 0, g, 1, 0.42, 1); cyl(1.62, 1.66, 0.35, '#9aa3ad', 0, 0.0, 0, g); reg('dome', g); }
  { const g = G(); const C = ['#7d8ea8', '#a7b4c8', '#5f6f8a', '#c2b59b', '#8fa0b8'];
    for (let i = 0; i < 18; i++) { const x = -3.6 + (i % 6) * 1.45 + (i % 2) * 0.2, z = -2.6 + Math.floor(i / 6) * 1.3, h = 0.8 + ((i * 7) % 5) * 0.45; rbox(0.8, h, 0.8, 0.04, C[i % 5], x, h / 2, z, g); }
    rbox(0.9, 2.6, 0.9, 0.04, '#5a6a88', -0.2, 1.3, 0.6, g);
    for (let i = 0; i < 3; i++) rbox(0.95, 0.32, 0.36, 0.08, i ? '#ffffff' : '#ffd23a', 1.2 + i * 1.0, 0.2, 1.4, g);
    reg('city', g); }
  { const g = G(); rbox(9, 0.1, 6, 0.05, M('#f2f4f8', 0.95), 0, 0, 0, g); reg('fog', g); }
  { const g = G(); rbox(0.42, 0.3, 0.12, 0.05, '#ffffff', 0, 0, 0, g); rbox(0.34, 0.16, 0.02, 0.02, '#ff5a4f', 0, 0.02, 0.065, g); reg('meter', g); }
}
const PROPS = ['c1', 'c2', 'bottles', 'tub', 'room', 'pool', 'dome', 'city', 'fog', 'meter'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const mouth = (s, w = s.hero) => facePt(s, 0, -0.2, 0.4, w);
// breath cloud: a short trail from the mouth, then a lumpy blob of radius R at c
function puff(s, name, from, c, R, lt) { const g = s.P[name]; g.visible = R > 0.005; const it = g.userData.items;
  for (let i = 0; i < 6; i++) { const f = (i + 1) / 7; const p = from.clone().lerp(c, f * 0.75); const r = Math.min(R * 0.35, 0.03 + f * R * 0.3);
    it[i].position.copy(p).add(V(0, Math.sin(lt * 5 + i) * 0.01, 0)); it[i].scale.setScalar(r); it[i].visible = R > 0.02; }
  BLOB.forEach(([x, y, z, r], j) => { const m = it[6 + j]; const b = 1 + 0.06 * Math.sin(lt * 3 + j); m.position.set(c.x + x * R, c.y + y * R, c.z + z * R); m.scale.setScalar(R * r * b); m.visible = true; }); }
const grow = (lt, t0, d, r0, r1) => r0 + (r1 - r0) * ease(k(lt, t0, t0 + d));
function friendFly(s, lt, t0, x0 = 1.3) { const w = s.hero2; w.visible = true; const fe2 = k(lt, t0 + 0.1, t0 + 1.0); const v = w.userData;
  w.position.set(x0 + 2.0 * fe2, 8 * fe2 * fe2 + 2.5 * fe2, 0.4); w.rotation.set(0, -0.5, -fe2 * 6);
  v.arm('L', lt > t0 ? 2.6 : 0.3, 0.5, 0.3); v.arm('R', lt > t0 ? 2.6 : 0.3, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
  v.face(lt > t0 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.5], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.3, look: [-0.6, -0.1], mouth: 'smile' }); }
// small cold breath in front of the face, repeating every per seconds
function smallPuff(s, lt, per = 1.4, R = 0.13, name = 'c2') { const m = mouth(s); const f = (lt % per) / per; puff(s, name, m, m.clone().add(V(0.16 + 0.25 * f, 0.05 + 0.12 * f, 0.15)), R * Math.sin(Math.PI * Math.min(1, f * 1.4)), lt); }
const blow = (u, o = 0.5) => { u.face({ lid: 0.3, brow: 0.3, look: [0.4, 0], mouth: 'o', open: o }); };

const plan = [
  // 0) cold open: one "haa" -> a giant cloud blasts the friend into the sky -> push in on the face "…ふぅ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.3, 2.3, 9.8], p1: [-0.45, 1.4, 3.1], l0: [0.6, 2.2, 0], l1: [-0.5, 1.32, 0], hold: 1.3, dur: 1.3 },
    shake: [[0.15, 0.07, 0.5]], lines: [[0.15, 0.7]],
    sfx: [[0.0, 'whoosh_gust', -10], [0.15, 'impact_doon', -11], [0.18, 'comic_boyon', -10], [0.5, 'whoosh_swing', -13], [2.2, 'comic_pico', -11]],
    stamps: [{ t: 0.12, text: 'ブワァッ!!', x: 600, y: 1300, rot: -6, color: YEL, size: 92, dur: 1.0 },
      { t: 0.7, text: 'ひゅ〜ん', x: 820, y: 520, rot: 8, color: '#ffffff', size: 60, dur: 0.8 },
      { t: 2.15, text: '…ふぅ♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 64, dur: 0.85 }],
    act(lt, s) { const u = heroAt(s, -0.5, 0, 0, 0.15); const t0 = 0.15; const m = mouth(s);
      if (lt < 1.6) { const R = grow(lt, t0 - 0.1, 0.35, 0.05, 1.6); puff(s, 'c1', m, V(1.9, 1.5 + 1.2 * k(lt, 0.5, 1.6), -1.4), R, lt);
        u.arm('L', 1.3, 0.7, 0.4); u.arm('R', 1.3, 0.7, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.x = -0.12 * k(lt, 0.1, 0.3);
        u.face(lt < t0 ? { lid: 0, brow: 0.3, look: [0.3, 0], mouth: 'o', open: 0.9 } : { lid: 0, brow: -1, browY: 1, look: [0.5, 0.6], mouth: 'o', open: 0.6 }); }
      else { smallPuff(s, lt - 1.9, 1.3, 0.11); u.arm('L', 0.9, 0.3, 1.6); u.arm('R', 0.9, 0.3, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
        u.face({ lid: lt > 2.1 ? 0.75 : 0.3, brow: 0.6, look: [0, 0], mouth: 'o', open: 0.25 }); u.head.rotation.z = 0.12 * ease(k(lt, 2.0, 2.4)); }
      friendFly(s, lt, t0 + 0.05, 0.9); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf8a', '#fff4e2', '#3f6fd8'], show: [],
    cam: { p0: [0.1, 1.55, 4.6], p1: [0.1, 1.5, 4.3], l0: [0.0, 1.25, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 76, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0, 0.1); smallPuff(s, lt, 1.2, lt > 2.2 ? 0.22 : 0.13);
      u.arm('L', 0.9, 0.3, 1.6); u.arm('R', 0.9, 0.3, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.3, 0.2], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.5, look: [0.3, -0.1], mouth: 'o', open: 0.4 }); } },
  // 2) 1st: 0.5 L
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#bfe3ff', '#f2f9ff', '#ff8a3a'], show: [], hud: ['白い息', '0.5L'],
    cam: { p0: [0.5, 1.45, 3.9], p1: [0.45, 1.42, 3.6], l0: [0.1, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_slide', -14], [2.2, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1回目 [0.5L]', y: 450, size: 84, border: CY, sub: '安静時の1回換気量 約500mL' }] : []; },
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: 'ふつうのひと息', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0, -0.1); const m = mouth(s); puff(s, 'c1', m, m.clone().add(V(0.32, 0.08, 0.2)), grow(lt, 0.4, 0.6, 0, 0.14), lt);
      u.reach('R', m.clone().add(V(0.25, -0.15, 0.25))); u.hand('R', 'choki'); u.arm('L', 0.4, 0.5, 0.3); u.hand('L', 'pa');
      u.face(lt > 1.8 ? { lid: 0.7, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.3, brow: 0.3, look: [0.4, 0], mouth: 'o', open: 0.5 }); } },
  // 3) 5th: 8 L = four PET bottles
  { sc: 'st', say: ['b5'], pre: 0.12, pal: ['#b8e6a0', '#f2fbe9', '#ff8a3a'], show: [], hud: ['5回目', '8L'], hudColor: YEL,
    cam: { p0: [0.1, 1.5, 5.0], p1: [0.1, 1.45, 4.7], l0: [0.1, 1.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_gust', -13], [2.2, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '5回目 [8L]', y: 450, size: 84, border: YEL, sub: '0.5L×2×2×2×2（試算）' }] : []; },
    tags(lt) { const t0 = 1.9; return lt > t0 ? [{ t: t0, text: '2Lペットボトル4本分', x: 540, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.45, 0, 0, 0.35); const m = mouth(s); const b = s.P.bottles; b.visible = true; b.position.set(0.65, 0, 0.3);
      puff(s, 'c1', m, V(0.62, 1.35, 0.35), grow(lt, 0.7, 0.5, 0, 0.42), lt);
      u.arm('L', 0.4, 0.5, 0.3); u.hand('L', 'pa'); u.reach('R', V(0.2, 1.0, 0.5)); u.hand('R', 'pa');
      u.face(lt > 1.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.6, 0.1], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.3, look: [0.4, 0], mouth: 'o', open: 0.7 }); } },
  // 4) 10th: 256 L > a bathtub
  { sc: 'st', say: ['b10'], pre: 0.12, pal: ['#a8e0f0', '#eefaff', '#ff5a4f'], show: [], hud: ['10回目', '256L'], hudColor: YEL,
    cam: { p0: [0.0, 1.9, 6.8], p1: [0.0, 1.85, 6.4], l0: [0.05, 1.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_gust', -12], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '10回目 [256L]', y: 430, size: 84, border: YEL, sub: 'お風呂1杯は約200L' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: 'お風呂からあふれる', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.6, 0, 0.3, 0.4); const m = mouth(s); const t = s.P.tub; t.visible = true; t.position.set(0.7, 0, 0.1);
      puff(s, 'c1', m, V(0.7, 1.05, -0.35), grow(lt, 0.7, 0.8, 0, 0.62), lt);
      u.arm('L', 1.2, 0.6, 0.3); u.hand('L', 'pa'); u.reach('R', V(0.0, 1.05, 0.5)); u.hand('R', 'pa');
      u.face(lt > 1.5 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.3, look: [0.4, 0], mouth: 'o', open: 0.7 }); } },
  // 5) 17th: a 6-tatami room filled white
  { sc: 'st', say: ['b17'], pre: 0.12, pal: ['#ffd8a8', '#fff3e2', '#3f6fd8'], show: [], hud: ['17回目', '33m³'], hudColor: YEL,
    cam: { p0: [0.2, 1.7, 5.6], p1: [0.2, 1.65, 5.2], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_gust', -11], [2.2, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '17回目 [33m³]', y: 430, size: 84, border: YEL, sub: '6畳の部屋は約23m³' }] : []; },
    stamps: [{ t: 1.3, text: 'まっ白!', x: 760, y: 1250, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const r = s.P.room; r.visible = true; r.position.set(0, 0, -0.4); const u = heroAt(s, -0.2, 0, 0.6, 0.1); const m = mouth(s);
      const R = grow(lt, 0.5, 1.0, 0, 2.0); puff(s, 'c1', m, V(0.4, 1.4, -1.2), R, lt); puff(s, 'c2', m, V(-1.3, 1.2, -0.8), R * 0.8, lt);
      u.arm('L', 2.5, 0.6, 0.2); u.arm('R', 2.5, 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.3 ? { lid: 0, brow: -1, browY: 1, look: [-0.3, 0.3], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.3, look: [0.4, 0], mouth: 'o', open: 0.7 }); } },
  // 7) 33rd: bigger than Tokyo Dome, only ~2 minutes in
  { sc: 'st', say: ['b33'], pre: 0.12, pal: ['#ffc8d8', '#fff0f4', '#3f6fd8'], show: [], hud: ['33回目', '215万m³'], hudColor: YEL,
    cam: { p0: [0.1, 2.4, 7.8], p1: [0.1, 2.35, 7.4], l0: [0.1, 1.7, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_gust', -11], [2.4, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '東京ドーム [1.7杯]', y: 430, size: 80, border: YEL, sub: '東京ドームは124万m³' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: 'まだ 2分ちょっと', x: 540, y: 1450, h: 100, bg: CY }] : []; },
    act(lt, s) { const d = s.P.dome; d.visible = true; d.position.set(0.7, 0, -1.2); const u = heroAt(s, -0.8, 0, 1.0, 0.4, 0.75); const m = mouth(s);
      puff(s, 'c1', m, V(1.3, 2.9, -2.8), grow(lt, 0.7, 1.0, 0, 2.0), lt);
      u.arm('L', 2.5, 0.6, 0.2); u.arm('R', 2.5, 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 2.3 ? { lid: 0.5, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0, brow: -1, browY: 1, look: [0.5, 0.5], mouth: 'o', open: 0.8 }); } },
  // 8) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); smallPuff(s, lt, 1.0, 0.1);
      u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 9) lungs can't hold 8 L: hero puffs up like a balloon
  { sc: 'st', say: ['lung'], pre: 0.12, pal: ['#ffb0a0', '#fff0ea', '#ff5a4f'], show: [], hud: ['肺', '約6L'], hudColor: RED,
    cam: { p0: [0.2, 1.5, 4.4], p1: [0.2, 1.45, 4.0], l0: [0.05, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.7, 'comic_boyon', -11], [1.7, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '吸う量 [8L] > 肺 [6L]', y: 430, size: 76, border: RED, sub: '肺の容量 約6Lは仮定（試算）' }] : []; },
    stamps: [{ t: 1.2, text: 'パンパン!', x: 780, y: 1250, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); const e = ease(k(lt, 0.5, 1.3)); u.body.scale.set(1 + 0.3 * e, 1 + 0.04 * e, 1 + 0.3 * e);
      u.arm('L', 1.0, 1.3 * e + 0.3, 0.2); u.arm('R', 1.0, 1.3 * e + 0.3, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(e > 0.5 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.2], mouth: 'flat' } : { lid: 0.2, brow: 0.2, look: [0, 0.3], mouth: 'o', open: 0.8 }); } },
  // 10) closed room: CO2 above the ventilation standard by the 10th breath
  { sc: 'st', say: ['co2'], pre: 0.12, pal: ['#c9b8ff', '#f3eeff', '#ff5a4f'], show: [], hud: ['二酸化炭素', '1,280ppm'], hudColor: RED,
    cam: { p0: [0.3, 1.6, 5.0], p1: [0.3, 1.55, 4.6], l0: [0.1, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'whoosh_slide', -13], [2.6, 'comic_shock2', -12], [3.4, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '10回目 [1,280ppm]', y: 430, size: 80, border: RED, sub: '6畳・吐く息のCO2 4%は仮定（試算）' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: '基準1,000ppm 超え', x: 540, y: 1330, h: 100, bg: YEL }, { t: t0 + 0.6, text: '建築物衛生法の基準', x: 540, y: 1450, h: 72, bg: '#ffffff' }] : []; },
    act(lt, s) { const r = s.P.room; r.visible = true; r.position.set(0.3, 0, -0.6); const me = s.P.meter; me.visible = true; me.position.set(-1.0, 1.65, -1.95);
      const u = heroAt(s, 0.1, 0, 0.5, -0.15); const m = mouth(s); puff(s, 'c1', m, V(0.9, 1.5, -0.6), grow(lt, 0.5, 1.2, 0, 0.75), lt);
      u.reach('R', V(0.6, 1.4, 0.6)); u.hand('R', 'pa'); u.arm('L', 0.8, 0.4, 1.4); u.hand('L', 'pa'); u.head.rotation.z = 0.12 * Math.sin(lt * 2.5) * k(lt, 2.4, 3.0);
      u.face(lt > 2.4 ? { lid: 0.65, brow: -1, browY: 1, look: [Math.sin(lt * 4) * 0.4, Math.cos(lt * 4) * 0.3], mouth: 'o', open: 0.3 } : { lid: 0.3, brow: 0.2, look: [-0.6, 0.3], mouth: 'o', open: 0.5 }); } },
  // 11) 45th: Tokyo's 23 wards under 14 m of fog, trains and planes stop
  { sc: 'st', say: ['fog'], pre: 0.12, pal: ['#22305e', '#33447a', YEL], show: [], hud: ['45回目', '霧14m'], hudColor: RED,
    cam: { p0: [0.3, 3.4, 7.6], p1: [0.3, 3.3, 7.0], l0: [0.0, 2.55, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_gust', -11], [3.6, 'comic_shock2', -12], [5.0, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '23区が [霧14m]', y: 430, size: 84, border: RED, sub: '88億m³÷627km²（試算）・3分で' }] : []; },
    tags(lt) { const t0 = this.lt.fog + 3.6; return lt > t0 ? [{ t: t0, text: '電車ストップ', x: 310, y: 1440, h: 92, bg: YEL }, { t: t0 + 0.4, text: '飛行機も欠航', x: 770, y: 1440, h: 92, bg: CY }] : []; },
    act(lt, s) { const c = s.P.city; c.visible = true; const f = s.P.fog; f.visible = true; f.position.set(0, 0.2 + 1.15 * ease(k(lt, 0.6, 3.0)), 0);
      const u = heroAt(s, -0.2, 2.65, 0.6, 0.2, 0.6); smallPuff(s, lt, 1.1, 0.1);
      u.arm('L', 2.5, 0.6, 0.2); u.hand('L', 'pa'); u.arm('R', 1.2, 0.3, 1.5); u.hand('R', 'pa');
      u.face(lt > 3.6 ? { lid: 0.6, brow: -1, browY: 1, look: [0.3, -0.4], mouth: 'flat' } : { lid: 0, brow: -0.8, browY: 1, look: [0.4, -0.5], mouth: 'o', open: 0.6 }); } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.7, 5.6], p1: [0.05, 1.65, 5.3], l0: [0.1, 1.45, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); smallPuff(s, lt, 1.3, 0.14);
      u.arm('L', 0.9, 0.3, 1.6); u.arm('R', 0.9, 0.3, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[白い息]が 吐くたびに', '[2倍]大きくなったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['白い息', '×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
