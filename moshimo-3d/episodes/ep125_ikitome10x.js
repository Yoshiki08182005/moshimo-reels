// ep125_ikitome10x (pop / arm B 体の能力が一発で10倍): もしも息を止められる時間が一発で10倍になったら？
// 型は sp_geppu2x / ep120。台本・数字・小道具は自作。
// 前提（試算）: 息こらえ ふつう1分（仮定。一般の人は30〜90秒が目安）→ 10倍 10分＝600秒
//   プール: 秒速0.8m（仮定）×600秒＝480m ÷25m＝19.2 → 19本
//   カップ麺: 1個3分 → 10分で3つ（3.3）
//   呼吸: 安静時 1分15回（目安 12〜20回）×10分＝150回
//   100倍: 1分×100＝100分＝1時間40分
//   深さ: 秒速1m（仮定）で5分（300秒）下り続ける→300m。水圧は10mごとに約1気圧 → 1+30＝31気圧 → 肺の空気は31分の1（ボイルの法則）。6L→0.19L
//   しゃべれない: 1分300字（仮定）×10分＝3000字
import { run, THREE, V, clamp, ease, lerp } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep125_ikitome10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', GRN = '#5fd38a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#7fd6ff', '#eaf8ff', '#ffd23a'];
const basic2 = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: o < 1, opacity: o });
const glass = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.15, depthWrite: false });

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // water tank (hero stands inside)
  { const g = G(); const W = 1.5, H = 2.4, D = 1.2;
    const w = new THREE.Mesh(new THREE.BoxGeometry(W - 0.04, H - 0.15, D - 0.04), glass('#4fc3ff', 0.26)); w.position.y = (H - 0.15) / 2 + 0.04; g.add(w);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.04, D - 0.04), glass('#bfeaff', 0.5)); top.rotation.x = -Math.PI / 2; top.position.y = H - 0.1; g.add(top);
    for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) cyl(0.025, 0.025, H, '#ffffff', x, H / 2, z, g);
    rbox(W + 0.08, 0.08, D + 0.08, 0.02, '#2f6bd8', 0, 0.04, 0, g); rbox(W + 0.06, 0.04, D + 0.06, 0.01, '#ffffff', 0, H, 0, g);
    reg('tank', g); }
  reg('book', (() => { const b = G(); rbox(0.34, 0.25, 0.04, 0.01, '#e8463c', 0, 0, 0, b); rbox(0.31, 0.22, 0.045, 0.005, '#fffaf0', 0, 0, 0.004, b);
    rbox(0.012, 0.25, 0.05, 0.004, '#9b2a22', 0, 0, 0.002, b); return b; })());
  { const g = G(); g.userData.items = []; const m = glass('#ffffff', 0.75); for (let i = 0; i < 9; i++) g.userData.items.push(sph(0.035 + 0.02 * (i % 3), m, 0, 0, 0, g)); reg('bubbles', g); }
  // pool (side view, long translucent water block with a lane rope)
  { const g = G(); const w = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.0, 1.4), glass('#3fb4ff', 0.33)); w.position.y = 0.5; g.add(w);
    rbox(5.4, 0.08, 1.5, 0.02, '#ffffff', 0, 0.02, 0, g); for (const x of [-2.65, 2.65]) rbox(0.1, 1.1, 1.5, 0.02, '#ffffff', x, 0.55, 0, g);
    for (let i = 0; i < 26; i++) sph(0.05, i % 2 ? '#e8283a' : '#ffffff', -2.5 + i * 0.2, 1.0, 0.72, g); reg('pool', g); }
  // three cup noodles
  { const g = G(); g.userData.items = []; for (let i = 0; i < 3; i++) { const c = G(); cyl(0.12, 0.09, 0.22, '#fbfbf5', 0, 0.11, 0, c); cyl(0.121, 0.112, 0.06, '#e8283a', 0, 0.15, 0, c);
      cyl(0.125, 0.125, 0.015, '#f2c14e', 0, 0.225, 0, c); const st = glass('#ffffff', 0.6); c.userData.steam = [0, 1].map(j => sph(0.035, st, (j - 0.5) * 0.06, 0.3, 0, c));
      c.position.x = (i - 1) * 0.3; g.add(c); g.userData.items.push(c); } reg('ramen3', g); }
  // lungs
  { const g = G(); for (const sx of [-1, 1]) sph(0.26, M('#ff8fa3', 0.5), sx * 0.2, 0, 0, g, 0.8, 1.15, 0.7); cyl(0.04, 0.04, 0.3, '#ffc2cc', 0, 0.38, 0, g); reg('lungs', g); }
  // movie screen
  { const g = G(); rbox(1.7, 1.0, 0.06, 0.03, '#23262f', 0, 0, 0, g); g.userData.scr = rbox(1.56, 0.86, 0.02, 0.01, basic2('#5b8cff'), 0, 0, 0.035, g);
    sph(0.12, basic2('#ffe27a'), -0.35, 0.1, 0.05, g); rbox(0.5, 0.18, 0.01, 0.02, basic2('#7fe0a0'), 0.3, -0.25, 0.05, g); reg('screen', g); }
  // stink cloud
  { const g = G(); g.userData.items = []; const m = glass('#9bd46a', 0.7); for (let i = 0; i < 6; i++) g.userData.items.push(sph(0.13, m, Math.cos(i) * 0.22, 0.1 * (i % 2), Math.sin(i) * 0.1, g)); reg('stink', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
function h2At(s, x = 0, y = 0, z = 0, ry = 0) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); return w.userData; }
const nose = (s) => { s.hero.updateMatrixWorld(true); return s.hero.localToWorld(V(0.05, 1.33, 0.52)); };
function holdNose(s, u) { u.reach('R', nose(s)); u.hand('R', 'gu'); u.head.scale.set(1.08, 1, 1.03); }
function bubbles(s, o, lt, sp = 0.7, h = 1.2, n = 9) { const g = s.P.bubbles; g.visible = true; g.position.copy(o);
  g.userData.items.forEach((b, i) => { b.visible = i < n; const ph = (lt * sp + i / n) % 1; b.position.set(0.06 * Math.sin(lt * 5 + i * 2), ph * h, 0.04 * Math.cos(i)); b.scale.setScalar(0.04 + 0.02 * (i % 3) + 0.02 * ph); }); }
