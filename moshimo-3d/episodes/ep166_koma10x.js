// ep166_koma10x (pop / arm B 体の能力が一発で10倍): もしもこまを回す力が一発で10倍になったら？
// 型は sp_geppu2x / ep161。台本・数字・小道具は自作。12/31＝お正月の遊び（こま回し）の前日。
// 前提（試算・すべて仮定）: 木のこま 直径5cm・50g（円板で近似）、ふつう 1,200回転/分・回るのは30秒、ひもを巻く半径1.5cm
//   10倍 12,000回転/分＝毎秒200回転 → ふち π×0.05×200＝31.4m/s＝時速113km（ふつう11km）
//   回る時間：摩擦のブレーキが一定なら回転に比例 → 30秒×10＝5分（100倍で50分）
//   回転エネルギー ½Iω²（I=½mr²）：ふつう0.12J → 10倍12.3J（100倍）＝50gを25m持ち上げる
//   100倍 毎秒2,000回転 → ふち314m/s＝時速1,131km＝音速(340m/s)の92%／ エネルギー1,234J が先っぽ1点で熱に
//   ひも：200回転/s×2π×0.015m＝18.8m/s＝時速68km
//   割れる：円板の最大応力 (3+ν)/8·ρ·v²（ρ=600, ν=0.3）＝10倍0.24MPa／100倍24MPa ＞ 木目に直角の強さ 数MPa（仮定）
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep166_koma10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffe0d2', '#fff5ee', '#e2463c'];
const WOOD = M('#e9c38a', 0.55), DARK = M('#2a2c33', 0.5), SMOKE = M('#8a8d96', 0.95), SCORCH = M('#2b2420', 0.95), ROPE = M('#f4f0e6', 0.7),
  GLASS = M('#bfe4ff', 0.3), ROAD = M('#5a5f6a', 0.8), WHITE = M('#ffffff', 0.6), TOWER = M('#8fb4e8', 0.6), BOXW = M('#c98a4a', 0.6), SPARK = basic('#ffe27a');

function koma(c1, c2) { const g = G(); const s = G(); g.add(s); g.userData.spin = s;
  cyl(0.2, 0.015, 0.12, WOOD, 0, 0.06, 0, s); cyl(0.205, 0.205, 0.03, M(c1, 0.5), 0, 0.125, 0, s); cyl(0.05, 0.2, 0.06, WOOD, 0, 0.17, 0, s);
  cyl(0.03, 0.03, 0.12, M(c2, 0.5), 0, 0.25, 0, s);
  for (let i = 0; i < 3; i++) { const a = i * 2.09; rbox(0.07, 0.02, 0.05, 0.01, M(i % 2 ? c2 : c1, 0.5), 0.12 * Math.cos(a), 0.18, 0.12 * Math.sin(a), s).rotation.y = -a; }
  return g; }
function spin(o, lt, sp = 9, wob = 0.04) { o.visible = true; o.userData.spin.rotation.y = lt * sp; o.rotation.z = wob * Math.sin(lt * 7); o.rotation.x = wob * Math.cos(lt * 7); }
function puffs() { const g = G(); g.userData.p = Array.from({ length: 7 }, () => sph(0.1, SMOKE, 0, 0, 0, g)); return g; }
function smoke(o, lt, x, z, amp = 1) { o.visible = true; o.position.set(x, 0, z); o.userData.p.forEach((q, i) => { const a = (lt * 0.8 + i / 7) % 1;
  q.position.set(0.18 * Math.sin(i * 2.3) + 0.1 * a, 0.05 + 0.9 * a, 0.12 * Math.cos(i * 1.7)); q.scale.setScalar(Math.max(0.001, 0.12 * (0.4 + a) * amp * (1 - 0.6 * a))); }); }
