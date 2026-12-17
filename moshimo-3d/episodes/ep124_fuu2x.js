// ep124_fuu2x (pop / arm A1 体の動作が倍々): もしもろうそくを吹く息が1回ごとに2倍強くなったら？
// 型は sp_geppu2x / ep123。台本・数字・小道具は自作。クリスマス・誕生日の“ろうそくをフーッ”を入り口に。
// 前提（試算）: 1回目の息 秒速5m（仮定）、1回ごとに×2 → 3回目20m/s・4回目40m/s・5回目80m/s・7回目320m/s・8回目640m/s
//   人を押す力 F = 1/2×1.2×v²×0.7m²（体の前の面積・仮定） → 40m/s で 672N ＞ 体重60kg の重さ 588N（人が飛ぶ）
//   気象庁：15m/s以上で風に向かって歩けない／猛烈な台風＝最大風速54m/s以上 → 80m/s は 1.5倍
//   肺の空気4L（仮定）÷（口の穴2cm²（仮定）×320m/s＝64L/s）＝0.0625秒 / 音速340m/s：320＝94%、640＝1.9倍
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep124_fuu2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffc8a8', '#fff4ec', '#e2463c'];
const CRM = M('#fffaf2', 0.55), SPG = M('#f7d58c', 0.8), STR = M('#e8283a', 0.35), LEAF = M('#3fae4a', 0.6), PLT = M('#f2c14e', 0.3), CND = M('#ff9ad0', 0.5), FLM = basic('#ffcf3a');
const WIND = basic('#ffffff');

function berry(par, x, y, z, r = 0.06) { const g = G(); g.position.set(x, y, z); par.add(g);
  sph(r, STR, 0, r * 0.9, 0, g, 1, 1.25, 1); for (let i = 0; i < 5; i++) { const a = i * 1.257; sph(r * 0.45, LEAF, Math.cos(a) * r * 0.45, r * 2.05, Math.sin(a) * r * 0.45, g, 1, 0.3, 1); }
  return g; }
// cake: origin bottom center, diameter 1.0 at scale 1; userData.f = flames (3 candles)
function cake() { const g = G();
  cyl(0.6, 0.6, 0.03, PLT, 0, 0.015, 0, g);
  cyl(0.5, 0.5, 0.2, CRM, 0, 0.13, 0, g); cyl(0.505, 0.505, 0.05, SPG, 0, 0.255, 0, g); cyl(0.5, 0.5, 0.2, CRM, 0, 0.38, 0, g);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; sph(0.06, CRM, Math.cos(a) * 0.44, 0.5, Math.sin(a) * 0.44, g, 1, 0.8, 1); }
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.26; berry(g, Math.cos(a) * 0.32, 0.48, Math.sin(a) * 0.32, 0.06); }
  const f = []; for (const [x, z] of [[-0.14, 0.05], [0, -0.06], [0.14, 0.05]]) { cyl(0.025, 0.025, 0.2, CND, x, 0.58, z, g); f.push(sph(0.035, FLM, x, 0.72, z, g, 1, 1.7, 1)); }
  g.userData.f = f; g.userData.flame = (on) => f.forEach(m => { m.visible = on; }); return g; }
function tree() { const g = G(); const tr = G(); g.add(tr); cyl(0.07, 0.1, 1.0, '#8a5a32', 0, 0.5, 0, tr);
  const top = G(); top.position.set(0, 1.0, 0); tr.add(top); sph(0.42, M('#3fae4a', 0.7), 0, 0.3, 0, top); sph(0.3, M('#56c25e', 0.7), 0.22, 0.12, 0.1, top); sph(0.3, M('#329a3e', 0.7), -0.22, 0.15, -0.05, top);
  g.userData = { tr, top }; return g; }
