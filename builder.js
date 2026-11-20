// ===== Step-by-step build animation for board 1' (Milestone 2) =====
// The drawing is a layout map: the schematic of board 1' placed in build order,
// signal entering at the left (IN) and leaving at the right (OUT), between a
// supply rail (top) and a GND rail (bottom). Each part appears at its step.
// The step texts live in <ol id="buildSteps"> in the page, so they also work
// as a plain list when JavaScript is off.
(function () {
  var svg = document.getElementById('buildSvg');
  var list = document.getElementById('buildSteps');
  if (!svg || !list) return;

  var W = 1560, H = 520, GND = 470;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- drawing helpers (each returns SVG markup) ----------
  function ln(x1, y1, x2, y2, c) {
    return '<line class="' + (c || 'w') + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>';
  }
  function pth(d, c) { return '<path class="' + (c || 'w') + '" d="' + d + '"/>'; }
  function dot(x, y) { return '<circle class="f" cx="' + x + '" cy="' + y + '" r="4.5"/>'; }
  function ring(x, y, r, c) { return '<circle class="' + (c || 'w') + '" cx="' + x + '" cy="' + y + '" r="' + r + '"/>'; }
  function tx(x, y, s, a, c) {
    return '<text class="' + (c || 't') + '" x="' + x + '" y="' + y + '" text-anchor="' + (a || 'middle') + '">' + s + '</text>';
  }
  // vertical resistor from (x,ya) to (x,yb)
  function rv(x, ya, yb) {
    var a = ya + 12, b = yb - 12, n = 6, s = (b - a) / n, d = 'M' + x + ' ' + ya + ' L' + x + ' ' + a;
    for (var i = 0; i < n; i++) d += ' L' + (x + (i % 2 ? -8 : 8)) + ' ' + (a + s * (i + 0.5));
    return pth(d + ' L' + x + ' ' + b + ' L' + x + ' ' + yb);
  }
  // horizontal resistor from (xa,y) to (xb,y)
  function rh(y, xa, xb) {
    var a = xa + 12, b = xb - 12, n = 6, s = (b - a) / n, d = 'M' + xa + ' ' + y + ' L' + a + ' ' + y;
    for (var i = 0; i < n; i++) d += ' L' + (a + s * (i + 0.5)) + ' ' + (y + (i % 2 ? -8 : 8));
    return pth(d + ' L' + b + ' ' + y + ' L' + xb + ' ' + y);
  }
  // vertical capacitor (plates horizontal) between (x,ya) and (x,yb), plates at ym
  function cv(x, ya, yb, ym) {
    return ln(x, ya, x, ym - 5) + ln(x, ym + 5, x, yb) + ln(x - 14, ym - 5, x + 14, ym - 5) + ln(x - 14, ym + 5, x + 14, ym + 5);
  }
  // horizontal capacitor (plates vertical) between (xa,y) and (xb,y), plates at xm
  function ch(y, xa, xb, xm) {
    return ln(xa, y, xm - 5, y) + ln(xm + 5, y, xb, y) + ln(xm - 5, y - 14, xm - 5, y + 14) + ln(xm + 5, y - 14, xm + 5, y + 14);
  }
  // diode, anode on the left, cathode (band) on the right
  function dh(y, xa, xb) {
    var m = (xa + xb) / 2;
    return ln(xa, y, m - 10, y) +
      pth('M' + (m - 10) + ' ' + (y - 12) + ' L' + (m - 10) + ' ' + (y + 12) + ' L' + (m + 10) + ' ' + y + ' Z') +
      ln(m + 10, y - 13, m + 10, y + 13, 'w band') + ln(m + 10, y, xb, y);
  }
  // coil drawn as bumps down a vertical line
  function coil(x, ya, yb) {
    var n = 4, h = (yb - ya) / n, d = 'M' + x + ' ' + ya;
    for (var i = 0; i < n; i++) d += ' a' + (h / 2) + ' ' + (h / 2) + ' 0 0 1 0 ' + h;
    return pth(d);
  }
  function arrow(x, y, dx, dy, s) {
    var l = Math.sqrt(dx * dx + dy * dy), ux = dx / l, uy = dy / l, px = -uy, py = ux;
    return '<polygon class="f" points="' + x + ',' + y + ' ' + (x - ux * s + px * s * 0.45) + ',' + (y - uy * s + py * s * 0.45) +
      ' ' + (x - ux * s - px * s * 0.45) + ',' + (y - uy * s - py * s * 0.45) + '"/>';
  }
  // NPN: base node at (bx-30,y0), bar at bx, collector goes up to (cx,ytop), emitter down to GND
  function npn(bx, y0, cx, ytop) {
    var ex = bx + 0.8 * (cx - bx), ey = y0 + 12 + 0.8 * 23;
    return ln(bx - 30, y0, bx, y0) + ln(bx, y0 - 25, bx, y0 + 25, 'w bar') +
      pth('M' + bx + ' ' + (y0 - 12) + ' L' + cx + ' ' + (y0 - 35) + ' L' + cx + ' ' + ytop) +
      pth('M' + bx + ' ' + (y0 + 12) + ' L' + cx + ' ' + (y0 + 35) + ' L' + cx + ' ' + GND) +
      arrow(ex, ey, cx - bx, 23, 11) + dot(cx, GND);
  }

  // ---------- the board (always visible) ----------
  var board =
    '<rect class="board" x="8" y="8" width="1544" height="504" rx="16"/>' +
    '<line class="rail vr" x1="270" y1="50" x2="1190" y2="50"/>' +
    '<line class="rail gnd" x1="30" y1="470" x2="1540" y2="470"/>' +
    tx(235, 26, 'POWER', 'middle', 'zone') + tx(615, 26, 'INPUT', 'middle', 'zone') +
    tx(800, 26, 'STAGE 1', 'middle', 'zone') + tx(1150, 26, 'STAGE 2', 'middle', 'zone') +
    tx(1370, 26, 'DETECTOR', 'middle', 'zone') +
    tx(36, 492, 'GND rail', 'start', 'zone gndl');

  // ---------- the parts: [appears at step, disappears at step, delay in s, markup] ----------
  var parts = [
    // step 0: the empty board
    [0, 1, 0.2, ln(660, 500, 1410, 500) + arrow(1418, 500, 1, 0, 14) + tx(646, 505, 'IN end', 'end', 'zone') + tx(1432, 505, 'OUT end', 'start', 'zone') +
      tx(1035, 490, 'signal flows left to right, in a line', 'middle', 'ts')],

    // step 1: power entry
    [1, 99, 0, ring(40, 50, 6) + ln(46, 50, 95, 50) + tx(40, 78, 'V+', 'middle', 't') + tx(40, 96, '3 AA', 'middle', 'ts') + tx(40, 112, '4.5 V', 'middle', 'ts')],
    [1, 99, 0.35, dh(50, 95, 145) + tx(120, 82, '1N5819', 'middle', 'ts')],
    [1, 99, 0.7, rh(50, 145, 235) + ln(235, 50, 270, 50) + dot(270, 50) + tx(190, 82, '220 Ω', 'middle', 'ts')],
    [1, 99, 1.0, ln(270, 50, 1190, 50, 'w hot') + tx(1200, 55, 'supply rail', 'start', 'ts')],
    [1, 99, 1.3, dot(320, 50) + cv(320, 50, GND, 245) + dot(320, GND) + tx(306, 240, '10 µF', 'end', 'ts') + tx(306, 258, 'stripe → GND', 'end', 'ts')],
    [1, 99, 1.7, dot(420, 50) + cv(420, 50, GND, 245) + dot(420, GND) + tx(406, 240, '100 nF', 'end', 'ts')],

    // step 2: stage 1
    [2, 99, 0, npn(790, 320, 825, 240) + tx(850, 322, 'Q1', 'start', 't') + tx(850, 340, '2N3904', 'start', 'ts') + dot(825, 240) + dot(760, 320)],
    [2, 99, 0.6, rv(825, 50, 240) + dot(825, 50) + tx(843, 150, '2 kΩ', 'start', 'ts')],
    [2, 99, 1.2, ln(825, 240, 760, 240) + rv(760, 240, 320) + tx(746, 285, '100 kΩ', 'end', 'ts')],

    // step 3: the input
    [3, 8, 0, coil(595, 270, 350) + ln(595, 270, 595, 210) + ln(595, 210, 645, 210) + ln(595, 350, 595, GND) + dot(595, GND) + tx(595, 388, 'link', 'middle', 'ts') + tx(595, 404, '6 turns', 'middle', 'ts')],
    [3, 99, 0.6, rv(645, 210, 380) + ln(645, 380, 645, GND) + dot(645, 210) + dot(645, GND) + ln(685, 320, 660, 320) + arrow(657, 320, -1, 0, 11) + tx(645, 190, 'IN', 'middle', 't') + tx(668, 408, '1 kΩ pot', 'start', 'ts')],
    [3, 99, 1.2, ch(320, 685, 760, 710) + tx(710, 352, '10 nF', 'middle', 'ts')],

    // step 4: stage 2, far from stage 1
    [4, 99, 0, ch(240, 825, 1100, 1035) + dot(1100, 240) + tx(1035, 272, '10 nF', 'middle', 'ts')],
    [4, 99, 0.5, ln(760, 440, 1165, 440, 'w dim') + ln(760, 430, 760, 450, 'w dim') + ln(1165, 430, 1165, 450, 'w dim') +
      tx(962, 430, 'at least 10 rows', 'middle', 'ts') + tx(760, 462, '', 'middle', 'ts')],
    [4, 99, 0.9, npn(1130, 240, 1165, 150) + tx(1190, 242, 'Q2', 'start', 't') + tx(1190, 260, '2N3904', 'start', 'ts')],
    [4, 99, 1.4, rv(1165, 50, 150) + dot(1165, 150) + dot(1165, 50) + tx(1183, 105, '2 kΩ', 'start', 'ts')],
    [4, 99, 1.8, ln(1165, 150, 1100, 150) + rv(1100, 150, 240) + tx(1086, 200, '100 kΩ', 'end', 'ts')],

    // step 5: the detector
    [5, 99, 0, dh(150, 1165, 1275) + tx(1220, 182, '1N4148', 'middle', 'ts')],
    [5, 99, 0.5, ln(1275, 150, 1420, 150) + dot(1330, 150) + dot(1380, 150) + dot(1420, 150)],
    [5, 99, 0.9, cv(1330, 150, GND, 235) + dot(1330, GND) + tx(1316, 232, '3.3 nF', 'end', 'ts')],
    [5, 99, 1.3, rv(1380, 150, 310) + ln(1380, 310, 1380, GND) + dot(1380, GND) + tx(1396, 250, '15 kΩ', 'start', 'ts')],
    [5, 99, 1.7, ln(1420, 150, 1420, 112) + ring(1420, 106, 6) + tx(1420, 72, 'LEVEL', 'middle', 'ts') + tx(1420, 88, '& TP3', 'middle', 'ts')],
    [5, 99, 2.1, ch(150, 1420, 1516, 1470) + tx(1470, 182, '1 µF', 'middle', 'ts')],
    [5, 99, 2.5, ring(1522, 150, 6) + tx(1522, 128, 'OUT', 'middle', 't')],

    // step 6: test points and checks
    [6, 99, 0, ring(1165, 150, 12, 'w tp') + tx(1190, 138, 'TP2', 'start', 't') + ring(1420, 150, 12, 'w tp') + tx(1436, 134, 'TP3', 'start', 't')],
    [6, 7, 0.6, ln(470, 64, 470, 456, 'w dash') + arrow(470, 60, 0, -1, 12) + arrow(470, 460, 0, 1, 12) +
      tx(486, 118, 'continuity test:', 'start', 'ts') + tx(486, 136, 'V+ to GND must', 'start', 'ts') + tx(486, 154, 'not beep', 'start', 'ts')],

    // step 7: joining M1's tank
    [7, 8, 0, '<rect class="w dash" x="468" y="172" width="92" height="298" rx="6"/>' +
      ln(487, 200, 535, 200) + ln(535, 200, 535, 270) + coil(535, 270, 350) + ln(535, 350, 535, GND) + dot(535, GND) +
      ln(487, 200, 487, 325) + ln(473, 325, 501, 325) + ln(473, 335, 501, 335) + ln(487, 335, 487, GND) + dot(487, GND) +
      ln(470, 350, 504, 318) + arrow(504, 318, 34, -32, 10) +
      ring(511, 200, 9, 'w tp') + tx(511, 186, 'TP1', 'middle', 't') + tx(514, 160, "M1's tank", 'middle', 'ts')],
    [7, 8, 0.6, ln(549, 310, 589, 310, 'w dash') + arrow(545, 310, -1, 0, 9) + arrow(593, 310, 1, 0, 9) + tx(569, 298, 'k', 'middle', 't')],
    [7, 8, 1.1, ln(560, 502, 1165, 502, 'w dim') + ln(560, 492, 560, 512, 'w dim') + ln(1165, 492, 1165, 512, 'w dim') +
      tx(862, 490, '15 cm or more, detector end farthest', 'middle', 'ts')],

    // step 8: measuring, with the test divider
    [8, 99, 0, ring(500, 330, 24) + pth('M488 330 q6 -14 12 0 t12 0') + ln(500, 306, 500, 210) + ln(500, 354, 500, GND) + dot(500, GND) +
      tx(512, 388, 'generator', 'start', 'ts') + tx(512, 404, '0.1 V', 'start', 'ts')],
    [8, 99, 0.5, ln(500, 210, 512, 210) + rh(210, 512, 570) + ln(570, 210, 645, 210) + dot(595, 210) + tx(541, 192, '10 kΩ', 'middle', 'ts')],
    [8, 99, 1.0, rv(595, 210, 330) + ln(595, 330, 595, GND) + dot(595, GND) + tx(579, 275, '10 Ω', 'end', 'ts')],
    [8, 99, 1.4, tx(668, 214, '≈ 100 µV', 'start', 'ts') + tx(668, 232, 'calculated', 'start', 'ts')],
    [8, 99, 1.8, ln(500, 356, 500, 468, 'w hot') + tx(500, 150, 'ONE COMMON', 'middle', 'ts') + tx(500, 168, 'GROUND', 'middle', 'ts')]
  ];

  // The drawing carries its own styles, so it still renders if style.css is stale or missing.
  var drawingCss =
    '<style>' +
    '#buildSvg .board{fill:#efe1b4;stroke:#b8893a;stroke-width:3}' +
    '#buildSvg .rail{stroke-width:6;stroke-linecap:round;opacity:.35}' +
    '#buildSvg .rail.vr{stroke:#a63a24}#buildSvg .rail.gnd{stroke:#2d5a86}' +
    '#buildSvg .part{--ink:#3b2415;opacity:0;transition:opacity .6s ease}' +
    '#buildSvg .part.on{opacity:1}' +
    '#buildSvg .part.new{--ink:#a63a24;filter:drop-shadow(0 0 4px rgba(242,178,76,.95))}' +
    '#buildSvg .w{fill:none;stroke:var(--ink,#3b2415);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}' +
    '#buildSvg .w.bar,#buildSvg .w.band{stroke-width:5}' +
    '#buildSvg .w.dim{stroke-width:2;stroke:#6b4d1a}' +
    '#buildSvg .w.dash{stroke-width:2.5;stroke-dasharray:7 6;stroke:#6b4d1a}' +
    '#buildSvg .w.tp{stroke:#a63a24;stroke-width:3}' +
    '#buildSvg .w.hot{stroke:#f2b24c;stroke-width:7;opacity:.75}' +
    '#buildSvg .f{fill:var(--ink,#3b2415);stroke:none}' +
    '#buildSvg .t{fill:var(--ink,#3b2415);font:700 17px "Courier Prime",monospace}' +
    '#buildSvg .ts{fill:var(--ink,#3b2415);font:700 14px "Courier Prime",monospace}' +
    '#buildSvg .zone{fill:#8a6c40;font:700 13px "Courier Prime",monospace;letter-spacing:.25em}' +
    '@media (prefers-reduced-motion:reduce){#buildSvg .part{transition:none}}' +
    '</style>';

  var html = drawingCss + board;
  parts.forEach(function (p, i) {
    html += '<g class="part" data-i="' + i + '">' + p[3] + '</g>';
  });
  svg.innerHTML = html;
  var groups = svg.querySelectorAll('.part');

  // ---------- steps and controls ----------
  var steps = list.children;
  var N = steps.length;
  var step = 0, timer = null;
  var count = document.getElementById('bCount');
  var title = document.getElementById('bTitle');
  var body = document.getElementById('bBody');
  var btnPrev = document.getElementById('bPrev');
  var btnNext = document.getElementById('bNext');
  var btnPlay = document.getElementById('bPlay');
  var btnReset = document.getElementById('bReset');
  var dotsBox = document.getElementById('bDots');
  var dots = [];
  for (var k = 0; k < N; k++) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'dot';
    b.setAttribute('aria-label', 'Go to step ' + (k + 1));
    b.setAttribute('data-k', k);
    dotsBox.appendChild(b);
    dots.push(b);
  }

  // viewBox: the whole board, or a window that follows the current step
  var cur = [0, 0, W, H], raf = 0;
  function applyView() { svg.setAttribute('viewBox', cur.map(function (v) { return v.toFixed(1); }).join(' ')); }
  function targetView(i) {
    var cx = steps[i].getAttribute('data-cx');
    if (cx === null || cx === '') return [0, 0, W, H];
    var r = svg.getBoundingClientRect();
    var aspect = (r.width && r.height) ? r.width / r.height : 1.9;
    var w = (r.width && r.width < 640) ? 560 : 990;
    var h = w / aspect;
    return [Math.max(0, Math.min(W - w, +cx - w / 2)), H / 2 - h / 2, w, h];
  }
  function goView(to, instant) {
    cancelAnimationFrame(raf);
    if (instant || reduce) { cur = to.slice(); applyView(); return; }
    var from = cur.slice(), t0 = performance.now(), dur = 650;
    (function frame(t) {
      var q = Math.min(1, (t - t0) / dur);
      q = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
      cur = from.map(function (v, j) { return v + (to[j] - v) * q; });
      applyView();
      if (q < 1) raf = requestAnimationFrame(frame);
    })(t0);
  }

  function render(i, animate) {
    step = i;
    parts.forEach(function (p, idx) {
      var g = groups[idx];
      var on = p[0] <= i && i < p[1];
      var isNew = on && p[0] === i && i > 0;
      var was = g.classList.contains('on');
      if (on && !was) g.style.transitionDelay = animate ? p[2] + 's' : '0s';
      if (!on && was) g.style.transitionDelay = '0s';
      g.classList.toggle('on', on);
      g.classList.toggle('new', isNew);
    });
    count.textContent = 'Step ' + (i + 1) + ' of ' + N;
    title.textContent = steps[i].querySelector('h4').textContent;
    body.innerHTML = steps[i].querySelector('.body').innerHTML;
    dots.forEach(function (d, k) {
      d.classList.toggle('done', k < i);
      if (k === i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
    });
    btnPrev.disabled = i === 0;
    btnNext.disabled = i === N - 1;
    goView(targetView(i), !animate);
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    btnPlay.textContent = '▶ Play';
  }
  function play() {
    if (step >= N - 1) render(0, true);
    btnPlay.textContent = '❚❚ Pause';
    timer = setInterval(function () {
      if (step >= N - 1) { stop(); return; }
      render(step + 1, true);
      if (step >= N - 1) stop();
    }, 6500);
  }

  btnPrev.addEventListener('click', function () { stop(); if (step > 0) render(step - 1, true); });
  btnNext.addEventListener('click', function () { stop(); if (step < N - 1) render(step + 1, true); });
  btnReset.addEventListener('click', function () { stop(); render(0, false); });
  btnPlay.addEventListener('click', function () { if (timer) stop(); else play(); });
  dotsBox.addEventListener('click', function (e) {
    var t = e.target.closest('.dot');
    if (!t) return;
    stop();
    render(+t.getAttribute('data-k'), true);
  });
  var root = document.getElementById('builder');
  root.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'BUTTON' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (e.key === 'ArrowRight') { stop(); if (step < N - 1) render(step + 1, true); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { stop(); if (step > 0) render(step - 1, true); e.preventDefault(); }
  });

  // the panel may start hidden (zero size): re-fit the window once it shows or resizes
  if (window.ResizeObserver) {
    new ResizeObserver(function () { goView(targetView(step), true); }).observe(svg);
  } else {
    window.addEventListener('resize', function () { goView(targetView(step), true); });
  }

  render(0, false);
})();
