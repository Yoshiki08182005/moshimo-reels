// ep117_futon2x (pop / arm A1 体の動作が倍々): もしも布団たたきが1回ごとに2倍速くなったら？
// 型は sp_geppu2x / ep113。台本・数字・小道具は自作。
// 前提（試算）: 1回目 先端の速さ 秒速6m（仮定）、1回ごとに2倍 → n回目 6×2^(n-1) m/s
//   4回目 48m/s = 時速173km（プロの速球 約150km）/ 5回目 96m/s = 時速346km（新幹線 最高320km/h）
//   5回目の風 96m/s ÷ 猛烈な台風 54m/s以上（気象庁）= 約1.8倍
//   6回目 192m/s: 布団たたき0.15kg（仮定）が布団3kg（仮定）に弾性衝突 → 2×0.15×192/3.15 = 18.3m/s → 高さ v²/2g = 17m ≒ ビル6階（1階3m）
//   6回目 手の力: 0.15kg を0.1秒（仮定）で 192m/s → 288N ≒ 29kg分 ≒ お米5kg袋 約6つ
//   7回目 384m/s > 音速340m/s（15℃）
//   大掃除をする人 約7割（クロス・マーケティング 大掃除に関する調査 2026年）
import { run, THREE, V, clamp, ease, lerp, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep117_futon2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const Y = V(0, 1, 0);
const HOOK = ['#8fd3ff', '#eaf6ff', '#ffffff'];
const AIR = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, roughness: 1, depthWrite: false });
const GLASS = new THREE.MeshStandardMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.8, roughness: 0.2 });
const DUST = new THREE.MeshStandardMaterial({ color: '#d9cdb8', transparent: true, opacity: 0.75, roughness: 1, depthWrite: false });

function makeBeater() { // grip at the origin, along +y
  const g = G(); cyl(0.022, 0.022, 0.26, '#c98f4a', 0, 0.13, 0, g);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.016, 8, 32), M('#e8c27a', 0.5)); ring.position.y = 0.4; ring.castShadow = true; g.add(ring);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.013, 8, 24), M('#e8c27a', 0.5)); r2.position.y = 0.4; g.add(r2);
  cyl(0.013, 0.013, 0.14, '#e8c27a', 0, 0.3, 0, g); return g; }
function makeFuton() { // hangs over a balcony rail, face toward +z
  const g = G(), f = G(); g.add(f);
  rbox(1.3, 0.95, 0.12, 0.05, '#ffffff', 0, 0, 0, f);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) sph(0.07, '#ff9ab8', -0.45 + i * 0.3, -0.3 + j * 0.3, 0.06, f, 1, 1, 0.3);
  rbox(1.32, 0.08, 0.14, 0.03, '#6fb6ff', 0, 0.47, 0, f);
  const rail = G(); g.add(rail); const bar = cyl(0.035, 0.035, 1.9, '#9aa3ad', 0, 0.5, -0.02, rail); bar.rotation.z = Math.PI / 2;
  for (const x of [-0.9, 0.9]) cyl(0.03, 0.03, 1.4, '#9aa3ad', x, -0.2, -0.02, rail);
  f.position.y = 0; g.userData = { ...g.userData, f, rail }; return g; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  { const g = G(); g.userData.items = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 1, 4, 8), AIR); g.add(m); g.userData.items.push(m); } reg('streak', g); }
  reg('beater', makeBeater()); reg('futon', makeFuton());
  { const j = G(), f = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 1.5, 8, 18), M('#ffffff')); f.rotation.z = Math.PI / 2; j.add(f);
    sph(0.17, M('#ffffff'), 0.92, -0.02, 0, j, 2.0, 0.85, 1); rbox(2.0, 0.05, 0.35, 0.02, '#2f6bd8', 0, -0.05, 0, j);
    for (let i = 0; i < 7; i++) rbox(0.12, 0.07, 0.35, 0.02, M('#2c3b6b', 0.3), -0.7 + i * 0.2, 0.07, 0, j); reg('qtrain', j); }
  { const b = G(); sph(0.075, M('#ffffff', 0.5), 0, 0, 0, b); reg('ball2', b); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), DUST); g.add(m); g.userData.items.push(m); } reg('dust', g); }
  { const g = G(); for (let i = 0; i < 6; i++) { const b = G(); b.position.set((i % 2) * 0.36 - 0.18, 0.13 + Math.floor(i / 2) * 0.25, 0); g.add(b);
      rbox(0.32, 0.24, 0.2, 0.06, '#f6efe0', 0, 0, 0, b); rbox(0.2, 0.1, 0.01, 0.02, '#e2574c', 0, 0, 0.1, b); } reg('rice', g); }
  { const g = G(); rbox(1.8, 1.0, 1.0, 0.03, '#fff2dc', 0, 0.5, 0, g); const roof = cyl(0, 1.45, 0.6, '#e2574c', 0, 1.3, 0, g); roof.geometry = new THREE.CylinderGeometry(0, 1.45, 0.6, 4); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.75);
    const panes = [], shards = [];
    for (const x of [-0.5, 0.5]) { rbox(0.5, 0.42, 0.04, 0.01, '#ffffff', x, 0.58, 0.5, g); panes.push(rbox(0.42, 0.34, 0.05, 0.01, GLASS, x, 0.58, 0.51, g)); }
    for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.TetrahedronGeometry(0.09), GLASS); g.add(m); shards.push(m); }
    g.userData = { ...g.userData, panes, shards }; reg('house', g); }
  { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.04, 8, 64), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, toneMapped: false, depthWrite: false })); reg('boom', m); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
