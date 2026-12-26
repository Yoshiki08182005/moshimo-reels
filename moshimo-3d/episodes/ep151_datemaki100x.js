// ep151_datemaki100x (pop / arm C 身近な物が一発で巨大化): もしも伊達巻が一発で100倍になったら？
// 型は sp_geppu2x / ep146。台本・数字・小道具は自作。
// 前提（試算）: 市販の伊達巻1本 約350g・約700kcal（妹背牛町 資料）、直径7cm・長さ17cm（仮定）、卵3個/本（市川市 レシピ）
//   長さ×100：直径7m・長さ17m、重さ×100万＝350t（牛600kg×583頭）、卵300万個＝ニワトリ1万羽×年300個（仮定）
//   1切れ2cm→2m：350t×2/17＝41t、体積654m³÷冷蔵庫450L＝1,454台、7億kcal÷2000kcal/日＝959年
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep151_datemaki100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const rnd = (i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
const HOOK = ['#ffe9a8', '#fff8e6', '#d9831f'];
const SKIN = '#ffd3ad';
const BAKE = M('#d99a45', 0.6), YOLK = M('#ffd75e', 0.5), SWIRL = M('#c9822e', 0.5), RIB = M('#c08035', 0.6);

// datemaki: axis along Z (spiral face toward +Z), radius 1, length len. userData.spin rotates around the axis (rolling)
function datemaki(len) { const g = G(), sp = G(); g.add(sp); g.userData.spin = sp;
  const body = cyl(1, 1, len, BAKE, 0, 0, 0, sp); body.rotation.x = Math.PI / 2;
  for (const zz of [-1, 1]) { const f = cyl(0.97, 0.97, 0.02, YOLK, 0, 0, zz * len / 2, sp); f.rotation.x = Math.PI / 2;
    const pts = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2 * 3.2, r = 0.06 + 0.86 * i / 90; pts.push(V(Math.cos(a) * r, Math.sin(a) * r, zz * (len / 2 + 0.012))); }
    sp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.04, 6, false), SWIRL)); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const r = rbox(0.07, 0.05, len * 0.98, 0.03, RIB, Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0, sp); r.rotation.z = a; }
  return g; }
function fridge() { const g = G(); rbox(0.75, 1.8, 0.7, 0.08, '#f4f6f8', 0, 0.9, 0, g); rbox(0.72, 0.02, 0.02, 0.01, '#9aa1ad', 0, 1.2, 0.36, g);
  rbox(0.04, 0.3, 0.04, 0.02, '#9aa1ad', 0.28, 1.45, 0.37, g); rbox(0.04, 0.3, 0.04, 0.02, '#9aa1ad', 0.28, 0.9, 0.37, g); return g; }
function saw() { const g = G(); rbox(0.34, 0.24, 0.18, 0.06, '#ff7a1a', 0, 0, 0, g); rbox(0.6, 0.08, 0.03, 0.03, '#b8bec8', 0.45, -0.02, 0, g);
  rbox(0.08, 0.2, 0.1, 0.04, '#333333', -0.12, 0.17, 0, g); return g; }
