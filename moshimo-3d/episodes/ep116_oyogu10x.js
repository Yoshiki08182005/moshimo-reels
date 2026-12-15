// ep116_oyogu10x (pop / arm B 体の能力が一発で10倍): もしも泳ぐ速さが一発で10倍になったら？
// 型は sp_geppu2x / ep115。台本・数字・小道具は自作。
// 前提（試算）: ふつう 秒速1m（25mを25秒・仮定）→ 10倍 秒速10m＝時速36km
//   25m 2.5秒 / 50m 5秒（男子50m自由形 世界記録 20秒88＝World Aquatics 2026 → 秒速2.39m、約4.2倍）/ 15km 1500秒＝25分
//   水の抵抗 F∝v²: 秒速1mで20N（仮定）→ 2000N（約204kg重）/ パワー F×v ∝ v³: 20W→20kW（1000倍）＝電子レンジ1000W×20台
//   壁にぶつかる: v²÷2g＝100÷19.6＝5.1m の高さから落ちるのと同じ / 原付（第一種）の法定速度 時速30km
import { run, THREE, V, clamp, ease, lerp } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep116_oyogu10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#7fd8ff', '#eefaff', '#ff7aa8'];
const WATER = new THREE.MeshStandardMaterial({ color: '#3fb0ff', transparent: true, opacity: 0.85, roughness: 0.2 });
const SEA = new THREE.MeshStandardMaterial({ color: '#2f8fe0', roughness: 0.3 });
const FOAM = M('#ffffff', 0.3);
const baseBox = (w, h, d, m) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return new THREE.Mesh(g, m); };
const basic2 = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });

