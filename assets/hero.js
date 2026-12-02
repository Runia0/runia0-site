// Hero background: a small raw-WebGL fragment shader (domain-warped noise) that
// follows the pointer. Loaded only on the home page by main.js. Without WebGL,
// or with reduced motion, the CSS gradient stays in place and nothing animates.
(function () {
  var hero = document.querySelector("[data-hero]");
  var canvas = hero && hero.querySelector(".hero-fx");
  if (!canvas) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return;

  var VS = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";
  var FS = [
    "precision mediump float;",
    "uniform vec2 uRes; uniform float uT; uniform vec2 uM;",
    "float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
    "float n(vec2 p){",
    "  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);",
    "  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y);",
    "}",
    "float fbm(vec2 p){ float v = 0.0; float a = 0.5;",
    "  for (int i = 0; i < 5; i++) { v += a * n(p); p = p * 2.02 + vec2(3.1, 1.7); a *= 0.5; }",
    "  return v; }",
    "void main(){",
    "  vec2 uv = gl_FragCoord.xy / uRes;",
    "  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;",
    "  vec2 m = (uM - 0.5 * uRes) / uRes.y;",
    "  float t = uT * 0.05;",
    "  vec2 q = vec2(fbm(p * 1.6 + t), fbm(p * 1.6 + vec2(5.2, 1.3) - t));",
    "  vec2 r = vec2(fbm(p * 1.6 + 2.2 * q + vec2(1.7, 9.2) + 0.15 * t),",
    "                fbm(p * 1.6 + 2.2 * q + vec2(8.3, 2.8) + 0.126 * t));",
    "  float f = fbm(p * 1.6 + 2.2 * r);",
    "  float glow = exp(-length(p - m) * 2.6) * 0.35;",
    "  vec3 base = vec3(0.020, 0.031, 0.027);",
    "  vec3 green = vec3(0.224, 1.0, 0.533);",
    "  vec3 deep = vec3(0.122, 0.420, 0.263);",
    "  vec3 col = base + deep * f * f * 0.8 + green * pow(f, 4.0) * 0.16 + green * glow * 0.5;",
    "  col *= 0.55 + 0.45 * smoothstep(1.25, 0.25, length(uv - 0.5) * 1.1);",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }
  var vs = compile(gl.VERTEX_SHADER, VS);
  var fs = compile(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return;
  var prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  // One oversized triangle covers the whole viewport.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  var uRes = gl.getUniformLocation(prog, "uRes");
  var uT = gl.getUniformLocation(prog, "uT");
  var uM = gl.getUniformLocation(prog, "uM");
  var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  var mx = null, my = null;
  var t0 = performance.now();
  var visible = true, raf = 0;

  function size() {
    var w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    var h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    if (mx === null) { mx = w * 0.7; my = h * 0.7; }
  }

  function draw(seconds) {
    size();
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uT, seconds);
    gl.uniform2f(uM, mx, my);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    hero.classList.add("is-gl");
  }

  function loop(ts) {
    if (!visible) { raf = 0; return; }
    draw((ts - t0) / 1000 + 10);
    raf = requestAnimationFrame(loop);
  }

  if (reduce) {
    draw(10);
    window.addEventListener("resize", function () { draw(10); });
    return;
  }

  hero.addEventListener("pointermove", function (ev) {
    var r = canvas.getBoundingClientRect();
    mx = (ev.clientX - r.left) * dpr;
    my = (r.height - (ev.clientY - r.top)) * dpr;
  });

  // Animate only while the hero is on screen.
  new IntersectionObserver(function (entries) {
    visible = entries[0].isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(loop);
  }).observe(hero);
})();
