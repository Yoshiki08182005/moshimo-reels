// ep76_kotatsu2x (pop / arm C ニュース起点＝12月・こたつシーズン): もしもこたつに入る時間が毎日2倍になったら？
// 型は sp_geppu2x / ep75。台本・数字・小道具は自作。
// 前提（試算）:
//   こたつ 1日1時間（仮定）→ 毎日2倍: 1,2,4,8,16,32時間（6日目で24時間をこえる）
//   映画1本2時間（仮定）/ 起きている時間16時間（睡眠8時間の仮定）
//   みかん M玉の可食部80g×49kcal/100g ≒ 39kcal（日本食品標準成分表2020年版（八訂）うんしゅうみかん）→ 16個 627kcal
//   ごはん茶わん1杯150g 234kcal（同）→ 627÷234 ≒ 2.7杯
//   歩数 成人平均 男性6,793歩・女性5,832歩（厚労省 令和元年国民健康・栄養調査）→ 約6千歩
//   安静で筋力は1週間に約10〜15%低下するとされる（一般的な目安）
//   こたつ 強運転の消費電力量 約170Wh/時（メーカー資料の例）× 31円/kWh（全国家庭電気製品公正取引協議会の目安単価）→ 1時間 約5.3円、16時間 84円
import { run, THREE, V, clamp, ease, canvasTex } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep76_kotatsu2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ff9a6a', '#fff1e6', '#3f6fd8'];
const NP = 10, NM = 16, KY = 0.5, SINK = -0.28;

const tex = (w, h, draw) => new THREE.MeshBasicMaterial({ map: canvasTex(w, h, draw), transparent: true });
function plate(w, h, pw, ph, draw) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), tex(pw, ph, draw)); }
function mikanObj(parent) { const g = G(); sph(0.075, M('#ff9a1f', 0.5), 0, 0.065, 0, g, 1, 0.85, 1); sph(0.018, '#3f9a3a', 0, 0.13, 0, g, 1.4, 0.5, 0.8); if (parent) parent.add(g); return g; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // kotatsu (origin = floor centre). futon top at y=KY, board on top
  { const t = G(); rbox(1.4, KY, 1.1, 0.14, '#e8503a', 0, KY / 2, 0, t);
    for (const [x, z] of [[-0.4, 0.556], [0.15, 0.556], [0.5, 0.556]]) rbox(0.22, 0.22, 0.01, 0.02, '#ffd0a0', x, 0.24, z, t);
    for (const [x, y] of [[-0.12, 0.12], [0.35, 0.36], [-0.5, 0.33]]) rbox(0.14, 0.14, 0.01, 0.02, '#ffffff', x, y, 0.556, t);
    rbox(1.2, 0.05, 0.95, 0.02, '#c98b4a', 0, KY + 0.03, 0, t); reg('kotatsu', t); }
  reg('mikan', mikanObj(null));
  // pile of 16 mikan (pyramid-ish, origin = bottom centre)
  { const g = G(); g.userData.items = [];
    const pos = []; for (let i = 0; i < 9; i++) pos.push([((i % 3) - 1) * 0.15, 0, (Math.floor(i / 3) - 1) * 0.15]);
    for (let i = 0; i < 4; i++) pos.push([((i % 2) - 0.5) * 0.15, 0.12, (Math.floor(i / 2) - 0.5) * 0.15]);
    for (let i = 0; i < 3; i++) pos.push([(i - 1) * 0.08, 0.24, 0]);
    pos.forEach(([x, y, z]) => { const m = mikanObj(g); m.position.set(x, y, z); g.userData.items.push(m); }); reg('mikans', g); }
  // small TV (origin = bottom)
  { const t = G(); rbox(0.7, 0.46, 0.08, 0.03, '#2a2d36', 0, 0.33, 0, t);
    const sc = plate(0.62, 0.38, 256, 160, (c) => { const g = c.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, '#3fb6ff'); g.addColorStop(1, '#ffd23a'); c.fillStyle = g; c.fillRect(0, 0, 256, 160);
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(105, 50); c.lineTo(105, 110); c.lineTo(160, 80); c.fill(); });
    sc.position.set(0, 0.33, 0.045); t.add(sc); cyl(0.03, 0.03, 0.08, '#2a2d36', 0, 0.06, 0, t); rbox(0.3, 0.03, 0.16, 0.01, '#2a2d36', 0, 0.015, 0, t); reg('tv', t); }
  // moon (for day/night)
  { const m = G(); sph(0.3, new THREE.MeshBasicMaterial({ color: '#fff3b0' }), 0, 0, 0, m); reg('moon', m); }
  // coins stack
  { const g = G(); for (let i = 0; i < 4; i++) cyl(0.07, 0.07, 0.018, '#f5c542', (i % 2) * 0.01, 0.01 + i * 0.02, 0, g); reg('coins', g); }
  // day calendar 1..10
  { const g = G(); rbox(0.78, 0.92, 0.05, 0.04, '#ffffff', 0, 0, 0, g); rbox(0.78, 0.2, 0.06, 0.04, '#e8503a', 0, 0.38, 0, g); g.userData.items = [];
    for (let i = 0; i < NP; i++) { const p = plate(0.7, 0.62, 280, 248, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 280, 248); c.fillStyle = i >= 5 ? RED : '#2c3b6b';
      c.font = 'bold 150px sans-serif'; c.textAlign = 'center'; c.fillText(String(i + 1), 140, 150); c.font = 'bold 54px sans-serif'; c.fillText('日目', 140, 228); });
      p.position.set(0, -0.08, 0.035 + (NP - i) * 0.002); g.add(p); g.userData.items.push(p); }
    reg('cal', g); }
  // sweat drops
  { const g = G(); g.userData.items = [[-0.42, 0.12], [0.44, 0.05], [0.36, 0.3]].map(([x, y]) => sph(0.05, M('#7fd7ff', 0.2), x, y, 0.2, g, 0.8, 1.2, 0.8)); reg('sweat', g); }
  // footprints (shoe soles) row
  { const g = G(); g.userData.items = []; for (let i = 0; i < 8; i++) { const f = rbox(0.1, 0.012, 0.18, 0.02, '#2c3b6b', (i - 3.5) * 0.22, 0.006, (i % 2) * 0.12, g); g.userData.items.push(f); } reg('steps', g); }
}

