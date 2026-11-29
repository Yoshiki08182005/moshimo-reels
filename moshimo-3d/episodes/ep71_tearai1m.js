// ep71_tearai1m (pop / arm B 生活ルール改変): もしも手洗いが法律で1回1分になったら？
// 型は sp_geppu2x / ep64。台本・数字・小道具は自作。
// 前提（試算）:
//   ふつうの手洗い 1回10秒と仮定。回数は1日10回（日本の一般市民の手指衛生 平均10.2回/日：Machida ら 2021 IJERPH）
//   法律で1回1分 → 6倍。1日 10分（ふつう100秒）。1秒2往復こする → 60×2×10 = 1,200回/日
//   1年 10分×365 = 3,650分 = 60.8時間 ≈ 2.5日。80年 4,867時間 = 203日 ≈ 約7か月
//   流しっぱなし 1分約12L（東京都水道局）→ 1日120L。日本 1億2,400万人×120L = 1,488万m3 ÷ 東京ドーム124万m3 = 12杯
//   家族4人：(120-20)L×4×30日 = 12,000L/月 × 約0.24円/L（仮定）≈ 2,900円 → 約3,000円
//   駅のトイレ：前に10人×1分 = 10分待ち（ふつう10秒なら1分40秒）
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep71_tearai1m.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#35b6ff', '#e8f7ff', '#ffd23a'];
const glass = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.15, depthWrite: false });

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // pedestal wash basin with a faucet on the back side (origin = floor centre)
  { const b = G(); cyl(0.07, 0.09, 0.78, '#ffffff', 0, 0.39, 0, b); cyl(0.26, 0.17, 0.14, '#ffffff', 0, 0.82, 0, b); cyl(0.22, 0.22, 0.01, '#bfe9ff', 0, 0.885, 0, b);
    const w = G(); for (let i = 0; i < 6; i++) sph(0.018, glass('#7fd3ff', 0.85), 0, 0, 0, w); b.add(w); b.userData.water = w; reg('basin', b); }
  // soap suds between the hands
  { const g = G(); for (let i = 0; i < 12; i++) { const a = i * 2.39; sph(0.035 + (i % 3) * 0.018, M('#ffffff', 0.9), Math.cos(a) * 0.09, Math.sin(a * 1.3) * 0.05, Math.sin(a) * 0.05, g); } reg('suds', g); }
  // giant soap bubble (r = 1) + rim highlight
  { const g = G(); sph(1, glass('#bfeaff', 0.22), 0, 0, 0, g); sph(0.12, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }), -0.5, 0.6, 0.62, g, 1, 0.6, 0.3);
    sph(0.05, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }), -0.3, 0.75, 0.58, g); reg('bub', g); }
  // small rising bubbles
  { const g = G(); g.userData.items = []; for (let i = 0; i < 14; i++) g.userData.items.push(sph(0.05 + (i % 4) * 0.025, glass('#d8f3ff', 0.45), 0, 0, 0, g)); reg('bubs', g); }
  // 12 Tokyo Domes of water
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) { const d = G(); sph(0.3, glass('#35b6ff', 0.8), 0, 0, 0, d, 1, 0.55, 1); cyl(0.31, 0.31, 0.04, '#e8eef5', 0, 0.0, 0, d);
      d.position.set(((i % 6) - 2.5) * 0.68 + Math.floor(i / 6) * 0.34, 0.02, -0.8 - Math.floor(i / 6) * 0.75); g.add(d); g.userData.items.push(d); } reg('domes', g); }
  // cold: red hands overlay + falling ice flakes
  for (const n of ['redL', 'redR']) reg(n, sph(0.085, M('#ff4a4a', 0.5)));
  { const g = G(); g.userData.items = []; for (let i = 0; i < 30; i++) g.userData.items.push(sph(0.03, M('#ffffff', 0.9), 0, 0, 0, g)); reg('flakes', g); }
  // money: flying bills
  { const g = G(); g.userData.items = []; for (let i = 0; i < 6; i++) { const b = G(); rbox(0.34, 0.16, 0.008, 0.01, '#5fae6b', 0, 0, 0, b); rbox(0.3, 0.12, 0.004, 0.008, '#cfe9c8', 0, 0, 0.005, b); g.add(b); g.userData.items.push(b); } reg('bills', g); }
  // ramen noodles swelling out of the bowl
  { const g = G(); for (let i = 0; i < 16; i++) { const a = i * 2.39, r = 0.05 + (i % 4) * 0.04; sph(0.05, M('#f2d27a', 0.6), Math.cos(a) * r, 0.03 + (i % 3) * 0.03, Math.sin(a) * r, g, 1.6, 0.6, 1); } reg('noodle', g); }
  // sparkles on hands (small)
  { const g = G(); for (let i = 0; i < 5; i++) sph(0.03, new THREE.MeshBasicMaterial({ color: '#ffffff' }), Math.cos(i * 1.26) * 0.3, Math.sin(i * 1.26) * 0.25, 0, g); reg('kira', g); }
}

