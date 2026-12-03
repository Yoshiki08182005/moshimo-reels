// ep83_hanakami2x (pop / arm A1 体の動作が倍々): もしも鼻をかむ勢いが毎日2倍になったら？
// 型は sp_geppu2x / ep82。台本・数字・小道具は自作。
// 前提（試算）: 鼻をかむときの鼻の中の圧 66mmHg、くしゃみ 4.6mmHg（Gwaltney ら 2000, Clin Infect Dis）→ 14.3倍
//   1日目の押す力 F = 2 × 圧 × 鼻の穴の面積 = 2 × 8,800Pa × 0.6cm² ≒ 1.06N ≒ 100g（みかん1個分）。勢い（圧・押す力）が毎日2倍。
//   n日目 = 2^(n-1)：5日目 16N=1.6kg / 8日目 128N=13kg / 11日目 1,024N=104kg（体重60kg超）/ 17日目 65,536N=6.7t（ゾウ1頭 約6t）
//   圧：5日目 66×16=1,056mmHg＝大気（760mmHg）の1.4倍
//   1回の鼻かみで鼻水が最大1mL副鼻腔へ押し込まれる（Gwaltney ら 2000）。風邪の日 1日20回かむ（仮定）
import { run, THREE, V, clamp, ease, canvasTex } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep83_hanakami2x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#7fd0c0', '#f4efe2', '#ff8a5a'];
const tex = (w, h, draw) => new THREE.MeshBasicMaterial({ map: canvasTex(w, h, draw), transparent: true });
function plate(w, h, pw, ph, draw) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), tex(pw, ph, draw)); }
const windows = (cols, rows, bg, win) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = win;
  const cw = W / cols, rh = H / rows; for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) c.fillRect(i * cw + cw * 0.2, r * rh + rh * 0.22, cw * 0.6, rh * 0.56); };

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // tissue in the hands
  reg('tissue', rbox(0.3, 0.17, 0.03, 0.012, M('#ffffff', 0.9)));
  // red nose
  reg('nose', sph(0.065, M('#ff4a3d', 0.4)));
  // tissue box
  { const g = G(); rbox(0.42, 0.16, 0.24, 0.03, '#8fd0ff', 0, 0.08, 0, g); rbox(0.2, 0.012, 0.08, 0.004, '#ffffff', 0, 0.165, 0, g);
    const t = rbox(0.14, 0.12, 0.01, 0.006, M('#ffffff', 0.9), 0, 0.22, 0, g); t.rotation.z = 0.2; reg('tbox', g); }
  // flying tissues (items)
  { const g = G(); g.userData.items = []; const wm = M('#ffffff', 0.95);
    for (let i = 0; i < 16; i++) g.userData.items.push(rbox(0.2, 0.15, 0.012, 0.008, wm, 0, 0, 0, g)); reg('tissues', g); }
  // kotatsu (low table + quilt)
  { const g = G(); rbox(1.25, 0.32, 0.95, 0.08, '#ff9d4d', 0, 0.16, 0, g); rbox(1.12, 0.05, 0.84, 0.02, '#d9a466', 0, 0.36, 0, g);
    for (let i = -2; i <= 2; i++) rbox(0.04, 0.3, 0.97, 0.02, '#ffcf8a', i * 0.24, 0.16, 0, g); reg('kotatsu', g); }
  reg('mikan', sph(0.09, M('#ff9a1f', 0.55), 0, 0, 0, null, 1, 0.85, 1));
  // crack on the back wall
  { const c = plate(1.4, 1.4, 280, 280, (x, W, H) => { x.strokeStyle = 'rgba(40,30,30,0.85)'; x.lineWidth = 9; x.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.3; let px = W / 2, py = H / 2; x.beginPath(); x.moveTo(px, py);
        for (let j = 0; j < 3; j++) { px += Math.cos(a + (j % 2 ? 0.35 : -0.3)) * 40; py += Math.sin(a + (j % 2 ? 0.35 : -0.3)) * 40; x.lineTo(px, py); } x.stroke(); } });
    c.position.set(0, 1.4, -2.38); reg('crack', c); }
  // mucus drop (light blue)
  reg('drop', sph(0.05, M('#9fe3ff', 0.2), 0, 0, 0, null, 1, 1.3, 1));
  // little house (diorama)
  { const g = G(); rbox(1.7, 1.5, 1.0, 0.04, '#fff3df', 0, 0.75, 0, g);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.75, 4), M('#d84f3f', 0.7)); roof.rotation.y = Math.PI / 4; roof.position.set(0, 1.87, 0); roof.scale.set(1, 1, 0.75); roof.castShadow = true; g.add(roof);
    const w1 = plate(1.2, 0.5, 240, 100, windows(3, 1, '#fff3df', '#8fd0ff')); w1.position.set(0, 0.95, 0.505); g.add(w1);
    rbox(0.36, 0.7, 0.04, 0.02, '#a86b3c', 0.55, 0.35, 0.51, g); reg('house', g); }
  // dust puffs (items)
  { const g = G(); g.userData.items = []; const dm = M('#e9dcc8', 1);
    for (let i = 0; i < 6; i++) g.userData.items.push(sph(0.16, dm, 0, 0, 0, g)); reg('dust', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0, sc = 1) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); s.hero.scale.setScalar(sc); return s.hero.userData; }
