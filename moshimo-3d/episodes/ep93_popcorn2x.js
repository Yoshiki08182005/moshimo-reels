// ep93_popcorn2x (pop / arm A 原因を拡大): もしもポップコーンがはじけるたびに2倍になったら？
// 型は sp_geppu2x / ep92。台本・数字・小道具は自作。
// 前提（試算）: 1粒目 直径2cm・0.15g（仮定）。はじけるたびに直径2倍（重さは2³＝8倍、密度一定）
//   n粒目の直径 = 2cm×2^(n-1) : 4粒目16cm / 9粒目5.12m（体積70m³ > 6畳の部屋 約23m³） / 16粒目655m（スカイツリー634m）
//   重さ = 0.15g×8^(n-1) : 10粒目 約20トン
//   1袋 約85g÷0.15g ≈ 約600粒（仮定）、ピークは1秒に5粒（仮定）→ 31粒目まで30回÷5＝6秒
//   31粒目 2.1万km > 地球の直径1.27万km / 36粒目 69万km > 月まで38万km / 97粒目 1.6×10²⁷m > 観測できる宇宙 約8.8×10²⁶m（約930億光年）、96回÷5＝19.2秒
//   はじける温度 約180℃（仏エコール・ポリテクニーク 2015、AFP報道）
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep93_popcorn2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ff9fb0', '#fff0f3', '#ffd23a'];
const SPACE = ['#141a3a', '#232b55', '#ffd23a'];
const CORN = M('#fff4d6', 0.8), CORN2 = M('#fde9b8', 0.8), HULL = M('#e7a33a', 0.5);

