// ep149_ichigo2x (pop / arm A2 食べる量が倍々): もしもいちごが ひと粒ごとに2倍になったら？
// 型は sp_geppu2x / ep145。台本・数字・小道具は自作。冬〜春が旬のいちごを入り口に。
// 前提（試算）: 1粒15g（仮定）、n粒目 = 15g×2^(n-1)、大きさは 2^((n-1)/3) 倍（直径3cm（仮定））
//   10粒目 7.68kg・直径24cm・31kcal/100g（日本食品標準成分表）で2,381kcal / 20粒目 7,864kg・直径2.4m（ゾウ約6t（仮定））
//   28粒目 2,013t・直径15m（1階3m（仮定）で5階建て） / 累計は34粒目で 257,700t ＞ 全国収穫量156,600t（農林水産省 令和6年産）
//   8粒目 1.92kg ＞ 胃1.5L（仮定） / 20粒目 300g 800円（仮定）→ 2,097万円 / 1口20g・3秒（仮定）→ 39万口・13.7日
//   ビタミンC 62mg/100g（成分表）→ 20粒目 4.88kg ÷ 100mg/日 ＝ 134年
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep149_ichigo2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffc8d2', '#fff2f4', '#ff4a6a'];
const BER = M('#ff3048', 0.4), LEAF = M('#3fae4a', 0.5), SEED = M('#ffe27a', 0.4), PINK = M('#ff9ab0', 0.5),
  BILL = M('#e9dfb8', 0.7), BAND = M('#c84a3a', 0.6);

// strawberry, origin at center, radius r
function berry(r = 0.06, seeds = true) { const g = G(); sph(r, BER, 0, 0.1 * r, 0, g, 1, 0.85, 1); sph(r * 0.72, BER, 0, -r * 0.45, 0, g, 1, 1.0, 1); sph(r * 0.4, BER, 0, -r * 0.95, 0, g, 1, 0.9, 1);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const l = sph(r * 0.36, LEAF, Math.cos(a) * r * 0.36, r * 0.9, Math.sin(a) * r * 0.36, g, 1.3, 0.2, 0.55); l.rotation.y = -a; }
  caps(r * 0.07, r * 0.25, LEAF, 0, r * 1.08, 0, g);
  if (seeds) for (let i = 0; i < 44; i++) { const a = i * 2.4, yy = -0.7 + 1.35 * ((i * 0.37) % 1); const w = yy > -0.1 ? Math.sqrt(Math.max(0.05, 1 - ((yy - 0.1) / 0.85) ** 2)) : 0.72 * Math.sqrt(Math.max(0.05, 1 - ((yy + 0.45) / 0.72) ** 2));
    sph(r * 0.065, SEED, Math.cos(a) * w * r * 1.0, yy * r, Math.sin(a) * w * r * 1.0, g, 1, 1.5, 1); }
  return g; }
function pile() { const g = G(); g.userData.items = []; g.userData.ihome = []; const r = 0.07, d = 0.135;
  for (let L = 0, n = 5; n > 0; L++, n--) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const o = berry(r, false); o.position.set((i - (n - 1) / 2) * d, r * 1.0 + L * 0.11, (j - (n - 1) / 2) * d); o.rotation.set(0.3 * ((i + j) % 2), (i * 7 + j * 3) * 0.7, 0);
    g.add(o); g.userData.items.push(o); g.userData.ihome.push(o.position.clone()); }
  return g; }
