// ep129_kushami2x (pop / arm A1 体の動作が倍々): もしもくしゃみが1回ごとに2倍強くなったら？
// 型は sp_geppu2x / ep124。台本・数字・小道具は自作。インフル・風邪の季節の“くしゃみ”を入り口に。
// 前提（試算）: 1回目 秒速15m（仮定：実験例は時速50〜60km台）、1回ごとに×2 → 30/60/120/240/480 m/s
//   人を押す力 F = 1/2×1.2×v²×0.7m²（体の前の面積・仮定）→ 60m/s で 1512N ＞ 体重60kg の 588N（人が飛ぶ）
//   120m/s＝時速432km（新幹線の最高 時速320kmの1.35倍）／240m/s＝時速864km（旅客機 約900km）／480m/s＝音速340mの1.4倍
//   マスク 150cm²（仮定）: 1/2×1.2×480²×0.015 = 2074N ≈ 212kg重
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep129_kushami2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#bfe6ff', '#f2faff', '#e2463c'];
const WIND = basic('#ffffff'), WHT = M('#ffffff', 0.85);

function tissueBox() { const g = G(); rbox(0.34, 0.14, 0.18, 0.02, M('#5aa9ff', 0.5), 0, 0.07, 0, g); rbox(0.2, 0.015, 0.05, 0.006, M('#2c6fc0', 0.5), 0, 0.142, 0, g);
  const t = rbox(0.12, 0.1, 0.01, 0.004, WHT, 0, 0.19, 0, g); t.rotation.z = 0.15; return g; }
function xtree() { const g = G(); cyl(0.07, 0.08, 0.3, '#8a5a32', 0, 0.15, 0, g);
  [[0.55, 0.6, 0.55], [0.45, 0.55, 0.95], [0.32, 0.45, 1.3]].forEach(([r, h, y]) => cyl(0.0, r, h, M('#2f9e48', 0.7), 0, y, 0, g));
  sph(0.09, M('#ffd23a', 0.3), 0, 1.58, 0, g); for (let i = 0; i < 9; i++) { const a = i * 2.2, y = 0.5 + (i % 3) * 0.33, r = 0.42 - (i % 3) * 0.12; sph(0.05, M(i % 2 ? '#e8283a' : '#ffd23a', 0.3), Math.cos(a) * r, y, Math.sin(a) * r, g); }
  return g; }
function plane() { const g = G(); const b = caps(0.16, 1.4, M('#f4f6fa', 0.4), 0, 0, 0, g); b.rotation.z = Math.PI / 2;
  rbox(0.5, 0.03, 1.9, 0.02, M('#dfe4ec', 0.4), 0.05, -0.02, 0, g); rbox(0.25, 0.4, 0.03, 0.02, M('#3f8fd8', 0.4), -0.78, 0.22, 0, g);
  rbox(0.2, 0.03, 0.6, 0.01, M('#dfe4ec', 0.4), -0.78, 0.02, 0, g); for (let i = 0; i < 6; i++) sph(0.035, M('#3f8fd8', 0.3), 0.55 - i * 0.2, 0.06, 0.15, g); return g; }
