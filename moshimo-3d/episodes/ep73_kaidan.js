// ep73_kaidan (pop / arm B 生活ルール改変): もしもエレベーターが法律で禁止になったら？（全員階段）
// 型は sp_geppu2x / ep72。台本・数字・小道具は自作。
// 前提（試算）:
//   1階ぶん 高さ3m・18段（1段 約17cm、仮定）
//   10階ぶん上る→180段 / 1日2回→360段＝60m / 1年 21,900m ÷ 富士山3,776m ≒ 5.8回
//   40階ぶん→720段、1段1秒→12分 / 忘れ物（下りて戻る）720×2＝1,440段・24分
//   宅配 1日100軒×平均5階ぶん×18段＝9,000段＝1,500m（仮定）
//   階段を上る 8メッツ×60kg×1階15秒×1.05 ≒ 2.1kcal/階 → 20階ぶん/日 42kcal → 1年 15,330kcal ÷ 7,200kcal/kg ≒ 脂肪2.1kg
import { run, THREE, V, clamp, ease, canvasTex, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep73_kaidan.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#5aa9ff', '#eaf4ff', '#ff8f3a'];
const NS = 40, X0 = -0.68, TX = 0.34, RY = 0.2, NF = 6;
const sx = (i) => X0 + i * TX, sy = (i) => (Math.floor(i) + 1) * RY;

const tex = (w, h, draw) => new THREE.MeshBasicMaterial({ map: canvasTex(w, h, draw), transparent: true });
function plate(w, h, pw, ph, draw) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), tex(pw, ph, draw)); }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // endless staircase rising to +x (step i: centre x = sx(i), top y = (i+1)*RY)
  { const g = G(); for (let i = 0; i < NS; i++) { const h = (i + 1) * RY; rbox(TX, h, 1.1, 0.02, i % 2 ? '#f3f0ea' : '#e2ddd3', sx(i), h / 2, 0, g); }
    for (const [x, y, z, r] of [[3.6, 5.0, -0.6, 0.55], [4.3, 5.25, -0.4, 0.7], [5.1, 5.0, -0.5, 0.5], [6.5, 6.2, -0.7, 0.7], [7.3, 6.4, -0.5, 0.55]]) sph(r, M('#ffffff', 0.95), x, y, z, g, 1.4, 0.8, 0.9);
    reg('stairs', g); }
  // fridge (origin = bottom centre)
  { const f = G(); rbox(0.66, 1.5, 0.5, 0.06, '#f4f7fb', 0, 0.75, 0, f); rbox(0.62, 0.02, 0.02, 0.005, '#a9b4c2', 0, 1.0, 0.26, f);
    for (const y of [0.6, 1.25]) rbox(0.04, 0.22, 0.04, 0.015, '#a9b4c2', 0.24, y, 0.27, f); reg('fridge', f); }
  // elevator door with a red X and a sign
  { const e = G(); rbox(1.1, 2.1, 0.08, 0.03, '#8d97a6', 0, 1.05, 0, e);
    for (const x of [-0.25, 0.25]) rbox(0.47, 1.9, 0.04, 0.01, '#d5dbe3', x, 0.97, 0.05, e);
    for (const r of [0.75, -0.75]) { const b = rbox(1.5, 0.16, 0.05, 0.05, RED, 0, 1.0, 0.1, e); b.rotation.z = r; }
    const sg = plate(0.9, 0.3, 360, 120, (c) => { c.fillStyle = RED; c.fillRect(0, 0, 360, 120); c.fillStyle = '#ffffff'; c.font = 'bold 76px sans-serif'; c.textAlign = 'center'; c.fillText('使用禁止', 180, 88); });
    sg.position.set(0, 2.3, 0.05); e.add(sg); reg('elev', e); }
  // little Mt Fujis (origin = bottom)
  { const g = G(); g.userData.items = [];
    for (let i = 0; i < NF; i++) { const f = G(); cyl(0.03, 0.42, 0.62, '#4f7fd8', 0, 0.31, 0, f); cyl(0.03, 0.15, 0.22, '#ffffff', 0, 0.51, 0, f); f.position.set(i * 0.42, 0, 0); g.add(f); g.userData.items.push(f); }
    reg('fujis', g); }
  // cardboard boxes (origin = bottom)
  { const g = G(); for (let i = 0; i < 3; i++) { rbox(0.42, 0.24, 0.32, 0.02, i % 2 ? '#c8955a' : '#d6a46a', 0, 0.12 + i * 0.25, 0, g); rbox(0.43, 0.035, 0.08, 0.005, '#e8d3a6', 0, 0.24 + i * 0.25, 0, g); } reg('boxes', g); }
  // phone (forgotten)
  { const p = G(); rbox(0.3, 0.025, 0.16, 0.02, '#23262f', 0, 0.013, 0, p); rbox(0.26, 0.004, 0.13, 0.01, basic('#7fd7ff'), 0, 0.027, 0, p); reg('phone2', p); }
  // "40F" sign
  { const p = plate(0.8, 0.44, 320, 176, (c) => { c.fillStyle = '#2c3b6b'; c.beginPath(); c.roundRect(0, 0, 320, 176, 26); c.fill(); c.fillStyle = '#ffd23a'; c.font = 'bold 120px sans-serif'; c.textAlign = 'center'; c.fillText('40F', 160, 132); });
    reg('sign40', p); }
  // sweat drops
  { const g = G(); g.userData.items = [[-0.42, 0.12], [0.44, 0.05], [0.36, 0.3]].map(([x, y]) => sph(0.05, M('#7fd7ff', 0.2), x, y, 0.2, g, 0.8, 1.2, 0.8)); reg('sweat', g); }
}

