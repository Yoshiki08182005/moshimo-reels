// ep136_joya2x (pop / arm A 原因を拡大・A1 体の動作が倍々): もしも除夜の鐘が1回つくごとに2倍強くなったら？
// 型は sp_geppu2x / ep135。台本・数字・小道具は自作。
// 前提（試算）: 1回目 鐘から5mで約80dB・100mで約60dB（テレビ番組の測定、報道）。つくエネルギーが1回ごとに2倍（n回目＝2^(n-1)倍）
//   音のエネルギー2倍＝+3dB。音の強さ∝1/距離²（空気の吸収は無視）→ 60dB（うるさい目安）の範囲＝100m×√(2^(n-1))
//   10回目 512倍 → 範囲 2.26km / 20回目 → 72km / 27回目 → 819km（東京→札幌 直線 約830km）
//   撞木 100kg・秒速2m＝200J（仮定）。速さ∝√エネルギー → 10回目 45m/s＝時速163km、20回目 1,448m/s＝マッハ4.3
//   15回目 すぐ横 80+3×14＝122dB（120dB前後で耳が痛い目安）。範囲 12.8km×東京都 6,403人/km²（国勢調査2020）＝約330万人
//   108回目 200J×2^107＝3.2×10^34J ÷ 太陽の光度 3.828×10^26W ＝ 約2.7年分
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep136_joya2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const YAX = new THREE.Vector3(0, 1, 0);
const HOOK = ['#ffcf9e', '#fff1e0', '#c8553d'];
const BRONZE = M('#557a63', 0.35), BRZ2 = M('#3f5e4c', 0.4), WOOD = M('#c08a52', 0.6), POST = M('#a4472f', 0.55), ROOFM = M('#3b3f4a', 0.6), ROPE = M('#efe2bf', 0.7), WALL = M('#f0e6d6', 0.7), WIN = M('#bfe6ff', 0.3), ROOF = M('#c8553d', 0.6);
const RING = basic('#ffffff');

// bell: origin = hang point, body goes down (height ~1.5)
function bell() { const g = G();
  cyl(0.06, 0.06, 0.22, BRZ2, 0, -0.05, 0, g);
  sph(0.46, BRONZE, 0, -0.32, 0, g, 1, 0.45, 1);
  cyl(0.46, 0.53, 1.1, BRONZE, 0, -0.85, 0, g);
  cyl(0.565, 0.565, 0.1, BRZ2, 0, -1.4, 0, g);
  for (const y of [-0.55, -1.05]) cyl(0.5, 0.5, 0.04, BRZ2, 0, y, 0, g);
  const z = cyl(0.11, 0.11, 0.04, BRZ2, -0.5, -1.1, 0, g); z.rotation.z = Math.PI / 2; // striking seat
  return g; }
function tower() { const g = G();
  for (const x of [-1.15, 1.15]) for (const z of [-0.5, 0.5]) cyl(0.08, 0.09, 3.1, POST, x, 1.55, z, g);
  rbox(2.6, 0.16, 0.16, 0.04, POST, 0, 3.0, 0, g);
  rbox(3.4, 0.14, 1.9, 0.05, ROOFM, 0, 3.2, 0, g);
  const r = cyl(0, 2.1, 0.75, ROOFM, 0, 3.6, 0, g); r.scale.z = 0.6;
  rbox(2.9, 0.12, 1.5, 0.04, '#d9cbb0', 0, 0.06, 0, g);
  return g; }
function log() { const g = G(); const c = cyl(0.12, 0.12, 1.3, WOOD, 0, 0, 0, g); c.rotation.z = Math.PI / 2; cyl(0.125, 0.125, 0.04, '#7a5230', 0.6, 0, 0, g).rotation.z = Math.PI / 2; return g; }
function house(fl, w = 1.6) { const g = G(); const h = fl * 0.85;
  rbox(w, h, 1.3, 0.05, WALL, 0, h / 2, 0, g);
  for (let f = 0; f < fl; f++) for (const c of [-1, 1]) rbox(0.36, 0.4, 0.04, 0.04, WIN, c * w * 0.25, 0.45 + f * 0.85, 0.66, g);
  const r = cyl(0, w * 0.78, 0.6, ROOF, 0, h + 0.3, 0, g); r.rotation.y = Math.PI / 4; r.scale.z = 0.85; return g; }
