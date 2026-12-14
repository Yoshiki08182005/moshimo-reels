// ep114_osu10x (pop / arm B 体の能力が一発で10倍): もしも押す力が一発で10倍になったら？
// 型は sp_geppu2x / ep107。台本・数字・小道具は自作。
// 前提（試算）: ふつうの押す力 30kg重（仮定）→ 300kg重 = 2,940N ＝ 大人4人分（1人75kg）
//   自販機 中身入り500kg（仮定）×床の摩擦0.5 = 250kg重 → 300kg重なら動く
//   車1.2t・転がり抵抗0.015（176N）：a = (2940-176)/1200 = 2.30 m/s² → 時速25km（6.94m/s）まで3.0秒
//   おしくらまんじゅう：30kg重×10人 = 300kg重
//   落とし穴：体重60kg×靴と床の摩擦0.5 = 30kg重までしか踏ん張れない（作用・反作用）／凍った道 摩擦0.1 → 6kg重
//   肩ポン：ふつう5kg重（仮定）→ 50kg重 ＞ 友だち60kgが踏ん張れる30kg重
import { run, THREE, V, clamp, ease, lerp } from '../engine/core.js';
import { buildToyStage, toyGuy, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep114_osu10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffb36b', '#fff1e2', '#ffffff'];
const ICE = new THREE.MeshStandardMaterial({ color: '#bfeaff', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.85 });
const CANC = ['#ff5a4f', '#35a0ff', '#ffd23a', '#4fc36a', '#ff8ad0', '#ffffff'];

function jihanki() { const g = G();
  rbox(0.8, 1.65, 0.6, 0.05, '#e8433a', 0, 0.825, 0, g);
  rbox(0.62, 0.62, 0.04, 0.02, '#f4f7ff', -0.03, 1.2, 0.3, g);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) cyl(0.045, 0.045, 0.16, CANC[(i + r * 2) % 6], -0.25 + i * 0.145, 1.0 + r * 0.3, 0.33, g);
  for (let i = 0; i < 4; i++) rbox(0.08, 0.04, 0.03, 0.01, '#3a3f4c', -0.25 + i * 0.145, 0.9, 0.33, g);
  rbox(0.1, 0.3, 0.03, 0.01, '#3a3f4c', 0.3, 1.1, 0.32, g);
  rbox(0.55, 0.16, 0.05, 0.02, '#22252d', -0.03, 0.3, 0.3, g);
  return g; }
function toyCar(color = '#3f8cff') { const g = G();
  rbox(1.5, 0.42, 0.8, 0.12, color, 0, 0.38, 0, g); rbox(0.82, 0.36, 0.72, 0.12, color, -0.1, 0.72, 0, g);
  rbox(0.74, 0.26, 0.74, 0.06, M('#2c3b6b', 0.25), -0.1, 0.74, 0, g);
  const wheels = [];
  for (const x of [-0.48, 0.48]) for (const z of [-0.4, 0.4]) { const w = cyl(0.17, 0.17, 0.12, '#22252d', x, 0.17, z, g); w.rotation.x = Math.PI / 2; wheels.push(w); }
  sph(0.06, '#fff3a8', 0.75, 0.45, 0.25, g); sph(0.06, '#fff3a8', 0.75, 0.45, -0.25, g);
  g.userData.wheels = wheels; return g; }
