// ep128_pochi100x (pop / arm C 身近な物が一発で巨大化): もしもポチ袋が一発で100倍になったら？
// 型は sp_geppu2x / ep126。台本・数字・小道具は自作。お正月の“お年玉”を入り口に。
// 前提（試算）: ポチ袋 6×9.5cm・2g、紙の厚さはそのまま（仮定）。1万円札 76×160mm（日本銀行）・約1g（仮定）
//   袋 9.5m（3階建て≒1階3m）、面積 6×9.5＝57m²＝布団(1×2m)28枚・6畳(9.72m²)の5.9部屋
//   お札 7.6×16m＝121.6m²＝畳(1.62m²)75枚、重さ 1g×1万＝10kg（袋20kg）
//   風の力 F=1/2×1.2×5²×121.6×1.2(平板)≈2,190N≈220kg重 → 大人60kgで3人ぶん
//   強風15m/s（気象庁：風に向かって歩けない）→ ×9 ≈ 2,000kg重
//   小学生のお年玉 総額平均 約2万円（学研HD 2025年1月）
import { run, THREE, V, clamp, ease, basic, canvasTex } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep128_pochi100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffd6d0', '#fff4ec', '#e2463c'];

// bill: origin = center, 1.6 x 0.76, faces +z (toy design, not a real banknote)
const billTex = () => canvasTex(640, 304, (c, w, h) => {
  c.fillStyle = '#f2e8cf'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#8a6a3a'; c.lineWidth = 14; c.strokeRect(14, 14, w - 28, h - 28);
  c.strokeStyle = '#c4a46a'; c.lineWidth = 4; c.strokeRect(36, 36, w - 72, h - 72);
  c.fillStyle = '#e3d3ac'; c.beginPath(); c.ellipse(470, 152, 78, 96, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#6b4a24'; c.font = 'bold 64px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('10000', 200, 110); c.font = 'bold 60px sans-serif'; c.fillText('壱万円', 200, 200);
  c.fillStyle = '#b08a4a'; c.beginPath(); c.arc(470, 152, 40, 0, Math.PI * 2); c.fill(); });
const bagTex = () => canvasTex(300, 476, (c, w, h) => {
  c.fillStyle = '#e2463c'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#ffd23a'; c.fillRect(0, 300, w, 26); c.fillRect(0, 340, w, 10);
  c.fillStyle = '#ffffff'; c.font = 'bold 76px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('お', w / 2, 90); c.fillText('年', w / 2, 170); c.fillText('玉', w / 2, 250);
  c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(w / 2, 410, 30, 0, Math.PI * 2); c.fill(); });
let BT, PT;
function bill() { const g = G(); BT = BT || new THREE.MeshLambertMaterial({ map: billTex(), side: THREE.DoubleSide });
  rbox(1.6, 0.76, 0.012, 0.004, '#e8dcbc', 0, 0, 0, g);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.76), BT); p.position.z = 0.008; g.add(p);
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.76), BT); q.position.z = -0.008; q.rotation.y = Math.PI; g.add(q); return g; }
// bag: origin = bottom center, 0.6 x 0.95, faces +z
function bag() { const g = G(); PT = PT || new THREE.MeshLambertMaterial({ map: bagTex() });
  rbox(0.6, 0.95, 0.04, 0.012, '#e2463c', 0, 0.475, 0, g);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.92), PT); p.position.set(0, 0.47, 0.022); g.add(p);
  const f = rbox(0.6, 0.16, 0.02, 0.01, '#c9362e', 0, 0.9, 0.03, g); f.rotation.x = -0.15; return g; }
function person(col, hair) { const g = G(); caps(0.16, 0.18, col, 0, 0.3, 0, g); sph(0.17, '#ffd3ad', 0, 0.66, 0, g); sph(0.175, hair, 0, 0.72, -0.03, g, 1, 0.7, 1);
  for (const sx of [-1, 1]) sph(0.025, '#1b1b1f', sx * 0.06, 0.67, 0.155, g); return g; }
