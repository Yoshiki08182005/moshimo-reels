// ep115_straw2x (pop / arm A2 食べる・飲む量が倍々): もしもストローで ひと口ごとに2倍吸えたら？
// 型は sp_geppu2x / ep113。台本・数字・小道具は自作。
// 前提（試算）: 1口目 15mL（仮定）、ひと口ごとに2倍 → n口目 15×2^(n-1) mL
//   5口目 240mL＝コップ1杯 / 7口目 0.96L / 15口目 246L＞お風呂1杯（約200L・仮定）
//   26口目 503m³＞学校のプール 25m×13m×深さ1.2m＝390m³（仮定）/ 38口目 206万m³＝東京ドーム（容積124万m³・東京ドーム公式）の約1.7杯
//   限界: 口の中を真空にしても、水を押し上げるのは大気圧 101,325Pa → 流速 √(2P/ρ)＝14.2m/s（まさつ無視）
//   ストロー内径6mm（仮定）→ 毎秒0.40L → プール390m³は約11日 / ジュース1L 100円（仮定）→ 3,900万円
//   飲み水の目安 1日1.2L（厚生労働省「健康のため水を飲もう」）
import { run, THREE, V, clamp, ease, lerp } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep115_straw2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const Y = V(0, 1, 0);
const HOOK = ['#7fd8ff', '#eefaff', '#ff7aa8'];
const WATER = new THREE.MeshStandardMaterial({ color: '#3fb0ff', transparent: true, opacity: 0.85, roughness: 0.2 });
const JUICE = new THREE.MeshStandardMaterial({ color: '#ff9a2a', transparent: true, opacity: 0.92, roughness: 0.3 });
const GLASS = new THREE.MeshStandardMaterial({ color: '#d8f2ff', transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false });
const RING = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false });
const baseBox = (w, h, d, m) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return new THREE.Mesh(g, m); };
const baseCyl = (r0, r1, h, m) => { const g = new THREE.CylinderGeometry(r0, r1, h, 28); g.translate(0, h / 2, 0); return new THREE.Mesh(g, m); };

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1, 14), M('#ff5f9a', 0.4)); m.castShadow = true; reg('straw', m); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 9; i++) { const m = sph(0.03, M('#3fb0ff', 0.2), 0, 0, 0, g); g.userData.items.push(m); } reg('drops', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 8, 40), RING); m.rotation.x = Math.PI / 2; g.add(m); g.userData.items.push(m); } reg('swirl', g); }
  { const g = G(); g.add(baseCyl(0.1, 0.085, 0.26, GLASS)); const j = baseCyl(0.092, 0.08, 0.22, JUICE); j.position.y = 0.01; g.add(j); g.userData.juice = j; reg('glass', g); }
  { const g = G(); const W = 1.9, D = 1.5, H = 0.5;
    rbox(W + 0.2, 0.06, D + 0.2, 0.02, '#bfe6ff', 0, 0.03, 0, g);
    for (const [x, z, w, d] of [[0, -D / 2 - 0.05, W + 0.2, 0.1], [0, D / 2 + 0.05, W + 0.2, 0.1], [-W / 2 - 0.05, 0, 0.1, D], [W / 2 + 0.05, 0, 0.1, D]]) rbox(w, H, d, 0.03, '#ffffff', x, H / 2, z, g);
    for (let i = -3; i <= 3; i++) rbox(W - 0.1, 0.012, 0.03, 0.005, '#2f6bd8', 0, 0.065, i * 0.2, g);
    const w = baseBox(W, 0.4, D, WATER); w.position.y = 0.06; g.add(w); g.userData.water = w;
    const fl = G(); g.add(fl); const t = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 12, 28), M('#ff7aa8', 0.4)); t.rotation.x = Math.PI / 2; fl.add(t); g.userData.float = fl;
    reg('pool', g); }
  { const g = G(); rbox(1.3, 0.55, 0.8, 0.12, '#ffffff', 0, 0.3, 0, g); const w = baseBox(1.1, 0.4, 0.6, WATER); w.position.y = 0.1; g.add(w); g.userData.water = w;
    for (const x of [-0.5, 0.5]) for (const z of [-0.3, 0.3]) sph(0.06, '#e8c690', x, 0.03, z, g); reg('bath', g); }
  { const g = G(); rbox(3.2, 0.04, 2.2, 0.02, '#5bc77a', 0, 0.02, 0, g); const d = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#f2f4f8', transparent: true, opacity: 0.55, roughness: 0.3, depthWrite: false })); d.scale.set(1.2, 0.55, 0.9); g.add(d);
    const w = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), WATER); w.scale.set(1.15, 0.5, 0.86); w.position.y = 0.04; g.add(w); g.userData.water = w;
    const ring = cyl(1.21, 1.21, 0.08, '#c9ced8', 0, 0.06, 0, g); ring.scale.set(1, 1, 0.75); reg('dome', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 3; i++) { const a = G(); cyl(0.05, 0.05, 0.35, basic2('#ff5a4f'), 0, 0.3, 0, a); const c = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 18), basic2('#ff5a4f')); c.rotation.x = Math.PI; c.position.y = 0.05; a.add(c); g.add(a); g.userData.items.push(a); } reg('arrows', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 24; i++) { const c = cyl(0.11, 0.11, 0.035, M('#ffc533', 0.3), 0, 0, 0, g); g.userData.items.push(c); } reg('coins', g); }
  { const g = G(); rbox(0.9, 1.9, 0.12, 0.04, '#4a8ff0', 0, 0.95, 0, g); sph(0.05, '#ffd23a', 0.32, 0.95, 0.08, g); rbox(0.36, 0.36, 0.03, 0.06, '#ffffff', 0, 1.5, 0.07, g);
    sph(0.06, '#4a8ff0', -0.08, 1.58, 0.09, g); rbox(0.08, 0.14, 0.02, 0.03, '#4a8ff0', -0.08, 1.44, 0.09, g); sph(0.06, '#ff5a4f', 0.08, 1.58, 0.09, g); rbox(0.1, 0.14, 0.02, 0.03, '#ff5a4f', 0.08, 1.44, 0.09, g); reg('door', g); }
}
function basic2(c) { return new THREE.MeshBasicMaterial({ color: c, toneMapped: false }); }

