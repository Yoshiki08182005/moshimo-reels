// ep101_mikan100x (pop / arm C 身近な物が一発で巨大化): もしもみかんが一発で100倍になったら？
// 型は sp_geppu2x / ep99。台本・数字・小道具は自作。
// 前提（試算）: 温州みかん M玉 直径6.5cm・100g（仮定）、可食部80%（廃棄率20%：日本食品標準成分表）
//   100倍 → 6.5m（2階建ての家の高さ）/ 重さ 100³＝100万倍 → 100t ＝ ゾウ20頭（1頭5t）
//   可食部80t ÷ 10房 ＝ 1房8t / つぶつぶ（砂じょう）1cm（仮定）→ 1m
//   ビタミンC 32mg/100g（成分表）× 80t ＝ 25.6kg ÷ 推奨量100mg ＝ 25.6万人の1日分
//   皮2mm（仮定）→ 20cm、皮20t（10t車2台）/ 体積 4/3π(3.25)³ ≈ 144m³ ÷ 冷蔵庫400L ≈ 360台
//   常温2週間（仮定）で食べきる: 100万個÷14日÷3個 ≈ 2.4万人/日 / ひとりなら 100万個分 ÷ 1日3個 ÷ 365 ≈ 913年
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep101_mikan100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ff9a3a', '#fff1e0', '#3fb37a'];
const OR = M('#ff8f1c', 0.5), FUSA = M('#ffb54a', 0.35), PITH = M('#fff6e8', 0.9), TSUBU = M('#ffc46a', 0.25), LEAF = M('#3fa45a', 0.6), STEM = M('#5d7a2a', 0.7);
const MR = 0.43; // mikan radius-y at scale 1 (diameter 1.0, height 0.86)

