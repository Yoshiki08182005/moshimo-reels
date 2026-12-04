// ep84_akuryoku10x (pop / arm B 体の能力が一発で10倍): もしも握力が10倍になったら？
// 型は sp_geppu2x / ep83。台本・数字・小道具は自作。
// 前提（試算）: ふつうの握力 45kg（仮定。握力は30〜40代がピーク：スポーツ庁 体力・運動能力調査）
//   10倍 450kg ＝ 体重60kgの大人 7.5人分 / 100倍 4.5t ＝ ゾウ1頭分 / 1000倍 45t
//   握った物にかかる圧 ＝ 力 ÷ 手の接触面積100cm²（仮定）: 10倍 0.44MPa≒4.4気圧 / 100倍 4.4MPa≒44気圧（深海440m） / 1000倍 44MPa ＝ ふつうのコンクリート（約24MPa）の約1.8倍
//   卵を持つ力 0.5kg（仮定）×10＝5kg、卵は約3kgで割れる（目安）。握手 10kg（仮定）×10＝100kg
//   筋力は筋肉の断面積に比例 → 太さ（周り）は√倍。前腕の周り26cm（仮定）: 10倍 82cm＝ウエストなみ / 1000倍 8.2m＝直径2.6m
import { run, THREE, V, clamp, ease, canvasTex } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep84_akuryoku10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#8fd8ff', '#eaf6ff', '#ffd23a'];
const WATER = M('#7fd6ff', 0.15);

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // pet bottle (origin = bottom)
  { const g = G(); cyl(0.075, 0.075, 0.3, M('#bfeaff', 0.15), 0, 0.15, 0, g); cyl(0.077, 0.077, 0.09, '#ff6f5a', 0, 0.15, 0, g);
    cyl(0.075, 0.035, 0.06, M('#bfeaff', 0.15), 0, 0.33, 0, g); reg('bottle', g); }
  reg('cap', cyl(0.035, 0.035, 0.035, '#ffffff'));
  // water jet (origin = bottom, grows with scale.y)
  { const g = G(); const c = cyl(0.05, 0.08, 1, WATER, 0, 0.5, 0, g); c.castShadow = false; reg('jet', g); }
  // water drops (items)
  { const g = G(); g.userData.items = []; for (let i = 0; i < 18; i++) g.userData.items.push(sph(0.045, WATER, 0, 0, 0, g, 1, 1.3, 1)); reg('drops', g); }
  // grip meter (handle + dial)
  { const g = G(); rbox(0.12, 0.3, 0.08, 0.03, '#3f6fd8', 0, 0, 0, g); const d = cyl(0.09, 0.09, 0.03, '#ffffff', 0, 0.22, 0, g); d.rotation.x = Math.PI / 2;
    const n = rbox(0.012, 0.075, 0.01, 0.004, RED, 0, 0.25, 0.02, g); g.userData.needle = n; reg('meter', g); }
  // elephant (simple, original)
  { const g = G(); const gray = M('#9aa3b5', 0.7); sph(0.6, gray, 0, 0.75, 0, g, 1.25, 0.85, 0.9); sph(0.36, gray, 0.75, 0.95, 0, g);
    for (const [x, z] of [[-0.4, 0.3], [-0.4, -0.3], [0.4, 0.3], [0.4, -0.3]]) cyl(0.15, 0.15, 0.5, gray, x, 0.25, z, g);
    const tr = cyl(0.07, 0.11, 0.5, gray, 1.05, 0.7, 0, g); tr.rotation.z = 0.25;
    for (const z of [0.3, -0.3]) sph(0.26, M('#b7bfce', 0.7), 0.6, 1.0, z, g, 0.3, 1, 1);
    for (const z of [0.16, -0.16]) sph(0.04, '#1b1b1f', 1.0, 1.05, z * 0.9, g);
    reg('elephant', g); }
  // onigiri (single)
  { const g = G(); sph(0.15, M('#ffffff', 0.85), 0, 0, 0, g, 1, 0.9, 0.55); rbox(0.13, 0.11, 0.17, 0.02, '#1f3b2a', 0, -0.09, 0, g);
    reg('onigiri1', g); }
  // concrete block + debris
  reg('block', rbox(0.5, 0.4, 0.4, 0.02, '#b8b8b0'));
  { const g = G(); g.userData.items = []; for (let i = 0; i < 14; i++) g.userData.items.push(rbox(0.1 + (i % 3) * 0.04, 0.08, 0.1, 0.01, i % 2 ? '#b8b8b0' : '#a3a39a', 0, 0, 0, g)); reg('debris', g); }
  { const g = G(); g.userData.items = []; const dm = M('#e9e4da', 1); for (let i = 0; i < 6; i++) g.userData.items.push(sph(0.16, dm, 0, 0, 0, g)); reg('dust', g); }
  reg('stand', rbox(0.7, 0.75, 0.6, 0.04, '#7a5a3f'));
  // egg yolk splat
  reg('splat', sph(0.12, M('#ffcf3a', 0.3), 0, 0, 0, null, 1, 0.25, 1));
  { const g = G(); g.userData.items = []; for (let i = 0; i < 6; i++) g.userData.items.push(rbox(0.05, 0.04, 0.012, 0.005, '#fff5e1', 0, 0, 0, g)); reg('shell', g); }
  // door frame
  { const g = G(); const wood = '#a86b3c'; rbox(0.12, 2.1, 0.2, 0.02, wood, -0.5, 1.05, 0, g); rbox(0.12, 2.1, 0.2, 0.02, wood, 0.5, 1.05, 0, g); rbox(1.12, 0.12, 0.2, 0.02, wood, 0, 2.1, 0, g);
    rbox(1.6, 2.4, 0.1, 0.02, '#fff3df', -1.35, 1.2, 0, g); rbox(1.6, 2.4, 0.1, 0.02, '#fff3df', 1.35, 1.2, 0, g); rbox(3.9, 0.4, 0.1, 0.02, '#fff3df', 0, 2.36, 0, g); reg('door', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
// thick arms: scale the upper-arm and forearm capsules sideways
function bigArms(u, f) { for (const a of u.arms) { a.s.children[0].scale.set(f, 1, f); a.el.children[0].scale.set(f, 1, f); a.hand.scale.setScalar(Math.min(2.2, 0.6 + 0.4 * f)); } }
// bottle in the right hand in front of the chest; squeeze 0..1
function holdBottle(s, u, sq = 0, hx = 0.5) { const p = facePt(s, hx, -0.38, 0.32); u.reach('R', p); u.hand('R', 'gu');
  const b = s.P.bottle; b.visible = true; b.position.set(p.x, p.y - 0.17, p.z + 0.02); b.scale.set(1 - 0.55 * sq, 1 + 0.1 * sq, 1 - 0.55 * sq); return b; }
function jet(s, b, h) { const j = s.P.jet; j.visible = h > 0.01; j.position.set(b.position.x, b.position.y + 0.38, b.position.z); j.scale.set(1, h, 1); }
function rain(s, lt, t0, cx, cz) { const g = s.P.drops; if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((d, i) => { const ph = ((lt - t0) * 0.9 + i * 0.137) % 1; const a = i * 2.39, r = 0.25 + (i % 5) * 0.22;
    d.position.set(cx + Math.cos(a) * r, 4.2 - 4.0 * ph, cz + Math.sin(a) * r * 0.6); }); }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + Math.cos(a) * 1.1 * sp * e, o.y + (1.2 * e - 1.6 * e * e) * sp + 0.1, o.z + Math.sin(a) * 0.8 * sp * e + 0.6 * e);
    it.rotation.set(e * (3 + i), e * 2, e * (i % 5)); }); }
