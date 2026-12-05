/* ഉള്ളിലെ ശത്രു — Detective team play over Supabase Realtime (broadcast + presence, no tables).
 * Co-op event log: every player regenerates the same case from the shared seed (case.js), so only
 * small events travel: solved tasks, cross-outs, tamper, accusations. The earliest-joined player is
 * host: owns the lobby (seed, level, start time, secret accomplice) and replays the log to late joiners.
 * The publishable key below is meant to be public; no database tables are used. */
(function (root) {
  "use strict";
  var SB_URL = "https://mnmytssuuesjzdzahvve.supabase.co";
  var SB_KEY = "sb_publishable_JSS8UTTqkSFkHN5RHXq8KQ_mglL8gHX";
  var SB_CDN = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js";
  var CODE_CH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var HOST_WAIT = 2200, BEAT = 3000;

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  function uid() {
    var u = lsGet("mau_uid");
    if (!u) { u = "u" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); lsSet("mau_uid", u); }
    return u;
  }
  function newCode() { var s = ""; for (var i = 0; i < 5; i++) s += CODE_CH[Math.floor(Math.random() * CODE_CH.length)]; return s; }
  function cleanCode(c) { return String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8); }
  function roomFromUrl() { try { return cleanCode(new URLSearchParams(location.search).get("room")); } catch (e) { return ""; } }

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

  /* pure reducer: event log -> shared case state (also used by tests) */
  function reduce(log, killer, maxWrong) {
    var s = { done: {}, by: {}, marks: {}, tamper: {}, wrong: 0, accusations: [], result: null };
    var evs = log.slice().sort(function (a, b) { return a.t - b.t || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); });
    evs.forEach(function (e) {
      if (s.result) return;
      if (e.type === "solve") { if (!s.done[e.task]) { s.done[e.task] = true; s.by[e.task] = e.name; } }
      else if (e.type === "mark") s.marks[e.s] = !!e.on;
      else if (e.type === "tamper") s.tamper[e.task] = e.until;
      else if (e.type === "accuse") {
        s.accusations.push(e);
        if (e.who === killer) s.result = { ok: true, acc: e };
        else { s.wrong++; s.marks[e.who] = true; if (s.wrong >= maxWrong) s.result = { ok: false, acc: e }; }
      }
    });
    return s;
  }

  function Session(opts) {
    this.uid = opts.uid || uid();
    this.name = String(opts.name || "").slice(0, 16);
    this.code = cleanCode(opts.code) || newCode();
    this.cb = opts.cb || {};
    this.status = "connecting";
    this.joinedAt = Date.now();
    this.presence = [];
    this.lobby = null;      // {host, gen, started, seed, level, startedAt, accOn, accUid, v}
    this.log = [];          // events of the current gen
    this.seen = {};
    this.isHost = false; this.ready = false; this.n = 0;
    this.ch = null; this.client = null; this.timer = null;
  }
  Session.prototype.connect = function () {
    var me = this;
    return loadSB().then(function (sb) {
      me.client = sb.createClient(SB_URL, SB_KEY, { realtime: { params: { eventsPerSecond: 20 } }, auth: { persistSession: false, autoRefreshToken: false } });
      var ch = me.client.channel("mau-det:" + me.code, { config: { broadcast: { self: false }, presence: { key: me.uid } } });
      me.ch = ch;
      ch.on("presence", { event: "sync" }, function () { me.onPresence(); });
      ch.on("broadcast", { event: "lobby" }, function (m) { me.onLobby(m.payload); });
      ch.on("broadcast", { event: "ev" }, function (m) { me.onEv(m.payload, true); });
      ch.on("broadcast", { event: "sync" }, function (m) { me.onSync(m.payload); });
      ch.on("broadcast", { event: "emoji" }, function (m) { if (me.cb.emoji) me.cb.emoji(m.payload); });
      ch.on("broadcast", { event: "hello" }, function () { if (me.isHost) me.sendSync(); });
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
        me.timer = setInterval(function () { if (me.isHost && me.lobby) me.send("lobby", me.lobby); }, BEAT);
      });
    });
  };
  Session.prototype.send = function (event, payload) { if (!this.ch) return; try { this.ch.send({ type: "broadcast", event: event, payload: payload }); } catch (e) { /* ignore */ } };
  Session.prototype.changed = function () { if (this.cb.change) this.cb.change(); };
  Session.prototype.onPresence = function () {
    var ps = this.ch.presenceState(), list = [];
    Object.keys(ps).forEach(function (k) { var m = ps[k][0]; if (m && m.uid) list.push({ uid: m.uid, name: m.name, joinedAt: m.joinedAt }); });
    list.sort(function (a, b) { return a.joinedAt - b.joinedAt || (a.uid < b.uid ? -1 : 1); });
    var before = this.presence.map(function (p) { return p.uid; });
    this.presence = list;
    var me = this;
    list.forEach(function (p) { if (before.length && before.indexOf(p.uid) < 0 && p.uid !== me.uid && me.cb.joined) me.cb.joined(p); });
    if (this.ready) this.electHost();
    this.changed();
  };
  Session.prototype.electHost = function () {
    var on = this.presence; if (!on.length) return;
    var cur = this.lobby && this.lobby.host, curOn = cur && on.some(function (p) { return p.uid === cur; });
    var host = curOn ? cur : on[0].uid, was = this.isHost;
    this.isHost = host === this.uid;
    if (this.isHost && !was) {
      if (!this.lobby) this.lobby = { host: this.uid, gen: 1, started: false, seed: "", level: 1, startedAt: 0, accOn: false, accUid: null, v: 1 };
      this.lobby.host = this.uid; this.lobby.hostAt = this.joinedAt; this.lobby.v++;
      this.sendLobby(); this.sendSync();
    }
    this.changed();
  };
  Session.prototype.sendLobby = function () { if (this.lobby) this.send("lobby", this.lobby); };
  Session.prototype.sendSync = function () { if (this.lobby) this.send("sync", { lobby: this.lobby, log: this.log }); };
  Session.prototype.onLobby = function (lb) {
    if (!lb || !lb.host) return;
    if (this.isHost && lb.host !== this.uid) {
      // two hosts (split presence view): the earlier joiner keeps it, uid breaks ties
      var at = lb.hostAt || 0, theyWin = at < this.joinedAt || (at === this.joinedAt && lb.host < this.uid);
      if (theyWin) this.isHost = false; else { this.sendLobby(); return; }
    }
    var prev = this.lobby;
    if (prev && prev.gen === lb.gen && prev.v > lb.v && prev.host === lb.host) return;
    if (!prev || prev.gen !== lb.gen) { this.log = []; this.seen = {}; }
    var wasStarted = prev && prev.started && prev.gen === lb.gen;
    this.lobby = lb; this.ready = true;
    if (!wasStarted && lb.started && this.cb.started) this.cb.started();
    this.changed();
  };
  Session.prototype.onSync = function (p) {
    if (!p || !p.lobby) return;
    this.onLobby(p.lobby);
    var me = this;
    (p.log || []).forEach(function (e) { me.onEv(e, false); });
    this.changed();
  };
  Session.prototype.onEv = function (e, live) {
    if (!e || !e.id || this.seen[e.id]) return;
    if (this.lobby && e.gen !== this.lobby.gen) return;
    this.seen[e.id] = 1; this.log.push(e);
    if (live && this.cb.event) this.cb.event(e);
    this.changed();
  };
  Session.prototype.push = function (e) {
    if (!this.lobby) return;
    e.id = this.uid + ":" + (++this.n) + ":" + Date.now().toString(36);
    e.t = Date.now(); e.gen = this.lobby.gen; e.by = this.uid; e.name = e.name || this.name;
    this.seen[e.id] = 1; this.log.push(e);
    this.send("ev", e);
    this.changed();
  };
  Session.prototype.setAcc = function (on) { if (!this.isHost) return; this.lobby.accOn = !!on; this.lobby.v++; this.sendLobby(); this.changed(); };
  Session.prototype.start = function (level) {
    if (!this.isHost) return;
    var lb = this.lobby, ids = this.presence.map(function (p) { return p.uid; });
    lb.seed = "room:" + this.code + ":" + lb.gen + ":" + Math.random().toString(36).slice(2, 8);
    lb.level = Math.max(1, level | 0); lb.started = true; lb.startedAt = Date.now();
    lb.accUid = lb.accOn && ids.length >= 3 ? ids[Math.floor(Math.random() * ids.length)] : null;
    lb.v++; this.log = []; this.seen = {};
    this.sendLobby();
    if (this.cb.started) this.cb.started();
    this.changed();
  };
  Session.prototype.again = function () {
    if (!this.isHost) return;
    var lb = this.lobby; lb.gen++; lb.started = false; lb.seed = ""; lb.accUid = null; lb.v++;
    this.log = []; this.seen = {};
    this.sendLobby(); this.changed();
  };
  Session.prototype.emoji = function (e) { var p = { uid: this.uid, name: this.name, e: e }; this.send("emoji", p); if (this.cb.emoji) this.cb.emoji(p); };
  Session.prototype.nameOf = function (u) { var p = this.presence.filter(function (x) { return x.uid === u; })[0]; return p ? p.name : ""; };
  Session.prototype.shareUrl = function () { return location.origin + location.pathname + "?room=" + this.code; };
  Session.prototype.leave = function () {
    clearInterval(this.timer);
    try { if (this.ch) { this.ch.untrack(); this.client.removeChannel(this.ch); } } catch (e) { /* ignore */ }
    this.ch = null; this.status = "left";
  };

  root.MindNet = { Session: Session, reduce: reduce, uid: uid, newCode: newCode, cleanCode: cleanCode, loadSB: loadSB, roomFromUrl: roomFromUrl, SB_URL: SB_URL, SB_KEY: SB_KEY };
  if (typeof module === "object" && module.exports) module.exports = root.MindNet;
})(typeof window !== "undefined" ? window : globalThis);
