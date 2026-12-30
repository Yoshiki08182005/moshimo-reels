// ep164_pochibukuro100x (pop / arm C 身近な物が一発で巨大化): もしもポチ袋が一発で100倍になったら？
// 型は sp_geppu2x / ep162。台本・数字・小道具は自作。
// 前提（試算・仮定）: ポチ袋 高さ10cm・幅6.5cm・2g（仮定）。お年玉の平均 2万366円（SBI証券 お年玉実態調査 2026）
//   長さ×100：高さ10m（1階3m→3.3階）・幅6.5m → 中の広さ 65㎡（2LDK相当）
//   1万円札 76×160mm・約1g（国立印刷局）→ 長さ16m（路線バス約11m）・重さ×100万＝1t（軽自動車 約0.9〜1t）
//   風：0.5×1.2kg/m³×(10m/s)²×Cd1.2×65㎡＝4,680N≒477kg重 ÷ 大人60kg＝8人
//   ゆうパック上限 3辺合計170cm（日本郵便）。10m+6.5m+5cm＝16.55m → 9.7倍
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep164_pochibukuro100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffe0e4', '#fff5f6', '#e0455a'];
const SKIN = '#ffd3ad';
const POCHI = M('#e8384f', 0.55), POCHID = M('#b8243a', 0.6), GOLD = M('#ffcf3a', 0.35), WHITE = M('#ffffff', 0.6),
  BILL = M('#eee5c6', 0.7), BILLD = M('#b9a57a', 0.7), BILLG = M('#9fbf9a', 0.7);

// pochi-bukuro: origin at the bottom centre, height 1.0, width 0.65, front = +z
function pochi() { const g = G();
  rbox(0.65, 1.0, 0.06, 0.02, POCHI, 0, 0.5, 0, g);
  rbox(0.66, 0.2, 0.07, 0.02, POCHID, 0, 0.9, 0, g);
  rbox(0.66, 0.045, 0.075, 0.01, GOLD, 0, 0.79, 0, g);
  sph(0.13, WHITE, 0, 0.46, 0.035, g, 1, 1, 0.12);
  sph(0.08, GOLD, -0.06, 0.48, 0.05, g, 1, 0.6, 0.2); sph(0.08, GOLD, 0.06, 0.48, 0.05, g, 1, 0.6, 0.2); sph(0.035, POCHID, 0, 0.47, 0.06, g, 1, 1, 0.4);
  for (const sx of [-1, 1]) rbox(0.03, 0.18, 0.02, 0.01, GOLD, sx * 0.05, 0.3, 0.04, g);
  return g; }
// 10,000-yen-ish bill (no real design): centre origin, 1.6 x 0.76 in the xy plane
function bill() { const g = G(); rbox(1.6, 0.76, 0.012, 0.004, BILL, 0, 0, 0, g);
  sph(0.2, BILLD, 0.45, 0, 0.007, g, 0.8, 1, 0.05); rbox(0.5, 0.36, 0.004, 0.002, BILLG, -0.25, 0, 0.007, g);
  rbox(1.5, 0.04, 0.004, 0.002, BILLD, 0, 0.3, 0.007, g); rbox(1.5, 0.04, 0.004, 0.002, BILLD, 0, -0.3, 0.007, g); return g; }
function bldg3() { const g = G(); rbox(3.2, 6.0, 2.2, 0.05, '#a9bcd0', 0, 3.0, 0, g);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) rbox(0.6, 0.9, 0.02, 0.03, '#e8f4ff', -1.0 + c * 1.0, 1.0 + r * 2.0, 1.11, g); return g; }
function bus() { const g = G(); rbox(6.6, 1.7, 1.5, 0.15, '#3fae6a', 0, 1.1, 0, g); rbox(6.62, 0.5, 1.52, 0.08, '#f4f4f0', 0, 1.55, 0, g);
  for (let i = 0; i < 6; i++) rbox(0.8, 0.4, 0.02, 0.05, '#cfe9ff', -2.5 + i * 1.0, 1.55, 0.77, g);
  for (const x of [-2.2, 2.2]) for (const z of [-0.7, 0.7]) { const w = cyl(0.35, 0.35, 0.2, '#23262f', x, 0.35, z, g); w.rotation.x = Math.PI / 2; } return g; }
