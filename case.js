/* Detective Mode core v2 — procedural case generator with crime types, archetypes and a forensic-finding pool,
 * a logical solver, scoring and ranks. Pure functions (no DOM). Browser: window.MindCase. Node: require("./case.js").
 * Ground truth (who was where in each 30-minute slot, culprit, method, motive, traits) -> investigation tasks.
 * Every task is a short visual/reading puzzle made of steps; each solved step yields facts. The solver checks that
 * ALL facts together leave exactly one culprit, and that no single task (or pair, from level 4) gives it away. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./case_vocab.js"));
  else root.MindCase = factory(root.MindCaseVocab);
})(this, function (V) {
  "use strict";
  var TASKS = ["scene", "lab", "cctv", "talk", "cross", "alarm", "lastmsg", "foot", "sole", "print", "fibre", "hair", "writing", "dog", "keys", "seat", "phone", "money"];
  var TASK_IC = { scene: "🔍", lab: "🩺", cctv: "📹", talk: "🗣️", cross: "⚖️", alarm: "🚨", lastmsg: "💬", foot: "👣", sole: "🥾", print: "🖐️",
    fibre: "🧵", hair: "💇", writing: "✍️", dog: "🐕", keys: "🗝️", seat: "🍽️", phone: "📱", money: "💰" };
  var TRAIT_TASK = { foot: "shoe", sole: "sole", print: "print", fibre: "cloth", hair: "hair", writing: "writing" };
  var SET_TASK = { dog: "dog", keys: "key", seat: "seat" };
  var TRAIT_N = { shoe: 7, sole: 5, print: 3, cloth: 6, hair: 5, writing: 4, hand: 2, scr: 2 };
  var TRAIT_ORDER = ["shoe", "sole", "print", "cloth", "hair", "writing", "hand", "scr"];
  // case archetypes: crime type(s), min level, required tasks, required lab steps, flags
  var ARCH = {
    gathering: { ct: ["murder"], min: 1, req: [] },
    pet: { ct: ["murder", "theft", "kidnap"], min: 1, req: ["dog"] },
    weather: { ct: ["murder", "theft", "kidnap"], min: 1, req: ["sole"] },
    theft: { ct: ["theft"], min: 1, req: [] },
    missing: { ct: ["missing"], min: 1, req: [] },
    locked: { ct: ["murder", "theft"], min: 2, req: ["keys"] },
    dinner: { ct: ["murder"], cat: [2], min: 2, req: ["seat"], lab: ["stomach"] },
    kidnap: { ct: ["kidnap"], min: 2, req: ["writing"] },
    staged: { ct: ["murder"], cat: [2, 3], min: 3, req: ["writing"], lab: ["staged"] },
    forged: { ct: ["murder"], min: 3, req: ["writing"] },
    heist: { ct: ["murder"], min: 3, req: ["money"] },
    silent: { ct: ["murder", "theft"], min: 3, req: [], forensic: true },
    moved: { ct: ["murder"], cat: [0, 1, 3], min: 4, req: [], lab: ["livor", "soil"], moved: true },
    gap: { ct: ["murder", "theft"], min: 4, req: ["cctv"], gap: true },
    alibi: { ct: ["murder"], min: 6, req: ["cross"], acc: true }
  };
  var ARCH_IDS = Object.keys(ARCH);
  var RANKS = [0, 300, 900, 2000, 4000, 8000];
  var LEGEND_STEP = 4000;

  function hashStr(s) { var h = 2166136261 >>> 0; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  function rng(seed) {
    var a = typeof seed === "number" ? seed >>> 0 : hashStr(String(seed));
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function ri(r, n) { return Math.floor(r() * n); }
  function pick(r, a) { return a[ri(r, a.length)]; }
  function shuffle(r, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = ri(r, i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function has(a, x) { return a.indexOf(x) >= 0; }

  function params(level) {
    var L = Math.max(1, level | 0);
    return { L: L, n: L <= 2 ? 4 : L <= 6 ? 5 : 6, q: Math.min(0.6, 0.3 + 0.04 * L), frame: L >= 3 ? 0.5 : 0,
      acc: L >= 6 ? 0.5 : 0, accRule: L >= 6, alt: L >= 2 ? 0.6 : 0.3, minutes: Math.max(7, 18 - L),
      cross: L >= 6 ? 0.6 : L >= 3 ? 0.4 : 0, noise: Math.min(4, 1 + Math.floor(L / 3)),
      tasks: L <= 2 ? 6 : L <= 4 ? 7 : L <= 7 ? 8 : 9, labSteps: L <= 3 ? 2 : 3, scene: Math.min(16, 9 + L), hand: L >= 2 };
  }
  function archsFor(level) { return ARCH_IDS.filter(function (a) { return ARCH[a].min <= Math.max(1, level | 0); }); }
  function ctFamily(ct) { return ct === "theft" ? [4] : (ct === "kidnap" || ct === "missing") ? [5] : [0, 1, 2, 3]; }
  function weaponsOfCats(cats) { return range(V.WEAPONS.length).filter(function (w) { return has(cats, V.WEAPONS[w].cat); }); }
  function methodFamily(cat) { return cat <= 1 ? [0, 1] : [cat]; }

  /* ---------- solver ---------- */
  function solve(c, facts) {
    var N = c.sus.length, K = null, crime = c.moved ? null : c.crime, note = null, mot = {}, logs = [], empt = [], stm = [], tr = {}, sets = [];
    facts.forEach(function (f) {
      if (f.k === "tod") K = f.slot; else if (f.k === "at") crime = f.place; else if (f.k === "tr") tr[f.t] = f.v;
      else if (f.k === "set") sets.push(f.ids); else if (f.k === "note") note = f.cat; else if (f.k === "motive") mot[f.s] = f.m;
      else if (f.k === "log") logs.push(f); else if (f.k === "empty") empt.push(f); else if (f.k === "stmt") stm.push(f);
    });
    function consistent(k, a) {
      var at = {}, ok = true;
      function put(s, slot, pl) { var key = s + ":" + slot; if (at[key] != null && at[key] !== pl) ok = false; at[key] = pl; }
      logs.forEach(function (f) { put(f.s, f.slot, f.place); });
      stm.forEach(function (f) { if (f.s === k || f.s === a) return; put(f.s, f.slot, f.place); if (f.w >= 0) put(f.w, f.slot, f.place); });
      if (K != null && crime != null) {
        put(k, K, crime);
        Object.keys(at).forEach(function (key) { var p = key.split(":"); if (+p[1] === K && at[key] === crime && +p[0] !== k) ok = false; });
      }
      empt.forEach(function (e) { Object.keys(at).forEach(function (key) { var p = key.split(":"); if (+p[1] === e.slot && at[key] === e.place) ok = false; }); });
      return ok;
    }
    var out = [];
    for (var k = 0; k < N; k++) {
      var s = c.sus[k], bad = false;
      Object.keys(tr).forEach(function (t) { if (s.tr[t] !== tr[t]) bad = true; });
      if (bad) continue;
      if (sets.some(function (ids) { return !has(ids, k); })) continue;
      if (note != null && mot[k] != null && V.MOTIVES[mot[k]].cat !== note) continue;
      var accs = [-1];
      if (c.accRule) for (var a = 0; a < N; a++) if (a !== k) accs.push(a);
      if (accs.some(function (a2) { return consistent(k, a2); })) out.push(k);
    }
    return out;
  }
  function factsOf(c, tasks) { var f = []; (tasks || c.tasks).forEach(function (t) { f = f.concat(c.facts[t] || []); }); return f; }

  /* ---------- generator ---------- */
  function parseSeed(seedStr) { var s = String(seedStr), i = s.indexOf("~"); if (i < 0) return null; return s.slice(i + 1).split("#")[0].split(":")[0]; }
  function build(seedStr, level) {
    var r = rng(seedStr), p = params(level), L = p.L, N = p.n;
    var forced = parseSeed(seedStr), arch = forced && ARCH[forced] && ARCH[forced].min <= L ? forced : pick(r, archsFor(L));
    var A = ARCH[arch], ct = pick(r, A.ct), forensic = !!A.forensic, moved = !!A.moved;
    var st = ri(r, V.SETTINGS.length), S = V.SETTINGS[st], np = S.places.length;
    var crime = ri(r, np);
    var nameIdx = shuffle(r, range(V.NAMES.length)).slice(0, N + 1);
    var roleIdx = shuffle(r, range(V.ROLES.length)).slice(0, N);
    var base = [1200, 1230, 1260][ri(r, 3)], slots = [0, 1, 2, 3].map(function (i) { return base + 30 * i; });
    var K = 1 + ri(r, 2), found = slots[3] + 30 * (1 + ri(r, 3));
    var killer = ri(r, N);
    var others = range(N).filter(function (i) { return i !== killer; });
    var acc = (N >= 5 && !forensic && (A.acc || r() < p.acc)) ? pick(r, others) : -1;
    var frameCands = others.filter(function (i) { return i !== acc; });
    var framed = r() < p.frame ? pick(r, frameCands) : -1;
    function randPlace(not) { var pl; do { pl = ri(r, np); } while (pl === not); return pl; }
    var foundAt = moved ? randPlace(crime) : crime;
    var pos = [];
    for (var s = 0; s < N; s++) {
      pos[s] = [];
      for (var sl = 0; sl < 4; sl++) pos[s][sl] = s === killer ? (sl === K ? crime : randPlace(crime)) : randPlace(sl === K ? crime : -1);
    }
    for (var s2 = 0; s2 < N; s2++) {
      if (s2 === killer) continue;
      for (var sl2 = 0; sl2 < 4; sl2++) {
        if (r() < 0.35) { var mate = pick(r, others); if (mate !== s2) pos[s2][sl2] = pos[mate][sl2]; }
        if (sl2 === K && pos[s2][sl2] === crime) pos[s2][sl2] = randPlace(crime);
      }
    }
    var occupied = {}; others.forEach(function (i) { occupied[pos[i][K]] = true; });
    var free = range(np).filter(function (pl) { return pl !== crime && !occupied[pl]; });
    var useCross = !forensic && free.length > 0 && (has(A.req, "cross") || r() < p.cross);
    var F = useCross ? pick(r, free) : randPlace(crime);
    // method
    var cat = A.cat ? pick(r, A.cat) : ct === "murder" ? pick(r, [0, 0, 1, 1, 3, 2]) : ctFamily(ct)[0];
    var w = pick(r, weaponsOfCats([cat])), alt = -1;
    if (ct !== "kidnap" && ct !== "missing" && r() < p.alt) {
      var altPool = weaponsOfCats(ct === "murder" ? (r() < 0.5 ? methodFamily(cat) : [0, 1, 3]) : [cat]).filter(function (x) { return x !== w; });
      if (altPool.length) alt = pick(r, altPool);
    }
    // tasks
    var tasks = ["scene", "lab"];
    if (!forensic) { tasks.push("cctv", "talk"); if (useCross) tasks.push("cross"); if (ct === "theft") tasks.push("alarm"); if (ct === "kidnap" || ct === "missing") tasks.push("lastmsg"); }
    A.req.forEach(function (t) { if (!has(tasks, t) && (t !== "cross" || useCross) && (t !== "cctv" || !forensic)) tasks.push(t); });
    var pool = shuffle(r, ["foot", "sole", "print", "fibre", "hair", "writing", "dog", "keys", "phone", "money"].concat(cat === 2 ? ["seat"] : []))
      .filter(function (t) { return !has(tasks, t); });
    var isWho = function (t) { return TRAIT_TASK[t] || SET_TASK[t]; };
    var whoNeed = forensic ? 4 : 2, target = p.tasks + (forensic ? 0 : 0);
    var whoCount = function () { return tasks.filter(isWho).length; };
    while (whoCount() < whoNeed) { var wt = pool.filter(isWho)[0]; if (!wt) break; tasks.push(wt); pool.splice(pool.indexOf(wt), 1); }
    while (tasks.length < target && pool.length) tasks.push(pool.shift());
    // lab steps
    var steps = [];
    var timeStep = null;
    if (!forensic && ct === "murder") timeStep = A.lab && has(A.lab, "stomach") ? "stomach" : pick(r, L <= 1 ? ["watch", "rigor", "stomach"] : ["watch", "rigor", "rigor", "stomach", "stomach"]);
    var methodStep = cat <= 1 ? "wound" : cat === 2 ? "tox" : cat === 3 ? "lig" : cat === 4 ? "tool" : "tyre";
    if (timeStep) steps.push(timeStep);
    steps.push(methodStep);
    var useHand = methodStep === "wound" && p.hand && !(A.lab && A.lab.length >= 2);
    if (useHand) steps.push("angle");
    (A.lab || []).forEach(function (x) { if (!has(steps, x)) steps.push(x); });
    var extraPool = shuffle(r, (ct === "murder" && cat !== 2 ? ["scratch"] : []).concat(["hairL", "fibreL"]))
      .filter(function (x) { return !(x === "hairL" && has(tasks, "hair")) && !(x === "fibreL" && has(tasks, "fibre")); });
    var labN = Math.max(p.labSteps, steps.length);
    if (forensic) labN = Math.max(labN, 3);
    while (steps.length < labN && extraPool.length) steps.push(extraPool.shift());
    // traits revealed
    var rec = [];
    tasks.forEach(function (t) { if (TRAIT_TASK[t]) rec.push(TRAIT_TASK[t]); });
    if (has(steps, "hairL")) rec.push("hair");
    if (has(steps, "fibreL")) rec.push("cloth");
    if (has(steps, "scratch")) rec.push("scr");
    if (useHand) rec.push("hand");
    rec = TRAIT_ORDER.filter(function (t) { return has(rec, t); });
    var sus = [], kv = {};
    rec.forEach(function (t) { kv[t] = t === "hand" ? (r() < 0.3 ? 1 : 0) : t === "scr" ? 1 : ri(r, TRAIT_N[t]); });
    for (var i = 0; i < N; i++) {
      var o = { name: nameIdx[i + 1], g: V.NAMES[nameIdx[i + 1]][0], role: roleIdx[i], tr: {} };
      rec.forEach(function (t) {
        if (i === killer) { o.tr[t] = kv[t]; return; }
        var q = t === "hand" ? Math.min(0.85, p.q + 0.2) : t === "scr" ? 0.25 : p.q;
        if (r() < q) o.tr[t] = kv[t];
        else { var x; do { x = ri(r, TRAIT_N[t]); } while (x === kv[t]); o.tr[t] = x; }
      });
      sus.push(o);
    }
    // sets
    var sets = {};
    function mkSet(prob) { var ids = [killer]; others.forEach(function (x) { if (r() < prob) ids.push(x); }); if (ids.length < 2) ids.push(pick(r, others)); return ids.sort(); }
    if (has(tasks, "dog")) sets.dog = mkSet(0.45);
    if (has(tasks, "keys")) sets.key = mkSet(0.35);
    var seating = null;
    if (has(tasks, "seat")) {
      var nb = pick(r, others.filter(function (x) { return x !== acc; }).length ? others.filter(function (x) { return x !== acc; }) : others);
      var rest = shuffle(r, others.filter(function (x) { return x !== nb; }));
      seating = r() < 0.5 ? [killer].concat(rest).concat([nb]) : [nb].concat(rest).concat([killer]); // clockwise after the victim
      sets.seat = [killer, nb].sort();
    }
    // motives
    var mo = shuffle(r, range(V.MOTIVES.length));
    for (var m = 0; m < N; m++) sus[m].motive = mo[m];
    var prefer = ct === "theft" ? ["debt", "fraud", "fired", "jealous"] : ct === "murder" ? null : ["debt", "revenge", "land", "inherit"];
    if (arch === "heist") prefer = ["debt"];
    if (prefer) {
      var want = range(V.MOTIVES.length).filter(function (x) { return has(prefer, V.MOTIVES[x].id); });
      var km = pick(r, want), holder = sus.map(function (x) { return x.motive; }).indexOf(km);
      if (holder >= 0) sus[holder].motive = sus[killer].motive;
      sus[killer].motive = km;
    }
    var kc = V.MOTIVES[sus[killer].motive].cat;
    if (has(tasks, "phone") && sus.filter(function (x) { return V.MOTIVES[x.motive].cat === kc; }).length < 2) {
      var used = sus.map(function (x) { return x.motive; });
      var spare = range(V.MOTIVES.length).filter(function (mm) { return V.MOTIVES[mm].cat === kc && !has(used, mm); });
      if (spare.length) sus[pick(r, others)].motive = pick(r, spare);
    }
    var item = ri(r, V.ITEMS.length), stolen = ri(r, V.STOLEN.length);
    var c = { v: 2, seed: seedStr, level: L, p: p, ct: ct, arch: arch, forensic: forensic, moved: moved, gap: !!A.gap, setting: st,
      places: S.places.slice(), crime: crime, foundAt: foundAt, victim: nameIdx[0], vg: V.NAMES[nameIdx[0]][0],
      sus: sus, killer: killer, acc: acc, accRule: p.accRule && !forensic, framed: framed, item: item, stolen: stolen, weapon: w, alt: alt, cat: cat,
      slots: slots, K: K, found: found, pos: pos, fake: F, minutes: p.minutes, rec: rec, sets: sets, seating: seating, labSteps: steps,
      style: ri(r, 4), writeCtx: arch === "staged" ? "suicide" : (ct === "kidnap" || ct === "missing") ? "ransom" : arch === "forged" ? "lure" : ct === "theft" ? "taunt" : "threat" };
    // statements
    var stm = [];
    for (var s3 = 0; s3 < N; s3++) {
      var K2 = K + (r() < 0.5 ? -1 : 1);
      [K, K2].sort().forEach(function (slot) {
        var liar = slot === K && (s3 === killer || s3 === acc);
        if (liar) { stm.push({ k: "stmt", s: s3, slot: slot, place: F, w: s3 === killer ? acc : killer }); return; }
        var pl = pos[s3][slot], mates = range(N).filter(function (x) { return x !== s3 && pos[x][slot] === pl && !(slot === K && (x === killer || x === acc)); });
        stm.push({ k: "stmt", s: s3, slot: slot, place: pl, w: mates.length && r() < 0.7 ? pick(r, mates) : -1 });
      });
    }
    var logs = [], have = {};
    function addLog(s, slot) { var key = s + ":" + slot; if (have[key]) return false; have[key] = 1; logs.push({ k: "log", s: s, slot: slot, place: pos[s][slot], min: slots[slot] + 2 + ri(r, 26) }); return true; }
    if (!forensic) {
      others.forEach(function (i) { if (i !== acc && r() < 0.34) addLog(i, K); });
      for (var nz = 0; nz < p.noise; nz++) { var ns = ri(r, N), nsl; do { nsl = ri(r, 4); } while (nsl === K); addLog(ns, nsl); }
    }
    // facts
    var F_ = {};
    var sceneF = [];
    if (ct === "kidnap" || ct === "missing") sceneF.push({ k: "info", id: "tyre" });
    else if (alt >= 0) sceneF.push(r() < 0.5 ? { k: "weapon2", a: w, b: alt } : { k: "weapon2", a: alt, b: w });
    else sceneF.push({ k: "weapon", w: w });
    if (ct === "theft") sceneF.push({ k: "stolen", item: stolen });
    if (framed >= 0) sceneF.push({ k: "framed", s: framed, item: item });
    F_.scene = sceneF;
    F_.cctv = logs; F_.talk = stm;
    function trF(t) { return { k: "tr", t: t, v: sus[killer].tr[t] }; }
    Object.keys(TRAIT_TASK).forEach(function (t) { if (has(tasks, t)) F_[t] = [trF(TRAIT_TASK[t])]; });
    Object.keys(SET_TASK).forEach(function (t) { if (has(tasks, t)) F_[t] = [{ k: "set", t: SET_TASK[t], ids: sets[SET_TASK[t]] }]; });
    if (has(tasks, "alarm")) F_.alarm = [{ k: "tod", slot: K }];
    if (has(tasks, "lastmsg")) F_.lastmsg = [{ k: "tod", slot: K }];
    if (has(tasks, "phone")) F_.phone = [{ k: "note", cat: kc }];
    if (has(tasks, "money")) F_.money = sus.map(function (x, ii) { return { k: "motive", s: ii, m: x.motive }; });
    if (useCross) {
      var liarS = acc >= 0 && r() < 0.5 ? acc : killer;
      var ls = stm.filter(function (f) { return f.s === liarS && f.slot === K; })[0];
      F_.cross = [{ k: "empty", place: F, slot: K }, ls, { k: "liar", s: liarS }];
      c.crossLiar = liarS;
    }
    function labFacts() {
      var out = [];
      steps.forEach(function (x) {
        if (x === "watch" || x === "rigor" || x === "stomach") out.push({ k: "tod", slot: K });
        else if (x === "wound" || x === "tox" || x === "lig" || x === "tool" || x === "tyre") {
          out.push({ k: "method", w: w });
          if (ct === "murder") out.push({ k: "cause", cat: cat });
        }
        else if (x === "angle") out.push(trF("hand"));
        else if (x === "scratch") out.push(trF("scr"));
        else if (x === "hairL") out.push(trF("hair"));
        else if (x === "fibreL") out.push(trF("cloth"));
        else if (x === "staged") out.push({ k: "info", id: "staged" });
        else if (x === "livor") out.push({ k: "info", id: "moved" });
        else if (x === "soil") out.push({ k: "at", place: crime });
      });
      return out;
    }
    F_.lab = labFacts();
    c.facts = F_;
    c.tasks = tasks;
    var hasTod = has(tasks, "alarm") || has(tasks, "lastmsg") || !!timeStep;
    var posOK = !forensic && hasTod && has(tasks, "cctv");
    // repair
    function trTasks() { var o = []; tasks.forEach(function (t) { (F_[t] || []).forEach(function (f) { if (f.k === "tr" && !has(o, f.t)) o.push(f.t); }); }); return o; }
    function refreshTraitFacts() {
      tasks.forEach(function (t) { (F_[t] || []).forEach(function (f) { if (f.k === "tr") f.v = sus[killer].tr[f.t]; if (f.k === "set") f.ids = sets[f.t]; }); });
    }
    function matchTask(y, t) {
      var ch = false;
      (F_[t] || []).forEach(function (f) {
        if (f.k === "tr" && sus[y].tr[f.t] !== f.v) { sus[y].tr[f.t] = f.v; ch = true; }
        if (f.k === "set" && !has(sets[f.t], y) && f.t !== "seat") { sets[f.t].push(y); sets[f.t].sort(); ch = true; }
      });
      return ch;
    }
    function breakMatch(x) {
      var opts = trTasks().filter(function (t) { return sus[x].tr[t] === sus[killer].tr[t]; });
      if (opts.length) { var t = pick(r, opts), v; do { v = ri(r, TRAIT_N[t]); } while (v === sus[killer].tr[t]); sus[x].tr[t] = v; return true; }
      var ss = Object.keys(sets).filter(function (k) { return k !== "seat" && has(sets[k], x) && sets[k].length > 2 && Object.keys(F_).some(function (tk) { return has(tasks, tk) && F_[tk].some(function (f) { return f.k === "set" && f.t === k; }); }); });
      if (ss.length) { var k2 = pick(r, ss); sets[k2] = sets[k2].filter(function (y) { return y !== x; }); return true; }
      return false;
    }
    for (var it = 0; it < 16; it++) {
      var changed = false;
      refreshTraitFacts();
      solve(c, factsOf(c)).forEach(function (x) {
        if (x === killer) return;
        if (posOK && !have[x + ":" + K] && r() < 0.6) { addLog(x, K); changed = true; return; }
        if (breakMatch(x)) changed = true; else if (posOK && addLog(x, K)) changed = true;
      });
      if (changed) continue;
      tasks.forEach(function (t) {
        if (changed || t === "cross") return;
        if (solve(c, F_[t]).length === 1) {
          var pl = shuffle(r, others);
          for (var j = 0; j < pl.length && !changed; j++) if (matchTask(pl[j], t)) changed = true;
        }
      });
      if (changed) continue;
      if (L >= 4) {
        for (var a = 0; a < tasks.length && !changed; a++) for (var b = a + 1; b < tasks.length && !changed; b++) {
          var ta = tasks[a], tb = tasks[b];
          if (ta === "cross" || tb === "cross") continue;
          if (solve(c, F_[ta].concat(F_[tb])).length === 1) {
            var pl2 = shuffle(r, others);
            for (var j2 = 0; j2 < pl2.length && !changed; j2++) {
              var y = pl2[j2], snapTr = JSON.parse(JSON.stringify(sus[y].tr)), snapSets = JSON.parse(JSON.stringify(sets));
              var ch = matchTask(y, ta); ch = matchTask(y, tb) || ch;
              refreshTraitFacts();
              if (ch && has(solve(c, F_[ta].concat(F_[tb])), y)) changed = true;
              else if (ch) { sus[y].tr = snapTr; Object.keys(snapSets).forEach(function (k) { sets[k] = snapSets[k]; }); refreshTraitFacts(); }
            }
          }
        }
      }
      if (!changed) break;
    }
    refreshTraitFacts();
    logs.sort(function (x, y) { return x.min - y.min; });
    // body found / timings per lab step
    if (has(steps, "rigor")) { c.rigorH = K === 1 ? 2 + ri(r, 2) : 1 + ri(r, 3); found = slots[K] + 15 + 60 * c.rigorH; c.found = found; }
    c.pz = puzzles(r, c, p, steps, tasks, cat, w, alt);
    if (useCross) {
      var copts = stm.filter(function (f) { return f.slot === K && f.s !== killer && f.s !== acc; });
      copts = shuffle(r, copts).slice(0, Math.min(3, copts.length)).concat([F_.cross[1]]);
      c.pz.cross = { opts: shuffle(r, copts) };
    }
    // accusation options
    var fam = weaponsOfCats(ctFamily(ct));
    var wopts = [w]; if (alt >= 0) wopts.push(alt);
    var sameW = fam.filter(function (x) { return !has(wopts, x) && V.WEAPONS[x].cat === cat; });
    if (sameW.length) wopts.push(pick(r, sameW));
    var restW = shuffle(r, fam.filter(function (x) { return !has(wopts, x); }));
    while (wopts.length < 5 && restW.length) wopts.push(restW.shift());
    var mopts = sus.map(function (x) { return x.motive; });
    while (mopts.length < Math.min(6, N + 1)) { var y2 = ri(r, V.MOTIVES.length); if (!has(mopts, y2)) mopts.push(y2); }
    c.opts = { weapons: shuffle(r, wopts), motives: shuffle(r, mopts) };
    c.fp = fingerprint(c);
    return c;
  }
  /* ---------- per-task puzzles (each a list of steps: {k, ...data, opts, ans}) ---------- */
  function opt4(r, fam, v, n) { var o = [v].concat(shuffle(r, fam.filter(function (x) { return x !== v; })).slice(0, (n || 4) - 1)); o = shuffle(r, o); return { opts: o, ans: o.indexOf(v) }; }
  function reasonStep(r, k, pre) { var o = shuffle(r, [0, 1, 2, 3].map(function (i) { return pre + i; })); return { k: k, opts: o, ans: o.indexOf(pre + "0") }; }
  function timeStep(c, k, extra) { var s = { k: k, opts: [0, 1, 2, 3], ans: c.K }; Object.keys(extra).forEach(function (x) { s[x] = extra[x]; }); return s; }
  function teeth(r) { var t = []; for (var i = 0; i < 5; i++) t.push(1 + ri(r, 4)); return t; }
  function mkStep(r, c, p, x) {
    var killer = c.killer, ktr = c.sus[killer].tr, s, o;
    switch (x) {
      case "watch": return timeStep(c, "watch", { min: c.slots[c.K] + 3 + ri(r, 24) });
      case "rigor": return timeStep(c, "rigor", { h: c.rigorH, at: c.found });
      case "stomach": {
        var stage = ri(r, 3), death = c.slots[c.K] + 10 + ri(r, 15), meal = death - [30, 60, 120][stage];
        meal = meal - meal % 5;
        if (meal + [30, 60, 120][stage] < c.slots[c.K]) meal += 5;
        return timeStep(c, "stomach", { stage: stage, meal: meal, food: pick(r, ["🍛", "🍚", "🥘", "🍲", "🫓", "🍜"]) });
      }
      case "wound": { o = opt4(r, weaponsOfCats(methodFamily(c.cat)).filter(function (y) { return y !== c.alt; }).concat(c.alt >= 0 && has(methodFamily(c.cat), V.WEAPONS[c.alt].cat) ? [] : []), c.weapon);
        if (c.alt >= 0 && has(methodFamily(c.cat), V.WEAPONS[c.alt].cat) && !has(o.opts, c.alt)) { o.opts[(o.ans + 1) % 4] = c.alt; }
        return { k: "wound", w: c.weapon, opts: o.opts, ans: o.ans }; }
      case "angle": return { k: "angle", hand: ktr.hand, opts: [0, 1], ans: ktr.hand };
      case "tox": {
        var poisons = weaponsOfCats([2]), syms = V.POISON_SYM[V.WEAPONS[c.weapon].id], want = c.level >= 5 ? 3 : 2, chosen = null;
        for (var tries = 0; tries < 30 && !chosen; tries++) {
          var cand = shuffle(r, syms).slice(0, want);
          var fits = poisons.filter(function (pw) { var ps = V.POISON_SYM[V.WEAPONS[pw].id]; return cand.every(function (y) { return has(ps, y); }); });
          if (fits.length === 1) chosen = cand;
        }
        if (!chosen) chosen = syms.slice();
        o = opt4(r, poisons, c.weapon);
        return { k: "tox", syms: chosen, opts: o.opts, ans: o.ans };
      }
      case "lig": o = opt4(r, weaponsOfCats([3]), c.weapon, 3); return { k: "lig", w: c.weapon, opts: o.opts, ans: o.ans };
      case "tool": o = opt4(r, weaponsOfCats([4]), c.weapon); return { k: "tool", w: c.weapon, opts: o.opts, ans: o.ans };
      case "tyre": o = opt4(r, weaponsOfCats([5]), c.weapon); return { k: "tyre", w: c.weapon, opts: o.opts, ans: o.ans };
      case "scratch": return reasonStep(r, "scratch", "sc");
      case "staged": s = reasonStep(r, "staged", "sg"); s.variant = c.cat === 3 ? "lig" : "bottle"; return s;
      case "livor": s = reasonStep(r, "livor", "lv"); s.side = ri(r, 2); return s;
      case "soil": {
        var pls = [c.crime].concat(shuffle(r, range(c.places.length).filter(function (y) { return y !== c.crime; })).slice(0, 3));
        var soils = shuffle(r, range(V.SOILS.length)).slice(0, pls.length);
        o = shuffle(r, range(pls.length));
        return { k: "soil", soil: soils[0], opts: o.map(function (i) { return pls[i]; }), soils: o.map(function (i) { return soils[i]; }), ans: o.indexOf(0) };
      }
      case "hairL": case "hair": o = opt4(r, range(V.HAIRS.length), ktr.hair); return { k: "hair", v: ktr.hair, opts: o.opts, ans: o.ans };
      case "fibreL": case "fibre": o = opt4(r, range(V.CLOTHS.length), ktr.cloth); return { k: "fibre", v: ktr.cloth, opts: o.opts, ans: o.ans };
      case "foot": { var lo = Math.max(0, Math.min(ktr.shoe - ri(r, 4), TRAIT_N.shoe - 4)); return { k: "foot", v: ktr.shoe, opts: [lo, lo + 1, lo + 2, lo + 3], ans: ktr.shoe - lo }; }
      case "sole": o = opt4(r, range(V.SOLES.length), ktr.sole); return { k: "sole", v: ktr.sole, rot: ri(r, 360), opts: o.opts, ans: o.ans };
      case "print": return { k: "print", v: ktr.print, rot: ri(r, 360), opts: [0, 1, 2], ans: ktr.print };
      case "writing": o = shuffle(r, range(V.WRITING.length)); return { k: "writing", v: ktr.writing, ctx: c.writeCtx, opts: o, ans: o.indexOf(ktr.writing) };
      case "dog": s = reasonStep(r, "dog", "dg"); s.dog = pick(r, ["🐕", "🐶", "🦮"]); return s;
      case "keys": {
        var lock = teeth(r), keys = [lock];
        while (keys.length < 4) {
          var k2 = lock.slice(), nd = c.level >= 5 ? 1 : 2;
          for (var d = 0; d < nd; d++) { var pi = ri(r, 5); k2[pi] = 1 + (k2[pi] + ri(r, 3)) % 4; }
          if (keys.every(function (kk) { return kk.join() !== k2.join(); })) keys.push(k2);
        }
        o = shuffle(r, range(4));
        return { k: "keys", lock: lock, opts: o.map(function (i) { return keys[i]; }), ans: o.indexOf(0) };
      }
      case "seat": {
        var ring = c.seating, L1 = ring[0], R1 = ring[ring.length - 1], right = [L1, R1].sort();
        var opts = [right], susIds = range(c.sus.length);
        var guard = 0;
        while (opts.length < 4 && guard++ < 100) {
          var a = pick(r, susIds), b = pick(r, susIds);
          if (a === b) continue;
          var pr = [a, b].sort();
          if (opts.every(function (q) { return q.join() !== pr.join(); })) opts.push(pr);
        }
        o = shuffle(r, range(opts.length));
        return { k: "seat", ring: ring, opts: o.map(function (i) { return opts[i]; }), ans: o.indexOf(0) };
      }
      case "alarm": {
        var rows = [], at = c.slots[c.K] + 4 + ri(r, 22);
        rows.push({ min: at, ev: "lift" });
        var evs = shuffle(r, ["door", "light", "gate", "window", "motion"]);
        [0, 1, 2, 3].forEach(function (sl) { if (sl !== c.K) rows.push({ min: c.slots[sl] + 3 + ri(r, 24), ev: evs.pop() }); });
        if (c.level >= 3) { var dsl = pick(r, [0, 1, 2, 3].filter(function (y) { return y !== c.K; })); rows.push({ min: c.slots[dsl] + 1 + ri(r, 28), ev: "safe" }); }
        rows.sort(function (x1, y1) { return x1.min - y1.min; });
        return timeStep(c, "alarm", { rows: rows, item: c.stolen });
      }
      case "lastmsg": {
        var msgs = [], last = c.slots[c.K] + 5 + ri(r, 20);
        for (var sl3 = 0; sl3 < c.K; sl3++) if (r() < 0.8) msgs.push({ min: c.slots[sl3] + 3 + ri(r, 24), read: 1, m: ri(r, 6) });
        msgs.push({ min: last, read: 1, m: ri(r, 6) });
        for (var sl4 = c.K + 1; sl4 < 4; sl4++) msgs.push({ min: c.slots[sl4] + 3 + ri(r, 24), read: 0, m: 6 + ri(r, 4) });
        msgs.push({ min: c.slots[3] + 35 + ri(r, 20), read: 0, m: 6 + ri(r, 4) });
        return timeStep(c, "lastmsg", { msgs: msgs });
      }
      case "phone": {
        var pat = lockPattern(r, 4 + Math.min(2, Math.floor(c.level / 4))), pats = [pat];
        while (pats.length < 4) { var q2 = lockPattern(r, pat.length); if (pats.every(function (z) { return shapeKey(z) !== shapeKey(q2); })) pats.push(q2); }
        o = shuffle(r, range(4));
        return { k: "pattern", pat: pat, opts: o.map(function (i) { return pats[i]; }), ans: o.indexOf(0) };
      }
      case "money": {
        var N = c.sus.length, top = -1;
        c.sus.forEach(function (y, i) { if (V.MOTIVES[y.motive].id === "debt") top = i; });
        if (top < 0) top = ri(r, N);
        var debts = range(N).map(function () { return 2 + ri(r, 6); });
        var mx = Math.max.apply(null, debts.filter(function (y, i) { return i !== top; }));
        debts[top] = mx + (c.level >= 5 ? 1 : 2) + ri(r, 2);
        o = shuffle(r, range(N));
        c.facts.money.push({ k: "owes", s: top });
        return { k: "money", rows: o.map(function (i) { return { s: i, debt: debts[i] }; }), opts: o, ans: o.indexOf(top) };
      }
    }
    return null;
  }
  function lockPattern(r, n) {
    var path = [ri(r, 9)], guard = 0;
    while (path.length < n && guard++ < 200) {
      var cur = path[path.length - 1], cx = cur % 3, cy = Math.floor(cur / 3), nx = cx + ri(r, 3) - 1, ny = cy + ri(r, 3) - 1;
      if (nx < 0 || ny < 0 || nx > 2 || ny > 2) continue;
      var nxt = ny * 3 + nx; if (has(path, nxt)) continue; path.push(nxt);
    }
    return path;
  }
  function shapeKey(path) { var e = []; for (var i = 1; i < path.length; i++) e.push([path[i - 1], path[i]].sort().join("-")); return e.sort().join(","); }
  function puzzles(r, c, p, steps, tasks, cat, w, alt) {
    var pz = { scene: scenePuzzle(r, c, p), cctv: { order: shuffle(r, range(c.facts.cctv.length)) } };
    pz.lab = { steps: steps.map(function (x) { return mkStep(r, c, p, x); }) };
    tasks.forEach(function (t) { if (t !== "scene" && t !== "lab" && t !== "cctv" && t !== "talk" && t !== "cross") pz[t] = { steps: [mkStep(r, c, p, t)] }; });
    return pz;
  }
  function scenePuzzle(r, c, p) {
    var clues = [];
    if (c.ct === "kidnap" || c.ct === "missing") clues.push("🛞", "🩴");
    else { clues.push(V.WEAPONS[c.weapon].e); if (c.alt >= 0) clues.push(V.WEAPONS[c.alt].e); }
    if (c.ct === "theft") clues.push("🔓");
    if (c.framed >= 0) clues.push(V.ITEMS[c.item].e);
    var dec = shuffle(r, V.DECOYS.filter(function (e) { return !has(clues, e); })).slice(0, Math.max(0, p.scene - clues.length));
    var cells = shuffle(r, clues.map(function (e) { return { e: e, clue: 1 }; }).concat(dec.map(function (e) { return { e: e, clue: 0 }; })));
    cells.forEach(function (x) { x.rot = ri(r, 50) - 25; x.op = x.clue ? 0.55 + r() * 0.2 : 0.6 + r() * 0.4; x.sz = 0.8 + r() * 0.5; });
    return { cells: cells, n: clues.length };
  }
  function fingerprint(c) {
    return [c.ct, c.arch, V.SETTINGS[c.setting].id, c.victim, c.sus[c.killer].name, V.WEAPONS[c.weapon].id, c.crime,
      c.sus.map(function (x) { return x.name; }).sort(function (a, b) { return a - b; }).join(".")].join("|");
  }
  function validate(c) {
    if (!c) return false;
    var all = solve(c, factsOf(c));
    if (all.length !== 1 || all[0] !== c.killer) return false;
    if (c.facts.cctv.length > 9) return false;
    for (var t in c.pz) if (c.pz[t].steps && c.pz[t].steps.some(function (s) { return !s || s.ans < 0 || s.ans == null; })) return false;
    for (var i = 0; i < c.tasks.length; i++) {
      var t2 = c.tasks[i];
      if (t2 === "cross") continue;
      if (solve(c, c.facts[t2]).length === 1) return false;
    }
    if (c.level >= 4) {
      for (var a = 0; a < c.tasks.length; a++) for (var b = a + 1; b < c.tasks.length; b++) {
        var ta = c.tasks[a], tb = c.tasks[b];
        if (ta === "cross" || tb === "cross") { if (c.level < 6 || ta !== "talk" && tb !== "talk") continue; }
        if (solve(c, c.facts[ta].concat(c.facts[tb])).length === 1) return false;
      }
    }
    return true;
  }
  var stats = { built: 0, rejected: 0 };
  function generate(seed, level) {
    for (var a = 0; a < 80; a++) {
      var c = build(String(seed) + (a ? "#" + a : ""), level);
      stats.built++;
      if (validate(c)) { c.seed = String(seed); c.attempt = a; return c; }
      stats.rejected++;
    }
    throw new Error("case generation failed for seed " + seed);
  }

  /* ---------- text ---------- */
  function li(lang) { return V.li(lang); }
  function nameOf(c, s, lang) { return V.NAMES[s === "v" ? c.victim : c.sus[s].name][1 + li(lang)]; }
  function roleOf(c, s, lang) { var x = c.sus[s]; return V.ROLES[x.role][2 * li(lang) + (x.g === "f" ? 1 : 0)]; }
  function placeOf(c, pl, lang) { return V.PLACES[c.places[pl]][2 * li(lang)]; }
  function locOf(c, pl, lang) { return V.PLACES[c.places[pl]][2 * li(lang) + 1]; }
  function settingOf(c, lang) { return V.SETTINGS[c.setting].name[li(lang)]; }
  function vroleOf(c, lang) { return V.SETTINGS[c.setting].vrole[li(lang)]; }
  function weaponOf(w, lang) { return V.WEAPONS[w].e + " " + V.WEAPONS[w].n[li(lang)]; }
  function motiveOf(m, lang) { return V.MOTIVES[m].label[li(lang)]; }
  // Malayalam case endings for names: soc (with X), acc (X-object), against (against X). Other languages use postpositions.
  function inflect(name, kind, lang) {
    if (lang !== "ml") return name;
    var last = name.slice(-1), stem, tail = { soc: "നോടൊപ്പം", acc: "നെ", against: "നെതിരെ" }[kind];
    if (last === "്") stem = name.slice(0, -1) + "ി";
    else if (last === "ു") stem = name + "വി";
    else if (last === "ൽ") stem = name.slice(0, -1) + "ലി";
    else if (last === "ൺ") stem = name.slice(0, -1) + "ണി";
    else if (last === "ർ") stem = name.slice(0, -1) + "റി";
    else if (last === "ൻ") stem = name.slice(0, -1) + "ന";
    else {
      var iEnd = last === "ി" || last === "ീ" || last === "െ" || last === "േ" || last === "ൈ";
      return name + { soc: "യോടൊപ്പം", acc: "യെ", against: iEnd ? "ക്കെതിരെ" : "യ്ക്കെതിരെ" }[kind];
    }
    if (last === "ൻ") return stem + { soc: "ോടൊപ്പം", acc: "െ", against: "െതിരെ" }[kind];
    return stem + tail;
  }
  function timeOf(min, lang, T) {
    var h = Math.floor(min / 60) % 24, m = min % 60, h12 = h % 12 || 12, s = h12 + ":" + (m < 10 ? "0" : "") + m;
    return lang === "en" ? s + (h >= 12 ? " PM" : " AM") : T("dc_night") + " " + s;
  }
  function money(n) { var s = String(Math.abs(n)), out = ""; while (s.length > 3) { out = "," + s.slice(-3) + out; s = s.slice(0, -3); } return (n < 0 ? "−" : "+") + "₹" + s + out; }
  function taskIc(c, t) { return t === "lab" && c && c.ct !== "murder" ? "🔬" : t === "cctv" && c && c.gap ? "🪪" : TASK_IC[t]; }
  function ctKind(c) { return c.ct === "murder" ? "mur" : c.ct === "theft" ? "thf" : "kid"; }
  function traitText(t, v, lang, T) {
    switch (t) {
      case "shoe": return String(22 + v);
      case "sole": return V.SOLES[v][li(lang)];
      case "print": return T("dc_pr" + v);
      case "cloth": return V.CLOTHS[v].n[li(lang)];
      case "hair": return V.HAIRS[v].n[li(lang)];
      case "writing": return V.WRITING[v][li(lang)];
      case "hand": return T(v ? "dc_left" : "dc_right");
      case "scr": return T(v ? "dc_yes" : "dc_no");
    }
    return "";
  }
  function namesList(c, ids, lang) { return ids.map(function (s) { return nameOf(c, s, lang); }).join(", "); }
  function stolenOf(i, lang) { return V.STOLEN[i].e + " " + V.STOLEN[i].n[li(lang)]; }
  function factText(c, f, lang, T) {
    var N = function (s) { return nameOf(c, s, lang); };
    switch (f.k) {
      case "tod": return T("dc_f_tod2", { a: timeOf(c.slots[f.slot], lang, T), b: timeOf(c.slots[f.slot] + 30, lang, T) });
      case "at": return T("dc_f_at", { loc: locOf(c, f.place, lang) });
      case "cause": return T("dc_f_cause", { c: V.CAUSES[f.cat][li(lang)] });
      case "method": return T("dc_f_m_" + ctKind(c), { w: weaponOf(f.w, lang) });
      case "tr": return T("dc_f_tr_" + f.t, { v: traitText(f.t, f.v, lang, T) });
      case "set": return T("dc_f_set_" + f.t, { names: namesList(c, f.ids, lang) });
      case "info": return T("dc_f_i_" + f.id);
      case "stolen": return T("dc_f_stolen", { item: stolenOf(f.item, lang) });
      case "weapon": return T("dc_f_weapon", { w: weaponOf(f.w, lang) });
      case "weapon2": return T("dc_f_weapon2", { a: weaponOf(f.a, lang), b: weaponOf(f.b, lang) });
      case "framed": return T("dc_f_framed", { item: V.ITEMS[f.item].e + " " + V.ITEMS[f.item].n[li(lang)], name: N(f.s) });
      case "log": return T("dc_f_log", { t: timeOf(f.min, lang, T), place: placeOf(c, f.place, lang), name: N(f.s) });
      case "empty": return T("dc_f_empty", { place: placeOf(c, f.place, lang), a: timeOf(c.slots[f.slot], lang, T), b: timeOf(c.slots[f.slot] + 29, lang, T) });
      case "stmt": return f.w >= 0 ? T("dc_f_stmtW", { name: N(f.s), t: timeOf(c.slots[f.slot], lang, T), loc: locOf(c, f.place, lang), o: inflect(N(f.w), "soc", lang) })
        : T("dc_f_stmt", { name: N(f.s), t: timeOf(c.slots[f.slot], lang, T), loc: locOf(c, f.place, lang) });
      case "motive": return T("dc_f_motive", { name: N(f.s), m: motiveOf(f.m, lang) + " — " + V.MOTIVES[f.m].phrase[li(lang)] });
      case "owes": return T("dc_f_owes", { name: N(f.s) });
      case "note": return T("dc_f_note", { c: V.MOTIVE_CATS[f.cat][li(lang)] });
      case "liar": return T("dc_f_liar", { name: N(f.s) });
    }
    return "";
  }
  function narrative(c, lang, T) {
    var k = nameOf(c, c.killer, lang), v = nameOf(c, "v", lang), out = [], kd = ctKind(c), t = timeOf(c.slots[c.K], lang, T);
    var vars = { t: t, k: k, v: v, loc: locOf(c, c.crime, lang), loc2: locOf(c, c.foundAt, lang), item: stolenOf(c.stolen, lang), w: weaponOf(c.weapon, lang) };
    if (c.ct === "murder") out.push(T("dc_n1", vars));
    else out.push(T("dc_n1_" + c.ct, vars));
    if (c.ct === "murder") out.push(T("dc_n2", { w: weaponOf(c.weapon, lang), c: V.CAUSES[c.cat][li(lang)] }));
    else out.push(T("dc_n2_" + kd, vars));
    out.push(T("dc_na_" + c.arch, vars));
    out.push(T("dc_n3", { m: motiveOf(c.sus[c.killer].motive, lang) + " — " + V.MOTIVES[c.sus[c.killer].motive].phrase[li(lang)] }));
    if (!c.forensic) out.push(T("dc_n4", { k: k, loc: locOf(c, c.fake, lang) }));
    if (c.acc >= 0) out.push(T("dc_n5", { a: nameOf(c, c.acc, lang), k: inflect(k, "soc", lang) }));
    if (c.framed >= 0) out.push(T("dc_n6", { item: V.ITEMS[c.item].e + " " + V.ITEMS[c.item].n[li(lang)], f: inflect(nameOf(c, c.framed, lang), "acc", lang) }));
    out.push(T(c.ct === "murder" ? "dc_n7" : "dc_n7_" + kd, { t: timeOf(c.found, lang, T), v: v }));
    return out;
  }

  /* ---------- scoring, ranks, progression ---------- */
  function score(o) {
    if (!o.who) return 0;
    var base = 100 + 25 * (Math.max(1, o.level) - 1);
    var parts = 0.6 + (o.how ? 0.2 : 0) + (o.why ? 0.2 : 0);
    var tf = 0.75 + 0.5 * Math.max(0, Math.min(1, o.timeFrac || 0));
    var kf = 1 + 0.08 * Math.max(0, (o.tasksTotal || 0) - (o.tasksUsed || 0));
    var wf = 1 - 0.35 * Math.min(2, o.wrong || 0);
    var hf = 1 - 0.1 * Math.min(3, o.hints || 0);
    return Math.max(1, Math.round(base * parts * tf * kf * wf * hf));
  }
  function rankOf(points) {
    points = Math.max(0, points | 0);
    var i = 0; while (i + 1 < RANKS.length && points >= RANKS[i + 1]) i++;
    if (i < RANKS.length - 1) {
      var span = RANKS[i + 1] - RANKS[i];
      return { idx: i, stars: Math.min(3, 1 + Math.floor(3 * (points - RANKS[i]) / span)), next: RANKS[i + 1] - points, nextIdx: i + 1 };
    }
    return { idx: i, stars: 1 + Math.floor((points - RANKS[i]) / LEGEND_STEP), next: null, nextIdx: null };
  }
  function hintTokens(trainingLevel) { return Math.min(3, 1 + Math.floor(Math.max(0, trainingLevel | 0) / 10)); }
  function levelFor(solved) { return 1 + Math.max(0, solved | 0); }
  function overlap(a, b) { if (!a || !b) return 0; var n = a.filter(function (x) { return has(b, x); }).length; return n / Math.max(a.length, b.length); }
  function recentEntry(c) { return { a: c.arch, s: c.setting, t: c.tasks.slice(), ct: c.ct }; }
  // pick the next unseen case for a profile: {base, caseNo, fps: [], recent: [{a, s, t}]}
  // consecutive cases differ: archetype not among the last 3, a different setting, and a different task mix
  function nextCase(profile, level) {
    var seen = {}; (profile.fps || []).forEach(function (f) { seen[f] = 1; });
    var recent = profile.recent || [], last = recent[recent.length - 1] || null;
    var lastA = recent.slice(-3).map(function (x) { return x.a; });
    var archs = archsFor(level), fresh = archs.filter(function (a) { return !has(lastA, a); });
    if (!fresh.length) fresh = archs.filter(function (a) { return !last || a !== last.a; });
    var fallback = null;
    for (var b = 0; b < 60; b++) {
      var arch = fresh[hashStr(profile.base + ":" + profile.caseNo + ":" + b) % fresh.length];
      var seed = profile.base + ":" + profile.caseNo + "~" + arch + (b ? ":" + b : "");
      var c = generate(seed, level);
      if (seen[c.fp]) continue;
      if (!fallback) fallback = c;
      if (last && b < 40 && (c.setting === last.s || overlap(c.tasks, last.t) > 0.75 || (c.ct === last.ct && recent.length >= 2 && recent[recent.length - 2].ct === c.ct))) continue;
      return c;
    }
    return fallback || generate(profile.base + ":" + profile.caseNo + ":" + Date.now(), level);
  }

  return { TASKS: TASKS, TASK_IC: TASK_IC, TRAIT_TASK: TRAIT_TASK, SET_TASK: SET_TASK, TRAIT_N: TRAIT_N, ARCH: ARCH, ARCH_IDS: ARCH_IDS, RANKS: RANKS,
    params: params, rng: rng, hashStr: hashStr, generate: generate, build: build, validate: validate, archsFor: archsFor,
    solve: solve, factsOf: factsOf, fingerprint: fingerprint, stats: stats, nameOf: nameOf, roleOf: roleOf, placeOf: placeOf, locOf: locOf,
    settingOf: settingOf, vroleOf: vroleOf, weaponOf: weaponOf, motiveOf: motiveOf, timeOf: timeOf, money: money, factText: factText,
    traitText: traitText, stolenOf: stolenOf, taskIc: taskIc, ctKind: ctKind, recentEntry: recentEntry, overlap: overlap,
    narrative: narrative, inflect: inflect, score: score, rankOf: rankOf, hintTokens: hintTokens, levelFor: levelFor, nextCase: nextCase, V: V };
});
