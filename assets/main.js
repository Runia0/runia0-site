// Project filter + search. Without JavaScript every project stays visible.
(function () {
  var buttons = document.querySelectorAll(".filters button");
  var input = document.getElementById("q");
  if (!buttons.length && !input) return;
  var cards = document.querySelectorAll(".card");
  var groups = document.querySelectorAll("[data-group-section]");
  var empty = document.querySelector(".empty");
  var status = document.getElementById("filter-status");
  var filter = "all";

  function norm(s) {
    return (s || "").toLocaleLowerCase(document.documentElement.lang || undefined)
      .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");
  }

  function apply() {
    var q = norm(input ? input.value.trim() : "");
    var shown = 0;
    cards.forEach(function (c) {
      var okF = filter === "all" || c.dataset.group === filter ||
        (" " + c.dataset.cats + " ").indexOf(" " + filter + " ") !== -1;
      var okQ = !q || norm(c.dataset.search).indexOf(q) !== -1;
      c.hidden = !(okF && okQ);
      if (!c.hidden) shown++;
    });
    groups.forEach(function (g) { g.hidden = !g.querySelector(".card:not([hidden])"); });
    if (empty) empty.hidden = shown !== 0;
    if (status) status.textContent = shown + " " + (status.dataset.label || "");
  }

  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      buttons.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      filter = b.dataset.filter;
      apply();
    });
  });
  if (input) input.addEventListener("input", apply);
})();

// Enhancements. Every one is optional: content is complete without them,
// and motion is skipped when the visitor prefers reduced motion.
(function () {
  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var self = document.currentScript;

  // 1. Hero shader (home page only).
  if (document.querySelector("[data-hero]") && self) {
    var s = document.createElement("script");
    s.src = self.src.replace(/main\.js(\?.*)?$/, "hero.js");
    s.defer = true;
    document.body.appendChild(s);
  }

  // 1b. Seasonal effect (season.js decides by date whether to do anything).
  if (self) {
    var ss = document.createElement("script");
    ss.src = self.src.replace(/main\.js(\?.*)?$/, "season.js");
    ss.defer = true;
    document.body.appendChild(ss);
  }

  // 2. Scroll reveal: elements fade and rise once when they enter the viewport.
  var revealTargets = document.querySelectorAll(
    ".feat, .focus-item, .step, .card, .log li, .about-card, .film, .section h2, .ai-note, .stats li");
  if ("IntersectionObserver" in window && !reduce && revealTargets.length) {
    doc.classList.add("js-reveal");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    revealTargets.forEach(function (el, i) {
      el.classList.add("reveal");
      el.style.setProperty("--d", (i % 4) * 90 + "ms");
      io.observe(el);
    });
  }

  // 3. Pointer spotlight on cards (mouse users only).
  if (!reduce && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".feat article, .focus-item, .card article, .step").forEach(function (el) {
      el.classList.add("spot");
      el.addEventListener("pointermove", function (ev) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--mx", (ev.clientX - r.left) + "px");
        el.style.setProperty("--my", (ev.clientY - r.top) + "px");
      });
    });
  }
})();
