// ep100_mimi10x (pop / arm B 体の能力が一発で10倍): もしも耳の良さが一発で10倍になったら？
// 型は sp_geppu2x / ep98。台本・数字・小道具は自作。
// 前提（試算）: 耳の良さ10倍 ＝ 同じ音が聞こえる距離が10倍（仮定）。音の強さは距離の2乗に反比例
//   → 1/100の強さで聞こえる ＝ 100倍敏感 ＝ +20dB（100倍なら距離100倍 → 1万倍 ＝ +40dB）
//   ひそひそ声 2.5m（仮定）→ 25m、足音 10m（仮定）→ 100m、蚊の羽音 0.5m（仮定）→ 5m（6畳の対角 4.6m）
//   会話が聞き取れる 20m（仮定）×100 ＝ 2km ＝ 歩いて25分（分速80m）
//   騒音の目安（環境省・全国環境研協議会）: 会話60dB / 図書館40dB / 地下鉄の車内80dB / 電車が通るガード下100dB
//   会話 60+20 ＝ 80dB（地下鉄）、図書館 40+20 ＝ 60dB（会話）、100倍 60+40 ＝ 100dB（ガード下）
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep100_mimi10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ff9ec4', '#fff0f6', '#3f6fd8'];
const NIGHT = ['#1b2140', '#2a3156', '#ffd23a'];

