// film.js — Teaser "Besok Dimulai" (Tradix × BingX Trading Event), vertical 1080×1920, Dark Tech Keynote.
import * as E from './engine.js';
const { W, H, PAL, font, rr, clamp, lerp, seg, ss, eo, ei, eio, back, hash, TAU } = E;

E.setAccent('#3DA2FF');                       // the one accent (electric blue, matches the event poster)
export const DUR = 14.0;
export const VO_AT = 0.5;                     // VO file starts here
export const BEAT = 0.5;                      // 120 bpm

// Key times (film seconds) — single source for picture, events and mix
export const T = {
  lockA: 1.0, lockB: 1.25, lockC: 1.5, lockD: 1.75,   // date digits lock on sixteenths
  expand: 2.0, reveal0: 2.1, reveal1: 3.3,
  scatter: 3.75, land: 4.25, rew: [4.625, 4.875, 5.125],
  freeze: 5.25, siap: 5.48, push1: 5.98,
  put: [6.0, 6.25, 6.5], btn: 6.5, fly0: 6.55, press: 7.0,
  card: 8.5, off0: 13.5, off1: 13.9,
};
export const CAPS = [
  { t0: 0.55, t1: 2.2, text: 'Guys, besok ada yang seru!' },
  { t0: 2.2, t1: 3.8, text: 'Tradix Community bareng BingX,' },
  { t0: 3.8, t1: 5.3, text: 'dua minggu penuh, banyak reward-nya!' },
  { t0: 5.48, t1: 6.1, text: 'Kamu siap?', srtOnly: true },
  { t0: 6.1, t1: 7.65, text: 'Follow Tradix Community sekarang,' },
  { t0: 7.65, t1: 9.2, text: 'detailnya besok!' },
];

const CX = W / 2, CY = 880;                   // stage centre (kept above the caption band and app UI)
const WIN = { w: 900, h: 640 };               // the event window
const TILE = 108, GAP = 14, COLS = 7, ROWS = 2;
const GRID = E.snapGrid(COLS, ROWS, TILE, GAP, CX - (COLS * TILE + (COLS - 1) * GAP) / 2, CY - 150);
const REW = [
  { k: 'voucher', a: '5–10', b: 'Bonus Voucher' },
  { k: 'gold', a: '$50', b: 'Voucher' },
  { k: 'shirt', a: 'BingX', b: 'T-shirt' },
];
const RW = 286, RH = 200, RG = 18, RY = CY + 150;
const rx = i => CX - (3 * RW + 2 * RG) / 2 + i * (RW + RG);
const BTN = { w: 620, h: 150, y: CY };

// ── helpers ──
function text(g, s, x, y, px, wt = 500, fam = 'ui', col = PAL.text, align = 'center', a = 1, track = 0) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; g.font = font(px, wt, fam); g.fillStyle = col; g.textAlign = align; g.textBaseline = 'alphabetic';
  if (track) g.letterSpacing = `${track}px`;
  g.fillText(s, x, y); g.restore();
}
const pulse = (t, at, d = 0.18) => (t >= at && t < at + d) ? 1 - (t - at) / d : 0;
// freeze: picture time stops at T.freeze until the put-away starts
const pt = t => (t >= T.freeze && t < T.push1) ? T.freeze : t;

// window content, drawn once into a buffer, revealed by light
function windowArt() {
  const [c, g] = E.buf('win', WIN.w, WIN.h);
  g.clearRect(0, 0, WIN.w, WIN.h);
  E.panel(g, 0, 0, WIN.w, WIN.h, { r: 28, shadow: 0 });
  g.fillStyle = PAL.line; g.fillRect(0, 70, WIN.w, 1);
  text(g, 'event.tradix', 40, 46, 26, 500, 'mono', PAL.dim, 'left');
  text(g, 'LIVE 01.12', WIN.w - 40, 46, 24, 600, 'mono', PAL.mute, 'right', 1, 2);
  text(g, 'TRADIX COMMUNITY  ×  BINGX', WIN.w / 2, 190, 30, 600, 'mono', PAL.dim, 'center', 1, 4);
  text(g, 'Trading', WIN.w / 2, 330, 120, 650, 'disp', PAL.text);
  text(g, 'Event', WIN.w / 2, 455, 120, 650, 'disp', PAL.text);
  text(g, '1 – 14 Desember 2026', WIN.w / 2, 560, 44, 500, 'ui', PAL.dim);
  return c;
}

