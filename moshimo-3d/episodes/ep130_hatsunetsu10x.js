// ep130_hatsunetsu10x (pop / arm B 体の能力が一発で10倍): もしも体の発熱が一発で10倍になったら？
// 型は sp_geppu2x / ep125。台本・数字・小道具は自作。
// 前提（試算）: 安静時の体の発熱 約100W（仮定。基礎代謝 成人男性1日約1500kcal≒約73W＋活動）→ 10倍 1000W
//   やかん: 水0.5L 10→100℃ 4.186×500×90＝188kJ ÷1000W＝188秒 ≒3分（熱が全部水に入る仮定）
//   こたつ: 600W（目安）→ 1000÷600＝1.7台
//   雪だるま: 10kg（仮定）×融解熱334kJ/kg＝3340kJ ÷1000W＝56分 ≒1時間
//   電気代: 1kW×24h×31円/kWh＝744円/日 → 30日 2.2万円
//   100倍 10kW: お風呂200L 15→40℃ 4.186×200000×25＝20.9MJ ÷10kW＝35分
//   ご飯: 1000W×86400秒÷4184＝2.07万kcal ÷234kcal（茶碗1杯150g）＝88杯
//   体温: 余分900W ÷（60kg×3.5kJ/kg℃）＝0.26℃/分 → +5℃（37→42℃）まで19分
//   アイス: 100g×融解熱334J/g＝33kJ ÷1000W＝33秒 ≒30秒
import { run, THREE, V, clamp, ease, lerp } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep130_hatsunetsu10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', GRN = '#5fd38a', ORG = '#ff8a3d', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffb98a', '#fff3e8', '#35d0ff'];
const glass = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.15, depthWrite: false });

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // steam puffs
  { const g = G(); g.userData.items = []; const m = glass('#ffffff', 0.8); for (let i = 0; i < 10; i++) g.userData.items.push(sph(0.06, m, 0, 0, 0, g)); reg('steam', g); }
  // snowman
  { const g = G(); g.userData.body = G(); g.add(g.userData.body); const b = g.userData.body; const w = M('#ffffff', 0.9);
    sph(0.34, w, 0, 0.32, 0, b); sph(0.24, w, 0, 0.8, 0, b); const n = cyl(0.0, 0.035, 0.16, '#ff8a3d', 0, 0.8, 0.28, b); n.rotation.x = Math.PI / 2;
    for (const x of [-0.08, 0.08]) sph(0.03, '#23262f', x, 0.88, 0.21, b); cyl(0.17, 0.17, 0.18, '#2f6bd8', 0, 1.08, 0, b);
    g.userData.puddle = cyl(0.5, 0.5, 0.012, glass('#6fd0ff', 0.6), 0, 0.008, 0.1, g); reg('snowman', g); }
  // kotatsu
  { const g = G(); rbox(1.1, 0.05, 0.9, 0.02, '#c98f4a', 0, 0.52, 0, g); rbox(1.2, 0.4, 1.0, 0.08, '#e8463c', 0, 0.3, 0, g); rbox(1.22, 0.06, 1.02, 0.03, '#ffd23a', 0, 0.16, 0, g);
    const o = G(); for (let i = 0; i < 3; i++) sph(0.07, '#ff9a2a', (i - 1) * 0.15, 0.6, 0.1 * (i % 2), o); g.add(o); reg('kotatsu', g); }
  // pile of 1000-yen-ish bills (plain green notes, no real design)
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) { const b = G(); rbox(0.34, 0.16, 0.01, 0.01, '#5fae6b', 0, 0, 0, b); rbox(0.3, 0.12, 0.012, 0.008, '#cfe9c8', 0, 0, 0, b); g.add(b); g.userData.items.push(b); } reg('bills', g); }
  // bathtub
  { const g = G(); rbox(1.5, 0.6, 0.9, 0.1, '#ffffff', 0, 0.3, 0, g); g.userData.water = rbox(1.36, 0.06, 0.76, 0.03, glass('#4fc3ff', 0.7), 0, 0.55, 0, g); reg('tub', g); }
  // rice bowls tower
  { const g = G(); g.userData.items = []; for (let i = 0; i < 12; i++) { const c = G(); cyl(0.17, 0.1, 0.12, '#ffffff', 0, 0.06, 0, c); cyl(0.168, 0.168, 0.02, '#2f6bd8', 0, 0.1, 0, c); sph(0.15, '#fffdf5', 0, 0.12, 0, c, 1, 0.45, 1); c.position.y = i * 0.16; g.add(c); g.userData.items.push(c); } reg('bowls', g); }
  // thermometer
  { const g = G(); rbox(0.26, 1.3, 0.06, 0.06, '#ffffff', 0, 0, 0, g); cyl(0.04, 0.04, 1.0, '#e8edf2', 0, 0.08, 0.04, g); sph(0.09, '#e8283a', 0, -0.5, 0.05, g);
    const f = G(); f.position.set(0, -0.45, 0.05); g.add(f); cyl(0.032, 0.032, 1, '#e8283a', 0, 0.5, 0, f); g.userData.fill = f; reg('thermo', g); }
  // ice cream cone + drip
  { const g = G(); const c = cyl(0.07, 0.0, 0.22, '#e3b877', 0, -0.11, 0, g); void c; g.userData.top = sph(0.085, '#ffd6e6', 0, 0.04, 0, g); g.userData.drip = sph(0.04, '#ffd6e6', 0.03, -0.05, 0.05, g, 0.6, 1.4, 0.6); reg('ice', g); }
  // disposable warmer pack
  { const g = G(); rbox(0.13, 0.17, 0.025, 0.02, '#ffffff', 0, 0, 0, g); rbox(0.1, 0.05, 0.027, 0.01, '#ff8a3d', 0, 0.03, 0, g); reg('kairo', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
function h2At(s, x = 0, y = 0, z = 0, ry = 0) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); return w.userData; }
function heatAt(s, x, y, z, lt, sc = 1) { const h = s.P.heat; h.visible = true; h.position.set(x, y, z); h.scale.setScalar(sc); h.userData.items.forEach((m, i) => { m.position.y = 0.05 * Math.sin(lt * 6 + i * 2); }); }
function steam(s, o, lt, sp = 0.8, h = 0.8, n = 8, size = 1) { const g = s.P.steam; g.visible = true; g.position.copy(o);
  g.userData.items.forEach((b, i) => { b.visible = i < n; const ph = (lt * sp + i / n) % 1; b.position.set(0.12 * Math.sin(i * 2.3 + ph * 3), ph * h, 0.05 * Math.cos(i)); b.scale.setScalar(size * (0.04 + 0.1 * ph)); }); }
