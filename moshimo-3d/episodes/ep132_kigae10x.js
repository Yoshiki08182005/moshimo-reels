// ep132_kigae10x (pop / arm B 体の能力が一発で10倍): もしも着替えの速さが一発で10倍になったら？
// 型は sp_geppu2x / ep130。台本・数字・小道具は自作。
// 前提（試算）: 朝の着替え 3分（仮定）→ 10倍 18秒 / 100倍 1.8秒
//   手の速さ: ふつう 秒速1m（仮定）→ 10倍 10m/s＝時速36km（原付の法定速度 時速30km）
//   1年: (180−18)秒×365日＝59,130秒＝16.4時間
//   体育の着替え: 5分（仮定）→ 30秒
//   風: 腕 10m/s が起こす風 ≒ 風速10m（気象庁 風の強さと吹き方：10〜15m/s 傘がさせない）
//   ボタン: 100倍の手 100m/s＝時速360km（東北新幹線の最高 時速320km・JR東日本）
import { run, THREE, V, clamp, ease, lerp } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep132_kigae10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', GRN = '#5fd38a', ORG = '#ff8a3d', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#9fe0ff', '#effaff', ORG];
const CLOTH = ['#e8463c', '#2f6bd8', '#5fd38a', '#ffffff', '#9b6bff', '#ff8a3d'];

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // whirling clothes (shirt / pants / socks-ish flat shapes)
  { const g = G(); g.userData.items = []; CLOTH.forEach((c, i) => { const it = G();
      if (i % 3 === 0) { rbox(0.34, 0.3, 0.03, 0.03, c, 0, 0, 0, it); rbox(0.5, 0.1, 0.03, 0.03, c, 0, 0.1, 0, it); }
      else if (i % 3 === 1) { rbox(0.13, 0.36, 0.03, 0.03, c, -0.08, 0, 0, it); rbox(0.13, 0.36, 0.03, 0.03, c, 0.08, 0, 0, it); rbox(0.3, 0.1, 0.03, 0.03, c, 0, 0.15, 0, it); }
      else { rbox(0.1, 0.24, 0.04, 0.04, c, 0, 0, 0, it); rbox(0.18, 0.08, 0.05, 0.04, c, 0.05, -0.1, 0, it); }
      g.add(it); g.userData.items.push(it); }); reg('clothes', g); }
  // scarf (around the neck)
  { const g = G(); const t = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.075, 12, 28), M('#e8463c')); t.rotation.x = Math.PI / 2; t.castShadow = true; g.add(t);
    rbox(0.13, 0.36, 0.06, 0.03, '#e8463c', 0.12, -0.18, 0.23, g); rbox(0.13, 0.04, 0.065, 0.01, '#ffffff', 0.12, -0.3, 0.23, g); reg('scarf', g); }
  // beanies (hero: blue, friend: green)
  for (const [n, c] of [['beanie', '#2f6bd8'], ['beanie2', '#3fae6b']]) { const g = G();
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.47, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), M(c)); cap.position.y = 0.2; cap.castShadow = true; g.add(cap);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.455, 0.06, 10, 28), M('#ffffff')); rim.rotation.x = Math.PI / 2; rim.position.y = 0.21; g.add(rim);
    sph(0.1, '#ffffff', 0, 0.69, 0, g); reg(n, g); }
  // flying button
  { const g = G(); const b = cyl(0.07, 0.07, 0.025, '#f2e6c8', 0, 0, 0, g); b.rotation.x = Math.PI / 2;
    for (const x of [-0.02, 0.02]) { const h = cyl(0.011, 0.011, 0.03, '#6b4a2a', x, 0, 0.001, g); h.rotation.x = Math.PI / 2; } reg('button', g); }
  // calendar pages
  { const g = G(); g.userData.items = []; for (let i = 0; i < 8; i++) { const p = G(); rbox(0.42, 0.46, 0.012, 0.01, '#ffffff', 0, 0, 0, p); rbox(0.42, 0.1, 0.014, 0.01, '#e8463c', 0, 0.19, 0, p);
      for (let r = 0; r < 3; r++) rbox(0.3, 0.03, 0.016, 0.005, '#c8ccd6', 0, 0.06 - r * 0.1, 0, p); g.add(p); g.userData.items.push(p); } reg('cal', g); }
  // printouts (blown by wind)
  { const g = G(); g.userData.items = []; for (let i = 0; i < 7; i++) { const p = G(); rbox(0.24, 0.32, 0.008, 0.005, '#ffffff', 0, 0, 0, p); rbox(0.16, 0.02, 0.01, 0.004, '#9aa3b5', 0, 0.08, 0, p); g.add(p); g.userData.items.push(p); } reg('papers', g); }
  // gym shirt stuck over the friend's head
  { const g = G(); rbox(1.0, 0.72, 0.95, 0.25, '#ffffff', 0, 0, 0, g); rbox(1.02, 0.08, 0.97, 0.04, '#2f6bd8', 0, -0.3, 0, g); reg('stuck', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
function h2At(s, x = 0, y = 0, z = 0, ry = 0) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); return w.userData; }
// put a beanie on a character's head
function hatOn(s, w, name) { const h = s.P[name]; h.visible = true; w.updateMatrixWorld(true); const hd = w.userData.head; hd.getWorldPosition(h.position); hd.getWorldQuaternion(h.quaternion); return h; }
function scarfOn(s, w) { const sc = s.P.scarf; sc.visible = true; w.updateMatrixWorld(true); sc.position.copy(w.localToWorld(V(0, 1.12, 0))); w.getWorldQuaternion(sc.quaternion); return sc; }
// clothes orbit around (cx, cz); amt 0..1 = size / presence
function whirl(s, cx, cz, lt, amt, rad = 0.62, sp = 16) { const g = s.P.clothes; g.visible = amt > 0.02; g.position.set(cx, 0, cz);
  g.userData.items.forEach((c, i) => { const a = lt * sp + i * 1.047; const r = rad * (0.7 + 0.3 * amt);
    c.position.set(r * Math.cos(a), 0.35 + 0.17 * i + 0.08 * Math.sin(lt * 9 + i), r * Math.sin(a)); c.rotation.set(lt * 7 + i, -a, lt * 5 + i); c.scale.setScalar(Math.max(0.01, amt)); }); }
