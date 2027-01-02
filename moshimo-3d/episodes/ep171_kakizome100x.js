// ep171_kakizome100x (pop / arm C 身近な物が一発で巨大化): もしも書き初めの筆が一発で100倍の大きさになったら？
// 型は sp_geppu2x / ep170。台本・数字・小道具は自作。1/2の書き初めを入り口に。
// 前提（試算）: 書き初め用の大筆 全長25cm・重さ20g・墨の含み5mL（仮定）。100倍 → 長さ25m（1階3mで8階建て）、重さ・体積は100³=100万倍
//   半紙24×33cm → 24×33m＝792m²＝テニスコート（23.77×10.97m）3.0面 / 1文字15cm（半紙に2文字）→15m＝5階建て
//   墨 5mL×100万＝5,000L＝お風呂200Lの25杯 / 字の大きさ15mが視角20分（視力1.0で楽に読める目安・仮定）になる距離＝2.6km
//   重さ 20g×100万＝20t＝アフリカゾウ約6tの3.3頭 / 1人40kg持つ（仮定）→500人 / 半紙1枚10円（仮定）×面積1万倍＝10万円、3枚30万円
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep171_kakizome100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffe6d2', '#ecd39a', '#d8342c'];
const BAMBOO = M('#d9b36a', 0.5), NODE = M('#b88a3e', 0.5), FER = M('#a3262c', 0.4), HAIR = M('#1a1a1e', 0.55), PAPER = M('#fbfaf4', 0.8), FELT = M('#2a3550', 0.9),
  SUMI = M('#141418', 0.35), GRAY = M('#8d96a3', 0.6), GRAYD = M('#6f7785', 0.6), WIN = M('#bfe3ff', 0.2), GREEN = M('#3f9a5a', 0.7), LINEW = M('#ffffff', 0.6),
  TUB = M('#ffffff', 0.35), ELE = M('#9aa0aa', 0.7), ELED = M('#7d838e', 0.7);

// brush: origin at the bristle tip, axis +y, length 3.6 (grip around y=2.2)
function brush() { const g = G();
  sph(0.12, HAIR, 0, 0.22, 0, g, 1, 1.9, 1); sph(0.22, HAIR, 0, 0.62, 0, g, 1, 1.5, 1);
  cyl(0.2, 0.2, 0.18, FER, 0, 1.0, 0, g); cyl(0.13, 0.13, 2.5, BAMBOO, 0, 2.3, 0, g);
  for (const y of [1.7, 2.6, 3.4]) cyl(0.145, 0.145, 0.05, NODE, 0, y, 0, g); sph(0.13, NODE, 0, 3.55, 0, g, 1, 0.4, 1); return g; }
// paper on felt, flat on the floor: w along x, d along z, top surface at y=0.02
function paper(w = 2.4, d = 3.3) { const g = G(); rbox(w + 0.2, 0.01, d + 0.2, 0.004, FELT, 0, 0.005, 0, g); rbox(w, 0.012, d, 0.004, PAPER, 0, 0.015, 0, g); return g; }
function stroke() { const g = G(); const b = rbox(1, 0.02, 0.5, 0.008, SUMI, 0.5, 0.03, 0, g); g.userData.b = b; return g; }
function splash() { const g = G(); g.userData.d = []; for (let i = 0; i < 14; i++) g.userData.d.push(sph(0.06 + 0.04 * (i % 3), SUMI, 0, 0, 0, g)); return g; }
function building(fl = 8) { const g = G(); const h = fl * 0.5; rbox(1.2, h, 1.0, 0.05, GRAY, 0, h / 2, 0, g); rbox(1.26, 0.08, 1.06, 0.02, GRAYD, 0, h, 0, g);
  for (let f = 0; f < fl; f++) for (const x of [-0.3, 0.3]) rbox(0.34, 0.26, 0.02, 0.01, WIN, x, 0.27 + f * 0.5, 0.51, g); return g; }
