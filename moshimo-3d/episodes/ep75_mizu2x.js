// ep75_mizu2x (pop / arm A 原因を拡大): もしも飲む水が毎日2倍になったら？
// 型は sp_geppu2x / ep72。台本・数字・小道具は自作。
// 前提（試算）:
//   飲み水 1日1.2L（厚労省「健康のため水を飲もう」推進運動の目安。必要量2.5L−食事1.0L−代謝水0.3L）→ 毎日2倍
//   1.2→2.4→4.8→9.6→19.2→38.4→76.8→153.6→307.2L（9日目）
//   コップ1杯200ml / ペットボトル2L / 灯油タンク18L / 浴槽200L（すべて仮定）→ 307.2÷200=1.54杯
//   1回の尿 約250ml（目安）→ 5日目 19.2L÷0.25=77回、起きている16時間で 12.5分に1回
//   腎臓が出せる尿は1時間に約1L（目安）→ 6日目 38.4L÷24h=1.6L/h で追いつかない（水中毒の危険）
//   水道代 1L 約0.25円（上下水道の目安）→ 9日目 307L で約77円 / 1杯15秒で飲む → 1,536杯×15秒=6.4時間
//   体重60kgで比較（77L≒77kg）
import { run, THREE, V, clamp, ease, canvasTex } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep75_mizu2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#3fb6ff', '#e6f7ff', '#ffd23a'];
const NP = 10, NG = 48;
const GLASS = new THREE.MeshStandardMaterial({ color: '#dff4ff', roughness: 0.15, transparent: true, opacity: 0.45 });
const WATER = new THREE.MeshStandardMaterial({ color: '#3fa9f5', roughness: 0.2, transparent: true, opacity: 0.85 });