function h2At(s, x = 0, y = 0, z = 0, ry = 0) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); return w.userData; }
// beater in the R hand, pointing along shoulder->hand
function holdBeater(s, u, side = 'R') {
  const b = s.P.beater; b.visible = true; const h = u.handPos(side), sh = s.hero.localToWorld(V(side === 'R' ? 0.33 : -0.33, 1.02, 0));
  const d = h.clone().sub(sh).normalize(); b.position.copy(h); b.quaternion.setFromUnitVectors(Y, d); u.hand(side, 'gu'); return b; }
// futon on the rail, left of the hero
const FX = -0.45, FZ = -0.3, FRY = 0.4;
function putFuton(s, fly = 0) { const f = s.P.futon; f.visible = true; f.position.set(FX, 0.95, FZ); f.rotation.set(0, FRY, 0);
  const ff = f.userData.f; ff.position.set(-fly * 0.8, fly * 6 - fly * fly * 0.5, -fly * 1.5); ff.rotation.set(-fly * 3, fly * 2, fly * 2.5); ff.scale.setScalar(1 + fly * 0.1); f.scale.setScalar(0.8); return f; }
const HIT = () => V(FX + 0.18, 1.0, FZ + 0.15);
// swing: b 0 = raised, 1 = hit the futon
function swing(s, u, b) { const up = s.hero.localToWorld(V(0.45, 2.05, -0.15)), hit = HIT();
  u.reach('R', up.clone().lerp(hit.clone().lerp(s.hero.localToWorld(V(0.33, 1.02, 0)), 0.45), b)); holdBeater(s, u); u.arm('L', 0.5, 0.3, 0.6); u.hand('L', 'pa'); }
const beatB = (lt, per, t0 = 0) => { const p = ((lt - t0) % per + per) % per / per; return p < 0.7 ? 1 - ease(p / 0.7) : ease((p - 0.7) / 0.3); };
function streakAB(s, a, b) {
  const g = s.P.streak; g.visible = true; const d = b.clone().sub(a), L = Math.max(0.05, d.length()); const q = new THREE.Quaternion().setFromUnitVectors(Y, d.clone().normalize());
  g.userData.items.forEach((m, i) => { const sc = L * (0.55 + 0.45 * ((i * 37) % 10) / 10); m.quaternion.copy(q); m.scale.set(1, sc, 1);
    m.position.copy(b).addScaledVector(d, -sc / L / 2).add(V(0, (i - 3) * 0.06, (i % 2) ? 0.05 : -0.05)); });
}
function dustPuff(s, lt, t0, far = 1) { const g = s.P.dust; const d = lt - t0; g.visible = d > 0 && d < 1.6;
  g.userData.items.forEach((m, i) => { const a = i * 2.4; m.position.set(FX + Math.cos(a) * 0.3 + d * far * (1.5 + (i % 4) * 0.6), 1.0 + Math.sin(a) * 0.3 + d * 0.3, FZ + 0.2 + (i % 3) * 0.1); m.scale.setScalar(1 + d * 2.5); }); }

