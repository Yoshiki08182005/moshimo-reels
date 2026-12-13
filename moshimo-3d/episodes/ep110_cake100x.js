// ep110_cake100x (pop / arm C 身近な物が一発で巨大化): もしもクリスマスケーキが一発で100倍になったら？
// 型は sp_geppu2x / ep108。台本・数字・小道具は自作。
// 前提（試算）: 5号ケーキ 直径15cm・高さ8cm・重さ500g（仮定）、100gあたり約300kcal（カロリーSlism）
//   100倍 → 直径15m（5階建て、1階3m）/ 重さ 100³＝100万倍 → 500t ＝ ゾウ100頭（1頭5t）
//   いちご 直径3cm・15g（仮定）→ 3m・15t
//   1切れ80g（仮定）→ 500t÷80g＝625万切れ ≈ 千葉県の人口 約630万（国勢調査2020）
//   1,500kcal×100万＝15億kcal ÷ 1日2,000kcal ＝ 75万日 ≈ 2,050年
//   冷える時間は大きさの2乗に比例（熱の伝わり）：ふつう2時間（仮定）×1万＝2万時間 ≈ 2.3年
//   密度 500g÷(π×7.5²×8cm³) ≈ 0.35g/cm³ → 高さ8mの底で 354×9.8×8 ≈ 27,700N/m² ≈ 1m²に2.8トン（ふつうの100倍）
//   いちごが高さ8mから落ちると √(2×9.8×8) ≈ 12.5m/s ≈ 時速45km
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep110_cake100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#7fd6a8', '#effaf3', '#ff5a4f'];
const CRM = M('#fffaf2', 0.55), SPG = M('#f7d58c', 0.8), STR = M('#e8283a', 0.35), LEAF = M('#3fae4a', 0.6), PLT = M('#f2c14e', 0.3), CND = M('#ff9ad0', 0.5), FLM = M('#ffcf3a', 0.2);

function berry(par, x, y, z, r = 0.06) { const g = G(); g.position.set(x, y, z); par.add(g);
  sph(r, STR, 0, r * 0.9, 0, g, 1, 1.25, 1); for (let i = 0; i < 5; i++) { const a = i * 1.257; const l = sph(r * 0.45, LEAF, Math.cos(a) * r * 0.45, r * 2.05, Math.sin(a) * r * 0.45, g, 1, 0.3, 1); }
  return g; }
