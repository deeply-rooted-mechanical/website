document.documentElement.classList.add("js");

// Phone menu
(function () {
  var btn = document.querySelector(".menu-btn"), nav = document.getElementById("mainnav");
  if (!btn || !nav) return;
  btn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
})();

// Request form: pre-select from ?type=, show only the fields that apply, retitle the page
(function () {
  var f = document.querySelector('form[name="service-request"]');
  if (!f) return;
  var P = "Build-out / new construction"; // Rooted change list #125: a project request goes to Matt (bid board), not the service team
  var map = { service: "Service call", assessment: "Free Equipment Assessment", quote: "Quote", maintenance: "Maintenance / tune-up", project: P };
  var titles = { "Service call": "Request service", "Free Equipment Assessment": "Book a Free Equipment Assessment",
                 "Quote": "Request a quote or install", "Maintenance / tune-up": "Maintenance and tune-ups" };
  titles[P] = "Send us your project";
  var title = document.getElementById("formTitle"), sub = document.getElementById("formSub"),
      desc = document.getElementById("formDesc"), dl = document.getElementById("descLabel");
  var copy = {
    "Service call": ["For no heat, no cooling or anything urgent, call (810) 360-9664 and press 1, any hour.", "What's going on?", "For example: rooftop unit 2 is blowing warm air"],
    "Free Equipment Assessment": ["We walk your equipment and send a written condition report for every unit. No cost and no obligation.", "Tell us about your building", "For example: one-story office, 4 rooftop units, a few are 15+ years old"],
    "Quote": ["Tell us about the project. Attach drawings or photos if you have them, and we will follow up with questions or a price.", "Describe the project", "For example: replace two 10-ton rooftop units, or a 6,000 SF office build-out"],
    "Maintenance / tune-up": ["We schedule the visits so you never have to remember.", "What equipment do you have?", "For example: furnace and central air, or 6 rooftop units"]
  };
  copy[P] = ["Build-outs, new construction and design-build. Attach your plans if you have them - our owner, Matt Pastor, reviews every project himself.", "Tell us about the project", "For example: 1,200 SF nail salon build-out, plans attached, landlord requires a new rooftop unit"];
  function sync() {
    var t = f.querySelector('input[name="request_type"]:checked');
    var p = f.querySelector('input[name="property_type"]:checked');
    var tv = t ? t.value : "", pv = p ? p.value : "";
    var big = tv === "Quote" || tv === P || tv === "Free Equipment Assessment";
    f.classList.toggle("show-plans", big);
    f.classList.toggle("show-commercial", pv === "Commercial");
    if (title && titles[tv]) title.textContent = titles[tv];
    var al = document.getElementById("addrLabel"), st = document.getElementById("submitText");
    if (al) al.textContent = big ? "Project or building address" : "Service address";
    var em = f.querySelector('input[name="email"]'), emo = em && em.parentNode.querySelector(".opt");
    if (em) { var need = big; em.required = need; if (emo) emo.textContent = need ? (tv === P ? "(so Matt can reply about your plans)" : "(so we can send your quote or report)") : "(optional)"; }
    if (st) st.textContent = tv === P ? "Send my project" : tv === "Quote" ? "Send project details" : tv === "Free Equipment Assessment" ? "Book my assessment" : "Send request";
    if (copy[tv]) { if (sub) sub.textContent = copy[tv][0]; if (dl) dl.textContent = copy[tv][1]; if (desc) desc.placeholder = copy[tv][2]; }
    // Rooted change list #174 (Matt 12/8/2026): homeowners don't book a Free Equipment Assessment - their plan is already priced, so they join online instead
    var home = tv === "Free Equipment Assessment" && pv === "Residential", hp = document.getElementById("homePlan"), sb = f.querySelector('button[type="submit"]');
    if (hp) hp.hidden = !home; if (sb) { sb.disabled = home; sb.style.display = home ? "none" : ""; }
    f.classList.toggle("home-assess", home);
  }
  f.addEventListener("submit", function (ev) { var t = f.querySelector('input[name="request_type"]:checked'), p = f.querySelector('input[name="property_type"]:checked');
    if (t && p && t.value === "Free Equipment Assessment" && p.value === "Residential") { ev.preventDefault(); var hp = document.getElementById("homePlan"); if (hp) { hp.hidden = false; hp.scrollIntoView({ block: "center" }); } } });
  var t = new URLSearchParams(location.search).get("type");
  if (t && map[t]) {
    var r = f.querySelector('input[name="request_type"][value="' + map[t] + '"]');
    if (r) r.checked = true;
    if (t === "assessment") {
      var c = f.querySelector('input[name="property_type"][value="Commercial"]');
      if (c) c.checked = true;
    }
  }
  var hero = document.querySelector(".page-hero");
  var heroImg = { "Quote": "rtu-crane.jpg", "Free Equipment Assessment": "exhaust-fan.jpg" }; heroImg[P] = "buildout.jpg";
  var _sync = sync;
  sync = function () {
    _sync();
    var c = f.querySelector('input[name="request_type"]:checked');
    if (hero) hero.style.setProperty("--hero", "url('/assets/img/" + ((c && heroImg[c.value]) || "service-tech.jpg") + "')");
  };
  f.addEventListener("change", sync);
  sync();
  // Rooted change list #210 (Matt 12/15/2026): a real preferred date - today through one year out
  var pd = document.getElementById("prefDate");
  if (pd) { var iso = function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
    var now = new Date(), yr = new Date(now.getTime() + 365 * 864e5); pd.min = iso(now); pd.max = iso(yr); }
})();

// Personal referral links (Rooted change list #236, Matt 12/22/2026): /r/ethan lands here with ?ref=ethan. The first name is remembered on this device for 90 days,
// so the request form and the plan Join page can say who sent them. Rooted decides what it means - a made-up name does nothing there.
(function () {
  var KEY = "drm_ref", clean = function (v) { v = String(v || "").toLowerCase(); return /^[a-z][a-z-]{1,29}$/.test(v) ? v : ""; };
  var code = clean(new URLSearchParams(location.search).get("ref"));
  try {
    if (code) localStorage.setItem(KEY, JSON.stringify({ code: code, at: Date.now() }));
    else { var o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o && Date.now() - o.at < 90 * 864e5) code = clean(o.code); }
  } catch (e) {}
  if (!code) return;
  var f = document.querySelector('form[name="service-request"]');
  if (f) {
    var h = f.querySelector('input[name="ref"]'), n = f.querySelector('input[name="referred_by"]');
    if (h) h.value = code;
    if (n && !n.value) n.value = code.charAt(0).toUpperCase() + code.slice(1);
  }
  document.querySelectorAll('a[href^="https://crm.deeplyrootedhvac.com/api/plan/join"]').forEach(function (a) {
    a.href += (a.href.indexOf("?") < 0 ? "?" : "&") + "ref=" + encodeURIComponent(code);
  });
})();

// Live Google rating + review count (Netlify function, cached daily).
// The numbers typed into the page stay as the fallback if the lookup fails.
(function () {
  var els = document.querySelectorAll("[data-g]");
  if (!els.length || !window.fetch) return;
  fetch("/api/google-rating").then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d || !d.count) return;
    els.forEach(function (el) {
      var v = el.getAttribute("data-g") === "count" ? d.count : d.rating;
      if (v) el.textContent = v;
    });
  }).catch(function () {});
})();
