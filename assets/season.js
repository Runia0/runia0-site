// New Year season: light snowfall on every page plus a countdown pill in the
// home hero. Active from 1 December to 10 January (visitor's local date) and
// silent the rest of the year. Skipped with reduced motion; visitors can turn
// the snow off with the small button, and the choice is remembered.
(function () {
  var now = new Date();
  var m = now.getMonth(), d = now.getDate();
  if (!(m === 11 || (m === 0 && d <= 10))) return;

  var tr = (document.documentElement.lang || "tr").slice(0, 2) !== "en";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var year = m === 11 ? now.getFullYear() + 1 : now.getFullYear();
  var target = new Date(year, 0, 1, 0, 0, 0);

  // ---- countdown pill (home page hero only) ----
  var kicker = document.querySelector("[data-hero] .kicker");
  if (kicker) {
    var pill = document.createElement("p");
    pill.className = "ny-pill mono";
    pill.setAttribute("aria-live", "off");
    kicker.insertAdjacentElement("afterend", pill);
    var tick = function () {
      var ms = target - new Date();
      if (ms <= 0) {
        pill.textContent = tr ? "✦ Mutlu yıllar " + year + "!" : "✦ Happy New Year " + year + "!";
        return;
      }
      var s = Math.floor(ms / 1000);
      var dd = Math.floor(s / 86400), hh = Math.floor(s / 3600) % 24,
          mm = Math.floor(s / 60) % 60, ss = s % 60;
      var p = function (n) { return (n < 10 ? "0" : "") + n; };
      var suf = ["'a", "'e", "'ye", "'e", "'e", "'e", "'ya", "'ye", "'e", "'a"][year % 10];
      pill.textContent = (tr ? "✦ " + year + suf + " " + dd + " gün " : "✦ " + year + " in " + dd + "d ") +
        p(hh) + ":" + p(mm) + ":" + p(ss);
      setTimeout(tick, 1000);
    };
    tick();
  }

  if (reduce) return;

  // ---- snow toggle ----
  var KEY = "runia0-snow-off";
  var off = false;
  try { off = localStorage.getItem(KEY) === "1"; } catch (e) {}
  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "ny-toggle";
  document.body.appendChild(btn);

  // ---- snow canvas ----
  var c = document.createElement("canvas");
  c.className = "ny-snow";
  c.setAttribute("aria-hidden", "true");
  document.body.appendChild(c);
  var ctx = c.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0, H = 0, flakes = [], raf = 0, last = 0;

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.round(Math.min(140, (W * H) / 11000));
    while (flakes.length < want) flakes.push(make(true));
    flakes.length = want;
  }
  function make(anywhere) {
    var r = Math.random() * 2.2 + 0.6;
    return {
      x: Math.random() * W, y: anywhere ? Math.random() * H : -6,
      r: r, v: 18 + r * 16, sway: Math.random() * 6.28, sp: 0.4 + Math.random() * 0.8,
      a: 0.35 + Math.random() * 0.5, g: Math.random() < 0.18
    };
  }
  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000);
    last = ts;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * dt;
      f.sway += f.sp * dt;
      f.x += Math.sin(f.sway) * 12 * dt;
      if (f.y > H + 6) { flakes[i] = make(false); continue; }
      ctx.globalAlpha = f.a;
      ctx.fillStyle = f.g ? "#7dffb5" : "#eafff3";
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf && !off && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }
  function label() {
    btn.textContent = off ? "❄" : "❄";
    btn.setAttribute("aria-pressed", off ? "false" : "true");
    btn.setAttribute("aria-label", tr ? (off ? "Kar yağışını aç" : "Kar yağışını kapat")
                                      : (off ? "Turn snow on" : "Turn snow off"));
    btn.title = btn.getAttribute("aria-label");
    btn.classList.toggle("is-off", off);
  }

  btn.addEventListener("click", function () {
    off = !off;
    try { localStorage.setItem(KEY, off ? "1" : "0"); } catch (e) {}
    label();
    off ? stop() : start();
  });
  document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
  window.addEventListener("resize", resize);

  resize();
  label();
  start();
})();