function lung(col) { const g = G(); sph(0.3, M(col, 0.5), -0.2, 0, 0, g, 0.8, 1.15, 0.7); sph(0.3, M(col, 0.5), 0.2, 0, 0, g, 0.8, 1.15, 0.7); cyl(0.04, 0.04, 0.35, M('#e8a0b0', 0.5), 0, 0.42, 0, g); return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('cake', cake()); reg('cake2', cake());
  reg('desk2', (() => { const d = G(); rbox(1.2, 0.06, 0.7, 0.02, '#e3b877', 0, 0.74, 0, d); for (const [x, z] of [[-0.54, -0.28], [0.54, -0.28], [-0.54, 0.28], [0.54, 0.28]]) cyl(0.025, 0.025, 0.72, '#9aa3ad', x, 0.36, z, d); return d; })());
  // wind streaks: unit length along +x
  { const g = G(); g.userData.items = []; for (let i = 0; i < 26; i++) { const p = G(); const c = caps(0.016, 1, WIND, 0, 0, 0, p); c.rotation.z = Math.PI / 2; c.castShadow = false; g.add(p); g.userData.items.push(p); } reg('wind', g); }
  for (const n of ['tr1', 'tr2', 'tr3']) reg(n, tree());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 16; i++) g.userData.items.push(sph(0.06, M(i % 2 ? '#3fae4a' : '#f2c14e', 0.7), 0, 0, 0, g, 1, 0.3, 1)); reg('leaves', g); }
  reg('lungs', lung('#ff9ab0'));
  // shock ring: 28 beads in a circle (radius 1, in the YZ plane facing +x)
  { const g = G(); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; sph(0.06, WIND, 0, Math.cos(a), Math.sin(a), g); } reg('ring', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) g.userData.items.push(sph(0.16, M('#ffffff', 0.9), 0, 0, 0, g)); reg('puffs', g); }
}
const PROPS = ['cake', 'cake2', 'desk2', 'wind', 'tr1', 'tr2', 'tr3', 'leaves', 'lungs', 'ring', 'puffs'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const mouth = (s) => facePt(s, 0, -0.2, 0.42);
const blowFace = (u, o = 0.45) => u.face({ lid: 0.35, brow: 0.2, look: [0.4, 0], mouth: 'o', open: o });
// wind from point o toward +x: n streaks, speed sp (units/s), spread r, reach L
function wind(s, lt, o, n = 14, sp = 6, r = 0.25, L = 3.5, len = 0.5) { const g = s.P.wind; g.visible = true;
  g.userData.items.forEach((p, i) => { p.visible = i < n; if (i >= n) return; const f = ((lt * sp / L) + i * 0.379) % 1; const a = i * 2.39;
    const rr = r * (0.3 + 0.7 * ((i * 7) % 10) / 10) * (0.5 + f);
    p.position.set(o.x + 0.15 + f * L, o.y + Math.cos(a) * rr, o.z + Math.sin(a) * rr); p.scale.set(len * (0.6 + 0.4 * Math.sin(Math.PI * f)), 1, 1); }); }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0, dir = V(0, 0, 0.6)) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + (Math.cos(a) * 1.1 * sp + dir.x) * e, o.y + (1.2 * e - 0.6 * e * e) * sp + 0.1, o.z + (Math.sin(a) * 0.8 * sp + dir.z) * e);
    it.scale.setScalar(0.16 * (0.6 + e * 1.4)); }); }
function cakeOnDesk(s, x, z, sc = 0.36, flame = true) { const c = s.P.cake; c.visible = true; c.scale.setScalar(sc); c.position.set(x, 0.77, z); c.rotation.set(0, 0, 0); c.userData.flame(flame); return c; }
function smallIn(s, u, side, p, flame = true, name = 'cake2') { u.reach(side, p); u.hand(side, 'pa'); const b = s.P[name]; b.visible = true; b.scale.setScalar(0.28); b.rotation.set(0, s.hero.rotation.y, 0);
  b.position.set(p.x, p.y - 0.04, p.z + 0.06); b.userData.flame(flame); return b; }

