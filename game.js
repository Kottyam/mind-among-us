/* ഉള്ളിലെ ശത്രു — app shell (DOM): language, title screen with the two modes, menus, toasts, sound.
 * Detective Mode lives in detective.js (+ case.js generator, net.js team play); Detective Training in reason.js. */
(function () {
  "use strict";
  var I = window.MindI18n, N = window.MindNet, FX = window.MindFX;
  var app = document.getElementById("app");
  var LS = { lang: "mau_lang", name: "mau_name", sound: "mau_sound" };
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

  var lang = lsGet(LS.lang);
  var soundOn = lsGet(LS.sound) !== "0";
  var ui = { screen: lang ? "title" : "lang", modal: null, emoOpen: false, input: "" };

  function T(key, vars) { return I.t(lang || "en", key, vars); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmtClock(ms) { ms = Math.max(0, ms); var s = Math.ceil(ms / 1000), m = Math.floor(s / 60); s = s % 60; return m + ":" + (s < 10 ? "0" : "") + s; }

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

  /* ---------- door transition ---------- */
  var door = document.getElementById("door");
  function playDoor(text, mid, done) {
    sfx("door");
    if (reduced || !door) { mid(); if (done) done(); return; }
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
    ui.input = "";
  }
  if (lang) setLang(lang);
  function modalWrap(inner, cls) { return '<div class="modal-back" data-act="backdrop"><div class="modal ' + (cls || "") + '" role="dialog">' + inner + "</div></div>"; }

  /* ---------- title / menus ---------- */
  function langPicker() {
    return '<section class="screen center lang-screen"><div class="logo-eye" aria-hidden="true">🕵️</div>' +
      '<h1 class="title glitch-soft" data-text="The Mind Among Us">The Mind Among Us</h1>' +
      '<p class="muted">Choose your language · ഭാഷ തിരഞ്ഞെടുക്കൂ</p><div class="lang-list">' +
      I.LANGS.map(function (l) { return '<button class="btn lang-btn" data-act="pickLang" data-v="' + l.code + '" style="font-family:' + l.font.replace(/"/g, "'") + '"><b>' + l.native + "</b><small>" + l.name + "</small></button>"; }).join("") +
      "</div></section>";
  }
  function titleScreen() {
    var name = lsGet(LS.name) || "", D = window.MindDet;
    return '<section class="screen center title-screen"><div class="logo-eye flicker-slow" aria-hidden="true">🕵️</div>' +
      '<h1 class="title glitch-soft" data-text="' + esc(T("appName")) + '">' + esc(T("appName")) + "</h1>" +
      '<p class="sub">' + esc(T("appSub")) + "</p>" +
      '<label class="field"><span>' + esc(T("nameLabel")) + '</span><input id="nameIn" maxlength="16" placeholder="' + esc(T("namePh")) + '" value="' + esc(name) + '"></label>' +
      '<div class="modes">' +
      '<button class="mode-card det" data-act="det"><span class="mc-ic">🕵️</span><b>' + esc(T("dc_mode")) + "</b><small>" + esc(T("dc_modeSub")) + (D ? esc(D.titleLine()) : "") + "</small></button>" +
      '<button class="mode-card reason" data-act="reason"><span class="mc-ic">🎯</span><b>' + esc(T("modeReason")) + "</b><small>" + esc(T("modeReasonSub")) + reasonLine() + "</small></button></div>" +
      '<div class="row gap"><button class="btn ghost" data-act="rules">❔ ' + esc(T("howTo")) + '</button><button class="btn ghost" data-act="menu">🌐 ' + esc(T("language")) + "</button></div>" +
      "</section>";
  }
  function reasonLine() {
    try { var p = JSON.parse(lsGet("mau_reason_v1") || "null"); return p && p.v === 1 && p.solved ? " · " + T("r_level", { n: p.level }) + (p.days.streak ? " · 🔥" + p.days.streak : "") : ""; } catch (e) { return ""; }
  }
  function rulesModal() {
    return modalWrap('<h2>' + esc(T("howTo")) + '</h2><ol class="rules">' +
      [1, 2, 3, 4, 5, 6].map(function (i) { return "<li>" + esc(T("dc_h" + i)) + "</li>"; }).join("") +
      '</ol><button class="btn primary" data-act="closeModal">' + esc(T("gotIt")) + "</button>");
  }
  function menuModal() {
    var D = window.MindDet, inDet = ui.screen === "det";
    return modalWrap('<h2>' + esc(T("menu")) + '</h2><div class="menu-sec"><b>' + esc(T("language")) + '</b><div class="lang-row">' +
      I.LANGS.map(function (l) { return '<button class="chip' + (l.code === lang ? " active" : "") + '" data-act="pickLang" data-v="' + l.code + '">' + l.native + "</button>"; }).join("") +
      '</div></div><div class="menu-sec"><b>' + esc(T("sound")) + '</b><button class="chip" data-act="sound">' + (soundOn ? "🔊 " + esc(T("on")) : "🔇 " + esc(T("off"))) + "</button></div>" +
      '<button class="btn ghost" data-act="rules">❔ ' + esc(T("howTo")) + "</button>" +
      (inDet && D && D.inRoom() ? '<button class="btn ghost" data-act="d_mpLeave">🚪 ' + esc(T("dm_leave")) + "</button>" : "") +
      (ui.screen !== "title" ? '<button class="btn ghost" data-act="toTitle">🏠 ' + esc(T("mainMenu")) + "</button>" : "") +
      '<button class="btn" data-act="closeModal">' + esc(T("close")) + "</button>");
  }

  /* ---------- toasts, effects, emoji ---------- */
  var toastEl = document.createElement("div"); toastEl.id = "toast"; toastEl.setAttribute("aria-live", "polite"); document.body.appendChild(toastEl);
  var emoEl = document.createElement("div"); emoEl.id = "emofx"; emoEl.setAttribute("aria-hidden", "true"); document.body.appendChild(emoEl);
  var fx = document.createElement("div"); fx.id = "fx"; document.body.appendChild(fx);
  var toastTimer = null;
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
    var pop = ui.emoOpen ? '<div class="emo-pop" role="menu">' + ["👍", "😂", "😱", "🔥", "🤔", "👀", "🕵️", "🔪"].map(function (e) {
      return '<button type="button" class="emo" data-act="emoji" data-v="' + e + '">' + e + "</button>";
    }).join("") + "</div>" : "";
    return '<div class="emo-dock' + (solo === "float" ? " emo-dock-float" : solo ? " emo-dock-solo" : "") + '"><button type="button" class="icon-btn emo-tog" data-act="emoToggle" aria-expanded="' + (ui.emoOpen ? "true" : "false") + '" aria-label="' + esc(T("mpReact")) + '" title="' + esc(T("mpReact")) + '">😀</button>' + pop + "</div>";
  }
  function showEmoji(p, isMe) {
    var d = document.createElement("div"); d.className = "emo-float";
    d.style.left = (10 + Math.random() * 75) + "%";
    d.innerHTML = '<span class="e">' + esc(p.e) + "</span><small>" + esc(isMe ? T("you") : p.name) + "</small>";
    emoEl.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 2600);
  }
  function keypadHTML(val) {
    var keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "✓"];
    return '<div class="kp-display' + (val ? "" : " empty") + '">' + (esc(val) || "—") + '</div><div class="keypad">' +
      keys.map(function (k) { return '<button class="key' + (k === "✓" ? " go" : k === "⌫" ? " del" : "") + '" data-act="key" data-v="' + k + '">' + k + "</button>"; }).join("") + "</div>";
  }

  var lastKey = "", pendingRoom = null;
  function render() {
    var h = "";
    if (ui.screen === "lang" || !lang) h = langPicker();
    else if (ui.screen === "reason" && window.MindReason) h = window.MindReason.screen();
    else if (ui.screen === "det" && window.MindDet) h = window.MindDet.screen();
    else h = titleScreen();
    if (ui.modal === "rules") h += rulesModal();
    else if (ui.modal === "menu") h += menuModal();
    // keep focus/caret of a text input across re-renders
    var ae = document.activeElement, fid = ae && ae.id && ae.tagName === "INPUT" ? ae.id : null, sel = fid ? ae.selectionStart : 0;
    // replay the entry animation only when the screen itself changes (not on live updates)
    var key = ui.screen + "|" + h.slice(0, 260).replace(/\d+/g, "");
    app.classList.toggle("no-anim", key === lastKey); lastKey = key;
    app.innerHTML = h;
    if (fid) { var ne = document.getElementById(fid); if (ne) { ne.focus(); try { ne.setSelectionRange(sel, sel); } catch (e) { /* ignore */ } } }
    if (window.MindDet && ui.screen === "det") window.MindDet.after();
  }

  app.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]");
    if (ui.emoOpen && !e.target.closest(".emo-dock")) { ui.emoOpen = false; if (!el) { render(); return; } }
    if (!el || el.disabled) return;
    var act0 = el.getAttribute("data-act"), v = el.getAttribute("data-v");
    if (act0 === "backdrop") { if (e.target !== el) return; if (ui.modal) { ui.modal = null; render(); return; } if (window.MindDet && ui.screen === "det") window.MindDet.click("d_closeModal", el, e); return; }
    if (act0 !== "key" && act0 !== "r_key" && act0 !== "d_key") sfx("tap");
    var nameIn = document.getElementById("nameIn"); if (nameIn) lsSet(LS.name, nameIn.value.trim().slice(0, 16));
    if (act0.indexOf("r_") === 0 && window.MindReason) { window.MindReason.click(act0, el, e); return; }
    if (act0.indexOf("d_") === 0 && window.MindDet) { window.MindDet.click(act0, el, e); return; }
    if (act0 === "key" && ui.screen === "det" && window.MindDet) { window.MindDet.click("d_key", el, e); return; }
    switch (act0) {
      case "pickLang":
        setLang(v); ui.modal = null;
        if (ui.screen === "lang" || pendingRoom) {
          ui.screen = "title";
          if (pendingRoom && window.MindDet) { ui.screen = "det"; window.MindDet.openRoom(pendingRoom); pendingRoom = null; }
        }
        render(); break;
      case "rules": ui.modal = "rules"; render(); break;
      case "menu": ui.modal = "menu"; render(); break;
      case "closeModal": ui.modal = null; render(); break;
      case "sound": soundOn = !soundOn; lsSet(LS.sound, soundOn ? "1" : "0"); render(); break;
      case "reason": ui.screen = "reason"; render(); break;
      case "det": playDoor(T("dc_mode"), function () { ui.screen = "det"; if (window.MindDet) window.MindDet.open(); render(); }); break;
      case "toTitle": if (window.MindDet) window.MindDet.close(); ui.screen = "title"; ui.modal = null; render(); break;
      case "emoToggle": ui.emoOpen = !ui.emoOpen; render(); break;
      case "emoji": if (window.MindDet) window.MindDet.emoji(v); ui.emoOpen = false; render(); break;
    }
  });
  app.addEventListener("input", function (e) {
    if (e.target && e.target.id === "nameIn") lsSet(LS.name, e.target.value.trim().slice(0, 16));
    if (window.MindDet && ui.screen === "det") window.MindDet.input(e);
  });
  document.addEventListener("keydown", function (e) {
    if (ui.screen === "det" && window.MindDet && window.MindDet.key) window.MindDet.key(e);
  });
  if (FX) FX.init();
  window.MindUI = { T: T, esc: esc, sfx: sfx, toast: toast, effect: effect, burstAt: burstAt, render: render, lsGet: lsGet, lsSet: lsSet, keypadHTML: keypadHTML, fmtClock: fmtClock,
    lang: function () { return lang; }, toTitle: function () { if (window.MindDet) window.MindDet.close(); ui.screen = "title"; render(); }, ui: ui, modalWrap: modalWrap,
    emojiBar: emojiBar, showEmoji: showEmoji, playDoor: playDoor, name: function () { return (lsGet(LS.name) || "").trim(); } };
  // shared team link: ?room=CODE opens Detective Mode's team lobby
  var room = N && N.roomFromUrl();
  if (room && lang && window.MindDet) { ui.screen = "det"; window.MindDet.openRoom(room); }
  else if (room) pendingRoom = room; // open the lobby right after the language is picked
  render();
})();
