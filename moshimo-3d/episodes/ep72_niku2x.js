// ep72_niku2x (pop / arm C ニュース起点: 11/29 いい肉の日): もしも食べるお肉が毎日2倍になったら？
// 型は sp_geppu2x / ep68。台本・数字・小道具は自作。
// 前提（試算）:
//   肉類の摂取量 1人1日 103.0g（厚労省 国民健康・栄養調査 2019年）→ 毎日2倍
//   103→206→412→824→1,648→3,296→6,592→…→10日目 52,736g
//   唐揚げ1個30g（仮定）: 103g≈3個・824g≈27個 / ステーキ1枚≈200g（仮定）
//   7日目 6.6kg×190kcal/100g（鶏もも皮つき、仮定）=12,525kcal ≒ 大人1日2,500kcal（仮定）の5日分
//   1食 6,592÷3=2.2kg（胃の容量は大人で約1.5L＝目安）/ 100g 200円（仮定）→1日1万3,184円・30日で39.6万円
import { run, THREE, V, clamp, ease, canvasTex, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep72_niku2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ff7a5a', '#fff0e6', '#3f6fd8'];
const NP = 10, NK = 60, NB = 18;

const tex = (w, h, draw) => new THREE.MeshBasicMaterial({ map: canvasTex(w, h, draw), transparent: true });
function plate(w, h, pw, ph, draw) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), tex(pw, ph, draw)); }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // dining table (top at y=0.78)
  { const t = G(); rbox(1.7, 0.08, 0.8, 0.03, '#e3b877', 0, 0.74, 0, t);
    for (const [x, z] of [[-0.75, -0.32], [0.75, -0.32], [-0.75, 0.32], [0.75, 0.32]]) cyl(0.035, 0.035, 0.72, '#b07a45', x, 0.36, z, t); reg('table', t); }
  // white plate (origin = bottom)
  { const p = G(); cyl(0.26, 0.2, 0.03, '#ffffff', 0, 0.015, 0, p); reg('dish', p); }
  // chopsticks
  { const c = G(); for (const z of [-0.025, 0.025]) { const s = cyl(0.008, 0.013, 0.42, '#c0392b', 0, 0, z, c); s.rotation.z = Math.PI / 2; } reg('hashi', c); }
  // steak (origin = bottom)
  { const s = G(); sph(0.17, '#8a4a2b', 0, 0.03, 0, s, 1.15, 0.22, 0.8); sph(0.15, '#a55d36', 0.01, 0.045, 0, s, 1.05, 0.15, 0.7);
    for (const x of [-0.08, 0, 0.08]) rbox(0.015, 0.008, 0.2, 0.004, '#4a2414', x, 0.07, 0, s).rotation.y = 0.5; reg('steak', s); }
  // karaage pile (origin = bottom), show the first n
  { const g = G(); g.userData.items = [];
    for (let i = 0; i < NK; i++) { const r = 0.205 * Math.sqrt((i + 0.5) / NK), a = i * 2.39996, y = 0.07 + (0.205 - r) * 1.15;
      const o = sph(0.055, i % 3 ? '#c9822e' : '#b56d22', r * Math.cos(a), y, r * Math.sin(a), g, 1.1, 0.85, 1); o.rotation.set(i, i * 2, 0); g.userData.items.push(o); }
    reg('karaage', g); }
  // big bone-in meat (origin = centre)
  { const m = G(); sph(0.5, '#9c4f2c', 0, 0, 0, m, 1.25, 0.95, 0.9); sph(0.42, '#b8653a', 0.05, 0.08, 0.1, m, 1.15, 0.8, 0.8);
    const b = cyl(0.07, 0.07, 1.9, '#fff7e6', 0, 0, 0, m); b.rotation.z = Math.PI / 2;
    for (const sx of [-1, 1]) for (const z of [-0.07, 0.07]) sph(0.11, '#fff7e6', sx * 0.98, 0.03, z, m);
    reg('bigmeat', m); }
  // belly balloon (hoodie colour)
  { const b = sph(0.3, '#ffc533', 0, 0, 0, null); reg('belly', b); }
  // bills stack (origin = bottom)
  { const g = G(); g.userData.items = [];
    for (let i = 0; i < NB; i++) { const b = rbox(0.34, 0.012, 0.17, 0.004, i % 2 ? '#d9cfa8' : '#cfc49a', 0, 0.006 + i * 0.014, 0, g); b.rotation.y = (i * 0.37) % 0.3 - 0.15; g.userData.items.push(b); }
    reg('bills', g); }
  // broccoli (origin = bottom)
  { const g = G(); cyl(0.03, 0.04, 0.12, '#9ccc65', 0, 0.06, 0, g); for (const [x, y, z] of [[0, 0.17, 0], [-0.06, 0.14, 0.02], [0.06, 0.14, 0.02], [0, 0.14, -0.05]]) sph(0.07, '#3e9b3a', x, y, z, g); reg('broc', g); }
  // steam puffs
  { const g = G(); g.userData.items = []; for (let i = 0; i < 5; i++) g.userData.items.push(sph(0.05, M('#ffffff', 0.9), 0, 0, 0, g)); reg('steam', g); }
  // day calendar 1..10
  { const g = G(); rbox(0.78, 0.92, 0.05, 0.04, '#ffffff', 0, 0, 0, g); rbox(0.78, 0.2, 0.06, 0.04, RED, 0, 0.38, 0, g); g.userData.items = [];
    for (let i = 0; i < NP; i++) { const p = plate(0.7, 0.62, 280, 248, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 280, 248); c.fillStyle = i === NP - 1 ? RED : '#2c3b6b';
      c.font = 'bold 150px sans-serif'; c.textAlign = 'center'; c.fillText(String(i + 1), 140, 150); c.font = 'bold 54px sans-serif'; c.fillText('日目', 140, 228); });
      p.position.set(0, -0.08, 0.035 + (NP - i) * 0.002); g.add(p); g.userData.items.push(p); }
    reg('cal', g); }
  // sweat drops
  { const g = G(); g.userData.items = [[-0.42, 0.12], [0.44, 0.05], [0.36, 0.3]].map(([x, y]) => sph(0.05, M('#7fd7ff', 0.2), x, y, 0.2, g, 0.8, 1.2, 0.8)); reg('sweat', g); }
}

