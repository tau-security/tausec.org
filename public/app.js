// Tau Security: the mark set as a page of hex. Every particle is one character. The page assembles on
// load, yields to the pointer and springs back, and is reshaped by scroll into one figure per line of
// work, then into the motto, decoded from its bytes, before returning to the mark. Characters re-roll
// while they travel and settle where they land.
// Without this file, or with reduced motion, the page is the static mark, the name and the links.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!still) {
  document.documentElement.classList.add('live'); // loaded in <head>: set before first paint, so no flash of the static mark
  addEventListener('DOMContentLoaded', start);
}

function start() {
  const $ = s => document.querySelector(s);
  const cv = $('#c'), ctx = cv.getContext('2d'), dump = $('#d'), track = $('.track'), stage = $('.stage');
  const name = $('h1 span'), copy = $('.copy'), policy = $('.policy'), words = [...document.querySelectorAll('.beats span')];
  const phone = innerWidth < 760;
  const CW = phone ? 1 / 58 : 1 / 74, RH = CW * 2; // one character cell, in units of the mark's height
  const GC = phone ? 8 : 12, GR = GC / 2, G = GC * GR; // the green block: a lattice of solid tiles
  const smooth = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);

  // deterministic noise, so the mark is the same mark on every load
  let seed = 20;
  const rnd = () => { let t = seed += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // rows of four-character words clipped to a shape: every character cell whose centre is inside it
  function text(inside, x0, y0, x1, y1, k) {
    const pts = [], cw = CW * k, rh = RH * k;
    for (let y = y0 + rh / 2; y < y1; y += rh) for (let c = 0, x = x0 + cw / 2; x < x1; c++, x += cw) if (c % 5 < 4 && inside(x, y)) pts.push([x, y]);
    return pts;
  }
  const byAngle = pts => pts.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])); // same order in every figure = morphs flow instead of crossing

  // 0: the Tau, set from the same path the static SVG draws. Its character count is everyone's.
  const tau = new Path2D($('.tau path').getAttribute('d')), hit = document.createElement('canvas').getContext('2d');
  const inTau = (x, y) => hit.isPointInPath(tau, x * 520 + 250, y * 520 + 260);
  const T = byAngle(text(inTau, -.481, -.5, .481, .5, 1)), Wn = T.length, N = Wn + G; // characters first, then the block's tiles

  // ---- the five figures, in units of the mark's height, origin at its centre ----
  const FX = [0, 1, 2, 3, 4].map(() => new Float32Array(N)), FY = [0, 1, 2, 3, 4].map(() => new Float32Array(N));
  const KF = [1, 1, 1, 1, 1], GS = [1, 1, 1, 1, 1]; // per figure: character scale, block scale
  const put = (f, pts) => pts.forEach((p, i) => { FX[f][i] = p[0]; FY[f][i] = p[1]; });
  const scale = area => Math.sqrt(area * .8 / (Wn * CW * RH)) * .98; // the cell scale at which a shape of that area holds Wn characters
  // set Wn characters in a shape; mark(p) may pin a character to a point (p[2]), and pinned points are never the ones dropped
  function fit(f, k, inside, x0, y0, x1, y1, mark) {
    const pts = text(inside, x0, y0, x1, y1, KF[f] = k);
    if (mark) pts.forEach(mark);
    while (pts.length > Wn) { const j = rnd() * pts.length | 0; if (!(pts[j][2] >= 0)) pts.splice(j, 1); }
    while (pts.length < Wn) pts.push(pts[rnd() * pts.length | 0].slice(0, 2));
    put(f, byAngle(pts));
    return pts;
  }
  function block(f, x, y, s) {
    GS[f] = s;
    for (let j = 0; j < G; j++) { FX[f][Wn + j] = x + ((j % GC + .5) / GC - .5) * .216 * s; FY[f][Wn + j] = y + (((j / GC | 0) + .5) / GR - .5) * .112 * s; }
  }
  put(0, T); block(0, .373, .444, 1);

  // 1: research. A page of the dump; a lens crosses it and stops on the one thing that is wrong: 4141 4141, "AAAA", someone's overflow.
  const K1 = scale(1.16 * .5), cw1 = CW * K1, rh1 = RH * K1, LR2 = .2 * .2, ANOM = new Int8Array(N).fill(-1);
  const c1 = 5 * Math.round((.72 / cw1) / 5), AY = -.25 + (Math.round(.19 / rh1 - .5) + .5) * rh1; // the word it starts at, and its row
  const cell = x => Math.round((x + .58) / cw1 - .5) - c1, LX = -.58 + (c1 + 6.5) * cw1; // the lens rests between the anomaly and the block that flags it
  fit(1, K1, (x, y) => Math.abs(y - AY) > rh1 / 2 || cell(x) < 10 || cell(x) > 13, -.58, -.25, .58, .25, p => { const c = cell(p[0]); if (Math.abs(p[1] - AY) < rh1 / 2 && c >= 0 && c < 9) p[2] = c % 5 % 2 ? 1 : 4; })
    .forEach((p, i) => { if (p[2] >= 0) ANOM[i] = p[2]; });
  GS[1] = rh1 * .7 / .112; block(1, -.58 + (c1 + 10) * cw1 + .108 * GS[1], AY, GS[1]);

  // 2: CTF. Streams of text from a wide base that close into one bundle, where the flag sits.
  const LINES = phone ? 11 : 15, SLOTS = Math.round(.82 / (RH * .85)), PER = SLOTS - (SLOTS / 5 | 0), M = Math.min(Wn, LINES * PER), TOP = (LINES - 1) * 1.5 * CW;
  const FU = new Float32Array(N), FJ = new Float32Array(N), SHOW = new Uint8Array(N); // the streams hold fewer characters than the mark: the rest fold into them
  for (let i = 0; i < Wn; i++) {
    const a = i * M / Wn | 0, j = a / PER | 0, n = a % PER;
    FX[2][i] = j / (LINES - 1) - .5; FU[i] = (n + (n / 4 | 0) + .5) / SLOTS * .97; FJ[i] = j * 1.7; SHOW[i] = !i || a !== ((i - 1) * M / Wn | 0);
  }
  block(2, 0, -.44, .75);

  // 3: disclosure. One sealed disc of text that opens into four and shows what was inside.
  fit(3, scale(Math.PI * .1444 - .024), (x, y) => x * x + y * y < .1444 && (Math.abs(x) > .1 || Math.abs(y) > .06), -.38, -.38, .38, .38);
  block(3, 0, 0, .75);

  // 4: the motto. Six rows of bytes; the ones that matter decode in place, in reading order, under the block, and the rest fall away.
  const CHARS = '0123456789abcdefsilvpmrut,.', K4 = KF[4] = phone ? 1.5 : 1.7, cw4 = CW * K4, rh4 = RH * K4 * 1.5; // decoded text is set 1.5x, so rows are too
  const NIB = new Uint8Array(N), ASC = new Int8Array(N), ORD = new Float32Array(N), SHOW4 = new Uint8Array(N), slots = [], CUR = []; // CUR: where the block sits on each byte in turn
  ['', 'si vis pacem,', 'para bellum', '', 'est. 2026', ''].forEach((row, r) => {
    for (let c = 0, off = 13 - row.length >> 1; c < 13; c++) {
      const ch = row[c - off], code = ch ? ch.charCodeAt(0) : rnd() * 256 | 0, y = (r - 2.5) * rh4, ord = ch ? CUR.push([(c * 3 - 18) * cw4, y]) : 0;
      // two characters per byte: its nibbles. Decoded, the first becomes the ASCII character and the second goes (-1); filler bytes just go (-2)
      for (let n = 0; n < 2; n++) slots.push([(c * 3 + n - 18.5) * cw4, y, n ? code & 15 : code >> 4, !ch ? -2 : n || ch === ' ' ? -1 : CHARS.indexOf(ch), ord]);
    }
  });
  const due = o => o + (o > 13 ? 3 : 0) + (o > 24 ? 6 : 0), BYTES = CUR.length, UNITS = due(BYTES); // when byte o decodes, in steps: the block is given a beat to travel at each line end
  CUR.push([CUR[BYTES - 1][0] + 3 * cw4, CUR[BYTES - 1][1]]); // and where it rests when it is done
  for (let i = 0; i < Wn; i++) {
    const a = i * slots.length / Wn | 0, q = slots[a];
    FX[4][i] = q[0]; FY[4][i] = q[1]; NIB[i] = q[2]; ASC[i] = q[3]; ORD[i] = q[4] ? due(q[4]) : rnd() * 14; SHOW4[i] = !i || a !== ((i - 1) * slots.length / Wn | 0);
  }
  block(4, 0, 0, 1.8 * cw4 / .112);

  // ---- per-particle state ----
  const PX = new Float32Array(N), PY = new Float32Array(N), VX = new Float32Array(N), VY = new Float32Array(N);
  const R = new Float32Array(N), PH = new Float32Array(N), KS = new Float32Array(N), SF = new Float32Array(N), DELAY = new Float32Array(N);
  const GL = new Uint8Array(N), HG = new Uint8Array(N), LV = new Uint8Array(N); // character shown, character it settles on, strength (0 bright, 1 mid)
  for (let i = 0; i < N; i++) {
    R[i] = rnd(); PH[i] = rnd() * 6.283; KS[i] = i < Wn ? .045 + rnd() * .05 : .07; SF[i] = .6; HG[i] = rnd() * 16; // the block's tiles share one spring, so it travels as a piece
    // the intro: everything starts as one line on the mark's foot, then lifts off it from the foot up; the block lands last
    DELAY[i] = i < Wn ? .3 + .6 * (.5 - FY[0][i]) + rnd() * .25 : 1.2 + rnd() * .15;
  }

  // ---- layout, the character atlas, and the dim dump the mark sits in ----
  const atlas = document.createElement('canvas'), OVER = 2.6; // atlas is drawn larger than life, so scaled characters stay sharp
  let W = 0, H = 0, S = 1, cx = 0, cy = 0, len = 1, dpr = 1, gw = 1, gh = 1, fanWide = 1, lineHalf = 1, placed = false;
  function paint() {
    // the hex digits, plus the motto's other letters, at two strengths, drawn once: frames only ever drawImage from here
    const fs = CW * S / .6 * dpr * OVER, a = atlas.getContext('2d');
    gw = Math.ceil(fs * .6) + 2; gh = Math.ceil(fs * 1.2) + 2;
    atlas.width = gw * CHARS.length; atlas.height = gh * 2;
    a.font = `${fs}px JBM, ui-monospace, Menlo, Consolas, monospace`; a.textAlign = 'center'; a.textBaseline = 'middle'; a.lineWidth = fs * .03;
    for (let row = 0; row < 2; row++) for (let g = 0; g < CHARS.length; g++) {
      a.fillStyle = a.strokeStyle = row ? 'rgba(232,233,230,.46)' : '#e8e9e6';
      a.fillText(CHARS[g], g * gw + gw / 2, row * gh + gh / 2 + fs * .04);
      if (!row) a.strokeText(CHARS[g], g * gw + gw / 2, gh / 2 + fs * .04); // the one weight we ship, thickened a touch
    }
    // the dump: the same lattice the mark is set on, everywhere the mark is not, ending just under its foot
    dump.width = cv.width; dump.height = cv.height;
    const d = dump.getContext('2d'), w = Math.round(gw / OVER), h = Math.round(gh / OVER);
    d.imageSmoothingQuality = 'high';
    // two rows above the mark, a touch brighter, the dump holds the motto's own bytes (and a newline, to fill the last word)
    const said = [...'si vis pacem, para bellum\n'].map(ch => ch.charCodeAt(0).toString(16).padStart(2, '0')).join(''), c0 = 5 * Math.round((.9096 / CW / 5 - 13) / 2);
    for (let r = -Math.ceil((cy / S - .5) / RH); r <= 1 / RH + 1; r++) for (let c = -Math.ceil((cx / S - .481) / CW); ; c++) {
      const x = -.481 + (c + .5) * CW, y = -.5 + (r + .5) * RH;
      if (cx + x * S > W) break;
      if ((c % 5 + 5) % 5 === 4 || inTau(x, y) || (x > .25 && x < .495 && y > .37 && y < .52)) continue;
      let g = Math.imul(c, 0x9E3779B1) ^ Math.imul(r, 0x85EBCA6B); g = Math.imul(g ^ g >>> 15, 0x2C1B3C6D); // a fixed character per cell
      const m = r === -2 && c >= c0 && c < c0 + 65 ? said[((c - c0) / 5 | 0) * 4 + (c - c0) % 5] : '';
      d.globalAlpha = m ? .24 : .11;
      d.drawImage(atlas, (m ? parseInt(m, 16) : (g ^ g >>> 13) & 15) * gw, 0, gw, gh, Math.round((cx + x * S) * dpr - w / 2), Math.round((cy + y * S) * dpr - h / 2), w, h);
    }
  }
  function size() {
    const w = stage.clientWidth, h = stage.clientHeight;
    len = Math.max(1, track.offsetHeight - h);
    if (w === W && h === H) return;
    W = w; H = h; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingQuality = 'high'; // characters are scaled down from the atlas
    S = Math.min(H * .5, W * .8); cx = W / 2; cy = H * .42;
    fanWide = Math.min(1.25, W / S * .9); lineHalf = Math.min(2.3, W / S * .46 / .481); // the opening line: the mark's own columns, spread wide
    paint();
    if (!placed) { placed = true; for (let i = 0; i < N; i++) { PX[i] = cx + FX[0][i] * lineHalf * S; PY[i] = cy + .5 * S; } }
  }

  // where particle i belongs in figure f at time t; b runs from -.5 to .5 across that figure's beat
  let dec = 0, cur = 0, cj = 0; // how far the motto is decoded, 0 to 1 (it runs on its own once the bytes are in place, and unwinds when you leave), the same in steps, and the byte the block is on
  let ox = 0, oy = 0, os = 1, ol = 0, og = -1; // position, scale, strength, and a character to show instead of the particle's own
  function at(f, i, t, b) {
    const green = i >= Wn;
    let x = FX[f][i], y = FY[f][i], s = green ? GS[f] : KF[f], l = 0, g = -1;
    if (f === 0) { // the mark breathes as one piece, so its rows stay rows
      const k = 1 + .01 * Math.sin(t * .9);
      x *= k; y *= k;
    } else if (f === 1) { // the lens comes in from the left as you scroll into the beat; what it covers is enlarged and lit, what its rim covers is hidden
      const e = smooth((b + .5) / .45), lx = LX - (1 - e) * .78, ly = AY + (1 - e) * .1; // once it has stopped it holds still, so the page can idle
      const dx = x - lx, dy = y - ly, d2 = dx * dx + dy * dy;
      if (d2 > LR2) l = 1; else if (d2 * 2.25 > LR2) s = 0; else { x = lx + dx * 1.5; y = ly + dy * 1.5; s *= 1.5; }
      g = ANOM[i];
    } else if (f === 2) {
      if (!green) { // streams grow toward the flag as you scroll into the beat; pulses of light run up them
        const e = smooth((b + .3) / .3), u = FU[i] * e, node = .016 * R[i] * (1 - e); // before they grow, each is a small cluster
        x = x * (fanWide * (1 - u) + TOP * u) + Math.cos(PH[i]) * node; y = .44 - .82 * u + Math.sin(PH[i]) * node;
        s = SHOW[i]; l = Math.sin(6.283 * (FU[i] * 1.5 - t * .35) + FJ[i]) > .7 ? 0 : 1;
      }
    } else if (f === 3) { // the split opens with scroll
      const gap = .09 * smooth((b + .2) / .25) + .004 * Math.sin(t * .9 + (x > 0 ? 0 : 2) + (y > 0 ? 0 : 1));
      if (!green) { x += x > 0 ? gap : -gap; y += y > 0 ? gap : -gap; }
    } else { // the block steps along the bytes; each one it leaves has become its character
      if (green) { x += CUR[cj][0]; y += CUR[cj][1]; }
      else if (!SHOW4[i]) s = 0;
      else if (cur < ORD[i]) { g = NIB[i]; l = ASC[i] === -2 ? 1 : 0; }
      else if (ASC[i] < 0) s = 0;
      else { g = ASC[i]; x += cw4 / 2; s *= 1.5; l = ORD[i] > 30 ? 1 : 0; } // the motto bright, the date under it quieter
    }
    ox = x; oy = y; os = s; ol = l; og = g;
  }

  // ---- pointer: particles are pushed aside and dragged, then spring home ----
  let mx = 0, my = 0, lx = 0, ly = 0, held = false, bang = false;
  let moved = 0;
  const point = e => { moved = performance.now(); const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; if (!held) { lx = mx; ly = my; held = true; } };
  addEventListener('pointermove', point, { passive: true });
  addEventListener('pointerdown', point, { passive: true });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') held = false; }, { passive: true });
  addEventListener('pointercancel', () => { held = false; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { held = false; });
  addEventListener('click', e => { point(e); bang = true; });

  // ---- text follows the same scroll progress ----
  const setVar = (el, k, v) => { if (el[k] !== v) { el[k] = v; el.style.setProperty(k, v); } }; // CSSOM, permitted by the CSP

  let last = performance.now(), t0 = last, sp = -1, raf = 0, tick = 0;
  let calm = 0;
  function frame(now) {
    const idle = calm > 30 && !bang && now - moved > 500 && Math.abs(scrollY / len - sp) < 1e-4;
    if (idle && now - last < 62) { raf = requestAnimationFrame(frame); return; }
    const f = Math.max(.05, Math.min(3, (now - last) / 16.667)); last = now; tick++;
    const t = now / 1000, T = (now - t0) / 1000;
    const p = Math.max(0, Math.min(1, scrollY / len));
    sp = sp < 0 ? p : sp + (p - sp) * (1 - Math.pow(.74, f));
    const seg = Math.min(4.9999, sp * 5), k = seg | 0, s = seg - k, m = smooth((s - .15) / .7); // five beats; each morph takes most of its stretch of scroll, so little of it is dead
    dec = Math.max(0, Math.min(1, dec + (seg > 3.8 && seg < 4.2 ? f / 135 : -f / 25))); cur = dec * UNITS;
    for (cj = 0; cj < BYTES && due(cj + 1) <= cur;) cj++;
    const fa = k, fb = (k + 1) % 5, turn = k & 1 ? -1 : 1;
    const steps = Math.ceil(f), h = f / steps, damp = Math.pow(.84, h); // fixed-size physics steps: same springs at 30fps as at 60
    const RAD = Math.max(80, S * .26), R2 = RAD * RAD, pvx = (mx - lx) / f, pvy = (my - ly) / f; lx = mx; ly = my;
    HG[Math.random() * Wn | 0] = Math.random() * 16;
    let vmax = 0; // the settled page is not quite still: now and then a character changes

    for (let i = 0; i < N; i++) {
      let tx, ty, ts, tl, tg = -1;
      if (T < DELAY[i]) { tx = FX[0][i] * lineHalf; ty = .5; ts = .6; tl = 1; }
      else {
        const mi = smooth(m * 1.4 - R[i] * .4);
        if (mi <= 0) { at(fa, i, t, s); tx = ox; ty = oy; ts = os; tl = ol; tg = og; }
        else if (mi >= 1) { at(fb, i, t, s - 1); tx = ox; ty = oy; ts = os; tl = ol; tg = og; }
        else { // mid-morph: blend the two figures, lifted outward and carried round in a slow turn
          at(fa, i, t, s); const ax = ox, ay = oy, as = os, al = ol, ag = og;
          at(fb, i, t, s - 1);
          const arc = Math.sin(Math.PI * mi), a = arc * turn * (.5 + R[i] * .5), c = Math.cos(a), n = Math.sin(a), z = 1 + arc * .22;
          const x = (ax + (ox - ax) * mi) * z, y = (ay + (oy - ay) * mi) * z;
          tx = x * c - y * n; ty = x * n + y * c; ts = as + (os - as) * mi; tl = mi < .5 ? al : ol; tg = mi < .5 ? ag : og;
        }
      }
      const gx = cx + tx * S, gy = cy + ty * S, ks = KS[i] * h;
      let x = PX[i], y = PY[i], vx = VX[i], vy = VY[i];
      for (let n = 0; n < steps; n++) {
        vx += (gx - x) * ks; vy += (gy - y) * ks;
        if (held) {
          const dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy;
          if (d2 < R2 && d2 > .01) { const d = Math.sqrt(d2), q = 1 - d / RAD; vx += (dx / d * q * q * 3.4 + pvx * q * .14) * h; vy += (dy / d * q * q * 3.4 + pvy * q * .14) * h; }
        }
        vx *= damp; vy *= damp; x += vx * h; y += vy * h;
      }
      if (bang) { // a click or tap: one outward kick
        const dx = x - mx, dy = y - my, d = Math.sqrt(dx * dx + dy * dy), reach = RAD * 2.4;
        if (d > .1 && d < reach) { const q = 1 - d / reach; vx += dx / d * q * 16; vy += dy / d * q * 16; }
      }
      PX[i] = x; PY[i] = y; VX[i] = vx; VY[i] = vy; if (vx * vx + vy * vy > vmax) vmax = vx * vx + vy * vy;
      SF[i] += (ts - SF[i]) * .18; LV[i] = tl;
      if (vx * vx + vy * vy < 2) GL[i] = tg < 0 ? HG[i] : tg; // landed: settle
      else if (!(i + tick & 3)) GL[i] = Math.random() * 16; // travelling: re-roll
    }
    bang = false;
    calm = T > 2.5 && vmax < .05 ? calm + 1 : 0; // ponytail: idle = 15fps redraw; drop the threshold if the breathing ever looks stepped

    // draw: the dump, streaks for anything moving fast, one atlas blit per character, then the block's tiles
    ctx.clearRect(0, 0, W, H);
    setVar(dump, '--o', (seg < 2.5 ? 1 - smooth((seg - .2) / .3) : smooth((seg - 4.5) / .3)).toFixed(2)); // the dump belongs to the mark: it clears for the figures
    ctx.beginPath();
    for (let i = 0; i < N; i++) { const vx = VX[i], vy = VY[i], v2 = vx * vx + vy * vy; if (v2 > 5 && SF[i] > .3) { const q = Math.min(1.8, 18 / Math.sqrt(v2)); ctx.moveTo(PX[i], PY[i]); ctx.lineTo(PX[i] - vx * q, PY[i] - vy * q); } }
    ctx.globalAlpha = .3; ctx.strokeStyle = '#e8e9e6'; ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha = 1;
    const u = 1 / (dpr * OVER);
    for (let i = 0; i < Wn; i++) {
      const z = SF[i] * u; if (z * gh < 1.5) continue;
      ctx.drawImage(atlas, GL[i] * gw, LV[i] * gh, gw, gh, PX[i] - gw * z / 2, PY[i] - gh * z / 2, gw * z, gh * z);
    }
    ctx.fillStyle = '#3ee08a';
    const tw = .216 / GC * S, th = .112 / GR * S; // tiles overlap by a hair, so the block at rest is one solid piece
    for (let i = Wn; i < N; i++) { const w = tw * SF[i] + .7, e = th * SF[i] + .7; ctx.fillRect(PX[i] - w / 2, PY[i] - e / 2, w, e); }

    // the name leaves as the mark comes apart and returns with it; each word rises in for its beat and exits upward
    const gone = smooth((seg - .1) / .2), back = smooth((seg - 4.6) / .2), o = seg < 2.5 ? 1 - gone : back;
    setVar(name, '--y', (seg < 2.5 ? -112 * gone : 112 * (1 - back)).toFixed(1));
    setVar(copy, '--o', o.toFixed(2)); // the identity line and the links go with the name
    copy.classList.toggle('off', o < .02);
    words.forEach((w, n) => { const b = seg - n - 1; setVar(w, '--y', (112 * (1 - smooth((b + .42) / .2)) - 112 * smooth((b - .18) / .16)).toFixed(1)); });
    const po = smooth((seg - 2.72) / .14) * (1 - smooth((seg - 3.16) / .12)); // the policy link keeps the third word company
    setVar(policy, '--p', po.toFixed(2));
    policy.classList.toggle('on', po > .02);
    stage.classList.toggle('moved', seg > .04);

    raf = requestAnimationFrame(frame);
  }

  size();
  addEventListener('resize', size);
  document.fonts.load('12px JBM').then(paint); // the atlas starts in a system mono and is redrawn once ours arrives
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  });
  if (!document.hidden) raf = requestAnimationFrame(frame);
}
