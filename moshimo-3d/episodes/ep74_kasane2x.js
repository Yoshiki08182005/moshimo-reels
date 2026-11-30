// ep74_kasane2x (pop / arm C ニュース起点: 12月＝冬本番・重ね着): もしも着る服が毎日2倍になったら？
// 型は sp_geppu2x / ep72。台本・数字・小道具は自作。
// 前提（試算）:
//   今 3枚（肌着・シャツ・セーター、仮定）→ 毎日2倍: 3,6,12,24,48,96,192（7日目）
//   1枚 平均300g（仮定）: 24枚 7.2kg（ランドセル1.2kg（仮定）の6個）/ 192枚 57.6kg
//   1枚の厚さ3mm（仮定）・体のはば30cm: 48枚 30+2×14.4=58.8cm / 96枚 87.6cm（室内ドア 約80cm＝目安）
//   着る 1枚10秒・脱ぐ 1枚5秒（仮定）: 12枚 2分 / 192枚 着る32分・脱ぐ16分
//   洗濯機 8kg（仮定）: 57.6÷8=7.2回
//   暖房の設定温度1℃下げで約10%節電（目安・民間メディアの紹介値）
import { run, THREE, V, clamp, ease, canvasTex, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep74_kasane2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#5a8cff', '#eaf1ff', '#ff7a5a'];
const NP = 7, NC = 12;
const CLOTH = ['#e8574e', '#3f6fd8', '#7bd88f', '#ffd23a', '#c79bff', '#ff9fc8', '#ffffff', '#35b0a0'];

const tex = (w, h, draw) => new THREE.MeshBasicMaterial({ map: canvasTex(w, h, draw), transparent: true });
function plate(w, h, pw, ph, draw) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), tex(pw, ph, draw)); }
const torus = (R, r, m, y, parent) => { const t = new THREE.Mesh(new THREE.TorusGeometry(R, r, 10, 40), M(m)); t.castShadow = true; t.rotation.x = Math.PI / 2; t.position.y = y; parent.add(t); return t; };

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // layered-clothes puff (unit sphere, scaled per shot): knit body + stripes + collar
  { const g = G(); sph(1, '#e8574e', 0, 0, 0, g);
    [[-0.55, '#ffffff'], [-0.2, '#3f6fd8'], [0.2, '#ffd23a'], [0.55, '#7bd88f']].forEach(([y, c]) => torus(Math.sqrt(1 - y * y) * 1.005, 0.045, c, y, g));
    torus(0.42, 0.09, '#ffffff', 0.9, g); torus(0.36, 0.08, '#3f6fd8', 0.97, g); reg('puff', g); }
  // door in a wall (origin = floor centre)
  { const g = G(); const wc = '#f3e6d0';
    rbox(1.3, 2.8, 0.14, 0.03, wc, -1.1, 1.4, 0, g); rbox(1.3, 2.8, 0.14, 0.03, wc, 1.1, 1.4, 0, g); rbox(0.9, 0.5, 0.14, 0.03, wc, 0, 2.55, 0, g);
    const postL = rbox(0.1, 2.3, 0.2, 0.02, '#b07a45', -0.5, 1.15, 0.02, g), postR = rbox(0.1, 2.3, 0.2, 0.02, '#b07a45', 0.5, 1.15, 0.02, g), top = rbox(1.1, 0.1, 0.2, 0.02, '#b07a45', 0, 2.33, 0.02, g);
    const panel = G(); rbox(0.88, 2.24, 0.06, 0.02, '#c98a50', 0, 0, 0, panel); sph(0.045, '#ffd23a', 0.34, -0.1, 0.05, panel); panel.position.set(0, 1.12, 0.03); g.add(panel);
    g.userData.parts = { postL, postR, top, panel }; reg('door', g); }
  // folded clothes stack (origin = bottom)
  { const g = G(); g.userData.items = [];
    for (let i = 0; i < NC; i++) { const b = rbox(0.5, 0.075, 0.38, 0.03, CLOTH[i % CLOTH.length], 0, 0.04 + i * 0.08, 0, g); b.rotation.y = ((i * 0.37) % 0.3) - 0.15; g.userData.items.push(b); }
    reg('stack', g); }
  // randoseru x6 (origin = bottom)
  { const g = G(); for (let i = 0; i < 6; i++) { const r = G(); rbox(0.3, 0.34, 0.2, 0.05, '#d83a3a', 0, 0.17, 0, r); rbox(0.31, 0.2, 0.04, 0.03, '#b82a2a', 0, 0.26, 0.11, r); sph(0.025, '#ffd23a', 0, 0.16, 0.13, r);
      r.position.set((i % 3 - 1) * 0.33, Math.floor(i / 3) * 0.35, 0); g.add(r); } reg('rando', g); }
  // snowman (origin = bottom)
  { const g = G(); sph(0.34, '#ffffff', 0, 0.32, 0, g); sph(0.24, '#ffffff', 0, 0.82, 0, g);
    for (const x of [-0.08, 0.08]) sph(0.03, '#1b1b1f', x, 0.88, 0.21, g);
    const n = cyl(0.0, 0.04, 0.16, '#ff8a3a', 0, 0.82, 0.3, g); n.rotation.x = Math.PI / 2; cyl(0.17, 0.19, 0.2, '#3f6fd8', 0, 1.1, 0, g); reg('snowman', g); }
  // toilet (origin = bottom)
  { const g = G(); cyl(0.2, 0.15, 0.38, '#ffffff', 0, 0.19, 0.05, g); torus(0.2, 0.035, '#e8eef5', 0.4, g).position.z = 0.05; rbox(0.42, 0.46, 0.18, 0.04, '#ffffff', 0, 0.62, -0.18, g); reg('toilet', g); }
  // washing machine (origin = bottom) + clothes heap on top
  { const g = G(); rbox(0.72, 0.86, 0.66, 0.06, '#f4f6fa', 0, 0.43, 0, g); const d = cyl(0.22, 0.22, 0.04, '#8fd3ff', 0, 0.42, 0.33, g); d.rotation.x = Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.03, 10, 30), M('#9aa4b5')); rim.position.set(0, 0.42, 0.35); g.add(rim); rbox(0.6, 0.08, 0.04, 0.02, '#3f6fd8', 0, 0.76, 0.33, g);
    g.userData.items = []; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.25 * Math.sqrt((i + 0.5) / 14); g.userData.items.push(sph(0.15, CLOTH[i % CLOTH.length], r * Math.cos(a), 0.92 + (0.25 - r) * 0.8 + (i > 9 ? 0.18 : 0), r * Math.sin(a), g, 1.2, 0.6, 1)); }
    reg('washer', g); }
  // heater (origin = bottom)
  { const g = G(); rbox(0.62, 0.66, 0.26, 0.05, '#eeeeee', 0, 0.36, 0, g); const gr = rbox(0.5, 0.42, 0.04, 0.02, '#ff8a3a', 0, 0.38, 0.13, g); g.userData.grill = gr; reg('heater', g); }
  // sweat drops
  { const g = G(); g.userData.items = [[-0.42, 0.12], [0.44, 0.05], [0.36, 0.3]].map(([x, y]) => sph(0.05, M('#7fd7ff', 0.2), x, y, 0.2, g, 0.8, 1.2, 0.8)); reg('sweat', g); }
  // day calendar 1..7
  { const g = G(); rbox(0.78, 0.92, 0.05, 0.04, '#ffffff', 0, 0, 0, g); rbox(0.78, 0.2, 0.06, 0.04, RED, 0, 0.38, 0, g); g.userData.items = [];
    for (let i = 0; i < NP; i++) { const p = plate(0.7, 0.62, 280, 248, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 280, 248); c.fillStyle = i === NP - 1 ? RED : '#2c3b6b';
      c.font = 'bold 150px sans-serif'; c.textAlign = 'center'; c.fillText(String(i + 1), 140, 150); c.font = 'bold 54px sans-serif'; c.fillText('日目', 140, 228); });
      p.position.set(0, -0.08, 0.035 + (NP - i) * 0.002); g.add(p); g.userData.items.push(p); }
    reg('cal', g); }
}

