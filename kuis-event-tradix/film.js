// Kuis Event Tradix — Rhythm Game Show (Lemo-Opuscar), vertical 1080×1920, canvas 2D, pure function of t.
// Seven rounds on a 120 bpm grid, cued to the user's VO: 3 langkah → Daftar → Verifikasi → DM Admin → Volume → Hadiah → $500K → Trading aman → group photo.
import { clamp, lerp, seg, ss, eo, ei, back, hash, TAU } from '/core/lib.js';

export const W = 1080, H = 1920, DUR = 66.0, BEAT = .5;
const INK = '#1b1530', WHITE = '#ffffff', CREAM = '#fff4dc';
const HUE = { yellow: '#ffd23f', orange: '#ff9f43', red: '#ff5d5d', pink: '#ff7eb6', green: '#3ccf7a', lime: '#b6e94a', sky: '#5cc8ff', blue: '#3d7bff', navy: '#23305e', gold: '#ffc83d', purple: '#9b6bff', teal: '#22c3b5' };
const light = (h, k = .18) => { const n = parseInt(h.slice(1), 16), f = c => Math.round(c + (255 - c) * k); return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`; };
const dark = (h, k = .25) => { const n = parseInt(h.slice(1), 16), f = c => Math.round(c * (1 - k)); return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`; };
const F = (px, wt = 700) => `${wt} ${px}px Fredoka`;

// ── timeline ──
// rounds: card at c (≈ one bar), play until e; set = background hue + pattern
export const R = [
  { id: 'intro', c: -1, e: 6.75, hue: 'blue', pat: 'rays' },
  { id: 'daftar', n: 1, name: 'DAFTAR', c: 6.75, e: 11.0, hue: 'orange', pat: 'stripes' },
  { id: 'verif', n: 2, name: 'VERIFIKASI', c: 11.0, e: 14.5, hue: 'teal', pat: 'dots' },
  { id: 'admin', n: 3, name: 'DM ADMIN', c: 14.5, e: 20.5, hue: 'pink', pat: 'stripes' },
  { id: 'vol', n: 4, name: 'VOLUME $5,000', c: 20.5, e: 27.25, hue: 'sky', pat: 'dots' },
  { id: 'prize', n: 5, name: 'HADIAH', c: 27.25, e: 37.25, hue: 'purple', pat: 'rays' },
  { id: 'big', n: 6, name: 'VOLUME $500K', c: 37.25, e: 41.5, hue: 'green', pat: 'stripes' },
  { id: 'safe', n: 7, name: 'TRADING AMAN', c: 41.5, e: 54.5, hue: 'navy', pat: 'dots' },
  { id: 'end', c: 54.5, e: DUR, hue: 'yellow', pat: 'rays' },
];
const CARD = .9;
export const T = {
  tixiDrop: 2.0, steps: [4.5, 5.0, 5.5],
  tap: 8.0, type: [8.5, 9.75], pw: [9.75, 10.25], stamp1: 10.5,
  scan: [12.0, 13.25], stamp2: 13.5,
  env: [15.5, 16.25], admins: [16.5, 16.75, 17.0, 17.25], judge3: 19.25,
  count1: [22.5, 24.5], ticket: 25.25,
  vouch: 28.5, gold: 32.0, tee: 34.25,
  count2: [38.25, 39.75], judge6: 40.0,
  rule: [44.0, 47.0, 49.25], cross1: 45.5, check2: 48.0, lever: [52.5, 53.25], judge7: 53.75,
  crowd: [55.0, 55.25, 55.5, 55.75, 56.0], flash: 56.75, photo: 57.0,
};
const roundAt = t => R.reduce((a, r) => (t >= Math.max(0, r.c) ? r : a), R[0]);

