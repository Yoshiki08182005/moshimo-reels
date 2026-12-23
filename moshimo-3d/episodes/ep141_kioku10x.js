// ep141_kioku10x (pop / arm B 体の能力が一発で10倍): もしも記憶力が一発で10倍になったら？
// 型は sp_geppu2x / ep140。台本・数字・小道具は自作。
// 前提（試算）: 記憶できる量も覚える速さも10倍（仮定）
//   1回で覚えられる数字 約7けた（ミラー 1956 の目安）→ 70けた（円周率70けた）/ 買い物 7品 → 70品
//   テスト勉強10時間（仮定）→ 1時間 / 人が知っている顔 約5,000人（ヨーク大学 Jenkins ら 2018）→ 5万人（市の要件 人口5万人以上：地方自治法）
//   脳は基礎代謝の約20%（二次情報）、基礎代謝 1,570kcal/日（厚労省 食事摂取基準 30〜49歳男性）→ 314kcal、10倍で+2,826kcal ÷ おにぎり180kcal（仮定）≒ 16個
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep141_kioku10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#c8d8ff', '#f2f6ff', '#4f6fd8'];
const WH = M('#ffffff', 0.85), DK = M('#23262e', 0.4), GR = M('#9aa3ad', 0.4), RD = M('#e2463c', 0.5), SCR = basic('#9fd8ff');
const PI70 = '3141592653589793238462643383279502884197169399375105820974944592307816';

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('cart', (() => { const g = G(); rbox(0.62, 0.36, 0.42, 0.04, RD, 0, 0.62, 0, g); rbox(0.56, 0.05, 0.38, 0.02, WH, 0, 0.82, 0, g);
    cyl(0.015, 0.015, 0.5, GR, 0.34, 0.62, 0, g).rotation.z = 0.3; rbox(0.04, 0.04, 0.46, 0.02, DK, 0.42, 0.86, 0, g);
    for (const [x, z] of [[-0.26, 0.17], [0.26, 0.17], [-0.26, -0.17], [0.26, -0.17]]) { cyl(0.012, 0.012, 0.42, GR, x, 0.24, z, g); const w = cyl(0.05, 0.05, 0.03, DK, x, 0.05, z, g); w.rotation.x = Math.PI / 2; }
    return g; })());
  reg('tv', (() => { const g = G(); rbox(1.5, 0.9, 0.08, 0.04, DK, 0, 0, 0, g); rbox(1.38, 0.78, 0.02, 0.02, SCR, 0, 0, 0.045, g); cyl(0.04, 0.04, 0.5, GR, 0, -0.65, -0.05, g); rbox(0.5, 0.04, 0.3, 0.02, GR, 0, -0.9, -0.05, g); return g; })());
  { const g = G(); g.userData.items = []; const cs = ['#ffd23a', '#7bd88f', '#ff7a6b', '#5aa9ff', '#c79bff'];
    for (let i = 0; i < 9; i++) { const it = sph(0.07, M(cs[i % 5], 0.5), 0, 0, 0, g); g.userData.items.push(it); } reg('goods', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 3; i++) { const it = sph(0.06, basic('#ffffff'), 0, 0, 0, g); g.userData.items.push(it); } reg('spark', g); }
}
const PROPS = ['cart', 'tv', 'goods', 'spark', 'books', 'desk', 'board', 'clock', 'onigiri', 'crowd'];
const ITEMS = ['books', 'onigiri', 'crowd', 'goods', 'spark'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1, w = s.hero) { w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); w.scale.setScalar(sc); return w.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
// little sparkles around the head (small objects only, no full-screen flashing)
function sparkle(s, lt, w = s.hero) { const g = s.P.spark; g.visible = true; g.position.set(0, 0, 0);
  g.userData.items.forEach((d, i) => { const a = lt * 2.5 + i * 2.1; d.position.copy(facePt(s, 0.62 * Math.cos(a), 0.25 + 0.12 * Math.sin(a * 1.3), 0.25, w)); d.scale.setScalar(0.06 * (0.6 + 0.4 * Math.sin(lt * 9 + i))); }); }