function court() { const g = G(); rbox(2.38, 0.02, 1.1, 0.005, GREEN, 0, 0.01, 0, g); for (const z of [-0.5, 0.5]) rbox(2.3, 0.025, 0.025, 0.005, LINEW, 0, 0.012, z, g); rbox(0.025, 0.025, 1.0, 0.005, LINEW, 0, 0.012, 0, g);
  rbox(0.02, 0.12, 1.1, 0.005, M('#f2f2f2', 0.6), 0, 0.07, 0, g); return g; }
function tub() { const g = G(); rbox(0.5, 0.28, 0.32, 0.06, TUB, 0, 0.14, 0, g); rbox(0.42, 0.02, 0.24, 0.02, SUMI, 0, 0.275, 0, g); return g; }
function tubs() { const g = G(); g.userData.t = []; for (let i = 0; i < 25; i++) { const t = tub(); t.position.set(((i % 5) - 2) * 0.58, 0, (Math.floor(i / 5) - 2) * 0.42); g.add(t); g.userData.t.push(t); } return g; }
function elephant() { const g = G(); sph(0.6, ELE, 0, 0.95, 0, g, 1.35, 1, 1); for (const x of [-0.45, 0.45]) for (const z of [-0.3, 0.3]) cyl(0.17, 0.17, 0.6, ELE, x, 0.3, z, g);
  sph(0.36, ELE, 0.85, 1.2, 0, g); caps(0.09, 0.5, ELED, 1.18, 0.8, 0, g).rotation.z = 0.25; sph(0.28, ELED, 0.72, 1.25, 0.32, g, 0.3, 1, 1); sph(0.28, ELED, 0.72, 1.25, -0.32, g, 0.3, 1, 1);
  sph(0.04, M('#1b1b1f', 0.3), 1.12, 1.3, 0.2, g); sph(0.04, M('#1b1b1f', 0.3), 1.12, 1.3, -0.2, g); return g; }
function herd() { const g = G(); for (let i = 0; i < 3; i++) { const e = elephant(); e.position.set((i - 1) * 1.5, 0, -0.2 * (i % 2)); e.scale.setScalar(0.55); e.rotation.y = -0.5; g.add(e); } return g; }
function crowd() { const g = G(); g.userData.p = []; const C = ['#ff7a59', '#4fa3ff', '#7bd36a', '#c58cff', '#ffb43a'];
  for (let i = 0; i < 20; i++) { const p = G(); caps(0.09, 0.16, C[i % 5], 0, 0.2, 0, p); sph(0.09, '#ffd3ad', 0, 0.44, 0, p); caps(0.025, 0.14, C[i % 5], 0.08, 0.5, 0, p); caps(0.025, 0.14, C[i % 5], -0.08, 0.5, 0, p);
    p.position.set(-1.8 + (i % 10) * 0.33, 0, i < 10 ? 0.3 : -0.3); g.add(p); g.userData.p.push(p); } return g; }
function scroll() { const g = G(); rbox(2.6, 3.4, 0.04, 0.01, PAPER, 0, 1.75, 0, g); cyl(0.06, 0.06, 2.9, NODE, 0, 3.47, 0, g).rotation.z = Math.PI / 2;
  rbox(2.0, 0.42, 0.02, 0.15, SUMI, 0, 1.9, 0.03, g).rotation.z = -0.04; sph(0.2, SUMI, 1.0, 1.88, 0.03, g, 1, 1.2, 0.1); return g; }
