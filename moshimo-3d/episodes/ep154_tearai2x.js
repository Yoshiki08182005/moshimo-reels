// ep154_tearai2x (pop / arm A1 体の動作が倍々): もしも手をこするたび2倍速くなったら？
// 型は sp_geppu2x / ep147。台本・数字・小道具は自作。冬の手洗いを入り口に。
// 前提（試算）: ふつう 1秒に2こすり・1こすり10cm（仮定）→ 速さ0.2m/s。n回目は×2ⁿ
//   4回目 ×16 → 1秒に32回（扇風機の強 約1200回転/分=20回転/秒・仮定）
//   8回目 ×256 → 1秒に512回（音波歯ブラシ 約3万回/分≈500回/秒・仮定）
//   1回目0.5秒・毎回半分 → 60回（ふつうの30秒ぶん）でも120回（60秒ぶん）でも合計1秒
//   ウイルス: 60秒もみ洗い＋流水15秒すすぎで残り約0.001%（森ら 2006 感染症学雑誌、厚生労働省の資料で引用）※こすった回数で効くと仮定
//   9回目 102m/s=時速369km（新幹線 約320km/h）/ 10回目 205m/s=時速737km（旅客機 約900km/h）
//   摩擦の熱 0.3×10N×205m/s≈614W（電子レンジ600W） / 11回目 410m/s ÷ 音速340m/s = マッハ1.2
//   泡 1こすり1mL×2ⁿ（仮定）→ 28回までの合計 2²⁹mL≈537m³ ÷ 25mプール300m³ ≈ 1.8杯
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep154_tearai2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#a8e6ff', '#d8f4ff', '#2f9be0'];
const WHITE = M('#ffffff', 0.8), WIN = M('#2c3b6b', 0.3), CERA = M('#f7fbff', 0.35);
const glass = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

function makeSink() { const g = G();
  rbox(1.1, 0.72, 0.56, 0.05, CERA, 0, 0.36, 0, g); rbox(0.86, 0.04, 0.38, 0.02, '#9fd6f0', 0, 0.715, 0.02, g);
  const p = cyl(0.03, 0.03, 0.26, '#c9d2dc', 0, 0.86, -0.22, g); const sp = cyl(0.025, 0.025, 0.2, '#c9d2dc', 0, 0.98, -0.14, g); sp.rotation.x = Math.PI / 2;
  sph(0.05, '#ff5a4f', 0.16, 0.76, -0.2, g); sph(0.05, '#35a7ff', -0.16, 0.76, -0.2, g);
  rbox(0.14, 0.1, 0.08, 0.03, '#ffd6e6', 0.4, 0.77, -0.15, g); return g; }
function makeFoam() { const g = G(), r = rng(11);
  for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, rad = 0.6 + r() * 1.5; let x = Math.cos(a) * rad, z = Math.sin(a) * rad * 0.8 - 0.3;
    if (Math.abs(x) < 0.6 && z > -0.6) { x += Math.sign(x || 1) * 0.7; }
    const s = 0.22 + r() * 0.35; const b = sph(s, WHITE, x, s * 0.7 + r() * 1.2, z, g); b.userData.d = r(); b.userData.s = s; }
  return g; }
function makeBlur() { const g = G(); const a = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), glass('#ffffff', 0.5)); a.scale.set(0.2, 0.14, 0.12); g.add(a);
  for (const [r, y] of [[0.24, 0.02], [0.3, -0.03]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 6, 24, Math.PI * 0.7), glass('#ffffff', 0.8)); t.rotation.z = 0.6; t.position.y = y; g.add(t); }
  g.userData.core = a; return g; }