// point in front of the hero's face (local offsets in hero space, scaled)
function facePt(s, dx, dy, dz) { const h = s.hero; return V(dx, 1.44 + dy, dz).multiplyScalar(h.scale.x).applyEuler(h.rotation).add(h.position); }
function nose(s, on = true) { const n = s.P.nose; n.visible = on; n.position.copy(facePt(s, 0, -0.05, 0.4)); n.scale.setScalar(s.hero.scale.x * 0.065); }
// both hands hold a tissue on the nose
function blow(s, h, puff = 0) { const t = s.P.tissue; t.visible = true; t.position.copy(facePt(s, 0, -0.12 - 0.02 * puff, 0.45 + 0.05 * puff));
  t.rotation.copy(s.hero.rotation); t.rotation.x = -0.1; t.scale.setScalar(s.hero.scale.x * (1 + 0.15 * puff));
  h.reach('L', facePt(s, -0.12, -0.14, 0.46)); h.reach('R', facePt(s, 0.12, -0.14, 0.46)); h.hand('L', 'pa'); h.hand('R', 'pa'); }
// tissues burst toward the camera
function burst(s, lt, t0, o = V(0, 1.3, 0.6), spread = 1) { const g = s.P.tissues; if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((it, i) => { const e = k(lt, t0, t0 + 1.0 + (i % 4) * 0.12); const a = i * 2.39;
    it.visible = e < 1; it.position.set(o.x + Math.cos(a) * 2.2 * spread * e, o.y + Math.sin(a) * 1.4 * spread * e + 0.8 * e, o.z + 3.2 * e * (0.6 + (i % 3) * 0.2));
    it.rotation.set(e * (3 + i), e * 2, e * (i % 5)); }); }
// recoil: from z0 back to the wall
function recoil(lt, t0, t1, z0 = 0.2, z1 = -1.9) { const e = k(lt, t0, t1); return { z: z0 + (z1 - z0) * ease(e), y: 0.5 * Math.sin(Math.PI * e), hit: lt >= t1 }; }
function dust(s, lt, t0, x, z) { const g = s.P.dust; if (lt < t0) return; g.visible = true;
  g.userData.items.forEach((d, i) => { const e = k(lt, t0, t0 + 0.9); const a = i / 6 * Math.PI * 2; d.visible = e < 1; d.position.set(x + Math.cos(a) * 0.7 * e, 0.12 + 0.3 * e, z + Math.sin(a) * 0.4 * e); d.scale.setScalar(0.16 * (1 + e)); }); }

