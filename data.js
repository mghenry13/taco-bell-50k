/* Taco Bell 50K — shared data + helpers.
   All race copy below is verbatim from tacobell50k.com (read 2026). */
window.TB = {
  site: "https://tacobell50k.com",
  strava: "https://strava-embeds.com/route/3141754116069360858?fullWidth=true&hideElevation=true",
  stravaRoute: "https://www.strava.com/routes/3141754116069360858",
  raceISO: "2026-10-03T07:30:00-06:00", // Saturday, October 3rd, 2026 · 7:30am MDT
  charityUrl: "https://give.achillesinternational.org/campaign/achilles-denver/c384648",
  achillesLogo: "https://tacobell50k.com/static/media/achilles-logo.68b2750590c2ec6fe989.png",

  details: {
    date: "Saturday, October 3rd, 2026",
    time: "7:30am MDT",
    location: "447 S Broadway, Denver, CO 80209"
  },

  // The course start/finish + the one sanctioned off-course stop. The 10 Taco Bell
  // stops themselves are kept secret on the real site — revealed on the course.
  start: { lat: 39.70868, lng: -104.98793, label: "Start / Finish", addr: "447 S Broadway, Denver, CO 80209" },
  washpark: { lat: 39.70208, lng: -104.97103, label: "Wash Park bathroom break", addr: "The one sanctioned off-course pit stop" },

  rules: [
    "Be present at all 10 Taco Bell stops along the courses. Zero tolerance for course cutting.",
    "Eat a menu item from at least 9 of the 10 Taco Bell stops.",
    "By the 4th stop, all entrants must have consumed at least one (1) Chalupa Supreme or one Crunchwrap Supreme (dietary restrictions will be allowed within reason).",
    "By the 8th stop, all entrants must have consumed at least one (1) Burrito Supreme or one Nachos Bell Grande (dietary restrictions will be allowed within reason).",
    "Finish under 11 hours.",
    "Drinks do not count as food.",
    "Entrants must keep all receipts and wrappers for confirmation of stupidity at the end of the run.",
    "An off-course bathroom break will be allowed at Wash Park.",
    "SURVIVORS will eventually get a commemorative item after successful completion of the run.",
    "If you intend to participate, RSVP your statement of intent. ONCE YOU RSVP, YOU ARE IN. THIS IS LIKE THE GOBLET OF FIRE.",
    "No on-course Pepto, Alka Seltzer, Pepcid A/C, Mylanta will be allowed!",
    "Additional “rules” may be added, amended, or changed to promote the intent of this run, which is to do something completely stupid."
  ],
  challenges: [
    "* Diablo Challenge - lather all items with Diablo sauce and do a Diablo shooter at the end.",
    "** Baja Blast Challenge – drink an aggregate of 2 Liters of Baja Blast during the run without vomiting."
  ],
  volunteer: "Looking for a way to help? Our volunteers are crucial for a safe and fun day for everyone. Volunteer tasks include start line, finish line, posts at Taco Bells around the city, bike sweeper crew, and more! Sign up here to join the team!",
  charity: "Please consider donating to our official charity partner, Achilles International Denver Chapter! All proceeds go directly to disabled runners in the Denver area for race entry fees, running shoes, and running-related equipment. So far, two blind runners are Taco Bell 50k Survivors!!"
};

// Live countdown to race day. Pass an object of element ids {d,h,m,s}.
window.TB_countdown = function (ids) {
  var target = new Date(window.TB.raceISO).getTime();
  function pad(n){ return String(n).padStart(2,"0"); }
  function tick(){
    var t = target - Date.now(); if (t < 0) t = 0;
    var set = function(id,v){ var e=document.getElementById(id); if(e) e.textContent=pad(v); };
    set(ids.d, Math.floor(t/86400000));
    set(ids.h, Math.floor(t/3600000)%24);
    set(ids.m, Math.floor(t/60000)%60);
    set(ids.s, Math.floor(t/1000)%60);
  }
  tick(); setInterval(tick, 1000);
};

// Inject the verbatim rules into a list element.
window.TB_renderRules = function (ulEl, liClass, numbered) {
  ulEl.innerHTML = window.TB.rules.map(function (r, i) {
    var num = numbered ? '<span class="rnum">' + (i + 1) + '</span>' : '';
    return '<li class="' + (liClass || "") + '">' + num + '<span>' + r + '</span></li>';
  }).join("");
};

