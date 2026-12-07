// ep94_mabataki10x (pop / arm B 体の能力が一発で10倍): もしもまばたきが一発で10倍速くなったら？
// 型は sp_geppu2x / ep84。台本・数字・小道具は自作。
// 前提（試算）: まばたきは約3秒に1回（1分20回）、1回で目を閉じるのは0.2〜0.3秒（ニューズウィーク日本版の解説）→ 0.2秒で計算
//   起きている16時間（仮定）: 20×60×16 ＝ 19,200回/日（約2万回） × 0.2秒 ＝ 3,840秒 ＝ 64分
//   10倍: 1回0.02秒 → 6.4分、差 57.6分/日 ≒ 58分。× 365日 × 70年 ÷ (24×365) ＝ 2.8年
//   写真で目をつぶる確率 ＝ 0.2秒 ÷ 3秒 ＝ 1/15 → 10倍で 1/150
//   まぶたの先が約1cmを0.1秒で閉じる（仮定）＝ 0.1m/s → 100倍 10m/s（気象庁：10〜15m/s は風に向かって歩きにくい） → 1000倍 100m/s ＝ 時速360km（新幹線の最高 時速320km より速い）
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep94_mabataki10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#8fd8ff', '#eaf6ff', '#ffd23a'];
const AIR = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, roughness: 1 });

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // wind streaks (items, each a thin capsule lying along x)
  { const g = G(); g.userData.items = []; for (let i = 0; i < 14; i++) { const c = caps(0.018, 0.5, AIR, 0, 0, 0, g); c.castShadow = false; c.rotation.z = Math.PI / 2; g.userData.items.push(c); } reg('wind', g); }
  // papers (items)
  { const g = G(); g.userData.items = []; for (let i = 0; i < 10; i++) g.userData.items.push(rbox(0.2, 0.006, 0.28, 0.003, i % 3 ? '#ffffff' : '#fff3a8', 0, 0, 0, g)); reg('papers', g); }
  // camera on a tripod (origin = floor), lens faces +z
  { const g = G(); for (const a of [0, 2.1, 4.2]) { const l = cyl(0.015, 0.015, 1.25, '#3a3a3a', Math.sin(a) * 0.15, 0.6, Math.cos(a) * 0.15, g); l.rotation.set(Math.cos(a) * 0.24, 0, -Math.sin(a) * 0.24); }
    rbox(0.36, 0.24, 0.18, 0.04, '#2c3b6b', 0, 1.32, 0, g); const ln = cyl(0.08, 0.08, 0.12, '#15171c', 0.04, 1.32, 0.13, g); ln.rotation.x = Math.PI / 2;
    sph(0.05, M('#7fd6ff', 0.2), 0.04, 1.32, 0.2, g, 1, 1, 0.4);
    const fl = rbox(0.09, 0.05, 0.03, 0.01, new THREE.MeshBasicMaterial({ color: '#ffffff' }), -0.11, 1.48, 0.06, g); g.userData.flash = fl; reg('camera', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function hero2At(s, x = 0, y = 0, z = 0, ry = 0) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); return w.userData; }
function facePt(w, dx, dy, dz) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
// eyelid: closed for a short moment at each time in ts
const lidAt = (lt, ts, d = 0.12) => ts.some(t => lt >= t && lt < t + d) ? 1 : 0;
// wind streaks from origin o along dir (unit V), starting t0
function gust(s, lt, t0, o, dir, len = 2.5, life = 0.55) { const g = s.P.wind; if (lt < t0 || lt > t0 + life + 0.3) return; g.visible = true;
  g.userData.items.forEach((c, i) => { const e = k(lt, t0 + (i % 5) * 0.04, t0 + life + (i % 5) * 0.04); c.visible = e > 0 && e < 1;
    const off = ((i * 7) % 5 - 2) * 0.09, offy = ((i * 3) % 5 - 2) * 0.08;
    c.position.set(o.x + dir.x * len * e, o.y + offy + dir.y * len * e, o.z + off + dir.z * len * e); c.scale.set(1, 0.6 + e, 1); }); }
