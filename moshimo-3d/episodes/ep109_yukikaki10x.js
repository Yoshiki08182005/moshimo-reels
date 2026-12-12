// ep109_yukikaki10x (pop / arm B 体の能力が一発で10倍): もしも雪かきの力が一発で10倍になったら？
// 型は sp_geppu2x / ep107。台本・数字・小道具は自作。
// 前提（試算）: スコップ1回＝新雪20L×100kg/m³（新潟県資料 新雪30〜150kg/m³）＝2kg（仮定）→ 力10倍で20kg（5kgの米袋4つ）
//   家の前 8m×5m×積雪30cm＝12m³＝1.2トン。1回3秒（仮定）→ ふつう600回＝30分／10倍60回＝3分
//   かまくらの山：半径1.5mの半球＝7.07m³＝707kg → 20kgずつ35回＝1.8分（ふつう17.7分）
//   1時間で 60÷3＝20軒（ふつう2軒）。町内100軒×3分＝5時間 → 9時までに終えるなら4時から
//   投げる：ふつう2m（仮定・45°・空気なし）→ エネルギー10倍で20m。v＝√(gR)＝14m/s＝時速50km、2kg→196J＝5kgの米袋を4mから落とすのと同じ
//   腰：人力で扱う重さは体重のおおむね40%以下（厚労省 職場における腰痛予防対策指針 2013）→ 60kgなら24kg
import { run, THREE, V, clamp, ease, lerp, basic } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep109_yukikaki10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#9fd8ff', '#f4f9ff', '#ffffff'];
const SNOW = M('#ffffff', 0.95);

