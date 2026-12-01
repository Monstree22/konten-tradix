// Berita Event Tradix — Broadcast News Package (Lemo-Opuscar), vertical 1080×1920, canvas 2D, pure function of t.
// Sting → rundown (3 stories) → CARA IKUT → HADIAH → TRADING AMAN → rundown ticked → end card. One strap holds the headline.
// Clean panel: no burned-in subtitles (they ship as .srt); the strap, the graphics and the source line carry the facts.
import { clamp, lerp, seg, ss, eo, ei, eio, back, hash, TAU } from '/core/lib.js';

export const W = 1080, H = 1920, DUR = 66.0, BEAT = .5;
const K = { ink: '#121417', ink2: '#1B1E23', ink3: '#22262C', acc: '#F2CF1D', accL: '#F8DE4A', accD: '#D8B30C', gold: '#D4B064', paper: '#F4F1E8', olive: '#6E5A1E', grey: '#8d8f94' };
const BC = (px, wt = 800, it = '') => `${it} ${wt} ${px}px "Barlow Condensed"`, MO = px => `500 ${px}px "IBM Plex Mono"`;
let g;
const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
function txt(s, x, y, font, col, align = 'left', track = 0) { g.font = font; g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.letterSpacing = track + 'px'; g.fillText(s, x, y); const w = g.measureText(s).width; g.letterSpacing = '0px'; return w; }

// ── programme timeline (120 bpm grid from the end of the sting) ──
export const T = {
  sting: [0, 1.5], rundown: [1.5, 6.5], rows: [2.5, 3.0, 3.5],
  s1: 6.5, daftarTicks: [7.6, 9.4], stamp1: 10.5, s1b: 11.0, verifTicks: [12.0, 12.5], stamp2: 13.5, s1c: 14.5, flaps: [15.25, 15.5, 15.75, 16.0],
  s2: 20.5, flap1: [22.5, 24.5], entry: 25.25, s2b: 27.0, vouch: 28.5, gold: 32.0, tee: 34.25, s2c: 36.5, line: [37.0, 39.5], silence: [39.5, 40.0], cross: 40.0,
  s3: 41.5, rules: [44.0, 47.0, 49.25], ticks: [45.5, 48.0, 53.0], verdict: 53.75,
  recap: 54.5, rticks: [55.5, 56.0, 56.5], end: 57.5,
};
const STORIES = [
  { tab: 'CARA IKUT', en: 'HOW TO JOIN', t: T.s1 }, { tab: 'HADIAH', en: 'PRIZES', t: T.s2 }, { tab: 'TRADING AMAN', en: 'SAFETY', t: T.s3 },
];
const STRAP = [
  [T.s1, 'Langkah 1: daftar lewat link di bio', 'STEP 1 · SIGN UP VIA THE LINK IN BIO', 0],
  [T.s1b, 'Langkah 2: verifikasi sampai akun aktif', 'STEP 2 · VERIFY YOUR ACCOUNT', 0],
  [T.s1c, 'Langkah 3: DM salah satu admin Tradix', 'STEP 3 · MESSAGE AN ADMIN', 0],
  [T.s2, 'Volume $5,000 = 1 entry lucky draw', 'PRIZES · LUCKY DRAW ENTRY', 1],
  [T.s2b, 'Hadiah: voucher, $50, kaos BingX', 'PRIZES · WHAT YOU CAN WIN', 1],
  [T.s2c, 'Tembus $500,000, langsung dapat $20', 'TARGET · $20 PRIZE', 1],
  [T.s3, 'Tiga aturan sebelum kejar volume', 'SAFETY · THREE RULES', 2],
];
const SRC = 'SUMBER: TRADIX COMMUNITY · BINGX';
const WIPES = [T.rundown[0], T.s1, T.s2, T.s3, T.recap, T.end];   // band wipes between programme parts
const CUTS = [T.s1b, T.s1c, T.s2b, T.s2c];                         // hard cuts (+ timpani) inside a story
const segAt = t => { const all = [0, ...WIPES, ...CUTS].sort((a, b) => a - b); return all.reduce((a, s) => t >= s ? s : a, 0); };

