// ep159_teatatame10x (pop / arm B 体の能力が一発で10倍): もしも手のあたたかさが一発で10倍になったら？
// 型は sp_geppu2x / ep157。台本・数字・小道具は自作。年末の寒さ（年末年始は寒気が断続的に南下）を入り口に。
// 前提（試算）: ふつう両手から出る熱 10W（仮定。手足の放熱 150〜220W/㎡（27℃安静、Taylorら 2014）×両手0.09㎡ を冬の冷えで低めに）
//   10倍 100W / 100倍 1,000W / 1000倍 10,000W
//   カイロ1個: 鉄粉25g（仮定）×反応熱 約96kcal/mol（岩手県資料）÷55.85g/mol ≒ 180kJ ÷10時間 ≒ 5W → 100W＝20個
//   夏: 100倍 1,000W ÷ 6畳用エアコンの冷房能力 2.2kW ≒ 45%（約半分）
//   おにぎり100g・比熱3kJ/kgK（仮定）5→40℃: 10.5kJ ÷ 1,000W ≒ 10秒（熱が全部伝わる仮定）
//   お湯1L 15→100℃: 356kJ ÷ 10,000W ≒ 36秒（IHコンロ 約3kW の3倍以上）
//   アイス100g -18℃→溶ける（比熱2kJ/kgK・水分70%×334kJ/kg、仮定）: 27kJ ÷ 10,000W ≒ 3秒
//   100倍: 余分な990W×24h = 85.5MJ = 20,400kcal ÷ ご飯1杯234kcal（150g×156kcal/100g：日本食品標準成分表 八訂）≒ 87杯
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep159_teatatame10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffd9b0', '#fff4e8', '#e2763c'];
const STEAM = M('#f4f4f4', 0.9), SMOKE = M('#9a9a9a', 0.9), BOWL = M('#e2463c', 0.5), RICE = M('#fffdf6', 0.7),
  NORI = M('#20301f', 0.8), KAIRO = M('#ffffff', 0.7), KAIRO2 = M('#ff8a3a', 0.6), STEEL = M('#c9ced6', 0.3), DARK = M('#3a3a3a', 0.5),
  CONE = M('#d9a25a', 0.7), PINK = M('#ffb3c8', 0.6), MELT = M('#ffc9d8', 0.4), GLOW = basic('#ffb347'), BAR = basic('#ff7a2a');

function steam(mat = STEAM, n = 5) { const g = G(); g.userData.p = Array.from({ length: n }, (_, i) => sph(0.09 + 0.03 * (i % 2), mat, 0, 0, 0, g)); return g; }
function puffs(st, lt, amp = 1, rise = 0.6, sp = 0.8, drift = 0) { st.userData.p.forEach((q, i) => { const a = ((lt * sp + i / st.userData.p.length) % 1);
  q.position.set(0.07 * Math.sin(i * 2 + lt * 3) + drift * a, 0.05 + rise * a, 0.02 * Math.cos(i)); q.scale.setScalar(Math.max(0.001, (0.09 + 0.03 * (i % 2)) * (0.5 + a) * amp)); }); }
function onigiri() { const g = G(); sph(0.085, RICE, 0, 0, 0, g, 1.1, 1.0, 0.7); rbox(0.1, 0.07, 0.125, 0.02, NORI, 0, -0.045, 0, g); return g; }
function bowl() { const g = G(); cyl(0.13, 0.08, 0.11, BOWL, 0, 0.055, 0, g); sph(0.12, RICE, 0, 0.1, 0, g, 1, 0.55, 1); return g; }
function kairos() { const g = G(); g.userData.it = [];
  for (let i = 0; i < 20; i++) { const it = G(); rbox(0.13, 0.17, 0.02, 0.02, KAIRO, 0, 0, 0, it); rbox(0.08, 0.05, 0.022, 0.01, KAIRO2, 0, 0.02, 0, it); g.add(it); g.userData.it.push(it); } return g; }