const place = (o, x, z, ry = 0) => { o.visible = true; o.position.set(x, 0, z); o.rotation.set(0, ry, 0); };
// hero at x,z with the basin in front; water on/off
const basin = (s, x, z, water = true, lt = 0) => { place(s.P.basin, x, z + 0.6); const w = s.P.basin.userData.water; w.visible = water;
  w.children.forEach((d, i) => { const u = (lt * 2.2 + i / 6) % 1; d.position.set(Math.sin(i * 2.7) * 0.06, 0.9 - u * 0.06 + (1 - u) * 0.0, -0.1 + Math.cos(i * 1.9) * 0.04); d.position.y = 0.95 - u * 0.08; }); };
// rubbing hands in front of the chest (speed sp); suds amount fo
const rub = (s, lt, sp = 1, fo = 1, who = 'hero', y = 0.95) => { const o = s[who], h = o.userData, w = Math.sin(lt * 18 * sp) * 0.045, x = o.position.x, z = o.position.z + 0.48;
  h.reach('L', V(x - 0.06 + w, y + 0.02 * Math.sin(lt * 18 * sp), z)); h.reach('R', V(x + 0.06 + w, y - 0.02 * Math.sin(lt * 18 * sp), z)); h.hand('L', 'pa'); h.hand('R', 'pa');
  const su = s.P.suds; su.visible = fo > 0.02; su.position.set(x + w, y + 0.02, z + 0.02); su.scale.setScalar(Math.max(0.02, fo) * (1 + 0.08 * Math.sin(lt * 9))); };
const rise = (s, lt, cx, cy, cz, n = 14) => { const b = s.P.bubs; b.visible = true; b.userData.items.forEach((p, i) => { p.visible = i < n; const ph = (lt * 0.5 + i * 0.37) % 1;
  p.position.set(cx + Math.sin(i * 2.1) * 0.7 + Math.sin(lt * 2 + i) * 0.05, cy + ph * 1.6, cz + Math.cos(i * 1.3) * 0.3); }); };
// cold open / recall: rubbing -> a giant bubble swells and carries the hero up
function balloon(s, lt, t0) { const u = ease(k(lt, t0, t0 + 0.35)), up = ease(k(lt, t0 + 0.1, t0 + 1.0)) * 0.55; const b = s.P.bub, o = s.hero;
  b.visible = u > 0; o.position.y = up; b.position.set(o.position.x, 0.95 + up, o.position.z + 0.05); b.scale.setScalar(Math.max(0.05, u) * 1.12 * (1 + 0.025 * Math.sin(lt * 6)));
  b.rotation.z = 0.05 * Math.sin(lt * 2); return u > 0; }

