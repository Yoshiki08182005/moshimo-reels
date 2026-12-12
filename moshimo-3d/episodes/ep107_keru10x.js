// ep107_keru10x (pop / arm B 体の能力が一発で10倍): もしもキックが一発で10倍速くなったら？
// 型は sp_geppu2x / ep105。台本・数字・小道具は自作。
// 前提（試算）: ふつうのシュート 時速80km（仮定）= 秒速22.2m → 10倍 時速800km = 秒速222m（新幹線320kmの2.5倍）
//   サッカー場105m ÷ 222 = 0.47秒（ふつう4.7秒）／PK 11m ÷ 222 = 0.05秒（人の反応 約0.2秒）
//   威力（運動エネルギー）は速さの2乗 → 100倍。5号球430g（競技規則 410〜450g）：106J → 10,617J
//   = 1トンの車が時速16.6kmでぶつかるのと同じ（½×1000×4.6²）
//   真上：空気なし v²/2g = 2.5km。空気あり（直径22cm・Cd0.25・数値計算）= 159m（ふつう19m）→ 50階建て（1階3.2m）より高い
//   小石10g：½×0.01×222² = 247J ≒ 2kgの石を12.6mから落とすのと同じ
//   寝ぞう：片足10kg・足先 秒速3m（仮定）→30m：½×10×30² = 4,500J = 1トンの車が時速10.8km
import { run, THREE, V, clamp, ease, lerp, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep107_keru10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const Y = V(0, 1, 0);
const HOOK = ['#8fe39a', '#effbe9', '#ffffff'];
const AIR = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, roughness: 1, depthWrite: false });
const NET = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, roughness: 1, depthWrite: false, side: THREE.DoubleSide });
const GLASS = new THREE.MeshStandardMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.75, roughness: 0.2 });

function soccerBall() { const g = G(); sph(0.13, M('#ffffff', 0.5), 0, 0, 0, g);
  for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [0.6, 0.6, 0.6], [-0.6, -0.6, 0.6], [0.6, -0.6, -0.6], [-0.6, 0.6, -0.6]]) {
    const v = V(...d).normalize().multiplyScalar(0.098); sph(0.042, M('#22252d', 0.5), v.x, v.y, v.z, g); }
  return g; }
