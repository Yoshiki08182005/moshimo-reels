// ep122_mochi_nobiru2x (pop / arm A2 食べる・飲む量が倍々): もしもお雑煮のもちが ひと口ごとに2倍のびたら？
// 型は sp_geppu2x / ep121。台本・数字・小道具は自作。年末年始に全員が食べる“お雑煮のもち”を入り口に。
// 前提（試算）: 1口目にのびる長さ10cm・ひと口のもち10g＝体積8cm³（いずれも仮定）。n口目の長さ＝10cm×2^(n-1)
//   5口目 1.6m / 13口目 409.6m > 東京タワー333m / 17口目 6,553m > 富士山3,776m（国土地理院）/ 30口目 53,687km > 地球1周 約4万km
//   太さ（体積一定）d＝√(4V/πL): 17口目 0.039mm（髪の毛 約0.08mm＝仮定の目安）
//   カロリー 10g×223kcal/100g（切りもち・食品成分表八訂）＝22kcal（長さが変わっても同じ）
//   すする速さ 秒速1m（仮定）→ 30口目 53,687km ÷ 1m/s ＝ 621日 ≈ 1年8か月
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep122_mochi_nobiru2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffd0c4', '#fff6ee', '#e2463c'];
const MOCHI = M('#fffaf0', 0.45), BOWL = M('#d8343a', 0.4), BOWLB = M('#2a1a1a', 0.5), SOUP = M('#e8c48a', 0.3), MITSUBA = M('#3fae4a', 0.6),
  NARUTO = M('#ffffff', 0.5), PINK = M('#ff8fb0', 0.5), STICK = M('#a8743e', 0.5);

function bowl() { const g = G(); cyl(0.17, 0.11, 0.13, BOWL, 0, 0.075, 0, g); cyl(0.1, 0.1, 0.02, BOWLB, 0, 0.01, 0, g);
  cyl(0.155, 0.155, 0.01, SOUP, 0, 0.13, 0, g); rbox(0.11, 0.04, 0.08, 0.02, MOCHI, -0.03, 0.145, 0.0, g);
  sph(0.025, MITSUBA, 0.07, 0.14, 0.05, g, 1.6, 0.4, 1); const n = cyl(0.035, 0.035, 0.012, NARUTO, 0.06, 0.14, -0.06, g); cyl(0.015, 0.015, 0.014, PINK, 0.06, 0.14, -0.06, g); return g; }
const unitCyl = (m, n = 1) => { const g = G(); for (let i = 0; i < n; i++) cyl(1, 1, 1, m, 0, 0, 0, g); return g; };
function tower() { const g = G(); const R = M('#e8482f', 0.5), W = M('#ffffff', 0.5);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; const l = cyl(0.03, 0.05, 1.0, i % 2 ? R : R, Math.cos(a) * 0.17, 0.5, Math.sin(a) * 0.17, g); l.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); }
  cyl(0.09, 0.2, 0.6, R, 0, 1.25, 0, g); rbox(0.32, 0.06, 0.32, 0.02, W, 0, 1.0, 0, g); rbox(0.2, 0.05, 0.2, 0.02, W, 0, 1.55, 0, g);
  cyl(0.015, 0.06, 0.5, W, 0, 1.8, 0, g); return g; } // height ~2.05
