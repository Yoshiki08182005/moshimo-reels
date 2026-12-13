// ep111_nabe2x (pop / arm A2 食べる量が倍々): もしも鍋の具がすくうたびに2倍に増えたら？
// 型は sp_geppu2x / ep104。台本・数字・小道具は自作。
// 前提（試算・仮定）: お玉1杯目 100g、n杯目 = 100g × 2^(n-1)。1人前400g（仮定）。具は水と同じ密度・比熱として計算。
//   5杯目 1.6kg = 4人前 / 10杯目 51.2kg ≒ 大人1人の体重 / 20杯目 52.4t → 高さ＝半径の円柱なら直径5.1m
//   30杯目 53,687t ＞ 日本の人口1億2,321万人（総務省 2025年10月概算）× 400g = 49,284t
//   20杯目を10℃→90℃: 52,429kg × 4.18kJ × 80 ÷ 3600 = 4,870kWh × 31円/kWh（公取協の目安単価）= 15.1万円（ロス無視）
//   1人1日3食×400g = 1.2kg → 52,429kg ÷ 1.2 = 43,691日 = 119.7年
//   1〜20杯目の合計 = 100g×(2^20−1) ＜ 21杯目 100g×2^20
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep111_nabe2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffb37a', '#fff1e4', '#ff5a4f'];
const TOP = 0.7, PR = 0.24, UP = new THREE.Vector3(0, 1, 0);
// ingredient pieces: 白菜, 豆腐, ねぎ, にんじん, しいたけ, 鶏だんご
function piece(i, p, sc = 1) {
  const t = i % 6, s = sc;
  if (t === 0) return sph(0.075 * s, '#e4f3c0', 0, 0, 0, p, 1.3, 0.35, 1);
  if (t === 1) return rbox(0.08 * s, 0.07 * s, 0.08 * s, 0.012 * s, '#fbfbf4', 0, 0, 0, p);
  if (t === 2) { const o = cyl(0.022 * s, 0.022 * s, 0.11 * s, '#7ccf5a', 0, 0, 0, p); o.rotation.z = 1.2; return o; }
  if (t === 3) return cyl(0.04 * s, 0.04 * s, 0.018 * s, '#ff8a3a', 0, 0, 0, p);
  if (t === 4) return sph(0.045 * s, '#7a4a2a', 0, 0, 0, p, 1, 0.5, 1);
  return sph(0.04 * s, '#c9a27a', 0, 0, 0, p);
}
// clay pot (origin = bottom): brown body, cream rim, broth, ingredients on top, two lugs
function nabe(r) {
  const g = G(), h = r * 0.62;
  cyl(r, r * 0.78, h, M('#6b4a35', 0.5), 0, h / 2, 0, g);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.98, r * 0.06, 8, 28), M('#f1e2c4', 0.5)); rim.rotation.x = Math.PI / 2; rim.position.y = h; rim.castShadow = true; g.add(rim);
  cyl(r * 0.94, r * 0.94, h * 0.02, M('#e9b062', 0.3), 0, h * 0.95, 0, g);
  for (const sx of [-1, 1]) rbox(r * 0.25, r * 0.09, r * 0.3, r * 0.04, '#6b4a35', sx * r * 1.05, h * 0.85, 0, g);
  const top = G(); top.position.y = h * 0.97; g.add(top);
  const pos = [[-0.45, -0.3], [0.1, -0.5], [0.45, -0.15], [-0.15, 0.2], [0.35, 0.4], [-0.5, 0.35], [0.05, -0.05], [-0.2, -0.6]];
  pos.forEach(([x, z], i) => { const o = piece(i, top, r / 0.24); o.position.set(x * r, 0.02 * r / 0.24, z * r); });
  return g;
}
// mound of pieces in a unit hemisphere (radius 1) — scale the group to size it
function heap(n) { const g = G(); g.userData.items = [];
  for (let i = 0; i < n; i++) { const a = i * 2.39996, f = Math.sqrt((i + 0.5) / n), r = f * 0.9, y = Math.sqrt(Math.max(0, 1 - r * r)) * 0.75;
    const o = piece(i, g, 6.5); o.position.set(Math.cos(a) * r, y, Math.sin(a) * r); o.rotation.set(i, i * 1.7, i * 0.3); g.userData.items.push(o); }
  return g; }
