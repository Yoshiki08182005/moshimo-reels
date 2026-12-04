// ep86_tekosuri2x (pop / arm A1 体の動作が倍々): もしも手をこする熱が毎日2倍になったら？
// 型は sp_geppu2x / ep85。台本・数字・小道具は自作。
// 前提（試算）: 1日目の摩擦の熱 = 押す力10N × 摩擦係数0.5 × こする速さ0.4m/s = 2W。n日目 = 2×2^(n-1) W
//   手のひらの温度上昇: 熱が両手のひら（合計0.02m²）から深さ1cmの組織（熱伝導率0.5W/mK）へ逃げると仮定 → 上昇(℃) ≒ 熱(W)×1
//     1日目 +2℃ / 4日目 16W → 33+16 = 49℃ / 5日目 65℃ / 9日目 512W → 545℃（紙の発火点 約450℃を超える）
//   使い捨てカイロ: 鉄20gが12時間で酸化すると仮定 → 約3.4W → 2日目4W ≒ カイロ1個分
//   9日目 512W: ココア200mLを10→90℃ = 67kJ → 131秒 ≒ 2分
//   11日目 2,048W ≒ 電気ストーブ400W×5台 / 12日目 4,096W
//   筋肉の効率25%と仮定: 11日目 2,048W ÷ 0.25 = 8.2kW → 1時間7,050kcal ＝ ごはん1杯234kcalの30杯
//   やけどの目安: 44℃で3〜4時間・46℃で30分〜1時間・50℃で2〜3分（NITE 製品評価技術基盤機構の資料。製品安全協会『製品と安全』より）
import { run, THREE, V, clamp, ease, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep86_tekosuri2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#8fd3ff', '#f4fbff', '#ff7a3a'];
const TOP = 0.7;
const tmat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false, depthWrite: false });
const cone = (r, h, m, y, p) => { const o = new THREE.Mesh(new THREE.ConeGeometry(r, h, 18), m); o.position.y = y; p.add(o); return o; };
// a flame of height 1 (scaled), base at origin
function flame() { const g = G(); cone(0.5, 1.0, tmat('#ff4a1f', 0.85), 0.5, g); cone(0.36, 0.8, tmat('#ff9a1f', 0.9), 0.4, g); cone(0.2, 0.55, tmat('#ffe25a', 0.95), 0.28, g); return g; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  { const g = G(); rbox(1.7, 0.06, 0.8, 0.02, '#e3b877', 0, TOP - 0.03, 0, g); for (const [x, z] of [[-0.75, -0.32], [0.75, -0.32], [-0.75, 0.32], [0.75, 0.32]]) cyl(0.035, 0.035, TOP - 0.06, '#b8844a', x, (TOP - 0.06) / 2, z, g); reg('table', g); }
  reg('fire', flame()); reg('fire2', flame());
  // glow between the palms
  { const g = G(); g.userData.c = sph(1, tmat('#ffb347', 0.55), 0, 0, 0, g); g.userData.c.castShadow = false; reg('glow', g); }
  // snowman (+ puddle)
  { const g = G(); const b = G(); g.add(b); g.userData.b = b;
    sph(0.36, M('#ffffff', 0.5), 0, 0.34, 0, b); sph(0.25, M('#ffffff', 0.5), 0, 0.84, 0, b);
    for (const sx of [-1, 1]) sph(0.03, '#22252b', sx * 0.09, 0.9, 0.22, b);
    const n = cone(0.04, 0.18, M('#ff8a1f'), 0, b); n.position.set(0, 0.83, 0.3); n.rotation.x = Math.PI / 2;
    cyl(0.2, 0.22, 0.05, '#d8433a', 0, 1.06, 0, b); cyl(0.14, 0.15, 0.16, '#d8433a', 0, 1.15, 0, b);
    g.userData.pd = cyl(0.5, 0.5, 0.012, M('#9fd8ff', 0.15), 0, 0.006, 0, g); reg('snow', g); }
  // disposable heat pack
  { const g = G(); rbox(0.13, 0.17, 0.02, 0.01, '#ffffff', 0, 0, 0, g); rbox(0.09, 0.05, 0.022, 0.005, '#ff6a3a', 0, 0.03, 0, g); reg('kairo', g); }
  // electric heaters x5
  { const g = G(); g.userData.items = [];
    for (let i = 0; i < 5; i++) { const h = G(); rbox(0.36, 0.62, 0.16, 0.04, '#eef1f5', 0, 0.31, 0, h); rbox(0.3, 0.44, 0.02, 0.01, '#3a3f48', 0, 0.36, 0.08, h);
      for (let j = 0; j < 3; j++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 10), basic('#ff7a2a')); b.rotation.z = Math.PI / 2; b.position.set(0, 0.24 + j * 0.12, 0.1); h.add(b); }
      g.add(h); g.userData.items.push(h); } reg('heat', g); }
  // paper
  reg('paper', rbox(0.3, 0.4, 0.008, 0.003, '#fbfbf5', 0, 0, 0));
  // sweat drops
  { const g = G(); g.userData.items = [0, 1, 2].map(i => sph(0.035, M('#7fd0ff', 0.2), 0, 0, 0, g, 1, 1.4, 1)); reg('sweat', g); }
  // smoke puffs (hair)
  { const g = G(); g.userData.items = [0, 1, 2, 3].map(i => { const m = sph(0.08, tmat('#9aa0a8', 0.7), 0, 0, 0, g); m.castShadow = false; return m; }); reg('smoke', g); }
}