// ── package parts ──
function plate(x, y, s, name = 'TRADIX', sub = 'TRADING NEWS', a = 1) {   // parallelogram brand plate 520×180
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
  const p = () => { g.beginPath(); g.moveTo(-230, -90); g.lineTo(290, -90); g.lineTo(230, 90); g.lineTo(-290, 90); g.closePath(); };
  const gr = g.createLinearGradient(0, -90, 0, 90); gr.addColorStop(0, K.accL); gr.addColorStop(1, K.accD); p(); g.fillStyle = gr; g.fill();
  g.fillStyle = K.ink; g.fillRect(-282, -60, 16, 120); g.fillStyle = K.gold; g.fillRect(-258, -60, 8, 120);
  txt(name, 10, -14, BC(104), K.ink, 'center', 2); txt(sub, 10, 54, MO(26), K.ink, 'center', 4);
  g.restore();
}
function bandWipe(t, t0) {   // vertical band: accent 84 + ink 5 + gold 14, 0.3 s, top → bottom
  const p = seg(t, t0 - .15, t0 + .15); if (p <= 0 || p >= 1) return; const y = lerp(-200, H + 200, eio(p));
  g.fillStyle = K.acc; g.fillRect(0, y - 84, W, 84); g.fillStyle = K.ink; g.fillRect(0, y, W, 5); g.fillStyle = K.gold; g.fillRect(0, y + 5, W, 14);
}
function stamp(s, x, y, t, t0, { rot = -.14, px = 92, fill = K.acc, ink = K.ink } = {}) {
  if (t < t0) return; const d = t - t0, sc = d < .16 ? lerp(1.9, 1, eo(d / .16)) : 1;
  if (d < .5) { g.save(); g.strokeStyle = K.acc; g.globalAlpha = 1 - d / .5; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, 160 + 400 * d, 70 + 160 * d, rot, 0, TAU); g.stroke(); g.restore(); }
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.font = BC(px); const w = g.measureText(s).width + 70;
  rr(-w / 2, -px * .62, w, px * 1.24, 8); g.fillStyle = fill; g.fill(); g.lineWidth = 5; g.strokeStyle = ink; rr(-w / 2 + 10, -px * .62 + 10, w - 20, px * 1.24 - 20, 4); g.stroke();
  txt(s, 0, 4, BC(px), ink, 'center', 2); g.restore();
}
function card(x, y, w, h) { rr(x, y, w, h, 10); g.fillStyle = K.ink2; g.fill(); g.fillStyle = K.acc; g.fillRect(x, y, w, 8); }
function eyebrow(s, x, y) { txt(s, x, y, MO(26), K.gold, 'left', 3); }
function flapTile(x, y, w, h, ch0, ch1, p, px = 92) {   // split-flap tile: top and bottom halves clipped separately
  const draw = (c, half) => { g.save(); g.beginPath(); g.rect(x, half ? y + h / 2 : y, w, h / 2); g.clip(); rr(x, y, w, h, 8); g.fillStyle = K.ink3; g.fill(); txt(c, x + w / 2, y + h / 2 + 4, BC(px), K.paper, 'center'); g.restore(); };
  if (p <= 0) { draw(ch0, 0); draw(ch0, 1); } else if (p >= 1) { draw(ch1, 0); draw(ch1, 1); }
  else { draw(ch1, 0); draw(ch0, 1); const f = p < .5 ? 1 - p * 2 : (p - .5) * 2; g.save(); g.translate(0, y + h / 2); g.scale(1, f); g.translate(0, -(y + h / 2)); if (p < .5) draw(ch0, 0); else draw(ch1, 1); g.restore(); }
  g.fillStyle = K.ink; g.fillRect(x, y + h / 2 - 2, w, 4);
}
function flapText(s0, s1, x, y, tw, th, t, t0, step = .04, px) { const n = Math.max(s0.length, s1.length); for (let i = 0; i < n; i++) flapTile(x + i * (tw + 6), y, tw, th, s0[i] || ' ', s1[i] || ' ', seg(t, t0 + i * step, t0 + i * step + .18), px); }
function tickBox(x, y, on, t, t0) { rr(x, y, 52, 52, 6); g.lineWidth = 5; g.strokeStyle = K.ink; g.stroke(); if (on) { const k = eo(seg(t, t0, t0 + .2)); g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = K.olive; g.beginPath(); g.moveTo(x + 10, y + 27); g.lineTo(x + 10 + 12 * Math.min(1, k * 2), y + 27 + 13 * Math.min(1, k * 2)); if (k > .5) g.lineTo(x + 22 + 22 * (k - .5) * 2, y + 40 - 34 * (k - .5) * 2); g.stroke(); } }
function documentCard(x, y, w, h, title, items, t) {   // paper doc with an ink header and check boxes that tick on the voice
  g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 40; g.shadowOffsetY = 16; rr(x, y, w, h, 6); g.fillStyle = K.paper; g.fill(); g.restore();
  g.fillStyle = K.ink; g.fillRect(x, y, w, 100); txt(title, x + 36, y + 52, BC(56), K.paper, 'left', 2);
  items.forEach(([s, sub, t0], i) => { const yy = y + 160 + i * 150; tickBox(x + 36, yy - 26, t >= t0, t, t0); txt(s, x + 112, yy - 6, BC(52), K.ink); if (sub) txt(sub, x + 112, yy + 38, MO(22), K.olive); });
}
// light streaks of the package on ink
function streaks(t) { g.save(); g.globalAlpha = .07; g.fillStyle = K.gold; for (let i = 0; i < 6; i++) { const x = ((i * 233 + t * 40) % (W + 600)) - 300; g.save(); g.translate(x, 0); g.rotate(-.35); g.fillRect(0, -200, 26 + i * 6, H + 400); g.restore(); } g.restore(); }

