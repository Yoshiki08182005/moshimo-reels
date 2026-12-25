// ep148_koe10x (pop / arm B 体の能力が一発で10倍): もしも声の届く距離が一発で10倍になったら？
// 型は sp_geppu2x / ep147。台本・数字・小道具は自作。毎日使う“声”を入り口に。
// 前提（試算）: 音の強さは距離の2乗に反比例（逆2乗の法則）→ 届く距離10倍 = 強さ100倍（+20dB）、100倍 = 1万倍（+40dB）、1000倍 = 100万倍（+60dB）
//   ふだんの呼び声が届く距離100m（仮定）→ 1km / 10km / 100km（東京〜富士山 約100km）
//   音速340m/s: 1km 2.9秒、やまびこ（1km先の山）往復2km 5.9秒、10km先との返事 往復20km 58.8秒
//   ないしょ話2m→20m、寝言10m→100m、くしゃみ100m→1km（すべて仮定×10）。空気の吸収・風・地形は無視
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep148_koe10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#9fdcff', '#bfe8a0', '#3f8fd8'];
const WHITE = M('#ffffff', 0.8), ROOF = M('#d8443c', 0.6);
function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

function cloud(sc = 1) { const g = G(); for (const [x, y, r] of [[0, 0, 0.22], [0.22, -0.03, 0.17], [-0.22, -0.04, 0.16], [0.1, 0.1, 0.15]]) sph(r, WHITE, x, y, 0, g, 1.2, 0.8, 0.9); g.scale.setScalar(sc); return g; }
function makeTown() { const t = G(), r = rng(11), cols = ['#ff8a7a', '#6fb7ff', '#ffd66b', '#8fe0a8', '#c9a6ff', '#ffffff', '#ffb26b'];
  [[0.75, 7], [1.25, 10], [1.8, 13], [2.4, 16]].forEach(([rad, n], ri) => { for (let i = 0; i < n; i++) {
    const a = (i + (ri % 2) * 0.5) / n * Math.PI * 2, x = Math.cos(a) * rad, z = Math.sin(a) * rad; if (z < -1.9) continue;
    const w = 0.18 + r() * 0.12, h = 0.2 + r() * 0.45, b = G(); b.position.set(x, 0, z); b.rotation.y = r();
    rbox(w, h, w, 0.03, cols[Math.floor(r() * cols.length)], 0, h / 2, 0, b); rbox(w * 0.7, 0.04, w * 0.7, 0.02, '#5a6270', 0, h + 0.02, 0, b); t.add(b); } });
  return t; }
function makeWaves() { // 3 sound rings; each ring's +z faces the travel direction
  const g = G(); for (let i = 0; i < 3; i++) { const m = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, toneMapped: false });
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.045, 8, 40), m); g.add(r); } return g; }
function makeHouse() { const g = G(); rbox(1.2, 0.85, 1.0, 0.04, '#fff1d6', 0, 0.425, 0, g); const r = rbox(1.4, 0.12, 1.2, 0.03, ROOF, 0, 0.9, 0, g);
  rbox(0.26, 0.22, 0.02, 0.02, '#8fd0ff', -0.35, 0.55, 0.51, g); rbox(0.24, 0.45, 0.02, 0.02, '#a0683a', 0.2, 0.23, 0.51, g); return g; }
