// ep85_ramen2x (pop / arm A2 食べる・飲む量が倍々): もしもラーメンを食べる量が毎日2倍になったら？
// 型は sp_geppu2x / ep81。台本・数字・小道具は自作。
// 前提（試算）: n日目 = 2^(n-1)杯。1杯 = 麺1玉（生120g）・スープ400mL・約500kcal・800円・食べるのに10分（すべて仮定）
//   麺の長さ: 生120g ÷ 密度1.3 ÷ 断面1.3mm角 ≒ 55m → 約50m/杯
//   4日目 8杯 → 麺400m ＞ 東京タワー333m / 6日目 32杯 → 16,000kcal ＝ 大人2,400kcal/日の6.7日分
//   8日目 128杯 → 麺6.4km ＝ 富士山3,776mの1.7倍 / 8日目 128杯×800円 = 10.2万円
//   2日目 スープを全部飲むと 4.8g×2 = 9.6g（しょうゆラーメンのスープ1杯4.8g：千葉県資料 2020）
//     ＞ 食塩の目標量 成人男性7.5g未満（日本人の食事摂取基準2025年版・厚生労働省）
//   7日目 64杯×10分 = 640分 = 10時間40分 / 10日目 512杯 → スープ205L ≒ 家庭のお風呂1杯（約200L）
import { run, THREE, V, clamp, ease, canvasTex } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep85_ramen2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)', NOO = '#f3d36b';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ff9f5a', '#fff0e0', '#3f6fd8'];
const NB = 34, TOP = 0.7, BR = 0.17, UP = new THREE.Vector3(0, 1, 0);
const tor = (r, t, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 24), M(m, 0.45)); o.castShadow = true; o.position.set(x, y, z); o.rotation.x = Math.PI / 2; p.add(o); return o; };
// a ramen bowl of radius r (height ~0.9r): white bowl, red band, soup, noodles, naruto, chashu, egg, nori
function bowl(r, p) {
  const g = G(), h = r * 0.9;
  cyl(r, r * 0.55, h * 0.92, M('#ffffff', 0.35), 0, h * 0.46, 0, g);
  cyl(r * 1.004, r * 0.95, h * 0.14, M('#d8433a', 0.5), 0, h * 0.74, 0, g);
  tor(r * 0.96, r * 0.045, '#ffffff', 0, h * 0.93, 0, g);
  cyl(r * 0.93, r * 0.93, h * 0.02, M('#c9853a', 0.25), 0, h * 0.93, 0, g);
  for (const [x, z] of [[-0.25, -0.2], [0.1, -0.35], [-0.05, 0.05]]) tor(r * 0.22, r * 0.05, NOO, x * r, h * 0.95, z * r, g);
  cyl(r * 0.2, r * 0.2, h * 0.05, '#ffffff', r * 0.4, h * 0.97, r * 0.25, g); cyl(r * 0.09, r * 0.09, h * 0.055, '#ff7fa6', r * 0.4, h * 0.975, r * 0.25, g);
  cyl(r * 0.28, r * 0.28, h * 0.06, '#c7835e', -r * 0.4, h * 0.97, r * 0.2, g);
  sph(r * 0.17, '#fff8e8', r * 0.05, h * 0.97, r * 0.5, g, 1, 0.55, 1.2); sph(r * 0.09, '#ffa21f', r * 0.05, h * 1.0, r * 0.5, g, 1, 0.5, 1);
  const n = rbox(r * 0.5, r * 0.6, r * 0.03, r * 0.01, '#1f3a2a', r * 0.1, h * 1.15, -r * 0.72, g); n.rotation.x = -0.25;
  if (p) p.add(g); return g;
}

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  { const g = G(); rbox(1.7, 0.06, 0.8, 0.02, '#e3b877', 0, TOP - 0.03, 0, g); for (const [x, z] of [[-0.75, -0.32], [0.75, -0.32], [-0.75, 0.32], [0.75, 0.32]]) cyl(0.035, 0.035, TOP - 0.06, '#b8844a', x, (TOP - 0.06) / 2, z, g); reg('table', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < NB; i++) g.userData.items.push(bowl(BR, g)); reg('bw', g); }
  reg('b1', bowl(BR)); reg('b2', bowl(BR));
  reg('big', bowl(1.15));
  // splash droplets
  { const g = G(); g.userData.items = []; for (let i = 0; i < 28; i++) g.userData.items.push(sph(0.06 + (i % 3) * 0.025, M(i % 4 ? '#d99a4a' : NOO, 0.3), 0, 0, 0, g)); reg('splash', g); }
  // toppings on the head: noodles + naruto
  { const g = G(); for (const [x, z, ry] of [[-0.1, 0, 0], [0.1, 0.05, 1], [0, -0.08, 2]]) { const t = tor(0.1, 0.022, NOO, x, 0, z, g); t.rotation.z = ry; }
    cyl(0.08, 0.08, 0.025, '#ffffff', 0.04, 0.04, 0.06, g); cyl(0.035, 0.035, 0.03, '#ff7fa6', 0.04, 0.045, 0.06, g); reg('top', g); }
  // straight noodle strands (stretched between two points every frame)
  { const g = G(); g.userData.items = [0, 1, 2].map(() => cyl(0.012, 0.012, 1, M(NOO, 0.45), 0, 0, 0, g)); reg('men', g); }
  // a wavy noodle tower into the sky (8 m)
  { const pts = []; for (let i = 0; i <= 80; i++) pts.push(V(Math.sin(i * 0.9) * 0.05, i * 0.1, Math.cos(i * 0.7) * 0.04));
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.03, 6), M(NOO, 0.45)); m.castShadow = true; reg('sky', m); }
  // coins
  { const g = G(); g.userData.items = []; for (let i = 0; i < 18; i++) g.userData.items.push(cyl(0.1, 0.1, 0.025, M('#f2c230', 0.3), 0, 0, 0, g)); reg('coins', g); }
  // salt shaker
  { const g = G(); cyl(0.07, 0.08, 0.22, M('#eef4ff', 0.2), 0, 0.11, 0, g); cyl(0.072, 0.072, 0.06, '#c0c6d0', 0, 0.25, 0, g); reg('salt', g); }
}

