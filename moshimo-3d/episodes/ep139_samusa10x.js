// ep139_samusa10x (pop / arm B 体の能力が一発で10倍): もしも寒さへの強さが一発で10倍になったら？
// 型は sp_geppu2x / ep138。台本・数字・小道具は自作。
// 前提（試算）: 「寒さへの強さ10倍」＝体の断熱（熱の逃げにくさ）が10倍（仮定）。安静時の発熱100W・体温37℃（仮定）
//   裸で快適な気温28℃（仮定）→ R=9/100 K/W、10倍で0.9 → 快適な気温 = 37-100×0.9 = -53℃
//   東京1月の平均気温5.4℃（気象庁 平年値1991-2020）/ 布団を出るまで13.3分（ウェザーニューズ 2010）/ 昭和基地の最低気温-45.3℃（気象庁、1982年9月4日）
//   -45.3℃でも熱の逃げは(37+45.3)/0.9=91W＜100W → 平気
//   夏30℃・汗の冷却も1/10（仮定）：逃げ7.8W → 余り92W、体の熱容量65kg×3.5kJ/kg℃=227kJ/℃ → 41分で+1℃ / 運動400W → 9.7分で+1℃
//   家族の快適22℃（仮定）と -53℃ の差 = 75℃
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep139_samusa10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#bfe4ff', '#f4fbff', '#3f8fd8'];
const SNOW = M('#ffffff', 0.8), ICE = new THREE.MeshStandardMaterial({ color: '#bdeeff', roughness: 0.15, transparent: true, opacity: 0.5, depthWrite: false });
const RD = M('#e8303f', 0.4), OR = M('#ff9a2f', 0.5), BLK = M('#23262e', 0.5), STICK = M('#e3b877', 0.6), POP = M('#7fd6ff', 0.35), SWT = M('#8fdcff', 0.2), PNK = M('#ff9ab0', 0.5);
const rnd = (i, j = 0) => { const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  { const g = G(); g.userData.items = []; for (let i = 0; i < 46; i++) g.userData.items.push(sph(0.03 + 0.02 * rnd(i, 3), SNOW, 0, 0, 0, g)); reg('snowf', g); }
  reg('ice', (() => { const g = G(); const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.4, 1.0), ICE); m.position.y = 1.2; g.add(m);
    for (const [x, y] of [[-0.3, 1.7], [0.25, 0.6], [0.35, 1.5]]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.4, 0.01), basic('#ffffff')); h.position.set(x, y, 0.48); h.rotation.z = 0.5; g.add(h); } return g; })());
  reg('mounds', (() => { const g = G(); for (const [x, z, r] of [[-1.6, -0.8, 0.7], [1.7, -1.0, 0.8], [-0.4, -1.6, 0.9], [2.4, 0.4, 0.5], [-2.4, 0.2, 0.55]]) sph(r, SNOW, x, 0, z, g, 1, 0.35, 1); return g; })());
  reg('snowman', (() => { const g = G(); sph(0.32, SNOW, 0, 0.3, 0, g); sph(0.22, SNOW, 0, 0.76, 0, g); sph(0.025, BLK, -0.07, 0.8, 0.2, g); sph(0.025, BLK, 0.07, 0.8, 0.2, g);
    const n = cyl(0.0, 0.03, 0.14, OR, 0, 0.75, 0.26, g); n.rotation.x = Math.PI / 2; return g; })());
  reg('pop', (() => { const g = G(); rbox(0.09, 0.15, 0.04, 0.02, POP, 0, 0.1, 0, g); rbox(0.02, 0.1, 0.01, 0.005, STICK, 0, -0.02, 0, g); return g; })());
  reg('thermo', (() => { const g = G(); cyl(0.06, 0.06, 0.9, M('#ffffff', 0.3), 0, 0.55, 0, g); sph(0.11, RD, 0, 0.1, 0, g);
    const c = G(); c.position.set(0, 0.12, 0.035); cyl(0.032, 0.032, 1, RD, 0, 0.5, 0, c); g.add(c); g.userData.col = c; return g; })());
  reg('futon', (() => { const g = G(); rbox(1.0, 0.12, 1.9, 0.05, M('#ffffff', 0.7), 0, 0.06, 0, g); rbox(0.5, 0.12, 0.3, 0.05, M('#a8d8ff', 0.7), 0, 0.17, -0.72, g); return g; })());
  reg('blanket', (() => { const g = G(); rbox(1.04, 0.1, 1.35, 0.05, PNK, 0, 0, 0, g); return g; })());
  reg('lump', sph(0.4, PNK, 0, 0, 0, null, 1, 0.45, 1.4));
  reg('peng', (() => { const g = G(); sph(0.3, BLK, 0, 0.36, 0, g, 1, 1.35, 0.9); sph(0.22, SNOW, 0, 0.32, 0.1, g, 1, 1.3, 0.8);
    sph(0.035, SNOW, -0.09, 0.66, 0.22, g); sph(0.035, SNOW, 0.09, 0.66, 0.22, g); sph(0.018, BLK, -0.09, 0.66, 0.25, g); sph(0.018, BLK, 0.09, 0.66, 0.25, g);
    sph(0.06, OR, 0, 0.58, 0.28, g, 1, 0.5, 1.4); for (const sx of [-1, 1]) { sph(0.08, OR, sx * 0.12, 0.02, 0.1, g, 1, 0.35, 1.5); const w = sph(0.07, BLK, sx * 0.3, 0.35, 0, g, 0.4, 1.8, 0.8); w.rotation.z = sx * 0.3; } return g; })());
  reg('sunb', (() => { const g = G(); sph(0.5, M('#ffcf3a', 0.5), 0, 0, 0, g); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const r = caps(0.06, 0.22, M('#ff9a2f', 0.5), Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0, g); r.rotation.z = a - Math.PI / 2; } return g; })());
  { const g = G(); g.userData.items = []; for (let i = 0; i < 9; i++) g.userData.items.push(sph(0.06, M('#ffffff', 0.9), 0, 0, 0, g)); reg('steam', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 3; i++) g.userData.items.push(sph(0.04, SWT, 0, 0, 0, g, 1, 1.4, 1)); reg('drops', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 10; i++) g.userData.items.push(sph(0.05, OR, 0, 0, 0, g)); reg('heatb', g); }
  reg('ac', (() => { const g = G(); rbox(1.0, 0.3, 0.25, 0.06, M('#ffffff', 0.4), 0, 0, 0, g); rbox(0.85, 0.04, 0.02, 0.01, M('#9aa3ad', 0.5), 0, -0.09, 0.13, g); sph(0.02, M('#3fae4a', 0.3), 0.4, 0.06, 0.13, g); return g; })());
}
const PROPS = ['snowf', 'ice', 'mounds', 'snowman', 'pop', 'thermo', 'futon', 'blanket', 'lump', 'peng', 'sunb', 'steam', 'drops', 'heatb', 'ac'];

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz, w = s.hero) { return V(dx, 1.44 + dy, dz).multiplyScalar(w.scale.x).applyEuler(w.rotation).add(w.position); }
const mouth = (s, w) => facePt(s, 0, -0.2, 0.42, w);
// snow blowing from left to right (speed v), in box around center c
function snowAt(s, lt, v = 2.5, cx = 0, cy = 1.6, wide = 5, fall = 0.6) { const g = s.P.snowf; g.visible = true; g.position.set(cx, 0, 0);
  g.userData.items.forEach((d, i) => { const x = ((rnd(i) * wide + lt * v * (0.7 + 0.6 * rnd(i, 1))) % wide) - wide / 2;
    const y = cy + 1.6 * (rnd(i, 2) - 0.5) - ((lt * fall + rnd(i, 4) * 3) % 3) + 1.5; d.position.set(x, Math.max(0.05, y), 1.2 * rnd(i, 5) - 0.2); }); }
