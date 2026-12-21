// ep137_fukubukuro100x (pop / arm C 身近な物が一発で巨大化): もしも福袋が一発で100倍になったら？
// 型は sp_geppu2x / ep135。台本・数字・小道具は自作。
// 前提（試算）: ふつうの福袋 幅40×高さ50×まち15cm・中身3kg・1万円（すべて仮定）
//   高さ×100＝50m（1階3m で約16階）、体積×100万＝3万m³（一軒家300m³で100軒）、中身×100万＝3,000t（10tトラック300台、ゾウ6tで500頭）
//   1万円×100万個＝100億円 / 中身の6割が食べ物＝1,800t ÷ 家族4人1日3kg ＝ 約1,640年
//   1個30秒で中身を確認 ×100万個＝3,000万秒＝347日
import { run, THREE, V, clamp, ease, canvasTex } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep137_fukubukuro100x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const YAX = new THREE.Vector3(0, 1, 0);
const rnd = (i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
const HOOK = ['#ffe08a', '#fff7dc', '#d8283c'];
const BAG = M('#d8283c', 0.5), GOLD = M('#f2c14e', 0.3), ROPE = M('#fff4d6', 0.6), WIN = M('#bfe6ff', 0.3), WALL = M('#f0e6d6', 0.7), ROOF = M('#c8553d', 0.6);
const GC = ['#ff5a4f', '#ffd23a', '#35d0ff', '#ff7ad9', '#6be36b', '#ffffff', '#ff9a3c', '#8a6bff'];
const SKIN = '#ffd3ad';
const FUKU = canvasTex(256, 256, (c) => { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(128, 128, 120, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#f2c14e'; c.lineWidth = 12; c.stroke(); c.fillStyle = '#c81e32'; c.font = 'bold 170px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('福', 128, 138); });

// lucky bag: bottom at origin, height 1 (+Y)
function fbag() { const g = G();
  rbox(0.8, 1.0, 0.3, 0.04, BAG, 0, 0.5, 0, g); rbox(0.82, 0.1, 0.32, 0.02, GOLD, 0, 0.9, 0, g);
  for (const z of [0.153, -0.153]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshStandardMaterial({ map: FUKU, roughness: 0.6, transparent: true }));
    f.position.set(0, 0.47, z); if (z < 0) f.rotation.y = Math.PI; g.add(f); }
  for (const z of [0.07, -0.07]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 8, 20, Math.PI), ROPE); t.position.set(0, 0.99, z); t.castShadow = true; g.add(t); }
  return g; }
function good(i) { const g = G(); const c = GC[i % GC.length]; const t = i % 3;
  if (t === 0) { rbox(0.2, 0.14, 0.14, 0.02, c, 0, 0, 0, g); rbox(0.205, 0.03, 0.145, 0.01, GC[(i + 3) % GC.length], 0, 0, 0, g); }
  else if (t === 1) { cyl(0.065, 0.065, 0.16, c, 0, 0, 0, g); cyl(0.067, 0.067, 0.03, '#e6e6ea', 0, 0.07, 0, g); }
  else sph(0.09, c, 0, 0, 0, g);
  return g; }
function stick(m, a, b) { const d = b.clone().sub(a); const l = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(YAX, d.normalize()); m.scale.set(1, l, 1); m.visible = true; }
function truck(c) { const g = G();
  rbox(1.5, 0.7, 0.6, 0.05, '#f4f4f6', -0.15, 0.55, 0, g); rbox(0.45, 0.5, 0.58, 0.08, c, 0.85, 0.45, 0, g); rbox(0.06, 0.22, 0.5, 0.03, '#cfeeff', 1.08, 0.55, 0, g);
  for (const [x, z] of [[-0.6, 0.3], [0.1, 0.3], [0.8, 0.3], [-0.6, -0.3], [0.1, -0.3], [0.8, -0.3]]) { const w = cyl(0.12, 0.12, 0.08, '#23262f', x, 0.12, z, g); w.rotation.x = Math.PI / 2; }
  return g; }
function house(fl, w = 1.6) { const g = G(); const h = fl * 0.85;
  rbox(w, h, 1.3, 0.05, WALL, 0, h / 2, 0, g);
  for (let f = 0; f < fl; f++) for (const c of [-1, 1]) rbox(0.36, 0.4, 0.04, 0.04, WIN, c * w * 0.25, 0.45 + f * 0.85, 0.66, g);
  const r = cyl(0, w * 0.78, 0.6, ROOF, 0, h + 0.3, 0, g); r.rotation.y = Math.PI / 4; r.scale.z = 0.85; return g; }
function tower(fl) { const g = G(); const h = fl * 0.85, w = 2.2;
  rbox(w, h, 1.4, 0.05, '#cfd8e6', 0, h / 2, 0, g);
  for (let f = 0; f < fl; f++) for (const c of [-1.5, -0.5, 0.5, 1.5]) rbox(0.36, 0.45, 0.04, 0.04, WIN, c * 0.48, 0.45 + f * 0.85, 0.71, g);
  return g; }
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  reg('small', fbag()); reg('giant', fbag()); reg('small2', fbag());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 40; i++) { const o = good(i); g.add(o); g.userData.items.push(o); } reg('goods', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 45; i++) { const o = good(i + 5); const a = rnd(i) * Math.PI * 2, r = Math.sqrt(rnd(i + 30)); const y = 0.75 * (1 - r) * rnd(i + 60) + 0.08;
      o.position.set(Math.cos(a) * r * 1.3, y, Math.sin(a) * r * 0.7); o.rotation.set(i, i * 2, i * 0.5); g.add(o); g.userData.items.push(o); } reg('heap', g); }
  reg('tower', tower(16));
  { const g = G(); ['#35a0ff', '#6be36b', '#ff7ad9', '#ffd23a', '#ff9a3c'].forEach((c, i) => { const o = truck(c); o.position.set(0, 0, -i * 1.0); g.add(o); }); g.userData.items = g.children.slice(); reg('trucks', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.3; const h = house(1 + (i % 2), 1.1); h.position.set(Math.cos(a) * 3.0, 0, Math.sin(a) * 1.6 - 1.0); h.rotation.y = -a + Math.PI / 2; h.scale.setScalar(0.5); g.add(h); g.userData.items.push(h); } reg('town', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 6; i++) { const b = G(); rbox(0.34, 0.16, 0.008, 0.01, '#5fae6b', 0, 0, 0, b); rbox(0.3, 0.12, 0.004, 0.008, '#cfe9c8', 0, 0, 0.005, b); g.add(b); g.userData.items.push(b); } reg('bills', g); }
  { const g = G(); rbox(0.7, 0.8, 0.05, 0.02, '#ffffff', 0, 0, 0, g); rbox(0.7, 0.16, 0.06, 0.02, RED, 0, 0.34, 0, g); g.userData.items = [];
    for (let i = 0; i < 4; i++) { const p = G(); p.position.set(0, 0.26, 0.035 + i * 0.004); const pg = rbox(0.66, 0.6, 0.006, 0.004, '#ffffff', 0, -0.3, 0, p);
      for (let j = 0; j < 3; j++) rbox(0.5, 0.03, 0.002, 0.001, '#9aa1ad', 0, -0.15 - j * 0.14, 0.004, p); g.add(p); g.userData.items.push(p); } reg('cal', g); }
}
const PROPS = ['small', 'giant', 'small2', 'goods', 'heap', 'tower', 'trucks', 'town', 'bills', 'cal'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
// hold a bag by its handles: hand position p is the top of the handle
function holdBag(s, w, side, p, name = 'small', sc = 0.4, ry = 0) { const u = w.userData; u.reach(side, p); u.hand(side, 'gu');
  const d = s.P[name]; d.visible = true; d.scale.setScalar(sc); d.position.copy(p).add(V(0, -1.15 * sc, 0)); d.rotation.set(0, w.rotation.y + ry, 0); return d; }
// goods shooting out of a mouth (o) along dir, falling to the floor
function pour(s, lt, t0, o, dir, sp = 5, sc = 1, n = 40) { if (lt < t0) return; const g = s.P.goods; g.visible = true; const t = lt - t0;
  g.userData.items.forEach((it, i) => { if (i >= n) { it.visible = false; return; } const td = t - 0.03 * i * rnd(i + 3); if (td < 0) { it.visible = false; return; }
    const v = dir.clone().multiplyScalar(sp * (0.55 + 0.6 * rnd(i))).add(V((rnd(i + 7) - 0.5) * sp * 0.5, (rnd(i + 8) - 0.2) * sp * 0.45, (rnd(i + 9) - 0.5) * sp * 0.5));
    const gy = 6; const fl = 0.09 * sc; const a = 0.5 * gy, b = v.y, c0 = o.y - fl; const tl = (b + Math.sqrt(b * b + 4 * a * c0)) / (2 * a); const tt = Math.min(td, tl);
    it.position.set(o.x + v.x * tt, Math.max(fl, o.y + v.y * tt - a * tt * tt), o.z + v.z * tt); const sp2 = Math.min(td, tl) * 6; it.rotation.set(sp2 + i, sp2 * 0.7 + i * 2, sp2 * 0.4); it.scale.setScalar(sc); it.visible = true; }); }

// cold-open event (replayed in "goodbad"): giant bag lying on its side; hero tears it open -> goods blast out -> friend flies away
const GX = -0.45, GS = 1.5;
const MOUTH = V(GX + GS * 1.0, GS * 0.4, 0), MDIR = V(0.75, 1, 0.1).normalize();
function blast(lt, s, t0) {
  const u = heroAt(s, -1.3, 0, 0.75, 0.5); const on = lt >= t0;
  const g = s.P.giant; g.visible = true; const kick = on ? 1 + 0.07 * Math.exp(-(lt - t0) * 6) * Math.cos((lt - t0) * 30) : 1;
  g.scale.set(GS, GS * kick, GS * kick); g.position.set(GX, 0.4 * GS + 0.01, 0); g.rotation.set(0, 0, -Math.PI / 2);
  pour(s, lt, t0, MOUTH.clone(), MDIR, 6.0, 1.8);
  const pull = ease(k(lt, t0 - 0.3, t0));
  const hp = V(GX + 0.2 - 0.15 * pull, GS * 0.8 + 0.03, 0.2);
  u.reach('L', hp.clone().add(V(-0.08, 0, 0))); u.reach('R', hp.clone().add(V(0.1, -0.03, 0.03))); u.hand('L', 'gu'); u.hand('R', 'gu');
  const w = s.hero2; w.visible = true; const v = w.userData; const ft = lt - (t0 + 0.12);
  if (ft < 0) { w.position.set(1.7, 0, 0.4); w.rotation.set(0, -0.6, 0); v.arm('L', 0.3, 0.3, 0.2); v.arm('R', 1.3, 0.4, 0.6); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.2, brow: 0.5, look: [-0.6, -0.2], mouth: 'smile' }); }
  else { w.position.set(1.7 + 3 * ft, 10 * ft - 3 * ft * ft, 0.4 - 1.5 * ft); w.rotation.set(0, -0.6, -5 * ft); w.visible = ft < 1.0;
    v.arm('L', 2.7, 0.8, 0.2); v.arm('R', 2.7, 0.8, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 }); }
  if (!on) { u.body.rotation.x = -0.1 * pull; u.face({ lid: 0.1, brow: 0.6, look: [0.6, 0.2], mouth: 'smile' }); }
  else if (lt - t0 < 1.3) { u.arm('L', 2.5, 0.8, 0.3); u.arm('R', 2.5, 0.8, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.7, 0.3], mouth: 'o', open: 1 }); u.head.rotation.x = -0.1; }
  return u;
}

