/* node test.js — i18n, puzzle bank, procedural generators (validity, uniqueness, difficulty progression),
 * Detective Mode (case generator + solver: unique solution, no single-task give-away, no repeats, scoring, ranks,
 * team reducer), Detective Training core (progress persistence, tiered clues, fun mixer). */
"use strict";
var I = require("./i18n.js"), DI = require("./det_i18n.js"), P = require("./puzzles.js"), G = require("./gen.js"), RZ = require("./reason.js");
require("./strings2.js");
var C = require("./case.js"), V = require("./case_vocab.js"), NET = require("./net.js");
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
  G.TYPES.forEach(function (t) { var p = G.make(t, 6, 1); ok(!!I.S[l]["cat_" + p.cat], l + " category " + p.cat); });
});
ok(I.t("en", "dc_case", { n: 3 }) === "Case #3", "t() substitution");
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
      if (pc !== { arith: "math", seq: "sequence", sym: "logic", code: "cipher", clock: "clock", odd: "visual", count: "visual", mem: "memory", lock: "lock", matrix: "matrix", order: "order", liar: "liar", syllog: "syllog", grid: "grid",
        ctx: "sense", oddm: "deduce", cause: "sense", who: "deduce", nextv: "visual", shadow: "visual", ropes: "visual", story: "deduce", owner: "deduce", balance: "deduce", spot: "observe", change: "memory" }[t]) { fallbacks[t] = (fallbacks[t] || 0) + 1; continue; }
      if (G.NEW_TYPES.indexOf(t) >= 0) { ok(G.verify(p), id + " glance puzzle: independent re-solve finds exactly the stored answer"); ok(p.fixed && p.opts.length >= 3, id + " fixed options"); }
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
      sigs[p.q + JSON.stringify(p.qv || 0) + p.body + (p.mem ? p.mem.show : "") + (G.NEW_TYPES.indexOf(t) >= 0 ? JSON.stringify(p.opts) : "")] = 1;
    }
    if (d >= (t === "count" ? 4 : 3) && t !== "clock") ok(Object.keys(sigs).length >= SEEDS * 0.6, t + " d" + d + " variety (" + Object.keys(sigs).length + "/" + SEEDS + ")");
  });
});
Object.keys(fallbacks).forEach(function (t) { ok(fallbacks[t] <= DS.length * SEEDS * (t === "owner" ? 0.04 : 0.02), t + " rarely falls back (" + fallbacks[t] + ")"); });
// Training rotation: glance-and-think first; no maths/pen-and-paper types after the first levels
var MATHY = ["arith", "seq", "sym", "code", "lock", "matrix", "grid", "syllog", "count", "order", "liar"];
[4, 6, 10, 20, 50, 100].forEach(function (d) { ok(G.reasonTypes(d).every(function (t) { return MATHY.indexOf(t) < 0; }), "no maths/pen-and-paper puzzle types at d" + d + " (" + G.reasonTypes(d).join(",") + ")"); });
ok(G.reasonTypes(2).indexOf("arith") >= 0 && G.reasonTypes(2).filter(function (t) { return G.NEW_TYPES.indexOf(t) >= 0; }).length >= 8, "early levels: a light dash of maths, mostly glance puzzles");
var glanceN = 0;
G.NEW_TYPES.forEach(function (t) {
  for (var vs = 1; vs <= (QUICK ? 150 : 600); vs++) { var vp = G.make(t, 1 + vs % 30, vs * 7919); if (vp.gtype === t && vp.cat !== "math") { glanceN++; if (!G.verify(vp)) ok(false, "verify " + t + " " + vs); } }
});
ok(glanceN > 0, "glance puzzles verified (" + glanceN + ")");
P.LANG_CODES.forEach(function (l) { G.NEW_TYPES.forEach(function (t) { for (var ls = 1; ls <= 12; ls++) { var lid = "g." + t + "." + (ls * 3) + "." + (ls * 101), lv2 = P.view(lid, l, null), lc = P.clues(lid, l);
  ok(!/\[\[|\]\]|\{\{|\}\}/.test(lv2.q + lv2.body + JSON.stringify(lv2.options || [])) && !/\[\[|\{\{/.test(lc.hard + lc.medium + lc.easy), l + " " + lid + " templates fully filled"); } }); });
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
ok(P.funIds("en").every(function (id) { return !P.handFor("en", true).some(function (h) { return h === id; }); }), "fun items are not in the shared puzzle hand");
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
    else ok(pz.d === G.capD(pz.gtype, RZ.levelD(lv)), l + " seed " + seed + " reasoning difficulty equals level " + lv);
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

/* ================= Detective Mode ================= */
section("detective: vocabulary + strings parallel in 5 languages");
var DL = ["en", "ml", "ta", "te", "kn"];
DL.forEach(function (l) { ok(Object.keys(DI[l]).length === Object.keys(DI.en).length, l + " det strings count"); });
Object.keys(V.PLACES).forEach(function (k) { var p = V.PLACES[k]; ok(p.length === 10 && p.every(function (x) { return typeof x === "string" && x.trim(); }), "place " + k); });
V.SETTINGS.forEach(function (s) { ok(s.name.length === 5 && s.vrole.length === 5 && s.places.length >= 5 && s.places.every(function (p) { return !!V.PLACES[p]; }), "setting " + s.id); });
V.NAMES.forEach(function (n) { ok(n.length === 6 && (n[0] === "m" || n[0] === "f"), "name " + n[1]); });
ok(new Set(V.NAMES.map(function (n) { return n[1]; })).size === V.NAMES.length, "names unique");
V.ROLES.forEach(function (r) { ok(r.length === 10 && r.every(Boolean), "role " + r[0]); });
V.MOTIVES.forEach(function (m) { ok(m.label.length === 5 && m.phrase.length === 5 && m.cat >= 0 && m.cat <= 2, "motive " + m.id); });
V.WEAPONS.forEach(function (w) { ok(w.n.length === 5 && w.cat >= 0 && w.cat <= 5 && w.e, "weapon " + w.id); });
ok(V.CAUSES.length === 6 && V.MOTIVE_CATS.length === 3 && V.ITEMS.every(function (x) { return x.n.length === 5; }), "causes/cats/items");
[0, 1, 2].forEach(function (cat) { ok(V.MOTIVES.filter(function (m) { return m.cat === cat; }).length >= 2, "motive category " + cat + " has 2+ motives"); });
V.WEAPONS.filter(function (w) { return w.cat === 2; }).forEach(function (w) { ok(V.POISON_SYM[w.id] && V.POISON_SYM[w.id].every(function (y) { return V.SYMPTOMS[y] && V.SYMPTOMS[y].length === 6; }), "poison symptoms " + w.id); });
[V.SOLES, V.WRITING].forEach(function (arr) { arr.forEach(function (x) { ok(x.length === 5 && x.every(Boolean), "trait name " + x[0]); }); });
[V.CLOTHS, V.HAIRS, V.SOILS, V.STOLEN].forEach(function (arr) { arr.forEach(function (x) { ok(x.n.length === 5 && x.n.every(Boolean), "evidence vocab " + x.n[0]); }); });

section("detective: every case uniquely solvable, no single task gives it away (thousands of seeds × levels × archetypes)");
var NSEED = QUICK ? 60 : 300, LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 30];
var nCases = 0, fps = {}, dupFp = 0, sizeOk = true, accSeen = 0, crossSeen = 0, frameSeen = 0, altSeen = 0, minTasksSum = {}, minTasksN = {}, archSeen = {}, ctSeen = {}, stepSeen = {};
var TIME_STEPS = { watch: 1, rigor: 1, stomach: 1, alarm: 1, lastmsg: 1 };
function checkStep(c, t, st) {
  var k = c.sus[c.killer].tr, ok1 = st && st.ans >= 0 && st.ans < st.opts.length;
  if (!ok1) return false;
  stepSeen[st.k] = 1;
  var a = st.opts[st.ans], slotOf = function (m) { return Math.floor((m - c.slots[0]) / 30); };
  switch (st.k) {
    case "watch": return a === c.K && slotOf(st.min) === c.K;
    case "rigor": return a === c.K && slotOf(c.found - 60 * st.h) === c.K && c.found >= c.slots[3] + 30;
    case "stomach": return a === c.K && slotOf(st.meal + [30, 60, 120][st.stage]) === c.K;
    case "alarm": return a === c.K && st.rows.filter(function (r) { return r.ev === "lift"; }).length === 1 && slotOf(st.rows.filter(function (r) { return r.ev === "lift"; })[0].min) === c.K;
    case "lastmsg": { var reads = st.msgs.filter(function (m) { return m.read; }), last = Math.max.apply(null, reads.map(function (m) { return m.min; }));
      return a === c.K && slotOf(last) === c.K && st.msgs.every(function (m) { return m.read ? m.min <= last : m.min > last; }); }
    case "wound": case "lig": case "tool": case "tyre": return a === c.weapon && new Set(st.opts).size === st.opts.length;
    case "angle": return a === k.hand;
    case "tox": return a === c.weapon && st.opts.filter(function (w) { var ps = V.POISON_SYM[V.WEAPONS[w].id]; return st.syms.every(function (y) { return ps.indexOf(y) >= 0; }); }).length === 1;
    case "scratch": case "staged": case "livor": case "dog": return /0$/.test(a);
    case "soil": return a === c.crime && st.soils[st.ans] === st.soil && new Set(st.soils).size === st.soils.length;
    case "hair": return a === k.hair; case "fibre": return a === k.cloth; case "foot": return a === k.shoe; case "sole": return a === k.sole;
    case "print": return a === k.print; case "writing": return a === k.writing;
    case "keys": return a.join() === st.lock.join() && st.opts.filter(function (o) { return o.join() === st.lock.join(); }).length === 1;
    case "seat": { var nb = [st.ring[0], st.ring[st.ring.length - 1]].sort().join(); return a.join() === nb && nb === c.sets.seat.join() && st.opts.filter(function (o) { return o.join() === nb; }).length === 1; }
    case "pattern": { var key = function (p) { var e = []; for (var i = 1; i < p.length; i++) e.push([p[i - 1], p[i]].sort().join("-")); return e.sort().join(","); };
      return key(a) === key(st.pat) && st.opts.filter(function (o) { return key(o) === key(st.pat); }).length === 1; }
    case "money": { var top = st.rows.slice().sort(function (x, y) { return y.debt - x.debt; }); return a === top[0].s && top[0].debt > top[1].debt && c.facts.money.some(function (f) { return f.k === "owes" && f.s === a; }); }
  }
  return false;
}
LEVELS.forEach(function (lv) {
  var pr = C.params(lv);
  for (var sd = 0; sd < NSEED; sd++) {
    var arch = C.archsFor(lv)[sd % C.archsFor(lv).length];
    var c = C.generate("t" + lv + ":" + sd + (sd % 2 ? "~" + arch : ""), lv); nCases++;
    archSeen[c.arch] = 1; ctSeen[c.ct] = 1;
    var all = C.solve(c, C.factsOf(c));
    ok(all.length === 1 && all[0] === c.killer, "unique culprit lv" + lv + " seed " + sd + " " + c.arch);
    c.tasks.forEach(function (t) { if (t !== "cross") ok(C.solve(c, c.facts[t]).length > 1, "task " + t + " alone not decisive lv" + lv + " s" + sd); });
    if (lv >= 4 && sd < 100) for (var pa = 0; pa < c.tasks.length; pa++) for (var pb = pa + 1; pb < c.tasks.length; pb++) {
      var ta = c.tasks[pa], tb = c.tasks[pb];
      if ((ta === "cross" || tb === "cross") && (lv < 6 || (ta !== "talk" && tb !== "talk"))) continue;
      ok(C.solve(c, c.facts[ta].concat(c.facts[tb])).length > 1, "pair " + ta + "+" + tb + " not decisive lv" + lv + " s" + sd);
    }
    // soundness: no subset of facts ever rules out the real culprit
    c.tasks.forEach(function (t) { ok(C.solve(c, c.facts[t]).indexOf(c.killer) >= 0, "culprit never eliminated by " + t); });
    if (c.tasks.indexOf("talk") >= 0) ok(C.solve(c, c.facts.talk.concat(c.facts.cctv)).indexOf(c.killer) >= 0, "culprit never eliminated by statements+logs");
    if (c.sus.length !== pr.n) sizeOk = false;
    var who = c.tasks.filter(function (t) { return C.TRAIT_TASK[t] || C.SET_TASK[t]; }).length;
    ok(c.tasks.indexOf("scene") >= 0 && c.tasks.indexOf("lab") >= 0 && who >= 2, "core tasks + at least 2 WHO-filter tasks");
    ok(c.forensic ? c.tasks.indexOf("talk") < 0 && c.tasks.indexOf("cctv") < 0 : c.tasks.indexOf("talk") >= 0, "forensic-only cases have no interrogation");
    ok((C.ARCH[c.arch].req || []).every(function (t) { return c.tasks.indexOf(t) >= 0 || t === "cross"; }), "archetype's signature task present " + c.arch);
    ok(c.opts.weapons.indexOf(c.weapon) >= 0 && c.opts.motives.indexOf(c.sus[c.killer].motive) >= 0, "answer in accusation options");
    ok(new Set(c.opts.weapons).size === c.opts.weapons.length && new Set(c.opts.motives).size === c.opts.motives.length, "options distinct");
    ok(c.opts.weapons.every(function (w) { return (c.ct === "murder" ? [0, 1, 2, 3] : c.ct === "theft" ? [4] : [5]).indexOf(V.WEAPONS[w].cat) >= 0; }), "HOW options fit the crime type");
    ok(c.pos[c.killer][c.K] === c.crime && c.sus.every(function (s, i) { return i === c.killer || c.pos[i][c.K] !== c.crime; }), "truth: culprit alone at the scene at K");
    ok(c.facts.cctv.every(function (f) { return !(f.s === c.killer && f.slot === c.K); }), "no log of the culprit at the crime");
    ok(c.facts.talk.every(function (f) { return (f.s === c.killer || f.s === c.acc) && f.slot === c.K ? f.place === c.fake : f.place === c.pos[f.s][f.slot]; }), "innocents truthful, liars lie only at K");
    ok(c.facts.lab.some(function (f) { return f.k === "method" && f.w === c.weapon; }), "lab always reveals HOW");
    if (c.moved) ok(c.foundAt !== c.crime && c.facts.lab.some(function (f) { return f.k === "at" && f.place === c.crime; }) && c.facts.lab.some(function (f) { return f.k === "info" && f.id === "moved"; }), "moved body: lividity + soil reveal the real scene");
    if (c.ct === "murder" && !c.forensic) ok(c.facts.lab.some(function (f) { return f.k === "tod"; }), "postmortem gives a time window");
    if (c.ct === "murder") ok(!c.labSteps.some(function (x) { return x === "thermo"; }), "no temperature maths");
    if (c.alt >= 0) altSeen++;
    if (c.tasks.indexOf("phone") >= 0) ok(c.sus.filter(function (s) { return V.MOTIVES[s.motive].cat === V.MOTIVES[c.sus[c.killer].motive].cat; }).length >= 2, "phone note not a give-away");
    if (c.acc >= 0) { accSeen++; ok(lv >= 6 && c.accRule, "accomplice only at high levels"); }
    if (c.tasks.indexOf("cross") >= 0) { crossSeen++; ok(c.pz.cross.opts.filter(function (f) { return f.s === c.crossLiar && f.slot === c.K; }).length === 1, "cross has exactly one impossible statement"); }
    if (c.framed >= 0) { frameSeen++; ok(c.framed !== c.killer, "framed is innocent"); }
    // every illustrated step is solvable and consistent with the truth
    Object.keys(c.pz).forEach(function (t) { if (c.pz[t].steps) c.pz[t].steps.forEach(function (st) { ok(checkStep(c, t, st), "step " + t + "/" + (st && st.k) + " consistent lv" + lv + " s" + sd); }); });
    ok(c.pz.lab.steps.length >= 1 && c.pz.lab.steps.length <= 5, "postmortem/lab has 1-5 findings");
    ok(c.pz.scene.cells.filter(function (x) { return x.clue; }).length === c.pz.scene.n, "scene clue count");
    if (fps[c.fp]) dupFp++; fps[c.fp] = 1;
    if (sd < 12) {
      var best = 99, ts = c.tasks, nT = ts.length;
      for (var mask = 1; mask < (1 << nT); mask++) {
        var sub = ts.filter(function (t, i) { return mask & (1 << i); });
        if (sub.length >= best) continue;
        if (sub.indexOf("cross") >= 0 && sub.indexOf("talk") < 0) continue;
        var r = C.solve(c, C.factsOf(c, sub)); if (r.length === 1) best = sub.length;
      }
      minTasksSum[lv] = (minTasksSum[lv] || 0) + best; minTasksN[lv] = (minTasksN[lv] || 0) + 1;
    }
  }
});
ok(sizeOk, "suspect count follows difficulty (4 → 5 → 6)");
ok(accSeen > 0 && crossSeen > 0 && frameSeen > 0 && altSeen > 0, "advanced twists appear (accomplice " + accSeen + ", cross " + crossSeen + ", framed " + frameSeen + ", 2 weapons " + altSeen + ")");
ok(C.ARCH_IDS.every(function (a) { return archSeen[a]; }), "every archetype is generated (" + Object.keys(archSeen).join(",") + ")");
ok(["murder", "theft", "kidnap", "missing"].every(function (t) { return ctSeen[t]; }), "every crime type is generated");
var STEP_KINDS = ["watch", "rigor", "stomach", "wound", "angle", "tox", "lig", "tool", "tyre", "scratch", "staged", "livor", "soil", "hair", "fibre", "foot", "sole", "print", "writing", "dog", "keys", "seat", "alarm", "lastmsg", "pattern", "money"];
ok(STEP_KINDS.every(function (k) { return stepSeen[k]; }), "every forensic/evidence puzzle kind appears (" + STEP_KINDS.filter(function (k) { return !stepSeen[k]; }).join(",") + " missing)");
ok(dupFp < nCases * 0.002, "fingerprints practically unique across " + nCases + " cases (dups " + dupFp + ")");
console.log("   cases checked: " + nCases + " · min tasks needed by level: " + LEVELS.filter(function (l) { return minTasksN[l]; }).map(function (l) { return l + "→" + (minTasksSum[l] / minTasksN[l]).toFixed(2); }).join(" "));
ok(minTasksSum[1] / minTasksN[1] >= 2 && minTasksSum[10] / minTasksN[10] >= minTasksSum[1] / minTasksN[1], "harder levels need at least as many tasks");
ok(C.params(1).minutes > C.params(10).minutes && C.params(1).n < C.params(10).n && C.params(10).q > C.params(1).q, "difficulty knobs rise (suspects, collisions, timer)");
var dA = C.generate("same-seed", 4), dB = C.generate("same-seed", 4);
ok(JSON.stringify(dA) === JSON.stringify(dB), "same seed → identical case (team play fairness)");
var dR = C.generate("room:QWERT:2:abc", 5), dR2 = C.generate("room:QWERT:2:abc", 5);
ok(JSON.stringify(dR) === JSON.stringify(dR2), "team-room seeds regenerate identically");

section("detective: consecutive cases feel different");
var pv = { base: "vv", caseNo: 1, fps: [], recent: [] }, sameArch3 = 0, sameSet = 0, hiOverlap = 0, NV = QUICK ? 60 : 240, archCount = {};
for (var vi = 0; vi < NV; vi++) {
  var lvv = 1 + (vi % 9), cv = C.nextCase(pv, lvv), last3 = pv.recent.slice(-3).map(function (x) { return x.a; }), prev = pv.recent[pv.recent.length - 1];
  if (last3.indexOf(cv.arch) >= 0 && C.archsFor(lvv).length > 3) sameArch3++;
  if (prev && prev.s === cv.setting) sameSet++;
  if (prev && C.overlap(prev.t, cv.tasks) > 0.75) hiOverlap++;
  archCount[cv.arch] = (archCount[cv.arch] || 0) + 1;
  pv.recent.push(C.recentEntry(cv)); if (pv.recent.length > 6) pv.recent.shift(); pv.fps.push(cv.fp); pv.caseNo++;
}
ok(sameArch3 === 0, "archetype never repeats within 3 cases (" + sameArch3 + ")");
ok(sameSet <= NV * 0.02, "setting changes between consecutive cases (" + sameSet + " same)");
ok(hiOverlap <= NV * 0.05, "task mix changes between consecutive cases (" + hiOverlap + " too similar)");
ok(Object.keys(archCount).length >= 10, "many archetypes over a run (" + JSON.stringify(archCount) + ")");

section("detective: case text renders in every language");
var badTxt = 0;
for (var ts2 = 0; ts2 < (QUICK ? 30 : 120); ts2++) {
  var ct = C.generate("txt" + ts2 + "~" + C.ARCH_IDS[ts2 % C.ARCH_IDS.length], 6 + (ts2 % 7));
  DL.forEach(function (l) {
    var TT = function (k, v) { return I.t(l, k, v); };
    C.factsOf(ct).forEach(function (f) { var s = C.factText(ct, f, l, TT); if (!s || /[{}]|undefined|NaN/.test(s)) badTxt++; });
    C.narrative(ct, l, TT).forEach(function (s) { if (!s || /[{}]|undefined|NaN/.test(s)) badTxt++; });
    ct.tasks.forEach(function (t) { var kk2 = t === "lab" ? (ct.ct === "murder" ? "dc_t_lab_mur" : "dc_t_lab") : "dc_t_" + t; if (!/\S/.test(I.t(l, kk2)) || I.t(l, kk2) === kk2) badTxt++; });
    ["dc_lead_" + ct.ct, "dc_ar_" + ct.arch, "dc_victim_" + ct.ct, "dc_how_" + C.ctKind(ct), "dc_culpritWas_" + C.ctKind(ct)].forEach(function (k) { if (!I.S[l][k]) badTxt++; });
    ct.rec.forEach(function (t) { ct.sus.forEach(function (su) { if (!C.traitText(t, su.tr[t], l, TT)) badTxt++; }); });
  });
}
ok(badTxt === 0, "no leftover placeholders in generated case text (" + badTxt + ")");
ok(C.inflect("മീര", "soc", "ml") === "മീരയോടൊപ്പം" && C.inflect("രാഹുൽ", "acc", "ml") === "രാഹുലിനെ" && C.inflect("അർജുൻ", "soc", "ml") === "അർജുനോടൊപ്പം" && C.inflect("Meera", "soc", "en") === "Meera", "Malayalam name inflection");
ok(C.timeOf(1290, "en", function (k) { return I.t("en", k); }) === "9:30 PM" && C.timeOf(1290, "ml", function (k) { return I.t("ml", k); }) === "രാത്രി 9:30", "time format");

section("detective: no repeats, scoring, ranks");
var profN = { base: "abc", caseNo: 1, fps: [], recent: [] }, seenFp = {}, rep = 0;
for (var cn = 0; cn < (QUICK ? 150 : 800); cn++) {
  var nc = C.nextCase(profN, 1 + (cn % 3));
  if (seenFp[nc.fp]) rep++; seenFp[nc.fp] = 1; profN.fps.push(nc.fp); profN.caseNo++; profN.recent.push(C.recentEntry(nc)); if (profN.recent.length > 6) profN.recent.shift();
}
ok(rep === 0, "no case repeats for one profile (" + rep + ")");
var c0 = C.nextCase({ base: "zz", caseNo: 5, fps: [] }, 2), c1b = C.nextCase({ base: "zz", caseNo: 5, fps: [c0.fp] }, 2);
ok(c0.fp !== c1b.fp, "a solved fingerprint is skipped");
var full = C.score({ level: 1, who: true, how: true, why: true, timeFrac: 1, tasksUsed: 6, tasksTotal: 6, wrong: 0, hints: 0 });
ok(full === 125, "base score level 1 (" + full + ")");
ok(C.score({ level: 1, who: false, how: true, why: true, timeFrac: 1 }) === 0, "wrong WHO scores nothing");
ok(C.score({ level: 5, who: true, how: true, why: true, timeFrac: 0.5, tasksUsed: 5, tasksTotal: 9 }) > C.score({ level: 5, who: true, how: true, why: true, timeFrac: 0.5, tasksUsed: 9, tasksTotal: 9 }), "fewer tasks score more");
ok(C.score({ level: 5, who: true, how: true, why: true, timeFrac: 0.9, tasksUsed: 7, tasksTotal: 9 }) > C.score({ level: 5, who: true, how: true, why: true, timeFrac: 0.1, tasksUsed: 7, tasksTotal: 9 }), "faster scores more");
ok(C.score({ level: 5, who: true, how: true, why: true, timeFrac: 0.5, tasksUsed: 7, tasksTotal: 9, wrong: 1 }) < C.score({ level: 5, who: true, how: true, why: true, timeFrac: 0.5, tasksUsed: 7, tasksTotal: 9 }), "wrong accusation costs");
ok(C.score({ level: 5, who: true, how: false, why: false, timeFrac: 0.5, tasksUsed: 7, tasksTotal: 9 }) < C.score({ level: 5, who: true, how: true, why: true, timeFrac: 0.5, tasksUsed: 7, tasksTotal: 9 }), "HOW/WHY add points");
ok(C.score({ level: 9, who: true, how: true, why: true, timeFrac: 0.5, tasksUsed: 7, tasksTotal: 9 }) > C.score({ level: 2, who: true, how: true, why: true, timeFrac: 0.5, tasksUsed: 7, tasksTotal: 9 }), "harder cases score more");
ok(C.rankOf(0).idx === 0 && C.rankOf(0).stars === 1 && C.rankOf(299).idx === 0 && C.rankOf(300).idx === 1 && C.rankOf(899).stars === 3, "rank tiers + stars");
ok(C.rankOf(8000).idx === 5 && C.rankOf(8000).next === null && C.rankOf(16000).stars === 3, "Legend stars keep growing");
var lastIdx = 0, mono = true; for (var pt = 0; pt < 20000; pt += 50) { var rk = C.rankOf(pt); if (rk.idx < lastIdx) mono = false; lastIdx = rk.idx; } ok(mono, "rank never drops as points rise");
DL.forEach(function (l) { for (var ri2 = 0; ri2 < 6; ri2++) ok(I.t(l, "dc_rk" + ri2) !== "dc_rk" + ri2, l + " rank name " + ri2); });
ok(C.hintTokens(1) === 1 && C.hintTokens(10) === 2 && C.hintTokens(25) === 3 && C.hintTokens(999) === 3, "training gives hint tokens (max 3)");
ok(C.levelFor(0) === 1 && C.levelFor(7) === 8, "difficulty rises with each solved case");

section("detective: team play reducer (shared board, accusations)");
var tc = C.generate("room:ABCDE:1:x", 3), kk = tc.killer, inn = (kk + 1) % tc.sus.length;
var log = [{ id: "a1", t: 1, type: "solve", task: "foot", name: "A" }, { id: "b1", t: 2, type: "solve", task: "foot", name: "B" }, { id: "b2", t: 3, type: "mark", s: inn, on: true },
  { id: "a2", t: 4, type: "accuse", who: inn }, { id: "a3", t: 5, type: "tamper", task: "foot", until: 99 }];
var rs = NET.reduce(log, kk, 2);
ok(rs.done.foot && rs.by.foot === "A" && rs.marks[inn] && rs.wrong === 1 && !rs.result && rs.tamper.foot === 99, "first solver credited, marks shared, one wrong accusation");
var rs2 = NET.reduce(log.concat([{ id: "b3", t: 6, type: "accuse", who: kk }]), kk, 2);
ok(rs2.result && rs2.result.ok, "team solves on correct accusation");
var rs3 = NET.reduce(log.concat([{ id: "b3", t: 6, type: "accuse", who: (kk + 2) % tc.sus.length === kk ? (kk + 3) % tc.sus.length : (kk + 2) % tc.sus.length }]), kk, 2);
ok(rs3.result && !rs3.result.ok, "two wrong accusations fail the case");
ok(JSON.stringify(NET.reduce(log.slice().reverse(), kk, 2)) === JSON.stringify(rs), "reducer is order-independent (sorted by time)");
ok(NET.cleanCode(" ab-c1 ") === "ABC1" && NET.newCode().length === 5, "room codes");

console.log("\nPuzzle counts:", P.LANG_CODES.map(function (l) { return l + "=" + P.counts(l).total + " (handwritten " + P.handFor(l, false).length + ", fun " + P.funIds(l).length + ")"; }).join(" "), "+ unlimited procedural");
console.log(passes + " passed, " + fails + " failed");
process.exit(fails ? 1 : 0);
