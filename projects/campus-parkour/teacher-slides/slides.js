(function () {
  "use strict";
  var W = 1920, H = 1080;
  var deck = document.getElementById("deck");
  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  var counter = document.getElementById("counter");
  var progress = document.getElementById("progress");
  var menu = document.getElementById("menu");
  var hint = document.getElementById("hint");
  var idx = 0;

  function fit() {
    var s = Math.min(window.innerWidth / W, window.innerHeight / H);
    deck.style.setProperty("--scale", s);
  }

  function fromHash() {
    var m = /^#(\d+)$/.exec(location.hash || "");
    if (m) {
      var n = parseInt(m[1], 10) - 1;
      if (n >= 0 && n < slides.length) return n;
    }
    return 0;
  }

  function show(n, pushHash) {
    idx = Math.max(0, Math.min(slides.length - 1, n));
    slides.forEach(function (s, i) { s.classList.toggle("active", i === idx); });
    counter.textContent = (idx + 1) + " / " + slides.length;
    progress.style.width = ((idx + 1) / slides.length * 100) + "%";
    document.body.classList.toggle("on-title", idx === 0);
    Array.prototype.forEach.call(menu.children, function (b, i) { b.classList.toggle("cur", i === idx); });
    if (pushHash !== false) {
      try { history.replaceState(null, "", "#" + (idx + 1)); } catch (e) { location.hash = String(idx + 1); }
    }
  }
  function next() { show(idx + 1); }
  function prev() { show(idx - 1); }

  function toggleFull() {
    var d = document;
    if (!d.fullscreenElement) {
      var el = d.documentElement;
      (el.requestFullscreen || el.webkitRequestFullscreen || function () {}).call(el);
    } else {
      (d.exitFullscreen || d.webkitExitFullscreen || function () {}).call(d);
    }
  }

  // 目錄
  slides.forEach(function (s, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.innerHTML = '<span class="mn">' + (i + 1) + "</span><span>" + (s.getAttribute("data-title") || "") + "</span>";
    b.addEventListener("click", function () { show(i); closeMenu(); });
    menu.appendChild(b);
  });
  function closeMenu() { menu.hidden = true; document.getElementById("btnMenu").setAttribute("aria-expanded", "false"); }
  function toggleMenu() {
    menu.hidden = !menu.hidden;
    document.getElementById("btnMenu").setAttribute("aria-expanded", String(!menu.hidden));
  }

  document.getElementById("btnNext").addEventListener("click", next);
  document.getElementById("btnPrev").addEventListener("click", prev);
  document.getElementById("btnFull").addEventListener("click", toggleFull);
  document.getElementById("btnMenu").addEventListener("click", toggleMenu);

  document.addEventListener("keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    switch (e.key) {
      case "ArrowRight": case "ArrowDown": case "PageDown": case " ": case "Enter":
        e.preventDefault(); next(); break;
      case "ArrowLeft": case "ArrowUp": case "PageUp": case "Backspace":
        e.preventDefault(); prev(); break;
      case "Home": e.preventDefault(); show(0); break;
      case "End": e.preventDefault(); show(slides.length - 1); break;
      case "f": case "F": toggleFull(); break;
      case "Escape": closeMenu(); break;
    }
    if (/^[1-9]$/.test(e.key)) { show(parseInt(e.key, 10) - 1); }
  });

  // 點擊畫面：右 70% 下一頁，左 30% 上一頁（不影響控制列、目錄）
  document.getElementById("viewport").addEventListener("click", function (e) {
    if (!menu.hidden) { closeMenu(); return; }
    if (e.clientX > window.innerWidth * 0.3) next(); else prev();
  });

  window.addEventListener("resize", fit);
  window.addEventListener("hashchange", function () { show(fromHash(), false); });

  // 控制列：移動滑鼠或按鍵時出現，閒置 2.5 秒後隱藏
  var uiTimer = null;
  function wake() {
    document.body.classList.add("ui");
    clearTimeout(uiTimer);
    uiTimer = setTimeout(function () {
      if (menu.hidden) document.body.classList.remove("ui");
    }, 2500);
  }
  document.addEventListener("mousemove", wake);
  document.addEventListener("keydown", wake);
  document.addEventListener("touchstart", wake);

  fit();
  show(fromHash(), false);
  setTimeout(function () { hint.classList.add("hide"); }, 5000);
})();
