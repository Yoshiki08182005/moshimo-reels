// ep88_ichigo100x (pop / arm C 身近な物が一発で巨大化): もしもいちごが一発で100倍になったら？
// 型は sp_geppu2x / ep84。台本・数字・小道具は自作。
// 前提（試算）: いちご1粒 長さ3.5cm・15g（仮定。栃木県の資料の「10〜11粒で100mg」は1粒約15gに相当）
//   100倍 → 3.5m（天井2.4mを突き抜ける） / 重さ 100³＝100万倍 → 15t ＝ ゾウ3頭（1頭5t） / ショートケーキのいちご100万個分
//   ビタミンC 62mg/100g（日本食品標準成分表 七訂、栃木県資料）→ 15t で 9.3kg ＝ 1日100mg の 9万3千人分
//   表面のつぶ 約1mm → 10cm（こぶし大）
//   体積 15g÷0.95g/cm³（仮定）×100万 ＝ 15.8m³ ＝ 400L冷蔵庫 約40台
//   1日10粒（150g）食べると 15t÷150g ＝ 10万日 ＝ 約274年
//   底の圧 ρgh：0.033kPa×… 高さ3.5cm→3.5m で100倍（0.33kPa→33kPa）
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep88_ichigo100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffb3c4', '#fff0f3', '#ffd23a'];
const BR = M('#ff3b4a', 0.35), SEED = M('#ffe27a', 0.5), LEAF = M('#3fae4f', 0.6), CREAM = M('#fffaf0', 0.8);