// cake: origin bottom center, diameter 1.0 & height 0.53 at scale 1; userData.f = flame, userData.top = berries
function cake() { const g = G();
  cyl(0.6, 0.6, 0.03, PLT, 0, 0.015, 0, g);
  cyl(0.5, 0.5, 0.2, CRM, 0, 0.13, 0, g); cyl(0.505, 0.505, 0.05, SPG, 0, 0.255, 0, g); cyl(0.5, 0.5, 0.2, CRM, 0, 0.38, 0, g);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; sph(0.06, CRM, Math.cos(a) * 0.44, 0.5, Math.sin(a) * 0.44, g, 1, 0.8, 1); }
  const top = []; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.26; top.push(berry(g, Math.cos(a) * 0.3, 0.48, Math.sin(a) * 0.3, 0.06)); }
  cyl(0.025, 0.025, 0.16, CND, 0, 0.56, 0, g); const f = sph(0.03, FLM, 0, 0.67, 0, g, 1, 1.7, 1);
  g.userData.f = f; g.userData.top = top; return g; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('big', cake()); reg('small', cake());
  reg('sb', (() => { const g = G(); berry(g, 0, 0, 0, 0.5); return g; })());
  reg('desk2', (() => { const d = G(); rbox(1.0, 0.06, 0.6, 0.02, '#e3b877', 0, 0.74, 0, d); for (const [x, z] of [[-0.44, -0.24], [0.44, -0.24], [-0.44, 0.24], [0.44, 0.24]]) cyl(0.025, 0.025, 0.72, '#9aa3ad', x, 0.36, z, d); return d; })());
  // 5-storey building, height 1.0 at scale 1
  reg('bldg', (() => { const g = G(); rbox(0.42, 1.0, 0.4, 0.02, '#cfd8e6', 0, 0.5, 0, g);
    for (let f = 0; f < 5; f++) for (const x of [-0.12, 0, 0.12]) rbox(0.08, 0.1, 0.01, 0.005, '#7fc4ff', x, 0.1 + f * 0.19, 0.2, g); return g; })());
  for (const n of ['ele1', 'ele2', 'ele3', 'ele4', 'ele5']) { const g = G(); const gray = M('#9aa3b5', 0.7); sph(0.6, gray, 0, 0.75, 0, g, 1.25, 0.85, 0.9); sph(0.36, gray, 0.75, 0.95, 0, g);
    for (const [x, z] of [[-0.4, 0.3], [-0.4, -0.3], [0.4, 0.3], [0.4, -0.3]]) cyl(0.15, 0.15, 0.5, gray, x, 0.25, z, g);
    const tr = cyl(0.07, 0.11, 0.5, gray, 1.05, 0.7, 0, g); tr.rotation.z = 0.25;
    for (const z of [0.3, -0.3]) sph(0.26, M('#b7bfce', 0.7), 0.6, 1.0, z, g, 0.3, 1, 1);
    for (const z of [0.16, -0.16]) sph(0.04, '#1b1b1f', 1.0, 1.05, z * 0.9, g); reg(n, g); }
  // crowd of tiny people, each holding a slice
  { const g = G(); g.userData.items = []; const cols = ['#ff7a5a', '#35b0a0', '#3f6fbf', '#ffd23a', '#c79bff', '#ff9ad0'];
    for (let i = 0; i < 48; i++) { const p = G(); caps(0.09, 0.14, cols[i % 6], 0, 0.16, 0, p); sph(0.085, '#ffd3ad', 0, 0.38, 0, p);
      const sl = rbox(0.1, 0.07, 0.07, 0.01, CRM, 0, 0.26, 0.12, p); sph(0.025, STR, 0, 0.31, 0.12, p); g.add(p); g.userData.items.push(p); } reg('ppl', g); }
  // fridge
  reg('fridge', (() => { const g = G(); rbox(0.7, 1.8, 0.65, 0.05, '#f4f6fa', 0, 0.9, 0, g); rbox(0.68, 0.02, 0.02, 0.01, '#b9c2cf', 0, 1.2, 0.33, g);
    rbox(0.04, 0.3, 0.04, 0.02, '#9aa3ad', 0.26, 1.45, 0.34, g); rbox(0.04, 0.3, 0.04, 0.02, '#9aa3ad', 0.26, 0.9, 0.34, g); return g; })());
  // fork
  reg('fork', (() => { const g = G(); rbox(0.025, 0.22, 0.012, 0.006, '#c9d1dc', 0, 0.11, 0, g); for (const x of [-0.02, 0, 0.02]) rbox(0.008, 0.06, 0.01, 0.004, '#c9d1dc', x, 0.25, 0, g); return g; })());
  // dust / cream puffs
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) g.userData.items.push(sph(0.16, M('#ffffff', 0.9), 0, 0, 0, g)); reg('puffs', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
function bigAt(s, x, z, sc, ry = 0, sy = 1, flame = false) { const b = s.P.big; b.visible = sc > 0.01; b.position.set(x, 0, z); b.scale.set(sc, sc * sy, sc); b.rotation.set(0, ry, 0); b.userData.f.visible = flame; return b; }
function smallIn(s, u, side, p, flame = true) { u.reach(side, p); u.hand(side, 'pa'); const b = s.P.small; b.visible = true; b.scale.setScalar(0.3); b.rotation.set(0, s.hero.rotation.y, 0);
  b.position.set(p.x, p.y - 0.05, p.z + 0.08); b.userData.f.visible = flame; return b; }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0, dir = V(0, 0, 0.6)) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + (Math.cos(a) * 1.1 * sp + dir.x) * e, o.y + (1.2 * e - 0.6 * e * e) * sp + 0.1, o.z + (Math.sin(a) * 0.8 * sp + dir.z) * e);
    it.scale.setScalar(0.16 * (0.6 + e * 1.4)); }); }
const pop = (lt, t0, s0, s1, d = 0.28) => { if (lt < t0) return s0; const e = k(lt, t0, t0 + d); const o = Math.sin(Math.PI * k(lt, t0 + d, t0 + d + 0.3)) * 0.08;
  return s0 + (s1 - s0) * (ease(e) + o * (e >= 1)); };

