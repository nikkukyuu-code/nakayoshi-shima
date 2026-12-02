/* なかよし島 — main game. All text here is Japanese source; ../i18n translates it on screen. */
(function () {
  'use strict';
  var NK = window.NK, A = NK.Art, SV = window.NKSave, SND = window.NKSound;
  function $(id) { return document.getElementById(id); }
  function fmt(t) { var a = arguments; return String(t).replace(/\{(\d+)\}/g, function (m, i) { return a[+i + 1]; }); }
  function num(v) { return Math.floor(v).toLocaleString('ja-JP'); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function hourF() { var d = new Date(); return d.getHours() + d.getMinutes() / 60; }
  function isNight(h) { h = h == null ? hourF() : h; return h >= 18 || h < 5; }
  function timeOk(hours) { return hours === 'all' || (hours === 'night') === isNight(); }
  function period() { var h = hourF(); return h >= 5 && h < 11 ? 'morning' : h >= 11 && h < 17 ? 'noon' : h >= 17 && h < 19 ? 'evening' : 'night'; }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pickW(list, wf) { var tot = 0; list.forEach(function (x) { tot += wf(x); }); var r = Math.random() * tot; for (var i = 0; i < list.length; i++) { r -= wf(list[i]); if (r <= 0) return list[i]; } return list[list.length - 1]; }
  var REGROW = 4 * 3600 * 1000;

  // ================= world =================
  var W = 40, H = 32, tiles = new Uint8Array(W * H), solid = new Uint8Array(W * H); // 0 sea 1 sand 2 grass 3 path
  var buildings = [], trees = [], rocks = [], flowers = [];
  function T(x, y) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return 0; return tiles[y * W + x]; }
  function S(x, y) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return 1; return solid[y * W + x]; }
  function setSolid(x, y) { if (x >= 0 && y >= 0 && x < W && y < H) solid[y * W + x] = 1; }
  function genWorld() {
    var r = rng(20261129);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var dx = (x + 0.5 - 20) / 17, dy = (y + 0.5 - 16) / 13.2, a = Math.atan2(dy, dx);
      var d = Math.sqrt(dx * dx + dy * dy) + 0.05 * Math.sin(a * 5 + 1) + 0.035 * Math.sin(a * 9 + 2);
      tiles[y * W + x] = d < 0.82 ? 2 : d < 1 ? 1 : 0;
    }
    var V = NK.VILLAGERS;
    buildings = [
      { id: 'shop', kind: 'shop', x: 18, y: 5, w: 4, h: 3, wall: '#fff3dc', roof: '#3fa34d' },
      { id: 'home', kind: 'home', x: 18.5, y: 16.6, w: 3, h: 2, wall: '#fff3dc', roof: '#ff8a5c' }
    ];
    var hp = [[9, 9], [29, 9], [7, 15], [31, 15], [11, 21], [27, 21]], roofs = ['#f78fb3', '#a0522d', '#8e6cc9', '#f4a261', '#3d5a80', '#ff9fb2'];
    hp.forEach(function (p, i) { buildings.push({ id: 'vh_' + V[i].id, kind: 'vhouse', vi: i, x: p[0], y: p[1], w: 2.4, h: 1.8, wall: '#fffaf0', roof: roofs[i] }); });
    buildings.forEach(function (b) {
      for (var yy = Math.floor(b.y) - 1; yy <= Math.ceil(b.y + b.h); yy++) for (var xx = Math.floor(b.x) - 1; xx <= Math.ceil(b.x + b.w); xx++) if (T(xx, yy) !== 0) tiles[yy * W + xx] = 2;
      for (var y2 = Math.floor(b.y); y2 < Math.ceil(b.y + b.h); y2++) for (var x2 = Math.floor(b.x); x2 < Math.ceil(b.x + b.w); x2++) setSolid(x2, y2);
      b.doorX = b.x + b.w / 2; b.doorY = b.y + b.h + 0.5;
    });
    for (var py = 8; py <= 19; py++) { tiles[py * W + 19] = 3; tiles[py * W + 20] = 3; }
    for (var px = 12; px <= 28; px++) { tiles[12 * W + px] = 3; }
    for (var i = 0; i < W * H; i++) if (tiles[i] === 0) solid[i] = 1;
    function freeSpot(x, y, gap) {
      if (T(x, y) !== 2 || S(x, y)) return false;
      for (var k = 0; k < buildings.length; k++) { var b = buildings[k]; if (x >= b.x - 1.5 && x <= b.x + b.w + 1 && y >= b.y - 1.5 && y <= b.y + b.h + 2) return false; }
      var all = trees.concat(rocks);
      for (var j = 0; j < all.length; j++) if (Math.abs(all[j].tx - x) < gap && Math.abs(all[j].ty - y) < gap) return false;
      return true;
    }
    var fts = [[13, 15], [15, 18], [14, 24], [24, 15], [26, 18], [25, 25], [17, 27], [23, 9], [16, 9], [33, 20], [6, 19], [34, 12]], fruitIds = ['ringo', 'momo', 'mikan'], fi = 0;
    fts.forEach(function (p) {
      if (fi >= 9) return;
      var x = p[0], y = p[1];
      if (!freeSpot(x, y, 2)) return;
      trees.push({ id: 'ft' + fi, tx: x, ty: y, x: x + 0.5, y: y + 0.9, fruit: fruitIds[fi % 3], shake: 0 }); setSolid(x, y); fi++;
    });
    var tries = 0, n = 0;
    while (fi < 9 && tries++ < 3000) { var qx = Math.floor(r() * W), qy = Math.floor(r() * H); if (freeSpot(qx, qy, 3)) { trees.push({ id: 'ft' + fi, tx: qx, ty: qy, x: qx + 0.5, y: qy + 0.9, fruit: fruitIds[fi % 3], shake: 0 }); setSolid(qx, qy); fi++; } }
    tries = 0;
    while (n < 18 && tries++ < 3000) { var x = Math.floor(r() * W), y = Math.floor(r() * H); if (freeSpot(x, y, 2)) { trees.push({ id: 't' + n, tx: x, ty: y, x: x + 0.5, y: y + 0.9, fruit: null, shake: 0 }); setSolid(x, y); n++; } }
    tries = 0; n = 0;
    while (n < 5 && tries++ < 3000) { var rx = Math.floor(r() * W), ry = Math.floor(r() * H); if (freeSpot(rx, ry, 3)) { rocks.push({ tx: rx, ty: ry, x: rx + 0.5, y: ry + 0.8 }); setSolid(rx, ry); n++; } }
    var fc = ['#ff7aa2', '#ffd34d', '#ffffff', '#b28dff', '#ff8a5c'];
    tries = 0; n = 0;
    while (n < 34 && tries++ < 4000) { var fx = Math.floor(r() * W), fy = Math.floor(r() * H); if (T(fx, fy) === 2 && !S(fx, fy) && !flowers.some(function (f) { return f.tx === fx && f.ty === fy; })) { flowers.push({ tx: fx, ty: fy, col: fc[n % 5], k: r() }); n++; } }
  }
  var ground = null, GT = 32;
  function renderGround() {
    ground = document.createElement('canvas'); ground.width = W * GT; ground.height = H * GT; var c = ground.getContext('2d');
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var t = T(x, y), X = x * GT, Y = y * GT;
      if (t === 0) { var near = T(x - 1, y) || T(x + 1, y) || T(x, y - 1) || T(x, y + 1); c.fillStyle = near ? '#6fd0e0' : '#4fb6d6'; c.fillRect(X, Y, GT, GT); }
      else if (t === 1) { c.fillStyle = '#f7e3a8'; c.fillRect(X, Y, GT, GT); c.fillStyle = '#efd590'; c.fillRect(X + ((x * 7 + y * 3) % 5) * 5 + 3, Y + ((x * 3 + y * 5) % 5) * 5 + 4, 3, 3); }
      else if (t === 3) { c.fillStyle = '#e8c690'; c.fillRect(X, Y, GT, GT); c.fillStyle = '#dcb67a'; c.fillRect(X + 6, Y + 8, 6, 4); c.fillRect(X + 20, Y + 20, 5, 3); }
      else { c.fillStyle = (x + y) % 2 ? '#8fd16f' : '#86ca66'; c.fillRect(X, Y, GT, GT); if ((x * 13 + y * 7) % 4 === 0) { c.fillStyle = '#74b957'; c.fillRect(X + 8, Y + 10, 2, 5); c.fillRect(X + 11, Y + 9, 2, 6); } }
    }
    // soft shoreline
    c.fillStyle = 'rgba(255,255,255,.55)';
    for (var y2 = 0; y2 < H; y2++) for (var x2 = 0; x2 < W; x2++) if (T(x2, y2) === 0) {
      if (T(x2, y2 - 1) === 1) c.fillRect(x2 * GT, y2 * GT, GT, 3); if (T(x2, y2 + 1) === 1) c.fillRect(x2 * GT, y2 * GT + GT - 3, GT, 3);
      if (T(x2 - 1, y2) === 1) c.fillRect(x2 * GT, y2 * GT, 3, GT); if (T(x2 + 1, y2) === 1) c.fillRect(x2 * GT + GT - 3, y2 * GT, 3, GT);
    }
    flowers.forEach(function (f) { var X = f.tx * GT, Y = f.ty * GT; A.flower(c, X + 9, Y + 10, GT, f.col); A.flower(c, X + 22, Y + 18, GT, f.col); A.flower(c, X + 12, Y + 25, GT, f.col === '#ffffff' ? '#ff7aa2' : '#ffffff'); });
  }

  // ================= state =================
  var G = null; // island runtime
  var villagers = [];
  function initVillagers() {
    villagers = NK.VILLAGERS.map(function (v, i) {
      var b = buildings[2 + i];
      return { v: v, x: b.doorX, y: b.doorY + 0.4, hx: b.doorX, hy: b.doorY + 0.5, dir: 'down', tx: null, ty: null, wait: 1 + Math.random() * 3, moving: false, ph: Math.random() * 10, talk: false, lastLine: -1 };
    });
  }
  function walkable(x, y) { return !S(x, y); }
  function blockedAt(x, y, r) { return S(x - r, y - r * 0.6) || S(x + r, y - r * 0.6) || S(x - r, y + r * 0.4) || S(x + r, y + r * 0.4); }

  // ================= screens =================
  var cur = 'scr-title', backTo = 'scr-title';
  function show(id, from) {
    if (cur === 'scr-island' && id !== 'scr-island') leaveIsland();
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.id === id); });
    if (from) backTo = from;
    cur = id;
    var scr = $(id); if (scr && scr.classList.contains('scroll')) scr.scrollTop = 0;
    if (id === 'scr-title') { refreshTitle(); heroStart(); if (window.__nkCheckUpdate) setTimeout(window.__nkCheckUpdate, 800); }
    if (id === 'scr-island') { enterIsland(); }
  }
  function overlay(id, on) { $(id).classList.toggle('show', !!on); }
  function anyOverlay() { return !!document.querySelector('.overlay.show'); }

  // ================= title =================
  function refreshTitle() {
    SV.load();
    $('title-coins').textContent = num(SV.coins());
    $('title-dex').textContent = fmt('{0}/{1}種', dexCount(), NK.FISH.length + NK.BUGS.length);
    if (window.NKMeta) window.NKMeta.initTitleMeta();
  }
  function dexCount() { var s = SV.S(), n = 0; NK.FISH.concat(NK.BUGS).forEach(function (f) { if (s.dex[f.id] && s.dex[f.id].n) n++; }); return n; }
  var heroOn = false;
  function heroStart() { if (heroOn) return; heroOn = true; requestAnimationFrame(heroLoop); }
  function heroLoop(t) {
    if (cur !== 'scr-title') { heroOn = false; return; }
    var cv = $('hero-cv'), r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (r.width < 10 || r.height < 10) { requestAnimationFrame(heroLoop); return; }
    if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
    var c = cv.getContext('2d'), w = r.width, h = r.height, s = clamp(h / 3.2, 22, 64), night = isNight();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, night ? '#1d2b5a' : '#9fe0f5'); g.addColorStop(0.45, night ? '#2a4a7a' : '#d8f6ff'); g.addColorStop(0.46, night ? '#1f5e86' : '#4fb6d6'); g.addColorStop(1, night ? '#174a6a' : '#2f8fb0');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (night) { c.fillStyle = '#fff'; for (var i = 0; i < 30; i++) { var sx = (i * 97) % w, sy = (i * 37) % (h * 0.4); c.globalAlpha = 0.4 + 0.4 * Math.sin(t / 500 + i); c.fillRect(sx, sy, 2, 2); } c.globalAlpha = 1; A.circ(c, w * 0.85, h * 0.15, s * 0.3, '#fff6c8'); }
    else { A.circ(c, w * 0.85, h * 0.14, s * 0.35, '#fff3a0'); for (var k = 0; k < 3; k++) { var cx2 = ((t / 60 + k * 170) % (w + 120)) - 60; A.ell(c, cx2, h * (0.12 + k * 0.08), s * 0.5, s * 0.16, 'rgba(255,255,255,.9)'); } }
    c.fillStyle = 'rgba(255,255,255,.35)'; for (var wv = 0; wv < 6; wv++) { var wx = ((t / 40 + wv * 90) % (w + 60)) - 30; c.fillRect(wx, h * 0.52 + (wv % 3) * h * 0.12, 22, 2); }
    A.ell(c, w / 2, h * 0.86, w * 0.48, h * 0.3, '#f7e3a8'); A.ell(c, w / 2, h * 0.88, w * 0.42, h * 0.24, night ? '#5f9a52' : '#8fd16f');
    A.building(c, w * 0.12, h * 0.62, s * 1.2, s * 0.85, '#fff3dc', '#ff8a5c', night, 'house');
    A.tree(c, w * 0.78, h * 0.86, s, NK.ITEM.ringo, 3, 0, night); A.tree(c, w * 0.92, h * 0.98, s * 0.8, null, 0, 0, night);
    var V = NK.VILLAGERS, ph = t / 1000;
    [[0, 0.36], [2, 0.5], [4, 0.64]].forEach(function (p, i) { var off = Math.sin(ph * 0.6 + i * 2) * w * 0.05; var v = V[p[0]]; A.animal(c, v, w * p[1] + off, h * (0.95 - (i % 2) * 0.06), s * 0.9, Math.cos(ph * 0.6 + i * 2) > 0 ? 'right' : 'left', ph, true); });
    A.player(c, w * 0.26, h * 0.98, s * 0.9, SV.S().wear, 'right', ph, false, 'rod', 0);
    requestAnimationFrame(heroLoop);
  }

  // ================= island =================
  var cv = null, ctx = null, view = { w: 0, h: 0, ts: 40, dpr: 1, cx: 0, cy: 0 };
  function bestTool(kind) { var s = SV.S(); return kind === 'rod' ? (s.tools.rod2 ? 'rod2' : 'rod') : (s.tools.net2 ? 'net2' : 'net'); }
  function equipKind() { var e = SV.S().equip || ''; return e.indexOf('rod') === 0 ? 'rod' : e.indexOf('net') === 0 ? 'net' : ''; }
  function curTool() { var k = equipKind(); return k ? bestTool(k) : ''; }
  function enterIsland() {
    var s = SV.load();
    if (!G) {
      G = { px: 19.5, py: 20.3, dir: 'down', moving: false, ph: 0, target: null, pending: null, bugs: [], drops: [], fish: null, swing: 0, dlg: null, toastT: 0, spawnT: 1, stuck: 0, last: performance.now(), saveT: 0, actLabel: '', cancelVis: false };
      if (s.pos && typeof s.pos.x === 'number' && !blockedAt(s.pos.x, s.pos.y, 0.28) && s.pos.x > 0 && s.pos.x < W && s.pos.y > 0 && s.pos.y < H) { G.px = s.pos.x; G.py = s.pos.y; }
      for (var i = 0; i < 3; i++) spawnBug(true);
    }
    G.last = performance.now();
    refreshHud(); updateToolBtn();
    setTimeout(resize, 0);
    if (!s.intro) { overlay('ov-welcome', true); drawPortrait($('welcome-cv'), NK.SHOPKEEPER); }
    if (!G.loop) { G.loop = true; requestAnimationFrame(loop); }
  }
  function leaveIsland() {
    if (!G) return;
    if (G.drops.length) { G.drops.forEach(function (d) { SV.give(d.id); SV.stat('fruit'); }); G.drops = []; }
    G.fish = null; G.target = null; G.pending = null; closeDlg(); joy.on = false; keys = {};
    savePos(); SV.save();
  }
  function savePos() { if (G) SV.S().pos = { x: Math.round(G.px * 100) / 100, y: Math.round(G.py * 100) / 100 }; }
  function refreshHud() {
    $('hud-coins').textContent = num(SV.coins());
    var d = new Date(); $('hud-time').textContent = (isNight() ? '🌙 ' : '☀️ ') + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function resize() {
    cv = $('cv'); ctx = cv.getContext('2d');
    var r = $('stage').getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    view.w = r.width; view.h = r.height; view.dpr = dpr;
    cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr));
    view.ts = clamp(Math.min(r.width / 10, r.height / 8), 30, (window.NKPC && window.NKPC.pc) ? 72 : 54); // PC: wider play area → bigger tiles
  }
  var toastTimer = 0;
  function toast(msg) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200); }

  // ---- bugs ----
  function spawnBug(init) {
    if (!G) return;
    var avail = NK.BUGS.filter(function (b) { return timeOk(b.hours); });
    if (!avail.length) return;
    var sp = pickW(avail, function (b) { return b.w; }), x, y, base = null;
    for (var k = 0; k < 30; k++) {
      if (sp.place === 'tree') { var tr = trees[Math.floor(Math.random() * trees.length)]; x = tr.x; y = tr.y - 0.05; base = tr; }
      else if (sp.place === 'flower') { var f = flowers[Math.floor(Math.random() * flowers.length)]; x = f.tx + 0.5; y = f.ty + 0.6; }
      else { x = 2 + Math.random() * (W - 4); y = 2 + Math.random() * (H - 4); if (T(x, y) !== 2 || S(x, y)) continue; }
      if (!init && dist(x, y, G.px, G.py) < 4) continue;
      if (G.bugs.some(function (b) { return dist(b.x, b.y, x, y) < 1.5; })) continue;
      G.bugs.push({ sp: sp, x: x, y: y, bx: x, by: y, t: Math.random() * 10, life: 120, flee: 0, tree: base });
      return;
    }
  }
  function updateBugs(dt) {
    G.spawnT -= dt;
    if (G.spawnT <= 0) { G.spawnT = 4 + Math.random() * 4; if (G.bugs.length < 5) spawnBug(false); }
    for (var i = G.bugs.length - 1; i >= 0; i--) {
      var b = G.bugs[i]; b.t += dt; b.life -= dt;
      if (b.flee > 0) { b.flee += dt; b.y -= dt * 3; b.x += dt * 2; if (b.flee > 1.2) G.bugs.splice(i, 1); continue; }
      if (!timeOk(b.sp.hours) || (b.life < 0 && dist(b.x, b.y, G.px, G.py) > 6)) { G.bugs.splice(i, 1); continue; }
      if (b.sp.place === 'fly') { b.x = b.bx + Math.sin(b.t * 0.7) * 1.2; b.y = b.by + Math.sin(b.t * 1.1) * 0.6; }
      else if (b.sp.place === 'ground') { b.x = b.bx + Math.round(Math.sin(b.t * 0.4)) * 0.3; }
      var d = dist(b.x, b.y, G.px, G.py);
      if (G.moving && d < 0.75 && !(G.fish)) { b.flee = 0.01; toast(fmt('{0}がにげた！', b.sp.name)); }
    }
  }
  // ---- context ----
  function facingVec() { return G.dir === 'up' ? [0, -1] : G.dir === 'down' ? [0, 1] : G.dir === 'left' ? [-1, 0] : [1, 0]; }
  function waterSpot() {
    var f = facingVec(), ds = [1.3, 1.8, 2.3];
    for (var i = 0; i < ds.length; i++) { var x = G.px + f[0] * ds[i], y = G.py - 0.2 + f[1] * ds[i]; if (T(x, y) === 0 && T(G.px + f[0] * 0.8, G.py - 0.2 + f[1] * 0.8) !== 2) return { x: Math.floor(x) + 0.5 + f[0] * 0.2, y: Math.floor(y) + 0.5 }; }
    return null;
  }
  function nearWater() { for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) if (T(G.px + dx, G.py + dy) === 0) return true; return false; }
  function context() {
    if (!G) return null;
    if (G.dlg) return { kind: 'next', label: 'つぎへ' };
    if (G.fish) return { kind: 'pull', label: G.fish.phase === 'bite' ? 'ひく！' : 'ひく' };
    var i, best = null, bd = 9;
    for (i = 0; i < buildings.length; i++) { var b0 = buildings[i]; if (dist(b0.doorX, b0.doorY, G.px, G.py) < 0.75) return { kind: 'door', b: b0, label: b0.kind === 'vhouse' ? 'しらべる' : 'はいる' }; }
    for (i = 0; i < villagers.length; i++) { var v = villagers[i], d = dist(v.x, v.y, G.px, G.py); if (d < 1.3 && d < bd) { bd = d; best = v; } }
    if (best) return { kind: 'talk', v: best, label: 'はなす' };
    for (i = 0; i < buildings.length; i++) { var b = buildings[i]; if (dist(b.doorX, b.doorY, G.px, G.py) < 1.0) return { kind: 'door', b: b, label: b.kind === 'vhouse' ? 'しらべる' : 'はいる' }; }
    var tool = curTool();
    if (tool.indexOf('net') === 0) {
      var reach = tool === 'net2' ? 2.0 : 1.4, bb = null; bd = 9;
      G.bugs.forEach(function (b) { if (b.flee) return; var d2 = dist(b.x, b.y, G.px, G.py - 0.3); if (d2 < reach && d2 < bd) { bd = d2; bb = b; } });
      if (bb) return { kind: 'bug', b: bb, label: 'とる' };
    }
    if (tool.indexOf('rod') === 0) { var ws = waterSpot(); if (ws) return { kind: 'fish', spot: ws, label: 'つる' }; }
    var tt = null; bd = 9;
    trees.forEach(function (t) { var d3 = dist(t.x, t.y, G.px, G.py); if (d3 < 1.35 && d3 < bd) { bd = d3; tt = t; } });
    if (tt) return { kind: 'tree', t: tt, label: 'ゆらす' };
    return { kind: 'none', label: 'しらべる' };
  }
  function doAction() {
    SND.unlock();
    if (!G || anyOverlay()) return;
    var c = context(); if (!c) return;
    if (c.kind === 'next') return nextDlg();
    if (c.kind === 'pull') return pullFish();
    if (G.swing > 0) return;
    G.target = null; G.pending = null;
    if (c.kind === 'talk') return talk(c.v);
    if (c.kind === 'door') {
      if (c.b.kind === 'shop') { SND.play('door'); renderShop(); show('scr-shop', 'scr-island'); return; }
      if (c.b.kind === 'home') { SND.play('door'); renderHouse(); show('scr-house', 'scr-island'); return; }
      return toast(fmt('{0}の家だ。', NK.VILLAGERS[c.b.vi].name));
    }
    if (c.kind === 'bug') return swingNet(c.b);
    if (c.kind === 'fish') return castRod(c.spot);
    if (c.kind === 'tree') return shakeTree(c.t);
    var tool = curTool();
    if (tool.indexOf('rod') === 0 && nearWater()) return toast('海のほうを向いて、つりざおを使おう');
    if (tool.indexOf('net') === 0) { G.swing = 0.3; SND.play('swish'); return; }
    toast('近くには、なにもないみたい');
  }
  // ---- talk ----
  function hearts(n) { var k = Math.min(5, Math.ceil(n / 2)); return k ? new Array(k + 1).join('♥') : ''; }
  function talk(vv) {
    var s = SV.S(), v = vv.v, day = today(), pages = [];
    vv.talk = true; vv.moving = false;
    var dx = G.px - vv.x, dy = G.py - vv.y; vv.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    G.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'left' : 'right') : (dy > 0 ? 'up' : 'down');
    var nL = v.lines.length, li = vv.lastLine < 0 ? Math.floor(Math.random() * nL) : (vv.lastLine + 1 + Math.floor(Math.random() * (nL - 1))) % nL; vv.lastLine = li;
    var gift = null;
    if (s.talkDay[v.id] !== day) {
      s.talkDay[v.id] = day; s.friend[v.id] = Math.min(10, (s.friend[v.id] || 0) + 1); SV.stat('talk');
      pages.push(NK.GREET[period()]);
      if ((s.friend[v.id] || 0) >= 2 && s.giftDay[v.id] !== day && Math.random() < 0.4) {
        s.giftDay[v.id] = day;
        gift = NK.GIFT_POOL[Math.floor(Math.random() * NK.GIFT_POOL.length)];
        if (NK.ITEM[gift].cat === 'cloth' && s.clothes[gift]) gift = 'ringo';
      }
    }
    pages.push(v.lines[li]);
    if (gift) { pages.push('これ、よかったらもらって！'); pages.push({ gift: gift }); }
    SV.save();
    G.dlg = { vv: vv, pages: pages, i: -1 };
    nextDlg();
  }
  function nextDlg() {
    var d = G.dlg; if (!d) return;
    d.i++;
    if (d.i >= d.pages.length) { closeDlg(); return; }
    var p = d.pages[d.i], v = d.vv.v;
    $('dlg').hidden = false;
    $('dlg-name').textContent = v.name; $('dlg-heart').textContent = hearts(SV.S().friend[v.id] || 0);
    if (typeof p === 'object' && p.gift) {
      var it = NK.ITEM[p.gift];
      if (it.cat === 'cloth') SV.S().clothes[p.gift] = 1; else SV.give(p.gift);
      SV.save(); SND.play('gift');
      $('dlg-text').textContent = fmt('{0}をもらった！', it.name);
    } else { SND.play('talk'); $('dlg-text').textContent = p; }
  }
  function closeDlg() { if (G && G.dlg) { G.dlg.vv.talk = false; G.dlg.vv.wait = 1.5; G.dlg = null; } $('dlg').hidden = true; }
  // ---- trees ----
  function fruitLeft(t) { if (!t.fruit) return 0; var last = SV.S().trees[t.id] || 0; return Date.now() - last >= REGROW ? 3 : 0; }
  function shakeTree(t) {
    t.shake = 0.5; SND.play('shake');
    var n = fruitLeft(t);
    if (!t.fruit) { toast('木をゆらしてみた。なにも落ちてこない。'); return; }
    if (!n) { toast('実がなっていない。また後で来てね。'); return; }
    SV.S().trees[t.id] = Date.now(); SV.save();
    var offs = [[-0.6, 0.35], [0.6, 0.4], [0, 0.7]];
    for (var i = 0; i < n; i++) { var x = t.x + offs[i][0], y = t.y + offs[i][1]; if (S(x, y)) { x = t.x; y = t.y + 0.6; } G.drops.push({ id: t.fruit, x: x, y: y, t: 0 }); }
    setTimeout(function () { SND.play('drop'); }, 250);
    toast(fmt('{0}が落ちてきた！', NK.ITEM[t.fruit].name));
  }
  // ---- bug catching ----
  function swingNet(b) {
    G.swing = 0.35; SND.play('swish');
    var dx = b.x - G.px, dy = b.y - G.py; G.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    setTimeout(function () {
      if (!G || G.bugs.indexOf(b) < 0) return;
      var chance = (curTool() === 'net2' ? 0.95 : 0.82) - (b.sp.price >= 800 ? 0.12 : 0);
      if (Math.random() < chance) { G.bugs.splice(G.bugs.indexOf(b), 1); gotCatch(b.sp, 'bug'); }
      else { b.flee = 0.01; SND.play('fail'); toast('にげられた…'); }
    }, 260);
  }
  // ---- fishing ----
  function castRod(spot) {
    var rod2 = curTool() === 'rod2';
    var avail = NK.FISH.filter(function (f) { return timeOk(f.hours); });
    var sp = pickW(avail, function (f) { return f.w * (rod2 && f.price >= 600 ? 1.7 : 1); });
    G.fish = { phase: 'cast', t: 0, x: spot.x, y: spot.y, sp: sp, wait: 1.6 + Math.random() * 2.5, nib: Math.floor(Math.random() * 3), nibT: 0, dip: 0, win: rod2 ? 1.1 : 0.75, sx: spot.x + (Math.random() < 0.5 ? -2 : 2), sy: spot.y + 1.5 };
    SND.play('cast');
  }
  function updateFish(dt) {
    var f = G.fish; f.t += dt; f.dip = Math.max(0, f.dip - dt * 3);
    if (f.phase === 'cast' && f.t > 0.45) { f.phase = 'wait'; f.t = 0; SND.play('splash'); }
    else if (f.phase === 'wait') {
      var k = Math.min(1, f.t / f.wait); f.sx += (f.x - f.sx) * Math.min(1, dt * 1.2) * k; f.sy += (f.y + 0.5 - f.sy) * Math.min(1, dt * 1.2) * k;
      if (f.t > f.wait) { f.phase = 'nibble'; f.t = 0; f.nibT = 0.4; }
    } else if (f.phase === 'nibble') {
      f.nibT -= dt;
      if (f.nibT <= 0) { if (f.nib > 0) { f.nib--; f.dip = 0.35; SND.play('nibble'); f.nibT = 0.6 + Math.random() * 0.8; } else { f.phase = 'bite'; f.t = 0; f.dip = 1; SND.play('bite'); } }
    } else if (f.phase === 'bite') {
      f.dip = 1;
      if (f.t > f.win) { G.fish = null; SND.play('fail'); toast('おそかった…にげられた。'); }
    }
  }
  function pullFish() {
    var f = G.fish; if (!f) return;
    if (f.phase === 'bite') { G.fish = null; SND.play('catch'); gotCatch(f.sp, 'fish'); }
    else if (f.phase === 'cast') { G.fish = null; }
    else { G.fish = null; SND.play('fail'); toast(f.phase === 'wait' ? 'つりざおを引きあげた' : 'まだはやい！にげちゃった…'); }
  }
  function cancelFish() { if (G && G.fish) { G.fish = null; toast('つりざおを引きあげた'); } }
  function gotCatch(sp, kind) {
    SND.play('catch');
    SV.give(sp.id); var isNew = SV.dexAdd(sp.id); SV.stat(kind); SV.save();
    $('catch-title').textContent = fmt(kind === 'fish' ? '{0}をつった！' : '{0}をつかまえた！', sp.name);
    $('catch-new').hidden = !isNew;
    $('catch-img').src = A.icon(sp.id, 128);
    $('catch-desc').textContent = sp.desc;
    $('catch-price').textContent = fmt('売ると {0}コイン', num(sp.price));
    overlay('ov-catch', true);
  }
  // ---- input ----
  var keys = {}, joy = { on: false, x: 0, y: 0, id: null };
  function inputVec() {
    var x = 0, y = 0;
    if (keys.ArrowLeft || keys.KeyA) x -= 1; if (keys.ArrowRight || keys.KeyD) x += 1; if (keys.ArrowUp || keys.KeyW) y -= 1; if (keys.ArrowDown || keys.KeyS) y += 1;
    if (joy.on) { x = joy.x; y = joy.y; }
    var l = Math.sqrt(x * x + y * y); if (l > 1) { x /= l; y /= l; }
    return [x, y, l];
  }
  function setupPad() {
    var pad = $('pad'), knob = $('pad-knob');
    function upd(e) { var r = pad.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2; var dx = (e.clientX - cx) / (R * 0.7), dy = (e.clientY - cy) / (R * 0.7); var l = Math.sqrt(dx * dx + dy * dy); if (l > 1) { dx /= l; dy /= l; } joy.x = l < 0.18 ? 0 : dx; joy.y = l < 0.18 ? 0 : dy; knob.style.transform = 'translate(' + (dx * R * 0.5) + 'px,' + (dy * R * 0.5) + 'px)'; }
    pad.addEventListener('pointerdown', function (e) { e.preventDefault(); SND.unlock(); joy.on = true; joy.id = e.pointerId; try { pad.setPointerCapture(e.pointerId); } catch (_) {} if (G) { G.target = null; G.pending = null; } upd(e); });
    pad.addEventListener('pointermove', function (e) { if (joy.on && e.pointerId === joy.id) upd(e); });
    function end(e) { if (e.pointerId !== joy.id) return; joy.on = false; joy.x = joy.y = 0; knob.style.transform = ''; }
    pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end); pad.addEventListener('lostpointercapture', end);
  }
  function screenToWorld(px, py) { return [view.cx + (px - view.w / 2) / view.ts, view.cy + (py - view.h / 2) / view.ts]; }
  function onStageTap(e) {
    if (!G || anyOverlay()) return;
    SND.unlock();
    if (G.dlg) { nextDlg(); return; }
    if (G.fish) { pullFish(); return; }
    var r = cv.getBoundingClientRect(), w = screenToWorld(e.clientX - r.left, e.clientY - r.top), wx = w[0], wy = w[1];
    var pend = null;
    villagers.forEach(function (v) { if (dist(v.x, v.y - 0.5, wx, wy) < 0.8) pend = { kind: 'talk', v: v }; });
    if (!pend) G.bugs.forEach(function (b) { if (!b.flee && dist(b.x, b.y, wx, wy) < 0.8) pend = { kind: 'bug', b: b }; });
    if (!pend) trees.forEach(function (t) { if (Math.abs(t.x - wx) < 0.7 && wy > t.y - 1.7 && wy < t.y + 0.2) pend = { kind: 'tree', t: t }; });
    if (!pend) buildings.forEach(function (b) { if (wx > b.x - 0.3 && wx < b.x + b.w + 0.3 && wy > b.y - 1.2 && wy < b.y + b.h + 0.8) pend = { kind: 'door', b: b }; });
    if (!pend && T(wx, wy) === 0) pend = { kind: 'water', x: wx, y: wy };
    var c = context();
    if (pend && c && c.kind === pend.kind && (c.v === pend.v || c.b === pend.b || c.t === pend.t || pend.kind === 'water')) { doAction(); return; }
    if (pend && pend.kind === 'water' && curTool().indexOf('rod') === 0 && dist(wx, wy, G.px, G.py) < 3.2) {
      faceTo(wx, wy); var ws = waterSpot(); if (ws) { castRod(ws); return; }
    }
    var tx = wx, ty = wy;
    if (pend && pend.kind === 'door') { tx = pend.b.doorX; ty = pend.b.doorY; }
    else if (pend && pend.kind === 'tree') { tx = pend.t.x; ty = pend.t.y + 0.8; }
    else if (pend && pend.kind === 'talk') { tx = pend.v.x; ty = pend.v.y + 0.8; }
    G.target = { x: tx, y: ty }; G.pending = pend; G.stuck = 0;
  }
  function faceTo(x, y) { var dx = x - G.px, dy = y - G.py; G.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }
  function checkPending() {
    var p = G.pending; if (!p) return;
    var c = context();
    if (p.kind === 'water') { if (curTool().indexOf('rod') === 0) { faceTo(p.x, p.y); var ws = waterSpot(); if (ws) castRod(ws); } G.pending = null; return; }
    if (p.kind === 'bug' && curTool().indexOf('net') !== 0) { G.pending = null; return; }
    if (c && c.kind === p.kind && (c.v === p.v || c.b === p.b || c.t === p.t)) { G.target = null; G.pending = null; doAction(); }
  }
  // ---- update ----
  function updatePlayer(dt) {
    var iv = inputVec(), vx = iv[0], vy = iv[1];
    if (G.dlg || G.fish || anyOverlay()) { vx = vy = 0; G.target = null; }
    if ((vx || vy)) { G.target = null; G.pending = null; }
    else if (G.target) {
      var dx = G.target.x - G.px, dy = G.target.y - G.py, l = Math.sqrt(dx * dx + dy * dy);
      if (G.pending && G.pending.kind !== 'water') checkPending();
      if (G.target && l < 0.12) { G.target = null; if (G.pending) checkPending(); }
      else if (G.target) { vx = dx / l; vy = dy / l; if (l < 0.5) { vx *= l * 2; vy *= l * 2; } }
      if (G.pending && G.pending.kind === 'bug' && dist(G.pending.b.x, G.pending.b.y, G.px, G.py) < (curTool() === 'net2' ? 1.8 : 1.25)) { G.target = null; checkPending(); vx = vy = 0; }
    }
    var sp = 4.2, mvx = vx * sp * dt, mvy = vy * sp * dt, r = 0.28;
    G.moving = !!(vx || vy);
    if (G.moving) {
      if (Math.abs(vx) > Math.abs(vy)) G.dir = vx > 0 ? 'right' : 'left'; else G.dir = vy > 0 ? 'down' : 'up';
      var ox = G.px, oy = G.py;
      if (!blockedAt(G.px + mvx, G.py, r)) G.px += mvx;
      if (!blockedAt(G.px, G.py + mvy, r)) G.py += mvy;
      G.ph += dt;
      if (G.target) { if (dist(ox, oy, G.px, G.py) < 0.002) { G.stuck += dt; if (G.stuck > 0.25) { G.target = null; checkPending(); G.pending = null; } } else G.stuck = 0; }
    }
    G.drops.forEach(function (d) { d.t += dt; });
    for (var i = G.drops.length - 1; i >= 0; i--) { var dd = G.drops[i]; if (dd.t > 0.5 && dist(dd.x, dd.y, G.px, G.py) < 0.55) { G.drops.splice(i, 1); SV.give(dd.id); SV.stat('fruit'); SV.save(); SND.play('coin'); toast(fmt('{0}をひろった！', NK.ITEM[dd.id].name)); } }
    if (G.swing > 0) G.swing = Math.max(0, G.swing - dt);
  }
  function updateVillagers(dt) {
    villagers.forEach(function (v) {
      v.ph += dt;
      if (v.talk) { v.moving = false; return; }
      if (v.tx == null) {
        v.wait -= dt; v.moving = false;
        if (v.wait <= 0) { for (var k = 0; k < 10; k++) { var tx = v.hx + (Math.random() - 0.5) * 10, ty = v.hy + (Math.random() - 0.3) * 8; if (!S(tx, ty) && T(tx, ty) >= 1) { v.tx = tx; v.ty = ty; break; } } v.wait = 1 + Math.random() * 3; }
        return;
      }
      var dx = v.tx - v.x, dy = v.ty - v.y, l = Math.sqrt(dx * dx + dy * dy);
      if (l < 0.1) { v.tx = null; v.moving = false; return; }
      var sp = 1.4 * dt, nx = v.x + dx / l * sp, ny = v.y + dy / l * sp;
      if (blockedAt(nx, ny, 0.25)) { v.tx = null; v.moving = false; return; }
      v.x = nx; v.y = ny; v.moving = true;
      v.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    });
  }
  function updateUi() {
    var c = context(), lbl = c ? c.label : 'しらべる';
    if (G.actLabel !== lbl) { G.actLabel = lbl; $('act-label').textContent = lbl; }
    var hot = !!(c && (c.kind === 'pull' && G.fish && G.fish.phase === 'bite'));
    $('btn-act').classList.toggle('hot', hot);
    var cv2 = !!G.fish; if (G.cancelVis !== cv2) { G.cancelVis = cv2; $('btn-cancel').hidden = !cv2; $('btn-cancel').parentNode.classList.toggle('has-cancel', cv2); }
  }
  function updateToolBtn() {
    var t = curTool(), it = t ? NK.ITEM[t] : null;
    $('tool-name').textContent = it ? it.name : 'てぶら';
    if (it) { $('tool-ico').src = A.icon(t, 64); $('tool-ico').style.visibility = ''; } else { $('tool-ico').removeAttribute('src'); $('tool-ico').style.visibility = 'hidden'; }
  }
  function cycleTool() {
    var s = SV.S(), order = ['', 'rod', 'net'], k = equipKind(), i = order.indexOf(k);
    var nk = order[(i + 1) % order.length]; s.equip = nk ? bestTool(nk) : '';
    if (G) G.fish = null;
    SND.play('tap'); updateToolBtn(); SV.save();
  }
  // ---- render ----
  function loop(now) {
    if (cur !== 'scr-island') { if (G) G.loop = false; return; }
    var dt = Math.min(0.05, (now - G.last) / 1000); G.last = now;
    if (!anyOverlay()) {
      updatePlayer(dt); updateVillagers(dt); updateBugs(dt); if (G.fish) updateFish(dt);
      trees.forEach(function (t) { if (t.shake > 0) t.shake = Math.max(0, t.shake - dt); });
    }
    G.saveT += dt; if (G.saveT > 10) { G.saveT = 0; savePos(); SV.save(); refreshHud(); }
    updateUi(); draw(now / 1000);
    requestAnimationFrame(loop);
  }
  function draw(t) {
    if (!ctx) resize();
    var c = ctx, ts = view.ts, w = view.w, h = view.h;
    if (!w || !h) return;
    view.cx = clamp(G.px, w / ts / 2 - 1, W - w / ts / 2 + 1); view.cy = clamp(G.py - 0.4, h / ts / 2 - 1, H - h / ts / 2 + 1);
    if (w / ts > W) view.cx = W / 2; if (h / ts > H) view.cy = H / 2;
    var ox = w / 2 - view.cx * ts, oy = h / 2 - view.cy * ts;
    c.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    c.fillStyle = '#4fb6d6'; c.fillRect(0, 0, w, h);
    c.imageSmoothingEnabled = true;
    c.drawImage(ground, ox, oy, W * ts, H * ts);
    // sea sparkles
    c.fillStyle = 'rgba(255,255,255,.5)';
    var x0 = Math.floor(view.cx - w / ts / 2) - 1, x1 = Math.ceil(view.cx + w / ts / 2) + 1, y0 = Math.floor(view.cy - h / ts / 2) - 1, y1 = Math.ceil(view.cy + h / ts / 2) + 1;
    for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) if (T(xx, yy) === 0 && ((xx * 7 + yy * 13) % 5 === 0)) { var a = Math.sin(t * 2 + xx + yy * 1.7); if (a > 0.3) c.fillRect(ox + (xx + 0.3) * ts + Math.sin(t + yy) * 4, oy + (yy + 0.5) * ts, ts * 0.3, 2); }
    var night = isNight();
    // y-sorted drawables
    var list = [];
    buildings.forEach(function (b) { list.push({ y: b.y + b.h, f: function () { A.building(c, ox + b.x * ts, oy + b.y * ts, b.w * ts, b.h * ts, b.wall, b.kind === 'home' && SV.S().house < 2 ? '#7fb3e6' : b.roof, night, b.kind === 'home' && SV.S().house < 2 ? 'tent' : b.kind); } }); });
    trees.forEach(function (tr) { list.push({ y: tr.y, f: function () { A.tree(c, ox + tr.x * ts, oy + tr.y * ts, ts, tr.fruit ? NK.ITEM[tr.fruit] : null, fruitLeft(tr), tr.shake, night); } }); });
    rocks.forEach(function (rk) { list.push({ y: rk.y, f: function () { A.rock(c, ox + rk.x * ts, oy + rk.y * ts, ts); } }); });
    G.drops.forEach(function (d) { list.push({ y: d.y, f: function () { var k = Math.min(1, d.t / 0.4), yo = (1 - k) * -ts * 1.2; A.drawItemAt(c, d.id, ox + d.x * ts, oy + d.y * ts - ts * 0.2 + yo, ts * 0.6); } }); });
    villagers.forEach(function (v) { list.push({ y: v.y, f: function () { A.animal(c, v.v, ox + v.x * ts, oy + v.y * ts, ts, v.dir, v.ph, v.moving); } }); });
    G.bugs.forEach(function (b) { var by = b.tree ? b.tree.y + 0.01 : b.y; list.push({ y: by, f: function () { var bx = ox + b.x * ts, byy = oy + b.y * ts - (b.sp.place === 'fly' ? ts * 0.6 + Math.sin(b.t * 6) * 3 : b.sp.place === 'tree' ? ts * 0.4 : ts * 0.1); if (b.sp.id === 'hotaru') { c.fillStyle = 'rgba(230,255,120,' + (0.25 + 0.2 * Math.sin(b.t * 4)) + ')'; A.circ(c, bx, byy, ts * 0.35); c.fill(); } A.drawBugAt(c, b.sp, bx, byy, ts * 0.42); } }); });
    list.push({ y: G.py, f: function () { var sw = G.swing > 0 ? Math.sin((0.35 - G.swing) / 0.35 * Math.PI) * 1.4 : 0; A.player(c, ox + G.px * ts, oy + G.py * ts, ts, SV.S().wear, G.dir, G.ph, G.moving, curTool(), sw); } });
    list.sort(function (a, b) { return a.y - b.y; });
    list.forEach(function (d) { d.f(); });
    // fishing
    if (G.fish) {
      var f = G.fish, bx = ox + f.x * ts, by = oy + f.y * ts;
      if (f.phase !== 'cast') { c.globalAlpha = 0.35; A.ell(c, ox + f.sx * ts, oy + f.sy * ts, ts * 0.25 * (0.6 + f.sp.len), ts * 0.1 * (0.6 + f.sp.len), '#123'); c.globalAlpha = 1; }
      var fv = facingVec(), tipX = ox + (G.px + fv[0] * 0.55) * ts, tipY = oy + (G.py - 0.95 + fv[1] * 0.3) * ts;
      var k = f.phase === 'cast' ? Math.min(1, f.t / 0.45) : 1, cx2 = tipX + (bx - tipX) * k, cy2 = tipY + (by - tipY) * k - Math.sin(k * Math.PI) * ts;
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1; c.beginPath(); c.moveTo(tipX, tipY); c.lineTo(cx2, cy2 + f.dip * ts * 0.15); c.stroke();
      if (f.phase !== 'cast') { c.strokeStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(bx, by + 2, ts * 0.2 + Math.sin(t * 3) * 2, ts * 0.07, 0, 0, Math.PI * 2); c.stroke(); }
      var dip = f.phase === 'bite' ? ts * 0.12 : f.dip * ts * 0.12;
      if (!(f.phase === 'bite')) { A.circ(c, cx2, cy2 + dip, ts * 0.09, '#fff'); c.beginPath(); c.arc(cx2, cy2 + dip, ts * 0.09, Math.PI, 0); c.fillStyle = '#e63946'; c.fill(); }
      else { c.fillStyle = 'rgba(255,255,255,.8)'; A.ell(c, bx, by + 2, ts * 0.3, ts * 0.1, 'rgba(255,255,255,.7)'); }
      if (f.phase === 'bite') { var px = ox + G.px * ts, py = oy + (G.py - 1.6) * ts; A.circ(c, px, py, ts * 0.26, '#fff'); c.fillStyle = '#e63946'; c.font = '900 ' + Math.round(ts * 0.38) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', px, py + 1); }
    }
    // night tint
    var hr = hourF(), tint = 0, col = '20,30,80';
    if (hr >= 19 || hr < 4.5) tint = 0.42; else if (hr >= 17 && hr < 19) { tint = (hr - 17) / 2 * 0.3; col = '120,60,60'; if (hr >= 18) { col = '40,40,100'; tint = 0.3 + (hr - 18) * 0.12; } } else if (hr >= 4.5 && hr < 6) { tint = (6 - hr) / 1.5 * 0.35; col = '60,50,110'; }
    if (tint > 0) {
      c.fillStyle = 'rgba(' + col + ',' + tint + ')'; c.fillRect(0, 0, w, h);
      if (night) {
        c.globalCompositeOperation = 'lighter';
        var glow = function (x, y, r, a) { var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,220,140,' + a + ')'); g.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
        glow(ox + G.px * ts, oy + (G.py - 0.4) * ts, ts * 2.2, 0.22);
        buildings.forEach(function (b) { glow(ox + (b.x + b.w / 2) * ts, oy + (b.y + b.h * 0.4) * ts, ts * 1.8, 0.2); });
        c.globalCompositeOperation = 'source-over';
      }
    }
    // name tag over nearest villager
    var cx3 = context();
    if (cx3 && cx3.kind === 'talk' && !G.dlg) { var v = cx3.v, nx = ox + v.x * ts, ny = oy + (v.y - 1.45) * ts; c.font = '800 ' + Math.round(clamp(ts * 0.3, 11, 15)) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; var tw = c.measureText(v.v.name).width + 14; c.fillStyle = 'rgba(255,255,255,.92)'; A.rr(c, nx - tw / 2, ny - 10, tw, 20, 10); c.fill(); c.fillStyle = '#b5651d'; c.fillText(v.v.name, nx, ny); }
    if (cx3 && (cx3.kind === 'door' || cx3.kind === 'tree' || cx3.kind === 'bug')) { var mx = cx3.kind === 'door' ? cx3.b.doorX : cx3.kind === 'tree' ? cx3.t.x : cx3.b.x, my = cx3.kind === 'door' ? cx3.b.doorY - 1.2 : cx3.kind === 'tree' ? cx3.t.y - 1.9 : cx3.b.y - 1.1; var bob = Math.sin(t * 5) * 3; c.fillStyle = '#ffc857'; c.beginPath(); c.moveTo(ox + mx * ts - 6, oy + my * ts + bob); c.lineTo(ox + mx * ts + 6, oy + my * ts + bob); c.lineTo(ox + mx * ts, oy + my * ts + 8 + bob); c.closePath(); c.fill(); }
  }
  function drawPortrait(cvs, who) {
    var c = cvs.getContext('2d'); c.clearRect(0, 0, cvs.width, cvs.height);
    A.circ(c, 48, 48, 46, '#e8f7ff');
    A.animal(c, { sp: who.sp, col: who.col || '#c9a27a', col2: who.col2 || '#fff1dc' }, 48, 96, 92, 'down', 0, false);
  }

  // ================= shop =================
  var shopTab = 'sell';
  function priceTag(v) { var s = el('span', 'pr'); s.appendChild(el('i', 'coin-ico')); s.appendChild(el('span', null, fmt('{0}コイン', num(v)))); return s; }
  function row(id, name, cnt, desc) {
    var r = el('div', 'row'), img = el('img'); img.src = id === 'house2' ? A.icon('house2', 64) : A.icon(id, 64); img.alt = ''; r.appendChild(img);
    var nm = el('div', 'nm'); nm.appendChild(el('span', null, name)); if (cnt) nm.appendChild(el('small', null, cnt)); r.appendChild(nm);
    r.appendChild(el('div', 'ds', desc));
    var ac = el('div', 'ac'); r.appendChild(ac); return { r: r, ac: ac };
  }
  function sellables() { return NK.FISH.concat(NK.BUGS, NK.FRUITS, NK.FURNI).filter(function (it) { return SV.count(it.id) - (it.cat === 'furni' ? SV.placed(it.id) : 0) > 0; }); }
  function sellPrice(it) { return it.cat === 'furni' ? Math.floor(it.price / 4) : it.price; }
  function renderShop() {
    SV.load();
    drawPortrait($('keeper-cv'), NK.SHOPKEEPER);
    $('shop-coins').textContent = num(SV.coins());
    document.querySelectorAll('[data-stab]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-stab') === shopTab); });
    $('shop-sell').hidden = shopTab !== 'sell'; $('shop-buy').hidden = shopTab !== 'buy';
    var box = $('shop-sell'); box.textContent = '';
    var list = sellables(), rows = el('div', 'rows');
    if (!list.length) box.appendChild(el('p', 'empty', '売れるものを持っていません。魚や虫をつかまえてね！'));
    else {
      var nonF = list.filter(function (it) { return it.cat !== 'furni'; });
      if (nonF.length) { var all = el('button', 'btn green', '魚・虫・くだものをぜんぶ売る'); all.type = 'button'; all.addEventListener('click', function () { var tot = 0; nonF.forEach(function (it) { var n = SV.count(it.id); if (SV.use(it.id, n)) { tot += n * it.price; } }); SV.earn(tot); SV.save(); SND.play('coin'); renderShop(); shopSay(fmt('ぜんぶで {0}コインになりました！', num(tot))); }); box.appendChild(all); }
      list.forEach(function (it) {
        var n = SV.count(it.id) - (it.cat === 'furni' ? SV.placed(it.id) : 0), p = sellPrice(it);
        var o = row(it.id, it.name, fmt('×{0}', n), it.desc);
        o.ac.appendChild(priceTag(p));
        var b1 = el('button', 'sbtn', '1つ売る'); b1.type = 'button'; b1.addEventListener('click', function () { if (SV.use(it.id, 1)) { SV.earn(p); SV.save(); SND.play('coin'); renderShop(); shopSay(fmt('{0}を {1}コインで買い取りました！', it.name, num(p))); } }); o.ac.appendChild(b1);
        if (n > 1) { var b2 = el('button', 'sbtn alt', 'ぜんぶ売る'); b2.type = 'button'; b2.addEventListener('click', function () { var k = SV.count(it.id) - (it.cat === 'furni' ? SV.placed(it.id) : 0); if (k > 0 && SV.use(it.id, k)) { SV.earn(p * k); SV.save(); SND.play('coin'); renderShop(); shopSay(fmt('{0}を {1}コインで買い取りました！', it.name, num(p * k))); } }); o.ac.appendChild(b2); }
        rows.appendChild(o.r);
      });
      box.appendChild(rows);
    }
    var bb = $('shop-buy'); bb.textContent = '';
    function sec(t) { bb.appendChild(el('h3', 'sec', t)); var rs = el('div', 'rows'); bb.appendChild(rs); return rs; }
    var s = SV.S(), coins = SV.coins();
    var rt = sec('道具');
    NK.TOOLS.filter(function (t) { return t.price > 0; }).forEach(function (t) {
      var o = row(t.id, t.name, '', t.desc); o.ac.appendChild(priceTag(t.price));
      var have = !!s.tools[t.id], b = el('button', 'sbtn', have ? '持っている' : '買う'); b.type = 'button'; b.disabled = have || coins < t.price;
      b.addEventListener('click', function () { if (SV.spend(t.price)) { s.tools[t.id] = 1; if (t.id === 'rod2' && equipKind() === 'rod') s.equip = 'rod2'; if (t.id === 'net2' && equipKind() === 'net') s.equip = 'net2'; SV.save(); SND.play('coin'); renderShop(); shopSay(fmt('{0}を買った！', t.name)); updateToolBtn(); } });
      o.ac.appendChild(b); rt.appendChild(o.r);
    });
    var rf = sec('家具');
    NK.FURNI.forEach(function (f) {
      var o = row(f.id, f.name, SV.count(f.id) ? fmt('持っている数 {0}', SV.count(f.id)) : '', f.desc); o.ac.appendChild(priceTag(f.price));
      var b = el('button', 'sbtn', '買う'); b.type = 'button'; b.disabled = coins < f.price;
      b.addEventListener('click', function () { if (SV.spend(f.price)) { SV.give(f.id); SV.save(); SND.play('coin'); renderShop(); shopSay(fmt('{0}を買った！', f.name)); } });
      o.ac.appendChild(b); rf.appendChild(o.r);
    });
    var rc = sec('服');
    NK.CLOTHES.filter(function (c) { return c.price > 0; }).forEach(function (cl) {
      var o = row(cl.id, cl.name, '', cl.desc); o.ac.appendChild(priceTag(cl.price));
      var have = !!s.clothes[cl.id], b = el('button', 'sbtn', have ? '持っている' : '買う'); b.type = 'button'; b.disabled = have || coins < cl.price;
      b.addEventListener('click', function () { if (SV.spend(cl.price)) { s.clothes[cl.id] = 1; SV.save(); SND.play('coin'); renderShop(); shopSay(fmt('{0}を買った！', cl.name)); } });
      o.ac.appendChild(b); rc.appendChild(o.r);
    });
    var rh = sec('おうち'), hu = NK.HOUSE_UP;
    var oh = row('house2', hu.name, '', hu.desc); oh.ac.appendChild(priceTag(hu.price));
    var bh = el('button', 'sbtn', s.house >= 2 ? 'ひっこしずみ' : '買う'); bh.type = 'button'; bh.disabled = s.house >= 2 || coins < hu.price;
    bh.addEventListener('click', function () { if (SV.spend(hu.price)) { s.house = 2; SV.save(); SND.play('gift'); renderShop(); shopSay('ひっこし完了！広くなったおうちを楽しんでね。'); } });
    oh.ac.appendChild(bh); rh.appendChild(oh.r);
  }
  function shopSay(t) { $('keeper-say').textContent = t; }

  // ================= inventory =================
  function renderInv() {
    SV.load();
    $('inv-coins').textContent = num(SV.coins());
    var box = $('inv-list'); box.textContent = '';
    var s = SV.S();
    function sec(t) { box.appendChild(el('h3', 'sec', t)); var rs = el('div', 'rows'); box.appendChild(rs); return rs; }
    var r1 = sec('魚・虫・くだもの'), any = false;
    NK.FISH.concat(NK.BUGS, NK.FRUITS).forEach(function (it) { var n = SV.count(it.id); if (!n) return; any = true; var o = row(it.id, it.name, fmt('×{0}', n), it.desc); o.ac.appendChild(priceTag(it.price)); r1.appendChild(o.r); });
    if (!any) r1.appendChild(el('p', 'empty', 'まだなにも持っていません'));
    var r2 = sec('家具'); any = false;
    NK.FURNI.forEach(function (it) {
      var n = SV.count(it.id); if (!n) return; any = true; var pl = SV.placed(it.id);
      var o = row(it.id, it.name, fmt('×{0}', n), it.desc);
      o.ac.appendChild(el('span', 'pr', fmt('おうちに置いた数 {0}', pl)));
      var b = el('button', 'sbtn alt', 'おうちへ'); b.type = 'button'; b.addEventListener('click', function () { renderHouse(); show('scr-house', 'scr-inv'); }); o.ac.appendChild(b);
      r2.appendChild(o.r);
    });
    if (!any) r2.appendChild(el('p', 'empty', 'まだ家具を持っていません。おみせで買えます。'));
    var r3 = sec('服');
    NK.CLOTHES.forEach(function (it) {
      if (!s.clothes[it.id]) return;
      var o = row(it.id, it.name, '', it.desc), wearing = s.wear[it.slot] === it.id;
      var b = el('button', 'sbtn', wearing ? '着ている' : '着る'); b.type = 'button'; b.disabled = wearing && it.slot === 'shirt';
      if (wearing && it.slot === 'hat') b.textContent = 'ぬぐ';
      b.addEventListener('click', function () { if (it.slot === 'hat' && s.wear.hat === it.id) s.wear.hat = ''; else s.wear[it.slot] = it.id; SV.save(); SND.play('tap'); renderInv(); });
      o.ac.appendChild(b); r3.appendChild(o.r);
    });
    var r4 = sec('道具');
    NK.TOOLS.forEach(function (it) {
      if (!s.tools[it.id]) return;
      var o = row(it.id, it.name, '', it.desc), kind = it.id.indexOf('rod') === 0 ? 'rod' : 'net', best = bestTool(kind) === it.id, holding = curTool() === it.id;
      if (best) { var b = el('button', 'sbtn', holding ? '持っている' : '持つ'); b.type = 'button'; b.disabled = holding; b.addEventListener('click', function () { s.equip = it.id; SV.save(); updateToolBtn(); SND.play('tap'); renderInv(); }); o.ac.appendChild(b); }
      else o.ac.appendChild(el('span', 'pr', '上の道具を使っています'));
      r4.appendChild(o.r);
    });
  }

  // ================= house =================
  var pickCell = -1;
  function renderHouse() {
    SV.load(); var s = SV.S(), R = NK.ROOM[s.house] || NK.ROOM[1];
    $('house-name').textContent = R.name;
    $('house-count').textContent = fmt('置いた家具 {0}/{1}', s.room.length, R.cols * R.rows);
    $('house-up').hidden = s.house >= 2;
    var room = $('room'); room.textContent = ''; room.style.gridTemplateColumns = 'repeat(' + R.cols + ', minmax(0, 1fr))';
    for (var i = 0; i < R.cols * R.rows; i++) (function (ci) {
      var p = s.room.filter(function (r) { return r.c === ci; })[0], b = el('button', 'cell' + (p ? ' full' : '')); b.type = 'button';
      if (p) { var img = el('img'); img.src = A.icon(p.id, 64); img.alt = NK.ITEM[p.id].name; b.appendChild(img); b.setAttribute('aria-label', NK.ITEM[p.id].name); }
      else b.setAttribute('aria-label', '家具を置く');
      b.addEventListener('click', function () {
        if (p) { s.room = s.room.filter(function (r) { return r !== p; }); SV.save(); SND.play('place'); renderHouse(); return; }
        openPick(ci);
      });
      room.appendChild(b);
    })(i);
  }
  function openPick(ci) {
    pickCell = ci; var list = $('pick-list'); list.textContent = '';
    var avail = NK.FURNI.filter(function (f) { return SV.count(f.id) - SV.placed(f.id) > 0; });
    if (!avail.length) list.appendChild(el('p', 'empty', '置ける家具がありません。おみせで買うか、どうぶつたちからもらえます。'));
    avail.forEach(function (f) {
      var b = el('button', 'pick-item'), img = el('img'); b.type = 'button'; img.src = A.icon(f.id, 64); img.alt = ''; b.appendChild(img);
      b.appendChild(el('b', null, f.name + ' ' + fmt('×{0}', SV.count(f.id) - SV.placed(f.id)))); b.appendChild(el('span', null, f.desc));
      b.addEventListener('click', function () { SV.S().room.push({ c: pickCell, id: f.id }); SV.fixRoom(); SV.save(); SND.play('place'); overlay('ov-pick', false); renderHouse(); });
      list.appendChild(b);
    });
    overlay('ov-pick', true);
  }

  // ================= dex =================
  var dexTab = 'fish', dexSel = null;
  function renderDex() {
    SV.load(); var s = SV.S(), list = dexTab === 'fish' ? NK.FISH : NK.BUGS;
    document.querySelectorAll('[data-dtab]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-dtab') === dexTab); });
    var got = list.filter(function (f) { return s.dex[f.id] && s.dex[f.id].n; }).length;
    $('dex-count').textContent = fmt('見つけた数 {0}/{1}種', got, list.length);
    if (!dexSel || list.indexOf(NK.ITEM[dexSel]) < 0) dexSel = list[0].id;
    var box = $('dex-list'); box.textContent = '';
    list.forEach(function (f, i) {
      var known = s.dex[f.id] && s.dex[f.id].n, b = el('button', 'dex-cell' + (f.id === dexSel ? ' sel' : '')); b.type = 'button';
      var img = el('img'); img.src = known ? A.icon(f.id, 64) : A.silhouette(f.id, 64); img.alt = known ? f.name : '???'; b.appendChild(img);
      b.appendChild(el('span', 'no', String(i + 1)));
      b.addEventListener('click', function () { dexSel = f.id; renderDex(); });
      box.appendChild(b);
    });
    var f = NK.ITEM[dexSel], e = s.dex[f.id], known = e && e.n, d = $('dex-detail'); d.textContent = '';
    var img = el('img'); img.src = known ? A.icon(f.id, 96) : A.silhouette(f.id, 96); img.alt = ''; d.appendChild(img);
    d.appendChild(el('div', 'nm', known ? f.name : '???'));
    var hrs = f.hours === 'all' ? 'いつでも' : f.hours === 'day' ? '朝〜夕方（5時〜18時）' : '夜（18時〜5時）';
    d.appendChild(el('div', 'kv', fmt('出る時間：{0}', hrs)));
    if (f.cat === 'bug') d.appendChild(el('div', 'kv', fmt('いる場所：{0}', { fly: '飛んでいる', flower: '花の上', tree: '木の幹', ground: '草の上' }[f.place])));
    else d.appendChild(el('div', 'kv', fmt('いる場所：{0}', '海')));
    if (known) { d.appendChild(el('div', 'kv', fmt('ねだん：{0}コイン', num(f.price)))); d.appendChild(el('div', 'kv', fmt('つかまえた数：{0}', e.n))); d.appendChild(el('div', 'ds', f.desc)); }
    else d.appendChild(el('div', 'ds', 'まだ見つけていません。'));
  }

  // ================= boot =================
  function setMute(m) { SND.setMuted(m); var p = SV.pref(); p.mute = !!m; SV.setPref(p); $('btn-mute').textContent = m ? '🔇 音OFF' : '🔊 音ON'; }
  function boot() {
    genWorld(); renderGround(); initVillagers(); SV.load();
    setMute(!!SV.pref().mute);
    $('btn-mute').addEventListener('click', function () { setMute(!SND.isMuted()); SND.unlock(); SND.play('tap'); });
    $('btn-play').addEventListener('click', function () { SND.unlock(); show('scr-island'); });
    $('btn-dex').addEventListener('click', function () { renderDex(); show('scr-dex', 'scr-title'); });
    $('btn-shop').addEventListener('click', function () { renderShop(); show('scr-shop', 'scr-title'); });
    $('btn-howto').addEventListener('click', function () { show('scr-howto', 'scr-title'); });
    document.querySelectorAll('[data-back]').forEach(function (b) { b.addEventListener('click', function () { var to = backTo; if (cur === 'scr-house' && to === 'scr-inv') { renderInv(); backTo = G ? 'scr-island' : 'scr-title'; } show(to); }); });
    document.querySelectorAll('[data-tomenu]').forEach(function (b) { b.addEventListener('click', function () { show('scr-title'); }); });
    document.querySelectorAll('[data-dtab]').forEach(function (b) { b.addEventListener('click', function () { dexTab = b.getAttribute('data-dtab'); dexSel = null; renderDex(); }); });
    document.querySelectorAll('[data-stab]').forEach(function (b) { b.addEventListener('click', function () { shopTab = b.getAttribute('data-stab'); renderShop(); }); });
    $('btn-menu').addEventListener('click', function () { SND.play('tap'); overlay('ov-menu', true); });
    $('menu-close').addEventListener('click', function () { overlay('ov-menu', false); });
    $('menu-title').addEventListener('click', function () { overlay('ov-menu', false); show('scr-title'); });
    document.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { var go = b.getAttribute('data-go'); overlay('ov-menu', false); if (go === 'scr-inv') renderInv(); if (go === 'scr-dex') renderDex(); if (go === 'scr-house') renderHouse(); show(go, 'scr-island'); }); });
    $('catch-ok').addEventListener('click', function () { overlay('ov-catch', false); refreshHud(); });
    $('welcome-ok').addEventListener('click', function () { var s = SV.S(); if (!s.intro) { s.intro = 1; SV.earn(300); SV.save(); } overlay('ov-welcome', false); refreshHud(); SND.play('gift'); });
    $('pick-close').addEventListener('click', function () { overlay('ov-pick', false); });
    $('btn-act').addEventListener('click', function () { doAction(); });
    $('btn-tool').addEventListener('click', function () { cycleTool(); });
    $('btn-cancel').addEventListener('click', function () { cancelFish(); });
    $('dlg').addEventListener('click', function (e) { e.stopPropagation(); nextDlg(); });
    $('stage').addEventListener('pointerdown', function (e) { if (e.target.closest('.dlg')) return; onStageTap(e); });
    setupPad();
    window.addEventListener('keydown', function (e) {
      if (cur !== 'scr-island') { if (e.code === 'Escape' && cur !== 'scr-title' && !anyOverlay()) show(backTo); return; }
      if (e.code === 'Escape' || e.code === 'KeyM') { if ($('ov-menu').classList.contains('show')) overlay('ov-menu', false); else if (!anyOverlay()) { if (G && G.fish) cancelFish(); else overlay('ov-menu', true); } e.preventDefault(); return; }
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyZ') {
        e.preventDefault();
        if ($('ov-catch').classList.contains('show')) { if (!e.repeat) { overlay('ov-catch', false); refreshHud(); } return; }
        if ($('ov-welcome').classList.contains('show')) { if (!e.repeat) $('welcome-ok').click(); return; }
        if (!e.repeat) doAction(); return;
      }
      if (e.code === 'KeyQ' || e.code === 'KeyE' || e.code === 'KeyX') { if (!e.repeat && !anyOverlay()) cycleTool(); return; }
      if (/^(Arrow|Key[WASD])/.test(e.code)) { keys[e.code] = true; e.preventDefault(); }
    });
    window.addEventListener('keyup', function (e) { keys[e.code] = false; });
    window.addEventListener('blur', function () { keys = {}; });
    window.addEventListener('resize', function () { if (cur === 'scr-island') resize(); });
    window.addEventListener('pagehide', function () { if (cur === 'scr-island') savePos(); SV.save(); });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { if (cur === 'scr-island') savePos(); SV.save(); } });
    window.addEventListener('storage', function (e) { if (e.key === SV.KEY && cur === 'scr-title') refreshTitle(); });
    setInterval(function () { if (cur === 'scr-island') refreshHud(); }, 15000);
    if (window.NK_I18N_CFG) window.NK_I18N_CFG.onBeforeReload = function () { if (cur === 'scr-island') savePos(); SV.save(); };
    show('scr-title');
  }
  NK.debug = { G: function () { return G; }, villagers: function () { return villagers; }, trees: function () { return trees; }, buildings: function () { return buildings; }, gotCatch: gotCatch, talk: talk, show: show, castRod: castRod, renderShop: renderShop, renderInv: renderInv, renderHouse: renderHouse, renderDex: renderDex, openPick: openPick, overlay: overlay, waterSpot: waterSpot, T: T, S: S };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
