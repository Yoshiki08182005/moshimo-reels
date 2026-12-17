// ep123_hagoita100x (pop / arm C 身近な物が一発で巨大化): もしも羽根つきの羽根が一発で100倍になったら？
// 型は sp_geppu2x / ep121。台本・数字・小道具は自作。お正月の遊び“羽根つき”を入り口に。
// 前提（試算）: 羽根 全長5cm・重さ2g・玉1cm・羽の広がり4cm（仮定）
//   100倍 → 全長5m（キリンくらい）/ 重さ 2g×100万＝2t（軽自動車 約1t×2台）
//   落ちる速さの上限 ふつう秒速7m（仮定）。形が同じなら √大きさ に比例 → ×10 ＝ 秒速70m ≈ 時速252km
//   エネルギー 1/2×2000×70² ≈ 4.9MJ ≈ 1.36kWh ÷ スマホ15Wh（仮定）≈ 90回
//   受け止める力 2000×70÷0.1秒（仮定）≈ 1.4MN ≈ 143トン重 ÷ 大人60kg ≈ 2400人
//   雨宿り 羽の広がり4m → π×2² ≈ 12.6m² ÷ 1人1m²（仮定）≈ 12人
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep123_hagoita100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S, INKG;
const G = () => new THREE.Group();
const HOOK = ['#ffb8c8', '#fff1f4', '#e2463c'];
const BALL = M('#1b1b1f', 0.25), FR = M('#ff4a5a', 0.7), FG = M('#3fae4a', 0.7), FY = M('#ffd23a', 0.7), FP = M('#ff8ad0', 0.7), GOLD = M('#e8b840', 0.35);

// hane: origin = bottom of the ball, length 1 at scale 1
function hane() { const g = G(); sph(0.1, BALL, 0, 0.1, 0, g); cyl(0.07, 0.05, 0.06, GOLD, 0, 0.21, 0, g);
  [[FR, 0, 0.34], [FG, Math.PI / 2, 0.34], [FY, Math.PI, 0.34], [FP, -Math.PI / 2, 0.34]].forEach(([m, a, tilt]) => {
    const p = G(); p.position.set(0, 0.22, 0); p.rotation.set(0, a, 0); g.add(p);
    const q = G(); q.rotation.set(tilt, 0, 0); p.add(q); sph(0.13, m, 0, 0.42, 0, q, 1, 3.0, 0.22); cyl(0.008, 0.008, 0.7, '#fff6e0', 0, 0.38, 0.03, q); });
  return g; }
// hagoita paddle: origin = grip
function paddle() { const g = G(); cyl(0.028, 0.032, 0.2, '#c98d52', 0, 0.02, 0, g);
  const bot = G(); g.add(bot); rbox(0.22, 0.22, 0.035, 0.02, '#f6e6c8', 0, 0.22, 0, bot);
  const top = G(); top.position.set(0, 0.33, 0); g.add(top); rbox(0.22, 0.24, 0.035, 0.05, '#f6e6c8', 0, 0.12, 0, top);
  sph(0.07, '#e2463c', 0, 0.1, 0.02, top, 1, 1, 0.2); rbox(0.03, 0.2, 0.01, 0.01, GOLD, 0.07, 0.02, 0.02, bot);
  g.userData = { top, bot }; return g; }
function giraffe() { const g = G(); const Y = M('#f2c14e', 0.7), B = '#9a5a24';
  for (const [x, z] of [[-0.12, 0.06], [0.12, 0.06], [-0.12, -0.06], [0.12, -0.06]]) caps(0.025, 0.36, Y, x, 0.2, z, g);
  sph(0.2, Y, 0, 0.47, 0, g, 1.1, 0.6, 0.6); const n = cyl(0.04, 0.06, 0.42, Y, 0.12, 0.7, 0, g); n.rotation.z = -0.35;
  sph(0.07, Y, 0.21, 0.92, 0, g, 1.5, 1, 1); for (const z of [-0.03, 0.03]) caps(0.012, 0.04, B, 0.18, 1.0, z, g);
  for (const sx of [-1, 1]) sph(0.012, '#1b1b1f', 0.25, 0.94, sx * 0.05, g);
  for (const [x, y] of [[-0.1, 0.5], [0.05, 0.53], [0.12, 0.44], [-0.04, 0.42], [0.11, 0.66], [0.15, 0.78]]) sph(0.035, B, x, y, 0.1, g, 1, 1, 0.3);
  return g; }
