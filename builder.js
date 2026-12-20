// ===== Step-by-step build animations: board 1' (M2), the audio board (M3), the signal meter (M4) =====
// Each drawing is a layout map in build order. A part is [appears at step, disappears at step,
// delay in s, markup]. The step texts live in <ol id="m2Steps"> etc. in the page, so they also
// work as a plain list when JavaScript is off.
(function () {
  var GND = 470;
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

  // ---- extra helpers for M3 and M4 ----
  function gsym(x, y) {   // local ground symbol hanging from (x,y)
    return ln(x, y, x, y + 8) + ln(x - 11, y + 8, x + 11, y + 8) + ln(x - 7, y + 13, x + 7, y + 13) + ln(x - 3, y + 18, x + 3, y + 18);
  }
  function hop(x, y) { return pth('M' + (x - 8) + ' ' + y + ' a8 8 0 0 1 16 0'); }       // wire hops over another, at (x,y)
  function vhop(x, y) { return pth('M' + x + ' ' + (y - 8) + ' a8 8 0 0 1 0 16'); }
  function hcoil(y, xa, xb) {
    var n = 4, r = (xb - xa) / n / 2, d = 'M' + xa + ' ' + y;
    for (var i = 0; i < n; i++) d += ' a' + r + ' ' + r + ' 0 0 1 ' + (2 * r) + ' 0';
    return pth(d);
  }
  // op amp / comparator / LM386 triangle: left edge x, centre yc, width w, height h
  function tri(x, yc, w, h) {
    return pth('M' + x + ' ' + (yc - h / 2) + ' L' + x + ' ' + (yc + h / 2) + ' L' + (x + w) + ' ' + yc + ' Z');
  }
  // LED lying down, cathode (bar) on the left at xa, anode on the right at xb
  function dl(y, xa, xb) {
    return ln(xa, y, xa + 8, y) + ln(xa + 8, y - 11, xa + 8, y + 11, 'w band') +
      pth('M' + (xa + 8) + ' ' + y + ' L' + (xa + 28) + ' ' + (y - 11) + ' L' + (xa + 28) + ' ' + (y + 11) + ' Z') + ln(xa + 28, y, xb, y);
  }
  // LED standing up, anode at the top (ya), cathode at the bottom (yb)
  function dv(x, ya, yb) {
    var m = (ya + yb) / 2;
    return ln(x, ya, x, m - 11) + pth('M' + (x - 11) + ' ' + (m - 11) + ' L' + (x + 11) + ' ' + (m - 11) + ' L' + x + ' ' + (m + 11) + ' Z') +
      ln(x - 13, m + 11, x + 13, m + 11, 'w band') + ln(x, m + 11, x, yb);
  }
  function wiper(x, y) { return ln(x + 30, y, x + 12, y) + arrow(x + 10, y, -1, 0, 10); }
  function defM2() {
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
    return { board: board, parts: parts, W: 1560, H: 520 };
  }
  // =====================================================================
  //  M3: board 1' on a dot board (a plan) and the LM386 audio board (a schematic)
  // =====================================================================
  function defM3() {
    var board =
      '<defs><pattern id="m3dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="1.5" fill="#a98a4e"/></pattern></defs>' +
      '<rect class="board" x="8" y="8" width="1544" height="504" rx="16"/>';
    var P = [];
    var hdr = ['IN', 'OUT', 'LEVEL', 'V+', 'GND'], hy = [180, 222, 264, 306, 348];
    // ---- step 0: the two boards
    P.push([0, 99, 0.2,
      '<rect class="dotb" x="150" y="110" width="630" height="320" rx="10"/><rect class="dotfill" x="150" y="110" width="630" height="320" rx="10"/>' +
      tx(465, 98, 'BOARD 1′ · dot board, about 9 cm × 15 cm', 'middle', 'ts') +
      '']);
    P.push([0, 1, 0.5, tx(465, 276, 'board 1′ keeps its three AA cells', 'middle', 'ts')]);
    P.push([0, 99, 0.6,
      '<rect class="w dash" x="796" y="34" width="750" height="456" rx="10"/>' +
      tx(1171, 26, 'AUDIO BOARD · dot board, about 5 cm × 7 cm', 'middle', 'ts')]);
    P.push([0, 1, 1.0, tx(1171, 276, 'four AA cells, 6 V', 'middle', 'ts')]);
    // ---- step 1: plan board 1'
    var hd = '<rect class="w dash" x="153" y="160" width="76" height="204" rx="4"/>';
    hdr.forEach(function (n, i) { hd += ring(165, hy[i], 5) + tx(177, hy[i] + 5, n, 'start', 'ts'); });
    P.push([1, 99, 0, hd + tx(190, 152, 'header', 'middle', 'ts')]);
    P.push([1, 99, 0.5, ln(215, 130, 770, 130, 'rail vr') + ln(215, 410, 770, 410, 'rail gnd') +
      tx(500, 124, 'supply edge: V+, after the 1N5819 and the 220 Ω', 'middle', 'ts') + tx(500, 426, 'GND edge', 'middle', 'ts')]);
    P.push([1, 99, 1.0, ln(300, 186, 740, 186, 'w dim') + arrow(748, 186, 1, 0, 12) + tx(520, 178, 'the signal flows left to right, in a line', 'middle', 'ts')]);
    var zn = [[292, 'RF gain'], [392, 'Q1'], [612, 'Q2'], [708, 'detector']], zs = '';
    zn.forEach(function (z) { zs += '<rect class="w dash" x="' + z[0] + '" y="200" width="' + (z[0] === 708 ? 72 : 80) + '" height="130" rx="4"/>'; });
    P.push([1, 99, 1.5, zs]);
    P.push([1, 99, 2.0, ln(472, 345, 612, 345, 'w dim') + ln(472, 335, 472, 355, 'w dim') + ln(612, 335, 612, 355, 'w dim') +
      tx(542, 363, 'at least 10 holes', 'middle', 'ts')]);
    // ---- step 2: the parts, one block at a time
    function blk(x, lines) {
      var s = '';
      lines.forEach(function (l, i) { s += tx(x, 222 + i * 19, l, 'middle', i === 0 ? 't' : 'ts'); });
      return s;
    }
    P.push([2, 99, 0.0, blk(332, ['RF gain', '1 kΩ pot', '10 nF']) + tx(500, 150, '1N5819 · 220 Ω · 10 µF · 100 nF at the supply entry', 'middle', 'ts')]);
    P.push([2, 99, 0.9, blk(432, ['Q1', '2N3904', '2 kΩ', '100 kΩ'])]);
    P.push([2, 99, 1.8, blk(652, ['Q2', '2N3904', '2 kΩ', '100 kΩ', '10 nF in'])]);
    P.push([2, 99, 2.7, blk(744, ['detect', '1N4148', '15 kΩ', '3.3 nF', '1 µF'])]);
    P.push([2, 99, 3.5, pth('M720 330 L720 372 L274 372 L274 222 L238 222', 'w blue') + pth('M750 330 L750 388 L262 388 L262 264 L252 264', 'w blue') +
      tx(340, 368, 'OUT', 'middle', 'ts') + tx(340, 384, 'LEVEL', 'middle', 'ts')]);
    // ---- step 3: header wires, cells, M1's link
    P.push([3, 99, 0, ln(60, 180, 159, 180) + ln(60, 348, 159, 348) + ln(40, 180, 40, 348, 'w dash') + ln(40, 180, 60, 180) + ln(40, 348, 60, 348) +
      tx(52, 252, 'M1’s link', 'start', 'ts') + tx(52, 270, 'twisted,', 'start', 'ts') + tx(52, 288, 'to IN, GND', 'start', 'ts')]);
    P.push([3, 99, 0.7, ln(230, 96, 230, 130, 'w red') + dot(230, 130) + tx(218, 104, 'cells + (red lead)', 'end', 'ts') +
      ln(230, 410, 230, 458, 'w blue') + dot(230, 410) + tx(242, 466, 'cells − (black lead)', 'start', 'ts')]);

    // ---- audio board
    var AX = 1145, AY = 300;
    // step 4: socket, supply, the chip
    P.push([4, 99, 0, ln(812, 470, 1530, 470, 'rail gnd') + ln(1086, 50, 1300, 50, 'rail vr') + ring(1080, 50, 6) +
      tx(1080, 78, '6 V', 'middle', 't') + tx(1080, 96, 'four AA', 'middle', 'ts') + tx(1530, 486, 'GND = cells −, black lead', 'end', 'ts')]);
    P.push([4, 99, 0.6, tri(AX, AY, 110, 100) + tx(1180, 304, 'LM386', 'middle', 'ts') + tx(1153, 280, '−', 'start', 'ts') + tx(1153, 330, '+', 'start', 'ts') +
      tx(1136, 269, '2', 'end', 'ts') + tx(1136, 319, '3', 'end', 'ts') + tx(1262, 292, '5', 'start', 'ts') + tx(1258, 330, '4', 'start', 'ts') + tx(1233, 200, '6', 'start', 'ts')]);
    P.push([4, 99, 1.2, ln(1225, 50, 1225, 286) + dot(1225, 50) + ln(1250, 302, 1250, 470) + dot(1250, 470)]);
    P.push([4, 99, 1.8, dot(1225, 100) + ln(1225, 100, 1265, 100) + cv(1265, 100, 170, 135) + gsym(1265, 170) + tx(1279, 140, '0.1 µF', 'start', 'ts')]);
    // step 5: header, volume control, input filter
    var ah = '<rect class="w dash" x="812" y="114" width="80" height="184" rx="4"/>';
    var ay = [136, 172, 208, 244, 280];
    hdr.forEach(function (n, i) { ah += ring(812, ay[i], 5) + tx(824, (i === 1 ? ay[i] - 6 : ay[i] + 5), n, 'start', 'ts'); });
    P.push([5, 99, 0, ah + tx(852, 106, 'header', 'middle', 'ts') + ln(812, 280, 812, 470) + dot(812, 470)]);
    P.push([5, 99, 0.6, ln(817, 172, 965, 172) + dot(930, 172) + rv(965, 172, 420) + ln(965, 420, 965, 470) + dot(965, 470) + wiper(965, 300) +
      tx(980, 200, '10 kΩ', 'start', 'ts') + tx(980, 218, 'volume', 'start', 'ts')]);
    P.push([5, 99, 1.2, ln(995, 300, 1010, 300) + ln(1010, 300, 1010, 275) + rh(275, 1010, 1080) + ln(1080, 275, AX, 275) + dot(1100, 275) +
      tx(1045, 256, '10 kΩ', 'middle', 'ts')]);
    P.push([5, 99, 1.8, cv(1100, 275, 470, 372) + dot(1100, 470) + tx(1086, 368, '2.2 nF', 'end', 'ts')]);
    P.push([5, 99, 2.4, ln(AX, 325, 1125, 325) + dot(1125, 325) + cv(1125, 325, 470, 410) + dot(1125, 470) + tx(1139, 414, '0.1 µF', 'start', 'ts')]);
    // step 6: gain and bypass
    P.push([6, 99, 0, dot(1160, 257) + dot(1200, 275) + ln(1160, 257, 1160, 215) + ln(1200, 275, 1200, 215) + ch(215, 1160, 1200, 1180) +
      tx(1180, 196, '10 µF', 'middle', 'ts') + tx(1180, 178, 'gain 200', 'middle', 'ts') + tx(1150, 232, '+', 'end', 'ts') +
      tx(1150, 258, '1', 'end', 'ts') + tx(1210, 268, '8', 'start', 'ts')]);
    P.push([6, 99, 0.8, dot(1210, 320) + cv(1210, 320, 470, 395) + dot(1210, 470) + tx(1196, 372, '10 µF', 'end', 'ts') + tx(1218, 386, '+', 'start', 'ts')]);
    // step 7: the output
    P.push([7, 99, 0, ln(1255, 300, 1295, 300) + dot(1295, 300) + rh(300, 1295, 1385) + dot(1385, 300) + tx(1340, 326, '47 Ω', 'middle', 'ts')]);
    P.push([7, 99, 0.7, pth('M1295 300 L1295 252') + hcoil(252, 1295, 1385) + pth('M1385 252 L1385 300') + tx(1340, 234, 'RF choke 100 µH', 'middle', 'ts')]);
    P.push([7, 99, 1.4, cv(1385, 300, 470, 385) + dot(1385, 470) + tx(1371, 382, '47 nF', 'end', 'ts')]);
    P.push([7, 99, 2.1, ch(300, 1385, 1465, 1425) + tx(1425, 282, '220 µF', 'middle', 'ts') + tx(1411, 320, '+', 'end', 'ts')]);
    P.push([7, 99, 2.8, rv(1465, 300, 430) + ln(1465, 430, 1465, 470) + dot(1465, 470) + tx(1477, 380, 'speaker', 'start', 'ts') + tx(1477, 398, '8 Ω', 'start', 'ts')]);
    // step 8: checks, chip in
    P.push([8, 9, 0, '<rect class="w dash" x="1130" y="240" width="140" height="110" rx="6"/>' +
      tx(1345, 76, 'LM386 pressed into', 'start', 'ts') + tx(1345, 94, 'its socket: notch', 'start', 'ts') + tx(1345, 112, 'and dot at pin 1', 'start', 'ts') +
      tx(1345, 146, 'continuity first:', 'start', 'ts') + tx(1345, 164, 'pin 6 to pin 4,', 'start', 'ts') + tx(1345, 182, 'no beep', 'start', 'ts')]);
    P.push([8, 9, 0.6, tx(542, 240, 'continuity:', 'middle', 'ts') + tx(542, 258, 'V+ edge to', 'middle', 'ts') + tx(542, 276, 'GND edge,', 'middle', 'ts') + tx(542, 294, 'must not beep', 'middle', 'ts')]);
    // step 9: the audio board alone, from the test divider
    P.push([9, 10, 0, ring(850, 410, 20) + pth('M838 410 q6 -14 12 0 t12 0') + ln(850, 390, 850, 330) + rh(330, 850, 914) + ln(914, 330, 930, 330) + dot(930, 330) +
      ln(930, 330, 930, 172) + rv(930, 330, 430) + ln(930, 430, 930, 470) + dot(930, 470) + ln(850, 430, 850, 470) + dot(850, 470) +
      tx(882, 314, '10 kΩ', 'middle', 'ts') + tx(916, 385, '10 Ω', 'end', 'ts') + tx(850, 486, 'generator 1 V, 1 kHz', 'middle', 'ts')]);
    P.push([9, 10, 0.8, tx(1380, 440, 'read the speaker', 'middle', 'ts') + tx(1380, 456, 'on the scope', 'middle', 'ts')]);
    // step 10: join the boards
    P.push([10, 99, 0, pth('M165 222 L125 222 L125 62 L788 62 L788 172 L812 172', 'w jmp') + tx(456, 54, 'jumper: OUT to OUT', 'middle', 'ts')]);
    P.push([10, 99, 0.8, pth('M165 348 L125 348 L125 498 L788 498 L788 280 L812 280', 'w jmp') + tx(456, 514, 'jumper: GND to GND', 'middle', 'ts')]);
    P.push([10, 99, 1.4, tx(852, 322, 'IN, LEVEL, V+', 'middle', 'ts') + tx(852, 338, 'unconnected', 'middle', 'ts') +
      tx(600, 452, 'board 1′ at least 15 cm from the tank', 'middle', 'ts')]);
    return { board: board, parts: P, W: 1560, H: 520 };
  }
  // =====================================================================
  //  M4: the signal meter (schematic of Figure 3, then the three boards joined)
  // =====================================================================
  function defM4() {
    var board = '<rect class="board" x="8" y="8" width="1544" height="504" rx="16"/>';
    var P = [], E = 11;           // schematic parts disappear at step 11
    var T = [386, 330, 270, 210, 150];   // unused index 0; T[k] below
    var Tk = { 4: 150, 3: 210, 2: 270, 1: 330 };
    // step 0: zones
    P.push([0, E, 0.2, tx(180, 26, 'ZERO', 'middle', 'zone') + tx(520, 26, 'GAIN · LM358', 'middle', 'zone') + tx(1000, 26, 'LADDER', 'middle', 'zone') + tx(1330, 26, 'COMPARATORS · LM339', 'middle', 'zone')]);
    P.push([0, 1, 0.6, tx(780, 250, 'LEVEL → zero and gain → four comparators → four LEDs', 'middle', 't') + tx(780, 276, 'one board, a header at its edge, two chips in sockets', 'middle', 'ts')]);
    // step 1: rails, header, decoupling
    P.push([1, E, 0, ln(46, 50, 1540, 50, 'rail vr') + ln(46, 470, 1540, 470, 'rail gnd') + ring(40, 50, 6) + ring(40, 470, 6) +
      tx(40, 76, 'V+', 'middle', 't') + tx(40, 94, '6 V', 'middle', 'ts') + tx(40, 452, 'GND', 'middle', 'ts') + ring(418, 400, 6) + tx(418, 386, 'LEVEL', 'middle', 't')]);
    P.push([1, E, 0.7, dot(560, 50) + cv(560, 50, 100, 75) + gsym(560, 100) + tx(574, 80, '0.1 µF', 'start', 'ts') + tx(574, 116, 'LM358', 'start', 'ts')]);
    P.push([1, E, 1.2, dot(1180, 50) + cv(1180, 50, 100, 75) + gsym(1180, 100) + tx(1194, 80, '0.1 µF', 'start', 'ts') + tx(1194, 116, 'LM339', 'start', 'ts')]);
    // step 2: the zero
    P.push([2, E, 0, rv(90, 50, 150) + dot(90, 50) + dot(90, 150) + tx(104, 105, '1 kΩ', 'start', 'ts')]);
    P.push([2, E, 0.6, dv(90, 150, 470) + dot(90, 470) + tx(106, 296, 'red LED', 'start', 'ts') + tx(106, 313, 'reference', 'start', 'ts') + tx(106, 330, 'and power', 'start', 'ts') + tx(106, 347, 'light', 'start', 'ts')]);
    P.push([2, E, 1.2, ln(90, 150, 200, 150) + dot(200, 150) + rv(200, 150, 230) + tx(186, 195, '6.8 kΩ', 'end', 'ts')]);
    P.push([2, E, 1.8, rv(200, 230, 330) + wiper(200, 280) + ln(230, 280, 260, 280) + ln(260, 280, 260, 268) + tx(216, 306, '10 kΩ', 'start', 'ts') + tx(216, 322, 'zero', 'start', 'ts')]);
    P.push([2, E, 2.4, rv(200, 330, 430) + ln(200, 430, 200, 470) + dot(200, 470) + tx(186, 385, '15 kΩ', 'end', 'ts')]);
    // step 3: A1, the follower
    P.push([3, E, 0, ln(260, 268, 300, 268) + tri(300, 280, 70, 44) + tx(306, 272, '+', 'start', 'ts') + tx(306, 296, '−', 'start', 'ts') + tx(340, 284, 'A1', 'middle', 'ts')]);
    P.push([3, E, 0.7, ln(370, 280, 392, 280) + dot(392, 280) + pth('M392 280 L392 322 L282 322 L282 292 L300 292') + tx(392, 262, 'VZ', 'middle', 't')]);
    // step 4: smoothing
    P.push([4, E, 0, ln(424, 400, 440, 400) + rh(400, 440, 520) + ln(520, 400, 540, 400) + dot(540, 400) + tx(480, 382, '100 kΩ', 'middle', 'ts')]);
    P.push([4, E, 0.8, cv(540, 400, 470, 435) + dot(540, 470) + tx(556, 436, '1 µF', 'start', 'ts') + tx(480, 452, 'τ = 0.1 s', 'middle', 'ts') + ln(540, 400, 540, 304) + ln(540, 304, 560, 304)]);
    // step 5: A2, gain 11
    P.push([5, E, 0, ln(392, 280, 412, 280) + rh(280, 412, 490) + ln(490, 280, 520, 280) + dot(520, 280) + ln(520, 280, 560, 280) + tx(451, 262, '10 kΩ', 'middle', 'ts')]);
    P.push([5, E, 0.7, tri(560, 292, 70, 44) + tx(566, 284, '−', 'start', 'ts') + tx(566, 308, '+', 'start', 'ts') + tx(600, 296, 'A2', 'middle', 'ts') + ln(630, 292, 660, 292) + dot(660, 292) + tx(676, 286, 'vM', 'start', 't')]);
    P.push([5, E, 1.4, ln(660, 292, 660, 190) + dot(660, 190) + rh(190, 520, 660) + ln(520, 190, 520, 280) + tx(590, 172, '100 kΩ', 'middle', 'ts') +
      tx(676, 308, '= 11 LEVEL', 'start', 'ts') + tx(676, 324, '− 10 VZ', 'start', 'ts')]);
    // step 6: the ladder
    var lad = ln(1000, 50, 1000, 90) + dot(1000, 50) + rv(1000, 90, 150) + rv(1000, 150, 210) + rv(1000, 210, 270) + rv(1000, 270, 330) + rv(1000, 330, 390) + ln(1000, 390, 1000, 470) + dot(1000, 470);
    P.push([6, E, 0, lad + tx(986, 125, '68 kΩ', 'end', 'ts') + tx(986, 185, '39 kΩ', 'end', 'ts') + tx(986, 245, '22 kΩ', 'end', 'ts') + tx(986, 305, '10 kΩ', 'end', 'ts') + tx(986, 365, '10 kΩ', 'end', 'ts')]);
    var tp = '';
    [4, 3, 2, 1].forEach(function (k) { tp += dot(1000, Tk[k]) + ln(1000, Tk[k], 1050, Tk[k]) + tx(1016, Tk[k] - 6, 'T' + k, 'start', 'ts'); });
    P.push([6, E, 0.9, tp]);
    // step 7: comparators and the vM bus
    [4, 3, 2, 1].forEach(function (k, i) {
      var y = Tk[k], yc = y + 12;
      P.push([7, E, i * 0.5, ln(1050, y, 1092, y) + hop(1100, y) + ln(1108, y, 1180, y) + ln(1100, y + 24, 1180, y + 24) + dot(1100, y + 24) +
        tri(1180, yc, 70, 44) + tx(1186, yc - 4, '+', 'start', 'ts') + tx(1186, yc + 12, '−', 'start', 'ts') + tx(1226, yc + 4, 'C' + k, 'middle', 'ts')]);
    });
    P.push([7, E, 2.2, ln(660, 190, 660, 76) + ln(660, 76, 992, 76) + hop(1000, 76) + ln(1008, 76, 1100, 76) + ln(1100, 76, 1100, 354) + tx(830, 68, 'vM goes to all four − inputs', 'middle', 'ts')]);
    // step 8: LEDs and their resistors
    var vx = { 4: 1390, 3: 1420, 2: 1450, 1: 1480 };
    [4, 3, 2, 1].forEach(function (k, i) {
      var yc = Tk[k] + 12;
      P.push([8, E, i * 0.5, ln(1250, yc, 1262, yc) + dl(yc, 1262, 1300) + rh(yc, 1300, 1372) + ln(1372, yc, vx[k], yc) + ln(vx[k], yc, vx[k], 50) + dot(vx[k], 50) +
        tx(1286, yc - 16, 'LED' + k, 'middle', 'ts') + tx(1336, yc - 14, '1 kΩ', 'middle', 'ts')]);
    });
    // step 9: checks and chips in
    P.push([9, 10, 0, ln(64, 64, 64, 456, 'w dash') + arrow(64, 60, 0, -1, 10) + arrow(64, 460, 0, 1, 10) +
      '<text class="ts" transform="rotate(-90 56 260)" x="56" y="260" text-anchor="middle">continuity: V+ to GND, no beep</text>']);
    P.push([9, 10, 0.6, '<rect class="w dash" x="268" y="236" width="412" height="100" rx="6"/>' + tx(474, 228, 'LM358 pressed into its socket', 'middle', 'ts') + tx(474, 352, 'notch to pin 1', 'middle', 'ts')]);
    P.push([9, 10, 1.2, '<rect class="w dash" x="1168" y="128" width="96" height="250" rx="6"/>' + tx(1216, 396, 'LM339', 'middle', 'ts') + tx(1216, 412, 'notch to pin 1', 'middle', 'ts')]);
    // step 10: the stand-in for LEVEL, and setting the zero
    P.push([10, 11, 0, ln(236, 440, 244, 440) + dot(236, 440) + tx(228, 444, '6 V', 'end', 'ts') + rh(440, 244, 308) + rh(440, 308, 372) + ln(340, 400, 340, 431) + arrow(340, 432, 0, 1, 10) +
      rh(440, 372, 436) + ln(436, 440, 436, 470) + dot(436, 470) + ln(340, 400, 412, 400) + tx(276, 428, '39 kΩ', 'middle', 'ts') + tx(300, 492, 'stand-in for LEVEL: 39 kΩ, 10 kΩ pot, 10 kΩ', 'start', 'ts')]);
    P.push([10, 11, 0.8, ring(660, 292, 12, 'w tp') + tx(676, 352, 'set the zero: vM = 0.2 V (pin 7)', 'start', 'ts')]);
    // step 11: the three boards (Figure 4)
    var by = [160, 200, 240, 280, 320], nm = ['IN', 'OUT', 'LEVEL', 'V+', 'GND'];
    function box(x0, x1, title, sub, left) {
      var s = '<rect class="w" x="' + x0 + '" y="120" width="' + (x1 - x0) + '" height="240" rx="10"/>' + tx((x0 + x1) / 2, 148, title, 'middle', 't');
      s += tx((x0 + x1) / 2, 168 + 190, sub, 'middle', 'ts');
      nm.forEach(function (n, i) {
        s += ring(left ? x0 : x1, by[i], 5) + tx(left ? x0 + 14 : x1 - 14, by[i] + 5, n, left ? 'start' : 'end', 'ts');
      });
      return s;
    }
    P.push([11, 99, 0.0, box(40, 360, 'board 1′', 'its three cells', false)]);
    P.push([11, 99, 0.4, box(640, 960, 'audio board', 'its four cells', true)]);
    P.push([11, 99, 0.8, box(1240, 1540, 'signal meter', 'M4', true)]);
    P.push([11, 99, 1.4, ln(360, 200, 394, 200, 'w jmp') + hop(400, 200).replace('class="w"', 'class="w jmp"') + ln(406, 200, 640, 200, 'w jmp') + tx(520, 192, 'OUT', 'middle', 'ts')]);
    P.push([11, 99, 2.0, pth('M360 240 L400 240 L400 80 L1160 80 L1160 240 L1240 240', 'w jmp blue') + tx(780, 72, 'LEVEL', 'middle', 'ts')]);
    P.push([11, 99, 2.6, ln(360, 320, 602, 320, 'w jmp') + hop(610, 320).replace('class="w"', 'class="w jmp"') + ln(618, 320, 640, 320, 'w jmp') + dot(500, 320) +
      pth('M500 320 L500 420 L1200 420 L1200 320 L1240 320', 'w jmp') + tx(850, 436, 'GND', 'middle', 'ts')]);
    P.push([11, 99, 3.2, pth('M640 280 L610 280 L610 380 L1180 380 L1180 280 L1240 280', 'w jmp red') + tx(900, 372, 'V+', 'middle', 'ts') +
      tx(800, 402, 'V+ is linked to the audio board’s cells', 'middle', 'ts')]);
    P.push([11, 99, 3.8, ln(354, 274, 366, 286, 'w red') + ln(354, 286, 366, 274, 'w red') + tx(200, 386, 'board 1′’s V+ is never jumpered', 'middle', 'ts')]);
    return { board: board, parts: P, W: 1560, H: 520 };
  }

  // ---------- the drawing's own styles (so it renders even if style.css is stale) ----------
  function drawingCss(id) {
    var s = '#' + id + ' ';
    return '<style>' +
      s + '.board{fill:#efe1b4;stroke:#b8893a;stroke-width:3}' +
      s + '.dotb{fill:#e6d39b;stroke:#8a6c40;stroke-width:3}' +
      s + '.dotfill{fill:url(#m3dots);stroke:none}' +
      s + '.rail{stroke-width:6;stroke-linecap:round;opacity:.35}' +
      s + '.rail.vr{stroke:#a63a24}' + s + '.rail.gnd{stroke:#2d5a86}' +
      s + '.part{--ink:#3b2415;opacity:0;transition:opacity .6s ease}' +
      s + '.part.on{opacity:1}' +
      s + '.part.new{--ink:#a63a24;filter:drop-shadow(0 0 4px rgba(242,178,76,.95))}' +
      s + '.w{fill:none;stroke:var(--ink,#3b2415);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}' +
      s + '.w.bar,' + s + '.w.band{stroke-width:5}' +
      s + '.w.dim{stroke-width:2;stroke:#6b4d1a}' +
      s + '.w.dash{stroke-width:2.5;stroke-dasharray:7 6;stroke:#6b4d1a}' +
      s + '.w.tp{stroke:#a63a24;stroke-width:3}' +
      s + '.w.hot{stroke:#f2b24c;stroke-width:7;opacity:.75}' +
      s + '.w.red{stroke:#a63a24}' + s + '.w.blue{stroke:#2d5a86}' +
      s + '.w.jmp{stroke-width:5}' +
      s + '.f{fill:var(--ink,#3b2415);stroke:none}' +
      s + '.t{fill:var(--ink,#3b2415);font:700 17px "Courier Prime",monospace}' +
      s + '.ts{fill:var(--ink,#3b2415);font:700 14px "Courier Prime",monospace}' +
      s + '.zone{fill:#8a6c40;font:700 13px "Courier Prime",monospace;letter-spacing:.25em}' +
      '@media (prefers-reduced-motion:reduce){' + s + '.part{transition:none}}' +
      '</style>';
  }

  // ---------- one animation: key is the id prefix (m2, m3, m4) ----------
  function makeBuilder(key, def) {
    var svg = document.getElementById(key + 'Svg');
    var list = document.getElementById(key + 'Steps');
    if (!svg || !list) return;
    var W = def.W, H = def.H, parts = def.parts;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var html = drawingCss(key + 'Svg') + def.board;
    parts.forEach(function (p, i) { html += '<g class="part" data-i="' + i + '">' + p[3] + '</g>'; });
    svg.innerHTML = html;
    var groups = svg.querySelectorAll('.part');

    var steps = list.children, N = steps.length, step = 0, timer = null;
    var count = document.getElementById(key + 'Count');
    var title = document.getElementById(key + 'Title');
    var body = document.getElementById(key + 'Body');
    var btnPrev = document.getElementById(key + 'Prev');
    var btnNext = document.getElementById(key + 'Next');
    var btnPlay = document.getElementById(key + 'Play');
    var btnReset = document.getElementById(key + 'Reset');
    var dotsBox = document.getElementById(key + 'Dots');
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

    function stop() { if (timer) { clearInterval(timer); timer = null; } btnPlay.textContent = '▶ Play'; }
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
    document.getElementById(key + 'Builder').addEventListener('keydown', function (e) {
      if (e.target.tagName === 'BUTTON' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (e.key === 'ArrowRight') { stop(); if (step < N - 1) render(step + 1, true); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { stop(); if (step > 0) render(step - 1, true); e.preventDefault(); }
    });
    if (window.ResizeObserver) {
      new ResizeObserver(function () { goView(targetView(step), true); }).observe(svg);
    } else {
      window.addEventListener('resize', function () { goView(targetView(step), true); });
    }
    render(0, false);
  }

  makeBuilder('m2', defM2());
  makeBuilder('m3', defM3());
  makeBuilder('m4', defM4());
})();
