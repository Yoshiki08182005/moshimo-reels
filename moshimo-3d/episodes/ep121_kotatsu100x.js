// ep121_kotatsu100x (pop / arm C 身近な物が一発で巨大化): もしもこたつが一発で100倍になったら？
// 型は sp_geppu2x / ep119。台本・数字・小道具は自作。冬に全員が入る“こたつ”を入り口に。
// 前提（試算）: 天板75cm角・高さ37cm・こたつ布団3kg・ヒーター300W（製品例。布団の重さは仮定）
//   100倍 → 天板75m / 面積5,625m² ÷ テニスコート約261m² ≈ 21面 / 高さ37m ÷ 1階3m ≈ 12階
//   周り 75m×4 ＝ 300m ÷ 1人60cm（仮定）＝ 500人
//   中の空間 75×75×37 ≈ 21万m³ ／ 東京ドーム 約124万m³（東京ドーム公式）→ 約6分の1
//   ヒーター 300W × 表面積1万倍 ＝ 3,000kW ＝ ストーブ1kW（仮定）3,000台 → 3,000kWh × 31円/kWh（家電公取協の目安単価）＝ 9万3,000円/時
//   温まる時間 ふつう10分（仮定）× 体積100万倍 ÷ 出力1万倍 ＝ 1,000分 ≈ 17時間
//   布団 3kg × 100万倍 ＝ 3,000t ＝ 10tトラック300台
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep121_kotatsu100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffc9a0', '#fff4ea', '#ff7a3a'];
const FUTON = M('#e2503a', 0.8), FUTD = M('#b83a2c', 0.8), FUTL = M('#ffd9a0', 0.8), WOOD = M('#c98d52', 0.55), WOODD = M('#8f5a2e', 0.6),
  MK = M('#ff9a1f', 0.55), LEAF = M('#3fae4a', 0.6), GLOW = basic('#ff6a2a'), GLOW2 = basic('#ffb15a');

// kotatsu: origin = bottom, LEFT-FRONT corner of the futon (x 0..1.3, z 0..-1.3). top at y 0.5, scale 1
const KC = 0.65;
function kotatsu() { const g = G(); const c = G(); c.position.set(KC, 0, -KC); g.add(c);
  const fut = G(); c.add(fut);
  rbox(1.3, 0.44, 1.3, 0.14, FUTON, 0, 0.22, 0, fut);
  for (const x of [-0.45, 0, 0.45]) { rbox(0.05, 0.4, 0.02, 0.02, FUTL, x, 0.22, 0.655, fut); rbox(0.02, 0.4, 0.05, 0.02, FUTL, 0.655, 0.22, x, fut); rbox(0.02, 0.4, 0.05, 0.02, FUTL, -0.655, 0.22, x, fut); }
  rbox(1.34, 0.05, 1.34, 0.02, FUTD, 0, 0.02, 0, fut);
  const top = rbox(1.05, 0.06, 1.05, 0.02, WOOD, 0, 0.47, 0, c); rbox(0.98, 0.01, 0.98, 0.005, WOODD, 0, 0.505, 0, c);
  const inner = G(); inner.visible = false; c.add(inner);
  for (const [x, z] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) rbox(0.07, 0.44, 0.07, 0.02, WOODD, x, 0.22, z, inner);
  rbox(0.3, 0.04, 0.3, 0.02, GLOW2, 0, 0.42, 0, inner); rbox(0.28, 0.02, 0.28, 0.01, GLOW, 0, 0.375, 0, inner);
  const halo = sph(0.5, M('#ff8a4a', 0.9), 0, 0.0, 0, inner, 1.0, 0.02, 1.0); halo.material = basic('#ffb27a');
  const mk = G(); for (const [x, z, y] of [[-0.06, 0.02, 0], [0.07, 0.04, 0], [0.0, -0.07, 0], [0.01, 0.0, 0.1]]) { sph(0.07, MK, x, 0.57 + y, z, mk, 1, 0.88, 1); sph(0.02, LEAF, x, 0.635 + y, z, mk, 1.5, 0.4, 0.8); }
  rbox(0.3, 0.04, 0.3, 0.06, M('#f2e2c0', 0.7), 0, 0.525, 0, mk); c.add(mk);
  g.userData = { fut, inner, mk, top, c }; return g; }