function stick(m, a, b) { const d = b.clone().sub(a); const l = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(YAX, d.normalize()); m.scale.set(1, l, 1); m.visible = true; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('bell', bell()); reg('bellS', bell()); reg('tower', tower()); reg('log', log());
  for (const n of ['rope', 'h1', 'h2']) { const s = cyl(0.018, 0.018, 1, ROPE); s.castShadow = false; reg(n, s); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 8, 64), RING); g.add(t); g.userData.items.push(t); } reg('waves', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.3; const h = house(1 + (i % 2), 1.1); h.position.set(Math.cos(a) * 2.9, 0, Math.sin(a) * 1.8 - 0.7); h.rotation.y = -a + Math.PI / 2; h.scale.setScalar(0.55); g.add(h); g.userData.items.push(h); } reg('town', g); }
  { const s = G(); sph(1, basic('#ffd84a'), 0, 0, 0, s); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const r = rbox(0.12, 0.45, 0.05, 0.04, basic('#ffb52e'), Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0, s); r.rotation.z = a - Math.PI / 2; } reg('sunB', s); }
}
const PROPS = ['bell', 'bellS', 'tower', 'log', 'rope', 'h1', 'h2', 'waves', 'town', 'sunB'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
function holdBell(s, side, p, sc = 0.28) { const u = s.hero.userData; u.reach(side, p); u.hand(side, 'gu'); const b = s.P.bellS; b.visible = true; b.scale.setScalar(sc); b.position.copy(p).add(V(0, 0.04, 0)); return b; }
const ears = (s, u) => { u.reach('L', facePt(s, -0.42, 0.02, 0.08)); u.reach('R', facePt(s, 0.42, 0.02, 0.08)); u.hand('L', 'pa'); u.hand('R', 'pa'); };
// expanding sound rings (vertical, facing the camera)
function waves(s, lt, t0, c, maxR, dur = 1.2, w = 1) { if (lt < t0) return; const g = s.P.waves; g.visible = true; g.position.copy(c);
  g.userData.items.forEach((r, i) => { const e = (lt - t0 - i * dur * 0.22) / dur; r.visible = e > 0 && e < 1; const R = 0.3 + maxR * ease(clamp(e)); r.scale.set(R, R, R * w); }); }

// strike scene: tower at TX, hero pulls the rope, log hits the bell at t0. fly = bell shoots into the sky.
const TX = 0.9, HY = 2.9, SY = 1.8;
function strike(lt, s, t0, o = {}) {
  const { fly = false, hx = -1.3, fast = 1 } = o;
  const u = heroAt(s, hx, 0, 0.6, 0.55); const on = lt >= t0;
  const t = s.P.tower; t.visible = true; t.position.set(TX, 0, 0);
  let dx;
  if (lt < t0 - 0.15) dx = -0.6 * ease(k(lt, t0 - 0.8, t0 - 0.15)); else if (lt < t0) dx = -0.6 * (1 - k(lt, t0 - 0.15 / fast, t0)); else dx = -0.3 * Math.sin(Math.min(1, (lt - t0) / 0.9) * Math.PI);
  const lx = TX - 1.22 + dx, ly = SY + 0.25 * dx * dx;
  const L = s.P.log; L.visible = true; L.position.set(lx, ly, 0);
  stick(s.P.h1, V(lx - 0.4, HY + 0.05, 0), V(lx - 0.4, ly, 0)); stick(s.P.h2, V(lx + 0.4, HY + 0.05, 0), V(lx + 0.4, ly, 0));
  const pull = lt < t0 ? -dx / 0.6 : 0;
  const hp = V(hx + 0.42 + 0.0 * pull, 1.05 - 0.05 * pull, 0.95);
  u.reach('L', hp.clone().add(V(-0.06, 0.05, 0))); u.reach('R', hp.clone().add(V(0.08, -0.04, 0.02))); u.hand('L', 'gu'); u.hand('R', 'gu');
  stick(s.P.rope, V(lx - 0.65, ly, 0), hp);
  u.body.rotation.x = -0.1 * pull;
  const b = s.P.bell; b.visible = true; b.position.set(TX, HY, 0);
  if (on) { const ft = lt - t0 - 0.05;
    if (fly && ft > 0) { b.position.set(TX + 0.8 * ft, HY + 9 * ft + 9 * ft * ft, 0); b.rotation.set(0.4 * ft, 0, -4 * ft); b.visible = ft < 1.3; }
    else b.rotation.z = -0.1 * Math.exp(-(lt - t0) * 3) * Math.sin((lt - t0) * 12); }
  return u;
}

const plan = [
  // 0) cold open: bell rockets into the sky
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [-0.2, 2.3, 9.0], p1: [-0.85, 1.45, 4.3], l0: [-0.2, 2.0, 0], l1: [-1.3, 1.4, 0.6], hold: 1.5, dur: 2.2 },
    shake: [[0.3, 0.08, 0.6]], lines: [[0.3, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -14], [0.28, 'temple_bell', -8], [0.3, 'impact_doon', -11], [0.45, 'whoosh_gust', -10], [0.6, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.3, text: 'ゴォォーン!!', x: 600, y: 560, rot: -6, color: YEL, size: 92, dur: 0.9 },
      { t: 0.6, text: 'ひゅ〜ん', x: 820, y: 330, rot: 8, color: '#ffffff', size: 64, dur: 0.9 },
      { t: 2.2, text: '…あと107回', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { const u = strike(lt, s, 0.3, { fly: true, fast: 2 }); waves(s, lt, 0.3, V(TX, SY, 0), 3.5, 0.9);
      if (lt < 0.3) u.face({ lid: 0.1, brow: 0.6, look: [0.6, 0.3], mouth: 'smile' });
      else if (lt < 1.55) { u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.6], mouth: 'o', open: 1 }); u.head.rotation.x = -0.25; }
      else { s.P.rope.visible = false; ears(s, u); u.head.rotation.z = -0.12; u.face({ lid: 0.6, brow: 0.6, look: [0.1, 0], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.6, 'comic_boyon', -12]],
    stamps: [{ t: 2.6, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdBell(s, 'R', facePt(s, 0.4, -0.55, 0.45));
      u.arm('L', lt > 2.6 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.6 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 2) normal: 108 times / 80 dB
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#a4472f'], show: [], hud: ['除夜の鐘', '80dB'],
    note: '鐘から5mで約80dB（テレビ番組の測定）',
    cam: { p0: [-0.2, 2.0, 7.4], p1: [-0.2, 1.95, 7.0], l0: [-0.2, 1.7, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.1, 'temple_bell', -12], [2.4, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '除夜の鐘は[108回]', y: 450, size: 84, border: CY, sub: '大みそかの夜につく' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.8; return lt > t0 ? [{ t: t0, text: 'すぐ横で 80dB', x: 540, y: 1180, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = strike(lt, s, 1.1); waves(s, lt, 1.1, V(TX, SY, 0), 1.0, 1.2);
      u.face(lt > 1.1 ? { lid: 0.6, brow: 0.7, look: [0.5, 0.3], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.5, 0.2], mouth: 'flat' }); } },
  // 3) 10th: x512, log at 163 km/h
  { sc: 'st', say: ['ten'], pre: 0.12, pal: ['#bfe3ff', '#eef8ff', '#2a7fd8'], show: [], hud: ['10回目', '×512'],
    note: '撞木100kg・秒速2m（仮定）。速さは√エネルギー',
    cam: { p0: [-0.2, 2.0, 7.4], p1: [-0.2, 1.95, 6.9], l0: [-0.2, 1.7, 0] },
    shake: [[1.2, 0.05, 0.5]], lines: [[1.2, 1.7]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_swing', -12], [1.2, 'temple_bell', -10], [1.25, 'impact_don', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '力は[512倍]', y: 450, size: 88, border: RED, sub: '2倍を9回（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.ten + 2.6; return lt > t0 ? [{ t: t0, text: 'つく木が 時速163km', x: 540, y: 1180, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = strike(lt, s, 1.2, { fast: 3 }); waves(s, lt, 1.2, V(TX, SY, 0), 2.4, 1.0);
      u.face(lt > 1.2 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.3], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: -0.6, look: [0.6, 0.2], mouth: 'flat' }); } },
  // 4) town wakes up (2 km)
  { sc: 'st', say: ['town'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#3c8a3a'], show: [], hud: ['うるさい範囲', '2km'], hudColor: YEL,
    note: '100m先で約60dB・距離の2乗で弱まる',
    cam: { p0: [0.0, 3.4, 8.0], p1: [0.0, 3.2, 7.5], l0: [0.0, 1.1, -0.5] },
    shake: [[0.6, 0.04, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [0.6, 'temple_bell', -12], [1.0, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '半径[2km]', y: 450, size: 88, border: CY, sub: '60dB＝うるさい目安（試算）' }] : []; },
    stamps: [{ t: 1.0, text: 'なに!?', x: 230, y: 1060, rot: -8, color: RED, size: 56, dur: 1.2 }, { t: 1.15, text: 'ゴーン!?', x: 850, y: 1010, rot: 8, color: RED, size: 56, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0.3, 0, 0.75); const b = s.P.bellS; b.visible = true; b.scale.setScalar(0.5); b.position.set(0.75, 1.3, 0.2);
      b.rotation.z = -0.15 * Math.exp(-Math.max(0, lt - 0.6) * 2) * Math.sin(Math.max(0, lt - 0.6) * 10);
      waves(s, lt, 0.6, V(0.75, 0.9, 0.2), 3.2, 1.3);
      const t = s.P.town; t.visible = true; t.position.z = -1.9; t.userData.items.forEach((h, i) => { const j = Math.max(0, Math.sin(Math.PI * k(lt, 0.8 + i * 0.05, 1.2 + i * 0.05))); h.position.y = 0.35 * j; });
      u.arm('R', 1.3, 0.9, 0.2); u.hand('R', 'choki'); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa');
      u.face(lt > 0.9 ? { lid: 0.2, brow: -0.8, browY: 1, look: [0.4, 0], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: 0.5, look: [0.4, -0.2], mouth: 'smile' }); } },
  // 5) 20th: Mach 4, 70 km
  { sc: 'st', say: ['twenty'], pre: 0.12, pal: ['#ffd7a8', '#fff5ea', '#ff7a2f'], show: [], hud: ['20回目', 'マッハ4'], hudColor: YEL,
    note: '秒速2m×√(2の19乗)＝秒速1,448m（試算）',
    cam: { p0: [-0.2, 2.1, 7.6], p1: [-0.2, 2.0, 7.0], l0: [-0.2, 1.7, 0] },
    shake: [[1.0, 0.07, 0.6]], lines: [[1.0, 1.6]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_swing', -11], [1.0, 'temple_bell', -9], [1.02, 'impact_doon', -11], [2.6, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'つく木が[マッハ4]', y: 450, size: 84, border: RED, sub: '時速5,200km（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.twenty + 2.6; return lt > t0 ? [{ t: t0, text: '音は半径72kmまで', x: 540, y: 1180, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.0, text: 'ドゴォン!!', x: 760, y: 820, rot: 8, color: RED, size: 76, dur: 0.9 }],
    act(lt, s) { const u = strike(lt, s, 1.0, { fast: 6 }); waves(s, lt, 1.0, V(TX, SY, 0), 4.5, 0.8);
      if (lt > 1.0) { u.body.rotation.x = 0.12; u.face({ lid: 0, brow: -1, browY: 1, look: [0.7, 0.4], mouth: 'o', open: 1 }); u.head.rotation.x = -0.1; }
      else u.face({ lid: 0.2, brow: -0.9, look: [0.6, 0.2], mouth: 'flat' }); } },
  // 6) 27th: Tokyo -> Sapporo
  { sc: 'st', say: ['sapporo'], pre: 0.12, pal: ['#c8f0ff', '#effbff', '#2a7fd8'], show: [], hud: ['27回目', '819km'], hudColor: YEL,
    note: '東京→札幌 直線約830km・空気の吸収は無視',
    cam: { p0: [0.0, 4.2, 8.4], p1: [0.0, 4.4, 9.2], l0: [0.0, 1.0, -0.6] },
    sfx: [[0.3, 'text_pa', -10], [0.5, 'temple_bell', -11], [2.0, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[札幌]まで届く', y: 450, size: 88, border: CY, sub: '東京で鳴らすと（試算）' }] : []; },
    act(lt, s) { const u = heroAt(s, -0.5, 0, 0.6, 0.3, 0.7); const b = s.P.bellS; b.visible = true; b.scale.setScalar(0.55); b.position.set(0.55, 0.85, 0.3); b.rotation.z = 0.05 * Math.sin(lt * 9);
      waves(s, 0.5 + (Math.max(0, lt - 0.5) % 1.4), 0.5, V(0.55, 0.5, 0.3), 3.6, 1.0);
      const t = s.P.town; t.visible = true; t.position.z = -1.9;
      u.reach('L', facePt(s, -0.35, 0.05, 0.25)); u.hand('L', 'pa'); u.arm('R', 2.2, 0.6, 0.3); u.hand('R', 'choki');
      u.face({ lid: 0.3, brow: 0.6, look: [0.5, 0.5], mouth: 'o', open: 0.4 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdBell(s, 'R', facePt(s, 0.4, -0.7, 0.4)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) 15th: 120 dB at your side
  { sc: 'st', say: ['ear'], pre: 0.12, pal: ['#ffb08a', '#ffeadf', '#d8401f'], show: [], hud: ['15回目', '122dB'], hudColor: RED,
    note: '120dB前後で耳が痛い（目安）',
    cam: { p0: [-0.5, 1.8, 5.8], p1: [-0.55, 1.7, 5.3], l0: [-0.5, 1.5, 0] },
    shake: [[1.0, 0.06, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'temple_bell', -9], [1.1, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'すぐ横[120dB]', y: 450, size: 88, border: RED, sub: '80dB＋3dB×14回（試算）' }] : []; },
    stamps: [{ t: 1.1, text: 'キーン!!', x: 300, y: 980, rot: -8, color: RED, size: 70, dur: 1.4 }],
    act(lt, s) { const u = strike(lt, s, 1.0, { fast: 2 }); waves(s, lt, 1.0, V(TX, SY, 0), 3.0, 0.9);
      if (lt > 1.0) { s.P.rope.visible = false; ears(s, u); u.face({ lid: 1, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.7 }); u.head.rotation.z = 0.08 * Math.sin(lt * 25) * Math.exp(-(lt - 1.0) * 1.5); }
      else u.face({ lid: 0.3, brow: 0.4, look: [0.6, 0.2], mouth: 'flat' }); } },
  // 9) 3.3 million people jump out of bed
  { sc: 'st', say: ['people'], pre: 0.12, pal: ['#d8f0ff', '#f4fbff', '#35a0ff'], show: [], hud: ['飛び起きる', '330万人'], hudColor: RED, hero2: true,
    note: '半径13km×東京都6,403人/km²（国勢調査2020）',
    cam: { p0: [0.0, 3.4, 7.8], p1: [0.0, 3.2, 7.3], l0: [0.0, 1.0, -0.5] },
    shake: [[0.5, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [0.5, 'temple_bell', -12], [0.8, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[330万人]', y: 450, size: 92, border: RED, sub: '15回目のうるさい範囲（試算）' }] : []; },
    stamps: [{ t: 0.8, text: 'ビクッ!', x: 220, y: 1050, rot: -8, color: RED, size: 56, dur: 1.2 }, { t: 0.9, text: 'ビクッ!', x: 860, y: 1000, rot: 8, color: RED, size: 56, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.65, 0, 0.5, 0.25, 0.8); const w = s.hero2; w.visible = true; const v = w.userData;
      const t = s.P.town; t.visible = true; t.position.z = -1.9; t.userData.items.forEach((h, i) => { const j = Math.max(0, Math.sin(Math.PI * k(lt, 0.65 + i * 0.04, 1.05 + i * 0.04))); h.position.y = 0.35 * j; h.scale.set(0.55, 0.55 * (1 + 0.15 * j), 0.55); });
      waves(s, lt, 0.5, V(0, 1.0, 0.3), 3.5, 1.1);
      const jy = Math.max(0, Math.sin(Math.PI * k(lt, 0.7, 1.4))) * 0.6;
      w.position.set(0.7, jy, 0.5); w.rotation.set(0, -0.3, 0); w.scale.setScalar(0.8);
      v.arm('L', 2.7, 0.8, 0.2); v.arm('R', 2.7, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face(lt > 0.7 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.3], mouth: 'o', open: 1 } : { lid: 1, brow: 0.3, look: [0, 0], mouth: 'flat' });
      ears(s, u); u.face({ lid: 0.6, brow: -0.8, browY: 1, look: [0.5, 0], mouth: 'flat' }); } },
  // 10) 108th: 2.7 years of the Sun
  { sc: 'st', say: ['sun'], pre: 0.12, pal: ['#e2d4ff', '#f6f1ff', '#7a4cff'], show: [], hud: ['108回目', '太陽2.7年分'], hudColor: RED,
    note: '200J×2の107乗÷太陽の出力（試算）',
    cam: { p0: [0.1, 1.7, 5.6], p1: [0.1, 1.65, 5.1], l0: [0.1, 1.6, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'emo_shine', -13], [2.0, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[太陽の2.7年分]', y: 450, size: 84, border: RED, sub: '108回目の1回だけで（試算）' }] : []; },
    act(lt, s) { const u = heroAt(s, -0.5, 0, 0.5, 0.25); const sn = s.P.sunB; sn.visible = true; const e = ease(k(lt, 0.5, 1.6)); sn.position.set(0.9, 0.2 + 2.3 * e, -2.2); sn.scale.setScalar(0.9 + 0.3 * e); sn.rotation.z = lt * 0.4;
      u.arm('L', 2.6, 0.5, 0.2); u.arm('R', 2.6, 0.5, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.x = -0.15;
      u.face(lt > 1.0 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0.5], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.3, look: [0.4, 0.4], mouth: 'o', open: 0.3 }); } },
  // 11) good news / bad news (replay of the cold open)
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: HOOK, show: [], hud: ['寝られない', '日本中'], hudColor: RED,
    cam: { p0: [-0.2, 2.3, 9.0], p1: [-0.2, 2.2, 8.5], l0: [-0.2, 2.0, 0] },
    shake: [[0.6, 0.05, 0.5]], lines: [[0.6, 0.6]],
    sfx: [[0.58, 'temple_bell', -10], [0.6, 'impact_doon', -12], [0.7, 'whoosh_gust', -11], [3.0, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.8; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：日本中に鐘の音', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：だれも寝られない', x: 540, y: 600, h: 80, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 0.6, text: 'ゴォォーン!!', x: 600, y: 1000, rot: -6, color: YEL, size: 74, dur: 0.9 }],
    act(lt, s) { const u = strike(lt, s, 0.6, { fly: true, fast: 2 }); waves(s, lt, 0.6, V(TX, SY, 0), 3.5, 0.9);
      if (lt < 0.6) u.face({ lid: 0.1, brow: 0.6, look: [0.6, 0.3], mouth: 'smile' });
      else if (lt < 2.6) { u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.6], mouth: 'o', open: 1 }); u.head.rotation.x = -0.25; }
      else { s.P.rope.visible = false; ears(s, u); u.face({ lid: 0.8, brow: -1, browY: 1, look: [0, 0], mouth: 'flat' }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.1, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'つきたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'ふつうでいい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1495, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdBell(s, 'R', facePt(s, 0.4, -0.55, 0.45));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.P.town.userData.items.forEach(o => { o.position.y = 0; o.scale.setScalar(0.55); });
  s.hero.scale.setScalar(1); s.hero2.position.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[除夜の鐘]が', '1回ごとに[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['除夜の鐘', '×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