const plan = [
  // 0) cold open: one nose blow -> tissues & kotatsu blast toward us, he shoots back into the wall -> push in: red nose "…スッキリ♪"
  { sc: 'st', say: [], pre: 0, hold: 3.0, pal: HOOK, show: [],
    cam: { p0: [0.0, 1.75, 6.4], p1: [0.15, 1.5, 0.75], l0: [0.0, 1.15, -0.5], l1: [0.0, 1.38, -1.9], hold: 1.15, dur: 1.5 },
    shake: [[0.12, 0.08, 0.5], [0.75, 0.07, 0.4]], lines: [[0.12, 0.6]],
    sfx: [[0.1, 'whoosh_gust', -9], [0.14, 'impact_doon', -10], [0.3, 'collapse', -15], [0.75, 'impact_don', -9], [0.8, 'crack_rock', -13], [1.6, 'comic_pico', -12], [2.3, 'text_tin', -11]],
    stamps: [{ t: 0.1, text: 'ズビーーッ!!', x: 540, y: 1420, rot: -6, color: YEL, size: 92, dur: 0.9 },
      { t: 0.75, text: 'ドーン!', x: 820, y: 560, rot: 8, color: RED, size: 72, dur: 0.6 },
      { t: 2.1, text: '…スッキリ♪', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 64, dur: 0.9 }],
    act(lt, s) { const kt = s.P.kotatsu, tb = s.P.tbox, e = k(lt, 0.12, 0.9);
      kt.visible = true; kt.position.set(0, 0, 1.25 + 4.5 * e * e); kt.rotation.set(-1.2 * e, 0.4 * e, 0);
      tb.visible = e < 0.9; tb.position.set(0.35 + 1.5 * e, 0.38 + 3.2 * e, 1.25 + 3.5 * e); tb.rotation.set(e * 6, e * 4, e * 2);
      burst(s, lt, 0.12);
      if (lt < 0.12) { const h = heroAt(s, 0, 0, 0.2); blow(s, h, 0); h.face({ lid: 0.5, brow: 0.6, look: [0, 0], mouth: 'flat' }); return; }
      const r = recoil(lt, 0.12, 0.75); const h = heroAt(s, 0, r.hit ? 0 : r.y, r.z); nose(s);
      s.P.crack.visible = r.hit; if (r.hit) s.P.crack.scale.setScalar(ease(k(lt, 0.75, 0.9)));
      if (!r.hit) { h.arm('L', 2.2, 0.6, 0); h.arm('R', 2.2, 0.6, 0); h.hand('L', 'pa'); h.hand('R', 'pa'); h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0.2], mouth: 'o', open: 0.9 }); return; }
      const t = s.P.tissue; t.visible = true; t.position.copy(facePt(s, 0.1, 0.38, 0.05)); t.rotation.set(-0.9, 0, 0.4);
      h.arm('L', 0.4, 0.9, 0.3); h.arm('R', lt > 1.9 ? 2.4 : 0.4, lt > 1.9 ? 0.3 : 0.9, 0.3); h.hand('L', 'pa'); h.hand('R', lt > 1.9 ? 'choki' : 'pa');
      h.face(lt > 1.8 ? { lid: 0.6, brow: 0.4, look: [0, 0], mouth: 'smile' } : { lid: 0.1, brow: -0.6, look: [0.3, 0.2], mouth: 'o', open: 0.5 });
      h.head.rotation.z = 0.12 * ease(k(lt, 1.9, 2.3)); } },
  // 1) title
  { sc: 'st', say: ['hook'], pal: ['#9fb8ff', '#eef3ff', '#ffd23a'], show: [],
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.3, 0] },
    sfx: [[0.02, 'text_impact', -9], [2.4, 'comic_boyon', -12]],
    stamps: [{ t: 2.4, text: '毎日2倍!?', x: 790, y: 1100, rot: 8, color: RED, size: 70, dur: 1.0 }],
    act(lt, s) { const h = heroAt(s, -0.05, 0, 0.1, 0.15);
      if (lt < 2.3) { blow(s, h, 0.3 * Math.abs(Math.sin(lt * 4))); h.face({ lid: 0.6, brow: 0.4, look: [0.3, 0.2], mouth: 'flat' }); }
      else { nose(s); h.arm('L', 2.6, 0.5, 0); h.arm('R', 2.6, 0.5, 0); h.hand('L', 'pa'); h.hand('R', 'pa'); h.face({ lid: 0, brow: -0.8, browY: 1, look: [0.2, 0.3], mouth: 'o', open: 0.5 }); } } },
  // 2) fact: nose blow pressure = 14x a sneeze
  { sc: 'st', say: ['fact'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ffd23a'], show: [], hero2: true, hud: ['鼻の圧', '66mmHg'],
    cam: { p0: [0.0, 1.5, 5.4], p1: [0.0, 1.45, 5.0], l0: [0.0, 1.3, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.8, 'comic_pico', -13], [1.6, 'whoosh_gust', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'くしゃみの [14倍]', y: 450, size: 80, border: CY, sub: '鼻の中の圧 66 vs 4.6mmHg' }] : []; },
    note: 'Gwaltney ら 2000（Clin Infect Dis）',
    tags(lt) { const t0 = 1.0; return lt > t0 ? [{ t: t0, text: 'くしゃみ 4.6', x: 300, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.6, text: '鼻かみ 66', x: 780, y: 1500, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const w = s.hero2; w.position.set(-0.7, 0, 0); w.rotation.set(0, 0.3, 0); const u = w.userData;
      const sn = lt > 0.8 && lt < 1.3; u.body.rotation.x = sn ? 0.25 : 0; u.face(sn ? { lid: 1, brow: -0.5, look: [0, 0], mouth: 'o', open: 0.6 } : { lid: 0.3, brow: 0.3, look: [0.5, 0], mouth: 'smile' });
      u.arm('L', 0.3, 0.3, 0.3); u.arm('R', 0.3, 0.3, 0.3);
      const h = heroAt(s, 0.7, 0, 0, -0.3); blow(s, h, lt > 1.6 ? 0.6 * Math.abs(Math.sin(lt * 6)) : 0);
      h.face(lt > 1.6 ? { lid: 0.9, brow: 1, look: [0, 0], mouth: 'flat' } : { lid: 0.3, brow: 0.3, look: [-0.5, 0], mouth: 'flat' }); } },
  // 3) day 1: 100 g = one mikan
  { sc: 'st', say: ['d1'], pre: 0.12, pal: ['#ffcf6b', '#fff6e0', '#ff8a5a'], show: ['kotatsu'], hud: ['1日目', '100g'],
    cam: { p0: [0.1, 1.55, 5.2], p1: [0.1, 1.5, 4.8], l0: [0.1, 1.15, 0] },
    sfx: [[0.3, 'text_pa', -10], [1.1, 'whoosh_swing', -14], [1.4, 'comic_pico', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '押す力 [100グラム]', y: 450, size: 78, border: CY, sub: '66mmHg×鼻の穴0.6cm²×2（試算）' }] : []; },
    tags(lt) { const t0 = 1.6; return lt > t0 ? [{ t: t0, text: 'みかん1個分', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    act(lt, s) { const kt = s.P.kotatsu; kt.position.set(0, 0, 0.75); const m = s.P.mikan; m.visible = true; const r = k(lt, 1.1, 1.6);
      m.position.set(0.2, 0.47, 0.75 + 0.25 * ease(r)); m.rotation.x = 3 * r;
      const h = heroAt(s, 0, 0, -0.1); blow(s, h, lt > 1.1 && lt < 1.6 ? 0.5 : 0);
      h.face(lt > 1.6 ? { lid: 0.3, brow: 0.3, look: [0.3, -0.4], mouth: 'smile' } : { lid: 0.7, brow: 0.5, look: [0, 0], mouth: 'flat' }); } },
  // 4) day 5: 1.6 kg -> the tissue box flies off
  { sc: 'st', say: ['d5'], pre: 0.12, pal: ['#8fd8ff', '#eaf6ff', '#ffd23a'], show: ['kotatsu'], hud: ['5日目', '1.6kg'], hudColor: YEL,
    cam: { p0: [0.1, 1.55, 5.2], p1: [0.1, 1.5, 4.8], l0: [0.1, 1.15, 0] },
    lines: [[1.2, 0.5]],
    sfx: [[0.3, 'text_pa', -10], [1.2, 'whoosh_gust', -11], [1.4, 'whoosh_swing', -12], [2.4, 'comic_fall', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '5日目 [1.6キロ]', y: 450, size: 80, border: YEL, sub: '100グラム×2⁴（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'ティッシュ箱が飛ぶ', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.2, text: 'ズビッ!', x: 300, y: 1150, rot: -8, color: YEL, size: 66, dur: 0.8 }],
    act(lt, s) { const kt = s.P.kotatsu; kt.position.set(0, 0, 0.75); const tb = s.P.tbox; tb.visible = true; const e = k(lt, 1.2, 2.2);
      tb.position.set(0.3 + 2.4 * e, 0.38 + 2.0 * Math.sin(Math.PI * e * 0.8), 0.75 + 0.6 * e); tb.rotation.set(e * 5, e * 3, e * 4);
      burst(s, lt, 1.2, V(0, 1.3, 0.4), 0.45);
      const h = heroAt(s, 0, 0, -0.1); if (lt < 1.2) { blow(s, h, 0); h.face({ lid: 0.6, brow: 0.6, look: [0, 0], mouth: 'flat' }); }
      else { nose(s); h.arm('R', 1.4, 0.6, 0.2); h.hand('R', 'pa'); h.arm('L', 0.4, 0.5, 0.3); h.face({ lid: 0, brow: -0.6, browY: 1, look: [0.8, 0.3], mouth: 'o', open: 0.6 }); } } },
  // 5) day 8: 13 kg -> the kotatsu table slides
  { sc: 'st', say: ['d8'], pre: 0.12, pal: ['#c79bff', '#f4ecff', '#ffd23a'], show: ['kotatsu'], hud: ['8日目', '13kg'], hudColor: YEL,
    cam: { p0: [0.6, 1.6, 5.6], p1: [0.6, 1.55, 5.2], l0: [0.4, 1.1, 0.3] },
    lines: [[1.1, 0.6]], shake: [[1.1, 0.04, 0.4]],
    sfx: [[0.3, 'text_pa', -10], [1.1, 'whoosh_gust', -11], [1.2, 'whoosh_slide', -11], [2.2, 'comic_surprise', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '8日目 [13キロ]', y: 450, size: 80, border: YEL, sub: '100グラム×2⁷（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'こたつの机がずれる', x: 540, y: 1560, h: 100, bg: YEL }] : []; },
    stamps: [{ t: 1.1, text: 'ズズズッ', x: 800, y: 1250, rot: 6, color: RED, size: 62, dur: 1.0 }],
    act(lt, s) { const e = ease(k(lt, 1.1, 1.9)); const kt = s.P.kotatsu; kt.position.set(0.0 + 0.4 * e, 0, 0.75 + 1.3 * e); kt.rotation.y = -0.3 * e;
      burst(s, lt, 1.1, V(0, 1.3, 0.4), 0.6);
      const h = heroAt(s, 0, 0, -0.1); if (lt < 1.1) { blow(s, h, 0); h.face({ lid: 0.7, brow: 0.8, look: [0, 0], mouth: 'flat' }); }
      else { nose(s); h.body.rotation.x = -0.15; h.reach('R', V(0.6, 0.9, 0.9)); h.hand('R', 'pa'); h.arm('L', 0.5, 0.6, 0.3); h.face({ lid: 0, brow: -1, browY: 1, look: [0.4, -0.3], mouth: 'o', open: 0.8 }); } } },
  // 6) day 11: 100 kg -> he himself flies back into the wall (the cold-open scene, payoff)
  { sc: 'st', say: ['d11'], pre: 0.12, pal: HOOK, show: [], hud: ['11日目', '100kg'], hudColor: RED,
    cam: { p0: [0.0, 1.7, 6.0], p1: [0.0, 1.6, 5.4], l0: [0.0, 1.2, -0.8] },
    shake: [[0.62, 0.07, 0.5], [1.25, 0.06, 0.4]], lines: [[0.62, 0.6]],
    sfx: [[0.3, 'text_pa', -10], [0.6, 'whoosh_gust', -9], [1.25, 'impact_don', -9], [1.3, 'crack_rock', -13], [2.4, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '11日目 [100キロ]', y: 430, size: 78, border: RED, sub: '体重60kgより重い（試算）' }] : []; },
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: '自分がふっとぶ', x: 540, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 0.6, text: 'ズビーーッ!!', x: 540, y: 1400, rot: -6, color: YEL, size: 80, dur: 0.7 }, { t: 1.25, text: 'ドーン!', x: 820, y: 1100, rot: 8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { burst(s, lt, 0.62);
      if (lt < 0.62) { const h = heroAt(s, 0, 0, 0.3); blow(s, h, 0); h.face({ lid: 0.5, brow: 1, look: [0, 0], mouth: 'flat' }); return; }
      const r = recoil(lt, 0.62, 1.25, 0.3); const h = heroAt(s, 0, r.hit ? 0 : r.y, r.z); nose(s);
      s.P.crack.visible = r.hit; if (r.hit) s.P.crack.scale.setScalar(ease(k(lt, 1.25, 1.4)));
      h.arm('L', 2.2, 0.7, 0); h.arm('R', 2.2, 0.7, 0); h.hand('L', 'pa'); h.hand('R', 'pa');
      h.face(r.hit ? { lid: 0.6, brow: -1, browY: 1, look: [Math.sin(lt * 7) * 0.4, 0], mouth: 'o', open: 0.4 } : { lid: 0, brow: -1, browY: 1, look: [0, 0.2], mouth: 'o', open: 0.9 }); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 3.8], p1: [0, 1.4, 3.4], l0: [0, 1.3, 0] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const h = heroAt(s, 0, 0, 0); nose(s); h.arm('L', 1.2, 0.3, 1.5); h.arm('R', 1.2, 0.3, 1.5); h.hand('L', 'pa'); h.hand('R', 'pa');
      h.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) pressure 1.4 atm -> ears ring (real advice: one side at a time)
  { sc: 'st', say: ['ear'], pre: 0.12, pal: ['#ff9a5a', '#fff1e4', '#3f6fd8'], show: [], hud: ['5日目', '耳キーン'], hudColor: RED,
    cam: { p0: [0.0, 1.5, 4.6], p1: [0.0, 1.5, 4.2], l0: [0.0, 1.4, 0] },
    shake: [[1.6, 0.03, 1.2]],
    sfx: [[0.3, 'text_pa', -10], [1.6, 'zap_small', -16], [2.4, 'comic_shock2', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '鼻の中 [大気の1.4倍]', y: 430, size: 70, border: RED, sub: '66mmHg×16＝1,056mmHg（試算）' }] : []; },
    note: '耳鼻科：両方を強く同時にかまない',
    tags(lt) { const t0 = 2.3; return lt > t0 ? [{ t: t0, text: '片方ずつ、ゆっくり', x: 540, y: 1560, h: 96, bg: YEL }] : []; },
    stamps: [{ t: 1.6, text: 'キーン!!', x: 820, y: 1000, rot: 10, color: YEL, size: 70, dur: 1.4 }],
    act(lt, s) { const h = heroAt(s, 0, 0, 0); nose(s); const on = lt > 1.5;
      if (on) { h.reach('L', facePt(s, -0.45, 0, 0)); h.reach('R', facePt(s, 0.45, 0, 0)); h.hand('L', 'pa'); h.hand('R', 'pa'); h.head.rotation.z = Math.sin(lt * 20) * 0.04; }
      else { h.arm('L', 0.4, 0.4, 0.4); h.arm('R', 0.4, 0.4, 0.4); }
      h.face(on ? { lid: 0.95, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.5 } : { lid: 0.3, brow: 0.2, look: [0, 0.2], mouth: 'flat' }); } },
  // 9) mucus pushed back into the sinuses (1 mL per blow)
  { sc: 'st', say: ['sinus'], pre: 0.12, pal: ['#3f5fbf', '#dfe6ff', '#ffd23a'], show: [], hud: ['強くかむと', '逆流'], hudColor: RED,
    cam: { p0: [0.1, 1.5, 4.4], p1: [0.1, 1.5, 4.1], l0: [0.0, 1.4, 0] },
    sfx: [[0.3, 'text_pa', -10], [0.9, 'comic_boyon', -13], [1.9, 'comic_stupid', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1回で [1mL] 奥へ', y: 430, size: 78, border: RED, sub: '副鼻腔へ押しこまれる（実験）' }] : []; },
    note: 'Gwaltney ら 2000（Clin Infect Dis）',
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: '強くかむほど逆効果', x: 540, y: 1560, h: 96, bg: RED, fg: '#ffffff' }] : []; },
    act(lt, s) { const h = heroAt(s, 0, 0, 0, -0.1); nose(s); const d = s.P.drop; const e = k(lt, 0.8, 1.7);
      d.visible = e > 0 && e < 1; d.position.copy(facePt(s, 0.08 + 0.1 * e, -0.05 + 0.15 * e, 0.43 - 0.02 * e));
      h.reach('R', facePt(s, 0.3, -0.05, 0.3)); h.hand('R', 'pa'); h.arm('L', 0.3, 0.4, 0.3);
      h.face(lt > 1.6 ? { lid: 0.2, brow: -1, browY: 1, look: [0.5, 0.3], mouth: 'o', open: 0.5 } : { lid: 0.3, brow: 0, look: [0.4, 0.2], mouth: 'flat' }); } },
  // 10) cold days: 20 blows a day -> into the wall every time
  { sc: 'st', say: ['count'], pre: 0.12, pal: ['#35b0a0', '#e2f6f2', '#ff5a4f'], show: [], hud: ['風邪の日', '20回'], hudColor: RED,
    cam: { p0: [0.0, 1.6, 4.4], p1: [0.0, 1.55, 4.0], l0: [0.0, 1.3, -1.2] },
    shake: [[0.9, 0.05, 0.3], [1.8, 0.05, 0.3], [2.7, 0.05, 0.3]],
    sfx: [[0.3, 'text_pa', -10], [0.9, 'impact_don', -12], [1.8, 'impact_don', -12], [2.7, 'impact_don', -12], [3.0, 'comic_fall', -14]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '1日 [20回]', y: 430, size: 80, border: RED, sub: '風邪の日にかむ回数（仮定）' }] : []; },
    tags(lt) { const t0 = 0.9; if (lt < t0) return []; const n = Math.min(20, 1 + Math.floor((lt - t0) / 0.9) * 6 + (lt > 2.7 ? 1 : 0)); return [{ t: t0, text: `${n}回目`, x: 540, y: 1560, h: 104, bg: RED, fg: '#ffffff' }]; },
    stamps: [{ t: 0.9, text: 'ドン!', x: 800, y: 1150, rot: 8, color: RED, size: 60, dur: 0.5 }, { t: 1.8, text: 'ドン!', x: 280, y: 1150, rot: -8, color: RED, size: 60, dur: 0.5 }, { t: 2.7, text: 'ドーン!', x: 800, y: 1150, rot: 8, color: RED, size: 66, dur: 0.8 }],
    act(lt, s) { const ph = ((lt - 0.3) % 0.9 + 0.9) % 0.9; const fly = lt > 0.3 && ph < 0.6; const z = lt < 0.3 ? -0.6 : -0.6 - 1.3 * ease(Math.min(1, ph / 0.6));
      const h = heroAt(s, 0, 0, Math.max(-1.9, z)); nose(s); s.P.crack.visible = lt > 0.9;
      if (!fly) { blow(s, h, 0); h.face({ lid: 0.8, brow: -0.6, look: [0, 0], mouth: 'flat' }); }
      else { h.arm('L', 2.2, 0.7, 0); h.arm('R', 2.2, 0.7, 0); h.hand('L', 'pa'); h.hand('R', 'pa'); h.face({ lid: 0.3, brow: -1, browY: 1, look: [Math.sin(lt * 8) * 0.4, 0], mouth: 'o', open: 0.7 }); } } },
  // 11) day 17: 6.7 t -> the whole house slides back
  { sc: 'st', say: ['d17'], pre: 0.12, pal: ['#7fc8ff', '#bfe6a8', '#7fc8ff'], show: ['house'], hud: ['17日目', '6.7トン'], hudColor: RED,
    cam: { p0: [0.1, 1.7, 7.4], p1: [0.1, 1.65, 7.0], l0: [0.1, 1.1, 0] },
    lines: [[1.0, 0.8]], shake: [[1.0, 0.06, 0.8]],
    sfx: [[0.3, 'text_pa', -10], [1.0, 'whoosh_gust', -9], [1.1, 'quake', -12], [1.2, 'whoosh_slide', -11], [2.6, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '17日目 [6.7トン]', y: 430, size: 78, border: RED, sub: '100グラム×2¹⁶（試算）' }] : []; },
    tags(lt) { const t0 = 2.0; return lt > t0 ? [{ t: t0, text: 'ゾウ1頭分の力', x: 540, y: 1560, h: 104, bg: RED, fg: '#ffffff' }] : []; },
    stamps: [{ t: 1.0, text: 'ズビーーッ!!', x: 560, y: 1380, rot: -6, color: YEL, size: 76, dur: 0.8 }],
    act(lt, s) { const e = ease(k(lt, 1.0, 2.0)); const hs = s.P.house; hs.position.set(0.1 - 1.1 * e, 0, -0.6); hs.rotation.z = 0.04 * Math.sin(lt * 30) * (e > 0 && e < 1);
      dust(s, lt, 1.0, 0.1, -0.1); const h = heroAt(s, 1.2 - 1.1 * e, 0, 0.15, 0.6, 0.55);
      if (lt < 1.0) { blow(s, h, 0); h.face({ lid: 0.6, brow: 1, look: [0, 0], mouth: 'flat' }); }
      else { nose(s); h.arm('L', 2.4, 0.6, 0); h.arm('R', 2.4, 0.6, 0); h.hand('L', 'pa'); h.hand('R', 'pa'); h.face({ lid: 0, brow: -1, browY: 1, look: [0.3, 0.2], mouth: 'o', open: 0.9 }); } } },
  // 12) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: [],
    cam: { p0: [0.05, 1.45, 4.8], p1: [0.05, 1.45, 4.6], l0: [0, 1.3, 0] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: CY }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1460, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1560, h: 68, bg: YEL }] : []; },
    act(lt, s) { const h = heroAt(s, -0.05, 0.04 * Math.abs(Math.sin(lt * 3)), 0); nose(s); h.arm('R', 1.6, 0.5, 0.5); h.hand('R', 'choki');
      h.arm('L', 1.5, 0.6, 0.8); h.hand('L', 'pa'); h.face({ lid: 0.35, brow: 0.5, look: [0.3, 0.3], mouth: 'smile' }); h.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
// reset the per-character extras every frame
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); }
  s.hero.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも鼻をかむ勢いが', '毎日[2倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['鼻かみ', '×2/日'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
