// ep162_shimenawa100x (pop / arm C 身近な物が一発で巨大化): もしもしめ縄（しめ飾り）が一発で100倍の大きさになったら？
// 型は sp_geppu2x / ep160。台本・数字・小道具は自作。
// 前提（試算・仮定）: 玄関用しめ飾り 高さ45cm・幅30cm・200g、縄の太さ3cm（仮定。通販の家庭用は30〜100cm）
//   長さ×100：高さ45m（1階3m→15階）、重さ×100万＝200t、出雲大社 神楽殿の大しめ縄 5.2t（国土交通省 観光庁多言語解説文DB）→38.5本
//   太さ3cm→3m。稲わら 5t/ha（仮定）→40ha＝東京ドーム4.7ha×8.5個
//   風：0.5×1.2kg/m³×(10m/s)²×Cd1.2×(30m×45m×すき間50%＝675㎡)＝48,600N≒5.0t重
//   木造2階建ての家30t（仮定）→6.7軒。稲わら15MJ/kg（仮定）×200t＝300万MJ＝83.3万kWh÷1世帯1日11.4kWh（仮定）＝7.3万世帯。10tトラック→20台
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep162_shimenawa100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#d9f0ff', '#f4fbff', '#2f86d6'];
const SKIN = '#ffd3ad';
const STRAW = M('#e8c66a', 0.7), STRAWD = M('#b98f3a', 0.75), PAPER = M('#ffffff', 0.7), ORA = M('#ff8a1e', 0.45), LEAF = M('#3f9a3a', 0.55),
  URA = M('#5fb35a', 0.6), REDP = M('#e0453a', 0.6), FIELD = M('#8fd06a', 0.75), FIRE = M('#ff7a1a', 0.3), FIRE2 = M('#ffd23a', 0.3);

// shimenawa (shime-kazari): origin at the bottom, total height 1.0, width ~0.7. tassels in userData.fusa (pivot on the rope).
function shimenawa() { const g = G();
  sph(0.2, URA, -0.15, 0.93, -0.07, g, 1, 0.42, 0.2); sph(0.2, URA, 0.15, 0.93, -0.07, g, 1, 0.42, 0.2);
  const r = caps(0.075, 0.5, STRAW, 0, 0.8, 0, g); r.rotation.z = Math.PI / 2;
  for (let i = 0; i < 6; i++) { const b = rbox(0.025, 0.165, 0.165, 0.01, STRAWD, -0.225 + i * 0.09, 0.8, 0, g); b.rotation.z = 0.5; }
  const fusa = G(); fusa.position.set(0, 0.78, 0); g.add(fusa);
  for (let i = 0; i < 7; i++) { const L = 0.56 - Math.abs(i - 3) * 0.08; caps(0.024, L, i % 2 ? STRAWD : STRAW, -0.21 + i * 0.07, -L / 2 - 0.04, 0.0, fusa); }
  for (const sx of [-1, 1]) for (let j = 0; j < 3; j++) rbox(0.075, 0.075, 0.01, 0.004, PAPER, sx * (0.28 + (j % 2) * 0.035), 0.69 - j * 0.08, 0.04, g);
  rbox(0.18, 0.05, 0.012, 0.01, REDP, 0, 0.69, 0.09, g);
  sph(0.1, ORA, 0, 0.81, 0.1, g, 1, 0.92, 1); sph(0.04, LEAF, 0.03, 0.9, 0.1, g, 1.4, 0.4, 0.8);
  g.userData.fusa = fusa; return g; }
function house() { const g = G(); rbox(1.4, 1.0, 1.1, 0.04, '#f3e2c4', 0, 0.5, 0, g); const rf = cyl(0.02, 1.02, 0.55, '#c0503a', 0, 1.27, 0, g); rf.scale.set(1, 1, 0.8);
  g.userData.door = rbox(0.36, 0.66, 0.04, 0.02, '#8a5a32', 0, 0.33, 0.56, g); rbox(0.3, 0.22, 0.02, 0.02, '#cfe9ff', 0.45, 0.62, 0.56, g); return g; }
