// ep90_yukidaruma100x (pop / arm C 身近な物が一発で巨大化): もしも雪だるまが一発で100倍になったら？
// 型は sp_geppu2x / ep88。台本・数字・小道具は自作。
// 前提（試算）: 雪だるま 高さ1m（胴 直径60cm＋頭 直径40cm）、雪の密度 0.4g/cm³（仮定。防災科研の観測報告でざらめ雪の平均が約0.4）
//   体積 4/3π(0.3³+0.2³)=0.147m³ → 59kg / 100倍：高さ100m＝ビル33階（1階3m）/ 重さ100万倍 → 5.9万t ＝ ゾウ(5t) 約1万2千頭
//   にんじん15cm→15m（大型バス約12m）/ バケツ10L→1万m³＝プール(25×12×1.2m=360m³) 約28杯
//   新雪（密度0.1・仮定）10cmで集めると 5.9万t÷100kg/m³÷0.1m ＝ 5.9km² ＝ 東京ドーム(4.7ha) 約126個分
//   冬至の正午の太陽高度（東京 北緯35.7°）90−35.7−23.4＝30.9° → 影 100/tan30.9° ＝ 167m
//   とける速さが表面積あたり同じなら時間は大きさに比例：小さいのが3日（仮定）→ 300日、水5.9万t÷300日＝196t/日＝お風呂(200L) 約980杯
//   頭 4/3π0.2³×400kg/m³×100万 ＝ 1.34万t ＝ ゾウ約2,700頭
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep90_yukidaruma100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#7fc8ff', '#eef8ff', '#ffd23a'];
const SNOW = M('#f7fbff', 0.55), COAL = M('#22252b', 0.5), CAR = M('#ff8a1f', 0.5), BUK = M('#d8433a', 0.45), WOOD = M('#7a4f2e', 0.7);
const cone = (r, h, m, p) => { const o = new THREE.Mesh(new THREE.ConeGeometry(r, h, 18), m); o.castShadow = true; p.add(o); return o; };

// snowman head group (origin = head centre, radius 0.2)
function headG() { const h = G(); sph(0.2, SNOW, 0, 0, 0, h);
  for (const sx of [-1, 1]) sph(0.028, COAL, sx * 0.075, 0.06, 0.18, h);
  for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.32; sph(0.016, COAL, Math.sin(a) * 0.12, -0.08 + Math.abs(i - 2) * 0.018, 0.17, h); }
  const n = cone(0.035, 0.2, CAR, h); n.position.set(0, 0.0, 0.28); n.rotation.x = Math.PI / 2; h.userData.nose = n;
  const b = G(); cyl(0.14, 0.12, 0.16, BUK, 0, 0, 0, b); cyl(0.145, 0.145, 0.02, M('#b8352e', 0.45), 0, 0.07, 0, b); b.position.set(0.02, 0.24, -0.02); b.rotation.z = -0.15; h.add(b); h.userData.bucket = b;
  return h; }
// snowman, origin = bottom, height 1 (to the top of the head)
function snowmanG() { const g = G(); sph(0.3, SNOW, 0, 0.3, 0, g, 1, 0.97, 1);
  for (const y of [0.42, 0.3]) sph(0.022, COAL, 0, y, 0.29, g);
  g.userData.arms = [-1, 1].map(sx => { const a = cyl(0.012, 0.016, 0.42, WOOD, sx * 0.4, 0.5, 0, g); a.rotation.z = sx * 1.0; return a; });
  const h = headG(); h.position.y = 0.8; g.add(h); g.userData.head = h; return g; }
function bucketG() { const b = G(); cyl(0.14, 0.12, 0.16, BUK, 0, 0.08, 0, b); cyl(0.145, 0.145, 0.02, M('#b8352e', 0.45), 0, 0.15, 0, b); return b; }
function elephant() { const g = G(); const gray = M('#9aa3b5', 0.7); sph(0.6, gray, 0, 0.75, 0, g, 1.25, 0.85, 0.9); sph(0.36, gray, 0.75, 0.95, 0, g);
  for (const [x, z] of [[-0.4, 0.3], [-0.4, -0.3], [0.4, 0.3], [0.4, -0.3]]) cyl(0.15, 0.15, 0.5, gray, x, 0.25, z, g);
  const tr = cyl(0.07, 0.11, 0.5, gray, 1.05, 0.7, 0, g); tr.rotation.z = 0.25;
  for (const z of [0.3, -0.3]) sph(0.26, M('#b7bfce', 0.7), 0.6, 1.0, z, g, 0.3, 1, 1);
  for (const z of [0.16, -0.16]) sph(0.04, '#1b1b1f', 1.0, 1.05, z * 0.9, g); return g; }