function heroAt(s, x = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, 0, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
// palms rubbing in front of the chest (x0: hero position)
function rub(h, lt, x0 = 0, y = 1.02, sp = 14, amp = 0.05) { const w = Math.sin(lt * sp) * amp;
  h.reach('L', V(x0 - 0.035, y + w, 0.36)); h.reach('R', V(x0 + 0.035, y - w, 0.36)); h.hand('L', 'pa'); h.hand('R', 'pa'); }
function glow(s, r, x0 = 0, y = 1.02, col) { const g = s.P.glow; g.visible = r > 0.001; g.position.set(x0, y, 0.4); g.scale.setScalar(Math.max(0.001, r)); if (col) g.userData.c.material.color.set(col); else g.userData.c.material.color.set('#ffb347'); }
function glowZ(s, z) { s.P.glow.position.z = z; }
function fire(s, name, x, y, z, hgt, lt, w = 1) { const f = s.P[name]; f.visible = hgt > 0.01; const fl = 1 + 0.06 * Math.sin(lt * 23 + x * 7);
  f.position.set(x, y, z); f.scale.set(0.5 * w * Math.max(0.2, Math.min(1, hgt)) * (2 - fl), Math.max(0.01, hgt) * fl, 0.5 * w * Math.max(0.2, Math.min(1, hgt))); }
const UPV = new THREE.Vector3(0, 1, 0);
// flame pointing along dir (world), base at (x, y, z)
function fireDir(s, name, x, y, z, len, lt, dir, w = 1) { fire(s, name, x, y, z, len, lt, w); s.P[name].quaternion.setFromUnitVectors(UPV, dir.clone().normalize()); }
// rubbing while turned by ry (palms in front of the chest in the facing direction)
function rubTurn(h, lt, x0, ry, sp = 22) { const w = Math.sin(lt * sp) * 0.05, fx = Math.sin(ry), fz = Math.cos(ry);
  for (const [sd, o] of [['L', -1], ['R', 1]]) h.reach(sd, V(x0 + fx * 0.36 + o * 0.035 * fz, 1.02 + o * w, fz * 0.36 - o * 0.035 * fx)); h.hand('L', 'pa'); h.hand('R', 'pa');
  return V(x0 + fx * 0.42, 1.02, fz * 0.42); }
function snowman(s, x, melt) { const g = s.P.snow; g.visible = true; g.position.set(x, 0, 0.1); const m = clamp(melt);
  g.userData.b.scale.set(1 + 0.25 * m, Math.max(0.02, 1 - m), 1 + 0.25 * m); g.userData.b.visible = m < 0.98; g.userData.pd.scale.set(0.4 + 1.0 * m, 1, 0.4 + 1.0 * m); g.userData.pd.visible = m > 0.05; }
function smoke(s, lt, on) { const g = s.P.smoke; g.visible = on; const p = s.hero.position;
  g.userData.items.forEach((m, i) => { const u = (lt * 0.6 + i / 4) % 1; m.position.set(p.x + Math.sin(i * 2.1) * 0.15 + u * 0.1, p.y + 1.95 + u * 0.6, p.z + 0.05); m.scale.setScalar(0.05 + 0.08 * u); }); }
function sweat(s, lt) { const g = s.P.sweat; g.visible = true; const p = s.hero.position;
  g.userData.items.forEach((m, i) => { const u = (lt * 0.9 + i / 3) % 1; m.position.set(p.x + [-0.4, 0.42, 0.33][i], p.y + 1.7 - u * 0.35, p.z + 0.2); }); }

const plan = [
  // 0) cold open: rubbing hands in the snow -> a flame column, the snowman melts, hair smoking, "…あったか♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [0.25, 1.9, 7.2], p1: [0.0, 1.5, 3.2], l0: [0.25, 1.3, 0.0], l1: [0.0, 1.4, 0.0], hold: 1.3, dur: 1.7 },
    shake: [[0.25, 0.08, 1.2]], lines: [[0.25, 1.2]],
    sfx: [[0.0, 'whoosh_swing', -12], [0.22, 'whoosh_gust', -9], [0.25, 'impact_doon', -10], [0.3, 'text_impact', -10], [1.4, 'vanish_hyun', -13], [2.3, 'text_tin', -11]],
    stamps: [{ t: 0.28, text: 'ボォォッ!!', x: 540, y: 1430, rot: -6, color: YEL, size: 88, dur: 1.3 },
      { t: 2.2, text: '…あったか♪', x: 560, y: 1420, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const tr = ease(k(lt, 1.3, 1.7)), ry = 1.1 * (1 - tr), x0 = -0.35 * (1 - tr); const h = heroAt(s, x0, 0, ry); const f = ease(k(lt, 0.22, 0.4)) * (1 - ease(k(lt, 1.1, 1.4)));
      if (lt < 1.3) { const hp = rubTurn(h, lt, x0, ry); fireDir(s, 'fire', hp.x, hp.y, hp.z, 1.5 * f, lt, V(1, -0.15, -0.05), 1.0); glow(s, 0.08 + 0.1 * f, hp.x, hp.y); glowZ(s, hp.z); }
      else { h.reach('L', V(-0.25, 1.0, 0.4)); h.reach('R', V(0.25, 1.0, 0.4)); h.hand('L', 'pa'); h.hand('R', 'pa'); glow(s, 0); }
      snowman(s, 0.95, ease(k(lt, 0.3, 1.1))); smoke(s, lt, lt > 0.5);
      if (lt < 0.25) h.face({ lid: 0.3, brow: -0.5, look: [0, -0.4], mouth: 'flat' });
      else if (lt < 1.7) h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.6], mouth: 'o', open: 0.9 });
      else h.face({ lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'smile' });
      if (lt > 2.0) h.head.rotation.z = 0.1 * ease(k(lt, 2.0, 2.4)); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#bfe6ff', '#f4fbff', '#3f6fd8'], show: [],
    cam: { p0: [0.1, 1.5, 4.6], p1: [0.1, 1.45, 4.3], l0: [0.1, 1.25, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.4, 'comic_pico', -12]],
    stamps: [{ t: 2.5, text: '2倍!?', x: 800, y: 1080, rot: 8, color: RED, size: 74, dur: 1.1 }],
    act(lt, s) { const h = heroAt(s, 0, 0); rub(h, lt); glow(s, 0.05);
      h.face(lt > 2.4 ? { lid: 0.1, brow: -0.8, browY: 1, look: [0.2, 0.1], mouth: 'o', open: 0.5 } : { lid: 0.5, brow: -0.6, browY: 1, look: [0, -0.3], mouth: 'flat' }); } },
  // 2) day 1: 2 W, +2 °C
  { sc: 'st', say: ['d1'], pre: 0.12, pal: ['#7fd08a', '#eef9ea', '#ff9a1f'], show: [], hud: ['手をこする', '1日目 2W'],
    cam: { p0: [0.0, 1.5, 4.5], p1: [0.0, 1.45, 4.2], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.2, 'comic_boyon', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1日目 [2ワット]', y: 480, size: 84, border: CY, sub: '手が＋2℃（試算）' }] : []; },
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: 'ふつうの冬の朝', x: 540, y: 1560, h: 96, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, 0, 0); rub(h, lt); glow(s, 0.06);
      h.face(lt > 1.8 ? { lid: 0.5, brow: 0.4, look: [0, 0], mouth: 'smile' } : { lid: 0.3, brow: -0.3, look: [0, -0.4], mouth: 'o', open: 0.3 }); } },
  // 3) day 2: 4 W = one heat pack
  { sc: 'st', say: ['d2'], pre: 0.12, pal: ['#ffe066', '#fffbe6', '#3f6fd8'], show: [], hud: ['2日目', '4W'], hudColor: YEL,
    cam: { p0: [0.2, 1.5, 4.5], p1: [0.2, 1.45, 4.2], l0: [0.2, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_pico', -13], [2.2, 'sparkle', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '2日目 [4ワット]', y: 480, size: 84, border: YEL, sub: '1→2→4…' }] : []; },
    note: 'カイロは鉄20gが12時間で反応と仮定（約3W）',
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: 'カイロ 約3W', x: 290, y: 1560, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 4W', x: 790, y: 1560, h: 100, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, -0.15, 0); rub(h, lt, -0.15); glow(s, 0.08, -0.15);
      const kp = s.P.kairo; kp.visible = true; const e = ease(k(lt, 0.6, 1.2)); kp.position.set(0.55, 1.25 + 0.3 * (1 - e), 0.4); kp.rotation.set(0, 0, 0.2 * Math.sin(lt * 3));
      h.face(lt > 1.6 ? { lid: 0.2, brow: 0.6, look: [0.5, 0.1], mouth: 'smile' } : { lid: 0.2, brow: -0.3, look: [0.6, 0], mouth: 'o', open: 0.4 }); } },
  // 4) day 9: cocoa hot in 2 minutes
  { sc: 'st', say: ['d9'], pre: 0.12, pal: ['#c98a5a', '#fff0e2', '#3f6fd8'], show: ['cup'], hud: ['9日目', '512W'], hudColor: YEL,
    cam: { p0: [0.0, 1.45, 4.3], p1: [0.0, 1.42, 4.0], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'countdown_tick', -14], [2.6, 'sparkle', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '9日目 [512ワット]', y: 480, size: 80, border: YEL, sub: 'ココア200mLが2分（試算）' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: '手でつつむだけ', x: 290, y: 1560, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: '2分でホット', x: 790, y: 1560, h: 100, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, 0, 0); const c = s.P.cup; c.position.set(0, 0.92, 0.38); const st = ease(k(lt, 1.2, 2.6));
      c.userData.steam.forEach((m, i) => { m.visible = st > 0.05; m.position.y = 0.28 + ((lt * 0.4 + i / 3) % 1) * 0.25; m.scale.setScalar(0.04 * st + 0.001); });
      const w = Math.sin(lt * 12) * 0.03; h.reach('L', V(-0.13, 1.0 + w, 0.38)); h.reach('R', V(0.13, 1.0 - w, 0.38)); h.hand('L', 'pa'); h.hand('R', 'pa');
      glow(s, 0.0);
      h.face(lt > 2.4 ? { lid: 0.5, brow: 0.5, look: [0, -0.3], mouth: 'smile' } : { lid: 0.2, brow: -0.2, look: [0, -0.5], mouth: 'o', open: 0.3 }); } },
  // 5) day 11: 2 kW = five heaters, the friend warms up
  { sc: 'st', say: ['d11'], pre: 0.12, pal: ['#ff9f6a', '#fff0e6', '#3f6fd8'], show: [], hero2: true, hud: ['11日目', '2,048W'], hudColor: YEL,
    cam: { p0: [-0.3, 1.6, 5.4], p1: [-0.3, 1.55, 5.0], l0: [-0.3, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'comic_pico', -14], [0.8, 'comic_pico', -14], [1.0, 'comic_pico', -14], [2.4, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[2千ワット]', y: 480, size: 84, border: YEL, sub: '電気ストーブ400W×5台（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: 'ふつう ストーブ', x: 280, y: 1560, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 手だけ', x: 790, y: 1560, h: 100, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, 0.35, 0); rub(h, lt, 0.35, 1.02, 18); glow(s, 0.12, 0.35);
      const hg = s.P.heat; hg.visible = true; hg.position.set(0, 0, -1.1); hg.userData.items.forEach((m, i) => { const e = ease(k(lt, 0.4 + i * 0.2, 0.7 + i * 0.2)); m.visible = e > 0; m.position.set(-1.5 + i * 0.75, 0, 0); m.scale.setScalar(Math.max(0.01, e)); });
      h.face(lt > 2.2 ? { lid: 0.3, brow: 0.7, look: [-0.3, 0], mouth: 'smile' } : { lid: 0.2, brow: -0.2, look: [-0.5, 0], mouth: 'o', open: 0.3 });
      s.hero2.position.set(-0.6, 0, 0.3); s.hero2.rotation.set(0, 0.35, 0); const h2 = s.hero2.userData;
      h2.reach('L', V(-0.35, 1.05, 0.65)); h2.reach('R', V(-0.2, 1.05, 0.65)); h2.hand('L', 'pa'); h2.hand('R', 'pa');
      h2.face(lt > 1.5 ? { lid: 0.6, brow: 0.5, look: [0.6, 0], mouth: 'smile' } : { lid: 0.3, brow: -0.6, browY: 1, look: [0.6, 0], mouth: 'flat' }); } },
  // 6) day 12: 4 kW -> flame, snowman melts (cold open recall)
  { sc: 'st', say: ['d12'], pre: 0.12, pal: HOOK, show: [], hud: ['12日目', '4,096W'], hudColor: RED,
    cam: { p0: [0.25, 1.8, 6.9], p1: [0.25, 1.7, 6.4], l0: [0.25, 1.3, 0.0] },
    shake: [[0.6, 0.06, 1.0]], lines: [[0.6, 1.0]],
    sfx: [[0.3, 'text_pa', -10], [0.55, 'whoosh_gust', -10], [0.6, 'impact_doon', -11], [1.8, 'vanish_hyun', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '12日目 [4千ワット]', y: 440, size: 78, border: RED, sub: '1日目の2,048倍（試算）' }] : []; },
    stamps: [{ t: 0.62, text: 'ボォォッ!!', x: 540, y: 1430, rot: -6, color: YEL, size: 76, dur: 1.2 }],
    act(lt, s) { const h = heroAt(s, -0.35, 0, 1.1); const f = ease(k(lt, 0.55, 0.75));
      const hp = rubTurn(h, lt, -0.35, 1.1); fireDir(s, 'fire', hp.x, hp.y, hp.z, 1.45 * f, lt, V(1, -0.15, -0.05), 1.0); glow(s, 0.08 + 0.1 * f, hp.x, hp.y); glowZ(s, hp.z);
      snowman(s, 0.95, ease(k(lt, 0.8, 2.4))); smoke(s, lt, lt > 1.0);
      h.face(lt > 2.6 ? { lid: 0.5, brow: 0.6, look: [0, 0], mouth: 'smile' } : lt > 0.6 ? { lid: 0, brow: -1, browY: 1, look: [0.4, 0.2], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: -0.3, look: [0, -0.3], mouth: 'flat' }); } },
  // 7) twist: the hottest thing is your own hands
  { sc: 'st', say: ['but'], pal: ['#3a2140', '#4a2c52', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const h = heroAt(s, 0, 0); h.reach('L', V(-0.18, 1.15, 0.42)); h.reach('R', V(0.18, 1.15, 0.42)); h.hand('L', 'pa'); h.hand('R', 'pa');
      glow(s, 0.0); smoke(s, lt, true);
      h.face({ lid: 0, brow: -1, browY: 1, look: [0, -0.5], mouth: 'o', open: 0.9 }); } },
  // 8) day 4: palms 49 °C
  { sc: 'st', say: ['burn'], pre: 0.12, pal: ['#e8574f', '#ffe9e6', '#ffd23a'], show: [], hud: ['4日目', '手のひら'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.4], p1: [0.0, 1.45, 4.1], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_shock2', -12], [2.6, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '手のひら [49℃]', y: 480, size: 84, border: RED, sub: '33℃＋16℃（試算）' }] : []; },
    note: 'NITE：50℃は2〜3分・44℃は3〜4時間でやけど',
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: 'お風呂 40℃', x: 290, y: 1560, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 49℃', x: 790, y: 1560, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const h = heroAt(s, 0, 0); const sh = lt > 0.9 ? Math.sin(lt * 30) * 0.05 * (1 - k(lt, 0.9, 2.0)) : 0;
      if (lt < 0.9) { rub(h, lt); glow(s, 0.06, 0, 1.02, '#ff5a3a'); }
      else { h.reach('L', V(-0.25 + sh, 1.25, 0.4)); h.reach('R', V(0.25 - sh, 1.25, 0.4)); h.hand('L', 'pa'); h.hand('R', 'pa'); glow(s, 0); }
      h.face(lt > 0.9 ? { lid: 0, brow: -1, browY: 1, look: [0, -0.3], mouth: 'o', open: 0.8 } : { lid: 0.4, brow: -0.3, look: [0, -0.4], mouth: 'flat' }); } },
  // 9) day 5: handshake at 65 °C
  { sc: 'st', say: ['shake'], pre: 0.12, pal: ['#6b5bd8', '#ebe8ff', '#ff9a1f'], show: [], hero2: true, hud: ['5日目', '握手'], hudColor: RED,
    cam: { p0: [0.0, 1.55, 5.0], p1: [0.0, 1.5, 4.6], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_shock2', -10], [1.3, 'whoosh_swing', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '握手 [65℃]', y: 480, size: 84, border: RED, sub: '33℃＋32℃（試算）' }] : []; },
    stamps: [{ t: 1.25, text: 'アチチ!!', x: 300, y: 1380, rot: -8, color: RED, size: 72, dur: 1.4 }],
    act(lt, s) { const h = heroAt(s, 0.5, 0, -0.35); const h2 = s.hero2.userData; const jump = ease(k(lt, 1.2, 1.4)) * (1 - ease(k(lt, 1.6, 2.0)));
      s.hero2.position.set(-0.55, 0.35 * jump, 0.1); s.hero2.rotation.set(0, 0.35, 0);
      if (lt < 1.2) { h.reach('L', V(0.0, 0.95, 0.35)); h2.reach('R', V(-0.02, 0.95, 0.35)); h.hand('L', 'pa'); h2.hand('R', 'pa');
        h2.face({ lid: 0.3, brow: 0.4, look: [0.6, 0], mouth: 'smile' }); }
      else { h.reach('L', V(0.05, 0.95, 0.35)); h.hand('L', 'pa'); h2.arm('R', 2.8, 0.5, 0.3); h2.arm('L', 2.6, 0.6, 0.3); h2.hand('R', 'pa'); h2.hand('L', 'pa');
        h2.face({ lid: 0, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.9 }); }
      h.arm('R', 0.4, 0.3, 1.0); h.hand('R', 'pa');
      h.face(lt > 1.4 ? { lid: 0.2, brow: -0.8, browY: 1, look: [-0.6, 0], mouth: 'o', open: 0.5 } : { lid: 0.3, brow: 0.4, look: [-0.6, 0], mouth: 'smile' }); } },
  // 10) day 9: palms 545 °C, the paper catches fire
  { sc: 'st', say: ['fire'], pre: 0.12, pal: ['#3f7fd8', '#e2edff', '#ffd23a'], show: [], hud: ['9日目', '545℃'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.4], p1: [0.0, 1.45, 4.1], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'whoosh_gust', -12], [1.7, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '手のひら [545℃]', y: 480, size: 84, border: RED, sub: '33℃＋512℃（試算）' }] : []; },
    note: '紙の発火点は約450℃',
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: '紙 約450℃', x: 290, y: 1560, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 545℃', x: 790, y: 1560, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const h = heroAt(s, 0, 0); const p = s.P.paper; p.visible = true; const burnt = ease(k(lt, 1.6, 3.2));
      h.reach('L', V(-0.14, 1.0, 0.42)); h.reach('R', V(0.14, 1.0, 0.42)); h.hand('L', 'pa'); h.hand('R', 'pa');
      p.position.set(0, 1.08 - 0.1 * burnt, 0.46); p.scale.set(1, Math.max(0.05, 1 - 0.9 * burnt), 1); p.material.color.set(burnt > 0.5 ? '#6b5a48' : '#fbfbf5');
      s.P.fire2.rotation.set(0, 0, 0); fire(s, 'fire2', 0, 1.0 + 0.2 * (1 - burnt), 0.48, lt > 1.6 ? 0.45 * (1 - 0.6 * burnt) : 0, lt, 0.7);
      h.face(lt > 1.6 ? { lid: 0, brow: -1, browY: 1, look: [0, -0.4], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.2, look: [0, -0.4], mouth: 'flat' }); } },
  // 11) good / bad news: no heating bill / 30 bowls of rice an hour
  { sc: 'st', say: ['goodbad'], pre: 0.12, pal: ['#5ac8b0', '#e4f7f2', '#ffd23a'], show: [], hud: ['11日目', '2,048W'], hudColor: RED,
    cam: { p0: [-0.05, 1.55, 5.5], p1: [-0.05, 1.5, 5.2], l0: [-0.05, 1.3, 0] },
    sfx: [[0.3, 'sparkle', -12], [2.3, 'impact_don', -11], [3.4, 'comic_shock2', -12]],
    cards(lt) { const b = this.lt.goodbad + 2.2; return lt > 0.3 ? [lt < b ? { t: 0.3, text: 'いいニュース 暖房代[ゼロ]', y: 480, size: 68, border: CY } : { t: b, text: '1時間 [ごはん30杯分]', y: 480, size: 72, border: RED, sub: '筋肉の効率25%と仮定（試算）' }] : []; },
    note: 'ごはん1杯234kcalで計算',
    act(lt, s) { const b = 2.3; const h = heroAt(s, 0.4, 0); const t = s.P.table; t.visible = true; t.position.set(-0.5, 0, 0.1);
      const o = s.P.onigiri; o.visible = lt > b; o.position.set(-0.5, TOP + 0.02, 0.1); o.scale.setScalar(0.85);
      o.userData.items.forEach((m, i) => m.visible = lt > b + i * 0.04);
      if (lt < b) { rub(h, lt, 0.4); glow(s, 0.1, 0.4); h.face({ lid: 0.5, brow: 0.6, look: [0, 0], mouth: 'smile' }); }
      else { rub(h, lt, 0.4, 0.98, 9, 0.03); glow(s, 0.1, 0.4, 1.0); sweat(s, lt); h.face({ lid: 0.65, brow: -1, browY: 1, look: [-0.5, -0.2], mouth: 'o', open: 0.5 }); h.body.rotation.x = 0.12; } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.45, 4.6], p1: [0.05, 1.45, 4.4], l0: [0, 1.25, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'カイロでいい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, 0, 0); rub(h, lt, 0, 1.02, 10, 0.04); glow(s, 0.06);
      h.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); h.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも手をこする熱が', '毎日[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['手をこする', '×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