function fuji() { const g = G(); cyl(0.12, 1.0, 0.8, M('#4a6fb5', 0.7), 0, 0.4, 0, g); cyl(0.12, 0.34, 0.27, M('#ffffff', 0.6), 0, 0.665, 0, g); return g; } // height 0.8
function earth() { const g = G(); sph(1, M('#3f8fd8', 0.5), 0, 0, 0, g);
  for (const [x, y, z, s] of [[0.5, 0.4, 0.6, 0.45], [-0.6, 0.1, 0.65, 0.4], [0.1, -0.5, 0.8, 0.35], [-0.2, 0.7, -0.5, 0.4], [0.7, -0.2, -0.5, 0.4]]) {
    const p = V(x, y, z).normalize().multiplyScalar(0.93); const c = sph(s, M('#3fae4a', 0.6), p.x, p.y, p.z, g, 1, 1, 0.35); c.lookAt(p.clone().multiplyScalar(2)); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.035, 10, 90), MOCHI); ring.castShadow = true; g.add(ring); g.userData.ring = ring; return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('m_bowl', bowl()); reg('m_str', unitCyl(MOCHI)); reg('m_str2', unitCyl(MOCHI)); reg('m_hair', unitCyl(M('#2a1d16', 0.6)));
  reg('m_ch1', unitCyl(STICK)); reg('m_ch2', unitCyl(STICK)); reg('m_bite', (() => { const g = G(); rbox(0.09, 0.05, 0.06, 0.02, MOCHI, 0, 0, 0, g); return g; })());
  reg('m_tower', tower()); reg('m_fuji', fuji()); reg('m_earth', earth());
  reg('clk', (() => { const g = G(); const f = cyl(0.42, 0.42, 0.08, '#ffffff', 0, 0, 0, g); f.rotation.x = Math.PI / 2; const r = cyl(0.46, 0.46, 0.06, '#3f8fd8', 0, 0, -0.02, g); r.rotation.x = Math.PI / 2;
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; sph(0.025, '#2c3b6b', Math.sin(a) * 0.34, Math.cos(a) * 0.34, 0.05, g); }
    const hh = G(); rbox(0.05, 0.22, 0.02, 0.01, '#2c3b6b', 0, 0.1, 0, hh); hh.position.z = 0.06; g.add(hh);
    const mh = G(); rbox(0.03, 0.32, 0.02, 0.01, '#e2463c', 0, 0.15, 0, mh); mh.position.z = 0.07; g.add(mh); g.userData.hh = hh; g.userData.mh = mh; return g; })());
  // calendar pages flying
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) { const b = G(); rbox(0.3, 0.36, 0.01, 0.01, '#ffffff', 0, 0, 0, b); rbox(0.3, 0.08, 0.012, 0.01, '#e2463c', 0, 0.14, 0, b); g.add(b); g.userData.items.push(b); } reg('m_cal', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) g.userData.items.push(sph(0.16, M('#ffffff', 0.9), 0, 0, 0, g)); reg('m_dust', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const mouth = (s, w = s.hero) => facePt(s, 0, -0.2, 0.38, w);
// stretch a unit cylinder between a and b
function link(o, a, b, r) { o.visible = true; const d = b.clone().sub(a); const len = Math.max(d.length(), 1e-3); o.position.copy(a).add(b).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); o.scale.set(r, len, r); return o; }
// mochi strand from the mouth to p (sags a little in the middle)
function strand(s, a, b, r = 0.022, sag = 0.06) { const m = a.clone().add(b).multiplyScalar(0.5); m.y -= sag; link(s.P.m_str, a, m, r); link(s.P.m_str2, m, b, r); }
function bowlAt(s, p, sc = 1) { const b = s.P.m_bowl; b.visible = true; b.scale.setScalar(sc); b.position.set(p.x, p.y - 0.07 * sc, p.z); return b; }
// hero eats: bowl in L hand, chopsticks in R hand holding mochi at the mouth
function eat(s, u, { bowlP = null, stretch = true, tipOff = V(0.12, -0.1, 0.12) } = {}) {
  const m = mouth(s); const bp = bowlP || facePt(s, -0.2, -0.72, 0.42);
  u.reach('L', bp); u.hand('L', 'pa'); bowlAt(s, bp);
  const tip = m.clone().add(tipOff.clone().applyEuler(s.hero.rotation)); u.reach('R', tip.clone().add(V(0.05, -0.12, 0))); u.hand('R', 'gu');
  const hp = u.handPos('R'); link(s.P.m_ch1, hp, tip.clone().add(V(-0.01, 0, 0)), 0.008); link(s.P.m_ch2, hp.clone().add(V(0.02, 0, 0)), tip.clone().add(V(0.01, 0.02, 0)), 0.008);
  const bt = s.P.m_bite; bt.visible = true; bt.position.copy(tip); bt.scale.setScalar(0.9);
  if (stretch) strand(s, tip, bp.clone().add(V(0, 0.08, 0)), 0.018, 0.04);
  return { m, bp, tip }; }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0, dir = V(0, 0, 0.6), sz = 0.16) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + (Math.cos(a) * 1.1 * sp + dir.x) * e, o.y + (1.2 * e - 0.6 * e * e) * sp + 0.1, o.z + (Math.sin(a) * 0.8 * sp + dir.z) * e);
    it.scale.setScalar(sz * (0.6 + e * 1.4)); }); }