function door() { const g = G(); rbox(0.36, 0.66, 0.04, 0.02, '#8a5a32', 0, 0, 0, g); sph(0.025, '#ffd23a', 0.12, 0, 0.03, g); return g; }
function bldg() { const g = G(); rbox(1.6, 6.0, 1.3, 0.05, '#9fb3c8', 0, 3.0, 0, g);
  for (let r = 0; r < 15; r++) for (let c = 0; c < 3; c++) rbox(0.3, 0.2, 0.02, 0.02, '#e8f4ff', -0.48 + c * 0.48, 0.22 + r * 0.4, 0.66, g); return g; }
function oshime() { const g = G(); const c = caps(0.12, 0.5, STRAW, 0, 0, 0, g); c.rotation.z = Math.PI / 2; for (let i = 0; i < 3; i++) caps(0.035, 0.1, STRAWD, -0.2 + i * 0.2, -0.17, 0, g); return g; }
function izumo() { const g = G(); for (let i = 0; i < 38; i++) { const o = oshime(); o.position.set((i % 8) * 0.5, 0.3 + Math.floor(i / 8) * 0.46, -Math.floor(i / 8) * 0.08); o.scale.setScalar(0.75); g.add(o); } return g; }
function bigRope() { const g = G(); const c = cyl(1.5, 1.5, 7, STRAW, 0, 0, 0, g); c.rotation.z = Math.PI / 2;
  for (let i = 0; i < 9; i++) { const b = cyl(1.52, 1.52, 0.16, STRAWD, -3.2 + i * 0.8, 0, 0, g); b.rotation.set(0, 0, Math.PI / 2 + 0.35); } return g; }
function field() { const g = G(); rbox(6.0, 0.06, 3.2, 0.02, FIELD, 0, -0.03, 0, g); for (let i = -4; i <= 4; i++) rbox(0.04, 0.07, 3.2, 0.01, '#6aa84f', i * 0.66, -0.02, 0, g);
  const d = []; for (let i = 0; i < 8; i++) { const o = sph(0.36, '#f2f4f8', -2.45 + i * 0.7, 0, -0.6, g, 1, 0.5, 1); d.push(o); } g.userData.domes = d; return g; }
function minis() { const g = G(); const hs = []; for (let i = 0; i < 7; i++) { const h = house(); h.scale.setScalar(0.42); h.position.set((i % 4) * 0.68 - (Math.floor(i / 4)) * -0.34, Math.floor(i / 4) * 0.62, 0); g.add(h); hs.push(h); } g.userData.hs = hs; return g; }
function crack() { const g = G(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; const c = rbox(0.9, 0.01, 0.05, 0.004, '#3a2a1a', Math.cos(a) * 0.9, 0.003, Math.sin(a) * 0.9, g); c.rotation.y = -a; } return g; }
function fire() { const g = G(); const f = []; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const c = cyl(0.0, 0.22, 0.7, i % 2 ? FIRE : FIRE2, Math.cos(a) * 0.45, 0.35, Math.sin(a) * 0.3, g); f.push(c); } g.userData.f = f; return g; }
function truck() { const g = G(); rbox(0.34, 0.34, 0.42, 0.06, '#3d7be0', 0.38, 0.27, 0, g); rbox(0.68, 0.46, 0.46, 0.04, '#f4f4f0', -0.16, 0.33, 0, g);
  for (const [x, z] of [[-0.35, 0.22], [-0.35, -0.22], [0.38, 0.22], [0.38, -0.22]]) { const w = cyl(0.1, 0.1, 0.06, '#23262f', x, 0.1, z, g); w.rotation.x = Math.PI / 2; } return g; }
