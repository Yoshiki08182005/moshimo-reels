// ep82_jump10x (pop / arm B 体の能力が一発で10倍): もしもジャンプ力が10倍になったら？
// 型は sp_geppu2x / ep80。台本・数字・小道具は自作。
// 前提（試算）: ふつうの垂直とび 50cm（大人の目安と仮定）。ジャンプ力10倍＝跳べる高さ10倍。空気抵抗なし。g=9.8
//   10倍 5m（2階のベランダ 約3m）/ 100倍 50m（1階3.1mで16階）/ 1000倍 500m（東京タワー 333m）
//   とび出す速さ v=√(2gh)：50m→31.3m/s＝時速113km（着地も同じ）/ 500m→99m/s＝時速356km（風速99m）
//   猛烈な台風＝最大風速54m/s以上（気象庁）→ 99/54 ≒ 1.8倍
//   踏み切りの力：しゃがみ40cmで加速 → 床にかかる力＝体重×(h/0.4+1)。10倍：60kg×13.5＝810kg（軽自動車 約800〜900kg）
//   天井 2.4m：10倍だと 10cm跳ねただけで 1m 上がる → 頭（1.7m）が 2.7m に
import { run, THREE, V, clamp, ease, canvasTex } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep82_jump10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffb36b', '#fff1e0', '#3f6fd8'];
const SKY = ['#7fc8ff', '#eaf6ff', '#7fc8ff'];
const tex = (w, h, draw) => new THREE.MeshBasicMaterial({ map: canvasTex(w, h, draw), transparent: true });
function plate(w, h, pw, ph, draw) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), tex(pw, ph, draw)); }
const windows = (cols, rows, bg, win) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = win;
  const cw = W / cols, rh = H / rows; for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) c.fillRect(i * cw + cw * 0.2, r * rh + rh * 0.22, cw * 0.6, rh * 0.56); };

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // ceiling: 5x3 tiles (center tiles can fly away)
  { const g = G(); g.userData.items = [];
    for (let i = 0; i < 15; i++) { const x = (i % 5 - 2) * 0.72, z = Math.floor(i / 5) * 0.72 - 0.9; const t = rbox(0.7, 0.08, 0.7, 0.02, '#f4efe6', x, 0, z, g); t.userData.p = [x, z]; g.userData.items.push(t); }
    reg('ceil', g); }
  // crater (dark disc + ring) / bump
  { const g = G(); cyl(0.7, 0.7, 0.012, M('#6b5a48', 0.95), 0, 0.006, 0, g); const r = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.06, 8, 32), M('#b49a7a', 0.9)); r.rotation.x = Math.PI / 2; r.position.y = 0.02; g.add(r); reg('crater', g); }
  reg('bump', sph(0.09, M('#ff7a6b', 0.5)));
  reg('chip', rbox(0.3, 0.05, 0.3, 0.02, '#f4efe6'));
  // two-storey house with balcony (diorama scale: hero 0.42)
  { const g = G(); rbox(1.7, 2.8, 0.6, 0.04, '#fff3df', 0, 1.4, -0.2, g);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.7, 4), M('#d84f3f', 0.7)); roof.rotation.y = Math.PI / 4; roof.position.set(0, 3.15, -0.2); roof.scale.set(1, 1, 0.5); roof.castShadow = true; g.add(roof);
    const w1 = plate(1.2, 0.5, 240, 100, windows(3, 1, '#fff3df', '#8fd0ff')); w1.position.set(0, 0.85, 0.105); g.add(w1);
    const w2 = plate(1.2, 0.5, 240, 100, windows(3, 1, '#fff3df', '#8fd0ff')); w2.position.set(0, 2.1, 0.105); g.add(w2);
    rbox(1.2, 0.08, 0.5, 0.02, '#c9ced6', 0, 1.36, 0.35, g); rbox(1.2, 0.3, 0.04, 0.02, '#9aa4b8', 0, 1.55, 0.58, g);
    rbox(0.36, 0.7, 0.04, 0.02, '#a86b3c', -0.5, 0.35, 0.11, g); reg('house', g); }
  // rooftop of a 16-storey building + background tops
  { const g = G(); rbox(6, 3, 3, 0.04, '#d9dde3', 0, 1.5, -0.3, g); rbox(6, 0.14, 0.12, 0.03, '#b9c0c9', 0, 3.07, 1.14, g);
    const f = plate(6, 2.9, 600, 290, windows(10, 4, '#d9dde3', '#7fb6e6')); f.position.set(0, 1.5, 1.205); g.add(f);
    cyl(0.32, 0.32, 0.5, '#9aa4b8', -1.7, 3.25, -0.9, g); rbox(0.5, 0.35, 0.4, 0.04, '#b9c0c9', 1.8, 3.17, -1.0, g);
    for (const [x, h, c] of [[-2.6, 3.6, '#c7cfe0'], [-0.9, 2.6, '#e6e0f0'], [0.9, 3.9, '#d3dceb'], [2.6, 2.4, '#efe3d1']]) {
      rbox(1.3, h, 0.2, 0.03, c, x, h / 2, -2.2, g); const p = plate(1.1, 0.6, 220, 120, windows(3, 2, c, '#9cc6ee')); p.position.set(x, h - 0.45, -2.09); g.add(p); }
    reg('roof', g); }
  // generic red/white lattice-ish tower
  { const g = G(); const segs = [[0.32, 0.22, 0.5, '#e2463c'], [0.22, 0.14, 0.4, '#ffffff'], [0.14, 0.08, 0.4, '#e2463c'], [0.08, 0.04, 0.35, '#ffffff'], [0.03, 0.01, 0.35, '#e2463c']];
    let y = 0; for (const [a, b, h, c] of segs) { const m = new THREE.Mesh(new THREE.CylinderGeometry(b, a, h, 4, 1, false), M(c, 0.6)); m.position.y = y + h / 2; m.rotation.y = Math.PI / 4; m.castShadow = true; g.add(m); y += h; }
    rbox(0.36, 0.06, 0.36, 0.02, '#ffffff', 0, 0.62, 0, g); reg('tower', g); }
  // clouds (items)
  { const g = G(); g.userData.items = [];
    for (let i = 0; i < 6; i++) { const c = G(); const wm = M('#ffffff', 1); sph(0.3, wm, 0, 0, 0, c, 1.4, 0.8, 1); sph(0.24, wm, 0.32, 0.05, 0, c, 1.2, 0.8, 1); sph(0.22, wm, -0.3, 0.02, 0.05, c, 1.2, 0.8, 1); g.add(c); g.userData.items.push(c); }
    reg('clouds', g); }
}