function makeFan() { const g = G(); cyl(0.2, 0.24, 0.06, '#e8eef5', 0, 0.03, 0, g); cyl(0.03, 0.03, 0.85, '#e8eef5', 0, 0.45, 0, g);
  const h = G(); h.position.set(0, 0.95, 0.05); g.add(h); h.add(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.02, 8, 30), M('#9fd6f0')));
  const bl = G(); h.add(bl); for (let i = 0; i < 3; i++) { const b = sph(0.12, '#35a7ff', 0, 0, 0, bl, 0.55, 1.1, 0.12); b.position.set(Math.sin(i * 2.09) * 0.14, Math.cos(i * 2.09) * 0.14, 0); b.rotation.z = -i * 2.09; }
  sph(0.05, '#ffffff', 0, 0, 0.02, h); g.userData.bl = bl; return g; }
function makeBrush() { const g = G(); caps(0.045, 0.28, '#ffffff', 0, 0, 0, g); rbox(0.03, 0.05, 0.03, 0.01, '#35d0ff', 0, 0.06, 0.045, g);
  cyl(0.015, 0.015, 0.16, '#ffffff', 0, 0.26, 0, g); rbox(0.04, 0.06, 0.04, 0.01, '#8fe0a8', 0, 0.36, 0.02, g); return g; }
function makeWatch() { const g = G(); const d = cyl(0.42, 0.42, 0.1, '#ff8a3a', 0, 0, 0, g); d.rotation.x = Math.PI / 2;
  const f = cyl(0.36, 0.36, 0.02, '#ffffff', 0, 0, 0.055, g); f.rotation.x = Math.PI / 2; cyl(0.06, 0.06, 0.12, '#ff8a3a', 0, 0.5, 0, g);
  for (let i = 0; i < 12; i++) rbox(0.02, 0.05, 0.01, 0.005, '#3a3d45', Math.sin(i * 0.52) * 0.3, Math.cos(i * 0.52) * 0.3, 0.07, g);
  const hd = G(); hd.position.z = 0.08; g.add(hd); rbox(0.025, 0.3, 0.01, 0.01, RED, 0, 0.13, 0, hd); g.userData.hand = hd; return g; }
function makeGerms() { const g = G(), r = rng(5); for (let i = 0; i < 12; i++) { const c = G(); const a = i / 12 * Math.PI * 2;
    c.position.set(Math.cos(a) * (0.32 + r() * 0.12), Math.sin(a) * (0.22 + r() * 0.1), 0.05 + r() * 0.1); sph(0.05, '#7ad35a', 0, 0, 0, c);
    for (let j = 0; j < 5; j++) sph(0.016, '#4f9f3a', Math.cos(j * 1.25) * 0.055, Math.sin(j * 1.25) * 0.055, 0, c);
    sph(0.01, '#222', -0.015, 0.012, 0.045, c); sph(0.01, '#222', 0.015, 0.012, 0.045, c); c.userData.d = r(); g.add(c); } return g; }
function makeJet() { const j = G(), f = caps(0.17, 1.1, '#ffffff', 0, 0, 0, j); f.rotation.z = Math.PI / 2;
  rbox(0.34, 0.04, 1.5, 0.02, '#35a7ff', 0.05, -0.04, 0, j); rbox(0.22, 0.04, 0.6, 0.02, '#35a7ff', 0.6, 0.02, 0, j); rbox(0.26, 0.34, 0.04, 0.02, '#35a7ff', 0.62, 0.2, 0, j);
  for (let i = 0; i < 6; i++) sph(0.035, WIN, -0.42 + i * 0.16, 0.07, 0.165, j); sph(0.07, WIN, -0.62, 0.06, 0.1, j, 1.3, 0.8, 0.8); return j; }
function makeTrain() { const t = G(); const b = caps(0.16, 1.4, '#ffffff', 0, 0, 0, t); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, 0.9);
  rbox(1.7, 0.04, 0.3, 0.01, '#2f6fd8', 0, -0.04, 0.02, t); for (let i = 0; i < 8; i++) rbox(0.1, 0.06, 0.02, 0.01, WIN, -0.6 + i * 0.16, 0.06, 0.15, t); return t; }
