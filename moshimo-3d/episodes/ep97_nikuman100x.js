// ep97_nikuman100x (pop / arm C 身近な物が一発で巨大化): もしも肉まんが一発で100倍になったら？
// 型は sp_geppu2x / ep92。台本・数字・小道具は自作。
// 前提（試算）: 肉まん1個 直径10cm・100g・220kcal、肉あん35g（いずれも仮定。コンビニの表示は約210kcal/個）
//   100倍 → 直径10m（3階建てのビル 約10m） / 重さ 100³＝100万倍 → 100t ＝ ゾウ20頭（1頭5t）
//   肉あん 35g×100万＝35t ÷ ハンバーグ150g ＝ 約23万個
//   220kcal×100万＝2.2億kcal ÷ 2000kcal ＝ 11万人の1日分
//   真ん中が冷める時間は大きさの2乗に比例：15分（仮定）×1万＝約104日
//   レンジ500W・1分（仮定）×100万＝100万分＝約694日＝1.9年、8,333kWh×31円＝約26万円
//   10tトラックで 100t÷10t＝10台 / 1日1個分（100g）食べると 100万日＝約2,740年
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep97_nikuman100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffb36b', '#fff3e6', '#ffd23a'];
const DOUGH = M('#fbf4e6', 0.8), PLEAT = M('#efe2c6', 0.8), PAPER = M('#f3ead2', 0.9), MEAT = M('#8a5034', 0.7), STEAM = M('#ffffff', 0.9);

