// ep150_yawaraka10x (pop / arm B 体の能力が一発で10倍): もしも体のやわらかさが一発で10倍になったら？
// 型は sp_geppu2x / ep148。台本・数字・小道具は自作。
// 前提（試算）: 「やわらかさ10倍」= 関節の曲がる角度が10倍（すべて仮定の基準値×10）
//   首の回旋 左右60° → 600° = 1.67周（真後ろ180°は3倍で足りる）
//   前屈（股関節）90° → 900° = 2.5周 / 肩 180° → 1800° = 5回転
//   靴下を立ったまま1秒（仮定）/ 寝返り1晩20回（仮定）× ほどく30秒 = 10分
//   落とし穴: 関節がゆるい（過可動）ほど脱臼しやすい・姿勢を筋肉で支える必要（一般的な説明、数値は使わない）
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep150_yawaraka10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffd0e8', '#fff3c4', '#ff6fae'];
const TAU = Math.PI * 2;

function makeTree() { const g = G(); cyl(0.07, 0.1, 0.7, '#8a5a3a', 0, 0.35, 0, g); sph(0.42, '#4cbf6a', 0, 0.95, 0, g); sph(0.3, '#5fd27a', 0.22, 1.2, 0.08, g); sph(0.28, '#46b060', -0.25, 1.15, 0.05, g); return g; }
function makeSock() { const g = G(); caps(0.07, 0.16, '#ff5a4f', 0, 0, 0, g); const t = caps(0.07, 0.08, '#ff5a4f', 0, -0.12, 0.07, g); t.rotation.x = Math.PI / 2; rbox(0.16, 0.05, 0.16, 0.02, '#ffffff', 0, 0.12, 0, g); return g; }
function makeBed() { const g = G(); rbox(1.6, 0.3, 0.9, 0.05, '#c98a5a', 0, 0.15, 0, g); rbox(1.5, 0.12, 0.85, 0.05, '#ffffff', 0, 0.36, 0, g); rbox(1.0, 0.14, 0.88, 0.06, '#ff9ac0', 0.25, 0.47, 0, g); return g; }
function makeMat() { const g = G(); rbox(1.6, 0.04, 0.8, 0.02, '#6fb7ff', 0, 0.02, 0, g); for (let i = 0; i < 9; i++) rbox(0.02, 0.045, 0.2, 0.005, '#ffffff', -0.7 + i * 0.175, 0.03, 0.28, g); return g; }
function makeWalls() { const g = G(); for (const sx of [-1, 1]) { const w = G(); w.position.x = sx * 1.2; g.add(w);
  for (let i = 0; i < 2; i++) { const c = ['#6fb7ff', '#8fe0a8', '#c9a6ff', '#ffb26b'][i + (sx > 0 ? 2 : 0)]; const p = G(); p.position.set(sx * i * 0.35, 0, -0.2 - i * 0.3); w.add(p);
    caps(0.27, 0.6, c, 0, 0.75, 0, p); sph(0.36, '#ffd3ad', 0, 1.5, 0, p); } } return g; }