// fly items away along dir from origin o
function flyItems(g, lt, t0, o, dir, sp = 1) { g.visible = true;
  g.userData.items.forEach((it, i) => { const e = lt < t0 ? 0 : k(lt, t0 + (i % 4) * 0.03, t0 + 0.9 + (i % 3) * 0.1);
    const sx = ((i * 5) % 7 - 3) * 0.05;
    it.position.set(o.x + sx + dir.x * 3.2 * sp * e, o.y + i * 0.008 + (1.4 * e) * sp * ((i % 3) * 0.4 + 0.4), o.z + ((i * 3) % 5 - 2) * 0.05 + dir.z * 2 * e);
    it.rotation.set(e * (2 + i), e * 3, e * (i % 4) * 2); }); }
// hero2 blown away (with umbrella) from x0 toward -x from t0
function blowHero2(s, lt, t0, x0, umb = true) { const e = lt < t0 ? 0 : Math.pow(k(lt, t0, t0 + 1.3), 1.4);
  const v = hero2At(s, x0 - 1.6 * e, 4.8 * e, -0.3 * e, 0.45 + 4 * e); s.hero2.rotation.z = 0.9 * e;
  v.reach('R', facePt(s.hero2, 0.3, 0.25, 0.25)); v.hand('R', 'gu'); v.arm('L', e > 0 ? 2.4 : 0.3, 0.8, 0.2); v.hand('L', 'pa');
  if (umb) { const u = s.P.umbrella; u.visible = true; const hp = v.handPos ? v.handPos('R') : facePt(s.hero2, 0.3, 0.25, 0.25); u.position.set(hp.x, hp.y - 0.15, hp.z); u.rotation.set(0, 0, e * 0.8); }
  v.face(e > 0 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.6], mouth: 'o', open: 0.9 } : { lid: 0, brow: 0.9, look: [0.7, 0], mouth: 'flat' });
  return e; }

