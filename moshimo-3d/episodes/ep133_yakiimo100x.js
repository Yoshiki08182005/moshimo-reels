// ep133_yakiimo100x (pop / arm C 身近な物が一発で巨大化): もしも焼きいもが一発で100倍になったら？
// 型は sp_geppu2x / ep131。台本・数字・小道具は自作。
// 前提（試算）: ふつう 長さ20cm・300g（仮定）→ 長さ×100＝20m（1階3m で約7階）、重さ×100³＝300t（ゾウ1頭5t で60頭）
//   151kcal/100g（日本食品標準成分表 八訂）→ 453kcal×100万＝4.53億kcal ÷2,000kcal/日＝22.65万日＝620年
//   熱が中まで届く時間 ∝ 大きさ² → 1時間×1万＝1万時間＝417日 / トラック10t積み→30台
//   焼く熱 300t×3.5kJ/kg℃×80℃＝2.33万kWh ×31円/kWh（公取協 2022）＝72万円
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep133_yakiimo100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffc08a', '#fff1e2', '#a8325a'];
const PURP = M('#a8325a', 0.55), PURP2 = M('#8e2a4d', 0.55), FLESH = M('#ffd23a', 0.5), BURN = M('#5a2a1e', 0.7), STEAM = M('#ffffff', 0.95), GRAY = M('#9aa3b2', 0.7), WIN = M('#bfe6ff', 0.3), WALL = M('#e9e4da', 0.7);
const SKIN = '#ffd3ad';

// sweet potato half: centre (cut face) at origin, extends to side*x. length of a whole = ~0.42, radius ~0.09
function half(side) { const g = G();
  sph(0.1, PURP, side * 0.09, 0, 0, g, 1.15, 0.88, 0.88);
  sph(0.06, PURP2, side * 0.19, 0.005, 0, g, 1.0, 0.85, 0.85);
  sph(0.025, BURN, side * 0.05, 0.07, 0.03, g, 1.4, 0.4, 1);
  const d = cyl(0.085, 0.085, 0.01, FLESH, side * 0.004, 0, 0, g); d.rotation.z = Math.PI / 2;
  return g; }
function imo() { const g = G(); const a = half(-1), b = half(1); g.add(a); g.add(b); g.userData.a = a; g.userData.b = b; return g; }
function elephant() { const g = G();
  sph(0.5, GRAY, 0, 0.62, 0, g, 1.3, 0.85, 0.9); sph(0.3, GRAY, 0.66, 0.85, 0, g);
  for (const z of [-1, 1]) sph(0.22, GRAY, 0.55, 0.88, z * 0.26, g, 0.3, 1, 1);
  const t = cyl(0.07, 0.04, 0.5, GRAY, 0.9, 0.55, 0, g); t.rotation.z = 0.25;
  for (const [x, z] of [[-0.35, -0.22], [-0.35, 0.22], [0.35, -0.22], [0.35, 0.22]]) cyl(0.12, 0.12, 0.42, GRAY, x, 0.21, z, g);
  sph(0.04, '#23262f', 0.86, 0.95, 0.2, g); return g; }
