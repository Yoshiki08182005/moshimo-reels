// ep168_ojigi10x (pop / arm B 体の能力が一発で10倍): もしもおじぎの速さが一発で10倍になったら？
// 型は sp_geppu2x / ep166。台本・数字・小道具は自作。1/1＝新年のあいさつ（おじぎ）。
// 前提（試算）: ふつうのおじぎ 45度を1秒（仮定）、腰から頭の先まで0.8m（仮定）、頭の重さ5kg（体重の約8%の目安）
//   頭の平均の速さ v = 0.8 × π/4 ÷ t ：ふつう0.63m/s(2.3km/h)／10倍 6.28m/s(22.6km/h)／100倍 62.8m/s(226km/h)／1000倍 628m/s(音速340mの1.85倍)
//   100倍 62.8m/s ＞ 猛烈な台風の最大風速 54m/s以上（気象庁）
//   あいさつ 1人＝下げて上げて2秒（仮定）×20人＝40秒 → 10倍 4秒
//   止まる：10倍の頭 5kg が 5cm で止まる a=v²/2d=394m/s² → F=1,972N≈201kgf
//   頭の向心加速度 v²/r = 6.28²/0.8 = 49m/s² ≈ 5.0G
//   こたつにおでこ：v²/2g = 2.0m の高さから落ちたのと同じ
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep168_ojigi10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffe0d2', '#fff5ee', '#e2463c'];
const MOCHI = M('#fbf7ee', 0.5), ORANGE = M('#ff9a2e', 0.5), WOODT = M('#c98a4a', 0.6), QUILT = M('#e2463c', 0.75), PAPER = M('#ffffff', 0.6),
  DARK = M('#2a2c33', 0.4), HAIR2 = M('#3b2a20', 0.62), SAMBO = M('#e9c38a', 0.6);
const RINGM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false });

function ring() { const g = G(); const t = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 10, 40), RINGM); g.add(t); g.userData.t = t; return g; }
function kagami() { const g = G(); rbox(0.5, 0.08, 0.5, 0.02, SAMBO, 0, 0.04, 0, g); sph(0.22, MOCHI, 0, 0.18, 0, g, 1, 0.5, 1); sph(0.17, MOCHI, 0, 0.32, 0, g, 1, 0.5, 1); sph(0.08, ORANGE, 0, 0.44, 0, g); return g; }
function nenga() { const g = G(); g.userData.p = Array.from({ length: 6 }, (_, i) => { const c = G(); rbox(0.2, 0.3, 0.012, 0.01, PAPER, 0, 0, 0, c); sph(0.04, M('#e2463c', 0.5), 0, 0.06, 0.008, c, 1, 1, 0.2); g.add(c); return c; }); return g; }
function kotatsu() { const g = G(); rbox(1.5, 0.5, 0.9, 0.08, QUILT, 0, 0.25, 0, g); rbox(1.6, 0.05, 1.0, 0.02, WOODT, 0, 0.53, 0, g); sph(0.07, ORANGE, 0.45, 0.6, 0.15, g); sph(0.07, ORANGE, 0.55, 0.6, 0.02, g); return g; }
function phone() { const g = G(); rbox(0.13, 0.24, 0.025, 0.02, DARK, 0, 0, 0, g); return g; }
function flashDot() { const g = G(); sph(0.05, basic('#ffffff'), 0, 0, 0, g); return g; }
function tufts() { const g = G(); for (let i = 0; i < 7; i++) { const c = caps(0.03, 0.14, HAIR2, -0.27 + i * 0.09, 0, 0, g); c.rotation.z = (i - 3) * 0.35; } return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('ring', ring()); reg('ring2', ring()); reg('kagami', kagami()); reg('nenga', nenga()); reg('kotatsu', kotatsu()); reg('phone', phone()); reg('flashDot', flashDot()); reg('tufts', tufts());
}
const PROPS = ['ring', 'ring2', 'kagami', 'nenga', 'kotatsu', 'phone', 'flashDot', 'tufts'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, w = s.hero) { w.visible = true; w.rotation.order = 'YXZ'; w.position.set(x, y, z); w.rotation.set(0, ry, 0); w.scale.setScalar(1); return w.userData; }
const SCARED = { lid: 0, brow: -1, browY: 1, look: [0, 0.2], mouth: 'o', open: 1 };
const GRIN = { lid: 0.25, brow: 0.6, look: [0.2, 0.1], mouth: 'smile' };
// a = 0 (upright) .. 1 (45-degree bow). hands at the sides.
function bow(u, a, sides = true) { u.body.rotation.x = 0.42 * a; u.head.rotation.x = 0.5 * a;
  if (sides) { u.arm('L', 0.15 + 0.3 * a, 0.12, 0.1); u.arm('R', 0.15 + 0.3 * a, 0.12, 0.1); u.hand('L', 'pa'); u.hand('R', 'pa'); } }
