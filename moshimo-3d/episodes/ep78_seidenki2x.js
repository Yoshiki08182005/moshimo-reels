// ep78_seidenki2x (pop / arm C ニュース起点＝冬の乾燥シーズン): もしも冬の静電気が毎日2倍になったら？
// 型は sp_geppu2x / ep77。台本・数字・小道具は自作。
// 前提（試算）:
//   1日目 3,000V（人が「パチッ」と感じ始める目安）→ n日目 3,000×2^(n-1) V
//   4日目 24kV / 6日目 96kV≈10万V / 7日目 192kV≈19万V / 8日目 384kV / 10日目 1.536MV / 22日目 6.29GV
//   火花の長さ：空気は1cmあたり約3万Vで放電 → 1日目1mm / 4日目8mm / 8日目12.8cm / 10日目51cm
//   エネルギー E=½CV²、人体 C=150pF（静電気試験の人体モデル IEC 61000-4-2）→ 10日目 177J（8WのLED電球 22秒）/ 22日目 約30億J
//   雷1回 約15億J（気象庁）→ 22日目 ≈ 雷2回分 / スマホなどの静電気試験の最高レベル 気中放電15kV（IEC 61000-4-2 レベル4）→ 4日目で超える
import { run, THREE, V, clamp, ease, canvasTex } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep78_seidenki2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S, SPIKES = null;
const G = () => new THREE.Group();
const HOOK = ['#5ab8ff', '#e8f6ff', '#ffd23a'];
const STORM = ['#262b58', '#3a4176', '#ffd23a'];
const NP = 22;
const tex = (w, h, draw) => new THREE.MeshBasicMaterial({ map: canvasTex(w, h, draw), transparent: true });
function plate(w, h, pw, ph, draw) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), tex(pw, ph, draw)); }
const CORE = new THREE.MeshBasicMaterial({ color: '#fffbd0' });
const GLOW = new THREE.MeshBasicMaterial({ color: '#7fe3ff', transparent: true, opacity: 0.55, depthWrite: false });
const LIT = new THREE.MeshBasicMaterial({ color: '#f4ffff' });
const BULB = new THREE.MeshBasicMaterial({ color: '#fff3a0' });
const HALO = new THREE.MeshBasicMaterial({ color: '#fff6c0', transparent: true, opacity: 0.35, depthWrite: false });
const SEG = 9, NB = 6;

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // bolts: each = SEG core segments + SEG glow segments (unit length along y, centred)
  const cg = new THREE.BoxGeometry(0.022, 1, 0.022), gg = new THREE.BoxGeometry(0.07, 1, 0.07);
  for (let b = 0; b < NB; b++) { const g = G(); g.userData.core = []; g.userData.glow = [];
    for (let i = 0; i < SEG; i++) { const c = new THREE.Mesh(cg, CORE), w = new THREE.Mesh(gg, GLOW); g.add(c); g.add(w); g.userData.core.push(c); g.userData.glow.push(w); }
    reg('bolt' + b, g); }
  // door (origin = ground at the hinge side centre); panel pivots at x=+0.45
  { const g = G(); for (const x of [-0.5, 0.5]) rbox(0.1, 2.25, 0.14, 0.03, '#b07a45', x, 1.12, -0.04, g); rbox(1.1, 0.1, 0.14, 0.03, '#b07a45', 0, 2.2, -0.04, g);
    rbox(0.92, 2.12, 0.03, 0.01, '#3a2a20', 0, 1.06, -0.1, g);
    const pv = G(); pv.position.set(0.45, 0, 0); g.add(pv);
    const pn = G(); pn.position.set(-0.45, 0, 0); pv.add(pn);
    rbox(0.88, 2.05, 0.08, 0.03, '#f2d7a6', 0, 1.03, 0.02, pn); rbox(0.6, 0.7, 0.02, 0.02, '#e6c58e', 0, 1.5, 0.07, pn); rbox(0.6, 0.6, 0.02, 0.02, '#e6c58e', 0, 0.55, 0.07, pn);
    sph(0.06, M('#d9dde3', 0.25), -0.32, 1.0, 0.1, pn); g.userData.pv = pv; reg('door', g); }
  // fluorescent tube (origin = centre, along x)
  { const g = G(); const t = cyl(0.04, 0.04, 1.0, '#e4ebf2', 0, 0, 0, g); t.rotation.z = Math.PI / 2; g.userData.t = t;
    for (const x of [-0.52, 0.52]) { const e = cyl(0.045, 0.045, 0.05, '#9aa4ae', x, 0, 0, g); e.rotation.z = Math.PI / 2; }
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.0, 20), HALO); h.rotation.z = Math.PI / 2; g.add(h); g.userData.h = h; reg('tube', g); }
  // LED bulb (origin = centre of glass)
  { const g = G(); const gl = sph(0.13, M('#eef2f6', 0.3), 0, 0, 0, g); g.userData.gl = gl; cyl(0.07, 0.06, 0.1, '#c9d2dc', 0, -0.15, 0, g);
    const h = sph(0.26, HALO, 0, 0, 0, g); g.userData.h = h; reg('bulb', g); }
  // smartphone
  { const g = G(); rbox(0.13, 0.24, 0.02, 0.02, '#20232b', 0, 0, 0, g); const sc = rbox(0.115, 0.21, 0.004, 0.01, '#5ad1ff', 0, 0, 0.011, g); g.userData.sc = sc; reg('phone', g); }
  // gas pump (origin = ground)
  { const g = G(); rbox(0.7, 1.7, 0.5, 0.06, '#e8463a', 0, 0.85, 0, g); rbox(0.5, 0.35, 0.03, 0.03, '#1b2140', 0, 1.35, 0.26, g);
    rbox(0.74, 0.18, 0.54, 0.04, '#ffffff', 0, 1.72, 0, g); rbox(0.08, 0.28, 0.1, 0.02, '#2c2f36', 0.3, 0.95, 0.3, g);
    const lab = plate(0.5, 0.22, 240, 100, (c) => { c.fillStyle = '#ffd23a'; c.font = 'bold 64px sans-serif'; c.textAlign = 'center'; c.fillText('GAS', 120, 74); }); lab.position.set(0, 1.35, 0.28); g.add(lab);
    reg('pump', g); }
  // day calendar
  { const g = G(); rbox(0.78, 0.92, 0.05, 0.04, '#ffffff', 0, 0, 0, g); rbox(0.78, 0.2, 0.06, 0.04, '#2e7dd7', 0, 0.38, 0, g); g.userData.items = [];
    for (let i = 0; i < NP; i++) { const p = plate(0.7, 0.62, 280, 248, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 280, 248); c.fillStyle = i >= 7 ? RED : '#2c3b6b';
      c.font = 'bold 150px sans-serif'; c.textAlign = 'center'; c.fillText(String(i + 1), 140, 150); c.font = 'bold 54px sans-serif'; c.fillText('日目', 140, 228); });
      p.position.set(0, -0.08, 0.035 + (NP - i) * 0.002); g.add(p); g.userData.items.push(p); }
    reg('cal', g); }
  // clouds (storm)
  { const g = G(); for (const [x, y, z, r] of [[0, 0, 0, 0.5], [0.5, -0.05, 0.05, 0.38], [-0.5, -0.05, 0.05, 0.38], [0.2, 0.22, -0.1, 0.38]]) sph(r, M('#c9cfe0', 0.9), x, y, z, g, 1, 0.7, 0.8); reg('cloud', g); }
  // sweat drops
  { const g = G(); g.userData.items = [[-0.42, 0.12], [0.44, 0.05], [0.36, 0.3]].map(([x, y]) => sph(0.05, M('#7fd7ff', 0.2), x, y, 0.2, g, 0.8, 1.2, 0.8)); reg('sweat', g); }
  // hair spikes on the hero's head (not in P: P items get re-parented to the scene)
  { const head = api.hero.userData.head; const g = G(); const cone = new THREE.ConeGeometry(0.07, 0.34, 10); cone.translate(0, 0.17, 0);
    const hm = M('#3b2a20');
    for (let i = 0; i < 15; i++) { const a = i * 2.4, el = 0.35 + (i % 5) * 0.22; const d = V(Math.sin(a) * Math.sin(el), Math.cos(el), Math.cos(a) * Math.sin(el) * 0.6 - 0.25).normalize();
      if (d.z > 0.35) continue; const m = new THREE.Mesh(cone, hm); m.castShadow = true; m.position.copy(d.clone().multiplyScalar(0.38)); m.quaternion.setFromUnitVectors(V(0, 1, 0), d); g.add(m); }
    g.visible = false; head.add(g); SPIKES = g; }
}

