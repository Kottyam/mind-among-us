/* ഉള്ളിലെ ശത്രു — UI layer (DOM). Game rules live in logic.js; multiplayer transport in net.js; atmosphere in fx.js. */
(function () {
  "use strict";
  var I = window.MindI18n, P = window.MindPuzzles, L = window.MindLogic, N = window.MindNet, FX = window.MindFX;
  var app = document.getElementById("app");
  var LS = { lang: "mau_lang", name: "mau_name", sound: "mau_sound", save: "mau_save_v4", best: "mau_best_v4" };
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

  var lang = lsGet(LS.lang);
  var soundOn = lsGet(LS.sound) !== "0";
  var st = L.deserialize(lsGet(LS.save) || "");
  if (st && st.status === "ended") st = null;
  var mp = null;                    // multiplayer session (MindNet.Session) or null for solo
  var ui = { screen: lang ? "title" : "lang", modal: null, sel: null, input: "", tiles: [], memDone: {}, memReplay: {},
    ev: null, confirm: null, flash: null, marks: {}, seenSeq: 0, roleShown: false, mpCode: N.roomFromUrl() || "", mpErr: "", emoOpen: false };

  function G() { return mp ? mp.myGame() : st; }
  function ME() { return mp ? mp.uid : "me"; }
  function T(key, vars) { return I.t(lang || "en", key, vars); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function nameOf(id) {
    var g = G(); if (!g) return "";
    if (id === ME()) return T("you");
    return L.seatName(g, id, lang) || (mp ? mp.nameOf(id) : "");
  }
  function seatOfUid(u) { var g = G(); var s = g && L.humanSeat(g, u); return s; }
  function fmtClock(ms) { ms = Math.max(0, ms); var s = Math.ceil(ms / 1000), m = Math.floor(s / 60); s = s % 60; return m + ":" + (s < 10 ? "0" : "") + s; }
  function save() { if (mp) return; if (st && st.status !== "ended") lsSet(LS.save, L.serialize(st)); else lsSet(LS.save, null); }
  function getBest() { try { return JSON.parse(lsGet(LS.best) || "null") || { depth: 0, score: 0 }; } catch (e) { return { depth: 0, score: 0 }; } }
  function recordBest(g) {
    var b = getBest(), d = g.depth + 1, isNew = g.score > b.score || d > b.depth;
    if (isNew) lsSet(LS.best, JSON.stringify({ depth: Math.max(b.depth, d), score: Math.max(b.score, g.score) }));
    return g.score > b.score;
  }
  function roomTitle(g) { return g.depth < L.STORY_ROOMS ? T("ch" + g.depth) : T("th" + ((g.depth - L.STORY_ROOMS) % 12)) + " · " + T("roomN", { n: g.depth + 1 }); }

  /* ---------- sound ---------- */
  var audioCtx = null;
  function tone(freq, dur, type, vol, delay) {
    if (!soundOn) return;
    try {
      if (!audioCtx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; audioCtx = new AC(); }
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t0 = audioCtx.currentTime + (delay || 0), o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type || "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.04, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(audioCtx.destination); o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) { /* ignore */ }
  }
  function sfx(k) {
    if (k === "tap") tone(620, 0.045, "triangle", 0.025);
    else if (k === "pin") { tone(520, 0.08, "triangle", 0.045); tone(780, 0.14, "sine", 0.04, 0.06); }
    else if (k === "unlock") { tone(392, 0.14, "sine", 0.05); tone(523, 0.16, "sine", 0.05, 0.1); tone(659, 0.28, "sine", 0.05, 0.2); }
    else if (k === "bad") { tone(155, 0.26, "sawtooth", 0.035); tone(120, 0.3, "square", 0.02, 0.08); }
    else if (k === "help") { tone(440, 0.12, "sine", 0.035); tone(554, 0.15, "sine", 0.03, 0.08); }
    else if (k === "door") { tone(90, 0.5, "sawtooth", 0.03); tone(60, 0.7, "sine", 0.05, 0.2); }
    else if (k === "knock") tone(180, 0.09, "square", 0.05);
    else if (k === "reveal") { tone(330, 0.2, "sine", 0.04); tone(494, 0.3, "sine", 0.04, 0.15); tone(740, 0.45, "triangle", 0.03, 0.3); }
    else if (k === "glitch") { for (var i = 0; i < 6; i++) tone(100 + Math.random() * 900, 0.06, "square", 0.025, i * 0.07); }
  }

  /* ---------- visuals ---------- */
  var COLOUR_HEX = { red: "#d0503c", blue: "#4a7fd0", green: "#4fae62", yellow: "#e0c040" };
  function avatarSVG(b, size) {
    size = size || 40;
    var a = b.attrs || { glasses: "no", colour: "" }, skin = "#d9a77c", shirt = COLOUR_HEX[a.colour] || "#888";
    var hairStyles = ['<path d="M15 21c2-12 22-12 24 0c-5-4-19-4-24 0z" fill="#2a1a12"/>',
      '<path d="M14 24c0-14 26-14 26 0v6c-2-8-4-10-13-10s-11 2-13 10z" fill="#3a2418"/>',
      '<path d="M16 19c4-8 18-8 22 0l-2 3c-5-3-13-3-18 0z" fill="#1d1410"/>',
      '<path d="M13 26c0-16 28-16 28 0c0 6-2 12-2 12V24c-4-5-20-5-24 0v14s-2-6-2-12z" fill="#2c1b14"/>'];
    var glasses = a.glasses === "yes" ? '<g fill="none" stroke="#111" stroke-width="1.6"><circle cx="22" cy="27" r="3.6"/><circle cx="32" cy="27" r="3.6"/><line x1="25.6" y1="27" x2="28.4" y2="27"/></g>' : "";
    return '<svg class="ava" width="' + size + '" height="' + size + '" viewBox="0 0 54 54" aria-hidden="true">' +
      '<circle cx="27" cy="27" r="27" fill="' + b.color + '"/>' +
      '<path d="M10 54c2-11 9-15 17-15s15 4 17 15z" fill="' + shirt + '"/>' +
      '<circle cx="27" cy="26" r="11" fill="' + skin + '"/>' + hairStyles[(b.nameIdx != null ? b.nameIdx : (b.id || "x").charCodeAt(1)) % 4] +
      '<circle cx="22" cy="27" r="1.3" fill="#1a1010"/><circle cx="32" cy="27" r="1.3" fill="#1a1010"/>' + glasses +
      '<path d="M23.5 32c2 1.4 5 1.4 7 0" fill="none" stroke="#7a3a2a" stroke-width="1.3" stroke-linecap="round"/></svg>';
  }
  function dialSVG(solved, total) {
    var ticks = "";
    for (var i = 0; i < 24; i++) {
      var a = i * 15 * Math.PI / 180, r1 = i % 2 ? 40 : 36;
      ticks += '<line x1="' + (50 + r1 * Math.sin(a)).toFixed(1) + '" y1="' + (50 - r1 * Math.cos(a)).toFixed(1) + '" x2="' + (50 + 44 * Math.sin(a)).toFixed(1) + '" y2="' + (50 - 44 * Math.cos(a)).toFixed(1) + '"/>';
    }
    var lights = "";
    for (var k = 0; k < total; k++) {
      var b = (k / total) * 2 * Math.PI;
      lights += '<circle class="dl' + (k < solved ? " on" : "") + '" cx="' + (50 + 24 * Math.sin(b)).toFixed(1) + '" cy="' + (50 - 24 * Math.cos(b)).toFixed(1) + '" r="3.4"/>';
    }
    var rot = solved * (360 / Math.max(total, 1)) + (solved ? 17 : 0);
    return '<svg class="dial" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" class="dial-rim"/>' +
      '<g class="dial-rot" style="transform:rotate(' + rot + 'deg)"><g class="dial-ticks">' + ticks + '</g><polygon points="50,8 46,16 54,16" class="dial-ptr"/></g>' +
      '<circle cx="50" cy="50" r="30" class="dial-face"/>' + lights + '<circle cx="50" cy="50" r="9" class="dial-hub"/></svg>';
  }
  function printSVG(params, size, cls) {
    size = size || 90;
    var s = '<svg class="fprint ' + (cls || "") + '" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true">';
    params.forEach(function (p, i) {
      var r = 10 + i * 6.5, gap = 46, mid = p * 45, a0 = (mid + gap / 2) * Math.PI / 180, a1 = (mid - gap / 2 + 360) * Math.PI / 180;
      var x0 = 50 + r * Math.sin(a0), y0 = 50 - r * Math.cos(a0) * 1.15, x1 = 50 + r * Math.sin(a1), y1 = 50 - r * Math.cos(a1) * 1.15;
      s += '<path d="M' + x0.toFixed(1) + " " + y0.toFixed(1) + " A " + r + " " + (r * 1.15).toFixed(1) + " 0 1 1 " + x1.toFixed(1) + " " + y1.toFixed(1) + '"/>';
    });
    return s + "</svg>";
  }
  function stripSVG(ev, k) {
    var y0 = ev.ys[2 * k], y1 = ev.ys[2 * k + 1], y2 = ev.ys[2 * k + 2];
    return '<svg viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true"><rect width="40" height="100" class="strip-bg"/>' +
      '<polyline points="0,' + y0 + " 20," + y1 + " 40," + y2 + '" class="strip-line"/></svg>';
  }
  var XMARK = '<svg class="xmark" viewBox="0 0 100 100" aria-hidden="true"><path d="M15 15 L85 85"/><path d="M85 15 L15 85"/></svg>';

  /* ---------- door transition ---------- */
  var door = document.getElementById("door");
  function playDoor(text, mid, done) {
    sfx("door");
    if (reduced) { mid(); if (done) done(); return; }
    door.querySelector(".door-txt").textContent = text || "";
    door.className = "show closing";
    setTimeout(function () {
      mid();
      door.className = "show opening";
      setTimeout(function () { door.className = ""; if (done) done(); }, 650);
    }, 520);
  }
  function setLang(code) {
    lang = code; lsSet(LS.lang, code);
    document.documentElement.lang = code;
    var meta = I.LANGS.filter(function (x) { return x.code === code; })[0];
    document.documentElement.style.setProperty("--font", meta ? meta.font : "system-ui");
    document.title = T("appName");
    if (st && !mp) { L.setLanguage(st, code); save(); }
    ui.input = ""; ui.tiles = [];
  }
  if (lang) setLang(lang);
  function modalWrap(inner, cls) { return '<div class="modal-back" data-act="backdrop"><div class="modal ' + (cls || "") + '" role="dialog">' + inner + "</div></div>"; }

  /* ---------- title / menus ---------- */
  function langPicker() {
    return '<section class="screen center lang-screen"><div class="logo-eye" aria-hidden="true">👁️</div>' +
      '<h1 class="title glitch-soft" data-text="The Mind Among Us">The Mind Among Us</h1>' +
      '<p class="muted">Choose your language · ഭാഷ തിരഞ്ഞെടുക്കൂ</p><div class="lang-list">' +
      I.LANGS.map(function (l) { return '<button class="btn lang-btn" data-act="pickLang" data-v="' + l.code + '" style="font-family:' + l.font.replace(/"/g, "'") + '"><b>' + l.native + "</b><small>" + l.name + "</small></button>"; }).join("") +
      "</div></section>";
  }
  function titleScreen() {
    var name = lsGet(LS.name) || "", best = getBest();
    return '<section class="screen center title-screen"><div class="logo-eye flicker-slow" aria-hidden="true">👁️</div>' +
      '<h1 class="title glitch-soft" data-text="' + esc(T("appName")) + '">' + esc(T("appName")) + "</h1>" +
      '<p class="sub">' + esc(T("appSub")) + "</p>" +
      '<label class="field"><span>' + esc(T("nameLabel")) + '</span><input id="nameIn" maxlength="16" placeholder="' + esc(T("namePh")) + '" value="' + esc(name) + '"></label>' +
      '<div class="modes">' +
      '<button class="mode-card escape' + (ui.escOpen ? " open" : "") + '" data-act="escape"><span class="mc-ic">🚪</span><b>' + esc(T("modeEscape")) + "</b><small>" + esc(T("modeEscapeSub")) + "</small></button>" +
      (ui.escOpen ? '<div class="esc-sub">' +
        (st ? '<button class="btn primary big" data-act="continue">▶ ' + esc(T("continueGame")) + " <small>" + esc(roomTitle(st)) + " · ❤️" + st.hearts + "</small></button>" : "") +
        '<button class="btn ' + (st ? "" : "primary ") + 'big" data-act="newGame" data-v="story">🔦 ' + esc(T("modeStory")) + "</button>" +
        '<button class="btn big" data-act="newGame" data-v="endless">♾️ ' + esc(T("modeEndless")) + " <small>" + esc(T("modeEndlessSub")) + "</small></button>" +
        '<button class="btn big mp-btn" data-act="mpHome">👥 ' + esc(T("mpTitle")) + " <small>" + esc(T("mpSub")) + "</small></button></div>" : "") +
      '<button class="mode-card reason" data-act="reason"><span class="mc-ic">🧩</span><b>' + esc(T("modeReason")) + "</b><small>" + esc(T("modeReasonSub")) + reasonLine() + "</small></button></div>" +
      (best.score ? '<p class="best-line">🏆 ' + esc(T("best")) + ": " + esc(T("depth")) + " " + best.depth + " · " + best.score + " " + esc(T("score")) + "</p>" : "") +
      '<div class="row gap"><button class="btn ghost" data-act="rules">❔ ' + esc(T("howTo")) + '</button><button class="btn ghost" data-act="menu">🌐 ' + esc(T("language")) + "</button></div>" +
      "</section>";
  }
  function reasonLine() {
    try { var p = JSON.parse(lsGet("mau_reason_v1") || "null"); return p && p.v === 1 && p.solved ? " · " + T("r_level", { n: p.level }) + (p.days.streak ? " · 🔥" + p.days.streak : "") : ""; } catch (e) { return ""; }
  }
  function rulesModal() {
    return modalWrap('<h2>' + esc(T("howTo")) + '</h2><p class="story">' + esc(T("introStory")) + '</p><ol class="rules">' +
      [1, 2, 3, 4, 5].map(function (i) { return "<li>" + esc(T("rule" + i)) + "</li>"; }).join("") +
      "<li>" + esc(T("endlessIntro")) + "</li><li>" + esc(T("pickSub")) + "</li>" +
      '</ol><button class="btn primary" data-act="closeModal">' + esc(T("gotIt")) + "</button>");
  }
  function menuModal() {
    return modalWrap('<h2>' + esc(T("menu")) + '</h2><div class="menu-sec"><b>' + esc(T("language")) + '</b><div class="lang-row">' +
      I.LANGS.map(function (l) { return '<button class="chip' + (l.code === lang ? " active" : "") + '" data-act="pickLang" data-v="' + l.code + '">' + l.native + "</button>"; }).join("") +
      '</div></div><div class="menu-sec"><b>' + esc(T("sound")) + '</b><button class="chip" data-act="sound">' + (soundOn ? "🔊 " + esc(T("on")) : "🔇 " + esc(T("off"))) + "</button></div>" +
      '<button class="btn ghost" data-act="rules">❔ ' + esc(T("howTo")) + "</button>" +
      (ui.screen === "game" && !mp && st && st.status !== "ended" ? '<button class="btn ghost" data-act="endRun">🏁 ' + esc(T("endRun")) + "</button>" : "") +
      (mp ? '<button class="btn ghost" data-act="mpLeave">🚪 ' + esc(T("mpLeave")) + "</button>" : "") +
      (ui.screen === "game" && !mp ? '<button class="btn ghost" data-act="toTitle">🏠 ' + esc(T("mainMenu")) + "</button>" : "") +
      '<button class="btn" data-act="closeModal">' + esc(T("close")) + "</button>");
  }

  /* ---------- multiplayer: home + lobby ---------- */
  function mpHome() {
    var name = lsGet(LS.name) || "";
    return '<section class="screen center mp-home"><div class="logo-eye" aria-hidden="true">👥</div><h1 class="title">' + esc(T("mpTitle")) + '</h1><p class="sub">' + esc(T("mpSub")) + "</p>" +
      '<label class="field"><span>' + esc(T("nameLabel")) + '</span><input id="nameIn" maxlength="16" placeholder="' + esc(T("namePh")) + '" value="' + esc(name) + '"></label>' +
      (ui.mpErr ? '<p class="err">' + esc(ui.mpErr) + "</p>" : "") +
      '<button class="btn primary big" data-act="mpCreate">✨ ' + esc(T("mpCreate")) + "</button>" +
      '<div class="join-row"><input id="codeIn" maxlength="8" autocapitalize="characters" placeholder="' + esc(T("mpCodePh")) + '" value="' + esc(ui.mpCode) + '"><button class="btn" data-act="mpJoin">' + esc(T("mpJoin")) + " →</button></div>" +
      '<button class="btn ghost" data-act="toTitle">← ' + esc(T("mainMenu")) + "</button></section>";
  }
  function lobbyScreen() {
    var lb = mp.lobby, on = mp.online(), host = mp.isHost, s = lb ? lb.settings : { mode: "story", humanMind: false, teams: false };
    var conn = mp.status !== "online" ? '<p class="muted">⏳ ' + esc(T(mp.status === "offline" ? "mpOffline" : "mpConnecting")) + "</p>" : (!lb ? '<p class="muted">⏳ ' + esc(T("mpNoHost")) + "</p>" : "");
    var players = on.map(function (p) {
      var team = s.teams ? (lb.teamOf[p.uid] || "A") : "";
      return '<li class="pl"><span class="dot-on"></span><b>' + esc(p.name || "?") + "</b>" + (p.uid === mp.uid ? ' <small class="muted">(' + esc(T("mpYou")) + ")</small>" : "") +
        (lb && lb.host === p.uid ? ' <span class="tag">👑 ' + esc(T("mpHost")) + "</span>" : "") + (team ? ' <span class="tag team-' + team + '">' + esc(T("mpTeam" + team)) + "</span>" : "") +
        (host && p.uid !== mp.uid ? '<button class="chip sm kick" data-act="mpKick" data-id="' + esc(p.uid) + '">✕ ' + esc(T("mpKick")) + "</button>" : "") + "</li>";
    }).join("");
    var tog = function (k, label, dis) { return '<label class="tog"><input type="checkbox" data-act="mpSet" data-k="' + k + '"' + (s[k] ? " checked" : "") + (!host || dis ? " disabled" : "") + "><span>" + esc(label) + "</span></label>"; };
    return '<section class="screen lobby-screen"><header class="hud"><div class="hud-l"><b>' + esc(T("mpLobby")) + "</b><small>" + esc(T("mpRoom", { c: mp.code })) + '</small></div><button class="icon-btn" data-act="menu" aria-label="menu">☰</button></header>' + conn +
      '<div class="share-card"><b>' + esc(T("mpShare")) + '</b><div class="share-url" id="shareUrl">' + esc(mp.shareUrl()) + '</div><div class="row gap"><button class="btn primary sm" data-act="mpCopy">📋 ' + esc(T("mpCopy")) + '</button><span class="code-big">' + esc(mp.code) + "</span></div></div>" +
      "<h3>" + esc(T("mpPlayers")) + " · " + on.length + '</h3><ul class="pl-list">' + players + '</ul><p class="muted small">🤖 ' + esc(T("mpBots")) + "</p>" +
      "<h3>" + esc(T("mpSettings")) + '</h3><div class="settings"><div class="seg">' +
      '<button class="chip' + (s.mode === "story" ? " active" : "") + '" data-act="mpMode" data-v="story"' + (host ? "" : " disabled") + ">🔦 " + esc(T("modeStory")) + "</button>" +
      '<button class="chip' + (s.mode === "endless" ? " active" : "") + '" data-act="mpMode" data-v="endless"' + (host ? "" : " disabled") + ">♾️ " + esc(T("modeEndless")) + "</button></div>" +
      tog("humanMind", T("mpHumanMind") + " (3+)", s.teams || s.mode === "endless") + tog("teams", T("mpTeams")) + "</div>" +
      (s.teams ? '<button class="btn ghost" data-act="mpTeam">🔀 ' + esc(T("mpSwitchTeam")) + "</button>" : "") +
      (host ? '<button class="btn primary big pulse" data-act="mpStart"' + (lb ? "" : " disabled") + ">▶ " + esc(T("mpStart")) + "</button>" : '<p class="muted center-t">⏳ ' + esc(T("mpWaiting")) + "</p>") +
      '<button class="btn ghost" data-act="mpLeave">🚪 ' + esc(T("mpLeave")) + "</button></section>";
  }
  function roleModal() {
    var g = G(), mind = L.isMind(g, ME());
    return modalWrap('<div class="role ' + (mind ? "role-mind" : "role-det") + '"><div class="role-ic">' + (mind ? "🧠" : "🕵️") + "</div><h2>" + esc(T(mind ? "mpYouAreMind" : "mpYouAreTeam")) + "</h2><p>" + esc(T(mind ? "mpMindBody" : "mpTeamBody")) + "</p>" +
      '<button class="btn primary" data-act="closeRole">' + esc(T("gotIt")) + "</button></div>", "role-modal");
  }
  function boardModal() {
    var g = G(), rows = L.leaderboard(g).map(function (r, i) {
      return '<li class="' + (r.uid === ME() ? "me" : "") + '"><span class="rk">' + (i + 1) + "</span><b>" + esc(r.name) + '</b><span class="muted small">🔓' + r.cracks + (r.steals ? " · ⚡" + r.steals : "") + '</span><span class="sc">' + r.score + "</span></li>";
    }).join("");
    var race = "";
    if (mp && mp.lobby && mp.lobby.settings.teams) {
      race = '<div class="race">' + ["A", "B"].map(function (t) { var x = mp.games[t]; return '<div class="race-t team-' + t + '"><b>' + esc(T("mpTeam" + t)) + "</b><span>" + esc(T("depth")) + " " + (x ? x.depth + 1 : 0) + "</span><span>" + (x ? x.score : 0) + " " + esc(T("score")) + "</span></div>"; }).join("") + "</div>";
    }
    return modalWrap("<h2>🏆 " + esc(T("mpLeaderboard")) + "</h2>" + race + '<ol class="board">' + rows + '</ol><button class="btn" data-act="closeModal">' + esc(T("close")) + "</button>");
  }

  /* ---------- map & HUD ---------- */
  var CH_ICON = ["🗄️", "🖥️", "🧪", "📹", "💼", "🔐"];
  function miniMap(g) {
    if (g.depth >= L.STORY_ROOMS) return '<div class="depth-bar"><span>' + esc(T("depth")) + " <b>" + (g.depth + 1) + "</b></span><span>d" + (g.room ? g.room.d : L.roomD(g)) + "</span></div>";
    var s = '<div class="minimap">';
    for (var i = 0; i < 6; i++) {
      var c = i < g.depth ? "done" : i === g.depth ? "cur" : "";
      s += '<span class="mm ' + c + '" title="' + esc(T("ch" + i)) + '">' + (i < g.depth ? "✓" : i + 1) + "</span>" + (i < 5 ? '<i class="mm-line ' + (i < g.depth ? "done" : "") + '"></i>' : "");
    }
    return s + "</div>";
  }
  function mapScreen() {
    var g = G(), nodes = "";
    for (var i = 0; i < 6; i++) {
      var cls = i < g.depth ? "done" : i === g.depth ? "cur" : "locked";
      nodes += '<div class="node ' + cls + '" style="--i:' + i + '"><div class="node-dot">' + (i < g.depth ? "✓" : CH_ICON[i]) + '</div><div class="node-txt"><b>' + esc(T("ch" + i)) + "</b><small>" +
        esc(i < g.depth ? T("cracked") : i === g.depth ? T("chamberOf", { n: i + 1 }) : T("locked")) + "</small></div></div>";
    }
    nodes += '<div class="node locked endless-node" style="--i:6"><div class="node-dot">♾️</div><div class="node-txt"><b>' + esc(T("modeEndless")) + "</b><small>" + esc(T("modeEndlessSub")) + "</small></div></div>";
    var ev = L.revealedFacts(g).length;
    return '<section class="screen map-screen">' + hudTop(g, false) + '<h2 class="sec-title">' + esc(T("mapTitle")) + '</h2><div class="path">' + nodes + "</div>" +
      '<div class="story-card"><div class="story-icon">' + CH_ICON[Math.min(g.depth, 5)] + '</div><p>' + esc(T("chs" + Math.min(g.depth, 5))) + "</p></div>" +
      '<button class="btn primary big pulse" data-act="enter">🚪 ' + esc(T("enter")) + "</button>" +
      (!g.noCase ? '<button class="btn ghost" data-act="suspects">🔍 ' + esc(T("suspects")) + (ev ? ' <span class="badge">' + ev + "</span>" : "") + "</button>" : "") + "</section>";
  }
  function heartsHTML(g) { var h = ""; for (var i = 0; i < Math.max(g.hearts, 0); i++) h += "❤️"; return '<span class="hearts" id="hearts" title="' + esc(T("hearts")) + '">' + (h || "🖤") + "</span>"; }
  function modsHTML(g) {
    var grp = {};
    g.mods.forEach(function (m) { var x = grp[m.id] || (grp[m.id] = { n: 0, left: m.left }); x.n++; x.left = Math.max(x.left, m.left); });
    var out = Object.keys(grp).map(function (id) {
      var x = grp[id], M = L.MODS[id];
      return '<span class="mod' + (M.boon ? "" : " curse") + '" title="' + esc(T("m_" + id) + " — " + T("md_" + id)) + '">' + M.icon + (x.n > 1 ? "<sub>×" + x.n + "</sub>" : "") + (x.left > 0 ? "<sup>" + x.left + "</sup>" : "") + "</span>";
    });
    if (g.tokens.skip) out.push('<span class="mod tok" title="' + esc(T("m_skip")) + '">⏭️<sub>' + g.tokens.skip + "</sub></span>");
    if (g.tokens.oracle) out.push('<span class="mod tok" title="' + esc(T("m_oracle")) + '">🔮<sub>' + g.tokens.oracle + "</sub></span>");
    var mult = L.multiplier(g);
    if (mult > 1) out.push('<span class="mod mult">×' + (Math.round(mult * 10) / 10) + "</span>");
    return out.join("");
  }
  function hudTop(g, inRoom) {
    var fuses = "";
    if (inRoom && g.room) for (var i = 0; i < g.room.maxFuses; i++) fuses += '<span class="fuse ' + (i < g.room.fuses ? "on" : "off") + '">⚡</span>';
    var ev = L.revealedFacts(g).length;
    var tl = inRoom && g.room ? g.room.timeLeft : 0;
    return '<header class="hud"><div class="hud-l"><b>' + esc(roomTitle(g)) + "</b><small>" + heartsHTML(g) + ' · <span id="score">' + g.score + "</span> " + esc(T("score")) + "</small></div>" +
      (inRoom ? '<div class="hud-m"><div class="timer' + (tl < 20000 ? " low" : "") + '" id="timer">⏱ ' + fmtClock(tl) + '</div><div class="fuses" id="fuses">' + fuses + "</div></div>" : "") +
      (mp ? emojiBar() : "") + (mp ? '<button class="icon-btn" data-act="board" aria-label="' + esc(T("mpLeaderboard")) + '">🏆</button>' : "") +
      (!g.noCase || g.status === "accuse" ? '<button class="icon-btn" data-act="suspects" aria-label="' + esc(T("suspects")) + '">🔍' + (ev ? '<span class="badge">' + ev + "</span>" : "") + "</button>" : "") +
      '<button class="icon-btn" data-act="menu" aria-label="' + esc(T("menu")) + '">☰</button></header>' +
      '<div class="mods" id="mods">' + modsHTML(g) + "</div>";
  }

  /* ---------- room (play) ---------- */
  function selSlot() {
    var g = G(); if (!g || !g.room) return null;
    var s = g.room.slots;
    if (ui.sel != null && L.canAnswer(g, ui.sel)) return ui.sel;
    for (var i = 0; i < s.length; i++) if (s[i].owner === "H" && !s[i].solved && (!s[i].claim || s[i].claim === ME())) return i;
    for (var k = 0; k < s.length; k++) if (s[k].owner === "H" && !s[k].solved) return k;
    for (var j = 0; j < s.length; j++) if (s[j].stuck && !s[j].solved) return j;
    return null;
  }
  function pinsHTML() {
    var g = G(), sel = selSlot();
    return g.room.slots.map(function (s, i) {
      var mine = s.owner === "H";
      var cls = "pin " + (mine ? "mine" : "bot") + (s.solved ? " solved" : "") + (s.stuck && !s.solved ? " stuck" : "") + (i === sel ? " sel" : "") + (s.claim && s.claim !== ME() && !s.solved ? " claimed" : "");
      var inner;
      if (s.solved) inner = '<span class="pin-ic">🔓</span>';
      else if (mine) inner = '<span class="pin-ic">' + (s.claim && s.claim !== ME() ? "👤" : "✍️") + "</span>";
      else inner = '<span class="pin-ring" style="--p:' + Math.max(0, Math.round(s.progress * 100)) + '"></span><span class="pin-ic sm">' + (s.stuck ? "❗" : "") + "</span>";
      var who = s.solved ? nameOf(s.solvedBy) : mine ? (s.claim ? nameOf(s.claim) : (mp ? "?" : T("you"))) : nameOf(s.owner);
      return '<button class="' + cls + '" data-act="sel" data-i="' + i + '"' + (L.canAnswer(g, i) ? "" : " disabled") + ">" + inner + "<b>" + (i + 1) + "</b><small>" + esc(who) + "</small></button>";
    }).join("");
  }
  function teamHTML() {
    var g = G();
    var botsH = L.bots(g).map(function (b) {
      var slot = -1, s = null;
      g.room.slots.forEach(function (x, i) { if (x.owner === b.id && !x.solved && slot < 0) { slot = i; s = x; } });
      var status = s ? (s.stuck ? '<button class="pill warn" data-act="sel" data-i="' + slot + '">🆘 ' + esc(T("helpBtn")) + "</button>" :
        '<span class="mini-bar"><i style="width:' + Math.max(4, Math.round(s.progress * 100)) + '%"></i></span>') : '<small class="ok">✓</small>';
      return '<div class="mate' + (s && s.stuck ? " stuck" : "") + '">' + avatarSVG(b, 30) + "<span>" + esc(nameOf(b.id)) + "</span>" + status + "</div>";
    });
    if (mp) L.humans(g).forEach(function (h) {
      if (h.uid === ME()) return;
      var on = !g.online || g.online.indexOf(h.uid) >= 0, pl = g.players[h.uid];
      botsH.push('<div class="mate human' + (on ? "" : " off") + '">' + avatarSVG(h, 30) + "<span>" + esc(h.name) + '</span><small class="ok">🔓' + (pl ? pl.cracks : 0) + "</small></div>");
    });
    return botsH.join("");
  }
  function feedText(f) {
    var vars = {};
    Object.keys(f.vars || {}).forEach(function (k) { vars[k] = f.vars[k]; });
    if (f.key === "fBonus") vars.name = nameOf(f.vars.botId);
    if (f.key === "mpCracked" || f.key === "mpEvidence") vars.name = f.botId === ME() ? T("you") : (f.vars.name || nameOf(f.botId));
    return T(f.key, vars);
  }
  function feedHTML() {
    var g = G(), f = g.feed[g.feed.length - 1];
    if (!f) return "";
    var who = f.botId && f.key.indexOf("mp") !== 0 && f.key !== "fBonus" && f.key !== "fSkip" ? "<b>" + esc(nameOf(f.botId)) + ":</b> " : "";
    return '<div class="bubble" key="' + f.seq + '">' + who + esc(feedText(f)) + "</div>";
  }
  function hintText(h) {
    var x = h.val != null ? P.displayVal(h.pid, lang, h.val) : "";
    return T(h.key, { x: x });
  }
  function keypadHTML(val) {
    var keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "✓"];
    return '<div class="kp-display' + (val ? "" : " empty") + '">' + (esc(val) || "—") + '</div><div class="keypad">' +
      keys.map(function (k) { return '<button class="key' + (k === "✓" ? " go" : k === "⌫" ? " del" : "") + '" data-act="key" data-v="' + k + '">' + k + "</button>"; }).join("") + "</div>";
  }
  function puzzleCard(i) {
    var g = G(), s = g.room.slots[i], v = P.view(s.pid, lang, s.perm);
    var head = s.owner === "H" ? T("yourPin", { n: i + 1 }) : T("helpTheir", { name: nameOf(s.owner) });
    var key = g.depth + ":" + i + ":" + s.pid, html = '<div class="pz-card' + (s.owner !== "H" ? " helping" : "") + '" id="pzcard">' +
      '<div class="pz-head"><span class="cat">' + esc(T("cat_" + v.cat)) + ' <i class="lvl">' + "★".repeat(Math.min(5, Math.ceil(s.d / 3))) + "</i></span><span>" + esc(head) + "</span></div>";
    if (s.claim && s.claim !== ME()) html += '<p class="claim-note">👤 ' + esc(T("mpClaim", { name: nameOf(s.claim) })) + "</p>";
    if (v.mem && !ui.memDone[key]) {
      var ms = L.memMs(g, v.mem.ms);
      ui.flash = { key: key, ms: ms };
      return html + '<p class="pz-q">' + esc(T("q_mem_show")) + '</p><div class="memflash">' + esc(v.mem.show) + '</div><div class="membar"><i style="animation-duration:' + ms + 'ms"></i></div></div>';
    }
    html += '<p class="pz-q">' + esc(v.q) + "</p>" + (v.body ? '<div class="pz-body">' + v.body + "</div>" : "") + (v.note ? '<p class="pz-note">' + esc(v.note) + "</p>" : "");
    if (v.type === "keypad") html += keypadHTML(ui.input);
    else if (v.type === "choice") html += '<div class="choices' + (v.cat === "visual" || v.cat === "memory" ? " grid" + (v.options.length > 4 ? "3" : "4") : "") + '">' + v.options.map(function (o) { return '<button class="btn choice" data-act="choice" data-k="' + o.k + '">' + esc(o.label) + "</button>"; }).join("") + "</div>";
    else if (v.type === "tiles") {
      html += '<p class="muted small">' + esc(T("tapTiles")) + '</p><div class="tile-ans">' + (ui.tiles.length ? ui.tiles.map(function (pos, n) { return '<button class="tile in" data-act="untile" data-n="' + n + '">' + esc(v.tiles[pos].label) + "</button>"; }).join("") : '<span class="muted">…</span>') + "</div>" +
        '<div class="tile-pool">' + v.tiles.map(function (tl, pos) { return '<button class="tile" data-act="tile" data-n="' + pos + '"' + (ui.tiles.indexOf(pos) >= 0 ? " disabled" : "") + ">" + esc(tl.label) + "</button>"; }).join("") + "</div>" +
        '<div class="row gap"><button class="btn ghost" data-act="tileClear">' + esc(T("clear")) + '</button><button class="btn primary" data-act="tileGo">' + esc(T("submit")) + "</button></div>";
    }
    if (v.mem && !ui.memReplay[key]) html += '<button class="link" data-act="memReplay">' + esc(T("memForgot")) + " " + esc(T("memReplay")) + "</button>";
    var h = g.hints[i];
    if (h && h.pid === s.pid) {
      var b = L.seat(g, h.botId);
      html += '<div class="hint' + (h.oracle ? " oracle" : "") + '">' + (b ? avatarSVG(b, 26) : "") + "<span><b>" + esc(b && b.uid === ME() ? T("you") : nameOf(h.botId)) + ":</b> " + esc(hintText(h)) + (h.oracle ? " 🔮" : "") + "</span></div>";
    }
    var blind = L.hasMod(g, "blind");
    html += '</div><div class="pz-actions">' +
      (blind ? '<span class="muted small">' + esc(T("blindOn")) + "</span>" : '<button class="btn ghost sm" data-act="ask">🗣️ ' + esc(T("askTeam")) + "</button>") +
      (s.owner === "H" ? '<button class="btn ghost sm" data-act="swap"' + (g.room.swaps > 0 ? "" : " disabled") + ">🔄 " + esc(T("swap", { n: g.room.swaps })) + "</button>" : "") +
      (g.tokens.skip > 0 ? '<button class="btn ghost sm" data-act="skip">⏭️ ' + esc(T("skipBtn", { n: g.tokens.skip })) + "</button>" : "") +
      (mp && s.owner === "H" && s.claim !== ME() ? '<button class="btn ghost sm" data-act="claim">🙋 ' + esc(T("mpOnIt")) + "</button>" : "") +
      (mp && v.type === "keypad" ? '<button class="btn ghost sm" data-act="tip"' + (ui.input ? "" : " disabled") + ">💬 " + esc(T("mpShareClue")) + "</button>" : "") +
      (mp && L.isMind(g, ME()) ? '<button class="btn ghost sm mind-t" data-act="mislead">🌀 ' + esc(T("mpLie")) + "</button>" +
        '<button class="btn ghost sm mind-t" data-act="corrupt"' + (g.room.corruptUsed ? " disabled" : "") + ">☠️ " + esc(T("mpCorrupt")) + "</button>" : "") +
      "</div>";
    return html;
  }
  function playScreen() {
    var g = G(), solved = g.room.slots.filter(function (s) { return s.solved; }).length, total = g.room.slots.length, sel = selSlot();
    var main;
    if (L.allSolved(g)) main = '<div class="pz-card center"><p class="big-ok">' + esc(T("pinsOpen", { a: solved, b: total })) + '</p><button class="btn primary big pulse" data-act="unlock">🚪 ' + esc(T("openDoor")) + "</button></div>";
    else if (sel == null) main = '<div class="pz-card center muted waiting"><div class="spinner"></div>' + esc(T("solving")) + "</div>";
    else main = puzzleCard(sel);
    return '<section class="screen play-screen' + (g.room.fuses === 1 ? " danger" : "") + '">' + hudTop(g, true) + miniMap(g) +
      '<div class="vault"><div class="dial-wrap" id="dial">' + dialSVG(solved, total) + '</div><div class="vault-r"><div class="vault-lbl">' + esc(T("pins")) + ' · <span id="pinsCount">' + solved + "/" + total + '</span></div><div class="pins" id="pins">' + pinsHTML() + "</div></div></div>" +
      '<div class="team" id="team">' + teamHTML() + '</div><div class="feed" id="feed">' + feedHTML() + "</div>" + main + "</section>";
  }
  function askModal() {
    var g = G(), cd = L.helpCooldownLeft(g);
    return modalWrap("<h2>" + esc(T("askWho")) + "</h2>" + (g.tokens.oracle ? '<p class="oracle-note">' + esc(T("oracleOn")) + "</p>" : "") + '<div class="ask-list">' + L.bots(g).map(function (b) {
      return '<button class="btn ask-btn" data-act="askBot" data-id="' + b.id + '"' + (cd > 0 ? " disabled" : "") + ">" + avatarSVG(b, 36) + "<span>" + esc(nameOf(b.id)) + "<small>" + esc(T("cat_" + b.specialty)) + " ★</small></span></button>";
    }).join("") + "</div>" + (cd > 0 ? '<p class="muted small">⏳ ' + Math.ceil(cd / 1000) + "s</p>" : "") + '<button class="btn" data-act="closeModal">' + esc(T("close")) + "</button>");
  }
  function tamperModal() {
    var t = G().tamper;
    return modalWrap('<h2 class="danger-t glitch-soft" data-text="' + esc(T("tamperTitle")) + '">⚠️ ' + esc(T("tamperTitle")) + '</h2><p>' + esc(T("tamperBody", { n: t.slot + 1 })) + "</p>" +
      '<table class="log"><tr><th>' + esc(T("logTime")) + "</th><th>" + esc(T("logBadge")) + "</th></tr>" + t.entries.map(function (e) { return "<tr><td>" + e.time + "</td><td>#" + e.badge + "</td></tr>"; }).join("") + "</table>" +
      '<p class="pz-q">' + esc(T("logQ", { time: t.qTime })) + '</p><div class="choices grid4">' + t.opts.map(function (b) { return '<button class="btn choice" data-act="tamperAns" data-v="' + b + '">#' + b + "</button>"; }).join("") + "</div>" +
      '<button class="btn ghost" data-act="tamperSkip">' + esc(T("skip")) + "</button>", "tamper");
  }

  /* ---------- evidence ---------- */
  var CAM = ["CAM 1", "CAM 2", "CAM 3", "CAM 4"];
  function evUI() {
    var ev = L.currentEvidence(G());
    if (!ui.ev || ui.ev.ch !== G().depth) ui.ev = { ch: G().depth, input: "", order: ev.start ? ev.start.slice() : null, taps: [], pick: null, anim: false, shake: false };
    return ui.ev;
  }
  function evPuzzle(ev, u) {
    var h = '<p class="ev-inst">' + esc(T("ev_" + ev.kind)) + "</p>";
    if (ev.kind === "cipher") {
      h += '<div class="cipher-key">' + ev.key.map(function (k) { return '<span><b>' + k[0] + "</b>=" + k[1] + "</span>"; }).join("") + "</div>" +
        '<div class="cipher-code">' + ev.code.map(function (c) { return "<span>" + c + "</span>"; }).join("") + "</div>" + keypadHTML(u.input).replace(/data-act="key"/g, 'data-act="evkey"');
    } else if (ev.kind === "tap") {
      h += '<div class="knocks" id="knocks">' + ev.groups.map(function (g, gi) {
        var d = ""; for (var i = 0; i < g; i++) d += '<i class="kn" data-g="' + gi + '"></i>'; return '<span class="kgroup">' + d + "</span>";
      }).join("") + '</div><button class="btn sm" data-act="listen">▶ 🔊 ✊</button>' + keypadHTML(u.input).replace(/data-act="key"/g, 'data-act="evkey"');
    } else if (ev.kind === "photo") {
      h += '<div class="photo">' + u.order.map(function (k, pos) {
        return '<button class="strip' + (u.pick === pos ? " pick" : "") + '" data-act="strip" data-n="' + pos + '">' + stripSVG(ev, k) + "</button>";
      }).join("") + "</div>";
    } else if (ev.kind === "cctv") {
      h += '<div class="cams">' + ev.times.map(function (m, i) {
        var n = u.taps.indexOf(i);
        return '<button class="cam' + (n >= 0 ? " tapped" : "") + '" data-act="cam" data-n="' + i + '"><span class="rec">● ' + CAM[i] + "</span>" + P.clockSVG(Math.floor(m / 60), m % 60, 78) + (n >= 0 ? '<span class="cam-n">' + (n + 1) + "</span>" : "") + "</button>";
      }).join("") + "</div>";
    } else if (ev.kind === "print") {
      h += '<div class="print-target">' + printSVG(ev.target, 120, "target") + '</div><div class="prints">' + ev.cands.map(function (c, i) {
        return '<button class="print-c" data-act="print" data-n="' + i + '">' + printSVG(c, 70) + "<small>" + "ABCD"[i] + "</small></button>";
      }).join("") + "</div>";
    }
    return h;
  }
  function factText(f) { return T("f_" + f.cat + "_" + f.val); }
  function evidenceScreen() {
    var g = G(), ev = L.currentEvidence(g), u = evUI();
    var flipCls = ev.solved ? (u.anim ? " flipped" : " flip-anim") : "";
    var front = '<div class="flip-face front' + (u.shake ? " shake" : "") + '"><div class="ev-lock">🔒</div><h3>' + esc(T("lockedEvidence")) + " · " + esc(T("evN", { n: g.depth + 1 })) + '</h3><p class="muted small">' + esc(T("solveReveal")) + "</p>" + (ev.solved ? "" : evPuzzle(ev, u)) + "</div>";
    var back = '<div class="flip-face back"><div class="ev-ic">📁</div><h3>' + esc(T("revealed")) + '</h3><p class="fact">' + esc(factText(g.facts[ev.fact])) + '</p><div class="stamp">' + esc(T("evN", { n: g.depth + 1 })) + "</div></div>";
    var actions = ev.solved ? '<div class="col gap"><button class="btn primary" data-act="suspects">🔍 ' + esc(T("markSuspects")) + '</button><button class="btn" data-act="toPerk">' + esc(T("toMap")) + " →</button></div>" : "";
    if (ev.solved) u.anim = true;
    u.shake = false;
    var bonus = g.lastClear ? '<p class="clear-bonus">' + esc(T("pts", { n: g.lastClear.bonus })) + "</p>" : "";
    return '<section class="screen ev-screen">' + hudTop(g, false) + '<h2 class="sec-title cracked-t">🔓 ' + esc(T("chCracked")) + "</h2>" + bonus + '<div class="flip' + flipCls + '"><div class="flip-inner">' + front + back + "</div></div>" + actions + "</section>";
  }

  /* ---------- modifier cards ---------- */
  function perkScreen() {
    var g = G(), pk = g.perk; if (!pk) return "";
    var on = L.onlineHumans(g), votes = pk.votes || {}, mine = votes[ME()];
    var counts = pk.cards.map(function (_, i) { return Object.keys(votes).filter(function (u) { return votes[u] === i; }).length; });
    var cards = pk.cards.map(function (id, i) {
      var M = L.MODS[id], dur = M.dur < 0 ? T("perm") : M.dur === 0 ? T("instant") : T("roomsLeft", { n: M.dur });
      return '<button class="card-pick' + (M.boon ? "" : " curse") + (mine === i ? " voted" : "") + '" style="--i:' + i + '" data-act="perk" data-n="' + i + '"><span class="cp-ic">' + M.icon + "</span><b>" + esc(T("m_" + id)) + "</b><small>" + esc(T("md_" + id)) + '</small><span class="cp-dur">' + (M.boon ? "" : '<i class="risk">' + esc(T("curse")) + "</i> ") + esc(dur) + (M.mult ? " · ×" + M.mult : "") + "</span>" +
        (mp && counts[i] ? '<span class="cp-votes">' + "●".repeat(counts[i]) + "</span>" : "") + "</button>";
    }).join("");
    var left = mp ? Math.max(0, Math.ceil((pk.deadline - (g.clock || 0)) / 1000)) : 0;
    var bonus = g.lastClear && g.lastClear.depth === g.depth ? '<p class="clear-bonus">🔓 ' + esc(T("pts", { n: g.lastClear.bonus })) + "</p>" : "";
    return '<section class="screen perk-screen">' + hudTop(g, false) + '<h2 class="sec-title">🃏 ' + esc(T("pickTitle")) + '</h2><p class="center-t muted">' + esc(T("pickSub")) + "</p>" + bonus +
      '<div class="cards">' + cards + "</div>" + (mp ? '<p class="muted center-t small" id="perkVotes">' + esc(T("mpPickVote", { n: Object.keys(votes).length, m: on.length })) + " · " + left + "s</p>" : "") + "</section>";
  }

  /* ---------- suspects / accusation ---------- */
  function suspectList(g) {
    return g.suspects.map(function (id) { return L.seat(g, id); }).filter(function (s) { return !mp || s.uid !== ME(); });
  }
  function suspectCard(b, mode) {
    var g = G(), facts = L.revealedFacts(g), cleared = g.clears.indexOf(b.id) >= 0, out = !!ui.marks[b.id];
    var rows = L.ATTR_KEYS.map(function (k) {
      var bad = facts.some(function (f) { return f.cat === k && f.val !== b.attrs[k]; });
      var good = facts.some(function (f) { return f.cat === k && f.val === b.attrs[k]; });
      return '<li class="' + (bad ? "bad" : good ? "good" : "") + '"><span>' + esc(T("a_" + k)) + "</span><b>" + esc(T("v_" + k + "_" + b.attrs[k])) + "</b></li>";
    }).join("");
    var nv = 0; if (g.vote) Object.keys(g.vote.votes).forEach(function (u) { if (g.vote.votes[u] === b.id) nv++; });
    var btn = mode === "accuse" ? '<button class="btn danger sm" data-act="accusePick" data-id="' + b.id + '">☝️ ' + esc(T(mp ? "mpVote" : "yes")) + (nv ? " · " + nv : "") + "</button>" :
      '<button class="btn ghost sm" data-act="mark" data-id="' + b.id + '">' + esc(out ? T("restore") : T("crossOut")) + "</button>";
    return '<div class="sus' + (out ? " out" : "") + (cleared ? " cleared" : "") + '">' + '<div class="sus-top">' + avatarSVG(b, 44) + "<b>" + esc(nameOf(b.id)) + (b.kind === "human" ? " 👤" : "") + "</b></div><ul>" + rows + "</ul>" + btn +
      (out ? XMARK : "") + (cleared ? '<div class="stamp small">' + esc(T("cleared")) + "</div>" : "") + "</div>";
  }
  function factsList() {
    var g = G(), facts = L.revealedFacts(g);
    var items = facts.map(function (f) { return "<li>📁 " + esc(factText(f)) + "</li>"; });
    g.clears.forEach(function (id) { items.push("<li>🛡️ " + esc(T("fBonus", { name: nameOf(id) })) + "</li>"); });
    return items.length ? '<ul class="facts">' + items.join("") + "</ul>" : '<p class="muted">' + esc(T("noEvidence")) + "</p>";
  }
  function suspectsModal() {
    var g = G();
    return modalWrap("<h2>🔍 " + esc(T("suspects")) + '</h2><h4>' + esc(T("evidence")) + "</h4>" + factsList() + '<p class="muted small">' + esc(T("suspectsHint")) + '</p><div class="sus-grid">' +
      suspectList(g).map(function (b) { return suspectCard(b, "mark"); }).join("") + '</div><button class="btn" data-act="closeModal">' + esc(T("close")) + "</button>", "wide");
  }
  function accuseScreen() {
    var g = G(), mind = mp && L.isMind(g, ME());
    var vt = mp && g.vote ? '<p class="muted center-t small">' + esc(T("mpVoted", { n: Object.keys(g.vote.votes).length, m: L.onlineHumans(g).filter(function (u) { return !L.isMind(g, u); }).length })) + "</p>" : "";
    return '<section class="screen accuse-screen">' + hudTop(g, false) + '<h2 class="sec-title danger-t flicker-slow">' + esc(T("accuseTitle")) + '</h2><p class="center-t">' + esc(mind ? T("mpMindBody") : T("accuseBody")) + "</p>" + factsList() + vt +
      '<div class="sus-grid">' + suspectList(g).map(function (b) { return suspectCard(b, mind ? "mark" : "accuse"); }).join("") + "</div></section>";
  }
  function confirmModal() {
    return modalWrap("<h2>" + esc(T("confirmAccuse", { name: nameOf(ui.confirm) })) + '</h2><div class="row gap"><button class="btn" data-act="accuseNo">' + esc(T("no")) + '</button><button class="btn danger" data-act="accuseYes">☝️ ' + esc(T("yes")) + "</button></div>");
  }
  function statsHTML(g) {
    return '<div class="stats">' + [["depth", g.depth + 1], ["score", g.score], ["stSolved", g.stats.solved + g.stats.helped], ["stTime", fmtClock(g.elapsed)]].map(function (x) { return "<div><b>" + x[1] + "</b><small>" + esc(T(x[0])) + "</small></div>"; }).join("") + "</div>";
  }
  function revealScreen() {
    var g = G(), r = g.result || {}, mind = L.seat(g, g.mindId), mname = nameOf(g.mindId);
    var title = r.caught ? T("caughtTitle") : (mind.kind === "human" ? T("mpMindWins") : T("escapedTitle"));
    var body = r.caught ? T("caughtBody", { name: mname }) : T("escapedBody", { name: mname, wrong: r.accused ? nameOf(r.accused) : "—" });
    return '<section class="screen center end-screen' + (mp ? ' has-emo' : '') + ' ' + (r.caught ? "win" : "lose") + '">' + (mp ? emojiBar(true) : '') + '<h1 class="title">' + (r.caught ? "🎯 " : "🌑 ") + esc(title) + "</h1>" +
      '<div class="reveal"><div class="reveal-ava glitch-ava">' + avatarSVG(mind, 110) + '</div><div class="mind-lbl">' + esc(T("mindWas")) + '</div><div class="glitch big-name" data-text="' + esc(mname) + '">' + esc(mname) + "</div></div>" +
      '<p class="center-t">' + esc(body) + "</p>" + statsHTML(g) + '<p class="center-t story">' + esc(T("endlessIntro")) + "</p>" +
      '<button class="btn primary big pulse" data-act="deeper">⬇️ ' + esc(T("deeper")) + "</button>" +
      '<button class="btn ghost" data-act="endRunNow">🏁 ' + esc(T("endRun")) + "</button>" + (mp ? boardInline(g) : "") + "</section>";
  }
  function boardInline(g) {
    return '<ol class="board inline">' + L.leaderboard(g).slice(0, 8).map(function (r, i) { return '<li class="' + (r.uid === ME() ? "me" : "") + '"><span class="rk">' + (i + 1) + "</span><b>" + esc(r.name) + '</b><span class="sc">' + r.score + "</span></li>"; }).join("") + "</ol>";
  }
  function endScreen() {
    var g = G(), r = g.result || {};
    if (!ui.bestDone) { ui.bestDone = true; ui.newBest = !mp && recordBest(g); if (mp) recordBest(g); }
    var best = getBest();
    var race = "";
    if (mp && mp.lobby && mp.lobby.settings.teams) {
      var A = mp.games.A, B = mp.games.B;
      if (A && B) { var w = (A.depth * 1e6 + A.score) >= (B.depth * 1e6 + B.score) ? "A" : "B"; race = '<p class="race-win">🏁 ' + esc(T("mpWin", { t: T("mpTeam" + w) })) + "</p>"; }
    }
    return '<section class="screen center end-screen' + (mp ? ' has-emo' : '') + ' ' + (r.runOver ? "lose" : "win") + '">' + (mp ? emojiBar(true) : '') + '<h1 class="title">' + (r.runOver ? "💀 " : "🏁 ") + esc(T("runOver")) + "</h1>" +
      '<p class="center-t">' + esc(T("runOverBody", { d: g.depth + 1, s: g.score })) + "</p>" + (ui.newBest ? '<p class="new-best">🏆 ' + esc(T("newBest")) + "</p>" : "") + race + statsHTML(g) +
      '<p class="muted">🏆 ' + esc(T("best")) + ": " + esc(T("depth")) + " " + best.depth + " · " + best.score + "</p>" + (mp ? boardInline(g) : "") +
      (mp ? (mp.isHost ? '<button class="btn primary big" data-act="mpAgain">🔁 ' + esc(T("playAgain")) + "</button>" : "") + '<button class="btn ghost" data-act="mpLeave">🚪 ' + esc(T("mpLeave")) + "</button>"
        : '<button class="btn primary big" data-act="playAgain">🔦 ' + esc(T("playAgain")) + "</button>") + "</section>";
  }

  /* ---------- render ---------- */
  var fx = document.createElement("div"); fx.id = "fx"; document.body.appendChild(fx);
  var toastEl = document.createElement("div"); toastEl.id = "toast"; toastEl.setAttribute("aria-live", "polite"); document.body.appendChild(toastEl);
  var emoEl = document.createElement("div"); emoEl.id = "emofx"; emoEl.setAttribute("aria-hidden", "true"); document.body.appendChild(emoEl);
  var toastTimer = null, flashTimer = null, flashKey = null;
  function toast(text, kind) {
    toastEl.textContent = text; toastEl.className = "show " + (kind || "");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.className = ""; }, 2600);
  }
  function effect(name) {
    if (reduced) return;
    fx.className = ""; void fx.offsetWidth; fx.className = name;
    setTimeout(function () { fx.className = ""; }, 1200);
  }
  function burstAt(id, big) {
    if (!FX) return;
    var el = document.getElementById(id), r = el ? el.getBoundingClientRect() : null;
    FX.burst(r ? r.left + r.width / 2 : innerWidth / 2, r ? r.top + Math.min(r.height / 2, 120) : innerHeight / 2, big);
  }
  function emojiBar(solo) {
    if (!mp) return "";
    var pop = ui.emoOpen ? '<div class="emo-pop" role="menu">' + ["👍", "😂", "😱", "🔥", "🤔", "👀"].map(function (e) {
      return '<button type="button" class="emo" data-act="emoji" data-v="' + e + '">' + e + "</button>";
    }).join("") + "</div>" : "";
    return '<div class="emo-dock' + (solo ? " emo-dock-solo" : "") + '"><button type="button" class="icon-btn emo-tog" data-act="emoToggle" aria-expanded="' + (ui.emoOpen ? "true" : "false") + '" aria-label="' + esc(T("mpReact")) + '" title="' + esc(T("mpReact")) + '">😀</button>' + pop + "</div>";
  }
  function showEmoji(p) {
    var d = document.createElement("div"); d.className = "emo-float";
    d.style.left = (10 + Math.random() * 75) + "%";
    d.innerHTML = '<span class="e">' + esc(p.e) + "</span><small>" + esc(p.uid === ME() ? T("you") : p.name) + "</small>";
    emoEl.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 2600);
  }
  function render() {
    ui.flash = null;
    var h = "", g = G();
    if (ui.screen === "lang" || !lang) h = langPicker();
    else if (ui.screen === "mpHome") h = mpHome();
    else if (ui.screen === "lobby" && mp && !g) h = lobbyScreen();
    else if (ui.screen === "reason" && window.MindReason) h = window.MindReason.screen();
    else if (ui.screen === "title" || !g) h = mp ? lobbyScreen() : titleScreen();
    else if (g.status === "map") h = mapScreen();
    else if (g.status === "playing" && g.room) h = playScreen();
    else if (g.status === "evidence") h = evidenceScreen();
    else if (g.status === "perk") h = perkScreen();
    else if (g.status === "accuse") h = accuseScreen();
    else if (g.status === "reveal") h = revealScreen();
    else h = endScreen();
    if (ui.modal === "rules") h += rulesModal();
    else if (ui.modal === "menu") h += menuModal();
    else if (ui.modal === "ask" && g && g.room) h += askModal();
    else if (ui.modal === "suspects" && g) h += suspectsModal();
    else if (ui.modal === "board" && g) h += boardModal();
    else if (ui.modal === "role" && g) h += roleModal();
    if (ui.confirm && g && g.status === "accuse") h += confirmModal();
    if (g && g.tamper && ui.screen === "game" && !ui.modal) h += tamperModal();
    app.innerHTML = h;
    if (ui.spin) { var d = document.getElementById("dial"); if (d) d.classList.add("spin"); ui.spin = false; }
    if (ui.shake) { var c = document.getElementById("pzcard"); if (c) c.classList.add("shake"); ui.shake = false; }
    if (ui.flash && ui.flash.key !== flashKey) {
      clearTimeout(flashTimer); flashKey = ui.flash.key;
      var k = ui.flash.key;
      flashTimer = setTimeout(function () { ui.memDone[k] = true; flashKey = null; render(); }, ui.flash.ms);
    }
    ui.sig = playSig();
  }
  function playSig() {
    var g = G();
    if (!g || ui.screen !== "game") return "x";
    if (g.status !== "playing" || !g.room) return g.status + g.depth + (g.perk ? JSON.stringify(g.perk.votes) : "") + (g.vote ? Object.keys(g.vote.votes).length : "") + (g.evidence[g.depth] && g.evidence[g.depth].solved ? "s" : "");
    var s = selSlot(), sl = s != null ? g.room.slots[s] : null;
    return "p" + g.depth + (L.allSolved(g) ? "A" : "") + s + (sl ? sl.pid + (g.hints[s] ? g.hints[s].key + g.hints[s].val : "") + (sl.claim || "") : "") + (g.tamper ? "T" : "") + g.tokens.skip + g.room.swaps + g.mods.length + g.room.corruptUsed;
  }
  function setHTML(id, html) { var el = document.getElementById(id); if (el && el.innerHTML !== html) el.innerHTML = html; }
  function updatePlay() {
    var g = G();
    if (ui.screen !== "game" || !g) return;
    if (playSig() !== ui.sig) { render(); return; }
    if (g.status === "perk" && mp) { var pv = document.getElementById("perkVotes"); if (pv) pv.textContent = T("mpPickVote", { n: Object.keys(g.perk.votes).length, m: L.onlineHumans(g).length }) + " · " + Math.max(0, Math.ceil((g.perk.deadline - (g.clock || 0)) / 1000)) + "s"; }
    if (g.status !== "playing" || !g.room) return;
    var t = document.getElementById("timer");
    if (t) { t.textContent = "⏱ " + fmtClock(g.room.timeLeft); t.classList.toggle("low", g.room.timeLeft < 20000); }
    setHTML("pins", pinsHTML()); setHTML("team", teamHTML()); setHTML("feed", feedHTML());
    setHTML("score", String(g.score)); setHTML("mods", modsHTML(g));
    var fz = ""; for (var i = 0; i < g.room.maxFuses; i++) fz += '<span class="fuse ' + (i < g.room.fuses ? "on" : "off") + '">⚡</span>';
    setHTML("fuses", fz);
    var hh = document.getElementById("hearts"); if (hh) { var tmp = document.createElement("div"); tmp.innerHTML = heartsHTML(g); if (hh.innerHTML !== tmp.firstChild.innerHTML) hh.innerHTML = tmp.firstChild.innerHTML; }
    var solved = g.room.slots.filter(function (s) { return s.solved; }).length, total = g.room.slots.length;
    setHTML("pinsCount", solved + "/" + total);
    var dial = document.getElementById("dial"); if (dial && dial.getAttribute("data-s") !== String(solved)) { dial.innerHTML = dialSVG(solved, total); dial.setAttribute("data-s", solved); }
    if (ui.modal === "ask") { var cd = L.helpCooldownLeft(g); if ((cd > 0) !== !!ui.askCd || cd > 0) { ui.askCd = cd > 0; var m = document.querySelector(".modal"); if (m) { var back = document.createElement("div"); back.innerHTML = askModal(); m.innerHTML = back.querySelector(".modal").innerHTML; } } }
  }

  /* ---------- state transitions -> effects (same path for solo and multiplayer) ---------- */
  var prev = null;
  function snap(g) { return g ? { status: g.status, depth: g.depth, hearts: g.hearts, seq: g.seq, solved: g.room ? g.room.slots.filter(function (s) { return s.solved; }).length : 0, tamper: !!g.tamper } : null; }
  function afterState() {
    var g = G(), p = prev, n = snap(g);
    prev = n;
    if (g && mp && ui.screen === "game" && !ui.roleShown && g.mp && n.status !== "ended") { ui.roleShown = true; if (!g.noCase || L.isMind(g, ME())) { ui.modal = "role"; setTimeout(render, 0); } }
    if (!g || !p || ui.screen !== "game") return false;
    var door = false;
    // new feed lines: race toasts
    g.feed.forEach(function (f) {
      if (f.seq <= p.seq) return;
      if (f.key === "mpCracked" && f.botId !== ME() && mp) { toast("⚡ " + feedText(f), "race"); sfx("pin"); }
      else if (f.key === "mpEvidence" && f.botId !== ME() && mp) toast("📁 " + feedText(f), "ok");
      else if (f.key === "bStuck") sfx("help");
      else if (f.key === "bDone") { sfx("pin"); ui.spin = true; }
    });
    if (n.hearts < p.hearts && n.status !== "ended") { sfx("bad"); effect("blackout"); if (FX) FX.shake(true); toast("💔 " + T(g.feed.length && g.feed[g.feed.length - 1].key === "timeUp" ? "timeUp" : "lifeLost"), "bad"); }
    if (n.tamper && !p.tamper) { sfx("glitch"); effect("flash-red"); }
    if (p.status === "playing" && n.status !== "playing" && n.status !== "ended") { sfx("unlock"); burstAt("dial", true); if (FX) FX.shake(false); }
    if (n.status === "playing" && (p.status !== "playing" || n.depth !== p.depth)) {
      door = true; ui.sel = null; resetInput(); ui.memDone = {}; ui.memReplay = {};
      if (FX) FX.room(g.depth, L.hasMod(g, "dark"), 1 + Math.min(0.5, g.depth * 0.03));
      playDoor(roomTitle(g), render);
    }
    if ((n.status === "reveal" || n.status === "ended") && p.status !== n.status) { sfx("glitch"); effect("glitch-screen"); ui.bestDone = false; }
    return door;
  }
  function refresh() { save(); if (!afterState()) render(); }

  var lastSave = 0;
  setInterval(function () {
    if (mp || !st || ui.screen !== "game" || document.hidden) return;
    if (st.status !== "playing") return;
    L.tick(st, 250);
    if (!afterState()) updatePlay();
    if (st.elapsed - lastSave > 4000) { lastSave = st.elapsed; save(); }
  }, 250);

  /* ---------- actions ---------- */
  function act(a, args) {
    if (mp) return mp.act(a, args || []);
    var f = N.ACTS[a]; if (!f || !st) return { ok: false };
    return f(st, args || [], "me");
  }
  function resetInput() { ui.input = ""; ui.tiles = []; }
  function submit(given) {
    var g = G(), i = selSlot(); if (i == null) return;
    var s = g.room.slots[i], correct = P.check(s.pid, given);   // every client can verify locally (same seed)
    var r = act("submit", [i, given]);
    if (!r.ok && !r.pending) { if (r.already) toast(T("mpAlready"), "bad"); refresh(); return; }
    if (correct) {
      sfx("pin"); ui.spin = true; resetInput(); ui.sel = null; burstAt("pzcard", false);
      toast((s.owner !== "H" ? T("helped", { name: nameOf(s.owner) }) : T("correct")) + (r.pts ? "  " + T("pts", { n: r.pts }) : ""), "ok");
    } else {
      sfx("bad"); ui.shake = true; resetInput(); if (FX) FX.shake(false);
      if (r.blackout) { effect("blackout"); toast(T("blackout"), "bad"); } else { effect("flash-red"); toast(T("wrong"), "bad"); }
    }
    refresh();
  }
  function solveEv(given) {
    var g = G(), ev = L.currentEvidence(g); if (!ev) return;
    if (L.checkEvidenceAnswer(ev, given)) { act("evidence", [given]); sfx("reveal"); burstAt("app", true); refresh(); }
    else { sfx("bad"); toast(T("wrongEv"), "bad"); var u = evUI(); u.input = ""; u.taps = []; u.shake = true; render(); }
  }
  function knockPlay() {
    var ev = L.currentEvidence(G()); if (!ev) return;
    var dots = Array.prototype.slice.call(document.querySelectorAll("#knocks .kn")), t = 0, idx = 0;
    dots.forEach(function (d) { d.classList.remove("lit"); });
    ev.groups.forEach(function (gr) {
      for (var i = 0; i < gr; i++) {
        (function (el, at) { setTimeout(function () { if (el) el.classList.add("lit"); sfx("knock"); }, at); })(dots[idx++], t);
        t += 330;
      }
      t += 650;
    });
    setTimeout(function () { dots.forEach(function (d) { d.classList.remove("lit"); }); }, t + 900);
  }
  function startSolo(mode) {
    st = L.createGame({ lang: lang, name: lsGet(LS.name) || "", mode: mode });
    ui.screen = "game"; ui.ev = null; ui.sel = null; resetInput(); ui.memDone = {}; ui.memReplay = {}; ui.marks = {}; ui.bestDone = false;
    prev = snap(st);
    if (!lsGet("mau_rules")) { ui.modal = "rules"; lsSet("mau_rules", "1"); }
    if (FX) FX.room(0, false, 1);
    save();
    if (mode === "endless") { L.enterRoom(st); prev = snap(st); prev.status = "map"; refresh(); } else render();
  }

  /* ---------- multiplayer glue ---------- */
  function mpConnect(code) {
    var name = (lsGet(LS.name) || "").trim();
    if (!name) { ui.mpErr = T("mpNameNeeded"); render(); return; }
    if (mp) mp.leave();
    ui.mpErr = ""; ui.roleShown = false; ui.marks = {};
    mp = new N.Session({ name: name, code: code, cb: {
      change: function () { if (ui.screen === "lobby" || ui.screen === "game") { var g = G(); if (g && ui.screen === "lobby") { ui.screen = "game"; prev = null; afterState(); } if (!g && ui.screen === "game") ui.screen = "lobby"; if (!afterState()) { if (ui.screen === "game") updatePlay(); else render(); } } },
      state: function () { var g = G(); if (!g) return; if (ui.screen === "lobby") { ui.screen = "game"; prev = null; afterState(); render(); return; } if (!afterState()) updatePlay(); },
      tick: function () { if (!afterState()) updatePlay(); },
      started: function () { ui.screen = "game"; ui.roleShown = false; prev = null; ui.bestDone = false; render(); },
      res: function (a, r) { if (a === "submit" && r && r.already) toast(T("mpAlready"), "bad"); if (a === "corrupt" && r && r.ok) toast(T("mpCorruptDone"), "bad"); },
      emoji: showEmoji,
      host: function () { if (mp && mp.lobby && mp.lobby.started) toast(T("mpHostLeft"), "ok"); },
      kicked: function () { mp = null; ui.screen = "title"; toast(T("mpKicked"), "bad"); render(); }
    } });
    window.__mauSession = mp;   // debug/QA hook (read-only use)
    ui.screen = "lobby";
    try { history.replaceState(null, "", "?room=" + mp.code); } catch (e) { /* ignore */ }
    render();
    mp.connect().then(render, function () { ui.mpErr = T("mpOffline"); render(); });
  }
  function mpLeave() {
    if (mp) mp.leave(); mp = null; ui.screen = "title"; ui.modal = null;
    try { history.replaceState(null, "", location.pathname); } catch (e) { /* ignore */ }
    render();
  }
  function copyLink() {
    var url = mp.shareUrl();
    var ok = function () { toast(T("mpCopied"), "ok"); }, bad = function () { window.prompt(T("mpCopyFail"), url); };
    if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) { navigator.share({ title: T("appName"), text: T("mpSub"), url: url }).catch(function () {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, bad); else bad();
  }

  app.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]");
    if (ui.emoOpen && !e.target.closest(".emo-dock")) { ui.emoOpen = false; if (!el) { render(); return; } }
    if (!el || el.disabled) return;
    var act0 = el.getAttribute("data-act"), v = el.getAttribute("data-v"), n = parseInt(el.getAttribute("data-n"), 10);
    if (act0 === "backdrop") { if (e.target !== el) return; if (G() && G().tamper && !ui.modal) return; ui.modal = null; ui.confirm = null; render(); return; }
    if (act0 !== "key" && act0 !== "evkey" && act0 !== "mpSet") sfx("tap");
    var nameIn = document.getElementById("nameIn"); if (nameIn) lsSet(LS.name, nameIn.value.trim().slice(0, 16));
    var codeIn = document.getElementById("codeIn"); if (codeIn) ui.mpCode = N.cleanCode(codeIn.value);
    if (act0.indexOf("r_") === 0 && window.MindReason) { window.MindReason.click(act0, el, e); return; }
    var g = G();
    switch (act0) {
      case "pickLang": setLang(v); if (ui.screen === "lang") ui.screen = "title"; render(); break;
      case "escape": ui.escOpen = !ui.escOpen; render(); break;
      case "reason": ui.screen = "reason"; render(); break;
      case "newGame":
        if (st && !window.confirm(T("newConfirm"))) return;
        startSolo(v === "endless" ? "endless" : "story"); break;
      case "continue": ui.screen = "game"; prev = snap(st); if (FX) FX.room(st.depth, L.hasMod(st, "dark"), 1); render(); break;
      case "rules": ui.modal = "rules"; render(); break;
      case "menu": ui.modal = "menu"; render(); break;
      case "suspects": ui.modal = "suspects"; render(); break;
      case "board": ui.modal = "board"; render(); break;
      case "closeModal": case "closeRole": ui.modal = null; render(); break;
      case "sound": soundOn = !soundOn; lsSet(LS.sound, soundOn ? "1" : "0"); render(); break;
      case "toTitle": save(); ui.screen = "title"; ui.modal = null; render(); break;
      case "endRun": ui.modal = null; act("endRun"); refresh(); break;
      case "endRunNow": act("endRun"); refresh(); break;
      case "playAgain": st = null; save(); ui.screen = "title"; render(); break;
      case "enter": act("enter"); refresh(); break;
      case "sel": ui.sel = parseInt(el.getAttribute("data-i"), 10); resetInput(); render(); break;
      case "key": case "evkey": {
        var isEv = act0 === "evkey", cur = isEv ? evUI().input : ui.input;
        sfx("tap");
        if (v === "⌫") cur = cur.slice(0, -1);
        else if (v === "✓") { if (!cur) return; if (isEv) solveEv(cur); else submit(cur); return; }
        else if (cur.length < 7) cur += v;
        if (isEv) evUI().input = cur; else ui.input = cur;
        var disp = document.querySelector(".kp-display");
        if (disp) { disp.textContent = cur || "—"; disp.classList.toggle("empty", !cur); }
        var tipB = document.querySelector('[data-act="tip"]'); if (tipB) tipB.disabled = !cur;
        break;
      }
      case "choice": submit(el.getAttribute("data-k")); break;
      case "tile": if (ui.tiles.indexOf(n) < 0) ui.tiles.push(n); render(); break;
      case "untile": ui.tiles.splice(n, 1); render(); break;
      case "tileClear": ui.tiles = []; render(); break;
      case "tileGo": {
        var i = selSlot(); if (i == null) return;
        var s = g.room.slots[i], vw = P.view(s.pid, lang, s.perm);
        submit(ui.tiles.map(function (pos) { return vw.tiles[pos].label; }).join(""));
        break;
      }
      case "memReplay": {
        var si = selSlot(), sl = g.room.slots[si], key = g.depth + ":" + si + ":" + sl.pid;
        ui.memReplay[key] = true; delete ui.memDone[key]; render(); break;
      }
      case "ask": ui.modal = "ask"; render(); break;
      case "askBot": {
        var r = act("ask", [selSlot(), el.getAttribute("data-id")]);
        if (r.ok) { sfx("help"); ui.modal = null; refresh(); }
        break;
      }
      case "swap": if (act("swap", [selSlot()]).ok) { resetInput(); refresh(); } break;
      case "skip": { var rs = act("skip", [selSlot()]); if (rs.ok) { sfx("pin"); burstAt("pzcard"); resetInput(); refresh(); } break; }
      case "claim": act("claim", [selSlot()]); refresh(); break;
      case "tip": if (ui.input) { act("tip", [selSlot(), ui.input]); toast("💬 " + ui.input, "ok"); resetInput(); refresh(); } break;
      case "mislead": act("mislead", [selSlot()]); toast("🌀", "ok"); refresh(); break;
      case "corrupt": { var rc = act("corrupt", []); if (rc.ok) toast(T("mpCorruptDone"), "bad"); refresh(); break; }
      case "unlock": act("unlock"); refresh(); break;
      case "tamperAns": {
        var t = g.tamper, ok = t && String(v) === t.ans, ta = act("tamper", [v]);
        if (ok) { sfx("reveal"); toast(ta.cleared ? T("fBonus", { name: nameOf(ta.cleared) }) : T("correct"), "ok"); }
        else { sfx("bad"); effect("flash-red"); toast(T("wrong"), "bad"); }
        refresh(); break;
      }
      case "tamperSkip": act("tamperSkip"); refresh(); break;
      case "listen": knockPlay(); break;
      case "strip": {
        var ue = evUI();
        if (ue.pick == null) ue.pick = n;
        else if (ue.pick === n) ue.pick = null;
        else { var tmp = ue.order[ue.pick]; ue.order[ue.pick] = ue.order[n]; ue.order[n] = tmp; ue.pick = null; }
        var done = ue.order.every(function (x, k) { return x === k; });
        if (done) solveEv(ue.order.join(",")); else render();
        break;
      }
      case "cam": {
        var uc = evUI();
        if (uc.taps.indexOf(n) >= 0) return;
        uc.taps.push(n);
        if (uc.taps.length === 4) solveEv(uc.taps.join(",")); else render();
        break;
      }
      case "print": solveEv(String(n)); break;
      case "toPerk": ui.ev = null; ui.modal = null; act("toPerk"); refresh(); break;
      case "perk": { var rp = act("perk", [n]); if (rp.ok && rp.applied && rp.applied.id) toast(L.MODS[rp.applied.id].icon + " " + T("m_" + rp.applied.id), L.MODS[rp.applied.id].boon ? "ok" : "bad"); refresh(); break; }
      case "mark": { var id = el.getAttribute("data-id"); if (ui.marks[id]) delete ui.marks[id]; else ui.marks[id] = true; render(); break; }
      case "accusePick": ui.confirm = el.getAttribute("data-id"); render(); break;
      case "accuseNo": ui.confirm = null; render(); break;
      case "accuseYes": { act("accuse", [ui.confirm]); ui.confirm = null; refresh(); break; }
      case "deeper": act("deeper"); refresh(); break;
      /* multiplayer */
      case "mpHome": ui.screen = "mpHome"; ui.mpErr = ""; render(); break;
      case "mpCreate": mpConnect(N.newCode()); break;
      case "mpJoin": if (ui.mpCode) mpConnect(ui.mpCode); break;
      case "mpLeave": mpLeave(); break;
      case "mpCopy": copyLink(); break;
      case "mpKick": mp.kick(el.getAttribute("data-id")); render(); break;
      case "mpMode": mp.setSetting("mode", v); break;
      case "mpSet": mp.setSetting(el.getAttribute("data-k"), el.checked); break;
      case "mpTeam": mp.switchTeam(); break;
      case "mpStart": mp.start(lang); break;
      case "mpAgain": mp.restart(); ui.screen = "lobby"; render(); break;
      case "emoToggle": ui.emoOpen = !ui.emoOpen; render(); break;
      case "emoji": mp.emoji(v); ui.emoOpen = false; render(); break;
    }
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden) save(); });
  window.addEventListener("pagehide", save);
  if (FX) FX.init();
  // expose a tiny API for reason.js (Infinite Reasoning mode)
  window.MindUI = { T: T, esc: esc, sfx: sfx, toast: toast, effect: effect, burstAt: burstAt, render: render, lsGet: lsGet, lsSet: lsSet, keypadHTML: keypadHTML, fmtClock: fmtClock,
    lang: function () { return lang; }, toTitle: function () { ui.screen = "title"; render(); }, ui: ui };
  // reconnect / shared link: ?room=CODE joins straight away when we already know the name
  if (ui.mpCode && lang) { if ((lsGet(LS.name) || "").trim()) mpConnect(ui.mpCode); else ui.screen = "mpHome"; }
  render();
})();