const plan = [
  // 0) cold open
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.2, 2.7, 11.8], p1: [-0.95, 1.45, 4.1], l0: [0.2, 1.7, 0], l1: [-1.3, 1.4, 0.75], hold: 1.5, dur: 2.2 },
    shake: [[0.25, 0.08, 0.6]], lines: [[0.25, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -14], [0.22, 'impact_doon', -9], [0.3, 'collapse', -12], [0.4, 'whoosh_gust', -10], [0.55, 'comic_surprise', -12], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: 'ドドドドッ!!', x: 600, y: 560, rot: -6, color: YEL, size: 92, dur: 0.9 },
      { t: 0.55, text: 'うわ〜', x: 840, y: 330, rot: 8, color: '#ffffff', size: 64, dur: 0.9 },
      { t: 2.2, text: '…あたり？', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const u = blast(lt, s, 0.25);
      if (lt > 1.55) { const p = facePt(s, 0.32, -0.45, 0.45); const it = s.P.goods.userData.items[2]; it.position.copy(p).add(V(0.02, 0.1, 0.03)); it.scale.setScalar(1.3); it.rotation.set(0.2, 0.3, 0);
        u.reach('R', p); u.hand('R', 'gu'); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa'); u.head.rotation.x = 0; u.head.rotation.z = -0.12;
        u.face({ lid: 0.55, brow: 0.6, look: [0.1, 0], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: HOOK, show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.35, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [2.6, 'comic_boyon', -12]],
    stamps: [{ t: 2.6, text: '100倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); holdBag(s, s.hero, 'R', facePt(s, 0.45, -0.55, 0.3));
      u.arm('L', lt > 2.6 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 2.6 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 2) normal: 50 cm / 3 kg
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffd1dc', '#fff3f6', '#d8283c'], show: [], hud: ['福袋', '3kg'],
    note: '高さ50cm・中身3kg・1万円（仮定）',
    cam: { p0: [0.1, 1.6, 5.0], p1: [0.1, 1.55, 4.7], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'text_pa', -11], [2.4, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ふつうは[50cm]', y: 450, size: 88, border: CY, sub: 'お正月の福袋1つ' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.6; return lt > t0 ? [{ t: t0, text: '中身 3kg', x: 540, y: 1180, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.3, 0.3); const p = facePt(s, 0.05, -0.5, 0.5);
      holdBag(s, s.hero, 'R', p, 'small', 0.42, -0.3); u.reach('L', p.clone().add(V(-0.12, 0, 0))); u.hand('L', 'gu');
      u.face(lt > 1.3 ? { lid: 0.6, brow: 0.7, look: [0.2, -0.4], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.2, -0.4], mouth: 'smile' }); } },
  // 3) 50 m = 16-storey building
  { sc: 'st', say: ['len'], pre: 0.12, pal: ['#bfe3ff', '#eef8ff', '#d8283c'], show: [], hud: ['高さ', '50m'],
    note: '1階3m（仮定）',
    cam: { p0: [0.3, 2.6, 13.5], p1: [0.3, 2.6, 12.9], l0: [0.3, 2.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.8, 'giant_step', -12], [2.6, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '高さ[50m]', y: 450, size: 88, border: CY, sub: '50cm×100（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.len + 1.9; return lt > t0 ? [{ t: t0, text: 'ビル16階ぶん', x: 540, y: 640, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.45, 0, 3.2, -0.2, 0.7);
      const b = s.P.tower; b.visible = true; b.position.set(1.45, 0, -1.0); b.scale.setScalar(0.22);
      const e = ease(k(lt, 1.6, 2.0)); const g = s.P.giant; g.visible = true; g.scale.setScalar(3.1); g.position.set(-0.8, 6 * (1 - e), -1.0);
      u.arm('L', 2.6, 0.5, 0.2); u.arm('R', 2.6, 0.5, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.head.rotation.x = -0.3;
      u.face(lt > 2.0 ? { lid: 0, brow: -1, browY: 1, look: [0.2, 0.7], mouth: 'o', open: 1 } : { lid: 0.2, brow: 0.3, look: [0.3, 0.6], mouth: 'o', open: 0.3 }); } },
  // 4) 3000 t
  { sc: 'st', say: ['mass'], pre: 0.12, pal: ['#c9e8b0', '#f3fbea', '#d8283c'], show: [], hud: ['中身', '3000トン'], hudColor: YEL,
    note: 'ゾウ1頭6トン（仮定）',
    cam: { p0: [-0.3, 2.4, 9.8], p1: [-0.3, 2.3, 9.3], l0: [-0.3, 1.3, 0] },
    shake: [[0.8, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [0.8, 'collapse', -12], [2.0, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '中身[3000トン]', y: 450, size: 84, border: RED, sub: '3kg×100³＝100万倍（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.mass + 1.6; return lt > t0 ? [{ t: t0, text: 'ゾウ 約500頭ぶん', x: 540, y: 1180, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.75, 0, 1.6, -0.35, 0.8);
      const g = s.P.giant; g.visible = true; g.scale.setScalar(2.0); g.position.set(-2.4, 0.81, -1.0); g.rotation.set(0, 0, -Math.PI / 2);
      pour(s, lt, 0.7, V(-0.4, 0.8, -1.0), V(1, 0.2, 0.15).normalize(), 4.5, 1.8);
      u.arm('L', 1.4, 0.9, 0.2); u.hand('L', 'pa'); u.arm('R', 1.4, -0.2, 0.2); u.hand('R', 'pa');
      u.face(lt > 0.9 ? { lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 0.8 } : { lid: 0.2, brow: 0.3, look: [-0.5, 0.2], mouth: 'smile' }); } },
  // 5) 10 billion yen
  { sc: 'st', say: ['yen'], pre: 0.12, pal: ['#e2d4ff', '#f6f1ff', '#7a4cff'], show: [], hud: ['お値段', '100億円'], hudColor: YEL,
    note: '値段は中身の量に比例（仮定）',
    cam: { p0: [0.1, 1.65, 5.2], p1: [0.1, 1.6, 4.8], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'coin_toss', -12], [2.0, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '福袋[100万個]ぶん', y: 450, size: 80, border: CY, sub: '1万円×100万個（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.yen + 2.0; return lt > t0 ? [{ t: t0, text: 'なんと 100億円', x: 540, y: 1180, h: 104, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.1);
      const g = s.P.bills; g.visible = true; g.userData.items.forEach((b, i) => { const e = k(lt, 0.7 + i * 0.15, 1.8 + i * 0.15); b.position.set(-0.6 + i * 0.25, 2.6 - 2.6 * e, 0.8 + 0.1 * Math.sin(i)); b.rotation.set(0.5 + lt * 2 + i, i, 0.3 * i); b.visible = e > 0 && e < 1; });
      const p = facePt(s, 0, -0.7, 0.55); u.reach('L', p.clone().add(V(-0.2, 0, 0))); u.reach('R', p.clone().add(V(0.2, 0, 0))); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.8 ? { lid: 0, brow: -1, browY: 1, look: [0, 0.4], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.5, look: [0, 0.4], mouth: 'smile' }); } },
  // 6) food 1,640 years
  { sc: 'st', say: ['food'], pre: 0.12, pal: ['#ffd7a8', '#fff5ea', '#ff7a2f'], show: [], hud: ['食べ物', '1800トン'], hudColor: YEL,
    note: '中身の6割が食べ物・1日3kg（仮定）',
    cam: { p0: [0.2, 1.9, 6.6], p1: [0.2, 1.85, 6.2], l0: [0.2, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_eat', -12], [2.4, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '食べ物[1800トン]', y: 450, size: 80, border: CY, sub: '3000トン×6割（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.food + 2.2; return lt > t0 ? [{ t: t0, text: '家族4人で 1600年', x: 540, y: 1180, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.45, 0, 0.6, 0.35);
      const h = s.P.heap; h.visible = true; h.position.set(0.95, 0, -0.4); h.scale.setScalar(1.0);
      const p = facePt(s, 0.1, -0.3, 0.42); const it = s.P.goods; it.visible = true; it.userData.items.forEach((o, i) => { o.visible = i === 1; });
      const o = it.userData.items[1]; const m = Math.sin(lt * 7) > 0 ? 0.06 : 0; o.position.copy(p).add(V(0, m, 0)); o.scale.setScalar(1.2); o.rotation.set(0, 0, 0.3);
      u.reach('R', p.clone().add(V(0.05, -0.05, 0))); u.hand('R', 'gu'); u.arm('L', 0.8, 0.6, 0.4); u.hand('L', 'pa');
      u.face(lt > 2.0 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.8 } : { lid: 0.7, brow: 0.6, look: [0, 0], mouth: m ? 'o' : 'smile', open: 0.5 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.35, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdBag(s, s.hero, 'R', facePt(s, 0.45, -0.6, 0.3)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) 300 trucks
  { sc: 'st', say: ['carry'], pre: 0.12, pal: ['#ffb08a', '#ffeadf', '#d8401f'], show: [], hud: ['トラック', '300台'], hudColor: RED,
    note: '10トントラックで運ぶ（仮定）',
    cam: { p0: [0.0, 2.5, 10.2], p1: [0.0, 2.4, 9.7], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'giant_step', -13], [2.2, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'トラック[300台]', y: 450, size: 84, border: RED, sub: '3000トン÷10トン（試算）' }] : []; },
    act(lt, s) { const u = heroAt(s, 0.0, 0, 1.1, -0.4, 0.85); u.body.rotation.x = 0.08;
      const g = s.P.giant; g.visible = true; g.scale.setScalar(1.8); g.position.set(-1.35, 0, 0.3); g.rotation.set(0, 0, 0.04 * Math.sin(lt * 9));
      const hp = V(-0.62, 0.95, 0.45); u.reach('L', hp.clone().add(V(0, 0.15, -0.12))); u.reach('R', hp.clone().add(V(0, -0.1, 0.12))); u.hand('L', 'pa'); u.hand('R', 'pa');
      const t = s.P.trucks; t.visible = true; t.position.set(1.5 - 0.3 * ease(k(lt, 0.5, 2.5)), 0, -0.2); t.rotation.y = 1.2; t.scale.setScalar(0.75);
      u.face({ lid: 0.6, brow: -0.8, browY: 1, look: [-0.4, 0], mouth: 'o', open: 0.6 }); } },
  // 9) open: ~1 year
  { sc: 'st', say: ['open'], pre: 0.12, pal: ['#d8f0ff', '#f4fbff', '#35a0ff'], show: [], hud: ['開けるだけで', '347日'], hudColor: RED,
    note: '1個30秒で中身を確認（仮定）',
    cam: { p0: [0.3, 1.7, 5.8], p1: [0.3, 1.65, 5.4], l0: [0.3, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_switch1', -14], [1.5, 'whoosh_switch1', -14], [2.2, 'whoosh_switch1', -14], [2.8, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '全部で[347日]', y: 450, size: 86, border: RED, sub: '30秒×100万個（試算）' }] : []; },
    tags(lt) { const t0 = this.lt.open + 2.3; return lt > t0 ? [{ t: t0, text: 'ほぼ1年', x: 540, y: 1180, h: 104, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.3, 0, 0.5, 0.3);
      const p = facePt(s, 0.15, -0.65, 0.5); const d = holdBag(s, s.hero, 'L', p, 'small', 0.42, 0); d.rotation.z = 0.25 * Math.sin(lt * 8);
      u.reach('R', p.clone().add(V(0.05, -0.05, 0.05))); u.hand('R', 'pa');
      const c = s.P.cal; c.visible = true; c.position.set(0.95, 1.7, -0.6); c.userData.items.forEach((pg, i) => { const f = k(lt, 0.6 + i * 0.55, 0.9 + i * 0.55); pg.rotation.x = -Math.PI * 0.9 * f; pg.visible = f < 0.99; });
      u.face(lt > 2.4 ? { lid: 0.7, brow: -1, browY: 1, look: [0.3, 0], mouth: 'flat' } : { lid: 0.3, brow: 0.2, look: [0.2, -0.4], mouth: 'o', open: 0.3 }); } },
  // 10) good news / bad news (replay of the cold open)
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: HOOK, show: [], hud: ['家', '100軒ぶん'], hudColor: RED, hero2: true,
    note: '一軒家300m³・袋は3万m³（仮定）',
    cam: { p0: [0.2, 2.7, 11.8], p1: [0.2, 2.65, 11.3], l0: [0.2, 1.7, 0] },
    shake: [[0.6, 0.05, 0.5]], lines: [[0.6, 0.6]],
    sfx: [[0.55, 'impact_doon', -11], [0.65, 'collapse', -12], [2.8, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 2.6; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：おやつは一生安心', x: 540, y: 470, h: 80, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：家100軒に入らない', x: 540, y: 600, h: 80, bg: RED, fg: '#ffffff' }); return r; },
    stamps: [{ t: 0.6, text: 'ドドドドッ!!', x: 640, y: 1000, rot: -6, color: YEL, size: 74, dur: 0.9 }],
    act(lt, s) { const u = blast(lt, s, 0.6);
      if (lt > 2.6) { u.arm('L', 1.2, 0.8, 1.6); u.arm('R', 1.2, 0.8, 1.6); u.head.rotation.x = 0; u.face({ lid: 0, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.6 }); } } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.35, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.1, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1415, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1495, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); holdBag(s, s.hero, 'R', facePt(s, 0.45, -0.55, 0.3));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  M(SKIN).color.set(SKIN);
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  s.P.goods.userData.items.forEach(o => { o.visible = true; o.scale.setScalar(1); });
  s.hero.scale.setScalar(1); s.hero2.position.set(0, 0, 0); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[福袋]が', '一発で[100倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['福袋', '×100'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
