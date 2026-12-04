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

  // rows of four-character words clipped to a shape: every character cell whose centre is inside it; lead spaces the rows
  function text(inside, x0, y0, x1, y1, k, lead = 1) {
    const pts = [], cw = CW * k, rh = RH * k * lead;
    for (let y = y0 + rh / 2; y < y1; y += rh) for (let c = 0, x = x0 + cw / 2; x < x1; c++, x += cw) if (c % 5 < 4 && inside(x, y)) pts.push([x, y]);
    return pts;
  }
  const byAngle = pts => pts.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])); // same order in every figure = morphs flow instead of crossing
  const CHARS = '0123456789abcdefsilvpmrut,.█', SOLID = CHARS.length - 1; // hex, the motto's other letters, and a solid cell for redaction bars

  // 0: the Tau, set from the same path the static SVG draws. Its character count is everyone's.
  const tau = new Path2D($('.tau path').getAttribute('d')), hit = document.createElement('canvas').getContext('2d');
  const inTau = (x, y) => hit.isPointInPath(tau, x * 520 + 250, y * 520 + 260);
  const T = byAngle(text(inTau, -.481, -.5, .481, .5, 1)), Wn = T.length, N = Wn + G; // characters first, then the block's tiles

  // ---- the five figures, in units of the mark's height, origin at its centre ----
  const FX = [0, 1, 2, 3, 4].map(() => new Float32Array(N)), FY = [0, 1, 2, 3, 4].map(() => new Float32Array(N));
  const KF = [1, 1, 1, 1, 1], GS = [1, 1, 1, 1, 1]; // per figure: character scale, block scale
  const put = (f, pts) => pts.forEach((p, i) => { FX[f][i] = p[0]; FY[f][i] = p[1]; });
  function block(f, x, y, s) {
    GS[f] = s;
    for (let j = 0; j < G; j++) { FX[f][Wn + j] = x + ((j % GC + .5) / GC - .5) * .216 * s; FY[f][Wn + j] = y + (((j / GC | 0) + .5) / GR - .5) * .112 * s; }
  }
  put(0, T); block(0, .373, .444, 1);

  // figures 1-3 are drawn part by part. Each point: [x, y, scale, strength, glyph (-1: its own), tag]. Tag 0 is filler, the only
  // kind ever dropped when there are too many; spare characters hide on top of shown ones, so every figure holds all Wn.
  const FS = FX.map(() => new Float32Array(N)), FL = FX.map(() => new Uint8Array(N)), FG = FX.map(() => new Int8Array(N)), TG = FX.map(() => new Int8Array(N));
  function lay(f, pts) {
    while (pts.length > Wn) { const j = rnd() * pts.length | 0; if (!pts[j][5]) pts.splice(j, 1); }
    while (pts.length < Wn) { const q = pts[rnd() * pts.length | 0]; pts.push([q[0], q[1], 0, 1, -1, q[5]]); }
    byAngle(pts).forEach((p, i) => { FX[f][i] = p[0]; FY[f][i] = p[1]; FS[f][i] = p[2]; FL[f][i] = p[3]; FG[f][i] = p[4]; TG[f][i] = p[5]; });
  }
  // filler text: the smallest scale at which a shape holds no more than n characters
  function fill(n, inside, x0, y0, x1, y1, lead, l) {
    let k = .5, pts;
    do pts = text(inside, x0, y0, x1, y1, k *= 1.02, lead).filter(p => x0 + (Math.round((p[0] - x0) / (CW * k) - .5) / 5 + 1 | 0) * 5 * CW * k - CW * k <= x1 + 1e-6); while (pts.length > n); // whole words only
    return pts.map(p => [p[0], p[1], k, l, -1, 0]);
  }

  // 1: research. A magnifier over a dim page of the dump. Ring and handle are solid with characters; under the glass the page is
  // set large, on the one thing that is wrong: 4141 4141, "AAAA", someone's overflow, flagged by the block.
  const L1 = [], LX = -.12, LY = -.1, LR = .225, KR = 1.5, ct = CW * KR * .8, cr = CW * KR * 1.05, RO = LR + cr * 2, HL = .28;
  for (let n = -1.5; n <= 1.5; n++) { const r = LR + n * cr, m = Math.round(6.283 * r / ct); for (let a = 0; a < m; a++) L1.push([LX + r * Math.cos(a / m * 6.283), LY + r * Math.sin(a / m * 6.283), KR, 0, -1, 1]); }
  for (let u = RO; u < RO + HL; u += ct) for (let v = -2.5; v <= 2.5; v++) L1.push([LX + (u - v * cr) * .7071, LY + (u + v * cr) * .7071, KR, 0, -1, 1]); // the handle, down and right, thicker than the ring
  const KL = phone ? 1.4 : 1.7, cwl = CW * KL, rhl = RH * KL, RI = LR - cr * 2 - .006, GS1 = rhl * .62 / .112, LX0 = LX - (10 * cwl + .216 * GS1) / 2;
  for (let r = -3; r <= 3; r++) for (let c = -12; c < 24; c++) {
    const x = LX0 + (c + .5) * cwl, y = LY + r * rhl;
    if ((c % 5 + 5) % 5 === 4 || (x - LX) ** 2 + (y - LY) ** 2 > (RI - cwl * .6) ** 2 || (!r && c > 8)) continue;
    L1.push([x, y, KL, r ? 1 : 0, r ? -1 : c % 5 % 2 ? 1 : 4, 1]); // the lit row reads 4141 4141; the rest is the page, magnified
  }
  block(1, LX0 + 10 * cwl + .108 * GS1, LY, GS1);
  const offHandle = (x, y) => { const u = ((x - LX) + (y - LY)) * .7071, v = (-(x - LX) + (y - LY)) * .7071; return u < RO || u > RO + HL + .03 || Math.abs(v) > cr * 3 + .02; };
  lay(1, L1.concat(fill(Wn - L1.length, (x, y) => (x - LX) ** 2 + (y - LY) ** 2 > (RO + .03) ** 2 && offHandle(x, y), -.52, -.4, .52, .4, 2.6, 1))); // sparse rows, so the page is set small and the glass shows it large

  // 2: CTF. A flagpole set solid in characters, on a stepped base over a dim ground line. The block is the flag: it is hoisted
  // as you scroll in, and now and then the wind takes it. Characters to spare hide in the pole.
  const L2 = [], KP = 1.3, pw = CW * KP, ph = RH * KP * .6, POLE = -.2, PTOP = -.42, PBOT = .35, GS2 = 1.75;
  for (let y = PTOP; y < PBOT; y += ph) for (let c = -1; c <= 1; c++) L2.push([POLE + c * pw, y, KP, 0, -1, 1]);
  L2.push([POLE, PTOP - ph * 1.2, KP * 1.4, 0, -1, 1]); // a finial
  for (let n = 0; n < 4; n++) for (let c = n < 2 ? -3 : -7; c <= (n < 2 ? 3 : 7); c++) L2.push([POLE + c * pw, PBOT + n * ph, KP, 0, -1, 2]);
  for (let x = -.56; x < .56; x += CW * .95) L2.push([x, PBOT + 4.6 * ph, 1, 1, -1, 2]);
  lay(2, L2);
  block(2, POLE + pw * 1.6 + .108 * GS2, PTOP + .056 * GS2, GS2);

  // 3: disclosure. A report: a page of text with a folded corner, and bars over some of its lines. Stop on it and the bars lift
  // off, one by one, and are set down outside the page beside the lines they hid, which are lit.
  const L3 = [], PL = -.35, PR = .23, PT = -.43, PB = .41, FC = .07, edge = (x0, y0, x1, y1) => { const m = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (CW * 1.1)); for (let a = 0; a <= m; a++) L3.push([x0 + (x1 - x0) * a / m, y0 + (y1 - y0) * a / m, 1, 1, -1, 1]); };
  edge(PL, PT, PR - FC, PT); edge(PR - FC, PT, PR, PT + FC); edge(PR, PT + FC, PR, PB); edge(PR, PB, PL, PB); edge(PL, PB, PL, PT); // the sheet
  edge(PR - FC, PT, PR - FC, PT + FC); edge(PR - FC, PT + FC, PR, PT + FC); // the fold
  // body lines in paragraphs, ragged on the right, set at the largest scale that leaves room for the bars
  const para = [5, 3, 4, 5, 3, 4, 5, 3], BAR = [[.1, 1, 2], [.42, 0, 3], [.68, 2, 2], [.9, 0, 2]], BX = [], BY = [], BW = []; // bars: [how far down, first word, words]
  let K3 = .6, body;
  for (;;) {
    const cw = CW * K3, rh = RH * K3 * 1.3, words = Math.floor((PR - PL - .1) / cw / 5 + .2), lines = [];
    for (let y = PT + .1 + rh, p = 0, q = 0; y < PB - .04; y += rh, q++) {
      if (q === para[p % 8]) { q = -1; p++; continue; } // a blank line between paragraphs
      lines.push([y, q === para[p % 8] - 1 ? 2 + p % 3 : words - (p + q) % 2]); // the last line of a paragraph is short
    }
    body = [];
    lines.forEach(([y, n], li) => { for (let c = 0; c < n * 5 - 1; c++) if (c % 5 < 4) body.push([PL + .05 + (c + .5) * cw, y, K3, 1, -1, 0, li, c / 5 | 0]); });
    for (let c = 0; c < 9; c++) if (c % 5 < 4) body.push([PL + .05 + (c + .5) * cw * 1.3, PT + .07, K3 * 1.3, 0, -1, 1]); // the title
    if (body.length + L3.length + 90 < Wn || K3 > 2) {
      BAR.forEach(([h, w0, nw], k) => {
        let li = Math.round(h * (lines.length - 1)); while (lines[li][1] < words - 1) li--; // a full line, never a paragraph's short last one
        const y = lines[li][0], x0 = PL + .05 + w0 * 5 * cw; BX.push(x0); BY.push(y); BW.push((nw * 5 - 1) * cw); body.forEach(p => { if (p[6] === li && p[7] >= w0 && p[7] < w0 + nw) p[5] = 10 + k; });
      });
      break;
    }
    K3 *= 1.03;
  }
  BAR.forEach((b, k) => { if (k !== 1) for (let x = BX[k] + CW * K3 / 2; x < BX[k] + BW[k]; x += CW * K3) L3.push([x, BY[k], K3, 1, SOLID, 20 + k]); }); // grey bars of solid cells
  lay(3, L3.concat(body));
  GS[3] = RH * K3 * .62 / (.112 / GR); // the green bar: one row of tiles, overlapping
  for (let j = 0; j < G; j++) { FX[3][Wn + j] = BX[1] + (j + .5) / G * BW[1]; FY[3][Wn + j] = BY[1]; }

  // 4: the motto. Six rows of bytes; the ones that matter decode in place, in reading order, under the block, and the rest fall away.
  const K4 = KF[4] = phone ? 1.5 : 1.7, cw4 = CW * K4, rh4 = RH * K4 * 1.5; // decoded text is set 1.5x, so rows are too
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
  let W = 0, H = 0, S = 1, cx = 0, cy = 0, len = 1, dpr = 1, gw = 1, gh = 1, lineHalf = 1, placed = false;
  function paint() {
    // the hex digits, plus the motto's other letters, at two strengths, drawn once: frames only ever drawImage from here
    const fs = CW * S / .6 * dpr * OVER, a = atlas.getContext('2d');
    gw = Math.ceil(fs * .6) + 2; gh = Math.ceil(fs * 1.2) + 2;
    atlas.width = gw * CHARS.length; atlas.height = gh * 2;
    a.font = `${fs}px JBM, ui-monospace, Menlo, Consolas, monospace`; a.textAlign = 'center'; a.textBaseline = 'middle'; a.lineWidth = fs * .03;
    for (let row = 0; row < 2; row++) for (let g = 0; g < CHARS.length; g++) {
      a.fillStyle = a.strokeStyle = row ? 'rgba(232,233,230,.46)' : '#e8e9e6';
      if (g === SOLID) { a.fillRect(g * gw + 1, row * gh + gh * .2, gw - 2, gh * .6); continue; } // exactly one cell wide, so a row of them butts into one bar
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
    lineHalf = Math.min(2.3, W / S * .46 / .481); // the opening line: the mark's own columns, spread wide
    paint();
    if (!placed) { placed = true; for (let i = 0; i < N; i++) { PX[i] = cx + FX[0][i] * lineHalf * S; PY[i] = cy + .5 * S; } }
  }

  // where particle i belongs in figure f at time t; b runs from -.5 to .5 across that figure's beat
  let dec = 0, cur = 0, cj = 0; // how far the motto is decoded, 0 to 1 (it runs on its own once the bytes are in place, and unwinds when you leave), the same in steps, and the byte the block is on
  let lift = 0; // how far the disclosure's bars have lifted, 0 to 1: the same, once you stop on it
  let ox = 0, oy = 0, os = 1, ol = 0, og = -1; // position, scale, strength, and a character to show instead of the particle's own
  let glide = false; // set by at(): this particle eases straight to its target instead of springing (the disclosure bars)
  function at(f, i, t, b) {
    glide = false;
    const green = i >= Wn;
    let x = FX[f][i], y = FY[f][i], s = green ? GS[f] : KF[f], l = 0, g = -1;
    if (f === 0) { // the mark breathes as one piece, so its rows stay rows
      const k = 1 + .01 * Math.sin(t * .9);
      x *= k; y *= k;
    } else if (f < 4) {
      if (!green) { s = FS[f][i]; l = FL[f][i]; g = FG[f][i]; }
      const tag = TG[f][i];
      if (f === 1) { // the magnifier comes in from the lower left as you scroll into the beat, then drifts slowly over the page as if someone is reading
        const e = 1 - smooth((b + .5) / .45);
        if (green || tag) { x -= e * .78 - .018 * Math.sin(t * .5); y += e * .2 + .012 * Math.sin(t * .37 + 1); }
      } else if (f === 2) {
        const e = 1 - smooth((b + .5) / .4);
        if (tag === 1) y = PBOT + (y - PBOT) * (1 - e); // the pole climbs from its base
        else if (green) { // the flag runs up it and waves: a wave travels out from the pole, stronger toward the free edge, with the wind rising and falling
          const u = (i - Wn) % GC / (GC - 1), wind = .75 + .25 * Math.sin(t * .45);
          y += e * (PBOT - PTOP - .112 * GS2 - .04) + u * wind * .026 * Math.sin(6 * u - t * 3.4); x -= u * u * .012 * wind * (1 + Math.sin(6 * u - t * 3.4 - 1.2)) * .5;
        }
      } else { // the bars lift one after another once you stop here: each slides off its line to the right, and what it hid is lit
        const k = green ? 1 : tag % 10, q = smooth((lift - .3 - k * .12) / .34), d = q * (PR + .03 - BX[k]);
        if (green || tag >= 20) { x += d; glide = true; } // set down outside the page, beside the line it hid, with no bounce
        else if (tag >= 10) { if (x > BX[k] + d) s = 0; else l = 0; }
      }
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
    const idle = calm > 30 && Math.abs(sp * 5 - 1.5) > .8 && !bang && now - moved > 500 && Math.abs(scrollY / len - sp) < 1e-4;
    if (idle && now - last < 62) { raf = requestAnimationFrame(frame); return; }
    const f = Math.max(.05, Math.min(3, (now - last) / 16.667)); last = now; tick++;
    const t = now / 1000, T = (now - t0) / 1000;
    const p = Math.max(0, Math.min(1, scrollY / len));
    sp = sp < 0 ? p : sp + (p - sp) * (1 - Math.pow(.74, f));
    const seg = Math.min(4.9999, sp * 5), k = seg | 0, s = seg - k, m = smooth((s - .15) / .7); // five beats; each morph takes most of its stretch of scroll, so little of it is dead
    lift = Math.max(0, Math.min(1, lift + (Math.abs(seg - 3) < .04 ? f / 130 : -f / 25)));
    dec = Math.max(0, Math.min(1, dec + (seg > 3.8 && seg < 4.2 ? f / 135 : -f / 25))); cur = dec * UNITS;
    for (cj = 0; cj < BYTES && due(cj + 1) <= cur;) cj++;
    const fa = k, fb = (k + 1) % 5, turn = k & 1 ? -1 : 1;
    const steps = Math.ceil(f), h = f / steps, damp = Math.pow(.84, h); // fixed-size physics steps: same springs at 30fps as at 60
    const RAD = Math.max(80, S * .26), R2 = RAD * RAD, pvx = (mx - lx) / f, pvy = (my - ly) / f; lx = mx; ly = my;
    HG[Math.random() * Wn | 0] = Math.random() * 16;
    let vmax = 0; // the settled page is not quite still: now and then a character changes

    for (let i = 0; i < N; i++) {
      let tx, ty, ts, tl, tg = -1, still = false;
      if (T < DELAY[i]) { tx = FX[0][i] * lineHalf; ty = .5; ts = .6; tl = 1; }
      else {
        const mi = smooth(m * 1.4 - R[i] * .4); still = mi <= 0 || mi >= 1;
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
      if (glide && still && !held) { const q = 1 - Math.pow(.8, f); vx = (gx - x) * q; vy = (gy - y) * q; x += vx; y += vy; } // ease in, never past
      else for (let n = 0; n < steps; n++) {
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
      else if (!(i + tick & 3)) GL[i] = tg === SOLID ? tg : Math.random() * 16; // a bar stays solid as it travels // travelling: re-roll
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

  // ---- snap: when a scroll comes to rest between figures, glide to the next one in the direction of travel ----
  let rest = 0;
  function settle() {
    const at = scrollY / len * 5, near = Math.round(at);
    let k = near === rest && Math.abs(at - rest) > .08 ? rest + Math.sign(at - rest) : near; // a small nudge still moves one figure
    rest = k = Math.max(0, Math.min(5, k));
    const y = Math.round(k / 5 * len);
    if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: 'smooth' });
  }
  // touch: the stage takes the gesture (touch-action: none in the CSS), so momentum can't fling past figures; one swipe = one figure
  if (matchMedia('(pointer: coarse)').matches) {
    let y0 = null, x0 = 0;
    stage.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { y0 = e.clientY; x0 = e.clientX; } });
    stage.addEventListener('pointerup', e => {
      if (y0 === null) return;
      const dy = y0 - e.clientY, dx = x0 - e.clientX; y0 = null;
      if (Math.abs(dy) < 40 || Math.abs(dx) > Math.abs(dy)) return; // a tap, or a finger playing with the particles, not a swipe
      rest = Math.max(0, Math.min(5, rest + Math.sign(dy)));
      scrollTo({ top: Math.round(rest / 5 * len), behavior: 'smooth' });
    });
    stage.addEventListener('pointercancel', () => { y0 = null; });
  }
  if ('onscrollend' in window) addEventListener('scrollend', settle);
  else { let st = 0; addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(settle, 140); }, { passive: true }); }

  size();
  addEventListener('resize', size);
  document.fonts.load('12px JBM').then(paint); // the atlas starts in a system mono and is redrawn once ours arrives
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  });
  if (!document.hidden) raf = requestAnimationFrame(frame);
}
