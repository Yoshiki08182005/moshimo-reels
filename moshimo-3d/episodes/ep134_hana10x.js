// ep134_hana10x (pop / arm B 体の能力が一発で10倍): もしも鼻の良さが一発で10倍になったら？
// 型は sp_geppu2x / ep132。台本・数字・小道具は自作。
// 前提（試算）: 鼻の良さ＝においを感じる最小の濃さが 1/10 になる、と置く。
//   においセンサー（嗅細胞）: 人 約500万個（一般的な推定）×10＝5000万個
//   におい源からの濃さは距離に反比例（風のない拡散・点源の定常解 C∝1/r）→ 届く距離も10倍
//   カレー: ふつう10m（仮定）→ 10倍 100m / 100倍 1km
//   ガス: 都市ガスは空気中1/1000で臭いが分かるよう付臭（ガス事業法施行規則）→ 10倍の鼻なら1/10の濃さ（1/10000）で気づける
//   犬: 人の1000〜1万倍とも（諸説）→ 10倍の鼻でも 100〜1000倍の差
//   満員電車: ふつう1m以内の1.5人（仮定）→ 距離10倍で面積100倍＝150人（1両分）
//   ゆず湯: ゆず1個のにおいを10倍の濃さで感じる＝10個分
import { run, THREE, V, clamp, ease, lerp } from '../engine/core.js';
import { buildToyStage, M, sph, rbox, cyl, caps } from '../engine/kit6.js';
import { narrate } from './_common.js';

const voice = await (await fetch(new URL('./ep134_hana10x.voice.json', import.meta.url))).json();
const k = (t, a, b) => clamp((t - a) / (b - a));
const CY = '#35d0ff', RED = '#ff5a4f', YEL = '#ffd23a', GRN = '#5fd38a', ORG = '#ff8a3d', PUR = '#9b6bff', INK = 'rgba(24,26,32,0.9)';
let S;
const G = () => new THREE.Group();
const HOOK = ['#ffe58a', '#fffbe6', GRN];
const TM = (c, o = 0.6) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 1 });

