// RH Mecânica Náutica v2: pure function of time. window.seek(t) paints frame t (see lib/motion.js).
// 120 bpm (1 beat = 0.5 s), 44 beats = 22 s. Plan: docs/shotlist.md. Product photos supplied by the client.
import * as M from './lib/motion.js';

const { W, H, FORMAT, E, prog, lerp, clamp, springU, springKeys, SPRING, wobble, font, layout, glyph, text, fitSize, shake, rrect } = M;

const C = { deep: '#020b16', navy: '#06203a', sea: '#0b3a63', cyan: '#22C9F2', white: '#FFFFFF', dim: '#9FB8CC' };
const DISPLAY = 'Display', UI = 'UI';
const DF = (s) => font(s, 900, DISPLAY), UF = (s, w = 600) => font(s, w, UI);
const PHONE = '18 99812-9999';

// The carousel: one continuous line of products; each lands on its beat.
const BOX = { jet: [980, 620], popa: [680, 780], centro: [1000, 760] };
const ITEMS = [
  { u: 8, img: 'jet_kawasaki', box: 'jet' },
  { u: 10, img: 'jet_seadoo', box: 'jet' },
  { u: 12, img: 'jet_fx_teal', box: 'jet' },
  { u: 14, img: 'jet_fx_white', box: 'jet' },
  { u: 16, img: 'popa_mercury', box: 'popa' },
  { u: 18, img: 'popa_yamaha300', box: 'popa' },
  { u: 20, img: 'popa_yamaha15', box: 'popa', scale: 0.85 },
  { u: 22, img: 'centro_mercruiser', box: 'centro', scale: 0.85 },
  { u: 24, img: 'centro_racing', box: 'centro' },
  { u: 26, img: 'centro_seatek', box: 'centro', scale: 0.9 },
  { u: 28, img: null, box: 'diag' },
];
const SECTIONS = [
  { u: 8, end: 16, n: '01', title: 'JET SKI', sub: 'Revisão e manutenção' },
  { u: 16, end: 22, n: '02', title: 'MOTOR DE POPA', sub: 'Revisão e manutenção' },
  { u: 22, end: 28, n: '03', title: 'MOTOR DE CENTRO', sub: 'Revisão e manutenção' },
  { u: 28, end: 32, n: '04', title: 'DIAGNÓSTICO', sub: 'Computadorizado' },
];

const HITS = [
  [0, 'O FINAL', 'impact'],
  [1, 'DO ANO', 'pop', { pitch: 'E5' }],
  [2, 'TÁ', 'pop', { pitch: 'A5' }],
  [2.5, 'CHEGANDO!', 'thud'],
  [4, 'kawasaki passa', 'whoosh', { len: 0.9, from: 400, to: 3000, pan: -0.4 }],
  [5.75, 'sea-doo passa', 'whoosh', { len: 0.9, from: 3000, to: 500, pan: 0.4 }],
  ...ITEMS.map((it, i) => [it.u, `produto ${i + 1}`, 'whoosh', { len: 0.35, from: 2400, to: 700, pan: i % 2 ? 0.25 : -0.25 }]),
  ...SECTIONS.map((s) => [s.u + 0.1, s.title, 'thud']),
  [29, 'scan', 'blip', { pitch: 'A6' }],
  [30, 'scan ok', 'bell', { pitch: 'E6' }],
  [32, 'para o logo', 'swell'],
  [32.5, 'logo', 'impact'],
  [33.5, 'tagline', 'bell', { pitch: 'A5' }],
  [36, 'logo sobe', 'whoosh', { len: 0.5, from: 600, to: 2400 }],
  [37, 'CHAMA NO WHATSAPP', 'click'],
  [38, 'número', 'type', { n: 10, len: 0.9 }],
  [39.25, 'número completo', 'bell', { pitch: 'C#6' }],
  [40, 'mote', 'pop', { pitch: 'E6' }],
];