// hold ice pop in hand side at p
function holdPop(s, side, p) { const u = s.hero.userData; u.reach(side, p); u.hand(side, 'gu'); const d = s.P.pop; d.visible = true; d.position.copy(p).add(V(0, 0.03, 0.02)); d.rotation.set(0, s.hero.rotation.y, 0); return d; }
function shiver(w, lt, on = 1) { const v = w.userData; v.body.rotation.z = 0.03 * Math.sin(lt * 40) * on; v.arm('L', 0.9, -0.3, 1.9); v.arm('R', 0.9, -0.3, 1.9); v.hand('L', 'gu'); v.hand('R', 'gu');
  v.face({ lid: 0.1, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.25 + 0.1 * Math.sin(lt * 30) }); }
function thermoAt(s, x, z, lvl, sc = 1) { const g = s.P.thermo; g.visible = true; g.position.set(x, 0.4, z); g.scale.setScalar(sc); g.userData.col.scale.y = Math.max(0.02, lvl) * 0.72; return g; }
function steamAt(s, lt, p, n = 9, rise = 0.8) { const g = s.P.steam; g.visible = true; g.position.copy(p);
  g.userData.items.forEach((d, i) => { const ph = (lt * 0.9 + i / n) % 1; d.visible = i < n; d.position.set(0.35 * Math.sin(i * 2.3 + lt), ph * rise, 0.1 * Math.cos(i)); d.scale.setScalar(0.06 * (0.5 + ph)); }); }