function heater() { const g = G(); rbox(0.5, 0.7, 0.22, 0.04, M('#f2f2f2', 0.5), 0, 0.35, 0, g); rbox(0.42, 0.5, 0.03, 0.02, DARK, 0, 0.38, 0.11, g);
  for (const y of [0.24, 0.38, 0.52]) cyl(0.022, 0.022, 0.36, BAR, 0, y, 0.13, g).rotation.z = Math.PI / 2; return g; }
function kettle() { const g = G(); cyl(0.11, 0.15, 0.17, STEEL, 0, 0.085, 0, g); sph(0.11, STEEL, 0, 0.17, 0, g, 1, 0.4, 1); sph(0.025, DARK, 0, 0.22, 0, g);
  const sp = cyl(0.02, 0.03, 0.16, STEEL, 0.16, 0.12, 0, g); sp.rotation.z = -0.9;
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 20, Math.PI), DARK); h.position.y = 0.2; g.add(h); return g; }
function icecream() { const g = G(); const c = cyl(0.055, 0.006, 0.17, CONE, 0, -0.085, 0, g); g.userData.scoop = sph(0.08, PINK, 0, 0.02, 0, g); return g; }
function drips() { const g = G(); g.userData.d = Array.from({ length: 6 }, (_, i) => sph(0.022, MELT, 0, 0, 0, g)); return g; }
function aircon() { const g = G(); rbox(0.9, 0.3, 0.25, 0.06, M('#f7f7f7', 0.5), 0, 0, 0, g); rbox(0.75, 0.03, 0.02, 0.01, DARK, 0, -0.1, 0.13, g); return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('steam', steam()); reg('smoke', steam(SMOKE, 6)); reg('onig', onigiri()); reg('gohan', bowl()); reg('kairos', kairos());
  reg('heater', heater()); reg('kettle', kettle()); reg('ice', icecream()); reg('drips', drips());
  reg('aircon', aircon()); for (const n of ['glowL', 'glowR']) { const g = G(); sph(0.05, GLOW, 0, 0, 0, g); reg(n, g); }
}
const PROPS = ['aircon', 'steam', 'smoke', 'onig', 'gohan', 'kairos', 'heater', 'kettle', 'ice', 'drips', 'glowL', 'glowR'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, w = s.hero) { w.visible = true; w.rotation.order = 'YXZ'; w.position.set(x, y, z); w.rotation.set(0, ry, 0); w.scale.setScalar(1); return w.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
// rub hands in front of the chest
function rub(s, w, lt, sp = 9) { const u = w.userData; const o = 0.035 * Math.sin(lt * sp);
  u.reach('L', facePt(s, -0.07 + o, -0.6, 0.36, w)); u.reach('R', facePt(s, 0.07 + o, -0.6, 0.36, w)); u.hand('L', 'pa'); u.hand('R', 'pa'); return u; }
// both palms up and forward, glowing (g = glow size)
function palms(s, w, g = 1, lt = 0) { const u = w.userData; const pL = facePt(s, -0.26, -0.52, 0.42, w), pR = facePt(s, 0.26, -0.52, 0.42, w);
  u.reach('L', pL); u.reach('R', pR); u.hand('L', 'pa'); u.hand('R', 'pa');
  if (g > 0) { const b = 1 + 0.06 * Math.sin(lt * 3); for (const [n, p] of [['glowL', pL], ['glowR', pR]]) { const o = s.P[n]; o.visible = true; o.position.copy(p).add(V(0, 0.07, 0.03)); o.scale.setScalar(g * b); } }
  return [pL, pR]; }
// hold an object with both hands in front of the chest
function hold2(s, w, name, dy = -0.55, dz = 0.42, half = 0.12) { const u = w.userData; const c = facePt(s, 0, dy, dz, w);
  u.reach('L', facePt(s, -half, dy, dz, w)); u.reach('R', facePt(s, half, dy, dz, w)); u.hand('L', 'pa'); u.hand('R', 'pa');
  const o = s.P[name]; o.visible = true; o.position.copy(c); o.rotation.set(0, w.rotation.y, 0); return c; }
const SCARED = { lid: 0, brow: -1, browY: 1, look: [0, 0.2], mouth: 'o', open: 1 };
const GRIN = { lid: 0.25, brow: 0.6, look: [0.2, 0.1], mouth: 'smile' };

// cold-open event (replayed in "akushu"): handshake -> the friend jumps sky-high with smoke
function shakeHands(lt, s, t0) {
  const u = heroAt(s, -0.62, 0, 0.35, 0.55); const w = s.hero2; w.visible = true; w.rotation.order = 'YXZ'; const v = w.userData;
  const mid = V(0.0, 0.98, 0.55);
  u.reach('R', mid.clone().add(V(-0.04, 0, 0))); u.hand('R', 'pa'); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa');
  u.face(lt < t0 ? { lid: 0.2, brow: 0.5, look: [0.5, 0], mouth: 'smile' } : GRIN);
  const fe = k(lt, t0, t0 + 1.0) ** 0.7;
  w.position.set(0.62 + 2.2 * fe, 4.0 * Math.sin(Math.PI * 0.5 * fe), 0.35 - 0.8 * fe); w.rotation.set(0, -0.55 + 6 * fe, -0.6 * fe);
  if (lt < t0) { v.reach('L', mid.clone().add(V(0.04, 0, 0))); v.hand('L', 'pa'); v.arm('R', 0.4, 0.4, 0.2); v.hand('R', 'pa');
    v.face({ lid: 0.3, brow: 0.5, look: [-0.5, 0], mouth: 'smile' }); }
  else { v.arm('L', 2.6, 0.9, 0.3); v.arm('R', 2.6, 0.9, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 1 });
    const sm = s.P.smoke; sm.visible = true; sm.position.copy(mid); puffs(sm, lt - t0, 1.4 * (1 - k(lt, t0 + 1.0, t0 + 2.2)), 0.9, 1.2);
    const gl = s.P.glowR; gl.visible = true; gl.position.copy(mid).add(V(-0.06, 0.02, 0.05)); gl.scale.setScalar(1.6); }
  return u;
}
const plan = [
  // 0) cold open: handshake -> friend jumps into the sky -> push in "…あったかいでしょ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.0, 2.0, 8.6], p1: [-0.55, 1.48, 3.9], l0: [0.0, 1.3, 0], l1: [-0.6, 1.42, 0.35], hold: 1.4, dur: 2.2 },
    shake: [[0.3, 0.08, 0.6]], lines: [[0.0, 0.9]],
    sfx: [[0.0, 'text_touch', -12], [0.3, 'impact_doon', -9], [0.35, 'comic_surprise', -11], [0.7, 'whoosh_gust', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.3, text: 'アチッ!!', x: 600, y: 1300, rot: -6, color: RED, size: 96, dur: 0.9 },
      { t: 0.85, text: 'あっつぅ〜!', x: 790, y: 560, rot: 8, color: '#ffffff', size: 68, dur: 0.8 },
      { t: 2.2, text: '…あったかいでしょ♪', x: 540, y: 1330, rot: -5, color: '#ffffff', size: 60, dur: 0.8 }],
    act(lt, s) { const u = shakeHands(lt, s, 0.3);
      if (lt > 1.6) { u.reach('R', facePt(s, 0.26, -0.5, 0.42)); u.hand('R', 'pa'); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki');
        u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); u.face({ lid: 0.45, brow: 0.6, look: [0.1, 0.1], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.5, 'comic_boyon', -12]],
    stamps: [{ t: 2.5, text: '10倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15);
      if (lt < 2.5) { rub(s, s.hero, lt); u.face({ lid: 0.4, brow: 0.6, look: [0.4, -0.3], mouth: 'smile' }); }
      else { palms(s, s.hero, 0.8, lt); u.face({ lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 }); } } },
  // 2) normal: 10 W
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#d6ecff', '#f4faff', '#3f7fe0'], show: [], hud: ['両手の熱', '10W'],
    cam: { p0: [0.2, 1.55, 4.9], p1: [0.2, 1.5, 4.6], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.8, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '両手の熱[約10W]', y: 450, size: 86, border: CY, sub: '手の放熱150〜220W/㎡から（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.8; return lt > t0 ? [{ t: t0, text: '冬の手は ひんやり', x: 540, y: 1450, h: 90, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.15, 0, 0.3, 0.2); palms(s, s.hero, 0.35, lt); u.head.rotation.x = 0.25;
      u.face({ lid: 0.3, brow: 0.2, look: [0, -0.6], mouth: 'flat' }); } },
  // 3) 10x: 100 W = 20 hand warmers
  { sc: 'st', say: ['kairo'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['10倍', '100W'],
    cam: { p0: [0.0, 1.6, 5.6], p1: [0.0, 1.55, 5.2], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'sparkle', -13], [1.9, 'comic_boyon', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[100W]＝カイロ20個', y: 450, size: 82, border: CY, sub: 'カイロ1個 約5W（鉄粉25g・10時間の仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.kairo + 1.9; return lt > t0 ? [{ t: t0, text: 'ふつう 10W', x: 290, y: 1450, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 100W', x: 770, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.0, 0, 0.3, 0.1); palms(s, s.hero, 1.0, lt); u.face({ lid: 0, brow: 0.8, look: [0, -0.2], mouth: 'o', open: 0.6 });
      const K = s.P.kairos; K.visible = true; K.position.set(0, 0, 0.3); const e = ease(k(lt, 0.8, 1.8));
      K.userData.it.forEach((it, i) => { const a = i / 20 * Math.PI * 2 + lt * 0.8, r = 0.85 + 0.12 * (i % 2);
        it.position.set(Math.cos(a) * r * e, 0.5 + 0.9 * ((i * 7) % 10) / 10, Math.sin(a) * r * e * 0.6); it.rotation.set(0, -a, 0.2 * Math.sin(i)); it.scale.setScalar(Math.max(0.001, e)); }); } },
  // 5) 100x: 1000 W = an electric heater; friend warms up
  { sc: 'st', say: ['st100'], pre: 0.12, pal: ['#ffcfc0', '#fff0ea', '#e2463c'], show: [], hud: ['100倍', '1000W'], hero2: true,
    cam: { p0: [0.0, 1.6, 5.8], p1: [0.0, 1.55, 5.4], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_switch1', -13], [2.0, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '100倍で[1000W]', y: 450, size: 86, border: RED, sub: '10W×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.st100 + 1.9; return lt > t0 ? [{ t: t0, text: '電気ストーブ1台分', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const H = s.P.heater; H.visible = true; H.position.set(-1.45, 0, -0.5); H.rotation.y = 0.4; H.scale.setScalar(Math.max(0.001, ease(k(lt, 0.4, 0.9))));
      const u = heroAt(s, -0.7, 0, 0.3, 0.45); palms(s, s.hero, 1.6, lt); u.face(GRIN);
      const v = heroAt(s, 0.7, 0, 0.3, -0.5, s.hero2); v.reach('L', facePt(s, -0.2, -0.5, 0.45, s.hero2)); v.reach('R', facePt(s, 0.12, -0.5, 0.45, s.hero2)); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face({ lid: 0.7, brow: 0.6, look: [-0.5, 0], mouth: 'smile' }); } },
  // 6) cold onigiri hot in 10 s
  { sc: 'st', say: ['onigiri'], pre: 0.12, pal: ['#d8f0c8', '#f6fff0', '#3fae4a'], show: [], hud: ['おにぎり', '10秒'],
    cam: { p0: [0.1, 1.55, 4.6], p1: [0.1, 1.5, 4.3], l0: [0.1, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'sparkle', -12], [2.4, 'comic_eat', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'おにぎり[10秒]', y: 450, size: 88, border: CY, sub: '100g・5→40℃・熱が全部伝わる仮定' }] : []; },
    tags(lt) { const t0 = this.lt.onigiri + 1.5; return lt > t0 ? [{ t: t0, text: 'レンジいらず', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.5, text: 'ホカッ', x: 790, y: 1080, rot: 8, color: '#ffffff', size: 70, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.35, 0.15); const c = hold2(s, s.hero, 'onig', -0.62, 0.42, 0.1);
      const st = s.P.steam; st.visible = true; st.position.copy(c).add(V(0.08, 0.06, 0.08)); puffs(st, lt, 0.2 + 0.6 * k(lt, 0.6, 1.6), 0.4, 0.8, 0.7);
      u.face(lt > 1.5 ? { lid: 0.6, brow: 0.7, look: [0, -0.4], mouth: 'smile' } : { lid: 0.2, brow: 0.2, look: [0, -0.5], mouth: 'flat' }); } },
  // 7) 1000x: boil water in 36 s by hand
  { sc: 'st', say: ['yakan'], pre: 0.12, pal: ['#ffe8c8', '#fff8ee', '#f08a24'], show: [], hud: ['1000倍', '1万W'], hudColor: YEL,
    cam: { p0: [0.1, 1.6, 4.8], p1: [0.1, 1.55, 4.5], l0: [0.1, 1.3, 0] },
    shake: [[1.6, 0.02, 1.2]],
    sfx: [[0.3, 'text_pa', -10], [1.5, 'whoosh_slide', -13], [2.0, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'お湯1Lが[36秒]', y: 450, size: 86, border: RED, sub: '15→100℃・1万W（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.yakan + 2.0; return lt > t0 ? [{ t: t0, text: 'IHコンロ(約3kW)の3倍超', x: 540, y: 1450, h: 84, bg: YEL }] : []; },
    stamps: [{ t: 1.6, text: 'シュワーッ', x: 800, y: 1060, rot: 8, color: '#ffffff', size: 70, dur: 1.4 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.35, 0.15); const c = hold2(s, s.hero, 'kettle', -0.62, 0.45, 0.16);
      s.P.kettle.position.y -= 0.08;
      const st = s.P.steam; st.visible = true; st.position.copy(c).add(V(0.24, 0.1, 0.05)); puffs(st, lt, 0.3 + 0.8 * k(lt, 1.0, 1.8), 0.5, 1.1, 0.9);
      u.face(lt > 1.6 ? { lid: 0, brow: 0.9, look: [0.3, 0], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.5, look: [0, -0.4], mouth: 'smile' }); } },
  // 8) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); const [pL, pR] = palms(s, s.hero, 0.9, lt); u.head.rotation.x = 0.2;
      const sm = s.P.smoke; sm.visible = true; sm.position.copy(pR).add(V(0, 0.05, 0)); puffs(sm, lt, 0.35, 0.5);
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, -0.4], mouth: 'o', open: 0.7 }); } },
  // 9) handshake -> "ouch" (replay of the cold open)
  { sc: 'st', say: ['akushu'], pre: 0.12, pal: HOOK, show: [], hud: ['握手', 'アチッ'], hudColor: RED, hero2: true,
    cam: { p0: [0.2, 2.0, 7.6], p1: [0.2, 1.95, 7.2], l0: [0.2, 1.4, 0] },
    shake: [[1.0, 0.06, 0.5]], lines: [[0.9, 1.8]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'impact_doon', -10], [1.05, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '握手で[アチッ]', y: 450, size: 88, border: RED, sub: '100倍＝手のひら1.1万W/㎡（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.akushu + 1.9; return lt > t0 ? [{ t: t0, text: 'やけどのおそれ', x: 540, y: 1460, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.0, text: 'アチッ!!', x: 760, y: 1000, rot: 8, color: RED, size: 76, dur: 0.9 }],
    act(lt, s) { shakeHands(lt, s, 1.0); } },
  // 10) ice cream melts in 3 s
  { sc: 'st', say: ['ice'], pre: 0.12, pal: ['#ffd6e4', '#fff2f7', '#e2467c'], show: [], hud: ['1000倍', 'アイス3秒'], hudColor: RED,
    cam: { p0: [0.1, 1.55, 4.5], p1: [0.1, 1.5, 4.2], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_fall', -13], [2.0, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'アイスが[3秒]', y: 450, size: 88, border: RED, sub: '100g・-18℃・1万W（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.ice + 1.6; return lt > t0 ? [{ t: t0, text: '持ったらジュース', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.3, text: 'ドロ〜', x: 790, y: 1100, rot: 8, color: '#ffffff', size: 70, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.15, 0, 0.35, 0.2); const p = facePt(s, 0.25, -0.5, 0.45); u.reach('R', p); u.hand('R', 'gu');
      const I = s.P.ice; I.visible = true; I.position.copy(p).add(V(0, 0.1, 0.02)); const m = k(lt, 0.6, 2.0);
      I.userData.scoop.scale.set(0.08 * (1 + 0.4 * m), 0.08 * Math.max(0.05, 1 - 0.9 * m), 0.08 * (1 + 0.4 * m)); I.userData.scoop.position.y = 0.02 - 0.03 * m;
      const D = s.P.drips; D.visible = m > 0.1; D.position.copy(p).add(V(0, 0.0, 0.05));
      D.userData.d.forEach((d, i) => { const a = ((lt * 1.3 + i / 6) % 1); d.position.set(0.05 * Math.sin(i * 2.1), -0.6 * a * a, 0.02 * Math.cos(i)); });
      u.arm('L', m > 0.5 ? 1.3 : 0.4, 0.5, m > 0.5 ? 1.0 : 0.2); u.hand('L', 'pa');
      u.face(m > 0.5 ? { lid: 0, brow: -1, browY: 1, look: [0.4, -0.2], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.6, look: [0.4, -0.2], mouth: 'smile' }); } },
  // 10b) summer: hands cancel half of the air conditioner
  { sc: 'st', say: ['natsu'], pre: 0.12, pal: ['#c9e8ff', '#eef7ff', '#3f8fd8'], show: [], hud: ['100倍', '夏'], hudColor: RED,
    cam: { p0: [0.1, 1.65, 5.2], p1: [0.1, 1.6, 4.9], l0: [0.1, 1.4, 0] },
    sfx: [[0.1, 'amb_wind', -15], [0.3, 'text_pa', -10], [1.8, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '冷房の[半分]が消える', y: 450, size: 80, border: RED, sub: '6畳用エアコン冷房2.2kW・手1000W（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.natsu + 1.8; return lt > t0 ? [{ t: t0, text: '部屋がぜんぜん冷えない', x: 540, y: 1460, h: 88, bg: YEL }] : []; },
    stamps: [{ t: 1.8, text: 'あつ〜', x: 800, y: 1120, rot: 8, color: RED, size: 70, dur: 1.2 }],
    act(lt, s) { const A = s.P.aircon; A.visible = true; A.position.set(-0.45, 2.25, -1.4);
      const u = heroAt(s, 0.15, 0, 0.35, -0.1); const f = facePt(s, 0.3, 0.0, 0.35); f.x += 0.05 * Math.sin(lt * 18); u.reach('R', f); u.hand('R', 'pa');
      u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa'); const g = s.P.glowL; g.visible = true; g.position.copy(facePt(s, -0.3, -0.75, 0.25)); g.scale.setScalar(1.3);
      u.face({ lid: 0.6, brow: -1, browY: 1, look: [-0.4, 0.3], mouth: 'o', open: 0.6 }); } },
  // 11) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0c0', '#f2fff0', '#3fae4a'], show: [], hud: ['100倍', 'ご飯87杯'], hudColor: RED,
    cam: { p0: [0.1, 1.7, 5.6], p1: [0.1, 1.65, 5.2], l0: [0.1, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'end_kira', -13], [2.4, 'comic_eat', -11], [3.8, 'comic_stupid', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 1.8; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：冬の暖房いらず', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：1日ご飯87杯', x: 540, y: 595, h: 80, bg: RED, fg: '#ffffff' }); return r; },
    note: '100倍の熱1日2万kcal・ご飯1杯234kcal（試算）',
    act(lt, s) { const u = heroAt(s, 0.0, 0, 0.5, 0.2);
      if (lt < 1.8) { palms(s, s.hero, 1.4, lt); u.face(GRIN); }
      else { const p = facePt(s, 0.18, -0.55, 0.42); u.reach('R', p); u.hand('R', 'pa'); const b = s.P.gohan; b.visible = true; b.position.copy(p).add(V(0, 0.02, 0.04));
        u.arm('L', 0.6, 0.4, 1.0); u.hand('L', 'gu'); u.head.scale.set(1.12 + 0.04 * Math.sin(lt * 14), 0.97, 1.08);
        u.face({ lid: 0.6, brow: -1, browY: 1, look: [0.3, -0.3], mouth: 'flat' }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 800, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 800, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1497, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); rub(s, s.hero, lt, 6);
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
  pop: true, title: ['もしも[手のあたたかさ]が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['手の熱', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