function rope(col) { const g = G(); cyl(0.022, 0.022, 1, col, 0, 0, 0, g); return g; }
function toyCar() { const g = G(); rbox(1.9, 0.6, 0.9, 0.12, '#3f8fd8', 0, 0.45, 0, g); rbox(1.1, 0.45, 0.8, 0.12, '#3f8fd8', -0.1, 0.9, 0, g);
  rbox(1.0, 0.32, 0.82, 0.08, '#cfe8ff', -0.1, 0.92, 0, g);
  for (const x of [-0.6, 0.6]) for (const z of [-0.42, 0.42]) { const w = cyl(0.2, 0.2, 0.14, '#222', x, 0.2, z, g); w.rotation.x = Math.PI / 2; } return g; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('big', bag()); reg('mini', bag()); reg('note', bill()); reg('minote', bill());
  reg('rope', rope('#f4efe6')); reg('kuruma', toyCar());
  { const g = G(); g.userData.items = []; const cols = ['#ffffff', '#cfe8ff', '#ffe9b8', '#ffd6e6'];
    for (let i = 0; i < 28; i++) { const c = G(); rbox(0.95, 0.06, 1.9, 0.05, cols[i % 4], 0, 0, 0, c); rbox(0.6, 0.1, 0.3, 0.05, '#ffffff', 0, 0.06, -0.72, c);
      c.position.set(((i % 7) - 3) * 1.0, 0.04, -Math.floor(i / 7) * 2.0); g.add(c); g.userData.items.push(c); } reg('futon', g); }
  { const g = G(); g.userData.items = [];
    for (let i = 0; i < 6; i++) { const c = G(); rbox(2.6, 0.05, 3.5, 0.02, '#b9d48a', 0, 0, 0, c); rbox(2.7, 0.25, 0.08, 0.02, '#a8794a', 0, 0.12, 1.75, c); rbox(2.7, 0.25, 0.08, 0.02, '#a8794a', 0, 0.12, -1.75, c);
      rbox(0.08, 0.25, 3.5, 0.02, '#a8794a', 1.33, 0.12, 0, c); rbox(0.08, 0.25, 3.5, 0.02, '#a8794a', -1.33, 0.12, 0, c);
      c.position.set((i % 2 - 0.5) * 2.8, 0.03, -Math.floor(i / 2) * 3.6); g.add(c); g.userData.items.push(c); } reg('rooms', g); }
  { const g = G(); g.userData.items = []; const cols = ['#3f8fd8', '#3fae4a', '#ff8a3a', '#c79bff', '#ff5a8a', '#2cb5a0']; const hs = ['#3b2a20', '#1b1b1f', '#6b4a2a'];
    for (let i = 0; i < 8; i++) { const p = person(cols[i % 6], hs[i % 3]); g.add(p); g.userData.items.push(p); } reg('ppl', g); }
  { const g = G(); g.userData.items = []; const m = basic('#ffffff'); for (let i = 0; i < 16; i++) { const w = rbox(1.2, 0.03, 0.03, 0.01, m, 0, 0, 0, g); g.userData.items.push(w); } reg('wind', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function hn(s, name, x, y, z, sc, rx = 0, rz = 0, ry = 0) { const b = s.P[name]; b.visible = true; b.position.set(x, y, z); b.scale.setScalar(sc); b.rotation.set(rx, ry, rz); return b; }
function line(s, name, a, b) { const r = s.P[name]; r.visible = true; const d = b.clone().sub(a); const L = d.length();
  r.position.copy(a).add(b).multiplyScalar(0.5); r.scale.set(1, L, 1); r.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return r; }
function windLines(s, lt, sp = 6, y0 = 0.5, y1 = 6) { const g = s.P.wind; g.visible = true;
  g.userData.items.forEach((w, i) => { const x = ((lt * sp + i * 1.37) % 12) - 6; w.position.set(-x, y0 + ((i * 0.618) % 1) * (y1 - y0), -1.5 + (i % 4) * 0.8); w.visible = true; }); }

// cold-open event (replayed in "sora"): a gust catches the 16 m bill and lifts the hero
const BS = 2.0; // bill scale in the lift shots
function lift(lt, s, t0) {
  const e = ease(k(lt, t0, t0 + 1.1)); const calm = k(lt, 1.6, 2.2);
  const u = heroAt(s, -0.4 + 0.25 * e, 2.4 * e + 0.12 * Math.sin(lt * 3) * e * (1 - calm), 0.9, 0.2); s.hero.rotation.z = 0.1 * Math.sin(lt * 2.4) * e * (1 - calm);
  const up = lt >= t0; u.arm('R', 2.9, 0.3, 0.3); u.arm('L', 2.9, 0.3, 0.3); u.hand('R', 'gu'); u.hand('L', 'gu');
  s.hero.updateMatrixWorld(true); const hp = u.handPos('R').add(u.handPos('L')).multiplyScalar(0.5);
  const n = hn(s, 'note', hp.x, hp.y + 0.76 * BS / 2 - 0.08, hp.z - 0.06, BS, -0.15 + 0.08 * Math.sin(lt * 4) * (up ? 1 : 0.2), 0.06 * Math.sin(lt * 2.2));
  u.face(!up ? { lid: 0.2, brow: 0.6, look: [0.2, 0.9], mouth: 'smile' } : lt < 1.6 ? { lid: 0, brow: -1, browY: 1, look: [0.2, 0.9], mouth: 'o', open: 0.9 } : { lid: 0.6, brow: 0.7, look: [0, 0], mouth: 'smile' });
  if (up) windLines(s, lt, 9, 0.5, 7);
  return { u, n };
}

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.4, 2.4, 12.5], p1: [-0.1, 3.85, 4.4], l0: [0.4, 3.2, -1], l1: [-0.15, 3.75, 0.9], hold: 1.5, dur: 2.2 },
    shake: [[0.25, 0.07, 0.5]], lines: [[0.25, 0.9]],
    sfx: [[0.0, 'amb_wind', -14], [0.25, 'whoosh_gust', -9], [0.3, 'comic_surprise', -12], [0.7, 'whoosh_swing', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: 'ビュオォッ!!', x: 640, y: 1480, rot: -6, color: YEL, size: 88, dur: 0.9 },
      { t: 0.8, text: '1万円が空へ!?', x: 330, y: 640, rot: 8, color: '#ffffff', size: 66, dur: 0.8 },
      { t: 2.2, text: '…ありがと♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { const { u } = lift(lt, s, 0.25);
      hn(s, 'big', 2.2, 0, -2.2, 4.6, 0, 0, -0.25);
      const w = s.hero2; w.visible = lt < 1.8; w.position.set(1.0, 0, 0.4); w.rotation.set(0, -0.35, 0); const v = w.userData;
      v.arm('R', 2.7, 0.5, 0.3); v.arm('L', 2.7, 0.5, 0.3); v.hand('R', 'pa'); v.hand('L', 'pa');
      v.face(lt > 0.3 ? { lid: 0, brow: -1, browY: 1, look: [-0.4, 0.9], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.4, look: [-0.3, 0.6], mouth: 'smile' });
      if (lt > 1.6) { u.arm('L', 1.6, 0.6, 0.8); u.hand('L', 'choki'); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 4.8], p1: [0.1, 1.55, 4.5], l0: [0.2, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.6, 'comic_boyon', -12]],
    stamps: [{ t: 2.6, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.3, 0, 0.3, 0.2);
      u.arm('R', 1.3, 0.5, 0.9); u.hand('R', 'gu'); s.hero.updateMatrixWorld(true); const hp = u.handPos('R');
      hn(s, 'mini', hp.x, hp.y - 0.05, hp.z + 0.05, 0.32, 0, 0.1);
      u.arm('L', lt > 2.6 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.6 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.5, 0.2], mouth: 'smile' }); } },
  // 2) size: 9.5 cm -> 9.5 m = 3 floors
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#2cb5a0'], show: [], hud: ['ポチ袋', '9.5m'],
    cam: { p0: [0.3, 3.4, 12.5], p1: [0.3, 3.3, 11.9], l0: [0.3, 2.7, -1] },
    sfx: [[0.3, 'text_pa', -10], [0.7, 'comic_boyon', -12], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '9.5cm → [9.5m]', y: 450, size: 84, border: CY, sub: '6×9.5cm（仮定）の100倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.size + 2.0; return lt > t0 ? [{ t: t0, text: '3階建てと同じ高さ', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    act(lt, s) { const g = 0.6 + 5.0 * ease(k(lt, 0.6, 1.3)); hn(s, 'big', 0.9, 0, -1.6, g, 0, 0, -0.15);
      const u = heroAt(s, -1.1, 0, 1.8, 0.25); u.reach('R', V(0.3, 1.2, -1.4)); u.hand('R', 'pa'); u.arm('L', 2.5, 0.5, 0.2); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -0.6, browY: 1, look: [0.4, 0.9], mouth: 'o', open: 0.7 }); } },
  // 3) the bill inside: 16 m = 75 tatami
  { sc: 'st', say: ['osatsu'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#ff8a3a'], show: [], hud: ['1万円札', '16m'], hudColor: YEL,
    cam: { p0: [0.2, 7.2, 10.5], p1: [0.2, 7.0, 9.9], l0: [0.2, 0.2, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_slide', -12], [2.4, 'end_kira', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '16cm → [16m]', y: 450, size: 84, border: YEL, sub: '76×160mm（日本銀行）の100倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.osatsu + 1.9; return lt > t0 ? [{ t: t0, text: 'たたみ75枚分', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    act(lt, s) { const e = ease(k(lt, 0.6, 1.6)); hn(s, 'note', 0, 0.03 + 2.5 * (1 - e), -1.4, 0.5 + 4.5 * e, -Math.PI / 2 * e);
      const u = heroAt(s, -0.4 + 0.8 * k(lt, 1.8, 3.5), 0.03 + 0.08 * Math.abs(Math.sin(lt * 6)) * (lt > 1.8 ? 1 : 0), 0.4, 0.6); u.arm('R', 2.6, 0.6, 0.2); u.arm('L', 2.6, 0.6, 0.2); u.hand('R', 'pa'); u.hand('L', 'pa');
      u.face({ lid: 0.3, brow: 0.6, look: [0.4, 0.5], mouth: 'smile' }); } },
  // 4) inside the bag: 28 futons
  { sc: 'st', say: ['neru'], pre: 0.12, pal: ['#c8d8ff', '#f0f4ff', '#3f8fd8'], show: [], hud: ['袋の中', '布団28枚'], hero2: true,
    cam: { p0: [0.0, 8.0, 9.0], p1: [0.0, 7.6, 8.4], l0: [0.0, 0.0, -2.6] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_pico', -15], [1.4, 'comic_pico', -15], [2.4, 'end_kira', -15]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '布団 [28枚]分', y: 450, size: 84, border: CY, sub: '6×9.5m＝57m²・布団1×2m（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.neru + 2.2; return lt > t0 ? [{ t: t0, text: 'みんなでごろ寝', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const b = hn(s, 'big', 0, 0.02, 1.0, 7.2, -Math.PI / 2); b.position.z = 1.2;
      const f = s.P.futon; f.visible = true; f.position.set(0, 0.2, 0.0); f.scale.setScalar(0.6);
      f.userData.items.forEach((it, i) => { it.visible = lt > 0.6 + i * 0.05; });
      const u = heroAt(s, -0.6, 0.25, -1.4, 0, 0.8); s.hero.rotation.set(-Math.PI / 2 + 0.05, 0, 0); s.hero.position.y = 0.45;
      u.arm('R', 2.8, 0.3, 0.3); u.arm('L', 2.8, 0.3, 0.3); u.hand('R', 'pa'); u.hand('L', 'pa');
      u.face(lt > 2.4 ? { lid: 1, brow: 0.5, look: [0, 0], mouth: 'smile' } : { lid: 0.3, brow: 0.6, look: [0, 0], mouth: 'smile' });
      const w = s.hero2; w.visible = true; w.position.set(0.6, 0.45, -1.4); w.scale.setScalar(0.8); w.rotation.set(-Math.PI / 2 + 0.05, 0, 0); const v = w.userData;
      v.arm('R', 2.8, 0.3, 0.3); v.arm('L', 2.8, 0.3, 0.3); v.face({ lid: lt > 2.4 ? 1 : 0.4, brow: 0.5, look: [0, 0], mouth: 'smile' }); } },
  // 5) breeze: 220 kg of force, 3 adults fly (replay of the cold open)
  { sc: 'st', say: ['sora'], pre: 0.12, pal: ['#b8ecff', '#effbff', '#3f8fd8'], show: [], hud: ['風の力', '220kg'],
    cam: { p0: [0.4, 2.6, 13], p1: [0.4, 2.8, 12.3], l0: [0.5, 4.2, -2] },
    shake: [[0.7, 0.05, 0.4]], lines: [[0.7, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.7, 'whoosh_gust', -12], [1.2, 'whoosh_swing', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'そよ風で [220kg]', y: 450, size: 80, border: CY, sub: '風速5m・121.6m²・抗力係数1.2（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.sora + 2.2; return lt > t0 ? [{ t: t0, text: '大人3人が浮く', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const { n } = lift(lt, s, 0.7); hn(s, 'big', 2.6, 0, -3.0, 4.2, 0, 0, -0.25);
      const g = s.P.ppl; g.visible = lt > 0.9; g.userData.items.forEach((p, i) => { p.visible = i < 3; const lag = ease(k(lt, 0.9 + i * 0.12, 1.7 + i * 0.12));
        p.position.set(n.position.x + (i - 1) * 1.0 + 0.2, n.position.y - 0.76 * BS / 2 - 0.95 + (1 - lag) * -2, n.position.z - 0.15); p.rotation.set(0, 0, 0.1 * Math.sin(lt * 3 + i)); p.scale.setScalar(1.0); }); } },
  // 6) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.7, 4.8], p1: [0.0, 1.6, 4.2], l0: [0.0, 1.5, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゴゴゴ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { hn(s, 'big', 1.6, 0, -2.4, 3.8, 0, 0, -0.2);
      const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 7) at home: six 6-tatami rooms
  { sc: 'st', say: ['oki'], pre: 0.12, pal: ['#ffd0a8', '#fff3ea', '#e2463c'], show: [], hud: ['置き場所', '6部屋'], hudColor: RED,
    cam: { p0: [0.0, 9.5, 8.5], p1: [0.0, 9.2, 8.0], l0: [0.0, 0.0, -2.8] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'comic_pico', -15], [1.0, 'comic_pico', -15], [1.6, 'comic_tsukkomi', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '6畳間 [6部屋]分', y: 450, size: 84, border: RED, sub: '57m² ÷ 6畳9.7m²（試算）' }] : []; },
    act(lt, s) { const r = s.P.rooms; r.visible = true; r.position.set(0, 0, 0.6); r.scale.setScalar(0.75);
      r.userData.items.forEach((it, i) => { const e = ease(k(lt, 0.4 + i * 0.18, 0.75 + i * 0.18)); it.visible = e > 0; it.position.y = 0.36 + 2.5 * (1 - e); });
      hn(s, 'big', 0, 0.02, 1.7, 7.5, -Math.PI / 2);
      const u = heroAt(s, 2.0, 0, 3.2, -0.5); u.arm('R', 2.7, 0.6, 0.2); u.arm('L', 2.7, 0.6, 0.2); u.hand('R', 'pa'); u.hand('L', 'pa');
      u.face(lt > 1.5 ? { lid: 0, brow: -1, browY: 1, look: [-0.5, -0.5], mouth: 'o', open: 1 } : { lid: 0.2, brow: -0.4, look: [-0.5, -0.5], mouth: 'flat' }); } },
  // 8) strong wind: 2 t, the car gets dragged
  { sc: 'st', say: ['kaze'], pre: 0.12, pal: ['#ffd0c8', '#fff0ec', '#ff5a4f'], show: [], hud: ['強風', '2トン'], hudColor: RED,
    cam: { p0: [0.0, 2.8, 10.5], p1: [0.0, 2.7, 9.9], l0: [0.3, 2.6, -1] },
    shake: [[1.0, 0.05, 0.8]],
    sfx: [[0.0, 'amb_wind', -12], [0.3, 'text_pa', -10], [1.0, 'whoosh_gust', -11], [2.0, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '力 [9倍]＝約2トン', y: 450, size: 76, border: RED, sub: '風速15m＝風に向かって歩けない（気象庁）' }] : []; },
    stamps: [{ t: 1.2, text: 'ズズズ〜!', x: 300, y: 1180, rot: -6, color: '#ffffff', size: 62, dur: 1.4 }],
    act(lt, s) { const d = 1.6 * ease(k(lt, 0.9, 3.2)); windLines(s, lt, 12, 0.5, 6);
      const n = hn(s, 'note', 2.5 + d * 0.5, 3.4 + 0.2 * Math.sin(lt * 3), -1.6, 2.4, -0.2 + 0.1 * Math.sin(lt * 5), 0.15 * Math.sin(lt * 4));
      const c = hn(s, 'kuruma', 0.0 + d * 0.5, 0, 0.6, 0.85, 0, 0.04 * Math.sin(lt * 20) * (d > 0.05 ? 1 : 0)); line(s, 'rope', V(c.position.x + 0.8, 0.7, 0.6), V(n.position.x - 1.2, n.position.y - 0.7, n.position.z));
      const u = heroAt(s, -1.15, 0, 2.4, 0.4); u.arm('R', 2.8, 0.6, 0.2); u.arm('L', 2.8, 0.6, 0.2); u.hand('R', 'pa'); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.6], mouth: 'o', open: 1 }); } },
  // 9) good news / bad news: you never lose it, but it's still 10,000 yen
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#3f8fd8'], show: [], hud: ['中身', '1万円'], hudColor: RED,
    cam: { p0: [0.3, 2.4, 9.0], p1: [0.3, 2.35, 8.4], l0: [0.3, 2.2, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [0.7, 'end_kira', -14], [2.6, 'comic_shock2', -12], [3.6, 'comic_tsukkomi', -12]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.4; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：絶対なくさない', x: 540, y: 470, h: 84, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：中身は1万円のまま', x: 540, y: 600, h: 84, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 3.6, text: 'そのまま!?', x: 780, y: 1150, rot: 8, color: RED, size: 74, dur: 1.2 }],
    act(lt, s) { hn(s, 'note', 0.3, 3.0, -2.2, 3.2, 0, 0.03);
      const u = heroAt(s, -0.6, 0, 1.4, 0.2);
      if (lt < 2.6) { u.arm('R', 2.6, 0.5, 1.4); u.arm('L', 2.6, 0.5, 1.4); u.hand('R', 'pa'); u.hand('L', 'pa'); u.face({ lid: 0.7, brow: 0.6, look: [0, 0.2], mouth: 'smile' }); }
      else { u.arm('R', 1.0, 0.6, 1.6); u.arm('L', 1.0, 0.6, 1.6); u.hand('R', 'pa'); u.hand('L', 'pa'); u.face({ lid: 0.5, brow: -1, browY: 1, look: [0.3, 0.6], mouth: 'flat' }); } } },
  // 10) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.3, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); u.arm('R', 1.3, 0.5, 0.9); u.hand('R', 'gu'); s.hero.updateMatrixWorld(true); const hp = u.handPos('R');
      hn(s, 'mini', hp.x, hp.y - 0.05, hp.z + 0.05, 0.32, 0, 0.1); hn(s, 'big', 1.9, 0, -2.6, 3.2, 0, 0, -0.25);
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['big', 'mini', 'note', 'minote', 'rope', 'kuruma', 'futon', 'rooms', 'ppl', 'wind'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  for (const n of ['ppl', 'futon', 'rooms']) s.P[n].userData.items.forEach(it => { it.visible = true; });
  s.hero.scale.setScalar(1); s.hero.rotation.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[ポチ袋]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['ポチ袋', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