function sparks() { const g = G(); g.userData.p = Array.from({ length: 10 }, () => sph(0.022, SPARK, 0, 0, 0, g)); return g; }
function spark(o, lt, x, y, z, amp = 1) { o.visible = true; o.position.set(x, y, z); o.userData.p.forEach((q, i) => { const a = (lt * 2.2 + i / 10) % 1, th = i * 2.4;
  q.position.set(Math.cos(th) * 0.5 * a * amp, 0.25 * Math.sin(Math.PI * a) * amp, Math.sin(th) * 0.4 * a * amp); q.scale.setScalar(0.022 * (1 - a) + 0.001); }); }
function scorch() { const g = G(); const d = cyl(0.3, 0.3, 0.006, SCORCH, 0, 0.004, 0, g); return g; }
function car(c) { const g = G(); rbox(0.72, 0.26, 0.4, 0.07, M(c, 0.5), 0, 0.22, 0, g); rbox(0.4, 0.2, 0.36, 0.06, GLASS, -0.04, 0.42, 0, g);
  for (const x of [-0.22, 0.22]) for (const z of [-0.18, 0.18]) { const w = cyl(0.08, 0.08, 0.06, DARK, x, 0.09, z, g); w.rotation.x = Math.PI / 2; } return g; }
function road() { const g = G(); rbox(7, 0.03, 0.9, 0.01, ROAD, 0, 0.015, 0, g); for (let i = 0; i < 8; i++) rbox(0.35, 0.01, 0.05, 0.005, WHITE, -3.2 + i * 0.9, 0.035, 0, g); return g; }
function tower() { const g = G(); rbox(0.9, 3.2, 0.7, 0.05, TOWER, 0, 1.6, 0, g);
  for (let f = 0; f < 8; f++) for (const x of [-0.22, 0.22]) rbox(0.22, 0.2, 0.02, 0.02, GLASS, x, 0.25 + f * 0.38, 0.36, g); return g; }
function rope() { const g = G(); const m = cyl(0.012, 0.012, 1, ROPE, 0, 0, 0, g); g.userData.m = m; return g; }
const UP = V(0, 1, 0);
function ropeAt(o, a, b) { o.visible = true; const m = o.userData.m, d = b.clone().sub(a); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, Math.max(0.01, d.length()), 1);
  m.quaternion.setFromUnitVectors(UP, d.normalize()); }
function bits() { const g = G(); const cs = ['#e2463c', '#e9c38a', '#3f7fe0', '#e9c38a', '#ffd23a', '#e9c38a', '#e2463c', '#e9c38a'];
  g.userData.p = cs.map((c, i) => rbox(0.1, 0.06, 0.08, 0.02, M(c, 0.55), 0, 0, 0, g)); return g; }
