/* ഉള്ളിലെ ശത്രു — Detective Mode UI (DOM). Case generation/solver/scoring in case.js, team play in net.js.
 * Uses window.MindUI from game.js. Profile is device-local (localStorage "mau_det_v1"). */
(function () {
  "use strict";
  var C = window.MindCase, N = window.MindNet, G = window.MindGen, V = C.V, DV = window.MindDetViews;
  var U = function () { return window.MindUI; };
  var T = function (k, v) { return U().T(k, v); };
  var esc = function (s) { return U().esc(s); };
  var lang = function () { return U().lang() || "en"; };
  var KEY = "mau_det_v1", MAX_WRONG = 2;

  /* ---------- profile ---------- */
  function freshProfile() {
    return { v: 1, base: Math.random().toString(36).slice(2, 9), caseNo: 1, points: 0, solved: 0, failed: 0, fps: [], archive: [], best: 0, tasksSum: 0, cur: null, recent: [] };
  }
  function load() {
    try { var p = JSON.parse(U().lsGet(KEY) || "null"); if (p && p.v === 1 && p.base) { if (p.cur && !p.cur.v2) p.cur = null; p.recent = p.recent || []; return p; } } catch (e) { /* ignore */ }
    return freshProfile();
  }
  var prof = null;
  function save() { if (prof) U().lsSet(KEY, JSON.stringify(prof)); }
  function trainLevel() { try { var r = JSON.parse(U().lsGet("mau_reason_v1") || "null"); return r && r.level ? r.level : 1; } catch (e) { return 1; } }

  var d = { view: "home", task: null, modal: null, input: "", sel: {}, mp: null, mpErr: "", mpCode: "", accSeen: {}, loc: {}, shake: false, seenRes: {} };
  var cache = { key: "", c: null };
  function getCase(seed, level) { var k = seed + "/" + level; if (cache.key !== k) cache = { key: k, c: C.generate(seed, level) }; return cache.c; }

  function newCur() {
    var level = C.levelFor(prof.solved), c = C.nextCase({ base: prof.base, caseNo: prof.caseNo, fps: prof.fps, recent: prof.recent }, level);
    cache = { key: c.seed + "/" + level, c: c };
    prof.recent.push(C.recentEntry(c)); if (prof.recent.length > 6) prof.recent.splice(0, prof.recent.length - 6);
    prof.cur = { v2: 1, step: {}, seed: c.seed, level: level, no: prof.caseNo, elapsed: 0, pen: 0, done: {}, heard: {}, hints: 0, wrong: 0, marks: {}, found: {}, cctv: [], status: "brief", result: null };
    save();
  }

  /* ---------- context: solo or team ---------- */
  function inTeam() { return !!(d.mp && d.mp.lobby && d.mp.lobby.started); }
  function ctx() {
    if (inTeam()) {
      var lb = d.mp.lobby, c = getCase(lb.seed, lb.level), st = N.reduce(d.mp.log, c.killer, MAX_WRONG);
      var loc = d.loc[lb.seed] || (d.loc[lb.seed] = { heard: {}, found: {}, cctv: [], hints: 0, step: {} });
      return { team: true, c: c, done: st.done, by: st.by, marks: st.marks, wrong: st.wrong, tamper: st.tamper, result: st.result, loc: loc,
        left: c.minutes * 60000 - (Date.now() - lb.startedAt), isAcc: lb.accUid === d.mp.uid, st: st };
    }
    var cur = prof.cur; if (!cur) return null;
    var c1 = getCase(cur.seed, cur.level);
    return { team: false, c: c1, done: cur.done, by: {}, marks: cur.marks, wrong: cur.wrong, tamper: {}, result: cur.result, loc: cur,
      left: c1.minutes * 60000 - cur.elapsed - cur.pen * 1000, isAcc: false };
  }
  function hintsLeft(x) { return Math.max(0, C.hintTokens(trainLevel()) - (x.team ? x.loc.hints : prof.cur.hints)); }
  function available(x, t) { return t !== "cross" || !!x.done.talk; }

  /* ---------- svg helpers ---------- */
  function hue(n) { return (n * 47) % 360; }
  function avatar(c, s, size) {
    size = size || 44;
    var nm = s === "v" ? c.victim : c.sus[s].name, g = s === "v" ? c.vg : c.sus[s].g, h = hue(nm + 3);
    var hair = g === "f" ? '<path d="M14 26c0-15 26-15 26 0v12c-2-9-3-14-13-14s-11 5-13 14z" fill="#1d1410"/>' : '<path d="M15 22c2-12 22-12 24 0c-5-4-19-4-24 0z" fill="#2a1a12"/>';
    return '<svg class="ava" width="' + size + '" height="' + size + '" viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="27" fill="hsl(' + h + ',30%,22%)"/>' +
      '<path d="M10 54c2-11 9-15 17-15s15 4 17 15z" fill="hsl(' + h + ',35%,38%)"/><circle cx="27" cy="26" r="11" fill="#c99a72"/>' + hair +
      '<circle cx="22.5" cy="27" r="1.3" fill="#1a1010"/><circle cx="31.5" cy="27" r="1.3" fill="#1a1010"/></svg>';
  }
  function badgeSVG(idx, stars) {
    var cols = ["#8a7a66", "#9fb3c8", "#c9a66b", "#d6b04c", "#e0c060", "#f0d070"];
    var st = ""; for (var i = 0; i < Math.min(stars, 5); i++) st += '<text x="' + (50 - (Math.min(stars, 5) - 1) * 9 + i * 18) + '" y="72" class="bstar">★</text>';
    return '<svg class="rk-badge" width="92" height="100" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4 L88 18 V48 C88 72 70 88 50 96 C30 88 12 72 12 48 V18Z" fill="#1a1410" stroke="' + cols[idx] + '" stroke-width="4"/>' +
      '<text x="50" y="50" class="bic">' + ["🔰", "👮", "🎖️", "🕵️", "⭐", "👑"][idx] + "</text>" + st + "</svg>";
  }

  /* ---------- screens ---------- */
  function rankName(i) { return T("dc_rk" + i); }
  function taskTitle(c, t) { return t === "lab" ? T(c.ct === "murder" ? "dc_t_lab_mur" : "dc_t_lab") : t === "cctv" && c.gap ? T("dc_t_cctv_gap") : T("dc_t_" + t); }
  function taskDesc(c, t) { return t === "lab" ? T(c.ct === "murder" ? "dc_d_lab_mur" : "dc_d_lab") : t === "cctv" && c.gap ? T("dc_d_cctv_gap") : T("dc_d_" + t); }
  function kd(c) { return C.ctKind(c); }
  function timerText(x) { return "⏱ " + U().fmtClock(Math.max(0, x.left)); }
  function top(x, title, sub) {
    return '<header class="d-top"><button class="icon-btn" data-act="d_hub" aria-label="back">←</button><div class="d-ttl"><b>' + esc(title) + "</b><small>" + esc(sub || "") + "</small></div>" +
      (x ? '<span id="dtimer" class="d-timer' + (x.left < 60000 ? " low" : "") + '">' + timerText(x) + "</span>" : "") + '<button class="icon-btn" data-act="menu" aria-label="menu">☰</button></header>';
  }
  function home() {
    var r = C.rankOf(prof.points), cur = prof.cur, played = prof.solved + prof.failed;
    var pct = r.next == null ? 100 : Math.round(100 * (prof.points - C.RANKS[r.idx]) / (C.RANKS[r.idx + 1] - C.RANKS[r.idx]));
    var h = '<section class="screen det-home"><header class="d-top"><button class="icon-btn" data-act="toTitle" aria-label="home">←</button><div class="d-ttl"><b>' + esc(T("dc_home")) + "</b><small>" + esc(T("dc_mode")) + '</small></div><button class="icon-btn" data-act="menu">☰</button></header>';
    h += '<div class="rank-card file">' + badgeSVG(r.idx, r.stars) + '<div class="rk-info"><small>' + esc(T("dc_rank")) + "</small><b>" + esc(rankName(r.idx)) + " " + "★".repeat(Math.min(r.stars, 9)) + "</b>" +
      '<span class="pts">' + prof.points + " " + esc(T("dc_pts")) + '</span><div class="bar"><i style="width:' + pct + '%"></i></div><small>' +
      esc(r.next == null ? T("dc_maxRank") : T("dc_next", { n: r.next, rank: rankName(r.nextIdx) })) + "</small></div></div>";
    h += '<div class="stat-grid"><div><b>' + prof.solved + "</b><small>" + esc(T("dc_solved")) + "</small></div><div><b>" + prof.failed + "</b><small>" + esc(T("dc_failed")) + "</small></div>" +
      "<div><b>" + (played ? Math.round(100 * prof.solved / played) : 0) + "%</b><small>" + esc(T("dc_accuracy")) + "</small></div><div><b>" + prof.best + "</b><small>" + esc(T("dc_bestScore")) + "</small></div>" +
      "<div><b>" + (played ? (prof.tasksSum / played).toFixed(1) : "–") + "</b><small>" + esc(T("dc_avgTasks")) + "</small></div><div><b>" + C.levelFor(prof.solved) + "</b><small>" + esc(T("dc_level", { n: "" }).trim()) + "</small></div></div>";
    var cont = cur && cur.status !== "over";
    h += '<button class="btn primary big" data-act="d_open" id="dOpen">📁 ' + esc(T(cont ? "dc_contCase" : "dc_newCase", { n: cont ? cur.no : prof.caseNo })) + " <small>" + esc(T("dc_level", { n: cont ? cur.level : C.levelFor(prof.solved) })) + "</small></button>";
    h += '<button class="btn big" data-act="d_team">👥 ' + esc(T("dc_team")) + " <small>" + esc(T("dc_teamSub")) + "</small></button>";
    h += '<button class="btn big" data-act="d_archive">🗂️ ' + esc(T("dc_archive")) + " <small>" + prof.archive.length + "</small></button>";
    h += '<p class="muted small">💡 ' + esc(T("dc_trainInfo", { l: trainLevel(), n: C.hintTokens(trainLevel()) })) + "</p></section>";
    return h;
  }
  function recordsTable(c, x) {
    if (!c.rec.length) return "";
    var L = lang();
    return '<div class="records"><table><thead><tr><th></th>' + c.rec.map(function (t) { return "<th>" + esc(T("dc_rec_" + t)) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      c.sus.map(function (s, i) {
        return '<tr class="' + (x && x.marks[i] ? "crossed" : "") + '"><td>' + esc(C.nameOf(c, i, L)) + "</td>" + c.rec.map(function (t) { return "<td>" + DV.traitCell(t, s.tr[t], L, T) + "</td>"; }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>";
  }
  var STYLE_IC = ["📰", "📞", "📝", "✉️"];
  function brief(x) {
    var c = x.c, L = lang(), k = kd(c);
    var vars = { v: C.nameOf(c, "v", L), set: C.settingOf(c, L), loc: C.locOf(c, c.moved ? c.foundAt : c.crime, L), t: C.timeOf(c.found, L, T), item: C.stolenOf(c.stolen, L) };
    var h = '<section class="screen det-brief">' + top(null, T("dc_case", { n: x.team ? d.mp.code : prof.cur.no }), T("dc_level", { n: c.level }));
    h += '<div class="case-file file style' + c.style + '"><div class="stamp">' + STYLE_IC[c.style] + " " + esc(T("dc_style" + c.style)) + "</div>";
    h += '<p class="lead">' + esc(T("dc_lead_" + c.ct, vars)) + "</p>";
    h += '<p class="arch-line">' + esc(T("dc_ar_" + c.arch, vars)) + "</p>";
    h += '<div class="victim"><div class="polaroid">' + avatar(c, "v", 70) + "<span>" + (c.ct === "murder" ? "✝" : c.ct === "theft" ? "💼" : "❓") + "</span></div><div>" +
      "<p><small>" + esc(T("dc_victim_" + c.ct)) + "</small><b>" + esc(C.nameOf(c, "v", L)) + "</b> <i>(" + esc(C.vroleOf(c, L)) + ")</i></p>" +
      "<p><small>" + esc(T("dc_scene")) + "</small>" + V.SETTINGS[c.setting].ic + " " + esc(C.settingOf(c, L)) + "</p>" +
      "<p><small>" + esc(T(c.moved ? "dc_foundAt" : "dc_crimeRoom")) + "</small><b>" + esc(C.placeOf(c, c.moved ? c.foundAt : c.crime, L)) + "</b></p>" +
      (c.ct === "theft" ? "<p><small>" + esc(T("dc_stolenL")) + "</small>" + esc(C.stolenOf(c.stolen, L)) + "</p>" : "") +
      "<p><small>" + esc(T("dc_found_" + k)) + "</small>" + esc(C.timeOf(c.found, L, T)) + "</p></div></div>" +
      '<ul class="brief-rules"><li>' + esc(T("dc_r1c")) + "</li>" + (c.forensic ? '<li>' + esc(T("dc_rForensic")) + "</li>" : "<li>" + esc(T("dc_r2_" + k)) + "</li>") +
      (c.accRule ? '<li class="warn">' + esc(T("dc_rAcc")) + "</li>" : "") + (c.level >= 3 ? '<li class="warn">' + esc(T("dc_rFrame")) + "</li>" : "") + "</ul></div>";
    h += "<h3>" + esc(T("dc_suspects")) + '</h3><div class="sus-cards">' + c.sus.map(function (s, i) {
      return '<div class="sus-card">' + avatar(c, i, 46) + "<b>" + esc(C.nameOf(c, i, L)) + "</b><small>" + esc(C.roleOf(c, i, L)) + "</small></div>";
    }).join("") + "</div>" + (c.rec.length ? "<h3>" + esc(T("dc_records")) + "</h3>" + recordsTable(c, null) : "");
    h += '<button class="btn primary big" data-act="d_start" id="dStart">🔦 ' + esc(T("dc_start")) + "</button></section>";
    return h;
  }
  function susStrip(x) {
    var c = x.c;
    return '<div class="sus-strip">' + c.sus.map(function (s, i) {
      return '<button class="sus-chip' + (x.marks[i] ? " crossed" : "") + '" data-act="d_mark" data-v="' + i + '">' + avatar(c, i, 34) + "<span>" + esc(C.nameOf(c, i, lang())) + "</span>" + (x.marks[i] ? '<i class="x">✕</i>' : "") + "</button>";
    }).join("") + "</div>";
  }
  function hub(x) {
    var c = x.c, nDone = c.tasks.filter(function (t) { return x.done[t]; }).length;
    var h = '<section class="screen det-hub">' + top(x, T("dc_case", { n: x.team ? d.mp.code : prof.cur.no }), V.SETTINGS[c.setting].ic + " " + C.placeOf(c, c.moved ? c.foundAt : c.crime, lang()) + (c.moved ? " ?" : "") + " · " + T("dc_level", { n: c.level }));
    if (x.left <= 0) h += '<p class="banner bad">⏰ ' + esc(T("dc_timeUp")) + "</p>";
    h += '<p class="muted small">' + esc(T("dc_markHelp")) + "</p>" + susStrip(x);
    h += '<h3>' + esc(T("dc_tasks")) + ' <small>' + nDone + "/" + c.tasks.length + '</small></h3><div class="task-grid">' + c.tasks.map(function (t) {
      var done = !!x.done[t], av = available(x, t);
      return '<button class="task-card' + (done ? " done" : "") + (av ? "" : " locked") + '" data-act="d_task" data-v="' + t + '"' + (av && x.left > 0 || done ? "" : " disabled") + ">" +
        '<span class="ti">' + C.taskIc(c, t) + "</span><b>" + esc(taskTitle(c, t)) + "</b><small>" + esc(done ? "✔ " + T("dc_done") + (x.by[t] ? " · " + x.by[t] : "") : av ? taskDesc(c, t) : "🔒 " + T("dc_locked")) + "</small></button>";
    }).join("") + "</div>";
    h += '<div class="d-actions"><button class="btn" data-act="d_board">📋 ' + esc(T("dc_board")) + '</button><button class="btn primary" data-act="d_accuse" id="dAccuse">⚖️ ' + esc(T("dc_accuse")) + "</button></div>";
    h += '<p class="muted small center">💡 ' + esc(T("dc_hintTok", { n: hintsLeft(x) })) + (x.team ? "" : " · " + esc(T("dc_left2", { n: MAX_WRONG - x.wrong }))) + "</p>";
    if (x.team && x.isAcc) h += '<div class="acc-bar">🎭 ' + esc(T("dm_accRole")) + (d.loc[d.mp.lobby.seed].tampered ? "" : ' <span class="row gap">' + c.tasks.filter(function (t) { return x.done[t]; }).map(function (t) {
      return '<button class="chip" data-act="d_tamper" data-v="' + t + '">' + C.taskIc(c, t) + " " + esc(T("dm_tamper")) + "</button>";
    }).join("") + "</span>") + "</div>";
    h += "</section>";
    if (x.team) h += U().emojiBar("float");
    return h;
  }
  function taskHead(x, t) {
    return '<div class="pz-card task-pz" id="pzcard"><div class="pz-head"><span class="cat">' + C.taskIc(x.c, t) + " " + esc(taskTitle(x.c, t)) + "</span>" +
      (t !== "talk" ? '<button class="chip" data-act="d_hint"' + (hintsLeft(x) ? "" : " disabled") + ">💡 " + esc(T("dc_hint")) + " (" + hintsLeft(x) + ")</button>" : "") + "</div>";
  }
  function optButtons(opts, grid) {
    return '<div class="choices ' + (grid ? "dgrid" : "list") + '">' + opts.map(function (o) { return '<button class="btn choice" data-act="d_ans" data-v="' + esc(o.v) + '">' + o.html + "</button>"; }).join("") + "</div>";
  }
  function stepIdx(x, t) { x.loc.step = x.loc.step || {}; return x.loc.step[t] || 0; }
  function taskView(x) {
    var c = x.c, t = d.task, L = lang(), pz = c.pz, loc = x.loc, h = '<section class="screen det-task">' + top(x, taskTitle(c, t), T("dc_case", { n: x.team ? d.mp.code : prof.cur.no })) + taskHead(x, t);
    if (pz[t] && pz[t].steps) {
      var steps = pz[t].steps, si = Math.min(stepIdx(x, t), steps.length - 1), sv = DV.step(c, steps[si], L, T);
      if (steps.length > 1) h += '<div class="steps">' + steps.map(function (s2, i) { return '<i class="' + (i < si ? "ok" : i === si ? "on" : "") + '">' + (i < si ? "✓" : i + 1) + "</i>"; }).join("") + "</div>";
      h += '<p class="q">' + esc(sv.q) + "</p>" + sv.body + optButtons(sv.opts, sv.grid);
    } else if (t === "scene") {
      var nf = pz.scene.cells.filter(function (cl, i) { return cl.clue && loc.found[i]; }).length;
      h += '<p class="q">' + esc(T("dc_q_scene", { n: pz.scene.n })) + ' <b class="found-n">' + esc(T("dc_q_found", { a: nf, b: pz.scene.n })) + '</b></p><div class="scene-grid">' + pz.scene.cells.map(function (cl, i) {
        return '<button class="cell' + (loc.found[i] ? " found" : "") + '" data-act="d_cell" data-v="' + i + '" style="transform:rotate(' + cl.rot + "deg);opacity:" + (loc.found[i] ? 1 : cl.op.toFixed(2)) + ";font-size:" + (cl.sz * 1.6).toFixed(2) + 'em">' + cl.e + "</button>";
      }).join("") + "</div>";
    } else if (t === "cctv") {
      var logs = c.facts.cctv;
      h += '<p class="q">' + esc(T(c.gap ? "dc_q_cctv_gap" : "dc_q_cctv")) + '</p><ol class="cctv-done">' + loc.cctv.map(function (i) { return "<li>" + (c.gap ? "🪪 " : "📹 ") + esc(C.factText(c, logs[i], L, T)) + "</li>"; }).join("") + "</ol>";
      h += '<div class="cctv-grid">' + pz.cctv.order.filter(function (i) { return loc.cctv.indexOf(i) < 0; }).map(function (i) {
        var m = logs[i].min;
        return '<button class="cctv-card" data-act="d_log" data-v="' + i + '">' + G.clockSVG(Math.floor(m / 60), m % 60, 64) + "<span>" + esc(C.placeOf(c, logs[i].place, L)) + "</span><small>???</small></button>";
      }).join("") + "</div>";
    } else if (t === "talk") {
      h += '<p class="q">' + esc(T("dc_q_talk")) + '</p><div class="talk-list">' + c.sus.map(function (s, i) {
        var st = c.facts.talk.filter(function (f) { return f.s === i; });
        return '<button class="talk-row' + (loc.heard[i] ? " heard" : "") + '" data-act="d_hear" data-v="' + i + '">' + avatar(c, i, 38) + "<div><b>" + esc(C.nameOf(c, i, L)) + "</b> <small>" + esc(C.roleOf(c, i, L)) + "</small>" +
          (loc.heard[i] ? st.map(function (f) { return '<p class="stmt">' + esc(C.factText(c, f, L, T)) + "</p>"; }).join("") : '<p class="muted">🗣️ …</p>') + "</div></button>";
      }).join("") + "</div>";
    } else if (t === "cross") {
      h += '<p class="q">' + esc(T("dc_q_cross")) + '</p><p class="keylog">🔑 ' + esc(C.factText(c, c.facts.cross[0], L, T)) + "</p>";
      h += optButtons(pz.cross.opts.map(function (f, i) { return { v: i, html: esc(C.factText(c, f, L, T)) }; }));
    }
    h += "</div></section>";
    if (x.team) h += U().emojiBar("float");
    return h;
  }
  function factsHidden(x, t) { return x.team && !x.isAcc && x.tamper[t] && x.tamper[t] > Date.now(); }
  function boardModal(x) {
    var c = x.c, L = lang(), any = false;
    var h = "<h2>📋 " + esc(T("dc_board")) + "</h2>" + susStrip(x) + recordsTable(c, x) + '<div class="board-facts">';
    c.tasks.forEach(function (t) {
      if (!x.done[t]) return;
      any = true;
      h += '<div class="fact-grp"><b>' + C.taskIc(c, t) + " " + esc(taskTitle(c, t)) + "</b>";
      if (factsHidden(x, t)) h += '<p class="tampered">🎭 ' + esc(T("dm_tampered", { task: taskTitle(c, t) })) + "</p>";
      else h += "<ul>" + c.facts[t].map(function (f) { return '<li class="f-' + f.k + '">' + esc(C.factText(c, f, L, T)) + "</li>"; }).join("") + "</ul>";
      h += "</div>";
    });
    if (!any) h += '<p class="muted">' + esc(T("dc_noFacts")) + "</p>";
    return U().modalWrap(h + '</div><button class="btn primary" data-act="d_closeModal">' + esc(T("dc_close")) + "</button>", "board");
  }
  function accuseView(x) {
    var c = x.c, L = lang(), s = d.sel;
    var h = '<section class="screen det-accuse">' + top(x, T("dc_accuse"), T("dc_left2", { n: MAX_WRONG - x.wrong }));
    h += "<h3>" + esc(T("dc_who")) + '</h3><div class="pick-row">' + c.sus.map(function (su, i) {
      return '<button class="pick sus' + (s.who === i ? " on" : "") + (x.marks[i] ? " crossed" : "") + '" data-act="d_pick" data-k="who" data-v="' + i + '">' + avatar(c, i, 40) + "<span>" + esc(C.nameOf(c, i, L)) + "</span></button>";
    }).join("") + "</div>";
    h += "<h3>" + esc(T("dc_how_" + kd(c))) + '</h3><div class="pick-row">' + c.opts.weapons.map(function (w) {
      return '<button class="pick' + (s.how === w ? " on" : "") + '" data-act="d_pick" data-k="how" data-v="' + w + '">' + esc(C.weaponOf(w, L)) + "</button>";
    }).join("") + "</div>";
    h += "<h3>" + esc(T("dc_why")) + '</h3><div class="pick-row">' + c.opts.motives.map(function (m) {
      return '<button class="pick' + (s.why === m ? " on" : "") + '" data-act="d_pick" data-k="why" data-v="' + m + '">' + esc(C.motiveOf(m, L)) + "</button>";
    }).join("") + "</div>";
    h += '<div class="d-actions"><button class="btn" data-act="d_board">📋 ' + esc(T("dc_board")) + '</button><button class="btn primary" data-act="d_submit" id="dSubmit"' +
      (s.who != null && s.how != null && s.why != null ? "" : " disabled") + ">⚖️ " + esc(T("dc_accuse")) + "</button></div>";
    if (s.who == null || s.how == null || s.why == null) h += '<p class="muted small center">' + esc(T("dc_pickAll")) + "</p>";
    h += "</section>";
    if (d.modal === "confirm") h += U().modalWrap("<h2>" + esc(T("dc_sure", { name: C.inflect(C.nameOf(c, s.who, L), "against", L) })) + '</h2><div class="row gap"><button class="btn" data-act="d_closeModal">' + esc(T("dc_no")) +
      '</button><button class="btn primary" data-act="d_confirm" id="dConfirm">' + esc(T("dc_yes")) + "</button></div>");
    if (x.team) h += U().emojiBar("float");
    return h;
  }
  function revealView(x, res) {
    var c = x.c, L = lang(), k = c.killer;
    var h = '<section class="screen det-reveal"><div class="reveal-stamp ' + (res.ok ? "ok" : "bad") + '">' + esc(T(res.ok ? "dc_solvedT" : "dc_failedT")) + "</div>";
    h += '<div class="killer-card">' + avatar(c, k, 80) + "<b>" + esc(T("dc_culpritWas_" + kd(c), { name: C.nameOf(c, k, L) })) + "</b><small>" + esc(C.roleOf(c, k, L)) + "</small></div>";
    h += '<ul class="verdict"><li>' + esc(T("dc_who")) + " " + esc(T(res.ok ? "dc_ok" : "dc_bad")) + "</li>" +
      "<li>" + esc(T("dc_how_" + kd(c))) + " " + esc(T(res.how ? "dc_ok" : "dc_bad")) + " — " + esc(C.weaponOf(c.weapon, L)) + "</li>" +
      "<li>" + esc(T("dc_why")) + " " + esc(T(res.why ? "dc_ok" : "dc_bad")) + " — " + esc(C.motiveOf(c.sus[k].motive, L)) + "</li></ul>";
    if (res.pts != null) h += '<p class="pts-big">' + esc(T("dc_earned", { n: res.pts })) + "</p>";
    if (res.rankUp != null) h += '<p class="banner ok">🎖️ ' + esc(T("dc_rankUp", { rank: rankName(res.rankUp) })) + "</p>";
    if (res.accName) h += '<p class="banner">' + esc(T("dm_accWas", { name: res.accName })) + " — " + esc(T(res.ok ? "dm_teamWin" : "dm_accWin")) + "</p>";
    h += '<div class="recon file"><h3>📜 ' + esc(T("dc_recon")) + "</h3>" + C.narrative(c, L, T).map(function (s) { return "<p>" + esc(s) + "</p>"; }).join("") + "</div>";
    if (x.team) h += '<div class="d-actions">' + (d.mp.isHost ? '<button class="btn primary" data-act="d_mpAgain">🔁 ' + esc(T("dm_again")) + "</button>" : "") + '<button class="btn" data-act="d_mpLeave">🚪 ' + esc(T("dm_leave")) + "</button></div>";
    else h += '<div class="d-actions"><button class="btn" data-act="d_home">🏛️ ' + esc(T("dc_home")) + '</button><button class="btn primary" data-act="d_next" id="dNext">📁 ' + esc(T("dc_nextCase")) + "</button></div>";
    h += "</section>";
    if (x.team) h += U().emojiBar("float");
    return h;
  }
  function archiveView() {
    var L = lang();
    var h = '<section class="screen det-archive"><header class="d-top"><button class="icon-btn" data-act="d_home">←</button><div class="d-ttl"><b>🗂️ ' + esc(T("dc_archive")) + '</b><small></small></div><button class="icon-btn" data-act="menu">☰</button></header>';
    if (!prof.archive.length) h += '<p class="muted center">' + esc(T("dc_noArchive")) + "</p>";
    h += '<div class="arch-list">' + prof.archive.map(function (a, i) {
      var c; try { c = getCaseQuiet(a.seed, a.level); } catch (e) { c = null; }
      return '<button class="arch-row ' + (a.ok ? "ok" : "bad") + '" data-act="d_arch" data-v="' + i + '"><b>#' + a.n + "</b><span>" + (c ? (c.v === 2 ? { murder: "🔪", theft: "💼", kidnap: "🚐", missing: "❓" }[c.ct] + " " : "") + V.SETTINGS[c.setting].ic + " " + esc(C.nameOf(c, "v", L)) + " · " + esc(C.settingOf(c, L)) : "") +
        "</span><small>" + (a.ok ? "✔" : "✘") + " " + a.pts + " · " + esc(T("dc_level", { n: a.level })) + "</small></button>";
    }).join("") + "</div></section>";
    if (d.modal === "arch") {
      var a2 = prof.archive[d.archIdx], c2 = getCaseQuiet(a2.seed, a2.level);
      h += U().modalWrap("<h2>#" + a2.n + " · " + esc(T(a2.ok ? "dc_solvedT" : "dc_failedT")) + "</h2><p><b>" + esc(T(c2.v === 2 ? "dc_culpritWas_" + kd(c2) : "dc_killerWas", { name: C.nameOf(c2, c2.killer, L) })) + "</b></p>" +
        C.narrative(c2, L, T).map(function (s) { return "<p>" + esc(s) + "</p>"; }).join("") + '<button class="btn primary" data-act="d_closeModal">' + esc(T("dc_close")) + "</button>");
    }
    return h;
  }
  var qcache = {};
  function getCaseQuiet(seed, level) { var k = seed + "/" + level; if (!qcache[k]) qcache[k] = C.generate(seed, level); return qcache[k]; }

  /* ---------- team lobby ---------- */
  function mpView() {
    var m = d.mp, name = U().name();
    var h = '<section class="screen center det-mp"><header class="d-top"><button class="icon-btn" data-act="' + (m ? "d_mpLeave" : "d_home") + '">←</button><div class="d-ttl"><b>👥 ' + esc(T("dm_title")) + "</b><small>" + esc(T("dc_teamSub")) + '</small></div><button class="icon-btn" data-act="menu">☰</button></header>';
    if (!m) {
      h += '<label class="field"><span>' + esc(T("nameLabel")) + '</span><input id="nameIn" maxlength="16" placeholder="' + esc(T("namePh")) + '" value="' + esc(name) + '"></label>';
      h += '<button class="btn primary big" data-act="d_mpCreate"' + (name ? "" : " disabled") + ' id="dCreate">➕ ' + esc(T("dm_create")) + "</button>";
      h += '<div class="join-row"><input id="codeIn" maxlength="8" placeholder="' + esc(T("dm_code")) + '" value="' + esc(d.mpCode) + '" autocapitalize="characters"><button class="btn" data-act="d_mpJoin" id="dJoin"' + (name ? "" : " disabled") + ">" + esc(T("dm_join")) + "</button></div>";
      if (d.mpErr) h += '<p class="banner bad">' + esc(d.mpErr) + "</p>";
      return h + "</section>";
    }
    h += '<div class="room-code">' + esc(T("dm_room", { code: m.code })) + '</div><button class="btn" data-act="d_mpCopy">🔗 ' + esc(T("dm_invite")) + "</button>";
    if (m.status !== "online" || !m.lobby) h += '<p class="muted">' + esc(T("dm_conn")) + "</p>";
    h += "<h3>" + esc(T("dm_players")) + ' <small>' + m.presence.length + '</small></h3><ul class="players">' + m.presence.map(function (p) {
      return "<li>🕵️ " + esc(p.name || "?") + (m.lobby && p.uid === m.lobby.host ? " <small>(" + esc(T("dm_host")) + ")</small>" : "") + (p.uid === m.uid ? " <small>· " + esc(T("you")) + "</small>" : "") + "</li>";
    }).join("") + "</ul>";
    if (m.lobby && m.isHost) {
      h += '<label class="toggle"><input type="checkbox" data-act="d_mpAcc"' + (m.lobby.accOn ? " checked" : "") + "> 🎭 " + esc(T("dm_acc")) + "</label>";
      h += '<button class="btn primary big" data-act="d_mpStart" id="dMpStart">🔦 ' + esc(T("dm_start")) + " <small>" + esc(T("dc_level", { n: C.levelFor(prof.solved) })) + "</small></button>";
    } else if (m.lobby) h += '<p class="muted">⏳ ' + esc(T("dm_wait")) + "</p>";
    h += "</section>" + U().emojiBar("float");
    return h;
  }

  function screen() {
    if (!prof) prof = load();
    if (d.view === "mp" && !inTeam()) return mpView();
    if (d.view === "archive") return archiveView();
    var x = (d.view === "home") ? null : ctx();
    if (!x) return home();
    if (x.team && x.result) return revealView(x, teamResult(x));
    if (!x.team && prof.cur.status === "over") return d.view === "home" ? home() : revealView(x, prof.cur.result);
    if (!x.team && prof.cur.status === "brief") return brief(x);
    if (x.team && !d.loc[d.mp.lobby.seed].briefed) return brief(x);
    var h;
    if (d.view === "task" && d.task && !x.done[d.task] && x.left > 0) h = taskView(x);
    else if (d.view === "accuse" || x.left <= 0) h = accuseView(x);
    else h = hub(x);
    if (d.modal === "board") h += boardModal(x);
    if (d.modal === "accRole" && x.isAcc) h += U().modalWrap("<h2>🎭 " + esc(T("dm_accRole")) + "</h2><p>" + esc(T("dm_accInfo", { k: C.nameOf(x.c, x.c.killer, lang()) })) + '</p><button class="btn primary" data-act="d_closeModal">' + esc(T("gotIt")) + "</button>");
    return h + '<svg width="0" height="0" style="position:absolute"><defs><radialGradient id="smg"><stop offset="0" stop-color="#0d0a08" stop-opacity="0"/><stop offset="1" stop-color="#0d0a08" stop-opacity=".85"/></radialGradient></defs></svg>';
  }
  function teamResult(x) {
    var r = x.result, c = x.c, a = r.acc, lb = d.mp.lobby;
    var out = { ok: r.ok, how: r.ok && a.how === c.weapon, why: r.ok && a.why === c.sus[c.killer].motive, pts: null, rankUp: null, accName: lb.accUid ? d.mp.nameOf(lb.accUid) || "?" : null };
    var key = lb.seed;
    if (!d.seenRes[key]) {
      d.seenRes[key] = true;
      var used = c.tasks.filter(function (t) { return x.done[t]; }).length;
      var pts = x.isAcc ? (r.ok ? 0 : 150) : (r.ok ? Math.round(C.score({ level: c.level, who: true, how: out.how, why: out.why, timeFrac: Math.max(0, x.left) / (c.minutes * 60000), tasksUsed: used, tasksTotal: c.tasks.length, wrong: x.wrong, hints: x.loc.hints }) / 2) : 0);
      var before = C.rankOf(prof.points).idx;
      prof.points += pts; save();
      var after = C.rankOf(prof.points).idx;
      d.loc[key].res = { pts: pts, rankUp: after > before ? after : null };
      U().sfx(r.ok !== x.isAcc ? "reveal" : "glitch");
    }
    out.pts = d.loc[key].res.pts; out.rankUp = d.loc[key].res.rankUp;
    return out;
  }

  /* ---------- actions ---------- */
  function complete(t, viaHint) {
    var x = ctx(); if (!x || x.done[t]) return;
    if (x.team) { if (viaHint) x.loc.hints++; d.mp.push({ type: "solve", task: t }); }
    else { prof.cur.done[t] = true; if (viaHint) prof.cur.hints++; save(); }
    d.view = "hub"; d.task = null; d.input = "";
    U().sfx("unlock"); U().toast("✔ " + T("dc_taskDone"), "ok");
    U().render(); U().burstAt("dAccuse", false);
  }
  function wrong(sec) {
    var x = ctx();
    if (!x.team && sec) { prof.cur.pen += sec; save(); U().toast(T("dc_wrongTap", { n: sec }), "bad"); }
    U().sfx("bad"); d.shake = true; U().render();
  }
  function answer(v) {
    var x = ctx(), c = x.c, t = d.task;
    if (t === "cross") { var f = c.pz.cross.opts[+v]; if (f && f.s === c.crossLiar && f.slot === c.K) complete(t); else wrong(15); return; }
    var pz = c.pz[t]; if (!pz || !pz.steps) return;
    var si = stepIdx(x, t), st = pz.steps[si];
    if (!st || +v !== st.ans) { wrong(10); return; }
    if (si + 1 >= pz.steps.length) { complete(t); return; }
    x.loc.step[t] = si + 1; if (!x.team) save();
    U().sfx("pin"); U().toast("✔ " + T("dc_stepOk"), "ok"); U().render();
  }
  function finishSolo(ok, how, why) {
    var x = ctx(), c = x.c, cur = prof.cur, used = c.tasks.filter(function (t) { return cur.done[t]; }).length;
    var pts = ok ? C.score({ level: c.level, who: true, how: how, why: why, timeFrac: Math.max(0, x.left) / (c.minutes * 60000), tasksUsed: used, tasksTotal: c.tasks.length, wrong: cur.wrong, hints: cur.hints }) : 0;
    var before = C.rankOf(prof.points).idx;
    prof.points += pts;
    if (ok) prof.solved++; else prof.failed++;
    prof.tasksSum += used; prof.best = Math.max(prof.best, pts);
    prof.archive.unshift({ n: cur.no, seed: cur.seed, level: cur.level, ok: ok, pts: pts, t: Date.now() });
    if (prof.archive.length > 100) prof.archive.length = 100;
    prof.fps.push(c.fp); if (prof.fps.length > 3000) prof.fps.splice(0, prof.fps.length - 3000);
    prof.caseNo++;
    var after = C.rankOf(prof.points).idx;
    cur.status = "over"; cur.result = { ok: ok, how: how, why: why, pts: pts, rankUp: after > before ? after : null };
    save();
    d.view = "reveal"; d.modal = null;
    U().sfx(ok ? "reveal" : "glitch"); U().effect(ok ? "flash-ok" : "glitch-screen");
  }
  function accuse() {
    var x = ctx(), c = x.c, s = d.sel;
    d.modal = null;
    if (x.team) { d.mp.push({ type: "accuse", who: s.who, how: s.how, why: s.why }); d.sel = {}; U().render(); return; }
    if (s.who !== c.killer) {
      prof.cur.wrong++; prof.cur.marks[s.who] = true;
      if (prof.cur.wrong >= MAX_WRONG) { finishSolo(false, false, false); U().render(); return; }
      save(); U().sfx("bad"); U().effect("glitch-screen");
      U().toast(T("dc_wrongWho", { name: C.nameOf(c, s.who, lang()) }), "bad");
      d.sel = {}; d.view = x.left > 0 ? "hub" : "accuse"; U().render(); return;
    }
    finishSolo(true, s.how === c.weapon, s.why === c.sus[c.killer].motive);
    d.sel = {}; U().render();
  }
  function mpConnect(code) {
    var name = U().name(); if (!name) { d.mpErr = ""; U().render(); return; }
    d.mpErr = "";
    var m = new N.Session({ name: name, code: code, cb: {
      change: function () { if (U().ui.screen === "det") U().render(); },
      started: function () { d.view = "hub"; d.task = null; d.sel = {}; d.modal = null; },
      joined: function (p) { U().toast(T("dm_joined", { name: p.name }), "ok"); },
      emoji: function (p) { U().showEmoji(p, p.uid === m.uid); },
      event: function (e) {
        var c = m.lobby && m.lobby.started ? getCase(m.lobby.seed, m.lobby.level) : null;
        if (e.type === "solve" && c) { U().toast(C.taskIc(c, e.task) + " " + T("dm_solvedBy", { name: e.name, task: taskTitle(c, e.task) }), "ok"); U().sfx("pin"); if (d.task === e.task) { d.view = "hub"; d.task = null; } }
        else if (e.type === "tamper" && c) { U().toast("🎭 " + T("dm_tampered", { task: taskTitle(c, e.task) }), "bad"); U().sfx("glitch"); }
        else if (e.type === "accuse" && c && e.who !== c.killer) { U().toast(T("dm_wrongBy", { name: e.name }), "bad"); U().sfx("bad"); }
      }
    } });
    d.mp = m; d.view = "mp";
    try { history.replaceState(null, "", location.pathname + "?room=" + m.code); } catch (e) { /* ignore */ }
    U().render();
    m.connect().then(function () { U().render(); }, function () { d.mpErr = T("dm_err"); d.mp = null; U().render(); });
  }
  function mpLeave() {
    if (d.mp) d.mp.leave(); d.mp = null; d.view = "home"; d.modal = null;
    try { history.replaceState(null, "", location.pathname); } catch (e) { /* ignore */ }
  }
  function copyLink() {
    var url = d.mp.shareUrl();
    var ok = function () { U().toast(T("dm_copied"), "ok"); }, bad = function () { window.prompt(T("dm_copyFail"), url); };
    if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) { navigator.share({ title: T("appName"), text: T("dc_teamSub"), url: url }).catch(function () {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, bad); else bad();
  }

  function click(act, el) {
    if (!prof) prof = load();
    var v = el.getAttribute("data-v"), x;
    switch (act) {
      case "d_home": if (inTeam()) { d.view = "hub"; d.task = null; } else d.view = "home"; d.modal = null; break;
      case "d_hub": if (d.view === "task" || d.view === "accuse") d.view = "hub"; else if (!inTeam()) d.view = "home"; d.task = null; d.modal = null; d.input = ""; break;
      case "d_open":
        if (!prof.cur || prof.cur.status === "over") newCur();
        d.view = prof.cur.status === "play" ? "hub" : "brief"; break;
      case "d_start":
        if (inTeam()) { d.loc[d.mp.lobby.seed].briefed = true; d.view = "hub"; if (ctx().isAcc && !d.accSeen[d.mp.lobby.seed]) { d.accSeen[d.mp.lobby.seed] = true; d.modal = "accRole"; } }
        else { prof.cur.status = "play"; save(); d.view = "hub"; }
        U().sfx("door"); break;
      case "d_task": d.view = "task"; d.task = v; d.input = ""; break;
      case "d_board": d.modal = "board"; break;
      case "d_closeModal": d.modal = null; break;
      case "d_accuse": d.view = "accuse"; break;
      case "d_mark": {
        x = ctx(); var si = +v;
        if (x.team) d.mp.push({ type: "mark", s: si, on: !x.marks[si] });
        else { if (prof.cur.marks[si]) delete prof.cur.marks[si]; else prof.cur.marks[si] = true; save(); }
        break;
      }
      case "d_pick": d.sel[el.getAttribute("data-k")] = +v; break;
      case "d_submit": if (d.sel.who != null && d.sel.how != null && d.sel.why != null) d.modal = "confirm"; break;
      case "d_confirm": accuse(); return;
      case "d_hint": x = ctx(); if (hintsLeft(x) > 0 && d.task) { complete(d.task, true); return; } U().toast(T("dc_noHint"), "bad"); break;
      case "d_ans": answer(v); return;
      case "d_cell": {
        x = ctx(); var cell = x.c.pz.scene.cells[+v];
        if (x.loc.found[v]) return;
        if (!cell.clue) { wrong(10); return; }
        x.loc.found[v] = 1; if (!x.team) save(); U().sfx("pin");
        var all = x.c.pz.scene.cells.every(function (cl, i) { return !cl.clue || x.loc.found[i]; });
        if (all) { complete("scene"); return; }
        break;
      }
      case "d_log": {
        x = ctx(); var li = +v, next = x.loc.cctv.length;
        if (li === next) { x.loc.cctv.push(li); if (!x.team) save(); U().sfx("pin"); if (x.loc.cctv.length === x.c.facts.cctv.length) { complete("cctv"); return; } }
        else { wrong(5); return; }
        break;
      }
      case "d_hear": {
        x = ctx(); x.loc.heard[v] = 1; if (!x.team) save(); U().sfx("knock");
        if (x.c.sus.every(function (s, i) { return x.loc.heard[i]; })) { U().render(); setTimeout(function () { var y = ctx(); if (y && !y.done.talk && d.task === "talk") complete("talk"); }, 900); return; }
        break;
      }
      case "d_next": newCur(); d.view = "brief"; break;
      case "d_archive": d.view = "archive"; d.modal = null; break;
      case "d_arch": d.archIdx = +v; d.modal = "arch"; break;
      case "d_team": d.view = "mp"; d.mpErr = ""; break;
      case "d_mpCreate": mpConnect(N.newCode()); return;
      case "d_mpJoin": { var ci = document.getElementById("codeIn"); d.mpCode = N.cleanCode(ci ? ci.value : d.mpCode); if (d.mpCode) mpConnect(d.mpCode); return; }
      case "d_mpLeave": mpLeave(); U().ui.modal = null; break;
      case "d_mpCopy": copyLink(); return;
      case "d_mpAcc": d.mp.setAcc(el.checked); return;
      case "d_mpStart": d.mp.start(C.levelFor(prof.solved)); break;
      case "d_mpAgain": d.mp.again(); d.view = "mp"; break;
      case "d_tamper": {
        x = ctx(); if (!x.isAcc || d.loc[d.mp.lobby.seed].tampered) return;
        d.loc[d.mp.lobby.seed].tampered = true; d.mp.push({ type: "tamper", task: v, until: Date.now() + 60000 }); U().toast("🎭 " + T("dm_tamperDone"), "ok"); break;
      }
    }
    U().render();
  }
  function after() {
    if (d.shake) { var cEl = document.getElementById("pzcard"); if (cEl) cEl.classList.add("shake"); d.shake = false; }
    var ni = document.getElementById("nameIn"), b1 = document.getElementById("dCreate"), b2 = document.getElementById("dJoin");
    if (ni && (b1 || b2)) { var on = !!ni.value.trim(); if (b1) b1.disabled = !on; if (b2) b2.disabled = !on; }
  }
  function input(e) {
    if (e.target.id === "nameIn") after();
    if (e.target.id === "codeIn") d.mpCode = N.cleanCode(e.target.value);
  }
  function key() { /* no keyboard-driven tasks in v2 */ }

  // timer: solo clock runs only while a case is open on screen; team clock is shared (host start time)
  var lastTick = Date.now();
  setInterval(function () {
    var now = Date.now(), dt = now - lastTick; lastTick = now;
    if (!prof || U().ui.screen !== "det" || document.hidden) return;
    var x = null;
    try { x = (d.view === "home" || d.view === "archive" || (d.view === "mp" && !inTeam())) ? null : ctx(); } catch (e) { x = null; }
    if (!x || x.result) return;
    if (!x.team) { if (prof.cur.status !== "play") return; var was = x.left; prof.cur.elapsed += Math.min(dt, 2000); x = ctx(); if (Math.floor(prof.cur.elapsed / 5000) !== Math.floor((prof.cur.elapsed - dt) / 5000)) save(); if (was > 0 && x.left <= 0) { save(); U().toast("⏰ " + T("dc_timeUp"), "bad"); U().sfx("glitch"); d.view = "accuse"; d.modal = null; U().render(); return; } }
    var el = document.getElementById("dtimer");
    if (el) { el.textContent = timerText(x); el.className = "d-timer" + (x.left < 60000 ? " low" : ""); }
    if (x.team && factsTamperChange(x)) U().render();
  }, 1000);
  var lastTamper = "";
  function factsTamperChange(x) { var s = Object.keys(x.tamper).filter(function (t) { return x.tamper[t] > Date.now(); }).join(","); if (s !== lastTamper) { lastTamper = s; return d.modal === "board"; } return false; }

  window.MindDet = {
    screen: screen, click: click, after: after, input: input, key: key,
    open: function () { if (!prof) prof = load(); if (!inTeam()) { d.view = "home"; d.modal = null; } },
    close: function () { d.modal = null; },
    openRoom: function (code) { if (!prof) prof = load(); d.mpCode = code; d.view = "mp"; if (U().name()) mpConnect(code); },
    inRoom: function () { return !!d.mp; },
    emoji: function (e) { if (d.mp) d.mp.emoji(e); },
    titleLine: function () { if (!prof) prof = load(); var r = C.rankOf(prof.points); return prof.solved + prof.failed ? " · " + rankName(r.idx) + " " + "★".repeat(Math.min(r.stars, 5)) + " · " + prof.points : ""; },
    _d: d, _prof: function () { return prof; }
  };
})();
