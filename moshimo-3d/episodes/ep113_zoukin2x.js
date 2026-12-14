// ep113_zoukin2x (pop / arm A1 体の動作が倍々): もしもぞうきんがけが1往復ごとに2倍速くなったら？
// 型は sp_geppu2x / ep107。台本・数字・小道具は自作。
// 前提（試算）: 1往復目 秒速1.5m（仮定・歩く速さ約1.3m/s）、1往復ごとに2倍 → n往復目 1.5×2^(n-1) m/s
//   5往復目 24m/s = 時速86km / 7往復目 96m/s = 時速346km（新幹線 最高320km/h）/ 8往復目 192m/s / 9往復目 384m/s > 音速340m/s（15℃）
//   ぞうきんの幅30cm（仮定）: 8往復目 毎秒57.6m² → 教室64m²（8m×8m・仮定）が1.1秒
//   12往復目 3072m/s → 毎秒922m² → 東京ドーム 建築面積46,755m² が51秒
//   壁にぶつかる: 24m/s → 落ちる高さ v²/2g = 29.4m ≒ ビル10階（1階3m）
//   摩擦の熱: 押す力50N（仮定）×摩擦係数0.5（仮定）×速さ → 8往復目 4,800W ＝ 電気ストーブ（1,000W）約5台
//   大掃除の実施率 50.5%（ダスキン 2025年末大掃除に関する意識・実態調査）
import { run, THREE, V, clamp, ease, lerp, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep113_zoukin2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const Y = V(0, 1, 0);
const HOOK = ['#ffb86b', '#fff3e2', '#ffffff'];
const AIR = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, roughness: 1, depthWrite: false });
const GLASS = new THREE.MeshStandardMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.8, roughness: 0.2 });
const SMOKE = new THREE.MeshStandardMaterial({ color: '#8a8f99', transparent: true, opacity: 0.7, roughness: 1, depthWrite: false });
const RAGM = new THREE.MeshStandardMaterial({ color: '#f4f7fb', roughness: 0.9 });
const RAG0 = new THREE.Color('#f4f7fb'), RAG1 = new THREE.Color('#3a2a22');

function makeRag() { const g = G(); g.add(rbox(0.34, 0.035, 0.22, 0.012, RAGM)); rbox(0.345, 0.037, 0.03, 0.01, '#4a8ff0', 0, 0, 0.05, g); rbox(0.345, 0.037, 0.03, 0.01, '#4a8ff0', 0, 0, -0.05, g); return g; }
function makeWall() { const g = G(); rbox(1.6, 1.8, 0.14, 0.03, '#ffe1b0', 0, 0.9, 0, g); rbox(1.6, 0.14, 0.16, 0.02, '#ffffff', 0, 0.07, 0.01, g);
  const cr = G(); cr.position.set(0, 0.55, 0.075); g.add(cr);
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, L = 0.25 + (i % 3) * 0.12; const m = cyl(0.012, 0.012, L, basic('#3a2a22'), Math.cos(a) * L / 2, Math.sin(a) * L / 2, 0, cr); m.rotation.z = a - Math.PI / 2; }
  sph(0.16, basic('#3a2a22'), 0, 0, 0, cr, 1, 0.8, 0.1);
  const deb = []; for (let i = 0; i < 10; i++) deb.push(rbox(0.07, 0.07, 0.07, 0.01, '#e8c690', 0, 0, 0, g));
  g.userData = { ...g.userData, cr, deb }; return g; }
