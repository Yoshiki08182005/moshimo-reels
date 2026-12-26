// ep152_baransu10x (pop / arm B 体の能力が一発で10倍): もしもバランス感覚が一発で10倍になったら？
// 型は sp_geppu2x / ep150。台本・数字・小道具は自作。
// 前提（試算）: 「バランス感覚10倍」= 揺れを感じる力（内耳）が10倍敏感 → 体のふらつきが1/10（仮定）
//   目を閉じた片足立ち 30秒（仮定）×10 = 300秒 = 5分 > 歯みがき3分
//   電車の急ブレーキ 4.5km/h/s = 1.25m/s² ≈ 0.13G（仮定）でも つり革なし
//   平均台の幅 10cm（体操の平均台）× 1/10 = 1cm ≈ 洗濯ロープ
//   落とし穴: 揺れの感じ方も10倍 → バスの発車 1.0m/s² ≈ 0.1G（仮定）× 10 ≈ 1G = 横から体重ぶん / 回るいす1回転 → 10回転ぶん
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep152_baransu10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#c8ecff', '#eef9ff', '#3aa8ff'];
const TAU = Math.PI * 2;

function makeBigBall() { const g = G(); sph(0.4, '#ff5a4f', 0, 0.4, 0, g); const t = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.06, 10, 36), M('#ffffff')); t.position.y = 0.4; t.rotation.y = 0.5; g.add(t); const t2 = t.clone(); t2.rotation.set(Math.PI / 2, 0, 0.3); g.add(t2); return g; }
function makeCupTower() { const g = G(); const cs = ['#ffffff', '#35d0ff', '#ffd23a', '#ff8fb8', '#8fe0a8'];
  for (let i = 0; i < 10; i++) { const c = cyl(0.1, 0.075, 0.13, cs[i % 5], 0, 0.065 + i * 0.125, 0, g); c.rotation.y = i; } return g; }
function makeBrush() { const g = G(); rbox(0.03, 0.03, 0.26, 0.012, '#35d0ff', 0, 0, 0, g); rbox(0.035, 0.04, 0.06, 0.01, '#ffffff', 0, 0.03, 0.11, g); return g; }
function makeStraps() { const g = G(); const bar = cyl(0.025, 0.025, 3.4, '#c0c6cf', 0, 2.45, -0.2, g); bar.rotation.z = Math.PI / 2;
  for (const x of [-1.2, -0.45, 0.3, 1.05]) { cyl(0.012, 0.012, 0.3, '#e9eef5', x, 2.3, -0.2, g); const r = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 8, 20), M('#ffffff')); r.position.set(x, 2.1, -0.2); g.add(r); }
  rbox(3.6, 1.0, 0.06, 0.03, '#6fb7ff', 0, 1.7, -1.1, g); for (const x of [-1.1, 0, 1.1]) rbox(0.9, 0.6, 0.07, 0.03, '#dff3ff', x, 1.75, -1.07, g);
  rbox(3.6, 0.45, 0.4, 0.05, '#ff8a5a', 0, 0.3, -0.9, g); return g; }
function makeRope() { const g = G(); for (const x of [-1.5, 1.5]) cyl(0.05, 0.05, 0.8, '#8a5a3a', x, 0.4, 0, g); const r = cyl(0.022, 0.022, 3.0, '#ff5a4f', 0, 0.3, 0, g); r.rotation.z = Math.PI / 2;
  for (const [x, c] of [[-1.15, '#ff5a4f'], [1.2, '#35d0ff']]) { rbox(0.2, 0.22, 0.02, 0.01, c, x, 0.18, 0, g); } return g; }
function makeBus() { const g = G(); rbox(3.6, 1.2, 0.06, 0.03, '#2cb5a0', 0, 1.5, -1.0, g); for (const x of [-1.1, 0, 1.1]) rbox(0.9, 0.7, 0.07, 0.03, '#e6fff8', x, 1.6, -0.97, g);
  cyl(0.03, 0.03, 2.4, '#ffd23a', 1.05, 1.2, -0.4, g); return g; }
