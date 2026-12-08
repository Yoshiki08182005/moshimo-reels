// ep98_shiryoku10x (pop / arm B 体の能力が一発で10倍): もしも視力が一発で10倍になったら？
// 型は sp_geppu2x / ep96。台本・数字・小道具は自作。
// 前提（試算）: 視力 ＝ 1 ÷ 見分けられる最小の角度（分）。視力1.0 ＝ 1分（0.000291rad）、10.0 ＝ 0.1分
//   視力検査 5m（1.0の切れ目1.45mm）→ 10.0なら同じ印が50m先から
//   新聞の文字 3.5mm（仮定）、文字は切れ目の5倍の角度で読める → 1.0: 2.4m / 10.0: 24m
//   月 384,400km × 1分 ＝ 112km → 10.0で11km。宇宙ステーション 400km × 0.01分 ＝ 1.16m（100倍）
//   回折の限界 1.22λ/D（λ550nm）→ 1.0に必要なひとみ2.3mm、10倍 23mm、100倍 23cm
//   目玉はひとみに比例（仮定。ふつう目玉24mm・ひとみ最大7mm）→ 10倍 7.9cm ＞ テニスボール6.7cm、100倍 79cm
//   25cm先で 0.0073mm まで見分け → ダニ（約0.3mm）の脚。バスの行き先 文字15cm（仮定）→ 103m → 1km
//   目の表面積 ∝ 直径² → (79/24)² ＝ 10.8 → 目薬 1滴 → 11滴
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep98_shiryoku10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#7fd0ff', '#eef8ff', '#ff8a5a'];
const NIGHT = ['#1b2140', '#2a3156', '#ffd23a'];

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  const ring = (r, tube, m, arc = Math.PI * 2) => new THREE.Mesh(new THREE.TorusGeometry(r, tube, 10, 32, arc), M(m, 0.4));
  // glasses (origin = bridge)
  { const g = G(); for (const sx of [-1, 1]) { const r = ring(0.1, 0.014, '#2c3b6b'); r.position.set(sx * 0.16, 0, 0); g.add(r); }
    rbox(0.1, 0.02, 0.02, 0.008, '#2c3b6b', 0, 0.02, 0, g); reg('glasses', g); }
  // eye chart with Landolt rings (origin = center)
  { const g = G(); rbox(0.62, 0.95, 0.04, 0.02, '#ffffff', 0, 0, 0, g);
    const rows = [[0.3, 1, 0.1], [0.12, 2, 0.065], [-0.06, 3, 0.045], [-0.2, 4, 0.032], [-0.32, 5, 0.022]];
    rows.forEach(([y, n, r], ri) => { for (let i = 0; i < n; i++) { const c = ring(r, r * 0.22, '#1b1b1f', Math.PI * 1.75); c.position.set((i - (n - 1) / 2) * r * 2.8, y, 0.03); c.rotation.z = (i * 1.7 + ri) * Math.PI / 2 + 0.4; g.add(c); } });
    reg('chart', g); }
  // occluder paddle (origin = disc)
  { const g = G(); const d = cyl(0.09, 0.09, 0.02, '#1b1b1f', 0, 0, 0, g); d.rotation.x = Math.PI / 2; rbox(0.025, 0.3, 0.02, 0.008, '#1b1b1f', 0, -0.2, 0, g); reg('paddle', g); }
  // newspaper (origin = center)
  { const g = G(); rbox(0.5, 0.36, 0.015, 0.005, '#f4f1e8', 0, 0, 0, g);
    rbox(0.42, 0.05, 0.01, 0.003, '#2b2b2b', 0, 0.12, 0.01, g);
    for (let i = 0; i < 6; i++) rbox(0.19, 0.012, 0.01, 0.003, '#8a8a8a', -0.11, 0.05 - i * 0.035, 0.01, g), rbox(0.19, 0.012, 0.01, 0.003, '#8a8a8a', 0.11, 0.05 - i * 0.035, 0.01, g);
    reg('paper', g); }
  // moon with craters
  { const g = G(); sph(0.45, M('#ece6d2', 0.9), 0, 0, 0, g);
    for (const [x, y, r] of [[-0.15, 0.12, 0.09], [0.14, -0.08, 0.12], [0.05, 0.22, 0.05], [-0.1, -0.2, 0.06], [0.24, 0.16, 0.05]]) sph(r, M('#c9c1a8', 0.9), x, y, Math.sqrt(Math.max(0, 0.45 * 0.45 - x * x - y * y)) - r * 0.3, g, 1, 1, 0.4);
    reg('moon', g); }
  // space station (original simple shape)
  { const g = G(); rbox(1.3, 0.05, 0.05, 0.01, '#c8ccd4', 0, 0, 0, g);
    for (const x of [-0.12, 0, 0.12]) { const c = cyl(0.06, 0.06, 0.22, '#e6e8ee', x, 0, 0, g); c.rotation.x = Math.PI / 2; }
    for (const x of [-0.55, -0.35, 0.35, 0.55]) for (const z of [-0.22, 0.22]) rbox(0.16, 0.012, 0.36, 0.004, '#2a4fa8', x, 0, z, g);
    reg('iss', g); }
  // tennis ball
  { const g = G(); sph(0.11, M('#d7ee3c', 0.9), 0, 0, 0, g); const s = ring(0.108, 0.008, '#ffffff'); s.rotation.y = Math.PI / 2; s.scale.set(1, 1, 0.5); g.add(s); reg('tball', g); }
  // futon + pillow
  { const g = G(); rbox(1.5, 0.16, 0.9, 0.06, '#ffffff', 0, 0.08, 0, g); rbox(1.4, 0.1, 0.7, 0.05, '#ffb3c1', 0.05, 0.2, 0.08, g); rbox(0.45, 0.12, 0.28, 0.05, '#cfe3ff', -0.48, 0.24, -0.25, g); reg('futon', g); }
  // magnified mite (cartoon, original)
  { const g = G(); const c = M('#b5653a', 0.6); sph(0.16, c, 0, 0, 0, g, 1.3, 0.8, 1); sph(0.07, c, 0.22, 0.02, 0, g);
    for (let i = 0; i < 8; i++) { const sx = i < 4 ? 1 : -1, j = i % 4; const l = caps(0.018, 0.2, '#7a3d1f', -0.12 + j * 0.08, -0.04, sx * 0.2, g); l.rotation.x = sx * 1.15; }
    for (const z of [-0.03, 0.03]) sph(0.02, '#1b1b1f', 0.28, 0.05, z, g);
    reg('mite', g); }
  // bus (origin = ground center)
  { const g = G(); rbox(1.5, 0.65, 0.55, 0.08, '#3aa86b', 0, 0.42, 0, g); rbox(1.4, 0.2, 0.56, 0.04, '#cfeaff', 0, 0.55, 0.0, g);
    rbox(0.4, 0.12, 0.02, 0.02, '#ff9a3a', 0.0, 0.66, 0.285, g); for (const x of [-0.5, 0.5]) { const w = cyl(0.12, 0.12, 0.58, '#23262f', x, 0.12, 0, g); w.rotation.x = Math.PI / 2; }
    reg('bus', g); }
  // eye-drop bottle (origin = tip) + drops
  { const g = G(); cyl(0.05, 0.05, 0.14, '#ffffff', 0, 0.12, 0, g); cyl(0.05, 0.012, 0.05, '#ffffff', 0, 0.03, 0, g); cyl(0.045, 0.045, 0.04, CY, 0, 0.21, 0, g); reg('drop', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 6; i++) g.userData.items.push(sph(0.025, M('#7fd8ff', 0.2), 0, 0, 0, g, 1, 1.3, 1)); reg('drops', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
// eye groups of a character (children of head at z≈0.345)
function eyesOf(w) { const u = w.userData; if (!u._eyes) u._eyes = u.head.children.filter(c => c.isGroup && Math.abs(c.position.z - 0.345) < 1e-3).map(e => ({ e, p: e.position.clone(), s: e.scale.clone() })); return u._eyes; }
function bigEyes(w, f) { eyesOf(w).forEach(({ e, p, s }) => { const sx = Math.sign(p.x); e.scale.set(s.x * f, s.y * f, s.z * f);
  e.position.set(sx * (0.16 + 0.105 * (f - 1) * 0.92), p.y + 0.03 * (f - 1), p.z + 0.035 * (f - 1)); }); }
const boing = (lt, a, b) => { const e = k(lt, a, b); return e >= 1 ? 1 : ease(e) + Math.sin(e * Math.PI * 3) * 0.25 * (1 - e); };
function wearGlasses(s, dy = 0.03) { const g = s.P.glasses; g.visible = true; const p = facePt(s, 0, dy, 0.44); g.position.copy(p); g.rotation.copy(s.hero.rotation); return p; }
function itemsFall(g, lt, t0, o, sp = 1) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0 + i * 0.12, t0 + i * 0.12 + 0.45); it.visible = e > 0 && e < 1; it.position.set(o.x + (i % 3 - 1) * 0.02, o.y - 0.25 * e * sp, o.z); }); }
const SURP = { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 };
function lookFar(u, s) { u.reach('R', facePt(s, 0.08, 0.2, 0.36)); u.hand('R', 'pa'); }

