/* node test.js — i18n, puzzle bank, procedural generators (validity, uniqueness, difficulty progression),
 * engine v4 (endless, hearts, modifiers), multiplayer logic, Infinite Reasoning core (progress persistence, tiered clues). */
"use strict";
var I = require("./i18n.js"), P = require("./puzzles.js"), L = require("./logic.js"), G = require("./gen.js"), RZ = require("./reason.js");
var QUICK = process.argv.indexOf("--quick") >= 0;
var fails = 0, passes = 0;
function ok(cond, msg) { if (cond) passes++; else { fails++; console.error("FAIL:", msg); } }
function section(n) { console.log("— " + n); }
function seeded(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

section("i18n completeness (5 languages)");
var enKeys = Object.keys(I.S.en);
ok(enKeys.length > 150, "en has many keys");
function ph(s) { return (s.match(/\{\w+\}/g) || []).sort().join(","); }
P.LANG_CODES.forEach(function (l) {
  ok(!!I.S[l], "table " + l);
  enKeys.forEach(function (k) {
    var v = I.S[l][k];
    ok(typeof v === "string" && v.trim().length > 0, l + " missing/empty key " + k);
    if (typeof v === "string") ok(ph(v) === ph(I.S.en[k]), l + " placeholder mismatch " + k);
  });
  Object.keys(I.S[l]).forEach(function (k) { ok(k in I.S.en, l + " has extra key " + k); });
  ok(I.NAMES[l].length === 8, l + " has 8 names");
  // every attribute/fact key exists
  L.ATTR_KEYS.forEach(function (a) { L.ATTRS[a].forEach(function (v) { ok(!!I.S[l]["v_" + a + "_" + v] && !!I.S[l]["f_" + a + "_" + v], l + " attr " + a + v); }); });
  for (var c = 0; c < 6; c++) ok(!!I.S[l]["ch" + c] && !!I.S[l]["chs" + c], l + " chamber " + c);
  Object.keys(L.MODS).forEach(function (m) { ok(!!I.S[l]["m_" + m] && !!I.S[l]["md_" + m], l + " modifier text " + m); });
  G.TYPES.forEach(function (t) { var p = G.make(t, 6, 1); ok(!!I.S[l]["cat_" + p.cat], l + " category " + p.cat); });
});
ok(I.t("ml", "pinN", { n: 3 }) === "പിൻ 3", "t() substitution");
ok(I.t("xx", "appName") === I.S.en.appName, "fallback to en");

section("puzzle bank per language");
P.LANG_CODES.forEach(function (l) {
  var ids = P.idsForLang(l), c = P.counts(l);
  ok(ids.length >= 110, l + " has >=110 puzzles (" + ids.length + ")");
  [1, 2, 3].forEach(function (d) { ok(ids.filter(function (id) { return P.difficulty(id) === d; }).length >= 20, l + " enough difficulty " + d); });
  ok((c.byCat.riddle || 0) >= 37 && (c.byCat.word || 0) >= 20, l + " riddles/words present");
  ok(P.handFor(l, false).length >= 60, l + " handwritten >= 60 (" + P.handFor(l, false).length + ")");
  var rnd = seeded(99);
  ids.forEach(function (id) {
    var p = P.get(id), perm = P.makePerm(id, rnd), v = P.view(id, l, perm);
    ok(typeof v.q === "string" && v.q.length > 3 && v.q.indexOf("q_") !== 0, l + " " + id + " question text");
    if (p.type === "choice") {
      ok(v.options.length === 4, id + " has 4 options");
      var labels = v.options.map(function (o) { return o.label; });
      ok(labels.every(function (x) { return x && String(x).trim(); }), l + " " + id + " options non-empty");
      ok(new Set(labels).size === 4, l + " " + id + " options unique");
      ok(new Set(v.options.map(function (o) { return o.k; })).size === 4, id + " option keys unique");
      ok(P.check(id, P.answerOf(id)), id + " answer checks");
      var w = P.wrongOf(id, rnd); ok(w !== P.answerOf(id) && !P.check(id, w), id + " wrongOf is wrong");
    } else if (p.type === "keypad") {
      ok(/^\d+$/.test(P.answerOf(id)), id + " numeric answer");
      var wk = P.wrongOf(id, rnd); ok(!P.check(id, wk), id + " keypad wrong differs");
      ok(P.check(id, "0" + P.answerOf(id)), id + " leading zero tolerated");
    } else if (p.type === "tiles") {
      ok(v.tiles.map(function (t) { return t.label; }).join("") !== P.answerOf(id), l + " " + id + " scrambled not identity");
      var sorted = v.tiles.slice().sort(function (a, b) { return a.i - b.i; }).map(function (t) { return t.label; }).join("");
      ok(sorted === P.answerOf(id) && P.check(id, sorted), l + " " + id + " tiles rebuild answer");
      ok(p.langs.length === 1 && p.langs[0] === l, id + " scramble single language");
    }
  });
});
// spot-check maths independently
function evalExpr(s) { return Function("return (" + s.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/= \?/, "").replace(/(\d)²/g, "$1**2").replace(/(\d)⁵/g, "$1**5").replace(/½/g, "0.5").replace(/¼/g, "0.25") + ")")(); }
P.ids.filter(function (id) { return /^calc/.test(id) && P.get(id).body.indexOf("…") < 0; }).forEach(function (id) {
  ok(String(evalExpr(P.get(id).body)) === P.answerOf(id), "calc verified " + id + " " + P.get(id).body);
});
ok(P.answerOf("clk3") === "915" && P.answerOf("clk4") === "1245", "clock answers");
ok(P.handFor("ml", true).every(function (id) { return P.get(id).langs.length === 5; }), "multiplayer pool only uses all-language puzzles");