function makeChair() { const g = G(); cyl(0.32, 0.32, 0.08, '#5a6cff', 0, 0.42, 0, g); cyl(0.04, 0.04, 0.36, '#9aa3ad', 0, 0.2, 0, g); cyl(0.3, 0.3, 0.04, '#9aa3ad', 0, 0.02, 0, g); rbox(0.6, 0.5, 0.08, 0.04, '#5a6cff', 0, 0.75, -0.3, g); return g; }
function makeMedal() { const g = G(); cyl(0.16, 0.16, 0.04, '#ffcc33', 0, 0, 0, g).rotation.x = Math.PI / 2; cyl(0.11, 0.11, 0.05, '#ffe27a', 0, 0, 0.005, g).rotation.x = Math.PI / 2; rbox(0.1, 0.25, 0.02, 0.01, '#ff5a4f', 0, 0.22, -0.01, g); return g; }
function makeTeacup() { const g = G(); cyl(0.6, 0.45, 0.55, '#ff8fb8', 0, 0.28, 0, g); cyl(0.55, 0.55, 0.02, '#ffe0ee', 0, 0.56, 0, g); const h = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 8, 20), M('#ff8fb8')); h.position.set(0.62, 0.3, 0); g.add(h); cyl(0.9, 0.9, 0.06, '#ffd23a', 0, 0.03, 0, g); return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('bigball', makeBigBall()); reg('cups', makeCupTower()); reg('brush', makeBrush()); reg('straps', makeStraps()); reg('rope', makeRope());
  reg('bus', makeBus()); reg('chair', makeChair()); reg('medal', makeMedal()); reg('teacup', makeTeacup());
}
const PROPS = ['bigball', 'cups', 'brush', 'straps', 'rope', 'bus', 'chair', 'medal', 'teacup'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
function at2(s, x, y, z, sc, ry = -0.4) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); w.scale.setScalar(sc); return w.userData; }
const shock = (u, look = [0, 0]) => u.face({ lid: 0, brow: -1, browY: 1, look, mouth: 'o', open: 1 });
const doya = (u, look = [0, 0.1]) => u.face({ lid: 0.55, brow: 0.7, look, mouth: 'smile' });
// legs: body children 3,4 = viewer-left leg+shoe, 5,6 = viewer-right leg+shoe
function legUp(u, side = 'L', f = 1) { const i = side === 'L' ? 3 : 5; const lg = u.body.children[i], sh = u.body.children[i + 1];
  lg.position.y += 0.2 * f; lg.position.z += 0.1 * f; lg.rotation.x = -0.6 * f; sh.position.y += 0.3 * f; sh.position.z += 0.12 * f; }