// hero at (x, z) wearing a puff of radius r (0 = no puff)
function dress(s, x, z, r, o = {}) {
  s.P.cal.visible = false;
  s.hero.visible = true; s.hero.position.set(x, o.y || 0, z); s.hero.rotation.set(0, o.ry || 0, 0); const h = s.hero.userData;
  const p = s.P.puff; p.visible = r > 0;
  if (r > 0) { const sy = Math.min(0.42, 0.3 + r * 0.25); p.position.set(x, (o.y || 0) + 0.74 + (sy - 0.36) * 0.3, z); p.rotation.set(0, o.ry || 0, 0); p.scale.set(r * (o.sqx || 1), sy, r * 0.92); }
  const out = r > 0 ? clamp(0.3 + r * 1.2, 0, 1.4) : 0.2;
  h.arm('L', 0.3, out, 0.2); h.arm('R', 0.3, out, 0.2); h.hand('L', 'pa'); h.hand('R', 'pa');
  return h;
}
function sweat(s, lt, on = true) { const sw = s.P.sweat; sw.visible = on; const hp = s.hero.position; sw.position.set(hp.x, hp.y + 1.48, hp.z);
  sw.userData.items.forEach((d, i) => { d.position.y = [0.12, 0.05, 0.3][i] - ((lt * 0.6 + i * 0.3) % 1) * 0.25; }); }
