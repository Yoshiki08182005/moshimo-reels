// ep170_otoshidama2x (pop / arm A1 体の動作が倍々): もしもお年玉をあける速さが1袋ごとに2倍になったら？
// 型は sp_geppu2x / ep167。台本・数字・小道具は自作。正月のお年玉を入り口に。
// 前提（試算）: 1袋目は手を15cm動かして1秒（仮定）、n袋目の時間 = 1/2^(n-1) 秒、速さ = 0.15m/s×2^(n-1)
//   5袋目 0.0625秒 ＜ まばたき約0.1秒 / 10袋目 76.8m/s = 時速276km（新幹線なみ）/ 13袋目 614m/s = 音速340m/sの1.8倍
//   合計時間 1+1/2+1/4+… → 2秒に近づく（5袋で1.94秒）
//   10袋目：手0.4kg（仮定）を15cmで76.8m/sに → 加速度 v²/2d = 19,661m/s²（約2,000G）→ 力 7.9kN ≈ 800kgf ＝ 力士160kg（仮定）×5
//   13袋目：お札1g が 614m/s → 189J ＞ 硬式球145g・時速150km の 126J（1.5倍）
//   お年玉の平均 2万366円（SBI証券 お年玉実態調査 2026）
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep170_otoshidama2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffe0e4', '#fff5f6', '#e0455a'];
const POCHI = M('#e8384f', 0.55), POCHID = M('#b8243a', 0.6), GOLD = M('#ffcf3a', 0.35), WHITE = M('#ffffff', 0.6),
  BILL = M('#eee5c6', 0.7), BILLD = M('#b9a57a', 0.7), BILLG = M('#9fbf9a', 0.7), PUFF = M('#ffffff', 0.9),
  TRAIN = M('#f4f6f8', 0.4), TBLUE = M('#2a64c8', 0.4), TGLASS = M('#1c2a3a', 0.2), IRON = M('#4a4e58', 0.5), CAN = M('#2f8fe0', 0.35), CANT = M('#c8ccd4', 0.3);

// pochi-bukuro: origin at the bottom centre, height 1.0, width 0.65, front = +z
function pochi() { const g = G();
  rbox(0.65, 1.0, 0.06, 0.02, POCHI, 0, 0.5, 0, g);
  rbox(0.66, 0.2, 0.07, 0.02, POCHID, 0, 0.9, 0, g);
  rbox(0.66, 0.045, 0.075, 0.01, GOLD, 0, 0.79, 0, g);
  sph(0.13, WHITE, 0, 0.46, 0.035, g, 1, 1, 0.12);
  sph(0.08, GOLD, -0.06, 0.48, 0.05, g, 1, 0.6, 0.2); sph(0.08, GOLD, 0.06, 0.48, 0.05, g, 1, 0.6, 0.2); sph(0.035, POCHID, 0, 0.47, 0.06, g, 1, 1, 0.4);
  return g; }
// bill (no real design): centre origin, 1.6 x 0.76 in the xy plane
function bill() { const g = G(); rbox(1.6, 0.76, 0.012, 0.004, BILL, 0, 0, 0, g);
  sph(0.2, BILLD, 0.45, 0, 0.007, g, 0.8, 1, 0.05); rbox(0.5, 0.36, 0.004, 0.002, BILLG, -0.25, 0, 0.007, g);
  rbox(1.5, 0.04, 0.004, 0.002, BILLD, 0, 0.3, 0.007, g); rbox(1.5, 0.04, 0.004, 0.002, BILLD, 0, -0.3, 0.007, g); return g; }
function bills(n) { const g = G(); g.userData.b = []; for (let i = 0; i < n; i++) { const b = bill(); b.scale.setScalar(0.1); g.add(b); g.userData.b.push(b); } return g; }
// shock ring of puffs (in the yz plane, expands along +x)
function ring() { const g = G(); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; sph(0.09, PUFF, 0, Math.sin(a), Math.cos(a), g); } return g; }
function train() { const g = G(); rbox(6.0, 0.9, 0.9, 0.3, TRAIN, 0, 0.75, 0, g); sph(0.45, TRAIN, 3.0, 0.62, 0, g, 2.6, 0.8, 1.0);
  rbox(6.02, 0.12, 0.92, 0.04, TBLUE, 0, 0.5, 0, g); rbox(0.5, 0.2, 0.7, 0.08, TGLASS, 3.6, 0.9, 0, g);
  for (let i = 0; i < 7; i++) rbox(0.35, 0.22, 0.92, 0.05, TGLASS, -2.5 + i * 0.75, 0.95, 0, g); return g; }
