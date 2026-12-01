// Layar Event Tradix — Mascot Screencast (Lemo-Opuscar), vertical 1080×1920, canvas 2D, pure function of t.
// A phone screen floats on wallpaper; the cursor is the user, Tixi (a big-pixel coin-bot) is the help acting inside the hi-res UI.
// The app screens are generic (not copies of BingX or Instagram): profile → daftar → verifikasi → DM admin → event → hadiah → trading aman → end.
import { clamp, lerp, seg, ss, eo, ei, eio, back, hash, TAU } from '/core/lib.js';

export const W = 1080, H = 1920, DUR = 66.0, BEAT = .5;
const C = { ink: '#16181d', mute: '#7b8190', line: '#e6e8ee', bg: '#f7f8fa', card: '#ffffff', accent: '#2F7BEA', accent2: '#1d5cc0', green: '#2fa36b', red: '#e0483e', gold: '#f2b632', wall0: '#cfd9f3', wall1: '#f3dfe8' };
const F = (px, wt = 600, fam = 'Inter') => `${wt} ${px}px ${fam}`;
const SX = 90, SY = 170, U = 3;            // phone screen origin on the frame and UI scale (UI is designed in 300 × 520 units)

// ── timeline ──
export const T = {
  born: 2.0, onLink: 3.0, tap: 7.5,
  type: [8.4, 9.6], pw: [9.6, 10.1], jumpBtn: [10.15, 10.45], stomp: 10.5,
  scan: [11.9, 13.2], ok: 13.5,
  msg: [15.9, 17.4], send: 17.75,
  bar1: [22.5, 24.5], entry: 25.25,
  vouch: 28.5, gold: 32.0, tee: 34.25,
  bar2: [37.25, 39.5], prize20: 40.0,
  r1: 44.4, r1on: 45.5, r2: 47.3, r2on: 48.0, r3: 49.4, lever: [52.5, 53.5],
  title: 55.0, land: 57.0, sleep: 63.4,
};
const SCREENS = [['prof', 0], ['daftar', 7.75], ['verif', 11.0], ['dm', 14.5], ['event', 20.5], ['prize', 27.25], ['event2', 36.75], ['safe', 41.5], ['end', 54.5]];
const CHAP = [[0, 'CARA IKUT', '01'], [20.5, 'HADIAH', '02'], [41.5, 'TRADING AMAN', '03']];
const screenAt = t => SCREENS.reduce((a, s, i) => t >= s[1] ? i : a, 0);

let g;
const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
function txt(s, x, y, px, col = C.ink, wt = 600, align = 'left', fam = 'Inter') { g.font = F(px, wt, fam); g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); return g.measureText(s).width; }
const money = n => '$' + Math.round(n).toLocaleString('en-US');