function calDay(s, d, x = 1.0, y = 2.05) { const c = s.P.cal; c.visible = true; c.position.set(x, y, -1.4); c.scale.setScalar(1.0); c.userData.items.forEach((p, i) => { p.visible = i >= d - 1; p.position.set(0, -0.08, 0.035 + (NP - i) * 0.002); p.rotation.set(0, 0, 0); }); }
function stack(s, n, x, z) { const g = s.P.stack; g.visible = true; g.position.set(x, 0, z); g.userData.items.forEach((b, i) => { b.visible = i < n; }); return V(x, 0.08 + n * 0.08, z); }
function doorReset(s) { const d = s.P.door; d.visible = true; d.position.set(0, 0, 0); const { postL, postR, top, panel } = d.userData.parts;
  postL.position.set(-0.5, 1.15, 0.02); postL.rotation.set(0, 0, 0); postR.position.set(0.5, 1.15, 0.02); postR.rotation.set(0, 0, 0); top.position.set(0, 2.33, 0.02); top.rotation.set(0, 0, 0);
  panel.visible = true; panel.position.set(0, 1.12, 0.03); panel.rotation.set(0, 0, 0); return d; }
// door bursts at t0 as the puffed hero pushes through toward the camera
function doorBurst(s, lt, t0, r = 0.85) {
  const d = s.P.door; d.visible = true; d.position.set(0, 0, 0); const { postL, postR, top, panel } = d.userData.parts;
  const u = k(lt, t0, t0 + 0.9);
  panel.visible = true; panel.position.set(u * 2.2, 1.12 + u * 3.2 - u * u * 0.8, 0.03 + u * 2.6); panel.rotation.set(-u * 3, u * 2, -u * 5);
  postL.position.set(-0.5 - u * 0.35, 1.15 - u * 0.2, 0.02); postL.rotation.z = u * 0.5; postR.position.set(0.5 + u * 0.35, 1.15 - u * 0.2, 0.02); postR.rotation.z = -u * 0.5;
  top.position.set(0, 2.33 + u * 0.6, 0.02 + u * 0.5); top.rotation.x = -u * 1.5;
  const z = lt < t0 ? -1.2 + 0.9 * (lt / t0) : -0.3 + 1.1 * ease(k(lt, t0, t0 + 0.6));
  const bob = lt > t0 + 0.6 ? Math.abs(Math.sin((lt - t0) * 6)) * 0.03 * Math.exp(-(lt - t0)) : 0;
  return dress(s, 0, z, r, { y: bob });
}