function balls() { const g = G(); g.userData.b = []; for (let i = 0; i < 3; i++) g.userData.b.push(sph(0.32, PAPER, 0, 0, 0, g, 1, 0.9, 1)); return g; }
function town() { const g = G(); [[-2.6, 5], [-1.3, 7], [1.5, 6], [2.8, 4]].forEach(([x, f]) => { const b = building(f); b.position.set(x, 0, -1.5); b.scale.setScalar(0.8); g.add(b); }); return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('br', brush()); reg('gb', brush()); reg('paper', paper()); reg('stroke', stroke()); reg('spl', splash()); reg('bld', building(8)); reg('bld5', building(5));
  reg('court', court()); reg('tubs', tubs()); reg('herd', herd()); reg('mob', crowd()); reg('scroll', scroll()); reg('balls', balls()); reg('town', town());
}
const PROPS = ['br', 'gb', 'paper', 'stroke', 'spl', 'bld', 'bld5', 'court', 'tubs', 'herd', 'mob', 'scroll', 'balls', 'town'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
// normal brush held in the right hand (grip at local y=2.2), tip pointing down-forward
function holdB(s, w, p, tilt = 0.35) { const u = w.userData; u.reach('R', p); u.hand('R', 'gu');
  const d = s.P.br; d.visible = true; const sc = 0.14; d.scale.setScalar(sc); d.rotation.set(tilt, 0, -0.25);
  const off = V(0, 2.2 * sc, 0).applyEuler(d.rotation); d.position.copy(p).sub(off); return d; }
// cold-open event (replayed in "moji"): the 100x brush sweeps a giant stroke, ink splash blows the friend into the sky
function sweep(lt, s, t0) {
  const u = heroAt(s, -0.95, 0, 0.9, 0.5); const on = lt >= t0;
  const pp = s.P.paper; pp.visible = true; pp.scale.set(2.0, 1, 0.95); pp.position.set(0.5, 0, 0.1);
  const e = ease(k(lt, t0, t0 + 0.45));
  const tipX = -0.5 + 2.6 * e; const gb = s.P.gb; gb.visible = true; gb.scale.setScalar(1.0);
  gb.position.set(tipX, 0.03, 0.2); gb.rotation.set(0, 0, on && e < 1 ? 0.5 : 0.18);
  const st = s.P.stroke; st.visible = on; st.position.set(-0.5, 0, 0.2); st.scale.set(Math.max(0.01, 2.6 * e), 1, 1.3);
  const grip = V(0, 1.3, 0).applyEuler(gb.rotation).add(gb.position);
  if (!on) { u.reach('L', grip.clone().add(V(-0.05, 0, 0.1))); u.reach('R', grip.clone().add(V(-0.05, -0.2, 0.1))); u.hand('L', 'gu'); u.hand('R', 'gu'); }
  else { u.arm('L', 2.4, 0.9, 0.3); u.arm('R', 2.4, 0.9, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); }
  const sp = s.P.spl; const se = k(lt, t0 + 0.25, t0 + 1.3); sp.visible = on && se > 0 && se < 1;
  sp.userData.d.forEach((d, i) => { const a = (i / 14) * Math.PI - 0.2; d.position.set(1.2 + se * (1.5 + (i % 4)) * Math.cos(a), 0.3 + se * (3 + i % 3) * Math.sin(a) - 3 * se * se, 0.3 + 0.1 * (i % 3)); });
  const w = s.hero2; w.visible = true; const fe = k(lt, t0 + 0.3, t0 + 1.25) ** 0.7; const v = w.userData;
  w.position.set(1.25 + 2.6 * fe, 3.4 * Math.sin(Math.PI * 0.5 * fe), 0.5 - 1.0 * fe); w.rotation.set(0, -0.6 + 6 * fe, -0.6 * fe);
  if (lt < t0 + 0.3) { v.arm('L', 0.6, 0.4, 0.2); v.arm('R', 1.5, 0.6, 0.9); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.2, brow: 0.5, look: [-0.6, -0.1], mouth: 'smile' }); }
  else { v.arm('L', 2.6, 0.9, 0.3); v.arm('R', 2.6, 0.9, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 1 }); }
  if (!on) u.face({ lid: 0.2, brow: 0.6, look: [0.6, 0.3], mouth: 'flat' });
  else if (lt < t0 + 1.2) { u.face({ lid: 0, brow: -1, browY: 1, look: [0.8, 0.1], mouth: 'o', open: 1 }); }
  else u.face({ lid: 0.4, brow: 0.6, look: [0.6, 0.2], mouth: 'smile' });
  return u;
}
const plan = [
  // 0) cold open: giant stroke, friend flies away -> push in "…今年の一文字♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.3, 3.0, 9.5], p1: [-0.75, 1.5, 4.9], l0: [0.3, 1.5, 0], l1: [-0.95, 1.42, 0.9], hold: 1.4, dur: 2.2 },
    shake: [[0.3, 0.08, 0.6]], lines: [[0.3, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -12], [0.3, 'impact_doon', -9], [0.45, 'whoosh_gust', -12], [0.9, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.3, text: 'ズバァッ!!', x: 600, y: 1320, rot: -6, color: YEL, size: 96, dur: 0.9 },
      { t: 0.85, text: 'うわぁ〜!', x: 760, y: 560, rot: 8, color: '#ffffff', size: 70, dur: 0.8 },
      { t: 2.2, text: '…今年の一文字♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 58, dur: 0.8 }],
    act(lt, s) { const u = sweep(lt, s, 0.3);
      if (lt > 1.6) { s.hero.rotation.y = 0.15; u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.arm('R', 0.5, 0.4, 0.2); u.hand('R', 'gu'); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); u.face({ lid: 0.45, brow: 0.6, look: [0.1, 0.1], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdB(s, s.hero, facePt(s, 0.35, -0.5, 0.4));
      u.arm('L', lt > 2.2 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, 0.2], mouth: 'smile' }); } },
  // 2) brush 25 m = 8-storey building
  { sc: 'st', say: ['fude'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['筆の長さ', '25m'],
    cam: { p0: [0.2, 2.2, 10.5], p1: [0.2, 2.2, 9.8], l0: [0.2, 2.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.8, 'giant_step', -11], [3.2, 'comic_boyon', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '筆[25m]', y: 450, size: 92, border: CY, sub: '大筆25cm×100（仮定・試算）' }] : []; },
    tags(lt) { const a = this.lt.fude + 2.8; return lt > a ? [{ t: a, text: 'ふつう 25cm', x: 290, y: 1470, h: 84, bg: '#ffffff' }, { t: a + 0.4, text: 'あなた 25m', x: 780, y: 1470, h: 84, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.9, 0, 1.5, 0.3); holdB(s, s.hero, facePt(s, 0.35, -0.5, 0.4));
      const gb = s.P.gb; gb.visible = true; const e = ease(k(lt, 1.4, 2.0)); gb.scale.setScalar(0.1 + 1.0 * e); gb.position.set(0.3, 0.02, 0.3); gb.rotation.set(0, 0, 0);
      const b = s.P.bld; b.visible = true; b.position.set(1.9, 0, -0.3);
      u.arm('L', lt > 2.0 ? 2.5 : 0.5, 0.5, 0.2); u.hand('L', 'pa'); u.head.rotation.x = lt > 2.0 ? -0.35 : 0;
      u.face(lt > 2.0 ? { lid: 0, brow: -0.8, browY: 1, look: [0.5, 0.8], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.5, look: [0.3, 0.2], mouth: 'smile' }); } },
  // 3) paper 24x33 m = 3 tennis courts
  { sc: 'st', say: ['kami'], pre: 0.12, pal: ['#c9f0ff', '#8fc6e6', '#2a9ad8'], show: [], hud: ['半紙', '24×33m'], hudColor: YEL,
    cam: { p0: [0.0, 4.2, 8.6], p1: [0.0, 4.0, 8.0], l0: [0.0, 0.8, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'whoosh_slide', -13], [2.5, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '半紙[792㎡]', y: 450, size: 88, border: CY, sub: '24×33cm×100（試算）' }] : []; },
    tags(lt) { const a = this.lt.kami + 2.5; return lt > a ? [{ t: a, text: 'テニスコート3面', x: 540, y: 1500, h: 84, bg: YEL }] : []; },
    note: 'コート23.77×10.97m（国際規格）',
    act(lt, s) { const u = heroAt(s, -0.9, 0, 1.8, 0.5); const pp = s.P.paper; pp.visible = true; const e = ease(k(lt, 1.3, 1.9));
      pp.scale.set(0.3 + 1.3 * e, 1, 0.3 + 0.35 * e); pp.position.set(0.1, 0, 0.2);
      const c = s.P.court; c.visible = lt > 2.4; c.position.set(1.3, 0, -1.9); c.scale.set(0.9, 1, 0.9);
      u.arm('L', 1.6, 0.7, 0.3); u.hand('L', 'pa'); u.arm('R', 0.5, 0.4, 0.2); u.hand('R', 'pa');
      u.face(lt > 1.9 ? { lid: 0, brow: -0.6, browY: 1, look: [0.6, -0.5], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.5, look: [0.5, -0.4], mouth: 'smile' }); } },
  // 4) one character 15 m = 5 floors (replay of the cold open stroke, then the scroll)
  { sc: 'st', say: ['moji'], pre: 0.12, pal: HOOK, show: [], hud: ['1文字', '15m'], hudColor: RED, hero2: true,
    cam: { p0: [0.3, 3.0, 9.5], p1: [0.3, 2.9, 9.1], l0: [0.3, 1.5, 0] },
    shake: [[0.8, 0.06, 0.5]], lines: [[0.8, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.8, 'impact_doon', -10], [0.9, 'whoosh_gust', -13], [2.4, 'giant_step', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1文字[15m]', y: 450, size: 90, border: RED, sub: '半紙に2文字・15cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.moji + 2.0; return lt > t0 ? [{ t: t0, text: '5階建てと同じ', x: 540, y: 1460, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 0.8, text: 'ズバッ!', x: 800, y: 1050, rot: 8, color: RED, size: 72, dur: 0.8 }],
    act(lt, s) { if (lt < 2.2) { sweep(lt, s, 0.8); return; }
      const u = heroAt(s, -1.2, 0, 1.2, 0.35); const sc = s.P.scroll; sc.visible = true; sc.position.set(0.5, 0, -0.5); sc.scale.setScalar(0.75);
      const b = s.P.bld5; b.visible = true; b.position.set(2.3, 0, -0.5); b.scale.setScalar(0.75 * 2.6 / 2.5);
      u.arm('L', 1.9, 0.7, 0.2); u.hand('L', 'choki'); u.arm('R', 0.5, 0.4, 0.2); u.hand('R', 'gu'); u.face({ lid: 0.4, brow: 0.6, look: [0.6, 0.4], mouth: 'smile' }); } },
  // 5) ink 5,000 L = 25 bathtubs
  { sc: 'st', say: ['sumi'], pre: 0.12, pal: ['#d8f0c8', '#a8d890', '#3fae4a'], show: [], hud: ['墨', '5000L'], hudColor: YEL,
    cam: { p0: [0.2, 3.4, 7.0], p1: [0.2, 3.2, 6.6], l0: [0.2, 0.7, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_switch1', -12], [2.1, 'comic_boyon', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '墨[5000L]', y: 450, size: 92, border: CY, sub: '5mL×100万倍（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.sumi + 2.1; return lt > t0 ? [{ t: t0, text: 'お風呂25杯分', x: 540, y: 1500, h: 84, bg: YEL }] : []; },
    note: 'お風呂1杯200L（仮定）',
    act(lt, s) { const u = heroAt(s, -1.0, 0, 1.6, 0.5); holdB(s, s.hero, facePt(s, 0.35, -0.55, 0.4));
      const t = s.P.tubs; t.visible = true; t.position.set(0.7, 0, -0.5); const n = Math.floor(k(lt, 0.8, 2.6) * 25);
      t.userData.t.forEach((x, i) => { x.visible = i < n; });
      u.arm('L', lt > 2.1 ? 2.5 : 0.6, 0.5, 0.2); u.hand('L', 'pa');
      u.face(lt > 2.1 ? { lid: 0, brow: -0.8, browY: 1, look: [0.7, -0.3], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.5, look: [0.7, -0.4], mouth: 'flat' }); } },
  // 6) readable from 2 km
  { sc: 'st', say: ['mieru'], pre: 0.12, pal: ['#fff0a0', '#fffbe0', '#ffb000'], show: [], hud: ['読める距離', '2km'], hudColor: YEL,
    cam: { p0: [-0.3, 1.7, 5.0], p1: [-0.3, 1.65, 4.7], l0: [0.1, 1.45, -0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[2km先]でも読める', y: 450, size: 80, border: CY, sub: '15mの字が視角20分（仮定・試算）' }] : []; },
    act(lt, s) { const u = heroAt(s, -0.5, 0, 0.8, 0.55); const sc = s.P.scroll; sc.visible = true; sc.position.set(1.5, 0, -5); sc.scale.setScalar(0.6);
      u.reach('L', facePt(s, 0.05, 0.28, 0.35)); u.hand('L', 'pa'); u.arm('R', 0.5, 0.4, 0.2); u.hand('R', 'gu');
      u.face(lt > 1.4 ? { lid: 0.45, brow: 0.7, look: [0.8, 0.1], mouth: 'smile' } : { lid: 0.5, brow: 0.2, look: [0.8, 0.1], mouth: 'flat' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdB(s, s.hero, facePt(s, 0.35, -0.8, 0.4)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) 20 t = 3 elephants
  { sc: 'st', say: ['omosa'], pre: 0.12, pal: ['#d0c4ff', '#f1eeff', '#7a4cff'], show: [], hud: ['重さ', '100万倍'], hudColor: RED,
    cam: { p0: [0.2, 2.2, 7.4], p1: [0.2, 2.1, 7.0], l0: [0.2, 1.0, 0] },
    shake: [[1.0, 0.04, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'giant_step', -11], [3.2, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '重さ[20トン]', y: 450, size: 88, border: RED, sub: '20g×100万倍（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.omosa + 3.1; return lt > t0 ? [{ t: t0, text: 'ゾウ3頭分', x: 540, y: 1500, h: 84, bg: YEL }] : []; },
    note: 'アフリカゾウ1頭 約6トン',
    act(lt, s) { const u = heroAt(s, -0.75, 0, 1.0, 1.25); const gb = s.P.gb; gb.visible = true; const e = ease(k(lt, 0.5, 1.0));
      gb.scale.setScalar(0.9); gb.position.set(-0.15, 0.22 + 0.3 * (1 - e), 1.0); gb.rotation.set(0, 0, -Math.PI / 2 + 0.02);
      const h = s.P.herd; h.visible = lt > 2.9; h.position.set(1.2, 0, -1.6);
      const p = V(-0.2, 0.5, 1.0); u.reach('L', p.clone().add(V(0, 0.05, -0.12))); u.reach('R', p.clone().add(V(0, 0.05, 0.12))); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.body.rotation.x = 0.35; u.face({ lid: 0.5, brow: -1, browY: 1, look: [0.3, 0], mouth: 'o', open: 0.4 + 0.2 * Math.sin(lt * 14) }); } },
  // 9) 500 people to lift it
  { sc: 'st', say: ['hito'], pre: 0.12, pal: ['#ffd8b0', '#fff3e6', '#ff8a2a'], show: [], hud: ['持つ人', '500人'], hudColor: RED,
    cam: { p0: [0.0, 2.1, 7.2], p1: [0.0, 2.0, 6.8], l0: [-0.1, 0.9, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.3, 'comic_boyon', -12], [2.6, 'comic_fall', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[500人]で持つ', y: 450, size: 88, border: RED, sub: '1人40kgまで（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.hito + 2.0; return lt > t0 ? [{ t: t0, text: 'ひと筆でひと苦労', x: 540, y: 1460, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 1.1, 0, 0.9, -0.3); const gb = s.P.gb; gb.visible = true; const up = 0.05 * Math.sin(lt * 6);
      gb.scale.setScalar(1.0); gb.position.set(-2.2, 0.62 + up, 0); gb.rotation.set(0, 0, -Math.PI / 2 + 0.02);
      const c = s.P.mob; c.visible = true; c.position.set(0, 0.02 + up, 0); c.userData.p.forEach((p, i) => { p.rotation.z = 0.05 * Math.sin(lt * 8 + i); });
      u.arm('L', 2.0, 0.6, 0.5); u.arm('R', 2.0, 0.6, 0.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 2.6 ? { lid: 0.6, brow: -0.8, look: [-0.5, 0], mouth: 'flat' } : { lid: 0.2, brow: 0.6, look: [-0.5, 0], mouth: 'o', open: 0.6 }); } },
  // 10) paper 100,000 yen a sheet
  { sc: 'st', say: ['kamidai'], pre: 0.12, pal: ['#ffc9d6', '#fff0f4', '#e0455a'], show: [], hud: ['半紙1枚', '10万円'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.0], p1: [0.1, 1.55, 4.7], l0: [0.1, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.2, 'comic_boyon', -13], [2.6, 'comic_boyon', -13], [3.0, 'comic_boyon', -13], [3.8, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1枚[10万円]', y: 450, size: 90, border: RED, sub: '10円×面積1万倍（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.kamidai + 3.7; return lt > t0 ? [{ t: t0, text: '書き損じ3枚 30万円', x: 540, y: 1460, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.5, 0, 0.3, 0.3); holdB(s, s.hero, facePt(s, 0.35, -0.55, 0.4));
      const b = s.P.balls; b.visible = true; b.userData.b.forEach((x, i) => { const t = 2.2 + i * 0.4; const e = k(lt, t, t + 0.35); x.visible = lt > t; x.position.set(0.6 + i * 0.7, 0.3 + 1.2 * (1 - e) , 0.2 - 0.2 * i); x.rotation.set(lt, i, 0); });
      u.arm('L', lt > 3.8 ? 2.2 : 0.8, 0.8, 0.8); u.hand('L', 'pa');
      u.face(lt > 3.8 ? { lid: 0, brow: -1, browY: 1, look: [0.5, -0.3], mouth: 'o', open: 0.8 } : { lid: 0.4, brow: -0.4, look: [0.5, -0.4], mouth: 'flat' }); } },
  // 11) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9e8ff', '#eef7ff', '#3f8fd8'], show: [], hud: ['書き損じ', '町じゅうに'], hudColor: RED, hero2: true,
    cam: { p0: [0.0, 1.9, 6.6], p1: [0.0, 1.85, 6.2], l0: [0.0, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'end_kira', -13], [2.9, 'text_pa', -11], [4.6, 'comic_fall', -12]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.8; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：抱負が町じゅうに', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：書き損じもバレる', x: 540, y: 600, h: 80, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 1.0, text: 'おお〜!', x: 300, y: 1120, rot: -6, color: '#ffffff', size: 62, dur: 1.1 }, { t: 4.6, text: 'あ、はみ出てる…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 54, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.7, 0, 0.8, 0.3); const w = s.hero2; w.visible = true; w.position.set(0.7, 0, 0.6); w.rotation.set(0, -0.4, 0); const v = w.userData;
      const tw = s.P.town; tw.visible = true; tw.position.set(0, 0, -1.2); const sc = s.P.scroll; sc.visible = true; sc.position.set(0, 0, -2.6); sc.scale.setScalar(0.9);
      v.arm('L', 0.5, 0.4, 0.2); v.hand('L', 'pa');
      if (lt < 2.8) { u.arm('L', 2.5, 0.6, 0.3); u.arm('R', 2.5, 0.6, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.6, brow: 0.7, look: [0.3, 0.2], mouth: 'smile' });
        v.arm('R', 1.5, 0.6, 0.9); v.hand('R', 'pa'); v.face({ lid: 0.3, brow: 0.6, look: [-0.3, 0.3], mouth: 'smile' }); }
      else { u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 0.5, 0.4, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.2, brow: -1, browY: 1, look: [0.3, 0.2], mouth: 'o', open: 0.5 });
        v.arm('R', 2.0, 0.3, 0.2); v.hand('R', 'choki'); v.face({ lid: 0.5, brow: -0.3, look: [-0.5, 0.4], mouth: 'flat' }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 520, h: 104, bg: CY }, { t: t0 + 0.2, text: 'ふつうでいい', x: 770, y: 520, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1410, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1490, h: 64, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdB(s, s.hero, facePt(s, 0.35, -0.55, 0.4));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.P.tubs.userData.t.forEach(d => { d.visible = true; }); s.P.balls.userData.b.forEach(d => { d.visible = true; });
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[書き初めの筆]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['書き初めの筆', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