// Themed Leaflet map: the real Strava racetrack + 10 Taco Bell stops + Wash Park.
// Needs route.js loaded first (window.TB_ROUTE, window.TB_STOPS).
// opts:{tile, line, casing, marker, accent, glow}
window.TB_buildMap = function (id, opts) {
  opts = opts || {};
  var route = window.TB_ROUTE || [];
  var stops = window.TB_STOPS || [];
  var pin = opts.marker || "#e3137b";
  var accent = opts.accent || "#ffd200";

  // one-time CSS for the legend (markers are fully inline-styled)
  if (!document.getElementById("tb-map-css")) {
    var st = document.createElement("style"); st.id = "tb-map-css";
    st.textContent =
      ".tb-legend{background:rgba(0,0,0,.8);color:#fff;padding:9px 11px;border-radius:10px;" +
      "font:600 11px/1.6 system-ui,sans-serif;max-width:210px;box-shadow:0 4px 14px rgba(0,0,0,.5)}" +
      ".tb-legend b{font-size:12px;display:block;margin-bottom:3px}" +
      ".tb-pin{background:none;border:0}";
    document.head.appendChild(st);
  }

  var map = L.map(id, { scrollWheelZoom: false });
  L.tileLayer(opts.tile || "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    { maxZoom: 19, attribution: "&copy; OpenStreetMap &copy; CARTO" }).addTo(map);

  // the racetrack: dark casing under a themed line
  if (route.length) {
    L.polyline(route, { color: opts.casing || "#000", weight: 9, opacity: .45,
      lineJoin: "round", lineCap: "round" }).addTo(map);
    L.polyline(route, { color: opts.line || "#ff2e9a", weight: 5, opacity: .95,
      lineJoin: "round", lineCap: "round" }).addTo(map);
  }

  function marker(lat, lng, glyph, bg, ring, big, badge, title, body, link) {
    var size = big ? 46 : 36;
    var shadow = opts.glow ? "0 0 14px " + ring : "0 4px 8px rgba(0,0,0,.55)";
    var num = badge != null
      ? '<span style="position:absolute;top:-7px;right:-7px;background:' + ring +
        ';color:#000;font:700 10px sans-serif;width:17px;height:17px;border-radius:50%;' +
        'display:flex;align-items:center;justify-content:center;border:1.5px solid #000">' + badge + '</span>'
      : '';
    var html = '<div style="width:' + size + 'px;height:' + size + 'px;border-radius:50%;' +
      'display:flex;align-items:center;justify-content:center;font-size:' + (big ? 22 : 17) + 'px;' +
      'background:' + bg + ';border:3px solid ' + ring + ';box-shadow:' + shadow + ';position:relative">' +
      glyph + num + '</div>';
    var icon = L.divIcon({ className: "tb-pin", html: html,
      iconSize: [size, size], iconAnchor: [size/2, size/2], popupAnchor: [0, -size/2] });
    var popup = '<b>' + glyph + ' ' + title + '</b><br>' + body;
    if (link) popup += '<br><a href="' + link + '" target="_blank" rel="noopener" style="display:inline-block;margin-top:8px;font-weight:700;color:#1a73e8;text-decoration:none">📍 Open in Google Maps ↗</a>';
    L.marker([lat, lng], { icon: icon, zIndexOffset: big ? 1000 : 0 }).addTo(map)
      .bindPopup(popup);
  }

  stops.forEach(function (s) {
    var ring = s.big ? accent : pin;
    marker(s.lat, s.lng, s.glyph, pin, ring, s.big, s.n, s.label, s.eat, s.gmaps);
  });

  var w = window.TB.washpark;
  marker(w.lat, w.lng, "🚻", "#2b6cb0", "#ffffff", false, null, w.label, w.addr,
    "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Washington Park, Denver, CO"));

  map.fitBounds(route.length ? route : [[w.lat, w.lng]], { padding: [45, 45] });

  var lg = L.control({ position: "bottomleft" });
  lg.onAdd = function () {
    var d = L.DomUtil.create("div", "tb-legend");
    d.innerHTML = "<b>Eat to survive 🌮</b>" +
      "🏁 start · 🏆 finish<br>" +
      "🌯 Chalupa/Crunchwrap by #4<br>" +
      "🧀 Burrito Sup./Nachos by #8<br>" +
      "🌮 menu item · 🌶️ sauce · 🚻 Wash Park";
    return d;
  };
  lg.addTo(map);
  return map;
};