function dropsAt(s, lt, w = s.hero) { const g = s.P.drops; g.visible = true;
  g.userData.items.forEach((d, i) => { const ph = (lt * 0.8 + i / 3) % 1; d.position.copy(facePt(s, (i - 1) * 0.36, 0.25 - ph * 0.5, 0.3, w)); }); }

// cold open (replayed in "best"): blizzard -> friend freezes into an ice block, hero licks an ice pop
function freeze(lt, s, t0) {
  const on = lt >= t0; const e = ease(k(lt, t0, t0 + 0.18));
  const u = heroAt(s, -0.6, 0, 0.5, 0.35); s.P.mounds.visible = true;
  const sm = s.P.snowman; sm.visible = true; sm.position.set(-1.55, 0, -0.3);
  const w = s.hero2; w.visible = true; w.position.set(0.78, 0, 0.1); w.rotation.set(0, -0.35, 0);
  if (!on) { shiver(w, lt, 1); } else { const v = w.userData; v.arm('L', 0.9, -0.3, 1.9); v.arm('R', 0.9, -0.3, 1.9); v.hand('L', 'gu'); v.hand('R', 'gu'); v.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.8 }); }
  const ic = s.P.ice; ic.visible = e > 0.01; ic.position.copy(w.position); ic.rotation.copy(w.rotation); ic.scale.set(1, Math.max(0.01, e), 1);
  snowAt(s, lt, on ? 5 : 1.2, 0, 1.6, 6, on ? 1.2 : 0.5);
  holdPop(s, 'R', facePt(s, 0.18, -0.38, 0.4).lerp(mouth(s).add(V(0.02, -0.12, 0.05)), Math.max(0, Math.sin(lt * 3.2)) * 0.8));
  u.arm('L', 0.35, 0.35, 0.2); u.hand('L', 'pa');
  u.face(on ? { lid: 0.55, brow: 0.6, look: [0.3, 0], mouth: 'smile' } : { lid: 0.3, brow: 0.5, look: [0.5, -0.1], mouth: 'smile' });
  return u;
}
const plan = [
  // 0) cold open: blizzard, friend instantly freezes solid, hero calmly licks an ice pop -> push in "…ちょうどいい♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.1, 2.0, 7.6], p1: [-0.45, 1.45, 3.8], l0: [0.1, 1.2, 0], l1: [-0.6, 1.38, 0.5], hold: 1.5, dur: 2.2 },
    shake: [[0.25, 0.07, 0.6]], lines: [[0.25, 0.8]],
    sfx: [[0.0, 'amb_wind', -13], [0.2, 'whoosh_gust', -10], [0.25, 'crack_rock', -10], [0.9, 'comic_surprise', -13], [2.25, 'comic_pico', -11]],
    stamps: [{ t: 0.25, text: 'カチーン!!', x: 760, y: 560, rot: 8, color: CY, size: 92, dur: 0.9 },
      { t: 0.6, text: 'ビュオォ〜', x: 330, y: 1350, rot: -6, color: '#ffffff', size: 64, dur: 0.8 },
      { t: 2.2, text: '…ちょうどいい♪', x: 560, y: 1330, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { const u = freeze(lt, s, 0.25);
      if (lt > 1.6) { s.hero.rotation.y = 0.2; u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.head.rotation.z = 0.14 * ease(k(lt, 2.0, 2.4)); u.face({ lid: 0.6, brow: 0.7, look: [0, 0], mouth: 'smile' }); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#bfe4ff', '#f4fbff', '#3f8fd8'], show: [],
    cam: { p0: [0.1, 1.6, 5.3], p1: [0.1, 1.55, 5.0], l0: [0.1, 1.4, 0] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_tin', -14], [1.3, 'text_tin', -14], [3.0, 'comic_boyon', -12]],
    stamps: [{ t: 3.0, text: '10倍!?', x: 800, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); snowAt(s, lt, 0.4, 0, 1.6, 5, 0.6);
      holdPop(s, 'R', facePt(s, 0.3, -0.6, 0.45)); u.arm('L', lt > 3.0 ? 2.6 : 0.4, 0.5, 0); u.hand('L', 'pa');
      u.face(lt > 3.0 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.6, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 2) rule: heat escapes 1/10
  { sc: 'st', say: ['first'], pre: 0.12, pal: ['#ffe27a', '#fff8de', '#ff7a2f'], show: [], hud: ['熱の逃げ', '1/10'],
    cam: { p0: [0.1, 1.65, 5.0], p1: [0.1, 1.6, 4.7], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_boyon', -12], [2.0, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '熱の逃げ[1/10]', y: 450, size: 88, border: CY, sub: '体の断熱が10倍（仮定）' }] : []; },
    tags(lt) { const t0 = this.lt.first + 1.6; return lt > t0 ? [{ t: t0, text: 'ふつう 100 → あなた 10', x: 540, y: 1450, h: 90, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.3, 0.15); const g = s.P.heatb; g.visible = true; g.position.set(-0.1, 0, 0.3);
      g.userData.items.forEach((d, i) => { const a = i / 10 * Math.PI * 2; const ph = (lt * 0.8 + rnd(i)) % 1; const r = 0.45 + 0.35 * Math.sin(Math.PI * ph) * (lt > 1.2 ? 0.35 : 1);
        d.position.set(Math.cos(a) * r, 0.9 + Math.sin(a) * r * 1.3, 0.2); d.scale.setScalar(0.05 * (1 - 0.4 * ph)); });
      u.arm('L', 1.2, 1.0, 1.2); u.arm('R', 1.2, 1.0, 1.2); u.hand('L', 'gu'); u.hand('R', 'gu');
      u.face(lt > 1.2 ? { lid: 0.5, brow: 0.7, look: [0, 0], mouth: 'smile' } : { lid: 0.1, brow: 0.3, look: [0.3, 0.2], mouth: 'o', open: 0.3 }); } },
  // 3) Tokyo winter 5.4 C: friend shivers, hero warm
  { sc: 'st', say: ['tokyo'], pre: 0.12, pal: ['#c8daf0', '#f0f6ff', '#3f8fd8'], show: [], hud: ['東京の冬', '5.4℃'], hero2: true,
    cam: { p0: [0.05, 1.7, 6.0], p1: [0.05, 1.65, 5.6], l0: [0.05, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.8, 'text_pa', -12], [2.4, 'end_kira', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '真冬の東京[5.4℃]', y: 450, size: 80, border: CY, sub: '1月の平均気温（気象庁 平年値）' }] : []; },
    tags(lt) { const a = this.lt.tokyo + 1.6, b = a + 0.5; const r = [];
      if (lt > a) r.push({ t: a, text: 'ふつう：ブルブル', x: 760, y: 1420, h: 80, bg: '#ffffff' });
      if (lt > b) r.push({ t: b, text: 'あなた：ポカポカ', x: 300, y: 1520, h: 80, bg: YEL }); return r; },
    act(lt, s) { const u = heroAt(s, -0.68, 0, 0.35, 0.3); snowAt(s, lt, 0.3, 0, 1.6, 5, 0.5);
      const w = s.hero2; w.visible = true; w.position.set(0.72, 0, 0.1); w.rotation.set(0, -0.3, 0); shiver(w, lt);
      u.arm('L', 0.5, 0.9, 0.3); u.arm('R', 0.5, 0.9, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.rotation.z = 0.05 * Math.sin(lt * 4);
      u.face({ lid: 0.6, brow: 0.7, look: [0, 0.2], mouth: 'smile' }); } },
  // 4) futon: 13.3 min vs 0 s
  { sc: 'st', say: ['futon'], pre: 0.12, pal: ['#ffd6a0', '#fff6ea', '#ff7a2f'], show: [], hud: ['布団から', '0秒'],
    cam: { p0: [0.1, 1.9, 5.9], p1: [0.1, 1.85, 5.6], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.1, 'whoosh_swing', -11], [2.2, 'comic_boyon', -11]],
    tags(lt) { const a = this.lt.futon + 0.4, b = this.lt.futon + 2.1; const r = [];
      if (lt > a) r.push({ t: a, text: 'ふつう：13.3分', x: 540, y: 470, h: 90, bg: '#ffffff' });
      if (lt > b) r.push({ t: b, text: 'あなた：0秒', x: 540, y: 590, h: 100, bg: YEL }); return r; },
    note: '布団を出るまでの平均（ウェザーニューズ 2010）',
    stamps: [{ t: 2.2, text: 'シャキーン!', x: 800, y: 1050, rot: 8, color: RED, size: 66, dur: 1.0 }],
    act(lt, s) { const t0 = 2.1; const e = ease(k(lt, t0, t0 + 0.35)); const f = s.P.futon; f.visible = true; f.position.set(0.1, 0, -0.2);
      const b = s.P.blanket; b.visible = true; b.position.set(0.1 + 1.2 * e, 0.3 + 0.6 * Math.sin(Math.PI * e), 0.05); b.rotation.set(0, 0, -1.2 * e);
      const l = s.P.lump; l.visible = lt < t0; l.position.set(0.1, 0.2, 0.0); l.scale.set(0.4, 0.18 + 0.01 * Math.sin(lt * 3), 0.56);
      if (lt < t0) { s.hero.visible = false; return; }
      const u = heroAt(s, 0.1, 0.12 + 0.25 * Math.sin(Math.PI * k(lt, t0, t0 + 0.5)), 0.3, 0); u.arm('L', 2.7, 0.5, 0); u.arm('R', 2.7, 0.5, 0); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: 0.6, look: [0, 0.1], mouth: 'smile', open: 0.4 }); } },
  // 5) Antarctica -45.3 C: sunbathing with a penguin
  { sc: 'st', say: ['nankyoku'], pre: 0.12, pal: ['#a8d8ff', '#ffffff', '#2c6fd8'], show: [], hud: ['南極', '-45℃'],
    cam: { p0: [0.1, 1.75, 6.0], p1: [0.1, 1.7, 5.6], l0: [0.1, 1.35, 0] },
    sfx: [[0.0, 'amb_wind', -15], [0.3, 'text_pa', -10], [2.6, 'end_kira', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '昭和基地[-45.3℃]', y: 450, size: 80, border: CY, sub: '観測史上の最低気温（気象庁・1982年）' }] : []; },
    tags(lt) { const t0 = this.lt.nankyoku + 2.7; return lt > t0 ? [{ t: t0, text: 'それでも平気', x: 540, y: 1460, h: 100, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.35, 0, 0.35, 0.25); s.P.mounds.visible = true; snowAt(s, lt, 1.5, 0, 1.6, 6, 0.6);
      const p = s.P.peng; p.visible = true; p.position.set(0.85, 0, 0.2); p.rotation.set(0, -0.5, 0.05 * Math.sin(lt * 5));
      u.arm('L', 2.9, 0.4, 2.2); u.arm('R', 2.9, 0.4, 2.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.shades(lt > 1.0);
      u.face({ lid: 0.5, brow: 0.6, look: [0, 0.2], mouth: 'smile' }); u.head.rotation.z = 0.08 * Math.sin(lt * 1.5); } },
  // 6) best temp -53 C (replay of the cold open)
  { sc: 'st', say: ['best'], pre: 0.12, pal: HOOK, show: [], hud: ['快適', '-53℃'], hudColor: YEL, hero2: true,
    cam: { p0: [0.1, 2.0, 7.6], p1: [0.1, 1.95, 7.2], l0: [0.1, 1.2, 0] },
    shake: [[1.8, 0.06, 0.5]], lines: [[1.8, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.75, 'whoosh_gust', -11], [1.8, 'crack_rock', -10], [2.6, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '快適なのは[-53℃]', y: 450, size: 84, border: CY, sub: '裸で快適28℃→断熱10倍（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.best + 2.2; return lt > t0 ? [{ t: t0, text: '友だちはカチコチ', x: 540, y: 1460, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.8, text: 'カチーン!', x: 800, y: 1000, rot: 8, color: CY, size: 70, dur: 0.9 }],
    act(lt, s) { freeze(lt, s, 1.8); } },
  // 7) twist
  { sc: 'st', say: ['but'], pre: 0.12, pal: ['#2b2f45', '#3a3f5c', '#ff5a4f'], show: [], hud: ['でも', '落とし穴'], hudColor: RED, dim: 0.55,
    cam: { p0: [0.0, 1.6, 4.6], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.4, 0] },
    shake: [[0.4, 0.04, 0.4]],
    sfx: [[0.0, 'comic_shock2', -11]],
    stamps: [{ t: 0.4, text: 'ゾクッ…', x: 760, y: 1150, rot: 6, color: '#ffffff', size: 66, dur: 1.2 }],
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.4, 0.1); holdPop(s, 'R', facePt(s, 0.35, -0.8, 0.4)); u.arm('L', 1.2, 0.8, 1.6); u.hand('L', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.1], mouth: 'o', open: 0.7 }); } },
  // 8) summer 30 C: +1 C body temp in 40 min
  { sc: 'st', say: ['natsu'], pre: 0.12, pal: ['#ffe27a', '#fff3c8', '#ff5a2f'], show: [], hud: ['夏', '30℃'], hudColor: RED,
    cam: { p0: [0.2, 1.7, 5.4], p1: [0.2, 1.65, 5.0], l0: [0.2, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_boyon', -12], [3.2, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[40分]で体温+1℃', y: 450, size: 82, border: RED, sub: '安静100W・汗も1/10（仮定・試算）' }] : []; },
    tags(lt) { const t0 = this.lt.natsu + 1.5; return lt > t0 ? [{ t: t0, text: '熱が逃げない', x: 540, y: 1460, h: 100, bg: YEL }] : []; },
    act(lt, s) { const e = ease(k(lt, 1.0, 3.5)); const u = heroAt(s, -0.35, 0, 0.3, 0.25);
      const sn = s.P.sunb; sn.visible = true; sn.position.set(1.3, 2.9, -1.2); sn.rotation.set(0, 0, lt * 0.5); sn.scale.setScalar(0.8);
      thermoAt(s, 0.75, 0.3, 0.45 + 0.4 * e); dropsAt(s, lt); steamAt(s, lt, facePt(s, 0, 0.35, 0), 6, 0.6);
      u.arm('L', 0.3, 0.6, 0.3); u.arm('R', 1.6, 0.5, 2.0); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(e > 0.5 ? { lid: 0.5, brow: -1, browY: 1, look: [0.4, 0], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: -0.4, look: [0.4, 0.3], mouth: 'flat' }); } },
  // 9) running: +1 C in 10 min
  { sc: 'st', say: ['undo'], pre: 0.12, pal: ['#ffc0a8', '#fff0ea', '#e2463c'], show: [], hud: ['走ると', '10分'], hudColor: RED,
    cam: { p0: [0.1, 1.65, 5.0], p1: [0.1, 1.6, 4.7], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_slide', -14], [1.6, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[10分]で+1℃', y: 450, size: 88, border: RED, sub: '運動400W（仮定・試算）' }] : []; },
    stamps: [{ t: 1.4, text: 'アツゥ〜!', x: 800, y: 1050, rot: 8, color: RED, size: 66, dur: 1.0 }],
    act(lt, s) { const ph = lt * 12; const u = heroAt(s, -0.1, 0.06 * Math.abs(Math.sin(ph)), 0.3, 0.3);
      u.body.rotation.x = 0.15; u.arm('L', 1.0 * Math.sin(ph), 0.3, 1.6); u.arm('R', -1.0 * Math.sin(ph), 0.3, 1.6); u.hand('L', 'gu'); u.hand('R', 'gu');
      steamAt(s, lt, facePt(s, 0, 0.35, 0), 9, 0.9); dropsAt(s, lt);
      u.face({ lid: 0.3, brow: -1, browY: 1, look: [0.3, 0], mouth: 'o', open: 0.6 + 0.2 * Math.sin(ph) }); } },
  // 10) good news / bad news: family 75 C apart
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#3f8fd8'], show: [], hud: ['家族と', '75℃差'], hudColor: RED, hero2: true,
    cam: { p0: [0.05, 1.7, 6.4], p1: [0.05, 1.65, 6.0], l0: [0.05, 1.5, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'end_kira', -13], [1.9, 'amb_wind', -14], [2.3, 'comic_shock2', -13]],
    tags(lt) { const a = this.lt.goodbad + 0.3, b = this.lt.goodbad + 1.9; const r = [];
      if (lt > a) r.push({ t: a, text: 'いいニュース：暖房代ゼロ', x: 540, y: 470, h: 84, bg: CY });
      if (lt > b) r.push({ t: b, text: '悪いニュース：家族と温度差75℃', x: 540, y: 600, h: 84, bg: RED, fg: '#ffffff' }); return r; },
    note: '家族22℃ vs あなた-53℃（仮定・試算）',
    stamps: [{ t: 2.3, text: 'さむっ!!', x: 800, y: 1150, rot: 8, color: CY, size: 70, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.7, 0, 0.35, 0.4); const ac = s.P.ac; ac.visible = true; ac.position.set(0, 2.75, -1.0);
      const w = s.hero2; w.visible = true; w.position.set(0.72, 0, 0.1); w.rotation.set(0, -0.4, 0);
      if (lt > 1.9) { shiver(w, lt); snowAt(s, lt, 0.6, 0.0, 1.6, 4, 1.0); } else { const v = w.userData; v.arm('L', 0.4, 0.4, 0.2); v.arm('R', 0.4, 0.4, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.3, brow: 0.4, look: [-0.4, 0], mouth: 'smile' }); }
      u.arm('R', 2.0, 0.2, 0.6); u.hand('R', 'choki'); u.arm('L', 0.4, 0.4, 0.2); u.hand('L', 'pa');
      u.face(lt > 2.3 ? { lid: 0.1, brow: -0.8, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.4 } : { lid: 0.5, brow: 0.6, look: [0.3, 0.3], mouth: 'smile' }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.6, 5.4], p1: [0.05, 1.55, 5.1], l0: [0.1, 1.4, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1360, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1460, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0.04 * Math.abs(Math.sin(lt * 3)), 0.3, 0.1); snowAt(s, lt, 0.4, 0, 1.6, 5, 0.6); holdPop(s, 'R', facePt(s, 0.32, -0.65, 0.45));
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); u.shades(false); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].rotation.order = 'XYZ'; const h = s.P[n].userData.home; if (h) { s.P[n].position.copy(h[0]); s.P[n].rotation.copy(h[1]); s.P[n].scale.copy(h[2]); } }
  for (const n of ['snowf', 'steam', 'drops', 'heatb']) s.P[n].userData.items.forEach(d => { d.visible = true; });
  s.hero.scale.setScalar(1); s.hero2.rotation.set(0, 0, 0); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも[寒さへの強さ]が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['寒さに強い', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
