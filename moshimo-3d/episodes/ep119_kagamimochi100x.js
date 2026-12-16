// ep119_kagamimochi100x (pop / arm C 身近な物が一発で巨大化): もしも鏡もちが一発で100倍になったら？
// 型は sp_geppu2x / ep112。台本・数字・小道具は自作。お正月の飾りを入り口に。
// 前提（試算）: 2段の鏡もち 下の段 直径15cm・みかん込みの高さ15cm・もち1kg・みかん100g（仮定）
//   100倍 → 高さ15m（1階3mで5階建て）/ 重さ 100³＝100万倍 → もち1000t ＝ ゾウ200頭（1頭5t）、みかん100t・直径6m
//   切りもち1個50g → 1000t÷50g ＝ 2000万個 ／ 日本の人口1.24億 ÷ 2000万 ≈ 6人に1個
//   もち 223kcal/100g（日本食品標準成分表 八訂）→ 22.3億kcal ÷ 2000kcal/日 ÷ 365 ≈ 3,050年
//   底の面積 π×7.5² ＝ 177m² → 1000t÷177m² ≈ 5.7t/m² ＝ 55kN/m² ÷ 住宅の床1,800N/m²（建築基準法施行令85条）≈ 31倍
//   表面（底以外）約600cm² × 1万倍 ＝ 600m² ÷ テニスコート261m² ≈ 2.3面
//   10トントラック 1000t÷10t ＝ 100台
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep119_kagamimochi100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffb3a8', '#fff4ee', '#ff5a4f'];
const MOCHI = M('#fbf7ee', 0.5), MK = M('#ff9a1f', 0.55), MKD = M('#e9801a', 0.6), LEAF = M('#3fae4a', 0.6), PAPER = M('#ffffff', 0.6), BENI = M('#e2403a', 0.6), WOOD = M('#d9b27a', 0.6), KABI = M('#5aa05a', 0.8);

// kagami mochi: origin bottom center, height ~1.0 and diameter 1.0 at scale 1
function kagami(spots = false) { const g = G();
  const p = rbox(1.05, 0.03, 1.05, 0.01, BENI, 0, 0.015, 0, g); rbox(0.95, 0.035, 0.95, 0.01, PAPER, 0, 0.02, 0, g);
  sph(0.5, MOCHI, 0, 0.21, 0, g, 1, 0.4, 1); sph(0.37, MOCHI, 0, 0.5, 0, g, 1, 0.42, 1);
  const mk = G(); sph(0.2, MK, 0, 0.82, 0, mk, 1, 0.92, 1); for (let i = 0; i < 8; i++) { const a = i * 2.39, b = 0.5 + (i % 3) * 0.3; sph(0.018, MKD, Math.cos(a) * Math.sin(b) * 0.2, 0.82 + Math.cos(b) * 0.18, Math.sin(a) * Math.sin(b) * 0.2, mk); }
  const lf = sph(0.1, LEAF, 0.07, 1.0, 0, mk, 1.4, 0.25, 0.7); lf.rotation.z = -0.3; g.add(mk); g.userData.mk = mk;
  if (spots) { g.userData.items = []; for (let i = 0; i < 26; i++) { const a = i * 2.39, b = 0.9 + (i % 4) * 0.18; const top = i % 3 === 0;
    const it = top ? sph(0.03, KABI, Math.cos(a) * 0.36 * Math.sin(b), 0.5 + 0.15 * Math.cos(b), Math.sin(a) * 0.36 * Math.sin(b), g, 1, 0.5, 1)
      : sph(0.035, KABI, Math.cos(a) * 0.5 * Math.sin(b), 0.21 + 0.2 * Math.cos(b), Math.sin(a) * 0.5 * Math.sin(b), g, 1, 0.6, 1); g.userData.items.push(it); } }
  return g; }
