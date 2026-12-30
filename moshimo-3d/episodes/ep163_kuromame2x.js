// ep163_kuromame2x (pop / arm A2 食べる量が倍々): もしも黒豆が ひと粒ごとに2倍になったら？
// 型は sp_geppu2x / ep149。台本・数字・小道具は自作。12/30〜31 のおせち準備を入り口に。
// 前提（試算）: 1粒1g・265kcal/100g（カロリーSlism）、n粒目 = 1g×2^(n-1)、直径1.3cm（仮定）×2^((n-1)/3)
//   11粒目 1,024g・直径13cm・2,714kcal（大人1日2,000kcal（仮定）） / 20粒目 524kg・直径1.05m・大人65kg（仮定）で8人分
//   30粒目 537t・直径10.6m（1階3.5m（仮定）で3階建て） / 11粒の合計2,047g ＞ 胃1.5L（仮定）
//   20粒目 100g400円（仮定）→ 210万円 / 1口20g・3秒（仮定）→ 26,214口・21.8時間 / 13粒目 直径20.8cm ＞ 重箱の内寸約18cm（仮定）
//   20粒目は1粒目の 2^19 = 524,288倍
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep163_kuromame2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffe0a8', '#fff7e6', '#d83a2e'];
const BEAN = M('#241a22', 0.22), SHINE = M('#8a7c90', 0.2), PINK = M('#ff9ab0', 0.5),
  BILL = M('#e9dfb8', 0.7), BAND = M('#c84a3a', 0.6), LAC = M('#1c1416', 0.3), LACR = M('#c8282a', 0.35), GOLD = M('#e8b830', 0.4);

// glossy black bean, origin at center, radius r
function bean(r = 0.05) { const g = G(); sph(r, BEAN, 0, 0, 0, g, 1.12, 0.92, 0.95); sph(r * 0.22, SHINE, -r * 0.35, r * 0.5, r * 0.62, g, 1.6, 0.7, 0.4);
  sph(r * 0.12, M('#3a2c36', 0.4), r * 0.9, -r * 0.1, r * 0.3, g, 0.5, 1.6, 0.6); return g; }
function cash() { const g = G(); g.userData.st = [];
  for (let i = 0; i < 12; i++) { const s = G(); rbox(0.32, 0.16, 0.15, 0.01, BILL, 0, 0.08, 0, s); rbox(0.06, 0.162, 0.152, 0.005, BAND, 0, 0.08, 0, s);
    s.position.set((i % 4 - 1.5) * 0.34, Math.floor(i / 4) * 0.165, 0); g.add(s); g.userData.st.push(s); } return g; }
