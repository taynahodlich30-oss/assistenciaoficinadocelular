// RH Mecânica Náutica: pure function of time. window.seek(t) paints frame t (see lib/motion.js).
// 124 bpm, 31 beats = 15 s. Plan: docs/shotlist.md. Every image is cut from the client's own banner.
import * as M from './lib/motion.js';

const { W, H, FORMAT, E, prog, lerp, clamp, springU, springKeys, SPRING, wobble, font, layout, glyph, text, fill, cover, rrect, fitSize, shake, kf, hash01 } = M;

// Brand tokens from the banner: deep navy sea, one cyan accent, white type.
const C = { deep: '#020b16', navy: '#06203a', sea: '#0b3a63', cyan: '#22C9F2', white: '#FFFFFF', dim: '#9FB8CC' };
const DISPLAY = 'Display', UI = 'UI';
const DF = (s) => font(s, 900, DISPLAY), UF = (s, w = 600) => font(s, w, UI);

const SERV = [
  { u: 8, n: '01', title: 'JET SKI', sub: 'Revisão e manutenção', img: 'jetski', fx: 0.45, fy: 0.6, z: [1.0, 1.14] },
  { u: 11, n: '02', title: 'MOTOR DE POPA', sub: 'Revisão e manutenção', img: 'popa', contain: true, z: [1.0, 1.06] },
  { u: 14, n: '03', title: 'MOTOR DE CENTRO', sub: 'Revisão e manutenção', img: 'mercruiser', fx: 0.4, fy: 0.5, z: [1.02, 1.16] },
  { u: 17, n: '04', title: 'DIAGNÓSTICO', sub: 'Computadorizado', img: null },
];
const PHONE = '18 99812-9999';

const HITS = [
  [0, 'O FINAL', 'impact'],
  [1, 'DO ANO', 'pop', { pitch: 'E5' }],
  [2, 'TÁ', 'pop', { pitch: 'A5' }],
  [2.5, 'CHEGANDO!', 'thud'],
  [4, 'jet ski passa', 'whoosh', { len: 0.9, from: 400, to: 3000 }],
  [8, 'card jet ski', 'whoosh', { len: 0.45, from: 2400, to: 600 }],
  [8.25, 'jet ski pousa', 'thud'],
  [11, 'card popa', 'whoosh', { len: 0.4, from: 2400, to: 600, pan: 0.3 }],
  [14, 'card centro', 'whoosh', { len: 0.4, from: 2400, to: 600, pan: -0.3 }],
  [17, 'card diagnóstico', 'whoosh', { len: 0.4, from: 2400, to: 600 }],
  [18, 'scan', 'blip', { pitch: 'A6' }],
  [19, 'scan ok', 'bell', { pitch: 'E6' }],
  [20.5, 'para o logo', 'swell'],
  [21, 'logo', 'impact'],
  [22, 'nome', 'bell', { pitch: 'A5' }],
  [25, 'logo sobe', 'whoosh', { len: 0.5, from: 600, to: 2400 }],
  [26, 'CHAMA NO WHATSAPP', 'click'],
  [27, 'número', 'type', { n: 10, len: 0.6 }],
  [28, 'número completo', 'bell', { pitch: 'C#6' }],
  [29, 'mote', 'pop', { pitch: 'E6' }],
];