function weights() { const g = G(); for (let i = 0; i < 5; i++) { cyl(0.34, 0.34, 0.16, IRON, 0, 0.09 + i * 0.18, 0, g); cyl(0.08, 0.08, 0.17, M('#2a2d33', 0.5), 0, 0.09 + i * 0.18, 0, g); } return g; }
function can() { const g = G(); cyl(0.11, 0.11, 0.3, CAN, 0, 0.15, 0, g); cyl(0.1, 0.1, 0.02, CANT, 0, 0.305, 0, g); rbox(0.23, 0.05, 0.23, 0.02, CANT, 0, 0.15, 0, g).scale.set(0.98, 1, 0.98); return g; }
function table() { const g = G(); rbox(1.8, 0.08, 0.9, 0.03, M('#a86b3c', 0.7), 0, 0.5, 0, g); for (const x of [-0.8, 0.8]) for (const z of [-0.35, 0.35]) rbox(0.07, 0.5, 0.07, 0.02, M('#7a4a28', 0.7), x, 0.25, z, g); return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('pb', pochi()); reg('pb2', pochi()); reg('row', (() => { const g = G(); g.userData.p = []; for (let i = 0; i < 5; i++) { const p = pochi(); p.scale.setScalar(0.24); g.add(p); g.userData.p.push(p); } return g; })());
  reg('fly', (() => { const g = bills(8); g.userData.b.forEach(b => b.scale.setScalar(0.22)); return g; })()); reg('stack', bills(10)); reg('ring', ring()); reg('train', train()); reg('wt', weights()); reg('can', can()); reg('table', table());
}
const PROPS = ['pb', 'pb2', 'row', 'fly', 'stack', 'ring', 'train', 'wt', 'can', 'table'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
// pochi held in the right hand (hand grips the bottom)
function holdP(s, w, p, name = 'pb', sc = 0.2) { const u = w.userData; u.reach('R', p); u.hand('R', 'gu');
  const d = s.P[name]; d.visible = true; d.scale.setScalar(sc); d.position.copy(p).add(V(0, -0.02, 0.02)); d.rotation.set(0, w.rotation.y, 0.1); return d; }
// cold-open event (replayed in "b13"): the pochi is ripped open at Mach 1.8, bills + shock ring blow the friend into the sky
function rip(lt, s, t0) {
  const u = heroAt(s, -0.75, 0, 0.5, 0.55); const on = lt >= t0;
  const hp = facePt(s, 0.32, -0.55, 0.42);
  holdP(s, s.hero, hp);
  // left hand pulls the bill: slow before, a blur after
  const lp = on ? hp.clone().add(V(0.3, 0.12, 0.15)) : hp.clone().add(V(-0.05, 0.1, 0.06));
  u.reach('L', lp); u.hand('L', on ? 'pa' : 'gu');
  const e = k(lt, t0, t0 + 1.2); const f = s.P.fly; f.visible = on && e < 1;
  f.userData.b.forEach((b, i) => { const ang = (i - 3.5) * 0.12; const d = 0.3 + e * (6 + i * 0.5);
    b.position.set(hp.x + d * Math.cos(ang), hp.y + 0.15 + d * Math.sin(ang) * 0.6 + 0.6 * e, hp.z - d * 0.35); b.rotation.set(lt * (9 + i), lt * (7 + i * 2), i); });
  const r = s.P.ring; const re = k(lt, t0, t0 + 0.7); r.visible = on && re < 1; r.position.set(hp.x + 0.2 + 2.2 * re, hp.y + 0.1, hp.z); r.scale.setScalar(0.2 + 2.6 * re); r.rotation.set(0, -0.4, 0);
  const w = s.hero2; w.visible = true; const fe = k(lt, t0 + 0.05, t0 + 1.0) ** 0.7; const v = w.userData;
  w.position.set(0.7 + 2.8 * fe, 3.4 * Math.sin(Math.PI * 0.5 * fe), 0.25 - 1.0 * fe); w.rotation.set(0, -0.6 + 6 * fe, -0.6 * fe);
  if (!on) { v.arm('L', 0.6, 0.4, 0.2); v.arm('R', 1.5, 0.6, 0.9); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.2, brow: 0.5, look: [-0.6, -0.1], mouth: 'smile' }); }
  else { v.arm('L', 2.6, 0.9, 0.3); v.arm('R', 2.6, 0.9, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 1 }); }
  if (!on) u.face({ lid: 0.3, brow: 0.5, look: [0.4, -0.3], mouth: 'smile' });
  else if (lt < t0 + 1.2) { u.head.rotation.x = -0.1; u.face({ lid: 0, brow: -1, browY: 1, look: [0.7, 0.3], mouth: 'o', open: 1 }); }
  else u.face({ lid: 0.4, brow: 0.6, look: [0.6, 0.2], mouth: 'smile' });
  return u;
}
const plan = [
  // 0) cold open: Mach-speed rip, friend flies away -> push in "…いただきました♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.1, 2.6, 8.5], p1: [-0.5, 1.48, 3.9], l0: [0.1, 1.3, 0], l1: [-0.72, 1.42, 0.5], hold: 1.4, dur: 2.2 },
    shake: [[0.3, 0.08, 0.6]], lines: [[0.3, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -12], [0.3, 'impact_doon', -9], [0.4, 'whoosh_gust', -12], [0.9, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.3, text: 'パァン!!', x: 640, y: 1300, rot: -6, color: YEL, size: 96, dur: 0.9 },
      { t: 0.85, text: 'うわぁ〜!', x: 760, y: 560, rot: 8, color: '#ffffff', size: 70, dur: 0.8 },
      { t: 2.2, text: '…いただきました♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 58, dur: 0.8 }],
    act(lt, s) { const u = rip(lt, s, 0.3);
      if (lt > 1.6) { s.hero.rotation.y = 0.2; holdP(s, s.hero, facePt(s, 0.3, -0.5, 0.45)); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); u.face({ lid: 0.45, brow: 0.6, look: [0.1, 0.1], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.9, 'comic_boyon', -12]],
    stamps: [{ t: 2.9, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdP(s, s.hero, facePt(s, 0.3, -0.55, 0.45));
      u.arm('L', lt > 2.9 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.9 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 2) 1st: 1 second, normal
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['1袋目', '1秒'],
    cam: { p0: [0.1, 1.6, 4.4], p1: [0.1, 1.55, 4.1], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'whoosh_slide', -14], [2.6, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1袋目[1秒]', y: 450, size: 90, border: CY, sub: 'お年玉の平均2万366円（SBI証券 2026）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 2.5; return lt > t0 ? [{ t: t0, text: 'ふつうのあけ方', x: 540, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.1); const hp = facePt(s, 0.28, -0.6, 0.45); holdP(s, s.hero, hp);
      const e = ease(k(lt, 0.9, 2.0)); const b = s.P.stack; b.visible = true; b.userData.b.forEach((x, i) => { x.visible = i === 0; });
      const bp = hp.clone().add(V(0, 0.16 + 0.14 * e, 0.03)); b.userData.b[0].position.copy(bp); b.userData.b[0].rotation.set(0, 0, Math.PI / 2 - 0.1);
      u.reach('L', bp.clone().add(V(-0.02, 0.05, 0.03))); u.hand('L', 'gu');
      u.face(lt > 2.0 ? { lid: 0.5, brow: 0.6, look: [0.3, 0.2], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.4, -0.4], mouth: 'o', open: 0.3 }); } },
  // 3) 5th: 0.06 s, faster than a blink (friend blinks, the pochi is already open)
  { sc: 'st', say: ['b5'], pre: 0.12, pal: ['#c9f0ff', '#eefaff', '#2a9ad8'], show: [], hud: ['5袋目', '0.06秒'], hudColor: YEL, hero2: true,
    cam: { p0: [0.0, 1.65, 5.4], p1: [0.0, 1.6, 5.0], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_switch1', -12], [3.5, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '5袋目[0.06秒]', y: 450, size: 86, border: CY, sub: '1秒÷2⁴（試算）' }] : []; },
    tags(lt) { const a = this.lt.b5 + 1.9; return lt > a ? [{ t: a, text: 'まばたき 約0.1秒', x: 290, y: 1470, h: 84, bg: '#ffffff' }, { t: a + 0.4, text: 'あなた 0.06秒', x: 780, y: 1470, h: 84, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.65, 0, 0.3, 0.35); const hp = facePt(s, 0.3, -0.55, 0.45); holdP(s, s.hero, hp);
      const open = lt > 1.0; const b = s.P.stack; b.visible = open; b.userData.b.forEach((x, i) => { x.visible = i === 0; });
      const bp = hp.clone().add(V(0.05, 0.32, 0.05)); b.userData.b[0].position.copy(bp); b.userData.b[0].rotation.set(0, 0, Math.PI / 2 - 0.1);
      if (open) { u.reach('L', bp.clone().add(V(-0.02, 0.05, 0.03))); u.hand('L', 'gu'); } else { u.arm('L', 0.5, 0.4, 0.2); u.hand('L', 'pa'); }
      u.face(open ? { lid: 0.3, brow: 0.7, look: [0.6, 0.1], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.3, -0.4], mouth: 'flat' });
      const w = s.hero2; w.visible = true; w.position.set(0.7, 0, 0.2); w.rotation.set(0, -0.45, 0); const v = w.userData;
      v.arm('L', 0.5, 0.4, 0.2); v.arm('R', lt > 3.4 ? 2.6 : 0.5, 0.5, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa');
      const blink = lt > 0.95 && lt < 1.1;
      v.face(lt > 3.4 ? { lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 0.9 } : { lid: blink ? 1 : 0.2, brow: 0.3, look: [-0.6, -0.2], mouth: 'flat' }); } },
  // 4) 10th: 276 km/h, as fast as a bullet train
  { sc: 'st', say: ['b10'], pre: 0.12, pal: ['#d8f0c8', '#f4fff0', '#3fae4a'], show: [], hud: ['10袋目', '時速276km'], hudColor: YEL,
    cam: { p0: [0.2, 1.7, 6.6], p1: [0.2, 1.65, 6.2], l0: [0.2, 1.2, 0] },
    lines: [[1.2, 1.2]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_gust', -11], [3.3, 'comic_boyon', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '10袋目[時速276km]', y: 450, size: 80, border: CY, sub: '手の速さ 0.15m/秒×2⁹（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b10 + 3.3; return lt > t0 ? [{ t: t0, text: '新幹線なみ', x: 540, y: 1460, h: 104, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.1, 0, 1.0, 0.1); const hp = facePt(s, 0.3, -0.55, 0.45); holdP(s, s.hero, hp);
      const sw = Math.sin(lt * 40); u.reach('L', hp.clone().add(V(-0.1 + 0.12 * sw, 0.15 + 0.1 * sw, 0.08))); u.hand('L', 'pa');
      u.face({ lid: 0.1, brow: 0.6, look: [0.2, 0.1], mouth: 'o', open: 0.5 });
      const t = s.P.train; t.visible = true; const e = k(lt, 0.6, 4.2); t.position.set(-9 + 18 * e, 0, -1.3); t.scale.setScalar(1); } },
  // 5) 13th: past the speed of sound (replay of the cold open)
  { sc: 'st', say: ['b13'], pre: 0.12, pal: HOOK, show: [], hud: ['13袋目', '音速1.8倍'], hudColor: RED, hero2: true,
    cam: { p0: [0.1, 2.6, 8.5], p1: [0.1, 2.5, 8.1], l0: [0.1, 1.3, 0] },
    shake: [[1.3, 0.06, 0.5]], lines: [[1.3, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.3, 'impact_doon', -10], [1.4, 'whoosh_gust', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '13袋目[秒速614m]', y: 450, size: 82, border: RED, sub: '音速340m/秒の1.8倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b13 + 3.2; return lt > t0 ? [{ t: t0, text: 'お札で衝撃波', x: 540, y: 1460, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.3, text: 'パァン!', x: 800, y: 1050, rot: 8, color: RED, size: 72, dur: 0.8 }],
    act(lt, s) { rip(lt, s, 1.3); } },
  // 6) total: 2 seconds no matter how many
  { sc: 'st', say: ['sum'], pre: 0.12, pal: ['#fff0a0', '#fffbe0', '#ffb000'], show: [], hud: ['合計', '2秒'], hudColor: YEL,
    cam: { p0: [0.1, 1.6, 5.0], p1: [0.1, 1.55, 4.7], l0: [0.1, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_switch2', -13], [1.6, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '合計[2秒]', y: 450, size: 92, border: CY, sub: '1＋½＋¼＋…→2秒（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.sum + 1.6; return lt > t0 ? [{ t: t0, text: '5袋でも1.94秒', x: 540, y: 1460, h: 96, bg: '#ffffff' }] : []; },
    act(lt, s) { const u = heroAt(s, -0.55, 0, 0.2, 0.3); const tb = s.P.table; tb.visible = true; tb.position.set(0.55, 0, 0.1); tb.scale.setScalar(0.9);
      const r = s.P.row; r.visible = true; r.position.set(0, 0, 0); r.userData.p.forEach((p, i) => { const op = lt > 0.6 + i * 0.25; p.position.set(-0.1 + i * 0.3, 0.54, 0.15); p.rotation.set(op ? -0.9 : 0, 0, 0); });
      u.reach('R', V(0.1, 0.62, 0.3)); u.hand('R', 'pa'); u.arm('L', lt > 1.6 ? 1.5 : 0.5, 0.6, 0.8); u.hand('L', lt > 1.6 ? 'choki' : 'pa');
      u.face(lt > 1.6 ? { lid: 0.45, brow: 0.7, look: [0.2, 0.2], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.6, -0.4], mouth: 'o', open: 0.3 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdP(s, s.hero, facePt(s, 0.35, -0.8, 0.4)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) 800 kgf on the hand = 5 sumo wrestlers
  { sc: 'st', say: ['te'], pre: 0.12, pal: ['#d0c4ff', '#f1eeff', '#7a4cff'], show: [], hud: ['手の力', '800kg'], hudColor: RED,
    cam: { p0: [0.1, 1.7, 5.4], p1: [0.1, 1.65, 5.0], l0: [0.1, 1.35, 0] },
    shake: [[1.1, 0.04, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [1.1, 'giant_step', -11], [3.9, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '手に[800kg]', y: 450, size: 88, border: RED, sub: '手0.4kg・約2000G（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.te + 3.0; return lt > t0 ? [{ t: t0, text: 'お相撲さん5人分', x: 540, y: 1460, h: 96, bg: YEL }] : []; },
    note: '力士1人160kg（仮定）',
    act(lt, s) { const u = heroAt(s, -0.35, 0, 0.3, 0.25); const e = ease(k(lt, 0.7, 1.1)); const hp = facePt(s, 0.45, -0.75, 0.4);
      const sink = 0.12 * e + 0.02 * Math.sin(lt * 30) * e; const p = hp.clone().add(V(0, -sink, 0));
      u.reach('L', p); u.hand('L', 'pa'); u.arm('R', 0.5, 0.5, 0.3); u.hand('R', 'pa');
      const w = s.P.wt; w.visible = true; w.scale.setScalar(0.5); w.position.copy(p).add(V(0, 0.06 + 1.2 * (1 - e), 0));
      u.body.rotation.z = -0.06 * e;
      u.face(e > 0.5 ? { lid: 0.5, brow: -1, browY: 1, look: [0.5, 0.2], mouth: 'o', open: 0.5 } : { lid: 0.2, brow: 0.2, look: [0.5, 0.4], mouth: 'flat' }); } },
  // 9) the 13th bill beats a pro fastball
  { sc: 'st', say: ['satsu'], pre: 0.12, pal: ['#ffd8b0', '#fff3e6', '#ff8a2a'], show: [], hud: ['お札1枚', '189J'], hudColor: RED,
    cam: { p0: [0.3, 1.6, 5.6], p1: [0.3, 1.55, 5.2], l0: [0.3, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'whoosh_swing', -12], [1.6, 'impact_don', -11], [2.6, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[プロの速球]超え', y: 450, size: 84, border: RED, sub: 'お札1g・秒速614m＝189J（試算）' }] : []; },
    note: '硬式球145g・時速150km＝126J（試算）',
    stamps: [{ t: 1.6, text: 'カーン!', x: 820, y: 1080, rot: 8, color: RED, size: 72, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.35, 0, 0.4, 0.5); const hp = facePt(s, 0.3, -0.55, 0.45); holdP(s, s.hero, hp);
      const tb = s.P.table; tb.visible = true; tb.position.set(1.0, 0, -0.1); tb.scale.setScalar(0.7);
      const c = s.P.can; c.visible = true; const ce = k(lt, 1.6, 2.6); c.position.set(1.0 + 2.5 * ce, 0.38 + 2.0 * Math.sin(Math.PI * 0.6 * ce), -0.1 - 1.5 * ce); c.rotation.set(0, 0, -8 * ce);
      const b = s.P.stack; const be = k(lt, 1.4, 1.6); b.visible = lt > 1.4 && lt < 2.4; b.userData.b.forEach((x, i) => { x.visible = i === 0; });
      b.userData.b[0].position.copy(hp.clone().lerp(V(1.0, 0.55, -0.1), be)); b.userData.b[0].rotation.set(0, 0.4, lt * 12);
      u.reach('L', hp.clone().add(lt > 1.4 ? V(0.3, 0.1, 0.1) : V(0, 0.12, 0.05))); u.hand('L', lt > 1.4 ? 'pa' : 'gu');
      u.face(lt > 1.6 ? { lid: 0, brow: -1, browY: 1, look: [0.7, 0], mouth: 'o', open: 0.9 } : { lid: 0.2, brow: 0.4, look: [0.5, -0.3], mouth: 'flat' }); } },
  // 10) good news / bad news: thank-you first, but counting takes just as long
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9e8ff', '#eef7ff', '#3f8fd8'], show: [], hud: ['数える時間', 'そのまま'], hudColor: RED, hero2: true,
    cam: { p0: [0.0, 1.7, 5.8], p1: [0.0, 1.65, 5.4], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'end_kira', -13], [2.4, 'text_pa', -11], [4.2, 'comic_fall', -12]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.3; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：お礼は一番乗り', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：数えるのは遅いまま', x: 540, y: 600, h: 80, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 1.0, text: 'ありがとう!', x: 300, y: 1120, rot: -6, color: '#ffffff', size: 62, dur: 1.1 }, { t: 4.2, text: '1まい…2まい…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 56, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.45, 0, 0.3, 0.3); const w = s.hero2; w.visible = true; w.position.set(0.75, 0, 0.1); w.rotation.set(0, -0.5, 0); const v = w.userData;
      if (lt < 2.3) { u.arm('L', 1.0, 0.3, 0.9); u.arm('R', 1.0, 0.3, 0.9); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.x = 0.35 * Math.sin(Math.PI * k(lt, 0.6, 1.8)); u.face({ lid: 0.6, brow: 0.7, look: [0.5, 0], mouth: 'smile' });
        v.arm('L', 0.5, 0.4, 0.2); v.arm('R', 0.5, 0.4, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.3, brow: 0.6, look: [-0.5, 0], mouth: 'smile' }); }
      else { const b = s.P.stack; b.visible = true; const hp = facePt(s, 0.28, -0.7, 0.42); const n = Math.floor(k(lt, 2.4, 5.0) * 4);
        b.userData.b.forEach((x, i) => { x.position.copy(hp).add(V(0, 0.005 * i, 0)); x.rotation.set(-Math.PI / 2 + 0.3, 0, s.hero.rotation.y); x.visible = i >= n; if (i < n) { x.visible = true; x.position.copy(hp).add(V(-0.3, -0.05 + 0.004 * i, 0.1)); } });
        u.reach('R', hp.clone().add(V(0, -0.03, 0))); u.hand('R', 'pa'); u.reach('L', hp.clone().add(V(-0.05 - 0.1 * Math.abs(Math.sin(lt * 2.5)), 0.05, 0.03))); u.hand('L', 'gu');
        u.face({ lid: 0.55, brow: -0.5, look: [0.2, -0.6], mouth: 'flat' });
        v.arm('L', 0.5, 0.4, 0.2); v.arm('R', 1.5, 0.6, 0.9); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.6, brow: -0.6, look: [-0.5, -0.3], mouth: 'flat' }); } } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 520, h: 104, bg: CY }, { t: t0 + 0.2, text: 'ふつうでいい', x: 770, y: 520, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1410, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1490, h: 64, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdP(s, s.hero, facePt(s, 0.32, -0.6, 0.45));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  for (const n of ['fly', 'stack']) s.P[n].userData.b.forEach(d => { d.visible = true; });
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[お年玉]をあける速さが', '1袋ごとに[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['お年玉', '×2ずつ'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
