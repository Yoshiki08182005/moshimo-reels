// ep169_fukubukuro100x (pop / arm C 身近な物が一発で巨大化): もしも福袋が一発で100倍になったら？
// 型は sp_geppu2x / ep164。台本・数字・小道具は自作。
// 前提（試算・仮定）: 福袋 高さ50cm×幅40cm×奥行20cm・中身3kg（仮定）。予算は6割以上が1万円未満（くふう生活者総合研究所 2025）
//   長さ×100：高さ50m（1階3m→16.7階）。容量×100万：0.04m³→4万m³ ÷ 25mプール(25×13×1.2=390m³)＝約100杯
//   セーター着丈70cm→70m（ジャンボ機 約70m）。1000種類以上（PPIH 2027初売り）×4万m³÷東京ドーム124万m³＝32杯
//   重さ×100万＝3,000t（電車1両30t→100両）。紙の強さ∝断面積×1万 → 負担は100倍＝底が抜ける
import { run, THREE, V, clamp, ease, canvasTex } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep169_fukubukuro100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffe6c9', '#fff7ec', '#e0455a'];
const SKIN = '#ffd3ad';
const BAG = M('#e23a3a', 0.6), BAGD = M('#a9242a', 0.6), GOLD = M('#ffcf3a', 0.35), WHITE = M('#ffffff', 0.6);
let FUKU = null;
const fukuMat = () => FUKU || (FUKU = new THREE.MeshStandardMaterial({ roughness: 0.6, transparent: true, map: canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#c8202a'; g.font = 'bold 170px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('福', 128, 136); }) }));

// lucky bag: origin at bottom centre, height 1.0, width 0.8, depth 0.4, front = +z
function fbag() { const g = G();
  rbox(0.8, 1.0, 0.4, 0.03, BAG, 0, 0.5, 0, g);
  rbox(0.82, 0.08, 0.42, 0.02, GOLD, 0, 0.93, 0, g);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), fukuMat()); lab.position.set(0, 0.5, 0.205); g.add(lab);
  for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 8, 20, Math.PI), GOLD); h.position.set(sx * 0.2, 1.0, 0); g.add(h); }
  return g; }
function gift(c) { const g = G(); rbox(1, 0.8, 1, 0.06, c, 0, 0, 0, g); rbox(1.02, 0.82, 0.14, 0.02, GOLD, 0, 0, 0, g); rbox(0.14, 0.82, 1.02, 0.02, GOLD, 0, 0, 0, g);
  sph(0.14, GOLD, -0.1, 0.44, 0, g, 1, 0.6, 0.6); sph(0.14, GOLD, 0.1, 0.44, 0, g, 1, 0.6, 0.6); return g; }
function bldg16() { const g = G(); rbox(3.0, 6.0, 2.2, 0.05, '#a9bcd0', 0, 3.0, 0, g);
  for (let r = 0; r < 16; r++) for (let c = 0; c < 4; c++) rbox(0.45, 0.2, 0.02, 0.02, '#e8f4ff', -1.05 + c * 0.7, 0.3 + r * 0.36, 1.11, g); return g; }
function sweater() { const g = G(); const K = M('#3f7fd8', 0.8), KD = M('#2c5fae', 0.8);
  rbox(0.56, 0.7, 0.06, 0.04, K, 0, 0, 0, g); rbox(0.56, 0.08, 0.065, 0.02, KD, 0, -0.32, 0, g);
  for (const sx of [-1, 1]) { const s = rbox(0.18, 0.56, 0.055, 0.04, K, sx * 0.4, 0.05, 0, g); s.rotation.z = sx * 0.55; }
  rbox(0.2, 0.06, 0.07, 0.03, KD, 0, 0.34, 0, g); for (const y of [0.15, -0.05]) rbox(0.56, 0.05, 0.066, 0.01, WHITE, 0, y, 0, g); return g; }