function cow() { const g = G(); const W = M('#ffffff', 0.6), B = M('#2a2a2a', 0.6);
  rbox(1.1, 0.55, 0.5, 0.15, W, 0, 0.85, 0, g);
  for (const [x, y, z] of [[-0.2, 0.95, 0.25], [0.25, 0.8, 0.25], [-0.3, 1.05, -0.25], [0.15, 0.95, -0.25]]) sph(0.13, B, x, y, z, g, 1.2, 1, 0.25);
  rbox(0.34, 0.34, 0.32, 0.1, W, 0.68, 1.12, 0, g); rbox(0.2, 0.16, 0.3, 0.06, M('#f3a6b6', 0.5), 0.86, 1.04, 0, g);
  for (const z of [-0.08, 0.08]) sph(0.035, B, 0.78, 1.2, z * 1.6 > 0 ? 0.17 : -0.17, g);
  for (const z of [-0.12, 0.12]) { const h = cyl(0.02, 0.035, 0.14, M('#e8dcc0', 0.5), 0.62, 1.34, z, g); h.rotation.x = z > 0 ? -0.5 : 0.5; }
  for (const [x, z] of [[-0.4, -0.16], [-0.4, 0.16], [0.4, -0.16], [0.4, 0.16]]) cyl(0.07, 0.07, 0.6, W, x, 0.3, z, g);
  return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('slice', datemaki(0.3)); reg('giant', datemaki(2.4)); reg('gslice', datemaki(0.28)); reg('fridge', fridge()); reg('saw', saw());
  for (const n of ['cow', 'cow2', 'cow3']) reg(n, cow());
  { const g = G(); g.userData.items = []; const em = M('#fff5e1', 0.4);
    for (let i = 0; i < 70; i++) g.userData.items.push(sph(0.07, em, 0, 0, 0, g, 1, 1.28, 1)); reg('eggs', g); }
  { const g = G(); rbox(0.7, 0.8, 0.05, 0.02, '#ffffff', 0, 0, 0, g); rbox(0.7, 0.16, 0.06, 0.02, RED, 0, 0.34, 0, g); g.userData.items = [];
    for (let i = 0; i < 4; i++) { const p = G(); p.position.set(0, 0.26, 0.035 + i * 0.004); rbox(0.66, 0.6, 0.006, 0.004, '#ffffff', 0, -0.3, 0, p);
      for (let j = 0; j < 3; j++) rbox(0.5, 0.03, 0.002, 0.001, '#9aa1ad', 0, -0.15 - j * 0.14, 0.004, p); g.add(p); g.userData.items.push(p); } reg('cal', g); }
}
const PROPS = ['slice', 'giant', 'gslice', 'fridge', 'saw', 'cow', 'cow2', 'cow3', 'eggs', 'cal'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
// hold a datemaki slice (spiral toward camera) in the right hand
function holdSlice(s, p, sc = 0.15) { const w = s.hero, u = w.userData; const b = s.P.slice; b.visible = true; b.scale.setScalar(sc);
  b.rotation.set(0, w.rotation.y, 0); b.position.copy(p).add(V(0, sc * 0.9, 0)); u.reach('R', p); u.hand('R', 'gu'); return b; }

// cold-open event (replayed in "size"): a giant datemaki rolls in and bowls the friend away
const R0 = 1.2, RZ = -1.0;
function roll(lt, s, t0, stop = 99) {
  const u = heroAt(s, -0.35, 0, 1.3, 0.25);
  const g = s.P.giant; g.visible = true; g.scale.setScalar(R0); g.rotation.set(0, 0, 0);
  const x = Math.min(stop, -3.6 + 9 * (lt - t0 + 0.26)); const bounce = Math.max(0, x > 0 ? Math.abs(Math.sin((x) * 0.9)) * 0.4 : 0);
  g.position.set(x, R0 + bounce, RZ); g.userData.spin.rotation.z = -x / R0;
  const w = s.hero2; w.visible = true; const v = w.userData; const ft = lt - (t0 + 0.14);
  if (ft < 0) { w.position.set(1.4, 0, RZ + 0.3); w.rotation.set(0, -0.6, 0); v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 1.3, 0.4, 0.6); v.hand('L', 'pa'); v.hand('R', 'pa');
    v.face(lt > t0 - 0.2 ? { lid: 0, brow: -1, browY: 1, look: [-0.6, 0.3], mouth: 'o', open: 0.8 } : { lid: 0.2, brow: 0.5, look: [-0.6, 0.3], mouth: 'smile' }); }
  else { w.position.set(1.4 + 1.8 * ft, 9 * ft - 3 * ft * ft, RZ + 0.3 - 1.5 * ft); w.rotation.set(0, -0.6, -5 * ft); w.visible = ft < 1.3;
    v.arm('L', 2.7, 0.8, 0.2); v.arm('R', 2.7, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 }); }
  u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
  u.face(lt < t0 + 1.0 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.1], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.5, look: [0.5, 0.2], mouth: 'smile' });
  return u;
}
function eggPile(s, cx, cz, n, h) { const g = s.P.eggs; g.visible = true;
  g.userData.items.forEach((e, i) => { if (i >= n) { e.visible = false; return; } e.visible = true; const lay = Math.floor(Math.sqrt(i)); const a = i * 2.4, r = (1 - lay / 9) * 0.9 * rnd(i + 2) + 0.05;
    e.position.set(cx + Math.cos(a) * r, 0.08 + lay * h, cz + Math.sin(a) * r); e.rotation.set(rnd(i) * 3, rnd(i + 1) * 3, 0); e.scale.set(0.15, 0.19, 0.15); }); }

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.3, 2.8, 11.5], p1: [-0.2, 1.45, 4.9], l0: [0.0, 1.5, -0.4], l1: [-0.3, 1.35, 1.3], hold: 1.5, dur: 2.2 },
    shake: [[0.4, 0.07, 0.6]], lines: [[0.2, 0.8]],
    sfx: [[0.0, 'giant_step', -12], [0.1, 'whoosh_slide', -11], [0.4, 'impact_don', -10], [0.45, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.15, text: 'ゴロゴロ!!', x: 520, y: 520, rot: -6, color: YEL, size: 96, dur: 0.9 },
      { t: 0.45, text: 'うわ〜', x: 840, y: 330, rot: 8, color: '#ffffff', size: 64, dur: 0.9 },
      { t: 2.2, text: '…のの字です♪', x: 540, y: 1330, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { const u = roll(lt, s, 0.25);
      if (lt > 1.55) { holdSlice(s, facePt(s, 0.2, -0.66, 0.42), 0.16); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'choki'); u.head.rotation.z = -0.12;
        u.face({ lid: 0.55, brow: 0.6, look: [0.1, 0], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.0, 'comic_boyon', -12]],
    stamps: [{ t: 2.0, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdSlice(s, facePt(s, 0.22, -0.7, 0.42)); u.arm('L', 0.3, 0.3, 0.2); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, 0.2], mouth: 'smile' }); } },
  // 2) normal: 350 g / 7 cm
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#d8ecc4', '#f4fbec', '#3f8f3a'], show: [], hud: ['伊達巻', '350g'],
    note: '市販1本 約350g（妹背牛町 資料）',
    cam: { p0: [0.1, 1.6, 5.0], p1: [0.1, 1.55, 4.7], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'text_pa', -11], [2.6, 'comic_eat', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふつうは[350g]', y: 450, size: 88, border: CY, sub: '市販の伊達巻1本' }] : []; },
    tags(lt) { const t0 = this.lt.first + 2.0; return lt > t0 ? [{ t: t0, text: '直径 7cm', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.05, 0, 0.3, 0.2); const b = holdSlice(s, facePt(s, 0.22, -0.62, 0.42), 0.17); b.rotation.z = 0.3 * Math.sin(lt * 2);
      u.arm('L', 1.0, 0.6, 1.0); u.hand('L', 'choki');
      u.face(lt > 2.0 ? { lid: 0.5, brow: 0.6, look: [0.3, -0.1], mouth: 'o', open: 0.3 } : { lid: 0.2, brow: 0.4, look: [0.4, -0.1], mouth: 'smile' }); } },
  // 3) 7 m (replay of cold open)
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#bfe3ff', '#eef8ff', '#1f6fd0'], show: [], hud: ['直径', '7m'], hero2: true,
    note: '直径7cm・長さ17cm（仮定）×100',
    cam: { p0: [0.3, 2.8, 11.8], p1: [0.3, 2.7, 11.0], l0: [0.0, 1.5, -0.4] },
    shake: [[0.45, 0.05, 0.5]], lines: [[0.3, 0.6]],
    sfx: [[0.1, 'giant_step', -12], [0.3, 'whoosh_slide', -11], [0.5, 'impact_don', -11], [2.6, 'comic_surprise', -13]],
    stamps: [{ t: 0.4, text: 'ゴロゴロ!!', x: 640, y: 1100, rot: -6, color: YEL, size: 74, dur: 0.9 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '直径[7m]', y: 450, size: 88, border: CY, sub: '7cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.size + 2.3; return lt > t0 ? [{ t: t0, text: '2階建ての家くらい', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { roll(lt, s, 0.5, 1.3); } },
  // 4) 350 t = 580 cows
  { sc: 'st', say: ['weight'], pre: 0.12, pal: ['#ffe1a8', '#fff7e6', '#d07a1a'], show: [], hud: ['重さ', '350トン'], hudColor: YEL,
    note: '重さは100×100×100＝100万倍',
    cam: { p0: [0.0, 2.4, 9.0], p1: [0.0, 2.35, 8.5], l0: [0.0, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.8, 'giant_fall', -13], [3.6, 'comic_tsukkomi', -12]],
    shake: [[1.8, 0.04, 0.4]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[350トン]', y: 450, size: 92, border: CY, sub: '350g×100万（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.weight + 3.4; return lt > t0 ? [{ t: t0, text: '牛 580頭ぶん', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const g = s.P.giant; g.visible = true; g.scale.setScalar(1.9); const e = ease(k(lt, 1.2, 1.8)); g.position.set(-0.9, 1.9 + 6 * (1 - e), -2.2); g.rotation.set(0, 0.5, 0);
      [['cow', 1.5, 0.2], ['cow2', 2.3, -0.9], ['cow3', 0.9, -1.4]].forEach(([n, x, z]) => { const c = s.P[n]; c.visible = true; c.position.set(x, 0, z); c.rotation.set(0, -0.4, 0); });
      const u = heroAt(s, 0.1, 0, 1.6, 0.1); u.reach('R', V(-0.6, 1.9, 1.3)); u.hand('R', 'choki'); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
      u.face(lt > 3.4 ? { lid: 0.85, brow: -1, browY: 1, look: [-0.6, 0.2], mouth: 'flat' } : { lid: 0, brow: -0.9, browY: 1, look: [-0.5, 0.5], mouth: 'o', open: 0.6 }); } },
  // 5) 3 million eggs
  { sc: 'st', say: ['egg'], pre: 0.12, pal: ['#ffd6e0', '#fff1f4', '#d0466e'], show: ['egg'], hud: ['卵', '300万個'], hudColor: YEL,
    note: '卵3個/本（市川市レシピ）・年300個/羽（仮定）',
    cam: { p0: [0.2, 1.9, 6.4], p1: [0.2, 1.85, 5.9], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_boyon', -13], [2.3, 'text_pa', -11], [3.4, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '卵[300万個]', y: 450, size: 88, border: CY, sub: '3個×100万（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.egg + 2.3; return lt > t0 ? [{ t: t0, text: 'ニワトリ1万羽の1年分', x: 540, y: 620, h: 90, bg: YEL }] : []; },
    act(lt, s) { const n = Math.floor(70 * ease(k(lt, 0.4, 3.0))); eggPile(s, -0.75, -0.4, n, 0.13);
      const u = heroAt(s, 0.6, 0, 0.7, -0.35); const p = facePt(s, 0.25, -0.55, 0.45); const eg = s.P.egg; if (eg) { eg.visible = true; eg.position.copy(p).add(V(0, 0.1, 0)); eg.scale.set(0.11, 0.14, 0.11); }
      u.reach('R', p); u.hand('R', 'gu'); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face(lt > 2.3 ? { lid: 0, brow: -1, browY: 1, look: [-0.5, -0.2], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.4, look: [0.2, 0.2], mouth: 'smile' }); } },
  // 6) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdSlice(s, facePt(s, 0.22, -0.72, 0.42)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 7) one slice 41 t / chainsaw
  { sc: 'st', say: ['cut'], pre: 0.12, pal: ['#ffc9a8', '#fff0e6', '#d8401f'], show: [], hud: ['1切れ', '41トン'], hudColor: RED,
    note: '1切れ2cm→2m：350t×2/17（試算）',
    cam: { p0: [0.3, 2.2, 7.8], p1: [0.3, 2.15, 7.3], l0: [0.1, 1.4, 0] },
    shake: [[1.2, 0.02, 1.5]],
    sfx: [[0.3, 'text_pa', -10], [1.2, 'zap_small', -15], [1.5, 'crack_rock', -14], [2.4, 'text_pa', -11], [3.2, 'comic_tsukkomi', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1切れ[41トン]', y: 450, size: 88, border: RED, sub: '厚さ2m（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.cut + 2.3; return lt > t0 ? [{ t: t0, text: '包丁じゃ無理 → チェーンソー', x: 540, y: 620, h: 84, bg: YEL }] : []; },
    act(lt, s) { const g = s.P.giant; g.visible = true; g.scale.setScalar(1.7); g.position.set(-1.6, 1.7, -1.6); g.rotation.set(0, 0.9, 0);
      const sl = s.P.gslice; sl.visible = true; sl.scale.setScalar(1.7); const e = ease(k(lt, 2.0, 2.8)); sl.position.set(-1.6 + 1.3 + 0.5 * e, 1.7, -1.6 + 0.8 + 0.4 * e); sl.rotation.set(0, 0.9, -0.15 * e);
      const u = heroAt(s, 0.6, 0, 0.9, -0.5); const hp = V(0.15, 1.05 + 0.02 * Math.sin(lt * 40), 1.2);
      const sw = s.P.saw; sw.visible = true; sw.position.copy(hp); sw.rotation.set(0, Math.PI - 0.6, -0.15); sw.scale.setScalar(1.3);
      u.reach('L', hp.clone().add(V(-0.1, 0.05, 0.05))); u.reach('R', hp.clone().add(V(0.08, 0.18, 0))); u.hand('L', 'gu'); u.hand('R', 'gu');
      u.face(lt > 3.0 ? { lid: 0.7, brow: -1, browY: 1, look: [0.4, 0.2], mouth: 'flat' } : { lid: 0.3, brow: 1, look: [-0.5, 0], mouth: 'o', open: 0.4 }); } },
  // 8) fridges
  { sc: 'st', say: ['fridge'], pre: 0.12, pal: ['#d6e4ff', '#f0f5ff', '#3d5fd6'], show: [], hud: ['冷蔵庫', '1450台'], hudColor: RED,
    note: '654m³÷冷蔵庫450L（試算）',
    cam: { p0: [0.2, 2.0, 7.2], p1: [0.2, 1.95, 6.7], l0: [0.0, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.2, 'comic_fall', -13], [3.0, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '冷蔵庫[1450台]', y: 450, size: 84, border: RED, sub: '家庭用450L（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.fridge + 2.9; return lt > t0 ? [{ t: t0, text: '台所に入らない', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const g = s.P.giant; g.visible = true; g.scale.setScalar(1.5); g.position.set(-2.2, 1.5, -1.6); g.rotation.set(0, 1.2, 0);
      const f = s.P.fridge; f.visible = true; f.position.set(-0.5, 0, -0.3); f.rotation.set(0, 0.2, 0);
      const u = heroAt(s, 0.45, 0, 0.5, -0.6); const push = ease(k(lt, 0.5, 2.2));
      u.reach('L', V(-0.08, 1.1, -0.1)); u.reach('R', V(-0.05, 1.4, -0.15)); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.x = -0.1 * push;
      u.face(lt > 2.2 ? { lid: 0.85, brow: -1, browY: 1, look: [-0.5, 0.1], mouth: 'o', open: 0.3 } : { lid: 0.2, brow: 1, look: [0.3, 0.1], mouth: 'flat' }); } },
  // 9) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0e4', '#effbf6', '#1aa37a'], show: [], hud: ['カロリー', '960年分'], hudColor: RED, hero2: true,
    note: '約700kcal/本（妹背牛町）×100万÷2000kcal/日',
    cam: { p0: [0.0, 2.6, 7.4], p1: [0.0, 2.55, 6.9], l0: [0.0, 1.3, -0.6] },
    sfx: [[0.3, 'comic_pico', -12], [3.2, 'comic_shock2', -13], [5.4, 'comic_boyon', -12]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 3.2; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：1人960年分', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：ずっと伊達巻だけ', x: 540, y: 600, h: 80, bg: RED, fg: '#ffffff' }); return r; },
    act(lt, s) { const late = lt > 3.2; const u = heroAt(s, -0.75, 0, 0.8, 0.25);
      const g = s.P.giant; g.visible = true; g.scale.setScalar(1.6); g.position.set(0, 1.6, -3.0);
      const c = s.P.cal; c.visible = late; c.position.set(1.7, 2.3, -0.6); c.scale.setScalar(1.1);
      c.userData.items.forEach((p, i) => { p.rotation.x = -Math.PI * 0.9 * k((lt * 3 + i * 0.25) % 1, 0, 0.6); });
      const w = s.hero2; w.visible = true; w.position.set(0.75, 0, 0.8); w.rotation.set(0, -0.25, 0); const v = w.userData;
      if (!late) { holdSlice(s, facePt(s, 0.22, -0.66, 0.42), 0.15); u.arm('L', 2.6, 0.6, 0.2); u.hand('L', 'pa'); u.face({ lid: 0.5, brow: 0.6, look: [0.3, 0], mouth: 'smile' });
        v.arm('L', 2.6, 0.6, 0.2); v.arm('R', 2.6, 0.6, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.5, brow: 0.6, look: [-0.3, 0], mouth: 'smile' }); }
      else { holdSlice(s, facePt(s, 0.22, -0.8, 0.42), 0.15); u.arm('L', 1.2, 0.8, 1.6); u.face({ lid: 0, brow: -1, browY: 1, look: [0.3, -0.3], mouth: 'o', open: 0.7 });
        v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 0.3, 0.3, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.8, brow: -1, browY: 1, look: [-0.3, -0.2], mouth: 'flat' }); } } },
  // 10) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.35, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.1, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '食べたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1495, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.0, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdSlice(s, facePt(s, 0.22, -0.7, 0.42)); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa');
      u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  M(SKIN).color.set(SKIN);
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.P.giant.userData.spin.rotation.set(0, 0, 0);
  s.hero.scale.setScalar(1); s.hero2.position.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[伊達巻]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['伊達巻', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
