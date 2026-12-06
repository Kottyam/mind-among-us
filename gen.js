/* Procedural puzzle generators. Every puzzle is fully determined by its id "g.<type>.<d>.<seed>",
 * so only ids are stored in game state (save files / multiplayer stay tiny and identical for everyone).
 * Difficulty d is unbounded (1, 2, 3, …); numbers, steps and rule complexity scale with it.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.MindGen = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  var GOLD = "#e8c49a", RED = "#e0604c", BLUE = "#6aa0e0", GREEN = "#6cc184";

  function mk(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function R(r) {
    var o = {
      f: r,
      int: function (a, b) { return a + Math.floor(r() * (b - a + 1)); },
      pick: function (arr) { return arr[Math.floor(r() * arr.length)]; },
      chance: function (p) { return r() < p; },
      shuffle: function (arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    };
    return o;
  }
  function cap(x, m) { return x > m ? m : x; }

  /* ---------- SVG helpers ---------- */
  function shapeSVG(kind, color, rot, mirror, scale) {
    color = color || GOLD; rot = rot || 0;
    var tf = "";
    if (rot) tf += "rotate(" + rot + " 24 24) ";
    if (scale && scale !== 1) tf += "translate(24 24) scale(" + scale + ") translate(-24 -24) ";
    if (mirror) tf += "translate(48 0) scale(-1 1)";
    var st = ' fill="none" stroke="' + color + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var b = '<svg viewBox="0 0 48 48" aria-hidden="true"><g' + (tf ? ' transform="' + tf.trim() + '"' : "") + ">", e = "</g></svg>";
    switch (kind) {
      case "tri": return b + '<polygon points="24,8 40,38 8,38"' + st + "/>" + e;
      case "sq": return b + '<rect x="11" y="11" width="26" height="26"' + st + "/>" + e;
      case "cir": return b + '<circle cx="24" cy="24" r="14"' + st + "/>" + e;
      case "hex": return b + '<polygon points="24,7 39,15 39,33 24,41 9,33 9,15"' + st + "/>" + e;
      case "star": return b + '<polygon points="24,6 29,18 42,19 32,27 35,40 24,33 13,40 16,27 6,19 19,18"' + st + "/>" + e;
      case "arrow": return b + '<line x1="24" y1="38" x2="24" y2="11"' + st + '/><polyline points="14,20 24,10 34,20"' + st + "/>" + e;
      case "flag": return b + '<line x1="14" y1="8" x2="14" y2="40"' + st + '/><polygon points="14,9 36,16 14,23"' + st + "/>" + e;
      case "key": return b + '<circle cx="15" cy="24" r="7"' + st + '/><line x1="22" y1="24" x2="40" y2="24"' + st + '/><line x1="34" y1="24" x2="34" y2="31"' + st + '/><line x1="39" y1="24" x2="39" y2="30"' + st + "/>" + e;
      case "ell": return b + '<polyline points="14,8 14,38 32,38"' + st + '/><circle cx="32" cy="12" r="3" fill="' + color + '"/>' + e;
      case "moon": return b + '<path d="M30 10a15 15 0 1 0 8 27A12 12 0 1 1 30 10z"' + st + "/>" + e;
      default: return b + '<circle cx="24" cy="24" r="6" fill="' + color + '"/>' + e;
    }
  }
  function clockSVG(h, m, size) {
    size = size || 120;
    var ha = ((h % 12) * 30 + m * 0.5) * Math.PI / 180, ma = m * 6 * Math.PI / 180, ticks = "";
    for (var i = 0; i < 12; i++) {
      var a = i * 30 * Math.PI / 180, r1 = i % 3 === 0 ? 39 : 42;
      ticks += '<line x1="' + (50 + r1 * Math.sin(a)).toFixed(1) + '" y1="' + (50 - r1 * Math.cos(a)).toFixed(1) + '" x2="' + (50 + 46 * Math.sin(a)).toFixed(1) + '" y2="' + (50 - 46 * Math.cos(a)).toFixed(1) + '" stroke="' + GOLD + '" stroke-width="' + (i % 3 === 0 ? 3 : 1.5) + '"/>';
    }
    return '<svg class="clock" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#15110d" stroke="' + GOLD + '" stroke-width="2"/>' + ticks +
      '<line x1="50" y1="50" x2="' + (50 + 26 * Math.sin(ha)).toFixed(1) + '" y2="' + (50 - 26 * Math.cos(ha)).toFixed(1) + '" stroke="' + GOLD + '" stroke-width="4.5" stroke-linecap="round"/>' +
      '<line x1="50" y1="50" x2="' + (50 + 38 * Math.sin(ma)).toFixed(1) + '" y2="' + (50 - 38 * Math.cos(ma)).toFixed(1) + '" stroke="' + RED + '" stroke-width="2.5" stroke-linecap="round"/><circle cx="50" cy="50" r="3" fill="' + GOLD + '"/></svg>';
  }
  var PIPS = { 1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [3, 1], [1, 3], [3, 3]], 5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], 6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]] };
  function diceSVG(vals) {
    var w = vals.length * 70 + 10, s = '<svg class="vis-diagram" viewBox="0 0 ' + w + ' 80" aria-hidden="true">';
    vals.forEach(function (n, k) {
      var x = 10 + k * 70;
      s += '<rect x="' + x + '" y="10" width="60" height="60" rx="10" fill="#15110d" stroke="' + GOLD + '" stroke-width="2.5"/>';
      PIPS[n].forEach(function (p) { s += '<circle cx="' + (x + p[0] * 15) + '" cy="' + (10 + p[1] * 15) + '" r="5.5" fill="' + GOLD + '"/>'; });
    });
    return s + "</svg>";
  }

  /* ---------- generators: each returns {cat,type,q,qv,body,ans,opts?,fixed?,mem?,note?} ---------- */
  var GEN = {};

  GEN.arith = function (d, x) {
    var maxN = 8 + d * 6, mulMax = 3 + Math.floor(d * 1.2), nTerms = cap(2 + Math.floor((d - 1) / 2), 6), terms = [];
    for (var i = 0; i < nTerms; i++) {
      var t, k = x.f();
      if (d >= 6 && i === 0 && x.chance(0.5)) { var a = x.int(2, maxN), b = x.int(1, maxN), z = x.int(2, 3 + Math.floor(d / 2)), plus = x.chance(0.6) || b >= a; t = { s: "(" + a + (plus ? " + " : " − ") + b + ") × " + z, v: (plus ? a + b : a - b) * z }; }
      else if (d >= 8 && k < 0.15) { var q = x.int(3, 5 + Math.floor(d / 2)); t = { s: q + "²", v: q * q }; }
      else if (d >= 4 && k < 0.35) { var dv = x.int(2, 2 + Math.floor(d / 1.5)), kk = x.int(2, 2 + d); t = { s: dv * kk + " ÷ " + dv, v: kk }; }
      else if (d >= 2 && k < 0.65) { var m1 = x.int(2, mulMax), m2 = x.int(2, mulMax); t = { s: m1 + " × " + m2, v: m1 * m2 }; }
      else { var n = x.int(2, maxN); t = { s: String(n), v: n }; }
      t.sign = i === 0 ? 1 : (x.chance(0.4) ? -1 : 1);
      terms.push(t);
    }
    var total = terms.reduce(function (s, t) { return s + t.sign * t.v; }, 0);
    for (var j = 1; j < terms.length && total < 0; j++) if (terms[j].sign < 0) { terms[j].sign = 1; total += 2 * terms[j].v; }
    var body = terms.map(function (t, i) { return (i === 0 ? "" : t.sign > 0 ? " + " : " − ") + t.s; }).join("") + " = ?";
    var span = Math.max(4, Math.abs(Math.round(total / 8)) || 4);
    return { cat: "math", type: "keypad", q: "q_calc", body: body, ans: String(total), tip: { k: "arith", mid: terms[0].v, lo: total - span, hi: total + span } };
  };

  GEN.seq = function (d, x) {
    var fams = ["arith"];
    if (d >= 2) fams.push("geo"); if (d >= 3) fams.push("second", "sq"); if (d >= 4) fams.push("alt", "fib");
    if (d >= 5) fams.push("lin", "cube"); if (d >= 7) fams.push("fact");
    var fam = x.pick(fams), L = d < 4 ? 5 : 6, t = [], i, rk = 0;
    if (fam === "arith") { var k = x.int(2, 2 + d) * (d >= 3 && x.chance(0.3) ? -1 : 1), a = k < 0 ? -k * L + x.int(1, 10 + d) : x.int(1, 5 + 3 * d); rk = k; for (i = 0; i < L; i++) t.push(a + k * i); }
    else if (fam === "geo") { var r = x.int(2, d >= 6 ? 4 : 3), g = x.int(1, 3 + d); rk = r; L = 5; for (i = 0; i < L; i++) t.push(g * Math.pow(r, i)); }
    else if (fam === "second") { var v = x.int(1, 5 + d), df = x.int(1, 2 + d), inc = x.int(1, 1 + Math.floor(d / 2)); for (i = 0; i < L; i++) { t.push(v); v += df; df += inc; } }
    else if (fam === "sq") { var n0 = x.int(1, 2 + Math.floor(d / 2)), c = x.int(-Math.min(3, n0 * n0), 5 + d); for (i = 0; i < L; i++) t.push((n0 + i) * (n0 + i) + c); }
    else if (fam === "alt") { L = 8; var a1 = x.int(1, 9 + d), k1 = x.int(1, 3 + d), a2 = x.int(10, 30 + d * 2), k2 = -x.int(1, 3); if (x.chance(0.5)) k2 = x.int(2, 4 + d); for (i = 0; i < L; i++) t.push(i % 2 === 0 ? a1 + k1 * (i / 2) : a2 + k2 * ((i - 1) / 2)); if (t.some(function (y) { return y < 0; })) return GEN.seq(d, x); }
    else if (fam === "fib") { var f0 = x.int(1, 3 + d), f1 = x.int(1, 3 + d); t = [f0, f1]; while (t.length < L) t.push(t[t.length - 1] + t[t.length - 2]); }
    else if (fam === "lin") { L = 5; var m = x.int(2, 3), cc = x.pick([-3, -2, -1, 1, 2, 3, 4, 5]), y = x.int(2, 5); rk = m; for (i = 0; i < L; i++) { t.push(y); y = y * m + cc; } if (t.some(function (z) { return z <= 0; })) return GEN.seq(d, x); }
    else if (fam === "cube") { L = 5; var c0 = x.int(1, 3), off = x.int(0, d); for (i = 0; i < L; i++) t.push(Math.pow(c0 + i, 3) + off); }
    else if (fam === "fact") { L = 5; var st = x.int(1, 3), cur = st; t.push(cur); for (i = 2; t.length < L; i++) { cur *= i; t.push(cur); } }
    var miss = (d < 3 || fam === "alt") ? L - 1 : x.int(2, L - 1);
    var ans = t[miss], prev = t[miss > 0 ? miss - 1 : 0];
    return { cat: "sequence", type: "keypad", q: "q_seq", body: t.map(function (v, k) { return k === miss ? "?" : v; }).join(", "), ans: String(ans), tip: { k: "seq", fam: fam, rk: rk, prev: prev } };
  };

  var SYMSETS = [["🔺", "⬛", "🟢", "⭐"], ["🍎", "🍌", "🍇", "🍒"], ["🔑", "🔒", "🗝️", "🚪"], ["🕯️", "💀", "🦉", "🌙"], ["⚙️", "🔩", "🔧", "🧲"], ["🎲", "🎯", "🃏", "🎴"], ["👁️", "👄", "👂", "✋"], ["🐟", "🐸", "🐍", "🦂"]];
  GEN.sym = function (d, x) {
    var n = d < 3 ? 2 : d < 6 ? 3 : 4, syms = x.shuffle(x.pick(SYMSETS)).slice(0, n), vmax = 4 + d, v = [], lines = [];
    for (var i = 0; i < n; i++) v.push(x.int(i === 0 ? 2 : 1, vmax));
    if (d >= 4 && x.chance(0.5)) lines.push(syms[0] + " × " + syms[0] + " = " + v[0] * v[0]);
    else { var rep = x.int(2, 3), s0 = []; for (var r0 = 0; r0 < rep; r0++) s0.push(syms[0]); lines.push(s0.join(" + ") + " = " + v[0] * rep); }
    for (var j = 1; j < n; j++) {
      var p = syms[j - 1], c = syms[j], k = x.f();
      if (d >= 5 && k < 0.3) lines.push(p + " × " + c + " = " + v[j - 1] * v[j]);
      else if (k < 0.6 && v[j] > v[j - 1]) lines.push(c + " − " + p + " = " + (v[j] - v[j - 1]));
      else lines.push(p + " + " + c + " = " + (v[j - 1] + v[j]));
    }
    // final expression with + and × (normal precedence)
    var len = Math.max(2, Math.min(n + (d >= 7 ? 1 : 0) + (d < 3 ? 1 : 0), 4)), parts = [], ops = [];
    for (var q = 0; q < len; q++) { parts.push(x.int(0, n - 1)); if (q) ops.push(d >= 3 && x.chance(0.4) ? "×" : "+"); }
    if (parts.indexOf(n - 1) < 0) parts[len - 1] = n - 1;
    var sum = 0, prod = v[parts[0]];
    for (var w = 1; w < len; w++) { if (ops[w - 1] === "×") prod *= v[parts[w]]; else { sum += prod; prod = v[parts[w]]; } }
    sum += prod;
    var expr = syms[parts[0]]; for (var e = 1; e < len; e++) expr += " " + ops[e - 1] + " " + syms[parts[e]];
    if (lines.some(function (ln) { return ln.split(" = ")[0] === expr; }) || len < 2) return GEN.sym(d, x);
    lines.push(expr + " = ?");
    var sp = Math.max(4, Math.abs(Math.round(sum / 8)) || 4);
    return { cat: "logic", type: "keypad", q: "q_sym", body: lines.join("<br>"), ans: String(sum), tip: { k: "sym", first: lines[0], lo: sum - sp, hi: sum + sp } };
  };

  function toRoman(n) { var m = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]], s = ""; m.forEach(function (p) { while (n >= p[0]) { s += p[1]; n -= p[0]; } }); return s; }
  function revDigits(n) { return parseInt(String(n).split("").reverse().join(""), 10); }
  function dsum(n) { return String(n).split("").reduce(function (a, c) { return a + +c; }, 0); }
  GEN.code = function (d, x) {
    var vars = ["bin", "roman"]; if (d >= 2) vars.push("letters", "shift"); if (d >= 3) vars.push("rule");
    var kind = x.pick(vars);
    if (kind === "bin") { var bits = cap(3 + Math.floor(d / 2), 12), val = x.int(Math.pow(2, bits - 1), Math.pow(2, bits) - 1); return { cat: "cipher", type: "keypad", q: "q_binary", body: val.toString(2) + "₂", ans: String(val), tip: { k: "bin", bits: bits, even: val % 2 === 0, lo: Math.pow(2, bits - 1), hi: Math.pow(2, bits) - 1 } }; }
    if (kind === "roman") {
      var mx = cap(10 + d * 25, 3999);
      if (d >= 4 && x.chance(0.4)) { var a = x.int(1, Math.floor(mx / 2)), b = x.int(1, Math.floor(mx / 2)); var tot = a + b, sp = Math.max(6, Math.round(tot / 8) || 6); return { cat: "cipher", type: "keypad", q: "q_roman", body: toRoman(a) + " + " + toRoman(b) + " = ?", ans: String(tot), tip: { k: "roman", add: 1, lo: tot - sp, hi: tot + sp } }; }
      var r = x.int(Math.max(4, Math.floor(mx / 3)), mx), sp = Math.max(6, Math.round(r / 8) || 6); return { cat: "cipher", type: "keypad", q: "q_roman", body: toRoman(r) + " = ?", ans: String(r), tip: { k: "roman", add: 0, lo: r - sp, hi: r + sp } };
    }
    if (kind === "letters") { var len = cap(2 + Math.floor(d / 3), 7), w = "", s = 0, c0 = 0; for (var i = 0; i < len; i++) { var c = x.int(1, 26); if (!i) c0 = c; s += c; w += String.fromCharCode(64 + c); } return { cat: "cipher", type: "keypad", q: "q_letters", body: w + " → ?", ans: String(s), tip: { k: "letters", ch: w.charAt(0), n: c0, len: len, max: 26 * len } }; }
    if (kind === "shift") {
      var k = x.int(1, 9), L = cap(3 + Math.floor(d / 4), 7), mkNum = function () { var t = String(x.int(1, 9)); while (t.length < L) t += x.int(0, 9); return t; };
      var sh = function (t) { return t.split("").map(function (ch) { return (+ch + k) % 10; }).join(""); };
      var e1 = mkNum(), e2 = mkNum(), qn = mkNum();
      return { cat: "cipher", type: "keypad", q: "q_shift", body: e1 + " → " + sh(e1) + "<br>" + e2 + " → " + sh(e2) + "<br>" + qn + " → ?", ans: sh(qn), tip: { k: "shift", rk: k, a: qn.charAt(0), b: sh(qn).charAt(0) } };
    }
    // rule: f(n) from a family; examples must pin down a single answer
    var fams = [];
    for (var kk = 2; kk <= 9; kk++) for (var cc = -9; cc <= 9; cc++) fams.push({ f: (function (k2, c2) { return function (n) { return n * k2 + c2; }; })(kk, cc), id: "m" + kk + "_" + cc });
    for (var c3 = -9; c3 <= 9; c3++) fams.push({ f: (function (c4) { return function (n) { return n * n + c4; }; })(c3), id: "s" + c3 });
    fams.push({ f: revDigits, id: "rev" }); for (var k5 = 1; k5 <= 3; k5++) fams.push({ f: (function (k6) { return function (n) { return dsum(n) * k6; }; })(k5), id: "ds" + k5 });
    for (var tries = 0; tries < 40; tries++) {
      var rule = x.pick(fams), lo = d < 6 ? 2 : 10, hi = d < 6 ? 12 : 30 + d * 3;
      if (rule.id === "rev" || rule.id.indexOf("ds") === 0) { lo = 12; hi = 98 + d * 30; }
      var ex = [], seen = {};
      while (ex.length < 3) { var nn = x.int(lo, hi); if (!seen[nn] && nn % 10 !== 0) { seen[nn] = 1; ex.push(nn); } }
      var qv; do { qv = x.int(lo, hi); } while (seen[qv] || qv % 10 === 0);
      if (ex.some(function (e) { return rule.f(e) < 0; }) || rule.f(qv) < 0) continue;
      var answers = {};
      fams.forEach(function (fm) { if (ex.every(function (e) { return fm.f(e) === rule.f(e); })) answers[fm.f(qv)] = 1; });
      if (Object.keys(answers).length !== 1) continue;
      return { cat: "cipher", type: "keypad", q: "q_code", body: ex.map(function (e) { return e + " → " + rule.f(e); }).join("<br>") + "<br>" + qv + " → ?", ans: String(rule.f(qv)), tip: { k: "rule", id: rule.id, ex: ex[0] + " → " + rule.f(ex[0]), qv: qv } };
    }
    return GEN.code(Math.min(d, 2), x);
  };

  GEN.clock = function (d, x) {
    var h = x.int(1, 12), m;
    if (d <= 1) m = 0; else if (d === 2) m = x.pick([0, 30]); else if (d === 3) m = x.pick([0, 15, 30, 45]); else m = x.int(0, 11) * 5;
    if (d >= 6 && x.chance(0.55)) {
      var ah = x.int(1, cap(2 + Math.floor(d / 3), 11)), am = d >= 9 ? x.int(1, 59) : x.int(1, 11) * 5;
      var tot = (h % 12) * 60 + m + ah * 60 + am, rh = Math.floor(tot / 60) % 12, rm = tot % 60; if (rh === 0) rh = 12;
      return { cat: "clock", type: "keypad", q: "q_clock_add", qv: { h: ah, m: am }, body: clockSVG(h, m, 140), ans: String(rh * 100 + rm), tip: { k: "clock", add: 1, h: h, m: m, ah: ah, am: am, rm: rm } };
    }
    return { cat: "clock", type: "keypad", q: "q_clock", body: clockSVG(h, m, 140), ans: String(h * 100 + m), tip: { k: "clock", add: 0, h: h, m: m } };
  };

  var LET = "ABCDEFGHI";
  GEN.odd = function (d, x) {
    var n = d <= 3 ? 4 : d <= 6 ? 6 : 9, odd = x.int(0, n - 1), items = [], i;
    var chiral = ["flag", "key", "ell"], all = ["tri", "sq", "cir", "hex", "star", "arrow", "flag", "key", "moon", "ell"];
    var why = "shape";
    if (d <= 1) { var k1 = x.pick(all), k2; do { k2 = x.pick(all); } while (k2 === k1); for (i = 0; i < n; i++) items.push([i === odd ? k2 : k1, GOLD, 0, false]); }
    else if (d === 2) { why = "color"; var k = x.pick(all), c2 = x.pick([RED, BLUE, GREEN]); for (i = 0; i < n; i++) items.push([k, i === odd ? c2 : GOLD, 0, false]); }
    else if (d <= 5) { why = "turn"; var kc = x.pick(chiral.concat(["arrow"])), base = x.pick([0, 90, 180, 270]), delta = d === 3 ? 180 : x.pick([90, 270]); for (i = 0; i < n; i++) items.push([kc, GOLD, i === odd ? (base + delta) % 360 : base, false]); }
    else { why = "flip"; var km = x.pick(chiral), step = d >= 9 ? 45 : 90; for (i = 0; i < n; i++) items.push([km, GOLD, x.int(0, 360 / step - 1) * step, i === odd]); }
    var cols = n === 4 ? 4 : 3;
    var body = '<div class="vis-grid c' + cols + '">' + items.map(function (it, idx) { return '<div class="vis-cell"><span class="vis-lbl">' + LET[idx] + "</span>" + shapeSVG(it[0], it[1], it[2], it[3]) + "</div>"; }).join("") + "</div>";
    return { cat: "visual", type: "choice", q: "q_odd", body: body, opts: LET.slice(0, n).split(""), ans: String(odd), fixed: true, tip: { k: "odd", why: why, letter: LET[odd] } };
  };

  GEN.count = function (d, x) {
    var vars = ["fan", "grid", "dice", "stars"], kind = x.pick(vars), st = ' fill="none" stroke="' + GOLD + '" stroke-width="2.2"';
    if (kind === "fan") {
      var kmax = cap(1 + Math.floor(d / 2), 8), k = x.int(Math.max(1, kmax - 3), kmax), m = d >= 5 ? x.int(0, Math.min(2, Math.floor((d - 3) / 2))) : 0;
      var s = '<svg class="vis-diagram" viewBox="0 0 160 110" aria-hidden="true"><polygon points="80,10 150,100 10,100"' + st + "/>";
      for (var i = 1; i <= k; i++) s += '<line x1="80" y1="10" x2="' + (10 + 140 * i / (k + 1)).toFixed(1) + '" y2="100"' + st + "/>";
      for (var h = 1; h <= m; h++) { var y = 10 + 90 * h / (m + 1), half = 70 * (y - 10) / 90; s += '<line x1="' + (80 - half).toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + (80 + half).toFixed(1) + '" y2="' + y.toFixed(1) + '"' + st + "/>"; }
      // each horizontal band adds one triangle per pair of apex lines (k inner lines + 2 sides)
      return { cat: "visual", type: "keypad", q: "q_count_tri", body: s + "</svg>", ans: String((m + 1) * (k + 1) * (k + 2) / 2), tip: { k: "tri", rays: k, bands: m } };
    }
    if (kind === "grid") {
      var gmax = cap(2 + Math.floor(d / 3), 6), r = d >= 4 ? x.int(2, gmax) : gmax, c = d >= 4 ? x.int(2, gmax) : gmax;
      var cw = 90 / c, ch = 90 / r, sv = '<svg class="vis-diagram" viewBox="0 0 160 110" aria-hidden="true"><rect x="35" y="10" width="90" height="90"' + st + "/>";
      for (var j = 1; j < c; j++) sv += '<line x1="' + (35 + j * cw).toFixed(1) + '" y1="10" x2="' + (35 + j * cw).toFixed(1) + '" y2="100"' + st + "/>";
      for (var j2 = 1; j2 < r; j2++) sv += '<line x1="35" y1="' + (10 + j2 * ch).toFixed(1) + '" x2="125" y2="' + (10 + j2 * ch).toFixed(1) + '"' + st + "/>";
      if (r !== c) { // keep cells square so "squares" stays well defined
        var W = 90 * c / Math.max(r, c), H = 90 * r / Math.max(r, c), x0 = 80 - W / 2, y0 = 55 - H / 2, cs = W / c;
        sv = '<svg class="vis-diagram" viewBox="0 0 160 110" aria-hidden="true"><rect x="' + x0.toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + W.toFixed(1) + '" height="' + H.toFixed(1) + '"' + st + "/>";
        for (var a = 1; a < c; a++) sv += '<line x1="' + (x0 + a * cs).toFixed(1) + '" y1="' + y0.toFixed(1) + '" x2="' + (x0 + a * cs).toFixed(1) + '" y2="' + (y0 + H).toFixed(1) + '"' + st + "/>";
        for (var b = 1; b < r; b++) sv += '<line x1="' + x0.toFixed(1) + '" y1="' + (y0 + b * cs).toFixed(1) + '" x2="' + (x0 + W).toFixed(1) + '" y2="' + (y0 + b * cs).toFixed(1) + '"' + st + "/>";
      }
      var tot = 0; for (var q = 1; q <= Math.min(r, c); q++) tot += (r - q + 1) * (c - q + 1);
      return { cat: "visual", type: "keypad", q: "q_count_sq", body: sv + "</svg>", ans: String(tot), rc: [r, c], tip: { k: "sq", r: r, c: c, small: r * c } };
    }
    if (kind === "dice") { var nd = cap(2 + Math.floor(d / 3), 6), vals = []; for (var v = 0; v < nd; v++) vals.push(x.int(1, 6)); var totD = vals.reduce(function (a, b) { return a + b; }, 0), spD = Math.max(3, Math.round(totD / 5) || 3); return { cat: "visual", type: "keypad", q: "q_dots", body: diceSVG(vals), ans: String(totD), tip: { k: "dice", n: nd, one: vals[0], lo: totD - spD, hi: totD + spD } }; }
    var N = cap(6 + 2 * d, 34), cells = x.shuffle(Array.apply(null, Array(36)).map(function (_, i2) { return i2; })).slice(0, N), stars = 0, svg = '<svg class="vis-diagram wide" viewBox="0 0 240 240" aria-hidden="true">';
    cells.forEach(function (c) {
      var cx = (c % 6) * 40 + 20 + x.int(-6, 6), cy = Math.floor(c / 6) * 40 + 20 + x.int(-6, 6), kind2 = x.pick(["star", "star", "cir", "tri", d >= 5 ? "hex" : "sq"]), rot = d >= 4 ? x.int(0, 7) * 45 : 0, sc = d >= 6 ? 0.55 + x.f() * 0.25 : 0.75;
      if (kind2 === "star") stars++;
      svg += '<g transform="translate(' + (cx - 24 * sc) + " " + (cy - 24 * sc) + ") scale(" + sc.toFixed(2) + ')">' + shapeSVG(kind2, GOLD, rot).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "") + "</g>";
    });
    if (!stars) return GEN.count(d, x);
    var loS = Math.max(1, stars - Math.max(2, Math.ceil(stars / 5))), hiS = stars + Math.max(2, Math.ceil(stars / 5));
    return { cat: "visual", type: "keypad", q: "q_count_star", body: svg + "</svg>", ans: String(stars), tip: { k: "stars", lo: loS, hi: hiS } };
  };

  var MEMSYM = ["🔑", "🕯️", "💀", "🌙", "⭐", "🦉", "🔔", "🗝️", "🧪", "📜", "⚡", "👁️"];
  GEN.mem = function (d, x) {
    var len = cap(3 + Math.floor(d / 2), 10), ms = Math.max(1100, 1700 + len * 260 - d * 110);
    if (x.chance(0.25)) {
      var sl = cap(3 + Math.floor(d / 3), 8), seq = x.shuffle(MEMSYM).slice(0, sl), k = x.int(1, sl), right = seq[k - 1];
      var wrong = x.shuffle(seq.filter(function (s) { return s !== right; })).slice(0, 3), opts = x.shuffle([right].concat(wrong));
      return { cat: "memory", type: "choice", q: "q_mem_kth_sym", qv: { k: k }, body: "", mem: { show: seq.join(" "), ms: ms }, opts: opts, ans: String(opts.indexOf(right)), fixed: true, tip: { k: "mem", n: sl, first: seq[0] } };
    }
    var digs = []; for (var i = 0; i < len; i++) digs.push(x.int(i === 0 ? 1 : 0, 9));
    var kinds = ["code", "max", "kth"]; if (d >= 2) kinds.push("reverse", "sum"); if (d >= 4) kinds.push("count");
    var kind = x.pick(kinds), show = digs.join(" "), out;
    if (kind === "code") out = { q: "q_mem_code", ans: digs.join("") };
    else if (kind === "reverse") out = { q: "q_mem_reverse", ans: digs.slice().reverse().join("") };
    else if (kind === "sum") out = { q: "q_mem_sum", ans: String(digs.reduce(function (a, b) { return a + b; }, 0)) };
    else if (kind === "max") out = { q: "q_mem_max", ans: String(Math.max.apply(null, digs)) };
    else if (kind === "kth") { var kk = x.int(1, len); out = { q: "q_mem_kth", qv: { k: kk }, ans: String(digs[kk - 1]) }; }
    else { var dg = digs[x.int(0, len - 1)]; digs[x.int(0, len - 1)] = dg; show = digs.join(" "); out = { q: "q_mem_count", qv: { x: dg }, ans: String(digs.filter(function (z) { return z === dg; }).length) }; }
    return { cat: "memory", type: "keypad", q: out.q, qv: out.qv, body: "", mem: { show: show, ms: ms }, ans: out.ans, tip: { k: "mem", n: len, first: String(digs[0]) } };
  };

  function feedback(guess, secret) { var g = 0, y = 0; for (var i = 0; i < guess.length; i++) { if (guess[i] === secret[i]) g++; else if (secret.indexOf(guess[i]) >= 0) y++; } return g + "," + y; }
  var LOCK_CODES = {};
  function codesOf(L) {
    if (LOCK_CODES[L]) return LOCK_CODES[L];
    var out = [];
    (function rec(pre) { if (pre.length === L) { out.push(pre.slice()); return; } for (var dd = 0; dd <= 9; dd++) if (pre.indexOf(dd) < 0) { pre.push(dd); rec(pre); pre.pop(); } })([]);
    return (LOCK_CODES[L] = out);
  }
  GEN.lock = function (d, x) {
    var L = d < 6 ? 3 : 4, all = codesOf(L), maxClues = L === 3 ? 6 : 8;
    for (var attempt = 0; attempt < 30; attempt++) {
      var secret = all[x.int(0, all.length - 1)], cands = all, clues = [];
      var allowNothing = d < 8 ? 1 : 0;
      for (var it = 0; it < 200 && cands.length > 1 && clues.length < maxClues; it++) {
        var gs = all[x.int(0, all.length - 1)], fb = feedback(gs, secret);
        if (fb === L + ",0") continue;
        if (fb === "0,0") { if (allowNothing <= 0) continue; allowNothing--; }
        var next = cands.filter(function (c) { return feedback(gs, c) === fb; });
        if (next.length === cands.length) continue;
        if (next.length > cands.length * 0.75 && x.chance(0.6)) continue;
        cands = next; clues.push([gs, fb]);
      }
      if (cands.length !== 1) continue;
      var body = '<div class="lock-clues">' + clues.map(function (c) {
        var p = c[1].split(","), g = +p[0], y = +p[1], marks = "";
        for (var a = 0; a < g; a++) marks += "🟢"; for (var b = 0; b < y; b++) marks += "🟡"; if (!marks) marks = "❌";
        return '<div class="lock-row"><b>' + c[0].join(" ") + "</b><span>" + marks + "</span></div>";
      }).join("") + "</div>";
      var digs = [0,1,2,3,4,5,6,7,8,9].filter(function (d0) { return d0 !== secret[0]; });
      var decoy = x.shuffle(digs).slice(0, 2);
      return { cat: "lock", type: "keypad", q: "q_lock", qv: { n: L }, note: "lock_legend", body: body, ans: secret.join(""), tip: { k: "lock", n: L, pool: x.shuffle([secret[0]].concat(decoy)) } };
    }
    return GEN.lock(1, x);
  };

  var MRULES = [
    { id: "add", min: 1, f: function (a, b) { return a + b; } },
    { id: "sub", min: 2, f: function (a, b) { return a - b; } },
    { id: "mul", min: 3, f: function (a, b) { return a * b; }, small: true },
    { id: "ap", min: 4, f: function (a, b) { return 2 * b - a; } },
    { id: "addk", min: 4, k: [1, 9], f: function (a, b, k) { return a + b + k; } },
    { id: "addmul", min: 5, k: [2, 3], f: function (a, b, k) { return (a + b) * k; }, small: true },
    { id: "mulsub", min: 6, f: function (a, b) { return a * b - a; }, small: true },
    { id: "sqadd", min: 7, f: function (a, b) { return a * a + b; }, small: true },
    { id: "mulplus", min: 8, f: function (a, b) { return a * b + a + b; }, small: true }
  ];
  function expandRules() {
    var out = [];
    MRULES.forEach(function (r) { if (r.k) { for (var k = r.k[0]; k <= r.k[1]; k++) out.push({ id: r.id + k, min: r.min, small: r.small, f: (function (kk) { return function (a, b) { return r.f(a, b, kk); }; })(k) }); } else out.push(r); });
    return out;
  }
  var ALLRULES = expandRules();
  GEN.matrix = function (d, x) {
    var pool = ALLRULES.filter(function (r) { return r.min <= d; });
    for (var t = 0; t < 60; t++) {
      var rule = x.pick(pool), hi = rule.small ? 3 + Math.min(d, 9) : 4 + 2 * d, rows = [];
      for (var i = 0; i < 3; i++) { var a = x.int(1, hi), b = x.int(1, hi); if (rule.id === "sub" && b > a) { var tt = a; a = b; b = tt; } rows.push([a, b, rule.f(a, b)]); }
      if (rows.some(function (r) { return r[2] < 0; })) continue;
      var fits = ALLRULES.filter(function (r) { return r.f(rows[0][0], rows[0][1]) === rows[0][2] && r.f(rows[1][0], rows[1][1]) === rows[1][2]; });
      var answers = {}; fits.forEach(function (r) { answers[r.f(rows[2][0], rows[2][1])] = 1; });
      if (Object.keys(answers).length !== 1) continue;
      var body = '<div class="matrix">' + rows.map(function (r, ri) { return r.map(function (v, ci) { return "<span" + (ri === 2 && ci === 2 ? ' class="q"' : "") + ">" + (ri === 2 && ci === 2 ? "?" : v) + "</span>"; }).join(""); }).join("") + "</div>";
      return { cat: "matrix", type: "keypad", q: "q_matrix", body: body, ans: String(rows[2][2]), tip: { k: "matrix", rule: rule.id, a: rows[2][0], b: rows[2][1] } };
    }
    return GEN.matrix(1, x);
  };


  /* ======== reasoning generators (Infinite Reasoning mode; also used in Escape rooms) ======== */
  function perms(arr) {
    if (arr.length <= 1) return [arr.slice()];
    var out = [];
    arr.forEach(function (v, i) { var rest = arr.slice(0, i).concat(arr.slice(i + 1)); perms(rest).forEach(function (p) { out.push([v].concat(p)); }); });
    return out;
  }
  var PERM_CACHE = {};
  function permsN(n) { if (!PERM_CACHE[n]) { var a = []; for (var i = 0; i < n; i++) a.push(i); PERM_CACHE[n] = perms(a); } return PERM_CACHE[n]; }
  var LETTERS = "ABCDEFGH";

  /* ORDER / RANKING: clues "X > Y" (X ranks above Y). Ask who is at place p. Unique by brute force. */
  function orderSolve(k, clues) {   // returns list of rankings (pos[item]) consistent with clues
    return permsN(k).filter(function (pos) { return clues.every(function (c) { return orderOk(c, pos); }); });
  }
  function orderOk(c, pos) { return c.g ? pos[c.b] - pos[c.a] === c.g : pos[c.a] < pos[c.b]; }
  function orderUnique(k, clues, p) { var w = {}; orderSolve(k, clues).forEach(function (s) { w[s.indexOf(p)] = 1; }); var ks = Object.keys(w); return ks.length === 1 ? +ks[0] : -1; }
  function prune(clues, stillOk) {   // drop redundant clues (keeps the puzzle uniquely solvable, makes it tighter)
    for (var i = clues.length - 1; i >= 0; i--) { var c = clues.slice(0, i).concat(clues.slice(i + 1)); if (stillOk(c)) clues = c; }
    return clues;
  }
  GEN.order = function (d, x) {
    var k = cap(3 + Math.floor(d / 3), 7);
    for (var tries = 0; tries < 200; tries++) {
      var rank = x.shuffle(permsN(k)[0]);           // rank[i] = item at place i
      var pos = []; rank.forEach(function (it, p) { pos[it] = p; });
      var p = x.int(0, k - 1), clues = [], sols = permsN(k);
      var target = rank[p];
      var guard = 0;
      while (guard++ < 60) {
        var amb = {}; sols.forEach(function (s) { amb[s.indexOf(p)] = 1; });
        if (Object.keys(amb).length === 1) break;
        var a = x.int(0, k - 1), b = x.int(0, k - 1);
        if (a === b) continue;
        if (pos[a] > pos[b]) { var t = a; a = b; b = t; }
        var gap = pos[b] - pos[a];
        if (d < 4 && gap > 1 && x.chance(0.5)) continue;      // easy levels: mostly neighbours
        var c = { a: a, b: b, g: (d >= 6 && x.chance(0.25)) ? gap : 0 };
        if (clues.some(function (q) { return q.a === c.a && q.b === c.b; })) continue;
        clues.push(c);
        sols = sols.filter(function (s) { return orderOk(c, s); });
      }
      var who = {}; sols.forEach(function (s) { who[s.indexOf(p)] = 1; });
      if (Object.keys(who).length !== 1 || +Object.keys(who)[0] !== target) continue;
      if (d >= 3) clues = prune(clues, function (c) { return orderUnique(k, c, p) === target; });
      if (clues.length < Math.min(k - 1, 2 + Math.floor(d / 4))) continue;
      var lines = x.shuffle(clues).map(function (c) { return c.g ? LETTERS[c.b] + " = " + LETTERS[c.a] + " + " + c.g : LETTERS[c.a] + " &gt; " + LETTERS[c.b]; });
      var opts = []; for (var i = 0; i < k; i++) opts.push(LETTERS[i]);
      var wrongL = opts.filter(function (_, i) { return i !== target; });
      return { cat: "order", type: "choice", q: "q_order", qv: { p: p + 1 }, note: "order_legend", body: '<div class="logic-lines">' + lines.join("<br>") + "</div>", opts: opts, ans: String(target), fixed: true, clues: clues, k: k, tip: { k: "order", pos: p + 1, not: x.pick(wrongL) } };
    }
    return GEN.seq(d, x);
  };

  /* TRUTH-TELLER / LIAR: persons 1..n are 😇 (truth) or 🤥 (liar). Statements are symbolic. Answer: liar numbers ascending ("0" = none). */
  function liarEval(s, asg, n) {   // truth value of statement content under assignment (true = 😇)
    if (s.t === "is") return asg[s.y] === s.v;
    if (s.t === "same") return asg[s.y] === asg[s.z];
    if (s.t === "diff") return asg[s.y] !== asg[s.z];
    if (s.t === "count") { var c = 0; for (var i = 0; i < n; i++) if (!asg[i]) c++; return c === s.v; }
    return false;
  }
  function liarSolve(n, stmts) {
    var out = [];
    for (var m = 0; m < (1 << n); m++) {
      var asg = []; for (var i = 0; i < n; i++) asg.push(!!(m & (1 << i)));
      if (stmts.every(function (s) { return liarEval(s, asg, n) === asg[s.by]; })) out.push(asg);
    }
    return out;
  }
  GEN.liar = function (d, x) {
    var n = d < 4 ? 3 : d < 9 ? 4 : 5;
    for (var tries = 0; tries < 300; tries++) {
      var asg = []; for (var i = 0; i < n; i++) asg.push(x.chance(0.5));
      var stmts = [], order = x.shuffle(permsN(n)[0]);
      var want = n + (d >= 6 ? 1 : 0);
      for (var j = 0; j < want; j++) {
        var by = order[j % n], kind = x.pick(d < 3 ? ["is", "is", "same", "diff"] : ["is", "same", "diff", "count"]);
        var y = x.int(0, n - 1), z = x.int(0, n - 1), s;
        if (kind === "is") { if (y === by) y = (y + 1) % n; s = { t: "is", by: by, y: y, v: x.chance(0.5) }; }
        else if (kind === "count") s = { t: "count", by: by, v: x.int(0, n) };
        else { if (y === z) z = (z + 1) % n; s = { t: kind, by: by, y: y, z: z }; }
        // make the speaker's statement consistent with the hidden truth
        if (liarEval(s, asg, n) !== asg[by]) {
          if (s.t === "is") s.v = !s.v; else if (s.t === "same") s.t = "diff"; else if (s.t === "diff") s.t = "same";
          else { var c = 0; for (var q = 0; q < n; q++) if (!asg[q]) c++; s.v = asg[by] ? c : (c + 1 + x.int(0, n - 1)) % (n + 1); if (s.v === c && !asg[by]) s.v = (c + 1) % (n + 1); }
        }
        stmts.push(s);
      }
      var sols = liarSolve(n, stmts);
      if (sols.length !== 1) continue;
      var liars = []; sols[0].forEach(function (t, k) { if (!t) liars.push(k + 1); });
      var sym = function (b) { return b ? "😇" : "🤥"; };
      var lines = stmts.map(function (s) {
        var who = "<b>" + (s.by + 1) + "</b>: ";
        if (s.t === "is") return who + (s.y + 1) + " = " + sym(s.v);
        if (s.t === "same") return who + (s.y + 1) + " = " + (s.z + 1);
        if (s.t === "diff") return who + (s.y + 1) + " ≠ " + (s.z + 1);
        return who + "🤥 × " + s.v;
      });
      var truth = []; for (var ti = 0; ti < n; ti++) if (asg[ti]) truth.push(ti + 1);
      return { cat: "liar", type: "keypad", q: "q_liar", note: "liar_legend", body: '<div class="logic-lines">' + lines.join("<br>") + "</div>", ans: liars.length ? liars.join("") : "0", stmts: stmts, n: n, tip: { k: "liar", n: n, nLiar: liars.length, truth: truth[0] || 0, liar: liars[0] || 0 } };
    }
    return GEN.seq(d, x);
  };

  /* SYLLOGISM: sets are emoji; premises All/No/Some/Some-not; "is the conclusion definitely true?" Model checking over Venn regions. */
  var SYL_SETS = ["🐱", "🌳", "🔴", "⭐", "🎩", "🐟"];
  function sylHolds(f, model, nS) {   // model: bitmask of non-empty regions; region r = bitset of membership
    var any = function (pred) { for (var r = 0; r < (1 << nS); r++) if ((model >> r) & 1 && pred(r)) return true; return false; };
    var A = 1 << f.a, B = 1 << f.b;
    if (f.t === "all") return !any(function (r) { return (r & A) && !(r & B); });
    if (f.t === "no") return !any(function (r) { return (r & A) && (r & B); });
    if (f.t === "some") return any(function (r) { return (r & A) && (r & B); });
    return any(function (r) { return (r & A) && !(r & B); });   // somenot
  }
  function sylModels(nS, prem) {
    var out = [], R2 = 1 << (1 << nS);
    for (var m = 0; m < R2; m++) {
      var ok = true;
      for (var s = 0; s < nS && ok; s++) { var hit = false; for (var r = 0; r < (1 << nS); r++) if ((m >> r) & 1 && (r & (1 << s))) { hit = true; break; } ok = hit; }   // every set non-empty
      if (ok && prem.every(function (f) { return sylHolds(f, m, nS); })) out.push(m);
    }
    return out;
  }
  function sylValidBrute(nS, prem, concl) {   // exhaustive (used by tests for 3 sets)
    var ms = sylModels(nS, prem);
    return ms.length > 0 && ms.every(function (m) { return sylHolds(concl, m, nS); });
  }
  /* fast exact check: universal premises fix the allowed regions; existential needs pick one region each */
  function regProp(f, r) { var A = r & (1 << f.a), B = r & (1 << f.b); return f.t === "some" || f.t === "no" ? !!(A && B) : !!(A && !B); }
  function sylAnalyse(nS, prem, concl) {
    var allowed = [];
    for (var r = 0; r < (1 << nS); r++) if (prem.every(function (f) { return (f.t === "all" || f.t === "no") ? !regProp(f, r) : true; })) allowed.push(r);
    var reqs = prem.filter(function (f) { return f.t === "some" || f.t === "somenot"; }).map(function (f) { return function (r) { return regProp(f, r); }; });
    for (var s2 = 0; s2 < nS; s2++) (function (b) { reqs.push(function (r) { return !!(r & b); }); })(1 << s2);
    var sat = reqs.every(function (q) { return allowed.some(q); });
    if (!sat) return { sat: false, valid: false };
    var valid;
    if (concl.t === "all" || concl.t === "no") valid = !allowed.some(function (r) { return regProp(concl, r); });
    else valid = reqs.some(function (q) { return !allowed.some(function (r) { return q(r) && !regProp(concl, r); }); });
    return { sat: true, valid: valid };
  }
  function sylValid(nS, prem, concl) { var a = sylAnalyse(nS, prem, concl); return a.sat && a.valid; }
  GEN.syllog = function (d, x) {
    var nS = d < 6 ? 3 : 4, nP = d < 3 ? 2 : d < 6 ? 2 + (x.chance(0.5) ? 1 : 0) : 3 + (d >= 10 ? 1 : 0);
    var kinds = d < 3 ? ["all", "all", "no", "some"] : ["all", "no", "some", "somenot"];
    var sets = x.shuffle(SYL_SETS).slice(0, nS);
    var wantYes = x.chance(0.5);
    for (var tries = 0; tries < 300; tries++) {
      var chain = x.shuffle(permsN(nS)[0]), prem = [];
      for (var i = 0; i < nP; i++) {
        var a = chain[i % nS], b = chain[(i + 1) % nS];
        if (i >= nS - 1) { a = x.int(0, nS - 1); b = (a + x.int(1, nS - 1)) % nS; }
        prem.push({ t: x.pick(kinds), a: a, b: b });
      }
      if (!sylAnalyse(nS, prem, prem[0]).sat) continue;
      var ca = chain[0], cb = chain[Math.min(nP, nS - 1)];
      var concl = { t: x.pick(kinds), a: x.chance(0.5) ? ca : cb, b: 0 }; concl.b = concl.a === ca ? cb : ca;
      var valid = sylValid(nS, prem, concl);
      if (valid !== wantYes) continue;
      var line = function (f) { return "{{s_" + f.t + "|" + sets[f.a] + "|" + sets[f.b] + "}}"; };
      return { cat: "syllog", type: "choice", q: "q_syl", body: '<div class="logic-lines">' + prem.map(line).join("<br>") + '</div><div class="syl-concl">➜ ' + line(concl) + "</div>",
        opts: ["@r_yes", "@r_no"], ans: valid ? "0" : "1", fixed: true, prem: prem, concl: concl, nS: nS, tip: { k: "syl" } };
    }
    return GEN.seq(d, x);
  };

  /* GRID LOGIC (mini zebra): people A.. own one item of each category; clues "A ↔ 🐱", "A ✗ ☕", "🐱 ↔ ☕", "🐱 ✗ ☕". */
  var GRID_CATS = [["🐱", "🐶", "🐟", "🐦", "🐢"], ["☕", "🍵", "🥛", "🧃", "🥤"], ["🔴", "🔵", "🟢", "🟡", "🟣"]];
  function gridSolve(n, nc, clues) {
    var P = permsN(n), out = [];
    // assignment: for each category c, perm[c][person] = item index
    function rec(c, acc) {
      if (c === nc) { if (clues.every(function (q) { return gridOk(q, acc); })) out.push(acc.slice()); return; }
      for (var i = 0; i < P.length; i++) { acc.push(P[i]); rec(c + 1, acc); acc.pop(); if (out.length > 1) return; }
    }
    rec(0, []);
    return out;
  }
  function gridSolveAll(n, nc, clues) {
    var P = permsN(n), out = [];
    (function rec(c, acc) {
      if (c === nc) { if (clues.every(function (q) { return gridOk(q, acc); })) out.push(acc.slice()); return; }
      for (var i = 0; i < P.length; i++) { acc.push(P[i]); rec(c + 1, acc); acc.pop(); }
    })(0, []);
    return out;
  }
  function gridOk(q, acc) {   // q: {p:person|-1, c1, i1, c2, i2, neg}
    var who1 = q.p >= 0 ? q.p : acc[q.c1].indexOf(q.i1);
    var who2 = acc[q.c2].indexOf(q.i2);
    return q.neg ? who1 !== who2 : who1 === who2;
  }
  GEN.grid = function (d, x) {
    var n = d < 7 ? 3 : 4, nc = d < 4 ? 1 : 2;
    if (d >= 12) nc = 3;
    if (n === 4 && nc === 3) nc = 2;
    for (var tries = 0; tries < 200; tries++) {
      var sol = []; for (var c = 0; c < nc; c++) sol.push(x.shuffle(permsN(n)[0]));
      var clues = [], guard = 0, sols = null;
      var askC = x.int(0, nc - 1), askI = x.int(0, n - 1), askP = sol[askC].indexOf(askI);
      while (guard++ < 40) {
        var c2 = x.int(0, nc - 1), i2 = x.int(0, n - 1), owner = sol[c2].indexOf(i2), q;
        if (nc > 1 && x.chance(0.4)) { var c1 = (c2 + 1 + x.int(0, nc - 2)) % nc, other = x.int(0, n - 1); q = { p: -1, c1: c1, i1: other, c2: c2, i2: i2, neg: sol[c1][owner] !== other }; }
        else { var pp = x.int(0, n - 1); q = { p: pp, c2: c2, i2: i2, neg: pp !== owner }; }
        if (!q.neg && x.chance(d < 3 ? 0.2 : 0.7)) continue;    // prefer negative clues as d rises
        if (q.c2 === askC && q.i2 === askI && (!q.neg || d >= 4)) continue;   // never state the answer; from d4 never mention the asked item
        if (d >= 4 && q.p < 0 && q.c1 === askC && q.i1 === askI) continue;
        if (clues.some(function (o) { return JSON.stringify(o) === JSON.stringify(q); })) continue;
        clues.push(q);
        sols = gridSolveAll(n, nc, clues);
        var whoSet = {}; sols.forEach(function (s) { whoSet[s[askC].indexOf(askI)] = 1; });
        if (Object.keys(whoSet).length === 1) break;
      }
      if (!sols || !sols.length) continue;
      var ws = {}; sols.forEach(function (s) { ws[s[askC].indexOf(askI)] = 1; });
      if (Object.keys(ws).length !== 1 || +Object.keys(ws)[0] !== askP) continue;
      clues = prune(clues, function (c) { var w = {}; gridSolveAll(n, nc, c).forEach(function (s) { w[s[askC].indexOf(askI)] = 1; }); var k2 = Object.keys(w); return k2.length === 1 && +k2[0] === askP; });
      if (clues.length < 2) continue;
      var sym = function (c, i) { return GRID_CATS[c][i]; };
      var lines = clues.map(function (q) { return (q.p >= 0 ? "<b>" + LETTERS[q.p] + "</b>" : sym(q.c1, q.i1)) + (q.neg ? " ✗ " : " ↔ ") + sym(q.c2, q.i2); });
      var items = []; for (var cc = 0; cc < nc; cc++) items.push(GRID_CATS[cc].slice(0, n).join(" "));
      var opts = []; for (var k = 0; k < n; k++) opts.push(LETTERS[k]);
      return { cat: "grid", type: "choice", q: "q_grid", qv: { x: sym(askC, askI) }, note: "grid_legend",
        body: '<div class="grid-items">' + opts.join(" ") + " · " + items.join(" · ") + '</div><div class="logic-lines">' + lines.join("<br>") + "</div>",
        opts: opts, ans: String(askP), fixed: true, clues: clues, n: n, nc: nc, askC: askC, askI: askI,
        tip: { k: "grid", item: sym(askC, askI), not: opts[(askP + 1) % n] } };
    }
    return GEN.seq(d, x);
  };

  var TYPES = ["arith", "seq", "sym", "code", "clock", "odd", "count", "mem", "lock", "matrix", "order", "liar", "syllog", "grid"];
  var REASON_TYPES = ["seq", "matrix", "lock", "code", "sym", "order", "liar", "syllog", "grid"];
  var MIN_D = { lock: 2, matrix: 1, liar: 2, grid: 2 };
  function typesFor(d) { return TYPES.filter(function (t) { return (MIN_D[t] || 1) <= d; }); }
  var cache = {}, cacheN = 0;
  function make(type, d, seed) {
    var id = "g." + type + "." + d + "." + seed;
    if (cache[id]) return cache[id];
    var x = R(mk(seed ^ hash(type) ^ Math.imul(d, 2654435761)));
    var p = GEN[type](d, x);
    p.id = id; p.d = d; p.kind = "gen"; p.langs = null; p.gtype = type;
    if (cacheN++ > 400) { cache = {}; cacheN = 0; }
    cache[id] = p;
    return p;
  }
  function fromId(id) {
    var parts = id.split(".");
    if (parts[0] !== "g" || !GEN[parts[1]]) return null;
    return make(parts[1], parseInt(parts[2], 10), parseInt(parts[3], 10));
  }
  return { GEN: GEN, R: R, mk: mk, hash: hash, MIN_D: MIN_D, cache: function () { cache = {}; cacheN = 0; }, TYPES: TYPES, REASON_TYPES: REASON_TYPES, orderSolve: orderSolve, gridSolveAll: gridSolveAll, liarSolve: liarSolve, sylValid: sylValid, sylValidBrute: sylValidBrute, sylModels: sylModels, gridSolve: gridSolve, typesFor: typesFor, make: make, fromId: fromId, clockSVG: clockSVG, shapeSVG: shapeSVG, feedback: feedback, codesOf: codesOf, ALLRULES: ALLRULES, toRoman: toRoman };
});