function crowd() { const g = G(); g.userData.items = [];
  ['#4fc36a', '#c79bff', '#35a0ff'].forEach((c, i) => { const p = toyGuy({ top: c, hair: '#3b2a20', seed: 0.3 + i * 0.2 }); p.position.set(0.45 + i * 0.42, 0, -0.15 - i * 0.12); p.rotation.y = -Math.PI / 2; p.scale.setScalar(0.92); g.add(p); g.userData.items.push(p); });
  return g; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('jhk', jihanki());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 6; i++) { const c = cyl(0.045, 0.045, 0.16, CANC[i], 0, 0, 0, g); g.userData.items.push(c); } reg('cans', g); }
  reg('can', cyl(0.05, 0.05, 0.17, '#35a0ff'));
  reg('qcar', toyCar());
  { const g = G(); for (let i = 0; i < 9; i++) sph(0.32, '#ffffff', -0.9 + (i % 5) * 0.45, 0.05, (i < 5 ? 0.45 : -0.45), g, 1.2, 0.55, 0.9); reg('snowq', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 10; i++) { const m = sph(0.08, '#ffffff', 0, 0, 0, g); g.userData.items.push(m); } reg('puff', g); }
  reg('squad', crowd());
  { const g = G(); rbox(0.3, 2.0, 1.6, 0.04, '#ffe1b0', 0, 1.0, 0, g); reg('wallq', g); }
  { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.02, 40), ICE); m.receiveShadow = true; reg('ice', m); }
  { const g = G(); for (let i = 0; i < 3; i++) { const m = cyl(0.012, 0.012, 0.16, '#22252d', (i - 1) * 0.1, 0, 0, g); m.rotation.z = (i - 1) * 0.4; } reg('marks', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.35, 4, 8), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false })); m.rotation.z = Math.PI / 2; g.add(m); g.userData.items.push(m); } reg('speed', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
function h2At(s, x = 0, y = 0, z = 0, ry = 0) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); return w.userData; }
function pushPose(u, a = 1) { u.arm('L', 1.45 * a + 0.2, 0.15, 0.25); u.arm('R', 1.45 * a + 0.2, 0.15, 0.25); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.x = 0.18 * a; }
function speedAt(s, x, y, z, dir = -1) { const g = s.P.speed; g.visible = true; g.position.set(x, y, z); g.userData.items.forEach((m, i) => m.position.set(dir * 0.25 * (i % 2), (i - 1.5) * 0.18, 0)); }

// cold open / payoff: a light push on the vending machine -> it slides, tips and flies off; cans shower
const JX = 0.15, JZ = -0.2;
const coldOpen = (lt, s, tP = 0.22, turnAt = 1.3) => {
  const turn = ease(k(lt, turnAt, turnAt + 0.5));
  const u = heroAt(s, -0.78, 0, 0.15, lerp(Math.PI / 2, 0.2, turn)); const d = Math.max(0, lt - tP);
  const j = s.P.jhk; j.visible = true;
  j.position.set(JX + d * 2.2 + d * d * 1.5, d * d * 3.2, JZ - d * 0.6); j.rotation.set(-d * 1.2, 0, -d * 2.4); j.visible = d < 1.1;
  if (turn < 0.05) { const a = lt < tP ? ease(k(lt, 0, tP)) : 1 - ease(k(lt, tP + 0.3, tP + 0.7)); pushPose(u, a); }
  else { u.arm('L', 0.3, 0.3, 0.3); u.hand('L', 'pa'); u.arm('R', 1.5, 0.25, 1.5); u.hand('R', 'gu'); const c = s.P.can; c.visible = true; c.position.copy(u.handPos('R')).add(V(0, 0.08, 0)); }
  const cans = s.P.cans; cans.visible = d > 0 && d < 1.6;
  cans.userData.items.forEach((c, i) => { const a = i * 1.05; c.position.set(JX + Math.cos(a) * d * 1.4, 1.2 + d * (2.2 + i * 0.25) - 4.5 * d * d, JZ + 0.3 + Math.sin(a) * d * 0.8); c.rotation.set(d * 9 + i, d * 6, 0); });
  const v = h2At(s, 0.85, 0, 0.45, -0.5), hp = lt > tP + 0.05;
  if (hp) { v.body.rotation.x = -0.15; v.arm('L', 2.6, 0.5, 0.3); v.arm('R', 2.6, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.2, 0.7], mouth: 'o', open: 1 }); }
  else { v.arm('L', 0.4, 0.5, 0.3); v.arm('R', 0.4, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.3, brow: 0.5, look: [-0.5, 0], mouth: 'smile' }); }
  return { u, turn };
};

