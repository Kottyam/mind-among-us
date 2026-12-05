/* Detective Mode core — procedural murder-case generator, logical solver, scoring and ranks.
 * Pure functions (no DOM). Browser: window.MindCase. Node: require("./case.js").
 * A case is built from a seed string + difficulty level. From a hidden ground truth (who was where
 * in each 30-minute slot, the killer, weapon, motive, traits) it derives investigation tasks; each
 * task yields facts. The solver checks that ALL facts together leave exactly one possible killer,
 * and that no single task gives it away on its own. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./case_vocab.js"));
  else root.MindCase = factory(root.MindCaseVocab);
})(this, function (V) {
  "use strict";
  var TASKS = ["scene", "autopsy", "foot", "print", "cctv", "talk", "cross", "phone", "money"];
  var TASK_IC = { scene: "🔍", autopsy: "🩺", foot: "👣", print: "🖐️", cctv: "📹", talk: "🗣️", cross: "⚖️", phone: "📱", money: "💰" };
  var RANKS = [0, 300, 900, 2000, 4000, 8000];
  var LEGEND_STEP = 4000;

  function hashStr(s) { var h = 2166136261 >>> 0; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  function rng(seed) {
    var a = typeof seed === "number" ? seed >>> 0 : hashStr(String(seed));
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function ri(r, n) { return Math.floor(r() * n); }
  function shuffle(r, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = ri(r, i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }

  function params(level) {
    var L = Math.max(1, level | 0);
    return { L: L, n: L <= 2 ? 4 : L <= 6 ? 5 : 6, q: Math.min(0.65, 0.25 + 0.05 * L), frame: L >= 3 ? 0.6 : 0,
      acc: L >= 6 ? 0.55 : 0, accRule: L >= 6, alt: L >= 4 ? 0.6 : 0, rate: L >= 5 ? 1.5 : 1, minutes: Math.max(6, 18 - L),
      phone: L >= 2, print: L >= 2, cross: L >= 6 ? 0.75 : L >= 3 ? 0.5 : 0, noise: Math.min(4, 1 + Math.floor(L / 3)), phoneD: Math.min(20, 3 + L),
      scene: Math.min(16, 9 + L) };
  }

  /* ---------- solver ---------- */
  function solve(c, facts) {
    var N = c.sus.length, K = null, shoe = null, hand = null, pr = null, note = null, mot = {}, logs = [], empt = [], stm = [];
    facts.forEach(function (f) {
      if (f.k === "tod") K = f.slot; else if (f.k === "foot") shoe = f.s; else if (f.k === "hand") hand = f.h;
      else if (f.k === "print") pr = f.p; else if (f.k === "note") note = f.cat; else if (f.k === "motive") mot[f.s] = f.m;
      else if (f.k === "log") logs.push(f); else if (f.k === "empty") empt.push(f); else if (f.k === "stmt") stm.push(f);
    });
    function consistent(k, a) {
      var at = {}, ok = true;
      function put(s, slot, pl) { var key = s + ":" + slot; if (at[key] != null && at[key] !== pl) ok = false; at[key] = pl; }
      logs.forEach(function (f) { put(f.s, f.slot, f.place); });
      stm.forEach(function (f) { if (f.s === k || f.s === a) return; put(f.s, f.slot, f.place); if (f.w >= 0) put(f.w, f.slot, f.place); });
      if (K != null) {
        put(k, K, c.crime);
        Object.keys(at).forEach(function (key) { var p = key.split(":"); if (+p[1] === K && at[key] === c.crime && +p[0] !== k) ok = false; });
      }
      empt.forEach(function (e) { Object.keys(at).forEach(function (key) { var p = key.split(":"); if (+p[1] === e.slot && at[key] === e.place) ok = false; }); });
      return ok;
    }
    var out = [];
    for (var k = 0; k < N; k++) {
      var s = c.sus[k];
      if (shoe != null && s.shoe !== shoe) continue;
      if (hand != null && s.hand !== hand) continue;
      if (pr != null && s.print !== pr) continue;
      if (note != null && mot[k] != null && V.MOTIVES[mot[k]].cat !== note) continue;
      var accs = [-1];
      if (c.accRule) for (var a = 0; a < N; a++) if (a !== k) accs.push(a);
      if (accs.some(function (a2) { return consistent(k, a2); })) out.push(k);
    }
    return out;
  }
  function factsOf(c, tasks) { var f = []; (tasks || c.tasks).forEach(function (t) { f = f.concat(c.facts[t] || []); }); return f; }

  /* ---------- generator ---------- */
  function build(seedStr, level) {
    var r = rng(seedStr), p = params(level), N = p.n;
    var st = ri(r, V.SETTINGS.length), S = V.SETTINGS[st], np = S.places.length;
    var crime = ri(r, np);
    var nameIdx = shuffle(r, range(V.NAMES.length)).slice(0, N + 1);
    var roleIdx = shuffle(r, range(V.ROLES.length)).slice(0, N);
    var base = [1200, 1230, 1260][ri(r, 3)], slots = [0, 1, 2, 3].map(function (i) { return base + 30 * i; });
    var K = 1 + ri(r, 2), found = slots[3] + 30 * (1 + ri(r, 3));
    var killer = ri(r, N);
    var others = range(N).filter(function (i) { return i !== killer; });
    var acc = (N >= 5 && r() < p.acc) ? others[ri(r, others.length)] : -1;
    var frameCands = others.filter(function (i) { return i !== acc; });
    var framed = r() < p.frame ? frameCands[ri(r, frameCands.length)] : -1;
    function randPlace(not) { var pl; do { pl = ri(r, np); } while (pl === not); return pl; }
    var pos = [];
    for (var s = 0; s < N; s++) {
      pos[s] = [];
      for (var sl = 0; sl < 4; sl++) pos[s][sl] = s === killer ? (sl === K ? crime : randPlace(crime)) : randPlace(sl === K ? crime : -1);
    }
    // group some innocents together at K and the adjacent slots (gives "with" statements)
    for (var s2 = 0; s2 < N; s2++) {
      if (s2 === killer) continue;
      for (var sl2 = 0; sl2 < 4; sl2++) {
        if (r() < 0.35) { var mate = others[ri(r, others.length)]; if (mate !== s2) pos[s2][sl2] = pos[mate][sl2]; }
        if (sl2 === K && pos[s2][sl2] === crime) pos[s2][sl2] = randPlace(crime);
      }
    }
    // the lie: killer claims a fake place F at K
    var occupied = {}; others.forEach(function (i) { occupied[pos[i][K]] = true; });
    var free = range(np).filter(function (pl) { return pl !== crime && !occupied[pl]; });
    var useCross = r() < p.cross && free.length > 0;
    var F = useCross ? free[ri(r, free.length)] : randPlace(crime);
    // traits
    var sus = [];
    var kShoe = 5 + ri(r, 7), kHand = r() < 0.3 ? 1 : 0, kPrint = ri(r, 3);
    for (var i = 0; i < N; i++) {
      var g = V.NAMES[nameIdx[i + 1]][0];
      var o = { name: nameIdx[i + 1], g: g, role: roleIdx[i] };
      if (i === killer) { o.shoe = kShoe; o.hand = kHand; o.print = kPrint; }
      else {
        o.shoe = r() < p.q ? kShoe : (function () { var x; do { x = 5 + ri(r, 7); } while (x === kShoe); return x; })();
        o.hand = r() < Math.min(0.85, p.q + 0.2) ? kHand : 1 - kHand;
        o.print = r() < p.q ? kPrint : (kPrint + 1 + ri(r, 2)) % 3;
      }
      sus.push(o);
    }
    // weapon
    var w = ri(r, V.WEAPONS.length), wc = V.WEAPONS[w].cat, alt = -1;
    if (r() < p.alt) { do { alt = ri(r, V.WEAPONS.length); } while (V.WEAPONS[alt].cat === wc); }
    var item = ri(r, V.ITEMS.length);
    // motives
    var mo = shuffle(r, range(V.MOTIVES.length));
    for (var m = 0; m < N; m++) sus[m].motive = mo[m];
    var kc = V.MOTIVES[sus[killer].motive].cat;
    var sameCat = function () { return sus.filter(function (x) { return V.MOTIVES[x.motive].cat === kc; }).length; };
    if (p.phone && sameCat() < 2) {
      var used = sus.map(function (x) { return x.motive; });
      var spare = range(V.MOTIVES.length).filter(function (mm) { return V.MOTIVES[mm].cat === kc && used.indexOf(mm) < 0; });
      var j = others[ri(r, others.length)];
      if (spare.length) sus[j].motive = spare[ri(r, spare.length)];
    }
    var c = { v: 1, seed: seedStr, level: p.L, p: p, setting: st, places: S.places.slice(), crime: crime, victim: nameIdx[0], vg: V.NAMES[nameIdx[0]][0],
      sus: sus, killer: killer, acc: acc, accRule: p.accRule, framed: framed, item: item, weapon: w, alt: alt, slots: slots, K: K, found: found,
      pos: pos, fake: F, minutes: p.minutes };
    // statements
    var stm = [];
    for (var s3 = 0; s3 < N; s3++) {
      var K2 = K + (r() < 0.5 ? -1 : 1);
      [K, K2].sort().forEach(function (slot) {
        var liar = slot === K && (s3 === killer || s3 === acc);
        if (liar) { stm.push({ k: "stmt", s: s3, slot: slot, place: F, w: s3 === killer ? acc : killer }); return; }
        var pl = pos[s3][slot], mates = range(N).filter(function (x) { return x !== s3 && pos[x][slot] === pl && !(slot === K && (x === killer || x === acc)); });
        stm.push({ k: "stmt", s: s3, slot: slot, place: pl, w: mates.length && r() < 0.7 ? mates[ri(r, mates.length)] : -1 });
      });
    }
    // CCTV: alibis for ~1/3 of the plain innocents at K + noise at other slots
    var logs = [];
    function logKey(f) { return f.s + ":" + f.slot; }
    var have = {};
    function addLog(s, slot) { var f = { k: "log", s: s, slot: slot, place: pos[s][slot], min: c.slots[slot] + 2 + ri(r, 26) }; if (have[logKey(f)]) return; have[logKey(f)] = 1; logs.push(f); }
    others.forEach(function (i) { if (i !== acc && r() < 0.34) addLog(i, K); });
    for (var nz = 0; nz < p.noise; nz++) { var ns = ri(r, N), nsl; do { nsl = ri(r, 4); } while (nsl === K); addLog(ns, nsl); }
    c.facts = {
      scene: [alt >= 0 ? (r() < 0.5 ? { k: "weapon2", a: w, b: alt } : { k: "weapon2", a: alt, b: w }) : { k: "weapon", w: w }].concat(framed >= 0 ? [{ k: "framed", s: framed, item: item }] : []),
      autopsy: [{ k: "tod", slot: K }, { k: "cause", cat: wc }].concat(wc <= 1 ? [{ k: "hand", h: kHand }] : []),
      foot: [{ k: "foot", s: kShoe }],
      print: [{ k: "print", p: kPrint }],
      cctv: logs,
      talk: stm,
      phone: [{ k: "note", cat: kc }],
      money: sus.map(function (x, ii) { return { k: "motive", s: ii, m: x.motive }; })
    };
    c.tasks = ["scene", "autopsy", "foot"].concat(p.print ? ["print"] : []).concat(["cctv", "talk"]);
    if (useCross) {
      var liarS = acc >= 0 && r() < 0.5 ? acc : killer;
      var ls = stm.filter(function (f) { return f.s === liarS && f.slot === K; })[0];
      c.facts.cross = [{ k: "empty", place: F, slot: K }, ls, { k: "liar", s: liarS }];
      c.crossLiar = liarS;
      c.tasks.push("cross");
    }
    if (p.phone) c.tasks.push("phone");
    c.tasks.push("money");
    // repair: give every remaining innocent candidate a CCTV alibi; break trait give-aways
    for (var it = 0; it < 12; it++) {
      var changed = false;
      var cands = solve(c, factsOf(c));
      cands.forEach(function (x) { if (x !== killer) { addLog(x, K); changed = true; } });
      ["foot", "print", "autopsy"].forEach(function (t) {
        if (c.tasks.indexOf(t) < 0) return;
        if (solve(c, c.facts[t]).length === 1) {
          var key = t === "foot" ? "shoe" : t === "print" ? "print" : "hand";
          var pool = others.filter(function (x) { return sus[x][key] !== sus[killer][key]; });
          if (pool.length) { sus[pool[ri(r, pool.length)]][key] = sus[killer][key]; changed = true; }
        }
      });
      if (!changed) break;
    }
    logs.sort(function (a, b) { return a.min - b.min; });
    // puzzles
    var hours = (found - slots[K]) / 60;
    c.pz = {
      autopsy: { at: found, temp: Math.round((37 - p.rate * hours) * 100) / 100, rate: p.rate },
      foot: { cm: kShoe + 18, opts: (function () { var lo = Math.max(5, Math.min(kShoe - ri(r, 4), 8)); return [lo, lo + 1, lo + 2, lo + 3]; })() },
      print: { rot: ri(r, 360), seed: ri(r, 1e6) },
      cctv: { order: shuffle(r, range(logs.length)) },
      phone: { id: "g." + ["seq", "lock", "code", "matrix"][ri(r, 4)] + "." + p.phoneD + "." + (1 + ri(r, 99999)) },
      money: moneyPuzzle(r, c),
      scene: scenePuzzle(r, c, p)
    };
    if (useCross) {
      var opts = stm.filter(function (f) { return f.slot === K && f.s !== killer && f.s !== acc; });
      opts = shuffle(r, opts).slice(0, Math.min(3, opts.length)).concat([c.facts.cross[1]]);
      c.pz.cross = { opts: shuffle(r, opts) };
    }
    // accusation options
    var wopts = [w]; if (alt >= 0) wopts.push(alt);
    var sameW = range(V.WEAPONS.length).filter(function (x) { return x !== w && V.WEAPONS[x].cat === wc && wopts.indexOf(x) < 0; });
    if (sameW.length) wopts.push(sameW[ri(r, sameW.length)]);
    while (wopts.length < 5) { var x2 = ri(r, V.WEAPONS.length); if (wopts.indexOf(x2) < 0) wopts.push(x2); }
    var mopts = sus.map(function (x) { return x.motive; });
    while (mopts.length < Math.min(6, N + 1)) { var y = ri(r, V.MOTIVES.length); if (mopts.indexOf(y) < 0) mopts.push(y); }
    c.opts = { weapons: shuffle(r, wopts), motives: shuffle(r, mopts) };
    c.fp = fingerprint(c);
    return c;
  }
  function moneyPuzzle(r, c) {
    var N = c.sus.length, debt = -1;
    c.sus.forEach(function (x, i) { if (V.MOTIVES[x.motive].id === "debt") debt = i; });
    var top = debt >= 0 ? debt : ri(r, N), rows = [], nets = [];
    for (var i = 0; i < N; i++) {
      var net = i === top ? 0 : 5 + ri(r, 12);
      nets.push(net);
      rows.push({ s: i, items: [] });
    }
    var max = Math.max.apply(null, nets);
    nets[top] = max + 1 + ri(r, 6);
    for (var j = 0; j < N; j++) {
      var repaid = ri(r, 3) === 0 ? 0 : 1 + ri(r, 10), borrowed = nets[j] + repaid;
      var b1 = borrowed > 6 && r() < 0.5 ? 1 + ri(r, borrowed - 1) : borrowed;
      rows[j].items.push(b1 * 5000);
      if (b1 !== borrowed) rows[j].items.push((borrowed - b1) * 5000);
      if (repaid) rows[j].items.push(-repaid * 5000);
      rows[j].items = shuffle(r, rows[j].items);
    }
    c.facts.money.push({ k: "owes", s: top });
    return { rows: shuffle(r, rows), ans: top };
  }
  function scenePuzzle(r, c, p) {
    var clues = [V.WEAPONS[c.weapon].e, "👣"];
    if (c.alt >= 0) clues.push(V.WEAPONS[c.alt].e);
    if (c.framed >= 0) clues.push(V.ITEMS[c.item].e);
    var dec = shuffle(r, V.DECOYS.filter(function (e) { return clues.indexOf(e) < 0; })).slice(0, Math.max(0, p.scene - clues.length));
    var cells = shuffle(r, clues.map(function (e) { return { e: e, clue: 1 }; }).concat(dec.map(function (e) { return { e: e, clue: 0 }; })));
    cells.forEach(function (x) { x.rot = ri(r, 50) - 25; x.op = x.clue ? 0.55 + r() * 0.2 : 0.6 + r() * 0.4; x.sz = 0.8 + r() * 0.5; });
    return { cells: cells, n: clues.length };
  }
  function fingerprint(c) {
    return [V.SETTINGS[c.setting].id, c.victim, c.sus[c.killer].name, V.WEAPONS[c.weapon].id, c.crime,
      c.sus.map(function (x) { return x.name; }).sort(function (a, b) { return a - b; }).join(".")].join("|");
  }
  function validate(c) {
    if (!c) return false;
    var all = solve(c, factsOf(c));
    if (all.length !== 1 || all[0] !== c.killer) return false;
    if (c.facts.cctv.length > 9) return false;
    for (var i = 0; i < c.tasks.length; i++) {
      var t = c.tasks[i];
      if (t === "cross") continue; // cross-check builds on the interrogation; it is meant to expose the lie
      if (solve(c, c.facts[t]).length === 1) return false;
    }
    // from level 4 no PAIR of tasks may crack the case either (the interrogation + cross-check pair is allowed below level 6,
    // where it is the intended "catch the liar" deduction; from level 6 an accomplice may be the liar, so it is not decisive)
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
    var last = null;
    for (var a = 0; a < 80; a++) {
      var c = build(String(seed) + (a ? "#" + a : ""), level);
      stats.built++;
      if (validate(c)) { c.seed = String(seed); c.attempt = a; return c; }
      stats.rejected++; last = c;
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
  function factText(c, f, lang, T) {
    var N = function (s) { return nameOf(c, s, lang); };
    switch (f.k) {
      case "tod": return T("dc_f_tod", { t: timeOf(c.slots[f.slot], lang, T) });
      case "cause": return T("dc_f_cause", { c: V.CAUSES[f.cat][li(lang)] });
      case "hand": return T("dc_f_hand", { h: T(f.h ? "dc_left" : "dc_right") });
      case "foot": return T("dc_f_foot", { s: f.s });
      case "print": return T("dc_f_print", { p: T("dc_pr" + f.p) });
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
    var k = nameOf(c, c.killer, lang), out = [];
    out.push(T("dc_n1", { t: timeOf(c.slots[c.K], lang, T), k: k, v: nameOf(c, "v", lang), loc: locOf(c, c.crime, lang) }));
    out.push(T("dc_n2", { w: weaponOf(c.weapon, lang), c: V.CAUSES[V.WEAPONS[c.weapon].cat][li(lang)] }));
    out.push(T("dc_n3", { m: motiveOf(c.sus[c.killer].motive, lang) + " — " + V.MOTIVES[c.sus[c.killer].motive].phrase[li(lang)] }));
    out.push(T("dc_n4", { k: k, loc: locOf(c, c.fake, lang) }));
    if (c.acc >= 0) out.push(T("dc_n5", { a: nameOf(c, c.acc, lang), k: inflect(k, "soc", lang) }));
    if (c.framed >= 0) out.push(T("dc_n6", { item: V.ITEMS[c.item].e + " " + V.ITEMS[c.item].n[li(lang)], f: inflect(nameOf(c, c.framed, lang), "acc", lang) }));
    out.push(T("dc_n7", { t: timeOf(c.found, lang, T) }));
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
  // pick the next unseen case for a profile: {base, caseNo, fps: []}
  function nextCase(profile, level) {
    var seen = {}; (profile.fps || []).forEach(function (f) { seen[f] = 1; });
    for (var b = 0; b < 200; b++) {
      var seed = profile.base + ":" + profile.caseNo + (b ? ":" + b : "");
      var c = generate(seed, level);
      if (!seen[c.fp]) return c;
    }
    return generate(profile.base + ":" + profile.caseNo + ":" + Date.now(), level);
  }

  return { TASKS: TASKS, TASK_IC: TASK_IC, RANKS: RANKS, params: params, rng: rng, hashStr: hashStr, generate: generate, build: build, validate: validate,
    solve: solve, factsOf: factsOf, fingerprint: fingerprint, stats: stats, nameOf: nameOf, roleOf: roleOf, placeOf: placeOf, locOf: locOf,
    settingOf: settingOf, vroleOf: vroleOf, weaponOf: weaponOf, motiveOf: motiveOf, timeOf: timeOf, money: money, factText: factText,
    narrative: narrative, inflect: inflect, score: score, rankOf: rankOf, hintTokens: hintTokens, levelFor: levelFor, nextCase: nextCase, V: V };
});