// cold-open event (replayed in "size"): blow the candle -> cake pops 100x, desk crushed, friend flies to the sky
function cakeBoom(lt, s, t0) {
  const d = s.P.desk2; const hit = lt >= t0 + 0.08;
  d.visible = true; d.position.set(0.5, 0, 0.3); if (hit) d.scale.set(1.15, 0.3, 1.15);
  const u = heroAt(s, -0.75, 0, 0.5, 0.45);
  if (lt < t0) { const sm = s.P.small; sm.visible = true; sm.scale.setScalar(0.32); sm.position.set(0.5, 0.77, 0.3); sm.rotation.set(0, 0, 0); sm.userData.f.visible = true;
    u.body.rotation.x = 0.25; u.arm('L', 0.6, 0.3, 0.4); u.arm('R', 0.6, 0.3, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa');
    u.face({ lid: 0.5, brow: 0.3, look: [0.5, -0.4], mouth: 'o', open: 0.3 }); }
  else { u.arm('R', 1.3, 0.7, 0.4); u.arm('L', 1.3, 0.7, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.x = -0.12 * (1 - k(lt, t0 + 0.6, t0 + 1.2));
    u.face({ lid: 0, brow: -1, browY: 1, look: [0.4, 0.5], mouth: 'o', open: 0.9 }); }
  const sc = pop(lt, t0, 0.32, 6.0); if (lt >= t0) bigAt(s, 0.4, -4.2, sc, 0.2, 1, false);
  if (lt >= t0) burstItems(s.P.puffs, lt, t0 + 0.02, V(0.5, 0.4, -0.6), 1.3, 1.1, V(0, 0, 0.6));
  const w = s.hero2; w.visible = true; const tf = t0 + 0.25; const fe2 = k(lt, tf, tf + 1.4); const v = w.userData;
  w.position.set(1.7 + 1.0 * fe2, 6 * fe2 * fe2 + 2.5 * fe2, 0.4); w.rotation.set(0, -0.6, -fe2 * 6);
  const sb = s.P.sb; if (lt >= t0) { sb.visible = true; sb.scale.setScalar(0.35); sb.position.set(1.2 + 1.4 * fe2, 1.0 + 7 * fe2 * fe2 + 2 * fe2, -0.2); sb.rotation.set(fe2 * 5, 0, fe2 * 3); }
  const scared = lt > t0;
  v.arm('L', scared ? 2.6 : 0.3, 0.5, 0.3); v.arm('R', scared ? 2.6 : 0.3, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
  v.face(scared ? { lid: 0, brow: -1, browY: 1, look: [-0.3, 0.5], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.3, look: [-0.6, -0.2], mouth: 'smile' });
  return u;
}

const plan = [
  // 0) cold open: "fuu" on the candle -> 100x cake bursts up -> friend + strawberry to the sky -> push in, smug hero "…メリクリ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.5, 3.0, 11.5], p1: [-0.45, 1.5, 2.8], l0: [0.6, 2.4, -1.0], l1: [-0.7, 1.42, 0.45], hold: 1.5, dur: 2.2 },
    shake: [[0.15, 0.07, 0.5], [0.6, 0.05, 0.4]], lines: [[0.15, 0.8]],
    sfx: [[0.0, 'whoosh_gust', -13], [0.13, 'impact_doon', -9], [0.15, 'comic_boyon', -10], [0.3, 'collapse', -14], [0.55, 'whoosh_gust', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.12, text: 'ドドーン!!', x: 330, y: 1300, rot: -6, color: YEL, size: 92, dur: 0.8 },
      { t: 0.65, text: 'ヒューン!', x: 780, y: 700, rot: 8, color: '#ffffff', size: 72, dur: 0.8 },
      { t: 2.2, text: '…メリクリ♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const u = cakeBoom(lt, s, 0.15);
      if (lt > 1.6) { u.body.rotation.x = 0; s.P.desk2.visible = false; smallIn(s, u, 'R', facePt(s, 0.26, -0.45, 0.42), false);
        u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki');
        u.face({ lid: 0.45, brow: 0.7, look: [0, 0], mouth: 'smile' }); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#7fd6a8', '#effaf3', '#ff8a3a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.6, 'comic_boyon', -12]],
    stamps: [{ t: 2.6, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.15); smallIn(s, u, 'R', facePt(s, 0.27, -0.45, 0.42), true);
      u.arm('L', lt > 2.6 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.6 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.6, look: [0.5, -0.2], mouth: 'smile' }); } },
  // 2) size: 15 cm -> 15 m = 5-storey building (replay of the cold open)
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#ffcf6b', '#fff6e0', '#ff5a4f'], show: [], hud: ['ケーキ', '15m'], hero2: true,
    cam: { p0: [1.4, 4.0, 17.5], p1: [1.4, 3.9, 16.8], l0: [1.4, 2.8, -3.0] },
    shake: [[0.95, 0.06, 0.5]], lines: [[0.9, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.88, 'impact_doon', -11], [0.9, 'comic_boyon', -12], [2.8, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '15cm → [15m]', y: 450, size: 80, border: CY, sub: '5号＝直径15cmの100倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.size + 2.2; return lt > t0 ? [{ t: t0, text: '5階建てのビルと同じ', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 0.95, text: 'ドーン!', x: 300, y: 1000, rot: -8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { cakeBoom(lt, s, 0.85);
      const bd = s.P.bldg; bd.visible = true; bd.position.set(3.1, 0, -5.2); bd.scale.set(6, 6, 6); bd.rotation.set(0, -0.3, 0); } },
  // 3) weight 500 t = 100 elephants
  { sc: 'st', say: ['weight'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff8a3a'], show: [], hud: ['重さ', '500トン'], hudColor: YEL,
    cam: { p0: [0.0, 3.4, 14.5], p1: [0.0, 3.3, 13.8], l0: [0.0, 2.3, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'giant_step', -12], [1.4, 'giant_step', -12], [2.6, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '500g → [500トン]', y: 450, size: 80, border: YEL, sub: '重さ500gは仮定、100×100×100倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.weight + 2.4; return lt > t0 ? [{ t: t0, text: 'ゾウ100頭分', x: 540, y: 1450, h: 104, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 0.0, -4.6, 6.0, 0.1);
      ['ele1', 'ele2', 'ele3', 'ele4', 'ele5'].forEach((n, i) => { const e = s.P[n]; const t1 = 0.8 + i * 0.25; e.visible = lt > t1;
        e.position.set(-2.4 + i * 1.1, 0.15 * Math.sin(Math.PI * k(lt, t1, t1 + 0.25)), -0.4); e.rotation.set(0, Math.PI * 0.5, 0); e.scale.setScalar(0.75); });
      const u = heroAt(s, 1.5, 0, 1.9, -0.3); u.arm('L', 1.6, 0.6, 1.2); u.hand('L', 'pa'); u.arm('R', lt > 1.5 ? 2.4 : 0.4, 0.5, 0.2); u.hand('R', 'pa');
      u.face(lt > 1.5 ? { lid: 0, brow: -1, browY: 1, look: [-0.5, 0.3], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.2, look: [-0.5, 0.1], mouth: 'o', open: 0.4 }); } },
  // 4) one strawberry = 3 m, 15 t
  { sc: 'st', say: ['ichigo'], pre: 0.12, pal: ['#ffd0d6', '#fff2f4', '#3fae4a'], show: [], hud: ['いちご', '3m'],
    cam: { p0: [0.2, 2.0, 8.2], p1: [0.2, 2.0, 7.7], l0: [0.2, 1.6, -0.5] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'giant_step', -11], [2.4, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'いちご 直径[3m]', y: 450, size: 80, border: RED, sub: '1粒3cm・15gは仮定（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.ichigo + 2.0; return lt > t0 ? [{ t: t0, text: '1粒 15トン', x: 540, y: 1450, h: 104, bg: YEL }] : []; },
    act(lt, s) { const sb = s.P.sb; sb.visible = true; const dy = Math.max(0, 6 * (1 - ease(k(lt, 0.5, 0.9))));
      sb.position.set(-0.9, dy, -0.6); sb.scale.setScalar(3.0); sb.rotation.set(0, 0.4, 0);
      const u = heroAt(s, 1.0, 0, 0.9, -0.5); const hug = lt > 1.4;
      u.arm('L', hug ? 1.5 : 0.4, 0.6, 0.6); u.arm('R', hug ? 1.2 : 2.4, 0.5, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(hug ? { lid: 0.6, brow: 0.5, look: [-0.6, 0.2], mouth: 'smile' } : { lid: 0, brow: -1, browY: 1, look: [-0.5, 0.6], mouth: 'o', open: 0.9 }); } },
  // 5) slices: 6.25 million = almost everyone in Chiba
  { sc: 'st', say: ['kiru'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hud: ['ひと切れ', '625万人分'],
    cam: { p0: [0.0, 3.6, 11.4], p1: [0.0, 3.4, 10.8], l0: [0.0, 1.8, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_pico', -13], [1.8, 'comic_pico', -13], [3.2, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[625万人]分', y: 450, size: 80, border: YEL, sub: '1切れ80g（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.kiru + 2.6; return lt > t0 ? [{ t: t0, text: '千葉県民 ほぼ全員', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 1.8, -3.4, 5.2, -0.2);
      const c = s.P.ppl; c.visible = true; c.userData.items.forEach((p, i) => { const r = Math.floor(i / 12), col = i % 12; const t1 = 0.4 + i * 0.02;
        p.visible = lt > t1; p.scale.setScalar(1.3); p.position.set(-2.6 + r * 0.42 + (col % 2) * 0.2, 0.06 * Math.abs(Math.sin(lt * 6 + i)), -1.6 + col * 0.3); p.rotation.set(0, Math.PI / 2 - 0.4, 0); });
      const u = heroAt(s, 0.9, 0, 2.6, -0.3); u.arm('R', 1.2, 0.5, 0.6); u.hand('R', 'pa'); const f = s.P.fork; f.visible = true;
      const hp = facePt(s, -0.3, -0.35, 0.35); u.reach('L', hp); u.hand('L', 'gu'); f.position.set(hp.x, hp.y - 0.05, hp.z + 0.04); f.rotation.set(0, 0, 0.3);
      u.face({ lid: 0.4, brow: 0.6, look: [0.6, 0], mouth: 'smile' }); } },
  // 6) eating it alone: 2000 years
  { sc: 'st', say: ['hitori'], pre: 0.12, pal: ['#8fe3ff', '#eefaff', '#ff8a3a'], show: ['clock'], hud: ['ひとりで', '2000年'],
    cam: { p0: [0.0, 1.8, 6.4], p1: [0.0, 1.75, 6.0], l0: [0.0, 1.5, -0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_pico', -13], [1.6, 'comic_pico', -13], [2.2, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '食べきるまで [2000年]', y: 450, size: 76, border: CY, sub: '15億kcal÷1日2,000kcal＝75万日（試算）' }] : []; },
    act(lt, s) { bigAt(s, 0.9, -3.4, 5.0, 0.1);
      const c = s.P.clock; c.position.set(-2.0, 2.6, -1.2); c.scale.setScalar(1.1); if (c.userData.hh) { c.userData.hh.rotation.z = -lt * 6; c.userData.mh.rotation.z = -lt * 40; }
      const u = heroAt(s, -0.5, 0, 0.6, 0.35); const f = s.P.fork; f.visible = true; const ch = Math.abs(Math.sin(lt * 7));
      const hp = facePt(s, 0.18, -0.3 + 0.1 * ch, 0.4); u.reach('R', hp); u.hand('R', 'gu'); f.position.set(hp.x, hp.y - 0.02, hp.z + 0.05); f.rotation.set(0, 0, -0.5);
      u.arm('L', 0.4, 0.4, 0.3); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0.7, brow: -1, browY: 1, look: [0.5, 0.3], mouth: 'flat' } : { lid: 0.3, brow: 0.5, look: [0.4, 0], mouth: 'o', open: 0.3 + 0.4 * ch }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) {
      const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) cooling takes 2+ years -> cream spoils first
  { sc: 'st', say: ['hiyasu'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#ff5a4f'], show: [], hud: ['冷えるまで', '2年以上'], hudColor: RED,
    cam: { p0: [0.0, 2.6, 9.6], p1: [0.0, 2.5, 9.1], l0: [0.0, 1.9, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_pico', -12], [2.3, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '冷えるまで [2年以上]', y: 450, size: 76, border: RED, sub: '冷える時間は大きさの2乗：2時間×1万（試算）' }] : []; },
    stamps: [{ t: 1.0, text: '入らない…', x: 330, y: 1020, rot: -6, color: '#ffffff', size: 62, dur: 1.2 }],
    act(lt, s) { bigAt(s, -1.6, -3.8, 5.6, 0.1);
      const fr = s.P.fridge; fr.visible = true; fr.position.set(0.3, 0, 0.4); fr.rotation.set(0, -0.3, 0); fr.scale.setScalar(1.1);
      const u = heroAt(s, 1.25, 0, 1.9, -0.6); u.arm('L', 1.3, 0.3, 0.3); u.arm('R', 1.3, 0.3, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.z = 0.1;
      u.face(lt > 2.0 ? { lid: 0.5, brow: -1, browY: 1, look: [-0.6, 0.3], mouth: 'flat' } : { lid: 0.1, brow: -0.6, browY: 1, look: [-0.6, 0.4], mouth: 'o', open: 0.6 }); } },
  // 9) bottom sponge: 2.8 t per m2 -> squashed
  { sc: 'st', say: ['tsubure'], pre: 0.12, pal: ['#ffd27a', '#fff4dc', '#ff5a4f'], show: [], hud: ['下のスポンジ', '1m²に2.8t'], hudColor: RED,
    cam: { p0: [0.0, 3.4, 14.5], p1: [0.0, 3.3, 13.8], l0: [0.0, 2.2, -1.5] },
    shake: [[1.3, 0.05, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.3, 'collapse', -11], [1.35, 'comic_boyon', -12], [2.8, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1m²に [2.8トン]', y: 450, size: 80, border: RED, sub: '高さ8m・密度0.35g/cm³（仮定）の底（試算）' }] : []; },
    stamps: [{ t: 1.35, text: 'グシャッ!', x: 320, y: 1000, rot: -6, color: YEL, size: 66, dur: 1.0 }],
    act(lt, s) { const sq = ease(k(lt, 1.3, 1.7)); bigAt(s, 0.0, -3.4, 6.0, 0.1, 1 - 0.5 * sq);
      if (lt > 1.3) burstItems(s.P.puffs, lt, 1.3, V(0, 0.3, -0.4), 1.8, 1.0, V(0, 0, 1.0));
      const u = heroAt(s, 1.15, 0, 3.2, -0.4); u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.3 ? { lid: 0, brow: -1, browY: 1, look: [-0.6, 0.3], mouth: 'o', open: 1 } : { lid: 0.3, brow: -0.4, look: [-0.6, 0.6], mouth: 'o', open: 0.4 }); } },
  // 10) a strawberry falls: 15 t at 45 km/h
  { sc: 'st', say: ['ochiru'], pre: 0.12, pal: ['#ffb3a8', '#fff0ec', '#2b2f45'], show: [], hud: ['いちご', '時速45km'], hudColor: RED, hero2: true,
    cam: { p0: [0.2, 3.2, 13.5], p1: [0.2, 3.1, 13.0], l0: [0.2, 2.2, -1.0] },
    shake: [[1.05, 0.06, 0.5]], lines: [[1.0, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.6, 'comic_fall', -12], [1.05, 'impact_doon', -10], [1.3, 'whoosh_gust', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '15トンが [時速45km]', y: 450, size: 76, border: RED, sub: '高さ8mから落ちると（空気抵抗なし・試算）' }] : []; },
    stamps: [{ t: 1.05, text: 'ズドーン!', x: 780, y: 760, rot: 8, color: YEL, size: 70, dur: 0.8 }],
    act(lt, s) { bigAt(s, -1.8, -3.6, 6.0, 0.2);
      const fe = k(lt, 0.6, 1.05); const sb = s.P.sb; sb.visible = true; sb.scale.setScalar(1.6);
      sb.position.set(-0.4 + 1.6 * fe, Math.max(0, 3.6 * (1 - fe * fe)), -1.2 + 0.6 * fe); sb.rotation.set(fe * 2, 0, fe * 1.5);
      if (lt > 1.05) burstItems(s.P.puffs, lt, 1.05, V(1.2, 0.2, -0.6), 1.4, 0.9, V(0, 0, 0.8));
      const w = s.hero2; w.visible = true; const v = w.userData; const run = k(lt, 0.7, 2.6);
      w.position.set(1.2 + 0.9 * run, 0.1 * Math.abs(Math.sin(lt * 14)), 0.6); w.rotation.set(0, Math.PI / 2 - 0.3, 0);
      v.arm('L', 2.6, 0.5, 0.3); v.arm('R', 2.6, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.5, 0.3], mouth: 'o', open: 1 });
      const u = heroAt(s, -1.05, 0, 3.0, 0.5); u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.4], mouth: 'o', open: 0.9 }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 1.9, -2.8, 3.0, -0.3, 1, true);
      const u = heroAt(s, -0.3, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); smallIn(s, u, 'R', facePt(s, 0.28, -0.45, 0.42), true);
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['big', 'small', 'sb', 'desk2', 'bldg', 'ele1', 'ele2', 'ele3', 'ele4', 'ele5', 'ppl', 'fridge', 'fork', 'puffs'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[クリスマスケーキ]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['ケーキ', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
