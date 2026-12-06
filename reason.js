/* ഉള്ളിലെ ശത്രു — Infinite Reasoning mode.
 * Core (pure, Node-testable): device-local profile, endless levels (difficulty = level), per-puzzle timer,
 * speed x difficulty scoring, best time per level, streaks, crowns/badges, daily login streak + daily challenge.
 * UI part only runs in the browser (uses window.MindUI from game.js).
 */
(function (root, factory) {
  var node = typeof module === "object" && module.exports;
  var api = factory(node ? require("./gen.js") : root.MindGen, node ? require("./puzzles.js") : root.MindPuzzles);
  if (node) module.exports = api; else root.MindReason = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (G, P) {
  "use strict";
  var KEY = "mau_reason_v1", SEEN_KEY = "mau_seen_fun_v1";
  var CROWNS = [{ id: "bronze", at: 10, ic: "🥉" }, { id: "silver", at: 25, ic: "🥈" }, { id: "gold", at: 50, ic: "🥇" }, { id: "diamond", at: 100, ic: "💎" }];
  var STREAK_BADGES = [5, 10, 25, 50, 100], DAY_BADGES = [3, 7, 30, 100];
  var DAILY_N = 5;
  var CLUE_RATE = { hard: 0.15, medium: 0.30, easy: 0.50 };
  var CLUE_FLOOR = 0;
  var CLUE_ORDER = ["easy", "medium", "hard"];
  var CLEAN_BADGES = [10, 25, 50];
  // Reasoning clue tiers by level: 1-10 all, 11-25 medium+hard, 26-50 hard, 51+ none
  function clueCost(tier, d) { return Math.max(1, Math.round(10 * Math.max(1, d) * CLUE_RATE[tier])); }
  function clueTiers(level) {
    var lv = level | 0;
    if (lv <= 10) return ["easy", "medium", "hard"];
    if (lv <= 25) return ["medium", "hard"];
    if (lv <= 50) return ["hard"];
    return [];
  }
  function clueLocked(tier, level) {
    var lv = level | 0;
    if (lv >= 51) return "all";
    if (tier === "easy" && lv > 10) return "easy";
    if (tier === "medium" && lv > 25) return "medium";
    return null;
  }
  function scoreAfterClues(pts, taken, d) {
    var cut = 0;
    (taken || []).forEach(function (t) { if (CLUE_RATE[t]) cut += clueCost(t, d); });
    return Math.max(CLUE_FLOOR, pts - cut);
  }

  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function dayStr(date) { var d = date || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function prevDay(s) { var p = s.split("-"); var d = new Date(+p[0], +p[1] - 1, +p[2] - 1, 12); return dayStr(d); }

  function newProfile(name, seed) {
    return { v: 1, name: String(name || "").slice(0, 16), seed: (seed != null ? seed : Math.floor(Math.random() * 2147483646) + 1) >>> 0,
      level: 1, points: 0, streak: 0, bestStreak: 0, attempt: 0, solved: 0, wrong: 0, best: {}, crowns: [], badges: [],
      days: { last: "", streak: 0, best: 0 }, daily: { date: "", idx: 0, score: 0, done: false }, startedAt: 0, cluesUsed: 0, cleanSolved: 0, bestClean: {}, seenFun: [], cur: null };
  }
  function load(store) {
    try { var p = JSON.parse(store.getItem(KEY) || "null"); if (p && p.v === 1) return normalize(p); } catch (e) { /* ignore */ }
    return null;
  }
  function normalize(p) {
    if (!p) return p;
    if (p.cluesUsed == null) p.cluesUsed = 0;
    if (p.cleanSolved == null) p.cleanSolved = 0;
    if (!p.bestClean) p.bestClean = {};
    if (!p.seenFun) p.seenFun = [];
    if (p.cur === undefined) p.cur = null;
    return p;
  }
  function save(store, p) { try { store.setItem(KEY, JSON.stringify(p)); store.setItem(SEEN_KEY, JSON.stringify((p.seenFun || []).slice(-500))); } catch (e) { /* ignore */ } }

  /* ---------- levels ---------- */
  function levelD(level) { return Math.max(1, level | 0); }   // difficulty rises with every level, forever
  function typesAt(d) { return G.reasonTypes ? G.reasonTypes(d) : G.REASON_TYPES.filter(function (t) { return G.typesFor(d).indexOf(t) >= 0; }); }
  function capD(t, d) { return G.capD ? G.capD(t, d) : d; }
  function puzzleFor(seed, level, attempt) {
    var d = levelD(level), ts = typesAt(d);
    var h = hash(seed + ":" + level + ":" + attempt);
    // avoid repeating the previous level's type
    var prevT = level > 1 ? ts[hash(seed + ":" + (level - 1) + ":0") % ts.length] : null;
    var t = ts[h % ts.length]; if (t === prevT && ts.length > 1) t = ts[(h + 1) % ts.length];
    return "g." + t + "." + capD(t, d) + "." + ((h % 2000000000) + 1);
  }
  /* ---------- content mixer: ~45% fun (kadamkatha, riddles, trick, lateral, emoji, rebus, odd-one-out, trivia, mini-cases), rest reasoning ----------
   * The plan is a pure function of (seed, level, language): no category appears more than twice in a row, and the fun share stays in 40-50%.
   * Items already seen on this device (profile + localStorage list) are avoided until a whole category has been used up. */
  var FUN_LOW = 0.40, FUN_HIGH = 0.50, PLAN = {};
  function funTier(level) { return level <= 5 ? 1 : level <= 12 ? 2 : level <= 25 ? 3 : level <= 50 ? 4 : 5; }
  function planFor(seed, lang) { var k = seed + ":" + lang; return PLAN[k] || (PLAN[k] = { cats: [], fun: 0 }); }
  function catAt(seed, level, lang) {
    var pl = planFor(seed, lang), fc = P.funCats(lang);
    while (pl.cats.length < level) {
      var L = pl.cats.length + 1, ratio = L > 1 ? pl.fun / (L - 1) : 0, d = levelD(L);
      var wantFun = fc.length > 0 && (ratio < FUN_LOW ? true : ratio > FUN_HIGH ? false : hash(seed + ":g:" + L) % 100 < 45);
      var group = wantFun ? fc : typesAt(d), a = pl.cats[L - 2], b = pl.cats[L - 3];
      var cand = group.filter(function (c) { return !(a === c && b === c); });
      var cand2 = cand.filter(function (c) { return c !== a; });
      if (cand2.length) cand = cand2;
      var pick = cand[hash(seed + ":c:" + L) % cand.length];
      pl.cats.push(pick); if (wantFun) pl.fun++;
    }
    return pl.cats[level - 1];
  }
  function reasonId(seed, level, attempt, t) {
    var d = levelD(level), h = hash(seed + ":" + level + ":" + attempt);
    return "g." + t + "." + capD(t, d) + "." + ((h % 2000000000) + 1);
  }
  function pickFor(p, lang) {
    var cat = catAt(p.seed, p.level, lang);
    if (P.FUN_CATS.indexOf(cat) < 0) return reasonId(p.seed, p.level, p.attempt, cat);
    var pool = P.funIds(lang, cat), seen = p.seenFun || [], tier = funTier(p.level);
    var fresh = pool.filter(function (id) { return seen.indexOf(id) < 0; });
    if (!fresh.length) { p.seenFun = seen.filter(function (id) { return pool.indexOf(id) < 0; }); fresh = pool.slice(); }
    var best = 99; fresh.forEach(function (id) { best = Math.min(best, Math.abs(P.get(id).d - tier)); });
    var near = fresh.filter(function (id) { return Math.abs(P.get(id).d - tier) === best; });
    return near[hash(p.seed + ":f:" + p.level + ":" + p.attempt) % near.length];
  }
  function currentId(p, lang) {
    if (p.cur && p.cur.s === p.seed && p.cur.l === p.level && p.cur.a === p.attempt) return p.cur.id;
    var id = pickFor(p, lang || "en");
    p.cur = { s: p.seed, l: p.level, a: p.attempt, id: id };
    if (!P.isGen(id)) { if (!p.seenFun) p.seenFun = []; p.seenFun.push(id); if (p.seenFun.length > 500) p.seenFun.shift(); }
    return id;
  }
  function timeLimit(id) {
    var pz = P.get(id);
    if (pz.kind === "fun") return (50 + 6 * pz.d) * 1000;
    if (G.NEW_TYPES && G.NEW_TYPES.indexOf(pz.gtype) >= 0) return (40 + 2 * Math.min(pz.d, 20) + ({ ropes: 10, owner: 12, who: 15, balance: 8, change: 6 }[pz.gtype] || 0)) * 1000;
    var d = pz.d, extra = { grid: 25, liar: 25, lock: 20, syllog: 10, order: 10 }[pz.gtype] || 0;
    return (35 + 6 * Math.min(d, 30) + extra) * 1000;
  }
  function scoreFor(d, ms, limit, streak) {
    var speed = Math.max(0, (limit - ms) / limit);           // 1 = instant, 0 = at the buzzer
    return Math.round(10 * d * (1 + speed) * (1 + Math.min(streak, 20) * 0.05));
  }
  function crownsFor(level) {   // crowns earned for having *reached* this level (cleared level-1)
    var cleared = level - 1, out = [];
    CROWNS.forEach(function (c) { if (cleared >= c.at) out.push(c.id); });
    for (var m = 200; m <= cleared; m += 100) out.push("mythic" + m);
    return out;
  }
  function award(p, list, ids) { var added = []; ids.forEach(function (id) { if (list.indexOf(id) < 0) { list.push(id); added.push(id); } }); return added; }
  function nextCrown(p) {
    var cleared = p.level - 1;
    for (var i = 0; i < CROWNS.length; i++) if (cleared < CROWNS[i].at) return { id: CROWNS[i].id, level: CROWNS[i].at + 1 };
    var m = Math.max(200, Math.ceil((cleared + 1) / 100) * 100); return { id: "mythic" + m, level: m + 1 };
  }

  /* answer the current level puzzle. ms = time taken. */
  function answer(p, given, ms, taken) {
    var id = currentId(p), limit = timeLimit(id);
    if (!P.check(id, given)) { p.wrong++; p.streak = 0; return { correct: false, id: id }; }
    var d = levelD(p.level), lvl = p.level;
    taken = taken || [];
    var raw = scoreFor(d, ms, limit, p.streak);
    var pts = scoreAfterClues(raw, taken, d);
    var clean = taken.length === 0;
    p.points += pts; p.streak++; p.solved++;
    if (p.streak > p.bestStreak) p.bestStreak = p.streak;
    if (clean) p.cleanSolved++;
    var prevBest = p.best[lvl], newBest = prevBest == null || ms < prevBest;
    if (newBest) p.best[lvl] = Math.round(ms);
    var prevClean = p.bestClean[lvl], newCleanBest = clean && (prevClean == null || ms < prevClean);
    if (newCleanBest) p.bestClean[lvl] = Math.round(ms);
    p.level++; p.attempt = 0;
    var crowns = award(p, p.crowns, crownsFor(p.level));
    var badges = award(p, p.badges, STREAK_BADGES.filter(function (n) { return p.streak >= n; }).map(function (n) { return "s" + n; }));
    badges = badges.concat(award(p, p.badges, CLEAN_BADGES.filter(function (n) { return p.cleanSolved >= n; }).map(function (n) { return "c" + n; })));
    return { correct: true, id: id, pts: pts, raw: raw, ms: ms, level: lvl, taken: taken.slice(), clean: clean, newBest: newBest && prevBest != null, firstTime: prevBest == null, newCleanBest: newCleanBest && prevClean != null, crowns: crowns, badges: badges };
  }
  function timeout(p) { p.streak = 0; p.attempt++; return { timeout: true }; }
  function skipPuzzle(p) { p.streak = 0; p.attempt++; }

  /* ---------- daily login streak + daily challenge ---------- */
  function touchDay(p, today) {
    today = today || dayStr();
    if (p.days.last === today) return { badges: [], same: true };
    p.days.streak = p.days.last === prevDay(today) ? p.days.streak + 1 : 1;
    p.days.last = today;
    if (p.days.streak > p.days.best) p.days.best = p.days.streak;
    if (p.daily.date !== today) p.daily = { date: today, idx: 0, score: 0, done: false };
    var badges = award(p, p.badges, DAY_BADGES.filter(function (n) { return p.days.streak >= n; }).map(function (n) { return "d" + n; }));
    return { badges: badges, streak: p.days.streak };
  }
  function dailyIds(today) {   // the same 5 puzzles for everyone on a date, rising difficulty
    var h = hash("daily:" + today), out = [], ts = G.NEW_TYPES || G.REASON_TYPES;
    for (var i = 0; i < DAILY_N; i++) {
      var d = 3 + i * 2 + (h % 3), t = ts[(h + i * 7) % ts.length];
      out.push("g." + t + "." + capD(t, d) + "." + ((hash(today + "#" + i) % 2000000000) + 1));
    }
    return out;
  }
  function dailyAnswer(p, today, given, ms) {
    today = today || dayStr();
    if (p.daily.date !== today) p.daily = { date: today, idx: 0, score: 0, done: false };
    if (p.daily.done) return { ok: false };
    var id = dailyIds(today)[p.daily.idx];
    if (!P.check(id, given)) return { ok: true, correct: false };
    var d0 = P.get(id).d, taken = arguments[4] || [];
    var pts = scoreAfterClues(scoreFor(d0, ms, timeLimit(id), 0), taken, d0);
    p.daily.score += pts; p.points += pts; p.daily.idx++;
    if (p.daily.idx >= DAILY_N) p.daily.done = true;
    return { ok: true, correct: true, pts: pts, done: p.daily.done, taken: taken.slice(), clean: taken.length === 0 };
  }
  function dailySkip(p, today) { if (p.daily.date === (today || dayStr()) && !p.daily.done) { p.daily.idx++; if (p.daily.idx >= DAILY_N) p.daily.done = true; } }

  function takeClue(p, taken, tier, level) {
    taken = taken || [];
    if (taken.indexOf(tier) >= 0) return { ok: false, reason: "taken", taken: taken };
    if (clueLocked(tier, level)) return { ok: false, reason: "locked", taken: taken };
    taken = taken.concat([tier]);
    p.cluesUsed = (p.cluesUsed || 0) + 1;
    return { ok: true, taken: taken, cost: clueCost(tier, arguments[4] != null ? arguments[4] : levelD(level)) };
  }
  var core = { KEY: KEY, CROWNS: CROWNS, STREAK_BADGES: STREAK_BADGES, DAY_BADGES: DAY_BADGES, DAILY_N: DAILY_N,
    CLUE_RATE: CLUE_RATE, CLUE_FLOOR: CLUE_FLOOR, CLUE_ORDER: CLUE_ORDER, CLEAN_BADGES: CLEAN_BADGES,
    clueCost: clueCost, clueTiers: clueTiers, clueLocked: clueLocked, scoreAfterClues: scoreAfterClues, takeClue: takeClue,
    newProfile: newProfile, load: load, save: save, levelD: levelD, typesAt: typesAt, puzzleFor: puzzleFor, currentId: currentId, catAt: catAt, funTier: funTier, FUN_LOW: FUN_LOW, FUN_HIGH: FUN_HIGH, SEEN_KEY: SEEN_KEY,
    timeLimit: timeLimit, scoreFor: scoreFor, crownsFor: crownsFor, nextCrown: nextCrown, answer: answer, timeout: timeout, skipPuzzle: skipPuzzle,
    touchDay: touchDay, dailyIds: dailyIds, dailyAnswer: dailyAnswer, dailySkip: dailySkip, dayStr: dayStr, prevDay: prevDay };
  if (typeof window === "undefined" || !window.document) return core;

  /* ======================= browser UI ======================= */
  var U = function () { return window.MindUI; };
  var store = window.localStorage;
  var prof = null;
  var R = { view: "home", t0: 0, input: "", last: null, modal: null, live: [], ch: null, client: null, shake: false, paused: 0, taken: [] };
  function T(k, v) { return U().T(k, v); }
  function esc(s) { return U().esc(s); }
  function profile() {
    if (!prof) prof = load(store);
    var nm = (U().lsGet("mau_name") || "").trim();
    if (!prof) { prof = newProfile(nm); save(store, prof); }
    if (nm && prof.name !== nm) { prof.name = nm; save(store, prof); }
    return prof;
  }
  function crownLabel(id) {
    if (id.indexOf("mythic") === 0) return "👑 " + T("cr_mythic") + " " + id.slice(6);
    if (/^s\d+$/.test(id)) return "🔥 " + T("b_streak", { n: id.slice(1) });
    if (/^d\d+$/.test(id)) return "📅 " + T("b_daily", { n: id.slice(1) });
    if (/^c\d+$/.test(id)) return "✨ " + T("b_clean", { n: id.slice(1) });
    var c = CROWNS.filter(function (x) { return x.id === id; })[0];
    return (c ? c.ic : "👑") + " " + T("cr_" + id);
  }
  function crownIcons(p) {
    var ic = p.crowns.map(function (id) { var c = CROWNS.filter(function (x) { return x.id === id; })[0]; return c ? c.ic : "👑"; });
    return ic.slice(-6).join("");
  }
  function curId() {
    var p = profile();
    if (R.view === "daily") return dailyIds(p.daily.date)[p.daily.idx];
    var before = p.cur, id = currentId(p, U().lang());
    if (p.cur !== before) save(store, p);   // remember the chosen item so a reload shows the same one
    return id;
  }
  function clueD(p, id) { return R.view === "daily" ? P.get(id).d : levelD(p.level); }
  function longest(opts) { return opts.reduce(function (m, o) { return Math.max(m, String(o.label).length); }, 0); }   // long answers (riddles) get one column
  function fmtS(ms) { return (Math.round(ms / 100) / 10).toFixed(1) + "s"; }

  function homeHTML() {
    var p = profile(), today = dayStr(), nc = nextCrown(p);
    var dl = p.daily.date === today && p.daily.done ? '<p class="muted small">✅ ' + esc(T("r_dailyDone", { s: p.daily.score })) + "</p>" :
      '<button class="btn big" data-act="r_daily">📅 ' + esc(T("r_daily")) + " <small>" + esc(T("r_dailySub")) + (p.daily.date === today && p.daily.idx ? " · " + p.daily.idx + "/" + DAILY_N : "") + "</small></button>";
    return '<section class="screen center reason-home"><div class="logo-eye" aria-hidden="true">🧩</div><h1 class="title">' + esc(T("r_title")) + "</h1>" +
      (p.solved ? '<p class="sub">' + esc(T("r_welcome", { name: p.name || "🙂", n: p.level })) + "</p>" : '<p class="sub">' + esc(T("modeReasonSub")) + "</p>") +
      '<div class="r-stats"><div><b>' + p.level + "</b><small>" + esc(T("r_level", { n: "" }).trim()) + "</small></div><div><b>" + p.points + "</b><small>" + esc(T("r_points")) + "</small></div>" +
      "<div><b>🔥" + p.days.streak + "</b><small>" + esc(T("r_dayStreak", { n: "" }).trim()) + "</small></div><div><b>" + p.bestStreak + "</b><small>" + esc(T("r_bestStreak")) + "</small></div></div>" +
      (p.crowns.length ? '<div class="crown-row">' + crownIcons(p) + "</div>" : "") +
      '<p class="muted small">' + esc(T("r_nextCrown", { x: crownLabel(nc.id), n: nc.level })) + "</p>" +
      (p.solved ? '<p class="muted small">✨ ' + esc(T("r_cleanStat")) + " " + (p.cleanSolved || 0) + " · 💡 " + esc(T("r_cluesStat")) + " " + (p.cluesUsed || 0) + "</p>" : "") +
      '<button class="btn primary big pulse" data-act="r_play">▶ ' + esc(T("r_play", { n: p.level })) + "</button>" + dl +
      '<div class="row gap"><button class="btn ghost" data-act="r_crowns">👑 ' + esc(T("r_crowns")) + '</button><button class="btn ghost" data-act="r_live">🌐 ' + esc(T("r_live")) + "</button></div>" +
      '<button class="btn ghost" data-act="r_back">' + esc(T("r_back")) + "</button></section>";
  }
  function playHTML() {
    var p = profile(), id = curId(), v = P.view(id, U().lang(), null), lim = timeLimit(id), left = Math.max(0, lim - (Date.now() - R.t0));
    var daily = R.view === "daily", best = !daily && p.best[p.level], bestClean = !daily && p.bestClean[p.level];
    var gateLv = p.level, openT = clueTiers(gateLv), texts = P.clues(id, U().lang());
    var head = daily ? T("r_dailyQ", { i: p.daily.idx + 1, n: DAILY_N }) : T("r_level", { n: p.level });
    var bestBits = best ? " · ⏱ " + esc(T("r_bestTime")) + " " + fmtS(best) + (bestClean && bestClean === best ? " ✨" : "") : "";
    if (bestClean && bestClean !== best) bestBits += " · ✨ " + esc(T("r_cleanBest")) + " " + fmtS(bestClean);
    var none = openT.length === 0;
    var clueBtn = '<button type="button" class="clue-btn" data-act="r_clue"' + (none && !R.taken.length ? " disabled title=\"" + esc(T("r_clueLockAll")) + "\"" : "") + '>💡 ' + esc(T("r_clue")) +
      (R.taken.length || openT.length ? " <small>" + esc(T("r_clueLeft", { n: openT.filter(function (t) { return R.taken.indexOf(t) < 0; }).length })) + "</small>" : "") + "</button>";
    var takenHtml = "";
    if (R.taken.length) {
      takenHtml = '<div class="r-taken">' + R.taken.map(function (tier) {
        return '<div class="cl"><b>' + esc(T(tier === "easy" ? "r_clueEasy" : tier === "medium" ? "r_clueMed" : "r_clueHard")) + "</b>" + esc(texts[tier]) + "</div>";
      }).join("") + "</div>";
    }
    var html = '<section class="screen reason-play"><header class="hud"><div class="hud-l"><b>' + esc(head) + "</b><small>🔥 " + esc(T("r_streak")) + " " + p.streak + " · " + p.points + " " + esc(T("r_points")) +
      bestBits + '</small></div><div class="timer" id="rTimer">⏱ ' + U().fmtClock(left) + '</div><button class="icon-btn" data-act="r_home" aria-label="' + esc(T("r_quit")) + '">✕</button></header>' +
      '<div class="r-bar"><i id="rBar" style="width:' + (100 * left / lim).toFixed(1) + '%"></i></div>' +
      '<div class="pz-card' + (R.shake ? " shake" : "") + '" id="pzcard"><div class="pz-head"><span class="cat">' + esc(T("cat_" + v.cat)) + ' <i class="lvl">' + esc(T("r_hard")) + " " + v.d + "</i></span>" + clueBtn + "</div>" +
      '<p class="pz-q">' + esc(v.q) + "</p>" + (v.body ? '<div class="pz-body">' + v.body + "</div>" : "") + (v.note ? '<p class="pz-note">' + esc(v.note) + "</p>" : "") + takenHtml;
    R.shake = false;
    if (v.type === "keypad") html += U().keypadHTML(R.input).replace(/data-act="key"/g, 'data-act="r_key"');
    else html += '<div class="choices' + (v.options.length > 2 ? (longest(v.options) > 4 ? " list" : " grid" + (v.options.length > 4 ? "3" : "4")) : "") + '">' + v.options.map(function (o) { return '<button class="btn choice" data-act="r_choice" data-k="' + o.k + '">' + esc(o.label) + "</button>"; }).join("") + "</div>";
    return html + "</div></section>";
  }
  function resultHTML() {
    var r = R.last, p = profile();
    var extra = (r.crowns || []).concat(r.badges || []).map(function (id) { return '<div class="r-crown">' + esc(T("r_newCrown", { x: crownLabel(id) })) + "</div>"; }).join("");
    var rv = r.id ? P.reveal(r.id, U().lang()) : "";
    return '<section class="screen center reason-res"><div class="big-ok">✅</div><h2>' + esc(T("r_correct", { n: r.pts, t: (Math.round(r.ms / 100) / 10).toFixed(1) })) + "</h2>" +
      (rv ? '<p class="reveal">💬 ' + esc(rv) + "</p>" : "") +
      (r.newCleanBest ? '<p class="new-best clean-tag">✨ ' + esc(T("r_newBestClean")) + "</p>" : r.newBest ? '<p class="new-best">⏱ ' + esc(T("r_newBest")) + "</p>" : "") + extra +
      '<p class="muted">' + (r.clean || !(r.taken && r.taken.length) ? "✨ " + esc(T("r_noClue")) : "💡 " + esc(T("r_clueUsed", { n: (r.taken || []).length }))) +
      " · 🔥 " + esc(T("r_streak")) + " " + p.streak + " · " + p.points + " " + esc(T("r_points")) + "</p>" +
      (r.daily ? (p.daily.done ? '<p>' + esc(T("r_dailyDone", { s: p.daily.score })) + '</p><button class="btn primary big" data-act="r_home">' + esc(T("r_back")) + "</button>" : '<button class="btn primary big pulse" data-act="r_nextDaily">' + esc(T("r_next")) + "</button>")
        : '<button class="btn primary big pulse" data-act="r_next">' + esc(T("r_next")) + " <small>" + esc(T("r_level", { n: p.level })) + "</small></button>") +
      '<button class="btn ghost" data-act="r_home">' + esc(T("r_back")) + "</button></section>";
  }
  function crownsModal() {
    var p = profile(), all = CROWNS.map(function (c) { return c.id; }).concat(STREAK_BADGES.map(function (n) { return "s" + n; }), DAY_BADGES.map(function (n) { return "d" + n; }), CLEAN_BADGES.map(function (n) { return "c" + n; }));
    p.crowns.concat(p.badges).forEach(function (id) { if (all.indexOf(id) < 0) all.push(id); });
    var have = p.crowns.concat(p.badges);
    var rows = all.map(function (id) {
      var c = CROWNS.filter(function (x) { return x.id === id; })[0];
      var hint = c ? " · " + T("r_level", { n: c.at + 1 }) : "";
      return '<li class="' + (have.indexOf(id) >= 0 ? "got" : "") + '">' + esc(crownLabel(id)) + '<small class="muted">' + esc(hint) + "</small></li>";
    }).join("");
    return '<div class="modal-back" data-act="r_close"><div class="modal" role="dialog"><h2>👑 ' + esc(T("r_crowns")) + '</h2><ul class="crowns">' + rows + '</ul><button class="btn" data-act="r_close">' + esc(T("close")) + "</button></div></div>";
  }
  function liveModal() {
    var rows = R.live.length ? R.live.map(function (x, i) { return '<li><span class="rk">' + (i + 1) + "</span><b>" + esc(x.name || "?") + '</b><span class="muted small">' + esc(T("r_level", { n: x.level })) + '</span><span class="sc">' + x.points + "</span></li>"; }).join("")
      : '<li class="muted">' + esc(R.liveErr ? T("r_liveOff") : T("mpConnecting")) + "</li>";
    return '<div class="modal-back" data-act="r_close"><div class="modal" role="dialog"><h2>🌐 ' + esc(T("r_live")) + '</h2><p class="muted small">' + esc(T("r_liveSub")) + '</p><ol class="board">' + rows + '</ol><button class="btn" data-act="r_close">' + esc(T("close")) + "</button></div></div>";
  }
  function screen() {
    var h;
    if (R.view === "play" || R.view === "daily") h = playHTML();
    else if (R.view === "res") h = resultHTML();
    else h = homeHTML();
    if (R.modal === "crowns") h += crownsModal();
    else if (R.modal === "live") h += liveModal();
    else if (R.modal === "clue") h += clueModal();
    return h;
  }
  function clueModal() {
    var p = profile(), id = curId(), d = clueD(p, id), texts = P.clues(id, U().lang()), gate = p.level;
    var rows = CLUE_ORDER.map(function (tier) {
      var lock = clueLocked(tier, gate), got = R.taken.indexOf(tier) >= 0, cost = clueCost(tier, d);
      var label = T(tier === "easy" ? "r_clueEasy" : tier === "medium" ? "r_clueMed" : "r_clueHard");
      var why = lock === "all" ? T("r_clueLockAll") : lock === "easy" ? T("r_clueLockEasy") : lock === "medium" ? T("r_clueLockMed") : "";
      var cls = "btn clue-opt" + (lock ? " locked" : "") + (got ? " got" : "");
      var act = (lock || got) ? "" : ' data-act="r_take" data-v="' + tier + '"';
      return '<button type="button" class="' + cls + '"' + act + (lock ? ' disabled title="' + esc(why) + '"' : "") + '><span class="row"><b>' +
        esc(label) + "</b><span class=\"cost\">" + esc(T("r_clueCost", { n: cost })) + "</span></span>" +
        (got ? '<div class="got-txt">' + esc(texts[tier]) + "</div>" : "") +
        (lock ? '<span class="why">' + esc(why) + "</span>" : got ? '<span class="why">' + esc(T("r_clueTaken")) + "</span>" : "") +
        "</button>";
    }).join("");
    var none = clueTiers(gate).length === 0;
    return '<div class="modal-back" data-act="r_close"><div class="modal clue-sheet" role="dialog"><h2>💡 ' + esc(T("r_cluePick")) + "</h2>" +
      (none ? '<p class="muted">' + esc(T("r_clueNone")) + " — " + esc(T("r_clueLockAll")) + "</p>" : "") +
      rows + '<button class="btn" data-act="r_close">' + esc(T("close")) + "</button></div></div>";
  }
  function openHome() {
    var p = profile(), t = touchDay(p);
    save(store, p);
    if (t.badges && t.badges.length) U().toast(T("r_newCrown", { x: crownLabel(t.badges[0]) }), "ok");
    R.view = "home";
  }
  function startPlay(view) { R.view = view; R.t0 = Date.now(); R.input = ""; R.taken = []; R.modal = null; U().render(); }
  function submit(given) {
    var p = profile(), ms = Date.now() - R.t0, r;
    if (R.view === "daily") {
      r = dailyAnswer(p, p.daily.date, given, ms, R.taken);
      if (r.correct) { R.last = { pts: r.pts, ms: ms, daily: true, taken: (r.taken || []).slice(), clean: !!r.clean }; R.view = "res"; done(); } else wrong();
    } else {
      r = answer(p, given, ms, R.taken);
      if (r.correct) { R.last = r; R.view = "res"; done(); } else wrong();
    }
    save(store, p); trackLive(); U().render();
  }
  function done() { U().sfx("unlock"); setTimeout(function () { U().burstAt("app", true); }, 30); }
  function wrong() { U().sfx("bad"); U().effect("flash-red"); U().toast(T("r_wrong"), "bad"); R.input = ""; R.shake = true; }
  setInterval(function () {
    if (!U() || U().ui.screen !== "reason" || (R.view !== "play" && R.view !== "daily") || document.hidden) { if (document.hidden && R.t0 && !R.paused) R.paused = Date.now(); return; }
    if (R.paused) { R.t0 += Date.now() - R.paused; R.paused = 0; }   // pausing the tab pauses the timer
    var id = curId(), lim = timeLimit(id), left = lim - (Date.now() - R.t0);
    var tEl = document.getElementById("rTimer"), bar = document.getElementById("rBar");
    if (tEl) { tEl.textContent = "⏱ " + U().fmtClock(left); tEl.classList.toggle("low", left < 10000); }
    if (bar) bar.style.width = Math.max(0, 100 * left / lim).toFixed(1) + "%";
    if (left <= 0) {
      var p = profile();
      if (R.view === "daily") dailySkip(p, p.daily.date); else timeout(p);
      save(store, p);
      U().sfx("bad"); U().toast(T("r_timeout"), "bad");
      if (R.view === "daily" && p.daily.done) R.view = "home";
      R.t0 = Date.now(); R.input = ""; R.taken = []; U().render();
    }
  }, 250);

  /* live board: Supabase Realtime presence only (no tables) */
  function openLive() {
    R.modal = "live"; R.live = []; R.liveErr = false; U().render();
    if (!window.MindNet) return;
    window.MindNet.loadSB().then(function (sb) {
      if (!R.client) R.client = sb.createClient("https://mnmytssuuesjzdzahvve.supabase.co", "sb_publishable_JSS8UTTqkSFkHN5RHXq8KQ_mglL8gHX", { auth: { persistSession: false, autoRefreshToken: false } });
      if (R.ch) { trackLive(); return; }
      var p = profile();
      R.ch = R.client.channel("mau:reason-live", { config: { presence: { key: window.MindNet.uid() } } });
      R.ch.on("presence", { event: "sync" }, function () {
        var ps = R.ch.presenceState(), list = [];
        Object.keys(ps).forEach(function (k) { var m = ps[k][0]; if (m) list.push({ name: m.name, level: m.level, points: m.points }); });
        list.sort(function (a, b) { return b.level - a.level || b.points - a.points; });
        R.live = list.slice(0, 30);
        if (R.modal === "live") U().render();
      });
      R.ch.subscribe(function (s) { if (s === "SUBSCRIBED") trackLive(); else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") { R.liveErr = true; U().render(); } });
      void p;
    }, function () { R.liveErr = true; U().render(); });
  }
  function trackLive() { if (R.ch) { var p = profile(); try { R.ch.track({ name: p.name || "🙂", level: p.level, points: p.points }); } catch (e) { /* ignore */ } } }

  function click(act, el, ev) {
    var v = el.getAttribute("data-v");
    switch (act) {
      case "r_back": U().ui.screen = "title"; R.view = "home"; U().render(); break;
      case "r_home": openHome(); U().render(); break;
      case "r_play": case "r_next": startPlay("play"); break;
      case "r_daily": case "r_nextDaily": { var p = profile(); touchDay(p); save(store, p); if (p.daily.done) { R.view = "home"; U().render(); } else startPlay("daily"); break; }
      case "r_crowns": R.modal = "crowns"; U().render(); break;
      case "r_live": openLive(); break;
      case "r_close": if (el.tagName === "BUTTON" || (ev && ev.target === el)) { R.modal = null; U().render(); } break;
      case "r_clue": R.modal = "clue"; U().render(); break;
      case "r_take": {
        var p2 = profile(), res = takeClue(p2, R.taken, v, p2.level, clueD(p2, curId()));
        if (res.ok) { R.taken = res.taken; save(store, p2); }
        U().render();
        break;
      }
      case "r_choice": submit(el.getAttribute("data-k")); break;
      case "r_key": {
        U().sfx("tap");
        if (v === "⌫") R.input = R.input.slice(0, -1);
        else if (v === "✓") { if (R.input) submit(R.input); return; }
        else if (R.input.length < 8) R.input += v;
        var disp = document.querySelector(".kp-display");
        if (disp) { disp.textContent = R.input || "—"; disp.classList.toggle("empty", !R.input); }
        break;
      }
    }
  }
  core.screen = function () { if (!R.opened) { R.opened = true; openHome(); } return screen(); };
  core.click = click;
  core.profile = profile;
  return core;
});