// ── the screens (UI units, 300 × 520) ──
function statusBar(title, back = true) {
  txt('9:41', 18, 14, 9.5, C.ink, 700); for (let i = 0; i < 4; i++) { g.fillStyle = C.ink; g.fillRect(244 + i * 4, 18 - (i + 1) * 2.4, 3, (i + 1) * 2.4); } rr(264, 9, 18, 9, 2.5); g.strokeStyle = C.ink; g.lineWidth = 1.2; g.stroke(); g.fillRect(266, 11, 12, 5);
  if (back) txt('‹', 14, 44, 22, C.accent, 500); txt(title, back ? 32 : 18, 45, 15, C.ink, 800);
  g.fillStyle = C.line; g.fillRect(0, 64, 300, 1);
}
function prof(t) {
  statusBar('@tradixcommunity', false);
  const born = t >= T.born; g.fillStyle = C.accent; g.beginPath(); g.arc(52, 112, 30, 0, TAU); g.fill();
  if (!born || t > T.born + .6) txt('T', 52, 113, 28, '#fff', 800, 'center'); else { g.strokeStyle = '#fff'; g.setLineDash([3, 3]); g.lineWidth = 1.5; g.strokeRect(44, 104, 16, 16); g.setLineDash([]); }
  txt('Tradix Community', 96, 100, 13, C.ink, 800); txt('Komunitas trading', 96, 120, 10.5, C.mute, 600);
  const press = t > T.tap - .03 && t < T.tap + .2; rr(18, 156, 264, 44, 22); g.fillStyle = press ? C.accent2 : C.accent; g.fill();
  txt('Link di bio', 150, 178.5, 13.5, '#fff', 800, 'center');
  txt('bingxdao.com/partner/Tradixcommunity', 150, 216, 8.6, C.mute, 600, 'center', 'JetBrains Mono');
  for (let i = 0; i < 9; i++) { rr(18 + (i % 3) * 89, 236 + Math.floor(i / 3) * 89, 86, 86, 6); g.fillStyle = ['#e3e9f6', '#f1e6ee', '#e2f0e7', '#f5ecdf', '#e4eef5', '#efe7dc', '#e8e4f3', '#e0ecf0', '#f3e9e2'][i]; g.fill(); }
}
function field(y, label, val, on) { txt(label, 18, y - 12, 9, C.mute, 700, 'left', 'JetBrains Mono'); rr(18, y, 264, 38, 10); g.lineWidth = on ? 2 : 1.2; g.strokeStyle = on ? C.accent : '#cfd4dd'; g.stroke(); if (val) txt(val, 30, y + 19.5, 12.5, C.ink, 600); if (on) { g.fillStyle = C.accent; g.fillRect(30 + (val ? (g.font = F(12.5), g.measureText(val).width) : 0) + 1, y + 11, 1.6, 17); } }
function daftar(t) {
  statusBar('Daftar akun');
  txt('bingxdao.com/partner/Tradixcommunity', 150, 80, 8.2, C.mute, 600, 'center', 'JetBrains Mono');
  const em = 'kamu@email.com', n = Math.floor(seg(t, ...T.type) * em.length + .001), pw = Math.floor(seg(t, ...T.pw) * 8 + .001);
  field(128, 'EMAIL', em.slice(0, n), t >= T.type[0] - .3 && t < T.type[1]); field(196, 'PASSWORD', '•'.repeat(pw), t >= T.pw[0] && t < T.stomp);
  txt('Daftar lewat link partner Tradix', 18, 258, 10, C.mute, 600);
  const done = t >= T.stomp; rr(18, 280, 264, 46, 23); g.fillStyle = done ? C.green : C.accent; g.fill(); txt(done ? 'Akun dibuat ✓' : 'Daftar', 150, 303.5, 14, '#fff', 800, 'center');
}
function verif(t) {
  statusBar('Verifikasi akun');
  const sharp = t >= 11.6; g.save(); if (!sharp) g.filter = 'blur(3px)';
  rr(18, 84, 264, 150, 14); g.fillStyle = '#eef3fb'; g.fill(); g.fillStyle = '#bdd0ee'; g.beginPath(); g.arc(70, 140, 26, 0, TAU); g.fill(); rr(46, 172, 48, 30, 8); g.fill();
  for (let i = 0; i < 4; i++) { rr(116, 116 + i * 24, 140 - i * 22, 10, 5); g.fillStyle = '#c9d3e3'; g.fill(); }
  g.restore();
  const ok = t >= T.ok, sp = seg(t, ...T.scan);
  rr(18, 252, 264, 64, 14); g.fillStyle = ok ? '#e6f5ed' : '#f3f5f9'; g.fill();
  if (ok) { g.fillStyle = C.green; g.beginPath(); g.arc(46, 284, 15, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(39, 284); g.lineTo(44, 290); g.lineTo(54, 278); g.stroke(); txt('Akun aktif', 72, 284, 14, C.green, 800); }
  else { g.strokeStyle = '#dde2ea'; g.lineWidth = 3.5; g.beginPath(); g.arc(46, 284, 13, 0, TAU); g.stroke(); g.strokeStyle = C.accent; g.beginPath(); g.arc(46, 284, 13, -1.57, -1.57 + TAU * sp); g.stroke(); txt(sp > 0 ? 'Memeriksa data…' : 'Menunggu dokumen', 72, 284, 13, C.mute, 700); }
}
const ADMINS = ['@tradixcommunity', '@zeeeeerrr_rr', '@kenzosanda', '@888qzr'];
function dm(t) {
  statusBar('Pesan');
  ADMINS.forEach((a, i) => { const y = 78 + i * 70;
    g.fillStyle = ['#2F7BEA', '#ef7fa9', '#2fa36b', '#f2b632'][i]; g.beginPath(); g.arc(42, y + 30, 21, 0, TAU); g.fill(); txt(a[1].toUpperCase(), 42, y + 31, 16, '#fff', 800, 'center');
    txt(a, 74, y + 22, 13.5, C.ink, 800); txt(i ? 'Admin Tradix' : 'Admin · akun resmi', 74, y + 41, 10, C.mute, 600);
    g.fillStyle = C.line; g.fillRect(74, y + 64, 208, 1); });
  const m = 'Halo admin, mau ikut event!', n = Math.floor(seg(t, ...T.msg) * m.length + .001), sent = t >= T.send;
  if (sent) { const p = back(seg(t, T.send, T.send + .3), 1.6); g.save(); g.translate(282, 410); g.scale(p, p); g.font = F(11.5, 700); const w = g.measureText(m).width + 24; rr(-w, -16, w, 32, 14); g.fillStyle = C.accent; g.fill(); txt(m, -w + 12, 0, 11.5, '#fff', 700); g.restore(); txt('Terkirim ✓', 282, 438, 9, C.mute, 700, 'right'); }
  rr(14, 466, 232, 38, 19); g.fillStyle = '#eef0f4'; g.fill(); txt(sent ? 'Tulis pesan…' : (n ? m.slice(0, n) : 'Tulis pesan…'), 28, 485, 11.5, sent || !n ? '#9aa1ae' : C.ink, 600);
  g.fillStyle = C.accent; g.beginPath(); g.arc(268, 485, 17, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(261, 477); g.lineTo(277, 485); g.lineTo(261, 493); g.closePath(); g.fill();
}
const LOGMAX = Math.log10(500000), volU = a => a <= 1 ? 0 : clamp(Math.log10(a) / LOGMAX);
function volAt(t) { if (t < T.bar1[0]) return 0; if (t < T.bar2[0]) return 5000 * eo(seg(t, ...T.bar1)); return 5000 + 495000 * ei(seg(t, ...T.bar2)) ** .6; }
const BAR = { x: 24, y: 190, w: 252, h: 14 };
function event(t) {
  statusBar('Tradix Trading Event');
  txt('BingX × Tradix Community', 18, 84, 10.5, C.mute, 700); txt('1 – 14 Desember 2026', 18, 102, 13, C.ink, 800);
  rr(14, 120, 272, 206, 16); g.fillStyle = C.card; g.fill(); g.strokeStyle = C.line; g.lineWidth = 1; g.stroke();
  const a = volAt(t), s = Math.round(a / (a < 10000 ? 50 : 5000)) * (a < 10000 ? 50 : 5000);
  txt('Volume trading kamu', 28, 142, 10.5, C.mute, 700); txt(money(s), 28, 168, 26, s >= 500000 ? C.accent : C.ink, 800);
  rr(BAR.x, BAR.y, BAR.w, BAR.h, 7); g.fillStyle = '#e8ebf1'; g.fill(); const u = volU(s); if (u > 0) { rr(BAR.x, BAR.y, Math.max(BAR.h, BAR.w * u), BAR.h, 7); g.fillStyle = C.accent; g.fill(); }
  [[5000, '$5,000', '1 entry lucky draw'], [500000, '$500,000', 'hadiah $20']].forEach(([v, l1, l2]) => { const x = BAR.x + BAR.w * volU(v), hit = s >= v, al = v > 100000 ? 'right' : 'center'; g.fillStyle = hit ? C.accent : '#aab1bf'; g.fillRect(x - 1, BAR.y - 6, 2, BAR.h + 12); txt(l1, x, 230, 12, hit ? C.accent : C.ink, 800, al); txt(l2, x, 247, 9.5, C.mute, 600, al); });
  // badges
  if (t >= T.entry && t < T.prize20) { const p = back(seg(t, T.entry, T.entry + .3), 1.8); g.save(); g.translate(150, 290); g.scale(p, p); rr(-92, -17, 184, 34, 17); g.fillStyle = C.gold; g.fill(); txt('🎟', -74, 1, 13, C.ink, 600, 'center'); txt('1 ENTRY LUCKY DRAW', 6, 1, 11, C.ink, 800, 'center'); g.restore(); }
  if (t >= T.prize20) { const p = back(seg(t, T.prize20, T.prize20 + .3), 1.8); g.save(); g.translate(150, 290); g.scale(p, p); rr(-80, -17, 160, 34, 17); g.fillStyle = C.accent; g.fill(); txt('HADIAH $20 ✓', 0, 1, 12, '#fff', 800, 'center'); g.restore(); }
  txt('Info & cara ikut: DM admin Tradix', 150, 350, 10, C.mute, 600, 'center');
}
const PRIZES = [['5–10 Bonus Voucher', 'total $20', C.accent], ['$50 Voucher', '1 peserta beruntung', C.gold], ['BingX T-shirt', 'kaos resmi', '#2b3550']];
function prize(t) {
  statusBar('Hadiah Lucky Draw');
  txt('Cukup volume $5,000 untuk 1 entry', 18, 84, 10.5, C.mute, 700);
  [T.vouch, T.gold, T.tee].forEach((t0, i) => { if (t < t0) return; const p = eo(seg(t, t0, t0 + .3)), y = 104 + i * 96;
    g.save(); g.translate((1 - p) * 300, 0); rr(14, y, 272, 84, 16); g.fillStyle = C.card; g.fill(); g.strokeStyle = C.line; g.lineWidth = 1; g.stroke();
    rr(26, y + 14, 56, 56, 12); g.fillStyle = PRIZES[i][2]; g.fill(); txt(['%', '$50', '👕'][i], 54, y + 43, i === 1 ? 15 : 22, '#fff', 800, 'center');
    txt(PRIZES[i][0], 96, y + 34, 15, C.ink, 800); txt(PRIZES[i][1], 96, y + 56, 11, C.mute, 600); g.restore(); });
}
function toggle(x, y, on) { rr(x, y, 44, 24, 12); g.fillStyle = on ? C.green : '#cfd4dd'; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + (on ? 32 : 12), y + 12, 9.5, 0, TAU); g.fill(); }
function safe(t) {
  statusBar('Trading aman');
  const rows = [[T.r1, '1  Jangan overtrading', 'Batasi order, ikuti trading plan', t >= T.r1on], [T.r2, '2  Pasang stop loss', 'Selalu aktif di tiap posisi', t >= T.r2on], [T.r3, '3  Kelola risiko & leverage', 'Pakai dana yang siap kamu tanggung', null]];
  rows.forEach(([t0, a, b, on], i) => { if (t < t0) return; const p = eo(seg(t, t0, t0 + .3)), y = 80 + i * 110; g.save(); g.globalAlpha = p; g.translate(0, (1 - p) * 20);
    rr(14, y, 272, 98, 16); g.fillStyle = C.card; g.fill(); g.strokeStyle = C.line; g.lineWidth = 1; g.stroke();
    txt(a, 28, y + 26, 13.5, C.ink, 800); txt(b, 28, y + 48, 10, C.mute, 600);
    if (on !== null) toggle(226, y + 60, on);
    else { const u = eo(seg(t, ...T.lever)); rr(28, y + 72, 200, 6, 3); g.fillStyle = '#e8ebf1'; g.fill(); const kx = lerp(228, 28, u); g.fillStyle = u > .95 ? C.green : C.red; g.beginPath(); g.arc(kx, y + 75, 9, 0, TAU); g.fill(); txt(u > .95 ? '5x' : Math.round(lerp(100, 5, u)) + 'x', 270, y + 75, 13, u > .95 ? C.green : C.red, 800, 'right'); }
    g.restore(); });
}
function end(t) {
  statusBar('Tradix Community', false);
  const p = eo(seg(t, T.title, T.title + .5));
  g.save(); g.globalAlpha = p;
  txt('Trade smart.', 150, 180, 31, C.ink, 800, 'center'); txt('Stay consistent.', 150, 222, 31, C.accent, 800, 'center');
  txt('TRADIX TRADING EVENT · 1–14 DES 2026', 150, 266, 9.5, C.mute, 700, 'center', 'JetBrains Mono');
  rr(60, 296, 180, 40, 20); g.fillStyle = C.accent; g.fill(); txt('@tradixcommunity', 150, 316.5, 12.5, '#fff', 800, 'center');
  txt('Trading kripto berisiko.', 150, 380, 11, C.mute, 600, 'center'); txt('Bukan ajakan investasi.', 150, 398, 11, C.mute, 600, 'center');
  g.restore();
}
const DRAW = { prof, daftar, verif, dm, event, event2: event, prize, safe, end };

// ── Tixi: a big-pixel sprite (6 UI units per pixel ≈ 18 px on screen) ──
const SPR = ['....yy....', '....dd....', '..BBBBBB..', '.BWWWWWWB.', 'BWWEWWEWWB', 'BWWEWWEWWB', 'BWWWWWWWWB', 'BWPWMMWPWB', '.BWWWWWWB.', '..BBBBBB..', '..L....L..'];
const SPAL = { B: '#2F7BEA', W: '#ffffff', y: '#f2c14e', d: '#9aa3b2', P: '#f5a3b8', M: '#33405a', E: '#111', L: '#1d4fa8' };
const PX = 4.0;   // UI units per sprite pixel
function tixi(x, y, { sq = 1, look = 0, blink = false, cheer = false, sleep = false, flip = 1, a = 1 } = {}) {   // (x, y) = feet centre, UI units
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(Math.round(x / (PX / 2)) * (PX / 2), Math.round(y / (PX / 2)) * (PX / 2)); g.scale(flip / Math.sqrt(sq), sq);
  const w = SPR[0].length * PX, h = SPR.length * PX;
  SPR.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '.') return; let col = SPAL[ch];
    if (ch === 'E') { if (blink || sleep) col = j === 5 ? '#111' : '#fff'; }
    g.fillStyle = col; g.fillRect(-w / 2 + i * PX + (ch === 'E' ? look * PX * .5 : 0), -h + j * PX, PX + .05, PX + .05); }));
  if (cheer) { g.fillStyle = SPAL.B; g.fillRect(-w / 2 - PX, -h + 2 * PX, PX, 3 * PX); g.fillRect(w / 2, -h + 2 * PX, PX, 3 * PX); }
  g.restore();
  if (sleep) { const k = (Date.now ? 0 : 0); }
}
// Tixi's path: segments of (stand on an edge) and (jump between edges), in UI units, per screen
const J = (t0, t1, a, b, h = 40) => ({ t0, t1, a, b, h });
const PATH = [
  // prof: born from the avatar letter, hops onto the link button, waits; on the tap it jumps off-screen right with the transition
  { scr: 0, stand: [[2.6, [210, 156]]], jumps: [J(T.born, 2.6, [52, 112], [210, 156], 50), J(T.tap + .05, T.tap + .45, [210, 156], [330, 120], 60)] },
  { scr: 1, stand: [[7.9, [236, 128]]], jumps: [J(7.75, 8.25, [-30, 200], [236, 128], 60), J(T.jumpBtn[0], T.jumpBtn[1], [236, 128], [236, 280], 30)] },
  { scr: 2, stand: [[11.3, [40, 116]]], jumps: [J(11.0, 11.5, [-30, 200], [40, 116], 60)], run: [T.scan[0], T.scan[1], [[128, 116], [236, 140], [200, 164], [160, 188], [250, 252]]] },
  { scr: 3, stand: [[15.0, [200, 466]]], jumps: [J(14.6, 15.1, [-30, 300], [200, 466], 70)] },
  { scr: 4, stand: [[21.0, [BAR.x + 6, BAR.y]]], jumps: [J(20.6, 21.1, [-30, 120], [BAR.x + 6, BAR.y], 60)], ride: true },
  { scr: 5, jumps: [J(27.5, 27.9, [-30, 90], [250, 104], 60), J(T.gold - .4, T.gold + .05, [250, 104], [250, 200], 40), J(T.tee - .4, T.tee + .05, [250, 200], [250, 296], 40)] },
  { scr: 6, ride: true, jumps: [J(36.9, 37.3, [-30, 120], [BAR.x + BAR.w * volU(5000), BAR.y], 60)] },
  { scr: 7, jumps: [J(41.7, 42.2, [-30, 200], [248, 80], 60), J(T.r1on - .35, T.r1on, [248, 80], [248, 140], 30), J(T.r2 + .3, T.r2on, [248, 140], [248, 250], 50), J(T.r3 + .1, T.r3 + .6, [248, 250], [200, 300], 50)], push: true },
  { scr: 8, jumps: [J(T.land - .5, T.land, [150, 520], [150, 150], 120)] },
];
function tixiAt(t, si) {
  const P = PATH.find(p => p.scr === si); if (!P) return null;
  let pos = null, air = null, last = null;
  for (const j of P.jumps) { if (t >= j.t1) { pos = j.b; last = j.t1; continue; } if (t >= j.t0) { const u = seg(t, j.t0, j.t1); pos = [lerp(j.a[0], j.b[0], u), lerp(j.a[1], j.b[1], u) - j.h * 4 * u * (1 - u)]; air = u; } break; }
  if (P.run && t >= P.run[0] && t < P.run[1] + .4) { const pts = P.run[2], u = seg(t, P.run[0], P.run[1]) * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(u)), f = u - k; pos = [lerp(pts[k][0], pts[k + 1][0], f), lerp(pts[k][1], pts[k + 1][1], f) - 10 * Math.abs(Math.sin(f * Math.PI))]; air = null; }
  if (P.run && t >= P.run[1] + .4) pos = P.run[2][P.run[2].length - 1];
  if (P.ride && air === null && pos) { const a = volAt(t), x = BAR.x + Math.max(6, BAR.w * volU(a)); pos = [Math.max(pos[0], x - 4), BAR.y]; }
  if (P.push && t >= T.lever[0] && t < T.lever[1] + .6) { const u = eo(seg(t, ...T.lever)); pos = [Math.min(200, lerp(228, 28, u)), 300]; }
  if (si === 0 && t < T.born) return null;
  return { pos, air, last };
}