function heroAt(s, x = 0, y = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
function h2At(s, x = 0, y = 0, z = 0, ry = 0) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); return w.userData; }
function mouthW(w) { w.updateMatrixWorld(true); return w.userData.head.localToWorld(V(0, -0.2, 0.44)); }
function strawAB(s, a, b) { const m = s.P.straw; m.visible = true; const d = b.clone().sub(a), L = Math.max(0.05, d.length()); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(Y, d.normalize()); m.scale.set(1, L, 1); }
// water drops travelling up the straw (from b = tip to a = mouth)
function dropsAB(s, a, b, lt, sp = 2.5) { const g = s.P.drops; g.visible = true; g.userData.items.forEach((m, i) => { const f = (lt * sp + i / 9) % 1; m.position.copy(b).lerp(a, f); m.scale.setScalar(0.03 * (0.8 + 0.3 * Math.sin(i))); }); }
function swirlAt(s, p, lt, r = 0.5) { const g = s.P.swirl; g.visible = true; g.position.copy(p); g.userData.items.forEach((m, i) => { const f = 1 - ((lt * 1.6 + i / 3) % 1); m.scale.setScalar(0.05 + r * f); m.position.y = 0.01; }); }
// sip pose: the straw goes from the mouth to a point; the right hand holds the straw
function sip(s, u, tip, puff = 0) {
  const a = mouthW(s.hero); strawAB(s, a, tip); u.reach('R', a.clone().lerp(tip, Math.min(0.5, 0.22 / Math.max(0.2, a.distanceTo(tip))))); u.hand('R', 'gu');
  u.head.scale.set(1 + 0.12 * puff, 1, 1 + 0.05 * puff); return a;
}
// hold the glass in the left hand in front of the chest and sip from it
function glassSip(s, u, fill = 1, side = 'L') {
  const w = s.hero; w.updateMatrixWorld(true); const g = s.P.glass; g.visible = true;
  const p = w.localToWorld(V(side === 'L' ? -0.12 : 0.12, 0.72, 0.42)); g.position.copy(p); g.rotation.set(0, 0, 0);
  const j = g.userData.juice; j.visible = fill > 0.02; j.scale.set(1, Math.max(0.02, fill), 1);
  u.reach(side, p.clone().add(V(side === 'L' ? -0.1 : 0.1, 0.12, 0))); u.hand(side, 'gu');
  return sip(s, u, p.clone().add(V(0, 0.05, 0)));
}
const lvl = (m, v) => { m.scale.y = Math.max(0.02, v); m.visible = v > 0.01; };