// popcorn, origin = bottom center, diameter ~1 at scale 1
function popcorn(hull = false) {
  const g = G();
  sph(0.34, CORN, 0, 0.5, 0, g, 1, 0.9, 0.95);
  for (const [x, y, z, r] of [[-0.24, 0.62, 0.1, 0.24], [0.25, 0.6, 0.06, 0.25], [0.02, 0.78, -0.05, 0.22], [-0.16, 0.3, 0.12, 0.22], [0.2, 0.3, -0.08, 0.23], [0.05, 0.55, 0.26, 0.2], [-0.05, 0.45, -0.25, 0.22]])
    sph(r, (x + y) > 0.5 ? CORN2 : CORN, x, y, z, g);
  if (hull) sph(0.09, HULL, 0.02, 0.18, 0.22, g, 1.2, 0.6, 0.6);
  return g;
}

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('big', popcorn()); reg('small', popcorn(true)); reg('mid', popcorn(true));
  { const g = G(); g.userData.items = []; for (let i = 0; i < 14; i++) { const p = popcorn(true); p.scale.setScalar(0.07); g.add(p); g.userData.items.push(p); } reg('bits', g); }
  // striped tub (origin = bottom)
  { const g = G(); cyl(0.17, 0.12, 0.3, M('#ffffff', 0.5), 0, 0.15, 0, g);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const s = rbox(0.05, 0.3, 0.02, 0.01, '#e2463c', Math.sin(a) * 0.15, 0.15, Math.cos(a) * 0.15, g); s.rotation.y = a; s.rotation.x = Math.cos(a) * 0.15; s.rotation.z = -Math.sin(a) * 0.15; }
    for (let i = 0; i < 7; i++) { const p = popcorn(); p.scale.setScalar(0.09); p.position.set(Math.sin(i * 2.4) * 0.09, 0.27 + (i % 3) * 0.02, Math.cos(i * 2.4) * 0.09); g.add(p); }
    reg('tub', g); }
  reg('desk2', (() => { const d = G(); rbox(1.0, 0.06, 0.6, 0.02, '#e3b877', 0, 0.74, 0, d); for (const [x, z] of [[-0.44, -0.24], [0.44, -0.24], [-0.44, 0.24], [0.44, 0.24]]) cyl(0.025, 0.025, 0.72, '#9aa3ad', x, 0.36, z, d); return d; })());
  // two-story house
  { const g = G(); rbox(4.2, 5.6, 3.6, 0.08, '#f4e3c8', 0, 2.8, 0, g);
    const r1 = rbox(3.0, 0.3, 4.0, 0.05, '#c0504a', -1.15, 6.25, 0, g); r1.rotation.z = 0.5; const r2 = rbox(3.0, 0.3, 4.0, 0.05, '#c0504a', 1.15, 6.25, 0, g); r2.rotation.z = -0.5;
    for (const y of [1.6, 4.3]) for (const x of [-1.1, 1.1]) rbox(0.9, 0.9, 0.06, 0.03, '#8fd0ff', x, y, 1.81, g);
    rbox(0.9, 1.7, 0.06, 0.03, '#9b6a3e', 0, 0.85, 1.81, g); reg('house', g); }
  // tall tower (original simple lattice-less design), height 1 at scale 1
  { const g = G(); cyl(0.02, 0.07, 0.9, M('#d5dde8', 0.4), 0, 0.45, 0, g); cyl(0.07, 0.07, 0.05, '#4f7fb8', 0, 0.55, 0, g); cyl(0.05, 0.05, 0.035, '#4f7fb8', 0, 0.78, 0, g);
    cyl(0.003, 0.008, 0.12, '#ffffff', 0, 0.96, 0, g); reg('tower', g); }
  // earth & moon (radius 1)
  { const g = G(); sph(1, M('#3f8fe0', 0.5), 0, 0, 0, g);
    for (const [x, y, z, r] of [[0.5, 0.5, 0.6, 0.35], [-0.6, 0.1, 0.7, 0.3], [0.1, -0.5, 0.82, 0.28], [0.75, -0.2, 0.55, 0.25]]) sph(r, M('#5cbf6a', 0.6), x * 0.94, y * 0.94, z * 0.94, g, 1, 1, 0.5).lookAt(0, 0, 0);
    sph(0.3, M('#ffffff', 0.9), 0, 0.92, 0.2, g, 1.3, 0.35, 1.3); reg('earth', g); }
  { const g = G(); sph(1, M('#c9ccd6', 0.8), 0, 0, 0, g); for (const [x, y] of [[0.3, 0.3], [-0.4, -0.1], [0.1, -0.5]]) sph(0.2, M('#a7abb8', 0.8), x, y, 0.9, g, 1, 1, 0.3); reg('moon', g); }
  { const g = G(); for (let i = 0; i < 60; i++) { const a = i * 2.39; sph(0.03 + (i % 3) * 0.015, M('#fff6c8', 0.2), Math.cos(a) * (2 + (i % 7)), 0.3 + ((i * 37) % 60) / 10, -3 - (i % 5) * 0.3, g); } reg('stars', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
function bigAt(s, x, y, z, sc, ry = 0.3, name = 'big') { const b = s.P[name]; b.visible = sc > 0.01; b.position.set(x, y, z); b.scale.setScalar(sc); b.rotation.set(0, ry, 0); return b; }
// one small popcorn pinched in a hand
function pinch(s, u, side, p, sc = 0.05) { u.reach(side, p); u.hand(side, 'gu'); const b = s.P.small; b.visible = true; b.scale.setScalar(sc); b.position.set(p.x, p.y - sc * 0.4, p.z + 0.05); b.rotation.set(0, 0, 0); return b; }
function tubIn(s, u, side, p) { u.reach(side, p); u.hand(side, 'gu'); const t = s.P.tub; t.visible = true; t.position.set(p.x, p.y - 0.2, p.z + 0.06); return t; }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0, dir = V(0, 0, 0.6)) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + (Math.cos(a) * 1.1 * sp + dir.x) * e, o.y + (1.4 * e - 1.8 * e * e) * sp + 0.1, o.z + (Math.sin(a) * 0.8 * sp + dir.z) * e);
    it.rotation.set(e * (3 + i), e * 2, e * (i % 5)); }); }
const pop = (lt, t0, s0, s1, d = 0.28) => { if (lt < t0) return s0; const e = k(lt, t0, t0 + d); const o = Math.sin(Math.PI * k(lt, t0 + d, t0 + d + 0.3)) * 0.08;
  return s0 + (s1 - s0) * (ease(e) + o * (e >= 1)); };