function goalProp() { const g = G();
  for (const x of [-0.9, 0.9]) cyl(0.035, 0.035, 1.0, '#ffffff', x, 0.5, 0, g);
  const bar = cyl(0.035, 0.035, 1.87, '#ffffff', 0, 1.0, 0, g); bar.rotation.z = Math.PI / 2;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.0), NET); back.position.set(0, 0.5, -0.5); g.add(back);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.5), NET); top.rotation.x = Math.PI / 2; top.position.set(0, 1.0, -0.25); g.add(top);
  for (const x of [-0.9, 0.9]) { const sd = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.0), NET); sd.rotation.y = Math.PI / 2; sd.position.set(x, 0.5, -0.25); g.add(sd); }
  return g; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  { const g = G(); g.userData.items = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 1, 4, 8), AIR); g.add(m); g.userData.items.push(m); } reg('streak', g); }
  reg('sball', soccerBall()); reg('sball2', soccerBall());
  reg('goal', goalProp()); reg('goal2', goalProp());
  // shinkansen-ish toy train, nose toward +x
  { const j = G(), f = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 1.5, 8, 18), M('#ffffff')); f.rotation.z = Math.PI / 2; j.add(f);
    sph(0.17, M('#ffffff'), 0.92, -0.02, 0, j, 2.0, 0.85, 1);
    rbox(2.0, 0.05, 0.35, 0.02, '#2f6bd8', 0, -0.05, 0, j);
    for (let i = 0; i < 7; i++) rbox(0.12, 0.07, 0.35, 0.02, M('#2c3b6b', 0.3), -0.7 + i * 0.2, 0.07, 0, j);
    reg('qtrain', j); }
  // field strip (origin = center)
  { const g = G(); rbox(3.0, 0.03, 1.3, 0.01, '#4fbf5f', 0, 0.015, 0, g); rbox(0.02, 0.035, 1.3, 0.005, '#ffffff', 0, 0.02, 0, g);
    for (const x of [-1.49, 1.49]) rbox(0.02, 0.035, 1.3, 0.005, '#ffffff', x, 0.02, 0, g); reg('field', g); }
  // tall building (origin = bottom center)
  { const g = G(); rbox(0.8, 3.2, 0.8, 0.04, '#8fa3c7', 0, 1.6, 0, g);
    for (let i = 0; i < 14; i++) rbox(0.66, 0.06, 0.02, 0.01, M('#2c3b6b', 0.3), 0, 0.25 + i * 0.21, 0.405, g); reg('bldg', g); }
  // wall with a window (origin = bottom center, front +z)
  { const g = G(); rbox(1.5, 1.8, 0.14, 0.03, '#ffe1b0', 0, 0.9, 0, g);
    const hole = rbox(0.7, 0.6, 0.02, 0.01, basic('#262a36'), 0, 1.05, 0.075, g);
    const pane = rbox(0.7, 0.6, 0.03, 0.01, GLASS, 0, 1.05, 0.085, g);
    for (const [w, h, x, y] of [[0.8, 0.06, 0, 1.38], [0.8, 0.06, 0, 0.72], [0.06, 0.66, -0.38, 1.05], [0.06, 0.66, 0.38, 1.05], [0.04, 0.6, 0, 1.05]]) rbox(w, h, 0.05, 0.01, '#ffffff', x, y, 0.1, g);
    const shards = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.TetrahedronGeometry(0.06), GLASS); g.add(m); shards.push(m); }
    g.userData = { ...g.userData, hole, pane, shards }; reg('wall', g); }
  { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 0), new THREE.MeshStandardMaterial({ color: '#8d8a86', roughness: 0.9, flatShading: true })); m.castShadow = true; reg('pebble', m); }
  // bed + futon
  { const g = G(); rbox(2.0, 0.35, 1.0, 0.06, '#c98f4a', 0, 0.175, 0, g); rbox(1.9, 0.16, 0.95, 0.06, '#ffffff', 0, 0.42, 0, g);
    sph(0.24, '#ffffff', -0.78, 0.55, 0, g, 1, 0.45, 1.4); reg('qbed', g); }
  reg('futon', rbox(1.0, 0.08, 0.95, 0.03, '#7ec8ff'));
  { const g = G(); for (let i = 0; i < 3; i++) { const m = cyl(0.012, 0.012, 0.16, basic('#22252d'), (i - 1) * 0.1, 0, 0, g); m.rotation.z = (i - 1) * 0.4; } reg('marks', g); }
  // kicking leg rig for the hero (near-camera leg when turned to +x)
  { const u = api.hero.userData, body = u.body;
    const kids = body.children.filter(c => Math.abs(c.position.x + 0.13) < 0.01 && (Math.abs(c.position.y - 0.32) < 0.01 || Math.abs(c.position.y - 0.06) < 0.01));
    const piv = G(); piv.position.set(-0.13, 0.5, 0); body.add(piv);
    caps(0.105, 0.22, '#2c3b6b', 0, -0.18, 0, piv); rbox(0.19, 0.12, 0.32, 0.05, '#ffffff', 0, -0.44, 0.05, piv);
    piv.visible = false; u._kick = { piv, kids }; }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
function h2At(s, x = 0, y = 0, z = 0, ry = 0) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); return w.userData; }
// leg angle: + = back swing, - = forward. ph = time since impact
function legAngle(ph) {
  if (ph < -0.08) return 0.9 * ease(k(ph, -0.5, -0.08));
  if (ph < 0) return lerp(0.9, -0.6, (ph + 0.08) / 0.08);
  if (ph < 0.5) return lerp(-0.6, -1.4, ease(k(ph, 0, 0.15)));
  return lerp(-1.4, 0, ease(k(ph, 0.5, 1.0)));
}
function kickPose(u, ph, arms = true, hi = 1) {
  const R = u._kick; R.piv.visible = true; R.kids.forEach(c => { c.visible = false; });
  R.piv.rotation.x = legAngle(ph) * (legAngle(ph) < 0 ? hi : 1);
  if (arms) { const w = ph > -0.5 && ph < 1.0 ? 1 : 0; u.body.rotation.x = -0.1 * w; u.arm('L', 0.6, 0.9, 0.4); u.arm('R', -0.3, 0.9, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); }
}
// world position of a ball resting in front of the kicking foot
const ballRest = (s, ry) => V(-0.13, 0.13, 0.44).multiplyScalar(s.hero.scale.x).applyAxisAngle(Y, ry).add(s.hero.position);
function fly(o, a, b, ph, dur) { o.visible = true; const f = clamp(ph / dur); o.position.copy(ph < 0 ? a : a.clone().lerp(b, f)); if (ph > 0) o.rotation.set(ph * 20, ph * 13, 0); return f; }
function streakAB(s, a, b) {
  const g = s.P.streak; g.visible = true; const d = b.clone().sub(a), L = Math.max(0.05, d.length()); const q = new THREE.Quaternion().setFromUnitVectors(Y, d.clone().normalize());
  g.userData.items.forEach((m, i) => { const sc = L * (0.55 + 0.45 * ((i * 37) % 10) / 10); m.quaternion.copy(q); m.scale.set(1, sc, 1);
    m.position.copy(b).addScaledVector(d, -sc / L / 2).add(V(0, (i - 3) * 0.05, (i % 2) ? 0.05 : -0.05)); });
}