const plan = [
  // 0) cold open (flash-forward of #4): 1-minute hand wash, suds swell into a giant bubble that floats the hero up -> push in "…ぷかぷか♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [0.2, 1.6, 6.8], p1: [0.0, 1.95, 3.4], l0: [0.1, 1.45, -0.3], l1: [0.0, 1.9, 0.4], hold: 1.1, dur: 2.2 },
    shake: [[0.15, 0.08, 0.6]], lines: [[0.12, 0.9]],
    sfx: [[0.0, 'whoosh_switch1', -12], [0.12, 'impact_doon', -9], [0.15, 'comic_boyon', -11], [0.2, 'text_impact', -11], [1.5, 'whoosh_slide', -13], [2.3, 'comic_pico', -11]],
    stamps: [{ t: 0.15, text: '手洗い 1分!!', x: 540, y: 400, rot: -6, color: YEL, size: 96, dur: 1.15 },
      { t: 2.3, text: '…ぷかぷか♪', x: 560, y: 1440, rot: -5, color: '#ffffff', size: 64, dur: 0.7 }],
    act(lt, s) { place(s.hero, 0.0, 0.3); const on = balloon(s, lt, 0.1); const h = s.hero.userData;
      if (!on) { basin(s, 0, 0.3, true, lt); rub(s, lt, 1.6, 0.8); } else { rub(s, lt, 0.4, 0.5, 'hero', 0.95 + s.hero.position.y); rise(s, lt, 0, 0.4, 0.2); }
      h.face(!on ? { lid: 0.1, brow: 0.6, look: [0, 0], mouth: 'o', open: 0.5 } : lt < 1.3 ? { lid: 0, brow: 0.9, browY: 1, look: [0.3, 0.6], mouth: 'o', open: 1 } : { lid: 0.5, brow: 0.6, look: [0, 0], mouth: 'smile' });
      h.head.rotation.z = 0.1 * ease(k(lt, 1.9, 2.3)); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#7bd88f', '#effbf1', '#35b6ff'], show: [],
    cam: { p0: [0.0, 1.5, 6.0], p1: [0.0, 1.48, 5.6], l0: [0.0, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.4, 'comic_surprise', -12]],
    stamps: [{ t: 2.6, text: '1分!?', x: 800, y: 1080, rot: 8, color: RED, size: 80, dur: 1.0 }],
    act(lt, s) { const h = s.hero.userData; place(s.hero, -0.1, 0.3); basin(s, -0.1, 0.3, lt > 0.6, lt); rub(s, lt, 0.7, 0.4);
      h.face(lt < 2.5 ? { lid: 0.2, brow: 0.4, look: [0.4, 0.2], mouth: 'smile' } : { lid: 0, brow: 0.7, browY: 1, look: [0, 0], mouth: 'o', open: 1 }); } },
  // 2) now: about 10 seconds -> x6
  { sc: 'st', say: ['now'], pre: 0.12, pal: ['#4fb3ff', '#e8f5ff', '#ffd23a'], show: ['clock'], hud: ['手洗い', '10秒→1分'], hudColor: YEL,
    cam: { p0: [0.0, 1.5, 5.0], p1: [0.0, 1.48, 4.6], l0: [0.0, 1.3, 0] },
    sfx: [[0.4, 'text_pa', -10], [1.8, 'text_pa', -10], [1.9, 'comic_surprise', -13]],
    tags(lt) { return lt > 0.4 ? [{ t: 0.4, text: 'ふつう 10秒', x: 300, y: 1560, h: 80, bg: '#ffffff' }].concat(lt > 1.8 ? [{ t: 1.8, text: '法律 60秒', x: 770, y: 1560, h: 108, bg: YEL }] : []) : []; },
    note: 'ふつうは1回10秒と仮定（試算）',
    act(lt, s) { const h = s.hero.userData; place(s.hero, -0.35, 0.3, 0.2); const c = s.P.clock; c.visible = true; c.position.set(0.6, 1.75, 0.0); c.scale.setScalar(1.6);
      const fast = lt > 1.8; c.userData.mh.rotation.z = -lt * (fast ? 9 : 2); c.userData.hh.rotation.z = -lt * (fast ? 0.8 : 0.2);
      h.reach('R', V(0.15, 1.6, 0.3)); h.hand('R', 'choki'); h.arm('L', 0.5, 0.3, 1.4); h.hand('L', 'pa');
      h.face(!fast ? { lid: 0.2, brow: 0.3, look: [0.6, 0.4], mouth: 'smile' } : { lid: 0, brow: 0.9, browY: 1, look: [0.6, 0.4], mouth: 'o', open: 1 }); } },
  // 3) a day: 10 minutes, 1,200 rubs
  { sc: 'st', say: ['day'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hud: ['1日', '10分'], hudColor: YEL,
    cam: { p0: [0.1, 1.5, 5.2], p1: [0.05, 1.45, 4.7], l0: [0.05, 1.28, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'whoosh_switch2', -13], [1.8, 'text_pa', -10]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1日 [10分]', y: 480, size: 80, border: CY, sub: '1分×1日10回（試算）' }] : []; },
    tags(lt) { return lt > 1.8 ? [{ t: 1.8, text: 'こすこす 1,200回', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    note: '1日10.2回（Machida ら 2021）・1秒2往復',
    act(lt, s) { const h = s.hero.userData; place(s.hero, 0, 0.3); basin(s, 0, 0.3, true, lt); const fast = lt > 1.7; rub(s, lt, fast ? 1.7 : 0.8, fast ? 1.0 : 0.5);
      h.face(!fast ? { lid: 0.3, brow: 0.2, look: [0, -0.4], mouth: 'o', open: 0.4 } : { lid: 0, brow: 0.9, browY: 1, look: [0, 0.3], mouth: 'o', open: 0.8 }); } },
  // 4) a year: 61 hours = 2.5 days
  { sc: 'st', say: ['year'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: ['clock'], hud: ['1年', '61時間'], hudColor: YEL,
    cam: { p0: [0.0, 1.55, 4.9], p1: [0.0, 1.5, 4.5], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.8, 'text_pa', -10], [2.0, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1年で [61時間]', y: 480, size: 76, border: YEL, sub: '10分×365日（試算）' }] : []; },
    tags(lt) { return lt > 1.8 ? [{ t: 1.8, text: 'まる2日半 手洗い', x: 540, y: 1560, h: 96, bg: YEL }] : []; },
    act(lt, s) { const h = s.hero.userData; place(s.hero, 0.35, 0.3, -0.15); basin(s, 0.35, 0.3, true, lt); const c = s.P.clock; c.visible = true; c.position.set(-0.65, 1.6, 0.1); c.scale.setScalar(1.5);
      c.userData.mh.rotation.z = -lt * 14; c.userData.hh.rotation.z = -lt * 1.2; rub(s, lt, 0.7, 0.7);
      h.face(lt < 1.8 ? { lid: 0.2, brow: 0.3, look: [-0.6, 0.3], mouth: 'o', open: 0.4 } : { lid: 0.6, brow: -0.6, look: [0, 0], mouth: 'flat' }); } },
  // 5) a lifetime: 7 months (recall of the cold open)
  { sc: 'st', say: ['life'], pre: 0.12, pal: HOOK, show: [], hud: ['一生', '7か月'], hudColor: YEL,
    cam: { p0: [0.2, 1.7, 6.6], p1: [0.1, 1.65, 5.8], l0: [0.1, 1.5, -0.3] },
    shake: [[0.3, 0.06, 0.5]], lines: [[0.25, 0.7]],
    sfx: [[0.15, 'whoosh_switch1', -12], [0.3, 'impact_doon', -11], [0.35, 'comic_boyon', -12], [0.5, 'text_pa', -10], [2.2, 'comic_pico', -12]],
    cards(lt) { return lt > 0.5 ? [{ t: 0.5, text: '一生で [7か月]', y: 480, size: 76, border: YEL, sub: '80年×1日10分＝203日（試算）' }] : []; },
    act(lt, s) { place(s.hero, 0.0, 0.3); const on = balloon(s, lt, 0.3); const h = s.hero.userData;
      if (!on) { basin(s, 0, 0.3, true, lt); rub(s, lt, 1.4, 0.8); } else { rub(s, lt, 0.4, 0.5, 'hero', 0.95 + s.hero.position.y); rise(s, lt, 0, 0.4, 0.2); }
      h.face(!on ? { lid: 0.1, brow: 0.6, look: [0, 0], mouth: 'o', open: 0.5 } : lt < 2.2 ? { lid: 0, brow: 0.9, browY: 1, look: [0.3, 0.6], mouth: 'o', open: 1 } : { lid: 0.5, brow: 0.6, look: [0, 0], mouth: 'smile' }); } },
  // 6) water: 120 L a day, all of Japan = 12 Tokyo Domes
  { sc: 'st', say: ['japan'], pre: 0.12, pal: ['#5aa9ff', '#e6f2ff', '#ffd23a'], show: [], hud: ['水', '1日120L'], hudColor: YEL,
    cam: { p0: [0.0, 1.7, 6.0], p1: [0.0, 1.9, 6.8], l0: [0.0, 1.2, -0.4], l1: [0.0, 1.3, -0.4], dur: 4.0 },
    sfx: [[0.3, 'text_pa', -10], [2.2, 'whoosh_swing', -13], [2.5, 'comic_surprise', -12]],
    cards(lt) { const t1 = this.lt.japan + 2.0; return lt < t1 ? (lt > 0.3 ? [{ t: 0.3, text: '1日 [120リットル]', y: 480, size: 72, border: CY, sub: '流しっぱなし1分＝約12L（東京都水道局）' }] : [])
      : [{ t: t1, text: '東京ドーム [12杯]／日', y: 480, size: 68, border: YEL, sub: '1億2,400万人×120L（試算）' }]; },
    act(lt, s) { const t1 = this.lt.japan + 2.0; const d = s.P.domes; d.visible = lt > t1; const n = Math.floor(12 * ease(k(lt, t1, t1 + 1.4)));
      d.userData.items.forEach((p, i) => { p.visible = i < n; p.scale.setScalar(i < n - 1 ? 1 : 0.4 + 0.6 * ease(k(lt, t1 + i * 0.117, t1 + i * 0.117 + 0.2))); });
      const h = s.hero.userData; place(s.hero, 0.0, 0.7); basin(s, 0, 0.7, true, lt); rub(s, lt, 1, 0.8);
      h.face(lt < t1 + 0.3 ? { lid: 0.2, brow: 0.4, look: [0.3, 0.2], mouth: 'o', open: 0.5 } : { lid: 0, brow: 0.9, browY: 1, look: [0, 0], mouth: 'o', open: 1 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.5, 3.8], p1: [0, 1.45, 3.4], l0: [0, 1.32, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const h = s.hero.userData; place(s.hero, 0, 0.2); h.arm('R', 0.6, 0.2, 1.8); h.hand('R', 'pa'); h.arm('L', 0.6, 0.2, 1.8); h.hand('L', 'pa');
      h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) station toilet: 10 people ahead = 10 minutes
  { sc: 'st', say: ['line'], pre: 0.12, pal: ['#ff9fc8', '#fff0f6', '#ff5a4f'], show: ['crowd', 'clock'], hud: ['手洗い場', '10分待ち'], hudColor: RED,
    cam: { p0: [0.4, 1.6, 6.2], p1: [0.35, 1.55, 5.8], l0: [0.15, 1.25, -0.3] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_shock2', -12], [2.0, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.9 ? [{ t: 0.9, text: '[10分]待ち', y: 480, size: 80, border: RED, sub: '前に10人×1分（試算）' }] : []; },
    act(lt, s) { const cr = s.P.crowd; cr.position.set(0.9, 0, -0.4); cr.userData.items.forEach((p, i) => { p.position.y = Math.abs(Math.sin(lt * 7 + i)) * 0.03; });
      const c = s.P.clock; c.visible = true; c.position.set(0.0, 2.1, -0.8); c.scale.setScalar(1.1); c.userData.mh.rotation.z = -lt * 6;
      const h = s.hero.userData; place(s.hero, -0.5, 0.6, 0.25); s.hero.position.y = Math.abs(Math.sin(lt * 9)) * 0.04;
      h.arm('L', 0.4, 0.2, 1.6); h.hand('L', 'gu'); h.arm('R', 0.4, 0.2, 1.6); h.hand('R', 'gu');
      h.face(lt < 1.2 ? { lid: 0.3, brow: -0.4, look: [0.7, 0], mouth: 'flat' } : { lid: 0, brow: -1, browY: 1, look: [0.7, 0.2], mouth: 'o', open: 0.9 }); } },
  // 9) cold winter water: 10 minutes a day, bright red hands
  { sc: 'st', say: ['cold'], pre: 0.12, pal: ['#8fd4ff', '#eef8ff', '#ff5a4f'], show: [], hud: ['冬の水', '1日10分'], hudColor: RED,
    cam: { p0: [0.0, 1.45, 4.6], p1: [0.0, 1.4, 4.2], l0: [0.0, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.9, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '冷たい水に [10分]', y: 480, size: 72, border: RED, sub: '1日10回×1分（試算）' }] : []; },
    stamps: [{ t: 2.0, text: 'ヒエッ!!', x: 790, y: 1100, rot: 8, color: CY, size: 78, dur: 1.4 }],
    act(lt, s) { const h = s.hero.userData; place(s.hero, 0, 0.3); basin(s, 0, 0.3, true, lt); s.hero.position.x = Math.sin(lt * 40) * 0.012; rub(s, lt, 0.6, 0.3);
      const red = ease(k(lt, 1.6, 2.2)); for (const sd of ['L', 'R']) { const r = s.P['red' + sd]; r.visible = red > 0; r.position.copy(h.handPos(sd)); r.scale.setScalar(0.085 * red * 1.05); }
      const f = s.P.flakes; f.visible = true; f.userData.items.forEach((p, i) => { p.position.set(Math.sin(i * 2.3) * 1.6, 2.8 - ((lt * 0.5 + i * 0.13) % 1) * 2.8, -0.6 + Math.cos(i * 1.7) * 0.5); });
      h.face(red < 0.5 ? { lid: 0.3, brow: -0.3, look: [0, -0.4], mouth: 'flat' } : { lid: 0, brow: -1, browY: 1, look: [0, -0.5], mouth: 'o', open: 1 }); } },
  // 10) water bill: family of 4, +3,000 yen a month
  { sc: 'st', say: ['money'], pre: 0.12, pal: ['#ffb84a', '#fff4dc', '#ff5a4f'], show: [], hero2: true, hud: ['水道代', '月+3,000円'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 6.4], p1: [0.0, 1.55, 6.0], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'coin_toss', -13], [1.8, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '月 [3,000円] アップ', y: 480, size: 72, border: RED, sub: '4人×1日100L増×1Lあたり約0.24円（試算）' }] : []; },
    act(lt, s) { const h = s.hero.userData, h2 = s.hero2.userData; place(s.hero, -0.55, 0.3, 0.15); place(s.hero2, 0.62, 0.3, -0.2);
      const b = s.P.bills; b.visible = lt > 0.8; b.userData.items.forEach((p, i) => { const u = (lt * 0.6 + i / 6) % 1; p.position.set(0.05 + Math.sin(i * 2) * 0.4 + u * 0.6, 1.3 + u * 1.4, 0.2); p.rotation.set(u * 3, i, u * 5); });
      h.arm('L', 2.5, 0.6, 0.2); h.hand('L', 'pa'); h.arm('R', 0.5, 0.3, 0.4); h.hand('R', 'pa');
      h.face(lt < 1.0 ? { lid: 0.2, brow: -0.3, look: [0.6, 0.3], mouth: 'o', open: 0.5 } : { lid: 0, brow: -1, browY: 1, look: [0.5, 0.6], mouth: 'o', open: 1 });
      h2.reach('R', V(0.35, 1.45, 0.45)); h2.hand('R', 'choki'); h2.arm('L', 0.3, 0.3, 1.6);
      h2.face({ lid: 0.3, brow: -0.8, look: [-0.6, 0], mouth: 'flat' }); } },
  // 11) good news / bad news: shiny hands / soggy ramen
  { sc: 'st', say: ['news'], pre: 0.12, pal: ['#7fa8ff', '#eaf0ff', '#35d0ff'], show: [], hud: ['いい・悪い', 'ニュース'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.8], p1: [0.0, 1.45, 4.4], l0: [0.0, 1.25, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'sparkle', -14], [2.4, 'text_pa', -10], [3.6, 'comic_stupid', -12]],
    cards(lt) { const t1 = this.lt.news + 2.0; return lt < t1 ? (lt > 0.3 ? [{ t: 0.3, text: '手は [ピカピカ]', y: 480, size: 76, border: CY, sub: 'いいニュース' }] : [])
      : [{ t: t1, text: 'ラーメンが [のびる]', y: 480, size: 72, border: RED, sub: '悪いニュース' }]; },
    stamps: [{ t: 3.6, text: 'ぶよぶよ…', x: 760, y: 1140, rot: 6, color: RED, size: 72, dur: 1.2 }],
    act(lt, s) { const t1 = this.lt.news + 2.0; const h = s.hero.userData; place(s.hero, 0, 0.3);
      if (lt < t1) { const kr = s.P.kira; kr.visible = true; kr.position.set(0, 1.25, 0.8); kr.rotation.z = lt * 1.5; kr.scale.setScalar(0.8 + 0.2 * Math.sin(lt * 6));
        h.reach('L', V(-0.08, 1.2, 0.75)); h.reach('R', V(0.08, 1.2, 0.75)); h.hand('L', 'pa'); h.hand('R', 'pa'); h.face({ lid: 0.5, brow: 0.7, look: [0, -0.2], mouth: 'smile' }); return; }
      place(s.hero, -0.35, 0.3, 0.25); const d = s.P.desk; place(d, 0.5, 0.55); const bw = s.P.bowl; bw.visible = true; bw.position.set(0.5, 0.77, 0.55); bw.scale.setScalar(1.3);
      const nd = s.P.noodle; nd.visible = true; nd.position.set(0.5, 0.77 + 0.24, 0.55); nd.scale.setScalar(1.3 * (1 + 0.7 * ease(k(lt, t1 + 0.3, t1 + 1.8))));
      h.arm('L', 0.6, 0.2, 1.8); h.hand('L', 'pa'); h.arm('R', 0.6, 0.2, 1.8); h.hand('R', 'pa');
      h.face({ lid: 0, brow: -1, browY: 1, look: [0.7, -0.6], mouth: 'o', open: 0.8 }); } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.5, 4.8], p1: [0.05, 1.5, 4.6], l0: [0, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.1; return lt > t0 ? [{ t: t0, text: 'できる', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: '10秒でいい', x: 770, y: 1130, h: 96, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1430, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1530, h: 68, bg: YEL }] : []; },
    act(lt, s) { const h = s.hero.userData; place(s.hero, -0.05, 0.3); const su = s.P.suds; su.visible = true; h.reach('R', V(0.3, 1.25, 0.6)); h.hand('R', 'pa'); su.position.copy(h.handPos('R')).add(V(0, 0.08, 0.03)); su.scale.setScalar(0.7);
      h.arm('L', 1.0, 0.6, 0.6); h.hand('L', 'pa'); h.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); h.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも手洗いが法律で', '[1回1分]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['手洗い', '1回1分'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