function crash(w, d) { w.userData.cr.visible = d > 0; w.userData.deb.forEach((m, i) => { m.visible = d > 0 && d < 1.3; const a = i * 2.3;
  m.position.set(Math.cos(a) * 0.3 * (1 + d * 1.5), 0.55 + Math.sin(a) * 0.2 + d * 1.2 - d * d * 2.6, 0.1 + d * (0.6 + (i % 3) * 0.3)); m.rotation.set(d * 8 + i, d * 6, 0); }); }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  { const g = G(); g.userData.items = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 1, 4, 8), AIR); g.add(m); g.userData.items.push(m); } reg('streak', g); }
  reg('rag', makeRag()); reg('wall2', makeWall());
  { const g = G(); rbox(7, 0.02, 1.5, 0.005, '#d9a86a', 0, 0.01, 0, g); for (let i = -3; i <= 3; i++) rbox(7, 0.022, 0.012, 0.003, '#b98a52', 0, 0.011, i * 0.21, g); reg('rouka', g); }
  { const j = G(), f = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 1.5, 8, 18), M('#ffffff')); f.rotation.z = Math.PI / 2; j.add(f);
    sph(0.17, M('#ffffff'), 0.92, -0.02, 0, j, 2.0, 0.85, 1); rbox(2.0, 0.05, 0.35, 0.02, '#2f6bd8', 0, -0.05, 0, j);
    for (let i = 0; i < 7; i++) rbox(0.12, 0.07, 0.35, 0.02, M('#2c3b6b', 0.3), -0.7 + i * 0.2, 0.07, 0, j); reg('qtrain', j); }
  { const g = G(); for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const d = G(); d.position.set(-1.2 + c * 1.2, 0, -1.4 + r * 0.9); g.add(d);
      rbox(0.6, 0.04, 0.4, 0.01, '#e3b877', 0, 0.5, 0, d); for (const [x, z] of [[-0.26, -0.16], [0.26, -0.16], [-0.26, 0.16], [0.26, 0.16]]) cyl(0.018, 0.018, 0.48, '#9aa3ad', x, 0.25, z, d); }
    reg('desks', g); }
  { const g = G(); rbox(3.4, 0.04, 2.4, 0.02, '#5bc77a', 0, 0.02, 0, g); sph(1, M('#f2f4f8', 0.4), 0, 0.04, 0, g, 1.2, 0.5, 0.9);
    cyl(1.21, 1.21, 0.08, '#c9ced8', 0, 0.06, 0, g).scale.set(1, 1, 0.75); reg('dome', g); }
  { const g = G(); for (let i = 0; i < 5; i++) { const h = G(); h.position.set(-1.0 + i * 0.5, 0, 0); g.add(h); rbox(0.34, 0.5, 0.14, 0.04, '#e8e8ec', 0, 0.3, 0, h);
      for (const y of [0.22, 0.34, 0.46]) { const b = cyl(0.018, 0.018, 0.26, basic('#ff7a2a'), 0, y, 0.075, h); b.rotation.z = Math.PI / 2; } rbox(0.3, 0.05, 0.2, 0.02, '#9aa3ad', 0, 0.025, 0, h); }
    reg('stoves', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), SMOKE); g.add(m); g.userData.items.push(m); } reg('smoke', g); }
  { const g = G(); rbox(1.8, 1.0, 1.0, 0.03, '#fff2dc', 0, 0.5, 0, g); const roof = cyl(0, 1.45, 0.6, '#e2574c', 0, 1.3, 0, g); roof.geometry = new THREE.CylinderGeometry(0, 1.45, 0.6, 4); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.75);
    const panes = [], shards = [];
    for (const x of [-0.5, 0.5]) { rbox(0.5, 0.42, 0.04, 0.01, '#ffffff', x, 0.58, 0.5, g); panes.push(rbox(0.42, 0.34, 0.05, 0.01, GLASS, x, 0.58, 0.51, g)); }
    for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.TetrahedronGeometry(0.09), GLASS); g.add(m); shards.push(m); }
    g.userData = { ...g.userData, panes, shards }; reg('house', g); }
  { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.04, 8, 64), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, toneMapped: false, depthWrite: false })); reg('boom', m); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