// ── camera: zoom ≥ 1 into the screen, keys in screen-UI units ──
const CAM = [[0, 150, 260, 1.0], [1.5, 120, 170, 1.12], [3.5, 150, 200, 1.06], [7.2, 150, 190, 1.12], [7.8, 150, 230, 1.0], [8.3, 150, 190, 1.1], [10.3, 150, 260, 1.1], [11.1, 150, 220, 1.0], [12.0, 150, 200, 1.08], [14.4, 150, 260, 1.0], [15.2, 150, 260, 1.0], [17.5, 150, 300, 1.04], [19.0, 150, 260, 1.0],
  [20.6, 150, 220, 1.0], [22.3, 150, 210, 1.1], [25.0, 150, 250, 1.15], [26.5, 150, 230, 1.05], [27.4, 150, 230, 1.0], [35.5, 150, 240, 1.0], [37.0, 150, 220, 1.08], [39.8, 150, 250, 1.15], [41.0, 150, 230, 1.03],
  [41.6, 150, 230, 1.0], [44.5, 150, 180, 1.1], [47.2, 150, 240, 1.1], [49.4, 150, 320, 1.12], [54.0, 150, 300, 1.08], [54.6, 150, 260, 1.0], [62.0, 150, 260, 1.0], [66, 150, 260, 1.0]];
