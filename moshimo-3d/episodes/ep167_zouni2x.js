// ep167_zouni2x (pop / arm A2 食べる量が倍々): もしもお雑煮をおかわりするたび2倍になったら？
// 型は sp_geppu2x / ep163。台本・数字・小道具は自作。元日のお雑煮を入り口に。
// 前提（試算）: 1杯目250mL・餅1個50g（仮定）、n杯目 = 250mL×2^(n-1)・餅2^(n-1)個
//   餅 223kcal/100g（日本食品標準成分表2020年版（八訂）、文部科学省）→ 1個112kcal
//   4杯目 2L / 9杯目 64L・餅256個・28,672kcal＝大人2,000kcal（仮定）の14日 / 12杯目 512L＝浴槽200L（仮定）の2.6杯
//   21杯目 262m³（262トン）＝25m×12m×1m（仮定）のプールの87% / 3杯の合計1.75L ＞ 胃1.5L（仮定）
//   1杯200円（仮定）→ 20杯目 200×2^19 = 1億486万円 / 10杯目の餅512個＝1日1個で1.4年
//   おわん直径13cm（仮定）×(2^11)^(1/3) = 12杯目 直径1.65m ＞ 玄関の幅0.8m（仮定）
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep167_zouni2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffe0a8', '#fff7e6', '#d83a2e'];
const LACR = M('#c8282a', 0.35), LAC = M('#1c1416', 0.3), SOUP = M('#f0d79a', 0.25), MOCHI = M('#fbf8f0', 0.6), CARROT = M('#ff7a2a', 0.5),
  GREEN = M('#3fae4a', 0.6), PINK = M('#ff9ab0', 0.5), BILL = M('#e9dfb8', 0.7), BAND = M('#c84a3a', 0.6), WOOD = M('#a86b3c', 0.7), GOLD = M('#e8b830', 0.4);

// lacquered ozoni bowl, origin at bottom, radius 0.12 at scale 1, soup top at y=0.1
function zbowl() { const g = G(); cyl(0.12, 0.075, 0.1, LACR, 0, 0.05, 0, g); cyl(0.06, 0.065, 0.02, LAC, 0, 0.0, 0, g);
  cyl(0.121, 0.121, 0.006, GOLD, 0, 0.1, 0, g); cyl(0.11, 0.11, 0.008, SOUP, 0, 0.102, 0, g);
  rbox(0.075, 0.03, 0.055, 0.013, MOCHI, 0.012, 0.11, -0.005, g).rotation.y = 0.3;
  const c = cyl(0.022, 0.022, 0.008, CARROT, -0.055, 0.108, 0.035, g); c.scale.set(1, 1, 0.8);
  rbox(0.05, 0.006, 0.018, 0.003, GREEN, 0.05, 0.108, 0.05, g).rotation.y = -0.6; rbox(0.04, 0.006, 0.016, 0.003, GREEN, -0.03, 0.108, -0.06, g).rotation.y = 0.8;
  return g; }
function splash() { const g = G(); g.userData.d = [];
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const d = sph(0.12 + 0.06 * (i % 3), SOUP, 0, 0, 0, g); d.userData.v = [Math.cos(a) * (1.4 + (i % 4) * 0.4), 2.6 + (i % 5) * 0.6, Math.sin(a) * 0.9]; g.userData.d.push(d); }
  return g; }
function cash() { const g = G(); g.userData.st = [];
  for (let i = 0; i < 12; i++) { const s = G(); rbox(0.32, 0.16, 0.15, 0.01, BILL, 0, 0.08, 0, s); rbox(0.06, 0.162, 0.152, 0.005, BAND, 0, 0.08, 0, s);
    s.position.set((i % 4 - 1.5) * 0.34, Math.floor(i / 4) * 0.165, 0); g.add(s); g.userData.st.push(s); } return g; }
