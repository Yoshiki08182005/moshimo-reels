// ep104_soba2x (pop / arm A2 食べる量・長さが倍々): もしもそばがすするたびに2倍長くなったら？
// 型は sp_geppu2x / ep103。台本・数字・小道具は自作。
// 前提（試算・仮定）: ゆでたそば1本 長さ25cm・重さ1g。n口目の1本 = 25cm × 2^(n-1)
//   5口目 4m / 12口目 512m ＞ 東京タワー333m / 20口目 131km（東京→富士山 直線約100km）/ 32口目 53.7万km ＞ 月まで38.4万km
//   すする速さ 秒速1m（仮定）→ 20口目 131,072秒 ＝ 36.4時間（12/31 23時に始めると 1/2 11時ごろ）
//   20口目の重さ 2^19 g ＝ 524kg × ゆでそば130kcal/100g（日本食品標準成分表 八訂）＝ 68万kcal ÷ 2,000kcal/日 ＝ 341日
//   32口目 5.37億m ÷ 1m/s ＝ 5.37億秒 ＝ 17.0年
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep104_soba2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)', SOBA = '#8f7a5c';
let S;
const G = () => new THREE.Group();
const HOOK = ['#7fc8ff', '#eef7ff', '#ff5a4f'];
const TOP = 0.7, BR = 0.19, UP = new THREE.Vector3(0, 1, 0);
const NM = M(SOBA, 0.5);
const tor = (r, t, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 24), M(m, 0.45)); o.castShadow = true; o.position.set(x, y, z); o.rotation.x = Math.PI / 2; p.add(o); return o; };
// toshikoshi soba bowl (origin = bottom): black bowl, red rim, dark soup, grey noodles, shrimp tempura, green onion
function bowl(r) {
  const g = G(), h = r * 0.9;
  cyl(r, r * 0.55, h * 0.92, M('#2a1d18', 0.35), 0, h * 0.46, 0, g);
  tor(r * 0.97, r * 0.05, '#b8322a', 0, h * 0.93, 0, g);
  cyl(r * 0.93, r * 0.93, h * 0.02, M('#6b3f1f', 0.25), 0, h * 0.93, 0, g);
  for (const [x, z] of [[-0.25, -0.2], [0.15, -0.3], [-0.05, 0.1], [0.3, 0.2]]) tor(r * 0.24, r * 0.05, SOBA, x * r, h * 0.95, z * r, g);
  const e = caps(r * 0.16, r * 0.9, '#f0a83a', r * 0.15, h * 1.02, r * 0.1, g); e.rotation.z = 1.35; e.rotation.y = 0.5;
  sph(r * 0.1, '#ff5a3a', r * 0.72, h * 1.06, r * 0.32, g, 1, 0.7, 1);
  for (const [x, z] of [[-0.45, 0.35], [-0.35, 0.5], [-0.55, 0.2]]) cyl(r * 0.07, r * 0.07, h * 0.04, '#7ccf5a', x * r, h * 0.97, z * r, g);
  return g;
}
function tower() { const g = G(); const H = 5.6, n = 8;
  for (let i = 0; i < n; i++) { const r0 = 0.95 * Math.pow(1 - i / n, 1.6) + 0.06, r1 = 0.95 * Math.pow(1 - (i + 1) / n, 1.6) + 0.06;
    cyl(r1, r0, H / n, i % 2 ? '#ffffff' : '#e8432e', 0, (i + 0.5) * H / n, 0, g); }
  cyl(0.55, 0.55, 0.16, '#f2f2f2', 0, 2.1, 0, g); cyl(0.3, 0.3, 0.12, '#f2f2f2', 0, 3.7, 0, g); cyl(0.03, 0.03, 0.9, '#e8432e', 0, H + 0.45, 0, g); return g; }
