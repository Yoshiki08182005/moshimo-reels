// ep157_zoukin10x (pop / arm B 体の能力が一発で10倍): もしも雑巾がけが一発で10倍速くなったら？
// 型は sp_geppu2x / ep156。台本・数字・小道具は自作。年末の大掃除（12/28）を入り口に。
// 前提（試算）: ふつうの雑巾がけ 秒速2m（仮定）→ 10倍 秒速20m＝時速72km（一般道の法定速度 60km/h）
//   廊下50m（仮定）: 25秒→2.5秒 / 家の床70㎡・雑巾幅30cm（仮定）: 233m → 117秒→11.7秒
//   体育館40m×30m（仮定）: 4,000m → 33分20秒→3分20秒
//   ぬれた床の摩擦係数0.2（仮定）: 止まるまで v²/(2μg) = 102m
//   顔に風速20m/s（台風＝最大風速17.2m/s以上：気象庁）
//   押す力50N（仮定）×20m/s = 1,000W（ドライヤー 約1,200W）、雑巾の水50g（仮定）を100℃にして蒸発: 132kJ → 約2分
//   空気抵抗 0.5×1.2×20²×0.3㎡（仮定）×20m/s=1,440W、合計2,440W÷効率25%（仮定）→ 1分140kcal
//   ご飯1杯150g×156kcal/100g（日本食品標準成分表 八訂）＝234kcal → 約1.7分ごと
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep157_zoukin10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#bfe6ff', '#f2f9ff', '#2f7fd8'];
const CLOTH = M('#ffffff', 0.8), STRIPE = M('#4a8fe0', 0.7), BLUE = M('#3f7fe0', 0.45), WATER = M('#8fd6ff', 0.15),
  STEAM = M('#f4f4f4', 0.9), BOWL = M('#e2463c', 0.5), RICE = M('#fffdf6', 0.7);

function zoukin() { const g = G(); rbox(0.36, 0.035, 0.24, 0.012, CLOTH, 0, 0, 0, g);
  for (const z of [-0.06, 0.06]) rbox(0.37, 0.037, 0.018, 0.005, STRIPE, 0, 0, z, g); return g; }
function bucket() { const g = G(); cyl(0.17, 0.13, 0.3, BLUE, 0, 0.15, 0, g); cyl(0.155, 0.155, 0.02, WATER, 0, 0.28, 0, g);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 8, 20, Math.PI), M('#9aa3ad', 0.4)); h.position.y = 0.3; g.add(h); return g; }
function drops() { const g = G(); g.userData.d = [];
  for (let i = 0; i < 14; i++) { const a = i * 2.4, e = 0.3 + 0.9 * ((i * 37) % 10) / 10;
    const d = sph(0.045 + 0.025 * (i % 3), WATER, 0, 0, 0, g); d.userData.v = V(Math.cos(a) * 1.4, 1.2 + e * 1.6, Math.sin(a) * 1.0); g.userData.d.push(d); } return g; }
