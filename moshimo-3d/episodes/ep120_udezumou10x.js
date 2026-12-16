// ep120_udezumou10x (pop / arm B 体の能力が一発で10倍): もしも腕ずもうの力が一発で10倍になったら？
// 型は sp_geppu2x / ep118。台本・数字・小道具は自作。
// 前提（試算）: 腕ずもうで相手の手を倒す力 ふつう20kg（仮定）→ 10倍 200kg ＝ 大人60kg×3.3人
//   大人10人×20kg＝200kg → 10人同時でやっと互角
//   決着: 差180kg＝1764N、相手の腕の実効質量4kg（仮定）→ 441m/s²。手が動く距離＝1/4円（半径0.3m）0.47m
//     → t＝√(2×0.47÷441)＝0.046秒（まばたき 約0.1秒より速い）、v＝√(2×441×0.47)＝20.4m/s＝時速73km
//     → 20.4²÷(2×9.8)＝21m ≒ ビル7階（1階3m）
//   お米10kg袋×20＝200kg
//   ねじる力: 200kg×9.8×前腕0.3m＝588N·m。上腕骨のねじりの強さ 平均53N·m（範囲21〜100、献体研究のレビュー・PMC 2020）→ 上限100でも約6倍
//   ふつう20kgでも 20×9.8×0.3＝59N·m → 実際に腕ずもうで上腕骨を折る例がある（PMC 2023 レビュー）
import { run, THREE, V, clamp, ease, lerp } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep120_udezumou10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffb070', '#fff3e6', '#35d0ff'];
const basic2 = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: o < 1, opacity: o });
const BONE = M('#fbf4e2', 0.5);

function boneHalf(sx) { const g = G(); cyl(0.06, 0.06, 0.42, BONE, 0, 0, 0, g).rotation.z = Math.PI / 2;
  sph(0.085, BONE, sx * 0.22, 0.05, 0, g); sph(0.085, BONE, sx * 0.22, -0.05, 0, g);
  const c = cyl(0.062, 0.062, 0.05, basic2('#c89b6a'), -sx * 0.2, 0, 0, g); c.rotation.z = Math.PI / 2; return g; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('atable', (() => { const d = G(); rbox(0.4, 0.06, 0.7, 0.02, '#e86a5a', 0, 0.77, 0, d); rbox(0.42, 0.1, 0.72, 0.02, '#ffffff', 0, 0.72, 0, d);
    for (const [x, z] of [[-0.15, -0.28], [0.15, -0.28], [-0.15, 0.28], [0.15, 0.28]]) cyl(0.025, 0.025, 0.7, '#9aa3ad', x, 0.35, z, d);
    sph(0.035, '#ffd23a', 0, 0.81, 0.2, d); return d; })());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 40), basic2('#ffffff', 0.85)); g.add(t); g.userData.items.push(t); } reg('rings', g); }
  { const g = G(); for (let i = 0; i < 20; i++) { const b = G(); rbox(0.22, 0.075, 0.15, 0.02, '#fbfbf5', 0, 0, 0, b); rbox(0.1, 0.06, 0.005, 0.005, i % 2 ? '#e8283a' : '#3c8f4e', 0, 0, 0.078, b);
      b.position.set((i % 2 - 0.5) * 0.23, Math.floor(i / 2) * 0.078, 0); g.add(b); } reg('rice', g); }
  { const g = G(); const a = boneHalf(-1), b = boneHalf(1); a.position.x = -0.22; b.position.x = 0.22; g.add(a, b); g.userData.halves = [a, b]; reg('bone', g); }
  { const g = G(); for (let i = 0; i < 7; i++) rbox(0.7, 0.3, 0.6, 0.02, i % 2 ? '#dfe6ee' : '#c9d3df', 0, 0.15 + i * 0.31, 0, g);
    for (let i = 0; i < 7; i++) for (const x of [-0.18, 0.18]) rbox(0.18, 0.13, 0.02, 0.01, basic2('#9fd8ff'), x, 0.17 + i * 0.31, 0.31, g); reg('bldg', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
function h2At(s, x = 0, y = 0, z = 0, ry = 0) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); return w.userData; }
// arm-wrestling: table at x=TX, hero on the left facing +x, friend on the right facing -x. th: 0 upright, +PI/2 = hero wins
const AX = 0.56, GZ = 0.3;
const gripAt = (th, tx = 0) => V(tx + 0.1 * Math.sin(th), 1.0 - 0.15 * (1 - Math.cos(th)), GZ);
function bout(s, th, o = {}) { const tx = o.tx || 0;
  const tb = s.P.atable; tb.visible = true; tb.position.set(tx, 0, 0);
  const u = heroAt(s, tx - AX + 0.07 * Math.sin(Math.max(0, th)), 0, 0, Math.PI / 2); const g = gripAt(th, tx);
  u.reach('L', g); u.hand('L', 'gu'); u.arm('R', 0.3, 0.3, 0.6); u.hand('R', 'pa');
  let v = null; if (!o.noFriend) { v = h2At(s, tx + AX, 0, 0, -Math.PI / 2); v.reach('R', g); v.hand('R', 'gu'); v.arm('L', 0.3, 0.3, 0.6); v.hand('L', 'pa'); }
  return { u, v, g }; }