function sweat(s, lt, on = true, y = 1.48) { const sw = s.P.sweat; sw.visible = on; const hp = s.hero.position; sw.position.set(hp.x, hp.y + y, hp.z);
  sw.userData.items.forEach((d, i) => { d.position.y = [0.12, 0.05, 0.3][i] - ((lt * 0.6 + i * 0.3) % 1) * 0.25; }); }
function calDay(s, d, x = 1.0, y = 2.0) { const c = s.P.cal; c.visible = true; c.position.set(x, y, -1.4); c.userData.items.forEach((p, i) => { p.visible = i >= d - 1; p.position.set(0, -0.08, 0.035 + (NP - i) * 0.002); p.rotation.set(0, 0, 0); }); }
// hero sitting in the kotatsu (lower body hidden in the futon)
function inKotatsu(s, x = 0, o = {}) {
  s.P.cal.visible = false;
  const t = s.P.kotatsu; t.visible = true; t.position.set(x, 0, 0.25); t.rotation.set(0, 0, 0);
  s.hero.visible = true; s.hero.position.set(x, SINK, 0.0); s.hero.rotation.set(0, 0, 0); const h = s.hero.userData;
  if (o.hands !== false) { h.reach('L', V(x - 0.22, KY + 0.1, 0.42)); h.reach('R', V(x + 0.22, KY + 0.1, 0.42)); h.hand('L', 'pa'); h.hand('R', 'pa'); }
  return h;
}
// hero WALKING while wearing the kotatsu (cold open + day 6)
function walker(s, lt, x, o = {}) {
  s.P.cal.visible = false; const bob = Math.abs(Math.sin(lt * 9)) * 0.05;
  s.hero.visible = true; s.hero.position.set(x, bob, 0.0); s.hero.rotation.set(0, o.ry ?? 0.35, 0); const h = s.hero.userData;
  const t = s.P.kotatsu; t.visible = true; t.position.set(x, 0.42 + bob, 0.0); t.rotation.set(0, o.ry ?? 0.35, Math.sin(lt * 9) * 0.04);
  h.reach('L', V(x - 0.3, 1.02 + bob, 0.38)); h.reach('R', V(x + 0.3, 1.02 + bob, 0.38)); h.hand('L', 'gu'); h.hand('R', 'gu');
  const m = s.P.mikan; m.visible = true; m.position.set(x + 0.05, 0.42 + KY + 0.06 + bob + Math.abs(Math.sin(lt * 9 + 1)) * 0.08, 0.15);
  return h;
}

