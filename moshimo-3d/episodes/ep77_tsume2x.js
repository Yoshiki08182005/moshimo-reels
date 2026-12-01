// ep77_tsume2x (pop / arm A 原因を拡大): もしも爪が伸びる速さが毎日2倍になったら？
// 型は sp_geppu2x / ep75。台本・数字・小道具は自作。
// 前提（試算）:
//   手の爪は1日約0.1mm・1か月約3mm（愛知県医師会 誌の皮膚科医の総説 2022 / 形成外科医の解説）→ 伸びる速さが毎日2倍
//   n日目の1日の伸び = 0.1×2^(n-1) mm、切らないときの長さ = 0.1×(2^n−1) mm
//   7日目 6.4mm/日 / 10日目 102mm≈10cm / 14日目 1.64m / 17日目 13.1m（1階3mで4階） / 24日目 839m/日=9.7mm/秒≈1cm/秒 / 30日目 107km（宇宙の入り口100km）
//   爪切り1回2mm・10本 → 10日目 51.2÷2×10=256回、起きている16時間で 3.75分に1回
//   爪1本 幅1cm×厚さ0.5mm、密度1.3g/cm3 → 1mmあたり6.5mg。17日目 6,554mm×10本×6.5mg=426g（ほぼたんぱく質＝ケラチン）
//   ステーキ200g＝たんぱく質約40g（仮定）→ 10.6枚 / 成人の推奨量65g/日（厚労省 食事摂取基準）の6.5倍
import { run, THREE, V, clamp, ease, canvasTex } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep77_tsume2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#5ab8ff', '#e8f6ff', '#ffd23a'];
const SPACE = ['#141a3a', '#2a3160', '#ffd23a'];
const NP = 30;
const NAIL = M('#ffdbe4', 0.35);