const wob = (lt) => 0.12 * Math.sin(lt * 7) + 0.05 * Math.sin(lt * 17);
// slam angle: wobble until t0, then hand flat in 0.1s
const slam = (lt, t0) => lt < t0 ? wob(lt) : lerp(wob(t0), Math.PI / 2, ease(k(lt, t0, t0 + 0.1)));
function rings(s, p, ph, scale = 1) { const g = s.P.rings; if (ph < 0 || ph > 0.9) return; g.visible = true; g.position.copy(p); g.rotation.set(0, 0, 0);
  g.userData.items.forEach((t, i) => { const q = k(ph, i * 0.12, i * 0.12 + 0.6); t.visible = q > 0 && q < 1; t.scale.setScalar((0.1 + 0.9 * q) * scale); t.rotation.set(Math.PI / 2, 0, 0); t.material.opacity = 0.85 * (1 - q); }); }

// cold open / payoff: slam -> table flips and the friend flies off to the sky. then turn: "…手加減したよ♪"
const coldOpen = (lt, s, t0 = 0, turnAt = 1.3) => {
  const ph = lt - t0, turn = ease(k(lt, turnAt, turnAt + 0.45)), fly = k(ph, 0.33, 1.6);
  const th = ph < 0.25 ? wob(lt) : Math.PI / 2;
  const tb = s.P.atable; let u;
  if (turn < 0.05 && fly < 0.02) ({ u } = bout(s, slam(ph, 0.25)));
  else { u = heroAt(s, -AX + 0.07, 0, 0, lerp(Math.PI / 2, 0.15, turn));
    if (turn < 0.05) { s.hero.updateMatrixWorld(true); u.reach('L', gripAt(Math.PI / 2)); u.hand('L', 'gu'); u.arm('R', 0.3, 0.3, 0.6); }
    else { u.arm('L', 2.7, 0.45, 0.5); u.hand('L', 'gu'); u.arm('R', 0.4, 0.4, 1.4); u.hand('R', 'pa'); }
    tb.visible = fly < 0.99; tb.position.set(0.3 * fly, 2.2 * fly * (1.6 - fly), -0.3 * fly); tb.rotation.set(0, 0, -2.6 * fly);
    const v = h2At(s, AX + 1.7 * fly, 5.0 * fly * (2 - fly) * 0.75, -0.6 * fly, -Math.PI / 2); s.hero2.rotation.z = -4 * fly; s.hero2.visible = fly < 0.99;
    v.arm('L', 2.8, 0.8, 0.2); v.arm('R', 2.8, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [0, -0.3], mouth: 'o', open: 1 }); }
  if (ph < 0.25) { s.hero2.userData.face({ lid: 0.3, brow: 1, look: [0, 0], mouth: 'flat' }); }
  else if (fly < 0.02) s.hero2.userData.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 1 });
  rings(s, gripAt(Math.PI / 2), ph - 0.33, 0.5);
  u.face(ph < 0.25 ? { lid: 0.4, brow: 0.8, look: [0, 0], mouth: 'flat' } : { lid: 0.3, brow: 0.5, look: [0.3, 0.2], mouth: 'o', open: 0.4 });
  return { u, turn };
};
const W0 = [0.2, 1.65, 5.9], WL = [0.2, 1.15, 0.0];

