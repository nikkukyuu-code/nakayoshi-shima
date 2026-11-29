/* なかよし島 — progress storage. Keys are STABLE (never rename):
 *   nakayoshi-save-v1      main save (JSON)
 *   nakayoshi-save-v1-bak  backup copy (written every save)
 *   nakayoshi-pref-v1      settings (mute)
 * Counters are monotonic: coins = earned - spent, item count = got[id] - used[id].
 * Merging two copies by max()/union can never lose progress. Updates never wipe saves.
 */
(function () {
  'use strict';
  var KEY = 'nakayoshi-save-v1', BAK = 'nakayoshi-save-v1-bak', PREF = 'nakayoshi-pref-v1';
  function n(v) { v = Number(v); return Number.isFinite(v) && v > 0 ? v : 0; }
  function obj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  function parse(s) { try { var o = JSON.parse(s); return o && typeof o === 'object' ? o : null; } catch (_) { return null; } }
  function blank() {
    return { v: 1, earned: 0, spent: 0, got: {}, used: {}, dex: {}, tools: { rod: 1, net: 1 }, clothes: { shirt_yellow: 1 }, wear: { shirt: 'shirt_yellow', hat: '' },
      equip: 'rod', house: 1, room: [], friend: {}, talkDay: {}, giftDay: {}, trees: {}, pos: null, intro: 0, stats: {}, updated: 0 };
  }
  function maxMap(a, b) { var o = {}; [obj(a), obj(b)].forEach(function (m) { Object.keys(m).forEach(function (k) { o[k] = Math.max(o[k] || 0, n(m[k])); }); }); return o; }
  function orMap(a, b) { var o = {}; [obj(a), obj(b)].forEach(function (m) { Object.keys(m).forEach(function (k) { if (m[k]) o[k] = 1; }); }); return o; }
  function maxStr(a, b) { var o = {}; [obj(a), obj(b)].forEach(function (m) { Object.keys(m).forEach(function (k) { var v = String(m[k] || ''); if (!o[k] || v > o[k]) o[k] = v; }); }); return o; }
  // pair (got, used) per item: keep the side with more left (ties: more got)
  function pairs(a, b, out) {
    var ga = obj(a.got), ua = obj(a.used), gb = obj(b.got), ub = obj(b.used);
    out.got = {}; out.used = {};
    Object.keys(Object.assign({}, ga, gb, ua, ub)).forEach(function (k) {
      var la = n(ga[k]) - n(ua[k]), lb = n(gb[k]) - n(ub[k]);
      var useB = lb > la || (lb === la && n(gb[k]) > n(ga[k]));
      out.got[k] = useB ? n(gb[k]) : n(ga[k]); out.used[k] = Math.min(useB ? n(ub[k]) : n(ua[k]), out.got[k]);
    });
  }
  function merge(a, b) {
    a = obj(a); b = obj(b);
    var out = blank();
    var ca = n(a.earned) - n(a.spent), cb = n(b.earned) - n(b.spent);
    var pc = cb > ca || (cb === ca && n(b.earned) > n(a.earned)) ? b : a;
    out.earned = n(pc.earned); out.spent = Math.min(n(pc.spent), out.earned);
    pairs(a, b, out);
    var dex = {};
    [obj(a.dex), obj(b.dex)].forEach(function (m) {
      Object.keys(m).forEach(function (k) {
        var e = obj(m[k]), c = dex[k] || { n: 0, first: 0 };
        dex[k] = { n: Math.max(c.n, n(e.n)), first: c.first && n(e.first) ? Math.min(c.first, n(e.first)) : (c.first || n(e.first)) };
      });
    });
    out.dex = dex;
    out.tools = orMap(out.tools, orMap(a.tools, b.tools));
    out.clothes = orMap(out.clothes, orMap(a.clothes, b.clothes));
    out.house = Math.max(1, n(a.house), n(b.house));
    out.friend = maxMap(a.friend, b.friend);
    out.talkDay = maxStr(a.talkDay, b.talkDay);
    out.giftDay = maxStr(a.giftDay, b.giftDay);
    out.trees = maxMap(a.trees, b.trees);
    out.stats = maxMap(a.stats, b.stats);
    out.intro = n(a.intro) || n(b.intro) ? 1 : 0;
    var newer = n(b.updated) > n(a.updated) ? b : a, older = newer === a ? b : a;
    ['wear', 'room', 'pos', 'equip'].forEach(function (k) { if (newer[k] != null) out[k] = newer[k]; else if (older[k] != null) out[k] = older[k]; });
    out.wear = Object.assign({ shirt: 'shirt_yellow', hat: '' }, obj(out.wear));
    if (!Array.isArray(out.room)) out.room = [];
    out.updated = Math.max(n(a.updated), n(b.updated));
    return out;
  }
  var state = null;
  function readStored() {
    var a = null, b = null;
    try { a = parse(localStorage.getItem(KEY)); b = parse(localStorage.getItem(BAK)); } catch (_) {}
    var m = merge(a || {}, b || {});
    if (a) { // main is authoritative for the coin pair and item pairs (it is always the newest write)
      m.earned = n(a.earned); m.spent = Math.min(n(a.spent), m.earned);
      var ga = obj(a.got), ua = obj(a.used);
      Object.keys(ga).forEach(function (k) { m.got[k] = n(ga[k]); m.used[k] = Math.min(n(ua[k]), m.got[k]); });
    }
    return m;
  }
  function load() { state = readStored(); fixRoom(); return state; }
  function save() {
    if (!state) return;
    try {
      state.updated = Date.now();
      var s = JSON.stringify(state);
      localStorage.setItem(KEY, s); localStorage.setItem(BAK, s);
    } catch (_) {}
  }
  function S() { return state || load(); }
  function coins() { var s = S(); return Math.max(0, n(s.earned) - n(s.spent)); }
  function count(id) { var s = S(); return Math.max(0, n(s.got[id]) - n(s.used[id])); }
  function placed(id) { return S().room.filter(function (r) { return r && r.id === id; }).length; }
  function fixRoom() { // drop placements beyond what is owned or outside the room
    var s = state, R = window.NK.ROOM[s.house] || window.NK.ROOM[1], max = R.cols * R.rows, seen = {}, cnt = {};
    s.room = s.room.filter(function (r) {
      if (!r || typeof r.c !== 'number' || r.c < 0 || r.c >= max || seen[r.c] || !window.NK.ITEM[r.id]) return false;
      cnt[r.id] = (cnt[r.id] || 0) + 1; if (cnt[r.id] > count(r.id)) return false;
      seen[r.c] = 1; return true;
    });
  }
  function earn(v) { S().earned = n(S().earned) + Math.max(0, Math.floor(v)); }
  function spend(v) { if (coins() < v) return false; S().spent = n(S().spent) + v; return true; }
  function give(id, k) { var s = S(); s.got[id] = n(s.got[id]) + (k || 1); }
  function use(id, k) { var s = S(); k = k || 1; if (count(id) < k) return false; s.used[id] = n(s.used[id]) + k; return true; }
  function dexAdd(id) { var s = S(), e = s.dex[id] || { n: 0, first: 0 }; var isNew = !e.n; e.n = n(e.n) + 1; if (!e.first) e.first = Date.now(); s.dex[id] = e; return isNew; }
  function stat(k, v) { var s = S(); s.stats[k] = n(s.stats[k]) + (v || 1); }
  function pref() { var p = null; try { p = parse(localStorage.getItem(PREF)); } catch (_) {} return p || { mute: false }; }
  function setPref(p) { try { localStorage.setItem(PREF, JSON.stringify(p)); } catch (_) {} }
  window.NKSave = { KEY: KEY, BAK: BAK, PREF: PREF, load: load, save: save, S: S, coins: coins, count: count, placed: placed, fixRoom: fixRoom,
    earn: earn, spend: spend, give: give, use: use, dexAdd: dexAdd, stat: stat, pref: pref, setPref: setPref, merge: merge };
})();
