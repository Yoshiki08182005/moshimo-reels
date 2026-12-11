// ep105_nageru10x (pop / arm B 体の能力が一発で10倍): もしも投げる速さが一発で10倍になったら？
// 型は sp_geppu2x / ep89。台本・数字・小道具は自作。
// 前提（試算）: ふつうに投げる球速 時速100km（仮定：大人の速めの1球）
//   10倍 時速1000km ＝ 秒速277.8m（音速の0.82倍・旅客機の巡航なみ）
//   ピッチャー→キャッチャー 18.44m ÷ 277.8 ＝ 0.066秒（まばたき約0.1〜0.15秒より速い／人の反応 約0.2秒）
//   威力（運動エネルギー）は速さの2乗 → 100倍。野球ボール145g：56J → 5,594J
//   雪玉100g：½×0.1×277.8² ＝ 3,858J ＝ 1トンの車が時速10kmでぶつかるのと同じ（½×1000×2.78²）
//   100倍 時速1万km ＝ 音速(1225km/h)の8.2倍。よどみ点温度 288K + v²/2cp ≒ 4,100K → 表面は数千℃（試算）
//   45°で投げた飛距離：空気なし v²/g ＝ 7.9km。空気あり（Cd0.35・直径7.3cm・145g、数値計算）＝ 375m（ふつう 58m）
//   紙くず5g：½×0.005×277.8² ＝ 193J ≒ 2kgの石を9.8mから落とすのと同じ
import { run, THREE, V, clamp, ease, lerp, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep105_nageru10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#9fdcff', '#f2fbff', '#ffffff'];
const AIR = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, roughness: 1, depthWrite: false });

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // speed streaks (horizontal white lines)
  { const g = G(); g.userData.items = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 1, 4, 8), AIR); m.rotation.z = Math.PI / 2; g.add(m); g.userData.items.push(m); } reg('streak', g); }
  // snow powder puffs
  { const g = G(); g.userData.items = []; for (let i = 0; i < 14; i++) g.userData.items.push(sph(1, M('#ffffff', 1), 0, 0, 0, g)); reg('powder', g); }
  // snowball
  reg('snowball', sph(0.08, M('#ffffff', 0.9)));
  // snowman (origin = bottom center)
  { const g = G(); const b = sph(0.42, M('#ffffff', 0.9), 0, 0.4, 0, g); const h = G(); h.position.set(0, 1.0, 0); g.add(h);
    sph(0.28, M('#ffffff', 0.9), 0, 0, 0, h); for (const sx of [-1, 1]) sph(0.035, '#22252d', sx * 0.1, 0.06, 0.25, h);
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 12), M('#ff8a2a')); c.rotation.x = Math.PI / 2; c.position.set(0, -0.02, 0.36); h.add(c);
    for (const y of [0.55, 0.35]) sph(0.035, '#22252d', 0, y, 0.4, g);
    g.userData.body = b; g.userData.head = h; reg('snowman', g); }
  // bucket hat (flies away)
  { const g = G(); cyl(0.17, 0.13, 0.22, '#ff5a4f', 0, 0, 0, g); reg('bucket', g); }
  // toy jet, nose toward +x
  { const j = G(), f = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 1.1, 8, 18), M('#ffffff')); f.rotation.z = Math.PI / 2; j.add(f);
    rbox(0.34, 0.04, 1.5, 0.02, '#35a7ff', -0.05, -0.04, 0, j); rbox(0.22, 0.04, 0.6, 0.02, '#35a7ff', -0.6, 0.02, 0, j); rbox(0.26, 0.34, 0.04, 0.02, '#35a7ff', -0.62, 0.2, 0, j);
    for (let i = 0; i < 6; i++) sph(0.035, M('#2c3b6b', 0.3), 0.42 - i * 0.16, 0.07, 0.165, j);
    sph(0.07, M('#2c3b6b', 0.3), 0.62, 0.06, 0.1, j, 1.3, 0.8, 0.8); reg('jet', j); }
  // catcher mitt
  { const g = G(); sph(0.17, M('#a8642e', 0.7), 0, 0, 0, g, 1, 1.1, 0.55); sph(0.1, M('#7a4420', 0.7), 0, 0, 0.06, g, 1, 1, 0.4); reg('mitt', g); }
  // fireball trail (for the x100 ball)
  { const g = G(); g.userData.items = [];
    for (let i = 0; i < 7; i++) g.userData.items.push(sph(1, new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffb02e' : '#ff5a1f', transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false }), 0, 0, 0, g));
    reg('fire', g); }
  // trash can (origin = bottom center) with a hole decal front/back
  { const g = G(); cyl(0.26, 0.21, 0.62, '#4fb0ff', 0, 0.31, 0, g); cyl(0.27, 0.27, 0.04, '#3a8fd8', 0, 0.62, 0, g);
    g.userData.holes = [0.27, -0.27].map(z => { const h = cyl(0.06, 0.06, 0.02, basic('#1b1b1f'), 0, 0.36, z * 0.92, g); h.rotation.x = Math.PI / 2; return h; });
    reg('trash', g); }
  // paper ball
  { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 0), new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.9, flatShading: true })); m.castShadow = true; reg('paper', m); }
  // stress lines over the catcher's head ("?")
  { const g = G(); for (let i = 0; i < 3; i++) { const m = cyl(0.012, 0.012, 0.16, basic('#22252d'), (i - 1) * 0.1, 0, 0, g); m.rotation.z = (i - 1) * 0.4; } reg('marks', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
function h2At(s, x = 0, y = 0, z = 0, ry = 0) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); return w.userData; }
// overhand throw with the near-camera arm ('L' when turned toward +x). ph: time since release (negative = wind-up)
function throwPose(u, ph) {
  if (ph < 0) { const w = ease(k(ph, -0.45, -0.05)); u.arm('L', lerp(0.4, 2.7, w), 0.35, lerp(0.3, 1.3, w)); u.body.rotation.x = -0.12 * w; u.hand('L', 'gu'); }
  else { const f = ease(k(ph, 0, 0.12)); u.arm('L', lerp(2.7, 0.7, f), 0.2, lerp(1.3, 0.05, f)); u.body.rotation.x = 0.28 * f * (1 - k(ph, 0.6, 1.2)); u.hand('L', 'pa'); }
  u.arm('R', 0.9, 0.5, 0.4); u.hand('R', 'pa');
}
// ball in hand before release, flying in a straight line after release
function ballFly(o, u, ph, to, dur = 0.07) {
  o.visible = true;
  if (ph < 0) { o.position.copy(u.handPos('L')); return 0; }
  const f = clamp(ph / dur); const a = u.handPos('L'); o.position.copy(a.lerp(to, f)); return f;
}
function streaks(s, x0, x1, y, z) {
  const g = s.P.streak; g.visible = true; const L = Math.max(0.05, x1 - x0);
  g.userData.items.forEach((m, i) => { m.scale.set(1, L * (0.6 + 0.4 * ((i * 37) % 10) / 10), 1); m.position.set(x1 - m.scale.y / 2, y + (i - 3) * 0.05, z + ((i % 2) ? 0.04 : -0.04)); });
}
function powder(s, c, t, amt = 1) {
  if (t < 0) return; const g = s.P.powder; g.visible = true;
  g.userData.items.forEach((m, i) => { const a = i / 14 * Math.PI * 2, r = (0.3 + 1.1 * (1 - Math.exp(-t * 4))) * (0.7 + 0.3 * ((i * 7) % 5) / 5);
    m.position.set(c.x + Math.cos(a) * r, Math.max(0.05, c.y + Math.sin(a) * r * 0.8 - t * t * 0.4), c.z + Math.sin(i * 1.7) * 0.4); m.scale.setScalar((0.12 + 0.12 * ((i * 3) % 4) / 4) * amt * (1 - k(t, 1.2, 2.2))); m.visible = m.scale.x > 0.01; });
}
// snowman hit at tHit: blasts to powder, bucket flies to the sky (gone at ~tHit+0.75)
function snowmanHit(s, lt, tHit, x = 1.0, z = -0.1) {
  const sm = s.P.snowman, b = s.P.bucket; sm.visible = true; sm.position.set(x, 0, z);
  const hit = lt >= tHit; sm.userData.body.visible = sm.userData.head.visible = !hit;
  const f = Math.max(0, lt - tHit), u = clamp(f / 0.75);
  b.visible = u < 1; b.scale.setScalar(1 - k(u, 0.7, 1));
  b.position.set(x + f * 1.6, 1.4 + f * 4.5, z - f * 3); b.rotation.set(0, 0, hit ? -0.3 - f * 9 : -0.25);
  if (hit) powder(s, V(x, 0.7, z), f);
}