function makeTree() { const g = G(); cyl(0.04, 0.06, 0.4, '#8a5a3a', 0, 0.2, 0, g); sph(0.24, '#4cbf6a', 0, 0.52, 0, g); sph(0.17, '#5fd27a', 0.12, 0.66, 0.05, g); return g; }
function makeFuji() { const g = G(); cyl(0.16, 1.15, 1.25, '#5a7fc8', 0, 0.625, 0, g); cyl(0.16, 0.42, 0.46, WHITE, 0, 1.03, 0, g); return g; }
function makeHill() { const g = G(); sph(1, '#7ccf7a', 0, 0, 0, g, 1.3, 0.5, 1); return g; }
function makeKids() { const g = G(), skins = ['#ffd3ad', '#f2c29a', '#ffdcc0', '#e8b98f', '#ffd3ad'], hairs = ['#3b2a20', '#1f1a18', '#6b4a2a', '#2a2030', '#3b2a20'];
  for (let i = 0; i < 5; i++) { const h = G(); h.position.set(-1.0 + i * 0.5, 0.95 + (i % 2) * 0.06, -0.9); caps(0.16, 0.2, ['#ff8a7a', '#6fb7ff', '#8fe0a8', '#c9a6ff', '#ffb26b'][i], 0, -0.3, 0, h);
    sph(0.2, skins[i], 0, 0, 0, h); const hc = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), M(hairs[i])); hc.rotation.x = -0.3; h.add(hc);
    for (const sx of [-1, 1]) sph(0.035, '#222', sx * 0.07, 0.02, 0.18, h, 1, 1.3, 0.6); const mo = sph(0.04, '#7a2a2a', 0, -0.08, 0.18, h, 1, 1, 0.5); h.userData.mo = mo; g.add(h); }
  for (let i = 0; i < 3; i++) rbox(0.7, 0.06, 0.45, 0.02, '#e0b070', -0.85 + i * 0.85, 0.68, -0.6, g);
  return g; }
