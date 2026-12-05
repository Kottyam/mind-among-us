/* ഉള്ളിലെ ശത്രു — lightweight atmosphere: one canvas behind the UI.
 * Dust motes + drifting fog + flickering light + crack bursts. Capped particles, DPR <= 1.5,
 * pauses when the tab is hidden, static (no animation) when prefers-reduced-motion is set.
 */
(function (root) {
  "use strict";
  var reduced = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cv, cx, W = 0, H = 0, dpr = 1, dust = [], burst = [], fog = [], raf = 0, last = 0, running = false;
  var hue = 8, dark = 0, intensity = 1, flick = 1;
  var MAX_DUST = 38, MAX_BURST = 70;
  var PALETTES = [ // per room: [hue, sat, light] for fog + accent light
    [12, 55, 40], [205, 45, 42], [140, 40, 38], [270, 35, 42], [35, 60, 42], [350, 55, 40],
    [180, 40, 40], [25, 65, 45], [230, 40, 45], [300, 35, 40], [60, 40, 40], [0, 0, 45]];

  function size() {
    dpr = Math.min(1.5, root.devicePixelRatio || 1);
    W = root.innerWidth; H = root.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.width = W + "px"; cv.style.height = H + "px";
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!running) draw(0);
  }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function seed() {
    var n = W * H < 400000 ? 22 : MAX_DUST;
    dust = []; for (var i = 0; i < n; i++) dust.push({ x: rand(0, W), y: rand(0, H), r: rand(0.6, 2.1), vx: rand(-6, 6), vy: rand(-9, -2), a: rand(0.15, 0.55), p: rand(0, 6.28) });
    fog = []; for (var j = 0; j < 4; j++) fog.push({ x: rand(0, W), y: rand(H * 0.3, H), r: rand(160, 320), vx: rand(-8, 8), p: rand(0, 6.28) });
  }
  function draw(dt) {
    var t = performance.now() / 1000;
    cx.clearRect(0, 0, W, H);
    var pal = PALETTES[hue % PALETTES.length];
    // fog blobs
    for (var j = 0; j < fog.length; j++) {
      var f = fog[j];
      f.x += f.vx * dt; if (f.x < -f.r) f.x = W + f.r; if (f.x > W + f.r) f.x = -f.r;
      var g = cx.createRadialGradient(f.x, f.y + Math.sin(t * 0.3 + f.p) * 20, 0, f.x, f.y, f.r);
      g.addColorStop(0, "hsla(" + pal[0] + "," + pal[1] + "%," + pal[2] + "%," + (0.10 * intensity) + ")");
      g.addColorStop(1, "hsla(" + pal[0] + "," + pal[1] + "%," + pal[2] + "%,0)");
      cx.fillStyle = g; cx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }
    // dust
    cx.fillStyle = "#e8c49a";
    for (var i = 0; i < dust.length; i++) {
      var d = dust[i];
      d.x += (d.vx + Math.sin(t + d.p) * 4) * dt; d.y += d.vy * dt;
      if (d.y < -5) { d.y = H + 5; d.x = rand(0, W); }
      if (d.x < -5) d.x = W + 5; if (d.x > W + 5) d.x = -5;
      cx.globalAlpha = d.a * (0.6 + 0.4 * Math.sin(t * 1.7 + d.p)) * flick;
      cx.beginPath(); cx.arc(d.x, d.y, d.r, 0, 6.283); cx.fill();
    }
    // bursts
    for (var k = burst.length - 1; k >= 0; k--) {
      var b = burst[k];
      b.life -= dt; if (b.life <= 0) { burst.splice(k, 1); continue; }
      b.vy += 260 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      cx.globalAlpha = Math.min(1, b.life * 2); cx.fillStyle = b.c;
      cx.beginPath(); cx.arc(b.x, b.y, b.r, 0, 6.283); cx.fill();
    }
    cx.globalAlpha = 1;
    // flickering light from the top + vignette (heavier when "dark" modifier is on)
    var fl = 0.85 + 0.15 * Math.sin(t * 7) * Math.sin(t * 2.3);
    flick = fl;
    var lg = cx.createRadialGradient(W / 2, -H * 0.1, 0, W / 2, -H * 0.1, H * 0.9);
    lg.addColorStop(0, "hsla(" + pal[0] + ",70%,60%," + (0.10 * fl) + ")"); lg.addColorStop(1, "hsla(0,0%,0%,0)");
    cx.fillStyle = lg; cx.fillRect(0, 0, W, H);
    var vg = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * (0.35 - dark * 0.15), W / 2, H / 2, Math.max(W, H) * 0.75);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0," + (0.55 + dark * 0.35) + ")");
    cx.fillStyle = vg; cx.fillRect(0, 0, W, H);
  }
  function loop(now) {
    if (!running) return;
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    draw(dt);
    raf = root.requestAnimationFrame(loop);
  }
  function start() { if (reduced || running || document.hidden) return; running = true; last = performance.now(); raf = root.requestAnimationFrame(loop); }
  function stop() { running = false; if (raf) root.cancelAnimationFrame(raf); raf = 0; }

  var FX = {
    init: function () {
      if (cv) return;
      cv = document.createElement("canvas"); cv.id = "atmo"; cv.setAttribute("aria-hidden", "true");
      document.body.insertBefore(cv, document.body.firstChild);
      cx = cv.getContext("2d");
      size(); seed();
      root.addEventListener("resize", function () { size(); });
      document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
      start();
    },
    /* room palette index (0..), dark modifier on/off, intensity 0..1.5 */
    room: function (idx, isDark, inten) {
      hue = Math.max(0, idx | 0); dark = isDark ? 1 : 0; intensity = inten == null ? 1 : inten;
      var pal = PALETTES[hue % PALETTES.length];
      document.documentElement.style.setProperty("--room-h", pal[0]);
      document.documentElement.style.setProperty("--room-glow", "hsla(" + pal[0] + "," + pal[1] + "%,55%,.45)");
      document.body.classList.toggle("fx-dark", !!isDark);
      if (!running) draw(0);
    },
    /* burst of particles at (x,y) in CSS px; big = room cleared */
    burst: function (x, y, big) {
      if (reduced || !cv) return;
      var n = big ? 46 : 22, cols = ["#e8c49a", "#f2d9a0", "#c8604c", "#fff1d6"];
      for (var i = 0; i < n && burst.length < MAX_BURST; i++) {
        var a = Math.random() * 6.283, s = rand(80, big ? 380 : 240);
        burst.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, r: rand(1.2, 3.2), life: rand(0.5, 1.1), c: cols[i % cols.length] });
      }
      start();
    },
    shake: function (strong) {
      if (reduced) return;
      var app = document.getElementById("app"); if (!app) return;
      app.classList.remove("shake-s", "shake-l"); void app.offsetWidth;
      app.classList.add(strong ? "shake-l" : "shake-s");
      setTimeout(function () { app.classList.remove("shake-s", "shake-l"); }, 500);
    },
    reduced: reduced,
    PALETTES: PALETTES
  };
  root.MindFX = FX;
})(typeof window !== "undefined" ? window : this);
