// ep96_kamu10x (pop / arm B 体の能力が一発で10倍): もしもかむ力が10倍になったら？
// 型は sp_geppu2x / ep84。台本・数字・小道具は自作。
// 前提（試算）: 奥歯でかむ力 60kg（仮定。測定条件で大きく変わる）
//   10倍 600kg ＝ 体重60kgの大人10人分 / 100倍 6t ＝ ゾウ1頭（約6t）/ 1000倍 60t ＝ ゾウ10頭
//   せんべいを割る力 5kg（仮定）→ 600/5 ＝ 120枚。クルミ 30kg（仮定）→ 20個
//   歯の先の接触面 10mm²（仮定）: ふつう 59MPa / 10倍 588MPa ＞ 鉄（約400MPa・目安）
//   エナメル質の破壊強さ 270〜440MPa（日本歯科材料器械学会誌 1986）→ 10倍の588MPaで歯が先に割れる
//   筋力∝断面積 → 太さ√10＝3.2倍。かむ筋肉の厚み1.5cm×2（仮定）→ 4.7cm×2、顔の幅14cm→20.5cm＝約1.5倍
import { run, THREE, V, clamp, ease } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep96_kamu10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffb14a', '#fff1dc', '#35d0ff'];
const SEN = M('#c98a3e', 0.8), SEN2 = M('#a8692b', 0.8);

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // senbei stack (origin = center), 12 discs shown
  { const g = G(); for (let i = 0; i < 12; i++) cyl(0.13, 0.13, 0.03, i % 2 ? SEN : SEN2, 0, -0.2 + i * 0.036, 0, g); reg('stack', g); }
  // single senbei
  { const g = G(); const d = cyl(0.13, 0.13, 0.03, SEN, 0, 0, 0, g); d.rotation.x = Math.PI / 2; reg('senbei', g); }
  // shards (items)
  { const g = G(); g.userData.items = []; for (let i = 0; i < 22; i++) g.userData.items.push(rbox(0.07 + (i % 3) * 0.03, 0.025, 0.06, 0.008, i % 2 ? SEN : SEN2, 0, 0, 0, g)); reg('shards', g); }
  // walnuts (pile of 20 shown as 7)
  { const g = G(); g.userData.nuts = []; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = i ? 0.09 : 0;
      g.userData.nuts.push(sph(0.055, M('#b8864f', 0.9), Math.cos(a) * r * (i ? 1 : 0), i ? 0 : 0.06, Math.sin(a) * r, g, 1, 0.9, 1)); } reg('nuts', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 16; i++) g.userData.items.push(sph(0.03, M(i % 2 ? '#b8864f' : '#e8d2a8', 0.9), 0, 0, 0, g, 1.3, 0.6, 1)); reg('nutbits', g); }
  // spoon (origin = handle end)
  { const g = G(); const st = M('#d8dde6', 0.25); rbox(0.03, 0.26, 0.012, 0.005, st, 0, 0.13, 0, g); sph(0.05, st, 0, 0.3, 0, g, 0.8, 1.15, 0.25); reg('spoon', g); }
  { const g = G(); sph(0.05, M('#d8dde6', 0.25), 0, 0, 0, g, 0.8, 1.15, 0.25); reg('spoonhead', g); }
  // elephant (simple, original)
  { const g = G(); const gray = M('#9aa3b5', 0.7); sph(0.6, gray, 0, 0.75, 0, g, 1.25, 0.85, 0.9); sph(0.36, gray, 0.75, 0.95, 0, g);
    for (const [x, z] of [[-0.4, 0.3], [-0.4, -0.3], [0.4, 0.3], [0.4, -0.3]]) cyl(0.15, 0.15, 0.5, gray, x, 0.25, z, g);
    const tr = cyl(0.07, 0.11, 0.5, gray, 1.05, 0.7, 0, g); tr.rotation.z = 0.25;
    for (const z of [0.3, -0.3]) sph(0.26, M('#b7bfce', 0.7), 0.6, 1.0, z, g, 0.3, 1, 1);
    for (const z of [0.16, -0.16]) sph(0.04, '#1b1b1f', 1.0, 1.05, z * 0.9, g);
    reg('elephant', g); }
  for (let i = 0; i < 9; i++) { const g = G(); const gray = M('#9aa3b5', 0.7); sph(0.6, gray, 0, 0.75, 0, g, 1.25, 0.85, 0.9); sph(0.36, gray, 0.75, 0.95, 0, g);
    for (const [x, z] of [[-0.4, 0.3], [-0.4, -0.3], [0.4, 0.3], [0.4, -0.3]]) cyl(0.15, 0.15, 0.5, gray, x, 0.25, z, g);
    for (const z of [0.16, -0.16]) sph(0.04, '#1b1b1f', 1.0, 1.05, z * 0.9, g); reg('el' + i, g); }
  // force meter (bite pad + dial)
  { const g = G(); rbox(0.1, 0.05, 0.22, 0.02, '#3f6fd8', 0, 0, 0.11, g); rbox(0.16, 0.24, 0.06, 0.02, '#3f6fd8', 0, -0.1, -0.03, g);
    const d = cyl(0.08, 0.08, 0.03, '#ffffff', 0, -0.1, 0.01, g); d.rotation.x = Math.PI / 2;
    const n = rbox(0.012, 0.065, 0.01, 0.004, RED, 0, -0.07, 0.03, g); g.userData.needle = n; reg('meter', g); }
  // big tooth (two halves, origin = crack line)
  { const W = M('#fbfbf5', 0.35); const mk = (sx) => { const g = G(); rbox(0.32, 0.42, 0.5, 0.12, W, sx * 0.16, 0.25, 0, g); const r = cyl(0.08, 0.04, 0.4, W, sx * 0.16, -0.12, 0, g); r.rotation.z = sx * 0.15; return g; };
    reg('toothL', mk(-1)); reg('toothR', mk(1)); }
  // glass bottle + crown cap
  { const g = G(); const gl = M('#6a3b1f', 0.2); cyl(0.075, 0.075, 0.28, gl, 0, 0.14, 0, g); cyl(0.075, 0.03, 0.08, gl, 0, 0.32, 0, g); cyl(0.026, 0.026, 0.08, gl, 0, 0.39, 0, g); reg('bottle', g); }
  reg('cap', cyl(0.034, 0.034, 0.02, '#e0b020', 0, 0, 0, null));
  // toothbrush (origin = handle end) + broken head
  { const g = G(); rbox(0.03, 0.22, 0.02, 0.008, CY, 0, 0.11, 0, g); reg('brush', g); }
  { const g = G(); rbox(0.03, 0.08, 0.02, 0.008, CY, 0, 0.04, 0, g); rbox(0.034, 0.06, 0.03, 0.006, '#ffffff', 0, 0.05, 0.02, g); reg('brushhead', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
const mouth = (s) => facePt(s, 0, -0.2, 0.42);
// chew: open/close cycle
const chew = (lt, f = 9) => 0.5 + 0.5 * Math.sin(lt * f);
function holdAtMouth(s, u, dz = 0.12, dy = -0.02) { const m = mouth(s); const p = V(m.x, m.y + dy, m.z + dz);
  u.reach('L', V(p.x - 0.15, p.y - 0.02, p.z)); u.reach('R', V(p.x + 0.15, p.y - 0.02, p.z)); u.hand('L', 'gu'); u.hand('R', 'gu'); return p; }
function burstItems(g, lt, t0, o, sp = 1, life = 1.0) { if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + life + (i % 4) * 0.1); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + Math.cos(a) * 1.1 * sp * e, o.y + (1.2 * e - 1.6 * e * e) * sp + 0.1, o.z + Math.sin(a) * 0.8 * sp * e + 0.6 * e);
    it.rotation.set(e * (3 + i), e * 2, e * (i % 5)); }); }