function mikan() { const g = G(); sph(0.5, MK, 0, 0.46, 0, g, 1, 0.88, 1); const lf = sph(0.22, LEAF, 0.14, 0.9, 0, g, 1.4, 0.25, 0.7); lf.rotation.z = -0.3; return g; }
function person(col, hair) { const g = G(); caps(0.16, 0.18, col, 0, 0.3, 0, g); sph(0.17, '#ffd3ad', 0, 0.66, 0, g); sph(0.175, hair, 0, 0.72, -0.03, g, 1, 0.7, 1);
  for (const sx of [-1, 1]) sph(0.025, '#1b1b1f', sx * 0.06, 0.67, 0.155, g); return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('big', kotatsu()); reg('small', kotatsu()); reg('bmk', mikan()); reg('hmk', mikan());
  // 12-storey building, height 1.0 at scale 1
  reg('bld', (() => { const g = G(); rbox(0.42, 1.0, 0.4, 0.02, '#c9d3e6', 0, 0.5, 0, g);
    for (let f = 0; f < 12; f++) for (const x of [-0.1, 0.1]) rbox(0.12, 0.05, 0.01, 0.005, '#7fc4ff', x, 0.05 + f * 0.08, 0.201, g); return g; })());
  { const g = G(); g.userData.items = []; const cols = ['#3f8fd8', '#3fae4a', '#ff8a3a', '#c79bff', '#ff5a8a', '#2cb5a0']; const hs = ['#3b2a20', '#1b1b1f', '#6b4a2a'];
    for (let i = 0; i < 18; i++) { const p = person(cols[i % 6], hs[i % 3]); g.add(p); g.userData.items.push(p); } reg('ppl', g); }
  // electric stoves
  { const g = G(); g.userData.items = []; for (let i = 0; i < 15; i++) { const s = G(); rbox(0.3, 0.46, 0.14, 0.04, '#f2f2f2', 0, 0.25, 0, s);
      for (const y of [0.18, 0.28, 0.38]) { const b = cyl(0.018, 0.018, 0.22, GLOW, 0, y, 0.075, s); b.rotation.z = Math.PI / 2; }
      g.add(s); g.userData.items.push(s); } reg('stoves', g); }
  // yen bills
  { const g = G(); g.userData.items = []; for (let i = 0; i < 16; i++) { const b = G(); rbox(0.36, 0.17, 0.01, 0.01, '#c8b27a', 0, 0, 0, b); rbox(0.3, 0.12, 0.005, 0.008, '#efe4c2', 0, 0, 0.006, b);
      sph(0.035, '#9b7a3a', 0.08, 0, 0.01, b, 1, 1, 0.2); g.add(b); g.userData.items.push(b); } reg('yen', g); }
  // wall clock with spinning hands
  reg('clk', (() => { const g = G(); const f = cyl(0.42, 0.42, 0.08, '#ffffff', 0, 0, 0, g); f.rotation.x = Math.PI / 2; const r = cyl(0.46, 0.46, 0.06, '#3f8fd8', 0, 0, -0.02, g); r.rotation.x = Math.PI / 2;
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; sph(0.025, '#2c3b6b', Math.sin(a) * 0.34, Math.cos(a) * 0.34, 0.05, g); }
    const hh = G(); rbox(0.05, 0.22, 0.02, 0.01, '#2c3b6b', 0, 0.1, 0, hh); hh.position.z = 0.06; g.add(hh);
    const mh = G(); rbox(0.03, 0.32, 0.02, 0.01, '#e2463c', 0, 0.15, 0, mh); mh.position.z = 0.07; g.add(mh); g.userData.hh = hh; g.userData.mh = mh; return g; })());
  // trucks loaded with futon
  for (const n of ['tr1', 'tr2', 'tr3']) reg(n, (() => { const g = G(); rbox(2.6, 0.12, 1.1, 0.03, '#d9dee6', 0, 0.55, 0, g); rbox(0.8, 0.9, 1.1, 0.06, '#3f8fd8', 1.75, 0.75, 0, g); rbox(0.3, 0.3, 0.02, 0.03, '#bfe6ff', 2.15, 0.95, 0.4, g);
    rbox(2.2, 0.55, 0.95, 0.14, FUTON, -0.1, 0.88, 0, g); rbox(0.12, 0.5, 0.97, 0.04, FUTL, -0.6, 0.88, 0, g); rbox(0.12, 0.5, 0.97, 0.04, FUTL, 0.4, 0.88, 0, g);
    for (const x of [-0.9, 0.2, 1.7]) for (const z of [0.5, -0.5]) { const w = cyl(0.22, 0.22, 0.14, '#222', x, 0.22, z, g); w.rotation.x = Math.PI / 2; } return g; })());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) g.userData.items.push(sph(0.16, M('#ffe2c8', 0.9), 0, 0, 0, g)); reg('dust', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
// place a kotatsu by its CENTER (cx, cz)
function kot(s, name, cx, cz, sc, y = 0) { const b = s.P[name]; b.visible = sc > 0.01; b.scale.setScalar(sc); b.position.set(cx - KC * sc, y, cz + KC * sc); b.rotation.set(0, 0, 0); return b; }
function mikanIn(s, u, side, p, sc = 0.15) { u.reach(side, p); u.hand(side, 'pa'); const m = s.P.hmk; m.visible = true; m.scale.setScalar(sc); m.position.set(p.x, p.y - 0.07, p.z + 0.05); return m; }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0, dir = V(0, 0, 0.6), sz = 0.16) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + (Math.cos(a) * 1.1 * sp + dir.x) * e, o.y + (1.2 * e - 0.6 * e * e) * sp + 0.1, o.z + (Math.sin(a) * 0.8 * sp + dir.z) * e);
    it.scale.setScalar(sz * (0.6 + e * 1.4)); }); }
