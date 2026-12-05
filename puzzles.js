/* ഉള്ളിലെ ശത്രു — puzzle bank.
 * Language-neutral puzzles (numbers, symbols, SVG, memory) are shared by every language.
 * Riddles / word puzzles have per-language text. Scrambles are per-language real words.
 * Works in browser (window.MindPuzzles) and Node (require).
 */
(function (root, factory) {
  var I = (typeof module === "object" && module.exports) ? require("./i18n.js") : root.MindI18n;
  if (typeof module === "object" && module.exports) module.exports = factory(I);
  else root.MindPuzzles = factory(I);
})(typeof globalThis !== "undefined" ? globalThis : this, function (I) {
  "use strict";
  var LANG_CODES = ["en", "ml", "ta", "te", "kn"];
  var GOLD = "#e8c49a", RED = "#e0604c", DIM = "#8a7a66";

  /* ---------- SVG helpers ---------- */
  function shapeSVG(kind, color, rot) {
    color = color || GOLD; rot = rot || 0;
    var tf = rot ? ' transform="rotate(' + rot + ' 24 24)"' : "";
    var st = ' fill="none" stroke="' + color + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var b = '<svg viewBox="0 0 48 48" aria-hidden="true"><g' + tf + ">";
    var e = "</g></svg>";
    if (kind === "tri") return b + '<polygon points="24,8 40,38 8,38"' + st + "/>" + e;
    if (kind === "sq") return b + '<rect x="11" y="11" width="26" height="26"' + st + "/>" + e;
    if (kind === "cir") return b + '<circle cx="24" cy="24" r="14"' + st + "/>" + e;
    if (kind === "hex") return b + '<polygon points="24,7 39,15 39,33 24,41 9,33 9,15"' + st + "/>" + e;
    if (kind === "star") return b + '<polygon points="24,6 29,18 42,19 32,27 35,40 24,33 13,40 16,27 6,19 19,18"' + st + "/>" + e;
    if (kind === "arrow") return b + '<line x1="24" y1="38" x2="24" y2="11"' + st + '/><polyline points="14,20 24,10 34,20"' + st + "/>" + e;
    if (kind === "flag") return b + '<line x1="14" y1="8" x2="14" y2="40"' + st + '/><polygon points="14,9 36,16 14,23"' + st + "/>" + e;
    if (kind === "moon") return b + '<path d="M30 10a15 15 0 1 0 8 27A12 12 0 1 1 30 10z"' + st + "/>" + e;
    if (kind === "key") return b + '<circle cx="15" cy="24" r="7"' + st + '/><line x1="22" y1="24" x2="40" y2="24"' + st + '/><line x1="34" y1="24" x2="34" y2="31"' + st + '/><line x1="39" y1="24" x2="39" y2="30"' + st + "/>" + e;
    return b + '<circle cx="24" cy="24" r="6" fill="' + color + '"/>' + e;
  }
  function oddGridHTML(items) {
    var L = ["A", "B", "C", "D"];
    return '<div class="vis-grid">' + items.map(function (it, i) {
      return '<div class="vis-cell"><span class="vis-lbl">' + L[i] + "</span>" + shapeSVG(it[0], it[1] || GOLD, it[2] || 0) + "</div>";
    }).join("") + "</div>";
  }
  function clockSVG(h, m, size) {
    size = size || 120;
    var ha = ((h % 12) * 30 + m * 0.5) * Math.PI / 180, ma = m * 6 * Math.PI / 180;
    var ticks = "";
    for (var i = 0; i < 12; i++) {
      var a = i * 30 * Math.PI / 180, r1 = i % 3 === 0 ? 39 : 42;
      ticks += '<line x1="' + (50 + r1 * Math.sin(a)).toFixed(1) + '" y1="' + (50 - r1 * Math.cos(a)).toFixed(1) + '" x2="' + (50 + 46 * Math.sin(a)).toFixed(1) + '" y2="' + (50 - 46 * Math.cos(a)).toFixed(1) + '" stroke="' + GOLD + '" stroke-width="' + (i % 3 === 0 ? 3 : 1.5) + '"/>';
    }
    return '<svg class="clock" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle cx="50" cy="50" r="48" fill="#15110d" stroke="' + GOLD + '" stroke-width="2"/>' + ticks +
      '<line x1="50" y1="50" x2="' + (50 + 26 * Math.sin(ha)).toFixed(1) + '" y2="' + (50 - 26 * Math.cos(ha)).toFixed(1) + '" stroke="' + GOLD + '" stroke-width="4.5" stroke-linecap="round"/>' +
      '<line x1="50" y1="50" x2="' + (50 + 38 * Math.sin(ma)).toFixed(1) + '" y2="' + (50 - 38 * Math.cos(ma)).toFixed(1) + '" stroke="' + RED + '" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="50" cy="50" r="3" fill="' + GOLD + '"/></svg>';
  }
  var PIPS = { 1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [3, 1], [1, 3], [3, 3]], 5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], 6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]] };
  function diceSVG(a, b) {
    function die(x, n) {
      var s = '<rect x="' + x + '" y="10" width="60" height="60" rx="10" fill="#15110d" stroke="' + GOLD + '" stroke-width="2.5"/>';
      PIPS[n].forEach(function (p) { s += '<circle cx="' + (x + p[0] * 15) + '" cy="' + (10 + p[1] * 15) + '" r="5.5" fill="' + GOLD + '"/>'; });
      return s;
    }
    return '<svg class="vis-diagram" viewBox="0 0 160 80" aria-hidden="true">' + die(10, a) + die(90, b) + "</svg>";
  }
  function figureSVG(kind) {
    var st = ' fill="none" stroke="' + GOLD + '" stroke-width="2.2"';
    var s = '<svg class="vis-diagram" viewBox="0 0 160 110" aria-hidden="true">';
    var A = "80,10", T = '<polygon points="80,10 145,100 15,100"' + st + "/>";
    if (kind === "tri_1") s += T + '<line x1="80" y1="10" x2="80" y2="100"' + st + "/>";
    else if (kind === "tri_2") s += T + '<line x1="80" y1="10" x2="58" y2="100"' + st + '/><line x1="80" y1="10" x2="102" y2="100"' + st + "/>";
    else if (kind === "tri_3") s += T + '<line x1="80" y1="10" x2="48" y2="100"' + st + '/><line x1="80" y1="10" x2="80" y2="100"' + st + '/><line x1="80" y1="10" x2="112" y2="100"' + st + "/>";
    else if (kind === "tri_mid") s += T + '<line x1="80" y1="10" x2="80" y2="100"' + st + '/><line x1="47.5" y1="55" x2="112.5" y2="55"' + st + "/>";
    else if (kind === "sq_x") s += '<rect x="35" y="10" width="90" height="90"' + st + '/><line x1="35" y1="10" x2="125" y2="100"' + st + '/><line x1="125" y1="10" x2="35" y2="100"' + st + "/>";
    else if (kind === "grid2") s += '<rect x="35" y="10" width="90" height="90"' + st + '/><line x1="80" y1="10" x2="80" y2="100"' + st + '/><line x1="35" y1="55" x2="125" y2="55"' + st + "/>";
    else if (kind === "grid3") s += '<rect x="35" y="10" width="90" height="90"' + st + '/><line x1="65" y1="10" x2="65" y2="100"' + st + '/><line x1="95" y1="10" x2="95" y2="100"' + st + '/><line x1="35" y1="40" x2="125" y2="40"' + st + '/><line x1="35" y1="70" x2="125" y2="70"' + st + "/>";
    void A;
    return s + "</svg>";
  }

  /* ---------- Neutral bank ---------- */
  var N = [];
  function add(p) { N.push(p); }
  // sequences [body, answer, difficulty]
  [["2, 4, 8, ?, 32", "16", 1], ["3, 6, 9, ?, 15", "12", 1], ["64, 32, 16, ?, 4", "8", 1], ["7, 14, ?, 56, 112", "28", 1],
   ["1, 4, 9, 16, ?", "25", 1], ["5, 10, 20, 40, ?", "80", 1], ["81, 27, 9, ?, 1", "3", 1], ["1, 3, 6, 10, 15, ?", "21", 1],
   ["99, 88, 77, ?, 55", "66", 1], ["100, 90, 81, 73, ?", "66", 2], ["1, 1, 2, 3, 5, 8, ?", "13", 2], ["2, 3, 5, 7, 11, ?", "13", 2],
   ["1, 8, 27, ?, 125", "64", 2], ["2, 6, 12, 20, ?", "30", 2], ["3, 5, 9, 17, ?", "33", 2], ["4, 9, 19, 39, ?", "79", 2],
   ["6, 11, 21, 41, ?", "81", 2], ["1, 2, 4, 7, 11, 16, ?", "22", 2], ["1, 2, 6, 24, ?", "120", 3], ["2, 5, 10, 17, 26, ?", "37", 3],
   ["0, 3, 8, 15, 24, ?", "35", 3], ["1, 4, 13, 40, ?", "121", 3], ["10, 13, 19, 28, 40, ?", "55", 3], ["2, 12, 36, 80, ?", "150", 3]
  ].forEach(function (r, i) { add({ id: "seq" + (i + 1), cat: "sequence", d: r[2], type: "keypad", q: "q_seq", body: r[0], ans: r[1] }); });
  // arithmetic
  [["7 × 8 − 9 = ?", "47", 1], ["12 + 15 × 2 = ?", "42", 1], ["(18 + 6) ÷ 4 = ?", "6", 1], ["25 × 4 − 37 = ?", "63", 1],
   ["144 ÷ 12 + 13 = ?", "25", 1], ["200 × 15 ÷ 100 = ?", "30", 1], ["37 × 3 = ?", "111", 1], ["9² − 4² = ?", "65", 2],
   ["3 × (17 − 9) + 6 = ?", "30", 2], ["1 + 2 + 3 + … + 10 = ?", "55", 2], ["13 × 13 − 69 = ?", "100", 2], ["999 + 99 + 9 = ?", "1107", 2],
   ["½ × 64 + ¼ × 64 = ?", "48", 2], ["7 × 6 × 5 ÷ 10 = ?", "21", 2], ["2⁵ + 5² = ?", "57", 3], ["11 × 11 × 11 = ?", "1331", 3],
   ["1000 − 7 × 99 = ?", "307", 3], ["(45 − 5) ÷ 8 × 9 = ?", "45", 3]
  ].forEach(function (r, i) { add({ id: "calc" + (i + 1), cat: "math", d: r[2], type: "keypad", q: "q_calc", body: r[0], ans: r[1] }); });
  // symbol algebra
  [["🔺 + 🔺 = 10<br>🔺 + ⬛ = 12<br>⬛ = ?", "7", 1], ["🍎 + 🍎 + 🍎 = 30<br>🍌 + 🍌 = 🍎<br>🍎 + 🍌 = ?", "15", 1],
   ["⭐ × 3 = 18<br>⭐ + 🌙 = 10<br>🌙 × ⭐ = ?", "24", 2], ["🔑 + 🔒 = 9<br>🔑 − 🔒 = 3<br>🔑 × 🔒 = ?", "18", 2],
   ["🕯️ × 🕯️ = 49<br>🕯️ + 💀 = 12<br>💀 × 2 = ?", "10", 2], ["👁️ + 👁️ = 👄<br>👄 + 👁️ = 15<br>👄 × 👁️ = ?", "50", 2],
   ["⚙️ + ⚙️ + ⚙️ = 21<br>⚙️ × 🔩 = 28<br>🔩 + ⚙️ × 2 = ?", "18", 3], ["🎲 − 🎯 = 2<br>🎲 + 🎯 = 14<br>🎲 × 🎲 = ?", "64", 3]
  ].forEach(function (r, i) { add({ id: "sym" + (i + 1), cat: "logic", d: r[2], type: "keypad", q: "q_sym", body: r[0], ans: r[1] }); });
  // codes
  [["q_binary", "1010₂", "10", 1], ["q_binary", "1111₂", "15", 2], ["q_binary", "10011₂", "19", 2], ["q_binary", "110010₂", "50", 3],
   ["q_roman", "XIV + VI = ?", "20", 1], ["q_roman", "XL − IX = ?", "31", 2], ["q_roman", "MMXXVI = ?", "2026", 2], ["q_roman", "XC + XI = ?", "101", 3],
   ["q_code", "246 → 642<br>135 → 531<br>708 → ?", "807", 1], ["q_code", "2 → 4<br>3 → 9<br>4 → 16<br>12 → ?", "144", 1],
   ["q_code", "A=1, B=2, C=3 …<br>CAB → 312<br>BAD → ?", "214", 1], ["q_code", "12 → 3<br>345 → 12<br>999 → ?", "27", 2],
   ["q_code", "3 → 10<br>5 → 26<br>7 → 50<br>9 → ?", "82", 3], ["q_code", "A=1, B=2, C=3 …<br>ABC → 6<br>CAT → ?", "24", 3]
  ].forEach(function (r, i) { add({ id: "code" + (i + 1), cat: "cipher", d: r[3], type: "keypad", q: r[0], body: r[1], ans: r[2] }); });
  // clocks [h, m, d]
  [[3, 0, 1], [6, 30, 1], [9, 15, 2], [12, 45, 2], [4, 20, 2], [7, 50, 3], [10, 10, 2], [2, 35, 3]
  ].forEach(function (r, i) { add({ id: "clk" + (i + 1), cat: "clock", d: r[2], type: "keypad", q: "q_clock", body: clockSVG(r[0], r[1], 140), ans: String(r[0] * 100 + r[1]) }); });
  // visual odd-one-out (choice, fixed A-D labels, canonical answer index given)
  [[[["tri"], ["tri"], ["tri"], ["sq"]], 3, 1], [[["arrow"], ["arrow"], ["arrow", GOLD, 180], ["arrow"]], 2, 1],
   [[["star"], ["star", RED], ["star"], ["star"]], 1, 1], [[["sq"], ["sq", GOLD, 45], ["sq"], ["sq"]], 1, 2],
   [[["moon"], ["moon"], ["moon"], ["moon", GOLD, 180]], 3, 2], [[["tri", GOLD, 180], ["tri"], ["tri", GOLD, 180], ["tri", GOLD, 180]], 1, 2],
   [[["flag"], ["flag"], ["flag", GOLD, 0], ["flag", GOLD, 90]], 3, 2], [[["key", GOLD, 0], ["key", GOLD, 0], ["key", GOLD, 180], ["key", GOLD, 0]], 2, 3]
  ].forEach(function (r, i) {
    add({ id: "odd" + (i + 1), cat: "visual", d: r[2], type: "choice", q: "q_odd", body: oddGridHTML(r[0]), opts: ["A", "B", "C", "D"], ans: String(r[1]), fixed: true });
  });
  // counting
  [["tri_1", "3", 1, "q_count_tri"], ["tri_2", "6", 2, "q_count_tri"], ["tri_3", "10", 3, "q_count_tri"], ["tri_mid", "6", 3, "q_count_tri"],
   ["sq_x", "8", 2, "q_count_tri"], ["grid2", "5", 1, "q_count_sq"], ["grid3", "14", 3, "q_count_sq"]
  ].forEach(function (r, i) { add({ id: "cnt" + (i + 1), cat: "visual", d: r[2], type: "keypad", q: r[3], body: figureSVG(r[0]), ans: r[1] }); });
  [[5, 6, 1], [3, 4, 1], [6, 2, 1]].forEach(function (r, i) {
    add({ id: "dice" + (i + 1), cat: "visual", d: r[2], type: "keypad", q: "q_dots", body: diceSVG(r[0], r[1]), ans: String(r[0] + r[1]) });
  });
  // memory
  [["4 7 2 9", 2600, "q_mem_code", "4729", 1], ["8 3 6 1 5", 2800, "q_mem_third", "6", 2], ["3 9 4 2", 2600, "q_mem_sum", "18", 2],
   ["7 1 8 3 6", 2800, "q_mem_max", "8", 1], ["5 2 8", 2200, "q_mem_reverse", "825", 1], ["6 0 3 9 1 7", 3400, "q_mem_code", "603917", 3],
   ["9 5 1 8", 2600, "q_mem_sum", "23", 2], ["2 9 4 7 1 6 3", 3600, "q_mem_third", "4", 3]
  ].forEach(function (r, i) { add({ id: "mem" + (i + 1), cat: "memory", d: r[4], type: "keypad", q: r[2], body: "", mem: { show: r[0], ms: r[1] }, ans: r[3] }); });
  [["🔑 🕯️ 💀 🌙", 2600, "q_mem_second", ["🕯️", "🔑", "💀", "🌙"], 1], ["⬆️ ➡️ ⬇️ ⬅️ ⬆️ ➡️", 3000, "q_mem_last", ["➡️", "⬆️", "⬇️", "⬅️"], 2],
   ["🔺 🟦 🟢 ⭐", 2600, "q_mem_order", ["🔺🟦🟢⭐", "🔺🟢🟦⭐", "🟦🔺🟢⭐", "🔺🟦⭐🟢"], 2]
  ].forEach(function (r, i) { add({ id: "memc" + (i + 1), cat: "memory", d: r[4], type: "choice", q: r[2], body: "", mem: { show: r[0], ms: r[1] }, opts: r[3], ans: "0" }); });

  /* ---------- Per-language concept puzzles ----------
   * t[lang] = [question-or-word, correctOption, wrong1, wrong2, wrong3]  (canonical option 0 is correct)
   */
  var C = [];
  function concept(id, cat, d, q, t) { C.push({ id: id, cat: cat, d: d, q: q, t: t }); }
  concept("r_shadow", "riddle", 1, null, {
    en: ["In sunlight I follow you everywhere, but in darkness I vanish. What am I?", "Shadow", "Wind", "Sound", "Dream"],
    ml: ["വെയിലത്ത് ഞാൻ നിന്റെ പിന്നാലെ എല്ലായിടത്തും വരും, ഇരുട്ടിൽ മാഞ്ഞുപോകും. ഞാൻ ആര്?", "നിഴൽ", "കാറ്റ്", "ശബ്ദം", "സ്വപ്നം"],
    ta: ["வெயிலில் நான் உங்களை எங்கும் பின்தொடர்வேன், இருட்டில் மறைந்துவிடுவேன். நான் யார்?", "நிழல்", "காற்று", "ஒலி", "கனவு"],
    te: ["ఎండలో నేను మీ వెంటే ఎక్కడికైనా వస్తాను, చీకటిలో మాయమవుతాను. నేను ఎవరు?", "నీడ", "గాలి", "శబ్దం", "కల"],
    kn: ["ಬಿಸಿಲಿನಲ್ಲಿ ನಾನು ನಿಮ್ಮನ್ನು ಎಲ್ಲೆಡೆ ಹಿಂಬಾಲಿಸುತ್ತೇನೆ, ಕತ್ತಲಲ್ಲಿ ಮಾಯವಾಗುತ್ತೇನೆ. ನಾನು ಯಾರು?", "ನೆರಳು", "ಗಾಳಿ", "ಶಬ್ದ", "ಕನಸು"] });
  concept("r_candle", "riddle", 1, null, {
    en: ["The longer I burn, the shorter I become. What am I?", "Candle", "Rope", "River", "Mountain"],
    ml: ["കത്തുംതോറും ഞാൻ ചെറുതായിക്കൊണ്ടിരിക്കും. ഞാൻ ആര്?", "മെഴുകുതിരി", "കയർ", "പുഴ", "മല"],
    ta: ["எரிய எரிய நான் சிறியதாகிக்கொண்டே போவேன். நான் யார்?", "மெழுகுவர்த்தி", "கயிறு", "ஆறு", "மலை"],
    te: ["కాలే కొద్దీ నేను చిన్నదాన్నవుతాను. నేను ఎవరు?", "కొవ్వొత్తి", "తాడు", "నది", "కొండ"],
    kn: ["ಉರಿದಂತೆಲ್ಲಾ ನಾನು ಚಿಕ್ಕದಾಗುತ್ತಾ ಹೋಗುತ್ತೇನೆ. ನಾನು ಯಾರು?", "ಮೇಣದಬತ್ತಿ", "ಹಗ್ಗ", "ನದಿ", "ಬೆಟ್ಟ"] });
  concept("r_river", "riddle", 1, null, {
    en: ["I run day and night without legs, and never stop until I reach the sea. What am I?", "River", "Horse", "Clock", "Train"],
    ml: ["കാലില്ലാതെ രാവും പകലും ഓടും, കടലിലെത്തും വരെ നിൽക്കില്ല. ഞാൻ ആര്?", "പുഴ", "കുതിര", "ക്ലോക്ക്", "തീവണ്ടി"],
    ta: ["கால் இல்லாமல் இரவும் பகலும் ஓடுவேன், கடலை அடையும் வரை நிற்கமாட்டேன். நான் யார்?", "ஆறு", "குதிரை", "கடிகாரம்", "ரயில்"],
    te: ["కాళ్ళు లేకుండా రాత్రింబవళ్ళు పరుగెడతాను, సముద్రం చేరే వరకు ఆగను. నేను ఎవరు?", "నది", "గుర్రం", "గడియారం", "రైలు"],
    kn: ["ಕಾಲಿಲ್ಲದೆ ಹಗಲು ರಾತ್ರಿ ಓಡುತ್ತೇನೆ, ಸಮುದ್ರ ಸೇರುವವರೆಗೆ ನಿಲ್ಲುವುದಿಲ್ಲ. ನಾನು ಯಾರು?", "ನದಿ", "ಕುದುರೆ", "ಗಡಿಯಾರ", "ರೈಲು"] });
  concept("r_coconut", "riddle", 1, null, {
    en: ["High up on a tree, I keep sweet water inside a hard shell. What am I?", "Coconut", "Mango", "Egg", "Bottle"],
    ml: ["ഉയരത്തിൽ മരത്തിൽ, കട്ടിയുള്ള തോടിനുള്ളിൽ മധുരമുള്ള വെള്ളം സൂക്ഷിക്കും. ഞാൻ ആര്?", "തേങ്ങ", "മാങ്ങ", "മുട്ട", "കുപ്പി"],
    ta: ["உயரமான மரத்தில், கடினமான ஓட்டுக்குள் இனிப்பான நீரை வைத்திருப்பேன். நான் யார்?", "தேங்காய்", "மாம்பழம்", "முட்டை", "பாட்டில்"],
    te: ["ఎత్తైన చెట్టుపై, గట్టి చిప్ప లోపల తియ్యని నీళ్ళు దాచుకుంటాను. నేను ఎవరు?", "కొబ్బరికాయ", "మామిడి పండు", "గుడ్డు", "సీసా"],
    kn: ["ಎತ್ತರದ ಮರದ ಮೇಲೆ, ಗಟ್ಟಿ ಚಿಪ್ಪಿನೊಳಗೆ ಸಿಹಿ ನೀರನ್ನು ಇಟ್ಟುಕೊಂಡಿರುತ್ತೇನೆ. ನಾನು ಯಾರು?", "ತೆಂಗಿನಕಾಯಿ", "ಮಾವಿನಹಣ್ಣು", "ಮೊಟ್ಟೆ", "ಬಾಟಲಿ"] });
  concept("r_key", "riddle", 1, null, {
    en: ["I have teeth but I never bite. I open doors for you. What am I?", "Key", "Comb", "Saw", "Lock"],
    ml: ["എനിക്ക് പല്ലുണ്ട്, പക്ഷേ കടിക്കില്ല. നിനക്കായി വാതിൽ തുറക്കും. ഞാൻ ആര്?", "താക്കോൽ", "ചീപ്പ്", "അറക്കവാൾ", "പൂട്ട്"],
    ta: ["எனக்குப் பற்கள் உண்டு, ஆனால் கடிக்கமாட்டேன். உங்களுக்காகக் கதவைத் திறப்பேன். நான் யார்?", "சாவி", "சீப்பு", "ரம்பம்", "பூட்டு"],
    te: ["నాకు పళ్ళు ఉన్నాయి, కానీ కొరకను. మీ కోసం తలుపులు తెరుస్తాను. నేను ఎవరు?", "తాళంచెవి", "దువ్వెన", "రంపం", "తాళం"],
    kn: ["ನನಗೆ ಹಲ್ಲುಗಳಿವೆ, ಆದರೆ ಕಚ್ಚುವುದಿಲ್ಲ. ನಿಮಗಾಗಿ ಬಾಗಿಲು ತೆರೆಯುತ್ತೇನೆ. ನಾನು ಯಾರು?", "ಕೀಲಿ ಕೈ", "ಬಾಚಣಿಗೆ", "ಗರಗಸ", "ಬೀಗ"] });
  concept("r_table", "riddle", 1, null, {
    en: ["I have four legs but never walk. You eat on me, but I never eat. What am I?", "Table", "Horse", "Cow", "Door"],
    ml: ["എനിക്ക് നാല് കാലുണ്ട്, പക്ഷേ നടക്കില്ല. നീ എന്റെ മേൽ വെച്ച് കഴിക്കും, ഞാൻ ഒന്നും കഴിക്കില്ല. ഞാൻ ആര്?", "മേശ", "കുതിര", "പശു", "വാതിൽ"],
    ta: ["எனக்கு நான்கு கால்கள், ஆனால் நடக்கமாட்டேன். என் மேல் வைத்து நீங்கள் சாப்பிடுவீர்கள், நான் சாப்பிடமாட்டேன். நான் யார்?", "மேசை", "குதிரை", "பசு", "கதவு"],
    te: ["నాకు నాలుగు కాళ్ళు, కానీ నడవను. నా మీద పెట్టుకుని మీరు తింటారు, నేను తినను. నేను ఎవరు?", "బల్ల", "గుర్రం", "ఆవు", "తలుపు"],
    kn: ["ನನಗೆ ನಾಲ್ಕು ಕಾಲುಗಳು, ಆದರೆ ನಡೆಯುವುದಿಲ್ಲ. ನನ್ನ ಮೇಲೆ ಇಟ್ಟು ನೀವು ತಿನ್ನುತ್ತೀರಿ, ನಾನು ತಿನ್ನುವುದಿಲ್ಲ. ನಾನು ಯಾರು?", "ಮೇಜು", "ಕುದುರೆ", "ಹಸು", "ಬಾಗಿಲು"] });
  concept("r_mirror", "riddle", 2, null, {
    en: ["I show your face but have no eyes. I copy every move but never speak. What am I?", "Mirror", "Photo", "Wall", "Shadow"],
    ml: ["എനിക്ക് കണ്ണില്ല, പക്ഷേ നിന്റെ മുഖം കാണിക്കും. നിന്റെ ഓരോ ചലനവും അനുകരിക്കും, മിണ്ടില്ല. ഞാൻ ആര്?", "കണ്ണാടി", "ഫോട്ടോ", "ചുവര്", "നിഴൽ"],
    ta: ["எனக்குக் கண்கள் இல்லை, ஆனால் உங்கள் முகத்தைக் காட்டுவேன். உங்கள் ஒவ்வொரு அசைவையும் பின்பற்றுவேன், பேசமாட்டேன். நான் யார்?", "கண்ணாடி", "புகைப்படம்", "சுவர்", "நிழல்"],
    te: ["నాకు కళ్ళు లేవు, కానీ మీ ముఖం చూపిస్తాను. మీ ప్రతి కదలికను అనుకరిస్తాను, మాట్లాడను. నేను ఎవరు?", "అద్దం", "ఫోటో", "గోడ", "నీడ"],
    kn: ["ನನಗೆ ಕಣ್ಣಿಲ್ಲ, ಆದರೆ ನಿಮ್ಮ ಮುಖ ತೋರಿಸುತ್ತೇನೆ. ನಿಮ್ಮ ಪ್ರತಿ ಚಲನೆಯನ್ನು ಅನುಕರಿಸುತ್ತೇನೆ, ಮಾತನಾಡುವುದಿಲ್ಲ. ನಾನು ಯಾರು?", "ಕನ್ನಡಿ", "ಫೋಟೋ", "ಗೋಡೆ", "ನೆರಳು"] });
  concept("r_rain", "riddle", 1, null, {
    en: ["I fall from the sky without wings and make everything wet. What am I?", "Rain", "Leaf", "Bird", "Star"],
    ml: ["ചിറകില്ലാതെ ആകാശത്തുനിന്ന് വീഴും, എല്ലാം നനയ്ക്കും. ഞാൻ ആര്?", "മഴ", "ഇല", "പക്ഷി", "നക്ഷത്രം"],
    ta: ["இறக்கை இல்லாமல் வானத்திலிருந்து விழுவேன், எல்லாவற்றையும் நனைப்பேன். நான் யார்?", "மழை", "இலை", "பறவை", "நட்சத்திரம்"],
    te: ["రెక్కలు లేకుండా ఆకాశం నుండి పడతాను, అన్నిటినీ తడిపేస్తాను. నేను ఎవరు?", "వర్షం", "ఆకు", "పక్షి", "నక్షత్రం"],
    kn: ["ರೆಕ್ಕೆಗಳಿಲ್ಲದೆ ಆಕಾಶದಿಂದ ಬೀಳುತ್ತೇನೆ, ಎಲ್ಲವನ್ನೂ ಒದ್ದೆ ಮಾಡುತ್ತೇನೆ. ನಾನು ಯಾರು?", "ಮಳೆ", "ಎಲೆ", "ಹಕ್ಕಿ", "ನಕ್ಷತ್ರ"] });
  concept("r_steps", "riddle", 2, null, {
    en: ["The more you walk, the more of me you leave behind. What am I?", "Footsteps", "Money", "Food", "Books"],
    ml: ["നീ എത്രയധികം നടക്കുന്നുവോ, അത്രയധികം എന്നെ പിന്നിൽ ഉപേക്ഷിക്കും. ഞാൻ ആര്?", "കാൽപ്പാടുകൾ", "പണം", "ഭക്ഷണം", "പുസ്തകങ്ങൾ"],
    ta: ["நீங்கள் எவ்வளவு அதிகம் நடக்கிறீர்களோ, அவ்வளவு அதிகம் என்னைப் பின்னால் விட்டுச் செல்வீர்கள். நான் யார்?", "காலடித் தடங்கள்", "பணம்", "உணவு", "புத்தகங்கள்"],
    te: ["మీరు ఎంత ఎక్కువ నడిస్తే, అంత ఎక్కువగా నన్ను వెనుక వదిలేస్తారు. నేను ఎవరు?", "అడుగుజాడలు", "డబ్బు", "ఆహారం", "పుస్తకాలు"],
    kn: ["ನೀವು ಎಷ್ಟು ಹೆಚ್ಚು ನಡೆಯುತ್ತೀರೋ, ಅಷ್ಟು ಹೆಚ್ಚು ನನ್ನನ್ನು ಹಿಂದೆ ಬಿಟ್ಟು ಹೋಗುತ್ತೀರಿ. ನಾನು ಯಾರು?", "ಹೆಜ್ಜೆ ಗುರುತುಗಳು", "ಹಣ", "ಆಹಾರ", "ಪುಸ್ತಕಗಳು"] });
  concept("r_towel", "riddle", 2, null, {
    en: ["The more I dry, the wetter I get. What am I?", "Towel", "Sun", "Fire", "Salt"],
    ml: ["ഞാൻ എത്ര തുടയ്ക്കുന്നുവോ, അത്രയും ഞാൻ നനയും. ഞാൻ ആര്?", "തോർത്ത്", "സൂര്യൻ", "തീ", "ഉപ്പ്"],
    ta: ["நான் எவ்வளவு துடைக்கிறேனோ, அவ்வளவு நனைகிறேன். நான் யார்?", "துண்டு", "சூரியன்", "நெருப்பு", "உப்பு"],
    te: ["నేను ఎంత తుడిస్తే, అంత తడిసిపోతాను. నేను ఎవరు?", "తువ్వాలు", "సూర్యుడు", "నిప్పు", "ఉప్పు"],
    kn: ["ನಾನು ಎಷ್ಟು ಒರೆಸುತ್ತೇನೋ, ಅಷ್ಟು ಒದ್ದೆಯಾಗುತ್ತೇನೆ. ನಾನು ಯಾರು?", "ಟವೆಲ್", "ಸೂರ್ಯ", "ಬೆಂಕಿ", "ಉಪ್ಪು"] });
  concept("r_silence", "riddle", 2, null, {
    en: ["Say my name and I disappear. What am I?", "Silence", "Darkness", "Shadow", "Secret"],
    ml: ["എന്റെ പേര് പറഞ്ഞാൽ ഞാൻ ഇല്ലാതാകും. ഞാൻ ആര്?", "നിശ്ശബ്ദത", "ഇരുട്ട്", "നിഴൽ", "രഹസ്യം"],
    ta: ["என் பெயரைச் சொன்னால் நான் இல்லாமல் போவேன். நான் யார்?", "மௌனம்", "இருள்", "நிழல்", "ரகசியம்"],
    te: ["నా పేరు చెబితే నేను మాయమవుతాను. నేను ఎవరు?", "నిశ్శబ్దం", "చీకటి", "నీడ", "రహస్యం"],
    kn: ["ನನ್ನ ಹೆಸರು ಹೇಳಿದರೆ ನಾನು ಇಲ್ಲವಾಗುತ್ತೇನೆ. ನಾನು ಯಾರು?", "ಮೌನ", "ಕತ್ತಲು", "ನೆರಳು", "ರಹಸ್ಯ"] });
  concept("r_egg", "riddle", 1, null, {
    en: ["You must break me before you can use me. What am I?", "Egg", "Bowl", "Spoon", "Stone"],
    ml: ["എന്നെ ഉപയോഗിക്കണമെങ്കിൽ ആദ്യം പൊട്ടിക്കണം. ഞാൻ ആര്?", "മുട്ട", "പാത്രം", "സ്പൂൺ", "കല്ല്"],
    ta: ["என்னைப் பயன்படுத்த வேண்டுமானால் முதலில் உடைக்க வேண்டும். நான் யார்?", "முட்டை", "கிண்ணம்", "கரண்டி", "கல்"],
    te: ["నన్ను వాడాలంటే ముందు పగలగొట్టాలి. నేను ఎవరు?", "గుడ్డు", "గిన్నె", "చెంచా", "రాయి"],
    kn: ["ನನ್ನನ್ನು ಬಳಸಬೇಕಾದರೆ ಮೊದಲು ಒಡೆಯಬೇಕು. ನಾನು ಯಾರು?", "ಮೊಟ್ಟೆ", "ಬಟ್ಟಲು", "ಚಮಚ", "ಕಲ್ಲು"] });
  concept("r_age", "riddle", 2, null, {
    en: ["I only go up, never down. What am I?", "Age", "Ball", "Kite", "Stairs"],
    ml: ["ഞാൻ എന്നും മുകളിലേക്ക് മാത്രം പോകും, ഒരിക്കലും താഴേക്ക് വരില്ല. ഞാൻ ആര്?", "പ്രായം", "പന്ത്", "പട്ടം", "കോണിപ്പടി"],
    ta: ["நான் எப்போதும் மேலே மட்டுமே போவேன், ஒருபோதும் கீழே வரமாட்டேன். நான் யார்?", "வயது", "பந்து", "பட்டம்", "படிக்கட்டு"],
    te: ["నేను ఎప్పుడూ పైకి మాత్రమే వెళ్తాను, ఎప్పటికీ కిందికి రాను. నేను ఎవరు?", "వయసు", "బంతి", "గాలిపటం", "మెట్లు"],
    kn: ["ನಾನು ಯಾವಾಗಲೂ ಮೇಲಕ್ಕೆ ಮಾತ್ರ ಹೋಗುತ್ತೇನೆ, ಎಂದಿಗೂ ಕೆಳಗೆ ಬರುವುದಿಲ್ಲ. ನಾನು ಯಾರು?", "ವಯಸ್ಸು", "ಚೆಂಡು", "ಗಾಳಿಪಟ", "ಮೆಟ್ಟಿಲು"] });
  concept("r_dark", "riddle", 2, null, {
    en: ["The more of me there is, the less you can see. What am I?", "Darkness", "Light", "Water", "Sound"],
    ml: ["ഞാൻ എത്ര കൂടുന്നുവോ, അത്രയും കുറച്ചേ നിനക്ക് കാണാനാകൂ. ഞാൻ ആര്?", "ഇരുട്ട്", "വെളിച്ചം", "വെള്ളം", "ശബ്ദം"],
    ta: ["நான் எவ்வளவு அதிகமாகிறேனோ, அவ்வளவு குறைவாகவே உங்களால் பார்க்க முடியும். நான் யார்?", "இருள்", "வெளிச்சம்", "நீர்", "ஒலி"],
    te: ["నేను ఎంత ఎక్కువైతే, మీకు అంత తక్కువగా కనిపిస్తుంది. నేను ఎవరు?", "చీకటి", "వెలుగు", "నీరు", "శబ్దం"],
    kn: ["ನಾನು ಎಷ್ಟು ಹೆಚ್ಚಾಗುತ್ತೇನೋ, ನಿಮಗೆ ಅಷ್ಟು ಕಡಿಮೆ ಕಾಣುತ್ತದೆ. ನಾನು ಯಾರು?", "ಕತ್ತಲು", "ಬೆಳಕು", "ನೀರು", "ಶಬ್ದ"] });
  concept("r_comb", "riddle", 1, null, {
    en: ["I have many teeth but never eat. I spend my day in your hair. What am I?", "Comb", "Key", "Saw", "Crocodile"],
    ml: ["എനിക്ക് ഒരുപാട് പല്ലുകളുണ്ട്, പക്ഷേ ഒന്നും കഴിക്കില്ല. നിന്റെ മുടിയിലാണ് എന്റെ ജോലി. ഞാൻ ആര്?", "ചീപ്പ്", "താക്കോൽ", "അറക്കവാൾ", "മുതല"],
    ta: ["எனக்குப் பல பற்கள், ஆனால் எதையும் சாப்பிடமாட்டேன். உங்கள் தலைமுடியில்தான் என் வேலை. நான் யார்?", "சீப்பு", "சாவி", "ரம்பம்", "முதலை"],
    te: ["నాకు చాలా పళ్ళు, కానీ ఏమీ తినను. మీ జుట్టులోనే నా పని. నేను ఎవరు?", "దువ్వెన", "తాళంచెవి", "రంపం", "మొసలి"],
    kn: ["ನನಗೆ ಬಹಳ ಹಲ್ಲುಗಳು, ಆದರೆ ಏನನ್ನೂ ತಿನ್ನುವುದಿಲ್ಲ. ನಿಮ್ಮ ಕೂದಲಿನಲ್ಲೇ ನನ್ನ ಕೆಲಸ. ನಾನು ಯಾರು?", "ಬಾಚಣಿಗೆ", "ಕೀಲಿ ಕೈ", "ಗರಗಸ", "ಮೊಸಳೆ"] });
  concept("r_lamp", "riddle", 2, null, {
    en: ["I sleep all day. At night I stand by the road with one glowing eye. What am I?", "Street lamp", "Owl", "Moon", "Star"],
    ml: ["പകൽ മുഴുവൻ ഉറങ്ങും. രാത്രി ഒറ്റക്കണ്ണ് തിളക്കി വഴിയരികിൽ നിൽക്കും. ഞാൻ ആര്?", "തെരുവുവിളക്ക്", "മൂങ്ങ", "ചന്ദ്രൻ", "നക്ഷത്രം"],
    ta: ["பகல் முழுவதும் தூங்குவேன். இரவில் ஒற்றைக் கண் ஒளிர சாலையோரம் நிற்பேன். நான் யார்?", "தெருவிளக்கு", "ஆந்தை", "நிலா", "நட்சத்திரம்"],
    te: ["పగలంతా నిద్రపోతాను. రాత్రి ఒంటి కన్ను వెలిగిస్తూ రోడ్డు పక్కన నిలబడతాను. నేను ఎవరు?", "వీధి దీపం", "గుడ్లగూబ", "చంద్రుడు", "నక్షత్రం"],
    kn: ["ಹಗಲೆಲ್ಲಾ ನಿದ್ದೆ ಮಾಡುತ್ತೇನೆ. ರಾತ್ರಿ ಒಂಟಿ ಕಣ್ಣು ಬೆಳಗಿಸುತ್ತಾ ರಸ್ತೆ ಬದಿ ನಿಲ್ಲುತ್ತೇನೆ. ನಾನು ಯಾರು?", "ಬೀದಿ ದೀಪ", "ಗೂಬೆ", "ಚಂದ್ರ", "ನಕ್ಷತ್ರ"] });
  // word puzzles: odd one out (first element empty) and opposites (first element = the word)
  concept("w_fruit", "word", 1, "q_oddword", {
    en: ["", "Potato", "Mango", "Banana", "Apple"], ml: ["", "ഉരുളക്കിഴങ്ങ്", "മാങ്ങ", "പഴം", "ആപ്പിൾ"],
    ta: ["", "உருளைக்கிழங்கு", "மாம்பழம்", "வாழைப்பழம்", "ஆப்பிள்"], te: ["", "బంగాళదుంప", "మామిడి", "అరటి", "ఆపిల్"],
    kn: ["", "ಆಲೂಗಡ್ಡೆ", "ಮಾವು", "ಬಾಳೆಹಣ್ಣು", "ಸೇಬು"] });
  concept("w_animal", "word", 1, "q_oddword", {
    en: ["", "Parrot", "Dog", "Cat", "Cow"], ml: ["", "തത്ത", "നായ", "പൂച്ച", "പശു"], ta: ["", "கிளி", "நாய்", "பூனை", "பசு"],
    te: ["", "చిలుక", "కుక్క", "పిల్లి", "ఆవు"], kn: ["", "ಗಿಳಿ", "ನಾಯಿ", "ಬೆಕ್ಕು", "ಹಸು"] });
  concept("w_planet", "word", 2, "q_oddword", {
    en: ["", "Moon", "Mars", "Jupiter", "Venus"], ml: ["", "ചന്ദ്രൻ", "ചൊവ്വ", "വ്യാഴം", "ശുക്രൻ"], ta: ["", "நிலா", "செவ்வாய்", "வியாழன்", "வெள்ளி"],
    te: ["", "చంద్రుడు", "అంగారకుడు", "బృహస్పతి", "శుక్రుడు"], kn: ["", "ಚಂದ್ರ", "ಮಂಗಳ", "ಗುರು", "ಶುಕ್ರ"] });
  concept("w_music", "word", 2, "q_oddword", {
    en: ["", "Tabla", "Veena", "Violin", "Guitar"], ml: ["", "തബല", "വീണ", "വയലിൻ", "ഗിറ്റാർ"], ta: ["", "தபேலா", "வீணை", "வயலின்", "கிட்டார்"],
    te: ["", "తబలా", "వీణ", "వయొలిన్", "గిటార్"], kn: ["", "ತಬಲಾ", "ವೀಣೆ", "ಪಿಟೀಲು", "ಗಿಟಾರ್"] });
  concept("w_metal", "word", 2, "q_oddword", {
    en: ["", "Diamond", "Gold", "Silver", "Iron"], ml: ["", "വജ്രം", "സ്വർണ്ണം", "വെള്ളി", "ഇരുമ്പ്"], ta: ["", "வைரம்", "தங்கம்", "வெள்ளி", "இரும்பு"],
    te: ["", "వజ్రం", "బంగారం", "వెండి", "ఇనుము"], kn: ["", "ವಜ್ರ", "ಚಿನ್ನ", "ಬೆಳ್ಳಿ", "ಕಬ್ಬಿಣ"] });
  concept("w_shape", "word", 2, "q_oddword", {
    en: ["", "Cube", "Circle", "Triangle", "Square"], ml: ["", "ക്യൂബ്", "വൃത്തം", "ത്രികോണം", "സമചതുരം"], ta: ["", "கனசதுரம்", "வட்டம்", "முக்கோணம்", "சதுரம்"],
    te: ["", "ఘనం (క్యూబ్)", "వృత్తం", "త్రిభుజం", "చతురస్రం"], kn: ["", "ಘನ (ಕ್ಯೂಬ್)", "ವೃತ್ತ", "ತ್ರಿಕೋನ", "ಚೌಕ"] });
  concept("w_month", "word", 1, "q_oddword", {
    en: ["", "Monday", "January", "March", "May"], ml: ["", "തിങ്കൾ", "ജനുവരി", "മാർച്ച്", "മെയ്"], ta: ["", "திங்கள்", "ஜனவரி", "மார்ச்", "மே"],
    te: ["", "సోమవారం", "జనవరి", "మార్చి", "మే"], kn: ["", "ಸೋಮವಾರ", "ಜನವರಿ", "ಮಾರ್ಚ್", "ಮೇ"] });
  concept("w_colour", "word", 1, "q_oddword", {
    en: ["", "Salt", "Red", "Blue", "Green"], ml: ["", "ഉപ്പ്", "ചുവപ്പ്", "നീല", "പച്ച"], ta: ["", "உப்பு", "சிவப்பு", "நீலம்", "பச்சை"],
    te: ["", "ఉప్పు", "ఎరుపు", "నీలం", "ఆకుపచ్చ"], kn: ["", "ಉಪ್ಪು", "ಕೆಂಪು", "ನೀಲಿ", "ಹಸಿರು"] });
  concept("w_opp_dark", "word", 1, "q_opposite", {
    en: ["Darkness", "Light", "Night", "Black", "Shadow"], ml: ["ഇരുട്ട്", "വെളിച്ചം", "രാത്രി", "കറുപ്പ്", "നിഴൽ"], ta: ["இருள்", "வெளிச்சம்", "இரவு", "கருப்பு", "நிழல்"],
    te: ["చీకటి", "వెలుగు", "రాత్రి", "నలుపు", "నీడ"], kn: ["ಕತ್ತಲು", "ಬೆಳಕು", "ರಾತ್ರಿ", "ಕಪ್ಪು", "ನೆರಳು"] });
  concept("w_opp_truth", "word", 1, "q_opposite", {
    en: ["Truth", "Lie", "Story", "Secret", "Word"], ml: ["സത്യം", "കള്ളം", "കഥ", "രഹസ്യം", "വാക്ക്"], ta: ["உண்மை", "பொய்", "கதை", "ரகசியம்", "சொல்"],
    te: ["నిజం", "అబద్ధం", "కథ", "రహస్యం", "మాట"], kn: ["ಸತ್ಯ", "ಸುಳ್ಳು", "ಕಥೆ", "ರಹಸ್ಯ", "ಮಾತು"] });
  // Malayalam-only extra riddles
  [["കണ്ണ്", "ചെവി", "മൂക്ക്", "വായ", "രണ്ടു ജനലുകൾ; രണ്ടും അടച്ചാൽ ലോകം മുഴുവൻ ഇരുട്ട്. എന്ത്?", 1],
   ["കുരുമുളക്", "മുളക്", "ഏലം", "കാപ്പി", "പച്ചയായി ജനിക്കും, ചുവന്ന് പഴുക്കും, കറുത്ത് ഉണങ്ങും — കറിക്ക് എരിവ്. ഞാൻ ആര്?", 2],
   ["പല്ലുകൾ", "മുല്ലപ്പൂ", "അരി", "മുത്ത്", "ചുവന്ന കുന്നിൽ മുപ്പത്തിരണ്ട് വെള്ളക്കുതിരകൾ — ചവയ്ക്കും, ചാടില്ല. എന്ത്?", 1],
   ["മലയാളം", "തമിഴ്", "കന്നഡ", "തെലുങ്ക്", "ഇംഗ്ലീഷിൽ എഴുതിയാൽ മുന്നോട്ടും പിന്നോട്ടും ഒരുപോലെ വായിക്കാവുന്ന ഭാഷയുടെ പേര്?", 2],
   ["തീപ്പെട്ടി", "മെഴുകുതിരി", "പെൻസിൽ ബോക്സ്", "വിളക്ക്", "ഒരു കൊച്ചുവീട്ടിൽ നിറയെ ചുവന്ന തലയുള്ള കുട്ടികൾ; തല ഉരച്ചാൽ തീ. ഞാൻ ആര്?", 1],
   ["കുട", "ജനൽ", "വാതിൽ", "പുസ്തകം", "മഴ വന്നാലും വെയിൽ വന്നാലും തലയ്ക്കു മുകളിൽ വിടരും, വീട്ടിലെത്തിയാൽ മടങ്ങും. ഞാൻ ആര്?", 1],
   ["ചക്ക", "തേങ്ങ", "മാങ്ങ", "പപ്പായ", "പുറത്ത് മുള്ള്, അകത്ത് തേൻ പോലെ മധുരമുള്ള ചുളകൾ. ഞാൻ ആര്?", 1]
  ].forEach(function (r, i) {
    var t = {}; t.ml = [r[4], r[0], r[1], r[2], r[3]];
    C.push({ id: "mlr" + (i + 1), cat: "riddle", d: r[5], q: null, t: t, only: "ml" });
  });

  // scrambles: real words split into akshara tiles
  var SCR = {
    en: ["E|S|C|A|P|E", "S|E|C|R|E|T", "P|U|Z|Z|L|E", "M|I|R|R|O|R", "S|H|A|D|O|W", "C|A|N|D|L|E"],
    ml: ["താ|ക്കോ|ൽ", "കു|യി|ൽ", "മ|ല|യാ|ളം", "തീ|വ|ണ്ടി", "ര|ഹ|സ്യം", "വാ|തി|ൽ"],
    ta: ["க|த|வு", "ர|க|சி|யம்", "க|ண்ணா|டி", "பு|த்த|கம்", "தொ|லை|பே|சி", "ஜ|ன்ன|ல்"],
    te: ["త|లు|పు", "ర|హ|స్యం", "పు|స్త|కం", "కొ|వ్వొ|త్తి", "తా|ళం|చె|వి", "కి|టి|కీ"],
    kn: ["ಬಾ|ಗಿ|ಲು", "ರ|ಹ|ಸ್ಯ", "ಪು|ಸ್ತ|ಕ", "ಕ|ನ್ನ|ಡಿ", "ಮೇ|ಣ|ದ|ಬ|ತ್ತಿ", "ಕಿ|ಟ|ಕಿ"]
  };

  /* ---------- Index ---------- */
  var BY = {};
  N.forEach(function (p) { p.kind = "neutral"; p.langs = null; BY[p.id] = p; });
  C.forEach(function (p) {
    BY[p.id] = { id: p.id, kind: "concept", cat: p.cat, d: p.d, type: "choice", q: p.q, t: p.t, ans: "0",
      langs: p.only ? [p.only] : LANG_CODES.filter(function (l) { return !!p.t[l]; }) };
  });
  Object.keys(SCR).forEach(function (l) {
    SCR[l].forEach(function (w, i) {
      var tiles = w.split("|");
      BY["scr_" + l + (i + 1)] = { id: "scr_" + l + (i + 1), kind: "scramble", cat: "word", d: tiles.length >= 5 ? 3 : 2,
        type: "tiles", q: "q_scramble", tiles: tiles, ans: tiles.join(""), langs: [l] };
    });
  });
  var ALL_IDS = Object.keys(BY);

  function get(id) { var p = BY[id]; if (!p) throw new Error("Unknown puzzle " + id); return p; }
  function availableIn(id, lang) { var p = BY[id]; return !!p && (!p.langs || p.langs.indexOf(lang) >= 0); }
  function idsForLang(lang) { return ALL_IDS.filter(function (id) { return availableIn(id, lang); }); }
  function optionLabels(p, lang) { return p.kind === "concept" ? p.t[lang].slice(1) : p.opts; }

  function shuffleIdx(n, rnd) {
    var a = []; for (var i = 0; i < n; i++) a.push(i);
    for (var j = n - 1; j > 0; j--) { var k = Math.floor(rnd() * (j + 1)); var tmp = a[j]; a[j] = a[k]; a[k] = tmp; }
    return a;
  }
  function makePerm(id, rnd) {
    var p = get(id);
    if (p.type === "choice" && !p.fixed) return shuffleIdx(4, rnd);
    if (p.type === "tiles") {
      for (var tries = 0; tries < 50; tries++) {
        var perm = shuffleIdx(p.tiles.length, rnd);
        if (perm.map(function (i) { return p.tiles[i]; }).join("") !== p.ans) return perm;
      }
      var r = []; for (var i = p.tiles.length - 1; i >= 0; i--) r.push(i); return r;
    }
    return null;
  }

  function view(id, lang, perm) {
    var p = get(id), t = I.t;
    var v = { id: id, cat: p.cat, d: p.d, type: p.type, q: "", body: p.body || "", mem: p.mem || null, options: null, tiles: null };
    if (p.kind === "concept") {
      if (p.q === "q_oddword") v.q = t(lang, "q_oddword");
      else if (p.q === "q_opposite") v.q = t(lang, "q_opposite", { w: p.t[lang][0] });
      else v.q = p.t[lang][0];
    } else v.q = t(lang, p.q);
    if (p.type === "choice") {
      var labels = optionLabels(p, lang), order = perm && !p.fixed ? perm : [0, 1, 2, 3];
      v.options = order.map(function (i) { return { k: String(i), label: labels[i] }; });
    }
    if (p.type === "tiles") {
      var ord = perm || p.tiles.map(function (_, i) { return i; });
      v.tiles = ord.map(function (i) { return { i: i, label: p.tiles[i] }; });
    }
    return v;
  }
  function norm(s) { s = String(s == null ? "" : s).trim(); return /^\d+$/.test(s) ? String(parseInt(s, 10)) : s; }
  function answerOf(id) { return get(id).ans; }
  function check(id, given) { return norm(given) === norm(get(id).ans); }
  function wrongOf(id, rnd) {
    var p = get(id); rnd = rnd || Math.random;
    if (p.type === "choice") { var w = []; for (var i = 0; i < 4; i++) if (String(i) !== p.ans) w.push(String(i)); return w[Math.floor(rnd() * w.length)]; }
    if (p.type === "keypad") {
      var n = parseInt(p.ans, 10), deltas = [1, -1, 2, -2, 10, 3];
      for (var k = 0; k < 10; k++) { var c = n + deltas[Math.floor(rnd() * deltas.length)]; if (c >= 0 && c !== n) return String(c); }
      return String(n + 1);
    }
    return null;
  }
  function displayVal(id, lang, val) {
    var p = get(id);
    if (p.type === "choice") { var labels = optionLabels(p, lang); return labels[parseInt(val, 10)]; }
    return String(val);
  }
  function firstTile(id) { var p = get(id); return p.tiles ? p.tiles[0] : null; }
  function counts(lang) {
    var by = {}, ids = idsForLang(lang);
    ids.forEach(function (id) { var c = BY[id].cat; by[c] = (by[c] || 0) + 1; });
    return { total: ids.length, byCat: by };
  }

  return {
    LANG_CODES: LANG_CODES, ids: ALL_IDS, get: get, idsForLang: idsForLang, availableIn: availableIn,
    view: view, makePerm: makePerm, answerOf: answerOf, check: check, wrongOf: wrongOf, displayVal: displayVal,
    firstTile: firstTile, counts: counts,
    difficulty: function (id) { return get(id).d; }, cat: function (id) { return get(id).cat; }, type: function (id) { return get(id).type; },
    shapeSVG: shapeSVG, clockSVG: clockSVG
  };
});