function trucks() { const g = G(); const t = []; for (let i = 0; i < 20; i++) { const o = truck(); o.scale.setScalar(0.5); o.position.set((i % 10) * 0.56, 0, -Math.floor(i / 10) * 0.6); g.add(o); t.push(o); } g.userData.t = t; return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('sn', shimenawa()); reg('mini', shimenawa()); reg('house', house()); reg('door', door()); reg('bldg', bldg()); reg('izumo', izumo()); reg('rope', bigRope());
  reg('field', field()); reg('minis', minis()); reg('crack', crack()); reg('fire', fire()); reg('trucks', trucks());
}
const PROPS = ['sn', 'mini', 'house', 'door', 'bldg', 'izumo', 'rope', 'field', 'minis', 'crack', 'fire', 'trucks'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
// hold the small shimenawa by its rope (rope is at 0.8 of its height)
function holdMini(s, p, sc = 0.5) { const u = s.hero.userData; const m = s.P.mini; m.visible = true; m.scale.setScalar(sc); m.rotation.set(0, s.hero.rotation.y, 0);
  m.position.copy(p).add(V(0, -0.8 * sc, -0.02)); u.reach('R', p); u.hand('R', 'gu'); return m; }
function snAt(s, sc, x, z, ry = 0) { const g = s.P.sn; g.visible = true; g.scale.setScalar(sc); g.position.set(x, 0, z); g.rotation.set(0, ry, 0); return g; }

// cold-open event (replayed in "wind"): the shimenawa pops to 100x in front of a house, a gust swings its tassels and they flick the friend into the sky
const KX = 1.0, KZ = -1.0, KS = 6.0;
function event(lt, s, tg, t0 = -1) {
  const u = heroAt(s, -1.0, 0, 1.4, 0.3);
  const h = s.P.house; h.visible = true; h.position.set(KX + 0.2, 0, KZ - 1.6); h.scale.setScalar(1.5);
  let sc = KS; if (t0 >= 0) { const e = k(lt, t0, t0 + 0.35); sc = e <= 0 ? 0.5 : 0.5 + (KS - 0.5) * (ease(e) + 0.12 * Math.sin(e * Math.PI) * (1 - e)); }
  const g = snAt(s, sc, KX, KZ); const e = lt - tg;
  let a = 0.04 * Math.sin(lt * 3);
  if (e >= 0) a = e < 0.4 ? 0.95 * Math.sin(Math.min(e * 4, Math.PI / 2)) : 0.95 * Math.exp(-(e - 0.4) * 1.2) * Math.cos((e - 0.4) * 5);
  g.userData.fusa.rotation.z = a; g.rotation.z = -0.05 * a;
  const LX = KX + 2.0, LZ = KZ + 0.7, th = tg + 0.16;
  const w = s.hero2; w.visible = true; const v = w.userData; const ft = lt - th;
  if (ft < 0) { w.position.set(LX, 0, LZ); w.rotation.set(0, -0.4, 0); v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 2.4, 0.4, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
    v.face(lt > tg - 0.2 ? { lid: 0, brow: -1, browY: 1, look: [-0.3, 0.6], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.5, look: [-0.4, 0.4], mouth: 'smile' }); }
  else { w.position.set(LX + 3.0 * ft, 12 * ft - 3 * ft * ft, LZ + 0.6 * ft); w.rotation.set(0, -0.3, -6 * ft); w.visible = ft < 1.1;
    v.arm('L', 2.7, 0.8, 0.2); v.arm('R', 2.7, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 }); }
  u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
  u.face(lt < th + 0.9 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.5], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.5, look: [0.5, 0.3], mouth: 'smile' });
  return u;
}

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [1.0, 3.8, 17.5], p1: [-1.15, 1.48, 5.0], l0: [1.4, 3.0, -0.4], l1: [-1.0, 1.36, 1.4], hold: 1.5, dur: 2.2 },
    shake: [[0.12, 0.08, 0.5], [0.62, 0.06, 0.4]], lines: [[0.1, 0.8]],
    sfx: [[0.0, 'whoosh_slide', -12], [0.1, 'impact_don', -10], [0.4, 'whoosh_gust', -11], [0.62, 'whoosh_swing', -11], [0.66, 'comic_boyon', -11], [0.75, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.1, text: 'ドーン!!', x: 540, y: 560, rot: -6, color: YEL, size: 104, dur: 0.6 },
      { t: 0.62, text: 'バシーン!!', x: 760, y: 880, rot: 8, color: '#ffffff', size: 72, dur: 0.8 },
      { t: 2.2, text: '…厄、はらえたでしょ♪', x: 540, y: 1330, rot: -5, color: '#ffffff', size: 56, dur: 0.8 }],
    act(lt, s) { const u = event(lt, s, 0.46, 0.1);
      if (lt > 1.55) { u.arm('L', 0.4, 0.4, 0.2); u.arm('R', 2.5, 0.5, 0.3); u.hand('L', 'pa'); u.hand('R', 'choki'); u.head.rotation.z = -0.12;
        u.face({ lid: 0.55, brow: 0.6, look: [0.1, 0], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.0, 'comic_boyon', -12]],
    stamps: [{ t: 2.0, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdMini(s, facePt(s, 0.34, -0.45, 0.42), 0.62); u.arm('L', 0.3, 0.3, 0.2); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, 0.2], mouth: 'smile' }); } },
  // 2) normal: 45 cm / 200 g
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#fbe7c6', '#fff8ec', '#c98a2a'], show: [], hud: ['しめ飾り', '高さ45cm'],
    note: '玄関用 30〜100cm（通販の表示）',
    cam: { p0: [0.2, 1.5, 5.0], p1: [0.2, 1.45, 4.6], l0: [0.3, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.8, 'text_tin', -13], [3.2, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふつうは[45cm]', y: 450, size: 88, border: CY, sub: '玄関のしめ飾り（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 3.1; return lt > t0 ? [{ t: t0, text: '重さ 200g', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const h = s.P.house; h.visible = true; h.position.set(1.5, 0, -2.0); h.scale.setScalar(1.6);
      const u = heroAt(s, -0.05, 0, 0.45, 0.3); const p = facePt(s, 0.34, -0.42, 0.42); holdMini(s, p, 0.45);
      u.arm('L', 1.0, 0.6, 1.0); u.hand('L', 'choki');
      u.face(lt > 3.1 ? { lid: 0.5, brow: 0.6, look: [0.4, 0.1], mouth: 'o', open: 0.3 } : { lid: 0.2, brow: 0.4, look: [0.5, 0.2], mouth: 'smile' }); } },
  // 3) 45 m + 15-story building (growth)
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#bfe3ff', '#eef8ff', '#1f6fd0'], show: [], hud: ['高さ', '45m'],
    note: '45cm×100・1階3m（試算）',
    cam: { p0: [-0.6, 3.8, 15.5], p1: [-0.6, 3.7, 14.6], l0: [-0.6, 3.0, -0.8] },
    shake: [[0.45, 0.05, 0.4]], lines: [[0.4, 0.6]],
    sfx: [[0.4, 'whoosh_slide', -12], [0.45, 'impact_don', -11], [2.5, 'text_pa', -11]],
    stamps: [{ t: 0.45, text: 'ドーン!!', x: 640, y: 1120, rot: -6, color: YEL, size: 76, dur: 0.8 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '高さ[45m]', y: 450, size: 88, border: CY, sub: '45cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.size + 2.45; return lt > t0 ? [{ t: t0, text: '15階建てと同じ', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -1.0, 0, 1.4, 0.3); const h = s.P.house; h.visible = true; h.position.set(KX + 0.2, 0, KZ - 1.6); h.scale.setScalar(1.5);
      const e = k(lt, 0.45, 0.8); snAt(s, 0.5 + (KS - 0.5) * (ease(e) + 0.12 * Math.sin(e * Math.PI) * (1 - e)), KX, KZ).userData.fusa.rotation.z = 0.04 * Math.sin(lt * 3);
      const b = s.P.bldg; b.visible = lt > 2.3; b.position.set(-3.4, 0, -1.4); b.scale.set(1, ease(k(lt, 2.3, 2.8)) + 0.001, 1);
      u.reach('R', V(0.2, 2.3, 0.9)); u.hand('R', 'choki'); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
      u.face(lt > 0.5 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0.6], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.4, look: [0.4, 0.2], mouth: 'smile' }); } },
  // 4) 200 t = 38 Izumo ropes
  { sc: 'st', say: ['weight'], pre: 0.12, pal: ['#ffe1a8', '#fff7e6', '#d07a1a'], show: [], hud: ['重さ', '200トン'], hudColor: YEL,
    note: '大しめ縄5.2t（出雲大社・国交省資料）',
    cam: { p0: [0.2, 2.8, 10.5], p1: [0.2, 2.7, 9.9], l0: [0.0, 1.6, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.75, 'giant_fall', -13], [3.6, 'comic_jajean', -12]],
    shake: [[0.75, 0.05, 0.4]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[200トン]', y: 450, size: 92, border: CY, sub: '200g×100万（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.weight + 3.45; return lt > t0 ? [{ t: t0, text: '大しめ縄 38本ぶん', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const e = ease(k(lt, 0.3, 0.75)); const g = snAt(s, 4.0, -2.0, -1.6); g.position.y = 5 * (1 - e);
      const z = s.P.izumo; z.visible = lt > 1.9; z.position.set(0.0, 0, -1.4); const n = Math.floor(38 * k(lt, 1.9, 3.5)); z.children.forEach((c, i) => { c.visible = i < n; });
      const u = heroAt(s, -0.6, 0, 1.7, 0.2); u.reach('R', V(0.2, 1.9, 1.3)); u.hand('R', 'choki'); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
      u.face(lt > 3.6 ? { lid: 0.85, brow: -1, browY: 1, look: [0.6, 0.0], mouth: 'flat' } : { lid: 0, brow: -0.9, browY: 1, look: [-0.5, 0.5], mouth: 'o', open: 0.6 }); } },
  // 5) rope 3 m thick
  { sc: 'st', say: ['rope'], pre: 0.12, pal: ['#e4f5c8', '#f7fdec', '#4f9a2a'], show: [], hud: ['縄の太さ', '3m'], hero2: true,
    note: '太さ3cm（仮定）×100',
    cam: { p0: [0.3, 2.0, 9.0], p1: [0.3, 1.9, 8.4], l0: [0.2, 1.5, -0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'giant_step', -12], [3.1, 'comic_tsukkomi', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '太さ[3m]', y: 450, size: 92, border: CY, sub: '3cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.rope + 1.9; return lt > t0 ? [{ t: t0, text: '大人の背より太い', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const r = s.P.rope; r.visible = true; r.position.set(0.2, 1.5, -2.4); r.rotation.y = 0.12;
      const u = heroAt(s, -0.9, 0, 0.9, 0.35); u.reach('R', V(-0.5, 2.0 + 0.05 * Math.sin(lt * 5), -0.2)); u.hand('R', 'pa'); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      const w = s.hero2; w.visible = true; w.position.set(1.2, 0, 0.9); w.rotation.set(0, -0.35, 0); const v = w.userData;
      const j = lt > 3.0 ? Math.abs(Math.sin((lt - 3.0) * 7)) * 0.25 * Math.exp(-(lt - 3.0) * 2) : 0; w.position.y = j;
      v.reach('L', V(0.5, 2.3, -0.2)); v.hand('L', 'pa'); v.arm('R', 0.3, 0.4, 0.3); v.hand('R', 'pa');
      v.face(lt > 3.0 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.6], mouth: 'o', open: 0.9 } : { lid: 0.2, brow: -0.6, browY: 1, look: [-0.4, 0.6], mouth: 'o', open: 0.4 });
      u.face(lt > 1.2 ? { lid: 0, brow: -1, browY: 1, look: [0.3, 0.7], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.4, look: [0.3, 0.4], mouth: 'smile' }); } },
  // 6) rice paddies = 8 Tokyo Domes
  { sc: 'st', say: ['tanbo'], pre: 0.12, pal: ['#d8f2d0', '#f2fbef', '#3a9a4a'], show: [], hud: ['田んぼ', 'ドーム8個'],
    note: '稲わら1haで5t（仮定）・ドーム4.7ha',
    cam: { p0: [0.2, 2.8, 8.4], p1: [0.2, 2.7, 7.8], l0: [0.2, 1.1, -0.3] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'comic_pico', -13], [1.8, 'comic_pico', -13], [2.1, 'comic_pico', -13], [2.4, 'comic_jajean', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '田んぼ[40ha]', y: 450, size: 88, border: CY, sub: 'わら200トン（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.tanbo + 2.1; return lt > t0 ? [{ t: t0, text: '東京ドーム 8個ぶん', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const f = s.P.field; f.visible = true; f.position.set(0.3, 0, -1.2);
      f.userData.domes.forEach((d, i) => { const e = k(lt, 1.4 + i * 0.13, 1.6 + i * 0.13); d.visible = e > 0; d.scale.set(0.36 * ease(e) + 0.001, 0.18 * ease(e) + 0.001, 0.36 * ease(e) + 0.001); });
      const u = heroAt(s, -0.6, 0, 1.9, 0.35); holdMini(s, facePt(s, 0.34, -0.45, 0.42), 0.45); u.arm('L', 2.6, 0.6, 0.2); u.hand('L', 'pa');
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.5, 0.0], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.4, look: [0.6, -0.2], mouth: 'smile' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdMini(s, facePt(s, 0.32, -0.52, 0.42)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) wind 5 t force (replay of cold open) + door flies off
  { sc: 'st', say: ['wind'], pre: 0.12, pal: ['#c9d4f0', '#e9eefa', '#4a5fb0'], show: [], hud: ['風の力', '5トン'], hudColor: RED, hero2: true,
    note: '風速10m・すき間50%（試算）',
    cam: { p0: [1.0, 3.8, 16.5], p1: [1.0, 3.7, 15.6], l0: [1.2, 3.0, -0.6] },
    shake: [[0.62, 0.05, 0.4], [2.35, 0.04, 0.4]], lines: [[0.3, 0.8]],
    sfx: [[0.25, 'whoosh_gust', -11], [0.62, 'whoosh_swing', -12], [0.66, 'comic_boyon', -12], [1.5, 'text_pa', -11], [2.3, 'amb_wind', -15], [2.35, 'comic_fall', -12]],
    stamps: [{ t: 0.62, text: 'バシーン!!', x: 760, y: 1100, rot: 8, color: '#ffffff', size: 70, dur: 0.8 }, { t: 2.35, text: 'ビュオー!!', x: 300, y: 1180, rot: -6, color: YEL, size: 66, dur: 1.0 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[5トン]の力', y: 450, size: 88, border: RED, sub: '風速10m（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.wind + 2.25; return lt > t0 ? [{ t: t0, text: 'ドアごと持っていかれる', x: 540, y: 620, h: 90, bg: YEL }] : []; },
    act(lt, s) { event(lt, s, 0.46); const h = s.P.house; const d = s.P.door; const dt = lt - 2.35;
      if (dt > 0) { h.userData.door.visible = false; d.visible = true; d.scale.setScalar(1.5); d.position.set(KX + 0.2 + 3.5 * dt, 0.5 + 0.84 * 1.5 * 0.5 + 4 * dt - 1.5 * dt * dt, KZ - 1.6 + 0.84 * 1.5 + 0.5 * dt); d.rotation.set(0.4 * dt, 0, -5 * dt); }
      else h.userData.door.visible = true; } },
  // 9) 7 houses hanging on the entrance
  { sc: 'st', say: ['house'], pre: 0.12, pal: ['#ffd6e0', '#fff1f4', '#d0466e'], show: [], hud: ['重さ', '家7軒'], hudColor: RED, hero2: true,
    note: '木造2階建て 1軒30t（仮定）',
    cam: { p0: [0.2, 2.8, 9.6], p1: [0.2, 2.7, 9.0], l0: [0.2, 1.6, 0] },
    shake: [[1.9, 0.04, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [0.6, 'comic_pico', -13], [1.0, 'comic_pico', -13], [1.9, 'crack_rock', -12], [2.2, 'collapse', -15]],
    stamps: [{ t: 1.95, text: 'ミシミシ…', x: 300, y: 1180, rot: -6, color: '#ffffff', size: 62, dur: 1.0 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '家[7軒]ぶん', y: 450, size: 88, border: RED, sub: '200トン÷30トン（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.house + 1.5; return lt > t0 ? [{ t: t0, text: '玄関にぶら下がる', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const sink = 0.35 * ease(k(lt, 1.9, 2.6)); const g = snAt(s, 3.6, -1.4, -1.2); g.position.y = -sink; g.rotation.z = 0.04 * sink;
      const c = s.P.crack; c.visible = lt > 1.9; c.position.set(-1.4, 0.005, -1.2); c.scale.setScalar(1.4);
      const m = s.P.minis; m.visible = true; m.position.set(0.5, 0, -1.4); m.userData.hs.forEach((h, i) => { const e = k(lt, 0.4 + i * 0.12, 0.6 + i * 0.12); h.visible = e > 0; h.scale.setScalar(0.42 * ease(e) + 0.001); });
      const w = s.hero2; w.visible = true; w.position.set(1.15, 0, 1.2); w.rotation.set(0, -0.3, 0); const v = w.userData; const bad = lt > 1.9;
      v.arm('L', 1.2, 0.8, 1.6); v.arm('R', 1.2, 0.8, 1.6); v.hand('L', 'pa'); v.hand('R', 'pa'); w.position.x += bad ? 0.015 * Math.sin(lt * 50) : 0;
      v.face(bad ? { lid: 0, brow: -1, browY: 1, look: [-0.5, 0.2], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.3, look: [-0.5, 0.3], mouth: 'smile' });
      const u = heroAt(s, 0.0, 0, 1.6, 0.1); u.reach('R', V(-0.7, 1.5, 1.0)); u.hand('R', 'choki'); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
      u.face(bad ? { lid: 0, brow: -1, browY: 1, look: [-0.6, -0.2], mouth: 'o', open: 0.7 } : { lid: 0.2, brow: -0.6, browY: 1, look: [-0.5, 0.3], mouth: 'flat' }); } },
  // 10) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0e4', '#effbf6', '#1aa37a'], show: [], hud: ['片付け', 'トラック20台'], hudColor: RED,
    note: 'わら15MJ/kg・1世帯11.4kWh/日（仮定）',
    cam: { p0: [0.0, 2.6, 9.0], p1: [0.0, 2.5, 8.4], l0: [0.0, 1.5, -0.6] },
    sfx: [[0.3, 'comic_pico', -12], [1.0, 'sparkle', -15], [3.8, 'comic_shock2', -13], [5.4, 'giant_step', -13], [5.9, 'comic_stupid', -12]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 3.7; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：7万世帯の電気1日ぶん', x: 540, y: 470, h: 74, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：トラック20台', x: 540, y: 600, h: 78, bg: RED, fg: '#ffffff' }); return r; },
    act(lt, s) { const late = lt > 3.6; const u = heroAt(s, 1.0, 0, 1.3, -0.3);
      if (!late) { const g = snAt(s, 2.6, -0.9, -1.4); const f = s.P.fire; f.visible = true; f.position.set(-0.9, 0, -1.0); f.scale.setScalar(1.3);
        f.userData.f.forEach((c, i) => { c.scale.y = 0.8 + 0.25 * Math.sin(lt * 9 + i * 1.7); });
        u.arm('L', 1.3, 0.3, 0.3); u.arm('R', 1.3, 0.3, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.5, brow: 0.6, look: [-0.4, 0.1], mouth: 'smile' }); }
      else { const t = s.P.trucks; t.visible = true; t.position.set(-3.8 + 1.2 * (lt - 3.6), 0, -1.0); t.userData.t.forEach((o, i) => { o.visible = lt > 3.7 + i * 0.07; });
        u.arm('L', 0.2, 0.3, 0.2); u.arm('R', 0.2, 0.3, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.z = 0.22;
        u.face(lt > 5.6 ? { lid: 0.9, brow: -1, browY: 1, look: [0, -0.2], mouth: 'flat' } : { lid: 0, brow: -1, browY: 1, look: [-0.5, 0.2], mouth: 'o', open: 0.8 }); } } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.35, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.1, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '飾りたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'ふつうでいい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1495, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.0, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdMini(s, facePt(s, 0.32, -0.5, 0.42)); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa');
      u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  M(SKIN).color.set(SKIN);
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero2.position.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[しめ縄]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['しめ縄', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