const plan = [
  // 0) cold open: a hero puffed with 192 layers bursts through a door -> push in to the face: "…ぬくぬく♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [0.0, 1.7, 6.6], p1: [0.0, 1.6, 4.3], l0: [0.0, 1.3, 0.0], l1: [0.0, 1.5, 0.8], hold: 1.2, dur: 2.0 },
    shake: [[0.25, 0.08, 0.6]], lines: [[0.2, 0.9]],
    sfx: [[0.0, 'whoosh_gust', -10], [0.25, 'impact_don', -9], [0.3, 'crack_rock', -12], [0.32, 'text_impact', -10], [0.7, 'whoosh_swing', -14], [2.3, 'comic_boyon', -11]],
    stamps: [{ t: 0.28, text: '重ね着192枚!!', x: 540, y: 1540, rot: -6, color: YEL, size: 76, dur: 1.15 },
      { t: 2.2, text: '…ぬくぬく♪', x: 560, y: 1440, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const h = doorBurst(s, lt, 0.25);
      if (lt < 1.4) { h.face({ lid: 0, brow: 0.9, browY: 1, look: [0, 0.3], mouth: 'o', open: 0.9 }); h.arm('L', 0.9, 1.2, 0.3); h.arm('R', 0.9, 1.2, 0.3); }
      else { h.face({ lid: 0.55, brow: 0.6, browY: 0.5, look: [0, 0], mouth: 'smile' }); s.hero.userData.head.rotation.z = 0.12 * ease(k(lt, 1.8, 2.2)); } } },
  // 1) title: normal hero picks up a sweater from the pile
  { sc: 'st', say: ['hook'], pal: ['#7aa8ff', '#eef4ff', '#ff7a5a'], show: [],
    cam: { p0: [0.0, 1.5, 4.9], p1: [0.0, 1.45, 4.6], l0: [0.0, 1.25, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_surprise', -12]],
    stamps: [{ t: 2.3, text: '毎日2倍!?', x: 800, y: 1090, rot: 8, color: RED, size: 74, dur: 1.1 }],
    act(lt, s) { const h = dress(s, -0.2, 0, 0); const top = stack(s, 4, 0.55, 0.3); h.reach('R', V(0.5, top.y + 0.05, 0.3)); h.hand('R', 'gu');
      if (lt < 2.2) h.face({ lid: 0.4, brow: 0.3, look: [0.5, -0.4], mouth: 'smile' }); else h.face({ lid: 0, brow: 0.9, browY: 1, look: [0, 0.2], mouth: 'o', open: 1 }); } },
  // 2) tomorrow is December; 3 layers now (shivering)
  { sc: 'st', say: ['now'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['重ね着', '3枚'],
    cam: { p0: [0.0, 1.5, 4.9], p1: [0.0, 1.45, 4.6], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'amb_wind', -16], [1.9, 'text_pa', -10]],
    cards(lt) { return lt < 1.6 ? (lt > 0.3 ? [{ t: 0.3, text: 'あしたから [12月]', y: 480, size: 74, border: CY, sub: '冬本番' }] : [])
      : [{ t: 1.6, text: '今は [3枚] 重ね着', y: 480, size: 76, border: CY, sub: '肌着・シャツ・セーター（仮定）' }]; },
    note: '1枚 平均300g・厚さ3mmで試算',
    act(lt, s) { const h = dress(s, 0, 0, 0); calDay(s, 1, -0.9, 2.0); s.hero.position.x = Math.sin(lt * 40) * 0.008;
      h.arm('L', 0.9, 0.0, 1.4); h.arm('R', 0.9, 0.0, 1.4); h.hand('L', 'gu'); h.hand('R', 'gu'); h.face({ lid: 0.5, brow: -0.6, look: [0, 0], mouth: 'flat' }); } },
  // 3) day 3: 12 layers, 2 minutes to dress
  { sc: 'st', say: ['day3'], pre: 0.12, pal: ['#7bd88f', '#effbf1', '#ff8fb0'], show: [], hud: ['3日目', '12枚'], hudColor: YEL,
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.4], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_slide', -14], [1.9, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '3日目 [12枚]', y: 480, size: 78, border: YEL, sub: '3枚×2×2（試算）' }] : []; },
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: '1枚10秒 → 着替え2分', x: 540, y: 1560, h: 90, bg: '#ffffff' }] : []; },
    act(lt, s) { const r = 0.34 + 0.02 * ease(k(lt, 0.5, 1.5)); const h = dress(s, -0.2, 0, r); calDay(s, 3, -0.95, 2.0);
      const top = stack(s, 8, 0.65, 0.3); h.reach('R', V(0.6, top.y + 0.05, 0.3)); h.hand('R', 'gu'); h.arm('L', 0.6, 0.9, 0.6);
      h.face({ lid: 0.3, brow: 0.2, look: [0.5, -0.3], mouth: 'o', open: 0.3 }); } },
  // 4) day 4: 24 layers, 7.2 kg = 6 school bags
  { sc: 'st', say: ['day4'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hud: ['4日目', '24枚'], hudColor: YEL,
    cam: { p0: [0.1, 1.55, 5.4], p1: [0.1, 1.5, 5.0], l0: [0.1, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'giant_step', -14], [2.6, 'text_pa', -10], [2.9, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '4日目 [24枚]', y: 480, size: 78, border: YEL, sub: '重さ 300g×24＝7.2キロ（試算）' }] : []; },
    tags(lt) { const t0 = 2.5; return lt > t0 ? [{ t: t0, text: 'ランドセル1.2kgで', x: 300, y: 1560, h: 78, bg: '#ffffff' }, { t: t0 + 0.3, text: '6個ぶん!', x: 780, y: 1560, h: 104, bg: YEL }] : []; },
    act(lt, s) { const h = dress(s, -0.25, 0, 0.42, { y: -0.02 * Math.abs(Math.sin(lt * 3)) }); calDay(s, 4, -0.95, 2.0);
      const r = s.P.rando; r.visible = true; r.position.set(0.8, 0, 0.1); h.reach('R', V(0.6, 0.62, 0.15)); h.hand('R', 'pa');
      h.face(lt < 2.5 ? { lid: 0.2, brow: -0.4, look: [0.6, -0.3], mouth: 'flat' } : { lid: 0, brow: -0.9, browY: 1, look: [0, 0], mouth: 'o', open: 0.7 }); } },
  // 5) day 5: 48 layers, 59 cm wide = a snowman; hero2 normal for comparison
  { sc: 'st', say: ['day5'], pre: 0.12, pal: ['#5aa9ff', '#e6f2ff', '#ffd23a'], show: [], hero2: true, hud: ['5日目', '48枚'], hudColor: YEL,
    cam: { p0: [0.0, 1.6, 6.6], p1: [0.0, 1.55, 6.2], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'text_pa', -10], [2.8, 'comic_boyon', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '5日目 [48枚]', y: 480, size: 78, border: YEL, sub: '厚さ3mm×48＝片側14cm（試算）' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: 'ふつう 32cm', x: 250, y: 1560, h: 78, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 59cm', x: 560, y: 1560, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 2.7, text: '雪だるま!?', x: 820, y: 1160, rot: 7, color: '#ffffff', size: 70, dur: 1.3 }],
    act(lt, s) { const h = dress(s, 0.05, 0, 0.55); const sm = s.P.snowman; sm.visible = true; sm.position.set(1.05, 0, -0.2); sm.scale.setScalar(1.15);
      h.arm('L', 0.4, 1.3, 0.1 + Math.abs(Math.sin(lt * 3)) * 0.3); h.arm('R', 0.4, 1.3, 0.1); h.face({ lid: 0.5, brow: 0.6, browY: 0.5, look: [0.6, 0], mouth: 'smile' });
      const h2 = s.hero2.userData; s.hero2.position.set(-1.0, 0, 0.3); s.hero2.rotation.set(0, 0.4, 0); h2.arm('R', 1.2, 0.4, 0.5); h2.hand('R', 'pa'); h2.arm('L', 0.3, 0.3, 0.2);
      h2.face({ lid: 0, brow: 0.9, browY: 1, look: [0.7, 0], mouth: 'o', open: lt > 2.6 ? 1 : 0.4 }); } },
  // 6) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.4, 4.0], p1: [0, 1.35, 3.6], l0: [0, 1.2, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const h = dress(s, 0, 0, 0.55); h.arm('L', 0.6, 1.3, 0.6); h.arm('R', 0.6, 1.3, 0.6); h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 7) day 6: 96 layers, 88 cm -> stuck in the doorway
  { sc: 'st', say: ['day6'], pre: 0.12, pal: ['#ff8f3a', '#fff0e0', '#3f6fd8'], show: [], hud: ['6日目', '96枚'], hudColor: RED,
    cam: { p0: [0.6, 1.6, 5.6], p1: [0.5, 1.55, 5.1], l0: [0.0, 1.3, 0] },
    shake: [[1.8, 0.03, 0.4], [2.6, 0.03, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [1.8, 'comic_boyon', -11], [2.6, 'comic_boyon', -11], [2.9, 'text_pa', -10]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '6日目 [96枚]', y: 480, size: 78, border: RED, sub: 'はば 約88センチ（試算）' }] : []; },
    tags(lt) { const t0 = 2.8; return lt > t0 ? [{ t: t0, text: 'ドア 約80cm（目安）', x: 310, y: 1560, h: 78, bg: '#ffffff' }, { t: t0 + 0.3, text: '通れない', x: 790, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const d = doorReset(s); d.userData.parts.panel.visible = false;
      const push = Math.max(0, Math.sin(lt * 4)) * k(lt, 1.5, 1.8);
      const h = dress(s, 0, 0.42 - push * 0.08, 0.62, { sqx: 1 - push * 0.08 }); h.arm('L', 1.0, 0.9, 0.3); h.arm('R', 1.0, 0.9, 0.3);
      sweat(s, lt, lt > 2.2); h.face(lt < 1.5 ? { lid: 0.3, brow: 0.3, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: -1, browY: 1, look: [0, 0], mouth: 'flat', open: 0.3 }); } },
  // 8) day 7: 192 layers, 58 kg = your body weight (cold open, in place)
  { sc: 'st', say: ['day7'], pre: 0.12, pal: HOOK, show: [], hud: ['7日目', '192枚'], hudColor: RED,
    cam: { p0: [0.0, 1.7, 6.6], p1: [0.0, 1.62, 6.0], l0: [0.0, 1.3, 0.2] },
    shake: [[0.35, 0.06, 0.5]], lines: [[0.3, 0.8]],
    sfx: [[0.1, 'whoosh_gust', -11], [0.35, 'impact_don', -11], [0.4, 'crack_rock', -13], [0.7, 'text_pa', -10], [2.5, 'text_pa', -10], [2.9, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.7 ? [{ t: 0.7, text: '7日目 [192枚]', y: 480, size: 78, border: RED, sub: '重さ 57.6キロ（試算）' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: '服 57.6キロ', x: 300, y: 1560, h: 100, bg: RED, fg: '#ffffff' }, { t: t0 + 0.3, text: '≒ 体重くらい', x: 770, y: 1560, h: 86, bg: '#ffffff' }] : []; },
    act(lt, s) { const h = doorBurst(s, lt, 0.35); sweat(s, lt, lt > 2.4);
      h.face(lt < 2.4 ? { lid: 0, brow: 0.9, browY: 1, look: [0, 0.3], mouth: 'o', open: 0.6 } : { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.7 }); } },
  // 9) toilet: 16 minutes to undress
  { sc: 'st', say: ['toilet'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: [], hud: ['脱ぐのに', '16分'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 5.2], p1: [0.0, 1.45, 4.8], l0: [0.1, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_fall', -13], [2.3, 'comic_tsukkomi', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '脱ぐのに [16分]', y: 480, size: 78, border: RED, sub: '1枚5秒×192枚（試算）' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: '朝の着替えは32分', x: 540, y: 1560, h: 86, bg: '#ffffff' }] : []; },
    stamps: [{ t: 2.2, text: '間に合わない!!', x: 560, y: 1150, rot: -6, color: RED, size: 70, dur: 1.2 }],
    act(lt, s) { const t = s.P.toilet; t.visible = true; t.position.set(0.95, 0, -0.1); t.rotation.y = -0.4;
      const hop = Math.abs(Math.sin(lt * 8)) * 0.06; const h = dress(s, -0.35, 0.1, 0.72, { y: hop, ry: 0.15 });
      h.reach('R', V(0.45, 0.9, 0.2)); h.hand('R', 'pa'); h.arm('L', 0.8, 1.2, 0.8); sweat(s, lt, true);
      h.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.4 + Math.abs(Math.sin(lt * 5)) * 0.4 }); } },
  // 10) laundry 7 times a day
  { sc: 'st', say: ['wash'], pre: 0.12, pal: ['#ffcf3a', '#fff8e0', '#d84f3f'], show: [], hud: ['洗たく', '毎日7回'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.9], p1: [0.0, 1.45, 4.5], l0: [0.1, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_pico', -12], [1.5, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '洗たく 毎日[7回]', y: 480, size: 76, border: RED, sub: '57.6キロ÷8キロ（試算）' }] : []; },
    note: '洗濯機の容量8kgで試算',
    act(lt, s) { const w = s.P.washer; w.visible = true; w.position.set(0.55, 0, 0.1); w.rotation.y = -0.25; w.position.x += Math.sin(lt * 30) * 0.006;
      const h = dress(s, -0.5, 0.15, 0.42); h.reach('R', V(0.3, 1.05, 0.2)); h.hand('R', 'pa'); h.arm('L', 1.4, 0.8, 1.0);
      h.face(lt < 1.2 ? { lid: 0.3, brow: -0.3, look: [0.6, -0.2], mouth: 'flat' } : { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.8 }); } },
  // 11) good / bad news: no heater needed / drenched in sweat
  { sc: 'st', say: ['news'], pre: 0.12, pal: ['#ff9fc8', '#fff0f6', '#3f6fd8'], show: [], hud: ['重ね着2倍', 'いい・悪い'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.8], p1: [0.0, 1.45, 4.5], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'sparkle', -14], [2.3, 'text_pa', -10], [2.7, 'comic_shock2', -12]],
    cards(lt) { const t2 = 2.2; return lt < t2 ? (lt > 0.3 ? [{ t: 0.3, text: '[暖房]いらず', y: 480, size: 78, border: CY, sub: 'いいニュース' }] : [])
      : [{ t: t2, text: '[汗だく]', y: 480, size: 82, border: RED, sub: '悪いニュース' }]; },
    note: '暖房1℃下げで約10%節電（目安）',
    stamps: [{ t: 0.8, text: 'OFF', x: 820, y: 1180, rot: 6, color: CY, size: 70, dur: 1.2 }],
    act(lt, s) { const ht = s.P.heater; ht.visible = true; ht.position.set(0.85, 0, -0.1); ht.userData.grill.material = M(lt > 0.8 ? '#8a8f99' : '#ff8a3a');
      const h = dress(s, -0.2, 0.1, 0.62);
      if (lt < 2.2) { h.reach('R', V(0.7, 0.75, 0.05)); h.hand('R', 'choki'); h.face({ lid: 0.5, brow: 0.7, look: [0.3, 0], mouth: 'smile' }); }
      else { sweat(s, lt, true); h.arm('L', 0.6, 1.3, 1.0); h.arm('R', 0.6, 1.3, 1.0); h.face({ lid: 0.3, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.7 }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.45, 4.8], p1: [0.05, 1.45, 4.6], l0: [0, 1.25, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'したい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: '3枚でいい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1370, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1470, h: 68, bg: YEL }] : []; },
    act(lt, s) { const h = dress(s, 0, 0, 0.4); h.arm('L', 1.3, 0.7, 1.0); h.hand('L', 'pa');
      h.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); s.hero.userData.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも着る服が', '毎日[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['重ね着', '毎日×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