function clockAt(s, x, y, z, spin, sc = 1) { const c = s.P.clock; c.visible = true; c.position.set(x, y, z); c.scale.setScalar(sc); c.userData.mh.rotation.z = -spin; c.userData.hh.rotation.z = -spin / 12; }

const TX = -0.35, TZ = 0.2;
function tankHero(s, read = 1) { const t = s.P.tank; t.visible = true; t.position.set(TX, 0, TZ);
  const u = heroAt(s, TX, 0.04, TZ, 0); s.hero.updateMatrixWorld(true);
  const bp = s.hero.localToWorld(V(0, lerp(0.75, 1.05, read), lerp(0.3, 0.42, read)));
  const bk = s.P.book; bk.visible = true; bk.position.copy(bp); bk.rotation.set(lerp(-1.2, -0.5, read), 0, 0);
  u.reach('L', bp.clone().add(V(-0.16, 0, 0.02))); u.reach('R', bp.clone().add(V(0.16, 0, 0.02))); u.hand('L', 'pa'); u.hand('R', 'pa');
  bubbles(s, V(TX + 0.3, 1.75, TZ + 0.25), s._lt || 0, 0.6, 0.6, 4);
  return u; }

// cold open / payoff: hero reads a book at the bottom of a water tank, clock flies past 10 min, friend panics outside
const coldOpen = (lt, s, t0 = 0, turnAt = 1.45, pace = false) => {
  const ph = lt - t0, turn = ease(k(lt, turnAt, turnAt + 0.4)); s._lt = lt;
  clockAt(s, 1.15, 2.35, -0.6, ph < 0.3 ? ph * 25 : 7.5 + ph * 1.5, 1.6);
  let u;
  if (turn < 0.05) { u = tankHero(s, 1); u.face({ lid: 0.45, brow: 0.3, look: [0, -0.6], mouth: 'flat' }); }
  else { u = tankHero(s, 1 - turn); u.arm('R', 2.4, 0.5, 1.3); u.hand('R', 'choki'); u.face(lt > turnAt + 0.6 ? { lid: 0.5, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.2, 0.2], mouth: 'flat' }); }
  const jump = ph > 0.3 ? Math.abs(Math.sin((ph - 0.3) * 9)) * 0.22 * (1 - k(ph, 0.3, 1.4)) : 0;
  const px = pace ? 1.05 + 0.3 * Math.sin(lt * 2.5) : 1.0;
  const v = h2At(s, px, jump, 0.5, pace ? -0.4 + 0.5 * Math.sign(Math.cos(lt * 2.5)) : -0.75);
  if (!pace && ph > 0.3) { v.arm('L', 2.8, 0.9, 0.3); v.arm('R', 2.8, 0.9, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); }
  else if (!pace) { s.hero2.updateMatrixWorld(true); v.reach('R', V(TX + 0.78, 1.25, 0.55)); v.reach('L', V(TX + 0.78, 1.05, 0.25)); v.hand('L', 'pa'); v.hand('R', 'pa'); }
  else { v.arm('L', 1.4, 0.3, 1.9 + 0.3 * Math.sin(lt * 9)); v.arm('R', 1.4, 0.3, 1.9 + 0.3 * Math.sin(lt * 9 + 1)); v.hand('L', 'gu'); v.hand('R', 'gu'); }
  v.face(ph > 0.3 || pace ? { lid: 0, brow: -1, browY: 1, look: [-0.5, 0], mouth: 'o', open: pace ? 0.5 : 1 } : { lid: 0.2, brow: -0.6, look: [-0.5, 0], mouth: 'flat' });
  return { u, turn };
};
const W0 = [0.35, 1.85, 7.3], WL = [0.35, 1.3, 0];