// hero behind the table; food on the plate in front; right hand reaches the food with the chopsticks
function meal(s, lt, x = 0, o = {}) {
  s.P.cal.visible = false;
  const t = s.P.table; t.visible = true; t.position.set(x, 0, 0.42); t.scale.set(1, o.squash || 1, 1);
  s.hero.visible = true; s.hero.position.set(x, 0, -0.15); s.hero.rotation.set(0, 0, 0); const h = s.hero.userData;
  const top = 0.78 * (o.squash || 1), fx = x + (o.fx ?? 0.25);
  if (o.dish !== false) { const d = s.P.dish; d.visible = true; d.position.set(fx, top, 0.55); }
  if (o.food === 'steak') { const f = s.P.steak; f.visible = true; f.position.set(fx, top + 0.03, 0.55); }
  if (o.food === 'karaage') { const f = s.P.karaage; f.visible = true; f.position.set(fx, top + 0.01, 0.55); const sc = o.ksc || 1; f.scale.setScalar(sc);
    f.userData.items.forEach((p, i) => { p.visible = i < (o.n || 3); }); }
  if (o.hashi !== false) { h.reach('R', V(fx - 0.05, top + 0.28, 0.5)); h.hand('R', 'gu'); const c = s.P.hashi; c.visible = true; c.position.copy(h.handPos('R')); c.position.y -= 0.04; c.rotation.set(0, -0.6, -0.9); }
  if (o.chew) { const ph = Math.abs(Math.sin(lt * o.chew * 6)); h.face({ mouth: 'o', open: 0.05 + ph * 0.5 }); }
  return h;
}
function steam(s, lt, x, y = 1.0, z = 0.55) { return; const g = s.P.steam; g.visible = true; g.position.set(x, y, z);
  g.userData.items.forEach((p, i) => { const u = (lt * 0.4 + i / 5) % 1; p.position.set(Math.sin(u * 6 + i) * 0.06, u * 0.5, 0); p.scale.setScalar(0.03 + Math.sin(u * Math.PI) * 0.05); }); }
