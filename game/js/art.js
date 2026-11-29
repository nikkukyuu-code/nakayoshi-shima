/* なかよし島 — original procedural art (canvas). No external images. */
(function () {
  'use strict';
  var NK = window.NK;
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function circ(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); if (col) { c.fillStyle = col; c.fill(); } }
  function ell(c, x, y, rx, ry, col, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, Math.PI * 2); if (col) { c.fillStyle = col; c.fill(); } }
  function shadow(c, x, y, s) { ell(c, x, y, s * 0.3, s * 0.1, 'rgba(0,0,0,.18)'); }
  function eyes(c, x, y, s, dir, gap) {
    if (dir === 'up') return;
    var dx = dir === 'left' ? -s * 0.05 : dir === 'right' ? s * 0.05 : 0, g = gap || s * 0.09;
    circ(c, x - g + dx, y, s * 0.035, '#2b2118'); circ(c, x + g + dx, y, s * 0.035, '#2b2118');
    circ(c, x - g + dx + s * 0.012, y - s * 0.012, s * 0.012, '#fff'); circ(c, x + g + dx + s * 0.012, y - s * 0.012, s * 0.012, '#fff');
  }
  function blush(c, x, y, s, dir) { if (dir === 'up') return; c.globalAlpha = 0.45; circ(c, x - s * 0.15, y + s * 0.05, s * 0.035, '#ff7b9c'); circ(c, x + s * 0.15, y + s * 0.05, s * 0.035, '#ff7b9c'); c.globalAlpha = 1; }

  // animal villager; (x,y) = feet center, s = tile px
  function animal(c, v, x, y, s, dir, phase, moving) {
    var sp = v.sp, col = v.col, col2 = v.col2, bob = moving ? Math.abs(Math.sin(phase * 8)) * s * 0.05 : 0;
    shadow(c, x, y, s);
    var lg = moving ? Math.sin(phase * 8) * s * 0.05 : 0;
    // legs
    c.fillStyle = sp === 'penguin' ? '#f2a33a' : col;
    rr(c, x - s * 0.15, y - s * 0.14 + lg, s * 0.11, s * 0.14, s * 0.04); c.fill();
    rr(c, x + s * 0.04, y - s * 0.14 - lg, s * 0.11, s * 0.14, s * 0.04); c.fill();
    var by = y - s * 0.3 - bob;
    ell(c, x, by, s * 0.22, s * 0.2, col);
    if (dir !== 'up') ell(c, x, by + s * 0.03, s * 0.13, s * 0.13, col2);
    var hy = by - s * 0.3;
    // ears (behind head)
    c.fillStyle = col;
    if (sp === 'rabbit') { ell(c, x - s * 0.1, hy - s * 0.28, s * 0.06, s * 0.17, col, -0.15); ell(c, x + s * 0.1, hy - s * 0.28, s * 0.06, s * 0.17, col, 0.15); ell(c, x - s * 0.1, hy - s * 0.28, s * 0.03, s * 0.12, '#ffb3c8', -0.15); ell(c, x + s * 0.1, hy - s * 0.28, s * 0.03, s * 0.12, '#ffb3c8', 0.15); }
    if (sp === 'bear') { circ(c, x - s * 0.19, hy - s * 0.17, s * 0.08, col); circ(c, x + s * 0.19, hy - s * 0.17, s * 0.08, col); circ(c, x - s * 0.19, hy - s * 0.17, s * 0.04, col2); circ(c, x + s * 0.19, hy - s * 0.17, s * 0.04, col2); }
    if (sp === 'cat' || sp === 'hedgehog') { [-1, 1].forEach(function (k) { c.beginPath(); c.moveTo(x + k * s * 0.24, hy - s * 0.05); c.lineTo(x + k * s * 0.2, hy - s * 0.3); c.lineTo(x + k * s * 0.06, hy - s * 0.2); c.closePath(); c.fillStyle = col; c.fill(); }); }
    if (sp === 'pig') { [-1, 1].forEach(function (k) { c.beginPath(); c.moveTo(x + k * s * 0.22, hy - s * 0.1); c.lineTo(x + k * s * 0.22, hy - s * 0.28); c.lineTo(x + k * s * 0.06, hy - s * 0.2); c.closePath(); c.fillStyle = col; c.fill(); }); }
    if (sp === 'hedgehog') { c.fillStyle = '#6b4a2f'; for (var i = 0; i < 9; i++) { var a = Math.PI * (0.85 + i * 0.16); c.beginPath(); c.moveTo(x + Math.cos(a) * s * 0.2, hy + Math.sin(a) * s * 0.2); c.lineTo(x + Math.cos(a) * s * 0.36, hy + Math.sin(a) * s * 0.36); c.lineTo(x + Math.cos(a + 0.18) * s * 0.2, hy + Math.sin(a + 0.18) * s * 0.2); c.fill(); } }
    ell(c, x, hy, s * 0.25, s * 0.23, col);
    if (sp === 'penguin' && dir !== 'up') ell(c, x, hy + s * 0.03, s * 0.18, s * 0.16, col2);
    if (sp === 'hedgehog' && dir !== 'up') ell(c, x, hy + s * 0.04, s * 0.17, s * 0.15, col2);
    if (dir === 'up') { if (sp === 'dog') { ell(c, x - s * 0.22, hy, s * 0.07, s * 0.14, '#9a6a2a'); ell(c, x + s * 0.22, hy, s * 0.07, s * 0.14, '#9a6a2a'); } return; }
    if (sp === 'dog') { ell(c, x - s * 0.24, hy + s * 0.02, s * 0.07, s * 0.14, '#9a6a2a', 0.2); ell(c, x + s * 0.24, hy + s * 0.02, s * 0.07, s * 0.14, '#9a6a2a', -0.2); }
    var fx = dir === 'left' ? -s * 0.06 : dir === 'right' ? s * 0.06 : 0;
    eyes(c, x + fx, hy - s * 0.02, s, dir);
    blush(c, x + fx, hy, s, dir);
    if (sp === 'penguin') { c.beginPath(); c.moveTo(x + fx - s * 0.05, hy + s * 0.05); c.lineTo(x + fx + s * 0.05, hy + s * 0.05); c.lineTo(x + fx, hy + s * 0.11); c.closePath(); c.fillStyle = '#f2a33a'; c.fill(); }
    else if (sp === 'pig') { ell(c, x + fx, hy + s * 0.07, s * 0.07, s * 0.05, '#e48aa0'); circ(c, x + fx - s * 0.025, hy + s * 0.07, s * 0.012, '#8a3b50'); circ(c, x + fx + s * 0.025, hy + s * 0.07, s * 0.012, '#8a3b50'); }
    else { if (sp === 'bear' || sp === 'dog' || sp === 'hedgehog') ell(c, x + fx, hy + s * 0.07, s * 0.08, s * 0.06, col2); circ(c, x + fx, hy + s * 0.05, s * 0.025, '#3b2a20'); }
    if (sp === 'cat') { c.strokeStyle = 'rgba(60,40,30,.6)'; c.lineWidth = Math.max(1, s * 0.012); [-1, 1].forEach(function (k) { c.beginPath(); c.moveTo(x + fx + k * s * 0.08, hy + s * 0.06); c.lineTo(x + fx + k * s * 0.2, hy + s * 0.04); c.stroke(); }); }
  }

  // player; wear = {shirt, hat}; tool id or ''
  function player(c, x, y, s, wear, dir, phase, moving, tool, swing) {
    var sh = NK.ITEM[wear && wear.shirt] || NK.ITEM.shirt_yellow, hat = wear && wear.hat ? NK.ITEM[wear.hat] : null;
    var bob = moving ? Math.abs(Math.sin(phase * 9)) * s * 0.05 : 0, lg = moving ? Math.sin(phase * 9) * s * 0.06 : 0;
    shadow(c, x, y, s);
    c.fillStyle = '#4a5a8a';
    rr(c, x - s * 0.13, y - s * 0.17 + lg, s * 0.1, s * 0.17, s * 0.04); c.fill();
    rr(c, x + s * 0.03, y - s * 0.17 - lg, s * 0.1, s * 0.17, s * 0.04); c.fill();
    var by = y - s * 0.32 - bob;
    c.fillStyle = sh.col; rr(c, x - s * 0.18, by - s * 0.14, s * 0.36, s * 0.3, s * 0.1); c.fill();
    if (sh.col2) { c.fillStyle = sh.col2; for (var i = 0; i < 3; i++) c.fillRect(x - s * 0.17, by - s * 0.08 + i * s * 0.08, s * 0.34, s * 0.035); }
    // tool
    if (tool) {
      var side = dir === 'left' ? -1 : 1, hx = x + side * s * 0.2, hy2 = by;
      c.save(); c.translate(hx, hy2); var ang = (dir === 'up' ? -0.3 : -0.9) + (swing || 0); c.rotate(side * ang);
      if (tool.indexOf('rod') === 0) { c.strokeStyle = tool === 'rod2' ? '#c0392b' : '#8b5a2b'; c.lineWidth = Math.max(1.5, s * 0.04); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * 0.6); c.stroke(); }
      else { c.strokeStyle = '#8b5a2b'; c.lineWidth = Math.max(1.5, s * 0.04); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * 0.45); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = Math.max(1, s * 0.02); var nr = tool === 'net2' ? 0.17 : 0.13; ell(c, 0, -s * (0.45 + nr), s * nr, s * nr); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); }
      c.restore();
    }
    var hy = by - s * 0.33;
    circ(c, x, hy, s * 0.23, '#ffd9b8');
    c.fillStyle = '#5a3a24';
    if (dir === 'up') circ(c, x, hy - s * 0.01, s * 0.23, '#5a3a24');
    else { c.beginPath(); c.arc(x, hy - s * 0.02, s * 0.235, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.fill(); }
    if (dir !== 'up') { var fx = dir === 'left' ? -s * 0.06 : dir === 'right' ? s * 0.06 : 0; eyes(c, x + fx, hy + s * 0.02, s, dir, s * 0.08); blush(c, x + fx, hy + s * 0.02, s, dir); }
    if (hat) {
      if (hat.id === 'hat_straw') { ell(c, x, hy - s * 0.12, s * 0.34, s * 0.09, hat.col); ell(c, x, hy - s * 0.2, s * 0.17, s * 0.12, hat.col); c.fillStyle = '#c0392b'; c.fillRect(x - s * 0.17, hy - s * 0.17, s * 0.34, s * 0.04); }
      else { c.beginPath(); c.arc(x, hy - s * 0.06, s * 0.24, Math.PI, 0); c.fillStyle = hat.col; c.fill(); circ(c, x, hy - s * 0.32, s * 0.06, '#fff'); }
    }
  }

  function tree(c, x, y, s, fruit, n, shake, night) {
    var sx = shake ? Math.sin(shake * 40) * s * 0.06 : 0;
    shadow(c, x, y, s * 1.4);
    c.fillStyle = '#8b5a2b'; rr(c, x - s * 0.1, y - s * 0.55, s * 0.2, s * 0.55, s * 0.05); c.fill();
    var cy = y - s * 0.95, g1 = night ? '#2f6b45' : '#4caf50', g2 = night ? '#3d7f55' : '#66c26a';
    circ(c, x + sx, cy, s * 0.5, g1); circ(c, x - s * 0.25 + sx, cy + s * 0.1, s * 0.32, g1); circ(c, x + s * 0.25 + sx, cy + s * 0.1, s * 0.32, g1);
    circ(c, x - s * 0.12 + sx, cy - s * 0.15, s * 0.25, g2);
    if (fruit && n > 0) { var spots = [[-0.25, 0.05], [0.22, -0.05], [0, 0.22], [-0.05, -0.25], [0.28, 0.2]]; for (var i = 0; i < Math.min(n, 5); i++) { circ(c, x + spots[i][0] * s + sx, cy + spots[i][1] * s, s * 0.09, fruit.col); circ(c, x + spots[i][0] * s + sx - s * 0.03, cy + spots[i][1] * s - s * 0.03, s * 0.025, 'rgba(255,255,255,.6)'); } }
  }
  function rock(c, x, y, s) { shadow(c, x, y, s); ell(c, x, y - s * 0.2, s * 0.36, s * 0.26, '#9aa0a6'); ell(c, x - s * 0.08, y - s * 0.28, s * 0.14, s * 0.08, '#b9bec3'); }
  function flower(c, x, y, s, col) { for (var i = 0; i < 5; i++) { var a = i * Math.PI * 2 / 5; circ(c, x + Math.cos(a) * s * 0.06, y + Math.sin(a) * s * 0.06, s * 0.05, col); } circ(c, x, y, s * 0.04, '#ffe066'); }

  // building: px rect = footprint (x,y,w,h) on ground; draws walls + roof above
  function building(c, x, y, w, h, wall, roof, night, kind) {
    var wh = h * 0.95, top = y + h - wh;
    c.fillStyle = 'rgba(0,0,0,.15)'; rr(c, x - 2, y + h - 6, w + 4, 10, 5); c.fill();
    if (kind !== 'tent') { c.fillStyle = wall; rr(c, x, top, w, wh, 6); c.fill(); }
    if (kind === 'tent') {
      c.fillStyle = roof; c.beginPath(); c.moveTo(x - w * 0.05, y + h); c.lineTo(x + w / 2, y - h * 0.55); c.lineTo(x + w * 1.05, y + h); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.moveTo(x + w / 2, y - h * 0.55); c.lineTo(x + w * 0.62, y + h); c.lineTo(x + w * 0.5, y + h); c.closePath(); c.fill();
      c.fillStyle = night ? '#ffd27a' : '#5a3a24'; c.beginPath(); c.moveTo(x + w * 0.38, y + h); c.lineTo(x + w / 2, y + h * 0.35); c.lineTo(x + w * 0.62, y + h); c.closePath(); c.fill();
      return;
    }
    // roof
    c.fillStyle = roof; c.beginPath(); c.moveTo(x - w * 0.08, top + h * 0.05); c.lineTo(x + w * 0.15, top - h * 0.55); c.lineTo(x + w * 0.85, top - h * 0.55); c.lineTo(x + w * 1.08, top + h * 0.05); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x + w * 0.15, top - h * 0.55, w * 0.7, h * 0.08);
    if (kind === 'shop') { for (var i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : '#3fa34d'; c.fillRect(x + i * w / 6, top + h * 0.05, w / 6 + 0.5, h * 0.16); } circ(c, x + w / 2, top - h * 0.22, h * 0.17, '#ffd34d'); c.fillStyle = '#b8860b'; c.font = 'bold ' + Math.round(h * 0.2) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('C', x + w / 2, top - h * 0.21); }
    // door
    var dw = Math.min(w * 0.26, h * 0.42), dh = wh * 0.5;
    c.fillStyle = '#7a4a2a'; rr(c, x + w / 2 - dw / 2, y + h - dh, dw, dh, dw * 0.3); c.fill();
    circ(c, x + w / 2 + dw * 0.25, y + h - dh * 0.45, Math.max(1, dw * 0.07), '#ffd34d');
    // windows
    var ww = Math.min(w * 0.18, h * 0.28), wy = top + wh * (kind === 'shop' ? 0.36 : 0.25);
    [x + w * 0.2 - ww / 2, x + w * 0.8 - ww / 2].forEach(function (wx) { c.fillStyle = night ? '#ffe08a' : '#bfe6ff'; rr(c, wx, wy, ww, ww, 3); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); });
  }

  // ---- item icons (cached data URLs) ----
  var cache = {};
  function fishShape(c, f, S) {
    var L = S * (0.42 + f.len * 0.3), cx = S / 2, cy = S / 2;
    if (f.id === 'tako') { ell(c, cx, cy - S * 0.12, S * 0.22, S * 0.2, f.col); for (var i = 0; i < 6; i++) { c.strokeStyle = f.col; c.lineWidth = S * 0.06; c.lineCap = 'round'; c.beginPath(); var x0 = cx - S * 0.18 + i * S * 0.072; c.moveTo(x0, cy); c.quadraticCurveTo(x0 + (i % 2 ? 6 : -6) * S / 64, cy + S * 0.18, x0 + (i - 2.5) * S * 0.03, cy + S * 0.3); c.stroke(); } circ(c, cx - S * 0.07, cy - S * 0.12, S * 0.035, '#222'); circ(c, cx + S * 0.07, cy - S * 0.12, S * 0.035, '#222'); return; }
    if (f.id === 'fugu') { c.fillStyle = '#c9a94a'; for (var k = 0; k < 14; k++) { var a = k / 14 * Math.PI * 2; c.beginPath(); c.moveTo(cx + Math.cos(a) * S * 0.24, cy + Math.sin(a) * S * 0.24); c.lineTo(cx + Math.cos(a + 0.1) * S * 0.31, cy + Math.sin(a + 0.1) * S * 0.31); c.lineTo(cx + Math.cos(a + 0.22) * S * 0.24, cy + Math.sin(a + 0.22) * S * 0.24); c.fill(); } circ(c, cx, cy, S * 0.25, f.col); ell(c, cx, cy + S * 0.08, S * 0.18, S * 0.12, '#fff7d6'); circ(c, cx + S * 0.1, cy - S * 0.06, S * 0.04, '#222'); return; }
    if (f.id === 'ryugu') { c.fillStyle = '#e74c3c'; c.beginPath(); c.moveTo(S * 0.08, cy - S * 0.06); for (var j = 0; j <= 10; j++) c.lineTo(S * 0.08 + j * S * 0.084, cy - S * 0.09 - (j % 2) * S * 0.05); c.lineTo(S * 0.92, cy); c.fill(); ell(c, cx, cy, S * 0.44, S * 0.07, f.col); circ(c, S * 0.84, cy - S * 0.01, S * 0.025, '#222'); return; }
    var h = f.id === 'karei' ? L * 0.5 : f.id === 'tai' ? L * 0.42 : L * 0.3;
    c.fillStyle = f.col; c.beginPath(); c.moveTo(cx - L / 2 + S * 0.02, cy); c.lineTo(cx - L / 2 - S * 0.12, cy - h * 0.55); c.lineTo(cx - L / 2 - S * 0.12, cy + h * 0.55); c.closePath(); c.fill();
    ell(c, cx, cy, L / 2, h / 2, f.col);
    ell(c, cx + L * 0.05, cy + h * 0.15, L * 0.35, h * 0.2, 'rgba(255,255,255,.35)');
    if (f.id === 'katsuo') { c.strokeStyle = 'rgba(40,40,80,.5)'; c.lineWidth = S * 0.02; for (var q = 0; q < 3; q++) { c.beginPath(); c.moveTo(cx - L * 0.2 + q * L * 0.12, cy + h * 0.05); c.lineTo(cx - L * 0.1 + q * L * 0.12, cy + h * 0.4); c.stroke(); } }
    circ(c, cx + L * 0.3, cy - h * 0.1, S * 0.035, '#fff'); circ(c, cx + L * 0.31, cy - h * 0.1, S * 0.02, '#222');
  }
  function bugShape(c, b, S) {
    var cx = S / 2, cy = S / 2, id = b.id;
    if (id === 'monshiro' || id === 'ageha') {
      var wc = b.col; [-1, 1].forEach(function (k) { ell(c, cx + k * S * 0.16, cy - S * 0.1, S * 0.16, S * 0.14, wc, k * 0.4); ell(c, cx + k * S * 0.13, cy + S * 0.12, S * 0.11, S * 0.1, wc, -k * 0.3); });
      if (id === 'ageha') { c.fillStyle = '#222'; [-1, 1].forEach(function (k) { ell(c, cx + k * S * 0.2, cy - S * 0.13, S * 0.05, S * 0.08, '#222', k * 0.4); ell(c, cx + k * S * 0.1, cy - S * 0.05, S * 0.04, S * 0.04, '#222'); }); }
      else { circ(c, cx - S * 0.2, cy - S * 0.14, S * 0.03, '#555'); circ(c, cx + S * 0.2, cy - S * 0.14, S * 0.03, '#555'); }
      ell(c, cx, cy, S * 0.035, S * 0.18, '#3a3a3a'); return;
    }
    if (id === 'tonbo' || id === 'hotaru') {
      if (id === 'hotaru') { c.fillStyle = 'rgba(230,255,120,.45)'; circ(c, cx, cy + S * 0.15, S * 0.2); c.fill(); }
      c.fillStyle = 'rgba(200,230,255,.8)'; [-1, 1].forEach(function (k) { ell(c, cx + k * S * 0.2, cy - S * 0.08, S * 0.2, S * 0.06, 'rgba(210,235,255,.85)', k * 0.15); if (id === 'tonbo') ell(c, cx + k * S * 0.18, cy + S * 0.04, S * 0.18, S * 0.05, 'rgba(210,235,255,.85)', -k * 0.15); });
      if (id === 'tonbo') { ell(c, cx, cy + S * 0.12, S * 0.03, S * 0.26, b.col); circ(c, cx, cy - S * 0.18, S * 0.07, b.col); }
      else { ell(c, cx, cy, S * 0.07, S * 0.16, '#3a3a2a'); ell(c, cx, cy + S * 0.13, S * 0.06, S * 0.06, b.col); circ(c, cx, cy - S * 0.16, S * 0.05, '#e05a3a'); }
      return;
    }
    // beetles & others: legs
    c.strokeStyle = '#2b2118'; c.lineWidth = S * 0.025;
    for (var i = -1; i <= 1; i++) [-1, 1].forEach(function (k) { c.beginPath(); c.moveTo(cx, cy + i * S * 0.08); c.lineTo(cx + k * S * 0.25, cy + i * S * 0.12 + S * 0.03); c.stroke(); });
    if (id === 'tentou') { circ(c, cx, cy + S * 0.02, S * 0.22, b.col); circ(c, cx, cy - S * 0.2, S * 0.09, '#222'); c.fillStyle = '#222'; c.fillRect(cx - S * 0.01, cy - S * 0.18, S * 0.02, S * 0.42); [[-0.1, -0.05], [0.1, -0.05], [-0.12, 0.1], [0.12, 0.1]].forEach(function (p) { circ(c, cx + p[0] * S, cy + p[1] * S, S * 0.045, '#222'); }); return; }
    if (id === 'mitsubachi') { ell(c, cx, cy + S * 0.05, S * 0.15, S * 0.2, b.col); c.fillStyle = '#2b2118'; c.fillRect(cx - S * 0.15, cy, S * 0.3, S * 0.05); c.fillRect(cx - S * 0.13, cy + S * 0.11, S * 0.26, S * 0.05); circ(c, cx, cy - S * 0.2, S * 0.08, '#2b2118'); ell(c, cx - S * 0.15, cy - S * 0.12, S * 0.12, S * 0.07, 'rgba(220,240,255,.85)', 0.5); ell(c, cx + S * 0.15, cy - S * 0.12, S * 0.12, S * 0.07, 'rgba(220,240,255,.85)', -0.5); return; }
    if (id === 'semi') { ell(c, cx, cy, S * 0.14, S * 0.24, b.col); ell(c, cx - S * 0.1, cy + S * 0.05, S * 0.1, S * 0.26, 'rgba(220,240,255,.7)', 0.12); ell(c, cx + S * 0.1, cy + S * 0.05, S * 0.1, S * 0.26, 'rgba(220,240,255,.7)', -0.12); circ(c, cx - S * 0.09, cy - S * 0.2, S * 0.04, '#222'); circ(c, cx + S * 0.09, cy - S * 0.2, S * 0.04, '#222'); return; }
    if (id === 'suzumushi') { ell(c, cx, cy + S * 0.04, S * 0.13, S * 0.22, b.col); c.strokeStyle = '#3d3a2a'; c.lineWidth = S * 0.015; c.beginPath(); c.moveTo(cx - S * 0.03, cy - S * 0.18); c.quadraticCurveTo(cx - S * 0.2, cy - S * 0.4, cx - S * 0.35, cy - S * 0.38); c.moveTo(cx + S * 0.03, cy - S * 0.18); c.quadraticCurveTo(cx + S * 0.2, cy - S * 0.4, cx + S * 0.35, cy - S * 0.38); c.stroke(); return; }
    // kabuto / kuwagata
    ell(c, cx, cy + S * 0.08, S * 0.18, S * 0.22, b.col); c.fillStyle = 'rgba(255,255,255,.18)'; ell(c, cx - S * 0.06, cy + S * 0.02, S * 0.05, S * 0.12, 'rgba(255,255,255,.18)');
    circ(c, cx, cy - S * 0.15, S * 0.11, b.col);
    c.strokeStyle = b.col; c.lineWidth = S * 0.05; c.lineCap = 'round'; c.beginPath();
    if (id === 'kabuto') { c.moveTo(cx, cy - S * 0.2); c.quadraticCurveTo(cx + S * 0.02, cy - S * 0.38, cx + S * 0.1, cy - S * 0.42); }
    else { c.moveTo(cx - S * 0.06, cy - S * 0.22); c.quadraticCurveTo(cx - S * 0.2, cy - S * 0.36, cx - S * 0.05, cy - S * 0.42); c.moveTo(cx + S * 0.06, cy - S * 0.22); c.quadraticCurveTo(cx + S * 0.2, cy - S * 0.36, cx + S * 0.05, cy - S * 0.42); }
    c.stroke();
  }
  function furniShape(c, id, S) {
    var cx = S / 2, cy = S / 2, W = '#b07a4f', D = '#7a4f2f';
    switch (id) {
      case 'isu': c.fillStyle = D; c.fillRect(cx - S * 0.18, cy - S * 0.3, S * 0.06, S * 0.55); c.fillRect(cx + S * 0.12, cy - S * 0.3, S * 0.06, S * 0.55); c.fillStyle = W; rr(c, cx - S * 0.2, cy - S * 0.3, S * 0.4, S * 0.18, 4); c.fill(); rr(c, cx - S * 0.22, cy + S * 0.02, S * 0.44, S * 0.1, 3); c.fill(); c.fillStyle = D; c.fillRect(cx - S * 0.2, cy + S * 0.1, S * 0.05, S * 0.18); c.fillRect(cx + S * 0.15, cy + S * 0.1, S * 0.05, S * 0.18); break;
      case 'table': c.fillStyle = D; c.fillRect(cx - S * 0.04, cy - S * 0.02, S * 0.08, S * 0.28); ell(c, cx, cy + S * 0.28, S * 0.16, S * 0.04, D); ell(c, cx, cy - S * 0.06, S * 0.36, S * 0.13, W); ell(c, cx, cy - S * 0.09, S * 0.33, S * 0.1, '#c8945f'); break;
      case 'rug': ell(c, cx, cy + S * 0.05, S * 0.42, S * 0.28, '#e07a8f'); ell(c, cx, cy + S * 0.05, S * 0.3, S * 0.19, '#f7d0d8'); ell(c, cx, cy + S * 0.05, S * 0.16, S * 0.1, '#e07a8f'); break;
      case 'plant': c.fillStyle = '#c0673a'; c.beginPath(); c.moveTo(cx - S * 0.17, cy + S * 0.05); c.lineTo(cx + S * 0.17, cy + S * 0.05); c.lineTo(cx + S * 0.12, cy + S * 0.36); c.lineTo(cx - S * 0.12, cy + S * 0.36); c.fill(); [[-0.12, -0.08, -0.5], [0.12, -0.1, 0.5], [0, -0.22, 0], [-0.18, -0.25, -0.8], [0.18, -0.26, 0.8]].forEach(function (p) { ell(c, cx + p[0] * S, cy + p[1] * S, S * 0.07, S * 0.17, '#4caf50', p[2]); }); break;
      case 'lamp': c.fillStyle = 'rgba(255,230,140,.45)'; circ(c, cx, cy - S * 0.15, S * 0.3); c.fill(); c.fillStyle = D; c.fillRect(cx - S * 0.025, cy - S * 0.05, S * 0.05, S * 0.34); ell(c, cx, cy + S * 0.3, S * 0.14, S * 0.05, D); c.fillStyle = '#ffe08a'; c.beginPath(); c.moveTo(cx - S * 0.12, cy - S * 0.33); c.lineTo(cx + S * 0.12, cy - S * 0.33); c.lineTo(cx + S * 0.2, cy - S * 0.05); c.lineTo(cx - S * 0.2, cy - S * 0.05); c.fill(); break;
      case 'tansu': c.fillStyle = W; rr(c, cx - S * 0.3, cy - S * 0.34, S * 0.6, S * 0.66, 5); c.fill(); c.fillStyle = '#c8945f'; for (var i = 0; i < 3; i++) { rr(c, cx - S * 0.26, cy - S * 0.3 + i * S * 0.21, S * 0.52, S * 0.17, 3); c.fill(); circ(c, cx, cy - S * 0.215 + i * S * 0.21, S * 0.025, D); c.fillStyle = '#c8945f'; } break;
      case 'hondana': c.fillStyle = D; rr(c, cx - S * 0.3, cy - S * 0.36, S * 0.6, S * 0.7, 4); c.fill(); var cols = ['#e74c3c', '#3498db', '#f1c40f', '#2ecc71', '#9b59b6', '#e67e22']; for (var r = 0; r < 3; r++) { c.fillStyle = '#5a3a24'; c.fillRect(cx - S * 0.26, cy - S * 0.32 + r * S * 0.22, S * 0.52, S * 0.18); for (var b = 0; b < 6; b++) { c.fillStyle = cols[(b + r) % 6]; c.fillRect(cx - S * 0.25 + b * S * 0.085, cy - S * 0.3 + r * S * 0.22 + (b % 2) * 2, S * 0.07, S * 0.16 - (b % 2) * 2); } } break;
      case 'bed': c.fillStyle = W; rr(c, cx - S * 0.3, cy - S * 0.38, S * 0.6, S * 0.74, 6); c.fill(); c.fillStyle = '#fff'; rr(c, cx - S * 0.25, cy - S * 0.33, S * 0.5, S * 0.18, 5); c.fill(); c.fillStyle = '#7fb3e6'; rr(c, cx - S * 0.27, cy - S * 0.1, S * 0.54, S * 0.42, 5); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(cx - S * 0.27, cy - S * 0.02, S * 0.54, S * 0.04); break;
      case 'clock': c.fillStyle = D; rr(c, cx - S * 0.13, cy - S * 0.4, S * 0.26, S * 0.78, 5); c.fill(); circ(c, cx, cy - S * 0.24, S * 0.1, '#fff8e6'); c.strokeStyle = '#333'; c.lineWidth = S * 0.02; c.beginPath(); c.moveTo(cx, cy - S * 0.24); c.lineTo(cx, cy - S * 0.31); c.moveTo(cx, cy - S * 0.24); c.lineTo(cx + S * 0.05, cy - S * 0.22); c.stroke(); circ(c, cx, cy + S * 0.12, S * 0.06, '#ffd34d'); c.beginPath(); c.moveTo(cx, cy - S * 0.08); c.lineTo(cx, cy + S * 0.08); c.stroke(); break;
      case 'tv': c.fillStyle = '#444'; rr(c, cx - S * 0.32, cy - S * 0.28, S * 0.64, S * 0.46, 6); c.fill(); c.fillStyle = '#6ec6ff'; rr(c, cx - S * 0.27, cy - S * 0.23, S * 0.54, S * 0.36, 4); c.fill(); c.fillStyle = '#9be37a'; c.fillRect(cx - S * 0.27, cy + S * 0.02, S * 0.54, S * 0.11); circ(c, cx + S * 0.12, cy - S * 0.12, S * 0.05, '#fff59d'); c.fillStyle = '#444'; c.fillRect(cx - S * 0.12, cy + S * 0.18, S * 0.24, S * 0.06); break;
      case 'suiso': c.fillStyle = D; c.fillRect(cx - S * 0.34, cy + S * 0.16, S * 0.68, S * 0.16); c.fillStyle = 'rgba(120,200,255,.85)'; rr(c, cx - S * 0.32, cy - S * 0.26, S * 0.64, S * 0.44, 4); c.fill(); c.strokeStyle = '#dff3ff'; c.lineWidth = 2; c.stroke(); ell(c, cx - S * 0.08, cy - S * 0.04, S * 0.08, S * 0.04, '#ff8a3d'); ell(c, cx + S * 0.14, cy + S * 0.06, S * 0.06, S * 0.03, '#ffd34d'); c.fillStyle = '#4caf50'; c.fillRect(cx + S * 0.22, cy - S * 0.05, S * 0.03, S * 0.22); break;
      case 'piano': c.fillStyle = '#222'; rr(c, cx - S * 0.36, cy - S * 0.32, S * 0.72, S * 0.5, 6); c.fill(); c.fillStyle = '#fff'; c.fillRect(cx - S * 0.32, cy, S * 0.64, S * 0.12); c.fillStyle = '#222'; for (var k = 0; k < 7; k++) if (k % 7 !== 2) c.fillRect(cx - S * 0.28 + k * S * 0.09, cy, S * 0.04, S * 0.07); c.fillRect(cx - S * 0.32, cy + S * 0.18, S * 0.05, S * 0.16); c.fillRect(cx + S * 0.27, cy + S * 0.18, S * 0.05, S * 0.16); break;
    }
  }
  function clothShape(c, it, S) {
    var cx = S / 2, cy = S / 2;
    if (it.slot === 'hat') { if (it.id === 'hat_straw') { ell(c, cx, cy + S * 0.08, S * 0.38, S * 0.12, it.col); ell(c, cx, cy - S * 0.02, S * 0.2, S * 0.16, it.col); c.fillStyle = '#c0392b'; c.fillRect(cx - S * 0.2, cy + S * 0.0, S * 0.4, S * 0.05); } else { c.beginPath(); c.arc(cx, cy + S * 0.12, S * 0.28, Math.PI, 0); c.fillStyle = it.col; c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(cx - S * 0.28, cy + S * 0.06, S * 0.56, S * 0.06); circ(c, cx, cy - S * 0.2, S * 0.07, '#fff'); } return; }
    c.fillStyle = it.col; c.beginPath(); c.moveTo(cx - S * 0.14, cy - S * 0.3); c.lineTo(cx - S * 0.36, cy - S * 0.16); c.lineTo(cx - S * 0.28, cy - S * 0.02); c.lineTo(cx - S * 0.2, cy - S * 0.07); c.lineTo(cx - S * 0.2, cy + S * 0.32); c.lineTo(cx + S * 0.2, cy + S * 0.32); c.lineTo(cx + S * 0.2, cy - S * 0.07); c.lineTo(cx + S * 0.28, cy - S * 0.02); c.lineTo(cx + S * 0.36, cy - S * 0.16); c.lineTo(cx + S * 0.14, cy - S * 0.3); c.quadraticCurveTo(cx, cy - S * 0.18, cx - S * 0.14, cy - S * 0.3); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.5; c.stroke();
    if (it.col2) { c.save(); c.clip(); c.fillStyle = it.col2; for (var i = 0; i < 5; i++) c.fillRect(cx - S * 0.4, cy - S * 0.2 + i * S * 0.11, S * 0.8, S * 0.045); c.restore(); }
    if (it.id === 'shirt_green') { c.fillStyle = 'rgba(0,0,0,.15)'; ell(c, cx, cy - S * 0.26, S * 0.12, S * 0.05); c.fill(); }
  }
  function toolShape(c, id, S) {
    c.save(); c.translate(S / 2, S / 2); c.rotate(-0.7);
    if (id.indexOf('rod') === 0) { c.strokeStyle = id === 'rod2' ? '#c0392b' : '#8b5a2b'; c.lineWidth = S * 0.06; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, S * 0.36); c.lineTo(0, -S * 0.36); c.stroke(); c.strokeStyle = '#ddd'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -S * 0.36); c.quadraticCurveTo(S * 0.2, -S * 0.1, S * 0.18, S * 0.2); c.stroke(); circ(c, 0, S * 0.18, S * 0.06, '#666'); circ(c, S * 0.18, S * 0.22, S * 0.04, '#e74c3c'); }
    else { var r = id === 'net2' ? 0.2 : 0.15; c.strokeStyle = '#8b5a2b'; c.lineWidth = S * 0.06; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, S * 0.38); c.lineTo(0, -S * 0.05); c.stroke(); c.strokeStyle = '#eee'; c.lineWidth = S * 0.03; ell(c, 0, -S * (0.05 + r), S * r, S * r); c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(); }
    c.restore();
  }
  function fruitShape(c, f, S) {
    var cx = S / 2, cy = S / 2 + S * 0.04;
    if (f.id === 'momo') { circ(c, cx, cy, S * 0.27, f.col); c.strokeStyle = 'rgba(200,80,100,.5)'; c.lineWidth = S * 0.025; c.beginPath(); c.moveTo(cx, cy - S * 0.25); c.quadraticCurveTo(cx - S * 0.08, cy, cx, cy + S * 0.25); c.stroke(); }
    else circ(c, cx, cy, S * 0.26, f.col);
    circ(c, cx - S * 0.09, cy - S * 0.09, S * 0.06, 'rgba(255,255,255,.5)');
    c.strokeStyle = '#6b4a2f'; c.lineWidth = S * 0.04; c.beginPath(); c.moveTo(cx, cy - S * 0.24); c.lineTo(cx + S * 0.03, cy - S * 0.34); c.stroke();
    ell(c, cx + S * 0.1, cy - S * 0.3, S * 0.09, S * 0.045, '#4caf50', -0.4);
  }
  function icon(id, size) {
    size = size || 64; var k = id + '@' + size; if (cache[k]) return cache[k];
    var it = NK.ITEM[id], cv = document.createElement('canvas'); cv.width = cv.height = size; var c = cv.getContext('2d');
    if (id === 'house2') { building(c, size * 0.15, size * 0.45, size * 0.7, size * 0.42, '#fff3dc', '#e07a5f', false, 'house'); }
    else if (it) {
      if (it.cat === 'fish') fishShape(c, it, size); else if (it.cat === 'bug') bugShape(c, it, size); else if (it.cat === 'fruit') fruitShape(c, it, size);
      else if (it.cat === 'furni') furniShape(c, id, size); else if (it.cat === 'cloth') clothShape(c, it, size); else if (it.cat === 'tool') toolShape(c, id, size);
    }
    cache[k] = cv.toDataURL(); return cache[k];
  }
  function silhouette(id, size) {
    var k = 'sil:' + id + '@' + (size || 64); if (cache[k]) return cache[k];
    var img = new Image(), cv = document.createElement('canvas'); cv.width = cv.height = size || 64; var c = cv.getContext('2d');
    var src = document.createElement('canvas'); src.width = src.height = size || 64; var sc = src.getContext('2d'); var it = NK.ITEM[id];
    if (it.cat === 'fish') fishShape(sc, it, size || 64); else bugShape(sc, it, size || 64);
    c.drawImage(src, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgba(40,50,70,.55)'; c.fillRect(0, 0, cv.width, cv.height);
    cache[k] = cv.toDataURL(); return cache[k];
  }
  function drawBugAt(c, b, x, y, S) { c.save(); c.translate(x - S / 2, y - S / 2); bugShape(c, b, S); c.restore(); }
  function drawItemAt(c, id, x, y, S) { var it = NK.ITEM[id]; c.save(); c.translate(x - S / 2, y - S / 2); if (it.cat === 'fruit') fruitShape(c, it, S); else if (it.cat === 'furni') furniShape(c, id, S); c.restore(); }
  NK.Art = { rr: rr, circ: circ, ell: ell, animal: animal, player: player, tree: tree, rock: rock, flower: flower, building: building, icon: icon, silhouette: silhouette, drawBugAt: drawBugAt, drawItemAt: drawItemAt, fishShape: fishShape };
})();