// cold-open event (replayed in "b4"): one big "fuu" -> candles out, friend + cake blown into the sky
function blast(lt, s, t0) {
  const d = s.P.desk2; d.visible = true; d.position.set(0.1, 0, 0.3);
  const u = heroAt(s, -0.7, 0, 0.45, 0.5); const on = lt >= t0;
  if (!on) { u.body.rotation.x = -0.12 * k(lt, 0, t0); u.arm('L', 0.4, 0.3, 0.3); u.arm('R', 0.4, 0.3, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
    u.face({ lid: 0.1, brow: 0.3, look: [0.5, -0.3], mouth: 'o', open: 0.2 }); }
  else { u.body.rotation.x = 0.12; u.arm('L', 0.9, 0.9, 0.3); u.arm('R', 0.9, 0.9, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); blowFace(u, 0.55);
    if (lt < t0 + 1.3) wind(s, lt, mouth(s), 22, 14, 0.35, 4.2, 0.9); }
  const fe = k(lt, t0 + 0.08, t0 + 1.3);
  const c = cakeOnDesk(s, 0.15 + 3.0 * fe, 0.3, 0.36, !on); c.position.y = 0.77 + 7 * fe * fe + 2.2 * fe; c.rotation.set(fe * 4, 0, -fe * 6);
  if (on) burstItems(s.P.puffs, lt, t0 + 0.05, V(0.3, 0.9, 0.3), 0.8, 0.9, V(1.8, 0, 0.2));
  const w = s.hero2; w.visible = true; const v = w.userData; const fw = k(lt, t0 + 0.12, t0 + 1.4);
  w.position.set(0.8 + 3.2 * fw, 7.5 * fw * fw + 2.4 * fw, 0.2); w.rotation.set(0, -0.6, -fw * 7);
  v.arm('L', on ? 2.6 : 0.4, 0.5, 0.3); v.arm('R', on ? 2.6 : 0.4, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
  v.face(on ? { lid: 0, brow: -1, browY: 1, look: [-0.3, 0.5], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.5, look: [-0.6, -0.2], mouth: 'smile' });
  return u;
}

const plan = [
  // 0) cold open: "fuu" on the birthday cake -> friend and cake fly to the sky -> push in, smug hero "…消えた♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.0, 2.2, 8.0], p1: [-0.5, 1.45, 3.9], l0: [0.0, 1.5, 0], l1: [-0.7, 1.4, 0.45], hold: 1.5, dur: 2.2 },
    shake: [[0.25, 0.08, 0.5], [0.6, 0.04, 0.4]], lines: [[0.25, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -13], [0.25, 'whoosh_gust', -9], [0.3, 'impact_doon', -11], [0.7, 'whoosh_swing', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: 'フーーーッ!!', x: 560, y: 1300, rot: -6, color: YEL, size: 88, dur: 0.8 },
      { t: 0.8, text: 'ヒューン!', x: 780, y: 560, rot: 8, color: '#ffffff', size: 72, dur: 0.8 },
      { t: 2.2, text: '…消えた♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { const u = blast(lt, s, 0.25);
      if (lt > 1.6) { s.hero.rotation.y = 0.2; u.body.rotation.x = 0; u.arm('R', 2.3, 0.3, 0.9); u.hand('R', 'gu'); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki');
        u.face({ lid: 0.65, brow: 0.7, look: [0, 0], mouth: 'smile' }); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffc8a8', '#fff4ec', '#e2463c'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.6, 'comic_boyon', -12]],
    stamps: [{ t: 2.6, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); smallIn(s, u, 'R', facePt(s, 0.18, -0.55, 0.5), true);
      u.arm('L', lt > 2.6 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.6 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.3, -0.4], mouth: 'smile' }); } },
  // 2) 1st: 5 m/s, candles out
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['息', '秒速5m'],
    cam: { p0: [0.1, 1.5, 4.3], p1: [0.1, 1.45, 4.0], l0: [0.1, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_swing', -15], [1.9, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '秒速[5m]', y: 450, size: 88, border: CY, sub: '1回目の息の速さ（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.9; return lt > t0 ? [{ t: t0, text: 'ろうそく フッ', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.3, 0.45); const p = facePt(s, 0.05, -0.5, 0.62); smallIn(s, u, 'R', p, lt < 1.1);
      u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa');
      if (lt > 0.9 && lt < 1.6) { blowFace(u, 0.35); wind(s, lt, mouth(s), 6, 3, 0.08, 0.9, 0.25); }
      else u.face(lt > 1.6 ? { lid: 0.4, brow: 0.6, look: [0.5, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.4, -0.4], mouth: 'smile' }); } },
  // 3) 3rd: 20 m/s, friend can't walk forward
  { sc: 'st', say: ['b3'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#3f8fd8'], show: [], hud: ['息', '秒速20m'], hero2: true,
    note: '気象庁：15m/s以上で風に向かって歩けない',
    cam: { p0: [0.0, 1.7, 6.3], p1: [0.0, 1.65, 5.9], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_gust', -13], [2.2, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '秒速[20m]', y: 450, size: 88, border: CY, sub: '5m×2×2（試算）' }] : []; },
    act(lt, s) { const u = heroAt(s, -0.75, 0, 0.3, 0.5); u.body.rotation.x = 0.06; u.arm('L', 0.7, 0.8, 0.3); u.arm('R', 0.7, 0.8, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); blowFace(u, 0.45);
      wind(s, lt, mouth(s), 14, 8, 0.3, 2.6, 0.55);
      const w = s.hero2; w.visible = true; const v = w.userData; w.position.set(0.85 + 0.05 * Math.sin(lt * 9), 0, 0.2); w.rotation.set(0, -0.6, 0); v.body.rotation.x = 0.3;
      v.arm('L', 1.4 + 0.2 * Math.sin(lt * 7), 0.9, 0.5); v.arm('R', 1.4 + 0.2 * Math.cos(lt * 7), 0.9, 0.5); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face({ lid: 0.7, brow: -1, browY: 1, look: [-0.4, 0], mouth: 'flat' }); } },
  // 4) 4th: 40 m/s, people fly (replay of the cold open)
  { sc: 'st', say: ['b4'], pre: 0.12, pal: ['#ffd0a8', '#fff3ea', '#e2463c'], show: [], hud: ['息', '秒速40m'], hudColor: YEL, hero2: true,
    cam: { p0: [0.0, 2.2, 8.0], p1: [0.0, 2.1, 7.5], l0: [0.0, 1.5, 0] },
    shake: [[1.2, 0.06, 0.5]], lines: [[1.2, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.2, 'whoosh_gust', -11], [1.6, 'whoosh_swing', -13], [2.6, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '秒速[40m]', y: 450, size: 88, border: RED, sub: '押す力670N＞体重の590N（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b4 + 2.6; return lt > t0 ? [{ t: t0, text: '人が飛ぶ', x: 540, y: 1450, h: 110, bg: YEL }] : []; },
    stamps: [{ t: 1.2, text: 'フーーッ!', x: 300, y: 1050, rot: -8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { blast(lt, s, 1.2); } },
  // 5) 5th: 80 m/s, 1.5x a violent typhoon
  { sc: 'st', say: ['b5'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#2cb5a0'], show: [], hud: ['息', '秒速80m'], hudColor: YEL,
    note: '気象庁：猛烈な台風＝最大風速54m/s以上',
    cam: { p0: [0.1, 1.9, 6.4], p1: [0.1, 1.85, 6.0], l0: [0.1, 1.35, -0.5] },
    shake: [[0.9, 0.03, 2.5]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_gust', -11], [2.0, 'whoosh_gust', -13], [3.0, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '秒速[80m]', y: 450, size: 88, border: RED, sub: '5m×2⁴（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b5 + 2.9; return lt > t0 ? [{ t: t0, text: '猛烈な台風の1.5倍', x: 540, y: 620, h: 100, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.55, 0, 0.6, 0.55); u.body.rotation.x = 0.1; u.arm('L', 0.8, 0.9, 0.3); u.arm('R', 0.8, 0.9, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      const on = lt > 0.9; if (on) { blowFace(u, 0.6); wind(s, lt, mouth(s), 26, 18, 0.6, 5.0, 1.0); } else u.face({ lid: 0.1, brow: 0.3, look: [0.5, 0], mouth: 'o', open: 0.2 });
      [['tr1', 0.5, -2.2], ['tr2', 1.5, -1.5], ['tr3', 2.4, -2.6]].forEach(([n, x, z], i) => { const t = s.P[n]; t.visible = true; t.position.set(x, 0, z); t.scale.setScalar(0.9);
        t.userData.tr.rotation.z = on ? -0.45 - 0.08 * Math.sin(lt * 11 + i) : 0; t.userData.top.scale.set(on ? 1.25 : 1, on ? 0.8 : 1, 1); });
      if (on) { const g = s.P.leaves; g.visible = true; g.userData.items.forEach((it, i) => { const f = ((lt - 0.9) * 0.9 + i * 0.13) % 1; it.position.set(0.3 + f * 5.5, 1.2 + 1.5 * f + 0.4 * Math.sin(i), -1 + (i % 4) * 0.4); it.rotation.set(lt * 8 + i, lt * 5, 0); it.scale.set(0.09, 0.03, 0.09); }); } } },
  // 6) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 7) 7th: lungs empty in 0.06 s
  { sc: 'st', say: ['hai'], pre: 0.12, pal: ['#ffd0dc', '#fff0f4', '#ff5a4f'], show: [], hud: ['肺の空気', '0.06秒'], hudColor: RED,
    cam: { p0: [0.05, 1.55, 4.9], p1: [0.05, 1.5, 4.5], l0: [0.05, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_gust', -12], [1.2, 'comic_fall', -12], [2.6, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[0.06秒]で空っぽ', y: 450, size: 76, border: RED, sub: '肺4L÷(口2cm²×秒速320m)（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.hai + 0.8; return lt > t0 ? [{ t: t0, text: '秒速320m＝音速の94%', x: 540, y: 1450, h: 84, bg: YEL }] : []; },
    act(lt, s) { const e = ease(k(lt, 1.0, 1.25)); const u = heroAt(s, -0.45, 0, 0.3, 0.35);
      const L = s.P.lungs; L.visible = true; L.position.set(0.6, 1.35, 0.4); L.scale.setScalar(1.5 * Math.max(0.12, 1 - 0.88 * e)); L.rotation.set(0, -0.2, 0);
      if (lt > 1.0 && lt < 1.3) { blowFace(u, 0.7); wind(s, lt, mouth(s), 20, 20, 0.3, 3.0, 1.0); }
      u.body.scale.set(1 - 0.22 * e, 1 - 0.08 * e, 1 - 0.22 * e); u.arm('L', 0.3 + 0.2 * e, 0.3, 0.2); u.arm('R', 0.3 + 0.2 * e, 0.3, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.3 ? { lid: 0.6, brow: -1, browY: 1, look: [0.2 * Math.sin(lt * 6), 0.1], mouth: 'o', open: 0.2 } : { lid: 0, brow: 0.2, look: [0.5, 0], mouth: 'o', open: 0.3 });
      u.head.rotation.z = lt > 1.3 ? 0.1 * Math.sin(lt * 5) : 0; } },
  // 8) 8th: supersonic -> shock wave
  { sc: 'st', say: ['b8'], pre: 0.12, pal: ['#d8c8ff', '#f5f0ff', '#7a4cff'], show: [], hud: ['息', '音速の1.9倍'], hudColor: RED,
    cam: { p0: [0.1, 1.9, 6.0], p1: [0.1, 1.85, 5.6], l0: [0.1, 1.4, 0] },
    shake: [[1.5, 0.08, 0.6]], lines: [[1.5, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [1.5, 'impact_doon', -9], [1.55, 'crack_rock', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '秒速[640m]', y: 450, size: 88, border: RED, sub: '音速340mの1.9倍（試算）' }] : []; },
    stamps: [{ t: 1.5, text: 'ドーン!!', x: 760, y: 1120, rot: 8, color: RED, size: 84, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.7, 0, 0.3, 0.5); const on = lt > 1.5;
      u.body.rotation.x = on ? -0.15 : 0.05; u.arm('L', on ? 2.6 : 0.8, 0.6, 0.3); u.arm('R', on ? 2.6 : 0.8, 0.6, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      if (on) { u.face({ lid: 0, brow: -1, browY: 1, look: [0.5, 0.3], mouth: 'o', open: 1 }); const m = mouth(s); const e = k(lt, 1.5, 2.4);
        const r = s.P.ring; r.visible = e < 1; r.position.set(m.x + 0.4 + 2.5 * e, m.y, m.z); r.scale.setScalar(0.3 + 2.2 * e); r.rotation.set(0, 0, 0);
        wind(s, lt, m, 22, 24, 0.4, 4.5, 1.2); }
      else blowFace(u, 0.3); } },
  // 9) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#3f8fd8'], show: [], hud: ['ケーキ', '一緒に飛ぶ'], hudColor: RED,
    cam: { p0: [0.0, 2.0, 6.2], p1: [0.0, 1.95, 5.8], l0: [0.0, 1.4, -0.1] },
    sfx: [[0.3, 'text_pa', -10], [0.7, 'whoosh_swing', -13], [1.0, 'end_kira', -13], [2.4, 'whoosh_gust', -11], [2.8, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.2; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：何本でも一瞬', x: 540, y: 470, h: 84, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：ケーキも飛ぶ', x: 540, y: 600, h: 84, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 2.5, text: 'あぁ〜っ!!', x: 800, y: 1150, rot: 8, color: RED, size: 70, dur: 1.0 }],
    act(lt, s) { const d = s.P.desk2; d.visible = true; d.position.set(0.2, 0, 0.3);
      const fe = k(lt, 2.4, 3.4); const c = cakeOnDesk(s, 0.3 + 3.2 * fe, 0.3, 0.42, lt < 0.75); c.position.y = 0.77 + 5 * fe * fe + 1.8 * fe; c.rotation.set(fe * 3, 0, -fe * 5);
      const u = heroAt(s, -0.7, 0, 0.45, 0.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      if ((lt > 0.6 && lt < 0.9) || (lt > 2.3 && lt < 2.9)) { u.body.rotation.x = 0.1; u.arm('L', 0.6, 0.8, 0.3); u.arm('R', 0.6, 0.8, 0.3); blowFace(u, lt > 2 ? 0.6 : 0.35);
        wind(s, lt, mouth(s), lt > 2 ? 22 : 10, lt > 2 ? 16 : 5, lt > 2 ? 0.4 : 0.15, lt > 2 ? 4 : 1.3, lt > 2 ? 1.0 : 0.3); }
      else if (lt > 2.9) { u.arm('L', 2.6, 0.5, 0.2); u.arm('R', 2.6, 0.5, 0.2); u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.6], mouth: 'o', open: 1 }); }
      else { u.arm('R', 2.3, 0.3, 0.9); u.hand('R', 'gu'); u.arm('L', 0.4, 0.3, 0.2); u.face({ lid: 0.5, brow: 0.7, look: [0.3, 0], mouth: 'smile' }); } } },
  // 10) never invited to birthday parties
  { sc: 'st', say: ['party'], pre: 0.12, pal: ['#b8c8ff', '#eef1ff', '#3f8fd8'], show: [], hud: ['誕生日会', '出入り禁止'], hudColor: RED, hero2: true,
    cam: { p0: [0.05, 1.6, 5.6], p1: [0.05, 1.55, 5.2], l0: [0.05, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_stupid', -12], [1.8, 'comic_fall', -13]],
    stamps: [{ t: 1.2, text: 'ダメ!', x: 790, y: 1000, rot: 8, color: RED, size: 70, dur: 1.2 }, { t: 1.6, text: 'しょぼん…', x: 300, y: 1250, rot: -6, color: '#ffffff', size: 58, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.62, 0, 0.35, 0.3); smallIn(s, u, 'R', facePt(s, 0.15, -0.6, 0.45), false);
      u.arm('L', 0.3, 0.3, 0.2); u.hand('L', 'pa'); u.face({ lid: 0.6, brow: -1, browY: 1, look: [0.5, -0.2], mouth: 'flat' }); u.head.rotation.z = -0.1;
      const w = s.hero2; w.visible = true; w.position.set(0.75, 0, 0.0); w.rotation.set(0, -0.5, 0); const v = w.userData;
      v.arm('R', lt > 1.1 ? 1.6 : 0.4, 1.0, 0.2); v.hand('R', 'pa'); v.arm('L', 1.2, 0.8, 1.4); v.hand('L', 'gu');
      v.face(lt > 1.1 ? { lid: 0.4, brow: -1, browY: 1, look: [-0.5, 0], mouth: 'flat' } : { lid: 0.2, brow: 0.3, look: [-0.5, 0], mouth: 'o', open: 0.4 }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); smallIn(s, u, 'R', facePt(s, 0.2, -0.6, 0.45), true);
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  for (const n of ['wind', 'leaves', 'puffs']) s.P[n].userData.items.forEach(it => { it.visible = true; });
  for (const n of ['cake', 'cake2']) s.P[n].userData.flame(true);
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[ろうそくを吹く息]が', '1回ごとに[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['息', '×2ずつ'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