function dust(s, lt, t0, x, y, z) { const g = s.P.dust; if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((d, i) => { const e = k(lt, t0, t0 + 0.9); const a = i / 6 * Math.PI * 2; d.visible = e < 1; d.position.set(x + Math.cos(a) * 0.7 * e, y + 0.3 * e, z + Math.sin(a) * 0.4 * e); d.scale.setScalar(0.08 * (1 + e)); }); }

const plan = [
  // 0) cold open: squeeze a pet bottle -> a water geyser shoots into the sky, the cap lands on his head -> push in: soaked "…あいた♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [0.0, 1.9, 6.6], p1: [0.12, 1.5, 2.05], l0: [0.2, 1.6, 0], l1: [0.05, 1.42, 0], hold: 1.2, dur: 1.4 },
    shake: [[0.12, 0.07, 0.5]], lines: [[0.12, 0.7]],
    sfx: [[0.1, 'impact_doon', -10], [0.14, 'whoosh_gust', -9], [0.4, 'whoosh_swing', -12], [1.7, 'comic_pico', -12], [2.3, 'text_tin', -11]],
    stamps: [{ t: 0.1, text: 'ブシャーーッ!!', x: 540, y: 1420, rot: -6, color: YEL, size: 88, dur: 1.0 },
      { t: 2.1, text: '…あいた♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 64, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0.2); const sq = ease(k(lt, 0.0, 0.15));
      if (lt < 1.25) { const b = holdBottle(s, u, sq); const jh = lt < 0.12 ? 0 : 7 * ease(k(lt, 0.12, 0.35)) * (1 - k(lt, 0.95, 1.25));
        jet(s, b, jh); u.arm('L', 0.6, 0.9, 0.3); u.hand('L', 'pa');
        u.face(lt < 0.12 ? { lid: 0.4, brow: 0.6, look: [0, 0], mouth: 'flat' } : { lid: 0, brow: -1, browY: 1, look: [0, 0.6], mouth: 'o', open: 0.9 }); }
      else { u.arm('L', 0.3, 0.5, 0.2); u.arm('R', 0.3, 0.5, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
        u.face(lt > 1.9 ? { lid: 0.55, brow: 0.4, look: [0, 0], mouth: 'smile' } : { lid: 0.1, brow: -0.6, look: [0, 0.5], mouth: 'o', open: 0.5 });
        u.head.rotation.z = 0.12 * ease(k(lt, 1.9, 2.3)); }
      if (lt < 1.8) rain(s, lt, 0.5, 0.5, 0.4);
      const c = s.P.cap; c.visible = lt > 0.12; const ce = k(lt, 0.12, 1.4);
      const top = facePt(s, 0.05, 0.43, 0.05); c.position.set(top.x, lt < 1.4 ? top.y + 4.5 * Math.sin(Math.PI * ce) : top.y, top.z); c.rotation.set(lt * 9 * (lt < 1.4), 0, lt < 1.4 ? lt * 5 : 0.2); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ff8a5a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '10倍!?', x: 790, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.15); const p = facePt(s, 0.2, -0.5, 0.42); u.reach('R', p); u.hand('R', 'gu');
      const m = s.P.meter; m.visible = true; m.position.set(p.x, p.y - 0.02, p.z + 0.03); m.userData.needle.rotation.z = -0.4 - 2.2 * ease(k(lt, 2.0, 2.4));
      u.arm('L', lt > 2.2 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.6, look: [0.4, -0.3], mouth: 'flat' }); } },
  // 2) fact: 45 kg -> 450 kg = 7 adults
  { sc: 'st', say: ['fact'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['握力', '450kg'],
    cam: { p0: [0.0, 1.5, 5.2], p1: [0.0, 1.45, 4.8], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.0, 'comic_pico', -12], [3.2, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '握力 45 → [450キロ]', y: 450, size: 76, border: CY, sub: '45kgは仮定（試算）' }] : []; },
    note: '握力は30〜40代がピーク（スポーツ庁）',
    tags(lt) { const t0 = 3.0; return lt > t0 ? [{ t: t0, text: '大人7人分（60kg×7.5）', x: 540, y: 1560, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0, 0, 0); const p = facePt(s, 0.2, -0.5, 0.42); u.reach('R', p); u.hand('R', 'gu');
      const m = s.P.meter; m.visible = true; m.position.set(p.x, p.y - 0.02, p.z + 0.03); m.userData.needle.rotation.z = lt < 1.8 ? -0.5 : -2.9 + Math.sin(lt * 30) * 0.05;
      const w = s.hero2; w.visible = true; w.position.set(-0.75, 0, -0.2); w.rotation.set(0, 0.35, 0); const v = w.userData;
      v.arm('L', 0.3, 0.3, 0.3); v.arm('R', 0.3, 0.3, 0.3); v.face(lt > 1.9 ? { lid: 0, brow: -0.8, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.2, look: [0.6, 0], mouth: 'smile' });
      u.arm('L', 0.4, 0.5, 0.3); u.face(lt > 1.8 ? { lid: 0.2, brow: 0.8, look: [0, 0], mouth: 'smile' } : { lid: 0.5, brow: 0.8, look: [0.3, -0.3], mouth: 'flat' }); },
    hero2: true },
  // 3) bottle: 4 atm inside -> fountain (cold-open payoff)
  { sc: 'st', say: ['bottle'], pre: 0.12, pal: HOOK, show: [], hud: ['ボトルの中', '4気圧'], hudColor: YEL,
    cam: { p0: [0.0, 1.8, 6.2], p1: [0.0, 1.75, 5.8], l0: [0.0, 1.5, 0] },
    lines: [[1.4, 0.6]], shake: [[1.4, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [1.4, 'whoosh_gust', -9], [1.5, 'impact_don', -12], [2.6, 'comic_fall', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '中の圧 [4.4気圧]', y: 430, size: 78, border: YEL, sub: '450kg÷手のひら100cm²（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: '水が噴水に', x: 540, y: 1560, h: 104, bg: CY }] : []; },
    stamps: [{ t: 1.4, text: 'ブシャーッ!', x: 300, y: 1200, rot: -8, color: YEL, size: 70, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0.1); const b = holdBottle(s, u, ease(k(lt, 1.25, 1.4)));
      jet(s, b, lt < 1.4 ? 0 : 6 * ease(k(lt, 1.4, 1.65))); rain(s, lt, 1.8, 0, 0.1); u.arm('L', 0.4, 0.5, 0.3); u.hand('L', 'pa');
      const c = s.P.cap; c.visible = lt > 1.4; c.position.set(b.position.x, b.position.y + 0.4 + 6 * k(lt, 1.4, 1.9), b.position.z);
      u.face(lt > 1.4 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.7], mouth: 'o', open: 0.9 } : { lid: 0.5, brow: 0.3, look: [0.2, -0.3], mouth: 'flat' }); } },
  // 4) x100: 4.5 t -> an elephant in one hand
  { sc: 'st', say: ['x100'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff8a5a'], show: [], hud: ['100倍', '4.5トン'], hudColor: YEL,
    cam: { p0: [0.2, 1.9, 7.6], p1: [0.2, 1.85, 7.1], l0: [0.25, 1.75, 0] },
    lines: [[1.2, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.2, 'giant_step', -11], [1.3, 'whoosh_swing', -12], [2.4, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '100倍 [4.5トン]', y: 430, size: 80, border: YEL, sub: '45kg×100（試算）' }] : []; },
    tags(lt) { const t0 = 1.9; return lt > t0 ? [{ t: t0, text: 'ゾウ1頭を片手で', x: 540, y: 1600, h: 104, bg: YEL }] : []; },
    stamps: [{ t: 1.2, text: 'ヒョイッ', x: 820, y: 1250, rot: 6, color: RED, size: 64, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.3, 0, 0.2, 0.15); const e = ease(k(lt, 1.2, 1.7));
      const el = s.P.elephant; el.visible = true; el.scale.setScalar(0.7); el.position.set(0.35, 1.62 * e, 0.0); el.rotation.set(0, -0.3, 0.08 * Math.sin(lt * 3) * e);
      if (e > 0.2) { u.reach('R', V(0.18, 0.05 + 1.62 * e, 0.15)); u.hand('R', 'pa'); } else { u.arm('R', 0.4, 0.4, 0.3); }
      u.arm('L', 0.2, 0.4, 0.2); u.hand('L', 'pa');
      u.face(lt > 1.7 ? { lid: 0.3, brow: 0.6, look: [-0.2, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.2, look: [0.8, 0], mouth: 'flat' }); } },
  // 5) onigiri: 44 atm = 440 m deep -> rock hard
  { sc: 'st', say: ['onigiri'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: [], hud: ['おにぎり', '44気圧'], hudColor: YEL,
    cam: { p0: [0.05, 1.45, 3.9], p1: [0.05, 1.45, 3.6], l0: [0.05, 1.25, 0] },
    shake: [[0.9, 0.03, 0.3]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'crack_rock', -12], [1.7, 'impact_don', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[44気圧]＝深海440m', y: 430, size: 72, border: YEL, sub: '4.5トン÷100cm²（試算）' }] : []; },
    tags(lt) { const t0 = 1.4; return lt > t0 ? [{ t: t0, text: 'カッチカチ', x: 540, y: 1580, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 0.9, text: 'ギュッ!!', x: 800, y: 1150, rot: 8, color: RED, size: 66, dur: 0.6 }, { t: 1.7, text: 'カチーン', x: 290, y: 1250, rot: -8, color: '#ffffff', size: 60, dur: 0.8 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); const p = facePt(s, 0.0, -0.45, 0.48); u.reach('R', V(p.x + 0.12, p.y, p.z)); u.reach('L', V(p.x - 0.12, p.y, p.z)); u.hand('L', 'pa'); u.hand('R', 'pa');
      const o = s.P.onigiri1; o.visible = true; const sq = ease(k(lt, 0.85, 1.0)); o.position.copy(p); o.scale.set(1 - 0.45 * sq, 1 - 0.3 * sq, 1);
      if (lt > 1.6) { const e = k(lt, 1.6, 1.9); o.position.y = p.y + 0.3 * Math.sin(Math.PI * e); u.arm('L', 0.6, 0.3, 0.6); u.arm('R', 0.6, 0.3, 0.6); }
      u.face(lt > 1.6 ? { lid: 0.2, brow: -0.8, browY: 1, look: [0, -0.4], mouth: 'o', open: 0.5 } : { lid: 0.6, brow: 0.5, look: [0, -0.4], mouth: 'smile' }); } },
  // 6) x1000: 45 t -> concrete block crushed
  { sc: 'st', say: ['x1000'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hud: ['1000倍', '45トン'], hudColor: RED,
    cam: { p0: [0.3, 1.55, 5.0], p1: [0.3, 1.5, 4.6], l0: [0.3, 1.15, 0] },
    lines: [[1.5, 0.6]], shake: [[1.5, 0.06, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.5, 'crack_rock', -9], [1.55, 'collapse', -13], [2.6, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1000倍 [45トン]', y: 430, size: 80, border: RED, sub: '圧44MPa＝コンクリートの1.8倍（試算）' }] : []; },
    tags(lt) { const t0 = 2.1; return lt > t0 ? [{ t: t0, text: 'コンクリートも粉々', x: 540, y: 1580, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.5, text: 'バキィッ!!', x: 790, y: 1150, rot: 8, color: RED, size: 72, dur: 0.8 }],
    act(lt, s) { const st = s.P.stand; st.visible = true; st.position.set(0.55, 0.375, 0.35);
      const b = s.P.block; b.visible = lt < 1.5; b.position.set(0.55, 0.95, 0.35);
      burstItems(s.P.debris, lt, 1.5, V(0.55, 0.95, 0.35), 1, 1.1); dust(s, lt, 1.5, 0.55, 0.85, 0.35);
      const u = heroAt(s, -0.25, 0, 0.1, 0.35);
      if (lt < 1.5) { u.reach('R', V(0.42, 1.12, 0.38)); u.hand('R', 'gu'); } else { u.arm('R', 1.2, 0.5, 0.3); u.hand('R', 'pa'); }
      u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
      u.face(lt > 1.5 ? { lid: 0, brow: -1, browY: 1, look: [0.6, -0.2], mouth: 'o', open: 0.8 } : { lid: 0.5, brow: 0.8, look: [0.6, -0.3], mouth: 'flat' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) egg: everyday grip x10 -> every egg crushed
  { sc: 'st', say: ['egg'], pre: 0.12, pal: ['#ffcf6b', '#fff6e0', '#ff5a4f'], show: [], hud: ['力加減', '×10'], hudColor: RED,
    cam: { p0: [0.05, 1.45, 3.9], p1: [0.05, 1.45, 3.6], l0: [0.05, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'crack_rock', -14], [1.7, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '持つだけで [5キロ]', y: 430, size: 76, border: RED, sub: 'ふつう0.5kg×10、卵は約3kgで割れる' }] : []; },
    note: '0.5kg・3kgは目安（試算）',
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: '毎朝 卵が全滅', x: 540, y: 1580, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.6, text: 'グシャッ', x: 800, y: 1200, rot: 8, color: YEL, size: 68, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); const p = facePt(s, 0.15, -0.5, 0.45); u.reach('R', p); u.hand('R', lt < 1.6 ? 'pa' : 'gu');
      const eg = s.P.egg; eg.visible = lt < 1.6; eg.position.set(p.x, p.y + 0.05, p.z + 0.05);
      const sp = s.P.splat; sp.visible = lt >= 1.6; sp.position.set(p.x, p.y - 0.05, p.z + 0.08); sp.scale.set(0.12, 0.05, 0.12);
      burstItems(s.P.shell, lt, 1.6, V(p.x, p.y, p.z + 0.05), 0.4, 0.7);
      u.arm('L', 0.4, 0.5, 0.3); u.hand('L', 'pa');
      u.face(lt > 1.6 ? { lid: 0.3, brow: -1, browY: 1, look: [0.2, -0.4], mouth: 'o', open: 0.6 } : { lid: 0.6, brow: 0.3, look: [0.2, -0.4], mouth: 'smile' }); } },
  // 9) handshake: 100 kg -> "いたたた"
  { sc: 'st', say: ['shake'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ff5a4f'], show: [], hero2: true, hud: ['握手', '100kg'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 5.0], p1: [0.0, 1.45, 4.7], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_shock2', -13], [1.7, 'comic_tsukkomi', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '握手 [100キロ]', y: 430, size: 80, border: RED, sub: 'ふつう10kg（仮定）×10' }] : []; },
    tags(lt) { const t0 = 1.7; return lt > t0 ? [{ t: t0, text: '握手はそっと指1本', x: 540, y: 1580, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 0.9, text: 'ギュッ!!', x: 540, y: 1180, rot: -6, color: RED, size: 64, dur: 0.6 }, { t: 1.4, text: 'いたたた', x: 260, y: 1000, rot: -8, color: '#ffffff', size: 58, dur: 1.2 }],
    act(lt, s) { const c = V(0, 0.98, 0.3); const u = heroAt(s, 0.65, 0, 0, -0.35); u.reach('L', c); u.hand('L', 'gu'); u.arm('R', 0.2, 0.4, 0.2);
      const w = s.hero2; w.visible = true; w.position.set(-0.65, 0, 0); w.rotation.set(0, 0.35, 0); const v = w.userData; v.reach('R', c); v.hand('R', 'gu');
      const ouch = lt > 0.9; v.body.rotation.z = ouch ? -0.12 + 0.04 * Math.sin(lt * 25) : 0; v.arm('L', ouch ? 2.4 : 0.2, 0.6, 0); v.hand('L', 'pa');
      v.face(ouch ? { lid: 0.95, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.3, look: [0.5, 0], mouth: 'smile' });
      u.face(ouch ? { lid: 0, brow: -0.8, browY: 1, look: [-0.5, 0], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.3, look: [-0.5, 0], mouth: 'smile' }); } },
  // 10) muscles x10 -> arms as thick as a waist (82 cm around)
  { sc: 'st', say: ['arm'], pre: 0.12, pal: ['#ff9a5a', '#fff1e4', '#3f6fd8'], show: [], hud: ['腕の周り', '82cm'], hudColor: RED,
    cam: { p0: [0.0, 1.45, 4.6], p1: [0.0, 1.45, 4.3], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_boyon', -11], [2.0, 'comic_fall', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '腕の周り [82cm]', y: 430, size: 78, border: RED, sub: '26cm×√10（筋力∝断面積・試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'ウエストなみ', x: 280, y: 1580, h: 96, bg: YEL }, { t: t0 + 0.4, text: '袖に入らない', x: 790, y: 1580, h: 96, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 0.9, text: 'ムキッ', x: 820, y: 1150, rot: 8, color: YEL, size: 64, dur: 0.8 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); bigArms(u, 1 + 2.2 * ease(k(lt, 0.8, 1.2)));
      u.arm('L', 0.2, 1.3, 1.6); u.arm('R', 0.2, 1.3, 1.6); u.hand('L', 'gu'); u.hand('R', 'gu');
      u.face(lt > 1.8 ? { lid: 0.1, brow: -0.8, browY: 1, look: [0.5, -0.2], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: 0.8, look: [0, 0], mouth: 'smile' }); } },
  // 11) x1000: arms 2.6 m thick -> can't get through the door
  { sc: 'st', say: ['arm1000'], pre: 0.12, pal: ['#7fc8ff', '#bfe6a8', '#7fc8ff'], show: [], hud: ['腕の太さ', '2.6m'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 6.2], p1: [0.0, 1.55, 5.8], l0: [0.0, 1.3, 0] },
    shake: [[1.6, 0.05, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.6, 'impact_don', -10], [2.6, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '腕の太さ [2.6m]', y: 430, size: 78, border: RED, sub: '周り26cm×√1000＝8.2m（試算）' }] : []; },
    tags(lt) { const t0 = 2.1; return lt > t0 ? [{ t: t0, text: 'ドアを通れない', x: 540, y: 1600, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.6, text: 'ゴンッ', x: 800, y: 1150, rot: 8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { const d = s.P.door; d.visible = true; d.position.set(0, 0, -0.6);
      const z = lt < 1.6 ? 0.9 - 0.7 * ease(k(lt, 0.4, 1.6)) : 0.2 + 0.08 * Math.sin(Math.PI * k(lt, 1.6, 1.9));
      const u = heroAt(s, 0, 0, z, Math.PI); bigArms(u, 4.6); u.arm('L', 0.1, 0.5, 0); u.arm('R', 0.1, 0.5, 0); u.hand('L', 'gu'); u.hand('R', 'gu');
      if (lt > 2.0) { s.hero.rotation.y = Math.PI * (1 - ease(k(lt, 2.0, 2.4))); }
      u.face(lt > 2.2 ? { lid: 0.3, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.5 } : { lid: 0.3, brow: 0, look: [0, 0], mouth: 'flat' }); } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.45, 4.8], p1: [0.05, 1.45, 4.6], l0: [0, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0.04 * Math.abs(Math.sin(lt * 3)), 0); const b = holdBottle(s, u, 0, 0.22);
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
// reset the per-character extras every frame
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); bigArms(u, 1); for (const am of u.arms) am.hand.scale.setScalar(1); }
  for (const n of ['bottle', 'cap', 'jet', 'drops', 'meter', 'elephant', 'onigiri1', 'block', 'debris', 'dust', 'stand', 'splat', 'shell', 'door', 'egg']) if (s.P[n]) s.P[n].visible = false;
  s.hero.scale.setScalar(1); s.P.bottle.scale.set(1, 1, 1); s.P.onigiri1.scale.set(1, 1, 1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも握力が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['握力', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
