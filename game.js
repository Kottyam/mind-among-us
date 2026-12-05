/* ഉള്ളിലെ ശത്രു — UI layer (DOM). State logic lives in logic.js. */
(function () {
  "use strict";
  var I = window.MindI18n, P = window.MindPuzzles, L = window.MindLogic;
  var app = document.getElementById("app");
  var LS = { lang: "mau_lang", name: "mau_name", sound: "mau_sound", save: "mau_save_v3" };
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

  var lang = lsGet(LS.lang);
  var soundOn = lsGet(LS.sound) !== "0";
  var st = L.deserialize(lsGet(LS.save) || "");
  if (st && st.status === "ended") st = null;
  var ui = { screen: lang ? "title" : "lang", modal: null, sel: null, input: "", tiles: [], memDone: {}, memReplay: {},
    toast: null, ev: null, confirm: null, flash: null, cracking: false };

  function T(key, vars) { return I.t(lang || "en", key, vars); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function botName(id) { var b = st && L.bot(st, id); return b ? I.botName(lang, b.nameIdx) : ""; }
  function fmtClock(ms) { var s = Math.floor(ms / 1000), m = Math.floor(s / 60); s = s % 60; return m + ":" + (s < 10 ? "0" : "") + s; }
  function save() { if (st && st.status !== "ended") lsSet(LS.save, L.serialize(st)); else lsSet(LS.save, null); }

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
    var a = b.attrs, skin = "#d9a77c", shirt = COLOUR_HEX[a.colour] || "#888";
    var hairStyles = ['<path d="M15 21c2-12 22-12 24 0c-5-4-19-4-24 0z" fill="#2a1a12"/>',
      '<path d="M14 24c0-14 26-14 26 0v6c-2-8-4-10-13-10s-11 2-13 10z" fill="#3a2418"/>',
      '<path d="M16 19c4-8 18-8 22 0l-2 3c-5-3-13-3-18 0z" fill="#1d1410"/>',
      '<path d="M13 26c0-16 28-16 28 0c0 6-2 12-2 12V24c-4-5-20-5-24 0v14s-2-6-2-12z" fill="#2c1b14"/>'];
    var glasses = a.glasses === "yes" ? '<g fill="none" stroke="#111" stroke-width="1.6"><circle cx="22" cy="27" r="3.6"/><circle cx="32" cy="27" r="3.6"/><line x1="25.6" y1="27" x2="28.4" y2="27"/></g>' : "";
    return '<svg class="ava" width="' + size + '" height="' + size + '" viewBox="0 0 54 54" aria-hidden="true">' +
      '<circle cx="27" cy="27" r="27" fill="' + b.color + '"/>' +
      '<path d="M10 54c2-11 9-15 17-15s15 4 17 15z" fill="' + shirt + '"/>' +
      '<circle cx="27" cy="26" r="11" fill="' + skin + '"/>' + hairStyles[b.nameIdx % 4] +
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
    if (st) { L.setLanguage(st, code); save(); }
    ui.input = ""; ui.tiles = [];
  }
  if (lang) setLang(lang);

  /* ---------- screens ---------- */
  function langPicker() {
    return '<section class="screen center lang-screen"><div class="logo-eye" aria-hidden="true">👁️</div>' +
      '<h1 class="title glitch-soft" data-text="The Mind Among Us">The Mind Among Us</h1>' +
      '<p class="muted">Choose your language · ഭാഷ തിരഞ്ഞെടുക്കൂ</p><div class="lang-list">' +
      I.LANGS.map(function (l) { return '<button class="btn lang-btn" data-act="pickLang" data-v="' + l.code + '" style="font-family:' + l.font.replace(/"/g, "'") + '"><b>' + l.native + "</b><small>" + l.name + "</small></button>"; }).join("") +
      "</div></section>";
  }
  function titleScreen() {
    var name = lsGet(LS.name) || "";
    return '<section class="screen center title-screen"><div class="logo-eye flicker-slow" aria-hidden="true">👁️</div>' +
      '<h1 class="title glitch-soft" data-text="' + esc(T("appName")) + '">' + esc(T("appName")) + "</h1>" +
      '<p class="sub">' + esc(T("appSub")) + "</p>" +
      '<label class="field"><span>' + esc(T("nameLabel")) + '</span><input id="nameIn" maxlength="18" placeholder="' + esc(T("namePh")) + '" value="' + esc(name) + '"></label>' +
      (st ? '<button class="btn primary big" data-act="continue">▶ ' + esc(T("continueGame")) + ' <small>' + esc(T("chamberOf", { n: Math.min(st.chamber + 1, 6) })) + "</small></button>" : "") +
      '<button class="btn ' + (st ? "" : "primary ") + 'big" data-act="newGame">🔦 ' + esc(T("newGame")) + "</button>" +
      '<div class="row gap"><button class="btn ghost" data-act="rules">❔ ' + esc(T("howTo")) + '</button><button class="btn ghost" data-act="menu">🌐 ' + esc(T("language")) + "</button></div>" +
      "</section>";
  }
  function rulesModal() {
    return modalWrap('<h2>' + esc(T("howTo")) + '</h2><p class="story">' + esc(T("introStory")) + '</p><ol class="rules">' +
      [1, 2, 3, 4, 5].map(function (i) { return "<li>" + esc(T("rule" + i)) + "</li>"; }).join("") +
      '</ol><button class="btn primary" data-act="closeModal">' + esc(T("gotIt")) + "</button>");
  }
  function menuModal() {
    return modalWrap('<h2>' + esc(T("menu")) + '</h2><div class="menu-sec"><b>' + esc(T("language")) + '</b><div class="lang-row">' +
      I.LANGS.map(function (l) { return '<button class="chip' + (l.code === lang ? " active" : "") + '" data-act="pickLang" data-v="' + l.code + '">' + l.native + "</button>"; }).join("") +
      '</div></div><div class="menu-sec"><b>' + esc(T("sound")) + '</b><button class="chip" data-act="sound">' + (soundOn ? "🔊 " + esc(T("on")) : "🔇 " + esc(T("off"))) + "</button></div>" +
      '<button class="btn ghost" data-act="rules">❔ ' + esc(T("howTo")) + "</button>" +
      (ui.screen === "game" ? '<button class="btn ghost" data-act="toTitle">🏠 ' + esc(T("mainMenu")) + "</button>" : "") +
      '<button class="btn" data-act="closeModal">' + esc(T("close")) + "</button>");
  }
  function modalWrap(inner, cls) { return '<div class="modal-back" data-act="backdrop"><div class="modal ' + (cls || "") + '" role="dialog">' + inner + "</div></div>"; }

  function miniMap() {
    var s = '<div class="minimap">';
    for (var i = 0; i < 6; i++) {
      var c = i < st.chamber ? "done" : i === st.chamber ? "cur" : "";
      s += '<span class="mm ' + c + '" title="' + esc(T("ch" + i)) + '">' + (i < st.chamber ? "✓" : i + 1) + "</span>" + (i < 5 ? '<i class="mm-line ' + (i < st.chamber ? "done" : "") + '"></i>' : "");
    }
    return s + "</div>";
  }
  var CH_ICON = ["🗄️", "🖥️", "🧪", "📹", "💼", "🔐"];
  function mapScreen() {
    var nodes = "";
    for (var i = 0; i < 6; i++) {
      var cls = i < st.chamber ? "done" : i === st.chamber ? "cur" : "locked";
      nodes += '<div class="node ' + cls + '" style="--i:' + i + '"><div class="node-dot">' + (i < st.chamber ? "✓" : CH_ICON[i]) + '</div><div class="node-txt"><b>' + esc(T("ch" + i)) + "</b><small>" +
        esc(i < st.chamber ? T("cracked") : i === st.chamber ? T("chamberOf", { n: i + 1 }) : T("locked")) + "</small></div></div>";
    }
    var ev = L.revealedFacts(st).length;
    return '<section class="screen map-screen">' + hudTop(false) + '<h2 class="sec-title">' + esc(T("mapTitle")) + '</h2><div class="path">' + nodes + "</div>" +
      '<div class="story-card"><div class="story-icon">' + CH_ICON[st.chamber] + '</div><p>' + esc(T("chs" + st.chamber)) + "</p></div>" +
      '<button class="btn primary big pulse" data-act="enter">🚪 ' + esc(T("enter")) + "</button>" +
      '<button class="btn ghost" data-act="suspects">🔍 ' + esc(T("suspects")) + (ev ? ' <span class="badge">' + ev + "</span>" : "") + "</button></section>";
  }
  function hudTop(inRoom) {
    var fuses = "";
    if (inRoom && st.room) for (var i = 0; i < L.MAX_FUSES; i++) fuses += '<span class="fuse ' + (i < st.room.fuses ? "on" : "off") + '">⚡</span>';
    var ev = L.revealedFacts(st).length;
    return '<header class="hud"><div class="hud-l"><b>' + esc(T("ch" + Math.min(st.chamber, 5))) + "</b><small>" + esc(T("chamberOf", { n: Math.min(st.chamber + 1, 6) })) + "</small></div>" +
      (inRoom ? '<div class="fuses" id="fuses">' + fuses + '</div><div class="timer" id="timer">⏱ ' + fmtClock(st.elapsed) + "</div>" : "") +
      '<button class="icon-btn" data-act="suspects" aria-label="' + esc(T("suspects")) + '">🔍' + (ev ? '<span class="badge">' + ev + "</span>" : "") + "</button>" +
      '<button class="icon-btn" data-act="menu" aria-label="' + esc(T("menu")) + '">☰</button></header>';
  }

  /* ---------- chamber (play) ---------- */
  function selSlot() {
    if (!st.room) return null;
    var s = st.room.slots;
    if (ui.sel != null && L.canAnswer(st, ui.sel)) return ui.sel;
    for (var i = 0; i < s.length; i++) if (s[i].owner === "player" && !s[i].solved) return i;
    for (var j = 0; j < s.length; j++) if (s[j].stuck && !s[j].solved) return j;
    return null;
  }
  function pinsHTML() {
    var sel = selSlot();
    return st.room.slots.map(function (s, i) {
      var cls = "pin " + (s.owner === "player" ? "mine" : "bot") + (s.solved ? " solved" : "") + (s.stuck && !s.solved ? " stuck" : "") + (i === sel ? " sel" : "");
      var inner;
      if (s.solved) inner = '<span class="pin-ic">🔓</span>';
      else if (s.owner === "player") inner = '<span class="pin-ic">✍️</span>';
      else inner = '<span class="pin-ring" style="--p:' + Math.max(0, Math.round(s.progress * 100)) + '"></span><span class="pin-ic sm">' + (s.stuck ? "❗" : "") + "</span>";
      var who = s.solved ? (s.solvedBy === "player" ? T("you") : botName(s.solvedBy)) : (s.owner === "player" ? T("you") : botName(s.owner));
      return '<button class="' + cls + '" data-act="sel" data-i="' + i + '"' + (L.canAnswer(st, i) ? "" : " disabled") + ">" + inner + "<b>" + (i + 1) + "</b><small>" + esc(who) + "</small></button>";
    }).join("");
  }
  function teamHTML() {
    return st.bots.map(function (b) {
      var slot = -1, s = null;
      st.room.slots.forEach(function (x, i) { if (x.owner === b.id && !x.solved && slot < 0) { slot = i; s = x; } });
      var status = s ? (s.stuck ? '<button class="pill warn" data-act="sel" data-i="' + slot + '">🆘 ' + esc(T("helpBtn")) + "</button>" :
        '<span class="mini-bar"><i style="width:' + Math.max(4, Math.round(s.progress * 100)) + '%"></i></span>') : '<small class="ok">✓</small>';
      return '<div class="mate' + (s && s.stuck ? " stuck" : "") + '">' + avatarSVG(b, 30) + "<span>" + esc(I.botName(lang, b.nameIdx)) + "</span>" + status + "</div>";
    }).join("");
  }
  function feedHTML() {
    var f = st.feed[st.feed.length - 1];
    if (!f) return "";
    var vars = {};
    Object.keys(f.vars || {}).forEach(function (k) { vars[k] = f.vars[k]; });
    if (f.key === "fBonus") vars.name = botName(f.vars.botId);
    var who = f.botId ? "<b>" + esc(botName(f.botId)) + ":</b> " : "";
    return '<div class="bubble" key="' + st.feed.length + '">' + who + esc(T(f.key, vars)) + "</div>";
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
    var s = st.room.slots[i], v = P.view(s.pid, lang, s.perm);
    var head = s.owner === "player" ? T("yourPin", { n: i + 1 }) : T("helpTheir", { name: botName(s.owner) });
    var key = st.chamber + ":" + i + ":" + s.pid, html = '<div class="pz-card' + (s.owner !== "player" ? " helping" : "") + '" id="pzcard">' +
      '<div class="pz-head"><span class="cat">' + esc(T("cat_" + v.cat)) + "</span><span>" + esc(head) + "</span></div>";
    if (v.mem && !ui.memDone[key]) {
      ui.flash = { key: key, ms: v.mem.ms };
      return html + '<p class="pz-q">' + esc(T("q_mem_show")) + '</p><div class="memflash">' + esc(v.mem.show) + '</div><div class="membar"><i style="animation-duration:' + v.mem.ms + 'ms"></i></div></div>';
    }
    html += '<p class="pz-q">' + esc(v.q) + "</p>" + (v.body ? '<div class="pz-body">' + v.body + "</div>" : "");
    if (v.type === "keypad") html += keypadHTML(ui.input);
    else if (v.type === "choice") html += '<div class="choices' + (v.cat === "visual" ? " grid4" : "") + '">' + v.options.map(function (o) { return '<button class="btn choice" data-act="choice" data-k="' + o.k + '">' + esc(o.label) + "</button>"; }).join("") + "</div>";
    else if (v.type === "tiles") {
      html += '<p class="muted small">' + esc(T("tapTiles")) + '</p><div class="tile-ans">' + (ui.tiles.length ? ui.tiles.map(function (pos, n) { return '<button class="tile in" data-act="untile" data-n="' + n + '">' + esc(v.tiles[pos].label) + "</button>"; }).join("") : '<span class="muted">…</span>') + "</div>" +
        '<div class="tile-pool">' + v.tiles.map(function (tl, pos) { return '<button class="tile" data-act="tile" data-n="' + pos + '"' + (ui.tiles.indexOf(pos) >= 0 ? " disabled" : "") + ">" + esc(tl.label) + "</button>"; }).join("") + "</div>" +
        '<div class="row gap"><button class="btn ghost" data-act="tileClear">' + esc(T("clear")) + '</button><button class="btn primary" data-act="tileGo">' + esc(T("submit")) + "</button></div>";
    }
    if (v.mem && !ui.memReplay[key]) html += '<button class="link" data-act="memReplay">' + esc(T("memForgot")) + " " + esc(T("memReplay")) + "</button>";
    var h = st.hint;
    if (h && h.slot === i && h.pid === s.pid) {
      var b = L.bot(st, h.botId);
      html += '<div class="hint">' + avatarSVG(b, 26) + "<span><b>" + esc(botName(h.botId)) + ":</b> " + esc(hintText(h)) + "</span></div>";
    }
    html += '<div class="pz-actions"><button class="btn ghost sm" data-act="ask">🗣️ ' + esc(T("askTeam")) + "</button>" +
      (s.owner === "player" ? '<button class="btn ghost sm" data-act="swap"' + (st.room.swaps > 0 ? "" : " disabled") + ">🔄 " + esc(T("swap", { n: st.room.swaps })) + "</button>" : "") + "</div></div>";
    return html;
  }
  function playScreen() {
    var solved = st.room.slots.filter(function (s) { return s.solved; }).length, total = st.room.slots.length, sel = selSlot();
    var main;
    if (L.allSolved(st)) main = '<div class="pz-card center"><p class="big-ok">' + esc(T("pinsOpen", { a: solved, b: total })) + '</p><button class="btn primary big pulse" data-act="unlock">🚪 ' + esc(T("openDoor")) + "</button></div>";
    else if (sel == null) main = '<div class="pz-card center muted waiting"><div class="spinner"></div>' + esc(T("solving")) + "</div>";
    else main = puzzleCard(sel);
    return '<section class="screen play-screen' + (st.room.fuses === 1 ? " danger" : "") + '">' + hudTop(true) + miniMap() +
      '<div class="vault"><div class="dial-wrap" id="dial">' + dialSVG(solved, total) + '</div><div class="vault-r"><div class="vault-lbl">' + esc(T("pins")) + ' · <span id="pinsCount">' + solved + "/" + total + '</span></div><div class="pins" id="pins">' + pinsHTML() + "</div></div></div>" +
      '<div class="team" id="team">' + teamHTML() + '</div><div class="feed" id="feed">' + feedHTML() + "</div>" + main + "</section>";
  }
  function askModal() {
    var cd = L.helpCooldownLeft(st);
    return modalWrap("<h2>" + esc(T("askWho")) + '</h2><div class="ask-list">' + st.bots.map(function (b) {
      return '<button class="btn ask-btn" data-act="askBot" data-id="' + b.id + '"' + (cd > 0 ? " disabled" : "") + ">" + avatarSVG(b, 36) + "<span>" + esc(I.botName(lang, b.nameIdx)) + "<small>" + esc(T("cat_" + b.specialty)) + " ★</small></span></button>";
    }).join("") + "</div>" + (cd > 0 ? '<p class="muted small">⏳ ' + Math.ceil(cd / 1000) + "s</p>" : "") + '<button class="btn" data-act="closeModal">' + esc(T("close")) + "</button>");
  }
  function tamperModal() {
    var t = st.tamper;
    return modalWrap('<h2 class="danger-t glitch-soft" data-text="' + esc(T("tamperTitle")) + '">⚠️ ' + esc(T("tamperTitle")) + '</h2><p>' + esc(T("tamperBody", { n: t.slot + 1 })) + "</p>" +
      '<table class="log"><tr><th>' + esc(T("logTime")) + "</th><th>" + esc(T("logBadge")) + "</th></tr>" + t.entries.map(function (e) { return "<tr><td>" + e.time + "</td><td>#" + e.badge + "</td></tr>"; }).join("") + "</table>" +
      '<p class="pz-q">' + esc(T("logQ", { time: t.qTime })) + '</p><div class="choices grid4">' + t.opts.map(function (b) { return '<button class="btn choice" data-act="tamperAns" data-v="' + b + '">#' + b + "</button>"; }).join("") + "</div>" +
      '<button class="btn ghost" data-act="tamperSkip">' + esc(T("skip")) + "</button>", "tamper");
  }

  /* ---------- evidence ---------- */
  var CAM = ["CAM 1", "CAM 2", "CAM 3", "CAM 4"];
  function evUI() {
    var ev = L.currentEvidence(st);
    if (!ui.ev || ui.ev.ch !== st.chamber) ui.ev = { ch: st.chamber, input: "", order: ev.start ? ev.start.slice() : null, taps: [], pick: null, anim: false, shake: false };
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
    var ev = L.currentEvidence(st), u = evUI();
    var flipCls = ev.solved ? (u.anim ? " flipped" : " flip-anim") : "";
    var front = '<div class="flip-face front' + (u.shake ? " shake" : "") + '"><div class="ev-lock">🔒</div><h3>' + esc(T("lockedEvidence")) + " · " + esc(T("evN", { n: st.chamber + 1 })) + '</h3><p class="muted small">' + esc(T("solveReveal")) + "</p>" + (ev.solved ? "" : evPuzzle(ev, u)) + "</div>";
    var back = '<div class="flip-face back"><div class="ev-ic">📁</div><h3>' + esc(T("revealed")) + '</h3><p class="fact">' + esc(factText(st.facts[ev.fact])) + '</p><div class="stamp">' + esc(T("evN", { n: st.chamber + 1 })) + "</div></div>";
    var actions = ev.solved ? '<div class="col gap"><button class="btn primary" data-act="suspects">🔍 ' + esc(T("markSuspects")) + '</button><button class="btn" data-act="toMap">' + esc(T("toMap")) + " →</button></div>" : "";
    if (ev.solved) u.anim = true;
    u.shake = false;
    return '<section class="screen ev-screen">' + hudTop(false) + '<h2 class="sec-title cracked-t">🔓 ' + esc(T("chCracked")) + '</h2><div class="flip' + flipCls + '"><div class="flip-inner">' + front + back + "</div></div>" + actions + "</section>";
  }

  /* ---------- suspects ---------- */
  function suspectCard(b, mode) {
    var facts = L.revealedFacts(st), cleared = st.clears.indexOf(b.id) >= 0, out = !!st.marks[b.id];
    var rows = L.ATTR_KEYS.map(function (k) {
      var bad = facts.some(function (f) { return f.cat === k && f.val !== b.attrs[k]; });
      var good = facts.some(function (f) { return f.cat === k && f.val === b.attrs[k]; });
      return '<li class="' + (bad ? "bad" : good ? "good" : "") + '"><span>' + esc(T("a_" + k)) + "</span><b>" + esc(T("v_" + k + "_" + b.attrs[k])) + "</b></li>";
    }).join("");
    var btn = mode === "accuse" ? '<button class="btn danger sm" data-act="accusePick" data-id="' + b.id + '">☝️ ' + esc(T("yes")) + "</button>" :
      '<button class="btn ghost sm" data-act="mark" data-id="' + b.id + '">' + esc(out ? T("restore") : T("crossOut")) + "</button>";
    return '<div class="sus' + (out ? " out" : "") + (cleared ? " cleared" : "") + '">' + '<div class="sus-top">' + avatarSVG(b, 44) + "<b>" + esc(I.botName(lang, b.nameIdx)) + "</b></div><ul>" + rows + "</ul>" + btn +
      (out ? XMARK : "") + (cleared ? '<div class="stamp small">' + esc(T("cleared")) + "</div>" : "") + "</div>";
  }
  function factsList() {
    var facts = L.revealedFacts(st);
    var items = facts.map(function (f) { return "<li>📁 " + esc(factText(f)) + "</li>"; });
    st.clears.forEach(function (id) { items.push("<li>🛡️ " + esc(T("fBonus", { name: botName(id) })) + "</li>"); });
    return items.length ? '<ul class="facts">' + items.join("") + "</ul>" : '<p class="muted">' + esc(T("noEvidence")) + "</p>";
  }
  function suspectsModal() {
    return modalWrap("<h2>🔍 " + esc(T("suspects")) + '</h2><h4>' + esc(T("evidence")) + "</h4>" + factsList() + '<p class="muted small">' + esc(T("suspectsHint")) + '</p><div class="sus-grid">' +
      st.bots.map(function (b) { return suspectCard(b, "mark"); }).join("") + '</div><button class="btn" data-act="closeModal">' + esc(T("close")) + "</button>", "wide");
  }
  function accuseScreen() {
    return '<section class="screen accuse-screen">' + hudTop(false) + '<h2 class="sec-title danger-t flicker-slow">' + esc(T("accuseTitle")) + '</h2><p class="center-t">' + esc(T("accuseBody")) + "</p>" + factsList() +
      '<div class="sus-grid">' + st.bots.map(function (b) { return suspectCard(b, "accuse"); }).join("") + "</div></section>";
  }
  function confirmModal() {
    return modalWrap("<h2>" + esc(T("confirmAccuse", { name: botName(ui.confirm) })) + '</h2><div class="row gap"><button class="btn" data-act="accuseNo">' + esc(T("no")) + '</button><button class="btn danger" data-act="accuseYes">☝️ ' + esc(T("yes")) + "</button></div>");
  }
  function endScreen() {
    var r = st.result, mind = L.bot(st, st.mindId), mname = I.botName(lang, mind.nameIdx);
    var title = r.caught ? T("caughtTitle") : T("escapedTitle");
    var body = r.caught ? T("caughtBody", { name: mname }) : T("escapedBody", { name: mname, wrong: botName(r.accused) });
    return '<section class="screen center end-screen ' + (r.caught ? "win" : "lose") + '"><h1 class="title">' + (r.caught ? "🎯 " : "🌑 ") + esc(title) + "</h1>" +
      '<div class="reveal"><div class="reveal-ava glitch-ava">' + avatarSVG(mind, 110) + '</div><div class="mind-lbl">' + esc(T("mindWas")) + '</div><div class="glitch big-name" data-text="' + esc(mname) + '">' + esc(mname) + "</div></div>" +
      '<p class="center-t">' + esc(body) + '</p><div class="stats">' +
      [["stSolved", st.stats.solved], ["stHelped", st.stats.helped], ["stEvidence", st.stats.evidence + "/5"], ["stTime", fmtClock(st.elapsed)]].map(function (x) { return "<div><b>" + x[1] + "</b><small>" + esc(T(x[0])) + "</small></div>"; }).join("") +
      '</div><button class="btn primary big" data-act="playAgain">🔦 ' + esc(T("playAgain")) + "</button></section>";
  }

  /* ---------- render ---------- */
  var fx = document.createElement("div"); fx.id = "fx"; document.body.appendChild(fx);
  var toastEl = document.createElement("div"); toastEl.id = "toast"; toastEl.setAttribute("aria-live", "polite"); document.body.appendChild(toastEl);
  var toastTimer = null, flashTimer = null, flashKey = null;
  function toast(text, kind) {
    toastEl.textContent = text; toastEl.className = "show " + (kind || "");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.className = ""; }, 2400);
  }
  function effect(name) {
    if (reduced) return;
    fx.className = ""; void fx.offsetWidth; fx.className = name;
    setTimeout(function () { fx.className = ""; }, 1200);
  }
  function render() {
    ui.flash = null;
    var h = "";
    if (ui.screen === "lang" || !lang) h = langPicker();
    else if (ui.screen === "title" || !st) h = titleScreen();
    else if (st.status === "map") h = mapScreen();
    else if (st.status === "playing") h = playScreen();
    else if (st.status === "evidence") h = evidenceScreen();
    else if (st.status === "accuse") h = accuseScreen();
    else if (st.status === "ended") h = endScreen();
    if (ui.modal === "rules") h += rulesModal();
    else if (ui.modal === "menu") h += menuModal();
    else if (ui.modal === "ask" && st && st.room) h += askModal();
    else if (ui.modal === "suspects" && st) h += suspectsModal();
    if (ui.confirm && st && st.status === "accuse") h += confirmModal();
    if (st && st.tamper && ui.screen === "game") h += tamperModal();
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
  function playSig() { return st && st.status === "playing" && st.room ? (L.allSolved(st) ? "A" : "") + selSlot() + (st.tamper ? "T" : "") : ""; }
  function setHTML(id, html) { var el = document.getElementById(id); if (el && el.innerHTML !== html) el.innerHTML = html; }
  function updatePlay() {
    if (ui.screen !== "game" || !st || st.status !== "playing" || !st.room) return;
    if (playSig() !== ui.sig) { render(); return; }
    var t = document.getElementById("timer"); if (t) t.textContent = "⏱ " + fmtClock(st.elapsed);
    setHTML("pins", pinsHTML()); setHTML("team", teamHTML()); setHTML("feed", feedHTML());
    var solved = st.room.slots.filter(function (s) { return s.solved; }).length, total = st.room.slots.length;
    setHTML("pinsCount", solved + "/" + total);
    var dial = document.getElementById("dial"); if (dial && dial.getAttribute("data-s") !== String(solved)) { dial.innerHTML = dialSVG(solved, total); dial.setAttribute("data-s", solved); }
    if (ui.modal === "ask") { var cd = L.helpCooldownLeft(st); if ((cd > 0) !== !!ui.askCd || cd > 0) { ui.askCd = cd > 0; var m = document.querySelector(".modal"); if (m) { var back = document.createElement("div"); back.innerHTML = askModal(); m.innerHTML = back.querySelector(".modal").innerHTML; } } }
  }
  var lastSave = 0;
  setInterval(function () {
    if (!st || ui.screen !== "game" || st.status !== "playing" || document.hidden) return;
    var evs = L.tick(st, 250);
    evs.forEach(function (e) { if (e.type === "stuck") sfx("help"); else if (e.type === "botSolved") { sfx("pin"); ui.spin = true; var d = document.getElementById("dial"); if (d && !reduced) { d.classList.remove("spin"); void d.offsetWidth; d.classList.add("spin"); } } });
    ui.spin = false;
    updatePlay();
    if (st.elapsed - lastSave > 4000) { lastSave = st.elapsed; save(); }
  }, 250);

  /* ---------- actions ---------- */
  function resetInput() { ui.input = ""; ui.tiles = []; }
  function submit(given) {
    var i = selSlot(); if (i == null) return;
    var r = L.submitAnswer(st, i, given);
    if (!r.ok) return;
    if (r.correct) {
      sfx("pin"); ui.spin = true; resetInput(); ui.sel = null;
      toast(r.helped ? T("helped", { name: botName(r.botId) }) : T("correct"), "ok");
    } else {
      sfx("bad"); ui.shake = true; resetInput();
      if (r.blackout) { effect("blackout"); toast(T("blackout"), "bad"); } else { effect("flash-red"); toast(T("wrong"), "bad"); }
    }
    save(); render();
  }
  function solveEv(given) {
    var r = L.solveEvidence(st, given);
    if (!r.ok) return;
    if (r.correct) { sfx("reveal"); save(); render(); }
    else { sfx("bad"); toast(T("wrongEv"), "bad"); var u = evUI(); u.input = ""; u.taps = []; u.shake = true; render(); }
  }
  function knockPlay() {
    var ev = L.currentEvidence(st); if (!ev) return;
    var dots = Array.prototype.slice.call(document.querySelectorAll("#knocks .kn")), t = 0, idx = 0;
    dots.forEach(function (d) { d.classList.remove("lit"); });
    ev.groups.forEach(function (g) {
      for (var i = 0; i < g; i++) {
        (function (el, at) { setTimeout(function () { if (el) el.classList.add("lit"); sfx("knock"); }, at); })(dots[idx++], t);
        t += 330;
      }
      t += 650;
    });
    setTimeout(function () { dots.forEach(function (d) { d.classList.remove("lit"); }); }, t + 900);
  }

  app.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]"); if (!el || el.disabled) return;
    var act = el.getAttribute("data-act"), v = el.getAttribute("data-v"), n = parseInt(el.getAttribute("data-n"), 10);
    if (act === "backdrop") { if (e.target !== el) return; if (st && st.tamper) return; ui.modal = null; ui.confirm = null; render(); return; }
    if (act !== "key" && act !== "evkey") sfx("tap");
    var nameIn = document.getElementById("nameIn"); if (nameIn) lsSet(LS.name, nameIn.value.trim());
    switch (act) {
      case "pickLang": setLang(v); if (ui.screen === "lang") ui.screen = "title"; render(); break;
      case "newGame":
        if (st && !window.confirm(T("newConfirm"))) return;
        st = L.createGame({ lang: lang, name: lsGet(LS.name) || "" });
        ui.screen = "game"; ui.ev = null; ui.sel = null; resetInput(); ui.memDone = {}; ui.memReplay = {};
        if (!lsGet("mau_rules")) { ui.modal = "rules"; lsSet("mau_rules", "1"); }
        save(); render(); break;
      case "continue": ui.screen = "game"; render(); break;
      case "rules": ui.modal = "rules"; render(); break;
      case "menu": ui.modal = "menu"; render(); break;
      case "suspects": ui.modal = "suspects"; render(); break;
      case "closeModal": ui.modal = null; render(); break;
      case "sound": soundOn = !soundOn; lsSet(LS.sound, soundOn ? "1" : "0"); render(); break;
      case "toTitle": save(); ui.screen = "title"; ui.modal = null; render(); break;
      case "enter":
        playDoor(T("ch" + st.chamber), function () { L.enterChamber(st); ui.sel = null; resetInput(); save(); render(); });
        break;
      case "sel": ui.sel = n = parseInt(el.getAttribute("data-i"), 10); resetInput(); render(); break;
      case "key": case "evkey": {
        var isEv = act === "evkey", cur = isEv ? evUI().input : ui.input;
        sfx("tap");
        if (v === "⌫") cur = cur.slice(0, -1);
        else if (v === "✓") { if (!cur) return; if (isEv) solveEv(cur); else submit(cur); return; }
        else if (cur.length < 7) cur += v;
        if (isEv) evUI().input = cur; else ui.input = cur;
        var disp = document.querySelector(".kp-display");
        if (disp) { disp.textContent = cur || "—"; disp.classList.toggle("empty", !cur); }
        break;
      }
      case "choice": submit(el.getAttribute("data-k")); break;
      case "tile": if (ui.tiles.indexOf(n) < 0) ui.tiles.push(n); render(); break;
      case "untile": ui.tiles.splice(n, 1); render(); break;
      case "tileClear": ui.tiles = []; render(); break;
      case "tileGo": {
        var i = selSlot(); if (i == null) return;
        var s = st.room.slots[i], vw = P.view(s.pid, lang, s.perm);
        submit(ui.tiles.map(function (pos) { return vw.tiles[pos].label; }).join(""));
        break;
      }
      case "memReplay": {
        var si = selSlot(), sl = st.room.slots[si], key = st.chamber + ":" + si + ":" + sl.pid;
        ui.memReplay[key] = true; delete ui.memDone[key]; render(); break;
      }
      case "ask": ui.modal = "ask"; render(); break;
      case "askBot": {
        var r = L.askHelp(st, selSlot(), el.getAttribute("data-id"));
        if (r.ok) { sfx("help"); ui.modal = null; save(); render(); }
        break;
      }
      case "swap": if (L.swapPuzzle(st, selSlot()).ok) { resetInput(); save(); render(); } break;
      case "unlock": {
        var u = L.unlockChamber(st);
        if (!u.ok) return;
        if (u.tamper) { sfx("glitch"); effect("flash-red"); save(); render(); }
        else { sfx("unlock"); save(); playDoor(T("chCracked"), function () { render(); }); }
        break;
      }
      case "tamperAns": {
        var ta = L.answerTamper(st, v);
        if (ta.correct) { sfx("reveal"); toast(ta.cleared ? T("fBonus", { name: botName(ta.cleared) }) : T("correct"), "ok"); }
        else { sfx("bad"); effect(ta.blackout ? "blackout" : "flash-red"); toast(ta.blackout ? T("blackout") : T("wrong"), "bad"); }
        save(); render(); break;
      }
      case "tamperSkip": L.skipTamper(st); save(); render(); break;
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
      case "toMap":
        if (L.continueToMap(st).ok) { ui.ev = null; ui.modal = null; save(); playDoor(T("ch" + st.chamber), render); }
        break;
      case "mark": L.toggleMark(st, el.getAttribute("data-id")); save(); render(); break;
      case "accusePick": ui.confirm = el.getAttribute("data-id"); render(); break;
      case "accuseNo": ui.confirm = null; render(); break;
      case "accuseYes": {
        var ac = L.accuse(st, ui.confirm); ui.confirm = null;
        if (!ac.ok) return;
        lsSet(LS.save, null); sfx("glitch"); effect("glitch-screen"); render(); break;
      }
      case "playAgain": st = null; save(); ui.screen = "title"; render(); break;
    }
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden) save(); });
  window.addEventListener("pagehide", save);
  render();
})();
