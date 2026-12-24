// ep146_toshikoshisoba100x (pop / arm C 身近な物が一発で巨大化): もしも年越しそばが一発で100倍になったら？
// 型は sp_geppu2x / ep144。台本・数字・小道具は自作。
// 前提（試算）: ゆでそば1人前260g（カロリーSlism）・114kcal/100g、麺1本 長さ25cm・太さ1.5mm角・約0.6g（仮定）
//   長さ×100＝25m、重さ×100万：1本 約590kg（牛1頭 約600kg）、1人前 260t
//   どんぶり直径16cm・つゆ400mL（仮定）→ 直径16m・400m³（学校の25mプール 約375m³）
//   1人前260g÷0.59g＝約440本、すする速さ 秒速50cm（仮定）→ 1本50秒・440本で約6.1時間
//   冷めるまで30分（仮定）×大きさ²（1万倍）＝約208日
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep146_toshikoshisoba100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const rnd = (i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
const HOOK = ['#ffd9a0', '#fff6e6', '#c0392b'];
const SOBA = M('#9b8466', 0.55), TSUYU = M('#6b3a17', 0.2), LACQ = M('#2a1d1a', 0.3), LRED = M('#c0392b', 0.3);
const EBI = M('#e8a33a', 0.5), EBIT = M('#e2463c', 0.4), NEGI = M('#7cc35a', 0.5);
const SKIN = '#ffd3ad';

// soba bowl, origin at the bottom, radius 1, top of soup ~0.58
function bowl() { const g = G();
  cyl(1.0, 0.55, 0.6, LACQ, 0, 0.3, 0, g); cyl(0.5, 0.5, 0.06, LACQ, 0, 0.03, 0, g);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.99, 0.04, 8, 40), LRED); rim.rotation.x = Math.PI / 2; rim.position.y = 0.6; g.add(rim);
  cyl(0.96, 0.96, 0.02, TSUYU, 0, 0.555, 0, g);
  g.userData.items = [];
  for (let i = 0; i < 7; i++) { const a = i * 2.1, r = 0.25 + 0.4 * rnd(i);
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.2 + 0.08 * rnd(i + 3), 0.035, 8, 24), SOBA); t.castShadow = true;
    t.rotation.set(Math.PI / 2 + (rnd(i + 1) - 0.5) * 0.5, 0, a); t.position.set(Math.cos(a) * r, 0.585, Math.sin(a) * r); g.add(t); g.userData.items.push(t); }
  const e = caps(0.09, 0.55, EBI, 0.25, 0.64, 0.15, g); e.rotation.set(0, 0.4, Math.PI / 2 - 0.15);
  const tl = sph(0.08, EBIT, 0.56, 0.72, 0.03, g, 1.2, 0.6, 0.5);
  for (let i = 0; i < 8; i++) sph(0.04, NEGI, -0.4 + rnd(i + 7) * 0.5, 0.6, -0.3 + rnd(i + 11) * 0.6, g, 1, 0.5, 1);
  return g; }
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
  reg('small', bowl()); reg('giant', bowl()); reg('cow', cow());
  for (const n of ['nood', 'nood2']) { const g = G(); g.userData.items = []; for (let i = 0; i < 140; i++) { const b = sph(1, SOBA, 0, 0, 0, g); g.userData.items.push(b); } reg(n, g); }
  { const g = G(); const sm = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, roughness: 1 }); g.userData.items = [];
    for (let i = 0; i < 12; i++) g.userData.items.push(sph(1, sm, 0, 0, 0, g)); reg('steam', g); }
  { const g = G(); rbox(0.7, 0.8, 0.05, 0.02, '#ffffff', 0, 0, 0, g); rbox(0.7, 0.16, 0.06, 0.02, RED, 0, 0.34, 0, g); g.userData.items = [];
    for (let i = 0; i < 4; i++) { const p = G(); p.position.set(0, 0.26, 0.035 + i * 0.004); rbox(0.66, 0.6, 0.006, 0.004, '#ffffff', 0, -0.3, 0, p);
      for (let j = 0; j < 3; j++) rbox(0.5, 0.03, 0.002, 0.001, '#9aa1ad', 0, -0.15 - j * 0.14, 0.004, p); g.add(p); g.userData.items.push(p); } reg('cal', g); }
}
const PROPS = ['small', 'giant', 'cow', 'nood', 'nood2', 'steam', 'cal'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const mouth = (s) => facePt(s, 0, -0.2, 0.36);
// a noodle along control points (CatmullRom), radius r
function noodle(s, pts, r, name = 'nood') { const g = s.P[name]; g.visible = true; const c = new THREE.CatmullRomCurve3(pts);
  const L = c.getLength(); const n = Math.min(g.userData.items.length, Math.max(2, Math.ceil(L / (r * 0.7))));
  g.userData.items.forEach((b, i) => { if (i >= n) { b.visible = false; return; } b.visible = true; b.position.copy(c.getPointAt(i / (n - 1))); b.scale.setScalar(r); }); }
// hold the small bowl in the right hand; p = hand point
function holdBowl(s, p, sc = 0.15) { const w = s.hero, u = w.userData; const b = s.P.small; b.visible = true; b.scale.setScalar(sc);
  b.rotation.set(0, w.rotation.y, 0); b.position.copy(p).add(V(0, 0.02, 0)); u.reach('R', p); u.hand('R', 'pa'); return b; }
function steam(s, lt, o, sp, sc) { const g = s.P.steam; g.visible = true;
  g.userData.items.forEach((b, i) => { const ph = (lt * 0.4 + rnd(i)) % 1; b.position.set(o.x + (rnd(i + 3) - 0.5) * sp, o.y + ph * sp * 0.9, o.z + (rnd(i + 6) - 0.5) * sp * 0.5); b.scale.setScalar(sc * (0.4 + ph)); }); }

// cold-open event (replayed in "len"): a giant noodle is slurped, its end whips and sends the friend flying
const BX = -1.55, BZ = -0.7, BS = 1.35;
function whip(lt, s, t0) {
  const u = heroAt(s, 0.15, 0, 0.9, -0.15);
  const g = s.P.giant; g.visible = true; g.scale.setScalar(BS); g.position.set(BX, 0, BZ); g.rotation.set(0, 0.3, 0);
  steam(s, lt, V(BX, BS * 0.6, BZ), 1.6, 0.18);
  const m = mouth(s); const bowlP = V(BX + 0.3, BS * 0.58, BZ + 0.3);
  const P = [bowlP, V(-1.0, 3.0, -0.2), V(0.9, 2.7, 0.3), V(1.6, 1.15, 0.45), V(2.6, 0.5, 1.0)];
  const path = new THREE.CatmullRomCurve3(P);
  const e1 = ease(k(lt, t0, t0 + 0.5)), shr = ease(k(lt, t0 + 0.6, t0 + 1.05));
  if (shr < 0.98) { const tail = path.getPoint(e1 * 0.8).lerp(m, shr);
    const mid = m.clone().lerp(tail, 0.5).add(V(0, 0.35 * (1 - shr) + 0.3 * Math.sin(lt * 20) * (lt > t0 ? 1 - shr : 0), 0));
    const q = m.clone().lerp(mid, 0.5).add(V(0, 0.15, 0));
    noodle(s, [m, q, mid, tail], 0.08); }
  const w = s.hero2; w.visible = true; const v = w.userData; const ft = lt - (t0 + 0.42);
  if (ft < 0) { w.position.set(1.5, 0, 0.4); w.rotation.set(0, -0.6, 0); v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 1.3, 0.4, 0.6); v.hand('L', 'pa'); v.hand('R', 'pa');
    v.face(lt > t0 ? { lid: 0, brow: -1, browY: 1, look: [-0.4, 0.6], mouth: 'o', open: 0.8 } : { lid: 0.2, brow: 0.5, look: [-0.6, 0.3], mouth: 'smile' }); }
  else { w.position.set(1.5 + 3 * ft, 9 * ft - 3 * ft * ft, 0.4 - 1.5 * ft); w.rotation.set(0, -0.6, -5 * ft); w.visible = ft < 1.0;
    v.arm('L', 2.7, 0.8, 0.2); v.arm('R', 2.7, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 }); }
  u.arm('L', 0.9, 0.5, 1.2); u.arm('R', 0.9, 0.5, 1.2); u.hand('L', 'gu'); u.hand('R', 'gu');
  u.face(shr < 0.98 ? { lid: 0.6, brow: 0.3, look: [0.4, 0.2], mouth: 'o', open: 0.35 } : { lid: 0.3, brow: 0.5, look: [0.5, 0.2], mouth: 'smile' });
  return u;
}

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.3, 2.8, 11.5], p1: [0.5, 1.45, 4.3], l0: [0.0, 1.5, -0.2], l1: [0.15, 1.4, 0.9], hold: 1.5, dur: 2.2 },
    shake: [[0.3, 0.07, 0.6]], lines: [[0.25, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -13], [0.2, 'comic_eat', -10], [0.45, 'whoosh_gust', -10], [0.62, 'impact_don', -10], [0.7, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.2, text: 'ズゾゾーッ!!', x: 560, y: 520, rot: -6, color: YEL, size: 96, dur: 0.9 },
      { t: 0.65, text: 'うわ〜', x: 840, y: 330, rot: 8, color: '#ffffff', size: 64, dur: 0.9 },
      { t: 2.2, text: '…ちょっと太め♪', x: 540, y: 1330, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { const u = whip(lt, s, 0.2);
      if (lt > 1.55) { holdBowl(s, facePt(s, 0.18, -0.68, 0.42), 0.15); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa'); u.head.rotation.z = -0.12;
        u.face({ lid: 0.55, brow: 0.6, look: [0.1, 0], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.0, 'comic_boyon', -12]],
    stamps: [{ t: 2.0, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdBowl(s, facePt(s, 0.2, -0.7, 0.42)); u.arm('L', 0.3, 0.3, 0.2); u.hand('L', 'pa');
      steam(s, lt, facePt(s, 0.2, -0.58, 0.42), 0.25, 0.03);
      u.face(lt > 2.0 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, 0.2], mouth: 'smile' }); } },
  // 2) normal: 260 g / 25 cm
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#d8ecc4', '#f4fbec', '#3f8f3a'], show: [], hud: ['年越しそば', '260g'],
    note: 'ゆでそば1人前260g（カロリーSlism）',
    cam: { p0: [0.1, 1.6, 5.0], p1: [0.1, 1.55, 4.7], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'text_pa', -11], [3.0, 'comic_eat', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふつうは[260g]', y: 450, size: 88, border: CY, sub: 'ゆでそば1人前' }] : []; },
    tags(lt) { const t0 = this.lt.first + 3.7; return lt > t0 ? [{ t: t0, text: '麺1本 25cm', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.05, 0, 0.3, 0.2); const p = facePt(s, 0.2, -0.7, 0.42); holdBowl(s, p); u.arm('L', 0.3, 0.3, 0.2); u.hand('L', 'pa');
      if (lt > 2.8) { const m = mouth(s); const top = p.clone().add(V(0, 0.09, 0)); const e = ease(k(lt, 2.8, 3.6));
        noodle(s, [top, top.clone().lerp(m, 0.5).add(V(0.03, 0.06, 0.02)), top.clone().lerp(m, 0.5 + 0.5 * e)], 0.012); }
      u.face(lt > 2.8 ? { lid: 0.5, brow: 0.6, look: [0.2, -0.2], mouth: 'o', open: 0.3 } : { lid: 0.2, brow: 0.4, look: [0.4, -0.1], mouth: 'smile' }); } },
  // 3) 25 m (replay of cold open)
  { sc: 'st', say: ['len'], pre: 0.12, pal: ['#bfe3ff', '#eef8ff', '#1f6fd0'], show: [], hud: ['麺1本', '25m'], hero2: true,
    note: '麺1本 長さ25cm・太さ1.5mm（仮定）',
    cam: { p0: [0.3, 2.8, 11.8], p1: [0.3, 2.7, 11.0], l0: [0.0, 1.5, -0.2] },
    shake: [[0.7, 0.05, 0.5]], lines: [[0.4, 0.6]],
    sfx: [[0.4, 'comic_eat', -11], [0.7, 'whoosh_gust', -11], [0.9, 'impact_don', -11], [2.5, 'comic_surprise', -13]],
    stamps: [{ t: 0.45, text: 'ズゾゾーッ!!', x: 640, y: 1100, rot: -6, color: YEL, size: 74, dur: 0.9 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1本[25m]', y: 450, size: 88, border: CY, sub: '25cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.len + 2.5; return lt > t0 ? [{ t: t0, text: 'プールの端から端', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = whip(lt, s, 0.45);
      if (lt > 1.6) { u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.face({ lid: 0, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.6 }); } } },
  // 4) 600 kg = a cow
  { sc: 'st', say: ['weight'], pre: 0.12, pal: ['#ffe1a8', '#fff7e6', '#d07a1a'], show: [], hud: ['麺1本', '600kg'], hudColor: YEL,
    note: '重さは100×100×100＝100万倍',
    cam: { p0: [0.0, 1.9, 7.0], p1: [0.0, 1.85, 6.6], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.0, 'giant_step', -12], [3.9, 'comic_tsukkomi', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1本で[600kg]', y: 450, size: 88, border: CY, sub: '0.6g×100万（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.weight + 3.85; return lt > t0 ? [{ t: t0, text: '牛1頭ぶん', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.55, 0, 0.6, -0.5); const c = s.P.cow; c.visible = true; c.position.set(-0.55, 0, -0.5); c.rotation.set(0, 0.6, 0);
      const wob = 0.03 * Math.sin(lt * 15); const hl = V(0.42, 1.0 + wob, 1.0), hr = V(0.66, 0.95 - wob, 1.05);
      u.reach('L', hl); u.reach('R', hr); u.hand('L', 'gu'); u.hand('R', 'gu'); u.body.rotation.x = -0.12;
      const h = hl.clone().lerp(hr, 0.5);
      noodle(s, [h, V(0.4, 0.5, 1.3), V(-0.1, 0.1, 1.6), V(-1.0, 0.1, 1.5), V(-1.6, 0.1, 0.8), V(-0.6, 0.1, 0.6), V(0.3, 0.1, -0.4), V(1.4, 0.1, -0.8)], 0.08);
      u.face(lt > 3.8 ? { lid: 0.85, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'flat' } : { lid: 0.6, brow: -0.9, browY: 1, look: [-0.3, -0.3], mouth: 'o', open: 0.5 }); } },
  // 5) bowl 16 m / pool
  { sc: 'st', say: ['bowl'], pre: 0.12, pal: ['#c8f0ff', '#effbff', '#0f8fc0'], show: [], hud: ['どんぶり', '16m'], hudColor: YEL,
    note: 'どんぶり直径16cm・つゆ400mL（仮定）',
    cam: { p0: [0.4, 3.6, 12.5], p1: [0.4, 3.5, 11.8], l0: [0.0, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'impact_doon', -13], [3.3, 'comic_jajean', -13]],
    shake: [[1.0, 0.04, 0.4]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '直径[16m]', y: 450, size: 88, border: CY, sub: '16cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.bowl + 3.3; return lt > t0 ? [{ t: t0, text: 'つゆ400トン＝学校のプール1杯', x: 540, y: 620, h: 84, bg: YEL }] : []; },
    act(lt, s) { const e = ease(k(lt, 0.6, 1.0)); const g = s.P.giant; g.visible = true; g.scale.setScalar(2.5); g.position.set(-0.6, 6 * (1 - e), -1.8); g.rotation.set(0, 0.2, 0);
      if (e > 0.99) steam(s, lt, V(-0.6, 1.6, -1.8), 2.4, 0.3);
      const u = heroAt(s, 1.25, 0, 2.2, -0.5, 0.6); u.head.rotation.x = -0.3;
      u.arm('L', 2.6, 0.5, 0.2); u.arm('R', 2.6, 0.5, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.0 ? { lid: 0, brow: -1, browY: 1, look: [-0.5, 0.7], mouth: 'o', open: 1 } : { lid: 0.2, brow: 0.3, look: [-0.3, 0.6], mouth: 'o', open: 0.3 }); } },
  // 6) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdBowl(s, facePt(s, 0.2, -0.72, 0.42)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 7) 50 s per strand / 6 hours
  { sc: 'st', say: ['slurp'], pre: 0.12, pal: ['#ffc9a8', '#fff0e6', '#d8401f'], show: ['clock'], hud: ['すする時間', '6時間'], hudColor: RED,
    note: '260g÷1本0.6g＝約440本・秒速50cm（仮定）',
    cam: { p0: [0.2, 1.9, 6.6], p1: [0.2, 1.85, 6.1], l0: [0.0, 1.3, 0] },
    sfx: [[0.2, 'comic_eat', -13], [1.7, 'text_pa', -10], [2.4, 'text_pa', -11], [4.0, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1本すするのに[50秒]', y: 450, size: 80, border: RED, sub: '25m÷秒速50cm（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.slurp + 2.4; return lt > t0 ? [{ t: t0, text: '440本で 6時間', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.65, 0, 1.0, -0.3);
      const g = s.P.giant; g.visible = true; g.scale.setScalar(1.5); g.position.set(-1.3, 0, -1.2);
      const m = mouth(s); const sw = 0.05 * Math.sin(lt * 9);
      noodle(s, [m, V(m.x - 0.3, m.y + 0.35 + sw, m.z - 0.3), V(-0.4, 1.9 - sw, -0.8), V(-1.1, 0.95, -1.0)], 0.08);
      const c = s.P.clock; c.visible = true; c.position.set(1.7, 2.3, -0.4); c.scale.setScalar(1.3); c.rotation.set(0, -0.2, 0);
      c.userData.mh.rotation.z = -lt * 4; c.userData.hh.rotation.z = -lt * 0.33;
      u.arm('L', 1.0, 0.5, 1.3); u.arm('R', 1.0, 0.5, 1.3); u.hand('L', 'gu'); u.hand('R', 'gu');
      u.face(lt > 4.0 ? { lid: 0.7, brow: -1, browY: 1, look: [0.5, 0.2], mouth: 'o', open: 0.3 } : { lid: 0.5, brow: 0.2, look: [-0.3, 0.3], mouth: 'o', open: 0.3 }); } },
  // 8) 23:00 -> 5:00
  { sc: 'st', say: ['newyear'], pre: 0.12, pal: ['#3a3f7a', '#5a5f99', '#ffb347'], show: ['clock'], hud: ['食べ終わり', '朝5時'], hudColor: RED, dim: 0.8,
    note: '23時に開始・6時間（試算）',
    cam: { p0: [0.0, 1.7, 5.6], p1: [0.0, 1.65, 5.1], l0: [0.2, 1.45, 0] },
    sfx: [[0.3, 'countdown_tick', -14], [1.9, 'text_pa', -10], [3.6, 'temple_bell', -14], [3.7, 'comic_fall', -13]],
    stamps: [{ t: 3.7, text: 'あけおめ…', x: 760, y: 1160, rot: 6, color: '#ffffff', size: 64, dur: 1.2 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '終わるのは[朝5時]', y: 450, size: 84, border: RED, sub: '夜11時スタート（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.newyear + 1.9; return lt > t0 ? [{ t: t0, text: '23:00 → 5:00', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.5, 0, 0.5, 0.25); const m = mouth(s);
      noodle(s, [m, V(m.x + 0.05, m.y - 0.3, m.z + 0.1), V(m.x + 0.2, 0.6, m.z + 0.15), V(m.x + 0.5, 0.08, m.z + 0.2), V(m.x + 1.3, 0.08, m.z - 0.3)], 0.06);
      const c = s.P.clock; c.visible = true; c.position.set(0.9, 1.9, -0.3); c.scale.setScalar(1.2); c.rotation.set(0, -0.15, 0);
      const e = ease(k(lt, 0.3, 3.5)); c.userData.hh.rotation.z = -(11 + 6 * e) / 12 * Math.PI * 2; c.userData.mh.rotation.z = -e * 6 * Math.PI * 2;
      u.arm('L', 0.3, 0.3, 0.2); u.arm('R', 0.3, 0.3, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.z = 0.15 * e;
      u.face(lt > 3.6 ? { lid: 0.9, brow: -1, browY: 1, look: [0.3, 0], mouth: 'o', open: 0.25 } : { lid: 0.6, brow: -0.5, look: [0.5, 0.3], mouth: 'o', open: 0.25 }); } },
  // 9) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0e4', '#effbf6', '#1aa37a'], show: [], hud: ['冷めるまで', '200日'], hudColor: RED, hero2: true,
    note: '冷めるまで30分（仮定）×大きさ²＝1万倍',
    cam: { p0: [0.0, 2.9, 7.2], p1: [0.0, 2.85, 6.7], l0: [0.0, 1.2, -0.6] },
    sfx: [[0.3, 'comic_pico', -12], [2.5, 'comic_shock2', -13], [4.2, 'comic_boyon', -12]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.45; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：200日 熱々', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：ずっと のびる', x: 540, y: 600, h: 80, bg: RED, fg: '#ffffff' }); return r; },
    act(lt, s) { const late = lt > 2.45; const u = heroAt(s, -0.75, 0, 0.8, 0.25);
      const g = s.P.giant; g.visible = true; g.scale.setScalar(2.2); g.position.set(0, 0, -2.8);
      const sw = 1 + 0.9 * ease(k(lt, 2.6, 4.8)); g.userData.items.forEach((t) => t.scale.set(sw, sw, sw * 1.4));
      steam(s, lt, V(0, 1.4, -2.8), 2.0, 0.2);
      const w = s.hero2; w.visible = true; w.position.set(0.75, 0, 0.8); w.rotation.set(0, -0.25, 0); const v = w.userData;
      if (!late) { u.arm('L', 2.6, 0.6, 0.2); u.arm('R', 2.6, 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.5, brow: 0.6, look: [0.3, 0], mouth: 'smile' });
        v.arm('L', 2.6, 0.6, 0.2); v.arm('R', 2.6, 0.6, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.5, brow: 0.6, look: [-0.3, 0], mouth: 'smile' }); }
      else { u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.face({ lid: 0, brow: -1, browY: 1, look: [0.3, -0.3], mouth: 'o', open: 0.7 });
        v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 0.3, 0.3, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.8, brow: -1, browY: 1, look: [-0.3, -0.2], mouth: 'flat' }); } } },
  // 10) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.35, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.1, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '食べたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1495, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.0, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdBowl(s, facePt(s, 0.2, -0.7, 0.42)); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa');
      steam(s, lt, facePt(s, 0.2, -0.58, 0.42), 0.25, 0.03);
      u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  M(SKIN).color.set(SKIN);
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  for (const n of ['small', 'giant']) s.P[n].userData.items.forEach(t => t.scale.set(1, 1, 1));
  s.hero.scale.setScalar(1); s.hero2.position.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[年越しそば]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['年越しそば', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
