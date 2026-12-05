// ep87_haikatsu10x (pop / arm B 体の能力が一発で10倍): もしも肺活量が10倍になったら？
// 型は sp_geppu2x / ep84。台本・数字・小道具は自作。
// 前提（試算）: ふつうの肺活量 3.5L（成人男性の目安・仮定。身長・年齢で変わる）
//   10倍 35L ＝ 直径30cmの風船（14L）2.5個 / 100倍 350L / 1000倍 3500L ＝ 直径1.88mの風船1個
//   吹く風: 1秒に3L吐く（仮定）÷ 口の開き4cm²（仮定）＝ 7.5m/s → 10倍 75m/s（猛烈な台風 54m/s以上：気象庁）
//   息止め 1分（仮定）が肺の空気に比例 → 100倍 100分 ＝ 映画1本分
//   胸の周り 90cm（仮定）× 10^(1/3) ＝ 194cm ／ エレベーター内 1.4×1.35×2.3m ＝ 4.35m³ → 3.5m³ はその8割
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep87_haikatsu10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffb3c7', '#fff0f4', '#ffd23a'];
const AIR = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, roughness: 1, depthWrite: false });
const WATER = new THREE.MeshStandardMaterial({ color: '#5fc3ff', transparent: true, opacity: 0.3, roughness: 0.2, depthWrite: false });
const BCOL = ['#ff5a7a', '#35b0ff', '#ffd23a'];

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // table (top at y=0.8)
  reg('table', rbox(0.8, 0.8, 0.55, 0.05, '#e3b877'));
  // cake (origin = bottom)
  { const g = G(); cyl(0.22, 0.22, 0.16, '#ff8fb5', 0, 0.08, 0, g); cyl(0.226, 0.226, 0.03, '#ffffff', 0, 0.17, 0, g); g.scale.setScalar(1.5);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; sph(0.035, '#ff3b4f', Math.cos(a) * 0.16, 0.2, Math.sin(a) * 0.16, g); }
    g.userData.flames = [];
    for (const [x, z] of [[-0.06, 0.03], [0.06, 0.03], [0, -0.06]]) { cyl(0.012, 0.012, 0.12, '#7fd6ff', x, 0.245, z, g);
      g.userData.flames.push(sph(0.02, basic('#ffb020'), x, 0.33, z, g, 1, 1.7, 1)); }
    reg('cake', g); g.userData.home[2].setScalar(1.5); }
  // cream splat on a face
  { const g = G(); sph(0.2, M('#ffffff', 0.5), 0, 0, 0, g, 1, 0.85, 0.3); sph(0.035, '#ff3b4f', 0.05, 0.12, 0.06, g); reg('splat', g); }
  // breath cone (origin = mouth, points to +z, length = scale.z)
  { const g = G(); const geo = new THREE.CylinderGeometry(0.26, 0.04, 1, 20, 1, true); geo.translate(0, 0.5, 0); geo.rotateX(Math.PI / 2);
    g.add(new THREE.Mesh(geo, AIR)); reg('breath', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), AIR); g.add(m); g.userData.items.push(m); } reg('puffs', g); }
  // balloons (3) + strings, big balloon
  { const g = G(); g.userData.items = []; g.userData.strings = [];
    for (let i = 0; i < 3; i++) { const b = G(); sph(0.15, M(BCOL[i], 0.3), 0, 0, 0, b, 1, 1.15, 1); sph(0.025, M(BCOL[i], 0.3), 0, -0.18, 0, b); g.add(b); g.userData.items.push(b);
      const s = cyl(0.004, 0.004, 1, '#ffffff', 0, 0, 0, g); g.userData.strings.push(s); }
    reg('balloons', g); }
  { const g = G(); sph(1, M('#ff5a7a', 0.3), 0, 0, 0, g, 1, 1.1, 1); sph(0.08, M('#ff5a7a', 0.3), 0, -1.12, 0, g); reg('bigballoon', g); }
  // water tank + bubbles
  reg('tank', new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.5, 1.5), WATER));
  { const g = G(); g.userData.items = []; for (let i = 0; i < 10; i++) g.userData.items.push(sph(0.04 + (i % 3) * 0.015, M('#e8f8ff', 0.2), 0, 0, 0, g)); reg('bubbles', g); }
  // small T-shirt
  { const g = G(); const c = '#35b0ff'; rbox(0.42, 0.46, 0.04, 0.03, c, 0, 0, 0, g); for (const sx of [-1, 1]) { const sl = rbox(0.18, 0.13, 0.04, 0.03, c, sx * 0.25, 0.14, 0, g); sl.rotation.z = sx * -0.5; }
    reg('shirt', g); }
  // tissue
  reg('tissue', rbox(0.2, 0.2, 0.01, 0.01, '#ffffff'));
  // elevator box (open to the camera)
  { const g = G(); const c = '#c9ced8'; rbox(2.2, 2.5, 0.08, 0.02, c, 0, 1.25, -1.0, g); rbox(0.08, 2.5, 1.7, 0.02, '#b7bdc9', -1.1, 1.25, -0.15, g); rbox(0.08, 2.5, 1.7, 0.02, '#b7bdc9', 1.1, 1.25, -0.15, g);
    rbox(2.2, 0.08, 1.7, 0.02, '#a9b0bd', 0, 2.5, -0.15, g); rbox(0.5, 0.06, 0.02, 0.01, basic('#ffd23a'), 0, 2.3, -0.95, g);
    for (let i = 0; i < 4; i++) sph(0.03, basic(i === 2 ? '#ffd23a' : '#ffffff'), 0.9, 1.0 + i * 0.12, -0.95, g); reg('elev', g); }
}