// the cold-open event (also replayed in b9). t0 = moment the popcorn pops huge, hero2 is shoved away.
function popBoom(lt, s, t0) {
  const d = s.P.desk2; d.visible = true; d.position.set(0.3, 0, -0.5);
  const tb = s.P.tub; tb.visible = true; tb.position.set(0.3, 0.77, -0.5); if (lt >= t0) tb.rotation.z = -0.6 * ease(k(lt, t0, t0 + 0.2));
  bigAt(s, 1.5, 0, -1.3, lt < t0 ? 0.01 : pop(lt, t0, 0.07, 3.4, 0.3), -0.2);
  burstItems(s.P.bits, lt, t0 + 0.04, V(0.4, 1.1, -0.3), 0.9, 0.9, V(0.3, 0, 0.5));
  const w = s.hero2; w.visible = true; const v = w.userData; const e = k(lt, t0 + 0.05, t0 + 1.6);
  w.position.set(1.15 + 3.6 * e, 4.2 * e, 0.3 + 0.8 * e); w.rotation.set(0, -0.4, -e * 8);
  v.arm('L', lt > t0 ? 2.6 : 0.3, 0.8, 0.2); v.arm('R', lt > t0 ? 2.6 : 0.4, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa');
  v.face(lt > t0 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.2, look: [-0.5, -0.3], mouth: 'smile' });
  const u = heroAt(s, -0.8, 0, 0.3, 0.35);
  if (lt < t0) { u.reach('R', V(0.1, 1.0, -0.4)); u.hand('R', 'gu'); u.face({ lid: 0.3, brow: 0.4, look: [0.6, -0.4], mouth: 'smile' }); }
  else { u.arm('R', 1.3, 0.7, 0.4); u.hand('R', 'pa'); u.body.rotation.x = -0.12 * (1 - k(lt, t0 + 0.6, t0 + 1.2)); u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.5], mouth: 'o', open: 0.9 }); }
  u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
  return u;
}