// ── drawing kit: flat fills, one ink outline, hard offset shadow ──
let g;
function path(fn) { g.beginPath(); fn(); }
function solid(fn, fill, { sh = 12, lw = 8, ink = INK } = {}) {
  if (sh) { g.save(); g.translate(sh, sh); path(fn); g.fillStyle = ink; g.fill(); g.restore(); }
  path(fn); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = ink; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
}
const rrect = (x, y, w, h, r) => () => g.roundRect(x, y, w, h, r);
function telop(s, x, y, px, fill = WHITE, { align = 'center', rot = 0, sc = 1, a = 1, sh = 0 } = {}) {
  if (a <= 0 || sc <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
  g.font = F(px); g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (sh) { g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = px * .28; g.strokeText(s, sh, sh); g.fillText(s, sh, sh); }
  g.strokeStyle = INK; g.lineWidth = px * .28; g.strokeText(s, 0, 0); g.fillStyle = fill; g.fillText(s, 0, 0);
  g.restore();
}
function plain(s, x, y, px, col = INK, align = 'center', wt = 700) { g.font = F(px, wt); g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }
const popS = (t, t0, d = .25) => t < t0 ? 0 : back(seg(t, t0, t0 + d), 2.2);
const dropY = (t, t0, d = .35) => t < t0 ? -1 : (1 - ei(seg(t, t0 - d, t0)));   // 1 → 0 as it falls, lands at t0
const hit = (t, t0) => { const d = t - t0; return d > 0 && d < .35 ? Math.sin(d * 30) * Math.exp(-d * 9) : 0; };
const hopY = (t, amp = 18, ph = 0) => { const u = ((t + ph) % BEAT) / BEAT; return -amp * 4 * u * (1 - u); };

// sets
function set(t, r) {
  const base = HUE[r.hue], pat = light(base, .16);
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  g.save(); g.fillStyle = pat;
  if (r.pat === 'stripes') { const s = 90, o = (t * 40) % (s * 2); g.translate(-o, 0); for (let x = -H; x < W + H; x += s * 2) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + s, 0); g.lineTo(x + s + H, H); g.lineTo(x + H, H); g.fill(); } }
  else if (r.pat === 'dots') { for (let j = 0; j < 22; j++) for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(i * 100 + (j % 2) * 50, j * 92, 16, 0, TAU); g.fill(); } }
  else { g.translate(W / 2, 760); g.rotate(t * .25); for (let k = 0; k < 16; k++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 2000, k * TAU / 16, (k + .5) * TAU / 16); g.fill(); } }
  g.restore();
  // floor band
  g.fillStyle = dark(base, .22); g.fillRect(0, 1300, W, 620); g.fillStyle = INK; g.fillRect(0, 1294, W, 12);
}

// bean character: body colour = identity
function bean(x, y, s, col, { t = 0, sq = 1, shout = 0, acc = null, look = 0, blink = false, belly = CREAM } = {}) {
  g.save(); g.translate(x, y); g.scale(s / Math.sqrt(sq), s * sq);
  const bw = 150, bh = 190;
  // arms
  const armUp = shout;
  for (const sd of [-1, 1]) {
    const ax = sd * 68, ay = -110, ex = ax + sd * (40 + 10 * (1 - armUp)), ey = ay + lerp(60, -95, armUp);
    g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 34; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ex, ey); g.stroke();
    g.strokeStyle = col; g.lineWidth = 18; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ex, ey); g.stroke();
    solid(() => g.arc(ex, ey, 19, 0, TAU), WHITE, { sh: 0, lw: 7 });
  }
  solid(() => g.roundRect(-bw / 2, -bh, bw, bh, 70), col, { sh: 10 });
  solid(() => g.ellipse(0, -62, 44, 40, 0, 0, TAU), belly, { sh: 0, lw: 6 });
  // face
  for (const sd of [-1, 1]) { g.fillStyle = INK; g.beginPath(); g.ellipse(sd * 28 + look * 6, -138, 11, blink ? 2 : 17, 0, 0, TAU); g.fill(); if (!blink) { g.fillStyle = WHITE; g.beginPath(); g.arc(sd * 28 + look * 6 + 3, -144, 4.5, 0, TAU); g.fill(); } }
  g.fillStyle = INK; g.beginPath(); if (shout > .5) g.ellipse(look * 6, -106, 14, 12, 0, 0, TAU); else { g.lineWidth = 6; g.strokeStyle = INK; g.arc(look * 6, -112, 12, .2, Math.PI - .2); g.stroke(); } g.fill();
  if (acc === 'antenna') { g.lineWidth = 8; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, -bh); g.lineTo(0, -bh - 36); g.stroke(); solid(() => g.arc(0, -bh - 44, 15, 0, TAU), HUE.yellow, { sh: 0, lw: 7 }); }
  if (acc === 'cap') solid(() => { g.moveTo(-60, -bh + 18); g.quadraticCurveTo(0, -bh - 50, 60, -bh + 18); g.lineTo(95, -bh + 22); g.closePath(); }, HUE.red, { sh: 0, lw: 7 });
  if (acc === 'bow') solid(() => { g.moveTo(0, -bh + 4); g.lineTo(-34, -bh - 22); g.lineTo(-34, -bh + 26); g.closePath(); g.moveTo(0, -bh + 4); g.lineTo(34, -bh - 22); g.lineTo(34, -bh + 26); g.closePath(); }, HUE.yellow, { sh: 0, lw: 7 });
  if (acc === 'star') solid(() => star(0, -bh - 30, 26, 11), HUE.gold, { sh: 0, lw: 6 });
  if (acc === 'band') solid(() => g.roundRect(-bw / 2 + 6, -bh + 30, bw - 12, 24, 12), HUE.lime, { sh: 0, lw: 6 });
  g.restore();
}
function star(cx, cy, r1, r2, n = 5, rot = -Math.PI / 2) { for (let k = 0; k < n * 2; k++) { const r = k % 2 ? r2 : r1, a = rot + k * Math.PI / n; k ? g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); }
function burst(x, y, t, t0, col = HUE.yellow, R0 = 120) {
  const d = t - t0; if (d < 0 || d > .5) return; const p = eo(d / .5);
  g.save(); g.globalAlpha = 1 - p; g.strokeStyle = INK; g.lineWidth = 10; g.lineCap = 'round';
  for (let k = 0; k < 10; k++) { const a = k * TAU / 10 + .2, r0 = R0 * (.6 + p), r1 = r0 + 60 * (1 - p) + 20; g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); g.stroke(); }
  g.lineWidth = 8; g.beginPath(); g.arc(x, y, R0 * (.4 + p * 1.1), 0, TAU); g.stroke(); g.restore();
  if (d < .25) { g.save(); g.globalAlpha = 1 - d / .25; solid(() => star(x, y, 70 * (1 + p), 30 * (1 + p), 8), col, { sh: 0, lw: 7 }); g.restore(); }
}
function judge(s, t, t0, d = 1.6, col = HUE.pink, y = 330) {
  if (t < t0 || t > t0 + d) return; const p = popS(t, t0, .3), out = ei(seg(t, t0 + d - .2, t0 + d));
  burst(W / 2, y, t, t0, HUE.yellow, 140);
  telop(s, W / 2, y, 118, col, { rot: -.09, sc: p * (1 - out) * (1 + .06 * hit(t, t0)), sh: 10 });
}
function banner(t, r) {   // corner sticker: round name
  if (!r.n || t < r.c + CARD) return;
  const p = popS(t, r.c + CARD, .25);
  g.save(); g.translate(60, 150); g.rotate(-.05); g.scale(p, p);
  g.font = F(44); const w = g.measureText(r.name).width + 150;
  solid(rrect(0, -44, w, 88, 44), WHITE, { sh: 10, lw: 7 });
  solid(() => g.arc(44, 0, 30, 0, TAU), HUE[r.hue], { sh: 0, lw: 6 }); telop(String(r.n), 44, 2, 40, WHITE);
  plain(r.name, 92, 3, 44, INK, 'left'); g.restore();
}
function roundCard(t, r) {   // a one-bar card that flies in on the jingle
  if (!r.n || t < r.c || t >= r.c + CARD) return;
  const p = back(seg(t, r.c, r.c + .22), 1.8), out = ei(seg(t, r.c + CARD - .14, r.c + CARD));
  g.save(); g.translate(W / 2 + out * 1200, 820 - (1 - p) * 1300); g.rotate(-.04 + .04 * p);
  solid(rrect(-430, -300, 860, 600, 60), HUE[r.hue], { sh: 18, lw: 10 });
  solid(rrect(-390, -260, 780, 520, 44), CREAM, { sh: 0, lw: 7 });
  telop('RONDE ' + r.n, 0, -120, 96, HUE.yellow);
  g.font = F(r.name.length > 10 ? 92 : 116); plain(r.name, 0, 60, r.name.length > 10 ? 92 : 116, INK);
  g.restore();
}