// nikuman, origin = bottom center, width ~1.4 / height ~0.95 at scale 1
function nikuman() {
  const g = G();
  sph(0.7, DOUGH, 0, 0.42, 0, g, 1, 0.6, 1); sph(0.72, DOUGH, 0, 0.22, 0, g, 1, 0.3, 1);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const p = sph(0.07, PLEAT, Math.cos(a) * 0.12, 0.84, Math.sin(a) * 0.12, g, 1, 1.4, 0.7); p.rotation.y = -a; }
  sph(0.06, PLEAT, 0, 0.9, 0, g);
  cyl(0.6, 0.6, 0.015, PAPER, 0, 0.008, 0, g);
  return g;
}

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('big', nikuman()); reg('small', nikuman());
  reg('desk2', (() => { const d = G(); rbox(1.0, 0.06, 0.6, 0.02, '#e3b877', 0, 0.74, 0, d); for (const [x, z] of [[-0.44, -0.24], [0.44, -0.24], [-0.44, 0.24], [0.44, 0.24]]) cyl(0.025, 0.025, 0.72, '#9aa3ad', x, 0.36, z, d); return d; })());
  // microwave (origin bottom) + door
  { const g = G(); rbox(0.6, 0.36, 0.42, 0.03, '#eceef2', 0, 0.18, 0, g); rbox(0.12, 0.28, 0.02, 0.01, '#3a4250', 0.22, 0.18, 0.21, g);
    sph(0.02, M('#7cff9a', 0.3), 0.22, 0.26, 0.225, g); reg('renji', g); }
  { const g = G(); rbox(0.4, 0.3, 0.03, 0.02, '#2b3340', 0, 0, 0, g); rbox(0.3, 0.2, 0.01, 0.01, M('#6a7890', 0.2), 0, 0, 0.017, g); reg('renjiDoor', g); }
  // 3-story building (~9.6m)
  { const g = G(); rbox(4.4, 9.6, 3.6, 0.08, '#cfd8e6', 0, 4.8, 0, g); rbox(4.6, 0.3, 3.8, 0.05, '#7f8ca3', 0, 9.7, 0, g);
    for (const y of [1.6, 4.8, 8.0]) for (const x of [-1.3, 0, 1.3]) rbox(0.9, 1.1, 0.06, 0.03, '#8fd0ff', x, y, 1.81, g);
    reg('bldg', g); }
  // elephants (simple, original)
  for (const n of ['ele1', 'ele2', 'ele3', 'ele4', 'ele5']) { const g = G(); const gray = M('#9aa3b5', 0.7); sph(0.6, gray, 0, 0.75, 0, g, 1.25, 0.85, 0.9); sph(0.36, gray, 0.75, 0.95, 0, g);
    for (const [x, z] of [[-0.4, 0.3], [-0.4, -0.3], [0.4, 0.3], [0.4, -0.3]]) cyl(0.15, 0.15, 0.5, gray, x, 0.25, z, g);
    const tr = cyl(0.07, 0.11, 0.5, gray, 1.05, 0.7, 0, g); tr.rotation.z = 0.25;
    for (const z of [0.3, -0.3]) sph(0.26, M('#b7bfce', 0.7), 0.6, 1.0, z, g, 0.3, 1, 1);
    for (const z of [0.16, -0.16]) sph(0.04, '#1b1b1f', 1.0, 1.05, z * 0.9, g); reg(n, g); }
  // hamburger patties pile
  { const g = G(); g.userData.items = []; for (let i = 0; i < 28; i++) g.userData.items.push(sph(0.2, MEAT, 0, 0, 0, g, 1, 0.38, 1)); reg('hambs', g); }
  reg('patty', sph(0.07, MEAT, 0, 0, 0, null, 1, 0.4, 1));
  // steam puffs (rising) and burst puffs
  { const g = G(); g.userData.items = []; for (let i = 0; i < 8; i++) g.userData.items.push(sph(0.35, STEAM, 0, 0, 0, g)); reg('steam', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) g.userData.items.push(sph(0.16, STEAM, 0, 0, 0, g)); reg('puffs', g); }
  // trucks (origin bottom center, length ~9 at scale 1)
  for (let n = 0; n < 10; n++) { const g = G(); const col = ['#ff8a5a', '#35b0a0', '#3f6fbf', '#ffd23a', '#c79bff'][n % 5];
    rbox(2.0, 2.6, 2.4, 0.15, col, 3.2, 1.7, 0, g); rbox(1.2, 0.9, 2.42, 0.08, '#8fd0ff', 3.4, 2.3, 0, g);
    rbox(6.2, 2.6, 2.4, 0.1, '#f2f2f2', -0.9, 2.1, 0, g); rbox(8.4, 0.4, 2.2, 0.05, '#3a4250', 0.2, 0.75, 0, g);
    for (const x of [-3.0, -1.6, 3.2]) for (const z of [1.15, -1.15]) { const w = cyl(0.5, 0.5, 0.3, '#1f2328', x, 0.5, z, g); w.rotation.x = Math.PI / 2; }
    reg('truck' + n, g); }
  reg('bite', sph(0.4, M('#fffdf2', 0.9), 0, 0, 0, null, 1, 1, 0.35));
  reg('biteMeat', sph(0.22, MEAT, 0, 0, 0, null, 1, 1, 0.3));
  reg('piece', sph(0.05, DOUGH, 0, 0, 0, null, 1, 0.9, 1));
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
function bigAt(s, x, z, sc, ry = 0.3) { const b = s.P.big; b.visible = sc > 0.01; b.position.set(x, 0, z); b.scale.setScalar(sc); b.rotation.set(0, ry, 0); return b; }
function smallIn(s, u, side, p) { u.reach(side, p); u.hand(side, 'pa'); const b = s.P.small; b.visible = true; b.scale.setScalar(0.17); b.position.set(p.x, p.y - 0.03, p.z + 0.04); return b; }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0, dir = V(0, 0, 0.6)) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + (Math.cos(a) * 1.1 * sp + dir.x) * e, o.y + (1.2 * e - 0.6 * e * e) * sp + 0.1, o.z + (Math.sin(a) * 0.8 * sp + dir.z) * e);
    it.scale.setScalar(0.6 + e * 1.4); }); }
function riseSteam(s, lt, x, y, z, spread = 0.6, h = 2.2, sz = 0.35) { const st = s.P.steam; st.visible = true;
  st.userData.items.forEach((it, i) => { const e = ((lt * 0.35 + i / 8) % 1); it.position.set(x + Math.sin(i * 2.1 + lt) * spread, y + e * h, z + Math.cos(i * 1.3) * spread * 0.5); it.scale.setScalar(sz * (0.6 + e) * (1 - e * 0.6)); }); }
