/* Glance-and-think puzzle generators for Detective Training (and detective tasks).
 * No pen-and-paper maths: every puzzle is visual / common-sense / short deduction, solvable in < ~60 s.
 * Each generator is seeded (id "g.<type>.<d>.<seed>"), returns a 4-6 option choice puzzle, and keeps a
 * `chk` record that verify() re-solves independently to prove exactly one option is correct.
 * Text uses [[key]] word tokens and {{key|a|b}} sentence templates, filled per language by puzzles.js. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./gen.js"));
  else root.MindGen2 = factory(root.MindGen);
})(typeof globalThis !== "undefined" ? globalThis : this, function (G) {
  "use strict";
  var GEN = G.GEN, shapeSVG = G.shapeSVG, LET = "ABCDEFGH";
  var GOLD = "#e8c49a", RED = "#e0604c", BLUE = "#6aa0e0", GREEN = "#6cc184", PURPLE = "#b48ae8";
  function cap(x, m) { return x > m ? m : x; }
  function tip(h, m, e) { return { k: "v", h: h, m: m, e: e }; }
  function two(x, a, b) { return x.chance(0.5) ? [a, b] : [b, a]; }
  function letters(n) { return LET.slice(0, n).split(""); }
  function cardGrid(items, cols) {
    return '<div class="vis-grid c' + (cols || items.length) + '">' + items.map(function (h, i) { return '<div class="vis-cell"><span class="vis-lbl">' + LET[i] + "</span>" + h + "</div>"; }).join("") + "</div>";
  }
  function emo(e, cls) { return '<span class="emo-big' + (cls ? " " + cls : "") + '">' + e + "</span>"; }

  /* ---------- 1. ctx: which one doesn't belong here? ---------- */
  var PLACES = {
    kitchen: ["🍳", "🥄", "🫖", "🧂", "🍞", "🥣", "🫕", "🍴"], bathroom: ["🪥", "🧴", "🛁", "🚿", "🧻", "🧼", "🪒"],
    classroom: ["📚", "✏️", "📐", "🖍️", "🎒", "📏", "🧮"], beach: ["⛱️", "🦀", "🩴", "🏄", "🪣", "🕶️", "🏖️"],
    garden: ["🌻", "🌱", "🪴", "🐝", "🌳", "🪱", "🌷"], office: ["💻", "🖨️", "📎", "📁", "☎️", "🗂️", "📠"],
    hospital: ["🩺", "💊", "🩹", "💉", "🩻", "🦽", "🌡️"], farm: ["🐄", "🌾", "🚜", "🐓", "🐖", "🐐", "🐑"],
    sea: ["🐟", "🐙", "🦈", "🐠", "🪸", "🐳", "🦑"], space: ["🚀", "🌙", "⭐", "🪐", "🛰️", "☄️", "👽"]
  };
  var PLACE_IDS = Object.keys(PLACES);
  var CONFLICT = { beach: ["sea"], sea: ["beach"], garden: ["farm"], farm: ["garden"], office: ["classroom"], classroom: ["office"], hospital: ["bathroom"], bathroom: ["hospital"] };
  GEN.ctx = function (d, x) {
    var pl = x.pick(PLACE_IDS), n = d <= 3 ? 5 : d <= 9 ? 6 : 7;
    var others = PLACE_IDS.filter(function (q) { return q !== pl && (CONFLICT[pl] || []).indexOf(q) < 0; });
    var from = x.pick(others), intr = x.pick(PLACES[from]);
    var items = x.shuffle(PLACES[pl]).slice(0, n - 1).concat([intr]);
    items = x.shuffle(items);
    var ans = items.indexOf(intr), dec = items[(ans + 1 + x.int(0, n - 2)) % n], ab = two(x, intr, dec);
    return { cat: "sense", type: "choice", q: "q_ctx_" + pl, body: '<div class="scene-tag">' + PLACES[pl][0] + "</div>", opts: items, ans: String(ans), fixed: true,
      chk: { t: "ctx", pl: pl, items: items }, tip: tip(["c_ctx_h"], ["c_ctx_m"], ["c_two", { a: ab[0], b: ab[1] }]) };
  };

  /* ---------- 2. oddm: odd one out by meaning ---------- */
  var TAGS = ["fly", "water", "wheel", "hot", "cold", "wear", "fruit", "music", "tool", "light", "plant", "animal", "sweet", "sky", "vehicle", "round", "toy"];
  var ITEMS = {
    "🦅": "fly animal", "✈️": "fly vehicle wheel", "🪁": "fly toy", "🚁": "fly vehicle", "🦋": "fly animal", "🐝": "fly animal", "🦆": "fly water animal",
    "🐟": "water animal", "🐬": "water animal", "🚢": "water vehicle", "🛶": "water vehicle", "🐢": "water animal",
    "🚗": "wheel vehicle", "🚲": "wheel vehicle", "🛵": "wheel vehicle", "🛒": "wheel",
    "🔥": "hot light", "☀️": "hot light sky round", "🌶️": "hot", "☕": "hot", "🧊": "cold", "❄️": "cold sky", "🍦": "cold sweet", "⛄": "cold",
    "🧣": "wear", "👟": "wear", "🎩": "wear", "👓": "wear", "🧤": "wear",
    "🍎": "fruit sweet round", "🍌": "fruit sweet", "🍇": "fruit sweet", "🍉": "fruit sweet round", "🍰": "sweet", "🍬": "sweet",
    "🎸": "music", "🥁": "music round", "🎺": "music", "🎻": "music",
    "🔨": "tool", "🪛": "tool", "🔧": "tool", "✂️": "tool", "🪚": "tool",
    "💡": "light", "🕯️": "light hot", "🔦": "light", "🌙": "light sky", "⭐": "light sky",
    "🌳": "plant", "🌵": "plant", "🌻": "plant", "🌹": "plant",
    "⚽": "round toy", "🏀": "round toy", "🧸": "toy", "🪀": "toy round",
    "🐈": "animal", "🐕": "animal", "🐘": "animal", "☁️": "sky", "🌈": "sky"
  };
  var ITEM_LIST = Object.keys(ITEMS);
  function tagsOf(e) { return ITEMS[e].split(" "); }
  function oddReasons(set, i) {   // tags shared by every item except i, that i lacks
    return TAGS.filter(function (t) { return set.every(function (e, j) { return j === i ? tagsOf(e).indexOf(t) < 0 : tagsOf(e).indexOf(t) >= 0; }); });
  }
  function oddmAnswers(set) { var out = []; set.forEach(function (_, i) { if (oddReasons(set, i).length) out.push(i); }); return out; }
  GEN.oddm = function (d, x) {
    var n = d <= 5 ? 4 : 5;
    for (var tries = 0; tries < 400; tries++) {
      var tag = x.pick(TAGS), have = ITEM_LIST.filter(function (e) { return tagsOf(e).indexOf(tag) >= 0; });
      if (have.length < n - 1) continue;
      var lack = ITEM_LIST.filter(function (e) { return tagsOf(e).indexOf(tag) < 0; });
      if (d >= 4) { var tricky = lack.filter(function (e) { return tagsOf(e).some(function (t) { return have.some(function (h) { return tagsOf(h).indexOf(t) >= 0; }); }); }); if (tricky.length) lack = tricky; }
      var set = x.shuffle(x.shuffle(have).slice(0, n - 1).concat([x.pick(lack)]));
      var ans = oddmAnswers(set);
      if (ans.length !== 1) continue;
      var o = ans[0], rs = oddReasons(set, o)[0], dec = set[(o + 1 + x.int(0, n - 2)) % n], ab = two(x, set[o], dec);
      return { cat: "deduce", type: "choice", q: "q_oddm", body: "", opts: set, ans: String(o), fixed: true, chk: { t: "oddm", set: set },
        tip: tip(["c_oddm_h"], ["c_oddm_m", { a: "[[tg_" + rs + "]]" }], ["c_two", { a: ab[0], b: ab[1] }]) };
    }
    return GEN.ctx(d, x);
  };

  /* ---------- 3. cause: cause and effect from two (three) observations ---------- */
  var CAUSES = { rain: "🌧️", wind: "🌬️", cat: "🐈", dog: "🐕", kid: "🧒", thief: "🕵️", power: "⚡", cook: "🍳", leak: "🚰", party: "🎉" };
  var OBS = {
    wet: ["rain", "leak", "kid", "dog"], window: ["rain", "wind", "thief", "cat"], papers: ["wind", "kid", "thief", "party", "dog"],
    paws: ["cat", "dog"], fish: ["cat", "dog", "thief"], candle: ["power", "party"], toys: ["kid", "dog", "party"], drawers: ["thief", "kid"],
    glass: ["thief", "wind", "kid"], ceiling: ["leak", "rain"], balloons: ["party", "kid"], mud: ["thief", "rain", "kid", "dog"],
    fur: ["cat", "dog"], dark: ["power", "thief"], smoke: ["cook", "party", "power"], fridge: ["power", "leak"], bowl: ["cat", "dog", "kid"],
    fallen: ["wind", "cat", "kid", "dog"], wetumb: ["rain", "party"], burntpot: ["cook", "power"]
  };
  var OBS_IDS = Object.keys(OBS);
  function inter(a, b) { return a.filter(function (v) { return b.indexOf(v) >= 0; }); }
  function causeAnswers(obs) { var c = Object.keys(CAUSES); obs.forEach(function (o) { c = inter(c, OBS[o]); }); return c; }
  GEN.cause = function (d, x) {
    var k = d >= 6 && x.chance(0.5) ? 3 : 2;
    for (var tries = 0; tries < 600; tries++) {
      var obs = x.shuffle(OBS_IDS).slice(0, k), res = causeAnswers(obs);
      if (res.length !== 1) continue;
      if (k === 3 && obs.some(function (o, i) { var rest = obs.filter(function (_, j) { return j !== i; }); return causeAnswers(rest).length === 1; })) continue;
      var a = res[0], tempt = [];
      obs.forEach(function (o) { OBS[o].forEach(function (c) { if (c !== a && tempt.indexOf(c) < 0) tempt.push(c); }); });
      var opts = [a].concat(x.shuffle(tempt).slice(0, 3));
      while (opts.length < 4) { var r = x.pick(Object.keys(CAUSES)); if (opts.indexOf(r) < 0) opts.push(r); }
      opts = x.shuffle(opts);
      var body = '<ul class="obs">' + obs.map(function (o) { return "<li>👀 [[ob_" + o + "]]</li>"; }).join("") + "</ul>";
      var ab = two(x, "[[ca_" + a + "]]", "[[ca_" + opts.filter(function (o) { return o !== a; })[0] + "]]");
      return { cat: "sense", type: "choice", q: "q_cause", body: body, opts: opts.map(function (o) { return CAUSES[o] + " [[ca_" + o + "]]"; }), ans: String(opts.indexOf(a)), fixed: true,
        chk: { t: "cause", obs: obs, opts: opts }, tip: tip(["c_cause_h"], ["c_cause_m", { a: "[[ob_" + obs[0] + "]]" }], ["c_two", { a: ab[0], b: ab[1] }]) };
    }
    return GEN.ctx(d, x);
  };

  /* ---------- 4. who: short statements, exactly one liar (or only one truthful) ---------- */
  var EVENTS = ["cake", "vase", "window", "mango", "ball", "ink"];
  function stTrue(s, culprit) { return s.k === "deny" ? culprit !== s.by : s.k === "acc" ? culprit === s.o : s.k === "def" ? culprit !== s.o : culprit === s.by; }
  function whoAnswers(n, stm, mode) {
    var out = [];
    for (var c = 0; c < n; c++) { var lies = stm.filter(function (s) { return !stTrue(s, c); }).length; if (mode === 1 ? lies === 1 : lies === n - 1) out.push(c); }
    return out;
  }
  GEN.who = function (d, x) {
    var n = d <= 5 ? 3 : 4, mode = d >= 8 && x.chance(0.4) ? 2 : 1, names = x.shuffle([0, 1, 2, 3, 4, 5]).slice(0, n);
    for (var tries = 0; tries < 400; tries++) {
      var stm = [];
      for (var i = 0; i < n; i++) {
        var kinds = ["deny", "acc", "def"]; if (d >= 4) kinds.push("conf");
        var k = x.pick(kinds), o; do { o = x.int(0, n - 1); } while (o === i);
        stm.push({ by: i, k: k, o: o });
      }
      var res = whoAnswers(n, stm, mode);
      if (res.length !== 1) continue;
      var c = res[0], nm = function (i) { return "[[nm_" + names[i] + "]]"; };
      var body = '<p class="ev">[[ev_' + x.pick(EVENTS) + ']]</p><ul class="speech">' + stm.map(function (s) {
        var line = s.k === "deny" ? "[[st_deny]]" : s.k === "conf" ? "[[st_conf]]" : "{{st_" + s.k + "|" + nm(s.o) + "|}}";
        return "<li><b>" + nm(s.by) + ":</b> “" + line + "”</li>";
      }).join("") + "</ul>";
      var wrongC = (c + 1) % n, ab = two(x, nm(c), nm(wrongC));
      return { cat: "deduce", type: "choice", q: mode === 1 ? "q_who1" : "q_who2", body: body, opts: names.map(function (q) { return "[[nm_" + q + "]]"; }), ans: String(c), fixed: true,
        chk: { t: "who", n: n, stm: stm, mode: mode }, tip: tip(["c_who_h"], ["c_who_m", { a: nm(wrongC) }], ["c_two", { a: ab[0], b: ab[1] }]) };
    }
    return GEN.cause(d, x);
  };

  /* ---------- 5. nextv: visual pattern (rotation / colour / shape cycles) ---------- */
  var COLS = [GOLD, RED, BLUE, GREEN, PURPLE], CHIRAL = ["arrow", "flag", "key", "ell"], SHAPES = ["tri", "sq", "cir", "hex", "star", "moon"];
  function frame(f) { return shapeSVG(f.s, COLS[f.c], f.r); }
  function same(a, b) { return a.s === b.s && a.c === b.c && a.r % 360 === b.r % 360; }
  GEN.nextv = function (d, x) {
    var fams = ["col", "shape", "rot"]; if (d >= 4) fams.push("rotcol"); if (d >= 6) fams.push("shaperot"); if (d >= 10) fams.push("all");
    var fam = x.pick(fams), useRot = /rot|all/.test(fam), useCol = /col|all/.test(fam), useShape = /shape|all/.test(fam);
    var step = d >= 5 ? x.pick([45, 90, 135]) : 90, cp = x.int(2, 3), sp = x.int(2, 3);
    var cyc = x.shuffle([0, 1, 2, 3, 4]).slice(0, cp), scyc = x.shuffle(useRot ? CHIRAL : SHAPES).slice(0, sp);
    var base = { s: useRot ? x.pick(CHIRAL) : x.pick(SHAPES), c: x.int(0, 4), r: useRot ? x.int(0, 7) * 45 : 0 };
    var seq = [];
    for (var i = 0; i < 5; i++) seq.push({ s: useShape ? scyc[i % sp] : base.s, c: useCol ? cyc[i % cp] : base.c, r: useRot ? (base.r + step * i) % 360 : 0 });
    var ans = seq[4], opts = [ans], guard = 0;
    while (opts.length < 4 && guard++ < 200) {
      var dd = { s: ans.s, c: ans.c, r: ans.r }, w = x.int(0, 2);
      if (w === 0) dd.r = (ans.r + x.pick([45, 90, 180, 270, 315])) % 360;
      else if (w === 1) dd.c = (ans.c + x.int(1, 4)) % 5;
      else dd.s = x.pick(useRot ? CHIRAL : SHAPES);
      if (!useRot && w === 0) continue;
      if (opts.some(function (o) { return same(o, dd); })) continue;
      opts.push(dd);
    }
    opts = x.shuffle(opts);
    var a = opts.indexOf(ans), body = '<div class="seq-row">' + seq.slice(0, 4).map(function (f) { return '<span class="seq-f">' + frame(f) + "</span>"; }).join("") + '<span class="seq-f q">?</span></div>' + cardGrid(opts.map(frame), 4);
    var ab = two(x, LET[a], LET[(a + 1) % 4]);
    return { cat: "visual", type: "choice", q: "q_nextv", body: body, opts: letters(4), ans: String(a), fixed: true,
      chk: { t: "nextv", seq: seq, opts: opts }, tip: tip(["c_nextv_h"], [useRot ? "c_nextv_rot" : useCol ? "c_nextv_col" : "c_nextv_shape"], ["c_two", { a: ab[0], b: ab[1] }]) };
  };

  /* ---------- 6. shadow: whose shadow is this? ---------- */
  var SIL = [["🐈", "🐇", "🐿️", "🦒", "🐘", "🐎", "🦘", "🐊", "🦔", "🐌", "🐢", "🦂"], ["🦆", "🦉", "🐓", "🦚", "🦩", "🐧", "🦜", "🦢"],
    ["🔑", "✂️", "🔨", "☂️", "🎸", "🪑", "⏰", "🚲", "🎺", "🔦", "🪓", "🧲"], ["🍐", "🍌", "🍇", "🍍", "🥕", "🍆", "🌶️", "🍒", "🥦", "🍄"]];
  GEN.shadow = function (d, x) {
    var pool;
    if (d <= 3) pool = x.shuffle(SIL.map(function (g) { return x.pick(g); }));
    else pool = x.shuffle(x.pick(SIL)).slice(0, 4);
    var opts = pool.slice(0, 4), a = x.int(0, 3), mir = d >= 8 && x.chance(0.5);
    var body = '<div class="wall"><span class="sil' + (mir ? " mir" : "") + '">' + opts[a] + "</span></div>" + cardGrid(opts.map(function (e) { return emo(e); }), 4);
    var ab = two(x, LET[a], LET[(a + 2) % 4]);
    return { cat: "visual", type: "choice", q: "q_shadow", body: body, opts: letters(4), ans: String(a), fixed: true, chk: { t: "pick", n: 4, a: a, opts: opts },
      tip: tip(["c_shadow_h"], ["c_not", { a: LET[(a + 1) % 4] }], ["c_two", { a: ab[0], b: ab[1] }]) };
  };

  /* ---------- 7. ropes: which rope leads to the gift? ---------- */
  var ROPE_COLS = ["#e0604c", "#6aa0e0", "#6cc184", "#e8c49a"];
  GEN.ropes = function (d, x) {
    var n = 4, rows = cap(2 + Math.floor(d / 3), 5), W = 280, H = 60 + rows * 46, xs = [40, 106, 172, 238];
    var paths = [], cur = [0, 1, 2, 3];
    var pts = [[0, 1, 2, 3].map(function (i) { return [xs[i], 30]; })];
    for (var r = 1; r <= rows; r++) { var perm = x.shuffle([0, 1, 2, 3]); pts.push(perm.map(function (pi) { return [xs[pi] + x.int(-8, 8), 30 + r * (H - 60) / (rows + 1)]; })); }
    var endPerm = x.shuffle([0, 1, 2, 3]); pts.push(endPerm.map(function (pi) { return [xs[pi], H - 30]; }));
    var ends = endPerm.slice(), mono = d >= 4, gift = x.int(0, 3), svg = '<svg class="vis-diagram ropes" viewBox="0 0 ' + W + " " + H + '" aria-hidden="true">';
    for (var i = 0; i < n; i++) {
      var p = pts.map(function (row) { return row[i]; }), dstr = "M" + p[0][0] + " " + p[0][1];
      for (var k = 1; k < p.length; k++) { var my = (p[k - 1][1] + p[k][1]) / 2; dstr += " C" + p[k - 1][0] + " " + my + " " + p[k][0] + " " + my + " " + p[k][0] + " " + p[k][1]; }
      svg += '<path d="' + dstr + '" fill="none" stroke="' + (mono ? "#c9b08a" : ROPE_COLS[i]) + '" stroke-width="4.5" stroke-linecap="round"/>';
      svg += '<text x="' + p[0][0] + '" y="20" text-anchor="middle" class="rl">' + LET[i] + "</text>";
    }
    var goal = ends.indexOf(gift);   // rope i ends at slot ends[i]
    for (var e = 0; e < n; e++) svg += '<text x="' + xs[e] + '" y="' + (H - 4) + '" text-anchor="middle" class="re">' + (e === gift ? "🎁" : ["🪨", "🧦", "🦴", "🥾"][e]) + "</text>";
    svg += "</svg>";
    var ab = two(x, LET[goal], LET[(goal + 1) % 4]);
    return { cat: "visual", type: "choice", q: "q_ropes", body: svg, opts: letters(4), ans: String(goal), fixed: true, chk: { t: "ropes", ends: ends, gift: gift },
      tip: tip(["c_ropes_h"], ["c_not", { a: LET[(goal + 2) % 4] }], ["c_two", { a: ab[0], b: ab[1] }]) };
  };

  /* ---------- 8. story: order the panels ---------- */
  var STORIES = [["🥚", "🐣", "🐥", "🐓"], ["🌰", "🌱", "🌿", "🌳"], ["👶", "🧒", "🧑", "👴"], ["🌅", "☀️", "🌇", "🌃"], ["🧊", "💧", "♨️"], ["🎣", "🐟", "🔥", "🍽️"],
    ["🛒", "🥕", "🔪", "🍲"], ["🐑", "✂️", "🧶", "🧣"], ["✏️", "✉️", "📮", "📬"], ["🧱", "🏗️", "🏠"], ["🥚", "🐛", "🦋"], ["☁️", "🌧️", "🌈"], ["🌱", "🌾", "🍚"],
    ["🍋", "🔪", "🥤"], ["🎈", "🪡", "💥"], ["🏃", "🏁", "🏆"], ["📦", "🚚", "🏠"], ["🌑", "🌓", "🌕"], ["🌸", "🍏", "🍎"], ["🧵", "🪡", "👕"], ["🛫", "☁️", "🛬"],
    ["🧺", "🫧", "👕"], ["😴", "⏰", "🪥", "🎒"], ["🌽", "🔥", "🍿"], ["🐄", "🥛", "🧈"], ["🌧️", "🌊", "🛶"], ["📖", "✍️", "📝", "💯"]];
  GEN.story = function (d, x) {
    var pool = STORIES.filter(function (s) { return d <= 3 ? true : s.length === 4; }), st = x.pick(pool), L = st.length, opts = [st.join(" → ")], g = 0;
    while (opts.length < 4 && g++ < 200) {
      var p = st.slice();
      if (d >= 5) { var i = x.int(0, L - 2), t = p[i]; p[i] = p[i + 1]; p[i + 1] = t; if (x.chance(0.3)) { var j = x.int(0, L - 2); t = p[j]; p[j] = p[j + 1]; p[j + 1] = t; } }
      else p = x.shuffle(p);
      var s = p.join(" → "); if (opts.indexOf(s) < 0) opts.push(s);
    }
    opts = x.shuffle(opts);
    var a = opts.indexOf(st.join(" → "));
    return { cat: "deduce", type: "choice", q: "q_story", body: '<div class="panels">' + x.shuffle(st).map(function (e) { return '<span class="panel">' + e + "</span>"; }).join("") + "</div>",
      opts: opts, ans: String(a), fixed: true, chk: { t: "story", st: st, opts: opts }, tip: tip(["c_story_h"], ["c_story_m", { a: st[0] }], ["c_story_e", { a: st[L - 1] }]) };
  };

  /* ---------- 9. owner: match the lost item to its owner by visible clues ---------- */
  var PEOPLE = ["👨🏽", "👩🏽", "👴🏽", "👵🏽", "🧔🏽", "👩🏽‍🦱", "🧑🏽", "👱🏽‍♀️"], ACC = ["👓", "🎩", "☂️", "🐕", "🐈", "👜", "⌚", "🧣", "📕", "☕", "🎒", "🧢"], LOST = ["👛", "🔑", "📱", "🧤"];
  function ownerAnswers(people, clues) { var out = []; people.forEach(function (p, i) { if (clues.every(function (c) { return (p.indexOf(c.a) >= 0) === c.has; })) out.push(i); }); return out; }
  GEN.owner = function (d, x) {
    var n = 4, per = 3, nc = d <= 5 ? 2 : 3, accPool = x.shuffle(ACC).slice(0, d <= 5 ? 6 : 5);
    for (var tries = 0; tries < 400; tries++) {
      var people = []; for (var i = 0; i < n; i++) people.push(x.shuffle(accPool).slice(0, per));
      var o = x.int(0, n - 1), clues = [], g = 0;
      while (clues.length < nc && g++ < 50) {
        var has = x.chance(0.6), a = has ? x.pick(people[o]) : x.pick(accPool.filter(function (q) { return people[o].indexOf(q) < 0; }));
        if (!a || clues.some(function (c) { return c.a === a; })) continue;
        clues.push({ a: a, has: has });
      }
      if (clues.length < nc) continue;
      var res = ownerAnswers(people, clues);
      if (res.length !== 1 || res[0] !== o) continue;
      if (clues.some(function (c, ci) { return ownerAnswers(people, clues.filter(function (_, j) { return j !== ci; })).length === 1; })) continue;   // every clue needed
      var faces = x.shuffle(PEOPLE).slice(0, n);
      var body = '<div class="lost">' + x.pick(LOST) + ' <span class="clue-chips">' + clues.map(function (c) { return '<span class="chip ' + (c.has ? "yes" : "no") + '">' + (c.has ? "✅" : "❌") + " " + c.a + "</span>"; }).join("") + "</span></div>" +
        cardGrid(people.map(function (p, i) { return '<span class="face">' + faces[i] + '</span><span class="accs">' + p.join("") + "</span>"; }), 4) + '<p class="legend">[[owner_legend]]</p>';
      var wr = (o + 1) % n, ab = two(x, LET[o], LET[(o + 2) % n]);
      return { cat: "deduce", type: "choice", q: "q_owner", body: body, opts: letters(n), ans: String(o), fixed: true, chk: { t: "owner", people: people, clues: clues },
        tip: tip(["c_owner_h"], ["c_not", { a: LET[wr] }], ["c_two", { a: ab[0], b: ab[1] }]) };
    }
    return GEN.who(d, x);
  };

  /* ---------- 10. balance: which is heaviest / lightest? ---------- */
  var BALLS = ["🔴", "🔵", "🟢", "🟡", "🟣"];
  function perms(n) { var out = []; (function rec(a, rest) { if (!rest.length) { out.push(a); return; } rest.forEach(function (v, i) { rec(a.concat([v]), rest.slice(0, i).concat(rest.slice(i + 1))); }); })([], Array.apply(null, Array(n)).map(function (_, i) { return i; })); return out; }
  function balAnswers(n, cmp, heavy) {   // cmp: [heavier, lighter]; returns set of possible extreme items
    var ext = {};
    perms(n).forEach(function (rank) {   // rank[pos] = item, pos 0 = heaviest
      var pos = []; rank.forEach(function (it, p) { pos[it] = p; });
      if (cmp.every(function (c) { return pos[c[0]] < pos[c[1]]; })) ext[heavy ? rank[0] : rank[n - 1]] = 1;
    });
    return Object.keys(ext).map(Number);
  }
  function scaleSVG(l, r) {   // left heavier => tilt left down
    return '<svg class="scale" viewBox="0 0 120 70" aria-hidden="true"><line x1="60" y1="18" x2="60" y2="64" stroke="#c9b08a" stroke-width="3"/><path d="M48 66h24" stroke="#c9b08a" stroke-width="4"/>' +
      '<g transform="rotate(-14 60 18)"><line x1="16" y1="18" x2="104" y2="18" stroke="#e8c49a" stroke-width="3.5"/><text x="18" y="12" class="sb">' + l + '</text><text x="96" y="12" class="sb">' + r + "</text></g></svg>";
  }
  GEN.balance = function (d, x) {
    var n = d <= 4 ? 3 : 4, heavy = x.chance(0.5), items = x.shuffle(BALLS).slice(0, n);
    for (var tries = 0; tries < 300; tries++) {
      var rank = x.shuffle(Array.apply(null, Array(n)).map(function (_, i) { return i; })), pos = []; rank.forEach(function (it, p) { pos[it] = p; });
      var all = []; for (var a = 0; a < n; a++) for (var b = 0; b < n; b++) if (pos[a] < pos[b]) all.push([a, b]);
      var cmp = x.shuffle(all).slice(0, n - 1 + (d >= 7 ? 1 : 0)), res = balAnswers(n, cmp, heavy), target = heavy ? rank[0] : rank[n - 1];
      if (res.length !== 1 || res[0] !== target) continue;
      if (cmp.some(function (c) { return (heavy ? c[0] : c[1]) === target; }) && cmp.length < 2) continue;
      var body = '<div class="scales">' + cmp.map(function (c) { return x.chance(0.5) ? scaleSVG(items[c[0]], items[c[1]]) : scaleSVG(items[c[0]], items[c[1]]); }).join("") + "</div>";
      var wr = (target + 1) % n, ab = two(x, items[target], items[wr]);
      return { cat: "deduce", type: "choice", q: heavy ? "q_bal_heavy" : "q_bal_light", body: body, opts: items, ans: String(target), fixed: true, chk: { t: "balance", n: n, cmp: cmp, heavy: heavy },
        tip: tip(["c_bal_h"], ["c_not", { a: items[(target + 2) % n] === items[target] ? items[wr] : items[(target + 2) % n] }], ["c_two", { a: ab[0], b: ab[1] }]) };
    }
    return GEN.owner(d, x);
  };

  /* ---------- 11. spot: what is new in picture 2? ---------- */
  var SIMILAR = [["🍎", "🍏"], ["🐱", "🐯"], ["⭐", "🌟"], ["🔴", "🟠"], ["🐶", "🐺"], ["🌲", "🌳"], ["🚗", "🚙"], ["🔑", "🗝️"], ["🌼", "🌻"], ["⚽", "🏐"], ["🍋", "🍊"], ["🐟", "🐠"], ["🔵", "🟣"], ["🌙", "🌛"], ["🕐", "🕑"], ["🐭", "🐹"]];
  var FILL = ["🍇", "🍓", "🍌", "🥥", "🌵", "🎈", "🎲", "🧩", "🪁", "🦋", "🐞", "🍄", "🌷", "🪐", "🔔", "🧸", "🎀", "🪴"];
  GEN.spot = function (d, x) {
    var cols = d <= 4 ? 3 : 4, rows = d <= 9 ? 3 : 4, n = cols * rows;
    var pairs = x.shuffle(SIMILAR), grid = x.shuffle(FILL).slice(0, n - 2).concat([pairs[0][0], pairs[1][0]]);
    grid = x.shuffle(grid);
    var at = x.int(0, n - 1), before = grid[at], after;
    var sim = SIMILAR.filter(function (p) { return p[0] === before; })[0];
    if (d >= 3 && sim) after = sim[1]; else { var free = FILL.concat(SIMILAR.map(function (p) { return p[1]; })).filter(function (e) { return grid.indexOf(e) < 0; }); after = x.pick(free); }
    var g2 = grid.slice(); g2[at] = after;
    var others = x.shuffle(g2.filter(function (e, i) { return i !== at; })).slice(0, 3), opts = x.shuffle([after].concat(others));
    var gridHTML = function (g) { return '<div class="egrid c' + cols + '">' + g.map(function (e) { return "<span>" + e + "</span>"; }).join("") + "</div>"; };
    var ab = two(x, after, others[0]);
    return { cat: "observe", type: "choice", q: "q_spot", body: '<div class="spot2"><div><small>1</small>' + gridHTML(grid) + "</div><div><small>2</small>" + gridHTML(g2) + "</div></div>",
      opts: opts, ans: String(opts.indexOf(after)), fixed: true, chk: { t: "spot", g1: grid, g2: g2, opts: opts },
      tip: tip(["c_spot_h"], ["c_spot_m", { a: Math.floor(at / cols) + 1 }], ["c_two", { a: ab[0], b: ab[1] }]) };
  };

  /* ---------- 12. change: memorise, then which one disappeared? ---------- */
  GEN.change = function (d, x) {
    var n = d <= 2 ? 4 : d <= 6 ? 6 : 9, cols = n === 4 ? 2 : 3, secs = d <= 6 ? 5 : 4;
    var grid = x.shuffle(FILL.concat(["🍎", "🐟", "🔑", "⭐", "🚗", "🐶"])).slice(0, n), at = x.int(0, n - 1), gone = grid[at];
    var g2 = grid.slice(); g2[at] = "❔";
    var others = x.shuffle(grid.filter(function (_, i) { return i !== at; })).slice(0, 2), extra = x.pick(FILL.filter(function (e) { return grid.indexOf(e) < 0; }));
    var opts = x.shuffle([gone, extra].concat(others));
    var gridHTML = function (g, cls) { return '<div class="egrid c' + cols + " " + cls + '" style="--mem:' + secs + 's">' + g.map(function (e) { return "<span>" + e + "</span>"; }).join("") + "</div>"; };
    var ab = two(x, gone, extra);
    return { cat: "memory", type: "choice", q: "q_change", body: '<div class="memwrap">' + gridHTML(grid, "memA") + gridHTML(g2, "memB") + '<div class="memtimer" style="--mem:' + secs + 's"></div></div>',
      opts: opts, ans: String(opts.indexOf(gone)), fixed: true, chk: { t: "change", g1: grid, g2: g2, opts: opts },
      tip: tip(["c_change_h"], ["c_spot_m", { a: Math.floor(at / cols) + 1 }], ["c_two", { a: ab[0], b: ab[1] }]) };
  };

  /* ---------- independent verification (used by tests): exactly one option is right ---------- */
  function verify(p) {
    var c = p.chk; if (!c) return null;
    var right = [];
    if (c.t === "ctx") c.items.forEach(function (e, i) { if (PLACES[c.pl].indexOf(e) < 0) right.push(i); });
    else if (c.t === "oddm") right = oddmAnswers(c.set);
    else if (c.t === "cause") { var r = causeAnswers(c.obs); c.opts.forEach(function (o, i) { if (r.indexOf(o) >= 0) right.push(i); }); }
    else if (c.t === "who") right = whoAnswers(c.n, c.stm, c.mode);
    else if (c.t === "nextv") c.opts.forEach(function (o, i) { if (same(o, c.seq[4])) right.push(i); });
    else if (c.t === "pick") { var seen = {}; c.opts.forEach(function (e) { seen[e] = (seen[e] || 0) + 1; }); if (seen[c.opts[c.a]] === 1) right.push(c.a); }
    else if (c.t === "ropes") right.push(c.ends.indexOf(c.gift));
    else if (c.t === "story") c.opts.forEach(function (o, i) { if (o === c.st.join(" → ")) right.push(i); });
    else if (c.t === "owner") right = ownerAnswers(c.people, c.clues);
    else if (c.t === "balance") right = balAnswers(c.n, c.cmp, c.heavy);
    else if (c.t === "spot") c.opts.forEach(function (o, i) { if (c.g1.indexOf(o) < 0 && c.g2.indexOf(o) >= 0) right.push(i); });
    else if (c.t === "change") c.opts.forEach(function (o, i) { if (c.g1.indexOf(o) >= 0 && c.g2.indexOf(o) < 0) right.push(i); });
    return right;
  }

  var NEW = ["ctx", "oddm", "cause", "who", "nextv", "shadow", "ropes", "story", "owner", "balance", "spot", "change"];
  NEW.forEach(function (t) { if (G.TYPES.indexOf(t) < 0) G.TYPES.push(t); });
  // training rotation: glance-and-think types; a light dash of easy maths only at the first levels
  var CAP = { arith: 2, seq: 3, clock: 3 };
  function reasonTypes(d) { return d <= 3 ? NEW.concat(["arith", "seq", "clock"]) : NEW.slice(); }
  G.REASON_TYPES.length = 0; NEW.concat(["arith", "seq", "clock"]).forEach(function (t) { G.REASON_TYPES.push(t); });
  G.reasonTypes = reasonTypes; G.capD = function (t, d) { return CAP[t] ? Math.min(CAP[t], d) : d; }; G.verify = verify; G.NEW_TYPES = NEW;
  G.ITEMS_TAGS = ITEMS; G.OBS = OBS; G.PLACES_CTX = PLACES; G.EVENTS = EVENTS;
  return { NEW: NEW, verify: verify, reasonTypes: reasonTypes, CAUSES: CAUSES, OBS: OBS, TAGS: TAGS, PLACES: PLACES, EVENTS: EVENTS };
});