function kei(col) { const g = G(); rbox(1.0, 0.32, 0.5, 0.08, col, 0, 0.3, 0, g); rbox(0.62, 0.3, 0.46, 0.1, col, -0.05, 0.58, 0, g);
  rbox(0.5, 0.2, 0.02, 0.04, '#bfe6ff', -0.05, 0.6, 0.235, g); rbox(0.02, 0.2, 0.4, 0.04, '#bfe6ff', 0.27, 0.6, 0, g);
  for (const x of [-0.32, 0.32]) for (const z of [0.25, -0.25]) { const w = cyl(0.12, 0.12, 0.08, '#222', x, 0.13, z, g); w.rotation.x = Math.PI / 2; } return g; }
function person(col, hair) { const g = G(); caps(0.16, 0.18, col, 0, 0.3, 0, g); sph(0.17, '#ffd3ad', 0, 0.66, 0, g); sph(0.175, hair, 0, 0.72, -0.03, g, 1, 0.7, 1);
  for (const sx of [-1, 1]) sph(0.025, '#1b1b1f', sx * 0.06, 0.67, 0.155, g); return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('big', hane()); reg('mini', hane()); reg('pad', paddle()); reg('pad2', paddle()); reg('gir', giraffe()); reg('car1', kei('#7fd0ff')); reg('car2', kei('#ff9ab0'));
  { const g = G(); g.userData.items = []; const cols = ['#3f8fd8', '#3fae4a', '#ff8a3a', '#c79bff', '#ff5a8a', '#2cb5a0']; const hs = ['#3b2a20', '#1b1b1f', '#6b4a2a'];
    for (let i = 0; i < 18; i++) { const p = person(cols[i % 6], hs[i % 3]); g.add(p); g.userData.items.push(p); } reg('ppl', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 15; i++) { const p = G(); rbox(0.2, 0.38, 0.03, 0.03, '#2a2f3a', 0, 0, 0, p); rbox(0.16, 0.32, 0.01, 0.02, '#e9f7ff', 0, 0, 0.017, p);
      rbox(0.08, 0.04, 0.01, 0.01, basic('#3fd06a'), 0, 0.02, 0.025, p); g.add(p); g.userData.items.push(p); } reg('phones', g); }
  { const g = G(); g.userData.items = []; const m = M('#7fc8ff', 0.3); for (let i = 0; i < 40; i++) g.userData.items.push(sph(0.03, m, 0, 0, 0, g, 0.6, 3, 0.6)); reg('rain', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) g.userData.items.push(sph(0.16, M('#f2e6d8', 0.9), 0, 0, 0, g)); reg('dust', g); }
  // ink marks on the hero's face (child of the head)
  const ink = G(); const IM = M('#15161a', 0.9);
  for (const [x, y, r] of [[-0.2, -0.06, 0.08], [0.2, -0.06, 0.08], [0, 0.18, 0.07], [-0.12, -0.24, 0.05]]) { const z = Math.sqrt(Math.max(0, 0.41 * 0.41 - x * x - y * y));
    const m = sph(r, IM, x * 1.02, y * 1.02, z * 1.02, ink, 1, 1, 0.25); m.rotation.set(-Math.asin(y / 0.41), Math.atan2(x, z), 0); }
  ink.visible = false; api.hero.userData.head.add(ink); INKG = ink;
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
function hn(s, name, x, y, z, sc, rx = 0, rz = 0) { const b = s.P[name]; b.visible = true; b.position.set(x, y, z); b.scale.setScalar(sc); b.rotation.set(rx, 0, rz); return b; }
// paddle in a character's hand
function holdPad(s, w, side, name = 'pad', tilt = 0) { const p = s.P[name]; p.visible = true; p.scale.setScalar(1.6); p.position.copy(w.userData.handPos(side)); p.rotation.set(0, w.rotation.y, tilt); return p; }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0, dir = V(0, 0, 0.6), sz = 0.16) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + (Math.cos(a) * 1.1 * sp + dir.x) * e, o.y + (1.2 * e - 0.6 * e * e) * sp + 0.1, o.z + (Math.sin(a) * 0.8 * sp + dir.z) * e);
    it.scale.setScalar(sz * (0.6 + e * 1.4)); }); }