// one bow per period p (seconds): down, hold, up
function cyc(lt, p, t0 = 0) { const x = ((lt - t0) / p) % 1; if (lt < t0) return 0; return x < 0.35 ? ease(x / 0.35) : x < 0.55 ? 1 : 1 - ease((x - 0.55) / 0.45); }
function ringAt(o, lt, t0, x, y, z, ry = 0.95, grow = 3) { const a = k(lt, t0, t0 + 0.9); if (a <= 0 || a >= 1) return; o.visible = true; o.position.set(x + 1.6 * a * Math.sin(ry), y, z + 1.6 * a * Math.cos(ry)); o.rotation.set(0, ry, 0);
  o.scale.setScalar(0.3 + grow * a); RINGM.opacity = 0.85 * (1 - a); }

// cold-open event (replayed in "x1000"): a 1000x bow -> sonic boom -> friend + kagami mochi + nenga cards fly into the sky
function boom(lt, s, t0) {
  const u = heroAt(s, -0.8, 0, 0.3, 0.95);
  const a = lt < t0 ? 0 : lt < t0 + 0.06 ? 1 : lt < t0 + 1.1 ? 1 : 1 - ease(k(lt, t0 + 1.1, t0 + 1.5)); bow(u, a);
  u.face(lt < t0 ? { lid: 0.5, brow: 0.2, look: [0.3, -0.2], mouth: 'smile' } : { lid: 0.9, brow: 0.4, look: [0.3, -0.4], mouth: 'smile' });
  ringAt(s.P.ring, lt, t0 + 0.05, -0.3, 1.2, 0.3); ringAt(s.P.ring2, lt, t0 + 0.2, -0.3, 1.2, 0.3, 0.95, 2);
  const fe = k(lt, t0 + 0.15, t0 + 1.9);
  const w = heroAt(s, 0.95 + 0.8 * fe, 4.2 * fe ** 0.8, 0.25 - 2.0 * fe, -0.7, s.hero2); s.hero2.rotation.z = -2.5 * fe; s.hero2.visible = fe < 0.98;
  if (lt < t0 + 0.15) { bow(w, 0.3); w.face({ lid: 0.3, brow: 0.2, look: [-0.3, -0.2], mouth: 'smile' }); }
  else { w.arm('L', 2.6, 0.9, 0.3); w.arm('R', 2.6, 0.9, 0.3); w.hand('L', 'pa'); w.hand('R', 'pa'); w.face(SCARED); }
  const Kg = s.P.kagami; Kg.visible = true; const ke = k(lt, t0 + 0.12, t0 + 1.7); Kg.position.set(0.3 + 0.6 * ke, 3.6 * ke ** 0.8, 1.0 - 1.2 * ke); Kg.rotation.set(2 * ke, 0, 4 * ke); Kg.visible = ke < 0.97;
  const N = s.P.nenga; N.visible = true; const ne = k(lt, t0 + 0.1, t0 + 1.6);
  N.userData.p.forEach((c, i) => { c.position.set(0.1 + (0.2 + i * 0.15) * ne * 3, 0.8 + 0.1 * i + 2.5 * ne * (0.6 + 0.15 * i), 0.6 - 0.3 * i * ne); c.rotation.set(ne * (4 + i), ne * 3, i); });
  return u;
}
const plan = [
  // 0) cold open: sonic-boom bow -> friend + kagami mochi fly into the sky -> push in "…ことしもよろしく♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.0, 1.7, 7.6], p1: [-0.6, 1.5, 4.4], l0: [0.0, 0.9, 0], l1: [-0.72, 1.42, 0.3], hold: 1.5, dur: 2.2 },
    shake: [[0.15, 0.09, 0.6]], lines: [[0.1, 1.2]],
    sfx: [[0.0, 'whoosh_swing', -11], [0.15, 'impact_doon', -9], [0.25, 'comic_surprise', -11], [1.0, 'sparkle', -13], [2.3, 'comic_pico', -11]],
    stamps: [{ t: 0.15, text: 'ドカーン!!', x: 540, y: 560, rot: -6, color: RED, size: 100, dur: 1.0 },
      { t: 1.0, text: 'キラーン', x: 800, y: 330, rot: 8, color: YEL, size: 66, dur: 0.8 },
      { t: 2.2, text: '…ことしもよろしく♪', x: 540, y: 1330, rot: -5, color: '#ffffff', size: 60, dur: 0.8 }],
    act(lt, s) { const u = boom(lt, s, 0.08);
      if (lt > 1.8) { s.hero.rotation.y = 0.15; bow(u, 0.15 * Math.sin(Math.PI * k(lt, 2.0, 2.6))); u.arm('R', 1.5, 0.6, 0.8); u.hand('R', 'choki'); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); u.face({ lid: 0.45, brow: 0.6, look: [0.1, 0.1], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.1], l0: [0.1, 1.35, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.3, 'whoosh_swing', -12]],
    stamps: [{ t: 2.4, text: '10倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.1); bow(u, lt < 2.3 ? 0.4 * cyc(lt, 2.2, 0.3) : 0);
      u.face(lt < 2.3 ? { lid: 0.3, brow: 0.4, look: [0.2, -0.2], mouth: 'smile' } : { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 }); } },
  // 2) normal: 45 degrees in 1 s
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#d6ecff', '#f4faff', '#3f7fe0'], show: [], hud: ['おじぎ', '1秒'], hero2: true,
    cam: { p0: [0.1, 1.6, 7.2], p1: [0.1, 1.55, 6.8], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '45度を[1秒]', y: 450, size: 88, border: CY, sub: '体を倒す時間（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.5; return lt > t0 ? [{ t: t0, text: '腰から頭まで80cm（仮定）', x: 540, y: 1450, h: 86, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.78, 0, 0.3, 0.5); bow(u, cyc(lt, 2.4, 0.2)); u.face({ lid: 0.6, brow: 0.2, look: [0.3, -0.3], mouth: 'smile' });
      const w = heroAt(s, 0.78, 0, 0.3, -0.5, s.hero2); bow(w, cyc(lt, 2.4, 0.35)); w.face({ lid: 0.6, brow: 0.2, look: [-0.3, -0.3], mouth: 'smile' }); } },
  // 3) 10x: 0.1 s = a blink
  { sc: 'st', say: ['x10'], pre: 0.12, pal: ['#c8f2ff', '#effcff', '#1fa0d8'], show: [], hud: ['10倍', '0.1秒'], hero2: true,
    cam: { p0: [0.0, 1.6, 7.2], p1: [0.0, 1.55, 6.7], l0: [0.0, 1.2, 0] },
    lines: [[0.8, 1.6]],
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_swing', -11], [2.2, 'comic_boyon', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'おじぎ[0.1秒]', y: 450, size: 88, border: CY, sub: 'まばたき（約0.1秒）と同じ（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.x10 + 2.2; return lt > t0 ? [{ t: t0, text: 'ふつう 1秒', x: 290, y: 1450, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 0.1秒', x: 770, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.78, 0, 0.3, 0.5); bow(u, lt < 0.8 ? 0 : cyc(lt, 0.6, 0.8)); u.face({ lid: 0.2, brow: 0.8, look: [0.3, -0.3], mouth: 'smile' });
      const w = heroAt(s, 0.78, 0, 0.3, -0.5, s.hero2); w.arm('L', 1.3, 0.5, 1.2); w.arm('R', 1.3, 0.5, 1.2); w.hand('L', 'pa'); w.hand('R', 'pa'); w.head.rotation.x = -0.1;
      w.face(lt > 0.9 ? SCARED : { lid: 0.3, brow: 0.2, look: [-0.3, 0], mouth: 'flat' }); } },
  // 4) 20 relatives in 4 s
  { sc: 'st', say: ['aisatsu'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['10倍', 'あいさつ4秒'],
    cam: { p0: [0.2, 1.6, 6.2], p1: [0.2, 1.55, 5.8], l0: [0.1, 1.25, 0] },
    lines: [[0.4, 2.6]],
    sfx: [[0.3, 'text_pa', -10], [0.5, 'whoosh_slide', -12], [1.5, 'whoosh_slide', -12], [2.5, 'end_kira', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '20人に[4秒]', y: 450, size: 88, border: CY, sub: '1人 下げて上げて2秒→0.2秒（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.aisatsu + 0.4; const n = Math.min(20, Math.max(1, Math.floor((lt - t0) * 9) + 1));
      return lt > t0 ? [{ t: t0, text: `あいさつ ${n}人め`, x: 540, y: 1300, h: 96, bg: '#ffffff' }, ...(lt > t0 + 2.2 ? [{ t: t0 + 2.2, text: 'ふつう 40秒', x: 540, y: 1430, h: 74, bg: YEL }] : [])] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.5 * Math.sin(lt * 5)); bow(u, lt < 0.4 || lt > 2.6 ? 0 : 0.7 * cyc(lt, 0.22, 0.4));
      u.face(lt > 2.6 ? GRIN : { lid: 0.8, brow: 0.5, look: [0, -0.3], mouth: 'smile' }); if (lt > 2.6) { u.arm('R', 2.6, 0.5, 0.2); u.hand('R', 'choki'); } } },
  // 5) 100x: 0.01 s -> the photo is a blur
  { sc: 'st', say: ['x100'], pre: 0.12, pal: ['#e8ddff', '#f7f2ff', '#7a52d8'], show: [], hud: ['100倍', '0.01秒'], hudColor: YEL, hero2: true,
    cam: { p0: [0.0, 1.6, 7.2], p1: [0.0, 1.55, 6.7], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.9, 'flash', -12], [2.6, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'おじぎ[0.01秒]', y: 450, size: 88, border: RED, sub: 'スマホのシャッター約1/100秒（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.x100 + 2.3; return lt > t0 ? [{ t: t0, text: '写真：ブレて写らない', x: 540, y: 1450, h: 92, bg: YEL }] : []; },
    stamps: [{ t: 1.9, text: 'パシャ', x: 800, y: 1080, rot: 8, color: RED, size: 66, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.78, 0, 0.3, 0.5); bow(u, lt < 0.9 ? 0 : 0.5 + 0.5 * Math.sin(lt * 45)); u.face({ lid: 0.3, brow: 0.6, look: [0.3, -0.2], mouth: 'smile' });
      const w = heroAt(s, 0.8, 0, 0.35, -0.5, s.hero2); const hp = V(0.5, 1.25, 0.75); w.reach('R', hp); w.reach('L', hp.clone().add(V(0.05, -0.05, 0))); w.hand('R', 'gu'); w.hand('L', 'gu');
      const Ph = s.P.phone; Ph.visible = true; Ph.position.copy(hp).add(V(-0.02, 0.06, 0.02)); Ph.rotation.y = -0.6;
      if (lt > 1.9 && lt < 2.1) { const F = s.P.flashDot; F.visible = true; F.position.copy(Ph.position).add(V(-0.06, 0.08, -0.04)); }
      w.face(lt > 2.5 ? { lid: 0.6, brow: -1, browY: 1, look: [-0.3, 0], mouth: 'flat' } : { lid: 0.2, brow: 0.3, look: [-0.4, -0.1], mouth: 'smile' }); } },
  // 6) 100x head speed 226 km/h > violent typhoon
  { sc: 'st', say: ['taifu'], pre: 0.12, pal: ['#c9f0c0', '#f2fff0', '#3fae4a'], show: [], hud: ['100倍', '時速226km'], hudColor: YEL, hero2: true,
    cam: { p0: [0.0, 1.65, 7.4], p1: [0.0, 1.6, 6.9], l0: [0.0, 1.25, 0] },
    lines: [[0.6, 3.6]], shake: [[0.8, 0.03, 1.5]],
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_gust', -11], [2.4, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '頭は[時速226km]', y: 450, size: 86, border: RED, sub: '猛烈な台風＝秒速54m以上（気象庁）' }] : []; },
    tags(lt) { const t0 = this.lt.taifu + 2.2; return lt > t0 ? [{ t: t0, text: '台風 秒速54m', x: 290, y: 1450, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなたの頭 秒速63m', x: 740, y: 1450, h: 90, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.78, 0, 0.3, 0.5); bow(u, lt < 0.6 ? 0 : 0.5 + 0.5 * Math.sin(lt * 40)); u.face({ lid: 0.6, brow: 0.6, look: [0.3, -0.3], mouth: 'smile' });
      const w = heroAt(s, 0.78, 0, 0.3, -0.5, s.hero2); const e = k(lt, 0.6, 1.0); s.hero2.rotation.x = -0.18 * e; w.arm('L', 2.2, 0.9, 0.4); w.arm('R', 2.2, 0.9, 0.4); w.hand('L', 'pa'); w.hand('R', 'pa');
      w.face(lt > 0.7 ? { lid: 0.8, brow: -1, browY: 1, look: [-0.3, 0], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0, look: [-0.3, 0], mouth: 'flat' });
      const N = s.P.nenga; N.visible = lt > 0.6; const ne = (lt - 0.6) * 0.8;
      N.userData.p.forEach((c, i) => { const a = (ne + i / 6) % 1; c.position.set(-0.2 + 2.6 * a, 0.6 + 0.25 * i + 0.4 * Math.sin(a * 6 + i), 0.5 - 0.2 * i); c.rotation.set(a * 8, a * 5, i); }); } },
  // 7) 1000x: faster than sound -> the cold-open scene again
  { sc: 'st', say: ['x1000'], pre: 0.12, pal: HOOK, show: [], hud: ['1000倍', '音速ごえ'], hudColor: YEL, hero2: true,
    cam: { p0: [0.0, 1.6, 7.6], p1: [0.0, 1.55, 7.2], l0: [0.0, 1.1, 0] },
    shake: [[0.95, 0.07, 0.6]], lines: [[0.9, 1.9]],
    sfx: [[0.3, 'text_pa', -10], [0.95, 'impact_doon', -10], [1.05, 'comic_surprise', -12], [1.8, 'sparkle', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '頭が[音速の1.8倍]', y: 450, size: 84, border: CY, sub: '秒速628m・音速は約340m（試算）' }] : []; },
    stamps: [{ t: 1.0, text: 'ドカーン!!', x: 760, y: 1080, rot: 8, color: RED, size: 76, dur: 1.0 }],
    act(lt, s) { boom(lt, s, 0.9); } },
  // 8) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.arm('L', 1.4, 0.5, 1.2); u.arm('R', 1.4, 0.5, 1.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face(SCARED); } },
  // 9) stopping the head: ~200 kg on the neck
  { sc: 'st', say: ['kubi'], pre: 0.12, pal: ['#d9dde8', '#f3f5fa', '#5a6fa0'], show: [], hud: ['10倍', '首に200kg'], hudColor: RED,
    cam: { p0: [0.6, 1.55, 5.6], p1: [0.6, 1.5, 5.2], l0: [0.0, 1.2, 0] },
    shake: [[1.4, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [1.2, 'whoosh_swing', -11], [1.4, 'crack_rock', -11], [1.5, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '首に[約200kg]', y: 450, size: 88, border: RED, sub: '頭5kgが5cmで止まる（試算）' }] : []; },
    stamps: [{ t: 1.4, text: 'グキッ', x: 800, y: 1120, rot: 8, color: RED, size: 76, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.15, 0, 0.35, 0.7);
      if (lt < 1.4) { bow(u, lt < 1.2 ? 0 : ease(k(lt, 1.2, 1.35))); u.face({ lid: 0.3, brow: 0.5, look: [0.3, -0.2], mouth: 'smile' }); }
      else { bow(u, 0.45, false); u.head.rotation.z = 0.2; u.reach('R', V(0.05, 1.15, 0.05)); u.hand('R', 'pa'); u.arm('L', 1.3, 0.6, 0.6); u.hand('L', 'pa');
        u.face({ lid: 0.7, brow: -1, browY: 1, look: [0.2, 0.2], mouth: 'o', open: 0.9 }); } } },
  // 10) 5G on the head -> dizzy
  { sc: 'st', say: ['chi'], pre: 0.12, pal: ['#ffd6e4', '#fff2f7', '#e2467c'], show: [], hud: ['10倍', '頭に5G'], hudColor: RED,
    cam: { p0: [0.1, 1.55, 5.4], p1: [0.1, 1.5, 5.0], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'comic_boyon', -12], [2.1, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '頭に[5G]', y: 450, size: 92, border: RED, sub: '半径80cm・時速23kmで回る（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.chi + 1.2; return lt > t0 ? [{ t: t0, text: 'ジェットコースター級', x: 540, y: 1460, h: 90, bg: YEL }] : []; },
    stamps: [{ t: 1.6, text: 'クラッ…', x: 790, y: 1100, rot: 8, color: RED, size: 70, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.35, 0.15 + 0.2 * Math.sin(lt * 3)); s.hero.rotation.z = lt > 1.4 ? 0.12 * Math.sin(lt * 4) : 0;
      bow(u, lt < 1.4 ? cyc(lt, 0.4, 0.2) : 0); u.head.rotation.z = lt > 1.4 ? 0.2 * Math.sin(lt * 5) : 0;
      if (lt > 1.4) { u.arm('L', 1.2, 0.7, 0.3); u.arm('R', 1.2, 0.7, 0.3); }
      u.face(lt > 1.4 ? { lid: 0.7, brow: -1, browY: 1, look: [0.4 * Math.sin(lt * 6), 0.4 * Math.cos(lt * 6)], mouth: 'o', open: 0.5 } : { lid: 0.5, brow: 0.6, look: [0, -0.2], mouth: 'smile' }); } },
  // 11) forehead hits the kotatsu = dropped from 2 m
  { sc: 'st', say: ['kotatsu'], pre: 0.12, pal: ['#ffe8c8', '#fff8ee', '#f08a24'], show: [], hud: ['10倍', 'おでこゴン'], hudColor: RED,
    cam: { p0: [0.9, 1.55, 5.4], p1: [0.9, 1.5, 5.0], l0: [0.0, 0.8, 0] },
    shake: [[1.1, 0.06, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_swing', -12], [1.1, 'impact_don', -10], [1.2, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[2m]から落ちたのと同じ', y: 450, size: 76, border: RED, sub: '時速23kmでおでこが当たる（試算）' }] : []; },
    stamps: [{ t: 1.1, text: 'ゴンッ!!', x: 760, y: 1120, rot: 8, color: RED, size: 80, dur: 1.2 }],
    act(lt, s) { const Kt = s.P.kotatsu; Kt.visible = true; Kt.position.set(0, 0, 0.75);
      const u = heroAt(s, 0, -0.55, 0.0, 0); const a = lt < 0.9 ? 0 : lt < 1.1 ? ease(k(lt, 0.9, 1.1)) : lt < 2.2 ? 1 : 1 - ease(k(lt, 2.2, 2.6));
      u.body.rotation.x = 0.26 * a; u.head.rotation.x = 0.45 * a; u.arm('L', 0.9, 0.3, 0.4); u.arm('R', 0.9, 0.3, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa');
      if (lt > 2.4) { u.reach('R', V(0.1, 1.2, 0.5)); u.hand('R', 'pa'); }
      u.face(lt > 1.1 ? { lid: 0.9, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.5, look: [0, -0.2], mouth: 'smile' }); } },
  // 12) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c8f2ff', '#effcff', '#1fa0d8'], show: [], hud: ['10倍', '風でボサボサ'], hudColor: RED, hero2: true,
    cam: { p0: [0.0, 1.6, 7.2], p1: [0.0, 1.55, 6.7], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'end_kira', -13], [2.0, 'whoosh_gust', -13], [3.0, 'comic_stupid', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 1.9; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：あいさつ一番乗り', x: 540, y: 470, h: 78, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：相手の前髪ボサボサ', x: 540, y: 595, h: 78, bg: RED, fg: '#ffffff' }); return r; },
    note: '10倍の頭は時速23km＝おじぎで風が起きる',
    act(lt, s) { const u = heroAt(s, -0.78, 0, 0.3, 0.5); bow(u, lt < 1.9 ? 0.6 * cyc(lt, 1.6, 0.3) : cyc(lt, 0.5, 1.9)); u.face(lt < 1.9 ? GRIN : { lid: 0.4, brow: 0.2, look: [0.3, -0.2], mouth: 'smile' });
      const w = heroAt(s, 0.78, 0, 0.3, -0.5, s.hero2);
      if (lt > 2.0) { const Tf = s.P.tufts; Tf.visible = true; Tf.position.copy(s.hero2.position).add(V(0, 1.96, 0)); Tf.scale.setScalar(1.4); Tf.rotation.y = -0.6; Tf.rotation.z = 0.1 * Math.sin(lt * 20); }
      w.arm('L', 0.3, 0.2, 0.2); w.arm('R', 0.3, 0.2, 0.2); w.face(lt > 2.0 ? { lid: 0.7, brow: -0.6, look: [-0.3, 0.1], mouth: 'flat' } : { lid: 0.3, brow: 0.2, look: [-0.3, 0], mouth: 'smile' }); } },
  // 13) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.75, 5.4], p1: [0.05, 1.7, 5.1], l0: [0.1, 1.6, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.2, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 600, h: 104, bg: CY }, { t: t0 + 0.2, text: 'ふつうでいい', x: 770, y: 600, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1497, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.3, 0.1); bow(u, 0.3 * cyc(lt, 1.6, 0.2)); u.arm('L', 0.5 + 0.5 * Math.sin(lt * 4), 0.3, 0.2); u.hand('L', 'pa');
      u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero.rotation.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[おじぎの速さ]が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['おじぎ', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
