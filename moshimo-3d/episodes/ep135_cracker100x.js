// ep135_cracker100x (pop / arm C 身近な物が一発で巨大化): もしもクラッカーが一発で100倍になったら？
// 型は sp_geppu2x / ep133。台本・数字・小道具は自作。
// 前提（試算）: ふつう 長さ10cm・5g・紙テープ10本×30cm・ひも20cm・1個50円（すべて仮定）
//   長さ×100＝10m（1階3m で3階建て）、重さ×100³＝5t（乗用車1.5t で3.3台）、テープ 30m×10本＝300m（サッカー場105m で約3つ）
//   音のエネルギー×100万＝+60dB。音の強さ∝1/距離² → 距離1000倍で同じ強さ＝1km先でも耳元1mと同じ
//   ひも20cm×100＝20m / 半径1km×東京都の人口密度6,403人/km²（総務省 国勢調査 2020）＝約2万人
//   値段∝材料の量：50円×100万＝5,000万円 / テープ面積 300m×0.5m(幅5mm×100)＝150m² ÷ 教室64m²＝約2つ
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep135_cracker100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const YAX = new THREE.Vector3(0, 1, 0);
const rnd = (i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
const HOOK = ['#ffb3c0', '#fff0f3', '#1f8a4c'];
const BODY = M('#e8344a', 0.45), BAND = M('#ffd23a', 0.4), WHITE = M('#ffffff', 0.5), GOLD = M('#f2c14e', 0.3), STR = M('#ffffff', 0.6), WIN = M('#bfe6ff', 0.3), WALL = M('#f0e6d6', 0.7), ROOF = M('#c8553d', 0.6);
const TAPEC = ['#ff5a4f', '#ffd23a', '#35d0ff', '#ff7ad9', '#6be36b', '#ffffff'];
const SKIN = '#ffd3ad';

// cracker: base (pull end) at origin, mouth at +Y (length 1)
function cracker() { const g = G();
  cyl(0.2, 0.07, 1.0, BODY, 0, 0.5, 0, g);
  cyl(0.15, 0.115, 0.08, BAND, 0, 0.42, 0, g); cyl(0.185, 0.165, 0.06, WHITE, 0, 0.78, 0, g);
  cyl(0.205, 0.205, 0.03, GOLD, 0, 1.0, 0, g); sph(0.05, GOLD, 0, -0.01, 0, g, 1, 0.5, 1);
  return g; }
function stick(m, a, b) { const d = b.clone().sub(a); const l = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(YAX, d.normalize()); m.scale.set(1, l, 1); m.visible = true; }
function car(c) { const g = G();
  rbox(1.0, 0.28, 0.5, 0.08, c, 0, 0.27, 0, g); rbox(0.55, 0.22, 0.46, 0.08, '#cfeeff', -0.05, 0.5, 0, g);
  for (const [x, z] of [[-0.32, 0.26], [0.32, 0.26], [-0.32, -0.26], [0.32, -0.26]]) { const w = cyl(0.12, 0.12, 0.06, '#23262f', x, 0.12, z, g); w.rotation.x = Math.PI / 2; }
  return g; }
function house(fl, w = 1.6) { const g = G(); const h = fl * 0.85;
  rbox(w, h, 1.3, 0.05, WALL, 0, h / 2, 0, g);
  for (let f = 0; f < fl; f++) for (const c of [-1, 1]) rbox(0.36, 0.4, 0.04, 0.04, WIN, c * w * 0.25, 0.45 + f * 0.85, 0.66, g);
  const r = cyl(0, w * 0.78, 0.6, ROOF, 0, h + 0.3, 0, g); r.rotation.y = Math.PI / 4; r.scale.z = 0.85; return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('small', cracker()); reg('giant', cracker());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 16; i++) g.userData.items.push(rbox(0.05, 1, 0.012, 0.004, M(TAPEC[i % 6], 0.5), 0, 0, 0, g)); reg('tapes', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 30; i++) g.userData.items.push(rbox(0.07, 0.07, 0.012, 0.005, M(TAPEC[(i + 2) % 6], 0.5), 0, 0, 0, g)); reg('conf', g); }
  { const g = G(); const a = rbox(0.05, 0.55, 0.012, 0.004, M(TAPEC[0], 0.5), -0.44, -0.12, 0.08, g); a.rotation.z = 0.25;
    const b = rbox(0.05, 0.7, 0.012, 0.004, M(TAPEC[2], 0.5), 0.45, -0.2, 0.02, g); b.rotation.z = -0.2;
    const c = rbox(0.7, 0.05, 0.012, 0.004, M(TAPEC[1], 0.5), 0.02, 0.4, 0.12, g); c.rotation.set(-0.9, 0, 0.12); reg('drape', g); }
  { const s = cyl(0.012, 0.012, 1, STR); s.castShadow = false; reg('str', s); }
  reg('house3', house(3));
  { const g = G(); ['#35a0ff', '#6be36b', '#ff7ad9'].forEach((c, i) => { const o = car(c); o.position.set((i - 1) * 1.15, 0, 0); g.add(o); }); g.userData.items = g.children.slice(); reg('cars', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3; const h = house(1 + (i % 2), 1.1); h.position.set(Math.cos(a) * 2.7, 0, Math.sin(a) * 1.7 - 0.6); h.rotation.y = -a + Math.PI / 2; h.scale.setScalar(0.6); g.add(h); g.userData.items.push(h); } reg('town', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 6; i++) { const b = G(); rbox(0.34, 0.16, 0.008, 0.01, '#5fae6b', 0, 0, 0, b); rbox(0.3, 0.12, 0.004, 0.008, '#cfe9c8', 0, 0, 0.005, b); g.add(b); g.userData.items.push(b); } reg('bills', g); }
}
const PROPS = ['small', 'giant', 'tapes', 'conf', 'drape', 'str', 'house3', 'cars', 'town', 'bills'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
function hold(s, w, side, p, name, sc, dy = -0.35, tilt = 0) { const u = w.userData; u.reach(side, p); u.hand(side, 'gu');
  const d = s.P[name]; d.visible = true; d.scale.setScalar(sc); d.position.copy(p).add(V(0, dy * sc, 0)); d.rotation.set(0, w.rotation.y, tilt); return d; }
// streamers out of a mouth
function spray(s, lt, t0, o, dir, len, w = 1) { if (lt < t0) return; const g = s.P.tapes; g.visible = true;
  g.userData.items.forEach((it, i) => { const r1 = rnd(i), r2 = rnd(i + 50), r3 = rnd(i + 90); const e = ease(k(lt, t0, t0 + 0.35 + 0.25 * r1));
    const d = dir.clone().add(V((r1 - 0.5) * 0.9, (r2 - 0.5) * 0.5, (r3 - 0.5) * 0.7)).normalize(); d.y -= 0.35 * k(lt, t0 + 0.6, t0 + 2.2); d.normalize();
    const l = len * (0.55 + 0.45 * r2) * e + 0.001; stick(it, o, o.clone().addScaledVector(d, l)); it.scale.x = it.scale.z = w; }); }
function confetti(s, lt, t0, o, dir, sp = 5, w = 1) { if (lt < t0) return; const g = s.P.conf; g.visible = true; const t = lt - t0;
  g.userData.items.forEach((it, i) => { const v = dir.clone().multiplyScalar(sp * (0.5 + 0.6 * rnd(i))).add(V((rnd(i + 7) - 0.5) * sp, (rnd(i + 8) - 0.3) * sp * 0.5, (rnd(i + 9) - 0.5) * sp * 0.6));
    it.position.set(o.x + v.x * t, Math.max(0.03, o.y + v.y * t - 2.5 * t * t), o.z + v.z * t); it.rotation.set(t * 7 + i, t * 5 + i * 2, t * 3); it.scale.setScalar(w); it.visible = true; }); }

// cold-open event (replayed in "goodbad"): hero pulls the string of a giant cracker -> PAN -> friend on top shoots into the sky with streamers
const GX = 0.45, GS = 2.4, TL = 0.22;
const MOUTH = V(GX + GS * Math.sin(TL), GS * Math.cos(TL), 0), MDIR = V(Math.sin(TL), Math.cos(TL), 0);
function bang(lt, s, t0) {
  const u = heroAt(s, -1.5, 0, 0.6, 0.55); const on = lt >= t0;
  const g = s.P.giant; g.visible = true; const kick = on ? 1 + 0.08 * Math.exp(-(lt - t0) * 6) * Math.cos((lt - t0) * 30) : 1;
  g.scale.set(GS * kick, GS, GS * kick); g.position.set(GX, 0, 0); g.rotation.set(0, 0, -TL);
  spray(s, lt, t0, MOUTH.clone(), MDIR, 4.2, 2.2); confetti(s, lt, t0, MOUTH.clone(), MDIR, 6.5, 1.6);
  const pull = ease(k(lt, t0 - 0.35, t0));
  const hp = V(-1.0 - 0.25 * pull, 0.95, 0.85);
  u.reach('L', hp.clone().add(V(-0.05, 0.05, 0))); u.reach('R', hp.clone().add(V(0.08, -0.05, 0.02))); u.hand('L', 'gu'); u.hand('R', 'gu');
  if (!on || lt - t0 < 1.3) stick(s.P.str, V(GX - 0.02, 0.03, 0.05), hp);
  const w = s.hero2; w.visible = true; const v = w.userData; const ft = lt - (t0 + 0.05);
  if (ft < 0) { w.position.set(MOUTH.x - 0.05, MOUTH.y - 0.02, 0); w.rotation.set(0, -0.5, 0); v.arm('L', 0.4, 1.1, 0.2); v.arm('R', 0.4, 1.1, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.2, brow: 0.5, look: [-0.5, -0.3], mouth: 'smile' }); }
  else { w.position.set(MOUTH.x + 1.0 * ft, MOUTH.y + 11 * ft + 8 * ft * ft, 0); w.rotation.set(0, -0.5, -4 * ft); w.visible = ft < 1.1;
    v.arm('L', 2.7, 0.8, 0.2); v.arm('R', 2.7, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 }); }
  if (!on) { u.body.rotation.x = -0.12 * pull; u.face({ lid: 0.1, brow: 0.6, look: [0.6, 0.3], mouth: 'smile' }); }
  else if (lt - t0 < 1.3) { u.arm('L', 2.5, 0.8, 0.3); u.arm('R', 2.5, 0.8, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.5], mouth: 'o', open: 1 }); u.head.rotation.x = -0.2; }
  return u;
}