const tex = (w, h, draw) => new THREE.MeshBasicMaterial({ map: canvasTex(w, h, draw), transparent: true });
function plate(w, h, pw, ph, draw) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), tex(pw, ph, draw)); }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // nails: 5 thin strips, unit length along +y from the origin (children scaled per frame)
  for (const nm of ['nailsR', 'nailsL']) { const g = G(); g.userData.items = [];
    for (let i = 0; i < 5; i++) { const geo = new THREE.BoxGeometry(0.034, 1, 0.012); geo.translate(0, 0.5, 0); const m = new THREE.Mesh(geo, NAIL); m.castShadow = true;
      m.position.set((i - 2) * 0.034, 0, 0); g.add(m); g.userData.items.push(m); }
    reg(nm, g); }
  // nail clipper (origin = centre)
  { const g = G(); rbox(0.16, 0.025, 0.05, 0.01, '#c9d2dc', 0, 0, 0, g); rbox(0.15, 0.015, 0.04, 0.007, '#e8edf2', -0.01, 0.03, 0, g); cyl(0.012, 0.012, 0.05, '#9aa4ae', 0.05, 0.015, 0, g); reg('clipper', g); }
  // smartphone
  { const g = G(); rbox(0.13, 0.24, 0.02, 0.02, '#20232b', 0, 0, 0, g); rbox(0.115, 0.21, 0.004, 0.01, '#5ad1ff', 0, 0, 0.011, g); reg('phone', g); }
  // table (top at y=0.78)
  { const t = G(); rbox(1.7, 0.08, 0.8, 0.03, '#e3b877', 0, 0.74, 0, t);
    for (const [x, z] of [[-0.75, -0.32], [0.75, -0.32], [-0.75, 0.32], [0.75, 0.32]]) cyl(0.035, 0.035, 0.72, '#b07a45', x, 0.36, z, t); reg('table', t); }
  // 10 steaks on a plate (origin = plate bottom)
  { const g = G(); cyl(0.3, 0.26, 0.03, '#ffffff', 0, 0.015, 0, g); g.userData.items = [];
    for (let i = 0; i < 10; i++) { const s = G(); rbox(0.3, 0.05, 0.2, 0.02, '#8a4b2a', 0, 0, 0, s); rbox(0.31, 0.012, 0.03, 0.005, '#f4e3c8', 0, 0.02, 0.07, s);
      s.position.set(Math.sin(i * 1.7) * 0.02, 0.06 + i * 0.052, Math.cos(i * 2.3) * 0.02); s.rotation.y = i * 0.35; g.add(s); g.userData.items.push(s); }
    reg('steaks', g); }
  // 4-storey building with a balcony + towel on floor 4 (origin = ground, front face z=+0.45)
  { const g = G(); rbox(1.5, 4.0, 0.9, 0.05, '#f0e6d6', 0, 2.0, 0, g);
    for (let f = 0; f < 4; f++) for (const x of [-0.4, 0.4]) rbox(0.42, 0.5, 0.03, 0.03, '#8fd0ff', x, 0.55 + f * 0.95, 0.46, g);
    rbox(1.3, 0.06, 0.35, 0.02, '#d8cdbb', 0, 2.9, 0.6, g); rbox(1.3, 0.3, 0.03, 0.01, '#bfb3a0', 0, 3.05, 0.77, g);
    const towel = rbox(0.3, 0.38, 0.02, 0.02, '#ff8fb0', 0.15, 3.25, 0.8, g); g.userData.towel = towel;
    const lab = plate(0.5, 0.3, 200, 120, (c) => { c.fillStyle = '#2c3b6b'; c.font = 'bold 96px sans-serif'; c.textAlign = 'center'; c.fillText('4F', 100, 96); }); lab.position.set(-0.55, 3.6, 0.47); g.add(lab);
    reg('building', g); }
  // clouds (pierced by nails)
  { const g = G(); for (const [x, y, z, r] of [[0, 0, 0, 0.45], [0.45, -0.05, 0.05, 0.35], [-0.45, -0.05, 0.05, 0.35], [0.2, 0.2, -0.1, 0.35], [-0.2, 0.18, -0.1, 0.32]]) sph(r, M('#ffffff', 0.9), x, y, z, g, 1, 0.7, 0.8); reg('cloud', g); }
  { const g = G(); for (const [x, y, z, r] of [[0, 0, 0, 0.4], [0.4, -0.04, 0.05, 0.3], [-0.38, -0.04, 0.05, 0.3]]) sph(r, M('#ffffff', 0.9), x, y, z, g, 1, 0.7, 0.8); reg('cloud2', g); }
  // stars
  { const g = G(); const sm = new THREE.MeshBasicMaterial({ color: '#fff6c0' });
    for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.03 + (i % 3) * 0.015, 8, 6), sm); s.position.set(Math.sin(i * 12.9) * 4, 2 + ((i * 7.3) % 6), -2 - (i % 4)); g.add(s); } reg('stars', g); }
  // small earth curve for day30 (big sphere far below)
  { const e = sph(1, M('#3f8ae0', 0.7), 0, 0, 0, null); reg('earth', e); }
  // day calendar 1..30
  { const g = G(); rbox(0.78, 0.92, 0.05, 0.04, '#ffffff', 0, 0, 0, g); rbox(0.78, 0.2, 0.06, 0.04, '#2e7dd7', 0, 0.38, 0, g); g.userData.items = [];
    for (let i = 0; i < NP; i++) { const p = plate(0.7, 0.62, 280, 248, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 280, 248); c.fillStyle = i >= 16 ? RED : '#2c3b6b';
      c.font = 'bold 150px sans-serif'; c.textAlign = 'center'; c.fillText(String(i + 1), 140, 150); c.font = 'bold 54px sans-serif'; c.fillText('日目', 140, 228); });
      p.position.set(0, -0.08, 0.035 + (NP - i) * 0.002); g.add(p); g.userData.items.push(p); }
    reg('cal', g); }
  // sweat drops
  { const g = G(); g.userData.items = [[-0.42, 0.12], [0.44, 0.05], [0.36, 0.3]].map(([x, y]) => sph(0.05, M('#7fd7ff', 0.2), x, y, 0.2, g, 0.8, 1.2, 0.8)); reg('sweat', g); }
}