const plan = [
  // 0) cold open (flash-forward of #2): push -> the vending machine flies away -> push in: "…出た♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.1, 1.7, 6.6], p1: [-0.7, 1.45, 2.7], l0: [0.1, 1.0, 0], l1: [-0.74, 1.38, 0.15], hold: 1.3, dur: 1.3 },
    shake: [[0.24, 0.08, 0.6]], lines: [[0.23, 0.8]],
    sfx: [[0.05, 'whoosh_swing', -13], [0.22, 'impact_doon', -8], [0.3, 'whoosh_gust', -10], [0.5, 'coin_toss', -12], [1.0, 'sparkle', -9], [1.4, 'whoosh_slide', -13], [2.2, 'text_tin', -11]],
    stamps: [{ t: 0.24, text: 'ドッカーン!!', x: 640, y: 880, rot: 8, color: YEL, size: 108, dur: 0.9 },
      { t: 1.0, text: '☆キラーン', x: 800, y: 360, rot: 10, color: '#fff3a8', size: 70, dur: 0.65 },
      { t: 2.15, text: '…出た♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 70, dur: 0.85 }],
    act(lt, s) { const { u, turn } = coldOpen(lt, s);
      if (turn > 0.05) u.face(lt > 2.0 ? { lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.5, 0.3], mouth: 'o', open: 0.3 });
      else u.face({ lid: 0.2, brow: 0.6, look: [0.5, 0], mouth: 'flat' });
      if (turn > 0.5) u.head.rotation.z = 0.12 * ease(k(lt, 2.0, 2.3)); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ff8a5a'], show: [],
    cam: { p0: [0.1, 1.45, 4.7], p1: [0.1, 1.4, 4.4], l0: [0.1, 1.2, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '10倍!?', x: 790, y: 1100, rot: 8, color: RED, size: 72, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.3); const up = lt > 2.2;
      if (up) { pushPose(u, 1); u.body.rotation.x = 0; } else { u.arm('L', 0.4, 0.4, 0.3); u.arm('R', 0.4, 0.4, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); }
      u.face(up ? { lid: 0, brow: 0.8, look: [0, 0], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: 0.6, look: [0.3, -0.2], mouth: 'smile' }); } },
  // 2) 30 -> 300 kg = 4 adults
  { sc: 'st', say: ['fact'], pre: 0.12, pal: ['#8fd3ff', '#eef6ff', '#ffd23a'], show: [], hud: ['押す力', '300kg'],
    cam: { p0: [0.35, 1.6, 6.3], p1: [0.35, 1.55, 5.9], l0: [0.35, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.7, 'whoosh_slide', -11], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '30kg → [300kg]', y: 430, size: 80, border: CY, sub: 'ふつうの押す力（仮定）×10（試算）' }] : []; },
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: '大人4人分', x: 540, y: 1500, h: 110, bg: YEL }] : []; },
    act(lt, s) { const c = s.P.squad; c.visible = true; const sl = ease(k(lt, 1.6, 2.6)) * 0.6; c.position.set(0.25 + sl, 0, 0.2);
      c.userData.items.forEach((p, i) => { const w = p.userData; w.arm('L', 0.3, 0.4, 0.2); w.arm('R', 0.3, 0.4, 0.2); w.hand('L', 'pa'); w.hand('R', 'pa'); p.rotation.z = -0.12 * k(lt, 1.6, 1.9);
        w.face(lt > 1.7 ? { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.3, look: [-0.5, 0], mouth: 'smile' }); });
      const u = heroAt(s, -0.5 + sl, 0, 0.35, Math.PI / 2 - 0.35); pushPose(u, ease(k(lt, 1.2, 1.6)));
      u.face(lt > 1.6 ? { lid: 0.3, brow: 0.8, look: [0.3, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.6, look: [0.6, 0], mouth: 'flat' }); } },
  // 3) vending machine 500 kg slides (cold-open payoff)
  { sc: 'st', say: ['jihanki'], pre: 0.12, hold: 0.3, pal: HOOK, show: [], hero2: true, hud: ['自販機', '500kg'], hudColor: YEL,
    cam: { p0: [0.1, 1.7, 6.6], p1: [0.1, 1.68, 6.3], l0: [0.1, 1.0, 0] },
    shake: [[1.95, 0.06, 0.5]], lines: [[1.95, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [1.7, 'whoosh_swing', -12], [1.95, 'impact_doon', -9], [2.1, 'coin_toss', -12], [2.8, 'sparkle', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '自販機[500kg]も 動く', y: 430, size: 72, border: YEL, sub: '中身入り（仮定）×床の摩擦0.5＝250kg（試算）' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: 'ズズーッ', x: 540, y: 1500, h: 110, bg: CY }] : []; },
    stamps: [{ t: 1.95, text: 'ドッカーン!', x: 660, y: 880, rot: 8, color: YEL, size: 84, dur: 0.8 }],
    act(lt, s) { const { u } = coldOpen(lt, s, 1.95, 99); u.face(lt > 2.1 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0.6], mouth: 'o', open: 0.6 } : { lid: 0.2, brow: 0.6, look: [0.5, 0], mouth: 'flat' }); } },
  // 4) push a car: 25 km/h in 3 s
  { sc: 'st', say: ['car'], pre: 0.12, pal: ['#7fd0c0', '#e6f7f3', '#ffd23a'], show: [], hud: ['車1.2トン', '3秒'], hudColor: YEL,
    cam: { p0: [-0.3, 1.6, 6.6], p1: [-0.3, 1.55, 6.2], l0: [-0.3, 0.9, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_slide', -11], [2.3, 'whoosh_gust', -11], [3.4, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[3秒]で 時速25km', y: 430, size: 76, border: YEL, sub: '1.2トン・平らな道（試算）' }] : []; },
    tags(lt) { const t0 = 3.3; return lt > t0 ? [{ t: t0, text: 'ふつう 時速2km', x: 280, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: '自転車なみ', x: 790, y: 1500, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const d = Math.max(0, lt - 0.9), x = Math.min(0.8, 0.35 * d * d);
      const c = s.P.qcar; c.visible = true; c.position.set(-0.35 + x, 0, -0.2); c.userData.wheels.forEach(w => { w.rotation.y = x * 6; });
      const u = heroAt(s, -1.5 + x, 0, -0.05, Math.PI / 2 - 0.3); pushPose(u, ease(k(lt, 0.4, 0.9)));
      if (d > 0.5) speedAt(s, -1.95 + x, 1.0, -0.05);
      u.face(d > 0.3 ? { lid: 0.2, brow: 0.9, look: [0.6, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.7, look: [0.6, 0], mouth: 'flat' }); } },
  // 5) stuck in snow -> out alone
  { sc: 'st', say: ['yuki'], pre: 0.12, hold: 0.3, pal: ['#9fc3ff', '#f2f7ff', '#ffffff'], show: [], hud: ['雪にはまった車', 'ひとりで'], hudColor: YEL,
    cam: { p0: [-0.2, 1.8, 6.4], p1: [-0.2, 1.75, 6.0], l0: [-0.2, 0.8, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'impact_don', -11], [1.3, 'whoosh_gust', -11], [2.3, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひとりで[押し出せる]', y: 430, size: 74, border: CY, sub: 'ふつうは大人数人で押す（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'スポーン', x: 540, y: 1500, h: 104, bg: CY }] : []; },
    act(lt, s) { const d = Math.max(0, lt - 1.2), x = Math.min(0.5, d * 1.2);
      const sn = s.P.snowq; sn.visible = true; sn.position.set(0, 0, -0.2);
      const c = s.P.qcar; c.visible = true; c.position.set(-0.05 + x, d > 0 ? 0 : -0.1, -0.2); c.rotation.z = lt < 1.2 ? 0.03 * Math.sin(lt * 20) : 0;
      const pf = s.P.puff; pf.visible = d > 0 && d < 1.0; pf.userData.items.forEach((m, i) => { const a = i * 0.63; m.position.set(-0.4 + Math.cos(a) * d * 0.9, 0.15 + d * (0.8 + (i % 3) * 0.3), -0.2 + Math.sin(a) * d * 0.7); m.scale.setScalar(0.08 * (1 + d)); });
      const u = heroAt(s, -1.15 + Math.min(x, 0.4), 0, -0.05, Math.PI / 2 - 0.3); pushPose(u, ease(k(lt, 0.3, 0.8)));
      u.face(d > 0.2 ? { lid: 0.4, brow: 0.6, look: [0.6, 0], mouth: 'smile' } : { lid: 0.1, brow: 1, look: [0.6, 0], mouth: 'flat' }); } },
  // 6) oshikura-manju: equal with 10 people
  { sc: 'st', say: ['oshi'], pre: 0.12, hold: 0.3, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hero2: true, hud: ['おしくらまんじゅう', '10人'], hudColor: YEL,
    cam: { p0: [0.0, 1.6, 6.6], p1: [0.0, 1.55, 6.2], l0: [0.0, 1.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_boyon', -12], [1.8, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[10人]と 互角', y: 430, size: 80, border: YEL, sub: '30kg×10人＝300kg（試算）' }] : []; },
    note: '本当は10人。画面は4人で表しています',
    act(lt, s) { const w = 0.04 * Math.sin(lt * 7);
      const u = heroAt(s, -0.85 + w, 0, 0.45, Math.PI / 2 - 0.55); pushPose(u, 1);
      const v = h2At(s, -0.2 + w, 0, 0.1, -Math.PI / 2); pushPose(v, 1);
      const c = s.P.squad; c.visible = true; c.position.set(-0.1 + w, 0, 0.25);
      c.userData.items.forEach(p => { const q = p.userData; q.arm('L', 1.5, 0.15, 0.3); q.arm('R', 1.5, 0.15, 0.3); q.hand('L', 'pa'); q.hand('R', 'pa'); q.body.rotation.x = 0.15; q.face({ lid: 0.6, brow: 1, look: [-0.5, 0], mouth: 'flat' }); });
      v.face({ lid: 0.6, brow: 1, look: [-0.5, 0], mouth: 'flat' });
      u.face(lt > 1.5 ? { lid: 0.3, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.4, brow: 1, look: [0.6, 0], mouth: 'flat' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) body weight unchanged: you can brace only 30 kg -> you slide back
  { sc: 'st', say: ['slip'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ff5a4f'], show: [], hud: ['踏ん張れる', '30kgまで'], hudColor: RED,
    cam: { p0: [0.0, 1.55, 5.8], p1: [0.0, 1.5, 5.4], l0: [0.0, 1.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.6, 'whoosh_slide', -10], [3.4, 'comic_stupid', -12], [4.6, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '踏ん張れるのは [30kg]', y: 430, size: 70, border: RED, sub: '体重60kg×靴と床の摩擦0.5（試算）' }] : []; },
    note: '押すと同じ力で押し返される（作用・反作用）',
    tags(lt) { const t0 = 3.3; return lt > t0 ? [{ t: t0, text: '押した自分が すべる', x: 540, y: 1500, h: 106, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const wq = s.P.wallq; wq.visible = true; wq.position.set(1.05, 0, -0.1);
      const d = Math.max(0, lt - 2.6), x = -Math.min(1.0, d * 1.4 - d * d * 0.25);
      const u = heroAt(s, 0.4 + x, 0, 0.05, Math.PI / 2 - 0.25); pushPose(u, d > 0 ? 1 - 0.5 * k(d, 0.3, 0.8) : ease(k(lt, 1.6, 2.4)));
      if (d > 0 && d < 1.0) speedAt(s, 0.9 + x, 0.4, 0.05, 1);
      u.face(d > 0.1 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.8 } : { lid: 0.2, brow: 0.8, look: [0.6, 0], mouth: 'flat' }); } },
  // 9) icy road: only 6 kg -> spin away
  { sc: 'st', say: ['ice'], pre: 0.12, hold: 0.3, pal: ['#7fb8ff', '#e6f3ff', '#ffffff'], show: [], hud: ['凍った道', '6kg'], hudColor: RED,
    cam: { p0: [0.1, 1.9, 5.6], p1: [0.1, 1.85, 5.2], l0: [0.1, 0.9, 0] }, shake: [[2.6, 0.04, 0.3]],
    sfx: [[0.3, 'text_pa', -10], [1.6, 'whoosh_slide', -10], [2.6, 'impact_don', -10], [2.8, 'comic_fall', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'たった [6kg]', y: 430, size: 80, border: RED, sub: '氷の摩擦0.1（仮定・試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'ツルーッ', x: 540, y: 1500, h: 110, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 2.6, text: 'ドテッ!', x: 300, y: 1150, rot: -8, color: YEL, size: 80, dur: 0.8 }],
    act(lt, s) { const ic = s.P.ice; ic.visible = true; ic.position.set(0, 0.01, 0);
      const j = s.P.jhk; j.visible = true; j.position.set(1.05, 0, -0.25); j.rotation.y = -0.3;
      const d = Math.max(0, lt - 1.5), x = -Math.min(1.1, d * 1.2);
      const u = heroAt(s, 0.35 + x, 0, 0.1, Math.PI / 2 - Math.min(1.3, d * 1.2)); pushPose(u, ease(k(lt, 1.0, 1.5)));
      if (d > 1.1) { s.hero.rotation.set(0, 0.25, 0); u.body.rotation.x = -0.6 * k(d, 1.1, 1.3); u.arm('L', 2.6, 0.6, 0.2); u.arm('R', 2.6, 0.6, 0.2); }
      u.face(d > 0.1 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 0.9 } : { lid: 0.2, brow: 0.8, look: [0.6, 0], mouth: 'flat' }); } },
  // 10) pat on the shoulder: 50 kg -> friend stumbles
  { sc: 'st', say: ['kata'], pre: 0.12, hold: 0.3, pal: ['#ffcf6b', '#fff6e0', '#ff5a4f'], show: [], hero2: true, hud: ['肩ポン', '50kg'], hudColor: RED,
    cam: { p0: [-0.15, 1.55, 5.8], p1: [-0.15, 1.5, 5.4], l0: [-0.15, 1.15, 0] }, shake: [[0.9, 0.03, 0.3]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'impact_don', -10], [1.1, 'whoosh_gust', -12], [2.2, 'comic_fall', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '肩をポン＝[50kg]', y: 430, size: 76, border: RED, sub: 'ふつう5kg（仮定）×10（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'ふつう 5kg', x: 270, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 50kg', x: 790, y: 1500, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const d = Math.max(0, lt - 0.9), st = ease(k(d, 0, 0.5));
      const v = h2At(s, -0.05 + st * 0.5, 0, 0, 0.3); v.body.rotation.z = -0.35 * st * (1 - k(d, 1.2, 1.8)); v.arm('L', 2.2 * st + 0.3, 0.8, 0.2); v.arm('R', 2.2 * st + 0.3, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa');
      const mk = s.P.marks; mk.visible = d > 0.4; mk.position.set(-0.05 + st * 0.5, 2.15, 0);
      v.face(d > 0.05 ? { lid: 0, brow: -1, browY: 1, look: [-0.5, 0], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.4, look: [0.5, 0], mouth: 'smile' });
      const u = heroAt(s, -0.7, 0, 0.1, 0.6); const pat = lt < 0.9 ? ease(k(lt, 0.4, 0.9)) : 1 - ease(k(d, 0.3, 0.7));
      u.arm('L', 0.3, 0.3, 0.3); u.hand('L', 'pa'); u.arm('R', 1.6 * pat + 0.3, -0.1, 0.4 * pat); u.hand('R', 'pa');
      u.face(d > 0.2 ? { lid: 0.1, brow: -1, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: 0.4, look: [0.6, 0], mouth: 'smile' }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.5, 4.8], p1: [0.05, 1.5, 4.6], l0: [0.05, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1400, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1500, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0, 0.3); u.arm('L', 0.4, 0.5, 0.3); u.hand('L', 'pa'); u.arm('R', 1.5, 0.25, 1.5); u.hand('R', 'gu');
      const c = s.P.can; c.visible = true; c.position.copy(u.handPos('R')).add(V(0, 0.08, 0));
      u.face({ lid: 0.35, brow: 0.5, look: [0.1, 0.2], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['jhk', 'cans', 'can', 'qcar', 'snowq', 'puff', 'squad', 'wallq', 'ice', 'marks', 'speed'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  const guys = [s.hero, s.hero2, ...(s.P.squad ? s.P.squad.userData.items : [])];
  for (const w of guys) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); for (const am of u.arms) am.hand.scale.setScalar(1); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].scale.setScalar(1); s.P[n].rotation.set(0, 0, 0); }
  s.hero.scale.setScalar(1); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも押す力が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['押す力', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