// ---------------------------------------------------------------- the sea (every scene sits on it)
function sea(ctx, u, glow = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, C.deep); g.addColorStop(0.55, C.navy); g.addColorStop(1, C.sea);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // swell lines drifting with the beat
  ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const y0 = H * 0.42 + i * i * 7.2, a = 0.05 + i * 0.012;
    ctx.strokeStyle = `rgba(34,201,242,${a + glow * 0.05})`;
    ctx.beginPath();
    for (let x = -20; x <= W + 20; x += 20) {
      const y = y0 + Math.sin(x * (0.006 - i * 0.0002) + u * 0.9 + i * 1.7) * (6 + i * 2.2);
      x === -20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

// ---------------------------------------------------------------- S1 hook   (u 0..8)
const LINES = [
  { s: 'O FINAL', u: 0, c: C.white },
  { s: 'DO ANO', u: 1, c: C.white },
  { s: 'TÁ', u: 2, c: C.white },
  { s: 'CHEGANDO!', u: 2.5, c: C.cyan },
];
function sceneHook(ctx, u, IMG) {
  const s = FORMAT.safe;
  const size = fitSize(ctx, 'CHEGANDO!', 900, DISPLAY, s.w, 260, -0.02);
  const lh = size * 0.98, top = 640;
  ctx.save();
  shake(ctx, u, 0, 18); shake(ctx, u, 2.5, 14, 5);
  LINES.forEach((ln, i) => {
    const f = DF(ln.u === 2.5 ? size : size * 0.96);
    const L = layout(ctx, ln.s, f, -0.02 * size);
    const base = top + i * lh;
    const x0 = s.x;
    const exit = E.inBack(prog(u, 6.6 + i * 0.08, 7.5 + i * 0.08), 1.3);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, base - L.asc - 30, W, L.asc + L.desc + 60); ctx.clip();
    L.glyphs.forEach((g, j) => {
      const k = springU(u, ln.u - (i === 0 ? 0.3 : 0.08) + j * 0.035, SPRING.bouncy);
      if (k <= 0) return;
      const yy = base + (1 - k) * (L.asc + 40) - exit * (L.asc + 80);
      glyph(ctx, g.ch, x0 + g.cx, yy, f, ln.c);
    });
    ctx.restore();
  });
  ctx.restore();

  // the jet ski tears across the frame, cutting through the swell
  const p = prog(u, 3.2, 6.6);
  if (p > 0 && p < 1 && IMG.jetski) {
    const w = 1500, h = w * IMG.jetski.height / IMG.jetski.width;
    const x = lerp(W + 80, -w - 80, E.inOutSine(p));
    const y = 1330 + Math.sin(u * 5) * 10;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-0.04 + Math.sin(u * 4) * 0.015); ctx.translate(-w / 2, -h / 2);
    ctx.drawImage(IMG.jetskiF, 0, 0, w, h);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- S2 services   (u 7.5..21)
function serviceCard(ctx, u, sv, i, dx, IMG) {
  const s = FORMAT.safe;
  const x = s.x + dx, y = 290, w = s.w, h = 780;
  if (x > W || x + w < 0) return;
  // card: real photo, slow log push-in while it is on screen
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24;
  rrect(ctx, x, y, w, h, 40); ctx.fillStyle = C.deep; ctx.fill();
  ctx.restore();
  const pz = prog(u, sv.u - 0.5, sv.u + 3.5);
  if (sv.contain && IMG[sv.img]) {
    const im = IMG[sv.img], z = sv.z[0] * (sv.z[1] / sv.z[0]) ** pz;
    ctx.save(); rrect(ctx, x, y, w, h, 40); ctx.clip(); ctx.filter = 'blur(28px) brightness(0.6)';
    cover(ctx, im, x - 60, y - 60, w + 120, h + 120, { fx: 0.5, fy: 0.6, zoom: 1.0 });
    ctx.restore();
    ctx.save(); rrect(ctx, x, y, w, h, 40); ctx.clip();
    const ih = h * 1.02 * z, iw = ih * im.width / im.height;
    ctx.drawImage(IMG.popaF || im, x + w / 2 - iw / 2, y + h - ih + 10, iw, ih);
    ctx.restore();
  } else if (sv.img && IMG[sv.img]) {
    const z = sv.z[0] * (sv.z[1] / sv.z[0]) ** pz;
    cover(ctx, IMG[sv.img], x, y, w, h, { fx: sv.fx, fy: sv.fy, zoom: z, radius: 40 });
  } else {
    diagPanel(ctx, u, sv, x, y, w, h, IMG);
  }
  // cyan rule + number tab sitting on the card's lower edge
  const k = springU(u, sv.u + 0.05, SPRING.snappy);
  ctx.fillStyle = C.cyan;
  rrect(ctx, x + 40, y + h - 36, 170 * k, 72, 36); ctx.fill();
  if (k > 0.2) text(ctx, sv.n, x + 72, y + h + 18, DF(52), C.deep);

  // title + subtitle, glyphs rising into a clip
  const ts = Math.min(150, fitSize(ctx, sv.title, 900, DISPLAY, w, 150, -0.02));
  const f = DF(ts), L = layout(ctx, sv.title, f, -0.02 * ts);
  const base = y + h + 120 + ts * 0.75;
  ctx.save(); ctx.beginPath(); ctx.rect(x - 40, base - L.asc - 20, w + 80, L.asc + L.desc + 40); ctx.clip();
  L.glyphs.forEach((g, j) => {
    const kk = springU(u, sv.u + 0.1 + j * 0.03, SPRING.bouncy);
    if (kk <= 0) return;
    glyph(ctx, g.ch, x + g.cx, base + (1 - kk) * (L.asc + 30), f, C.white);
  });
  ctx.restore();
  const sp = E.outQuint(prog(u, sv.u + 0.5, sv.u + 1.1));
  if (sp > 0) { ctx.globalAlpha = sp; text(ctx, sv.sub, x + 4 + (1 - sp) * 60, base + 90, UF(54), C.cyan); ctx.globalAlpha = 1; }
}

// Diagnóstico: the banner's own laptop icon, big, with a scan sweeping it and a ring filling.
function diagPanel(ctx, u, sv, x, y, w, h, IMG) {
  ctx.save(); rrect(ctx, x, y, w, h, 40); ctx.clip();
  const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 40, x + w / 2, y + h / 2, h * 0.7);
  g.addColorStop(0, '#0d4a7a'); g.addColorStop(1, C.deep);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const cx = x + w / 2, cy = y + h / 2;
  // ring gauge
  const p = E.inOutCubic(prog(u, 17.4, 19));
  ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(34,201,242,0.15)'; ctx.beginPath(); ctx.arc(cx, cy, 300, 0, M.TAU); ctx.stroke();
  if (p > 0) { ctx.strokeStyle = C.cyan; ctx.beginPath(); ctx.arc(cx, cy, 300, -Math.PI / 2, -Math.PI / 2 + p * M.TAU); ctx.stroke(); }
  if (IMG.ic_diag) {
    const iw = 360, ih = iw * IMG.ic_diag.height / IMG.ic_diag.width;
    const pop = 1 + 0.08 * wobble(u - 19, 2.2, 4);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(pop, pop);
    ctx.drawImage(IMG.ic_diag, -iw / 2, -ih / 2, iw, ih);
    ctx.restore();
    // scan line
    const sp = prog(u, 17.3, 19);
    if (sp > 0 && sp < 1) {
      const sy = cy - ih / 2 + ih * ((sp * 2) % 1);
      const sg = ctx.createLinearGradient(0, sy - 40, 0, sy + 4);
      sg.addColorStop(0, 'rgba(34,201,242,0)'); sg.addColorStop(1, 'rgba(34,201,242,0.8)');
      ctx.fillStyle = sg; ctx.fillRect(cx - iw / 2 - 30, sy - 40, iw + 60, 44);
    }
  }
  const pct = Math.round(p * 100);
  text(ctx, pct < 100 ? `${pct}%` : 'OK', cx, cy + 230, DF(64), C.white, 'center');
  ctx.restore();
}

