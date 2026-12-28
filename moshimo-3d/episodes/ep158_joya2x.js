// ep158_joya2x (pop / arm A1 体の動作が倍々): もしも除夜の鐘をつくたび2倍強くなったら？
// 型は sp_geppu2x / ep157。台本・数字・小道具は自作。年末（12/31 除夜の鐘）を入り口に。
// 前提（試算）: 撞木100kg・ふつう秒速2m（仮定）→ 1回目 200J。n回目のエネルギー 200J×2^(n-1)
//   音: 鐘から5mで約80dB・100mで約60dB（テレビ番組の測定・報道）。エネルギー2倍で+3dB
//   届く距離: 30dBまで（仮定）・距離2倍で-6dB → ふつう約1.6km、2倍ごとに×√2
//   11回目 ×1024: 撞木 秒速64m＝時速230km / 110dB / 届く距離 51km
//   15回目 ×16384: 122dB（120dB＝耳が痛い大きさ）
//   21回目 ×約105万: 届く距離 約1,620km（東京→那覇 約1,550km）
//   39回目: 80+3×38＝194dB（空気中の音の上限 約194dB）→ 衝撃波
//   101回目: 200J×2^100＝2.5×10^32J ＞ 地球の重力結合エネルギー 約2.2×10^32J
//   苦情: 東京都小金井市の寺が2014年から除夜の鐘を自粛（弁護士ドットコムニュース）
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep158_joya2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#1f2a4a', '#33406a', '#ffd23a'];
const BRONZE = M('#6b5a3a', 0.45), BRONZE2 = M('#857048', 0.4), WOOD = M('#a8733e', 0.7), WOOD2 = M('#7a4f2a', 0.7),
  ROOF = M('#3c3f4a', 0.6), ROPE = M('#efe2c0', 0.8), BOLT = M('#ffe14a', 0.3), SEA = M('#3f8fe0', 0.45), LAND = M('#5cc06a', 0.6);
const RING = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, depthWrite: false });

const BX = 0.5, BY = 1.45; // bell centre
function tower() { const g = G();
  for (const x of [-0.78, 0.78]) for (const z of [-0.55, 0.55]) cyl(0.07, 0.07, 2.5, WOOD2, x, 1.25, z, g);
  rbox(1.9, 0.12, 1.4, 0.03, WOOD2, 0, 2.5, 0, g);
  const r = rbox(2.4, 0.16, 1.9, 0.05, ROOF, 0, 2.66, 0, g);
  rbox(1.6, 0.22, 1.2, 0.08, ROOF, 0, 2.82, 0, g);
  return g; }
function bell() { const g = G(); // origin = hanging point (top)
  cyl(0.1, 0.1, 0.18, BRONZE, 0, -0.06, 0, g);
  sph(0.38, BRONZE, 0, -0.3, 0, g, 1, 0.45, 1);
  cyl(0.38, 0.47, 0.9, BRONZE, 0, -0.72, 0, g);
  cyl(0.485, 0.485, 0.08, BRONZE2, 0, -1.15, 0, g);
  for (const y of [-0.45, -0.85]) cyl(0.4 + (y < -0.6 ? 0.04 : 0.005), 0.4 + (y < -0.6 ? 0.04 : 0.005), 0.04, BRONZE2, 0, y, 0, g);
  sph(0.09, BRONZE2, 0, -0.82, 0.44, g, 1, 1, 0.4); // striking seat
  return g; }
function shumoku() { const g = G(); // origin = log centre, log along x
  const l = cyl(0.1, 0.1, 0.8, WOOD, 0, 0, 0, g); l.rotation.z = Math.PI / 2;
  for (const x of [-0.22, 0.22]) cyl(0.012, 0.012, 1.3, ROPE, x, 0.65, 0, g);
  const e = cyl(0.012, 0.012, 0.7, ROPE, -0.45, -0.3, 0, g); e.rotation.z = 0.2; return g; }