const coldOpen = (lt, s, tR = 0.24, turnAt = 1.3) => {
  const turn = ease(k(lt, turnAt, turnAt + 0.45));
  const u = heroAt(s, -0.6, 0, 0.3, 1.15 * (1 - turn) + 0.1 * turn);
  const ph = lt - tR;
  if (turn < 0.05) throwPose(u, ph);
  else { u.arm('L', 0.3, 0.3, 0.3); u.hand('L', 'pa'); u.arm('R', 1.6, 0.3, 2.0); u.hand('R', 'choki'); }
  const f = ballFly(s.P.snowball, u, ph, V(0.75, 0.75, -0.3), 0.05); s.P.snowball.visible = ph < 0.05;
  if (ph > 0 && ph < 0.25) streaks(s, -0.4, 0.7, 1.2 - 0.4 * f, 0.1);
  snowmanHit(s, lt, tR + 0.05, 0.75, -0.3);
  const v = h2At(s, 1.25, 0, -1.5, -0.5), hp = ph > 0.06;
  if (hp) { v.body.rotation.x = -0.15 * (1 - k(lt, 0.5, 1.2)); v.arm('L', 1.9, 0.9, 0.3); v.arm('R', 1.9, 0.9, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.6, 0.5], mouth: 'o', open: 1 }); }
  else { v.arm('L', 0.2, 0.2, 0.3); v.arm('R', 0.2, 0.2, 0.3); v.face({ lid: 0.3, brow: 0.3, look: [-0.5, 0], mouth: 'smile' }); }
  return { u, turn };
};