// pool: x -1.8..1.8, z -1.7..0.5 (centre z -0.6), water top 0.68
const PW = 3.0, PD = 2.2, PZ = -0.6, PY = -0.64, WT = 0.04, SY = -0.86;
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  { const g = G(), H = 0.72;
    rbox(PW + 0.24, 0.06, PD + 0.24, 0.02, '#bfe6ff', 0, 0.03, 0, g);
    for (const [x, z, w, d] of [[0, -PD / 2 - 0.06, PW + 0.24, 0.12], [0, PD / 2 + 0.06, PW + 0.24, 0.12], [-PW / 2 - 0.06, 0, 0.12, PD], [PW / 2 + 0.06, 0, 0.12, PD]]) rbox(w, H, d, 0.03, '#ffffff', x, H / 2, z, g);
    for (const z of [-0.55, 0.0, 0.55]) for (let i = 0; i < 9; i++) sph(0.045, i % 2 ? '#ff5a4f' : '#ffffff', -1.3 + i * 0.325, 0.69, z, g);
    const w = baseBox(PW, 0.62, PD, WATER); w.position.y = 0.06; g.add(w); g.userData.water = w;
    const fl = G(); g.add(fl); const t = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.1, 12, 28), M('#ff7aa8', 0.4)); t.rotation.x = Math.PI / 2; fl.add(t); g.userData.float = fl;
    g.position.set(0, PY, PZ); reg('pool', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 26; i++) { const m = sph(0.08, FOAM, 0, 0, 0, g); g.userData.items.push(m); } reg('foam', g); }
  { const g = G(); const m = sph(1, new THREE.MeshStandardMaterial({ color: '#bfeaff', transparent: true, opacity: 0.9, roughness: 0.2 }), 0, 0, 0, g); g.userData.m = m; reg('wave', g); }
  { const g = G(); rbox(0.75, 0.22, 0.26, 0.08, '#ff5a4f', 0, 0.36, 0, g); rbox(0.32, 0.08, 0.22, 0.04, '#2c3b6b', -0.12, 0.5, 0, g);
    cyl(0.03, 0.03, 0.45, '#888ea0', 0.3, 0.62, 0, g).rotation.z = -0.25; cyl(0.025, 0.025, 0.42, '#2c3b6b', 0.36, 0.84, 0, g).rotation.x = Math.PI / 2;
    for (const x of [-0.28, 0.3]) { const w = cyl(0.15, 0.15, 0.1, '#222630', x, 0.15, 0, g); w.rotation.x = Math.PI / 2; }
    sph(0.06, basic2('#fff3a0'), 0.4, 0.5, 0, g); reg('moped', g); }
  { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 8), M('#ffd23a', 0.5)); reg('rope', m); }
  { const g = G(); rbox(0.75, 0.05, 0.26, 0.025, '#ff9a2a', 0, 0, 0, g); reg('sboard', g); }
  { const g = G(); const sea = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 0.04, 48), SEA); sea.position.y = 0.03; sea.receiveShadow = true; g.add(sea);
    for (const [x, z, s] of [[-4.5, -7, 1.2], [4.8, -8, 1.6]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.2 * s, 1.1 * s, 18), M('#4cb86a')); c.position.set(x, 0.03 + 0.55 * s, z); g.add(c); }
    reg('sea', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 3; i++) { const a = G(); cyl(0.05, 0.05, 0.4, basic2(RED), 0, 0.2, 0, a); const c = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 18), basic2(RED)); c.position.y = 0.48; a.add(c); a.rotation.z = Math.PI / 2; g.add(a); g.userData.items.push(a); } reg('arrows', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 5; i++) { const m = G(); rbox(0.5, 0.32, 0.36, 0.04, '#f4f4f6', 0, 0.16, 0, m); rbox(0.3, 0.2, 0.02, 0.02, basic2('#ffd77a'), -0.06, 0.17, 0.18, m);
    for (const y of [0.24, 0.1]) cyl(0.025, 0.025, 0.02, '#2c3b6b', 0.17, y, 0.18, m).rotation.x = Math.PI / 2; g.add(m); g.userData.items.push(m); } reg('mwave', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
function h2At(s, x = 0, y = 0, z = 0, ry = 0) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); return w.userData; }
const lvl = (m, v) => { m.scale.y = Math.max(0.02, v); m.visible = v > 0.01; };
const pool = (s, L = 1) => { const p = s.P.pool; p.visible = true; lvl(p.userData.water, L); p.userData.float.visible = false; return p; };
// crawl pose: lean forward, head up, arms windmill. y = -0.35 keeps the water at the shoulders
function swim(u, lt, sp = 1, lean = 0.45) {
  u.body.rotation.x = lean; u.head.rotation.x = -lean * 0.9; const p = lt * sp * 9;
  u.arm('L', 1.6 + 1.5 * Math.sin(p), 0.25, 0.3); u.arm('R', 1.6 + 1.5 * Math.sin(p + Math.PI), 0.25, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
}
// wake: foam balls trailing behind (x, z) along direction ang (radians in xz, 0 = +x)
function wake(s, x, z, ang, lt, len = 1.6, n = 18, y = WT) {
  const g = s.P.foam; g.visible = true; const dx = Math.cos(ang), dz = -Math.sin(ang);
  g.userData.items.forEach((m, i) => { m.visible = i < n; if (i >= n) return; const f = i / n, side = (i % 2 ? 1 : -1) * (0.08 + f * 0.35);
    m.position.set(x - dx * (0.2 + f * len) - dz * side, y + 0.03 * Math.sin(lt * 20 + i), z - dz * (0.2 + f * len) + dx * side); m.scale.setScalar(0.09 * (1.2 - f * 0.6) * (0.85 + 0.2 * Math.sin(lt * 15 + i))); });
}
function lineAB(m, a, b) { m.visible = true; const d = b.clone().sub(a), L = Math.max(0.05, d.length()); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.scale.set(1, L, 1); }

// cold open / payoff: one stroke -> a giant wave, the pool splashes out and the friend on the float flies into the sky. then turn: "…軽く泳いだだけ♪"
const HX = 0.55, HZ = -0.5;
const coldOpen = (lt, s, t0 = 0, turnAt = 1.3) => {
  const ph = lt - t0, p = pool(s);
  const dash = ease(k(ph, 0.22, 0.55)), turn = ease(k(lt, turnAt, turnAt + 0.45));
  const x = ph < 0.22 ? lerp(-1.05, -0.95, k(ph, 0, 0.22)) : lerp(-0.95, HX, dash);
  const u = heroAt(s, x, SY, HZ, lerp(Math.PI / 2 - 0.45, 0, turn));
  if (turn < 0.05) { swim(u, lt, ph > 0.2 && ph < 0.6 ? 2.2 : 0.8); u.shades(true);
    u.face(ph > 0.2 ? { lid: 0.2, brow: 1, look: [0.3, 0], mouth: 'o', open: 0.5 } : { lid: 0.3, brow: 0.6, look: [0.3, 0], mouth: 'flat' });
    if (ph > 0.15 && ph < 0.75) wake(s, x, HZ, 0.45, lt, 1.8, 18); }
  else { u.shades(true); u.arm('R', 2.7, 0.45, 0.5); u.hand('R', 'choki'); u.arm('L', 2.9, 0.7, 2.1); u.hand('L', 'pa'); }
  // the wave ahead of the swimmer, then the splash flying out of the pool
  const wv = s.P.wave; const wa = k(ph, 0.25, 0.55), wb = k(ph, 0.55, 0.9);
  if (wa > 0 && wb < 1) { wv.visible = true; wv.position.set(x + 0.45, WT - 0.05, HZ - 0.15); const sz = (0.3 + 0.9 * wa) * (1 - wb); wv.scale.set(0.35 * sz + 0.01, 0.75 * sz + 0.01, 1.1 * sz + 0.01); }
  const sp = k(ph, 0.45, 1.5);
  if (sp > 0 && sp < 1 && turn < 0.6) { const g = s.P.foam; g.visible = true; g.userData.items.forEach((m, i) => { m.visible = true; const a = i * 2.4, r = 0.6 + (i % 5) * 0.5;
    m.position.set(0.9 + Math.cos(a) * r * sp * 2, WT + 3.2 * sp - 3.2 * sp * sp + (i % 3) * 0.3 * sp, PZ + Math.sin(a) * r * sp * 1.4); m.scale.setScalar(0.13 * (1 - sp * 0.6)); }); }
  // friend on the float: launched into the sky
  const v = h2At(s, 0, 0, 0, -0.5), fl = p.userData.float; fl.visible = true; const la = k(ph, 0.5, 1.25);
  const top = WT;
  s.hero2.position.set(1.0 + 1.4 * la, top - 0.62 + 7.5 * la * (2 - la) * 0.7, -0.95 - 0.5 * la); s.hero2.rotation.set(0, -0.5, -4 * la);
  s.hero2.visible = la < 0.99; fl.visible = la < 0.99;
  fl.position.set(s.hero2.position.x, s.hero2.position.y + 0.62 - PY, s.hero2.position.z - PZ); fl.rotation.set(0, 0, -4 * la);
  if (la > 0.02) { v.arm('L', 2.8, 0.8, 0.2); v.arm('R', 2.8, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.5, -0.3], mouth: 'o', open: 1 }); }
  else { v.arm('L', 0.6, 0.9, 0.3); v.arm('R', 0.6, 0.9, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.6, brow: 0.5, look: [0, 0.4], mouth: 'smile' }); }
  return { u, turn };
};
const W0 = [0.0, 2.6, 6.6], WL = [0.0, 0.45, -0.6];