// put a character on step u (float: climbing with a little hop); face rotation ry (0 = camera, + = towards upstairs)
function onStep(s, who, u, ry = 0.6) {
  s.P.stairs.visible = true;
  const c = who === 2 ? s.hero2 : s.hero; c.visible = true; const f = u - Math.floor(u);
  c.position.set(sx(u) - 0.03, sy(u) + Math.sin(f * Math.PI) * 0.06, 0.05); c.rotation.set(0, ry, 0);
  return c.userData;
}
function walkPose(h, lt, sp = 6) { const a = Math.sin(lt * sp) * 0.35; h.arm('L', 0.3 + a, 0.2, 0.3); h.arm('R', 0.3 - a, 0.2, 0.3); }
function local(c, x, y, z) { const r = c.rotation.y; return V(c.position.x + x * Math.cos(r) + z * Math.sin(r), c.position.y + y, c.position.z - x * Math.sin(r) + z * Math.cos(r)); }
function sweat(s, lt, on = true, c = s.hero) { const sw = s.P.sweat; sw.visible = on; const hp = c.position; sw.position.set(hp.x, hp.y + 1.48, hp.z);
  sw.userData.items.forEach((d, i) => { d.position.y = [0.12, 0.05, 0.3][i] - ((lt * 0.6 + i * 0.3) % 1) * 0.25; }); }
// fridge on the back: drops from above at t0
function fridgeOn(s, lt, t0 = -1) {
  const c = s.hero, h = c.userData, f = s.P.fridge; f.visible = true;
  const u = t0 < 0 ? 1 : k(lt, t0 - 0.25, t0), bounce = t0 >= 0 && lt > t0 ? Math.abs(Math.sin((lt - t0) * 10)) * 0.08 * Math.exp(-(lt - t0) * 4) : 0;
  const p = local(c, 0, 0.62 + (1 - u) * 4 + bounce, -0.46); f.position.copy(p); f.rotation.set(0, c.rotation.y, (1 - u) * 0.5 + Math.sin(lt * 3) * 0.02);
  h.reach('L', local(c, -0.3, 1.32, -0.18)); h.reach('R', local(c, 0.3, 1.32, -0.18)); h.hand('L', 'gu'); h.hand('R', 'gu');
  return h;
}
// cold open / recall: carrying a fridge up the endless stairs
function coldScene(s, lt, t0) {
  const u = 3 + 0.5 * ease(k(lt, 0.4, 1.3));
  onStep(s, 1, u, 0.55); s.hero.position.y -= lt > t0 ? 0.04 * Math.exp(-(lt - t0) * 3) : 0;
  const h = fridgeOn(s, lt, t0); sweat(s, lt, lt > 0.6); return h;
}