// ---------------------------------------------------------------- the sea
function sea(ctx, u, glow = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, C.deep); g.addColorStop(0.55, C.navy); g.addColorStop(1, C.sea);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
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
function pass(ctx, u, im, u0, u1, y, w, dir, flip) {
  const p = prog(u, u0, u1);
  if (!(p > 0 && p < 1) || !im) return;
  const h = w * im.height / im.width;
  const e = E.inOutSine(p);
  const x = dir < 0 ? lerp(W + 60, -w - 60, e) : lerp(-w - 60, W + 60, e);
  ctx.save();
  ctx.translate(x + w / 2, y + Math.sin(u * 5 + u0) * 10);
  ctx.rotate(dir * 0.03 + Math.sin(u * 4) * 0.015);
  if (flip) ctx.scale(-1, 1);
  // spray: a white streak trailing behind
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
}
function sceneHook(ctx, u, IMG) {
  const s = FORMAT.safe;
  const size = fitSize(ctx, 'CHEGANDO!', 900, DISPLAY, s.w, 260, -0.02);
  const lh = size * 0.98, top = 470;
  ctx.save();
  shake(ctx, u, 0, 18); shake(ctx, u, 2.5, 14, 5);
  LINES.forEach((ln, i) => {
    const f = DF(size * (i === 3 ? 1 : 0.96));
    const L = layout(ctx, ln.s, f, -0.02 * size);
    const base = top + i * lh;
    const exit = E.inBack(prog(u, 6.8 + i * 0.08, 7.7 + i * 0.08), 1.3);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, base - L.asc - 30, W, L.asc + L.desc + 60); ctx.clip();
    L.glyphs.forEach((g, j) => {
      const k = springU(u, ln.u - (i === 0 ? 0.3 : 0.08) + j * 0.035, SPRING.bouncy);
      if (k <= 0) return;
      glyph(ctx, g.ch, s.x + g.cx, base + (1 - k) * (L.asc + 40) - exit * (L.asc + 80), f, ln.c);
    });
    ctx.restore();
  });
  ctx.restore();
  // two jet skis cross in opposite directions under the headline
  pass(ctx, u, IMG.jet_kawasaki, 3.2, 6.4, 1500, 900, -1, false);
  pass(ctx, u, IMG.jet_seadoo, 4.9, 8.1, 1560, 760, 1, true);
}

// ---------------------------------------------------------------- S2 products   (u 7.5..32.5)
const STAGE = { x: W / 2, y: 790 };
function drawItem(ctx, u, it, dx, IMG) {
  const x = STAGE.x + dx;
  if (Math.abs(dx) > W * 1.2) return;
  // floor glow + contact shadow under every product
  const gl = ctx.createRadialGradient(x, STAGE.y + 330, 10, x, STAGE.y + 330, 460);
  gl.addColorStop(0, 'rgba(34,201,242,0.35)'); gl.addColorStop(1, 'rgba(34,201,242,0)');
  ctx.save(); ctx.translate(x, STAGE.y + 330); ctx.scale(1, 0.22); ctx.translate(-x, -(STAGE.y + 330));
  ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, STAGE.y + 330, 460, 0, M.TAU); ctx.fill();
  ctx.restore();
  if (it.box === 'diag') return diag(ctx, u, x, IMG);
  const im = IMG[it.img]; if (!im) return;
  const [bw, bh] = BOX[it.box];
  const sc = Math.min(bw / im.width, bh / im.height) * (it.scale || 1);
  const w = im.width * sc, h = im.height * sc;
  // land: tilt in the direction of travel, settle with a wobble; float gently
  const tilt = clamp(dx / W, -1, 1) * -0.12 + 0.03 * wobble(u - it.u, 1.8, 4);
  const bob = Math.sin((u - it.u) * 2.2) * 8;
  const zoom = 1 + 0.06 * prog(u, it.u, it.u + 2);
  ctx.save();
  ctx.translate(x, STAGE.y + 330 - 10 + bob);
  ctx.rotate(tilt); ctx.scale(zoom, zoom);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 30;
  ctx.drawImage(im, -w / 2, -h, w, h);
  ctx.restore();
}

function diag(ctx, u, cx, IMG) {
  const cy = STAGE.y;
  const p = E.inOutCubic(prog(u, 28.4, 30));
  ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(34,201,242,0.15)'; ctx.beginPath(); ctx.arc(cx, cy, 300, 0, M.TAU); ctx.stroke();
  if (p > 0) { ctx.strokeStyle = C.cyan; ctx.beginPath(); ctx.arc(cx, cy, 300, -Math.PI / 2, -Math.PI / 2 + p * M.TAU); ctx.stroke(); }
  const im = IMG.ic_diag;
  if (im) {
    const iw = 380, ih = iw * im.height / im.width;
    const pop = 1 + 0.08 * wobble(u - 30, 2.2, 4);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(pop, pop);
    ctx.drawImage(im, -iw / 2, -ih / 2, iw, ih);
    ctx.restore();
    const sp = prog(u, 28.3, 30);
    if (sp > 0 && sp < 1) {
      const sy = cy - ih / 2 + ih * ((sp * 2) % 1);
      const sg = ctx.createLinearGradient(0, sy - 40, 0, sy + 4);
      sg.addColorStop(0, 'rgba(34,201,242,0)'); sg.addColorStop(1, 'rgba(34,201,242,0.8)');
      ctx.fillStyle = sg; ctx.fillRect(cx - iw / 2 - 30, sy - 40, iw + 60, 44);
    }
  }
  const pct = Math.round(p * 100);
  text(ctx, pct < 100 ? `${pct}%` : 'OK', cx, cy + 220, DF(64), C.white, 'center');
}