// cold open / pool payoff: one sip -> the pool drains, the friend on a float gets stuck at the straw tip. then turn: "…ごちそうさま♪"
const PX = 0.4, PZ = -1.35, tSuck = 0.28;
const coldOpen = (lt, s, t0 = 0, turnAt = 1.3) => {
  const ph = lt - t0, pool = s.P.pool; pool.visible = true; pool.position.set(PX, 0, PZ);
  const L = 1 - ease(k(ph, tSuck, tSuck + 0.6)); lvl(pool.userData.water, L);
  const top = 0.06 + 0.4 * L, tip = V(PX - 0.45, top + 0.02, PZ + 0.25);
  const turn = ease(k(lt, turnAt, turnAt + 0.45));
  const u = heroAt(s, -0.42, 0, 0.45, lerp(0.75, 0.15, turn));
  const sucking = ph > tSuck && ph < tSuck + 0.75;
  u.body.rotation.x = sucking ? -0.12 : 0;
  // friend on the float: drifts, then is pulled to the straw tip and sticks there
  const v = h2At(s, 0, 0, 0, -0.6), fl = pool.userData.float, pull = ease(k(ph, tSuck + 0.1, tSuck + 0.55));
  const home = V(PX + 0.45, top - 0.62, PZ - 0.1), at = V(tip.x + 0.25, Math.max(top, 0.06) - 0.5 + pull * 0.25, tip.z - 0.1);
  s.hero2.position.copy(home).lerp(at, pull); s.hero2.rotation.set(0, -0.6, -0.9 * pull);
  fl.position.set(s.hero2.position.x - PX, s.hero2.position.y + 0.62, s.hero2.position.z - PZ); fl.rotation.set(0, 0, -0.9 * pull);
  if (pull > 0.05) { v.arm('L', 2.8, 0.7, 0.2); v.arm('R', 2.8, 0.7, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.5, 0.3], mouth: 'o', open: 1 }); }
  else { v.arm('L', 0.6, 0.9, 0.3); v.arm('R', 0.6, 0.9, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.6, brow: 0.5, look: [0, 0.4], mouth: 'smile' }); }
  if (turn < 0.05) {
    const a = sip(s, u, tip, sucking ? 1 : 0); if (sucking) { dropsAB(s, a, tip, lt, 4); swirlAt(s, tip.clone().setY(top), lt, 0.7); }
    u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
    u.face(sucking ? { lid: 0.7, brow: 0.9, look: [0.5, -0.3], mouth: 'o', open: 0.2 } : { lid: 0.3, brow: 0.6, look: [0.6, -0.3], mouth: 'flat' });
  } else {
    const a = mouthW(s.hero); u.reach('R', a.clone().add(V(0.12, -0.22, 0.1))); u.hand('R', 'gu'); strawAB(s, a, a.clone().add(V(0.15, -0.5, 0.15)));
    u.arm('L', 0.4, 0.3, 1.8); u.hand('L', 'pa'); u.head.scale.set(1.06, 1, 1.02);
  }
  return { u, turn };
};