// ---- Clickable, numbered Taco Bell list + FAQ ----
window.TB.faq = [
  { q: "Wait — is this an official Taco Bell event?",
    a: "Nope. This event is not sponsored by or endorsed by Taco Bell Corp., so be cool. It's a self-supported novelty run — no aid stations, no timing chips, no podium." },
  { q: "How far is it, and how long do I have?",
    a: "It's a 50K — about 31 miles, run as a 30.9-mile loop around Denver. You must finish under 11 hours." },
  { q: "How many Taco Bells, and what do I have to eat?",
    a: "Ten. Eat a menu item from at least 9 of the 10 stops. By the 4th stop you must have eaten a Chalupa Supreme or Crunchwrap Supreme; by the 8th, a Burrito Supreme or Nachos BellGrande. Drinks do not count as food." },
  { q: "Where and when does it start?",
    a: "447 S Broadway, Denver, CO 80209 at 7:30am MDT, the first Saturday of October (next up: Saturday, October 3rd, 2026) — timed to coincide with International Taco Day." },
  { q: "How do I get in?",
    a: "RSVP your statement of intent. ONCE YOU RSVP, YOU ARE IN. THIS IS LIKE THE GOBLET OF FIRE." },
  { q: "Can I bring Pepto or antacids?",
    a: "No on-course Pepto, Alka Seltzer, Pepcid A/C, or Mylanta is allowed. It's a good idea to engage in gastric training beforehand." },
  { q: "Is there a bathroom break?",
    a: "Yes — one off-course bathroom break is allowed at Wash Park. Keep all receipts and wrappers for confirmation of stupidity at the finish." },
  { q: "What do I win?",
    a: "SURVIVORS eventually get a commemorative item — and are revered and heckled for life. Feeling brave? Try the Diablo Challenge or the Baja Blast Challenge." }
];

window.TB_renderStopList = function (el) {
  if (!el || !window.TB_STOPS) return;
  el.innerHTML = '<ol class="tb-list">' + window.TB_STOPS.map(function (s) {
    var name = s.label.indexOf("Start") > -1 ? "Start / Finish" : "Taco Bell";
    return '<li><a href="' + s.gmaps + '" target="_blank" rel="noopener" title="Open in Google Maps">' +
      '<span class="tl-n">' + s.n + '</span>' +
      '<span class="tl-g">' + s.glyph + '</span>' +
      '<span class="tl-a"><b>' + name + '</b> ' + s.short + '</span>' +
      '<span class="tl-m">Maps ↗</span></a></li>';
  }).join("") + '</ol>';
};

window.TB_renderFAQ = function (el) {
  if (!el || !window.TB.faq) return;
  el.innerHTML = '<div class="tb-faq">' + window.TB.faq.map(function (f) {
    return '<details><summary>' + f.q + '</summary><p>' + f.a + '</p></details>';
  }).join("") + '</div>';
};

(function () {
  if (document.getElementById("tb-ui-css")) return;
  var s = document.createElement("style"); s.id = "tb-ui-css";
  s.textContent =
    ".tb-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}" +
    ".tb-list a{display:flex;align-items:center;gap:9px;text-decoration:none;color:inherit;border:1px solid rgba(128,128,128,.45);border-radius:10px;padding:8px 11px;font-size:14px;transition:transform .1s ease,border-color .1s ease}" +
    ".tb-list a:hover{transform:translateY(-2px);border-color:currentColor}" +
    ".tb-list .tl-n{font-weight:900;min-width:1.5em;text-align:center;opacity:.85}" +
    ".tb-list .tl-g{font-size:18px;line-height:1}" +
    ".tb-list .tl-a{flex:1;line-height:1.25;font-size:13px}" +
    ".tb-list .tl-m{margin-left:auto;font-size:12px;font-weight:700;opacity:.65;white-space:nowrap}" +
    ".tb-faq details{border:1px solid rgba(128,128,128,.45);border-radius:10px;padding:10px 14px;margin-bottom:8px}" +
    ".tb-faq summary{cursor:pointer;font-weight:700;font-size:16px;list-style:none}" +
    ".tb-faq summary::-webkit-details-marker{display:none}" +
    ".tb-faq summary::before{content:'\\002B  ';opacity:.55;font-weight:900}" +
    ".tb-faq details[open] summary::before{content:'\\2212  '}" +
    ".tb-faq p{margin:10px 0 2px;opacity:.85;line-height:1.55;font-size:15px}";
  document.head.appendChild(s);
})();
