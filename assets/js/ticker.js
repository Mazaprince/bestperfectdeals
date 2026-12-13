/* Best Perfect Deals top ticker: featured products scrolling horizontally.
   Items from ticker-data.js (generated from products.json). No prices. */
(function () {
  "use strict";
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function build(items) {
    if (!items || !items.length || document.getElementById("bpd-ticker")) return;
    var half = items.map(function (p) {
      return '<span class="bpd-ticker-sep">🎄</span><a href="https://www.amazon.com/dp/' + p.a +
        '?tag=maza00-20" target="_blank" rel="noopener sponsored">' +
        '<span class="bpd-ticker-dept">' + esc(p.c) + ":</span> " + esc(p.n) + "</a>";
    }).join("");
    var bar = document.createElement("div");
    bar.id = "bpd-ticker";
    bar.setAttribute("aria-label", "Featured Christmas deals");
    bar.innerHTML = '<div class="bpd-ticker-track">' + half + half + "</div>" +
      '<button type="button" id="bpd-ticker-speed" aria-label="Ticker speed"></button>';
    var track = bar.querySelector(".bpd-ticker-track");
    var btn = bar.querySelector("#bpd-ticker-speed");
    var speeds = [["Slow", 1], ["Normal", 0.55], ["Fast", 0.3]];
    var idx = 0;
    try { idx = Math.min(2, Math.max(0, parseInt(localStorage.getItem("bpd-ticker-speed") || "0", 10) || 0)); } catch (e) {}
    function applySpeed() {
      var base = window.innerWidth <= 640 ? 520 : 300;
      track.style.animationDuration = Math.round(base * speeds[idx][1]) + "s";
      btn.textContent = "\u23E9 " + speeds[idx][0];
      try { localStorage.setItem("bpd-ticker-speed", String(idx)); } catch (e) {}
    }
    btn.addEventListener("click", function () { idx = (idx + 1) % speeds.length; applySpeed(); });
    window.addEventListener("resize", applySpeed);
    applySpeed();
    document.body.insertBefore(bar, document.body.firstChild);
    /* pause on touch so a tap can land; resume after a few seconds */
    var timer = null;
    bar.addEventListener("touchstart", function () {
      bar.classList.add("paused");
      clearTimeout(timer);
      timer = setTimeout(function () { bar.classList.remove("paused"); }, 4000);
    }, { passive: true });
  }
  if (window.BPD_TICKER_DATA) build(window.BPD_TICKER_DATA);
  else {
    var s = document.createElement("script");
    s.src = "/assets/js/ticker-data.js";
    s.onload = function () { build(window.BPD_TICKER_DATA); };
    document.head.appendChild(s);
  }
})();

/* Play Free Games nav entry: inserted after Video Games on every page. */
(function () {
  "use strict";
  try {
    var nav = document.getElementById("catNav");
    if (!nav || nav.querySelector('a[href="/play/"]')) return;
    var vg = nav.querySelector('a[href="/video-games/"]');
    var a = document.createElement("a");
    a.href = "/play/";
    a.id = "play-nav-link";
    a.textContent = "\uD83C\uDFAE Play Free Games";
    if (location.pathname.indexOf("/play/") === 0) a.className = "active";
    if (vg && vg.nextSibling) nav.insertBefore(a, vg.nextSibling);
    else nav.appendChild(a);
  } catch (e) { /* nav is decorative here; never break the page */ }
})();