const plan = [
  // 0) cold open: staring contest -> one blink -> hero2 + umbrella blown into the sky -> push in: "…パチッ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [-0.1, 1.8, 6.4], p1: [0.5, 1.5, 2.15], l0: [-0.1, 1.7, 0], l1: [0.62, 1.44, 0], hold: 1.2, dur: 1.4 },
    shake: [[0.18, 0.07, 0.5]], lines: [[0.15, 0.7]],
    sfx: [[0.12, 'text_tin', -10], [0.16, 'whoosh_gust', -8], [0.25, 'impact_doon', -11], [0.5, 'comic_fall', -13], [2.25, 'comic_pico', -12]],
    stamps: [{ t: 0.15, text: 'パチッ!!', x: 800, y: 720, rot: 8, color: YEL, size: 90, dur: 0.9 },
      { t: 0.35, text: 'ビュオォッ!!', x: 330, y: 1350, rot: -8, color: '#ffffff', size: 76, dur: 1.0 },
      { t: 2.2, text: '…パチッ♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const turn = ease(k(lt, 1.3, 1.8)); const u = heroAt(s, 0.62, 0, 0.1, -0.5 * (1 - turn));
      u.arm('L', 0.3, 0.4, 0.2); u.arm('R', 0.3, 0.4, 0.2); u.hand('L', 'gu'); u.hand('R', 'gu');
      const blink = lidAt(lt, [0.12]); const wink = lt > 2.15 && lt < 2.5;
      u.face(lt < 1.3 ? { lid: blink, brow: 0.9, look: [-0.6, 0], mouth: 'flat' } : { lid: 0.35, brow: 0.6, look: [0, 0], mouth: 'smile' });
      if (wink) u.face({ lid: 1, brow: 0.6, look: [0, 0], mouth: 'smile' });
      if (lt > 1.8) { u.arm('R', 1.4, 0.5, 1.4); u.hand('R', 'choki'); }
      u.head.rotation.z = 0.1 * ease(k(lt, 1.9, 2.3));
      blowHero2(s, lt, 0.2, -0.62); if (lt > 1.5) { s.hero2.visible = false; s.P.umbrella.visible = false; }
      gust(s, lt, 0.14, facePt(s.hero, 0, 0.03, 0.3), V(-1, 0.05, 0), 2.6); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ff8a5a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '10倍!?', x: 790, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.15); u.reach('R', facePt(s.hero, 0.05, -0.33, 0.38)); u.hand('R', 'gu');
      u.arm('L', lt > 2.2 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.2 ? { lid: lidAt(lt, [2.25, 2.5, 2.75], 0.08), brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: lidAt(lt, [0.8]), brow: 0.6, look: [0.4, 0.3], mouth: 'flat' }); } },
  // 2) fact: once every 3 s, 0.2 s closed
  { sc: 'st', say: ['fact'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: ['clock'], hud: ['まばたき', '0.2秒'],
    cam: { p0: [0.0, 1.5, 5.0], p1: [0.0, 1.45, 4.6], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'text_touch', -13], [2.4, 'text_touch', -13], [3.5, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'まばたき [3秒に1回]', y: 450, size: 74, border: CY, sub: '1回で目を閉じるのは0.2〜0.3秒' }] : []; },
    note: '目安：ニューズウィーク日本版の解説',
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: '1分に約20回', x: 540, y: 1580, h: 96, bg: YEL }] : []; },
    act(lt, s) { const c = s.P.clock; c.position.set(-0.85, 1.75, -0.3); c.userData.mh.rotation.z = -lt * 2;
      const u = heroAt(s, 0.2, 0, 0, -0.15); u.reach('R', facePt(s.hero, 0.36, 0.05, 0.3)); u.hand('R', 'choki'); u.arm('L', 0.3, 0.4, 0.3); u.hand('L', 'pa');
      u.face({ lid: lidAt(lt, [1.2, 2.4, 3.6], 0.2), brow: 0.4, look: [-0.3, 0.2], mouth: 'smile' }); } },
  // 3) day: 19,200 blinks, 64 min closed
  { sc: 'st', say: ['day'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: ['desk', 'books'], hud: ['1日', '64分'], hudColor: YEL,
    cam: { p0: [0.1, 1.55, 5.5], p1: [0.1, 1.5, 5.2], l0: [0.1, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_pico', -12], [3.0, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1日 [19,200回]', y: 450, size: 80, border: YEL, sub: '20回×60分×起きている16時間（仮定）' }] : []; },
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: '目を閉じて 64分', x: 540, y: 1580, h: 104, bg: '#ffffff' }] : []; },
    act(lt, s) { const d = s.P.desk; d.position.set(0.15, 0, 0.55); const b = s.P.books; b.position.set(0.5, 0.77, 0.55); b.scale.setScalar(0.5);
      b.userData.items.forEach((it, i) => { it.visible = i < 8; });
      const u = heroAt(s, -0.15, 0, -0.05, 0.1); u.reach('R', V(0.2, 0.86, 0.55)); u.hand('R', 'pa'); u.reach('L', V(-0.2, 0.86, 0.55)); u.hand('L', 'pa');
      const many = lt > 1.5 && lt < 2.6; u.face({ lid: many ? (Math.sin(lt * 40) > 0 ? 1 : 0) : lidAt(lt, [0.9]), brow: many ? -0.6 : 0.3, browY: many ? 1 : 0, look: [0, -0.3], mouth: many ? 'o' : 'flat', open: 0.4 }); } },
  // 4) x10: 6.4 min -> +58 min a day
  { sc: 'st', say: ['x10'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff8a5a'], show: [], hud: ['10倍', '0.02秒'], hudColor: YEL,
    cam: { p0: [0.0, 1.5, 4.8], p1: [0.0, 1.45, 4.4], l0: [0.0, 1.3, 0] },
    lines: [[1.9, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.9, 'sparkle', -11], [3.0, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '閉じる時間 [6.4分]', y: 450, size: 76, border: YEL, sub: '64分÷10（試算）' }] : []; },
    tags(lt) { const t0 = 1.9; return lt > t0 ? [{ t: t0, text: '毎日 +58分 見える', x: 540, y: 1580, h: 110, bg: CY }] : []; },
    stamps: [{ t: 1.9, text: 'キラーン', x: 820, y: 1120, rot: 8, color: YEL, size: 62, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, 0, 0.05 * Math.abs(Math.sin(lt * 4)) * (lt > 1.9), 0); const up = lt > 1.9;
      u.arm('L', up ? 2.7 : 0.3, 0.6, 0); u.arm('R', up ? 2.7 : 0.3, 0.6, 0); u.hand('L', up ? 'pa' : 'gu'); u.hand('R', up ? 'pa' : 'gu');
      u.face(up ? { lid: lidAt(lt, [2.5, 3.4], 0.03), brow: 0.6, look: [0, 0.3], mouth: 'o', open: 0.6 } : { lid: lidAt(lt, [0.8], 0.03), brow: 0.3, look: [0, 0], mouth: 'smile' }); } },
  // 5) life: 2.8 years of extra sight
  { sc: 'st', say: ['life'], pre: 0.12, pal: ['#ff9a5a', '#fff1e4', '#3f6fd8'], show: ['sun', 'sunf1', 'sunf2'], hud: ['一生で', '2.8年'], hudColor: YEL,
    cam: { p0: [0.0, 1.55, 5.4], p1: [0.0, 1.55, 5.0], l0: [0.0, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'emo_shine', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '一生で [2.8年]', y: 450, size: 80, border: YEL, sub: '58分×365日×70年（試算）' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: '景色が2.8年ぶん増える', x: 540, y: 1580, h: 96, bg: YEL }] : []; },
    act(lt, s) { const sn = s.P.sun; sn.position.set(-1.3, 2.4, -1.6); sn.scale.setScalar(0.7); sn.rotation.z = lt * 0.4;
      s.P.sunf1.position.set(-1.0, 0, -0.5); s.P.sunf2.position.set(1.1, 0, -0.6);
      const u = heroAt(s, 0.15, 0, 0.1, -0.35); u.reach('R', facePt(s.hero, -0.05, 0.25, 0.38)); u.hand('R', 'pa'); u.arm('L', 0.3, 0.5, 0.3); u.hand('L', 'pa');
      u.face({ lid: 0.1, brow: 0.5, look: [-0.7, 0.6], mouth: 'o', open: 0.5 }); } },
  // 6) photo: eyes-closed photo 1/15 -> 1/150
  { sc: 'st', say: ['photo'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: ['crowd'], hud: ['写真', '1/150'], hudColor: YEL,
    cam: { p0: [0.0, 1.6, 5.4], p1: [0.0, 1.55, 5.1], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.3, 'text_tin', -10], [2.1, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '目つぶり [1/150]', y: 450, size: 80, border: YEL, sub: 'ふつう1/15（0.2秒÷3秒）→10倍（試算）' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: '撮り直しが10分の1', x: 540, y: 1580, h: 96, bg: CY }] : []; },
    stamps: [{ t: 1.3, text: 'パシャッ', x: 830, y: 1080, rot: 8, color: '#ffffff', size: 62, dur: 0.7 }],
    act(lt, s) { const cm = s.P.camera; cm.visible = true; cm.position.set(1.25, 0, 1.3); cm.rotation.y = Math.PI + 0.75;
      cm.userData.flash.visible = lt > 1.3 && lt < 1.42;
      const cr = s.P.crowd; cr.position.set(0, 0, 0.1); cr.scale.setScalar(0.85);
      const u = heroAt(s, 0, 0, 0.5); u.arm('L', 1.4, 0.5, 1.4); u.hand('L', 'choki'); u.arm('R', 0.3, 0.4, 0.3); u.hand('R', 'pa');
      u.face(lt > 1.4 ? { lid: 0.2, brow: 0.7, look: [0, 0], mouth: 'smile' } : { lid: lidAt(lt, [0.7], 0.02), brow: 0.3, look: [0.4, 0], mouth: 'smile' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) x100: eyelid tip 10 m/s -> papers on the desk blow away
  { sc: 'st', say: ['x100'], pre: 0.12, pal: ['#ffcf6b', '#fff6e0', '#ff5a4f'], show: ['desk'], hud: ['100倍', '秒速10m'], hudColor: RED,
    cam: { p0: [0.1, 1.5, 5.3], p1: [0.1, 1.45, 5.0], l0: [0.1, 1.2, 0] },
    lines: [[1.5, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.45, 'text_tin', -12], [1.5, 'whoosh_gust', -10], [2.6, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'まぶたの先 [秒速10m]', y: 450, size: 72, border: RED, sub: '1cmを0.1秒で閉じる（仮定）×100' }] : []; },
    note: '10〜15m/s＝風に向かって歩きにくい（気象庁）',
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: 'プリントが全部飛ぶ', x: 540, y: 1580, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.5, text: 'パチッ ビュッ', x: 300, y: 1150, rot: -8, color: YEL, size: 62, dur: 0.9 }],
    act(lt, s) { const d = s.P.desk; d.position.set(-0.4, 0, 0.5);
      flyItems(s.P.papers, lt, 1.5, V(-0.4, 0.79, 0.5), V(-1, 0, 0.3), 1);
      const u = heroAt(s, 0.55, 0, 0.3, -0.45); u.arm('L', 0.3, 0.4, 0.3); u.arm('R', 0.3, 0.4, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      if (lt > 2.0) { u.arm('L', 2.5, 0.6, 0); u.arm('R', 2.5, 0.6, 0); }
      u.face(lt > 1.6 ? { lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 0.8 } : { lid: lidAt(lt, [1.45], 0.05), brow: 0.3, look: [-0.6, -0.3], mouth: 'flat' });
      gust(s, lt, 1.48, facePt(s.hero, 0, 0.03, 0.3), V(-1, -0.15, 0.1), 1.8); } },
  // 9) x1000: 360 km/h, faster than a bullet train
  { sc: 'st', say: ['x1000'], pre: 0.12, pal: ['#7fc8ff', '#e3f3ff', '#ff5a4f'], show: [], hud: ['1000倍', '時速360km'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.6], p1: [0.0, 1.45, 4.2], l0: [0.0, 1.35, 0] },
    lines: [[1.3, 0.7]], shake: [[1.3, 0.06, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.28, 'text_tin', -11], [1.3, 'whoosh_gust', -8], [1.35, 'impact_doon', -12], [2.8, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1000倍 [時速360km]', y: 450, size: 76, border: RED, sub: 'まぶたの先 秒速100m（試算）' }] : []; },
    tags(lt) { const t0 = 2.8; return lt > t0 ? [{ t: t0, text: '新幹線（最高320km）より速い', x: 540, y: 1580, h: 92, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.3, text: 'ゴォォッ!!', x: 790, y: 1150, rot: 8, color: YEL, size: 74, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); const hit = lt > 1.3;
      u.body.rotation.x = hit ? -0.12 * (1 - k(lt, 1.6, 2.2)) : 0;
      u.arm('L', hit ? 1.0 : 0.3, 1.0, 0.2); u.arm('R', hit ? 1.0 : 0.3, 1.0, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(hit ? { lid: lidAt(lt, [1.27], 0.04), brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.6, look: [0, 0], mouth: 'flat' });
      gust(s, lt, 1.3, facePt(s.hero, -0.3, 0.03, 0.35), V(-1, 0.1, 0.4), 2.6, 0.45); gust(s, lt, 1.3, facePt(s.hero, 0.3, 0.03, 0.35), V(1, 0.1, 0.4), 2.6, 0.45); } },
  // 10) room: 20,000 gusts a day -> everything flies
  { sc: 'st', say: ['room'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ff5a4f'], show: ['desk', 'cup', 'lamp'], hud: ['突風', '1日2万回'], hudColor: RED,
    cam: { p0: [-0.05, 1.6, 6.0], p1: [-0.05, 1.55, 5.7], l0: [-0.05, 1.25, 0] },
    shake: [[1.0, 0.04, 0.4], [2.2, 0.04, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_gust', -11], [2.2, 'whoosh_gust', -11], [3.0, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '突風 [1日2万回]', y: 450, size: 80, border: RED, sub: '3秒に1回（試算）' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: '部屋がぐちゃぐちゃ', x: 540, y: 1580, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.0, text: 'パチッ', x: 820, y: 1050, rot: 8, color: YEL, size: 58, dur: 0.5 }, { t: 2.2, text: 'パチッ', x: 260, y: 1050, rot: -8, color: YEL, size: 58, dur: 0.5 }],
    act(lt, s) { const d = s.P.desk; d.position.set(-0.6, 0, 0.3);
      const cp = s.P.cup; const ce = k(lt, 1.0, 1.8); cp.position.set(-0.45 - 2.5 * ce, 0.77 + 1.5 * Math.sin(Math.PI * ce * 0.8), 0.3); cp.rotation.z = ce * 6;
      s.P.lamp.position.set(0.0, 2.55, -0.5); s.P.lamp.rotation.z = lt > 2.2 ? 0.5 * Math.sin((lt - 2.2) * 8) * (1 - k(lt, 2.2, 3.6)) : 0;
      flyItems(s.P.papers, lt, 1.0, V(-0.75, 0.79, 0.3), V(-1, 0, 0.3), 1);
      const u = heroAt(s, 0.45, 0, 0.2, -0.35 + (lt > 2.2 ? 0.5 : 0)); u.arm('L', 0.6, 0.3, 1.2); u.arm('R', 0.6, 0.3, 1.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: lidAt(lt, [0.98, 2.18], 0.05), brow: -0.8, browY: 1, look: [-0.5, 0], mouth: 'o', open: 0.6 });
      gust(s, lt, 1.0, facePt(s.hero, 0, 0.03, 0.3), V(-1, -0.1, 0.1), 2.0); gust(s, lt, 2.2, facePt(s.hero, 0, 0.03, 0.3), V(0.2, 0.6, -0.4), 1.6); } },
  // 11) good news / bad news: staring contest -> hero2 blown away (cold-open payoff)
  { sc: 'st', say: ['news'], pre: 0.12, pal: HOOK, show: [], hero2: true, hud: ['にらめっこ', '無敵'], hudColor: RED,
    cam: { p0: [-0.1, 1.8, 6.0], p1: [-0.1, 1.8, 5.7], l0: [-0.1, 1.65, 0] },
    shake: [[2.7, 0.06, 0.5]],
    sfx: [[0.1, 'text_pa', -10], [2.5, 'text_pa', -10], [2.7, 'whoosh_gust', -8], [2.75, 'impact_doon', -12], [3.6, 'comic_fall', -13]],
    tags(lt) { const out = []; if (lt > 0.1) out.push({ t: 0.1, text: 'いいニュース：にらめっこ無敵', x: 540, y: 1480, h: 84, bg: CY });
      if (lt > 2.5) out.push({ t: 2.5, text: '悪いニュース：相手が吹っ飛ぶ', x: 540, y: 1590, h: 84, bg: RED, fg: '#ffffff' }); return out; },
    stamps: [{ t: 2.7, text: 'パチッ ビュオッ!!', x: 400, y: 1150, rot: -8, color: YEL, size: 66, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, 0.62, 0, 0.1, -0.5); u.arm('L', 0.3, 0.4, 0.2); u.arm('R', 0.3, 0.4, 0.2); u.hand('L', 'gu'); u.hand('R', 'gu');
      u.face(lt > 2.75 ? { lid: 0, brow: -0.8, browY: 1, look: [-0.6, 0.5], mouth: 'o', open: 0.7 } : { lid: lidAt(lt, [2.66], 0.05), brow: 0.9, look: [-0.6, 0], mouth: 'flat' });
      blowHero2(s, lt, 2.72, -0.62);
      gust(s, lt, 2.68, facePt(s.hero, 0, 0.03, 0.3), V(-1, 0.05, 0), 2.6); } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.45, 4.8], p1: [0.05, 1.45, 4.6], l0: [0, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0.04 * Math.abs(Math.sin(lt * 3)), 0);
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.arm('R', 0.3, 0.4, 0.3); u.hand('R', 'pa');
      u.face({ lid: lidAt(lt, [1.2, 2.4], 0.1) || 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
// reset the per-character extras every frame
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); w.rotation.set(0, 0, 0); }
  for (const n of ['wind', 'papers', 'camera']) if (s.P[n]) s.P[n].visible = false;
  if (!(sh.show || []).includes('umbrella')) s.P.umbrella.visible = false;
  s.hero.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしもまばたきが', '一発で[10倍]速くなったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['まばたき', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