// ── the strap (tab + paper strap + ink end block), flips its words ──
function strap(t) {
  if (t < T.s1 + .1 || t > T.recap + .3) return;
  const out = seg(t, T.recap, T.recap + .3), x0 = 60 - out * 1100, enter = eo(seg(t, T.s1 + .1, T.s1 + .45));
  const k = STRAP.reduce((a, s, i) => t >= s[0] ? i : a, 0), S = STRAP[k], prev = STRAP[Math.max(0, k - 1)], fl = seg(t, S[0], S[0] + .32);
  const st = STORIES[S[3]], flash = k > 0 && prev[3] !== S[3] && t - S[0] < .15;
  g.save(); g.translate(x0 - (1 - enter) * 1100, 0);
  // tab
  g.font = BC(40); const tw = g.measureText(st.tab).width + 40 + (g.font = MO(20), g.measureText(st.en).width) + 40;
  rr(0, 1400, tw, 56, 4); g.fillStyle = flash ? '#fff' : K.acc; g.fill(); g.font = BC(40); const w1 = txt(st.tab, 20, 1429, BC(40), K.ink); txt(st.en, 20 + w1 + 18, 1430, MO(20), K.ink, 'left', 2);
  // strap + end block
  rr(0, 1456, 840, 150, 4); g.fillStyle = K.paper; g.fill(); g.fillStyle = K.ink; g.fillRect(840, 1456, 120, 150); g.fillStyle = K.acc; g.fillRect(860, 1476, 80, 8);
  txt('TRADIX', 900, 1540, BC(34), K.paper, 'center', 1);
  g.save(); g.beginPath(); g.rect(0, 1456, 840, 150); g.clip();
  const lines = (s, dy) => { txt(s[1], 28, 1508 + dy, BC(s[1].length > 34 ? 52 : 58), K.ink); txt(s[2], 30, 1568 + dy, MO(22), K.olive, 'left', 2); };
  if (fl < 1 && k > 0) { lines(prev, -150 * eio(fl)); lines(S, 150 * (1 - eio(fl))); } else lines(S, 0);
  g.restore(); g.restore();
  if (t < T.recap) { g.save(); g.globalAlpha = .75 * enter; txt(SRC, W - 60, 1648, MO(20), K.gold, 'right', 2); g.restore(); }
}
function bug(t) { if (t < 1.35) return; const p = eo(seg(t, 1.0, 1.5)); plate(lerp(W / 2, 900, p), lerp(800, 120, p), lerp(1, .327, p)); }