// strawberry, origin = bottom tip, height = 1 at scale 1
function berry(seeds = true) {
  const g = G();
  cyl(0.42, 0.07, 0.62, BR, 0, 0.36, 0, g); sph(0.42, BR, 0, 0.66, 0, g, 1, 0.5, 1); sph(0.075, BR, 0, 0.06, 0, g);
  if (seeds) for (let j = 0; j < 6; j++) { const y = 0.14 + j * 0.115; const r = y <= 0.67 ? 0.07 + 0.35 * (y - 0.05) / 0.62 : 0.42 * Math.sqrt(Math.max(0, 1 - ((y - 0.66) / 0.21) ** 2));
    const n = Math.max(5, Math.round(r * 32)); for (let i = 0; i < n; i++) { const a = (i + (j % 2) * 0.5) / n * Math.PI * 2;
      sph(0.022, SEED, Math.sin(a) * (r + 0.006), y, Math.cos(a) * (r + 0.006), g, 1, 1.4, 1); } }
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const l = sph(0.16, LEAF, Math.sin(a) * 0.14, 0.86, Math.cos(a) * 0.14, g, 0.5, 0.12, 1); l.rotation.y = a; }
  cyl(0.025, 0.035, 0.14, LEAF, 0, 0.94, 0, g);
  return g;
}

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('big', berry(true)); reg('berry1', berry(false));
  // shortcake (origin = bottom)
  { const g = G(); cyl(0.3, 0.3, 0.22, CREAM, 0, 0.11, 0, g); cyl(0.303, 0.303, 0.04, '#ff9fb0', 0, 0.11, 0, g);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; sph(0.045, CREAM, Math.sin(a) * 0.24, 0.24, Math.cos(a) * 0.24, g); } reg('cake', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 14; i++) g.userData.items.push(sph(0.06, i % 4 ? CREAM : M('#ff9fb0', 0.8), 0, 0, 0, g)); reg('creams', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 4; i++) g.userData.items.push(sph(0.07, CREAM, 0, 0, 0, g, 1, 0.8, 0.5)); reg('faceCream', g); }
  reg('desk2', (() => { const d = G(); rbox(1.0, 0.06, 0.6, 0.02, '#e3b877', 0, 0.74, 0, d); for (const [x, z] of [[-0.44, -0.24], [0.44, -0.24], [-0.44, 0.24], [0.44, 0.24]]) cyl(0.025, 0.025, 0.72, '#9aa3ad', x, 0.36, z, d); return d; })());
  // ceiling slab (left part stays) + chunks
  reg('ceil', rbox(3.2, 0.14, 3.0, 0.02, '#fff3df'));
  { const g = G(); g.userData.items = []; for (let i = 0; i < 14; i++) g.userData.items.push(rbox(0.2 + (i % 3) * 0.08, 0.1, 0.2, 0.02, i % 2 ? '#fff3df' : '#e9dcc4', 0, 0, 0, g)); reg('chunks', g); }
  // elephants (simple, original)
  for (const n of ['ele1', 'ele2', 'ele3']) { const g = G(); const gray = M('#9aa3b5', 0.7); sph(0.6, gray, 0, 0.75, 0, g, 1.25, 0.85, 0.9); sph(0.36, gray, 0.75, 0.95, 0, g);
    for (const [x, z] of [[-0.4, 0.3], [-0.4, -0.3], [0.4, 0.3], [0.4, -0.3]]) cyl(0.15, 0.15, 0.5, gray, x, 0.25, z, g);
    const tr = cyl(0.07, 0.11, 0.5, gray, 1.05, 0.7, 0, g); tr.rotation.z = 0.25;
    for (const z of [0.3, -0.3]) sph(0.26, M('#b7bfce', 0.7), 0.6, 1.0, z, g, 0.3, 1, 1);
    for (const z of [0.16, -0.16]) sph(0.04, '#1b1b1f', 1.0, 1.05, z * 0.9, g); reg(n, g); }
  // juice glass
  { const g = G(); cyl(0.065, 0.055, 0.18, M('#e8f6ff', 0.1), 0, 0.09, 0, g); cyl(0.058, 0.05, 0.13, M('#ff5a6e', 0.3), 0, 0.075, 0.004, g); reg('glass', g); }
  // one seed (10 cm)
  reg('seed', sph(1, M('#ffd84a', 0.4), 0, 0, 0, null, 0.8, 1.3, 0.8));
  // fridges
  const fridge = () => { const g = G(); rbox(0.7, 1.7, 0.65, 0.06, '#eef1f5', 0, 0.85, 0, g); rbox(0.68, 0.02, 0.02, 0.005, '#b9c0ca', 0, 1.2, 0.33, g);
    rbox(0.04, 0.3, 0.04, 0.01, '#9aa3ad', 0.26, 1.45, 0.35, g); rbox(0.04, 0.4, 0.04, 0.01, '#9aa3ad', 0.26, 0.8, 0.35, g); return g; };
  reg('fridge', fridge());
  { const g = G(); for (let i = 0; i < 7; i++) { const f = fridge(); f.position.set(i * 0.8, 0, 0); g.add(f); } reg('fridges', g); }
  // bite piece + white flesh spot + juice puddle
  reg('piece', sph(0.06, BR, 0, 0, 0, null, 1, 0.9, 1));
  reg('bite', sph(0.4, M('#ffe6e6', 0.7), 0, 0, 0, null, 1, 1, 0.35));
  reg('puddle', sph(1, M('#e8283a', 0.2), 0, 0, 0, null, 1, 0.02, 1));
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
function bigAt(s, x, z, sc, ry = 0.3) { const b = s.P.big; b.visible = sc > 0.01; b.position.set(x, 0, z); b.scale.setScalar(sc); b.rotation.set(0, ry, 0); return b; }
function smallIn(s, u, side, p) { u.reach(side, p); u.hand(side, 'gu'); const b = s.P.berry1; b.visible = true; b.scale.setScalar(0.16); b.position.set(p.x, p.y - 0.02, p.z + 0.04); return b; }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0, dir = V(0, 0, 0.6)) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + (Math.cos(a) * 1.1 * sp + dir.x) * e, o.y + (1.2 * e - 1.6 * e * e) * sp + 0.1, o.z + (Math.sin(a) * 0.8 * sp + dir.z) * e);
    it.rotation.set(e * (3 + i), e * 2, e * (i % 5)); }); }
// growth with a bouncy overshoot
const pop = (lt, t0, s0, s1, d = 0.28) => { if (lt < t0) return s0; const e = k(lt, t0, t0 + d); const o = Math.sin(Math.PI * k(lt, t0 + d, t0 + d + 0.3)) * 0.08;
  return s0 + (s1 - s0) * (ease(e) + o * (e >= 1)); };