function steam() { const g = G(); g.userData.p = [0, 1, 2, 3, 4].map(i => sph(0.09 + 0.03 * (i % 2), STEAM, 0, 0, 0, g)); return g; }
function bowl() { const g = G(); cyl(0.13, 0.08, 0.11, BOWL, 0, 0.055, 0, g); sph(0.12, RICE, 0, 0.1, 0, g, 1, 0.55, 1); return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('zk', zoukin()); reg('zk2', zoukin()); reg('bucket', bucket()); reg('drops', drops());
  reg('puddle', (() => { const g = G(); cyl(1, 1, 0.012, WATER, 0, 0.006, 0, g); return g; })());
  reg('steam', steam()); reg('gohan', bowl());
}
const PROPS = ['zk', 'zk2', 'bucket', 'drops', 'puddle', 'steam', 'gohan'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, w = s.hero) { w.visible = true; w.rotation.order = 'YXZ'; w.position.set(x, y, z); w.rotation.set(0, ry, 0); w.scale.setScalar(1); return w.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
// hold a cloth in one hand (standing)
function holdZ(s, w, side, p, name = 'zk') { const u = w.userData; u.reach(side, p); u.hand(side, 'pa');
  const d = s.P[name]; d.visible = true; d.position.copy(p).add(V(0, -0.02, 0.03)); d.rotation.set(1.3, w.rotation.y, 0.2); return d; }
// zoukin-gake pose: whole body leans forward from the feet, both hands push the cloth on the floor
function zpose(s, w, x, z, ry, lean = 1.0, name = 'zk') {
  w.visible = true; w.rotation.order = 'YXZ'; w.position.set(x, 0, z); w.rotation.set(lean, ry, 0); w.scale.setScalar(1);
  const u = w.userData; const f = V(Math.sin(ry), 0, Math.cos(ry)), r = V(Math.cos(ry), 0, -Math.sin(ry));
  const c = V(x, 0.045, z).addScaledVector(f, 0.62 + 0.45 * lean);
  u.reach('L', c.clone().addScaledVector(r, -0.15)); u.reach('R', c.clone().addScaledVector(r, 0.15)); u.hand('L', 'pa'); u.hand('R', 'pa');
  u.head.rotation.x = -0.85 * lean;
  const d = s.P[name]; d.visible = true; d.position.copy(c).add(V(0, -0.025, 0)); d.rotation.set(0, ry + Math.PI / 2, 0);
  return u;
}
const SCARED = { lid: 0, brow: -1, browY: 1, look: [0, 0.2], mouth: 'o', open: 1 };
const GRIN = { lid: 0.25, brow: 0.6, look: [0.2, 0.1], mouth: 'smile' };

// cold-open event (replayed in "tomaru"): zooms in, hits the friend's bucket -> friend and bucket fly away, water splashes
function crash(lt, s, t0, stand = true) {
  const u = s.hero.userData; const x0 = -4.6;
  let x, lean = 1.0, ry = Math.PI / 2;
  if (lt < t0) x = x0 * (1 - k(lt, t0 - 0.32, t0)); else x = (stand ? 0.55 : 3.2) * Math.sin(Math.PI / 2 * k(lt, t0, t0 + (stand ? 0.6 : 0.9)));
  if (stand) { const e = ease(k(lt, t0 + 0.7, t0 + 1.1)); lean = 1.0 * (1 - e); ry = Math.PI / 2 + (0.25 - Math.PI / 2) * e; }
  if (lean > 0.45) { zpose(s, s.hero, x, 0.35, ry, lean); u.face(lt < t0 ? { lid: 0.1, brow: 0.8, look: [0, 0.3], mouth: 'smile' } : SCARED); }
  else { heroAt(s, x, 0, 0.35, ry); holdZ(s, s.hero, 'R', facePt(s, 0.32, -0.62, 0.42)); u.arm('L', 0.5, 0.4, 0.3); u.hand('L', 'pa'); u.face(GRIN); }
  // friend + bucket
  const w = s.hero2; w.visible = true; w.rotation.order = 'YXZ'; const v = w.userData; const fe = k(lt, t0, t0 + 0.95) ** 0.7;
  w.position.set(1.25 + 2.4 * fe, 3.3 * Math.sin(Math.PI * 0.5 * fe), 0.15 - 0.7 * fe); w.rotation.set(0, -0.55 + 7 * fe, -0.7 * fe);
  const B = s.P.bucket; B.visible = true; const bp = V(1.62, 0.02, 0.45);
  if (lt < t0) { const hp = V(1.6, 0.62, 0.42); v.reach('R', hp); v.hand('R', 'gu'); B.position.copy(hp).add(V(0, -0.33, 0)); v.arm('L', 0.4, 0.5, 0.3); v.hand('L', 'pa');
    v.face({ lid: 0.3, brow: 0.5, look: [-0.6, -0.1], mouth: 'smile' }); }
  else { v.arm('L', 2.6, 0.9, 0.3); v.arm('R', 2.6, 0.9, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 1 });
    const be = k(lt, t0, t0 + 1.1); B.position.set(bp.x + 1.6 * be, 0.3 + 3.6 * be - 2.4 * be * be, bp.z - 0.6 * be); B.rotation.set(5 * be, 0, 3 * be);
    const D = s.P.drops; D.visible = true; D.position.copy(bp).add(V(0, 0.3, 0)); const dt = k(lt, t0, t0 + 1.0) * 1.0;
    D.userData.d.forEach(d => { const q = d.userData.v; d.position.set(q.x * dt, Math.max(-0.28, q.y * dt - 4.9 * dt * dt), q.z * dt); });
    const P = s.P.puddle; P.visible = true; P.position.set(1.5, 0, 0.35); P.scale.set(1.3 * ease(k(lt, t0 + 0.4, t0 + 1.0)) + 0.01, 1, 0.8 * ease(k(lt, t0 + 0.4, t0 + 1.0)) + 0.01); }
  return u;
}
const plan = [
  // 0) cold open: zoom -> friend + bucket fly -> push in "…ツルツル♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.6, 2.5, 10.8], p1: [0.5, 1.48, 4.0], l0: [0.6, 1.2, 0], l1: [0.55, 1.42, 0.35], hold: 1.4, dur: 2.2 },
    shake: [[0.3, 0.08, 0.6]], lines: [[0.0, 0.9]],
    sfx: [[0.0, 'whoosh_gust', -11], [0.3, 'impact_doon', -9], [0.4, 'comic_boyon', -11], [0.9, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.3, text: 'ズザザーッ!!', x: 540, y: 1320, rot: -6, color: YEL, size: 88, dur: 0.9 },
      { t: 0.85, text: 'うわぁ〜!', x: 800, y: 560, rot: 8, color: '#ffffff', size: 70, dur: 0.8 },
      { t: 2.2, text: '…ツルツル♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const u = crash(lt, s, 0.3);
      if (lt > 1.6) { u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); u.face({ lid: 0.45, brow: 0.6, look: [0.1, 0.1], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.3, 'comic_boyon', -12]],
    stamps: [{ t: 2.3, text: '10倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdZ(s, s.hero, 'R', facePt(s, 0.32, -0.62, 0.42));
      u.arm('L', lt > 2.3 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.3 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 2) normal: 2 m/s
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#e2463c'], show: [], hud: ['雑巾がけ', '秒速2m'],
    cam: { p0: [0.6, 1.5, 5.0], p1: [0.6, 1.45, 4.7], l0: [0.4, 0.8, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふつう[秒速2m]', y: 450, size: 88, border: CY, sub: '雑巾がけの速さ（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.6; return lt > t0 ? [{ t: t0, text: '小走りくらい', x: 540, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { const u = zpose(s, s.hero, -0.9 + 0.35 * lt, 0.3, 0.75); u.face({ lid: 0.2, brow: 0.4, look: [0, 0.3], mouth: 'smile' }); } },
  // 3) hallway 50 m: normal 25 s vs you 2.5 s
  { sc: 'st', say: ['rouka'], pre: 0.12, pal: ['#d8f0c8', '#f6fff0', '#3fae4a'], show: [], hud: ['廊下50m', '2.5秒'], hero2: true,
    cam: { p0: [0.0, 1.7, 6.4], p1: [0.0, 1.65, 6.0], l0: [0.0, 0.8, 0] },
    lines: [[1.0, 2.2]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_gust', -12], [2.2, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '廊下50mが[2.5秒]', y: 450, size: 84, border: CY, sub: '学校の廊下50m（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.rouka + 1.2; return lt > t0 ? [{ t: t0, text: 'ふつう 25秒', x: 290, y: 1450, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 2.5秒', x: 770, y: 1450, h: 92, bg: YEL }] : []; },
    act(lt, s) { const v = zpose(s, s.hero2, -1.4 + 0.25 * lt, -1.0, Math.PI / 2, 1.0, 'zk2'); v.face({ lid: 0.4, brow: -0.5, look: [0.3, 0.3], mouth: 'flat' });
      const e = k(lt, 0.9, 1.4); const u = zpose(s, s.hero, -3.6 + 3.1 * Math.sin(Math.PI / 2 * e), 0.6, Math.PI / 2 - 0.5);
      u.face(e < 1 ? { lid: 0, brow: 0.8, look: [0, 0.3], mouth: 'o', open: 0.6 } : GRIN); } },
  // 4) 72 km/h: speeding on a normal road
  { sc: 'st', say: ['ihan'], pre: 0.12, pal: ['#ffd0d0', '#fff2f2', '#e2463c'], show: [], hud: ['時速', '72km'], hero2: true,
    cam: { p0: [0.1, 1.8, 6.8], p1: [0.1, 1.75, 6.4], l0: [0.1, 0.95, 0] },
    lines: [[0.2, 1.6]], shake: [[0.3, 0.03, 1.2]],
    sfx: [[0.3, 'text_pa', -10], [0.5, 'whoosh_swing', -13], [1.9, 'comic_tsukkomi', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '時速[72km]', y: 450, size: 92, border: RED, sub: '秒速20m×3.6（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.ihan + 1.7; return lt > t0 ? [{ t: t0, text: '一般道の法定速度 60km/h', x: 540, y: 1460, h: 80, bg: YEL }] : []; },
    stamps: [{ t: 1.9, text: 'ピピーッ!', x: 800, y: 1060, rot: 8, color: RED, size: 70, dur: 1.0 }],
    act(lt, s) { const u = zpose(s, s.hero, -0.75 + 0.03 * Math.sin(lt * 30), 0.3, 0.55); u.face({ lid: 0, brow: 0.9, look: [0, 0.3], mouth: 'o', open: 0.7 });
      const v = heroAt(s, 1.05, 0, -0.3, -0.5, s.hero2); const on = lt > 1.8;
      v.arm('R', on ? 2.5 : 0.4, 0.4, 0.2); v.hand('R', 'pa'); v.arm('L', 0.4, 0.4, 0.2); v.hand('L', 'pa');
      v.face(on ? { lid: 0, brow: 1, look: [-0.6, -0.2], mouth: 'o', open: 0.8 } : { lid: 0.2, brow: 0.3, look: [-0.6, -0.2], mouth: 'flat' }); } },
  // 5) whole house in 12 s
  { sc: 'st', say: ['ie'], pre: 0.12, pal: ['#ffe8c8', '#fff8ee', '#f08a24'], show: ['desk'], hud: ['家じゅう', '12秒'],
    cam: { p0: [0.2, 1.7, 5.6], p1: [0.2, 1.65, 5.2], l0: [0.2, 1.1, 0] },
    lines: [[0.2, 1.4]],
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_slide', -13], [1.6, 'sparkle', -12], [2.2, 'end_kira', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '家じゅう[12秒]', y: 450, size: 88, border: CY, sub: '床70㎡・雑巾の幅30cm（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.ie + 1.4; return lt > t0 ? [{ t: t0, text: 'ふつうは約2分', x: 540, y: 1460, h: 88, bg: YEL }] : []; },
    stamps: [{ t: 1.6, text: 'ピカーン!', x: 300, y: 1080, rot: -8, color: YEL, size: 72, dur: 1.2 }],
    act(lt, s) { const d = s.P.desk; d.position.set(1.2, 0, -1.4); d.rotation.y = -0.3;
      if (lt < 1.4) { const e = k(lt, 0, 1.4); const u = zpose(s, s.hero, -2.4 + 3.2 * Math.sin(e * Math.PI * 2) * 0.7, 0.4 - 0.6 * Math.cos(e * Math.PI * 2), Math.PI / 2 * Math.cos(e * Math.PI * 2)); u.face({ lid: 0, brow: 0.8, look: [0, 0.3], mouth: 'o', open: 0.6 }); }
      else { const u = heroAt(s, -0.35, 0, 0.4, 0.2); holdZ(s, s.hero, 'R', facePt(s, 0.32, -0.62, 0.42)); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face(GRIN); } } },
  // 6) gym in 3 min 20 s (normal 33 min)
  { sc: 'st', say: ['taiiku'], pre: 0.12, pal: ['#f3d9a8', '#e8c48a', '#b07a3a'], show: [], hud: ['体育館', '3分20秒'], hudColor: YEL, hero2: true,
    cam: { p0: [0.0, 4.2, 11.5], p1: [0.0, 4.0, 10.8], l0: [0.0, 0.6, 0] },
    lines: [[0.4, 3.0]],
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_gust', -13], [1.8, 'whoosh_gust', -14], [2.8, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '体育館[3分20秒]', y: 450, size: 82, border: CY, sub: '40m×30m・幅30cmで往復（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.taiiku + 2.4; return lt > t0 ? [{ t: t0, text: 'ふつう 33分 → 10分の1', x: 540, y: 1470, h: 88, bg: YEL }] : []; },
    act(lt, s) { const ph = lt * 2.2; const dir = Math.cos(ph) > 0 ? 1 : -1; const x = 3.0 * Math.sin(ph), z = -2.5 + ((lt * 0.9) % 4.5);
      const u = zpose(s, s.hero, x, z, dir > 0 ? Math.PI / 2 : -Math.PI / 2); u.face({ lid: 0, brow: 0.8, look: [0, 0.3], mouth: 'smile' });
      const v = heroAt(s, -0.2, 0, 3.2, 0.0, s.hero2); v.arm('L', 1.3, 0.3, 1.8); v.arm('R', 1.3, 0.3, 1.8); v.hand('L', 'pa'); v.hand('R', 'pa'); v.head.rotation.y = 0.5 * Math.sin(ph);
      v.face({ lid: 0, brow: -1, browY: 1, look: [0.6 * Math.sin(ph), -0.2], mouth: 'o', open: 0.9 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdZ(s, s.hero, 'R', facePt(s, 0.35, -0.8, 0.4)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) can't stop for 100 m (replay of the cold open)
  { sc: 'st', say: ['tomaru'], pre: 0.12, pal: HOOK, show: [], hud: ['止まるまで', '100m'], hudColor: RED, hero2: true,
    cam: { p0: [0.8, 2.5, 10.8], p1: [0.8, 2.4, 10.2], l0: [0.8, 1.2, 0] },
    shake: [[1.1, 0.06, 0.5]], lines: [[0.6, 1.6]],
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_gust', -12], [1.1, 'impact_doon', -10], [1.25, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '止まるまで[100m]', y: 450, size: 84, border: RED, sub: 'ぬれた床・摩擦係数0.2（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.tomaru + 2.0; return lt > t0 ? [{ t: t0, text: '廊下2本ぶん すべる', x: 540, y: 1460, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.1, text: 'ドカッ!', x: 760, y: 1000, rot: 8, color: RED, size: 72, dur: 0.8 }],
    act(lt, s) { crash(lt, s, 1.1, false); } },
  // 9) wind 20 m/s on the face
  { sc: 'st', say: ['kaze'], pre: 0.12, pal: ['#c9e8ff', '#eef7ff', '#3f8fd8'], show: [], hud: ['顔に', '風速20m'], hudColor: RED,
    cam: { p0: [1.1, 0.95, 4.8], p1: [1.1, 0.92, 4.5], l0: [0.25, 0.9, 0.5] },
    lines: [[0.2, 3.4]], shake: [[0.3, 0.02, 3.0]],
    sfx: [[0.1, 'amb_wind', -12], [0.3, 'text_pa', -10], [2.0, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '顔に[風速20m]', y: 450, size: 88, border: RED, sub: '台風＝最大風速17.2m/s以上（気象庁）' }] : []; },
    stamps: [{ t: 1.2, text: 'ビュオォォ', x: 760, y: 1250, rot: -6, color: '#ffffff', size: 70, dur: 2.0 }],
    act(lt, s) { const u = zpose(s, s.hero, -0.3, 0.3, 0.6); const w = Math.sin(lt * 40); u.head.rotation.x = -1.15;
      u.head.scale.set(1.08 + 0.02 * w, 0.95, 1); u.face({ lid: 0.85, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.5 + 0.3 * w }); } },
  // 10) the cloth heats up like a hair dryer, dry in 2 min
  { sc: 'st', say: ['atsui'], pre: 0.12, pal: ['#ffd9a8', '#fff4e4', '#e2463c'], show: [], hud: ['雑巾', '1000W'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.2], p1: [0.1, 1.55, 4.8], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_surprise', -12], [2.8, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '雑巾[約1000W]', y: 450, size: 88, border: RED, sub: '押す力50N×秒速20m（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.atsui + 1.2, t1 = this.lt.atsui + 2.6; const r = [];
      if (lt > t0) r.push({ t: t0, text: 'ドライヤーなみ', x: 300, y: 1330, h: 84, bg: YEL });
      if (lt > t1) r.push({ t: t1, text: '水50gが2分でカラカラ', x: 640, y: 1460, h: 84, bg: '#ffffff' }); return r; },
    stamps: [{ t: 1.2, text: 'アチッ!', x: 820, y: 1060, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.35, 0, 0.4, 0.25); const hot = lt > 1.1;
      const p = hot ? facePt(s, 0.42 + 0.03 * Math.sin(lt * 25), -0.5, 0.5) : facePt(s, 0.32, -0.62, 0.42); holdZ(s, s.hero, 'R', p);
      const st = s.P.steam; st.visible = true; st.position.copy(p).add(V(0.02, 0.05, 0.03));
      st.userData.p.forEach((q, i) => { const a = ((lt * 0.8 + i * 0.2) % 1); q.position.set(0.06 * Math.sin(i * 2 + lt * 3), 0.1 + 0.6 * a, 0); q.scale.setScalar((0.09 + 0.03 * (i % 2)) * (0.5 + a) * (hot ? 1 : 0.4)); });
      u.arm('L', hot ? 1.4 : 0.4, 0.4, hot ? 1.2 : 0.2); u.hand('L', 'pa');
      u.face(hot ? { lid: 0.6, brow: -1, browY: 1, look: [0.5, -0.2], mouth: 'o', open: 0.8 } : { lid: 0.2, brow: 0.4, look: [0.5, -0.2], mouth: 'smile' }); } },
  // 11) good news / bad news
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#c9f0c0', '#f2fff0', '#3fae4a'], show: [], hud: ['1分で', '140kcal'], hudColor: RED,
    cam: { p0: [0.1, 1.7, 5.6], p1: [0.1, 1.65, 5.2], l0: [0.1, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'end_kira', -13], [2.4, 'comic_eat', -11], [3.6, 'comic_stupid', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.1; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：大掃除が一瞬', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：2分でご飯1杯ぶん腹ペコ', x: 540, y: 595, h: 76, bg: RED, fg: '#ffffff' }); return r; },
    note: '空気抵抗込み1分140kcal・ご飯1杯234kcal（試算）',
    act(lt, s) { const u = heroAt(s, 0.0, 0, 0.5, 0.2);
      if (lt < 2.1) { holdZ(s, s.hero, 'R', facePt(s, 0.32, -0.62, 0.42)); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face(GRIN); }
      else { const p = facePt(s, 0.18, -0.55, 0.42); u.reach('R', p); u.hand('R', 'pa'); const b = s.P.gohan; b.visible = true; b.position.copy(p).add(V(0, 0.02, 0.04));
        u.arm('L', 0.6, 0.4, 1.0); u.hand('L', 'gu'); u.head.scale.set(1.12 + 0.04 * Math.sin(lt * 14), 0.97, 1.08);
        u.face({ lid: 0.6, brow: -1, browY: 1, look: [0.3, -0.3], mouth: 'flat' }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'やりたい', x: 310, y: 1020, h: 104, bg: CY }, { t: t0 + 0.2, text: 'こわい', x: 770, y: 1020, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1497, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdZ(s, s.hero, 'R', facePt(s, 0.32, -0.65, 0.42));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.hero.scale.setScalar(1); s.hero.rotation.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[雑巾がけ]が', '一発で[10倍]速くなったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['雑巾がけ', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
