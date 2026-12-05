// ep89_hashiru10x (pop / arm B 体の能力が一発で10倍): もしも走る速さが10倍になったら？
// 型は sp_geppu2x / ep84 / ep87。台本・数字・小道具は自作。
// 前提（試算）: ふつうに走る速さ 時速20km（仮定：100mを18秒・50mを9秒）
//   10倍 時速200km ＝ 秒速55.6m → 50m 0.9秒 / 1km 18秒 / 高速道路の制限速度100km/hの2倍
//   100倍 時速2000km ÷ 音速 時速1225km(340m/s) ＝ 1.63倍 / 東京〜大阪 約500km（道のりの概算）÷2000 ＝ 15分
//   1000倍 時速2万km → 地球一周 約4万km ＝ 2時間 / 大阪まで90秒
//   止まるまで v²/(2μg) ＝ 55.6²/(2×0.7×9.8) ＝ 225m（くつと路面の摩擦0.7・仮定）
//   空気抵抗 0.5×1.2×Cd1.0×0.5m²×55.6³ ＝ 51kW ≒ 70馬力 → 筋肉の効率25%（仮定）で1分 2950kcal ＝ ごはん(234kcal) 12.6杯
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep89_hashiru10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#8fd3ff', '#eef8ff', '#ffd23a'];
const AIR = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, roughness: 1, depthWrite: false });
const SHOCK = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, roughness: 1, depthWrite: false, side: THREE.DoubleSide });
const GLASS = new THREE.MeshStandardMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.45, roughness: 0.1, depthWrite: false });

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // speed streaks (horizontal white lines)
  { const g = G(); g.userData.items = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 1, 4, 8), AIR); m.rotation.z = Math.PI / 2; g.add(m); g.userData.items.push(m); } reg('streak', g); }
  // dust puffs
  { const g = G(); g.userData.items = []; for (let i = 0; i < 9; i++) g.userData.items.push(sph(1, M('#e9dcc6', 1), 0, 0, 0, g)); reg('dust', g); }
  // papers
  { const g = G(); g.userData.items = []; for (let i = 0; i < 7; i++) g.userData.items.push(rbox(0.17, 0.23, 0.006, 0.004, '#ffffff', 0, 0, 0, g)); reg('papers', g); }
  // skid marks (length = scale.x, origin = left end)
  { const g = G(); for (const z of [-0.07, 0.07]) { const m = rbox(1, 0.005, 0.07, 0.002, '#4a3b30', 0.5, 0.004, z, g); m.castShadow = false; } reg('skid', g); }
  // station sign
  { const g = G(); cyl(0.04, 0.04, 2.2, '#9aa1ad', 0, 1.1, 0, g); rbox(0.95, 0.42, 0.06, 0.03, '#2a6fdb', 0, 2.15, 0, g); rbox(0.8, 0.08, 0.07, 0.02, '#ffffff', 0, 2.15, 0, g);
    sph(0.06, basic('#ffffff'), -0.3, 2.28, 0.04, g); reg('sign', g); }
  // car (origin = bottom center, faces +x)
  { const g = G(); rbox(1.5, 0.36, 0.72, 0.1, '#ff5a4f', 0, 0.36, 0, g); rbox(0.78, 0.3, 0.64, 0.1, '#ff7a6b', -0.1, 0.66, 0, g);
    rbox(0.6, 0.22, 0.66, 0.05, M('#bfe8ff', 0.15), -0.1, 0.67, 0, g);
    for (const x of [-0.48, 0.48]) for (const z of [-0.33, 0.33]) { const w = cyl(0.17, 0.17, 0.12, '#2a2a2e', x, 0.17, z, g); w.rotation.x = Math.PI / 2; }
    sph(0.06, basic('#fff6c0'), 0.75, 0.42, 0.22, g); sph(0.06, basic('#fff6c0'), 0.75, 0.42, -0.22, g); reg('kuruma', g); }
  // road
  { const g = G(); rbox(30, 0.02, 1.7, 0.01, '#5d6270', 0, 0.01, 0, g); for (let i = -7; i <= 7; i++) rbox(0.9, 0.022, 0.08, 0.01, '#ffffff', i * 2, 0.012, 0, g); reg('road', g); }
  // shock cone (apex at origin pointing +x)
  { const geo = new THREE.ConeGeometry(0.9, 2.4, 28, 1, true); geo.translate(0, -1.2, 0); const m = new THREE.Mesh(geo, SHOCK); m.rotation.z = -Math.PI / 2; const g = G(); g.add(m); reg('shock', g); }
  // globe
  { const g = G(); sph(1, M('#3a8dff', 0.5), 0, 0, 0, g);
    for (const [a, b, s] of [[0.3, 0.4, 0.45], [1.6, -0.2, 0.5], [2.6, 0.6, 0.35], [4.0, 0.1, 0.55], [5.1, -0.5, 0.4], [3.3, -0.8, 0.3], [0.9, 1.1, 0.3]])
      sph(s, M('#5bd27a', 0.6), Math.cos(a) * Math.cos(b) * 0.82, Math.sin(b) * 0.82, Math.sin(a) * Math.cos(b) * 0.82, g, 1, 1, 1);
    reg('globe', g); }
  // table + rice bowls
  reg('table', rbox(1.1, 0.8, 0.6, 0.05, '#e3b877'));
  const bowl = (parent, x, y, z) => { const b = G(); cyl(0.1, 0.06, 0.08, '#d8524a', 0, 0.04, 0, b); sph(0.095, M('#ffffff', 0.7), 0, 0.08, 0, b, 1, 0.5, 1); b.position.set(x, y, z); parent.add(b); return b; };
  { const g = G(); g.userData.items = []; let n = 0;
    for (const [row, cnt] of [[0, 5], [1, 4], [2, 2]]) for (let i = 0; i < cnt; i++) { g.userData.items.push(bowl(g, (i - (cnt - 1) / 2) * 0.21, row * 0.13, row % 2 ? 0.02 : 0)); n++; }
    reg('bowls', g); }
  { const g = G(); bowl(g, 0, -0.04, 0); reg('bowl1', g); }
  // window (frame + glass + cracks), origin = bottom center
  { const g = G(); const c = '#ffffff';
    rbox(1.3, 0.08, 0.1, 0.02, c, 0, 0.8, 0, g); rbox(1.3, 0.08, 0.1, 0.02, c, 0, 2.1, 0, g); rbox(0.08, 1.38, 0.1, 0.02, c, -0.65, 1.45, 0, g); rbox(0.08, 1.38, 0.1, 0.02, c, 0.65, 1.45, 0, g);
    rbox(0.06, 1.26, 0.08, 0.02, c, 0, 1.45, 0, g);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.24, 0.02), GLASS); gl.position.set(0, 1.45, 0); g.add(gl);
    rbox(1.6, 0.8, 0.3, 0.03, '#d9c7a8', 0, 0.4, -0.05, g);
    g.userData.cracks = []; for (let i = 0; i < 6; i++) { const cr = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.34, 0.03), basic('#2a3140')); const a = i / 6 * Math.PI * 2;
      cr.position.set(0.3 + Math.cos(a) * 0.17, 1.5 + Math.sin(a) * 0.17, 0.03); cr.rotation.z = a + Math.PI / 2; g.add(cr); g.userData.cracks.push(cr); }
    reg('window', g); }
  // sweat drops
  { const g = G(); g.userData.items = []; for (let i = 0; i < 3; i++) g.userData.items.push(sph(0.045, M('#7fd0ff', 0.2), 0, 0, 0, g, 1, 1.4, 1)); reg('sweat', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
function h2At(s, x = 0, y = 0, z = 0, ry = 0) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); return w.userData; }
// running pose (arms pumping, lean forward)
function runPose(u, lt, f = 22, lean = 0.32) {
  const a = Math.sin(lt * f); u.body.rotation.x = lean; u.body.position.y = 0.04 * Math.abs(Math.cos(lt * f));
  u.arm('L', 0.5 + 0.9 * a, 0.25, 1.5); u.arm('R', 0.5 - 0.9 * a, 0.25, 1.5); u.hand('L', 'gu'); u.hand('R', 'gu');
}
// streak lines behind a point (moving +x)
function streaks(s, x, y, z, len = 2.2, amt = 1) {
  if (amt < 0.02) return; const g = s.P.streak; g.visible = true;
  g.userData.items.forEach((m, i) => { const l = len * amt * (0.6 + 0.4 * ((i * 37) % 10) / 10); m.scale.set(1, l, 1);
    m.position.set(x - l / 2 - 0.2 - (i % 3) * 0.15, y + 0.15 + i * 0.24, z + ((i % 2) ? 0.15 : -0.15)); });
}
function dust(s, x, z, tl, amt = 1) {
  if (amt < 0.02) return; const g = s.P.dust; g.visible = true;
  g.userData.items.forEach((m, i) => { const ph = (tl * 1.6 + i / 9) % 1; m.position.set(x - 0.15 - ph * 0.7, 0.06 + ph * 0.35, z + Math.sin(i * 2.1) * 0.25); m.scale.setScalar((0.05 + 0.13 * ph) * amt); });
}
function skid(s, x0, x1, z) { if (x1 - x0 < 0.02) return; const g = s.P.skid; g.visible = true; g.position.set(x0, 0, z); g.scale.set(x1 - x0, 1, 1); }
// papers fly from p after t0
function papers(s, p, tl, t0) {
  const g = s.P.papers; g.visible = true;
  g.userData.items.forEach((m, i) => { const t = Math.max(0, tl - t0); const vx = 1.2 + (i % 3) * 0.6, vy = 1.6 + (i % 4) * 0.5, vz = ((i % 2) ? 0.5 : -0.4);
    m.position.set(p.x + vx * t + (t > 0 ? 0 : (i - 3) * 0.01), p.y + vy * t - 0.9 * t * t + (t > 0 ? 0 : i * 0.006), p.z + vz * t);
    m.rotation.set(t * (3 + i), t * (2 + i * 0.7), t * 4 * ((i % 2) ? 1 : -1)); m.visible = m.position.y > 0.05; });
}
// the dash past hero2: hero comes from the left at tb, passes hero2 (papers fly, hero2 spins), skids to a stop at X1.
function dash(s, lt, tb, turn = 0, X1 = 1.35) {
  const tl = lt - tb; const XA = 0.95;
  const x = tl < 0 ? -9 : tl < 0.28 ? -5 + (XA + 5) * tl / 0.28 : XA + (X1 - XA) * ease(k(tl, 0.28, 0.7));
  const u = heroAt(s, x, 0, 0.35, 1.3 - 1.3 * turn);
  if (tl < 0.3) runPose(u, lt, 30, 0.4);
  else if (turn < 0.05) { u.body.rotation.x = -0.25 * (1 - k(tl, 0.7, 1.0)); u.arm('L', 0.9, 0.6, 0.4); u.arm('R', 0.9, 0.6, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); }
  streaks(s, x, 0.2, 0.35, 2.6, 1 - k(tl, 0.25, 0.6));
  if (tl > 0.28) { skid(s, XA - 0.05, x - 0.05, 0.35); dust(s, x + 0.25, 0.35, tl, 1 - k(tl, 0.8, 1.4)); }
  const sp = ease(k(tl, 0.1, 1.1)); const v = h2At(s, -0.6, 0, 0.0, 0.35 + Math.PI * 4 * sp);
  papers(s, V(-0.32, 1.0, 0.4), tl, 0.12);
  if (tl > 0.1 && tl < 1.3) { v.arm('L', 1.9, 0.9, 0.3); v.arm('R', 1.9, 0.9, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.1, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.8 }); }
  else if (tl >= 1.3) { v.body.rotation.z = 0.12 * Math.sin(lt * 5); v.arm('L', 0.6, 0.8, 0.3); v.arm('R', 0.6, 0.8, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.6, brow: -0.8, browY: 1, look: [Math.sin(lt * 6) * 0.6, Math.cos(lt * 6) * 0.4], mouth: 'o', open: 0.4 }); }
  else { v.reach('L', V(-0.42, 1.0, 0.45)); v.reach('R', V(-0.22, 1.0, 0.45)); v.hand('L', 'gu'); v.hand('R', 'gu'); v.face({ lid: 0.3, brow: 0.3, look: [0.2, -0.3], mouth: 'smile' }); }
  return u;
}

