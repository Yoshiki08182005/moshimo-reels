// ep91_shakkuri2x (pop / arm A 原因を拡大): もしもしゃっくりが毎回2倍強くなったら？
// 型は sp_geppu2x / ep90。台本・数字・小道具は自作。
// 前提（試算）: 1回目のしゃっくりで体重60kgの体が1mm浮く（仮定）→ n回目の高さ 1mm×2^(n−1)、空気抵抗なし・重力一定
//   10回目 0.51m（垂直とび約50cm）/ 13回目 4.1m（天井約2.4m）/ 20回目 524m（東京タワー333m）/ 23回目 4,194m（富士山3,776m）
//   落ちる速さ √(2gh)：524m → 101m/s ＝ 時速365km（新幹線の最高 時速320km）
//   24回目 8.4km：地上15℃・100mで0.65℃下がる → 約−40℃、空気の濃さ e^(−8.4/8) ≒ 0.35 ＝ 約3分の1
//   脱出速度11.2km/s の運動エネルギー 3.75GJ ＜ 34回目 0.59J×2^33 ＝ 5.05GJ。10秒に1回（仮定）→ 33間隔×10秒 ＝ 5分30秒
//   短時間のしゃっくりはふつう数分で止まる（MSDマニュアル家庭版）
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep91_shakkuri2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const SKY = ['#8fd3ff', '#bfe6a8', '#8fd3ff'];
const WHITE = M('#ffffff', 0.9);

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // generic red/white lattice tower (origin bottom, height 1)
  { const g = G(); const n = 6; for (let i = 0; i < n; i++) { const r0 = 0.17 * (1 - i / n) + 0.015, r1 = 0.17 * (1 - (i + 1) / n) + 0.015;
      const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 1 / n, 4, 1, true), M(i % 2 ? '#ffffff' : '#e8432f', 0.6)); c.material.side = THREE.DoubleSide; c.position.y = (i + 0.5) / n; c.rotation.y = Math.PI / 4; c.castShadow = true; g.add(c); }
    rbox(0.2, 0.04, 0.2, 0.01, '#ffffff', 0, 0.4, 0, g); rbox(0.12, 0.03, 0.12, 0.01, '#ffffff', 0, 0.7, 0, g); cyl(0.006, 0.006, 0.12, '#e8432f', 0, 1.05, 0, g); reg('tower', g); }
  // mountain (origin bottom, height 1) with a snow cap
  { const g = G(); const m = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1, 40), M('#5a6fbf', 0.8)); m.position.y = 0.5; m.castShadow = true; g.add(m);
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.265, 40), WHITE); c.position.y = 0.87; g.add(c); reg('mtn', g); }
  // clouds (items scroll)
  { const g = G(); g.userData.items = []; for (let i = 0; i < 8; i++) { const c = G(); sph(0.35, WHITE, 0, 0, 0, c, 1.4, 0.7, 1); sph(0.26, WHITE, 0.35, 0.05, 0, c, 1.3, 0.8, 1); sph(0.24, WHITE, -0.35, 0.02, 0, c, 1.3, 0.8, 1); g.add(c); g.userData.items.push(c); } reg('clouds', g); }
  // ceiling slab (origin centre)
  { const g = G(); rbox(6, 0.14, 3.2, 0.02, '#fbf3e6', 0, 0, 0, g); const l = sph(0.16, M('#fff3a8', 0.3), 0, -0.12, 0.2, g, 1, 0.5, 1); void l; reg('ceil', g); }
  // measuring pole 1 m with stripes every 10 cm, red band at 50 cm
  { const g = G(); for (let i = 0; i < 10; i++) cyl(0.035, 0.035, 0.1, i % 2 ? '#ffffff' : '#2c3b6b', 0, 0.05 + i * 0.1, 0, g); cyl(0.06, 0.06, 0.03, RED, 0, 0.5, 0, g); cyl(0.14, 0.16, 0.04, '#9aa3ad', 0, 0.02, 0, g); reg('pole', g); }
  // earth
  { const g = G(); sph(1, M('#3f8ff0', 0.5), 0, 0, 0, g); for (const [a, b, s] of [[0.3, 0.5, 0.45], [-0.6, 0.2, 0.35], [0.9, -0.3, 0.4], [-0.2, -0.6, 0.3], [0.1, 0.9, 0.25]]) { const p = V(Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)).multiplyScalar(0.93); sph(s, M('#5fc26b', 0.7), p.x, p.y, p.z, g, 1, 1, 0.35).lookAt(0, 0, 0); }
    reg('earth', g); }
  // stars on the back wall
  { const g = G(); const sm = new THREE.MeshBasicMaterial({ color: '#fff7c2' }); for (let i = 0; i < 46; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.03 + (i % 3) * 0.015, 8, 6), sm); s.position.set(((i * 37) % 100) / 100 * 12 - 6, 6 + ((i * 61) % 100) / 100 * 9, -2.3); g.add(s); } reg('stars', g); }
  // dust puffs (burst)
  { const g = G(); g.userData.items = []; for (let i = 0; i < 14; i++) { const r = 0.09 + (i % 3) * 0.03; const o = sph(r, M('#f3e6cf', 0.95), 0, 0, 0, g); o.userData.r = r; g.userData.items.push(o); } reg('dust', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function hero2At(s, x, z, ry) { const w = s.hero2; w.visible = true; w.position.set(x, 0, z); w.rotation.set(0, ry, 0); return w.userData; }
function chest(s) { const h = s.hero; return V(0, 0.82, 0.3).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
function burst(g, lt, t0, o, sp = 1, life = 0.9) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39; it.visible = e < 1;
    it.position.set(o.x + Math.cos(a) * 1.3 * sp * e, o.y + (0.6 * e - 0.5 * e * e) * sp, o.z + Math.sin(a) * 0.5 * sp * e); it.scale.setScalar(it.userData.r * (1 + e)); }); }
