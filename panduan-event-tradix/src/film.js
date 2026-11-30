// Panduan Event Tradix × BingX — Tabletop App Flythrough, vertical 1080×1920, one take.
// Tixi (a small pixel coin-bot) pops out of the "link di bio" button and hops card to card:
// daftar → verifikasi → DM admin → volume ($5,000 → 1 entry) → hadiah → volume ($500,000 → $20) → three safe-trading rules → curtain call.
import * as THREE from 'three';
import { card, pill, rbox } from './world.js';
import { makeMonster } from './voxel.js';
import * as K from './cards.js';
import { clamp, lerp, seg, ss, eo, ei, eio, back, hash, V, arc, pop, beatBounce, squash, hops } from './anim.js';
import { VO, DUR as VDUR } from './vo.js';

export const DUR = VDUR;
export const END = { credit: 59.0 };
export { VO };
export const GLYPHS = '';
const C = K.COL, TOP = .005, PH = .009, YAX = V(0, 1, 0);
const cue = i => VO[i].t0;
const q16 = t => Math.round(t * 8) / 8;

// ── timeline (film seconds; cued to the voice) ──
export const T = {
  land0: 1.0, pop: 2.0, steps: 5.5,
  stomp: [7.25, 7.5], toDaftar: [8.5, 9.0], badge1: 9.0, type: [9.25, 10.25], pw: [10.25, 10.75], btn: [10.5, 10.75],
  toVerif: [11.25, 11.75], badge2: 11.875, check: [11.75, 13.0], ok: 13.5,
  toAdmin: [14.5, 15.0], badge3: 15.125, env: 15.75, envFly: [16.0, 16.625], taps: [16.625, 16.875], rows: [17.0, 17.25, 17.5, 17.75],
  toVol: [20.75, 21.5], count1: [22.75, 24.5], ticket: 25.25,
  toPrize: [26.75, 27.25], vouch: 28.5, gold: 32.0, tee: 34.75,
  toVol2: [36.25, 36.75], count2: [37.0, 39.0], prize20: 40.0,
  toR1: [41.75, 42.5], stack: 44.25, press: 46.0, toR2: [47.0, 47.375], gate: 48.25, toR3: [48.875, 49.25], coins: 50.0, lever: [52.75, 53.5],
  finale: 56.0, titleDrop: 57.75,
};

// ── the desk (one column of stations running away from the camera) ──
const Z0 = .9;
export const MAT = [1.56, 5.04];
export const CARDS = {
  prof: { c: V(.22, 0, 1.25 - Z0), w: .30, h: .56, yaw: -.04 },
  daftar: { c: V(-.26, 0, .62 - Z0), w: .30, h: .56, yaw: .05 },
  verif: { c: V(.24, 0, .02 - Z0), w: .40, h: .30, yaw: -.05 },
  admin: { c: V(-.24, 0, -.6 - Z0), w: .30, h: .56, yaw: .04 },
  vol: { c: V(.25, 0, -1.2 - Z0), w: .42, h: .32, yaw: -.04 },
  prize: { c: V(-.2, 0, -1.8 - Z0), w: .52, h: .34, yaw: .03 },
  r1: { c: V(-.38, 0, -2.42 - Z0), w: .30, h: .26, yaw: .04 },
  r2: { c: V(0, 0, -2.5 - Z0), w: .30, h: .26, yaw: 0 },
  r3: { c: V(.38, 0, -2.42 - Z0), w: .30, h: .26, yaw: -.04 },
};
export const at = (n, u, v, y = TOP) => { const d = CARDS[n]; return V(u / 1000 - d.w / 2, y, v / 1000 - d.h / 2).applyAxisAngle(YAX, d.yaw).add(d.c); };
const BIG = { w: .66, h: .40, c: V(0, 0, -3.0 - Z0), yaw: 0 };
const bigAt = (u, v, y = .0075) => V(u / 1000 - BIG.w / 2, y, v / 1000 - BIG.h / 2).applyAxisAngle(YAX, BIG.yaw).add(BIG.c);

// ── pixel art ──
const TIXI = [
  '......yy......', '......dd......', '....BBBBBB....', '..BBBBBBBBBB..', '.BBBWWWWWWBBB.', '.BBWWWWWWWWBB.', 'BBWWKWWWWKWWBB',
  'BBWWKWWWWKWWBB', 'BBWWWWWWWWWWBB', 'BBWPWWWWWWPWBB', '.BBWWWMMWWWBB.', '.BBBWWWWWWBBB.', '..BBBBBBBBBB..', '...LL....LL...'];
const TPAL = { B: '#2F7BEA', W: '#fbfcff', y: '#f2c14e', d: '#a9b3c2', P: '#f2a3b3', M: '#33405a', K: '#0d0d0d', L: '#1d4fa8' };
const ENV = ['LLLLLLLLL', 'LALLLLLAL', 'LLALLLALL', 'LLLAAALLL', 'LLLLLLLLL', 'LLLLLLLLL'];
const TICKET = ['YYYYYYYYYYY', 'YYYYYyYYYYY', '.YYYYyYYYY.', '.YYYYyYYYY.', 'YYYYYyYYYYY', 'YYYYYYYYYYY'];
const TEE = ['..NNN..NNN..', '.NNNNWWNNNN.', 'NNNNNNNNNNNN', 'NNNNNNNNNNNN', '.N.NNNNNN.N.', '...NAAAAN...', '...NNNNNN...', '...NNNNNN...', '...NNNNNN...', '...NNNNNN...'];
const toArt = (rows, pal) => { const cells = []; rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') cells.push([i, j, pal[ch]]); })); return { w: rows[0].length, h: rows.length, cells }; };
function pix(c, rows, pal, x, y, s) { rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '.') return; c.fillStyle = pal[ch]; c.fillRect(x + i * s, y + j * s, s + .6, s + .6); })); }
const money = n => '$' + Math.round(n).toLocaleString('en-US');

