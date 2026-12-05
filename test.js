/* node test.js — logic, i18n completeness, puzzle validity, evidence uniqueness, full playthroughs */
"use strict";
var I = require("./i18n.js"), P = require("./puzzles.js"), L = require("./logic.js");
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
});
ok(I.t("ml", "pinN", { n: 3 }) === "പിൻ 3", "t() substitution");
ok(I.t("xx", "appName") === I.S.en.appName, "fallback to en");

section("puzzle bank per language");
P.LANG_CODES.forEach(function (l) {
  var ids = P.idsForLang(l), c = P.counts(l);
  ok(ids.length >= 110, l + " has >=110 puzzles (" + ids.length + ")");
  [1, 2, 3].forEach(function (d) { ok(ids.filter(function (id) { return P.difficulty(id) === d; }).length >= 20, l + " enough difficulty " + d); });
  ok((c.byCat.riddle || 0) >= 16 && (c.byCat.word || 0) >= 14, l + " riddles/words present");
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

section("case generation & evidence uniqueness (500 seeds)");
for (var seed = 1; seed <= 500; seed++) {
  var g = L.createGame({ lang: P.LANG_CODES[seed % 5], seed: seed });
  var bots = g.bots, facts = g.facts, mind = L.bot(g, g.mindId);
  ok(bots.length === 4 && facts.length === 5, "shape " + seed);
  ok(facts.every(function (f) { return mind.attrs[f.cat] === f.val; }), "facts true about Mind " + seed);
  ok(new Set(facts.map(function (f) { return f.cat; })).size === 5, "facts cover 5 categories " + seed);
  var c1 = L.candidatesAfter(bots, facts, 1), c3 = L.candidatesAfter(bots, facts, 3), c5 = L.candidatesAfter(bots, facts, 5);
  ok(c1.length >= 3, "not solved after 1 fact " + seed);
  ok(c3.length >= 2, "still a mystery after 3 facts " + seed);
  ok(c5.length === 1 && c5[0].id === g.mindId, "unique Mind after 5 facts " + seed);
  ok(new Set(bots.map(function (b) { return JSON.stringify(b.attrs); })).size === 4, "distinct bots " + seed);
  ok(new Set(g.evidence.map(function (e) { return e.kind; })).size === 5, "5 distinct evidence kinds " + seed);
  g.evidence.forEach(function (e) {
    // independent verification of every evidence answer
    if (e.kind === "cipher") { var map = {}; e.key.forEach(function (k) { map[k[0]] = String(k[1]); }); ok(e.code.map(function (c) { return map[c]; }).join("") === e.ans, "cipher " + seed); ok(e.ans[0] !== "0", "cipher no leading zero"); }
    if (e.kind === "tap") ok(e.groups.join("") === e.ans && e.groups.every(function (x) { return x >= 1 && x <= 6; }), "tap " + seed);
    if (e.kind === "photo") { ok(e.start.join(",") !== e.ans && e.start.slice().sort().join(",") === e.ans, "photo " + seed); }
    if (e.kind === "cctv") {
      var order = e.ans.split(",").map(Number), ts = order.map(function (i) { return e.times[i]; });
      ok(ts.every(function (t, i) { return i === 0 || t - ts[i - 1] >= 25; }), "cctv ordered with gaps " + seed);
      ok(ts[0] >= 19 * 60 && ts[3] <= 23 * 60 + 30, "cctv range " + seed);
    }
    if (e.kind === "print") {
      var idx = Number(e.ans), same = e.cands.filter(function (c) { return c.join() === e.target.join(); });
      ok(same.length === 1 && e.cands[idx].join() === e.target.join(), "print unique match " + seed);
      ok(L.checkEvidenceAnswer(e, e.ans) && !L.checkEvidenceAnswer(e, String((idx + 1) % 4)), "print check " + seed);
    }
  });
}

section("full playthroughs");
function play(seed, lang, accuseRight, opts) {
  opts = opts || {};
  var st = L.createGame({ lang: lang, seed: seed }), tampers = 0, helps = 0, guard = 0;
  for (var c = 0; c < 6; c++) {
    ok(st.status === "map" && st.chamber === c, "on map before chamber " + c);
    ok(L.enterChamber(st).ok, "enter " + c);
    ok(st.room.slots.length === L.CHAMBERS[c].slots, "slot count " + c);
    while (st.status === "playing") {
      if (++guard > 20000) { ok(false, "playthrough stuck"); return st; }
      if (st.tamper) {
        tampers++;
        var t = st.tamper, entry = t.entries.filter(function (e) { return e.time === t.qTime; });
        ok(entry.length >= 1 && t.opts.indexOf(t.ans) >= 0, "tamper log consistent");
        var r = L.answerTamper(st, t.ans); ok(r.correct, "tamper correct answer accepted");
        if (r.cleared) ok(r.cleared !== st.mindId, "bonus never clears the Mind");
        continue;
      }
      st.room.slots.forEach(function (s, i) {
        if (!L.canAnswer(st, i)) return;
        if (s.owner !== "player") helps++;
        if (opts.askHelp) { st.room.lastHelpAt = -1e9; var h = L.askHelp(st, i, st.bots[i % 4].id); ok(h.ok && h.hint.key, "hint returned"); }
        var res = L.submitAnswer(st, i, P.answerOf(s.pid)); ok(res.correct, "correct answer accepted");
      });
      L.tick(st, 500);
      if (L.allSolved(st)) L.unlockChamber(st);
    }
    if (c < 5) {
      ok(st.status === "evidence", "evidence after chamber " + c);
      var ev = L.currentEvidence(st);
      ok(!L.solveEvidence(st, "x").correct, "wrong evidence rejected");
      ok(L.solveEvidence(st, ev.ans).correct, "evidence solved");
      var rt = L.deserialize(L.serialize(st)); ok(rt && JSON.stringify(rt) === JSON.stringify(st), "JSON roundtrip mid-game");
      st = rt;
      ok(L.continueToMap(st).ok, "continue");
    } else ok(st.status === "accuse", "accuse after vault");
  }
  var sus = st.bots.filter(function (b) { return L.consistent(st, b.id); });
  ok(sus.length === 1 && sus[0].id === st.mindId, "evidence board identifies Mind uniquely");
  var target = accuseRight ? st.mindId : st.bots.filter(function (b) { return b.id !== st.mindId; })[0].id;
  var res = L.accuse(st, target);
  ok(res.ok && res.caught === accuseRight && st.status === "ended", "accusation result");
  return { st: st, tampers: tampers, helps: helps };
}
var totalT = 0, totalH = 0;
for (var s2 = 1; s2 <= 40; s2++) { var r2 = play(s2 * 7, P.LANG_CODES[s2 % 5], s2 % 2 === 0, { askHelp: s2 % 3 === 0 }); totalT += r2.tampers; totalH += r2.helps; }
ok(totalT > 20, "tamper events occur (" + totalT + ")");
ok(totalH > 10, "stuck teammates get helped (" + totalH + ")");

section("blackout, swap, help honesty, language switch");
var b = L.createGame({ lang: "en", seed: 12345 }); L.enterChamber(b);
var mine = b.room.slots.map(function (s, i) { return s.owner === "player" ? i : -1; }).filter(function (i) { return i >= 0; });
var before = mine.map(function (i) { return b.room.slots[i].pid; });
L.submitAnswer(b, mine[0], "999999"); L.submitAnswer(b, mine[0], "999998");
ok(b.room.fuses === 1, "fuses decrease");
var bo = L.submitAnswer(b, mine[0], "999997");
ok(bo.blackout && b.room.fuses === L.MAX_FUSES, "blackout resets fuses");
ok(mine.some(function (i, k) { return b.room.slots[i].pid !== before[k]; }), "blackout rerolls puzzles");
ok(b.status === "playing", "blackout is not game over");
var sw = L.swapPuzzle(b, mine[0]); ok(sw.ok && b.room.swaps === 1, "swap works");
L.swapPuzzle(b, mine[0]); ok(!L.swapPuzzle(b, mine[0]).ok, "swap limit");
// honesty statistics
var honestRight = 0, honestTotal = 0, mindRight = 0, mindTotal = 0;
for (var k = 0; k < 400; k++) {
  var g2 = L.createGame({ lang: "en", seed: 5000 + k }); L.enterChamber(g2);
  var si = g2.room.slots.findIndex(function (s) { return s.owner === "player"; });
  g2.bots.forEach(function (bt) {
    g2.room.lastHelpAt = -1e9;
    var h = L.askHelp(g2, si, bt.id).hint, ans = P.answerOf(h.pid), type = P.type(h.pid), truthful;
    if (h.key === "hSure") truthful = P.check(h.pid, h.val);
    else if (h.key === "hNot") truthful = !P.check(h.pid, h.val);
    else if (h.key === "hEven") truthful = parseInt(ans, 10) % 2 === 0;
    else if (h.key === "hOdd") truthful = parseInt(ans, 10) % 2 === 1;
    else if (h.key === "hStarts") truthful = h.val === P.firstTile(h.pid);
    void type;
    if (bt.id === g2.mindId) { mindTotal++; if (truthful) mindRight++; } else { honestTotal++; if (truthful) honestRight++; }
  });
}
ok(honestRight === honestTotal, "honest teammates never lie (" + honestRight + "/" + honestTotal + ")");
ok(mindRight / mindTotal < 0.45, "Mind usually lies (" + mindRight + "/" + mindTotal + " truthful)");
var cd = L.createGame({ lang: "en", seed: 3 }); L.enterChamber(cd);
var pi = cd.room.slots.findIndex(function (s) { return s.owner === "player"; });
ok(L.askHelp(cd, pi, "b0").ok && !L.askHelp(cd, pi, "b1").ok, "help cooldown");
// language switch replaces unavailable puzzles
var ls = L.createGame({ lang: "ta", seed: 77 }); L.enterChamber(ls);
ls.room.slots[0].pid = "scr_ta1"; ls.room.slots[0].solved = false;
L.setLanguage(ls, "kn");
ok(ls.lang === "kn" && ls.room.slots.every(function (s) { return P.availableIn(s.pid, "kn"); }), "setLanguage swaps unavailable puzzles");
ok(!L.setLanguage(ls, "fr"), "unknown language rejected");
ok(L.deserialize("{bad") === null && L.deserialize(JSON.stringify({ v: 1 })) === null, "bad saves ignored");
// marks
var mk = L.createGame({ seed: 4 }); ok(L.toggleMark(mk, "b2") === true && L.toggleMark(mk, "b2") === false, "mark toggle");

console.log("\nPuzzle counts:", P.LANG_CODES.map(function (l) { return l + "=" + P.counts(l).total; }).join(" "));
console.log(passes + " passed, " + fails + " failed");
process.exit(fails ? 1 : 0);