// ── screens ──
function rundown(t, tick = false) {
  card(60, 300, 300, 420); txt('01', 210, 470, BC(220), K.paper, 'center'); txt('DES 2026', 210, 610, BC(54), K.acc, 'center', 2); txt('SELASA', 210, 670, MO(26), K.gold, 'center', 4);
  eyebrow(tick ? 'RANGKUMAN · RECAP' : 'HARI INI · TODAY', 400, 316);
  STORIES.forEach((s, i) => { const t0 = tick ? T.recap + .3 + i * .15 : T.rows[i], p = back(seg(t, t0, t0 + .3), 1.6); if (p <= 0) return;
    const y = 360 + i * 160; g.save(); g.translate(400, y + 70); g.scale(1, p); g.translate(-400, -(y + 70));
    rr(400, y, 620, 140, 6); g.fillStyle = K.ink2; g.fill(); g.fillStyle = K.acc; g.fillRect(400, y, 110, 140); txt(String(i + 1), 455, y + 74, BC(96), K.ink, 'center');
    txt(s.tab, 540, y + 56, BC(60), K.paper); txt(s.en, 542, y + 106, MO(22), K.gold, 'left', 3);
    if (tick && t >= T.rticks[i]) { const k = eo(seg(t, T.rticks[i], T.rticks[i] + .2)); g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = K.acc; g.beginPath(); g.moveTo(940, y + 72); g.lineTo(940 + 16 * Math.min(1, k * 2), y + 72 + 18 * Math.min(1, k * 2)); if (k > .5) g.lineTo(956 + 34 * (k - .5) * 2, y + 90 - 50 * (k - .5) * 2); g.stroke(); }
    const gl = t - t0; if (gl > 0 && gl < .4) { g.save(); g.globalAlpha = .5 * (1 - gl / .4); g.fillStyle = '#fff'; g.fillRect(400 + gl * 1500, y, 40, 140); g.restore(); }
    g.restore(); });
  if (!tick) { txt('3 BERITA HARI INI', 400, 880, BC(70), K.paper); txt('TRADIX × BINGX TRADING EVENT · 1–14 DES 2026', 402, 940, MO(22), K.gold, 'left', 2); }
}
function daftar(t) {
  eyebrow('LANGKAH 1 · 01 DES 2026', 60, 250);
  documentCard(90, 300, 900, 560, 'FORMULIR DAFTAR', [['Buka link di bio', 'bingxdao.com/partner/Tradixcommunity', T.daftarTicks[0]], ['Daftar akun BingX', 'email + password', T.daftarTicks[1]], ['Akun dibuat', '', T.stamp1 - .1]], t);
  stamp('TERDAFTAR', 700, 1060, t, T.stamp1);
}
function verif(t) {
  eyebrow('LANGKAH 2 · VERIFIKASI', 60, 250);
  documentCard(90, 300, 900, 560, 'VERIFIKASI AKUN', [['Data diri', 'sesuai identitas', T.verifTicks[0]], ['Verifikasi selesai', 'sampai akun aktif', T.verifTicks[1]], ['Akun aktif', '', T.stamp2 - .1]], t);
  stamp('AKUN AKTIF', 700, 1060, t, T.stamp2);
}
const ADMINS = ['@tradixcommunity', '@zeeeeerrr_rr', '@kenzosanda', '@888qzr'];
function admins(t) {
  eyebrow('LANGKAH 3 · KONTAK ADMIN', 60, 250);
  txt('DM SALAH SATU ADMIN', 60, 330, BC(80), K.paper);
  ADMINS.forEach((a, i) => { const y = 430 + i * 150; rr(60, y, 960, 120, 8); g.fillStyle = K.ink2; g.fill(); g.fillStyle = K.acc; g.fillRect(60, y, 10, 120);
    txt(String(i + 1).padStart(2, '0'), 110, y + 62, BC(54), K.gold, 'center');
    flapText(' '.repeat(16), a.padEnd(16, ' '), 160, y + 18, 50, 84, t, T.flaps[i], .03, 64); });
  if (t >= T.flaps[3] + .8) txt('Info & cara ikut event', 60, 1060, BC(50), K.paper), txt('ADMIN TRADIX COMMUNITY', 62, 1112, MO(22), K.gold, 'left', 3);
}
const money = n => '$' + Math.round(n).toLocaleString('en-US');
function board(t) {
  eyebrow('VOLUME TRADING · 1–14 DES 2026', 60, 250);
  txt('TARGET PERTAMA', 60, 330, BC(80), K.paper);
  const p = seg(t, ...T.flap1); const from = '$0'.padStart(6, ' '), to = '$5,000'.padStart(6, ' ');
  for (let i = 0; i < 6; i++) flapTile(60 + i * 160, 430, 150, 220, from[i], to[i], seg(p, i * .08, i * .08 + .5), 150);
  txt('VOLUME KAMU', 60, 700, MO(24), K.gold, 'left', 3);
  if (t >= T.entry) { const k = back(seg(t, T.entry, T.entry + .3), 1.6); g.save(); g.translate(540, 860); g.scale(k, k); card(-420, -90, 840, 180); txt('= 1 ENTRY LUCKY DRAW', 0, 6, BC(74), K.acc, 'center'); g.restore(); }
}
const PRIZES = [['5–10 Bonus Voucher', 'TOTAL VALUE $20', 20, T.vouch], ['$50 Voucher', '1 PESERTA BERUNTUNG', 50, T.gold], ['BingX T-shirt', 'KAOS RESMI', 0, T.tee]];
function prizes(t) {
  eyebrow('HADIAH LUCKY DRAW', 60, 250);
  txt('YANG BISA KAMU MENANGKAN', 60, 330, BC(72), K.paper);
  PRIZES.forEach(([a, b, v, t0], i) => { if (t < t0) return; const p = eo(seg(t, t0, t0 + .3)), y = 430 + i * 230;
    g.save(); g.translate((1 - p) * 300, 0); g.globalAlpha = p; card(60, y, 960, 200);
    txt(a, 100, y + 74, BC(70), K.paper); txt(b, 102, y + 138, MO(24), K.gold, 'left', 3);
    if (v) { const bw = 380 * v / 50 * eo(seg(t, t0 + .2, t0 + .8)); rr(600, y + 120, 380, 26, 4); g.fillStyle = K.ink3; g.fill(); rr(600, y + 120, Math.max(6, bw), 26, 4); g.fillStyle = K.acc; g.fill(); txt('$' + Math.round(v * eo(seg(t, t0 + .2, t0 + .8))), 980, y + 80, BC(60), K.acc, 'right'); }
    else txt('KAOS', 980, y + 80, BC(60), K.acc, 'right');
    g.restore(); });
}
function chart(t) {
  eyebrow('TARGET KEDUA · VOLUME', 60, 250);
  txt('MENUJU $500,000', 60, 330, BC(80), K.paper);
  const X0 = 100, X1 = 980, Y0 = 940, Y1 = 470, lv = v => Y0 - (Math.log10(Math.max(v, 1000)) - 3) / (Math.log10(600000) - 3) * (Y0 - Y1);
  g.strokeStyle = K.ink3; g.lineWidth = 2; for (const v of [5000, 50000, 500000]) { g.beginPath(); g.moveTo(X0, lv(v)); g.lineTo(X1, lv(v)); g.stroke(); }
  txt('$5,000', X0, lv(5000) + 26, MO(22), K.grey); txt('$50,000', X0, lv(50000) + 26, MO(22), K.grey);
  g.setLineDash([18, 12]); g.strokeStyle = K.gold; g.lineWidth = 4; g.beginPath(); g.moveTo(X0, lv(500000)); g.lineTo(X1, lv(500000)); g.stroke(); g.setLineDash([]);
  txt('$500,000 · HADIAH $20', X1, lv(500000) - 30, MO(24), K.gold, 'right', 2);
  // the line head advances one step at a time; the last step crosses after one beat of silence
  const N = 12, steps = Math.min(N - 1, Math.floor(seg(t, ...T.line) * (N - 1) + .001)) + (t >= T.cross ? 1 : 0);
  const val = i => 5000 * Math.pow(100, Math.pow(i / N, 1.15)) * (i === N ? 1.05 : .97 + .03 * hash(i));
  g.lineWidth = 8; g.lineJoin = 'round'; g.strokeStyle = K.paper; g.beginPath();
  for (let i = 0; i <= Math.min(steps, N - 1); i++) { const x = lerp(X0, X1 - 60, i / N), y = lv(val(i)); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  if (t >= T.cross) { g.strokeStyle = K.acc; g.lineWidth = 10; g.beginPath(); g.moveTo(lerp(X0, X1 - 60, (N - 1) / N), lv(val(N - 1))); g.lineTo(X1 - 60, lv(val(N))); g.stroke(); const d = t - T.cross; if (d < .6) { g.strokeStyle = K.acc; g.globalAlpha = 1 - d / .6; g.lineWidth = 5; g.beginPath(); g.arc(X1 - 60, lv(val(N)), 20 + 160 * d, 0, TAU); g.stroke(); g.globalAlpha = 1; } }
  const hd = Math.min(steps, N), hx = lerp(X0, X1 - 60, hd / N), hy = lv(val(hd)); g.fillStyle = t >= T.cross ? K.acc : K.paper; g.beginPath(); g.arc(hx, hy, 14, 0, TAU); g.fill();
  if (t >= T.cross + .3) { const k = eo(seg(t, T.cross + .3, T.cross + .6)); g.save(); g.translate((1 - k) * 600, 0); card(560, 1000, 460, 150); txt('$500,000', 590, 1062, BC(70), K.paper); txt('TARGET TERCAPAI', 592, 1118, MO(22), K.gold, 'left', 3); g.restore(); }
  stamp('HADIAH $20', 290, 1075, t, T.cross + .5, { rot: -.12, px: 84 });
}
function rules(t) {
  eyebrow('TRADING AMAN · 3 ATURAN', 60, 250);
  documentCard(90, 300, 900, 560, 'SEBELUM KEJAR VOLUME', [['Jangan overtrading', 'IKUTI TRADING PLAN', T.ticks[0]], ['Pasang stop loss', 'DI SETIAP POSISI', T.ticks[1]], ['Kelola risiko & leverage', 'DANA YANG SIAP DITANGGUNG', T.ticks[2]]], t);
  stamp('TRADE SMART', 660, 1060, t, T.verdict, { rot: -.1 });
}
function endCard(t) {
  plate(W / 2, 560, 1.4 * back(seg(t, T.end, T.end + .3), 1.5), 'TRADIX', 'TRADING EVENT');
  const a = eo(seg(t, T.end + .4, T.end + .8));
  g.save(); g.globalAlpha = a;
  txt('Trade smart. Stay consistent.', W / 2, 860, BC(76, 600, 'italic'), K.paper, 'center');
  txt('TRADIX × BINGX · 1–14 DES 2026', W / 2, 950, MO(28), K.gold, 'center', 3);
  rr(W / 2 - 300, 1030, 600, 100, 6); g.fillStyle = K.acc; g.fill(); txt('@tradixcommunity', W / 2, 1082, BC(64), K.ink, 'center');
  txt('Trading kripto berisiko. Bukan ajakan investasi.', W / 2, 1250, MO(24), K.grey, 'center');
  g.restore();
}

export function renderFilm(ctx, t) {
  g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  g.fillStyle = K.ink; g.fillRect(0, 0, W, H); streaks(t);
  // shake on the heaviest hits
  let sh = 0; for (const h of [.2, T.cross, T.stamp1, T.stamp2]) { const d = t - h; if (d > 0 && d < .3) sh += 10 * (1 - d / .3); }
  g.translate(Math.sin(t * 90) * sh, Math.cos(t * 77) * sh);
  const s = segAt(t);
  if (t < T.rundown[0]) {
    // sting: two slashes, the plate slams with a ring, letters drop
    for (const [d, x] of [[.04, -200], [.1, 200]]) { const p = seg(t, d, d + .12); if (p > 0 && p < 1) { g.fillStyle = K.acc; g.save(); g.translate(W / 2 + x, 800); g.rotate(-.5); g.fillRect(-20, -900 + 1800 * p - 300, 40, 600); g.restore(); } }
    if (t >= .16) { const p = back(seg(t, .16, .42), 2); if (t < 1.35) plate(W / 2, 800, lerp(2.4, 1, Math.min(1, p))); const d = t - .2; if (d > 0 && d < .6) { g.strokeStyle = K.acc; g.globalAlpha = 1 - d / .6; g.lineWidth = 8; g.beginPath(); g.ellipse(W / 2, 800, 300 + 600 * d, 120 + 240 * d, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; } }
    if (t > .7 && t < 1.35) txt('01 DES 2026 · SELASA', W / 2, 960, MO(30), K.gold, 'center', 4);
  }
  else { g.translate(0, s === T.end ? 60 : 150); if (s === T.rundown[0]) rundown(t);
  else if (s === T.s1) daftar(t); else if (s === T.s1b) verif(t); else if (s === T.s1c) admins(t);
  else if (s === T.s2) board(t); else if (s === T.s2b) prizes(t); else if (s === T.s2c) chart(t);
  else if (s === T.s3) rules(t); else if (s === T.recap) rundown(t, true); else if (s === T.end) endCard(t); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  strap(t); bug(t);
  for (const w of WIPES) bandWipe(t, w);
  if (t > DUR - .5) { g.fillStyle = `rgba(0,0,0,${seg(t, DUR - .5, DUR)})`; g.fillRect(0, 0, W, H); }
}

export function buildEvents() {
  const ev = [], add = (t, type, x = {}) => ev.push({ t: +t.toFixed(4), type, ...x });
  add(.04, 'slash'); add(.1, 'slash'); add(.2, 'sting'); add(1.0, 'whoosh');
  WIPES.forEach(t => add(t - .15, 'whoosh')); CUTS.forEach(t => add(t, 'timpani'));
  T.rows.forEach((t, i) => add(t, 'glock', { k: i })); STRAP.slice(1).forEach(([t]) => add(t, 'flip'));
  [T.daftarTicks[0], T.daftarTicks[1], T.stamp1 - .1, T.verifTicks[0], T.verifTicks[1], T.stamp2 - .1, ...T.ticks].forEach(t => add(t, 'tick'));
  add(T.stamp1, 'stamp'); add(T.stamp2, 'stamp'); add(T.verdict, 'stamp'); add(T.cross + .5, 'stamp');
  T.flaps.forEach(t => { for (let i = 0; i < 16; i++) add(t + i * .03, 'flap'); });
  for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) add(T.flap1[0] + (i * .08 + k * .1) * (T.flap1[1] - T.flap1[0]), 'flap');
  add(T.entry, 'glock', { k: 3 }); [T.vouch, T.gold, T.tee].forEach((t, i) => add(t, 'glock', { k: i + 4 }));
  for (let i = 0; i < 11; i++) add(T.line[0] + i * (T.line[1] - T.line[0]) / 11, 'step', { k: i });
  add(T.cross, 'hit'); T.rticks.forEach((t, i) => add(t, 'glock', { k: i })); add(T.end, 'tutti');
  return ev;
}
export function texts(t) {
  const out = [], s = segAt(t);
  if (s === T.s1c && t >= T.flaps[3] + .6) out.push({ id: 'admins', text: ADMINS.join(' '), x0: 60, y0: 430, x1: 1020, y1: 1020 });
  if (s === T.s2b) PRIZES.forEach(([a, b, , t0], i) => t >= t0 + .3 && out.push({ id: 'p' + i, text: a + ' ' + b, x0: 60, y0: 430 + i * 230, x1: 1020, y1: 630 + i * 230 }));
  if (s === T.end && t > T.end + .8) out.push({ id: 'end', text: 'Trade smart. Stay consistent. TRADIX × BINGX · 1–14 DES 2026 @tradixcommunity Trading kripto berisiko. Bukan ajakan investasi.', x0: 60, y0: 800, x1: 1020, y1: 1280 });
  const k = STRAP.reduce((a, x, i) => t >= x[0] ? i : a, -1); if (k >= 0 && t > STRAP[k][0] + .35 && t < T.recap) out.push({ id: 'strap' + k, text: STRAP[k][1], x0: 60, y0: 1456, x1: 900, y1: 1606 });
  return out;
}