// ── phone screens (300 × 560) ──
function phoneFrame(c, title, sub) {
  const w = 300, h = 560; c.clearRect(0, 0, w, h);
  c.fillStyle = C.ink; K.rr(c, 0, 0, w, h, 36); c.fill();
  c.fillStyle = '#f6f8fb'; K.rr(c, 11, 11, w - 22, h - 22, 27); c.fill();
  c.fillStyle = C.ink; K.rr(c, w / 2 - 36, 20, 72, 14, 7); c.fill();
  K.txt(c, '09:41', 30, 30, { size: 17, wt: 600 });
  for (let i = 0; i < 4; i++) { c.fillStyle = C.ink; c.fillRect(214 + i * 7, 36 - (i + 1) * 4, 5, (i + 1) * 4); }
  c.strokeStyle = C.ink; c.lineWidth = 2; K.rr(c, 246, 24, 26, 13, 3); c.stroke(); c.fillStyle = C.ink; c.fillRect(249, 27, 18, 7);
  K.txt(c, title, 28, 78, { size: 26, wt: 800, font: K.SANS });
  if (sub) K.txt(c, sub, 272, 79, { size: 15, wt: 600, col: C.mute, align: 'right', ls: 2 });
  c.fillStyle = C.line; c.fillRect(20, 104, w - 40, 2);
}
function drawProf(c, st) {
  phoneFrame(c, '@tradixcommunity', '');
  c.fillStyle = C.accent; c.beginPath(); c.arc(70, 160, 40, 0, 7); c.fill();
  K.txt(c, 'T', 70, 162, { size: 40, wt: 800, font: K.SANS, col: '#fff', align: 'center' });
  K.txt(c, 'Tradix Community', 126, 146, { size: 20, wt: 800, font: K.SANS });
  K.txt(c, 'Komunitas trading', 126, 174, { size: 16, wt: 600, font: K.SANS, col: C.mute });
  // the link button (Tixi lies on it as a sticker before it pops)
  c.fillStyle = st.press ? '#1d5cc0' : C.accent; K.rr(c, 26, 222, 248, 64, 32); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = 'round';
  K.rr(c, 48, 246, 22, 14, 7); c.stroke(); K.rr(c, 60, 250, 22, 14, 7); c.stroke();
  K.txt(c, 'LINK DI BIO', 168, 255, { size: 21, wt: 800, font: K.SANS, col: '#fff', align: 'center', ls: 1 });
  K.txt(c, 'bingxdao.com/partner/Tradixcommunity', 150, 308, { size: 11.5, wt: 600, col: C.mute, align: 'center' });
  for (let i = 0; i < 6; i++) { c.fillStyle = ['#dfe6f2', '#e9e3f0', '#dbe9dd', '#f1e6dc', '#dfeaf2', '#efe3d2'][i]; K.rr(c, 26 + (i % 3) * 84, 334 + Math.floor(i / 3) * 84, 78, 78, 8); c.fill(); }
  c.fillStyle = C.line; c.fillRect(20, 514, 260, 2);
}
function drawDaftar(c, st) {
  phoneFrame(c, 'Daftar akun', 'BINGX');
  const field = (y, label, val, on) => { K.txt(c, label, 28, y, { size: 15, wt: 600, col: C.mute, ls: 1 }); c.strokeStyle = on ? C.accent : '#cfd5df'; c.lineWidth = on ? 3 : 2; K.rr(c, 26, y + 14, 248, 52, 12); c.stroke(); if (val) K.txt(c, val, 42, y + 41, { size: 19, wt: 600 }); };
  field(132, 'EMAIL', st.email, st.f === 1);
  field(220, 'PASSWORD', '•'.repeat(st.pw || 0), st.f === 2);
  c.strokeStyle = '#cfd5df'; c.lineWidth = 2; K.rr(c, 28, 322, 22, 22, 5); c.stroke(); if (st.done) K.tick(c, 39, 333, 16, C.accent, 3);
  K.txt(c, 'Daftar lewat link partner Tradix', 60, 334, { size: 14, wt: 600, font: K.SANS, col: C.mute });
  c.fillStyle = st.done ? C.green : st.press ? '#1d5cc0' : C.accent; K.rr(c, 26, 380, 248, 62, 31); c.fill();
  K.txt(c, st.done ? 'Akun dibuat' : 'Daftar', 150, 412, { size: 23, wt: 800, font: K.SANS, col: '#fff', align: 'center' });
}
const ADMINS = ['@tradixcommunity', '@zeeeeerrr_rr', '@kenzosanda', '@888qzr'];
function drawAdmin(c, st) {
  phoneFrame(c, 'Pesan', 'DM');
  ADMINS.forEach((a, i) => {
    const y = 124 + i * 84, hl = st.hl > i;
    if (hl) { c.fillStyle = '#e4eefd'; K.rr(c, 16, y, 268, 74, 14); c.fill(); }
    c.fillStyle = ['#2F7BEA', '#f2a3b3', '#3c9c6e', '#f2c14e'][i]; c.beginPath(); c.arc(52, y + 37, 22, 0, 7); c.fill();
    K.txt(c, a.slice(1, 2).toUpperCase(), 52, y + 38, { size: 20, wt: 800, font: K.SANS, col: '#fff', align: 'center' });
    K.txt(c, a, 86, y + 28, { size: 19, wt: 800, font: K.SANS });
    K.txt(c, i === 0 ? 'Admin · akun resmi' : 'Admin Tradix', 86, y + 52, { size: 14, wt: 600, font: K.SANS, col: C.mute });
  });
  c.fillStyle = '#e9edf5'; K.rr(c, 22, 476, 256, 50, 25); c.fill();
  K.txt(c, st.msg ? 'Halo admin, mau ikut event!' : 'Tulis pesan…', 42, 502, { size: 15, wt: 600, font: K.SANS, col: st.msg ? C.ink : '#98a1b3' });
}
function drawVerif(c, st) {
  K.cardBase(c, 400, 300, 'verifikasi', 'Verifikasi akun', { headH: 92, cnSize: 22 });
  c.save(); if (st.blur) c.filter = 'blur(6px)';
  c.fillStyle = '#e8eef9'; K.rr(c, 26, 112, 190, 124, 14); c.fill();
  c.fillStyle = '#b9c9e6'; c.beginPath(); c.arc(76, 162, 26, 0, 7); c.fill(); c.fillRect(52, 192, 48, 26);
  for (let i = 0; i < 3; i++) { c.fillStyle = '#c3cede'; K.rr(c, 118, 140 + i * 24, 80 - i * 14, 10, 5); c.fill(); }
  c.restore();
  if (st.ok) { c.fillStyle = C.green; c.beginPath(); c.arc(300, 160, 38, 0, 7); c.fill(); K.tick(c, 300, 160, 40, '#fff', 8); K.txt(c, 'AKUN AKTIF', 300, 226, { size: 20, wt: 800, font: K.SANS, col: C.green, align: 'center', ls: 1 }); }
  else if (st.spin > 0) { c.strokeStyle = '#dfe3ec'; c.lineWidth = 8; c.beginPath(); c.arc(300, 160, 32, 0, 7); c.stroke(); c.strokeStyle = C.accent; c.beginPath(); c.arc(300, 160, 32, -1.57, -1.57 + 6.28 * st.spin); c.stroke(); K.txt(c, 'Memeriksa…', 300, 226, { size: 18, wt: 700, font: K.SANS, col: C.mute, align: 'center' }); }
  K.txt(c, 'Selesaikan sampai akun aktif', 26, 270, { size: 15, wt: 600, font: K.SANS, col: C.mute });
}
const LOGMAX = Math.log10(500000);
const volU = a => a <= 1 ? 0 : clamp(Math.log10(a) / LOGMAX);
function drawVol(c, st) {
  K.cardBase(c, 420, 320, 'volume trading', '1 – 14 Des 2026', { headH: 92, cnSize: 22 });
  K.txt(c, money(st.amt), 28, 150, { size: 54, wt: 800, font: K.SANS, col: st.amt >= 500000 ? C.accent : C.ink });
  // track (log scale so both targets show); the fill is a raised 3D bar
  c.fillStyle = '#e3e7ee'; K.rr(c, 28, 198, 364, 20, 10); c.fill();
  const mk = (a, l1, l2, hit) => { const x = 28 + 364 * volU(a); c.fillStyle = hit ? C.accent : '#9aa3b2'; c.fillRect(x - 2, 190, 4, 36); K.txt(c, l1, x, 248, { size: 17, wt: 800, font: K.SANS, col: hit ? C.accent : C.ink, align: x > 300 ? 'right' : 'center' }); K.txt(c, l2, x, 274, { size: 14, wt: 600, font: K.SANS, col: C.mute, align: x > 300 ? 'right' : 'center' }); };
  mk(5000, '$5,000', '1 entry lucky draw', st.amt >= 5000); mk(500000, '$500,000', 'hadiah $20', st.amt >= 500000);
}
function drawPrize(c, st) {
  K.cardBase(c, 520, 340, 'hadiah lucky draw', 'Lucky Draw Prizes', { headH: 92, cnSize: 22 });
  const lab = (x, a, b, on) => { if (!on) return; K.txt(c, a, x, 280, { size: 19, wt: 800, font: K.SANS, align: 'center' }); K.txt(c, b, x, 306, { size: 14, wt: 600, font: K.SANS, col: C.mute, align: 'center' }); };
  for (let i = 0; i < 3; i++) { c.save(); c.setLineDash([7, 6]); c.strokeStyle = '#cfd5df'; c.lineWidth = 2; K.rr(c, 22 + i * 164, 112, 148, 140, 14); c.stroke(); c.restore(); }
  lab(96, '5–10 Bonus Voucher', 'total $20', st.k >= 1); lab(260, '$50 Voucher', '1 peserta beruntung', st.k >= 2); lab(424, 'BingX T-shirt', 'kaos resmi', st.k >= 3);
}
function drawRule(c, n, title, sub, st = {}) {
  K.cardBase(c, 300, 260, 'aturan ' + n, '', { headH: 60 });
  K.txt(c, title, 22, 92, { size: 22, wt: 800, font: K.SANS, col: st.done ? C.ink : C.ink });
  if (sub) K.txt(c, sub, 22, 120, { size: 15, wt: 600, font: K.SANS, col: C.mute });
}
const drawR1 = (c, st) => { drawRule(c, 1, 'Jangan overtrading', 'cuma gara-gara hadiah', st); };
const drawR2 = (c, st) => { drawRule(c, 2, 'Pasang stop loss', '', st);
  c.strokeStyle = '#c3cbd8'; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); [[22, 150], [70, 160], [110, 140], [150, 185], [190, 175], [232, 222]].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
  c.save(); c.setLineDash([8, 6]); c.strokeStyle = st.on ? C.accent : '#c3cbd8'; c.lineWidth = 3; c.beginPath(); c.moveTo(22, 200); c.lineTo(278, 200); c.stroke(); c.restore();
  K.txt(c, 'SL', 268, 186, { size: 15, wt: 800, col: st.on ? C.accent : C.mute, align: 'right', ls: 1 }); };