const plan = [
  // 0) cold open (flash-forward of #5): one sip drains the pool, the friend sticks to the straw -> push in: "…ごちそうさま♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.0, 2.4, 7.0], p1: [-0.25, 1.45, 3.1], l0: [0.0, 0.65, -0.4], l1: [-0.39, 1.33, 0.45], hold: 1.3, dur: 1.3 },
    shake: [[0.3, 0.07, 0.6]], lines: [[0.28, 0.8]],
    sfx: [[0.05, 'whoosh_slide', -14], [0.28, 'impact_doon', -9], [0.3, 'whoosh_gust', -9], [0.7, 'comic_fall', -12], [1.5, 'whoosh_swing', -14], [2.1, 'sparkle', -10]],
    stamps: [{ t: 0.3, text: 'ズゴゴゴ!!', x: 600, y: 860, rot: 8, color: YEL, size: 104, dur: 0.95 },
      { t: 0.75, text: 'ちゅぽん!', x: 790, y: 560, rot: -8, color: '#ffffff', size: 70, dur: 0.6 },
      { t: 2.1, text: '…ごちそうさま♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 62, dur: 0.85 }],
    act(lt, s) { const { u, turn } = coldOpen(lt, s);
      if (turn > 0.05) u.face(lt > 1.95 ? { lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.4, 0.2], mouth: 'o', open: 0.3 });
      if (turn > 0.5) u.head.rotation.z = 0.12 * ease(k(lt, 1.95, 2.25)); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffb3cf', '#fff0f6', '#35d0ff'], show: [],
    cam: { p0: [0.1, 1.45, 4.6], p1: [0.1, 1.4, 4.3], l0: [0.1, 1.2, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.3, text: '2倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 76, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.3); glassSip(s, u, 0.9);
      u.face(lt > 2.2 ? { lid: 0, brow: 0.8, look: [0.3, 0], mouth: 'o', open: 0.3 } : { lid: 0.4, brow: 0.6, look: [0.3, -0.2], mouth: 'flat' }); } },
  // 2) first sip: 15 mL
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#9be7c4', '#ecfbf3', '#ffd23a'], show: ['desk'], hud: ['1口目', '15mL'], hudColor: YEL,
    cam: { p0: [0.1, 1.5, 4.5], p1: [0.1, 1.48, 4.25], l0: [0.1, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_pico', -13], [2.5, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1口目 [15mL]', y: 440, size: 84, border: CY, sub: 'ふつうのひと口（仮定）' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: 'ちゅー', x: 540, y: 1500, h: 96, bg: CY }] : []; },
    act(lt, s) { const u = heroAt(s, 0.0, 0, 0.2, 0.25); glassSip(s, u, 0.9 - 0.06 * k(lt, 1.0, 2.0)); u.head.scale.set(1 + 0.05 * Math.sin(Math.PI * k(lt, 1.0, 2.0)), 1, 1);
      u.face({ lid: 0.55, brow: 0.5, look: [0.2, -0.2], mouth: 'flat' }); } },
  // 3) 5th sip: a whole glass in one go
  { sc: 'st', say: ['c5'], pre: 0.12, pal: ['#ffd98a', '#fff8e6', '#ff7aa8'], show: [], hero2: true, hud: ['5口目', '240mL'], hudColor: YEL,
    cam: { p0: [0, 1.5, 5.0], p1: [0, 1.48, 4.75], l0: [0, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_gust', -12], [1.4, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'コップ[1杯] ひと口', y: 440, size: 78, border: YEL, sub: '15mL×2⁴＝240mL（試算）' }] : []; },
    tags(lt) { const t0 = 1.5; return lt > t0 ? [{ t: t0, text: 'ふつう 15mL', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 240mL', x: 790, y: 1500, h: 100, bg: CY }] : []; },
    stamps: [{ t: 0.9, text: 'ズズッ', x: 300, y: 1050, rot: -8, color: '#ffffff', size: 70, dur: 0.7 }],
    act(lt, s) { const u = heroAt(s, -0.62, 0, 0.1, 0.35); const f = 1 - ease(k(lt, 0.8, 1.2)); glassSip(s, u, f);
      if (lt > 0.8 && lt < 1.2) { const g = s.P.glass.position; dropsAB(s, mouthW(s.hero), g.clone().add(V(0, 0.05, 0)), lt, 5); }
      u.head.scale.set(1 + 0.12 * Math.sin(Math.PI * k(lt, 0.8, 1.6)), 1, 1);
      u.face(lt > 1.3 ? { lid: 0.2, brow: 0.8, look: [0.5, 0], mouth: 'flat' } : { lid: 0.6, brow: 0.6, look: [0.2, -0.3], mouth: 'flat' });
      const v = h2At(s, 0.7, 0, 0, -0.35); v.arm('L', 0.6, 0.6, 1.4); v.arm('R', 0.6, 0.6, 1.4); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face(lt > 1.0 ? { lid: 0, brow: -1, browY: 1, look: [-0.5, 0], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.4, look: [-0.5, 0], mouth: 'smile' }); } },
  // 4) 15th sip: a whole bath
  { sc: 'st', say: ['bath'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#ffd23a'], show: [], hud: ['15口目', '246L'], hudColor: YEL,
    cam: { p0: [-0.05, 1.95, 6.4], p1: [-0.05, 1.9, 6.1], l0: [-0.05, 0.9, -0.2] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'whoosh_gust', -10], [2.2, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'お風呂[1杯] ごくん', y: 440, size: 76, border: YEL, sub: '15mL×2¹⁴＝246L（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: 'お風呂 約200L', x: 540, y: 1500, h: 96, bg: CY }] : []; },
    act(lt, s) { const b = s.P.bath; b.visible = true; b.position.set(0.4, 0, -0.95); b.rotation.y = -0.2; const L = 1 - ease(k(lt, 1.1, 1.9)); lvl(b.userData.water, L);
      const u = heroAt(s, -0.4, 0, 0.4, 0.75), tip = V(0.15, 0.1 + 0.4 * L + 0.02, -0.8), su = lt > 1.1 && lt < 1.95;
      const a = sip(s, u, tip, su ? 1 : 0); if (su) { dropsAB(s, a, tip, lt, 4); swirlAt(s, tip.clone().setY(0.1 + 0.4 * L + 0.01), lt, 0.35); }
      u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0.1, brow: 0.8, look: [0.3, 0.1], mouth: 'smile' } : { lid: 0.6, brow: 0.8, look: [0.5, -0.4], mouth: 'flat' }); } },
  // 5) 26th sip: the school pool (cold-open payoff)
  { sc: 'st', say: ['pool'], pre: 0.12, pal: HOOK, show: [], hero2: true, hud: ['26口目', '503m³'], hudColor: YEL,
    cam: { p0: [0.0, 2.4, 7.0], p1: [0.0, 2.38, 6.7], l0: [0.0, 0.65, -0.4] },
    shake: [[1.32, 0.06, 0.5]], lines: [[1.3, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [1.3, 'whoosh_gust', -9], [1.32, 'impact_doon', -10], [1.8, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'プール[1杯] ひと口', y: 440, size: 76, border: YEL, sub: '25m×13m×1.2m＝390m³（仮定・試算）' }] : []; },
    stamps: [{ t: 1.35, text: 'ズゴゴゴ!!', x: 600, y: 860, rot: 8, color: YEL, size: 90, dur: 0.8 }],
    act(lt, s) { coldOpen(lt, s, 1.05, 99); } },
  // 6) 38th sip: Tokyo Dome
  { sc: 'st', say: ['dome'], pre: 0.12, pal: ['#7fc8ff', '#e6f3ff', '#ffd23a'], show: [], hud: ['38口目', '206万m³'], hudColor: YEL,
    cam: { p0: [0.0, 2.2, 6.6], p1: [0.0, 2.18, 6.3], l0: [0.0, 0.85, -0.8] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_gust', -10], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '東京ドーム [1.7杯]', y: 440, size: 78, border: YEL, sub: '容積124万m³（東京ドーム公式）・試算' }] : []; },
    tags(lt) { const t0 = 2.5; return lt > t0 ? [{ t: t0, text: '飲みほした', x: 540, y: 1500, h: 104, bg: CY }] : []; },
    act(lt, s) { const d = s.P.dome; d.visible = true; d.position.set(0.45, 0, -2.0); d.scale.setScalar(0.75); const L = 1 - ease(k(lt, 0.9, 2.4)); lvl(d.userData.water, L * 0.5);
      d.userData.water.scale.x = 1.15; d.userData.water.scale.z = 0.86;
      const u = heroAt(s, -0.4, 0, 0.45, 0.6), tip = V(0.45, 0.75 * 0.55 * Math.max(0.3, L) + 0.05, -2.0), su = lt > 0.9 && lt < 2.45;
      const a = sip(s, u, tip, su ? 1 : 0); if (su) dropsAB(s, a, tip, lt, 4);
      u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
      u.face(lt > 2.5 ? { lid: 0.5, brow: 0.6, look: [0.2, 0], mouth: 'smile' } : { lid: 0.6, brow: 0.9, look: [0.6, -0.2], mouth: 'flat' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); glassSip(s, u, 0.6); s.P.straw.visible = false; u.arm('R', 1.2, 0.3, 1.5); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) the air-pressure limit: 14 m/s at most
  { sc: 'st', say: ['limit'], pre: 0.12, pal: ['#ff9b7a', '#fff0ea', '#2f6bd8'], show: [], hud: ['吸える速さ', '秒速14m'], hudColor: RED,
    cam: { p0: [-0.05, 1.95, 6.4], p1: [-0.05, 1.92, 6.15], l0: [-0.05, 0.9, -0.2] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_boyon', -13], [3.4, 'text_pa', -11], [4.2, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '秒速[14m]が限界', y: 440, size: 80, border: RED, sub: '大気圧で押し上げる最大の速さ（試算）' }] : []; },
    tags(lt) { const t0 = 3.3; return lt > t0 ? [{ t: t0, text: '空気が押す力 1気圧', x: 540, y: 1500, h: 96, bg: RED, fg: '#ffffff' }] : []; },
    note: 'まさつは無視・√(2×101325Pa÷水の密度)',
    act(lt, s) { const b = s.P.bath; b.visible = true; b.position.set(0.4, 0, -0.95); b.rotation.y = -0.2; lvl(b.userData.water, 0.9);
      const ar = s.P.arrows; ar.visible = lt > 3.0; ar.userData.items.forEach((a, i) => { a.position.set(0.1 + i * 0.32, 0.62 + 0.12 * Math.abs(Math.sin(lt * 5 + i)), -1.0 + (i - 1) * 0.12); });
      const u = heroAt(s, -0.4, 0, 0.4, 0.75), tip = V(0.15, 0.48, -0.8); u.body.rotation.x = -0.15 - 0.05 * Math.sin(lt * 9);
      const a = sip(s, u, tip, 1); dropsAB(s, a, tip, lt, 0.8); u.arm('L', 0.5, 0.8, 0.4); u.hand('L', 'gu');
      u.face(lt > 4.0 ? { lid: 0, brow: -1, browY: 1, look: [0.3, 0.2], mouth: 'o', open: 0.6 } : { lid: 0.85, brow: 1, look: [0.4, -0.3], mouth: 'flat' }); } },
  // 9) the pool takes 11 days + 39 million yen of juice
  { sc: 'st', say: ['slow', 'money'], pre: 0.12, pal: ['#c9b8ff', '#f3efff', '#ffd23a'], show: ['clock'], hud: ['プール1杯', '11日'], hudColor: RED,
    cam: { p0: [0.0, 2.4, 7.0], p1: [0.0, 2.38, 6.7], l0: [0.0, 0.65, -0.4] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'countdown_tick', -15, 1.2], [3.2, 'coin_toss', -12]],
    cards(lt) { const m = this.lt.money; return lt > m ? [{ t: m, text: 'お代 [3900万円]', y: 440, size: 80, border: RED, sub: 'ジュース1L 100円（仮定・試算）' }]
      : lt > 0.3 ? [{ t: 0.3, text: '飲みきるまで [11日]', y: 440, size: 78, border: RED, sub: '毎秒0.4L（内径6mm・仮定）' }] : []; },
    act(lt, s) { const m = this.lt.money, pool = s.P.pool; pool.visible = true; pool.position.set(PX, 0, PZ); lvl(pool.userData.water, 0.85); pool.userData.float.visible = false;
      const c = s.P.clock; c.visible = lt < m; c.position.set(1.2, 1.75, -1.3); c.userData.mh.rotation.z = -lt * 20; c.userData.hh.rotation.z = -lt * 1.7;
      const cs = s.P.coins; cs.visible = lt > m; const n = Math.floor(24 * ease(k(lt, m, m + 1.2))); cs.userData.items.forEach((o, i) => { o.visible = i < n; o.position.set(-0.15 + (i % 3) * 0.24 - 1.3, 0.02 + Math.floor(i / 3) * 0.04, 0.9 + (i % 3) * 0.05); });
      const u = heroAt(s, -0.42, 0, 0.45, 0.75), tip = V(PX - 0.45, 0.06 + 0.34 + 0.02, PZ + 0.25); const a = sip(s, u, tip, 0.5); dropsAB(s, a, tip, lt, 0.6);
      u.arm('L', 0.3, 0.4, 0.2); u.hand('L', 'pa');
      u.face(lt > m + 0.6 ? { lid: 0, brow: -1, browY: 1, look: [-0.4, -0.3], mouth: 'o', open: 0.8 } : { lid: 0.8, brow: -0.6, look: [0.5, -0.2], mouth: 'flat' }); } },
  // 10) 7th sip = 1 L in one sip: the toilet
  { sc: 'st', say: ['toilet'], pre: 0.12, pal: ['#9be7c4', '#ecfbf3', '#4a8ff0'], show: [], hero2: true, hud: ['7口目', '1L'], hudColor: RED,
    cam: { p0: [0.1, 1.5, 5.2], p1: [0.1, 1.48, 4.95], l0: [0.1, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'whoosh_slide', -12], [2.6, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ひと口 [約1L]', y: 440, size: 82, border: RED, sub: '15mL×2⁶＝0.96L（試算）' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: '1日の飲み水 1.2L', x: 540, y: 1500, h: 92, bg: RED, fg: '#ffffff' }] : []; },
    note: '飲み水の目安（厚生労働省）',
    stamps: [{ t: 2.5, text: 'もれる〜!', x: 330, y: 1080, rot: -8, color: YEL, size: 78, dur: 0.9 }],
    act(lt, s) { const d = s.P.door; d.visible = true; d.position.set(-0.85, 0, -1.0); d.rotation.y = 0.3;
      const run = ease(k(lt, 1.5, 3.2)), u = heroAt(s, lerp(-0.1, -0.55, run), 0.04 * Math.abs(Math.sin(lt * 14)) * (run > 0 && run < 1 ? 1 : 0), lerp(0.2, -0.2, run), lerp(0.2, -2.3, ease(k(lt, 1.4, 1.7))));
      if (lt < 1.4) { glassSip(s, u, 1 - k(lt, 0.4, 1.0)); u.face({ lid: 0.6, brow: 0.6, look: [0.2, -0.2], mouth: 'flat' }); }
      else { u.arm('L', 1.2 * Math.sin(lt * 14), 0.2, 1.4); u.arm('R', -1.2 * Math.sin(lt * 14), 0.2, 1.4); u.hand('L', 'gu'); u.hand('R', 'gu'); u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.7 }); }
      const v = h2At(s, 0.95, 0, 0.1, -0.4); v.arm('L', 0.4, 0.4, 1.6); v.arm('R', 2.2, 0.3, 0.4); v.hand('L', 'pa'); v.hand('R', 'choki');
      v.face(lt > 1.6 ? { lid: 0.7, brow: 0.3, look: [-0.5, 0], mouth: 'smile' } : { lid: 0.3, brow: 0.4, look: [-0.5, 0], mouth: 'smile' }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.5, 4.8], p1: [0.05, 1.5, 4.6], l0: [0.05, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1400, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1500, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0, 0.3); glassSip(s, u, 0.8); s.P.straw.visible = true;
      u.face({ lid: 0.35, brow: 0.5, look: [0.1, 0.2], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['straw', 'drops', 'swirl', 'glass', 'pool', 'bath', 'dome', 'arrows', 'coins', 'door'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); for (const am of u.arms) am.hand.scale.setScalar(1); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].scale.setScalar(1); s.P[n].rotation.set(0, 0, 0); }
  const pl = s.P.pool; if (pl) { pl.userData.float.visible = true; pl.userData.float.position.set(0, 0, 0); pl.userData.float.rotation.set(0, 0, 0); }
  s.hero.scale.setScalar(1); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしもストローで', 'ひと口ごとに[2倍]吸えたら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['ストロー', '×2ずつ'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