function ladle() { const g = G(); sph(0.075, M('#cfd6dc', 0.25), 0, 0, 0, g, 1, 0.55, 1); cyl(0.012, 0.012, 0.42, M('#cfd6dc', 0.25), 0, 0.21, 0, g); return g; }
function city() { const g = G(); const C = ['#9fb4d8', '#c7d3e8', '#8aa0c8', '#b9c6de'];
  for (let i = 0; i < 18; i++) { const a = i * 0.9, r = 3.4 + (i % 3) * 0.6, h = 0.4 + (i * 37 % 7) * 0.12;
    rbox(0.35, h, 0.35, 0.03, C[i % 4], Math.cos(a) * r, h / 2, Math.sin(a) * r * 0.5 - 1.2, g); } return g; }
function fire() { const g = G(); g.userData.items = [];
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const o = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 10), M(i % 2 ? '#ff8a3a' : '#ffd23a', 0.4)); o.position.set(Math.cos(a) * 0.9, 0.15, Math.sin(a) * 0.9); g.add(o); g.userData.items.push(o); }
  return g; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  { const g = G(); rbox(1.5, 0.06, 0.8, 0.02, '#e3b877', 0, TOP - 0.03, 0, g); for (const [x, z] of [[-0.65, -0.32], [0.65, -0.32], [-0.65, 0.32], [0.65, 0.32]]) cyl(0.035, 0.035, TOP - 0.06, '#b8844a', x, (TOP - 0.06) / 2, z, g); reg('table', g); }
  reg('pot', nabe(PR)); reg('big', nabe(1)); reg('ladle', ladle());
  reg('heap', heap(16)); reg('heap2', heap(26));
  { const g = G(); cyl(0.09, 0.06, 0.07, M('#c8432e', 0.4), 0, 0.035, 0, g); cyl(0.085, 0.085, 0.005, '#e9b062', 0, 0.068, 0, g); piece(0, g).position.set(0, 0.075, 0); reg('wan', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 14; i++) { const w = G(); cyl(0.09, 0.06, 0.07, M('#c8432e', 0.4), 0, 0.035, 0, w); w.position.y = i * 0.06; g.add(w); g.userData.items.push(w); } reg('wans', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 44; i++) { const o = G(); piece(i, o, 1.4); g.add(o); g.userData.items.push(o); } reg('burst', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 8; i++) g.userData.items.push(sph(0.12, M('#ffffff', 0.9), 0, 0, 0, g)); reg('steam', g); }
  reg('city', city()); reg('fire', fire());
}
const PROPS = ['table', 'pot', 'big', 'ladle', 'heap', 'heap2', 'wan', 'wans', 'burst', 'steam', 'city', 'fire'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const pop = (lt, t0, s0, s1, d = 0.28) => { if (lt < t0) return s0; const e = k(lt, t0, t0 + d); const o = Math.sin(Math.PI * k(lt, t0 + d, t0 + d + 0.3)) * 0.08; return s0 + (s1 - s0) * (ease(e) + o * (e >= 1)); };
// ladle: cup at c, handle toward hand h; hero's right hand grips the handle end
function holdLadle(s, u, c, h, side = 'R') { const L = s.P.ladle; L.visible = true; L.position.copy(c); const d = h.clone().sub(c); L.scale.set(1, d.length() / 0.42, 1);
  L.quaternion.setFromUnitVectors(UP, d.normalize()); u.reach(side, h); u.hand(side, 'gu'); }
// hero behind the table with the pot
function atTable(s, x = 0, ry = 0) { const t = s.P.table; t.visible = true; t.position.set(x, 0, 0.25); const p = s.P.pot; p.visible = true; p.position.set(x + 0.1, TOP, 0.38);
  return heroAt(s, x, 0, -0.3, ry); }
const potTop = (s) => s.P.pot.position.clone().add(V(0, PR * 0.62, 0));
function scoop(s, u, lt, dip = 0) { const c = potTop(s).add(V(0.02, 0.04 + dip, 0.02)); holdLadle(s, u, c, c.clone().add(V(0.12, 0.3, -0.05))); }
function heapAt(s, name, p, r) { const h = s.P[name]; h.visible = true; h.position.copy(p); h.scale.setScalar(r); return h; }
function steam(s, lt, o, sc = 1) { const g = s.P.steam; g.visible = true;
  g.userData.items.forEach((d, i) => { const f = (lt * 0.5 + i / 8) % 1; d.position.set(o.x + Math.sin(i * 2.1 + f * 3) * 0.12 * sc, o.y + f * 0.7 * sc, o.z + Math.cos(i * 1.3) * 0.08 * sc); d.scale.setScalar(0.12 * (0.4 + f) * sc * 0.5); }); }
function burst(s, lt, t0, o, power = 1) { const g = s.P.burst; const u = lt - t0; g.visible = u > 0 && u < 2.0;
  g.userData.items.forEach((d, i) => { const a = i * 2.39996, sp = (0.5 + (i % 5) * 0.25) * power, vy = (3.2 + (i % 4) * 0.7) * power;
    d.position.set(o.x + Math.cos(a) * sp * u, o.y + vy * u - 4.9 * u * u, o.z + Math.sin(a) * sp * u * 0.6 + 0.25); d.rotation.set(u * 6 + i, u * 4, 0); d.visible = d.position.y > 0; }); }
function friendFly(s, lt, t0, x0 = 1.3) { const w = s.hero2; w.visible = true; const fe2 = k(lt, t0 + 0.12, t0 + 1.0); const v = w.userData;
  w.position.set(x0 + 1.6 * fe2, 9 * fe2 * fe2 + 2.5 * fe2, 0.6); w.rotation.set(0, -0.5, fe2 * 6);
  v.arm('L', lt > t0 ? 2.6 : 0.3, 0.5, 0.3); v.arm('R', lt > t0 ? 2.6 : 0.3, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
  v.face(lt > t0 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.5], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.3, look: [-0.6, -0.2], mouth: 'smile' }); }