function sectionTitle(ctx, u, sc) {
  const s = FORMAT.safe;
  const exitK = E.inBack(prog(u, sc.end - 0.35, sc.end), 1.4);
  if (u < sc.u - 0.2 || exitK >= 1) return;
  // giant outlined number behind the stage
  const nk = springU(u, sc.u, SPRING.gentle);
  ctx.save();
  ctx.globalAlpha = 0.16 * clamp(nk) * (1 - exitK);
  ctx.font = DF(560); ctx.textAlign = 'right'; ctx.lineWidth = 4; ctx.strokeStyle = C.cyan;
  ctx.strokeText(sc.n, W - 40 + (1 - nk) * 200, 860);
  ctx.restore();
  // title
  const ts = Math.min(150, fitSize(ctx, sc.title, 900, DISPLAY, s.w, 150, -0.02));
  const f = DF(ts), L = layout(ctx, sc.title, f, -0.02 * ts);
  const base = 1380;
  ctx.save(); ctx.beginPath(); ctx.rect(0, base - L.asc - 20, W, L.asc + L.desc + 40); ctx.clip();
  L.glyphs.forEach((g, j) => {
    const k = springU(u, sc.u + 0.1 + j * 0.03, SPRING.bouncy);
    if (k <= 0) return;
    glyph(ctx, g.ch, s.x + g.cx, base + (1 - k) * (L.asc + 30) + exitK * (L.asc + 60), f, C.white);
  });
  ctx.restore();
  // cyan number tab + subtitle
  const tk = springU(u, sc.u + 0.05, SPRING.snappy) * (1 - exitK);
  if (tk > 0) {
    ctx.fillStyle = C.cyan; rrect(ctx, s.x, base - ts - 46, 150 * tk, 64, 32); ctx.fill();
    if (tk > 0.5) text(ctx, sc.n, s.x + 30, base - ts + 3, DF(46), C.deep);
  }
  const sp = E.outQuint(prog(u, sc.u + 0.5, sc.u + 1.1)) * (1 - exitK);
  if (sp > 0) { ctx.globalAlpha = sp; text(ctx, sc.sub, s.x + 4 + (1 - sp) * 60, base + 90, UF(56), C.cyan); ctx.globalAlpha = 1; }
}