// place the hero so that the head / rag is around (cx, cz)
function heroZ(s, cx, cz, ry) { return heroAt(s, cx - Math.sin(ry) * 0.95, 0, cz - Math.cos(ry) * 0.95, ry); }
function h2At(s, x = 0, y = 0, z = 0, ry = 0) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); return w.userData; }
// ぞうきんがけ pose: lean forward, both hands on the rag on the floor in front. returns the rag position
function zoukin(s, u, ry, t = 0, run = 1) {
  u.body.rotation.x = 1.0; u.body.position.y = 0.03 * Math.abs(Math.sin(t * 18)) * run; u.head.rotation.x = -0.75;
  const fw = V(Math.sin(ry), 0, Math.cos(ry)), side = V(Math.cos(ry), 0, -Math.sin(ry));
  const p = s.hero.position.clone().addScaledVector(fw, 1.1); p.y = 0.035;
  const r = s.P.rag; r.visible = true; r.position.copy(p); r.rotation.set(0, ry, 0);
  u.reach('L', p.clone().addScaledVector(side, -0.1).setY(0.08)); u.reach('R', p.clone().addScaledVector(side, 0.1).setY(0.08)); u.hand('L', 'pa'); u.hand('R', 'pa');
  return p;
}
function streakAB(s, a, b) {
  const g = s.P.streak; g.visible = true; const d = b.clone().sub(a), L = Math.max(0.05, d.length()); const q = new THREE.Quaternion().setFromUnitVectors(Y, d.clone().normalize());
  g.userData.items.forEach((m, i) => { const sc = L * (0.55 + 0.45 * ((i * 37) % 10) / 10); m.quaternion.copy(q); m.scale.set(1, sc, 1);
    m.position.copy(b).addScaledVector(d, -sc / L / 2).add(V(0, 0.15 + (i - 3) * 0.07, (i % 2) ? 0.06 : -0.06)); });
}
const holdRag = (s, u, side = 'R') => { const r = s.P.rag; r.visible = true; r.position.copy(u.handPos(side)).add(V(0, -0.02, 0.06)); r.rotation.set(1.3, 0, 0.2); };

// cold open / wall payoff: dash along +x, the friend is blown into the sky, the wall cracks. then stand up & look at the camera
const WX = 0.95, tHit = 0.32;
const coldOpen = (lt, s, t0 = 0, turnAt = 1.25) => {
  const w = s.P.wall2; w.visible = true; w.position.set(WX, 0, -0.1); w.rotation.set(0, -Math.PI / 2, 0); crash(w, lt - t0 - tHit);
  const rd = s.P.rouka; rd.visible = true; rd.position.set(-1, 0, -0.1);
  const ph = lt - t0, turn = ease(k(lt, turnAt, turnAt + 0.45));
  const v = h2At(s, -0.45, 0, -0.75, 0.3), hp = ph > 0.12;
  if (hp) { const f = ph - 0.12; v.body.position.set(f * 0.6, f * 3.2 - f * f * 0.6, -f * 1.2); v.body.rotation.set(-f * 6, 0, f * 4); v.arm('L', 2.8, 0.6, 0.2); v.arm('R', 2.8, 0.6, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa');
    v.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.6], mouth: 'o', open: 1 }); }
  else { v.arm('L', 0.2, 0.3, 0.2); v.arm('R', 0.2, 0.3, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.3, brow: 0.5, look: [-0.6, 0], mouth: 'smile' }); }
  let u;
  if (turn < 0.05) {
    const x = ph < tHit ? lerp(-3.4, WX - 1.32, ph / tHit) : WX - 1.32 - 0.25 * Math.sin(Math.PI * k(ph, tHit, tHit + 0.4));
    u = heroAt(s, x, 0, 0.2, Math.PI / 2); const p = zoukin(s, u, Math.PI / 2, lt, ph < tHit ? 1 : 0);
    if (ph > 0 && ph < tHit + 0.15) streakAB(s, V(-3, 0, 0.2), V(x + 0.6, 0, 0.2));
    u.face(ph > tHit ? { lid: 0.1, brow: -1, browY: 1, look: [0.6, 0.3], mouth: 'o', open: 0.7 } : { lid: 0.2, brow: 0.8, look: [0.6, 0], mouth: 'flat' });
  } else {
    u = heroAt(s, 0.2, 0, 0.3, lerp(Math.PI / 2, 0.15, turn)); u.arm('L', 0.3, 0.3, 0.3); u.hand('L', 'pa'); u.arm('R', 2.3, 0.4, 1.4); u.hand('R', 'gu'); holdRag(s, u);
  }
  return { u, turn };
};

