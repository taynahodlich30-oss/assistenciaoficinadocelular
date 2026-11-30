// Siga Diogo Sobral: pure function of time. window.seek(t) paints frame t (see lib/motion.js).
// 124 bpm, 31 beats = 15 s. Black + gold, from the profile's own highlight icons.
import * as M from './lib/motion.js';

const { W, H, FORMAT, E, prog, lerp, clamp, springU, springKeys, SPRING, wobble, font, layout, glyph, text, fitSize, shake, rrect, hash01 } = M;

const C = { bg: '#070707', panel: '#141414', gold: '#E4C47E', white: '#FFFFFF', dim: '#8E8E8E', blue: '#3897F0' };
const DISPLAY = 'Display', UI = 'UI';
const DF = (s) => font(s, 900, DISPLAY), UF = (s, w = 600) => font(s, w, UI);
const HANDLE = '@diogosobral.oficial';

const HITS = [
  [0, 'A VIDA', 'thud'],
  [0.5, 'RENDE MAIS', 'pop', { pitch: 'D5' }],
  [1, 'QUANDO A GENTE', 'pop', { pitch: 'F5' }],
  [2, 'RI.', 'impact'],
  [3, 'risada', 'boing', { pitch: 'A5', to: 'D6' }],
  [5.5, 'íris', 'whoosh', { len: 0.5, from: 600, to: 2600 }],
  [6, 'avatar', 'thud'],
  [7, 'nome', 'type', { n: 12, len: 0.5 }],
  [8, 'verificado', 'bell', { pitch: 'A5' }],
  [9, 'cargo', 'click'],
  [12, 'post 1', 'whoosh', { len: 0.3, from: 2400, to: 700, pan: -0.3 }],
  [12.5, 'post 2', 'whoosh', { len: 0.3, from: 2400, to: 700 }],
  [13, 'post 3', 'whoosh', { len: 0.3, from: 2400, to: 700, pan: 0.3 }],
  [14, 'contador', 'type', { n: 14, len: 1.2 }],
  [15.5, '25,7 mil', 'bell', { pitch: 'D6' }],
  [18, 'destaque 1', 'pop', { pitch: 'D5' }],
  [18.5, 'destaque 2', 'pop', { pitch: 'F5' }],
  [19, 'destaque 3', 'pop', { pitch: 'A5' }],
  [19.5, 'destaque 4', 'pop', { pitch: 'D6' }],
  [23, 'botão', 'thud'],
  [25.5, 'toque', 'click'],
  [25.6, 'seguindo', 'bell', { pitch: 'A6' }],
  [26.5, '+ você', 'pop', { pitch: 'D6' }],
  [28, 'handle', 'impact'],
];