// growth with a bouncy overshoot
const pop = (lt, t0, s0, s1, d = 0.28) => { if (lt < t0) return s0; const e = k(lt, t0, t0 + d); const o = Math.sin(Math.PI * k(lt, t0 + d, t0 + d + 0.3)) * 0.08;
  return s0 + (s1 - s0) * (ease(e) + o * (e >= 1)); };

// the cold-open event (also replayed in the "size" cut). t0 = moment it grows.
function nikuBoom(lt, s, t0, hx = -0.8, friend = true) {
  const d = s.P.desk2, mw = s.P.renji, dr = s.P.renjiDoor; const hit = lt >= t0 + 0.08;
  d.visible = true; d.position.set(0.35, 0, 0.3); if (hit) d.scale.set(1.15, 0.35, 1.15);
  mw.visible = true; mw.position.set(0.35, hit ? 0.27 : 0.77, 0.25); mw.rotation.set(0, -0.25, 0); if (hit) mw.scale.set(1.3, 0.35, 1.3);
  dr.visible = true; const fe = k(lt, t0 + 0.05, t0 + 1.0);
  dr.position.set(0.2 + 2.0 * fe, 0.95 + 4.5 * fe - 1.5 * fe * fe, 0.5 + 1.2 * fe); dr.rotation.set(fe * 7, fe * 5, -0.25 + fe * 3);
  const u = heroAt(s, hx, 0, 0.45, 0.45);
  if (lt < t0) { const p = facePt(s, 0.18, -0.32, 0.42); smallIn(s, u, 'R', p); u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
    u.face({ lid: 0.3, brow: 0.5, look: [0.3, -0.3], mouth: 'o', open: 0.7 }); }
  else { u.arm('R', 1.3, 0.7, 0.4); u.arm('L', 1.3, 0.7, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.x = -0.12 * (1 - k(lt, t0 + 0.6, t0 + 1.2));
    u.face({ lid: 0, brow: -1, browY: 1, look: [0.4, 0.5], mouth: 'o', open: 0.9 }); }
  bigAt(s, 1.6, -1.7, pop(lt, t0, 0.13, 3.0), -0.2);
  if (lt < t0) s.P.big.visible = false;
  if (lt >= t0) burstItems(s.P.puffs, lt, t0 + 0.02, V(1.2, 1.4, -0.6), 1.2, 1.1, V(0.2, 0, 0.6));
  if (friend) { const w = s.hero2; w.visible = true; const fe2 = k(lt, t0 + 0.05, t0 + 0.9); const v = w.userData;
    w.position.set(1.5 + 1.5 * fe2, 9 * fe2 * fe2 + 3 * fe2, 0.7); w.rotation.set(0, -0.6, fe2 * 6);
    v.arm('L', lt > t0 ? 2.6 : 0.3, 0.5, 0.3); v.arm('R', lt > t0 ? 2.6 : 0.3, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
    v.face(lt > t0 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.5], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.3, look: [-0.6, -0.2], mouth: 'smile' }); }
  return u;
}

