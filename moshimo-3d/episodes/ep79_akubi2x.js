// ep79_akubi2x (pop / arm A 原因を拡大＝体が毎日やること): もしもあくびが毎日2倍大きくなったら？
// 型は sp_geppu2x / ep78。台本・数字・小道具は自作。
// 前提（試算）:
//   1日目 あくび1回で吸う空気 2L（深呼吸ぐらいと仮定）→ n日目 2^n L
//   3日目 8L（大人の肺に入る空気 約5〜6Lの目安をこえる）/ 10日目 1,024L＝お風呂(200L)5.1杯 / 15日目 32,768L＝6畳(約24m³)の1.37杯
//   31日目 2^31 L = 214.7万m³ ＝ 東京ドーム(約124万m³) 1.73杯
//   吸いこむ風: 口の面積20cm²・2秒で吸うと 風速 = (2^n/1000)/2/0.002 m/s → 6日目 16m/s（気象庁：15m/s以上は風に向かって歩けない）
//   7日目 32m/s（気象庁：暴風警報の基準 25m/s以上＝非常に強い風）
import { run, THREE, V, clamp, ease, canvasTex } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep79_akubi2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S; const YAWN = [];
const G = () => new THREE.Group();
const HOOK = ['#ff9a5a', '#fff1e4', '#3f6fd8'];
const NP = 31, NS = 16;
const tex = (w, h, draw) => new THREE.MeshBasicMaterial({ map: canvasTex(w, h, draw), transparent: true });
function plate(w, h, pw, ph, draw) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), tex(pw, ph, draw)); }
const STREAK = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, depthWrite: false });

function mouthOn(head) { // big yawning mouth (child of the head, outside P)
  const g = G(); g.position.set(0, -0.19, 0.34); head.add(g);
  sph(1, M('#5a1a22', 0.6), 0, 0, 0, g, 0.14, 0.17, 0.07);
  sph(1, M('#ff8a9a', 0.6), 0, -0.08, 0.03, g, 0.08, 0.04, 0.04);
  sph(1, M('#ffffff', 0.4), 0, 0.14, 0.02, g, 0.08, 0.02, 0.03);
  g.visible = false; YAWN.push(g); return g;
}
function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  api.hero.userData.yawnM = mouthOn(api.hero.userData.head);
  api.hero2.userData.yawnM = mouthOn(api.hero2.userData.head);
  // wind streaks
  { const g = G(); g.userData.items = []; const geo = new THREE.BoxGeometry(0.02, 0.02, 1);
    for (let i = 0; i < NS; i++) { const m = new THREE.Mesh(geo, STREAK); g.add(m); g.userData.items.push(m); } reg('streaks', g); }
  // 2L bottle
  { const g = G(); cyl(0.07, 0.07, 0.32, M('#bfe8ff', 0.15), 0, 0, 0, g); cyl(0.07, 0.03, 0.08, M('#bfe8ff', 0.15), 0, 0.2, 0, g);
    cyl(0.032, 0.032, 0.04, '#3f6fd8', 0, 0.26, 0, g); rbox(0.145, 0.1, 0.145, 0.02, '#ff5a4f', 0, 0, 0, g); reg('pet', g); }
  // bathtubs
  for (let i = 0; i < 5; i++) { const g = G(); rbox(0.9, 0.45, 0.5, 0.08, '#ffffff', 0, 0.225, 0, g); rbox(0.78, 0.04, 0.38, 0.04, '#8fd8ff', 0, 0.43, 0, g);
    for (const x of [-0.35, 0.35]) sph(0.05, '#d9dde3', x, 0.02, 0, g); reg('tub' + i, g); }
  // papers (meeting)
  for (let i = 0; i < 6; i++) { const p = plate(0.22, 0.3, 110, 150, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 110, 150); c.fillStyle = '#9aa4b8';
      for (let r = 0; r < 6; r++) c.fillRect(12, 16 + r * 20, r % 2 ? 60 : 86, 8); }); p.material.side = THREE.DoubleSide; reg('paper' + i, p); }
  // dome (generic stadium roof)
  { const g = G(); const d = sph(1, M('#f4f6fa', 0.4), 0, 0, 0, g, 1.6, 0.6, 1.2); d.position.y = 0.05; cyl(1.65, 1.65, 0.25, '#c9d2dc', 0, 0.05, 0, g);
    reg('dome', g); }
  // calendar
  { const g = G(); rbox(0.78, 0.92, 0.05, 0.04, '#ffffff', 0, 0, 0, g); rbox(0.78, 0.2, 0.06, 0.04, '#2e7dd7', 0, 0.38, 0, g); g.userData.items = [];
    for (let i = 0; i < NP; i++) { const p = plate(0.7, 0.62, 280, 248, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 280, 248); c.fillStyle = i >= 6 ? RED : '#2c3b6b';
      c.font = 'bold 150px sans-serif'; c.textAlign = 'center'; c.fillText(String(i + 1), 140, 150); c.font = 'bold 54px sans-serif'; c.fillText('日目', 140, 228); });
      p.position.set(0, -0.08, 0.035 + (NP - i) * 0.002); g.add(p); g.userData.items.push(p); }
    reg('cal', g); }
  // sweat drops
  { const g = G(); g.userData.items = [[-0.42, 0.12], [0.44, 0.05], [0.36, 0.3]].map(([x, y]) => sph(0.05, M('#7fd7ff', 0.2), x, y, 0.2, g, 0.8, 1.2, 0.8)); reg('sweat', g); }
}

