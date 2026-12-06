/* Detective Mode v2 — illustrated step renderers (forensic findings, records, glance puzzles). No DOM access:
 * every function returns an HTML/SVG string. Browser: window.MindDetViews (needs MindCase, MindCaseVocab, MindGen). */
(function () {
  "use strict";
  var C = window.MindCase, V = C.V, G = window.MindGen;

  function svg(w, h, body, cls) { return '<svg class="dv ' + (cls || "") + '" viewBox="0 0 ' + w + " " + h + '" width="100%" aria-hidden="true">' + body + "</svg>"; }
  function skin(w, h) { return '<rect x="2" y="2" width="' + (w - 4) + '" height="' + (h - 4) + '" rx="14" fill="#d9a77f"/>'; }
  var BR = "#5b2a6e";
  /* ---------- forensic pictures ---------- */
  function woundSVG(id) {
    var m = {
      knife: '<path d="M26 38 L92 34 Q99 40 92 46 L26 42 Z" fill="#7a1010"/><path d="M26 38 L26 42" stroke="#3a0505" stroke-width="2"/>',
      opener: '<line x1="44" y1="40" x2="78" y2="40" stroke="#7a1010" stroke-width="5" stroke-linecap="round"/>',
      scissors: '<line x1="42" y1="33" x2="72" y2="31" stroke="#7a1010" stroke-width="3.5" stroke-linecap="round"/><line x1="42" y1="48" x2="72" y2="50" stroke="#7a1010" stroke-width="3.5" stroke-linecap="round"/>',
      lamp: '<circle cx="60" cy="40" r="20" fill="none" stroke="' + BR + '" stroke-width="7" opacity=".85"/><circle cx="60" cy="40" r="12" fill="' + BR + '" opacity=".25"/>',
      bat: '<rect x="8" y="29" width="104" height="22" rx="11" fill="' + BR + '" opacity=".7"/>',
      hammer: '<circle cx="60" cy="40" r="9" fill="' + BR + '"/><circle cx="60" cy="40" r="4" fill="#2a0f33"/>',
      statue: '<rect x="44" y="26" width="32" height="28" fill="' + BR + '" opacity=".8"/>',
      pan: '<circle cx="60" cy="40" r="32" fill="' + BR + '" opacity=".55"/>'
    };
    return svg(120, 80, skin(120, 80) + (m[id] || ""), "wound");
  }
  function ligSVG(id) {
    var b = skin(160, 70), s = "";
    if (id === "rope") { s = '<rect x="4" y="30" width="152" height="12" fill="#7a3b2a" opacity=".75"/>'; for (var i = 0; i < 20; i++) s += '<line x1="' + (6 + i * 8) + '" y1="42" x2="' + (12 + i * 8) + '" y2="30" stroke="#3a1a10" stroke-width="2"/>'; }
    else if (id === "shawl") s = '<rect x="4" y="18" width="152" height="34" rx="6" fill="' + BR + '" opacity=".22"/>';
    else s = '<rect x="4" y="34" width="152" height="3" fill="#3a0f0f"/>';
    return svg(160, 70, b + s, "lig");
  }
  function tyreSVG(id) {
    function track(x, w, blocks) { var t = '<rect x="' + x + '" y="4" width="' + w + '" height="92" fill="#3b3026" opacity=".8"/>'; if (blocks) for (var y = 8; y < 92; y += 10) t += '<rect x="' + (x + 2) + '" y="' + y + '" width="' + (w - 4) + '" height="5" fill="#b9a68a"/>'; return t; }
    var s = '<rect x="0" y="0" width="160" height="100" rx="10" fill="#b9a68a"/>';
    if (id === "scooter") s += track(77, 5);
    else if (id === "auto") s += track(36, 7) + track(77, 7) + track(117, 7);
    else if (id === "car") s += track(40, 9) + track(111, 9);
    else if (id === "jeep") s += track(34, 16, true) + track(110, 16, true);
    else s += track(30, 7) + track(40, 7) + track(113, 7) + track(123, 7);
    return svg(160, 100, s, "tyre");
  }
  var TOOL_E = { dupkey: "🔐✨", screwdriver: "🚪〰️", hairpin: "🕳️🔍", cutter: "🪟⭕", hacksaw: "⛓️✂️" };
  function hairSVG(i) {
    var h = V.HAIRS[i], len = 30 + h.len * 30, d = "M10 30";
    for (var x = 10; x < 10 + len * 1.4; x += 6) { var y = 30 + (h.curl === 0 ? 0 : h.curl === 1 ? 6 * Math.sin(x / 9) : 10 * Math.sin(x / 3.5)); d += " L" + x.toFixed(1) + " " + y.toFixed(1); }
    return svg(150, 60, '<rect width="150" height="60" rx="10" fill="#f3ead8"/><path d="' + d + '" fill="none" stroke="' + h.c + '" stroke-width="2.6" stroke-linecap="round"/>', "hair");
  }
  function fibreSVG(i, thread) {
    var f = V.CLOTHS[i], c = f.c, s = '<rect width="120" height="60" rx="8" fill="#f8f4ec"/>';
    if (thread) return svg(120, 60, s + '<path d="M10 40 C30 10 50 55 70 25 S100 35 112 18" fill="none" stroke="' + c + '" stroke-width="3.5" stroke-linecap="round"/>' + patt(f.p, c, 0.35), "fibre");
    return svg(120, 60, '<rect width="120" height="60" rx="8" fill="' + c + '"/>' + patt(f.p, "#000", 0.25), "fibre");
  }
  function patt(p, c, op) {
    var s = '<g stroke="' + c + '" opacity="' + op + '" fill="none" stroke-width="2">', i;
    if (p === "wool") for (i = 0; i < 6; i++) s += '<path d="M0 ' + (6 + i * 10) + ' Q15 ' + (i * 10) + " 30 " + (6 + i * 10) + " T60 " + (6 + i * 10) + " T90 " + (6 + i * 10) + " T120 " + (6 + i * 10) + '"/>';
    else if (p === "denim") for (i = -6; i < 14; i++) s += '<line x1="' + i * 10 + '" y1="60" x2="' + (i * 10 + 40) + '" y2="0"/>';
    else if (p === "silk") s += '<path d="M0 50 Q60 0 120 40" stroke-width="10" stroke="#fff" opacity="1"/>';
    else if (p === "cotton") for (i = 0; i < 12; i++) for (var j = 0; j < 6; j++) s += '<circle cx="' + (5 + i * 10) + '" cy="' + (5 + j * 10) + '" r="1"/>';
    else for (i = 0; i < 12; i++) s += '<line x1="' + i * 10 + '" y1="0" x2="' + i * 10 + '" y2="60"/><line x1="0" y1="' + i * 6 + '" x2="120" y2="' + i * 6 + '"/>';
    return s + "</g>";
  }
  function soleSVG(i, rot, smudge) {
    var s = '<defs><clipPath id="sc' + i + (smudge ? "s" : "") + '"><path d="M50 6 C78 6 82 40 76 70 C72 96 76 120 62 134 C54 142 42 140 36 130 C26 112 30 90 26 70 C20 38 24 6 50 6Z"/></clipPath></defs>';
    s += '<g transform="rotate(' + (rot || 0) + ' 50 72)"><g clip-path="url(#sc' + i + (smudge ? "s" : "") + ')"><rect width="100" height="144" fill="#4a3b2e"/><g stroke="#e8dcc4" fill="none" stroke-width="3">';
    var k;
    if (i === 0) for (k = 0; k < 14; k++) s += '<polyline points="16,' + (10 + k * 10) + " 30," + (4 + k * 10) + " 44," + (10 + k * 10) + " 58," + (4 + k * 10) + " 72," + (10 + k * 10) + " 86," + (4 + k * 10) + '"/>';
    else if (i === 1) for (k = 0; k < 14; k++) for (var j = 0; j < 4; j++) s += '<circle cx="' + (26 + j * 16 + (k % 2) * 8) + '" cy="' + (10 + k * 10) + '" r="3.5"/>';
    else if (i === 2) for (k = 0; k < 14; k++) s += '<line x1="18" y1="' + (8 + k * 10) + '" x2="84" y2="' + (8 + k * 10) + '" stroke-width="5"/>';
    else if (i === 3) for (k = -8; k < 16; k++) s += '<line x1="0" y1="' + k * 12 + '" x2="100" y2="' + (k * 12 + 60) + '"/><line x1="100" y1="' + k * 12 + '" x2="0" y2="' + (k * 12 + 60) + '"/>';
    else for (k = 0; k < 14; k++) s += '<path d="M14 ' + (10 + k * 10) + " Q32 " + (k * 10) + " 50 " + (10 + k * 10) + " T86 " + (10 + k * 10) + '"/>';
    s += "</g></g></g>";
    if (smudge) s += '<rect x="0" y="0" width="100" height="144" fill="url(#smg)"/>';
    return '<svg class="dv sole" viewBox="0 0 100 144" width="100%" aria-hidden="true">' + s + "</svg>";
  }
  function keySVG(t, lock) {
    var pts = "30,30", x0 = 40;
    for (var i = 0; i < 5; i++) { var x = x0 + i * 20, y = 30 + t[i] * 6; pts += " " + x + ",30 " + (x + 5) + "," + y + " " + (x + 15) + "," + y + " " + (x + 20) + ",30"; }
    pts += " 150,30 150,18 30,18";
    if (lock) return svg(170, 70, '<rect x="4" y="4" width="162" height="62" rx="10" fill="#c9a35c"/><polygon points="' + pts + '" fill="#2a2018" transform="translate(-10 4)"/>', "key lock");
    return svg(170, 70, '<circle cx="18" cy="24" r="14" fill="none" stroke="#c9a35c" stroke-width="7"/><polygon points="' + pts + '" fill="#d8b46a" stroke="#8a6a2a" stroke-width="1.5"/>', "key");
  }
  function patSVG(pat, smudge) {
    var P = function (i) { return [20 + (i % 3) * 30, 20 + Math.floor(i / 3) * 30]; }, s = '<rect width="100" height="100" rx="12" fill="' + (smudge ? "#1f2a30" : "#22303a") + '"/>';
    s += '<polyline points="' + pat.map(function (i) { return P(i).join(","); }).join(" ") + '" fill="none" stroke="' + (smudge ? "rgba(220,230,240,.45)" : "#7fd1ff") + '" stroke-width="' + (smudge ? 9 : 4) + '" stroke-linecap="round" stroke-linejoin="round"/>';
    for (var i = 0; i < 9; i++) s += '<circle cx="' + P(i)[0] + '" cy="' + P(i)[1] + '" r="4" fill="#cfd8dc"/>';
    return svg(100, 100, s, "pat");
  }
  function bodySVG(parts, cls) {
    // parts: {head, arms, legs, patch:"front"|"side"}
    var red = "#c0392b", base = "#c99a72";
    var s = '<rect width="220" height="90" rx="12" fill="#e9e2d4"/><rect x="10" y="62" width="200" height="8" fill="#b8ad98"/>';
    s += '<circle cx="34" cy="44" r="14" fill="' + (parts.head ? red : base) + '"/>';
    s += '<rect x="48" y="34" width="80" height="22" rx="10" fill="' + base + '"/>';
    s += '<rect x="60" y="54" width="60" height="7" rx="3" fill="' + (parts.arms ? red : base) + '"/>';
    s += '<rect x="126" y="38" width="80" height="9" rx="4" fill="' + (parts.legs ? red : base) + '"/><rect x="126" y="48" width="80" height="9" rx="4" fill="' + (parts.legs ? red : base) + '"/>';
    if (parts.patch === "front") s += '<ellipse cx="88" cy="36" rx="34" ry="4" fill="' + BR + '" opacity=".75"/><ellipse cx="166" cy="39" rx="30" ry="3" fill="' + BR + '" opacity=".75"/>';
    if (parts.patch === "side") s += '<ellipse cx="88" cy="45" rx="10" ry="9" fill="' + BR + '" opacity=".75"/><ellipse cx="150" cy="44" rx="10" ry="5" fill="' + BR + '" opacity=".75"/>';
    return svg(220, 90, s, "body " + (cls || ""));
  }
  function stomachSVG(stage) {
    var s = '<rect width="140" height="100" rx="12" fill="#f4e7da"/><path d="M40 14 C40 40 20 46 24 70 C28 94 90 98 112 74 C128 56 110 36 86 44 C70 50 66 30 64 14Z" fill="#e8a0a0" stroke="#a5534f" stroke-width="2.5"/>';
    var bits = stage === 0 ? [[56, 66, 9], [74, 72, 10], [90, 62, 8], [64, 80, 8], [84, 82, 7]] : stage === 1 ? [[58, 70, 4], [70, 76, 3.5], [84, 70, 4], [76, 84, 3], [92, 78, 3]] : [];
    s += '<path d="M30 74 C40 92 92 96 108 74 Z" fill="#c9a24a" opacity="' + (stage === 2 ? 0.35 : 0.55) + '"/>';
    bits.forEach(function (b) { s += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="#b5762a" stroke="#6b4214"/>'; });
    return svg(140, 100, s, "stomach");
  }
  function headSVG(side) {
    // top view: attacker (bottom) faces victim (top); wound on victim's left (screen right) or right (screen left)
    var wx = side === 0 ? 112 : 68;
    return svg(180, 150, '<rect width="180" height="150" rx="12" fill="#ece4d6"/><circle cx="90" cy="42" r="26" fill="#c99a72"/><text x="90" y="16" text-anchor="middle" font-size="11" fill="#5a4a3a">🧍 V</text>' +
      '<path d="M84 66 L90 74 L96 66" fill="#c99a72"/><circle cx="' + wx + '" cy="38" r="6" fill="#a01818"/><circle cx="90" cy="118" r="22" fill="#7f8c8d"/><text x="90" y="123" text-anchor="middle" font-size="16">❓</text>' +
      '<path d="M90 94 L90 74" stroke="#555" stroke-width="2" stroke-dasharray="4 3"/>', "head");
  }
  function tableSVG(c, ring, L) {
    var n = ring.length + 1, s = '<rect width="240" height="200" rx="12" fill="#efe6d4"/><circle cx="120" cy="100" r="50" fill="#a87a4a" stroke="#6b4a2a" stroke-width="3"/>';
    var all = ["v"].concat(ring);
    all.forEach(function (who, i) {
      var a = -Math.PI / 2 + 2 * Math.PI * i / n, x = 120 + 76 * Math.cos(a), y = 100 + 76 * Math.sin(a);
      var nm = who === "v" ? "✝ " + C.nameOf(c, "v", L) : C.nameOf(c, who, L);
      s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="13" fill="' + (who === "v" ? "#8e2b2b" : "#3d5a6c") + '"/>';
      s += '<text x="' + x.toFixed(1) + '" y="' + (y + (y < 100 ? -17 : 26)).toFixed(1) + '" text-anchor="middle" font-size="11" fill="#2a1d14">' + esc(nm) + "</text>";
      if (who === "v") s += '<text x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="middle" font-size="12">🍷</text>';
    });
    return svg(240, 200, s, "table");
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; }); }
  function rulerSVG(cm) {
    var W = 320, H = 92, x0 = 12, k = 9;
    var s = '<svg class="ruler" viewBox="0 0 ' + W + " " + H + '" width="100%" aria-hidden="true">';
    var len = cm * k;
    s += '<path d="M' + x0 + ' 30 C' + (x0 + len * 0.05) + " 10 " + (x0 + len * 0.42) + " 12 " + (x0 + len * 0.55) + " 20 C" + (x0 + len * 0.7) + " 26 " + (x0 + len * 0.82) + " 8 " + (x0 + len) + " 22 C" +
      (x0 + len * 1.01) + " 36 " + (x0 + len * 0.8) + " 44 " + (x0 + len * 0.6) + " 38 C" + (x0 + len * 0.42) + " 34 " + (x0 + len * 0.2) + " 48 " + x0 + ' 30Z" class="foot"/>';
    s += '<line x1="' + (x0 + len) + '" y1="4" x2="' + (x0 + len) + '" y2="58" class="mark"/>';
    s += '<rect x="2" y="56" width="' + (W - 4) + '" height="34" rx="3" class="rul"/>';
    for (var i = 0; i <= 33; i++) {
      var x = x0 + i * k, big = i % 5 === 0;
      s += '<line x1="' + x + '" y1="56" x2="' + x + '" y2="' + (big ? 72 : 64) + '" class="tick"/>';
      if (big) s += '<text x="' + x + '" y="85" class="num">' + i + "</text>";
    }
    return s + "</svg>";
  }
  function printSVG(type, size, smudge, rot) {
    size = size || 80;
    var s = '<svg class="fp' + (smudge ? " smudge" : "") + '" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(' + (rot || 0) + ' 50 50)" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">';
    var i;
    if (type === 0) for (i = 0; i < 7; i++) { var r = 6 + i * 5.5; s += '<path d="M' + (50 - r) + ' 92 L' + (50 - r) + " 48 A" + r + " " + r + " 0 0 1 " + (50 + r) + " 48 L" + (50 + r) + ' 92"/>'; }
    else if (type === 1) for (i = 0; i < 7; i++) s += '<ellipse cx="50" cy="50" rx="' + (5 + i * 6) + '" ry="' + (6 + i * 6.4) + '"/>';
    else for (i = 0; i < 8; i++) { var y = 30 + i * 8; s += '<path d="M8 ' + (y + 14) + " Q50 " + (y - 16) + " 92 " + (y + 14) + '"/>'; }
    s += "</g>";
    if (smudge) s += '<rect x="0" y="0" width="100" height="100" fill="url(#smg)"/>';
    return s + "</svg>";
  }

  /* ---------- steps ---------- */
  function rangeLabel(c, i, L, T) { return C.timeOf(c.slots[i], L, T) + " – " + C.timeOf(c.slots[i] + 30, L, T); }
  function timeOpts(c, L, T) { return c.slots.map(function (m, i) { return { v: i, html: "🕰️ " + esc(rangeLabel(c, i, L, T)) }; }); }
  function wOpts(st, L) { return st.opts.map(function (w, i) { return { v: i, html: esc(C.weaponOf(w, L)) }; }); }
  function reasonOpts(st, T) { return st.opts.map(function (id, i) { return { v: i, html: esc(T("dc_o_" + id)) }; }); }
  function report(title, inner) { return '<div class="report"><div class="rp-h">' + esc(title) + "</div>" + inner + "</div>"; }
  function legend(rows) { return '<ul class="legend">' + rows.map(function (r) { return "<li>" + r + "</li>"; }).join("") + "</ul>"; }
  // returns {q, body, opts:[{v, html}], grid}
  function step(c, st, L, T) {
    var vn = C.nameOf(c, "v", L), q = "", body = "", opts = [], grid = false;
    switch (st.k) {
      case "watch":
        q = T("dc_s_watch"); body = report(T("dc_rp_watch"), '<div class="watch">' + G.clockSVG(Math.floor(st.min / 60), st.min % 60, 120) + '<span class="crack">💥</span></div>'); opts = timeOpts(c, L, T); break;
      case "rigor":
        q = T("dc_s_rigor", { t: C.timeOf(st.at, L, T) });
        body = report(T("dc_rp_rigor", { t: C.timeOf(st.at, L, T) }), bodySVG({ head: 1, arms: st.h >= 2, legs: st.h >= 3 }) +
          legend(["🔴 " + esc(T("dc_rg1")), "🔴🔴 " + esc(T("dc_rg2")), "🔴🔴🔴 " + esc(T("dc_rg3"))]));
        opts = timeOpts(c, L, T); break;
      case "stomach":
        q = T("dc_s_stomach");
        body = report(T("dc_rp_stomach"), '<p class="ev">' + st.food + " " + esc(T("dc_meal", { t: C.timeOf(st.meal, L, T) })) + "</p>" + stomachSVG(st.stage) +
          legend([esc(T("dc_stc0")), esc(T("dc_stc1")), esc(T("dc_stc2"))]));
        opts = timeOpts(c, L, T); break;
      case "wound":
        q = T("dc_s_wound"); body = report(T("dc_rp_wound"), woundSVG(V.WEAPONS[st.w].id) + '<p class="ev">' + esc(T("dc_wd_" + V.WEAPONS[st.w].id)) + "</p>"); opts = wOpts(st, L); break;
      case "angle":
        q = T("dc_s_angle");
        body = report(T("dc_rp_angle"), headSVG(st.hand) + '<p class="ev">' + esc(T(st.hand === 0 ? "dc_ang_l" : "dc_ang_r")) + "</p>");
        opts = [{ v: 0, html: "✋ " + esc(T("dc_right")) }, { v: 1, html: "🤚 " + esc(T("dc_left")) }]; break;
      case "tox":
        q = T("dc_s_tox");
        body = report(T("dc_rp_tox"), '<ul class="obs">' + st.syms.map(function (y) { return "<li>" + V.SYMPTOMS[y][0] + " " + esc(V.SYMPTOMS[y][1 + V.li(L)]) + "</li>"; }).join("") + "</ul>") +
          '<div class="chart"><b>' + esc(T("dc_toxChart")) + "</b>" + st.opts.map(function (w) {
            return "<span>" + esc(C.weaponOf(w, L)) + ": " + V.POISON_SYM[V.WEAPONS[w].id].map(function (y) { return V.SYMPTOMS[y][0]; }).join(" ") + "</span>";
          }).join("") + '</div><p class="muted small">' + Object.keys(V.SYMPTOMS).map(function (y) { return V.SYMPTOMS[y][0] + " " + esc(V.SYMPTOMS[y][1 + V.li(L)]); }).join(" · ") + "</p>";
        opts = wOpts(st, L); break;
      case "lig":
        q = T("dc_s_lig"); body = report(T("dc_rp_lig"), ligSVG(V.WEAPONS[st.w].id) + '<p class="ev">' + esc(T("dc_lg_" + V.WEAPONS[st.w].id)) + "</p>"); opts = wOpts(st, L); break;
      case "tool":
        q = T("dc_s_tool"); body = report(T("dc_rp_tool"), '<div class="emo-big">' + TOOL_E[V.WEAPONS[st.w].id] + '</div><p class="ev">' + esc(T("dc_tl_" + V.WEAPONS[st.w].id)) + "</p>"); opts = wOpts(st, L); break;
      case "tyre":
        q = T("dc_s_tyre"); body = report(T("dc_rp_tyre"), tyreSVG(V.WEAPONS[st.w].id) + '<p class="ev">' + esc(T("dc_ty_" + V.WEAPONS[st.w].id)) + "</p>"); opts = wOpts(st, L); break;
      case "scratch":
        q = T("dc_s_scratch"); body = report(T("dc_rp_scratch"), '<div class="emo-big">💅🔬🩸</div><p class="ev">' + esc(T("dc_scr_ev")) + "</p>"); opts = reasonOpts(st, T); break;
      case "staged":
        q = T("dc_s_staged");
        body = report(T("dc_rp_staged"), (st.variant === "lig" ? ligSVG("rope") + ligSVG("cable") : '<div class="emo-big">💊🫙🚫🖐️</div>') + '<p class="ev">' + esc(T("dc_sg_" + st.variant)) + "</p>");
        opts = reasonOpts(st, T); break;
      case "livor":
        q = T("dc_s_livor");
        body = report(T("dc_rp_livor"), bodySVG({ patch: st.side ? "side" : "front" }) + '<p class="ev">' + esc(T("dc_lv_ev" + st.side)) + '</p><p class="muted small">ℹ️ ' + esc(T("dc_lv_info")) + "</p>");
        opts = reasonOpts(st, T); break;
      case "soil":
        q = T("dc_s_soil");
        body = report(T("dc_rp_soil"), '<div class="swatch big" style="background:' + V.SOILS[st.soil].c + '"></div><p class="ev">' + esc(T("dc_soil_ev")) + "</p>");
        opts = st.opts.map(function (pl, i) { return { v: i, html: '<i class="swatch" style="background:' + V.SOILS[st.soils[i]].c + '"></i> ' + esc(C.placeOf(c, pl, L)) + " <small>" + esc(V.SOILS[st.soils[i]].n[V.li(L)]) + "</small>" }; });
        break;
      case "hair":
        q = T("dc_s_hair"); body = report(T("dc_rp_hair"), hairSVG(st.v));
        opts = st.opts.map(function (h, i) { return { v: i, html: hairSVG(h) + "<span>" + esc(V.HAIRS[h].n[V.li(L)]) + "</span>" }; }); grid = true; break;
      case "fibre":
        q = T("dc_s_fibre"); body = report(T("dc_rp_fibre"), fibreSVG(st.v, true));
        opts = st.opts.map(function (f, i) { return { v: i, html: fibreSVG(f) + "<span>" + esc(V.CLOTHS[f].n[V.li(L)]) + "</span>" }; }); grid = true; break;
      case "foot":
        q = T("dc_s_foot"); body = rulerSVG(22 + st.v);
        opts = st.opts.map(function (s, i) { return { v: i, html: "👟 " + (22 + s) + " cm" }; }); grid = true; break;
      case "sole":
        q = T("dc_s_sole"); body = '<div class="print-big sole-big">' + soleSVG(st.v, st.rot, true) + "</div>";
        opts = st.opts.map(function (s, i) { return { v: i, html: soleSVG(s, 0) + "<span>" + esc(V.SOLES[s][V.li(L)]) + "</span>" }; }); grid = true; break;
      case "print":
        q = T("dc_q_print"); body = '<div class="print-big">' + printSVG(st.v, 130, true, st.rot) + "</div>";
        opts = st.opts.map(function (p, i) { return { v: i, html: printSVG(p, 56) + "<span>" + esc(T("dc_pr" + p)) + "</span>" }; }); grid = true; break;
      case "writing":
        q = T("dc_s_writing");
        body = '<div class="note-card"><p class="hw w' + st.v + '">' + esc(T("dc_note_" + st.ctx, { v: vn })) + "</p></div>";
        opts = st.opts.map(function (w, i) { return { v: i, html: '<span class="hw w' + w + '">' + esc(T("dc_wsample")) + "</span><small>" + esc(V.WRITING[w][V.li(L)]) + "</small>" }; }); grid = true; break;
      case "dog":
        q = T("dc_s_dog"); body = report(T("dc_rp_dog"), '<div class="emo-big">' + st.dog + "🔇</div><p class=\"ev\">" + esc(T("dc_dog_ev", { t: rangeLabel(c, c.K, L, T) })) + "</p>"); opts = reasonOpts(st, T); break;
      case "keys":
        q = T("dc_s_keys"); body = report(T("dc_rp_keys"), keySVG(st.lock, true));
        opts = st.opts.map(function (k, i) { return { v: i, html: keySVG(k) }; }); grid = true; break;
      case "seat":
        q = T("dc_s_seat"); body = tableSVG(c, st.ring, L);
        opts = st.opts.map(function (p, i) { return { v: i, html: esc(C.nameOf(c, p[0], L)) + " + " + esc(C.nameOf(c, p[1], L)) }; }); break;
      case "alarm":
        q = T("dc_s_alarm", { item: C.stolenOf(st.item, L) });
        body = '<ol class="alarm-log">' + st.rows.map(function (r) { return "<li><b>" + esc(C.timeOf(r.min, L, T)) + "</b> " + esc(T("dc_al_" + r.ev, { item: C.stolenOf(st.item, L) })) + "</li>"; }).join("") + "</ol>";
        opts = timeOpts(c, L, T); break;
      case "lastmsg":
        q = T("dc_s_lastmsg", { v: vn });
        body = '<div class="chat"><div class="chat-h">📱 ' + esc(vn) + "</div>" + st.msgs.map(function (m) {
          return '<div class="msg"><p>' + esc(T("dc_msg" + m.m)) + "</p><small>" + esc(C.timeOf(m.min, L, T)) + ' <b class="' + (m.read ? "read" : "unread") + '">✓✓</b></small></div>';
        }).join("") + '<p class="muted small">' + '<b class="read">✓✓</b> ' + esc(T("dc_read")) + ' · <b class="unread">✓✓</b> ' + esc(T("dc_unread")) + "</p></div>";
        opts = timeOpts(c, L, T); break;
      case "pattern":
        q = T("dc_s_pattern"); body = '<div class="print-big">' + patSVG(st.pat, true) + "</div>";
        opts = st.opts.map(function (p, i) { return { v: i, html: patSVG(p) }; }); grid = true; break;
      case "money": {
        var mx = Math.max.apply(null, st.rows.map(function (r) { return r.debt; }));
        q = T("dc_s_money"); body = '<div class="bars">' + st.rows.map(function (r) {
          return '<div class="bar-row"><span>' + esc(C.nameOf(c, r.s, L)) + '</span><i style="width:' + Math.round(100 * r.debt / (mx + 1)) + '%"></i><small>₹' + r.debt + "0,000</small></div>";
        }).join("") + "</div>";
        opts = st.opts.map(function (s, i) { return { v: i, html: esc(C.nameOf(c, s, L)) }; }); break;
      }
    }
    return { q: q, body: body, opts: opts, grid: grid };
  }
  function traitCell(t, v, L, T) {
    if (t === "sole") return '<span class="mini">' + soleSVG(v, 0) + "</span>";
    if (t === "cloth") return '<i class="swatch" style="background:' + V.CLOTHS[v].c + '"></i> ' + esc(C.traitText(t, v, L, T));
    if (t === "hair") return '<i class="swatch" style="background:' + V.HAIRS[v].c + '"></i> ' + esc(C.traitText(t, v, L, T));
    if (t === "writing") return '<span class="hw w' + v + '">Aa</span>';
    if (t === "scr") return v ? "🩹" : "–";
    return esc(C.traitText(t, v, L, T));
  }
  window.MindDetViews = { step: step, traitCell: traitCell, printSVG: printSVG, rulerSVG: rulerSVG, rangeLabel: rangeLabel, soleSVG: soleSVG };
})();