const plan = [
  // 0) cold open (flash-forward of #8): dash -> friend to the sky, wall cracks -> push in: "…ピッカピカ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [-0.3, 1.9, 6.6], p1: [0.1, 1.45, 2.55], l0: [-0.2, 0.75, -0.2], l1: [0.18, 1.38, 0.3], hold: 1.25, dur: 1.3 },
    shake: [[0.32, 0.08, 0.6]], lines: [[0.3, 0.8]],
    sfx: [[0.02, 'whoosh_slide', -11], [0.15, 'whoosh_gust', -9], [0.32, 'impact_doon', -8], [0.35, 'crack_rock', -12], [0.9, 'comic_fall', -12], [1.4, 'whoosh_swing', -14], [2.1, 'sparkle', -10]],
    stamps: [{ t: 0.32, text: 'ドッカーン!!', x: 640, y: 880, rot: 8, color: YEL, size: 108, dur: 0.9 },
      { t: 0.75, text: 'ひゅ〜', x: 330, y: 420, rot: -10, color: '#ffffff', size: 70, dur: 0.6 },
      { t: 2.1, text: '…ピッカピカ♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 64, dur: 0.85 }],
    act(lt, s) { const { u, turn } = coldOpen(lt, s);
      if (turn > 0.05) u.face(lt > 1.95 ? { lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.4, 0.2], mouth: 'o', open: 0.3 });
      if (turn > 0.5) u.head.rotation.z = 0.12 * ease(k(lt, 1.95, 2.25)); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#8fd3ff', '#eef6ff', '#ffd23a'], show: [],
    cam: { p0: [0.1, 1.45, 4.7], p1: [0.1, 1.4, 4.4], l0: [0.1, 1.2, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.4, 'comic_boyon', -12]],
    stamps: [{ t: 2.5, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 76, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.35); const up = lt > 2.4;
      u.arm('R', up ? 2.7 : 1.0, 0.35, up ? 0.6 : 1.3); u.hand('R', 'gu'); holdRag(s, u); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
      u.face(up ? { lid: 0, brow: 0.8, look: [0.3, 0], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: 0.6, look: [0.3, -0.3], mouth: 'smile' }); } },
  // 2) half of people do the year-end cleaning
  { sc: 'st', say: ['half'], pre: 0.12, pal: ['#ffcf6b', '#fff6e0', '#ff8a5a'], show: [], hero2: true, hud: ['年末の大掃除', '2人に1人'], hudColor: YEL,
    cam: { p0: [0, 1.5, 5.2], p1: [0, 1.47, 4.9], l0: [0, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'text_pa', -11], [1.5, 'comic_pico', -12]],
    tags(lt) { const t0 = 1.1; return lt > t0 ? [{ t: t0, text: 'する 50.5%', x: 290, y: 1260, h: 100, bg: CY }, { t: t0 + 0.3, text: 'しない', x: 790, y: 1260, h: 84, bg: '#ffffff' }] : []; },
    note: 'ダスキン 2025年末大掃除の調査',
    act(lt, s) { const u = heroAt(s, -0.7, 0, 0, 0.35); u.arm('R', 2.2 + 0.3 * Math.sin(lt * 6), 0.4, 1.2); u.hand('R', 'gu'); holdRag(s, u); u.arm('L', 0.3, 0.3, 0.2); u.hand('L', 'pa');
      u.face({ lid: 0.3, brow: 0.7, look: [0.2, 0], mouth: 'smile' });
      const v = h2At(s, 0.72, 0, 0, -0.35); v.arm('L', 2.9, 0.3, 2.4); v.arm('R', 2.9, 0.3, 2.4); v.hand('L', 'pa'); v.hand('R', 'pa'); v.body.rotation.x = -0.12;
      v.face({ lid: 0.75, brow: 0.2, look: [0, 0.3], mouth: 'smile' }); } },
  // 3) first round trip: 1.5 m/s
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#9be7c4', '#ecfbf3', '#ffd23a'], show: [], hud: ['1往復目', '秒速1.5m'], hudColor: YEL,
    cam: { p0: [0.2, 1.7, 5.6], p1: [0.2, 1.65, 5.3], l0: [0.2, 0.85, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_slide', -14], [2.4, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1往復目 秒速[1.5m]', y: 440, size: 76, border: CY, sub: 'ふつうのぞうきんがけ（仮定）' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: '歩くのと 同じくらい', x: 540, y: 1500, h: 104, bg: CY }] : []; },
    act(lt, s) { const rd = s.P.rouka; rd.visible = true; rd.position.set(0, 0, 0); const ry = 0.75, u = heroZ(s, -0.35 + lt * 0.12, 0.3, ry); zoukin(s, u, ry, lt * 0.3);
      u.face({ lid: 0.3, brow: 0.6, look: [0.5, 0.2], mouth: 'smile' }); } },
  // 4) 7th: 346 km/h, faster than a bullet train
  { sc: 'st', say: ['r7'], pre: 0.12, pal: ['#8fb8ff', '#eaf1ff', '#ffd23a'], show: [], hud: ['7往復目', '時速346km'], hudColor: YEL,
    cam: { p0: [0.1, 1.7, 6.2], p1: [0.1, 1.65, 5.9], l0: [0.1, 0.85, 0] }, lines: [[1.6, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [1.5, 'whoosh_gust', -9], [3.2, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '時速[346km]', y: 440, size: 84, border: YEL, sub: '1.5m/s×2⁶（試算）' }] : []; },
    tags(lt) { const t0 = 3.2; return lt > t0 ? [{ t: t0, text: '新幹線 320km', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 346km', x: 790, y: 1500, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const rd = s.P.rouka; rd.visible = true; rd.position.set(0, 0, 0.3);
      const tr = s.P.qtrain; tr.visible = true; tr.scale.setScalar(0.8); tr.position.set(-2.5 + lt * 1.0, 0.35, -1.6);
      const ry = 1.2, ph = lt - 1.5, x = ph < 0 ? -0.8 : Math.min(-0.8 + ph * 3.5, 0.1), u = heroZ(s, x, 0.4, ry); zoukin(s, u, ry, lt, ph > 0 && x < 0.6 ? 1 : 0);
      if (ph > 0) streakAB(s, V(-3.2, 0, 0.4), V(x, 0, 0.4));
      u.face(ph > 0 ? { lid: 0.1, brow: 0.9, look: [0.6, 0.2], mouth: 'o', open: 0.5 } : { lid: 0.3, brow: 0.7, look: [0.6, 0], mouth: 'flat' }); } },
  // 5) 8th: a classroom floor in 1 s
  { sc: 'st', say: ['room'], pre: 0.12, pal: ['#ffd98a', '#fff8e6', '#5bc77a'], show: ['board'], hud: ['8往復目', '秒速192m'], hudColor: YEL,
    cam: { p0: [0, 2.3, 5.6], p1: [0, 2.25, 5.3], l0: [0, 0.9, -0.4] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_gust', -11], [1.3, 'whoosh_gust', -12], [2.0, 'sparkle', -10]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '教室の床 [1秒]', y: 440, size: 80, border: YEL, sub: '幅30cm×秒速192m（仮定・試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: 'ピカピカ!', x: 540, y: 1500, h: 106, bg: CY }] : []; },
    stamps: [{ t: 2.0, text: 'キラーン', x: 300, y: 1100, rot: -8, color: '#fff3a8', size: 66, dur: 0.8 }, { t: 2.15, text: 'キラーン', x: 800, y: 980, rot: 8, color: '#fff3a8', size: 60, dur: 0.8 }],
    act(lt, s) { const d = s.P.desks; d.visible = true;
      const ph = lt - 0.9, z = ph < 0 ? 0.6 : [0.6, -0.4, 0.6, -0.4][Math.min(3, Math.floor(ph / 0.3))], dir = Math.floor(Math.max(0, ph) / 0.3) % 2 ? -1 : 1, run = ph > 0 && ph < 1.2;
      const x = !run ? (ph < 0 ? -0.3 : 0.1) : dir > 0 ? lerp(-1.1, 1.1, (ph % 0.3) / 0.3) : lerp(1.1, -1.1, (ph % 0.3) / 0.3);
      const ry = run ? dir * Math.PI / 2 : 0.7, u = run || ph < 0 ? heroZ(s, x, z, ry) : heroAt(s, x, 0, 0.6, 0.2);
      if (run) { zoukin(s, u, ry, lt); streakAB(s, V(x - dir * 2.4, 0, z), V(x - dir * 0.3, 0, z)); u.face({ lid: 0.1, brow: 0.9, look: [0.6, 0], mouth: 'o', open: 0.4 }); }
      else if (ph < 0) { zoukin(s, u, ry, 0, 0); u.face({ lid: 0.3, brow: 0.8, look: [0.4, 0], mouth: 'flat' }); }
      else { u.arm('L', 0.3, 0.3, 0.3); u.hand('L', 'pa'); u.arm('R', 2.3, 0.4, 1.4); u.hand('R', 'gu'); holdRag(s, u); u.face({ lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'smile' }); } } },
  // 6) 12th: Tokyo Dome in under a minute
  { sc: 'st', say: ['dome'], pre: 0.12, pal: ['#7fc8ff', '#e6f3ff', '#ffd23a'], show: [], hud: ['12往復目', '時速1.1万km'], hudColor: YEL,
    cam: { p0: [0, 2.4, 4.9], p1: [0, 2.35, 4.6], l0: [0, -0.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_gust', -11], [1.6, 'whoosh_gust', -12], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '東京ドーム [51秒]', y: 440, size: 78, border: YEL, sub: '4.7万m²÷毎秒922m²（試算）' }] : []; },
    tags(lt) { const t0 = 2.5; return lt > t0 ? [{ t: t0, text: '1分かからない', x: 540, y: 1500, h: 106, bg: CY }] : []; },
    act(lt, s) { const d = s.P.dome; d.visible = true; d.position.set(0, 0, -0.9);
      s.hero.scale.setScalar(0.55); const a = Math.PI / 2 + 0.75 * Math.sin(lt * 3.5), u = heroAt(s, Math.cos(a) * 1.45, 0.04, -0.9 + Math.sin(a) * 1.35, 0);
      s.hero.rotation.y = Math.cos(lt * 3.5) > 0 ? -Math.PI / 2 + 0.5 : Math.PI / 2 - 0.5; zoukin(s, u, s.hero.rotation.y, lt);
      s.P.rag.scale.setScalar(0.5); const fw = V(Math.sin(s.hero.rotation.y), 0, Math.cos(s.hero.rotation.y)); s.P.rag.position.copy(s.hero.position).addScaledVector(fw, 0.55).setY(0.05);
      u.face({ lid: 0.1, brow: 0.9, look: [0, 0], mouth: 'o', open: 0.4 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.arm('R', 1.2, 0.3, 1.5); u.hand('R', 'gu'); holdRag(s, u);
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) can't stop: 86 km/h into the wall = falling from the 10th floor (cold-open payoff)
  { sc: 'st', say: ['stop'], pre: 0.12, pal: HOOK, show: [], hero2: true, hud: ['5往復目', '時速86km'], hudColor: RED,
    cam: { p0: [-0.3, 1.9, 6.6], p1: [-0.3, 1.88, 6.3], l0: [-0.2, 0.75, -0.2] },
    shake: [[2.02, 0.06, 0.5]], lines: [[2.0, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [1.75, 'whoosh_slide', -12], [2.02, 'impact_doon', -9], [2.05, 'crack_rock', -13], [3.2, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '壁にゴツン＝[ビル10階]', y: 440, size: 68, border: RED, sub: '秒速24m→落ちる高さ29m（試算）' }] : []; },
    tags(lt) { const t0 = 2.9; return lt > t0 ? [{ t: t0, text: '止まれない', x: 540, y: 1500, h: 110, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 2.02, text: 'ゴツン!!', x: 640, y: 880, rot: 8, color: YEL, size: 90, dur: 0.8 }],
    act(lt, s) { const { u } = coldOpen(lt, s, 1.7, 99); } },
  // 9) friction heat = 5 stoves, the rag scorches
  { sc: 'st', say: ['heat'], pre: 0.12, pal: ['#ff9b7a', '#fff0ea', '#ffd23a'], show: [], hud: ['手の下の熱', '4800W'], hudColor: RED,
    cam: { p0: [0.2, 1.7, 5.4], p1: [0.2, 1.65, 5.1], l0: [0.2, 0.85, -0.2] },
    sfx: [[0.3, 'text_pa', -10], [1.3, 'text_pa', -11], [2.4, 'zap_small', -14], [2.6, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '手の下 [4800W]', y: 440, size: 80, border: RED, sub: '押す力50N×摩擦0.5（仮定・試算）' }] : []; },
    tags(lt) { const t0 = 1.3; return lt > t0 ? [{ t: t0, text: 'ストーブ5台分', x: 540, y: 1500, h: 106, bg: RED, fg: '#ffffff' }] : []; },
    note: '電気ストーブ1台＝1000Wで計算',
    stamps: [{ t: 2.5, text: 'アチチ!!', x: 790, y: 1060, rot: 8, color: YEL, size: 84, dur: 0.9 }],
    act(lt, s) { const st = s.P.stoves; st.visible = true; st.position.set(0, 0, -1.4);
      const ry = 0.55, u = heroZ(s, 0.15, 0.45, ry), p = zoukin(s, u, ry, lt); RAGM.color.copy(RAG0).lerp(RAG1, 0.75 * k(lt, 1.2, 2.6));
      const sm = s.P.smoke; sm.visible = lt > 1.0; sm.userData.items.forEach((m, i) => { const f = ((lt * 0.8 + i / 7) % 1); m.position.set(p.x + 0.25 - (i % 3) * 0.25 + f * 0.3, 0.1 + f * 1.6, p.z + 0.15 + (i % 2) * 0.1); m.scale.setScalar(0.9 + f * 2.2); });
      u.face(lt > 2.4 ? { lid: 0, brow: -1, browY: 1, look: [0.2, 0.4], mouth: 'o', open: 0.9 } : { lid: 0.2, brow: 0.8, look: [0.5, 0], mouth: 'flat' }); } },
  // 10) 9th: faster than sound, the windows break
  { sc: 'st', say: ['sonic'], pre: 0.12, hold: 0.3, pal: ['#8ec5ff', '#eaf4ff', '#ff5a4f'], show: [], hud: ['9往復目', '音速こえ'], hudColor: RED,
    cam: { p0: [0.1, 1.8, 6.0], p1: [0.1, 1.75, 5.7], l0: [0.1, 0.8, -0.3] }, shake: [[1.8, 0.06, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.5, 'whoosh_gust', -9], [1.8, 'impact_doon', -9], [1.9, 'crack_rock', -10], [2.6, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '秒速[384m]＞音速', y: 440, size: 76, border: RED, sub: '音速は秒速340m（15℃）。衝撃波が出る（試算）' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: '窓が パリーン', x: 540, y: 1500, h: 106, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.8, text: 'ドーン!!', x: 300, y: 860, rot: -8, color: YEL, size: 90, dur: 0.8 }, { t: 2.0, text: 'パリーン!', x: 780, y: 980, rot: 8, color: '#ffffff', size: 76, dur: 0.8 }],
    act(lt, s) { const h = s.P.house; h.visible = true; h.position.set(0.2, 0, -1.6); const d = Math.max(0, lt - 1.8), br = lt > 1.8;
      h.userData.panes.forEach(p => { p.visible = !br; }); h.userData.shards.forEach((m, i) => { m.visible = br && d < 1.3; const x0 = i % 2 ? 0.5 : -0.5, a = i * 2.1;
        m.position.set(x0 + Math.cos(a) * 0.15 * (1 + d), 0.58 + Math.sin(a) * 0.12 + d * 0.7 - d * d * 2.4, 0.55 + d * (0.7 + (i % 3) * 0.25)); m.rotation.set(d * 9 + i, d * 7, 0); });
      const rd = s.P.rouka; rd.visible = true; rd.position.set(0, 0, 0.35);
      const ph = lt - 1.6, x = ph < 0 ? -0.9 : Math.min(-0.9 + ph * 6, 0.1), ry = 1.2, u = heroZ(s, x, 0.5, ry); zoukin(s, u, ry, lt, ph > 0 ? 1 : 0);
      if (ph > 0) streakAB(s, V(-3.2, 0, 0.5), V(x, 0, 0.5));
      const b = s.P.boom; b.visible = d > 0 && d < 0.8; b.position.set(0.2, 0.6, 0.3); b.scale.setScalar(0.3 + d * 3); b.material.opacity = 0.8 * (1 - d / 0.8);
      u.face(ph > 0.1 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.3], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.8, look: [0.6, 0], mouth: 'flat' }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.5, 4.8], p1: [0.05, 1.5, 4.6], l0: [0.05, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1400, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1500, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0, 0.3); u.arm('L', 0.4, 0.5, 0.3); u.hand('L', 'pa'); u.arm('R', 2.3, 0.4, 1.4); u.hand('R', 'gu'); holdRag(s, u);
      u.face({ lid: 0.35, brow: 0.5, look: [0.1, 0.2], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['streak', 'rag', 'wall2', 'rouka', 'qtrain', 'desks', 'dome', 'stoves', 'smoke', 'house', 'boom'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); for (const am of u.arms) am.hand.scale.setScalar(1); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].scale.setScalar(1); s.P[n].rotation.set(0, 0, 0); }
  RAGM.color.copy(RAG0); s.hero.scale.setScalar(1); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしもぞうきんがけが', '1往復ごとに[2倍]速くなったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['ぞうきんがけ', '×2ずつ'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