const fly = (h) => { h.arm('L', 3.0, 0.3, 0); h.arm('R', 3.0, 0.3, 0); h.hand('L', 'pa'); h.hand('R', 'pa'); };
function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function crouch(h, e) { h.body.position.y = -0.18 * e; h.body.scale.set(1 + 0.06 * e, 1 - 0.06 * e, 1 + 0.06 * e); h.arm('L', -0.6 * e, 0.3, 0.2); h.arm('R', -0.6 * e, 0.3, 0.2); }
const ROOM = [['books', [-1.0, 0.0, 0.2], [-1.6, 1.6, 0.4]], ['cup', [0.95, 0.0, 0.3], [1.6, 1.5, 0.4]], ['ball', [-0.6, 0.12, 0.7], [-1.2, 1.4, 0.8]], ['lamp', [1.1, 0.0, -0.5], [1.5, 1.0, -0.3]]];
function room(s, lt, t0 = 99) { ROOM.forEach(([n, f, d], i) => { const o = s.P[n]; if (!o) return; o.visible = true; const e = k(lt, t0, t0 + 1.2 + i * 0.1);
  const p = V(...f); if (e > 0) { p.x += d[0] * e; p.y += Math.max(0, d[1] * 4 * e * (1 - e)); p.z += d[2] * e; } o.position.copy(p); o.rotation.set(e * 4, e * 3, e * 2); }); }
function ceiling(s, y, t0 = 99, lt = 0) { const c = s.P.ceil; c.visible = true; c.position.set(0, y, 0);
  c.userData.items.forEach((t, i) => { const [x, z] = t.userData.p; const mid = Math.abs(x) < 0.5 && Math.abs(z + 0.2) < 0.5; const e = mid ? k(lt, t0, t0 + 0.9) : 0;
    t.visible = !(mid && e >= 1); t.position.set(x + Math.sign(x || (i % 2 ? 1 : -1)) * 1.2 * e, 2.5 * e, z + 0.6 * e); t.rotation.set(e * 5, 0, e * 3); }); }