// mikan: origin bottom center, diameter 1.0 at scale 1; userData.ball = inner group (for rolling)
function mikan() {
  const g = G(), b = G(); b.position.y = MR; g.add(b);
  sph(0.5, OR, 0, 0, 0, b, 1, 0.86, 1);
  cyl(0.035, 0.05, 0.05, STEM, 0, MR, 0, b);
  const lf = sph(0.12, LEAF, 0.1, MR + 0.03, 0, b, 1, 0.18, 0.5); lf.rotation.z = -0.3;
  g.userData.ball = b; return g;
}
// one segment (房), origin center, length 1.0 at scale 1
function fusa() { const g = G(); sph(0.5, FUSA, 0, 0, 0, g, 1, 0.36, 0.42);
  for (const z of [-0.08, 0.08]) { const s = caps(0.012, 0.8, PITH, 0, 0.17, z, g); s.rotation.z = Math.PI / 2; } return g; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('big', mikan()); reg('small', mikan()); reg('fusaB', fusa()); reg('fusaS', fusa());
  reg('tsubu', (() => { const g = G(); sph(0.5, TSUBU, 0, 0, 0, g, 1, 0.24, 0.24); sph(0.1, TSUBU, 0.52, 0, 0, g, 1, 0.6, 0.6); return g; })());
  reg('desk2', (() => { const d = G(); rbox(1.0, 0.06, 0.6, 0.02, '#e3b877', 0, 0.74, 0, d); for (const [x, z] of [[-0.44, -0.24], [0.44, -0.24], [-0.44, 0.24], [0.44, 0.24]]) cyl(0.025, 0.025, 0.72, '#9aa3ad', x, 0.36, z, d); return d; })());
  reg('basket', (() => { const g = G(); cyl(0.2, 0.15, 0.1, '#c98a4a', 0, 0.05, 0, g); for (const [x, z] of [[-0.07, 0], [0.07, 0.02], [0, -0.06]]) { const m = mikan(); m.scale.setScalar(0.13); m.position.set(x, 0.07, z); g.add(m); } return g; })());
  // two-storey house, height ~5.6 (= mikan 6.5 at scale 6.5)
  reg('house', (() => { const g = G(); rbox(4.0, 3.8, 3.6, 0.1, '#f3e6d3', 0, 1.9, 0, g);
    for (const s of [-1, 1]) { const r = rbox(2.9, 0.18, 3.9, 0.05, '#c2513f', s * 1.0, 4.6, 0, g); r.rotation.z = -s * 0.62; }
    for (const [x, y] of [[-1.0, 2.9], [1.0, 2.9], [-1.0, 1.2]]) rbox(0.8, 0.8, 0.05, 0.04, '#8fd0ff', x, y, 1.81, g);
    rbox(0.8, 1.5, 0.05, 0.04, '#9a6a3e', 1.0, 0.75, 1.81, g); return g; })());
  for (const n of ['ele1', 'ele2', 'ele3', 'ele4', 'ele5']) { const g = G(); const gray = M('#9aa3b5', 0.7); sph(0.6, gray, 0, 0.75, 0, g, 1.25, 0.85, 0.9); sph(0.36, gray, 0.75, 0.95, 0, g);
    for (const [x, z] of [[-0.4, 0.3], [-0.4, -0.3], [0.4, 0.3], [0.4, -0.3]]) cyl(0.15, 0.15, 0.5, gray, x, 0.25, z, g);
    const tr = cyl(0.07, 0.11, 0.5, gray, 1.05, 0.7, 0, g); tr.rotation.z = 0.25;
    for (const z of [0.3, -0.3]) sph(0.26, M('#b7bfce', 0.7), 0.6, 1.0, z, g, 0.3, 1, 1);
    for (const z of [0.16, -0.16]) sph(0.04, '#1b1b1f', 1.0, 1.05, z * 0.9, g); reg(n, g); }
  // crowd of tiny people (vitamin C)
  { const g = G(); g.userData.items = []; const cols = ['#ff7a5a', '#35b0a0', '#3f6fbf', '#ffd23a', '#c79bff', '#ff9ad0'];
    for (let i = 0; i < 48; i++) { const p = G(); caps(0.09, 0.14, cols[i % 6], 0, 0.16, 0, p); sph(0.085, '#ffd3ad', 0, 0.38, 0, p); g.add(p); g.userData.items.push(p); } reg('ppl', g); }
  // peel slab: orange skin + white pith, thickness 0.2
  reg('peel', (() => { const g = G(); rbox(2.4, 2.4, 0.08, 0.03, OR, 0, 1.2, 0.06, g); rbox(2.36, 2.36, 0.14, 0.03, PITH, 0, 1.2, -0.05, g); return g; })());
  // fridges (60)
  { const g = G(); g.userData.items = []; for (let i = 0; i < 60; i++) { const f = G(); rbox(0.36, 0.7, 0.34, 0.04, '#f4f6fa', 0, 0.35, 0, f); rbox(0.03, 0.2, 0.03, 0.01, '#8a93a3', 0.13, 0.48, 0.18, f); g.add(f); g.userData.items.push(f); } reg('fridges', g); }
  // juice puffs / burst
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) g.userData.items.push(sph(0.16, M('#ffffff', 0.9), 0, 0, 0, g)); reg('puffs', g); }
  for (let n = 0; n < 2; n++) { const g = G(); const col = ['#ff8a5a', '#3f6fbf'][n];
    rbox(2.0, 2.6, 2.4, 0.15, col, 3.2, 1.7, 0, g); rbox(1.2, 0.9, 2.42, 0.08, '#8fd0ff', 3.4, 2.3, 0, g);
    rbox(6.2, 2.6, 2.4, 0.1, '#f2f2f2', -0.9, 2.1, 0, g); rbox(8.4, 0.4, 2.2, 0.05, '#3a4250', 0.2, 0.75, 0, g);
    for (const x of [-3.0, -1.6, 3.2]) for (const z of [1.15, -1.15]) { const w = cyl(0.5, 0.5, 0.3, '#1f2328', x, 0.5, z, g); w.rotation.x = Math.PI / 2; }
    reg('truck' + n, g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
function bigAt(s, x, z, sc, ry = 0.2, roll = 0) { const b = s.P.big; b.visible = sc > 0.01; b.position.set(x, 0, z); b.scale.setScalar(sc); b.rotation.set(0, ry, 0); b.userData.ball.rotation.set(0, 0, roll); return b; }
function smallIn(s, u, side, p) { u.reach(side, p); u.hand(side, 'pa'); const b = s.P.small; b.visible = true; b.scale.setScalar(0.13); b.rotation.set(0, s.hero.rotation.y, 0);
  b.position.set(p.x, p.y - 0.06, p.z + 0.04); return b; }
function fusaIn(s, u, side, p) { u.reach(side, p); u.hand(side, 'gu'); const f = s.P.fusaS; f.visible = true; f.scale.setScalar(0.12); f.rotation.set(0, s.hero.rotation.y, 0.5);
  f.position.set(p.x, p.y + 0.03, p.z + 0.04); return f; }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0, dir = V(0, 0, 0.6)) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + (Math.cos(a) * 1.1 * sp + dir.x) * e, o.y + (1.2 * e - 0.6 * e * e) * sp + 0.1, o.z + (Math.sin(a) * 0.8 * sp + dir.z) * e);
    it.scale.setScalar(0.16 * (0.6 + e * 1.4)); }); }