const pop = (lt, t0, s0, s1, d = 0.28) => { if (lt < t0) return s0; const e = k(lt, t0, t0 + d); const o = Math.sin(Math.PI * k(lt, t0 + d, t0 + d + 0.3)) * 0.08;
  return s0 + (s1 - s0) * (ease(e) + o * (e >= 1)); };

// cold-open event (replayed in "size"): two friends at a small kotatsu -> it pops 100x, the friend leaning on the top rides it up into the sky
function kotatsuBoom(lt, s, t0) {
  const b = s.P.big; b.visible = true; const sc = pop(lt, t0, 0.6, 6.5); b.scale.setScalar(sc); b.position.set(-0.35, 0, 0.55); b.rotation.set(0, 0, 0);
  b.userData.mk.visible = lt < t0 + 0.1;
  const u = heroAt(s, -0.75, lt < t0 ? -0.32 : -0.32 * (1 - k(lt, t0, t0 + 0.25)), 0.85, 0.5);
  if (lt < t0) { u.reach('R', V(-0.25, 0.42, 0.45)); u.hand('R', 'pa'); u.arm('L', 0.6, 0.3, 0.6); u.hand('L', 'pa');
    u.face({ lid: 0.5, brow: 0.4, look: [0.5, -0.2], mouth: 'smile' }); }
  else { u.arm('R', 2.5, 0.6, 0.3); u.arm('L', 2.5, 0.6, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.x = -0.12 * (1 - k(lt, t0 + 0.6, t0 + 1.2));
    u.face({ lid: 0, brow: -1, browY: 1, look: [0.5, 0.6], mouth: 'o', open: 0.9 }); }
  if (lt >= t0) burstItems(s.P.dust, lt, t0 + 0.02, V(0.6, 0.2, 0.4), 1.5, 1.1, V(0.4, 0, 0.6), 0.25);
  // flying mikans from the top
  const m = s.P.bmk; if (lt > t0) { const e = k(lt, t0, t0 + 1.5); m.visible = e < 1; m.scale.setScalar(0.5); m.position.set(1.0 - 2.5 * e, 3.4 + 6 * e - 4 * e * e, -1.0 + 2 * e); m.rotation.set(e * 8, 0, e * 5); }
  const w = s.hero2; w.visible = true; const fe = k(lt, t0, t0 + 0.28); const fe2 = k(lt, t0 + 0.25, t0 + 1.6); const v = w.userData;
  // sitting on far side of the small kotatsu, gets lifted with the top (0.3 -> 3.25 high), then thrown up
  const topY = 0.5 * sc;
  w.position.set(0.25 + 1.6 * fe + 1.2 * fe2, lt < t0 ? -0.3 : topY - 0.05 + 9 * fe2 * fe2 + 3 * fe2, lt < t0 ? -0.25 : -0.25 - 2.2 * fe);
  w.rotation.set(0, -0.3, -fe2 * 6);
  const scared = lt > t0;
  v.arm('L', scared ? 2.6 : 0.9, 0.5, 0.6); v.arm('R', scared ? 2.6 : 0.9, 0.5, 0.6); v.hand('L', 'pa'); v.hand('R', 'pa');
  v.face(scared ? { lid: 0, brow: -1, browY: 1, look: [-0.3, 0.5], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.3, look: [-0.5, -0.2], mouth: 'smile' });
  return u;
}

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.8, 3.6, 12.5], p1: [-0.45, 1.5, 3.6], l0: [0.9, 3.0, -1.5], l1: [-0.72, 1.42, 0.85], hold: 1.5, dur: 2.2 },
    shake: [[0.2, 0.07, 0.5], [0.6, 0.05, 0.4]], lines: [[0.2, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -13], [0.2, 'impact_doon', -9], [0.22, 'comic_boyon', -10], [0.5, 'whoosh_gust', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.2, text: 'ボフーン!!', x: 330, y: 1300, rot: -6, color: YEL, size: 88, dur: 0.8 },
      { t: 0.7, text: 'ヒューン!', x: 780, y: 650, rot: 8, color: '#ffffff', size: 72, dur: 0.8 },
      { t: 2.2, text: '…あったか〜い♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 58, dur: 0.8 }],
    act(lt, s) { const u = kotatsuBoom(lt, s, 0.2);
      if (lt > 1.6) { u.body.rotation.x = 0; mikanIn(s, u, 'R', facePt(s, 0.24, -0.4, 0.42));
        u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki');
        u.face({ lid: 0.65, brow: 0.7, look: [0, 0], mouth: 'smile' }); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffc9a0', '#fff4ea', '#ff8a3a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.4, 'comic_boyon', -12]],
    stamps: [{ t: 2.4, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { kot(s, 'small', 1.0, -0.2, 0.7); const u = heroAt(s, -0.35, 0, 0.3, 0.2); mikanIn(s, u, 'R', facePt(s, 0.27, -0.42, 0.42));
      u.arm('L', lt > 2.4 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.4 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.6, look: [0.5, -0.2], mouth: 'smile' }); } },
  // 2) size: 75 cm -> 75 m (replay)
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2503a'], show: [], hud: ['こたつ', '75m'], hero2: true,
    cam: { p0: [1.0, 3.8, 14.5], p1: [1.0, 3.7, 13.8], l0: [1.2, 2.6, -2.0] },
    shake: [[0.95, 0.06, 0.5]], lines: [[0.9, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.88, 'impact_doon', -11], [0.9, 'comic_boyon', -12], [3.0, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '75cm → [75m]', y: 450, size: 80, border: CY, sub: '天板75cm角の100倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.size + 2.6; return lt > t0 ? [{ t: t0, text: 'テニスコート21面分', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 0.95, text: 'ボフーン!', x: 300, y: 1000, rot: -8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { kotatsuBoom(lt, s, 0.85); } },
  // 3) height 37 m = 12 floors
  { sc: 'st', say: ['height'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#ff8a3a'], show: [], hud: ['高さ', '37m'], hudColor: YEL,
    cam: { p0: [0.6, 3.0, 13.5], p1: [0.6, 2.9, 12.8], l0: [0.6, 2.0, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_pico', -13], [2.2, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '高さ [37m]', y: 450, size: 84, border: YEL, sub: '37cm×100・1階3m（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.height + 1.6; return lt > t0 ? [{ t: t0, text: 'ビル12階と同じ', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    act(lt, s) { kot(s, 'big', -2.3, -5.0, 5.0);
      const h = s.P.bld; h.visible = true; h.position.set(2.0, 0, -2.3); h.scale.setScalar(2.6 * ease(k(lt, 0.6, 1.2)) + 0.01); h.rotation.set(0, -0.3, 0);
      const u = heroAt(s, 1.2, 0, 2.2, -0.2); u.arm('R', lt > 1.6 ? 2.5 : 1.6, 0.5, 0.2); u.hand('R', 'pa'); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa');
      u.face(lt > 1.6 ? { lid: 0, brow: -1, browY: 1, look: [-0.3, 0.6], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.2, look: [-0.4, 0.5], mouth: 'o', open: 0.4 }); } },
  // 4) 500 people around it
  { sc: 'st', say: ['ninzu'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff5a8a'], show: [], hud: ['座れる人', '500人'],
    cam: { p0: [0.0, 3.4, 12.5], p1: [0.0, 3.3, 11.9], l0: [0.0, 1.6, -2.0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_pico', -14], [1.3, 'comic_pico', -14], [2.4, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '周りに [500人]', y: 450, size: 80, border: CY, sub: '周り300m÷1人60cm（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.ninzu + 2.0; return lt > t0 ? [{ t: t0, text: '学校まるごとこたつ', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { kot(s, 'big', 0, -5.6, 5.0);
      const g = s.P.ppl; g.visible = true; g.userData.items.forEach((p, i) => { const t1 = 0.4 + i * 0.07; p.visible = lt > t1; const b = 0.2 * Math.max(0, Math.sin(Math.PI * k(lt, t1, t1 + 0.3)));
        p.position.set(-3.6 + (i % 9) * 0.9, b, -1.6 + Math.floor(i / 9) * 0.6); p.rotation.set(0, Math.PI, 0); p.scale.setScalar(0.9); });
      const u = heroAt(s, 1.6, 0, 2.6, -0.3); u.arm('L', 2.4, 0.6, 0.3); u.arm('R', 2.4, 0.6, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.4, brow: 0.6, look: [-0.3, 0.2], mouth: 'o', open: 0.7 }); } },
  // 5) inside: 1/6 of Tokyo Dome
  { sc: 'st', say: ['naka'], pre: 0.12, pal: ['#ffcf8a', '#ffe9cc', '#c0392b'], show: [], hud: ['中の空間', '21万m³'],
    cam: { p0: [0.3, 2.3, 10.5], p1: [0.3, 2.2, 9.8], l0: [0.3, 1.5, -2.0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_slide', -13], [2.2, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '東京ドームの [1/6]', y: 450, size: 76, border: CY, sub: '75×75×37m＝約21万m³（試算）' }] : []; },
    note: '東京ドーム 約124万m³（東京ドーム公式）',
    act(lt, s) { const b = kot(s, 'big', 0.3, -4.6, 5.0); b.userData.fut.visible = false; b.userData.inner.visible = true; b.userData.mk.visible = false;
      const x = -1.2 + 1.4 * ease(k(lt, 0.4, 2.4)); const u = heroAt(s, x, 0.03 * Math.abs(Math.sin(lt * 9)), -2.6, 0.45);
      u.arm('L', 0.6 + 0.4 * Math.sin(lt * 9), 0.3, 0.3); u.arm('R', 0.6 - 0.4 * Math.sin(lt * 9), 0.3, 0.3); u.hand('L', 'gu'); u.hand('R', 'gu');
      u.face({ lid: 0.2, brow: 0.3, look: [0.3, 0.6], mouth: 'o', open: 0.6 }); } },
  // 6) heater 3000 kW = 3000 stoves
  { sc: 'st', say: ['heater'], pre: 0.12, pal: ['#ffb3a8', '#fff0ec', '#ffd23a'], show: [], hud: ['ヒーター', '3000kW'], hudColor: YEL,
    cam: { p0: [0.0, 2.2, 7.4], p1: [0.0, 2.1, 6.8], l0: [0.0, 1.3, -0.5] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_pico', -14], [1.4, 'comic_pico', -14], [2.6, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ヒーター [3000kW]', y: 450, size: 76, border: YEL, sub: '300W×表面積1万倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.heater + 2.6; return lt > t0 ? [{ t: t0, text: 'ストーブ3000台分', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const g = s.P.stoves; g.visible = true; g.userData.items.forEach((p, i) => { const t1 = 0.5 + i * 0.08; p.visible = lt > t1;
        p.position.set(-2.4 + (i % 5) * 1.2 + (Math.floor(i / 5) % 2) * 0.4, 0.3 * Math.max(0, 1 - k(lt, t1, t1 + 0.2)), -1.0 - Math.floor(i / 5) * 0.8); p.scale.setScalar(1.6); });
      const u = heroAt(s, 0.0, 0, 1.4, 0.0); u.arm('L', 1.0, 0.9, 0.6); u.arm('R', 1.0, 0.9, 0.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.75, brow: 0.6, look: [0, 0], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 2) * 0.08; } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) {
      const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) electricity bill 93,000 yen per hour
  { sc: 'st', say: ['denki'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#ff5a4f'], show: [], hud: ['電気代', '9.3万円/時'], hudColor: RED,
    cam: { p0: [0.0, 1.9, 5.8], p1: [0.0, 1.85, 5.3], l0: [0.0, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_gust', -14], [2.2, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1時間 [9万3000円]', y: 450, size: 76, border: RED, sub: '3000kWh×31円（試算）' }] : []; },
    note: '電気代31円/kWh（家電公取協の目安単価）',
    stamps: [{ t: 1.0, text: 'ひぇ〜', x: 780, y: 1150, rot: 6, color: '#ffffff', size: 64, dur: 1.2 }],
    act(lt, s) { burstItems(s.P.yen, lt, 0.6, V(0.0, 1.2, 0.6), 1.6, 1.6, V(0, -0.3, 0.4), 0.7);
      s.P.yen.userData.items.forEach((it, i) => it.rotation.set(lt * 3 + i, lt * 2 + i * 0.5, 0));
      const u = heroAt(s, 0.0, 0, 0.3, 0.0); u.reach('L', facePt(s, -0.36, -0.05, 0.3)); u.reach('R', facePt(s, 0.36, -0.05, 0.3)); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.2], mouth: 'o', open: 1 }); } },
  // 9) 17 hours to warm up
  { sc: 'st', say: ['atatame'], pre: 0.12, pal: ['#a8c8ff', '#eaf2ff', '#3f8fd8'], show: [], hud: ['温まるまで', '17時間'], hudColor: RED,
    cam: { p0: [0.2, 1.9, 6.2], p1: [0.2, 1.85, 5.7], l0: [0.2, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_slide', -14], [2.4, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '温まるまで [17時間]', y: 450, size: 76, border: RED, sub: 'ふつう10分（仮定）×100倍（試算）' }] : []; },
    stamps: [{ t: 1.2, text: 'ブルブル', x: 300, y: 1150, rot: -6, color: '#ffffff', size: 60, dur: 1.6 }],
    act(lt, s) { const c = s.P.clk; c.visible = true; c.position.set(1.3, 2.3, -0.8); c.scale.setScalar(1.3); c.userData.mh.rotation.z = -lt * 14; c.userData.hh.rotation.z = -lt * 1.2;
      const u = heroAt(s, -0.45, 0, 0.6, 0.2); u.body.rotation.z = 0.03 * Math.sin(lt * 50);
      u.reach('L', facePt(s, 0.3, -0.75, 0.3)); u.reach('R', facePt(s, -0.3, -0.75, 0.3)); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.3, brow: -1, browY: 1, look: [0.6, 0.4], mouth: 'flat' }); } },
  // 10) futon 3000 t = 300 trucks
  { sc: 'st', say: ['futon'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#ff5a4f'], show: [], hud: ['布団', '3000トン'], hudColor: RED,
    cam: { p0: [0.6, 3.0, 12.0], p1: [0.6, 2.9, 11.4], l0: [0.4, 1.6, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_slide', -13], [1.4, 'whoosh_slide', -13], [2.6, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '布団 [3000トン]', y: 450, size: 80, border: RED, sub: '3kg（仮定）×100万倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.futon + 2.4; return lt > t0 ? [{ t: t0, text: '10tトラック300台分', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { kot(s, 'big', -2.4, -6.6, 5.0);
      ['tr1', 'tr2', 'tr3'].forEach((n, i) => { const t = s.P[n]; t.visible = true; const x = -0.6 + i * 2.8 + 9 * (1 - ease(k(lt, 0.4 + i * 0.3, 1.9 + i * 0.3))); t.position.set(x, 0, -0.3); t.scale.setScalar(0.9); t.rotation.set(0, Math.PI, 0); });
      const u = heroAt(s, -0.5, 0, 2.2, 0.3); u.arm('L', 2.0, 0.3, 0.3); u.arm('R', 2.0, 0.3, 0.3); u.hand('L', 'gu'); u.hand('R', 'gu'); u.body.rotation.x = -0.12;
      u.face({ lid: 0.3, brow: -1, browY: 1, look: [0.5, 0.2], mouth: 'flat' }); } },
  // 11) climbing 37 m for a mikan
  { sc: 'st', say: ['mikan'], pre: 0.12, pal: ['#ffd27a', '#fff6e0', '#3fae4a'], show: [], hud: ['みかんまで', '12階'], hudColor: RED,
    cam: { p0: [0.6, 2.2, 8.0], p1: [0.6, 2.15, 7.4], l0: [0.6, 1.8, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'giant_step', -14], [1.6, 'giant_step', -14], [2.2, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'みかんまで [37m]', y: 450, size: 80, border: RED, sub: '天板の高さ37m＝ビル12階（試算）' }] : []; },
    stamps: [{ t: 1.2, text: 'ハァハァ', x: 800, y: 1200, rot: 6, color: '#ffffff', size: 60, dur: 1.4 }],
    act(lt, s) { const b = kot(s, 'big', 0.9, -5.0, 5.0); b.userData.mk.visible = false;
      const m = s.P.bmk; m.visible = true; m.position.set(1.6, 2.5, -2.6); m.scale.setScalar(0.7);
      const climb = 0.15 * Math.sin(lt * 6); const u = heroAt(s, -0.2, 0.2 + 0.35 * k(lt, 0.3, 2.4), -1.2, 0.5);
      u.arm('L', 2.6 + climb, 0.3, 0.3); u.arm('R', 2.6 - climb, 0.3, 0.3); u.hand('L', 'gu'); u.hand('R', 'gu'); u.body.rotation.x = 0.1;
      u.face({ lid: 0.4, brow: -1, browY: 1, look: [0.5, 0.6], mouth: 'o', open: 0.5 + 0.2 * Math.abs(Math.sin(lt * 6)) }); } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { kot(s, 'big', 2.8, -5.0, 3.6);
      const u = heroAt(s, -0.3, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); mikanIn(s, u, 'R', facePt(s, 0.27, -0.42, 0.42));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['big', 'small', 'bmk', 'hmk', 'bld', 'ppl', 'stoves', 'yen', 'clk', 'tr1', 'tr2', 'tr3', 'dust'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  for (const n of ['big', 'small']) { const d = s.P[n].userData; d.fut.visible = true; d.inner.visible = false; d.mk.visible = true; }
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[こたつ]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['こたつ', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