function blurArms(u, lt, f = 1) { const w = Math.sin(lt * 40); u.arm('L', 1.2 + 1.0 * w * f, 0.5, 0.8 + 0.6 * w * f); u.arm('R', 1.2 - 1.0 * w * f, 0.5, 0.8 - 0.6 * w * f); u.hand('L', 'pa'); u.hand('R', 'pa'); }

// cold open / x100 payoff: clothes tornado -> dressed in an instant -> a button shoots off and knocks the friend's beanie away
const coldOpen = (ph, s, turnAt = 1.6) => {
  const W = ph < 0.95, turn = ease(k(ph, turnAt, turnAt + 0.4));
  const u = heroAt(s, -0.35, 0, 0.75, W ? ph * 26 : 0.15);
  whirl(s, -0.35, 0.75, ph, W ? ease(k(ph, 0, 0.15)) : 1 - ease(k(ph, 0.95, 1.1)), 0.62, 18);
  if (W) { blurArms(u, ph); u.face({ lid: 0.2, brow: 0.8, look: [0, 0], mouth: 'o', open: 0.4 }); }
  else { scarfOn(s, s.hero); hatOn(s, s.hero, 'beanie');
    if (turn < 0.05) { u.arm('L', 0.4, 0.9, 0.2); u.arm('R', 0.4, 0.9, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.3, brow: 0.7, look: [0.5, 0], mouth: 'smile' }); }
    else { u.arm('R', 1.6, 0.4, 2.3); u.hand('R', 'pa'); u.arm('L', 0.3, 0.5, 0.2); u.hand('L', 'pa'); u.face({ lid: 0.15, brow: -0.5, browY: 0.5, look: [-0.3, 0.3], mouth: 'o', open: 0.25 }); u.head.rotation.z = 0.15; } }
  // friend + beanie knocked off
  const v = h2At(s, 0.68, 0, 0.7, -0.45); const hit = 1.25; const bn = hatOn(s, s.hero2, 'beanie2');
  if (ph > hit) { const f = ph - hit; bn.position.add(V(1.6 * f, 2.2 * f - 2.5 * f * f, -0.4 * f)); bn.rotation.z -= f * 9; }
  // button flight
  const bt = s.P.button; const bf = k(ph, 1.0, hit); bt.visible = ph > 1.0 && ph < hit + 0.6;
  if (bt.visible) { s.hero.updateMatrixWorld(true); const a = s.hero.localToWorld(V(0, 0.85, 0.3)); const b = bn.position.clone().add(V(0, 0.3, 0));
    if (ph < hit) bt.position.copy(a.clone().lerp(b, bf)); else { const f = ph - hit; bt.position.copy(b).add(V(-0.8 * f, 1.0 * f - 3 * f * f, 0.8 * f)); }
    bt.rotation.set(ph * 20, ph * 13, 0); }
  v.arm('L', 0.4, 0.4, 0.3); v.arm('R', 0.4, 0.4, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa');
  if (ph > hit) { v.arm('L', 2.6, 0.7, 0.6); v.arm('R', 2.6, 0.7, 0.6); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.3, 0.6], mouth: 'o', open: 1 }); }
  else v.face(W ? { lid: 0, brow: -0.8, browY: 0.8, look: [-0.6, 0], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.3, look: [-0.6, 0], mouth: 'o', open: 0.3 });
  return u;
};
const W0 = [0.15, 1.75, 6.2], WL = [0.15, 1.25, 0.5];