const rnd = (i, s) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x) - 0.5; };
// zig-zag spark from a to b
function bolt(s, n, a, b, amp = 0.15, lt = 0, thick = 1) {
  const g = s.P['bolt' + n]; g.visible = true; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1);
  const seed = Math.floor(lt * 14) + n * 31; const d = b.clone().sub(a); const L = d.length();
  const p1 = V(0, 0, 1).cross(d).normalize(); if (p1.lengthSq() < 0.01) p1.set(1, 0, 0); const p2 = d.clone().cross(p1).normalize();
  const pts = []; for (let i = 0; i <= SEG; i++) { const t = i / SEG; const p = a.clone().addScaledVector(d, t);
    if (i > 0 && i < SEG) { p.addScaledVector(p1, rnd(i, seed) * amp * 2); p.addScaledVector(p2, rnd(i + 50, seed) * amp); } pts.push(p); }
  for (let i = 0; i < SEG; i++) { const q = pts[i], r = pts[i + 1]; const dd = r.clone().sub(q); const l = dd.length() || 0.001;
    for (const m of [g.userData.core[i], g.userData.glow[i]]) { m.position.copy(q).add(r).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), dd.normalize()); m.scale.set(thick, l, thick); } }
  return g;
}
function hair(on, amt = 1) { SPIKES.visible = on && amt > 0.02; SPIKES.scale.setScalar(Math.max(0.02, amt)); }
function sweat(s, lt, on = true, who = s.hero) { const sw = s.P.sweat; sw.visible = on; const hp = who.position; sw.position.set(hp.x, hp.y + 1.48, hp.z);
  sw.userData.items.forEach((d, i) => { d.position.y = [0.12, 0.05, 0.3][i] - ((lt * 0.6 + i * 0.3) % 1) * 0.25; }); }