function tileArt(g, x, y, s, n, a = 1, lit = 0) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
  E.panel(g, -TILE / 2, -TILE / 2, TILE, TILE, { r: 20, cheap: true, fill: PAL.surf2 });
  text(g, String(n).padStart(2, '0'), 0, 26, 44, 600, 'disp', E.mix(PAL.dim, PAL.text, lit));
  text(g, 'DES', 0, -26, 17, 600, 'mono', PAL.mute, 'center', 1, 3);
  g.restore();
}

function rewardIcon(g, k, x, y) {
  g.save(); g.translate(x, y); g.lineWidth = 3; g.strokeStyle = PAL.text; g.fillStyle = PAL.text;
  if (k === 'voucher' || k === 'gold') {
    const p = new Path2D(); const w = 92, h = 56;
    p.moveTo(-w / 2, -h / 2); p.lineTo(w / 2, -h / 2); p.lineTo(w / 2, -9); p.arc(w / 2, 0, 9, -Math.PI / 2, Math.PI / 2, true); p.lineTo(w / 2, h / 2); p.lineTo(-w / 2, h / 2); p.lineTo(-w / 2, 9); p.arc(-w / 2, 0, 9, Math.PI / 2, -Math.PI / 2, true); p.closePath();
    E.litShape(g, p, { bbox: [-w / 2, -h / 2, w, h] });
    g.setLineDash([5, 5]); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2 - 26, -h / 2 + 6); g.lineTo(w / 2 - 26, h / 2 - 6); g.stroke(); g.setLineDash([]);
    text(g, k === 'gold' ? '$' : '%', -10, 12, 30, 700, 'disp', PAL.text);
  } else {
    const p = new Path2D();
    p.moveTo(-22, -30); p.lineTo(-48, -18); p.lineTo(-38, 4); p.lineTo(-28, 0); p.lineTo(-28, 32); p.lineTo(28, 32); p.lineTo(28, 0); p.lineTo(38, 4); p.lineTo(48, -18); p.lineTo(22, -30);
    p.bezierCurveTo(14, -18, -14, -18, -22, -30); p.closePath();
    E.litShape(g, p, { bbox: [-48, -30, 96, 62] });
  }
  g.restore();
}

function rewardCard(g, i, t) {
  const t0 = T.rew[i]; if (t < t0) return;
  const p = seg(t, t0, t0 + 0.25), q = back(p, 1.3);
  // put-away: reward cards retract on the first put-away beat (squash into a point)
  const r = seg(t, T.put[0], T.put[0] + 0.2); if (r >= 1) return;
  const x = rx(i) + RW / 2, y = RY + RH / 2 + (1 - q) * 60;
  g.save(); g.translate(x, y); g.scale(1 - ei(r) * 0.95, (1 - ei(r)) * (0.85 + 0.15 * q)); g.globalAlpha *= clamp(p * 3);
  E.panel(g, -RW / 2, -RH / 2, RW, RH, { r: 24 });
  rewardIcon(g, REW[i].k, 0, -38);
  text(g, REW[i].a, 0, 44, 40, 650, 'disp', PAL.text);
  text(g, REW[i].b, 0, 80, 26, 500, 'ui', PAL.dim);
  g.restore();
}

// ── scenes ──
function sceneDate(g, t) {
  const cam = E.camera({ x: CX, y: CY, zoom: lerp(1.12, 1.0, eio(seg(t, 0, 2.0))) }); cam.apply(g);
  const out = seg(t, T.expand, T.expand + 0.22);             // number collapses into the window title as it expands
  if (out >= 1) return;
  g.save(); g.translate(CX, CY); g.scale(1 - 0.55 * eo(out), 1 - 0.55 * eo(out)); g.globalAlpha *= 1 - out;
  if (t < 0.3) { E.caret(g, 0, -60, 220, { on: Math.floor(t / 0.125) % 2 ? 0.25 : 1 }); }
  else {
    E.scramble(g, '01.12', 0, 40, t, [T.lockA, T.lockB, T.lockB, T.lockC, T.lockD], { px: 260, align: 'center', start: 0.25, tracking: -0.045 });
    text(g, 'DESEMBER 2026', 0, 160, 40, 600, 'mono', PAL.dim, 'center', seg(t, T.lockD, T.lockD + 0.15), 8);
    E.caret(g, 300, -55, 200, { on: t > T.lockD ? 1 : (Math.floor(t / 0.125) % 2 ? 0.3 : 1), sy: 1 + 0.25 * pulse(t, T.lockD, 0.2) });
  }
  g.restore();
}