// cold-open event (replayed in "hayasa"): a 5 m hane slams down beside the friend, the friend is launched into the sky
function slam(lt, s, t0) {
  const fall = k(lt, t0 - 0.3, t0); const landed = lt >= t0; const bounce = landed ? 0.25 * Math.max(0, Math.sin(Math.PI * k(lt, t0, t0 + 0.35))) : 0;
  hn(s, 'big', 1.5, 14 * (1 - fall) + bounce, -1.8, 5, 0, landed ? 0.06 * Math.sin((lt - t0) * 14) * (1 - k(lt, t0, t0 + 0.8)) : 0.25);
  const u = heroAt(s, -0.8, 0, 0.9, 0.45);
  u.arm('R', 1.6, 0.5, 0.6); u.hand('R', 'gu'); holdPad(s, s.hero, 'R', 'pad', -0.3); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa');
  u.face(landed ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.4], mouth: 'o', open: 0.9 } : { lid: 0.2, brow: 0.3, look: [0.6, 0.6], mouth: 'o', open: 0.3 });
  if (landed) burstItems(s.P.dust, lt, t0 + 0.02, V(1.5, 0.1, -1.4), 1.6, 1.1, V(0, 0, 0.6), 0.28);
  const w = s.hero2; w.visible = true; const v = w.userData; const fe = k(lt, t0, t0 + 1.4);
  w.position.set(0.6 + 2.2 * fe, 9 * fe - 2.5 * fe * fe, -0.6 - 1.5 * fe); w.rotation.set(0, -0.3, -fe * 7);
  v.arm('R', landed ? 2.6 : 2.2, 0.5, 0.3); v.arm('L', landed ? 2.6 : 0.6, 0.5, 0.5); v.hand('L', 'pa'); v.hand('R', 'gu'); if (!landed) holdPad(s, w, 'R', 'pad2', 0.2);
  v.face(landed ? { lid: 0, brow: -1, browY: 1, look: [-0.3, 0.5], mouth: 'o', open: 1 } : { lid: 0, brow: 0.6, look: [0.3, 0.8], mouth: 'flat' });
  return u;
}

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.6, 3.4, 12.5], p1: [-0.5, 1.5, 4.2], l0: [0.8, 2.8, -1.5], l1: [-0.78, 1.38, 0.9], hold: 1.5, dur: 2.2 },
    shake: [[0.25, 0.08, 0.5], [0.6, 0.04, 0.4]], lines: [[0.25, 0.8]],
    sfx: [[0.0, 'whoosh_gust', -12], [0.25, 'impact_doon', -9], [0.27, 'crack_rock', -13], [0.6, 'whoosh_swing', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: 'ドッシーン!!', x: 600, y: 1300, rot: -6, color: YEL, size: 88, dur: 0.8 },
      { t: 0.75, text: 'ヒューン!', x: 780, y: 620, rot: 8, color: '#ffffff', size: 72, dur: 0.8 },
      { t: 2.2, text: '…1点♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { const u = slam(lt, s, 0.25);
      if (lt > 1.6) { s.hero.rotation.y = 0.15; u.arm('R', 2.3, 0.3, 0.9); holdPad(s, s.hero, 'R', 'pad', 0.2); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki');
        u.face({ lid: 0.65, brow: 0.7, look: [0, 0], mouth: 'smile' }); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffb8c8', '#fff1f4', '#e2463c'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.8, 'comic_boyon', -12]],
    stamps: [{ t: 2.8, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.3, 0.2); const sw = Math.sin(lt * 4.5);
      u.arm('R', 1.3 + 0.3 * sw, 0.5, 0.7); u.hand('R', 'gu'); const p = holdPad(s, s.hero, 'R', 'pad', -0.2);
      const top = p.position.clone(); hn(s, 'mini', top.x + 0.05, top.y + 0.3 + 0.3 * Math.abs(Math.cos(lt * 2.25)), top.z, 0.32, 0, lt * 2);
      u.arm('L', lt > 2.8 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.8 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, 0.7], mouth: 'smile' }); } },
  // 2) size: 5 cm -> 5 m = giraffe
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['羽根', '5m'],
    cam: { p0: [0.3, 3.4, 14.5], p1: [0.3, 3.3, 13.8], l0: [0.3, 2.8, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [0.7, 'comic_boyon', -12], [2.4, 'giant_step', -13], [3.0, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '5cm → [5m]', y: 450, size: 84, border: CY, sub: '全長5cm（仮定）の100倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.size + 1.4; return lt > t0 ? [{ t: t0, text: 'キリンと同じ高さ', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    act(lt, s) { const g = 0.3 + 4.7 * ease(k(lt, 0.6, 1.1)); hn(s, 'big', -1.2, 0, -1.6, g);
      const gi = s.P.gir; gi.visible = lt > 1.4; gi.position.set(2.0, 0.3 * Math.max(0, Math.sin(Math.PI * k(lt, 1.4, 1.7))), -1.8); gi.scale.setScalar(5); gi.rotation.set(0, -0.4, 0);
      const u = heroAt(s, 0.4, 0, 2.2, -0.1); u.arm('L', 2.5, 0.5, 0.2); u.hand('L', 'pa'); u.arm('R', 2.5, 0.5, 0.2); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -0.6, browY: 1, look: [-0.3, 0.7], mouth: 'o', open: 0.7 }); } },
  // 3) weight 2 t = 2 kei cars
  { sc: 'st', say: ['omosa'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#ff8a3a'], show: [], hud: ['重さ', '2トン'], hudColor: YEL,
    cam: { p0: [0.2, 2.6, 10.5], p1: [0.2, 2.5, 9.9], l0: [0.2, 1.6, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_slide', -13], [1.4, 'whoosh_slide', -13], [2.4, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '2g → [2トン]', y: 450, size: 84, border: YEL, sub: '重さ2g（仮定）×100万倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.omosa + 1.6; return lt > t0 ? [{ t: t0, text: '軽自動車2台分', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    act(lt, s) { hn(s, 'big', -2.3, 0, -1.8, 5, 0, 0.05 * Math.sin(lt * 2));
      ['car1', 'car2'].forEach((n, i) => { const c = s.P[n]; c.visible = true; c.scale.setScalar(2.4); c.rotation.set(0, 0, 0);
        c.position.set(0.9 + i * 2.6 + 8 * (1 - ease(k(lt, 0.6 + i * 0.5, 1.4 + i * 0.5))), 0, -1.6 + i * 0.3); });
      const u = heroAt(s, -0.6, 0, 2.0, 0.2); u.arm('L', 1.8, 0.9, 0.3); u.hand('L', 'pa'); u.arm('R', 1.8, 0.9, 0.3); u.hand('R', 'pa');
      u.face(lt > 2.4 ? { lid: 0, brow: -1, browY: 1, look: [0.3, 0.3], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.2, look: [0.5, 0.2], mouth: 'o', open: 0.4 }); } },
  // 4) fall speed 250 km/h (replay of the cold open)
  { sc: 'st', say: ['hayasa'], pre: 0.12, pal: ['#ffd0a8', '#fff3ea', '#e2463c'], show: [], hud: ['落ちる速さ', '250km/h'], hero2: true,
    cam: { p0: [0.6, 3.4, 12.5], p1: [0.6, 3.3, 11.8], l0: [0.8, 2.8, -1.5] },
    shake: [[0.85, 0.06, 0.5]], lines: [[0.85, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_gust', -13], [0.85, 'impact_doon', -11], [1.4, 'whoosh_swing', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '時速[250km]', y: 450, size: 84, border: RED, sub: '秒速7m（仮定）×√100＝×10（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.hayasa + 2.0; return lt > t0 ? [{ t: t0, text: '高速道路の2.5倍', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 0.85, text: 'ドッシーン!', x: 300, y: 1000, rot: -8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { slam(lt, s, 0.85); } },
  // 5) energy = 90 phone charges
  { sc: 'st', say: ['denki'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#2cb5a0'], show: [], hud: ['落ちる力', 'スマホ90回'],
    cam: { p0: [0.2, 2.3, 7.6], p1: [0.2, 2.2, 7.0], l0: [0.3, 1.6, -0.5] },
    sfx: [[0.3, 'text_pa', -10], [0.7, 'zap_small', -15], [1.3, 'sparkle', -13], [2.6, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'スマホ [90回]充電', y: 450, size: 76, border: CY, sub: '約490万J＝1.36kWh÷15Wh（試算）' }] : []; },
    act(lt, s) { hn(s, 'big', 1.9, 0, -2.4, 5);
      burstItems(s.P.phones, lt, 0.6, V(1.6, 0.4, -1.6), 1.8, 1.8, V(-1.5, 0, 1.6), 1.4);
      s.P.phones.userData.items.forEach((it, i) => it.rotation.set(0.3 * Math.sin(lt * 3 + i), lt * 2 + i, 0));
      const u = heroAt(s, -0.6, 0, 0.8, 0.25); const hp = facePt(s, 0.3, -0.38, 0.45); u.reach('R', hp); u.hand('R', 'pa');
      const ph = s.P.phones.userData.items[0]; if (lt > 1.2) { ph.visible = true; ph.position.set(hp.x, hp.y + 0.12, hp.z + 0.04); ph.scale.setScalar(1.2); ph.rotation.set(0, 0.3, 0); }
      u.arm('L', 2.4, 0.6, 0.2); u.hand('L', 'choki'); u.face({ lid: 0.5, brow: 0.6, look: [0.3, 0], mouth: 'smile' }); } },
  // 6) shelter for 12 people
  { sc: 'st', say: ['kasa'], pre: 0.12, pal: ['#b8c8ff', '#eef1ff', '#3f8fd8'], show: [], hud: ['雨宿り', '12人'],
    cam: { p0: [0.0, 3.0, 11.5], p1: [0.0, 2.9, 10.9], l0: [0.0, 2.2, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_pico', -14], [1.4, 'comic_pico', -14], [2.2, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '羽の下に [12人]', y: 450, size: 80, border: CY, sub: '広がり4m＝12.6m²÷1人1m²（試算）' }] : []; },
    act(lt, s) { hn(s, 'big', 0, 0, -2.2, 5);
      const g = s.P.ppl; g.visible = true; g.userData.items.forEach((p, i) => { p.visible = i < 12; const t1 = 0.5 + i * 0.08; const a = i / 12 * Math.PI * 2;
        const r = 0.75 + (i % 2) * 0.55; const e = ease(k(lt, t1, t1 + 0.5)); p.position.set(Math.cos(a) * r * e + (1 - e) * (i % 2 ? 4 : -4), 0, -2.2 + Math.sin(a) * r * 0.8); p.rotation.set(0, a, 0); p.scale.setScalar(1.0); });
      const rn = s.P.rain; rn.visible = true; rn.userData.items.forEach((d, i) => { const x = ((i * 37) % 13) - 6.5; const side = Math.abs(x) < 2.3 ? (x < 0 ? -2.6 - (i % 3) * 0.6 : 2.6 + (i % 3) * 0.6) : x;
        d.position.set(side, 6 - ((lt * 7 + i * 0.47) % 6), -2.2 + ((i * 11) % 5) - 2); });
      const u = heroAt(s, 1.0, 0, 0.6, -0.3); u.arm('L', 2.4, 0.6, 0.3); u.arm('R', 2.4, 0.6, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.4, brow: 0.6, look: [-0.3, 0.5], mouth: 'o', open: 0.6 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { hn(s, 'big', 1.6, 0, -3.0, 5, 0, 0.12);
      const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) catching it needs 140 t of force
  { sc: 'st', say: ['uke'], pre: 0.12, pal: ['#ffd0c8', '#fff0ec', '#ff5a4f'], show: [], hud: ['受け止める力', '140トン'], hudColor: RED,
    cam: { p0: [0.0, 2.0, 8.6], p1: [0.0, 1.95, 8.0], l0: [0.0, 1.75, -0.5] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_gust', -14], [2.4, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[140トン]の力', y: 450, size: 84, border: RED, sub: '0.1秒で止める（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.uke + 2.5; return lt > t0 ? [{ t: t0, text: '大人2400人分', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.2, text: 'ムリ〜!', x: 300, y: 1150, rot: -6, color: '#ffffff', size: 62, dur: 1.4 }],
    act(lt, s) { hn(s, 'big', 0.3, 2.75 - 0.25 * k(lt, 0, 4), -0.2, 3.2, 0, 0.12);
      const g = s.P.ppl; if (lt > 2.4) { g.visible = true; g.userData.items.forEach((p, i) => { const t1 = 2.4 + i * 0.05; p.visible = lt > t1;
        p.position.set(-3.4 + (i % 9) * 0.85, 0.15 * Math.max(0, Math.sin(Math.PI * k(lt, t1, t1 + 0.3))), -1.2 - Math.floor(i / 9) * 0.7); p.rotation.set(0, 0, 0); p.scale.setScalar(1.1); }); }
      const u = heroAt(s, -0.5, 0, 1.4, 0.15); u.body.rotation.z = 0.03 * Math.sin(lt * 40); u.arm('L', 2.9, 0.4, 0.2); u.arm('R', 2.9, 0.4, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.6, brow: -1, browY: 1, look: [0.2, 0.6], mouth: 'flat' }); } },
  // 9) good news / bad news: no misses, but the paddle snaps
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#3f8fd8'], show: [], hud: ['羽子板', '一発で折れる'], hudColor: RED,
    cam: { p0: [0.4, 2.0, 6.4], p1: [0.4, 1.95, 5.9], l0: [0.5, 1.6, -0.5] },
    sfx: [[0.3, 'text_pa', -10], [0.7, 'comic_tsukkomi', -12], [2.3, 'crack_rock', -11], [2.5, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.2; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：空振りゼロ', x: 540, y: 470, h: 84, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：一発で折れる', x: 540, y: 600, h: 84, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 2.3, text: 'バキッ!!', x: 780, y: 1150, rot: 8, color: RED, size: 74, dur: 1.0 }],
    act(lt, s) { hn(s, 'big', 1.9, 0, -1.6, 5, 0, 0.05);
      const u = heroAt(s, -0.05, 0, 0.6, 0.45); const sw = lt < 2.3 ? 0.9 + 0.4 * Math.sin(lt * 4) : 2.0;
      u.arm('R', sw, 0.6, 0.4); u.hand('R', 'gu'); const p = holdPad(s, s.hero, 'R', 'pad', -0.6 + 0.4 * Math.sin(lt * 4) * (lt < 2.3));
      const tp = p.userData.top; if (lt > 2.3) { const e = k(lt, 2.3, 3.3); tp.position.set(0.8 * e, 0.33 + 1.6 * e - 1.6 * e * e, 0.3 * e); tp.rotation.set(e * 6, 0, e * 4); }
      u.arm('L', lt > 2.3 ? 2.5 : 0.5, 0.5, 0.2); u.hand('L', 'pa');
      u.face(lt > 2.3 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0.5], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.8, look: [0.6, 0.3], mouth: 'smile' }); } },
  // 10) 100 losses, face covered in ink
  { sc: 'st', say: ['sumi'], pre: 0.12, pal: ['#d8c8ff', '#f5f0ff', '#1b1b1f'], show: [], hud: ['戦績', '0勝100敗'], hudColor: RED, hero2: true,
    cam: { p0: [0.25, 1.55, 4.8], p1: [0.25, 1.5, 4.4], l0: [0.25, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_stupid', -12], [2.2, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[100戦100敗]', y: 450, size: 84, border: RED, sub: '打ち返せない＝毎回負け（試算）' }] : []; },
    act(lt, s) { INKG.visible = lt > 1.4;
      const u = heroAt(s, -0.2, 0, 0.4, 0.15); u.arm('L', 0.3, 0.3, 0.2); u.arm('R', 0.3, 0.3, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.55, brow: -1, browY: 1, look: [0.4, -0.1], mouth: 'flat' }); u.head.rotation.z = -0.08;
      const w = s.hero2; w.visible = true; w.position.set(0.95, 0, -0.3); w.rotation.set(0, -0.4, 0); const v = w.userData;
      v.arm('R', 1.6 + 0.3 * Math.sin(lt * 8), 0.4, 0.6); v.hand('R', 'gu'); holdPad(s, w, 'R', 'pad2', 0.3);
      v.arm('L', 1.2, 0.8, 1.4); v.hand('L', 'pa'); v.face({ lid: 0.7, brow: 0.6, look: [-0.5, 0], mouth: 'smile', open: 0.6 }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'したい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'したくない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { hn(s, 'big', 2.6, 0, -3.5, 4.5, 0, 0.08);
      const u = heroAt(s, -0.3, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); u.arm('R', 2.2, 0.4, 0.8); u.hand('R', 'gu'); holdPad(s, s.hero, 'R', 'pad', 0.25);
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['big', 'mini', 'pad', 'pad2', 'gir', 'car1', 'car2', 'ppl', 'phones', 'rain', 'dust'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  for (const n of ['pad', 'pad2']) { const t = s.P[n].userData.top; t.position.set(0, 0.33, 0); t.rotation.set(0, 0, 0); }
  for (const n of ['phones', 'ppl']) s.P[n].userData.items.forEach(it => { it.visible = true; });
  INKG.visible = false;
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[羽根つきの羽根]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['羽根', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
