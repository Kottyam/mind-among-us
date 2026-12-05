/* ഉള്ളിലെ ശത്രു — game engine v4 (no DOM).
 * Story (6 chambers) -> endless rooms with rising difficulty, roguelike modifier cards,
 * hearts / room timer / score, and multiplayer-ready actions (every action takes the acting uid).
 * State is plain JSON: the multiplayer host runs this engine and broadcasts the state.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./puzzles.js"), require("./i18n.js"));
  else root.MindLogic = factory(root.MindPuzzles, root.MindI18n);
})(typeof globalThis !== "undefined" ? globalThis : this, function (P, I) {
  "use strict";
  var VERSION = 4;
  var MAX_FUSES = 3, SWAPS = 2, HELP_COOLDOWN = 8000, MAX_HEARTS = 5, START_HEARTS = 3, STORY_ROOMS = 6;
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
  var PALETTE = ["#b5654a", "#4a7fb5", "#5aa06a", "#a07ac0", "#c0a04a", "#c05a7a", "#4ab0a8", "#c07a40", "#7a8ac0", "#a0a0a0"];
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
  function generateCase(st, n) {
    n = n || 4;
    for (var attempt = 0; attempt < 5000; attempt++) {
      var bots = [];
      for (var i = 0; i < n; i++) {
        var a = {};
        ATTR_KEYS.forEach(function (k) { a[k] = pick(st, ATTRS[k]); });
        bots.push({ attrs: a });
      }
      var sigs = bots.map(function (b) { return ATTR_KEYS.map(function (k) { return b.attrs[k]; }).join("|"); });
      if (sigs.filter(function (s, i) { return sigs.indexOf(s) !== i; }).length) continue;
      var mind = rint(st, 0, n - 1);
      var facts = shuffle(st, ATTR_KEYS).map(function (k) { return { cat: k, val: bots[mind].attrs[k] }; });
      var c1 = candidatesAfter(bots, facts, 1).length, c3 = candidatesAfter(bots, facts, 3).length, c5 = candidatesAfter(bots, facts, 5).length;
      if (c1 >= Math.min(3, n) && c3 >= 2 && c5 === 1) return { attrs: bots.map(function (b) { return b.attrs; }), mind: mind, facts: facts };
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

  /* ---------- modifiers (roguelike cards) ---------- */
  // dur: rooms it lasts (-1 = permanent, 0 = instant). mult: score multiplier while active.
  var MODS = {
    time:   { icon: "⏳", dur: -1, boon: true, max: 4 },
    fuse:   { icon: "🔌", dur: -1, boon: true, max: 2 },
    heart:  { icon: "❤️", dur: 0, boon: true },
    skip:   { icon: "⏭️", dur: 0, boon: true },
    oracle: { icon: "🔮", dur: 0, boon: true },
    swap:   { icon: "🔁", dur: -1, boon: true, max: 2 },
    slow:   { icon: "🐢", dur: 3, boon: true },
    reveal: { icon: "🕵️", dur: 0, boon: true },
    easy:   { icon: "🪶", dur: 1, boon: true },
    double: { icon: "🎲", dur: 3, mult: 2, harder: 2 },
    glass:  { icon: "🥀", dur: 3, mult: 2 },
    blind:  { icon: "🙈", dur: 2, mult: 1.5 },
    dark:   { icon: "🌑", dur: 2, mult: 1.4 },
    rush:   { icon: "⚡", dur: 2, mult: 1.3 }
  };
  var BOONS = Object.keys(MODS).filter(function (k) { return MODS[k].boon; });
  var CURSES = Object.keys(MODS).filter(function (k) { return !MODS[k].boon; });
  function modCount(st, id) { return st.mods.filter(function (m) { return m.id === id; }).length; }
  function hasMod(st, id) { return modCount(st, id) > 0; }
  function multiplier(st) {
    var m = 1; st.mods.forEach(function (x) { if (MODS[x.id].mult) m *= MODS[x.id].mult; });
    return Math.min(m, 8);
  }
  function eligible(st, id) {
    var M = MODS[id];
    if (M.max && modCount(st, id) >= M.max) return false;
    if (M.dur > 0 && hasMod(st, id)) return false;
    if (id === "heart" && st.hearts >= MAX_HEARTS) return false;
    if (id === "glass" && st.hearts <= 1) return false;
    if (id === "reveal") return st.depth < STORY_ROOMS - 1 && !st.noCase && innocentsLeft(st).length > 1;
    if (id === "oracle" && st.noCase && !st.mindIsBot) return false;
    return true;
  }
  function innocentsLeft(st) {
    return st.suspects.filter(function (id) { return id !== st.mindId && st.clears.indexOf(id) < 0; });
  }
  function dealCards(st) {
    var boons = shuffle(st, BOONS.filter(function (k) { return eligible(st, k); }));
    var curses = shuffle(st, CURSES.filter(function (k) { return eligible(st, k); }));
    var out = [];
    if (curses.length && rnd(st) < 0.6) { out = boons.slice(0, 2); out.push(curses[0]); }
    else out = boons.slice(0, 3);
    return shuffle(st, out);
  }
  function applyMod(st, id) {
    var M = MODS[id], res = { id: id };
    if (id === "heart") st.hearts = Math.min(MAX_HEARTS, st.hearts + 1);
    else if (id === "skip") st.tokens.skip++;
    else if (id === "oracle") st.tokens.oracle += 3;
    else if (id === "reveal") {
      var inn = innocentsLeft(st);
      if (inn.length) { var c = pick(st, inn); st.clears.push(c); res.cleared = c; pushFeed(st, null, "fBonus", { botId: c }); }
    } else if (id === "glass") st.hearts = Math.max(1, st.hearts - 1);
    else if (id === "rush") st.hearts = Math.min(MAX_HEARTS, st.hearts + 1);
    if (M.dur !== 0) st.mods.push({ id: id, left: M.dur });
    return res;
  }
  function ageMods(st) {
    st.mods = st.mods.filter(function (m) { if (m.left < 0) return true; m.left--; return m.left > 0; });
  }

  /* ---------- seats & game creation ---------- */
  function seat(st, id) { for (var i = 0; i < st.seats.length; i++) if (st.seats[i].id === id) return st.seats[i]; return null; }
  function bot(st, id) { var s = seat(st, id); return s && s.kind === "bot" ? s : s; }
  function humanSeat(st, uid) { for (var i = 0; i < st.seats.length; i++) if (st.seats[i].uid === uid) return st.seats[i]; return null; }
  function humans(st) { return st.seats.filter(function (s) { return s.kind === "human"; }); }
  function bots(st) { return st.seats.filter(function (s) { return s.kind === "bot"; }); }
  function onlineHumans(st) {
    var h = humans(st).map(function (s) { return s.uid; });
    if (!st.online) return h;
    return h.filter(function (u) { return st.online.indexOf(u) >= 0; });
  }

  /* opts: {lang, seed, mode:'story'|'endless', humans:[{uid,name}], humanMind:bool, mp:bool} */
  function createGame(opts) {
    opts = opts || {};
    var hs = (opts.humans && opts.humans.length) ? opts.humans.slice(0, 8) : [{ uid: "me", name: opts.name || "" }];
    var mp = !!opts.mp;
    var st = { v: VERSION, lang: P.LANG_CODES.indexOf(opts.lang) >= 0 ? opts.lang : "en", mp: mp,
      mode: opts.mode === "endless" ? "endless" : "story",
      seed: (opts.seed != null ? opts.seed : Math.floor(Math.random() * 2147483646) + 1) | 0,
      status: "map", depth: 0, elapsed: 0, clock: 0, used: [], gsig: [], lastTypes: [], clears: [], room: null, tamper: null,
      hearts: START_HEARTS, score: 0, mods: [], tokens: { skip: 0, oracle: 0 }, perk: null, vote: null,
      hints: {}, feed: [], seq: 0, result: null, online: null, players: {},
      stats: { solved: 0, helped: 0, evidence: 0, wrong: 0, rooms: 0 } };
    st.rngState = st.seed || 7;
    var nH = hs.length, total = Math.max(5, Math.min(10, nH + 2));
    var names = shuffle(st, range(8)), cols = shuffle(st, PALETTE), specs = shuffle(st, SPECIALTIES);
    st.seats = [];
    hs.forEach(function (h, i) {
      st.seats.push({ id: "h" + i, kind: "human", uid: h.uid, name: String(h.name || "").slice(0, 16), color: cols[i % cols.length], specialty: specs[i % specs.length], attrs: null });
      st.players[h.uid] = { name: String(h.name || "").slice(0, 16), score: 0, cracks: 0, steals: 0, wrong: 0, seat: "h" + i };
    });
    for (var b = 0; st.seats.length < total; b++) {
      var k = st.seats.length;
      st.seats.push({ id: "b" + b, kind: "bot", nameIdx: names[b % names.length], color: cols[k % cols.length], specialty: specs[k % specs.length], attrs: null });
    }
    var humanMind = !!opts.humanMind && mp && nH >= 3;
    st.suspects = st.seats.filter(function (s) { return humanMind || s.kind === "bot"; }).map(function (s) { return s.id; });
    var cs = generateCase(st, st.suspects.length);
    var mindIdx = humanMind ? rint(st, 0, nH - 1) : cs.mind;   // human mind: humans are the first suspects
    if (mindIdx !== cs.mind) { var tmp = cs.attrs[mindIdx]; cs.attrs[mindIdx] = cs.attrs[cs.mind]; cs.attrs[cs.mind] = tmp; }
    st.suspects.forEach(function (id, i) { seat(st, id).attrs = cs.attrs[i]; });
    st.mindId = st.suspects[mindIdx];
    st.mindIsBot = seat(st, st.mindId).kind === "bot";
    st.facts = cs.facts;
    st.noCase = st.mode === "endless";
    var kinds = shuffle(st, EV_KINDS);
    st.evidence = kinds.map(function (k, i) { var e = genEvidence(st, k, i); e.fact = i; e.solved = false; return e; });
    if (st.mode === "endless") st.depth = STORY_ROOMS;
    return st;
  }
  function mindUid(st) { var s = seat(st, st.mindId); return s && s.kind === "human" ? s.uid : null; }
  function isMind(st, uid) { return !!uid && mindUid(st) === uid; }

  /* ---------- difficulty & puzzles ---------- */
  function baseD(st) { return 1 + Math.floor(st.depth * 0.75); }
  function roomD(st) {
    var d = baseD(st);
    if (hasMod(st, "easy")) d -= 2;
    if (hasMod(st, "double")) d += MODS.double.harder;
    return Math.max(1, d);
  }
  function roomCfg(st) {
    var nH = Math.max(1, humans(st).length);
    var cfg = st.depth < STORY_ROOMS ? CHAMBERS[st.depth] : { slots: 6, mine: Math.min(5, 3 + Math.floor((st.depth - STORY_ROOMS) / 4)) };
    var mine = cfg.mine + (nH - 1);
    return { slots: Math.min(10, Math.max(cfg.slots, mine + 2)), mine: mine };
  }
  function sigOf(id) {
    var p = P.get(id), s = p.gtype + "|" + p.q + "|" + JSON.stringify(p.qv || 0) + "|" + p.body + "|" + (p.mem ? p.mem.show : "");
    var h = 0; for (var i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
    return h;
  }
  function pickPuzzle(st, d) {
    var handP = st.mp ? 0.2 : 0.3;
    if (d <= 6 && rnd(st) < handP) {
      var pool = P.handFor(st.lang, st.mp).filter(function (id) { return st.used.indexOf(id) < 0 && Math.abs(P.difficulty(id) - Math.min(d, 3)) <= 1; });
      if (pool.length) { var hid = pick(st, pool); st.used.push(hid); return hid; }
      if (!P.handFor(st.lang, st.mp).some(function (id) { return st.used.indexOf(id) < 0; })) st.used = [];
    }
    var types = P.GEN.typesFor(d).filter(function (t) { return st.lastTypes.indexOf(t) < 0; });
    if (!types.length) types = P.GEN.typesFor(d);
    var type = pick(st, types), id = null;
    for (var tries = 0; tries < 8; tries++) {
      id = "g." + type + "." + d + "." + rint(st, 1, 2000000000);
      var sg = sigOf(id);
      if (st.gsig.indexOf(sg) < 0) { st.gsig.push(sg); if (st.gsig.length > 300) st.gsig.shift(); break; }
    }
    st.lastTypes.push(type); if (st.lastTypes.length > 2) st.lastTypes.shift();
    return id;
  }
  function pinD(st, base) {
    var r = rnd(st);
    return Math.max(1, base + (r < 0.25 ? -1 : r > 0.8 ? 1 : 0));
  }
  function assignPuzzle(st, slot) {
    slot.d = pinD(st, roomD(st));
    slot.pid = pickPuzzle(st, slot.d);
    slot.perm = P.makePerm(slot.pid, rfn(st));
    slot.claim = null;
    delete st.hints[st.room ? st.room.slots.indexOf(slot) : -1];
  }

  /* ---------- rooms ---------- */
  function pushFeed(st, who, key, vars) {
    st.seq++;
    st.feed.push({ seq: st.seq, botId: who, key: key, vars: vars || {}, t: st.elapsed });
    if (st.feed.length > 6) st.feed.shift();
  }
  function enterRoom(st) {
    if (st.status !== "map") return { ok: false };
    var cfg = roomCfg(st), slots = [];
    st.room = { slots: slots };
    var botIds = shuffle(st, bots(st).map(function (b) { return b.id; }));
    for (var i = 0; i < cfg.slots; i++) {
      var owner = (i < cfg.mine || !botIds.length) ? "H" : botIds[(i - cfg.mine) % botIds.length];
      var s = { owner: owner, pid: null, perm: null, d: 1, solved: false, solvedBy: null, progress: 0, speed: 0, stuck: false, stuckAt: null, stuckFor: 0, claim: null };
      assignPuzzle(st, s);
      if (owner !== "H") {
        var secs = 14 + Math.min(s.d, 20) * 4 + rnd(st) * 8;
        s.speed = 1 / (secs * 1000);
        s.progress = -rnd(st) * 0.15;
        if (rnd(st) < 0.3 + Math.min(0.2, st.depth * 0.01)) s.stuckAt = 0.4 + rnd(st) * 0.2;
      }
      slots.push(s);
    }
    st.room.slots = shuffle(st, slots);
    var d = roomD(st), extra = modCount(st, "fuse");
    var tmax = cfg.mine * (45 + 6 * Math.min(d, 15)) * 1000 + modCount(st, "time") * 30000;
    if (hasMod(st, "rush")) tmax = Math.round(tmax * 0.75);
    var maxF = MAX_FUSES + extra + Math.max(0, humans(st).length - 1);
    st.room.fuses = maxF; st.room.maxFuses = maxF;
    st.room.swaps = SWAPS + 2 * modCount(st, "swap");
    st.room.timeMax = tmax; st.room.timeLeft = tmax;
    st.room.tamperPlanned = st.mindIsBot && !st.mindCaught && rnd(st) < 0.5;
    st.room.tamperDone = false; st.room.corruptUsed = false; st.room.lastHelpAt = -1e9; st.room.start = st.elapsed; st.room.d = d;
    st.status = "playing"; st.hints = {}; st.tamper = null;
    pushFeed(st, null, "doorOpening", {});
    return { ok: true };
  }
  function loseHeart(st, why) {
    st.hearts--;
    pushFeed(st, null, why === "time" ? "timeUp" : "lifeLost", {});
    if (st.hearts <= 0) { endRun(st, true); return true; }
    return false;
  }
  function endRun(st, dead) {
    st.status = "ended"; st.room = null; st.tamper = null;
    st.result = st.result || {};
    st.result.runOver = !!dead; st.result.depth = st.depth; st.result.score = st.score;
    return { ok: true };
  }
  function memMs(st, ms) { return hasMod(st, "dark") ? Math.max(700, Math.round(ms * 0.65)) : ms; }

  /* ---------- time ---------- */
  function tick(st, dt) {
    var events = [];
    st.clock = (st.clock || 0) + dt;
    if (st.status === "perk" && st.perk && st.mp && st.clock > st.perk.deadline) { resolvePerk(st); events.push({ type: "perk" }); }
    if (st.status === "accuse" && st.vote && st.mp && st.clock > st.vote.deadline) { resolveAccuse(st); events.push({ type: "accused" }); }
    if (st.status !== "playing" || !st.room) return events;
    st.elapsed += dt;
    var room = st.room;
    room.timeLeft -= hasMod(st, "slow") ? dt * 0.7 : dt;
    if (room.timeLeft <= 0) {
      room.timeLeft = 45000; room.timeMax = Math.max(room.timeMax, 45000);
      events.push({ type: "timeUp" });
      if (loseHeart(st, "time")) { events.push({ type: "runOver" }); return events; }
    }
    room.slots.forEach(function (s, i) {
      if (s.owner === "H" || s.solved) return;
      if (s.stuck) {
        s.stuckFor += dt;
        if (s.stuckFor > 35000) { s.stuck = false; s.stuckAt = null; s.speed *= 0.6; }
        return;
      }
      s.progress += dt * s.speed;
      if (s.stuckAt != null && s.progress >= s.stuckAt) {
        s.stuck = true; s.stuckFor = 0; s.progress = s.stuckAt;
        pushFeed(st, s.owner, "bStuck", { n: i + 1 }); events.push({ type: "stuck", slot: i, botId: s.owner });
      } else if (s.progress >= 1) {
        s.solved = true; s.solvedBy = s.owner; s.progress = 1;
        pushFeed(st, s.owner, "bDone", { n: i + 1 }); events.push({ type: "botSolved", slot: i, botId: s.owner });
      }
    });
    return events;
  }

  /* ---------- actions in a room (uid = acting human; solo uses "me") ---------- */
  function U(uid) { return uid || "me"; }
  function canAnswer(st, i) {
    var s = st.room && st.room.slots[i];
    return !!s && !s.solved && (s.owner === "H" || s.stuck);
  }
  function blowFuse(st) {
    st.room.fuses--; st.stats.wrong++;
    if (st.room.fuses <= 0) {
      st.room.slots.forEach(function (s) { if (s.owner === "H" && !s.solved) assignPuzzle(st, s); });
      st.room.fuses = st.room.maxFuses; st.hints = {};
      loseHeart(st, "blackout");
      return true;
    }
    return false;
  }
  function credit(st, uid, pts) {
    var pl = st.players[uid];
    pts = Math.round(pts);
    st.score += pts;
    if (pl) pl.score += pts;
    return pts;
  }
  function submitAnswer(st, i, given, uid) {
    uid = U(uid);
    if (st.status !== "playing" || !canAnswer(st, i)) return { ok: false, already: !!(st.room && st.room.slots[i] && st.room.slots[i].solved) };
    var s = st.room.slots[i], pl = st.players[uid];
    if (P.check(s.pid, given)) {
      var helped = s.owner !== "H";
      var stole = !!(s.claim && s.claim !== uid);
      s.solved = true; s.solvedBy = uid; s.stuck = false; s.progress = 1;
      var pts = credit(st, uid, 10 * s.d * multiplier(st) * (helped ? 1.5 : 1) + (stole ? 5 : 0));
      if (pl) { pl.cracks++; if (stole) pl.steals++; }
      if (helped) { st.stats.helped++; pushFeed(st, s.owner, "bThanks", {}); } else st.stats.solved++;
      pushFeed(st, uid, "mpCracked", { name: pl ? pl.name : "", n: i + 1, pts: pts });
      delete st.hints[i];
      return { ok: true, correct: true, helped: helped, botId: helped ? s.owner : null, pts: pts, stole: stole, allSolved: allSolved(st) };
    }
    if (pl) pl.wrong++;
    var blackout = blowFuse(st);
    return { ok: true, correct: false, blackout: blackout, runOver: st.status === "ended" };
  }
  function allSolved(st) { return !!st.room && st.room.slots.every(function (s) { return s.solved; }); }
  function claim(st, i, uid) {
    var s = st.room && st.room.slots[i];
    if (!s || s.solved) return { ok: false };
    s.claim = U(uid); return { ok: true };
  }
  function swapPuzzle(st, i) {
    var s = st.room && st.room.slots[i];
    if (!s || s.solved || s.owner !== "H" || st.room.swaps <= 0 || st.status !== "playing") return { ok: false };
    st.room.swaps--; assignPuzzle(st, s); delete st.hints[i];
    return { ok: true };
  }
  function useSkip(st, i, uid) {
    var s = st.room && st.room.slots[i];
    if (!s || s.solved || st.tokens.skip <= 0 || !canAnswer(st, i)) return { ok: false };
    st.tokens.skip--; s.solved = true; s.solvedBy = U(uid); s.stuck = false; s.progress = 1; delete st.hints[i];
    pushFeed(st, U(uid), "fSkip", { n: i + 1 });
    return { ok: true, allSolved: allSolved(st) };
  }
  function helpCooldownLeft(st) { return st.room ? Math.max(0, HELP_COOLDOWN - (st.elapsed - st.room.lastHelpAt)) : 0; }
  function makeHint(st, pid, honestSure, lie) {
    var type = P.type(pid), ans = P.answerOf(pid), h;
    if (!lie) {
      if (type === "tiles") h = honestSure ? { key: "hSure", val: ans } : { key: "hStarts", val: P.firstTile(pid) };
      else if (honestSure) h = { key: "hSure", val: ans };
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
    return h;
  }
  function askHelp(st, i, botId, uid) {
    var s = st.room && st.room.slots[i], b = seat(st, botId);
    if (!s || s.solved || !b || b.kind !== "bot" || st.status !== "playing") return { ok: false };
    if (hasMod(st, "blind")) return { ok: false, blind: true };
    if (helpCooldownLeft(st) > 0) return { ok: false, cooldown: helpCooldownLeft(st) };
    st.room.lastHelpAt = st.elapsed;
    var oracle = st.tokens.oracle > 0;
    if (oracle) st.tokens.oracle--;
    var lie = !oracle && botId === st.mindId && !st.mindCaught && rnd(st) < 0.75;
    var sure = oracle || b.specialty === P.cat(s.pid) || rnd(st) < 0.6;
    var h = makeHint(st, s.pid, sure, lie);
    h.botId = botId; h.slot = i; h.pid = s.pid; h.lie = !!lie; h.oracle = oracle; h.by = U(uid);
    st.hints[i] = h;
    return { ok: true, hint: h };
  }
  /* human tip: a player posts what they think a pin's answer is (structured, no chat). The human Mind can "mislead". */
  function tip(st, i, val, uid) {
    var s = st.room && st.room.slots[i], sh = humanSeat(st, U(uid));
    if (!s || s.solved || !sh || st.status !== "playing") return { ok: false };
    val = String(val == null ? "" : val).slice(0, 12);
    if (!val) return { ok: false };
    st.hints[i] = { key: "hSure", val: val, botId: sh.id, slot: i, pid: s.pid, human: true, by: U(uid) };
    return { ok: true };
  }
  function mislead(st, i, uid) {
    var s = st.room && st.room.slots[i];
    if (!s || s.solved || !isMind(st, U(uid)) || st.status !== "playing") return { ok: false };
    var h = makeHint(st, s.pid, false, true), sh = humanSeat(st, U(uid));
    h.botId = sh.id; h.slot = i; h.pid = s.pid; h.human = true; h.by = U(uid); h.lie = true;
    st.hints[i] = h;
    return { ok: true, hint: h };
  }
  /* human Mind: secretly corrupt a pin -> when the team opens the door one pin fails (CCTV check), once per room */
  function corrupt(st, uid) {
    if (!st.room || st.status !== "playing" || !isMind(st, U(uid)) || st.room.corruptUsed) return { ok: false };
    st.room.corruptUsed = true; st.room.tamperPlanned = true; st.room.tamperDone = false;
    return { ok: true };
  }

  /* ---------- unlocking, bot sabotage, evidence ---------- */
  function fmtTime(min) { var h = Math.floor(min / 60), m = min % 60; return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m; }
  function unlockChamber(st) {
    if (st.status !== "playing" || !allSolved(st) || st.tamper) return { ok: false };
    var room = st.room;
    if (room.tamperPlanned && !room.tamperDone) {
      room.tamperDone = true;
      var cands = [];
      room.slots.forEach(function (s, i) { if (s.owner !== "H") cands.push(i); });
      if (!cands.length) room.slots.forEach(function (s, i) { cands.push(i); });
      var si = pick(st, cands), s = room.slots[si];
      s.owner = "H"; s.solved = false; s.solvedBy = null; s.stuck = false; s.speed = 0;
      assignPuzzle(st, s);
      var base = rint(st, 21 * 60, 23 * 60 + 40), entries = [], badges = shuffle(st, range(89).map(function (x) { return x + 10; })).slice(0, 4);
      var offs = shuffle(st, [0, 3, 7, 12, 16, 19]).slice(0, 4);
      for (var k = 0; k < 4; k++) entries.push({ time: fmtTime(Math.min(base + offs[k], 23 * 60 + 59)), badge: String(badges[k]) });
      var qi = rint(st, 0, 3);
      st.tamper = { slot: si, entries: entries, qTime: entries[qi].time, ans: entries[qi].badge, opts: shuffle(st, badges.map(String)) };
      return { ok: true, tamper: true, slot: si };
    }
    // room cleared
    var secs = Math.max(0, Math.floor(room.timeLeft / 1000));
    var bonus = Math.round(2 * secs * multiplier(st) + 50 * st.depth);
    st.score += bonus; st.stats.rooms++;
    var on = onlineHumans(st);
    on.forEach(function (u) { if (st.players[u]) st.players[u].score += Math.round(bonus / on.length); });
    st.lastClear = { depth: st.depth, bonus: bonus, secs: secs };
    st.room = null; st.hints = {}; st.tamper = null;
    ageMods(st);
    if (!st.noCase && st.depth < STORY_ROOMS - 1) { st.status = "evidence"; return { ok: true, evidence: true, bonus: bonus }; }
    if (!st.noCase && st.depth === STORY_ROOMS - 1) { startAccuse(st); return { ok: true, accuse: true, bonus: bonus }; }
    startPerk(st); return { ok: true, perk: true, bonus: bonus };
  }
  function answerTamper(st, badge, uid) {
    if (!st.tamper) return { ok: false };
    var t = st.tamper; st.tamper = null;
    if (String(badge) !== t.ans) { var bo = blowFuse(st); return { ok: true, correct: false, blackout: bo }; }
    var inn = innocentsLeft(st);
    var revealed = revealedFacts(st);
    if (!inn.length || st.noCase) { credit(st, U(uid), 30); return { ok: true, correct: true, cleared: null }; }
    var stillSus = inn.filter(function (id) { return revealed.every(function (f) { return matches(seat(st, id), f); }); });
    var c = pick(st, stillSus.length ? stillSus : inn);
    st.clears.push(c);
    pushFeed(st, c, "fBonus", { botId: c });
    return { ok: true, correct: true, cleared: c };
  }
  function skipTamper(st) { if (!st.tamper) return { ok: false }; st.tamper = null; return { ok: true }; }

  function currentEvidence(st) { return st.status === "evidence" ? st.evidence[st.depth] : null; }
  function solveEvidence(st, given, uid) {
    var ev = currentEvidence(st);
    if (!ev || ev.solved) return { ok: false };
    if (!checkEvidenceAnswer(ev, given)) return { ok: true, correct: false };
    ev.solved = true; st.stats.evidence++;
    var pts = credit(st, U(uid), 100);
    var pl = st.players[U(uid)];
    pushFeed(st, U(uid), "mpEvidence", { name: pl ? pl.name : "" });
    return { ok: true, correct: true, fact: st.facts[ev.fact], pts: pts };
  }
  function continueToMap(st) {   // after evidence -> modifier pick
    var ev = currentEvidence(st);
    if (!ev || !ev.solved) return { ok: false };
    startPerk(st);
    return { ok: true };
  }
  function revealedFacts(st) {
    return st.evidence.filter(function (e) { return e.solved; }).map(function (e) { return st.facts[e.fact]; });
  }
  function consistent(st, id) {
    var b = seat(st, id);
    if (!b || !b.attrs || st.clears.indexOf(id) >= 0) return false;
    return revealedFacts(st).every(function (f) { return matches(b, f); });
  }

  /* ---------- modifier pick ---------- */
  function startPerk(st) {
    st.status = "perk";
    st.perk = { cards: dealCards(st), votes: {}, deadline: (st.clock || 0) + 25000 };
  }
  function pickPerk(st, idx, uid) {
    if (st.status !== "perk" || !st.perk || idx < 0 || idx >= st.perk.cards.length) return { ok: false };
    st.perk.votes[U(uid)] = idx;
    var on = onlineHumans(st);
    var all = on.every(function (u) { return st.perk.votes[u] != null; });
    if (!st.mp || all) return resolvePerk(st);
    return { ok: true, waiting: true };
  }
  function tally(votes, n) {
    var c = []; for (var i = 0; i < n; i++) c.push(0);
    Object.keys(votes).forEach(function (u) { c[votes[u]]++; });
    return c;
  }
  function resolvePerk(st) {
    if (!st.perk) return { ok: false };
    var cards = st.perk.cards, c = tally(st.perk.votes, cards.length), best = -1, bi = 0;
    c.forEach(function (n, i) { if (n > best) { best = n; bi = i; } });
    if (best <= 0) bi = 0;
    var res = cards.length ? applyMod(st, cards[bi]) : { id: null };
    st.perk = null;
    st.lastPerk = res.id;
    st.depth++;
    st.status = "map";
    if (st.depth >= STORY_ROOMS) enterRoom(st);   // endless: crack -> next -> next
    return { ok: true, applied: res };
  }

  /* ---------- accusation ---------- */
  function startAccuse(st) { st.status = "accuse"; st.vote = { votes: {}, deadline: (st.clock || 0) + 60000 }; }
  function accuse(st, id, uid) {
    if (st.status !== "accuse" || st.suspects.indexOf(id) < 0) return { ok: false };
    if (!st.vote) startAccuse(st);
    st.vote.votes[U(uid)] = id;
    var on = onlineHumans(st).filter(function (u) { return !isMind(st, u); });
    var all = on.every(function (u) { return st.vote.votes[u] != null; });
    if (!st.mp || all) return resolveAccuse(st);
    return { ok: true, waiting: true };
  }
  function resolveAccuse(st) {
    var votes = st.vote ? st.vote.votes : {}, count = {}, best = null;
    Object.keys(votes).forEach(function (u) { if (isMind(st, u)) return; count[votes[u]] = (count[votes[u]] || 0) + 1; if (best == null || count[votes[u]] > count[best]) best = votes[u]; });
    var caught = best === st.mindId;
    st.result = { accused: best, caught: caught, votes: count };
    if (caught) { st.score += 500; onlineHumans(st).forEach(function (u) { if (!isMind(st, u) && st.players[u]) st.players[u].score += 500; }); st.mindCaught = true; }
    else { var mu = mindUid(st); if (mu && st.players[mu]) st.players[mu].score += 1000; }
    st.vote = null;
    st.status = "reveal";
    return { ok: true, caught: caught, mindId: st.mindId, accused: best };
  }
  function goDeeper(st) {
    if (st.status !== "reveal") return { ok: false };
    st.noCase = true; startPerk(st);
    return { ok: true };
  }

  /* ---------- multiplayer seats ---------- */
  function addHuman(st, uid, name) {
    if (humanSeat(st, uid)) { humanSeat(st, uid).name = String(name || "").slice(0, 16) || humanSeat(st, uid).name; return { ok: true, seat: humanSeat(st, uid).id, back: true }; }
    var free = st.seats.filter(function (s) { return s.kind === "bot" && s.id !== st.mindId; });
    if (!free.length) return { ok: false, full: true };
    var s = free[0];
    if (st.room) st.room.slots.forEach(function (sl) { if (sl.owner === s.id && !sl.solved) { sl.owner = "H"; sl.stuck = false; sl.speed = 0; } });
    s.kind = "human"; s.uid = uid; s.name = String(name || "").slice(0, 16);
    st.players[uid] = { name: s.name, score: 0, cracks: 0, steals: 0, wrong: 0, seat: s.id };
    return { ok: true, seat: s.id };
  }
  function kick(st, uid) {
    var s = humanSeat(st, uid);
    if (!s) return { ok: false };
    s.kind = "bot"; s.uid = null; if (s.nameIdx == null) s.nameIdx = 0;
    if (st.players[uid]) st.players[uid].kicked = true;
    return { ok: true };
  }
  function seatName(st, id, lang) {
    var s = seat(st, id);
    if (!s) { var pl = st.players[id]; return pl ? pl.name : ""; }
    if (s.name) return s.name;
    return I ? I.botName(lang || st.lang, s.nameIdx) : "Bot";
  }
  function leaderboard(st) {
    return Object.keys(st.players).filter(function (u) { return !st.players[u].kicked; }).map(function (u) {
      var p = st.players[u]; return { uid: u, name: p.name, score: p.score, cracks: p.cracks, steals: p.steals };
    }).sort(function (a, b) { return b.score - a.score || b.cracks - a.cracks; });
  }

  function setLanguage(st, lang) {
    if (P.LANG_CODES.indexOf(lang) < 0) return false;
    st.lang = lang;
    if (st.room) st.room.slots.forEach(function (s, i) {
      if (!P.availableIn(s.pid, lang)) { assignPuzzle(st, s); delete st.hints[i]; }
    });
    return true;
  }
  function serialize(st) { return JSON.stringify(st); }
  function deserialize(str) {
    try { var st = typeof str === "string" ? JSON.parse(str) : str; if (!st || st.v !== VERSION || !st.seats) return null; return st; } catch (e) { return null; }
  }

  return {
    VERSION: VERSION, CHAMBERS: CHAMBERS, ATTRS: ATTRS, ATTR_KEYS: ATTR_KEYS, MAX_FUSES: MAX_FUSES, HELP_COOLDOWN: HELP_COOLDOWN,
    MAX_HEARTS: MAX_HEARTS, STORY_ROOMS: STORY_ROOMS, MODS: MODS, BOONS: BOONS, CURSES: CURSES,
    createGame: createGame, generateCase: generateCase, genEvidence: genEvidence, checkEvidenceAnswer: checkEvidenceAnswer,
    enterRoom: enterRoom, enterChamber: enterRoom, tick: tick, submitAnswer: submitAnswer, canAnswer: canAnswer, swapPuzzle: swapPuzzle,
    askHelp: askHelp, helpCooldownLeft: helpCooldownLeft, unlockChamber: unlockChamber, allSolved: allSolved,
    answerTamper: answerTamper, skipTamper: skipTamper, currentEvidence: currentEvidence, solveEvidence: solveEvidence,
    continueToMap: continueToMap, revealedFacts: revealedFacts, consistent: consistent,
    accuse: accuse, resolveAccuse: resolveAccuse, goDeeper: goDeeper, endRun: endRun,
    pickPerk: pickPerk, resolvePerk: resolvePerk, dealCards: dealCards, applyMod: applyMod, eligible: eligible, hasMod: hasMod, modCount: modCount,
    multiplier: multiplier, ageMods: ageMods, baseD: baseD, roomD: roomD, roomCfg: roomCfg, memMs: memMs,
    useSkip: useSkip, claim: claim, tip: tip, mislead: mislead, corrupt: corrupt, isMind: isMind, mindUid: mindUid,
    addHuman: addHuman, kick: kick, seat: seat, bot: bot, humanSeat: humanSeat, humans: humans, bots: bots, onlineHumans: onlineHumans,
    seatName: seatName, leaderboard: leaderboard, innocentsLeft: innocentsLeft,
    setLanguage: setLanguage, serialize: serialize, deserialize: deserialize,
    candidatesAfter: candidatesAfter, matches: matches, fmtTime: fmtTime
  };
});