const plan = [
  // 0) cold open: a fridge lands on his back; the stairs go up into the clouds -> push in to the face: "…よいしょ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [1.4, 3.0, 8.2], p1: [0.85, 2.25, 3.6], l0: [0.9, 2.6, 0], l1: [0.4, 2.15, 0], hold: 1.2, dur: 2.0 },
    shake: [[0.25, 0.08, 0.6]], lines: [[0.2, 0.9]],
    sfx: [[0.0, 'whoosh_gust', -10], [0.25, 'impact_don', -9], [0.3, 'text_impact', -10], [0.8, 'giant_step', -14], [2.3, 'comic_boyon', -11]],
    stamps: [{ t: 0.28, text: '冷蔵庫で40階!!', x: 540, y: 1540, rot: -6, color: YEL, size: 76, dur: 1.15 },
      { t: 2.2, text: '…よいしょ♪', x: 560, y: 1440, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const h = coldScene(s, lt, 0.25);
      if (lt < 1.4) h.face({ lid: 0, brow: 0.9, browY: 1, look: [0.5, 0.5], mouth: 'o', open: 0.9 });
      else { s.hero.rotation.y = 0.55 - 0.35 * ease(k(lt, 1.4, 1.9)); h.face({ lid: 0.55, brow: 0.6, browY: 0.5, look: [0, 0], mouth: 'smile' }); h.head.rotation.z = 0.12 * ease(k(lt, 1.8, 2.2)); } } },
  // 1) title: elevator door with a red X
  { sc: 'st', say: ['hook'], pal: ['#7bd88f', '#effbf1', '#3f6fd8'], show: ['elev'],
    cam: { p0: [0.0, 1.5, 5.0], p1: [0.0, 1.45, 4.7], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.3, 'comic_surprise', -12]],
    stamps: [{ t: 2.4, text: '全員 階段!?', x: 780, y: 1100, rot: 8, color: RED, size: 72, dur: 1.1 }],
    act(lt, s) { const e = s.P.elev; e.position.set(0.55, 0, -0.6); e.scale.setScalar(0.78); const h = s.hero.userData; s.hero.position.set(-0.55, 0, 0.3); s.hero.rotation.y = 0.3;
      h.reach('R', V(0.05, 1.05, 0.0)); h.hand('R', 'pa');
      if (lt < 2.3) h.face({ lid: 0.3, brow: 0.3, look: [0.6, 0] }); else { h.face({ lid: 0, brow: -0.9, browY: 1, look: [0, 0.1], mouth: 'o', open: 1 }); h.arm('L', 1.2, 0.5, 1.3); h.hand('L', 'pa'); } } },
  // 2) one floor = 18 steps, 3 m
  { sc: 'st', say: ['floor'], pre: 0.12, pal: ['#ff9f5a', '#fff4e0', '#3f6fd8'], show: [], hud: ['1階ぶん', '18段'],
    cam: { p0: [-0.2, 1.85, 5.0], p1: [-0.1, 1.85, 4.6], l0: [-0.2, 1.6, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_pico', -13], [2.7, 'text_pa', -10]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1階ぶん [18段]', y: 480, size: 78, border: CY, sub: '1段 約17cm（試算）' }] : []; },
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: '高さ 3メートル', x: 540, y: 1520, h: 100, bg: YEL }] : []; },
    act(lt, s) { const u = 0 + 2.6 * k(lt, 0.2, 3.4); const h = onStep(s, 1, u, 0.7); walkPose(h, lt);
      h.face({ lid: 0.3, brow: 0.4, look: [0.4, 0.4], mouth: 'smile' }); } },
  // 3) 10 floors = 180 steps every time you come home (elevator X behind)
  { sc: 'st', say: ['home'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: ['elev'], hud: ['10階ぶん', '180段'], hudColor: YEL,
    cam: { p0: [-0.15, 1.8, 5.6], p1: [-0.1, 1.8, 5.2], l0: [-0.15, 1.6, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.0, 'text_pa', -10], [2.3, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '帰るたびに [180段]', y: 480, size: 74, border: YEL, sub: '18段×10階ぶん（試算）' }] : []; },
    tags(lt) { const t0 = 1.9; return lt > t0 ? [{ t: t0, text: 'ふつう ボタン1回', x: 290, y: 1520, h: 78, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 180段', x: 790, y: 1520, h: 100, bg: YEL }] : []; },
    act(lt, s) { const e = s.P.elev; e.position.set(-1.25, 0, -1.2); e.scale.setScalar(0.7);
      const u = 1 + 1.6 * k(lt, 0.2, 3.0); const h = onStep(s, 1, u, 0.75); walkPose(h, lt, 5); sweat(s, lt, lt > 2.2);
      h.face(lt < 2.2 ? { lid: 0.2, brow: 0.2, look: [0.5, 0.5] } : { lid: 0, brow: -0.8, browY: 1, look: [0, 0], mouth: 'o', open: 0.6 }); } },
  // 4) 360 steps a day, 6 Mt Fujis a year
  { sc: 'st', say: ['year'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: ['fujis'], hud: ['1年', '富士山×6'], hudColor: YEL,
    cam: { p0: [0.55, 1.5, 6.6], p1: [0.55, 1.45, 6.2], l0: [0.55, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.2, 'sparkle', -12], [2.5, 'comic_pico', -13], [2.8, 'comic_pico', -13], [3.1, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1日 [360段]', y: 480, size: 80, border: YEL, sub: '1年で21.9km上る（試算）' }] : []; },
    note: '富士山3,776m（国土地理院）で計算',
    tags(lt) { const t0 = 3.0; return lt > t0 ? [{ t: t0, text: '富士山 約6回ぶん', x: 540, y: 1520, h: 104, bg: YEL }] : []; },
    act(lt, s) { const h = s.hero.userData; s.hero.position.set(-0.3, 0, 0.45); s.hero.rotation.y = 0.35;
      const g = s.P.fujis; g.position.set(0.3, 0, -0.5); g.scale.setScalar(0.7);
      g.userData.items.forEach((f, i) => { const u = ease(k(lt, 2.2 + i * 0.22, 2.5 + i * 0.22)); f.visible = u > 0; f.scale.setScalar(Math.max(0.001, u)); });
      h.reach('R', V(0.45, 1.15, 0.0)); h.hand('R', 'choki');
      h.face(lt < 2.4 ? { lid: 0.3, brow: 0.3, look: [0.5, 0], mouth: 'smile' } : { lid: 0, brow: 0.9, browY: 1, look: [0.6, 0.2], mouth: 'o', open: 0.8 }); } },
  // 5) tower apartment 40F: 720 steps, 12 minutes every morning
  { sc: 'st', say: ['tower'], pre: 0.12, pal: ['#ff8fb0', '#fff0f6', '#3f6fd8'], show: ['sign40'], hud: ['40階ぶん', '720段'], hudColor: YEL,
    cam: { p0: [0.05, 1.7, 5.8], p1: [0.05, 1.8, 5.4], l0: [0.05, 1.9, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.1, 'text_pa', -10], [3.0, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'タワマン40階 [720段]', y: 480, size: 70, border: YEL, sub: '18段×40階ぶん（試算）' }] : []; },
    note: '1段1秒で上ると仮定',
    tags(lt) { const t0 = 2.9; return lt > t0 ? [{ t: t0, text: '毎朝 12分', x: 540, y: 1520, h: 110, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const sg = s.P.sign40; sg.position.set(sx(3) + 0.1, sy(3) + 1.45, 0.56);
      const h = onStep(s, 1, 0.6, 0.45); h.face({ lid: 0, brow: lt < 2.9 ? 0.4 : -0.9, browY: 1, look: [0.6, 0.9], mouth: 'o', open: lt < 2.9 ? 0.3 : 0.8 });
      h.arm('L', 1.0, 0.3, 1.4); h.hand('L', 'pa'); h.reach('R', V(sx(3), sy(3) + 1.4, 0.4)); h.hand('R', 'choki'); } },
  // 6) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0.3, 1.9, 4.0], p1: [0.3, 1.85, 3.6], l0: [0.1, 1.75, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const h = onStep(s, 1, 2, 0.3); h.arm('L', 0.9, 0.5, 1.4); h.arm('R', 0.9, 0.5, 1.4); h.hand('L', 'pa'); h.hand('R', 'pa');
      h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 7) delivery: 9,000 steps a day = 1.5 km up (hero2 carries boxes, hero watches)
  { sc: 'st', say: ['deliv'], pre: 0.12, pal: ['#ffcf3a', '#fff8e0', '#d84f3f'], show: ['boxes'], hero2: true, hud: ['宅配', '9,000段'], hudColor: RED,
    cam: { p0: [-0.1, 1.8, 6.0], p1: [0.0, 1.8, 5.6], l0: [-0.05, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.7, 'text_pa', -10], [3.0, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '宅配1日 [9,000段]', y: 480, size: 74, border: RED, sub: '100軒×平均5階ぶん（試算）' }] : []; },
    tags(lt) { const t0 = 2.7; return lt > t0 ? [{ t: t0, text: '高さ 1.5キロ', x: 540, y: 1520, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const c = s.hero2, u = 2 + 1.8 * k(lt, 0.2, 3.8); const h2 = onStep(s, 2, u, 0.8);
      const b = s.P.boxes; b.position.copy(local(c, 0, 0.62, 0.42)); b.rotation.y = c.rotation.y; h2.reach('L', local(c, -0.23, 0.95, 0.38)); h2.reach('R', local(c, 0.23, 0.95, 0.38)); h2.hand('L', 'pa'); h2.hand('R', 'pa');
      h2.face({ lid: 0.2, brow: -0.6, browY: 1, look: [0.5, 0.4], mouth: 'o', open: 0.4 }); sweat(s, lt, true, c);
      const h = s.hero.userData; s.hero.position.set(-0.9, 0, 0.6); s.hero.rotation.y = 0.5; h.arm('L', 1.2, 0.5, 1.3); h.hand('L', 'pa');
      h.face({ lid: 0, brow: 0.9, browY: 1, look: [0.7, 0.3], mouth: 'o', open: lt > 2.9 ? 1 : 0.3 }); } },
  // 8) forgot the phone: 1,440 steps round trip, 24 minutes
  { sc: 'st', say: ['forgot'], pre: 0.12, pal: ['#5a7bff', '#e6ecff', '#ffd23a'], show: ['phone2'], hud: ['忘れ物', '1,440段'], hudColor: RED,
    cam: { p0: [-0.5, 1.7, 6.3], p1: [-0.5, 1.7, 5.9], l0: [-0.5, 1.35, 0] },
    sfx: [[0.3, 'comic_surprise', -12], [0.4, 'text_pa', -10], [3.0, 'text_pa', -10], [3.4, 'comic_fall', -12]],
    cards(lt) { return lt > 0.4 ? [{ t: 0.4, text: '往復 [1,440段]', y: 480, size: 78, border: RED, sub: '40階ぶんを下りて、また上る（試算）' }] : []; },
    stamps: [{ t: 0.3, text: 'あっ…', x: 300, y: 1150, rot: -8, color: '#ffffff', size: 72, dur: 1.2 }],
    tags(lt) { const t0 = 3.0; return lt > t0 ? [{ t: t0, text: 'プラス 24分', x: 540, y: 1520, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const p = s.P.phone2; p.position.set(-1.05, 0, 0.7); p.rotation.y = 0.3; p.scale.setScalar(1.6);
      const h = onStep(s, 1, 2, lt < 1.6 ? -0.5 : -0.9); h.reach('L', V(-0.75, sy(2) + 0.9, 0.6)); h.hand('L', 'choki');
      h.arm('R', 1.0, 0.5, 1.4); h.hand('R', 'pa');
      h.face(lt < 3.0 ? { lid: 0, brow: 0.9, browY: 1, look: [-0.6, -0.6], mouth: 'o', open: 0.7 } : { lid: 0.2, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.5 }); } },
  // 9) moving house: carry the fridge up 720 steps (cold open, in place)
  { sc: 'st', say: ['fridge'], pre: 0.12, pal: HOOK, show: [], hud: ['引っ越し', '冷蔵庫'], hudColor: RED,
    cam: { p0: [1.2, 2.8, 7.0], p1: [1.0, 2.6, 6.3], l0: [0.75, 2.3, 0] },
    shake: [[0.35, 0.06, 0.5]], lines: [[0.3, 0.8]],
    sfx: [[0.1, 'whoosh_gust', -11], [0.35, 'impact_don', -11], [0.6, 'text_pa', -10], [2.4, 'giant_step', -14]],
    cards(lt) { return lt > 0.6 ? [{ t: 0.6, text: '冷蔵庫で [720段]', y: 480, size: 78, border: RED, sub: '40階ぶん（試算）' }] : []; },
    act(lt, s) { const h = coldScene(s, lt, 0.35);
      h.face(lt < 2.0 ? { lid: 0, brow: 0.9, browY: 1, look: [0.5, 0.5], mouth: 'o', open: 0.8 } : { lid: 0.2, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.6 }); } },
  // 10) good / bad news: 2 kg of fat a year / sweaty every morning
  { sc: 'st', say: ['news'], pre: 0.12, pal: ['#ff9f5a', '#fff0e6', '#3f6fd8'], show: [], hud: ['全員階段', 'いい・悪い'], hudColor: RED,
    cam: { p0: [0.3, 1.85, 4.8], p1: [0.3, 1.85, 4.4], l0: [0.1, 1.7, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'sparkle', -14], [3.2, 'text_pa', -10], [3.5, 'comic_boyon', -12]],
    cards(lt) { return lt < 3.15 ? (lt > 0.3 ? [{ t: 0.3, text: '脂肪 [2キロぶん] 燃える', y: 480, size: 68, border: CY, sub: 'いいニュース（1年・試算）' }] : [])
      : [{ t: 3.15, text: '毎朝 [汗だく]', y: 480, size: 80, border: RED, sub: '悪いニュース' }]; },
    note: '階段8メッツ・体重60kgで試算',
    act(lt, s) { const good = lt < 3.15; const h = onStep(s, 1, 2, 0.25);
      if (good) { const up = Math.abs(Math.sin(lt * 4)) * 0.3; h.arm('L', 0.4, 0.5, 0.1 + up); h.arm('R', 0.4, 0.5, 0.1 + up); h.hand('L', 'gu'); h.hand('R', 'gu'); h.face({ lid: 0.5, brow: 0.7, look: [0, 0], mouth: 'smile' }); }
      else { sweat(s, lt); h.arm('L', 0.6, 0.6, 1.5); h.hand('L', 'pa'); h.face({ lid: 0.3, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.6 }); } } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: ['elev'],
    cam: { p0: [0.05, 1.5, 4.9], p1: [0.05, 1.5, 4.7], l0: [0, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'なくしたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'なくさないで', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1370, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1470, h: 68, bg: YEL }] : []; },
    act(lt, s) { const e = s.P.elev; e.position.set(0.6, 0, -0.7); e.scale.setScalar(0.78); const h = s.hero.userData; s.hero.position.set(-0.5, 0, 0.3); s.hero.rotation.y = 0.2;
      h.reach('R', V(0.1, 1.2, -0.1)); h.hand('R', 'pa'); h.arm('L', 1.5, 0.6, 0.8); h.hand('L', 'pa');
      h.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); h.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしもエレベーターが', '法律で[禁止]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['エレベーター', '禁止'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
