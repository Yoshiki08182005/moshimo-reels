// ep118_hakushu10x (pop / arm B 体の能力が一発で10倍): もしも拍手の強さが一発で10倍になったら？
// 型は sp_geppu2x / ep116。台本・数字・小道具は自作。
// 前提（試算）: 両手が近づく速さ ふつう秒速5m（仮定）→ 10倍 秒速50m＝時速180km
//   音のエネルギー ∝ 運動エネルギー ∝ v²（仮定）→ 100倍＝+20dB。ふつう90dB（仮定）→110dB。100人の拍手（ばらばらの音の足し算）も+20dB
//   手のすき間の風: 閉じる速さ以上 → 秒速50m以上。気象庁の予報用語「猛烈な風」＝平均風速30m/s以上
//   1秒5回（仮定）×10＝50回/秒（50Hzの低い音）
//   衝撃: 片手 秒速25m → 25²÷(2×9.8)＝31.9m ≒ ビル10階（1階3.2m）
//   エネルギー: 片手0.4kg（仮定）×2 → 1回250J、筋肉の効率25%（仮定）→ 1000J＝0.239kcal。1秒3回×5分＝900回 → 215kcal
//   ご飯150g＝234kcal（日本食品標準成分表 八訂）→ 約0.9杯
import { run, THREE, V, clamp, ease, lerp } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep118_hakushu10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#7fd6a8', '#effaf3', '#ff5a4f'];
const basic2 = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: o < 1, opacity: o });
const CRM = M('#fffaf2', 0.55), SPG = M('#f7d58c', 0.8), STR = M('#e8283a', 0.35), PLT = M('#f2c14e', 0.3), CND = M('#ff9ad0', 0.5), FLM = M('#ffcf3a', 0.2);

// cake: origin bottom center, diameter 0.6
function cake() { const g = G();
  cyl(0.36, 0.36, 0.03, PLT, 0, 0.015, 0, g);
  cyl(0.3, 0.3, 0.13, CRM, 0, 0.09, 0, g); cyl(0.303, 0.303, 0.03, SPG, 0, 0.17, 0, g); cyl(0.3, 0.3, 0.12, CRM, 0, 0.245, 0, g);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.3; sph(0.045, STR, Math.cos(a) * 0.2, 0.33, Math.sin(a) * 0.2, g, 1, 1.2, 1); }
  g.userData.f = [];
  for (const x of [-0.08, 0.08]) { cyl(0.018, 0.018, 0.12, CND, x, 0.37, 0, g); g.userData.f.push(sph(0.025, FLM, x, 0.46, 0, g, 1, 1.7, 1)); }
  return g; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('cake', cake());
  reg('ptable', (() => { const d = G(); rbox(0.9, 0.06, 0.6, 0.02, '#e86a5a', 0, 0.72, 0, d); rbox(0.92, 0.12, 0.62, 0.02, '#ffffff', 0, 0.68, 0, d);
    for (const [x, z] of [[-0.38, -0.24], [0.38, -0.24], [-0.38, 0.24], [0.38, 0.24]]) cyl(0.025, 0.025, 0.7, '#9aa3ad', x, 0.35, z, d); return d; })());
  { const g = G(); g.userData.items = []; const cols = ['#ff5a4f', '#ffd23a', '#35d0ff', '#7bd88f', '#ff7aa8', '#ffffff'];
    for (let i = 0; i < 30; i++) { const m = rbox(0.07, 0.07, 0.015, 0.005, cols[i % cols.length], 0, 0, 0, g); g.userData.items.push(m); } reg('confetti', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 40), basic2('#ffffff', 0.85)); g.add(t); g.userData.items.push(t); } reg('rings', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 4; i++) { const a = G(); cyl(0.02, 0.02, 0.5, basic2('#ffffff', 0.9), 0, 0.25, 0, a); const c = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 12), basic2('#ffffff', 0.9)); c.position.y = 0.55; a.add(c); a.rotation.z = -Math.PI / 2; g.add(a); g.userData.items.push(a); } reg('wind', g); }
  { const g = G(); cyl(0.2, 0.13, 0.16, '#3c5bb0', 0, 0.08, 0, g); cyl(0.205, 0.205, 0.02, '#ffffff', 0, 0.15, 0, g); sph(0.19, '#ffffff', 0, 0.15, 0, g, 1, 0.55, 1); reg('rice', g); }
  { const g = G(); for (let i = 0; i < 10; i++) rbox(0.7, 0.3, 0.6, 0.02, i % 2 ? '#dfe6ee' : '#c9d3df', 0, 0.15 + i * 0.31, 0, g);
    for (let i = 0; i < 10; i++) for (const x of [-0.18, 0.18]) rbox(0.18, 0.13, 0.02, 0.01, basic2('#9fd8ff'), x, 0.17 + i * 0.31, 0.31, g); reg('bldg', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
function h2At(s, x = 0, y = 0, z = 0, ry = 0) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); return w.userData; }
// clap pose: both palms in front of the chest, d = half gap (0 = closed)
function clapPose(w, d) { w.updateMatrixWorld(true); const u = w.userData;
  u.reach('L', w.localToWorld(V(-d - 0.035, 0.95, 0.42))); u.reach('R', w.localToWorld(V(d + 0.035, 0.95, 0.42))); u.hand('L', 'pa'); u.hand('R', 'pa'); }