function houseG(col) { const g = G(); rbox(0.8, 0.6, 0.7, 0.03, '#fff3df', 0, 0.3, 0, g);
  const r = new THREE.Mesh(new THREE.ConeGeometry(0.66, 0.42, 4), M(col)); r.rotation.y = Math.PI / 4; r.position.y = 0.81; r.castShadow = true; g.add(r);
  sph(0.5, SNOW, 0, 0.92, 0, g, 1, 0.28, 0.85); rbox(0.18, 0.32, 0.02, 0.02, '#a0673c', 0.1, 0.16, 0.36, g); rbox(0.18, 0.16, 0.02, 0.02, '#9fd4ff', -0.2, 0.38, 0.36, g); return g; }

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // shovel: pivot = upper grip, handle along -y, blade at the end (child of the hero so it follows the body)
  { const g = G(); cyl(0.022, 0.022, 1.0, '#c98f4a', 0, -0.5, 0, g); rbox(0.2, 0.05, 0.05, 0.02, '#2c3b6b', 0, 0.02, 0, g);
    const bl = rbox(0.34, 0.32, 0.035, 0.03, '#ff5a4f', 0, -1.12, 0.02, g); bl.rotation.x = -0.25;
    const load = sph(0.16, SNOW, 0, -1.12, 0.12, g, 1.1, 0.8, 0.7); g.userData.load = load;
    reg('shovel', g); }
  reg('lump', sph(1, SNOW, 0, 0, 0, null, 1, 0.8, 1));
  { const g = G(); g.userData.items = []; for (let i = 0; i < 6; i++) g.userData.items.push(sph(0.13, SNOW, 0, 0, 0, g, 1, 0.8, 1)); reg('lumps', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 14; i++) g.userData.items.push(sph(0.06 + (i % 3) * 0.03, SNOW, 0, 0, 0, g)); reg('chunks', g); }
  reg('pile', sph(1, SNOW, 0, 0, 0, null, 1.2, 0.45, 1));
  { const g = G(); sph(0.62, SNOW, 0, 0.5, 0, g, 1, 0.9, 1); sph(0.18, SNOW, 0.45, 0.9, 0.2, g); sph(0.14, SNOW, -0.42, 0.95, 0.15, g); reg('sman', g); }
  { const g = G(); rbox(1.0, 0.02, 5.0, 0.005, '#7d8796', 0, 0.012, 0, g); for (let i = -2; i <= 2; i++) rbox(0.05, 0.025, 0.4, 0.005, '#ffffff', 0, 0.015, i * 1.0, g); reg('road', g); }
  { const g = G(); for (let j = 0; j < 3; j++) { const r = G(); rbox(0.3, 0.02, 3.0, 0.005, '#7d8796', 0, 0.012, 0, r); rbox(0.02, 0.025, 2.8, 0.005, '#ffffff', 0, 0.015, 0, r); r.position.x = j * 0.62; g.add(r); } reg('roads', g); }
  { const g = G(); const d = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), SNOW); d.castShadow = d.receiveShadow = true; g.add(d);
    const hole = sph(0.42, basic('#3a4766'), 0, 0.28, 0.93, g, 1, 1.05, 0.12); g.userData.hole = hole; reg('kama', g); }
  { const g = G(); for (let i = 0; i < 4; i++) { const b = G(); rbox(0.24, 0.32, 0.13, 0.05, '#f4efe2', 0, 0.16, 0, b); rbox(0.16, 0.1, 0.01, 0.01, '#e2463c', 0, 0.18, 0.066, b); b.position.set((i % 2) * 0.28, Math.floor(i / 2) * 0.33, 0); g.add(b); } reg('rice', g); }
  { const g = G(); ['#e8574a', '#3f7fd8', '#3fae4f', '#c79bff', '#ff9f40'].forEach((c, i) => { const h = houseG(c); h.position.set((i - 2) * 1.0, 0, (i % 2) * -0.35); g.add(h); }); reg('houses', g); }
  { const g = G(); g.userData.items = []; for (let i = 0; i < 40; i++) g.userData.items.push(sph(0.022, SNOW, 0, 0, 0, g)); reg('flakes', g); }
  { const g = G(); for (let i = 0; i < 3; i++) { const m = cyl(0.012, 0.012, 0.16, basic('#ff5a4f'), (i - 1) * 0.1, 0, 0, g); m.rotation.z = (i - 1) * 0.4; } reg('marks', g); }
  reg('moon', sph(0.22, basic('#fff3a8')));
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
function h2At(s, x = 0, y = 0, z = 0, ry = 0) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); return w.userData; }
// shovel angle: -0.85 = blade on the ground in front, -2.3 = thrown up high. ph = time since release
function theta(ph) {
  if (ph < -0.18) return lerp(-0.95, -0.8, ease(k(ph, -0.6, -0.18)));
  if (ph < 0) return lerp(-0.8, -2.3, ease(k(ph, -0.18, 0)));
  return lerp(-2.3, -1.1, ease(k(ph, 0.35, 0.9)));
}
// hold the shovel at angle th, hands on the grips; load = snow on the blade (scale)
function dig(s, u, th, load = 1) { const sh = s.P.shovel; sh.visible = true; s.hero.updateMatrixWorld(true);
  sh.position.copy(s.hero.localToWorld(V(0.02, 0.82, 0.28))); sh.quaternion.copy(s.hero.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), th)); sh.scale.setScalar(s.hero.scale.x); sh.updateMatrixWorld(true);
  const ld = sh.userData.load; ld.visible = load > 0.01; ld.scale.set(0.176 * load, 0.128 * load, 0.112 * load);
  s.hero.updateMatrixWorld(true); u.reach('R', sh.localToWorld(V(0, 0, 0))); u.reach('L', sh.localToWorld(V(0, -0.42, 0))); u.hand('L', 'gu'); u.hand('R', 'gu'); }
// ballistic flight from a to b with arc height h, f in 0..1
const arc = (a, b, f, h) => a.clone().lerp(b, f).add(V(0, 4 * h * f * (1 - f), 0));
function flakes(s, lt, n = 40) { const g = s.P.flakes; g.visible = true;
  g.userData.items.forEach((m, i) => { m.visible = i < n; m.position.set(((i * 0.377) % 1) * 6 - 3 + Math.sin(lt + i) * 0.1, 3.4 - ((lt * 0.3 + i * 0.137) % 1) * 3.4, ((i * 0.611) % 1) * 2.6 - 1.8); }); }
function burst(s, lt, t0, c, life = 0.9) { const g = s.P.chunks; if (lt < t0) return; const d = lt - t0; g.visible = d < life;
  g.userData.items.forEach((m, i) => { const a = i * 2.4; m.position.set(c.x + Math.cos(a) * d * 1.6, c.y + Math.sin(a * 1.3) * 0.3 + d * 2.2 - d * d * 4.5, c.z + Math.sin(a) * d * 1.2); }); }