function sweat(s, lt, on = true) { const sw = s.P.sweat; sw.visible = on; const hp = s.hero.position; sw.position.set(hp.x, hp.y + 1.48, hp.z);
  sw.userData.items.forEach((d, i) => { d.position.y = [0.12, 0.05, 0.3][i] - ((lt * 0.6 + i * 0.3) % 1) * 0.25; }); }
function calDay(s, d, x = 1.0, y = 2.05) { const c = s.P.cal; c.visible = true; c.position.set(x, y, -1.4); c.scale.setScalar(1.0); c.userData.items.forEach((p, i) => { p.visible = i >= d - 1; p.position.set(0, -0.08, 0.035 + (NP - i) * 0.002); p.rotation.set(0, 0, 0); }); }
function calFly(s, lt, t0, t1, x = 1.15, y = 2.1) {
  const c = s.P.cal; c.visible = true; c.position.set(x, y, -1.4); c.scale.setScalar(1.1);
  c.userData.items.forEach((p, i) => { const ts = t0 + (t1 - t0) * i / (NP - 1), u = i === NP - 1 ? 0 : k(lt, ts, ts + 0.4);
    p.visible = i === NP - 1 || u < 1; p.position.set(u * (0.9 + i * 0.1), -0.08 + u * 1.1 - u * u * 0.3, 0.035 + (NP - i) * 0.002 + u * 0.8); p.rotation.set(u * 1.2, u * 0.8, -u * (2 + i * 0.4)); });
}
// big meat drops from the sky onto the table at t0; scale sc; table squashes on impact
function meatDrop(s, lt, t0, x, sc, top = 0.78) {
  const m = s.P.bigmeat; m.visible = true; m.scale.setScalar(sc);
  const u = k(lt, t0 - 0.25, t0), land = top + 0.42 * sc;
  const bounce = lt > t0 ? Math.abs(Math.sin((lt - t0) * 9)) * 0.12 * sc * Math.exp(-(lt - t0) * 4) : 0;
  m.position.set(x, land + (1 - u) * 4.5 + bounce, 0.45); m.rotation.set(0, 0, 0.42 - (1 - u) * 0.8);
  return lt > t0 ? 1 - 0.28 * Math.exp(-(lt - t0) * 5) - 0.1 : 1; // table squash factor
}
// cold open / recall: 53 kg meat crashes on the table
function coldScene(s, lt, t0) {
  const sq = meatDrop(s, lt, t0, 0.5, 1.0, 0.78 * 0.9);
  const h = meal(s, lt, -0.6, { dish: false, hashi: false, squash: lt > t0 ? sq : 1 });
  h.reach('R', V(-0.15, 1.2, 0.4)); h.hand('R', 'gu'); const c = s.P.hashi; c.visible = true; c.position.copy(h.handPos('R')); c.position.y -= 0.03; c.rotation.set(0, -0.5, -1.0);
  h.arm('L', 0.9, 0.5, 0.6); h.hand('L', 'pa'); calFly(s, lt, t0, t0 + 0.9, -1.25, 2.15); return h;
}