// a hiccup at t0: quick squash, hand on the chest
function hic(u, lt, t0) { const e = k(lt, t0, t0 + 0.25); const q = Math.sin(Math.PI * e); u.body.scale.set(1 + 0.08 * q, 1 - 0.12 * q, 1 + 0.08 * q); return q; }
function dizzy(s, lt, on) { const b = s.P.bolts; if (!on) return; b.visible = true; const h = s.hero; const c = V(0, 2.05, 0).multiplyScalar(h.scale.x).add(h.position);
  b.userData.items.forEach((m, i) => { const a = lt * 5 + i * Math.PI / 2; m.position.set(c.x + Math.cos(a) * 0.45, c.y + 0.05 * Math.sin(a * 2), c.z + Math.sin(a) * 0.45); m.scale.setScalar(1.2); m.rotation.set(0, -a, 0); }); }

// cold-open launch: hic at t0, rockets out of frame, falls back at t1 -> DOSUN
function launch(lt, s, t0, t1, hx = -0.4, top = 14) {
  let y = 0; if (lt >= t0 && lt < t1) y = top * (1 - Math.pow(1 - k(lt, t0, t0 + 0.45), 3)); if (lt >= t1) y = top * (1 - Math.pow(k(lt, t1, t1 + 0.3), 2));
  const u = heroAt(s, hx, y, 0.45, 0.3);
  if (lt < t0) { u.reach('R', chest(s)); u.hand('R', 'pa'); u.arm('L', 0.3, 0.4, 0.2); u.face({ lid: 0.35, brow: 0.3, look: [0.2, 0], mouth: 'flat' }); }
  else if (lt < t1 + 0.3) { u.arm('L', 2.9, 0.3, 0.1); u.arm('R', 2.9, 0.3, 0.1); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.6], mouth: 'o', open: 1 }); }
  else { const sq = Math.sin(Math.PI * k(lt, t1 + 0.3, t1 + 0.7)); u.body.scale.set(1 + 0.15 * sq, 1 - 0.2 * sq, 1 + 0.15 * sq);
    u.arm('L', 0.5, 1.1, 0.4); u.arm('R', 0.5, 1.1, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.5, brow: -0.6, browY: 1, look: [0.5, 0.4], mouth: 'o', open: 0.4 }); }
  if (lt >= t1 + 0.3) burst(s.P.dust, lt, t1 + 0.3, V(hx, 0.05, 0.45), 1.0);
  return u;
}