function house(col) { const g = G(); rbox(0.7, 0.55, 0.6, 0.03, '#fff3df', 0, 0.28, 0, g); const r = rbox(0.82, 0.08, 0.7, 0.02, col, 0, 0.62, 0, g); r.rotation.z = 0;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.35, 4), M(col, 0.6)); roof.rotation.y = Math.PI / 4; roof.position.y = 0.8; g.add(roof);
  rbox(0.16, 0.16, 0.02, 0.01, '#7fc8ff', -0.15, 0.32, 0.3, g); rbox(0.14, 0.26, 0.02, 0.01, '#8a5a3a', 0.18, 0.13, 0.3, g); return g; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('sm', snowmanG()); reg('mini', snowmanG());
  reg('bucketBig', bucketG());
  { const h = headG(); reg('headBig', h); }
  reg('carrot', (() => { const g = G(); const c = cone(0.03, 0.18, CAR, g); c.rotation.x = Math.PI / 2; return g; })());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 16; i++) g.userData.items.push(sph(0.08 + (i % 3) * 0.03, SNOW, 0, 0, 0, g)); reg('chunks', g); }
  reg('cap', sph(0.2, SNOW, 0, 0, 0, null, 1.3, 0.5, 1.2));
  // 33-floor building (origin bottom, height 1)
  { const g = G(); rbox(0.32, 1.0, 0.3, 0.01, '#9fb2c8', 0, 0.5, 0, g); for (let i = 0; i < 33; i++) rbox(0.27, 0.012, 0.01, 0.002, '#e8f4ff', 0, 0.03 + i * 0.029, 0.152, g); reg('bldg', g); }
  { const g = G(); for (let i = 0; i < 24; i++) { const e = elephant(); e.scale.setScalar(0.22); e.position.set((i % 8) * 0.62, 0, Math.floor(i / 8) * 0.55); e.rotation.y = 0.4; g.add(e); } reg('herd', g); }
  // bus (length 2.4 = 12 m) and a giant carrot (3.0 = 15 m) on the ground
  { const g = G(); rbox(2.4, 0.62, 0.62, 0.08, '#3fae4f', 0, 0.45, 0, g); rbox(2.3, 0.2, 0.64, 0.04, '#e8f6ff', 0, 0.58, 0, g);
    for (const x of [-0.8, 0.8]) { const w = cyl(0.14, 0.14, 0.66, '#22252b', x, 0.14, 0, g); w.rotation.x = Math.PI / 2; } reg('bus', g); }
  { const g = G(); const c = cone(0.3, 3.0, CAR, g); c.rotation.z = Math.PI / 2; c.position.y = 0.3; for (let i = 0; i < 3; i++) { const l = sph(0.2, M('#3fae4f', 0.6), 1.55 + i * 0.05, 0.3 + (i - 1) * 0.15, 0, g, 1.6, 0.3, 0.6); l.rotation.z = (i - 1) * 0.4; } reg('carrotBig', g); }
  // pool
  { const g = G(); rbox(3.2, 0.2, 1.6, 0.04, '#ffffff', 0, 0.1, 0, g); rbox(3.0, 0.04, 1.4, 0.02, M('#3fb6ff', 0.15), 0, 0.2, 0, g);
    for (let i = 1; i < 6; i++) rbox(0.02, 0.03, 1.36, 0.005, '#ffe14a', -1.5 + i * 0.5, 0.215, 0, g); reg('pool', g); }
  // tokyo-dome-like white domes (generic)
  { const g = G(); for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#e8eef7', 0.4)); d.scale.y = 0.6; d.castShadow = true;
    d.position.set((i % 5) * 1.0, 0, Math.floor(i / 5) * 0.9); g.add(d); } reg('domes', g); }
  { const g = G(); const st = cyl(0.018, 0.018, 0.7, WOOD, 0, 0.35, 0, g); const bl = rbox(0.22, 0.03, 0.26, 0.01, '#c0c7d1', 0, -0.02, 0.06, g); bl.rotation.x = 0.4; reg('shovel', g); }
  reg('pile', sph(0.55, SNOW, 0, 0, 0, null, 1.2, 0.5, 1));
  reg('shade', sph(1, M('#2b3348', 0.9), 0, 0, 0, null, 1, 0.01, 1));
  { const g = G(); ['#e8574a', '#3f7fd8', '#3fae4f', '#c79bff', '#ff9f40'].forEach((c, i) => { const h = house(c); h.position.set(i * 0.95, 0, (i % 2) * 0.3); g.add(h); }); reg('houses', g); }
  reg('puddle', sph(1, M('#7fd0ff', 0.15), 0, 0, 0, null, 1, 0.02, 1));
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
function smAt(s, x, z, sc, ry = -0.2, name = 'sm') { const b = s.P[name]; b.visible = sc > 0.01; b.position.set(x, 0, z); b.scale.setScalar(sc); b.rotation.set(0, ry, 0);
  b.userData.arms.forEach(a => { a.visible = true; }); const h = b.userData.head; h.visible = true; h.userData.bucket.visible = true; h.userData.nose.visible = true; return b; }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0, dir = V(0, 0, 0.6)) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + (Math.cos(a) * 1.4 * sp + dir.x) * e, o.y + (1.4 * e - 2.0 * e * e) * sp + 0.1, o.z + (Math.sin(a) * 0.8 * sp + dir.z) * e);
    it.rotation.set(e * (3 + i), e * 2, e * (i % 5)); }); }