// cold open / payoff: one swing -> a big lump of snow flies across the road -> the friend becomes a snowman
const HP = [-0.72, 0, 0.45], HRY = 1.85, H2 = V(1.25, 0, -0.35);
const coldOpen = (lt, s, tR = 0.12, turnAt = 1.25) => {
  const turn = ease(k(lt, turnAt, turnAt + 0.5)), ph = lt - tR;
  const u = heroAt(s, HP[0], 0, HP[2], lerp(HRY, 0.25, turn));
  const pl = s.P.pile; pl.visible = true; pl.position.set(-0.2, 0, 0.7); pl.scale.set(0.55, 0.28, 0.45);
  const rd = s.P.road; rd.visible = true; rd.position.set(0.25, 0, -0.3);
  if (turn < 0.05) dig(s, u, theta(ph), ph < 0 ? 1.5 : 0);
  else { dig(s, u, -0.35, 0); }
  const tHit = tR + 0.2;
  if (ph >= 0 && lt < tHit) { const l = s.P.lump; l.visible = true; const f = k(lt, tR, tHit);
    const a = V(-0.32, 1.35, 0.55); l.position.copy(arc(a, V(H2.x, 1.0, H2.z), f, 0.35)); const r = lerp(0.25, 0.65, f); l.scale.set(r, r * 0.8, r); l.rotation.z = f * 3; }
  const v = h2At(s, H2.x, 0, H2.z, -0.6), hit = lt > tHit;
  if (hit) { const sm = s.P.sman; sm.visible = true; sm.position.copy(H2); const p = k(lt, tHit, tHit + 0.18); sm.scale.setScalar(lerp(0.6, 1, p) + 0.06 * Math.sin(Math.PI * k(lt, tHit + 0.18, tHit + 0.5)));
    burst(s, lt, tHit, V(H2.x, 1.0, H2.z));
    v.arm('L', 0, 0.1, 0); v.arm('R', 0, 0.1, 0); v.face({ lid: 0, brow: -1, browY: 1, look: [-0.5, 0.2], mouth: 'o', open: 1 }); v.head.rotation.z = -0.1; }
  else { v.arm('L', 0.4, 0.5, 0.3); v.arm('R', 0.4, 0.5, 0.3); v.hand('L', 'pa'); v.hand('R', 'pa'); v.face({ lid: 0.3, brow: 0.5, look: [-0.5, 0], mouth: 'smile' }); }
  return { u, turn, hit };
};

