/* Best Perfect Deals "Ask me" assistant.
   Answers only from the site's own product index (assistant-data.js, generated
   from products.json). No external AI, no invented prices/discounts/stock.
   No match -> honest "not on our site" + Amazon search link with tag maza00-20. */
(function () {
  "use strict";
  var TAG = "maza00-20";
  var FLIGHTS_SITE = "/flights/";
  var FLIGHTS_MAZA = "https://mazaaroundtheworld.com";

  /* ---------- language helpers ---------- */
  function isArabic(s) { return /[\u0600-\u06FF]/.test(s || ""); }

  /* Arabic + Franco-Arabic (Arabizi) -> English product keywords */
  var SYN = {
    "سماعات": "headphones", "سماعة": "headphones", "sama3at": "headphones", "sama3a": "headphones",
    "لابتوب": "laptop", "laptop": "laptop", "كمبيوتر": "computer", "computer": "computer",
    "موبايل": "phone", "هاتف": "phone", "تليفون": "phone", "mobile": "phone", "فون": "phone",
    "ساعة": "watch", "sa3a": "watch", "حذاء": "shoes", "جزمة": "shoes", "كوتشي": "shoes", "gazma": "shoes", "kotshi": "shoes",
    "كاميرا": "camera", "camera": "camera", "تلفزيون": "tv", "television": "tv",
    "قهوة": "coffee", "ahwa": "coffee", "qahwa": "coffee", "ماكينة": "maker",
    "عطر": "perfume", "برفان": "perfume", "perfume": "perfume",
    "مكياج": "makeup", "ميكب": "makeup", "makeup": "makeup",
    "حفاضات": "diapers", "بامبرز": "diapers", "pampers": "diapers",
    "لعبة": "toy", "لعب": "toys", "ألعاب": "toys", "le3ba": "toy", "la3b": "toys",
    "شنطة": "bag", "shanta": "bag", "نظارة": "sunglasses", "nadara": "sunglasses",
    "ثلاجة": "refrigerator", "تلاجة": "refrigerator", "غسالة": "washer", "مكنسة": "vacuum", "maknasa": "vacuum",
    "قلاية": "air fryer", "اير": "air", "فراير": "fryer",
    "شامبو": "shampoo", "كريم": "cream", "سيروم": "serum",
    "هدية": "gift", "هدايا": "gifts", "hedaya": "gift", "كريسماس": "christmas",
    "بيبي": "baby", "طفل": "baby", "أطفال": "kids", "اطفال": "kids", "atfal": "kids",
    "كتاب": "book", "كتب": "books", "ketab": "book", "kotob": "books",
    "دراع": "controller", "كنترولر": "controller", "بلايستيشن": "playstation", "playstation": "playstation",
    "اكس": "xbox", "xbox": "xbox", "شاحن": "charger", "sha7en": "charger",
    "تابلت": "tablet", "ايباد": "ipad", "سمارت": "smart",
    "ملابس": "clothing", "هدوم": "clothing", "فستان": "dress", "جاكيت": "jacket",
    "مطبخ": "kitchen", "matba5": "kitchen", "عصارة": "blender", "خلاط": "blender", "5allat": "blender",
    "رياضة": "sports", "جيم": "fitness", "أدوات": "tools", "عدة": "tools"
  };
  var FLIGHT_WORDS = ["flight", "flights", "ticket", "tickets", "airfare", "airline", "plane",
    "طيران", "تذكرة", "تذاكر", "طيارة", "رحلة", "tayaran", "tazkara", "tazaker", "tayara", "re7la"];
  var STOP = { the:1, a:1, an:1, i:1, want:1, need:1, looking:1, for:1, me:1, please:1, find:1,
    show:1, buy:1, get:1, any:1, some:1, good:1, best:1, cheap:1, price:1, deal:1, deals:1,
    offer:1, offers:1, on:1, in:1, of:1, to:1, with:1, and:1, or:1, is:1, there:1, do:1, you:1,
    have:1, "عايز":1, "عاوز":1, "محتاج":1, "بدور":1, "على":1, "في":1, "من":1, "لو":1, "سمحت":1,
    "aayez":1, "3ayez":1, "3awiz":1, "me7tag":1, "badawwar":1, "ala":1, "3ala":1 };

  function tokens(q) {
    var raw = String(q || "").toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, " ").split(/\s+/).filter(Boolean);
    var out = [];
    raw.forEach(function (t) {
      if (STOP[t]) return;
      if (SYN[t]) SYN[t].split(" ").forEach(function (x) { out.push(x); });
      else out.push(t);
    });
    return out;
  }
  function isFlightQuery(q) {
    var low = " " + String(q || "").toLowerCase() + " ";
    return FLIGHT_WORDS.some(function (w) { return low.indexOf(w) !== -1; });
  }

  /* Strict matching: a product must match at least one real query token in its
     name/brand/department. No token match -> no results (never random filler). */
  function search(data, q) {
    var toks = tokens(q);
    if (!toks.length) return [];
    var scored = [];
    for (var i = 0; i < data.length; i++) {
      var p = data[i];
      var name = p.n.toLowerCase(), brand = (p.b || "").toLowerCase(),
          dept = ((p.c || "") + " " + (p.br || "")).toLowerCase();
      var score = 0, matched = 0;
      toks.forEach(function (t) {
        if (name.indexOf(t) !== -1) { score += 3; matched++; }
        else if (brand === t) { score += 3; matched++; }
        else if (dept.indexOf(t) !== -1) { score += 1; matched++; }
      });
      if (matched > 0) scored.push({ p: p, score: score, matched: matched });
    }
    /* require all tokens matched when the query has 2+ tokens, unless that
       leaves nothing, in which case require at least half (rounded up) */
    var need = toks.length;
    var strict = scored.filter(function (s) { return s.matched >= need; });
    if (!strict.length && toks.length > 1) {
      need = Math.ceil(toks.length / 2);
      strict = scored.filter(function (s) { return s.matched >= need && s.score >= 3; });
    }
    strict.sort(function (a, b) { return b.score - a.score; });
    return strict.slice(0, 6).map(function (s) { return s.p; });
  }
  function amazonSearchUrl(q) {
    return "https://www.amazon.com/s?k=" + encodeURIComponent(q) + "&tag=" + TAG;
  }
  function productUrl(p) { return "https://www.amazon.com/dp/" + p.a + "?tag=" + TAG; }
  function thumbStyle(img) {
    var m = /^sp\/(\d+)\/(\d+)$/.exec(img || "");
    if (!m) return "";
    var sheet = ("0" + m[1]).slice(-2), cell = parseInt(m[2], 10);
    var x = (cell % 5) * 25, y = Math.floor(cell / 5) * (100 / 3);
    return "background-image:url(/assets/sprites/s" + sheet + ".jpg);background-position:" + x + "% " + y.toFixed(4) + "%";
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { tokens: tokens, search: search, isFlightQuery: isFlightQuery,
      isArabic: isArabic, amazonSearchUrl: amazonSearchUrl, productUrl: productUrl, thumbStyle: thumbStyle };
    return;
  }

  /* ---------- UI ---------- */
  var CART = '<img src="/favicon-192x192.png" alt="" style="width:30px;height:30px">';
  var MIC = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  var btn = document.createElement("button");
  btn.id = "bpd-ask-btn"; btn.type = "button";
  btn.setAttribute("aria-label", "Ask me — product help");
  btn.innerHTML = '<span class="bpd-ask-ico">' + CART + '</span><span>Ask me</span>';

  var panel = document.createElement("div");
  panel.id = "bpd-ask-panel"; panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Ask me assistant");
  panel.innerHTML =
    '<div class="bpd-ask-head"><span class="bpd-ask-ico">' + CART + '</span>' +
    '<div><h2>Ask me</h2><p>Tell me what you are looking for</p></div>' +
    '<button class="bpd-ask-close" type="button" aria-label="Close">&times;</button></div>' +
    '<div class="bpd-ask-msgs"></div>' +
    '<form class="bpd-ask-form"><button type="button" class="bpd-mic" aria-label="Speak your question" title="Press to speak, press again to send">' + MIC + '</button>' +
    '<input type="text" autocomplete="off" placeholder="e.g. wireless headphones">' +
    '<button type="submit">Send</button></form>' +
    '<div class="bpd-ask-foot">As an Amazon Associate I earn from qualifying purchases.</div>';

  document.body.appendChild(btn);
  document.body.appendChild(panel);
  var msgs = panel.querySelector(".bpd-ask-msgs");
  var form = panel.querySelector(".bpd-ask-form");
  var input = form.querySelector("input");
  var micBtn = form.querySelector(".bpd-mic");
  var greeted = false, dataPromise = null, uiArabic = false;

  function loadData() {
    if (window.BPD_ASSISTANT_DATA) return Promise.resolve(window.BPD_ASSISTANT_DATA);
    if (!dataPromise) dataPromise = new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = "/assets/js/assistant-data.js";
      s.onload = function () { res(window.BPD_ASSISTANT_DATA || []); };
      s.onerror = rej;
      document.head.appendChild(s);
    });
    return dataPromise;
  }
  function addMsg(text, who, arabic) {
    var d = document.createElement("div");
    d.className = "bpd-msg " + who;
    if (arabic) d.setAttribute("dir", "rtl");
    d.textContent = text;
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
    return d;
  }
  function addHtml(html) {
    var d = document.createElement("div");
    d.innerHTML = html;
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
    return d;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function greet() {
    if (greeted) return; greeted = true;
    addMsg("Hi! 👋 Tell me a product you are looking for and I will find it on our site — or tap the mic and just say it.", "bot");
    var chips = ["Wireless headphones", "Air fryer", "Christmas gifts", "Flight tickets"];
    addHtml('<div class="bpd-chips">' + chips.map(function (c) {
      return '<button type="button" class="bpd-chip">' + esc(c) + "</button>"; }).join("") + "</div>");
    msgs.querySelectorAll(".bpd-chip").forEach(function (ch) {
      ch.addEventListener("click", function () { ask(ch.textContent); });
    });
  }

  function answer(q) {
    var ar = isArabic(q);
    uiArabic = ar;
    if (isFlightQuery(q)) {
      addMsg(ar ? "تذاكر الطيران عندنا في صفحة الطيران — تقدر تبحث وتحجز من هناك على طول ✈️"
                : "For flight tickets, head to our flights page — you can search and book right there ✈️", "bot", ar);
      addHtml('<div class="bpd-cards"><div class="bpd-card"><div class="bpd-info">' +
        '<div class="bpd-name">' + (ar ? "ابحث عن رحلات واحجز" : "Search flights & book") + '</div>' +
        '<div class="bpd-dept">bestperfectdeals.com/flights</div>' +
        '<a class="bpd-btn alt" href="' + FLIGHTS_SITE + '">' + (ar ? "افتح صفحة الطيران" : "Open the flights page") + "</a> " +
        '<a class="bpd-btn" href="' + FLIGHTS_MAZA + '" target="_blank" rel="noopener">mazaaroundtheworld.com</a>' +
        "</div></div></div>");
      return;
    }
    loadData().then(function (data) {
      var results = search(data, q);
      if (results.length) {
        addMsg(ar ? "لقيت لك دول عندنا على الموقع 👇 دوس على أي واحد عشان تشوف سعره النهاردة على أمازون."
                  : "Found these on our site 👇 Tap one to check today's price on Amazon.", "bot", ar);
        addHtml('<div class="bpd-cards">' + results.map(function (p) {
          return '<div class="bpd-card"><div class="bpd-thumb" style="' + thumbStyle(p.i) + '"></div>' +
            '<div class="bpd-info"><div class="bpd-name">' + esc(p.n) + '</div>' +
            '<div class="bpd-dept">' + esc(p.c) + (p.br ? " › " + esc(p.br) : "") + "</div>" +
            '<a class="bpd-btn" href="' + productUrl(p) + '" target="_blank" rel="noopener sponsored">' +
            (ar ? "شوف السعر على أمازون" : "Check Price on Amazon") + "</a></div></div>";
        }).join("") + "</div>");
        addHtml('<div class="bpd-chips"><a class="bpd-chip" href="' + amazonSearchUrl(q) +
          '" target="_blank" rel="noopener sponsored">' +
          (ar ? "دور على اختيارات أكتر في أمازون" : "See more options on Amazon") + "</a></div>");
      } else {
        addMsg(ar ? "المنتج ده مش عندنا على الموقع دلوقتي. تقدر تدور عليه في أمازون على طول من الزرار ده 👇"
                  : "That one is not on our site right now. You can search for it directly on Amazon with this button 👇", "bot", ar);
        addHtml('<div class="bpd-cards"><div class="bpd-card"><div class="bpd-info">' +
          '<a class="bpd-btn" href="' + amazonSearchUrl(q) + '" target="_blank" rel="noopener sponsored">' +
          (ar ? "ابحث في أمازون عن: " : "Search Amazon for: ") + esc(q) + "</a></div></div></div>");
      }
    }).catch(function () {
      addMsg(ar ? "حصلت مشكلة في تحميل المنتجات. جرب تدور في أمازون على طول 👇"
                : "I could not load our products. You can search Amazon directly 👇", "bot", ar);
      addHtml('<div class="bpd-cards"><div class="bpd-card"><div class="bpd-info">' +
        '<a class="bpd-btn" href="' + amazonSearchUrl(q) + '" target="_blank" rel="noopener sponsored">Search Amazon</a></div></div></div>');
    });
  }
  function ask(q) {
    q = String(q || "").trim();
    if (!q) return;
    addMsg(q, "user", isArabic(q));
    answer(q);
  }

  btn.addEventListener("click", function () {
    panel.classList.toggle("open");
    if (panel.classList.contains("open")) { greet(); loadData(); input.focus(); }
  });
  panel.querySelector(".bpd-ask-close").addEventListener("click", function () {
    panel.classList.remove("open");
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = input.value; input.value = "";
    ask(q);
  });

  /* ---------- microphone: press to start, press again to send ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var rec = null, listening = false, finalText = "";
  function setListening(on) {
    listening = on;
    micBtn.classList.toggle("listening", on);
    micBtn.setAttribute("aria-pressed", on ? "true" : "false");
    input.placeholder = on ? (uiArabic ? "بسمعك… دوس المايك تاني عشان تبعت" : "Listening… press the mic again to send")
                           : "e.g. wireless headphones";
  }
  micBtn.addEventListener("click", function () {
    if (!SR) {
      addMsg(uiArabic ? "المتصفح ده مش بيدعم الكلام بالمايك. اكتب سؤالك هنا وأنا أجاوبك."
                      : "Voice input is not supported in this browser. Type your question here and I will answer.", "bot", uiArabic);
      input.focus();
      return;
    }
    if (listening) { /* second press = stop + send */
      if (rec) rec.stop();
      return;
    }
    finalText = "";
    rec = new SR();
    rec.lang = uiArabic ? "ar-EG" : "en-US";
    rec.interimResults = true;
    rec.continuous = true;
    rec.onresult = function (e) {
      var interim = "";
      for (var i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalText += e.results[i][0].transcript;
        else interim += e.results[i][0].transcript;
      }
      input.value = (finalText + interim).trim();
    };
    rec.onerror = function (e) {
      setListening(false);
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        addMsg(uiArabic ? "المايك مقفول. اسمح للموقع يستخدم المايك أو اكتب سؤالك."
                        : "Microphone is blocked. Allow mic access for this site, or type your question.", "bot", uiArabic);
      }
    };
    rec.onend = function () {
      var wasListening = listening;
      setListening(false);
      var q = input.value.trim();
      if (wasListening && q) { input.value = ""; ask(q); }
    };
    try { rec.start(); setListening(true); } catch (err) { setListening(false); }
  });
})();