const plan = [
  // 0) cold open: a popcorn pops 3 m tall, the friend flies off -> push in, he munches one: "…サクッ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.2, 2.3, 8.4], p1: [-0.6, 1.5, 2.7], l0: [0.3, 1.7, 0], l1: [-0.8, 1.44, 0.3], hold: 1.2, dur: 1.4 },
    shake: [[0.12, 0.07, 0.5]], lines: [[0.12, 0.7]],
    sfx: [[0.1, 'impact_doon', -9], [0.12, 'comic_boyon', -10], [0.25, 'whoosh_gust', -12], [1.7, 'comic_eat', -12], [2.3, 'text_tin', -11]],
    stamps: [{ t: 0.1, text: 'ポーーン!!', x: 560, y: 1420, rot: -6, color: YEL, size: 92, dur: 1.0 },
      { t: 2.1, text: '…サクッ♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 64, dur: 0.9 }],
    act(lt, s) { const u = popBoom(lt, s, 0.12);
      if (lt > 1.6) { u.arm('L', 0.3, 0.5, 0.2); pinch(s, u, 'R', facePt(s, 0.02, -0.2, 0.46)); const ch = Math.sin(lt * 14) > 0;
        u.face({ lid: 0.55, brow: 0.4, look: [0, 0], mouth: 'o', open: ch ? 0.35 : 0.08 }); u.head.rotation.z = 0.12 * ease(k(lt, 1.9, 2.3)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ff8a5a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_pico', -11]],
    stamps: [{ t: 2.2, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.15); tubIn(s, u, 'L', facePt(s, -0.3, -0.55, 0.35));
      pinch(s, u, 'R', facePt(s, 0.28, lt > 2.2 ? -0.1 : -0.3, 0.45), lt > 2.2 ? 0.1 : 0.05);
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.4, 0], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.6, look: [0.5, -0.2], mouth: 'smile' }); } },
  // 2) first: 2 cm
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['ポップコーン', '2cm'],
    cam: { p0: [0.15, 1.5, 3.9], p1: [0.15, 1.48, 3.6], l0: [0.15, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_pico', -12], [2.0, 'comic_eat', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1粒目 [2cm]', y: 450, size: 80, border: CY, sub: '直径2cm・0.15gは仮定（試算）' }] : []; },
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: 'ふつうのサイズ', x: 540, y: 1600, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0, 0, 0.2, 0.1); pinch(s, u, 'R', facePt(s, 0.3, -0.15, 0.5), 0.05 + 0.02 * Math.sin(Math.PI * k(lt, 0.9, 1.2)));
      u.arm('L', 0.4, 0.5, 0.2); u.hand('L', 'pa'); u.face({ lid: 0.3, brow: 0.3, look: [0.5, 0], mouth: 'smile' }); } },
  // 3) b4: 16 cm, bigger than the face
  { sc: 'st', say: ['b4'], pre: 0.12, pal: ['#ffb36b', '#fff1e3', '#35d0ff'], show: [], hud: ['4粒目', '16cm'], hudColor: YEL,
    cam: { p0: [0.1, 1.5, 3.8], p1: [0.1, 1.48, 3.5], l0: [0.15, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_boyon', -11], [2.2, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '2→4→8→[16cm]', y: 450, size: 76, border: YEL, sub: 'はじけるたびに直径2倍（試算）' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: 'ふつう 2cm', x: 300, y: 1600, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: '4粒目 16cm', x: 780, y: 1600, h: 84, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 0.8, text: 'ポンッ', x: 820, y: 900, rot: 8, color: RED, size: 64, dur: 0.8 }],
    act(lt, s) { const u = heroAt(s, -0.3, 0, 0.2, 0.2); const p = facePt(s, 0.62, -0.25, 0.25);
      const b = bigAt(s, p.x, p.y - 0.2 * pop(lt, 0.8, 0.4, 1), p.z, pop(lt, 0.8, 0.12, 0.42), 0.2);
      u.reach('R', V(p.x - 0.12, p.y - 0.05, p.z + 0.15)); u.hand('R', 'pa'); void b;
      u.arm('L', lt > 0.8 ? 1.2 : 0.3, 0.6, lt > 0.8 ? 1.4 : 0.2); u.hand('L', 'pa');
      u.face(lt > 0.8 ? { lid: 0, brow: -0.8, browY: 1, look: [0.7, 0], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.3, look: [0.6, 0], mouth: 'smile' }); } },
  // 4) b9: 5 m, does not fit in the room (replay of the cold open)
  { sc: 'st', say: ['b9'], pre: 0.12, pal: HOOK, show: [], hud: ['9粒目', '5m'], hudColor: YEL, hero2: true,
    cam: { p0: [0.4, 2.2, 8.0], p1: [0.4, 2.1, 7.5], l0: [0.3, 1.7, 0] },
    lines: [[0.9, 0.5]], shake: [[0.9, 0.06, 0.4]],
    sfx: [[0.9, 'impact_doon', -10], [0.95, 'comic_boyon', -12], [1.05, 'whoosh_gust', -13], [2.4, 'text_pa', -11]],
    stamps: [{ t: 0.9, text: 'ポーン!', x: 820, y: 1150, rot: 8, color: YEL, size: 68, dur: 0.8 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '9粒目 [5m]', y: 450, size: 80, border: RED, sub: '体積70m³＞6畳間 約23m³（試算）' }] : []; },
    act(lt, s) { popBoom(lt, s, 0.85); } },
  // 5) b10: 20 t, house squashed
  { sc: 'st', say: ['b10'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff8a5a'], show: [], hud: ['10粒目', '20トン'], hudColor: YEL,
    cam: { p0: [-0.2, 3.0, 15.0], p1: [-0.2, 3.0, 14.3], l0: [-0.2, 3.3, 0] },
    lines: [[1.3, 0.5]], shake: [[1.3, 0.07, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.2, 'giant_fall', -11], [1.3, 'collapse', -12], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '重さ [20トン]', y: 430, size: 80, border: YEL, sub: '重さ8倍ずつ：0.15g×8⁹（試算）' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: '家がペシャンコ', x: 540, y: 1600, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.3, text: 'グシャッ', x: 300, y: 1250, rot: -8, color: RED, size: 66, dur: 0.9 }],
    act(lt, s) { const h = s.P.house; h.visible = true; h.position.set(-0.5, 0, -3.0); h.rotation.set(0, 0.25, 0);
      const sq = ease(k(lt, 1.3, 1.5)); h.scale.set(1 + 0.15 * sq, 1 - 0.75 * sq, 1 + 0.15 * sq);
      bigAt(s, -0.5, 5.6 * (1 - ease(k(lt, 0.9, 1.3))) + 6.6 * (1 - 0.75 * sq), -3.0, 10.2, 0.4);
      const u = heroAt(s, 1.0, 0, 5.0, -0.3, 1.25); u.arm('L', lt > 1.3 ? 2.5 : 0.4, 0.6, 0.2); u.hand('L', 'pa'); u.arm('R', lt > 1.3 ? 2.5 : 0.4, 0.6, 0.2); u.hand('R', 'pa');
      u.face(lt > 1.3 ? { lid: 0, brow: -1, browY: 1, look: [-0.6, 0.5], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.2, look: [-0.6, 0.6], mouth: 'flat' }); } },
  // 6) b16: 655 m, taller than the tallest tower
  { sc: 'st', say: ['b16'], pre: 0.12, pal: ['#7fc8ff', '#e6f4ff', '#ffd23a'], show: [], hud: ['16粒目', '655m'], hudColor: YEL,
    cam: { p0: [0.0, 1.9, 6.6], p1: [0.0, 1.9, 6.2], l0: [0.0, 2.0, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'comic_boyon', -11], [1.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '16粒目 [655m]', y: 430, size: 78, border: CY, sub: '2cm×2¹⁵（試算）' }] : []; },
    tags(lt) { const t0 = 1.3; return lt > t0 ? [{ t: t0, text: 'スカイツリー（634m）超え', x: 540, y: 1600, h: 92, bg: YEL }] : []; },
    act(lt, s) { const tw = s.P.tower; tw.visible = true; tw.position.set(-1.5, 0, -1.6); tw.scale.setScalar(3.6);
      bigAt(s, 1.5, 0, -1.3, pop(lt, 0.6, 0.6, 3.8, 0.4), 0.2);
      const u = heroAt(s, 0.1, 0, 0.6, 0.1); u.arm('R', 2.2, 0.7, 0.2); u.hand('R', 'pa'); u.arm('L', 0.4, 0.5, 0.2); u.hand('L', 'pa');
      u.head.rotation.x = -0.25; u.face({ lid: 0, brow: -0.6, browY: 1, look: [0.3, 0.8], mouth: 'o', open: 0.7 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) pace: 600 per bag, 5 per second
  { sc: 'st', say: ['pace'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ff5a4f'], show: ['mw'], hud: ['はじける速さ', '1秒5粒'], hudColor: RED,
    cam: { p0: [0.1, 1.5, 4.4], p1: [0.1, 1.45, 4.1], l0: [0.15, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_pico', -14], [1.5, 'comic_pico', -14], [1.8, 'comic_pico', -14], [2.1, 'comic_pico', -14], [2.4, 'comic_pico', -14], [3.0, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1袋 約[600粒]', y: 430, size: 80, border: RED, sub: '1袋85g・1秒5粒は仮定（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: 'ポン×5 ／ 1秒', x: 540, y: 1600, h: 96, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const d = s.P.desk2; d.visible = true; d.position.set(0.6, 0, -0.2);
      const mw = s.P.mw; mw.position.set(0.6, 0.77, -0.2); mw.rotation.set(0, -0.2, 0); mw.scale.setScalar(1.2);
      const bt = s.P.bits; bt.visible = true; bt.userData.items.forEach((it, i) => { const e = ((lt * 1.2 + i / 14) % 1); it.visible = lt > 1.2; it.position.set(0.5 + Math.sin(i * 1.7) * 0.4 * e, 1.25 + 1.2 * e - 1.0 * e * e, -0.1 + e * 0.4); it.scale.setScalar(0.06); });
      const u = heroAt(s, -0.45, 0, 0.4, 0.35); u.reach('R', V(0.3, 1.1, 0.0)); u.hand('R', 'pa'); u.arm('L', lt > 2.2 ? 1.3 : 0.3, 0.5, lt > 2.2 ? 1.5 : 0.2); u.hand('L', 'pa');
      u.face(lt > 2.2 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.8 } : { lid: 0.4, brow: 0.3, look: [0.7, -0.2], mouth: 'flat' }); } },
  // 9) b31: bigger than the Earth in 6 s
  { sc: 'st', say: ['b31'], pre: 0.12, pal: SPACE, show: [], hud: ['31粒目', '2万km'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 6.4], p1: [0.0, 1.55, 6.0], l0: [0.0, 1.7, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_boyon', -11], [2.4, 'countdown_tick', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '31粒目 [2万km]', y: 430, size: 78, border: RED, sub: '2cm×2³⁰（試算）' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: 'ここまで わずか6秒', x: 540, y: 1600, h: 96, bg: YEL }] : []; },
    act(lt, s) { const st = s.P.stars; st.visible = true;
      const e = s.P.earth; e.visible = true; e.position.set(-1.3, 2.5, -1.4); e.scale.setScalar(0.7); e.rotation.y = lt * 0.3;
      bigAt(s, 1.2, 0, -1.6, pop(lt, 0.9, 0.3, 2.3, 0.4), lt * 0.2); s.P.big.position.y = 2.5 - 0.5 * s.P.big.scale.x;
      const u = heroAt(s, 0, 0, 0.8, 0); u.arm('L', 1.3, 0.5, 1.5); u.arm('R', 1.3, 0.5, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 0.9 ? { lid: 0, brow: -1, browY: 1, look: [0.4, 0.5], mouth: 'o', open: 0.9 } : { lid: 0.2, brow: -0.4, look: [-0.4, 0.5], mouth: 'flat' }); } },
  // 10) b36: reaches the Moon
  { sc: 'st', say: ['b36'], pre: 0.12, pal: ['#0f1430', '#1d2448', '#ffd23a'], show: [], hud: ['36粒目', '69万km'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 6.4], p1: [0.0, 1.55, 6.0], l0: [0.0, 1.7, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_boyon', -11], [1.9, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '36粒目 [69万km]', y: 430, size: 76, border: RED, sub: '月までの距離 約38万km（試算）' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: '月にゴツン', x: 540, y: 1600, h: 96, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const st = s.P.stars; st.visible = true;
      const e = s.P.earth; e.visible = true; e.position.set(-1.2, 2.3, -0.8); e.scale.setScalar(0.25);
      const m = s.P.moon; m.visible = true; m.position.set(1.1, 3.15 + 0.1 * Math.sin(Math.PI * k(lt, 1.6, 1.9)), -0.8); m.scale.setScalar(0.18);
      const sc = pop(lt, 0.8, 0.5, 2.8, 0.5); bigAt(s, -1.2 + 0.3 * sc, 2.3 - 0.45 * sc, -2.0, sc, 0.3);
      const u = heroAt(s, 0.1, 0, 0.9, -0.1); u.arm('R', 2.3, 0.6, 0.2); u.hand('R', 'choki'); u.arm('L', 0.4, 0.5, 0.2); u.hand('L', 'pa');
      u.face({ lid: 0.1, brow: -0.8, browY: 1, look: [0.5, 0.6], mouth: 'o', open: 0.6 }); } },
  // 11) b97: bigger than the observable universe
  { sc: 'st', say: ['b97'], pre: 0.12, pal: ['#2a0f3a', '#3a1a55', '#ff5a4f'], show: [], hud: ['97粒目', '宇宙超え'], hudColor: RED,
    cam: { p0: [0.0, 1.55, 5.2], p1: [0.0, 1.5, 4.7], l0: [0.0, 1.5, 0] },
    lines: [[1.2, 0.6]], shake: [[1.2, 0.05, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [1.2, 'impact_doon', -11], [3.6, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[宇宙]より大きい', y: 430, size: 78, border: RED, sub: '観測できる宇宙 約930億光年（試算）' }] : []; },
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: '20秒で1袋の6分の1', x: 540, y: 1600, h: 96, bg: YEL }] : []; },
    act(lt, s) { const st = s.P.stars; st.visible = true; st.scale.setScalar(1 - 0.5 * k(lt, 1.2, 2.0));
      bigAt(s, 0.2, -0.3, -3.2, pop(lt, 1.2, 1.5, 5.5, 0.8), lt * 0.15);
      const u = heroAt(s, 0, 0, 0.8, 0); u.arm('L', 1.5, 0.8, 0.3); u.arm('R', 1.5, 0.8, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      if (lt > 3.4) { u.body.rotation.z = 0.06 * Math.sin(lt * 9); }
      u.face(lt > 1.2 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.2], mouth: 'o', open: 1 } : { lid: 0.3, brow: -0.5, look: [0, 0.5], mouth: 'flat' }); } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'チンする', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'やめておく', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 1.4, 0, -1.4, 3.0, 0.3 + lt * 0.2);
      const u = heroAt(s, -0.3, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); tubIn(s, u, 'L', facePt(s, -0.3, -0.55, 0.35));
      u.arm('R', 1.5, 0.6, 0.8); u.hand('R', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['big', 'small', 'mid', 'bits', 'tub', 'desk2', 'house', 'tower', 'earth', 'moon', 'stars'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしもポップコーンが', 'はじけるたびに[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['ポップコーン', '×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