function addProps(api) {
  const { scene, P, hero } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // ears on the hero's head (children of head, scaled per shot)
  hero.userData.ears = [-1, 1].map(sx => { const g = G(); g.position.set(sx * 0.42, -0.02, 0); hero.userData.head.add(g);
    sph(0.11, '#ffd3ad', 0, 0, 0, g, 0.45, 1, 0.8); sph(0.07, '#f2a08a', sx * 0.02, 0, 0.02, g, 0.3, 0.8, 0.6); return { g, sx }; });
  // futon + pillow
  { const g = G(); rbox(1.5, 0.16, 0.9, 0.06, '#ffffff', 0, 0.08, 0, g); rbox(1.4, 0.1, 0.7, 0.05, '#9fc3ff', 0.05, 0.2, 0.08, g); rbox(0.45, 0.12, 0.28, 0.05, '#fff1b8', -0.48, 0.24, -0.25, g); reg('futon', g); }
  // alarm clock (origin = center)
  { const g = G(); const b = cyl(0.12, 0.12, 0.07, '#ff5a4f', 0, 0, 0, g); b.rotation.x = Math.PI / 2; const f = cyl(0.1, 0.1, 0.075, '#ffffff', 0, 0, 0.004, g); f.rotation.x = Math.PI / 2;
    for (const sx of [-1, 1]) sph(0.05, '#ffd23a', sx * 0.09, 0.12, 0, g, 1, 0.7, 1);
    rbox(0.012, 0.06, 0.01, 0.004, '#1b1b1f', 0, 0.025, 0.045, g); rbox(0.045, 0.012, 0.01, 0.004, '#1b1b1f', 0.02, 0, 0.045, g); reg('alarm', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function ptOf(w, dx, dy, dz) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const facePt = (s, dx, dy, dz) => ptOf(s.hero, dx, dy, dz);
function bigEars(w, f) { const e = w.userData.ears; if (!e) return; e.forEach(({ g, sx }) => { g.scale.setScalar(f); g.position.set(sx * (0.42 + 0.05 * (f - 1)), -0.02 + 0.02 * (f - 1), 0); }); }
const boing = (lt, a, b) => { const e = k(lt, a, b); return e >= 1 ? 1 : ease(e) + Math.sin(e * Math.PI * 3) * 0.25 * (1 - e); };
const SURP = { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 };
// hand cupped at the ear ('R' = viewer's right = hero's +x side)
function cupEar(u, s, side = 'R', f = 1) { const sx = side === 'R' ? 1 : -1; u.reach(side, facePt(s, sx * (0.5 + 0.06 * (f - 1)), -0.04, 0.1)); u.hand(side, 'pa'); }
function coverEars(u, s, f = 1) { cupEar(u, s, 'L', f); cupEar(u, s, 'R', f); }
// hero2 whispering: hand at the mouth
function whisper(w, lt) { w.visible = true; const v = w.userData; v.reach('R', ptOf(w, 0.14, -0.14, 0.42)); v.hand('R', 'pa'); v.arm('L', 0.3, 0.3, 0.2); v.hand('L', 'pa');
  v.face({ lid: 0.45, brow: 0.3, look: [0.6, 0], mouth: 'o', open: 0.2 + 0.15 * Math.abs(Math.sin(lt * 9)) }); return v; }

const plan = [
  // 0) cold open: friend says "ねえ" -> hero leaps up, ears boing huge, friend falls -> push in: hero holding ears "…キーン♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.1, 1.7, 5.6], p1: [0.3, 1.75, 5.2], l0: [0.0, 1.4, 0], l1: [0.38, 1.62, 0.2], hold: 1.2, dur: 1.3 },
    shake: [[0.15, 0.08, 0.5]], lines: [[0.15, 0.7]],
    sfx: [[0.0, 'text_touch', -12], [0.15, 'comic_boyon', -9], [0.17, 'impact_doon', -12], [0.4, 'comic_surprise', -13], [0.8, 'comic_fall', -13], [2.0, 'text_tin', -11]],
    stamps: [{ t: 0.0, text: 'ねえ', x: 250, y: 900, rot: -4, color: '#ffffff', size: 54, dur: 0.6 },
      { t: 0.15, text: 'ドッカーン!!', x: 540, y: 1420, rot: -6, color: YEL, size: 90, dur: 1.0 },
      { t: 2.0, text: '…キーン♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 64, dur: 0.9 }],
    act(lt, s) { const jy = 0.7 * Math.sin(Math.PI * k(lt, 0.15, 0.85)); const u = heroAt(s, 0.38, jy, 0.2, -0.15);
      const f = 1 + 2.6 * boing(lt, 0.15, 0.6); bigEars(s.hero, f);
      const w = s.hero2; w.visible = true; const v = w.userData; const fe = ease(k(lt, 0.25, 0.8));
      w.position.set(-0.4 - 1.1 * fe, 0, 0.0 - 0.4 * fe); w.rotation.set(0, 0.7 + 5 * fe, 0); v.body.rotation.z = 0.9 * fe;
      if (lt < 0.2) whisper(w, lt); else { v.arm('L', 1.6 * fe, 1.4, 0); v.arm('R', 1.6 * fe, 1.4, 0); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [0.5, 0.4], mouth: 'o', open: 1 }); }
      if (lt < 0.15) { u.arm('L', 0.3, 0.4, 0.2); u.arm('R', 0.3, 0.4, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.3, brow: 0.3, look: [-0.5, 0], mouth: 'smile' }); }
      else if (lt < 1.3) { u.arm('L', 2.6, 0.9, 0.2); u.arm('R', 2.6, 0.9, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.z = -0.15 * Math.sin(lt * 20) * (1 - k(lt, 0.6, 1.2)); u.face(SURP); }
      else { coverEars(u, s, f); const sp = lt < 2.0; u.face(sp ? { lid: 0.2, brow: -0.8, browY: 1, look: [Math.sin(lt * 14) * 0.8, Math.cos(lt * 14) * 0.5], mouth: 'flat' } : { lid: 0.55, brow: -0.6, look: [0.3, 0.2], mouth: 'o', open: 0.25 });
        u.head.rotation.z = 0.12 * Math.sin(lt * 7) * (sp ? 1 : 0.3); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#3f6fd8'], show: [],
    cam: { p0: [0.1, 1.5, 5.3], p1: [0.1, 1.45, 5.0], l0: [0.1, 1.6, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.1, 'comic_boyon', -12]],
    stamps: [{ t: 2.1, text: '10倍!?', x: 790, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.1); const f = 1 + 0.6 * boing(lt, 2.1, 2.5); bigEars(s.hero, f);
      cupEar(u, s, 'R', f); u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
      u.face(lt > 2.1 ? { lid: 0, brow: 0.6, browY: 1, look: [0.3, 0.2], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.2, look: [0.5, 0], mouth: 'flat' }); } },
  // 2) whisper from 25 m
  { sc: 'st', say: ['fact'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hero2: true, hud: ['聞こえる距離', '×10'],
    cam: { p0: [0.2, 1.5, 5.7], p1: [0.2, 1.45, 5.3], l0: [0.0, 1.6, -0.5] },
    sfx: [[0.3, 'text_pa', -10], [2.1, 'text_touch', -12], [3.3, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '聞こえる距離 [10倍]', y: 450, size: 80, border: CY, sub: '1/100の強さの音でOK（試算）' }] : []; },
    note: 'ひそひそ声はふつう2.5mまで（仮定）',
    stamps: [{ t: 2.1, text: 'ひそひそ', x: 260, y: 980, rot: -6, color: '#ffffff', size: 48, dur: 1.4 }],
    tags(lt) { const t0 = this.lt.fact + 3.2; return lt > t0 ? [{ t: t0, text: '25m先のひそひそ話', x: 540, y: 1560, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.5, 0, 0.4, -0.3); bigEars(s.hero, 1.6); cupEar(u, s, 'L', 1.6); u.arm('R', 0.3, 0.4, 0.2); u.hand('R', 'gu');
      const w = s.hero2; w.position.set(-1.0, 0, -2.2); w.rotation.set(0, 0.5, 0); whisper(w, lt);
      u.face(lt > 3.2 ? { lid: 0.45, brow: 0.8, look: [-0.7, 0], mouth: 'smile' } : { lid: 0.1, brow: 0.3, look: [-0.7, 0], mouth: 'o', open: 0.3 }); } },
  // 3) footsteps from 100 m: hide and seek
  { sc: 'st', say: ['foot'], pre: 0.12, pal: ['#ffb14a', '#fff1dc', '#35d0ff'], show: ['desk'], hero2: true, hud: ['足音', '100m先'], hudColor: YEL,
    cam: { p0: [0.3, 1.5, 5.9], p1: [0.3, 1.45, 5.5], l0: [0.0, 1.5, -0.5] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'giant_step', -16], [1.5, 'giant_step', -16], [2.4, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '足音 [100m]先から', y: 450, size: 80, border: YEL, sub: 'ふつう10m（仮定）×10' }] : []; },
    stamps: [{ t: 0.9, text: 'トッ', x: 220, y: 1180, rot: -6, color: '#ffffff', size: 50, dur: 0.5 }, { t: 1.5, text: 'トッ', x: 300, y: 1130, rot: 6, color: '#ffffff', size: 50, dur: 0.5 }],
    tags(lt) { const t0 = this.lt.foot + 2.3; return lt > t0 ? [{ t: t0, text: 'かくれんぼ 無敵', x: 540, y: 1570, h: 100, bg: CY }] : []; },
    act(lt, s) { const u = heroAt(s, 0.55, 0, 0.3, -0.35); bigEars(s.hero, 1.6);
      const d = s.P.desk; if (d) { d.visible = true; d.position.set(0.55, 0, 0.95); d.rotation.set(0, 0, 0); }
      cupEar(u, s, 'L', 1.6); u.reach('R', facePt(s, 0.08, -0.15, 0.45)); u.hand('R', 'choki');
      const w = s.hero2; w.visible = true; const v = w.userData; w.position.set(-1.6 + 0.25 * lt, 0, -2.4); w.rotation.set(0, 1.3, 0);
      v.arm('L', Math.sin(lt * 6) * 0.6, 0.2, 0.2); v.arm('R', -Math.sin(lt * 6) * 0.6, 0.2, 0.2); v.face({ lid: 0.3, brow: 0.2, look: [0.6, 0], mouth: 'flat' });
      u.face(lt > 2.3 ? { lid: 0.5, brow: 0.8, look: [-0.6, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.3, look: [-0.7, 0], mouth: 'o', open: 0.2 }); } },
  // 4) mosquito from 5 m
  { sc: 'st', say: ['ka'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: ['ka'], hud: ['蚊の羽音', '5m先'], hudColor: YEL,
    cam: { p0: [0.0, 1.5, 5.5], p1: [0.0, 1.45, 5.2], l0: [0.0, 1.7, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'comic_pico', -12], [2.9, 'text_tin', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '蚊の羽音 [5m]先', y: 450, size: 80, border: YEL, sub: 'ふつう50cm（仮定）×10' }] : []; },
    note: '6畳の部屋の対角は約4.6m',
    tags(lt) { const t0 = this.lt.ka + 2.8; return lt > t0 ? [{ t: t0, text: '部屋のどこでも居場所が分かる', x: 540, y: 1570, h: 92, bg: CY }] : []; },
    act(lt, s) { const u = heroAt(s, 0.45, 0, 0.3, -0.2); bigEars(s.hero, 1.6);
      const m = s.P.ka; if (m) { m.visible = true; m.position.set(-0.8 + 0.25 * Math.sin(lt * 2.2), 1.9 + 0.12 * Math.sin(lt * 3.7), -0.6); m.scale.setScalar(2.2); m.rotation.set(0, Math.sin(lt * 2.2) > 0 ? 0.4 : -2.6, 0);
        (m.userData.wings || []).forEach((wg, i) => { wg.rotation.x = Math.sin(lt * 60 + i) * 0.8; }); }
      cupEar(u, s, 'R', 1.6); const pt = m ? m.position.clone() : V(-0.8, 1.9, -0.6); if (lt > 1.4) { u.reach('L', V((pt.x + 0.45) * 0.6 + 0.1, pt.y - 0.25, pt.z * 0.4 + 0.3)); u.hand('L', 'choki'); } else { u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa'); }
      u.face(lt > 1.4 ? { lid: 0.45, brow: 0.9, look: [-0.7, 0.5], mouth: 'smile' } : { lid: 0.1, brow: 0.2, look: [Math.sin(lt * 5) * 0.7, 0.4], mouth: 'flat' }); } },
  // 5) x100: 2 km
  { sc: 'st', say: ['x100'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], dim: 0.9, show: [], hud: ['100倍', '2km先'], hudColor: RED,
    cam: { p0: [0.0, 1.45, 5.5], p1: [0.0, 1.4, 5.1], l0: [0.0, 1.75, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_boyon', -11], [2.7, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[2km]先の会話', y: 450, size: 84, border: RED, sub: '会話20m（仮定）×100（試算）' }] : []; },
    stamps: [{ t: 1.4, text: 'ザワザワ…', x: 820, y: 1120, rot: 8, color: YEL, size: 58, dur: 1.4 }],
    tags(lt) { const t0 = this.lt.x100 + 2.6; return lt > t0 ? [{ t: t0, text: '歩いて25分の距離', x: 540, y: 1580, h: 100, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.0, 0, 0.2, 0); const f = 1.6 + 1.0 * boing(lt, 1.2, 1.7); bigEars(s.hero, f); coverEars(u, s, f);
      u.face(lt > 2.6 ? { lid: 0, brow: -0.6, browY: 1, look: [0, 0.2], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.5, look: [0.6, 0.3], mouth: 'smile' }); u.head.rotation.z = 0.06 * Math.sin(lt * 4); } },
  // 6) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); bigEars(s.hero, 1.6); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face(SURP); } },
  // 7) talk = subway car
  { sc: 'st', say: ['train'], pre: 0.12, pal: ['#7fc8ff', '#eaf6ff', '#ff5a4f'], show: ['train'], hero2: true, hud: ['会話', '80dB'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 5.5], p1: [0.0, 1.45, 5.2], l0: [0.0, 1.6, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'train_door', -15], [2.8, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '会話 60→[80dB]', y: 450, size: 80, border: RED, sub: '+20dB＝強さ100倍（試算）' }] : []; },
    note: '騒音の目安（環境省・全国環境研協議会）',
    stamps: [{ t: 1.6, text: 'ガタンゴトン級', x: 760, y: 640, rot: 8, color: YEL, size: 54, dur: 1.2 }],
    tags(lt) { const t0 = this.lt.train + 2.7; return lt > t0 ? [{ t: t0, text: '地下鉄の車内なみ', x: 540, y: 1580, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) {
      const u = heroAt(s, 0.55, 0, 0.2, -0.25); bigEars(s.hero, 1.6);
      const w = s.hero2; w.visible = true; const v = w.userData; w.position.set(-0.85, 0, 0.0); w.rotation.set(0, 0.5, 0);
      v.arm('L', 0.6 + 0.3 * Math.sin(lt * 5), 0.5, 0.6); v.arm('R', 0.4, 0.3, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.2, brow: 0.4, look: [0.6, 0], mouth: 'o', open: 0.3 + 0.3 * Math.abs(Math.sin(lt * 8)) });
      if (lt > 1.6) { coverEars(u, s, 1.6); u.face({ lid: 0.6, brow: -1, browY: 1, look: [-0.3, 0], mouth: 'flat' }); }
      else { u.arm('L', 0.3, 0.4, 0.2); u.arm('R', 0.3, 0.4, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.2, brow: 0.2, look: [-0.6, 0], mouth: 'smile' }); } } },
  // 8) library = chatter, can't sleep
  { sc: 'st', say: ['lib'], pre: 0.12, pal: NIGHT, dim: 0.85, show: [], hud: ['図書館', '60dB'], hudColor: RED,
    cam: { p0: [0.0, 1.7, 5.1], p1: [0.0, 1.65, 4.8], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.3, 'countdown_tick', -14], [1.8, 'countdown_tick', -14], [2.6, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '図書館 40→[60dB]', y: 450, size: 80, border: RED, sub: '静かな夜も会話なみ（試算）' }] : []; },
    stamps: [{ t: 1.3, text: 'チッ', x: 260, y: 1150, rot: -6, color: '#ffffff', size: 48, dur: 0.4 }, { t: 1.8, text: 'チッ', x: 300, y: 1110, rot: 6, color: '#ffffff', size: 48, dur: 0.4 }],
    tags(lt) { const t0 = this.lt.lib + 2.6; return lt > t0 ? [{ t: t0, text: '夜も眠れない', x: 540, y: 1580, h: 100, bg: YEL }] : []; },
    act(lt, s) { const f = s.P.futon; f.visible = true; f.position.set(0.1, 0, -0.2);
      const a = s.P.alarm; a.visible = true; a.position.set(-0.75, 0.42, -0.45); a.rotation.set(0, 0.3, Math.sin(lt * 20) * 0.04);
      const u = heroAt(s, 0.2, 0.12, 0.0, 0); bigEars(s.hero, 1.6); coverEars(u, s, 1.6);
      u.face({ lid: 0, brow: -0.8, browY: 1, look: [-0.6, -0.2], mouth: 'flat' }); } },
  // 9) x100: talk = under the rail bridge (cold-open payoff)
  { sc: 'st', say: ['x100b'], pre: 0.12, pal: HOOK, show: [], hero2: true, hud: ['100倍', '100dB'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 5.7], p1: [0.0, 1.55, 5.4], l0: [0.0, 1.75, 0] },
    lines: [[0.9, 0.6]], shake: [[0.9, 0.06, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_boyon', -10], [0.95, 'impact_doon', -12], [1.5, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '会話 60→[100dB]', y: 450, size: 84, border: RED, sub: '+40dB＝強さ1万倍（試算）' }] : []; },
    stamps: [{ t: 0.7, text: 'ねえ', x: 260, y: 900, rot: -4, color: '#ffffff', size: 50, dur: 0.5 }, { t: 0.9, text: 'ドッカーン!!', x: 820, y: 1160, rot: 8, color: YEL, size: 70, dur: 0.9 }],
    tags(lt) { const t0 = this.lt.x100b + 1.5; return lt > t0 ? [{ t: t0, text: 'ガード下の電車なみ', x: 540, y: 1590, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const jy = 0.6 * Math.sin(Math.PI * k(lt, 0.9, 1.5)); const u = heroAt(s, 0.4, jy, 0.1, -0.15); const f = 1.6 + 2.0 * boing(lt, 0.9, 1.4); bigEars(s.hero, f);
      const w = s.hero2; w.visible = true; w.position.set(-0.8, 0, -0.1); w.rotation.set(0, 0.6, 0);
      if (lt < 1.0) whisper(w, lt); else { const v = w.userData; v.arm('L', 0.6, 0.6, 0.6); v.arm('R', 0.6, 0.6, 0.6); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [0.6, 0.3], mouth: 'o', open: 0.8 }); }
      if (lt > 0.9) { u.arm('L', 2.6, 0.9, 0.2); u.arm('R', 2.6, 0.9, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face(SURP); }
      else { u.arm('L', 0.3, 0.4, 0.2); u.arm('R', 0.3, 0.4, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.3, brow: 0.3, look: [-0.5, 0], mouth: 'smile' }); } } },
  // 10) good news / bad news
  { sc: 'st', say: ['news'], pre: 0.12, pal: ['#ffcf6b', '#fff6e0', '#ff5a4f'], show: [], hero2: true, hud: ['いい／悪い', 'ニュース'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 5.4], p1: [0.0, 1.55, 5.1], l0: [0.0, 1.6, -0.3] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'text_touch', -14], [1.9, 'text_tin', -11], [3.9, 'text_pa', -10], [4.8, 'text_touch', -14], [6.1, 'comic_stupid', -13]],
    tags(lt) { const a = this.lt.news; const out = [];
      if (lt > a) out.push({ t: a, text: '◎ 目覚まし 音量1/100で起きる', x: 540, y: 390, h: 84, bg: CY });
      if (lt > a + 3.85) out.push({ t: a + 3.85, text: '✕ ひそひそ悪口も全部聞こえる', x: 540, y: 500, h: 84, bg: RED, fg: '#ffffff' }); return out; },
    note: 'ひそひそ声も25m先まで（試算）',
    act(lt, s) { const a = this.lt ? this.lt.news : 0; bigEars(s.hero, 1.6);
      if (lt < a + 3.8) { s.hero2.visible = false; const f = s.P.futon; f.visible = true; f.position.set(0.1, 0, -0.2);
        const al = s.P.alarm; al.visible = true; al.position.set(-0.75, 0.42, -0.45); al.rotation.set(0, 0.3, Math.sin(lt * 30) * 0.05 * (lt > a + 0.9 && lt < a + 1.6));
        const u = heroAt(s, 0.2, 0.12, 0.0, 0); u.arm('L', 2.5, 0.6, 0.3); u.arm('R', 2.5, 0.6, 0.3); u.hand('L', 'gu'); u.hand('R', 'gu');
        u.face(lt > a + 1.5 ? { lid: 0.4, brow: 0.8, look: [0, 0.2], mouth: 'smile' } : { lid: 0.9, brow: 0, look: [0, 0], mouth: 'flat' }); }
      else { const u = heroAt(s, 0.5, 0, 0.3, -0.3); cupEar(u, s, 'L', 1.6); u.arm('R', 0.3, 0.4, 0.2); u.hand('R', 'pa');
        const w = s.hero2; w.position.set(-1.0, 0, -2.2); w.rotation.set(0, 0.5, 0); whisper(w, lt);
        u.face(lt > a + 6.0 ? { lid: 0.3, brow: -1, browY: 1, look: [-0.7, 0], mouth: 'o', open: 0.4 } : { lid: 0.5, brow: -0.5, look: [-0.7, 0], mouth: 'flat' }); } } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.45, 4.8], p1: [0.05, 1.45, 4.6], l0: [0, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0.04 * Math.abs(Math.sin(lt * 3)), 0); bigEars(s.hero, 1.3); cupEar(u, s, 'R', 1.3);
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'pa'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['futon', 'alarm'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); bigEars(w, 1); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].scale.set(1, 1, 1); }
  s.hero.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも耳の良さが', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['耳の良さ', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
