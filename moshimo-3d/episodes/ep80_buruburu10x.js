// ep80_buruburu10x (pop / arm C ニュース起点＝12月の冷えこみ・冬本番): もしも寒い日のブルブルが10倍になったら？
// 型は sp_geppu2x / ep79。台本・数字・小道具は自作。
// 前提（試算）:
//   安静時の体の熱 = 1,500kcal/日 ≒ 73W（成人の目安）。全力のふるえ＝安静時の約5倍（Eyolfson ら 2001, J Appl Physiol）≒ 363W
//   10倍 3.6kW（電気ストーブ1kW の3.6台）/ 100倍 36kW → お風呂200Lを15→40℃（20.9MJ）に 約9.6分 / 1000倍 363kW
//   振れ幅：ふつう約1mm・1秒に10回と仮定 → 10倍 1cm / 100倍 10cm（最高 時速23km）/ 1000倍 1m（最高 時速226km、加速度 403G）
//   汗：3.6kWを全部 汗の蒸発（2.43MJ/kg）で逃がすと 1時間 5.4L / 食事：3.6kW×1h = 3,125kcal ＝ ごはん1杯234kcalの13杯
//   戦闘機の操縦士がたえる加速度は約9G → 403G はその40倍以上
import { run, THREE, V, clamp, ease, canvasTex } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep80_buruburu10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#7fc8ff', '#eaf6ff', '#3f6fd8'];
const tex = (w, h, draw) => new THREE.MeshBasicMaterial({ map: canvasTex(w, h, draw), transparent: true });
function plate(w, h, pw, ph, draw) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), tex(pw, ph, draw)); }
const NR = 13;

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // electric stoves
  for (let i = 0; i < 4; i++) { const g = G(); rbox(0.36, 0.62, 0.2, 0.05, '#e9ecf2', 0, 0.36, 0, g); rbox(0.3, 0.06, 0.26, 0.03, '#9aa4b8', 0, 0.03, 0, g);
    for (const y of [0.26, 0.42]) { const b = cyl(0.03, 0.03, 0.24, M('#ff6a2a', 0.3), 0, y, 0.09, g); b.rotation.z = Math.PI / 2; b.material = new THREE.MeshBasicMaterial({ color: '#ff7a2a' }); }
    rbox(0.3, 0.04, 0.03, 0.01, '#9aa4b8', 0, 0.34, 0.12, g); reg('stove' + i, g); }
  // paper with a shaky scribble + pen
  { const p = plate(0.5, 0.36, 250, 180, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 250, 180); c.strokeStyle = '#2c3b6b'; c.lineWidth = 5; c.beginPath();
      for (let i = 0; i <= 60; i++) { const x = 20 + i * 3.5, y = 90 + Math.sin(i * 2.7) * 28 + Math.sin(i * 1.3) * 18; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
    p.rotation.x = -Math.PI / 2; reg('paper', p); }
  { const g = G(); cyl(0.012, 0.012, 0.2, '#e2463c', 0, 0, 0, g); cyl(0.012, 0.002, 0.03, '#23262f', 0, -0.115, 0, g); reg('pen', g); }
  // bathtub with steam
  { const g = G(); rbox(0.9, 0.45, 0.5, 0.08, '#ffffff', 0, 0.225, 0, g); rbox(0.78, 0.04, 0.38, 0.04, '#8fd8ff', 0, 0.43, 0, g);
    const sm = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.7, roughness: 1 });
    g.userData.steam = [0, 1, 2, 3, 4].map(i => sph(0.08, sm, (i - 2) * 0.16, 0.55, 0, g)); reg('tub', g); }
  // rice bowls
  { const g = G(); g.userData.items = [];
    for (let i = 0; i < NR; i++) { const b = G(); cyl(0.11, 0.07, 0.1, '#3f6fd8', 0, 0.05, 0, b); sph(0.1, M('#ffffff', 0.8), 0, 0.1, 0, b, 1, 0.55, 1); g.add(b); g.userData.items.push(b); }
    reg('rice', g); }
  // sweat drops + puddle
  { const g = G(); g.userData.items = [[-0.42, 0.12], [0.44, 0.05], [0.36, 0.3], [-0.3, 0.35]].map(([x, y]) => sph(0.05, M('#7fd7ff', 0.2), x, y, 0.2, g, 0.8, 1.2, 0.8)); reg('sweat', g); }
  { const p = cyl(0.6, 0.6, 0.01, M('#8fd8ff', 0.15), 0, 0.006, 0); reg('puddle', p); }
  // jet (generic, for the G comparison)
  { const g = G(); const b = cyl(0.12, 0.08, 1.2, '#9aa4b8', 0, 0, 0, g); b.rotation.z = Math.PI / 2; const n = cyl(0.12, 0.0, 0.3, '#9aa4b8', 0.75, 0, 0, g); n.rotation.z = -Math.PI / 2;
    rbox(0.5, 0.03, 1.2, 0.01, '#7f8aa0', -0.05, 0, 0, g); rbox(0.2, 0.3, 0.03, 0.01, '#7f8aa0', -0.5, 0.15, 0, g); sph(0.07, M('#35d0ff', 0.2), 0.35, 0.09, 0, g, 1.6, 0.7, 0.8); reg('jet', g); }
}