const clapAt = (w) => { w.updateMatrixWorld(true); return w.localToWorld(V(0, 0.95, 0.45)); };
// gap that closes at lt = t0 (one clap): open -> shut, then stays shut for a moment
const oneClap = (lt, t0, open = 0.32) => lt < t0 ? open * (1 - ease(k(lt, t0 - 0.3, t0))) : open * ease(k(lt, t0 + 0.25, t0 + 0.7));
// shock rings expanding from a point (small, not a screen flash)
function rings(s, p, ph, ry = 0, scale = 1) { const g = s.P.rings; if (ph < 0 || ph > 0.9) return; g.visible = true; g.position.copy(p); g.rotation.set(0, ry, 0);
  g.userData.items.forEach((t, i) => { const q = k(ph, i * 0.12, i * 0.12 + 0.6); t.visible = q > 0 && q < 1; t.scale.setScalar((0.1 + 0.9 * q) * scale); t.rotation.set(0, Math.PI / 2, 0); t.material.opacity = 0.85 * (1 - q); }); }
// confetti blown in +x from point p
function gust(s, p, ph, dist = 3.5, n = 30) { const g = s.P.confetti; if (ph < 0 || ph > 1.4) return; g.visible = true;
  g.userData.items.forEach((m, i) => { m.visible = i < n; const f = k(ph, (i % 6) * 0.03, 1.2 + (i % 4) * 0.05), sp = (i % 5 - 2) * 0.18;
    m.position.set(p.x + 0.2 + dist * f, p.y + sp * f * 3 + 0.6 * f * (i % 3), p.z + (i % 7 - 3) * 0.12 * f); m.rotation.set(lt9(i, f), f * 12 + i, f * 8); }); }
const lt9 = (i, f) => i + f * 10;
function arrowsAt(s, x, y, z, lt, n = 4) { const g = s.P.wind; g.visible = true; g.userData.items.forEach((a, i) => { a.visible = i < n; a.position.set(x + ((lt * 3 + i * 0.37) % 1) * 0.9, y + (i - 1.5) * 0.18, z); }); }

// cold open / payoff: party table with a cake, one clap -> gust: candles out, cake + friend fly off to the sky. then turn: "…お祝いしただけ♪"
const HX = -0.62, HZ = 0.35;
const coldOpen = (lt, s, t0 = 0, turnAt = 1.3) => {
  const ph = lt - t0, turn = ease(k(lt, turnAt, turnAt + 0.45));
  const u = heroAt(s, HX, 0, HZ, lerp(0.95, 0.1, turn));
  const tb = s.P.ptable; tb.visible = true; tb.position.set(0.55, 0, 0.1);
  if (turn < 0.05) { clapPose(s.hero, oneClap(ph, 0.25, 0.34));
    u.face(ph > 0.25 ? { lid: 0.3, brow: 1, look: [0.4, 0], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, 0], mouth: 'smile' }); }
  else { u.arm('R', 2.7, 0.45, 0.5); u.hand('R', 'choki'); clapPose(s.hero, 0); u.arm('R', 2.7, 0.45, 0.5); u.hand('R', 'choki'); }
  const p = clapAt(s.hero); rings(s, p, ph - 0.25, 0.95, 0.5); gust(s, p, ph - 0.25, 3.8);
  if (ph > 0.3 && turn < 0.6) arrowsAt(s, p.x + 0.3, p.y, p.z, lt);
  // cake: candles out, then it lifts off
  const c = s.P.cake; c.visible = true; const ca = k(ph, 0.35, 1.25);
  c.position.set(0.45 + 2.2 * ca, 0.75 + 5.5 * ca * (1.6 - ca) * 0.8, 0.1 - 0.6 * ca); c.rotation.set(0, 0, -3.5 * ca);
  c.userData.f.forEach(f => { f.visible = ph < 0.3; }); c.visible = ca < 0.99;
  // friend behind the table: blown to the sky
  const v = h2At(s, 0, 0, 0, -0.6), la = k(ph, 0.4, 1.25);
  s.hero2.position.set(1.05 + 1.8 * la, 6.5 * la * (2 - la) * 0.7, -0.35 - 0.6 * la); s.hero2.rotation.set(0, -0.6, -4 * la); s.hero2.visible = la < 0.99;
  if (la > 0.02) { v.arm('L', 2.8, 0.8, 0.2); v.arm('R', 2.8, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.5, -0.3], mouth: 'o', open: 1 }); }
  else { v.arm('L', 2.5, 0.5, 0.3); v.arm('R', 2.5, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.5, brow: 0.5, look: [-0.4, 0], mouth: 'smile' }); }
  return { u, turn };
};
const W0 = [0.2, 1.9, 6.6], WL = [0.25, 0.95, 0.0];