const SURP = { lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 };

const plan = [
  // 0) cold open: one bite into a tall senbei stack -> it explodes, friend is blown over -> push in: cheeks full "…ポリッ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [0.2, 1.7, 5.6], p1: [0.42, 1.4, 2.25], l0: [0.0, 1.35, 0], l1: [0.36, 1.38, 0.2], hold: 1.2, dur: 1.3 },
    shake: [[0.12, 0.08, 0.5]], lines: [[0.12, 0.7]],
    sfx: [[0.1, 'crack_rock', -9], [0.12, 'impact_doon', -11], [0.3, 'whoosh_gust', -12], [0.7, 'comic_fall', -13], [1.8, 'comic_eat', -11], [2.3, 'text_tin', -11]],
    stamps: [{ t: 0.1, text: 'バリィィン!!', x: 540, y: 1420, rot: -6, color: YEL, size: 90, dur: 1.0 },
      { t: 2.1, text: '…ポリッ♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 64, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, 0.35, 0, 0.2, -0.15);
      const w = s.hero2; w.visible = true; const v = w.userData; const fe = ease(k(lt, 0.15, 0.7));
      w.position.set(-0.7 - 1.2 * fe, 0, -0.1 - 0.4 * fe); w.rotation.set(0, 0.4 + 6 * fe, 0); v.body.rotation.z = 0.9 * fe;
      v.arm('L', 1.6 * fe, 1.4, 0); v.arm('R', 1.6 * fe, 1.4, 0); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face(lt > 0.12 ? { lid: 0, brow: -1, browY: 1, look: [0.5, 0.4], mouth: 'o', open: 1 } : { lid: 0.3, brow: 0.3, look: [0.6, 0], mouth: 'smile' });
      if (lt < 0.12) { const p = holdAtMouth(s, u, 0.14); const st = s.P.stack; st.visible = true; st.position.set(p.x, p.y, p.z); u.face({ lid: 0.2, brow: 0.6, look: [0, 0], mouth: 'o', open: 1 }); }
      else { burstItems(s.P.shards, lt, 0.12, mouth(s), 1.3, 1.1);
        if (lt < 1.3) { u.arm('L', 1.0, 1.2, 0.3); u.arm('R', 1.0, 1.2, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0.1, brow: -0.6, browY: 1, look: [0, 0], mouth: 'flat' }); }
        else { u.arm('L', 0.3, 0.5, 0.2); u.arm('R', 0.3, 0.5, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa');
          u.head.scale.set(1 + 0.12 * ease(k(lt, 1.4, 1.7)), 1, 1);
          u.face(lt > 2.0 ? { lid: 0.55, brow: 0.5, look: [0, 0], mouth: 'smile' } : { lid: 0.4, brow: 0.3, look: [0, 0], mouth: 'o', open: 0.2 * chew(lt, 14) });
          u.head.rotation.z = 0.12 * ease(k(lt, 2.0, 2.3)); } }
      if (lt > 0.12 && lt < 0.4) { const st = s.P.stack; } } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fff6e0', '#ff8a5a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.2, 'comic_boyon', -12]],
    stamps: [{ t: 2.2, text: '10倍!?', x: 790, y: 1100, rot: 8, color: RED, size: 72, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.1, 0.1); const p = holdAtMouth(s, u, 0.05, -0.01);
      const m = s.P.meter; m.visible = true; m.position.set(p.x, p.y + 0.01, p.z - 0.08); m.userData.needle.rotation.z = -0.4 - 2.2 * ease(k(lt, 2.0, 2.4));
      if (lt > 2.2) { u.arm('L', 2.6, 0.5, 0); u.hand('L', 'pa'); }
      u.face(lt > 2.2 ? { lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'flat' } : { lid: 0.5, brow: 0.6, look: [0, -0.3], mouth: 'flat' }); } },
  // 2) fact: 60 kg -> 600 kg = 10 adults
  { sc: 'st', say: ['fact'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hero2: true, hud: ['かむ力', '600kg'],
    cam: { p0: [0.0, 1.5, 5.2], p1: [0.0, 1.45, 4.8], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [2.0, 'comic_pico', -12], [3.2, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '奥歯 60 → [600キロ]', y: 450, size: 76, border: CY, sub: '60kgは仮定（試算）' }] : []; },
    note: 'かむ力は人・測り方で大きく変わる',
    tags(lt) { const t0 = 3.0; return lt > t0 ? [{ t: t0, text: '大人10人分（60kg×10）', x: 540, y: 1560, h: 96, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, 0.35, 0, 0, -0.2); const p = holdAtMouth(s, u, 0.05, -0.01);
      const m = s.P.meter; m.visible = true; m.position.set(p.x, p.y + 0.01, p.z - 0.08); m.userData.needle.rotation.z = lt < 1.8 ? -0.5 : -2.9 + Math.sin(lt * 30) * 0.05;
      const w = s.hero2; w.visible = true; w.position.set(-0.75, 0, -0.2); w.rotation.set(0, 0.35, 0); const v = w.userData;
      v.arm('L', 0.3, 0.3, 0.3); v.arm('R', lt > 1.9 ? 2.4 : 0.3, 0.3, 0.3); v.face(lt > 1.9 ? { lid: 0, brow: -0.8, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.7 } : { lid: 0.3, brow: 0.2, look: [0.6, 0], mouth: 'smile' });
      u.face(lt > 1.8 ? { lid: 0.3, brow: 0.8, look: [-0.3, 0], mouth: 'flat' } : { lid: 0.5, brow: 0.8, look: [0, -0.3], mouth: 'flat' }); } },
  // 3) senbei: 120 stacked, one bite (cold-open payoff)
  { sc: 'st', say: ['senbei'], pre: 0.12, pal: HOOK, show: [], hud: ['せんべい', '120枚'], hudColor: YEL,
    cam: { p0: [0.0, 1.55, 4.6], p1: [0.0, 1.5, 4.3], l0: [0.0, 1.35, 0] },
    lines: [[1.3, 0.6]], shake: [[1.3, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [1.3, 'crack_rock', -10], [1.4, 'impact_don', -13], [2.2, 'comic_eat', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'せんべい [120枚]', y: 430, size: 80, border: YEL, sub: '1枚5kgで割れる（仮定）600÷5' }] : []; },
    tags(lt) { const t0 = 1.9; return lt > t0 ? [{ t: t0, text: 'ひと口でバリッ', x: 540, y: 1580, h: 104, bg: CY }] : []; },
    stamps: [{ t: 1.3, text: 'バリッ!!', x: 800, y: 1150, rot: 8, color: YEL, size: 70, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0.1);
      if (lt < 1.3) { const p = holdAtMouth(s, u, 0.14); const st = s.P.stack; st.visible = true; st.position.set(p.x, p.y, p.z);
        u.face(lt > 0.9 ? { lid: 0.1, brow: 0.8, look: [0, 0], mouth: 'o', open: 1 } : { lid: 0.4, brow: 0.6, look: [0, -0.2], mouth: 'smile' }); }
      else { burstItems(s.P.shards, lt, 1.3, mouth(s), 0.9, 1.0); u.arm('L', 0.6, 0.8, 0.3); u.arm('R', 0.6, 0.8, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
        u.face({ lid: 0.4, brow: 0.4, look: [0, 0], mouth: 'o', open: 0.25 * chew(lt, 14) }); } } },
  // 4) walnuts: 20 at once
  { sc: 'st', say: ['kurumi'], pre: 0.12, pal: ['#bfe6a8', '#f2fbe9', '#ff8a5a'], show: [], hud: ['クルミ', '20個'], hudColor: YEL,
    cam: { p0: [0.05, 1.45, 3.9], p1: [0.05, 1.45, 3.6], l0: [0.05, 1.28, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.1, 'crack_rock', -11], [1.7, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'クルミ [20個]同時', y: 430, size: 78, border: YEL, sub: '1個30kgで割れる（仮定）600÷30' }] : []; },
    stamps: [{ t: 1.1, text: 'パキーン!', x: 800, y: 1180, rot: 8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); const m = mouth(s);
      const n = s.P.nuts; const ue = ease(k(lt, 0.2, 1.0));
      const hp = V(m.x + 0.05, m.y - 0.45 + 0.37 * ue, m.z + 0.22 - 0.06 * ue);
      if (lt < 1.1) { n.visible = true; n.position.set(hp.x, hp.y + 0.05, hp.z); u.reach('R', hp); u.hand('R', 'pa'); }
      else { burstItems(s.P.nutbits, lt, 1.1, m, 0.7, 0.8); u.arm('R', 2.5, 0.3, 0.3); u.hand('R', 'choki'); }
      u.arm('L', 0.3, 0.5, 0.3); u.hand('L', 'pa');
      u.face(lt > 1.1 ? { lid: 0.5, brow: 0.8, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.2, look: [0.1, -0.5], mouth: 'o', open: 0.6 * ue }); } },
  // 5) spoon: pressure > steel
  { sc: 'st', say: ['spoon'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: [], hero2: true, hud: ['歯の先', '588MPa'], hudColor: YEL,
    cam: { p0: [0.0, 1.5, 5.0], p1: [0.0, 1.45, 4.6], l0: [0.0, 1.28, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.5, 'crack_rock', -11], [2.2, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[588MPa] ＞ 鉄', y: 430, size: 80, border: YEL, sub: '600kg÷歯の先10mm²（仮定・試算）' }] : []; },
    note: '鉄は約400MPa（目安）',
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'スプーンも食べ物', x: 540, y: 1580, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.5, text: 'ガブッ', x: 820, y: 1180, rot: 8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { const u = heroAt(s, 0.45, 0, 0, -0.25); const m = mouth(s);
      const sp = s.P.spoon; sp.visible = true; const hp = V(m.x + 0.02, m.y - 0.18, m.z + 0.12);
      u.reach('R', hp); u.hand('R', 'gu'); sp.position.set(hp.x + 0.08, hp.y - 0.12, hp.z + 0.05); sp.rotation.set(-0.5, 0, 0.5); sp.scale.setScalar(1.7);
      if (lt > 1.5) { sp.scale.set(1.7, 1.2, 1.7); const h = s.P.spoonhead; h.visible = lt < 2.4; h.scale.setScalar(1.7); h.position.set(m.x, m.y - 1.6 * k(lt, 1.5, 2.4) ** 2, m.z + 0.2); }
      u.arm('L', 0.3, 0.5, 0.3); u.hand('L', 'pa');
      u.face(lt > 1.5 ? { lid: 0.3, brow: 0.5, look: [-0.3, 0], mouth: 'o', open: 0.25 * chew(lt, 12) } : { lid: 0.3, brow: 0.6, look: [0, -0.5], mouth: 'o', open: 0.8 });
      const w = s.hero2; w.visible = true; w.position.set(-0.6, 0, -0.1); w.rotation.set(0, 0.4, 0); const v = w.userData;
      v.arm('L', lt > 1.6 ? 2.4 : 0.3, 0.5, 0.3); v.arm('R', 0.3, 0.3, 0.3); v.hand('L', 'pa');
      v.face(lt > 1.6 ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0], mouth: 'o', open: 0.9 } : { lid: 0.3, brow: 0, look: [0.6, 0], mouth: 'smile' }); } },
  // 7) x1000: 60 t = ten elephants
  { sc: 'st', say: ['x100'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: [], hud: ['1000倍', '60トン'], hudColor: RED,
    cam: { p0: [0.0, 2.6, 9.0], p1: [0.0, 2.5, 8.5], l0: [0.0, 1.3, -1.0] },
    shake: [[0.6, 0.04, 0.3], [1.9, 0.06, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [0.6, 'giant_step', -10], [1.9, 'giant_fall', -11], [2.2, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '100倍 [6トン]→1000倍 [60トン]', y: 430, size: 64, border: RED, sub: 'ゾウ1頭 約6t（60kg×100・×1000 試算）' }] : []; },
    tags(lt) { const t0 = 1.9; return lt > t0 ? [{ t: t0, text: 'ゾウ10頭分', x: 540, y: 1600, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const u = heroAt(s, 0, 0, 1.6, 0); u.arm('L', 0.4, 1.2, 0.4); u.arm('R', 0.4, 1.2, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa');
      for (let i = 0; i < 10; i++) { const e = i ? s.P['el' + (i - 1)] : s.P.elephant; e.visible = true; e.scale.setScalar(0.55);
        const row = i < 5 ? 0 : 1, c = i % 5; const d = i ? ease(k(lt, 1.2 + 0.07 * i, 1.5 + 0.07 * i)) : ease(k(lt, 0.2, 0.6));
        e.position.set(-2.6 + c * 1.3 + row * 0.6, 3 * (1 - d), -1.2 - row * 1.5); e.rotation.set(0, -0.6, 0); }
      u.face(lt > 1.9 ? SURP : { lid: 0.3, brow: 0.6, look: [0, 0.4], mouth: 'smile' }); } },
  // 8) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.arm('L', 1.2, 0.3, 1.5); u.arm('R', 1.2, 0.3, 1.5); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face(SURP); } },
  // 9) tooth cracks first
  { sc: 'st', say: ['tooth'], pre: 0.12, pal: ['#ffcf6b', '#fff6e0', '#ff5a4f'], show: [], hud: ['歯の限界', '440MPa'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.6], p1: [0.0, 1.45, 4.3], l0: [0.0, 1.25, 0] },
    lines: [[1.3, 0.5]], shake: [[1.3, 0.05, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [1.3, 'crack_rock', -10], [2.0, 'comic_stupid', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '588 ＞ 歯 [270〜440]', y: 430, size: 72, border: RED, sub: 'エナメル質の破壊強さ（MPa）' }] : []; },
    note: '日本歯科材料器械学会誌（1986）',
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: '歯が先にパキッ', x: 540, y: 1580, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.3, text: 'ピキッ', x: 800, y: 1150, rot: 8, color: '#ffffff', size: 70, dur: 0.9 }],
    act(lt, s) { const u = heroAt(s, -0.5, 0, 0, 0.3); const sep = 0.12 * ease(k(lt, 1.3, 1.6));
      const L = s.P.toothL, R = s.P.toothR; L.visible = R.visible = true; L.position.set(0.3 - sep, 0.75, 0.35); R.position.set(0.3 + sep, 0.75, 0.35); L.scale.setScalar(0.75); R.scale.setScalar(0.75);
      L.rotation.set(0, -0.3, 0.25 * sep / 0.12); R.rotation.set(0, -0.3, -0.25 * sep / 0.12);
      u.arm('R', 1.0, 0.4, 0.4); u.hand('R', 'pa'); u.arm('L', lt > 1.3 ? 2.4 : 0.3, 0.6, 1.4); u.hand('L', 'pa');
      u.face(lt > 1.3 ? { lid: 0.1, brow: -1, browY: 1, look: [0.4, 0], mouth: 'o', open: 0.7 } : { lid: 0.4, brow: 0.3, look: [0.6, -0.2], mouth: 'flat' }); } },
  // 10) face 1.5x wider
  { sc: 'st', say: ['face'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ff5a4f'], show: [], hud: ['顔の幅', '×1.5'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.3], p1: [0.0, 1.5, 4.0], l0: [0.0, 1.32, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_boyon', -11], [2.2, 'comic_fall', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '顔の幅 14→[20cm]', y: 430, size: 76, border: RED, sub: '筋肉の太さ√10倍（筋力∝断面積・試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'マスクが入らない', x: 540, y: 1580, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 0.9, text: 'ムキッ', x: 820, y: 1150, rot: 8, color: YEL, size: 64, dur: 0.8 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); u.head.scale.set(1 + 0.5 * ease(k(lt, 0.8, 1.2)), 1, 1);
      u.reach('L', facePt(s, -0.62, -0.1, 0.15)); u.reach('R', facePt(s, 0.62, -0.1, 0.15)); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face(lt > 1.8 ? { lid: 0.1, brow: -0.8, browY: 1, look: [0, 0], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: 0.8, look: [0, 0], mouth: 'flat' }); } },
  // 11) good news / bad news
  { sc: 'st', say: ['news'], pre: 0.12, pal: ['#7fc8ff', '#eaf6ff', '#ff5a4f'], show: [], hud: ['いい／悪い', 'ニュース'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.4], p1: [0.0, 1.45, 4.1], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'text_tin', -11], [2.4, 'text_pa', -10], [3.6, 'crack_rock', -13], [4.0, 'comic_stupid', -13]],
    tags(lt) { const a = this.lt.news; const out = [];
      if (lt > 0.3) out.push({ t: 0.3, text: '◎ せんぬきいらず', x: 540, y: 430, h: 96, bg: CY });
      if (lt > 2.4) out.push({ t: 2.4, text: '✕ 歯ブラシ 年365本', x: 540, y: 560, h: 96, bg: RED, fg: '#ffffff' }); return out; },
    stamps: [{ t: 1.0, text: 'ポンッ', x: 820, y: 1150, rot: 8, color: YEL, size: 62, dur: 0.7 }, { t: 3.6, text: 'ブチッ', x: 820, y: 1150, rot: 8, color: RED, size: 62, dur: 0.8 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0); const m = mouth(s);
      if (lt < 2.4) { const hp = V(m.x + 0.03, m.y - 0.32, m.z + 0.1); u.reach('R', hp); u.hand('R', 'gu'); const b = s.P.bottle; b.visible = true; b.position.set(hp.x, hp.y - 0.08, hp.z); b.rotation.set(0, 0, 0);
        const c = s.P.cap; c.visible = true; const ce = k(lt, 1.0, 1.8); c.position.set(hp.x + 0.5 * ce, lt < 1.0 ? hp.y + 0.36 : hp.y + 0.36 + 0.9 * Math.sin(Math.PI * ce), hp.z); c.rotation.set(lt * 8 * (lt > 1), 0, 0);
        u.arm('L', 0.3, 0.5, 0.3); u.hand('L', 'pa'); u.face(lt > 1.0 ? { lid: 0.5, brow: 0.8, look: [0.3, 0], mouth: 'smile' } : { lid: 0.3, brow: 0.5, look: [0, -0.4], mouth: 'o', open: 0.5 }); }
      else { const hp = V(m.x + 0.12, m.y - 0.12, m.z + 0.12); u.reach('R', hp); u.hand('R', 'gu'); const b = s.P.brush; b.visible = true; b.position.set(hp.x + 0.05, hp.y - 0.05, hp.z + 0.05); b.rotation.set(0, 0, 0.9); b.scale.setScalar(1.8);
        if (lt > 3.6) { b.scale.set(1.8, 1.1, 1.8); const h = s.P.brushhead; h.visible = true; h.scale.setScalar(1.8); h.position.set(m.x, m.y - 1.4 * k(lt, 3.6, 4.3) ** 2, m.z + 0.15); }
        u.arm('L', lt > 3.6 ? 2.4 : 0.3, 0.6, 1.0); u.hand('L', 'pa');
        u.face(lt > 3.6 ? SURP : { lid: 0.6, brow: 0.2, look: [0, 0], mouth: 'o', open: 0.3 * chew(lt, 10) }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.45, 4.8], p1: [0.05, 1.45, 4.6], l0: [0, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0.04 * Math.abs(Math.sin(lt * 3)), 0); const p = facePt(s, 0.3, -0.45, 0.4); u.reach('R', p); u.hand('R', 'gu');
      const sb = s.P.senbei; sb.visible = true; sb.position.set(p.x, p.y + 0.1, p.z + 0.04);
      u.arm('L', 1.5, 0.6, 0.8); u.hand('L', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['stack', 'senbei', 'shards', 'nuts', 'nutbits', 'spoon', 'spoonhead', 'elephant', 'meter', 'toothL', 'toothR', 'bottle', 'cap', 'brush', 'brushhead', ...Array.from({ length: 9 }, (_, i) => 'el' + i)];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].scale.set(1, 1, 1); }
  s.hero.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしもかむ力が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['かむ力', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