function calDay(s, d, x = 1.0, y = 2.05, z = -1.4) { const c = s.P.cal; c.visible = true; c.position.set(x, y, z); c.userData.items.forEach((p, i) => { p.visible = i >= d - 1; }); }
function heroAt(s, x = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, 0, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
function sweat(s, lt, who) { const sw = s.P.sweat; sw.visible = true; const hp = who.position; sw.position.set(hp.x, hp.y + 1.48, hp.z);
  sw.userData.items.forEach((d, i) => { d.position.y = [0.12, 0.05, 0.3][i] - ((lt * 0.6 + i * 0.3) % 1) * 0.25; }); }
// a yawn: amt 0..1 opens the big mouth, sleepy eyes, arms stretched up
function yawn(u, amt, stretch = true) {
  const m = u.yawnM; m.visible = amt > 0.03; m.scale.setScalar(Math.max(0.03, amt));
  u.face({ lid: 0.55 + 0.4 * amt, brow: -0.4 * amt, look: [0, 0.2], mouth: 'o', open: 1 });
  if (stretch) { const a = 1.2 + 1.5 * amt; u.arm('L', a, 0.5, 0.4); u.arm('R', a, 0.5, 0.4); u.hand('L', 'gu'); u.hand('R', 'gu'); }
}
function mouthPos(who) { who.updateMatrixWorld(true); return who.userData.head.localToWorld(V(0, -0.19, 0.5)); }
// streaks flowing into a point
function wind(s, lt, to, on, spread = 1.6, speed = 1.4) { const g = s.P.streaks; g.visible = on; if (!on) return;
  g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1);
  g.userData.items.forEach((m, i) => { const a = i * 2.39, r = spread * (0.6 + 0.4 * ((i * 7) % 5) / 4); const ph = ((lt * speed + i * 0.37) % 1);
    const from = to.clone().add(V(Math.cos(a) * r, Math.sin(a) * r * 0.6, 0.3 + 0.4 * Math.sin(i))); const p = from.clone().lerp(to, ph);
    m.position.copy(p); m.lookAt(to); m.scale.set(1, 1, 0.35 * (1 - ph) + 0.05); m.visible = ph < 0.95; }); }
// fly an object into the mouth: e 0..1
function suck(o, from, to, e, spin = 3) { o.visible = e < 0.97; const p = from.clone().lerp(to, e * e); o.position.copy(p);
  const h = o.userData.home ? o.userData.home[2] : V(1, 1, 1); o.scale.copy(h).multiplyScalar(Math.max(0.05, 1 - e * e)); o.rotation.set(e * spin, e * spin * 0.7, e * spin * 0.4); }
// the big room yawn (cold open + day15 recall)
const ROOM = [['books', [-1.3, 0.9, -0.4]], ['cup', [1.2, 0.95, -0.2]], ['clock', [-0.9, 2.1, -1.0]], ['onigiri', [1.0, 1.6, -0.6]], ['ball', [-1.5, 0.3, 0.2]], ['lamp', [1.5, 0.1, -0.5]]];
function roomYawn(s, lt, t0, t1 = t0 + 1.5) {
  const h = heroAt(s, 0, 0.1); const amt = lt < t0 ? ease(k(lt, t0 - 0.3, t0)) : lt < t1 ? 1 : 1 - ease(k(lt, t1, t1 + 0.3));
  yawn(h, amt); const mp = mouthPos(s.hero); wind(s, lt, mp, lt > t0 && lt < t1, 1.8, 2.2);
  ROOM.forEach(([n, f], i) => { const o = s.P[n]; if (!o) return; o.visible = true; const ts = t0 + 0.05 + i * 0.12; suck(o, V(...f), mp, ease(k(lt, ts, ts + 0.7)), 4); });
  return h;
}