const plan = [
  // 0) cold open: nikuman from the microwave -> pops 100x, microwave squashed, friend blown to the sky -> push in "…ハフッ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.2, 2.4, 8.4], p1: [-0.45, 1.5, 2.7], l0: [0.3, 1.8, 0], l1: [-0.7, 1.44, 0.4], hold: 1.2, dur: 1.4 },
    shake: [[0.12, 0.07, 0.5]], lines: [[0.12, 0.7]],
    sfx: [[0.0, 'text_tin', -11], [0.1, 'impact_doon', -9], [0.12, 'comic_boyon', -10], [0.3, 'collapse', -14], [0.4, 'whoosh_gust', -13], [1.7, 'comic_eat', -12], [2.3, 'text_tin', -12]],
    stamps: [{ t: 0.1, text: 'ボフーン!!', x: 560, y: 1420, rot: -6, color: YEL, size: 92, dur: 1.0 },
      { t: 2.1, text: '…ハフッ♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 64, dur: 0.9 }],
    act(lt, s) { const u = nikuBoom(lt, s, 0.12, -0.8);
      if (lt > 1.6) { const p = facePt(s, 0.12, -0.24, 0.42); smallIn(s, u, 'R', p); u.arm('L', 0.3, 0.5, 0.2); const ch = Math.sin(lt * 14) > 0;
        u.face({ lid: 0.55, brow: 0.4, look: [0, 0], mouth: 'o', open: ch ? 0.35 : 0.08 }); u.head.rotation.z = 0.12 * ease(k(lt, 1.9, 2.3)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ff8a5a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.15); const p = facePt(s, 0.25, -0.35, 0.42); smallIn(s, u, 'R', p);
      u.arm('L', lt > 2.2 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.6, look: [0.5, -0.2], mouth: 'smile' }); } },
  // 2) size: 10 cm -> 10 m wide = 3-story building
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['肉まん', '10m'],
    cam: { p0: [0.6, 4.6, 21.5], p1: [0.6, 4.6, 20.5], l0: [0.6, 4.4, 0] },
    shake: [[1.1, 0.05, 0.4]], lines: [[1.1, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_boyon', -11], [1.1, 'giant_step', -11], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '10cm → [10m]', y: 450, size: 80, border: CY, sub: '直径10cmは仮定（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: '3階建てのビル（約10m）と同じ', x: 540, y: 1600, h: 92, bg: YEL }] : []; },
    stamps: [{ t: 1.1, text: 'ボフッ!', x: 820, y: 880, rot: 8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { const b = s.P.bldg; b.visible = true; b.position.set(-3.4, 0, -4.0); b.rotation.set(0, 0.25, 0);
      bigAt(s, 3.2, -3.5, lt < 1.0 ? 0.13 : pop(lt, 1.0, 0.13, 7.1, 0.35), -0.15);
      const u = heroAt(s, 0.0, 0, 3.4, 0.2, 1.25);
      if (lt < 1.0) { const p = V(0.8, 1.05, 3.2); u.reach('R', p); u.hand('R', 'pa'); s.P.big.position.set(p.x, p.y - 0.03, p.z + 0.05); u.face({ lid: 0.4, brow: 0.3, look: [0.6, -0.3], mouth: 'smile' }); }
      else { u.arm('R', 2.4, 0.6, 0.2); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.8], mouth: 'o', open: 0.9 }); riseSteam(s, lt, 3.2, 6.0, -3.5, 1.6, 4, 1.0); }
      u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa'); } },
  // 3) weight 100 t = 20 elephants (replay of the cold open)
  { sc: 'st', say: ['weight'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff8a5a'], show: [], hud: ['重さ', '100トン'], hudColor: YEL, hero2: true,
    cam: { p0: [-0.3, 2.0, 8.6], p1: [-0.3, 1.95, 8.2], l0: [-0.3, 1.7, 0] },
    lines: [[1.3, 0.5]], shake: [[1.3, 0.06, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.2, 'impact_doon', -10], [1.25, 'comic_boyon', -12], [1.4, 'whoosh_gust', -14], [3.0, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '重さ [100万倍]', y: 430, size: 80, border: YEL, sub: '100×100×100、100g→100トン（試算）' }] : []; },
    tags(lt) { const t0 = 2.8; return lt > t0 ? [{ t: t0, text: 'ゾウ20頭分（1頭5t）', x: 540, y: 1600, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.2, text: 'ボフーン!', x: 800, y: 1250, rot: 8, color: RED, size: 66, dur: 0.9 }],
    act(lt, s) { nikuBoom(lt, s, 1.2, -0.7);
      ['ele1', 'ele2', 'ele3', 'ele4', 'ele5'].forEach((n, i) => { const e = s.P[n]; const t1 = 2.6 + i * 0.12; e.visible = lt > t1; e.scale.setScalar(0.42); e.position.set(-3.0 + (i % 3) * 0.85, 0.12 * Math.sin(Math.PI * k(lt, t1, t1 + 0.3)), -0.9 - Math.floor(i / 3) * 0.9); e.rotation.set(0, 0.3, 0); });
      if (lt > 2.4) { const u = s.hero.userData; u.arm('R', 1.4, 0.5, 0.3); u.face({ lid: 0, brow: -0.9, browY: 1, look: [-0.6, 0.1], mouth: 'o', open: 0.8 }); } } },
  // 4) filling 35 t = 230,000 hamburgers
  { sc: 'st', say: ['an'], pre: 0.12, pal: ['#ff9a6b', '#fff0e6', '#ffd23a'], show: [], hud: ['肉あん', '35トン'], hudColor: YEL, hero2: true,
    cam: { p0: [0.3, 2.0, 7.2], p1: [0.3, 1.95, 6.8], l0: [0.3, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'comic_pico', -12], [1.8, 'comic_pico', -12], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '肉あん [35トン]', y: 430, size: 80, border: YEL, sub: '1個35gは仮定×100万（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.an + 1.6; return lt > t0 ? [{ t: t0, text: 'ハンバーグ23万個分（1個150g）', x: 540, y: 1600, h: 92, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { bigAt(s, 1.5, -1.6, 2.6, 0.2);
      const hb = s.P.hambs; hb.visible = true; hb.userData.items.forEach((it, i) => { const t1 = 1.2 + i * 0.06; const row = i < 12 ? 0 : i < 21 ? 1 : i < 26 ? 2 : 3; const idx = [0, 12, 21, 26][row]; const n = [12, 9, 5, 2][row]; const j = i - idx;
        it.visible = lt > t1; it.position.set(-1.5 + (j - (n - 1) / 2) * (0.34 - row * 0.03), 0.08 + row * 0.15 + 0.3 * (1 - ease(k(lt, t1, t1 + 0.2))), -0.6 + (j % 2) * 0.25 - row * 0.05); });
      const u = heroAt(s, -0.1, 0, 0.6, 0.0); const p = facePt(s, 0.28, -0.42, 0.42); u.reach('R', p); u.hand('R', 'pa');
      const pt = s.P.patty; pt.visible = true; pt.position.set(p.x, p.y + 0.02, p.z + 0.03);
      u.arm('L', lt > 1.2 ? 1.5 : 0.4, 0.5, lt > 1.2 ? -0.6 : 0.2); u.hand('L', 'pa');
      u.face(lt > 1.4 ? { lid: 0.1, brow: 0.6, look: [-0.5, -0.2], mouth: 'o', open: 0.7 } : { lid: 0.4, brow: 0.4, look: [0.4, -0.3], mouth: 'smile' });
      const w = s.hero2; w.visible = true; w.position.set(-1.5, 0, -1.7); w.rotation.set(0, 0.4, 0); const v = w.userData; v.arm('L', 2.4, 0.5, 0.3); v.arm('R', 2.4, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face({ lid: 0.6, brow: 0.6, look: [0, 0], mouth: 'smile' }); } },
  // 5) calories: 110,000 people's day
  { sc: 'st', say: ['kcal'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: [], hud: ['カロリー', '2.2億kcal'], hudColor: YEL,
    cam: { p0: [0.2, 1.8, 6.6], p1: [0.2, 1.75, 6.2], l0: [0.3, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'sparkle', -13], [2.2, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[11万人]の1日分', y: 430, size: 78, border: YEL, sub: '220kcal×100万÷2000kcal（試算）' }] : []; },
    note: '1個220kcalは仮定（コンビニ表示 約210kcal）',
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: '町じゅうの1日のごはん', x: 540, y: 1600, h: 96, bg: CY }] : []; },
    act(lt, s) { bigAt(s, 1.3, -1.2, 3.0, -0.2);
      const u = heroAt(s, -0.35, 0, 0.5, 0.15); const p = facePt(s, 0.28, -0.45, 0.4); smallIn(s, u, 'R', p);
      u.arm('L', lt > 1.4 ? 1.8 : 0.4, 0.6, 0.3); u.hand('L', lt > 1.4 ? 'choki' : 'pa');
      u.face(lt > 1.4 ? { lid: 0.6, brow: 0.5, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.3, look: [0.5, 0.2], mouth: 'o', open: 0.4 }); } },
  // 6) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 7) center stays hot ~100 days
  { sc: 'st', say: ['cool'], pre: 0.12, pal: ['#ff8a7a', '#fff0ec', '#ff5a4f'], show: [], hud: ['冷めるまで', '約100日'], hudColor: RED,
    cam: { p0: [0.0, 1.9, 7.8], p1: [0.0, 1.85, 7.4], l0: [0.3, 1.6, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'comic_surprise', -12], [2.4, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '真ん中 [約100日]アツアツ', y: 430, size: 70, border: RED, sub: '冷める時間は大きさの2乗：15分×1万（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: '冷めたころには春', x: 540, y: 1600, h: 96, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.5, text: 'あちっ!', x: 300, y: 1150, rot: -8, color: RED, size: 66, dur: 0.9 }],
    act(lt, s) { bigAt(s, 1.1, -0.9, 3.0, 0.3); riseSteam(s, lt, 1.1, 2.8, -0.9);
      const u = heroAt(s, -0.6, 0, 0.6, 0.35);
      if (lt < 1.5) { u.reach('R', V(0.05, 1.1, 0.1)); u.hand('R', 'pa'); u.face({ lid: 0.4, brow: 0.3, look: [0.6, 0.2], mouth: 'smile' }); }
      else { u.arm('R', 2.6, 0.5, 0.3); u.hand('R', 'pa'); u.body.rotation.y = -0.2; u.face({ lid: 0, brow: -1, browY: 1, look: [0.3, 0.3], mouth: 'o', open: 0.9 }); }
      u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa'); } },
  // 8) microwave: 1.9 years, 260,000 yen
  { sc: 'st', say: ['renji'], pre: 0.12, pal: ['#7fc8ff', '#e6f4ff', '#ff5a4f'], show: ['clock'], hud: ['温めるのに', '1.9年'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 5.4], p1: [0.0, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.3, 'coin_toss', -12], [2.4, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[100万分]＝1.9年', y: 430, size: 76, border: RED, sub: '500W・1分×100万、31円/kWh（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.renji + 1.3; return lt > t0 ? [{ t: t0, text: '電気代 約26万円', x: 540, y: 1600, h: 100, bg: YEL }] : []; },
    act(lt, s) { const c = s.P.clock; c.position.set(-1.25, 1.9, -0.8); c.scale.setScalar(1.5); if (c.userData.hh) { c.userData.hh.rotation.z = -lt * 3; c.userData.mh.rotation.z = -lt * 36; }
      const d = s.P.desk2; d.visible = true; d.position.set(0.55, 0, 0.1);
      const mw = s.P.renji; mw.visible = true; mw.position.set(0.55, 0.77, 0.1); mw.rotation.set(0, -0.3, 0);
      const dr = s.P.renjiDoor; dr.visible = true; dr.position.set(0.5, 0.95, 0.33); dr.rotation.set(0, -0.3, 0);
      const u = heroAt(s, -0.35, 0, 0.45, 0.35);
      u.reach('R', V(0.3, 1.05, 0.3)); u.hand('R', 'pa'); u.arm('L', lt > 1.6 ? 1.6 : 0.4, 0.5, lt > 1.6 ? 1.5 : 0.3); u.hand('L', 'pa');
      u.face(lt > 1.6 ? { lid: 0.7, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.4 } : { lid: 0.4, brow: 0.3, look: [0.6, -0.3], mouth: 'flat' }); } },
  // 9) 10 trucks to carry
  { sc: 'st', say: ['truck'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ff5a4f'], show: [], hud: ['運ぶのに', 'トラック10台'], hudColor: RED,
    cam: { p0: [0.3, 2.8, 7.0], p1: [0.3, 2.7, 6.6], l0: [0.3, 1.0, -1.0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'giant_step', -14], [1.6, 'comic_pico', -12], [2.2, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '10トン車 [10台]', y: 430, size: 80, border: RED, sub: '100トン÷10トン（試算）' }] : []; },
    act(lt, s) { bigAt(s, 1.4, -5.0, 3.0, 0.2);
      for (let n = 0; n < 10; n++) { const tr = s.P['truck' + n]; const t1 = 0.6 + n * 0.12; tr.visible = lt > t1; tr.scale.setScalar(0.1);
        tr.position.set(0.3 + (n % 5 - 2) * 0.95, 0.1 * Math.sin(Math.PI * k(lt, t1, t1 + 0.25)), -1.5 - Math.floor(n / 5) * 1.0); tr.rotation.set(0, 0.35, 0); }
      const u = heroAt(s, -0.45, 0, 1.2, 0.3); u.arm('R', 2.0, 0.4, 1.2); u.hand('R', 'pa'); u.arm('L', 0.4, 0.5, 0.2); u.hand('L', 'pa');
      u.head.rotation.z = 0.12;
      u.face(lt > 1.6 ? { lid: 0.5, brow: -1, browY: 1, look: [0.5, -0.2], mouth: 'flat' } : { lid: 0.3, brow: 0.2, look: [0.6, -0.3], mouth: 'o', open: 0.4 }); } },
  // 10) eat 1 a day -> 2,700 years
  { sc: 'st', say: ['eat'], pre: 0.12, pal: ['#9fd8a8', '#effaf0', '#ff5a4f'], show: [], hud: ['完食まで', '2700年'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 5.6], p1: [0.0, 1.55, 5.2], l0: [0.1, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_eat', -12], [1.8, 'comic_eat', -13], [2.4, 'comic_fall', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[100万日]＝約2700年', y: 430, size: 72, border: RED, sub: '1日100g、100トン÷100g（試算）' }] : []; },
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: '始めた日は弥生時代', x: 540, y: 1600, h: 96, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 1.2, -1.2, 3.0, -0.3); const bt = s.P.bite; bt.visible = true; bt.position.set(0.7, 1.35, -0.25); bt.rotation.set(0, -0.3, 0); bt.scale.set(0.3, 0.3, 0.1);
      const bm = s.P.biteMeat; bm.visible = true; bm.position.set(0.71, 1.33, -0.22); bm.rotation.set(0, -0.3, 0); bm.scale.set(0.3, 0.3, 0.1);
      const u = heroAt(s, -0.3, 0, 0.4, 0.15); const chew = Math.sin(lt * 14) > 0; const p = facePt(s, 0.05, -0.18, 0.45);
      u.reach('R', lt < 0.7 ? facePt(s, 0.3, -0.45, 0.42) : p); u.hand('R', 'gu'); const pc = s.P.piece; pc.visible = lt < 0.85; pc.position.set(p.x, p.y + 0.02, p.z + 0.05);
      if (lt < 0.7) pc.position.copy(facePt(s, 0.3, -0.4, 0.48));
      u.arm('L', 0.4, 0.5, 0.3); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0.7, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: chew ? 0.5 : 0.1 } : { lid: 0.4, brow: 0.3, look: [0, 0], mouth: lt > 0.8 ? 'o' : 'smile', open: chew ? 0.5 : 0.15 }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '食べたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'ふつうでいい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 1.4, -1.5, 3.0, 0.3 + lt * 0.2); riseSteam(s, lt, 1.4, 2.7, -1.5, 0.8, 1.8, 0.3);
      const u = heroAt(s, -0.3, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); smallIn(s, u, 'R', facePt(s, 0.28, -0.38, 0.42));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
// reset per frame
const PROPS = ['big', 'small', 'desk2', 'renji', 'renjiDoor', 'bldg', 'ele1', 'ele2', 'ele3', 'ele4', 'ele5', 'hambs', 'patty', 'steam', 'puffs', 'bite', 'biteMeat', 'piece',
  ...Array.from({ length: 10 }, (_, n) => 'truck' + n)];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも肉まんが', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['肉まん', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