function mask() { const g = G(); rbox(0.36, 0.2, 0.05, 0.03, WHT, 0, 0, 0, g); for (const sx of [-1, 1]) { const s = cyl(0.006, 0.006, 0.26, M('#e8eef4', 0.8), sx * 0.2, 0.03, -0.12, g); s.rotation.x = Math.PI / 2; } return g; }
function seat() { const g = G(); rbox(2.6, 0.14, 0.55, 0.05, M('#3a6fd0', 0.7), 0, 0.46, 0, g); rbox(2.6, 0.6, 0.12, 0.05, M('#3a6fd0', 0.7), 0, 0.82, -0.24, g);
  rbox(2.7, 0.06, 0.6, 0.02, M('#b8c0cc', 0.4), 0, 0.36, 0, g); for (const x of [-1.25, 1.25]) cyl(0.03, 0.03, 0.36, M('#9aa3ad', 0.4), x, 0.18, 0, g);
  for (const x of [-0.85, 0, 0.85]) { const r = G(); r.position.set(x, 2.25, 0.35); g.add(r); cyl(0.012, 0.012, 0.3, M('#e8eef4', 0.6), 0, 0, 0, r); const t = G(); t.position.y = -0.2; r.add(t); const o = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 8, 20), M('#ffffff', 0.5)); t.add(o); }
  return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('tbox', tissueBox()); reg('tbox2', tissueBox()); reg('xtree', xtree()); reg('plane', plane()); reg('mask', mask()); reg('seat', seat());
  reg('desk2', (() => { const d = G(); rbox(1.2, 0.06, 0.7, 0.02, '#e3b877', 0, 0.74, 0, d); for (const [x, z] of [[-0.54, -0.28], [0.54, -0.28], [-0.54, 0.28], [0.54, 0.28]]) cyl(0.025, 0.025, 0.72, '#9aa3ad', x, 0.36, z, d); return d; })());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 26; i++) { const p = G(); const c = caps(0.016, 1, WIND, 0, 0, 0, p); c.rotation.z = Math.PI / 2; c.castShadow = false; g.add(p); g.userData.items.push(p); } reg('wind', g); }
  for (const n of ['tr1', 'tr2', 'tr3']) reg(n, (() => { const g = G(); const tr = G(); g.add(tr); cyl(0.07, 0.1, 1.0, '#8a5a32', 0, 0.5, 0, tr);
    const top = G(); top.position.set(0, 1.0, 0); tr.add(top); sph(0.42, M('#3fae4a', 0.7), 0, 0.3, 0, top); sph(0.3, M('#56c25e', 0.7), 0.22, 0.12, 0.1, top); sph(0.3, M('#329a3e', 0.7), -0.22, 0.15, -0.05, top);
    g.userData = { tr, top }; return g; })());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 16; i++) g.userData.items.push(sph(0.06, M(i % 2 ? '#3fae4a' : '#f2c14e', 0.7), 0, 0, 0, g, 1, 0.3, 1)); reg('leaves', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) g.userData.items.push(rbox(0.12, 0.1, 0.01, 0.004, WHT, 0, 0, 0, g)); reg('tissues', g); }
  { const g = G(); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; sph(0.06, WIND, 0, Math.cos(a), Math.sin(a), g); } reg('ring', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) g.userData.items.push(sph(0.16, M('#ffffff', 0.9), 0, 0, 0, g)); reg('puffs', g); }
}
const PROPS = ['tbox', 'tbox2', 'xtree', 'plane', 'mask', 'seat', 'desk2', 'wind', 'tr1', 'tr2', 'tr3', 'leaves', 'tissues', 'ring', 'puffs'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const mouth = (s) => facePt(s, 0, -0.2, 0.42);
// "ハ…" (head back) then "クション!" (head forward, eyes shut)
const preFace = (u) => { u.head.rotation.x = -0.28; u.face({ lid: 0.75, brow: -0.6, browY: 1, look: [0, 0.4], mouth: 'o', open: 0.45 }); };
const sneezeFace = (u, o = 0.8) => { u.head.rotation.x = 0.3; u.face({ lid: 1, brow: 0.8, look: [0, -0.2], mouth: 'o', open: o }); };
function sneezePose(u, on, big = 1) { u.hand('L', 'pa'); u.hand('R', 'pa');
  if (on) { u.body.rotation.x = 0.16 * big; u.arm('L', 0.5, 1.0, 0.4); u.arm('R', 0.5, 1.0, 0.4); sneezeFace(u, 0.6 + 0.3 * Math.min(1, big)); }
  else { u.body.rotation.x = -0.1; u.arm('L', 0.6, 0.4, 1.2); u.arm('R', 0.6, 0.4, 1.2); preFace(u); } }
function wind(s, lt, o, n = 14, sp = 6, r = 0.25, L = 3.5, len = 0.5) { const g = s.P.wind; g.visible = true;
  g.userData.items.forEach((p, i) => { p.visible = i < n; if (i >= n) return; const f = ((lt * sp / L) + i * 0.379) % 1; const a = i * 2.39;
    const rr = r * (0.3 + 0.7 * ((i * 7) % 10) / 10) * (0.5 + f);
    p.position.set(o.x + 0.15 + f * L, o.y + Math.cos(a) * rr, o.z + Math.sin(a) * rr); p.scale.set(len * (0.6 + 0.4 * Math.sin(Math.PI * f)), 1, 1); }); }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0, dir = V(0, 0, 0.6), sz = 0.16) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + (Math.cos(a) * 1.1 * sp + dir.x) * e, o.y + (1.2 * e - 0.6 * e * e) * sp + 0.1, o.z + (Math.sin(a) * 0.8 * sp + dir.z) * e);
    it.rotation.set(e * 6 + i, e * 4, 0); it.scale.setScalar(sz * (0.6 + e * 1.4)); }); }