const plan = [
  // 0) cold open (flash-forward of #12): one stroke -> pool splashes out, the friend flies off -> push in: "…軽く泳いだだけ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: W0, p1: [0.45, 0.62, 2.1], l0: WL, l1: [HX, 0.5, HZ], hold: 1.3, dur: 1.3 },
    shake: [[0.3, 0.07, 0.6]], lines: [[0.28, 0.8]],
    sfx: [[0.05, 'whoosh_slide', -14], [0.25, 'whoosh_gust', -9], [0.3, 'impact_doon', -9], [0.55, 'collapse', -13], [0.75, 'comic_fall', -12], [1.15, 'sparkle', -14], [1.5, 'whoosh_swing', -14], [2.1, 'comic_pico', -11]],
    stamps: [{ t: 0.3, text: 'ザッパーン!!', x: 560, y: 860, rot: 8, color: YEL, size: 100, dur: 0.95 },
      { t: 0.9, text: 'うわぁ〜!', x: 800, y: 420, rot: -8, color: '#ffffff', size: 66, dur: 0.55 },
      { t: 2.1, text: '…軽く泳いだだけ♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 60, dur: 0.85 }],
    act(lt, s) { const { u, turn } = coldOpen(lt, s);
      if (turn > 0.05) u.face(lt > 1.95 ? { lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.4, 0.3], mouth: 'o', open: 0.3 });
      if (turn > 0.5) u.head.rotation.z = 0.12 * ease(k(lt, 1.95, 2.25)); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffb3cf', '#fff0f6', '#35d0ff'], show: [],
    cam: { p0: [0.1, 1.5, 4.9], p1: [0.1, 1.45, 4.6], l0: [0.1, 1.25, 0.9] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.3, text: '10倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 76, dur: 0.9 }],
    act(lt, s) { pool(s); const u = heroAt(s, -0.05, 0, 0.95, 0.25); u.shades(lt > 1.0);
      const a = Math.sin(lt * 4); u.arm('L', 2.9, 0.3 + 0.2 * a, 0.3); u.arm('R', 2.9, 0.3 - 0.2 * a, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.z = 0.12 * a;
      u.face(lt > 2.2 ? { lid: 0, brow: 0.8, look: [0.3, 0], mouth: 'o', open: 0.3 } : { lid: 0.4, brow: 0.6, look: [0.3, 0], mouth: 'smile' }); } },
  // 2) 1 m/s -> 10 m/s
  { sc: 'st', say: ['fact'], pre: 0.12, pal: ['#9be7c4', '#ecfbf3', '#ffd23a'], show: [], hero2: true, hud: ['泳ぐ速さ', '秒速10m'], hudColor: YEL,
    cam: { p0: [0, 2.3, 6.6], p1: [0, 2.25, 6.3], l0: [0, 0.4, -0.6] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'whoosh_gust', -11], [3.0, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '秒速[10m]＝時速36km', y: 440, size: 74, border: CY, sub: 'ふつう秒速1m（仮定）×10' }] : []; },
    tags(lt) { const t0 = 2.9; return lt > t0 ? [{ t: t0, text: 'ふつう 秒速1m', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 秒速10m', x: 790, y: 1500, h: 100, bg: CY }] : []; },
    act(lt, s) { pool(s); const d = ease(k(lt, 1.3, 2.0)), x = lerp(-1.1, 1.0, d), u = heroAt(s, x, SY, 0.0, Math.PI / 2 - 0.5);
      swim(u, lt, d > 0 && d < 1 ? 2.2 : 0.7); u.shades(true); if (d > 0.02 && d < 0.98) wake(s, x, 0.0, 0.5, lt);
      u.face(d > 0 ? { lid: 0.2, brow: 1, look: [0.3, 0], mouth: 'o', open: 0.4 } : { lid: 0.4, brow: 0.6, look: [0.3, 0], mouth: 'flat' });
      const v = h2At(s, lerp(-1.1, -0.7, k(lt, 0, 4.5)), SY, -1.1, Math.PI / 2 - 0.3); swim(v, lt, 0.6);
      v.face(lt > 1.6 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.3, look: [0.3, 0], mouth: 'flat' }); } },
  // 3) 25 m in 2.5 s
  { sc: 'st', say: ['pool25'], pre: 0.12, pal: ['#ffd98a', '#fff8e6', '#ff7aa8'], show: ['clock'], hud: ['25m', '2.5秒'], hudColor: YEL,
    cam: { p0: [0.2, 2.1, 6.0], p1: [0.2, 2.05, 5.7], l0: [0.1, 0.4, -0.6] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_gust', -10], [1.2, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '25mを[2.5秒]', y: 440, size: 82, border: YEL, sub: '25m÷秒速10m（試算）' }] : []; },
    tags(lt) { const t0 = 1.2; return lt > t0 ? [{ t: t0, text: 'ゴール!', x: 540, y: 1500, h: 100, bg: CY }] : []; },
    act(lt, s) { pool(s); const c = s.P.clock; c.visible = true; c.position.set(-1.1, 1.75, -2.2); c.userData.mh.rotation.z = -lt * 6;
      const d = ease(k(lt, 0.5, 0.95)), x = lerp(-1.1, 1.0, d), st = lt > 1.05, u = heroAt(s, x, SY, -0.3, st ? -0.3 : Math.PI / 2 - 0.4); u.shades(true);
      if (!st) { swim(u, lt, d > 0 && d < 1 ? 2.4 : 0.7); if (d > 0.02) wake(s, x, -0.3, 0.4, lt); u.face({ lid: 0.2, brow: 1, look: [0.3, 0], mouth: 'o', open: 0.4 }); }
      else { u.arm('R', 2.7, 0.4, 0.4); u.hand('R', 'choki'); u.arm('L', 0.5, 0.6, 0.4); u.hand('L', 'pa'); u.face({ lid: 0.5, brow: 0.6, look: [0, 0], mouth: 'smile' }); } } },
  // 4) world record x4
  { sc: 'st', say: ['record'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#ffd23a'], show: [], hero2: true, hud: ['世界記録', '×4'], hudColor: YEL,
    cam: { p0: [0, 2.2, 6.4], p1: [0, 2.15, 6.1], l0: [0, 0.4, -0.6] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'whoosh_gust', -10], [2.4, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '世界記録の[約4倍]', y: 440, size: 80, border: YEL, sub: '50m 20秒88（World Aquatics 2026）' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: 'せかい 秒速2.4m', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 秒速10m', x: 790, y: 1500, h: 100, bg: CY }] : []; },
    act(lt, s) { pool(s); const vx = lerp(-1.1, 0.1, k(lt, 0, 4)), v = h2At(s, vx, SY, -1.1, Math.PI / 2 - 0.3); swim(v, lt, 1.4); wake(s, vx, -1.1, 0.3, lt, 0.6, 6);
      v.face(lt > 1.8 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.8, look: [0.4, 0], mouth: 'flat' });
      const d = ease(k(lt, 1.4, 2.0)), x = lerp(-1.1, 1.0, d), u = heroAt(s, x, SY, -0.05, Math.PI / 2 - 0.5); swim(u, lt, d > 0 && d < 1 ? 2.4 : 0.6); u.shades(true);
      if (d > 0.02 && d < 0.98) { const g = s.P.foam; wake(s, x, -0.05, 0.5, lt, 1.6, 18); g.userData.items.slice(18).forEach((m, i) => { m.visible = i < 6; m.position.set(vx - 0.3 - i * 0.12, WT, -1.1 + (i % 2 ? 0.1 : -0.1)); m.scale.setScalar(0.07); }); }
      u.face(d > 0.9 ? { lid: 0.5, brow: 0.6, look: [-0.4, 0], mouth: 'smile' } : { lid: 0.2, brow: 1, look: [0.3, 0], mouth: 'o', open: 0.3 }); } },
  // 5) faster than a moped (30 km/h)
  { sc: 'st', say: ['moped'], pre: 0.12, pal: ['#ff9b7a', '#fff0ea', '#2f6bd8'], show: [], hero2: true, hud: ['原付', '時速30km'], hudColor: YEL,
    cam: { p0: [0, 2.6, 6.8], p1: [0, 2.55, 6.5], l0: [0, 0.35, -1.0] },
    sfx: [[0.2, 'whoosh_slide', -13], [0.3, 'text_pa', -10], [1.1, 'whoosh_gust', -10], [1.9, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '原付より[速い]', y: 440, size: 84, border: YEL, sub: '原付の法定速度 時速30km' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: '原付 30km/h', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 36km/h', x: 790, y: 1500, h: 100, bg: CY }] : []; },
    act(lt, s) { pool(s); const mx = lerp(-1.2, 0.4, k(lt, 0, 3.0)), mo = s.P.moped; mo.visible = true; mo.position.set(mx, 0, -2.25);
      const v = h2At(s, mx - 0.12, 0.2, -2.25, Math.PI / 2); v.reach('L', V(mx + 0.36, 0.84, -2.05)); v.reach('R', V(mx + 0.36, 0.84, -2.45)); v.hand('L', 'gu'); v.hand('R', 'gu');
      v.face(lt > 1.4 ? { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.8, look: [0.4, 0], mouth: 'flat' });
      const d = ease(k(lt, 0.4, 1.4)), x = lerp(-1.1, 1.0, d), u = heroAt(s, x, SY, -0.1, Math.PI / 2 - 0.5); swim(u, lt, d > 0 && d < 1 ? 2.2 : 0.6); u.shades(true);
      if (d > 0.02 && d < 0.98) wake(s, x, -0.1, 0.5, lt);
      u.face(d > 0.95 ? { lid: 0.5, brow: 0.6, look: [-0.4, 0], mouth: 'smile' } : { lid: 0.2, brow: 1, look: [0.3, 0], mouth: 'o', open: 0.3 }); } },
  // 6) water-skiing friend
  { sc: 'st', say: ['ski'], pre: 0.12, pal: ['#c9b8ff', '#f3efff', '#ffd23a'], show: [], hero2: true, hud: ['水上スキー', '時速36km'], hudColor: YEL,
    cam: { p0: [0, 2.2, 6.2], p1: [0, 2.15, 5.9], l0: [0.2, 0.4, -0.6] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_gust', -12], [1.6, 'comic_boyon', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '友だちが[水上スキー]', y: 440, size: 74, border: YEL, sub: '引っぱる速さ 時速36km（試算）' }] : []; },
    stamps: [{ t: 1.5, text: 'ヒャッホー!', x: 300, y: 1150, rot: -8, color: '#ffffff', size: 70, dur: 0.9 }],
    act(lt, s) { pool(s); const x = lerp(0.0, 0.8, k(lt, 0, 3.5)) + 0.05 * Math.sin(lt * 3), z = -0.45, u = heroAt(s, x, SY, z, Math.PI / 2 - 0.35); swim(u, lt, 1.8); u.shades(true);
      u.face({ lid: 0.3, brow: 0.8, look: [0.3, 0], mouth: 'smile' }); wake(s, x, z, 0.35, lt, 1.0, 12);
      s.hero.updateMatrixWorld(true); const a = s.hero.localToWorld(V(0, 1.15, -0.3));
      const bx = x - 1.1, bz = z - 0.35 + 0.15 * Math.sin(lt * 2.5), b = V(bx + 0.35, 0.95, bz);
      const sb = s.P.sboard; sb.visible = true; sb.position.set(bx, WT + 0.03, bz); sb.rotation.set(0, 0.35, 0.08 * Math.sin(lt * 3));
      const v = h2At(s, bx, WT + 0.05, bz, Math.PI / 2 - 0.35); v.body.rotation.x = -0.2; v.reach('L', b); v.reach('R', b.clone().add(V(0, 0, 0.08))); v.hand('L', 'gu'); v.hand('R', 'gu');
      v.face({ lid: 0.1, brow: 0.8, look: [0.3, 0], mouth: 'o', open: 0.7 }); lineAB(s.P.rope, a, b); } },
  // 7) 15 km of sea in 25 minutes
  { sc: 'st', say: ['umi'], pre: 0.12, pal: ['#7fc8ff', '#e6f3ff', '#ffd23a'], show: [], hud: ['海 15km', '25分'], hudColor: YEL,
    cam: { p0: [0, 3.0, 7.2], p1: [0, 2.95, 6.9], l0: [0, 0.3, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_gust', -12], [2.4, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '15kmの海を[25分]', y: 440, size: 80, border: YEL, sub: '15km÷秒速10m（試算）' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: '島から島へ', x: 540, y: 1500, h: 100, bg: CY }] : []; },
    act(lt, s) { s.P.sea.visible = true; const x = lerp(-1.6, 1.2, k(lt, 0, 3.6)), u = heroAt(s, x, SY, -0.4, Math.PI / 2 - 0.45); swim(u, lt, 1.8); u.shades(true);
      wake(s, x, -0.4, 0.45, lt, 2.6, 26, 0.05); u.face({ lid: 0.3, brow: 0.8, look: [0.3, 0], mouth: 'smile' }); } },
  // 8) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 4.6], p1: [0, 1.4, 4.2], l0: [0, 1.3, 0.95] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { pool(s); const u = heroAt(s, 0, 0, 0.95); u.shades(false); u.arm('R', 1.2, 0.3, 1.5); u.hand('R', 'pa'); u.arm('L', 1.2, 0.3, 1.5); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 9) drag x100 = 200 kg
  { sc: 'st', say: ['teiko'], pre: 0.12, pal: ['#ff9b7a', '#fff0ea', '#2f6bd8'], show: [], hud: ['水の抵抗', '×100'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.55, 4.3], l0: [0.0, 0.45, -0.3] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'impact_doon', -11], [2.6, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '水の抵抗 [200kg]分', y: 440, size: 78, border: RED, sub: '速さ10倍→抵抗100倍（試算）' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: 'ふつう 2kg分', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 200kg分', x: 790, y: 1500, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    note: '秒速1mで20N（仮定）×10²＝2,000N',
    act(lt, s) { pool(s); const push = ease(k(lt, 1.5, 1.8)), x = -0.3 - 0.15 * push, u = heroAt(s, x, SY, -0.3, Math.PI / 2 - 0.6); swim(u, lt, 1.6); u.shades(true);
      u.body.rotation.x = 0.45 - 0.2 * push; u.head.scale.set(1 + 0.08 * push, 1 - 0.06 * push, 1); wake(s, x, -0.3, 0.6, lt, 0.8, 10);
      const ar = s.P.arrows; ar.visible = lt > 1.4; ar.userData.items.forEach((a, i) => { a.position.set(x + 0.75 - 0.12 * Math.abs(Math.sin(lt * 6 + i)), 0.25 + (i - 1) * 0.2, -0.3 + 0.35 + (i - 1) * 0.05); });
      u.face(push > 0.5 ? { lid: 0.85, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.5 } : { lid: 0.3, brow: 0.8, look: [0.3, 0], mouth: 'flat' }); } },
  // 10) power x1000 = 20 microwaves
  { sc: 'st', say: ['power'], pre: 0.12, pal: ['#ffd98a', '#fff8e6', '#ff5a4f'], show: [], hud: ['パワー', '×1000'], hudColor: RED,
    cam: { p0: [0, 2.3, 6.3], p1: [0, 2.25, 6.0], l0: [0, 0.35, -0.9] },
    sfx: [[0.3, 'text_pa', -10], [1.8, 'zap_small', -15], [2.6, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'パワー[1000倍] 20kW', y: 440, size: 76, border: RED, sub: '2,000N×秒速10m（試算）' }] : []; },
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: '電子レンジ 20台分', x: 540, y: 1500, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { pool(s); const mw = s.P.mwave; mw.visible = true; const n = Math.ceil(5 * ease(k(lt, 1.6, 2.4)));
      mw.userData.items.forEach((m, i) => { m.visible = i < n; m.position.set(-1.4 + i * 0.7, 0, -2.0); m.rotation.y = 0; });
      const x = lerp(-0.6, -0.2, k(lt, 0, 3.5)), u = heroAt(s, x, SY, -0.5, Math.PI / 2 - 0.6); swim(u, lt, 0.7, 0.55); u.shades(true);
      u.face(lt > 2.2 ? { lid: 0.85, brow: -1, browY: 1, look: [0.2, -0.2], mouth: 'o', open: 0.7 } : { lid: 0.7, brow: -0.6, look: [0.3, 0], mouth: 'flat' }); } },
  // 11) cannot stop: bonk into the wall = falling from 5 m
  { sc: 'st', say: ['kabe'], pre: 0.12, pal: ['#9be7c4', '#ecfbf3', '#4a8ff0'], show: [], hud: ['ぶつかる', '秒速10m'], hudColor: RED,
    cam: { p0: [0.5, 1.7, 4.9], p1: [0.5, 1.65, 4.6], l0: [0.5, 0.45, -0.4] },
    shake: [[0.8, 0.06, 0.5]], lines: [[0.78, 0.5]],
    sfx: [[0.3, 'whoosh_gust', -11], [0.8, 'impact_doon', -9], [1.0, 'comic_fall', -13], [1.6, 'text_pa', -10]],
    cards(lt) { return lt > 1.5 ? [{ t: 1.5, text: '高さ[5m]から落ちる衝撃', y: 440, size: 70, border: RED, sub: '10²÷(2×9.8)＝5.1m（試算）' }] : []; },
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: '2階から落ちるのと同じ', x: 540, y: 1500, h: 92, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 0.8, text: 'ゴツン!!', x: 760, y: 700, rot: 8, color: YEL, size: 96, dur: 0.9 }],
    act(lt, s) { pool(s); const d = ease(k(lt, 0.3, 0.8)), bk = k(lt, 0.8, 1.2), x = lerp(-0.6, 1.05, d) - 0.25 * Math.sin(Math.PI * Math.min(1, bk)) * 0.6 - (bk > 0 ? 0.12 * bk : 0);
      const u = heroAt(s, x, SY, -0.4, Math.PI / 2 - 0.35); u.shades(true);
      if (lt < 0.8) { swim(u, lt, 2.4); wake(s, x, -0.4, 0.35, lt); u.face({ lid: 0.2, brow: 1, look: [0.3, 0], mouth: 'o', open: 0.4 }); }
      else { u.body.rotation.x = -0.3; u.head.rotation.z = 0.25 * Math.sin(lt * 7); u.arm('L', 2.6, 0.9, 0.3); u.arm('R', 2.6, 0.9, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
        u.face({ lid: 0.6, brow: -1, browY: 1, look: [Math.sin(lt * 8) * 0.5, Math.cos(lt * 8) * 0.5], mouth: 'o', open: 0.6 }); } } },
  // 12) the wave empties the pool (cold-open payoff)
  { sc: 'st', say: ['nami'], pre: 0.12, pal: HOOK, show: [], hero2: true, hud: ['波', 'ザッパーン'], hudColor: RED,
    cam: { p0: W0, p1: [0.0, 2.45, 6.9], l0: WL },
    shake: [[1.2, 0.06, 0.5]], lines: [[1.18, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [1.15, 'whoosh_gust', -9], [1.2, 'impact_doon', -10], [1.45, 'collapse', -13], [1.65, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'プールの水が[外へ]', y: 440, size: 78, border: RED, sub: '大波で友だちも空へ（イメージ）' }] : []; },
    stamps: [{ t: 1.2, text: 'ザッパーン!!', x: 560, y: 860, rot: 8, color: YEL, size: 90, dur: 0.8 }],
    act(lt, s) { coldOpen(lt, s, 0.9, 99); } },
  // 13) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.5, 5.0], p1: [0.05, 1.5, 4.8], l0: [0.05, 1.3, 0.95] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1400, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1500, h: 68, bg: YEL }] : []; },
    act(lt, s) { pool(s); const u = heroAt(s, -0.05, 0, 0.95, 0.3); u.shades(true); u.arm('R', 2.7, 0.4, 0.4); u.hand('R', 'choki'); u.arm('L', 0.4, 0.5, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0.35, brow: 0.5, look: [0.1, 0.2], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['pool', 'foam', 'wave', 'moped', 'rope', 'sboard', 'sea', 'arrows', 'mwave', 'clock'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); for (const am of u.arms) am.hand.scale.setScalar(1); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; if (n !== 'pool') { s.P[n].scale.setScalar(1); s.P[n].rotation.set(0, 0, 0); } }
  const pl = s.P.pool; if (pl) { pl.userData.float.position.set(0, 0, 0); pl.userData.float.rotation.set(0, 0, 0); }
  s.hero.scale.setScalar(1); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも泳ぐ速さが', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['泳ぐ速さ', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