function makeMirror() { const g = G(); rbox(0.9, 1.0, 0.05, 0.04, '#ffc533', 0, 0, 0, g); rbox(0.8, 0.9, 0.02, 0.02, M('#cfeeff', 0.15), 0, 0, 0.03, g);
  const r = rng(3); for (let i = 0; i < 14; i++) sph(0.03 + r() * 0.03, M('#7cc8ff', 0.2), -0.35 + r() * 0.7, -0.4 + r() * 0.8, 0.05, g, 1, 1.4, 0.5); return g; }
function makeMicro() { const g = G(); rbox(0.8, 0.5, 0.5, 0.04, '#f4f4f0', 0, 0.25, 0, g); rbox(0.5, 0.36, 0.02, 0.02, '#2b2f45', -0.1, 0.25, 0.25, g);
  const w = rbox(0.44, 0.3, 0.01, 0.02, basic('#ffb34a'), -0.1, 0.25, 0.262, g); for (let i = 0; i < 3; i++) sph(0.025, '#3a3d45', 0.28, 0.36 - i * 0.1, 0.26, g); g.userData.win = w; return g; }
function makeRings() { const g = G(); for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 8, 40), glass('#ffffff', 0.7)); g.add(t); } return g; }
function makeDrops() { const g = G(), r = rng(9); for (let i = 0; i < 16; i++) { const d = sph(0.035, M('#5ab8ff', 0.2), 0, 0, 0, g, 1, 1, 1.8); d.userData.v = [(r() - 0.5) * 3.2, 0.4 + r() * 1.4, 0.6 + r() * 1.2]; } return g; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('sink', makeSink()); reg('foam', makeFoam()); reg('blur', makeBlur()); reg('fan', makeFan()); reg('brush', makeBrush()); reg('watch', makeWatch());
  reg('germs', makeGerms()); reg('jet', makeJet()); reg('train', makeTrain()); reg('mirror', makeMirror()); reg('micro', makeMicro()); reg('rings', makeRings()); reg('drops', makeDrops());
}
const PROPS = ['sink', 'foam', 'blur', 'fan', 'brush', 'watch', 'germs', 'jet', 'train', 'mirror', 'micro', 'rings', 'drops'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
function at2(s, x, z, sc = 1, ry = -0.4) { const w = s.hero2; w.visible = true; w.position.set(x, 0, z); w.rotation.set(0, ry, 0); w.scale.setScalar(sc); return w.userData; }
const shock = (u, look = [0, 0]) => u.face({ lid: 0, brow: -1, browY: 1, look, mouth: 'o', open: 1 });
const happy = (u, look = [0, 0.1]) => u.face({ lid: 0.45, brow: 0.6, look, mouth: 'smile' });
// rubbing hands in front of the chest; hz = strokes per second (aliasing at high hz reads as frantic jitter)
function rub(u, s, lt, hz, blur = 0) {
  const o = 0.07 * Math.sin(lt * hz * Math.PI * 2), c = facePt(s, 0, -0.6, 0.4);
  u.reach('L', c.clone().add(V(-0.07 + o, 0.02, 0))); u.reach('R', c.clone().add(V(0.07 + o, -0.01, 0))); u.hand('L', 'pa'); u.hand('R', 'pa');
  const b = s.P.blur; if (blur > 0) { b.visible = true; b.position.copy(c); b.scale.setScalar((0.6 + 0.8 * blur) * s.hero.scale.x); b.rotation.z = lt * 20; } return c; }

// cold-open event (replayed in "awa"): rubbing speeds up -> foam explodes out of the sink -> friend is blown away
function burst(lt, s, t0, push = false) {
  const u = heroAt(s, 0, 0, 0, 0); const sk = s.P.sink; sk.visible = true; sk.position.set(0, 0, 0.62);
  const sp = k(lt, t0 - 0.3, t0); rub(u, s, lt, 2 + 30 * sp, sp);
  const f = s.P.foam; f.visible = lt > t0; const g = ease(k(lt, t0, t0 + 0.7));
  f.children.forEach(b => { const e = clamp(g * 1.4 - b.userData.d * 0.4); b.visible = e > 0.02; b.scale.setScalar(Math.max(0.01, b.userData.s * e)); });
  f.scale.setScalar(0.15 + 0.85 * g); f.position.y = -0.1 * (1 - g);
  const fly = ease(k(lt, t0 + 0.12, t0 + 1.2)); const v = at2(s, 1.05 + 3.2 * fly, 0.3 - 0.8 * fly, 1, -0.5 - 6 * fly); s.hero2.position.y = 3.2 * fly - 1.2 * fly * fly; s.hero2.rotation.z = -5 * fly; s.hero2.visible = fly < 0.97;
  v.arm('L', 2.6, 0.8, 0.2); v.arm('R', 2.6, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); if (lt > t0) shock(v, [-0.3, 0.5]); else v.face({ lid: 0.2, brow: 0.3, look: [-0.5, 0], mouth: 'smile' });
  const R = s.P.rings; R.visible = lt > t0 && lt < t0 + 0.7; R.position.copy(facePt(s, 0, -0.6, 0.45)); R.children.forEach((r, i) => { const e = k(lt, t0 + i * 0.12, t0 + 0.5 + i * 0.12); r.scale.setScalar(0.3 + 2.5 * e); r.material.opacity = 0.7 * (1 - e); });
  if (lt < t0) u.face({ lid: 0.3, brow: 0.5, look: [0, -0.5], mouth: 'smile' });
  else if (!push || lt < t0 + 1.5) { shock(u, [0.6, 0.2]); }
  return u;
}
const plan = [
  // 0) cold open: rub rub -> foam explosion -> friend flies away -> push in on the face "…ピカピカ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0, 1.7, 7.4], p1: [0.05, 1.5, 2.9], l0: [0, 1.15, 0], l1: [0, 1.38, 0], hold: 1.5, dur: 2.2 },
    shake: [[0.3, 0.07, 0.6]], lines: [[0.25, 0.6], [0.5, 0.5]],
    sfx: [[0.0, 'whoosh_swing', -13], [0.15, 'zap_small', -12], [0.3, 'impact_doon', -10], [0.4, 'comic_boyon', -11], [0.6, 'whoosh_gust', -11], [1.0, 'comic_surprise', -12], [2.25, 'sparkle', -11]],
    stamps: [{ t: 0.1, text: 'シュシュシュ!!', x: 300, y: 1320, rot: -6, color: YEL, size: 80, dur: 0.6 },
      { t: 0.3, text: 'ボフッ!!', x: 790, y: 560, rot: 8, color: RED, size: 92, dur: 0.9 },
      { t: 2.2, text: '…ピカピカ♪', x: 540, y: 1330, rot: -4, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const u = burst(lt, s, 0.3, true);
      if (lt > 1.8) { s.P.blur.visible = false; u.arm('L', 2.5, 0.35, 0.9); u.arm('R', 2.5, 0.35, 0.9); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.z = 0.12 * ease(k(lt, 1.9, 2.3)); u.face({ lid: 0.55, brow: 0.7, look: [0.05, 0.05], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.2], p1: [0.1, 1.55, 4.8], l0: [0.05, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.4, 'comic_boyon', -12]],
    stamps: [{ t: 2.4, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0, 0.15); const sk = s.P.sink; sk.visible = true; sk.position.set(-0.1, 0, 0.62); sk.rotation.y = 0.15;
      rub(u, s, lt, lt > 2.4 ? 6 : 2, lt > 2.4 ? 0.3 : 0); if (lt > 2.4) shock(u, [0.2, -0.4]); else happy(u, [0.1, -0.4]); } },
  // 2) 4th: x16, faster than a fan
  { sc: 'st', say: ['f4'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['こする速さ', '×16'],
    cam: { p0: [0.2, 1.6, 5.6], p1: [0.2, 1.6, 5.2], l0: [0.25, 1.2, 0] },
    note: 'ふつう1秒に2回（仮定）・扇風機 約20回転/秒',
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_swing', -13], [1.9, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '4回目で[16倍]', y: 450, size: 88, border: CY, sub: '1秒に2回×2⁴＝32回（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.f4 + 1.8; return lt > t0 ? [{ t: t0, text: 'ふつう 扇風機 1秒20回転', x: 320, y: 1060, h: 80, bg: '#ffffff' }, { t: t0 + 0.4, text: 'あなた 1秒32回', x: 730, y: 1160, h: 90, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.4, 0, 0.2, 0.25); rub(u, s, lt, 9, 0.5);
      const f = s.P.fan; f.visible = true; f.position.set(0.8, 0, 0.1); f.rotation.y = -0.4; f.userData.bl.rotation.z = -lt * 7;
      u.face(lt > 1.6 ? { lid: 0.5, brow: 0.8, look: [0.6, 0], mouth: 'smile' } : { lid: 0.1, brow: 0.3, look: [0, -0.5], mouth: 'o', open: 0.5 }); } },
  // 3) 8th: 512 per second, like an electric toothbrush
  { sc: 'st', say: ['f8'], pre: 0.12, pal: ['#c8f0e0', '#e6fbf2', '#2cb5a0'], show: [], hud: ['こする速さ', '×256'], hero2: true,
    cam: { p0: [0.05, 1.6, 5.6], p1: [0.05, 1.6, 5.2], l0: [0.05, 1.25, 0] },
    note: '音波歯ブラシ 約3万回/分＝約500回/秒（仮定）',
    sfx: [[0.3, 'text_pa', -10], [0.6, 'zap_small', -14], [2.4, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1秒に[512回]', y: 450, size: 88, border: CY, sub: '8回目：2回×2⁸（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.f8 + 2.3; return lt > t0 ? [{ t: t0, text: '電動歯ブラシなみ', x: 540, y: 1110, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.62, 0, 0.2, 0.3); rub(u, s, lt, 13, 0.8); u.body.position.x = 0.01 * Math.sin(lt * 60);
      const v = at2(s, 0.68, 0.3, 1, -0.35); const bp = facePt(s, -0.32, -0.35, 0.42, s.hero2); v.reach('R', bp); v.hand('R', 'gu'); v.arm('L', 0.4, 0.4, 0.3); v.hand('L', 'pa');
      const b = s.P.brush; b.visible = true; b.position.copy(bp).add(V(0.015 * Math.sin(lt * 70), 0.06, 0)); b.rotation.set(0, 0, 0.35);
      if (lt > 2.2) shock(v, [-0.7, -0.2]); else v.face({ lid: 0.3, brow: 0.3, look: [-0.6, -0.2], mouth: 'smile' });
      u.face({ lid: 0.6, brow: 0.8, look: [0.4, 0], mouth: 'smile' }); } },
  // 4) 30 s hand wash in 1 s
  { sc: 'st', say: ['f60'], pre: 0.12, pal: ['#ffd6a0', '#fff1e0', '#ff7a2f'], show: [], hud: ['手洗い', '1秒'],
    cam: { p0: [0.2, 1.6, 5.4], p1: [0.2, 1.55, 5.0], l0: [0.25, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.5, 'countdown_tick', -13], [1.6, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '30秒→[1秒]', y: 450, size: 92, border: CY, sub: '1回目0.5秒・毎回半分→60回で1秒（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.f60 + 1.4; return lt > t0 ? [{ t: t0, text: 'ふつう 30秒', x: 290, y: 1450, h: 72, bg: '#ffffff' }, { t: t0 + 0.4, text: 'あなた 1秒', x: 760, y: 1450, h: 90, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.45, 0, 0.2, 0.25); const w = s.P.watch; w.visible = true; w.position.set(0.72, 1.35, 0.1); w.rotation.y = -0.3;
      w.userData.hand.rotation.z = -Math.PI * 2 * ease(k(lt, 0.4, 1.4));
      if (lt < 1.4) { rub(u, s, lt, 15, 0.8); u.face({ lid: 0.2, brow: 0.4, look: [0, -0.5], mouth: 'o', open: 0.4 }); }
      else { u.arm('L', 2.5, 0.4, 0.8); u.arm('R', 2.5, 0.4, 0.8); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.55, brow: 0.8, look: [0.2, 0.1], mouth: 'smile' }); } } },
  // 5) virus down to 1/100,000
  { sc: 'st', say: ['virus'], pre: 0.12, pal: ['#d8ffd0', '#f4fff0', '#3aa84a'], show: [], hud: ['ウイルス', '10万分の1'],
    cam: { p0: [0.0, 1.5, 4.6], p1: [0.0, 1.45, 4.3], l0: [0.0, 1.15, 0] },
    note: '森ら 2006 感染症学雑誌（厚労省資料）',
    sfx: [[0.3, 'text_pa', -10], [0.8, 'vanish_hyun', -12], [1.4, 'sparkle', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ウイルス[10万分の1]', y: 450, size: 80, border: CY, sub: '60秒もみ洗い＋すすぎで残り0.001%' }] : []; },
    tags(lt) { const t0 = this.lt.virus + 1.6; return lt > t0 ? [{ t: t0, text: '60秒ぶんを1秒で', x: 540, y: 1110, h: 88, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0, 0, 0, 0); const c = rub(u, s, lt, 14, 0.7);
      const gm = s.P.germs; gm.visible = true; gm.position.copy(c); gm.children.forEach(g => { const e = ease(k(lt, 0.5 + g.userData.d * 0.8, 0.8 + g.userData.d * 0.8)); g.scale.setScalar(Math.max(0.001, 1 - e)); g.position.z = 0.1 + 0.4 * e; g.visible = e < 0.98; });
      u.face(lt > 1.3 ? { lid: 0.5, brow: 0.8, look: [0.1, 0.2], mouth: 'smile' } : { lid: 0.1, brow: -0.6, look: [0, -0.6], mouth: 'flat' }); } },
  // 6) 10th: hands at 740 km/h, a jet passes by
  { sc: 'st', say: ['f10'], pre: 0.12, pal: ['#b8c8ff', '#e6ecff', '#7a4cff'], show: [], hud: ['手の速さ', '時速740km'], hudColor: YEL,
    cam: { p0: [0.05, 1.6, 5.8], p1: [0.05, 1.55, 5.4], l0: [0.05, 1.3, 0] },
    note: '1こすり10cm（仮定）・旅客機 約900km/h',
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_gust', -11], [2.2, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '時速[740km]', y: 450, size: 92, border: CY, sub: '10回目：0.2m/s×2¹⁰（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.f10 + 2.0; return lt > t0 ? [{ t: t0, text: 'ほぼ旅客機', x: 540, y: 1110, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.3, 0.15); rub(u, s, lt, 17, 1); u.body.position.x = 0.012 * Math.sin(lt * 70);
      const j = s.P.jet; j.visible = true; j.scale.setScalar(0.55); const a = k(lt, 0.8, 2.4); j.position.set(3.2 - 6.4 * a, 2.35, -1.2); j.visible = a > 0 && a < 1;
      u.head.rotation.y = -0.4 * Math.sin(Math.PI * a);
      u.face(lt > 1.2 ? { lid: 0, brow: 0.5, look: [0.4 - 0.8 * a, 0.6], mouth: 'o', open: 0.7 } : { lid: 0.4, brow: 0.8, look: [0, -0.4], mouth: 'smile' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.hand('R', 'pa'); shock(u, [0, 0.1]); } },
  // 8) splash at 370 km/h, faster than a bullet train
  { sc: 'st', say: ['splash'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#3f8fd8'], show: [], hud: ['水しぶき', '時速370km'], hudColor: RED, hero2: true,
    cam: { p0: [0.1, 1.6, 5.8], p1: [0.1, 1.55, 5.4], l0: [0.1, 1.25, 0] },
    note: '9回目 102m/s（試算）・新幹線 約320km/h',
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_slide', -12], [1.4, 'comic_tsukkomi', -12], [2.6, 'whoosh_gust', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '水しぶき[時速370km]', y: 450, size: 78, border: RED, sub: '0.2m/s×2⁹（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.splash + 2.4; return lt > t0 ? [{ t: t0, text: '新幹線より速い', x: 540, y: 1110, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.4, text: 'ビシャッ!!', x: 800, y: 900, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.62, 0, 0.1, 0.3); const sk = s.P.sink; sk.visible = true; sk.position.set(-0.62, 0, 0.72); sk.rotation.y = 0.3; const c = rub(u, s, lt, 16, 0.9);
      const m = s.P.mirror; m.visible = true; m.position.set(-0.62, 1.95, -0.6);
      const d = s.P.drops; d.visible = lt > 0.6; const f = (lt - 0.6) % 0.9; d.position.copy(c); d.children.forEach(o => { const v = o.userData.v; o.position.set(v[0] * f + 0.6 * f, v[1] * f - 2 * f * f, v[2] * f * 0.5); });
      const tr = s.P.train; tr.visible = true; tr.scale.setScalar(0.7); const a = k(lt, 2.4, 4.2); tr.position.set(-3 + 6 * a, 0.25, -1.4); tr.visible = a > 0 && a < 1;
      const v = at2(s, 0.68, 0.4, 1, -0.4); v.body.position.x = lt > 1.4 ? 0.01 * Math.sin(lt * 40) : 0;
      if (lt > 1.3) { v.arm('L', 1.3, 0.6, 1.6); v.arm('R', 1.3, 0.6, 1.6); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.9, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.6 }); }
      else { v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 0.3, 0.3, 0.2); v.face({ lid: 0.3, brow: 0.3, look: [-0.6, 0], mouth: 'smile' }); }
      u.face({ lid: 0.1, brow: -0.6, look: [0.6, 0], mouth: 'o', open: 0.5 }); } },
  // 9) palms = microwave 600 W
  { sc: 'st', say: ['heat'], pre: 0.12, pal: ['#ffd0c0', '#fff0ea', '#ff5a4f'], show: [], hud: ['手のひら', '600W'], hudColor: RED,
    cam: { p0: [0.1, 1.55, 5.3], p1: [0.1, 1.5, 4.9], l0: [0.12, 1.25, 0] },
    note: '摩擦0.3×押す力10N×205m/s（仮定）',
    sfx: [[0.3, 'text_pa', -10], [0.9, 'zap_small', -13], [1.6, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '手のひら[600W]', y: 450, size: 88, border: RED, sub: '10回目の摩擦の熱（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.heat + 1.4; return lt > t0 ? [{ t: t0, text: '電子レンジと同じ', x: 540, y: 1110, h: 92, bg: YEL }] : []; },
    stamps: [{ t: 1.6, text: 'アチチッ!!', x: 300, y: 980, rot: -8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.45, 0, 0.2, 0.25); const mw = s.P.micro; mw.visible = true; mw.position.set(0.78, 0.55, 0.0); mw.rotation.y = -0.35;
      const b = s.P.blur; if (lt < 1.5) { rub(u, s, lt, 17, 1); b.userData.core.material.color.set('#ff8a5a'); u.face({ lid: 0.2, brow: -0.5, look: [0, -0.5], mouth: 'flat' }); }
      else { const sh = 0.05 * Math.sin(lt * 30); u.reach('L', facePt(s, -0.35 + sh, -0.2, 0.45)); u.reach('R', facePt(s, 0.35 - sh, -0.2, 0.45)); u.hand('L', 'pa'); u.hand('R', 'pa'); shock(u, [0.2, 0]); } } },
  // 10) 11th: mach 1.2 -> sonic boom in the night
  { sc: 'st', say: ['mach'], pre: 0.12, pal: ['#3a3f6c', '#5a5f8c', '#ffd23a'], show: [], hud: ['手の速さ', 'マッハ1.2'], hudColor: RED, hero2: true, dim: 0.8,
    cam: { p0: [0.0, 1.6, 5.9], p1: [0.0, 1.55, 5.4], l0: [0.0, 1.25, 0] },
    shake: [[1.5, 0.06, 0.5]], lines: [[1.5, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_swing', -12], [1.5, 'impact_doon', -10], [2.4, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '音速[突破]', y: 450, size: 92, border: RED, sub: '11回目 410m/s÷音速340m/s（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.mach + 2.2; return lt > t0 ? [{ t: t0, text: '夜中の手洗いで ご近所ドーン', x: 540, y: 1450, h: 86, bg: YEL }] : []; },
    stamps: [{ t: 1.5, text: 'ドーン!!', x: 780, y: 820, rot: 8, color: YEL, size: 90, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.62, 0, 0.2, 0.3); const c = rub(u, s, lt, 19, 1);
      const R = s.P.rings; R.visible = lt > 1.5 && lt < 2.4; R.position.copy(c); R.children.forEach((r, i) => { const e = k(lt, 1.5 + i * 0.1, 2.1 + i * 0.1); r.scale.setScalar(0.3 + 2.2 * e); r.material.opacity = 0.7 * (1 - e); });
      const v = at2(s, 0.7, 0.3, 1, -0.35); if (lt > 1.5) { v.reach('L', facePt(s, -0.42, 0, 0.05, s.hero2)); v.reach('R', facePt(s, 0.42, 0, 0.05, s.hero2)); v.hand('L', 'pa'); v.hand('R', 'pa'); shock(v, [-0.5, 0]); }
      else { v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 0.3, 0.3, 0.2); v.face({ lid: 0.85, brow: 0.2, look: [0, -0.3], mouth: 'flat' }); }
      if (lt > 1.5) shock(u, [0.5, 0]); else u.face({ lid: 0.3, brow: 0.6, look: [0, -0.5], mouth: 'smile' }); } },
  // 11) 28th: foam = 2 pools, friend swept away (replay of the cold open)
  { sc: 'st', say: ['awa'], pre: 0.12, pal: HOOK, show: [], hud: ['泡', 'プール2杯'], hudColor: RED, hero2: true,
    cam: { p0: [0, 1.7, 7.4], p1: [0, 1.7, 7.0], l0: [0, 1.15, 0] },
    note: '1こすり泡1mL×2ⁿ・25mプール300m³（仮定）',
    shake: [[1.2, 0.06, 0.5]], lines: [[1.2, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.2, 'impact_doon', -11], [1.4, 'comic_boyon', -12], [2.6, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '泡[プール2杯]', y: 450, size: 92, border: RED, sub: '28回目までの合計 約540m³（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.awa + 2.6; return lt > t0 ? [{ t: t0, text: '友だちが泡で流される', x: 540, y: 1110, h: 88, bg: YEL }] : []; },
    stamps: [{ t: 1.2, text: 'ボフッ!!', x: 790, y: 700, rot: 8, color: RED, size: 80, dur: 0.8 }],
    act(lt, s) { burst(lt, s, 1.2); } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.2], p1: [0.05, 1.55, 4.9], l0: [0.1, 1.35, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1090, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1090, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1400, h: 64, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1478, h: 60, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); u.arm('R', 2.8, 0.3, 0.1); u.hand('R', 'pa');
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.P.blur.userData.core.material.color.set('#ffffff');
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[手をこする]たび', '[2倍]速くなったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['こする速さ', '×2ずつ'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
