// ep126_tako100x (pop / arm C 身近な物が一発で巨大化): もしも凧が一発で100倍になったら？
// 型は sp_geppu2x / ep123。台本・数字・小道具は自作。お正月の遊び“凧あげ”を入り口に。
// 前提（試算）: 角凧 60cm四方・50g・糸100m（仮定）、揚力係数0.8・空気1.2kg/m³（仮定）
//   100倍 → 60m四方＝3600m²（テニスコート 23.77×10.97m の約14面）
//   重さ：紙・骨の厚さはそのまま（仮定）→ 面積1万倍で500kg（相模の大凧 14.5m四方・約950kg＝相模原市）
//   引く力 F=1/2×1.2×5²×3600×0.8 ≈ 43,200N ≈ 4.4トン重（風速5m。ふつうの凧は440g）
//   押さえる人 4.4t÷1人40kg（仮定）≈ 110人（相模の大凧の引き手 80〜100人）
//   ぶら下がれる人 (4.4t−0.5t)÷60kg ≈ 65人
//   糸 100m×100＝10km、角度60°で高さ8.7km（エベレスト 8,849m）
//   強風15m/s（気象庁：風に向かって歩けない）→ 力は(15/5)²＝9倍 ≈ 39.7トン ÷40kg ≈ 990人
//   地表150m以上の凧あげは国土交通大臣の許可・通報が必要（航空法134条の3）
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep126_tako100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#9fd8ff', '#eaf7ff', '#e2463c'];

// kite: origin = center, edge 1 at scale 1, faces +z
function kite(paper, mark, tail) { const g = G(); rbox(1, 1, 0.02, 0.03, paper, 0, 0, 0, g);
  const c = cyl(0.3, 0.3, 0.012, mark, 0, 0.04, 0.014, g); c.rotation.x = Math.PI / 2;
  const c2 = cyl(0.14, 0.14, 0.014, YEL, 0, 0.04, 0.02, g); c2.rotation.x = Math.PI / 2;
  for (const a of [Math.PI / 4, -Math.PI / 4]) { const b = rbox(1.36, 0.035, 0.035, 0.015, '#b5824a', 0, 0, -0.03, g); b.rotation.z = a; }
  rbox(1.0, 0.035, 0.035, 0.015, '#b5824a', 0, 0.48, -0.03, g);
  const tl = G(); g.add(tl); g.userData.tails = tl;
  for (const x of [-0.32, 0.32]) for (let i = 0; i < 4; i++) rbox(0.07, 0.22, 0.012, 0.01, i % 2 ? tail : '#ffffff', x + 0.03 * Math.sin(i * 1.7), -0.62 - i * 0.22, 0, tl);
  return g; }
function person(col, hair) { const g = G(); caps(0.16, 0.18, col, 0, 0.3, 0, g); sph(0.17, '#ffd3ad', 0, 0.66, 0, g); sph(0.175, hair, 0, 0.72, -0.03, g, 1, 0.7, 1);
  for (const sx of [-1, 1]) sph(0.025, '#1b1b1f', sx * 0.06, 0.67, 0.155, g); return g; }