const plan = [
  // 0) cold open: day 15 — a yawn sucks the whole room in -> push in: puffed cheeks "…ねむっ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [0.0, 1.5, 6.2], p1: [0.0, 1.55, 2.9], l0: [0.0, 1.4, 0], l1: [0.0, 1.5, 0.1], hold: 1.3, dur: 1.7 },
    shake: [[0.12, 0.06, 1.1]], lines: [[0.12, 1.2]],
    sfx: [[0.1, 'whoosh_gust', -9], [0.15, 'text_impact', -10], [0.6, 'whoosh_swing', -12], [1.3, 'comic_eat', -11], [2.3, 'text_tin', -11]],
    stamps: [{ t: 0.15, text: 'ズゴゴゴッ!!', x: 560, y: 1450, rot: -6, color: YEL, size: 84, dur: 1.2 },
      { t: 2.2, text: '…ねむっ♪', x: 560, y: 1420, rot: -5, color: '#ffffff', size: 64, dur: 0.8 }],
    act(lt, s) { const h = roomYawn(s, lt, 0.12, 1.3);
      if (lt > 1.6) { h.face({ lid: 0.75, brow: -0.2, look: [0, 0], mouth: 'smile' }); h.head.scale.set(1.08, 1, 1); h.head.rotation.z = 0.12 * ease(k(lt, 1.7, 2.2));
        h.arm('L', 0.4, 0.3, 0.6); h.arm('R', 0.4, 0.3, 0.6); h.hand('L', 'pa'); h.hand('R', 'pa'); } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#7fa8ff', '#eef3ff', '#ffd23a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.4, 'whoosh_gust', -13]],
    stamps: [{ t: 2.5, text: '毎日2倍!?', x: 800, y: 1090, rot: 8, color: RED, size: 74, dur: 1.1 }],
    act(lt, s) { const h = heroAt(s, -0.1, 0.1, 0.15); const a = ease(k(lt, 2.2, 2.6)) * (1 - ease(k(lt, 3.6, 3.9)));
      if (a > 0) yawn(h, a * 0.6); else { h.arm('L', 0.3, 0.4, 0.3); h.arm('R', 0.9, 0.4, 1.6); h.hand('R', 'pa'); h.face({ lid: 0.3, brow: 0.3, look: [0.3, 0.2], mouth: 'smile' }); } } },
  // 2) now: ~2 L
  { sc: 'st', say: ['now'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hud: ['あくび', '約2リットル'],
    cam: { p0: [0.1, 1.5, 4.7], p1: [0.1, 1.45, 4.3], l0: [0.1, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.3, 'comic_pico', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '約[2リットル]', y: 480, size: 84, border: CY, sub: '1回で吸う空気（試算）' }] : []; },
    note: '深呼吸ぐらいと仮定して試算',
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: 'ペットボトル1本分', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, 0.1, 0.1, -0.15); const p = s.P.pet; p.visible = true;
      h.reach('R', V(0.55, 1.0, 0.45)); h.hand('R', 'gu'); p.position.copy(h.handPos('R')).add(V(0.02, 0.06, 0.06));
      const a = ease(k(lt, 0.6, 1.0)) * (1 - ease(k(lt, 2.0, 2.3)));
      if (a > 0) { yawn(h, a * 0.7, false); h.arm('L', 2.2, 0.5, 0.4); h.hand('L', 'gu'); } else { h.arm('L', 0.4, 0.4, 0.3); h.hand('L', 'pa'); h.face({ lid: 0.3, brow: 0.2, look: [0.6, -0.2], mouth: 'smile' }); } } },
  // 3) day 3: 8 L, the chest balloons
  { sc: 'st', say: ['day3'], pre: 0.12, pal: ['#7bd88f', '#effbf1', '#ff8fb0'], show: [], hud: ['3日目', '8リットル'], hudColor: YEL,
    cam: { p0: [0.0, 1.5, 4.6], p1: [0.0, 1.45, 4.2], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'whoosh_gust', -13], [2.3, 'comic_boyon', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '3日目 [8リットル]', y: 480, size: 78, border: YEL, sub: '2リットル×2の2乗（試算）' }] : []; },
    note: '大人の肺に入る空気は約5〜6L（目安）',
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: 'もう肺に入りきらない', x: 540, y: 1560, h: 100, bg: '#ffffff' }] : []; },
    stamps: [{ t: 2.35, text: 'ぷくーっ', x: 780, y: 1060, rot: 8, color: '#ffffff', size: 60, dur: 0.9 }],
    act(lt, s) { const h = heroAt(s, 0, 0); const a = ease(k(lt, 0.9, 1.3)) * (1 - ease(k(lt, 2.0, 2.3)));
      const puff = 1 + 0.3 * ease(k(lt, 2.0, 2.4)); h.body.scale.set(puff, 1, puff);
      if (a > 0) yawn(h, a * 0.85); else if (lt > 2.0) { h.reach('L', V(-0.2, 0.85, 0.5)); h.reach('R', V(0.2, 0.85, 0.5)); h.hand('L', 'pa'); h.hand('R', 'pa');
        h.face({ lid: 0, brow: -0.8, browY: 1, look: [0, -0.4], mouth: 'o', open: 0.5 }); h.head.scale.set(1.08, 1, 1); }
      else h.face({ lid: 0.4, brow: 0.2, look: [0, 0.2], mouth: 'flat' }); } },
  // 4) day 6: suction wind 16 m/s, the person in front can't walk
  { sc: 'st', say: ['day6'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hero2: true, hud: ['6日目', '秒速16m'], hudColor: YEL,
    cam: { p0: [0.0, 1.55, 5.6], p1: [0.0, 1.5, 5.2], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'whoosh_gust', -10], [3.0, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '吸いこむ風 [秒速16m]', y: 480, size: 70, border: YEL, sub: '口20cm²・2秒で吸うと（試算）' }] : []; },
    note: '15m/s以上で歩けない（気象庁）',
    tags(lt) { const t0 = 3.0; return lt > t0 ? [{ t: t0, text: '前の人が歩けない', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, -0.7, 0.1, 0.5); const a = ease(k(lt, 1.4, 1.8));
      yawn(h, a); const on = lt > 1.6; wind(s, lt, mouthPos(s.hero), on, 1.4, 2.0);
      const h2 = s.hero2.userData; const pull = on ? ease(k(lt, 1.6, 3.0)) : 0; s.hero2.position.set(0.85 - 0.15 * pull, 0, 0.1); s.hero2.rotation.set(0, Math.PI * 0.35 + 0.6 * (1 - pull), 0);
      h2.body.rotation.z = 0.25 * pull; h2.arm('L', 1.6 * pull + 0.2, 0.9, 0.5); h2.arm('R', 1.6 * pull + 0.2, 0.9, 0.5); h2.hand('L', 'pa'); h2.hand('R', 'pa');
      h2.face(pull > 0.2 ? { lid: 0, brow: -1, browY: 1, look: [-0.5, 0], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.2, look: [0.3, 0], mouth: 'smile' });
      if (pull > 0.3) sweat(s, lt, s.hero2); } },
  // 5) day 10: one yawn = 5 bathtubs of air
  { sc: 'st', say: ['day10'], pre: 0.12, pal: ['#5aa9ff', '#e6f2ff', '#ffd23a'], show: [], hud: ['10日目', '1,024リットル'], hudColor: YEL,
    cam: { p0: [0.0, 1.6, 5.6], p1: [0.0, 1.55, 5.2], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'comic_pico', -13], [0.8, 'comic_pico', -13], [1.0, 'comic_pico', -13], [1.2, 'comic_pico', -13], [1.4, 'comic_pico', -13], [1.9, 'whoosh_gust', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '10日目 [お風呂5杯分]', y: 480, size: 72, border: YEL, sub: '1回 約1,000リットル（試算）' }] : []; },
    note: 'お風呂1杯200Lで試算',
    act(lt, s) { const h = heroAt(s, 0, 0.6);
      const xs = [-1.6, -0.8, 0, 0.8, 1.6]; const mp = mouthPos(s.hero);
      xs.forEach((x, i) => { const o = s.P['tub' + i]; const ap = k(lt, 0.5 + i * 0.2, 0.7 + i * 0.2); o.visible = ap > 0; o.position.set(x, 0, -0.9); o.scale.setScalar(ease(ap));
        if (lt > 2.0) suck(o, V(x, 0.2, -0.9), mp, ease(k(lt, 2.0 + i * 0.08, 2.7 + i * 0.08)), 2); });
      const a = ease(k(lt, 1.7, 2.0)); if (a > 0) { yawn(h, a); wind(s, lt, mp, true, 1.6, 2.2); }
      else { h.arm('L', 0.9, 0.9, 0.3); h.arm('R', 0.9, 0.9, 0.3); h.hand('L', 'pa'); h.hand('R', 'pa'); h.face({ lid: 0.1, brow: 0.6, look: [0, -0.3], mouth: 'o', open: 0.5 }); } } },
  // 6) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const h = heroAt(s, 0, 0); h.arm('L', 1.2, 0.3, 1.5); h.arm('R', 1.2, 0.3, 1.5); h.hand('L', 'pa'); h.hand('R', 'pa');
      h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 7) meeting: 32 m/s, all the papers go into the mouth
  { sc: 'st', say: ['meet'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: [], hero2: true, hud: ['7日目', '会議'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 5.4], p1: [0.0, 1.55, 5.0], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'whoosh_gust', -9], [1.9, 'comic_eat', -11], [2.9, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '風速[32メートル]', y: 480, size: 78, border: RED, sub: '暴風警報の基準25m/sをこえる' }] : []; },
    note: '暴風警報の基準は気象庁の目安',
    tags(lt) { const t0 = 2.9; return lt > t0 ? [{ t: t0, text: '資料が全部 口の中', x: 540, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.6, text: 'バサバサッ', x: 560, y: 1120, rot: -6, color: YEL, size: 66, dur: 0.9 }],
    act(lt, s) { const d = s.P.desk; d.visible = true; d.position.set(0, 0, 0.2); const h = heroAt(s, -0.75, 0.0, 0.45);
      const h2 = s.hero2.userData; s.hero2.position.set(0.8, 0, 0.0); s.hero2.rotation.set(0, -0.45, 0);
      const a = ease(k(lt, 1.3, 1.6)); const mp = mouthPos(s.hero);
      if (a > 0) { yawn(h, a); wind(s, lt, mp, lt > 1.5, 1.3, 2.4); } else { h.reach('R', V(-0.3, 0.85, 0.45)); h.hand('R', 'pa'); h.arm('L', 0.3, 0.4, 0.3); h.face({ lid: 0.5, brow: 0.2, look: [0.5, -0.2], mouth: 'flat' }); }
      for (let i = 0; i < 6; i++) { const p = s.P['paper' + i]; const f = V(-0.3 + i * 0.13, 0.79, 0.15 + (i % 2) * 0.12); p.visible = true;
        if (lt < 1.5) { p.position.copy(f); p.rotation.set(-Math.PI / 2, 0, i * 0.3); p.scale.set(1, 1, 1); } else suck(p, f, mp, ease(k(lt, 1.5 + i * 0.08, 2.1 + i * 0.08)), 5); }
      h2.arm('L', lt > 1.6 ? 1.5 : 0.3, 0.7, 0.6); h2.arm('R', lt > 1.6 ? 1.5 : 0.6, 0.7, 0.6); h2.hand('L', 'pa'); h2.hand('R', 'pa');
      h2.face(lt > 1.6 ? { lid: 0, brow: -1, browY: 1, look: [-0.6, 0.1], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0.3, look: [-0.4, -0.3], mouth: 'smile' }); } },
  // 8) contagious: both yawn and pull at each other
  { sc: 'st', say: ['utsuru'], pre: 0.12, pal: ['#ffcf3a', '#fff8e0', '#d84f3f'], show: [], hero2: true, hud: ['あくび', 'うつる'], hudColor: RED,
    cam: { p0: [0.0, 1.55, 5.3], p1: [0.0, 1.5, 4.9], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_gust', -12], [1.6, 'whoosh_gust', -11], [2.6, 'comic_tsukkomi', -12]],
    note: '親しい人ほど うつりやすいと言われる',
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: 'となりと吸い合い', x: 540, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.6, text: 'つられたっ', x: 760, y: 1060, rot: 8, color: '#ffffff', size: 60, dur: 0.9 }],
    act(lt, s) { const pull = Math.sin(lt * 6) * 0.06 * ease(k(lt, 1.6, 2.0));
      const h = heroAt(s, -0.72 + pull, 0.1, 0.6); const h2 = s.hero2.userData; s.hero2.position.set(0.72 + pull, 0, 0.1); s.hero2.rotation.set(0, -0.6, 0);
      yawn(h, ease(k(lt, 0.6, 1.0))); yawn(h2, ease(k(lt, 1.4, 1.8)));
      if (lt < 1.4) h2.face({ lid: 0.2, brow: -0.6, look: [-0.6, 0], mouth: 'o', open: 0.4 });
      if (lt > 0.9) wind(s, lt, lt < 1.6 ? mouthPos(s.hero) : (Math.floor(lt * 3) % 2 ? mouthPos(s.hero) : mouthPos(s.hero2)), true, 1.0, 2.4); } },
  // 9) day 15: the room yawn (cold open recall)
  { sc: 'st', say: ['room'], pre: 0.12, pal: HOOK, show: [], hud: ['15日目', '部屋の空気'], hudColor: RED,
    cam: { p0: [0.0, 1.55, 6.0], p1: [0.0, 1.5, 5.4], l0: [0.0, 1.4, 0] },
    shake: [[1.5, 0.05, 1.0]], lines: [[1.5, 1.0]],
    sfx: [[0.3, 'text_pa', -10], [1.45, 'whoosh_gust', -9], [1.6, 'text_impact', -11], [2.8, 'comic_eat', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '15日目 [部屋1.4杯分]', y: 420, size: 72, border: RED, sub: '1回 約3万3千リットル（試算）' }] : []; },
    note: '6畳の部屋の空気 約24m³で試算',
    stamps: [{ t: 1.6, text: 'ズゴゴゴッ!!', x: 560, y: 1120, rot: -6, color: YEL, size: 80, dur: 1.1 }],
    act(lt, s) { const h = roomYawn(s, lt, 1.5, 3.0);
      if (lt < 1.2) h.face({ lid: 0.5, brow: 0.1, look: [0, 0.2], mouth: 'flat' });
      if (lt > 3.3) { h.face({ lid: 0.75, brow: -0.2, look: [0, 0], mouth: 'smile' }); h.head.scale.set(1.08, 1, 1); } } },
  // 10) day 31: Tokyo Dome x1.7 in one yawn
  { sc: 'st', say: ['day31'], pre: 0.12, pal: ['#262b58', '#3a4176', '#ffd23a'], dim: 0.95, show: [], hud: ['31日目', '東京ドーム'], hudColor: RED,
    cam: { p0: [0.0, 1.7, 6.4], p1: [0.0, 1.65, 6.0], l0: [0.0, 1.5, 0] },
    shake: [[1.8, 0.05, 1.2]], lines: [[1.8, 1.2]],
    sfx: [[0.3, 'text_pa', -10], [1.7, 'whoosh_gust', -9], [2.0, 'impact_don', -11], [3.3, 'comic_eat', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '31日目 [東京ドーム1.7杯]', y: 420, size: 66, border: RED, sub: '1回 約21億リットル（試算）' }] : []; },
    note: '東京ドームの容積 約124万m³',
    stamps: [{ t: 2.0, text: 'ゴオオオ…', x: 560, y: 1120, rot: -6, color: YEL, size: 76, dur: 1.2 }],
    act(lt, s) { const h = heroAt(s, 0, 0.8); const a = ease(k(lt, 1.5, 1.8)); const mp = mouthPos(s.hero);
      const dm = s.P.dome; dm.visible = true; if (lt < 1.8) { dm.position.set(0.6, 0, -2.6); dm.scale.set(1, 1, 1); dm.rotation.set(0, 0, 0); } else suck(dm, V(0.6, 0, -2.6), mp, ease(k(lt, 1.8, 3.2)), 1.5);
      if (a > 0) { yawn(h, a); wind(s, lt, mp, lt > 1.7, 2.2, 2.0); } else { h.arm('L', 0.5, 0.4, 0.3); h.arm('R', 0.5, 0.4, 0.3); h.face({ lid: 0.6, brow: 0, look: [0, 0.1], mouth: 'flat' }); }
      if (lt > 3.5) { yawn(h, 0, false); h.face({ lid: 0.8, brow: -0.2, look: [0, 0], mouth: 'smile' }); h.head.scale.set(1.1, 1, 1); } } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.45, 4.8], p1: [0.05, 1.45, 4.6], l0: [0, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, -0.05, 0); h.arm('R', 1.6, 0.5, 0.5); h.hand('R', 'choki');
      h.arm('L', 1.5, 0.6, 0.8); h.hand('L', 'pa'); h.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); h.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
// reset the per-character extras every frame (yawn mouths, puffed body/head, leaning)
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.yawnM.visible = false; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); }
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしもあくびが', '毎日[2倍]大きくなったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['あくび', '毎日×2'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