function jet() { const g = G(); const B = M('#f4f6fa', 0.4);
  const f = caps(0.35, 6.3, B, 0, 1.0, 0, g); f.rotation.z = Math.PI / 2; sph(0.36, B, 2.5, 1.18, 0, g, 1.6, 0.9, 0.9);
  rbox(1.2, 0.08, 6.0, 0.04, B, 0.2, 0.85, 0, g); rbox(0.6, 0.06, 2.0, 0.03, B, -3.0, 1.1, 0, g); rbox(0.8, 1.2, 0.08, 0.04, M('#2f6bd8', 0.4), -3.1, 1.7, 0, g);
  rbox(5.6, 0.08, 0.72, 0.02, M('#2f6bd8', 0.4), 0, 1.02, 0, g); for (const z of [-1.4, 1.4]) caps(0.16, 0.5, '#9aa4b5', 0.5, 0.65, z, g).rotation.z = Math.PI / 2;
  for (const x of [1.8, -0.3]) cyl(0.08, 0.08, 0.5, '#23262f', x, 0.35, 0, g); return g; }
function grid(nx, nz, gap, make) { const g = G(); for (let i = 0; i < nx * nz; i++) { const o = make(); o.position.set((i % nx - (nx - 1) / 2) * gap, 0, (Math.floor(i / nx) - (nz - 1) / 2) * gap); g.add(o); } return g; }
function pool() { const g = G(); rbox(0.9, 0.12, 0.5, 0.02, '#e8eef4', 0, 0.06, 0, g); rbox(0.8, 0.13, 0.4, 0.02, '#3cb4f0', 0, 0.07, 0, g); return g; }
function dome() { const g = G(); sph(0.5, '#f4f6fa', 0, 0, 0, g, 1, 0.42, 1); cyl(0.52, 0.52, 0.1, '#c9d2de', 0, 0.02, 0, g); return g; }
function train() { const g = G(); for (let i = 0; i < 4; i++) { const x = -i * 6.3;
  rbox(6.0, 1.5, 1.3, 0.15, '#d9dde4', x, 1.05, 0, g); rbox(6.02, 0.14, 1.32, 0.04, '#3fae6a', x, 0.75, 0, g);
  for (let j = 0; j < 5; j++) rbox(0.7, 0.45, 1.34, 0.05, '#cfe9ff', x - 2.2 + j * 1.1, 1.35, 0, g); } return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('fb', fbag()); reg('mini', fbag()); reg('bldg', bldg16()); reg('swt', sweater()); reg('jet', jet());
  reg('pools', grid(10, 10, 0.5, pool)); reg('domes', grid(8, 4, 0.9, dome)); reg('trains', train());
  ['#ff7aa8', '#5bc0ff', '#7ad36a', '#ffb23a', '#b88cff', '#ff6a5a'].forEach((c, i) => reg('bx' + i, gift(c)));
}
const BX = [0, 1, 2, 3, 4, 5].map(i => 'bx' + i);
const PROPS = ['fb', 'mini', 'bldg', 'swt', 'jet', 'pools', 'domes', 'trains', ...BX];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
function holdMini(s, p, sc = 0.5) { const u = s.hero.userData; const m = s.P.mini; m.visible = true; m.scale.setScalar(sc); m.rotation.set(0, s.hero.rotation.y, 0.1);
  m.position.copy(p).add(V(-0.04 * sc, -1.0 * sc, 0.05)); u.reach('R', p); u.hand('R', 'gu'); return m; }
const pop = (e, sc0, sc1) => e <= 0 ? sc0 : sc0 + (sc1 - sc0) * (ease(e) + 0.12 * Math.sin(e * Math.PI) * (1 - e));

// boxes pouring out of the bottom (start under the bag at height y0, land spread on the ground)
const LAND = [[-1.6, 1.2], [0.2, 1.8], [1.9, 1.0], [-0.6, -0.4], [1.0, -0.6], [2.8, 0.2]];
function pour(s, ft, cx, cz, y0, sc) { BX.forEach((n, i) => { const b = s.P[n]; const t = ft - i * 0.06; b.visible = t > 0; if (t <= 0) return;
  const [lx, lz] = LAND[i]; const e = Math.min(t / 0.45, 1); const x = cx + (lx * sc / 4.0 + 0.2 * i - 0.5) * e, z = cz + lz * sc / 4.0 * e;
  const yl = 0.4 * sc / 2.2 + (i === 1 ? 0.8 * sc / 2.2 : 0); const y = e < 1 ? y0 + (yl - y0) * e * e : yl + 0.25 * Math.abs(Math.sin((t - 0.45) * 7)) * Math.exp(-(t - 0.45) * 4);
  b.position.set(x, y, z); b.scale.setScalar(sc / 2.2); b.rotation.set(0.4 * i * e, 0.7 * i, 0.3 * (1 - e)); }); }