function rope(col) { const g = G(); cyl(0.022, 0.022, 1, col, 0, 0, 0, g); return g; }
function mountain() { const g = G(); cyl(0.02, 1, 1.25, '#7d8494', 0, 0.62, 0, g); cyl(0.02, 0.3, 0.38, '#ffffff', 0, 1.06, 0, g); cyl(0.02, 0.7, 0.85, '#8e96a8', -0.9, 0.42, -0.3, g); return g; }
function plane() { const g = G(); const b = caps(0.13, 1.0, '#ffffff', 0, 0, 0, g); b.rotation.z = Math.PI / 2;
  rbox(0.32, 0.03, 1.5, 0.02, '#e6eef8', 0.05, 0, 0, g); rbox(0.2, 0.3, 0.03, 0.02, RED, -0.62, 0.18, 0, g); rbox(0.14, 0.03, 0.5, 0.02, '#e6eef8', -0.6, 0.04, 0, g);
  for (const x of [0.25, 0.05, -0.15]) sph(0.035, '#3f8fd8', x, 0.05, 0.12, g, 1, 1, 0.3); return g; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('big', kite('#fff8ec', '#e2463c', '#3f8fd8')); reg('mini', kite('#fff8ec', '#e2463c', '#3f8fd8')); reg('oodako', kite('#ffe9b8', '#1b1b1f', '#3fae4a'));
  reg('rope', rope('#f4efe6')); reg('rope2', rope('#f4efe6')); reg('mt', mountain()); reg('plane', plane());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 14; i++) { const c = G(); rbox(1.1, 0.03, 0.55, 0.01, '#3fae6a', 0, 0, 0, c); rbox(0.02, 0.04, 0.5, 0.005, '#ffffff', 0, 0, 0, c); rbox(1.0, 0.04, 0.02, 0.005, '#ffffff', 0, 0, 0, c);
      c.position.set(((i % 7) - 3) * 1.2, 0, -0.4 - Math.floor(i / 7) * 0.7); g.add(c); g.userData.items.push(c); } reg('courts', g); }
  { const g = G(); g.userData.items = []; const cols = ['#3f8fd8', '#3fae4a', '#ff8a3a', '#c79bff', '#ff5a8a', '#2cb5a0']; const hs = ['#3b2a20', '#1b1b1f', '#6b4a2a'];
    for (let i = 0; i < 30; i++) { const p = person(cols[i % 6], hs[i % 3]); g.add(p); g.userData.items.push(p); } reg('ppl', g); }
  { const g = G(); g.userData.items = []; const m = basic('#ffffff'); for (let i = 0; i < 16; i++) { const w = rbox(1.2, 0.03, 0.03, 0.01, m, 0, 0, 0, g); g.userData.items.push(w); } reg('wind', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function hn(s, name, x, y, z, sc, rx = 0, rz = 0, ry = 0) { const b = s.P[name]; b.visible = true; if (b.userData.tails) b.userData.tails.visible = true; b.position.set(x, y, z); b.scale.setScalar(sc); b.rotation.set(rx, ry, rz); return b; }
function line(s, name, a, b) { const r = s.P[name]; r.visible = true; const d = b.clone().sub(a); const L = d.length();
  r.position.copy(a).add(b).multiplyScalar(0.5); r.scale.set(1, L, 1); r.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return r; }
function windLines(s, lt, sp = 6, y0 = 0.5, y1 = 6) { const g = s.P.wind; g.visible = true;
  g.userData.items.forEach((w, i) => { const x = ((lt * sp + i * 1.37) % 12) - 6; w.position.set(-x, y0 + ((i * 0.618) % 1) * (y1 - y0), -1.5 + (i % 4) * 0.8); w.visible = true; }); }

function ropeCrew(s, a, b, lt, vis, lean) { const g = s.P.ppl; g.visible = true;
  g.userData.items.forEach((p, i) => { p.visible = i < 16 && vis(i); const f = 0.12 + (i % 8) * 0.075, side = i >= 8 ? -0.32 : 0.32;
    p.position.set(a.x + (b.x - a.x) * f, 0, a.z + (b.z - a.z) * f + side); p.rotation.set(0, 0, lean + 0.06 * Math.sin(lt * 9 + i)); p.scale.setScalar(1.1); }); }

// cold-open event (replayed in "sora"): a gust hits the 60 m kite and lifts the hero into the sky
function lift(lt, s, t0) {
  const e = ease(k(lt, t0, t0 + 1.1)); const calm = k(lt, 1.6, 2.2);
  const u = heroAt(s, -0.5 + 0.3 * e, 2.4 * e + 0.12 * Math.sin(lt * 3) * e * (1 - calm), 0.9, 0.25); s.hero.rotation.z = 0.12 * Math.sin(lt * 2.4) * e * (1 - calm);
  const kb = hn(s, 'big', 1.9 + 0.4 * e, 5.6 + 0.6 * e + 0.2 * Math.sin(lt * 1.7), -1.7, 4.5, 0, 0.12 * Math.sin(lt * 1.3));
  const up = lt >= t0; u.arm('R', up ? 2.9 : 1.5, 0.25, up ? 0.3 : 0.9); u.arm('L', up ? 2.9 : 1.5, 0.25, up ? 0.3 : 0.9); u.hand('R', 'gu'); u.hand('L', 'gu');
  s.hero.updateMatrixWorld(true); line(s, 'rope', u.handPos('R'), kb.position.clone());
  u.face(!up ? { lid: 0.3, brow: 0.5, look: [0.5, 0.8], mouth: 'smile' } : lt < 1.6 ? { lid: 0, brow: -1, browY: 1, look: [0.3, 0.9], mouth: 'o', open: 0.9 } : { lid: 0.6, brow: 0.7, look: [0, 0], mouth: 'smile' });
  if (up) windLines(s, lt, 9, 0.5, 7);
  return u;
}

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.5, 2.6, 13], p1: [-0.15, 3.95, 4.3], l0: [0.7, 4.2, -1], l1: [-0.25, 3.8, 0.9], hold: 1.5, dur: 2.2 },
    shake: [[0.25, 0.07, 0.5]], lines: [[0.25, 0.9]],
    sfx: [[0.0, 'amb_wind', -14], [0.25, 'whoosh_gust', -9], [0.3, 'comic_surprise', -12], [0.7, 'whoosh_swing', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: 'ビュオォッ!!', x: 600, y: 1320, rot: -6, color: YEL, size: 88, dur: 0.9 },
      { t: 0.8, text: 'ふわ〜っ', x: 300, y: 640, rot: 8, color: '#ffffff', size: 70, dur: 0.8 },
      { t: 2.2, text: '…いい風♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { const u = lift(lt, s, 0.25);
      const w = s.hero2; w.visible = lt < 1.8; w.position.set(1.0, 0, 0.3); w.rotation.set(0, -0.35, 0); const v = w.userData;
      v.arm('R', 2.7, 0.5, 0.3); v.arm('L', 2.7, 0.5, 0.3); v.hand('R', 'pa'); v.hand('L', 'pa');
      v.face(lt > 0.3 ? { lid: 0, brow: -1, browY: 1, look: [-0.4, 0.9], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.4, look: [0.3, 0.8], mouth: 'smile' });
      if (lt > 1.6) { u.arm('L', 1.6, 0.6, 0.8); u.hand('L', 'choki'); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#9fd8ff', '#eaf7ff', '#e2463c'], show: [],
    cam: { p0: [0.1, 1.6, 4.8], p1: [0.1, 1.55, 4.5], l0: [0.2, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.6, 'comic_boyon', -12]],
    stamps: [{ t: 2.6, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.3, 0, 0.3, 0.2);
      u.arm('R', 1.5, 0.5, 0.7); u.hand('R', 'gu'); s.hero.updateMatrixWorld(true);
      const kb = hn(s, 'mini', 1.0 + 0.1 * Math.sin(lt * 2), 2.6 + 0.12 * Math.sin(lt * 2.6), -1.0, 0.6, -0.2, 0.15 * Math.sin(lt * 1.8)); line(s, 'rope', u.handPos('R'), kb.position.clone());
      u.arm('L', lt > 2.6 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.6 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.5, 0.7], mouth: 'smile' }); } },
  // 2) size: 60 cm -> 60 m = 14 tennis courts
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#2cb5a0'], show: [], hud: ['凧', '60m'],
    cam: { p0: [0.3, 3.6, 12.5], p1: [0.3, 3.5, 11.9], l0: [0.3, 2.8, -1] },
    sfx: [[0.3, 'text_pa', -10], [0.7, 'comic_boyon', -12], [1.6, 'comic_pico', -14], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '60cm → [60m]', y: 450, size: 84, border: CY, sub: '60cm四方（仮定）の100倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.size + 1.5; return lt > t0 ? [{ t: t0, text: 'テニスコート14面分', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    act(lt, s) { const g = 0.6 + 4.6 * ease(k(lt, 0.6, 1.2)); hn(s, 'big', 0, 1.0 + g / 2, -1.8, g).userData.tails.visible = false;
      const c = s.P.courts; c.visible = lt > 1.4; c.position.set(0, 0.01, -0.4); c.userData.items.forEach((it, i) => { it.visible = lt > 1.4 + i * 0.07; });
      const u = heroAt(s, 0.3, 0, 2.6, -0.1); u.arm('L', 2.5, 0.5, 0.2); u.hand('L', 'pa'); u.arm('R', 2.5, 0.5, 0.2); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -0.6, browY: 1, look: [-0.1, 0.8], mouth: 'o', open: 0.7 }); } },
  // 3) weight 500 kg vs the Sagami giant kite
  { sc: 'st', say: ['omosa'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#ff8a3a'], show: [], hud: ['重さ', '500kg'], hudColor: YEL,
    cam: { p0: [0.2, 3.0, 11.5], p1: [0.2, 2.9, 10.9], l0: [0.2, 2.4, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'giant_step', -13], [2.4, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '50g → [500kg]', y: 450, size: 84, border: YEL, sub: '紙と骨の厚さはそのまま（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.omosa + 1.4; return lt > t0 ? [{ t: t0, text: '相模の大凧 14.5m・950kg', x: 540, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { hn(s, 'big', -1.7, 3.4, -1.9, 4.4, 0, 0.04).userData.tails.visible = false;
      const o = s.P.oodako; o.visible = lt > 1.2; o.position.set(1.7, 0.75 + 0.3 * Math.max(0, Math.sin(Math.PI * k(lt, 1.2, 1.5))), -1.6); o.scale.setScalar(1.1); o.rotation.set(0, -0.3, 0);
      const u = heroAt(s, -0.3, 0, 1.8, 0.1); u.reach('R', V(1.2, 1.2, -1.4)); u.hand('R', 'pa'); u.arm('L', 1.2, 0.8, 0.6); u.hand('L', 'pa');
      u.face(lt > 2.4 ? { lid: 0, brow: -1, browY: 1, look: [-0.5, 0.6], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.4, look: [0.6, 0.2], mouth: 'o', open: 0.4 }); } },
  // 4) pull 4.4 t even in a breeze
  { sc: 'st', say: ['hiku'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#3f8fd8'], show: [], hud: ['引っぱる力', '4.4トン'],
    cam: { p0: [0.5, 2.6, 9.2], p1: [0.5, 2.5, 8.6], l0: [0.4, 2.6, -1] },
    sfx: [[0.0, 'amb_wind', -15], [0.3, 'text_pa', -10], [1.0, 'whoosh_gust', -13], [2.2, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.hiku + 0.3, b = this.lt.hiku + 1.6; const r = [];
      if (lt > a) r.push({ t: a, text: 'ふつうの凧 440g', x: 540, y: 470, h: 84, bg: '#ffffff' });
      if (lt > b) r.push({ t: b, text: '100倍 [4.4トン]', x: 540, y: 600, h: 104, bg: YEL }); return r; },
    note: '風速5m・揚力係数0.8・3600m²（仮定・試算）',
    act(lt, s) { const kb = hn(s, 'big', 2.4 + 0.2 * Math.sin(lt * 1.5), 5.0, -1.8, 4, 0, 0.1 * Math.sin(lt * 1.2));
      windLines(s, lt, 5, 1, 6);
      const u = heroAt(s, -0.1 + 0.15 * k(lt, 1.0, 3), 0, 1.2, 0.5); s.hero.rotation.z = 0.22; u.body.rotation.x = -0.1;
      u.arm('R', 1.7, 0.3, 0.3); u.arm('L', 1.7, 0.3, 0.3); u.hand('R', 'gu'); u.hand('L', 'gu'); s.hero.updateMatrixWorld(true);
      line(s, 'rope', u.handPos('R'), kb.position.clone());
      u.face({ lid: 0.6, brow: -1, browY: 1, look: [0.5, 0.6], mouth: 'flat' }); } },
  // 5) 110 adults to hold it
  { sc: 'st', say: ['ninzu'], pre: 0.12, pal: ['#ffd0a8', '#fff3ea', '#e2463c'], show: [], hud: ['押さえる人', '110人'],
    cam: { p0: [-0.1, 2.8, 9.5], p1: [-0.1, 2.7, 8.9], l0: [-0.1, 2.2, -1] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_pico', -15], [1.2, 'comic_pico', -15], [1.9, 'end_kira', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '大人 [110人]', y: 450, size: 84, border: RED, sub: '1人40kgで引く（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.ninzu + 1.3; return lt > t0 ? [{ t: t0, text: '相模の大凧も80〜100人', x: 540, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { const kb = hn(s, 'big', 2.8, 5.2, -1.8, 4, 0, 0.08 * Math.sin(lt));
      const a = V(-1.6, 0.8, 1.8), b = kb.position.clone(); line(s, 'rope', a, b); ropeCrew(s, a, b, 0, (i) => lt > 0.4 + i * 0.04, 0.2);
      const u = heroAt(s, -1.6, 0, 1.8, 0.35); u.body.rotation.z = 0.15; u.arm('R', 1.6, 0.3, 0.3); u.arm('L', 1.6, 0.3, 0.3); u.hand('R', 'gu'); u.hand('L', 'gu');
      u.face({ lid: 0.5, brow: -0.8, browY: 1, look: [0.6, 0.3], mouth: 'flat' }); } },
  // 6) hang on and 65 adults fly (replay of the cold open)
  { sc: 'st', say: ['sora'], pre: 0.12, pal: ['#b8c8ff', '#eef1ff', '#3f8fd8'], show: [], hud: ['空へ', '65人'], hero2: false,
    cam: { p0: [0.5, 2.6, 13], p1: [0.5, 2.8, 12.3], l0: [0.6, 4.6, -2] },
    shake: [[0.7, 0.05, 0.4]], lines: [[0.7, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.7, 'whoosh_gust', -12], [1.2, 'whoosh_swing', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '大人 [65人]が浮く', y: 450, size: 80, border: CY, sub: '(4.4t−凧0.5t)÷60kg（試算）' }] : []; },
    act(lt, s) { const u = lift(lt, s, 0.7); const kb = s.P.big.position; const hp = u.handPos('R');
      const g = s.P.ppl; g.visible = lt > 0.9; g.userData.items.forEach((p, i) => { p.visible = i < 8; const f = (i + 1) / 9; const lag = ease(k(lt, 0.9 + i * 0.08, 1.6 + i * 0.08));
        p.position.set(hp.x + (kb.x - hp.x) * f + 0.25, (hp.y + (kb.y - hp.y) * f - 0.9) * lag + (1 - lag) * 0, hp.z + (kb.z - hp.z) * f); p.rotation.set(0, 0, 0.1 * Math.sin(lt * 3 + i)); p.scale.setScalar(1.0); }); } },
  // 7) string 10 km ~ Everest
  { sc: 'st', say: ['takasa'], pre: 0.12, pal: ['#d8c8ff', '#f5f0ff', '#7a5ad8'], show: [], hud: ['糸', '10km'],
    cam: { p0: [0.2, 2.4, 9.0], p1: [0.2, 2.4, 8.5], l0: [0.3, 2.8, -1] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_slide', -13], [2.4, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '糸 [10km]', y: 450, size: 84, border: CY, sub: '60°にあげて高さ8.7km（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.takasa + 1.9; return lt > t0 ? [{ t: t0, text: 'エベレスト 8,849m', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const m = s.P.mt; m.visible = true; m.position.set(1.6, 0, -1.3); m.scale.setScalar(3.6); m.rotation.set(0, 0, 0);
      const kb = hn(s, 'mini', -0.6 + 1.0 * ease(k(lt, 0.4, 2.2)), 2.5 + 1.9 * ease(k(lt, 0.4, 2.2)), -1.0, 0.55, -0.2, 0.15 * Math.sin(lt * 2));
      const u = heroAt(s, -0.7, 0, 1.6, 0.3); u.arm('R', 1.5, 0.4, 0.8); u.hand('R', 'gu'); s.hero.updateMatrixWorld(true); line(s, 'rope', u.handPos('R'), kb.position.clone());
      u.arm('L', 2.2, 0.3, 1.2); u.hand('L', 'pa');
      u.face({ lid: 0.2, brow: -0.4, browY: 1, look: [0.4, 0.9], mouth: 'o', open: 0.5 }); } },
  // 8) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.7, 4.8], p1: [0.0, 1.6, 4.2], l0: [0.0, 1.5, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11], [0.3, 'amb_wind', -15]],
    stamps: [{ t: 0.4, text: 'ゴオォ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { hn(s, 'big', 1.5, 3.6, -1.9, 3.6, 0, 0.12 + 0.05 * Math.sin(lt * 3));
      const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 9) strong wind: 9x force, 1000 people dragged
  { sc: 'st', say: ['kaze'], pre: 0.12, pal: ['#ffd0c8', '#fff0ec', '#ff5a4f'], show: [], hud: ['強風', '力×9'], hudColor: RED,
    cam: { p0: [0.0, 2.8, 9.5], p1: [0.0, 2.7, 8.9], l0: [0.0, 2.2, -1] },
    shake: [[1.0, 0.05, 0.8]],
    sfx: [[0.0, 'amb_wind', -12], [0.3, 'text_pa', -10], [1.0, 'whoosh_gust', -11], [2.2, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '力 [9倍]＝約40トン', y: 450, size: 76, border: RED, sub: '風速15m＝風に向かって歩けない（気象庁）' }] : []; },
    tags(lt) { const t0 = this.lt.kaze + 2.0; return lt > t0 ? [{ t: t0, text: '1000人でも引きずられる', x: 540, y: 1450, h: 92, bg: YEL }] : []; },
    stamps: [{ t: 1.2, text: 'ズルズル〜!', x: 300, y: 1150, rot: -6, color: '#ffffff', size: 62, dur: 1.4 }],
    act(lt, s) { const d = 1.4 * ease(k(lt, 1.0, 3.5)); const kb = hn(s, 'big', 3.0, 5.4, -1.8, 4, 0, 0.15 * Math.sin(lt * 4));
      windLines(s, lt, 12, 0.5, 6);
      const a = V(-1.8 + d, 0.8, 1.8); line(s, 'rope', a, kb.position.clone()); ropeCrew(s, a, kb.position, lt, () => true, -0.35);
      const u = heroAt(s, -1.8 + d, 0, 1.8, 0.35); s.hero.rotation.z = -0.3 + 0.05 * Math.sin(lt * 10); u.arm('R', 1.6, 0.3, 0.3); u.arm('L', 1.6, 0.3, 0.3); u.hand('R', 'gu'); u.hand('L', 'gu');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.4], mouth: 'o', open: 1 }); } },
  // 10) aviation law: above 150 m needs permission
  { sc: 'st', say: ['houritsu'], pre: 0.12, pal: ['#b8ecff', '#effbff', '#3f8fd8'], show: [], hud: ['空のルール', '150m'], hudColor: RED,
    cam: { p0: [0.3, 2.6, 8.6], p1: [0.3, 2.55, 8.1], l0: [0.4, 2.9, -1] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_slide', -13], [2.0, 'comic_tsukkomi', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[150m]より上は', y: 450, size: 84, border: RED, sub: '国の許可・通報が必要（航空法134条の3）' }] : []; },
    tags(lt) { const t0 = this.lt.houritsu + 1.6; return lt > t0 ? [{ t: t0, text: '飛行機の通り道', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const kb = hn(s, 'mini', 1.6, 3.8, -1.5, 1.2, 0, 0.1 * Math.sin(lt * 2));
      const p = s.P.plane; p.visible = true; p.position.set(5 - 3.5 * lt, 5.0, -0.6); p.scale.setScalar(1.6); p.rotation.set(0.1, Math.PI, 0);
      const u = heroAt(s, -0.3, 0, 1.4, 0.25); u.arm('R', 1.5, 0.4, 0.8); u.hand('R', 'gu'); s.hero.updateMatrixWorld(true); line(s, 'rope', u.handPos('R'), kb.position.clone());
      u.arm('L', 1.9, 0.9, 0.9); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0.3, brow: -0.8, browY: 1, look: [0.3, 0.2], mouth: 'flat' } : { lid: 0, brow: -0.6, browY: 1, look: [0.6, 0.8], mouth: 'o', open: 0.6 }); } },
  // 11) good news / bad news: big shade, but it falls when the wind stops
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#3f8fd8'], show: [], hud: ['風がやむと', '500kg'], hudColor: RED,
    cam: { p0: [0.3, 2.4, 9.0], p1: [0.3, 2.35, 8.4], l0: [0.4, 2.4, -1.5] },
    shake: [[3.0, 0.06, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.7, 'end_kira', -14], [2.2, 'whoosh_slide', -12], [3.0, 'impact_doon', -11], [3.1, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 1.8; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：夏の日かげ', x: 540, y: 470, h: 84, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：500kgが落ちる', x: 540, y: 600, h: 84, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 3.0, text: 'ドサーッ!!', x: 760, y: 1150, rot: 8, color: RED, size: 74, dur: 1.0 }],
    act(lt, s) { const f = k(lt, 2.2, 3.0) ** 2; hn(s, 'big', 1.0 + 1.2 * f, 4.4 - 4.3 * f, 0.0 - 0.3 * f, 4, -1.25 - 0.32 * f, 0.08 * (1 - f)).userData.tails.visible = false;
      const u = heroAt(s, -0.6, 0, 1.4, 0.2);
      if (lt < 2.2) { u.arm('R', 2.6, 0.5, 1.4); u.arm('L', 2.6, 0.5, 1.4); u.hand('R', 'pa'); u.hand('L', 'pa'); u.face({ lid: 0.7, brow: 0.6, look: [0, 0.2], mouth: 'smile' }); }
      else { u.arm('R', 2.8, 0.6, 0.2); u.arm('L', 2.8, 0.6, 0.2); u.hand('R', 'pa'); u.hand('L', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.6], mouth: 'o', open: 1 }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'あげたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.3, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); u.arm('R', 1.6, 0.4, 0.8); u.hand('R', 'gu'); s.hero.updateMatrixWorld(true);
      const kb = hn(s, 'mini', 1.1 + 0.1 * Math.sin(lt * 2), 2.7 + 0.1 * Math.sin(lt * 2.6), -1.2, 0.6, -0.2, 0.15 * Math.sin(lt * 1.8)); line(s, 'rope', u.handPos('R'), kb.position.clone());
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['big', 'mini', 'oodako', 'rope', 'rope2', 'mt', 'plane', 'courts', 'ppl', 'wind'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  for (const n of ['ppl', 'courts']) s.P[n].userData.items.forEach(it => { it.visible = true; });
  s.hero.scale.setScalar(1); s.hero.rotation.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[凧]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['凧', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