const plan = [
  // 0) cold open (flash-forward of #10)
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: W0, p1: [-0.45, 1.4, 2.5], l0: WL, l1: [-AX + 0.1, 1.3, 0], hold: 1.45, dur: 2.05 },
    shake: [[0.3, 0.07, 0.6]], lines: [[0.3, 0.8]],
    sfx: [[0.3, 'text_impact', -9], [0.32, 'impact_doon', -9], [0.4, 'whoosh_gust', -10], [0.65, 'comic_fall', -12], [1.5, 'whoosh_swing', -14], [2.1, 'comic_pico', -11]],
    stamps: [{ t: 0.3, text: 'ドッカーン!!', x: 540, y: 820, rot: -8, color: YEL, size: 100, dur: 0.95 },
      { t: 0.9, text: '机ごと〜!', x: 800, y: 420, rot: 8, color: '#ffffff', size: 64, dur: 0.55 },
      { t: 2.1, text: '…手加減したよ♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 60, dur: 0.85 }],
    act(lt, s) { const { u, turn } = coldOpen(lt, s, 0, 1.45);
      if (turn > 0.05) u.face(lt > 2.05 ? { lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.4, 0.3], mouth: 'o', open: 0.3 });
      if (turn > 0.5) u.head.rotation.z = 0.12 * ease(k(lt, 1.95, 2.25)); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffb3cf', '#fff0f6', '#35d0ff'], show: [],
    cam: { p0: [0.1, 1.5, 4.9], p1: [0.1, 1.45, 4.6], l0: [0.1, 1.25, 0.9] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_touch', -14], [1.0, 'text_touch', -14], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.3, text: '10倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 76, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.95, 0.15); const f = lt > 2.2;
      u.arm('L', f ? 2.9 : 1.6, 0.5, f ? 1.9 : 1.2); u.hand('L', 'gu'); u.arm('R', 0.3, 0.3, 0.5); u.hand('R', 'pa');
      u.face(f ? { lid: 0, brow: 0.8, look: [0.3, 0], mouth: 'o', open: 0.4 } : { lid: 0.4, brow: 0.6, look: [0.2, 0], mouth: 'smile' }); } },
  // 2) 20 kg -> 200 kg
  { sc: 'st', say: ['fact'], pre: 0.12, pal: ['#9be7c4', '#ecfbf3', '#ffd23a'], show: [], hero2: true, hud: ['倒す力', '200kg'], hudColor: YEL,
    cam: { p0: [0, 1.65, 6.0], p1: [0, 1.6, 5.7], l0: [0, 1.1, 0] },
    shake: [[1.8, 0.04, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [1.8, 'impact_don', -11], [3.0, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '倒す力[200kg]', y: 440, size: 82, border: CY, sub: 'ふつう20kg（仮定）×10＝大人60kg×3人分' }] : []; },
    tags(lt) { const t0 = 2.9; return lt > t0 ? [{ t: t0, text: 'ふつう 20kg', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 200kg', x: 790, y: 1500, h: 100, bg: CY }] : []; },
    act(lt, s) { const th = lt < 1.8 ? wob(lt) * 0.6 : lerp(0, Math.PI / 2, ease(k(lt, 1.8, 1.9))); const { u, v } = bout(s, th); rings(s, gripAt(th), lt - 1.9, 0.4);
      u.face(lt > 1.8 ? { lid: 0.5, brow: 0.6, look: [0.3, 0], mouth: 'smile' } : { lid: 0.3, brow: 1, look: [0, 0], mouth: 'flat' });
      v.face(lt > 1.85 ? { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 1, look: [0, 0], mouth: 'flat' }); } },
  // 3) ten adults at once = even
  { sc: 'st', say: ['juunin'], pre: 0.12, pal: ['#ffd98a', '#fff8e6', '#ff7aa8'], show: ['crowd'], hero2: true, hud: ['大人', '10人分'], hudColor: YEL,
    cam: { p0: [0.6, 1.8, 6.4], p1: [0.6, 1.75, 6.1], l0: [0.6, 1.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_boyon', -13], [2.5, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '大人[10人]と互角', y: 440, size: 80, border: YEL, sub: '20kg×10人＝200kg（試算）' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: 'あなた 1人', x: 290, y: 1500, h: 100, bg: CY }, { t: t0 + 0.3, text: 'みんな 10人', x: 790, y: 1500, h: 84, bg: '#ffffff' }] : []; },
    act(lt, s) { const cr = s.P.crowd; cr.position.set(1.75, 0, 0.2); cr.scale.setScalar(0.75);
      cr.userData.items.forEach((p, i) => { p.rotation.z = 0.08 * Math.sin(lt * 9 + i); p.position.y = 0.04 * Math.abs(Math.sin(lt * 9 + i)); });
      const { u, v } = bout(s, 0.25 * Math.sin(lt * 3));
      u.face({ lid: 0.3, brow: 1, look: [0, 0], mouth: lt > 1.2 ? 'o' : 'flat', open: 0.4 }); v.face({ lid: 0.6, brow: 1, look: [0, 0], mouth: 'flat' });
      u.body.rotation.z = 0.04 * Math.sin(lt * 13); } },
  // 4) 0.05 s, faster than a blink
  { sc: 'st', say: ['byou'], pre: 0.12, pal: ['#c9b8ff', '#f3efff', '#ffd23a'], show: ['clock'], hero2: true, hud: ['決着', '0.05秒'], hudColor: YEL,
    cam: { p0: [0, 1.65, 6.0], p1: [0, 1.6, 5.7], l0: [0, 1.1, 0] },
    shake: [[0.9, 0.05, 0.4]], lines: [[0.9, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'impact_doon', -10], [1.0, 'whoosh_swing', -12], [2.3, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '決着まで[0.05秒]', y: 440, size: 80, border: YEL, sub: '差180kg・相手の腕4kg（仮定）で試算' }] : []; },
    stamps: [{ t: 0.9, text: 'バンッ!!', x: 760, y: 900, rot: 8, color: YEL, size: 86, dur: 0.8 }],
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'まばたき 約0.1秒', x: 300, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 0.05秒', x: 790, y: 1500, h: 100, bg: CY }] : []; },
    act(lt, s) { const c = s.P.clock; c.visible = true; c.position.set(-1.1, 1.7, -0.6); c.userData.mh.rotation.z = -lt * 6;
      const th = slam(lt, 0.9); const { u, v } = bout(s, th); rings(s, gripAt(th), lt - 0.95, 0.45);
      u.face(lt > 0.9 ? { lid: 0.2, brow: 0.6, look: [0.3, 0], mouth: 'smile' } : { lid: 0.3, brow: 1, look: [0, 0], mouth: 'flat' });
      v.face(lt > 0.95 ? { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 1 } : { lid: 0.4, brow: 0.6, look: [0, 0], mouth: 'smile' }); } },
  // 5) 20 rice bags with one hand
  { sc: 'st', say: ['kome'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#ffd23a'], show: [], hud: ['片手で', '200kg'], hudColor: YEL,
    cam: { p0: [0.1, 1.9, 6.0], p1: [0.1, 1.85, 5.7], l0: [0.1, 1.45, 0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.3, 'whoosh_swing', -12], [1.9, 'comic_pico', -12], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'お米[20袋]を片手で', y: 440, size: 78, border: YEL, sub: '10kg袋×20＝200kg（試算）' }] : []; },
    stamps: [{ t: 1.8, text: 'ひょいっ', x: 780, y: 1150, rot: 8, color: '#ffffff', size: 72, dur: 1.1 }],
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.9, 0.1); const up = ease(k(lt, 1.2, 1.7));
      s.hero.updateMatrixWorld(true); const hp = s.hero.localToWorld(V(lerp(0.38, 0.55, up), lerp(0.95, 1.7, up), lerp(0.35, 0.15, up)));
      u.reach('R', hp); u.hand('R', 'pa'); u.arm('L', 0.3, 0.6, 0.3); u.hand('L', 'pa');
      const r = s.P.rice; r.visible = true; r.position.set(hp.x, hp.y + 0.07, hp.z); r.visible = up > 0.05 || true; r.rotation.set(0, 0.1, 0.03 * Math.sin(lt * 4));
      u.face(up > 0.5 ? { lid: 0.5, brow: 0.6, look: [0.2, 0.3], mouth: 'smile' } : { lid: 0.2, brow: 0.8, look: [0.3, 0.5], mouth: 'o', open: 0.3 }); } },
  // 6) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 4.6], p1: [0, 1.4, 4.2], l0: [0, 1.3, 0.95] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0.95); u.arm('L', 1.2, 0.5, 1.0); u.arm('R', 1.2, 0.5, 1.0); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 7) bone breaks: twisting force ~6x the bone's limit
  { sc: 'st', say: ['hone'], pre: 0.12, pal: ['#ff9b7a', '#fff0ea', '#2f6bd8'], show: [], hud: ['ねじる力', '骨の6倍'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.2, 0.5] },
    sfx: [[0.3, 'text_pa', -10], [2.6, 'impact_don', -11], [2.65, 'comic_shock2', -12], [3.6, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '骨の限界の[約6倍]', y: 440, size: 78, border: RED, sub: '200kg×腕0.3m＝588N·m ／ 骨 約100N·m' }] : []; },
    note: '骨の強さ：献体研究のレビュー（PMC 2020）',
    stamps: [{ t: 2.6, text: 'ポキッ!!', x: 760, y: 820, rot: 8, color: YEL, size: 90, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.45, 0, 0.8, 0.25); const br = ease(k(lt, 2.6, 2.9));
      const b = s.P.bone; b.visible = true; b.position.set(0.75, 1.35, 0.6); b.rotation.set(0, 0, 0.2 * Math.sin(lt * 2) * (1 - br));
      b.userData.halves[0].rotation.z = 0.5 * br; b.userData.halves[1].rotation.z = -0.5 * br; b.userData.halves[0].position.x = -0.22 - 0.1 * br; b.userData.halves[1].position.x = 0.22 + 0.1 * br;
      if (lt < 2.6) { u.arm('R', 1.6, 0.4, 1.5); u.hand('R', 'gu'); u.arm('L', 0.3, 0.3, 0.5); u.face({ lid: 0.3, brow: 1, look: [0.5, 0], mouth: 'flat' }); }
      else { s.hero.updateMatrixWorld(true); u.reach('L', s.hero.localToWorld(V(0.34, 0.95, 0.15))); u.hand('L', 'pa'); u.arm('R', 0.2, 0.5, 0.2); u.hand('R', 'pa');
        u.body.rotation.z = -0.08; u.face({ lid: 0.8, brow: -1, browY: 1, look: [0.4, -0.2], mouth: 'o', open: 0.7 }); } } },
  // 8) friend's hand hits the desk at 73 km/h = falling from 7th floor
  { sc: 'st', say: ['shogeki'], pre: 0.12, pal: ['#9be7c4', '#ecfbf3', '#4a8ff0'], show: [], hero2: true, hud: ['相手の手', '時速73km'], hudColor: RED,
    cam: { p0: [0.45, 1.75, 6.4], p1: [0.45, 1.7, 6.1], l0: [0.45, 1.15, 0] },
    shake: [[1.0, 0.05, 0.4]], lines: [[1.0, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'impact_doon', -10], [1.6, 'comic_shock2', -13], [3.4, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[時速73km]で机にドン', y: 440, size: 70, border: RED, sub: '秒速20m → 20²÷(2×9.8)＝21m（試算）' }] : []; },
    stamps: [{ t: 1.0, text: 'ドンッ!!', x: 330, y: 820, rot: -8, color: YEL, size: 86, dur: 0.8 }, { t: 2.0, text: 'ジーン…', x: 330, y: 1250, rot: 6, color: '#ffffff', size: 70, dur: 1.4 }],
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: 'ビル7階から落ちる衝撃', x: 540, y: 1500, h: 96, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const bd = s.P.bldg; bd.visible = true; bd.position.set(1.6, 0, -0.9); bd.scale.setScalar(0.8);
      const th = slam(lt, 1.0); const { u, v } = bout(s, th); rings(s, gripAt(th), lt - 1.05, 0.45);
      u.face(lt > 1.0 ? { lid: 0.2, brow: -1, browY: 1, look: [0.4, 0], mouth: 'o', open: 0.5 } : { lid: 0.3, brow: 0.8, look: [0, 0], mouth: 'flat' });
      if (lt > 1.6) { v.arm('R', 1.4, 0.5 + 0.2 * Math.sin(lt * 14), 0.8); v.hand('R', 'pa'); for (const am of v.arms) am.hand.scale.setScalar(1.25); }
      v.face(lt > 1.0 ? { lid: 0.8, brow: -1, browY: 1, look: [0, -0.2], mouth: 'o', open: 0.8 } : { lid: 0.4, brow: 0.6, look: [0, 0], mouth: 'flat' }); } },
  // 9) nobody plays with you anymore
  { sc: 'st', say: ['aite'], pre: 0.12, pal: ['#d7dbe4', '#f3f4f8', '#7b8496'], show: [], hero2: true, hud: ['相手', '0人'], hudColor: RED,
    cam: { p0: [0.3, 1.6, 5.6], p1: [0.3, 1.55, 5.3], l0: [0.3, 1.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_fall', -13], [1.8, 'tension_anxiety', -16, 1.0]],
    stamps: [{ t: 1.4, text: 'シーン…', x: 700, y: 900, rot: 6, color: '#ffffff', size: 76, dur: 1.4 }],
    tags(lt) { const t0 = 0.4; return lt > t0 ? [{ t: t0, text: '対戦相手 0人', x: 540, y: 1500, h: 96, bg: '#ffffff' }] : []; },
    act(lt, s) { const { u } = bout(s, 0, { noFriend: true });
      const w = ease(k(lt, 0.2, 2.2)), v = h2At(s, 0.95 + 0.9 * w, 0, 0.3, Math.PI / 2 - 0.3); v.body.position.y = 0.04 * Math.abs(Math.sin(lt * 9));
      v.arm('L', 0.6 * Math.sin(lt * 9), 0.2, 0.3); v.arm('R', -0.6 * Math.sin(lt * 9), 0.2, 0.3); v.face({ lid: 0.5, brow: -0.6, look: [0.5, 0], mouth: 'flat' });
      u.head.rotation.z = lt > 1.2 ? -0.15 : 0; u.face(lt > 1.2 ? { lid: 0.6, brow: -1, browY: 1, look: [0.5, -0.3], mouth: 'o', open: 0.2 } : { lid: 0.3, brow: 0.5, look: [0.5, 0], mouth: 'smile' }); } },
  // 10) payoff (cold-open replay)
  { sc: 'st', say: ['party'], pre: 0.12, pal: HOOK, show: [], hero2: true, hud: ['本気', '吹っ飛ぶ'], hudColor: RED,
    cam: { p0: W0, p1: [0.2, 1.65, 5.6], l0: WL },
    shake: [[1.2, 0.06, 0.5]], lines: [[1.2, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [1.2, 'impact_doon', -10], [1.25, 'whoosh_gust', -10], [1.5, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '机も友だちも[空へ]', y: 440, size: 74, border: RED, sub: '倒す力200kg（イメージ）' }] : []; },
    stamps: [{ t: 1.2, text: 'ドッカーン!!', x: 540, y: 820, rot: -8, color: YEL, size: 90, dur: 0.8 }],
    act(lt, s) { coldOpen(lt, s, 0.9, 99); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.5, 5.0], p1: [0.05, 1.5, 4.8], l0: [0.05, 1.3, 0.95] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1400, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1500, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.95, 0.3); u.arm('R', 2.7, 0.4, 0.4); u.hand('R', 'choki'); u.arm('L', 1.7, 0.5, 1.8); u.hand('L', 'gu');
      u.face({ lid: 0.35, brow: 0.5, look: [0.1, 0.2], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['atable', 'rings', 'rice', 'bone', 'bldg', 'clock', 'crowd'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); for (const am of u.arms) am.hand.scale.setScalar(1); }
  for (const n of PROPS) if (s.P[n]) { if (!(sh.show || []).includes(n)) s.P[n].visible = false; s.P[n].scale.setScalar(1); s.P[n].rotation.set(0, 0, 0); }
  s.hero.scale.setScalar(1); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも腕ずもうの力が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['腕ずもう', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
