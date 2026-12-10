// ep102_ibiki2x (pop / arm A 原因を拡大・体の動作が倍々): もしもいびきが毎晩2倍うるさくなったら？
// 型は sp_geppu2x / ep100。台本・数字・小道具は自作。
// 前提（試算）: 1日目のいびき 50dB（1m・仮定）。毎晩 音のエネルギーが2倍 ＝ +3.01dB
//   n日目 ＝ 50 + 10*log10(2^(n-1)) → 4日目 59.0 / 6日目 65.1 / 11日目 80.1 / 18日目 101.2 / 31日目 140.3dB（強さは約10億倍）
//   届く距離：点音源で距離2倍ごとに −6dB。40dB（図書館なみ）まで下がる距離 r ＝ 10^((L−40)/20) m（空気の吸収は無視）
//     11日目 101m / 18日目 1.1km / 31日目 104km（東京→富士山 約100km）
//   となりの家 10m 先 ＝ −20dB → 6日目 45.1dB ＝ 夜の住宅地の環境基準 45dB以下（環境省 騒音に係る環境基準・A/B類型の夜間）を超える
//   騒音の目安（環境省・全国環境研協議会）: 会話60dB / 地下鉄の車内80dB / 電車が通るガード下100dB
//   大きく続くいびきは睡眠時無呼吸などのサインのことがある（MSDマニュアル家庭版「いびき」）
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep102_ibiki2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const NIGHT = ['#1b2140', '#2a3156', '#ffd23a'];
const HOOK = ['#3a3f8f', '#cfd6ff', '#ffd23a'];

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // kakebuton (blanket), origin = center
  { const g = G(); rbox(1.2, 0.09, 0.82, 0.04, '#ff9ec4', 0, 0, 0, g); for (const x of [-0.4, 0, 0.4]) rbox(0.06, 0.095, 0.83, 0.02, '#ffffff', x, 0, 0, g); reg('kake', g); }
  // snore rings (face the camera), items with own materials for fading
  { const g = G(); g.userData.items = [];
    for (let i = 0; i < 4; i++) { const m = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false });
      const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 8, 40), m); g.add(r); g.userData.items.push(r); } reg('rings', g); }
  // row of houses (origin = ground center)
  { const g = G(); const cols = ['#ffcf6b', '#9fd4ff', '#ff9ec4', '#a7e3a0', '#ffffff'];
    for (let i = 0; i < 5; i++) { const h = G(); rbox(0.8, 0.7, 0.7, 0.04, cols[i], 0, 0.35, 0, h);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.4, 4), M('#d9534f')); roof.position.y = 0.9; roof.rotation.y = Math.PI / 4; roof.castShadow = true; h.add(roof);
      rbox(0.22, 0.22, 0.02, 0.02, '#fff3a8', 0.18, 0.42, 0.36, h); h.position.set((i - 2) * 1.05, 0, (i % 2) * -0.3); g.add(h); } reg('houses', g); }
  // mountain with snow cap (origin = ground center)
  { const g = G(); const m = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.6, 40), M('#4f6fb8')); m.position.y = 0.8; g.add(m);
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.55, 40), M('#ffffff', 0.5)); c.position.y = 1.33; g.add(c); reg('fuji', g); }
  // tiny "bed-side" lamp table
  { const g = G(); rbox(0.36, 0.42, 0.34, 0.04, '#c98f4a', 0, 0.21, 0, g); cyl(0.05, 0.07, 0.1, '#ffffff', 0, 0.47, 0, g); sph(0.11, '#fff3a8', 0, 0.6, 0, g, 1, 0.9, 1); reg('stand', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function ptOf(w, dx, dy, dz) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const SURP = { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 };
// hero lying on the bed (head on the pillow at +x), face to camera. bx = bed center x
const BZ = -0.5;
function sleeper(s, bx, f = {}, kake = true) {
  const b = s.P.bed; b.visible = true; b.position.set(bx, 0, BZ); b.rotation.set(0, Math.PI, 0);
  const w = s.hero; w.visible = true; w.position.set(bx - 0.86, 0.74, BZ); w.rotation.set(0, 0, -Math.PI / 2); w.scale.setScalar(1);
  const u = w.userData; u.face(Object.assign({ lid: 1, brow: 0, look: [0, 0], mouth: 'flat' }, f)); u.arm('L', 0, 0.2, 0.4); u.arm('R', 0, 0.2, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa');
  if (kake) { const q = s.P.kake; q.visible = true; q.position.set(bx - 0.3, 1.07, BZ); q.rotation.set(0, 0, 0); }
  return u;
}
const mouthOf = (s) => ptOf(s.hero, 0, -0.2, 0.45);
// snore rings from the mouth. amp = max radius, sp = speed
function snore(s, lt, amp = 0.6, sp = 1.2, op = 0.8) { const g = s.P.rings; g.visible = true; g.position.copy(mouthOf(s)); g.position.z += 0.1;
  g.userData.items.forEach((r, i) => { const u = (lt * sp + i / 4) % 1; r.scale.setScalar(0.08 + u * amp); r.material.opacity = op * (1 - u); }); }
function blast(s, lt, a, amp) { const g = s.P.rings; g.visible = true; g.position.copy(mouthOf(s)); g.position.z += 0.1; const e = k(lt, a, a + 0.8);
  g.userData.items.forEach((r, i) => { const u = clamp(e * 1.3 - i * 0.12); r.scale.setScalar(0.1 + u * amp); r.material.opacity = lt < a ? 0 : 0.85 * (1 - u); }); }
// hero2 standing; pose helpers
function h2(s, x, z, ry) { const w = s.hero2; w.visible = true; w.position.set(x, 0, z); w.rotation.set(0, ry, 0); w.scale.setScalar(1); return w.userData; }
function earsShut(w) { const v = w.userData; v.reach('L', ptOf(w, -0.48, -0.02, 0.08)); v.reach('R', ptOf(w, 0.48, -0.02, 0.08)); v.hand('L', 'pa'); v.hand('R', 'pa'); }

const plan = [
  // 0) cold open: night 31 — one giant snore blows the blanket off and the friend out of the window -> push in: still asleep "…むにゃ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: NIGHT, dim: 0.95, show: ['bed', 'kake', 'rings', 'stand'], hero2: true,
    cam: { p0: [0.2, 1.75, 5.4], p1: [0.38, 1.0, 2.2], l0: [0.2, 1.05, -0.4], l1: [0.38, 0.8, -0.5], hold: 1.3, dur: 2.4 },
    shake: [[0.2, 0.09, 0.7]], lines: [[0.2, 0.8]],
    sfx: [[0.0, 'text_touch', -13], [0.18, 'impact_doon', -9], [0.2, 'whoosh_gust', -10], [0.45, 'comic_surprise', -13], [0.8, 'comic_fall', -13], [2.1, 'comic_pico', -11]],
    stamps: [{ t: 0.0, text: 'スー…', x: 620, y: 1000, rot: -4, color: '#ffffff', size: 48, dur: 0.25 },
      { t: 0.18, text: 'グガーーッ!!', x: 540, y: 1400, rot: -6, color: YEL, size: 96, dur: 1.0 },
      { t: 2.05, text: '…むにゃ♪', x: 560, y: 1420, rot: -5, color: '#ffffff', size: 64, dur: 0.95 }],
    act(lt, s) { const bx = -0.2; const u = sleeper(s, bx, lt > 1.6 ? { lid: 1, mouth: 'smile' } : (lt > 0.18 ? { lid: 1, mouth: 'o', open: 0.9 } : { lid: 1, mouth: 'flat' }), true);
      const st = s.P.stand; st.visible = true; st.position.set(1.15, 0, -0.9);
      const q = s.P.kake; const fe = ease(k(lt, 0.2, 1.0)); q.position.set(bx - 0.3 - 0.6 * fe, 1.07 + 2.4 * fe, BZ - 0.3 * fe); q.rotation.set(1.2 * fe, 0, 2.5 * fe);
      if (lt < 1.3) blast(s, lt, 0.18, 3.2); else snore(s, lt, 0.35, 0.8, 0.5);
      const w = s.hero2; const v = h2(s, 0.95 + 2.2 * fe, -0.1 - 0.4 * fe, -0.5 + 5 * fe); w.position.y = 1.4 * Math.sin(Math.PI * Math.min(1, fe * 1.1)) + 1.5 * fe; v.body.rotation.z = -0.9 * fe;
      if (lt < 0.2) { v.arm('L', 0.3, 0.3, 0.3); v.arm('R', 0.3, 0.3, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.6, brow: 0, look: [-0.6, -0.3], mouth: 'flat' }); }
      else { v.arm('L', 2.6, 1.0, 0.1); v.arm('R', 2.6, 1.0, 0.1); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face(SURP); }
      u.arm('R', 1.4 * (lt > 1.6), 0.3, 0.6); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#3f6fd8'], show: [],
    cam: { p0: [0.1, 1.5, 5.2], p1: [0.1, 1.45, 4.9], l0: [0.1, 1.5, 0] },
    sfx: [[0.02, 'text_impact', -9], [1.5, 'comic_boyon', -12]],
    stamps: [{ t: 1.5, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 76, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.1); u.reach('R', ptOf(s.hero, 0.08, -0.22, 0.42)); u.hand('R', 'pa'); u.arm('L', 2.6, 0.5, 0.3); u.hand('L', 'choki');
      u.face(lt > 1.5 ? { lid: 0, brow: -0.6, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.7 } : { lid: 0.6, brow: 0, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 2) night 1: 50 dB, +3 dB a night
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#4f6fd8', '#e3e9ff', '#ffd23a'], show: ['bed', 'kake', 'rings', 'stand'], hud: ['1日目', '50dB'], hudColor: YEL,
    cam: { p0: [0.0, 1.55, 4.4], p1: [0.0, 1.5, 4.1], l0: [0.0, 1.0, -0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.9, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1日目 [50dB]', y: 450, size: 84, border: YEL, sub: '耳元1mで（仮定）' }] : []; },
    note: '音の強さ2倍＝+3dB（試算）',
    stamps: [{ t: 0.6, text: 'グー…', x: 780, y: 860, rot: 6, color: '#ffffff', size: 50, dur: 1.4 }],
    tags(lt) { const t0 = this.lt.first + 1.85; return lt > t0 ? [{ t: t0, text: '毎晩 +3dB', x: 540, y: 1560, h: 104, bg: YEL }] : []; },
    act(lt, s) { sleeper(s, -0.3, { lid: 1, mouth: 'o', open: 0.3 + 0.2 * Math.sin(lt * 3) }); s.P.stand.visible = true; s.P.stand.position.set(1.0, 0, -0.9); snore(s, lt, 0.45, 0.7, 0.55); } },
  // 3) night 4: same as talking, family wakes up
  { sc: 'st', say: ['d4'], pre: 0.12, pal: ['#ffb14a', '#fff1dc', '#35d0ff'], show: ['bed', 'kake', 'rings'], hero2: true, hud: ['4日目', '59dB'], hudColor: YEL,
    cam: { p0: [0.2, 1.6, 4.7], p1: [0.2, 1.55, 4.4], l0: [0.2, 1.1, -0.4] },
    sfx: [[0.3, 'text_pa', -10], [2.9, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '4日目 [59dB]', y: 450, size: 84, border: CY, sub: 'ふつうの会話 60dB とほぼ同じ' }] : []; },
    stamps: [{ t: 0.6, text: 'ガー…', x: 700, y: 880, rot: 6, color: '#ffffff', size: 54, dur: 1.4 }],
    tags(lt) { const t0 = this.lt.d4 + 3.0; return lt > t0 ? [{ t: t0, text: '家族が起きる', x: 540, y: 1570, h: 104, bg: CY }] : []; },
    act(lt, s) { const a = this.lt ? this.lt.d4 : 0; sleeper(s, -0.4, { lid: 1, mouth: 'o', open: 0.5 + 0.3 * Math.sin(lt * 4) }); snore(s, lt, 0.6, 0.9, 0.65);
      const w = s.hero2; const v = h2(s, 0.8, -0.7, -0.45);
      if (lt > a + 2.9) { earsShut(w); v.face({ lid: 0.1, brow: -1, browY: 1, look: [-0.6, -0.2], mouth: 'o', open: 0.6 }); }
      else { v.arm('L', 0.2, 0.3, 0.3); v.reach('R', ptOf(w, 0.12, 0.05, 0.4)); v.hand('R', 'gu'); v.hand('L', 'pa'); v.face({ lid: 0.75, brow: 0.4, look: [-0.5, -0.2], mouth: 'flat' }); } } },
  // 4) night 11: subway car, heard 100 m away
  { sc: 'st', say: ['d11'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: ['bed', 'kake', 'rings', 'houses'], hud: ['11日目', '80dB'], hudColor: YEL,
    cam: { p0: [0.0, 1.7, 5.4], p1: [0.0, 1.65, 5.0], l0: [0.0, 1.1, -0.8] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'train_door', -16], [2.5, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '11日目 [80dB]', y: 450, size: 84, border: YEL, sub: '地下鉄の車内なみ' }] : []; },
    note: '40dB（図書館なみ）まで下がる距離（試算）',
    stamps: [{ t: 0.9, text: 'ゴゴゴガー', x: 760, y: 820, rot: 6, color: YEL, size: 56, dur: 1.4 }],
    tags(lt) { const t0 = this.lt.d11 + 2.45; return lt > t0 ? [{ t: t0, text: '100m先まで聞こえる', x: 540, y: 1570, h: 104, bg: CY }] : []; },
    act(lt, s) { const u = sleeper(s, -0.2, { lid: 1, brow: 0.5, mouth: 'o', open: 0.8 }); u.arm('L', 1.5, 0.4, 0.4); snore(s, lt, 1.2, 1.1, 0.75);
      const h = s.P.houses; h.visible = true; h.position.set(0, 0, -3.6); h.scale.setScalar(0.8); h.children.forEach((c, i) => { c.rotation.z = Math.sin(lt * 18 + i) * 0.03 * (lt > 1); }); } },
  // 6) night 31: 100 km = Tokyo to Mt. Fuji (cold-open payoff)
  { sc: 'st', say: ['d31'], pre: 0.12, pal: NIGHT, dim: 0.95, show: ['bed', 'kake', 'rings', 'fuji', 'stand'], hero2: true, hud: ['31日目', '140dB'], hudColor: RED,
    cam: { p0: [0.1, 1.9, 6.4], p1: [0.1, 1.8, 5.9], l0: [0.1, 1.3, -1.2] },
    lines: [[0.9, 0.7]], shake: [[0.9, 0.08, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'impact_doon', -10], [0.92, 'whoosh_gust', -11], [1.3, 'comic_fall', -13], [3.4, 'comic_jajean', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '31日目 [140dB]', y: 450, size: 84, border: RED, sub: '強さは1日目の約10億倍（試算）' }] : []; },
    stamps: [{ t: 0.9, text: 'グガーーッ!!', x: 540, y: 1180, rot: -6, color: YEL, size: 80, dur: 1.0 }],
    tags(lt) { const t0 = this.lt.d31 + 3.35; return lt > t0 ? [{ t: t0, text: '東京→富士山 約100km', x: 540, y: 1590, h: 104, bg: YEL }] : []; },
    act(lt, s) { const bx = -0.2; const u = sleeper(s, bx, lt > 1.8 ? { lid: 1, mouth: 'smile' } : { lid: 1, mouth: 'o', open: 1 });
      s.P.stand.visible = true; s.P.stand.position.set(1.15, 0, -0.9);
      const f = s.P.fuji; f.visible = true; f.position.set(-0.6, 0, -6); f.scale.setScalar(1.3);
      const q = s.P.kake; const fe = ease(k(lt, 0.92, 1.7)); q.position.set(bx - 0.3 - 0.5 * fe, 1.07 + 2.6 * fe, BZ - 0.3 * fe); q.rotation.set(1.0 * fe, 0, -2.4 * fe);
      if (lt < 2.0) blast(s, lt, 0.9, 4.0); else snore(s, lt, 0.4, 0.8, 0.5);
      const w = s.hero2; const v = h2(s, 1.0 + 2.6 * fe, -0.1 - 0.5 * fe, -0.5 - 4 * fe); w.position.y = 2.2 * fe; v.body.rotation.z = -0.8 * fe;
      if (lt < 0.9) { v.arm('L', 0.3, 0.3, 0.3); v.reach('R', ptOf(w, -0.1, 0.05, 0.4)); v.hand('L', 'pa'); v.hand('R', 'choki'); v.face({ lid: 0.5, brow: -0.5, look: [-0.6, -0.3], mouth: 'flat' }); }
      else { v.arm('L', 2.6, 1.0, 0.1); v.arm('R', 2.6, 1.0, 0.1); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face(SURP); }
      u.arm('R', 1.2 * (lt > 1.8), 0.3, 0.5); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face(SURP); } },
  // 8) night 6: neighbour's house hits the night standard
  { sc: 'st', say: ['law'], pre: 0.12, pal: ['#7fc8ff', '#eaf6ff', '#ff5a4f'], show: ['bed', 'kake', 'rings', 'houses'], hero2: true, hud: ['夜の基準', '45dB'], hudColor: RED,
    cam: { p0: [0.3, 1.7, 5.6], p1: [0.3, 1.65, 5.2], l0: [0.3, 1.15, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [1.8, 'comic_pico', -12], [4.1, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'となりの家で [45dB]', y: 450, size: 80, border: RED, sub: '6日目：65dB−10m分20dB（試算）' }] : []; },
    note: '夜の住宅地は45dB以下（環境省 環境基準）',
    tags(lt) { const t0 = this.lt.law + 4.0; return lt > t0 ? [{ t: t0, text: '6日目で 基準オーバー', x: 540, y: 1580, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const a = this.lt ? this.lt.law : 0; sleeper(s, -0.55, { lid: 1, mouth: 'o', open: 0.5 + 0.2 * Math.sin(lt * 4) }); snore(s, lt, 0.8, 1.0, 0.6);
      const h = s.P.houses; h.visible = true; h.position.set(2.4, 0, -3.0); h.scale.setScalar(0.8);
      const w = s.hero2; const v = h2(s, 1.25, -1.6, -0.4);
      if (lt > a + 1.7) { earsShut(w); v.face({ lid: 0.3, brow: 1, look: [-0.6, -0.1], mouth: 'flat' }); }
      else { v.arm('L', 0.3, 0.3, 0.3); v.arm('R', 0.3, 0.3, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.85, brow: 0, look: [0, 0], mouth: 'flat' }); } } },
  // 9) Kanto: everyone sleep-deprived
  { sc: 'st', say: ['kanto'], pre: 0.12, pal: ['#2f4f8f', '#dfe6ff', '#ffd23a'], dim: 0.85, show: ['crowd'], hero2: true, hud: ['半径100km', '寝不足'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 5.6], p1: [0.0, 1.55, 5.3], l0: [0.0, 1.3, -0.4] },
    sfx: [[0.3, 'text_pa', -10], [2.9, 'comic_stupid', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[関東]ほぼ全域', y: 450, size: 84, border: RED, sub: '31日目・半径100km（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.kanto + 2.9; return lt > t0 ? [{ t: t0, text: 'みんな寝不足', x: 540, y: 1580, h: 108, bg: YEL }] : []; },
    act(lt, s) { const c = s.P.crowd; c.visible = true; c.position.set(0, 0, -1.4); c.userData.items.forEach((p, i) => { p.rotation.z = Math.sin(lt * 2 + i) * 0.08; p.position.y = 0; });
      const u = heroAt(s, -0.62, 0, 0.0, 0.15); u.reach('L', ptOf(s.hero, -0.1, -0.2, 0.42)); u.hand('L', 'pa'); u.arm('R', 0.2, 0.3, 0.2); u.hand('R', 'pa'); u.face({ lid: 0.75, brow: -0.6, browY: 1, look: [0, -0.2], mouth: 'o', open: 0.8 });
      const w = s.hero2; const v = h2(s, 0.62, -0.1, -0.2); v.arm('L', 0.2, 0.3, 0.2); v.arm('R', 0.2, 0.3, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); w.userData.head.rotation.z = 0.3 * Math.sin(lt * 1.5);
      v.face({ lid: 0.85, brow: -0.4, look: [0, -0.3], mouth: 'flat' }); } },
  // 10) health (serious)
  { sc: 'st', say: ['health'], pre: 0.12, pal: ['#5fae9b', '#e4f5ef', '#ffffff'], show: ['bed'], hud: ['大きないびき', '要注意'], hudColor: YEL,
    cam: { p0: [0.1, 1.5, 4.6], p1: [0.1, 1.45, 4.3], l0: [0.1, 1.2, -0.2] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'text_tin', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[無呼吸]のサインかも', y: 450, size: 80, border: YEL, sub: '大きく続くいびきは要注意' }] : []; },
    note: '出典：MSDマニュアル家庭版「いびき」',
    tags(lt) { const t0 = this.lt.health + 1.6; return lt > t0 ? [{ t: t0, text: '気になったら病院へ', x: 540, y: 1580, h: 100, bg: '#ffffff' }] : []; },
    act(lt, s) { const b = s.P.bed; b.visible = true; b.position.set(-0.6, 0, -0.9); b.rotation.set(0, Math.PI, 0);
      const u = heroAt(s, 0.35, 0, 0.2, -0.15); u.reach('L', ptOf(s.hero, 0, -0.42, 0.3)); u.hand('L', 'pa'); u.arm('R', 0.3, 0.4, 0.2); u.hand('R', 'pa');
      u.face({ lid: 0.3, brow: -0.7, browY: 1, look: [-0.3, -0.1], mouth: 'flat' }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: ['bed'],
    cam: { p0: [0.05, 1.45, 4.8], p1: [0.05, 1.45, 4.6], l0: [0, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '寝られる', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'ムリ', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { const b = s.P.bed; b.visible = true; b.position.set(-0.9, 0, -1.2); b.rotation.set(0, Math.PI, 0);
      const u = heroAt(s, 0.1, 0.04 * Math.abs(Math.sin(lt * 3)), 0); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'pa'); u.reach('R', ptOf(s.hero, 0.1, -0.22, 0.42)); u.hand('R', 'pa');
      u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['kake', 'rings', 'houses', 'fuji', 'stand'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].scale.set(1, 1, 1); }
  s.hero.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしもいびきが', '毎晩[2倍]うるさくなったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['いびき', '毎晩×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
