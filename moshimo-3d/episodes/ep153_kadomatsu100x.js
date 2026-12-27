// ep153_kadomatsu100x (pop / arm C 身近な物が一発で巨大化): もしも門松が一発で100倍の大きさになったら？
// 型は sp_geppu2x / ep151。台本・数字・小道具は自作。
// 前提（試算・仮定）: 家庭用の門松 高さ1m・竹の太さ8cm・根元の直径40cm・重さ10kg
//   長さ×100：高さ100m（1階3.3m→30階）、竹8m→切り口50.3m²＝31畳、重さ×100万＝1万t＝25tトラック400台
//   冬至ごろ東京の南中高度 90-35.7-23.3=31°→影 100/tan31°=166m、根元40m→1,257m²＝テニスコート261m²×4.8
//   見える距離 3.57√100=35.7km、2本1組で2万t
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep153_kadomatsu100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffd9c2', '#fff4ea', '#c8372d'];
const SKIN = '#ffd3ad';
const BAM = M('#4fa64a', 0.45), BAMD = M('#3b8a3a', 0.5), CUT = M('#efe2a8', 0.6), STRAW = M('#d9b56a', 0.8), ROPE = M('#8a5a2b', 0.7),
  PINE = M('#2f6e3a', 0.7), PLUM = M('#ff6f8f', 0.5), WHITE = M('#ffffff', 0.5);

// kadomatsu: unit height (tallest bamboo top = 1.0), base radius 0.2
function kadomatsu() { const g = G();
  cyl(0.2, 0.22, 0.34, STRAW, 0, 0.17, 0, g);
  for (const y of [0.07, 0.17, 0.27]) cyl(0.213, 0.213, 0.025, ROPE, 0, y, 0, g);
  cyl(0.19, 0.19, 0.02, M('#6b4a2a', 0.9), 0, 0.345, 0, g);
  for (const [x, z, h] of [[0, -0.03, 1.0], [-0.075, 0.05, 0.82], [0.075, 0.05, 0.68]]) {
    cyl(0.042, 0.042, h - 0.3, BAM, x, 0.3 + (h - 0.3) / 2, z, g);
    for (let y = 0.5; y < h - 0.05; y += 0.2) cyl(0.046, 0.046, 0.015, BAMD, x, y, z, g);
    const c = cyl(0.058, 0.058, 0.006, CUT, x, h, z, g); c.rotation.x = 0.75; c.scale.set(0.75, 1, 1); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; sph(0.075, PINE, Math.cos(a) * 0.15, 0.4 + (i % 2) * 0.04, Math.sin(a) * 0.15, g, 1.2, 0.6, 1.2); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; sph(0.022, i % 2 ? WHITE : PLUM, Math.cos(a) * 0.12, 0.47, Math.sin(a) * 0.12 + 0.03, g); }
  return g; }
function bamTop() { const g = G(); cyl(2.2, 2.2, 1.2, BAM, 0, 0.6, 0, g); cyl(2.25, 2.25, 0.12, BAMD, 0, 0.35, 0, g); cyl(2.0, 2.0, 0.03, CUT, 0, 1.2, 0, g);
  for (let i = 0; i < 6; i++) { const t = rbox(0.62, 0.02, 1.25, 0.01, M('#cfe0a0', 0.8), -1.0 + (i % 3) * 0.68, 1.22, -0.6 + Math.floor(i / 3) * 1.3, g); t.rotation.y = 0; }
  return g; }
function bldg() { const g = G(); rbox(1.4, 6.0, 1.2, 0.05, '#9fb3c8', 0, 3.0, 0, g);
  for (let r = 0; r < 14; r++) for (let c = 0; c < 3; c++) rbox(0.28, 0.2, 0.02, 0.01, '#e8f4ff', -0.4 + c * 0.4, 0.4 + r * 0.4, 0.61, g); return g; }
function truck() { const g = G(); rbox(0.9, 0.42, 0.42, 0.04, '#e8eef4', -0.12, 0.38, 0, g); rbox(0.3, 0.36, 0.4, 0.06, '#3d7be0', 0.5, 0.35, 0, g);
  rbox(0.04, 0.16, 0.34, 0.02, '#bfe6ff', 0.66, 0.42, 0, g);
  for (const [x, z] of [[-0.35, 0.2], [-0.35, -0.2], [0.45, 0.2], [0.45, -0.2]]) { const w = cyl(0.09, 0.09, 0.06, '#23262f', x, 0.1, z, g); w.rotation.x = Math.PI / 2; } return g; }