/* ================= procedural generators ================= */
section("procedural generators: validity + independent answer checks");
function strip(h) { return String(h).replace(/<br>/g, "\n").replace(/<[^>]+>/g, " ").replace(/&gt;/g, ">"); }
function lockCheck(p) {
  var rows = [], re = /<b>([\d ]+)<\/b><span>([^<]*)<\/span>/g, m;
  while ((m = re.exec(p.body))) rows.push({ g: m[1].replace(/ /g, ""), fb: ((m[2].match(/🟢/g) || []).length) + "," + ((m[2].match(/🟡/g) || []).length) });
  var n = rows[0].g.length, sols = G.codesOf(n).filter(function (c) { var s = c.join ? c.join("") : String(c); return rows.every(function (r) { return G.feedback(r.g, s) === r.fb; }); });
  return sols.length === 1 && (sols[0].join ? sols[0].join("") : String(sols[0])) === p.ans;
}
function matrixCheck(p) {
  var v = (p.body.match(/<span[^>]*>([^<]*)<\/span>/g) || []).map(function (x) { return x.replace(/<[^>]+>/g, ""); }).map(Number);
  var fits = G.ALLRULES.filter(function (r) { return r.f(v[0], v[1]) === v[2] && r.f(v[3], v[4]) === v[5]; });
  var ans = {}; fits.forEach(function (r) { ans[r.f(v[6], v[7])] = 1; });
  return Object.keys(ans).length === 1 && Object.keys(ans)[0] === p.ans;
}
function memCheck(p) {
  if (p.type === "choice") { var seq = p.mem.show.split(" "); return p.opts[+p.ans] === seq[p.qv.k - 1]; }
  var dg = p.mem.show.split(" ").map(Number);
  switch (p.q) {
    case "q_mem_code": return P.check(p.id, dg.join(""));
    case "q_mem_reverse": return P.check(p.id, dg.slice().reverse().join(""));
    case "q_mem_sum": return +p.ans === dg.reduce(function (a, b) { return a + b; }, 0);
    case "q_mem_max": return +p.ans === Math.max.apply(null, dg);
    case "q_mem_kth": return +p.ans === dg[p.qv.k - 1];
    case "q_mem_count": return +p.ans === dg.filter(function (z) { return z === p.qv.x; }).length;
  }
  return false;
}
function orderCheck(p) { var w = {}; G.orderSolve(p.k, p.clues).forEach(function (s) { w[s.indexOf(p.qv.p - 1)] = 1; }); return Object.keys(w).length === 1 && Object.keys(w)[0] === p.ans; }
function liarCheck(p) { var s = G.liarSolve(p.n, p.stmts); if (s.length !== 1) return false; var l = []; s[0].forEach(function (t, i) { if (!t) l.push(i + 1); }); return (l.join("") || "0") === p.ans; }
function gridCheck(p) { var w = {}; G.gridSolveAll(p.n, p.nc, p.clues).forEach(function (s) { w[s[p.askC].indexOf(p.askI)] = 1; }); return Object.keys(w).length === 1 && Object.keys(w)[0] === p.ans; }
function sylCheck(p) { var v = p.nS === 3 ? G.sylValidBrute(3, p.prem, p.concl) : G.sylValid(p.nS, p.prem, p.concl); return (v ? "0" : "1") === p.ans; }
var DS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 20, 25, 30, 40, 60, 100];
var SEEDS = QUICK ? 25 : 70, genCount = 0, fallbacks = {};
G.TYPES.forEach(function (t) {
  DS.forEach(function (d) {
    var sigs = {};
    for (var s = 1; s <= SEEDS; s++) {
      var seed = s * 104729 + d * 7, id = "g." + t + "." + d + "." + seed, p = P.get(id);
      genCount++;
      if (p.gtype !== t || !p.ans) { ok(false, id + " shape"); continue; }
      ok(P.check(id, p.ans), id + " answer checks");
      ok(p.ans.length < 40, id + " answer length");
      if (p.type === "keypad") { ok(/^\d+$/.test(p.ans), id + " numeric answer " + p.ans); ok(!P.check(id, P.wrongOf(id, Math.random)), id + " wrong differs"); }
      if (p.type === "choice") {
        var n = p.opts.length, ai = +p.ans; ok(ai >= 0 && ai < n && new Set(p.opts).size === n, id + " choice options valid");
        ok(!P.check(id, String((ai + 1) % n)), id + " other options wrong");
      }
      var v = P.view(id, P.LANG_CODES[s % 5], null);
      ok(v.q && v.q.indexOf("q_") !== 0 && v.body.indexOf("{{") < 0, id + " renders");
      var same = P.get(id); ok(same.ans === p.ans && same.body === p.body, id + " deterministic");
      var pc = p.cat;
      if (pc !== { arith: "math", seq: "sequence", sym: "logic", code: "cipher", clock: "clock", odd: "visual", count: "visual", mem: "memory", lock: "lock", matrix: "matrix", order: "order", liar: "liar", syllog: "syllog", grid: "grid" }[t]) { fallbacks[t] = (fallbacks[t] || 0) + 1; continue; }
      if (t === "arith") ok(String(evalExpr(p.body)) === p.ans, id + " arith verified " + p.body);
      if (t === "lock") ok(lockCheck(p), id + " lock unique (brute force)");
      if (t === "matrix") ok(matrixCheck(p), id + " matrix single answer over all rules");
      if (t === "mem") ok(memCheck(p), id + " memory derivation");
      if (t === "clock") { var h = Math.floor(+p.ans / 100), mi = +p.ans % 100; ok(h >= 1 && h <= 12 && mi < 60, id + " clock format"); }
      if (t === "count" && p.q === "q_count_sq") { var rc = p.rc, tq = 0; for (var qq = 1; qq <= Math.min(rc[0], rc[1]); qq++) tq += (rc[0] - qq + 1) * (rc[1] - qq + 1); ok(String(tq) === p.ans, id + " squares formula"); }
      if (t === "count" && p.q === "q_count_tri") { var apex = (p.body.match(/x1="80" y1="10"/g) || []).length, hz = (p.body.match(/<line/g) || []).length - apex; ok(String((hz + 1) * (apex + 1) * (apex + 2) / 2) === p.ans, id + " triangle count formula"); }
      if (t === "count" && p.q === "q_count_star") ok((p.body.match(/points="24,6 29,18/g) || []).length === +p.ans, id + " star count");
      if (t === "code" && p.q === "q_binary") ok(String(parseInt(strip(p.body).replace("₂", ""), 2)) === p.ans, id + " binary");
      if (t === "order") ok(orderCheck(p), id + " ranking unique");
      if (t === "liar") ok(liarCheck(p), id + " liar assignment unique");
      if (t === "grid") ok(gridCheck(p), id + " grid unique");
      if (t === "syllog") ok(sylCheck(p), id + " syllogism validity");
      sigs[p.q + JSON.stringify(p.qv || 0) + p.body + (p.mem ? p.mem.show : "")] = 1;
    }
    if (d >= (t === "count" ? 4 : 3) && t !== "clock") ok(Object.keys(sigs).length >= SEEDS * 0.6, t + " d" + d + " variety (" + Object.keys(sigs).length + "/" + SEEDS + ")");
  });
});
Object.keys(fallbacks).forEach(function (t) { ok(fallbacks[t] <= DS.length * SEEDS * 0.02, t + " rarely falls back (" + fallbacks[t] + ")"); });
console.log("  generated & verified " + genCount + " puzzles; fallbacks:", JSON.stringify(fallbacks));
// fast syllogism checker equals exhaustive model checking (3 sets)
var sylMis = 0; for (var sy = 0; sy < 2000; sy++) { var sp = G.make("syllog", 1 + sy % 5, sy + 1); if (sp.cat === "syllog" && G.sylValid(3, sp.prem, sp.concl) !== G.sylValidBrute(3, sp.prem, sp.concl)) sylMis++; }
ok(sylMis === 0, "fast syllogism checker == brute force (" + sylMis + " mismatches)");

section("difficulty progression (sizes grow with d)");
function avg(t, d, f) { var s = 0, n = 30; for (var i = 1; i <= n; i++) s += f(G.make(t, d, i * 31 + 5)); return s / n; }
function nonDecreasing(arr) { for (var i = 1; i < arr.length; i++) if (arr[i] + 1e-9 < arr[i - 1]) return false; return true; }
var prog = {
  arith: function (p) { return Math.max.apply(null, (p.body.match(/\d+/g) || [0]).map(Number)); },
  mem: function (p) { return p.mem.show.split(" ").length; },
  lock: function (p) { return p.ans.length; },
  order: function (p) { return p.k || 3; },
  liar: function (p) { return p.n || 3; },
  grid: function (p) { return (p.n || 3) * (p.nc || 1); },
  syllog: function (p) { return (p.nS || 3) * 10 + (p.prem ? p.prem.length : 2); },
  count: function (p) { return +p.ans; }
};
Object.keys(prog).forEach(function (t) {
  var pts = [1, 3, 6, 10, 15, 25].map(function (d) { return avg(t, d, prog[t]); });
  ok(pts[pts.length - 1] > pts[0], t + " harder at high d (" + pts.map(function (x) { return x.toFixed(1); }).join(" → ") + ")");
  if (t !== "arith" && t !== "count") ok(nonDecreasing(pts), t + " size never shrinks as d rises");
});
ok(G.typesFor(1).length < G.typesFor(6).length, "more puzzle types unlock as d rises");
var lim1 = RZ.timeLimit("g.seq.1.5"), lim20 = RZ.timeLimit("g.seq.20.5"); ok(lim20 > lim1, "reasoning timer grows with difficulty");

/* ================= engine v4 ================= */
section("case generation & evidence (300 seeds)");
for (var seed = 1; seed <= (QUICK ? 100 : 300); seed++) {
  var g = L.createGame({ lang: P.LANG_CODES[seed % 5], seed: seed });
  var sus = g.suspects.map(function (id) { return L.seat(g, id); }), facts = g.facts, mind = L.seat(g, g.mindId);
  ok(g.seats.length === 5 && sus.length === 4 && facts.length === 5, "shape " + seed);
  ok(facts.every(function (f) { return mind.attrs[f.cat] === f.val; }), "facts true about Mind " + seed);
  var c1 = L.candidatesAfter(sus, facts, 1), c3 = L.candidatesAfter(sus, facts, 3), c5 = L.candidatesAfter(sus, facts, 5);
  ok(c1.length >= 3 && c3.length >= 2, "mystery holds " + seed);
  ok(c5.length === 1 && c5[0].id === g.mindId, "unique Mind after 5 facts " + seed);
  ok(new Set(g.evidence.map(function (e) { return e.kind; })).size === 5, "5 evidence kinds " + seed);
  g.evidence.forEach(function (e) {
    if (e.kind === "cipher") { var map = {}; e.key.forEach(function (k) { map[k[0]] = String(k[1]); }); ok(e.code.map(function (c) { return map[c]; }).join("") === e.ans, "cipher " + seed); }
    if (e.kind === "tap") ok(e.groups.join("") === e.ans, "tap " + seed);
    if (e.kind === "photo") ok(e.start.join(",") !== e.ans, "photo " + seed);
    if (e.kind === "print") ok(e.cands.filter(function (c) { return c.join() === e.target.join(); }).length === 1, "print " + seed);
  });
}

section("story + endless playthroughs");
function runRoom(st, opts) {
  var guard = 0, tampers = 0;
  while (st.status === "playing") {
    if (++guard > 5000) { ok(false, "room stuck"); return -1; }
    if (st.tamper) { tampers++; var r = L.answerTamper(st, st.tamper.ans); ok(r.correct, "tamper ok"); if (r.cleared) ok(r.cleared !== st.mindId, "bonus never clears Mind"); continue; }
    st.room.slots.forEach(function (s, i) {
      if (!L.canAnswer(st, i)) return;
      if (opts && opts.ask && !L.hasMod(st, "blind")) { st.room.lastHelpAt = -1e9; var b = L.bots(st)[i % 4]; if (b) ok(L.askHelp(st, i, b.id).ok, "hint"); }
      ok(L.submitAnswer(st, i, P.answerOf(s.pid)).correct, "correct accepted " + s.pid);
    });
    L.tick(st, 500);
    if (L.allSolved(st)) L.unlockChamber(st);
  }
  return tampers;
}
var totalT = 0, seen = 0, dupes = 0;
for (var s2 = 1; s2 <= (QUICK ? 10 : 30); s2++) {
  var st = L.createGame({ lang: P.LANG_CODES[s2 % 5], seed: s2 * 7 }), used = {};
  for (var room = 0; room < 16 && st.status !== "ended"; room++) {
    if (st.status === "map") ok(L.enterRoom(st).ok, "enter room " + room);
    ok(st.status === "playing" && st.room.d >= 1, "playing room " + room);
    st.room.slots.forEach(function (s) { seen++; var k = P.get(s.pid).gtype ? JSON.stringify([P.get(s.pid).q, P.get(s.pid).qv, P.get(s.pid).body]) : s.pid; if (used[k]) dupes++; used[k] = 1; });
    var depthBefore = st.depth;
    totalT += runRoom(st, { ask: s2 % 3 === 0 });
    if (st.status === "evidence") { ok(!L.solveEvidence(st, "x").correct, "wrong evidence rejected"); ok(L.solveEvidence(st, L.currentEvidence(st).ans).correct, "evidence"); ok(L.continueToMap(st).ok, "to perk"); }
    if (st.status === "accuse") {
      var cons = st.suspects.filter(function (id) { return L.consistent(st, id); });
      ok(cons.length === 1 && cons[0] === st.mindId, "evidence board identifies Mind");
      var right = s2 % 2 === 0, target = right ? st.mindId : st.suspects.filter(function (id) { return id !== st.mindId; })[0];
      var ac = L.accuse(st, target); ok(ac.ok && ac.caught === right && st.status === "reveal", "accusation → reveal");
      ok(L.goDeeper(st).ok && st.status === "perk", "go deeper → card pick");
    }
    if (st.status === "perk") { ok(st.perk.cards.length === 3 && new Set(st.perk.cards).size === 3, "3 distinct cards"); var rp = L.pickPerk(st, s2 % 3); ok(rp.ok, "pick card"); }
    ok(st.depth === depthBefore + 1, "depth advanced");
    var rt = L.deserialize(L.serialize(st)); ok(rt && JSON.stringify(rt) === JSON.stringify(st), "JSON roundtrip"); st = rt;
  }
  ok(st.depth >= 16 && st.status === "playing", "reached endless depth 16 (" + st.depth + ")");
  ok(st.room.d > L.CHAMBERS.length, "endless rooms are harder (d=" + st.room.d + ")");
}
ok(totalT > 5, "tamper events occur (" + totalT + ")");
ok(dupes / seen < 0.01, "no repeated puzzles within a run (" + dupes + "/" + seen + ")");
var e1 = L.createGame({ seed: 9, mode: "endless" }); ok(e1.depth === 6 && e1.noCase, "quick endless mode starts in endless");
ok(L.baseD({ depth: 30 }) > L.baseD({ depth: 10 }) && L.baseD({ depth: 10 }) > L.baseD({ depth: 0 }), "difficulty rises with depth");

section("hearts, timer, blackout");
var hb = L.createGame({ seed: 12345, mode: "endless" }); L.enterRoom(hb);
var h0 = hb.hearts, tm = hb.room.timeLeft;
L.tick(hb, 1000); ok(hb.room.timeLeft === tm - 1000, "timer counts down");
L.tick(hb, hb.room.timeLeft + 10); ok(hb.hearts === h0 - 1 && hb.room.timeLeft > 0, "time out costs a life and refills time");
var hi = hb.room.slots.findIndex(function (s) { return s.owner === "H"; }), before = hb.room.slots[hi].pid;
for (var f = 0; f < hb.room.maxFuses; f++) L.submitAnswer(hb, hi, "99999999");
ok(hb.hearts === h0 - 2 && hb.room.fuses === hb.room.maxFuses && hb.room.slots[hi].pid !== before, "blackout: life lost, fuses refilled, puzzle rerolled");
L.tick(hb, hb.room.timeLeft + 10);
ok(hb.status === "ended" && hb.result.runOver, "0 lives → run over");
var sw = L.createGame({ seed: 3, mode: "endless" }); L.enterRoom(sw); var swi = sw.room.slots.findIndex(function (s) { return s.owner === "H"; });
ok(L.swapPuzzle(sw, swi).ok && L.swapPuzzle(sw, swi).ok && !L.swapPuzzle(sw, swi).ok, "swap limit");
var hc = L.createGame({ seed: 3 }); L.enterRoom(hc); var hci = hc.room.slots.findIndex(function (s) { return s.owner === "H"; });
ok(L.askHelp(hc, hci, L.bots(hc)[0].id).ok && !L.askHelp(hc, hci, L.bots(hc)[1].id).ok, "help cooldown");
var honest = 0, honestN = 0, mindT = 0, mindN = 0;
for (var k = 0; k < 300; k++) {
  var g2 = L.createGame({ seed: 5000 + k }); L.enterRoom(g2);
  var si = g2.room.slots.findIndex(function (s) { return s.owner === "H"; });
  L.bots(g2).forEach(function (bt) {
    g2.room.lastHelpAt = -1e9;
    var h = L.askHelp(g2, si, bt.id).hint, ans = P.answerOf(h.pid), tr;
    if (h.key === "hSure") tr = P.check(h.pid, h.val); else if (h.key === "hNot") tr = !P.check(h.pid, h.val);
    else if (h.key === "hEven") tr = parseInt(ans, 10) % 2 === 0; else if (h.key === "hOdd") tr = parseInt(ans, 10) % 2 === 1; else tr = h.val === P.firstTile(h.pid);
    if (bt.id === g2.mindId) { mindN++; if (tr) mindT++; } else { honestN++; if (tr) honest++; }
  });
}
ok(honest === honestN, "honest teammates never lie (" + honest + "/" + honestN + ")");
ok(mindT / mindN < 0.45, "Mind usually lies (" + mindT + "/" + mindN + ")");

section("modifiers");
function fresh() { var x = L.createGame({ seed: 77 }); return x; }
var m = fresh(); L.applyMod(m, "time"); L.enterRoom(m); var t1 = m.room.timeMax;
var m2 = fresh(); L.enterRoom(m2); ok(t1 === m2.room.timeMax + 30000, "time: +30s per room");
m = fresh(); L.applyMod(m, "fuse"); L.enterRoom(m); ok(m.room.maxFuses === L.MAX_FUSES + 1, "fuse: +1");
m = fresh(); L.applyMod(m, "fuse"); L.applyMod(m, "fuse"); ok(!L.eligible(m, "fuse"), "fuse capped at 2");
m = fresh(); var hh = m.hearts; L.applyMod(m, "heart"); ok(m.hearts === hh + 1 && !m.mods.length, "heart: instant +1");
m.hearts = L.MAX_HEARTS; ok(!L.eligible(m, "heart"), "heart not offered at max");
m = fresh(); L.applyMod(m, "skip"); L.enterRoom(m); var ski = m.room.slots.findIndex(function (s) { return s.owner === "H"; });
ok(L.useSkip(m, ski).ok && m.room.slots[ski].solved && m.tokens.skip === 0 && !L.useSkip(m, ski).ok, "skip token cracks one pin once");
m = fresh(); L.applyMod(m, "oracle"); L.enterRoom(m);
var oi = m.room.slots.findIndex(function (s) { return s.owner === "H"; }), allTrue = true;
for (var q = 0; q < 3; q++) { m.room.lastHelpAt = -1e9; var oh = L.askHelp(m, oi, m.mindId).hint; if (!oh.oracle || oh.lie || oh.key !== "hSure" || !P.check(oh.pid, oh.val)) allTrue = false; }
ok(allTrue && m.tokens.oracle === 0, "oracle: 3 hints true even from the Mind");
m = fresh(); L.applyMod(m, "swap"); L.enterRoom(m); ok(m.room.swaps === 4, "swap: +2");
m = fresh(); L.applyMod(m, "slow"); L.enterRoom(m); var sl0 = m.room.timeLeft; L.tick(m, 1000); ok(Math.abs(sl0 - m.room.timeLeft - 700) < 1, "slow: timer 30% slower");
m = fresh(); var inn = L.innocentsLeft(m).length; var rr = L.applyMod(m, "reveal"); ok(rr.cleared && rr.cleared !== m.mindId && L.innocentsLeft(m).length === inn - 1, "reveal clears an innocent");
m = fresh(); m.depth = 10; var d0 = L.roomD(m); L.applyMod(m, "easy"); ok(L.roomD(m) === d0 - 2, "easy: -2 difficulty");
m = fresh(); m.depth = 10; L.applyMod(m, "double"); ok(L.roomD(m) === d0 + 2 && L.multiplier(m) === 2, "double: +2 d, x2");
m = fresh(); hh = m.hearts; L.applyMod(m, "glass"); ok(m.hearts === hh - 1 && L.multiplier(m) === 2, "glass: -1 life, x2");
m = fresh(); m.hearts = 1; ok(!L.eligible(m, "glass"), "glass never offered at 1 life");
m = fresh(); L.applyMod(m, "blind"); L.enterRoom(m); ok(L.askHelp(m, 0, L.bots(m)[0].id).blind, "blind: no hints");
m = fresh(); L.applyMod(m, "dark"); ok(L.memMs(m, 2000) < 2000, "dark: shorter memory flash");
m = fresh(); hh = m.hearts; var t0r = (function () { var z = fresh(); L.enterRoom(z); return z.room.timeMax; })(); L.applyMod(m, "rush"); L.enterRoom(m); ok(m.hearts === hh + 1 && m.room.timeMax < t0r, "rush: less time, +1 life");
m = fresh(); L.applyMod(m, "double"); ok(m.mods[0].left === 3, "duration set"); L.ageMods(m); L.ageMods(m); ok(m.mods.length === 1, "still active after 2 rooms"); L.ageMods(m); ok(m.mods.length === 0, "expires after 3 rooms");
m = fresh(); L.applyMod(m, "time"); for (var a2 = 0; a2 < 10; a2++) L.ageMods(m); ok(m.mods.length === 1, "permanent mods stay");
m = fresh(); L.applyMod(m, "double"); L.applyMod(m, "blind"); ok(L.multiplier(m) === 3, "multipliers stack");
var cardStats = { curse: 0, n: 0 };
for (var cs = 1; cs <= 300; cs++) { var cg = L.createGame({ seed: cs }); var cards = L.dealCards(cg); ok(cards.length === 3 && new Set(cards).size === 3 && cards.every(function (c) { return L.eligible(cg, c); }), "deal 3 eligible unique"); cardStats.n++; if (cards.some(function (c) { return L.CURSES.indexOf(c) >= 0; })) cardStats.curse++; }
ok(cardStats.curse > 120 && cardStats.curse < 240, "about 60% of picks offer a risk card (" + cardStats.curse + "/300)");
var sc = L.createGame({ seed: 8, mode: "endless" }); L.enterRoom(sc); var sci = sc.room.slots.findIndex(function (s) { return s.owner === "H"; });
var pts1 = L.submitAnswer(sc, sci, P.answerOf(sc.room.slots[sci].pid)).pts; ok(pts1 === Math.round(10 * sc.room.slots[sci].d), "points = 10 x difficulty");

/* ================= multiplayer logic ================= */
section("multiplayer (host-authoritative engine)");
var HS = [{ uid: "u1", name: "Anu" }, { uid: "u2", name: "Binu" }, { uid: "u3", name: "Chinnu" }, { uid: "u4", name: "Devi" }];
var mpg = L.createGame({ seed: 4242, humans: HS, mp: true, humanMind: true });
ok(L.humans(mpg).length === 4 && mpg.seats.length === 6, "4 humans + 2 bots");
ok(L.mindUid(mpg) !== null && HS.some(function (h) { return h.uid === L.mindUid(mpg); }), "Mind is a real player");
ok(mpg.suspects.length === 6, "all seats are suspects when the Mind can be human");
var mpCase = L.candidatesAfter(mpg.suspects.map(function (id) { return L.seat(mpg, id); }), mpg.facts, 5); ok(mpCase.length === 1 && mpCase[0].id === mpg.mindId, "evidence still pins the human Mind");
var noHM = L.createGame({ seed: 4242, humans: HS.slice(0, 2), mp: true, humanMind: true }); ok(noHM.mindIsBot, "human Mind needs 3+ players");
L.enterRoom(mpg);
ok(L.roomCfg(mpg).mine === 2 + 3, "more players → more pins");
var hp = mpg.room.slots.findIndex(function (s) { return s.owner === "H"; }), hpid = mpg.room.slots[hp].pid;
L.claim(mpg, hp, "u2");
var first = L.submitAnswer(mpg, hp, P.answerOf(hpid), "u1"), second = L.submitAnswer(mpg, hp, P.answerOf(hpid), "u3");
ok(first.correct && first.stole && !second.ok && second.already, "first correct answer wins the pin; steal bonus when claimed by another");
ok(mpg.players.u1.cracks === 1 && mpg.players.u1.steals === 1 && mpg.feed[mpg.feed.length - 1].key === "mpCracked", "race feed + stats");
var mindU = L.mindUid(mpg), detU = HS.filter(function (h) { return h.uid !== mindU; })[0].uid;
var hp2 = mpg.room.slots.findIndex(function (s, i) { return s.owner === "H" && !s.solved; });
ok(L.mislead(mpg, hp2, mindU).ok && mpg.hints[hp2].lie && !L.mislead(mpg, hp2, detU).ok, "only the Mind can mislead");
ok(L.tip(mpg, hp2, "42", detU).ok && mpg.hints[hp2].val === "42", "players can share a clue");
ok(!L.corrupt(mpg, detU).ok && L.corrupt(mpg, mindU).ok && !L.corrupt(mpg, mindU).ok && mpg.room.tamperPlanned, "corrupt: Mind only, once per room, fails at the door");
mpg.online = ["u1", "u2", "u3", "u4"];
var late = L.addHuman(mpg, "u5", "Eli"); ok(late.ok && L.humanSeat(mpg, "u5") && L.seat(mpg, late.seat).id !== mpg.mindId, "late joiner takes a bot seat");
ok(L.addHuman(mpg, "u5", "Eli").back, "reconnect keeps the same seat");
ok(L.kick(mpg, "u5").ok && !L.humanSeat(mpg, "u5") && L.leaderboard(mpg).every(function (r) { return r.uid !== "u5"; }), "kick removes player");
// perk votes
var pv = L.createGame({ seed: 5, humans: HS.slice(0, 3), mp: true }); pv.online = ["u1", "u2", "u3"]; pv.status = "playing"; pv.room = { slots: [], timeLeft: 1000 }; pv.clock = 0;
pv.status = "perk"; pv.perk = { cards: ["time", "fuse", "double"], votes: {}, deadline: 25000 };
ok(L.pickPerk(pv, 1, "u1").waiting && L.pickPerk(pv, 2, "u2").waiting, "waits for all players");
var pr = L.pickPerk(pv, 1, "u3"); ok(pr.ok && pr.applied.id === "fuse", "majority card applied");
var pv2 = L.createGame({ seed: 6, humans: HS.slice(0, 3), mp: true }); pv2.online = ["u1", "u2", "u3"]; pv2.status = "perk"; pv2.perk = { cards: ["time", "swap", "slow"], votes: { u2: 2 }, deadline: 1000 }; pv2.clock = 0;
L.tick(pv2, 1500); ok(pv2.lastPerk === "slow", "vote deadline resolves");
// accusation votes exclude the Mind
var av = L.createGame({ seed: 4242, humans: HS, mp: true, humanMind: true }); av.online = HS.map(function (h) { return h.uid; }); av.status = "accuse"; av.vote = null;
var avMind = L.mindUid(av), dets = HS.filter(function (h) { return h.uid !== avMind; });
ok(L.accuse(av, "b0", avMind).waiting, "Mind's vote doesn't end voting");
L.accuse(av, av.mindId, dets[0].uid); L.accuse(av, av.mindId, dets[1].uid); var avr = L.accuse(av, "b0", dets[2].uid);
ok(avr.ok && avr.caught && av.status === "reveal" && av.players[avMind].score === 0, "plurality vote catches the human Mind");
// fairness: same seed → same puzzles for both teams
var tA = L.createGame({ seed: 999, humans: [HS[0]], mp: true }), tB = L.createGame({ seed: 999, humans: [HS[1]], mp: true });
L.enterRoom(tA); L.enterRoom(tB); ok(JSON.stringify(tA.room.slots.map(function (s) { return s.pid; })) === JSON.stringify(tB.room.slots.map(function (s) { return s.pid; })), "same seed → identical puzzles for every team");

/* ================= Infinite Reasoning core ================= */
section("Infinite Reasoning: progression, scoring, crowns, persistence");
function MemStore() { var d = {}; return { getItem: function (k) { return k in d ? d[k] : null; }, setItem: function (k, v) { d[k] = String(v); }, _d: d }; }
var store = MemStore(), pr1 = RZ.newProfile("Amal", 123);
ok(RZ.levelD(1) === 1 && RZ.levelD(57) === 57, "difficulty = level, unbounded");
var lastD = 0, okRise = true, types = {};
for (var lv = 1; lv <= 120; lv++) {
  var id = RZ.currentId(pr1, "en"), pz = P.get(id);
  if (!P.isGen(id)) ok(P.FUN_CATS.indexOf(pz.cat) >= 0 && pz.kind === "fun", "mixer item is a fun item " + id);
  else {
    if (pz.d < lastD) okRise = false; lastD = pz.d; types[pz.gtype] = 1;
    ok(G.REASON_TYPES.indexOf(pz.gtype) >= 0, "reasoning type " + id);
  }
  var resp = RZ.answer(pr1, P.answerOf(id), 4000);
  ok(resp.correct && pr1.level === lv + 1, "level advances " + lv);
}
ok(okRise, "reasoning difficulty never drops across levels");
ok(Object.keys(types).length >= 8, "many reasoning types appear (" + Object.keys(types).join(",") + ")");
ok(pr1.crowns.indexOf("bronze") >= 0 && pr1.crowns.indexOf("silver") >= 0 && pr1.crowns.indexOf("gold") >= 0 && pr1.crowns.indexOf("diamond") >= 0, "crowns at 10/25/50/100");
ok(pr1.badges.indexOf("s100") >= 0 && pr1.bestStreak === 120, "streak badges");
ok(RZ.crownsFor(301).indexOf("mythic300") >= 0 && RZ.crownsFor(201).indexOf("mythic200") >= 0, "mythic crown every 100 levels after 100");
// wrong + timeout
var pr2 = RZ.newProfile("B", 5), idA = RZ.currentId(pr2);
RZ.answer(pr2, P.answerOf(RZ.currentId(pr2)), 3000); RZ.answer(pr2, P.answerOf(RZ.currentId(pr2)), 3000);
var w = RZ.answer(pr2, "99999999", 1000); ok(!w.correct && pr2.streak === 0 && pr2.level === 3, "wrong: streak resets, same level");
var idB = RZ.currentId(pr2); RZ.timeout(pr2); ok(RZ.currentId(pr2) !== idB && pr2.level === 3, "timeout: new puzzle, same level");
void idA;
// scoring
ok(RZ.scoreFor(10, 1000, 60000, 0) > RZ.scoreFor(10, 50000, 60000, 0), "faster = more points");
ok(RZ.scoreFor(20, 5000, 60000, 0) > RZ.scoreFor(5, 5000, 60000, 0), "harder = more points");
ok(RZ.scoreFor(10, 5000, 60000, 10) > RZ.scoreFor(10, 5000, 60000, 0), "streak bonus");
ok(RZ.scoreFor(10, 70000, 60000, 0) === 100, "no negative speed bonus");
// best time per level
var pr3 = RZ.newProfile("C", 77), l1 = RZ.currentId(pr3);
RZ.answer(pr3, P.answerOf(l1), 9000); ok(pr3.best[1] === 9000, "best time stored");
pr3.level = 1; pr3.attempt = 0; var again = RZ.answer(pr3, P.answerOf(RZ.currentId(pr3)), 5000); ok(again.newBest && pr3.best[1] === 5000, "faster replay sets new best");
pr3.level = 1; RZ.answer(pr3, P.answerOf(RZ.currentId(pr3)), 8000); ok(pr3.best[1] === 5000, "slower replay keeps best");
// persistence: save, reload, continue next day — harder
RZ.save(store, pr1); var back = RZ.load(store);
ok(back && back.level === pr1.level && back.points === pr1.points && JSON.stringify(back.best) === JSON.stringify(pr1.best), "profile persists in local storage");
ok(RZ.currentId(back) === RZ.currentId(pr1), "same next puzzle after reload");
ok(P.get(RZ.currentId(back)).d > P.get("g.seq.1.1").d, "returning player continues at a harder level");
ok(RZ.load(MemStore()) === null, "empty store → no profile");
var bad = MemStore(); bad.setItem(RZ.KEY, "{oops"); ok(RZ.load(bad) === null, "corrupt save ignored");
// daily login streak
var pd = RZ.newProfile("D", 1);
ok(RZ.touchDay(pd, "2026-12-01").streak === 1, "first day");
ok(RZ.touchDay(pd, "2026-12-01").same && pd.days.streak === 1, "same day doesn't double count");
RZ.touchDay(pd, "2026-12-02"); var t3 = RZ.touchDay(pd, "2026-12-03"); ok(pd.days.streak === 3 && t3.badges.indexOf("d3") >= 0, "3-day streak badge");
RZ.touchDay(pd, "2026-12-05"); ok(pd.days.streak === 1 && pd.days.best === 3, "missed day resets streak, best kept");
ok(RZ.prevDay("2027-01-01") === "2026-12-31" && RZ.prevDay("2028-03-01") === "2028-02-29", "date math across month/year/leap");
// daily challenge
var dA = RZ.dailyIds("2026-12-05"), dB = RZ.dailyIds("2026-12-05"), dC = RZ.dailyIds("2026-12-06");
ok(JSON.stringify(dA) === JSON.stringify(dB) && JSON.stringify(dA) !== JSON.stringify(dC) && dA.length === RZ.DAILY_N, "daily challenge: same for everyone per day, changes daily");
ok(dA.every(function (id, i) { return i === 0 || P.get(id).d > P.get(dA[i - 1]).d; }), "daily puzzles get harder");
var pdc = RZ.newProfile("E", 2); RZ.touchDay(pdc, "2026-12-05");
ok(!RZ.dailyAnswer(pdc, "2026-12-05", "99999999", 1000).correct, "daily wrong answer rejected");
dA.forEach(function (id, i) { var r = RZ.dailyAnswer(pdc, "2026-12-05", P.answerOf(id), 5000); ok(r.correct && (i < RZ.DAILY_N - 1 ? !r.done : r.done), "daily step " + i); });
ok(pdc.daily.done && pdc.daily.score > 0 && !RZ.dailyAnswer(pdc, "2026-12-05", "1", 1).ok, "daily completes once per day");
RZ.touchDay(pdc, "2026-12-06"); ok(!pdc.daily.done && pdc.daily.idx === 0, "new day → new daily challenge");


section("tiered clues: texts, deductions, level gating");
ok(RZ.clueTiers(1).join(",") === "easy,medium,hard" && RZ.clueTiers(10).length === 3, "levels 1-10: all three tiers");
ok(RZ.clueTiers(11).join(",") === "medium,hard" && RZ.clueTiers(25).length === 2, "levels 11-25: medium+hard");
ok(RZ.clueTiers(26).join(",") === "hard" && RZ.clueTiers(50).length === 1, "levels 26-50: hard only");
ok(RZ.clueTiers(51).length === 0 && RZ.clueTiers(100).length === 0, "levels 51+: no clues");
ok(RZ.clueLocked("easy", 11) === "easy" && RZ.clueLocked("medium", 11) === null && RZ.clueLocked("hard", 40) === null, "lock flags by tier");
ok(RZ.clueLocked("medium", 26) === "medium" && RZ.clueLocked("easy", 51) === "all", "later locks");
ok(RZ.clueCost("hard", 10) < RZ.clueCost("medium", 10) && RZ.clueCost("medium", 10) < RZ.clueCost("easy", 10), "easy costs most, hard least");
ok(RZ.clueCost("hard", 10) === Math.max(1, Math.round(10 * 10 * 0.15)), "hard cost is 15% of base 10d");
var full = RZ.scoreFor(10, 1000, 60000, 0);
ok(RZ.scoreAfterClues(full, ["hard"], 10) === full - RZ.clueCost("hard", 10), "one clue deducts its cost");
ok(RZ.scoreAfterClues(full, ["hard", "medium", "easy"], 10) === Math.max(0, full - RZ.clueCost("hard", 10) - RZ.clueCost("medium", 10) - RZ.clueCost("easy", 10)), "cumulative deduction");
ok(RZ.scoreAfterClues(5, ["easy", "medium", "hard"], 1) === 0, "score never goes below the floor of 0");
var pc = RZ.newProfile("Clue", 9), tid = RZ.currentId(pc);
var t1 = RZ.takeClue(pc, [], "hard", pc.level, P.get(tid).d);
ok(t1.ok && t1.taken.join(",") === "hard" && pc.cluesUsed === 1, "take hard clue");
ok(!RZ.takeClue(pc, t1.taken, "hard", pc.level).ok, "cannot take the same clue twice");
pc.level = 12;
ok(!RZ.takeClue(pc, [], "easy", 12).ok, "easy locked at level 12");
pc.level = 51;
ok(!RZ.takeClue(pc, [], "hard", 51).ok, "all locked at 51");
// scoring with clues, clean bests
var ps = RZ.newProfile("S", 3), sid = RZ.currentId(ps);
var rClean = RZ.answer(ps, P.answerOf(sid), 8000, []);
ok(rClean.correct && rClean.clean && rClean.pts === rClean.raw && ps.cleanSolved === 1 && ps.bestClean[1] === 8000, "no-clue solve recorded as clean");
ps.level = 1; ps.attempt = 0;
var rHint = RZ.answer(ps, P.answerOf(RZ.currentId(ps)), 4000, ["hard"]);
ok(rHint.correct && !rHint.clean && rHint.pts < rHint.raw && ps.best[1] === 4000 && ps.bestClean[1] === 8000, "clued faster time beats best but clean best kept");
// every generator type, many seeds, all langs: 3 non-empty graded clues
var typesChecked = {};
G.TYPES.forEach(function (t) {
  var seeds = QUICK ? [1, 7, 19] : [1, 3, 7, 11, 19, 29, 41, 77, 99, 123];
  var ds = QUICK ? [2, 6, 12] : [1, 2, 4, 6, 8, 12, 20];
  ds.forEach(function (d) {
    if ((G.typesFor(d).indexOf(t) < 0)) return;
    seeds.forEach(function (sd) {
      var id = "g." + t + "." + d + "." + sd;
      P.LANG_CODES.forEach(function (l) {
        var c = P.clues(id, l);
        ok(c && c.hard && c.medium && c.easy, l + " " + id + " has 3 clues");
        ok(c.hard !== c.medium && c.medium !== c.easy && c.hard !== c.easy, l + " " + id + " clues are distinct");
        var ans = String(P.answerOf(id));
        ["hard", "medium"].forEach(function (tier) {
          var tokens = c[tier].split(/\s+/);
          ok(tokens.indexOf(ans) < 0, l + " " + id + " " + tier + " does not state the answer");
        });
      });
      typesChecked[t] = 1;
    });
  });
});
ok(Object.keys(typesChecked).length === G.TYPES.length, "all generator types produce clues");
// handwritten puzzles in every available language
P.LANG_CODES.forEach(function (l) {
  P.idsForLang(l).forEach(function (id) {
    var c = P.clues(id, l);
    ok(c.hard && c.medium && c.easy, l + " handwritten " + id + " has 3 clues");
    ok(c.hard !== c.medium && c.medium !== c.easy, l + " handwritten " + id + " clues distinct");
  });
});
// i18n keys for clue UI exist
["r_clue", "r_clueEasy", "r_clueMed", "r_clueHard", "r_clueCost", "r_clueLockEasy", "r_clueLockMed", "r_clueLockAll", "r_noClue", "b_clean", "mpReact"].forEach(function (k) {
  P.LANG_CODES.forEach(function (l) { ok(!!I.S[l][k], l + " has " + k); });
});

/* ================= fun content (kadamkatha, riddles, tricks, emoji…) + content mixer ================= */
section("fun content: items valid in every language");
var funMin = { en: 150, ml: 150, ta: 60, te: 60, kn: 60 };
P.LANG_CODES.forEach(function (l) {
  var ids = P.funIds(l);
  ok(ids.length >= funMin[l], l + " has >= " + funMin[l] + " fun items (" + ids.length + ")");
  var cats = {}; ids.forEach(function (id) { cats[P.get(id).cat] = (cats[P.get(id).cat] || 0) + 1; });
  ok(Object.keys(cats).length >= (l === "en" || l === "ml" ? 8 : 6), l + " covers many fun categories (" + JSON.stringify(cats) + ")");
  ids.forEach(function (id) {
    var pz = P.get(id), t = pz.t[l];
    ok(pz.kind === "fun" && P.FUN_CATS.indexOf(pz.cat) >= 0, l + " " + id + " valid category");
    ok(pz.d >= 1 && pz.d <= 5, l + " " + id + " difficulty 1-5");
    ok(t.length === 5 && t.every(function (x) { return typeof x === "string" && x.trim().length > 0; }), l + " " + id + " has question + 4 options");
    var opts = t.slice(1); ok(opts.filter(function (o, i) { return opts.indexOf(o) === i; }).length === 4, l + " " + id + " options are distinct");
    ok(P.answerOf(id) === "0" && P.check(id, "0") && !P.check(id, "1") && !P.check(id, "2") && !P.check(id, "3"), l + " " + id + " has exactly one correct answer");
    ok(pz.rev[l] && pz.rev[l].length > 3, l + " " + id + " has a reveal line");
    var c = P.clues(id, l);
    ok(c.hard && c.medium && c.easy && c.hard !== c.medium && c.medium !== c.easy && c.hard !== c.easy, l + " " + id + " has 3 distinct graded clues");
    var correct = t[1];
    if (correct.length >= 5 && pz.cat !== "odd" && pz.cat !== "emoji" && pz.cat !== "rebus") ok(c.hard.indexOf(correct) < 0, l + " " + id + " hard clue does not give the answer away");
    var v = P.view(id, l, null);
    ok(v.type === "choice" && v.options.length === 4 && v.q === t[0] && v.options.some(function (o) { return o.label === correct && P.check(id, o.k); }), l + " " + id + " view shows the right option");
    ok(P.reveal(id, l) === pz.rev[l], l + " " + id + " reveal readable");
  });
});
ok(P.funIds("en").every(function (id) { return !P.handFor("en", true).some(function (h) { return h === id; }); }), "fun items are not in Escape Mode's puzzle hand");
P.LANG_CODES.forEach(function (l) {
  P.FUN_CATS.forEach(function (c) { ["cat_" + c].forEach(function (k) { ok(!!I.S[l][k], l + " has label " + k); }); });
});

section("content mixer: categories alternate, ~45% fun, rising difficulty, no repeats");
[["en", 1], ["ml", 7], ["ta", 42], ["te", 99], ["kn", 2026], ["en", 31337], ["ml", 5]].forEach(function (cfg) {
  var l = cfg[0], seed = cfg[1], pm = RZ.newProfile("M", seed), seq = [], ids = [], funN = 0, tierEarly = [], tierLate = [], rr = 1;
  for (var lv = 1; lv <= 160; lv++) {
    var id = RZ.currentId(pm, l), pz = P.get(id), key = P.isGen(id) ? pz.gtype : pz.cat;
    seq.push(key); ids.push(id);
    if (!P.isGen(id)) { funN++; if (lv <= 10) tierEarly.push(pz.d); if (lv >= 60 && lv <= 120) tierLate.push(pz.d); }
    else ok(pz.d === RZ.levelD(lv), l + " seed " + seed + " reasoning difficulty equals level " + lv);
    ok(RZ.answer(pm, P.answerOf(id), 5000).correct, l + " mixer item solvable at level " + lv);
  }
  var maxRun = 1, run = 1; for (var i = 1; i < seq.length; i++) { run = seq[i] === seq[i - 1] ? run + 1 : 1; if (run > maxRun) maxRun = run; }
  ok(maxRun <= 2, l + " seed " + seed + ": same type never more than twice in a row (max run " + maxRun + ")");
  var share = funN / 160; ok(share >= 0.38 && share <= 0.52, l + " seed " + seed + ": fun share " + (share * 100).toFixed(0) + "% within 40-50%");
  for (var w = 0; w + 20 <= 160; w += 20) { var f20 = seq.slice(w, w + 20).filter(function (k) { return P.FUN_CATS.indexOf(k) >= 0; }).length; ok(f20 >= 5 && f20 <= 13, l + " seed " + seed + " window " + w + ": " + f20 + "/20 fun"); }
  ok(ids.every(function (id, k) { return k === 0 || ids[k - 1] !== id; }), l + " seed " + seed + ": no immediate repeat");
  var funIds160 = ids.filter(function (id) { return !P.isGen(id); });
  var seenRun = {}, earlyRepeat = 0;   // an item may only come back after every item of its category was shown
  funIds160.forEach(function (id) {
    var c = P.get(id).cat, pool = P.funIds(l, c);
    if (seenRun[id] && !pool.every(function (x) { return seenRun[x]; })) earlyRepeat++;
    if (pool.every(function (x) { return seenRun[x]; })) pool.forEach(function (x) { delete seenRun[x]; });
    seenRun[id] = 1;
  });
  ok(earlyRepeat === 0, l + " seed " + seed + ": no fun item repeats before its category is used up (" + earlyRepeat + ")");
  var avg = function (a) { return a.reduce(function (x, y) { return x + y; }, 0) / (a.length || 1); };
  ok(avg(tierLate) > avg(tierEarly), l + " seed " + seed + ": fun difficulty rises (" + avg(tierEarly).toFixed(1) + " → " + avg(tierLate).toFixed(1) + ")");
  ok(pm.seenFun.length > 0 && pm.seenFun.length <= 500, l + " seed " + seed + ": seen list tracked");
});
// deterministic for a given seed
var d1 = RZ.newProfile("D", 777), d2 = RZ.newProfile("D", 777), same = true;
for (var dl = 1; dl <= 60; dl++) { var i1 = RZ.currentId(d1, "ml"), i2 = RZ.currentId(d2, "ml"); if (i1 !== i2) same = false; RZ.answer(d1, P.answerOf(i1), 4000); RZ.answer(d2, P.answerOf(i2), 4000); }
ok(same, "same seed and language give the same plan");
// seen ids persist on the device and are avoided in a new profile
var sstore = MemStore(), ps1 = RZ.newProfile("S", 11), firstFun = [];
for (var sl = 1; sl <= 30; sl++) { var sid = RZ.currentId(ps1, "en"); if (!P.isGen(sid)) firstFun.push(sid); RZ.answer(ps1, P.answerOf(sid), 3000); }
RZ.save(sstore, ps1);
var seenSaved = JSON.parse(sstore.getItem(RZ.SEEN_KEY));
ok(Array.isArray(seenSaved) && firstFun.every(function (x) { return seenSaved.indexOf(x) >= 0; }), "seen fun ids are written to the device-wide list");
var ps2 = RZ.newProfile("S2", 12); ps2.seenFun = seenSaved.slice();
var fresh = 0, repeated = 0;
for (var s2 = 1; s2 <= 30; s2++) { var sid2 = RZ.currentId(ps2, "en"); if (!P.isGen(sid2)) { if (seenSaved.indexOf(sid2) >= 0 && firstFun.indexOf(sid2) >= 0) repeated++; else fresh++; } RZ.answer(ps2, P.answerOf(sid2), 3000); }
ok(repeated === 0 && fresh > 5, "a new profile avoids ids already seen on this device (" + fresh + " fresh, " + repeated + " repeated)");
// when a category pool is exhausted the seen list recycles without crashing
var px = RZ.newProfile("X", 5); px.seenFun = P.funIds("ta"); var okRecycle = true;
for (var rl = 1; rl <= 40; rl++) { var rid = RZ.currentId(px, "ta"); if (!rid) okRecycle = false; RZ.answer(px, P.answerOf(rid), 3000); }
ok(okRecycle, "exhausted pools recycle");
// daily challenge stays the same for everyone (generator puzzles only)
ok(JSON.stringify(RZ.dailyIds("2026-12-05")) === JSON.stringify(RZ.dailyIds("2026-12-05")) && RZ.dailyIds("2026-12-05").every(function (id) { return P.isGen(id); }), "daily puzzles are deterministic and language-independent");
// clue cost for fun items follows the level, not the item's own tier
var pcl = RZ.newProfile("C", 3); pcl.level = 8; var funPick = P.funIds("en")[0];
ok(RZ.takeClue(pcl, [], "easy", 8, RZ.levelD(8)).cost === RZ.clueCost("easy", 8), "clue cost uses level difficulty");

console.log("\nPuzzle counts:", P.LANG_CODES.map(function (l) { return l + "=" + P.counts(l).total + " (handwritten " + P.handFor(l, false).length + ", fun " + P.funIds(l).length + ")"; }).join(" "), "+ unlimited procedural");
console.log(passes + " passed, " + fails + " failed");
process.exit(fails ? 1 : 0);
