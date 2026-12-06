// ep92_onigiri100x (pop / arm C 身近な物が一発で巨大化): もしもおにぎりが一発で100倍になったら？
// 型は sp_geppu2x / ep88。台本・数字・小道具は自作。
// 前提（試算）: おにぎり1個 高さ8cm・ご飯100g（仮定）
//   100倍 → 8m（2階建ての家 約7mより高い） / 重さ 100³＝100万倍 → 100t ＝ ゾウ20頭（1頭5t）
//   お茶わん1杯150g → 100t÷150g ＝ 約67万杯
//   ご飯 156kcal/100g（日本食品標準成分表2020年版（八訂）文部科学省）→ 1.56億kcal ÷ 2000kcal ＝ 7.8万人の1日分
//   ご飯1粒 約5mm → 50cm（まくら）、真ん中が冷める時間は大きさの2乗に比例：約1時間×1万＝約417日
//   5.5合炊き（炊き上がり約1.8kg）で 100t÷1.8kg＝約5.6万回、1回1時間で約6.3年
//   1日3杯（450g）食べると 100t÷450g＝約22万日＝約609年
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep92_onigiri100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#9fd8a8', '#effaf0', '#ffd23a'];
const RICE = M('#fbfaf4', 0.75), NORI = M('#1f2a22', 0.55), UME = M('#d8283c', 0.45), GRAIN = M('#ffffff', 0.6);