const fp = (w, dx, dy, dz) => V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position);
const mouth = (w) => fp(w, 0, -0.2, 0.42);
function heroAt(s, x = 0, y = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
function h2At(s, x = 0, y = 0, z = 0, ry = 0) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); return w.userData; }
// air from a to b (inward: puffs move b -> a). amt 0..1 = length
function breath(s, a, b, amt, lt, inward = false) {
  if (amt < 0.02) return; const br = s.P.breath; br.visible = true; br.position.copy(a); br.lookAt(b);
  const len = a.distanceTo(b) * amt; br.scale.set(1, 1, len);
  const g = s.P.puffs; g.visible = true;
  g.userData.items.forEach((m, i) => { let ph = (lt * 2.2 + i / 8) % 1; if (inward) ph = 1 - ph; const p = a.clone().lerp(b, ph * amt);
    p.x += Math.sin(i * 2.1) * 0.08 * ph; p.y += Math.cos(i * 1.7) * 0.08 * ph; m.position.copy(p); m.scale.setScalar(0.03 + 0.07 * ph); });
}
function link(m, a, b) { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); m.scale.set(1, d.length(), 1); }
// party scene: hero left, table+cake middle, hero2 right. blow at tb.
function party(s, lt, tb, turn = 0) {
  const u = heroAt(s, -0.72, 0, 0.15, 0.9 - 0.65 * turn); const v = h2At(s, 0.74, 0, 0.1, -0.9);
  const t = s.P.table; t.visible = true; t.position.set(0, 0.35, 0.15); t.scale.set(0.75, 0.875, 1);
  const c = s.P.cake; const e = k(lt, tb + 0.03, tb + 0.33); const hit = lt >= tb + 0.33;
  const start = V(0, 0.7, 0.15), end = fp(s.hero2, 0, -0.05, 0.3).add(V(0, -0.15, 0));
  c.visible = !hit; c.position.copy(start).lerp(end, e); c.position.y += 0.35 * Math.sin(Math.PI * e); c.rotation.set(0, 0, -e * 1.2);
  c.userData.flames.forEach(f => { f.visible = lt < tb + 0.02; f.scale.set(0.02, 0.02 * (1.7 + 0.3 * Math.sin(lt * 20)), 0.02); });
  const sp = s.P.splat; sp.visible = hit; sp.position.copy(fp(s.hero2, 0, -0.02, 0.37)); sp.rotation.copy(s.hero2.rotation);
  if (lt >= tb && lt < tb + 0.9 && turn < 0.3) breath(s, mouth(s.hero), V(0.0, 0.95, 0.15).add(V(0.7, 0.25, 0)), ease(k(lt, tb, tb + 0.12)) * (1 - k(lt, tb + 0.6, tb + 0.9)), lt);
  if (hit) { v.body.rotation.x = -0.18 * Math.sin(Math.PI * Math.min(1, k(lt, tb + 0.33, tb + 0.7))) - 0.06; v.arm('L', 1.8, 0.8, 0.4); v.arm('R', 1.8, 0.8, 0.4); v.hand('L', 'pa'); v.hand('R', 'pa');
    v.face({ lid: 0.9, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.8 }); }
  else { v.arm('L', 0.4, 0.5, 0.6); v.arm('R', 0.4, 0.5, 0.6); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.2, brow: 0.3, look: [-0.5, -0.2], mouth: 'smile' }); }
  return u;
}