// props
function phone(x, y, s, draw) {
  g.save(); g.translate(x, y); g.scale(s, s);
  solid(rrect(-190, -330, 380, 660, 54), INK, { sh: 14, lw: 0 });
  g.fillStyle = WHITE; g.beginPath(); g.roundRect(-170, -306, 340, 612, 40); g.fill();
  g.fillStyle = INK; g.beginPath(); g.roundRect(-46, -294, 92, 18, 9); g.fill();
  draw(); g.restore();
}
function field(x, y, w, label, val, on) { plain(label, x, y - 40, 24, '#7a7392', 'left', 600); g.lineWidth = on ? 7 : 5; g.strokeStyle = on ? HUE.blue : INK; g.beginPath(); g.roundRect(x, y - 18, w, 70, 20); g.stroke(); if (val) plain(val, x + 20, y + 18, 32, INK, 'left', 600); }
function chip(x, y, s, col, txt, sub) { const w = Math.max(240, (g.font = F(36), g.measureText(txt).width + 60)); solid(rrect(x - w / 2, y - 44, w, 88, 26), col, { sh: 8, lw: 6 }); plain(txt, x, y - 6, 36, INK); if (sub) plain(sub, x, y + 26, 22, INK, 'center', 600); }
function voucher(x, y, s, col, label) { g.save(); g.translate(x, y); g.scale(s, s); solid(() => { g.moveTo(-110, -60); g.lineTo(110, -60); g.lineTo(110, -16); g.arc(110, 0, 16, -Math.PI / 2, Math.PI / 2, true); g.lineTo(110, 60); g.lineTo(-110, 60); g.lineTo(-110, 16); g.arc(-110, 0, 16, Math.PI / 2, -Math.PI / 2, true); g.closePath(); }, col, { sh: 10, lw: 7 }); g.setLineDash([10, 10]); g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.moveTo(60, -50); g.lineTo(60, 50); g.stroke(); g.setLineDash([]); plain(label, -24, 4, 50, INK); g.restore(); }
function tee(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); solid(() => { g.moveTo(-50, -100); g.lineTo(-130, -60); g.lineTo(-100, 0); g.lineTo(-70, -15); g.lineTo(-70, 100); g.lineTo(70, 100); g.lineTo(70, -15); g.lineTo(100, 0); g.lineTo(130, -60); g.lineTo(50, -100); g.quadraticCurveTo(0, -60, -50, -100); g.closePath(); }, '#2b3550', { sh: 10, lw: 7 }); plain('BingX', 0, 20, 34, WHITE); g.restore(); }
function ticket(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-.12); solid(() => { g.moveTo(-120, -55); g.lineTo(120, -55); g.lineTo(120, -15); g.arc(120, 0, 15, -Math.PI / 2, Math.PI / 2, true); g.lineTo(120, 55); g.lineTo(-120, 55); g.lineTo(-120, 15); g.arc(-120, 0, 15, Math.PI / 2, -Math.PI / 2, true); g.closePath(); }, HUE.gold, { sh: 10, lw: 7 }); plain('LUCKY', 0, -14, 34, INK); plain('DRAW', 0, 24, 34, INK); g.restore(); }
const money = n => '$' + Math.round(n).toLocaleString('en-US');