// onigiri, origin = bottom center, height = 1 at scale 1
function onigiri(grains = true) {
  const g = G(); const zs = 0.62;
  sph(0.3, RICE, 0, 0.68, 0, g, 1, 1, zs); sph(0.3, RICE, -0.36, 0.3, 0, g, 1, 1, zs); sph(0.3, RICE, 0.36, 0.3, 0, g, 1, 1, zs);
  sph(0.44, RICE, 0, 0.42, 0, g, 1, 0.9, zs * 0.85); rbox(0.72, 0.5, 0.2, 0.08, RICE, 0, 0.24, 0, g);
  rbox(0.46, 0.4, 0.42, 0.05, NORI, 0, 0.2, 0, g);
  sph(0.07, UME, 0, 0.66, 0.17, g, 1, 1, 0.5);
  if (grains) for (let i = 0; i < 26; i++) { const a = i * 2.39, r = 0.18 + (i % 5) * 0.05; const x = Math.cos(a) * r * 1.3, y = 0.5 + Math.sin(a) * r * 0.9;
    if (Math.abs(x) < 0.24 && y < 0.42) continue; const gr = sph(0.018, GRAIN, x, y, 0.175, g, 1.5, 0.8, 0.5); gr.rotation.z = a; }
  return g;
}

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('big', onigiri(true)); reg('small', onigiri(false));
  // plate (origin = bottom)
  { const g = G(); cyl(0.26, 0.2, 0.04, M('#ffffff', 0.4), 0, 0.02, 0, g); cyl(0.2, 0.2, 0.01, M('#c8e6ff', 0.4), 0, 0.045, 0, g); reg('plate', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 16; i++) g.userData.items.push(sph(0.045, GRAIN, 0, 0, 0, g, 1.5, 0.8, 0.7)); reg('grains', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 5; i++) g.userData.items.push(sph(0.03, GRAIN, 0, 0, 0, g, 1.5, 0.8, 0.6)); reg('faceRice', g); }
  reg('desk2', (() => { const d = G(); rbox(1.0, 0.06, 0.6, 0.02, '#e3b877', 0, 0.74, 0, d); for (const [x, z] of [[-0.44, -0.24], [0.44, -0.24], [-0.44, 0.24], [0.44, 0.24]]) cyl(0.025, 0.025, 0.72, '#9aa3ad', x, 0.36, z, d); return d; })());
  // two-story house (~7m)
  { const g = G(); rbox(4.2, 5.6, 3.6, 0.08, '#f4e3c8', 0, 2.8, 0, g); const r = rbox(4.8, 0.3, 4.0, 0.06, '#c0504a', 0, 6.4, 0, g);
    const r1 = rbox(3.0, 0.3, 4.0, 0.05, '#c0504a', -1.15, 6.25, 0, g); r1.rotation.z = 0.5; const r2 = rbox(3.0, 0.3, 4.0, 0.05, '#c0504a', 1.15, 6.25, 0, g); r2.rotation.z = -0.5; r.visible = false;
    for (const y of [1.6, 4.3]) for (const x of [-1.1, 1.1]) rbox(0.9, 0.9, 0.06, 0.03, '#8fd0ff', x, y, 1.81, g);
    rbox(0.9, 1.7, 0.06, 0.03, '#9b6a3e', 0, 0.85, 1.81, g); reg('house', g); }
  // elephants (simple, original)
  for (const n of ['ele1', 'ele2', 'ele3', 'ele4', 'ele5']) { const g = G(); const gray = M('#9aa3b5', 0.7); sph(0.6, gray, 0, 0.75, 0, g, 1.25, 0.85, 0.9); sph(0.36, gray, 0.75, 0.95, 0, g);
    for (const [x, z] of [[-0.4, 0.3], [-0.4, -0.3], [0.4, 0.3], [0.4, -0.3]]) cyl(0.15, 0.15, 0.5, gray, x, 0.25, z, g);
    const tr = cyl(0.07, 0.11, 0.5, gray, 1.05, 0.7, 0, g); tr.rotation.z = 0.25;
    for (const z of [0.3, -0.3]) sph(0.26, M('#b7bfce', 0.7), 0.6, 1.0, z, g, 0.3, 1, 1);
    for (const z of [0.16, -0.16]) sph(0.04, '#1b1b1f', 1.0, 1.05, z * 0.9, g); reg(n, g); }
  // rice bowl
  { const g = G(); cyl(0.09, 0.05, 0.08, M('#3f6fbf', 0.4), 0, 0.04, 0, g); sph(0.085, RICE, 0, 0.08, 0, g, 1, 0.5, 1); reg('bowl', g); }
  // one grain (50 cm pillow)
  reg('grain', sph(1, GRAIN, 0, 0, 0, null, 1, 0.55, 0.55));
  // steam puffs
  { const g = G(); g.userData.items = []; for (let i = 0; i < 8; i++) g.userData.items.push(sph(0.35, M('#ffffff', 0.9), 0, 0, 0, g)); reg('steam', g); }
  // rice cooker
  { const g = G(); cyl(0.32, 0.3, 0.42, M('#f3f4f6', 0.4), 0, 0.21, 0, g); sph(0.32, M('#e6e8ec', 0.4), 0, 0.42, 0, g, 1, 0.35, 1); rbox(0.24, 0.12, 0.04, 0.02, '#3a4250', 0, 0.26, 0.3, g);
    sph(0.025, M('#ff9a3a', 0.3), 0.06, 0.26, 0.33, g); cyl(0.04, 0.04, 0.03, '#9aa3ad', 0, 0.56, 0, g); reg('cooker', g); }
  reg('bite', sph(0.4, M('#fffdf2', 0.9), 0, 0, 0, null, 1, 1, 0.35));
  reg('piece', sph(0.05, RICE, 0, 0, 0, null, 1, 0.9, 1));
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
function bigAt(s, x, z, sc, ry = 0.3) { const b = s.P.big; b.visible = sc > 0.01; b.position.set(x, 0, z); b.scale.setScalar(sc); b.rotation.set(0, ry, 0); return b; }
function smallIn(s, u, side, p) { u.reach(side, p); u.hand(side, 'gu'); const b = s.P.small; b.visible = true; b.scale.setScalar(0.17); b.position.set(p.x, p.y - 0.06, p.z + 0.04); return b; }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0, dir = V(0, 0, 0.6)) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + (Math.cos(a) * 1.1 * sp + dir.x) * e, o.y + (1.2 * e - 1.6 * e * e) * sp + 0.1, o.z + (Math.sin(a) * 0.8 * sp + dir.z) * e);
    it.rotation.set(e * (3 + i), e * 2, e * (i % 5)); }); }
// growth with a bouncy overshoot
const pop = (lt, t0, s0, s1, d = 0.28) => { if (lt < t0) return s0; const e = k(lt, t0, t0 + d); const o = Math.sin(Math.PI * k(lt, t0 + d, t0 + d + 0.3)) * 0.08;
  return s0 + (s1 - s0) * (ease(e) + o * (e >= 1)); };