const plan = [
  // 0) cold open: he walks down the street WEARING the kotatsu, hero2 is shocked -> push in: "…あったか♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.0, 1.6, 5.6], p1: [0.0, 1.4, 3.0], l0: [0.0, 1.0, 0], l1: [0.0, 1.38, 0.1], hold: 1.2, dur: 2.0 },
    shake: [[0.25, 0.05, 0.8]], lines: [[0.2, 1.0]],
    sfx: [[0.0, 'whoosh_slide', -10], [0.25, 'text_impact', -10], [0.3, 'giant_step', -12], [0.8, 'giant_step', -13], [2.3, 'comic_boyon', -11]],
    stamps: [{ t: 0.28, text: 'ズンズン!!', x: 600, y: 1540, rot: -6, color: YEL, size: 82, dur: 1.15 },
      { t: 2.2, text: '…あったか♪', x: 560, y: 1440, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const x = -0.8 + 0.8 * ease(k(lt, 0, 1.3)); const h = walker(s, lt < 1.3 ? lt : 1.3, x, { ry: 0.35 * (1 - ease(k(lt, 1.2, 1.6))) });
      const h2 = s.hero2.userData; s.hero2.position.set(0.95, 0, -0.3); s.hero2.rotation.set(0, -0.5, 0); h2.arm('L', 2.7, 0.3, 0.2); h2.arm('R', 2.7, 0.3, 0.2); h2.hand('L', 'pa'); h2.hand('R', 'pa');
      h2.face({ lid: 0, brow: 0.9, browY: 1, look: [-0.7, 0], mouth: 'o', open: 1 });
      if (lt < 1.5) h.face({ lid: 0.3, brow: 0.4, look: [0.5, 0], mouth: 'smile' });
      else { h.face({ lid: 0.6, brow: 0.6, browY: 0.5, look: [0, 0], mouth: 'smile' }); s.hero.userData.head.rotation.z = 0.12 * ease(k(lt, 1.8, 2.2)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ff8a7a', '#fff0ec', '#3f6fd8'], show: [],
    cam: { p0: [0.0, 1.45, 4.4], p1: [0.0, 1.4, 4.1], l0: [0.0, 1.0, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_surprise', -12]],
    stamps: [{ t: 2.3, text: '毎日2倍!?', x: 800, y: 1090, rot: 8, color: RED, size: 74, dur: 1.1 }],
    act(lt, s) { const h = inKotatsu(s, 0); const m = s.P.mikan; m.visible = true; m.position.set(0.3, KY + 0.06, 0.45);
      if (lt >= 2.2) { h.arm('R', 1.4, 0.6, 0.6); h.arm('L', 1.4, 0.6, 0.6); h.face({ lid: 0, brow: 0.9, browY: 1, look: [0, 0.2], mouth: 'o', open: 1 }); }
      else h.face({ lid: 0.5, brow: 0.3, look: [0, 0], mouth: 'smile' }); } },
  // 2) now: 1 hour a day, after dinner
  { sc: 'st', say: ['now'], pre: 0.12, pal: ['#3f6fd8', '#e6edff', '#ffd23a'], show: ['clock'], hud: ['こたつ', '1日1時間'],
    cam: { p0: [0.0, 1.5, 4.6], p1: [0.0, 1.45, 4.3], l0: [0.0, 1.05, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.0, 'text_pa', -10], [2.3, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1日 [1時間]', y: 480, size: 80, border: CY, sub: 'スタートの仮定（試算）' }] : []; },
    tags(lt) { const t0 = 1.9; return lt > t0 ? [{ t: t0, text: '夜ごはんのあとだけ', x: 540, y: 1560, h: 92, bg: YEL }] : []; },
    act(lt, s) { const h = inKotatsu(s, 0.15); calDay(s, 1, -1.05);
      const c = s.P.clock; c.position.set(1.0, 1.75, -1.2); c.scale.setScalar(1.8); c.userData.mh.rotation.z = -lt * 2.5; c.userData.hh.rotation.z = -0.5;
      const m = s.P.mikan; m.visible = true; h.reach('R', V(0.35, KY + 0.35, 0.4)); h.hand('R', 'gu'); m.position.copy(h.handPos('R')); m.position.y -= 0.08;
      h.face({ lid: 0.5, brow: 0.3, look: [0.4, 0.1], mouth: 'smile' }); } },
  // 3) day 3: 4 hours = 2 movies
  { sc: 'st', say: ['day3'], pre: 0.12, pal: ['#7bd88f', '#effbf1', '#ff8fb0'], show: [], hud: ['3日目', '4時間'], hudColor: YEL,
    cam: { p0: [0.3, 1.5, 4.7], p1: [0.3, 1.45, 4.3], l0: [0.3, 1.05, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'sparkle', -13], [2.0, 'text_pa', -10]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '3日目 [4時間]', y: 480, size: 78, border: YEL, sub: '1時間×2×2（試算）' }] : []; },
    tags(lt) { const t0 = 1.7; return lt > t0 ? [{ t: t0, text: '映画2本ぶん', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    note: '映画1本2時間で試算',
    act(lt, s) { const h = inKotatsu(s, -0.2); calDay(s, 3, -1.25);
      const tv = s.P.tv; tv.visible = true; tv.position.set(0.95, KY - 0.5, 0.35); tv.rotation.set(0, -0.6, 0); tv.scale.setScalar(1.2); tv.position.y = 0;
      h.arm('R', 0.8, 0.3, 0.6); h.hand('R', 'choki'); s.hero.rotation.y = 0.3;
      h.face({ lid: 0.45, brow: 0.2, look: [0.7, 0], mouth: lt > 1.6 ? 'o' : 'smile', open: 0.3 }); } },
  // 4) day 4: 8 hours = as long as school / work, vs hero2 at a desk
  { sc: 'st', say: ['day4'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: ['desk', 'books'], hero2: true, hud: ['4日目', '8時間'], hudColor: YEL,
    cam: { p0: [0.1, 1.6, 5.6], p1: [0.1, 1.55, 5.2], l0: [0.1, 1.05, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.2, 'text_pa', -10], [2.6, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '4日目 [8時間]', y: 480, size: 78, border: YEL, sub: '1時間×2×2×2（試算）' }] : []; },
    tags(lt) { const t0 = 2.1; return lt > t0 ? [{ t: t0, text: 'ふつう 学校・仕事', x: 790, y: 1560, h: 76, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた こたつ', x: 290, y: 1560, h: 100, bg: YEL }] : []; },
    act(lt, s) { const h = inKotatsu(s, -0.6); calDay(s, 4, -1.2, 2.2);
      const d = s.P.desk; d.position.set(0.85, 0, 0.1); const b = s.P.books; b.position.set(0.85, 0.77, 0.1); b.scale.setScalar(0.6); b.userData.items.forEach((it, i) => { it.visible = i < 4; });
      const h2 = s.hero2.userData; s.hero2.position.set(0.85, 0, -0.45); s.hero2.rotation.set(0, -0.25, 0); h2.reach('L', V(0.7, 0.95, 0.05)); h2.reach('R', V(1.0, 0.95, 0.05)); h2.hand('L', 'pa'); h2.hand('R', 'pa');
      h2.face({ lid: 0.3, brow: -0.4, look: [-0.7, 0], mouth: lt > 2.4 ? 'o' : 'flat', open: 0.5 });
      h.arm('L', 0.4, 0.2, 1.4); h.hand('L', 'pa'); h.face({ lid: 0.6, brow: 0.5, look: [0.6, 0], mouth: 'smile' }); } },
  // 5) day 5: 16 hours = every waking hour (sun -> moon)
  { sc: 'st', say: ['day5'], pre: 0.12, pal: ['#ff8f3a', '#fff0e0', '#3f6fd8'], show: ['sun'], hud: ['5日目', '16時間'], hudColor: YEL,
    cam: { p0: [0.0, 1.5, 4.8], p1: [0.0, 1.45, 4.4], l0: [0.0, 1.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'whoosh_swing', -12], [2.0, 'text_pa', -10], [2.4, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '5日目 [16時間]', y: 480, size: 78, border: YEL, sub: '1時間×2の4乗（試算）' }] : []; },
    tags(lt) { const t0 = 1.9; return lt > t0 ? [{ t: t0, text: '起きてる間ずっと', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    note: '睡眠8時間で試算',
    act(lt, s) { const h = inKotatsu(s, 0); calDay(s, 5, -1.1);
      const u = k(lt, 0.2, 2.6), a = Math.PI * (0.15 + 0.7 * u); const sun = s.P.sun; sun.position.set(-Math.cos(a) * 1.6 + 0.3, 1.2 + Math.sin(a) * 1.0, -1.5); sun.scale.setScalar(0.6); sun.visible = u < 0.95;
      const mo = s.P.moon; mo.visible = lt > 2.4; mo.position.set(-1.0, 2.2, -1.5);
      h.face(lt < 2.4 ? { lid: 0.6, brow: 0.4, look: [0.5, 0.5], mouth: 'smile' } : { lid: 0.2, brow: 0.6, browY: 0.6, look: [-0.5, 0.6], mouth: 'o', open: 0.4 }); s.hero.userData.head.rotation.z = Math.sin(lt * 1.2) * 0.06; } },
  // 6) 16 mikan a day = ~3 bowls of rice
  { sc: 'st', say: ['mikan'], pre: 0.12, pal: ['#ffcf3a', '#fff8e0', '#e8503a'], show: [], hud: ['みかん', '1日16個'], hudColor: YEL,
    cam: { p0: [0.0, 1.55, 4.5], p1: [0.0, 1.5, 4.1], l0: [0.0, 1.05, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_eat', -13], [2.6, 'text_pa', -10], [3.0, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'みかん 1日[16個]', y: 480, size: 76, border: YEL, sub: '1時間に1個×16時間（試算）' }] : []; },
    tags(lt) { const t0 = 2.7; return lt > t0 ? [{ t: t0, text: '約630kcal', x: 300, y: 1560, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: 'ごはん約3杯', x: 770, y: 1560, h: 104, bg: YEL }] : []; },
    note: '日本食品標準成分表（八訂）から計算',
    act(lt, s) { const h = inKotatsu(s, 0); const n = Math.round(1 + 15 * ease(k(lt, 0.3, 2.4)));
      const p = s.P.mikans; p.visible = true; p.position.set(0.3, KY + 0.06, 0.45); p.userData.items.forEach((m, i) => { m.visible = i < n; });
      const m = s.P.mikan; m.visible = true; h.reach('L', V(-0.15, 1.0, 0.38)); h.hand('L', 'gu'); m.position.copy(h.handPos('L')); m.position.y -= 0.05;
      h.face(lt < 2.6 ? { lid: 0.5, brow: 0.4, look: [0.3, -0.3], mouth: 'o', open: 0.3 + Math.abs(Math.sin(lt * 8)) * 0.3 } : { lid: 0, brow: -0.8, browY: 1, look: [0, 0], mouth: 'o', open: 0.8 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.4, 3.8], p1: [0, 1.35, 3.4], l0: [0, 1.05, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const h = inKotatsu(s, 0); const p = s.P.mikans; p.visible = true; p.position.set(0.3, KY + 0.06, 0.45);
      h.arm('L', 1.3, 0.6, 0.6); h.arm('R', 1.3, 0.6, 0.6); h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) day 6: 32 hours > 24 -> he goes out wearing the kotatsu (cold open, in place)
  { sc: 'st', say: ['day6'], pre: 0.12, pal: HOOK, show: [], hero2: true, hud: ['6日目', '32時間'], hudColor: RED,
    cam: { p0: [0.1, 1.7, 6.0], p1: [0.1, 1.6, 5.6], l0: [0.0, 1.05, 0] },
    shake: [[0.3, 0.04, 0.5]], lines: [[0.25, 0.8]],
    sfx: [[0.3, 'text_pa', -10], [1.2, 'giant_step', -13], [1.7, 'giant_step', -13], [2.4, 'text_pa', -10], [2.8, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '6日目 [32時間]', y: 480, size: 78, border: RED, sub: '1日24時間を8時間オーバー' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: '着たまま外へ', x: 540, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const x = -0.8 + 0.9 * k(lt, 0.2, 3.6); const h = walker(s, lt, x); calDay(s, 6, -1.25, 2.1);
      const h2 = s.hero2.userData; s.hero2.position.set(0.95, 0, -0.5); s.hero2.rotation.set(0, -0.5, 0); h2.arm('R', 1.4, 0.4, 0.3); h2.hand('R', 'choki');
      h2.face({ lid: 0.1, brow: 0.8, browY: 1, look: [-0.7, 0], mouth: 'o', open: 0.9 });
      h.face(lt < 2.4 ? { lid: 0.4, brow: 0.4, look: [0.5, 0], mouth: 'smile' } : { lid: 0, brow: -0.6, browY: 0.8, look: [0.6, 0], mouth: 'o', open: 0.5 }); } },
  // 9) steps: 6,000 -> almost zero
  { sc: 'st', say: ['walk'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: [], hero2: true, hud: ['歩数', 'ほぼ0'], hudColor: RED,
    cam: { p0: [0.1, 1.55, 5.4], p1: [0.1, 1.5, 5.0], l0: [0.1, 1.05, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_slide', -13], [2.0, 'text_pa', -10], [2.3, 'comic_fall', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1日 [6千歩]→[ほぼ0]', y: 480, size: 70, border: RED, sub: '成人の平均 約6千歩' }] : []; },
    note: '厚労省 国民健康・栄養調査（2019年）',
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: 'ふつう 6,000歩', x: 790, y: 1560, h: 78, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 0歩', x: 290, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const h = inKotatsu(s, -0.6);
      const st = s.P.steps; st.visible = true; st.position.set(0.75, 0, 0.55); st.scale.setScalar(0.7); const n = Math.floor(lt * 4); st.userData.items.forEach((f, i) => { f.visible = i < n % 9; });
      const h2 = s.hero2.userData; const ph = Math.sin(lt * 9); s.hero2.position.set(0.85, Math.abs(ph) * 0.04, -0.2); s.hero2.rotation.set(0, -0.9, 0); h2.arm('L', ph * 0.6, 0.1, 0.4); h2.arm('R', -ph * 0.6, 0.1, 0.4);
      h2.face({ lid: 0.3, brow: 0.2, look: [-0.5, 0], mouth: 'smile' });
      s.hero.rotation.y = 0.25; h.face(lt < 2.0 ? { lid: 0.6, brow: 0.3, look: [0.6, 0], mouth: 'smile' } : { lid: 0.1, brow: -0.8, browY: 1, look: [0, 0], mouth: 'o', open: 0.6 }); } },
  // 10) muscle: tries to stand up, wobbles, sinks back
  { sc: 'st', say: ['muscle'], pre: 0.12, pal: ['#ff9fc8', '#fff0f6', '#3f6fd8'], show: [], hud: ['足の力', '1週間で↓'], hudColor: RED,
    cam: { p0: [0.0, 1.55, 4.7], p1: [0.0, 1.5, 4.3], l0: [0.0, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_swing', -13], [2.2, 'comic_fall', -11], [2.6, 'text_pa', -10]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1週間で [1割以上] ダウン', y: 480, size: 68, border: RED, sub: '動かないときの筋力低下の目安' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: 'ぷるぷる…', x: 540, y: 1560, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const h = inKotatsu(s, 0, { hands: false }); const up = ease(k(lt, 0.6, 1.6)) * (1 - ease(k(lt, 2.0, 2.3)));
      s.hero.position.y = SINK + 0.22 * up; s.hero.position.x = Math.sin(lt * 30) * 0.015 * up; s.hero.rotation.z = Math.sin(lt * 23) * 0.03 * up;
      h.reach('L', V(-0.3, KY + 0.06, 0.45)); h.reach('R', V(0.3, KY + 0.06, 0.45)); h.hand('L', 'pa'); h.hand('R', 'pa'); sweat(s, lt, up > 0.3, 1.48 + SINK);
      h.face(lt < 2.2 ? { lid: 0.2, brow: -0.7, browY: 0.8, look: [0, 0], mouth: 'flat' } : { lid: 0.1, brow: -1, browY: 1, look: [0, -0.2], mouth: 'o', open: 0.6 }); } },
  // 11) good / bad news: 84 yen a day / falls asleep in it, throat dry
  { sc: 'st', say: ['news'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['こたつ2倍', 'いい・悪い'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.6], p1: [0.0, 1.45, 4.3], l0: [0.0, 1.05, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'coin_toss', -13], [3.0, 'text_pa', -10], [3.4, 'comic_shock2', -12]],
    cards(lt) { return lt < 3.0 ? (lt > 0.3 ? [{ t: 0.3, text: '電気代 1日[84円]', y: 480, size: 74, border: CY, sub: 'いいニュース（強 約5.3円/時×16時間）' }] : [])
      : [{ t: 3.0, text: 'こたつ寝で[のどカラカラ]', y: 480, size: 66, border: RED, sub: '悪いニュース' }]; },
    note: 'こたつで寝ると脱水・低温やけどに注意',
    act(lt, s) { const h = inKotatsu(s, -0.05);
      if (lt < 3.0) { const c = s.P.coins; c.visible = true; c.position.set(0.3, KY + 0.06, 0.5); h.reach('R', V(0.3, KY + 0.2, 0.48)); h.hand('R', 'pa'); h.face({ lid: 0.5, brow: 0.7, look: [0, 0], mouth: 'smile' }); }
      else { h.reach('L', V(-0.2, KY + 0.08, 0.3)); h.reach('R', V(0.2, KY + 0.08, 0.3)); s.hero.userData.head.rotation.x = 0.35 * ease(k(lt, 3.0, 3.3)); s.hero.userData.head.rotation.z = 0.2;
        sweat(s, lt, true, 1.48 + SINK); h.face({ lid: 0.95, brow: -0.6, browY: 0.6, look: [0, 0], mouth: 'o', open: 0.5 }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.45, 4.5], p1: [0.05, 1.45, 4.3], l0: [0, 1.05, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '出たくない', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'たまには出る', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1370, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1470, h: 68, bg: YEL }] : []; },
    act(lt, s) { const h = inKotatsu(s, 0); const m = s.P.mikan; m.visible = true; h.reach('R', V(0.3, 1.05, 0.4)); h.hand('R', 'gu'); m.position.copy(h.handPos('R')); m.position.y -= 0.07;
      h.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); s.hero.userData.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしもこたつに入る時間が', '毎日[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['こたつ', '毎日×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