const plan = [
  // 0) cold open (flash-forward of #6, x100)
  { sc: 'st', say: [], pre: 0, hold: 3.1, pal: HOOK, show: ['clothes', 'scarf', 'beanie', 'beanie2', 'button'], hero2: true,
    cam: { p0: W0, p1: [-0.35, 1.55, 4.0], l0: WL, l1: [-0.35, 1.5, 0.75], hold: 1.65, dur: 2.05 },
    shake: [[0.15, 0.06, 0.7], [1.25, 0.06, 0.35]], lines: [[0.1, 0.9]],
    sfx: [[0.02, 'whoosh_gust', -9], [0.15, 'text_impact', -9], [0.4, 'whoosh_swing', -12], [0.95, 'comic_pico', -11], [1.25, 'impact_don', -10], [1.3, 'comic_surprise', -11], [2.2, 'comic_stupid', -12]],
    stamps: [{ t: 0.15, text: 'シュババババ!!', x: 540, y: 1250, rot: -8, color: YEL, size: 104, dur: 0.85 },
      { t: 1.25, text: 'スポーン!!', x: 760, y: 420, rot: 8, color: '#ffffff', size: 76, dur: 0.6 },
      { t: 2.15, text: '…ボタン、どこ？', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 62, dur: 0.95 }],
    act(lt, s) { coldOpen(lt, s, 1.6); } },
  // 1) title: sleepy in the cold morning -> zip! dressed
  { sc: 'st', say: ['hook'], pal: ['#b8d8ff', '#eef6ff', ORG], show: ['clothes', 'scarf', 'beanie'],
    cam: { p0: [0.1, 1.5, 4.9], p1: [0.1, 1.45, 4.6], l0: [0.1, 1.25, 0.9] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_touch', -14], [1.0, 'text_touch', -14], [2.3, 'whoosh_switch1', -12]],
    stamps: [{ t: 2.5, text: 'シャキーン', x: 800, y: 1100, rot: 8, color: ORG, size: 76, dur: 1.0 }],
    act(lt, s) { const f = k(lt, 2.2, 2.6); const u = heroAt(s, -0.05, 0, 0.95, f > 0 && f < 1 ? f * 25 : 0.15);
      if (f < 0.01) { s.hero.position.x += 0.035 * Math.sin(lt * 40); u.arm('L', 1.2, 0.2, 2.0); u.arm('R', 1.2, 0.2, 2.0); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.6, brow: -0.8, browY: 0.6, look: [0, -0.2], mouth: 'flat' }); }
      else if (f < 1) { whirl(s, -0.05, 0.95, lt, Math.sin(f * Math.PI)); blurArms(u, lt); u.face({ lid: 0.2, brow: 0.8, look: [0, 0], mouth: 'o', open: 0.4 }); }
      else { scarfOn(s, s.hero); hatOn(s, s.hero, 'beanie'); u.arm('R', 2.6, 0.5, 1.3); u.hand('R', 'choki'); u.arm('L', 0.5, 0.8, 0.3); u.hand('L', 'pa'); u.face({ lid: 0.4, brow: 0.6, look: [0, 0], mouth: 'smile' }); } } },
  // 2) 3 min -> 18 s
  { sc: 'st', say: ['fact'], pre: 0.12, pal: ['#ffd98a', '#fff8e6', RED], show: ['clothes', 'clock', 'scarf', 'beanie'], hud: ['着替え', '18秒'], hudColor: YEL,
    cam: { p0: [0.2, 1.6, 5.4], p1: [0.2, 1.55, 5.1], l0: [0.2, 1.3, 0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'whoosh_swing', -13], [2.7, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '着替え[18秒]', y: 440, size: 92, border: ORG, sub: 'ふつう3分（仮定）÷10' }] : []; },
    tags(lt) { const t0 = 2.2; return lt > t0 ? [{ t: t0, text: 'ふつう 3分', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 18秒', x: 790, y: 1500, h: 100, bg: ORG }] : []; },
    act(lt, s) { const c = s.P.clock; c.visible = true; c.position.set(0.85, 1.9, 0.2); c.userData.mh.rotation.z = -lt * 2.1; c.userData.hh.rotation.z = -lt * 0.2;
      const f = k(lt, 0.6, 2.0); const u = heroAt(s, -0.25, 0, 0.85, f > 0 && f < 1 ? lt * 22 : 0.2);
      if (f < 1) { whirl(s, -0.25, 0.85, lt, f > 0 ? Math.sin(f * Math.PI) : 0); blurArms(u, lt, f > 0 ? 1 : 0.1); u.face({ lid: 0.2, brow: 0.7, look: [0, 0], mouth: 'o', open: 0.4 }); }
      else { scarfOn(s, s.hero); hatOn(s, s.hero, 'beanie'); u.arm('L', 2.5, 0.4, 0.3); u.hand('L', 'pa'); u.arm('R', 1.6, 0.6, 1.8); u.hand('R', 'gu'); u.face({ lid: 0.4, brow: 0.6, look: [0.3, 0], mouth: 'smile' }); } } },
  // 3) hand speed 36 km/h > moped
  { sc: 'st', say: ['hands'], pre: 0.12, pal: ['#c9b8ff', '#f3efff', ORG], show: ['clothes'], hud: ['手の速さ', '時速36km'], hudColor: YEL,
    cam: { p0: [-0.1, 1.5, 4.6], p1: [-0.1, 1.45, 4.3], l0: [-0.1, 1.25, 0.8] }, lines: [[0.4, 2.4]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_swing', -13], [1.5, 'whoosh_swing', -13], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '手が[時速36km]', y: 440, size: 86, border: YEL, sub: 'ふつう秒速1m（仮定）×10' }] : []; },
    note: '原付の法定速度は時速30km',
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: '原付 30km', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: '手 36km', x: 790, y: 1500, h: 100, bg: ORG }] : []; },
    act(lt, s) { const u = heroAt(s, -0.1, 0, 0.9, 0.1); blurArms(u, lt); whirl(s, -0.1, 0.9, lt, 0.55, 0.7, 22);
      u.face({ lid: 0.1, brow: 0.9, look: [0, 0], mouth: 'o', open: 0.6 }); } },
  // 4) 16 hours saved a year
  { sc: 'st', say: ['year'], pre: 0.12, pal: ['#b8f0c8', '#f0fff4', GRN], show: ['cal', 'scarf', 'beanie'], hud: ['1年で', '16時間'], hudColor: YEL,
    cam: { p0: [0.15, 1.6, 5.4], p1: [0.15, 1.55, 5.1], l0: [0.15, 1.3, 0.5] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'whoosh_slide', -14], [1.7, 'whoosh_slide', -14], [2.6, 'comic_jajean', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1年で[16時間]', y: 440, size: 88, border: GRN, sub: '(3分−18秒)×365日（試算）' }] : []; },
    tags(lt) { const d = Math.min(365, Math.round(365 * ease(k(lt, 0.4, 2.6)))); return lt > 0.2 ? [{ t: 0.2, text: `${d}日目`, x: 540, y: 1500, h: 100, bg: GRN }] : []; },
    act(lt, s) { const cl = s.P.cal; cl.position.set(0.7, 1.55, 0.3); cl.userData.items.forEach((p, i) => { const t = lt - 0.4 - i * 0.3; const f = clamp(t / 0.6);
        p.position.set(1.2 * f, -1.0 * f * f + 0.3 * f, 0.02 * i + 0.4 * f); p.rotation.set(-1.2 * f, 0, -2.5 * f); p.visible = f < 0.98; });
      const u = heroAt(s, -0.4, 0, 0.8, 0.3); scarfOn(s, s.hero); hatOn(s, s.hero, 'beanie');
      u.arm('R', 2.0, 0.3, 0.5); u.hand('R', 'pa'); u.arm('L', 1.2, 0.3, 1.9); u.hand('L', 'gu');
      u.face(lt > 2.0 ? { lid: 0.5, brow: 0.6, look: [0.4, 0.1], mouth: 'smile' } : { lid: 0.1, brow: 0.5, look: [0.5, 0.3], mouth: 'o', open: 0.4 }); } },
  // 5) PE changing: 30 s, first in line
  { sc: 'st', say: ['taiiku'], pre: 0.12, pal: ['#ffe2a8', '#fff9ec', CY], show: ['stuck'], hero2: true, hud: ['体育', '30秒'], hudColor: YEL,
    cam: { p0: [0.1, 1.7, 5.6], p1: [0.1, 1.65, 5.3], l0: [0.1, 1.25, 0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_switch2', -13], [2.5, 'comic_jajean', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '体育の着替え[30秒]', y: 440, size: 76, border: CY, sub: 'ふつう5分（仮定）÷10' }] : []; },
    tags(lt) { const t0 = 1.4; return lt > t0 ? [{ t: t0, text: 'ともだち 5分', x: 300, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 30秒', x: 790, y: 1500, h: 100, bg: CY }] : []; },
    act(lt, s) { const v = h2At(s, -0.62, 0, 0.55, 0.3); s.hero2.updateMatrixWorld(true); const st = s.P.stuck; st.visible = true; s.hero2.userData.head.getWorldPosition(st.position); st.position.y += 0.05; st.rotation.set(0, 0.3, 0.1 * Math.sin(lt * 6));
      v.arm('L', 2.9, 0.3, 0.6 + 0.3 * Math.sin(lt * 7)); v.arm('R', 2.9, 0.3, 0.6 - 0.3 * Math.sin(lt * 7)); v.hand('L', 'pa'); v.hand('R', 'pa'); s.hero2.position.x += 0.04 * Math.sin(lt * 5);
      const u = heroAt(s, 0.62, 0, 0.75, -0.3); u.arm('R', 2.8, 0.4, 0.3); u.hand('R', 'gu'); u.arm('L', 0.4, 0.7, 0.2); u.hand('L', 'pa');
      u.face({ lid: 0.45, brow: 0.7, look: [-0.4, 0.1], mouth: 'smile' }); u.body.position.y = 0.06 * Math.abs(Math.sin(lt * 4)); } },
  // 6) x100: 1.8 s, clothes tornado (cold-open payoff)
  { sc: 'st', say: ['x100'], pre: 0.12, pal: HOOK, show: ['clothes', 'scarf', 'beanie', 'beanie2', 'button'], hero2: true, hud: ['着替え', '×100'], hudColor: RED,
    cam: { p0: W0, p1: [0.15, 1.7, 5.8], l0: WL }, shake: [[0.4, 0.05, 0.6]], lines: [[0.3, 1.0]],
    sfx: [[0.3, 'whoosh_gust', -10], [0.45, 'text_pa', -11], [1.6, 'impact_don', -12], [2.4, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[1.8秒]で着替え', y: 440, size: 84, border: RED, sub: '3分（仮定）÷100' }] : []; },
    act(lt, s) { coldOpen(lt - 0.35, s, 99); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: ['scarf', 'beanie'], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 4.6], p1: [0, 1.4, 4.2], l0: [0, 1.3, 0.95] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0.95); scarfOn(s, s.hero); hatOn(s, s.hero, 'beanie'); u.arm('L', 1.2, 0.5, 1.0); u.arm('R', 1.2, 0.5, 1.0); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) arms make 10 m/s wind: friend's umbrella flips, prints fly
  { sc: 'st', say: ['kaze'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#2f6bd8'], show: ['papers', 'umbrella', 'clothes'], hero2: true, hud: ['風速', '10m'], hudColor: RED,
    cam: { p0: [0.1, 1.7, 5.8], p1: [0.1, 1.65, 5.5], l0: [0.1, 1.3, 0.4] }, lines: [[0.8, 2.6]],
    sfx: [[0.3, 'text_pa', -10], [0.6, 'amb_wind', -14], [1.2, 'whoosh_gust', -11], [2.4, 'comic_fall', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[風速10m]の風', y: 440, size: 86, border: RED, sub: '腕の速さ秒速10m≒風速（試算）' }] : []; },
    note: '風速10〜15m：傘がさせない（気象庁）',
    act(lt, s) { const u = heroAt(s, -0.6, 0, 0.75, 0.4); blurArms(u, lt); whirl(s, -0.6, 0.75, lt, 0.45, 0.6, 20); u.face({ lid: 0.2, brow: 0.8, look: [0.3, 0], mouth: 'o', open: 0.4 });
      const w = ease(k(lt, 0.8, 1.6)); const v = h2At(s, 0.55, 0, 0.6, -0.5); s.hero2.position.x += 0.12 * w + 0.03 * Math.sin(lt * 20) * w; s.hero2.rotation.z = -0.12 * w;
      s.hero2.updateMatrixWorld(true); const hp = s.hero2.localToWorld(V(0.38, 0.95, 0.3));
      v.reach('L', hp); v.reach('R', hp.clone().add(V(0.05, -0.12, 0))); v.hand('L', 'gu'); v.hand('R', 'gu');
      const um = s.P.umbrella; um.position.copy(hp).add(V(0, -0.15, 0)); um.rotation.set(0, 0, -1.2 * w - 0.1 * Math.sin(lt * 14) * w);
      v.face(w > 0.3 ? { lid: 0, brow: -1, browY: 1, look: [-0.5, 0.2], mouth: 'o', open: 1 } : { lid: 0.4, brow: 0.2, look: [-0.5, 0], mouth: 'flat' });
      const pp = s.P.papers; pp.position.set(0, 0, 0.5); pp.userData.items.forEach((p, i) => { const t = Math.max(0, lt - 0.7 - i * 0.12);
        p.position.set(-0.2 + 1.4 * t + 0.1 * i, 0.8 + 0.12 * i + 0.4 * Math.sin(t * 4 + i), 0.1 * Math.sin(i * 2)); p.rotation.set(t * 5 + i, t * 3, t * 7); p.visible = p.position.x < 2.2; }); } },
  // 9) button shoots at 360 km/h (x100)
  { sc: 'st', say: ['button'], pre: 0.12, pal: ['#ff9b7a', '#fff0ea', YEL], show: ['button', 'scarf', 'beanie'], hero2: true, hud: ['ボタン', '時速360km'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.4], p1: [0.1, 1.55, 5.1], l0: [0.1, 1.2, 0.5] }, lines: [[0.6, 1.2]],
    sfx: [[0.3, 'text_pa', -10], [0.7, 'whoosh_switch1', -11], [1.2, 'comic_surprise', -12], [2.7, 'comic_jajean', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'ボタン[時速360km]', y: 440, size: 78, border: RED, sub: '100倍の手 秒速100m（試算）' }] : []; },
    note: '東北新幹線の最高速度 時速320km（JR東日本）',
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: '新幹線 320km', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'ボタン 360km', x: 790, y: 1500, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 0.75, text: 'ビュン!!', x: 600, y: 1150, rot: -6, color: '#ffffff', size: 90, dur: 0.8 }],
    act(lt, s) { const u = heroAt(s, -0.62, 0, 0.75, 0.35); scarfOn(s, s.hero); hatOn(s, s.hero, 'beanie'); s.hero.updateMatrixWorld(true);
      const a = s.hero.localToWorld(V(0, 0.85, 0.3)); const f = k(lt, 0.6, 1.0); const bt = s.P.button;
      bt.position.copy(a.clone().lerp(V(2.6, 1.3, 0.6), f)); bt.rotation.set(lt * 20, lt * 9, 0); bt.visible = f < 0.99;
      u.arm('L', 0.6, 0.6, 0.3); u.hand('L', 'pa'); u.arm('R', 1.1, 0.4, 1.9); u.hand('R', 'pa');
      u.face(lt > 0.6 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.5, look: [0, -0.3], mouth: 'flat' });
      const v = h2At(s, 0.68, 0, 0.6, -0.5); const d = ease(k(lt, 0.55, 0.8)); v.body.position.y = -0.35 * d; v.body.rotation.x = 0.3 * d;
      v.arm('L', 2.7, 0.5, 1.6); v.arm('R', 2.7, 0.5, 1.6); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.5, 0.3], mouth: 'o', open: 1 }); } },
  // 10) good news / bad news
  { sc: 'st', say: ['good', 'bad'], pre: 0.12, pal: ['#d7f5b0', '#f5fdeb', GRN], show: ['bed', 'clock', 'clothes', 'scarf', 'beanie'], hud: ['いい／悪い', 'ニュース'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.2], p1: [0.1, 1.55, 4.9], l0: [0.1, 1.2, 0.6] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'countdown_elec', -16], [1.2, 'whoosh_switch2', -12]],
    stamps() { const b = this.lt.bad + 1.1; return [{ t: 1.4, text: '間に合った♪', x: 760, y: 900, rot: 6, color: GRN, size: 64, dur: 1.0 }, { t: b, text: 'さむっ!!', x: 720, y: 860, rot: -8, color: CY, size: 96, dur: 1.2 }]; },
    tags(lt) { const b = this.lt.bad; return lt < b ? (lt > 0.2 ? [{ t: 0.2, text: 'いいニュース', x: 540, y: 1500, h: 96, bg: GRN }] : []) : [{ t: b, text: '悪いニュース', x: 540, y: 1500, h: 96, bg: RED, fg: '#ffffff' }]; },
    act(lt, s) { const b = this.lt?.bad ?? 2.0, bad = lt > b; const c = s.P.clock; c.position.set(0.95, 1.7, 0.1); c.userData.mh.rotation.z = -lt * 3; c.position.x += bad ? 0 : 0.02 * Math.sin(lt * 50);
      const bd = s.P.bed; bd.position.set(-0.75, 0, 0.1);
      if (!bad) { const f = k(lt, 0.7, 1.3); const u = heroAt(s, lerp(-0.75, 0.0, f), f < 1 ? 0.45 * (1 - f) + 0.6 * Math.sin(f * Math.PI) : 0, lerp(0.15, 0.85, f), f < 0.05 ? 0 : (f < 1 ? lt * 25 : 0.2));
        if (f < 0.05) { u.body.rotation.x = -1.3; u.body.position.y = 0.0; s.hero.position.y = 0.5; u.face({ lid: 1, brow: 0, look: [0, 0], mouth: 'o', open: 0.3 }); u.arm('L', 0.2, 0.3, 0.2); u.arm('R', 0.2, 0.3, 0.2); }
        else if (f < 1) { whirl(s, s.hero.position.x, s.hero.position.z, lt, Math.sin(f * Math.PI)); blurArms(u, lt); u.face({ lid: 0.1, brow: 0.8, look: [0, 0], mouth: 'o', open: 0.5 }); }
        else { scarfOn(s, s.hero); hatOn(s, s.hero, 'beanie'); u.arm('R', 2.7, 0.4, 0.3); u.hand('R', 'choki'); u.arm('L', 0.4, 0.7, 0.2); u.hand('L', 'pa'); u.face({ lid: 0.45, brow: 0.6, look: [0, 0], mouth: 'smile' }); } }
      else { const f = k(lt, b + 0.4, b + 0.9); const u = heroAt(s, 0.0, 0, 0.85, f > 0 && f < 1 ? lt * 25 : 0.2);
        if (f < 1) { scarfOn(s, s.hero); hatOn(s, s.hero, 'beanie'); if (f > 0) { whirl(s, 0, 0.85, lt, 1, 0.6 + 2.5 * f); } u.face({ lid: 0.3, brow: 0.3, look: [0, 0], mouth: 'flat' }); u.arm('L', 0.4, 0.6, 0.2); u.arm('R', 0.4, 0.6, 0.2); }
        else { s.hero.position.x += 0.035 * Math.sin(lt * 45); u.arm('L', 1.2, 0.2, 2.0); u.arm('R', 1.2, 0.2, 2.0); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.8 }); }
        s.P.bed.visible = true; s.P.clock.visible = true; } } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: ['scarf', 'beanie'],
    cam: { p0: [0.05, 1.5, 5.0], p1: [0.05, 1.5, 4.8], l0: [0.05, 1.3, 0.95] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: ORG }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1400, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1500, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.95, 0.3); u.arm('R', 2.7, 0.4, 0.4); u.hand('R', 'choki'); u.arm('L', 1.7, 0.5, 1.8); u.hand('L', 'gu');
      u.face({ lid: 0.35, brow: 0.5, look: [0.1, 0.2], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; scarfOn(s, s.hero); hatOn(s, s.hero, 'beanie'); } },
];
const PROPS = ['clothes', 'scarf', 'beanie', 'beanie2', 'button', 'cal', 'papers', 'stuck', 'umbrella', 'clock', 'bed'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); for (const am of u.arms) am.hand.scale.setScalar(1); w.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = (sh.show || []).includes(n); s.P[n].scale.setScalar(1); s.P[n].rotation.set(0, 0, 0); }
  for (const n of ['clothes', 'scarf', 'beanie', 'beanie2', 'button']) s.P[n].visible = false;
  s.hero.scale.setScalar(1); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
for (const sh of T.shots) if (typeof sh.stamps === 'function') sh.stamps = sh.stamps.call(sh);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも着替えの速さが', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['着替え', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