// spray of droplets (puffs) from the mouth toward +x
const spray = (s, lt, t0, sp = 0.8, life = 0.9, dx = 1.8) => burstItems(s.P.puffs, lt, t0, mouth(s), sp, life, V(dx, 0, 0.2), 0.07);

// cold-open event (replayed in "b3"): one big sneeze -> friend + Christmas tree + tissue box blown into the sky
function blast(lt, s, t0) {
  const d = s.P.desk2; d.visible = true; d.position.set(0.1, 0, -0.2);
  const u = heroAt(s, -0.75, 0, 0.45, 0.5); const on = lt >= t0;
  sneezePose(u, on); if (on && lt < t0 + 1.3) wind(s, lt, mouth(s), 22, 14, 0.35, 4.2, 0.9);
  if (on) spray(s, lt, t0, 0.9, 0.9, 2.2);
  const fb = k(lt, t0 + 0.06, t0 + 1.2); const b = s.P.tbox; b.visible = true; b.position.set(0.1 + 3.0 * fb, 0.77 + 6 * fb * fb + 2 * fb, -0.2); b.rotation.set(fb * 5, 0, -fb * 7);
  if (on) burstItems(s.P.tissues, lt, t0 + 0.06, V(0.1, 0.95, -0.2), 1.0, 1.1, V(2.6, 0, 0.1), 1.0);
  const ft = k(lt, t0 + 0.15, t0 + 1.5); const x = s.P.xtree; x.visible = true; x.position.set(1.7 + 3.0 * ft, 6 * ft * ft + 2.2 * ft, -0.9); x.rotation.set(0, 0, -ft * 5);
  const w = s.hero2; w.visible = true; const v = w.userData; const fw = k(lt, t0 + 0.1, t0 + 1.4);
  w.position.set(0.75 + 3.2 * fw, 7.5 * fw * fw + 2.4 * fw, 0.35); w.rotation.set(0, -0.6, -fw * 7);
  v.arm('L', on ? 2.6 : 0.4, 0.5, 0.3); v.arm('R', on ? 2.6 : 0.4, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
  v.face(on ? { lid: 0, brow: -1, browY: 1, look: [-0.3, 0.5], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.5, look: [-0.6, -0.2], mouth: 'smile' });
  return u;
}
function holdBox(s, u, side, p, name = 'tbox2') { u.reach(side, p); u.hand(side, 'pa'); const b = s.P[name]; b.visible = true; b.scale.setScalar(0.9);
  b.rotation.set(0, s.hero.rotation.y, 0); b.position.set(p.x, p.y - 0.1, p.z + 0.04); return b; }

const plan = [
  // 0) cold open: big sneeze -> friend, tree, tissue box fly -> push in, hero rubs nose "…ズズッ"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.2, 2.3, 8.2], p1: [-0.6, 1.45, 3.4], l0: [0.3, 1.5, 0], l1: [-0.75, 1.4, 0.45], hold: 1.5, dur: 2.2 },
    shake: [[0.2, 0.08, 0.5], [0.6, 0.04, 0.4]], lines: [[0.2, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -13], [0.2, 'whoosh_gust', -9], [0.22, 'impact_doon', -11], [0.7, 'whoosh_swing', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.2, text: 'ハックション!!', x: 540, y: 1300, rot: -6, color: YEL, size: 86, dur: 0.85 },
      { t: 0.8, text: 'ヒューン!', x: 790, y: 560, rot: 8, color: '#ffffff', size: 72, dur: 0.8 },
      { t: 2.2, text: '…ズズッ', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { const u = blast(lt, s, 0.2);
      if (lt > 1.6) { s.hero.rotation.y = 0.2; u.body.rotation.x = 0; u.head.rotation.x = 0; u.reach('R', facePt(s, 0.02, -0.1, 0.5)); u.hand('R', 'gu'); u.arm('L', 0.3, 0.3, 0.2); u.hand('L', 'pa');
        u.face({ lid: 0.6, brow: 0.7, look: [0.2, 0], mouth: 'smile' }); u.head.rotation.z = 0.12 * ease(k(lt, 2.0, 2.4)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.6, 'comic_boyon', -12]],
    stamps: [{ t: 2.6, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdBox(s, u, 'R', facePt(s, 0.28, -0.75, 0.42));
      u.arm('L', lt > 2.6 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      if (lt > 2.6) u.face({ lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 }); else if (lt > 1.2) preFace(u); else u.face({ lid: 0.4, brow: 0.6, look: [0.3, -0.4], mouth: 'smile' }); } },
  // 2) 1st: 15 m/s = car speed
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['くしゃみ', '秒速15m'],
    note: '実験例：くしゃみは時速50〜60km台',
    cam: { p0: [0.1, 1.5, 4.4], p1: [0.1, 1.45, 4.1], l0: [0.1, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_swing', -14], [1.9, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '秒速[15m]', y: 450, size: 88, border: CY, sub: '1回目の勢い（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.9; return lt > t0 ? [{ t: t0, text: '車と同じ 時速54km', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.3, 0, 0.3, 0.45); const on = lt > 1.0 && lt < 1.7;
      if (lt < 1.0) sneezePose(u, false); else if (on) { sneezePose(u, true, 0.5); wind(s, lt, mouth(s), 6, 3, 0.08, 1.0, 0.25); spray(s, lt, 1.0, 0.3, 0.7, 0.8); }
      else { u.arm('L', 0.4, 0.3, 0.2); u.reach('R', facePt(s, 0.02, -0.1, 0.5)); u.hand('R', 'gu'); u.hand('L', 'pa'); u.face({ lid: 0.4, brow: 0.6, look: [0.5, 0], mouth: 'smile' }); } } },
  // 3) 2nd: 30 m/s, tissue box flies
  { sc: 'st', say: ['b2'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#3f8fd8'], show: [], hud: ['くしゃみ', '秒速30m'],
    note: '気象庁：秒速30m以上は「猛烈な風」',
    cam: { p0: [0.0, 1.7, 5.4], p1: [0.0, 1.65, 5.0], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.1, 'whoosh_gust', -12], [1.3, 'whoosh_swing', -14], [2.4, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '秒速[30m]', y: 450, size: 88, border: CY, sub: '15m×2（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b2 + 2.3; return lt > t0 ? [{ t: t0, text: 'ティッシュ 箱ごと', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const d = s.P.desk2; d.visible = true; d.position.set(0.35, 0, 0.2); const u = heroAt(s, -0.75, 0, 0.4, 0.55); const t0 = 1.1, on = lt > t0;
      sneezePose(u, on, 0.8); if (on) { if (lt < t0 + 1.0) wind(s, lt, mouth(s), 14, 8, 0.25, 2.8, 0.55); spray(s, lt, t0, 0.5, 0.8, 1.4); }
      if (lt > t0 + 1.3) { u.head.rotation.x = 0; u.body.rotation.x = 0; u.arm('L', 2.5, 0.5, 0.2); u.arm('R', 2.5, 0.5, 0.2); u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.5], mouth: 'o', open: 0.8 }); }
      const fb = k(lt, t0 + 0.05, t0 + 1.3); const b = s.P.tbox; b.visible = true; b.position.set(0.35 + 2.6 * fb, 0.77 + 3 * fb * fb + 1.6 * fb, 0.2); b.rotation.set(fb * 4, 0.3, -fb * 6);
      if (on) burstItems(s.P.tissues, lt, t0 + 0.05, V(0.35, 0.95, 0.2), 0.7, 1.2, V(2.2, 0, 0.2), 1.1); } },
  // 4) 3rd: 60 m/s, people fly (replay of the cold open)
  { sc: 'st', say: ['b3'], pre: 0.12, pal: ['#ffd0a8', '#fff3ea', '#e2463c'], show: [], hud: ['くしゃみ', '秒速60m'], hudColor: YEL, hero2: true,
    note: '体の前の面積0.7m²・体重60kg（仮定）',
    cam: { p0: [0.2, 2.2, 8.0], p1: [0.2, 2.1, 7.5], l0: [0.3, 1.5, 0] },
    shake: [[1.2, 0.06, 0.5]], lines: [[1.2, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.2, 'whoosh_gust', -10], [1.25, 'impact_doon', -13], [1.6, 'whoosh_swing', -13], [2.6, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '秒速[60m]', y: 450, size: 88, border: RED, sub: '押す力1500N＞体重の590N（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b3 + 2.5; return lt > t0 ? [{ t: t0, text: '人が飛ぶ', x: 540, y: 1450, h: 110, bg: YEL }] : []; },
    stamps: [{ t: 1.2, text: 'ハックション!', x: 330, y: 1050, rot: -8, color: RED, size: 64, dur: 0.8 }],
    act(lt, s) { blast(lt, s, 1.2); } },
  // 5) 4th: 430 km/h, faster than shinkansen -> trees bend
  { sc: 'st', say: ['b4'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#2cb5a0'], show: [], hud: ['くしゃみ', '時速430km'], hudColor: YEL,
    note: '新幹線の最高速度は時速320km',
    cam: { p0: [0.1, 1.9, 6.4], p1: [0.1, 1.85, 6.0], l0: [0.1, 1.35, -0.5] },
    shake: [[0.9, 0.03, 2.2]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_gust', -11], [2.0, 'whoosh_gust', -13], [2.9, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '時速[430km]', y: 450, size: 88, border: RED, sub: '秒速120m＝15m×2³（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b4 + 2.6; return lt > t0 ? [{ t: t0, text: '新幹線の1.35倍', x: 540, y: 620, h: 100, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.55, 0, 0.6, 0.55); const on = lt > 0.9; sneezePose(u, on, 1);
      if (on) { wind(s, lt, mouth(s), 26, 18, 0.6, 5.0, 1.0); }
      [['tr1', 0.5, -2.2], ['tr2', 1.5, -1.5], ['tr3', 2.4, -2.6]].forEach(([n, x, z], i) => { const t = s.P[n]; t.visible = true; t.position.set(x, 0, z); t.scale.setScalar(0.9);
        t.userData.tr.rotation.z = on ? -0.45 - 0.08 * Math.sin(lt * 11 + i) : 0; t.userData.top.scale.set(on ? 1.25 : 1, on ? 0.8 : 1, 1); });
      if (on) { const g = s.P.leaves; g.visible = true; g.userData.items.forEach((it, i) => { const f = ((lt - 0.9) * 0.9 + i * 0.13) % 1; it.position.set(0.3 + f * 5.5, 1.2 + 1.5 * f + 0.4 * Math.sin(i), -1 + (i % 4) * 0.4); it.rotation.set(lt * 8 + i, lt * 5, 0); it.scale.set(0.09, 0.03, 0.09); }); } } },
  // 6) 5th: 860 km/h, side by side with a jet
  { sc: 'st', say: ['b5'], pre: 0.12, pal: ['#9fd6ff', '#e6f5ff', '#3f8fd8'], show: [], hud: ['くしゃみ', '時速860km'], hudColor: YEL,
    note: '旅客機の巡航は時速約900km',
    cam: { p0: [0.2, 1.9, 6.6], p1: [0.2, 1.85, 6.2], l0: [0.3, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_gust', -11], [1.0, 'whoosh_slide', -12], [2.6, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '時速[860km]', y: 450, size: 88, border: RED, sub: '秒速240m＝15m×2⁴（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b5 + 2.4; return lt > t0 ? [{ t: t0, text: '旅客機と同じ速さ', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.75, 0, 0.6, 0.6); const on = lt > 0.9; sneezePose(u, on, 1);
      const m = mouth(s); if (on) { wind(s, lt, m, 26, 22, 0.5, 5.5, 1.2); spray(s, lt, 0.9, 0.6, 1.0, 3.5); }
      const p = s.P.plane; p.visible = true; const e = k(lt, 0.9, 3.2); p.position.set(-0.6 + 2.8 * e, 2.25, -1.0); p.rotation.set(0.25, 0, 0.05); p.scale.setScalar(0.95); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) 6th: supersonic -> shock wave
  { sc: 'st', say: ['b6'], pre: 0.12, pal: ['#d8c8ff', '#f5f0ff', '#7a4cff'], show: [], hud: ['くしゃみ', '音速の1.4倍'], hudColor: RED,
    cam: { p0: [0.1, 1.9, 6.0], p1: [0.1, 1.85, 5.6], l0: [0.1, 1.4, 0] },
    shake: [[1.4, 0.08, 0.6]], lines: [[1.4, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [1.4, 'impact_doon', -9], [1.45, 'crack_rock', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '秒速[480m]', y: 450, size: 88, border: RED, sub: '音速340mの1.4倍（試算）' }] : []; },
    stamps: [{ t: 1.4, text: 'ドーン!!', x: 760, y: 1120, rot: 8, color: RED, size: 84, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.7, 0, 0.3, 0.5); const on = lt > 1.4; sneezePose(u, on, 1.2);
      if (on) { const m = mouth(s); const e = k(lt, 1.4, 2.3);
        const r = s.P.ring; r.visible = e < 1; r.position.set(m.x + 0.4 + 2.5 * e, m.y, m.z); r.scale.setScalar(0.3 + 2.2 * e); r.rotation.set(0, 0, 0);
        wind(s, lt, m, 22, 24, 0.4, 4.5, 1.2); }
      if (lt > 2.4) { u.head.rotation.x = 0; u.body.rotation.x = -0.1; u.arm('L', 2.6, 0.6, 0.3); u.arm('R', 2.6, 0.6, 0.3); u.face({ lid: 0, brow: -1, browY: 1, look: [0.5, 0.3], mouth: 'o', open: 1 }); } } },
  // 9) mask gets torn off
  { sc: 'st', say: ['mask'], pre: 0.12, pal: ['#ffd0dc', '#fff0f4', '#ff5a4f'], show: [], hud: ['マスク', '210kg分'], hudColor: RED,
    note: 'マスクの面積150cm²（仮定）',
    cam: { p0: [0.05, 1.55, 4.9], p1: [0.05, 1.5, 4.5], l0: [0.05, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'whoosh_gust', -11], [1.25, 'whoosh_swing', -12], [2.6, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[210kg]分の力', y: 450, size: 84, border: RED, sub: '½×空気1.2×480²×0.015m²（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.mask + 2.4; return lt > t0 ? [{ t: t0, text: 'マスク 一瞬でちぎれる', x: 540, y: 1450, h: 90, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.15, 0, 0.3, 0.4); const t0 = 1.2, on = lt > t0; sneezePose(u, on, 1);
      const mk = s.P.mask; mk.visible = true; const e = k(lt, t0, t0 + 1.0);
      const base = facePt(s, 0, -0.14, 0.4); mk.position.set(base.x + 3.0 * e, base.y + 1.2 * e, base.z + 0.3 * e); mk.rotation.set(s.hero.rotation.x + (on ? u.head.rotation.x : 0) + e * 4, s.hero.rotation.y, -e * 5);
      if (on) { wind(s, lt, mouth(s), 20, 20, 0.3, 3.0, 1.0); spray(s, lt, t0, 0.6, 0.9, 2.4); }
      if (lt > t0 + 1.2) { u.head.rotation.x = 0; u.body.rotation.x = 0; u.reach('R', facePt(s, 0.05, -0.18, 0.5)); u.hand('R', 'pa'); u.arm('L', 0.4, 0.3, 0.2);
        u.face({ lid: 0.3, brow: -1, browY: 1, look: [0.6, 0.1], mouth: 'flat' }); } } },
  // 10) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#3f8fd8'], show: [], hud: ['となり', '飛んでいく'], hudColor: RED, hero2: true,
    cam: { p0: [0.2, 2.1, 7.2], p1: [0.2, 2.0, 6.8], l0: [0.3, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_swing', -14], [1.1, 'end_kira', -13], [2.3, 'whoosh_gust', -10], [2.8, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.4, b = this.lt.goodbad + 2.2; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：鼻は一発スッキリ', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：となりが飛ぶ', x: 540, y: 600, h: 80, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 2.3, text: 'ハックション!', x: 300, y: 1100, rot: -8, color: RED, size: 62, dur: 0.8 }, { t: 2.8, text: 'あぁ〜っ!!', x: 800, y: 1150, rot: 8, color: RED, size: 66, dur: 1.0 }],
    act(lt, s) { if (lt >= 2.0) { const u = blast(lt, s, 2.3); s.P.xtree.visible = false; if (lt > 3.3) { u.head.rotation.x = 0; u.body.rotation.x = 0; u.arm('L', 2.6, 0.5, 0.2); u.arm('R', 2.6, 0.5, 0.2); u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.6], mouth: 'o', open: 1 }); } return; }
      const u = heroAt(s, -0.75, 0, 0.45, 0.4); const w = s.hero2; w.visible = true; w.position.set(0.75, 0, 0.35); w.rotation.set(0, -0.6, 0); const v = w.userData;
      v.arm('L', 0.4, 0.3, 0.2); v.arm('R', 0.4, 0.3, 0.2); v.face({ lid: 0.3, brow: 0.5, look: [-0.6, -0.2], mouth: 'smile' });
      u.arm('R', 2.3, 0.3, 0.9); u.hand('R', 'gu'); u.arm('L', 0.4, 0.3, 0.2); u.hand('L', 'pa'); u.face({ lid: 0.5, brow: 0.7, look: [0.3, 0], mouth: 'smile' });
      if (lt > 1.4) preFace(u); } },
  // 11) nobody sits next to him on the train
  { sc: 'st', say: ['train'], pre: 0.12, pal: ['#b8c8ff', '#eef1ff', '#3f8fd8'], show: [], hud: ['電車', 'となり空席'], hudColor: RED, hero2: true,
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.2, 0] },
    sfx: [[0.0, 'train_door', -14], [0.3, 'text_pa', -10], [1.3, 'comic_stupid', -12], [1.9, 'comic_fall', -13]],
    stamps: [{ t: 1.3, text: 'サーッ…', x: 790, y: 1000, rot: 8, color: '#ffffff', size: 66, dur: 1.2 }, { t: 1.8, text: 'ぽつん…', x: 300, y: 1250, rot: -6, color: '#ffffff', size: 58, dur: 1.0 }],
    act(lt, s) { const se = s.P.seat; se.visible = true; se.position.set(0.1, 0, -0.55);
      const u = heroAt(s, -0.25, 0, 0.15, 0.1); u.arm('L', 0.3, 0.3, 0.2); u.hand('L', 'pa'); holdBox(s, u, 'R', facePt(s, 0.28, -0.75, 0.42));
      u.face({ lid: 0.6, brow: -1, browY: 1, look: [0.5, -0.2], mouth: 'flat' }); u.head.rotation.z = -0.1;
      const w = s.hero2; w.visible = true; const e = ease(k(lt, 0.9, 1.8)); w.position.set(0.9 + 1.1 * e, 0, 0.3); w.rotation.set(0, -0.5 + 1.2 * e, 0); const v = w.userData;
      v.body.rotation.x = -0.15 * e; v.arm('L', 1.6, 0.8, 0.3); v.arm('R', 1.6, 0.8, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face({ lid: 0, brow: -1, browY: 1, look: [-0.5, 0], mouth: 'o', open: 0.6 }); } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.2, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 0.9; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1080, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1080, h: 104, bg: '#ffffff' },
      { t: t0 + 0.7, text: 'コメントで教えて', x: 540, y: 1410, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.1, text: '明日も試算するよ', x: 540, y: 1495, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdBox(s, u, 'R', facePt(s, 0.28, -0.75, 0.42));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  for (const n of ['wind', 'leaves', 'puffs', 'tissues']) s.P[n].userData.items.forEach(it => { it.visible = true; });
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[くしゃみ]が', '1回ごとに[2倍]強くなったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['くしゃみ', '×2ずつ'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