function toybox() { const g = G(); rbox(0.9, 0.45, 0.55, 0.04, BOXW, 0, 0.225, 0, g); rbox(0.92, 0.06, 0.57, 0.03, M('#a86a34', 0.6), 0, 0.46, 0, g); return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('koma', koma('#e2463c', '#ffd23a')); reg('koma2', koma('#3f7fe0', '#ffffff')); for (const n of ['koma', 'koma2']) { P[n].scale.setScalar(1.5); P[n].userData.home[2] = P[n].scale.clone(); } reg('smoke', puffs()); reg('sparks', sparks()); reg('scorch', scorch());
  reg('road', road()); reg('kcar', car('#3fae4a')); reg('tower', tower()); reg('rope', rope()); reg('bits', bits()); reg('toybox', toybox());
}
const PROPS = ['koma', 'koma2', 'smoke', 'sparks', 'scorch', 'road', 'kcar', 'tower', 'rope', 'bits', 'toybox'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, w = s.hero) { w.visible = true; w.rotation.order = 'YXZ'; w.position.set(x, y, z); w.rotation.set(0, ry, 0); w.scale.setScalar(1); return w.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const SCARED = { lid: 0, brow: -1, browY: 1, look: [0, 0.2], mouth: 'o', open: 1 };
const GRIN = { lid: 0.25, brow: 0.6, look: [0.2, 0.1], mouth: 'smile' };
// hero holds the koma in the right hand
function holdKoma(s, u, dx = 0.32, dy = -0.55, dz = 0.42, sc = 0.7) { const p = facePt(s, dx, dy, dz); u.reach('R', p); u.hand('R', 'gu');
  const o = s.P.koma; o.visible = true; o.scale.setScalar(sc); o.position.copy(p).add(V(0, -0.02, 0.05)); return o; }

// cold-open event (replayed in "long"): hero's 10x koma smashes the friend's koma into the sky
function battle(lt, s, t0, friend = true) {
  const u = heroAt(s, -0.8, 0, 0.3, 0.55);
  const K = s.P.koma; const hx = -0.3 + 0.45 * ease(k(lt, t0, t0 + 0.3)); K.position.set(hx, 0, 0.55); spin(K, lt, 11, 0.02);
  spark(s.P.sparks, lt, hx, 0.02, 0.55, 1.2); smoke(s.P.smoke, lt, hx - 0.1, 0.5, 1.1);
  const Sc = s.P.scorch; Sc.visible = true; Sc.position.set(hx - 0.05, 0, 0.55); Sc.scale.set(0.6 + 0.6 * k(lt, t0, t0 + 1.2), 1, 0.6 + 0.4 * k(lt, t0, t0 + 1.2));
  const K2 = s.P.koma2; const fe = k(lt, t0 + 0.3, t0 + 1.5) ** 0.7; K2.position.set(0.3 + 3.2 * fe, 5.0 * Math.sin(Math.PI * 0.5 * fe), 0.55 - 1.2 * fe); spin(K2, lt, 7 + 20 * fe, 0.05);
  K2.rotation.z = 3 * fe; K2.visible = fe < 0.98;
  u.arm('R', 1.0, 0.6, 0.3); u.hand('R', 'pa'); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'gu'); u.head.rotation.x = 0.2;
  u.face(lt < t0 + 0.3 ? { lid: 0.2, brow: 0.8, look: [0.4, -0.5], mouth: 'smile' } : { lid: 0, brow: 0.8, look: [0.5, 0.3], mouth: 'o', open: 0.6 });
  if (friend) { const w = heroAt(s, 0.95, 0, 0.25, -0.6, s.hero2); const v = w;
    if (lt < t0 + 0.3) { v.arm('L', 0.9, 0.4, 0.5); v.arm('R', 0.9, 0.4, 0.5); v.hand('L', 'gu'); v.hand('R', 'gu'); v.head.rotation.x = 0.25; v.face({ lid: 0.3, brow: 0.7, look: [-0.4, -0.5], mouth: 'flat' }); }
    else { v.arm('L', 2.6, 0.9, 0.3); v.arm('R', 2.6, 0.9, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.head.rotation.x = -0.35; v.face({ lid: 0, brow: -1, browY: 1, look: [0.3, 0.8], mouth: 'o', open: 1 }); } }
  return u;
}
const plan = [
  // 0) cold open: koma battle -> friend's koma flies into the sky -> push in "…今年も、負けなし♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.0, 1.7, 7.6], p1: [-0.6, 1.5, 4.4], l0: [0.0, 0.9, 0], l1: [-0.72, 1.42, 0.3], hold: 1.5, dur: 2.2 },
    shake: [[0.3, 0.08, 0.6]], lines: [[0.2, 1.2]],
    sfx: [[0.0, 'whoosh_swing', -11], [0.3, 'impact_don', -9], [0.35, 'comic_surprise', -11], [0.9, 'sparkle', -13], [2.3, 'comic_pico', -11]],
    stamps: [{ t: 0.3, text: 'ガキーン!!', x: 540, y: 560, rot: -6, color: RED, size: 96, dur: 1.0 },
      { t: 1.0, text: 'キラーン', x: 800, y: 330, rot: 8, color: YEL, size: 66, dur: 0.8 },
      { t: 2.2, text: '…今年も、負けなし♪', x: 540, y: 1330, rot: -5, color: '#ffffff', size: 60, dur: 0.8 }],
    act(lt, s) { const u = battle(lt, s, 0.05);
      if (lt > 1.8) { s.hero.rotation.y = 0.15; u.head.rotation.x = 0; u.arm('R', 1.5, 0.6, 0.8); u.hand('R', 'choki'); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); u.face({ lid: 0.45, brow: 0.6, look: [0.1, 0.1], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.4, 'whoosh_swing', -12]],
    stamps: [{ t: 2.5, text: '10倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.2); const o = holdKoma(s, u); o.userData.spin.rotation.y = lt * 0.8;
      u.arm('L', 1.3, 0.5, 1.0); u.hand('L', 'pa'); u.face(lt < 2.4 ? { lid: 0.3, brow: 0.5, look: [0.4, -0.3], mouth: 'smile' } : { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 }); } },
  // 2) normal: 1200 rpm, 30 s
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#d6ecff', '#f4faff', '#3f7fe0'], show: [], hud: ['こま', '1200回転'],
    cam: { p0: [0.2, 1.55, 6.48], p1: [0.2, 1.5, 6.08], l0: [0.1, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [3.2, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1分に[1200回転]', y: 450, size: 86, border: CY, sub: '木のこま 直径5cm・50g（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 3.2; return lt > t0 ? [{ t: t0, text: '回るのは30秒（仮定）', x: 540, y: 1450, h: 90, bg: YEL }] : []; },
    act(lt, s) { const K = s.P.koma; K.position.set(0.4, 0, 0.75); spin(K, lt, 5, 0.06);
      const u = heroAt(s, -0.35, 0, 0.2, 0.35); u.head.rotation.x = 0.3; u.arm('L', 0.4, 0.4, 0.3); u.arm('R', 1.6, 0.6, 0.6); u.hand('R', 'pa'); u.hand('L', 'gu');
      u.face({ lid: 0.3, brow: 0.2, look: [0.4, -0.6], mouth: 'flat' }); } },
  // 3) 10x: 12,000 rpm, rim 113 km/h (a car on the road behind)
  { sc: 'st', say: ['rpm'], pre: 0.12, pal: ['#c8f2ff', '#effcff', '#1fa0d8'], show: [], hud: ['10倍', '1万2000回転'],
    cam: { p0: [0.0, 1.7, 8.37], p1: [0.0, 1.65, 7.83], l0: [0.0, 1.1, 0] },
    lines: [[1.6, 2.6]],
    sfx: [[0.3, 'text_pa', -10], [1.6, 'whoosh_slide', -11], [2.4, 'comic_boyon', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふちは時速[113km]', y: 450, size: 86, border: CY, sub: '直径5cm×π×毎秒200回転（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.rpm + 2.4; return lt > t0 ? [{ t: t0, text: 'ふつう 時速11km', x: 290, y: 1450, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 時速113km', x: 770, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { const R = s.P.road; R.visible = true; R.position.set(0, 0, -1.2); const C = s.P.kcar; C.visible = true; C.position.set(-3.5 + 5.0 * ((lt * 0.45) % 1.6), 0.03, -1.2);
      const K = s.P.koma; K.position.set(0.45, 0, 0.7); spin(K, lt, 13, 0.015);
      const u = heroAt(s, -0.4, 0, 0.3, 0.3); u.arm('R', 1.1, 0.5, 0.2); u.hand('R', 'choki'); u.arm('L', 2.5, 0.6, 0.3); u.hand('L', 'pa');
      u.face({ lid: 0, brow: 0.8, look: [0.4, -0.3], mouth: 'o', open: 0.6 }); } },
  // 4) spins 5 min; never loses (replay of the cold open)
  { sc: 'st', say: ['long'], pre: 0.12, pal: HOOK, show: [], hud: ['10倍', '5分回る'], hero2: true,
    cam: { p0: [0.0, 1.5, 7.83], p1: [0.0, 1.45, 7.43], l0: [0.0, 0.9, 0] },
    shake: [[0.9, 0.05, 0.5]], lines: [[0.9, 1.8]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'impact_don', -11], [1.0, 'comic_surprise', -12], [1.6, 'sparkle', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '回る時間[5分]', y: 450, size: 88, border: CY, sub: '摩擦が一定なら回転数に比例（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.long + 2.0; return lt > t0 ? [{ t: t0, text: 'こま勝負 負けなし', x: 540, y: 1460, h: 92, bg: YEL }] : []; },
    stamps: [{ t: 0.95, text: 'ガキーン!!', x: 760, y: 1080, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { battle(lt, s, 0.65); } },
  // 5) 100x energy: lift the koma 25 m (8 floors)
  { sc: 'st', say: ['energy'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['勢い', '×100'],
    cam: { p0: [0.2, 1.8, 8.64], p1: [0.2, 1.8, 8.1], l0: [0.2, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'whoosh_swing', -12], [2.8, 'end_kira', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '回る勢い[100倍]', y: 450, size: 88, border: CY, sub: '回転のエネルギーは速さの2乗（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.energy + 2.8; return lt > t0 ? [{ t: t0, text: '12J＝こまを25m（8階）へ', x: 540, y: 1450, h: 90, bg: YEL }] : []; },
    act(lt, s) { const Tw = s.P.tower; Tw.visible = true; Tw.position.set(0.75, 0, -0.6);
      const K = s.P.koma; const e = ease(k(lt, 1.5, 3.2)); K.position.set(0.0 + 0.2 * e, 0.0 + 3.1 * e, 0.0); K.scale.setScalar(1.1); spin(K, lt, 12, 0.02);
      const u = heroAt(s, -0.65, 0, 0.35, 0.35); u.arm('R', 2.7, 0.4, 0.2); u.hand('R', 'pa'); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'gu'); u.head.rotation.x = -0.25 * e;
      u.face({ lid: 0, brow: 0.7, look: [0.3, 0.8 * e], mouth: 'o', open: 0.5 }); } },
  // 6) 100x: rim at 90% of the speed of sound, the floor scorches
  { sc: 'st', say: ['x100'], pre: 0.12, pal: ['#ffe8c8', '#fff8ee', '#f08a24'], show: [], hud: ['100倍', '12万回転'], hudColor: YEL,
    cam: { p0: [0.0, 1.5, 6.75], p1: [0.0, 1.45, 6.21], l0: [0.0, 1.0, 0] },
    shake: [[1.9, 0.03, 1.2]], lines: [[0.4, 1.8]],
    sfx: [[0.3, 'text_pa', -10], [0.5, 'whoosh_gust', -12], [2.0, 'zap_small', -13], [2.1, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふちは[音速の9割]', y: 450, size: 84, border: RED, sub: '時速1131km・音速は約1220km（試算）' }] : []; },
    stamps: [{ t: 2.0, text: 'ジュッ!!', x: 800, y: 1120, rot: 8, color: RED, size: 76, dur: 1.2 }],
    act(lt, s) { const K = s.P.koma; K.position.set(0.35, 0, 0.75); spin(K, lt, 15, 0.01);
      if (lt > 1.4) { spark(s.P.sparks, lt, 0.35, 0.02, 0.75, 1.0); smoke(s.P.smoke, lt, 0.3, 0.7, k(lt, 1.4, 2.2)); const Sc = s.P.scorch; Sc.visible = true; Sc.position.set(0.35, 0, 0.75); Sc.scale.setScalar(0.5 + 0.6 * k(lt, 1.4, 3)); }
      const u = heroAt(s, -0.45, 0, 0.3, 0.3); u.arm('L', 1.4, 0.5, 1.2); u.arm('R', 1.4, 0.5, 1.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 2.0 ? SCARED : { lid: 0.2, brow: 0.8, look: [0.4, -0.5], mouth: 'smile' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.arm('L', 1.4, 0.5, 1.2); u.arm('R', 1.4, 0.5, 1.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face(SCARED); } },
  // 8) touching the rim = rubbing a finger at 113 km/h
  { sc: 'st', say: ['yubi'], pre: 0.12, pal: ['#d9dde8', '#f3f5fa', '#5a6fa0'], show: [], hud: ['10倍', '時速113km'], hudColor: RED,
    cam: { p0: [0.1, 1.45, 5.94], p1: [0.1, 1.4, 5.54], l0: [0.1, 1.05, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.0, 'zap_small', -13], [2.1, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '指を[時速113km]でこする', y: 450, size: 76, border: RED, sub: '10倍のこまのふちの速さ（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.yubi + 2.4; return lt > t0 ? [{ t: t0, text: 'さわっちゃダメ', x: 540, y: 1460, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 2.0, text: 'ギャリッ', x: 800, y: 1120, rot: 8, color: RED, size: 70, dur: 1.2 }],
    act(lt, s) { const K = s.P.koma; K.position.set(0.3, 0, 0.75); spin(K, lt, 13, 0.02);
      const u = heroAt(s, -0.3, 0, 0.35, 0.35); const e = ease(k(lt, 0.8, 2.0)); const tgt = V(0.3 - 0.15, 0.45 + 0.6 * (1 - e) - 0.2, 0.75);
      if (lt < 2.1) { u.reach('R', tgt); u.hand('R', 'choki'); u.face({ lid: 0.3, brow: 0.5, look: [0.5, -0.6], mouth: 'flat' }); }
      else { spark(s.P.sparks, lt, 0.15, 0.25, 0.75, 0.6); u.arm('R', 2.6, 0.7, 0.6); u.hand('R', 'pa'); u.face(SCARED); }
      u.arm('L', 0.6, 0.4, 0.4); u.hand('L', 'gu'); u.head.rotation.x = 0.25; } },
  // 9) the hand pulling the string moves at 68 km/h
  { sc: 'st', say: ['himo'], pre: 0.12, pal: ['#ffd6e4', '#fff2f7', '#e2467c'], show: [], hud: ['10倍', 'ひも時速68km'], hudColor: RED,
    cam: { p0: [0.1, 1.55, 6.21], p1: [0.1, 1.5, 5.8], l0: [0.1, 1.2, 0] },
    lines: [[0.9, 1.6]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_swing', -11], [2.6, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひもを引く手[時速68km]', y: 450, size: 78, border: RED, sub: 'ひもを巻く半径1.5cm（仮定）' }] : []; },
    stamps: [{ t: 2.6, text: 'アチッ!!', x: 790, y: 1100, rot: 8, color: RED, size: 76, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.35, 0.15); const e = ease(k(lt, 0.9, 1.3));
      const K = s.P.koma; K.scale.setScalar(0.7);
      if (lt < 0.9) { const o = holdKoma(s, u, 0.3, -0.6, 0.45); u.arm('L', 1.3, 0.2, 0.8); u.hand('L', 'gu'); ropeAt(s.P.rope, u.handPos('L'), o.position.clone().add(V(0, 0.1, 0))); u.face({ lid: 0.2, brow: 0.8, look: [0.3, -0.3], mouth: 'smile' }); }
      else { K.scale.setScalar(1.5); K.position.set(0.5, 0, 0.8); spin(K, lt, 13, 0.02); u.arm('R', 0.8 + 1.4 * e, 0.9, 0.2); u.hand('R', 'pa'); u.arm('L', 0.9, 0.3, 0.6); u.hand('L', 'gu');
        if (lt < 1.4) ropeAt(s.P.rope, u.handPos('R'), V(0.5, 0.2, 0.8));
        u.face(lt > 2.6 ? { lid: 0.8, brow: -1, browY: 1, look: [0.4, 0.3], mouth: 'o', open: 1 } : GRIN); if (lt > 2.6) u.arm('R', 2.0, 0.9, 1.5 + 0.2 * Math.sin(lt * 18)); } } },
  // 10) at 100x the koma tears itself apart
  { sc: 'st', say: ['wareru'], pre: 0.12, pal: ['#e8ddff', '#f7f2ff', '#7a52d8'], show: [], hud: ['100倍', 'こまが割れる'], hudColor: RED,
    cam: { p0: [0.0, 1.55, 6.48], p1: [0.0, 1.5, 6.08], l0: [0.0, 1.1, 0] },
    shake: [[1.3, 0.06, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.3, 'crack_rock', -10], [1.4, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'こまが[自分で割れる]', y: 450, size: 80, border: RED, sub: 'ふちの力24MPa＞木の横の強さ数MPa' }] : []; },
    stamps: [{ t: 1.3, text: 'バキィン!!', x: 760, y: 1100, rot: 8, color: RED, size: 76, dur: 1.2 }],
    act(lt, s) { const Kx = 0.35, Kz = 0.75;
      if (lt < 1.3) { const K = s.P.koma; K.position.set(Kx, 0, Kz); spin(K, lt, 15, 0.02 + 0.06 * k(lt, 0.6, 1.3)); }
      else { const B = s.P.bits; B.visible = true; B.position.set(Kx, 0, Kz); B.scale.setScalar(1.5); const a = k(lt, 1.3, 2.3);
        B.userData.p.forEach((q, i) => { const th = i * 0.785; q.position.set(Math.cos(th) * 1.3 * a, 0.12 + 0.6 * Math.sin(Math.PI * Math.min(1, a * 1.2)) * (0.6 + (i % 3) * 0.3), Math.sin(th) * 0.8 * a); q.rotation.set(a * 6 + i, a * 4, i); }); }
      const u = heroAt(s, -0.45, 0, 0.3, 0.3); u.arm('L', 1.2, 0.4, 1.3); u.arm('R', 1.2, 0.4, 1.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.3 ? SCARED : { lid: 0.3, brow: 0.6, look: [0.4, -0.5], mouth: 'flat' }); } },
  // 11) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0c0', '#f2fff0', '#3fae4a'], show: [], hud: ['10倍', '5分止まらない'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 7.29], p1: [0.0, 1.55, 6.75], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'end_kira', -13], [2.2, 'whoosh_slide', -12], [3.6, 'comic_stupid', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 1.9; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：お正月の勝負は全勝', x: 540, y: 470, h: 78, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：片付けられない', x: 540, y: 595, h: 78, bg: RED, fg: '#ffffff' }); return r; },
    note: '10倍で5分・100倍で50分回る（試算）',
    act(lt, s) { const Tb = s.P.toybox; Tb.visible = true; Tb.position.set(-0.9, 0, -0.2);
      if (lt < 1.9) { const u = heroAt(s, 0.0, 0, 0.45, 0.2); const o = holdKoma(s, u); spin(o, lt, 3, 0); o.position.copy(facePt(s, 0.32, -0.57, 0.47));
        u.arm('L', 2.6, 0.6, 0.2); u.hand('L', 'choki'); u.face(GRIN); }
      else { const K = s.P.koma; K.position.set(0.45, 0, 0.75); spin(K, lt, 12, 0.02);
        const u = heroAt(s, -0.2, 0, 0.3, 0.35); u.arm('R', 1.2, 0.5, 0.4); u.hand('R', 'pa'); u.arm('L', 1.3, 0.5, 1.3); u.hand('L', 'pa');
        u.head.rotation.x = 0.25; u.face({ lid: 0.6, brow: -1, browY: 1, look: [0.4, -0.5], mouth: 'flat' }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 800, h: 104, bg: CY }, { t: t0 + 0.2, text: 'ふつうでいい', x: 770, y: 800, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1497, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); const o = holdKoma(s, u); spin(o, lt, 2, 0); o.position.copy(facePt(s, 0.32, -0.57, 0.47));
      u.arm('L', 0.5 * Math.sin(lt * 4), 0.3, 0.2); u.hand('L', 'gu');
      u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero.rotation.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[こまを回す力]が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['こま', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
