// ep165_toshikoshijump2x (pop / arm A1 体の動作が倍々): もしも年越しジャンプが1回ごとに2倍高くなったら？
// 型は sp_geppu2x / ep163。台本・数字・小道具は自作。大みそかの「年越しの瞬間にジャンプ」を入り口に。
// 前提（試算・空気抵抗なし・重力一定）: 1回目30cm（仮定。60〜64歳の平均32.9cm＝健康長寿ネット）、n回目 = 0.3m×2^(n-1)
//   4回目 2.4m＝天井2.4m（仮定） / 10回目 153.6m・滞空11.2秒（東京タワーのメインデッキ150m） / 15回目 4,915m＞富士山3,776m・滞空63秒
//   20回目 157km＞宇宙の目安100km・滞空358秒＝6分 / 10回目の着地 54.9m/s＝198km/h
//   12回目 初速110m/s・踏み切り40cm（仮定）→1,536G・体重60kg（仮定）で92トン重
//   20回目 位置エネルギー92MJ・筋肉の効率25%（仮定）→88,400kcal・お餅1個112kcal（50g・223kcal/100g）で790個
//   真上に跳んだときの西へのずれ（コリオリ）= 4/3·ω·cosφ·√(8h³/g)、北緯35.7° → 4.4km
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep165_toshikoshijump2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffe0a8', '#fff7e6', '#d83a2e'];
const SPACE = ['#0e1236', '#2f6fd8', '#7fd0ff'];
const WHITE = M('#ffffff', 0.6), MOCHI = M('#fbf7ee', 0.45), GREEN = M('#4cbf5a', 0.7), DUST = M('#9a9488', 0.9);

function tower() { const g = G(); const n = 6, H = 2.4;
  for (let i = 0; i < n; i++) { const r0 = 0.5 * (1 - i / n) + 0.04, r1 = 0.5 * (1 - (i + 1) / n) + 0.04;
    const c = cyl(r1, r0, H / n, M(i % 2 ? '#ffffff' : '#e5482f', 0.55), 0, (i + 0.5) * H / n, 0, g); c.geometry = new THREE.CylinderGeometry(r1, r0, H / n, 4); }
  rbox(0.5, 0.12, 0.5, 0.02, M('#fff3d6', 0.5), 0, 1.25, 0, g); caps(0.025, 0.4, M('#e5482f', 0.5), 0, H + 0.2, 0, g); return g; }
function fuji() { const g = G(); cyl(0.05, 2.3, 2.1, M('#4a6fc8', 0.7), 0, 1.05, 0, g); cyl(0.06, 0.62, 0.55, WHITE, 0, 1.82, 0, g);
  for (const [x, y, z, r] of [[-1.6, 0.9, 1.0, 0.35], [-1.2, 1.0, 1.1, 0.28], [1.5, 0.7, 1.2, 0.33], [1.9, 0.75, 1.0, 0.25]]) sph(r, WHITE, x, y, z, g, 1.6, 0.7, 1); return g; }
function globe() { const g = G();
  for (const [x, z, sx, sz] of [[-2.2, -0.6, 1.6, 1.0], [1.8, 0.4, 1.2, 1.5], [0.4, -1.6, 2.2, 0.6], [-1.0, 1.6, 0.9, 0.7], [3.5, -1.2, 1.0, 0.8]]) sph(1, GREEN, x, 0.0, z, g, sx, 0.04, sz);
  for (const [x, z, s] of [[-0.8, 0.4, 0.5], [1.0, -0.8, 0.6], [2.6, 1.4, 0.4], [-2.8, 1.0, 0.45]]) sph(s, WHITE, x, 0.06, z, g, 1.8, 0.08, 0.9);
  for (let i = 0; i < 46; i++) { const x = ((i * 37) % 160) / 10 - 8, y = 1.6 + ((i * 53) % 80) / 10; sph(0.03 + (i % 3) * 0.012, basic('#fff6c8'), x, y, -2.3, g); } return g; }