// nails from a hand along dir with length len (world units)
function nails(s, side, len, dir = V(0, 1, 0)) {
  const g = s.P['nails' + side]; g.visible = len > 0.002; const h = s.hero.userData;
  g.position.copy(h.handPos(side)); const d = dir.clone().normalize(); g.position.addScaledVector(d, 0.06);
  g.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  g.userData.items.forEach((m, i) => { m.scale.set(1, Math.max(0.002, len * (1 - Math.abs(i - 2) * 0.04)), 1); });
  return g;
}
function sweat(s, lt, on = true) { const sw = s.P.sweat; sw.visible = on; const hp = s.hero.position; sw.position.set(hp.x, hp.y + 1.48, hp.z);
  sw.userData.items.forEach((d, i) => { d.position.y = [0.12, 0.05, 0.3][i] - ((lt * 0.6 + i * 0.3) % 1) * 0.25; }); }
function calDay(s, d, x = 1.0, y = 2.05, z = -1.4) { const c = s.P.cal; c.visible = true; c.position.set(x, y, z); c.userData.items.forEach((p, i) => { p.visible = i >= d - 1; }); }
function heroAt(s, x = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, 0, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
function clipperIn(s, side, rz = 0.3) { const c = s.P.clipper; c.visible = true; c.position.copy(s.hero.userData.handPos(side)); c.position.z += 0.05; c.rotation.set(0.2, 0, rz); return c; }
// cold open / recall: both hands up, nails shoot into the sky
function skyNails(s, lt, t0, top = 40) {
  const h = heroAt(s, 0, 0.1); h.reach('L', V(-0.5, 1.72, 0.35)); h.reach('R', V(0.5, 1.72, 0.35)); h.hand('L', 'pa'); h.hand('R', 'pa');
  const u = ease(k(lt, t0, t0 + 0.35)); const len = 0.02 + top * u;
  nails(s, 'L', len, V(-0.08, 1, -0.05)); nails(s, 'R', len, V(0.08, 1, -0.05));
  const c = s.P.cloud; c.visible = true; c.position.set(0.15, 3.6, -0.2); const pop = k(lt, t0 + 0.12, t0 + 0.5); c.scale.setScalar(1 + pop * 0.25); c.position.x = 0.15 + Math.sin(lt * 9) * 0.04 * (1 - pop);
  const c2 = s.P.cloud2; c2.visible = true; c2.position.set(-1.5, 4.6, -1.0);
  return h;
}

const plan = [
  // 0) cold open: nails shoot through the clouds -> push in to the face: "…切らなきゃ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [0.0, 1.35, 5.6], p1: [-0.15, 1.55, 3.0], l0: [0.0, 2.2, 0], l1: [-0.15, 1.5, 0.1], hold: 1.2, dur: 2.0 },
    shake: [[0.2, 0.06, 0.9]], lines: [[0.15, 1.0]],
    sfx: [[0.0, 'whoosh_gust', -10], [0.15, 'zap_small', -12], [0.2, 'text_impact', -10], [0.5, 'whoosh_swing', -13], [2.3, 'text_tin', -11]],
    stamps: [{ t: 0.22, text: 'ニョキーーン!!', x: 560, y: 1450, rot: -6, color: YEL, size: 80, dur: 1.15 },
      { t: 2.2, text: '…切らなきゃ♪', x: 560, y: 1420, rot: -5, color: '#ffffff', size: 62, dur: 0.8 }],
    act(lt, s) { const h = skyNails(s, lt, 0.15);
      if (lt < 1.6) h.face({ lid: 0, brow: 0.8, browY: 1, look: [0, 0.6], mouth: 'o', open: 0.8 });
      else { h.reach('L', V(-0.2, 1.3, 0.45)); h.hand('L', 'gu'); clipperIn(s, 'L', -0.4); s.P.nailsL.visible = false;
        h.face({ lid: 0.5, brow: 0.5, browY: 0.5, look: [-0.3, -0.2], mouth: 'smile' }); h.head.rotation.z = 0.12 * ease(k(lt, 1.8, 2.2)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ff8fb0', '#fff0f5', '#35d0ff'], show: [],
    cam: { p0: [0.0, 1.5, 4.8], p1: [0.0, 1.45, 4.5], l0: [0.0, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.4, 'comic_surprise', -12]],
    stamps: [{ t: 2.5, text: '毎日2倍!?', x: 800, y: 1090, rot: 8, color: RED, size: 74, dur: 1.1 }],
    act(lt, s) { const h = heroAt(s, 0, 0); h.reach('R', V(0.12, 1.15, 0.45)); h.hand('R', 'pa'); nails(s, 'R', 0.02 + 0.12 * ease(k(lt, 2.3, 2.6)), V(0.3, 1, 0.4));
      h.arm('L', 0.4, 0.5, 0.3); h.hand('L', 'pa');
      h.face(lt < 2.4 ? { lid: 0.3, brow: 0.2, look: [0.3, -0.4], mouth: 'flat' } : { lid: 0, brow: 0.9, browY: 1, look: [0.3, -0.3], mouth: 'o', open: 1 }); } },
  // 2) now: 0.1 mm a day, 3 mm a month
  { sc: 'st', say: ['now'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['爪', '1日0.1ミリ'],
    cam: { p0: [0.0, 1.5, 4.8], p1: [0.0, 1.45, 4.5], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.0, 'text_pa', -10], [2.3, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1日 [0.1ミリ]', y: 480, size: 80, border: CY, sub: '手の爪がのびる速さの目安' }] : []; },
    note: '愛知県医師会 誌（2022）ほか',
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: '1か月で3ミリ', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, 0.2, 0); calDay(s, 1, -1.0);
      h.reach('R', V(0.3, 1.2, 0.45)); h.hand('R', 'pa'); nails(s, 'R', 0.02, V(0.2, 1, 0.3)); h.arm('L', 1.5, 0.6, 0.8); h.hand('L', 'choki');
      h.face({ lid: 0.4, brow: 0.3, look: [0.4, -0.3], mouth: 'smile' }); } },
  // 3) day 7: 6.4 mm a day -> clip every morning
  { sc: 'st', say: ['day7'], pre: 0.12, pal: ['#7bd88f', '#effbf1', '#ff8fb0'], show: [], hud: ['7日目', '1日6.4ミリ'], hudColor: YEL,
    cam: { p0: [0.1, 1.5, 4.6], p1: [0.1, 1.45, 4.2], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.0, 'text_tin', -11], [2.6, 'text_tin', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '7日目 1日[6.4ミリ]', y: 480, size: 74, border: YEL, sub: '0.1ミリ×2の6乗（試算）' }] : []; },
    tags(lt) { const t0 = 1.9; return lt > t0 ? [{ t: t0, text: '毎朝 爪切り', x: 540, y: 1560, h: 100, bg: '#ffffff' }] : []; },
    stamps: [{ t: 2.0, text: 'パチン', x: 760, y: 1060, rot: 8, color: '#ffffff', size: 60, dur: 0.5 }, { t: 2.6, text: 'パチン', x: 340, y: 1100, rot: -8, color: '#ffffff', size: 60, dur: 0.5 }],
    act(lt, s) { const h = heroAt(s, -0.1, 0); calDay(s, 7, -1.05);
      h.reach('R', V(0.1, 1.15, 0.45)); h.hand('R', 'pa'); const cut = lt > 2.0 ? 0.02 : 0.08; nails(s, 'R', cut, V(0.1, 1, 0.3));
      h.reach('L', V(-0.05, 1.12 + Math.abs(Math.sin(lt * 6)) * 0.03, 0.5)); h.hand('L', 'gu'); clipperIn(s, 'L', -0.2);
      h.face({ lid: 0.5, brow: -0.3, look: [0.2, -0.5], mouth: 'flat' }); } },
  // 4) day 10: 10 cm -> can't use the phone
  { sc: 'st', say: ['day10'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hud: ['10日目', '10センチ'], hudColor: YEL,
    cam: { p0: [0.0, 1.5, 4.4], p1: [0.0, 1.45, 4.0], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.8, 'comic_pico', -12], [2.4, 'comic_pico', -12], [3.0, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '10日目 [10センチ]', y: 480, size: 76, border: YEL, sub: '切らなかったら（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'スマホが打てない', x: 540, y: 1560, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const h = heroAt(s, 0, 0); calDay(s, 10, -1.0);
      h.reach('L', V(-0.15, 1.05, 0.45)); h.hand('L', 'gu'); const p = s.P.phone; p.visible = true; p.position.copy(h.handPos('L')); p.position.add(V(0.05, 0.06, 0.05)); p.rotation.set(-0.6, 0, -0.2);
      const tap = Math.abs(Math.sin(lt * 4)); h.reach('R', V(0.22, 1.32 - tap * 0.06, 0.38)); h.hand('R', 'pa'); nails(s, 'R', 0.16, V(-0.5, -0.5, 0.7));
      h.face(lt < 2.6 ? { lid: 0.3, brow: -0.5, look: [-0.2, -0.6], mouth: 'flat' } : { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.7 }); } },
  // 5) day 14: 1.6 m = your height (nails reach hero2's nose)
  { sc: 'st', say: ['day14'], pre: 0.12, pal: ['#ff8f3a', '#fff0e0', '#3f6fd8'], show: [], hero2: true, hud: ['14日目', '1.6メートル'], hudColor: YEL,
    cam: { p0: [0.0, 1.6, 6.2], p1: [0.0, 1.55, 5.8], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_swing', -12], [1.4, 'comic_boyon', -11], [2.2, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '14日目 [1.6メートル]', y: 480, size: 72, border: YEL, sub: '0.1ミリ×(2の14乗−1)（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: '身長と同じ', x: 540, y: 1560, h: 104, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, -0.9, 0.1, 0.4);
      h.reach('R', V(-0.4, 1.42, 0.35)); h.hand('R', 'pa'); const u = ease(k(lt, 0.9, 1.4)); nails(s, 'R', 0.1 + 1.05 * u, V(1, 0.01, -0.05));
      h.arm('L', 0.4, 0.5, 0.3); h.hand('L', 'pa');
      const h2 = s.hero2.userData; s.hero2.position.set(0.95, 0, 0.0); s.hero2.rotation.set(0, -0.6, 0); h2.arm('L', 1.2, 0.5, 0.6); h2.arm('R', 1.2, 0.5, 0.6); h2.hand('L', 'pa'); h2.hand('R', 'pa');
      h2.face({ lid: 0, brow: -0.8, browY: 1, look: [-0.6, 0], mouth: 'o', open: lt > 1.4 ? 0.9 : 0.2 });
      h.face({ lid: 0.4, brow: 0.6, look: [0.6, 0], mouth: 'smile' }); } },
  // 6) day 17: 13 m -> reaches the 4th floor (grabs the towel)
  { sc: 'st', say: ['day17'], pre: 0.12, pal: ['#5aa9ff', '#e6f2ff', '#ffd23a'], show: [], hud: ['17日目', '13メートル'], hudColor: YEL,
    cam: { p0: [0.0, 2.0, 8.2], p1: [0.0, 2.1, 7.6], l0: [0.0, 2.1, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_swing', -12], [1.6, 'sparkle', -12], [2.3, 'text_pa', -10]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '17日目 [13メートル]', y: 400, size: 72, border: YEL, sub: '1階3メートルで試算' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: '4階に届く', x: 300, y: 1560, h: 104, bg: YEL }] : []; },
    act(lt, s) { const b = s.P.building; b.visible = true; b.position.set(0.75, 0, -0.9);
      const h = heroAt(s, -0.75, 0.3, 0.25); h.reach('R', V(-0.45, 2.05, 0.35)); h.hand('R', 'pa'); h.arm('L', 0.4, 0.5, 0.3); h.hand('L', 'pa');
      const tip = V(0.85, 3.2, -0.1); const hp = h.handPos('R'); const u = ease(k(lt, 0.8, 1.5)); const d = tip.clone().sub(hp);
      nails(s, 'R', 0.1 + (d.length() - 0.1) * u, d);
      if (lt > 1.6) { const tw = b.userData.towel; tw.position.set(0.15 - 0.2 * k(lt, 1.6, 2.2), 3.25 - 0.9 * ease(k(lt, 1.6, 2.4)), 0.8); }
      h.face(lt < 1.6 ? { lid: 0.3, brow: 0.6, look: [0.4, 0.6], mouth: 'o', open: 0.3 } : { lid: 0.5, brow: 0.6, look: [0.3, 0.4], mouth: 'smile' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.4, 3.8], p1: [0, 1.35, 3.4], l0: [0, 1.25, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const h = heroAt(s, 0, 0); h.reach('R', V(0.25, 1.1, 0.4)); h.hand('R', 'pa'); nails(s, 'R', 0.5, V(0.3, -1, 0.5));
      h.reach('L', V(-0.25, 1.1, 0.4)); h.hand('L', 'pa'); nails(s, 'L', 0.5, V(-0.3, -1, 0.5));
      h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) clipping 256 times a day = every 4 minutes
  { sc: 'st', say: ['clip'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: ['clock'], hud: ['爪切り', '1日256回'], hudColor: RED,
    cam: { p0: [0.1, 1.45, 4.6], p1: [0.1, 1.4, 4.2], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'text_tin', -12], [1.7, 'text_tin', -12], [2.2, 'text_tin', -12], [2.7, 'text_tin', -12], [3.0, 'text_pa', -10]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '爪切り 1日[256回]', y: 480, size: 76, border: RED, sub: '10日目 1回2ミリ×10本（試算）' }] : []; },
    tags(lt) { const t0 = 2.8; return lt > t0 ? [{ t: t0, text: '起きている間', x: 300, y: 1560, h: 78, bg: '#ffffff' }, { t: t0 + 0.3, text: '4分に1回', x: 770, y: 1560, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.2, text: 'パチン', x: 300, y: 1150, rot: -8, color: '#ffffff', size: 56, dur: 0.4 }, { t: 1.7, text: 'パチン', x: 780, y: 1050, rot: 8, color: '#ffffff', size: 56, dur: 0.4 },
      { t: 2.2, text: 'パチン', x: 340, y: 950, rot: -6, color: '#ffffff', size: 56, dur: 0.4 }],
    act(lt, s) { const c = s.P.clock; c.position.set(-0.85, 1.95, -1.2); c.scale.setScalar(2.0); c.userData.mh.rotation.z = -lt * 6; c.userData.hh.rotation.z = -lt * 0.5;
      const h = heroAt(s, 0.15, 0); const ph = (lt * 2) % 1;
      h.reach('R', V(0.3, 1.15, 0.45)); h.hand('R', 'pa'); nails(s, 'R', 0.02 + 0.08 * ph, V(0.2, 1, 0.3));
      h.reach('L', V(0.1, 1.1 + Math.abs(Math.sin(lt * 12)) * 0.04, 0.5)); h.hand('L', 'gu'); clipperIn(s, 'L', -0.2); sweat(s, lt, lt > 2.6);
      h.face(lt < 2.6 ? { lid: 0.2, brow: -0.5, look: [0.4, -0.4], mouth: 'flat' } : { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.7 }); } },
  // 9) protein: 10 steaks a day on day 17
  { sc: 'st', say: ['protein'], pre: 0.12, pal: ['#ffcf3a', '#fff8e0', '#d84f3f'], show: [], hud: ['材料', 'たんぱく質'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 4.9], p1: [0.0, 1.55, 4.5], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_eat', -11], [2.4, 'text_pa', -10], [2.8, 'comic_shock2', -12]],
    cards(lt) { return lt < 2.4 ? (lt > 0.3 ? [{ t: 0.3, text: '爪の材料 [たんぱく質]', y: 480, size: 68, border: CY, sub: 'ケラチンというたんぱく質' }] : [])
      : [{ t: 2.4, text: '17日目 1日[426グラム]', y: 480, size: 68, border: RED, sub: 'ふつうの必要量の6.5倍（試算）' }]; },
    note: '爪1本 幅1cm・厚さ0.5mmで試算',
    tags(lt) { const t0 = 3.0; return lt > t0 ? [{ t: t0, text: 'ステーキ10枚', x: 540, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const t = s.P.table; t.visible = true; t.position.set(0, 0, 0.42); const st = s.P.steaks; st.visible = true; st.position.set(0.35, 0.78, 0.5);
      const n = Math.round(1 + 9 * ease(k(lt, 2.4, 3.0))); st.userData.items.forEach((p, i) => { p.visible = i < n; });
      const h = heroAt(s, -0.15, -0.15); const ph = Math.sin(lt * 6) * 0.5 + 0.5;
      h.reach('R', V(0.15, 1.05 + ph * 0.15, 0.35)); h.hand('R', 'gu'); nails(s, 'R', 0.12, V(0.3, 1, 0.3)); h.arm('L', 0.6, 0.6, 0.3); h.hand('L', 'pa');
      h.face(lt < 2.6 ? { lid: 0.5, brow: 0.3, look: [0.3, -0.3], mouth: 'o', open: 0.3 + ph * 0.3 } : { lid: 0, brow: -1, browY: 1, look: [0.4, -0.4], mouth: 'o', open: 0.8 }); } },
  // 10) day 24: 1 cm per second, you can watch it grow
  { sc: 'st', say: ['speed'], pre: 0.12, pal: ['#ff9fc8', '#fff0f6', '#3f6fd8'], show: [], hud: ['24日目', '1秒1センチ'], hudColor: RED,
    cam: { p0: [0.0, 1.55, 4.7], p1: [0.0, 1.5, 4.3], l0: [0.0, 1.35, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'countdown_tick', -13], [2.5, 'countdown_tick', -13], [3.0, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1秒に[1センチ]', y: 480, size: 78, border: RED, sub: '24日目 1日839メートル（試算）' }] : []; },
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: '目で見て伸びる', x: 540, y: 1560, h: 104, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, 0, 0); calDay(s, 24, -1.0);
      h.reach('R', V(0.15, 1.4, 0.45)); h.hand('R', 'pa'); nails(s, 'R', 0.05 + lt * 0.12, V(0.6, 0.8, 0.2));
      h.arm('L', 0.4, 0.5, 0.3); h.hand('L', 'pa');
      h.face(lt < 2.8 ? { lid: 0.1, brow: 0.6, look: [0.5, 0.2], mouth: 'flat' } : { lid: 0, brow: 0.9, browY: 1, look: [0.5, 0.3], mouth: 'o', open: 0.9 }); } },
  // 11) day 30: nails reach space (cold open recall, space palette)
  { sc: 'st', say: ['day30'], pre: 0.12, pal: SPACE, dim: 0.95, show: [], hud: ['30日目', '107キロ'], hudColor: RED,
    cam: { p0: [0.0, 1.35, 6.0], p1: [0.0, 1.4, 5.6], l0: [0.0, 2.2, 0] },
    shake: [[0.35, 0.05, 0.6]], lines: [[0.3, 0.9]],
    sfx: [[0.1, 'whoosh_gust', -11], [0.35, 'zap_small', -12], [0.6, 'text_pa', -10], [2.0, 'sparkle', -12]],
    cards(lt) { return lt > 0.6 ? [{ t: 0.6, text: '30日目 [107キロ]', y: 400, size: 76, border: RED, sub: '宇宙の入り口は100キロ（試算）' }] : []; },
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: '宇宙に届く', x: 540, y: 1560, h: 104, bg: YEL }] : []; },
    act(lt, s) { const h = skyNails(s, lt, 0.35); s.P.stars.visible = true; calDay(s, 30, -1.4, 1.6, -1.2);
      h.face(lt < 1.8 ? { lid: 0, brow: 0.8, browY: 1, look: [0, 0.6], mouth: 'o', open: 0.8 } : { lid: 0.4, brow: 0.6, look: [0, 0.3], mouth: 'smile' }); } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.45, 4.8], p1: [0.05, 1.45, 4.6], l0: [0, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: '今のままでいい', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, -0.05, 0); h.reach('R', V(0.25, 1.05, 0.45)); h.hand('R', 'gu'); clipperIn(s, 'R', 0.4);
      h.arm('L', 1.5, 0.6, 0.8); h.hand('L', 'pa'); h.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); h.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも爪が伸びる速さが', '毎日[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['爪', '毎日×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