// cold open / goal payoff: kick toward the goal at the back, the whole goal blows off to the sky
const HP = [-0.85, 0, 0.5], HRY = 2.55, GP = V(0.45, 0, -1.3), HIT = V(0.95, 0.75, -1.75);
const coldOpen = (lt, s, tK = 0.24, turnAt = 1.3) => {
  const turn = ease(k(lt, turnAt, turnAt + 0.5));
  const u = heroAt(s, HP[0], 0, HP[2], lerp(HRY, 0.15, turn)); const ph = lt - tK;
  if (turn < 0.05) kickPose(u, ph); else { u.arm('L', 0.3, 0.3, 0.3); u.hand('L', 'pa'); u.arm('R', 1.6, 0.3, 2.0); u.hand('R', 'choki'); }
  const a = ballRest(s, HRY), b = s.P.sball, f = fly(b, a, HIT, ph, 0.05); b.visible = ph < 0.06;
  if (ph > 0 && ph < 0.25) streakAB(s, a, HIT);
  const gl = s.P.goal; gl.visible = true; const tH = tK + 0.05, gf = Math.max(0, lt - tH), gu = clamp(gf / 0.9);
  gl.position.set(GP.x + gf * 0.9, gf * 3.4, GP.z - gf * 2.5); gl.rotation.set(-gf * 7, gf * 1.5, 0); gl.visible = gu < 1; gl.scale.setScalar(1.3 * (1 - 0.7 * k(gu, 0.5, 1)));
  const v = h2At(s, -0.15, 0, -0.95, 0.35), hp = lt > tH;
  if (hp) { v.body.rotation.x = -0.18 * (1 - k(lt, 0.6, 1.4)); v.arm('L', 2.6, 0.5, 0.3); v.arm('R', 2.6, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [0.5, 0.6], mouth: 'o', open: 1 }); }
  else { v.arm('L', 0.5, 0.6, 0.3); v.arm('R', 0.5, 0.6, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.3, brow: 0.5, look: [0, 0], mouth: 'smile' }); }
  return { u, turn };
};