function kcar() { const g = G(); rbox(2.0, 0.8, 1.1, 0.2, '#ffb3c7', 0, 0.6, 0, g); rbox(1.3, 0.6, 1.0, 0.2, '#ffb3c7', -0.2, 1.2, 0, g);
  rbox(1.0, 0.4, 1.02, 0.08, '#cfe9ff', -0.2, 1.22, 0, g);
  for (const x of [-0.65, 0.65]) for (const z of [-0.55, 0.55]) { const w = cyl(0.25, 0.25, 0.14, '#23262f', x, 0.25, z, g); w.rotation.x = Math.PI / 2; } return g; }
function furn() { const g = G(); rbox(1.6, 0.4, 0.7, 0.12, '#5b8de0', -1.2, 0.2, -0.4, g); rbox(1.6, 0.5, 0.2, 0.08, '#5b8de0', -1.2, 0.55, -0.7, g);
  cyl(0.4, 0.4, 0.06, '#c98a4a', 0.4, 0.45, 0.2, g); cyl(0.05, 0.05, 0.45, '#8a5a32', 0.4, 0.22, 0.2, g);
  rbox(1.0, 0.3, 1.8, 0.1, '#ffffff', 1.9, 0.15, -0.6, g); rbox(0.9, 0.12, 0.4, 0.06, '#ffd6e0', 1.9, 0.36, -1.3, g);
  sph(0.2, '#ffd23a', -1.9, 1.3, -0.8, g); cyl(0.03, 0.03, 1.1, '#555', -1.9, 0.55, -0.8, g); return g; }