function truck() { const g = G();
  rbox(0.5, 0.5, 0.62, 0.08, '#35a0ff', 0.85, 0.42, 0, g); rbox(0.3, 0.22, 0.64, 0.04, '#cfeeff', 0.95, 0.52, 0, g);
  rbox(1.4, 0.16, 0.7, 0.04, '#e9eef3', 0, 0.3, 0, g);
  for (const [x, z] of [[-0.45, 0.32], [0.45, 0.32], [0.85, 0.32], [-0.45, -0.32], [0.45, -0.32], [0.85, -0.32]]) { const w = cyl(0.13, 0.13, 0.08, '#23262f', x, 0.14, z, g); w.rotation.x = Math.PI / 2; }
  const p = imo(); p.scale.setScalar(2.6); p.position.set(-0.05, 0.6, 0); g.add(p); return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('imo1', imo()); reg('giant', imo()); reg('hf', half(1));
  { const g = G(); g.userData.items = []; for (let i = 0; i < 26; i++) g.userData.items.push(sph(0.3, STEAM, 0, 0, 0, g)); reg('steam', g); }
  { const g = G(); rbox(2.0, 6.0, 1.6, 0.06, WALL, 0, 3.0, 0, g); for (let f = 0; f < 7; f++) for (let c = -1; c <= 1; c++) rbox(0.4, 0.45, 0.04, 0.04, WIN, c * 0.6, 0.5 + f * 0.8, 0.81, g); reg('bldg', g); }
  { const g = G(); for (let i = 0; i < 6; i++) { const e = elephant(); e.position.set((i % 3) * 1.35, Math.floor(i / 3) * 1.15, Math.floor(i / 3) * -0.1); e.rotation.y = -0.5; g.add(e); } reg('zou', g); }
  { const g = G(); for (let i = 0; i < 5; i++) { const t = truck(); t.position.set(-1.0 + i * 0.25, 0, -i * 1.0); g.add(t); } reg('trucks', g); }
  { const g = G(); cyl(0.45, 0.45, 0.08, '#ffffff', 0, 0, 0, g).rotation.x = Math.PI / 2; const r = cyl(0.48, 0.48, 0.06, RED, 0, 0, -0.02, g); r.rotation.x = Math.PI / 2;
    const h1 = G(); rbox(0.04, 0.3, 0.02, 0.01, '#23262f', 0, 0.15, 0, h1); h1.position.z = 0.06; g.add(h1); const h2 = G(); rbox(0.04, 0.22, 0.02, 0.01, '#23262f', 0, 0.11, 0, h2); h2.position.z = 0.07; g.add(h2);
    g.userData.h1 = h1; g.userData.h2 = h2; reg('clk', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 6; i++) { const b = G(); rbox(0.34, 0.16, 0.008, 0.01, '#5fae6b', 0, 0, 0, b); rbox(0.3, 0.12, 0.004, 0.008, '#cfe9c8', 0, 0, 0.005, b); g.add(b); g.userData.items.push(b); } reg('bills', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 3; i++) { const f = cyl(0.12, 0.25, 0.5, M('#ff7a2f', 0.4), (i - 1) * 0.35, 0.25, 0, g); g.userData.items.push(f); } reg('fire', g); }
}
const PROPS = ['imo1', 'giant', 'hf', 'steam', 'bldg', 'zou', 'trucks', 'clk', 'bills', 'fire'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const mouth = (s, w) => facePt(s, 0, -0.2, 0.42, w);
const chew = (u, lt) => { u.head.scale.set(1.16 + 0.04 * Math.sin(lt * 14), 0.97, 1.1); };
const bigMouth = (u) => u.face({ lid: 0, brow: 0.4, look: [0.3, 0], mouth: 'o', open: 1 });
function hold(s, w, side, p, name, sc, dy = 0) { const u = w.userData; u.reach(side, p); u.hand(side, 'gu');
  const d = s.P[name]; d.visible = true; d.scale.setScalar(sc); d.position.copy(p).add(V(0, dy * sc, 0)); d.rotation.set(0, w.rotation.y, 0); return d; }
function steam(s, lt, t0, o, h = 6, w = 1) { if (lt < t0) return; const g = s.P.steam; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0 + (i % 5) * 0.06, t0 + 1.6 + (i % 4) * 0.2); const a = i * 2.39; const r = (0.3 + 0.5 * e) * w;
    it.visible = e > 0 && e < 1; it.position.set(o.x + Math.cos(a) * r * 0.6, o.y + h * Math.pow(e, 0.6) * (0.5 + (i % 7) / 12), o.z + Math.sin(a) * r * 0.4); it.scale.setScalar(w * (0.25 + 0.5 * e) * (1 - 0.6 * e * e)); }); }