// the cold-open event (also replayed in the "cake" cut). t0 = moment it grows.
function cakeBoom(lt, s, t0, hx = -0.55) {
  const d = s.P.desk2, ck = s.P.cake; const hit = lt >= t0 + 0.08;
  d.visible = true; d.position.set(0.45, 0, 0.2); if (hit) { d.scale.set(1.15, 0.35, 1.15); }
  ck.visible = true; ck.position.set(0.45, hit ? 0.27 : 0.77, 0.2); if (hit) ck.scale.set(1.5, 0.12, 1.5);
  const u = heroAt(s, hx, 0, 0.35, 0.45);
  if (lt < t0) { smallIn(s, u, 'R', V(0.42, 1.08, 0.2)); u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
    u.face({ lid: 0.5, brow: 0.4, look: [0.6, -0.4], mouth: 'smile' }); }
  else { u.arm('R', 1.3, 0.7, 0.4); u.arm('L', 1.3, 0.7, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.x = -0.12 * (1 - k(lt, t0 + 0.6, t0 + 1.2));
    u.face({ lid: 0, brow: -1, browY: 1, look: [0.4, 0.5], mouth: 'o', open: 0.9 }); }
  bigAt(s, 0.75, -0.15, pop(lt, t0, 0.16, 3.5), 0.3);
  if (lt >= t0) burstItems(s.P.creams, lt, t0 + 0.06, V(0.45, 0.4, 0.2), 0.9, 0.9, V(-1.2, 0, 0.6));
  const fc = s.P.faceCream; if (lt > t0 + 0.3) { fc.visible = true; fc.userData.items.forEach((c, i) => { c.position.copy(facePt(s, [-0.18, 0.15, 0.02, 0.24][i], [0.08, -0.1, 0.22, 0.25][i], 0.38)); }); }
  return u;
}

const plan = [
  // 0) cold open: put a strawberry on a cake -> it pops 100x, cake squashed, cream all over him -> push in "…あまっ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [0.3, 2.3, 8.6], p1: [-0.25, 1.5, 2.5], l0: [0.3, 1.8, 0], l1: [-0.45, 1.44, 0.3], hold: 1.2, dur: 1.4 },
    shake: [[0.12, 0.07, 0.5]], lines: [[0.12, 0.7]],
    sfx: [[0.1, 'impact_doon', -9], [0.12, 'comic_boyon', -10], [0.3, 'collapse', -14], [1.7, 'comic_pico', -12], [2.3, 'text_tin', -11]],
    stamps: [{ t: 0.1, text: 'ドーーン!!', x: 560, y: 1420, rot: -6, color: YEL, size: 92, dur: 1.0 },
      { t: 2.1, text: '…あまっ♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 64, dur: 0.9 }],
    act(lt, s) { const u = cakeBoom(lt, s, 0.12);
      if (lt > 1.6) { u.arm('L', 0.3, 0.5, 0.2); u.arm('R', 1.6, 0.3, 1.7); u.hand('R', 'choki'); u.face({ lid: 0.55, brow: 0.4, look: [0, 0], mouth: 'smile' }); u.head.rotation.z = 0.12 * ease(k(lt, 1.9, 2.3)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ff8a5a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.15); smallIn(s, u, 'R', facePt(s, 0.25, -0.35, 0.42));
      u.arm('L', lt > 2.2 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.6, look: [0.5, -0.2], mouth: 'smile' }); } },
  // 2) size: 3.5 cm -> 3.5 m, through the ceiling
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['いちご', '3.5m'],
    cam: { p0: [0.1, 2.0, 8.4], p1: [0.1, 2.0, 8.0], l0: [0.1, 1.9, 0] },
    shake: [[1.2, 0.05, 0.4]], lines: [[1.2, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.1, 'comic_boyon', -11], [1.25, 'crack_rock', -11], [2.6, 'comic_fall', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '3.5cm → [3.5m]', y: 450, size: 78, border: CY, sub: '長さ3.5cmは仮定（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: '天井2.4mを突き抜ける', x: 540, y: 1600, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.2, text: 'バコッ!', x: 800, y: 900, rot: 8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { const c = s.P.ceil; c.visible = true; c.position.set(-1.0, 2.45, 0);
      burstItems(s.P.chunks, lt, 1.2, V(0.9, 2.6, -0.1), 0.8, 1.2, V(0, 0, 0.3));
      if (lt < 1.2) { s.P.chunks.visible = true; s.P.chunks.userData.items.forEach((it, i) => { it.visible = true; it.position.set(0.0 + (i % 5) * 0.4, 2.45, -1.2 + Math.floor(i / 5) * 0.9); it.rotation.set(0, 0, 0); it.scale.set(2, 1.2, 4); }); }
      else s.P.chunks.userData.items.forEach(it => it.scale.set(1, 1, 1));
      const d = s.P.desk2; d.visible = lt < 1.15; d.position.set(0.9, 0, -0.1);
      bigAt(s, 0.9, -0.1, lt < 1.1 ? 0.16 : pop(lt, 1.1, 0.16, 3.5, 0.3), 0.3); if (lt < 1.1) s.P.big.position.y = 0.77;
      const u = heroAt(s, -0.75, 0, 0.5, 0.35); u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
      if (lt > 1.2) { u.arm('R', 2.4, 0.6, 0.2); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.8], mouth: 'o', open: 0.9 }); }
      else { u.reach('R', V(0.55, 0.85, -0.05)); u.hand('R', 'pa'); u.face({ lid: 0.4, brow: 0.3, look: [0.6, -0.3], mouth: 'smile' }); } } },
  // 3) weight 15 t = 3 elephants
  { sc: 'st', say: ['weight'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff8a5a'], show: [], hud: ['重さ', '15トン'], hudColor: YEL,
    cam: { p0: [-0.3, 2.0, 8.6], p1: [-0.3, 1.95, 8.2], l0: [-0.3, 1.7, 0] },
    lines: [[1.3, 0.5]], shake: [[1.3, 0.06, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.2, 'giant_fall', -11], [1.3, 'impact_doon', -11], [3.0, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '重さ [100万倍]', y: 430, size: 80, border: YEL, sub: '100×100×100、15g→15トン（試算）' }] : []; },
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: 'ゾウ3頭分（1頭5t）', x: 540, y: 1600, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.3, text: 'ズシーン', x: 800, y: 1250, rot: 8, color: RED, size: 66, dur: 0.9 }],
    act(lt, s) { bigAt(s, 1.2, -0.4, 3.5, 0.4); s.P.big.position.y = 5 * (1 - ease(k(lt, 0.9, 1.3)));
      ['ele1', 'ele2', 'ele3'].forEach((n, i) => { const e = s.P[n]; e.visible = lt > 2.4 + i * 0.15; e.scale.setScalar(0.55); e.position.set(-2.6 + i * 0.95, 0.15 * Math.sin(Math.PI * k(lt, 2.4 + i * 0.15, 2.7 + i * 0.15)), -0.8); e.rotation.set(0, 0.3, 0); });
      const u = heroAt(s, -0.55, 0, 0.9, 0.3); u.arm('R', 1.4, 0.5, 0.3); u.hand('R', 'pa'); u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
      u.face(lt > 1.3 ? { lid: 0, brow: -0.9, browY: 1, look: [0.6, 0.5], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.2, look: [0.6, 0.6], mouth: 'flat' }); } },
  // 4) cake payoff (replay of the cold open)
  { sc: 'st', say: ['cake'], pre: 0.12, pal: HOOK, show: [], hud: ['ケーキ', 'ペシャンコ'], hudColor: YEL, hero2: true,
    cam: { p0: [0.6, 2.1, 7.8], p1: [0.5, 2.0, 7.3], l0: [0.3, 1.6, 0] },
    lines: [[0.9, 0.5]], shake: [[0.9, 0.06, 0.4]],
    sfx: [[0.9, 'impact_doon', -10], [0.95, 'comic_boyon', -12], [2.2, 'text_pa', -11]],
    stamps: [{ t: 0.9, text: 'ペシャッ!', x: 820, y: 1200, rot: 8, color: YEL, size: 68, dur: 0.8 }],
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'いちご100万個分', x: 540, y: 1600, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { cakeBoom(lt, s, 0.85, -0.7);
      const w = s.hero2; w.visible = true; w.position.set(-1.6, 0, -0.3); w.rotation.set(0, 0.5, 0); const v = w.userData; v.arm('L', 0.3, 0.3, 0.3); v.arm('R', lt > 1 ? 2.2 : 0.3, 0.5, 0.2); v.hand('R', 'pa');
      v.face(lt > 0.95 ? { lid: 0, brow: -0.8, browY: 1, look: [0.6, 0.4], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.2, look: [0.6, 0], mouth: 'smile' }); } },
  // 5) vitamin C: 9.3 kg = 93,000 people's daily need
  { sc: 'st', say: ['vitc'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: [], hud: ['ビタミンC', '9.3kg'], hudColor: YEL,
    cam: { p0: [0.2, 1.8, 6.6], p1: [0.2, 1.75, 6.2], l0: [0.3, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'sparkle', -13], [2.2, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[9万3千人]の1日分', y: 430, size: 76, border: YEL, sub: '62mg/100g×15トン÷100mg（試算）' }] : []; },
    note: 'ビタミンC 62mg/100g（食品成分表 七訂）',
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: 'ジュースで町じゅう健康', x: 540, y: 1600, h: 96, bg: CY }] : []; },
    act(lt, s) { bigAt(s, 1.1, -0.5, 3.5, -0.2);
      const u = heroAt(s, -0.35, 0, 0.5, 0.15); const p = facePt(s, 0.28, -0.42, 0.4); u.reach('R', p); u.hand('R', 'gu');
      const g = s.P.glass; g.visible = true; g.position.set(p.x, p.y - 0.1, p.z + 0.04); if (lt > 1.4) { u.reach('R', facePt(s, 0.12, -0.2, 0.42)); const q = facePt(s, 0.12, -0.3, 0.46); g.position.copy(q); g.rotation.z = 0.5; }
      u.arm('L', lt > 1.4 ? 1.8 : 0.4, 0.6, 0.3); u.hand('L', lt > 1.4 ? 'choki' : 'pa');
      u.face(lt > 1.4 ? { lid: 0.6, brow: 0.5, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.3, look: [0.5, 0.2], mouth: 'o', open: 0.4 }); } },
  // 6) seed: 1 mm -> 10 cm (fist size)
  { sc: 'st', say: ['seed'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hud: ['つぶつぶ', '10cm'], hudColor: YEL,
    cam: { p0: [0.1, 1.5, 4.4], p1: [0.1, 1.45, 4.1], l0: [0.2, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_pico', -12], [2.6, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'つぶ1個 [10cm]', y: 430, size: 80, border: YEL, sub: '約1mm×100（試算）' }] : []; },
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: 'こぶしと同じ', x: 540, y: 1600, h: 100, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 1.0, -1.1, 3.5, 0.2);
      const u = heroAt(s, -0.15, 0, 0.3, 0.1); const p = facePt(s, 0.3, -0.42, 0.42); u.reach('R', p); u.hand('R', 'pa');
      const sd = s.P.seed; sd.visible = true; sd.position.set(p.x, p.y + 0.1, p.z + 0.1); sd.scale.set(0.05, 0.065, 0.05);
      const q = facePt(s, -0.3, -0.42, 0.42); u.reach('L', q); u.hand('L', 'gu');
      u.face(lt > 1.6 ? { lid: 0.1, brow: -0.6, browY: 1, look: [0.2, -0.2], mouth: 'o', open: 0.5 } : { lid: 0.5, brow: 0.4, look: [0.5, -0.3], mouth: 'smile' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) fridge x40
  { sc: 'st', say: ['fridge'], pre: 0.12, pal: ['#7fc8ff', '#e6f4ff', '#ff5a4f'], show: [], hud: ['冷蔵庫', '40台'], hudColor: RED,
    cam: { p0: [-0.2, 2.0, 8.4], p1: [-0.2, 1.95, 8.0], l0: [-0.2, 1.7, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.3, 'impact_don', -12], [2.3, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '冷蔵庫 [40台]', y: 430, size: 80, border: RED, sub: '体積15.8m³÷400L（試算）' }] : []; },
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: '入りきらない', x: 540, y: 1600, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.3, text: 'ムリッ', x: 300, y: 1150, rot: -8, color: RED, size: 64, dur: 0.8 }],
    act(lt, s) { bigAt(s, 1.3, -0.3, 3.5, 0.1);
      const fs = s.P.fridges; fs.visible = true; fs.position.set(-3.6, 0, -1.6); fs.scale.setScalar(0.8);
      const f = s.P.fridge; f.visible = true; f.position.set(-0.2, 0, 0);
      const u = heroAt(s, 0.35, 0, 0.6, -0.5); const push = ease(k(lt, 0.5, 1.2)) * (1 - 0.3 * k(lt, 1.3, 1.6));
      u.reach('L', V(0.0, 1.0 + 0.1 * push, 0.35)); u.reach('R', V(0.55 + 0.1 * push, 1.1, 0.2)); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.3 ? { lid: 0.2, brow: -1, browY: 1, look: [-0.5, 0], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.8, look: [-0.5, 0], mouth: 'flat' }); } },
  // 9) eat 10 a day -> 270 years
  { sc: 'st', say: ['eat'], pre: 0.12, pal: ['#ffcf6b', '#fff6e0', '#ff5a4f'], show: ['clock'], hud: ['完食まで', '270年'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 5.4], p1: [0.0, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_eat', -12], [1.8, 'comic_eat', -13], [2.4, 'comic_fall', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[10万日]＝約270年', y: 430, size: 74, border: RED, sub: '1日10粒150g、15トン÷150g（試算）' }] : []; },
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: '孫のひ孫まで いちご', x: 540, y: 1600, h: 96, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 1.0, -0.9, 3.5, -0.4); const bt = s.P.bite; bt.visible = true; bt.position.set(0.72, 1.15, -0.2); bt.rotation.set(0, -0.35, 0); bt.scale.set(0.32, 0.36, 0.1);
      const c = s.P.clock; c.position.set(-1.25, 1.9, -0.8); c.scale.setScalar(1.5); if (c.userData.hh) { c.userData.hh.rotation.z = -lt * 3; c.userData.mh.rotation.z = -lt * 36; }
      const u = heroAt(s, -0.25, 0, 0.4, 0.15); const chew = Math.sin(lt * 14) > 0; const p = facePt(s, 0.05, -0.18, 0.45);
      u.reach('R', lt < 0.7 ? facePt(s, 0.3, -0.45, 0.42) : p); u.hand('R', 'gu'); const pc = s.P.piece; pc.visible = lt < 0.85; pc.position.set(p.x, p.y + 0.02, p.z + 0.05);
      if (lt < 0.7) pc.position.copy(facePt(s, 0.3, -0.4, 0.48));
      u.arm('L', 0.4, 0.5, 0.3); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0.7, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: chew ? 0.5 : 0.1 } : { lid: 0.4, brow: 0.3, look: [0, 0], mouth: lt > 0.8 ? 'o' : 'smile', open: chew ? 0.5 : 0.15 }); } },
  // 10) squashed by its own weight (bottom pressure x100)
  { sc: 'st', say: ['squash'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ff5a4f'], show: [], hud: ['底の重み', '×100'], hudColor: RED,
    cam: { p0: [0.0, 1.9, 7.8], p1: [0.0, 1.85, 7.4], l0: [0.3, 1.5, 0] },
    shake: [[1.6, 0.04, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [1.5, 'collapse', -12], [1.7, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '底の圧 [100倍]', y: 430, size: 80, border: RED, sub: '圧は高さに比例：0.3→33kPa（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: '下からジャムに', x: 540, y: 1600, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.6, text: 'ぐしゃっ', x: 820, y: 1250, rot: 8, color: RED, size: 68, dur: 1.0 }],
    act(lt, s) { const e = ease(k(lt, 1.4, 2.4)); const b = bigAt(s, 1.0, -0.5, 3.5, 0.3); b.scale.set(3.5 * (1 + 0.35 * e), 3.5 * (1 - 0.42 * e), 3.5 * (1 + 0.35 * e));
      const pd = s.P.puddle; pd.visible = e > 0; pd.position.set(1.0, 0.01, -0.3); pd.scale.set(0.3 + 2.0 * e, 0.02, 0.3 + 1.5 * e);
      const u = heroAt(s, -0.75, 0, 0.6, 0.35); u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa'); u.arm('R', lt > 1.6 ? 2.4 : 0.3, 0.5, 0.2); u.hand('R', 'pa');
      u.face(lt > 1.6 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.3], mouth: 'o', open: 0.9 } : { lid: 0.4, brow: 0.3, look: [0.6, 0.6], mouth: 'flat' }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '食べたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'ふつうでいい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 1.3, -1.0, 3.5, 0.3 + lt * 0.2);
      const u = heroAt(s, -0.3, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); smallIn(s, u, 'R', facePt(s, 0.28, -0.38, 0.42));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
// reset per frame
const PROPS = ['big', 'berry1', 'cake', 'creams', 'faceCream', 'desk2', 'ceil', 'chunks', 'ele1', 'ele2', 'ele3', 'glass', 'seed', 'fridge', 'fridges', 'piece', 'bite', 'puddle'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.P.chunks.userData.items.forEach(it => { it.visible = true; it.scale.set(1, 1, 1); });
  s.hero.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしもいちごが', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['いちご', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