function mochis() { const g = G(); let n = 0;
  for (let r = 0; r < 5; r++) { const c = 5 - r; for (let i = 0; i < c; i++) for (let j = 0; j < c; j++) { sph(0.1, MOCHI, (i - (c - 1) / 2) * 0.2, 0.05 + r * 0.1, (j - (c - 1) / 2) * 0.2, g, 1, 0.55, 1); n++; } } return g; }
function dust() { const g = G(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; sph(0.07, DUST, Math.cos(a) * 0.5, 0.05, Math.sin(a) * 0.36, g, 1.4, 0.7, 1); } return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('ceil', (() => { const g = G(); rbox(4.0, 0.14, 3.0, 0.02, M('#fff2dc', 0.8), 0, 0, 0, g); sph(0.12, basic('#fff3a8'), 0.9, -0.1, 0.2, g); return g; })());
  reg('tower', tower()); reg('fuji', fuji()); reg('globe', globe()); reg('mochis', mochis()); reg('dust', dust());
  reg('trail', (() => { const g = G(); caps(0.11, 1.4, basic('#ffffff'), -0.12, 0, 0, g); caps(0.07, 1.0, basic('#ffe9a8'), 0.14, 0.2, 0, g); return g; })());
}
const PROPS = ['ceil', 'tower', 'fuji', 'globe', 'mochis', 'dust', 'trail', 'clock', 'towers', 'bolts'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function pal2At(s, x, y, z, ry) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); return w.userData; }
const hop = (lt, t0, T, h) => { const p = ((lt - t0) % T + T) % T / T; return lt < t0 ? 0 : h * 4 * p * (1 - p); };
const up = (u) => { u.arm('L', 2.6, 0.8, 0.2); u.arm('R', 2.6, 0.8, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); };
const wow = { lid: 0, brow: -1, browY: 1, look: [0, 0.2], mouth: 'o', open: 1 };
function trailAt(s, x, y, z, len = 1) { const t = s.P.trail; t.visible = true; t.position.set(x, y, z); t.scale.set(1, len, 1); }
// cold-open event (replayed in "j20"): blasts up from Earth into space
function space(lt, s, t0, zoom) {
  const g = s.P.globe; g.visible = true;
  const f = ease(k(lt, t0 - 0.15, t0 + 0.25)); const y = -3.2 + 5.2 * f + 0.06 * Math.sin(lt * 2.4);
  const u = heroAt(s, 0, y, 0.6, 0.15); u.body.rotation.z = 0.25 * (1 - f) + 0.05 * Math.sin(lt * 2);
  if (lt < t0 + 0.6) { trailAt(s, 0, y - 0.6 - 0.6 * (1 - k(lt, t0, t0 + 0.6)), 0.6, 1.2 * (1 - k(lt, t0 + 0.2, t0 + 0.6)) + 0.01); up(u); u.face(wow); }
  else if (!zoom || lt < 1.6) { u.arm('L', 1.6, 1.2, 0.3); u.arm('R', 1.6, 1.2, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0, brow: -0.6, browY: 1, look: [-0.5, -0.6], mouth: 'o', open: 0.6 }); }
  else { u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.arm('R', 0.6, 0.9, 0.3); u.hand('R', 'pa'); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); u.face({ lid: 0.45, brow: 0.6, look: [0.1, 0.1], mouth: 'smile' }); }
  return u;
}
const plan = [
  // 0) cold open: jumps into space -> push in "…あけおめ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: SPACE, show: [],
    cam: { p0: [0.1, 3.0, 8.6], p1: [0.15, 3.45, 3.95], l0: [0, 2.3, 0], l1: [0, 3.38, 0.6], hold: 1.4, dur: 2.2 },
    shake: [[0.3, 0.08, 0.6]], lines: [[0.3, 0.8]],
    sfx: [[0.0, 'whoosh_gust', -12], [0.3, 'impact_doon', -9], [0.35, 'whoosh_swing', -11], [0.9, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.3, text: 'ビューン!!', x: 600, y: 1300, rot: -6, color: YEL, size: 92, dur: 0.9 },
      { t: 0.85, text: 'う、宇宙!?', x: 300, y: 560, rot: -8, color: '#ffffff', size: 70, dur: 0.8 },
      { t: 2.2, text: '…あけおめ♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { space(lt, s, 0.3, true); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: ['clock'], hero2: true,
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const c = s.P.clock; c.visible = true; c.position.set(0, 2.05, -2.2); c.scale.setScalar(1.2); c.userData.hh.rotation.z = 0; c.userData.mh.rotation.z = -0.05 * lt;
      const u = heroAt(s, -0.65, 0, 0.3, 0.2); const v = pal2At(s, 0.7, 0, 0.1, -0.3);
      u.body.scale.set(1, 0.92, 1); u.arm('L', 0.3, 1.0, 0.3); u.arm('R', 0.3, 1.0, 0.3); u.hand('L', 'gu'); u.hand('R', 'gu');
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.9, look: [0.3, 0.1], mouth: 'smile' });
      v.arm('L', 1.5, 0.6, 0.8); v.hand('L', 'choki'); v.face({ lid: 0.3, brow: 0.5, look: [-0.5, 0], mouth: 'smile' }); } },
  // 2) 1st: 30 cm
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hero2: true, hud: ['ジャンプ', '30cm'],
    cam: { p0: [0.1, 1.65, 5.2], p1: [0.1, 1.6, 4.8], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_boyon', -13], [1.7, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1回目[30cm]', y: 450, size: 88, border: CY, sub: '60代前半の平均32.9cm（参考）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.8; return lt > t0 ? [{ t: t0, text: 'ふつうの年越し', x: 540, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { const y = hop(lt, 0.6, 0.8, 0.3); const u = heroAt(s, -0.65, y, 0.3, 0.2); const v = pal2At(s, 0.7, hop(lt, 0.7, 0.8, 0.3), 0.1, -0.3);
      for (const x of [u, v]) { x.arm('L', y > 0.05 ? 2.4 : 0.6, 0.6, 0.2); x.arm('R', y > 0.05 ? 2.4 : 0.6, 0.6, 0.2); x.hand('L', 'pa'); x.hand('R', 'pa'); x.face({ lid: 0.3, brow: 0.5, look: [0, 0.1], mouth: 'smile' }); } } },
  // 3) 4th: 2.4 m, head hits the ceiling
  { sc: 'st', say: ['j4'], pre: 0.12, pal: ['#c8f0e0', '#f0fff8', '#2cb5a0'], show: [], hud: ['ジャンプ', '2.4m'],
    cam: { p0: [0.1, 1.5, 6.4], p1: [0.1, 1.5, 6.0], l0: [0.1, 1.95, 0] },
    shake: [[1.1, 0.06, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [0.7, 'whoosh_swing', -13], [1.1, 'impact_don', -10], [1.3, 'comic_tsukkomi', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '4回目[2.4m]', y: 450, size: 86, border: CY, sub: '30cm×2³・天井2.4m（仮定・試算）' }] : []; },
    stamps: [{ t: 1.1, text: 'ゴツン!', x: 780, y: 760, rot: 8, color: RED, size: 76, dur: 1.0 }],
    act(lt, s) { const c = s.P.ceil; c.visible = true; c.position.set(0, 2.47, 0);
      const a = ease(k(lt, 0.7, 1.1)), b = ease(k(lt, 1.3, 1.8)); const y = 0.56 * a * (1 - b);
      const u = heroAt(s, 0, y, 0.3, 0.1);
      if (lt < 0.7) { u.body.scale.set(1, 0.9, 1); u.arm('L', 0.3, 1.0, 0.3); u.arm('R', 0.3, 1.0, 0.3); u.face({ lid: 0.3, brow: 0.8, look: [0, 0.4], mouth: 'smile' }); }
      else if (lt < 1.1) { up(u); u.face(wow); }
      else { u.reach('L', V(-0.05, y + 1.85, 0.35)); u.hand('L', 'pa'); u.arm('R', 1.4, 1.1, 0.4); u.hand('R', 'pa'); u.face({ lid: 0.85, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.5 }); } } },
  // 4) 10th: 154 m, above the observation deck
  { sc: 'st', say: ['j10'], pre: 0.12, pal: ['#c9e8ff', '#bfe3b0', '#3f8fd8'], show: ['towers'], hud: ['ジャンプ', '154m'], hudColor: YEL,
    cam: { p0: [0.2, 2.3, 6.8], p1: [0.2, 2.35, 6.4], l0: [0.1, 1.9, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_gust', -13], [2.2, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '10回目[154m]', y: 450, size: 86, border: RED, sub: '展望台150m・滞空11秒（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.j10 + 2.0; return lt > t0 ? [{ t: t0, text: 'タワーより上', x: 540, y: 1470, h: 100, bg: YEL }] : []; },
    act(lt, s) { const t = s.P.tower; t.visible = true; t.position.set(0.75, 0, -0.6); t.scale.setScalar(1.0);
      const ty = s.P.towers; ty.visible = true; ty.position.set(0, 0, 0.9); ty.scale.setScalar(0.6);
      const f = ease(k(lt, 0.4, 1.0)); const u = heroAt(s, -0.6, 0.2 + 0.9 * f + 0.05 * Math.sin(lt * 3), 0.4, 0.25, 0.8);
      if (lt < 1.0) trailAt(s, -0.55, u.body ? s.hero.position.y - 0.5 : 0, 0.4, 0.9);
      up(u); u.head.rotation.x = 0.25; u.face(lt > 1.4 ? { lid: 0, brow: -1, browY: 1, look: [0.6, -0.7], mouth: 'o', open: 0.8 } : wow); } },
  // 5) 15th: above Mt. Fuji, 1 minute airborne
  { sc: 'st', say: ['j15'], pre: 0.12, pal: ['#8fd0ff', '#d8f0ff', '#3f8fd8'], show: [], hud: ['ジャンプ', '4,915m'], hudColor: YEL,
    cam: { p0: [0.2, 2.6, 7.0], p1: [0.2, 2.7, 6.4], l0: [0.0, 2.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'amb_wind', -15], [2.2, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '15回目[4,915m]', y: 450, size: 84, border: RED, sub: '富士山3,776m・滞空63秒（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.j15 + 1.9; return lt > t0 ? [{ t: t0, text: '空中に1分', x: 540, y: 1470, h: 104, bg: YEL }] : []; },
    act(lt, s) { const fj = s.P.fuji; fj.visible = true; fj.position.set(0.3, 0, -1.2);
      const u = heroAt(s, -0.35, 1.75 + 0.08 * Math.sin(lt * 2), 0.9, 0.2, 0.75);
      u.body.rotation.z = 0.15 * Math.sin(lt * 1.5);
      if (lt < 1.8) { u.arm('L', 1.6, 1.3, 0.2); u.arm('R', 1.6, 1.3, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0, brow: -0.6, browY: 1, look: [0.3, -0.6], mouth: 'o', open: 0.6 }); }
      else { u.arm('L', 0.2, 0.4, 2.0); u.arm('R', 0.2, 0.4, 2.0); u.hand('L', 'gu'); u.hand('R', 'gu'); u.face({ lid: 0.6, brow: 0.2, look: [0.2, 0], mouth: 'flat' }); } } },
  // 6) 20th: space (replay of the cold open)
  { sc: 'st', say: ['j20'], pre: 0.12, pal: SPACE, show: [], hud: ['ジャンプ', '157km'], hudColor: YEL,
    cam: { p0: [0.1, 3.0, 8.6], p1: [0.1, 3.0, 8.0], l0: [0, 2.3, 0] },
    shake: [[1.0, 0.06, 0.5]], lines: [[1.0, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_swing', -11], [1.05, 'impact_doon', -11], [2.4, 'end_kira', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '20回目[157km]', y: 450, size: 84, border: RED, sub: '宇宙の目安100km・滞空6分（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.j20 + 1.9; return lt > t0 ? [{ t: t0, text: '宇宙で年越し', x: 540, y: 1470, h: 104, bg: YEL }] : []; },
    stamps: [{ t: 1.0, text: 'ビューン!', x: 800, y: 1080, rot: 8, color: YEL, size: 70, dur: 0.8 }],
    act(lt, s) { space(lt, s, 1.0, false); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.arm('R', 1.2, 0.8, 1.6); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) landing at 198 km/h
  { sc: 'st', say: ['land'], pre: 0.12, pal: ['#b8c8ff', '#eef1ff', '#7a4cff'], show: [], hud: ['着地', '198km/h'], hudColor: RED,
    cam: { p0: [0.1, 1.7, 5.6], p1: [0.1, 1.65, 5.2], l0: [0.1, 1.3, 0] },
    shake: [[0.9, 0.08, 0.5]], lines: [[0.9, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.5, 'comic_fall', -13], [0.9, 'impact_doon', -9], [1.1, 'crack_rock', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '着地[時速198km]', y: 450, size: 80, border: RED, sub: '154mから落下・空気抵抗なし（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.land + 1.9; return lt > t0 ? [{ t: t0, text: '高速道路の約2倍', x: 540, y: 1470, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 0.9, text: 'ドーン!!', x: 780, y: 1100, rot: 8, color: RED, size: 80, dur: 1.0 }],
    act(lt, s) { const f = k(lt, 0.4, 0.9); const y = 4.5 * (1 - f * f); const u = heroAt(s, 0, y, 0.3, 0.1);
      if (lt < 0.9) { trailAt(s, 0, y + 2.4, 0.3, 0.9); up(u); u.face(wow); }
      else { const d = s.P.dust; d.visible = true; d.position.set(0, 0, 0.3); d.scale.setScalar(0.6 + 0.8 * ease(k(lt, 0.9, 1.4)));
        u.body.scale.set(1.12, 0.84 + 0.16 * ease(k(lt, 0.9, 1.6)), 1.1); u.arm('L', 0.4, 1.4, 0.2); u.arm('R', 0.4, 1.4, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
        u.face({ lid: 0.8, brow: -1, browY: 1, look: [0, -0.2], mouth: 'o', open: 0.4 }); } } },
  // 9) 92 tons on the legs at take-off
  { sc: 'st', say: ['leg'], pre: 0.12, pal: ['#fff0a0', '#fffbe0', '#ffb000'], show: [], hud: ['足に', '92トン'], hudColor: RED,
    cam: { p0: [0.15, 1.5, 5.0], p1: [0.15, 1.45, 4.6], l0: [0.15, 1.15, 0] },
    shake: [[1.0, 0.04, 0.8]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'zap_small', -14], [1.6, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '足に[92トン]', y: 450, size: 86, border: RED, sub: '踏み切り40cm・60kg（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.leg + 1.9; return lt > t0 ? [{ t: t0, text: '体重の1,500倍', x: 540, y: 1470, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.0, text: 'ミシミシ…', x: 800, y: 1250, rot: 8, color: RED, size: 64, dur: 1.2 }],
    act(lt, s) { const sq = ease(k(lt, 0.4, 0.9)); const u = heroAt(s, -0.1, 0, 0.4, 0.2); u.body.scale.set(1 + 0.08 * sq, 1 - 0.14 * sq, 1);
      const b = s.P.bolts; if (b && lt > 1.0) { b.visible = true; b.position.set(0.55, 0.35, 0.6); b.scale.setScalar(1.2); }
      u.arm('L', 0.6, 0.8, 1.8); u.arm('R', 0.6, 0.8, 1.8); u.hand('L', 'gu'); u.hand('R', 'gu');
      u.face(lt > 1.0 ? { lid: 0.6, brow: -1, browY: 1, look: [0.3, -0.5], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.9, look: [0, 0.3], mouth: 'flat' }); } },
  // 10) 790 mochi of energy
  { sc: 'st', say: ['mochi'], pre: 0.12, pal: ['#ffd0dc', '#fff0f4', '#ff5a4f'], show: [], hud: ['お餅', '790個'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.6], p1: [0.1, 1.55, 5.2], l0: [0.1, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_eat', -12], [2.2, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'お餅[790個]', y: 450, size: 86, border: RED, sub: '効率25%・1個112kcal（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.mochi + 2.3; return lt > t0 ? [{ t: t0, text: '8.8万kcal', x: 540, y: 1470, h: 96, bg: YEL }] : []; },
    act(lt, s) { const m = s.P.mochis; m.visible = true; m.position.set(0.6, 0, -0.1); m.scale.setScalar(1.3); m.rotation.set(0, 0.3, 0);
      const u = heroAt(s, -0.45, 0, 0.5, 0.35); const p = V(0.2, 1.05, 0.7); u.reach('R', p); u.hand('R', 'pa');
      const o = s.P.trail; // reuse nothing; hold a mochi via small sphere is the top of pile
      u.arm('L', 0.4, 0.5, 0.2); u.hand('L', 'pa');
      if (lt > 1.8) { u.head.scale.set(1.16 + 0.04 * Math.sin(lt * 14), 0.97, 1.1); u.face({ lid: 0.7, brow: -1, browY: 1, look: [0.4, 0], mouth: 'flat' }); }
      else u.face({ lid: 0, brow: -0.8, browY: 1, look: [0.6, -0.2], mouth: 'o', open: 0.8 }); } },
  // 11) good news / bad news: 6 min off Earth at midnight, but land 4 km west
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0c0', '#f2fff0', '#3fae4a'], show: ['towers'], hud: ['着地', '4km西'], hudColor: RED, hero2: true,
    cam: { p0: [0.05, 1.7, 6.0], p1: [0.05, 1.65, 5.6], l0: [0.05, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.1, 'end_kira', -13], [3.0, 'whoosh_slide', -12], [3.6, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.6; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：新年に6分間 地球にいない', x: 540, y: 470, h: 76, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：着地は4km西（試算）', x: 540, y: 600, h: 76, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 3.6, text: 'ここどこ!?', x: 800, y: 1150, rot: 8, color: RED, size: 70, dur: 1.0 }],
    act(lt, s) { const ty = s.P.towers; ty.visible = true; ty.position.set(0, 0, -0.2); ty.scale.setScalar(0.8);
      const f = ease(k(lt, 2.9, 3.5)); const u = heroAt(s, 2.4 - 3.0 * f, 3.2 * (1 - f), 0.4, 0.2);
      const v = pal2At(s, 0.7, 0, 0.1, -0.5); v.arm('L', 1.5, 0.6, 0.8); v.hand('L', 'choki');
      v.face(lt > 3.5 ? { lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.5, look: [0.2, 0.6], mouth: 'smile' });
      if (lt < 3.5) { up(u); u.face({ lid: 0.3, brow: 0.6, look: [-0.3, -0.3], mouth: 'smile' }); }
      else { u.reach('L', V(u.body ? s.hero.position.x - 0.1 : 0, 1.85, 0.6)); u.hand('L', 'pa'); u.arm('R', 0.5, 0.8, 0.3); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, -0.1], mouth: 'o', open: 0.6 }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '跳びたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'ふつうでいい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '来年も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, hop(lt, 0.2, 0.9, 0.12), 0.3, 0.1);
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.arm('R', 0.5, 0.6, 0.3); u.hand('R', 'pa'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[年越しジャンプ]が', '1回ごとに[2倍]高くなったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['年越しジャンプ', '×2ずつ'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
