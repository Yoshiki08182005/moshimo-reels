// ep81_mikan2x (pop / arm A2 食べる・飲む量が倍々): もしもみかんを食べる量が毎日2倍になったら？
// 型は sp_geppu2x / ep80。台本・数字・小道具は自作。
// 前提（試算）: n日目 = 2^(n-1)個、みかん1個 100g（可食部80g）。
//   成分は 日本食品標準成分表（八訂）うんしゅうみかん じょうのう：49kcal・ビタミンC 32mg・水分 約87g /100g
//   4日目 8個（手のひらが黄色くなる＝柑皮症。β-クリプトキサンチンによる・一時的）
//   6日目 32個 → ビタミンC 819mg ＝ 成人の推奨量100mg（日本人の食事摂取基準2020）の約8倍
//   8日目 128個 = 12.8kg ≒ 10kg箱 1箱強 / 11日目 1024個 = 102kg（体重60kgより重い）
//   9日目 256個 → 水分 17.8L ＝ 2Lボトル9本 / 12日目 2048個×30秒 = 17.1時間
//   34日目 2^33 = 85.9億個 = 85.9万t ＞ 日本の1年の収穫量 65.6万t（農林水産省 令和7年産）
import { run, THREE, V, clamp, ease, canvasTex } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep81_mikan2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)', ORG = '#ff9a1f';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffb45a', '#fff1dc', '#3f6fd8'];
const tex = (w, h, draw) => new THREE.MeshBasicMaterial({ map: canvasTex(w, h, draw), transparent: true });
function plate(w, h, pw, ph, draw) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), tex(pw, ph, draw)); }
const NM = 34, TOP = 0.5;
const mikan = (p, r = 0.075, leaf = true) => { const g = G(); sph(r, M(ORG, 0.55), 0, r * 0.88, 0, g, 1, 0.88, 1); if (leaf) { sph(r * 0.18, '#3f7a2a', 0, r * 1.72, 0, g); sph(r * 0.3, '#4f9a35', r * 0.3, r * 1.72, 0, g, 1, 0.3, 0.6); } if (p) p.add(g); return g; };

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // kotatsu: quilt + board
  { const g = G(); rbox(1.6, 0.44, 1.3, 0.12, '#d9534f', 0, 0.22, 0, g); rbox(1.62, 0.06, 1.32, 0.03, '#f0c05a', 0, 0.06, 0, g);
    rbox(1.2, 0.05, 0.9, 0.02, '#c98f4a', 0, 0.47, 0, g); reg('kotatsu', g); }
  // mikan pool on the board
  { const g = G(); g.userData.items = []; for (let i = 0; i < NM; i++) g.userData.items.push(mikan(g)); reg('mk', g); }
  // one mikan in hand / on head
  reg('m1', mikan(null, 0.085)); reg('m2', mikan(null, 0.085));
  // pile (cone of mikans, radius 1.2, height ~1.25 at scale 1)
  { const g = G(); g.userData.items = []; const R = 1.2, L = 7;
    for (let l = 0; l < L; l++) { const rl = R * (1 - l / L), n = Math.max(1, Math.round((rl / 0.12) ** 2 * 0.55));
      for (let i = 0; i < n; i++) { const a = i * 2.39996, r = rl * Math.sqrt((i + 0.5) / n); const m = sph(0.11, M(i % 5 ? ORG : '#ffab33', 0.55), Math.cos(a) * r, 0.1 + l * 0.18, Math.sin(a) * r, g, 1, 0.88, 1);
        m.userData.to = m.position.clone(); g.userData.items.push(m); } }
    reg('pile', g); }
  // cardboard box of mikans
  { const g = G(); rbox(0.8, 0.46, 0.5, 0.03, '#c9955a', 0, 0.23, 0, g);
    const lb = plate(0.5, 0.2, 250, 100, (c) => { c.fillStyle = '#fff6e6'; c.fillRect(0, 0, 250, 100); c.fillStyle = '#e2701a'; c.font = 'bold 64px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('みかん', 125, 54); });
    lb.position.set(0, 0.25, 0.252); g.add(lb);
    for (let i = 0; i < 10; i++) mikan(g, 0.075, false).position.set(-0.27 + (i % 5) * 0.135, 0.42, i < 5 ? -0.1 : 0.1); reg('box', g); }
  // yellow palms
  { const g = G(); g.userData.items = [0, 1].map(() => sph(0.075, M('#ffc21a', 0.4), 0, 0, 0, g, 1, 1, 0.5)); reg('palms', g); }
  // belly
  reg('belly', sph(0.33, M('#ffc533', 0.62), 0, 0, 0, null, 1, 1, 0.8));
  // 9 bottles (2 L)
  { const g = G(); g.userData.items = [];
    for (let i = 0; i < 9; i++) { const b = G(); cyl(0.09, 0.09, 0.4, M('#d8f2ff', 0.2), 0, 0.2, 0, b); cyl(0.091, 0.091, 0.1, '#ff9a1f', 0, 0.22, 0, b); cyl(0.09, 0.03, 0.08, M('#d8f2ff', 0.2), 0, 0.44, 0, b); cyl(0.03, 0.03, 0.04, '#3f7a2a', 0, 0.5, 0, b); g.add(b); g.userData.items.push(b); }
    reg('bottles', g); }
  // peels
  { const g = G(); g.userData.items = []; for (let i = 0; i < 26; i++) { const p = sph(0.07, M('#ff8a10', 0.7), 0, 0, 0, g, 1, 0.2, 0.7); p.rotation.y = i * 1.3; g.userData.items.push(p); } reg('peels', g); }
}

function heroAt(s, x = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, 0, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
// hero sitting in the kotatsu
function kota(s, x = 0) { const kt = s.P.kotatsu; kt.visible = true; kt.position.set(x, 0, 0.15); const h = heroAt(s, x, -0.6); s.hero.position.y = -0.3; return h; }
// n mikans heaped on the board
function heap(s, n, x0 = 0, ap = 1) { const g = s.P.mk; g.visible = true; g.position.set(x0, TOP, 0.2);
  let i = 0, l = 0; g.userData.items.forEach(m => m.visible = false);
  const layers = [[20, 0.42], [10, 0.3], [4, 0.15]];
  for (const [cnt, rad] of layers) { for (let j = 0; j < cnt && i < n; j++, i++) { const m = g.userData.items[i]; const nn = Math.min(cnt, n - (i - j));
      const a = j * 2.39996, r = nn === 1 ? 0 : rad * Math.sqrt((j + 0.5) / nn); const e = ease(k(ap * n, i, i + 1));
      m.visible = e > 0; m.position.set(Math.cos(a) * r * 1.15, l * 0.12 + (1 - e) * 0.6, Math.sin(a) * r * 0.8); m.rotation.y = i; m.scale.setScalar(Math.max(0.01, e)); } l++; } }
// pile pours in from the sky: each mikan falls between t0 and t0+dur (bottom first)
function pour(s, lt, t0, dur, x = 0, z = -1.9, sc = 1.5) { const p = s.P.pile; p.visible = true; p.position.set(x, 0, z); p.scale.setScalar(sc);
  const it = p.userData.items, N = it.length;
  it.forEach((m, i) => { const ts = t0 + (i / N) * dur + ((i * 0.37) % 1) * 0.15, e = k(lt, ts, ts + 0.35); m.visible = e > 0; if (!m.visible) return;
    m.position.copy(m.userData.to); m.position.y += 4 * (1 - e * e); m.rotation.set(e * 5 + i, i, 0); }); }

const plan = [
  // 0) cold open: a whole year of Japan's mikans pours down behind the kotatsu -> one lands on his head, "…あまっ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [0.0, 1.7, 6.6], p1: [0.0, 1.2, 2.9], l0: [0.0, 1.2, -0.6], l1: [0.0, 1.05, -0.4], hold: 1.4, dur: 1.6 },
    shake: [[0.1, 0.07, 1.4]], lines: [[0.1, 1.3]],
    sfx: [[0.05, 'quake', -10], [0.1, 'text_impact', -10], [0.3, 'comic_fall', -12], [1.95, 'comic_boyon', -11], [2.4, 'text_tin', -11]],
    stamps: [{ t: 0.12, text: 'ドサドサドサッ!!', x: 540, y: 1430, rot: -6, color: YEL, size: 80, dur: 1.4 },
      { t: 2.25, text: '…あまっ♪', x: 560, y: 1420, rot: -5, color: '#ffffff', size: 64, dur: 0.75 }],
    act(lt, s) { const h = kota(s); pour(s, lt, 0.0, 1.3); heap(s, 20);
      const m = s.P.m1; m.visible = true; const f = ease(k(lt, 1.5, 1.95)); m.position.set(0, -0.3 + 1.44 + 0.42 + 3 * (1 - f) + (lt > 1.95 ? 0.04 * Math.abs(Math.sin((lt - 1.95) * 12)) * Math.exp(-(lt - 1.95) * 5) : 0) - 0.06, -0.6); m.scale.setScalar(1.3);
      h.reach('L', V(-0.25, 0.6, 0.0)); h.hand('L', 'pa'); h.reach('R', V(0.15, 0.62, -0.05)); h.hand('R', 'gu');
      if (lt < 1.4) h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.3], mouth: 'o', open: 0.7 });
      else h.face({ lid: 0.55, brow: 0.4, look: [0, 0], mouth: 'smile' });
      if (lt > 2.0) h.head.rotation.z = 0.1 * ease(k(lt, 2.0, 2.4)); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6a', '#fff6e0', '#d84f3f'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.2, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.4, 'comic_pico', -12]],
    stamps: [{ t: 2.5, text: '2倍!?', x: 800, y: 1080, rot: 8, color: RED, size: 74, dur: 1.1 }],
    act(lt, s) { const h = kota(s); heap(s, 1); const a = lt > 2.4;
      h.reach('R', V(0.3, 0.6, 0.0)); h.hand('R', 'pa'); h.arm('L', 0.6, 0.3, 1.2); h.hand('L', 'gu');
      h.face(a ? { lid: 0.1, brow: -0.8, browY: 1, look: [0.2, 0.1], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: 0.2, look: [0.3, -0.3], mouth: 'smile' }); } },
  // 2) day 1: one mikan
  { sc: 'st', say: ['d1'], pre: 0.12, pal: ['#7fd08a', '#eef9ea', '#ff9a1f'], show: [], hud: ['みかん', '1日目 1個'],
    cam: { p0: [0.0, 1.45, 4.2], p1: [0.0, 1.4, 3.9], l0: [0.0, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_eat', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1日目 [1個]', y: 480, size: 84, border: CY, sub: 'みかん1個＝約100g' }] : []; },
    tags(lt) { const t0 = 1.5; return lt > t0 ? [{ t: t0, text: 'ふつうの冬', x: 540, y: 1560, h: 96, bg: YEL }] : []; },
    act(lt, s) { const h = kota(s); const m = s.P.m1; m.visible = true;
      const hp = V(-0.22, 1.05 + 0.1 * Math.sin(lt * 2), -0.15); h.reach('L', hp); h.hand('L', 'gu'); m.position.copy(h.handPos('L')).add(V(0, 0.02, 0.08));
      h.arm('R', 0.5, 0.4, 1.0); h.hand('R', 'pa'); h.face({ lid: 0.4, brow: 0.3, look: [-0.4, -0.1], mouth: 'smile' }); } },
  // 3) day 4: 8 -> yellow palms
  { sc: 'st', say: ['d4'], pre: 0.12, pal: ['#ffe066', '#fffbe6', '#3f6fd8'], show: [], hud: ['4日目', '8個'], hudColor: YEL,
    cam: { p0: [0.0, 1.4, 4.0], p1: [0.0, 1.35, 3.6], l0: [0.0, 1.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_pico', -13], [2.2, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '4日目 [8個]', y: 480, size: 84, border: YEL, sub: '1→2→4→8' }] : []; },
    note: '柑皮症：色素で黄色くなる（一時的）',
    tags(lt) { const t0 = 2.1; return lt > t0 ? [{ t: t0, text: '手のひらが黄色', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 2.2, text: 'えっ!?', x: 800, y: 1100, rot: 8, color: RED, size: 66, dur: 1.0 }],
    act(lt, s) { const h = kota(s); heap(s, 8, 0, ease(k(lt, 0.3, 1.2)));
      const up = ease(k(lt, 1.8, 2.2));
      if (up > 0) { h.arm('L', 1.3 * up + 0.3, 0.2, 1.3); h.arm('R', 1.3 * up + 0.3, 0.2, 1.3); h.hand('L', 'pa'); h.hand('R', 'pa');
        const pm = s.P.palms; pm.visible = true; pm.position.set(0, 0, 0); ['L', 'R'].forEach((sd, i) => pm.userData.items[i].position.copy(h.handPos(sd)).add(V(0, 0.02, 0.04)));
        h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.7 }); }
      else { h.reach('L', V(-0.2, 0.62, 0.05)); h.reach('R', V(0.2, 0.62, 0.05)); h.hand('L', 'gu'); h.hand('R', 'gu'); h.face({ lid: 0.3, brow: 0.3, look: [0, -0.5], mouth: 'smile' }); } } },
  // 4) day 6: 32 -> vitamin C x8 (you vs normal)
  { sc: 'st', say: ['d6'], pre: 0.12, pal: ['#5ac8b0', '#e4f7f2', '#ffd23a'], show: [], hero2: true, hud: ['6日目', '32個'], hudColor: YEL,
    cam: { p0: [0.0, 1.5, 5.0], p1: [0.0, 1.45, 4.6], l0: [0.0, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_pico', -13], [1.3, 'comic_pico', -13], [2.6, 'sparkle', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '6日目 [32個]', y: 480, size: 84, border: YEL, sub: 'ビタミンC 819mg（試算）' }] : []; },
    note: '推奨量100mg/日（食事摂取基準2020）',
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: 'ふつう 1日分', x: 270, y: 1560, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 8倍', x: 790, y: 1560, h: 96, bg: YEL }] : []; },
    act(lt, s) { const h = kota(s, 0.5); heap(s, 32, 0, ease(k(lt, 0.4, 1.8))); s.P.mk.position.x = 0.5;
      h.reach('L', V(0.2, 0.75, -0.05)); h.hand('L', 'gu'); h.reach('R', V(0.8, 0.75, 0.0)); h.hand('R', 'gu');
      h.face(lt > 2.3 ? { lid: 0.2, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.3, brow: 0.2, look: [0, -0.5], mouth: 'o', open: 0.3 });
      s.hero2.position.set(-0.8, 0, 0.3); s.hero2.rotation.set(0, 0.35, 0); const h2 = s.hero2.userData; const m = s.P.m2; m.visible = true;
      h2.reach('R', V(-0.5, 1.0, 0.55)); h2.hand('R', 'gu'); m.position.copy(h2.handPos('R')).add(V(0, 0.03, 0.08)); h2.face({ lid: 0.3, brow: -0.3, look: [0.6, 0], mouth: 'flat' }); } },
  // 5) day 8: 128 = a whole box a day
  { sc: 'st', say: ['d8'], pre: 0.12, pal: ['#ff8a5a', '#ffeee4', '#3f6fd8'], show: [], hud: ['8日目', '128個'], hudColor: YEL,
    cam: { p0: [0.0, 1.5, 4.6], p1: [0.0, 1.45, 4.2], l0: [0.0, 1.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'impact_don', -13], [2.5, 'comic_eat', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '8日目 [128個]', y: 480, size: 84, border: YEL, sub: '約13キロ（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: '段ボール1箱を1日で', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, 0, -0.2); const b = s.P.box; b.visible = true; const d = ease(k(lt, 0.7, 1.0));
      b.position.set(0, 0.48 + 1.5 * (1 - d), 0.22); b.rotation.set(0, 0, 0);
      h.reach('L', V(-0.42, 0.75, 0.2)); h.reach('R', V(0.42, 0.75, 0.2)); h.hand('L', 'pa'); h.hand('R', 'pa');
      h.face(lt > 2.2 ? { lid: 0.35, brow: 0.5, look: [0, 0], mouth: 'smile' } : { lid: 0.1, brow: -0.7, browY: 1, look: [0, -0.4], mouth: 'o', open: 0.5 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#3a2140', '#4a2c52', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const h = heroAt(s, 0, 0); h.arm('L', 1.2, 0.3, 1.5); h.arm('R', 1.2, 0.3, 1.5); h.hand('L', 'pa'); h.hand('R', 'pa');
      h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) day 9: 18 L of water -> belly
  { sc: 'st', say: ['water'], pre: 0.12, pal: ['#3f7fd8', '#e2edff', '#ffd23a'], show: [], hud: ['9日目', '256個'], hudColor: RED,
    cam: { p0: [0.0, 1.45, 4.8], p1: [0.0, 1.4, 4.4], l0: [0.0, 1.05, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_pico', -14], [1.5, 'comic_pico', -14], [1.8, 'comic_pico', -14], [3.0, 'comic_boyon', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '水分 [18リットル]', y: 480, size: 80, border: RED, sub: '256個×可食部80g×水分87%（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: '2Lボトル9本分', x: 540, y: 1560, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const h = heroAt(s, 0, -0.3); const bl = s.P.belly; bl.visible = true; const g = ease(k(lt, 1.0, 3.0));
      bl.position.set(0, 0.72, -0.3 + 0.1 + 0.12 * g); bl.scale.set(0.33 * (0.8 + 0.5 * g), 0.33 * (0.8 + 0.4 * g), 0.33 * (0.6 + 0.7 * g)); bl.position.y += 0.01 * Math.sin(lt * 9) * g;
      const bt = s.P.bottles; bt.visible = true; bt.position.set(0, 0, 0.55);
      bt.userData.items.forEach((b, i) => { const ap = ease(k(lt, 1.0 + i * 0.15, 1.2 + i * 0.15)); b.visible = ap > 0; b.position.set((i - 4) * 0.24, 0, i % 2 ? 0.1 : -0.05); b.scale.setScalar(ap); });
      h.reach('L', V(-0.25, 0.78, 0.15)); h.reach('R', V(0.25, 0.78, 0.15)); h.hand('L', 'pa'); h.hand('R', 'pa');
      h.face(lt > 2.6 ? { lid: 0.4, brow: -0.9, browY: 1, look: [0, -0.3], mouth: 'o', open: 0.4 } : { lid: 0.2, brow: -0.5, look: [0, -0.5], mouth: 'flat' }); } },
  // 6) day 11: 1024 = heavier than you
  { sc: 'st', say: ['d11'], pre: 0.12, pal: ['#c0506a', '#ffe8ee', '#ffd23a'], show: [], hud: ['11日目', '1024個'], hudColor: RED,
    cam: { p0: [0.15, 1.6, 5.4], p1: [0.15, 1.55, 5.0], l0: [0.15, 1.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'comic_fall', -13], [2.6, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[1024個]＝約102キロ', y: 480, size: 74, border: RED, sub: '1個100gで計算（試算）' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: 'あなた 約60キロ', x: 300, y: 1560, h: 80, bg: '#ffffff' }, { t: t0 + 0.3, text: 'みかん 102キロ', x: 780, y: 1560, h: 96, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const h = heroAt(s, -0.5, 0.3, 0.35); pour(s, lt, 0.4, 1.0, 0.75, -0.2, 0.62);
      h.arm('L', 0.3, 0.5, 0.2); h.hand('L', 'pa'); h.reach('R', V(0.1, 1.15, 0.55)); h.hand('R', 'pa');
      h.face(lt > 2.4 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0.2], mouth: 'o', open: 0.8 } : { lid: 0.2, brow: -0.4, look: [0.6, 0.3], mouth: 'o', open: 0.4 }); } },
  // 9) peeling: day 12 = 17 hours
  { sc: 'st', say: ['peel'], pre: 0.12, pal: ['#6b5bd8', '#ebe8ff', '#ff9a1f'], show: ['clock'], hud: ['12日目', '2048個'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.6], p1: [0.0, 1.45, 4.2], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'countdown_tick', -14], [2.6, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '皮むき [17時間]', y: 480, size: 80, border: RED, sub: '2048個×30秒（試算）' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: '寝る時間がない', x: 540, y: 1560, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const h = kota(s); heap(s, 20); const c = s.P.clock; c.position.set(0.95, 1.9, -0.9);
      const sp = ease(k(lt, 0.8, 3.2)); c.userData.hh.rotation.z = -sp * 17 / 12 * Math.PI * 2; c.userData.mh.rotation.z = -sp * 17 * Math.PI * 2;
      const pe = s.P.peels; pe.visible = true; pe.position.set(0, TOP + 0.02, 0.2);
      pe.userData.items.forEach((p, i) => { const ap = k(lt, 0.5 + i * 0.1, 0.6 + i * 0.1); p.visible = ap > 0; const a = i * 2.4, r = 0.2 + (i % 5) * 0.08; p.position.set(Math.cos(a) * r * 1.2 - 0.0, 0.14 + (i % 3) * 0.02, Math.sin(a) * r * 0.6); });
      const m = s.P.m1; m.visible = true; const w = Math.sin(lt * 14) * 0.03; h.reach('L', V(-0.16, 0.78, 0.0)); h.reach('R', V(0.12 + w, 0.8, 0.0)); h.hand('L', 'gu'); h.hand('R', 'gu');
      m.position.copy(h.handPos('L')).add(V(0.06, 0.0, 0.08));
      h.face(lt > 2.4 ? { lid: 0.6, brow: -1, browY: 1, look: [0, -0.3], mouth: 'o', open: 0.3 } : { lid: 0.3, brow: -0.3, look: [0, -0.5], mouth: 'flat' }); } },
  // 10) day 34: Japan's whole year in one day (cold open recall)
  { sc: 'st', say: ['jp'], pre: 0.12, pal: HOOK, show: [], hud: ['34日目', '86億個'], hudColor: RED,
    cam: { p0: [0.0, 1.8, 6.8], p1: [0.0, 1.6, 6.0], l0: [0.0, 1.3, -0.6] },
    shake: [[0.8, 0.06, 1.4]], lines: [[0.8, 1.4]],
    sfx: [[0.3, 'text_pa', -10], [0.8, 'quake', -10], [0.85, 'text_impact', -11], [1.2, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '日本の[1年分]を1日で', y: 420, size: 74, border: RED, sub: '86億個＝86万トン（試算）' }] : []; },
    note: '収穫量65.6万t（農林水産省 令和7年産）',
    stamps: [{ t: 0.9, text: 'ドサドサドサッ!!', x: 540, y: 1430, rot: -6, color: YEL, size: 76, dur: 1.4 }],
    act(lt, s) { const h = kota(s); pour(s, lt, 0.8, 1.3); heap(s, 34);
      h.reach('L', V(-0.25, 0.6, 0.0)); h.hand('L', 'pa'); h.reach('R', V(0.15, 0.62, -0.05)); h.hand('R', 'gu');
      h.face(lt > 2.6 ? { lid: 0.55, brow: 0.4, look: [0, 0], mouth: 'smile' } : { lid: 0, brow: -1, browY: 1, look: [0, 0.3], mouth: 'o', open: 0.7 }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.45, 4.6], p1: [0.05, 1.45, 4.4], l0: [0, 1.2, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: '食べたい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: '1個でいい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { const h = kota(s); heap(s, 1); const m = s.P.m1; m.visible = true;
      h.reach('R', V(0.3, 1.25, 0.0)); h.hand('R', 'gu'); m.position.copy(h.handPos('R')).add(V(0, 0.03, 0.08));
      h.arm('L', 1.5, 0.6, 0.8); h.hand('L', 'pa'); h.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); h.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
// reset the per-character extras every frame
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしもみかんを食べる量が', '毎日[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['みかん', '×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
