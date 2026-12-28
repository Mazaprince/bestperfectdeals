/* =====================================================================
   BestPerfectDeals — SEASONAL THEME (single source of truth)
   ---------------------------------------------------------------------
   TO SWITCH SEASON: edit ONLY the SEASON object below, then push this
   one file. Every page on the site renders its seasonal strip, nav
   pill, homepage banner, deals-section heading and product badges
   from these values. (Page <title>/meta text stays per-page.)
   ===================================================================== */
const SEASON = {
  name: "New Year Deals",            // strip headline + nav pill text
  link: "/new-year/",                // where the strip + nav pill point
  stripText: "Up to 70% off on Amazon",
  stripCta: "Shop the deals →",
  // Homepage / seasonal-page banner
  bannerEyebrow: "Limited time · New Year season",
  bannerTitleLead: "New Year",
  bannerTitleAccent: "Deals",
  bannerCopy: "Amazon's New Year deals are live. We gathered the New Year deals worth your click — tap one, check today's real price on Amazon, and grab it before it's gone.",
  bannerCtaText: "Shop New Year Deals",
  bannerEnds: "New Year deals on Amazon change fast — check the price on Amazon before you buy.",
  bannerImage: "/assets/season-banner.svg", // banner artwork (text-SVG with embedded JPEG); set to "" for the plain gradient banner
  tagTop: "UP TO",
  tagNum: "70%",
  tagOff: "OFF",
  // Homepage deals section
  sectionId: "new-year-deals",
  sectionTitleLead: "New Year",
  sectionTitleAccent: "Deals",
  sectionUpto: "UP TO 70% OFF ON AMAZON",
  sectionIntro: "Our hand-picked New Year products. Every button takes you straight to that product on Amazon — check today's real price there.",
  // Product-card badge
  badgeEmoji: "🎉",
  badgeText: "Gift Pick",
  // Colours (applied as --season-* CSS variables; see /assets/css/season.css)
  colors: {
    navy: "#060B28",
    navy2: "#18265E",
    navy3: "#101B47",
    navy4: "#1D2C66",
    gold: "#ffd814",
    gold2: "#D4AF37",
    goldText: "#171106"
  }
};

(function () {
  var root = document.documentElement;
  var c = SEASON.colors;
  root.style.setProperty("--season-navy", c.navy);
  root.style.setProperty("--season-navy2", c.navy2);
  root.style.setProperty("--season-navy3", c.navy3);
  root.style.setProperty("--season-navy4", c.navy4);
  root.style.setProperty("--season-gold", c.gold);
  root.style.setProperty("--season-gold2", c.gold2);
  root.style.setProperty("--season-gold-text", c.goldText);

  // Seasonal strip (top of page)
  document.querySelectorAll("[data-season-strip]").forEach(function (a) {
    a.setAttribute("href", SEASON.link);
    a.innerHTML = "<strong></strong> — " + SEASON.stripText +
      " · <span class=\"ny-strip-cta\"></span>";
    a.querySelector("strong").textContent = SEASON.name;
    a.querySelector(".ny-strip-cta").textContent = SEASON.stripCta;
  });

  // Nav pill
  document.querySelectorAll("[data-season-nav]").forEach(function (a) {
    a.setAttribute("href", SEASON.link);
    a.textContent = SEASON.name;
  });

  // Banner (homepage + seasonal page)
  document.querySelectorAll("[data-season-banner]").forEach(function (b) {
    if (SEASON.bannerImage) {
      b.classList.add("has-art");
      b.style.setProperty("--season-banner-img", "url('" + SEASON.bannerImage + "')");
    }
    var ey = b.querySelector(".ny-eyebrow");
    if (ey) ey.textContent = SEASON.bannerEyebrow;
    var h = b.querySelector("h1, h2");
    if (h) {
      var acc = h.querySelector(".accent");
      h.childNodes.forEach(function (n) {
        if (n.nodeType === 3 && n.textContent.trim()) n.textContent = SEASON.bannerTitleLead + " ";
      });
      if (acc) acc.textContent = SEASON.bannerTitleAccent;
    }
    var p = b.querySelector(".ny-copy p");
    if (p) p.textContent = SEASON.bannerCopy;
    var cta = b.querySelector(".ny-cta");
    if (cta) {
      cta.textContent = SEASON.bannerCtaText;
      if ((cta.getAttribute("href") || "").charAt(0) === "#") {
        cta.setAttribute("href", "#" + SEASON.sectionId);
      }
    }
    var ends = b.querySelector(".ny-ends");
    if (ends) ends.textContent = SEASON.bannerEnds;
    var tt = b.querySelector(".ny-tag-top");
    if (tt) tt.textContent = SEASON.tagTop;
    var tn = b.querySelector(".ny-tag-num");
    if (tn) tn.textContent = SEASON.tagNum;
    var to = b.querySelector(".ny-tag-off");
    if (to) to.textContent = SEASON.tagOff;
  });

  // Homepage deals section
  document.querySelectorAll("[data-season-section]").forEach(function (sec) {
    sec.id = SEASON.sectionId;
    var h = sec.querySelector(".ny-section-head h2");
    if (h) {
      var acc = h.querySelector(".accent");
      h.childNodes.forEach(function (n) {
        if (n.nodeType === 3 && n.textContent.trim()) n.textContent = SEASON.sectionTitleLead + " ";
      });
      if (acc) acc.textContent = SEASON.sectionTitleAccent;
    }
    var up = sec.querySelector(".ny-upto");
    if (up) up.textContent = SEASON.sectionUpto;
    var intro = sec.querySelector(".ny-intro");
    if (intro) intro.textContent = SEASON.sectionIntro;
  });
  document.querySelectorAll("[data-season-morelink]").forEach(function (a) {
    a.setAttribute("href", SEASON.link);
    a.textContent = "See all " + SEASON.name.replace(/ Deals$/, "") + " deals →";
  });

  // Product badges
  document.querySelectorAll(".badge").forEach(function (b) {
    if (b.textContent.indexOf("Gift Pick") !== -1) {
      b.textContent = SEASON.badgeEmoji + " " + SEASON.badgeText;
    }
  });
})();