function addProps(api) {
  const { scene, P } = api;
  const reg = (name, o) => { scene.add(o); o.userData.home = [o.position.clone(), o.rotation.clone(), o.scale.clone()]; P[name] = o; return o; };
  // smell trails (wavy chains of soft blobs)
  for (const [n, c] of [['trA', '#c9772a'], ['trB', PUR], ['trC', '#7ccf3a'], ['trD', '#ffc21a']]) { const g = G(); g.userData.items = [];
    const m = TM(c, 0.55); for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), m); g.add(b); g.userData.items.push(b); } reg(n, g); }
  // stink cloud
  { const g = G(); g.userData.items = []; const m = TM('#8fd14f', 0.5);
    for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), m); g.add(b); g.userData.items.push(b); } reg('stink', g); }
  // sock (held at the cuff: origin = cuff top)
  { const g = G(); rbox(0.16, 0.34, 0.08, 0.05, '#ffffff', 0, -0.17, 0, g); rbox(0.16, 0.07, 0.085, 0.03, '#e8463c', 0, -0.03, 0, g);
    rbox(0.26, 0.13, 0.09, 0.06, '#ffffff', 0.06, -0.33, 0, g); sph(0.05, '#c8c8a0', 0.14, -0.35, 0.03, g, 1, 0.8, 0.7); reg('sock', g); }
  // curry pot with steam
  { const g = G(); cyl(0.26, 0.23, 0.3, '#c0c6cf', 0, 0.15, 0, g); cyl(0.245, 0.245, 0.01, '#c9772a', 0, 0.3, 0, g);
    for (const x of [-0.3, 0.3]) rbox(0.1, 0.04, 0.05, 0.02, '#2c3b6b', x, 0.26, 0, g);
    g.userData.steam = [0, 1, 2].map(i => sph(0.05, TM('#ffffff', 0.7), (i - 1) * 0.08, 0.4, 0, g)); reg('curry', g); }
  // gas stove (counter-height cabinet + burner)
  { const g = G(); rbox(0.8, 0.86, 0.55, 0.05, '#d9dde3', 0, 0.43, 0, g); rbox(0.82, 0.05, 0.57, 0.02, '#3a3f4a', 0, 0.885, 0, g);
    for (const x of [-0.2, 0.2]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 8, 20), M('#15171c')); t.rotation.x = Math.PI / 2; t.position.set(x, 0.92, 0); g.add(t); }
    for (const x of [-0.25, 0, 0.25]) { const d = cyl(0.035, 0.035, 0.03, '#ffffff', x, 0.72, 0.28, g); d.rotation.x = Math.PI / 2; } reg('stove', g); }
  // dog (original low-poly, faces +x)
  { const g = G(); const c = '#e0a868', d = '#9a6a3a';
    const b = caps(0.17, 0.42, c, 0, 0.45, 0, g); b.rotation.z = Math.PI / 2;
    for (const [x, z] of [[-0.2, -0.09], [-0.2, 0.09], [0.2, -0.09], [0.2, 0.09]]) cyl(0.05, 0.05, 0.32, c, x, 0.17, z, g);
    const hd = G(); hd.position.set(0.36, 0.72, 0); g.add(hd); g.userData.head = hd;
    sph(0.19, c, 0, 0, 0, hd); sph(0.1, '#f3d2a8', 0.17, -0.05, 0, hd, 1.1, 0.8, 0.9); sph(0.045, '#15171c', 0.27, -0.02, 0, hd);
    for (const z of [-0.08, 0.08]) { sph(0.03, '#15171c', 0.15, 0.06, z, hd); sph(0.09, d, -0.02, 0.1, z * 2.1, hd, 0.5, 1.2, 0.35); }
    const tl = caps(0.035, 0.2, c, -0.36, 0.62, 0, g); tl.rotation.z = 0.7; g.userData.tail = tl; reg('dog', g); }
  // row of houses (for 1 km)
  { const g = G(); const cols = ['#ff7a6b', '#5aa9ff', '#7bd88f', '#c79bff', '#ffc533', '#ff9a5a'];
    for (let i = 0; i < 6; i++) { const h = G(); rbox(0.6, 0.5, 0.5, 0.04, '#fff6e6', 0, 0.25, 0, h); const r = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.32, 4), M(cols[i])); r.rotation.y = Math.PI / 4; r.position.y = 0.66; r.castShadow = true; h.add(r);
      rbox(0.14, 0.14, 0.02, 0.02, '#9fd4ff', 0.12, 0.3, 0.26, h); h.position.set(-1.9 + i * 0.25, 0, -1.2 - i * 1.1); g.add(h); } reg('houses', g); }
  // bathtub with floating yuzu + hand-held yuzu
  { const g = G(); rbox(1.2, 0.5, 0.62, 0.08, '#ffffff', 0, 0.25, 0, g); rbox(1.06, 0.02, 0.5, 0.01, '#8fd3ff', 0, 0.48, 0, g);
    for (let i = 0; i < 5; i++) sph(0.07, '#ffcf1a', -0.36 + i * 0.18, 0.5, (i % 2 ? 0.1 : -0.1), g); reg('tub', g); }
  { const g = G(); sph(0.09, '#ffcf1a', 0, 0, 0, g); sph(0.035, '#4caf50', 0.0, 0.09, 0, g, 1.4, 0.5, 0.8); reg('yuzu', g); }
}

function heroAt(s, x = 0, y = 0, z = 0, ry = 0) { s.hero.visible = true; s.hero.position.set(x, y, z); s.hero.rotation.set(0, ry, 0); return s.hero.userData; }
function h2At(s, x = 0, y = 0, z = 0, ry = 0) { const w = s.hero2; w.visible = true; w.position.set(x, y, z); w.rotation.set(0, ry, 0); return w.userData; }
// world position of the character's nose
function noseOf(w) { w.updateMatrixWorld(true); return w.userData.head.localToWorld(V(0, -0.07, 0.45)); }
// wavy smell trail from a to b (flows toward b)
function trail(s, n, a, b, lt, amt = 1, wav = 0.14, r = 0.07) { const g = s.P[n]; g.visible = amt > 0.02; g.position.set(0, 0, 0);
  g.userData.items.forEach((o, i) => { const f = ((i / 14) + lt * 0.55) % 1; const p = a.clone().lerp(b, f);
    p.y += wav * Math.sin(f * 9 + lt * 3); p.x += wav * 0.5 * Math.cos(f * 7 + lt * 2);
    o.position.copy(p); o.scale.setScalar(Math.max(0.001, amt * r * (0.5 + Math.sin(f * Math.PI)) * (1 - 0.4 * f))); }); }