function sceneWindow(g, t) {
  if (t < T.expand || t >= T.scatter + 0.5) return;
  const cam = E.camera({ x: CX, y: CY, zoom: t < T.scatter ? lerp(1.0, 1.08, eio(seg(t, T.expand, T.scatter))) : lerp(1.08, 0.94, eo(seg(t, T.scatter, T.land))) }); cam.apply(g);
  const e = seg(t, T.expand - 1 / 24, T.expand + 0.28), q = back(e, 1.3);
  const brk = seg(t, T.scatter, T.scatter + 0.12);                 // window breaks into the tiles
  const w = lerp(380, WIN.w, q), h = lerp(170, WIN.h, q);
  g.save(); g.globalAlpha *= 1 - brk; g.translate(CX, CY); g.scale(1, 1 - 0.3 * brk);
  const art = windowArt();
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 90; g.shadowOffsetY = 40;
  g.fillStyle = PAL.surf; rr(g, -w / 2, -h / 2, w, h, 28); g.fill(); g.shadowColor = 'transparent';
  E.lightReveal(g, art, -w / 2, -h / 2, w, h, seg(t, T.reveal0, T.reveal1), { base: 0.1, glint: 0.18, soft: 300 });
  g.restore();
}

function sceneGrid(g, t) {
  if (t < T.scatter || t >= T.put[2] + 0.25) return;
  const z = t < T.land ? lerp(1.08, 0.94, eo(seg(t, T.scatter, T.land))) : lerp(0.94, 1.0, eio(seg(t, T.land, T.freeze)));
  const zf = t >= T.siap ? lerp(1, 1.16, eio(seg(t, T.siap, T.push1))) : 1;   // push-in through the frozen frame
  const cam = E.camera({ x: CX, y: CY + (t >= T.siap ? 40 * eio(seg(t, T.siap, T.push1)) : 0), zoom: z * zf }); cam.apply(g);
  const tp = pt(t);
  GRID.forEach((s, i) => {
    const R = hash(i * 7.31 + 2), R2 = hash(i * 3.17 + 9);
    const from = { x: CX + (R - 0.5) * WIN.w * 0.8, y: CY + (R2 - 0.5) * WIN.h * 0.7, rot: (R - 0.5) * 0.9, s: 0.6 };
    const to = { x: s.x, y: s.y, rot: 0, s: 1 };
    const p = seg(tp, T.scatter + 0.06, T.land), ps = E.flyPose(from, to, p, { over: 1.3 });
    // put-away: row 2 on put[1], row 1 on put[2]
    const ra = seg(t, s.j === 1 ? T.put[1] : T.put[2], (s.j === 1 ? T.put[1] : T.put[2]) + 0.2); if (ra >= 1) return;
    const lit = tp >= T.land ? clamp(1 - (tp - T.land - i * 0.03) * 2) : 0;
    g.save(); g.translate(ps.x, ps.y); g.rotate(ps.rot); g.scale(1 - ei(ra), 1 - ei(ra) * 0.9);
    tileArt(g, 0, 0, ps.s, i + 1, clamp(p * 4), lit);
    g.restore();
  });
  [0, 1, 2].forEach(i => rewardCard(g, i, tp >= T.put[0] ? t : tp));
  // freeze overlay + headline
  if (t >= T.freeze && t < T.push1 + 0.25) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    const d = seg(t, T.freeze, T.freeze + 0.08) * (1 - seg(t, T.push1, T.push1 + 0.25));
    g.fillStyle = `rgba(4,5,8,${0.55 * d})`; g.fillRect(0, 0, W, H);
    const a = seg(t, T.siap, T.siap + 0.12) * (1 - seg(t, T.push1, T.push1 + 0.2));
    const sc = 1 + 0.06 * (1 - eo(seg(t, T.siap, T.siap + 0.25)));
    g.save(); g.translate(CX, CY + 30); g.scale(sc, sc); text(g, 'Kamu siap?', 0, 0, 128, 700, 'disp', PAL.text, 'center', a); g.restore();
  }
}