// cold-open event (replayed in "b13"): friend holds the bowl to the hero's mouth -> the mochi stretches and launches friend + bowl into the sky
function mochiBoom(lt, s, t0) {
  const u = heroAt(s, -0.55, 0, 0.6, 0.35);
  const m = mouth(s);
  const fe = k(lt, t0, t0 + 1.8); const fl = V(1.2 * fe, 14 * fe * fe + 2.5 * fe, -2.5 * fe);
  const b0 = m.clone().add(V(0.42, -0.22, 0.05)); const bp = b0.clone().add(fl);
  const w = s.hero2; w.visible = true; const v = w.userData; w.position.set(0.55 + fl.x, fl.y, 0.45 + fl.z); w.rotation.set(0, -0.6, lt > t0 ? -0.25 * fe : 0);
  bowlAt(s, bp); v.reach('L', bp.clone().add(V(-0.12, 0, 0))); v.reach('R', bp.clone().add(V(0.12, 0, 0))); v.hand('L', 'pa'); v.hand('R', 'pa');
  const scared = lt > t0;
  v.face(scared ? { lid: 0, brow: -1, browY: 1, look: [-0.3, -0.5], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.3, look: [-0.5, 0], mouth: 'smile' });
  // strand: mouth -> bowl
  strand(s, m, bp.clone().add(V(0, 0.08, 0)), 0.03, lt > t0 ? 0 : 0.03);
  if (lt < t0) { u.arm('L', 0.4, 0.3, 0.2); u.arm('R', 0.4, 0.3, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.6, brow: 0.4, look: [0.5, -0.3], mouth: 'o', open: 0.3 }); }
  else { u.arm('L', 0.6, 1.2, 0.3); u.arm('R', 0.6, 1.2, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.x = -0.35 * ease(k(lt, t0, t0 + 0.3));
    u.face({ lid: 0, brow: -1, browY: 1, look: [0.3, 0.9], mouth: 'o', open: 0.4 }); }
  burstItems(s.P.m_dust, lt, t0 + 0.02, b0.clone().add(V(0, -0.2, 0)), 0.8, 0.8, V(0.3, -0.2, -0.6), 0.08);
  return { u, m };
}

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.6, 2.6, 8.5], p1: [-0.3, 1.5, 3.4], l0: [0.4, 2.8, -0.5], l1: [-0.5, 1.4, 0.6], hold: 1.5, dur: 2.2 },
    shake: [[0.2, 0.07, 0.5], [0.6, 0.05, 0.4]], lines: [[0.2, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -13], [0.2, 'comic_boyon', -9], [0.22, 'impact_doon', -11], [0.5, 'whoosh_gust', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.2, text: 'ビヨーーン!!', x: 330, y: 1300, rot: -6, color: YEL, size: 88, dur: 0.8 },
      { t: 0.7, text: 'ヒューン!', x: 780, y: 600, rot: 8, color: '#ffffff', size: 72, dur: 0.8 },
      { t: 2.2, text: '…よくのびる♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 58, dur: 0.8 }],
    act(lt, s) { const { u } = mochiBoom(lt, s, 0.2);
      if (lt > 1.6) { u.head.rotation.x = -0.1; u.arm('R', 1.5, 0.6, 0.8); u.hand('R', 'choki'); u.arm('L', 0.5, 0.4, 0.3);
        u.face({ lid: 0.65, brow: 0.7, look: [0, 0], mouth: 'smile' }); u.head.rotation.z = 0.12 * ease(k(lt, 2.0, 2.4)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffd0c4', '#fff6ee', '#e2463c'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.4, 'comic_boyon', -12]],
    stamps: [{ t: 2.4, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); eat(s, u, { stretch: lt > 2.4 });
      u.face(lt > 2.4 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, -0.3], mouth: 'o', open: 0.4 } : { lid: 0.5, brow: 0.6, look: [0.3, -0.3], mouth: 'smile' }); } },
  // 3) 5th bite: 1.6 m
  { sc: 'st', say: ['b5'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff5a8a'], show: [], hud: ['もち', '1.6m'], hero2: true,
    cam: { p0: [0.0, 1.5, 6.2], p1: [0.0, 1.45, 5.9], l0: [0.0, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'comic_boyon', -13], [2.2, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '5口目 [1.6m]', y: 450, size: 84, border: CY, sub: '10cm×2×2×2×2（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b5 + 1.8; return lt > t0 ? [{ t: t0, text: 'もう身長と同じ', x: 540, y: 1450, h: 100, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.95, 0, 0.3, 0.5); const m = mouth(s);
      u.arm('L', 0.5, 0.3, 0.2); u.arm('R', 0.5, 0.3, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      const w = s.hero2; w.visible = true; const v = w.userData; const x = 0.15 + 0.8 * ease(k(lt, 0.4, 1.6)); w.position.set(x, 0, 0.3); w.rotation.set(0, -0.5, 0);
      const bp = V(x - 0.25, 0.95, 0.65); bowlAt(s, bp); v.reach('L', bp.clone().add(V(-0.12, 0, 0))); v.reach('R', bp.clone().add(V(0.12, 0, 0))); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face({ lid: 0.2, brow: -0.5, browY: 1, look: [-0.5, 0.1], mouth: 'o', open: 0.5 });
      strand(s, m, bp.clone().add(V(0, 0.08, 0)), 0.022, 0.12);
      u.face({ lid: 0.1, brow: -0.6, browY: 1, look: [0.6, -0.2], mouth: 'o', open: 0.3 }); } },
  // 4) 13th bite: 410 m > Tokyo Tower (replay of the cold open)
  { sc: 'st', say: ['b13'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#e2463c'], show: [], hud: ['もち', '410m'], hero2: true,
    cam: { p0: [0.1, 2.4, 8.6], p1: [0.1, 2.35, 8.1], l0: [0.0, 2.2, -1.0] },
    shake: [[0.65, 0.05, 0.5]], lines: [[0.6, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.6, 'comic_boyon', -11], [0.65, 'whoosh_gust', -12], [2.4, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '13口目 [410m]', y: 450, size: 84, border: CY, sub: '10cm×2の12乗（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b13 + 2.2; return lt > t0 ? [{ t: t0, text: '東京タワー超え', x: 540, y: 1180, h: 100, bg: YEL }] : []; },
    note: '東京タワー 333m（日本電波塔）',
    act(lt, s) { const t = s.P.m_tower; t.visible = true; t.position.set(1.05, 0, -1.9); t.scale.setScalar(1.45); mochiBoom(lt, s, 0.6); } },
  // 5) 17th bite: 6.5 km > Mt Fuji
  { sc: 'st', say: ['b17'], pre: 0.12, pal: ['#ffd27a', '#fff6e0', '#3f8fd8'], show: [], hud: ['もち', '6.5km'], hudColor: YEL,
    cam: { p0: [0.2, 1.9, 7.2], p1: [0.2, 1.85, 6.7], l0: [0.3, 2.0, -1.5] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_slide', -13], [2.2, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '17口目 [6.5km]', y: 450, size: 84, border: YEL, sub: '10cm×2の16乗（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b17 + 2.0; return lt > t0 ? [{ t: t0, text: '富士山より長い', x: 540, y: 1180, h: 100, bg: YEL }] : []; },
    note: '富士山 3,776m（国土地理院）',
    act(lt, s) { const f = s.P.m_fuji; f.visible = true; f.position.set(1.4, 0, -2.3); f.scale.setScalar(2.7);
      const u = heroAt(s, -0.5, 0, 1.3, 0.3); const m = mouth(s); const e = ease(k(lt, 0.4, 2.0));
      const end = V(-0.1 + 1.5 * e, 1.6 + 0.9 * e, 0.6 - 2.9 * e); strand(s, m, end, 0.025, 0);
      const bt = s.P.m_bowl; bowlAt(s, end.clone().add(V(0, -0.08, 0)), 1.5);
      u.arm('L', 2.4, 0.6, 0.3); u.arm('R', 0.6, 0.6, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.x = -0.2;
      u.face({ lid: 0, brow: -1, browY: 1, look: [0.4, 0.8], mouth: 'o', open: 0.4 }); } },
  // 6) 30th bite: around the Earth
  { sc: 'st', say: ['b30'], pre: 0.12, pal: ['#1f2a55', '#2c3a70', '#ffd23a'], show: [], hud: ['もち', '5.4万km'], hudColor: YEL,
    cam: { p0: [0.2, 1.7, 6.4], p1: [0.2, 1.65, 6.0], l0: [0.2, 1.4, -0.8] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_slide', -13], [2.4, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '30口目 [5.4万km]', y: 450, size: 80, border: YEL, sub: '10cm×2の29乗（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b30 + 1.6; return lt > t0 ? [{ t: t0, text: '地球1周してまだ余る', x: 540, y: 1180, h: 96, bg: YEL }] : []; },
    note: '地球1周 約4万km',
    act(lt, s) { const g = s.P.m_earth; g.visible = true; g.position.set(1.0, 1.8, -1.8); g.scale.setScalar(1.0); g.rotation.set(0.3, lt * 0.5, 0.2);
      const r = g.userData.ring; r.rotation.set(Math.PI / 2 - 0.25, 0, 0); r.scale.setScalar(0.3 + 0.7 * ease(k(lt, 0.3, 1.6)));
      const u = heroAt(s, -0.45, 0, 0.9, 0.4); const m = mouth(s); strand(s, m, V(-0.2, 1.35, -0.8), 0.025, 0.05);
      u.arm('L', 2.5, 0.6, 0.3); u.arm('R', 2.5, 0.6, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.3, brow: 0.6, look: [0.6, 0.3], mouth: 'o', open: 0.7 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); eat(s, u, {});
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.5 }); } },
  // 8) thinner than a hair
  { sc: 'st', say: ['hosoi'], pre: 0.12, pal: ['#c9b8ff', '#f3efff', '#ff5a4f'], show: [], hud: ['太さ', '0.04mm'], hudColor: RED,
    cam: { p0: [0.0, 1.45, 4.6], p1: [0.0, 1.4, 4.3], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_pico', -13], [2.6, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '太さ [0.04mm]', y: 450, size: 84, border: RED, sub: 'ひと口8cm³（仮定）が6.5kmに（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.hosoi + 1.4; return lt > t0 ? [{ t: t0, text: '髪の毛 約0.08mm', x: 300, y: 1120, h: 72, bg: '#ffffff' }, { t: t0 + 0.3, text: 'もち 0.04mm', x: 780, y: 1120, h: 72, bg: YEL },
      { t: t0 + 1.2, text: '髪の毛より細い', x: 540, y: 1460, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.2, 0); const hp = facePt(s, 0.0, -0.32, 0.55);
      link(s.P.m_hair, V(-1.9, 0.95, 0.9), V(-0.15, 1.0, 0.9), 0.012); link(s.P.m_str, V(0.15, 1.0, 0.9), V(1.9, 0.95, 0.9), 0.006);
      u.reach('L', V(-0.28, 1.0, 0.85)); u.reach('R', V(0.28, 1.0, 0.85)); u.hand('L', 'gu'); u.hand('R', 'gu'); u.body.rotation.x = 0.08;
      u.face({ lid: 0.75, brow: -0.6, browY: 0.5, look: [0.3 * Math.sin(lt * 1.5), -0.6], mouth: 'flat' }); } },
  // 9) good news: calories stay 22 kcal
  { sc: 'st', say: ['good'], pre: 0.12, pal: ['#a8f0d0', '#eafff5', '#2cb5a0'], show: [], hud: ['カロリー', '22kcal'], hudColor: CY,
    cam: { p0: [0.2, 1.5, 4.4], p1: [0.2, 1.45, 4.0], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと口 [22kcal]', y: 450, size: 84, border: CY, sub: 'ひと口10g（仮定）・のびても同じ' }] : []; },
    note: '切りもち223kcal/100g（食品成分表 八訂）',
    stamps: [{ t: 1.4, text: 'セーフ♪', x: 800, y: 1150, rot: 8, color: '#ffffff', size: 64, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.1); eat(s, u, {});
      u.face({ lid: 0.6, brow: 0.7, look: [0.2, 0], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 3) * 0.07; } },
  // 10) bad news: 1 year 8 months to slurp
  { sc: 'st', say: ['bad'], pre: 0.12, pal: ['#ffb3a8', '#fff0ec', '#3f8fd8'], show: [], hud: ['すする時間', '1年8か月'], hudColor: RED,
    cam: { p0: [0.1, 1.8, 5.4], p1: [0.1, 1.75, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_slide', -14], [2.6, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '30口目 [1年8か月]', y: 450, size: 76, border: RED, sub: '秒速1mですする（仮定・試算）' }] : []; },
    stamps: [{ t: 1.0, text: 'ズルズル…', x: 300, y: 1180, rot: -6, color: '#ffffff', size: 60, dur: 2.0 }],
    act(lt, s) { const c = s.P.clk; c.visible = true; c.position.set(1.2, 2.25, -0.8); c.scale.setScalar(1.1); c.userData.mh.rotation.z = -lt * 14; c.userData.hh.rotation.z = -lt * 1.2;
      burstItems(s.P.m_cal, lt, 0.8, V(1.2, 1.6, -0.6), 1.0, 1.4, V(0.2, -0.2, 0.4), 1.0); s.P.m_cal.userData.items.forEach((it, i) => it.rotation.set(lt * 2 + i, lt + i, 0.3));
      const u = heroAt(s, -0.3, 0, 0.5, 0.3); const m = mouth(s); const wob = 0.05 * Math.sin(lt * 12);
      strand(s, m, V(2.6, 1.0 + wob, -4.0), 0.02, 0.15);
      u.reach('L', facePt(s, -0.1, -0.45, 0.45)); u.reach('R', facePt(s, 0.1, -0.45, 0.45)); u.hand('L', 'gu'); u.hand('R', 'gu');
      u.face({ lid: 0.55, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.15 + 0.1 * Math.abs(Math.sin(lt * 8)) }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); eat(s, u, {});
      u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['m_bowl', 'm_str', 'm_str2', 'm_hair', 'm_ch1', 'm_ch2', 'm_bite', 'm_tower', 'm_fuji', 'm_earth', 'clk', 'm_cal', 'm_dust'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[お雑煮のもち]が', 'ひと口ごとに[2倍]のびたら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['もち', '×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