function sniff(u, lt) { u.head.rotation.x = -0.15 + 0.05 * Math.sin(lt * 18); u.head.position.y = 1.44 + 0.01 * Math.sin(lt * 18); }
function pinchNose(s, u) { const n = noseOf(s.hero); u.reach('R', n.clone().add(V(0.02, -0.06, 0.06))); u.hand('R', 'choki'); }

// cold open / socks payoff: friend waves a sock -> green cloud -> hero blown back -> pinches nose
const coldOpen = (ph, s) => {
  const v = h2At(s, 0.72, 0, 0.6, -0.5); s.hero2.updateMatrixWorld(true);
  const sp = s.hero2.localToWorld(V(-0.3, 1.35 + 0.06 * Math.sin(ph * 14), 0.35)); const sk = s.P.sock; sk.visible = true; sk.position.copy(sp); sk.rotation.set(0, 0.5, 0.25 * Math.sin(ph * 14));
  v.reach('R', sp); v.hand('R', 'gu'); v.arm('L', 0.4, 0.5, 0.3); v.hand('L', 'pa');
  v.face(ph < 1.3 ? { lid: 0.35, brow: 0.5, look: [-0.5, 0], mouth: 'smile' } : { lid: 0, brow: -1, browY: 1, look: [-0.6, 0], mouth: 'o', open: 0.6 });
  // blown back
  const f = ease(k(ph, 0.25, 0.95)); const air = Math.sin(k(ph, 0.25, 0.95) * Math.PI);
  const u = heroAt(s, lerp(-0.2, -0.6, f), 0.4 * air, lerp(0.75, 0.6, f), 0.25);
  s.hero.rotation.z = 0.45 * air; s.hero.rotation.x = -0.25 * air;
  if (ph > 1.0) { const w = Math.exp(-(ph - 1.0) * 4); s.hero.rotation.z = 0.15 * w * Math.sin((ph - 1.0) * 14); }
  // cloud bursts from the sock toward the hero
  const cl = s.P.stink; cl.visible = ph > 0.03 && ph < 1.5; cl.position.set(0, 0, 0); const nz = noseOf(s.hero);
  cl.userData.items.forEach((o, i) => { const t = clamp((ph - 0.03 - i * 0.025) / 0.5); const p = sp.clone().lerp(nz.clone().add(V(0.3, -0.15, -0.3)), Math.min(1, t * 1.1));
    p.y += 0.25 * Math.sin(i * 2.3) * t; p.z += 0.2 * Math.cos(i * 1.7) * t; o.position.copy(p);
    o.scale.setScalar(Math.max(0.001, (0.08 + 0.12 * t) * (1 - k(ph, 0.9, 1.5)))); });
  if (ph < 0.25) { u.arm('L', 0.4, 0.6, 0.2); u.arm('R', 0.4, 0.6, 0.2); u.hand('L', 'pa'); u.hand('R', 'pa'); sniff(u, ph); u.face({ lid: 0.6, brow: 0.3, look: [0.5, 0], mouth: 'smile' }); }
  else if (ph < 1.3) { u.arm('L', 2.4, 0.9, 0.4); u.arm('R', 2.4, 0.9, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa'); u.face({ lid: 0, brow: -1, browY: 1, look: [0.4, 0.3], mouth: 'o', open: 1 }); }
  else { pinchNose(s, u); u.arm('L', 0.5, 0.7, 0.3); u.hand('L', 'pa'); u.face({ lid: 0.55, brow: -1, browY: 0.8, look: [0, 0], mouth: 'flat' }); u.head.rotation.z = -0.12; }
  return u;
};
const W0 = [0.05, 1.7, 6.2], WL = [0.05, 1.2, 0.5];

const plan = [
  // 0) cold open (flash-forward of #9, socks)
  { sc: 'st', say: [], pre: 0, hold: 3.1, pal: HOOK, show: ['sock', 'stink'], hero2: true,
    cam: { p0: W0, p1: [-0.6, 1.45, 3.9], l0: WL, l1: [-0.6, 1.38, 0.6], hold: 1.6, dur: 2.0 },
    shake: [[0.2, 0.06, 0.6], [0.95, 0.06, 0.35]], lines: [[0.15, 0.95]],
    sfx: [[0.02, 'comic_boyon', -10], [0.15, 'text_impact', -9], [0.3, 'whoosh_gust', -10], [0.95, 'impact_don', -10], [1.05, 'comic_surprise', -11], [2.2, 'comic_stupid', -12]],
    stamps: [{ t: 0.12, text: 'モワァァ〜!!', x: 560, y: 1250, rot: -8, color: GRN, size: 104, dur: 0.9 },
      { t: 0.95, text: 'ドテッ!!', x: 300, y: 420, rot: -8, color: '#ffffff', size: 80, dur: 0.6 },
      { t: 2.1, text: '…はな、まがる', x: 560, y: 1430, rot: -5, color: '#ffffff', size: 62, dur: 1.0 }],
    act(lt, s) { coldOpen(lt, s); } },
  // 1) title: sniffing a nice smell
  { sc: 'st', say: ['hook'], pal: ['#ffd0e0', '#fff1f6', ORG], show: ['trD', 'yuzu'],
    cam: { p0: [0.1, 1.5, 4.9], p1: [0.1, 1.45, 4.6], l0: [0.1, 1.25, 0.9] },
    sfx: [[0.02, 'text_impact', -9], [0.6, 'text_touch', -14], [1.0, 'text_touch', -14], [2.2, 'sparkle', -13]],
    stamps: [{ t: 2.3, text: 'クンクン', x: 790, y: 1150, rot: 8, color: ORG, size: 76, dur: 1.0 }],
    act(lt, s) { const u = heroAt(s, 0, 0, 0.95, 0.15); const yz = s.P.yuzu; yz.position.set(-0.85, 1.25 + 0.05 * Math.sin(lt * 2), 0.6);
      trail(s, 'trD', yz.position.clone(), noseOf(s.hero), lt, ease(k(lt, 1.6, 2.2)));
      u.arm('L', 0.5, 0.6, 0.3); u.arm('R', 0.5, 0.6, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      if (lt > 2.0) { sniff(u, lt); u.face({ lid: 0.7, brow: 0.3, look: [-0.4, 0.1], mouth: 'smile' }); } else u.face({ lid: 0.3, brow: 0.2, look: [0, 0], mouth: 'flat' }); } },
  // 2) 50M sensors
  { sc: 'st', say: ['cells'], pre: 0.12, pal: ['#c9b8ff', '#f3efff', PUR], show: ['trA', 'trB', 'trD'], hud: ['センサー', '5000万個'], hudColor: YEL,
    cam: { p0: [0.1, 1.5, 4.6], p1: [0.1, 1.45, 4.3], l0: [0.1, 1.3, 0.8] },
    sfx: [[0.3, 'text_pa', -10], [1.2, 'sparkle', -13], [2.4, 'comic_jajean', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'センサー[5000万個]', y: 440, size: 80, border: PUR, sub: '人の嗅細胞 約500万個×10（試算）' }] : []; },
    tags(lt) { const t0 = 1.8; return lt > t0 ? [{ t: t0, text: 'ふつう 500万', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 5000万', x: 790, y: 1500, h: 100, bg: PUR, fg: '#ffffff' }] : []; },
    act(lt, s) { const u = heroAt(s, 0.05, 0, 0.9, 0); const n = noseOf(s.hero);
      trail(s, 'trA', V(-1.6, 0.6, 0.4), n, lt, ease(k(lt, 0.4, 1.0)), 0.18); trail(s, 'trB', V(1.6, 2.3, 0.2), n, lt + 0.3, ease(k(lt, 0.8, 1.4)), 0.18); trail(s, 'trD', V(1.7, 0.5, 0.6), n, lt + 0.6, ease(k(lt, 1.2, 1.8)), 0.18);
      sniff(u, lt); u.arm('L', 2.6, 0.6, 0.4); u.arm('R', 2.6, 0.6, 0.4); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.1, brow: 0.6, look: [0, 0.2], mouth: 'o', open: 0.5 }); } },
  // 3) curry 10 m -> 100 m
  { sc: 'st', say: ['curry'], pre: 0.12, pal: ['#ffd98a', '#fff8e6', ORG], show: ['curry', 'trA', 'houses'], hud: ['カレー', '100m先'], hudColor: YEL,
    cam: { p0: [0.3, 1.7, 5.6], p1: [0.3, 1.65, 5.3], l0: [0.0, 1.2, 0.0] },
    sfx: [[0.3, 'text_pa', -10], [1.4, 'whoosh_slide', -14], [2.9, 'comic_jajean', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: 'カレーが[100m]先', y: 440, size: 84, border: ORG, sub: 'ふつう10m（仮定）×10' }] : []; },
    note: 'においの濃さ∝1/距離と仮定（試算）',
    tags(lt) { const t0 = this.lt.curry + 2.2; return lt > t0 ? [{ t: t0, text: 'ふつう 10m', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: 'あなた 100m', x: 790, y: 1500, h: 100, bg: ORG }] : []; },
    act(lt, s) { const c = s.P.curry; c.position.set(-0.9, 0.0, -2.2); c.scale.setScalar(1.6); c.userData.steam.forEach((m, i) => { m.position.y = 0.4 + ((lt * 0.4 + i * 0.33) % 1) * 0.4; });
      const u = heroAt(s, 0.45, 0, 0.9, -0.35); trail(s, 'trA', V(-0.9, 0.8, -2.2), noseOf(s.hero), lt, ease(k(lt, 0.3, 1.2)), 0.2, 0.09);
      sniff(u, lt); u.arm('R', 1.6, 0.3, 0.6); u.hand('R', 'pa'); u.arm('L', 0.5, 0.6, 0.3); u.hand('L', 'pa');
      u.face(lt > 1.3 ? { lid: 0.6, brow: 0.4, look: [-0.6, 0.1], mouth: 'o', open: 0.5 } : { lid: 0.3, brow: 0.2, look: [-0.6, 0], mouth: 'flat' }); } },
  // 4) gas leak noticed at 1/10
  { sc: 'st', say: ['gas'], pre: 0.12, pal: ['#a8d8ff', '#eef6ff', '#2f6bd8'], show: ['stove', 'trB'], hud: ['ガス漏れ', '1/10で'], hudColor: YEL,
    cam: { p0: [0.1, 1.6, 5.2], p1: [0.1, 1.55, 4.9], l0: [0.1, 1.2, 0.5] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_pico', -12], [1.6, 'comic_surprise', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[1/10]のうすさで気づく', y: 440, size: 74, border: '#2f6bd8', sub: '感じる最小の濃さが1/10（試算）' }] : []; },
    note: '都市ガスは1/1000で臭う決まり（ガス事業法）',
    stamps: [{ t: 1.0, text: 'ハッ!', x: 760, y: 900, rot: 8, color: '#2f6bd8', size: 90, dur: 0.9 }],
    act(lt, s) { const st = s.P.stove; st.position.set(-0.75, 0, 0.1); const u = heroAt(s, 0.55, 0, 0.85, -0.35);
      trail(s, 'trB', V(-0.55, 0.95, 0.1), noseOf(s.hero), lt, 0.6 + 0.2 * Math.sin(lt * 3), 0.1, 0.05);
      if (lt < 0.9) { sniff(u, lt); u.arm('L', 0.4, 0.6, 0.3); u.arm('R', 0.4, 0.6, 0.3); u.face({ lid: 0.5, brow: 0, look: [-0.5, 0], mouth: 'flat' }); }
      else { u.reach('R', V(-0.3, 1.0, 0.45)); u.hand('R', 'choki'); u.arm('L', 1.2, 0.6, 1.4); u.hand('L', 'pa'); u.face({ lid: 0, brow: -0.8, browY: 0.9, look: [-0.6, -0.1], mouth: 'o', open: 0.7 }); } } },
  // 5) dog is still 100x better
  { sc: 'st', say: ['dog'], pre: 0.12, pal: ['#b8f0c8', '#f0fff4', GRN], show: ['dog'], hud: ['犬には', '100倍負け'], hudColor: YEL,
    cam: { p0: [0.1, 1.5, 4.8], p1: [0.1, 1.45, 4.5], l0: [0.1, 1.1, 0.6] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'comic_tsukkomi', -12], [2.0, 'comic_fall', -13]],
    note: '犬は人の1000〜1万倍とも（諸説）',
    tags(lt) { const t0 = 0.6; return lt > t0 ? [{ t: t0, text: 'あなた 10倍', x: 290, y: 1500, h: 84, bg: '#ffffff' }, { t: t0 + 0.3, text: '犬 1000倍〜', x: 790, y: 1500, h: 104, bg: GRN }] : []; },
    act(lt, s) { const d = s.P.dog; d.position.set(0.55, 0, 0.75); d.rotation.y = -2.0; d.userData.tail.rotation.z = 0.7 + 0.35 * Math.sin(lt * 16); d.userData.head.rotation.z = 0.15 + 0.05 * Math.sin(lt * 18);
      const u = heroAt(s, -0.42, 0, 0.8, 0.35); u.arm('L', 0.5, 0.6, 0.3); u.hand('L', 'pa');
      if (lt < 1.0) { sniff(u, lt); u.arm('R', 2.6, 0.4, 0.3); u.hand('R', 'choki'); u.face({ lid: 0.45, brow: 0.6, look: [0.4, 0], mouth: 'smile' }); }
      else { u.arm('R', 0.6, 0.6, 0.3); u.hand('R', 'pa'); u.body.rotation.x = 0.25; u.face({ lid: 0.6, brow: -1, browY: 0.6, look: [0.5, -0.2], mouth: 'flat' }); } } },
  // 6) x100: 1 km, the whole town's dinners
  { sc: 'st', say: ['x100'], pre: 0.12, pal: ['#ffb38a', '#fff0e6', RED], show: ['houses', 'trA', 'trB', 'trC', 'trD'], hud: ['鼻', '×100'], hudColor: RED,
    cam: { p0: [0.3, 1.9, 6.2], p1: [0.3, 1.85, 5.8], l0: [-0.1, 1.1, -0.6] }, lines: [[0.3, 1.2]],
    sfx: [[0.3, 'whoosh_gust', -11], [0.45, 'text_pa', -11], [1.6, 'comic_eat', -12], [2.6, 'comic_jajean', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[1km]先の晩ごはん', y: 440, size: 80, border: RED, sub: 'ふつう10m（仮定）×100' }] : []; },
    act(lt, s) { const u = heroAt(s, 0.4, 0, 1.0, -0.3); const n = noseOf(s.hero); const hs = s.P.houses.children;
      ['trA', 'trB', 'trC', 'trD'].forEach((t, i) => { const h = hs[1 + i]; trail(s, t, h.position.clone().add(V(0, 0.8, 0)), n, lt + i * 0.25, ease(k(lt, 0.3 + i * 0.25, 0.8 + i * 0.25)), 0.22, 0.09); });
      sniff(u, lt); u.arm('L', 2.7, 0.6, 0.3); u.arm('R', 2.7, 0.6, 0.3); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0.7, brow: 0.4, look: [-0.5, 0.2], mouth: 'o', open: 0.6 }); u.body.position.y = 0.05 * Math.abs(Math.sin(lt * 4)); } },
  // 7) twist
  { sc: 'st', say: ['but'], pal: ['#1b2140', '#2a3156', RED], dim: 0.8, show: [], hud: ['でも…', '落とし穴'], hudColor: RED,
    cam: { p0: [0, 1.45, 4.6], p1: [0, 1.4, 4.2], l0: [0, 1.3, 0.95] }, shake: [[0.0, 0.05, 0.5]], lines: [[0.0, 0.5]],
    sfx: [[0.0, 'impact_don', -7], [0.05, 'tension_anxiety', -14, 1.6]],
    act(lt, s) { const u = heroAt(s, 0, 0, 0.95); u.arm('L', 1.2, 0.5, 1.0); u.arm('R', 1.2, 0.5, 1.0); u.hand('L', 'pa'); u.hand('R', 'pa');
      u.face({ lid: 0, brow: -1, browY: 1, look: [0, 0], mouth: 'o', open: 0.9 }); } },
  // 8) crowded train: 150 people's smells
  { sc: 'st', say: ['train'], pre: 0.12, pal: ['#c9d3e0', '#eef2f7', PUR], show: ['train', 'crowd', 'trA', 'trB', 'trC', 'trD'], hud: ['におい', '150人分'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.2], p1: [0.1, 1.55, 4.9], l0: [0.1, 1.25, 0.3] },
    sfx: [[0.0, 'train_door', -14], [0.3, 'text_pa', -10], [1.4, 'comic_shock2', -12], [2.6, 'comic_fall', -13]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[150人分]のにおい', y: 440, size: 82, border: PUR, sub: '1m以内1.5人（仮定）×面積100倍' }] : []; },
    act(lt, s) { const u = heroAt(s, 0.0, 0, 1.0, 0); const n = noseOf(s.hero);
      [[-1.2, 1.1, -0.5], [1.2, 1.1, -0.5], [-0.6, 1.2, -1.2], [0.7, 1.2, -1.3]].forEach((p, i) => trail(s, ['trA', 'trB', 'trC', 'trD'][i], V(...p), n, lt + i * 0.2, ease(k(lt, 0.3 + i * 0.2, 0.8 + i * 0.2)), 0.12, 0.06));
      u.arm('L', 1.0, 0.2, 1.8); u.arm('R', 1.0, 0.2, 1.8); u.hand('L', 'pa'); u.hand('R', 'pa'); s.hero.position.x += 0.02 * Math.sin(lt * 9);
      u.face(lt > 1.3 ? { lid: 0.55, brow: -1, browY: 0.8, look: [0, 0], mouth: 'o', open: 0.4 } : { lid: 0.2, brow: -0.4, look: [0.3, 0], mouth: 'flat' }); u.head.rotation.z = 0.1 * Math.sin(lt * 3); } },
  // 9) socks x10 (cold-open payoff)
  { sc: 'st', say: ['socks'], pre: 0.12, pal: HOOK, show: ['sock', 'stink'], hero2: true, hud: ['くつした', '10倍の濃さ'], hudColor: RED,
    cam: { p0: W0, p1: [0, 1.65, 5.7], l0: WL }, shake: [[0.45, 0.05, 0.5]], lines: [[0.4, 1.2]],
    sfx: [[0.3, 'comic_boyon', -11], [0.5, 'whoosh_gust', -11], [1.25, 'impact_don', -12], [2.3, 'comic_stupid', -12]],
    cards(lt) { return lt > 0.3 ? [{ t: 0.3, text: '[10倍]の濃さで直撃', y: 440, size: 78, border: RED, sub: '感じる濃さ×10（試算）' }] : []; },
    act(lt, s) { coldOpen(lt - 0.3, s); } },
  // 10) good news / bad news
  { sc: 'st', say: ['good', 'bad'], pre: 0.12, pal: ['#d7f5b0', '#f5fdeb', GRN], show: ['tub', 'yuzu', 'trD', 'curry', 'trA'], hud: ['いい／悪い', 'ニュース'], hudColor: RED,
    cam: { p0: [0.1, 1.6, 5.2], p1: [0.1, 1.55, 4.9], l0: [0.1, 1.2, 0.6] },
    sfx: [[0.3, 'text_pa', -10], [1.0, 'sparkle', -13], [1.2, 'whoosh_switch2', -12]],
    stamps() { const b = this.lt.bad + 1.5; return [{ t: 1.5, text: 'いい香り♪', x: 760, y: 900, rot: 6, color: GRN, size: 64, dur: 1.0 }, { t: b, text: 'ぐぅ〜', x: 720, y: 860, rot: -8, color: ORG, size: 96, dur: 1.2 }]; },
    tags(lt) { const b = this.lt.bad; return lt < b ? (lt > 0.2 ? [{ t: 0.2, text: 'いいニュース', x: 540, y: 1500, h: 96, bg: GRN }] : []) : [{ t: b, text: '悪いニュース', x: 540, y: 1500, h: 96, bg: RED, fg: '#ffffff' }]; },
    act(lt, s) { const b = this.lt?.bad ?? 2.9, bad = lt > b; ['tub', 'yuzu', 'trD', 'curry', 'trA'].forEach(n => s.P[n].visible = false);
      if (!bad) { const tb = s.P.tub; tb.visible = true; tb.position.set(-0.7, 0, 0.3); const u = heroAt(s, 0.35, 0, 0.9, -0.3);
        const hp = s.hero.localToWorld(V(-0.25, 1.3, 0.45)); s.P.yuzu.visible = true; s.P.yuzu.position.copy(hp); u.reach('R', hp); u.hand('R', 'gu');
        trail(s, 'trD', V(-0.7, 0.6, 0.3), noseOf(s.hero), lt, ease(k(lt, 0.4, 1.0)), 0.12, 0.06);
        u.arm('L', 0.5, 0.6, 0.3); u.hand('L', 'pa'); sniff(u, lt); u.face({ lid: 0.8, brow: 0.3, look: [-0.3, 0.1], mouth: 'smile' }); }
      else { const c = s.P.curry; c.visible = true; c.position.set(-1.6, 0, -3.5); c.userData.steam.forEach((m, i) => { m.position.y = 0.4 + ((lt * 0.4 + i * 0.33) % 1) * 0.4; });
        const u = heroAt(s, 0.3, 0, 0.9, -0.2); trail(s, 'trA', V(-1.6, 0.7, -3.5), noseOf(s.hero), lt, 1, 0.2, 0.08);
        s.hero.updateMatrixWorld(true); const bel = s.hero.localToWorld(V(0, 0.7, 0.3)); u.reach('L', bel.clone().add(V(-0.1, 0, 0))); u.reach('R', bel.clone().add(V(0.1, 0, 0))); u.hand('L', 'pa'); u.hand('R', 'pa');
        u.body.rotation.x = 0.15; u.face({ lid: 0.5, brow: -1, browY: 0.8, look: [-0.5, 0], mouth: 'o', open: 0.3 }); } } },
  // 11) question + follow
  { sc: 'st', say: ['cta'], pre: 0.12, pal: HOOK, show: ['yuzu'],
    cam: { p0: [0.05, 1.5, 5.0], p1: [0.05, 1.5, 4.8], l0: [0.05, 1.3, 0.95] },
    sfx: [[0.0, 'question', -11], [1.25, 'text_pa', -11], [1.45, 'text_pa', -11], [2.3, 'end_kira', -11]],
    tags(lt) { const t0 = this.lt.cta + 1.0; return lt > t0 ? [{ t: t0, text: 'ほしい', x: 310, y: 1130, h: 104, bg: GRN }, { t: t0 + 0.2, text: 'いらない', x: 770, y: 1130, h: 104, bg: '#ffffff' },
      { t: t0 + 0.8, text: 'コメントで教えて', x: 540, y: 1400, h: 70, bg: INK, fg: '#ffffff' }, { t: t0 + 1.2, text: '明日も試算するよ', x: 540, y: 1500, h: 68, bg: YEL }] : []; },
    act(lt, s) { const u = heroAt(s, -0.05, 0, 0.95, 0.3); s.hero.updateMatrixWorld(true); const hp = s.hero.localToWorld(V(0.3, 1.25, 0.4)); s.P.yuzu.position.copy(hp); u.reach('L', hp); u.hand('L', 'gu');
      u.arm('R', 2.7, 0.4, 0.4); u.hand('R', 'choki'); u.face({ lid: 0.35, brow: 0.5, look: [0.1, 0.2], mouth: 'smile' }); u.head.rotation.z = Math.sin(lt * 1.6) * 0.08; } },
];
const PROPS = ['trA', 'trB', 'trC', 'trD', 'stink', 'sock', 'curry', 'stove', 'dog', 'houses', 'tub', 'yuzu', 'train', 'crowd'];
for (const sh of plan) { const a = sh.act; sh.act = function (lt, s, ...r) {
  for (const w of [s.hero, s.hero2]) { const u = w.userData; u.body.scale.set(1, 1, 1); u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.scale.set(1, 1, 1); u.head.rotation.set(0, 0, 0); u.head.position.y = 1.44; for (const am of u.arms) am.hand.scale.setScalar(1); w.rotation.set(0, 0, 0); }
  for (const n of PROPS) if (s.P[n]) { s.P[n].visible = (sh.show || []).includes(n); s.P[n].scale.setScalar(1); s.P[n].rotation.set(0, 0, 0); }
  for (const n of ['trA', 'trB', 'trC', 'trD', 'stink']) s.P[n].visible = false;
  s.hero.scale.setScalar(1); s.hero2.scale.setScalar(1);
  return a.call(this, lt, s, ...r); }; }

const T = narrate(voice, plan);
for (const sh of T.shots) if (typeof sh.stamps === 'function') sh.stamps = sh.stamps.call(sh);
const at = (id) => T.narr.find(n => n.id === id).t0;
run({
  pop: true, title: ['もしも鼻の良さが', '一発で[10倍]になったら？'], titleStart: T.shots[1].s, titleEnd: T.shots[2].s, hud: ['鼻の良さ', '×10'],
  shots: T.shots, narr: T.narr, voice: T.voice, cues: T.cues,
  music: { style: 'pop', twist: at('but') - 0.1, cta: at('cta') - 0.1 },
  scenes: { st: () => { const st = buildToyStage(); S = st.api; addProps(S); return st; } },
});