const plan = [
  // 0) cold open (flash-forward of #5): snowball -> snowman blown to powder, bucket to the sky -> push in: "…ストライク♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.25, 1.5, 6.6], p1: [-0.55, 1.5, 2.45], l0: [0.25, 1.05, -0.3], l1: [-0.6, 1.42, 0.3], hold: 1.3, dur: 1.3 },
    shake: [[0.29, 0.08, 0.6]], lines: [[0.28, 0.8]],
    sfx: [[0.02, 'whoosh_slide', -12], [0.24, 'whoosh_gust', -9], [0.29, 'impact_doon', -8], [0.3, 'collapse', -12], [1.0, 'sparkle', -9], [1.4, 'whoosh_slide', -13], [2.2, 'text_tin', -11]],
    stamps: [{ t: 0.29, text: 'ドパーン!!', x: 720, y: 1000, rot: 8, color: YEL, size: 112, dur: 0.9 },
      { t: 1.0, text: '☆キラーン', x: 800, y: 420, rot: 10, color: '#fff3a8', size: 70, dur: 0.65 },
      { t: 2.15, text: '…ストライク♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 64, dur: 0.85 }],
    act(lt, s) { const { u, turn } = coldOpen(lt, s);
      if (turn > 0.05) u.face(lt > 2.0 ? { lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.5, 0.3], mouth: 'o', open: 0.3 });
      else u.face(lt > 0.35 ? { lid: 0.1, brow: -0.6, browY: 1, look: [0.6, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.8, look: [0.6, 0], mouth: 'flat' });
      if (turn > 0.5) u.head.rotation.z = 0.12 * ease(k(lt, 2.0, 2.3)); } },
  // 1) title: holding a ball, ready
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ff8a5a'], show: [],
    cam: { p0: [0.1, 1.5, 4.7], p1: [0.1, 1.45, 4.4], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '10倍!?', x: 790, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0.1, 0.45); const up = lt > 2.2;
      u.arm('L', up ? 2.7 : 1.0, 0.35, up ? 1.3 : 0.9); u.hand('L', 'gu'); u.arm('R', 0.4, 0.3, 0.6); u.hand('R', 'pa');
      const b = s.P.ball; b.visible = true; b.position.copy(u.handPos('L'));
      u.face(up ? { lid: 0, brow: 0.8, look: [0.3, 0], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: 0.6, look: [0.3, 0.2], mouth: 'smile' }); } },
  // 2) fact: 100 -> 1000 km/h, as fast as a jet
  { sc: 'st', say: ['fact'], pre: 0.12, pal: ['#8fd3ff', '#eef6ff', '#ffd23a'], show: [], hud: ['投げる速さ', '時速1000km'],
    cam: { p0: [0.3, 1.6, 6.4], p1: [0.3, 1.55, 6.0], l0: [0.3, 1.25, 0] }, lines: [[2.0, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.95, 'whoosh_gust', -9], [2.9, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '時速100km → [1000km]', y: 430, size: 76, border: CY, sub: '大人の速めの1球（仮定）×10（試算）' }] : []; },
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: 'ジェット機なみ', x: 540, y: 1500, h: 110, bg: YEL }] : []; },
    act(lt, s) { const j = s.P.jet; j.visible = true; j.scale.setScalar(0.65); j.position.set(-0.6 + lt * 0.35, 2.05, -1.0);
      const u = heroAt(s, -0.5, 0, 0.3, 1.15); const ph = lt - 2.0; throwPose(u, ph);
      const b = s.P.ball, f = ballFly(b, u, ph, V(6, 2.3, -0.5), 0.12); b.visible = f < 1; if (ph > 0 && ph < 0.3) streaks(s, -0.6, b.position.x, b.position.y, b.position.z);
      u.face(ph > 0.1 ? { lid: 0.1, brow: -0.6, browY: 1, look: [0.7, 0.4], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.7, look: [0.6, 0.3], mouth: 'smile' }); } },
  // 3) mound -> catcher in 0.07 s
  { sc: 'st', say: ['mound'], pre: 0.12, pal: ['#5bc77a', '#e6f7ea', '#ffffff'], show: [], hero2: true, hud: ['キャッチャーまで', '0.07秒'], hudColor: YEL,
    cam: { p0: [0, 1.5, 5.6], p1: [0, 1.48, 5.3], l0: [0, 1.15, 0] }, lines: [[0.8, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_gust', -10], [0.86, 'impact_don', -9], [2.4, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'キャッチャーまで [0.07秒]', y: 430, size: 70, border: YEL, sub: '18.44m÷秒速278m（試算）' }] : []; },
    tags(lt) { const t0 = 2.1; return lt > t0 ? [{ t: t0, text: 'まばたきより速い', x: 540, y: 1500, h: 106, bg: CY }] : []; },
    stamps: [{ t: 0.86, text: 'ズドン!!', x: 780, y: 1150, rot: 8, color: YEL, size: 80, dur: 0.8 }],
    act(lt, s) { const u = heroAt(s, -0.7, 0, 0.2, 1.15), ph = lt - 0.8; throwPose(u, ph);
      const v = h2At(s, 0.75, 0, 0.0, -1.0); const mp = V(0.57, 0.92, 0.25); v.reach('R', mp); v.hand('R', 'pa'); v.arm('L', 0.3, 0.3, 0.3);
      const m = s.P.mitt; m.visible = true; m.position.copy(mp); m.rotation.set(0, -1.0, 0);
      const b = s.P.ball, f = ballFly(b, u, ph, mp.clone().add(V(-0.05, 0, 0.05)), 0.066); if (ph > 0 && ph < 0.25) streaks(s, -0.7, b.position.x, b.position.y, b.position.z);
      if (ph > 0.066) { v.body.position.x = 0.12 * (1 - k(ph, 0.05, 0.6)); }
      v.face(ph > 0.2 ? { lid: ph > 1.2 && ph < 1.4 ? 1 : 0.05, brow: -0.8, browY: 1, look: [-0.6, 0], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.6, look: [-0.6, 0], mouth: 'flat' });
      u.face(ph > 0.2 ? { lid: 0.45, brow: 0.6, look: [0.6, 0], mouth: 'smile' } : { lid: 0.25, brow: 0.8, look: [0.6, 0], mouth: 'flat' }); } },
  // 4) power x100 (energy ~ speed^2): normal vs you
  { sc: 'st', say: ['power'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hero2: true, hud: ['威力', '×100'], hudColor: YEL,
    cam: { p0: [0, 1.45, 5.0], p1: [0, 1.42, 4.7], l0: [0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'text_pa', -11], [1.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '速さ[×10] → 威力[×100]', y: 430, size: 72, border: YEL, sub: '運動エネルギー＝½×重さ×速さ²' }] : []; },
    tags(lt) { return lt > 1.2 ? [{ t: 1.2, text: 'ふつう 56J', x: 270, y: 1520, h: 80, bg: '#ffffff' }, { t: 1.6, text: 'あなた 5600J', x: 790, y: 1520, h: 96, bg: RED, fg: '#ffffff' }] : []; },
    note: '野球ボール145gで計算（試算）',
    act(lt, s) { const v = h2At(s, -0.7, 0, 0, 0.3); v.arm('R', 1.1, 0.3, 0.6); v.hand('R', 'gu'); v.arm('L', 0.2, 0.2, 0.2);
      const u = heroAt(s, 0.7, 0, 0, -0.3); u.arm('L', 2.5, 0.35, 0.4); u.hand('L', 'gu'); u.arm('R', 0.3, 0.3, 1.9); u.hand('R', 'gu');
      const b = s.P.ball; b.visible = true; b.position.copy(u.handPos('L')); b.scale.setScalar(1 + 0.25 * Math.max(0, Math.sin((lt - 1.6) * 8)) * (lt > 1.6 && lt < 2.0 ? 1 : 0));
      const b2 = s.P.paper; b2.visible = true; b2.position.copy(v.handPos('R'));
      v.face({ lid: 0.3, brow: 0.2, look: [0.6, 0], mouth: 'flat' });
      u.face(lt > 1.5 ? { lid: 0.5, brow: 0.8, look: [0, 0], mouth: 'smile' } : { lid: 0.3, brow: 0.6, look: [0.2, 0.4], mouth: 'smile' }); } },
  // 5) snowball = a car bumping at 10 km/h -> the snowman (cold-open payoff)
  { sc: 'st', say: ['snow'], pre: 0.12, pal: HOOK, show: [], hero2: true, hud: ['雪玉1個', '3900J'], hudColor: YEL,
    cam: { p0: [0.25, 1.5, 6.6], p1: [0.25, 1.48, 6.2], l0: [0.25, 1.05, -0.3] },
    shake: [[2.05, 0.06, 0.5]], lines: [[2.05, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [2.0, 'whoosh_gust', -10], [2.05, 'impact_doon', -9], [2.1, 'collapse', -13], [2.8, 'sparkle', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '車が[時速10km]で ゴツン', y: 430, size: 70, border: YEL, sub: '雪玉100g＝1トンの車と同じエネルギー（試算）' }] : []; },
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: '雪だるま 粉々', x: 540, y: 1500, h: 110, bg: CY }] : []; },
    stamps: [{ t: 2.05, text: 'ドパーン!', x: 720, y: 1000, rot: 8, color: YEL, size: 84, dur: 0.8 }],
    act(lt, s) { const { u } = coldOpen(lt, s, 2.0, 99);
      u.face(lt > 2.1 ? { lid: 0.1, brow: -0.6, browY: 1, look: [0.6, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.8, look: [0.6, 0], mouth: 'flat' }); } },
  // 6) x100: Mach 8, the ball burns
  { sc: 'st', say: ['x100'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: [], hud: ['100倍', 'マッハ8'], hudColor: RED,
    cam: { p0: [0.4, 1.5, 5.6], p1: [0.4, 1.45, 5.2], l0: [0.4, 1.2, 0] }, lines: [[0.9, 0.6]], shake: [[0.9, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'impact_doon', -10], [0.95, 'whoosh_gust', -11], [2.2, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '時速1万km ＝ [マッハ8]', y: 430, size: 72, border: YEL, sub: '時速1万km÷音速1225km（試算）' }] : []; },
    note: '空気が押し縮められて表面は数千℃（試算）',
    tags(lt) { const t0 = 2.1; return lt > t0 ? [{ t: t0, text: 'ボールが燃える', x: 540, y: 1500, h: 110, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 0.9, text: 'ゴォォッ!!', x: 760, y: 1120, rot: 8, color: YEL, size: 80, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.45, 0, 0.3, 1.15), ph = lt - 0.85; throwPose(u, ph);
      const b = s.P.ball; b.visible = true;
      if (ph < 0) b.position.copy(u.handPos('L'));
      else { const x = -0.1 + 1.3 * ph; b.position.set(Math.min(x, 1.9), 1.35 + 0.08 * Math.sin(lt * 9), 0.3); b.scale.setScalar(1.5);
        const fi = s.P.fire; fi.visible = true; const e = k(ph, 0, 0.6);
        fi.userData.items.forEach((m, i) => { m.position.copy(b.position).add(V(-0.08 - i * 0.11, 0.03 * Math.sin(lt * 30 + i), 0)); m.scale.setScalar(e * (0.16 - i * 0.017) * (1 + 0.15 * Math.sin(lt * 25 + i))); });
        if (ph < 0.35) streaks(s, -0.6, b.position.x - 0.1, b.position.y, 0.3); }
      u.face(ph > 0.4 ? { lid: 0, brow: -1, browY: 1, look: [0.8, 0], mouth: 'o', open: 0.9 } : { lid: 0.25, brow: 0.8, look: [0.6, 0], mouth: 'flat' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) nobody can catch it (reaction 0.2 s)
  { sc: 'st', say: ['catch'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ff5a4f'], show: [], hero2: true, hud: ['人の反応', '0.2秒'], hudColor: RED,
    cam: { p0: [0, 1.5, 5.6], p1: [0, 1.48, 5.3], l0: [0, 1.15, 0] }, lines: [[0.7, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [0.7, 'whoosh_gust', -9], [1.0, 'comic_stupid', -12], [2.3, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '反応 [0.2秒] ＞ ボール 0.07秒', y: 430, size: 64, border: RED, sub: '見てから動くまで約0.2秒（目安）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: '誰も取れない', x: 540, y: 1500, h: 110, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 0.75, text: 'スカッ', x: 760, y: 1180, rot: 8, color: '#ffffff', size: 78, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.7, 0, 0.2, 1.15), ph = lt - 0.7; throwPose(u, ph);
      const late = ease(k(ph, 0.2, 0.45)); const v = h2At(s, 0.75, 0, 0.0, -1.0 + 0.6 * late);
      const mp = V(0.57 + 0.1 * late, lerp(0.75, 1.25, late), 0.25); v.reach('R', mp); v.hand('R', 'pa'); v.arm('L', 0.3, 0.3, 0.3);
      const m = s.P.mitt; m.visible = true; m.position.copy(mp); m.rotation.set(0, -1.0, 0);
      const b = s.P.ball, f = ballFly(b, u, ph, V(5, 1.3, -1.0), 0.1); b.visible = f < 1; if (ph > 0 && ph < 0.25) streaks(s, -0.7, Math.min(b.position.x, 3), b.position.y, b.position.z);
      const mk = s.P.marks; mk.visible = ph > 0.5; mk.position.set(0.75, 2.12, 0.0);
      v.face(ph > 0.2 ? { lid: 0.1, brow: -1, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.6, look: [-0.6, 0], mouth: 'flat' });
      u.face(ph > 0.5 ? { lid: 0.1, brow: -1, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.5 } : { lid: 0.25, brow: 0.8, look: [0.6, 0], mouth: 'flat' }); } },
  // 9) air wall: 8 km in a vacuum, 370 m for real
  { sc: 'st', say: ['air'], pre: 0.12, pal: ['#7fc8ff', '#e6f3ff', '#ff5a4f'], show: [], hud: ['飛ぶ距離', '370m'], hudColor: RED,
    cam: { p0: [0.45, 1.6, 6.4], p1: [0.45, 1.55, 6.0], l0: [0.45, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_slide', -11], [2.4, 'whoosh_gust', -13], [3.3, 'comic_fall', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '空気なし [8km] → 実際 [370m]', y: 430, size: 62, border: RED, sub: '45°で投げる・空気の抵抗を数値計算（試算）' }] : []; },
    note: '野球ボール145g・抵抗係数0.35（仮定）',
    tags(lt) { const t0 = 3.4; return lt > t0 ? [{ t: t0, text: '空気の壁で 1/20', x: 540, y: 1500, h: 106, bg: YEL }] : []; },
    stamps: [{ t: 3.3, text: 'ポトッ', x: 820, y: 1250, rot: 8, color: '#ffffff', size: 76, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.45, 0, 0.3, 1.15), ph = lt - 0.95; throwPose(u, ph);
      const b = s.P.ball; b.visible = true;
      if (ph < 0) b.position.copy(u.handPos('L'));
      else { const f = clamp(ph / 2.3), x = -0.2 + 2.0 * (1 - Math.pow(1 - f, 2.2)), y = 1.4 + 2.2 * f - 3.5 * f * f * f; b.position.set(x, Math.max(0.15, y), 0.3); b.scale.setScalar(2);
        const g = s.P.streak; g.visible = true; g.userData.items.forEach((m, i) => { m.scale.set(1, 0.5, 1); m.position.set(2.2 - ((lt * 2.5 + i * 0.37) % 2.4), 0.9 + i * 0.32, -0.3); }); }
      u.face(ph > 2.2 ? { lid: 0.2, brow: -1, browY: 1, look: [0.8, -0.3], mouth: 'o', open: 0.4 } : ph > 0.2 ? { lid: 0.2, brow: 0.6, look: [0.7, 0.5], mouth: 'smile' } : { lid: 0.25, brow: 0.8, look: [0.6, 0.2], mouth: 'flat' }); } },
  // 10) toss a paper ball -> a hole in the trash can
  { sc: 'st', say: ['gomi'], pre: 0.12, pal: ['#ffcf6b', '#fff6e0', '#ff5a4f'], show: [], hud: ['紙くず5g', '190J'], hudColor: RED,
    cam: { p0: [0.1, 1.45, 5.0], p1: [0.1, 1.42, 4.7], l0: [0.1, 1.05, 0] }, shake: [[1.05, 0.04, 0.3]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_gust', -12], [1.05, 'impact_don', -9], [1.9, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '紙くずでも [190J]', y: 430, size: 76, border: RED, sub: '2kgの石を10mから落とすのと同じ（試算）' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: 'ゴミ箱に穴', x: 540, y: 1500, h: 110, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.05, text: 'ボスッ!', x: 760, y: 1150, rot: 8, color: YEL, size: 80, dur: 0.8 }],
    act(lt, s) { const tr = s.P.trash; tr.visible = true; tr.position.set(0.6, 0, -0.1); tr.rotation.set(0, -0.5, lt > 1.05 ? 0.12 * Math.sin((lt - 1.05) * 14) * Math.exp(-(lt - 1.05) * 2) : 0);
      tr.userData.holes.forEach(h => { h.visible = lt > 1.05; });
      const u = heroAt(s, -0.4, 0, 0.3, 0.9), ph = lt - 1.0;
      if (ph < 0) { u.arm('L', lerp(0.5, 1.3, k(lt, 0.4, 0.95)), 0.3, 0.6); u.hand('L', 'gu'); } else { u.arm('L', 1.0, 0.25, 0.1); u.hand('L', 'pa'); }
      u.arm('R', 0.2, 0.2, 0.2);
      const p = s.P.paper; p.visible = true;
      if (ph < 0) p.position.copy(u.handPos('L')); else { const a = u.handPos('L'), f = clamp(ph / 0.05); p.position.copy(f < 1 ? a.lerp(V(0.6, 0.36, -0.1), f) : V(0.6 + (ph - 0.05) * 3, 0.36 + (ph - 0.05) * 0.4, -0.1 - (ph - 0.05) * 6)); p.visible = ph < 0.7; p.rotation.set(lt * 9, lt * 7, 0); }
      u.face(ph > 0.15 ? { lid: 0, brow: -1, browY: 1, look: [0.6, -0.2], mouth: 'o', open: 0.7 } : { lid: 0.5, brow: 0.4, look: [0.6, -0.2], mouth: 'smile' }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.5, 4.8], p1: [0.05, 1.5, 4.6], l0: [0.05, 1.35, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1400, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1500, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0, 0.3); u.arm('L', 1.0, 0.3, 0.9); u.hand('L', 'gu'); u.arm('R', 1.6, 0.3, 2.0); u.hand('R', 'choki');
      const b = s.P.ball; b.visible = true; b.position.copy(u.handPos('L')).add(V(0, 0.12 + 0.1 * Math.abs(Math.sin(lt * 3.5)), 0)); b.rotation.y = lt * 6;
      u.face({ lid: 0.35, brow: 0.5, look: [0.1, 0.2], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
// reset the per-character extras every frame
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); for (const am of u.arms) am.hand.scale.setScalar(1); }
  for (const n of ['streak', 'powder', 'snowball', 'snowman', 'bucket', 'jet', 'mitt', 'fire', 'trash', 'paper', 'marks', 'ball']) if (s.P[n]) { s.P[n].visible = false; s.P[n].scale.setScalar(1); }
  s.hero.scale.setScalar(1); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも投げる速さが', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['投げる速さ', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