function mikan() { const g = G(); sph(0.5, MK, 0, 0.46, 0, g, 1, 0.92, 1); for (let i = 0; i < 14; i++) { const a = i * 2.39, b = 0.4 + (i % 5) * 0.22; sph(0.03, MKD, Math.cos(a) * Math.sin(b) * 0.49, 0.46 + Math.cos(b) * 0.44, Math.sin(a) * Math.sin(b) * 0.49, g); }
  const lf = sph(0.22, LEAF, 0.14, 0.94, 0, g, 1.4, 0.25, 0.7); lf.rotation.z = -0.3; return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('big', kagami()); reg('small', kagami()); reg('kab', kagami(true)); reg('bmk', mikan());
  // little stand (sanbo-like), origin bottom, top at 0.5
  reg('dai', (() => { const g = G(); rbox(0.7, 0.06, 0.7, 0.02, WOOD, 0, 0.47, 0, g); rbox(0.5, 0.44, 0.5, 0.02, M('#e8c690', 0.6), 0, 0.22, 0, g); return g; })());
  // 5-storey building, height 1.0 at scale 1
  reg('bld', (() => { const g = G(); rbox(0.6, 1.0, 0.5, 0.02, '#c9d3e6', 0, 0.5, 0, g);
    for (let f = 0; f < 5; f++) for (const x of [-0.17, 0, 0.17]) rbox(0.11, 0.11, 0.01, 0.005, '#7fc4ff', x, 0.1 + f * 0.19, 0.251, g); return g; })());
  for (const n of ['ele1', 'ele2', 'ele3', 'ele4', 'ele5']) { const g = G(); const gray = M('#9aa3b5', 0.7); sph(0.6, gray, 0, 0.75, 0, g, 1.25, 0.85, 0.9); sph(0.36, gray, 0.75, 0.95, 0, g);
    for (const [x, z] of [[-0.4, 0.3], [-0.4, -0.3], [0.4, 0.3], [0.4, -0.3]]) cyl(0.15, 0.15, 0.5, gray, x, 0.25, z, g);
    const tr = cyl(0.07, 0.11, 0.5, gray, 1.05, 0.7, 0, g); tr.rotation.z = 0.25;
    for (const z of [0.3, -0.3]) sph(0.26, M('#b7bfce', 0.7), 0.6, 1.0, z, g, 0.3, 1, 1);
    for (const z of [0.16, -0.16]) sph(0.04, '#1b1b1f', 1.0, 1.05, z * 0.9, g); reg(n, g); }
  // kirimochi blocks
  { const g = G(); g.userData.items = []; for (let i = 0; i < 48; i++) g.userData.items.push(rbox(0.34, 0.12, 0.24, 0.04, MOCHI, 0, 0, 0, g)); reg('kiri', g); }
  { const g = G(); rbox(0.34, 0.12, 0.24, 0.04, MOCHI, 0, 0, 0, g); reg('one', g); }
  // floor: two wooden halves (hinge at outer edges), origin center
  reg('floor', (() => { const g = G(); const a = G(), b = G(); rbox(3.2, 0.18, 4.0, 0.02, '#c8925a', 1.6, -0.09, 0, a); rbox(3.2, 0.18, 4.0, 0.02, '#c8925a', -1.6, -0.09, 0, b);
    for (const x of [0.5, 1.3, 2.1, 2.9]) { rbox(0.03, 0.01, 4.0, 0.005, '#9c6a3c', x, 0.005, 0, a); rbox(0.03, 0.01, 4.0, 0.005, '#9c6a3c', -x, 0.005, 0, b); }
    a.position.x = -3.2; b.position.x = 3.2; g.add(a, b); g.userData.a = a; g.userData.b = b; return g; })());
  // tennis court, origin center, 2.4 x 1.1 at scale 1
  reg('court', (() => { const g = G(); rbox(2.4, 0.02, 1.1, 0.005, '#3f8fd8', 0, 0.01, 0, g); const w = '#ffffff';
    for (const z of [-0.53, 0.53]) rbox(2.4, 0.025, 0.03, 0.005, w, 0, 0.015, z, g); for (const x of [-1.18, 1.18]) rbox(0.03, 0.025, 1.1, 0.005, w, x, 0.015, 0, g);
    rbox(0.03, 0.12, 1.1, 0.005, '#f4f4f4', 0, 0.07, 0, g); return g; })());
  // truck
  for (const n of ['tr1', 'tr2', 'tr3', 'tr4']) reg(n, (() => { const g = G(); rbox(2.6, 0.12, 1.1, 0.03, '#d9dee6', 0, 0.55, 0, g); rbox(0.8, 0.9, 1.1, 0.06, '#3f8fd8', 1.75, 0.75, 0, g); rbox(0.3, 0.3, 0.02, 0.03, '#bfe6ff', 2.15, 0.95, 0.4, g);
    rbox(2.2, 0.5, 0.9, 0.08, MOCHI, -0.1, 0.86, 0, g);
    for (const x of [-0.9, 0.2, 1.7]) for (const z of [0.5, -0.5]) { const w = cyl(0.22, 0.22, 0.14, '#222', x, 0.22, z, g); w.rotation.x = Math.PI / 2; } return g; })());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) g.userData.items.push(sph(0.16, M('#f4efe6', 0.9), 0, 0, 0, g)); reg('dust', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
function bigAt(s, x, z, sc, ry = 0, y = 0) { const b = s.P.big; b.visible = sc > 0.01; b.position.set(x, y, z); b.scale.setScalar(sc); b.rotation.set(0, ry, 0); return b; }
function smallIn(s, u, side, p) { u.reach(side, p); u.hand(side, 'pa'); const b = s.P.small; b.visible = true; b.scale.setScalar(0.24); b.rotation.set(0, s.hero.rotation.y, 0);
  b.position.set(p.x, p.y - 0.06, p.z + 0.05); return b; }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0, dir = V(0, 0, 0.6), sz = 0.16) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + (Math.cos(a) * 1.1 * sp + dir.x) * e, o.y + (1.2 * e - 0.6 * e * e) * sp + 0.1, o.z + (Math.sin(a) * 0.8 * sp + dir.z) * e);
    it.scale.setScalar(sz * (0.6 + e * 1.4)); }); }