// clouds rushing down (rising feeling)
function rise(s, lt, speed) { const c = s.P.clouds; c.visible = true;
  c.userData.items.forEach((o, i) => { const x = [-1.8, 1.6, -1.2, 1.9, -2.0, 1.1][i], z = [-1.2, -0.8, 0.4, -1.6, -0.4, 0.6][i]; o.position.set(x, 8 - ((lt * speed + i * 1.37) % 7.5) + 0.5, z); }); }

const plan = [
  // 0) cold open: x1000 jump bursts through the ceiling, falls back into a crater -> push in: smug "…とびすぎた♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [0.0, 1.55, 6.2], p1: [0.0, 1.3, 2.9], l0: [0.0, 1.45, 0], l1: [0.0, 1.2, 0.1], hold: 1.35, dur: 1.65 },
    shake: [[0.12, 0.07, 0.5], [1.22, 0.08, 0.5]], lines: [[0.12, 0.6]],
    sfx: [[0.1, 'impact_doon', -10], [0.14, 'whoosh_swing', -11], [0.3, 'collapse', -14], [1.0, 'whoosh_gust', -13], [1.22, 'impact_don', -9], [1.25, 'quake', -13], [1.65, 'comic_pico', -12], [2.3, 'text_tin', -11]],
    stamps: [{ t: 0.12, text: 'ドゴーン!!', x: 560, y: 1450, rot: -6, color: YEL, size: 88, dur: 0.9 },
      { t: 1.22, text: 'ドスン!', x: 820, y: 1180, rot: 8, color: RED, size: 72, dur: 0.6 },
      { t: 2.15, text: '…とびすぎた♪', x: 560, y: 1420, rot: -5, color: '#ffffff', size: 62, dur: 0.85 }],
    act(lt, s) { room(s, lt, 0.12); ceiling(s, 2.75, 0.3, lt);
      if (lt < 0.12) { const h = heroAt(s, 0, 0, 0.1); crouch(h, ease(k(lt, 0, 0.1))); h.face({ lid: 0.2, brow: 1, look: [0, 0.3], mouth: 'flat' }); return; }
      if (lt < 1.22) { const up = k(lt, 0.12, 0.7), dn = k(lt, 0.85, 1.22);
        const h = heroAt(s, 0, lt < 0.85 ? 7 * up * up : 6.5 - 6.85 * dn, 0.1); fly(h); h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.5], mouth: 'o', open: 0.9 }); return; }
      const cr = s.P.crater; cr.visible = true; cr.position.set(0, 0, 0.1);
      const h = heroAt(s, 0, -0.35, 0.1); const ch = s.P.chip; const cf = k(lt, 1.3, 1.65); ch.visible = true; ch.position.set(0.05, 1.86 - 0.35 + 3 * (1 - cf), 0.1); ch.rotation.set(0, 0.4, 0.15 * cf);
      h.arm('L', 0.4, 0.9, 0.3); h.arm('R', 0.4, 0.9, 0.3); h.hand('L', 'pa'); h.hand('R', 'pa');
      h.face(lt > 1.8 ? { lid: 0.55, brow: 0.4, look: [0, 0], mouth: 'smile' } : { lid: 0.1, brow: -0.6, look: [0, 0.4], mouth: 'o', open: 0.5 });
      h.head.rotation.z = 0.12 * ease(k(lt, 1.9, 2.3)); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#9fb8ff', '#eef3ff', '#ffd23a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.3, text: '10倍!?', x: 800, y: 1090, rot: 8, color: RED, size: 74, dur: 1.1 }],
    act(lt, s) { const hop = k(lt, 2.1, 2.5); const h = heroAt(s, -0.1, 0.35 * Math.sin(Math.PI * hop), 0.1, 0.15);
      if (lt > 2.1) { h.face({ lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.5 }); h.arm('L', 2.6, 0.5, 0); h.arm('R', 2.6, 0.5, 0); h.hand('L', 'pa'); h.hand('R', 'pa'); }
      else { h.face({ lid: 0.3, brow: 0.2, look: [0.3, 0.3], mouth: 'smile' }); h.arm('L', 0.3, 0.3, 0.4); h.arm('R', 0.3, 0.3, 0.4); } } },
  // 2) normal: 50 cm, 0.6 s in the air
  { sc: 'st', say: ['now'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['ジャンプ', '50cm'],
    cam: { p0: [0.1, 1.5, 4.9], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_pico', -13], [1.7, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '垂直とび [50センチ]', y: 480, size: 78, border: CY, sub: 'ふつうの大人の目安（仮定）' }] : []; },
    tags(lt) { const t0 = 1.4; return lt > t0 ? [{ t: t0, text: '空中 0.6秒', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    act(lt, s) { const ph = (lt - 0.7) / 0.9; const j = ph > 0 && ph % 1 < 0.71 ? Math.sin(Math.PI * (ph % 1) / 0.71) : 0;
      const h = heroAt(s, 0.05, 0.56 * j, 0.1, -0.1); if (j > 0) { h.arm('L', 2.4, 0.4, 0); h.arm('R', 2.4, 0.4, 0); h.hand('L', 'pa'); h.hand('R', 'pa'); }
      h.face(j > 0 ? { lid: 0.1, brow: 0.3, look: [0, 0.3], mouth: 'o', open: 0.4 } : { lid: 0.3, brow: 0.3, look: [0.3, 0.2], mouth: 'smile' }); } },
  // 3) x10: 5 m -> onto the 2nd-floor balcony (diorama)
  { sc: 'st', say: ['x10'], pre: 0.12, pal: ['#8fd8ff', '#bfe6a8', '#8fd8ff'], show: ['house'], hud: ['10倍', '5m'], hudColor: YEL,
    cam: { p0: [-0.2, 2.1, 7.8], p1: [-0.2, 2.05, 7.4], l0: [-0.2, 2.0, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_swing', -11], [2.25, 'text_touch', -10], [2.6, 'sparkle', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '10倍で [5メートル]', y: 440, size: 76, border: YEL, sub: '50センチ×10（試算）' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: '2階のベランダへ', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 2.25, text: 'スタッ!', x: 820, y: 1180, rot: 8, color: RED, size: 60, dur: 0.9 }],
    act(lt, s) { const hs = s.P.house; hs.position.set(0.55, 0, -0.6); const SC = 0.42;
      const t = clamp(lt - 0.6, 0, 1.636); const y = 4.7 * t - 2.35 * t * t; const f = t / 1.636;
      const h = heroAt(s, -1.25 + 1.8 * f, t >= 1.636 ? 0.8 : Math.max(0, y), -0.3 + 0.35 * f, 0.2, SC);
      if (lt < 0.6) { crouch(h, ease(k(lt, 0.2, 0.55))); h.face({ lid: 0.2, brow: 1, look: [0.5, 0.5], mouth: 'flat' }); }
      else if (t < 1.636) { fly(h); h.face({ lid: 0, brow: -0.6, browY: 1, look: [0.3, 0.5], mouth: 'o', open: 0.8 }); }
      else { h.arm('R', 3.0, 0.4, 0); h.hand('R', 'choki'); h.face({ lid: 0.4, brow: 0.5, look: [0, 0], mouth: 'smile' }); } } },
  // 4) x100: 50 m -> lands on the 16th-floor rooftop
  { sc: 'st', say: ['x100'], pre: 0.12, pal: ['#7fb2ff', '#e6f0ff', '#7fb2ff'], show: ['roof'], hud: ['100倍', '50m'], hudColor: YEL,
    cam: { p0: [0.0, 4.45, 5.6], p1: [0.0, 4.4, 5.1], l0: [0.0, 4.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.7, 'whoosh_gust', -12], [1.25, 'impact_don', -11], [2.8, 'sparkle', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '100倍で [50メートル]', y: 440, size: 74, border: YEL, sub: '空中 6.4秒（試算）' }] : []; },
    note: '1階＝3.1mで換算',
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: 'ビル16階の屋上', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    lines: [[0.6, 0.6]],
    stamps: [{ t: 1.25, text: 'スタッ!', x: 820, y: 1100, rot: 8, color: RED, size: 64, dur: 0.9 }],
    act(lt, s) { const dn = k(lt, 0.6, 1.25); const h = heroAt(s, 0, 3.0 + 4 * (1 - dn * dn), 0.3);
      if (dn < 1) { fly(h); h.face({ lid: 0, brow: -0.6, browY: 1, look: [0, -0.4], mouth: 'o', open: 0.8 }); }
      else { const sq = 1 - k(lt, 1.25, 1.6); h.body.position.y = -0.12 * sq; h.arm('L', 3.0, 0.5, 0); h.arm('R', 0.3, 0.3, 0.3); h.hand('L', 'pa');
        h.face({ lid: 0.3, brow: 0.5, look: [0.2, 0.2], mouth: 'smile' }); h.head.rotation.z = Math.sin(lt * 3) * 0.06; } } },
  // 5) x1000: 500 m, way over the tower
  { sc: 'st', say: ['x1000'], pre: 0.12, pal: SKY, show: ['tower'], hud: ['1000倍', '500m'], hudColor: RED,
    cam: { p0: [0.0, 4.6, 5.2], p1: [0.0, 4.6, 4.8], l0: [0.0, 4.45, 0] },
    lines: [[0.2, 4.2]],
    sfx: [[0.3, 'text_pa', -10], [0.4, 'whoosh_gust', -12], [2.3, 'comic_jajean', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1000倍で [500メートル]', y: 420, size: 70, border: RED, sub: '空中 約20秒（試算）' }] : []; },
    note: '東京タワーは333m',
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: 'タワーを軽くこえる', x: 540, y: 1560, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { rise(s, lt, 2.2); const tw = s.P.tower; tw.position.set(0.85, 1.9 - 0.1 * lt, -0.5); tw.scale.setScalar(0.75);
      const h = heroAt(s, -0.25, 3.3 + 0.05 * Math.sin(lt * 6), 0.2, 0.15); fly(h);
      h.face(lt > 2.3 ? { lid: 0.3, brow: 0.5, look: [0.5, -0.5], mouth: 'smile' } : { lid: 0, brow: -0.6, browY: 1, look: [0, 0.3], mouth: 'o', open: 0.7 }); } },
  // 6) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const h = heroAt(s, 0, 0, 0); h.arm('L', 1.2, 0.3, 1.5); h.arm('R', 1.2, 0.3, 1.5); h.hand('L', 'pa'); h.hand('R', 'pa');
      h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 7) ceiling 2.4 m: a tiny hop -> bonk
  { sc: 'st', say: ['ceil'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hud: ['10倍', '天井2.4m'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 5.0], p1: [0.0, 1.5, 4.7], l0: [0.0, 1.45, 0] },
    shake: [[1.55, 0.05, 0.3]],
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_boyon', -12], [1.55, 'comic_tsukkomi', -9], [1.7, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '天井 [2.4メートル]', y: 420, size: 74, border: RED, sub: '10センチ跳ねると 1メートル（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: '頭ゴツン', x: 540, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.55, text: 'ゴツン!', x: 800, y: 1000, rot: 8, color: RED, size: 70, dur: 1.1 }],
    act(lt, s) { ceiling(s, 2.7); const up = k(lt, 1.2, 1.55), dn = k(lt, 1.6, 1.95); const y = lt < 1.6 ? 0.78 * ease(up) : 0.78 * (1 - dn * dn);
      const h = heroAt(s, 0, y, 0.1); const hit = lt > 1.55;
      if (hit) { const b = s.P.bump; b.visible = true; b.position.set(0.1, y + 1.95, 0.25); b.scale.setScalar(0.09 * ease(k(lt, 1.55, 1.8))); h.reach('L', V(0.05, y + 2.0, 0.3)); h.hand('L', 'pa'); }
      else if (lt > 1.0 && lt < 1.2) crouch(h, 0.4);
      h.face(hit ? { lid: 0.7, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.3, look: [0, 0.6], mouth: 'smile' }); } },
  // 8) take-off force: 810 kg on the floor = one kei car
  { sc: 'st', say: ['floor'], pre: 0.12, pal: ['#ff9a5a', '#fff1e4', '#3f6fd8'], show: ['scale'], hud: ['10倍', '踏み切り'], hudColor: RED,
    cam: { p0: [0.15, 1.5, 5.6], p1: [0.15, 1.45, 5.2], l0: [0.15, 1.15, 0] },
    shake: [[1.3, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [1.3, 'crack_rock', -11], [2.2, 'giant_step', -10]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '床に [810キロ]', y: 440, size: 78, border: RED, sub: '体重60kg・しゃがみ40cm（試算）' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: '軽自動車1台分', x: 540, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 2.2, text: 'ズシン!', x: 830, y: 1150, rot: 8, color: YEL, size: 66, dur: 1.0 }],
    act(lt, s) { const sc = s.P.scale; sc.position.set(-0.45, 0, 0.2); sc.scale.setScalar(1.6);
      const cr = s.P.crater; cr.visible = lt > 1.3; cr.position.set(-0.45, 0, 0.2); cr.scale.setScalar(0.8);
      const h = heroAt(s, -0.45, 0.1, 0.2, 0.2); const c = ease(k(lt, 0.6, 1.3));
      if (lt < 1.3) { crouch(h, c); h.face({ lid: 0.2, brow: 1, look: [0, -0.5], mouth: 'flat' }); }
      else { crouch(h, 1 - k(lt, 1.3, 1.5)); h.face({ lid: 0, brow: -1, browY: 1, look: [0, -0.6], mouth: 'o', open: 0.8 }); h.arm('L', 1.0, 0.9, 0.4); h.arm('R', 1.0, 0.9, 0.4); h.hand('L', 'pa'); h.hand('R', 'pa'); }
      const car = s.P.car; const d = k(lt, 1.8, 2.2); car.visible = lt > 1.8; car.position.set(1.05, 0.002 + 2.5 * (1 - d * d), 0.0); car.rotation.set(0, -0.5, 0); car.scale.setScalar(0.85); } },
  // 9) landing from 50 m = 113 km/h
  { sc: 'st', say: ['land'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: [], hud: ['100倍', '着地'], hudColor: RED,
    cam: { p0: [0.0, 1.55, 5.4], p1: [0.0, 1.5, 5.0], l0: [0.0, 1.25, 0] },
    shake: [[1.0, 0.08, 0.5]], lines: [[0.5, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.55, 'whoosh_gust', -12], [1.0, 'impact_doon', -9], [2.0, 'whoosh_slide', -11], [3.0, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '着地 [時速113キロ]', y: 440, size: 74, border: RED, sub: '50mから落ちると（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: '高速道路の車なみ', x: 540, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.0, text: 'ドーン!!', x: 560, y: 1430, rot: -6, color: YEL, size: 80, dur: 1.0 }],
    act(lt, s) { const dn = k(lt, 0.5, 1.0); const landed = lt >= 1.0; const h = heroAt(s, 0, landed ? -0.3 : 7 * (1 - dn) - 0.3 * dn, 0.2);
      if (!landed) { fly(h); h.face({ lid: 0, brow: -1, browY: 1, look: [0, -0.5], mouth: 'o', open: 0.9 }); }
      else { const cr = s.P.crater; cr.visible = true; cr.position.set(0, 0, 0.2); h.arm('L', 0.3, 1.1, 0.2); h.arm('R', 0.3, 1.1, 0.2); h.hand('L', 'pa'); h.hand('R', 'pa');
        h.face({ lid: 0.6, brow: -1, browY: 1, look: [Math.sin(lt * 6) * 0.4, 0], mouth: 'o', open: 0.4 }); h.head.rotation.z = Math.sin(lt * 4) * 0.12; }
      const car = s.P.car; const d = k(lt, 1.9, 2.7); car.visible = d > 0 && d < 1; car.position.set(-4 + 8 * d, 0, -1.3); car.rotation.set(0, 0, 0); } },
  // 10) x1000 take-off: wind 99 m/s on the face
  { sc: 'st', say: ['wind'], pre: 0.12, pal: ['#262b58', '#3a4176', '#262b58'], dim: 0.95, show: [], hud: ['1000倍', '風速99m'], hudColor: RED,
    cam: { p0: [0.0, 4.6, 4.8], p1: [0.0, 4.6, 4.4], l0: [0.0, 4.55, 0] },
    shake: [[0.6, 0.04, 4.2]], lines: [[0.6, 4.2]],
    sfx: [[0.3, 'text_pa', -10], [0.6, 'amb_wind', -12, 3.5], [2.6, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '顔に [風速99メートル]', y: 420, size: 70, border: RED, sub: 'とび出す速さ 時速356キロ（試算）' }] : []; },
    note: '気象庁：猛烈な台風は風速54m/s以上',
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: '猛烈な台風の約2倍', x: 540, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { rise(s, lt, 4.5); const h = heroAt(s, 0, 3.3, 0.3); fly(h); const on = lt > 0.6;
      if (on) { const q = 0.08 + 0.04 * Math.sin(lt * 30); h.head.scale.set(1 + q, 1 - q, 1); }
      h.face(on ? { lid: 0.8, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.3, look: [0, 0.4], mouth: 'smile' }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.45, 4.8], p1: [0.05, 1.45, 4.6], l0: [0, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, -0.05, 0.04 * Math.abs(Math.sin(lt * 3)), 0); h.arm('R', 1.6, 0.5, 0.5); h.hand('R', 'choki');
      h.arm('L', 1.5, 0.6, 0.8); h.hand('L', 'pa'); h.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); h.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
// reset the per-character extras every frame
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしもジャンプ力が', '[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['ジャンプ力', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