const plan = [
  // 0) cold open: blow the birthday candles -> the whole cake flies into hero2's face -> push in: "…ふぅ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.0, 1.6, 6.4], p1: [-0.62, 1.5, 2.45], l0: [0.0, 1.1, 0], l1: [-0.7, 1.42, 0.15], hold: 1.2, dur: 1.4 },
    shake: [[0.12, 0.07, 0.5]], lines: [[0.1, 0.7]],
    sfx: [[0.08, 'whoosh_gust', -9], [0.12, 'impact_doon', -11], [0.45, 'impact_don', -10], [0.7, 'comic_fall', -13], [1.7, 'comic_pico', -12], [2.3, 'text_tin', -11]],
    stamps: [{ t: 0.1, text: 'フーーーッ!!', x: 520, y: 1380, rot: -6, color: YEL, size: 88, dur: 0.9 },
      { t: 0.45, text: 'ベチャッ!', x: 780, y: 780, rot: 8, color: '#ffffff', size: 70, dur: 0.8 },
      { t: 2.1, text: '…ふぅ♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 64, dur: 0.9 }],
    act(lt, s) { const turn = ease(k(lt, 1.2, 1.8)); const u = party(s, lt, 0.12, turn);
      u.arm('L', 0.3, 0.4, 0.3); u.arm('R', 0.3, 0.4, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      if (lt < 0.12) { u.head.scale.set(1.08, 1, 1.06); u.face({ lid: 0.3, brow: 0.6, look: [0.5, -0.2], mouth: 'o', open: 0.25 }); }
      else if (lt < 1.3) u.face({ lid: 0.2, brow: 0.7, look: [0.5, -0.1], mouth: 'o', open: 0.55 });
      else { u.face(lt > 1.9 ? { lid: 0.55, brow: 0.5, look: [0, 0], mouth: 'smile' } : { lid: 0.1, brow: -0.5, look: [0.4, 0], mouth: 'o', open: 0.4 });
        u.head.rotation.z = 0.12 * ease(k(lt, 1.9, 2.3)); u.arm('R', 1.3, 0.3, 1.9); u.hand('R', 'gu'); } } },
  // 1) title: big deep breath
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ff8a5a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '10倍!?', x: 790, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0.1); const e = ease(k(lt, 0.8, 2.2)); u.body.scale.set(1 + 0.15 * e, 1, 1 + 0.15 * e); u.head.scale.set(1 / (1 + 0.15 * e), 1, 1 / (1 + 0.15 * e));
      u.arm('L', 0.3, 0.4 + 1.6 * e, 0.3); u.arm('R', 0.3, 0.4 + 1.6 * e, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.6, brow: 0.5, look: [0, 0.3], mouth: 'o', open: 0.3 }); } },
  // 2) fact: 3.5 L -> 35 L = 2.5 balloons
  { sc: 'st', say: ['fact'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['肺活量', '35L'],
    cam: { p0: [0.15, 1.6, 5.2], p1: [0.15, 1.55, 4.8], l0: [0.2, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [3.5, 'comic_boyon', -12], [3.8, 'comic_boyon', -12], [4.1, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '3.5L → [35リットル]', y: 450, size: 76, border: CY, sub: '成人男性の目安3.5L（仮定・試算）' }] : []; },
    note: '肺活量は身長・年齢・性別で変わる',
    tags(lt) { const t0 = 3.6; return lt > t0 ? [{ t: t0, text: '風船（直径30cm）2個半', x: 540, y: 1500, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.35, 0, 0.1, 0.2); const hp = V(0.12, 1.05, 0.45); u.reach('R', hp); u.hand('R', 'gu');
      const g = s.P.balloons; g.visible = true; const pos = [V(0.25, 2.05, 0.0), V(0.7, 1.9, 0.1), V(0.48, 1.6, 0.3)];
      g.userData.items.forEach((b, i) => { const e = ease(k(lt, 3.5 + i * 0.3, 3.8 + i * 0.3)); b.visible = e > 0.01; b.position.copy(pos[i]); b.position.x += Math.sin(lt * 2 + i) * 0.02; b.scale.setScalar(e * (i === 2 ? 0.6 : 1));
        const st = g.userData.strings[i]; st.visible = e > 0.01; link(st, hp, b.position.clone().add(V(0, -0.18 * b.scale.y, 0))); });
      u.arm('L', 0.4, 0.5, 0.3); u.hand('L', 'pa');
      u.face(lt > 3.6 ? { lid: 0.3, brow: 0.6, look: [0.6, 0.5], mouth: 'smile' } : { lid: 0.4, brow: 0.3, look: [0, 0], mouth: 'flat' }); } },
  // 3) wind 75 m/s -> cake flies (cold-open payoff)
  { sc: 'st', say: ['wind'], pre: 0.12, pal: HOOK, show: [], hero2: true, hud: ['吹く風', '秒速75m'], hudColor: YEL,
    cam: { p0: [0.0, 1.6, 5.8], p1: [0.0, 1.55, 5.4], l0: [0.0, 1.15, 0] },
    lines: [[1.3, 0.6]], shake: [[1.3, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [1.25, 'whoosh_gust', -9], [1.6, 'impact_don', -11], [2.4, 'comic_tsukkomi', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '吹く風 [秒速75m]', y: 430, size: 78, border: YEL, sub: '1秒に3L÷口4cm²×10（仮定・試算）' }] : []; },
    note: '猛烈な台風＝最大風速54m/s以上（気象庁）',
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: '猛烈な台風より強い', x: 540, y: 1500, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.3, text: 'フーッ!', x: 300, y: 1150, rot: -8, color: YEL, size: 70, dur: 0.8 }],
    act(lt, s) { const u = party(s, lt, 1.3); u.arm('L', 0.3, 0.4, 0.3); u.arm('R', 0.3, 0.4, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt < 1.3 ? { lid: 0.3, brow: 0.5, look: [0.5, -0.2], mouth: 'o', open: 0.25 } : lt < 2.2 ? { lid: 0.2, brow: 0.7, look: [0.5, -0.1], mouth: 'o', open: 0.55 } : { lid: 0, brow: -0.8, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.7 }); } },
  // 4) x100: hold breath 100 min underwater
  { sc: 'st', say: ['x100'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: [], hud: ['100倍', '息止め100分'], hudColor: YEL,
    cam: { p0: [0.0, 1.5, 5.6], p1: [0.0, 1.45, 5.2], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_slide', -13], [2.3, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '息止め [100分]', y: 430, size: 80, border: YEL, sub: 'ふつう1分（仮定）×100（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: '映画1本 ずっと水の中', x: 540, y: 1500, h: 96, bg: YEL }] : []; },
    act(lt, s) { const t = s.P.tank; t.visible = true; t.position.set(0, 1.25, 0);
      const u = heroAt(s, 0, 0.35 + 0.06 * Math.sin(lt * 2), 0, 0); u.head.scale.set(1.08, 1, 1.06);
      u.arm('L', 0.2, 1.4 + 0.3 * Math.sin(lt * 3), 0.3); u.arm('R', 0.2, 1.4 + 0.3 * Math.sin(lt * 3), 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      const g = s.P.bubbles; g.visible = true; const m = mouth(s.hero);
      g.userData.items.forEach((b, i) => { const ph = (lt * 0.5 + i * 0.1) % 1; b.position.set(m.x + Math.sin(i * 2.3 + lt * 3) * 0.08, m.y + ph * 1.1, m.z); b.visible = m.y + ph * 1.1 < 2.45; });
      u.face(lt > 2.2 ? { lid: 0.45, brow: 0.6, look: [0.3, 0.3], mouth: 'smile' } : { lid: 0.3, brow: 0.4, look: [0, 0.4], mouth: 'flat' }); } },
  // 5) x1000: 3500 L in one breath -> 1.9 m balloon
  { sc: 'st', say: ['x1000'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hud: ['1000倍', '3500L'], hudColor: RED,
    cam: { p0: [0.15, 1.7, 6.6], p1: [0.15, 1.65, 6.2], l0: [0.15, 1.3, 0] },
    lines: [[2.0, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_gust', -11], [2.0, 'comic_boyon', -10], [3.2, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと息 [3500リットル]', y: 430, size: 74, border: RED, sub: '3.5L×1000（試算）' }] : []; },
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: '風船が直径1.9m', x: 540, y: 1500, h: 104, bg: YEL }] : []; },
    stamps: [{ t: 2.0, text: 'ボワンッ!!', x: 790, y: 1150, rot: 8, color: RED, size: 72, dur: 0.9 }],
    act(lt, s) { const e = ease(k(lt, 0.9, 2.2)); const r = 0.12 + 0.82 * e;
      const b = s.P.bigballoon; b.visible = true; b.scale.setScalar(r); b.position.set(0.6, 0.1 + 1.12 * r * 1.0 + 0.1, -0.1);
      const u = heroAt(s, -0.6, 0, 0.35, 0.55); const knot = V(0.6, 0.15, -0.1).lerp(b.position, 0.0);
      const m = mouth(s.hero); const tgt = V(b.position.x - r, b.position.y - 0.3 * r, b.position.z);
      if (lt > 0.9 && lt < 2.3) breath(s, m, tgt, 0.9, lt);
      u.reach('R', V(tgt.x - 0.05, Math.min(1.1, tgt.y), tgt.z + 0.2)); u.hand('R', 'pa'); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
      u.face(lt > 2.3 ? { lid: 0, brow: -0.8, browY: 1, look: [0.6, 0.4], mouth: 'o', open: 0.7 } : lt > 0.9 ? { lid: 0.3, brow: 0.7, look: [0.5, 0], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: 0.4, look: [0.5, 0], mouth: 'smile' }); void knot; } },
  // 6) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 7) chest 1.9 m around -> the shirt doesn't fit
  { sc: 'st', say: ['chest'], pre: 0.12, pal: ['#ffcf6b', '#fff6e0', '#ff5a4f'], show: [], hero2: true, hud: ['胸の周り', '1.9m'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 5.0], p1: [0.0, 1.45, 4.7], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_boyon', -11], [2.4, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '胸の周り [1.9m]', y: 430, size: 80, border: RED, sub: '90cm（仮定）×∛10＝194cm（試算）' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: 'Tシャツが入らない', x: 540, y: 1500, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.2, text: 'ムクムクッ', x: 800, y: 1150, rot: 8, color: YEL, size: 64, dur: 0.9 }],
    act(lt, s) { const e = ease(k(lt, 1.1, 1.7)); const sx = 1 + 0.75 * e, sz = 1 + 0.6 * e;
      const u = heroAt(s, 0.45, 0, 0, -0.2); u.body.scale.set(sx, 1, sz); u.head.scale.set(1 / sx, 1, 1 / sz);
      u.arm('L', 0.2, 0.5, 0.3); u.arm('R', 0.2, 0.5, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      const v = h2At(s, -0.75, 0, 0.1, 0.4); const p = V(-0.4, 1.05, 0.45); v.reach('L', V(p.x - 0.17, p.y + 0.15, p.z)); v.reach('R', V(p.x + 0.17, p.y + 0.15, p.z)); v.hand('L', 'gu'); v.hand('R', 'gu');
      const sh = s.P.shirt; sh.visible = true; sh.position.copy(p); sh.rotation.set(0, 0.4, 0);
      v.face(lt > 1.4 ? { lid: 0, brow: -0.8, browY: 1, look: [0.7, 0], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.3, look: [0.7, 0], mouth: 'smile' });
      u.face(lt > 1.8 ? { lid: 0.3, brow: -1, browY: 1, look: [-0.6, -0.2], mouth: 'o', open: 0.4 } : { lid: 0.4, brow: 0.5, look: [-0.5, 0], mouth: 'smile' }); } },
  // 8) suck: 75 m/s inward -> tissue stuck on the mouth
  { sc: 'st', say: ['suck'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ff5a4f'], show: [], hero2: true, hud: ['吸う風', '秒速75m'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 5.0], p1: [0.0, 1.45, 4.6], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.1, 'whoosh_swing', -11], [1.5, 'comic_tsukkomi', -12], [2.4, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '吸う風も [秒速75m]', y: 430, size: 76, border: RED, sub: '吐くときと同じ勢い（試算）' }] : []; },
    tags(lt) { const t0 = 2.1; return lt > t0 ? [{ t: t0, text: 'ティッシュが口にピタッ', x: 540, y: 1500, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.5, text: 'スポッ!', x: 800, y: 1150, rot: 8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { const u = heroAt(s, 0.5, 0, 0, -0.3); const v = h2At(s, -0.7, 0, 0.1, 0.35);
      const hp = V(-0.35, 1.0, 0.45); v.reach('R', hp); v.hand('R', lt < 1.1 ? 'gu' : 'pa'); v.arm('L', 0.3, 0.4, 0.3); v.hand('L', 'pa');
      const m = mouth(s.hero); const e = ease(k(lt, 1.1, 1.5)); const ti = s.P.tissue; ti.visible = true;
      ti.position.copy(hp.clone().add(V(0, 0.12, 0)).lerp(m.clone().add(V(0, 0, 0.03)), e)); ti.position.y += 0.2 * Math.sin(Math.PI * e); ti.rotation.set(0, -0.3 * e, lt < 1.5 ? e * 6 : 0.1);
      if (lt > 0.9 && lt < 1.6) breath(s, m, hp, 1, lt, true);
      u.arm('L', 0.3, 0.4, 0.3); u.arm('R', lt > 1.6 ? 2.2 : 0.3, 0.5, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.5 ? { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.5 } : { lid: 0.3, brow: 0.6, look: [-0.5, 0], mouth: 'o', open: 0.6 });
      v.face(lt > 1.5 ? { lid: 0.1, brow: -0.6, browY: 1, look: [0.6, 0.1], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.2, look: [0.6, 0], mouth: 'smile' }); } },
  // 9) x1000 suck: 80 % of the elevator air
  { sc: 'st', say: ['elev'], pre: 0.12, pal: ['#7fc8ff', '#e6f3ff', '#ff5a4f'], show: [], hero2: true, hud: ['ひと吸い', '3500L'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 5.6], p1: [0.0, 1.55, 5.2], l0: [0.0, 1.3, 0] },
    lines: [[1.0, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_gust', -10], [1.9, 'comic_shock2', -12], [2.6, 'comic_fall', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'エレベーターの空気 [8割]', y: 430, size: 70, border: RED, sub: '3.5m³÷かご4.35m³（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'となりの人「空気ちょうだい」', x: 540, y: 1500, h: 90, bg: YEL }] : []; },
    stamps: [{ t: 1.0, text: 'スゥーーッ!!', x: 300, y: 1180, rot: -8, color: '#ffffff', size: 66, dur: 1.0 }],
    act(lt, s) { const el = s.P.elev; el.visible = true; el.position.set(0, 0, 0);
      const u = heroAt(s, -0.62, 0, 0.3, 0.25); const v = h2At(s, 0.8, 0, -0.4, -0.3); const m = mouth(s.hero);
      if (lt > 0.9 && lt < 2.4) breath(s, m, V(0.6, 1.6, -0.6), 1, lt, true);
      const pull = ease(k(lt, 1.0, 1.6)); v.body.rotation.z = 0.15 * pull; v.arm('L', 1.4, 0.6, 0.8); v.arm('R', 1.4, 0.6, 0.8); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face(lt > 1.6 ? { lid: 0.1, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.2, look: [-0.5, 0], mouth: 'smile' });
      u.arm('L', 0.2, 0.6, 0.2); u.arm('R', 0.2, 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); if (lt > 0.9 && lt < 2.4) { u.body.scale.set(1.15, 1, 1.15); u.head.scale.set(1 / 1.15, 1, 1 / 1.15); }
      u.face(lt > 2.4 ? { lid: 0.2, brow: -0.8, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.4 } : lt > 0.9 ? { lid: 0.6, brow: 0.6, look: [0, 0.3], mouth: 'o', open: 0.8 } : { lid: 0.4, brow: 0.3, look: [0.5, 0], mouth: 'smile' }); } },
  // 10) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.5, 4.8], p1: [0.05, 1.5, 4.6], l0: [0.05, 1.35, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1400, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1500, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0.04 * Math.abs(Math.sin(lt * 3)), 0); const hp = V(0.25, 1.0, 0.4); u.reach('R', hp); u.hand('R', 'gu');
      const g = s.P.balloons; g.visible = true; g.userData.items.forEach((b, i) => { const on = i === 0; b.visible = on; g.userData.strings[i].visible = on;
        if (on) { b.position.set(0.5, 2.0 + 0.03 * Math.sin(lt * 2), 0.2); b.scale.setScalar(1); link(g.userData.strings[i], hp, b.position.clone().add(V(0, -0.18, 0))); } });
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
// reset the per-character extras every frame
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); for (const am of u.arms) am.hand.scale.setScalar(1); }
  for (const n of ['table', 'cake', 'splat', 'breath', 'puffs', 'balloons', 'bigballoon', 'tank', 'bubbles', 'shirt', 'tissue', 'elev']) if (s.P[n]) s.P[n].visible = false;
  s.hero.scale.setScalar(1); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも肺活量が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['肺活量', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