// ---------------------------------------------------------------- helpers
function backdrop(ctx, u, glow = 0.2) {
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  // slow gold light leak drifting across
  const x = W * (0.5 + 0.35 * Math.sin(u * 0.25)), y = H * (0.35 + 0.1 * Math.cos(u * 0.2));
  const g = ctx.createRadialGradient(x, y, 0, x, y, 1100);
  g.addColorStop(0, `rgba(228,196,126,${glow})`); g.addColorStop(1, 'rgba(228,196,126,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // fine diagonal grain lines
  ctx.strokeStyle = 'rgba(255,255,255,0.025)'; ctx.lineWidth = 2;
  for (let i = -H; i < W; i += 46) { ctx.beginPath(); ctx.moveTo(i + (u * 6) % 46, 0); ctx.lineTo(i + H + (u * 6) % 46, H); ctx.stroke(); }
}
function circleImg(ctx, im, cx, cy, r, inset = 0.88) {
  if (!im) return;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, M.TAU); ctx.clip();
  const s = (2 * r) / (im.width * inset);
  ctx.drawImage(im, cx - (im.width * s) / 2, cy - (im.height * s) / 2, im.width * s, im.height * s);
  ctx.restore();
}
function check(ctx, cx, cy, s, color, p = 1, lw = 0.16) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = s * lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const pts = [[-0.32, 0.02], [-0.08, 0.26], [0.36, -0.22]];
  const L1 = Math.hypot(0.24, 0.24), L2 = Math.hypot(0.44, 0.48), tot = L1 + L2, d = p * tot;
  ctx.beginPath(); ctx.moveTo(cx + pts[0][0] * s, cy + pts[0][1] * s);
  if (d <= L1) { const k = d / L1; ctx.lineTo(cx + lerp(pts[0][0], pts[1][0], k) * s, cy + lerp(pts[0][1], pts[1][1], k) * s); }
  else { ctx.lineTo(cx + pts[1][0] * s, cy + pts[1][1] * s); const k = (d - L1) / L2; ctx.lineTo(cx + lerp(pts[1][0], pts[2][0], k) * s, cy + lerp(pts[1][1], pts[2][1], k) * s); }
  ctx.stroke(); ctx.restore();
}
function badge(ctx, cx, cy, r, k) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.rotate((1 - k) * -1.2);
  ctx.fillStyle = C.blue; ctx.beginPath();
  for (let i = 0; i < 32; i++) { const a = (i / 32) * M.TAU, rr = r * (i % 2 ? 0.88 : 1); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
  ctx.restore();
  check(ctx, cx, cy, r * 1.3 * k, C.white, clamp(k), 0.17);
}
function riseText(ctx, u, u0, str, x, base, f, color, align = 'left', track = 0, stagger = 0.03) {
  const L = layout(ctx, str, f, track);
  const x0 = align === 'center' ? x - L.width / 2 : x;
  ctx.save(); ctx.beginPath(); ctx.rect(0, base - L.asc - 24, W, L.asc + L.desc + 48); ctx.clip();
  L.glyphs.forEach((g, j) => {
    const k = springU(u, u0 + j * stagger, SPRING.bouncy);
    if (k <= 0) return;
    glyph(ctx, g.ch, x0 + g.cx, base + (1 - k) * (L.asc + 30), f, color);
  });
  ctx.restore();
  return L;
}

// ---------------------------------------------------------------- S1 hook: his own bio line   (u 0..6)
function sceneHook(ctx, u) {
  const s = FORMAT.safe;
  ctx.save();
  shake(ctx, u, 2, 26);
  const exit = E.inBack(prog(u, 5.2, 5.9), 1.4);
  ctx.translate(0, -exit * 300); ctx.globalAlpha = 1 - clamp(exit * 1.4);
  const sz = 112;
  riseText(ctx, u, -0.15, 'A VIDA', s.x, 640, DF(sz), C.white);
  riseText(ctx, u, 0.4, 'RENDE MAIS', s.x, 640 + sz * 1.05, DF(sz), C.white);
  riseText(ctx, u, 0.9, 'QUANDO A GENTE', s.x, 640 + sz * 2.1, DF(fitSize(ctx, 'QUANDO A GENTE', 900, DISPLAY, s.w, sz)), C.white);
  // RI. drops in huge from 3x and then laughs: glyphs hop out of phase
  const k = springU(u, 2, SPRING.snappy);
  if (k > 0) {
    const big = 520;
    const f = DF(big), L = layout(ctx, 'RI.', f, -10);
    const sc = 3 - 2 * k, base = 1440;
    L.glyphs.forEach((g, j) => {
      const hop = u > 2.8 ? Math.abs(Math.sin((u - 2.8) * Math.PI * 2 + j * 0.9)) * 50 * Math.exp(-(u - 2.8) * 0.5) : 0;
      const rot = u > 2.8 ? Math.sin((u - 2.8) * Math.PI * 2 + j) * 0.06 : 0;
      ctx.save(); ctx.translate(W / 2, base - big * 0.35); ctx.scale(sc, sc); ctx.translate(-W / 2, -(base - big * 0.35));
      glyph(ctx, g.ch, W / 2 - L.width / 2 + g.cx, base - hop, f, C.gold, 1, 1, rot);
      ctx.restore();
    });
  }
  ctx.restore();
}