const pop = (lt, t0, s0, s1, d = 0.28) => { if (lt < t0) return s0; const e = k(lt, t0, t0 + d); const o = Math.sin(Math.PI * k(lt, t0 + d, t0 + d + 0.3)) * 0.08;
  return s0 + (s1 - s0) * (ease(e) + o * (e >= 1)); };

// cold-open event (replayed in "weight"): mikan pops 100x, desk squashed, friend blown away; roll=true -> it rolls off to the right
function mikanBoom(lt, s, t0, hx = -0.8, roll = true) {
  const d = s.P.desk2; const hit = lt >= t0 + 0.08;
  d.visible = true; d.position.set(0.6, 0, 0.2); if (hit) d.scale.set(1.15, 0.3, 1.15);
  const bk = s.P.basket; bk.visible = true; const be = k(lt, t0 + 0.05, t0 + 1.0); bk.position.set(0.6 - 2.0 * be, 0.77 + 4 * be - 2 * be * be, 0.2 + be); bk.rotation.set(be * 6, 0, be * 4);
  const u = heroAt(s, hx, 0, 0.45, 0.4);
  if (lt < t0) { smallIn(s, u, 'R', facePt(s, 0.22, -0.4, 0.42)); u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
    u.face({ lid: 0.3, brow: 0.5, look: [0.3, -0.3], mouth: 'smile' }); }
  else { u.arm('R', 1.3, 0.7, 0.4); u.arm('L', 1.3, 0.7, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.x = -0.12 * (1 - k(lt, t0 + 0.6, t0 + 1.2));
    u.face({ lid: 0, brow: -1, browY: 1, look: [0.4, 0.5], mouth: 'o', open: 0.9 }); }
  const re = roll ? k(lt, t0 + 0.55, t0 + 1.7) : 0; const dx = 7.5 * re * re; const sc = pop(lt, t0, 0.13, 3.6);
  bigAt(s, 0.9 + dx, -1.6, sc, 0, -dx / (0.5 * sc));
  if (lt < t0) s.P.big.visible = false;
  if (lt >= t0) burstItems(s.P.puffs, lt, t0 + 0.02, V(0.8, 1.4, -0.8), 1.2, 1.1, V(0.2, 0, 0.6));
  const w = s.hero2; w.visible = true; const fe2 = k(lt, t0 + 0.05, t0 + 0.9); const v = w.userData;
  w.position.set(1.4 + 1.6 * fe2, 9 * fe2 * fe2 + 3 * fe2, 0.7); w.rotation.set(0, -0.6, fe2 * 6);
  v.arm('L', lt > t0 ? 2.6 : 0.3, 0.5, 0.3); v.arm('R', lt > t0 ? 2.6 : 0.3, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
  v.face(lt > t0 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.5], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.3, look: [-0.6, -0.2], mouth: 'smile' });
  return u;
}