// lacquered stacking box (jubako), open top, 0.5 m wide
function jubako() { const g = G(); rbox(0.52, 0.04, 0.52, 0.01, LACR, 0, 0.02, 0, g);
  for (const [x, z, w, d] of [[0, 0.24, 0.52, 0.04], [0, -0.24, 0.52, 0.04], [0.24, 0, 0.04, 0.52], [-0.24, 0, 0.04, 0.52]]) rbox(w, 0.2, d, 0.01, LAC, x, 0.12, z, g);
  rbox(0.53, 0.025, 0.53, 0.005, GOLD, 0, 0.215, 0, g); rbox(0.52, 0.2, 0.52, 0.01, LAC, 0, -0.1, 0, g); return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('s1', bean(0.045)); reg('s2', bean(0.045)); reg('big', bean(1.0)); reg('jubako', jubako()); reg('cash', cash());
  reg('stomach', (() => { const g = G(); sph(0.3, PINK, 0, 0, 0, g, 1.3, 0.9, 0.8); caps(0.05, 0.3, PINK, -0.32, 0.25, 0, g).rotation.z = -0.5; caps(0.05, 0.15, PINK, 0.42, -0.12, 0, g).rotation.z = 1.2; return g; })());
}
const PROPS = ['s1', 's2', 'big', 'jubako', 'cash', 'stomach'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const mouth = (s, w) => facePt(s, 0, -0.2, 0.42, w);
const chew = (u, lt) => { u.head.scale.set(1.16 + 0.04 * Math.sin(lt * 14), 0.97, 1.1); };
const bigMouth = (u) => u.face({ lid: 0, brow: 0.4, look: [0.3, 0], mouth: 'o', open: 1 });
function holdB(s, w, side, p, name = 's1', sc = 1) { const u = w.userData; u.reach(side, p); u.hand(side, 'pa');
  const d = s.P[name]; d.visible = true; d.scale.setScalar(sc); d.position.copy(p).add(V(0, 0.075 * sc, 0)); d.rotation.set(0, w.rotation.y, 0); return d; }
function bigAt(s, x, y, z, r, ry = 0) { const b = s.P.big; b.visible = true; b.position.set(x, y, z); b.scale.setScalar(r); b.rotation.set(0, ry, 0); return b; }
// cold-open event (replayed in "b20"): a 1 m black bean rolls in and bowls the friend into the sky
function roll(lt, s, t0) {
  const u = heroAt(s, -0.95, 0, 0.6, 0.5); const on = lt >= t0;
  const f = k(lt, t0 - 0.35, t0), R = 0.55; const sq = Math.sin(Math.PI * k(lt, t0, t0 + 0.3));
  const bx = 4.6 - 3.3 * f + 0.25 * ease(k(lt, t0, t0 + 0.6));
  const b = bigAt(s, bx, R, 0.2, R, 0); b.rotation.z = (4.6 - bx) / R; b.scale.set(R * (1 - 0.1 * sq), R * (1 + 0.08 * sq), R);
  const w = s.hero2; w.visible = true; const fe = k(lt, t0, t0 + 0.9) ** 0.7; const v = w.userData;
  w.position.set(0.55 - 2.4 * fe, 3.4 * Math.sin(Math.PI * 0.5 * fe), 0.35 - 0.8 * fe); w.rotation.set(0, -0.5 - 7 * fe, 0.6 * fe);
  if (!on) { holdB(s, w, 'R', facePt(s, -0.3, -0.5, 0.45, w), 's2'); v.arm('L', 0.4, 0.5, 0.3); v.hand('L', 'pa'); v.face({ lid: 0.3, brow: 0.5, look: [-0.6, -0.2], mouth: 'smile' }); }
  else { v.arm('L', 2.6, 0.9, 0.3); v.arm('R', 2.6, 0.9, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 1 }); }
  if (!on) { holdB(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45)); u.arm('L', 0.5, 0.4, 0.3); u.hand('L', 'pa'); u.face({ lid: 0.2, brow: 0.5, look: [0.5, -0.2], mouth: 'smile' }); }
  else if (lt < t0 + 1.2) { u.arm('L', 2.6, 0.8, 0.2); u.arm('R', 2.6, 0.8, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.x = -0.15; u.face({ lid: 0, brow: -1, browY: 1, look: [0.7, 0.4], mouth: 'o', open: 1 }); }
  else { u.arm('L', 0.6, 0.5, 0.4); holdB(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45)); u.face({ lid: 0.4, brow: 0.6, look: [0.6, 0.2], mouth: 'smile' }); }
  return u;
}
const plan = [
  // 0) cold open: giant bean bowls the friend away -> push in "…まめに働く♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.15, 2.3, 9.6], p1: [-0.8, 1.48, 4.0], l0: [0.15, 1.3, 0], l1: [-0.95, 1.42, 0.6], hold: 1.4, dur: 2.2 },
    shake: [[0.3, 0.08, 0.6]], lines: [[0.3, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -12], [0.3, 'impact_doon', -9], [0.4, 'comic_boyon', -11], [0.9, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.3, text: 'ゴロン!!', x: 600, y: 1300, rot: -6, color: YEL, size: 92, dur: 0.9 },
      { t: 0.85, text: 'うわぁ〜!', x: 300, y: 560, rot: -8, color: '#ffffff', size: 70, dur: 0.8 },
      { t: 2.2, text: '…まめに転がる♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { const u = roll(lt, s, 0.3);
      if (lt > 1.6) { s.hero.rotation.y = 0.25; holdB(s, s.hero, 'R', facePt(s, 0.32, -0.45, 0.45)); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); u.face({ lid: 0.45, brow: 0.6, look: [0.1, 0.1], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.0, 'comic_boyon', -12]],
    stamps: [{ t: 2.0, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdB(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45));
      u.arm('L', lt > 2.0 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 2) 1st: 1 g
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['黒豆', '1g'],
    cam: { p0: [0.1, 1.65, 4.6], p1: [0.1, 1.6, 4.3], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.3, 'comic_eat', -12], [2.0, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1粒目[1g]', y: 450, size: 88, border: CY, sub: '1粒1g（カロリーSlism）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.8; return lt > t0 ? [{ t: t0, text: 'おせちの黒豆', x: 540, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.1);
      const e = Math.sin(Math.PI * k(lt, 1.1, 1.6));
      holdB(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45).lerp(mouth(s).add(V(0.08, -0.12, 0.12)), e), 's1', 1.3 - 0.3 * e);
      u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa');
      if (e > 0.3) bigMouth(u); else if (lt > 1.6) { chew(u, lt); u.face({ lid: 0.5, brow: 0.6, look: [0.4, 0], mouth: 'flat' }); }
      else u.face({ lid: 0.2, brow: 0.4, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 3) 11th: 1 kg, grapefruit size, a day's calories
  { sc: 'st', say: ['b11'], pre: 0.12, pal: ['#c8f0e0', '#f0fff8', '#2cb5a0'], show: [], hud: ['黒豆', '1kg'],
    cam: { p0: [0.1, 1.6, 5.0], p1: [0.1, 1.55, 4.6], l0: [0.1, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_boyon', -12], [3.0, 'end_kira', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '11粒目[1kg]', y: 450, size: 86, border: CY, sub: '1g×2¹⁰・直径13cm（試算）' }] : []; },
    tags(lt) { const a = this.lt.b11 + 1.9, b = this.lt.b11 + 3.0; const r = [];
      if (lt > a) r.push({ t: a, text: 'グレープフルーツ級', x: 290, y: 1480, h: 84, bg: '#ffffff' });
      if (lt > b) r.push({ t: b, text: '2,714kcal', x: 760, y: 1480, h: 84, bg: YEL }); return r; },
    stamps: [{ t: 0.9, text: 'ずっしり', x: 820, y: 1080, rot: 8, color: RED, size: 64, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.3, 0.05); const sink = 0.06 * ease(k(lt, 0.8, 1.1));
      const c = facePt(s, 0, -0.55 - sink, 0.55); bigAt(s, c.x, c.y + 0.06, c.z, 0.11);
      u.reach('L', c.clone().add(V(-0.12, -0.02, 0))); u.reach('R', c.clone().add(V(0.12, -0.02, 0))); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.body.rotation.x = -0.05; u.face(lt > 0.8 && lt < 2.6 ? { lid: 0.3, brow: -1, browY: 1, look: [0, -0.5], mouth: 'o', open: 0.5 } : { lid: 0.2, brow: 0.6, look: [0.3, 0.1], mouth: 'smile' }); } },
  // 4) 20th: 1 m, 524 kg (replay of the cold open)
  { sc: 'st', say: ['b20'], pre: 0.12, pal: HOOK, show: [], hud: ['黒豆', '524kg'], hudColor: YEL, hero2: true,
    cam: { p0: [0.15, 2.3, 9.6], p1: [0.15, 2.2, 9.1], l0: [0.15, 1.3, 0] },
    shake: [[1.06, 0.06, 0.5]], lines: [[1.06, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.75, 'whoosh_swing', -13], [1.06, 'impact_doon', -10], [1.2, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '20粒目[直径1m]', y: 450, size: 84, border: RED, sub: '524kg・大人65kg（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b20 + 1.9; return lt > t0 ? [{ t: t0, text: '大人8人分の重さ', x: 540, y: 1460, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.06, text: 'ゴロン!', x: 800, y: 1050, rot: 8, color: RED, size: 70, dur: 0.8 }],
    act(lt, s) { roll(lt, s, 1.06); } },
  // 5) 30th: 10.6 m, three storeys
  { sc: 'st', say: ['b30'], pre: 0.12, pal: ['#c9e8ff', '#eef7ff', '#3f8fd8'], show: [], hud: ['黒豆', '537トン'], hudColor: YEL, hero2: true,
    cam: { p0: [0.2, 3.9, 24], p1: [0.2, 3.9, 22.5], l0: [0.5, 4.7, -1] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'giant_step', -12], [2.5, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '30粒目[537トン]', y: 450, size: 84, border: RED, sub: '直径10.6m・1階3.5m（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b30 + 2.3; return lt > t0 ? [{ t: t0, text: '3階建ての黒豆', x: 540, y: 1470, h: 104, bg: YEL }] : []; },
    act(lt, s) { const grow = ease(k(lt, 0.6, 1.4)); const R = 3.4 * (0.35 + 0.65 * grow); bigAt(s, 1.3, R * 0.92, -1.6, R, -0.3);
      const u = heroAt(s, -1.2, 0, 8.0, 0.35); const w = s.hero2; w.visible = true; w.position.set(-0.3, 0, 8.4); w.rotation.set(0, -0.2, 0); const v = w.userData;
      const up = lt > 1.0; for (const x of [u, v]) { x.arm('L', up ? 2.6 : 0.5, 0.5, 0.2); x.arm('R', up ? 2.6 : 0.5, 0.5, 0.2); x.hand('L', 'pa'); x.hand('R', 'pa'); x.head.rotation.x = -0.3;
        x.face(up ? { lid: 0, brow: -1, browY: 1, look: [0.4, 0.8], mouth: 'o', open: 1 } : { lid: 0.2, brow: 0.3, look: [0.4, 0.6], mouth: 'o', open: 0.3 }); } } },
  // 6) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdB(s, s.hero, 'R', facePt(s, 0.35, -0.8, 0.4)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 7) 11 beans: 2 kg total, stomach full
  { sc: 'st', say: ['i'], pre: 0.12, pal: ['#b8c8ff', '#eef1ff', '#7a4cff'], show: [], hud: ['胃袋', '満杯'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_boyon', -12], [2.1, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '胃袋[パンパン]', y: 450, size: 84, border: RED, sub: '11粒で合計2kg＞胃1.5L（仮定）' }] : []; },
    act(lt, s) { const e = ease(k(lt, 0.6, 1.8)); const u = heroAt(s, -0.35, 0, 0.3, 0.3);
      u.body.scale.set(1 + 0.25 * e, 1, 1 + 0.3 * e); u.arm('L', 0.5, 0.9, 0.9); u.hand('L', 'pa');
      holdB(s, s.hero, 'R', facePt(s, 0.45, -0.75, 0.5), 's1', 2.2);
      const g = s.P.stomach; g.visible = true; g.position.set(0.75, 1.25, 0.4); g.rotation.set(0, -0.2, 0); g.scale.setScalar(0.7 + 0.55 * e + 0.03 * Math.sin(lt * 10) * e);
      u.face(e > 0.6 ? { lid: 0.5, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.25 } : { lid: 0.2, brow: 0.2, look: [0.5, 0], mouth: 'smile' }); } },
  // 8) price of the 20th: 2.1 million yen
  { sc: 'st', say: ['okane'], pre: 0.12, pal: ['#fff0a0', '#fffbe0', '#ffb000'], show: [], hud: ['お値段', '210万円'], hudColor: RED,
    cam: { p0: [0.15, 1.6, 5.2], p1: [0.15, 1.55, 4.9], l0: [0.15, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'coin_toss', -12], [1.5, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'お値段[210万円]', y: 450, size: 80, border: RED, sub: '100gで400円（仮定・試算）' }] : []; },
    stamps: [{ t: 1.5, text: 'ひぇっ!', x: 820, y: 1080, rot: 8, color: RED, size: 70, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.5, 0, 0.3, 0.35); const c = s.P.cash; c.visible = true; c.position.set(0.75, 0, 0.1); c.rotation.set(0, -0.3, 0);
      const e = k(lt, 0.4, 1.6); c.userData.st.forEach((st, i) => { st.visible = i < Math.ceil(e * 12); });
      holdB(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45));
      if (lt > 1.4) { u.arm('L', 1.3, 0.3, 1.8); u.hand('L', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, -0.3], mouth: 'o', open: 0.9 }); }
      else { u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa'); u.face({ lid: 0.2, brow: 0.4, look: [0.6, -0.3], mouth: 'smile' }); } } },
  // 9) 22 hours without sleep
  { sc: 'st', say: ['jikan'], pre: 0.12, pal: ['#ffd0dc', '#fff0f4', '#ff5a4f'], show: ['clock'], hud: ['食べ切る', '22時間'], hudColor: RED,
    cam: { p0: [0.2, 1.6, 5.6], p1: [0.2, 1.55, 5.2], l0: [0.3, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_eat', -12], [1.4, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '寝ずに[22時間]', y: 450, size: 86, border: RED, sub: '1口20g・3秒で2.6万口（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.jikan + 2.3; return lt > t0 ? [{ t: t0, text: '大みそか終了', x: 540, y: 1470, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.4, 0, 0.5, 0.4); bigAt(s, 1.05, 0.55, -1.0, 0.55, -0.4);
      const c = s.P.clock; c.visible = true; c.position.set(0.45, 0.45, 1.1); c.rotation.set(0, -0.2, 0); c.scale.setScalar(1.0);
      c.userData.hh.rotation.z = -lt * 3; c.userData.mh.rotation.z = -lt * 36;
      u.reach('R', facePt(s, 0.35, -0.3, 0.5)); u.hand('R', 'gu'); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa');
      chew(u, lt); u.face({ lid: 0.7, brow: -1, browY: 1, look: [0.4, 0], mouth: 'flat' }); } },
  // 10) good news / bad news: 524,288x luck, but the 13th won't fit in the jubako
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0c0', '#f2fff0', '#3fae4a'], show: [], hud: ['おせち', 'ピンチ'], hudColor: RED, hero2: true,
    cam: { p0: [0.05, 1.6, 5.6], p1: [0.05, 1.55, 5.2], l0: [0.05, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.1, 'end_kira', -13], [3.4, 'comic_boyon', -11], [3.8, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.6; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：ご利益52万倍', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：13粒目で重箱に入らない', x: 540, y: 600, h: 76, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 3.6, text: 'はみ出た!', x: 800, y: 1150, rot: 8, color: RED, size: 70, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.75, 0, 0.35, 0.45);
      const j = s.P.jubako; j.visible = true; j.position.set(0.1, 0.62, 0.2); j.rotation.set(0, -0.2, 0);
      const g = ease(k(lt, 3.2, 3.7)); const r = 0.09 + 0.14 * g; bigAt(s, 0.1, 0.66 + r * 0.92, 0.2, r, 0.3);
      const w = s.hero2; w.visible = true; w.position.set(0.9, 0, 0.1); w.rotation.set(0, -0.5, 0); const v = w.userData;
      const sh = lt > 3.6; v.arm('L', sh ? 2.6 : 0.4, 0.5, 0.3); v.arm('R', sh ? 2.6 : 0.4, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face(sh ? { lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.5, look: [-0.5, -0.2], mouth: 'smile' });
      if (!sh) { holdB(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45)); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.3, brow: 0.6, look: [0.4, 0], mouth: 'smile' }); }
      else { u.arm('L', 2.6, 0.8, 0.2); u.arm('R', 2.6, 0.8, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, -0.2], mouth: 'o', open: 0.8 }); } } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '食べたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'ふつうでいい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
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
  pop: true, title: ['もしも[黒豆]が', 'ひと粒ごとに[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['黒豆', '×2ずつ'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