function heroAt(s, x = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, 0, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
const jit = (lt, seed = 0) => (Math.sin(lt * 71 + seed) + Math.sin(lt * 53 + seed * 2.1)) * 0.5;
// shiver: amp = world sideways amplitude, hug = arms crossed over the chest
function shiver(s, who, lt, amp, hug = true) { const u = who.userData; const x0 = who.position.x;
  who.position.x = x0 + amp * jit(lt); who.position.y = Math.abs(amp) * 0.25 * Math.abs(jit(lt, 3));
  u.body.rotation.z = amp * 0.9 * jit(lt, 1.7); u.head.rotation.z = amp * 0.8 * jit(lt, 5.1);
  if (hug) { u.arm('L', 1.2, -0.25, 1.9); u.arm('R', 1.2, -0.25, 1.9); u.hand('L', 'gu'); u.hand('R', 'gu'); }
  return u; }
function sweat(s, lt, who) { const sw = s.P.sweat; sw.visible = true; const hp = who.position; sw.position.set(hp.x, hp.y + 1.48, hp.z);
  sw.userData.items.forEach((d, i) => { d.position.y = [0.12, 0.05, 0.3, 0.35][i] - ((lt * 0.6 + i * 0.3) % 1) * 0.25; }); }
function snow(s, lt, on = true) { const sn = s.P.snow; sn.visible = on; if (!on) return; sn.position.set(0, 0, 0);
  sn.userData.items.forEach((f, i) => { const x = ((i * 0.618) % 1) * 5 - 2.5, z = ((i * 0.37) % 1) * 2 - 1.6; f.position.set(x + Math.sin(lt + i) * 0.1, 3.2 - ((lt * 0.35 + i * 0.137) % 1) * 3.3, z); }); }
function heatAt(s, x, y, z, sc = 1) { const h = s.P.heat; h.visible = true; h.position.set(x, y, z); h.scale.setScalar(sc); }
// room items blown away (cold open + x1000 recall)
const ROOM = [['books', [-0.85, 0.0, 0.1], [-2.2, 2.2, 0.5]], ['cup', [0.8, 0.0, 0.2], [2.2, 2.0, 0.5]], ['clock', [-0.7, 1.9, -0.6], [-1.8, 1.5, 0]],
  ['ball', [-0.6, 0.12, 0.6], [-1.6, 1.8, 1.0]], ['lamp', [0.95, 0.0, -0.5], [2.0, 1.2, -0.5]]];
function blast(s, lt, t0) { ROOM.forEach(([n, f, d], i) => { const o = s.P[n]; if (!o) return; o.visible = true; const e = k(lt, t0 + 0.1 + i * 0.08, t0 + 1.9 + i * 0.08);
  o.scale.copy(o.userData.home[2]).multiplyScalar(1.5);
  const p = V(...f); if (e > 0) { p.x += d[0] * e; p.y += d[1] * e * 1.6 - 1.4 * e * e * 1.6 + Math.abs(Math.sin(lt * 40 + i)) * 0.05; p.z += d[2] * e; p.y = Math.max(p.y, f[1]); }
  else { p.y += Math.abs(jit(lt, i)) * 0.06; } o.position.copy(p); o.rotation.set(e * 6, e * 4, e * 3); }); }
function bigShake(s, lt, t0, t1) { const h = heroAt(s, 0, 0.1); const on = lt > t0 && lt < t1; shiver(s, s.hero, lt, on ? 0.22 : 0.0);
  h.face(on ? { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.3, look: [0, 0], mouth: 'smile' });
  if (on) blast(s, lt, t0 + 0.05); return h; }

const plan = [
  // 0) cold open: x1000 shiver blows the whole room away -> push in: steaming, smug "…さむっ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [0.0, 1.5, 6.2], p1: [0.0, 1.55, 3.0], l0: [0.0, 1.35, 0], l1: [0.0, 1.5, 0.1], hold: 1.3, dur: 1.7 },
    shake: [[0.08, 0.07, 1.3]], lines: [[0.08, 1.3]],
    sfx: [[0.05, 'quake', -10], [0.1, 'text_impact', -10], [0.4, 'whoosh_swing', -12], [0.7, 'comic_fall', -13], [2.3, 'text_tin', -11]],
    stamps: [{ t: 0.12, text: 'ガガガガッ!!', x: 560, y: 1450, rot: -6, color: YEL, size: 84, dur: 1.3 },
      { t: 2.2, text: '…さむっ♪', x: 560, y: 1420, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { snow(s, lt); const h = bigShake(s, lt, 0.05, 1.4); if (lt >= 1.4) blast(s, lt, 0.1);
      if (lt > 1.4) { heatAt(s, 0, 2.05, 0.1, 0.9); h.face({ lid: 0.55, brow: 0.4, look: [0, 0], mouth: 'smile' }); h.arm('L', 1.2, -0.25, 1.9); h.arm('R', 1.2, -0.25, 1.9); h.hand('L', 'gu'); h.hand('R', 'gu');
        h.head.rotation.z = 0.12 * ease(k(lt, 1.6, 2.1)); s.hero.position.x = 0.01 * jit(lt); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#9fb8ff', '#eef3ff', '#ffd23a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.3, 'phone_vibe', -12]],
    stamps: [{ t: 2.4, text: '10倍!?', x: 800, y: 1090, rot: 8, color: RED, size: 74, dur: 1.1 }],
    act(lt, s) { snow(s, lt); const h = heroAt(s, -0.1, 0.1, 0.15); const a = ease(k(lt, 2.2, 2.5));
      if (a > 0) { shiver(s, s.hero, lt, 0.03 * a); h.face({ lid: 0.1, brow: -0.8, browY: 1, look: [0.2, 0.1], mouth: 'o', open: 0.4 }); }
      else { shiver(s, s.hero, lt, 0.006); h.face({ lid: 0.35, brow: -0.4, look: [0.3, 0.2], mouth: 'flat' }); } } },
  // 2) shivering makes heat: up to 5x rest
  { sc: 'st', say: ['now'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['ブルブル', '熱×5'],
    cam: { p0: [0.1, 1.5, 4.7], p1: [0.1, 1.45, 4.3], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.6, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '熱はふだんの[5倍]', y: 480, size: 80, border: CY, sub: '全力でふるえたとき' }] : []; },
    note: 'Eyolfsonら 2001（J Appl Physiol）',
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: '約360ワット（試算）', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, 0.05, 0.1, -0.1); shiver(s, s.hero, lt, 0.012);
      const on = lt > 1.4; if (on) heatAt(s, 0.05, 2.0, 0.1, 0.6 + 0.3 * ease(k(lt, 1.4, 2.2)));
      h.face(on ? { lid: 0.3, brow: 0.4, look: [0.3, 0.3], mouth: 'smile' } : { lid: 0.2, brow: -0.6, look: [0, 0], mouth: 'o', open: 0.3 }); } },
  // 3) x10: 3.6 kW = 3.6 stoves
  { sc: 'st', say: ['x10'], pre: 0.12, pal: ['#ff9a5a', '#fff1e4', '#3f6fd8'], show: [], hud: ['10倍', '3.6kW'], hudColor: YEL,
    cam: { p0: [0.0, 1.5, 5.0], p1: [0.0, 1.45, 4.6], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.3, 'comic_pico', -13], [1.5, 'comic_pico', -13], [1.7, 'comic_pico', -13], [1.9, 'comic_pico', -13], [2.4, 'phone_vibe', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '10倍 [3.6キロワット]', y: 480, size: 74, border: YEL, sub: '360ワット×10（試算）' }] : []; },
    note: '電気ストーブ1台 1キロワットで換算',
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: '電気ストーブ3.6台分', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, 0, 0.35); shiver(s, s.hero, lt, 0.03);
      [-1.1, -0.62, 0.62, 1.1].forEach((x, i) => { const o = s.P['stove' + i]; const ap = ease(k(lt, 1.2 + i * 0.2, 1.4 + i * 0.2)); o.visible = ap > 0;
        o.position.set(x, 0, -0.5); o.rotation.set(0, -x * 0.3, 0); o.scale.set(ap, ap * (i === 3 ? 0.6 : 1), ap); });
      heatAt(s, 0, 2.0, 0.3, 0.9); h.face({ lid: 0.2, brow: -0.7, browY: 1, look: [0, 0], mouth: 'o', open: 0.5 }); } },
  // 5) x100: boil a bath in 10 min
  { sc: 'st', say: ['x100'], pre: 0.12, pal: ['#5aa9ff', '#e6f2ff', '#ffd23a'], show: [], hud: ['100倍', '36kW'], hudColor: YEL,
    cam: { p0: [0.0, 1.6, 5.2], p1: [0.0, 1.55, 4.8], l0: [0.0, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'quake', -14], [2.0, 'sparkle', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'お風呂が[約10分]', y: 480, size: 80, border: YEL, sub: '200Lを15℃→40℃（試算）' }] : []; },
    stamps: [{ t: 2.0, text: 'ポカポカ♪', x: 790, y: 1120, rot: 8, color: '#ffffff', size: 60, dur: 1.0 }],
    act(lt, s) { const tb = s.P.tub; tb.visible = true; tb.position.set(0, 0, 0.2); const h = heroAt(s, 0, -0.35); shiver(s, s.hero, lt, 0.07, false);
      h.reach('L', V(-0.3, 0.5, 0.15)); h.reach('R', V(0.3, 0.5, 0.15)); h.hand('L', 'pa'); h.hand('R', 'pa');
      const st = ease(k(lt, 0.8, 2.0)); tb.userData.steam.forEach((m, i) => { m.visible = st > 0.05 && i !== 2; m.position.x = (i - 2) * 0.2; m.position.y = 0.5 + ((lt * 0.5 + i * 0.21) % 1) * 0.7 * st; m.scale.setScalar(0.08 * (0.6 + st)); });
      h.face(lt > 2.0 ? { lid: 0.5, brow: 0.4, look: [0, 0], mouth: 'smile' } : { lid: 0.1, brow: -0.7, look: [0, -0.4], mouth: 'o', open: 0.5 }); } },
  // 6) amplitude 10 cm: friend bounced away
  { sc: 'st', say: ['push'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hero2: true, hud: ['100倍', '振れ幅10cm'], hudColor: YEL,
    cam: { p0: [0.0, 1.55, 5.6], p1: [0.0, 1.5, 5.2], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'phone_vibe', -11], [1.9, 'comic_boyon', -10], [2.2, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '振れ幅[10センチ]', y: 480, size: 80, border: YEL, sub: '最高 時速23キロ（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: '近づくと はね飛ばされる', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.9, text: 'ボヨーン!', x: 790, y: 1080, rot: 8, color: RED, size: 66, dur: 1.0 }],
    act(lt, s) { const h = heroAt(s, -0.7, 0.1, 0.4); shiver(s, s.hero, lt, 0.08); h.face({ lid: 0.1, brow: -0.8, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.5 });
      const h2 = s.hero2.userData; const walk = ease(k(lt, 0.4, 1.8)); const fly = k(lt, 1.85, 3.3);
      s.hero2.position.set(1.2 - 0.38 * walk + 0.9 * fly, 2.0 * fly - 2.0 * fly * fly, 0.1 - 0.4 * fly); s.hero2.position.y = Math.max(0, s.hero2.position.y);
      s.hero2.rotation.set(0, -0.6, -1.2 * fly);
      if (fly > 0) { h2.arm('L', 2.4, 0.9, 0.2); h2.arm('R', 2.4, 0.9, 0.2); h2.hand('L', 'pa'); h2.hand('R', 'pa'); h2.face({ lid: 0, brow: -1, browY: 1, look: [-0.4, 0.2], mouth: 'o', open: 0.9 }); }
      else { h2.reach('L', V(s.hero2.position.x - 0.45, 1.1, 0.35)); h2.hand('L', 'pa'); h2.arm('R', 0.3, 0.4, 0.3); h2.face({ lid: 0.3, brow: 0.3, look: [-0.5, 0], mouth: 'smile' }); } } },
  // 7) x1000: 1 m, 226 km/h -> the room blows away (cold open recall)
  { sc: 'st', say: ['x1000'], pre: 0.12, pal: HOOK, show: [], hud: ['1000倍', '時速226km'], hudColor: RED,
    cam: { p0: [0.0, 1.55, 6.2], p1: [0.0, 1.5, 5.6], l0: [0.0, 1.35, 0] },
    shake: [[1.2, 0.06, 1.6]], lines: [[1.2, 1.6]],
    sfx: [[0.3, 'text_pa', -10], [1.15, 'quake', -10], [1.2, 'text_impact', -11], [1.6, 'whoosh_swing', -12], [2.0, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '最高[時速226キロ]', y: 420, size: 76, border: RED, sub: '振れ幅1m・1秒10往復（試算）' }] : []; },
    stamps: [{ t: 1.25, text: 'ガガガガッ!!', x: 560, y: 1450, rot: -6, color: YEL, size: 80, dur: 1.4 }],
    act(lt, s) { snow(s, lt); const h = bigShake(s, lt, 1.2, 3.0); if (lt < 1.2) blast(s, lt, 99); else if (lt >= 3.0) blast(s, lt, 1.25); if (lt > 3.0) { heatAt(s, 0, 2.05, 0.1, 0.9); h.face({ lid: 0.55, brow: 0.4, look: [0, 0], mouth: 'smile' }); } } },
  // 8) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const h = heroAt(s, 0, 0); h.arm('L', 1.2, 0.3, 1.5); h.arm('R', 1.2, 0.3, 1.5); h.hand('L', 'pa'); h.hand('R', 'pa');
      h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 9) sweat: 5 L/h while it's cold
  { sc: 'st', say: ['sweat'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: [], hud: ['10倍でも', '汗だく'], hudColor: RED,
    cam: { p0: [0.0, 1.55, 4.9], p1: [0.0, 1.5, 4.5], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'phone_vibe', -12], [2.4, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '汗 1時間[5リットル]', y: 480, size: 74, border: RED, sub: '熱を全部 汗で逃がすと（試算）' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: '寒いのに汗だく', x: 540, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { snow(s, lt); const h = heroAt(s, 0, 0.1); shiver(s, s.hero, lt, 0.03); sweat(s, lt, s.hero); heatAt(s, 0, 2.05, 0.1, 0.8);
      const pd = s.P.puddle; pd.visible = true; pd.position.set(0, 0.006, 0.15); pd.scale.set(0.3 + 0.9 * ease(k(lt, 0.5, 3.0)), 1, 0.3 + 0.9 * ease(k(lt, 0.5, 3.0)));
      h.face({ lid: 0.1, brow: -1, browY: 1, look: [0, -0.3], mouth: 'o', open: 0.6 }); } },
  // 10) food: 3,100 kcal/h = 13 bowls of rice
  { sc: 'st', say: ['food'], pre: 0.12, pal: ['#ffcf3a', '#fff8e0', '#d84f3f'], show: [], hud: ['10倍', '1時間'], hudColor: RED,
    cam: { p0: [0.0, 1.55, 5.0], p1: [0.0, 1.5, 4.6], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_pico', -14], [1.5, 'comic_pico', -14], [1.8, 'comic_pico', -14], [2.4, 'comic_eat', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[3100キロカロリー]', y: 480, size: 78, border: RED, sub: '大人の1日分をこえる（試算）' }] : []; },
    note: 'ごはん1杯150g＝234kcalで換算',
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: 'ごはん13杯', x: 540, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const d = s.P.desk; d.visible = true; d.position.set(0, 0, 0.55); d.scale.set(2.2, 1, 1); const h = heroAt(s, 0, -0.05); shiver(s, s.hero, lt, 0.025, false);
      const r = s.P.rice; r.visible = true; r.position.set(0, 0.77, 0.6);
      r.userData.items.forEach((b, i) => { const ap = ease(k(lt, 0.9 + i * 0.1, 1.1 + i * 0.1)); b.visible = ap > 0; const row = i < 7 ? 0 : 1; const col = row ? i - 7 : i;
        b.position.set((col - (row ? 2.5 : 3)) * 0.26, row * 0.1, row ? -0.1 : 0.12); b.scale.setScalar(ap); });
      h.reach('L', V(-0.35, 0.9, 0.5)); h.reach('R', V(0.35, 0.9, 0.5)); h.hand('L', 'gu'); h.hand('R', 'gu');
      h.face(lt > 2.2 ? { lid: 0, brow: -1, browY: 1, look: [0, -0.4], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.2, look: [0, -0.5], mouth: 'smile' }); } },
  // 11) 400G vs a jet pilot's ~9G
  { sc: 'st', say: ['g400'], pre: 0.12, pal: ['#262b58', '#3a4176', '#ffd23a'], dim: 0.95, show: [], hud: ['1000倍', '400G'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 5.6], p1: [0.0, 1.55, 5.2], l0: [0.0, 1.35, 0] },
    shake: [[0.8, 0.04, 1.5]],
    sfx: [[0.3, 'text_pa', -10], [0.8, 'quake', -12], [2.8, 'whoosh_gust', -12], [3.4, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '体にかかる力 [400G]', y: 420, size: 72, border: RED, sub: '振れ幅1m・1秒10往復（試算）' }] : []; },
    note: '戦闘機の操縦士でも約9Gまで',
    tags(lt) { const t0 = 2.8; return lt > t0 ? [{ t: t0, text: '戦闘機の40倍以上', x: 540, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const h = heroAt(s, 0, 0.3); const on = lt > 0.8; shiver(s, s.hero, lt, on ? 0.18 : 0.01);
      if (on) { const sq = 0.12 * Math.abs(jit(lt, 2)); h.head.scale.set(1 + sq, 1 - sq, 1); }
      h.face(on ? { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 } : { lid: 0.4, brow: -0.3, look: [0.4, 0.4], mouth: 'flat' });
      const j = s.P.jet; const fl = k(lt, 2.6, 3.6); j.visible = fl > 0 && fl < 1; j.position.set(-3 + 6 * fl, 2.4, -1.2); j.rotation.set(0, 0, 0.1); } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.45, 4.8], p1: [0.05, 1.45, 4.6], l0: [0, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { snow(s, lt); const h = heroAt(s, -0.05, 0); s.hero.position.x += 0.008 * jit(lt); h.arm('R', 1.6, 0.5, 0.5); h.hand('R', 'choki');
      h.arm('L', 1.5, 0.6, 0.8); h.hand('L', 'pa'); h.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); h.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
// reset the per-character extras every frame
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  if (s.P.desk) s.P.desk.scale.set(1, 1, 1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも寒い日のブルブルが', '[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['ブルブル', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