function heroAt(s, x = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, 0, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
function strand(m, a, b) { const d = b.clone().sub(a), L = Math.max(0.001, d.length()); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(UP, d.normalize()); }
function noodle(s, a, b) { const g = s.P.men; g.visible = true; g.position.set(0, 0, 0); g.userData.items.forEach((m, i) => strand(m, a.clone().add(V((i - 1) * 0.02, 0, 0)), b.clone().add(V((i - 1) * 0.015, 0, 0)))); }
// hero standing behind the table at x
function tbl(s, x = 0) { const t = s.P.table; t.visible = true; t.position.set(x, 0, 0.25); return heroAt(s, x, -0.3); }
// n bowls on the table centred at x0 (n<=8: one layer in the middle; more: 8 stacks on both sides, keeping the face clear)
function lay(s, n, x0 = 0, ap = 1) { const g = s.P.bw; g.visible = true; g.position.set(x0, TOP, 0.25);
  g.userData.items.forEach(m => m.visible = false);
  for (let i = 0; i < Math.min(n, NB); i++) { const m = g.userData.items[i]; let x, y, z;
    if (n <= 8) { const row = Math.floor(i / 4), c = i % 4, cnt = Math.min(4, n - row * 4); x = (c - (cnt - 1) / 2) * 0.37; y = 0; z = row ? -0.12 : 0.2; }
    else { const st = i % 8, lv = Math.floor(i / 8); x = [-0.66, -0.3, 0.3, 0.66][st % 4]; z = st < 4 ? 0.2 : -0.14; y = lv * 0.145; if (z < 0) x *= 1.0; }
    const e = ease(k(ap * n, i, i + 1)); m.visible = e > 0; m.position.set(x, y + (1 - e) * 0.8, z); m.rotation.set(0, i * 0.7, 0); }
}
// the big bowl with the hero sitting in the soup
function inBig(s, drop = 1) { const b = s.P.big; b.visible = true; b.position.set(0, 0, 0); b.rotation.set(0, Math.PI / 2, 0); const h = heroAt(s, 0, 0); s.hero.position.y = 0.0 + 3.6 * (1 - drop * drop); return h; }
function splash(s, lt, t0) { const g = s.P.splash; const u = lt - t0; g.visible = u > 0 && u < 1.6; g.position.set(0, 0.95, 0);
  g.userData.items.forEach((d, i) => { const a = i * 2.39996, sp = 1.4 + (i % 5) * 0.35, vy = 3.2 + (i % 4) * 0.7; d.position.set(Math.cos(a) * sp * u, vy * u - 4.9 * u * u, Math.sin(a) * sp * u * 0.6 + 0.2); d.visible = d.position.y > -0.9; }); }
function topping(s, on) { const t = s.P.top; t.visible = on; t.position.copy(s.hero.position).add(V(0, 1.44 + 0.38, 0.02)); }

const plan = [
  // 0) cold open: he drops from the sky into a bath-size bowl of ramen -> noodles + naruto on his head, "…ずるっ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [0.0, 1.9, 6.6], p1: [0.0, 1.55, 3.3], l0: [0.0, 1.1, 0.0], l1: [0.0, 1.38, 0.0], hold: 1.3, dur: 1.7 },
    shake: [[0.25, 0.08, 1.2]], lines: [[0.25, 1.2]],
    sfx: [[0.0, 'whoosh_gust', -12], [0.25, 'impact_doon', -9], [0.3, 'text_impact', -10], [1.9, 'comic_eat', -11], [2.4, 'text_tin', -11]],
    stamps: [{ t: 0.28, text: 'ザッパーン!!', x: 540, y: 1430, rot: -6, color: YEL, size: 84, dur: 1.3 },
      { t: 2.2, text: '…ずるっ♪', x: 560, y: 1420, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const h = inBig(s, ease(k(lt, 0.0, 0.28)) ** 0.5); splash(s, lt, 0.25); topping(s, lt > 0.5);
      if (lt < 0.28) { h.arm('L', 2.6, 0.6, 0.2); h.arm('R', 2.6, 0.6, 0.2); h.hand('L', 'pa'); h.hand('R', 'pa'); h.face({ lid: 0, brow: -1, browY: 1, look: [0, -0.4], mouth: 'o', open: 0.9 }); }
      else { h.reach('L', V(-0.85, 1.1, 0.35)); h.reach('R', V(0.85, 1.1, 0.35)); h.hand('L', 'pa'); h.hand('R', 'pa');
        if (lt < 1.6) h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.3], mouth: 'o', open: 0.7 });
        else { h.face({ lid: 0.55, brow: 0.4, look: [0, 0], mouth: 'o', open: 0.25 }); noodle(s, V(0, 0.98, 0.7), V(0, 1.24, 0.37)); } }
      if (lt > 2.0) h.head.rotation.z = 0.1 * ease(k(lt, 2.0, 2.4)); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6a', '#fff6e0', '#d84f3f'], show: [],
    cam: { p0: [0.1, 1.5, 4.6], p1: [0.1, 1.45, 4.3], l0: [0.1, 1.25, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.4, 'comic_pico', -12]],
    stamps: [{ t: 2.5, text: '2倍!?', x: 800, y: 1080, rot: 8, color: RED, size: 74, dur: 1.1 }],
    act(lt, s) { const h = tbl(s); lay(s, 1); const a = lt > 2.4;
      h.reach('R', V(0.25, 0.85, 0.3)); h.hand('R', 'pa'); h.arm('L', 0.6, 0.3, 1.2); h.hand('L', 'gu');
      h.face(a ? { lid: 0.1, brow: -0.8, browY: 1, look: [0.2, 0.1], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: 0.2, look: [0.2, -0.4], mouth: 'smile' }); } },
  // 2) day 1: one bowl, a 50 m noodle
  { sc: 'st', say: ['d1'], pre: 0.12, pal: ['#7fd08a', '#eef9ea', '#ff9a1f'], show: [], hud: ['ラーメン', '1日目 1杯'],
    cam: { p0: [0.0, 1.5, 4.6], p1: [0.0, 1.45, 4.3], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'comic_eat', -12], [2.4, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1日目 [1杯]', y: 480, size: 84, border: CY, sub: '麺1玉＝約50m（試算）' }] : []; },
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: 'ふつうのお昼', x: 540, y: 1560, h: 96, bg: YEL }] : []; },
    act(lt, s) { const h = tbl(s); lay(s, 1); const up = ease(k(lt, 0.6, 2.0));
      const hp = V(-0.05, 0.95 + 0.45 * up, 0.2); h.reach('L', hp); h.hand('L', 'gu'); noodle(s, V(0, TOP + 0.16, 0.45), h.handPos('L').add(V(0, -0.02, 0.05)));
      h.arm('R', 0.5, 0.4, 1.0); h.hand('R', 'pa'); h.face(up > 0.9 ? { lid: 0.1, brow: -0.6, browY: 1, look: [0, 0.4], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: 0.3, look: [0, -0.4], mouth: 'smile' }); } },
  // 3) day 4: 8 bowls, 400 m
  { sc: 'st', say: ['d4'], pre: 0.12, pal: ['#ffe066', '#fffbe6', '#3f6fd8'], show: [], hud: ['4日目', '8杯'], hudColor: YEL,
    cam: { p0: [0.0, 1.5, 4.7], p1: [0.0, 1.45, 4.4], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'comic_pico', -14], [1.0, 'comic_pico', -14], [2.3, 'sparkle', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '4日目 [8杯]', y: 480, size: 84, border: YEL, sub: '1→2→4→8' }] : []; },
    tags(lt) { const t0 = 2.1; return lt > t0 ? [{ t: t0, text: '東京タワー 333m', x: 290, y: 1560, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: '麺 400m', x: 790, y: 1560, h: 100, bg: YEL }] : []; },
    act(lt, s) { const h = tbl(s); lay(s, 8, 0, ease(k(lt, 0.3, 1.4)));
      h.reach('L', V(-0.3, 0.9, 0.3)); h.reach('R', V(0.3, 0.9, 0.3)); h.hand('L', 'pa'); h.hand('R', 'pa');
      h.face(lt > 2.1 ? { lid: 0.2, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: -0.3, look: [0, -0.5], mouth: 'o', open: 0.4 }); } },
  // 4) day 6: 32 bowls, a week of calories (you vs normal)
  { sc: 'st', say: ['d6'], pre: 0.12, pal: ['#5ac8b0', '#e4f7f2', '#ffd23a'], show: [], hero2: true, hud: ['6日目', '32杯'], hudColor: YEL,
    cam: { p0: [-0.35, 1.6, 6.0], p1: [-0.35, 1.55, 5.6], l0: [-0.35, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'impact_don', -14], [2.4, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '6日目 [32杯]', y: 480, size: 84, border: YEL, sub: '1万6千kcal（試算）' }] : []; },
    note: '1杯500kcal・大人1日2,400kcalで計算',
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'ふつう 1日分', x: 270, y: 1560, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 1週間分', x: 780, y: 1560, h: 96, bg: YEL }] : []; },
    act(lt, s) { const h = tbl(s, 0.35); lay(s, 32, 0.35, ease(k(lt, 0.3, 1.6)));
      h.reach('L', V(0.0, 1.0, 0.1)); h.hand('L', 'pa'); h.reach('R', V(0.7, 1.0, 0.1)); h.hand('R', 'pa');
      h.face(lt > 2.0 ? { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.2, look: [0.4, -0.2], mouth: 'smile' });
      s.hero2.position.set(-1.05, 0, 0.3); s.hero2.rotation.set(0, 0.35, 0); const h2 = s.hero2.userData; const b = s.P.b2; b.visible = true;
      h2.reach('L', V(-1.25, 0.95, 0.65)); h2.reach('R', V(-0.95, 0.95, 0.7)); h2.hand('L', 'pa'); h2.hand('R', 'pa');
      b.position.set(-1.1, 0.88, 0.68); h2.face({ lid: 0.3, brow: -0.3, look: [0.6, 0], mouth: 'flat' }); } },
  // 5) day 8: a noodle tower into the sky (6.4 km)
  { sc: 'st', say: ['d8'], pre: 0.12, pal: ['#6fb6ff', '#e6f3ff', '#ffd23a'], show: [], hud: ['8日目', '128杯'], hudColor: YEL,
    cam: { p0: [0.2, 1.0, 4.6], p1: [0.2, 1.2, 4.3], l0: [0.2, 1.4, 0], l1: [0.2, 1.8, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.7, 'whoosh_slide', -12], [2.4, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '麺 [6.4キロ]', y: 480, size: 84, border: YEL, sub: '128杯×50m（試算）' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: '富士山 3,776m の1.7倍', x: 540, y: 1560, h: 96, bg: YEL }] : []; },
    act(lt, s) { const h = tbl(s); lay(s, 1); const sk = s.P.sky; sk.visible = true; const g = ease(k(lt, 0.6, 1.8));
      sk.position.set(0.0, TOP + 0.15, 0.45); sk.scale.set(1, Math.max(0.01, g), 1);
      h.reach('L', V(-0.08, 1.15, 0.42)); h.reach('R', V(0.08, 1.35, 0.42)); h.hand('L', 'gu'); h.hand('R', 'gu');
      h.face(lt > 2.3 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.8], mouth: 'o', open: 0.8 } : { lid: 0.2, brow: -0.3, look: [0, 0.5], mouth: 'o', open: 0.3 });
      h.head.rotation.x = -0.25 * g; } },
  // 6) twist
  { sc: 'st', say: ['but'], pal: ['#3a2140', '#4a2c52', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const h = heroAt(s, 0, 0); h.arm('L', 1.2, 0.3, 1.5); h.arm('R', 1.2, 0.3, 1.5); h.hand('L', 'pa'); h.hand('R', 'pa');
      h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 7) salt: day 2, drink up the soup -> 9.6 g
  { sc: 'st', say: ['salt'], pre: 0.12, pal: ['#3f7fd8', '#e2edff', '#ffd23a'], show: [], hud: ['2日目', '塩分'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.6], p1: [0.0, 1.45, 4.3], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_eat', -12], [2.8, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '塩分 [9.6グラム]', y: 480, size: 80, border: RED, sub: 'スープ1杯4.8g×2杯（試算）' }] : []; },
    note: '千葉県資料2020・食事摂取基準2025',
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: '目標 7.5g未満', x: 290, y: 1560, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 9.6g', x: 790, y: 1560, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const h = tbl(s); const b = s.P.b1; b.visible = true; const d = ease(k(lt, 0.6, 1.2)) * (1 - ease(k(lt, 2.4, 2.8)));
      h.reach('L', V(-0.2, 0.95 + 0.25 * d, 0.3 - 0.05 * d)); h.reach('R', V(0.2, 0.95 + 0.25 * d, 0.3 - 0.05 * d)); h.hand('L', 'pa'); h.hand('R', 'pa');
      b.position.set(0, 0.86 + 0.22 * d, 0.38 - 0.02 * d); b.rotation.set(-0.9 * d, 0, 0);
      const sl = s.P.salt; sl.visible = true; sl.position.set(0.6, TOP, 0.35); s.P.b2.visible = true; s.P.b2.position.set(-0.55, TOP, 0.3);
      h.face(lt > 2.6 ? { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.7 } : d > 0.5 ? { lid: 0.8, brow: 0.3, look: [0, 0.3], mouth: 'o', open: 0.4 } : { lid: 0.3, brow: 0.2, look: [0, -0.4], mouth: 'smile' }); } },
  // 8) time: day 7 = 10 h 40 min of slurping
  { sc: 'st', say: ['time'], pre: 0.12, pal: ['#6b5bd8', '#ebe8ff', '#ff9a1f'], show: ['clock'], hud: ['7日目', '64杯'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.7], p1: [0.0, 1.45, 4.4], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'countdown_tick', -14], [1.4, 'comic_eat', -13], [2.4, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[10時間40分]', y: 480, size: 84, border: RED, sub: '64杯×10分（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: '起きてる間ずっと', x: 540, y: 1560, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const h = tbl(s); lay(s, 16); const c = s.P.clock; c.position.set(1.0, 1.95, -0.9);
      const sp = ease(k(lt, 0.6, 3.0)); c.userData.hh.rotation.z = -sp * 10.7 / 12 * Math.PI * 2; c.userData.mh.rotation.z = -sp * 10.7 * Math.PI * 2;
      const w = Math.sin(lt * 16) * 0.03; h.reach('L', V(-0.05, 1.05 + w, 0.32)); h.hand('L', 'gu'); h.arm('R', 0.5, 0.4, 1.0); h.hand('R', 'pa');
      noodle(s, V(0, TOP + 0.15, 0.45), V(0, 1.24, 0.33)); s.P.b1.visible = true; s.P.b1.position.set(0, TOP, 0.45);
      h.face(lt > 2.2 ? { lid: 0.7, brow: -1, browY: 1, look: [0, -0.2], mouth: 'o', open: 0.35 } : { lid: 0.4, brow: -0.3, look: [0, -0.4], mouth: 'o', open: 0.3 }); } },
  // 9) money: day 8 = 100,000 yen a day
  { sc: 'st', say: ['money'], pre: 0.12, pal: ['#c0506a', '#ffe8ee', '#ffd23a'], show: [], hud: ['8日目', '128杯'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.6], p1: [0.0, 1.45, 4.3], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.7, 'coin_toss', -12], [1.2, 'coin_toss', -12], [2.3, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1日 [10万円]', y: 480, size: 84, border: RED, sub: '128杯×800円（試算）' }] : []; },
    tags(lt) { const t0 = 2.1; return lt > t0 ? [{ t: t0, text: '1か月 300万円', x: 540, y: 1560, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const h = tbl(s); lay(s, 16); const cn = s.P.coins; cn.visible = true; cn.position.set(0, 0, 0);
      cn.userData.items.forEach((c, i) => { const t0 = 0.5 + i * 0.08, u = Math.max(0, lt - t0), e = k(lt, t0, t0 + 0.5); c.visible = lt > t0;
        const fx = -0.25 + (i % 5) * 0.13, fz = 0.5 + (i % 3) * 0.08; c.position.set(e < 1 ? 0.3 + (fx - 0.3) * e : fx, e < 1 ? 1.15 + 1.2 * e - 2.2 * e * e + 0 : TOP + 0.01 + Math.floor(i / 5) * 0.02, e < 1 ? 0.2 + (fz - 0.2) * e : fz); c.rotation.set(e < 1 ? u * 12 : 0, 0, 0); });
      h.reach('R', V(0.3, 1.15, 0.2)); h.hand('R', 'pa'); h.reach('L', V(-0.25, 1.1, 0.3)); h.hand('L', 'pa');
      h.face(lt > 2.1 ? { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: -0.5, look: [0.3, -0.4], mouth: 'flat' }); } },
  // 10) day 10: a bathtub of soup (cold open recall)
  { sc: 'st', say: ['d10'], pre: 0.12, pal: HOOK, show: [], hud: ['10日目', '512杯'], hudColor: RED,
    cam: { p0: [0.0, 1.9, 6.4], p1: [0.0, 1.7, 5.6], l0: [0.0, 1.15, 0.0] },
    shake: [[0.6, 0.07, 1.2]], lines: [[0.6, 1.2]],
    sfx: [[0.3, 'text_pa', -10], [0.35, 'whoosh_gust', -12], [0.6, 'impact_doon', -10], [0.65, 'text_impact', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'スープ [205リットル]', y: 420, size: 74, border: RED, sub: '512杯×400mL（試算）' }] : []; },
    note: '家庭のお風呂は約200L',
    stamps: [{ t: 0.65, text: 'ザッパーン!!', x: 540, y: 1430, rot: -6, color: YEL, size: 76, dur: 1.3 }],
    act(lt, s) { const h = inBig(s, ease(k(lt, 0.3, 0.6)) ** 0.5); splash(s, lt, 0.6); topping(s, lt > 0.9);
      if (lt < 0.6) { h.arm('L', 2.6, 0.6, 0.2); h.arm('R', 2.6, 0.6, 0.2); h.hand('L', 'pa'); h.hand('R', 'pa'); }
      else { h.reach('L', V(-0.85, 1.1, 0.35)); h.reach('R', V(0.85, 1.1, 0.35)); h.hand('L', 'pa'); h.hand('R', 'pa'); }
      h.face(lt > 2.6 ? { lid: 0.55, brow: 0.4, look: [0, 0], mouth: 'smile' } : { lid: 0, brow: -1, browY: 1, look: [0, 0.3], mouth: 'o', open: 0.7 }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.45, 4.6], p1: [0.05, 1.45, 4.4], l0: [0, 1.25, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '食べたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: '1杯でいい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { const h = tbl(s); lay(s, 1);
      h.reach('L', V(-0.05, 1.1, 0.35)); h.hand('L', 'gu'); noodle(s, V(0, TOP + 0.16, 0.45), h.handPos('L').add(V(0, -0.02, 0.05)));
      h.arm('R', 1.5, 0.6, 0.8); h.hand('R', 'pa'); h.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); h.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしもラーメンを食べる量が', '毎日[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['ラーメン', '×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