// cold open / payoff (#6): smack -> the futon rockets into the sky -> turn to the camera
const HX = 0.6, HZ = 0.35, HRY = -1.05, tHit = 0.28;
const coldOpen = (lt, s, t0 = 0, turnAt = 1.25) => {
  const ph = lt - t0, fly = Math.max(0, ph - tHit), turn = ease(k(lt, turnAt, turnAt + 0.45));
  putFuton(s, fly);
  const v = h2At(s, 1.35, 0, -0.75, -0.4);
  if (ph > tHit + 0.1) { v.arm('L', 2.6, 0.5, 0.3); v.arm('R', 2.6, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.body.rotation.x = -0.15; v.face({ lid: 0, brow: -1, browY: 1, look: [-0.4, 0.8], mouth: 'o', open: 1 }); }
  else { v.arm('L', 0.2, 0.3, 0.2); v.arm('R', 0.2, 0.3, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.3, brow: 0.5, look: [-0.6, 0], mouth: 'smile' }); }
  let u;
  if (turn < 0.05) {
    u = heroAt(s, HX, 0, HZ, HRY); const b = ph < 0 ? 0 : ph < tHit ? ease(ph / tHit) : 1 - 0.4 * k(ph, tHit + 0.3, tHit + 0.8); swing(s, u, b);
    if (ph > tHit - 0.12 && ph < tHit + 0.15) streakAB(s, s.hero.localToWorld(V(0.45, 2.1, -0.15)), HIT());
    u.face(ph > tHit ? { lid: 0.1, brow: -1, browY: 1, look: [-0.3, 0.6], mouth: 'o', open: 0.7 } : { lid: 0.2, brow: 0.9, look: [-0.6, 0], mouth: 'flat' });
  } else {
    u = heroAt(s, HX, 0, HZ, lerp(HRY, 0.1, turn)); u.arm('L', 0.3, 0.3, 0.3); u.hand('L', 'pa'); u.arm('R', 2.5, 0.5, 1.6); holdBeater(s, u);
  }
  return { u, turn };
};