const ears = (s, u) => { u.reach('L', facePt(s, -0.42, 0.02, 0.08)); u.reach('R', facePt(s, 0.42, 0.02, 0.08)); u.hand('L', 'pa'); u.hand('R', 'pa'); };

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [-0.3, 2.5, 9.8], p1: [-1.05, 1.45, 4.3], l0: [-0.3, 1.9, 0], l1: [-1.5, 1.4, 0.6], hold: 1.5, dur: 2.2 },
    shake: [[0.25, 0.08, 0.6]], lines: [[0.25, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -14], [0.22, 'impact_doon', -9], [0.25, 'flash', -12], [0.35, 'whoosh_gust', -10], [0.5, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: 'パーーン!!', x: 640, y: 560, rot: -6, color: YEL, size: 96, dur: 0.9 },
      { t: 0.5, text: 'ひゅ〜ん', x: 820, y: 330, rot: 8, color: '#ffffff', size: 64, dur: 0.9 },
      { t: 2.2, text: '…メリクリ♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const u = bang(lt, s, 0.25);
      if (lt > 1.55) { s.P.str.visible = false; const d = s.P.drape; d.visible = true; d.position.copy(facePt(s, 0, 0.02, 0)); d.rotation.set(0, s.hero.rotation.y, 0);
        u.arm('R', 1.5, 0.6, 0.8); u.hand('R', 'choki'); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa'); u.head.rotation.x = 0; u.head.rotation.z = -0.1;
        u.face({ lid: 0.55, brow: 0.6, look: [0.1, 0], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.6, 'comic_boyon', -12]],
    stamps: [{ t: 2.6, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); hold(s, s.hero, 'R', facePt(s, 0.36, -0.6, 0.45), 'small', 0.32, -0.3, -0.3);
      u.arm('L', lt > 2.6 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.6 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 2) normal: 10 cm / 5 g
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e8344a'], show: [], hud: ['クラッカー', '5g'],
    note: '長さ10cm・5g（仮定）',
    cam: { p0: [0.1, 1.65, 5.0], p1: [0.1, 1.6, 4.7], l0: [0.1, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'text_pa', -11], [2.4, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふつうは[10cm]', y: 450, size: 88, border: CY, sub: 'パーティー用のクラッカー1個' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.6; return lt > t0 ? [{ t: t0, text: '重さ 5g', x: 540, y: 1180, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.3, 0.3); const p = facePt(s, 0.05, -0.75, 0.55);
      hold(s, s.hero, 'R', p, 'small', 0.32, -0.3, -0.5); u.reach('L', p.clone().add(V(-0.25, -0.12, 0))); u.hand('L', 'gu');
      u.face(lt > 1.3 ? { lid: 0.6, brow: 0.7, look: [0.2, -0.4], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.2, -0.4], mouth: 'smile' }); } },
  // 3) 10 m = 3-storey house
  { sc: 'st', say: ['len'], pre: 0.12, pal: ['#bfe3ff', '#eef8ff', '#e8344a'], show: [], hud: ['長さ', '10m'],
    note: '1階3m（仮定）',
    cam: { p0: [0.2, 2.0, 8.6], p1: [0.2, 2.0, 8.1], l0: [0.2, 1.8, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.8, 'giant_step', -12], [2.6, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '長さ[10m]', y: 450, size: 88, border: CY, sub: '10cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.len + 1.9; return lt > t0 ? [{ t: t0, text: '3階建ての家', x: 540, y: 1110, h: 96, bg: YEL }] : []; },
    act(lt, s) { const sc = 0.5; const u = heroAt(s, -1.5, 0, 1.4, 0.4, sc);
      const b = s.P.house3; b.visible = true; b.position.set(1.4, 0, -0.6); b.scale.setScalar(1.1);
      const e = ease(k(lt, 1.6, 2.0)); const g = s.P.giant; g.visible = true; g.scale.setScalar(2.8); g.position.set(-0.2, 3.5 * (1 - e), -0.4);
      u.arm('L', 2.6, 0.5, 0.2); u.arm('R', 2.6, 0.5, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.x = -0.3;
      u.face(lt > 2.0 ? { lid: 0, brow: -1, browY: 1, look: [0.4, 0.7], mouth: 'o', open: 1 } : { lid: 0.2, brow: 0.3, look: [0.3, 0.6], mouth: 'o', open: 0.3 }); } },
  // 4) 5 t = 3 cars
  { sc: 'st', say: ['mass'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#e8344a'], show: [], hud: ['重さ', '5トン'], hudColor: YEL,
    note: '乗用車1台1.5トン（仮定）',
    cam: { p0: [0.0, 2.2, 8.2], p1: [0.0, 2.1, 7.7], l0: [0.0, 1.3, 0] },
    shake: [[1.3, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [1.3, 'impact_don', -12], [2.6, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '重さ[5トン]', y: 450, size: 86, border: RED, sub: '5g×100³＝100万倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.mass + 2.4; return lt > t0 ? [{ t: t0, text: '車3台ぶん', x: 540, y: 1110, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.75, 0, 1.7, 0.35, 0.8);
      const g = s.P.giant; g.visible = true; g.scale.setScalar(2.4); g.position.set(-0.2, 0.5, -1.8); g.rotation.set(0, 0, -Math.PI / 2);
      const c = s.P.cars; c.visible = true; c.position.set(0.9, 0, -0.3); c.scale.setScalar(0.95);
      c.userData.items.forEach((o, i) => { o.position.y = Math.max(0, 2.2 - 7 * Math.max(0, lt - 0.9 - i * 0.18) ** 2); });
      u.arm('R', 1.4, 0.9, 0.2); u.hand('R', 'choki'); u.arm('L', 1.4, -0.2, 0.2); u.hand('L', 'pa');
      u.face(lt > 1.3 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.2], mouth: 'o', open: 0.8 } : { lid: 0.2, brow: 0.3, look: [0.5, 0.2], mouth: 'smile' }); } },
  // 5) streamers 300 m
  { sc: 'st', say: ['tape'], pre: 0.12, pal: ['#ffd7a8', '#fff5ea', '#ff7a2f'], show: [], hud: ['紙テープ', '300m'], hudColor: YEL,
    note: '1本30cm×10本（仮定）',
    cam: { p0: [0.3, 2.3, 8.4], p1: [0.3, 2.2, 7.9], l0: [0.3, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'impact_doon', -13], [1.0, 'whoosh_gust', -12], [2.4, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'テープ[300m]', y: 450, size: 86, border: CY, sub: '1本30m×10本（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.tape + 2.2; return lt > t0 ? [{ t: t0, text: 'サッカー場 約3つ', x: 540, y: 1110, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.5, 0, 1.8, 0.2, 0.75);
      const g = s.P.giant; g.visible = true; g.scale.setScalar(2.0); g.position.set(-2.6, 0.45, -1.0); g.rotation.set(0, 0, -Math.PI / 2 + 0.15);
      const o = V(-0.6, 0.75, -1.0); spray(s, lt, 0.9, o, V(1, 0.15, 0.1).normalize(), 6.0, 2.0); confetti(s, lt, 0.9, o, V(1, 0.3, 0), 5, 1.3);
      u.arm('L', 2.6, 0.6, 0.2); u.arm('R', 2.6, 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.0 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.2], mouth: 'o', open: 1 } : { lid: 0.2, brow: 0.4, look: [-0.6, 0], mouth: 'smile' }); } },
  // 6) sound x1,000,000 -> 1 km away = at your ear
  { sc: 'st', say: ['sound'], pre: 0.12, pal: ['#c8f0ff', '#effbff', '#2a7fd8'], show: [], hud: ['音', '×100万'], hudColor: YEL,
    note: '音の強さは距離の2乗で弱まる',
    cam: { p0: [0.1, 1.65, 5.2], p1: [0.1, 1.6, 4.8], l0: [0.1, 1.4, 0] },
    shake: [[0.8, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [0.8, 'impact_doon', -12], [2.2, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '音[100万倍]', y: 450, size: 88, border: RED, sub: '＋60dB（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.sound + 2.0; return lt > t0 ? [{ t: t0, text: '1km先 ＝ 耳元1m', x: 540, y: 1110, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 0.8, text: 'パーン!!', x: 780, y: 900, rot: 8, color: RED, size: 76, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.15, 0, 0.3, 0.2);
      if (lt < 0.85) { const p = facePt(s, 0.45, -0.25, 0.45); hold(s, s.hero, 'R', p, 'small', 0.32, -0.3, -0.6); u.reach('L', p.clone().add(V(-0.35, -0.25, 0.05))); u.hand('L', 'gu'); u.face({ lid: 0.6, brow: 0.5, look: [0.4, 0.2], mouth: 'flat' }); }
      else { const p = V(0.75, 1.2, 0.5); const d = s.P.small; d.visible = true; d.scale.setScalar(0.32); d.position.copy(p); d.rotation.set(0.3, 0, -0.6 - 2 * (lt - 0.85));
        d.position.y = Math.max(0.05, 1.2 + 1.5 * (lt - 0.85) - 4 * (lt - 0.85) ** 2);
        spray(s, lt, 0.85, V(0.75, 1.5, 0.5), V(0.6, 0.8, 0.1).normalize(), 1.0, 0.8); ears(s, u);
        u.face({ lid: 1, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.7 }); u.head.rotation.z = 0.06 * Math.sin(lt * 25) * Math.exp(-(lt - 0.85) * 2); } } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); hold(s, s.hero, 'R', facePt(s, 0.38, -0.8, 0.4), 'small', 0.32, -0.3, -0.2); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) 20 m string
  { sc: 'st', say: ['pull'], pre: 0.12, pal: ['#ffb08a', '#ffeadf', '#d8401f'], show: [], hud: ['ひも', '20m'], hudColor: RED,
    note: 'ひも20cm（仮定）×100',
    cam: { p0: [-1.0, 1.9, 7.6], p1: [-1.0, 1.85, 7.2], l0: [-1.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_slide', -13], [1.4, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひも[20m]', y: 450, size: 88, border: RED, sub: '20cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.pull + 1.2; return lt > t0 ? [{ t: t0, text: 'ダッシュで引く', x: 540, y: 1110, h: 90, bg: YEL }] : []; },
    act(lt, s) { const x = -0.75 + 0.35 * ease(k(lt, 0.2, 2.2)); const bob = 0.06 * Math.abs(Math.sin(lt * 9)); const u = heroAt(s, x, bob, 1.0, 0.5);
      u.body.rotation.x = 0.2;
      const g = s.P.giant; g.visible = true; g.scale.setScalar(2.6); g.position.set(-2.0, 0.55, -1.2); g.rotation.set(0, 0, Math.PI / 2 + 0.1);
      const hp = facePt(s, -0.05, -0.65, -0.5); u.reach('L', hp); u.reach('R', hp.clone().add(V(0, -0.05, 0.08))); u.hand('L', 'gu'); u.hand('R', 'gu');
      stick(s.P.str, V(-2.0, 0.55, -1.2), hp);
      u.face({ lid: 0.3, brow: -0.8, browY: 1, look: [-0.4, 0], mouth: 'o', open: 0.6 }); } },
  // 9) 20,000 people jump
  { sc: 'st', say: ['near'], pre: 0.12, pal: ['#d8f0ff', '#f4fbff', '#35a0ff'], show: [], hud: ['ビクッ', '2万人'], hudColor: RED,
    note: '東京都 6,403人/km²（総務省 国勢調査2020）',
    cam: { p0: [0.0, 3.4, 7.8], p1: [0.0, 3.2, 7.3], l0: [0.0, 1.0, -0.5] },
    shake: [[0.7, 0.04, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [0.7, 'impact_doon', -13], [1.0, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[2万人]ビクッ', y: 450, size: 86, border: RED, sub: '半径1km×人口密度（試算）' }] : []; },
    stamps: [{ t: 0.9, text: 'ビクッ!', x: 220, y: 1050, rot: -8, color: RED, size: 56, dur: 1.2 }, { t: 1.0, text: 'ビクッ!', x: 860, y: 1000, rot: 8, color: RED, size: 56, dur: 1.2 }, { t: 1.1, text: 'なに!?', x: 850, y: 1140, rot: -4, color: '#ffffff', size: 52, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0.3, 0, 0.8);
      const t = s.P.town; t.visible = true; t.userData.items.forEach((h, i) => { const j = Math.max(0, Math.sin(Math.PI * k(lt, 0.75 + i * 0.04, 1.15 + i * 0.04))); h.position.y = 0.35 * j; h.scale.set(0.6, 0.6 * (1 + 0.15 * j), 0.6); });
      if (lt < 0.75) { const p = facePt(s, 0.45, -0.25, 0.45); hold(s, s.hero, 'R', p, 'small', 0.32, -0.3, -0.6); u.reach('L', p.clone().add(V(-0.35, -0.25, 0.05))); u.hand('L', 'gu'); u.face({ lid: 0.4, brow: 0.6, look: [0.3, 0.3], mouth: 'smile' }); }
      else { spray(s, lt, 0.75, facePt(s, 0.5, 0.1, 0.45), V(0.3, 1, 0.2).normalize(), 1.2, 0.8); ears(s, u); u.face({ lid: 0, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.6 }); } } },
  // 10) 50 million yen
  { sc: 'st', say: ['yen'], pre: 0.12, pal: ['#e2d4ff', '#f6f1ff', '#7a4cff'], show: [], hud: ['1発', '5000万円'], hudColor: RED,
    note: '1個50円・値段は材料の量に比例（仮定）',
    cam: { p0: [0.1, 1.65, 5.2], p1: [0.1, 1.6, 4.8], l0: [0.1, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'coin_toss', -12], [1.6, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1発[5000万円]', y: 450, size: 84, border: RED, sub: '50円×100万倍（試算）' }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.1);
      const g = s.P.bills; g.visible = true; g.position.set(0, 0, 0); g.userData.items.forEach((b, i) => { const e = k(lt, 0.7 + i * 0.12, 1.7 + i * 0.12); b.position.set(-0.6 + i * 0.25, 2.6 - 2.6 * e, 0.8 + 0.1 * Math.sin(i)); b.rotation.set(0.5 + lt * 2 + i, i, 0.3 * i); b.visible = e > 0 && e < 1; });
      const p = facePt(s, 0, -0.7, 0.55); u.reach('L', p.clone().add(V(-0.2, 0, 0))); u.reach('R', p.clone().add(V(0.2, 0, 0))); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.3 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.2, look: [0, 0.4], mouth: 'flat' }); } },
  // 11) good news / bad news (replay of the cold open)
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: HOOK, show: [], hud: ['片付け', '教室2つ'], hudColor: RED, hero2: true,
    cam: { p0: [-0.3, 2.5, 9.8], p1: [-0.3, 2.4, 9.2], l0: [-0.3, 1.9, 0] },
    shake: [[0.6, 0.05, 0.5]], lines: [[0.6, 0.6]],
    sfx: [[0.55, 'impact_doon', -11], [0.65, 'whoosh_gust', -11], [2.8, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.6; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：2万人をお祝い', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：片付け150m²', x: 540, y: 600, h: 80, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 0.6, text: 'パーーン!!', x: 640, y: 1000, rot: -6, color: YEL, size: 74, dur: 0.9 }],
    act(lt, s) { const u = bang(lt, s, 0.6);
      if (lt > 2.6) { s.P.str.visible = false; u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.head.rotation.x = 0; u.face({ lid: 0, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.6 }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.1, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '鳴らしたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1495, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); hold(s, s.hero, 'R', facePt(s, 0.36, -0.6, 0.45), 'small', 0.32, -0.3, -0.3);
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  M(SKIN).color.set(SKIN);
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.P.cars.userData.items.forEach(o => { o.position.y = 0; });
  s.hero.scale.setScalar(1); s.hero2.position.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[クラッカー]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['クラッカー', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
