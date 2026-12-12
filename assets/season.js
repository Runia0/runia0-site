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

  // ---- new year tree (bottom left, sits in the snow pile) ----
  var lights = "";
  var spots = [[50,40],[42,58],[60,62],[34,82],[52,86],[68,80],[28,108],[44,112],[62,110],[76,104],[38,96],[56,72]];
  for (var li = 0; li < spots.length; li++) {
    lights += '<circle class="ny-l" cx="' + spots[li][0] + '" cy="' + spots[li][1] + '" r="2.6" style="--k:' + (li % 4) + ';--t:' + (li * 0.37 % 1.6).toFixed(2) + 's"/>';
  }
  var tree = document.createElement("div");
  tree.className = "ny-tree";
  tree.setAttribute("aria-hidden", "true");
  tree.innerHTML =
    '<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">' +
    '<defs><linearGradient id="nyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2bd47a"/><stop offset="1" stop-color="#0f5a33"/></linearGradient>' +
    '<radialGradient id="nys"><stop offset="0" stop-color="#fff7c2"/><stop offset=".45" stop-color="#ffd84d"/><stop offset="1" stop-color="#ffd84d" stop-opacity="0"/></radialGradient></defs>' +
    '<rect x="45" y="118" width="10" height="16" rx="2" fill="#5a3a22"/>' +
    '<path d="M50 22 L74 62 L62 60 L84 96 L70 94 L92 124 L8 124 L30 94 L16 96 L38 60 L26 62 Z" fill="url(#nyg)"/>' +
    '<path d="M50 22 L60 39 Q50 44 40 39 Z M38 60 Q50 66 62 60 L66 66 Q50 72 34 66 Z M30 94 Q50 101 70 94 L74 100 Q50 107 26 100 Z" fill="#eafff3" opacity=".9"/>' +
    '<path d="M36 50 Q52 58 66 52 M30 76 Q50 88 72 78 M22 108 Q50 120 80 108" fill="none" stroke="#ffd84d" stroke-width="1" opacity=".55"/>' +
    lights +
    '<circle cx="50" cy="18" r="13" fill="url(#nys)" class="ny-glow"/>' +
    '<path d="M50 9 L52.6 15.6 L59.5 15.9 L54.1 20.2 L56 27 L50 23.1 L44 27 L45.9 20.2 L40.5 15.9 L47.4 15.6 Z" fill="#ffd84d"/>' +
    '</svg>';
  document.body.appendChild(tree);

  // ---- snow canvas ----
  var c = document.createElement("canvas");
  c.className = "ny-snow";
  c.setAttribute("aria-hidden", "true");
  document.body.appendChild(c);
  var ctx = c.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0, H = 0, flakes = [], raf = 0, last = 0;
  // Snow pile: one height per 4px column, grows as flakes land, capped.
  var COL = 4, heap = [], heapMax = 56;

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    heapMax = W < 640 ? 34 : 56;
    var cols = Math.ceil(W / COL) + 1;
    while (heap.length < cols) heap.push(0);
    heap.length = cols;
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
      var ci = Math.max(0, Math.min(heap.length - 1, (f.x / COL) | 0));
      if (f.y >= H - heap[ci]) { land(ci, f.r); flakes[i] = make(false); continue; }
      ctx.globalAlpha = f.a;
      ctx.fillStyle = f.g ? "#7dffb5" : "#eafff3";
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      ctx.fill();
    }
    drawHeap();
    raf = requestAnimationFrame(frame);
  }
  function land(ci, r) {
    // Fresh snow is light; the pile rises slowly and spreads to neighbours.
    var add = r * 1.4;
    for (var k = -6; k <= 6; k++) {
      var j = ci + k;
      if (j < 0 || j >= heap.length) continue;
      heap[j] = Math.min(heapMax, heap[j] + add * (1 - Math.abs(k) / 7));
    }
    // Let steep steps slide down so the surface stays soft.
    for (var j2 = Math.max(1, ci - 9); j2 < Math.min(heap.length - 1, ci + 10); j2++) {
      var avg = (heap[j2 - 1] + heap[j2] + heap[j2 + 1]) / 3;
      heap[j2] += (avg - heap[j2]) * 0.5;
    }
  }
  function drawHeap() {
    if (!heap.length) return;
    ctx.globalAlpha = 1;
    var g = ctx.createLinearGradient(0, H - heapMax, 0, H);
    g.addColorStop(0, "#f4fff8");
    g.addColorStop(1, "#cfe9db");
    ctx.fillStyle = g;
    ctx.shadowColor = "rgba(125,255,181,.45)";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H - heap[0]);
    for (var j = 1; j < heap.length; j++) {
      var x0 = (j - 1) * COL, x1 = j * COL;
      ctx.quadraticCurveTo(x0, H - heap[j - 1], (x0 + x1) / 2, H - (heap[j - 1] + heap[j]) / 2);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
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
    if (off) { for (var j = 0; j < heap.length; j++) heap[j] = 0; }
    tree.classList.toggle("is-off", off);
    off ? stop() : start();
  });
  document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
  window.addEventListener("resize", resize);

  resize();
  label();
  tree.classList.toggle("is-off", off);
  start();
})();