const plan = [
  // 0) cold open (flash-forward of #8): one scoop -> the friend across the road becomes a snowman -> push in: "…スッキリ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [], hero2: true,
    cam: { p0: [-0.1, 1.9, 6.8], p1: [-0.68, 1.55, 3.15], l0: [0.0, 0.9, 0], l1: [-0.7, 1.4, 0.5], hold: 1.25, dur: 1.3 },
    shake: [[0.32, 0.08, 0.6]], lines: [[0.3, 0.8]],
    sfx: [[0.0, 'whoosh_swing', -11], [0.12, 'whoosh_gust', -10], [0.32, 'impact_doon', -8], [1.0, 'comic_boyon', -12], [1.4, 'whoosh_slide', -13], [2.2, 'text_tin', -11]],
    stamps: [{ t: 0.32, text: 'ドサーッ!!', x: 700, y: 820, rot: 8, color: YEL, size: 108, dur: 0.9 },
      { t: 2.15, text: '…スッキリ♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 66, dur: 0.85 }],
    act(lt, s) { flakes(s, lt); const { u, turn } = coldOpen(lt, s);
      if (turn > 0.05) u.face(lt > 2.0 ? { lid: 0.55, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.4, look: [0.5, 0.3], mouth: 'o', open: 0.3 });
      else u.face({ lid: 0.2, brow: 0.7, look: [0, 0], mouth: 'flat' });
      if (turn > 0.5) u.head.rotation.z = 0.12 * ease(k(lt, 2.0, 2.3)); } },
  // 1) title: standing with the shovel in the snow
  { sc: 'st', say: ['hook'], pal: ['#ffcf6b', '#fbf7ee', '#ff8a5a'], show: [],
    cam: { p0: [0.1, 1.45, 4.7], p1: [0.1, 1.4, 4.4], l0: [0.1, 1.2, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.4, 'comic_boyon', -12]],
    stamps: [{ t: 2.4, text: '10倍!?', x: 790, y: 1100, rot: 8, color: RED, size: 72, dur: 0.9 }],
    act(lt, s) { flakes(s, lt); const u = heroAt(s, -0.05, 0, 0.1, 0.5); const up = lt > 2.4;
      const pl = s.P.pile; pl.visible = true; pl.position.set(0.9, 0, -0.4); pl.scale.set(0.6, 0.35, 0.5);
      dig(s, u, up ? -1.9 : -0.6, 0);
      u.face(up ? { lid: 0, brow: 0.8, look: [0.3, 0], mouth: 'o', open: 0.5 } : { lid: 0.4, brow: 0.6, look: [0.3, -0.3], mouth: 'smile' }); } },
  // 2) fact: 2 kg -> 20 kg per scoop = 4 rice bags
  { sc: 'st', say: ['fact'], pre: 0.12, pal: ['#8fd3ff', '#eef6ff', '#ffd23a'], show: [], hud: ['スコップ1回', '20kg'],
    cam: { p0: [0.2, 1.55, 5.2], p1: [0.2, 1.5, 4.9], l0: [0.2, 1.2, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.6, 'comic_boyon', -11], [3.1, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1回 2kg → [20kg]', y: 430, size: 78, border: CY, sub: 'スコップ1杯 新雪20L（仮定）×10（試算）' }] : []; },
    tags(lt) { const t0 = 3.0; return lt > t0 ? [{ t: t0, text: '米袋（5kg）4つ分', x: 540, y: 1500, h: 106, bg: YEL }] : []; },
    act(lt, s) { flakes(s, lt); const u = heroAt(s, -0.35, 0, 0.2, 0.55); const big = ease(k(lt, 1.5, 1.9));
      dig(s, u, -1.6, 1 + 1.6 * big + 0.1 * Math.sin(Math.PI * k(lt, 1.9, 2.2)));
      const r = s.P.rice; r.visible = lt > 2.9; r.position.set(0.75, 0, 0.1); r.scale.setScalar(lerp(0.3, 1, ease(k(lt, 2.9, 3.2)))); r.rotation.y = -0.4;
      u.face(big > 0.5 ? { lid: 0.3, brow: 0.8, look: [0.3, 0.5], mouth: 'smile' } : { lid: 0.2, brow: 0.6, look: [0.3, 0.2], mouth: 'flat' }); } },
  // 3) the front yard: 1.2 t, 30 min -> 3 min
  { sc: 'st', say: ['yard'], pre: 0.12, hold: 0.3, pal: ['#a4e3c2', '#f2fbf6', '#ffffff'], show: [], hud: ['家の前', '3分'], hudColor: YEL,
    cam: { p0: [0.0, 1.9, 5.8], p1: [0.0, 1.85, 5.5], l0: [0.0, 0.95, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'whoosh_swing', -13], [1.7, 'whoosh_swing', -13], [2.6, 'whoosh_swing', -13], [3.5, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '家の前の雪 [1.2トン]', y: 430, size: 72, border: YEL, sub: '8m×5m・積雪30cm・新雪100kg/m³（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'ふつう 30分', x: 270, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 3分', x: 790, y: 1500, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { flakes(s, lt, 20); const hs = s.P.houses; hs.visible = true; hs.position.set(0.5, 0, -2.2); hs.scale.setScalar(0.9);
      const left = 1 - 0.85 * ease(k(lt, 0.6, 3.6)); const pl = s.P.pile; pl.visible = true; pl.position.set(-0.05, 0, 0.75); pl.scale.set(0.9 * left + 0.1, 0.4 * left + 0.03, 0.6 * left + 0.1);
      const cyc = 0.9, ph = ((lt + 10) % cyc) - 0.5, u = heroAt(s, -0.68, 0, 0.1, 1.3); dig(s, u, theta(ph), ph < 0 ? 1.4 : 0);
      s.P.lumps.visible = true; s.P.lumps.userData.items.forEach((m, i) => { const t0 = Math.floor((lt + 10) / cyc) * cyc - 10 - i * cyc + 0.5; const f = (lt - t0) / 0.5; m.visible = f > 0 && f < 1 && t0 > 0;
        m.position.copy(arc(V(-0.1, 1.2, 0.3), V(2.3, 0.2, -0.6), clamp(f), 0.5)); });
      u.face(lt > 3.0 ? { lid: 0.5, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.7, look: [0.6, -0.3], mouth: 'flat' }); } },
  // 4) a kamakura mound in 2 minutes
  { sc: 'st', say: ['kama'], pre: 0.12, hold: 0.3, pal: ['#b7a6ff', '#f3f0ff', '#ffd23a'], show: [], hud: ['かまくら', '2分'], hudColor: YEL,
    cam: { p0: [0.05, 1.6, 5.6], p1: [0.05, 1.55, 5.3], l0: [0.05, 1.0, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.7, 'whoosh_swing', -13], [1.4, 'whoosh_swing', -13], [2.2, 'sparkle', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'かまくらの山 [2分]', y: 430, size: 74, border: YEL, sub: '半径1.5m・約700kg÷20kg×3秒（試算）' }] : []; },
    tags(lt) { const t0 = 1.9; return lt > t0 ? [{ t: t0, text: 'ふつう 18分', x: 270, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 2分', x: 790, y: 1500, h: 100, bg: CY }] : []; },
    act(lt, s) { flakes(s, lt, 25); const g = ease(k(lt, 0.3, 2.1)); const km = s.P.kama; km.visible = true; km.position.set(0.7, 0, -0.6); km.scale.set(0.2 + 0.7 * g, 0.1 + 0.7 * g, 0.2 + 0.7 * g);
      km.userData.hole.visible = lt > 2.2;
      const cyc = 0.7, ph = ((lt + 10) % cyc) - 0.4, u = heroAt(s, -0.6, 0, 0.45, 1.1), done = lt > 2.2;
      if (done) { dig(s, u, -0.4, 0); u.arm('L', 2.6, 0.4, 0.3); u.hand('L', 'choki'); } else dig(s, u, theta(ph), ph < 0 ? 1.2 : 0);
      u.face(done ? { lid: 0.5, brow: 0.6, look: [0, 0], mouth: 'smile' } : { lid: 0.2, brow: 0.7, look: [0.6, -0.1], mouth: 'flat' }); } },
  // 5) good news: 20 houses an hour, the hero of the block
  { sc: 'st', say: ['good'], pre: 0.12, pal: ['#ffd36b', '#fff8e6', '#3fae5b'], show: [], hero2: true, hud: ['いいニュース', '1時間20軒'], hudColor: '#3fae5b',
    cam: { p0: [0, 1.6, 5.6], p1: [0, 1.55, 5.3], l0: [0, 1.15, 0] },
    sfx: [[0.1, 'sparkle', -11], [0.4, 'text_pa', -10], [2.4, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.4 ? [{ t: 0.4, text: '1時間で [20軒]', y: 430, size: 78, border: '#3fae5b', sub: '1軒3分（試算）・ふつうは2軒' }] : []; },
    tags(lt) { const t0 = 2.4; return lt > t0 ? [{ t: t0, text: '町内のヒーロー', x: 540, y: 1500, h: 110, bg: YEL }] : []; },
    stamps: [{ t: 2.5, text: 'ありがとう!', x: 300, y: 1050, rot: -8, color: '#ffffff', size: 66, dur: 1.0 }],
    act(lt, s) { flakes(s, lt, 20); const hs = s.P.houses; hs.visible = true; hs.position.set(0, 0, -1.9);
      const v = h2At(s, -0.7, 0, 0, 0.35), cl = lt > 2.4 ? Math.abs(Math.sin(lt * 9)) : 0;
      v.arm('L', 1.3, 0.2 + 0.25 * cl, 1.2); v.arm('R', 1.3, 0.2 + 0.25 * cl, 1.2); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face({ lid: 0.4, brow: 0.5, look: [0.6, 0], mouth: 'smile' });
      const u = heroAt(s, 0.7, 0, 0, -0.35); dig(s, u, -0.5, 0); u.arm('L', 2.6, 0.35, 0.4); u.hand('L', 'gu');
      u.face(lt > 2.4 ? { lid: 0.55, brow: 0.8, look: [0, 0], mouth: 'smile' } : { lid: 0.3, brow: 0.6, look: [-0.4, 0], mouth: 'smile' }); } },
  // 6) throw: 20 m, over the road
  { sc: 'st', say: ['throw'], pre: 0.12, hold: 0.3, pal: ['#7fc8ff', '#eef6ff', '#ffd23a'], show: [], hud: ['投げると', '20m'], hudColor: YEL,
    cam: { p0: [0.1, 2.4, 5.6], p1: [0.1, 2.3, 5.3], l0: [0.1, 0.6, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_swing', -12], [0.75, 'whoosh_gust', -11], [1.6, 'impact_don', -12], [2.4, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '投げれば [20m]', y: 430, size: 78, border: YEL, sub: 'ふつう2m（仮定）×10・空気なし（試算）' }] : []; },
    tags(lt) { const t0 = 1.7; return lt > t0 ? [{ t: t0, text: 'ふつう 2m', x: 270, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 20m', x: 790, y: 1500, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { flakes(s, lt, 20); const rd = s.P.roads; rd.visible = true; rd.position.set(-0.15, 0, -0.3);
      s.hero.scale.setScalar(0.55); const ph = lt - 0.75, u = heroAt(s, -0.7, 0, 0.1, 1.5); dig(s, u, theta(ph), ph < 0 ? 1.3 : 0);
      if (ph > 0 && ph < 1.0) { const l = s.P.lump; l.visible = true; l.scale.setScalar(0.1); l.position.copy(arc(V(-0.45, 0.75, 0.1), V(1.4, 0.06, 0.1), k(ph, 0, 0.85), 0.9)); }
      if (ph > 0.85) { const pl = s.P.pile; pl.visible = true; pl.position.set(1.4, 0, 0.1); pl.scale.set(0.16, 0.08, 0.14); }
      u.face(ph > 0.1 ? { lid: 0, brow: 0.6, look: [0.6, 0.3], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.7, look: [0.6, -0.2], mouth: 'flat' }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0, 0.2); dig(s, u, -0.7, 0);
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) the snow lands across the road at 50 km/h -> the friend is a snowman (cold-open payoff)
  { sc: 'st', say: ['hit'], pre: 0.12, pal: HOOK, show: [], hero2: true, hud: ['雪のかたまり', '時速50km'], hudColor: RED,
    cam: { p0: [-0.1, 1.9, 6.8], p1: [-0.1, 1.88, 6.5], l0: [0.0, 0.9, 0] },
    shake: [[2.2, 0.06, 0.5]], lines: [[2.2, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [1.9, 'whoosh_swing', -12], [2.0, 'whoosh_gust', -10], [2.2, 'impact_doon', -9], [3.0, 'comic_fall', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '雪が [時速50km]', y: 430, size: 76, border: RED, sub: '2kgで196J＝米袋5kgを4mから（試算）' }] : []; },
    tags(lt) { const t0 = 2.7; return lt > t0 ? [{ t: t0, text: '友だちが 雪だるま', x: 540, y: 1500, h: 110, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 2.2, text: 'ドサーッ!', x: 700, y: 820, rot: 8, color: YEL, size: 84, dur: 0.8 }],
    act(lt, s) { flakes(s, lt); const { u, hit } = coldOpen(lt, s, 2.0, 99);
      u.face(hit ? { lid: 0, brow: -1, browY: 1, look: [0.6, 0.2], mouth: 'o', open: 0.7 } : { lid: 0.2, brow: 0.7, look: [0, 0], mouth: 'flat' }); } },
  // 9) arms x10, back x1 -> the back screams
  { sc: 'st', say: ['koshi'], pre: 0.12, hold: 0.3, pal: ['#ff9f8f', '#fff0ec', '#ffd23a'], show: [], hud: ['腰', 'ふつうのまま'], hudColor: RED,
    cam: { p0: [0.15, 1.5, 5.2], p1: [0.15, 1.45, 4.9], l0: [0.05, 1.1, 0] }, shake: [[2.6, 0.03, 0.3]],
    sfx: [[0.3, 'text_pa', -10], [2.6, 'comic_shock2', -11], [3.4, 'text_pa', -11]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '腰の目安は 体重の[40%]', y: 430, size: 66, border: RED, sub: '60kgなら24kg（厚労省 腰痛予防対策指針）' }] : []; },
    tags(lt) { const t0 = 3.0; return lt > t0 ? [{ t: t0, text: '20kg×60回で 腰が悲鳴', x: 540, y: 1500, h: 100, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 2.6, text: 'ピキッ!', x: 300, y: 1100, rot: -8, color: YEL, size: 80, dur: 0.9 }],
    act(lt, s) { flakes(s, lt, 20); const u = heroAt(s, 0, 0, 0, 0.75), b = lt > 2.6 ? 1 : ease(k(lt, 0.4, 1.0));
      u.body.rotation.x = 0.45 * b; dig(s, u, -0.9 - 0.3 * b, 2.6);
      const mk = s.P.marks; mk.visible = lt > 2.6; mk.position.set(-0.45, 1.05, -0.25); mk.rotation.z = 0.4;
      u.face(lt > 2.6 ? { lid: 0.6, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.5 } : { lid: 0.2, brow: 0.4, look: [0.3, -0.3], mouth: 'flat' }); } },
  // 10) bad news: 100 houses every morning from 4 a.m.
  { sc: 'st', say: ['bad'], pre: 0.12, hold: 0.3, pal: ['#2b3768', '#3a4578', '#ff5a4f'], dim: 0.85, show: ['clock'], hero2: true, hud: ['悪いニュース', '毎朝4時'], hudColor: RED,
    cam: { p0: [0, 1.55, 5.4], p1: [0, 1.5, 5.1], l0: [0, 1.2, 0] },
    sfx: [[0.1, 'comic_stupid', -12], [0.4, 'text_pa', -10], [1.6, 'text_tin', -11], [2.9, 'comic_fall', -13]],
    cards(lt) { return lt > 0.4 ? [{ t: 0.4, text: '町内100軒＝[5時間]', y: 430, size: 74, border: RED, sub: '1軒3分。9時までなら4時から（試算）' }] : []; },
    tags(lt) { const t0 = 2.6; return lt > t0 ? [{ t: t0, text: '毎朝 4時から', x: 540, y: 1500, h: 110, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.6, text: 'ピンポーン♪', x: 760, y: 1050, rot: 8, color: '#ffffff', size: 66, dur: 1.0 }],
    act(lt, s) { flakes(s, lt, 25); const hs = s.P.houses; hs.visible = true; hs.position.set(0, 0, -2.2);
      const mn = s.P.moon; mn.visible = true; mn.position.set(1.6, 2.9, -2.4);
      const c = s.P.clock; if (c) { c.visible = true; c.position.set(-0.95, 2.5, -1.6); c.scale.setScalar(1.2); if (c.userData.hh) c.userData.hh.rotation.z = -Math.PI * 2 / 3; if (c.userData.mh) c.userData.mh.rotation.z = 0; }
      const v = h2At(s, 0.72, 0, 0.1, -0.4); v.arm('L', 1.4, 0.3, 0.4); v.arm('R', 0.3, 0.3, 0.2); v.hand('L', 'pa'); v.hand('R', 'pa');
      v.face({ lid: 0.3, brow: 0.6, look: [-0.6, 0], mouth: 'smile' });
      const u = heroAt(s, -0.6, 0, 0, 0.35); dig(s, u, -0.6, 0); u.head.rotation.z = 0.15;
      u.face(lt > 1.6 ? { lid: 0.7, brow: -1, browY: 1, look: [0, -0.2], mouth: 'o', open: 0.4 } : { lid: 0.85, brow: -0.4, look: [0, -0.3], mouth: 'flat' }); } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.5, 4.8], p1: [0.05, 1.5, 4.6], l0: [0.05, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1400, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1500, h: 68, bg: YEL }] : []; },
    act(lt, s) { flakes(s, lt); const u = heroAt(s, -0.05, 0, 0, 0.3); dig(s, u, -0.55, 0);
      u.face({ lid: 0.35, brow: 0.5, look: [0.1, 0.2], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['shovel', 'lump', 'lumps', 'chunks', 'pile', 'sman', 'road', 'roads', 'kama', 'rice', 'houses', 'flakes', 'marks', 'moon'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); for (const am of u.arms) am.hand.scale.setScalar(1); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = false; s.P[n].scale.setScalar(1); s.P[n].rotation.set(0, 0, 0); }
  s.hero.scale.setScalar(1); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも雪かきの力が', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['雪かき', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