// kettle on top of the head
function kettleOnHead(s, sc = 1.5) { const kt = s.P.kettle; kt.visible = true; s.hero.updateMatrixWorld(true); kt.position.copy(s.hero.localToWorld(V(0, 1.84, 0))); kt.rotation.set(0, s.hero.rotation.y, 0); kt.scale.setScalar(sc); return kt; }

// cold open / payoff: kettle on the hero's head whistles, friend warms hands at him like a stove
const coldOpen = (lt, s, t0 = 0, turnAt = 1.45, calm = false) => {
  const ph = lt - t0, turn = ease(k(lt, turnAt, turnAt + 0.4));
  const u = heroAt(s, -0.3, 0, 0.75, 0.15); const kt = kettleOnHead(s, 1.5);
  const boil = calm || ph > 0.3; if (boil) { kt.position.y += 0.02 * Math.abs(Math.sin(lt * 30)); s.hero.updateMatrixWorld(true); steam(s, s.hero.localToWorld(V(0.3, 2.05, 0.05)), lt, 1.6, 1.0, 10, 1.4); }
  heatAt(s, -0.3, 0.75, 0.35, lt, 1.6);
  if (turn < 0.05) { u.arm('L', 1.1, 0.3, 1.9); u.arm('R', 1.1, 0.3, 1.9); u.hand('L', 'gu'); u.hand('R', 'gu');
    u.face(boil ? { lid: 0.1, brow: -0.6, browY: 0.6, look: [0, 0.6], mouth: 'o', open: 0.6 } : { lid: 0.4, brow: 0.5, look: [0, 0], mouth: 'flat' }); }
  else { u.arm('R', 2.4, 0.5, 1.3); u.hand('R', 'choki'); u.arm('L', 1.1, 0.3, 1.9); u.hand('L', 'gu'); u.face({ lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'smile' }); }
  const v = h2At(s, 0.62, 0, 0.75, -0.6); s.hero.updateMatrixWorld(true);
  const tgt = s.hero.localToWorld(V(0.42, 1.0, 0.2)); const wig = 0.03 * Math.sin(lt * 8);
  v.reach('L', tgt.clone().add(V(0.05, 0.12 + wig, 0.08))); v.reach('R', tgt.clone().add(V(0.1, -0.08 - wig, 0.18))); v.hand('L', 'pa'); v.hand('R', 'pa');
  v.face(boil && !calm && ph < 1.4 ? { lid: 0, brow: -1, browY: 1, look: [-0.5, 0.4], mouth: 'o', open: 1 } : { lid: 0.7, brow: 0.5, look: [-0.4, 0], mouth: 'smile' });
  return u;
};
const W0 = [0.1, 1.85, 6.6], WL = [0.1, 1.35, 0.4];