function cash() { const g = G(); g.userData.st = [];
  for (let i = 0; i < 12; i++) { const s = G(); rbox(0.32, 0.16, 0.15, 0.01, BILL, 0, 0.08, 0, s); rbox(0.06, 0.162, 0.152, 0.005, BAND, 0, 0.08, 0, s);
    s.position.set((i % 4 - 1.5) * 0.34, Math.floor(i / 4) * 0.165, 0); g.add(s); g.userData.st.push(s); } return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('s1', berry(0.06)); reg('s2', berry(0.06)); reg('big', berry(1.0)); reg('pile', pile()); reg('cash', cash());
  reg('stomach', (() => { const g = G(); sph(0.3, PINK, 0, 0, 0, g, 1.3, 0.9, 0.8); caps(0.05, 0.3, PINK, -0.32, 0.25, 0, g).rotation.z = -0.5; caps(0.05, 0.15, PINK, 0.42, -0.12, 0, g).rotation.z = 1.2; return g; })());
}
const PROPS = ['s1', 's2', 'big', 'pile', 'cash', 'stomach'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const mouth = (s, w) => facePt(s, 0, -0.2, 0.42, w);
const chew = (u, lt) => { u.head.scale.set(1.16 + 0.04 * Math.sin(lt * 14), 0.97, 1.1); };
const bigMouth = (u) => u.face({ lid: 0, brow: 0.4, look: [0.3, 0], mouth: 'o', open: 1 });
function holdB(s, w, side, p, name = 's1', sc = 1) { const u = w.userData; u.reach(side, p); u.hand(side, 'pa');
  const d = s.P[name]; d.visible = true; d.scale.setScalar(sc); d.position.copy(p).add(V(0, 0.075 * sc, 0)); d.rotation.set(0, w.rotation.y, 0); return d; }
function bigAt(s, x, y, z, r, ry = 0) { const b = s.P.big; b.visible = true; b.position.set(x, y, z); b.scale.setScalar(r); b.rotation.set(0, ry, 0); return b; }
function pileAt(s, lt, x, z, sc = 1, t0 = 1e9, y = 0) { const g = s.P.pile; g.visible = true; g.position.set(x, y, z); g.scale.setScalar(sc); g.rotation.set(0, 0, 0);
  const m = mouth(s).sub(g.position).multiplyScalar(1 / sc); const n = g.userData.items.length;
  g.userData.items.forEach((d, i) => { const h = g.userData.ihome[i]; const d0 = t0 + (n - 1 - i) * 0.01; const e = ease(k(lt, d0, d0 + 0.3));
    d.visible = e < 0.98; d.position.lerpVectors(h, m, e); d.scale.setScalar(1 - 0.85 * e); });
  return g; }

// cold-open event (replayed in "b20"): a 2.4 m strawberry drops from the sky onto the friend -> friend bounces off into the sky
function drop(lt, s, t0) {
  const u = heroAt(s, -0.95, 0, 0.6, 0.5); const on = lt >= t0;
  const f = k(lt, t0 - 0.3, t0), sq = Math.sin(Math.PI * k(lt, t0, t0 + 0.35));
  const b = bigAt(s, 1.25, 1.2 + 9 * (1 - f) * (1 - f), -1.3, 1.2, -0.3); b.scale.set(1.2 * (1 + 0.12 * sq), 1.2 * (1 - 0.18 * sq), 1.2 * (1 + 0.12 * sq)); b.position.y -= 0.2 * sq;
  const w = s.hero2; w.visible = true; const fe = k(lt, t0, t0 + 0.9) ** 0.7; const v = w.userData;
  w.position.set(0.85 + 2.6 * fe, 3.2 * Math.sin(Math.PI * 0.5 * fe), 0.45 - 0.6 * fe); w.rotation.set(0, -0.5 + 7 * fe, -0.6 * fe);
  if (!on) { holdB(s, w, 'R', facePt(s, -0.3, -0.5, 0.45, w), 's2'); v.arm('L', 0.4, 0.5, 0.3); v.hand('L', 'pa'); v.face({ lid: 0.3, brow: 0.5, look: [-0.6, -0.2], mouth: 'smile' }); }
  else { v.arm('L', 2.6, 0.9, 0.3); v.arm('R', 2.6, 0.9, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 1 }); }
  if (!on) { holdB(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45)); u.arm('L', 0.5, 0.4, 0.3); u.hand('L', 'pa'); u.face({ lid: 0.2, brow: 0.5, look: [0.5, -0.2], mouth: 'smile' }); }
  else if (lt < t0 + 1.2) { u.arm('L', 2.6, 0.8, 0.2); u.arm('R', 2.6, 0.8, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.x = -0.15; u.face({ lid: 0, brow: -1, browY: 1, look: [0.7, 0.4], mouth: 'o', open: 1 }); }
  else { u.arm('L', 0.6, 0.5, 0.4); holdB(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45)); u.face({ lid: 0.4, brow: 0.6, look: [0.6, 0.2], mouth: 'smile' }); }
  return u;
}
const plan = [
  // 0) cold open: giant strawberry drops on the friend -> friend flies away -> push in "…次の1粒♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.3, 2.5, 9.6], p1: [-0.8, 1.48, 4.0], l0: [0.3, 1.5, 0], l1: [-0.95, 1.42, 0.6], hold: 1.4, dur: 2.2 },
    shake: [[0.3, 0.08, 0.6]], lines: [[0.3, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -12], [0.3, 'impact_doon', -9], [0.4, 'comic_boyon', -11], [0.9, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.3, text: 'ドスーン!!', x: 560, y: 1300, rot: -6, color: YEL, size: 92, dur: 0.9 },
      { t: 0.85, text: 'うわぁ〜!', x: 800, y: 560, rot: 8, color: '#ffffff', size: 70, dur: 0.8 },
      { t: 2.2, text: '…次の1粒♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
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
  // 2) 1st: 15 g
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['いちご', '15g'],
    cam: { p0: [0.1, 1.65, 5.0], p1: [0.1, 1.6, 4.7], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.3, 'comic_eat', -12], [2.0, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1粒目[15g]', y: 450, size: 88, border: CY, sub: '1粒15g・直径3cm（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.8; return lt > t0 ? [{ t: t0, text: 'ふつうのいちご', x: 540, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.1);
      const e = Math.sin(Math.PI * k(lt, 1.1, 1.6));
      holdB(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45).lerp(mouth(s).add(V(0.08, -0.12, 0.12)), e), 's1', 1 - 0.3 * e);
      u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa');
      if (e > 0.3) bigMouth(u); else if (lt > 1.6) { chew(u, lt); u.face({ lid: 0.5, brow: 0.6, look: [0.4, 0], mouth: 'flat' }); }
      else u.face({ lid: 0.2, brow: 0.4, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 3) 10th: 7.7 kg, watermelon size, a day's calories
  { sc: 'st', say: ['b10'], pre: 0.12, pal: ['#c8f0e0', '#f0fff8', '#2cb5a0'], show: [], hud: ['いちご', '7.7kg'],
    cam: { p0: [0.1, 1.6, 5.2], p1: [0.1, 1.55, 4.8], l0: [0.1, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_boyon', -12], [3.0, 'end_kira', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '10粒目[7.7kg]', y: 450, size: 86, border: CY, sub: '15g×2⁹・31kcal/100g（成分表）' }] : []; },
    tags(lt) { const a = this.lt.b10 + 1.9, b = this.lt.b10 + 3.0; const r = [];
      if (lt > a) r.push({ t: a, text: 'スイカ級', x: 250, y: 1480, h: 84, bg: '#ffffff' });
      if (lt > b) r.push({ t: b, text: '大人1日分のカロリー', x: 660, y: 1480, h: 84, bg: YEL }); return r; },
    stamps: [{ t: 0.9, text: 'ずっしり', x: 820, y: 1080, rot: 8, color: RED, size: 64, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.3, 0.05); const sink = 0.06 * ease(k(lt, 0.8, 1.1));
      const c = facePt(s, 0, -0.75 - sink, 0.55); const b = bigAt(s, c.x, c.y + 0.06, c.z, 0.2);
      u.reach('L', c.clone().add(V(-0.2, -0.02, 0))); u.reach('R', c.clone().add(V(0.2, -0.02, 0))); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.body.rotation.x = -0.05; u.face(lt > 0.8 && lt < 2.6 ? { lid: 0.3, brow: -1, browY: 1, look: [0, -0.5], mouth: 'o', open: 0.5 } : { lid: 0.2, brow: 0.6, look: [0.3, 0.1], mouth: 'smile' }); } },
  // 4) 20th: 7.9 t (replay of the cold open)
  { sc: 'st', say: ['b20'], pre: 0.12, pal: HOOK, show: [], hud: ['いちご', '7.9トン'], hudColor: YEL, hero2: true,
    cam: { p0: [0.3, 2.5, 9.6], p1: [0.3, 2.4, 9.1], l0: [0.3, 1.5, 0] },
    shake: [[1.06, 0.06, 0.5]], lines: [[1.06, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_swing', -13], [1.06, 'impact_doon', -10], [1.2, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '20粒目[7.9トン]', y: 450, size: 84, border: RED, sub: '直径2.4m・ゾウ約6t（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b20 + 1.9; return lt > t0 ? [{ t: t0, text: 'ゾウより重いいちご', x: 540, y: 1460, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.06, text: 'ドスン!', x: 300, y: 1050, rot: -8, color: RED, size: 70, dur: 0.8 }],
    act(lt, s) { drop(lt, s, 1.06); } },
  // 5) 28th: 15 m, five storeys
  { sc: 'st', say: ['b28'], pre: 0.12, pal: ['#c9e8ff', '#eef7ff', '#3f8fd8'], show: [], hud: ['いちご', '15m'], hudColor: YEL, hero2: true,
    cam: { p0: [0.2, 3.9, 24], p1: [0.2, 3.9, 22.5], l0: [0.5, 4.7, -1] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'giant_step', -12], [2.5, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '28粒目[高さ15m]', y: 450, size: 84, border: RED, sub: '2,000トン・1階3m（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b28 + 2.5; return lt > t0 ? [{ t: t0, text: '5階建てのいちご', x: 540, y: 1470, h: 104, bg: YEL }] : []; },
    act(lt, s) { const grow = ease(k(lt, 0.6, 1.4)); const R = 3.0 * (0.35 + 0.65 * grow); bigAt(s, 1.3, R * 1.05, -1.6, R, -0.3);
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
  // 7) 8th: 1.9 kg, stomach full
  { sc: 'st', say: ['i'], pre: 0.12, pal: ['#b8c8ff', '#eef1ff', '#7a4cff'], show: [], hud: ['胃袋', '満杯'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_boyon', -12], [2.1, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '胃袋[パンパン]', y: 450, size: 84, border: RED, sub: '8粒目1.9kg＞胃1.5L（仮定）' }] : []; },
    act(lt, s) { const e = ease(k(lt, 0.6, 1.8)); const u = heroAt(s, -0.35, 0, 0.3, 0.3);
      u.body.scale.set(1 + 0.25 * e, 1, 1 + 0.3 * e); u.arm('L', 0.5, 0.9, 0.9); u.hand('L', 'pa');
      holdB(s, s.hero, 'R', facePt(s, 0.45, -0.75, 0.5), 's1', 2.0);
      const g = s.P.stomach; g.visible = true; g.position.set(0.75, 1.25, 0.4); g.rotation.set(0, -0.2, 0); g.scale.setScalar(0.7 + 0.55 * e + 0.03 * Math.sin(lt * 10) * e);
      u.face(e > 0.6 ? { lid: 0.5, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.25 } : { lid: 0.2, brow: 0.2, look: [0.5, 0], mouth: 'smile' }); } },
  // 8) price of the 20th: 21 million yen
  { sc: 'st', say: ['okane'], pre: 0.12, pal: ['#fff0a0', '#fffbe0', '#ffb000'], show: [], hud: ['お値段', '2100万円'], hudColor: RED,
    cam: { p0: [0.15, 1.6, 5.2], p1: [0.15, 1.55, 4.9], l0: [0.15, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'coin_toss', -12], [1.5, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'お値段[2100万円]', y: 450, size: 80, border: RED, sub: '300gで800円（仮定・試算）' }] : []; },
    stamps: [{ t: 1.5, text: 'ひぇっ!', x: 820, y: 1080, rot: 8, color: RED, size: 70, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.5, 0, 0.3, 0.35); const c = s.P.cash; c.visible = true; c.position.set(0.75, 0, 0.1); c.rotation.set(0, -0.3, 0);
      const e = k(lt, 0.4, 1.6); c.userData.st.forEach((st, i) => { st.visible = i < Math.ceil(e * 12); });
      holdB(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45));
      if (lt > 1.4) { u.arm('L', 1.3, 0.3, 1.8); u.hand('L', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, -0.3], mouth: 'o', open: 0.9 }); }
      else { u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa'); u.face({ lid: 0.2, brow: 0.4, look: [0.6, -0.3], mouth: 'smile' }); } } },
  // 9) 14 days without sleep
  { sc: 'st', say: ['jikan'], pre: 0.12, pal: ['#ffd0dc', '#fff0f4', '#ff5a4f'], show: ['clock'], hud: ['食べ切る', '14日'], hudColor: RED,
    cam: { p0: [0.2, 1.6, 5.6], p1: [0.2, 1.55, 5.2], l0: [0.3, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_eat', -12], [1.4, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '寝ずに[14日]', y: 450, size: 88, border: RED, sub: '1口20g・3秒で39万口（仮定・試算）' }] : []; },
    act(lt, s) { const u = heroAt(s, -0.4, 0, 0.5, 0.4); bigAt(s, 1.05, 0.95, -1.0, 0.9, -0.4);
      const c = s.P.clock; c.visible = true; c.position.set(0.45, 0.45, 1.1); c.rotation.set(0, -0.2, 0); c.scale.setScalar(1.0);
      c.userData.hh.rotation.z = -lt * 3; c.userData.mh.rotation.z = -lt * 36;
      u.reach('R', facePt(s, 0.35, -0.3, 0.5)); u.hand('R', 'gu'); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa');
      chew(u, lt); u.face({ lid: 0.7, brow: -1, browY: 1, look: [0.4, 0], mouth: 'flat' }); } },
  // 10) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0c0', '#f2fff0', '#3fae4a'], show: [], hud: ['日本の', 'いちごが'], hudColor: RED, hero2: true,
    cam: { p0: [0.05, 1.7, 6.4], p1: [0.05, 1.65, 6.0], l0: [0.05, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.1, 'end_kira', -13], [3.7, 'comic_eat', -10], [4.3, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.4; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：ビタミンC 134年分', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：34粒で日本の1年分', x: 540, y: 600, h: 80, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 4.0, text: 'あぁ〜っ!!', x: 800, y: 1150, rot: 8, color: RED, size: 70, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.68, 0, 0.35, 0.45); pileAt(s, lt, 0.15, -0.5, 1.0, 3.7);
      const w = s.hero2; w.visible = true; w.position.set(0.85, 0, 0.1); w.rotation.set(0, -0.5, 0); const v = w.userData;
      v.arm('L', lt > 4.0 ? 2.6 : 0.4, 0.5, 0.3); v.arm('R', lt > 4.0 ? 2.6 : 0.4, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face(lt > 4.0 ? { lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.5, look: [-0.5, -0.2], mouth: 'smile' });
      if (lt < 3.6) { holdB(s, s.hero, 'R', facePt(s, 0.3, -0.6, 0.45)); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.3, brow: 0.6, look: [0.4, 0], mouth: 'smile' }); }
      else if (lt < 4.3) { u.arm('L', 1.0, 1.1, 0.2); u.arm('R', 1.0, 1.1, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); bigMouth(u); }
      else { u.arm('L', 0.5, 0.4, 0.6); u.arm('R', 0.5, 0.4, 0.6); u.hand('L', 'pa'); u.hand('R', 'pa'); chew(u, lt); u.face({ lid: 0.2, brow: -1, browY: 1, look: [0.6, 0], mouth: 'flat' }); } } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdB(s, s.hero, 'R', facePt(s, 0.32, -0.65, 0.45));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.P.pile.userData.items.forEach(d => { d.visible = true; }); s.P.cash.userData.st.forEach(d => { d.visible = true; });
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[いちご]が', 'ひと粒ごとに[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['いちご', '×2ずつ'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