function door() { const g = G(); for (const x of [-0.45, 0.45]) rbox(0.1, 2.1, 0.16, 0.02, WOOD, x, 1.05, 0, g); rbox(1.0, 0.1, 0.16, 0.02, WOOD, 0, 2.12, 0, g);
  rbox(0.8, 2.05, 0.04, 0.01, M('#f4efe4', 0.8), 0, 1.03, -0.1, g); return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('b1', zbowl()); reg('b2', zbowl()); reg('big', zbowl()); reg('splash', splash()); reg('cash', cash()); reg('door', door());
  reg('stomach', (() => { const g = G(); sph(0.3, PINK, 0, 0, 0, g, 1.3, 0.9, 0.8); caps(0.05, 0.3, PINK, -0.32, 0.25, 0, g).rotation.z = -0.5; caps(0.05, 0.15, PINK, 0.42, -0.12, 0, g).rotation.z = 1.2; return g; })());
}
const PROPS = ['b1', 'b2', 'big', 'splash', 'cash', 'door', 'stomach', 'bottle'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const mouth = (s, w) => facePt(s, 0, -0.2, 0.42, w);
const chew = (u, lt) => { u.head.scale.set(1.16 + 0.04 * Math.sin(lt * 14), 0.97, 1.1); };
// small bowl held in one hand (palm under the bowl)
function holdB(s, w, side, p, name = 'b1', sc = 1) { const u = w.userData; u.reach(side, p); u.hand(side, 'pa');
  const d = s.P[name]; d.visible = true; d.scale.setScalar(sc); d.position.copy(p).add(V(0, 0.01, 0)); d.rotation.set(0, w.rotation.y, 0); return d; }
function bigAt(s, x, y, z, sc, ry = 0) { const b = s.P.big; b.visible = true; b.position.set(x, y, z); b.scale.setScalar(sc); b.rotation.set(0, ry, 0); return b; }
// cold-open event (replayed in "b21"): a pool-size bowl lands, the soup splash launches the friend into the sky
function drop(lt, s, t0) {
  const u = heroAt(s, -0.95, 0, 0.6, 0.5); const on = lt >= t0;
  const f = k(lt, t0 - 0.35, t0); const sq = Math.sin(Math.PI * k(lt, t0, t0 + 0.3));
  const b = bigAt(s, 2.3, 9 * (1 - f * f), -3.6, 22, -0.3); b.scale.set(22 * (1 + 0.06 * sq), 22 * (1 - 0.1 * sq), 22 * (1 + 0.06 * sq));
  const sp = s.P.splash; const e = k(lt, t0, t0 + 1.3); sp.visible = on && e < 1; sp.position.set(2.3, 2.2, -3.6);
  sp.userData.d.forEach(d => { const [vx, vy, vz] = d.userData.v; d.position.set(vx * e * 1.6, vy * e * 1.6 - 4.9 * e * e * 1.4, vz * e + 1.2 * e); });
  const w = s.hero2; w.visible = true; const fe = k(lt, t0, t0 + 0.9) ** 0.7; const v = w.userData;
  w.position.set(0.55 - 2.6 * fe, 3.6 * Math.sin(Math.PI * 0.5 * fe), 0.35 - 0.8 * fe); w.rotation.set(0, -0.5 - 7 * fe, 0.6 * fe);
  if (!on) { holdB(s, w, 'R', facePt(s, -0.3, -0.55, 0.45, w), 'b2'); v.arm('L', 2.4, 0.6, 0.3); v.hand('L', 'pa'); v.face({ lid: 0.2, brow: 0.6, look: [-0.6, -0.1], mouth: 'o', open: 0.6 }); }
  else { v.arm('L', 2.6, 0.9, 0.3); v.arm('R', 2.6, 0.9, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 1 }); }
  if (!on) { holdB(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45)); u.arm('L', 0.5, 0.4, 0.3); u.hand('L', 'pa'); u.face({ lid: 0.2, brow: 0.5, look: [0.5, -0.2], mouth: 'smile' }); }
  else if (lt < t0 + 1.2) { u.arm('L', 2.6, 0.8, 0.2); u.arm('R', 2.6, 0.8, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.x = -0.15; u.face({ lid: 0, brow: -1, browY: 1, look: [0.7, 0.4], mouth: 'o', open: 1 }); }
  else { u.arm('L', 0.6, 0.5, 0.4); holdB(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45)); u.face({ lid: 0.4, brow: 0.6, look: [0.6, 0.2], mouth: 'smile' }); }
  return u;
}
const plan = [
  // 0) cold open: pool-size bowl lands, friend flies away -> push in "…おかわり、どうぞ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.15, 3.6, 10.5], p1: [-0.8, 1.48, 4.0], l0: [0.3, 1.4, 0], l1: [-0.95, 1.42, 0.6], hold: 1.4, dur: 2.2 },
    shake: [[0.3, 0.08, 0.6]], lines: [[0.3, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -12], [0.3, 'impact_doon', -9], [0.4, 'comic_boyon', -11], [0.9, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.3, text: 'ドボーン!!', x: 640, y: 1300, rot: -6, color: YEL, size: 92, dur: 0.9 },
      { t: 0.85, text: 'うわぁ〜!', x: 300, y: 560, rot: -8, color: '#ffffff', size: 70, dur: 0.8 },
      { t: 2.2, text: '…おかわり、どうぞ♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 60, dur: 0.8 }],
    act(lt, s) { const u = drop(lt, s, 0.3);
      if (lt > 1.6) { s.hero.rotation.y = 0.25; holdB(s, s.hero, 'R', facePt(s, 0.32, -0.45, 0.45)); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); u.face({ lid: 0.45, brow: 0.6, look: [0.1, 0.1], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.0, 'comic_boyon', -12]],
    stamps: [{ t: 2.0, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdB(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45));
      u.arm('L', lt > 2.0 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 2) 1st: 250 mL, one mochi
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['お雑煮', '250mL'],
    cam: { p0: [0.1, 1.65, 4.6], p1: [0.1, 1.6, 4.3], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.3, 'comic_eat', -12], [2.6, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1杯目[250mL]', y: 450, size: 88, border: CY, sub: 'お餅1個・50g（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 2.7; return lt > t0 ? [{ t: t0, text: '元日のお雑煮', x: 540, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.1);
      const e = Math.sin(Math.PI * k(lt, 1.0, 1.8));
      holdB(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45).lerp(mouth(s).add(V(0.05, -0.2, 0.14)), e), 'b1', 1.2);
      u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa');
      if (e > 0.3) u.face({ lid: 0.8, brow: 0.6, look: [0, -0.3], mouth: 'o', open: 0.4 }); else if (lt > 1.8) { chew(u, lt); u.face({ lid: 0.5, brow: 0.6, look: [0.4, 0], mouth: 'flat' }); }
      else u.face({ lid: 0.2, brow: 0.4, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 4) 9th: 256 mochi, two weeks of calories
  { sc: 'st', say: ['b9'], pre: 0.12, pal: ['#ffd8b0', '#fff3e6', '#ff8a2a'], show: [], hud: ['お餅', '256個'], hudColor: YEL,
    cam: { p0: [0.05, 1.7, 5.6], p1: [0.05, 1.65, 5.2], l0: [0.05, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'giant_step', -12], [3.1, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '9杯目[64L]', y: 450, size: 86, border: CY, sub: '餅1個112kcal（八訂成分表）' }] : []; },
    tags(lt) { const a = this.lt.b9 + 1.0, b = this.lt.b9 + 3.0; const r = [];
      if (lt > a) r.push({ t: a, text: 'お餅256個', x: 290, y: 1480, h: 88, bg: '#ffffff' });
      if (lt > b) r.push({ t: b, text: '28,672kcal', x: 770, y: 1480, h: 88, bg: YEL }); return r; },
    act(lt, s) { const u = heroAt(s, -0.5, 0, 0.5, 0.35); const g = ease(k(lt, 0.5, 0.9)); bigAt(s, 0.6, 0, 0, 2.4 + 1.6 * g, -0.2);
      u.reach('R', V(0.2, 0.46, 0.3)); u.hand('R', 'pa'); u.arm('L', lt > 3.0 ? 2.6 : 0.5, 0.6, 0.3); u.hand('L', 'pa');
      u.face(lt > 3.0 ? { lid: 0, brow: -1, browY: 1, look: [0.5, -0.2], mouth: 'o', open: 0.9 } : { lid: 0.2, brow: 0.5, look: [0.6, -0.4], mouth: 'o', open: 0.3 }); } },
  // 5) 12th: 512 L = a bath
  { sc: 'st', say: ['b12'], pre: 0.12, pal: ['#c9e8ff', '#eef7ff', '#3f8fd8'], show: [], hud: ['お雑煮', '512L'], hudColor: YEL,
    cam: { p0: [0.0, 1.9, 5.2], p1: [0.0, 1.8, 4.6], l0: [0.0, 1.05, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_boyon', -12], [2.6, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '12杯目[512L]', y: 450, size: 86, border: CY, sub: '浴槽200L（仮定）の2.6杯（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b12 + 2.5; return lt > t0 ? [{ t: t0, text: 'お雑煮風呂', x: 540, y: 1470, h: 104, bg: YEL }] : []; },
    stamps: [{ t: 2.7, text: 'ごくらく〜', x: 800, y: 1100, rot: 8, color: '#ffffff', size: 62, dur: 1.2 }],
    act(lt, s) { bigAt(s, 0, 0, 0, 6.9, 0.2); const u = heroAt(s, -0.38, -0.4 + 0.02 * Math.sin(lt * 2), -0.15, 0.15);
      u.arm('L', 1.3, 1.2, 0.6); u.arm('R', 1.3, 1.2, 0.6); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.z = 0.08 * Math.sin(lt * 1.5);
      u.face(lt > 2.4 ? { lid: 0.85, brow: 0.7, look: [0, 0], mouth: 'smile' } : { lid: 0.1, brow: 0.3, look: [0.3, -0.4], mouth: 'o', open: 0.4 }); } },
  // 6) 21st: 262 t, school pool (replay of the cold open)
  { sc: 'st', say: ['b21'], pre: 0.12, pal: HOOK, show: [], hud: ['お雑煮', '262トン'], hudColor: YEL, hero2: true,
    cam: { p0: [0.15, 3.6, 10.5], p1: [0.15, 3.5, 10.0], l0: [0.3, 1.4, 0] },
    shake: [[1.3, 0.06, 0.5]], lines: [[1.3, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.95, 'whoosh_swing', -13], [1.3, 'impact_doon', -10], [1.45, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '21杯目[262トン]', y: 450, size: 84, border: RED, sub: '25m×12m×1m（仮定）の87%' }] : []; },
    tags(lt) { const t0 = this.lt.b21 + 2.6; return lt > t0 ? [{ t: t0, text: '学校のプール級', x: 540, y: 1460, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.3, text: 'ドボーン!', x: 800, y: 1050, rot: 8, color: RED, size: 70, dur: 0.8 }],
    act(lt, s) { drop(lt, s, 1.3); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdB(s, s.hero, 'R', facePt(s, 0.35, -0.8, 0.4)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) 3 bowls: 1.75 L, stomach full
  { sc: 'st', say: ['i'], pre: 0.12, pal: ['#b8c8ff', '#eef1ff', '#7a4cff'], show: [], hud: ['胃袋', '満杯'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_boyon', -12], [3.3, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '胃袋[パンパン]', y: 450, size: 84, border: RED, sub: '3杯で1.75L＞胃1.5L（仮定）' }] : []; },
    act(lt, s) { const e = ease(k(lt, 0.6, 2.6)); const u = heroAt(s, -0.35, 0, 0.3, 0.3);
      u.body.scale.set(1 + 0.25 * e, 1, 1 + 0.3 * e); u.arm('L', 0.5, 0.9, 0.9); u.hand('L', 'pa');
      holdB(s, s.hero, 'R', facePt(s, 0.5, -0.75, 0.5), 'b1', 1.6);
      const g = s.P.stomach; g.visible = true; g.position.set(0.8, 1.25, 0.4); g.rotation.set(0, -0.2, 0); g.scale.setScalar(0.7 + 0.55 * e + 0.03 * Math.sin(lt * 10) * e);
      u.face(e > 0.6 ? { lid: 0.5, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.25 } : { lid: 0.2, brow: 0.2, look: [0.5, 0], mouth: 'smile' }); } },
  // 9) price of the 20th: 100 million yen
  { sc: 'st', say: ['okane'], pre: 0.12, pal: ['#fff0a0', '#fffbe0', '#ffb000'], show: [], hud: ['お値段', '1億円'], hudColor: RED,
    cam: { p0: [0.15, 1.6, 5.2], p1: [0.15, 1.55, 4.9], l0: [0.15, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'coin_toss', -12], [1.6, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '20杯目[1億円]', y: 450, size: 84, border: RED, sub: '1杯200円（仮定）×2¹⁹（試算）' }] : []; },
    stamps: [{ t: 1.6, text: 'ひぇっ!', x: 820, y: 1080, rot: 8, color: RED, size: 70, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.5, 0, 0.3, 0.35); const c = s.P.cash; c.visible = true; c.position.set(0.75, 0, 0.1); c.rotation.set(0, -0.3, 0);
      const e = k(lt, 0.4, 1.6); c.userData.st.forEach((st, i) => { st.visible = i < Math.ceil(e * 12); });
      holdB(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45));
      if (lt > 1.5) { u.arm('L', 1.3, 0.3, 1.8); u.hand('L', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, -0.3], mouth: 'o', open: 0.9 }); }
      else { u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa'); u.face({ lid: 0.2, brow: 0.4, look: [0.6, -0.3], mouth: 'smile' }); } } },
  // 10) good news / bad news: mochi for 16 months, but the 12th bowl won't pass the front door
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0c0', '#f2fff0', '#3fae4a'], show: [], hud: ['おわん', '直径1.6m'], hudColor: RED, hero2: true,
    cam: { p0: [0.25, 1.8, 7.8], p1: [0.25, 1.75, 7.4], l0: [0.25, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'end_kira', -13], [3.8, 'comic_boyon', -11], [4.1, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 1.8; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：お餅1年4か月分', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：玄関を通らない', x: 540, y: 600, h: 80, bg: RED, fg: '#ffffff' }); return r; },
    note: '玄関の幅0.8m・おわん直径1.65m（仮定・試算）',
    stamps: [{ t: 3.9, text: 'つっかえた!', x: 780, y: 1150, rot: 8, color: RED, size: 68, dur: 1.0 }],
    act(lt, s) { const d = s.P.door; d.visible = true; d.position.set(0.6, 0, -1.1); d.rotation.set(0, -0.15, 0);
      const push = ease(k(lt, 1.8, 3.8)); const bump = Math.sin(Math.PI * k(lt, 3.8, 4.1)) * 0.06;
      bigAt(s, 0.6 - 1.2 * (1 - push) + bump, 0, -0.2, 6.9, 0.2);
      const u = heroAt(s, 1.2, 0, 1.0, -0.6); const v = s.hero2.userData; const w = s.hero2; w.visible = true; w.position.set(-0.75 - 1.2 * (1 - push), 0, 0.2); w.rotation.set(0, 1.2, 0);
      v.reach('L', V(-0.25 - 1.2 * (1 - push), 0.6, 0.35)); v.reach('R', V(-0.25 - 1.2 * (1 - push), 0.6, -0.05)); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face(lt > 3.9 ? { lid: 0, brow: -1, browY: 1, look: [0.4, 0], mouth: 'o', open: 1 } : { lid: 0.4, brow: -0.6, look: [0.5, 0], mouth: 'flat' });
      if (lt < 1.8) { holdB(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45)); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.3, brow: 0.6, look: [-0.2, 0], mouth: 'smile' }); }
      else { u.arm('L', 2.6, 0.8, 0.2); u.arm('R', 2.6, 0.8, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face(lt > 3.9 ? { lid: 0, brow: -1, browY: 1, look: [-0.6, -0.1], mouth: 'o', open: 0.8 } : { lid: 0.2, brow: 0.3, look: [-0.6, 0], mouth: 'o', open: 0.3 }); } } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'おかわりする', x: 310, y: 1020, h: 104, bg: CY }, { t: t0 + 0.2, text: '1杯でいい', x: 770, y: 1020, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1410, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1490, h: 64, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdB(s, s.hero, 'R', facePt(s, 0.32, -0.65, 0.45));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.P.cash.userData.st.forEach(d => { d.visible = true; });
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[お雑煮]が', 'おかわりごとに[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['お雑煮', '×2ずつ'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