// ---------------------------------------------------------------- S2 identity   (u 5.5..12)
// avatar position over the whole film: centre stage, then up-left for the feed, then centre top for CTA
function avatarState(u) {
  return springKeys(u, [[0, [W / 2, 760, 280]], [11.6, [230, 400, 120]], [17.2, [230, 400, 0]], [22.6, [W / 2, 540, 190]]], SPRING.gentle);
}
function sceneIdentity(ctx, u, IMG) {
  const s = FORMAT.safe;
  const [ax, ay, ar0] = avatarState(u);
  const pop = springU(u, 5.8, SPRING.bouncy);
  const ar = ar0 * pop;
  if (ar > 8) {
    // orbiting gold dashes + ring drawing on
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(u * 0.6);
    ctx.strokeStyle = 'rgba(228,196,126,0.5)'; ctx.lineWidth = Math.max(2, ar * 0.02); ctx.setLineDash([ar * 0.08, ar * 0.12]);
    ctx.beginPath(); ctx.arc(0, 0, ar * 1.2, 0, M.TAU); ctx.stroke(); ctx.restore();
    const rp = E.outCubic(prog(u, 6, 7.2));
    ctx.strokeStyle = C.gold; ctx.lineWidth = Math.max(3, ar * 0.05); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(ax, ay, ar * 1.08, -Math.PI / 2, -Math.PI / 2 + rp * M.TAU); ctx.stroke();
    circleImg(ctx, IMG.avatar, ax, ay, ar);
  }
  // name block, only while avatar is centre stage
  const out = E.inBack(prog(u, 11.2, 11.8), 1.3);
  if (u < 11.8 && u > 6.5) {
    ctx.save(); ctx.translate(0, out * 120); ctx.globalAlpha = 1 - out;
    riseText(ctx, u, 7, 'DIOGO SOBRAL', W / 2, 1260, DF(fitSize(ctx, 'DIOGO SOBRAL', 900, DISPLAY, s.w, 140)), C.white, 'center');
    const hf = UF(54, 600), hw = layout(ctx, HANDLE, hf).width;
    const hk = E.outQuint(prog(u, 7.6, 8.2));
    ctx.globalAlpha = (1 - out) * hk;
    text(ctx, HANDLE, W / 2 - 34, 1350 + (1 - hk) * 30, hf, C.gold, 'center');
    ctx.globalAlpha = 1 - out;
    badge(ctx, W / 2 - 34 + hw / 2 + 44, 1332, 28, springU(u, 8, SPRING.bouncy));
    const ck = springU(u, 9, SPRING.snappy);
    if (ck > 0) {
      const cf = UF(40, 700), cw = layout(ctx, 'INFLUENCIADOR • CRIADOR DE CONTEÚDO', cf, 3).width + 70;
      ctx.save(); ctx.translate(W / 2, 1450); ctx.scale(ck, 1);
      rrect(ctx, -cw / 2, -40, cw, 80, 40); ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();
      if (ck > 0.6) text(ctx, 'INFLUENCIADOR • CRIADOR DE CONTEÚDO', W / 2, 1464, cf, C.white, 'center', 3);
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- S3 feed + numbers   (u 11.5..18)
function sceneFeed(ctx, u, IMG) {
  const s = FORMAT.safe;
  const out = E.inBack(prog(u, 17.2, 17.9), 1.4);
  // name beside small avatar
  const nk = E.outQuint(prog(u, 12, 12.6)) * (1 - out);
  if (nk > 0) {
    ctx.globalAlpha = nk;
    text(ctx, 'Diogo Sobral', 400 + (1 - nk) * 40, 385, DF(64), C.white);
    text(ctx, HANDLE, 400 + (1 - nk) * 40, 445, UF(40), C.gold);
    ctx.globalAlpha = 1;
  }
  // three real posts fan in as cards
  const posts = [['post2', -9, -290], ['post3', 0, 0], ['post1', 9, 290]];
  posts.forEach(([k, rot, dx], i) => {
    const im = IMG[k]; if (!im) return;
    const p = springU(u, 12 + i * 0.5, SPRING.bouncy);
    if (p <= 0) return;
    const w = 360, h = w * im.height / im.width;
    const cx = W / 2 + dx * p, cy = 900 + (1 - p) * 900 + out * 1400 + Math.abs(dx) * 0.12;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((rot * p * Math.PI) / 180);
    ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
    rrect(ctx, -w / 2 - 6, -h / 2 - 6, w + 12, h + 12, 28); ctx.fillStyle = C.gold; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 24); ctx.clip(); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore();
    ctx.restore();
  });
  // counters
  if (u > 13.6) {
    const ok = 1 - out;
    const c1 = Math.round(1683 * E.outCubic(prog(u, 14, 15.4)));
    const c2 = 25.7 * E.outCubic(prog(u, 14, 15.5));
    const fmt1 = c1 >= 1000 ? `${Math.floor(c1 / 1000)}.${String(c1 % 1000).padStart(3, '0')}` : `${c1}`;
    const fmt2 = c2.toFixed(1).replace('.', ',') + ' MIL';
    const pk = 1 + 0.06 * wobble(u - 15.5, 2, 4);
    ctx.save(); ctx.globalAlpha = ok * clamp((u - 13.6) * 3);
    ctx.translate(0, out * 300);
    text(ctx, fmt1, s.x + 150, 1360, DF(96), C.white, 'center');
    text(ctx, 'POSTS', s.x + 150, 1420, UF(36, 700), C.dim, 'center', 4);
    ctx.save(); ctx.translate(W - s.x - 280, 1330); ctx.scale(pk, pk);
    text(ctx, fmt2, 0, 30, DF(110), C.gold, 'center');
    ctx.restore();
    text(ctx, 'SEGUIDORES', W - s.x - 280, 1420, UF(36, 700), C.dim, 'center', 4);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(W / 2 - 150, 1290, 3, 140);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- S4 highlights   (u 17.6..23)
const HL = [['hl1', 'FEEDBACKS'], ['hl2', 'MENTORIAS'], ['hl3', 'PARCERIAS'], ['hl4', 'VIRAIS']];
function sceneHighlights(ctx, u, IMG) {
  const out = E.inBack(prog(u, 22.3, 22.9), 1.4);
  riseText(ctx, u, 17.8, 'NO PERFIL', W / 2, 520 - out * 600, DF(76), C.dim, 'center', 4);
  riseText(ctx, u, 18, 'TEM DE TUDO', W / 2, 640 - out * 600, DF(fitSize(ctx, 'TEM DE TUDO', 900, DISPLAY, FORMAT.safe.w, 140)), C.white, 'center');
  HL.forEach(([k, label], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const cx = W / 2 + (col ? 230 : -230), cy = 900 + row * 400 + out * 1200;
    const p = springU(u, 18 + i * 0.5, SPRING.bouncy);
    if (p <= 0) return;
    const r = 140 * p;
    ctx.strokeStyle = C.gold; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, r + 14 * p, 0, M.TAU); ctx.stroke();
    circleImg(ctx, IMG[k], cx, cy, r, 0.86);
    const lk = E.outQuint(prog(u, 18.3 + i * 0.5, 18.8 + i * 0.5));
    ctx.globalAlpha = lk;
    text(ctx, label, cx, cy + 215, UF(40, 700), C.white, 'center', 4);
    ctx.globalAlpha = 1;
  });
}

// ---------------------------------------------------------------- S5 the follow   (u 22.5..31)
function sceneCTA(ctx, u, IMG) {
  const s = FORMAT.safe;
  // headline
  riseText(ctx, u, 22.8, 'Diogo Sobral', W / 2, 890, DF(84), C.white, 'center');
  const bk = springU(u, 23, SPRING.bouncy);
  const tapped = u >= 25.5;
  const press = 1 - 0.08 * Math.exp(-Math.max(0, u - 25.5) * 10) * (u >= 25.45 ? 1 : 0);
  const bw = 780, bh = 150, by = 1060;
  if (bk > 0) {
    ctx.save(); ctx.translate(W / 2, by); ctx.scale(bk * press, bk * press);
    rrect(ctx, -bw / 2, -bh / 2, bw, bh, 34);
    ctx.fillStyle = tapped ? C.panel : C.gold; ctx.fill();
    if (tapped) { ctx.strokeStyle = C.gold; ctx.lineWidth = 4; ctx.stroke(); }
    if (!tapped) text(ctx, 'SEGUIR', 0, 26, DF(76), C.bg, 'center', 6);
    else {
      text(ctx, 'SEGUINDO', 30, 26, DF(70), C.gold, 'center', 4);
      check(ctx, -bw / 2 + 120, 0, 90, C.gold, E.outCubic(prog(u, 25.6, 26.1)));
    }
    ctx.restore();
    // pulse rings inviting the tap
    if (!tapped && u > 23.6) {
      for (let i = 0; i < 2; i++) {
        const ph = ((u - 23.6) * 1 + i * 0.5) % 1;
        ctx.strokeStyle = `rgba(228,196,126,${0.5 * (1 - ph)})`; ctx.lineWidth = 4;
        rrect(ctx, W / 2 - bw / 2 - ph * 50, by - bh / 2 - ph * 50, bw + ph * 100, bh + ph * 100, 34 + ph * 50); ctx.stroke();
      }
    }
  }
  // the finger: a fingertip circle slides in and taps
  const [fx, fy, fa] = springKeys(u, [[0, [W + 200, 1600, 0]], [24.3, [W / 2 + 180, by + 40, 1]], [26.3, [W + 260, 1700, 0]]], SPRING.gentle);
  if (fa > 0.02 && u < 27.5) {
    const down = u > 25.3 && u < 25.9 ? 0.85 : 1;
    ctx.save(); ctx.globalAlpha = clamp(fa);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(fx, fy, 46 * down, 0, M.TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
  }
  // tap ripple
  if (u > 25.5 && u < 27) {
    const rp = prog(u, 25.5, 27);
    ctx.strokeStyle = `rgba(228,196,126,${1 - rp})`; ctx.lineWidth = 8 * (1 - rp) + 1;
    ctx.beginPath(); ctx.arc(W / 2 + 180, by + 40, 40 + rp * 520, 0, M.TAU); ctx.stroke();
  }
  // followers + você
  const vk = springU(u, 26.5, SPRING.bouncy);
  if (vk > 0) {
    const f = DF(64);
    const a = '25,7 MIL', b = ' + VOCÊ';
    const wa = layout(ctx, a, f).width, wb = layout(ctx, b, f).width;
    const x0 = W / 2 - (wa + wb) / 2;
    text(ctx, a, x0, 1290, f, C.white);
    ctx.save(); ctx.translate(x0 + wa + wb / 2, 1268); ctx.scale(vk, vk);
    text(ctx, b, 0, 22, f, C.gold, 'center');
    ctx.restore();
    text(ctx, 'seguidores', W / 2, 1350, UF(40, 500), C.dim, 'center');
  }
  // handle slam at the end
  const hk = springU(u, 28, SPRING.snappy);
  if (hk > 0) {
    ctx.save(); shake(ctx, u, 28, 10);
    const hs = fitSize(ctx, HANDLE, 900, DISPLAY, s.w, 84);
    ctx.globalAlpha = clamp(hk);
    text(ctx, HANDLE, W / 2, 1460 + (1 - hk) * 40, DF(hs), C.gold, 'center');
    ctx.restore();
  }
}

M.film({
  fonts: [DF(100), UF(40)],
  images: {
    avatar: 'assets/avatar.png', post1: 'assets/post1.png', post2: 'assets/post2.png', post3: 'assets/post3.png',
    hl1: 'assets/hl1.png', hl2: 'assets/hl2.png', hl3: 'assets/hl3.png', hl4: 'assets/hl4.png',
  },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    backdrop(ctx, u, u > 22.5 ? 0.28 : 0.18);
    if (u < 6.2) sceneHook(ctx, u);
    if (u >= 11.5 && u < 18) sceneFeed(ctx, u, IMG);
    if (u >= 17.6 && u < 23) sceneHighlights(ctx, u, IMG);
    if (u >= 5.5) sceneIdentity(ctx, u, IMG);
    if (u >= 22.5) sceneCTA(ctx, u, IMG);
  },
});