// cold-open event (replayed in "bottom"): the friend holds up a lucky bag, it pops to 100x, the bottom gives way, gift boxes pour out and bounce the friend into the sky
const LX = 1.5, LZ = -0.4, KS = 3.6;
function event(lt, s, tg, t0 = -1) {
  const u = heroAt(s, -1.1, 0, 1.4, 0.3);
  const w = s.hero2; w.visible = true; const v = w.userData; const ft = lt - tg;
  const sc = t0 >= 0 ? pop(k(lt, t0, t0 + 0.3), 0.45, KS) : KS;
  const f2 = ft - 0.25; const fx = f2 > 0 ? 3.0 * f2 + 1.0 * f2 * f2 : 0, fy = f2 > 0 ? 8 * f2 + 2 * f2 * f2 : 0;
  w.position.set(LX + fx, fy, LZ); w.rotation.set(0, -0.35, f2 > 0 ? -0.6 * Math.min(f2, 0.8) : 0); w.visible = f2 < 1.4;
  const hp = V(LX + fx, 2.2 + fy, LZ + 0.2);
  const g = s.P.fb; g.visible = w.visible; g.scale.setScalar(sc); g.position.copy(hp).add(V(0, -0.05, -0.1 * sc)); g.rotation.set(0, -0.35, 0.03 * Math.sin(lt * 3) + (ft > 0 && ft < 0.3 ? 0.06 * Math.sin(lt * 40) : 0));
  if (ft > 0) pour(s, ft, LX - 0.2, LZ + 0.2, 2.4, KS);
  v.reach('L', hp.clone().add(V(-0.15, 0, 0))); v.reach('R', hp.clone().add(V(0.15, 0, 0))); v.hand('L', 'gu'); v.hand('R', 'gu');
  v.face(ft > 0 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 } : (t0 >= 0 && lt > t0 + 0.1) ? { lid: 0, brow: -1, browY: 1, look: [0, 0.7], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.5, look: [-0.3, 0.4], mouth: 'smile' });
  u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
  u.face(lt < tg + 1.0 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.6], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.5, look: [0.5, 0.4], mouth: 'smile' });
  return u;
}

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.6, 3.8, 17.0], p1: [-1.25, 1.5, 5.0], l0: [1.0, 3.0, -0.4], l1: [-1.1, 1.36, 1.4], hold: 1.5, dur: 2.2 },
    shake: [[0.1, 0.08, 0.5], [0.45, 0.08, 0.5]], lines: [[0.08, 0.8]],
    sfx: [[0.0, 'whoosh_slide', -12], [0.1, 'impact_don', -10], [0.4, 'collapse', -11], [0.6, 'comic_boyon', -11], [0.8, 'comic_fall', -13], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.1, text: 'ボンッ!!', x: 540, y: 560, rot: -6, color: YEL, size: 104, dur: 0.5 },
      { t: 0.45, text: 'ドサーッ!!', x: 700, y: 900, rot: 8, color: '#ffffff', size: 80, dur: 0.9 },
      { t: 2.2, text: '…福、来たね♪', x: 540, y: 1330, rot: -5, color: '#ffffff', size: 58, dur: 0.8 }],
    act(lt, s) { const u = event(lt, s, 0.4, 0.08);
      if (lt > 1.55) { u.arm('L', 0.4, 0.4, 0.2); u.arm('R', 2.5, 0.5, 0.3); u.hand('L', 'pa'); u.hand('R', 'choki'); u.head.rotation.z = -0.12;
        u.face({ lid: 0.55, brow: 0.6, look: [0.1, 0], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.0, 'comic_boyon', -12]],
    stamps: [{ t: 2.0, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdMini(s, facePt(s, 0.42, -0.55, 0.4), 0.5); u.arm('L', 0.3, 0.3, 0.2); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, 0.2], mouth: 'smile' }); } },
  // 2) normal: 50 cm / budget
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#fbe7c6', '#fff8ec', '#c98a2a'], show: [], hud: ['福袋', '高さ50cm'],
    note: 'くふう生活者総合研究所（2025）',
    cam: { p0: [0.2, 1.5, 5.0], p1: [0.2, 1.45, 4.6], l0: [0.3, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.7, 'coin_toss', -13], [3.9, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふつうは[50cm]', y: 450, size: 88, border: CY, sub: '福袋の高さ（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 2.6; return lt > t0 ? [{ t: t0, text: '予算は6割が1万円未満', x: 540, y: 620, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.45, 0.3); holdMini(s, facePt(s, 0.42, -0.55, 0.4), 0.5);
      u.arm('L', 1.0, 0.6, 1.0); u.hand('L', 'choki');
      u.face(lt > 2.6 ? { lid: 0.5, brow: 0.6, look: [0.4, 0.1], mouth: 'o', open: 0.3 } : { lid: 0.2, brow: 0.4, look: [0.5, 0.2], mouth: 'smile' }); } },
  // 3) 50 m = 16 stories
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#bfe3ff', '#eef8ff', '#1f6fd0'], show: [], hud: ['高さ', '50m'],
    note: '50cm×100・1階3m（試算）',
    cam: { p0: [-0.4, 3.6, 15.0], p1: [-0.4, 3.5, 14.2], l0: [-0.4, 3.0, -0.8] },
    shake: [[0.45, 0.05, 0.4]], lines: [[0.4, 0.6]],
    sfx: [[0.4, 'whoosh_slide', -12], [0.45, 'impact_don', -11], [2.2, 'text_pa', -11]],
    stamps: [{ t: 0.45, text: 'ボンッ!!', x: 640, y: 1120, rot: -6, color: YEL, size: 76, dur: 0.8 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '高さ[50m]', y: 450, size: 88, border: CY, sub: '50cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.size + 2.1; return lt > t0 ? [{ t: t0, text: '16階建てと同じ', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.6, 0, 1.6, 0.3); const g = s.P.fb; g.visible = true; g.scale.setScalar(pop(k(lt, 0.45, 0.8), 0.4, 6.0)); g.position.set(1.6, 0, -1.4); g.rotation.set(0, -0.2, 0);
      const b = s.P.bldg; b.visible = lt > 2.0; b.position.set(-3.3, 0, -1.8); b.scale.set(1, ease(k(lt, 2.0, 2.5)) + 0.001, 1);
      u.reach('R', V(0.5, 2.3, 1.1)); u.hand('R', 'choki'); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
      u.face(lt > 0.5 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0.6], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.4, look: [0.4, 0.2], mouth: 'smile' }); } },
  // 4) volume x1,000,000 = 100 pools
  { sc: 'st', say: ['vol'], pre: 0.12, pal: ['#c8f0f4', '#effcfd', '#1a9ab0'], show: [], hud: ['容量', '×100万'],
    note: '4万m³÷プール390m³（試算）',
    cam: { p0: [0.0, 6.5, 11.0], p1: [0.0, 6.2, 10.2], l0: [0.0, 0.6, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [2.0, 'sparkle', -14], [2.6, 'comic_pico', -12], [3.4, 'comic_jajean', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '容量[100万倍]', y: 450, size: 88, border: CY, sub: '100×100×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.vol + 2.0; return lt > t0 ? [{ t: t0, text: '25mプール100杯分', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const p = s.P.pools; p.visible = true; p.position.set(0, 0, 0.2); const n = Math.floor(100 * ease(k(lt, 1.8, 3.2)));
      p.children.forEach((c, i) => { c.visible = i < n; c.scale.setScalar(i < n - 4 ? 0.5 : 0.3); });
      const u = heroAt(s, 0.2, 0, 3.0, -0.1); u.arm('L', 2.6, 0.6, 0.2); u.arm('R', 2.6, 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 2.0 ? { lid: 0, brow: -1, browY: 1, look: [0, -0.4], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.5, look: [0.2, 0.3], mouth: 'smile' }); } },
  // 5) sweater 70 m = jumbo jet
  { sc: 'st', say: ['item'], pre: 0.12, pal: ['#d8e4ff', '#f1f5ff', '#3a5ad0'], show: [], hud: ['セーター', '70m'],
    note: '着丈70cm（仮定）×100',
    cam: { p0: [0.0, 4.4, 17.0], p1: [0.0, 4.2, 16.0], l0: [0.0, 2.8, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [0.5, 'whoosh_slide', -12], [2.4, 'whoosh_gust', -13], [3.6, 'comic_jajean', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '長さ[70m]', y: 450, size: 92, border: CY, sub: 'セーター70cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.item + 2.5; return lt > t0 ? [{ t: t0, text: 'ジャンボ機と同じ長さ', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const w = s.P.swt; w.visible = true; w.scale.setScalar(7 * (0.3 + 0.7 * ease(k(lt, 0.3, 0.9)))); w.position.set(0.0, 4.4, -2.2); w.rotation.set(0, 0, Math.PI / 2 + 0.02 * Math.sin(lt * 2));
      const j = s.P.jet; j.visible = lt > 2.3; j.position.set(0.2 + 9 * (1 - ease(k(lt, 2.3, 3.0))), 0, -0.6); j.rotation.set(0, 0, 0); j.scale.setScalar(0.7);
      const u = heroAt(s, 1.7, 0, 3.0, -0.3); u.reach('R', V(1.1, 2.2, 3.4)); u.hand('R', 'choki'); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face(lt > 3.5 ? { lid: 0, brow: -1, browY: 1, look: [0.4, 0.3], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.4, look: [-0.5, 0.4], mouth: 'smile' }); } },
  // 6) 1000 kinds = 32 Tokyo Domes
  { sc: 'st', say: ['all'], pre: 0.12, pal: ['#ffe1a8', '#fff7e6', '#d07a1a'], show: [], hud: ['1000種類', '×100'], hudColor: YEL,
    note: '約720店で1000種類以上（PPIH）',
    cam: { p0: [0.0, 5.8, 10.0], p1: [0.0, 5.5, 9.3], l0: [0.0, 0.8, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [2.2, 'giant_step', -13], [2.9, 'giant_step', -13], [3.8, 'comic_jajean', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[1000種類]以上', y: 450, size: 88, border: CY, sub: '2027年の初売り' }] : []; },
    tags(lt) { const t0 = this.lt.all + 2.6; return lt > t0 ? [{ t: t0, text: '東京ドーム32杯', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const d = s.P.domes; d.visible = lt > 2.2; d.position.set(0, 0, 0.0); const n = Math.floor(32 * ease(k(lt, 2.2, 3.6)));
      d.children.forEach((c, i) => { c.visible = i < n; c.scale.setScalar(i < n - 2 ? 0.8 : 0.5); });
      const m = s.P.mini; m.visible = lt < 2.4; m.scale.setScalar(0.9 * (1 - ease(k(lt, 2.0, 2.4))) + 0.001); m.position.set(1.4, 0, 2.0); m.rotation.set(0, -0.4, 0);
      const u = heroAt(s, -0.5, 0, 2.4, 0.25); u.reach('R', V(0.9, 0.9, 2.3)); u.hand('R', 'pa'); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face(lt > 2.4 ? { lid: 0, brow: -1, browY: 1, look: [0, -0.3], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.5, look: [0.5, -0.2], mouth: 'smile' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdMini(s, facePt(s, 0.42, -0.6, 0.4), 0.5); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) bottom gives way (replay of cold open)
  { sc: 'st', say: ['bottom'], pre: 0.12, pal: ['#c9d4f0', '#e9eefa', '#4a5fb0'], show: [], hud: ['重さ', '×100万'], hudColor: RED, hero2: true,
    note: '紙の強さ∝断面積（試算）',
    cam: { p0: [0.6, 3.8, 16.5], p1: [0.6, 3.7, 15.6], l0: [1.0, 3.0, -0.4] },
    shake: [[3.6, 0.07, 0.5]], lines: [[3.5, 0.8]],
    sfx: [[0.3, 'text_pa', -10], [1.9, 'text_pa', -11], [3.5, 'collapse', -11], [3.8, 'comic_boyon', -12], [4.2, 'comic_fall', -13]],
    stamps: [{ t: 3.6, text: 'ドサーッ!!', x: 700, y: 1100, rot: 8, color: '#ffffff', size: 76, dur: 1.0 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '重さ[100万倍]', y: 450, size: 88, border: RED, sub: '紙の強さは1万倍だけ' }] : []; },
    tags(lt) { const t0 = this.lt.bottom + 3.4; return lt > t0 ? [{ t: t0, text: '負担100倍で底が抜ける', x: 540, y: 620, h: 90, bg: YEL }] : []; },
    act(lt, s) { const u = event(lt, s, 3.5); if (lt > 4.5) { u.reach('R', V(2.5, 3.5, 0.5)); u.hand('R', 'pa'); } } },
  // 9) 3000 t = 100 train cars
  { sc: 'st', say: ['carry'], pre: 0.12, pal: ['#ffd6e0', '#fff1f4', '#d0466e'], show: [], hud: ['中身', '3000トン'], hudColor: RED,
    note: '3kg×100万・電車1両30t（試算）',
    cam: { p0: [2.0, 3.4, 11.5], p1: [2.0, 3.3, 10.8], l0: [0.0, 1.8, -1.0] },
    shake: [[0.5, 0.05, 0.4]],
    sfx: [[0.3, 'giant_fall', -12], [1.5, 'train_door', -14], [2.2, 'comic_tsukkomi', -12]],
    stamps: [{ t: 0.5, text: 'ズシン!!', x: 300, y: 1150, rot: -6, color: YEL, size: 70, dur: 0.8 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[3000トン]', y: 450, size: 96, border: RED, sub: '3kg×100万（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.carry + 1.5; return lt > t0 ? [{ t: t0, text: '電車100両分', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const g = s.P.fb; g.visible = true; g.scale.setScalar(4.0); const e = ease(k(lt, 0.1, 0.5)); g.position.set(-2.0, 3 * (1 - e), -0.6); g.rotation.set(0, 0.3, 0);
      const tr = s.P.trains; tr.visible = lt > 1.3; tr.position.set(12.0 - 7.0 * ease(k(lt, 1.3, 2.0)), 0, -1.6); tr.scale.setScalar(0.8);
      const u = heroAt(s, 1.2, 0, 1.2, -0.6); u.reach('L', V(0.55, 1.2, 0.9)); u.reach('R', V(0.75, 1.0, 0.8)); u.hand('L', 'gu'); u.hand('R', 'gu'); u.body.rotation.x = -0.25; u.body.position.x = 0.01 * Math.sin(lt * 40);
      u.face(lt > 2.0 ? { lid: 0.85, brow: -1, browY: 1, look: [0, -0.2], mouth: 'flat' } : { lid: 0, brow: -0.9, browY: 1, look: [-0.5, 0.3], mouth: 'o', open: 0.6 }); } },
  // 10) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0e4', '#effbf6', '#1aa37a'], show: [], hud: ['サイズ', '着られない'], hudColor: RED,
    note: '中身も長さ100倍（試算）',
    cam: { p0: [0.0, 3.0, 9.0], p1: [0.0, 2.9, 8.4], l0: [0.0, 1.8, -0.6] },
    sfx: [[0.3, 'comic_pico', -12], [1.5, 'sparkle', -15], [2.9, 'comic_shock2', -13], [4.3, 'comic_stupid', -12]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.9; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：中身も100倍の大きさ', x: 540, y: 470, h: 74, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：だれも着られない', x: 540, y: 600, h: 78, bg: RED, fg: '#ffffff' }); return r; },
    act(lt, s) { const late = lt > 2.8; const w = s.P.swt; w.visible = true; w.scale.setScalar(5); w.position.set(-1.2, 2.2, -2.2); w.rotation.set(0, 0.1, 0.03 * Math.sin(lt * 2));
      const u = heroAt(s, 0.9, 0, 1.4, -0.3);
      if (!late) { u.arm('L', 2.7, 0.6, 0.2); u.arm('R', 2.7, 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); s.hero.position.y = 0.12 * Math.abs(Math.sin(lt * 5));
        u.face({ lid: 0.5, brow: 0.6, look: [-0.4, 0.3], mouth: 'smile' }); }
      else { u.reach('R', V(0.2, 1.6, 0.6)); u.hand('R', 'choki'); u.arm('L', 0.2, 0.3, 0.2); u.hand('L', 'pa'); u.head.rotation.z = 0.22;
        u.face(lt > 4.2 ? { lid: 0.9, brow: -1, browY: 1, look: [0, -0.2], mouth: 'flat' } : { lid: 0, brow: -1, browY: 1, look: [-0.5, 0.3], mouth: 'o', open: 0.8 }); } } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.35, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.1, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'ふつうでいい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1495, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.0, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdMini(s, facePt(s, 0.42, -0.58, 0.4), 0.5); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa');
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
  pop: true, title: ['もしも[福袋]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['福袋', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