const plan = [
  // 0) cold open (flash-forward of #7): smack -> futon to the sky -> push in: "…ふっかふか♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.0, 1.9, 6.4], p1: [0.5, 1.5, 2.55], l0: [-0.1, 1.1, -0.2], l1: [0.45, 1.42, 0.2], hold: 1.25, dur: 1.3 },
    shake: [[0.28, 0.08, 0.6]], lines: [[0.28, 0.8]],
    sfx: [[0.02, 'whoosh_swing', -10], [0.28, 'comic_tsukkomi', -8], [0.3, 'impact_doon', -9], [0.5, 'whoosh_gust', -10], [1.4, 'whoosh_swing', -14], [2.1, 'sparkle', -10]],
    stamps: [{ t: 0.28, text: 'バッシーン!!', x: 600, y: 880, rot: -8, color: YEL, size: 104, dur: 0.9 },
      { t: 0.7, text: 'ひゅ〜', x: 300, y: 420, rot: -10, color: '#ffffff', size: 70, dur: 0.6 },
      { t: 2.1, text: '…ふっかふか♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 64, dur: 0.85 }],
    act(lt, s) { const { u, turn } = coldOpen(lt, s);
      if (turn > 0.05) u.face(lt > 1.95 ? { lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [-0.4, 0.4], mouth: 'o', open: 0.3 });
      if (turn > 0.5) u.head.rotation.z = 0.12 * ease(k(lt, 1.95, 2.25)); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ffd23a'], show: [],
    cam: { p0: [0.1, 1.45, 4.7], p1: [0.1, 1.4, 4.4], l0: [0.1, 1.2, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.4, 'comic_boyon', -12]],
    stamps: [{ t: 2.5, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 76, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.35); const up = lt > 2.4;
      u.arm('R', up ? 2.8 : 1.6, 0.4, up ? 0.5 : 1.4); holdBeater(s, u); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
      u.face(up ? { lid: 0, brow: 0.8, look: [0.3, 0], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: 0.6, look: [0.3, -0.3], mouth: 'smile' }); } },
  // 2) 7 in 10 do the year-end cleaning
  { sc: 'st', say: ['half'], pre: 0.12, pal: ['#9be7c4', '#ecfbf3', '#ff8a5a'], show: [], hero2: true, hud: ['年末の大掃除', '約7割'], hudColor: YEL,
    cam: { p0: [0, 1.5, 5.2], p1: [0, 1.47, 4.9], l0: [0, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'text_pa', -11], [1.5, 'comic_pico', -12]],
    tags(lt) { const t0 = 1.1; return lt > t0 ? [{ t: t0, text: 'する 約7割', x: 290, y: 1120, h: 100, bg: CY }, { t: t0 + 0.3, text: 'しない', x: 790, y: 1120, h: 84, bg: '#ffffff' }] : []; },
    note: 'クロス・マーケティング 2026年 大掃除調査',
    act(lt, s) { const u = heroAt(s, -0.7, 0, 0, 0.35); u.arm('R', 2.2 + 0.3 * Math.sin(lt * 6), 0.4, 1.2); holdBeater(s, u); u.arm('L', 0.3, 0.3, 0.2); u.hand('L', 'pa');
      u.face({ lid: 0.3, brow: 0.7, look: [0.2, 0], mouth: 'smile' });
      const v = h2At(s, 0.72, 0, 0, -0.35); v.arm('L', 2.9, 0.3, 2.4); v.arm('R', 2.9, 0.3, 2.4); v.hand('L', 'pa'); v.hand('R', 'pa'); v.body.rotation.x = -0.12;
      v.face({ lid: 0.75, brow: 0.2, look: [0, 0.3], mouth: 'smile' }); } },
  // 3) first: 6 m/s
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffd98a', '#fff8e6', '#5bc77a'], show: [], hud: ['1回目', '秒速6m'], hudColor: YEL,
    cam: { p0: [0.0, 1.6, 5.3], p1: [0.0, 1.55, 5.0], l0: [0.0, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.95, 'comic_tsukkomi', -15], [1.95, 'comic_tsukkomi', -15], [2.4, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1回目 秒速[6m]', y: 440, size: 80, border: CY, sub: 'ふつうの布団たたき（仮定）' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: 'パン、パン', x: 540, y: 1500, h: 104, bg: CY }] : []; },
    act(lt, s) { putFuton(s); const u = heroAt(s, HX, 0, HZ, HRY); swing(s, u, 0.15 + 0.6 * beatB(lt, 1.0, 0.25)); u.face({ lid: 0.35, brow: 0.6, look: [-0.5, 0], mouth: 'smile' }); } },
  // 4) 4th: 173 km/h > pro fastball
  { sc: 'st', say: ['r4'], pre: 0.12, pal: ['#ffb3c7', '#fff0f4', '#ffd23a'], show: [], hud: ['4回目', '時速173km'], hudColor: YEL,
    cam: { p0: [0.0, 1.6, 5.6], p1: [0.0, 1.55, 5.3], l0: [0.0, 1.1, 0] }, lines: [[1.5, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.3, 'whoosh_swing', -10], [1.5, 'comic_tsukkomi', -11], [3.0, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '時速[173km]', y: 440, size: 84, border: YEL, sub: '6m/s×2³（試算）' }] : []; },
    tags(lt) { const t0 = 3.0; return lt > t0 ? [{ t: t0, text: 'プロの速球 150km', x: 300, y: 1500, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 173km', x: 800, y: 1500, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { putFuton(s); const bl = s.P.ball2; bl.visible = true; bl.position.set(-2.2 + lt * 1.2, 1.7, -1.3);
      const u = heroAt(s, HX, 0, HZ, HRY), b = lt < 1.2 ? 0 : lt < 1.5 ? ease((lt - 1.2) / 0.3) : 1 - 0.5 * k(lt, 2.0, 2.6); swing(s, u, b);
      if (lt > 1.35 && lt < 1.65) streakAB(s, s.hero.localToWorld(V(0.45, 2.1, -0.15)), HIT());
      u.face(lt > 1.4 ? { lid: 0.1, brow: 0.9, look: [-0.4, 0.2], mouth: 'o', open: 0.5 } : { lid: 0.2, brow: 0.9, look: [-0.6, 0], mouth: 'flat' }); } },
  // 5) 5th: 346 km/h, overtakes the shinkansen
  { sc: 'st', say: ['r5'], pre: 0.12, pal: ['#8fb8ff', '#eaf1ff', '#ffd23a'], show: [], hud: ['5回目', '時速346km'], hudColor: YEL,
    cam: { p0: [0.1, 1.7, 6.2], p1: [0.1, 1.65, 5.9], l0: [0.1, 1.0, 0] }, lines: [[1.6, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [1.4, 'whoosh_gust', -9], [1.6, 'comic_tsukkomi', -11], [3.2, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '時速[346km]', y: 440, size: 84, border: YEL, sub: '6m/s×2⁴（試算）' }] : []; },
    tags(lt) { const t0 = 3.0; return lt > t0 ? [{ t: t0, text: '新幹線 320km', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 346km', x: 790, y: 1500, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { putFuton(s); const tr = s.P.qtrain; tr.visible = true; tr.scale.setScalar(0.8); tr.position.set(-2.6 + lt * 0.9, 0.35, -1.8);
      const u = heroAt(s, HX, 0, HZ, HRY), b = beatB(lt, 0.35, 1.3); swing(s, u, lt < 1.3 ? 0 : b);
      if (lt > 1.3) streakAB(s, s.hero.localToWorld(V(0.45, 2.1, -0.15)), HIT());
      u.face(lt > 1.4 ? { lid: 0.1, brow: 0.9, look: [-0.4, 0.2], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.7, look: [-0.6, 0], mouth: 'flat' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.arm('R', 1.3, 0.3, 1.5); holdBeater(s, u);
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 6) wind: 1.8x a violent typhoon, the dust vanishes
  { sc: 'st', say: ['wind'], pre: 0.12, pal: ['#c9b8ff', '#f3efff', '#ff5a4f'], show: [], hero2: true, hud: ['5回目の風', '秒速96m'], hudColor: RED,
    cam: { p0: [0.35, 1.6, 6.0], p1: [0.35, 1.55, 5.7], l0: [0.35, 1.1, -0.2] }, lines: [[1.0, 0.8]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_gust', -9], [1.2, 'amb_wind', -14], [3.0, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '風 秒速[96m]', y: 440, size: 80, border: YEL, sub: '猛烈な台風 54m/s以上（気象庁）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: '台風の 約1.8倍', x: 540, y: 1380, h: 100, bg: RED, fg: '#ffffff' }, { t: t0 + 1.2, text: 'となり町 ほこりまみれ', x: 540, y: 1500, h: 84, bg: INK, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.1, text: 'ビュオォ!!', x: 780, y: 900, rot: 8, color: '#ffffff', size: 84, dur: 1.0 }],
    act(lt, s) { putFuton(s); dustPuff(s, lt, 1.0);
      const u = heroAt(s, HX, 0, HZ, HRY), b = beatB(lt, 0.35, 0.9); swing(s, u, lt < 0.9 ? 0 : b);
      u.face(lt > 3.0 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.8 } : { lid: 0.1, brow: 0.9, look: [-0.4, 0], mouth: 'o', open: 0.4 });
      const v = h2At(s, 1.25, 0, -0.9, -0.5), w = k(lt, 1.0, 1.4) * 1;
      v.body.rotation.z = -0.35 * w; v.arm('L', 1.4, 0.4 + w, 0.4); v.arm('R', 1.4, 0.4 + w, 0.4); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face(w > 0.2 ? { lid: 0.8, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.5, look: [-0.5, 0], mouth: 'smile' }); } },
  // 8) 6th: the futon flies to the 6th floor (cold-open payoff)
  { sc: 'st', say: ['futon'], pre: 0.12, pal: HOOK, show: [], hero2: true, hud: ['6回目', '秒速192m'], hudColor: RED,
    cam: { p0: [0.0, 1.9, 6.4], p1: [0.0, 1.88, 6.1], l0: [-0.1, 1.1, -0.2] },
    shake: [[1.72, 0.06, 0.5]], lines: [[1.7, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [1.45, 'whoosh_swing', -12], [1.72, 'comic_tsukkomi', -9], [1.75, 'impact_doon', -10], [2.1, 'whoosh_gust', -12], [3.0, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '布団が[ビル6階]まで', y: 440, size: 72, border: RED, sub: '0.15kgで3kgの布団をたたく（仮定・試算）' }] : []; },
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: '高さ 17m', x: 540, y: 1500, h: 110, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.72, text: 'バッシーン!!', x: 600, y: 880, rot: -8, color: YEL, size: 90, dur: 0.8 }],
    act(lt, s) { coldOpen(lt, s, 1.44, 99); } },
  // 9) 29 kg of force in the hand = 6 rice bags
  { sc: 'st', say: ['arm'], pre: 0.12, pal: ['#ff9b7a', '#fff0ea', '#ffd23a'], show: [], hud: ['手にかかる力', '29kg'], hudColor: RED,
    cam: { p0: [0.2, 1.6, 5.2], p1: [0.2, 1.55, 4.9], l0: [0.2, 1.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'giant_step', -12], [1.4, 'text_pa', -11], [2.6, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '手に [29kg]の力', y: 440, size: 80, border: RED, sub: '0.15kgを0.1秒で秒速192mに（仮定・試算）' }] : []; },
    tags(lt) { const t0 = 1.4; return lt > t0 ? [{ t: t0, text: 'お米5kg袋 ×6', x: 540, y: 1500, h: 106, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 2.6, text: 'ぐぬぬ…', x: 790, y: 1060, rot: 8, color: YEL, size: 80, dur: 1.0 }],
    act(lt, s) { const r = s.P.rice; r.visible = true; r.position.set(-0.6, 0, -0.2); r.scale.setScalar(lt > 1.1 ? 1.15 : 0.001);
      const u = heroAt(s, 0.45, 0, 0.1, -0.3), sh = 0.04 * Math.sin(lt * 40) * k(lt, 1.6, 1.8);
      u.arm('R', 1.35 + sh, 0.25, 0.2); holdBeater(s, u); u.arm('L', 1.35 - sh, -0.2, 0.5); u.hand('L', 'gu'); u.body.rotation.x = 0.1;
      u.face(lt > 1.6 ? { lid: 0.85, brow: -1, browY: 1, look: [0, 0], mouth: 'flat' } : { lid: 0.2, brow: 0.6, look: [-0.5, 0], mouth: 'o', open: 0.4 }); } },
  // 10) 7th: faster than sound, windows break
  { sc: 'st', say: ['sonic'], pre: 0.12, hold: 0.3, pal: ['#8ec5ff', '#eaf4ff', '#ff5a4f'], show: [], hud: ['7回目', '音速こえ'], hudColor: RED,
    cam: { p0: [0.1, 1.8, 6.0], p1: [0.1, 1.75, 5.7], l0: [0.1, 0.9, -0.3] }, shake: [[1.8, 0.06, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.6, 'whoosh_swing', -10], [1.8, 'impact_doon', -9], [1.9, 'crack_rock', -10], [2.6, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '秒速[384m]＞音速', y: 440, size: 76, border: RED, sub: '音速は秒速340m（15℃）。衝撃波が出る（試算）' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: '窓が パリーン', x: 540, y: 1500, h: 106, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.8, text: 'ドーン!!', x: 300, y: 860, rot: -8, color: YEL, size: 90, dur: 0.8 }, { t: 2.0, text: 'パリーン!', x: 780, y: 980, rot: 8, color: '#ffffff', size: 76, dur: 0.8 }],
    act(lt, s) { const h = s.P.house; h.visible = true; h.position.set(1.4, 0, -2.0); h.rotation.y = -0.4; const d = Math.max(0, lt - 1.8), br = lt > 1.8;
      h.userData.panes.forEach(p => { p.visible = !br; }); h.userData.shards.forEach((m, i) => { m.visible = br && d < 1.3; const x0 = i % 2 ? 0.5 : -0.5, a = i * 2.1;
        m.position.set(x0 + Math.cos(a) * 0.15 * (1 + d), 0.58 + Math.sin(a) * 0.12 + d * 0.7 - d * d * 2.4, 0.55 + d * (0.7 + (i % 3) * 0.25)); m.rotation.set(d * 9 + i, d * 7, 0); });
      putFuton(s); const u = heroAt(s, HX - 0.3, 0, HZ + 0.2, HRY), b = lt < 1.55 ? 0 : lt < 1.8 ? ease((lt - 1.55) / 0.25) : 1 - 0.4 * k(lt, 2.2, 2.8); swing(s, u, b);
      if (lt > 1.6 && lt < 1.95) streakAB(s, s.hero.localToWorld(V(0.45, 2.1, -0.15)), HIT());
      const bm = s.P.boom; bm.visible = d > 0 && d < 0.8; bm.position.copy(HIT()); bm.scale.setScalar(0.3 + d * 3); bm.material.opacity = 0.8 * (1 - d / 0.8);
      u.face(lt > 1.9 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.3], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.8, look: [-0.6, 0], mouth: 'flat' }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.5, 4.8], p1: [0.05, 1.5, 4.6], l0: [0.05, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1400, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1500, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0, 0.3); u.arm('L', 0.4, 0.5, 0.3); u.hand('L', 'pa'); u.arm('R', 2.5, 0.5, 1.6); holdBeater(s, u);
      u.face({ lid: 0.35, brow: 0.5, look: [0.1, 0.2], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['streak', 'beater', 'futon', 'qtrain', 'ball2', 'dust', 'rice', 'house', 'boom'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); for (const am of u.arms) am.hand.scale.setScalar(1); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].scale.setScalar(1); s.P[n].rotation.set(0, 0, 0); }
  s.hero.scale.setScalar(1); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも布団たたきが', '1回ごとに[2倍]速くなったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['布団たたき', '×2ずつ'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