// ── the subtitles: telop plates at the bottom ──
let CUES = [];
export function setCues(c) { CUES = c; }
function subs(t) {
  const c = CUES.find(c => t >= c.t0 - .05 && t < c.t1 + .1); if (!c) return;
  const p = popS(t, c.t0 - .05, .16);
  g.save(); g.translate(W / 2, 1600); g.scale(.85 + .15 * p, .85 + .15 * p);
  g.font = F(50); const w = Math.min(1020, g.measureText(c.text).width + 80);
  solid(rrect(-w / 2, -52, w, 104, 30), INK, { sh: 0, lw: 0 });
  telop(c.text, 0, 2, 50, c.text.match(/\$|[0-9]/) ? HUE.yellow : WHITE);
  g.restore();
}

// ── cast ──
const TIXI = HUE.blue;
const ADMINS = [['@tradixcommunity', HUE.yellow, 'star'], ['@zeeeeerrr_rr', HUE.pink, 'bow'], ['@kenzosanda', HUE.green, 'cap'], ['@888qzr', HUE.orange, 'band']];

export function renderFilm(ctx, t) {
  g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const r = roundAt(t);
  // beat punch on the frame (small, decays fast)
  let punch = 0; for (const h of [T.tixiDrop, T.stamp1, T.stamp2, T.judge3, T.ticket, T.gold, T.tee, T.judge6, T.cross1, T.check2, T.judge7, T.flash]) { const d = t - h; if (d > 0 && d < .16) punch += .035 * (1 - d / .16); }
  const bt = (t % BEAT) / BEAT; punch += .006 * (1 - bt) * (t > 1 ? 1 : 0);
  g.translate(W / 2, H / 2); g.scale(1 + punch, 1 + punch); g.translate(-W / 2, -H / 2);
  set(t, r);
  const tb = Math.floor(t / BEAT), blink = (t % 2.6) < .1;
  const sqBeat = 1 - .04 * Math.max(0, 1 - bt * 4);

  if (r.id === 'intro') {
    // title, Tixi drops in, three steps pop on the beat
    const p = popS(t, 0, .35);
    telop('TRADIX × BINGX', W / 2, 300, 78, HUE.yellow, { sc: p, sh: 8 });
    telop('TRADING EVENT', W / 2, 410, 112, WHITE, { sc: popS(t, .25, .3), sh: 10 });
    telop('1 – 14 DES 2026', W / 2, 520, 60, WHITE, { sc: popS(t, .5, .3), sh: 6 });
    const dy = dropY(t, T.tixiDrop);
    if (dy >= 0) bean(W / 2, 1300 - dy * 1400 + (t > T.tixiDrop + .5 ? hopY(t, 16) : 0), 1.25, TIXI, { sq: (1 - .3 * hit(t, T.tixiDrop)) * sqBeat, shout: t > 4.4 && t < 4.7 ? 1 : 0, acc: 'antenna', blink });
    burst(W / 2, 1270, t, T.tixiDrop, HUE.yellow, 90);
    T.steps.forEach((s, i) => { const sc = popS(t, s, .25); if (!sc) return; g.save(); g.translate(200 + i * 340, 760); g.scale(sc, sc); g.rotate((i - 1) * .06); solid(() => g.arc(0, 0, 90, 0, TAU), [HUE.orange, HUE.teal, HUE.pink][i], { sh: 10, lw: 8 }); telop(String(i + 1), 0, 4, 100, WHITE); g.restore(); });
    if (t > 5.5) telop('3 LANGKAH!', W / 2, 960, 90, HUE.yellow, { sc: popS(t, 5.5, .3), rot: -.05, sh: 8 });
  }
  if (r.id === 'daftar' && t >= r.c + CARD) {
    const em = 'kamu@email.com', n = Math.floor(seg(t, ...T.type) * em.length + .001), pw = Math.floor(seg(t, ...T.pw) * 8 + .001), done = t >= T.stamp1;
    phone(W / 2 + 70, 800, 1, () => {
      plain('Daftar akun', -140, -228, 40, INK, 'left'); plain('BINGX', 140, -228, 22, '#7a7392', 'right', 600);
      field(-140, -120, 280, 'EMAIL', em.slice(0, n), t >= T.type[0] && t < T.type[1]);
      field(-140, 20, 280, 'PASSWORD', '•'.repeat(pw), t >= T.pw[0] && t < T.pw[1]);
      solid(rrect(-140, 150, 280, 90, 45), done ? HUE.green : HUE.blue, { sh: 8, lw: 6 }); plain(done ? 'Akun dibuat ✓' : 'Daftar', 0, 197, 36, WHITE);
      plain('via link partner Tradix', 0, 280, 24, '#7a7392', 'center', 600);
    });
    bean(220, 1300 + hopY(t, 14), .95, TIXI, { sq: sqBeat * (1 - .25 * hit(t, T.stamp1)), shout: done && t < T.stamp1 + .4 ? 1 : 0, acc: 'antenna', look: 1, blink });
    judge('DAFTAR ✓', t, T.stamp1, 1.4, HUE.yellow, 300);
  }
  if (r.id === 'verif' && t >= r.c + CARD) {
    g.save(); g.translate(W / 2, 760); g.rotate(-.03);
    solid(rrect(-330, -210, 660, 420, 40), CREAM, { sh: 14, lw: 8 });
    solid(() => g.arc(-180, -40, 80, 0, TAU), light(HUE.teal, .4), { sh: 0, lw: 7 }); solid(rrect(-260, 50, 160, 90, 30), light(HUE.teal, .4), { sh: 0, lw: 7 });
    for (let i = 0; i < 4; i++) { g.fillStyle = '#d9d1bd'; g.beginPath(); g.roundRect(-40, -110 + i * 62, 300 - i * 50, 30, 15); g.fill(); }
    const sc = seg(t, ...T.scan); if (sc > 0 && sc < 1) { g.fillStyle = HUE.lime; g.globalAlpha = .9; g.fillRect(-320, -200 + sc * 400, 640, 14); g.globalAlpha = 1; }
    if (t >= T.stamp2) { const p = popS(t, T.stamp2, .2); g.save(); g.translate(170, 110); g.rotate(-.18); g.scale(p * 1.0, p); solid(rrect(-150, -60, 300, 120, 22), HUE.green, { sh: 8, lw: 7 }); telop('AKTIF', 0, 4, 66, WHITE); g.restore(); }
    g.restore();
    bean(W - 230, 1300 + hopY(t, 14, .25), .95, TIXI, { sq: sqBeat, shout: t > T.stamp2 && t < T.stamp2 + .4 ? 1 : 0, acc: 'antenna', look: -1, blink });
    judge('AKUN AKTIF!', t, T.stamp2 + .25, 1.0, HUE.lime, 330);
  }
  if (r.id === 'admin' && t >= r.c + CARD) {
    // Tixi sends an envelope; four admins drop in one per beat with name tags (2 × 2)
    bean(W / 2, 1300 + hopY(t, 12), .85, TIXI, { sq: sqBeat, shout: t > T.env[0] && t < T.env[0] + .4 ? 1 : 0, acc: 'antenna', blink });
    const f = seg(t, ...T.env); if (t > T.env[0] - .1 && t < T.admins[0] + .4) { const x = lerp(W / 2, W / 2, f), y = lerp(1060, 420, eo(f)) - 160 * Math.sin(f * Math.PI); g.save(); g.translate(x + Math.sin(f * 9) * 30, y); g.rotate(.1 * Math.sin(t * 8)); solid(rrect(-80, -55, 160, 110, 14), WHITE, { sh: 8, lw: 7 }); g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.moveTo(-78, -50); g.lineTo(0, 10); g.lineTo(78, -50); g.stroke(); g.restore(); }
    ADMINS.forEach(([name, col, acc], i) => { const t0 = T.admins[i]; const dy = dropY(t, t0); if (dy < 0) return;
      const x = i % 2 ? 790 : 290, y = i < 2 ? 640 : 1020;
      g.save(); g.translate(0, -dy * 900); bean(x, y + (t > t0 + .3 ? hopY(t, 10, i * .25) : 0), .7, col, { sq: 1 - .3 * hit(t, t0), acc, shout: t > t0 && t < t0 + .25 ? 1 : 0, blink: ((t + i) % 2.4) < .1 });
      chip(x, y + 54, 1, WHITE, name); g.restore(); burst(x, y - 60, t, t0, col, 60); });
    judge('DM ADMIN!', t, T.judge3, 1.2, HUE.yellow, 250);
  }
  if ((r.id === 'vol' || r.id === 'big') && t >= r.c + CARD) {
    const big = r.id === 'big', a = big ? 5000 + 495000 * ei(seg(t, ...T.count2)) ** .6 : 5000 * eo(seg(t, ...T.count1));
    const shown = Math.round(a / (a < 10000 ? 50 : 5000)) * (a < 10000 ? 50 : 5000);
    // scoreboard
    g.save(); g.translate(W / 2, 520); solid(rrect(-400, -170, 800, 340, 44), INK, { sh: 14, lw: 0 }); solid(rrect(-370, -140, 740, 280, 30), '#2a2246', { sh: 0, lw: 0 });
    plain('VOLUME TRADING', 0, -86, 36, HUE.lime, 'center', 600); telop(money(shown), 0, 30, 120, HUE.yellow, { sc: 1 + .04 * hit(t, Math.floor(t * 8) / 8) });
    g.restore();
    // bars that grow per beat toward the target
    const target = big ? 500000 : 5000, n = 7, fill = shown / target;
    for (let k = 0; k < n; k++) { const on = clamp(fill * n - k), hh = 60 + k * 50; if (on <= 0) continue; solid(rrect(150 + k * 115, 1290 - hh * on, 90, hh * on, 14), k === n - 1 ? HUE.yellow : light(HUE[r.hue], .35), { sh: 8, lw: 6 }); }
    plain(big ? 'TARGET $500,000' : 'TARGET $5,000', W / 2, 760, 44, INK, 'center');
    bean(150, 1300 + hopY(t, 12), .7, TIXI, { sq: sqBeat, acc: 'antenna', shout: (!big && t > T.ticket && t < T.ticket + .4) || (big && t > T.judge6 && t < T.judge6 + .4) ? 1 : 0, look: 1, blink });
    if (!big && t >= T.ticket) { const p = popS(t, T.ticket, .3); ticket(W / 2, 1000, p * 1.3); }
    if (!big) judge('1 ENTRY!', t, T.ticket + .25, 1.5, HUE.yellow, 250);
    if (big) judge('$20 PRIZE!', t, T.judge6, 1.5, HUE.yellow, 250);
  }
  if (r.id === 'prize' && t >= r.c + CARD) {
    // three podiums, prizes drop in on the beat, plates name them
    const P = [[200, T.vouch, '5–10 Bonus', 'Voucher · total $20', HUE.sky], [540, T.gold, '$50 Voucher', '1 peserta beruntung', HUE.gold], [880, T.tee, 'BingX T-shirt', 'kaos resmi', HUE.pink]];
    P.forEach(([x, t0, a, b, col], i) => {
      solid(rrect(x - 150, 1000 - i * 0 , 300, 300, 24), light(HUE.purple, .3), { sh: 12, lw: 8 }); telop(String(i + 1), x, 1150, 90, WHITE);
      const dy = dropY(t, t0); if (dy < 0) return;
      g.save(); g.translate(0, -dy * 1000); const sq = 1 - .25 * hit(t, t0);
      if (i === 0) { for (let k = 0; k < 3; k++) voucher(x, 900 - k * 34, .95 * sq, [HUE.sky, light(HUE.sky, .3), HUE.blue][k], k === 2 ? '%' : ''); }
      if (i === 1) voucher(x, 900, 1.1 * sq, HUE.gold, '$50');
      if (i === 2) tee(x, 890, 1.15 * sq);
      g.restore(); burst(x, 880, t, t0, col, 80);
      if (t >= t0 + .1) { const p = popS(t, t0 + .1, .25); g.save(); g.translate(x, 560 + i * 0); g.scale(p, p); g.font = F(38); const w = Math.max(g.measureText(a).width, (g.font = F(26, 600), g.measureText(b).width)) + 50; solid(rrect(-w / 2, -70, w, 140, 24), WHITE, { sh: 8, lw: 6 }); plain(a, 0, -22, 38, INK); plain(b, 0, 28, 26, INK, 'center', 600); g.restore(); }
    });
    bean(W / 2, 1520 + hopY(t, 10), .55, TIXI, { sq: sqBeat, acc: 'antenna', shout: [T.vouch, T.gold, T.tee].some(h => t > h && t < h + .3) ? 1 : 0, blink });
  }
  if (r.id === 'safe' && t >= r.c + CARD) {
    // three rule signs, each answered: ✗ overtrading, ✓ stop loss, leverage lever 100x → 5x
    const S = [[T.rule[0], 'JANGAN', 'OVERTRADING', HUE.red], [T.rule[1], 'PASANG', 'STOP LOSS', HUE.green], [T.rule[2], 'KELOLA RISIKO', '& LEVERAGE', HUE.sky]];
    S.forEach(([t0, a, b, col], i) => { const sc = popS(t, t0, .3); if (!sc) return;
      const y = 470 + i * 300; g.save(); g.translate(W / 2 + 40, y); g.rotate((i - 1) * .025); g.scale(sc, sc);
      solid(rrect(-420, -120, 840, 240, 36), CREAM, { sh: 12, lw: 8 }); solid(() => g.arc(-330, 0, 62, 0, TAU), col, { sh: 0, lw: 7 }); telop(String(i + 1), -330, 4, 70, WHITE);
      plain(a, -230, -34, 50, INK, 'left'); plain(b, -230, 36, 56, INK, 'left');
      if (i === 0 && t >= T.cross1) { const p = popS(t, T.cross1, .2); g.save(); g.translate(330, 0); g.scale(p, p); g.lineCap = 'round'; for (const [w, c] of [[34, INK], [20, HUE.red]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(-50, -50); g.lineTo(50, 50); g.moveTo(50, -50); g.lineTo(-50, 50); g.stroke(); } g.restore(); }
      if (i === 1 && t >= T.check2) { const p = popS(t, T.check2, .2); g.save(); g.translate(330, 0); g.scale(p, p); g.lineCap = 'round'; g.lineJoin = 'round'; for (const [w, c] of [[34, INK], [20, HUE.green]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(-50, 0); g.lineTo(-12, 40); g.lineTo(55, -45); g.stroke(); } g.restore(); }
      g.restore(); });
    // the lever for rule 3
    if (t >= T.rule[2] + .3) { const u = eo(seg(t, ...T.lever)), y = 1180; solid(rrect(160, y - 22, 760, 44, 22), WHITE, { sh: 8, lw: 6 });
      plain('5x', 160, y + 70, 40, u > .9 ? HUE.green : INK, 'left'); plain('100x', 920, y + 70, 40, u > .9 ? INK : HUE.red, 'right'); plain('LEVERAGE', W / 2, y + 70, 30, INK, 'center', 600);
      const kx = lerp(880, 200, u); solid(() => g.arc(kx, y, 46, 0, TAU), u > .9 ? HUE.green : HUE.red, { sh: 8, lw: 7 }); }
    bean(150, 1520 + hopY(t, 10), .55, TIXI, { sq: sqBeat, acc: 'antenna', shout: [T.cross1, T.check2, T.lever[1]].some(h => t > h && t < h + .3) ? 1 : 0, look: 1, blink });
    judge('AMAN!', t, T.judge7, 1.0, HUE.lime, 250);
  }
  if (r.id === 'end') {
    // the whole cast drops in, hops on the beat, a flash, and the frame becomes a polaroid
    const cast = [[TIXI, 'antenna'], ...ADMINS.map(a => [a[1], a[2]])];
    const photo = t >= T.photo, pp = popS(t, T.photo, .35);
    g.save();
    if (photo) { g.translate(W / 2, 760); g.rotate(-.05 * pp); g.scale(1 - .38 * pp, 1 - .38 * pp); g.translate(-W / 2, -760); }
    if (photo) { solid(rrect(40, 180, W - 80, 1180, 30), WHITE, { sh: 0, lw: 0 }); g.save(); g.beginPath(); g.rect(80, 220, W - 160, 1000); g.clip(); set(T.flash - .01, r); }
    cast.forEach(([col, acc], i) => { const t0 = T.crowd[i], dy = dropY(t, t0); if (dy < 0) return; const x = 170 + i * 185, y = photo ? 1000 : 1200;
      const tf = photo ? T.flash + .1 : t; bean(x, y - dy * 1100 + (tf > t0 + .3 ? hopY(tf, 18, i * .25) : 0), .62, col, { sq: 1 - .3 * hit(tf, t0), acc, shout: tf > T.flash - .4 ? 1 : 0, blink: false }); });
    if (photo) { g.restore(); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(40, 180, W - 80, 1180); plain('TRADIX × BINGX · 1–14 DES 2026', W / 2, 1290, 44, INK); }
    g.restore();
    if (t >= T.flash && t < T.flash + .18) { g.fillStyle = `rgba(255,255,255,${1 - (t - T.flash) / .18})`; g.fillRect(0, 0, W, H); }
    if (photo) {
      telop('TRADE SMART.', W / 2, 1250, 96, WHITE, { sc: popS(t, T.photo + .3, .3), rot: -.04, sh: 8 });
      telop('STAY CONSISTENT.', W / 2, 1370, 96, HUE.yellow, { sc: popS(t, T.photo + .55, .3), rot: -.04, sh: 8 });
      if (t > T.photo + .8) { const p = popS(t, T.photo + .8, .25); g.save(); g.translate(W / 2, 1500); g.scale(p, p); solid(rrect(-330, -46, 660, 92, 46), WHITE, { sh: 8, lw: 6 }); plain('Info: @tradixcommunity', 0, 2, 44, INK); g.restore(); }
      if (t > T.photo + 1.0) { g.font = F(32, 600); const s = 'Trading kripto berisiko. Bukan ajakan investasi.', w = g.measureText(s).width + 60; g.fillStyle = INK; g.beginPath(); g.roundRect(W / 2 - w / 2, 1690, w, 66, 33); g.fill(); plain(s, W / 2, 1724, 32, WHITE, 'center', 600); }
    }
  }
  roundCard(t, r);
  banner(t, r);
  if (r.id !== 'end' || t < T.photo) subs(t);
  // hard cut flash on round changes
  for (const rr_ of R) { const d = t - rr_.c; if (rr_.c > 0 && d >= 0 && d < .06) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(255,255,255,${.85 * (1 - d / .06)})`; g.fillRect(0, 0, W, H); } }
}

export function buildEvents() {
  const ev = [], add = (t, type, x = {}) => ev.push({ t: +t.toFixed(4), type, ...x });
  R.forEach(r => { if (r.n) { add(r.c, 'jingle', { k: r.n }); add(r.c + CARD, 'sticker'); } });
  add(0, 'pop', { k: 0 }); add(.25, 'pop', { k: 1 }); add(.5, 'pop', { k: 2 });
  add(T.tixiDrop - .3, 'fall'); add(T.tixiDrop, 'land'); T.steps.forEach((t, i) => add(t, 'pip', { k: i })); add(5.5, 'shout');
  for (let i = 0; i < 14; i += 2) add(T.type[0] + i * (T.type[1] - T.type[0]) / 14, 'type'); for (let i = 0; i < 8; i += 2) add(T.pw[0] + i * .0625, 'type');
  add(T.stamp1, 'stamp'); add(T.stamp1, 'judge');
  for (let k = 0; k < 5; k++) add(T.scan[0] + k * .25, 'scan', { k }); add(T.stamp2, 'stamp'); add(T.stamp2 + .25, 'judge');
  add(T.env[0], 'whoosh'); T.admins.forEach((t, i) => { add(t - .3, 'fall'); add(t, 'land'); add(t, 'pip', { k: i + 3 }); }); add(T.judge3, 'judge');
  for (let k = 0; k < 16; k++) add(T.count1[0] + k * .125, 'tick', { k }); add(T.ticket, 'pop', { k: 4 }); add(T.ticket + .25, 'judge');
  [T.vouch, T.gold, T.tee].forEach((t, i) => { add(t - .3, 'fall'); add(t, 'land'); add(t, 'pip', { k: i + 2 }); });
  for (let k = 0; k < 16; k++) add(T.count2[0] + k * .125, 'tick', { k }); add(T.judge6, 'judge');
  T.rule.forEach((t, i) => add(t, 'sticker', { k: i })); add(T.cross1, 'buzz'); add(T.check2, 'ding'); add(T.lever[0], 'servo'); add(T.lever[1], 'ding'); add(T.judge7, 'judge');
  T.crowd.forEach((t, i) => { add(t - .3, 'fall'); add(t, 'land'); add(t, 'pip', { k: i }); }); add(T.flash - .02, 'shutter'); add(T.photo + .3, 'pop', { k: 5 }); add(T.photo + .55, 'pop', { k: 6 });
  return ev;
}
export function texts(t) {
  const out = [];
  ADMINS.forEach(([n], i) => { if (t >= T.admins[i] + .3 && t < R[4].c) out.push({ id: 'admin' + i, text: n, x0: (i % 2 ? 790 : 290) - 200, y0: (i < 2 ? 640 : 1020), x1: (i % 2 ? 790 : 290) + 200, y1: (i < 2 ? 640 : 1020) + 100 }); });
  [[T.vouch, '5–10 Bonus Voucher total $20', 200], [T.gold, '$50 Voucher 1 peserta beruntung', 540], [T.tee, 'BingX T-shirt kaos resmi', 880]].forEach(([t0, s, x], i) => { if (t >= t0 + .4 && t < R[6].c) out.push({ id: 'prize' + i, text: s, x0: x - 170, y0: 490, x1: x + 170, y1: 630 }); });
  if (t >= T.photo + 1.1) out.push({ id: 'end', text: 'TRADE SMART. STAY CONSISTENT. Info: @tradixcommunity Trading kripto berisiko. Bukan ajakan investasi.', x0: 40, y0: 1190, x1: 1040, y1: 1760 });
  return out;
}