function sitLegs(u) { for (const i of [3, 5]) { const lg = u.body.children[i], sh = u.body.children[i + 1]; lg.rotation.x = -1.5; lg.position.y += 0.08; lg.position.z += 0.2; sh.position.y += 0.3; sh.position.z += 0.42; } }
function cupsOn(s, wob = 0) { const c = s.P.cups; c.visible = true; c.position.copy(facePt(s, 0, 0.36, -0.02)); c.rotation.z = wob; }
// cold-open event (replayed in "cup"): one leg on a ball, 10 cups on the head; friend shoves -> bounces off and flies away
function shove(lt, s, t0) {
  const b = s.P.bigball; b.visible = true; b.position.set(-0.2, 0, 0.3);
  const u = heroAt(s, -0.2, 0.8, 0.3, 0.2); legUp(u, 'L', 1); cupsOn(s, 0.01 * Math.sin(lt * 7));
  const hit = t0 + 0.22, v = at2(s, 0, 0, 0.3, 1, -1.2);
  if (lt < hit) { const f = k(lt, t0 - 0.3, hit); s.hero2.position.set(1.4 - 0.75 * f, 0.6 * f, 0.3); v.arm('L', 1.6, 0.2, 0.1); v.arm('R', 1.6, 0.2, 0.1); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.3, brow: 0.9, look: [-0.4, 0], mouth: 'o', open: 0.6 }); }
  else { const f = k(lt, hit, hit + 1.5); s.hero2.position.set(0.65 + 2.0 * f, 0.6 + 3.4 * f - 0.8 * f * f, 0.3 - 1.5 * f); s.hero2.rotation.z = -TAU * 1.25 * f;
    v.arm('L', 2.6, 1.2, 0.2); v.arm('R', 2.6, 1.2, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); shock(v, [0.2, 0.3]); }
  u.arm('L', 0.3, 1.45, 0.1); u.arm('R', 0.3, 1.45, 0.1); u.hand('L', 'pa'); u.hand('R', 'pa');
  if (lt < hit + 1.0) u.face({ lid: 0.25, brow: 0.3, look: [0.4, 0], mouth: 'smile' });
  else { doya(u, [0, 0.05]); u.head.rotation.z = 0.06 * ease(k(lt, hit + 1.0, hit + 1.4)); }
  return u;
}
const plan = [
  // 0) cold open: shove -> friend flies away; push in to the face "…ゆれてないよ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.1, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.5, 2.1, 8.6], p1: [-0.15, 2.25, 3.5], l0: [0.5, 1.9, 0], l1: [-0.2, 2.22, 0.3], hold: 1.6, dur: 2.3 },
    shake: [[0.22, 0.05, 0.5]], lines: [[0.2, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -11], [0.22, 'impact_don', -9], [0.3, 'comic_boyon', -10], [0.55, 'whoosh_gust', -12], [2.35, 'comic_pico', -11]],
    stamps: [{ t: 0.0, text: 'えいっ!', x: 800, y: 560, rot: 8, color: YEL, size: 90, dur: 0.6 },
      { t: 0.22, text: 'ボヨーン!!', x: 760, y: 900, rot: -8, color: RED, size: 96, dur: 1.0 },
      { t: 2.3, text: '…ゆれてないよ♪', x: 540, y: 1380, rot: -4, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { shove(lt, s, 0.0); } },
  // 1) title: one-leg wobble
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.4, 'text_tin', -14], [2.9, 'comic_boyon', -12]],
    stamps: [{ t: 2.9, text: '10倍!?', x: 800, y: 1120, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); legUp(u, 'R', 1); s.hero.rotation.z = 0.12 * Math.sin(lt * 3.2);
      if (lt < 2.9) { u.arm('L', 0.3, 1.5 + 0.3 * Math.sin(lt * 5), 0.1); u.arm('R', 0.3, 1.5 - 0.3 * Math.sin(lt * 5), 0.1); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.2, brow: -0.6, browY: 1, look: [0, -0.2], mouth: 'o', open: 0.4 }); }
      else { s.hero.rotation.z = 0; u.arm('L', 2.6, 0.5, 0); u.arm('R', 0.4, 0.4, 0.2); shock(u, [0.2, 0.3]); } } },
  // 2) rule: sway 1/10
  { sc: 'st', say: ['rule'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['ふらつき', '1/10'],
    cam: { p0: [0.2, 1.6, 5.8], p1: [0.2, 1.6, 5.4], l0: [0.05, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.3, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふらつき[10分の1]', y: 450, size: 84, border: CY, sub: '揺れを感じる力10倍ですぐ直す（仮定）' }] : []; },
    note: '前提はすべて仮定の試算です',
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.3, 0.2); legUp(u, 'L', 1); s.hero.rotation.z = 0.012 * Math.sin(lt * 3);
      u.arm('L', 0.2, 1.5, 0); u.arm('R', 0.2, 1.5, 0); u.hand('L', 'pa'); u.hand('R', 'pa'); doya(u, [0.1, 0.1]); } },
  // 3) eyes closed one-leg 5 min while brushing teeth
  { sc: 'st', say: ['kataashi'], pre: 0.12, pal: ['#c8f0e0', '#e8fff4', '#2cb5a0'], show: [], hud: ['片足立ち', '5分'],
    cam: { p0: [0.1, 1.6, 5.2], p1: [0.1, 1.55, 4.8], l0: [0.05, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.0, 'comic_pico', -12], [3.4, 'whoosh_slide', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '片足立ち[5分]', y: 450, size: 90, border: CY, sub: '目を閉じて30秒（仮定）×10' }] : []; },
    tags(lt) { const t0 = this.lt.kataashi + 1.9; return lt > t0 ? [{ t: t0, text: 'ふつう 30秒', x: 290, y: 1370, h: 74, bg: '#ffffff' }, { t: t0 + 0.4, text: 'あなた 5分', x: 760, y: 1470, h: 92, bg: YEL }] : []; },
    stamps: [{ t: 3.4, text: 'シャカシャカ♪', x: 790, y: 1120, rot: 6, color: '#ffffff', size: 60, dur: 1.6 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.3, 0.1); legUp(u, 'R', 1);
      const br = s.P.brush; br.visible = true; const p = facePt(s, 0.1 + 0.03 * Math.sin(lt * 20), -0.2, 0.46); br.position.copy(p); br.rotation.set(0, -1.2, 0);
      u.reach('R', p.clone().add(V(0.14, -0.02, -0.04))); u.hand('R', 'gu'); u.arm('L', 0.2, 1.4, 0); u.hand('L', 'pa');
      u.face({ lid: 1, brow: 0.4, look: [0, 0], mouth: 'smile' }); } },
  // 4) train emergency brake: friend topples, hero doesn't budge (no strap)
  { sc: 'st', say: ['densha'], pre: 0.12, pal: ['#bfe8a0', '#e9f7d8', '#4cbf6a'], show: [], hud: ['つり革', 'なし'], hudColor: YEL, hero2: true,
    cam: { p0: [0.0, 1.7, 6.8], p1: [0.0, 1.65, 6.4], l0: [0.0, 1.3, 0] },
    shake: [[0.9, 0.05, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.85, 'train_door', -14], [0.9, 'whoosh_slide', -11], [1.3, 'comic_fall', -12], [2.6, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '急ブレーキも[平気]', y: 450, size: 86, border: CY, sub: '約0.13G（仮定）でもつり革なし' }] : []; },
    stamps: [{ t: 0.9, text: 'キキーッ!', x: 760, y: 820, rot: -6, color: RED, size: 76, dur: 0.9 }, { t: 2.0, text: 'ビクッともしない', x: 560, y: 1320, rot: 4, color: YEL, size: 60, dur: 1.6 }],
    act(lt, s) { const st = s.P.straps; st.visible = true;
      const u = heroAt(s, -0.5, 0, 0.3, 0.2); u.reach('L', facePt(s, 0.16, -0.62, 0.3)); u.reach('R', facePt(s, -0.16, -0.66, 0.32)); u.hand('L', 'gu'); u.hand('R', 'gu');
      if (lt < 0.9) u.face({ lid: 0.3, brow: 0.3, look: [0.3, 0], mouth: 'smile' }); else doya(u, [0.3, 0.1]);
      const v = at2(s, 0.35, 0, -0.1, 1, -0.3); const f = ease(k(lt, 0.9, 1.35));
      s.hero2.position.x = 0.35 + 0.25 * f; s.hero2.rotation.z = -0.6 * f;
      if (lt < 0.9) { v.arm('L', 2.9, 0.1, 0.4); v.hand('L', 'gu'); v.arm('R', 0.3, 0.3, 0.3); v.face({ lid: 0.4, brow: 0.3, look: [0, 0], mouth: 'flat' }); }
      else { v.arm('L', 2.4, 1.3, 0.2); v.arm('R', 2.4, 1.3, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); shock(v, [-0.3, 0.2]); } } },
  // 5) walk on a 1cm clothesline
  { sc: 'st', say: ['heikin'], pre: 0.12, pal: ['#b8c8ff', '#e6ecff', '#5a6cff'], show: [], hud: ['平均台', '1cm'], hudColor: YEL,
    cam: { p0: [0.1, 1.5, 7.0], p1: [0.1, 1.45, 6.6], l0: [0.0, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_pico', -13], [2.3, 'comic_pico', -13], [3.0, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '幅[1cm]でOK', y: 450, size: 90, border: CY, sub: '体操の平均台10cm×1/10' }] : []; },
    tags(lt) { const t0 = this.lt.heikin + 1.6; return lt > t0 ? [{ t: t0, text: 'ふつう 10cm', x: 290, y: 1400, h: 74, bg: '#ffffff' }, { t: t0 + 0.4, text: 'あなた 1cm', x: 760, y: 1490, h: 92, bg: YEL }] : []; },
    stamps: [{ t: 2.2, text: 'スタスタ♪', x: 790, y: 960, rot: 6, color: '#ffffff', size: 64, dur: 1.4 }],
    act(lt, s) { s.P.rope.visible = true; const w = ease(k(lt, 0.4, 4.2));
      const u = heroAt(s, -0.8 + 1.3 * w, 0.3, 0, 1.0); const st = Math.sin(lt * 8);
      legUp(u, st > 0 ? 'L' : 'R', 0.35 * Math.abs(st));
      u.arm('L', 0.2, 1.5, 0); u.arm('R', 0.2, 1.5, 0); u.hand('L', 'pa'); u.hand('R', 'pa'); doya(u, [-0.3, 0.1]); } },
  // 6) 10 cups on the head, shoved -> no spill (replay of the cold open)
  { sc: 'st', say: ['cup'], pre: 0.12, pal: ['#ffd6a0', '#fff1dc', '#ff7a2f'], show: [], hud: ['コップ', '10段'], hudColor: YEL, hero2: true,
    cam: { p0: [0.3, 2.0, 7.0], p1: [0.3, 2.0, 6.6], l0: [0.3, 1.6, 0] },
    shake: [[1.32, 0.04, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [1.1, 'whoosh_swing', -12], [1.32, 'impact_don', -11], [1.4, 'comic_boyon', -12], [2.6, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'コップ[10段]', y: 450, size: 90, border: CY, sub: 'ふつう1個×10（試算）' }] : []; },
    stamps: [{ t: 1.35, text: 'ボヨーン!', x: 790, y: 1000, rot: 6, color: RED, size: 72, dur: 1.0 }, { t: 2.4, text: 'こぼれない!', x: 300, y: 1350, rot: -6, color: YEL, size: 62, dur: 1.4 }],
    act(lt, s) { shove(lt, s, 1.1); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'グラッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.reach('L', facePt(s, -0.15, -0.18, 0.4)); u.reach('R', facePt(s, 0.15, -0.18, 0.4)); u.hand('L', 'pa'); u.hand('R', 'pa'); shock(u, [0, 0.1]); } },
  // 8) feeling the sway x10
  { sc: 'st', say: ['binkan'], pre: 0.12, pal: ['#ffd0dc', '#fff0f4', '#ff5a4f'], show: [], hud: ['揺れの感じ方', '×10'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.2], p1: [0.1, 1.55, 4.8], l0: [0.05, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '感じ方も[10倍]', y: 450, size: 88, border: RED, sub: 'ちょっとの揺れが大揺れに（試算）' }] : []; },
    stamps: [{ t: 1.0, text: 'ゆら〜', x: 790, y: 1100, rot: 8, color: RED, size: 76, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.3, 0.2); u.head.rotation.z = 0.25 * Math.sin(lt * 4);
      u.reach('L', facePt(s, -0.44, 0, 0.05)); u.reach('R', facePt(s, 0.44, 0, 0.05)); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.3, brow: -1, browY: 1, look: [0.4 * Math.sin(lt * 4), 0], mouth: 'o', open: 0.6 }); } },
  // 9) bus departure = pushed sideways by your own weight (1G)
  { sc: 'st', say: ['bus'], pre: 0.12, pal: ['#3a4a8a', '#5a6aa0', '#ffd23a'], show: [], hud: ['バスの発車', '1G'], hudColor: RED, dim: 0.85,
    cam: { p0: [0.1, 1.6, 5.6], p1: [0.1, 1.55, 5.2], l0: [0.05, 1.25, 0] },
    shake: [[0.8, 0.04, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_gust', -11], [1.1, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '横から[体重ぶん]', y: 450, size: 84, border: RED, sub: '発車0.1G（仮定）×10＝約1G' }] : []; },
    stamps: [{ t: 0.85, text: 'ブロロン!', x: 300, y: 1100, rot: -6, color: YEL, size: 72, dur: 0.9 }, { t: 1.6, text: 'うわぁ〜', x: 800, y: 1250, rot: 6, color: '#ffffff', size: 64, dur: 1.2 }],
    act(lt, s) { s.P.bus.visible = true; const f = ease(k(lt, 0.8, 1.3));
      const u = heroAt(s, -0.5 + 0.4 * f, 0, 0.3, 0.15); s.hero.rotation.z = -0.45 * f;
      if (f < 0.1) { u.arm('L', 0.3, 0.4, 0.3); u.arm('R', 0.3, 0.4, 0.3); u.face({ lid: 0.3, brow: 0.3, look: [0, 0], mouth: 'smile' }); }
      else { u.arm('L', 2.3, 1.3, 0.2); u.arm('R', 1.6, 1.0, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); shock(u, [-0.3, 0.2]); } } },
  // 10) spinning chair: 1 turn -> eyes spin 10 turns
  { sc: 'st', say: ['isu'], pre: 0.12, pal: ['#c9a6ff', '#efe4ff', '#7a4cff'], show: [], hud: ['目が回る', '10回転'], hudColor: RED,
    cam: { p0: [0.1, 1.5, 5.4], p1: [0.1, 1.45, 5.0], l0: [0.05, 1.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.4, 'whoosh_slide', -12], [1.5, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '目は[10回転]ぶん', y: 450, size: 86, border: RED, sub: '1回転×10（試算）' }] : []; },
    stamps: [{ t: 1.5, text: 'ぐるぐる〜', x: 780, y: 1060, rot: 6, color: RED, size: 70, dur: 1.6 }],
    act(lt, s) { const c = s.P.chair; c.visible = true; c.position.set(0, 0, 0.2); const sp = ease(k(lt, 0.4, 1.4)) * TAU; c.rotation.y = sp;
      const u = heroAt(s, 0, 0.12, 0.2, sp); sitLegs(u);
      if (lt < 1.4) { u.arm('L', 1.0, 1.0, 0.3); u.arm('R', 1.0, 1.0, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.2, brow: 0.5, look: [0, 0], mouth: 'smile' }); }
      else { u.head.rotation.z = 0.22 * Math.sin(lt * 5); u.arm('L', 1.8, 1.2, 0.6); u.arm('R', 0.4, 0.8, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa');
        u.face({ lid: 0.1, brow: -1, browY: 1, look: [0.45 * Math.cos(lt * 9), 0.45 * Math.sin(lt * 9)], mouth: 'o', open: 0.7 }); } } },
  // 11) good news / bad news: PE perfect / every amusement-park ride impossible
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#2cb5a0'], show: [], hud: ['遊園地', '全部ムリ'], hudColor: RED, hero2: true,
    cam: { p0: [0.05, 1.6, 6.0], p1: [0.05, 1.6, 5.6], l0: [0.05, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'whoosh_slide', -12], [2.2, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 1.5; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：体育は満点', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：遊園地は全部ムリ', x: 540, y: 600, h: 78, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 2.0, text: 'オエ〜…', x: 300, y: 1050, rot: -6, color: '#ffffff', size: 68, dur: 1.4 }],
    act(lt, s) {
      if (lt < 1.5) { s.hero2.visible = false; const u = heroAt(s, 0, 0, 0.3, 0); legUp(u, 'L', 1); const md = s.P.medal; md.visible = true; md.position.copy(facePt(s, 0, -0.62, 0.32));
        u.arm('L', 2.7, 0.4, 0.1); u.arm('R', 2.7, 0.4, 0.1); u.hand('L', 'gu'); u.hand('R', 'gu'); u.face({ lid: 0.5, brow: 0.7, look: [0, 0.2], mouth: 'smile' }); }
      else { const tc = s.P.teacup; tc.visible = true; tc.position.set(0.75, 0, -0.4); tc.rotation.y = lt * 4;
        const v = at2(s, 0.75, 0.1, -0.4, 1, -0.3); v.arm('L', 2.8, 0.4, 0.1); v.arm('R', 2.8, 0.4, 0.1); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.6, brow: 0.6, look: [0, 0.2], mouth: 'smile' });
        const u = heroAt(s, -0.6, 0, 0.4, 0.3); u.reach('L', facePt(s, -0.08, -0.22, 0.4)); u.reach('R', facePt(s, 0.08, -0.24, 0.42)); u.hand('L', 'pa'); u.hand('R', 'pa');
        u.head.rotation.z = 0.15 * Math.sin(lt * 3); u.face({ lid: 0.4, brow: -1, browY: 1, look: [0.4, 0], mouth: 'flat' }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.3, 0.1); legUp(u, 'R', 1); s.hero.rotation.z = 0.02 * Math.sin(lt * 2); u.reach('R', facePt(s, 0.42, 0.02, 0.05)); u.hand('R', 'pa');
      u.arm('L', 0.2, 1.5, 0.1); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = -0.1 + Math.sin(lt * 1.6) * 0.06; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); u.head.position.set(0, 1.44, 0);
    for (const i of [3, 4, 5, 6]) { const c = u.body.children[i]; if (!c.userData.h0) c.userData.h0 = c.position.clone(); c.position.copy(c.userData.h0); c.rotation.set(0, 0, 0); } }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero.rotation.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[バランス感覚]が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['バランス感覚', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
