// ep140_hamigaki2x (pop / arm A1 体の動作が倍々): もしも歯みがきが1秒ごとに2倍速くなったら？
// 型は sp_geppu2x / ep139。台本・数字・小道具は自作。
// 前提（試算）: 1秒目は1秒に4往復、片道1cm（1往復2cm）、ふつうの歯みがき3分（すべて仮定）。n秒目 = 4×2^(n-1) 往復/秒
//   5秒目 64往復/秒（=64Hz、低い「ド」65Hz付近）/ 8秒目 512往復/秒＝30,720回/分（音波歯ブラシ 約31,000回/分：フィリップス公表値）
//   3分ぶん 4×180=720往復、8秒までの合計 4×(2^8-1)=1,020往復 → 8秒で終わる
//   毛先の平均の速さ 0.02m×往復数：11秒目 4,096→81.9m/s=時速295km / 13秒目 16,384→秒速328m（音速 約340m/s）/ 14秒目 32,768Hz（人の可聴域 約2万Hzまで）
//   腕で振れるのは1秒に10往復まで（仮定）→ 3秒目 16往復で追いつかない / 10秒目 2,048Hz
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep140_hamigaki2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#9fe3e0', '#eefcfb', '#2fb3a8'];
const WH = M('#ffffff', 0.85), FOAM = M('#ffffff', 0.95), BL = M('#2f8cff', 0.4), MINT = M('#7fe0d0', 0.4), PK = M('#ff7aa8', 0.4), GR = M('#c9d1da', 0.3);
const DOGC = [M('#c98a4b', 0.7), M('#f2efe8', 0.7), M('#6b4a32', 0.7)], DK = M('#23262e', 0.4);
const rnd = (i, j = 0) => { const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // toothbrush: head (bristles) at origin, handle along +x
  reg('brush', (() => { const g = G(); const h = cyl(0.022, 0.026, 0.34, BL, 0.2, 0, 0, g); h.rotation.z = Math.PI / 2;
    rbox(0.1, 0.04, 0.03, 0.012, BL, 0.0, 0, 0, g); rbox(0.09, 0.05, 0.05, 0.01, WH, 0.0, 0.0, 0.035, g); rbox(0.05, 0.05, 0.051, 0.01, MINT, -0.02, 0.0, 0.036, g); return g; })());
  reg('ebrush', (() => { const g = G(); cyl(0.04, 0.045, 0.3, PK, 0, -0.1, 0, g); cyl(0.015, 0.02, 0.12, PK, 0, 0.1, 0, g); rbox(0.05, 0.06, 0.05, 0.015, WH, 0, 0.18, 0.02, g);
    sph(0.018, WH, 0, -0.05, 0.04, g); return g; })());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 26; i++) g.userData.items.push(sph(0.05 + 0.04 * rnd(i, 2), FOAM, 0, 0, 0, g)); reg('foam', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 40), basic('#ffffff')); g.add(r); g.userData.items.push(r); } reg('rings', g); }
  reg('sink', (() => { const g = G(); rbox(1.5, 0.85, 0.7, 0.06, WH, 0, 0.42, 0, g); rbox(1.2, 0.06, 0.5, 0.05, GR, 0, 0.86, 0.02, g); cyl(0.03, 0.03, 0.25, GR, 0, 1.0, -0.25, g);
    rbox(1.3, 1.1, 0.05, 0.05, M('#cfeff5', 0.1), 0, 1.75, -0.33, g); rbox(0.1, 0.18, 0.1, 0.03, PK, 0.5, 0.98, 0.05, g); return g; })());
  reg('wclock', (() => { const g = G(); cyl(0.32, 0.32, 0.06, WH, 0, 0, 0, g).rotation.x = Math.PI / 2; const t = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 8, 40), M('#ff9a2f', 0.4)); g.add(t);
    const hd = G(); rbox(0.03, 0.24, 0.02, 0.01, DK, 0, 0.11, 0, hd); hd.position.z = 0.04; g.add(hd); g.userData.hand = hd; return g; })());
  reg('train', (() => { const g = G(); rbox(3.2, 0.5, 0.5, 0.2, WH, 0, 0, 0, g); sph(0.25, WH, -1.6, -0.02, 0, g, 2.4, 0.95, 1); rbox(3.0, 0.07, 0.51, 0.03, BL, 0.1, -0.1, 0, g);
    rbox(0.5, 0.12, 0.51, 0.05, DK, -1.6, 0.1, 0, g); return g; })());
  for (let d = 0; d < 3; d++) reg('dog' + d, (() => { const g = G(); const c = DOGC[d];
    caps(0.15, 0.32, c, 0, 0.36, 0, g).rotation.z = Math.PI / 2; sph(0.17, c, -0.3, 0.56, 0, g); sph(0.08, c, -0.44, 0.52, 0, g, 1, 0.8, 0.9); sph(0.03, DK, -0.52, 0.55, 0, g);
    sph(0.022, DK, -0.36, 0.62, 0.11, g); sph(0.022, DK, -0.36, 0.62, -0.11, g);
    for (const z of [-1, 1]) { const e = sph(0.07, DOGC[2], -0.24, 0.7, z * 0.12, g, 0.5, 1.3, 0.8); e.rotation.x = z * 0.4; }
    for (const [x, z] of [[-0.18, 0.08], [-0.18, -0.08], [0.18, 0.08], [0.18, -0.08]]) caps(0.045, 0.14, c, x, 0.13, z, g);
    const t = caps(0.035, 0.16, c, 0.3, 0.5, 0, g); t.rotation.z = -0.7; g.userData.tail = t; return g; })());
}
const PROPS = ['brush', 'ebrush', 'foam', 'rings', 'sink', 'wclock', 'train', 'dog0', 'dog1', 'dog2'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const mouth = (s, w = s.hero) => facePt(s, 0, -0.2, 0.44, w);
// brush in mouth: f = visible strokes per second, amp in m, returns head pos
function brushing(s, lt, f = 4, amp = 0.05, w = s.hero, jit = 0) {
  const u = w.userData; const b = s.P.brush; b.visible = true;
  const off = amp * Math.sin(lt * f * Math.PI * 2) + (jit ? (rnd(Math.floor(lt * 60)) - 0.5) * jit : 0);
  const dir = V(1, 0, 0).applyEuler(w.rotation);
  const p = mouth(s, w).add(V(0, 0, 0.02)).add(dir.clone().multiplyScalar(0.03 + off));
  b.position.copy(p); b.rotation.set(0, w.rotation.y, 0);
  u.reach('R', p.clone().add(dir.multiplyScalar(0.33))); u.hand('R', 'gu'); return p;
}
function foamBeard(s, lt, n = 12, w = s.hero) { const g = s.P.foam; g.visible = true; g.position.set(0, 0, 0);
  g.userData.items.forEach((d, i) => { d.visible = i < n; const a = (i / n) * Math.PI * 1.6 + Math.PI * 1.2; d.position.copy(facePt(s, 0.2 * Math.cos(a), -0.24 + 0.08 * Math.sin(a) - 0.04, 0.4, w)); d.scale.setScalar(0.05 + 0.02 * rnd(i, 3) + 0.004 * Math.sin(lt * 6 + i)); }); }
function foamBurst(s, e, w = s.hero) { const g = s.P.foam; g.visible = true; g.position.set(0, 0, 0); const c = mouth(s, w);
  g.userData.items.forEach((d, i) => { d.visible = true; const a = rnd(i) * Math.PI * 2, el = (rnd(i, 1) - 0.3) * 1.4, r = e * (0.6 + 2.6 * rnd(i, 2));
    d.position.set(c.x + Math.cos(a) * Math.cos(el) * r, c.y + Math.sin(el) * r, c.z + Math.abs(Math.sin(a)) * r * 0.5); d.scale.setScalar(0.06 + 0.12 * e * rnd(i, 4)); }); }
function ringsAt(s, lt, p, speed = 1, size = 0.9, n = 4) { const g = s.P.rings; g.visible = true; g.position.copy(p);
  g.userData.items.forEach((r, i) => { const ph = (lt * speed + i / n) % 1; r.visible = i < n; r.scale.setScalar(0.1 + size * ph); r.material.opacity = 1 - ph; r.material.transparent = true; }); }
function dogAt(s, i, x, z, ry, lt) { const d = s.P['dog' + i]; d.visible = true; d.position.set(x, 0.04 * Math.abs(Math.sin(lt * 14 + i)), z); d.rotation.set(0, ry, 0); d.userData.tail.rotation.z = -0.7 + 0.5 * Math.sin(lt * 20 + i); return d; }

// cold open (replayed in b13): mouth-boom, foam explodes, friend is blown away
function boom(lt, s, t0) {
  const on = lt >= t0; const e = ease(k(lt, t0, t0 + 0.5)), e2 = k(lt, t0, t0 + 1.1);
  const u = heroAt(s, -0.6, 0, 0.5, 0.35); const sk = s.P.sink; sk.visible = true; sk.position.set(-0.6, 0, -0.55); sk.rotation.set(0, 0.35, 0);
  const w = s.hero2; w.visible = true; w.position.set(0.85 + 4.0 * e2 * e2, 2.6 * Math.sin(Math.PI * 0.5 * e2), 0.1 - 0.5 * e2); w.rotation.set(0, -0.35, -3 * e2);
  const v = w.userData; v.arm('L', 2.6, 0.6, 0.3); v.arm('R', 2.6, 0.6, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
  v.face(on ? { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.2, look: [-0.6, 0], mouth: 'o', open: 0.2 });
  if (!on) { brushing(s, lt, 12, 0.03, s.hero, 0.03); ringsAt(s, lt, mouth(s), 3, 0.6); u.face({ lid: 0.2, brow: 0.3, look: [0, 0], mouth: 'o', open: 0.35 }); }
  else if (lt < t0 + 1.2) { brushing(s, lt, 12, 0.03, s.hero, 0.04); foamBurst(s, e); u.face({ lid: 0, brow: -0.5, look: [0, 0], mouth: 'o', open: 0.7 }); }
  else { brushing(s, lt, 2, 0.02); foamBeard(s, lt); u.face({ lid: 0.55, brow: 0.6, look: [0.2, 0], mouth: 'smile' }); }
  u.arm('L', 0.35, 0.35, 0.2); u.hand('L', 'pa'); return u;
}
const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.1, 1.9, 7.4], p1: [-0.5, 1.4, 3.7], l0: [0.1, 1.2, 0], l1: [-0.62, 1.32, 0.5], hold: 1.5, dur: 2.2 },
    shake: [[0.25, 0.08, 0.6]], lines: [[0.25, 0.8]],
    sfx: [[0.0, 'phone_vibe', -14], [0.22, 'impact_doon', -9], [0.3, 'whoosh_gust', -11], [0.9, 'comic_fall', -13], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: 'ドカーン!!', x: 740, y: 560, rot: 8, color: RED, size: 96, dur: 0.9 },
      { t: 0.7, text: 'アワアワ〜', x: 320, y: 1350, rot: -6, color: '#ffffff', size: 62, dur: 0.8 },
      { t: 2.2, text: '…スッキリ♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const u = boom(lt, s, 0.25); if (lt > 1.6) { s.hero.rotation.y = 0.2; u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.head.rotation.z = 0.12 * ease(k(lt, 2.0, 2.4)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#bfe9ff', '#f4fbff', '#3f8fd8'], show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.8, 'comic_boyon', -12]],
    stamps: [{ t: 2.8, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); brushing(s, lt, 3, 0.04); u.arm('L', lt > 2.8 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.8 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.5 } : { lid: 0.3, brow: 0.4, look: [0.3, -0.2], mouth: 'o', open: 0.3 }); } },
  // 2) first: 4 strokes / s
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#ff7a2f'], show: [], hud: ['1秒目', '4往復'],
    cam: { p0: [0.1, 1.65, 4.9], p1: [0.1, 1.6, 4.6], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'text_tin', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1秒に[4往復]', y: 450, size: 90, border: CY, sub: '片道1cm・ふだん3分みがく（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.6; return lt > t0 ? [{ t: t0, text: 'シャカシャカ', x: 760, y: 1450, h: 84, bg: '#ffffff' }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); const sk = s.P.sink; sk.visible = true; sk.position.set(-0.1, 0, -0.75);
      brushing(s, lt, 2, 0.05); foamBeard(s, lt, 5); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa'); u.face({ lid: 0.4, brow: 0.3, look: [0.2, 0], mouth: 'o', open: 0.3 }); } },
  // 3) 5 s: 64 Hz buzz
  { sc: 'st', say: ['b5'], pre: 0.12, pal: ['#c8f0c0', '#f2fff0', '#3fae4a'], show: [], hud: ['5秒目', '64往復'],
    cam: { p0: [0.1, 1.65, 4.9], p1: [0.1, 1.6, 4.5], l0: [0.1, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.0, 'phone_vibe', -12], [2.3, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1秒に[64往復]', y: 450, size: 88, border: CY, sub: '4×2×2×2×2（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b5 + 2.0; return lt > t0 ? [{ t: t0, text: '＝64ヘルツの「ブーン」', x: 540, y: 1460, h: 90, bg: YEL }] : []; },
    stamps: [{ t: 2.1, text: 'ブーン', x: 800, y: 1080, rot: 8, color: '#3fae4a', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); brushing(s, lt, 8, 0.03, s.hero, 0.02); foamBeard(s, lt, 9);
      if (lt > 2.0) ringsAt(s, lt, mouth(s), 1.2, 0.8, 3);
      u.arm('L', 1.3, 0.8, 1.2); u.hand('L', 'pa'); u.face(lt > 2.0 ? { lid: 0, brow: -0.4, look: [0.3, 0.2], mouth: 'o', open: 0.4 } : { lid: 0.3, brow: 0.4, look: [0, 0], mouth: 'o', open: 0.3 }); } },
  // 4) 8 s: same as electric toothbrush
  { sc: 'st', say: ['b8'], pre: 0.12, pal: ['#ffd0e0', '#fff2f6', '#e2467c'], show: [], hud: ['8秒目', '3万回/分'], hero2: true,
    cam: { p0: [0.05, 1.7, 5.9], p1: [0.05, 1.65, 5.5], l0: [0.05, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.4, 'phone_vibe', -14], [2.4, 'text_pa', -12], [3.0, 'end_kira', -13]],
    tags(lt) { const a = this.lt.b8 + 0.4, b = this.lt.b8 + 2.4; const r = [];
      if (lt > a) r.push({ t: a, text: 'あなた：30,720回/分', x: 540, y: 470, h: 90, bg: YEL });
      if (lt > b) r.push({ t: b, text: '音波歯ブラシ：約31,000回/分', x: 540, y: 590, h: 84, bg: '#ffffff' }); return r; },
    note: '音波歯ブラシはフィリップス公表値',
    act(lt, s) { const u = heroAt(s, -0.68, 0, 0.35, 0.35); brushing(s, lt, 12, 0.02, s.hero, 0.03); foamBeard(s, lt, 10);
      const w = s.hero2; w.visible = true; w.position.set(0.72, 0, 0.1); w.rotation.set(0, -0.35, 0); const v = w.userData;
      const p = facePt(s, 0.28, -0.55, 0.45, w).add(V(0.005 * Math.sin(lt * 90), 0, 0)); const eb = s.P.ebrush; eb.visible = true; eb.position.copy(p); eb.rotation.set(0, w.rotation.y, 0.1);
      v.reach('L', p.clone().add(V(0, -0.12, 0))); v.hand('L', 'gu'); v.arm('R', 0.3, 0.3, 0.2); v.hand('R', 'pa');
      v.face(lt > 2.4 ? { lid: 0, brow: -0.8, browY: 1, look: [-0.5, 0], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.5, look: [-0.3, 0], mouth: 'smile' });
      u.arm('L', 1.6, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.5, brow: 0.6, look: [0.3, 0], mouth: 'smile' }); } },
  // 5) done in 8 s
  { sc: 'st', say: ['done'], pre: 0.12, pal: ['#ffe9b0', '#fffaf0', '#ff9a2f'], show: [], hud: ['3分ぶん', '8秒'],
    cam: { p0: [0.1, 1.75, 5.4], p1: [0.1, 1.7, 5.1], l0: [0.1, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'whoosh_switch1', -12], [2.0, 'end_tirin', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '3分ぶんが[8秒]で完了', y: 450, size: 80, border: CY, sub: '720往復 ＜ 8秒で1,020往復（試算）' }] : []; },
    stamps: [{ t: 2.0, text: 'ピカピカ!', x: 790, y: 1100, rot: 8, color: YEL, size: 70, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.35, 0, 0.3, 0.2); const c = s.P.wclock; c.visible = true; c.position.set(0.75, 1.85, -0.2); c.userData.hand.rotation.z = -lt * 6;
      if (lt < 1.8) { brushing(s, lt, 12, 0.02, s.hero, 0.03); foamBeard(s, lt, 10); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa'); u.face({ lid: 0.2, brow: 0.3, look: [0, 0], mouth: 'o', open: 0.4 }); }
      else { const b = s.P.brush; b.visible = true; const p = facePt(s, 0.45, -0.1, 0.4); b.position.copy(p); b.rotation.set(0, 0, 1.3); u.reach('R', p.clone().add(V(0.05, 0.2, 0))); u.hand('R', 'gu');
        u.arm('L', 1.6, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.1, brow: 0.6, look: [0, 0.1], mouth: 'smile', open: 0.6 }); } } },
  // 6) 11 s: bristles 295 km/h, train passes
  { sc: 'st', say: ['b11'], pre: 0.12, pal: ['#c0d8ff', '#eef4ff', '#2c6fd8'], show: [], hud: ['11秒目', '時速295km'],
    cam: { p0: [0.1, 1.7, 5.6], p1: [0.1, 1.65, 5.2], l0: [0.1, 1.4, 0] },
    lines: [[0.8, 2.0]],
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_slide', -10], [2.0, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '毛先[時速295km]', y: 450, size: 86, border: CY, sub: '1秒に4,096往復×2cm（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b11 + 1.6; return lt > t0 ? [{ t: t0, text: '新幹線なみ', x: 540, y: 1460, h: 100, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.5, 0.15); brushing(s, lt, 15, 0.02, s.hero, 0.05); foamBeard(s, lt, 12);
      const t = s.P.train; t.visible = true; t.position.set(4.5 - 6.5 * k(lt, 0.8, 2.2), 0.6, -1.6);
      u.body.rotation.z = 0.02 * Math.sin(lt * 50); u.arm('L', 2.4, 0.7, 0.4); u.hand('L', 'pa'); u.face({ lid: 0, brow: -0.6, browY: 1, look: [0.4, 0], mouth: 'o', open: 0.5 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]], sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ギクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); brushing(s, lt, 0.5, 0.01); foamBeard(s, lt, 8); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) arm limit: dragged around by the brush
  { sc: 'st', say: ['ude'], pre: 0.12, pal: ['#ffc0a8', '#fff0ea', '#e2463c'], show: [], hud: ['腕の限界', '10往復'], hudColor: RED,
    cam: { p0: [0.1, 1.75, 5.8], p1: [0.1, 1.7, 5.4], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.4, 'whoosh_swing', -11], [2.8, 'whoosh_swing', -12], [3.2, 'comic_fall', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '腕は1秒[10往復]まで', y: 450, size: 78, border: RED, sub: '腕の限界は仮定 / 3秒目は16往復' }] : []; },
    stamps: [{ t: 2.5, text: 'ブンブン!!', x: 800, y: 1080, rot: 8, color: RED, size: 70, dur: 1.2 }],
    act(lt, s) { const on = lt > 2.3; const sw = on ? Math.sin(lt * 9) : 0;
      const u = heroAt(s, -0.1 + 0.45 * sw, on ? 0.1 * Math.abs(Math.cos(lt * 9)) : 0, 0.4, 0.15 + 0.3 * sw); u.body.rotation.z = -0.25 * sw;
      if (!on) { brushing(s, lt, 9, 0.04); u.arm('L', 0.4, 0.6, 0.6); u.hand('L', 'pa'); u.face({ lid: 0.1, brow: -0.6, browY: 1, look: [0.2, 0], mouth: 'o', open: 0.4 }); }
      else { const b = s.P.brush; b.visible = true; const p = facePt(s, 0.6, 0.15 + 0.12 * Math.sin(lt * 18), 0.3); b.position.copy(p); b.rotation.set(0, 0, 0.6 * Math.sin(lt * 18));
        u.reach('R', p.clone().add(V(0.2, 0, 0))); u.hand('R', 'gu'); u.arm('L', 2.6, 0.8, 0.3); u.hand('L', 'pa');
        u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.3], mouth: 'o', open: 0.8 }); } } },
  // 9) 10 s: 2,048 Hz beep, family wakes up at night
  { sc: 'st', say: ['pii'], pre: 0.12, pal: ['#3a4a8a', '#5a6aa8', '#ffd23a'], show: [], hud: ['10秒目', '2,048Hz'], hudColor: RED, hero2: true, dim: 0.8,
    cam: { p0: [0.05, 1.7, 6.2], p1: [0.05, 1.65, 5.8], l0: [0.05, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.5, 'zap_small', -14], [2.2, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[ピーッ]と高い音', y: 450, size: 84, border: RED, sub: '1秒に2,048往復＝2,048Hz（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.pii + 2.2; return lt > t0 ? [{ t: t0, text: '夜中に家族が起きる', x: 540, y: 1460, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 0.5, text: 'ピーーッ', x: 300, y: 1080, rot: -8, color: '#ffffff', size: 70, dur: 1.4 }, { t: 2.3, text: 'うるさ〜い!', x: 800, y: 1120, rot: 8, color: YEL, size: 62, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.68, 0, 0.35, 0.35); brushing(s, lt, 15, 0.02, s.hero, 0.03); foamBeard(s, lt, 10); ringsAt(s, lt, mouth(s), 2.5, 1.0);
      u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa'); u.face(lt > 2.3 ? { lid: 0.2, brow: -0.8, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.4 } : { lid: 0.3, brow: 0.3, look: [0, 0], mouth: 'o', open: 0.3 });
      const w = s.hero2; w.visible = true; w.position.set(0.72, 0, 0.1); w.rotation.set(0, -0.4, 0); const v = w.userData;
      if (lt > 2.0) { v.reach('L', facePt(s, -0.42, 0, 0.0, w)); v.reach('R', facePt(s, 0.42, 0, 0.0, w)); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.1, brow: 1, look: [-0.5, 0], mouth: 'o', open: 0.6 }); }
      else { v.arm('L', 0.2, 0.2, 0.2); v.arm('R', 0.2, 0.2, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.92, brow: 0, look: [0, -0.3], mouth: 'flat' }); w.rotation.z = 0.08; } } },
  // 10) 13 s: near the speed of sound (replay of the cold open)
  { sc: 'st', say: ['b13'], pre: 0.12, pal: HOOK, show: [], hud: ['13秒目', 'ほぼ音速'], hudColor: YEL, hero2: true,
    cam: { p0: [0.1, 1.9, 7.4], p1: [0.1, 1.85, 7.0], l0: [0.1, 1.2, 0] },
    shake: [[2.4, 0.07, 0.5]], lines: [[2.4, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [2.35, 'impact_doon', -10], [2.45, 'whoosh_gust', -12], [3.2, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '毛先 秒速[328m]', y: 450, size: 84, border: CY, sub: '音速は秒速約340m（試算）' }] : []; },
    stamps: [{ t: 2.4, text: 'ドカン!', x: 800, y: 1000, rot: 8, color: RED, size: 74, dur: 0.9 }],
    act(lt, s) { boom(lt, s, 2.4); } },
  // 11) 14 s: 32 kHz -> dogs gather
  { sc: 'st', say: ['b14'], pre: 0.12, pal: ['#d8c8ff', '#f6f2ff', '#7a4fd8'], show: [], hud: ['14秒目', '3万Hz'], hudColor: RED,
    cam: { p0: [0.05, 1.7, 6.6], p1: [0.05, 1.65, 6.2], l0: [0.05, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.6, 'giant_step', -15], [3.0, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[32,768Hz]', y: 450, size: 92, border: RED, sub: '人の耳は約2万Hzまで（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b14 + 2.8; return lt > t0 ? [{ t: t0, text: '犬には聞こえる', x: 540, y: 1460, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 3.0, text: 'ワンワン!', x: 800, y: 1120, rot: 8, color: '#7a4fd8', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0.3, 0); brushing(s, lt, 15, 0.015, s.hero, 0.03); foamBeard(s, lt, 12);
      const e = ease(k(lt, 2.4, 3.4)); dogAt(s, 0, -3.0 + 2.1 * e, 0.0, Math.PI - 0.4, lt); dogAt(s, 1, 3.0 - 2.1 * e, 0.05, 0.4, lt); dogAt(s, 2, 0.55, -2.5 + 1.7 * e, Math.PI / 2, lt);
      u.arm('L', 0.4, 0.5, 0.3); u.hand('L', 'pa'); u.face(lt > 2.8 ? { lid: 0, brow: -0.8, browY: 1, look: [-0.4, -0.3], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: 0.4, look: [0, 0], mouth: 'o', open: 0.3 }); } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); foamBeard(s, lt, 12);
      const b = s.P.brush; b.visible = true; const p = facePt(s, 0.45, -0.1, 0.4); b.position.copy(p); b.rotation.set(0, 0, 1.3); u.reach('R', p.clone().add(V(0.05, 0.2, 0))); u.hand('R', 'gu');
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); u.shades(false); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  for (const n of ['foam', 'rings']) s.P[n].userData.items.forEach(d => { d.visible = true; });
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[歯みがき]が', '1秒ごとに[2倍]速くなったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['歯みがき', '×2/秒'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