const tex = (w, h, draw) => new THREE.MeshBasicMaterial({ map: canvasTex(w, h, draw), transparent: true });
function plate(w, h, pw, ph, draw) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), tex(pw, ph, draw)); }
function glassObj(parent) { const g = G(); cyl(0.05, 0.042, 0.13, GLASS, 0, 0.065, 0, g); cyl(0.044, 0.038, 0.1, WATER, 0, 0.052, 0, g); if (parent) parent.add(g); return g; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // table (top at y=0.78)
  { const t = G(); rbox(1.7, 0.08, 0.8, 0.03, '#e3b877', 0, 0.74, 0, t);
    for (const [x, z] of [[-0.75, -0.32], [0.75, -0.32], [-0.75, 0.32], [0.75, 0.32]]) cyl(0.035, 0.035, 0.72, '#b07a45', x, 0.36, z, t); reg('table', t); }
  // single glass (origin = bottom)
  reg('glass', glassObj(null));
  // 48 glasses grid (origin = bottom centre)
  { const g = G(); g.userData.items = [];
    for (let i = 0; i < NG; i++) { const c = glassObj(g); c.position.set(((i % 8) - 3.5) * 0.12, 0, (Math.floor(i / 8) - 2.5) * 0.11); g.userData.items.push(c); } reg('glasses', g); }
  // 6 glasses for hero2 (origin = bottom centre)
  { const g = G(); for (let i = 0; i < 6; i++) glassObj(g).position.set(((i % 3) - 1) * 0.12, 0, (Math.floor(i / 3) - 0.5) * 0.12); reg('glasses6', g); }
  // 2L PET bottle (origin = bottom)
  { const b = G(); cyl(0.055, 0.055, 0.28, GLASS, 0, 0.14, 0, b); cyl(0.05, 0.05, 0.26, WATER, 0, 0.135, 0, b); cyl(0.056, 0.056, 0.07, '#4fc3f7', 0, 0.17, 0, b);
    cyl(0.055, 0.02, 0.06, GLASS, 0, 0.31, 0, b); cyl(0.022, 0.022, 0.03, '#2e7dd7', 0, 0.355, 0, b); reg('pet', b); }
  // red kerosene-style 18L tank (origin = bottom)
  { const t = G(); rbox(0.3, 0.42, 0.2, 0.04, '#e2463c', 0, 0.21, 0, t); cyl(0.035, 0.035, 0.05, '#2e5fd7', 0.09, 0.44, 0, t);
    rbox(0.12, 0.03, 0.05, 0.012, '#c23a30', -0.05, 0.445, 0, t); reg('tank', t); }
  // bathtub with water (origin = bottom); water surface = userData.water (scale.y = level)
  { const b = G(); rbox(1.4, 0.08, 0.72, 0.03, '#ffffff', 0, 0.04, 0, b); for (const z of [-0.32, 0.32]) rbox(1.4, 0.55, 0.08, 0.03, '#ffffff', 0, 0.275, z, b); for (const x of [-0.66, 0.66]) rbox(0.08, 0.55, 0.72, 0.03, '#ffffff', x, 0.275, 0, b);
    const w = G(); rbox(1.26, 1, 0.58, 0.02, WATER, 0, 0.5, 0, w); w.position.y = 0.08; b.add(w); b.userData.water = w; reg('tub', b); }
  // long straw (unit length along +y, origin at bottom)
  { const g = new THREE.CylinderGeometry(0.022, 0.022, 1, 14); g.translate(0, 0.5, 0); const m = new THREE.Mesh(g, M('#ff6fa8', 0.4)); reg('straw', m); }
  // belly balloon (hoodie colour)
  { const b = sph(0.3, '#ffc533', 0, 0, 0, null); reg('belly', b); }
  // toilet (origin = bottom)
  { const t = G(); cyl(0.14, 0.11, 0.36, '#ffffff', 0, 0.18, 0, t); sph(0.21, '#ffffff', 0, 0.38, 0.06, t, 1, 0.25, 1.25); cyl(0.17, 0.17, 0.02, '#9fd3ff', 0, 0.44, 0.06, t);
    rbox(0.38, 0.4, 0.15, 0.04, '#ffffff', 0, 0.62, -0.22, t); reg('toilet', t); }
  // funnel (kidney limit): wide top, narrow spout (origin = bottom of spout)
  { const f = G(); cyl(0.32, 0.05, 0.42, GLASS, 0, 0.42, 0, f); cyl(0.05, 0.05, 0.2, GLASS, 0, 0.1, 0, f); cyl(0.3, 0.3, 0.04, WATER, 0, 0.6, 0, f); reg('funnel', f); }
  // coins stack (origin = bottom)
  { const g = G(); for (let i = 0; i < 4; i++) cyl(0.07, 0.07, 0.018, '#f5c542', (i % 2) * 0.01, 0.01 + i * 0.02, 0, g); reg('coins', g); }
  // water drops
  { const g = G(); g.userData.items = []; for (let i = 0; i < 8; i++) g.userData.items.push(sph(0.04, WATER, 0, 0, 0, g, 0.8, 1.2, 0.8)); reg('drops', g); }
  // day calendar 1..10
  { const g = G(); rbox(0.78, 0.92, 0.05, 0.04, '#ffffff', 0, 0, 0, g); rbox(0.78, 0.2, 0.06, 0.04, '#2e7dd7', 0, 0.38, 0, g); g.userData.items = [];
    for (let i = 0; i < NP; i++) { const p = plate(0.7, 0.62, 280, 248, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 280, 248); c.fillStyle = i >= 8 ? RED : '#2c3b6b';
      c.font = 'bold 150px sans-serif'; c.textAlign = 'center'; c.fillText(String(i + 1), 140, 150); c.font = 'bold 54px sans-serif'; c.fillText('日目', 140, 228); });
      p.position.set(0, -0.08, 0.035 + (NP - i) * 0.002); g.add(p); g.userData.items.push(p); }
    reg('cal', g); }
  // sweat drops
  { const g = G(); g.userData.items = [[-0.42, 0.12], [0.44, 0.05], [0.36, 0.3]].map(([x, y]) => sph(0.05, M('#7fd7ff', 0.2), x, y, 0.2, g, 0.8, 1.2, 0.8)); reg('sweat', g); }
}

function sweat(s, lt, on = true) { const sw = s.P.sweat; sw.visible = on; const hp = s.hero.position; sw.position.set(hp.x, hp.y + 1.48, hp.z);
  sw.userData.items.forEach((d, i) => { d.position.y = [0.12, 0.05, 0.3][i] - ((lt * 0.6 + i * 0.3) % 1) * 0.25; }); }