function fuji() { const g = G(); cyl(0.35, 4.2, 3.2, '#4f72c0', 0, 1.6, 0, g); cyl(0.33, 1.25, 0.95, '#ffffff', 0, 2.75, 0, g); return g; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  { const g = G(); rbox(1.5, 0.06, 0.8, 0.02, '#e3b877', 0, TOP - 0.03, 0, g); for (const [x, z] of [[-0.65, -0.32], [0.65, -0.32], [-0.65, 0.32], [0.65, 0.32]]) cyl(0.035, 0.035, TOP - 0.06, '#b8844a', x, (TOP - 0.06) / 2, z, g); reg('table', g); }
  reg('b1', bowl(BR)); reg('b2', bowl(BR));
  reg('tower', tower()); reg('fuji', fuji());
  reg('earth', (() => { const g = G(); sph(1, M('#3f8fe0', 0.5), 0, 0, 0, g); for (const [x, y, z, s] of [[0.4, 0.35, 0.75, 0.4], [-0.55, -0.2, 0.7, 0.35], [0.1, -0.6, 0.75, 0.3]]) sph(s, M('#4fbf6a', 0.6), x, y, z, g, 1, 0.8, 0.5); return g; })());
  reg('moon', (() => { const g = G(); sph(1, M('#e9e4cf', 0.8), 0, 0, 0, g); for (const [x, y, s] of [[0.3, 0.3, 0.2], [-0.35, -0.1, 0.25], [0.1, -0.45, 0.15]]) sph(s, M('#c9c2a8', 0.9), x, y, 0.9, g, 1, 1, 0.3); return g; })());
  for (const n of ['t1', 't2']) reg(n, new THREE.Mesh(new THREE.BufferGeometry(), NM));
  { const g = G(); g.userData.items = [0, 1].map(() => cyl(0.014, 0.014, 1, NM, 0, 0, 0, g)); reg('men', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 14; i++) g.userData.items.push(sph(0.05 + (i % 3) * 0.02, M(i % 3 ? '#6b3f1f' : SOBA, 0.3), 0, 0, 0, g)); reg('splash', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 40; i++) g.userData.items.push(sph(0.025, M('#ffffff', 0.4), 0, 0, 0, g)); reg('stars', g); }
}
const PROPS = ['table', 'b1', 'b2', 'tower', 'fuji', 'earth', 'moon', 't1', 't2', 'men', 'splash', 'stars'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const mouth = (s, w = s.hero) => facePt(s, 0, -0.2, 0.38, w);
function tube(s, name, pts, r = 0.035) { const m = s.P[name]; m.visible = true; m.geometry.dispose();
  m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.min(700, pts.length * 8), r, 7); m.castShadow = true; }
function strand(m, a, b) { const d = b.clone().sub(a), L = Math.max(0.001, d.length()); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(UP, d.normalize()); }
function noodle(s, a, b) { const g = s.P.men; g.visible = true; g.userData.items.forEach((m, i) => strand(m, a.clone().add(V((i - 0.5) * 0.025, 0, 0)), b.clone().add(V((i - 0.5) * 0.012, 0, 0)))); }
// wavy noodle from a toward b (through optional via points), wiggling with time
function wavy(a, b, lt, amp = 0.12, n = 40, sag = 0) { const pts = [];
  for (let i = 0; i <= n; i++) { const f = i / n; const p = a.clone().lerp(b, f); const w = Math.sin(Math.PI * f);
    p.x += Math.sin(i * 0.9 + lt * 6) * amp * w; p.z += Math.cos(i * 0.7 + lt * 5) * amp * 0.6 * w; p.y -= sag * w; pts.push(p); } return pts; }
// hero at a table eating: table at x, bowl on it, returns hero userData
function atTable(s, x = 0, ry = 0) { const t = s.P.table; t.visible = true; t.position.set(x, 0, 0.25); const b = s.P.b1; b.visible = true; b.position.set(x + 0.05, TOP, 0.38);
  return heroAt(s, x, 0, -0.3, ry); }
const bowlTop = (s) => s.P.b1.position.clone().add(V(0, BR * 0.9, 0));
function slurp(s, u, lt) { const m = mouth(s), b = bowlTop(s); noodle(s, b, m); const mid = m.clone().lerp(b, 0.45); u.reach('R', mid.add(V(0.03, 0, 0.06))); u.hand('R', 'gu'); }
function upFrom(s, lt, h = 7, dx = 0.6) { const m = mouth(s); const a = m.clone().add(V(0.12, -0.08, 0.3)), b = m.clone().add(V(0.62, 0.05, 0.42));
  const pts = [m, a, ...wavy(b, b.clone().add(V(0.25 + dx * 0.3, h, 0.1)), lt, 0.08, 50)]; tube(s, 't1', pts, 0.03); return b; }