const drawR3 = (c, st) => { drawRule(c, 3, 'Kelola risiko', '& leverage', st);
  c.fillStyle = '#e3e7ee'; K.rr(c, 30, 196, 240, 14, 7); c.fill();
  K.txt(c, '5x', 30, 236, { size: 18, wt: 800, col: st.low ? C.green : C.mute }); K.txt(c, '100x', 270, 236, { size: 18, wt: 800, col: st.low ? C.mute : C.red, align: 'right' });
  K.txt(c, 'LEVERAGE', 150, 236, { size: 13, wt: 600, col: C.mute, align: 'center', ls: 3 }); };

export function build(ctx) {
  const { world, ev } = ctx, scene = world.scene;
  ctx.fx = { flash: 0 };
  const mat = (col, r = .5, extra = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: r, ...extra });
  const cv = {}, cd = {}, state = {}, DRAW = { prof: drawProf, daftar: drawDaftar, verif: drawVerif, admin: drawAdmin, vol: drawVol, prize: drawPrize, r1: drawR1, r2: drawR2, r3: drawR3 };
  const mk = (n, init, thick = TOP) => { const d = CARDS[n], [c, x] = K.canvas(d.w * 1000, d.h * 1000, 3.2); cv[n] = x; DRAW[n](x, init); state[n] = JSON.stringify(init); const g = card(world, c, d.w, d.h, thick); g.position.copy(d.c); g.rotation.y = d.yaw; scene.add(g); cd[n] = g; };
  const re = (n, st) => { const k = JSON.stringify(st); if (k === state[n]) return; state[n] = k; DRAW[n](cv[n], st); cd[n].userData.redraw(); };
  mk('prof', {}, PH); mk('daftar', {}, PH); mk('admin', {}, PH); mk('verif', { blur: 1 }); mk('vol', { amt: 0 }); mk('prize', { k: 0 }); mk('r1', {}); mk('r2', {}); mk('r3', {});

  // title tent beside the first phone
  const tent = new THREE.Group(); scene.add(tent);
  const TENT = { w: .2, h: .07, lean: .2 };
  { const [c, x] = K.canvas(640, 224, 2); x.fillStyle = C.card; x.fillRect(0, 0, 640, 224); K.grain(x, 640, 224, 9, 3000); x.fillStyle = C.accent; x.fillRect(0, 0, 16, 224);
    K.txt(x, 'CARA IKUT EVENT', 50, 88, { size: 58, wt: 800, font: K.SANS }); K.txt(x, 'TRADIX × BINGX', 52, 164, { size: 40, wt: 600, col: C.accent, ls: 8 });
    const face = new THREE.MeshStandardMaterial({ map: world.tex(c), roughness: .8 }), plain = mat(C.card, .85);
    const f = new THREE.Mesh(new THREE.BoxGeometry(TENT.w, TENT.h, .0012), [plain, plain, plain, plain, face, plain]), b = new THREE.Mesh(new THREE.BoxGeometry(TENT.w, TENT.h, .0012), plain);
    const dz = Math.sin(TENT.lean) * TENT.h / 2, hy = Math.cos(TENT.lean) * TENT.h / 2;
    f.position.set(0, hy, dz); f.rotation.x = -TENT.lean; b.position.set(0, hy, -dz); b.rotation.x = TENT.lean; f.castShadow = b.castShadow = f.receiveShadow = true; tent.add(f, b);
    tent.position.set(-.24, 0, 1.36 - Z0); tent.rotation.y = .22; }

  // desk props at the edges (foreground / background layers)
  {
    const pen = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(.0065, .0065, .15, 20), mat('#2a3042', .35)); body.rotation.z = Math.PI / 2; pen.add(body);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.0065, .02, 20), mat('#c9ccd4', .3, { metalness: .6 })); tip.rotation.z = -Math.PI / 2; tip.position.x = .085; pen.add(tip);
    pen.position.set(.55, .0065, .62 - Z0); pen.rotation.y = 2.2; pen.traverse(o => o.castShadow = true); scene.add(pen);
    for (let i = 0; i < 4; i++) { const n = new THREE.Mesh(rbox(.11, .0016, .11, .002), mat(i === 3 ? '#f4d27a' : '#f2c14e', .85)); n.position.set(-.56, .0008 + i * .0016, -1.2 - Z0); n.rotation.y = .25 + i * .03; n.castShadow = n.receiveShadow = true; scene.add(n); }
    const mug = new THREE.Group(); const cup = new THREE.Mesh(new THREE.CylinderGeometry(.052, .048, .1, 40, 1, true), mat('#f3efe7', .45, { side: THREE.DoubleSide })); cup.position.y = .05; mug.add(cup);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(.048, 40), mat('#f3efe7', .45)); bottom.rotation.x = -Math.PI / 2; bottom.position.y = .002; mug.add(bottom);
    const coffee = new THREE.Mesh(new THREE.CircleGeometry(.049, 40), mat('#6b4a32', .25)); coffee.rotation.x = -Math.PI / 2; coffee.position.y = .085; mug.add(coffee);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(.026, .007, 12, 24, Math.PI), mat('#f3efe7', .45)); handle.rotation.z = -Math.PI / 2; handle.position.set(.052, .05, 0); mug.add(handle);
    mug.position.set(.6, 0, -1.85 - Z0); mug.rotation.y = 2.4; mug.traverse(o => o.castShadow = o.receiveShadow = true); scene.add(mug);
    const er = new THREE.Mesh(rbox(.05, .014, .022, .004), mat('#f0a7b3', .7)); er.position.set(-.55, .007, .05 - Z0); er.rotation.y = .5; er.castShadow = true; scene.add(er);
  }
  // soft window light (warm, additive) on the desk
  { const [c, x] = K.canvas(512, 512, 1); x.filter = 'blur(26px)'; x.fillStyle = 'rgba(255,236,205,1)';
    for (const [a, b] of [[60, 60], [270, 60], [60, 270], [270, 270]]) x.fillRect(a, b, 180, 180); x.filter = 'none';
    const lm = new THREE.MeshBasicMaterial({ map: world.tex(c), transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    for (const [px, pz, s, r] of [[-.1, .7 - Z0, 1.0, .5], [.1, -1.6 - Z0, 1.0, .4]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s * .8), lm); m.rotation.set(-Math.PI / 2, 0, r); m.position.set(px, .0003, pz); m.renderOrder = 1; scene.add(m); } }

  // impact rings (accent), spreading over the paper
  const RING = [{ t: T.stomp[1], p: at('prof', 150, 254, PH) }, { t: T.btn[1], p: at('daftar', 150, 411, PH) }, { t: T.ok, p: at('verif', 300, 160) }, { t: T.gold, p: at('prize', 260, 182) }, { t: T.prize20, p: at('vol', 210, 160) }, { t: T.press, p: at('r1', 150, 180) }, { t: T.gate, p: at('r2', 150, 200) }];
  const rings = RING.map(r => { const m = new THREE.Mesh(new THREE.RingGeometry(.97, 1, 96), new THREE.MeshBasicMaterial({ color: C.accent, transparent: true, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.copy(r.p).setY(r.p.y + .0006); m.renderOrder = 2; scene.add(m); return { m, r }; });

  // badges (camera-facing pills, no shadow)
  const P = (s, o = {}) => { const m = pill(world, s, { h: .036, size: 44, font: K.SANS, wt: 800, ...o }); m.castShadow = false; m.renderOrder = 3; return m; };
  const badges = [
    [P('3 LANGKAH'), at('prof', 230, 120, .09), T.steps, 1.6],
    [P('1  DAFTAR'), at('daftar', 150, 40, .1), T.badge1, 2.1],
    [P('2  VERIFIKASI'), at('verif', 200, 40, .1), T.badge2, 2.3],
    [P('3  DM ADMIN'), at('admin', 150, 30, .11), T.badge3, 1.6],
    [P('1 ENTRY LUCKY DRAW', { bg: C.ink }), at('vol', 210, 20, .1), T.ticket + .25, 1.8],
    [P('$20 PRIZE'), at('vol', 300, 40, .11), T.prize20, 2.6],
  ].map(([m, p, t0, d]) => ({ m, p, t0, d }));

  // cast and props
  const tixi = makeMonster(toArt(TIXI, TPAL), .0072, 'tixi', .9); scene.add(tixi.root);
  const env = makeMonster(toArt(ENV, { L: '#cfe0fb', A: C.accent }), .0068, 'env', .7); scene.add(env.root);
  const ticket = makeMonster(toArt(TICKET, { Y: C.mustard, y: '#d99a1f' }), .0068, 'ticket', .7); scene.add(ticket.root);
  const tee = makeMonster(toArt(TEE, { N: '#2b3550', W: '#e8ecf4', A: C.accent }), .0095, 'tee', .8); scene.add(tee.root);
  // voucher stack (3 slabs) and the gold $50 voucher
  const vouch = [0, 1, 2].map(i => { const m = new THREE.Mesh(rbox(.11, .008, .06, .003), mat(i === 2 ? '#5e9bf0' : C.accent, .5)); m.castShadow = m.receiveShadow = true; scene.add(m); return m; });
  const gold = new THREE.Group(); scene.add(gold);
  { const [c, x] = K.canvas(240, 130, 3); x.fillStyle = '#f4c54d'; K.rr(x, 0, 0, 240, 130, 14); x.fill(); x.fillStyle = '#e3a92a'; x.fillRect(176, 0, 4, 130);
    K.txt(x, '$50', 92, 62, { size: 58, wt: 800, font: K.SANS, col: '#5a3c05', align: 'center' }); K.txt(x, 'VOUCHER', 92, 106, { size: 18, wt: 700, col: '#7a5410', align: 'center', ls: 3 });
    const top = new THREE.Mesh(new THREE.PlaneGeometry(.12, .065), new THREE.MeshStandardMaterial({ map: world.tex(c), roughness: .45, metalness: .15 })); top.rotation.x = -Math.PI / 2; top.position.y = .0062; gold.add(top);
    const slab = new THREE.Mesh(rbox(.12, .006, .065, .003), mat('#e8b23a', .4, { metalness: .2 })); slab.position.y = .003; slab.castShadow = true; gold.add(slab); }
  // overtrading: a tower of red order cubes, squashed by a press
  const NC = 8, cubes = new THREE.InstancedMesh(rbox(.026, .026, .026, .005), mat(C.red, .5), NC); cubes.castShadow = true; cubes.frustumCulled = false; scene.add(cubes);
  const press = new THREE.Group(); scene.add(press);
  { const pl = new THREE.Mesh(rbox(.11, .026, .11, .007), mat(C.ink, .4)); pl.castShadow = true; press.add(pl); const rod = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, .6, 16), mat('#aab2c3', .3, { metalness: .5 })); rod.position.y = .31; press.add(rod); }
  const DEB = [...Array(16)].map((_, k) => { const a = k / 16 * Math.PI * 2 + hash(k) * .4; return { dir: V(Math.cos(a), 0, Math.sin(a) * .7), sp: .12 + hash(k * 3.1) * .14, up: .3 + hash(k * 7.7) * .3 }; });
  const debris = new THREE.InstancedMesh(rbox(.008, .008, .008, .0015), mat(C.red, .5), DEB.length); debris.castShadow = true; debris.frustumCulled = false; scene.add(debris);
  // stop loss gate: two posts and a striped arm that swings up
  const gate = new THREE.Group(); scene.add(gate); const arm = new THREE.Group(); gate.add(arm);
  { for (const sx of [-.11, .11]) { const p = new THREE.Mesh(rbox(.012, .05, .012, .003), mat(C.ink, .45)); p.position.set(sx, .025, 0); p.castShadow = true; gate.add(p); }
    for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(rbox(.036, .012, .01, .002), mat(i % 2 ? '#fdfdfc' : C.accent, .5)); s.position.set(-.09 + i * .036, 0, 0); s.castShadow = true; arm.add(s); }
    arm.position.set(0, .046, 0); }
  // dana (coins) and the leverage knob
  const coins = [...Array(5)].map((_, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .006, 24), mat(C.mustard, .35, { metalness: .3 })); m.castShadow = true; scene.add(m); return m; });
  const knob = new THREE.Mesh(rbox(.03, .02, .03, .008), mat(C.accent, .4)); knob.castShadow = true; scene.add(knob);
  // closing title card
  const bigTitle = new THREE.Group(); scene.add(bigTitle);
  { const [c, x] = K.canvas(660, 400, 3); x.fillStyle = C.card; K.rr(x, 0, 0, 660, 400, 22); x.fill(); K.grain(x, 660, 400, 13, 6000); x.fillStyle = C.accent; x.fillRect(0, 0, 18, 400);
    K.txt(x, 'TRADE SMART.', 56, 104, { size: 60, wt: 800, font: K.SANS }); K.txt(x, 'STAY CONSISTENT.', 56, 184, { size: 60, wt: 800, font: K.SANS, col: C.accent });
    x.fillStyle = C.line; x.fillRect(56, 236, 548, 3);
    K.txt(x, 'TRADIX TRADING EVENT · 1–14 DES 2026', 56, 284, { size: 25, wt: 600, ls: 2 }); K.txt(x, 'Info: @tradixcommunity', 56, 336, { size: 30, wt: 800, font: K.SANS, col: C.mute });
    const g = card(world, c, BIG.w, BIG.h, .007); bigTitle.add(g); bigTitle.position.copy(BIG.c); bigTitle.rotation.y = BIG.yaw; }
  const stations = Object.keys(CARDS).map(n => cd[n]);

  // places
  const PL = {
    sticker: at('prof', 108, 254, PH), stomp: at('prof', 108, 254, PH), daftarBtn: at('daftar', 150, 470, PH), daftarWait: at('daftar', 210, 480, PH),
    verif: at('verif', 372, 282), admin: at('admin', 250, 455, PH), envUp: at('admin', 220, 430, .1), envRow: at('admin', 262, 150, PH + .03),
    vol: at('vol', 105, 300), prize: at('prize', 330, 385), r1: at('r1', 235, 300), r2: at('r2', 50, 300), r3: at('r3', 150, 300),
  };
  const HOPS = [
    { t0: T.stomp[0], t1: T.stomp[1], from: PL.sticker, to: PL.stomp, h: .04 },
    { t0: T.toDaftar[0], t1: T.toDaftar[1], from: PL.stomp, to: PL.daftarWait, h: .14 },
    { t0: T.btn[0], t1: T.btn[1], from: PL.daftarWait, to: PL.daftarBtn, h: .04 },
    { t0: T.toVerif[0], t1: T.toVerif[1], from: PL.daftarBtn, to: PL.verif, h: .14 },
    { t0: T.toAdmin[0], t1: T.toAdmin[1], from: PL.verif, to: PL.admin, h: .14 },
    { t0: T.toVol[0], t1: T.toVol[1], from: PL.admin, to: PL.vol, h: .2 },
    { t0: T.toPrize[0], t1: T.toPrize[1], from: PL.vol, to: PL.prize, h: .14 },
    { t0: T.toVol2[0], t1: T.toVol2[1], from: PL.prize, to: PL.vol, h: .14 },
    { t0: T.toR1[0], t1: T.toR1[1], from: PL.vol, to: PL.r1, h: .22 },
    { t0: T.toR2[0], t1: T.toR2[1], from: PL.r1, to: PL.r2, h: .08 },
    { t0: T.toR3[0], t1: T.toR3[1], from: PL.r2, to: PL.r3, h: .08 },
  ];
  // ticket follows Tixi from the volume card to the prize card, a 16th behind
  const tkVol = at('vol', 130, 298), tkPrize = at('prize', 230, 385);

  // ── text meant to be read ──
  const uv = (n, u0, v0, u1, v1, y = TOP) => () => [at(n, u0, v0, y), at(n, u1, v0, y), at(n, u0, v1, y), at(n, u1, v1, y)];
  const tentBox = () => { const f = tent.children[0]; f.updateMatrixWorld(); return [[-.5, .1], [.5, .1], [-.5, .9], [.5, .9]].map(([x, y]) => V(x * TENT.w, (.5 - y) * TENT.h, .0007).applyMatrix4(f.matrixWorld)); };
  ctx.read = [
    ['tent', 'CARA IKUT EVENT TRADIX × BINGX', .5, 6.6, tentBox],
    ['admins', ADMINS.join(' '), T.rows[3], 20.2, uv('admin', 80, 130, 290, 440, PH)],
    ['vol5', '$5,000 1 entry lucky draw', T.count1[1], 26.6, uv('vol', 20, 110, 260, 290)],
    ['prizes', '5–10 Bonus Voucher total $20 · $50 Voucher 1 peserta beruntung · BingX T-shirt kaos resmi', T.tee + .2, 36.2, uv('prize', 10, 265, 510, 315)],
    ['big', 'TRADE SMART. STAY CONSISTENT. TRADIX TRADING EVENT · 1–14 DES 2026 Info: @tradixcommunity', 58.6, DUR, () => [bigAt(40, 40), bigAt(620, 40), bigAt(40, 360), bigAt(620, 360)]],
  ];

  // ── sound events ──
  ev.push({ t: .2, type: 'fall' }, { t: T.land0, type: 'thud' }, { t: T.pop, type: 'pop', big: 1 }, { t: T.steps, type: 'badge' },
    ...HOPS.flatMap(h => [{ t: h.t0, type: h.h > .1 ? 'jump' : 'hop' }, { t: h.t1, type: 'land', v: h.h > .1 ? .7 : .45 }]),
    { t: T.stomp[1], type: 'press' }, { t: T.badge1, type: 'badge' },
    ...[...Array(8)].map((_, i) => ({ t: T.type[0] + i * .125, type: 'key', k: i })), ...[...Array(4)].map((_, i) => ({ t: T.pw[0] + i * .125, type: 'key', k: i + 8 })),
    { t: T.btn[1], type: 'press' }, { t: T.btn[1] + .1, type: 'ding' },
    { t: T.toVerif[1] + .05, type: 'sharp' }, { t: T.badge2, type: 'badge' }, { t: T.ok, type: 'ding' },
    { t: T.badge3, type: 'badge' }, { t: T.env, type: 'pop' }, { t: T.envFly[0], type: 'fly' }, ...T.taps.map(t => ({ t, type: 'tap' })), ...T.rows.map((t, k) => ({ t, type: 'tick', k })),
    ...[...Array(14)].map((_, i) => ({ t: T.count1[0] + i * .125, type: 'tick', k: i })), { t: T.ticket, type: 'pop', big: 1 }, { t: T.ticket + .25, type: 'badge' },
    { t: T.vouch, type: 'pop' }, { t: T.vouch + .125, type: 'pop' }, { t: T.vouch + .25, type: 'pop' }, { t: T.gold - .25, type: 'drop' }, { t: T.gold, type: 'slam' }, { t: T.tee, type: 'pop', big: 1 },
    ...[...Array(16)].map((_, i) => ({ t: T.count2[0] + i * .125, type: 'tick', k: i })), { t: T.prize20, type: 'slam' },
    ...[...Array(NC)].map((_, i) => ({ t: T.stack + i * .125, type: 'stack', k: i })), { t: T.press - .25, type: 'drop' }, { t: T.press, type: 'crush' },
    { t: T.gate, type: 'gate' }, ...coins.map((_, i) => ({ t: T.coins + i * .125, type: 'coin', k: i })), { t: T.lever[0], type: 'slide' }, { t: T.lever[1], type: 'ding' },
    ...stations.map((_, k) => ({ t: T.finale + k * .14, type: 'land', v: .3 })), { t: T.titleDrop - .25, type: 'drop' }, { t: T.titleDrop, type: 'titleLand' });

  // camera subjects
  const tx = () => tixi.root.position.clone().add(V(0, .03, 0));
  Object.assign(ctx.subj, {
    tixi: tx, prof: () => at('prof', 150, 250, .02), profTent: () => at('prof', 120, 280, .02).lerp(V(-.24, .03, 1.36 - Z0), .25),
    daftar: () => at('daftar', 150, 300, .02), verif: () => at('verif', 200, 160, .02), admin: () => at('admin', 150, 300, .02),
    vol: () => at('vol', 210, 170, .02), prize: () => at('prize', 260, 190, .02), rules: () => at('r2', 150, 150, .02),
    r1: () => at('r1', 150, 150, .02), r2: () => at('r2', 150, 150, .02), r3: () => at('r3', 150, 150, .02),
    wide: () => V(0, 0, -.9 - Z0), big: () => bigAt(330, 210, .01),
  });

  // ── per frame ──
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  const hide = (im, k) => { m4.compose(V(0, -1, 0), q.identity(), V(1e-4, 1e-4, 1e-4)); im.setMatrixAt(k, m4); };
  return t => {
    // card states
    re('prof', { press: t > T.stomp[1] - .03 && t < T.stomp[1] + .25 ? 1 : 0 });
    { const em = 'kamu@email.com', n = Math.floor(seg(t, ...T.type) * em.length + .001);
      re('daftar', { email: em.slice(0, n), pw: Math.floor(seg(t, ...T.pw) * 8 + .001), f: t >= T.type[0] && t < T.type[1] ? 1 : t >= T.pw[0] && t < T.pw[1] ? 2 : 0, press: t > T.btn[1] - .03 && t < T.btn[1] + .1 ? 1 : 0, done: t >= T.btn[1] + .1 ? 1 : 0 }); }
    re('verif', { blur: t < T.toVerif[1] + .05 ? 1 : 0, spin: Math.round(seg(t, ...T.check) * 16) / 16, ok: t >= T.ok ? 1 : 0 });
    re('admin', { hl: T.rows.filter(r => t >= r).length, msg: t >= T.taps[1] ? 1 : 0 });
    { let a = 0; if (t >= T.count1[0]) a = t < T.count2[0] ? 5000 * eo(seg(t, ...T.count1)) : 5000 + 495000 * ei(seg(t, ...T.count2)) ** .6;
      re('vol', { amt: Math.round(a / (a < 10000 ? 50 : 5000)) * (a < 10000 ? 50 : 5000) }); }
    re('prize', { k: (t >= T.vouch) + (t >= T.gold) + (t >= T.tee) });
    re('r2', { on: t >= T.gate ? 1 : 0 }); re('r3', { low: t >= T.lever[1] ? 1 : 0 });

    // Tixi
    { const P0 = pop(t, T.pop, .45, .06), h = hops(t, HOPS, PL.sticker);
      const pos = h.pos.clone(); pos.y += P0.y;
      const lastLand = HOPS.filter(x => x.t1 <= t).map(x => x.t1).pop() ?? T.pop + .5, nextJump = HOPS.find(x => x.t0 > t)?.t0 ?? DUR;
      const wait = h.air === null && t > T.pop + .5 && t > lastLand + .15 && t < nextJump - .1 ? beatBounce(t, lastLand + .15, nextJump - .1, .01) : { y: 0, sq: 1 };
      pos.y += wait.y;
      const fin = t >= T.finale ? beatBounce(t, T.finale, DUR, .016) : { y: 0, sq: 1 }; pos.y += fin.y;
      const yaw = h.dir && h.air !== null ? clamp(Math.atan2(h.dir.x, h.dir.z) * .3, -.5, .5) : .1;
      const crushed = t > T.press - .02 && t < T.press + .1 ? .85 : 1;
      tixi.set({ pos, e: P0.e, hinge: P0.hinge, sq: squash(t, h.lands, h.takeoffs, h.air) * P0.sq * wait.sq * fin.sq * crushed, yaw });
      tixi.blink((t % 2.3) < .12 || (t > T.press - .05 && t < T.press + .15)); }
    // envelope: pops beside Tixi, flies an arc to the first admin row, taps twice, lies down
    { const P0 = pop(t, T.env, .35, .04); let pos = PL.envUp.clone(); const f = seg(t, ...T.envFly);
      if (t >= T.envFly[0]) { pos = PL.envUp.clone().lerp(PL.envRow, eio(f)); pos.y += .12 * arc(f); }
      for (const tp of T.taps) { const d = t - tp; if (d > 0 && d < .2) pos.y -= .02 * Math.sin(Math.PI * d / .2); }
      const flat = ss(seg(t, T.taps[1] + .2, T.taps[1] + .5));
      env.set({ pos, vis: t >= T.env && t < 20.4, e: Math.min(P0.e, 1 - .8 * flat), hinge: Math.min(P0.hinge, 1 - flat), sq: P0.sq, tiltZ: f > 0 && f < 1 ? .3 * Math.sin(f * Math.PI) : 0 }); }
    // ticket: pops on the volume card, follows Tixi to the prize card and rests in front of the slots
    { const P0 = pop(t, T.ticket, .4, .05), h = hops(t, [{ t0: T.toPrize[0] + .125, t1: T.toPrize[1] + .125, from: tkVol, to: tkPrize, h: .12 }], tkVol);
      const pos = h.pos.clone(); pos.y += P0.y;
      ticket.set({ pos, vis: t >= T.ticket && t < 41.7, e: P0.e, hinge: P0.hinge, sq: squash(t, h.lands, h.takeoffs, h.air) * P0.sq, yaw: -.2 }); }
    // prizes
    vouch.forEach((m, i) => { const p = back(seg(t, T.vouch + i * .125, T.vouch + i * .125 + .3), 2); m.visible = t >= T.vouch + i * .125; m.position.copy(at('prize', 96 - i * 6, 182 + i * 4, TOP + .004 + i * .0085)); m.position.y += (1 - p) * .05; m.scale.setScalar(Math.max(.001, p)); m.rotation.y = CARDS.prize.yaw + (i - 1) * .12; });
    { const td = T.gold - .25, p = seg(t, td, T.gold), d = t - T.gold; gold.visible = t >= td; gold.position.copy(at('prize', 260, 182)); gold.position.y += (1 - ei(p)) * .3; gold.rotation.y = CARDS.prize.yaw - .08;
      const sq = d > 0 && d < .2 ? 1 - .3 * Math.sin(Math.PI * d / .2) : 1; gold.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); }
    { const P0 = pop(t, T.tee, .45, .05), bb = t > T.tee + .6 && t < 36.2 ? beatBounce(t, T.tee + .6, 36.2, .008) : { y: 0, sq: 1 };
      tee.set({ pos: at('prize', 424, 200).add(V(0, P0.y + bb.y, 0)), vis: t >= T.tee, e: P0.e, hinge: P0.hinge, sq: P0.sq * bb.sq, yaw: -.15 }); }
    // overtrading tower → press → debris
    { const base = at('r1', 110, 170), crush = seg(t, T.press - .02, T.press + .08);
      for (let k = 0; k < NC; k++) { const t0 = T.stack + k * .125, p = back(seg(t, t0, t0 + .18), 2); if (t < t0 || t > T.press + .1) { hide(cubes, k); continue; }
        const y = .013 + k * .026 * (1 - .9 * crush), dx = (hash(k * 3.3) - .5) * .006;
        m4.compose(base.clone().add(V(dx, y + (1 - p) * .06, 0)), q.setFromAxisAngle(YAX, hash(k) * .3), V(1, 1 - .7 * crush, 1).multiplyScalar(Math.max(1e-4, p))); cubes.setMatrixAt(k, m4); }
      cubes.instanceMatrix.needsUpdate = true;
      const down = ei(seg(t, T.press - .25, T.press)), up = eo(seg(t, T.press + .3, T.press + .8));
      press.visible = t > T.press - .6 && t < T.press + 1.1; press.position.copy(base).add(V(0, .03 + .5 * (1 - down) + .5 * up, 0));
      DEB.forEach((d, k) => { const dt = t - T.press; if (dt < 0 || dt > 2) { hide(debris, k); return; }
        const fl = Math.min(dt, .5), p = base.clone().addScaledVector(d.dir, d.sp * fl + .03 * Math.max(0, dt - .5) * d.sp); p.y += .015 + d.up * fl - 1.4 * fl * fl; p.y = Math.max(TOP + .004, p.y);
        const sc = 1 - ss(seg(dt, 1.4, 2)); m4.compose(p, q.setFromEuler(new THREE.Euler(dt * 6 * hash(k), dt * 4, 0)), V(sc, sc, sc).addScalar(1e-4)); debris.setMatrixAt(k, m4); });
      debris.instanceMatrix.needsUpdate = true; }
    // stop-loss gate: pops up, the arm swings from upright down to level on the beat
    { const p = back(seg(t, T.gate - .25, T.gate), 1.8); gate.visible = t >= T.gate - .25; gate.position.copy(at('r2', 175, 200)); gate.rotation.y = CARDS.r2.yaw; gate.scale.setScalar(Math.max(.001, p));
      arm.rotation.z = (1 - back(seg(t, T.gate, T.gate + .3), 1.6)) * 1.2; }
    // dana coins and the leverage knob
    coins.forEach((m, i) => { const t0 = T.coins + i * .125, p = back(seg(t, t0, t0 + .2), 2); m.visible = t >= t0; m.position.copy(at('r3', 200 + (i % 3) * 30, 150 - Math.floor(i / 3) * 6, TOP + .003 + Math.floor(i / 3) * .0065)); m.position.y += (1 - p) * .04; m.scale.setScalar(Math.max(.001, p)); });
    { const u = 1 - eio(seg(t, ...T.lever)); knob.position.copy(at('r3', 40 + 220 * u, 203, TOP + .01)); knob.material.color.set(t >= T.lever[1] ? C.green : t >= T.coins ? C.red : C.accent); }
    // badges
    for (const b of badges) { const p = back(seg(t, b.t0, b.t0 + .25), 2.2); b.m.visible = t >= b.t0 && t < b.t0 + b.d; b.m.scale.setScalar(Math.max(.001, p * (1 - ss(seg(t, b.t0 + b.d - .3, b.t0 + b.d))))); b.m.position.copy(b.p); b.m.face(ctx.camera); }
    // the finale: each station hops once in order, the title card drops onto the open desk at the end of the route
    stations.forEach((g, k) => { const d = t - (T.finale + k * .14); g.position.y = d > 0 && d < .45 ? .025 * arc(d / .45) : 0; });
    { const td = T.titleDrop - .25, p = seg(t, td, T.titleDrop), d = t - T.titleDrop; bigTitle.visible = t >= td; bigTitle.position.y = (1 - ei(p)) * .6 + (d > 0 && d < .35 ? .012 * Math.sin(Math.PI * d / .35) * (1 - d / .35) : 0);
      const sq = d > 0 && d < .2 ? 1 - .25 * Math.sin(Math.PI * d / .2) : 1; bigTitle.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); }
    tent.scale.setScalar(Math.max(.001, 1 - ss(seg(t, 7.0, 7.3))) );
    rings.forEach(({ m, r }) => { const d = t - r.t, on = d > 0 && d < 1.1; m.visible = on; if (on) { m.scale.setScalar(.06 + d * .3); m.material.opacity = .55 * (1 - d / 1.1); } });
  };
}