function stack(s, x, z) { const b = s.P.books; b.visible = true; b.position.set(x, 0, z); b.rotation.set(0, 0, 0); return b; }
// books spiral up and get sucked into the head. e = 0..1 progress
function suck(s, e, w = s.hero) { const b = s.P.books; const tgt = facePt(s, 0, 0.32, 0.05, w); const n = b.userData.items.length;
  b.userData.items.forEach((it, i) => { const d = (n - 1 - i) / n * 0.55; const u = clamp((e - d) / 0.45); if (u <= 0) return; if (u >= 1) { it.visible = false; return; }
    const h0 = it.userData.h0; const st = V(b.position.x + h0.x, h0.y, b.position.z + h0.z); 
    const p = st.clone().lerp(tgt, ease(u)).sub(b.position); const a = u * 7 + i;
    it.position.set(p.x + 0.35 * (1 - u) * Math.cos(a), p.y + 0.7 * Math.sin(Math.PI * u), p.z + 0.35 * (1 - u) * Math.sin(a));
    it.rotation.set(u * 6 + i, u * 4, u * 5); it.scale.copy(it.userData.s0).multiplyScalar(1 - 0.85 * u); }); }

// cold open (replayed in "test"): the whole book tower gets sucked into his head, the friend spins away
function study(lt, s, t0, ret = true) {
  const on = lt >= t0, e = k(lt, t0, t0 + 1.3), e2 = k(lt, t0 + 0.1, t0 + 1.2);
  const u = heroAt(s, -0.5, 0, 0.5, 0.3); stack(s, 0.35, 0.05); suck(s, e);
  const w = s.hero2; w.visible = true; w.position.set(0.95 + 3.2 * e2 * e2, 2.2 * Math.sin(Math.PI * 0.5 * e2), -0.1 - 0.4 * e2); w.rotation.set(0, -0.4 + 9 * e2 * e2, -1.2 * e2);
  const v = w.userData; v.arm('L', 2.6, 0.6, 0.3); v.arm('R', on ? 2.6 : 0.4, 0.6, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
  v.face(on ? { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 } : { lid: 0.2, brow: 0.3, look: [-0.6, 0], mouth: 'smile' });
  if (!on) { u.reach('R', V(0.12, 1.25, 0.25)); u.hand('R', 'pa'); u.arm('L', 0.3, 0.3, 0.2); u.hand('L', 'pa'); u.face({ lid: 0.3, brow: 0.3, look: [0.5, 0.2], mouth: 'o', open: 0.3 }); }
  else if (lt < t0 + 1.4) { u.arm('L', 2.8, 0.5, 0.2); u.arm('R', 2.8, 0.5, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.z = 0.03 * Math.sin(lt * 40);
    u.face({ lid: 0, brow: -0.6, browY: 1, look: [0, 0.4], mouth: 'o', open: 0.9 }); u.head.scale.setScalar(1 + 0.06 * Math.sin(Math.PI * e)); }
  else { sparkle(s, lt); u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.arm('R', 0.3, 0.3, 0.2); u.hand('R', 'pa'); u.face({ lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'smile' }); }
  return u;
}
const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.1, 1.9, 7.2], p1: [-0.5, 1.45, 3.6], l0: [0.1, 1.2, 0], l1: [-0.56, 1.38, 0.5], hold: 1.5, dur: 2.2 },
    shake: [[0.25, 0.07, 0.6]], lines: [[0.25, 0.9]],
    sfx: [[0.0, 'text_tin', -14], [0.22, 'impact_doon', -9], [0.3, 'whoosh_gust', -11], [0.9, 'comic_fall', -13], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: '丸暗記!!', x: 740, y: 560, rot: 8, color: RED, size: 96, dur: 0.9 },
      { t: 0.7, text: 'ズォォォ', x: 320, y: 1350, rot: -6, color: '#ffffff', size: 62, dur: 0.8 },
      { t: 2.2, text: '…ぜんぶ覚えた♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 60, dur: 0.8 }],
    act(lt, s) { const u = study(lt, s, 0.25); if (lt > 1.6) { s.hero.rotation.y = 0.15; u.head.rotation.z = 0.12 * ease(k(lt, 2.0, 2.4)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffe27a', '#fff8de', '#ff9a2f'], show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.6, 'comic_boyon', -12]],
    stamps: [{ t: 2.6, text: '10倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); u.reach('R', facePt(s, 0.36, 0.18, 0.2)); u.hand('R', 'choki'); u.arm('L', lt > 2.6 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      if (lt > 2.6) sparkle(s, lt);
      u.face(lt > 2.6 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.5 } : { lid: 0.3, brow: 0.4, look: [0.4, 0.4], mouth: 'flat' }); } },
  // 2) first: 7 digits
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#c8f0c0', '#f2fff0', '#3fae4a'], show: ['board'], hud: ['1回で', '7けた'],
    cam: { p0: [0.1, 1.7, 5.0], p1: [0.1, 1.65, 4.7], l0: [0.1, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'text_tin', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1回で[7けた]', y: 450, size: 90, border: CY, sub: 'ふつうの人の目安（ミラー 1956）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.4; return lt > t0 ? [{ t: t0, text: '8246193', x: 540, y: 700, h: 96, bg: '#ffffff' }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.arm('L', 0.5, 0.4, 0.3); u.hand('L', 'pa'); u.reach('R', facePt(s, 0.3, 0.3, 0.1)); u.hand('R', 'pa');
      u.face({ lid: 0.3, brow: 0.6, look: [0.1, 0.5], mouth: 'flat' }); } },
  // 3) 70 digits of pi
  { sc: 'st', say: ['b70'], pre: 0.12, pal: ['#ffd0e0', '#fff2f6', '#e2467c'], show: ['board'], hud: ['10倍', '70けた'], hero2: true,
    cam: { p0: [0.05, 1.7, 5.9], p1: [0.05, 1.65, 5.5], l0: [0.05, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'whoosh_slide', -13], [2.6, 'end_kira', -12], [3.2, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[70けた]', y: 450, size: 96, border: CY, sub: '7けた×10（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.b70 + 1.5; const L = ['3.' + PI70.slice(1, 24), PI70.slice(24, 47), PI70.slice(47, 70)]; const r = []; L.forEach((text, i) => { const t = t0 + i * 0.35; if (lt > t) r.push({ t, text, x: 540, y: 620 + i * 80, h: 64, bg: '#ffffff' }); }); return r; },
    stamps: [{ t: 3.2, text: 'スラスラ〜', x: 800, y: 1120, rot: 8, color: '#e2467c', size: 62, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.68, 0, 0.35, 0.35); u.arm('L', 1.6, 0.6, 0.8); u.hand('L', 'choki'); u.arm('R', 0.4, 0.4, 0.3); u.hand('R', 'pa'); sparkle(s, lt);
      u.face({ lid: 0.5, brow: 0.6, look: [0.3, 0], mouth: 'o', open: 0.4 + 0.2 * Math.sin(lt * 14) });
      const v = heroAt(s, 0.72, 0, 0.1, -0.35, 1, s.hero2); v.arm('L', 2.4, 0.7, 0.4); v.arm('R', 2.4, 0.7, 0.4); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face(lt > 3.0 ? { lid: 0, brow: -1, browY: 1, look: [-0.5, 0], mouth: 'o', open: 0.8 } : { lid: 0.2, brow: 0.4, look: [-0.4, 0.2], mouth: 'o', open: 0.3 }); } },
  // 4) shopping: 70 items, no memo
  { sc: 'st', say: ['shop'], pre: 0.12, pal: ['#ffe9b0', '#fffaf0', '#ff9a2f'], show: [], hud: ['買い物', '70品'],
    cam: { p0: [0.1, 1.7, 5.4], p1: [0.1, 1.65, 5.1], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'text_tin', -14], [1.2, 'text_tin', -14], [1.6, 'text_tin', -14], [2.2, 'end_tirin', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[70品]まで暗記', y: 450, size: 86, border: CY, sub: 'ふつう7品くらい（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.shop + 1.6; return lt > t0 ? [{ t: t0, text: 'メモ：なし', x: 760, y: 1450, h: 90, bg: YEL }] : []; },
    act(lt, s) { const x = -0.2 + 0.25 * Math.sin(lt * 0.8); const u = heroAt(s, x - 0.35, 0.03 * Math.abs(Math.sin(lt * 6)), 0.4, 0.5);
      const c = s.P.cart; c.visible = true; c.position.set(x + 0.35, 0, 0.55); c.rotation.set(0, 0.5, 0);
      u.reach('R', V(x + 0.15, 0.95, 0.75)); u.reach('L', V(x + 0.12, 0.95, 0.4)); u.hand('R', 'gu'); u.hand('L', 'gu');
      const g = s.P.goods; g.visible = true; g.position.set(0, 0, 0); g.userData.items.forEach((d, i) => { const ff = k(lt, 0.4 + i * 0.17, 0.8 + i * 0.17);
        d.position.set(x + 0.35 + 0.8 * (1 - ff) + ((i % 3) - 1) * 0.15, 0.95 + 0.8 * Math.sin(Math.PI * ff) + (1 - ff) * 0.6, 0.55 + (Math.floor(i / 3) - 1) * 0.1); d.visible = lt > 0.4 + i * 0.17; });
      u.face({ lid: 0.4, brow: 0.6, look: [0.4, 0], mouth: 'smile' }); } },
  // 5) test study 10h -> 1h (replay of the cold open)
  { sc: 'st', say: ['test'], pre: 0.12, pal: HOOK, show: [], hud: ['テスト勉強', '1時間'], hudColor: YEL, hero2: true,
    cam: { p0: [0.1, 1.9, 7.2], p1: [0.1, 1.85, 6.8], l0: [0.1, 1.2, 0] },
    shake: [[1.6, 0.06, 0.5]], lines: [[1.6, 0.7]],
    sfx: [[0.3, 'text_pa', -10], [1.55, 'impact_doon', -11], [1.65, 'whoosh_gust', -12], [2.4, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '10時間→[1時間]', y: 450, size: 86, border: CY, sub: '覚える速さも10倍と仮定（試算）' }] : []; },
    stamps: [{ t: 1.6, text: '丸暗記!', x: 800, y: 1000, rot: 8, color: RED, size: 74, dur: 0.9 }],
    act(lt, s) { study(lt, s, 1.6); } },
  // 6) faces: 50,000 people
  { sc: 'st', say: ['face'], pre: 0.12, pal: ['#c0d8ff', '#eef4ff', '#2c6fd8'], show: ['crowd'], hud: ['覚える顔', '5万人'],
    cam: { p0: [0.1, 1.75, 5.6], p1: [0.1, 1.7, 5.2], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.8, 'text_tin', -13], [2.2, 'text_tin', -13], [2.6, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '顔を[5万人]', y: 450, size: 88, border: CY, sub: 'ふつう約5,000人×10（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.face + 1.8; return lt > t0 ? [{ t: t0, text: '名前も全部', x: 270, y: 1130, h: 84, bg: '#ffffff' }, { t: t0 + 0.4, text: '＝市ひとつ分', x: 790, y: 1130, h: 90, bg: YEL }] : []; },
    note: '人が知る顔 約5,000（ヨーク大学 2018）',
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.9, 0.0); const c = s.P.crowd; c.position.z = -0.2;
      c.userData.items.forEach((p, i) => { p.position.y = 0.05 * Math.abs(Math.sin(lt * 5 + i)); });
      u.arm('L', 2.9, 0.4, 0.2 + 0.4 * Math.sin(lt * 10)); u.hand('L', 'pa'); u.arm('R', 0.4, 0.4, 0.3); u.hand('R', 'pa'); sparkle(s, lt);
      u.face({ lid: 0.3, brow: 0.5, look: [0, 0], mouth: 'smile', open: 0.5 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]], sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ギクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa'); u.arm('R', 1.2, 0.8, 1.6); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) brain fuel: +16 onigiri a day
  { sc: 'st', say: ['fuel'], pre: 0.12, pal: ['#ffc0a8', '#fff0ea', '#e2463c'], show: ['desk', 'onigiri'], hud: ['脳の燃料', '+16個/日'], hudColor: RED,
    cam: { p0: [0.1, 1.7, 5.4], p1: [0.1, 1.65, 5.0], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.2, 'comic_boyon', -12], [3.2, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'おにぎり[16個]/日', y: 450, size: 80, border: RED, sub: '脳 約314kcal×10倍・1個180kcal（試算）' }] : []; },
    note: '基礎代謝1,570kcal（厚労省・30〜49歳男性）',
    stamps: [{ t: 2.4, text: 'モグモグ…', x: 800, y: 1100, rot: 8, color: RED, size: 62, dur: 1.4 }],
    act(lt, s) { const u = heroAt(s, -0.15, 0, 0.75, 0.1); const d = s.P.desk; d.position.set(0.1, 0, 0.1); const o = s.P.onigiri; o.position.set(0.1, 0.77, 0.1);
      const n = Math.floor(k(lt, 0.5, 2.2) * o.userData.items.length); o.userData.items.forEach((it, i) => { it.visible = i < n; });
      const p = facePt(s, 0.02, -0.22, 0.4); const og = o.userData.items[0]; if (lt > 2.2) { og.visible = true; og.position.copy(p.clone().sub(o.position)); u.reach('R', p.clone().add(V(0.08, -0.08, 0.05))); u.hand('R', 'gu'); }
      else { u.arm('R', 0.4, 0.4, 0.3); u.hand('R', 'pa'); }
      u.arm('L', 1.0, 0.5, 1.2); u.hand('L', 'pa');
      u.face(lt > 2.2 ? { lid: 0.3, brow: -0.7, browY: 1, look: [0, 0], mouth: 'o', open: 0.4 + 0.3 * Math.abs(Math.sin(lt * 8)) } : { lid: 0, brow: -0.8, browY: 1, look: [0.3, -0.3], mouth: 'o', open: 0.6 }); } },
  // 9) embarrassing memories, 10 years back
  { sc: 'st', say: ['iya'], pre: 0.12, pal: ['#3a4a8a', '#5a6aa8', '#ffd23a'], show: [], hud: ['いやな記憶', '10年'], hudColor: RED, hero2: true, dim: 0.8,
    cam: { p0: [0.05, 1.7, 6.0], p1: [0.05, 1.65, 5.6], l0: [0.05, 1.45, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_shock2', -13], [2.0, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[10年前]の失敗まで', y: 450, size: 80, border: RED, sub: '忘れる速さも1/10と仮定（試算）' }] : []; },
    stamps: [{ t: 1.2, text: 'うわぁぁ', x: 300, y: 1080, rot: -8, color: '#ffffff', size: 66, dur: 1.4 }, { t: 2.0, text: 'まだ言う!?', x: 800, y: 1120, rot: 8, color: YEL, size: 60, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.68, 0, 0.35, 0.35); u.reach('L', facePt(s, -0.44, -0.18, 0.2)); u.reach('R', facePt(s, 0.44, -0.18, 0.2)); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.body.rotation.z = 0.04 * Math.sin(lt * 12); u.face({ lid: 0.85, brow: -1, browY: 1, look: [0, -0.3], mouth: 'o', open: 0.5 });
      const v = heroAt(s, 0.72, 0.03 * Math.abs(Math.sin(lt * 8)), 0.1, -0.4, 1, s.hero2); v.arm('L', 1.6, 0.6, 0.2); v.hand('L', 'choki'); v.arm('R', 0.8, 0.4, 1.4); v.hand('R', 'gu');
      v.face(lt > 1.8 ? { lid: 0.1, brow: 1, look: [-0.5, 0], mouth: 'o', open: 0.6 } : { lid: 0.5, brow: 0.6, look: [-0.5, 0], mouth: 'smile', open: 0.6 }); } },
  // 10) movies: every line memorised
  { sc: 'st', say: ['neta'], pre: 0.12, pal: ['#d8c8ff', '#f6f2ff', '#7a4fd8'], show: [], hud: ['映画', '2回目'], hudColor: RED, hero2: true,
    cam: { p0: [0.05, 1.7, 6.0], p1: [0.05, 1.65, 5.6], l0: [0.05, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.0, 'comic_pico', -12], [2.8, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[セリフ全部]覚えてる', y: 450, size: 76, border: RED, sub: '1回見ただけで（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.neta + 1.8; return lt > t0 ? [{ t: t0, text: '「次、こう言うよ」', x: 540, y: 1460, h: 92, bg: YEL }] : []; },
    act(lt, s) { const t = s.P.tv; t.visible = true; t.position.set(0, 1.9, -1.4);
      const u = heroAt(s, -0.68, 0, 0.35, 0.35); u.arm('L', 0.3, 0.3, 0.2); u.hand('L', 'pa'); u.arm('R', lt > 1.8 ? 1.8 : 0.3, 0.5, 0.6); u.hand('R', lt > 1.8 ? 'choki' : 'pa');
      u.face({ lid: 0.6, brow: 0, look: [0.4, 0.3], mouth: 'flat' });
      const v = heroAt(s, 0.72, 0, 0.1, -0.4, 1, s.hero2); v.arm('L', 0.6, 0.5, 1.4); v.arm('R', 0.6, 0.5, 1.4); v.hand('L', 'gu'); v.hand('R', 'gu');
      v.face(lt > 2.6 ? { lid: 0.2, brow: 1, look: [-0.5, 0], mouth: 'o', open: 0.6 } : { lid: 0, brow: -0.4, look: [0, 0.4], mouth: 'o', open: 0.4 }); } },
  // 11) good news / bad news
  { sc: 'st', say: ['news'], pre: 0.12, pal: ['#b8eedd', '#eefcf6', '#2fae7a'], show: ['board'], hud: ['いい／悪い', 'ニュース'], hero2: true,
    cam: { p0: [0.05, 1.7, 5.9], p1: [0.05, 1.65, 5.5], l0: [0.05, 1.45, 0] },
    sfx: [[0.3, 'end_tirin', -12], [2.6, 'comic_shock2', -12], [3.6, 'text_pa', -12]],
    tags(lt) { const a = this.lt.news + 0.3, b = this.lt.news + 2.6; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：勉強1/10', x: 540, y: 470, h: 90, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：お説教も一字一句', x: 540, y: 590, h: 84, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 3.0, text: 'ガミガミ', x: 800, y: 1100, rot: 8, color: RED, size: 64, dur: 1.4 }],
    act(lt, s) { const bad = lt > ((this && this.lt && this.lt.news) || 0.12) + 2.6; const u = heroAt(s, -0.68, 0, 0.35, 0.35);
      if (!bad) { u.arm('L', 2.8, 0.4, 0.2); u.hand('L', 'pa'); u.arm('R', 2.8, 0.4, 0.2); u.hand('R', 'pa'); u.face({ lid: 0.4, brow: 0.6, look: [0, 0.2], mouth: 'smile', open: 0.6 }); }
      else { u.arm('L', 0.2, 0.2, 0.2); u.arm('R', 0.2, 0.2, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.x = 0.2; u.face({ lid: 0.6, brow: -1, browY: 1, look: [0.3, -0.2], mouth: 'flat' }); }
      const v = heroAt(s, 0.72, 0, 0.1, -0.4, 1, s.hero2);
      if (bad) { v.arm('L', 1.9, 0.5, 0.3 + 0.3 * Math.sin(lt * 12)); v.hand('L', 'choki'); v.arm('R', 0.8, 0.5, 1.4); v.hand('R', 'gu'); v.face({ lid: 0, brow: 1, look: [-0.5, 0], mouth: 'o', open: 0.4 + 0.3 * Math.abs(Math.sin(lt * 10)) }); }
      else { v.arm('L', 0.4, 0.4, 0.3); v.arm('R', 0.4, 0.4, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.3, brow: 0.3, look: [-0.5, 0], mouth: 'smile' }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); sparkle(s, lt);
      u.reach('R', facePt(s, 0.36, 0.18, 0.2)); u.hand('R', 'choki');
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'pa'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); u.shades(false); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  for (const n of ITEMS) if (s.P[n]) s.P[n].userData.items.forEach(d => { const h = d.userData.h0 || (d.userData.h0 = d.position.clone()); const hr = d.userData.r0 || (d.userData.r0 = d.rotation.clone()); const hs = d.userData.s0 || (d.userData.s0 = d.scale.clone());
    d.visible = true; d.position.copy(h); d.rotation.copy(hr); d.scale.copy(hs); });
  for (const n of sh.show || []) if (s.P[n]) s.P[n].visible = true;
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[記憶力]が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['記憶力', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