const plan = [
  // 0) cold open: eyes boing to head size, glasses fly off, friend falls over -> push in: giant eyes blink "…パチッ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.2, 1.7, 5.6], p1: [0.3, 1.75, 5.2], l0: [0.0, 1.35, 0], l1: [0.34, 1.62, 0.2], hold: 1.2, dur: 1.3 },
    shake: [[0.12, 0.08, 0.5]], lines: [[0.12, 0.7]],
    sfx: [[0.1, 'comic_boyon', -9], [0.12, 'impact_doon', -12], [0.3, 'whoosh_gust', -13], [0.7, 'comic_fall', -13], [2.0, 'text_tin', -11]],
    stamps: [{ t: 0.1, text: 'ボヨヨーン!!', x: 540, y: 1420, rot: -6, color: YEL, size: 90, dur: 1.0 },
      { t: 2.0, text: '…パチッ♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 64, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, 0.35, 0, 0.2, -0.15); const f = 1 + 3 * boing(lt, 0.1, 0.6); bigEyes(s.hero, f);
      const w = s.hero2; w.visible = true; const v = w.userData; const fe = ease(k(lt, 0.15, 0.7));
      w.position.set(-0.7 - 1.2 * fe, 0, -0.1 - 0.4 * fe); w.rotation.set(0, 0.4 + 6 * fe, 0); v.body.rotation.z = 0.9 * fe;
      v.arm('L', 1.6 * fe, 1.4, 0); v.arm('R', 1.6 * fe, 1.4, 0); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face(lt > 0.12 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0.4], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.3, look: [0.6, 0], mouth: 'smile' });
      if (lt < 0.12) wearGlasses(s); else { const g = s.P.glasses; const e = k(lt, 0.12, 0.9); g.visible = e < 1; const p = facePt(s, 0, 0.03, 0.44);
        g.position.set(p.x + 0.9 * e, p.y + 2.2 * e - 1.2 * e * e, p.z + 0.5 * e); g.rotation.set(e * 9, e * 4, 0); }
      if (lt < 1.3) { u.arm('L', 1.0, 1.2, 0.3); u.arm('R', 1.0, 1.2, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0, brow: -0.6, browY: 1, look: [0, 0], mouth: 'o', open: 0.6 }); }
      else { u.arm('L', 0.3, 0.5, 0.2); u.hand('L', 'pa'); lookFar(u, s);
        const bl = lt > 1.75 && lt < 1.95; u.face(lt > 2.0 ? { lid: 0.35, brow: 0.5, look: [0.4, 0.2], mouth: 'smile' } : { lid: bl ? 1 : 0, brow: 0.2, look: [Math.sin(lt * 6) * 0.8, 0], mouth: 'flat' });
        u.head.rotation.z = 0.1 * ease(k(lt, 2.0, 2.3)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#3f6fd8'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.1, 'sparkle', -12]],
    stamps: [{ t: 2.1, text: '10倍!?', x: 790, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.1); const gp = wearGlasses(s);
      if (lt < 2.0) { u.reach('R', V(gp.x + 0.24, gp.y - 0.02, gp.z + 0.02)); u.hand('R', 'choki'); } else { lookFar(u, s); s.P.glasses.visible = false; }
      u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa'); bigEyes(s.hero, lt > 2.0 ? 1 + 0.25 * boing(lt, 2.0, 2.4) : 1);
      u.face(lt > 2.0 ? { lid: 0, brow: 0.6, browY: 1, look: [0.3, 0.2], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: -0.3, look: [0, 0], mouth: 'flat' }); } },
  // 2) fact: chart from 50 m
  { sc: 'st', say: ['fact'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['視力', '10.0'],
    cam: { p0: [0.2, 1.5, 5.2], p1: [0.2, 1.45, 4.8], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.3, 'comic_pico', -12], [2.4, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '視力 1.0 → [10.0]', y: 450, size: 80, border: CY, sub: '見分ける角度が1/10に（試算）' }] : []; },
    note: '視力1.0＝角度1分の切れ目が見える',
    tags(lt) { const t0 = this.lt.fact + 2.3; return lt > t0 ? [{ t: t0, text: '50m先の「C」が見える', x: 540, y: 1560, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.45, 0, 0.3, -0.35); const c = s.P.chart; c.visible = true; c.position.set(-0.95, 1.35, -1.6); c.rotation.set(0, 0.3, 0); c.scale.setScalar(0.8);
      const p = facePt(s, 0.16, 0.03, 0.5); u.reach('R', V(p.x + 0.02, p.y - 0.18, p.z)); u.hand('R', 'gu'); const pd = s.P.paddle; pd.visible = true; pd.position.set(p.x, p.y, p.z); pd.rotation.copy(s.hero.rotation);
      u.arm('L', 1.5, 0.5, 0); u.hand('L', 'choki');
      u.face(lt > 1.3 ? { lid: 0.3, brow: 0.8, look: [-0.7, 0.1], mouth: 'smile' } : { lid: 0.5, brow: -0.2, look: [-0.7, 0.1], mouth: 'flat' }); } },
  // 3) newspaper from 24 m
  { sc: 'st', say: ['paper'], pre: 0.12, pal: ['#ffb14a', '#fff1dc', '#35d0ff'], show: [], hero2: true, hud: ['新聞', '24m先'], hudColor: YEL,
    cam: { p0: [0.3, 1.5, 5.4], p1: [0.3, 1.45, 5.0], l0: [0.0, 1.25, -0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '新聞の文字 [24m]先', y: 450, size: 80, border: YEL, sub: '文字3.5mm（仮定）・ふつうは2.4m' }] : []; },
    tags(lt) { const t0 = this.lt.paper + 1.9; return lt > t0 ? [{ t: t0, text: 'スラスラ読める', x: 540, y: 1570, h: 100, bg: CY }] : []; },
    act(lt, s) { const u = heroAt(s, 0.55, 0, 0.6, -0.3); lookFar(u, s); u.arm('L', 0.4, 0.4, 0.4); u.hand('L', 'gu');
      const w = s.hero2; w.visible = true; w.position.set(-0.9, 0, -1.6); w.rotation.set(0, 0.25, 0); const v = w.userData;
      const pp = V(-0.82, 1.3, -1.12); v.reach('L', V(pp.x - 0.22, pp.y, pp.z)); v.reach('R', V(pp.x + 0.22, pp.y, pp.z)); v.hand('L', 'gu'); v.hand('R', 'gu');
      const np = s.P.paper; np.visible = true; np.position.copy(pp); np.rotation.set(0, 0.25, 0); v.face({ lid: 0.4, brow: 0.3, look: [0, -0.4], mouth: 'flat' });
      u.face(lt > 1.6 ? { lid: 0.45, brow: 0.8, look: [-0.6, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.3, look: [-0.7, 0], mouth: 'o', open: 0.3 }); } },
  // 4) moon craters
  { sc: 'st', say: ['moon'], pre: 0.12, pal: NIGHT, dim: 0.85, show: [], hud: ['月', '11km'], hudColor: YEL,
    cam: { p0: [0.0, 1.2, 5.0], p1: [0.0, 1.2, 4.7], l0: [0.0, 1.75, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'sparkle', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'クレーター [11km]まで', y: 450, size: 80, border: YEL, sub: '38万km×角度（試算）ふつうは約110km' }] : []; },
    act(lt, s) { const u = heroAt(s, 0.45, 0, 0.3, -0.2); const m = s.P.moon; m.visible = true; m.position.set(-0.75, 2.45, -1.0); m.rotation.set(0.1, 0.3 + lt * 0.05, 0); m.scale.setScalar(0.85);
      lookFar(u, s); u.arm('L', 2.3, 0.6, 0.2); u.hand('L', 'choki'); bigEyes(s.hero, 1 + 0.15 * Math.abs(Math.sin(lt * 3)) * (lt > 1.2));
      u.face(lt > 1.2 ? { lid: 0, brow: 0.6, browY: 1, look: [-0.6, 0.8], mouth: 'o', open: 0.7 } : { lid: 0.2, brow: 0.2, look: [-0.6, 0.8], mouth: 'smile' }); } },
  // 5) x100: space station
  { sc: 'st', say: ['x100'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], dim: 0.9, show: [], hud: ['100倍', '視力100'], hudColor: RED,
    cam: { p0: [0.0, 1.2, 5.2], p1: [0.0, 1.2, 4.9], l0: [0.0, 1.8, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_slide', -13], [2.4, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '400km上で [1m]', y: 450, size: 84, border: RED, sub: '角度0.01分（視力100・試算）' }] : []; },
    note: '宇宙ステーションは約109m（NASA）',
    tags(lt) { const t0 = this.lt.x100 + 2.2; return lt > t0 ? [{ t: t0, text: 'パネル1枚までくっきり', x: 540, y: 1580, h: 100, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.4, 0, 0.3, -0.15); const i = s.P.iss; i.visible = true; i.position.set(-1.6 + 0.35 * lt, 2.55, -1.0); i.rotation.set(0.5, 0.2, 0.15); i.scale.setScalar(0.8);
      u.arm('L', 2.8, 0.5, 0.2); u.hand('L', 'pa'); u.arm('L', 2.8 + 0.25 * Math.sin(lt * 9), 0.5, 0.2); lookFar(u, s); bigEyes(s.hero, 1.2);
      u.face(lt > 2.2 ? { lid: 0.4, brow: 0.8, look: [-0.5, 0.8], mouth: 'smile' } : { lid: 0, brow: 0.3, look: [-0.5, 0.8], mouth: 'o', open: 0.5 }); } },
  // 6) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face(SURP); } },
  // 7) eye = 8 cm > tennis ball
  { sc: 'st', say: ['eye'], pre: 0.12, pal: ['#ffcf6b', '#fff6e0', '#ff5a4f'], show: [], hud: ['目玉', '8cm'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.3], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.1, 'comic_boyon', -11], [2.6, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '目玉 2.4→[8cm]', y: 450, size: 80, border: RED, sub: 'ひとみ2.3cm必要（光の回折・試算）' }] : []; },
    note: '目玉はひとみに比例すると仮定',
    tags(lt) { const t0 = this.lt.eye + 2.5; return lt > t0 ? [{ t: t0, text: 'テニスボール（6.7cm）より大', x: 540, y: 1580, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.1, text: 'ムクッ', x: 840, y: 1150, rot: 8, color: YEL, size: 64, dur: 0.8 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); bigEyes(s.hero, 1 + 1.0 * boing(lt, 1.0, 1.5));
      const bp = facePt(s, 0.62, 0.0, 0.25); u.reach('R', V(bp.x, bp.y - 0.12, bp.z)); u.hand('R', 'gu'); const b = s.P.tball; b.visible = true; b.position.copy(bp);
      u.arm('L', 0.3, 0.5, 0.3); u.hand('L', 'pa');
      u.face(lt > 1.0 ? { lid: 0, brow: -0.8, browY: 1, look: [0.7, 0], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.3, look: [0.7, 0], mouth: 'flat' }); } },
  // 8) x100: 80 cm (cold-open payoff)
  { sc: 'st', say: ['eye100'], pre: 0.12, pal: HOOK, show: [], hero2: true, hud: ['目玉', '80cm'], hudColor: RED,
    cam: { p0: [0.0, 1.55, 5.0], p1: [0.0, 1.5, 4.7], l0: [0.0, 1.4, 0] },
    lines: [[0.9, 0.6]], shake: [[0.9, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_boyon', -10], [1.0, 'impact_don', -13], [1.6, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '100倍 [80cm]', y: 450, size: 84, border: RED, sub: '目玉24mm×(23cm÷7mm)（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.eye100 + 1.6; return lt > t0 ? [{ t: t0, text: '頭よりでかい', x: 540, y: 1590, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 0.9, text: 'ボヨヨン!!', x: 820, y: 1160, rot: 8, color: YEL, size: 70, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, 0.4, 0, 0.1, -0.15); bigEyes(s.hero, 1 + 3 * boing(lt, 0.9, 1.4));
      const w = s.hero2; w.visible = true; const v = w.userData; const fe = ease(k(lt, 1.0, 1.5));
      w.position.set(-0.75 - 0.5 * fe, 0, -0.2); w.rotation.set(0, 0.45, 0); v.body.rotation.z = 0.5 * fe; v.arm('L', 1.4 * fe, 1.2, 0); v.arm('R', 1.4 * fe, 1.2, 0); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face(lt > 1.0 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.3], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.2, look: [0.6, 0], mouth: 'smile' });
      u.reach('L', facePt(s, -0.55, 0.0, 0.3)); u.reach('R', facePt(s, 0.55, 0.0, 0.3)); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 0.9 ? { lid: 0.2, brow: 0.3, look: [-0.5, 0], mouth: 'flat' } : { lid: 0.3, brow: 0.3, look: [0, 0], mouth: 'smile' }); } },
  // 9) futon mites
  { sc: 'st', say: ['dani'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ff5a4f'], show: [], hud: ['ダニ', '丸見え'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.55, 4.3], l0: [0.0, 1.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_shock2', -12], [1.6, 'comic_stupid', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[0.007mm]まで見える', y: 450, size: 76, border: RED, sub: '25cm先・視力10（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.dani + 1.2; return lt > t0 ? [{ t: t0, text: 'ダニ（約0.3mm）の脚まで', x: 540, y: 1590, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 0.9, text: 'ゾワッ', x: 840, y: 1150, rot: 8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { const u = heroAt(s, 0.4, 0, 0.5, -0.4); bigEyes(s.hero, 2);
      const f = s.P.futon; f.visible = true; f.position.set(-0.5, 0, -0.4); f.rotation.set(0, 0.2, 0);
      const mt = s.P.mite; mt.visible = true; const me = ease(k(lt, 0.4, 0.9)); mt.position.set(-0.4, 0.4 + 0.45 * me + Math.sin(lt * 8) * 0.01, -0.1); mt.rotation.set(0.25, -1.4 + Math.sin(lt * 5) * 0.2, 0); mt.scale.setScalar(0.3 + 1.7 * me);
      u.arm('L', 2.6, 0.5, 0.3); u.arm('R', 2.6, 0.5, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); s.hero.position.x = 0.4 + 0.12 * ease(k(lt, 0.9, 1.2));
      u.face(lt > 0.9 ? { lid: 0, brow: -1, browY: 1, look: [-0.7, -0.3], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.2, look: [-0.7, -0.4], mouth: 'flat' }); } },
  // 10) good news / bad news
  { sc: 'st', say: ['news'], pre: 0.12, pal: ['#7fc8ff', '#eaf6ff', '#ff5a4f'], show: [], hud: ['いい／悪い', 'ニュース'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.9], p1: [0.0, 1.45, 4.6], l0: [0.0, 1.55, -0.3] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'text_tin', -11], [3.0, 'text_pa', -10], [4.3, 'comic_stupid', -13]],
    tags(lt) { const a = this.lt.news; const out = [];
      if (lt > a) out.push({ t: a, text: '◎ バスの行き先 1km先から', x: 540, y: 390, h: 88, bg: CY });
      if (lt > a + 3.0) out.push({ t: a + 3.0, text: '✕ 目薬 1回11滴', x: 540, y: 500, h: 88, bg: RED, fg: '#ffffff' }); return out; },
    note: '行き先の文字15cm（仮定）・目の表面積比（試算）',
    act(lt, s) { const a = this.lt ? this.lt.news : 0; const u = heroAt(s, 0.3, 0, 0.3, -0.1); bigEyes(s.hero, 1.7);
      if (lt < a + 2.9) { const b = s.P.bus; b.visible = true; b.position.set(-0.75, 0, -1.6); b.rotation.set(0, 0.35, 0); b.scale.setScalar(0.7); lookFar(u, s); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
        u.face({ lid: 0.4, brow: 0.8, look: [-0.7, 0], mouth: 'smile' }); }
      else { const tp = facePt(s, -0.26, 0.5, 0.62); const d = s.P.drop; d.visible = true; d.position.copy(tp); d.rotation.set(Math.PI, 0, 0);
        u.reach('R', V(tp.x + 0.05, tp.y + 0.12, tp.z)); u.hand('R', 'gu'); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
        itemsFall(s.P.drops, lt, a + 3.1, V(tp.x, tp.y - 0.02, tp.z));
        u.face(lt > a + 4.2 ? { lid: 0.1, brow: -1, browY: 1, look: [0, 0.9], mouth: 'o', open: 0.5 } : { lid: 0, brow: 0.2, look: [0, 0.9], mouth: 'o', open: 0.3 }); } } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.45, 4.8], p1: [0.05, 1.45, 4.6], l0: [0, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0.04 * Math.abs(Math.sin(lt * 3)), 0); const gp = wearGlasses(s);
      u.reach('R', V(gp.x + 0.02, gp.y + 0.02, gp.z + 0.03)); u.hand('R', 'choki');
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'pa'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['glasses', 'chart', 'paddle', 'paper', 'moon', 'iss', 'tball', 'futon', 'mite', 'bus', 'drop', 'drops'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); bigEyes(w, 1); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].scale.set(1, 1, 1); }
  s.hero.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも視力が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['視力', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