// cold-open event (replayed in "goodbad"): hero snaps a giant yakiimo in two -> steam column -> friend on top shoots into the sky
const GX = 0.3, GS = 6.8, GR = 0.088 * GS;
function snap(lt, s, t0) {
  const u = heroAt(s, -1.45, 0, 0.5, 0.55); const on = lt >= t0;
  const g = s.P.giant; g.visible = true; g.scale.setScalar(GS); g.position.set(GX, GR, 0); g.rotation.set(0, 0, 0);
  const e = ease(k(lt, t0, t0 + 0.25)); g.userData.a.position.set(-0.05 * e, 0, 0); g.userData.a.rotation.set(0, 0.75 * e, -0.15 * e); g.userData.b.position.set(0.06 * e, 0, 0); g.userData.b.rotation.set(0, -0.75 * e, 0.15 * e);
  steam(s, lt, t0 + 0.05, V(GX, GR * 1.4, 0), 7, 1.3);
  const w = s.hero2; w.visible = true; const v = w.userData; const ft = lt - (t0 + 0.08);
  if (ft < 0) { w.position.set(GX + 0.25, 2 * GR - 0.04, 0); w.rotation.set(0, -0.4, 0); v.arm('L', 0.4, 0.5, 0.3); v.arm('R', 0.4, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.2, brow: 0.5, look: [-0.5, 0], mouth: 'smile' }); }
  else { w.position.set(GX + 0.25 + 1.2 * ft, 2 * GR - 0.04 + 10 * ft + 8 * ft * ft, 0); w.rotation.set(0, -0.4, -4 * ft); w.visible = ft < 1.2;
    v.arm('L', 2.7, 0.8, 0.2); v.arm('R', 2.7, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 }); }
  const end = V(GX - 1.2, GR * 1.2, 0.2);
  if (!on) { u.reach('L', end.clone().add(V(0, 0.25, 0.1))); u.reach('R', end.clone().add(V(0.05, -0.15, 0.25))); u.hand('L', 'gu'); u.hand('R', 'gu'); u.face({ lid: 0.1, brow: 0.5, look: [0.6, 0], mouth: 'smile' }); }
  else { u.arm('L', 2.5, 0.8, 0.3); u.arm('R', 2.5, 0.8, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.5], mouth: 'o', open: 1 }); u.head.rotation.x = -0.2; }
  return u;
}

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [-0.45, 2.6, 9.6], p1: [-1.1, 1.45, 4.3], l0: [-0.45, 1.7, 0], l1: [-1.4, 1.4, 0.5], hold: 1.5, dur: 2.2 },
    shake: [[0.25, 0.07, 0.6]], lines: [[0.25, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -13], [0.22, 'crack_rock', -10], [0.3, 'whoosh_gust', -9], [0.45, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: 'パカッ!!', x: 300, y: 1250, rot: -6, color: YEL, size: 90, dur: 0.8 },
      { t: 0.45, text: 'ボフーッ!!', x: 760, y: 560, rot: 8, color: '#ffffff', size: 84, dur: 0.9 },
      { t: 2.2, text: '…あちちっ', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const u = snap(lt, s, 0.25);
      if (lt > 1.6) { s.hero.rotation.y = 0.25; hold(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45), 'hf', 0.9); u.arm('L', 1.4, 0.9, 1.2); u.hand('L', 'pa'); u.head.rotation.x = 0;
        u.face({ lid: 1, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.5 }); u.head.rotation.z = 0.1 * Math.sin(lt * 18); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.6, 'comic_boyon', -12]],
    stamps: [{ t: 2.6, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); hold(s, s.hero, 'R', facePt(s, 0.32, -0.62, 0.45), 'imo1', 1.0);
      u.arm('L', lt > 2.6 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.6 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 2) normal: 20 cm / 300 g
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#a8325a'], show: [], hud: ['焼きいも', '300g'],
    note: '長さ20cm・300g（仮定）',
    cam: { p0: [0.1, 1.65, 5.0], p1: [0.1, 1.6, 4.7], l0: [0.1, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'text_pa', -11], [2.4, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふつうは[20cm]', y: 450, size: 88, border: CY, sub: 'スーパーの焼きいも1本' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.6; return lt > t0 ? [{ t: t0, text: '重さ 300g', x: 540, y: 1180, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.3, 0.3); const p = facePt(s, 0, -0.88, 0.55);
      u.reach('L', p.clone().add(V(-0.2, 0, 0))); u.reach('R', p.clone().add(V(0.2, 0, 0))); u.hand('L', 'gu'); u.hand('R', 'gu');
      const d = s.P.imo1; d.visible = true; d.scale.setScalar(1.05); d.position.copy(p); d.rotation.set(0, 0.3, 0);
      const e = ease(k(lt, 1.0, 1.3)); d.userData.a.position.x = -0.03 * e; d.userData.b.position.x = 0.03 * e;
      if (lt > 1.2) steam(s, lt, 1.2, p.clone().add(V(0.15, 0.05, 0.1)), 0.5, 0.12);
      u.face(lt > 1.3 ? { lid: 0.6, brow: 0.7, look: [0, -0.4], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0, -0.4], mouth: 'smile' }); } },
  // 3) 20 m = 7-storey building
  { sc: 'st', say: ['len'], pre: 0.12, pal: ['#bfe3ff', '#eef8ff', '#a8325a'], show: [], hud: ['長さ', '20m'],
    note: '1階3m（仮定）',
    cam: { p0: [0.2, 2.8, 10.6], p1: [0.2, 2.9, 10.0], l0: [0.2, 2.8, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.8, 'giant_step', -12], [2.6, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '長さ[20m]', y: 450, size: 88, border: CY, sub: '20cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.len + 1.9; return lt > t0 ? [{ t: t0, text: '7階建てのビル', x: 540, y: 1180, h: 96, bg: YEL }] : []; },
    act(lt, s) { const sc = 0.35; const u = heroAt(s, 0.15, 0, 1.6, 0.1, sc);
      const b = s.P.bldg; b.visible = true; b.position.set(1.5, 0, -0.6); b.scale.setScalar(0.7);
      const e = ease(k(lt, 1.6, 2.0)); const g = s.P.giant; g.visible = true; g.scale.setScalar(10); g.rotation.set(0, 0, Math.PI / 2); g.position.set(-1.1, 2.1 + 4 * (1 - e), -0.4);
      u.arm('L', 2.6, 0.5, 0.2); u.arm('R', 2.6, 0.5, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.x = -0.3;
      u.face(lt > 2.0 ? { lid: 0, brow: -1, browY: 1, look: [-0.4, 0.7], mouth: 'o', open: 1 } : { lid: 0.2, brow: 0.3, look: [0, 0.6], mouth: 'o', open: 0.3 }); } },
  // 4) 300 t = 60 elephants
  { sc: 'st', say: ['mass'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#a8325a'], show: [], hud: ['重さ', '300トン'], hudColor: YEL,
    note: 'ゾウ1頭5トン（仮定）',
    cam: { p0: [0.0, 2.3, 8.8], p1: [0.0, 2.2, 8.3], l0: [0.0, 1.5, 0] },
    shake: [[1.3, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [1.3, 'impact_don', -12], [2.6, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '重さ[300トン]', y: 450, size: 86, border: RED, sub: '300g×100³＝100万倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.mass + 2.6; return lt > t0 ? [{ t: t0, text: 'ゾウ60頭ぶん', x: 540, y: 1180, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.3, 0, 1.4, 0.2, 0.8);
      const g = s.P.giant; g.visible = true; g.scale.setScalar(6); g.position.set(-1.2, 0.53, -0.9); g.rotation.set(0, 0.2, 0);
      const z = s.P.zou; z.visible = true; z.scale.setScalar(0.55); z.position.set(0.6, 0, -0.6); z.position.y = Math.max(0, 1.5 - 6 * Math.max(0, lt - 1.0) ** 2);
      u.arm('R', 1.4, 0.9, 0.2); u.hand('R', 'choki'); u.arm('L', 1.4, -0.2, 0.2); u.hand('L', 'pa');
      u.face(lt > 1.3 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0.2], mouth: 'o', open: 0.8 } : { lid: 0.2, brow: 0.3, look: [-0.5, 0.2], mouth: 'smile' }); } },
  // 5) 453 M kcal
  { sc: 'st', say: ['kcal'], pre: 0.12, pal: ['#ffc0c8', '#fff0f2', '#a8325a'], show: [], hud: ['カロリー', '4.5億'], hudColor: YEL,
    note: '焼きいも151kcal/100g（文科省 成分表 八訂）',
    cam: { p0: [0.1, 1.65, 5.0], p1: [0.1, 1.6, 4.7], l0: [0.1, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_eat', -10], [1.8, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[4.5億]kcal', y: 450, size: 90, border: RED, sub: '1本453kcal×100万（試算）' }] : []; },
    stamps: [{ t: 1.2, text: 'パクッ!', x: 800, y: 1050, rot: 8, color: RED, size: 70, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.3, 0.3); const e = Math.sin(Math.PI * k(lt, 0.8, 1.4));
      hold(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45).lerp(mouth(s).add(V(0.12, 0, 0.12)), e), 'hf', 1.0);
      u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa');
      if (e > 0.3) bigMouth(u); else if (lt > 1.4) { chew(u, lt); u.face({ lid: 0.6, brow: 0.7, look: [0.4, 0], mouth: 'flat' }); }
      else u.face({ lid: 0.2, brow: 0.4, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 6) 620 years alone
  { sc: 'st', say: ['yrs'], pre: 0.12, pal: ['#ffe8b0', '#fffaea', '#ff7a2f'], show: [], hud: ['1人で', '620年'], hudColor: YEL,
    note: '1日2,000kcal（仮定）',
    cam: { p0: [0.3, 1.65, 5.2], p1: [0.3, 1.6, 4.9], l0: [0.3, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'countdown_tick', -14], [1.8, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1人で[620年]', y: 450, size: 88, border: RED, sub: '4.53億÷2,000kcal÷365（試算）' }] : []; },
    act(lt, s) { const u = heroAt(s, -0.35, 0, 0.3, 0.3); hold(s, s.hero, 'R', facePt(s, 0.3, -0.62, 0.45), 'hf', 1.0);
      const c = s.P.clk; c.visible = true; c.position.set(0.85, 1.55, 0.2); c.scale.setScalar(0.9); c.userData.h1.rotation.z = -lt * 6; c.userData.h2.rotation.z = -lt * 0.6;
      u.arm('L', 0.3, 0.6, 0.2); u.hand('L', 'pa'); chew(u, lt);
      u.face(lt > 1.6 ? { lid: 0.8, brow: -1, browY: 1, look: [0.5, 0.2], mouth: 'flat' } : { lid: 0.5, brow: 0.5, look: [0.5, 0.2], mouth: 'flat' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); hold(s, s.hero, 'R', facePt(s, 0.35, -0.8, 0.4), 'imo1', 1.0); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) baking takes 417 days
  { sc: 'st', say: ['bake'], pre: 0.12, pal: ['#ffb08a', '#ffeadf', '#d8401f'], show: [], hud: ['焼き上がり', '417日'], hudColor: RED,
    note: '1時間で焼ける（仮定）×100²',
    cam: { p0: [0.0, 2.0, 7.4], p1: [0.0, 1.95, 7.0], l0: [0.0, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'countdown_tick', -14], [2.6, 'text_pa', -11], [3.6, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '焼き上がり[417日]', y: 450, size: 80, border: RED, sub: '熱が届く時間∝大きさ²（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.bake + 0.6; return lt > t0 ? [{ t: t0, text: '1時間 → 1万時間', x: 540, y: 1180, h: 90, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.6, 0, 1.7, 0.35);
      const g = s.P.giant; g.visible = true; g.scale.setScalar(5); g.position.set(0.9, 0.75, -0.6); g.rotation.set(0, -0.15, 0);
      const f = s.P.fire; f.visible = true; f.position.set(0.9, 0, 0.3); f.scale.setScalar(1.3); f.userData.items.forEach((m, i) => { m.scale.y = 1 + 0.25 * Math.sin(lt * 9 + i * 2); });
      const c = s.P.clk; c.visible = true; c.position.set(-0.4, 2.3, 0.4); c.scale.setScalar(0.7); c.userData.h1.rotation.z = -lt * 12; c.userData.h2.rotation.z = -lt * 2;
      u.arm('L', 0.5, 0.3, 0.3); u.arm('R', 1.3, 0.9, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 2.6 ? { lid: 0.85, brow: -1, browY: 1, look: [0.3, 0], mouth: 'o', open: 0.4 } : { lid: 0.4, brow: 0.2, look: [0.6, 0], mouth: 'flat' }); } },
  // 9) 30 trucks
  { sc: 'st', say: ['truck'], pre: 0.12, pal: ['#d8f0ff', '#f4fbff', '#35a0ff'], show: [], hud: ['トラック', '30台'], hudColor: RED,
    note: '1台10トン積み（仮定）',
    cam: { p0: [0.4, 2.2, 7.4], p1: [0.4, 2.1, 7.0], l0: [0.0, 1.0, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_slide', -12], [1.4, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'トラック[30台]', y: 450, size: 86, border: RED, sub: '300トン÷10トン（試算）' }] : []; },
    act(lt, s) { const u = heroAt(s, -0.55, 0, 2.2, 0.4, 0.8);
      const t = s.P.trucks; t.visible = true; t.position.set(0.8 + 2.5 * (1 - ease(k(lt, 0.2, 1.0))), 0, 0);
      u.arm('L', 2.6, 0.5, 0.2); u.arm('R', 2.6, 0.5, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.1], mouth: 'o', open: 0.8 }); } },
  // 10) 720,000 yen
  { sc: 'st', say: ['yen'], pre: 0.12, pal: ['#e2d4ff', '#f6f1ff', '#7a4cff'], show: [], hud: ['焼く熱', '72万円'], hudColor: RED,
    note: '目安単価31円/kWh（公取協 2022）',
    cam: { p0: [0.1, 1.65, 5.2], p1: [0.1, 1.6, 4.8], l0: [0.1, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'coin_toss', -12], [2.0, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '電気代[72万円]', y: 450, size: 86, border: RED, sub: '2.3万kWh×31円（試算）' }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.1);
      const g = s.P.bills; g.visible = true; g.position.set(0, 0, 0); g.userData.items.forEach((b, i) => { const e = k(lt, 0.9 + i * 0.12, 1.9 + i * 0.12); b.position.set(-0.6 + i * 0.25, 2.6 - 2.6 * e, 0.8 + 0.1 * Math.sin(i)); b.rotation.set(0.5 + lt * 2 + i, i, 0.3 * i); b.visible = e > 0 && e < 1; });
      const p = facePt(s, 0, -0.7, 0.55); u.reach('L', p.clone().add(V(-0.2, 0, 0))); u.reach('R', p.clone().add(V(0.2, 0, 0))); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.6 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.2, look: [0, 0.4], mouth: 'flat' }); } },
  // 11) good news / bad news (replay of the cold open)
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: HOOK, show: [], hud: ['外はこげて', '中は生'], hudColor: RED, hero2: true,
    cam: { p0: [-0.45, 2.6, 9.6], p1: [-0.45, 2.5, 9.0], l0: [-0.45, 1.7, 0] },
    shake: [[0.6, 0.05, 0.5]], lines: [[0.6, 0.6]],
    sfx: [[0.55, 'crack_rock', -11], [0.65, 'whoosh_gust', -11], [2.6, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.4; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：1年アツアツ', x: 540, y: 470, h: 84, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：中は生', x: 540, y: 600, h: 84, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 0.6, text: 'ボフーッ!!', x: 760, y: 1000, rot: 8, color: '#ffffff', size: 70, dur: 0.9 }],
    act(lt, s) { const u = snap(lt, s, 0.6);
      if (lt > 2.4) { u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.head.rotation.x = 0; u.face({ lid: 0, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.6 }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.1, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); hold(s, s.hero, 'R', facePt(s, 0.32, -0.62, 0.45), 'imo1', 1.0);
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  M(SKIN).color.set(SKIN);
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  for (const n of ['imo1', 'giant']) { const d = s.P[n].userData; d.a.position.set(0, 0, 0); d.a.rotation.set(0, 0, 0); d.b.position.set(0, 0, 0); d.b.rotation.set(0, 0, 0); }
  s.P.steam.userData.items.forEach(it => { it.visible = true; });
  s.hero.scale.setScalar(1); s.hero2.position.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[焼きいも]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['焼きいも', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