const plan = [
  // 0) cold open (flash-forward of #10): one clap -> candles out, the cake and the friend fly off -> push in: "…お祝いしただけ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: W0, p1: [-0.5, 1.4, 2.6], l0: WL, l1: [HX + 0.05, 1.25, HZ], hold: 1.3, dur: 1.3 },
    shake: [[0.25, 0.07, 0.6]], lines: [[0.25, 0.8]],
    sfx: [[0.25, 'text_impact', -9], [0.27, 'impact_doon', -9], [0.3, 'whoosh_gust', -9], [0.6, 'comic_fall', -12], [1.15, 'sparkle', -14], [1.5, 'whoosh_swing', -14], [2.1, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: 'パァァン!!', x: 540, y: 860, rot: -8, color: YEL, size: 104, dur: 0.95 },
      { t: 0.9, text: 'ケーキが〜!', x: 790, y: 420, rot: 8, color: '#ffffff', size: 64, dur: 0.55 },
      { t: 2.1, text: '…お祝いしただけ♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 60, dur: 0.85 }],
    act(lt, s) { const { u, turn } = coldOpen(lt, s);
      if (turn > 0.05) u.face(lt > 1.95 ? { lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.4, 0.3], mouth: 'o', open: 0.3 });
      if (turn > 0.5) u.head.rotation.z = 0.12 * ease(k(lt, 1.95, 2.25)); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffb3cf', '#fff0f6', '#35d0ff'], show: [],
    cam: { p0: [0.1, 1.5, 4.9], p1: [0.1, 1.45, 4.6], l0: [0.1, 1.25, 0.9] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_touch', -14], [1.0, 'text_touch', -14], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.3, text: '10倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 76, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.95, 0.15); clapPose(s.hero, lt < 2.2 ? 0.16 * Math.abs(Math.sin(lt * 5)) : 0.3);
      u.face(lt > 2.2 ? { lid: 0, brow: 0.8, look: [0.3, 0], mouth: 'o', open: 0.4 } : { lid: 0.4, brow: 0.6, look: [0.2, 0], mouth: 'smile' }); } },
  // 2) 5 m/s -> 50 m/s
  { sc: 'st', say: ['fact'], pre: 0.12, pal: ['#9be7c4', '#ecfbf3', '#ffd23a'], show: [], hero2: true, hud: ['拍手の速さ', '時速180km'], hudColor: YEL,
    cam: { p0: [0, 1.6, 6.3], p1: [0, 1.55, 6.0], l0: [0, 1.1, 0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'whoosh_swing', -11], [1.7, 'impact_don', -12], [3.0, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '秒速[50m]＝時速180km', y: 440, size: 72, border: CY, sub: '両手が近づく速さ ふつう秒速5m（仮定）×10' }] : []; },
    tags(lt) { const t0 = 2.9; return lt > t0 ? [{ t: t0, text: 'ふつう 秒速5m', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 秒速50m', x: 790, y: 1500, h: 100, bg: CY }] : []; },
    act(lt, s) { const v = h2At(s, -0.66, 0, 0.5, 0.2); clapPose(s.hero2, 0.2 * Math.abs(Math.sin(lt * 3))); v.face(lt > 1.8 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.7 } : { lid: 0.4, brow: 0.3, look: [0, 0], mouth: 'smile' });
      const u = heroAt(s, 0.66, 0, 0.5, -0.2); clapPose(s.hero, oneClap(lt, 1.7, 0.34)); rings(s, clapAt(s.hero), lt - 1.7, -0.2, 0.4);
      u.face(lt > 1.7 ? { lid: 0.3, brow: 1, look: [0, 0], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: 0.8, look: [0, 0], mouth: 'flat' }); } },
  // 3) 1 person = 100 people's applause
  { sc: 'st', say: ['ninzu'], pre: 0.12, pal: ['#ffd98a', '#fff8e6', '#ff7aa8'], show: ['crowd'], hud: ['拍手の音', '×100'], hudColor: YEL,
    cam: { p0: [0, 1.8, 5.6], p1: [0, 1.75, 5.3], l0: [0, 1.0, 0.0] },
    sfx: [[0.3, 'text_pa', -10], [1.9, 'impact_don', -12], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '音のエネルギー[100倍]', y: 440, size: 72, border: YEL, sub: '速さ10倍→エネルギー10²倍（仮定）' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: 'みんな 100人', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 1人', x: 790, y: 1500, h: 100, bg: CY }] : []; },
    act(lt, s) { const cr = s.P.crowd; cr.position.set(0, 0, -0.3); cr.userData.items.forEach((p, i) => { p.rotation.z = lt > 2.0 ? -0.15 : 0.05 * Math.sin(lt * 9 + i); p.position.y = lt > 2.0 ? 0 : 0.04 * Math.abs(Math.sin(lt * 9 + i)); });
      const u = heroAt(s, 0, 0, 1.0, 0); clapPose(s.hero, lt < 1.6 ? 0.12 * Math.abs(Math.sin(lt * 4)) : oneClap(lt, 1.9, 0.32)); rings(s, clapAt(s.hero), lt - 1.9, 0, 0.55);
      u.face(lt > 1.9 ? { lid: 0.5, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.3, brow: 0.8, look: [0, 0], mouth: 'flat' }); } },
  // 4) wind > violent wind
  { sc: 'st', say: ['kaze'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#ffd23a'], show: [], hero2: true, hud: ['手の風', '秒速50m'], hudColor: YEL,
    cam: { p0: [0.05, 1.6, 6.3], p1: [0.05, 1.55, 6.0], l0: [0.05, 1.1, 0.3] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'impact_don', -12], [0.95, 'whoosh_gust', -9], [2.4, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '風 秒速[50m]以上', y: 440, size: 80, border: YEL, sub: '「猛烈な風」＝30m/s以上（気象庁）' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: '猛烈な風 30m/s〜', x: 300, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 50m/s', x: 790, y: 1500, h: 100, bg: CY }] : []; },
    act(lt, s) { const u = heroAt(s, -0.66, 0, 0.5, 0.7); clapPose(s.hero, oneClap(lt, 0.9, 0.34)); const p = clapAt(s.hero); rings(s, p, lt - 0.9, 0.7, 0.45); gust(s, p, lt - 0.9, 2.6);
      if (lt > 0.95) arrowsAt(s, p.x + 0.3, p.y, p.z, lt, 4);
      u.face(lt > 0.9 ? { lid: 0.3, brow: 1, look: [0.5, 0], mouth: 'o', open: 0.4 } : { lid: 0.4, brow: 0.6, look: [0.5, 0], mouth: 'smile' });
      const b = ease(k(lt, 1.0, 1.4)), v = h2At(s, 0.66 + 0.12 * b, 0, 0.3, -0.5); v.body.rotation.x = -0.3 * b; v.head.rotation.x = -0.2 * b;
      v.arm('L', 1.6 * b, 0.6, 1.0 * b); v.arm('R', 1.6 * b, 0.6, 1.0 * b); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face(b > 0.2 ? { lid: 0.7, brow: -1, browY: 1, look: [-0.3, 0], mouth: 'o', open: 0.9 } : { lid: 0.4, brow: 0.3, look: [-0.4, 0], mouth: 'smile' }); } },
  // 5) 50 claps per second -> a hum
  { sc: 'st', say: ['hz'], pre: 0.12, pal: ['#c9b8ff', '#f3efff', '#ffd23a'], show: ['clock'], hud: ['1秒に', '50回'], hudColor: YEL,
    cam: { p0: [0.1, 1.45, 4.4], p1: [0.1, 1.4, 4.1], l0: [0.1, 1.15, 0.9] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'zap_small', -15], [1.6, 'zap_small', -15], [2.4, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1秒に[50回]', y: 440, size: 84, border: YEL, sub: 'ふつう1秒5回（仮定）×10' }] : []; },
    stamps: [{ t: 1.9, text: 'ブーーン', x: 760, y: 1180, rot: 6, color: '#ffffff', size: 74, dur: 1.2 }],
    act(lt, s) { const c = s.P.clock; c.visible = true; c.position.set(-1.0, 1.6, -0.6); c.userData.mh.rotation.z = -lt * 6;
      const u = heroAt(s, 0.05, 0, 0.95, 0); const fast = lt > 0.8; clapPose(s.hero, fast ? 0.03 + 0.07 * Math.abs(Math.sin(lt * 60)) : 0.25 * Math.abs(Math.sin(lt * 5)));
      if (fast) u.body.rotation.z = 0.03 * Math.sin(lt * 50);
      u.face(fast ? { lid: 0.2, brow: 1, look: [0, 0], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0, 0], mouth: 'smile' }); } },
  // 6) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 4.6], p1: [0, 1.4, 4.2], l0: [0, 1.3, 0.95] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0.95); clapPose(s.hero, 0.3); u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 7) impact = falling from a 10-storey building
  { sc: 'st', say: ['shogeki'], pre: 0.12, pal: ['#ff9b7a', '#fff0ea', '#2f6bd8'], show: [], hud: ['手の衝撃', 'ビル10階'], hudColor: RED,
    cam: { p0: [0.15, 1.7, 5.9], p1: [0.15, 1.65, 5.6], l0: [0.15, 1.25, 0.2] },
    shake: [[0.6, 0.05, 0.4]], lines: [[0.6, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.6, 'impact_doon', -10], [1.2, 'comic_shock2', -13], [2.6, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[ビル10階]から落ちる衝撃', y: 440, size: 66, border: RED, sub: '片手 秒速25m → 25²÷(2×9.8)＝32m' }] : []; },
    stamps: [{ t: 0.6, text: 'バチーン!!', x: 330, y: 760, rot: -8, color: YEL, size: 86, dur: 0.8 }, { t: 1.6, text: 'ジーン…', x: 330, y: 1250, rot: 6, color: '#ffffff', size: 70, dur: 1.4 }],
    tags(lt) { const t0 = 2.5; return lt > t0 ? [{ t: t0, text: '手のひら 真っ赤', x: 540, y: 1500, h: 96, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const bd = s.P.bldg; bd.visible = true; bd.position.set(1.05, 0, -0.8); bd.scale.setScalar(0.85);
      const u = heroAt(s, -0.3, 0, 0.8, 0.2);
      if (lt < 1.3) { clapPose(s.hero, oneClap(lt, 0.6, 0.32)); rings(s, clapAt(s.hero), lt - 0.6, 0.2, 0.4); u.face(lt > 0.6 ? { lid: 0.9, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.8, look: [0, 0], mouth: 'flat' }); }
      else { const w = Math.sin(lt * 14); u.arm('L', 1.3, 0.5 + 0.2 * w, 0.6); u.arm('R', 1.3, 0.5 - 0.2 * w, 0.6); u.hand('L', 'pa'); u.hand('R', 'pa');
        for (const am of u.arms) am.hand.scale.setScalar(1.25); u.face({ lid: 0.7, brow: -1, browY: 1, look: [0, -0.3], mouth: 'o', open: 0.5 }); } } },
  // 8) 110 dB at your own ears
  { sc: 'st', say: ['mimi'], pre: 0.12, pal: ['#9be7c4', '#ecfbf3', '#4a8ff0'], show: [], hud: ['音', '110dB'], hudColor: RED,
    cam: { p0: [0.05, 1.45, 4.3], p1: [0.05, 1.42, 4.0], l0: [0.05, 1.2, 0.95] },
    sfx: [[0.3, 'text_pa', -10], [0.5, 'impact_don', -11], [1.3, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '音は[110dB]', y: 440, size: 84, border: RED, sub: 'ふつう90dB（仮定）＋20dB（試算）' }] : []; },
    stamps: [{ t: 1.4, text: 'キーン', x: 790, y: 1050, rot: 8, color: '#ffffff', size: 76, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, 0.05, 0, 0.95, 0);
      if (lt < 0.9) { clapPose(s.hero, oneClap(lt, 0.5, 0.3)); rings(s, clapAt(s.hero), lt - 0.5, 0, 0.5); u.face({ lid: 0.3, brow: 0.8, look: [0, 0], mouth: 'flat' }); }
      else { s.hero.updateMatrixWorld(true); u.reach('L', s.hero.localToWorld(V(-0.42, 1.32, 0.02))); u.reach('R', s.hero.localToWorld(V(0.42, 1.32, 0.02))); u.hand('L', 'pa'); u.hand('R', 'pa');
        u.head.rotation.z = 0.15 * Math.sin(lt * 9); u.face({ lid: 0.6, brow: -1, browY: 1, look: [Math.sin(lt * 8) * 0.5, Math.cos(lt * 8) * 0.5], mouth: 'o', open: 0.6 }); } } },
  // 9) 5-minute encore = 215 kcal = a bowl of rice
  { sc: 'st', say: ['kcal'], pre: 0.12, pal: ['#ffd98a', '#fff8e6', '#ff5a4f'], show: ['crowd'], hud: ['アンコール', '215kcal'], hudColor: RED,
    cam: { p0: [0.15, 1.7, 5.8], p1: [0.15, 1.65, 5.5], l0: [0.15, 1.1, 0.3] },
    sfx: [[0.3, 'text_pa', -10], [2.2, 'comic_eat', -12], [3.0, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '5分で[215kcal]', y: 440, size: 82, border: RED, sub: '1回0.24kcal×900回（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: 'ご飯 約1杯分（234kcal）', x: 540, y: 1500, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const cr = s.P.crowd; cr.position.set(0, 0, -0.5); cr.userData.items.forEach((p, i) => { p.position.y = 0.04 * Math.abs(Math.sin(lt * 8 + i)); });
      const r = s.P.rice; r.visible = lt > 2.0; r.position.set(0.78, 1.35 - 0.6 * ease(k(lt, 2.0, 2.4)), 0.9); r.scale.setScalar(1.3);
      const tired = k(lt, 0.5, 3.0), u = heroAt(s, -0.15, 0, 0.95, 0.1); clapPose(s.hero, 0.04 + 0.2 * Math.abs(Math.sin(lt * 7)));
      u.body.rotation.x = 0.2 * tired; u.face(lt > 2.0 ? { lid: 0.8, brow: -1, browY: 1, look: [0.6, 0.3], mouth: 'o', open: 0.7 } : { lid: 0.5, brow: -0.4, look: [0, 0], mouth: 'flat' }); } },
  // 10) party payoff (cold-open replay)
  { sc: 'st', say: ['party'], pre: 0.12, pal: HOOK, show: [], hero2: true, hud: ['お祝い', '吹っ飛ぶ'], hudColor: RED,
    cam: { p0: W0, p1: [0.2, 1.85, 6.3], l0: WL },
    shake: [[1.15, 0.06, 0.5]], lines: [[1.15, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [1.15, 'impact_doon', -10], [1.2, 'whoosh_gust', -9], [1.5, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ケーキも友だちも[空へ]', y: 440, size: 70, border: RED, sub: '拍手の風 秒速50m以上（イメージ）' }] : []; },
    stamps: [{ t: 1.15, text: 'パァァン!!', x: 540, y: 860, rot: -8, color: YEL, size: 90, dur: 0.8 }],
    act(lt, s) { coldOpen(lt, s, 0.9, 99); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.5, 5.0], p1: [0.05, 1.5, 4.8], l0: [0.05, 1.3, 0.95] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1400, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1500, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.95, 0.3); u.arm('R', 2.7, 0.4, 0.4); u.hand('R', 'choki'); u.arm('L', 0.4, 0.5, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0.35, brow: 0.5, look: [0.1, 0.2], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['cake', 'ptable', 'confetti', 'rings', 'wind', 'rice', 'bldg', 'clock', 'crowd'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); for (const am of u.arms) am.hand.scale.setScalar(1); }
  for (const n of PROPS) if (s.P[n]) { if (!(sh.show || []).includes(n)) s.P[n].visible = false; s.P[n].scale.setScalar(1); s.P[n].rotation.set(0, 0, 0); }
  const c = s.P.cake; if (c) c.userData.f.forEach(f => { f.visible = true; });
  s.hero.scale.setScalar(1); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも拍手の強さが', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['拍手の強さ', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