const pop = (lt, t0, s0, s1, d = 0.28) => { if (lt < t0) return s0; const e = k(lt, t0, t0 + d); const o = Math.sin(Math.PI * k(lt, t0 + d, t0 + d + 0.3)) * 0.08;
  return s0 + (s1 - s0) * (ease(e) + o * (e >= 1)); };
function capOn(s) { const c = s.P.cap; c.visible = true; c.position.copy(facePt(s, 0.02, 0.4, -0.02)); }

// cold-open event (replayed in the "bucket" cut): he sticks the carrot in -> snowman pops 4.5x, its bucket falls right behind him, snow on his head
function bigBoom(lt, s, t0, hx = -0.75) {
  const g = pop(lt, t0, 1, 4.5, 0.3); const e = k(lt, t0, t0 + 0.3);
  const sm = smAt(s, 0.15 + 0.95 * e, -0.15 - 0.85 * e, g, -0.25);
  sm.userData.arms.forEach(a => { a.visible = false; });
  const u = heroAt(s, hx, 0, 0.45, 0.55);
  const fall = k(lt, t0 + 0.2, t0 + 0.6); const bk = s.P.bucketBig;
  if (lt >= t0 + 0.2) { sm.userData.head.userData.bucket.visible = false; bk.visible = true; bk.scale.setScalar(4.5);
    bk.position.set(lerp(1.15, -0.2, fall), 4.6 * (1 - fall * fall), lerp(-1.0, -0.75, fall)); bk.rotation.set(0, 0, (1 - fall) * -0.6 + (fall >= 1 ? Math.PI : 0) * 0); }
  if (lt < t0) { const p = V(0.15, 0.8, 0.13); u.reach('R', p); u.hand('R', 'gu'); sm.userData.head.userData.nose.visible = false;
    const c = s.P.carrot; c.visible = true; c.position.set(p.x, p.y, p.z + 0.08); u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
    u.face({ lid: 0.5, brow: 0.4, look: [0.6, -0.2], mouth: 'smile' }); }
  else { u.arm('R', 1.3, 0.7, 0.4); u.arm('L', 1.3, 0.7, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.x = -0.12 * (1 - k(lt, t0 + 0.9, t0 + 1.4));
    u.face({ lid: 0, brow: -1, browY: 1, look: [0.4, 0.6], mouth: 'o', open: 0.9 }); }
  if (lt >= t0 + 0.6) { burstItems(s.P.chunks, lt, t0 + 0.6, V(-0.2, 0.3, -0.6), 0.8, 0.9, V(0, 0, 0.4)); capOn(s); }
  return u;
}
const lerp = (a, b, t) => a + (b - a) * t;

const plan = [
  // 0) cold open: carrot in -> snowman pops huge, bucket lands DOON behind him, snow on his head -> push in "…でかっ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [0.2, 2.6, 10.5], p1: [-0.35, 1.75, 3.4], l0: [0.2, 2.4, 0], l1: [-0.72, 1.6, 0.45], hold: 1.2, dur: 1.4 },
    shake: [[0.75, 0.08, 0.5]], lines: [[0.15, 0.7]],
    sfx: [[0.12, 'comic_boyon', -9], [0.4, 'whoosh_swing', -12], [0.72, 'impact_doon', -9], [0.8, 'collapse', -14], [1.7, 'comic_pico', -12], [2.3, 'text_tin', -11]],
    stamps: [{ t: 0.15, text: 'ボンッ!!', x: 760, y: 560, rot: 8, color: YEL, size: 92, dur: 0.6 }, { t: 0.72, text: 'ドーーン!!', x: 560, y: 1420, rot: -6, color: RED, size: 92, dur: 0.9 },
      { t: 2.1, text: '…でかっ♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 64, dur: 0.9 }],
    act(lt, s) { const u = bigBoom(lt, s, 0.12);
      if (lt > 1.6) { u.arm('L', 0.3, 0.5, 0.2); u.arm('R', 1.6, 0.3, 1.7); u.hand('R', 'choki'); u.face({ lid: 0.55, brow: 0.4, look: [0, 0], mouth: 'smile' }); u.head.rotation.z = 0.12 * ease(k(lt, 1.9, 2.3)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ff8a5a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.25, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { smAt(s, 0.75, -0.1, 1, -0.4); const u = heroAt(s, -0.35, 0, 0.2, 0.25);
      const p = facePt(s, 0.28, -0.4, 0.42); u.reach('R', p); u.hand('R', 'gu'); const c = s.P.carrot; c.visible = true; c.position.set(p.x, p.y + 0.02, p.z + 0.06); c.rotation.set(-1.2, 0, 0);
      u.arm('L', lt > 2.2 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.6, look: [0.5, -0.2], mouth: 'smile' }); } },
  // 2) 1 m -> 100 m = 33 floors
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['雪だるま', '100m'],
    cam: { p0: [-0.3, 3.4, 15.5], p1: [-0.3, 3.4, 15.0], l0: [-0.3, 3.1, 0] },
    shake: [[1.0, 0.04, 0.4]], lines: [[1.0, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.95, 'comic_boyon', -11], [2.4, 'comic_jajean', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1m → [100m]', y: 450, size: 80, border: CY, sub: '高さ1mは仮定（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: 'ビル33階（1階3m）', x: 540, y: 1600, h: 96, bg: YEL }] : []; },
    act(lt, s) { smAt(s, 0.9, -1.6, pop(lt, 0.9, 0.3, 5.2, 0.3), -0.2);
      const b = s.P.bldg; b.visible = lt > 1.8; b.position.set(-1.5, 0, -2.0); b.scale.set(3.2, 5.2 * ease(k(lt, 1.8, 2.3)), 4.2);
      const u = heroAt(s, -0.4, 0, 1.2, 0.3, 0.6); u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
      if (lt > 1.0) { u.arm('R', 2.4, 0.6, 0.2); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.5, 0.9], mouth: 'o', open: 0.9 }); }
      else { u.arm('R', 0.3, 0.4, 0.2); u.face({ lid: 0.4, brow: 0.3, look: [0.6, -0.2], mouth: 'smile' }); } } },
  // 3) weight 59,000 t = 12,000 elephants
  { sc: 'st', say: ['weight'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff8a5a'], show: [], hud: ['重さ', '5.9万トン'], hudColor: YEL,
    cam: { p0: [-0.3, 2.4, 10.5], p1: [-0.3, 2.35, 10.0], l0: [-0.3, 2.1, 0] },
    lines: [[1.2, 0.5]], shake: [[1.2, 0.07, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'giant_fall', -11], [1.2, 'impact_doon', -10], [2.6, 'giant_step', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '重さ [100万倍]', y: 430, size: 80, border: YEL, sub: '雪の密度0.4g/cm³で59kg→5.9万トン（試算）' }] : []; },
    tags(lt) { const t0 = 2.5; return lt > t0 ? [{ t: t0, text: 'ゾウ1万2千頭分（1頭5t）', x: 540, y: 1600, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.2, text: 'ズシーン', x: 820, y: 1150, rot: 8, color: RED, size: 66, dur: 0.9 }],
    act(lt, s) { const sm = smAt(s, 1.3, -1.8, 5.0, -0.3); sm.position.y = 6 * (1 - ease(k(lt, 0.8, 1.2)));
      const h = s.P.herd; h.visible = lt > 2.3; h.position.set(-4.0, 0.12 * Math.sin(Math.PI * k(lt, 2.3, 2.6)), 0.3); h.scale.setScalar(0.9);
      const u = heroAt(s, 1.0, 0, 1.6, -0.3, 0.7); u.arm('R', 1.4, 0.5, 0.3); u.hand('R', 'pa'); u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
      u.face(lt > 1.2 ? { lid: 0, brow: -0.9, browY: 1, look: [0.3, 0.7], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.2, look: [0.3, 0.8], mouth: 'flat' }); } },
  // 4) carrot nose 15 m vs bus 12 m
  { sc: 'st', say: ['nose'], pre: 0.12, pal: ['#ffb36b', '#fff1e2', '#3fae4f'], show: [], hud: ['にんじん', '15m'], hudColor: YEL,
    cam: { p0: [0.0, 2.3, 9.0], p1: [0.0, 2.25, 8.6], l0: [0.0, 1.0, 0] },
    lines: [[0.9, 0.4]], shake: [[0.9, 0.05, 0.3]],
    sfx: [[0.3, 'text_pa', -10], [0.85, 'impact_don', -11], [2.0, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '15cm → [15m]', y: 430, size: 80, border: YEL, sub: 'にんじん15cmは仮定（試算）' }] : []; },
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: '大型バス（約12m）より長い', x: 540, y: 1600, h: 92, bg: YEL }] : []; },
    act(lt, s) { const c = s.P.carrotBig; c.visible = true; c.position.set(-0.75, 0.3 * (1 - ease(k(lt, 0.6, 0.9))) * 8, 0.6); c.rotation.set(0, 0.05, 0);
      const b = s.P.bus; b.visible = true; b.position.set(-0.4, 0, -0.9);
      const u = heroAt(s, 1.3, 0, 1.3, -0.5); const p = V(0.95, 0.65, 0.85); u.reach('R', p); u.hand('R', 'pa'); u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
      u.face(lt > 1.6 ? { lid: 0.1, brow: -0.6, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.3, look: [0.6, 0.2], mouth: 'smile' }); } },
  // 5) bucket payoff (replay of the cold open)
  { sc: 'st', say: ['bucket'], pre: 0.12, pal: HOOK, show: [], hud: ['バケツ', 'プール28杯'], hudColor: YEL, hero2: true,
    cam: { p0: [0.6, 2.7, 10.5], p1: [0.5, 2.6, 9.8], l0: [0.2, 2.2, 0] },
    lines: [[2.1, 0.5]], shake: [[2.1, 0.07, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [1.45, 'comic_boyon', -11], [1.8, 'whoosh_swing', -12], [2.1, 'impact_doon', -10]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'バケツ10L → [1万m³]', y: 430, size: 74, border: CY, sub: '25m×12m×1.2mのプール約28杯（試算）' }] : []; },
    stamps: [{ t: 2.1, text: 'ドーン!', x: 820, y: 1200, rot: 8, color: RED, size: 72, dur: 0.8 }],
    act(lt, s) { bigBoom(lt, s, 1.38, -0.75);
      const w = s.hero2; w.visible = true; w.position.set(-1.75, 0, -0.2); w.rotation.set(0, 0.5, 0); const v = w.userData; v.arm('L', 0.3, 0.3, 0.3); v.arm('R', lt > 2.1 ? 2.2 : 0.3, 0.5, 0.2); v.hand('R', 'pa');
      v.face(lt > 2.1 ? { lid: 0, brow: -0.8, browY: 1, look: [0.6, 0.4], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.2, look: [0.6, 0.3], mouth: 'smile' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 6) shovel: 126 Tokyo Domes of fresh snow
  { sc: 'st', say: ['shovel'], pre: 0.12, pal: ['#5a6fbf', '#e3e8ff', '#ff5a4f'], show: [], hud: ['集める雪', 'ドーム126個'], hudColor: RED,
    cam: { p0: [0.2, 1.9, 6.8], p1: [0.2, 1.85, 6.3], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_slide', -13], [1.9, 'whoosh_slide', -13], [2.8, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '東京ドーム[126個]分', y: 430, size: 76, border: YEL, sub: '新雪10cm（密度0.1と仮定）で集める（試算）' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: '雪かき地獄', x: 540, y: 1600, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const d = s.P.domes; d.visible = true; d.position.set(-1.9, 0, -0.9); d.scale.setScalar(0.9);
      const pl = s.P.pile; pl.visible = true; pl.position.set(1.0, 0, -0.1); pl.scale.set(0.66 + 0.1 * k(lt, 0.5, 3), 0.3 + 0.1 * k(lt, 0.5, 3), 0.55);
      const u = heroAt(s, -0.1, 0, 0.5, 0.35); const sw = Math.sin(lt * 5.5);
      const pR = V(0.42 + 0.1 * sw, 0.85 + 0.12 * sw, 0.6), pL = V(0.15 + 0.08 * sw, 1.15 + 0.1 * sw, 0.55);
      u.reach('R', pR); u.reach('L', pL); u.hand('R', 'gu'); u.hand('L', 'gu');
      const sh = s.P.shovel; sh.visible = true; sh.position.copy(pR).add(V(0, -0.35, 0.05)); sh.rotation.set(0.35 + 0.2 * sw, 0.3, -0.3);
      u.face(lt > 2.4 ? { lid: 0.6, brow: -1, browY: 1, look: [0, -0.2], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: 0.6, look: [0.4, -0.4], mouth: 'flat' }); } },
  // 8) shadow 167 m: the block in shade all day
  { sc: 'st', say: ['shadow'], pre: 0.12, pal: ['#8fa3bf', '#dfe6ef', '#ff5a4f'], show: [], hud: ['影', '167m'], hudColor: RED,
    cam: { p0: [0.0, 3.2, 10.0], p1: [0.0, 3.1, 9.5], l0: [0.0, 1.7, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'whoosh_gust', -13], [2.8, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '冬の影 [167m]', y: 430, size: 80, border: RED, sub: '冬至の昼 太陽の高さ約31°（東京・試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: '近所が一日じゅう日かげ', x: 540, y: 1600, h: 96, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { smAt(s, 2.0, -2.6, 4.6, -0.3);
      const e = ease(k(lt, 0.6, 1.6)); const sh = s.P.shade; sh.visible = true; sh.position.set(2.0 - 2.3 * e, 0.01, -2.0 + 2.0 * e); sh.scale.set(1.2 + 2.6 * e, 0.01, 1.0 + 1.0 * e); sh.rotation.y = 0.6;
      const hs = s.P.houses; hs.visible = true; hs.position.set(-1.75, 0, 0.3); hs.scale.setScalar(0.65);
      const u = heroAt(s, -0.2, 0, 1.4, 0.1, 0.8); const sh2 = lt > 1.6 ? Math.sin(lt * 40) * 0.03 : 0; u.body.rotation.z = sh2;
      u.arm('L', 1.0, 0.1, 1.9); u.arm('R', 1.0, 0.1, 1.9); u.hand('L', 'gu'); u.hand('R', 'gu');
      u.face(lt > 1.6 ? { lid: 0.3, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.3 } : { lid: 0.3, brow: 0.2, look: [0.6, 0.7], mouth: 'flat' }); } },
  // 9) melt: 300 days, ~1,000 baths of water a day
  { sc: 'st', say: ['melt'], pre: 0.12, pal: ['#7fd0c8', '#e6faf6', '#ff5a4f'], show: ['clock'], hud: ['とけるまで', '300日'], hudColor: RED,
    cam: { p0: [0.0, 2.6, 9.6], p1: [0.0, 2.5, 9.1], l0: [0.0, 1.7, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'whoosh_slide', -13], [2.6, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'とけるまで[300日]', y: 430, size: 78, border: RED, sub: '小さいのが3日なら×100（仮定・試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: '毎日 お風呂約1,000杯の水', x: 540, y: 1600, h: 92, bg: CY }] : []; },
    act(lt, s) { const m = 0.15 * k(lt, 0, 4); const sm = smAt(s, 1.4, -2.2, 4.6, -0.3); sm.scale.set(4.6 * (1 + 0.1 * m), 4.6 * (1 - m), 4.6 * (1 + 0.1 * m));
      const pd = s.P.puddle; pd.visible = true; const e = ease(k(lt, 0.4, 3.0)); pd.position.set(1.0 - 1.4 * e, 0.01, -0.8 + 1.2 * e); pd.scale.set(1.4 + 2.6 * e, 0.02, 1.2 + 1.3 * e);
      const c = s.P.clock; c.position.set(-1.9, 2.6, -1.2); c.scale.setScalar(1.6); if (c.userData.hh) { c.userData.hh.rotation.z = -lt * 6; c.userData.mh.rotation.z = -lt * 60; }
      const u = heroAt(s, -0.5, 0.0, 1.5, 0.2, 0.8); const jump = Math.max(0, Math.sin(lt * 7)) * 0.08 * (lt > 2.0); u.body.position.y = jump;
      u.arm('L', 2.0, 0.6, 0.3); u.arm('R', 2.0, 0.6, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 2.0 ? { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.3, look: [0.6, 0.4], mouth: 'flat' }); } },
  // 10) the head falls off and rolls
  { sc: 'st', say: ['head'], pre: 0.12, pal: ['#ffcf6b', '#fff6e0', '#ff5a4f'], show: [], hud: ['頭だけ', '1.3万トン'], hudColor: RED,
    cam: { p0: [0.0, 2.6, 10.5], p1: [0.0, 2.5, 10.0], l0: [-0.2, 2.0, 0] },
    shake: [[1.1, 0.07, 0.5], [1.8, 0.04, 1.0]], lines: [[1.1, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_swing', -12], [1.1, 'impact_doon', -10], [1.4, 'quake', -14], [2.2, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '頭だけ [1万3千トン]', y: 430, size: 76, border: RED, sub: 'ゾウ約2,700頭分（試算）' }] : []; },
    stamps: [{ t: 1.4, text: 'ゴロゴロ', x: 760, y: 1250, rot: 8, color: RED, size: 70, dur: 1.4 }],
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: 'にげて〜!', x: 540, y: 1600, h: 100, bg: YEL }] : []; },
    act(lt, s) { const sm = smAt(s, 1.8, -2.4, 4.6, -0.3); sm.userData.head.visible = false;
      const h = s.P.headBig; h.visible = true; h.scale.setScalar(4.6); const R = 0.2 * 4.6;
      const f = k(lt, 0.5, 1.1); const r = k(lt, 1.1, 3.6); const x0 = 1.8, y0 = 0.8 * 4.6;
      const x = lerp(x0 + 0.3, x0 + 0.8, f) - 6.0 * r; h.position.set(x, lt < 1.1 ? lerp(y0, R, f * f) : R, lerp(-2.4, -1.6, f) + 0.6 * r);
      h.rotation.set(0, 0, 6.0 * r / R + f * 0.6);
      const u = heroAt(s, -0.6 - 1.2 * ease(k(lt, 1.5, 3.4)), 0, 1.4, lt > 1.5 ? -1.2 : 0.3, 0.75); const run = Math.sin(lt * 18);
      if (lt > 1.5) { u.arm('L', 1.0 * run, 0.3, 0.9); u.arm('R', -1.0 * run, 0.3, 0.9); u.body.position.y = Math.abs(run) * 0.04; }
      else { u.arm('L', 0.4, 0.4, 0.2); u.arm('R', 2.4, 0.6, 0.2); }
      u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.1 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.2], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.3, look: [0.6, 0.8], mouth: 'o', open: 0.3 }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.35, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '作りたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'ふつうでいい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { smAt(s, 0.85, -0.2, 1.05, -0.4 + Math.sin(lt * 1.5) * 0.1);
      const u = heroAt(s, -0.3, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.2); u.reach('R', V(0.42, 0.95, 0.0)); u.hand('R', 'pa');
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['sm', 'mini', 'bucketBig', 'headBig', 'carrot', 'chunks', 'cap', 'bldg', 'herd', 'bus', 'carrotBig', 'pool', 'domes', 'shovel', 'pile', 'shade', 'houses', 'puddle'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.y = 0; u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.P.chunks.userData.items.forEach(it => { it.visible = true; });
  s.hero.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも雪だるまが', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['雪だるま', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