const plan = [
  // 0) cold open (flash-forward of #11)
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: ['tank', 'book', 'bubbles', 'clock'], hero2: true,
    cam: { p0: W0, p1: [TX, 1.45, 3.35], l0: WL, l1: [TX, 1.36, TZ], hold: 1.45, dur: 2.05 },
    shake: [[0.3, 0.07, 0.6]], lines: [[0.3, 0.8]],
    sfx: [[0.3, 'text_impact', -9], [0.32, 'impact_doon', -10], [0.4, 'comic_surprise', -11], [0.9, 'comic_shock2', -13], [1.5, 'whoosh_swing', -14], [2.1, 'comic_pico', -11]],
    stamps: [{ t: 0.3, text: '10分経過!!', x: 540, y: 1250, rot: -8, color: YEL, size: 104, dur: 0.95 },
      { t: 0.85, text: 'まだ潜ってる〜!?', x: 760, y: 420, rot: 8, color: '#ffffff', size: 62, dur: 0.6 },
      { t: 2.1, text: '…まだいける♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 62, dur: 0.85 }],
    act(lt, s) { coldOpen(lt, s, 0, 1.45); } },
  // 1) title: big breath in
  { sc: 'st', say: ['hook'], pal: ['#ffb3cf', '#fff0f6', '#35d0ff'], show: [],
    cam: { p0: [0.1, 1.5, 4.9], p1: [0.1, 1.45, 4.6], l0: [0.1, 1.25, 0.9] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_touch', -14], [1.0, 'text_touch', -14], [2.4, 'comic_boyon', -12]],
    stamps: [{ t: 2.4, text: 'すぅ〜っ', x: 800, y: 1100, rot: 8, color: CY, size: 76, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.95, 0.15); const f = ease(k(lt, 2.2, 2.8));
      u.arm('L', lerp(0.4, 2.6, f), lerp(0.4, 1.1, f), 0.4); u.arm('R', lerp(0.4, 2.6, f), lerp(0.4, 1.1, f), 0.4); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.body.scale.set(1 + 0.06 * f, 1 + 0.03 * f, 1 + 0.06 * f); u.head.scale.set(1 + 0.06 * f, 1, 1);
      u.face(f > 0.3 ? { lid: 0.7, brow: 0.6, look: [0, 0.3], mouth: 'o', open: 0.3 } : { lid: 0.3, brow: 0.6, look: [0.2, 0], mouth: 'smile' }); } },
  // 2) 1 min -> 10 min
  { sc: 'st', say: ['fact'], pre: 0.12, pal: ['#9be7c4', '#ecfbf3', '#ffd23a'], show: ['clock'], hud: ['息止め', '10分'], hudColor: YEL,
    cam: { p0: [0.2, 1.6, 5.4], p1: [0.2, 1.55, 5.1], l0: [0.2, 1.3, 0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'whoosh_swing', -13], [2.7, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '息こらえ[10分]', y: 440, size: 84, border: CY, sub: 'ふつう1分（仮定）×10' }] : []; },
    note: '一般の人の息こらえは30〜90秒が目安',
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: 'ふつう 1分', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 10分', x: 790, y: 1500, h: 100, bg: CY }] : []; },
    act(lt, s) { const u = heroAt(s, -0.35, 0, 0.8, 0.2); holdNose(s, u); u.arm('L', 1.3, 0.6, 0.5); u.hand('L', 'choki');
      clockAt(s, 0.75, 1.55, 0.3, lt < 1.6 ? lt * 1.5 : 2.4 + (lt - 1.6) * 14, 1.5);
      u.face(lt > 1.6 ? { lid: 0.5, brow: 0.6, look: [0.4, 0], mouth: 'flat' } : { lid: 0.2, brow: 0.8, look: [0.4, 0], mouth: 'flat' }); } },
  // 3) pool: 19 lengths
  { sc: 'st', say: ['pool'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#ffd23a'], show: ['pool', 'bubbles'], hud: ['25m', '19本'], hudColor: YEL,
    cam: { p0: [0, 1.35, 5.6], p1: [0, 1.3, 5.3], l0: [0, 0.8, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_slide', -13], [1.8, 'whoosh_slide', -13], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '潜ったまま[19本]', y: 440, size: 80, border: YEL, sub: '秒速0.8m（仮定）×600秒＝480m' }] : []; },
    tags(lt) { const n = Math.min(19, 1 + Math.floor(lt * 7)); return lt > 0.2 ? [{ t: 0.2, text: `${n}本目`, x: 540, y: 1480, h: 104, bg: CY }] : []; },
    act(lt, s) { const p = s.P.pool; p.position.set(0, 0, 0.3);
      const ph = (lt * 0.9) % 1; const x = -2.1 + 1.9 * ph;
      const u = heroAt(s, x, 0.38, 0.3, 0); s.hero.rotation.set(-0.55, 0, -Math.PI / 2);
      u.arm('L', 2.9, 0.15, 0.1); u.arm('R', 2.9 + 0.3 * Math.sin(lt * 12), 0.15, 0.1); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.3, brow: 0.6, look: [0.6, 0], mouth: 'flat' }); u.head.scale.set(1.06, 1, 1);
      s._lt = lt; bubbles(s, V(x + 1.6, 0.6, 0.5), lt, 1.2, 0.4, 4); } },
  // 4) cup noodles x3
  { sc: 'st', say: ['ramen'], pre: 0.12, pal: ['#ffd98a', '#fff8e6', '#ff7aa8'], show: ['tank', 'book', 'bubbles', 'clock', 'desk', 'ramen3'], hud: ['カップ麺', '3つ'], hudColor: YEL,
    cam: { p0: [0.25, 1.8, 6.8], p1: [0.25, 1.75, 6.5], l0: [0.25, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_pico', -12], [1.7, 'comic_pico', -12], [2.2, 'comic_pico', -12], [2.7, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'カップ麺[3つ]完成', y: 440, size: 80, border: YEL, sub: '1つ3分 → 10分で3つ（試算）' }] : []; },
    act(lt, s) { s._lt = lt; const u = tankHero(s, 0.2); u.arm('R', 1.5, 0.5, 1.2); u.hand('R', 'choki');
      const d = s.P.desk; d.position.set(1.05, 0, 0.5); d.scale.setScalar(0.8);
      const r = s.P.ramen3; r.position.set(1.05, 0.62, 0.55);
      r.userData.items.forEach((c, i) => { const on = lt > 1.2 + i * 0.5; c.userData.steam.forEach((m, j) => { m.visible = on; m.position.y = 0.3 + ((lt * 0.6 + j * 0.5) % 1) * 0.25; }); c.scale.setScalar(on ? 1 + 0.15 * Math.max(0, 1 - (lt - 1.2 - i * 0.5) * 4) : 1); });
      clockAt(s, 1.1, 2.15, -0.4, lt * 3, 1.3);
      u.face({ lid: 0.4, brow: 0.5, look: [0.6, -0.2], mouth: 'smile' }); } },
  // 5) 150 breaths skipped
  { sc: 'st', say: ['kokyu'], pre: 0.12, pal: ['#c9b8ff', '#f3efff', '#ffd23a'], show: [], hero2: true, hud: ['呼吸', '150回'], hudColor: YEL,
    cam: { p0: [0, 1.6, 5.7], p1: [0, 1.55, 5.4], l0: [0, 1.2, 0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_boyon', -14], [2.3, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '呼吸[150回]お休み', y: 440, size: 80, border: YEL, sub: '安静時 1分15回（目安）×10分' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: '友だち スーハー', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 0回', x: 790, y: 1500, h: 100, bg: CY }] : []; },
    act(lt, s) { const v = h2At(s, -0.7, 0, 0.6, 0.35); const br = 0.5 + 0.5 * Math.sin(lt * 5);
      v.body.scale.set(1 + 0.05 * br, 1, 1 + 0.05 * br); v.arm('L', 0.5 + br, 0.6, 0.3); v.arm('R', 0.5 + br, 0.6, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face({ lid: 0.3, brow: -0.4, look: [0.5, 0], mouth: 'o', open: 0.3 + 0.5 * br });
      const u = heroAt(s, 0.65, 0, 0.6, -0.3); holdNose(s, u); u.arm('L', 0.4, 0.5, 0.2); u.hand('L', 'pa');
      u.face({ lid: 0.6, brow: 0.7, look: [-0.3, 0], mouth: 'flat' }); } },
  // 6) x100 = a whole movie
  { sc: 'st', say: ['eiga'], pre: 0.12, pal: ['#ff9b7a', '#fff0ea', '#2f6bd8'], show: ['screen', 'clock'], hud: ['息止め', '×100'], hudColor: YEL,
    cam: { p0: [0.2, 1.65, 6.0], p1: [0.2, 1.6, 5.7], l0: [0.2, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'comic_jajean', -12], [3.2, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[1時間40分]', y: 440, size: 90, border: YEL, sub: '1分×100＝100分（試算）' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: '映画1本ぶん', x: 540, y: 1500, h: 100, bg: CY }] : []; },
    act(lt, s) { const sc = s.P.screen; sc.position.set(0.85, 1.75, -0.5); sc.userData.scr.material.color.setHSL(0.6 + 0.05 * Math.sin(lt * 2), 0.8, 0.6);
      clockAt(s, -1.25, 2.2, -0.6, lt * 6, 1.1);
      const u = heroAt(s, -0.5, 0, 0.9, 0.35); holdNose(s, u); u.arm('L', 0.9, 0.4, 1.2); u.hand('L', 'gu');
      u.face(lt > 3.0 ? { lid: 0.3, brow: -0.6, look: [0.5, 0.2], mouth: 'o', open: 0.3 } : { lid: 0.4, brow: 0.6, look: [0.6, 0.3], mouth: 'flat' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 4.6], p1: [0, 1.4, 4.2], l0: [0, 1.3, 0.95] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0.95); u.arm('L', 1.2, 0.5, 1.0); u.arm('R', 1.2, 0.5, 1.0); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) 300 m deep: lungs squeezed to 1/31
  { sc: 'st', say: ['shinkai'], pre: 0.12, pal: ['#1d4f8f', '#163a6b', CY], dim: 0.9, show: ['lungs', 'bubbles'], hud: ['深さ', '300m'], hudColor: RED,
    cam: { p0: [0.2, 1.75, 5.6], p1: [0.2, 1.5, 5.3], l0: [0.2, 1.3, 0.5] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_slide', -13], [3.2, 'comic_shock2', -12], [4.6, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '肺が[31分の1]に', y: 440, size: 82, border: RED, sub: '秒速1m（仮定）×300秒＝300m・31気圧' }] : []; },
    note: '水深10mごとに約1気圧ふえる',
    tags(lt) { const d = Math.round(300 * ease(k(lt, 0.3, 2.6))); const t0 = 3.3;
      return [{ t: 0.3, text: `深さ ${d}m`, x: 300, y: 1500, h: 96, bg: '#ffffff' }, ...(lt > t0 ? [{ t: t0, text: '肺 6L→0.2L', x: 790, y: 1500, h: 96, bg: RED, fg: '#ffffff' }] : [])]; },
    act(lt, s) { s._lt = lt; const u = heroAt(s, -0.4, 0.1 + 0.06 * Math.sin(lt * 2), 0.7, 0.2); const q = ease(k(lt, 2.8, 3.6));
      u.arm('L', 1.0, 1.2, 0.3); u.arm('R', 1.0, 1.2, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.body.scale.set(1 - 0.08 * q, 1, 1 - 0.08 * q);
      const lg = s.P.lungs; lg.position.set(0.8, 1.35, 0.7); lg.scale.setScalar(lerp(1, 0.32, q));
      bubbles(s, V(-0.4, 1.7, 1.0), lt, 0.8, 1.2, 6);
      u.face(q > 0.2 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.3, look: [0, -0.4], mouth: 'flat' }); } },
  // 9) can't talk for 10 min
  { sc: 'st', say: ['damaru'], pre: 0.12, pal: ['#9be7c4', '#ecfbf3', '#4a8ff0'], show: [], hero2: true, hud: ['しゃべれない', '10分'], hudColor: RED,
    cam: { p0: [0, 1.6, 5.7], p1: [0, 1.55, 5.4], l0: [0, 1.2, 0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'text_touch', -13], [1.8, 'text_touch', -13], [3.0, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[3000字]ぶん だまる', y: 440, size: 76, border: RED, sub: '1分300字（仮定）×10分' }] : []; },
    stamps: [{ t: 1.0, text: 'ねえねえ', x: 270, y: 900, rot: -6, color: '#ffffff', size: 64, dur: 0.9 }, { t: 1.9, text: '聞いてる？', x: 300, y: 1050, rot: 6, color: '#ffffff', size: 64, dur: 1.0 },
      { t: 2.6, text: '…（コクコク）', x: 760, y: 1250, rot: -4, color: YEL, size: 58, dur: 1.2 }],
    act(lt, s) { const v = h2At(s, -0.7, 0, 0.6, 0.35); const tk = Math.abs(Math.sin(lt * 11));
      v.arm('L', 1.2 + 0.4 * Math.sin(lt * 4), 0.5, 1.0); v.arm('R', 0.8, 0.6, 0.5); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face({ lid: 0.2, brow: 0.2, look: [0.5, 0], mouth: 'o', open: 0.2 + 0.7 * tk });
      const u = heroAt(s, 0.65, 0, 0.6, -0.3); holdNose(s, u); u.arm('L', 0.4, 0.5, 0.2); u.hand('L', 'pa');
      u.head.rotation.x = lt > 2.6 ? 0.15 * Math.abs(Math.sin(lt * 7)) : 0;
      u.face({ lid: 0.3, brow: -0.8, browY: 0.6, look: [-0.4, 0], mouth: 'flat' }); } },
  // 10) good news / bad news
  { sc: 'st', say: ['good', 'bad'], pre: 0.12, pal: ['#d7f5b0', '#f5fdeb', GRN], show: ['stink', 'bottle'], hud: ['いい／悪い', 'ニュース'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.5], p1: [0.1, 1.55, 5.2], l0: [0.1, 1.25, 0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_pico', -12]],
    stamps() { const b = this.lt.bad + 1.0; return [{ t: 1.1, text: 'へっちゃら♪', x: 760, y: 900, rot: 6, color: GRN, size: 70, dur: 1.2 }, { t: b, text: 'ハックション!!', x: 540, y: 820, rot: -8, color: YEL, size: 96, dur: 1.0 }]; },
    tags(lt) { const b = this.lt.bad; return lt < b ? (lt > 0.2 ? [{ t: 0.2, text: 'いいニュース', x: 540, y: 1500, h: 96, bg: GRN }] : []) : [{ t: b, text: '悪いニュース', x: 540, y: 1500, h: 96, bg: RED, fg: '#ffffff' }]; },
    act(lt, s) { const b = (this.lt?.bad ?? 2.6) + 1.0, sn = lt > b;
      const u = heroAt(s, -0.25, 0, 0.8, 0.15); s.hero.updateMatrixWorld(true);
      const st = s.P.stink; st.visible = !sn; st.position.set(0.75, 1.3, 0.5); st.userData.items.forEach((c, i) => { c.position.y = 0.1 * (i % 2) + 0.05 * Math.sin(lt * 3 + i); });
      const bt = s.P.bottle; const hp = s.hero.localToWorld(V(0.5, 1.15, 0.35)); bt.visible = !sn; bt.position.copy(hp).add(V(0, -0.05, 0)); bt.rotation.set(0, 0, -0.3);
      if (!sn) { u.reach('L', hp); u.hand('L', 'gu'); holdNose(s, u); u.face({ lid: 0.5, brow: 0.6, look: [0.6, 0], mouth: 'smile' }); }
      else { const j = ease(k(lt, b, b + 0.15)); u.head.rotation.x = -0.35 * j + 0.2 * k(lt, b + 0.15, b + 0.4); u.arm('L', 1.6, 0.9, 0.3); u.arm('R', 1.6, 0.9, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
        u.face({ lid: 0.8, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 1 }); s._lt = lt; bubbles(s, V(-0.2, 1.4, 1.2), lt, 2.5, 0.8, 7); s.P.bubbles.visible = lt < b + 0.8; } } },
  // 11) payoff (cold-open replay): the friend worries the whole 10 min
  { sc: 'st', say: ['party'], pre: 0.12, pal: HOOK, show: ['tank', 'book', 'bubbles', 'clock'], hero2: true, hud: ['友だち', 'ハラハラ'], hudColor: RED,
    cam: { p0: W0, p1: [0.35, 1.68, 5.7], l0: WL },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_surprise', -12], [1.8, 'tension_anxiety', -16, 0.8]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '10分ずっと[ハラハラ]', y: 440, size: 72, border: RED, sub: '※息止め・素潜りはマネしないでね' }] : []; },
    act(lt, s) { coldOpen(lt, s, -1, 99, true); } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.5, 5.0], p1: [0.05, 1.5, 4.8], l0: [0.05, 1.3, 0.95] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1400, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1500, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.95, 0.3); u.arm('R', 2.7, 0.4, 0.4); u.hand('R', 'choki'); u.arm('L', 1.7, 0.5, 1.8); u.hand('L', 'gu');
      u.face({ lid: 0.35, brow: 0.5, look: [0.1, 0.2], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['tank', 'book', 'bubbles', 'pool', 'ramen3', 'lungs', 'screen', 'stink', 'clock', 'desk', 'bottle'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); for (const am of u.arms) am.hand.scale.setScalar(1); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = (sh.show || []).includes(n); s.P[n].scale.setScalar(1); s.P[n].rotation.set(0, 0, 0); }
  s.hero.scale.setScalar(1); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
for (const sh of T.shots) if (typeof sh.stamps === 'function') sh.stamps = sh.stamps.call(sh);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも息を止められる時間が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['息止め', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