function makeBed() { const g = G(); rbox(1.5, 0.3, 0.9, 0.05, '#c98a5a', 0, 0.15, 0, g); rbox(1.4, 0.12, 0.85, 0.05, '#ffffff', 0, 0.36, 0, g); rbox(0.9, 0.1, 0.88, 0.05, '#6fb7ff', 0.25, 0.45, 0, g); return g; }
function makePillow() { const g = G(); rbox(0.5, 0.2, 0.32, 0.09, '#ffffff', 0, 0, 0, g); return g; }
function makeClock() { const g = G(); cyl(0.3, 0.3, 0.08, '#ff5a4f', 0, 0, 0, g).rotation.x = Math.PI / 2; cyl(0.25, 0.25, 0.09, '#ffffff', 0, 0, 0.01, g).rotation.x = Math.PI / 2;
  const hand = G(); hand.position.z = 0.07; rbox(0.03, 0.2, 0.02, 0.01, '#222', 0, 0.09, 0, hand); g.add(hand); g.userData.hand = hand; rbox(0.025, 0.13, 0.02, 0.01, '#222', 0.05, 0.03, 0.07, g).rotation.z = -1.1; return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('waves', makeWaves()); reg('town', makeTown()); reg('house', makeHouse()); reg('tree', makeTree()); reg('fuji', makeFuji()); reg('hill', makeHill());
  reg('kids', makeKids()); reg('mybed', makeBed()); reg('pillow', makePillow()); reg('myclock', makeClock());
  reg('clouds', (() => { const g = G(); for (const [x, y, z, s] of [[-1.6, 2.5, -1.4, 1.2], [1.7, 2.7, -1.6, 1.3], [0.2, 2.9, -2.0, 1.0]]) { const c = cloud(s); c.position.set(x, y, z); g.add(c); } return g; })());
}
const PROPS = ['waves', 'town', 'house', 'tree', 'fuji', 'hill', 'kids', 'mybed', 'pillow', 'myclock', 'clouds'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
function at2(s, x, y, z, sc, ry = -0.4) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); w.scale.setScalar(sc); return w.userData; }
const shock = (u, look = [0, 0]) => u.face({ lid: 0, brow: -1, browY: 1, look, mouth: 'o', open: 1 });
const cup = (s, u) => { u.reach('L', facePt(s, -0.3, -0.24, 0.36)); u.reach('R', facePt(s, 0.3, -0.24, 0.36)); u.hand('L', 'pa'); u.hand('R', 'pa'); };
const yell = (u, look = [0.4, 0.1]) => u.face({ lid: 0.55, brow: 0.9, look, mouth: 'o', open: 1 });
// sound rings from the mouth toward `to`, starting at t0, taking `dur` seconds
function waves(s, lt, to, t0, dur = 0.8, size = 1, col = '#ffffff') {
  const W = s.P.waves; W.visible = lt > t0; const from = facePt(s, 0, -0.12, 0.45);
  W.children.forEach((r, i) => { const f = (lt - t0 - i * 0.12) / dur; r.visible = f > 0 && f < 1; if (!r.visible) return;
    r.position.copy(from).lerp(to, f); r.lookAt(to); r.scale.setScalar(size * (0.35 + 1.1 * f)); r.material.opacity = 0.9 * (1 - f * 0.7); r.material.color.set(col); });
}
// cold-open event (replayed in "b1000"): hero yells at Fuji -> sound rings blow the friend off the summit
function blast(lt, s, t0, push = false) {
  const u = heroAt(s, -0.5, 0, 1.0, 0.5);
  const F = s.P.fuji; F.visible = true; F.position.set(0.95, 0, -1.6); const C = s.P.clouds; C.visible = true;
  const top = V(0.95, 1.27, -1.6), hit = t0 + 0.45;
  waves(s, lt, top, t0, 0.55, 1.2, '#ffffff');
  const v = at2(s, 0.95, 1.25, -1.6, 0.28, -0.6);
  if (lt < hit) { v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 2.6, 0.5, 0.2); v.hand('R', 'pa'); v.face({ lid: 0.2, brow: 0.3, look: [-0.5, 0], mouth: 'smile' }); }
  else { const b = ease(k(lt, hit, hit + 1.1)); s.hero2.position.set(0.95 + 1.8 * b, 1.25 + 1.6 * b - 0.4 * b * b, -1.6 - 0.8 * b); s.hero2.rotation.set(5 * b, -0.6, -7 * b);
    s.hero2.visible = b < 0.97; v.arm('L', 2.6, 0.9, 0.2); v.arm('R', 2.6, 0.9, 0.2); shock(v, [0, 0.5]); }
  if (lt < t0) { u.arm('L', 0.5, 0.6, 1.4); u.arm('R', 0.5, 0.6, 1.4); u.body.scale.set(1.04, 1.04, 1.04); u.face({ lid: 0.5, brow: 0.6, look: [0.4, 0.2], mouth: 'flat' }); }
  else if (!push || lt < t0 + 1.3) { cup(s, u); yell(u); }
  return u;
}
const plan = [
  // 0) cold open: yell at Fuji -> friend blown off the summit -> push in "…聞こえた？♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.2, 1.9, 8.0], p1: [-0.15, 1.6, 3.95], l0: [0.1, 1.2, -0.3], l1: [-0.5, 1.45, 1.0], hold: 1.45, dur: 2.2 },
    shake: [[0.2, 0.06, 0.6], [0.6, 0.05, 0.5]], lines: [[0.15, 0.8]],
    sfx: [[0.0, 'whoosh_gust', -12], [0.15, 'text_impact', -10], [0.6, 'impact_don', -10], [0.7, 'comic_fall', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.12, text: 'おーい!!', x: 330, y: 1250, rot: -6, color: YEL, size: 96, dur: 0.9 },
      { t: 0.6, text: 'ドーン!!', x: 790, y: 620, rot: 8, color: RED, size: 86, dur: 0.8 },
      { t: 2.15, text: '…聞こえた？♪', x: 540, y: 1340, rot: -4, color: '#ffffff', size: 64, dur: 0.85 }],
    act(lt, s) { const u = blast(lt, s, 0.12, true);
      if (lt > 1.45) { u.arm('L', 2.4, 0.3, 1.6); u.hand('L', 'pa'); u.arm('R', 0.5, 0.4, 0.4); u.hand('R', 'gu'); s.hero.rotation.y = 0.55 - 0.45 * ease(k(lt, 1.45, 1.9)); u.head.rotation.z = 0.15 * ease(k(lt, 1.9, 2.3)); u.face({ lid: 0.5, brow: 0.7, look: [0.1, 0.1], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [3.0, 'comic_boyon', -12]],
    stamps: [{ t: 3.0, text: '10倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15);
      if (lt < 1.5) { u.arm('L', 0.8, 0.5, 1.4); u.arm('R', 0.8, 0.5, 1.4); u.reach('R', facePt(s, 0.35, 0, 0.15)); u.hand('R', 'pa'); u.face({ lid: 0.3, brow: 0.5, look: [0.4, 0.1], mouth: 'smile' }); }
      else if (lt < 3.0) { cup(s, u); u.face({ lid: 0.2, brow: 0.6, look: [0, 0.1], mouth: 'o', open: 0.5 }); }
      else { u.arm('L', 2.6, 0.5, 0); u.arm('R', 0.4, 0.4, 0.2); shock(u, [0.2, 0.3]); } } },
  // 2) rule: 10x distance needs 100x power
  { sc: 'st', say: ['rule'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['声の強さ', '×100'],
    cam: { p0: [0.2, 1.6, 5.8], p1: [0.2, 1.6, 5.4], l0: [0.05, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_slide', -13], [2.0, 'comic_boyon', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '声の強さ[100倍]', y: 450, size: 86, border: CY, sub: '距離10倍で強さ1/100（逆2乗の法則）' }] : []; },
    tags(lt) { const t0 = this.lt.rule + 1.6; return lt > t0 ? [{ t: t0, text: 'ふつう 100m', x: 300, y: 1360, h: 72, bg: '#ffffff' }, { t: t0 + 0.4, text: 'あなた 1km', x: 760, y: 1460, h: 90, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.42, 0, 0.3, 0.55); cup(s, u); yell(u, [0.5, 0]); waves(s, lt % 1.2, V(1.6, 1.3, 0.0), 0.0, 1.0, 0.8, '#ff7a2f'); } },
  // 3) "dinner!" reaches the park 1 km away
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#c8f0e0', '#bfe8a0', '#2cb5a0'], show: [], hud: ['届く距離', '1km'], hero2: true,
    cam: { p0: [0.2, 1.6, 6.4], p1: [0.2, 1.6, 6.0], l0: [0.05, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_gust', -13], [2.0, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[1キロ]先まで', y: 450, size: 88, border: CY, sub: 'ふだん100m（仮定）×10（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 2.0; return lt > t0 ? [{ t: t0, text: '届くまで 約3秒', x: 540, y: 1470, h: 92, bg: YEL }] : []; },
    act(lt, s) { const h = s.P.house; h.visible = true; h.position.set(-1.25, 0, -0.6); h.rotation.set(0, 0.3, 0);
      const u = heroAt(s, -0.35, 0, 0.5, 0.6); cup(s, u); yell(u, [0.5, 0]);
      const t = s.P.tree; t.visible = true; t.position.set(1.4, 0, -1.2); t.scale.setScalar(1.3);
      waves(s, lt, V(1.0, 0.6, -1.0), 0.6, 1.4, 0.7, '#ffffff');
      const v = at2(s, 0.95, 0, -0.9, 0.55, -0.5); const heard = lt > 2.0;
      v.arm('L', heard ? 2.6 : 0.3, 0.5, 0.2); v.arm('R', heard ? 0.4 : 1.2, 0.5, 0.6); v.hand('L', 'pa'); v.face(heard ? { lid: 0, brow: 0.5, look: [-0.6, 0], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.3, look: [0.3, -0.3], mouth: 'smile' }); } },
  // 4) echo returns 6 s later
  { sc: 'st', say: ['yama'], pre: 0.12, pal: ['#ffd6a0', '#e8e0d0', '#ff7a2f'], show: [], hud: ['やまびこ', '6秒'],
    cam: { p0: [0.1, 1.6, 6.0], p1: [0.1, 1.6, 5.6], l0: [0.05, 1.2, 0] },
    sfx: [[0.2, 'text_pa', -10], [0.4, 'whoosh_gust', -13], [2.2, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'やまびこ[6秒]後', y: 450, size: 86, border: CY, sub: '1km先の山・往復2km÷音速340m/s（試算）' }] : []; },
    stamps: [{ t: 0.4, text: 'ヤッホー!', x: 300, y: 1000, rot: -6, color: YEL, size: 70, dur: 1.2 }, { t: 2.1, text: '…ヤッホー', x: 790, y: 1150, rot: 6, color: '#ffffff', size: 60, dur: 1.2 }],
    act(lt, s) { const F = s.P.fuji; F.visible = true; F.position.set(1.2, 0, -1.4); F.scale.set(1, 0.9, 1); F.children[0].material = M('#6aa86a'); F.children[1].visible = false;
      const u = heroAt(s, -0.45, 0, 0.6, 0.45); const top = V(1.0, 0.9, -1.2);
      if (lt < 1.4) { cup(s, u); yell(u, [0.5, 0.1]); waves(s, lt, top, 0.3, 1.0, 0.8); }
      else { const W = s.P.waves; W.visible = true; const f0 = facePt(s, 0, 0, 0.4); W.children.forEach((r, i) => { const f = (lt - 1.6 - i * 0.12) / 0.9; r.visible = f > 0 && f < 1; if (!r.visible) return; r.position.copy(top).lerp(f0, f); r.lookAt(f0); r.scale.setScalar(0.5 + 0.5 * f); r.material.opacity = 0.6; r.material.color.set('#ffe27a'); });
        u.reach('L', facePt(s, -0.42, 0, 0.0)); u.hand('L', 'pa'); u.arm('R', 0.4, 0.3, 0.2); u.hand('R', 'pa'); u.face({ lid: 0.2, brow: 0.6, look: [0.6, 0.2], mouth: 'smile' }); } },
    finish(s) { const F = s.P.fuji; F.children[0].material = M('#5a7fc8'); F.children[1].visible = true; } },
  // 5) 100x: 10 km, the next town
  { sc: 'st', say: ['b100'], pre: 0.12, pal: ['#b8c8ff', '#d6e6c8', '#7a4cff'], show: [], hud: ['届く距離', '10km'], hudColor: YEL,
    cam: { p0: [-0.05, 1.7, 6.0], p1: [-0.05, 1.6, 5.6], l0: [-0.05, 1.25, 0] },
    shake: [[1.0, 0.03, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_gust', -12], [2.4, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '100倍で[10キロ]', y: 450, size: 86, border: CY, sub: '声の強さ1万倍＝+40dB（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b100 + 2.2; return lt > t0 ? [{ t: t0, text: 'となり町まで届く', x: 540, y: 1470, h: 96, bg: YEL }] : []; },
    act(lt, s) { const T = s.P.town; T.visible = true; T.scale.setScalar(0.5); T.position.set(0.3, 0, -0.4);
      const u = heroAt(s, -0.45, 0, 0.6, 0.45); cup(s, u); yell(u, [0.5, 0]);
      waves(s, lt % 1.5, V(1.6, 1.0, -1.5), 0.0, 1.3, 0.9, '#ffe27a');
      T.children.forEach((b, i) => { b.position.y = Math.max(0, 0.05 * Math.sin(lt * 14 + i)); }); } },
  // 6) 1000x: 100 km, Tokyo -> Fuji (replay of the cold open)
  { sc: 'st', say: ['b1000'], pre: 0.12, pal: HOOK, show: [], hud: ['届く距離', '100km'], hudColor: YEL, hero2: true,
    cam: { p0: [0.2, 1.9, 8.0], p1: [0.2, 1.9, 7.6], l0: [0.1, 1.2, -0.3] },
    shake: [[1.35, 0.05, 0.5]], lines: [[1.2, 1.8]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_gust', -11], [1.35, 'impact_don', -11], [2.4, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1000倍で[100キロ]', y: 450, size: 80, border: RED, sub: '東京〜富士山 約100km（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b1000 + 2.4; return lt > t0 ? [{ t: t0, text: '富士山のてっぺんまで', x: 540, y: 1470, h: 92, bg: YEL }] : []; },
    stamps: [{ t: 1.35, text: 'ドーン!', x: 790, y: 700, rot: 8, color: RED, size: 70, dur: 0.8 }],
    act(lt, s) { blast(lt, s, 0.9); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.reach('L', facePt(s, -0.15, -0.18, 0.4)); u.reach('R', facePt(s, 0.15, -0.18, 0.4)); u.hand('L', 'pa'); u.hand('R', 'pa'); shock(u, [0, 0.1]); } },
  // 8) secret whisper reaches the whole class
  { sc: 'st', say: ['naisho'], pre: 0.12, pal: ['#ffd0dc', '#fff0f4', '#ff5a4f'], show: [], hud: ['ないしょ話', '20m'], hudColor: RED, hero2: true,
    cam: { p0: [0.1, 1.6, 5.6], p1: [0.1, 1.55, 5.2], l0: [0.1, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_surprise', -12], [2.4, 'comic_tsukkomi', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ないしょ話[20m]', y: 450, size: 86, border: RED, sub: 'ふだん2m（仮定）×10（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.naisho + 2.0; return lt > t0 ? [{ t: t0, text: 'クラス全員に筒抜け', x: 540, y: 1470, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.6, text: 'えっ!?', x: 540, y: 820, rot: -4, color: RED, size: 70, dur: 1.0 }],
    act(lt, s) { const K = s.P.kids; K.visible = true; const heard = lt > 1.5;
      K.children.forEach((h, i) => { if (!h.userData.mo) return; h.userData.mo.scale.set(0.04, heard ? 0.07 : 0.02, 0.02); h.rotation.y = heard ? 0 : (i - 2) * 0.3; h.position.y = 0.95 + (i % 2) * 0.06 + (heard ? 0.08 * Math.abs(Math.sin(lt * 8 + i)) : 0); });
      const u = heroAt(s, -0.62, 0, 0.6, 0.5); const v = at2(s, 0.62, 0, 0.6, 1, -0.5);
      u.reach('R', facePt(s, 0.2, -0.1, 0.4)); u.hand('R', 'pa'); u.arm('L', 0.3, 0.3, 0.4); u.hand('L', 'gu');
      u.face(heard ? { lid: 0, brow: -1, browY: 1, look: [-0.5, 0.2], mouth: 'o', open: 0.7 } : { lid: 0.5, brow: 0.4, look: [0.6, 0], mouth: 'o', open: 0.25 });
      v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 0.3, 0.3, 0.2); v.face(heard ? { lid: 0, brow: -1, browY: 1, look: [0.4, 0.2], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.3, look: [-0.6, 0], mouth: 'smile' }); } },
  // 9) sleep talk reaches the neighbours 100 m away
  { sc: 'st', say: ['negoto'], pre: 0.12, pal: ['#3a4a8a', '#5a6aa0', '#ffd23a'], show: [], hud: ['寝言', '100m'], hudColor: RED, dim: 0.8,
    cam: { p0: [0.1, 1.6, 5.6], p1: [0.1, 1.55, 5.2], l0: [0.1, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_boyon', -13], [2.0, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '寝言[100m]', y: 450, size: 88, border: RED, sub: 'ふだん10m（仮定）×10（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.negoto + 1.6; return lt > t0 ? [{ t: t0, text: 'ご近所に筒抜け', x: 540, y: 1470, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 0.8, text: 'むにゃ…カレー…', x: 330, y: 900, rot: -6, color: '#ffffff', size: 54, dur: 1.4 }],
    act(lt, s) { const B = s.P.mybed; B.visible = true; B.position.set(-0.3, 0, -0.5);
      const T = s.P.town; T.visible = true; T.scale.setScalar(0.4); T.position.set(1.2, 0, -1.4);
      const u = heroAt(s, -0.35, 0, 0.45, 0.2); const p = s.P.pillow; p.visible = true; p.position.copy(facePt(s, 0.05, -0.62, 0.42)); p.rotation.set(0, s.hero.rotation.y, 0);
      u.reach('L', facePt(s, -0.22, -0.62, 0.45)); u.reach('R', facePt(s, 0.3, -0.62, 0.45)); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.head.rotation.z = 0.25; u.face({ lid: 1, brow: 0.2, look: [0, 0], mouth: 'o', open: 0.3 + 0.2 * Math.sin(lt * 6) });
      waves(s, lt % 1.4, V(1.4, 0.8, -1.4), 0.6, 0.8, 0.6, '#ffe27a'); } },
  // 10) a reply from 10 km away takes 1 minute
  { sc: 'st', say: ['henji'], pre: 0.12, pal: ['#fff0a0', '#d6ecb0', '#ffb000'], show: [], hud: ['返事', '1分'], hudColor: RED, hero2: true,
    cam: { p0: [0.1, 1.65, 6.2], p1: [0.1, 1.6, 5.8], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_gust', -13], [2.0, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '返事は[1分]待ち', y: 450, size: 86, border: RED, sub: '往復20km÷音速340m/s＝59秒（試算）' }] : []; },
    stamps: [{ t: 0.5, text: '元気〜?', x: 300, y: 900, rot: -6, color: '#ffffff', size: 60, dur: 1.0 }, { t: 1.8, text: '……シーン', x: 790, y: 1250, rot: 6, color: '#ffffff', size: 56, dur: 1.2 }],
    act(lt, s) { const Hh = s.P.hill; Hh.visible = true; Hh.position.set(1.2, 0, -1.8);
      const v = at2(s, 1.2, 0.48, -1.8, 0.3, -0.4); v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 0.3, 0.3, 0.2); v.face({ lid: 0.3, brow: 0.2, look: [-0.5, 0], mouth: 'flat' });
      const c = s.P.myclock; c.visible = true; c.position.set(0.15, 1.9, 0.2); c.rotation.set(0, -0.2, 0); c.userData.hand.rotation.z = -lt * 2.2;
      const u = heroAt(s, -0.42, 0, 0.5, 0.45);
      if (lt < 1.3) { cup(s, u); yell(u, [0.5, 0]); waves(s, lt, V(1.1, 0.8, -1.7), 0.4, 1.2, 0.6); }
      else { u.arm('L', 0.6, 0.9, 1.6); u.arm('R', 0.6, 0.9, 1.6); u.hand('L', 'gu'); u.hand('R', 'gu'); u.body.position.y = 0.015 * Math.abs(Math.sin(lt * 10)); u.face({ lid: 0.6, brow: -1, browY: 1, look: [0.6, 0], mouth: 'flat' }); } } },
  // 11) good news / bad news: no getting lost / a sneeze reaches 1 km
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#2cb5a0'], show: [], hud: ['くしゃみ', '1km'], hudColor: RED,
    cam: { p0: [0.05, 1.6, 6.0], p1: [0.05, 1.6, 5.6], l0: [0.05, 1.3, 0] },
    shake: [[1.8, 0.04, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.75, 'impact_don', -12], [2.3, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 1.4; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：迷子にならない', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：くしゃみが1km先まで', x: 540, y: 600, h: 78, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 1.75, text: 'ハックション!!', x: 560, y: 1200, rot: -6, color: RED, size: 70, dur: 1.0 }],
    act(lt, s) { const T = s.P.town; T.visible = true; T.scale.setScalar(0.45); T.position.set(0.4, 0, -0.6);
      const u = heroAt(s, -0.4, 0, 0.6, 0.35);
      if (lt < 1.4) { u.arm('L', 2.7, 0.4, 0.1); u.hand('L', 'pa'); u.arm('R', 0.3, 0.4, 0.2); u.face({ lid: 0.2, brow: 0.6, look: [0.3, 0.1], mouth: 'smile' }); }
      else if (lt < 1.75) { u.head.rotation.x = -0.3 * k(lt, 1.4, 1.75); u.arm('L', 0.6, 0.4, 1.2); u.arm('R', 0.6, 0.4, 1.2); u.face({ lid: 0.8, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 0.6 }); }
      else { u.head.rotation.x = 0.25; u.reach('L', facePt(s, -0.15, -0.2, 0.45)); u.reach('R', facePt(s, 0.15, -0.2, 0.45)); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 1, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 1 });
        waves(s, lt, V(1.5, 0.6, -1.5), 1.75, 0.7, 0.9, '#ff7a2f'); T.children.forEach((b, i) => { b.position.y = Math.max(0, 0.08 * Math.sin((lt - 2) * 16 + i)); }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); u.reach('R', facePt(s, 0.42, 0.02, 0.05)); u.hand('R', 'pa');
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = -0.1 + Math.sin(lt * 1.6) * 0.06; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  const F = s.P.fuji; F.children[0].material = M('#5a7fc8'); F.children[1].visible = true;
  s.P.waves.children.forEach(c => { c.visible = false; }); s.P.town.children.forEach(b => { b.position.y = 0; });
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[声]の届く距離が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['届く距離', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