const plan = [
  // 0) cold open (flash-forward of #4): kick -> the goal flies to the sky -> push in: "…ゴール♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [-0.1, 1.9, 7.2], p1: [-0.75, 1.5, 2.65], l0: [-0.1, 0.85, -0.6], l1: [-0.82, 1.42, 0.5], hold: 1.3, dur: 1.3 },
    shake: [[0.29, 0.08, 0.6]], lines: [[0.28, 0.8]],
    sfx: [[0.02, 'whoosh_swing', -12], [0.24, 'whoosh_gust', -9], [0.29, 'impact_doon', -8], [0.32, 'crack_rock', -13], [1.0, 'sparkle', -9], [1.4, 'whoosh_slide', -13], [2.2, 'text_tin', -11]],
    stamps: [{ t: 0.29, text: 'ドッカーン!!', x: 660, y: 900, rot: 8, color: YEL, size: 108, dur: 0.9 },
      { t: 1.0, text: '☆キラーン', x: 780, y: 380, rot: 10, color: '#fff3a8', size: 70, dur: 0.65 },
      { t: 2.15, text: '…ゴール♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 66, dur: 0.85 }],
    act(lt, s) { const { u, turn } = coldOpen(lt, s);
      if (turn > 0.05) u.face(lt > 2.0 ? { lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.5, 0.3], mouth: 'o', open: 0.3 });
      else u.face({ lid: 0.2, brow: 0.6, look: [0, 0], mouth: 'flat' });
      if (turn > 0.5) u.head.rotation.z = 0.12 * ease(k(lt, 2.0, 2.3)); } },
  // 1) title: ball at the feet
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ff8a5a'], show: [],
    cam: { p0: [0.1, 1.45, 4.7], p1: [0.1, 1.4, 4.4], l0: [0.1, 1.2, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '10倍!?', x: 790, y: 1100, rot: 8, color: RED, size: 72, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.45); const up = lt > 2.2;
      u.arm('L', up ? 2.7 : 0.4, 0.35, up ? 1.3 : 0.3); u.hand('L', 'gu'); u.arm('R', 0.4, 0.4, 0.3); u.hand('R', 'pa');
      const b = s.P.sball; b.visible = true; b.position.copy(ballRest(s, 0.45));
      u.face(up ? { lid: 0, brow: 0.8, look: [0.3, 0], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: 0.6, look: [0.3, -0.3], mouth: 'smile' }); } },
  // 2) fact: 80 -> 800 km/h, 2.5x a bullet train
  { sc: 'st', say: ['fact'], pre: 0.12, pal: ['#8fd3ff', '#eef6ff', '#ffd23a'], show: [], hud: ['キックの速さ', '時速800km'],
    cam: { p0: [0.3, 1.6, 6.4], p1: [0.3, 1.55, 6.0], l0: [0.3, 1.2, 0] }, lines: [[2.1, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.75, 'whoosh_swing', -12], [2.05, 'whoosh_gust', -9], [3.7, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '時速80km → [800km]', y: 430, size: 76, border: CY, sub: 'ふつうのシュート（仮定）×10（試算）' }] : []; },
    tags(lt) { const t0 = 3.75; return lt > t0 ? [{ t: t0, text: '新幹線の2.5倍', x: 540, y: 1500, h: 110, bg: YEL }] : []; },
    act(lt, s) { const tr = s.P.qtrain; tr.visible = true; tr.scale.setScalar(0.7); tr.position.set(-1.2 + lt * 0.3, 0.3, -1.6);
      const ry = 1.25, u = heroAt(s, -0.35, 0, 0.4, ry), ph = lt - 2.1; kickPose(u, ph);
      const a = ballRest(s, ry), to = V(7, 1.6, -0.4), b = s.P.sball, f = fly(b, a, to, ph, 0.1); b.visible = f < 1;
      if (ph > 0 && ph < 0.3) streakAB(s, a, b.position.clone());
      u.face(ph > 0.1 ? { lid: 0.1, brow: -0.6, browY: 1, look: [0.7, 0.3], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.7, look: [0.6, -0.2], mouth: 'smile' }); } },
  // 3) field end to end in 0.5 s
  { sc: 'st', say: ['field'], pre: 0.12, hold: 0.4, pal: ['#5bc77a', '#e6f7ea', '#ffffff'], show: [], hud: ['サッカー場', '0.5秒'], hudColor: YEL,
    cam: { p0: [0, 2.6, 5.4], p1: [0, 2.5, 5.1], l0: [0, 0.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.5, 'whoosh_gust', -10], [1.0, 'impact_don', -10], [1.9, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '端から端 [0.5秒]', y: 430, size: 76, border: YEL, sub: '105m÷秒速222m（試算）' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: 'ふつう 4.7秒', x: 270, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 0.5秒', x: 790, y: 1500, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const fd = s.P.field; fd.visible = true; fd.position.set(0, 0, 0);
      const g = s.P.goal; g.visible = true; g.scale.setScalar(0.4); g.position.set(0.95, 0, 0); g.rotation.set(0, -Math.PI / 2, 0);
      s.hero.scale.setScalar(0.42); const ry = 1.5, u = heroAt(s, -0.75, 0, 0.1, ry), ph = lt - 0.5; kickPose(u, ph);
      const a = ballRest(s, ry), b = s.P.sball; b.scale.setScalar(0.5); a.y = 0.065; fly(b, a, V(1.0, 0.15, 0.05), ph, 0.47);
      if (ph > 0 && ph < 0.6) streakAB(s, a, b.position.clone());
      u.face(ph > 0.5 ? { lid: 0.4, brow: 0.6, look: [0.6, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.7, look: [0.6, 0], mouth: 'flat' }); } },
  // 4) power x100
  { sc: 'st', say: ['power'], pre: 0.12, hold: 0.4, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hero2: true, hud: ['威力', '×100'], hudColor: YEL,
    cam: { p0: [0, 1.45, 5.0], p1: [0, 1.42, 4.7], l0: [0, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'text_pa', -11], [1.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '速さ[×10] → 威力[×100]', y: 430, size: 72, border: YEL, sub: '運動エネルギー＝½×重さ×速さ²' }] : []; },
    tags(lt) { return lt > 1.2 ? [{ t: 1.2, text: 'ふつう 106J', x: 270, y: 1520, h: 80, bg: '#ffffff' }, { t: 1.6, text: 'あなた 1万J', x: 790, y: 1520, h: 96, bg: RED, fg: '#ffffff' }] : []; },
    note: 'サッカーボール430gで計算（試算）',
    act(lt, s) { const v = h2At(s, -0.72, 0, 0, 0.3); v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 0.3, 0.3, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa');
      const b2 = s.P.sball2; b2.visible = true; b2.position.set(-0.58, 0.13, 0.42);
      const ry = -0.35, u = heroAt(s, 0.72, 0, 0, ry); kickPose(u, -0.15, false); u.arm('L', 2.5, 0.35, 0.4); u.hand('L', 'gu'); u.arm('R', 0.3, 0.6, 0.3); u.hand('R', 'pa');
      const b = s.P.sball; b.visible = true; b.position.copy(ballRest(s, ry)); b.scale.setScalar(1 + 0.2 * (lt > 1.6 && lt < 2.0 ? Math.max(0, Math.sin((lt - 1.6) * 8)) : 0));
      v.face({ lid: 0.3, brow: 0.2, look: [0.6, -0.3], mouth: 'flat' });
      u.face(lt > 1.5 ? { lid: 0.5, brow: 0.8, look: [0, 0], mouth: 'smile' } : { lid: 0.3, brow: 0.6, look: [0.2, -0.3], mouth: 'smile' }); } },
  // 5) one ball = a car bump at 17 km/h -> the goal flies (cold-open payoff)
  { sc: 'st', say: ['goal'], pre: 0.12, pal: HOOK, show: [], hero2: true, hud: ['ボール1個', '1万J'], hudColor: YEL,
    cam: { p0: [-0.1, 1.9, 7.2], p1: [-0.1, 1.88, 6.8], l0: [-0.1, 0.85, -0.6] },
    shake: [[2.65, 0.06, 0.5]], lines: [[2.65, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [2.4, 'whoosh_swing', -12], [2.6, 'whoosh_gust', -10], [2.65, 'impact_doon', -9], [3.5, 'sparkle', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '車が[時速17km]で ゴツン', y: 430, size: 70, border: YEL, sub: 'ボール430g＝1トンの車と同じエネルギー（試算）' }] : []; },
    tags(lt) { const t0 = 3.0; return lt > t0 ? [{ t: t0, text: 'ゴールが 吹っ飛ぶ', x: 540, y: 1500, h: 110, bg: CY }] : []; },
    stamps: [{ t: 2.65, text: 'ドッカーン!', x: 660, y: 900, rot: 8, color: YEL, size: 84, dur: 0.8 }],
    act(lt, s) { const { u } = coldOpen(lt, s, 2.6, 99); u.face({ lid: 0.2, brow: 0.6, look: [0, 0], mouth: 'flat' }); } },
  // 6) straight up: 160 m, higher than a 50-storey building
  { sc: 'st', say: ['sky'], pre: 0.12, pal: ['#7fc8ff', '#e6f3ff', '#ffd23a'], show: [], hud: ['真上に', '160m'], hudColor: YEL,
    cam: { p0: [0.2, 1.5, 6.2], p1: [0.2, 2.3, 6.0], l0: [0.2, 1.4, 0], l1: [0.2, 2.3, 0], dur: 3.5 },
    sfx: [[0.3, 'text_pa', -10], [0.55, 'whoosh_gust', -10], [2.3, 'text_pa', -11], [3.6, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '真上にけると [160m]', y: 430, size: 72, border: YEL, sub: '空気の抵抗も計算（空気なしなら2.5km・試算）' }] : []; },
    note: 'ボールの抵抗係数0.25・ふつうは19m（試算）',
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: '50階建てより高い', x: 540, y: 1500, h: 106, bg: CY }] : []; },
    act(lt, s) { const bd = s.P.bldg; bd.visible = true; bd.position.set(1.05, 0, -1.3);
      const ry = 0.25, u = heroAt(s, -0.45, 0, 0.4, ry), ph = lt - 0.6; kickPose(u, ph, true, 1.3);
      const a = ballRest(s, ry), b = s.P.sball; b.visible = true;
      if (ph < 0) b.position.copy(a); else { b.position.set(a.x, a.y + ph * 6, a.z); b.rotation.x = ph * 20; if (ph < 0.6) streakAB(s, a, b.position.clone()); }
      u.face(ph > 0.1 ? { lid: 0, brow: 0.6, look: [0, 1], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.7, look: [0.2, -0.4], mouth: 'flat' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) nobody can stop it
  { sc: 'st', say: ['keeper'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ff5a4f'], show: [], hero2: true, hud: ['ゴールまで', '0.05秒'], hudColor: RED,
    cam: { p0: [0.1, 1.55, 5.8], p1: [0.1, 1.5, 5.5], l0: [0.1, 1.1, -0.3] }, lines: [[1.1, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_swing', -12], [1.1, 'whoosh_gust', -9], [1.4, 'comic_stupid', -12], [3.7, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '反応 [0.2秒] ＞ ボール 0.05秒', y: 430, size: 64, border: RED, sub: 'PKの11m÷秒速222m（試算）' }] : []; },
    tags(lt) { const t0 = 3.6; return lt > t0 ? [{ t: t0, text: '誰も止められない', x: 540, y: 1500, h: 106, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.15, text: 'ズバッ!', x: 760, y: 1150, rot: 8, color: '#ffffff', size: 78, dur: 0.9 }],
    act(lt, s) { const g = s.P.goal2; g.visible = true; g.scale.setScalar(0.85); g.position.set(1.35, 0, -0.9); g.rotation.set(0, -0.9, 0);
      const ry = 1.15, u = heroAt(s, -0.7, 0, 0.35, ry), ph = lt - 1.1; kickPose(u, ph);
      const late = ease(k(ph, 0.2, 0.5)); const v = h2At(s, 0.75, 0, -0.35, -1.0); v.body.rotation.z = 0.5 * late; v.body.position.y = 0.1 * Math.sin(Math.PI * late);
      v.arm('L', 2.4 * late + 0.4, 0.8, 0.2); v.arm('R', 2.4 * late + 0.4, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa');
      const a = ballRest(s, ry), to = V(1.55, 0.6, -1.05), b = s.P.sball; fly(b, a, to, ph, 0.05);
      if (ph > 0 && ph < 0.25) streakAB(s, a, to);
      const mk = s.P.marks; mk.visible = ph > 0.6; mk.position.set(0.75, 2.15, -0.35);
      v.face(ph > 0.2 ? { lid: 0.1, brow: -1, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.6, look: [-0.6, 0], mouth: 'flat' });
      u.face(ph > 0.5 ? { lid: 0.1, brow: -1, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.5 } : { lid: 0.25, brow: 0.8, look: [0.6, -0.2], mouth: 'flat' }); } },
  // 9) a pebble -> the window breaks
  { sc: 'st', say: ['ishi'], pre: 0.12, hold: 0.3, pal: ['#ffcf6b', '#fff6e0', '#ff5a4f'], show: [], hud: ['小石10g', '250J'], hudColor: RED,
    cam: { p0: [0.15, 1.5, 5.6], p1: [0.15, 1.47, 5.3], l0: [0.15, 1.05, 0] }, shake: [[1.25, 0.04, 0.3]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_swing', -12], [1.22, 'whoosh_gust', -12], [1.25, 'crack_rock', -8], [2.0, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '小石でも [250J]', y: 430, size: 76, border: RED, sub: '2kgの石を13mから落とすのと同じ（試算）' }] : []; },
    tags(lt) { const t0 = 1.7; return lt > t0 ? [{ t: t0, text: '窓ガラス パリーン', x: 540, y: 1500, h: 106, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.25, text: 'パリーン!', x: 760, y: 1050, rot: 8, color: YEL, size: 84, dur: 0.8 }],
    act(lt, s) { const w = s.P.wall; w.visible = true; w.position.set(0.95, 0, -0.6); w.rotation.set(0, -0.75, 0); w.updateMatrixWorld(true);
      const pc = w.localToWorld(V(0, 1.05, 0.1)), br = lt > 1.25, d = Math.max(0, lt - 1.25);
      w.userData.pane.visible = !br; w.userData.shards.forEach((m, i) => { m.visible = br && d < 1.2; const a = i * 2.4;
        m.position.set(Math.cos(a) * 0.25 * (1 + d * 2), 1.05 + Math.sin(a) * 0.22 + d * 0.8 - d * d * 2.5, 0.1 + d * (0.8 + (i % 3) * 0.3)); m.rotation.set(d * 9 + i, d * 7, 0); });
      const ry = 1.0, u = heroAt(s, -0.45, 0, 0.45, ry), ph = lt - 1.2; kickPose(u, ph);
      const a = ballRest(s, ry); a.y = 0.05; const p = s.P.pebble; p.visible = ph < 0.05; fly(p, a, pc, ph, 0.05);
      if (ph > 0 && ph < 0.2) streakAB(s, a, pc);
      u.face(ph > 0.1 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.3], mouth: 'o', open: 0.8 } : { lid: 0.4, brow: 0.4, look: [0.6, -0.4], mouth: 'smile' }); } },
  // 10) kicking the futon in your sleep -> the bed creaks
  { sc: 'st', say: ['futon'], pre: 0.12, hold: 0.3, pal: ['#7f8be0', '#eceefe', '#ffd23a'], show: [], hud: ['寝ぞうキック', '4500J'], hudColor: RED,
    cam: { p0: [0, 1.9, 4.9], p1: [0, 1.85, 4.6], l0: [0, 0.95, 0] }, shake: [[1.55, 0.04, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [1.5, 'whoosh_gust', -11], [1.55, 'impact_don', -9], [1.7, 'crack_rock', -14], [2.4, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '寝ぞうキック [4500J]', y: 430, size: 72, border: RED, sub: '片足10kg・足先 秒速3m×10（仮定・試算）' }] : []; },
    note: '1トンの車が時速11kmでぶつかるのと同じ',
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: 'ベッドが ミシッ', x: 540, y: 1500, h: 106, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.6, text: 'ミシッ!!', x: 780, y: 1150, rot: 8, color: YEL, size: 80, dur: 0.8 }, { t: 0.4, text: 'Zzz…', x: 300, y: 1000, rot: -6, color: '#ffffff', size: 60, dur: 1.0 }],
    act(lt, s) { const bed = s.P.qbed; bed.visible = true; bed.position.set(0, 0, 0); const d = Math.max(0, lt - 1.55);
      bed.rotation.z = lt > 1.55 ? 0.05 * Math.sin(d * 18) * Math.exp(-d * 2.5) : 0;
      const u = heroAt(s, 0.86, 0.79, 0.05, 0); s.hero.rotation.set(0, 0, Math.PI / 2); kickPose(u, lt - 1.55, false);
      u.arm('L', 0.2, 0.1, 0.2); u.arm('R', 0.6, 0.1, 1.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      const f = s.P.futon; f.visible = true; f.position.set(0.42 + d * 0.3, 1.08 + d * 3.2 - d * d * 1.2, 0.05 + d * 0.6); f.rotation.set(d * 3, 0, d * 2);
      u.face(lt > 1.6 ? { lid: 0.2, brow: -1, browY: 1, look: [0, 0.5], mouth: 'o', open: 0.7 } : { lid: 1, brow: 0.2, look: [0, 0], mouth: 'smile' }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.5, 4.8], p1: [0.05, 1.5, 4.6], l0: [0.05, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1400, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1500, h: 68, bg: YEL }] : []; },
    act(lt, s) { const ry = 0.3, u = heroAt(s, -0.05, 0, 0, ry); u.arm('L', 0.4, 0.5, 0.3); u.hand('L', 'pa'); u.arm('R', 1.6, 0.3, 2.0); u.hand('R', 'choki');
      const b = s.P.sball; b.visible = true; b.position.copy(ballRest(s, ry)); b.rotation.y = lt * 2;
      u.face({ lid: 0.35, brow: 0.5, look: [0.1, 0.2], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['streak', 'sball', 'sball2', 'goal', 'goal2', 'qtrain', 'field', 'bldg', 'wall', 'pebble', 'qbed', 'futon', 'marks', 'ball'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); for (const am of u.arms) am.hand.scale.setScalar(1);
    if (u._kick) { u._kick.piv.visible = false; u._kick.piv.rotation.set(0, 0, 0); u._kick.kids.forEach(c => { c.visible = true; }); } }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].scale.setScalar(1); s.P[n].rotation.set(0, 0, 0); }
  s.hero.scale.setScalar(1); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしもキックが', '一発で[10倍]速くなったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['キック', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
