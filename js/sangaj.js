/* Šangaj Street Food — glavna strana. Učitava se samo na index.html. */
(function () {
  "use strict";
  var doc = document.documentElement;
  var RM = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var DESK = window.matchMedia ? window.matchMedia("(min-width: 900px)") : { matches: true };

  /* ---------- status otvoreno / zatvoreno ---------- */
  // [otvaranje, zatvaranje] u minutima od ponoći; indeks = dan (0 = nedelja)
  var HOURS = [[960, 1380], [540, 1380], [540, 1380], [540, 1380], [540, 1380], [540, 1440], [540, 1440]];
  function hhmm(m) {
    if (m >= 1440) return "ponoći";
    var h = Math.floor(m / 60), mm = m % 60;
    return (h < 10 ? "0" : "") + h + ":" + (mm < 10 ? "0" : "") + mm;
  }
  function statusNow() {
    var n = new Date(), d = n.getDay(), m = n.getHours() * 60 + n.getMinutes();
    var t = HOURS[d];
    if (m >= t[0] && m < t[1]) return { open: true, detail: "do " + hhmm(t[1]) };
    if (m < t[0]) return { open: false, detail: "otvaramo u " + hhmm(t[0]) };
    return { open: false, detail: "sutra od " + hhmm(HOURS[(d + 1) % 7][0]) };
  }
  function paintStatus() {
    var s = statusNow();
    document.querySelectorAll("[data-status]").forEach(function (el) {
      el.hidden = false;
      el.classList.toggle("is-open", s.open);
      el.classList.toggle("is-closed", !s.open);
      var l = el.querySelector(".open-label"), dt = el.querySelector(".open-detail");
      if (l) l.textContent = s.open ? "Sada otvoreno" : "Sada zatvoreno";
      if (dt) dt.textContent = s.detail;
    });
  }

  /* ---------- otkrivanje pri skrolu ---------- */
  function initReveal() {
    var els = document.querySelectorAll("[data-ss-reveal]");
    if (RM.matches || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      var batch = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        if (el.getAttribute("data-ss-reveal") === "dish") {
          el.style.setProperty("--d", Math.min(batch, 3) * 0.07 + "s");
          batch++;
        }
        el.classList.add("is-in");
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- tabovi menija ---------- */
  function initTabs() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll(".ss-tab"));
    function select(t, focus) {
      if (t.classList.contains("is-active")) return;
      tabs.forEach(function (x) {
        var on = x === t;
        x.classList.toggle("is-active", on);
        x.setAttribute("aria-selected", on ? "true" : "false");
        x.tabIndex = on ? 0 : -1;
        var p = document.getElementById(x.getAttribute("aria-controls"));
        if (!p) return;
        p.hidden = !on;
        p.classList.remove("ss-in");
        if (on) {
          void p.offsetWidth;
          p.classList.add("ss-in");
          // jela u novom panelu odmah vidljiva
          p.querySelectorAll("[data-ss-reveal]").forEach(function (el) { el.classList.add("is-in"); });
        }
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, j = -1;
        if (k === "ArrowRight") j = (i + 1) % tabs.length;
        else if (k === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
        else if (k === "Home") j = 0;
        else if (k === "End") j = tabs.length - 1;
        if (j < 0) return;
        e.preventDefault();
        select(tabs[j], true);
      });
    });
  }

  /* ---------- mobilni meni ---------- */
  function initDrawer() {
    var drawer = document.getElementById("drawer");
    var open = document.getElementById("burger");
    var close = document.getElementById("drawerClose");
    if (!drawer || !open) return;
    function set(on) {
      drawer.classList.toggle("is-open", on);
      drawer.setAttribute("aria-hidden", on ? "false" : "true");
      open.setAttribute("aria-expanded", on ? "true" : "false");
      document.body.style.overflow = on ? "hidden" : "";
      if (on && close) setTimeout(function () { close.focus(); }, 60);
      if (!on) open.focus({ preventScroll: true });
    }
    open.addEventListener("click", function () { set(true); });
    if (close) close.addEventListener("click", function () { set(false); });
    drawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { drawer.classList.remove("is-open"); drawer.setAttribute("aria-hidden", "true"); open.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; });
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && drawer.classList.contains("is-open")) set(false); });
  }

  /* ---------- hero video ---------- */
  function initVideo() {
    var v = document.getElementById("heroVideo");
    var b = document.getElementById("videoToggle");
    if (!v) return;
    v.muted = true;
    function setBtn(paused) {
      if (!b) return;
      b.setAttribute("aria-pressed", paused ? "true" : "false");
      b.setAttribute("aria-label", paused ? "Pusti video" : "Pauziraj video");
    }
    function play() { var p = v.play(); if (p && p.catch) p.catch(function () { setBtn(true); }); }
    if (RM.matches) { v.removeAttribute("autoplay"); v.pause(); setBtn(true); }
    else if (v.readyState >= 2) play(); else v.addEventListener("loadeddata", play, { once: true });
    v.addEventListener("pause", function () { setBtn(true); });
    v.addEventListener("play", function () { setBtn(false); });
    if (b) b.addEventListener("click", function () { if (v.paused) play(); else v.pause(); });
  }

  /* ---------- trake koje reaguju na brzinu skrola ---------- */
  var tapes = [];
  var tapesVisible = false;
  function initTapes() {
    var wrap = document.querySelector(".ss-tapes");
    if (!wrap) return;
    document.querySelectorAll(".ss-tape-track").forEach(function (tr) {
      tapes.push({ el: tr, dir: parseFloat(tr.getAttribute("data-dir")) || -1, x: 0, w: 0 });
    });
    function measure() { tapes.forEach(function (t) { t.w = t.el.firstElementChild ? t.el.firstElementChild.offsetWidth : 0; }); }
    measure();
    window.addEventListener("resize", measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    if (RM.matches) return;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { tapesVisible = en[0].isIntersecting; if (tapesVisible) kick(); }, { rootMargin: "100px 0px" }).observe(wrap);
    } else tapesVisible = true;
    kick();
  }
  var rafOn = false, lastT = 0, lastY = window.scrollY || 0, boost = 0;
  function kick() { if (!rafOn) { rafOn = true; lastT = 0; requestAnimationFrame(loop); } }
  function loop(ts) {
    if (!tapesVisible || document.hidden) { rafOn = false; return; }
    var dt = lastT ? Math.min((ts - lastT) / 1000, 0.05) : 0.016;
    lastT = ts;
    var y = window.scrollY || 0;
    var v = Math.abs(y - lastY) / Math.max(dt, 0.001);
    lastY = y;
    var target = Math.min(v * 0.35, 420);
    boost += (target - boost) * (target > boost ? 0.25 : 0.05);
    var speed = 46 + boost;
    tapes.forEach(function (t) {
      if (!t.w) return;
      t.x += t.dir * speed * dt;
      if (t.x <= -t.w) t.x += t.w;
      if (t.x > 0) t.x -= t.w;
      t.el.style.transform = "translate3d(" + t.x.toFixed(2) + "px,0,0)";
    });
    requestAnimationFrame(loop);
  }

  /* ---------- izlaz iz hera pri skrolu (desktop) ---------- */
  var hero, l1, l2, frame, badge, heroTick = false;
  function heroExit() {
    heroTick = false;
    if (!hero) return;
    if (!DESK.matches || RM.matches) {
      [l1, l2, frame, badge].forEach(function (e) { if (e) e.style.transform = ""; });
      return;
    }
    var r = hero.getBoundingClientRect();
    if (r.bottom < 0) return;
    var p = Math.min(1, Math.max(0, -r.top / (r.height * 0.9)));
    if (l1) l1.style.transform = "translate3d(" + (-p * 7) + "vw,0,0)";
    if (l2) l2.style.transform = "translate3d(" + (p * 7) + "vw,0,0)";
    if (frame) frame.style.transform = "scale(" + (1 - p * 0.04).toFixed(4) + ")";
    if (badge) badge.style.transform = "rotate(" + (p * 90).toFixed(1) + "deg) translateY(" + (p * 40).toFixed(1) + "px)";
  }
  function initHeroExit() {
    hero = document.getElementById("pocetna");
    l1 = document.querySelector(".ss-hero-title .ss-line:nth-child(1)");
    l2 = document.querySelector(".ss-hero-title .ss-line:nth-child(2)");
    frame = document.querySelector(".ss-hero-frame");
    badge = document.querySelector(".ss-badge");
  }

  /* ---------- mobilno dugme Poruči ---------- */
  var mOn = false;
  function checkOrder() {
    var b = document.getElementById("mOrder"), h = document.getElementById("pocetna");
    if (!b || !h) return;
    var y = window.scrollY || 0;
    var end = h.offsetTop + h.offsetHeight - window.innerHeight * 0.35;
    var on = mOn ? y >= 60 : y > end;
    if (on === mOn) return;
    mOn = on;
    b.classList.toggle("is-on", on);
    b.setAttribute("aria-hidden", on ? "false" : "true");
    b.tabIndex = on ? 0 : -1;
    document.body.classList.toggle("has-m-order", on);
  }

  /* ---------- Google mapa ---------- */
  function initMap() {
    var f = document.querySelector("[data-map] iframe[data-src]");
    if (!f) return;
    // U Claude pregledu spoljne mape su blokirane: tamo ostaje stilizovana mapa.
    if (/claude|anthropic/i.test(location.hostname)) return;
    f.addEventListener("load", function () { f.classList.add("is-loaded"); }, { once: true });
    f.src = f.getAttribute("data-src");
  }

  /* ---------- skrol ---------- */
  function onScroll() {
    checkOrder();
    if (!heroTick) { heroTick = true; requestAnimationFrame(heroExit); }
    if (tapesVisible) kick();
  }

  document.addEventListener("DOMContentLoaded", function () {
    paintStatus();
    setInterval(paintStatus, 60000);
    initReveal();
    initTabs();
    initDrawer();
    initVideo();
    initTapes();
    initHeroExit();
    initMap();
    checkOrder();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () { checkOrder(); heroExit(); });
    document.addEventListener("visibilitychange", function () { if (!document.hidden && tapesVisible) kick(); });
    document.querySelectorAll('a[href="#pocetna"]').forEach(function (a) { a.addEventListener("click", function () { mOn = true; checkOrder(); }); });
  });
})();