// the cold-open event (also replayed in the "plate" cut). t0 = moment it grows.
function plateBoom(lt, s, t0, hx = -0.55) {
  const d = s.P.desk2, pl = s.P.plate; const hit = lt >= t0 + 0.08;
  d.visible = true; d.position.set(0.45, 0, 0.2); if (hit) d.scale.set(1.15, 0.35, 1.15);
  pl.visible = true; pl.position.set(0.45, hit ? 0.27 : 0.77, 0.2); if (hit) pl.scale.set(1.6, 0.5, 1.6);
  const u = heroAt(s, hx, 0, 0.35, 0.45);
  if (lt < t0) { const p = facePt(s, 0.18, -0.3, 0.42); smallIn(s, u, 'R', p); u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
    u.face({ lid: 0.3, brow: 0.5, look: [0.3, -0.3], mouth: 'o', open: 0.7 }); }
  else { u.arm('R', 1.3, 0.7, 0.4); u.arm('L', 1.3, 0.7, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.x = -0.12 * (1 - k(lt, t0 + 0.6, t0 + 1.2));
    u.face({ lid: 0, brow: -1, browY: 1, look: [0.4, 0.5], mouth: 'o', open: 0.9 }); }
  bigAt(s, 1.25, -0.9, pop(lt, t0, 0.17, 3.6), -0.2);
  if (lt < t0) { const b = s.P.big; b.visible = false; }
  if (lt >= t0) burstItems(s.P.grains, lt, t0 + 0.06, V(0.5, 1.0, 0.0), 0.8, 0.8, V(0.6, 0, -0.4));
  const fr = s.P.faceRice; if (lt > t0 + 0.3) { fr.visible = true; fr.userData.items.forEach((c, i) => { c.position.copy(facePt(s, [-0.2, 0.16, 0.03, 0.24, -0.08][i], [0.06, -0.12, 0.24, 0.2, -0.2][i], 0.38)); c.rotation.z = i; }); }
  return u;
}

const plan = [
  // 0) cold open: about to bite an onigiri -> it pops 100x, desk squashed, rice on his face -> push in "…もぐっ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [0.1, 2.3, 8.2], p1: [-0.5, 1.5, 2.6], l0: [0.1, 1.7, 0], l1: [-0.7, 1.44, 0.3], hold: 1.2, dur: 1.4 },
    shake: [[0.12, 0.07, 0.5]], lines: [[0.12, 0.7]],
    sfx: [[0.1, 'impact_doon', -9], [0.12, 'comic_boyon', -10], [0.3, 'collapse', -14], [1.7, 'comic_eat', -12], [2.3, 'text_tin', -11]],
    stamps: [{ t: 0.1, text: 'ドーーン!!', x: 560, y: 1420, rot: -6, color: YEL, size: 92, dur: 1.0 },
      { t: 2.1, text: '…もぐっ♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 64, dur: 0.9 }],
    act(lt, s) { const u = plateBoom(lt, s, 0.12, -0.8);
      if (lt > 1.6) { u.arm('L', 0.3, 0.5, 0.2); u.arm('R', 1.6, 0.3, 1.7); u.hand('R', 'choki'); const ch = Math.sin(lt * 14) > 0;
        u.face({ lid: 0.55, brow: 0.4, look: [0, 0], mouth: 'o', open: ch ? 0.35 : 0.08 }); u.head.rotation.z = 0.12 * ease(k(lt, 1.9, 2.3)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ff8a5a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.15); smallIn(s, u, 'R', facePt(s, 0.25, -0.35, 0.42));
      u.arm('L', lt > 2.2 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.6, look: [0.5, -0.2], mouth: 'smile' }); } },
  // 2) size: 8 cm -> 8 m, taller than a 2-story house
  { sc: 'st', say: ['size'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['おにぎり', '8m'],
    cam: { p0: [0.2, 3.0, 15.5], p1: [0.2, 3.0, 14.8], l0: [0.2, 3.6, 0] },
    shake: [[1.1, 0.05, 0.4]], lines: [[1.1, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_boyon', -11], [1.1, 'giant_step', -11], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '8cm → [8m]', y: 450, size: 80, border: CY, sub: '高さ8cmは仮定（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: '2階建ての家（約7m）より高い', x: 540, y: 1600, h: 92, bg: YEL }] : []; },
    stamps: [{ t: 1.1, text: 'ドンッ!', x: 820, y: 880, rot: 8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { const h = s.P.house; h.visible = true; h.position.set(-3.0, 0, -2.0); h.rotation.set(0, 0.25, 0);
      bigAt(s, 2.6, -1.2, lt < 1.0 ? 0.17 : pop(lt, 1.0, 0.17, 8.0, 0.35), -0.15); if (lt < 1.0) s.P.big.position.set(0.9, 0.95, 3.0);
      const u = heroAt(s, 0.0, 0, 3.4, 0.2, 1.25);
      if (lt < 1.0) { u.reach('R', V(0.75, 1.05, 3.05)); u.hand('R', 'gu'); s.P.big.position.set(0.95, 0.98, 3.25); u.face({ lid: 0.4, brow: 0.3, look: [0.6, -0.3], mouth: 'smile' }); }
      else { u.arm('R', 2.4, 0.6, 0.2); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.8], mouth: 'o', open: 0.9 }); }
      u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa'); } },
  // 3) weight 100 t = 20 elephants
  { sc: 'st', say: ['weight'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff8a5a'], show: [], hud: ['重さ', '100トン'], hudColor: YEL,
    cam: { p0: [-0.3, 2.0, 8.6], p1: [-0.3, 1.95, 8.2], l0: [-0.3, 1.7, 0] },
    lines: [[1.3, 0.5]], shake: [[1.3, 0.06, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.2, 'giant_fall', -11], [1.3, 'impact_doon', -11], [3.0, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '重さ [100万倍]', y: 430, size: 80, border: YEL, sub: '100×100×100、100g→100トン（試算）' }] : []; },
    tags(lt) { const t0 = 2.8; return lt > t0 ? [{ t: t0, text: 'ゾウ20頭分（1頭5t）', x: 540, y: 1600, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.3, text: 'ズシーン', x: 800, y: 1250, rot: 8, color: RED, size: 66, dur: 0.9 }],
    act(lt, s) { bigAt(s, 1.4, -1.0, 3.6, 0.3); s.P.big.position.y = 5 * (1 - ease(k(lt, 0.9, 1.3)));
      ['ele1', 'ele2', 'ele3', 'ele4', 'ele5'].forEach((n, i) => { const e = s.P[n]; const t1 = 2.6 + i * 0.12; e.visible = lt > t1; e.scale.setScalar(0.42); e.position.set(-3.0 + (i % 3) * 0.85, 0.12 * Math.sin(Math.PI * k(lt, t1, t1 + 0.3)), -0.9 - Math.floor(i / 3) * 0.9); e.rotation.set(0, 0.3, 0); });
      const u = heroAt(s, -0.5, 0, 0.9, 0.3); u.arm('R', 1.4, 0.5, 0.3); u.hand('R', 'pa'); u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
      u.face(lt > 1.3 ? { lid: 0, brow: -0.9, browY: 1, look: [0.6, 0.5], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.2, look: [0.6, 0.6], mouth: 'flat' }); } },
  // 4) plate payoff (replay of the cold open)
  { sc: 'st', say: ['plate'], pre: 0.12, pal: HOOK, show: [], hud: ['机', 'ペシャンコ'], hudColor: YEL, hero2: true,
    cam: { p0: [0.6, 2.1, 7.8], p1: [0.5, 2.0, 7.3], l0: [0.3, 1.6, 0] },
    lines: [[0.9, 0.5]], shake: [[0.9, 0.06, 0.4]],
    sfx: [[0.9, 'impact_doon', -10], [0.95, 'comic_boyon', -12], [2.2, 'text_pa', -11]],
    stamps: [{ t: 0.9, text: 'ペシャッ!', x: 820, y: 1200, rot: 8, color: YEL, size: 68, dur: 0.8 }],
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'お茶わん67万杯分（1杯150g）', x: 540, y: 1600, h: 92, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { plateBoom(lt, s, 0.85, -0.7);
      const w = s.hero2; w.visible = true; w.position.set(-1.6, 0, -0.3); w.rotation.set(0, 0.5, 0); const v = w.userData; v.arm('L', 0.3, 0.3, 0.3); v.arm('R', lt > 1 ? 2.2 : 0.3, 0.5, 0.2); v.hand('R', 'pa');
      v.face(lt > 0.95 ? { lid: 0, brow: -0.8, browY: 1, look: [0.6, 0.4], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.2, look: [0.6, 0], mouth: 'smile' }); } },
  // 5) calories: 78,000 people's day
  { sc: 'st', say: ['kcal'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: [], hud: ['カロリー', '1.56億kcal'], hudColor: YEL,
    cam: { p0: [0.2, 1.8, 6.6], p1: [0.2, 1.75, 6.2], l0: [0.3, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'sparkle', -13], [2.2, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[7万8千人]の1日分', y: 430, size: 76, border: YEL, sub: '156kcal/100g×100トン÷2000kcal（試算）' }] : []; },
    note: 'ご飯156kcal/100g（食品成分表 八訂 2020）',
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: '町じゅうの1日のごはん', x: 540, y: 1600, h: 96, bg: CY }] : []; },
    act(lt, s) { bigAt(s, 1.2, -0.7, 3.6, -0.2);
      const u = heroAt(s, -0.35, 0, 0.5, 0.15); const p = facePt(s, 0.28, -0.45, 0.4); u.reach('R', p); u.hand('R', 'gu');
      const b = s.P.bowl; b.visible = true; b.position.set(p.x, p.y - 0.06, p.z + 0.04);
      u.arm('L', lt > 1.4 ? 1.8 : 0.4, 0.6, 0.3); u.hand('L', lt > 1.4 ? 'choki' : 'pa');
      u.face(lt > 1.4 ? { lid: 0.6, brow: 0.5, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.3, look: [0.5, 0.2], mouth: 'o', open: 0.4 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 6) one grain = 50 cm pillow
  { sc: 'st', say: ['grain'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ff5a4f'], show: [], hud: ['ご飯1粒', '50cm'], hudColor: RED,
    cam: { p0: [0.1, 1.5, 4.4], p1: [0.1, 1.45, 4.1], l0: [0.15, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_eat', -12], [2.6, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1粒 [50cm]', y: 430, size: 80, border: RED, sub: '約5mm×100（試算）' }] : []; },
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: '口より大きい（まくらサイズ）', x: 540, y: 1600, h: 92, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { bigAt(s, 1.1, -1.3, 3.6, 0.2);
      const u = heroAt(s, -0.1, 0, 0.3, 0.1); const gp = facePt(s, 0.0, -0.5, 0.42);
      const gr = s.P.grain; gr.visible = true; gr.position.copy(gp); gr.scale.set(0.25, 0.14, 0.14); gr.rotation.set(0, 0, 0.1);
      u.reach('R', V(gp.x + 0.2, gp.y, gp.z)); u.reach('L', V(gp.x - 0.2, gp.y, gp.z)); u.hand('R', 'pa'); u.hand('L', 'pa');
      if (lt > 1.6) u.head.rotation.z = -0.15 * ease(k(lt, 1.6, 2.0));
      u.face(lt > 1.6 ? { lid: 0.2, brow: -1, browY: 1, look: [0, -0.3], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.4, look: [0, -0.4], mouth: 'o', open: 0.5 }); } },
  // 8) center stays hot for over a year
  { sc: 'st', say: ['cool'], pre: 0.12, pal: ['#ff9a6b', '#fff0e6', '#ff5a4f'], show: [], hud: ['冷めるまで', '1年以上'], hudColor: RED,
    cam: { p0: [0.0, 1.9, 7.8], p1: [0.0, 1.85, 7.4], l0: [0.3, 1.6, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'comic_surprise', -12], [2.4, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '真ん中 [1年以上]アツアツ', y: 430, size: 70, border: RED, sub: '冷める時間は大きさの2乗：1時間×1万（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: '冷めたころには来年', x: 540, y: 1600, h: 96, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.5, text: 'あちっ!', x: 300, y: 1150, rot: -8, color: RED, size: 66, dur: 0.9 }],
    act(lt, s) { bigAt(s, 1.0, -0.6, 3.6, 0.3);
      const st = s.P.steam; st.visible = true; st.userData.items.forEach((it, i) => { const e = ((lt * 0.35 + i / 8) % 1); it.position.set(1.0 + Math.sin(i * 2.1 + lt) * 0.6, 3.4 + e * 2.2, -0.6 + Math.cos(i * 1.3) * 0.3); it.scale.setScalar(0.35 * (0.6 + e) * (1 - e * 0.6)); });
      const u = heroAt(s, -0.6, 0, 0.6, 0.35);
      if (lt < 1.5) { u.reach('R', V(0.15, 1.1, 0.0)); u.hand('R', 'pa'); u.face({ lid: 0.4, brow: 0.3, look: [0.6, 0.2], mouth: 'smile' }); }
      else { u.arm('R', 2.6, 0.5, 0.3); u.hand('R', 'pa'); u.body.rotation.y = -0.2; u.face({ lid: 0, brow: -1, browY: 1, look: [0.3, 0.3], mouth: 'o', open: 0.9 }); }
      u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa'); } },
  // 9) rice cooker 55,000 times = 6 years
  { sc: 'st', say: ['cook'], pre: 0.12, pal: ['#7fc8ff', '#e6f4ff', '#ff5a4f'], show: ['clock'], hud: ['炊くのに', '6年'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 5.4], p1: [0.0, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.3, 'text_tin', -12], [2.4, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[5万5千回]＝約6年', y: 430, size: 74, border: RED, sub: '5.5合炊き約1.8kg・1回1時間（試算）' }] : []; },
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: '炊きあがるのは小学校卒業', x: 540, y: 1600, h: 92, bg: YEL }] : []; },
    act(lt, s) { const c = s.P.clock; c.position.set(-1.25, 1.9, -0.8); c.scale.setScalar(1.5); if (c.userData.hh) { c.userData.hh.rotation.z = -lt * 3; c.userData.mh.rotation.z = -lt * 36; }
      const d = s.P.desk2; d.visible = true; d.position.set(0.55, 0, 0.1);
      const ck = s.P.cooker; ck.visible = true; ck.position.set(0.55, 0.77, 0.1); ck.rotation.set(0, -0.3, 0);
      const u = heroAt(s, -0.35, 0, 0.45, 0.35);
      u.reach('R', V(0.3, 1.05, 0.25)); u.hand('R', 'pa'); u.arm('L', lt > 1.6 ? 1.6 : 0.4, 0.5, lt > 1.6 ? 1.5 : 0.3); u.hand('L', 'pa');
      u.face(lt > 1.6 ? { lid: 0.7, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.4 } : { lid: 0.4, brow: 0.3, look: [0.6, -0.3], mouth: 'flat' }); } },
  // 10) eat 3 bowls a day -> 600 years
  { sc: 'st', say: ['eat'], pre: 0.12, pal: ['#ffcf6b', '#fff6e0', '#ff5a4f'], show: [], hud: ['完食まで', '600年'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 5.6], p1: [0.0, 1.55, 5.2], l0: [0.1, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_eat', -12], [1.8, 'comic_eat', -13], [2.4, 'comic_fall', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[22万日]＝約600年', y: 430, size: 74, border: RED, sub: '1日3杯450g、100トン÷450g（試算）' }] : []; },
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: '孫のひ孫まで おにぎり', x: 540, y: 1600, h: 96, bg: YEL }] : []; },
    act(lt, s) { bigAt(s, 1.1, -1.0, 3.6, -0.3); const bt = s.P.bite; bt.visible = true; bt.position.set(0.78, 1.2, -0.62); bt.rotation.set(0, -0.3, 0); bt.scale.set(0.3, 0.34, 0.1);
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
    act(lt, s) { bigAt(s, 1.3, -1.2, 3.6, 0.3 + lt * 0.2);
      const u = heroAt(s, -0.3, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); smallIn(s, u, 'R', facePt(s, 0.28, -0.38, 0.42));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
// reset per frame
const PROPS = ['big', 'small', 'plate', 'grains', 'faceRice', 'desk2', 'house', 'ele1', 'ele2', 'ele3', 'ele4', 'ele5', 'bowl', 'grain', 'steam', 'cooker', 'bite', 'piece'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしもおにぎりが', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['おにぎり', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