function sceneFollow(g, t) {
  if (t < T.btn || t >= T.card + 0.3) return;
  const cam = E.camera({ x: CX, y: CY, zoom: lerp(1.0, 1.06, eio(seg(t, T.btn, T.card))) * (1 + 0.025 * pulse(t, T.press, 0.3)) }); cam.apply(g);
  const e = seg(t, T.btn, T.btn + 0.28), q = back(e, 1.3);
  const prs = t >= T.press ? 1 : 0, sq = pulse(t, T.press, 0.16);
  const out = seg(t, T.card, T.card + 0.25);
  const w = BTN.w * q * (1 + 0.04 * sq) * (1 + 0.12 * eo(out)), h = BTN.h * q * (1 - 0.1 * sq);
  g.save(); g.translate(CX, BTN.y); g.globalAlpha *= 1 - out;
  const p = new Path2D(); p.roundRect(-w / 2, -h / 2, w, h, h / 2);
  if (prs) E.litShape(g, p, { accent: true, glowR: 50, bbox: [-w / 2, -h / 2, w, h] });
  else E.litShape(g, p, { bbox: [-w / 2, -h / 2, w, h], sweep: seg(t, T.btn + 0.1, T.btn + 0.9) });
  if (e > 0.5) {
    const col = prs ? '#04121F' : PAL.text;
    text(g, prs ? 'Following' : 'Follow', prs ? -28 : 0, 20, 60, 650, 'ui', col, 'center');
    if (prs) { g.strokeStyle = col; g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round'; const k = eo(seg(t, T.press, T.press + 0.2)), bx = 150;
      g.beginPath(); g.moveTo(bx, 0); g.lineTo(bx + 14 * Math.min(1, k * 2), 14 * Math.min(1, k * 2)); if (k > 0.5) g.lineTo(bx + 14 + 26 * (k - 0.5) * 2, 14 - 32 * (k - 0.5) * 2); g.stroke(); }
  }
  g.restore();
  text(g, '@tradixcommunity', CX, BTN.y - 130, 44, 500, 'mono', PAL.dim, 'center', seg(t, T.btn + 0.1, T.btn + 0.3) * (1 - out), 1);
  // the caret flies to the button and presses it (living element)
  if (t >= T.fly0 && t < T.press + 0.4) {
    const from = [CX - 360, CY + 420], to = [CX + 230, BTN.y + 30];
    const pts = []; const p2 = eo(seg(t, T.fly0, T.press - 0.04));
    for (let i = 0; i <= 24; i++) { const u = Math.max(0, p2 - 0.35 + 0.35 * i / 24); pts.push([lerp(from[0], to[0], u) + Math.sin(u * Math.PI) * -120, lerp(from[1], to[1], u) - Math.sin(u * Math.PI) * 160]); }
    const fade = 1 - seg(t, T.press + 0.1, T.press + 0.4);
    if (p2 < 1) E.trail(g, pts, { width: 7, alpha: fade });
    const [x, y] = pts[pts.length - 1];
    E.caret(g, x, y, 90, { sy: 1 - 0.35 * sq, sx: 1 + 0.4 * sq, alpha: fade });
  }
}

function sceneCard(g, t) {
  if (t < T.card) return;
  g.setTransform(1, 0, 0, 1, 0, 0);
  const e = (k, d = 0.25) => eo(seg(t, T.card + k, T.card + k + d));
  const off = seg(t, T.off0, T.off1);                              // CRT-off: squash to a line, then a point
  g.save(); g.translate(CX, H / 2);
  g.scale(off < 0.6 ? 1 : 1 - ei(seg(off, 0.6, 1)), off < 0.6 ? 1 - 0.995 * ei(seg(off, 0, 0.6)) : 0.005);
  g.translate(-CX, -H / 2);
  const y0 = 700;
  text(g, 'TRADIX COMMUNITY  ×  BINGX', CX, y0, 32, 600, 'mono', PAL.dim, 'center', e(0.05), 4);
  g.save(); g.translate(CX, y0 + 180); const s = 0.92 + 0.08 * back(seg(t, T.card, T.card + 0.3), 1.3); g.scale(s, s);
  text(g, 'TRADING EVENT', 0, 0, 118, 700, 'disp', PAL.text, 'center', e(0, 0.2)); g.restore();
  text(g, '1 – 14 Desember 2026', CX - 26, y0 + 300, 60, 600, 'ui', PAL.text, 'center', e(0.25));
  E.caret(g, CX + 310, y0 + 280, 66, { on: t > T.card + 0.5 ? (Math.floor(t / 0.5) % 2 ? 0.35 : 1) : e(0.25) });
  text(g, 'Follow  @tradixcommunity', CX, y0 + 430, 40, 500, 'mono', PAL.dim, 'center', e(0.5));
  text(g, 'Detail lengkap besok.', CX, y0 + 500, 40, 500, 'ui', PAL.dim, 'center', e(0.5));
  text(g, 'Trading kripto berisiko. Bukan ajakan investasi.', CX, 1660, 34, 400, 'ui', PAL.dim, 'center', e(0.75));
  g.restore();
  if (off >= 0.6 && off < 1) { E.glow(g, CX, H / 2, 160 * (1 - off), '#ffffff', 0.6 * (1 - off)); }
}