const plan = [
  // 0) cold open: one scoop -> the pot erupts, friend blasted to the sky -> push in: holding a heaping ladle "…いただきます♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.4, 2.6, 8.2], p1: [-0.35, 1.35, 3.3], l0: [0.4, 2.0, 0], l1: [-0.4, 1.25, 0], hold: 1.3, dur: 1.3 },
    shake: [[0.15, 0.07, 0.5]], lines: [[0.15, 0.7]],
    sfx: [[0.0, 'comic_eat', -12], [0.13, 'impact_doon', -10], [0.18, 'comic_boyon', -10], [0.45, 'whoosh_gust', -13], [2.2, 'comic_pico', -11]],
    stamps: [{ t: 0.12, text: 'ドバーッ!!', x: 540, y: 1300, rot: -6, color: YEL, size: 96, dur: 1.0 },
      { t: 0.7, text: 'ひゅ〜ん', x: 800, y: 520, rot: 8, color: '#ffffff', size: 60, dur: 0.8 },
      { t: 2.15, text: '…いただきます♪', x: 540, y: 1330, rot: -4, color: '#ffffff', size: 58, dur: 0.85 }],
    act(lt, s) { const u = atTable(s, -0.45, 0.15); const t0 = 0.15;
      if (lt < t0) { scoop(s, u, lt); u.arm('L', 0.6, 0.4, 0.6); u.hand('L', 'pa'); u.face({ lid: 0.4, brow: 0.4, look: [0.3, -0.4], mouth: 'smile' }); }
      else if (lt < 1.6) { burst(s, lt, t0, potTop(s), 1.1); heapAt(s, 'heap2', potTop(s).add(V(0, -0.02, 0)), 0.3 * pop(lt, t0, 0.2, 1.0, 0.3));
        u.arm('L', 1.3, 0.7, 0.4); u.arm('R', 1.3, 0.7, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.x = -0.1;
        u.face({ lid: 0, brow: -1, browY: 1, look: [0.5, 0.6], mouth: 'o', open: 0.6 }); }
      else { heapAt(s, 'heap2', potTop(s).add(V(0, -0.02, 0)), 0.3); const c = facePt(s, 0.22, -0.42, 0.42); holdLadle(s, u, c, c.clone().add(V(0.1, -0.18, 0.05)));
        heapAt(s, 'heap', c.clone().add(V(0, 0.02, 0)), 0.1);
        u.arm('L', 0.5, 0.5, 0.3); u.hand('L', 'pa');
        u.face({ lid: lt > 2.1 ? 0.75 : 0.3, brow: 0.6, look: [0, 0], mouth: 'smile' }); u.head.rotation.z = 0.12 * ease(k(lt, 2.0, 2.4)); }
      friendFly(s, lt, t0 + 0.1); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf8a', '#fff4e2', '#3f6fd8'], show: [],
    cam: { p0: [0.1, 1.55, 4.6], p1: [0.1, 1.5, 4.3], l0: [0.0, 1.25, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 76, dur: 1.0 }],
    act(lt, s) { const u = atTable(s, 0, 0); scoop(s, u, lt, 0.03 * Math.sin(lt * 4));
      u.arm('L', lt > 2.2 ? 2.4 : 0.6, 0.5, 0.4); u.hand('L', 'pa');
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.6, look: [0.3, -0.4], mouth: 'smile' }); } },
  // 2) 1st scoop: 100 g = one bowl
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe28a', '#fff9e0', '#ff8a3a'], show: [], hud: ['鍋の具', '100g'],
    cam: { p0: [0.4, 1.45, 3.9], p1: [0.35, 1.42, 3.6], l0: [0.05, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1杯目 [100g]', y: 450, size: 84, border: CY, sub: 'お玉1杯100g・1人前400gは仮定（試算）' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: 'お椀1杯', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = atTable(s, 0, -0.1); const w = s.P.wan; w.visible = true; const p = facePt(s, -0.2, -0.72, 0.42); w.position.copy(p);
      u.reach('L', p.clone().add(V(-0.08, 0.04, 0))); u.hand('L', 'pa');
      const c = p.clone().add(V(0.12, 0.14 - 0.06 * ease(k(lt, 0.6, 1.1)), 0)); holdLadle(s, u, c, c.clone().add(V(0.15, 0.2, -0.05)));
     
      u.face(lt > 1.2 ? { lid: 0.7, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.3, brow: 0.3, look: [-0.3, -0.5], mouth: 'o', open: 0.3 }); } },
  // 3) 5th: 1.6 kg = the whole pot for four (friend across the table)
  { sc: 'st', say: ['b5'], pre: 0.12, pal: ['#b8e6a0', '#f2fbe9', '#ff8a3a'], show: [], hud: ['5杯目', '1.6kg'], hudColor: YEL, hero2: true,
    cam: { p0: [0.1, 1.8, 5.8], p1: [0.1, 1.75, 5.4], l0: [0.1, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_boyon', -11], [2.4, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '5杯目 [1.6kg]', y: 450, size: 84, border: YEL, sub: '100g×2×2×2×2（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: '4人前の鍋まるごと', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.0, text: 'ドサッ', x: 560, y: 1200, rot: 6, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { const u = atTable(s, -0.55, 0.3); s.P.pot.position.set(0.0, TOP, 0.35); const w = s.hero2; w.visible = true; w.position.set(0.85, 0, -0.1); w.rotation.set(0, -0.5, 0); const v = w.userData;
      const e = pop(lt, 1.0, 0.3, 1.0); const c = potTop(s).add(V(-0.12, 0.05 + 0.1 * e, 0.05));
      holdLadle(s, u, c, c.clone().add(V(-0.2, 0.25, -0.05))); heapAt(s, 'heap', c.clone().add(V(0, 0.02, 0)), 0.22 * e);
      u.arm('L', 0.9, 0.6, 0.4); u.hand('L', 'pa'); v.arm('L', 1.0, 0.6, 0.3); v.arm('R', 1.0, 0.6, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face(lt > 1.0 ? { lid: 0, brow: -1, browY: 1, look: [-0.5, -0.2], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.3, look: [-0.5, -0.2], mouth: 'smile' });
      u.face(lt > 1.0 ? { lid: 0, brow: -0.8, browY: 1, look: [0.5, -0.2], mouth: 'o', open: 0.4 } : { lid: 0.4, brow: 0.4, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 4) 10th: 51 kg on one ladle = one adult's weight
  { sc: 'st', say: ['b10'], pre: 0.12, pal: ['#9fd4ff', '#e8f4ff', '#ff8a3a'], show: [], hud: ['10杯目', '51kg'], hudColor: YEL, hero2: true,
    cam: { p0: [0.2, 1.7, 5.6], p1: [0.2, 1.65, 5.2], l0: [0.1, 1.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'giant_fall', -13], [2.8, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '10杯目 [51kg]', y: 430, size: 84, border: YEL, sub: '100g×2の9乗（試算）' }] : []; },
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: 'お玉1杯 ＝ 大人1人の重さ', x: 540, y: 1450, h: 90, bg: CY }] : []; },
    act(lt, s) { const u = heroAt(s, -0.6, 0, 0.2, 0.35); const c = V(0.2, 0.82 + 0.03 * Math.sin(lt * 14), 0.6); heapAt(s, 'heap2', c.clone(), pop(lt, 0.8, 0.12, 0.42, 0.35));
      const L = s.P.ladle; holdLadle(s, u, c, V(-0.3, 1.1, 0.45)); u.reach('L', V(-0.2, 1.05, 0.5)); u.hand('L', 'gu'); u.body.rotation.x = 0.18;
      const w = s.hero2; w.visible = true; w.position.set(1.05, 0, -0.1); w.rotation.set(0, -0.6, 0); const v = w.userData; v.arm('R', 1.4, 0.3, 0.1); v.hand('R', 'choki'); v.arm('L', 0.3, 0.4, 0.2);
      v.face({ lid: 0.2, brow: 0.2, look: [-0.5, -0.4], mouth: 'o', open: 0.5 });
      u.face(lt > 0.9 ? { lid: 0.15, brow: -1, browY: 1, look: [0.4, -0.3], mouth: 'o', open: 0.5 } : { lid: 0.3, brow: 0.3, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 5) 20th: 52 t, the pot is 5 m across
  { sc: 'st', say: ['b20'], pre: 0.12, pal: ['#ffd0a8', '#f6efe2', '#4f72c0'], show: [], hud: ['20杯目', '52t'], hudColor: YEL,
    cam: { p0: [0.6, 2.4, 9.6], p1: [0.6, 2.3, 9.0], l0: [0.2, 1.6, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'giant_step', -11], [2.8, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '20杯目 [52トン]', y: 430, size: 84, border: YEL, sub: '水と同じ重さとして（試算）' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: '鍋の直径 5m', x: 540, y: 1450, h: 104, bg: YEL }] : []; },
    act(lt, s) { const b = s.P.big; b.visible = true; const sc = pop(lt, 0.8, 1.2, 2.5, 0.4); b.position.set(0.9, 0, -1.8); b.scale.setScalar(sc);
      steam(s, lt, V(0.9, 1.6 * sc / 2.5, -1.8), 4);
      const u = heroAt(s, -0.6, 0, 1.9, 0.45); u.arm('L', 2.4, 0.6, 0.2); u.arm('R', 2.4, 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 0.9 ? { lid: 0, brow: -0.9, browY: 1, look: [0.5, 0.6], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.3, look: [0.3, 0.3], mouth: 'smile' }); } },
  // 6) 30th: 54,000 t, the whole country is full
  { sc: 'st', say: ['b30'], pre: 0.12, pal: ['#a8e0ff', '#eaf7ff', YEL], show: [], hud: ['30杯目', '5万t'], hudColor: YEL, hero2: true,
    cam: { p0: [0.2, 3.0, 11.0], p1: [0.2, 2.9, 10.3], l0: [0.2, 1.9, -1] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'impact_doon', -12], [2.9, 'sparkle', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '30杯目 [5万トン]超え', y: 430, size: 80, border: YEL, sub: '1億2,321万人×400g＝4.9万トン' }] : []; },
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: '日本の全員が満腹', x: 540, y: 1450, h: 104, bg: CY }] : []; },
    act(lt, s) { s.P.city.visible = true; const b = s.P.big; b.visible = true; b.position.set(0.3, 0, -2.6); b.scale.setScalar(pop(lt, 0.8, 2.0, 3.2, 0.4));
      heapAt(s, 'heap2', V(0.3, 1.95, -2.6), pop(lt, 0.8, 0.5, 2.6, 0.4)); steam(s, lt, V(0.3, 3.4, -2.6), 4);
      const u = heroAt(s, -0.75, 0, 1.6, 0.3); const w = s.hero2; w.visible = true; w.position.set(0.75, 0, 1.5); w.rotation.set(0, -0.3, 0); const v = w.userData;
      for (const [x, q] of [[u, 1], [v, -1]]) { x.arm('L', 1.2, 0.3, 0.2); x.arm('R', 1.2, 0.3, 0.2); x.hand('L', 'pa'); x.hand('R', 'pa'); }
      u.body.rotation.x = -0.05; u.face({ lid: 0.6, brow: 0.6, look: [0, 0], mouth: 'smile' }); v.face({ lid: 0.6, brow: 0.6, look: [0, 0], mouth: 'smile' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); const c = facePt(s, 0.35, -0.65, 0.35); holdLadle(s, u, c, c.clone().add(V(-0.05, 0.12, 0.05))); heapAt(s, 'heap', c, 0.12);
      u.arm('L', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) heating the 20th: electricity 150,000 yen
  { sc: 'st', say: ['heat'], pre: 0.12, pal: ['#ffb0a0', '#fff0ea', '#ff5a4f'], show: [], hud: ['電気代', '15万円'], hudColor: RED,
    cam: { p0: [0.5, 2.0, 7.4], p1: [0.5, 1.95, 7.0], l0: [0.2, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'coin_toss', -12], [2.2, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '煮るだけで [15万円]', y: 430, size: 80, border: RED, sub: '10→90℃ 4,870kWh×31円（試算）' }] : []; },
    act(lt, s) { const b = s.P.big; b.visible = true; b.position.set(0.7, 0.3, -1.4); b.scale.setScalar(2.0); const f = s.P.fire; f.visible = true; f.position.set(0.7, 0, -1.4); f.scale.setScalar(1.4);
      f.userData.items.forEach((o, i) => { o.scale.set(1, 0.8 + 0.35 * Math.abs(Math.sin(lt * 7 + i)), 1); }); steam(s, lt, V(0.7, 1.6, -1.4), 3);
      const u = heroAt(s, -0.55, 0, 1.9, 0.4); u.arm('L', 1.5, 0.2, 1.4); u.arm('R', 1.5, 0.2, 1.4); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 2.2 ? { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: -0.6, browY: 1, look: [0.5, 0.2], mouth: 'flat' }); } },
  // 9) eating it alone 3 meals a day: 120 years
  { sc: 'st', say: ['eat'], pre: 0.12, pal: ['#c9b8ff', '#f3eeff', '#ff5a4f'], show: [], hud: ['食べきるまで', '120年'], hudColor: RED,
    cam: { p0: [0.5, 1.7, 4.8], p1: [0.5, 1.65, 4.4], l0: [0.15, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_eat', -13], [1.8, 'comic_eat', -13], [3.0, 'comic_stupid', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '食べきるのに [120年]', y: 430, size: 80, border: RED, sub: '52トン÷1日1.2kg（試算）' }] : []; },
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: '毎日3食 鍋', x: 540, y: 1450, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = atTable(s, -0.2, 0.1); s.P.pot.visible = false; const W = s.P.wans; W.visible = true; W.position.set(0.45, TOP, 0.3);
      const n = 3 + Math.floor(11 * k(lt, 0.4, 3.5)); W.userData.items.forEach((o, i) => { o.visible = i < n; });
      const w = s.P.wan; w.visible = true; const p = facePt(s, -0.12, -0.7, 0.42); w.position.copy(p); u.reach('L', p.clone().add(V(-0.08, 0.04, 0))); u.hand('L', 'pa');
      u.reach('R', facePt(s, 0.06, -0.25, 0.36)); u.hand('R', 'gu'); u.body.rotation.x = 0.04 * Math.sin(lt * 8);
      u.face(lt > 2.6 ? { lid: 0.7, brow: -1, browY: 1, look: [0, -0.2], mouth: 'o', open: 0.3 } : { lid: 0.4, brow: -0.2, look: [0.2, -0.3], mouth: 'o', open: 0.4 }); } },
  // 10) the next scoop is more than everything before -> no stopping
  { sc: 'st', say: ['more'], pre: 0.12, pal: ['#ffd36b', '#fff6dc', '#ff5a4f'], show: [], hud: ['21杯目', '105t'], hudColor: RED, hero2: true,
    cam: { p0: [0.3, 2.2, 7.6], p1: [0.3, 2.1, 7.0], l0: [0.2, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_boyon', -11], [3.2, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '次の1杯 ＞ [それまで全部]', y: 430, size: 74, border: RED, sub: '1〜20杯目の合計＜21杯目（試算）' }] : []; },
    tags(lt) { const t0 = 3.2; return lt > t0 ? [{ t: t0, text: 'やめどきがない', x: 540, y: 1450, h: 104, bg: YEL }] : []; },
    stamps: [{ t: 1.6, text: 'まだ増える!?', x: 760, y: 1180, rot: 7, color: RED, size: 62, dur: 1.2 }],
    act(lt, s) { const u = atTable(s, -0.9, 0.35); s.P.pot.position.set(-0.75, TOP, 0.38); const e = pop(lt, 1.5, 0.25, 1.2, 0.5);
      const c = potTop(s).add(V(0.15, 0.12, 0.05)); holdLadle(s, u, c, c.clone().add(V(-0.1, 0.25, -0.05))); heapAt(s, 'heap2', c.clone().add(V(0.3 * e, 0.02, 0)), 0.3 * e);
      const w = s.hero2; w.visible = true; w.position.set(1.15, 0, -0.1); w.rotation.set(0, -0.5, 0); const v = w.userData; v.arm('L', 1.3, 0.5, 1.2); v.arm('R', 1.3, 0.5, 1.2); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face({ lid: 0, brow: -1, browY: 1, look: [-0.5, 0], mouth: 'o', open: 0.9 });
      u.arm('L', 1.2, 0.6, 0.3); u.hand('L', 'pa'); u.face(lt > 1.6 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0.2], mouth: 'o', open: 0.7 } : { lid: 0.4, brow: 0.3, look: [0.3, -0.3], mouth: 'smile' }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.7, 5.6], p1: [0.05, 1.65, 5.3], l0: [0.1, 1.45, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '食べたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); const w = s.P.wan; w.visible = true;
      const p = facePt(s, 0.0, -0.75, 0.42); w.position.copy(p); w.scale.setScalar(1.6); u.reach('R', p.clone().add(V(0.16, 0.06, 0))); u.reach('L', p.clone().add(V(-0.16, 0.06, 0))); u.hand('R', 'pa'); u.hand('L', 'pa');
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
  pop: true, title: ['もしも[鍋の具]が すくうたびに', '[2倍]に増えたら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['鍋の具', '×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