const plan = [
  // 0) cold open: whoosh past hero2 (papers fly, hero2 spins) -> skid stop -> push in: "…おさきに♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.2, 1.6, 6.4], p1: [1.3, 1.5, 2.45], l0: [0.2, 1.1, 0], l1: [1.3, 1.42, 0.35], hold: 1.2, dur: 1.4 },
    shake: [[0.15, 0.07, 0.5]], lines: [[0.1, 0.7]],
    sfx: [[0.02, 'whoosh_gust', -8], [0.15, 'impact_doon', -11], [0.3, 'whoosh_slide', -10], [0.6, 'comic_fall', -13], [1.6, 'comic_pico', -12], [2.3, 'text_tin', -11]],
    stamps: [{ t: 0.1, text: 'ビュンッ!!', x: 540, y: 1380, rot: -6, color: YEL, size: 92, dur: 0.9 },
      { t: 0.5, text: 'キキーッ!', x: 760, y: 820, rot: 8, color: '#ffffff', size: 70, dur: 0.8 },
      { t: 2.1, text: '…おさきに♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 64, dur: 0.9 }],
    act(lt, s) { const turn = ease(k(lt, 1.1, 1.6)); const u = dash(s, lt, 0.0, turn);
      if (turn > 0.05) { u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa'); u.arm('R', 1.6, 0.3, 2.0); u.hand('R', 'choki');
        u.face(lt > 1.9 ? { lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [-0.5, 0], mouth: 'o', open: 0.3 }); u.head.rotation.z = 0.12 * ease(k(lt, 1.9, 2.3)); }
      else u.face({ lid: 0.2, brow: 0.8, look: [0.5, 0], mouth: 'o', open: 0.4 }); } },
  // 1) title: ready to run
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ff8a5a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '10倍!?', x: 790, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0.1, 0.5); const f = lt > 2.2 ? 34 : 10; runPose(u, lt, f, lt > 2.2 ? 0.35 : 0.15);
      if (lt > 2.2) dust(s, 0.1, 0.1, lt, 0.7);
      u.face(lt > 2.2 ? { lid: 0, brow: 0.8, look: [0.3, 0], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: 0.6, look: [0.3, 0], mouth: 'smile' }); } },
  // 2) fact: 20 -> 200 km/h, 50 m in 0.9 s (cold-open payoff)
  { sc: 'st', say: ['fact'], pre: 0.12, pal: HOOK, show: [], hero2: true, hud: ['走る速さ', '時速200km'],
    cam: { p0: [0.3, 1.6, 6.0], p1: [0.3, 1.55, 5.6], l0: [0.3, 1.15, 0] },
    lines: [[2.2, 0.6]], shake: [[2.2, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [2.15, 'whoosh_gust', -9], [2.5, 'whoosh_slide', -11], [3.6, 'comic_tsukkomi', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '時速20km → [200km]', y: 430, size: 78, border: CY, sub: '100mを18秒で走る人（仮定）×10（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.fact + 3.4; return lt > t0 ? [{ t: t0, text: '50m走 0.9秒', x: 540, y: 1500, h: 110, bg: YEL }] : []; },
    stamps: [{ t: 2.2, text: 'ビュンッ!', x: 300, y: 1150, rot: -8, color: YEL, size: 70, dur: 0.8 }],
    act(lt, s) { const u = dash(s, lt, 2.15, ease(k(lt, 3.4, 3.9)));
      if (lt < 2.15) { u.face({ lid: 0.3, brow: 0.5, look: [0, 0], mouth: 'smile' }); }
      else if (lt > 3.4) { u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa'); u.arm('R', 1.5, 0.4, 0.4); u.hand('R', 'choki'); u.face({ lid: 0.4, brow: 0.6, look: [0, 0], mouth: 'smile' }); }
      else u.face({ lid: 0.2, brow: 0.8, look: [0.5, 0], mouth: 'o', open: 0.4 }); } },
  // 3) station 1 km in 18 s
  { sc: 'st', say: ['eki'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['駅まで1km', '18秒'], hudColor: YEL,
    cam: { p0: [0.1, 1.55, 5.4], p1: [0.1, 1.5, 5.0], l0: [0.1, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_gust', -10], [1.3, 'whoosh_slide', -11], [2.6, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '駅まで1km [18秒]', y: 430, size: 80, border: YEL, sub: '1000m÷秒速55.6m（試算）' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: 'もう遅刻しない', x: 540, y: 1500, h: 110, bg: CY }] : []; },
    act(lt, s) { const sg = s.P.sign; sg.visible = true; sg.position.set(0.85, 0, -0.4);
      const tl = lt - 0.9; const x = tl < 0 ? -9 : tl < 0.25 ? -5 + 5.2 * tl / 0.25 : 0.2 + 0.2 * ease(k(tl, 0.25, 0.6));
      const u = heroAt(s, x, 0, 0.3, tl < 0.6 ? 1.3 : 1.3 - 1.0 * ease(k(tl, 0.6, 1.0)));
      if (tl < 0.25) runPose(u, lt, 30, 0.4); else { u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa'); u.arm('R', 2.6, 0.3, 0.3); u.hand('R', 'pa'); }
      streaks(s, x, 0.2, 0.3, 2.4, 1 - k(tl, 0.2, 0.5)); if (tl > 0.25) { skid(s, 0.15, x - 0.05, 0.3); dust(s, x + 0.2, 0.3, tl, 1 - k(tl, 0.6, 1.2)); }
      u.face(tl > 0.6 ? { lid: 0.4, brow: 0.6, look: [0, 0.2], mouth: 'smile' } : { lid: 0.2, brow: 0.8, look: [0.5, 0], mouth: 'o', open: 0.4 }); } },
  // 4) highway: 2x the car
  { sc: 'st', say: ['car'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hud: ['高速道路', '車の2倍'], hudColor: YEL,
    cam: { p0: [0.0, 1.6, 6.0], p1: [0.0, 1.55, 5.6], l0: [0.0, 1.0, 0] },
    lines: [[1.6, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_slide', -13], [1.6, 'whoosh_gust', -10], [2.4, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '高速道路の車の [2倍]', y: 430, size: 76, border: YEL, sub: '制限速度100km/h vs 200km/h（試算）' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: '全部 追いぬく', x: 540, y: 1500, h: 110, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.6, text: 'ビューン!', x: 780, y: 1150, rot: 8, color: YEL, size: 68, dur: 0.9 }],
    act(lt, s) { const rd = s.P.road; rd.visible = true; rd.position.set(-((lt * 6) % 2), 0, 0.15);
      const c = s.P.kuruma; c.visible = true; c.position.set(-0.6 - 0.35 * k(lt, 1.2, 2.4), 0, -0.25);
      const x = lt < 1.2 ? -1.6 : -1.9 + 2.0 * ease(k(lt, 1.2, 2.4)); const u = heroAt(s, x, 0, 0.5, 1.25); runPose(u, lt, 34, 0.4);
      streaks(s, x, 0.2, 0.5, 1.6, 1); dust(s, x + 0.2, 0.5, lt, 0.6);
      u.face(lt > 2.3 ? { lid: 0.4, brow: 0.7, look: [-0.5, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.8, look: [0.5, 0], mouth: 'o', open: 0.4 }); } },
  // 5) x100: faster than sound
  { sc: 'st', say: ['x100'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: [], hud: ['100倍', '時速2000km'], hudColor: YEL,
    cam: { p0: [0.0, 1.5, 5.6], p1: [0.0, 1.45, 5.2], l0: [0.0, 1.2, 0] },
    lines: [[1.0, 0.6]], shake: [[1.0, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'impact_doon', -10], [1.05, 'whoosh_gust', -11], [3.2, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '音速の [1.6倍]', y: 430, size: 82, border: YEL, sub: '時速2000km÷音速1225km（試算）' }] : []; },
    note: '東京〜大阪は道のり約500kmで計算（概算）',
    tags(lt) { const t0 = this.lt.x100 + 2.6; return lt > t0 ? [{ t: t0, text: '東京→大阪 15分', x: 540, y: 1500, h: 110, bg: YEL }] : []; },
    stamps: [{ t: 1.0, text: 'ドーン!!', x: 300, y: 1150, rot: -8, color: '#ffffff', size: 76, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.2, 1.3); runPose(u, lt, 40, 0.45);
      streaks(s, -0.1, 0.2, 0.2, 2.6, 1); dust(s, 0.1, 0.2, lt, 0.8);
      const sh = s.P.shock; sh.visible = lt > 1.0; const e = ease(k(lt, 1.0, 1.4)); sh.position.set(0.35, 1.0, 0.2); sh.scale.set(1, 0.4 + 0.6 * e, 0.4 + 0.6 * e);
      u.face(lt > 1.0 ? { lid: 0, brow: -0.6, browY: 1, look: [0.3, 0], mouth: 'o', open: 0.7 } : { lid: 0.2, brow: 0.8, look: [0.5, 0], mouth: 'o', open: 0.3 }); } },
  // 6) x1000: around the earth in 2 h
  { sc: 'st', say: ['x1000'], pre: 0.12, pal: ['#14204a', '#24305c', '#ffd23a'], show: [], hud: ['1000倍', '時速2万km'], hudColor: RED,
    cam: { p0: [0.0, 1.3, 6.2], p1: [0.0, 1.25, 5.8], l0: [0.0, 0.7, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_slide', -12], [1.8, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '地球一周 [2時間]', y: 430, size: 80, border: RED, sub: '4万km÷時速2万km（試算）' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: '大阪までは90秒', x: 540, y: 1500, h: 100, bg: YEL }] : []; },
    act(lt, s) { const gb = s.P.globe; gb.visible = true; gb.position.set(0, -1.15, 0); gb.scale.setScalar(1.65); gb.rotation.set(0.2, 0, -lt * 1.6);
      const u = heroAt(s, 0, 0.5, 0, 1.2); s.hero.scale.setScalar(0.55); runPose(u, lt, 34, 0.4); streaks(s, -0.05, 0.4, 0, 1.0, 1);
      u.face(lt > 1.6 ? { lid: 0.4, brow: 0.7, look: [-0.5, 0.2], mouth: 'smile' } : { lid: 0.2, brow: 0.8, look: [0.4, 0], mouth: 'o', open: 0.4 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) can't stop: 225 m -> past the station
  { sc: 'st', say: ['stop'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ff5a4f'], show: [], hero2: true, hud: ['止まるまで', '225m'], hudColor: RED,
    cam: { p0: [0.2, 1.55, 5.8], p1: [0.4, 1.5, 5.4], l0: [0.3, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_slide', -9], [2.3, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '止まるまで [225m]', y: 430, size: 80, border: RED, sub: '時速200km・摩擦0.7（仮定・試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: '駅を通りすぎる', x: 540, y: 1500, h: 110, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 0.8, text: 'ズザザザーッ', x: 330, y: 1180, rot: -8, color: YEL, size: 64, dur: 1.2 }],
    act(lt, s) { const sg = s.P.sign; sg.visible = true; sg.position.set(-0.9, 0, -0.5);
      const v = h2At(s, -0.4, 0, -0.3, 0.6); v.arm('L', 0.3, 0.4, 0.3); v.hand('L', 'pa');
      v.arm('R', lt > 1.4 ? 2.0 + 0.4 * Math.sin(lt * 9) : 1.6, 0.6, 0.6); v.hand('R', 'pa');
      v.face(lt > 1.4 ? { lid: 0.1, brow: -0.8, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.3, look: [0.3, 0], mouth: 'smile' });
      const x = -3 + 4.1 * (1 - Math.pow(1 - k(lt, 0.6, 2.4), 2)); const u = heroAt(s, x, 0, 0.45, 1.3 - 0.5 * k(lt, 2.0, 2.6));
      u.body.rotation.x = -0.3; u.arm('L', 2.0, 0.7, 0.3); u.arm('R', 2.0, 0.7, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      skid(s, -3.5, x - 0.05, 0.45); dust(s, x + 0.25, 0.45, lt, 1 - k(lt, 2.2, 2.8));
      u.face({ lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 0.8 }); } },
  // 9) air wall: 70 PS -> 12 bowls of rice a minute
  { sc: 'st', say: ['food'], pre: 0.12, pal: ['#ffcf6b', '#fff6e0', '#ff5a4f'], show: [], hud: ['空気の壁', '70馬力'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 5.0], p1: [0.0, 1.45, 4.7], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.0, 'comic_eat', -11], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '空気の壁 [70馬力]', y: 430, size: 80, border: RED, sub: '空気抵抗 約51kW（試算）' }] : []; },
    note: '筋肉の効率25%・ごはん1杯234kcal（仮定）',
    tags(lt) { const t0 = this.lt.food + 2.2; return lt > t0 ? [{ t: t0, text: '1分で ごはん12杯', x: 540, y: 1500, h: 110, bg: YEL }] : []; },
    stamps: [{ t: 2.4, text: 'ハラペコ…', x: 300, y: 1180, rot: -8, color: '#ffffff', size: 62, dur: 1.0 }],
    act(lt, s) { const tb = s.P.table; tb.visible = true; tb.position.set(0.6, 0.4, 0.1);
      const bw = s.P.bowls; bw.visible = true; bw.position.set(0.6, 0.8, 0.1); const n = Math.floor(11 * k(lt, 2.0, 3.0)); bw.userData.items.forEach((b, i) => { b.visible = i < n; });
      const u = heroAt(s, -0.45, 0, 0.3, 0.35); u.body.rotation.x = 0.25 + 0.03 * Math.sin(lt * 8);
      const hp = V(0.15, 0.95, 0.55); u.reach('R', hp); u.hand('R', 'gu'); const b1 = s.P.bowl1; b1.visible = true; b1.position.copy(hp).add(V(0, 0.06, 0));
      u.arm('L', 0.3, 0.6, 0.3); u.hand('L', 'pa');
      const sw = s.P.sweat; sw.visible = true; sw.userData.items.forEach((d, i) => { const ph = (lt * 0.9 + i / 3) % 1; d.position.set(-0.45 + (i - 1) * 0.35, 2.0 - ph * 0.5, 0.45); });
      u.face(lt > 2.0 ? { lid: 0.5, brow: -1, browY: 1, look: [0.6, -0.2], mouth: 'o', open: 0.6 } : { lid: 0.6, brow: -0.6, look: [0, -0.2], mouth: 'o', open: 0.4 }); } },
  // 10) shock wave -> window in danger
  { sc: 'st', say: ['boom'], pre: 0.12, pal: ['#7fc8ff', '#e6f3ff', '#ff5a4f'], show: [], hero2: true, hud: ['100倍', '衝撃波'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 5.8], p1: [0.0, 1.55, 5.4], l0: [0.0, 1.3, 0] },
    lines: [[0.9, 0.6]], shake: [[0.95, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [0.85, 'whoosh_gust', -10], [0.95, 'impact_doon', -10], [1.1, 'crack_rock', -12], [2.2, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[衝撃波]（ソニックブーム）', y: 430, size: 70, border: RED, sub: '音速をこえると発生（窓が割れることも）' }] : []; },
    tags(lt) { const t0 = 1.9; return lt > t0 ? [{ t: t0, text: '窓ガラスがピンチ', x: 540, y: 1500, h: 110, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 0.95, text: 'ドドーン!!', x: 300, y: 1180, rot: -8, color: YEL, size: 70, dur: 0.9 }],
    act(lt, s) { const w = s.P.window; w.visible = true; w.position.set(0.35, 0, -0.9); w.userData.cracks.forEach((c, i) => { c.visible = lt > 1.0 + i * 0.05; });
      const v = h2At(s, 0.35, 0, -1.6, 0); v.arm('L', 1.9, 0.9, 0.3); v.arm('R', 1.9, 0.9, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face(lt > 1.0 ? { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.3, look: [0, 0], mouth: 'smile' });
      const tl = lt - 0.8; let x;
      if (tl < 0) x = -9; else if (tl < 0.4) x = -4 + 9 * tl / 0.4; else if (tl < 0.9) x = 9; else x = 4 - 4.35 * ease(k(tl, 0.9, 1.1));
      const back = tl > 0.9; const u = heroAt(s, x, 0, 0.7, back ? -1.3 + 1.0 * ease(k(tl, 1.3, 1.6)) : 1.3);
      if (!back) { runPose(u, lt, 40, 0.45); streaks(s, x, 0.2, 0.7, 2.6, 1); const sh = s.P.shock; sh.visible = tl > 0; sh.position.set(x + 0.3, 1.0, 0.7); }
      else { u.body.rotation.x = 0.2; u.arm('L', 1.6, 0.3, 2.0); u.arm('R', 1.6, 0.3, 2.0); u.hand('L', 'pa'); u.hand('R', 'pa'); }
      u.face(back ? { lid: 0.3, brow: -1, browY: 1, look: [0.3, 0], mouth: 'o', open: 0.3 } : { lid: 0.2, brow: 0.8, look: [0.5, 0], mouth: 'o', open: 0.4 }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.5, 4.8], p1: [0.05, 1.5, 4.6], l0: [0.05, 1.35, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1400, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1500, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0, 0.3); runPose(u, lt, 12, 0.12); u.arm('R', 1.6, 0.3, 2.0); u.hand('R', 'choki');
      u.face({ lid: 0.35, brow: 0.5, look: [0.1, 0.2], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
// reset the per-character extras every frame
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); for (const am of u.arms) am.hand.scale.setScalar(1); }
  for (const n of ['streak', 'dust', 'papers', 'skid', 'sign', 'kuruma', 'road', 'shock', 'globe', 'table', 'bowls', 'bowl1', 'window', 'sweat']) if (s.P[n]) s.P[n].visible = false;
  s.hero.scale.setScalar(1); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも走る速さが', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['走る速さ', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