export function renderFilm(g, t, o = {}) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (t >= T.off1) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); return; }
  const darkEnd = seg(t, T.off0, T.off1);
  E.bg(g, { cx: W * 0.5, cy: H * 0.36, dark: darkEnd * 0.9 });
  const gz = t < T.scatter ? lerp(1.28, 1.08, eio(seg(t, 0, T.scatter))) : 1;
  E.grid(g, { ox: CX, oy: CY, scale: gz, alpha: (0.6 + 0.4 * seg(t, T.scatter, T.land)) * (1 - darkEnd) });
  E.glow(g, CX, CY, 700, PAL.accent, 0.05 + 0.06 * pulse(t, T.press, 0.6));
  sceneDate(g, t); g.setTransform(1, 0, 0, 1, 0, 0);
  sceneWindow(g, t); g.setTransform(1, 0, 0, 1, 0, 0);
  sceneGrid(g, t); g.setTransform(1, 0, 0, 1, 0, 0);
  sceneFollow(g, t); g.setTransform(1, 0, 0, 1, 0, 0);
  sceneCard(g, t); g.setTransform(1, 0, 0, 1, 0, 0);
  E.vignette(g, 0.5);
  if (!o.nosub) for (const c of CAPS) {
    if (c.srtOnly || t < c.t0 || t >= c.t1) continue;
    const a = Math.min(seg(t, c.t0, c.t0 + 0.16), 1 - seg(t, c.t1 - 0.12, c.t1));
    E.toast(g, c.text, a, { y: H - 300, px: 44 });
  }
}

export function buildEvents() {
  const ev = [];
  const add = (t, type, x = {}) => ev.push({ t: +t.toFixed(4), type, ...x });
  add(0, 'tick'); add(0.125, 'tick', { v: 0.5 });
  for (let k = 0; k < 12; k++) add(0.25 + k * 0.0625, 'grain', { v: 0.4 });
  [T.lockA, T.lockB, T.lockC, T.lockD].forEach((t, i) => add(t, 'lock', { i }));
  add(T.expand - 0.1, 'whoosh'); add(T.reveal0 - 0.1, 'shimmer', { d: T.reveal1 - T.reveal0 + 0.2 });
  add(T.scatter, 'break');
  GRID.forEach((s, i) => add(T.land + i * 0.012, 'land', { i, pan: (s.x - CX) / CX }));
  T.rew.forEach((t, i) => add(t, 'pop', { i }));
  add(T.freeze, 'freeze');
  T.put.forEach((t, i) => add(t, 'retract', { i }));
  add(T.btn, 'whoosh', { v: 0.6 });
  add(T.press, 'press');
  add(T.card, 'card'); add(T.card + 0.05, 'shimmer', { d: 1.0 });
  add(T.off0 + 0.15, 'crtoff');
  return ev;
}

export function texts(t) {
  const out = [];
  if (t >= T.card + 0.4 && t < T.off0) out.push(
    { id: 'title', text: 'TRADING EVENT · 1 – 14 Desember 2026', x0: 100, y0: 780, x1: 980, y1: 1010 },
    { id: 'follow', text: 'Follow @tradixcommunity · Detail lengkap besok.', x0: 200, y0: 1090, x1: 880, y1: 1210 },
    { id: 'disc', text: 'Trading kripto berisiko. Bukan ajakan investasi.', x0: 120, y0: 1625, x1: 960, y1: 1670 });
  if (t >= T.siap + 0.12 && t < T.push1) out.push({ id: 'siap', text: 'Kamu siap?', x0: 220, y0: 800, x1: 860, y1: 940, pass: true });
  return out;
}