const pop = (lt, t0, s0, s1, d = 0.28) => { if (lt < t0) return s0; const e = k(lt, t0, t0 + d); const o = Math.sin(Math.PI * k(lt, t0 + d, t0 + d + 0.3)) * 0.08;
  return s0 + (s1 - s0) * (ease(e) + o * (e >= 1)); };

// cold-open event (replayed in "size"): set the kagami mochi on the stand -> it pops 100x, stand crushed, dust, friend flies to the sky
function kagamiBoom(lt, s, t0) {
  const d = s.P.dai; const hit = lt >= t0 + 0.05;
  d.visible = true; d.position.set(0.5, 0, 0.3); if (hit) d.scale.set(1.3, 0.15, 1.3);
  const u = heroAt(s, -0.75, 0, 0.6, 0.45);
  if (lt < t0) { const sm = s.P.small; sm.visible = true; sm.scale.setScalar(0.24); const f = k(lt, t0 - 0.15, t0); sm.position.set(0.5, 0.75 - 0.25 * f, 0.3);
    u.arm('R', 1.3, 0.4, 0.3); u.hand('R', 'pa'); u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa');
    u.face({ lid: 0.4, brow: 0.5, look: [0.5, -0.4], mouth: 'smile' }); }
  else { u.arm('R', 1.3, 0.7, 0.4); u.arm('L', 1.3, 0.7, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.x = -0.12 * (1 - k(lt, t0 + 0.6, t0 + 1.2));
    u.face({ lid: 0, brow: -1, browY: 1, look: [0.4, 0.5], mouth: 'o', open: 0.9 }); }
  const sc = pop(lt, t0, 0.24, 4.6); if (lt >= t0) bigAt(s, 0.5, -2.6, sc, 0.2);
  if (lt >= t0) burstItems(s.P.dust, lt, t0 + 0.02, V(0.6, 0.2, 0.2), 1.5, 1.1, V(0.3, 0, 0.6), 0.25);
  const w = s.hero2; w.visible = true; const tf = t0 + 0.2; const fe2 = k(lt, tf, tf + 1.4); const v = w.userData;
  w.position.set(1.7 + 1.0 * fe2, 6 * fe2 * fe2 + 2.5 * fe2, 0.5); w.rotation.set(0, -0.6, -fe2 * 6);
  const scared = lt > t0;
  v.arm('L', scared ? 2.6 : 0.3, 0.5, 0.3); v.arm('R', scared ? 2.6 : 0.3, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
  v.face(scared ? { lid: 0, brow: -1, browY: 1, look: [-0.3, 0.5], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.3, look: [-0.6, -0.2], mouth: 'smile' });
  return u;
}
const shock = (u, look = [0, 0.3]) => u.face({ lid: 0, brow: -1, browY: 1, look, mouth: 'o', open: 0.9 });

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.5, 3.0, 11.5], p1: [-0.45, 1.5, 2.9], l0: [0.6, 2.4, -1.0], l1: [-0.7, 1.42, 0.55], hold: 1.5, dur: 2.2 },
    shake: [[0.2, 0.07, 0.5], [0.6, 0.05, 0.4]], lines: [[0.2, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -13], [0.2, 'impact_doon', -9], [0.22, 'comic_boyon', -10], [0.3, 'collapse', -14], [0.5, 'whoosh_gust', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.2, text: 'ドッスーン!!', x: 330, y: 1300, rot: -6, color: YEL, size: 88, dur: 0.8 },
      { t: 0.7, text: 'ヒューン!', x: 780, y: 700, rot: 8, color: '#ffffff', size: 72, dur: 0.8 },
      { t: 2.2, text: '…ちょっと大きめ♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 58, dur: 0.8 }],
    act(lt, s) { const u = kagamiBoom(lt, s, 0.2);
      if (lt > 1.6) { u.body.rotation.x = 0; s.P.dai.visible = false; smallIn(s, u, 'R', facePt(s, 0.24, -0.4, 0.42));
        u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki');
        u.face({ lid: 0.45, brow: 0.7, look: [0, 0], mouth: 'smile' }); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffb3a8', '#fff4ee', '#ff8a3a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.4, 'comic_boyon', -12]],
    stamps: [{ t: 2.4, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.15); smallIn(s, u, 'R', facePt(s, 0.27, -0.42, 0.42));
      u.arm('L', lt > 2.4 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.4 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.6, look: [0.5, -0.2], mouth: 'smile' }); } },
  // 2) size: 15 cm -> 15 m = 5-storey building (replay)
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2403a'], show: [], hud: ['鏡もち', '15m'], hero2: true,
    cam: { p0: [1.2, 3.6, 15.5], p1: [1.2, 3.5, 14.8], l0: [1.2, 2.5, -2.0] },
    shake: [[0.95, 0.06, 0.5]], lines: [[0.9, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.88, 'impact_doon', -11], [0.9, 'comic_boyon', -12], [2.8, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '15cm → [15m]', y: 450, size: 80, border: CY, sub: '高さ15cmの鏡もちの100倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.size + 2.0; return lt > t0 ? [{ t: t0, text: '5階建てのビルと同じ', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 0.95, text: 'ドドーン!', x: 300, y: 1000, rot: -8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { kagamiBoom(lt, s, 0.85);
      const h = s.P.bld; h.visible = true; h.position.set(3.7, 0, -3.4); h.scale.setScalar(4.6); h.rotation.set(0, -0.35, 0); } },
  // 3) weight 1000 t = 200 elephants
  { sc: 'st', say: ['weight'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff8a3a'], show: [], hud: ['重さ', '1000トン'], hudColor: YEL,
    cam: { p0: [0.0, 3.2, 13.5], p1: [0.0, 3.1, 12.8], l0: [0.0, 2.1, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'giant_step', -12], [1.4, 'giant_step', -12], [2.6, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1kg → [1000トン]', y: 450, size: 80, border: YEL, sub: 'もち1kgは仮定、100×100×100倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.weight + 2.2; return lt > t0 ? [{ t: t0, text: 'ゾウ200頭分', x: 540, y: 1450, h: 104, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, -0.6, -2.9, 4.0, 0.1);
      ['ele1', 'ele2', 'ele3', 'ele4', 'ele5'].forEach((n, i) => { const e = s.P[n]; const t1 = 0.8 + i * 0.25; e.visible = lt > t1;
        e.position.set(-2.4 + i * 1.1, 0.15 * Math.sin(Math.PI * k(lt, t1, t1 + 0.25)), -0.4); e.rotation.set(0, Math.PI * 0.5, 0); e.scale.setScalar(0.75); });
      const u = heroAt(s, 1.5, 0, 1.9, -0.3); u.arm('L', 1.6, 0.6, 1.2); u.hand('L', 'pa'); u.arm('R', lt > 1.5 ? 2.4 : 0.4, 0.5, 0.2); u.hand('R', 'pa');
      u.face(lt > 1.5 ? { lid: 0, brow: -1, browY: 1, look: [-0.5, 0.3], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.2, look: [-0.5, 0.1], mouth: 'o', open: 0.4 }); } },
  // 4) the mikan on top: 6 m, 100 t — hero pushes it
  { sc: 'st', say: ['mikan'], pre: 0.12, pal: ['#ffd27a', '#fff6e0', '#3fae4a'], show: [], hud: ['上のみかん', '100トン'],
    cam: { p0: [0.2, 2.6, 9.6], p1: [0.2, 2.5, 9.0], l0: [0.2, 1.6, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'giant_step', -12], [2.2, 'comic_boyon', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'みかん [100トン]', y: 450, size: 80, border: YEL, sub: '直径6cm・100gの100倍（試算）' }] : []; },
    act(lt, s) { const m = s.P.bmk; m.visible = true; const roll = 0.25 * ease(k(lt, 1.0, 2.2)); m.position.set(-0.9 + roll, 0, -0.8); m.scale.setScalar(3.0); m.rotation.set(0, 0, -roll / 1.5);
      const u = heroAt(s, 1.15 + roll, 0, 0.6, -Math.PI / 2 + 0.25); u.reach('L', V(0.75 + roll, 1.3, 0.5)); u.reach('R', V(0.7 + roll, 1.0, 0.75)); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.x = 0.15;
      u.face(lt > 2.2 ? { lid: 0.2, brow: -1, browY: 1, look: [0.6, 0.2], mouth: 'flat' } : { lid: 0.5, brow: -0.8, look: [0, 0], mouth: 'o', open: 0.5 }); } },
  // 5) kirimochi: 20 million pieces
  { sc: 'st', say: ['kiri'], pre: 0.12, pal: ['#a8e4ff', '#effaff', '#ffb31a'], show: [], hud: ['切りもち', '2000万個'],
    cam: { p0: [0.5, 2.6, 6.6], p1: [0.5, 2.5, 6.2], l0: [0.5, 1.1, -0.6] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_pico', -13], [1.4, 'comic_pico', -13], [2.6, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '切りもち [2000万個]', y: 450, size: 76, border: CY, sub: '1000t÷1個50g（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.kiri + 2.2; return lt > t0 ? [{ t: t0, text: '日本の6人に1個', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, -2.2, -3.4, 3.2, 0.2);
      const g = s.P.kiri; g.visible = true; g.userData.items.forEach((it, i) => { const t1 = 0.5 + i * 0.04; const c = i % 8, r = Math.floor(i / 8) % 3, l = Math.floor(i / 24);
        it.visible = lt > t1; it.position.set(-0.3 + c * 0.4, 0.06 + l * 0.13 + 0.5 * Math.max(0, 1 - k(lt, t1, t1 + 0.18)), -1.0 + r * 0.3); });
      const u = heroAt(s, -0.9, 0, 1.4, 0.4); u.reach('R', V(-0.2, 0.9, 1.2)); u.hand('R', 'pa'); u.arm('L', lt > 1.6 ? 2.5 : 0.6, 0.5, 0.3); u.hand('L', 'pa');
      u.face(lt > 1.6 ? { lid: 0, brow: -0.8, browY: 1, look: [0.5, 0.2], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.5, look: [0.6, -0.2], mouth: 'smile' }); } },
  // 6) eat it alone: 3000 years
  { sc: 'st', say: ['kcal'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hud: ['1人で食べると', '3000年'],
    cam: { p0: [0.0, 1.9, 5.6], p1: [0.0, 1.85, 5.1], l0: [0.0, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_eat', -12], [1.6, 'comic_eat', -13], [2.4, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '毎日食べて [3000年]', y: 450, size: 76, border: YEL, sub: '22億kcal÷1日2000kcal（試算）' }] : []; },
    note: 'もち223kcal/100g（日本食品標準成分表 八訂）',
    stamps: [{ t: 1.0, text: 'もぐもぐ', x: 780, y: 1150, rot: 6, color: '#ffffff', size: 60, dur: 1.4 }],
    act(lt, s) { bigAt(s, 2.0, -3.2, 3.0, -0.3);
      const u = heroAt(s, -0.4, 0, 0.3, 0.2); const p = facePt(s, 0.3, -0.36, 0.34); u.reach('R', p); u.hand('R', 'pa');
      const o = s.P.one; o.visible = true; o.position.set(p.x, p.y + 0.02, p.z + 0.04); o.scale.setScalar(0.6); o.rotation.set(0, 0.2, 0);
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'pa');
      const chew = Math.abs(Math.sin(lt * 9)); u.face(lt > 2.2 ? { lid: 0.6, brow: -1, browY: 1, look: [0, 0.2], mouth: 'o', open: 0.3 + 0.3 * chew } : { lid: 0.7, brow: 0.6, look: [0, 0], mouth: 'o', open: 0.2 + 0.4 * chew }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) {
      const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) floor load 31x: floor breaks, mochi sinks
  { sc: 'st', say: ['yuka'], pre: 0.12, pal: ['#ffb3a8', '#fff0ec', '#2b2f45'], show: [], hud: ['床の重さ', '基準の31倍'], hudColor: RED,
    cam: { p0: [0.0, 3.6, 12.5], p1: [0.0, 3.5, 11.9], l0: [0.0, 1.6, -1.0] },
    shake: [[2.0, 0.06, 0.6]], lines: [[2.0, 0.8]],
    sfx: [[0.3, 'text_pa', -10], [1.2, 'crack_rock', -13], [2.0, 'collapse', -10], [2.05, 'impact_doon', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '床の重さ [31倍]', y: 450, size: 80, border: RED, sub: '1000t÷底177m²＝5.7t/m²（試算）' }] : []; },
    note: '住宅の床 1,800N/m²（建築基準法施行令85条）',
    stamps: [{ t: 2.0, text: 'バキッ!!', x: 300, y: 1000, rot: -8, color: YEL, size: 74, dur: 1.0 }],
    act(lt, s) { const f = s.P.floor; f.visible = true; f.position.set(-0.6, 0.18, -1.8); const br = ease(k(lt, 2.0, 2.5));
      f.userData.a.rotation.z = -0.5 * br; f.userData.b.rotation.z = 0.5 * br;
      bigAt(s, -0.6, -1.8, 3.6, 0.1, 0.18 - 2.2 * br + 0.04 * Math.sin(lt * 30) * k(lt, 1.0, 2.0));
      const u = heroAt(s, 1.5, 0, 2.2, -0.5); u.arm('L', 2.6, 0.5, 0.4); u.arm('R', 2.6, 0.5, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 2.0 ? { lid: 0, brow: -1, browY: 1, look: [-0.6, -0.3], mouth: 'o', open: 1 } : { lid: 0.2, brow: -0.6, browY: 1, look: [-0.6, 0.2], mouth: 'o', open: 0.5 }); } },
  // 9) mold: surface 10,000x -> 2 tennis courts
  { sc: 'st', say: ['kabi'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#ff5a4f'], show: [], hud: ['カビ取り', 'コート2面'], hudColor: RED,
    cam: { p0: [0.6, 3.4, 11.5], p1: [0.6, 3.3, 10.9], l0: [0.4, 1.7, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_pico', -14], [1.6, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'カビ取り [600m²]', y: 450, size: 80, border: RED, sub: '表面600cm²×1万倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.kabi + 2.0; return lt > t0 ? [{ t: t0, text: 'テニスコート2面分', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const b = s.P.kab; b.visible = true; b.position.set(-1.4, 0, -2.6); b.scale.setScalar(3.8); b.rotation.set(0, 0.2, 0);
      b.userData.items.forEach((it, i) => { it.visible = lt > 0.5 + i * 0.05; });
      const c = s.P.court; c.visible = true; c.position.set(1.9, 0, -0.6); c.scale.setScalar(1.3); c.rotation.set(0, -0.3, 0);
      const u = heroAt(s, 0.6, 0, 1.6, -0.3); u.reach('R', V(0.15, 1.25, 1.4 + 0.08 * Math.sin(lt * 10))); u.hand('R', 'pa'); u.arm('L', 0.5, 0.4, 0.3); u.hand('L', 'pa');
      u.face({ lid: 0.5, brow: -1, browY: 1, look: [-0.5, 0.2], mouth: 'flat' }); } },
  // 10) trucks: 100 ten-ton trucks
  { sc: 'st', say: ['hakobu'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#ff5a4f'], show: [], hud: ['運ぶには', 'トラック100台'], hudColor: RED,
    cam: { p0: [0.5, 3.2, 13.5], p1: [0.5, 3.1, 12.8], l0: [0.3, 1.6, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_slide', -13], [1.2, 'whoosh_slide', -13], [2.0, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '10tトラック [100台]', y: 450, size: 76, border: RED, sub: '1000t÷10t（試算）' }] : []; },
    act(lt, s) { bigAt(s, -2.0, -3.0, 3.0, 0.2);
      ['tr1', 'tr2', 'tr3', 'tr4'].forEach((n, i) => { const t = s.P[n]; t.visible = true; const x = -1.6 + i * 2.7 + 9 * (1 - ease(k(lt, 0.2 + i * 0.3, 1.8 + i * 0.3))); t.position.set(x, 0, -0.5); t.scale.setScalar(0.9); t.rotation.set(0, Math.PI, 0); });
      const u = heroAt(s, 1.4, 0, 2.8, -0.4); u.arm('L', 1.3, 0.3, 0.3); u.arm('R', 1.3, 0.3, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.z = 0.1;
      u.face(lt > 1.6 ? { lid: 0.5, brow: -1, browY: 1, look: [-0.5, 0.1], mouth: 'flat' } : { lid: 0.1, brow: -0.6, browY: 1, look: [0.6, 0.1], mouth: 'o', open: 0.6 }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 2.0, -2.8, 2.6, -0.3);
      const u = heroAt(s, -0.3, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); smallIn(s, u, 'R', facePt(s, 0.27, -0.42, 0.42));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['big', 'small', 'kab', 'bmk', 'dai', 'bld', 'ele1', 'ele2', 'ele3', 'ele4', 'ele5', 'kiri', 'one', 'floor', 'court', 'tr1', 'tr2', 'tr3', 'tr4', 'dust'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[鏡もち]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['鏡もち', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