function postbox() { const g = G(); rbox(0.5, 0.9, 0.45, 0.08, '#e0332f', 0, 0.55, 0, g); sph(0.27, '#e0332f', 0, 1.0, 0, g, 1, 0.45, 0.9);
  rbox(0.32, 0.05, 0.02, 0.01, '#23262f', 0, 0.82, 0.23, g); rbox(0.12, 0.1, 0.46, 0.02, '#c02824', 0, 0.06, 0, g); return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('pb', pochi()); reg('mini', pochi()); reg('yen', bill()); reg('yen2', bill()); reg('bldg', bldg3()); reg('bus', bus()); reg('kcar', kcar()); reg('furn', furn()); reg('post', postbox());
}
const PROPS = ['pb', 'mini', 'yen', 'yen2', 'bldg', 'bus', 'kcar', 'furn', 'post'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
function holdMini(s, p, sc = 0.5) { const u = s.hero.userData; const m = s.P.mini; m.visible = true; m.scale.setScalar(sc); m.rotation.set(0, s.hero.rotation.y, 0.12);
  m.position.copy(p).add(V(0, -0.22 * sc, 0.02)); u.reach('R', p); u.hand('R', 'gu'); return m; }
function pbAt(s, sc, x, z, ry = 0) { const g = s.P.pb; g.visible = true; g.scale.setScalar(sc); g.position.set(x, 0, z); g.rotation.set(0, ry, 0); return g; }
const pop = (e, sc0, sc1) => e <= 0 ? sc0 : sc0 + (sc1 - sc0) * (ease(e) + 0.12 * Math.sin(e * Math.PI) * (1 - e));

// cold-open event (replayed in "wind"): the friend holds a pochi-bukuro over its head, it pops to 100x, a gust turns it into a sail and carries the friend into the sky
const LX = 1.5, LZ = -0.4, KS = 4.2;
function event(lt, s, tg, t0 = -1) {
  const u = heroAt(s, -1.1, 0, 1.4, 0.3);
  const w = s.hero2; w.visible = true; const v = w.userData; const ft = lt - tg;
  const sc = t0 >= 0 ? pop(k(lt, t0, t0 + 0.35), 0.35, KS) : KS;
  const fx = ft > 0 ? 3.2 * ft + 1.2 * ft * ft : 0, fy = ft > 0 ? 7 * ft + 2 * ft * ft : 0, fz = ft > 0 ? -0.8 * ft : 0;
  w.position.set(LX + fx, fy, LZ + fz); w.rotation.set(0, -0.35, ft > 0 ? -0.5 * Math.min(ft, 0.6) : 0); w.visible = ft < 1.4;
  const hp = V(LX + fx, 2.15 + fy, LZ + 0.15 + fz);
  const g = s.P.pb; g.visible = w.visible; g.scale.setScalar(sc); g.position.copy(hp).add(V(0, -0.1, -0.05)); g.rotation.set(ft > 0 ? -0.25 : 0, -0.35, ft > 0 ? -0.35 * Math.min(ft * 2, 1) + 0.05 * Math.sin(lt * 20) : 0.03 * Math.sin(lt * 3));
  v.reach('L', hp.clone().add(V(-0.12, 0, 0))); v.reach('R', hp.clone().add(V(0.12, 0, 0))); v.hand('L', 'gu'); v.hand('R', 'gu');
  v.face(ft > 0 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 } : (t0 >= 0 && lt > t0 + 0.1) ? { lid: 0, brow: -1, browY: 1, look: [0, 0.7], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.5, look: [-0.3, 0.4], mouth: 'smile' });
  u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa');
  u.face(lt < tg + 0.9 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.6], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.5, look: [0.5, 0.4], mouth: 'smile' });
  return u;
}

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.6, 3.6, 16.5], p1: [-1.25, 1.5, 5.0], l0: [1.2, 3.4, -0.4], l1: [-1.1, 1.36, 1.4], hold: 1.5, dur: 2.2 },
    shake: [[0.1, 0.08, 0.5], [0.5, 0.06, 0.4]], lines: [[0.08, 0.8]],
    sfx: [[0.0, 'whoosh_slide', -12], [0.1, 'impact_don', -10], [0.45, 'whoosh_gust', -10], [0.55, 'comic_surprise', -12], [0.8, 'comic_fall', -13], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.1, text: 'ボンッ!!', x: 540, y: 560, rot: -6, color: YEL, size: 104, dur: 0.6 },
      { t: 0.5, text: 'ビュオーッ!!', x: 720, y: 880, rot: 8, color: '#ffffff', size: 72, dur: 0.9 },
      { t: 2.2, text: '…お年玉、配達完了♪', x: 540, y: 1330, rot: -5, color: '#ffffff', size: 56, dur: 0.8 }],
    act(lt, s) { const u = event(lt, s, 0.45, 0.08);
      if (lt > 1.55) { u.arm('L', 0.4, 0.4, 0.2); u.arm('R', 2.5, 0.5, 0.3); u.hand('L', 'pa'); u.hand('R', 'choki'); u.head.rotation.z = -0.12;
        u.face({ lid: 0.55, brow: 0.6, look: [0.1, 0], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.0, 'comic_boyon', -12]],
    stamps: [{ t: 2.0, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdMini(s, facePt(s, 0.36, -0.42, 0.42), 0.55); u.arm('L', 0.3, 0.3, 0.2); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, 0.2], mouth: 'smile' }); } },
  // 2) normal: 10 cm / average otoshidama
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#fbe7c6', '#fff8ec', '#c98a2a'], show: [], hud: ['ポチ袋', '高さ10cm'],
    note: 'SBI証券 お年玉実態調査（2026）',
    cam: { p0: [0.2, 1.5, 5.0], p1: [0.2, 1.45, 4.6], l0: [0.3, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.7, 'coin_toss', -13], [4.1, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふつうは[10cm]', y: 450, size: 88, border: CY, sub: 'ポチ袋の高さ（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 4.0; return lt > t0 ? [{ t: t0, text: 'お年玉 平均2万366円', x: 540, y: 620, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.45, 0.3); holdMini(s, facePt(s, 0.36, -0.4, 0.42), 0.45);
      const b = s.P.yen; b.visible = lt > 2.6; b.scale.setScalar(0.3); b.position.set(0.9, 1.0 + 0.4 * ease(k(lt, 2.6, 3.2)), 0.6); b.rotation.set(0, -0.2, 0.2 * Math.sin(lt * 4));
      u.arm('L', 1.0, 0.6, 1.0); u.hand('L', 'choki');
      u.face(lt > 4.0 ? { lid: 0.5, brow: 0.6, look: [0.4, 0.1], mouth: 'o', open: 0.3 } : { lid: 0.2, brow: 0.4, look: [0.5, 0.2], mouth: 'smile' }); } },
  // 3) 10 m = 3 stories (growth)
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#bfe3ff', '#eef8ff', '#1f6fd0'], show: [], hud: ['高さ', '10m'],
    note: '10cm×100・1階3m（試算）',
    cam: { p0: [-0.4, 3.6, 15.0], p1: [-0.4, 3.5, 14.2], l0: [-0.4, 3.0, -0.8] },
    shake: [[0.45, 0.05, 0.4]], lines: [[0.4, 0.6]],
    sfx: [[0.4, 'whoosh_slide', -12], [0.45, 'impact_don', -11], [2.4, 'text_pa', -11]],
    stamps: [{ t: 0.45, text: 'ボンッ!!', x: 640, y: 1120, rot: -6, color: YEL, size: 76, dur: 0.8 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '高さ[10m]', y: 450, size: 88, border: CY, sub: '10cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.size + 2.3; return lt > t0 ? [{ t: t0, text: '3階建てと同じ', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.6, 0, 1.6, 0.3); pbAt(s, pop(k(lt, 0.45, 0.8), 0.4, 6.0), 1.4, -1.4, -0.15);
      const b = s.P.bldg; b.visible = lt > 2.2; b.position.set(-3.4, 0, -1.8); b.scale.set(1, ease(k(lt, 2.2, 2.7)) + 0.001, 1);
      u.reach('R', V(0.5, 2.3, 1.1)); u.hand('R', 'choki'); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
      u.face(lt > 0.5 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0.6], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.4, look: [0.4, 0.2], mouth: 'smile' }); } },
  // 4) 65 m2 = live inside
  { sc: 'st', say: ['room'], pre: 0.12, pal: ['#e4f5c8', '#f7fdec', '#4f9a2a'], show: [], hud: ['中の広さ', '65㎡'], hero2: true,
    note: '10m×6.5m（試算）',
    cam: { p0: [0.0, 4.6, 8.6], p1: [0.0, 4.4, 8.0], l0: [0.0, 0.8, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [2.2, 'comic_pico', -12], [3.3, 'sparkle', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '広さ[65㎡]', y: 450, size: 92, border: CY, sub: '袋の中（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.room + 2.1; return lt > t0 ? [{ t: t0, text: '2LDKに住める', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const g = s.P.pb; g.visible = true; g.scale.set(6.5, 6.0, 6.0); g.position.set(0, 0.02, 2.2); g.rotation.set(-Math.PI / 2, 0, 0);
      const f = s.P.furn; f.visible = lt > 2.0; f.position.set(0, 0.4, -1.4); f.scale.setScalar(0.4 + 0.6 * ease(k(lt, 2.0, 2.4)));
      const u = heroAt(s, -0.8, 0.4, 0.4, 0.3); u.arm('L', 2.6, 0.6, 0.2); u.arm('R', 2.6, 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      const w = s.hero2; w.position.set(1.0, 0.4, 0.2); w.rotation.set(0, -0.4, 0); const v = w.userData; v.arm('L', 1.0, 0.5, 1.2); v.arm('R', 0.3, 0.3, 0.2); v.hand('L', 'choki'); v.hand('R', 'pa');
      v.face({ lid: 0.4, brow: 0.5, look: [-0.4, 0.2], mouth: 'smile' });
      u.face(lt > 2.0 ? { lid: 0.5, brow: 0.6, look: [0.3, 0.3], mouth: 'smile' } : { lid: 0, brow: -0.8, browY: 1, look: [0, -0.5], mouth: 'o', open: 0.5 }); } },
  // 5) bill 16 m > bus
  { sc: 'st', say: ['bill'], pre: 0.12, pal: ['#d8f2d0', '#f2fbef', '#3a9a4a'], show: [], hud: ['1万円札', '長さ16m'],
    note: '1万円札16cm（国立印刷局）×100',
    cam: { p0: [0.0, 2.6, 13.0], p1: [0.0, 2.5, 12.2], l0: [0.0, 1.9, -0.6] },
    sfx: [[0.3, 'text_pa', -10], [0.5, 'whoosh_slide', -12], [2.6, 'giant_step', -13], [3.9, 'comic_jajean', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '長さ[16m]', y: 450, size: 92, border: CY, sub: '16cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.bill + 2.6; return lt > t0 ? [{ t: t0, text: '路線バスより長い', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const b = s.P.yen; b.visible = true; b.scale.setScalar(4.5); b.rotation.set(0, 0, 0); b.position.set(-10 + 10 * ease(k(lt, 0.4, 1.1)), 1.8, -1.6);
      const bs = s.P.bus; bs.visible = lt > 2.4; bs.scale.setScalar(0.7); bs.position.set(-0.6 + 8 * (1 - ease(k(lt, 2.4, 3.0))), 0, 0.2);
      const u = heroAt(s, 1.3, 0, 2.6, -0.3); u.reach('R', V(0.7, 1.7, 3.0)); u.hand('R', 'choki'); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face(lt > 3.8 ? { lid: 0, brow: -1, browY: 1, look: [-0.4, 0.2], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.4, look: [-0.5, -0.2], mouth: 'smile' }); } },
  // 6) 1 t = kei car
  { sc: 'st', say: ['weight'], pre: 0.12, pal: ['#ffe1a8', '#fff7e6', '#d07a1a'], show: [], hud: ['お札1枚', '1トン'], hudColor: YEL,
    note: '1枚約1g（国立印刷局）×100万',
    cam: { p0: [0.3, 4.4, 8.8], p1: [0.3, 4.2, 8.2], l0: [0.0, 1.2, 0] },
    shake: [[0.7, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [0.7, 'giant_fall', -12], [1.8, 'comic_pico', -12], [3.0, 'comic_tsukkomi', -12]],
    stamps: [{ t: 0.7, text: 'ズシン!!', x: 300, y: 1150, rot: -6, color: YEL, size: 70, dur: 0.8 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[1トン]', y: 450, size: 96, border: CY, sub: '1g×100万（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.weight + 1.8; return lt > t0 ? [{ t: t0, text: '軽自動車と同じ重さ', x: 540, y: 620, h: 96, bg: YEL }] : []; },
    act(lt, s) { const b = s.P.yen; b.visible = true; b.scale.setScalar(3.0); const e = ease(k(lt, 0.3, 0.7)); b.rotation.set(-Math.PI / 2, 0, 0.15); b.position.set(-0.5, 0.06 + 4 * (1 - e), 1.0);
      const c = s.P.kcar; c.visible = lt > 1.7; c.position.set(1.9, 0, -0.8); c.rotation.y = -0.4; c.scale.setScalar(0.3 + 0.7 * ease(k(lt, 1.7, 2.0)));
      const u = heroAt(s, -0.3, 0, -0.5, 0.2); const strain = lt > 2.4;
      if (strain) { u.reach('L', V(-0.7, 0.3, -0.05)); u.reach('R', V(0.0, 0.3, 0.0)); u.hand('L', 'gu'); u.hand('R', 'gu'); u.body.rotation.x = 0.3; u.body.position.x = 0.01 * Math.sin(lt * 40); }
      else { u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa'); }
      u.face(strain ? { lid: 0.85, brow: -1, browY: 1, look: [0, -0.2], mouth: 'flat' } : { lid: 0, brow: -0.9, browY: 1, look: [-0.5, -0.3], mouth: 'o', open: 0.6 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdMini(s, facePt(s, 0.34, -0.5, 0.42)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) wind 480 kgf (replay of cold open)
  { sc: 'st', say: ['wind'], pre: 0.12, pal: ['#c9d4f0', '#e9eefa', '#4a5fb0'], show: [], hud: ['風の力', '480kg'], hudColor: RED, hero2: true,
    note: '風速10m・袋65㎡（試算）',
    cam: { p0: [0.6, 3.6, 16.0], p1: [0.6, 3.6, 15.2], l0: [1.2, 3.4, -0.4] },
    shake: [[0.55, 0.05, 0.4]], lines: [[0.4, 0.8]],
    sfx: [[0.4, 'whoosh_gust', -11], [0.6, 'comic_surprise', -12], [1.6, 'text_pa', -11], [3.0, 'amb_wind', -15]],
    stamps: [{ t: 0.55, text: 'ビュオーッ!!', x: 720, y: 1100, rot: 8, color: '#ffffff', size: 70, dur: 0.9 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[480kg]の力', y: 450, size: 88, border: RED, sub: '風速10m（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.wind + 3.0; return lt > t0 ? [{ t: t0, text: '大人8人ごと飛んでいく', x: 540, y: 620, h: 90, bg: YEL }] : []; },
    act(lt, s) { const u = event(lt, s, 0.55); if (lt > 2.0) { u.reach('R', V(2.5, 3.5, 0.5)); u.hand('R', 'pa'); } } },
  // 9) can't mail it
  { sc: 'st', say: ['mail'], pre: 0.12, pal: ['#ffd6e0', '#fff1f4', '#d0466e'], show: [], hud: ['ゆうパック', '×10'], hudColor: RED, hero2: true,
    note: '上限 3辺合計170cm（日本郵便）',
    cam: { p0: [0.2, 3.0, 10.0], p1: [0.2, 2.9, 9.4], l0: [0.2, 1.8, 0] },
    shake: [[1.2, 0.04, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.2, 'impact_don', -12], [1.4, 'comic_stupid', -12], [2.5, 'text_pa', -11]],
    stamps: [{ t: 1.2, text: '入らない!!', x: 300, y: 1180, rot: -6, color: '#ffffff', size: 64, dur: 1.0 }],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '上限[170cm]', y: 450, size: 88, border: RED, sub: 'ゆうパック 3辺合計' }] : []; },
    tags(lt) { const t0 = this.lt.mail + 2.45; return lt > t0 ? [{ t: t0, text: '袋は16.5m＝上限の約10倍', x: 540, y: 620, h: 86, bg: YEL }] : []; },
    act(lt, s) { const p = s.P.post; p.visible = true; p.position.set(-1.3, 0, 0.8); p.scale.setScalar(1.6);
      const push = 0.5 * ease(k(lt, 0.6, 1.2)) - (lt > 1.2 ? 0.15 * Math.exp(-(lt - 1.2) * 3) : 0);
      pbAt(s, 4.2, 1.6 - push, -0.8, -0.1).rotation.z = 0.04 * Math.sin(lt * 30) * (lt > 1.2 && lt < 1.8 ? 1 : 0);
      const w = s.hero2; w.visible = true; w.position.set(3.3 - push, 0, 0.2); w.rotation.set(0, -1.0, 0); const v = w.userData;
      v.reach('L', V(2.95 - push, 1.2, -0.5)); v.reach('R', V(2.95 - push, 1.6, -0.3)); v.hand('L', 'pa'); v.hand('R', 'pa'); w.userData.body.rotation.x = 0.25;
      v.face(lt > 1.2 ? { lid: 0.85, brow: -1, browY: 1, look: [-0.5, 0], mouth: 'flat' } : { lid: 0.2, brow: 1, look: [-0.6, 0.2], mouth: 'o', open: 0.4 });
      const u = heroAt(s, -0.2, 0, 2.0, 0.15); u.reach('R', V(-0.9, 1.6, 1.5)); u.hand('R', 'choki'); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
      u.face(lt > 1.2 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0.3], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: -0.5, browY: 1, look: [0.5, 0.3], mouth: 'flat' }); } },
  // 10) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0e4', '#effbf6', '#1aa37a'], show: [], hud: ['金額', '2万円のまま'], hudColor: RED,
    note: 'お札の大きさで金額は変わらない',
    cam: { p0: [0.0, 2.8, 8.4], p1: [0.0, 2.7, 7.8], l0: [0.0, 1.3, -0.4] },
    sfx: [[0.3, 'comic_pico', -12], [1.5, 'sparkle', -15], [3.1, 'comic_shock2', -13], [4.6, 'coin_toss', -13], [5.3, 'comic_stupid', -12]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 3.1; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：お札も100倍の大きさ', x: 540, y: 470, h: 74, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：金額は2万円のまま', x: 540, y: 600, h: 78, bg: RED, fg: '#ffffff' }); return r; },
    act(lt, s) { const late = lt > 3.0; const u = heroAt(s, 0.9, 0, 1.4, -0.3);
      const b = s.P.yen, b2 = s.P.yen2; for (const [o, i] of [[b, 0], [b2, 1]]) { o.visible = true; o.scale.setScalar(2.2); o.position.set(-1.2 + i * 0.25, 1.2 + i * 0.3 + 0.08 * Math.sin(lt * 2 + i), -1.2 - i * 0.2); o.rotation.set(0, 0.25, 0.1 - i * 0.15); }
      if (!late) { u.arm('L', 2.7, 0.6, 0.2); u.arm('R', 2.7, 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); s.hero.position.y = 0.12 * Math.abs(Math.sin(lt * 5));
        u.face({ lid: 0.5, brow: 0.6, look: [-0.4, 0.2], mouth: 'smile' }); }
      else { u.reach('R', V(0.0, 1.5, 0.6)); u.hand('R', 'choki'); u.arm('L', 0.2, 0.3, 0.2); u.hand('L', 'pa'); u.head.rotation.z = 0.22;
        u.face(lt > 5.0 ? { lid: 0.9, brow: -1, browY: 1, look: [0, -0.2], mouth: 'flat' } : { lid: 0, brow: -1, browY: 1, look: [-0.5, 0.2], mouth: 'o', open: 0.8 }); } } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.35, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.1, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'ふつうでいい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1495, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.0, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdMini(s, facePt(s, 0.34, -0.45, 0.42)); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa');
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
  pop: true, title: ['もしも[ポチ袋]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['ポチ袋', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