const plan = [
  // 0) cold open (flash-forward of #3)
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: ['kettle', 'steam', 'heat'], hero2: true,
    cam: { p0: W0, p1: [-0.3, 1.5, 3.4], l0: WL, l1: [-0.3, 1.45, 0.75], hold: 1.45, dur: 2.05 },
    shake: [[0.3, 0.07, 0.6]], lines: [[0.3, 0.8]],
    sfx: [[0.3, 'text_impact', -9], [0.32, 'impact_doon', -10], [0.4, 'comic_surprise', -11], [0.9, 'comic_shock2', -13], [1.5, 'whoosh_swing', -14], [2.1, 'comic_pico', -11]],
    stamps: [{ t: 0.3, text: 'ピーーッ!!', x: 540, y: 1250, rot: -8, color: YEL, size: 110, dur: 0.95 },
      { t: 0.85, text: '人間ストーブ!?', x: 740, y: 420, rot: 8, color: '#ffffff', size: 64, dur: 0.6 },
      { t: 2.1, text: '…ぽっかぽか♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 62, dur: 0.85 }],
    act(lt, s) { coldOpen(lt, s, 0, 1.45); } },
  // 1) title: shivering -> heat on
  { sc: 'st', say: ['hook'], pal: ['#a8d8ff', '#eef6ff', ORG], show: ['heat'],
    cam: { p0: [0.1, 1.5, 4.9], p1: [0.1, 1.45, 4.6], l0: [0.1, 1.25, 0.9] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_touch', -14], [1.0, 'text_touch', -14], [2.4, 'comic_boyon', -12]],
    stamps: [{ t: 2.4, text: 'ぽわっ', x: 800, y: 1100, rot: 8, color: ORG, size: 80, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.95, 0.15); const f = ease(k(lt, 2.2, 2.6)); const sh = (1 - f) * 0.04 * Math.sin(lt * 40);
      s.hero.position.x += sh; u.arm('L', lerp(1.2, 0.5, f), lerp(0.2, 0.8, f), lerp(2.0, 0.3, f)); u.arm('R', lerp(1.2, 0.5, f), lerp(0.2, 0.8, f), lerp(2.0, 0.3, f)); u.hand('L', 'pa'); u.hand('R', 'pa');
      if (f > 0.05) heatAt(s, -0.05, 0.6, 0.6, lt, 1.6 * f); else s.P.heat.visible = false;
      u.face(f > 0.3 ? { lid: 0.6, brow: 0.6, look: [0, 0.3], mouth: 'smile' } : { lid: 0.3, brow: -0.8, browY: 0.6, look: [0.2, 0], mouth: 'flat' }); } },
  // 2) 100 W -> 1000 W
  { sc: 'st', say: ['fact'], pre: 0.12, pal: ['#ffd98a', '#fff8e6', RED], show: ['heat'], hud: ['発熱', '1000W'], hudColor: YEL,
    cam: { p0: [0.2, 1.6, 5.4], p1: [0.2, 1.55, 5.1], l0: [0.2, 1.3, 0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'whoosh_swing', -13], [2.7, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '発熱[1000W]', y: 440, size: 90, border: ORG, sub: '安静時 約100W（仮定）×10' }] : []; },
    note: '基礎代謝 成人男性1日約1500kcal≒約73W',
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: 'ふつう 100W', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 1000W', x: 790, y: 1500, h: 100, bg: ORG }] : []; },
    act(lt, s) { const u = heroAt(s, -0.2, 0, 0.8, 0.2); const f = ease(k(lt, 1.5, 2.0));
      heatAt(s, -0.2, 0.7, 0.4, lt, lerp(0.8, 2.0, f));
      u.arm('L', 1.0, 1.2, lerp(0.4, 2.2, f)); u.arm('R', 1.0, 1.2, lerp(0.4, 2.2, f)); u.hand('L', 'gu'); u.hand('R', 'gu');
      u.face(f > 0.4 ? { lid: 0.2, brow: 0.9, look: [0.3, 0], mouth: 'o', open: 0.5 } : { lid: 0.2, brow: 0.6, look: [0.3, 0], mouth: 'smile' }); } },
  // 3) kettle on head boils in 3 min (cold-open payoff)
  { sc: 'st', say: ['kettle'], pre: 0.12, pal: HOOK, show: ['kettle', 'steam', 'heat', 'clock'], hero2: true, hud: ['お湯', '3分'], hudColor: YEL,
    cam: { p0: W0, p1: [0.1, 1.8, 6.2], l0: WL },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_pico', -12], [2.4, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'お湯が[3分]でわく', y: 440, size: 80, border: YEL, sub: '水0.5L・10→100℃・熱が全部水に（仮定）' }] : []; },
    act(lt, s) { coldOpen(lt, s, -1, 99, true); const c = s.P.clock; c.visible = true; c.position.set(1.2, 2.3, -0.5); c.userData.mh.rotation.z = -lt * 6; c.userData.hh.rotation.z = -lt / 2; } },
  // 4) 1.7 kotatsu: you are the heater
  { sc: 'st', say: ['kotatsu'], pre: 0.12, pal: ['#c9b8ff', '#f3efff', ORG], show: ['kotatsu', 'heat'], hero2: true, hud: ['こたつ', '1.7台'], hudColor: YEL,
    cam: { p0: [0.1, 1.75, 5.8], p1: [0.1, 1.7, 5.5], l0: [0.1, 1.15, 0.4] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'comic_boyon', -13], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'こたつ[1.7台]ぶん', y: 440, size: 82, border: YEL, sub: 'こたつ600W（目安）→1000W÷600W' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: 'こたつ 600W', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 1000W', x: 790, y: 1500, h: 100, bg: ORG }] : []; },
    act(lt, s) { const kt = s.P.kotatsu; kt.position.set(-0.55, 0, 0.3);
      const v = h2At(s, -0.55, -0.35, -0.15, 0.1); v.arm('L', 1.5, 0.3, 0.4); v.arm('R', 1.5, 0.3, 0.4); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face(lt > 1.5 ? { lid: 0.8, brow: 0.5, look: [0.5, 0], mouth: 'smile' } : { lid: 0.3, brow: -0.6, look: [0.5, 0], mouth: 'flat' });
      const u = heroAt(s, 0.62, 0, 0.6, -0.35); heatAt(s, 0.62, 0.7, 0.25, lt, 1.6);
      u.arm('L', 1.5, 0.3, 0.3); u.hand('L', 'pa'); u.arm('R', 2.6, 0.5, 1.3); u.hand('R', 'choki');
      u.face({ lid: 0.45, brow: 0.6, look: [-0.3, 0], mouth: 'smile' }); } },
  // 5) hug a snowman: gone in 1 h
  { sc: 'st', say: ['snow'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#2f6bd8'], show: ['snowman', 'steam', 'heat'], hud: ['雪だるま', '1時間'], hudColor: YEL,
    cam: { p0: [0.1, 1.55, 5.4], p1: [0.1, 1.5, 5.1], l0: [0.1, 1.05, 0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_slide', -13], [2.6, 'comic_fall', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[1時間]で消える', y: 440, size: 84, border: YEL, sub: '雪10kg（仮定）・融解熱334kJ/kg' }] : []; },
    tags(lt) { const p = Math.round(100 * (1 - 0.95 * ease(k(lt, 0.4, 3.0)))); return lt > 0.2 ? [{ t: 0.2, text: `雪だるま ${p}%`, x: 540, y: 1500, h: 100, bg: CY }] : []; },
    act(lt, s) { const m = ease(k(lt, 0.4, 3.0)); const sm = s.P.snowman; sm.position.set(0.35, 0, 0.75);
      sm.userData.body.scale.set(lerp(1, 0.5, m), lerp(1, 0.25, m), lerp(1, 0.5, m)); sm.userData.puddle.scale.set(lerp(0.3, 1.6, m), 1, lerp(0.3, 1.6, m));
      const u = heroAt(s, -0.3, 0, 0.8, 0.5); s.hero.updateMatrixWorld(true);
      const c = V(0.35, lerp(0.78, 0.3, m), 0.8); u.reach('L', c.clone().add(V(-0.12, 0.05, 0.22))); u.reach('R', c.clone().add(V(0.05, 0.05, -0.2))); u.hand('L', 'pa'); u.hand('R', 'pa');
      heatAt(s, -0.3, 0.7, 0.45, lt, 1.4); steam(s, V(0.35, lerp(1.0, 0.4, m), 0.8), lt, 0.9, 0.8, 7);
      u.face(m > 0.6 ? { lid: 0, brow: -1, browY: 1, look: [0.5, -0.3], mouth: 'o', open: 0.8 } : { lid: 0.6, brow: 0.6, look: [0.5, -0.2], mouth: 'smile' }); } },
  // 6) electricity bill: 744 yen a day
  { sc: 'st', say: ['denki'], pre: 0.12, pal: ['#b8f0c8', '#f0fff4', YEL], show: ['bills', 'heat'], hud: ['電気代', '744円/日'], hudColor: YEL,
    cam: { p0: [0.15, 1.6, 5.5], p1: [0.15, 1.55, 5.2], l0: [0.15, 1.25, 0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'coin_toss', -12], [2.0, 'coin_toss', -12], [3.2, 'comic_jajean', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[1日744円]ぶん', y: 440, size: 84, border: YEL, sub: '1kW×24時間×31円/kWh（試算）' }] : []; },
    note: '電気の目安単価31円/kWh（全国家庭電気製品公正取引協議会）',
    tags(lt) { const t0 = this.lt.denki + 2.2; return lt > t0 ? [{ t: t0, text: '月 2.2万円ぶん', x: 540, y: 1500, h: 104, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.4, 0, 0.8, 0.3); heatAt(s, -0.4, 0.7, 0.45, lt, 1.4);
      const b = s.P.bills; b.position.set(0.55, 0, 0.7); b.userData.items.forEach((it, i) => { const t = lt - 0.4 - i * 0.22; it.visible = t > 0;
        const y = Math.max(0.02 + i * 0.012, 2.2 - 5 * Math.max(0, t) ** 2 * 0.5); it.position.set(0.05 * Math.sin(i * 3), y, 0.05 * Math.cos(i * 2)); it.rotation.set(-Math.PI / 2 + (y > 0.2 ? 0.4 * Math.sin(lt * 8 + i) : 0), 0, i * 0.7); });
      u.arm('L', 0.6, 0.7, 0.3); u.hand('L', 'pa'); u.arm('R', 1.7, 0.6, 0.4); u.hand('R', 'pa');
      u.face(lt > 2.0 ? { lid: 0, brow: -1, browY: 1, look: [0.5, -0.2], mouth: 'o', open: 0.8 } : { lid: 0.3, brow: 0.4, look: [0.5, 0.2], mouth: 'o', open: 0.3 }); } },
  // 7) x100: bath boils in 35 min
  { sc: 'st', say: ['furo'], pre: 0.12, pal: ['#ff9b7a', '#fff0ea', CY], show: ['tub', 'steam', 'heat'], hud: ['発熱', '×100'], hudColor: RED,
    cam: { p0: [0.1, 1.8, 5.6], p1: [0.1, 1.75, 5.3], l0: [0.1, 1.05, 0.4] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_boyon', -12], [2.6, 'comic_jajean', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'お風呂が[35分]', y: 440, size: 86, border: RED, sub: '200L・15→40℃・10kW（試算）' }] : []; },
    tags(lt) { const c = Math.round(lerp(15, 40, ease(k(lt, 0.5, 2.6)))); return lt > 0.2 ? [{ t: 0.2, text: `お湯 ${c}℃`, x: 540, y: 1500, h: 100, bg: CY }] : []; },
    act(lt, s) { const tb = s.P.tub; tb.position.set(0, 0, 0.4); const u = heroAt(s, 0.05, 0.05, 0.4, 0);
      u.arm('L', 0.9, 1.3, 0.2); u.arm('R', 0.9, 1.3, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
      heatAt(s, 0, 0.75, 0.2, lt, 2.2); steam(s, V(0.55, 0.6, 0.6), lt, 0.7, 1.4, 10, 1.6 * ease(k(lt, 0.6, 2.4)) + 0.2);
      u.face(lt > 2.4 ? { lid: 0.7, brow: 0.5, look: [0, 0.2], mouth: 'smile' } : { lid: 0.3, brow: 0.4, look: [0.3, 0], mouth: 'o', open: 0.3 }); } },
  // 8) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 4.6], p1: [0, 1.4, 4.2], l0: [0, 1.3, 0.95] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0.95); u.arm('L', 1.2, 0.5, 1.0); u.arm('R', 1.2, 0.5, 1.0); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 9) must eat 20,000 kcal = 88 bowls
  { sc: 'st', say: ['gohan'], pre: 0.12, pal: ['#ffe2a8', '#fff9ec', RED], show: ['bowls', 'desk'], hero2: true, hud: ['ご飯', '88杯/日'], hudColor: RED,
    cam: { p0: [0.1, 1.75, 6.0], p1: [0.1, 1.7, 5.7], l0: [0.1, 1.3, 0.4] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_eat', -12], [1.8, 'comic_eat', -12], [3.0, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1日[2万kcal]', y: 440, size: 86, border: RED, sub: '1000W×24時間・ご飯1杯234kcal（試算）' }] : []; },
    tags(lt) { const n = Math.min(88, Math.floor(lt * 26)); return lt > 0.4 ? [{ t: 0.4, text: `ご飯 ${n}杯目`, x: 540, y: 1500, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const d = s.P.desk; d.position.set(-0.1, 0, 0.55); const bw = s.P.bowls; bw.position.set(0.25, 0.77, 0.6);
      const n = Math.min(12, 2 + Math.floor(lt * 3)); bw.userData.items.forEach((c, i) => { c.visible = i < n; });
      const u = heroAt(s, -0.45, 0, 1.05, 0.25); s.hero.updateMatrixWorld(true); const ch = Math.sin(lt * 14);
      u.reach('R', V(-0.2, 0.95 + 0.25 * Math.max(0, ch), 1.0)); u.hand('R', 'gu'); u.arm('L', 0.8, 0.6, 1.0); u.hand('L', 'pa');
      u.head.scale.set(1.08 + 0.03 * ch, 1, 1.05);
      u.face({ lid: 0.3, brow: -0.7, browY: 0.6, look: [0, 0], mouth: 'o', open: 0.3 + 0.4 * Math.abs(ch) });
      const v = h2At(s, 0.95, 0, 0.3, -0.5); v.arm('L', 2.6, 0.6, 0.4); v.arm('R', 2.6, 0.6, 0.4); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face({ lid: 0, brow: -1, browY: 1, look: [-0.5, 0.2], mouth: 'o', open: 0.9 }); } },
  // 10) body temperature 42 C in 20 min if not cooled
  { sc: 'st', say: ['taion'], pre: 0.12, pal: ['#ff7a6b', '#ffe8e4', YEL], show: ['thermo', 'heat', 'steam'], hud: ['体温', '42℃'], hudColor: RED,
    cam: { p0: [0.2, 1.6, 5.9], p1: [0.2, 1.55, 5.6], l0: [0.2, 1.3, 0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'tension_anxiety', -16, 1.0], [2.4, 'comic_shock2', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[20分]で体温42℃', y: 440, size: 80, border: RED, sub: '60kg・熱が逃げない場合（試算）' }] : []; },
    note: '汗で冷やすなら 1時間に約1.3L',
    tags(lt) { const c = (37 + 5 * ease(k(lt, 0.4, 2.4))).toFixed(1); return lt > 0.2 ? [{ t: 0.2, text: `体温 ${c}℃`, x: 540, y: 1500, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const f = ease(k(lt, 0.4, 2.4)); const th = s.P.thermo; th.position.set(0.8, 1.35, 0.3); th.userData.fill.scale.set(1, lerp(0.45, 0.95, f), 1);
      const u = heroAt(s, -0.25, 0, 0.8, 0.25); heatAt(s, -0.25, 0.7, 0.45, lt, 1.8); s.hero.updateMatrixWorld(true);
      steam(s, s.hero.localToWorld(V(0, 1.85, 0)), lt, 1.0, 0.7, 8, 0.9);
      u.arm('L', 0.4, 1.0, 0.3); u.hand('L', 'pa'); u.arm('R', 2.0, 0.2, 2.2); u.hand('R', 'pa'); u.head.rotation.z = 0.05 * Math.sin(lt * 3);
      u.face(f > 0.5 ? { lid: 0.6, brow: -1, browY: 1, look: [0.3, 0], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: -0.4, look: [0.4, 0], mouth: 'flat' }); } },
  // 11) good news / bad news
  { sc: 'st', say: ['good', 'bad'], pre: 0.12, pal: ['#d7f5b0', '#f5fdeb', GRN], show: ['kairo', 'ice'], hud: ['いい／悪い', 'ニュース'], hudColor: RED,
    cam: { p0: [0.1, 1.55, 4.9], p1: [0.1, 1.5, 4.6], l0: [0.1, 1.3, 0.6] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'comic_pico', -12]],
    stamps() { const b = this.lt.bad + 1.4; return [{ t: 1.0, text: 'ポイッ♪', x: 760, y: 900, rot: 6, color: GRN, size: 70, dur: 1.0 }, { t: b, text: 'ドロ〜ッ', x: 700, y: 820, rot: -8, color: '#ff7aa8', size: 92, dur: 1.2 }]; },
    tags(lt) { const b = this.lt.bad; return lt < b ? (lt > 0.2 ? [{ t: 0.2, text: 'いいニュース', x: 540, y: 1500, h: 96, bg: GRN }] : []) : [{ t: b, text: '悪いニュース', x: 540, y: 1500, h: 96, bg: RED, fg: '#ffffff' }]; },
    act(lt, s) { const b = this.lt?.bad ?? 2.0, bad = lt > b;
      const u = heroAt(s, -0.1, 0, 0.9, 0.15); s.hero.updateMatrixWorld(true);
      const kr = s.P.kairo, ic = s.P.ice;
      if (!bad) { ic.visible = false; const th = ease(k(lt, 0.9, 1.4)); const hp = s.hero.localToWorld(V(0.42, 1.1, 0.3));
        kr.position.copy(hp).add(V(0.5 * th, 0.4 * th - 1.2 * th * th, 0)); kr.rotation.set(0, 0, lt * 6 * th);
        if (th < 0.05) { u.reach('L', hp); u.hand('L', 'gu'); } else { u.arm('L', 2.4, 0.9, 0.3); u.hand('L', 'pa'); }
        u.arm('R', 1.4, 0.3, 1.9); u.hand('R', 'gu'); u.face({ lid: 0.5, brow: 0.6, look: [0.5, 0], mouth: 'smile' }); }
      else { kr.visible = false; const m = ease(k(lt, b + 0.5, b + 2.0)); const hp = s.hero.localToWorld(V(0.38, 1.15, 0.35));
        u.reach('L', hp); u.hand('L', 'gu'); ic.position.copy(hp).add(V(0, 0.14, 0)); ic.visible = true; ic.userData.top.scale.set(0.085 * (1 + 0.4 * m), 0.085 * (1 - 0.6 * m), 0.085 * (1 + 0.4 * m));
        ic.userData.drip.position.y = -0.05 - 0.4 * m; ic.userData.drip.visible = m > 0.05;
        u.arm('R', 1.2, 0.5, 1.0); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.5, 0.1], mouth: 'o', open: 0.9 }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: ['heat'],
    cam: { p0: [0.05, 1.5, 5.0], p1: [0.05, 1.5, 4.8], l0: [0.05, 1.3, 0.95] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: ORG }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1400, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1500, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.95, 0.3); heatAt(s, -0.05, 0.6, 0.6, lt, 1.3); u.arm('R', 2.7, 0.4, 0.4); u.hand('R', 'choki'); u.arm('L', 1.7, 0.5, 1.8); u.hand('L', 'gu');
      u.face({ lid: 0.35, brow: 0.5, look: [0.1, 0.2], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['steam', 'snowman', 'kotatsu', 'bills', 'tub', 'bowls', 'thermo', 'ice', 'kairo', 'kettle', 'heat', 'clock', 'desk'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); for (const am of u.arms) am.hand.scale.setScalar(1); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = (sh.show || []).includes(n); s.P[n].scale.setScalar(1); s.P[n].rotation.set(0, 0, 0); }
  s.hero.scale.setScalar(1); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
for (const sh of T.shots) if (typeof sh.stamps === 'function') sh.stamps = sh.stamps.call(sh);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも体の発熱が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['発熱', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