const holdUp = (s, u, b) => { u.reach('R', b.clone().add(V(-0.06, -0.1, 0))); u.hand('R', 'gu'); };
const pop = (lt, t0, s0, s1, d = 0.28) => { if (lt < t0) return s0; const e = k(lt, t0, t0 + d); const o = Math.sin(Math.PI * k(lt, t0 + d, t0 + d + 0.3)) * 0.08; return s0 + (s1 - s0) * (ease(e) + o * (e >= 1)); };
function friendFly(s, lt, t0, x0 = 1.3) { const w = s.hero2; w.visible = true; const fe2 = k(lt, t0 + 0.12, t0 + 1.0); const v = w.userData;
  w.position.set(x0 + 1.6 * fe2, 9 * fe2 * fe2 + 2.5 * fe2, 0.6); w.rotation.set(0, -0.5, fe2 * 6);
  v.arm('L', lt > t0 ? 2.6 : 0.3, 0.5, 0.3); v.arm('R', lt > t0 ? 2.6 : 0.3, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
  v.face(lt > t0 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.5], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.3, look: [-0.6, -0.2], mouth: 'smile' }); }
function splash(s, lt, t0, o) { const g = s.P.splash; const u = lt - t0; g.visible = u > 0 && u < 1.4;
  g.userData.items.forEach((d, i) => { const a = i * 2.39996, sp = 0.6 + (i % 5) * 0.2, vy = 2.4 + (i % 4) * 0.5; d.position.set(o.x + Math.cos(a) * sp * u, o.y + vy * u - 4.9 * u * u, o.z + Math.sin(a) * sp * u * 0.6 + 0.2); d.visible = d.position.y > 0; }); }
// noodle from the bowl, out toward the friend, then up into the sky
function skyNoodle(s, lt, t0, from, top = 14) { const e = ease(k(lt, t0, t0 + 0.35)); if (e <= 0) return;
  const via = V(1.0, 1.3, 0.5); const pts = [];
  for (let i = 0; i <= 60; i++) { const f = i / 60; let p;
    if (f < 0.2) p = from.clone().lerp(via, f / 0.2); else p = via.clone().add(V(0.6 * (f - 0.2) + Math.sin(i * 0.5 + lt * 7) * 0.25, (top - via.y) * (f - 0.2) / 0.8, Math.cos(i * 0.4 + lt * 5) * 0.15));
    pts.push(from.clone().lerp(p, e)); }
  tube(s, 't1', pts, 0.045); }