function rings() { const g = G(); g.userData.r = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 64), RING); g.add(m); return m; }); return g; }
function bolt() { const g = G(); let x = 0, y = 0;
  for (let i = 0; i < 5; i++) { const a = i % 2 ? 0.5 : -0.5; const L = 0.55; const b = rbox(0.09, L, 0.06, 0.02, BOLT, x + Math.sin(a) * L / 2, y - Math.cos(a) * L / 2, 0, g); b.rotation.z = -a; x += Math.sin(a) * L; y -= Math.cos(a) * L; }
  return g; }
function earth() { const g = G(); g.userData.p = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10, i * Math.PI / 2, Math.PI / 2, j * Math.PI / 2, Math.PI / 2), (i + j) % 2 ? LAND : SEA);
    m.userData.dir = V(Math.cos(i * Math.PI / 2 + Math.PI / 4), j ? -0.7 : 0.7, -Math.sin(i * Math.PI / 2 + Math.PI / 4)).normalize(); g.add(m); g.userData.p.push(m); }
  return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  const t = tower(); t.position.set(BX, 0, 0); reg('tower', t);
  const b = bell(); b.position.set(BX, BY + 0.6, 0); reg('bell', b);
  reg('log', shumoku()); reg('rings', rings()); reg('bolt', bolt()); reg('earth', earth());
}
const PROPS = ['tower', 'bell', 'log', 'rings', 'bolt', 'earth'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, w = s.hero) { w.visible = true; w.rotation.order = 'YXZ'; w.position.set(x, y, z); w.rotation.set(0, ry, 0); w.scale.setScalar(1); return w.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const SCARED = { lid: 0, brow: -1, browY: 1, look: [0, 0.2], mouth: 'o', open: 1 };
const GRIN = { lid: 0.3, brow: 0.6, look: [0.2, 0.1], mouth: 'smile' };

// tower + bell + log. sw = log offset along x (0 = touching the bell, negative = pulled back). bellSw = bell sway angle
function belfry(s, sw = -0.35, bellSw = 0) {
  s.P.tower.visible = true; const b = s.P.bell; b.visible = true; b.rotation.set(0, 0, bellSw);
  const L = s.P.log; L.visible = true; L.position.set(BX - 0.47 - 0.4 + sw, BY - 0.82 + 0.6, 0); L.rotation.set(0, 0, 0);
  return L.position.clone();
}
// hero pulls the rope at the back end of the log
function ringer(s, logC, dx = 0, face = GRIN, ry = 0.5) { const end = logC.clone().add(V(-0.4, 0, 0)); const u = heroAt(s, end.x + 0.05 + dx, 0, 0.5, ry);
  u.reach('R', end.clone().add(V(0.12, -0.05, 0.1))); u.hand('R', 'gu');
  u.reach('L', end.clone().add(V(-0.05, -0.12, 0.12))); u.hand('L', 'gu'); u.face(face); return u; }
// a swing: pulled back, released at t0-0.25, hits at t0
function swingX(lt, t0, back = 0.4) { if (lt < t0 - 0.25) return -0.15 - (back - 0.15) * ease(k(lt, t0 - 1.0, t0 - 0.3)); if (lt < t0) return -back * (1 - k(lt, t0 - 0.25, t0)) ** 1.5; return -0.25 * ease(k(lt, t0, t0 + 0.6)); }
function waves(s, lt, t0, big = 3, n = 3, speed = 1) { const R = s.P.rings; if (lt < t0) return; R.visible = true; R.position.set(BX, BY, 0.1);
  R.userData.r.forEach((m, i) => { const a = ((lt - t0) * speed - i * 0.22); m.visible = a > 0 && a < 1 && i < n; const r = 0.6 + big * Math.max(0, a); m.scale.setScalar(r); m.material.opacity = 0.75 * (1 - Math.max(0, a)); }); }
// cold-open event (replayed in "shock"): strike -> shockwave -> friend flies into the sky
function boom(lt, s, t0) {
  const c = belfry(s, swingX(lt, t0, 0.45), lt > t0 ? 0.12 * Math.sin((lt - t0) * 9) * Math.exp(-(lt - t0) * 1.5) : 0);
  const u = ringer(s, c, (lt < t0 ? 0 : -0.1 * ease(k(lt, t0, t0 + 0.3))), lt < t0 ? { lid: 0.1, brow: 0.9, look: [0.5, 0], mouth: 'o', open: 0.4 } : SCARED);
  waves(s, lt, t0, 5, 3, 1.3);
  const w = s.hero2; w.visible = true; w.rotation.order = 'YXZ'; const v = w.userData; const fe = k(lt, t0 + 0.05, t0 + 1.0) ** 0.7;
  w.position.set(2.0 + 2.6 * fe, 4.0 * Math.sin(Math.PI * 0.5 * fe), 0.2 - 1.2 * fe); w.rotation.set(0, -0.5 + 8 * fe, -0.8 * fe);
  if (lt < t0) { v.arm('L', 0.4, 0.5, 0.3); v.arm('R', 0.4, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.3, brow: 0.4, look: [-0.6, 0], mouth: 'smile' }); }
  else { v.arm('L', 2.6, 0.9, 0.3); v.arm('R', 2.6, 0.9, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 1 }); }
  return u;
}
const plan = [
  // 0) cold open: GOOON -> friend flies away -> push in "…煩悩、消えた♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.45, 2.3, 9.8], p1: [-0.82, 1.5, 4.0], l0: [0.45, 1.4, 0], l1: [-0.82, 1.42, 0.5], hold: 1.4, dur: 2.2 },
    shake: [[0.3, 0.08, 0.7]], lines: [[0.0, 0.9]],
    sfx: [[0.0, 'whoosh_swing', -12], [0.3, 'temple_bell', -8], [0.32, 'impact_doon', -10], [0.5, 'comic_boyon', -11], [0.95, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.3, text: 'ゴォォーン!!', x: 560, y: 1300, rot: -6, color: YEL, size: 92, dur: 1.0 },
      { t: 0.85, text: 'うわぁ〜!', x: 800, y: 560, rot: 8, color: '#ffffff', size: 70, dur: 0.8 },
      { t: 2.2, text: '…煩悩、消えた♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { boom(lt, s, 0.3);
      if (lt > 1.5) { const e = ease(k(lt, 1.5, 1.9)); const u = heroAt(s, -0.82, 0, 0.5, 0.5 * (1 - e) + 0.05 * e);
        belfry(s, -0.25, 0.12 * Math.sin((lt - 0.3) * 9) * Math.exp(-(lt - 0.3) * 1.5));
        u.arm('R', 1.6, 0.5, 0.7); u.hand('R', 'choki'); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa');
        u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); u.face({ lid: 0.55, brow: 0.6, look: [0, 0.1], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#2a3558', '#3d4a78', '#ffd23a'], show: [],
    cam: { p0: [-0.45, 1.7, 5.6], p1: [-0.45, 1.65, 5.3], l0: [-0.45, 1.35, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.3, 'comic_boyon', -12]],
    stamps: [{ t: 2.4, text: '2倍!?', x: 800, y: 1120, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const c = belfry(s, -0.3); const sur = lt > 2.3;
      ringer(s, c, 0, sur ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, -0.2], mouth: 'smile' }, 0.4); } },
  // 2) normal: 80 dB at 5 m
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['除夜の鐘', '80dB'],
    cam: { p0: [-0.15, 1.75, 6.6], p1: [-0.15, 1.7, 6.3], l0: [-0.15, 1.3, 0] },
    sfx: [[0.3, 'temple_bell', -14], [0.4, 'text_pa', -10], [1.6, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '5mで[80dB]', y: 450, size: 92, border: CY, sub: '鐘から100mで約60dB（テレビ番組の測定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.4; return lt > t0 ? [{ t: t0, text: '1回目 ふつうの強さ', x: 540, y: 1450, h: 90, bg: YEL }] : []; },
    act(lt, s) { const t0 = 0.3; const c = belfry(s, lt < t0 ? -0.2 * (1 - k(lt, 0, t0)) : -0.15 * ease(k(lt, t0, t0 + 0.8)), lt > t0 ? 0.02 * Math.sin((lt - t0) * 8) : 0);
      ringer(s, c, 0, { lid: 0.3, brow: 0.3, look: [0.3, 0.2], mouth: 'smile' }); waves(s, lt, t0, 0.8, 1, 0.6); } },
  // 3) 11th: log 230 km/h
  { sc: 'st', say: ['b11'], pre: 0.12, pal: ['#ffd0d0', '#fff2f2', '#e2463c'], show: [], hud: ['11回目', '×1024'],
    cam: { p0: [-0.15, 1.8, 6.8], p1: [-0.15, 1.75, 6.4], l0: [-0.15, 1.3, 0] },
    lines: [[0.6, 1.8]], shake: [[1.0, 0.05, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [0.75, 'whoosh_swing', -12], [1.0, 'temple_bell', -10], [1.05, 'impact_don', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '撞木[時速230km]', y: 450, size: 86, border: RED, sub: '撞木100kg・ふつう秒速2m（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.b11 + 1.5; return lt > t0 ? [{ t: t0, text: 'ふつう 時速7km', x: 290, y: 1450, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: 'プロの剛速球 160km', x: 750, y: 1450, h: 80, bg: YEL }] : []; },
    act(lt, s) { const t0 = 1.0; const c = belfry(s, swingX(lt, t0, 0.5), lt > t0 ? 0.08 * Math.sin((lt - t0) * 9) * Math.exp(-(lt - t0)) : 0);
      ringer(s, c, 0, lt < t0 ? { lid: 0, brow: 1, look: [0.5, 0], mouth: 'o', open: 0.5 } : SCARED); waves(s, lt, t0, 2.5, 2, 1); } },
  // 4) heard 50 km away (normal 1.6 km)
  { sc: 'st', say: ['far'], pre: 0.12, pal: ['#d8f0c8', '#f6fff0', '#3fae4a'], show: [], hud: ['届く距離', '50km'], hero2: true,
    cam: { p0: [-0.15, 2.0, 7.8], p1: [-0.15, 1.95, 7.4], l0: [-0.15, 1.2, 0] },
    sfx: [[0.2, 'temple_bell', -12], [0.4, 'text_pa', -10], [1.8, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '音が届く[50km]', y: 450, size: 88, border: CY, sub: '30dBまで届くとして（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.far + 1.2; return lt > t0 ? [{ t: t0, text: 'ふつう 1.6km', x: 290, y: 1460, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: '11回目 50km', x: 770, y: 1460, h: 92, bg: YEL }] : []; },
    stamps: [{ t: 1.8, text: '…ゴーン?', x: 820, y: 1000, rot: 8, color: '#ffffff', size: 60, dur: 1.4 }],
    act(lt, s) { const c = belfry(s, -0.2, 0.06 * Math.sin(lt * 8) * Math.exp(-lt * 0.6)); ringer(s, c, 0, GRIN); waves(s, lt, 0.2, 6, 3, 0.7);
      const v = heroAt(s, 1.3, 0, -3.0, -0.4, s.hero2); const on = lt > 1.6;
      v.reach('L', facePt(s, -0.45, 0.05, 0.05, s.hero2)); v.hand('L', 'pa'); v.arm('R', on ? 2.5 : 0.4, 0.4, 0.2); v.hand('R', 'pa');
      v.face(on ? { lid: 0, brow: -0.6, browY: 1, look: [-0.5, 0.1], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.2, look: [-0.5, 0.1], mouth: 'flat' }); } },
  // 5) 21st: 1,600 km to Okinawa
  { sc: 'st', say: ['b21'], pre: 0.12, pal: ['#c9e8ff', '#eef7ff', '#3f8fd8'], show: [], hud: ['21回目', '×105万'],
    cam: { p0: [-0.1, 3.2, 10.5], p1: [-0.1, 3.0, 9.8], l0: [-0.1, 1.3, 0] },
    lines: [[0.4, 2.0]], shake: [[0.4, 0.05, 0.8]],
    sfx: [[0.3, 'temple_bell', -9], [0.35, 'impact_doon', -12], [0.5, 'text_pa', -10], [2.2, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[1600km]先まで', y: 450, size: 88, border: CY, sub: '東京→那覇 約1,550km' }] : []; },
    tags(lt) { const t0 = this.lt.b21 + 1.8; return lt > t0 ? [{ t: t0, text: '日本じゅうで聞こえる', x: 540, y: 1460, h: 96, bg: YEL }] : []; },
    act(lt, s) { const t0 = 0.3; const c = belfry(s, swingX(lt, t0, 0.45), lt > t0 ? 0.1 * Math.sin((lt - t0) * 9) * Math.exp(-(lt - t0)) : 0);
      const u = ringer(s, c, 0, lt < t0 ? GRIN : { lid: 0.1, brow: 0.9, look: [0, 0.3], mouth: 'o', open: 0.8 }); waves(s, lt, t0, 9, 3, 0.8); } },
  // 6) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [-0.6, 1.6, 4.6], p1: [-0.7, 1.5, 4.0], l0: [-0.7, 1.4, 0.4] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const c = belfry(s, -0.3); const u = heroAt(s, -1.05, 0, 0.55, 0.15);
      u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.arm('R', 1.2, 0.8, 1.6); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 7) 15th: 122 dB, ears hurt
  { sc: 'st', say: ['itai'], pre: 0.12, pal: ['#ffd9a8', '#fff4e4', '#e2463c'], show: [], hud: ['15回目', '122dB'], hudColor: RED,
    cam: { p0: [-0.5, 1.6, 4.8], p1: [-0.55, 1.55, 4.4], l0: [-0.6, 1.35, 0.4] },
    shake: [[0.3, 0.03, 2.0]],
    sfx: [[0.2, 'temple_bell', -10], [0.4, 'text_pa', -10], [1.4, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'そばで[122dB]', y: 450, size: 88, border: RED, sub: '2倍ごとに+3dB（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.itai + 1.6; return lt > t0 ? [{ t: t0, text: '120dB＝耳が痛い大きさ', x: 540, y: 1460, h: 86, bg: YEL }] : []; },
    stamps: [{ t: 1.4, text: 'キーン!!', x: 820, y: 1080, rot: 8, color: RED, size: 72, dur: 1.2 }],
    act(lt, s) { belfry(s, -0.25, 0.08 * Math.sin(lt * 9) * Math.exp(-lt * 0.5)); const u = heroAt(s, -1.0, 0, 0.55, 0.15);
      const w = 0.015 * Math.sin(lt * 30); u.reach('L', facePt(s, -0.44, 0.02 + w, 0.05)); u.reach('R', facePt(s, 0.44, 0.02 - w, 0.05)); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.85, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.6 + 0.3 * Math.sin(lt * 12) }); } },
  // 8) complaints are real even now
  { sc: 'st', say: ['kujou'], pre: 0.12, pal: ['#e6dcff', '#f7f3ff', '#7a5cd8'], show: [], hud: ['ご近所', '苦情'], hudColor: RED, hero2: true,
    cam: { p0: [0.0, 1.6, 5.2], p1: [0.0, 1.55, 4.9], l0: [0.0, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_tsukkomi', -11], [2.0, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふつうでも[苦情]', y: 450, size: 88, border: RED, sub: '除夜の鐘を自粛した寺も（2014年〜）' }] : []; },
    stamps: [{ t: 1.0, text: 'うるさ〜い!', x: 780, y: 1060, rot: 8, color: RED, size: 66, dur: 1.4 }],
    act(lt, s) { const u = heroAt(s, -0.7, 0, 0.3, 0.45); u.arm('L', 0.6, 0.3, 0.9); u.arm('R', 0.6, 0.3, 0.9); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.head.rotation.x = 0.15 * ease(k(lt, 1.0, 1.4)); u.face(lt > 1.0 ? { lid: 0.4, brow: -1, browY: 1, look: [0.5, -0.3], mouth: 'flat' } : GRIN);
      const v = heroAt(s, 0.75, 0, 0.1, -0.5, s.hero2); const on = lt > 0.9;
      v.arm('R', on ? 2.4 + 0.2 * Math.sin(lt * 10) : 0.4, 0.5, 0.5); v.hand('R', 'gu'); v.reach('L', facePt(s, -0.3, -0.75, 0.2, s.hero2)); v.hand('L', 'pa');
      v.face(on ? { lid: 0, brow: 1, look: [-0.6, -0.1], mouth: 'o', open: 0.8 } : { lid: 0.5, brow: 0.6, look: [-0.6, -0.1], mouth: 'flat' }); } },
  // 9) 39th: 194 dB -> shockwave (replay of the cold open)
  { sc: 'st', say: ['shock'], pre: 0.12, pal: HOOK, show: [], hud: ['39回目', '194dB'], hudColor: RED, hero2: true,
    cam: { p0: [0.15, 2.3, 9.8], p1: [0.15, 2.25, 9.3], l0: [0.15, 1.4, 0] },
    shake: [[1.1, 0.07, 0.6]], lines: [[1.1, 2.1]],
    sfx: [[0.3, 'text_pa', -10], [0.85, 'whoosh_swing', -12], [1.1, 'temple_bell', -9], [1.12, 'impact_doon', -10], [1.3, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[194dB]で衝撃波', y: 450, size: 86, border: RED, sub: '空気中の音の上限 約194dB' }] : []; },
    stamps: [{ t: 1.1, text: 'ドゴォン!', x: 760, y: 1020, rot: 8, color: RED, size: 72, dur: 0.9 }],
    act(lt, s) { boom(lt, s, 1.1); } },
  // 10) good news / bad news: Earth breaks at the 101st
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0c0', '#f2fff0', '#3fae4a'], show: [], hud: ['101回目', '地球'], hudColor: RED,
    cam: { p0: [0.05, 1.7, 6.3], p1: [0.05, 1.65, 6.0], l0: [0.05, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'end_kira', -13], [2.3, 'crack_rock', -11], [2.6, 'collapse', -13], [3.6, 'comic_stupid', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 1.9; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：煩悩が一発で消える', x: 540, y: 470, h: 78, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：101回目で地球が…', x: 540, y: 595, h: 78, bg: RED, fg: '#ffffff' }); return r; },
    note: '200J×2¹⁰⁰＝2.5×10³²J＞地球の結合エネルギー（試算）',
    act(lt, s) { const u = heroAt(s, -0.5, 0, 0.5, 0.25); const bad = lt > 1.9;
      if (!bad) { u.arm('R', 1.6, 0.5, 0.7); u.hand('R', 'choki'); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa'); u.face({ lid: 0.6, brow: 0.6, look: [0.1, 0.1], mouth: 'smile' }); }
      else { u.arm('L', 2.5, 0.9, 0.3); u.arm('R', 2.5, 0.9, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ ...SCARED, look: [0.5, 0.2] }); }
      const E = s.P.earth; E.visible = true; E.position.set(0.7, 1.75, -0.5); E.rotation.set(0.3, lt * 0.6, 0); E.scale.setScalar(0.55);
      const e = k(lt, 2.2, 3.4); E.userData.p.forEach(m => { m.position.copy(m.userData.dir).multiplyScalar(0.6 * e ** 0.7); m.rotation.set(e * 2 * m.userData.dir.y, 0, e * 2 * m.userData.dir.x); }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [-0.45, 1.65, 5.4], p1: [-0.45, 1.6, 5.1], l0: [-0.45, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'つきたい', x: 310, y: 1020, h: 104, bg: CY }, { t: t0 + 0.2, text: '耳せんほしい', x: 770, y: 1020, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1497, h: 68, bg: YEL }] : []; },
    act(lt, s) { const c = belfry(s, -0.3); const u = ringer(s, c, 0, { lid: 0.35, brow: 0.5, look: [0.1, 0.3], mouth: 'smile' }, 0.25); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero.rotation.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[除夜の鐘]を', 'つくたび[2倍]強くなったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['除夜の鐘', '×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