function cam(t) { let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1][0]) i++; const a = CAM[i], b = CAM[i + 1], u = eio(seg(t, a[0], b[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; }

// ── cursor (the user) ──
const CUR = [[6.2, 330, 600], [7.3, 150, 178], [7.7, 150, 178], [8.2, 150, 147], [10.0, 150, 147], [10.6, 330, 600], [15.4, 330, 600], [15.8, 120, 485], [17.5, 120, 485], [17.7, 268, 485], [18.4, 330, 600]];
const CLICKS = [T.tap, 8.25, 15.85, T.send];
function cursorAt(t) { if (t < CUR[0][0] || t > CUR[CUR.length - 1][0]) return null; let i = 0; while (i < CUR.length - 2 && t >= CUR[i + 1][0]) i++; const a = CUR[i], b = CUR[i + 1], u = eio(seg(t, a[0], b[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; }

// ── overlays: chapter pill, key HUD, caption pill ──
let CUES = [];
export function setCues(c) { CUES = c; }
function glass(x, y, w, h, r) { rr(x, y, w, h, r); g.fillStyle = 'rgba(28,30,38,.72)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; g.stroke(); }
function overlays(t) {
  const ch = CHAP.reduce((a, c) => t >= c[0] ? c : a, CHAP[0]);
  if (t > .3 && t < 54.4) { g.font = F(34, 700); const w = g.measureText(ch[1]).width + 130; const p = eo(seg(t, ch[0] + .1, ch[0] + .4)); g.save(); g.globalAlpha = p; glass(40, 60, w, 70, 35); txt(ch[2], 78, 96, 30, '#8fb6ff', 800, 'left', 'JetBrains Mono'); txt(ch[1], 128, 96, 34, '#fff', 700); g.restore(); }
  // keystroke HUD while typing
  const typing = [[T.type, 'kamu@email.com'], [T.pw, '••••••••'], [T.msg, 'Halo admin, mau ikut event!']].find(([r]) => t >= r[0] && t < r[1] + .5);
  if (typing) { const [r, s] = typing, n = Math.floor(seg(t, ...r) * s.length + .001), k = s[Math.max(0, n - 1)] || ''; const show = k === ' ' ? '␣' : k; glass(W - 200, 1450, 140, 110, 22); txt(show, W - 130, 1506, 54, '#fff', 700, 'center', 'JetBrains Mono'); }
  // ▶▶ time-lapse tag while the volume races to $500,000
  if (t >= T.bar2[0] && t < T.bar2[1]) { const on = Math.floor(t * 4) % 2; g.save(); g.globalAlpha = .6 + .4 * on; glass(W - 250, 60, 210, 70, 35); txt('▶▶ 8×', W - 145, 96, 34, '#fff', 800, 'center'); g.restore(); }
  const c = CUES.find(c => t >= c.t0 - .05 && t < c.t1 + .1);
  if (c && t < 58.8) { g.font = F(46, 700); const w = Math.min(1020, g.measureText(c.text).width + 90), p = eo(seg(t, c.t0 - .05, c.t0 + .12)); g.save(); g.globalAlpha = p; glass(W / 2 - w / 2, 1640, w, 100, 50); g.fillStyle = C.accent; g.beginPath(); g.arc(W / 2 - w / 2 + 40, 1690, 9, 0, TAU); g.fill(); txt(c.text, W / 2 + 14, 1691, 46, '#fff', 700, 'center'); g.restore(); }
}

export function renderFilm(ctx, t) {
  g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none';
  // wallpaper
  const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, C.wall0); gr.addColorStop(1, C.wall1); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 3; i++) { g.fillStyle = ['rgba(47,123,234,.10)', 'rgba(242,182,50,.10)', 'rgba(239,127,169,.10)'][i]; g.beginPath(); g.arc([180, 920, 300][i], [300, 900, 1600][i], [420, 520, 380][i], 0, TAU); g.fill(); }
  const [cx, cy, z] = cam(t);
  // camera transform: UI point (cx, cy) goes to frame (W/2, 860)
  g.save(); g.translate(W / 2, 860); g.scale(z * U, z * U); g.translate(-cx, -cy);
  // the phone body + screen
  g.save(); g.shadowColor = 'rgba(30,40,70,.28)'; g.shadowBlur = 40; g.shadowOffsetY = 14; rr(-14, -14, 328, 548, 46); g.fillStyle = '#15171c'; g.fill(); g.restore();
  rr(0, 0, 300, 520, 34); g.save(); g.clip(); g.fillStyle = C.bg; g.fillRect(0, 0, 300, 520);
  const si = screenAt(t), prev = si > 0 ? si - 1 : 0, ts = SCREENS[si][1], tr = seg(t, ts, ts + .3), slide = eio(tr);
  if (tr < 1 && si > 0) { g.save(); g.translate(-300 * slide, 0); DRAW[SCREENS[prev][0]](t); g.restore(); }
  g.save(); g.translate(si > 0 ? 300 * (1 - slide) : 0, 0); DRAW[SCREENS[si][0]](t);
  // spotlight freezes (vignette) on the promises
  for (const [tf, x, y, r] of [[T.entry + .1, 150, 290, 110], [T.prize20 + .1, 150, 290, 100]]) { const d = t - tf; if (d > 0 && d < 1.6) { const a = .45 * Math.min(1, d / .2) * (1 - seg(d, 1.3, 1.6)); const vg = g.createRadialGradient(x, y, r * .6, x, y, r * 2.6); vg.addColorStop(0, 'rgba(10,12,20,0)'); vg.addColorStop(1, `rgba(10,12,20,${a})`); g.fillStyle = vg; g.fillRect(0, 0, 300, 520); } }
  // Tixi
  const tx = tixiAt(t, si);
  if (tx && tx.pos) {
    const land = tx.last != null && t - tx.last < .2 ? 1 - .3 * Math.sin(Math.PI * (t - tx.last) / .2) : 1;
    const breathe = 1 - .03 * Math.max(0, 1 - ((t % BEAT) / BEAT) * 4);
    const stretch = tx.air != null ? 1 + .12 * Math.sin(Math.PI * tx.air) : 1;
    const cheer = [T.stomp, T.ok, T.send, T.entry, T.prize20, T.r1on, T.r2on, T.lever[1], T.land].some(h => t > h && t < h + .5);
    const sleep = t >= T.sleep;
    tixi(tx.pos[0], tx.pos[1], { sq: land * breathe * stretch, look: si === 3 ? -1 : si === 4 || si === 6 ? 1 : 0, blink: (t % 3.1) < .1, cheer, sleep, flip: 1 });
    // dust on landings
    if (tx.last != null && t - tx.last < .3) { const d = (t - tx.last) / .3; g.fillStyle = `rgba(150,160,180,${1 - d})`; for (const s of [-1, 1]) g.fillRect(tx.pos[0] + s * (18 + 14 * d) - 2, tx.pos[1] - 4 - 6 * d, 4, 4); }
    if (sleep) { const k = ((t - T.sleep) % 1.2) / 1.2; txt('z', tx.pos[0] + 22 + 8 * k, tx.pos[1] - 40 - 18 * k, 12 + 6 * k, C.mute, 800, 'center', 'JetBrains Mono'); }
  }
  // the avatar outline Tixi leaves behind (match-cut origin)
  g.restore(); g.restore();
  // cursor (in UI space, above the screen)
  const cu = cursorAt(t);
  if (cu) { const press = CLICKS.some(c => t > c - .04 && t < c + .12) ? .86 : 1; g.save(); g.translate(cu[0], cu[1]); g.scale(press, press); g.fillStyle = '#111'; g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 22); g.lineTo(6, 17); g.lineTo(10, 26); g.lineTo(14, 24); g.lineTo(10, 15); g.lineTo(17, 15); g.closePath(); g.fill(); g.stroke();
    for (const c of CLICKS) { const d = t - c; if (d > 0 && d < .35) { g.strokeStyle = `rgba(47,123,234,${1 - d / .35})`; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 8 + 30 * d, 0, TAU); g.stroke(); } } g.restore(); }
  g.restore();
  // dim at the very end
  if (t > T.sleep) { g.fillStyle = `rgba(10,12,20,${.35 * seg(t, T.sleep, DUR - .3)})`; g.fillRect(0, 0, W, H); }
  overlays(t);
  if (t > DUR - .4) { g.fillStyle = `rgba(0,0,0,${seg(t, DUR - .4, DUR)})`; g.fillRect(0, 0, W, H); }
}

export function buildEvents() {
  const ev = [], add = (t, type, x = {}) => ev.push({ t: +t.toFixed(4), type, ...x });
  SCREENS.slice(1).forEach(([, t]) => add(t, 'swish'));
  CHAP.forEach(([t], i) => i && add(t, 'chapter'));
  PATH.forEach(p => p.jumps.forEach(j => { add(j.t0, 'jump'); add(j.t1, 'land'); }));
  add(T.born, 'born');
  CLICKS.forEach(t => add(t, 'click'));
  for (const [r, s] of [[T.type, 14], [T.pw, 8], [T.msg, 27]]) for (let i = 0; i < s; i++) add(r[0] + (r[1] - r[0]) * i / s + (hash(i * 3.1 + s) - .5) * .02, 'key', { k: i });
  add(T.stomp, 'stomp'); add(T.stomp + .05, 'chime');
  for (let k = 0; k < 6; k++) add(T.scan[0] + k * .25, 'step', { k }); add(T.ok, 'chime');
  add(T.send, 'send');
  for (let k = 0; k < 16; k++) add(T.bar1[0] + k * .125, 'tick', { k }); add(T.entry, 'badge'); add(T.entry, 'freeze');
  [T.vouch, T.gold, T.tee].forEach((t, i) => add(t, 'pop', { k: i }));
  for (let k = 0; k < 18; k++) add(T.bar2[0] + k * .125, 'tick', { k }); add(T.prize20, 'badge'); add(T.prize20, 'freeze');
  [T.r1, T.r2, T.r3].forEach((t, i) => add(t, 'pop', { k: i })); add(T.r1on, 'toggle'); add(T.r2on, 'toggle'); add(T.lever[0], 'slide'); add(T.lever[1], 'chime');
  add(T.title, 'title'); add(T.land, 'stomp');
  return ev;
}
export function texts(t) {
  const out = [], si = screenAt(t);
  if (si === 3 && t > 15.0) out.push({ id: 'admins', text: ADMINS.join(' '), x0: 100, y0: 200, x1: 1000, y1: 1200 });
  if (si === 5) [T.vouch, T.gold, T.tee].forEach((t0, i) => t >= t0 + .3 && out.push({ id: 'prize' + i, text: PRIZES[i].join(' '), x0: 100, y0: 300 + i * 290, x1: 1000, y1: 540 + i * 290 }));
  if (si === 8 && t > T.title + .5) out.push({ id: 'end', text: 'Trade smart. Stay consistent. TRADIX TRADING EVENT · 1–14 DES 2026 @tradixcommunity Trading kripto berisiko. Bukan ajakan investasi.', x0: 100, y0: 300, x1: 1000, y1: 1400 });
  return out;
}