function calDay(s, d, x = 1.0, y = 2.05) { const c = s.P.cal; c.visible = true; c.position.set(x, y, -1.4); c.scale.setScalar(1.0); c.userData.items.forEach((p, i) => { p.visible = i >= d - 1; p.position.set(0, -0.08, 0.035 + (NP - i) * 0.002); p.rotation.set(0, 0, 0); }); }
function belly(s, g) { const b = s.P.belly; b.visible = true; const hp = s.hero.position; b.position.set(hp.x, 0.92, hp.z + 0.14); b.scale.set(0.36 * g * 1.05, 0.33 * g, 0.36 * g * 1.1); }
// straw between two world points
function straw(s, a, b) { const m = s.P.straw; m.visible = true; m.position.copy(a); const d = b.clone().sub(a); m.scale.set(1, d.length(), 1);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }
// hero at table holding a glass to the mouth (drinking) or on the table
function drinker(s, lt, x = 0, o = {}) {
  s.P.cal.visible = false;
  const t = s.P.table; t.visible = o.table !== false; t.position.set(x, 0, 0.42);
  s.hero.visible = true; s.hero.position.set(x, 0, -0.15); s.hero.rotation.set(0, 0, 0); const h = s.hero.userData;
  if (o.drink) { const ph = Math.sin(lt * 5) * 0.5 + 0.5; h.reach('R', V(x + 0.12, 1.28 + ph * 0.02, 0.32)); h.hand('R', 'gu');
    const g = s.P.glass; g.visible = true; g.position.copy(h.handPos('R')); g.position.y -= 0.06; g.rotation.set(-0.5 - ph * 0.2, 0, 0.2); h.face({ lid: 0.6, brow: 0.3, mouth: 'o', open: 0.25 }); }
  return h;
}
// cold open / recall: hero sucks a full bathtub dry through a long straw
function bathScene(s, lt, t0) {
  s.P.cal.visible = false;
  const tub = s.P.tub; tub.visible = true; tub.position.set(0.4, 0, 0.3);
  s.hero.visible = true; s.hero.position.set(-0.62, 0, 0.1); s.hero.rotation.set(0, 0.35 * (1 - ease(k(lt, t0 + 1.2, t0 + 1.6))), 0); const h = s.hero.userData;
  const u = ease(k(lt, t0, t0 + 0.9)); tub.userData.water.scale.y = 0.44 * (1 - u) + 0.005;
  straw(s, V(-0.5, 1.3, 0.48), V(0.5, 0.16 + 0.5 * (1 - u) * 0.7, 0.3));
  h.reach('R', V(-0.3, 1.18, 0.55)); h.hand('R', 'gu'); h.arm('L', 0.5, 0.6, 0.4); h.hand('L', 'pa');
  belly(s, 0.75 + 0.4 * u + (lt > t0 + 0.9 ? Math.sin((lt - t0) * 10) * 0.03 * Math.exp(-(lt - t0 - 0.9) * 3) : 0));
  const d = s.P.drops; d.visible = lt > t0 && lt < t0 + 1.0;
  d.userData.items.forEach((p, i) => { const v = (lt * 3 + i / 8) % 1; p.position.set(0.45 + Math.sin(i * 2.1) * 0.5, 0.6 + v * 0.6, 0.35 + Math.cos(i * 1.7) * 0.25); });
  s.P.cal.visible = false; return h;
}