function house() { const g = G(); rbox(1.0, 0.75, 0.8, 0.04, '#fff4e0', 0, 0.375, 0, g);
  for (const s of [-1, 1]) { const r = rbox(0.62, 0.06, 0.92, 0.02, '#d8473c', s * 0.25, 0.9, 0, g); r.rotation.z = -s * 0.6; }
  rbox(0.2, 0.36, 0.02, 0.02, '#8a5a2b', 0, 0.18, 0.41, g); rbox(0.22, 0.18, 0.02, 0.02, '#bfe6ff', 0.3, 0.45, 0.41, g); return g; }
function court() { const g = G(); rbox(2.4, 0.03, 1.1, 0.01, '#3d9a5a', 0, 0.015, 0, g);
  for (const z of [-0.5, 0.5]) rbox(2.3, 0.012, 0.02, 0.004, WHITE, 0, 0.035, z, g); for (const x of [-1.15, 1.15]) rbox(0.02, 0.012, 1.02, 0.004, WHITE, x, 0.035, 0, g);
  rbox(0.02, 0.12, 1.1, 0.005, WHITE, 0, 0.08, 0, g); return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('kado', kadomatsu()); reg('kado2', kadomatsu()); reg('mini', kadomatsu()); reg('btop', bamTop()); reg('bldg', bldg()); reg('house', house()); reg('court', court());
  for (const n of ['tr1', 'tr2', 'tr3', 'tr4']) reg(n, truck());
  reg('shadow', rbox(1, 0.01, 1, 0.005, M('#20243a', 0.95)));
}
const PROPS = ['kado', 'kado2', 'mini', 'btop', 'bldg', 'house', 'court', 'tr1', 'tr2', 'tr3', 'tr4', 'shadow'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
// hold a mini kadomatsu in the right hand
function holdMini(s, p, sc = 0.32) { const u = s.hero.userData; const m = s.P.mini; m.visible = true; m.scale.setScalar(sc); m.rotation.set(0, s.hero.rotation.y, 0);
  m.position.copy(p).add(V(0, -0.03, 0)); u.reach('R', p); u.hand('R', 'gu'); return m; }
function kadoAt(s, n, sc, x, z, ry = 0) { const g = s.P[n]; g.visible = true; g.scale.setScalar(sc); g.position.set(x, 0, z); g.rotation.set(0, ry, 0); return g; }

// cold-open event (replayed in "size"): a kadomatsu pops to 100x and launches the friend into the sky
const KX = 1.1, KZ = -0.9, KS = 7.0;
function grow(lt, s, t0) {
  const u = heroAt(s, -1.0, 0, 1.4, 0.3);
  const e = k(lt, t0, t0 + 0.35); const sc = e <= 0 ? 0.85 : 0.85 + (KS - 0.85) * (ease(e) + 0.12 * Math.sin(e * Math.PI) * (1 - e));
  kadoAt(s, 'kado', sc, KX, KZ);
  const w = s.hero2; w.visible = true; const v = w.userData; const ft = lt - (t0 + 0.12);
  if (ft < 0) { w.position.set(KX + 0.05, 0, KZ + 0.55); w.rotation.set(0, -0.3, 0); v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 2.4, 0.4, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
    v.face({ lid: 0.3, brow: 0.5, look: [-0.4, 0.2], mouth: 'smile' }); }
  else { w.position.set(KX + 0.05 + 2.2 * ft, 14 * ft - 3 * ft * ft, KZ + 0.55 + 1.0 * ft); w.rotation.set(0, -0.3, -6 * ft); w.visible = ft < 1.2;
    v.arm('L', 2.7, 0.8, 0.2); v.arm('R', 2.7, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 }); }
  u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
  u.face(lt < t0 + 1.1 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.5], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.5, look: [0.5, 0.3], mouth: 'smile' });
  return u;
}

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.2, 4.0, 15.5], p1: [-1.15, 1.48, 5.0], l0: [0.2, 3.4, -0.8], l1: [-1.0, 1.36, 1.4], hold: 1.5, dur: 2.2 },
    shake: [[0.3, 0.08, 0.6]], lines: [[0.2, 0.8]],
    sfx: [[0.0, 'whoosh_slide', -12], [0.15, 'impact_don', -10], [0.4, 'comic_surprise', -12], [0.5, 'whoosh_slide', -13], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.15, text: 'ドーン!!', x: 560, y: 560, rot: -6, color: YEL, size: 104, dur: 0.9 },
      { t: 0.5, text: 'わ〜!?', x: 820, y: 320, rot: 8, color: '#ffffff', size: 64, dur: 0.9 },
      { t: 2.2, text: '…よいお年を♪', x: 540, y: 1330, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { const u = grow(lt, s, 0.12);
      if (lt > 1.55) { u.arm('L', 0.4, 0.4, 0.2); u.arm('R', 2.5, 0.5, 0.3); u.hand('L', 'pa'); u.hand('R', 'choki'); u.head.rotation.z = -0.12;
        u.face({ lid: 0.55, brow: 0.6, look: [0.1, 0], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.0, 'comic_boyon', -12]],
    stamps: [{ t: 2.0, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdMini(s, facePt(s, 0.3, -0.65, 0.42)); u.arm('L', 0.3, 0.3, 0.2); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, 0.2], mouth: 'smile' }); } },
  // 2) normal: 1 m / 8 cm
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#d8ecc4', '#f4fbec', '#3f8f3a'], show: [], hud: ['門松', '高さ1m'],
    note: '家庭用 高さ1m・竹8cm（仮定）',
    cam: { p0: [0.2, 1.5, 5.0], p1: [0.2, 1.45, 4.6], l0: [0.2, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.1, 'text_pa', -11], [2.9, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふつうは[1m]', y: 450, size: 88, border: CY, sub: '家庭用の門松' }] : []; },
    tags(lt) { const t0 = this.lt.first + 2.1; return lt > t0 ? [{ t: t0, text: '竹の太さ 8cm', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { kadoAt(s, 'kado', 1.1, 0.55, 0.2, -0.2); const u = heroAt(s, -0.35, 0, 0.45, 0.25);
      u.reach('R', V(0.55, 1.08 + 0.02 * Math.sin(lt * 4), 0.24)); u.hand('R', 'pa'); u.arm('L', 1.0, 0.6, 1.0); u.hand('L', 'choki');
      u.face(lt > 2.1 ? { lid: 0.5, brow: 0.6, look: [0.4, 0.1], mouth: 'o', open: 0.3 } : { lid: 0.2, brow: 0.4, look: [0.5, 0.2], mouth: 'smile' }); } },
  // 3) 100 m (replay of cold open) + building
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#bfe3ff', '#eef8ff', '#1f6fd0'], show: [], hud: ['高さ', '100m'], hero2: true,
    note: '高さ1m×100・1階3.3m（試算）',
    cam: { p0: [0.0, 4.0, 16.0], p1: [0.0, 3.9, 15.0], l0: [0.0, 3.3, -0.8] },
    shake: [[0.55, 0.05, 0.5]], lines: [[0.4, 0.6]],
    sfx: [[0.4, 'whoosh_slide', -12], [0.55, 'impact_don', -11], [0.7, 'comic_surprise', -13], [2.6, 'text_pa', -11]],
    stamps: [{ t: 0.55, text: 'ドーン!!', x: 640, y: 1120, rot: -6, color: YEL, size: 76, dur: 0.9 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '高さ[100m]', y: 450, size: 88, border: CY, sub: '1m×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.size + 2.3; return lt > t0 ? [{ t: t0, text: '30階建てのビルと同じ', x: 540, y: 620, h: 92, bg: YEL }] : []; },
    act(lt, s) { grow(lt, s, 0.55); const b = s.P.bldg; b.visible = lt > 2.0; b.position.set(-2.7, 6 * (1 - ease(k(lt, 2.0, 2.5))) * 0, -1.0); b.scale.set(1, 1.17 * ease(k(lt, 2.0, 2.5)) + 0.001, 1); } },
  // 4) bamboo cut face 8 m = 31 tatami
  { sc: 'st', say: ['bamboo'], pre: 0.12, pal: ['#e4f5c8', '#f7fdec', '#4f9a2a'], show: [], hud: ['竹の太さ', '8m'],
    note: '直径8m→約50㎡÷1畳1.62㎡（試算）',
    cam: { p0: [0.0, 5.4, 6.8], p1: [0.0, 5.2, 6.3], l0: [0.0, 1.5, -0.2] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_boyon', -12], [3.3, 'comic_jajean', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '竹の太さ[8m]', y: 450, size: 88, border: CY, sub: '8cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.bamboo + 3.2; return lt > t0 ? [{ t: t0, text: '切り口だけで 31畳', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const b = s.P.btop; b.visible = true; b.position.set(0, -0.2, -0.3);
      const run = Math.sin(lt * 2.2) * 0.7; const u = heroAt(s, run, 1.0 + 0.05 * Math.abs(Math.sin(lt * 9)), 0.3, Math.cos(lt * 2.2) > 0 ? 0.9 : -0.9);
      if (lt > 3.2) { s.hero.position.x = 0; s.hero.rotation.y = 0; u.arm('L', 0.3, 1.5, 0.1); u.arm('R', 0.3, 1.5, 0.1); u.hand('L', 'pa'); u.hand('R', 'pa');
        u.face({ lid: 0.3, brow: 0.6, look: [0, 0.2], mouth: 'smile' }); }
      else { u.arm('L', 1.2, 0.3, 1.2); u.arm('R', -0.6, 0.3, 1.2); u.hand('L', 'gu'); u.hand('R', 'gu'); u.face({ lid: 0, brow: 0.3, look: [0.3, 0], mouth: 'o', open: 0.5 }); } } },
  // 5) 10,000 t = 400 trucks
  { sc: 'st', say: ['weight'], pre: 0.12, pal: ['#ffe1a8', '#fff7e6', '#d07a1a'], show: [], hud: ['重さ', '1万トン'], hudColor: YEL,
    note: '重さ10kg（仮定）×100万・25tトラック',
    cam: { p0: [0.6, 2.6, 9.6], p1: [0.6, 2.5, 9.0], l0: [0.4, 1.8, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.8, 'giant_fall', -13], [2.7, 'text_pa', -11], [3.9, 'comic_tsukkomi', -12]],
    shake: [[1.8, 0.04, 0.4]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[1万トン]', y: 450, size: 92, border: CY, sub: '10kg×100万（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.weight + 2.7; return lt > t0 ? [{ t: t0, text: 'トラック 400台ぶん', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const e = ease(k(lt, 1.2, 1.8)); const g = kadoAt(s, 'kado', 4.2, -1.7, -0.9); g.position.y = 6 * (1 - e);
      ['tr1', 'tr2', 'tr3', 'tr4'].forEach((n, i) => { const t = s.P[n]; t.visible = lt > 2.4 + i * 0.15; t.position.set(0.55 + (i % 2) * 1.05, 0, -1.5 + Math.floor(i / 2) * 1.0); t.rotation.set(0, -0.3, 0); t.scale.setScalar(0.9); });
      const u = heroAt(s, -0.75, 0, 1.7, 0.2); u.reach('R', V(-1.3, 1.9, 1.4)); u.hand('R', 'choki'); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
      u.face(lt > 3.6 ? { lid: 0.85, brow: -1, browY: 1, look: [0.6, 0.0], mouth: 'flat' } : { lid: 0, brow: -0.9, browY: 1, look: [-0.5, 0.5], mouth: 'o', open: 0.6 }); } },
  // 6) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdMini(s, facePt(s, 0.3, -0.72, 0.42)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 7) winter shadow 170 m
  { sc: 'st', say: ['shadow'], pre: 0.12, pal: ['#c9d4f0', '#e9eefa', '#4a5fb0'], show: [], hud: ['影', '170m'], hudColor: RED, hero2: true,
    note: '冬至の東京 南中高度 約31°（試算）',
    cam: { p0: [0.2, 3.4, 11.8], p1: [0.2, 3.3, 11.2], l0: [0.2, 2.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.3, 'whoosh_slide', -14], [2.8, 'comic_shock2', -13], [3.6, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '影が[170m]', y: 450, size: 88, border: RED, sub: '冬の真昼でも（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.shadow + 3.4; return lt > t0 ? [{ t: t0, text: 'ご近所がずっと日かげ', x: 540, y: 620, h: 92, bg: YEL }] : []; },
    act(lt, s) { kadoAt(s, 'kado', 5.0, -1.5, -1.1); const L = 1 + 4 * ease(k(lt, 1.0, 2.6));
      const sh = s.P.shadow; sh.visible = true; sh.scale.set(L, 1, 1.5); sh.position.set(-1.5 + L / 2, 0.012, -0.4); sh.rotation.set(0, -0.12, 0);
      const h = s.P.house; h.visible = true; h.position.set(1.5, 0, -0.7); h.rotation.set(0, -0.3, 0); h.scale.setScalar(1.0);
      const w = s.hero2; w.visible = true; w.position.set(0.85, 0, 0.6); w.rotation.set(0, -0.2, 0); const v = w.userData; const dark = lt > 2.6;
      v.reach('L', V(1.0, 1.05, 0.75)); v.reach('R', V(0.7, 1.05, 0.75)); v.hand('L', 'pa'); v.hand('R', 'pa'); w.position.x += dark ? 0.015 * Math.sin(lt * 50) : 0;
      v.face(dark ? { lid: 0.2, brow: -1, browY: 1, look: [-0.4, 0.4], mouth: 'o', open: 0.4 } : { lid: 0.4, brow: 0.5, look: [-0.3, 0.2], mouth: 'smile' });
      const u = heroAt(s, -0.55, 0, 1.7, 0.4); u.reach('R', V(-1.3, 2.3, 1.2)); u.hand('R', 'choki'); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
      u.face(dark ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.7 } : { lid: 0, brow: -0.6, browY: 1, look: [-0.5, 0.5], mouth: 'o', open: 0.4 }); } },
  // 8) base 40 m = 5 tennis courts
  { sc: 'st', say: ['base'], pre: 0.12, pal: ['#ffd6e0', '#fff1f4', '#d0466e'], show: [], hud: ['根元', '40m'], hudColor: RED,
    note: '根元40cm（仮定）→約1,260㎡（試算）',
    cam: { p0: [0.9, 2.4, 8.6], p1: [0.9, 2.3, 8.0], l0: [0.4, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'whoosh_slide', -15], [2.9, 'text_pa', -11], [3.4, 'comic_tsukkomi', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '根元[40m]', y: 450, size: 88, border: RED, sub: '40cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.base + 2.9; return lt > t0 ? [{ t: t0, text: 'テニスコート 5面ぶん', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { kadoAt(s, 'kado', 9.0, -1.5, -2.0);
      const c = s.P.court; c.visible = true; c.position.set(1.9, 0, 0.6); c.rotation.set(0, -0.5, 0);
      const r = 2.15, a = -0.2 + 0.45 * Math.min(lt, 3.0) / 3.0; const u = heroAt(s, -1.5 + Math.sin(a + 0.9) * r, 0.04 * Math.abs(Math.sin(lt * 9)), -2.0 + Math.cos(a + 0.9) * r, a + 0.9 + Math.PI / 2);
      if (lt > 2.9) { s.hero.rotation.y = 0.2; u.arm('L', 0.2, 0.3, 0.2); u.arm('R', 0.2, 0.3, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.85, brow: -1, browY: 1, look: [0.3, 0], mouth: 'o', open: 0.5 }); }
      else { u.arm('L', 1.2, 0.3, 1.2); u.arm('R', -0.6, 0.3, 1.2); u.hand('L', 'gu'); u.hand('R', 'gu'); u.face({ lid: 0.3, brow: -0.6, browY: 1, look: [0.3, 0], mouth: 'flat' }); } } },
  // 9) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0e4', '#effbf6', '#1aa37a'], show: [], hud: ['2本1組', '2万トン'], hudColor: RED, hero2: true,
    note: '見える距離 3.57×√100m（試算）',
    cam: { p0: [0.0, 3.0, 10.0], p1: [0.0, 2.9, 9.4], l0: [0.0, 2.0, -0.6] },
    sfx: [[0.3, 'comic_pico', -12], [3.1, 'impact_don', -13], [3.3, 'comic_shock2', -13], [5.3, 'comic_boyon', -12]],
    shake: [[3.1, 0.04, 0.4]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 3.1; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：36km先から見える', x: 540, y: 470, h: 78, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：2本1組で2万トン', x: 540, y: 600, h: 78, bg: RED, fg: '#ffffff' }); return r; },
    act(lt, s) { const late = lt > 3.1; kadoAt(s, 'kado', 5.0, -2.0, -1.0);
      if (late) { const g = kadoAt(s, 'kado2', 5.0, 2.0, -1.0); g.position.y = 6 * (1 - ease(k(lt, 3.0, 3.25))); }
      const u = heroAt(s, -0.7, 0, 1.4, 0.15); const w = s.hero2; w.visible = true; w.position.set(0.7, 0, 1.4); w.rotation.set(0, -0.15, 0); const v = w.userData;
      if (!late) { u.reach('R', facePt(s, 0.12, 0.12, 0.25)); u.hand('R', 'pa'); u.arm('L', 2.6, 0.6, 0.2); u.hand('L', 'pa'); u.face({ lid: 0.4, brow: 0.6, look: [0.2, 0.4], mouth: 'smile' });
        v.arm('L', 2.6, 0.6, 0.2); v.arm('R', 2.6, 0.6, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.5, brow: 0.6, look: [-0.3, 0.3], mouth: 'smile' }); }
      else { u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.5, 0.4], mouth: 'o', open: 0.8 });
        v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 0.3, 0.3, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.8, brow: -1, browY: 1, look: [-0.3, -0.2], mouth: 'flat' }); } } },
  // 10) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.35, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.1, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '飾りたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1495, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.0, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdMini(s, facePt(s, 0.3, -0.68, 0.42)); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa');
      u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  M(SKIN).color.set(SKIN);
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero2.position.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[門松]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['門松', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