const plan = [
  // 0) cold open: a 53 kg bone-in meat crashes onto the dinner table -> push in to the face: "…いただきます♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [0.0, 1.7, 6.2], p1: [-0.6, 1.45, 3.4], l0: [0.0, 1.4, -0.4], l1: [-0.6, 1.38, 0.0], hold: 1.2, dur: 2.0 },
    shake: [[0.25, 0.08, 0.6]], lines: [[0.2, 0.9]],
    sfx: [[0.0, 'whoosh_gust', -10], [0.25, 'impact_don', -9], [0.3, 'text_impact', -10], [0.6, 'whoosh_swing', -14], [2.3, 'comic_boyon', -11]],
    stamps: [{ t: 0.28, text: 'お肉53キロ!!', x: 540, y: 1540, rot: -6, color: YEL, size: 78, dur: 1.15 },
      { t: 2.2, text: '…いただきます♪', x: 560, y: 1440, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { const h = coldScene(s, lt, 0.25);
      if (lt < 1.4) h.face({ lid: 0, brow: 0.9, browY: 1, look: [0.6, 0.4], mouth: 'o', open: 0.9 });
      else { h.face({ lid: 0.55, brow: 0.6, browY: 0.5, look: [0, 0], mouth: 'smile' }); s.hero.userData.head.rotation.z = 0.12 * ease(k(lt, 1.8, 2.2)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ff9f5a', '#fff4e0', '#3f6fd8'], show: [],
    cam: { p0: [0.0, 1.5, 4.9], p1: [0.0, 1.45, 4.6], l0: [0.0, 1.25, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_surprise', -12]],
    stamps: [{ t: 2.3, text: '毎日2倍!?', x: 800, y: 1090, rot: 8, color: RED, size: 74, dur: 1.1 }],
    act(lt, s) { const h = meal(s, lt, 0, { food: 'karaage', n: 3, chew: lt < 2.2 ? 0.6 : 0 }); steam(s, lt, 0.25);
      if (lt < 2.2) h.face({ lid: 0.5, brow: 0.3, look: [0, 0] }); else h.face({ lid: 0, brow: 0.9, browY: 1, look: [0, 0.2], mouth: 'o', open: 1 }); } },
  // 2) today is いい肉の日; 103 g a day
  { sc: 'st', say: ['now'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['お肉', '1日103g'],
    cam: { p0: [0.0, 1.5, 4.9], p1: [0.0, 1.45, 4.6], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.9, 'text_pa', -10], [2.2, 'comic_pico', -12]],
    cards(lt) { return lt < 1.8 ? (lt > 0.3 ? [{ t: 0.3, text: '11月29日 [いい肉の日]', y: 480, size: 70, border: CY, sub: '語呂合わせの記念日' }] : [])
      : [{ t: 1.8, text: '1日 [103グラム]', y: 480, size: 80, border: CY, sub: '日本人の平均（2019年）' }]; },
    note: '厚労省 国民健康・栄養調査（2019年）',
    tags(lt) { const t0 = 2.8; return lt > t0 ? [{ t: t0, text: '唐揚げ 約3個', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    act(lt, s) { const h = meal(s, lt, 0, { food: 'karaage', n: 3, chew: 0.8 }); steam(s, lt, 0.25); calDay(s, 1, -1.05);
      h.arm('L', 1.5, 0.6, 0.8); h.hand('L', 'pa'); h.face({ lid: 0.4, brow: 0.3, look: [0.4, 0.3], mouth: 'smile' }); } },
  // 3) day 2: 206 g = one steak
  { sc: 'st', say: ['day2'], pre: 0.12, pal: ['#7bd88f', '#effbf1', '#ff8fb0'], show: [], hud: ['2日目', '206g'], hudColor: YEL,
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.4], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_eat', -13], [1.9, 'sparkle', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '2日目 [206グラム]', y: 480, size: 76, border: YEL, sub: '103g×2（試算）' }] : []; },
    tags(lt) { const t0 = 1.9; return lt > t0 ? [{ t: t0, text: 'ステーキ1枚 ≒200g', x: 540, y: 1560, h: 90, bg: '#ffffff' }] : []; },
    stamps: [{ t: 1.8, text: 'ジュワ〜♪', x: 780, y: 1120, rot: 6, color: YEL, size: 70, dur: 1.3 }],
    act(lt, s) { const h = meal(s, lt, -0.1, { food: 'steak', chew: 0.4 }); steam(s, lt, 0.15); calDay(s, 2, -1.0);
      h.arm('L', 1.6, 0.6, 0.9); h.hand('L', 'pa'); h.face({ lid: 0.75, brow: 0.6, browY: 0.4, look: [0, 0], mouth: 'smile' }); s.hero.userData.head.rotation.z = Math.sin(lt * 1.5) * 0.08; } },
  // 4) day 4: 824 g = 27 karaage, vs hero2 (normal)
  { sc: 'st', say: ['day4'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hero2: true, hud: ['4日目', '824g'], hudColor: YEL,
    cam: { p0: [0.2, 1.6, 6.2], p1: [0.2, 1.55, 5.8], l0: [0.2, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.3, 'text_pa', -10], [2.6, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '4日目 [824グラム]', y: 480, size: 72, border: YEL, sub: '103g×2×2×2（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: 'ふつう 唐揚げ3個', x: 770, y: 1560, h: 78, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 27個', x: 290, y: 1560, h: 100, bg: YEL }] : []; },
    note: '唐揚げ1個30gで試算',
    act(lt, s) { const n = Math.round(3 + 24 * ease(k(lt, 0.3, 2.0)));
      const h = meal(s, lt, -0.4, { food: 'karaage', n, chew: 1.2 }); steam(s, lt, -0.15);
      const h2 = s.hero2.userData; s.hero2.position.set(0.95, 0, 0.35); s.hero2.rotation.set(0, -0.4, 0); h2.arm('L', 1.4, 0.4, 0.4); h2.hand('L', 'pa'); h2.arm('R', 0.3, 0.3, 0.2);
      h2.face({ lid: 0, brow: 0.9, browY: 1, look: [-0.7, 0], mouth: 'o', open: lt > 2.5 ? 1 : 0.3 });
      h.face({ lid: 0.3, brow: 0.8, look: [0.6, 0] }); } },
  // 5) day 5: 1.6 kg, every day a yakiniku party
  { sc: 'st', say: ['day5'], pre: 0.12, pal: ['#ff8f3a', '#fff0e0', '#3f6fd8'], show: [], hud: ['5日目', '1.6キロ'], hudColor: YEL,
    cam: { p0: [0.0, 1.5, 4.8], p1: [0.0, 1.45, 4.4], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.0, 'sparkle', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '5日目 [1.6キロ]', y: 480, size: 76, border: YEL, sub: '103g×2の4乗＝1,648g（試算）' }] : []; },
    stamps: [{ t: 1.9, text: '焼肉パーティー!', x: 560, y: 1540, rot: -5, color: YEL, size: 72, dur: 1.4 }],
    act(lt, s) { const h = meal(s, lt, 0.0, { food: 'karaage', n: NK, ksc: 1.25, hashi: false }); steam(s, lt, 0.25, 1.15); calDay(s, 5, -1.05);
      const up = Math.abs(Math.sin(lt * 4)) * 0.3; h.arm('L', 0.4, 0.5, 0.1 + up); h.arm('R', 0.4, 0.5, 0.1 + up); h.hand('L', 'pa'); h.hand('R', 'pa');
      h.face({ lid: 0.6, brow: 0.6, browY: 0.6, look: [0, 0], mouth: 'o', open: 0.7 }); } },
  // 6) day 7: 6.6 kg, 12,500 kcal = 5 days of calories
  { sc: 'st', say: ['day7'], pre: 0.12, pal: ['#5aa9ff', '#e6f2ff', '#ffd23a'], show: [], hud: ['7日目', '6.6キロ'], hudColor: YEL,
    cam: { p0: [0.0, 1.55, 5.2], p1: [0.0, 1.5, 4.8], l0: [0.0, 1.3, 0] },
    shake: [[0.3, 0.04, 0.4]],
    sfx: [[0.15, 'whoosh_gust', -12], [0.3, 'impact_don', -12], [0.6, 'text_pa', -10], [2.4, 'text_pa', -10], [2.8, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.6 ? [{ t: 0.6, text: '7日目 [6.6キロ]', y: 480, size: 76, border: YEL, sub: '1日 約1万2,500kcal（試算）' }] : []; },
    note: '鶏もも皮つき100g約190kcalで試算',
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: '大人 1日2,500kcal', x: 300, y: 1560, h: 78, bg: '#ffffff' }, { t: t0 + 0.3, text: '5日分!', x: 790, y: 1560, h: 104, bg: YEL }] : []; },
    act(lt, s) { const sq = meatDrop(s, lt, 0.3, 0.35, 0.45); const h = meal(s, lt, -0.3, { dish: false, chew: lt > 1 ? 1.4 : 0, squash: sq > 0.9 ? 1 : 0.97 });
      h.reach('R', V(0.1, 1.05, 0.45)); calDay(s, 7, -1.1);
      h.face(lt < 2.4 ? { lid: 0.1, brow: 0.8, look: [0.6, -0.2] } : { lid: 0, brow: -0.8, browY: 1, look: [0, 0] }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.4, 3.8], p1: [0, 1.35, 3.4], l0: [0, 1.2, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const h = meal(s, lt, 0, { food: 'karaage', n: NK, ksc: 1.25 }); h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) 2.2 kg per meal: the stomach can't hold it (belly balloons)
  { sc: 'st', say: ['meal'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: [], hud: ['1食', '2.2キロ'], hudColor: RED,
    cam: { p0: [0.0, 1.45, 4.8], p1: [0.0, 1.4, 4.4], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_boyon', -12], [2.6, 'text_pa', -10]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1食で [2.2キロ]', y: 480, size: 76, border: RED, sub: '6.6キロ÷3食（試算）' }] : []; },
    tags(lt) { const t0 = 2.5; return lt > t0 ? [{ t: t0, text: '胃 約1.5L（目安）', x: 300, y: 1560, h: 78, bg: '#ffffff' }, { t: t0 + 0.3, text: '入りきらない', x: 770, y: 1560, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const h = meal(s, lt, 0, { food: 'karaage', n: NK, ksc: 0.9, chew: 0.5, fx: 0.5 });
      const b = s.P.belly; b.visible = true; const g = 0.75 + 0.45 * ease(k(lt, 0.8, 2.4)) + Math.sin(lt * 7) * 0.02; b.position.set(0, 0.95, 0.12); b.scale.set(0.36 * g * 1.05, 0.33 * g, 0.36 * g * 1.1);
      sweat(s, lt, lt > 2.4); h.arm('L', 0.6, 0.6, 0.2); h.hand('L', 'pa');
      h.face(lt < 2.4 ? { lid: 0.4, brow: 0.2, look: [0.3, -0.5] } : { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.6 }); } },
  // 9) food bill: 13,000 yen a day, 400,000 a month
  { sc: 'st', say: ['money'], pre: 0.12, pal: ['#ffcf3a', '#fff8e0', '#d84f3f'], show: [], hud: ['食費', '1日1.3万円'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.8], p1: [0.0, 1.45, 4.4], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'coin_toss', -13], [2.4, 'text_pa', -10], [2.7, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1日 [1万3千円]', y: 480, size: 76, border: RED, sub: '100g 200円で試算' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: '1か月 40万円', x: 540, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const h = meal(s, lt, -0.15, { dish: false, hashi: false });
      const bl = s.P.bills; bl.visible = true; bl.position.set(0.25, 0.78, 0.5); const n = Math.round(NB * ease(k(lt, 0.3, 3.2)));
      bl.userData.items.forEach((p, i) => { p.visible = i < n; });
      h.reach('R', V(0.2, 0.86 + n * 0.014, 0.5)); h.hand('R', 'pa'); h.arm('L', 1.2, 0.5, 1.2); h.hand('L', 'pa');
      h.face(lt < 2.3 ? { lid: 0.3, brow: -0.3, look: [0.5, -0.5] } : { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.8 }); } },
  // 10) day 10: 53 kg = your body weight (cold open, in place)
  { sc: 'st', say: ['day10'], pre: 0.12, pal: HOOK, show: [], hud: ['10日目', '53キロ'], hudColor: RED,
    cam: { p0: [0.0, 1.7, 6.2], p1: [0.0, 1.66, 5.8], l0: [0.0, 1.4, -0.4] },
    shake: [[0.35, 0.06, 0.5]], lines: [[0.3, 0.8]],
    sfx: [[0.1, 'whoosh_gust', -11], [0.35, 'impact_don', -11], [0.6, 'text_pa', -10], [2.2, 'text_pa', -10], [2.6, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.6 ? [{ t: 0.6, text: '10日目 [53キロ]', y: 480, size: 76, border: RED, sub: '103g×2の9乗＝52.7キロ（試算）' }] : []; },
    tags(lt) { const t0 = 2.1; return lt > t0 ? [{ t: t0, text: 'お肉 52.7キロ', x: 300, y: 1560, h: 100, bg: RED, fg: '#ffffff' }, { t: t0 + 0.3, text: '≒ 体重くらい', x: 770, y: 1560, h: 86, bg: '#ffffff' }] : []; },
    act(lt, s) { const h = coldScene(s, lt, 0.35); sweat(s, lt, lt > 2.2);
      h.face(lt < 2.2 ? { lid: 0, brow: 0.9, browY: 1, look: [0.6, 0.4] } : { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.7 }); } },
  // 11) good / bad news: protein / no room for vegetables (broccoli bounces off)
  { sc: 'st', say: ['news'], pre: 0.12, pal: ['#ff9fc8', '#fff0f6', '#3f6fd8'], show: [], hud: ['お肉2倍', 'いい・悪い'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.6], p1: [0.0, 1.45, 4.3], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'sparkle', -14], [2.4, 'text_pa', -10], [2.9, 'comic_boyon', -12]],
    cards(lt) { return lt < 2.4 ? (lt > 0.3 ? [{ t: 0.3, text: '[たんぱく質] たっぷり', y: 480, size: 70, border: CY, sub: 'いいニュース' }] : [])
      : [{ t: 2.4, text: '[野菜]が入らない', y: 480, size: 74, border: RED, sub: '悪いニュース' }]; },
    note: '野菜の目標は1日350g（厚労省）',
    stamps: [{ t: 3.1, text: 'ポーン…', x: 780, y: 1120, rot: 6, color: '#7bd88f', size: 72, dur: 1.3 }],
    act(lt, s) { const h = meal(s, lt, -0.1, { food: 'karaage', n: NK, ksc: 1.25, hashi: lt < 2.4, chew: lt < 2.4 ? 0.8 : 0 });
      if (lt < 2.4) { h.arm('L', 0.3, 0.6, 1.4); h.hand('L', 'gu'); h.face({ lid: 0.5, brow: 0.7, look: [0, 0], mouth: 'smile' }); }
      else { const b = s.P.broc; b.visible = true; const u = k(lt, 2.6, 3.6); b.position.set(0.15 + u * 1.2, 1.15 + Math.sin(u * Math.PI) * 0.7 - u * 0.9, 0.55); b.rotation.z = -u * 4;
        h.reach('R', V(0.3, 1.2, 0.5)); h.hand('R', 'pa'); h.face({ lid: 0, brow: -1, browY: 1, look: [0.7, 0.2], mouth: 'o', open: 0.6 }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.45, 4.8], p1: [0.05, 1.45, 4.6], l0: [0, 1.25, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'したい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: '今のままでいい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1370, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1470, h: 68, bg: YEL }] : []; },
    act(lt, s) { const h = meal(s, lt, -0.05, { food: 'steak', chew: 0.6 }); steam(s, lt, 0.2); h.arm('L', 1.5, 0.6, 0.8); h.hand('L', 'pa');
      h.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); s.hero.userData.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも食べるお肉が', '毎日[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['お肉', '毎日×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