const plan = [
  // 0) cold open: "hic!" -> rockets past the tower into the sky -> falls back DOSUN -> push in, dazed "…ヒック♪"
  { sc: 'st', say: [], pre: 0, hold: 3.2, pal: SKY, show: ['tower'], hero2: true,
    cam: { p0: [0.2, 2.6, 10.5], p1: [-0.15, 1.75, 3.5], l0: [0.2, 2.4, 0], l1: [-0.45, 1.6, 0.45], hold: 1.6, dur: 2.3 },
    shake: [[1.35, 0.09, 0.5]], lines: [[0.1, 0.7], [1.05, 1.45]],
    sfx: [[0.08, 'comic_pico', -9], [0.12, 'vanish_warp', -10], [0.15, 'whoosh_swing', -11], [1.0, 'comic_fall', -11], [1.35, 'impact_doon', -9], [2.35, 'comic_pico', -11], [2.6, 'text_tin', -12]],
    stamps: [{ t: 0.1, text: 'ヒックッ!!', x: 700, y: 560, rot: 8, color: YEL, size: 96, dur: 0.7 }, { t: 1.35, text: 'ドスーン!!', x: 560, y: 1420, rot: -6, color: RED, size: 92, dur: 0.9 },
      { t: 2.35, text: '…ヒック♪', x: 560, y: 1500, rot: -5, color: '#ffffff', size: 64, dur: 0.9 }],
    act(lt, s) { const t = s.P.tower; t.position.set(2.2, 0, -1.7); t.scale.set(3.2, 5.0, 3.2);
      const u = launch(lt, s, 0.1, 1.05, -0.4);
      if (lt > 2.3) { const hop = Math.sin(Math.PI * k(lt, 2.3, 2.55)) * 0.07; s.hero.position.y = hop; u.reach('R', chest(s)); u.hand('R', 'pa'); u.arm('L', 0.3, 0.5, 0.2);
        u.face({ lid: 0.55, brow: 0.3, look: [0, 0], mouth: 'smile' }); u.head.rotation.z = 0.12 * ease(k(lt, 2.4, 2.8)); }
      dizzy(s, lt, lt > 1.6 && lt < 2.3);
      const v = hero2At(s, 0.9, -0.3, -0.4); const up = lt > 0.15 && lt < 1.4; v.arm('L', up ? 2.6 : 0.3, 0.5, 0.1); v.arm('R', up ? 2.6 : 1.2, 0.5, 0.6); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face(up ? { lid: 0, brow: -0.9, browY: 1, look: [0, 0.9], mouth: 'o', open: 0.8 } : { lid: 0.2, brow: -0.7, browY: 1, look: [-0.6, -0.2], mouth: 'o', open: 0.5 }); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ff8a5a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.25, 0] },
    sfx: [[0.02, 'text_impact', -9], [1.6, 'comic_pico', -12]],
    stamps: [{ t: 1.6, text: 'ヒック', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 0.8 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.2, 0.15); const q = hic(u, lt, 1.6); s.hero.position.y = q * 0.06;
      u.reach('R', chest(s)); u.hand('R', 'pa'); u.arm('L', lt > 1.6 ? 1.6 : 0.4, 0.6, 1.4); u.hand('L', 'pa');
      u.face(lt > 1.6 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.2], mouth: 'o', open: 0.7 } : { lid: 0.4, brow: 0.4, look: [0.4, -0.1], mouth: 'smile' }); } },
  // 2) 1st hiccup: 1 mm
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['しゃっくり', '1回目'],
    cam: { p0: [0.2, 1.3, 4.6], p1: [0.2, 1.25, 4.2], l0: [0.0, 1.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_pico', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1回目 → [1ミリ]', y: 430, size: 80, border: CY, sub: '体重60kgの体が1mm浮くと仮定（試算）' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: '…ほぼ気づかない', x: 540, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.2); const q = hic(u, lt, 1.2); s.hero.position.y = q * 0.03;
      u.reach('R', chest(s)); u.hand('R', 'pa'); u.arm('L', 1.0, 0.7, 1.2); u.hand('L', 'choki');
      u.face(lt > 1.2 ? { lid: 0.5, brow: 0.2, look: [-0.3, 0.1], mouth: 'flat' } : { lid: 0.3, brow: 0.3, look: [0.5, -0.3], mouth: 'smile' }); } },
  // 3) 10th: 50 cm = a standing jump
  { sc: 'st', say: ['b10'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff8a5a'], show: ['pole'], hud: ['10回目', '50cm'], hudColor: YEL, hero2: true,
    cam: { p0: [-0.1, 1.6, 6.2], p1: [-0.1, 1.55, 5.8], l0: [-0.1, 1.4, 0] },
    lines: [[0.9, 1.3]],
    sfx: [[0.3, 'text_pa', -10], [0.85, 'comic_boyon', -10], [1.5, 'impact_don', -12], [2.6, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '10回目 → [50cm]', y: 400, size: 80, border: YEL, sub: '1mm × 2の9乗 ＝ 51cm（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: '垂直とびなみ', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const p = s.P.pole; p.position.set(-0.95, 0, 0.3);
      const e = k(lt, 0.85, 1.5); const y = 0.5 * Math.sin(Math.PI * e);
      const u = heroAt(s, -0.25, y, 0.3, 0.15); hic(u, lt, 0.85); if (lt > 1.5) { const sq = Math.sin(Math.PI * k(lt, 1.5, 1.8)); u.body.scale.set(1 + 0.08 * sq, 1 - 0.1 * sq, 1); }
      if (e > 0 && e < 1) { u.arm('L', 2.6, 0.4, 0.1); u.arm('R', 2.6, 0.4, 0.1); u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 0.9 }); }
      else { u.reach('R', chest(s)); u.arm('L', 0.4, 0.5, 0.3); u.face(lt > 1.5 ? { lid: 0.1, brow: -0.7, browY: 1, look: [-0.4, 0.2], mouth: 'o', open: 0.4 } : { lid: 0.3, brow: 0.2, look: [0.4, 0], mouth: 'smile' }); }
      u.hand('L', 'pa'); u.hand('R', 'pa');
      const v = hero2At(s, 0.6, -0.2, -0.4); v.arm('L', 0.3, 0.4, 0.2); v.arm('R', lt > 1.0 ? 1.6 : 0.3, 0.5, 1.6); v.hand('R', 'pa');
      v.face(lt > 1.0 ? { lid: 0, brow: -0.8, browY: 1, look: [-0.6, 0.2], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.2, look: [-0.6, 0], mouth: 'smile' }); } },
  // 4) 13th: 4 m -> head bonks the ceiling
  { sc: 'st', say: ['b13'], pre: 0.12, pal: ['#ffb36b', '#fff1e2', '#3f6fd8'], show: ['ceil'], hud: ['13回目', '4m'], hudColor: YEL,
    cam: { p0: [0.0, 1.7, 6.0], p1: [0.0, 1.7, 5.6], l0: [0.0, 1.75, 0] },
    shake: [[1.05, 0.08, 0.4]], lines: [[0.75, 1.1]],
    sfx: [[0.3, 'text_pa', -10], [0.75, 'comic_boyon', -10], [1.05, 'impact_don', -8], [1.3, 'comic_fall', -12], [2.3, 'comic_stupid', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '13回目 → [4m]', y: 330, size: 76, border: YEL, sub: '部屋の天井は約2.4m' }] : []; },
    stamps: [{ t: 1.05, text: 'ゴンッ!!', x: 780, y: 760, rot: 10, color: RED, size: 84, dur: 0.9 }],
    act(lt, s) { const c = s.P.ceil; c.position.set(0, 2.62, -0.6);
      const up = k(lt, 0.75, 1.05), dn = k(lt, 1.1, 1.5); const y = lt < 1.05 ? 0.62 * (1 - Math.pow(1 - up, 2)) : 0.62 * (1 - dn * dn);
      const u = heroAt(s, 0, y, 0.3, 0); hic(u, lt, 0.75);
      if (lt > 0.75 && lt < 1.5) { u.arm('L', 2.9, 0.3, 0.1); u.arm('R', 2.9, 0.3, 0.1); u.face(lt > 1.05 ? { lid: 1, brow: -1, browY: 1, mouth: 'o', open: 0.8 } : { lid: 0, brow: -1, browY: 1, look: [0, 0.8], mouth: 'o', open: 1 }); }
      else if (lt >= 1.5) { const p = V(0.05, 2.0, 0.35); u.reach('R', p); u.reach('L', V(-0.05, 2.0, 0.35)); u.face({ lid: 0.6, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.5 }); u.head.rotation.z = Math.sin(lt * 6) * 0.1; }
      else { u.reach('R', chest(s)); u.arm('L', 0.4, 0.4, 0.2); u.face({ lid: 0.3, brow: 0.2, look: [0, 0.3], mouth: 'flat' }); }
      u.hand('L', 'pa'); u.hand('R', 'pa'); dizzy(s, lt, lt > 1.5); } },
  // 5) 20th: 524 m, above the tower (replay of the cold open, the camera follows up)
  { sc: 'st', say: ['b20'], pre: 0.12, pal: SKY, show: ['tower', 'clouds'], hud: ['20回目', '524m'], hudColor: YEL, hero2: true,
    cam: { p0: [0.2, 2.6, 10.5], p1: [0.4, 6.8, 13.0], l0: [0.2, 2.4, 0], l1: [0.4, 7.2, 0], hold: 0.8, dur: 2.0 },
    lines: [[0.6, 1.2]], shake: [[0.6, 0.05, 0.3]],
    sfx: [[0.3, 'text_pa', -10], [0.55, 'comic_pico', -10], [0.6, 'vanish_warp', -10], [0.65, 'whoosh_swing', -11], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '20回目 → [524m]', y: 400, size: 80, border: CY, sub: '1mm × 2の19乗（空気抵抗なし・試算）' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: '東京タワー（333m）より上', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const t = s.P.tower; t.position.set(2.2, 0, -1.7); t.scale.set(3.2, 5.0, 3.2);
      const cl = s.P.clouds; cl.userData.items.forEach((c, i) => { c.position.set(-4 + (i % 4) * 2.6 + (i > 3 ? 1.2 : 0), 4.2 + (i > 3 ? 1.6 : 0) + (i % 3) * 0.3, -1.2 - (i % 2) * 0.6); c.scale.setScalar(1.3); });
      const e = k(lt, 0.6, 1.4); const y = 7.0 * (1 - Math.pow(1 - e, 3)) + (e >= 1 ? Math.sin(lt * 3) * 0.12 : 0);
      const u = heroAt(s, -0.4, y, 0.45, 0.3); hic(u, lt, 0.55);
      if (lt < 0.6) { u.reach('R', chest(s)); u.arm('L', 0.3, 0.4, 0.2); u.face({ lid: 0.35, brow: 0.3, look: [0.2, 0], mouth: 'flat' }); }
      else { const f = Math.sin(lt * 14) * 0.4; u.arm('L', 2.4 + f, 0.6, 0.2); u.arm('R', 2.4 - f, 0.6, 0.2); u.face({ lid: 0, brow: -1, browY: 1, look: [0.4, -0.6], mouth: 'o', open: 1 }); }
      u.hand('L', 'pa'); u.hand('R', 'pa');
      const v = hero2At(s, 0.9, -0.3, -0.4); v.arm('L', 2.6, 0.5, 0.1); v.arm('R', 2.6, 0.5, 0.1); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -0.9, browY: 1, look: [0, 0.9], mouth: 'o', open: 0.8 }); } },
  // 6) 23rd: 4,194 m, above the mountain top
  { sc: 'st', say: ['b23'], pre: 0.12, pal: ['#7fb8ff', '#dfefff', '#7fb8ff'], show: ['mtn', 'clouds'], hud: ['23回目', '4,194m'], hudColor: YEL,
    cam: { p0: [0.0, 3.6, 10.5], p1: [0.0, 3.7, 9.8], l0: [0.0, 3.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'whoosh_gust', -12], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '23回目 → [4,194m]', y: 400, size: 76, border: CY, sub: '1mm × 2の22乗（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: '富士山（3,776m）より上', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const m = s.P.mtn; m.position.set(0, 0, -1.2); m.scale.set(3.0, 3.78, 3.0);
      const cl = s.P.clouds; cl.userData.items.forEach((c, i) => { c.position.set(-4.5 + i * 1.3 + Math.sin(lt * 0.5 + i) * 0.1 + lt * 0.15, 1.6 + (i % 3) * 0.35, 0.2 + (i % 2) * 0.6); c.scale.setScalar(1.1); });
      const u = heroAt(s, 0.1, 4.05 + Math.sin(lt * 2.5) * 0.08, -0.6, 0.2, 0.42);
      u.arm('L', 1.6, 1.2, 0.2); u.arm('R', 1.6, 1.2, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.6 ? { lid: 0, brow: -0.8, browY: 1, look: [0, -0.7], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.4, look: [0.4, -0.5], mouth: 'smile' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) falling back at 365 km/h (clouds rush upward)
  { sc: 'st', say: ['fall'], pre: 0.12, pal: ['#5a6fbf', '#e3e8ff', '#5a6fbf'], show: ['clouds'], hud: ['落ちる速さ', '時速365km'], hudColor: RED,
    cam: { p0: [0.0, 10.2, 5.2], p1: [0.0, 10.2, 4.8], l0: [0.0, 10.0, 0] },
    lines: [[0.2, 4.6]], shake: [[0.2, 0.025, 4.4]],
    sfx: [[0.3, 'text_pa', -10], [0.4, 'comic_fall', -11], [1.5, 'whoosh_gust', -12], [3.0, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '時速[365km]', y: 380, size: 84, border: RED, sub: '524mから落ちると秒速101m（試算）' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: '新幹線（最高 時速320km）より速い', x: 540, y: 1450, h: 88, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const cl = s.P.clouds; cl.userData.items.forEach((c, i) => { const y = ((i * 1.7 + lt * 9) % 11) - 5.5; c.position.set(-2.4 + (i % 4) * 1.6, 10 + y, -1.2 - (i % 2) * 0.5); c.scale.set(1, 1.6, 1); });
      const u = heroAt(s, 0, 9.1, 0.4, 0); s.hero.rotation.z = Math.PI + Math.sin(lt * 3) * 0.25; s.hero.position.y = 10.9 + Math.sin(lt * 9) * 0.03;
      const f = Math.sin(lt * 18) * 0.5; u.arm('L', 1.4 + f, 1.0, 0.2); u.arm('R', 1.4 - f, 1.0, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 1 }); } },
  // 9) 24th: -40 C and a third of the air
  { sc: 'st', say: ['cold'], pre: 0.12, pal: ['#9fd8f0', '#eaf8ff', '#5aa8d8'], show: ['snow', 'clouds'], hud: ['24回目', '8,388m'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.6], p1: [0.0, 1.45, 4.2], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'amb_wind', -16, 3.5], [2.4, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '気温 [−40℃]', y: 400, size: 84, border: CY, sub: '地上15℃・100mごとに0.65℃下がる（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: '空気の濃さ 地上の約3分の1', x: 540, y: 1450, h: 92, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const sn = s.P.snow; sn.userData.items.forEach((it, i) => { const y = 3.2 - ((i * 0.37 + lt * 0.9) % 3.4); it.position.set(((i * 53) % 100) / 100 * 4 - 2 + Math.sin(lt * 2 + i) * 0.1 + lt * 0.4 * ((i % 3) - 1) * 0.3, y, ((i * 29) % 100) / 100 * 1.6 - 0.6); });
      const cl = s.P.clouds; cl.userData.items.forEach((c, i) => { c.position.set(-3 + i * 0.9, -0.2 + (i % 2) * 0.2, -1.5); c.scale.setScalar(1.4); });
      const u = heroAt(s, 0, 0.1, 0.2, 0); u.body.rotation.z = Math.sin(lt * 40) * 0.03;
      u.arm('L', 1.0, 0.1, 1.9); u.arm('R', 1.0, 0.1, 1.9); u.hand('L', 'gu'); u.hand('R', 'gu');
      u.face(lt > 2.2 ? { lid: 0.5, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.3 } : { lid: 0.2, brow: -0.8, browY: 1, look: [0.3, 0.2], mouth: 'flat' }); } },
  // 10) 34th: escape velocity, 5.5 minutes after the first hiccup
  { sc: 'st', say: ['space'], pre: 0.12, pal: ['#0d1030', '#0d1030', '#0d1030'], dim: 0.9, show: ['earth', 'stars'], hud: ['34回目', '宇宙へ'], hudColor: RED,
    cam: { p0: [0.0, 10.8, 9.0], p1: [0.0, 11.0, 8.4], l0: [0.0, 10.4, 0] },
    lines: [[0.8, 1.6]],
    sfx: [[0.3, 'text_pa', -10], [0.8, 'vanish_warp', -10], [2.4, 'comic_stupid', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[5分半]で地球を脱出', y: 400, size: 74, border: RED, sub: '10秒に1回と仮定・秒速11.2kmをこえる（試算）' }] : []; },
    tags(lt) { const t0 = 1.9; return lt > t0 ? [{ t: t0, text: 'ふつうは数分で止まるのに…', x: 540, y: 1450, h: 88, bg: YEL }] : []; },
    act(lt, s) { const e = s.P.earth; e.position.set(-0.6, 7.0, -1.0); e.scale.setScalar(2.6); e.rotation.y = lt * 0.2;
      const f = ease(k(lt, 0.8, 3.6)); const u = heroAt(s, 0.2 + 0.5 * f, 10.0 + 1.2 * f, 0.3, -0.3, 0.55 - 0.25 * f); s.hero.rotation.z = -0.5 * f;
      u.arm('L', 2.8, 0.3, 0.1); u.arm('R', 2.8, 0.3, 0.1); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 0.8 ? { lid: 0, brow: -1, browY: 1, look: [-0.3, -0.6], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: -0.6, browY: 1, look: [-0.3, -0.6], mouth: 'flat' }); } },
  // 11) question + follow: hero2 offers a cup of water
  { sc: 'st', say: ['cta'], pre: 0.12, pal: SKY, show: ['cup'], hero2: true, hold: 1.4,
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.35, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.0, 'comic_pico', -13], [2.6, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '息を止める', x: 300, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: '水を飲む', x: 780, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.62, 0, 0.3, 0.25); const q = hic(u, lt, 2.0); s.hero.position.y = q * 0.06;
      u.reach('R', chest(s)); u.hand('R', 'pa'); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki');
      u.face(lt > 2.0 && lt < 2.5 ? { lid: 0, brow: -0.8, browY: 1, look: [0, 0.2], mouth: 'o', open: 0.6 } : { lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08;
      const v = hero2At(s, 0.62, 0.1, -0.3); const p = V(0.12, 1.0, 0.55); v.reach('L', p); v.hand('L', 'gu'); v.arm('R', 0.3, 0.4, 0.2);
      const c = s.P.cup; c.visible = true; c.position.set(p.x - 0.02, p.y - 0.08, p.z + 0.04);
      v.face({ lid: 0.3, brow: 0.3, look: [-0.5, 0], mouth: 'smile' }); } },
];
const PROPS = ['tower', 'mtn', 'clouds', 'ceil', 'pole', 'earth', 'stars', 'dust'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.y = 0; u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  for (const n of PROPS) if ((sh.show || []).includes(n)) s.P[n].visible = true;
  s.P.dust.userData.items.forEach(it => { it.visible = true; it.scale.setScalar(it.userData.r); });
  s.P.bolts.visible = false; s.hero.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしもしゃっくりが', '毎回[2倍]強くなったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['しゃっくり', '×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