function sceneServices(ctx, u, IMG) {
  // each card is a whip: A slides out while B slides in, both on screen
  const pos = springKeys(u, [[0, -1], [7.75, 0], [10.75, 1], [13.75, 2], [16.75, 3], [20.4, 4.2]], SPRING.snappy);
  SERV.forEach((sv, i) => serviceCard(ctx, u, sv, i, (i - pos) * (W + 60), IMG));
  // header strip: what all four are
  const hk = springU(u, 7.9, SPRING.snappy) * (1 - E.inQuad(prog(u, 20, 20.6)));
  if (hk > 0) {
    ctx.save(); ctx.globalAlpha = clamp(hk);
    text(ctx, 'RH MECÂNICA NÁUTICA', FORMAT.safe.x, 250 - (1 - hk) * 40, UF(40, 700), C.dim, 'left', 6);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- S3 logo + S4 CTA   (u 20.6..31)
function sceneBrand(ctx, u, IMG) {
  const s = FORMAT.safe;
  const logo = IMG.logo;
  // iris opens on the logo at the drop
  const r = Math.hypot(W, H) * 0.6 * springU(u, 20.75, SPRING.gentle);
  // logo position: centred big, then rises to the top for the CTA
  const [ly, ls] = springKeys(u, [[0, [800, 1.0]], [25, [590, 0.68]]], SPRING.gentle);
  const zoom = 1.18 * (1 / 1.18) ** E.outCubic(prog(u, 20.75, 23));
  ctx.save();
  ctx.beginPath(); ctx.arc(W / 2, 820, Math.max(0, r), 0, M.TAU); ctx.clip();
  sea(ctx, u, 1);
  // halo behind logo
  const hg = ctx.createRadialGradient(W / 2, ly, 20, W / 2, ly, 620 * ls);
  hg.addColorStop(0, 'rgba(34,201,242,0.28)'); hg.addColorStop(1, 'rgba(34,201,242,0)');
  ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
  if (logo) {
    const lw = 700 * ls * zoom, lh = lw * logo.height / logo.width;
    // the logo's own dark badge: a disc in its background colour hides the crop's square
    const R = Math.hypot(lw, lh) * 0.52;
    const dg = ctx.createRadialGradient(W / 2, ly, R * 0.8, W / 2, ly, R * 1.08);
    dg.addColorStop(0, '#010916'); dg.addColorStop(1, 'rgba(1,9,22,0)');
    ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(W / 2, ly, R * 1.08, 0, M.TAU); ctx.fill();
    const rk = E.outCubic(prog(u, 21, 22.2));
    ctx.strokeStyle = C.cyan; ctx.lineWidth = 6 * ls; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(W / 2, ly, R * 0.96, Math.PI * 0.5, Math.PI * 0.5 + rk * M.TAU); ctx.stroke();
    ctx.drawImage(IMG.logoF, W / 2 - lw / 2, ly - lh / 2, lw, lh);
  }
  ctx.restore();

  // tagline under the logo while it is big
  const tp = E.outQuint(prog(u, 22, 22.6)) * (1 - E.inQuad(prog(u, 24.6, 25.1)));
  if (tp > 0) {
    ctx.globalAlpha = tp;
    text(ctx, 'JET SKI  •  POPA  •  CENTRO', W / 2, 1360 + (1 - tp) * 40, UF(46, 700), C.white, 'center', 4);
    text(ctx, 'Revisão, manutenção e diagnóstico', W / 2, 1430 + (1 - tp) * 40, UF(40, 500), C.dim, 'center');
    ctx.globalAlpha = 1;
  }

  // CTA
  if (u >= 25.8) {
    const ck = springU(u, 26, SPRING.snappy);
    const cy = 1090;
    // cyan pill with "CHAMA NO WHATSAPP"
    const pf = UF(44, 700), pw = 660;
    ctx.save(); ctx.translate(W / 2, cy); ctx.scale(ck, ck);
    rrect(ctx, -pw / 2, -50, pw, 100, 50); ctx.fillStyle = C.cyan; ctx.fill();
    text(ctx, 'CHAMA NO WHATSAPP', 0, 16, pf, C.deep, 'center', 3);
    ctx.restore();
    // phone number cascades in, digit by digit
    const ns = fitSize(ctx, PHONE, 900, DISPLAY, s.w, 150, -0.01);
    const f = DF(ns), L = layout(ctx, PHONE, f, -0.01 * ns);
    const nx = (W - L.width) / 2, nb = 1290;
    const pulse = 1 + 0.04 * wobble(u - 28, 2, 4);
    ctx.save(); ctx.translate(W / 2, nb - L.asc / 2); ctx.scale(pulse, pulse); ctx.translate(-W / 2, -(nb - L.asc / 2));
    L.glyphs.forEach((g, j) => {
      const k = springU(u, 27 + j * 0.09, SPRING.bouncy);
      if (k <= 0) return;
      glyph(ctx, g.ch, nx + g.cx, nb + (1 - k) * 60, f, C.white, k, k);
    });
    ctx.restore();
    // underline sweep, like the banner's swoosh
    const up = E.outCubic(prog(u, 28, 28.7));
    if (up > 0) {
      ctx.strokeStyle = C.cyan; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(nx + 40, nb + 50); ctx.quadraticCurveTo(W / 2, nb + 80, nx + 40 + (L.width - 80) * up, nb + 50); ctx.stroke();
    }
    // the client's own line
    const mp = springU(u, 29, SPRING.snappy);
    if (mp > 0) {
      ctx.save(); ctx.globalAlpha = clamp(mp);
      text(ctx, 'Chama que o final do ano', W / 2, 1420 + (1 - mp) * 40, DF(56), C.white, 'center');
      text(ctx, 'tá chegando!', W / 2, 1486 + (1 - mp) * 40, DF(56), C.cyan, 'center');
      ctx.restore();
    }
  }
}

M.film({
  fonts: [DF(100), UF(40)],
  images: {
    jetski: 'assets/jetski.png', popa: 'assets/popa.png', mercruiser: 'assets/mercruiser.png',
    logo: 'assets/logo.png', ic_diag: 'assets/ic_diag.png',
  },
  hits: HITS,
  init(ctx, IMG) {
    // soften the hard edges of crops cut out of the banner so they sit in the sea
    const feather = (im, fx, fy) => {
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      x.globalCompositeOperation = 'destination-in';
      const gx = x.createLinearGradient(0, 0, c.width, 0);
      gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(fx, '#000'); gx.addColorStop(1 - fx, '#000'); gx.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = gx; x.fillRect(0, 0, c.width, c.height);
      const gy = x.createLinearGradient(0, 0, 0, c.height);
      gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(fy, '#000'); gy.addColorStop(1 - fy, '#000'); gy.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = gy; x.fillRect(0, 0, c.width, c.height);
      return c;
    };
    if (IMG.jetski) IMG.jetskiF = feather(IMG.jetski, 0.12, 0.16);
    if (IMG.logo) IMG.logoF = feather(IMG.logo, 0.05, 0.05);
    if (IMG.popa) IMG.popaF = feather(IMG.popa, 0.22, 0.0);
  },
  draw(ctx, u, t, IMG) {
    sea(ctx, u);
    if (u < 8.6) sceneHook(ctx, u, IMG);
    if (u >= 7 && u < 21.5) sceneServices(ctx, u, IMG);
    if (u >= 20.7) sceneBrand(ctx, u, IMG);
  },
});