function makeNeck() { const m = cyl(0.1, 0.1, 1, '#ffd3ad'); return m; }
function makeMedal() { const g = G(); cyl(0.16, 0.16, 0.04, '#ffcc33', 0, 0, 0, g).rotation.x = Math.PI / 2; cyl(0.11, 0.11, 0.05, '#ffe27a', 0, 0, 0.005, g).rotation.x = Math.PI / 2; rbox(0.1, 0.25, 0.02, 0.01, '#ff5a4f', 0, 0.22, -0.01, g); return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('tree', makeTree()); reg('sock', makeSock()); reg('mybed', makeBed()); reg('mat', makeMat()); reg('walls', makeWalls()); reg('neck', makeNeck()); reg('medal', makeMedal());
}
const PROPS = ['tree', 'sock', 'mybed', 'mat', 'walls', 'neck', 'medal'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
function at2(s, x, y, z, sc, ry = -0.4) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); w.scale.setScalar(sc); return w.userData; }
const shock = (u, look = [0, 0]) => u.face({ lid: 0, brow: -1, browY: 1, look, mouth: 'o', open: 1 });
const doya = (u, look = [0, 0.1]) => u.face({ lid: 0.55, brow: 0.7, look, mouth: 'smile' });
// stretchy neck: move the head (body-local) and draw a skin-colour tube from the collar to it
function neckTo(s, u, x, y, z) {
  u.head.position.set(x, y, z); s.hero.updateMatrixWorld(true);
  const a = new THREE.Vector3(0, 1.16, 0.02).applyMatrix4(u.body.matrixWorld), b = new THREE.Vector3(); u.head.getWorldPosition(b);
  const N = s.P.neck, d = b.clone().sub(a), L = d.length(); N.visible = L > 0.3; if (!N.visible) return;
  N.position.copy(a).add(b).multiplyScalar(0.5); N.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); N.scale.set(1, L, 1);
}
// cold-open event (replayed in "ushiro"): friend sneaks up "わっ!" -> only the head spins round 1.5 turns and catches them
function surprise(lt, s, t0, outro = false) {
  const u = heroAt(s, -0.25, 0, 0.5, 0.15);
  const v = at2(s, 0.55, 0, -0.6, 1, -0.35); const hit = t0 + 0.55;
  if (lt < t0) { v.arm('L', 1.2, 0.4, 0.8); v.arm('R', 1.2, 0.4, 0.8); v.face({ lid: 0.4, brow: 0.6, look: [-0.4, 0], mouth: 'smile' }); }
  else if (lt < hit) { v.arm('L', 2.7, 0.6, 0.2); v.arm('R', 2.7, 0.6, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: 0.8, look: [-0.4, 0], mouth: 'o', open: 1 }); }
  else { const b = ease(k(lt, hit, hit + 0.5)); s.hero2.rotation.x = -0.45 * b; s.hero2.position.z = -0.6 - 0.25 * b; v.arm('L', 2.2, 1.2, 0.3); v.arm('R', 2.2, 1.2, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); shock(v, [-0.3, 0.2]); }
  // head: 0 -> 540° (looking straight back) between t0 and hit, holds, then spins back to the camera
  const back = outro ? t0 + 1.25 : t0 + 1.6;
  const ang = lt < t0 ? 0 : lt < hit ? 3 * Math.PI * ease(k(lt, t0, hit)) : lt < back ? 3 * Math.PI : 3 * Math.PI + Math.PI * ease(k(lt, back, back + 0.3));
  u.head.rotation.y = ang;
  if (lt < t0) { u.arm('L', 0.3, 0.3, 0.3); u.arm('R', 0.3, 0.3, 0.3); u.face({ lid: 0.3, brow: 0.3, look: [0.2, 0], mouth: 'smile' }); }
  else if (lt < back + 0.3) { u.arm('L', 0.4, 0.5, 0.4); u.arm('R', 0.4, 0.5, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); doya(u, [0, 0]); }
  else { u.reach('R', facePt(s, 0.36, 0.05, 0.25)); u.hand('R', 'choki'); u.arm('L', 0.3, 0.4, 0.4); u.head.rotation.z = 0.12 * ease(k(lt, back + 0.3, back + 0.6)); doya(u, [0.05, 0.05]); }
  return u;
}
const plan = [
  // 0) cold open: "わっ!" from behind -> head spins round -> push in, peace "見えてたよ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.1, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.1, 1.6, 6.4], p1: [-0.2, 1.5, 3.55], l0: [0.1, 1.1, 0], l1: [-0.22, 1.42, 0.5], hold: 1.6, dur: 2.3 },
    shake: [[0.1, 0.05, 0.5]], lines: [[0.1, 0.8]],
    sfx: [[0.0, 'text_impact', -10], [0.12, 'whoosh_gust', -11], [0.65, 'comic_surprise', -11], [1.6, 'whoosh_slide', -13], [2.35, 'comic_pico', -11]],
    stamps: [{ t: 0.0, text: 'わっ!!', x: 800, y: 560, rot: 8, color: YEL, size: 96, dur: 0.8 },
      { t: 0.2, text: 'クルッ!!', x: 300, y: 1180, rot: -8, color: RED, size: 92, dur: 0.9 },
      { t: 2.3, text: '…見えてたよ♪', x: 540, y: 1360, rot: -4, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { surprise(lt, s, 0.08, false); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.4, 'text_tin', -14], [2.9, 'comic_boyon', -12]],
    stamps: [{ t: 2.9, text: '10倍!?', x: 800, y: 1120, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15);
      if (lt < 2.9) { u.arm('L', 2.9, 0.15, 0.1); u.arm('R', 2.9, 0.15, 0.1); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.z = 0.15 * Math.sin(lt * 2.5); u.face({ lid: 0.7, brow: 0.3, look: [0, 0.2], mouth: 'o', open: 0.4 }); }
      else { u.arm('L', 2.6, 0.5, 0); u.arm('R', 0.4, 0.4, 0.2); shock(u, [0.2, 0.3]); } } },
  // 2) rule: every joint angle x10
  { sc: 'st', say: ['rule'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['関節の角度', '×10'],
    cam: { p0: [0.2, 1.6, 5.8], p1: [0.2, 1.6, 5.4], l0: [0.05, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_boyon', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '曲がる角度[10倍]', y: 450, size: 86, border: CY, sub: '首・肩・股関節…ぜんぶ（試算）' }] : []; },
    note: '大人の前屈は90年代末より低下（スポーツ庁）',
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.3, 0.2); const w = Math.sin(lt * 3);
      u.arm('L', 1.4 + w, 1.4, 2.2); u.arm('R', 1.4 - w, 1.4, 2.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.z = 0.35 * w;
      u.face({ lid: 0.3, brow: 0.5, look: [0.3 * w, 0.1], mouth: 'smile' }); } },
  // 3) neck 600°
  { sc: 'st', say: ['neck'], pre: 0.12, pal: ['#c8f0e0', '#e8fff4', '#2cb5a0'], show: [], hud: ['首', '600°'],
    cam: { p0: [0.1, 1.6, 5.2], p1: [0.1, 1.55, 4.8], l0: [0.05, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'whoosh_slide', -12], [2.6, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '首が[600°]', y: 450, size: 90, border: CY, sub: '60°（仮定）×10（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.neck + 1.4; return lt > t0 ? [{ t: t0, text: 'ふつう 60°', x: 290, y: 1370, h: 74, bg: '#ffffff' }, { t: t0 + 0.4, text: 'あなた 1周半', x: 760, y: 1470, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.3, 0.1);
      const f = lt < 1.4 ? 0 : ease(k(lt, 1.4, 2.6)); u.head.rotation.y = (lt < 1.4 ? 1.05 * Math.sin(lt * 4) : (10 / 3) * Math.PI * f);
      u.reach('L', facePt(s, -0.42, -0.05, 0.05)); u.reach('R', facePt(s, 0.42, -0.05, 0.05)); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(f > 0.95 ? { lid: 0.5, brow: 0.7, look: [0.4, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.5, look: [0, 0], mouth: 'o', open: 0.5 }); } },
  // 4) see straight behind (replay of the cold open, hide-and-seek)
  { sc: 'st', say: ['ushiro'], pre: 0.12, pal: ['#bfe8a0', '#e9f7d8', '#4cbf6a'], show: [], hud: ['かくれんぼ', '最強'], hudColor: YEL, hero2: true,
    cam: { p0: [0.1, 1.6, 6.2], p1: [0.1, 1.6, 5.8], l0: [0.1, 1.15, 0] },
    shake: [[0.6, 0.04, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [0.5, 'whoosh_gust', -12], [1.1, 'comic_surprise', -12], [2.8, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[真後ろ]が見える', y: 450, size: 86, border: CY, sub: '180°なら3倍で足りる' }] : []; },
    stamps: [{ t: 0.4, text: 'クルッ!', x: 300, y: 1150, rot: -6, color: RED, size: 76, dur: 0.9 }, { t: 1.4, text: 'みーつけた!', x: 760, y: 1250, rot: 6, color: YEL, size: 66, dur: 1.3 }],
    act(lt, s) { const t = s.P.tree; t.visible = true; t.position.set(1.15, 0, -1.2); surprise(lt, s, 0.4, true); } },
  // 5) forward bend 900°: head down to the floor, and still more
  { sc: 'st', say: ['zenkutsu'], pre: 0.12, pal: ['#b8c8ff', '#e6ecff', '#5a6cff'], show: [], hud: ['前屈', '900°'], hudColor: YEL,
    cam: { p0: [0.5, 1.8, 6.6], p1: [0.5, 1.75, 6.2], l0: [0.3, 1.15, 0.3] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_boyon', -11], [2.6, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '前屈[900°]', y: 450, size: 90, border: CY, sub: '90°（仮定）×10＝2周半' }] : []; },
    stamps: [{ t: 1.2, text: 'ぺたーん', x: 300, y: 900, rot: -6, color: YEL, size: 76, dur: 1.2 }, { t: 2.6, text: 'まだ余る!', x: 760, y: 880, rot: 6, color: RED, size: 68, dur: 1.1 }],
    act(lt, s) { const m = s.P.mat; const u = heroAt(s, -0.35, 0, 0.1, 1.0); m.visible = true; m.position.copy(V(0, 0, 0.75).applyEuler(s.hero.rotation).add(s.hero.position)); m.rotation.y = 1.0;
      const f = ease(k(lt, 0.4, 1.2)), g = ease(k(lt, 2.4, 3.0));
      neckTo(s, u, 0, 1.44 - 1.05 * f, 0.55 * f + 0.25 * g + 0.04 * Math.sin(lt * 5) * g);
      u.head.rotation.x = 0.2 * f - 0.2 * g; u.head.rotation.y = -0.8 * f;
      u.reach('L', V(-0.15, 0.08, 0.95).applyEuler(s.hero.rotation).add(s.hero.position)); u.reach('R', V(0.15, 0.08, 0.95).applyEuler(s.hero.rotation).add(s.hero.position)); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(g > 0.5 ? { lid: 0.5, brow: 0.7, look: [0.2, 0.3], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0, 0.3], mouth: 'o', open: 0.4 }); } },
  // 6) shoulder 5 turns: windmill -> scratch the itchy spot on the back
  { sc: 'st', say: ['kata'], pre: 0.12, pal: ['#ffd6a0', '#fff1dc', '#ff7a2f'], show: [], hud: ['肩', '5回転'], hudColor: YEL,
    cam: { p0: [-0.9, 1.6, 5.0], p1: [-0.9, 1.55, 4.6], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.5, 'whoosh_slide', -12], [1.9, 'comic_pico', -13], [2.3, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '肩が[5回転]', y: 450, size: 90, border: CY, sub: '180°（仮定）×10（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.kata + 1.7; return lt > t0 ? [{ t: t0, text: 'かゆい所に全部届く', x: 540, y: 1470, h: 92, bg: YEL }] : []; },
    stamps: [{ t: 1.9, text: 'ポリポリ♪', x: 790, y: 1150, rot: 6, color: '#ffffff', size: 64, dur: 1.3 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, -0.55);
      if (lt < 1.7) { u.arm('R', lt * 14, 0.3, 0.1); u.hand('R', 'pa'); u.arm('L', 0.3, 0.4, 0.3); u.face({ lid: 0.2, brow: 0.5, look: [0.3, 0.2], mouth: 'o', open: 0.6 }); }
      else { const sc = 0.04 * Math.sin(lt * 18); u.reach('R', facePt(s, 0.05 + sc, -0.62, -0.32)); u.hand('R', 'gu'); u.reach('L', facePt(s, -0.1, -0.9 - sc, -0.3)); u.hand('L', 'gu');
        u.head.rotation.z = -0.15; u.face({ lid: 0.85, brow: 0.2, look: [0, 0.2], mouth: 'smile' }); } } },
  // 7) socks in 1 second, standing
  { sc: 'st', say: ['kutsushita'], pre: 0.12, pal: ['#fff0a0', '#fffbe0', '#ffb000'], show: [], hud: ['靴下', '1秒'], hudColor: YEL,
    cam: { p0: [0.4, 1.8, 6.4], p1: [0.4, 1.75, 6.0], l0: [0.2, 1.15, 0.2] },
    sfx: [[0.3, 'text_pa', -10], [1.1, 'whoosh_slide', -12], [1.5, 'comic_pico', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '靴下[1秒]', y: 450, size: 90, border: CY, sub: '立ったまま・前屈で（仮定）' }] : []; },
    stamps: [{ t: 1.5, text: 'スポッ!', x: 760, y: 1250, rot: 6, color: RED, size: 76, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.3, 0, 0.2, 0.9); const f = ease(k(lt, 0.6, 1.1)), up = ease(k(lt, 1.6, 2.0));
      neckTo(s, u, 0, 1.44 - 0.95 * f * (1 - up), 0.5 * f * (1 - up));
      u.head.rotation.x = 0.25 * f * (1 - up); u.head.rotation.y = -0.8 * f * (1 - up);
      const so = s.P.sock; so.visible = lt < 1.5; const foot = V(0.13, 0.12, 0.08).applyEuler(s.hero.rotation).add(s.hero.position);
      const hand = V(0.4, 0.8, 0.6).applyEuler(s.hero.rotation).add(s.hero.position).lerp(foot.clone().add(V(0, 0.15, 0.25)), f); so.position.copy(hand); so.rotation.set(0, 0, 0.3);
      u.reach('R', hand.clone().add(V(0, 0.05, 0))); u.hand('R', 'gu'); u.reach('L', hand.clone().add(V(-0.1, 0.05, 0))); u.hand('L', 'gu');
      if (lt > 1.5) { u.arm('L', 2.6, 0.4, 0.1); u.hand('L', 'choki'); u.arm('R', 0.3, 0.4, 0.3); u.hand('R', 'pa'); }
      u.face(lt > 1.5 ? { lid: 0.5, brow: 0.7, look: [0.2, 0.2], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.2, -0.3], mouth: 'o', open: 0.3 }); },
    finish(s) {} },
  // 8) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.reach('L', facePt(s, -0.15, -0.18, 0.4)); u.reach('R', facePt(s, 0.15, -0.18, 0.4)); u.hand('L', 'pa'); u.hand('R', 'pa'); shock(u, [0, 0.1]); } },
  // 9) loose joints dislocate easily
  { sc: 'st', say: ['dakkyu'], pre: 0.12, pal: ['#ffd0dc', '#fff0f4', '#ff5a4f'], show: [], hud: ['関節', 'ゆるゆる'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.2], p1: [0.1, 1.55, 4.8], l0: [0.05, 1.3, 0] },
    shake: [[1.3, 0.03, 0.3]],
    sfx: [[0.3, 'text_pa', -10], [1.3, 'comic_tsukkomi', -12], [2.0, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[脱臼]しやすい', y: 450, size: 88, border: RED, sub: '動きすぎると外れやすい' }] : []; },
    stamps: [{ t: 1.3, text: 'カクッ', x: 790, y: 1050, rot: 8, color: RED, size: 76, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.3, 0.2); const f = ease(k(lt, 1.2, 1.45));
      u.arm('R', 2.4 - 2.6 * f, 0.3 + 1.6 * f, 0.1 + 2.0 * f); u.hand('R', 'pa');
      u.reach('L', facePt(s, 0.3, -0.45, 0.25)); u.hand('L', 'pa');
      u.face(f > 0.5 ? { lid: 0, brow: -1, browY: 1, look: [0.5, -0.2], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.5, look: [0.4, 0.3], mouth: 'smile' }); } },
  // 10) standing is a workout
  { sc: 'st', say: ['tatsu'], pre: 0.12, pal: ['#3a4a8a', '#5a6aa0', '#ffd23a'], show: [], hud: ['立つだけで', '筋トレ'], hudColor: RED, dim: 0.85,
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.0], l0: [0.05, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_boyon', -13], [2.8, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '立つだけで[筋トレ]', y: 450, size: 82, border: RED, sub: '筋肉で支える（仮定）' }] : []; },
    stamps: [{ t: 1.5, text: 'プルプル…', x: 780, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.6 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.3, 0.15); const j = Math.sin(lt * 40);
      u.body.position.x = 0.012 * j; u.body.rotation.z = 0.05 * Math.sin(lt * 3); u.head.rotation.z = 0.25 * Math.sin(lt * 2.2);
      u.arm('L', 0.6, 1.2, 0.6); u.arm('R', 0.6, 1.2, 0.6); u.hand('L', 'gu'); u.hand('R', 'gu');
      u.face({ lid: 0.6, brow: -1, browY: 1, look: [0, 0], mouth: 'flat' }); } },
  // 11) tangled into a knot by 20 turns in bed; 10 minutes to untie
  { sc: 'st', say: ['negaeri'], pre: 0.12, pal: ['#c9a6ff', '#efe4ff', '#7a4cff'], show: [], hud: ['ほどくのに', '10分'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.6], p1: [0.1, 1.55, 5.2], l0: [0.1, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.8, 'comic_surprise', -12], [3.6, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '朝は[結び目]', y: 450, size: 90, border: RED, sub: '20回×30秒（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.negaeri + 3.0; return lt > t0 ? [{ t: t0, text: 'ほどくのに 10分', x: 540, y: 1470, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.8, text: 'こんがらがり!', x: 760, y: 1120, rot: 6, color: RED, size: 64, dur: 1.4 }],
    act(lt, s) { const B = s.P.mybed; B.visible = true; B.position.set(-0.2, 0, 0.1);
      const u = heroAt(s, -0.2, 0, -0.35, 0.1); const tw = ease(k(lt, 0.6, 1.8));
      u.head.rotation.z = 0.9 * tw + 0.08 * Math.sin(lt * 3); u.head.rotation.y = -0.4 * tw;
      if (tw > 0.5) { u.reach('L', facePt(s, 0.5, -0.4, 0.3)); u.reach('R', facePt(s, -0.5, -0.35, 0.35)); } else { u.arm('L', 2.7, 0.3, 0.2); u.arm('R', 2.7, 0.3, 0.2); }
      u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt < 0.6 ? { lid: 1, brow: 0.2, look: [0, 0], mouth: 'smile' } : { lid: 0.3, brow: -1, browY: 1, look: [0.3, 0.2], mouth: 'o', open: 0.6 }); } },
  // 12) good news / bad news: No.1 in the bend test / folded in three on a packed train
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#2cb5a0'], show: [], hud: ['満員電車', '三つ折り'], hudColor: RED,
    cam: { p0: [0.05, 1.6, 6.0], p1: [0.05, 1.6, 5.6], l0: [0.05, 1.2, 0] },
    shake: [[1.8, 0.04, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.6, 'whoosh_slide', -12], [1.9, 'impact_don', -12], [2.6, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 1.5; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：前屈テスト1位', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：満員電車で三つ折り', x: 540, y: 600, h: 78, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 1.9, text: 'ギュウ〜!!', x: 560, y: 960, rot: -6, color: RED, size: 72, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0.3, 0);
      if (lt < 1.5) { const md = s.P.medal; md.visible = true; md.position.copy(facePt(s, 0, -0.62, 0.32)); u.arm('L', 2.7, 0.4, 0.1); u.arm('R', 2.7, 0.4, 0.1); u.hand('L', 'gu'); u.hand('R', 'gu'); u.face({ lid: 0.5, brow: 0.7, look: [0, 0.2], mouth: 'smile' }); }
      else { const W = s.P.walls; W.visible = true; const f = ease(k(lt, 1.5, 1.95));
        W.children[0].position.x = -1.6 + 0.62 * f; W.children[1].position.x = 1.6 - 0.62 * f;
        u.body.scale.set(1 - 0.35 * f, 1 - 0.3 * f, 1); u.head.rotation.z = 0.5 * f;
        u.arm('L', 2.9, 0.0, 0.2); u.arm('R', 0.2, 0.1, 2.4); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.3, brow: -1, browY: 1, look: [0.3, 0.3], mouth: 'o', open: 0.8 }); } } },
  // 13) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); u.reach('R', facePt(s, 0.42, 0.02, 0.05)); u.hand('R', 'pa');
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = -0.1 + Math.sin(lt * 1.6) * 0.06; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); u.head.position.set(0, 1.44, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.P.walls.children[0].position.x = -1.2; s.P.walls.children[1].position.x = 1.2;
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[体のやわらかさ]が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['やわらかさ', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
