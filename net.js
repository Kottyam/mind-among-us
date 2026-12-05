/* ഉള്ളിലെ ശത്രു — real-time multiplayer over Supabase Realtime (broadcast + presence, no tables).
 * Host-authoritative: the host runs logic.js and broadcasts the JSON state; others send actions.
 * Everyone regenerates identical puzzles from the ids in the state (same seed = fair race).
 * The publishable key below is meant to be public; no database tables are used.
 */
(function (root) {
  "use strict";
  var SB_URL = "https://mnmytssuuesjzdzahvve.supabase.co";
  var SB_KEY = "sb_publishable_JSS8UTTqkSFkHN5RHXq8KQ_mglL8gHX";
  var SB_CDN = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js";
  var L = root.MindLogic;
  var CODE_CH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var TICK = 250, SEND_EVERY = 400, LOBBY_EVERY = 2500, HOST_WAIT = 2600;

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  function uid() {
    var u = lsGet("mau_uid");
    if (!u) { u = "u" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); lsSet("mau_uid", u); }
    return u;
  }
  function newCode() { var s = ""; for (var i = 0; i < 5; i++) s += CODE_CH[Math.floor(Math.random() * CODE_CH.length)]; return s; }
  function cleanCode(c) { return String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8); }

  var sbPromise = null;
  function loadSB() {
    if (root.supabase && root.supabase.createClient) return Promise.resolve(root.supabase);
    if (sbPromise) return sbPromise;
    sbPromise = new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = SB_CDN; s.async = true;
      s.onload = function () { root.supabase ? res(root.supabase) : rej(new Error("no supabase")); };
      s.onerror = function () { sbPromise = null; rej(new Error("load failed")); };
      document.head.appendChild(s);
    });
    return sbPromise;
  }

  /* ---------- the multiplayer session ---------- */
  function Session(opts) {
    var me = this;
    me.uid = opts.uid || uid();
    me.name = String(opts.name || "").slice(0, 16);
    me.code = cleanCode(opts.code) || newCode();
    me.cb = opts.cb || {};
    me.status = "connecting";
    me.joinedAt = Date.now();
    me.presence = [];          // [{uid,name,joinedAt}]
    me.lobby = null;           // host-owned: {host, settings, kicked, teamOf, started, seed, v}
    me.games = {};             // team -> state
    me.isHost = false;
    me.lastSent = 0; me.lastLobby = 0; me.dirty = {};
    me.timer = null; me.ch = null; me.client = null;
  }
  Session.prototype.connect = function () {
    var me = this;
    lsSet("mau_room", me.code);
    return loadSB().then(function (sb) {
      me.client = sb.createClient(SB_URL, SB_KEY, { realtime: { params: { eventsPerSecond: 20 } }, auth: { persistSession: false, autoRefreshToken: false } });
      var ch = me.client.channel("mau:" + me.code, { config: { broadcast: { self: false }, presence: { key: me.uid } } });
      me.ch = ch;
      ch.on("presence", { event: "sync" }, function () { me.onPresence(); });
      ch.on("broadcast", { event: "lobby" }, function (m) { me.onLobby(m.payload); });
      ch.on("broadcast", { event: "state" }, function (m) { me.onState(m.payload); });
      ch.on("broadcast", { event: "act" }, function (m) { me.onAct(m.payload); });
      ch.on("broadcast", { event: "res" }, function (m) { if (m.payload && m.payload.to === me.uid && me.cb.res) me.cb.res(m.payload.a, m.payload.r); });
      ch.on("broadcast", { event: "emoji" }, function (m) { if (me.cb.emoji) me.cb.emoji(m.payload); });
      ch.on("broadcast", { event: "hello" }, function () { if (me.isHost) { me.sendLobby(); me.sendStates(true); } });
      return new Promise(function (res, rej) {
        var done = false;
        ch.subscribe(function (s) {
          if (s === "SUBSCRIBED") {
            ch.track({ uid: me.uid, name: me.name, joinedAt: me.joinedAt });
            me.status = "online";
            me.send("hello", { uid: me.uid });
            setTimeout(function () { me.ready = true; me.electHost(); }, HOST_WAIT);
            if (!done) { done = true; res(me); }
            me.changed();
          } else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT" || s === "CLOSED") {
            me.status = "offline"; me.changed();
            if (!done) { done = true; rej(new Error(s)); }
          }
        });
        me.timer = setInterval(function () { me.loop(); }, TICK);
      });
    });
  };
  Session.prototype.send = function (event, payload) {
    if (!this.ch) return;
    try { this.ch.send({ type: "broadcast", event: event, payload: payload }); } catch (e) { /* ignore */ }
  };
  Session.prototype.changed = function () { if (this.cb.change) this.cb.change(); };
  Session.prototype.onPresence = function () {
    var ps = this.ch.presenceState(), list = [];
    Object.keys(ps).forEach(function (k) { var m = ps[k][0]; if (m && m.uid) list.push({ uid: m.uid, name: m.name, joinedAt: m.joinedAt }); });
    list.sort(function (a, b) { return a.joinedAt - b.joinedAt; });
    this.presence = list;
    if (this.ready) this.electHost();
    if (this.isHost) this.syncSeats();
    this.changed();
  };
  Session.prototype.online = function () {
    var k = this.lobby ? this.lobby.kicked : [];
    return this.presence.filter(function (p) { return k.indexOf(p.uid) < 0; });
  };
  Session.prototype.electHost = function () {
    var on = this.online(), me = this;
    if (!on.length) return;
    var cur = this.lobby && this.lobby.host;
    var curOnline = cur && on.some(function (p) { return p.uid === cur; });
    var host = curOnline ? cur : on[0].uid;
    var was = this.isHost;
    this.isHost = host === this.uid;
    if (this.isHost && !was) {
      if (!this.lobby) this.lobby = { host: me.uid, settings: { humanMind: false, teams: false, mode: "story" }, kicked: [], teamOf: {}, started: false, seed: 0, v: 1 };
      this.lobby.host = me.uid; this.lobby.v++;
      this.sendLobby(); this.syncSeats(); this.sendStates(true);
      if (this.cb.host) this.cb.host();
    }
    this.changed();
  };
  Session.prototype.onLobby = function (lb) {
    if (!lb || !lb.host) return;
    if (this.isHost && lb.host !== this.uid) {
      // two hosts (race at start): the lexicographically smaller uid wins
      if (lb.host < this.uid) this.isHost = false; else { this.sendLobby(); return; }
    }
    var wasStarted = this.lobby && this.lobby.started;
    this.lobby = lb; this.ready = true;
    if (lb.kicked.indexOf(this.uid) >= 0) { this.leave(); if (this.cb.kicked) this.cb.kicked(); return; }
    if (!wasStarted && lb.started && this.cb.started) this.cb.started();
    this.changed();
  };
  Session.prototype.onState = function (p) {
    if (p && p.team === "_reset") { this.games = {}; this.changed(); return; }
    if (!p || !p.team || !p.st) return;
    if (this.isHost && p.from !== this.uid) return;
    var st = L.deserialize(p.st);
    if (!st) return;
    this.games[p.team] = st;
    if (this.cb.state) this.cb.state(p.team);
  };
  Session.prototype.myTeam = function () {
    if (!this.lobby || !this.lobby.settings.teams) return "A";
    return this.lobby.teamOf[this.uid] || "A";
  };
  Session.prototype.myGame = function () { return this.games[this.myTeam()] || null; };
  Session.prototype.sendLobby = function () {
    if (!this.isHost || !this.lobby) return;
    this.lastLobby = Date.now();
    this.send("lobby", this.lobby);
  };
  Session.prototype.sendStates = function (force) {
    if (!this.isHost) return;
    var me = this;
    Object.keys(this.games).forEach(function (team) {
      if (!force && !me.dirty[team]) return;
      me.dirty[team] = false;
      me.send("state", { team: team, from: me.uid, st: L.serialize(me.games[team]) });
    });
    this.lastSent = Date.now();
  };
  Session.prototype.loop = function () {
    if (!this.isHost) return;
    var now = Date.now(), me = this;
    if (this.lobby && this.lobby.started) {
      Object.keys(this.games).forEach(function (team) {
        var st = me.games[team], evs = L.tick(st, TICK);
        if (st.status === "playing" || st.status === "perk" || st.status === "accuse") me.dirty[team] = true;
        if (evs.length && me.cb.events) me.cb.events(team, evs);
      });
      if (now - this.lastSent >= SEND_EVERY) this.sendStates(false);
      if (me.cb.tick) me.cb.tick();
    }
    if (now - this.lastLobby >= LOBBY_EVERY) this.sendLobby();
  };
  /* host: make sure every online human has a seat (late joiners take a bot seat; reconnects keep theirs) */
  Session.prototype.syncSeats = function () {
    if (!this.isHost || !this.lobby || !this.lobby.started) return;
    var me = this, on = this.online();
    on.forEach(function (p) {
      var team = me.lobby.settings.teams ? (me.lobby.teamOf[p.uid] || me.smallerTeam()) : "A";
      if (me.lobby.settings.teams && !me.lobby.teamOf[p.uid]) { me.lobby.teamOf[p.uid] = team; me.lobby.v++; me.sendLobby(); }
      var st = me.games[team]; if (!st) return;
      if (!L.humanSeat(st, p.uid)) L.addHuman(st, p.uid, p.name);
    });
    Object.keys(this.games).forEach(function (team) {
      me.games[team].online = on.map(function (p) { return p.uid; });
      me.dirty[team] = true;
    });
  };
  Session.prototype.smallerTeam = function () {
    var c = { A: 0, B: 0 }, tm = this.lobby.teamOf;
    this.online().forEach(function (p) { if (tm[p.uid]) c[tm[p.uid]]++; });
    return c.A <= c.B ? "A" : "B";
  };
  /* ---------- host controls ---------- */
  Session.prototype.setSetting = function (k, v) {
    if (!this.isHost || this.lobby.started) return;
    this.lobby.settings[k] = v; this.lobby.v++;
    if (k === "teams" && v) { var me = this, i = 0; this.online().forEach(function (p) { me.lobby.teamOf[p.uid] = (i++ % 2) ? "B" : "A"; }); this.lobby.settings.humanMind = false; }
    this.sendLobby(); this.changed();
  };
  Session.prototype.start = function (lang) {
    if (!this.isHost || this.lobby.started) return false;
    var me = this, on = this.online(), seed = (Math.floor(Math.random() * 2147483646) + 1) | 0, s = this.lobby.settings;
    var teams = s.teams ? ["A", "B"] : ["A"];
    this.games = {};
    teams.forEach(function (team) {
      var hs = on.filter(function (p) { return !s.teams || (me.lobby.teamOf[p.uid] || "A") === team; }).map(function (p) { return { uid: p.uid, name: p.name }; });
      if (!hs.length) hs = [];
      var st = L.createGame({ lang: lang || "en", seed: seed, mode: s.mode, humans: hs.length ? hs : [{ uid: "_none_" + team, name: "—" }], humanMind: s.humanMind && !s.teams, mp: true });
      st.online = on.map(function (p) { return p.uid; });
      if (st.mode === "endless") L.enterRoom(st);
      me.games[team] = st;
    });
    this.lobby.started = true; this.lobby.seed = seed; this.lobby.v++;
    this.sendLobby(); this.sendStates(true);
    if (this.cb.started) this.cb.started();
    this.changed();
    return true;
  };
  Session.prototype.kick = function (u) {
    if (!this.isHost || u === this.uid) return;
    if (this.lobby.kicked.indexOf(u) < 0) this.lobby.kicked.push(u);
    var me = this;
    Object.keys(this.games).forEach(function (t) { L.kick(me.games[t], u); me.dirty[t] = true; });
    this.lobby.v++; this.sendLobby(); this.syncSeats(); this.changed();
  };
  Session.prototype.restart = function () {
    if (!this.isHost) return;
    this.lobby.started = false; this.lobby.v++; this.games = {};
    this.sendLobby(); this.send("state", { team: "_reset", from: this.uid, st: "" }); this.changed();
  };
  Session.prototype.switchTeam = function () { this.act("team", []); };
  Session.prototype.emoji = function (e) {
    var p = { uid: this.uid, name: this.name, e: e };
    this.send("emoji", p);
    if (this.cb.emoji) this.cb.emoji(p);
  };
  /* ---------- actions ---------- */
  var ACTS = {
    enter: function (st) { return L.enterRoom(st); },
    submit: function (st, a, u) { return L.submitAnswer(st, a[0], a[1], u); },
    claim: function (st, a, u) { return L.claim(st, a[0], u); },
    swap: function (st, a) { return L.swapPuzzle(st, a[0]); },
    skip: function (st, a, u) { return L.useSkip(st, a[0], u); },
    ask: function (st, a, u) { return L.askHelp(st, a[0], a[1], u); },
    tip: function (st, a, u) { return L.tip(st, a[0], a[1], u); },
    mislead: function (st, a, u) { return L.mislead(st, a[0], u); },
    corrupt: function (st, a, u) { return L.corrupt(st, u); },
    unlock: function (st) { return L.unlockChamber(st); },
    tamper: function (st, a, u) { return L.answerTamper(st, a[0], u); },
    tamperSkip: function (st) { return L.skipTamper(st); },
    evidence: function (st, a, u) { return L.solveEvidence(st, a[0], u); },
    toPerk: function (st) { return L.continueToMap(st); },
    perk: function (st, a, u) { return L.pickPerk(st, a[0], u); },
    accuse: function (st, a, u) { return L.accuse(st, a[0], u); },
    deeper: function (st) { return L.goDeeper(st); },
    endRun: function (st) { return L.endRun(st, false); }
  };
  Session.prototype.act = function (a, args) {
    var msg = { uid: this.uid, team: this.myTeam(), a: a, args: args || [] };
    if (this.isHost) return this.apply(msg);
    this.send("act", msg);
    return { ok: true, pending: true };
  };
  Session.prototype.onAct = function (m) {
    if (!this.isHost || !m || !m.uid) return;
    if (this.lobby && this.lobby.kicked.indexOf(m.uid) >= 0) return;
    var r = this.apply(m);
    this.send("res", { to: m.uid, a: m.a, r: r });
  };
  Session.prototype.apply = function (m) {
    if (m.a === "team") {
      if (!this.lobby.started && this.lobby.settings.teams) { this.lobby.teamOf[m.uid] = (this.lobby.teamOf[m.uid] || "A") === "A" ? "B" : "A"; this.lobby.v++; this.sendLobby(); this.changed(); }
      return { ok: true };
    }
    var team = this.lobby && this.lobby.settings.teams ? (this.lobby.teamOf[m.uid] || "A") : "A";
    var st = this.games[team], f = ACTS[m.a];
    if (!st || !f) return { ok: false };
    var r;
    try { r = f(st, m.args || [], m.uid) || { ok: false }; } catch (e) { r = { ok: false, err: String(e && e.message) }; }
    this.dirty[team] = true;
    this.sendStates(false);
    if (this.cb.state) this.cb.state(team);
    return r;
  };
  Session.prototype.leave = function () {
    clearInterval(this.timer); this.timer = null;
    try { if (this.ch) { this.ch.untrack(); this.client.removeChannel(this.ch); } } catch (e) { /* ignore */ }
    this.ch = null; this.status = "left";
    try { localStorage.removeItem("mau_room"); } catch (e) { /* ignore */ }
  };
  Session.prototype.shareUrl = function () {
    var u = root.location.origin + root.location.pathname;
    return u + "?room=" + this.code;
  };
  Session.prototype.nameOf = function (u) {
    for (var i = 0; i < this.presence.length; i++) if (this.presence[i].uid === u) return this.presence[i].name;
    return "";
  };

  root.MindNet = {
    Session: Session, ACTS: ACTS, uid: uid, newCode: newCode, cleanCode: cleanCode, loadSB: loadSB,
    roomFromUrl: function () { var m = /[?&]room=([A-Za-z0-9]+)/.exec(root.location.search); return m ? cleanCode(m[1]) : null; }
  };
})(typeof window !== "undefined" ? window : this);