function sceneProducts(ctx, u, IMG) {
  const keys = [[0, -1.3], ...ITEMS.map((it, i) => [it.u - 0.25, i]), [32.1, ITEMS.length + 0.3]];
  const pos = springKeys(u, keys, SPRING.snappy);
  SECTIONS.forEach((sc) => sectionTitle(ctx, u, sc));
  ITEMS.forEach((it, i) => drawItem(ctx, u, it, (i - pos) * (W + 120), IMG));
  const hk = springU(u, 7.9, SPRING.snappy) * (1 - E.inQuad(prog(u, 31.6, 32.2)));
  if (hk > 0) {
    ctx.save(); ctx.globalAlpha = clamp(hk);
    text(ctx, 'RH MECÂNICA NÁUTICA', FORMAT.safe.x, 250 - (1 - hk) * 40, UF(40, 700), C.dim, 'left', 6);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- S3 logo + S4 CTA   (u 32..44)
function sceneBrand(ctx, u, IMG) {
  const s = FORMAT.safe;
  const r = Math.hypot(W, H) * 0.6 * springU(u, 32.25, SPRING.gentle);
  const [ly, ls] = springKeys(u, [[0, [800, 1.0]], [36, [590, 0.68]]], SPRING.gentle);
  const zoom = 1.18 * (1 / 1.18) ** E.outCubic(prog(u, 32.25, 34.5));
  ctx.save();
  ctx.beginPath(); ctx.arc(W / 2, 820, Math.max(0, r), 0, M.TAU); ctx.clip();
  sea(ctx, u, 1);
  const hg = ctx.createRadialGradient(W / 2, ly, 20, W / 2, ly, 620 * ls);
  hg.addColorStop(0, 'rgba(34,201,242,0.28)'); hg.addColorStop(1, 'rgba(34,201,242,0)');
  ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
  if (IMG.logoF) {
    const lw = 700 * ls * zoom, lh = lw * IMG.logoF.height / IMG.logoF.width;
    const R = Math.hypot(lw, lh) * 0.52;
    const dg = ctx.createRadialGradient(W / 2, ly, R * 0.8, W / 2, ly, R * 1.08);
    dg.addColorStop(0, '#010916'); dg.addColorStop(1, 'rgba(1,9,22,0)');
    ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(W / 2, ly, R * 1.08, 0, M.TAU); ctx.fill();
    const rk = E.outCubic(prog(u, 32.5, 33.7));
    ctx.strokeStyle = C.cyan; ctx.lineWidth = 6 * ls; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(W / 2, ly, R * 0.96, Math.PI * 0.5, Math.PI * 0.5 + rk * M.TAU); ctx.stroke();
    ctx.drawImage(IMG.logoF, W / 2 - lw / 2, ly - lh / 2, lw, lh);
  }
  ctx.restore();

  const tp = E.outQuint(prog(u, 33.5, 34.1)) * (1 - E.inQuad(prog(u, 35.6, 36.1)));
  if (tp > 0) {
    ctx.globalAlpha = tp;
    text(ctx, 'JET SKI  •  POPA  •  CENTRO', W / 2, 1360 + (1 - tp) * 40, UF(46, 700), C.white, 'center', 4);
    text(ctx, 'Revisão, manutenção e diagnóstico', W / 2, 1430 + (1 - tp) * 40, UF(40, 500), C.dim, 'center');
    ctx.globalAlpha = 1;
  }

  if (u >= 36.8) {
    const ck = springU(u, 37, SPRING.snappy);
    const cy = 1090, pw = 660;
    ctx.save(); ctx.translate(W / 2, cy); ctx.scale(ck, ck);
    rrect(ctx, -pw / 2, -50, pw, 100, 50); ctx.fillStyle = C.cyan; ctx.fill();
    text(ctx, 'CHAMA NO WHATSAPP', 0, 16, UF(44, 700), C.deep, 'center', 3);
    ctx.restore();
    const ns = fitSize(ctx, PHONE, 900, DISPLAY, s.w, 150, -0.01);
    const f = DF(ns), L = layout(ctx, PHONE, f, -0.01 * ns);
    const nx = (W - L.width) / 2, nb = 1290;
    const pulse = 1 + 0.04 * wobble(u - 39.25, 2, 4);
    ctx.save(); ctx.translate(W / 2, nb - L.asc / 2); ctx.scale(pulse, pulse); ctx.translate(-W / 2, -(nb - L.asc / 2));
    L.glyphs.forEach((g, j) => {
      const k = springU(u, 38 + j * 0.09, SPRING.bouncy);
      if (k <= 0) return;
      glyph(ctx, g.ch, nx + g.cx, nb + (1 - k) * 60, f, C.white, k, k);
    });
    ctx.restore();
    const up = E.outCubic(prog(u, 39.25, 39.9));
    if (up > 0) {
      ctx.strokeStyle = C.cyan; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(nx + 40, nb + 50); ctx.quadraticCurveTo(W / 2, nb + 80, nx + 40 + (L.width - 80) * up, nb + 50); ctx.stroke();
    }
    const mp = springU(u, 40, SPRING.snappy);
    if (mp > 0) {
      ctx.save(); ctx.globalAlpha = clamp(mp);
      text(ctx, 'Chama que o final do ano', W / 2, 1420 + (1 - mp) * 40, DF(56), C.white, 'center');
      text(ctx, 'tá chegando!', W / 2, 1486 + (1 - mp) * 40, DF(56), C.cyan, 'center');
      ctx.restore();
    }
  }
}

const P = (n) => `assets/p/${n}.png`;
M.film({
  fonts: [DF(100), UF(40)],
  images: {
    ...Object.fromEntries(ITEMS.filter((i) => i.img).map((i) => [i.img, P(i.img)])),
    logo: 'assets/logo.png', ic_diag: 'assets/ic_diag.png',
  },
  hits: HITS,
  init(ctx, IMG) {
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
    if (IMG.logo) IMG.logoF = feather(IMG.logo, 0.05, 0.05);
  },
  draw(ctx, u, t, IMG) {
    sea(ctx, u);
    if (u < 8.6) sceneHook(ctx, u, IMG);
    if (u >= 7 && u < 33) sceneProducts(ctx, u, IMG);
    if (u >= 32.2) sceneBrand(ctx, u, IMG);
  },
});