const plan = [
  // 0) cold open: sucks a whole bathtub dry through a straw -> push in to the face: "…ぷはっ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [0.0, 2.3, 5.4], p1: [-0.6, 1.55, 3.3], l0: [0.0, 0.9, 0], l1: [-0.6, 1.45, 0.1], hold: 1.2, dur: 2.0 },
    shake: [[0.25, 0.06, 0.9]], lines: [[0.2, 1.0]],
    sfx: [[0.0, 'whoosh_gust', -10], [0.25, 'text_impact', -10], [0.3, 'comic_eat', -9], [0.8, 'whoosh_swing', -13], [2.3, 'comic_boyon', -11]],
    stamps: [{ t: 0.28, text: 'ズゴゴゴ!!', x: 600, y: 1540, rot: -6, color: YEL, size: 82, dur: 1.15 },
      { t: 2.2, text: '…ぷはっ♪', x: 560, y: 1440, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const h = bathScene(s, lt, 0.25);
      if (lt < 1.5) h.face({ lid: 0.2, brow: 0.8, browY: 1, look: [0.6, -0.3], mouth: 'o', open: 0.3 });
      else { s.P.straw.visible = lt < 1.6; h.face({ lid: 0.55, brow: 0.6, browY: 0.5, look: [0, 0], mouth: 'smile' }); h.arm('R', 0.5, 0.6, 0.3); h.hand('R', 'choki'); s.hero.userData.head.rotation.z = 0.12 * ease(k(lt, 1.8, 2.2)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#5ac8fa', '#e8f8ff', '#ff8fb0'], show: [],
    cam: { p0: [0.0, 1.5, 4.9], p1: [0.0, 1.45, 4.6], l0: [0.0, 1.25, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_surprise', -12]],
    stamps: [{ t: 2.3, text: '毎日2倍!?', x: 800, y: 1090, rot: 8, color: RED, size: 74, dur: 1.1 }],
    act(lt, s) { const h = drinker(s, lt, 0, { drink: lt < 2.2 });
      if (lt >= 2.2) { const g = s.P.glass; g.visible = true; g.position.set(0.25, 0.78, 0.5); h.arm('R', 0.4, 0.6, 0.3); h.hand('R', 'pa'); h.face({ lid: 0, brow: 0.9, browY: 1, look: [0, 0.2], mouth: 'o', open: 1 }); } } },
  // 2) now: 1.2 L a day = 6 glasses
  { sc: 'st', say: ['now'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['飲み水', '1日1.2L'],
    cam: { p0: [0.0, 1.5, 4.9], p1: [0.0, 1.45, 4.6], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.0, 'text_pa', -10], [2.3, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1日 [1.2リットル]', y: 480, size: 78, border: CY, sub: '飲み水の目安（食事の水分は別）' }] : []; },
    note: '厚労省「健康のため水を飲もう」推進運動',
    tags(lt) { const t0 = 1.9; return lt > t0 ? [{ t: t0, text: 'コップ6杯くらい', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    act(lt, s) { const h = drinker(s, lt, 0); calDay(s, 1, -1.05);
      const g6 = s.P.glasses6; g6.visible = true; g6.position.set(0.3, 0.78, 0.5);
      h.reach('R', V(0.3, 0.98, 0.45)); h.hand('R', 'pa'); h.arm('L', 1.5, 0.6, 0.8); h.hand('L', 'pa'); h.face({ lid: 0.4, brow: 0.3, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 3) day 2: 2.4 L = a 2L bottle and a bit
  { sc: 'st', say: ['day2'], pre: 0.12, pal: ['#7bd88f', '#effbf1', '#ff8fb0'], show: [], hud: ['2日目', '2.4L'], hudColor: YEL,
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.4], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_eat', -13], [2.0, 'sparkle', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '2日目 [2.4リットル]', y: 480, size: 74, border: YEL, sub: '1.2L×2（試算）' }] : []; },
    tags(lt) { const t0 = 1.9; return lt > t0 ? [{ t: t0, text: '2Lペットボトル 1.2本', x: 540, y: 1560, h: 90, bg: '#ffffff' }] : []; },
    act(lt, s) { const h = drinker(s, lt, -0.1); calDay(s, 2, -1.0);
      const p = s.P.pet; p.visible = true; h.reach('R', V(0.05, 1.22, 0.4)); h.hand('R', 'gu'); p.position.copy(h.handPos('R')); p.position.y -= 0.2; p.rotation.set(-0.3, 0, 0.5);
      h.arm('L', 1.6, 0.6, 0.9); h.hand('L', 'pa'); h.face({ lid: 0.6, brow: 0.5, browY: 0.4, look: [0.3, 0], mouth: 'o', open: 0.3 }); } },
  // 4) day 4: 9.6 L = 48 glasses vs hero2 (6 glasses)
  { sc: 'st', say: ['day4'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hero2: true, hud: ['4日目', '9.6L'], hudColor: YEL,
    cam: { p0: [0.2, 1.6, 6.2], p1: [0.2, 1.55, 5.8], l0: [0.2, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.1, 'text_pa', -10], [2.4, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '4日目 [9.6リットル]', y: 480, size: 72, border: YEL, sub: '1.2L×2×2×2（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'ふつう 6杯', x: 790, y: 1560, h: 78, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 48杯', x: 290, y: 1560, h: 100, bg: YEL }] : []; },
    note: 'コップ1杯200mlで試算',
    act(lt, s) { const n = Math.round(6 + 42 * ease(k(lt, 0.3, 2.0)));
      const h = drinker(s, lt, -0.4, { drink: true }); const gs = s.P.glasses; gs.visible = true; gs.position.set(-0.4, 0.78, 0.47);
      gs.userData.items.forEach((p, i) => { p.visible = i < n; });
      const h2 = s.hero2.userData; s.hero2.position.set(1.05, 0, 0.35); s.hero2.rotation.set(0, -0.4, 0); h2.arm('L', 1.4, 0.4, 0.4); h2.hand('L', 'pa'); h2.arm('R', 0.3, 0.3, 0.2);
      h2.face({ lid: 0, brow: 0.9, browY: 1, look: [-0.7, 0], mouth: 'o', open: lt > 2.3 ? 1 : 0.3 });
      h.face({ lid: 0.3, brow: 0.8, look: [0.6, 0], mouth: 'o', open: 0.25 }); } },
  // 5) day 5: 19 L = one 18 L tank
  { sc: 'st', say: ['day5'], pre: 0.12, pal: ['#ff8f3a', '#fff0e0', '#3f6fd8'], show: [], hud: ['5日目', '19L'], hudColor: YEL,
    cam: { p0: [0.0, 1.5, 4.8], p1: [0.0, 1.45, 4.4], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.9, 'impact_don', -12], [2.2, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '5日目 [19リットル]', y: 480, size: 76, border: YEL, sub: '1.2L×2の4乗＝19.2L（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: '灯油タンク(18L) 1個', x: 540, y: 1560, h: 96, bg: YEL }] : []; },
    act(lt, s) { const h = drinker(s, lt, 0.0, { table: false }); calDay(s, 5, -1.05);
      const t = s.P.tank; t.visible = true; const u = ease(k(lt, 1.6, 1.9)); t.position.set(0.0, 0.62 + (1 - u) * 1.5, 0.42); t.rotation.set(0, 0.3, 0);
      h.reach('L', V(-0.18, 0.95, 0.42)); h.reach('R', V(0.18, 0.95, 0.42)); h.hand('L', 'gu'); h.hand('R', 'gu');
      h.face(lt < 1.9 ? { lid: 0.3, brow: 0.4, look: [0, 0.5], mouth: 'o', open: 0.4 } : { lid: 0, brow: -0.8, browY: 1, look: [0, 0], mouth: 'o', open: 0.8 }); } },
  // 6) day 7: 77 L, heavier than your body
  { sc: 'st', say: ['day7'], pre: 0.12, pal: ['#5aa9ff', '#e6f2ff', '#ffd23a'], show: [], hud: ['7日目', '77L'], hudColor: YEL,
    cam: { p0: [0.2, 1.6, 5.6], p1: [0.2, 1.55, 5.2], l0: [0.2, 1.3, 0] },
    shake: [[0.3, 0.04, 0.4]],
    sfx: [[0.15, 'whoosh_gust', -12], [0.3, 'impact_don', -12], [0.6, 'text_pa', -10], [2.2, 'text_pa', -10], [2.6, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.6 ? [{ t: 0.6, text: '7日目 [77リットル]', y: 480, size: 76, border: YEL, sub: '水77リットル＝77キロ（試算）' }] : []; },
    note: '体重60kgで比較',
    tags(lt) { const t0 = 2.1; return lt > t0 ? [{ t: t0, text: '体重 60kg', x: 300, y: 1560, h: 78, bg: '#ffffff' }, { t: t0 + 0.3, text: '水 77kg!', x: 790, y: 1560, h: 104, bg: YEL }] : []; },
    act(lt, s) { const h = drinker(s, lt, -0.55, { table: false }); calDay(s, 7, -1.25);
      const g = s.P.glass; g.visible = true; const u = ease(k(lt, 0.1, 0.35)); g.scale.setScalar(12 * (0.3 + 0.7 * u)); g.position.set(0.55, 0, 0.1);
      h.reach('R', V(0.05, 1.0, 0.35)); h.hand('R', 'pa'); h.arm('L', 0.4, 0.6, 0.2); h.hand('L', 'pa'); belly(s, 1.15);
      h.face(lt < 2.2 ? { lid: 0.1, brow: 0.8, look: [0.6, 0.3] } : { lid: 0, brow: -0.8, browY: 1, look: [0, 0], mouth: 'o', open: 0.6 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.4, 3.8], p1: [0, 1.35, 3.4], l0: [0, 1.2, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const h = drinker(s, lt, 0); const gs = s.P.glasses; gs.visible = true; gs.position.set(0, 0.78, 0.47); belly(s, 1.1);
      h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) toilet 77 times a day = every 12 minutes
  { sc: 'st', say: ['toilet'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: ['clock'], hud: ['トイレ', '1日77回'], hudColor: RED,
    cam: { p0: [0.1, 1.45, 4.8], p1: [0.1, 1.4, 4.4], l0: [0.1, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'whoosh_slide', -12], [2.4, 'whoosh_slide', -12], [2.8, 'text_pa', -10]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'トイレ 1日[77回]', y: 480, size: 76, border: RED, sub: '5日目 19.2L÷1回250ml（試算）' }] : []; },
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: '起きている間', x: 300, y: 1560, h: 78, bg: '#ffffff' }, { t: t0 + 0.3, text: '12分に1回', x: 770, y: 1560, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { s.P.cal.visible = false; const t = s.P.toilet; t.visible = true; t.position.set(0.55, 0, 0.0);
      const c = s.P.clock; c.position.set(-0.75, 1.9, -1.2); c.scale.setScalar(2.2); c.userData.mh.rotation.z = -lt * 6; c.userData.hh.rotation.z = -lt * 0.5;
      s.hero.visible = true; const ph = (lt * 0.8) % 1, x = -0.35 + Math.sin(ph * Math.PI * 2) * 0.2; s.hero.position.set(x, Math.abs(Math.sin(lt * 9)) * 0.03, 0.15); s.hero.rotation.set(0, Math.cos(ph * Math.PI * 2) > 0 ? 0.5 : -0.5, 0);
      const h = s.hero.userData; h.arm('L', 0.5, 0.3, 0.5); h.arm('R', 0.5, 0.3, 0.5); h.hand('L', 'gu'); h.hand('R', 'gu'); sweat(s, lt, lt > 2.4);
      h.face(lt < 2.4 ? { lid: 0.2, brow: -0.5, look: [0.6, -0.2], mouth: 'flat' } : { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.7 }); } },
  // 9) kidney limit ~1 L/h: day 6 needs 1.6 L/h (funnel overflows)
  { sc: 'st', say: ['kidney'], pre: 0.12, pal: ['#ffcf3a', '#fff8e0', '#d84f3f'], show: [], hud: ['腎臓', '1時間1L'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.8], p1: [0.0, 1.45, 4.4], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.6, 'text_pa', -10], [2.9, 'comic_shock2', -12]],
    cards(lt) { return lt < 2.6 ? (lt > 0.3 ? [{ t: 0.3, text: '腎臓 1時間[1リットル]', y: 480, size: 70, border: CY, sub: '出せる尿の目安' }] : [])
      : [{ t: 2.6, text: '6日目 1時間[1.6リットル]', y: 480, size: 68, border: RED, sub: '38.4L÷24時間（試算）' }]; },
    note: '飲みすぎは水中毒の危険。まねしないで',
    tags(lt) { const t0 = 3.4; return lt > t0 ? [{ t: t0, text: '追いつかない', x: 540, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const h = drinker(s, lt, -0.45, { table: false }); const f = s.P.funnel; f.visible = true; f.position.set(0.4, 0.55, 0.3);
      const pet = s.P.pet; pet.visible = true; h.reach('R', V(0.1, 1.3, 0.35)); h.hand('R', 'gu'); pet.position.copy(h.handPos('R')); pet.rotation.set(0, 0, -1.9);
      const d = s.P.drops; d.visible = true; const over = lt > 2.6;
      d.userData.items.forEach((p, i) => { const v = (lt * 1.5 + i / 8) % 1; if (!over && i % 2) { p.position.set(0.4, 0.55 - v * 0.55, 0.3); }
        else if (over) { const sx = i % 2 ? 1 : -1; p.position.set(0.4 + sx * (0.3 + v * 0.25), 1.17 - v * v * 1.1, 0.3); } else p.position.set(0.4, 0.55 - v * 0.55, 0.3); });
      h.arm('L', 0.6, 0.6, 0.3); h.hand('L', 'pa');
      h.face(lt < 2.6 ? { lid: 0.3, brow: 0.2, look: [0.6, -0.2], mouth: 'flat' } : { lid: 0, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.8 }); } },
  // 10) day 9: 307 L = 1.5 bathtubs (cold open, in place)
  { sc: 'st', say: ['day9'], pre: 0.12, pal: HOOK, show: [], hud: ['9日目', '307L'], hudColor: RED,
    cam: { p0: [0.0, 2.2, 5.8], p1: [0.0, 2.1, 5.4], l0: [0.0, 1.0, 0] },
    shake: [[0.35, 0.05, 0.6]], lines: [[0.3, 0.9]],
    sfx: [[0.1, 'whoosh_gust', -11], [0.35, 'comic_eat', -10], [0.6, 'text_pa', -10], [2.2, 'text_pa', -10], [2.6, 'comic_boyon', -12]],
    cards(lt) { return lt > 0.6 ? [{ t: 0.6, text: '9日目 [307リットル]', y: 480, size: 74, border: RED, sub: '1.2L×2の8乗（試算）' }] : []; },
    tags(lt) { const t0 = 2.1; return lt > t0 ? [{ t: t0, text: 'お風呂1.5杯', x: 300, y: 1560, h: 100, bg: RED, fg: '#ffffff' }, { t: t0 + 0.3, text: '浴槽200Lで', x: 770, y: 1560, h: 80, bg: '#ffffff' }] : []; },
    act(lt, s) { const h = bathScene(s, lt, 0.35); calDay(s, 9, -1.0, 2.1); sweat(s, lt, lt > 2.2);
      h.face(lt < 2.2 ? { lid: 0.2, brow: 0.8, browY: 1, look: [0.6, -0.3], mouth: 'o', open: 0.3 } : { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.7 }); } },
  // 11) good / bad news: water bill 77 yen / 6 hours just drinking
  { sc: 'st', say: ['news'], pre: 0.12, pal: ['#ff9fc8', '#fff0f6', '#3f6fd8'], show: [], hud: ['水2倍', 'いい・悪い'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.6], p1: [0.0, 1.45, 4.3], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'coin_toss', -13], [2.6, 'text_pa', -10], [3.0, 'comic_shock2', -12]],
    cards(lt) { return lt < 2.6 ? (lt > 0.3 ? [{ t: 0.3, text: '水道代 [77円]', y: 480, size: 76, border: CY, sub: 'いいニュース（1L約0.25円で試算）' }] : [])
      : [{ t: 2.6, text: '飲むだけで[6時間]', y: 480, size: 72, border: RED, sub: '悪いニュース（1,536杯×15秒）' }]; },
    act(lt, s) { const h = drinker(s, lt, -0.1, { drink: lt >= 2.6 });
      if (lt < 2.6) { const c = s.P.coins; c.visible = true; c.position.set(0.2, 0.78, 0.5); h.reach('R', V(0.2, 0.92, 0.48)); h.hand('R', 'pa'); h.arm('L', 0.3, 0.6, 1.4); h.hand('L', 'gu'); h.face({ lid: 0.5, brow: 0.7, look: [0, 0], mouth: 'smile' }); }
      else { const gs = s.P.glasses; gs.visible = true; gs.position.set(-0.1, 0.78, 0.47); sweat(s, lt); h.arm('L', 0.6, 0.6, 0.3); h.hand('L', 'pa'); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.45, 4.8], p1: [0.05, 1.45, 4.6], l0: [0, 1.25, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '飲みたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: '今のままでいい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1370, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1470, h: 68, bg: YEL }] : []; },
    act(lt, s) { const h = drinker(s, lt, -0.05); const g = s.P.glass; g.visible = true; h.reach('R', V(0.25, 1.0, 0.45)); h.hand('R', 'gu'); g.position.copy(h.handPos('R')); g.position.y -= 0.07;
      h.arm('L', 1.5, 0.6, 0.8); h.hand('L', 'pa'); h.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); s.hero.userData.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも飲む水が', '毎日[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['飲み水', '毎日×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
