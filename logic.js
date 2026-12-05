/* ഉള്ളിലെ ശത്രു — campaign engine (no DOM).
 * State is plain JSON (save/load, future multiplayer: bots can be replaced by real players).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./puzzles.js"));
  else root.MindLogic = factory(root.MindPuzzles);
})(typeof globalThis !== "undefined" ? globalThis : this, function (P) {
  "use strict";
  var VERSION = 3;
  var MAX_FUSES = 3, SWAPS = 2, HELP_COOLDOWN = 8000;
  var CHAMBERS = [
    { slots: 4, mine: 2, d: 1 }, { slots: 4, mine: 2, d: 1 }, { slots: 5, mine: 3, d: 2 },
    { slots: 5, mine: 3, d: 2 }, { slots: 6, mine: 3, d: 3 }, { slots: 6, mine: 3, d: 3 }
  ];
  var ATTRS = {
    glasses: ["yes", "no"], hand: ["left", "right"], night: ["archive", "lab", "canteen", "parking"],
    colour: ["red", "blue", "green", "yellow"], shoes: ["sneakers", "boots", "sandals"]
  };
  var ATTR_KEYS = ["glasses", "hand", "night", "colour", "shoes"];
  var SPECIALTIES = ["riddle", "math", "sequence", "logic", "cipher", "word", "visual", "memory", "clock"];
  var PALETTE = ["#b5654a", "#4a7fb5", "#5aa06a", "#a07ac0", "#c0a04a", "#c05a7a"];
  var EV_KINDS = ["cipher", "tap", "photo", "cctv", "print"];
  var CIPHER_SYMS = ["☽", "✦", "◆", "♣", "♠", "☀", "✚", "◎"];

  /* ---------- deterministic RNG (state stays JSON) ---------- */
  function rnd(st) {
    var s = (st.rngState | 0) || 1;
    s = (s + 0x6d2b79f5) | 0; st.rngState = s;
    var t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function rint(st, a, b) { return a + Math.floor(rnd(st) * (b - a + 1)); }
  function pick(st, arr) { return arr[Math.floor(rnd(st) * arr.length)]; }
  function shuffle(st, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(st) * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function rfn(st) { return function () { return rnd(st); }; }

  /* ---------- case (who is the Mind) ---------- */
  function matches(bot, fact) { return bot.attrs[fact.cat] === fact.val; }
  function candidatesAfter(bots, facts, k) {
    return bots.filter(function (b) { for (var i = 0; i < k; i++) if (!matches(b, facts[i])) return false; return true; });
  }
  function generateCase(st) {
    for (var attempt = 0; attempt < 5000; attempt++) {
      var bots = [];
      for (var i = 0; i < 4; i++) {
        var a = {};
        ATTR_KEYS.forEach(function (k) { a[k] = pick(st, ATTRS[k]); });
        bots.push({ attrs: a });
      }
      var sigs = bots.map(function (b) { return ATTR_KEYS.map(function (k) { return b.attrs[k]; }).join("|"); });
      if (sigs.filter(function (s, i) { return sigs.indexOf(s) !== i; }).length) continue;
      var mind = rint(st, 0, 3);
      var facts = shuffle(st, ATTR_KEYS).map(function (k) { return { cat: k, val: bots[mind].attrs[k] }; });
      var c1 = candidatesAfter(bots, facts, 1).length, c3 = candidatesAfter(bots, facts, 3).length, c5 = candidatesAfter(bots, facts, 5).length;
      if (c1 >= 3 && c3 >= 2 && c5 === 1) return { attrs: bots.map(function (b) { return b.attrs; }), mind: mind, facts: facts };
    }
    throw new Error("case generation failed");
  }

  /* ---------- evidence puzzles ---------- */
  function genEvidence(st, kind, level) {
    var d = { kind: kind };
    if (kind === "cipher") {
      var syms = shuffle(st, CIPHER_SYMS).slice(0, 6), digits = shuffle(st, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6);
      d.key = syms.map(function (s, i) { return [s, digits[i]]; });
      var len = level < 2 ? 3 : 4, code = [];
      for (var i = 0; i < len; i++) code.push(rint(st, 0, 5));
      if (digits[code[0]] === 0) code[0] = (code[0] + 1) % 6;
      d.code = code.map(function (i) { return syms[i]; });
      d.ans = code.map(function (i) { return String(digits[i]); }).join("");
    } else if (kind === "tap") {
      var n = level < 2 ? 3 : 4; d.groups = [];
      for (var j = 0; j < n; j++) d.groups.push(rint(st, 1, 6));
      d.ans = d.groups.join("");
    } else if (kind === "photo") {
      var strips = level < 2 ? 4 : 5; d.n = strips; d.ys = [];
      for (var k = 0; k <= strips * 2; k++) d.ys.push(rint(st, 15, 85));
      var order;
      do { order = shuffle(st, range(strips)); } while (isIdentity(order));
      d.start = order; d.ans = range(strips).join(",");
    } else if (kind === "cctv") {
      var times;
      for (;;) {
        times = []; for (var m = 0; m < 4; m++) times.push(rint(st, 0, 54) * 5); // 19:00 .. 23:30
        var sorted = times.slice().sort(function (a, b) { return a - b; }), ok = true;
        for (var q = 1; q < 4; q++) if (sorted[q] - sorted[q - 1] < 25) ok = false;
        if (ok) break;
      }
      d.times = times.map(function (x) { return 19 * 60 + x; });
      var idx = range(4).sort(function (a, b) { return d.times[a] - d.times[b]; });
      d.ans = idx.join(",");
    } else if (kind === "print") {
      var target = []; for (var r = 0; r < 6; r++) target.push(rint(st, 0, 7));
      var cands = [target.slice()];
      while (cands.length < 4) {
        var c = target.slice(), pos = shuffle(st, range(6)).slice(0, 2);
        pos.forEach(function (p) { c[p] = (c[p] + rint(st, 2, 6)) % 8; });
        var dup = cands.some(function (x) { return x.join() === c.join(); });
        if (!dup) cands.push(c);
      }
      var perm = shuffle(st, range(4));
      d.target = target; d.cands = perm.map(function (i) { return cands[i]; });
      d.ans = String(perm.indexOf(0));
    }
    return d;
  }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function isIdentity(a) { for (var i = 0; i < a.length; i++) if (a[i] !== i) return false; return true; }
  function checkEvidenceAnswer(ev, given) {
    if (ev.kind === "photo") return String(given) === ev.ans;
    return String(given).trim() === ev.ans;
  }

  /* ---------- game creation ---------- */
  function createGame(opts) {
    opts = opts || {};
    var st = { v: VERSION, lang: P.LANG_CODES.indexOf(opts.lang) >= 0 ? opts.lang : "en", playerName: opts.name || "",
      rngState: (opts.seed != null ? opts.seed : Math.floor(Math.random() * 2147483646) + 1) | 0,
      status: "map", chamber: 0, elapsed: 0, used: [], marks: {}, clears: [], room: null, tamper: null,
      stats: { solved: 0, helped: 0, evidence: 0, wrong: 0 }, result: null, feed: [], hint: null };
    if (!st.rngState) st.rngState = 7;
    var cs = generateCase(st);
    var names = shuffle(st, range(8)).slice(0, 4), specs = shuffle(st, SPECIALTIES), cols = shuffle(st, PALETTE);
    st.bots = cs.attrs.map(function (a, i) {
      return { id: "b" + i, nameIdx: names[i], color: cols[i], specialty: specs[i], attrs: a };
    });
    st.mindId = "b" + cs.mind;
    st.facts = cs.facts;
    var kinds = shuffle(st, EV_KINDS);
    st.evidence = kinds.map(function (k, i) { var e = genEvidence(st, k, i); e.fact = i; e.solved = false; return e; });
    return st;
  }

  function pickPuzzle(st, d) {
    var pool = P.idsForLang(st.lang).filter(function (id) { return st.used.indexOf(id) < 0; });
    if (pool.length < 4) { st.used = []; pool = P.idsForLang(st.lang); }
    var exact = pool.filter(function (id) { return P.difficulty(id) === d; });
    var near = pool.filter(function (id) { return Math.abs(P.difficulty(id) - d) <= 1; });
    var src = (exact.length && rnd(st) < 0.7) ? exact : (near.length ? near : pool);
    var id = pick(st, src);
    st.used.push(id);
    return id;
  }
  function assignPuzzle(st, slot, d) {
    slot.pid = pickPuzzle(st, d);
    slot.perm = P.makePerm(slot.pid, rfn(st));
  }

  function enterChamber(st) {
    if (st.status !== "map") return { ok: false };
    var cfg = CHAMBERS[st.chamber], slots = [];
    var botOrder = shuffle(st, st.bots.map(function (b) { return b.id; }));
    for (var i = 0; i < cfg.slots; i++) {
      var owner = i < cfg.mine ? "player" : botOrder[(i - cfg.mine) % botOrder.length];
      var s = { owner: owner, pid: null, perm: null, solved: false, solvedBy: null, progress: 0, speed: 0, stuck: false, stuckAt: null, stuckFor: 0 };
      assignPuzzle(st, s, cfg.d);
      if (owner !== "player") {
        var secs = 14 + cfg.d * 6 + rnd(st) * 8;
        s.speed = 1 / (secs * 1000);
        s.progress = -rnd(st) * 0.15;
        if (rnd(st) < 0.3) s.stuckAt = 0.4 + rnd(st) * 0.2;
      }
      slots.push(s);
    }
    slots = shuffle(st, slots);
    st.room = { slots: slots, fuses: MAX_FUSES, swaps: SWAPS, tamperPlanned: rnd(st) < 0.55, tamperDone: false, lastHelpAt: -1e9, start: st.elapsed };
    st.status = "playing"; st.hint = null; st.tamper = null;
    pushFeed(st, null, "doorOpening", {});
    return { ok: true };
  }

  function pushFeed(st, botId, key, vars) {
    st.feed.push({ botId: botId, key: key, vars: vars || {}, t: st.elapsed });
    if (st.feed.length > 4) st.feed.shift();
  }

  /* ---------- time ---------- */
  function tick(st, dt) {
    if (st.status !== "playing" || !st.room) return [];
    st.elapsed += dt;
    var events = [];
    st.room.slots.forEach(function (s, i) {
      if (s.owner === "player" || s.solved) return;
      if (s.stuck) {
        s.stuckFor += dt;
        if (s.stuckFor > 35000) { s.stuck = false; s.stuckAt = null; s.speed *= 0.6; }
        return;
      }
      s.progress += dt * s.speed;
      if (s.stuckAt != null && s.progress >= s.stuckAt) {
        s.stuck = true; s.stuckFor = 0; s.progress = s.stuckAt;
        pushFeed(st, s.owner, "bStuck", {}); events.push({ type: "stuck", slot: i, botId: s.owner });
      } else if (s.progress >= 1) {
        s.solved = true; s.solvedBy = s.owner; s.progress = 1;
        pushFeed(st, s.owner, "bDone", { n: i + 1 }); events.push({ type: "botSolved", slot: i, botId: s.owner });
      }
    });
    return events;
  }

  /* ---------- player actions in a chamber ---------- */
  function canAnswer(st, i) {
    var s = st.room && st.room.slots[i];
    return !!s && !s.solved && (s.owner === "player" || s.stuck);
  }
  function blowFuse(st) {
    st.room.fuses--; st.stats.wrong++;
    if (st.room.fuses <= 0) {
      var cfg = CHAMBERS[st.chamber];
      st.room.slots.forEach(function (s) { if (s.owner === "player" && !s.solved) assignPuzzle(st, s, cfg.d); });
      st.room.fuses = MAX_FUSES; st.hint = null;
      return true;
    }
    return false;
  }
  function submitAnswer(st, i, given) {
    if (st.status !== "playing" || !canAnswer(st, i)) return { ok: false };
    var s = st.room.slots[i];
    if (P.check(s.pid, given)) {
      var helped = s.owner !== "player";
      s.solved = true; s.solvedBy = "player"; s.stuck = false; s.progress = 1;
      if (helped) { st.stats.helped++; pushFeed(st, s.owner, "bThanks", {}); } else st.stats.solved++;
      if (st.hint && st.hint.slot === i) st.hint = null;
      return { ok: true, correct: true, helped: helped, botId: helped ? s.owner : null, allSolved: allSolved(st) };
    }
    var blackout = blowFuse(st);
    return { ok: true, correct: false, blackout: blackout };
  }
  function allSolved(st) { return !!st.room && st.room.slots.every(function (s) { return s.solved; }); }

  function swapPuzzle(st, i) {
    var s = st.room && st.room.slots[i];
    if (!s || s.solved || s.owner !== "player" || st.room.swaps <= 0) return { ok: false };
    st.room.swaps--; assignPuzzle(st, s, CHAMBERS[st.chamber].d);
    if (st.hint && st.hint.slot === i) st.hint = null;
    return { ok: true };
  }

  function bot(st, id) { for (var i = 0; i < st.bots.length; i++) if (st.bots[i].id === id) return st.bots[i]; return null; }
  function helpCooldownLeft(st) { return st.room ? Math.max(0, HELP_COOLDOWN - (st.elapsed - st.room.lastHelpAt)) : 0; }

  function askHelp(st, i, botId) {
    var s = st.room && st.room.slots[i], b = bot(st, botId);
    if (!s || s.solved || !b || st.status !== "playing") return { ok: false };
    if (helpCooldownLeft(st) > 0) return { ok: false, cooldown: helpCooldownLeft(st) };
    st.room.lastHelpAt = st.elapsed;
    var pid = s.pid, type = P.type(pid), ans = P.answerOf(pid), cat = P.cat(pid), h;
    var isMind = botId === st.mindId;
    var lie = isMind && rnd(st) < 0.75;
    if (!lie) {
      var sure = b.specialty === cat || rnd(st) < 0.6;
      if (type === "tiles") h = sure ? { key: "hSure", val: ans } : { key: "hStarts", val: P.firstTile(pid) };
      else if (sure) h = { key: "hSure", val: ans };
      else if (type === "choice") h = { key: "hNot", val: P.wrongOf(pid, rfn(st)) };
      else h = { key: parseInt(ans, 10) % 2 === 0 ? "hEven" : "hOdd" };
    } else {
      if (type === "tiles") {
        var tiles = P.get(pid).tiles, first = tiles[0];
        var others = tiles.filter(function (t) { return t !== first; });
        h = { key: "hStarts", val: others.length ? pick(st, others) : first + first };
      } else if (type === "choice") h = rnd(st) < 0.6 ? { key: "hSure", val: P.wrongOf(pid, rfn(st)) } : { key: "hNot", val: ans };
      else h = rnd(st) < 0.6 ? { key: "hSure", val: P.wrongOf(pid, rfn(st)) } : { key: parseInt(ans, 10) % 2 === 0 ? "hOdd" : "hEven" };
    }
    h.botId = botId; h.slot = i; h.pid = pid; h.lie = !!lie;
    st.hint = h;
    return { ok: true, hint: h };
  }

  /* ---------- unlocking, sabotage, evidence ---------- */
  function fmtTime(min) { var h = Math.floor(min / 60), m = min % 60; return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m; }
  function unlockChamber(st) {
    if (st.status !== "playing" || !allSolved(st) || st.tamper) return { ok: false };
    var room = st.room;
    if (room.tamperPlanned && !room.tamperDone) {
      room.tamperDone = true;
      var cands = [];
      room.slots.forEach(function (s, i) { if (s.solvedBy !== "player") cands.push(i); });
      if (!cands.length) room.slots.forEach(function (s, i) { cands.push(i); });
      var si = pick(st, cands), s = room.slots[si];
      s.owner = "player"; s.solved = false; s.solvedBy = null; s.stuck = false; s.speed = 0;
      assignPuzzle(st, s, CHAMBERS[st.chamber].d);
      var base = rint(st, 21 * 60, 23 * 60 + 40), entries = [], badges = shuffle(st, range(89).map(function (x) { return x + 10; })).slice(0, 4);
      var offs = shuffle(st, [0, 3, 7, 12, 16, 19]).slice(0, 4);
      for (var k = 0; k < 4; k++) entries.push({ time: fmtTime(Math.min(base + offs[k], 23 * 60 + 59)), badge: String(badges[k]) });
      var qi = rint(st, 0, 3);
      st.tamper = { slot: si, entries: entries, qTime: entries[qi].time, ans: entries[qi].badge, opts: shuffle(st, badges.map(String)) };
      return { ok: true, tamper: true, slot: si };
    }
    st.room = null; st.hint = null;
    if (st.chamber < 5) { st.status = "evidence"; return { ok: true, evidence: true }; }
    st.status = "accuse"; return { ok: true, accuse: true };
  }
  function answerTamper(st, badge) {
    if (!st.tamper) return { ok: false };
    var t = st.tamper; st.tamper = null;
    if (String(badge) !== t.ans) { var bo = blowFuse(st); return { ok: true, correct: false, blackout: bo }; }
    var revealed = revealedFacts(st);
    var innocents = st.bots.filter(function (b) { return b.id !== st.mindId && st.clears.indexOf(b.id) < 0; });
    if (!innocents.length) return { ok: true, correct: true, cleared: null };
    var stillSus = innocents.filter(function (b) { return revealed.every(function (f) { return matches(b, f); }); });
    var c = pick(st, stillSus.length ? stillSus : innocents);
    st.clears.push(c.id);
    pushFeed(st, null, "fBonus", { botId: c.id });
    return { ok: true, correct: true, cleared: c.id };
  }
  function skipTamper(st) { if (!st.tamper) return { ok: false }; st.tamper = null; return { ok: true }; }

  function currentEvidence(st) { return st.status === "evidence" ? st.evidence[st.chamber] : null; }
  function solveEvidence(st, given) {
    var ev = currentEvidence(st);
    if (!ev || ev.solved) return { ok: false };
    if (!checkEvidenceAnswer(ev, given)) return { ok: true, correct: false };
    ev.solved = true; st.stats.evidence++;
    return { ok: true, correct: true, fact: st.facts[ev.fact] };
  }
  function continueToMap(st) {
    var ev = currentEvidence(st);
    if (!ev || !ev.solved) return { ok: false };
    st.chamber++; st.status = "map";
    return { ok: true };
  }
  function revealedFacts(st) {
    return st.evidence.filter(function (e) { return e.solved; }).map(function (e) { return st.facts[e.fact]; });
  }
  function consistent(st, botId) {
    var b = bot(st, botId);
    if (!b || st.clears.indexOf(botId) >= 0) return false;
    return revealedFacts(st).every(function (f) { return matches(b, f); });
  }
  function toggleMark(st, botId) { if (st.marks[botId]) delete st.marks[botId]; else st.marks[botId] = true; return !!st.marks[botId]; }

  function accuse(st, botId) {
    if (st.status !== "accuse" || !bot(st, botId)) return { ok: false };
    st.status = "ended";
    st.result = { accused: botId, caught: botId === st.mindId };
    return { ok: true, caught: st.result.caught, mindId: st.mindId };
  }

  function setLanguage(st, lang) {
    if (P.LANG_CODES.indexOf(lang) < 0) return false;
    st.lang = lang; st.hint = null;
    if (st.room) st.room.slots.forEach(function (s) {
      if (!P.availableIn(s.pid, lang)) assignPuzzle(st, s, CHAMBERS[st.chamber].d);
    });
    return true;
  }

  function serialize(st) { return JSON.stringify(st); }
  function deserialize(str) {
    try { var st = JSON.parse(str); if (!st || st.v !== VERSION || !st.bots) return null; return st; } catch (e) { return null; }
  }

  return {
    VERSION: VERSION, CHAMBERS: CHAMBERS, ATTRS: ATTRS, ATTR_KEYS: ATTR_KEYS, MAX_FUSES: MAX_FUSES, HELP_COOLDOWN: HELP_COOLDOWN,
    createGame: createGame, generateCase: generateCase, genEvidence: genEvidence, checkEvidenceAnswer: checkEvidenceAnswer,
    enterChamber: enterChamber, tick: tick, submitAnswer: submitAnswer, canAnswer: canAnswer, swapPuzzle: swapPuzzle,
    askHelp: askHelp, helpCooldownLeft: helpCooldownLeft, unlockChamber: unlockChamber, allSolved: allSolved,
    answerTamper: answerTamper, skipTamper: skipTamper, currentEvidence: currentEvidence, solveEvidence: solveEvidence,
    continueToMap: continueToMap, revealedFacts: revealedFacts, consistent: consistent, toggleMark: toggleMark,
    accuse: accuse, setLanguage: setLanguage, serialize: serialize, deserialize: deserialize, bot: bot,
    candidatesAfter: candidatesAfter, matches: matches, fmtTime: fmtTime
  };
});