const plan = [
  // 0) cold open: one slurp -> the noodle shoots up into the sky, friend whipped away -> push in, still slurping "…ズズッ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.4, 2.8, 8.6], p1: [-0.45, 1.4, 3.3], l0: [0.4, 2.2, 0], l1: [-0.5, 1.3, 0], hold: 1.3, dur: 1.3 },
    shake: [[0.15, 0.07, 0.5]], lines: [[0.15, 0.7]],
    sfx: [[0.0, 'comic_eat', -11], [0.13, 'comic_boyon', -9], [0.15, 'impact_doon', -11], [0.4, 'whoosh_gust', -13], [2.2, 'comic_pico', -11]],
    stamps: [{ t: 0.12, text: 'ビヨーン!!', x: 560, y: 1300, rot: -6, color: YEL, size: 92, dur: 1.0 },
      { t: 0.7, text: 'ひゅ〜ん', x: 800, y: 520, rot: 8, color: '#ffffff', size: 60, dur: 0.8 },
      { t: 2.15, text: '…ズズッ♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 64, dur: 0.85 }],
    act(lt, s) { const u = atTable(s, -0.5, 0.15); const t0 = 0.15;
      if (lt < t0) { slurp(s, u, lt); u.arm('L', 0.6, 0.4, 0.6); u.hand('L', 'pa'); u.face({ lid: 0.5, brow: 0.4, look: [0.2, -0.4], mouth: 'o', open: 0.3 }); }
      else if (lt < 1.6) { const m = mouth(s); skyNoodle(s, lt, t0, bowlTop(s)); noodle(s, bowlTop(s), m); u.arm('L', 1.3, 0.7, 0.4); u.arm('R', 1.3, 0.7, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa');
        u.body.rotation.x = -0.1; u.face({ lid: 0, brow: -1, browY: 1, look: [0.5, 0.6], mouth: 'o', open: 0.5 }); splash(s, lt, t0, bowlTop(s)); }
      else { holdUp(s, u, upFrom(s, lt, 9)); u.arm('L', 0.5, 0.5, 0.3); u.hand('L', 'pa');
        u.face({ lid: lt > 2.1 ? 0.75 : 0.3, brow: 0.6, look: [0, 0], mouth: 'o', open: 0.25 }); u.head.rotation.z = 0.12 * ease(k(lt, 2.0, 2.4)); }
      friendFly(s, lt, t0 + 0.1); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf8a', '#fff4e2', '#3f6fd8'], show: [],
    cam: { p0: [0.1, 1.55, 4.6], p1: [0.1, 1.5, 4.3], l0: [0.0, 1.25, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 76, dur: 1.0 }],
    act(lt, s) { const u = atTable(s, 0, 0); slurp(s, u, lt); u.arm('L', lt > 2.2 ? 2.4 : 0.6, 0.5, 0.4); u.hand('L', 'pa');
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.6, look: [0.3, -0.4], mouth: 'smile' }); } },
  // 2) 1st slurp: 25 cm
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe28a', '#fff9e0', '#ff8a3a'], show: [], hud: ['そば', '25cm'],
    cam: { p0: [0.5, 1.4, 3.9], p1: [0.45, 1.38, 3.6], l0: [0.05, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_eat', -12], [2.2, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1口目 [25cm]', y: 450, size: 84, border: CY, sub: 'ゆでた1本 25cm・1gは仮定（試算）' }] : []; },
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: 'ふつうの1本', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = atTable(s, 0, -0.1); slurp(s, u, lt); u.arm('L', 0.4, 0.5, 0.3); u.hand('L', 'pa');
      u.face(lt > 1.8 ? { lid: 0.7, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.4, brow: 0.3, look: [0.2, -0.4], mouth: 'o', open: 0.3 }); } },
  // 3) 5th: 4 m across the room, the friend holds the other end
  { sc: 'st', say: ['b5'], pre: 0.12, pal: ['#b8e6a0', '#f2fbe9', '#ff8a3a'], show: [], hud: ['5口目', '4m'], hudColor: YEL, hero2: true,
    cam: { p0: [0.1, 1.9, 7.8], p1: [0.1, 1.85, 7.4], l0: [0.1, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_boyon', -11], [2.3, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '5口目 [4m]', y: 450, size: 84, border: YEL, sub: '25cm×2×2×2×2（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: '部屋の端から端まで', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 0.8, text: 'ビヨーン', x: 600, y: 1200, rot: 6, color: RED, size: 64, dur: 0.8 }],
    act(lt, s) { const u = atTable(s, -1.05, 0.4); const m = mouth(s); const w = s.hero2; w.visible = true; w.position.set(1.25, 0, 0.1); w.rotation.set(0, -0.5, 0); const v = w.userData;
      const e = ease(k(lt, 0.8, 1.3)); const end = m.clone().lerp(V(1.05, 1.0, 0.5), e);
      tube(s, 't1', wavy(m, end, lt, 0.05, 40, 0.25 * e), 0.03); u.reach('R', m.clone().lerp(end, 0.12).add(V(0, -0.05, 0.05))); u.hand('R', 'gu');
      v.reach('R', end.clone().add(V(0.05, 0, 0))); v.hand('R', 'gu'); v.arm('L', 1.0, 0.6, 0.3); v.hand('L', 'pa');
      v.face(lt > 1.0 ? { lid: 0, brow: -1, browY: 1, look: [-0.5, 0], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.3, look: [-0.5, 0], mouth: 'smile' });
      u.arm('L', 0.6, 0.5, 0.3); u.hand('L', 'pa'); u.face(lt > 1.0 ? { lid: 0, brow: -0.8, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.4 } : { lid: 0.4, brow: 0.4, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 4) 12th: 512 m, longer than Tokyo Tower (draped over the top)
  { sc: 'st', say: ['b12'], pre: 0.12, pal: ['#9fd4ff', '#e8f4ff', '#e8432e'], show: [], hud: ['12口目', '512m'], hudColor: YEL,
    cam: { p0: [0.2, 3.4, 12.5], p1: [0.2, 3.3, 11.8], l0: [0.2, 2.9, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_swing', -12], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '12口目 [512m]', y: 430, size: 84, border: YEL, sub: '東京タワーは高さ333m' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: '東京タワーより長い', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const t = s.P.tower; t.visible = true; t.position.set(1.0, 0, -1.5);
      const u = heroAt(s, -1.15, 0, 1.6, 0.35, 1.1); const m = mouth(s); const top = V(1.0, 6.15, -1.5);
      const e = ease(k(lt, 0.8, 1.8)); const pts = [];
      for (let i = 0; i <= 60; i++) { const f = i / 60; const p = f < 0.5 ? m.clone().lerp(top, f * 2) : top.clone().lerp(V(3.6, 0, -2.5), (f - 0.5) * 2);
        if (f < 0.5) p.y += Math.sin(Math.PI * f * 2) * 0.6; p.x += Math.sin(i * 0.8 + lt * 5) * 0.05; pts.push(p); }
      tube(s, 't1', pts.slice(0, Math.max(3, Math.round(61 * e))), 0.04);
      u.reach('R', m.clone().add(V(0.12, 0.25, 0.1))); u.hand('R', 'gu'); u.arm('L', lt > 1.8 ? 2.4 : 0.5, 0.6, 0.2); u.hand('L', 'pa');
      u.face(lt > 1.8 ? { lid: 0, brow: -0.9, browY: 1, look: [0.4, 0.6], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.4, look: [0.4, 0.4], mouth: 'o', open: 0.3 }); } },
  // 5) 20th: 131 km, reaches Mt. Fuji
  { sc: 'st', say: ['b20'], pre: 0.12, pal: ['#ffd0a8', '#f6efe2', '#4f72c0'], show: [], hud: ['20口目', '131km'], hudColor: YEL,
    cam: { p0: [0.1, 2.2, 7.8], p1: [0.1, 2.15, 7.4], l0: [0.2, 1.7, -1] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_slide', -12], [3.0, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '20口目 [131km]', y: 430, size: 84, border: YEL, sub: '東京→富士山は直線で約100km' }] : []; },
    tags(lt) { const t0 = 2.8; return lt > t0 ? [{ t: t0, text: '東京から富士山まで届く', x: 540, y: 1450, h: 92, bg: CY }] : []; },
    act(lt, s) { const f = s.P.fuji; f.visible = true; f.position.set(1.4, 0, -2.6); f.scale.setScalar(0.8); const u = heroAt(s, -0.55, 0, 1.4, 0.5); const m = mouth(s);
      const e = ease(k(lt, 0.8, 2.4)); const peak = V(1.4, 2.6, -2.6); const pts = [];
      for (let i = 0; i <= 60; i++) { const g = i / 60 * e; const p = m.clone().lerp(peak, g); p.y += Math.sin(Math.PI * g) * 1.6; p.x += Math.sin(i * 0.6 + lt * 4) * 0.04; pts.push(p); }
      tube(s, 't1', pts, 0.035); u.reach('R', m.clone().add(V(0.12, 0.2, 0.1))); u.hand('R', 'gu'); u.arm('L', 1.6, 0.5, 0.5); u.hand('L', 'choki');
      u.face(lt > 2.4 ? { lid: 0.3, brow: 0.6, look: [0.5, 0.3], mouth: 'smile' } : { lid: 0, brow: -0.6, browY: 1, look: [0.6, 0.2], mouth: 'o', open: 0.5 }); } },
  // 6) 32nd: 537,000 km, reaches the moon (mini hero standing on the earth)
  { sc: 'st', say: ['b32'], pre: 0.12, pal: ['#1f2a55', '#2d3a6b', YEL], show: [], hud: ['32口目', '53万km'], hudColor: YEL,
    cam: { p0: [0.2, 2.0, 7.4], p1: [0.2, 2.0, 7.0], l0: [0.2, 1.9, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_swing', -12], [2.4, 'sparkle', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '32口目 [53万km]', y: 430, size: 84, border: YEL, sub: '月までの距離は約38万km' }] : []; },
    tags(lt) { const t0 = 2.1; return lt > t0 ? [{ t: t0, text: '月まで届く', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    act(lt, s) { const E = s.P.earth; E.visible = true; E.position.set(-0.85, 1.0, -0.5); E.scale.setScalar(1.15); E.rotation.set(0.3, lt * 0.3, 0);
      const Mo = s.P.moon; Mo.visible = true; Mo.position.set(1.15, 2.9, -1.2); Mo.scale.setScalar(0.4);
      const st = s.P.stars; st.visible = true; st.userData.items.forEach((d, i) => d.position.set(-4 + (i * 1.37) % 8, 0.3 + (i * 0.71) % 5, -3.5));
      const u = heroAt(s, -0.65, 2.12, -0.3, 0.5, 0.35); const m = mouth(s); const e = ease(k(lt, 0.8, 2.0));
      tube(s, 't1', wavy(m, m.clone().lerp(V(0.92, 2.75, -1.0), e), lt, 0.06, 50, -0.6 * e), 0.02);
      u.reach('R', m.clone().add(V(0.05, 0.08, 0.04))); u.hand('R', 'gu'); u.arm('L', 2.3, 0.6, 0.2); u.hand('L', 'pa'); u.face({ lid: 0, brow: -0.8, browY: 1, look: [0.6, 0.6], mouth: 'o', open: 0.6 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); upFrom(s, lt, 6, 0.3);
      u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) slurping at 1 m/s: 36 hours, from New Year's Eve to Jan 2
  { sc: 'st', say: ['time'], pre: 0.12, pal: ['#c9b8ff', '#f3eeff', '#ff5a4f'], show: [], hud: ['すする時間', '36時間'], hudColor: RED,
    cam: { p0: [0.6, 1.9, 5.6], p1: [0.6, 1.85, 5.2], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_eat', -13], [2.0, 'comic_eat', -13], [3.9, 'comic_shock2', -12], [6.0, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '20口目 [36時間]', y: 430, size: 84, border: RED, sub: '13万m÷秒速1m（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.time + 3.9; return lt > t0 ? [{ t: t0, text: '12/31 → 1/2', x: 540, y: 1330, h: 110, bg: YEL }, { t: t0 + 1.0, text: '年が明けても終わらない', x: 540, y: 1460, h: 80, bg: '#ffffff' }] : []; },
    act(lt, s) { const u = atTable(s, -0.35, 0.15); s.P.b1.visible = false; const m = mouth(s);
      const bb = upFrom(s, lt, 7, 0.8);
      const n = 30 + Math.round(70 * k(lt, 0.5, 7)); const pts = []; for (let i = 0; i <= n; i++) { const a = i * 0.45, r = 0.42 - (i / 100) * 0.25; pts.push(V(1.0 + Math.cos(a) * r, 0.04 + i * 0.006, 0.5 + Math.sin(a) * r * 0.7)); }
      tube(s, 't2', pts, 0.035);
      holdUp(s, u, bb); u.arm('L', 0.6, 0.6, 0.4); u.hand('L', 'pa'); u.body.rotation.x = 0.05 * Math.sin(lt * 8);
      u.face(lt > 3.9 ? { lid: 0.6, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.3 } : { lid: 0.3, brow: 0.2, look: [0.3, 0.3], mouth: 'o', open: 0.3 }); } },
  // 9) the 20th noodle weighs 524 kg = a year of calories
  { sc: 'st', say: ['cal'], pre: 0.12, pal: ['#ffb0a0', '#fff0ea', '#ff5a4f'], show: [], hud: ['重さ', '524kg'], hudColor: RED,
    cam: { p0: [0.2, 2.1, 6.4], p1: [0.2, 2.05, 6.0], l0: [0.2, 1.0, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'giant_fall', -13], [2.6, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1本 [524kg]', y: 430, size: 84, border: RED, sub: '68万kcal÷1日2,000kcal（試算）' }] : []; },
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: 'カロリー ほぼ1年分', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    act(lt, s) { const e = ease(k(lt, 0.7, 1.1)); const pts = []; const n = 160;
      for (let i = 0; i <= n; i++) { const a = i * 0.42, lay = Math.floor(i / 15), r = 0.85 - lay * 0.07; pts.push(V(0.85 + Math.cos(a) * r, 0.08 + i * 0.0068 + 2.2 * (1 - e), -0.3 + Math.sin(a) * r * 0.8)); }
      tube(s, 't2', pts, 0.07);
      const u = heroAt(s, -0.45, 0, 0.9, 0.6); const tug = Math.sin(lt * 18) * 0.015; u.reach('R', V(0.05, 0.55 + tug, 0.75)); u.reach('L', V(-0.02, 0.55 + tug, 0.3)); u.hand('L', 'gu'); u.hand('R', 'gu');
      u.body.rotation.x = 0.12; u.face(lt > 1.1 ? { lid: 0.7, brow: -1, browY: 1, look: [0.3, -0.2], mouth: 'flat' } : { lid: 0, brow: -0.6, browY: 1, look: [0.5, 0.5], mouth: 'o', open: 0.6 }); } },
  // 10) the moon-length noodle takes 17 years
  { sc: 'st', say: ['moon'], pre: 0.12, pal: ['#22305e', '#33447a', YEL], show: [], hud: ['月まで', '17年'], hudColor: RED,
    cam: { p0: [0.3, 1.3, 5.4], p1: [0.3, 1.3, 5.0], l0: [0.4, 1.8, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'comic_eat', -13], [2.2, 'comic_stupid', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'すするのに [17年]', y: 430, size: 80, border: RED, sub: '5.4億m÷秒速1m（試算）' }] : []; },
    stamps: [{ t: 1.6, text: 'ズズズ…', x: 300, y: 1200, rot: -6, color: '#ffffff', size: 60, dur: 1.2 }],
    act(lt, s) { const Mo = s.P.moon; Mo.visible = true; Mo.position.set(1.1, 3.1, -2.5); Mo.scale.setScalar(0.45);
      const st = s.P.stars; st.visible = true; st.userData.items.forEach((d, i) => d.position.set(-4 + (i * 1.37) % 8, 1.8 + (i * 0.71) % 4, -4));
      const u = atTable(s, 0.05, 0.2); s.P.b1.visible = false; const m = mouth(s); const a0 = m.clone().add(V(0.12, -0.08, 0.3)), a1 = m.clone().add(V(0.62, 0.05, 0.42)); tube(s, 't1', [m, a0, ...wavy(a1, V(0.95, 2.95, -2.3), lt, 0.07, 50, -0.4)], 0.03);
      u.reach('R', a1.clone().add(V(-0.06, -0.1, 0))); u.hand('R', 'gu'); u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa'); u.head.rotation.z = 0.15;
      u.face({ lid: 0.75, brow: -1, browY: 1, look: [0.2, -0.2], mouth: 'o', open: 0.25 }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.7, 5.6], p1: [0.05, 1.65, 5.3], l0: [0.1, 1.45, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '食べたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); const b = s.P.b1; b.visible = true;
      const p = facePt(s, 0.0, -0.75, 0.42); b.position.copy(p); u.reach('R', p.clone().add(V(0.17, 0.06, 0))); u.reach('L', p.clone().add(V(-0.17, 0.06, 0))); u.hand('R', 'pa'); u.hand('L', 'pa');
      upFrom(s, lt, 6, 0.5);
      u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[そば]が すするたびに', '[2倍]長くなったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['そば', '×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
