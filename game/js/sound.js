/* tiny WebAudio synth (original sounds, no samples) */
(function () {
  'use strict';
  var ctx = null, muted = false;
  function ac() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { ctx = null; } } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; }
  function tone(f, d, type, vol, slide, delay) {
    if (muted) return; var c = ac(); if (!c) return;
    var t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t + d);
    g.gain.setValueAtTime(vol || 0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02);
  }
  var S = {
    tap: function () { tone(660, 0.05, 'triangle', 0.05); },
    talk: function () { for (var i = 0; i < 3; i++) tone(500 + Math.random() * 400, 0.05, 'triangle', 0.05, null, i * 0.06); },
    cast: function () { tone(900, 0.25, 'triangle', 0.07, 300); },
    splash: function () { tone(260, 0.15, 'sine', 0.1, 120); },
    nibble: function () { tone(1200, 0.04, 'triangle', 0.05); },
    bite: function () { tone(1568, 0.08, 'square', 0.07); tone(1976, 0.12, 'square', 0.07, null, 0.08); },
    swish: function () { tone(1400, 0.12, 'sine', 0.05, 500); },
    shake: function () { tone(180, 0.08, 'triangle', 0.08); tone(150, 0.08, 'triangle', 0.08, null, 0.1); },
    drop: function () { tone(700, 0.08, 'sine', 0.08, 300); },
    fail: function () { tone(440, 0.18, 'triangle', 0.07, 260); tone(330, 0.26, 'triangle', 0.07, 180, 0.16); },
    catch: function () { [659, 784, 988, 1319].forEach(function (f, i) { tone(f, 0.14, 'triangle', 0.08, null, i * 0.09); }); },
    coin: function () { tone(1319, 0.06, 'square', 0.04); tone(1760, 0.1, 'square', 0.04, null, 0.06); },
    gift: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.16, 'triangle', 0.07, null, i * 0.11); }); },
    door: function () { tone(330, 0.1, 'triangle', 0.07); tone(440, 0.12, 'triangle', 0.07, null, 0.09); },
    place: function () { tone(520, 0.07, 'triangle', 0.07); }
  };
  window.NKSound = { play: function (k) { try { S[k] && S[k](); } catch (_) {} }, unlock: ac, setMuted: function (m) { muted = !!m; }, isMuted: function () { return muted; } };
})();