function calDay(s, d, x = 1.0, y = 2.05, z = -1.4) { const c = s.P.cal; c.visible = true; c.position.set(x, y, z); c.userData.items.forEach((p, i) => { p.visible = i >= d - 1; }); }
function heroAt(s, x = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, 0, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
const KNOB = (s) => { const d = s.P.door; return V(d.position.x - 0.32, 1.0, d.position.z + 0.1); };
// the big zap at the door (cold open + day22 recall)
function doorBlast(s, lt, t0) {
  const d = s.P.door; d.visible = true; d.position.set(0.75, 0, -0.25);
  const turn = lt > t0 + 1.35 ? 0 : 0.55; const h = heroAt(s, -0.35, 0.15, turn);
  const knob = KNOB(s);
  if (lt < t0 + 1.35) { h.reach('R', knob.clone().add(V(-0.07, 0, 0.04))); h.hand('R', 'pa'); } else { h.arm('R', 1.6, 0.4, 0.4); h.hand('R', 'choki'); }
  h.arm('L', 0.9, 0.9, 0.2); h.hand('L', 'pa');
  const u = k(lt, t0, t0 + 1.1); const pv = d.userData.pv;
  if (lt > t0) { const f = k(lt, t0 + 0.05, t0 + 1.6); pv.position.set(0.45 + 0.7 * f, 4.2 * f, 0.6 * f); pv.rotation.set(-1.6 * f, -1.4 * f, -2.4 * f); }
  else { pv.position.set(0.45, 0, 0); pv.rotation.set(0, 0, 0); }
  if (lt > t0 && u < 1) { const hp = h.handPos('R');
    bolt(s, 0, hp, knob, 0.06, lt, 1.2);
    bolt(s, 1, hp, V(1.6, 3.6, -0.6), 0.35, lt, 1.6); bolt(s, 2, hp, V(-1.2, 3.4, -0.4), 0.35, lt + 0.3, 1.4);
    bolt(s, 3, knob, V(2.2, 0.0, 0.2), 0.25, lt + 0.6, 1.2); bolt(s, 4, hp, V(0.3, 3.9, -1.0), 0.3, lt + 0.9, 1.3); }
  hair(lt > t0, ease(k(lt, t0, t0 + 0.2)));
  return h;
}

const plan = [
  // 0) cold open: knob touch -> giant zap, door flies off, hair spiked -> push in: "…パチッ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.5, 6.3], p1: [-0.35, 1.6, 2.9], l0: [0.15, 1.6, 0], l1: [-0.35, 1.55, 0.15], hold: 1.2, dur: 1.9 },
    shake: [[0.15, 0.07, 0.9]], lines: [[0.15, 1.0]],
    sfx: [[0.12, 'zap_big', -9], [0.18, 'text_impact', -10], [0.4, 'whoosh_gust', -12], [2.3, 'text_tin', -11]],
    stamps: [{ t: 0.2, text: 'バリバリッ!!', x: 560, y: 1450, rot: -6, color: YEL, size: 84, dur: 1.15 },
      { t: 2.2, text: '…パチッ♪', x: 560, y: 1420, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const h = doorBlast(s, lt, 0.12);
      if (lt < 1.47) h.face({ lid: 0, brow: 0.8, browY: 1, look: [0.5, 0.2], mouth: 'o', open: 0.9 });
      else { h.face({ lid: 0.55, brow: 0.2, look: [0, 0], mouth: 'smile' }); h.head.rotation.z = 0.1 * ease(k(lt, 1.6, 2.1)); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#7fa8ff', '#eef3ff', '#ffd23a'], show: [],
    cam: { p0: [0.2, 1.5, 4.8], p1: [0.2, 1.45, 4.5], l0: [0.2, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.5, 'zap_small', -12]],
    stamps: [{ t: 2.5, text: '毎日2倍!?', x: 800, y: 1090, rot: 8, color: RED, size: 74, dur: 1.1 }],
    act(lt, s) { const d = s.P.door; d.visible = true; d.position.set(0.95, 0, -0.25); const h = heroAt(s, -0.2, 0.15, 0.35);
      const knob = KNOB(s); const r = 0.12 * (1 - ease(k(lt, 0.5, 2.4)));
      h.reach('R', knob.clone().add(V(-0.08 - r, 0, 0.04))); h.hand('R', 'choki'); h.arm('L', 0.5, 0.6, 0.4); h.hand('L', 'gu');
      if (lt > 2.45 && lt < 2.7) bolt(s, 0, h.handPos('R'), knob, 0.02, lt);
      h.face(lt < 2.45 ? { lid: 0.35, brow: -0.4, look: [0.5, -0.1], mouth: 'flat' } : { lid: 0, brow: 0.9, browY: 1, look: [0, 0], mouth: 'o', open: 1 }); } },
  // 2) now: about 3,000 V
  { sc: 'st', say: ['now'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['静電気', '約3千ボルト'],
    cam: { p0: [0.2, 1.5, 4.8], p1: [0.2, 1.45, 4.4], l0: [0.2, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.6, 'zap_small', -12], [2.7, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '約[3千ボルト]', y: 480, size: 82, border: CY, sub: 'パチッと感じはじめる目安' }] : []; },
    note: 'エネルギーは人体150pFで試算',
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: 'ドアノブでパチッ', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 2.65, text: 'パチッ', x: 720, y: 1080, rot: 8, color: '#ffffff', size: 60, dur: 0.6 }],
    act(lt, s) { const d = s.P.door; d.visible = true; d.position.set(0.95, 0, -0.25); calDay(s, 1, -1.05); const h = heroAt(s, -0.15, 0.15, 0.3);
      const knob = KNOB(s); const back = lt > 2.75 ? 0.15 : 0; h.reach('R', knob.clone().add(V(-0.07 - back, 0, 0.05))); h.hand('R', 'choki');
      h.arm('L', 0.3, 0.5, 0.3); h.hand('L', 'pa');
      if (lt > 2.6 && lt < 2.8) bolt(s, 0, h.handPos('R'), knob, 0.01, lt);
      h.face(lt < 2.6 ? { lid: 0.4, brow: 0.2, look: [0.5, -0.1], mouth: 'smile' } : { lid: 0.1, brow: -0.8, look: [0.5, 0], mouth: 'o', open: 0.6 }); } },
  // 3) day 4: 24 kV, sweater sparks 8 mm
  { sc: 'st', say: ['day4'], pre: 0.12, pal: ['#7bd88f', '#effbf1', '#ff8fb0'], show: [], hud: ['4日目', '2万4千ボルト'], hudColor: YEL,
    cam: { p0: [0.1, 1.5, 4.6], p1: [0.1, 1.45, 4.2], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.4, 'zap_small', -12], [2.9, 'zap_small', -13], [3.3, 'zap_small', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '4日目 [2万4千ボルト]', y: 480, size: 72, border: YEL, sub: '3千ボルト×2の3乗（試算）' }] : []; },
    note: '1センチあたり3万ボルトで火花と試算',
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: 'セーターで火花8ミリ', x: 540, y: 1560, h: 100, bg: '#ffffff' }] : []; },
    stamps: [{ t: 2.45, text: 'パチパチッ', x: 760, y: 1060, rot: 8, color: '#ffffff', size: 60, dur: 0.9 }],
    act(lt, s) { const h = heroAt(s, -0.1, 0); calDay(s, 4, -1.05); const pull = Math.sin(lt * 5) * 0.04;
      h.reach('L', V(-0.25, 1.0 + pull, 0.38)); h.reach('R', V(0.15, 1.05 - pull, 0.38)); h.hand('L', 'gu'); h.hand('R', 'gu');
      if (lt > 2.4) { const fl = Math.floor(lt * 6) % 3; const c = V(-0.1, 1.05, 0.36);
        bolt(s, 0, c.clone().add(V(-0.1, 0.05 * fl, 0)), c.clone().add(V(0.05, 0.12, 0.05)), 0.03, lt);
        bolt(s, 1, c.clone().add(V(0.12, -0.1, 0)), c.clone().add(V(0.25, 0.02, 0.05)), 0.03, lt + 0.4);
        bolt(s, 2, c.clone().add(V(-0.25, 0.25, 0)), c.clone().add(V(-0.12, 0.35, 0.05)), 0.03, lt + 0.8); }
      h.face(lt < 2.4 ? { lid: 0.3, brow: -0.3, look: [0, -0.5], mouth: 'flat' } : { lid: 0, brow: -0.9, browY: 1, look: [0.2, -0.4], mouth: 'o', open: 0.7 }); } },
  // 4) day 6: 100 kV, a fluorescent tube lights in your hand
  { sc: 'st', say: ['day6'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hud: ['6日目', '10万ボルト'], hudColor: YEL,
    cam: { p0: [0.0, 1.5, 4.5], p1: [0.0, 1.45, 4.1], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.0, 'zap_small', -12], [2.15, 'emo_shine', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '6日目 [10万ボルト]', y: 480, size: 76, border: YEL, sub: '9万6千ボルト（試算）' }] : []; },
    tags(lt) { const t0 = 2.1; return lt > t0 ? [{ t: t0, text: '指先で蛍光灯が光る', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, 0, 0); calDay(s, 6, -1.1);
      const t = s.P.tube; t.visible = true; h.reach('L', V(-0.4, 0.92, 0.45)); h.hand('L', 'gu'); t.position.copy(h.handPos('L')).add(V(0.3, 0.04, 0.08)); t.rotation.set(0, 0, 0.12);
      const tip = t.position.clone().add(V(0.5, 0.06, 0)); const on = lt > 2.0;
      h.reach('R', tip.clone().add(V(0.12, -0.05, 0.03))); h.hand('R', 'choki');
      t.userData.t.material = on ? LIT : M('#e4ebf2'); t.userData.h.visible = on;
      if (lt > 2.0 && lt < 2.6) bolt(s, 0, h.handPos('R'), tip, 0.02, lt);
      h.face(on ? { lid: 0, brow: 0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.9 } : { lid: 0.4, brow: 0.3, look: [0.4, 0.2], mouth: 'smile' }); } },
  // 5) day 7: 190 kV, all hair stands up
  { sc: 'st', say: ['day7'], pre: 0.12, pal: ['#ff8f3a', '#fff0e0', '#3f6fd8'], show: [], hud: ['7日目', '19万ボルト'], hudColor: YEL,
    cam: { p0: [0.0, 1.55, 4.3], p1: [0.0, 1.5, 3.9], l0: [0.0, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.1, 'comic_boyon', -11], [2.2, 'zap_small', -13], [3.0, 'sparkle', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '7日目 [19万ボルト]', y: 480, size: 76, border: YEL, sub: '3千ボルト×2の6乗（試算）' }] : []; },
    tags(lt) { const t0 = 2.1; return lt > t0 ? [{ t: t0, text: '髪が全部さか立ち', x: 540, y: 1460, h: 100, bg: YEL }, { t: t0 + 0.8, text: 'セット不要？', x: 540, y: 1580, h: 74, bg: '#ffffff' }] : []; },
    act(lt, s) { const h = heroAt(s, 0, 0); calDay(s, 7, -1.05); hair(lt > 2.1, ease(k(lt, 2.1, 2.4)));
      h.arm('L', 1.7, 0.9, 1.4); h.arm('R', 1.7, 0.9, 1.4); h.hand('L', 'pa'); h.hand('R', 'pa');
      h.face(lt < 2.1 ? { lid: 0.4, brow: 0.2, look: [0, 0.5], mouth: 'flat' } : { lid: 0.3, brow: 0.5, look: [0, 0.4], mouth: 'smile' }); } },
  // 6) day 10: spark 50 cm, one zap lights an LED bulb for 22 s
  { sc: 'st', say: ['day10'], pre: 0.12, pal: ['#5aa9ff', '#e6f2ff', '#ffd23a'], show: [], hud: ['10日目', '150万ボルト'], hudColor: YEL,
    cam: { p0: [0.0, 1.5, 4.7], p1: [0.0, 1.45, 4.3], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'zap_big', -13], [2.5, 'text_pa', -10], [3.6, 'emo_shine', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '10日目 火花[50センチ]', y: 480, size: 72, border: YEL, sub: 'パチッ1回 約180ジュール（試算）' }] : []; },
    note: '8WのLED電球で試算',
    tags(lt) { const t0 = 3.6; return lt > t0 ? [{ t: t0, text: 'LED電球 22秒', x: 540, y: 1560, h: 104, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, 0.35, 0, -0.2); hair(true, 0.8); calDay(s, 10, 1.15);
      h.reach('L', V(0.05, 1.25, 0.45)); h.hand('L', 'choki');
      const b = s.P.bulb; b.visible = true; b.position.set(-0.6, 1.25, 0.4); const on = lt > 3.5; b.userData.gl.material = on ? BULB : M('#eef2f6', 0.3); b.userData.h.visible = on;
      h.arm('R', 0.4, 0.5, 0.3); h.hand('R', 'pa');
      if (lt > 1.0 && lt < 3.6) bolt(s, 0, h.handPos('L'), b.position.clone().add(V(0.12, 0, 0)), 0.08, lt, 1.1);
      h.face(on ? { lid: 0.4, brow: 0.6, look: [-0.6, 0], mouth: 'smile' } : { lid: 0.1, brow: 0.7, look: [-0.6, 0], mouth: 'o', open: 0.5 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const h = heroAt(s, 0, 0); hair(true, 0.9); h.arm('L', 1.2, 0.3, 1.5); h.arm('R', 1.2, 0.3, 1.5); h.hand('L', 'pa'); h.hand('R', 'pa');
      h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) day 8: handshake spark 13 cm
  { sc: 'st', say: ['hand'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: [], hero2: true, hud: ['8日目', '握手'], hudColor: RED,
    cam: { p0: [0.0, 1.55, 5.6], p1: [0.0, 1.5, 5.2], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.3, 'zap_big', -12], [1.45, 'comic_surprise', -12], [2.8, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '握手で 火花[13センチ]', y: 480, size: 72, border: RED, sub: '8日目 38万ボルト（試算）' }] : []; },
    tags(lt) { const t0 = 2.8; return lt > t0 ? [{ t: t0, text: '手がつなげない', x: 540, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.35, text: 'バチッ!!', x: 540, y: 1100, rot: -6, color: YEL, size: 72, dur: 0.8 }],
    act(lt, s) { const back = ease(k(lt, 1.35, 1.7)); const h = heroAt(s, -0.7 - 0.15 * back, 0.1, 0.5); hair(true, 0.9);
      const h2 = s.hero2.userData; s.hero2.position.set(0.7 + 0.15 * back, 0, 0.1); s.hero2.rotation.set(0, -0.5, 0);
      const meet = Math.min(ease(k(lt, 0.2, 1.3)), 1) * (1 - back * 0.8);
      h.reach('R', V(-0.35 + 0.22 * meet, 1.0, 0.45)); h.hand('R', 'pa'); h2.reach('L', V(0.35 - 0.22 * meet, 1.0, 0.45)); h2.hand('L', 'pa');
      if (back > 0) { h.arm('L', 1.4, 0.6, 1.0); h2.arm('R', 1.4, 0.6, 1.0); } else { h.arm('L', 0.3, 0.5, 0.3); h2.arm('R', 0.3, 0.5, 0.3); }
      h.hand('L', 'pa'); h2.hand('R', 'pa');
      if (lt > 1.3 && lt < 1.9) bolt(s, 0, h.handPos('R'), h2.handPos('L'), 0.05, lt, 1.2);
      const sc = { lid: 0, brow: -0.9, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 };
      h.face(lt < 1.3 ? { lid: 0.4, brow: 0.3, look: [0.6, 0], mouth: 'smile' } : sc); h2.face(lt < 1.3 ? { lid: 0.3, brow: 0.2, look: [-0.6, 0], mouth: 'smile' } : sc); } },
  // 9) phone: rated ~15 kV -> broken on day 4
  { sc: 'st', say: ['phone'], pre: 0.12, pal: ['#ffcf3a', '#fff8e0', '#d84f3f'], show: [], hud: ['スマホ', '1万5千ボルト'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.4], p1: [0.0, 1.45, 4.0], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.8, 'zap_small', -11], [3.0, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'スマホ [1万5千ボルト]', y: 480, size: 70, border: RED, sub: '静電気テストの いちばん強い目安' }] : []; },
    note: '国際規格 IEC 61000-4-2 レベル4（気中）',
    tags(lt) { const t0 = 2.8; return lt > t0 ? [{ t: t0, text: '4日目でこえる', x: 540, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 2.9, text: 'プツン', x: 760, y: 1050, rot: 8, color: '#ffffff', size: 60, dur: 0.8 }],
    act(lt, s) { const h = heroAt(s, 0, 0); hair(true, 0.6);
      h.reach('L', V(-0.15, 1.05, 0.45)); h.hand('L', 'gu'); const p = s.P.phone; p.visible = true; p.position.copy(h.handPos('L')).add(V(0.05, 0.06, 0.05)); p.rotation.set(-0.6, 0, -0.2);
      const dead = lt > 2.85; p.userData.sc.material = dead ? M('#111318') : M('#5ad1ff');
      const tap = lt < 2.8 ? Math.abs(Math.sin(lt * 4)) * 0.05 : 0; h.reach('R', V(0.1, 1.2 - tap, 0.48)); h.hand('R', 'choki');
      if (lt > 2.8 && lt < 3.1) bolt(s, 0, h.handPos('R'), p.position, 0.02, lt);
      h.face(!dead ? { lid: 0.3, brow: 0.2, look: [-0.2, -0.6], mouth: 'smile' } : { lid: 0, brow: -1, browY: 1, look: [-0.2, -0.5], mouth: 'o', open: 0.7 }); } },
  // 10) self-service gas: too scary
  { sc: 'st', say: ['gas'], pre: 0.12, pal: ['#ff9fc8', '#fff0f6', '#3f6fd8'], show: [], hud: ['給油', 'こわい'], hudColor: RED,
    cam: { p0: [0.1, 1.5, 5.4], p1: [0.1, 1.5, 5.0], l0: [0.1, 1.25, 0] },
    sfx: [[0.2, 'text_pa', -10], [0.9, 'comic_surprise', -12]],
    tags(lt) { const t0 = 0.5; return lt > t0 ? [{ t: t0, text: 'ガソリンに火花は大敵', x: 540, y: 1560, h: 96, bg: RED, fg: '#ffffff' }] : []; },
    note: '給油の前は静電気除去シートにタッチ',
    act(lt, s) { const p = s.P.pump; p.visible = true; p.position.set(0.8, 0, -0.3); p.rotation.y = -0.3;
      const h = heroAt(s, -0.45 - 0.1 * ease(k(lt, 0.6, 1.0)), 0.2, 0.4); hair(true, 0.7); sweat(s, lt, true);
      h.arm('L', 1.0, 0.5, 0.2); h.arm('R', 1.0, 0.5, 0.2); h.hand('L', 'pa'); h.hand('R', 'pa');
      h.face({ lid: 0.1, brow: -1, browY: 0.6, look: [0.6, 0], mouth: 'o', open: 0.4 }); } },
  // 11) day 22: one zap = 2 lightning strikes (cold open recall, storm palette)
  { sc: 'st', say: ['day22'], pre: 0.12, pal: STORM, dim: 0.95, show: [], hud: ['22日目', '雷2回分'], hudColor: RED,
    cam: { p0: [0.15, 1.5, 6.3], p1: [0.1, 1.5, 5.9], l0: [0.2, 1.7, 0] },
    shake: [[1.7, 0.05, 0.6]], lines: [[1.7, 0.9]],
    sfx: [[1.65, 'zap_big', -10], [1.75, 'text_pa', -10], [3.2, 'impact_don', -10]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '22日目 [雷2回分]', y: 400, size: 76, border: RED, sub: 'パチッ1回 約30億ジュール（試算）' }] : []; },
    note: '雷1回 約15億ジュール（気象庁）',
    stamps: [{ t: 1.75, text: 'バリバリッ!!', x: 560, y: 1480, rot: -6, color: YEL, size: 80, dur: 1.0 }],
    act(lt, s) { const h = doorBlast(s, lt, 1.65); const c = s.P.cloud; c.visible = true; c.position.set(0.4, 4.0, -1.5);
      calDay(s, 22, -1.6, 2.4, -1.2);
      h.face(lt < 1.65 ? { lid: 0.3, brow: 0.2, look: [0.5, -0.1], mouth: 'flat' } : lt < 3.0 ? { lid: 0, brow: 0.8, browY: 1, look: [0.5, 0.2], mouth: 'o', open: 0.9 } : { lid: 0.55, brow: 0.2, look: [0, 0], mouth: 'smile' }); } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.45, 4.8], p1: [0.05, 1.45, 4.6], l0: [0, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, -0.05, 0); hair(true, 0.75); h.arm('R', 1.6, 0.5, 0.5); h.hand('R', 'choki');
      h.arm('L', 1.5, 0.6, 0.8); h.hand('L', 'pa'); h.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); h.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
// hair spikes live on the head (outside P): hide them unless the shot turns them on
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) { if (SPIKES) hair(false); const pv = s.P.door.userData.pv; pv.position.set(0.45, 0, 0); pv.rotation.set(0, 0, 0); return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも冬の静電気が', '毎日[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['静電気', '毎日×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