const plan = [
  // 0) cold open: mikan pops 100x, friend to the sky, giant rolls away -> push in, hero munching the one segment left "…あまっ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.2, 2.4, 8.6], p1: [-0.5, 1.5, 2.8], l0: [0.4, 1.8, 0], l1: [-0.75, 1.42, 0.4], hold: 1.3, dur: 1.3 },
    shake: [[0.15, 0.07, 0.5]], lines: [[0.15, 0.7]],
    sfx: [[0.0, 'text_tin', -11], [0.13, 'impact_doon', -9], [0.15, 'comic_boyon', -10], [0.3, 'collapse', -14], [0.4, 'whoosh_gust', -13], [0.8, 'giant_step', -13], [2.25, 'comic_eat', -11]],
    stamps: [{ t: 0.12, text: 'ドドーン!!', x: 560, y: 1300, rot: -6, color: YEL, size: 92, dur: 1.0 },
      { t: 0.9, text: 'ゴロゴロ…', x: 800, y: 1080, rot: 6, color: '#ffffff', size: 60, dur: 0.8 },
      { t: 2.2, text: '…あまっ♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const u = mikanBoom(lt, s, 0.15, -0.8, true);
      if (lt > 1.6) { u.body.rotation.x = 0; fusaIn(s, u, 'R', facePt(s, 0.08, -0.2, 0.42)); u.arm('L', 0.5, 0.6, 0.3); u.hand('L', 'pa');
        const ch = lt > 2.1 ? Math.abs(Math.sin(lt * 14)) : 0;
        u.face({ lid: lt > 2.1 ? 0.85 : 0.2, brow: 0.6, look: [0, 0], mouth: ch > 0.5 ? 'o' : 'smile', open: 0.3 }); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ff8a3a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.15); smallIn(s, u, 'R', facePt(s, 0.25, -0.38, 0.42));
      u.arm('L', lt > 2.2 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.6, look: [0.5, -0.2], mouth: 'smile' }); } },
  // 2) size: 6.5 cm -> 6.5 m, as tall as a 2-storey house
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['みかん', '6.5m'],
    cam: { p0: [0.6, 3.6, 19.0], p1: [0.6, 3.4, 18.0], l0: [0.6, 2.7, -1.5] },
    shake: [[0.9, 0.05, 0.4]], lines: [[0.9, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.85, 'comic_boyon', -11], [0.9, 'giant_step', -11], [2.8, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '6.5cm → [6.5m]', y: 450, size: 80, border: CY, sub: 'M玉の直径6.5cmは仮定（試算）' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: '2階建ての家と同じ高さ', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 0.9, text: 'ボンッ!', x: 760, y: 1180, rot: 8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { bigAt(s, -1.0, -2.4, lt < 0.85 ? 0.13 : pop(lt, 0.85, 0.13, 6.5, 0.35), 0.3);
      const h = s.P.house; h.visible = true; h.position.set(3.6, 0, -2.6); h.rotation.set(0, -0.25, 0);
      const u = heroAt(s, 1.2, 0, 2.6, -0.2, 1.3);
      if (lt < 0.85) { u.arm('R', 1.2, 0.4, 0.8); u.face({ lid: 0.4, brow: 0.3, look: [0.6, -0.5], mouth: 'smile' }); }
      else { u.arm('R', 2.5, 0.6, 0.2); u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.6], mouth: 'o', open: 0.9 }); }
      u.hand('R', 'pa'); u.arm('L', lt > 2.4 ? 2.5 : 0.3, 0.5, 0.2); u.hand('L', 'pa'); } },
  // 3) weight 100 t = 20 elephants (replay of the cold open, no roll)
  { sc: 'st', say: ['weight'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff8a3a'], show: [], hud: ['重さ', '100トン'], hudColor: YEL, hero2: true,
    cam: { p0: [-0.3, 2.0, 8.8], p1: [-0.3, 1.95, 8.4], l0: [-0.3, 1.7, 0] },
    lines: [[1.2, 0.5]], shake: [[1.2, 0.06, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.1, 'impact_doon', -10], [1.15, 'comic_boyon', -12], [1.3, 'whoosh_gust', -14], [3.0, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '重さ [100万倍]', y: 430, size: 80, border: YEL, sub: '100×100×100、100g→100トン（試算）' }] : []; },
    tags(lt) { const t0 = 2.8; return lt > t0 ? [{ t: t0, text: 'ゾウ20頭分（1頭5t）', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.1, text: 'ドドーン!', x: 800, y: 1200, rot: 8, color: RED, size: 66, dur: 0.9 }],
    act(lt, s) { mikanBoom(lt, s, 1.1, -0.7, false);
      ['ele1', 'ele2', 'ele3', 'ele4', 'ele5'].forEach((n, i) => { const e = s.P[n]; const t1 = 2.6 + i * 0.12; e.visible = lt > t1; e.scale.setScalar(0.42); e.position.set(-3.2 + (i % 3) * 0.85, 0.12 * Math.sin(Math.PI * k(lt, t1, t1 + 0.3)), -0.6 - Math.floor(i / 3) * 0.9); e.rotation.set(0, 0.3, 0); });
      if (lt > 2.4) { const u = s.hero.userData; u.arm('R', 1.4, 0.5, 0.3); u.face({ lid: 0, brow: -0.9, browY: 1, look: [-0.6, 0.1], mouth: 'o', open: 0.8 }); } } },
  // 4) one segment 8 t = a sofa you can lie on
  { sc: 'st', say: ['fusa'], pre: 0.12, pal: ['#ffb0c8', '#fff0f4', '#ff8a3a'], show: [], hud: ['房ひとつ', '8トン'], hudColor: YEL,
    cam: { p0: [0.2, 2.4, 6.2], p1: [0.2, 2.3, 5.8], l0: [0.2, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_boyon', -12], [2.6, 'sparkle', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '房ひとつ [8トン]', y: 430, size: 80, border: YEL, sub: '食べられる所80トン÷10房（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: 'ぷるぷるのソファ', x: 540, y: 1450, h: 92, bg: CY }] : []; },
    act(lt, s) { const f = s.P.fusaB; f.visible = true; f.scale.setScalar(3.6); f.position.set(0.1, 0.62, -0.2); f.rotation.set(0, 0, 0);
      const land = 1.5; const e = k(lt, 0.9, land); const bounce = lt > land ? 0.12 * Math.abs(Math.sin((lt - land) * 6)) * Math.exp(-(lt - land) * 1.5) : 0;
      const u = heroAt(s, 0.95, 1.38 + (1 - e) * 1.2 + bounce, 0.3, 0);
      if (lt > 0.9) { s.hero.rotation.z = Math.PI / 2 * ease(e); }
      u.arm('L', 2.6, 0.6, 0.2); u.arm('R', 2.6, 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > land ? { lid: 0.85, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.5, look: [0, -0.3], mouth: 'o', open: 0.6 }); } },
  // 5) one juice vesicle 1 m = hug pillow
  { sc: 'st', say: ['tsubu'], pre: 0.12, pal: ['#7fc8ff', '#e6f4ff', '#ffd23a'], show: [], hud: ['つぶつぶ', '1m'], hudColor: YEL,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.55, 4.3], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_boyon', -12], [2.2, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1cm → [1m]', y: 430, size: 80, border: YEL, sub: 'つぶつぶ1cmは仮定（試算）' }] : []; },
    act(lt, s) { const u = heroAt(s, 0, 0, 0, 0); const t = s.P.tsubu; t.visible = true; t.scale.setScalar(1.5);
      const wob = Math.sin(lt * 5) * 0.04; t.position.set(-0.05, 0.95, 0.42); t.rotation.set(0, 0, 0.25 + wob); t.scale.set(1.5, 1.5 + wob * 2, 1.5);
      u.reach('L', V(-0.5, 0.9, 0.5)); u.reach('R', V(0.45, 1.1, 0.5)); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.head.rotation.z = lt > 1.2 ? 0.18 : 0; u.face(lt > 1.2 ? { lid: 0.85, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0, brow: -0.6, browY: 1, look: [-0.3, -0.4], mouth: 'o', open: 0.6 }); } },
  // 6) vitamin C for 250,000 people
  { sc: 'st', say: ['vitc'], pre: 0.12, pal: ['#ffd23a', '#fff8dc', '#3fb37a'], show: [], hud: ['ビタミンC', '25万人分'], hudColor: YEL,
    cam: { p0: [0.0, 3.0, 8.2], p1: [0.0, 2.9, 7.8], l0: [0.0, 1.4, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'sparkle', -13], [2.2, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[25万人]の1日分', y: 430, size: 80, border: YEL, sub: '100gに32mg×80トン÷1人100mg（試算）' }] : []; },
    note: 'ビタミンCは日本食品標準成分表の値',
    act(lt, s) { bigAt(s, 0, -3.4, 3.4, 0.3);
      const c = s.P.ppl; c.visible = true; c.userData.items.forEach((p, i) => { const t1 = 0.6 + i * 0.03; const r = Math.floor(i / 12), col = i % 12;
        p.visible = lt > t1; p.scale.setScalar(1.3); p.position.set(-3.3 + col * 0.6 + (r % 2) * 0.3, 0.15 * Math.sin(Math.PI * k(lt, t1, t1 + 0.25)) + 0.05 * Math.abs(Math.sin(lt * 4 + i)), -0.6 - r * 0.55); });
      const u = heroAt(s, -0.2, 0, 1.6, 0.1); smallIn(s, u, 'R', facePt(s, 0.3, -0.35, 0.42)); u.arm('L', 2.5, 0.6, 0.2); u.hand('L', 'pa');
      u.face({ lid: 0.3, brow: 0.6, look: [0, 0], mouth: 'o', open: 0.7 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) peel 20 cm thick, 20 t
  { sc: 'st', say: ['kawa'], pre: 0.12, pal: ['#ff9a6b', '#fff0e6', '#ff5a4f'], show: [], hud: ['皮', '20トン'], hudColor: RED,
    cam: { p0: [2.2, 2.0, 7.0], p1: [2.0, 1.95, 6.6], l0: [0.2, 1.3, -0.5] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'impact_don', -13], [2.0, 'giant_step', -14], [2.6, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '皮の厚さ [20cm]', y: 430, size: 80, border: RED, sub: '皮2mmは仮定、皮は全体の2割（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.kawa + 1.9; return lt > t0 ? [{ t: t0, text: '皮だけで10トン車2台', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const p = s.P.peel; p.visible = true; const e = k(lt, 0.6, 0.95); p.position.set(-0.6, 0, -0.6); p.rotation.set(-(1 - e) * 1.2, 0.6, 0);
      for (let n = 0; n < 2; n++) { const tr = s.P['truck' + n]; const t1 = 1.8 + n * 0.2; tr.visible = lt > t1; tr.scale.setScalar(0.14);
        tr.position.set(1.6 + n * 0.1, 0.1 * Math.sin(Math.PI * k(lt, t1, t1 + 0.25)), -1.6 + n * 1.0); tr.rotation.set(0, 0.6, 0); }
      const u = heroAt(s, 0.7, 0, 0.6, -0.2); u.reach('L', V(0.05, 1.1, 0.0)); u.hand('L', 'pa'); u.arm('R', lt > 1.6 ? 1.6 : 0.4, 0.5, lt > 1.6 ? 1.4 : 0.2); u.hand('R', 'pa');
      u.face(lt > 1.6 ? { lid: 0.6, brow: -1, browY: 1, look: [0, 0], mouth: 'flat' } : { lid: 0.1, brow: -0.6, browY: 1, look: [-0.6, 0.1], mouth: 'o', open: 0.7 }); } },
  // 9) fridge x 360
  { sc: 'st', say: ['reizo'], pre: 0.12, pal: ['#8fe3ff', '#eefaff', '#ff5a4f'], show: [], hud: ['冷蔵庫', '360台'], hudColor: RED,
    cam: { p0: [0.0, 2.6, 8.0], p1: [0.0, 2.5, 7.6], l0: [0.0, 1.2, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'comic_pico', -13], [2.0, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '冷蔵庫 [360台]', y: 430, size: 80, border: RED, sub: '体積144m³÷1台400L（試算）' }] : []; },
    act(lt, s) { bigAt(s, 2.6, -4.2, 3.6, 0.2);
      const f = s.P.fridges; f.visible = true; f.userData.items.forEach((it, i) => { const t1 = 0.5 + i * 0.022; const r = Math.floor(i / 15), c = i % 15;
        it.visible = lt > t1; it.position.set(-4.0 + c * 0.42, 0.1 * Math.sin(Math.PI * k(lt, t1, t1 + 0.2)), -1.0 - r * 0.5); });
      const u = heroAt(s, -0.6, 0, 1.4, 0.2); u.arm('R', 1.6, 0.5, 1.5); u.arm('L', 0.5, 0.4, 0.3); u.hand('R', 'pa'); u.hand('L', 'pa');
      u.face(lt > 1.6 ? { lid: 0, brow: -1, browY: 1, look: [0.3, 0.2], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.2, look: [-0.5, 0.2], mouth: 'o', open: 0.4 }); } },
  // 9b) eat it within 2 weeks -> 24,000 people every day
  { sc: 'st', say: ['rot'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff5a4f'], show: [], hud: ['2週間', '2.4万人'], hudColor: RED, hero2: true,
    cam: { p0: [0.0, 3.2, 8.6], p1: [0.0, 3.1, 8.2], l0: [0.0, 1.3, -1.2] },
    sfx: [[0.3, 'text_pa', -10], [0.7, 'comic_eat', -13], [1.4, 'comic_eat', -13], [2.2, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '毎日 [2万4千人]', y: 430, size: 80, border: RED, sub: '常温で2週間もつと仮定、1人1日3個（試算）' }] : []; },
    act(lt, s) { bigAt(s, 0, -3.6, 3.6, 0.2);
      const c = s.P.ppl; c.visible = true; c.userData.items.forEach((p, i) => { const a = -2.6 + (i / 47) * 5.2; const r = 2.6 + (i % 3) * 0.45; const t1 = 0.4 + i * 0.02;
        p.visible = lt > t1; p.scale.setScalar(1.2); p.position.set(Math.sin(a) * r, 0.06 * Math.abs(Math.sin(lt * 9 + i)), -3.6 + Math.cos(a) * r); p.rotation.set(0, a + Math.PI, 0); });
      const u = heroAt(s, -0.7, 0, 1.6, 0.25); fusaIn(s, u, 'R', facePt(s, 0.1, -0.24, 0.42)); u.arm('L', 0.6, 0.6, 0.4); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0, brow: -1, browY: 1, look: [0.4, 0.2], mouth: 'o', open: 0.8 } : { lid: 0.4, brow: 0.3, look: [0.4, -0.1], mouth: 'o', open: 0.4 });
      const w = s.hero2; w.visible = true; w.position.set(0.8, 0, 1.3); w.rotation.set(0, -0.3, 0); const v = w.userData;
      v.arm('L', 1.4, 0.5, 1.4); v.arm('R', 0.4, 0.4, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.3, brow: -0.8, browY: 1, look: [-0.4, 0], mouth: 'o', open: 0.6 }); } },
  // 10) 913 years to finish (alone)
  { sc: 'st', say: ['eat'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ff5a4f'], show: ['clock'], hud: ['完食', '913年'], hudColor: RED,
    cam: { p0: [0.3, 2.0, 6.2], p1: [0.3, 1.9, 5.8], l0: [0.3, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_eat', -12], [1.6, 'comic_eat', -12], [2.6, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '完食まで [913年]', y: 430, size: 80, border: RED, sub: 'ひとりで100万個分÷1日3個（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.eat + 2.0; return lt > t0 ? [{ t: t0, text: '食べ終わるのは 西暦2939年', x: 540, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { const c = s.P.clock; c.position.set(-1.5, 2.1, -1.0); c.scale.setScalar(1.3); if (c.userData.hh) { c.userData.hh.rotation.z = -lt * 6; c.userData.mh.rotation.z = -lt * 60; }
      bigAt(s, 1.9, -2.6, 3.4, -0.3);
      const u = heroAt(s, -0.2, 0, 0.6, 0.15); const bite = Math.abs(Math.sin(lt * 5));
      fusaIn(s, u, 'R', facePt(s, 0.1, -0.22 - bite * 0.08, 0.42)); u.arm('L', 0.6, 0.6, 0.4); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0.6, brow: -1, browY: 1, look: [0.5, 0.1], mouth: 'o', open: 0.3 + bite * 0.3 } : { lid: 0.3, brow: 0.3, look: [0, 0], mouth: 'o', open: 0.2 + bite * 0.4 }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 1.5, -2.2, 3.0, -0.3 + Math.sin(lt) * 0.1);
      const u = heroAt(s, -0.3, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); smallIn(s, u, 'R', facePt(s, 0.28, -0.4, 0.42));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['big', 'small', 'fusaB', 'fusaS', 'tsubu', 'desk2', 'basket', 'house', 'ele1', 'ele2', 'ele3', 'ele4', 'ele5', 'ppl', 'peel', 'fridges', 'puffs', 'truck0', 'truck1'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[みかん]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['みかん', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
