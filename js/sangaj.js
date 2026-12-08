/* Šangaj Street Food — glavna strana. Učitava se samo na index.html. */
(function () {
  "use strict";
  var doc = document.documentElement;
  // Animacije su deo identiteta sajta: podešavanje sistema "smanji pokret" se namerno ne primenjuje.
  var RM = { matches: false };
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
    var openers = Array.prototype.slice.call(document.querySelectorAll("[data-drawer-open]"));
    var close = document.getElementById("drawerClose");
    if (!drawer || !openers.length) return;
    var last = openers[0];
    function set(on) {
      drawer.classList.toggle("is-open", on);
      drawer.setAttribute("aria-hidden", on ? "false" : "true");
      openers.forEach(function (o) { o.setAttribute("aria-expanded", on ? "true" : "false"); });
      document.body.style.overflow = on ? "hidden" : "";
      if (on && close) setTimeout(function () { close.focus(); }, 60);
      if (!on && last) last.focus({ preventScroll: true });
    }
    openers.forEach(function (o) { o.addEventListener("click", function () { last = o; set(true); }); });
    if (close) close.addEventListener("click", function () { set(false); });
    drawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { drawer.classList.remove("is-open"); drawer.setAttribute("aria-hidden", "true"); openers.forEach(function (o) { o.setAttribute("aria-expanded", "false"); }); document.body.style.overflow = ""; });
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && drawer.classList.contains("is-open")) set(false); });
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

  /* =====================================================================
     THE SMASH DROP — jedan burger kroz scenu, vezan za poziciju skrola.
     hero → iza kartica → ponovo vidljiv → iza menija. Ista pozicija skrola
     uvek daje isto stanje; obrnuto skrolovanje ide istom putanjom nazad.
     ===================================================================== */
  var clamp = function (v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a || 0, v)); };
  var lerp = function (a, b, p) { return a + (b - a) * p; };
  var ease = function (p) { p = clamp(p); var s = p * p * (3 - 2 * p); return p + (s - p) * 0.6; };

  var scene, anchor, smash, cards, tapesZone, menu, l1, l2, sticky, dock;
  var M = null, framePending = false, lastState = "";

  function measure() {
    if (!scene || !anchor || !smash) return;
    var sr = scene.getBoundingClientRect();
    var rel = function (el) { var r = el.getBoundingClientRect(); return { x: r.left - sr.left, y: r.top - sr.top, w: r.width, h: r.height }; };
    var A = rel(anchor), C = rel(cards), T = rel(tapesZone), Mn = rel(menu);
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var sceneTop = sr.top + (window.scrollY || 0);
    var mobile = vw < 900;
    var W = A.w, H = A.w * 1101 / 1429;
    smash.style.width = W + "px";
    var c0 = { x: A.x + A.w / 2, y: A.y + A.h / 2 };
    // ključne tačke (centar burgera, rotacija, skala) u koordinatama scene
    var k = [];
    k.push({ cx: c0.x, cy: c0.y, r: -3, s: 1 });                                        // 0 hero
    var kCards = { cx: mobile ? vw * 0.52 : Math.min(c0.x, vw * 0.64), cy: C.y + C.h * 0.5, r: 6, s: mobile ? 0.82 : 0.72 };
    k.push({ cx: lerp(c0.x, kCards.cx, 0.45) + vw * (mobile ? 0.02 : 0.05), cy: lerp(c0.y, kCards.cy, 0.42), r: 2, s: lerp(1, kCards.s, 0.5) }); // 1 odvajanje
    k.push(kCards);                                                                      // 2 iza kartica
    var sRe = mobile ? 0.86 : 0.62;
    k.push({ cx: mobile ? vw * 0.5 : vw * 0.54, cy: T.y + Math.min(T.h * 0.42, T.h - H * sRe * 0.5 - 20), r: -2, s: sRe }); // 3 ponovo vidljiv
    var sEnd = mobile ? 0.8 : 0.56;
    k.push({ cx: mobile ? vw * 0.48 : vw * 0.47, cy: Mn.y + H * sEnd * 0.5 + 60, r: 10, s: sEnd }); // 4 iza menija
    // pozicije skrola (dokument) za svaku ključnu tačku
    var docY = function (y) { return y + sceneTop; };
    var s2 = Math.max(80, docY(C.y + C.h * 0.5) - vh * 0.52);
    var s3 = Math.max(s2 + 60, docY(T.y + T.h * 0.42) - vh * 0.5);
    var s4 = Math.max(s3 + 60, docY(Mn.y) - vh * 0.42);
    var s1 = s2 * 0.45;
    var fEl = document.querySelector(".ss-footer");
    M = { footTop: fEl ? fEl.getBoundingClientRect().top + (window.scrollY || 0) : 0, vh: vh, k: k, s: [0, s1, s2, s3, s4], W: W, H: H, sceneTop: sceneTop, menuDoc: docY(Mn.y), heroH: rel(document.getElementById("pocetna")).h, mobile: mobile };
    smash.classList.add("is-ready");
    lastState = "";
    render();
  }

  // vy = "vizuelni" skrol: glatko prati stvarni skrol, pa animacija nikad ne preskače
  var footSun = null, lastFoot = "";
  var vy = null, lastTs = 0, lastLag = 0, rootStyle = document.documentElement.style;
  function render(ts) {
    framePending = false;
    if (!M) return;
    var y = window.scrollY || 0;
    ts = ts || performance.now();
    var dt = lastTs ? Math.min(64, ts - lastTs) : 16.7;
    lastTs = ts;
    if (vy === null || Math.abs(y - vy) > window.innerHeight * 3) vy = y;   // skok (sidro, osvežavanje) — bez dugog klizanja
    var base = M.mobile ? 0.14 : 0.2;
    vy += (y - vy) * (1 - Math.pow(1 - base, dt / 16.7));
    if (Math.abs(y - vy) < 0.25) vy = y;
    var k = M.k, s = M.s, st, Y = vy;
    if (Y >= s[4]) {
      st = k[4];
    } else {
      var i = 0;
      while (i < 3 && Y > s[i + 1]) i++;
      var p = ease((Y - s[i]) / Math.max(1, s[i + 1] - s[i]));
      var a = k[i], b = k[i + 1];
      st = { cx: lerp(a.cx, b.cx, p), cy: lerp(a.cy, b.cy, p), r: lerp(a.r, b.r, p), s: lerp(a.s, b.s, p) };
    }
    var gone = Y > s[4] + window.innerHeight * 0.5;
    var key = gone ? "gone" : st.cx.toFixed(2) + st.cy.toFixed(2) + st.r.toFixed(3) + st.s.toFixed(4);
    if (key !== lastState) {
      lastState = key;
      smash.classList.toggle("is-gone", gone);
      if (!gone) smash.style.transform = "translate3d(" + (st.cx - M.W / 2).toFixed(2) + "px," + (st.cy - M.H / 2).toFixed(2) + "px,0) rotate(" + st.r.toFixed(3) + "deg) scale(" + st.s.toFixed(4) + ")";
    }
    // kinetički razlaz naslova (isti glatki skrol)
    if (l1 && l2) {
      var q = clamp(Y / Math.max(1, M.heroH * 0.85));
      var d = M.mobile ? 4 : 7;
      l1.style.transform = q ? "translate3d(" + (-q * d).toFixed(3) + "vw,0,0)" : "";
      l2.style.transform = q ? "translate3d(" + (q * d).toFixed(3) + "vw,0,0)" : "";
    }
    // sticky navigacija na desktopu posle scene
    if (sticky) {
      var on = y > M.menuDoc - 80;
      if (on !== sticky.classList.contains("is-on")) {
        sticky.classList.toggle("is-on", on);
        sticky.setAttribute("aria-hidden", on ? "false" : "true");
        if (on) sticky.removeAttribute("inert"); else sticky.setAttribute("inert", "");
      }
    }
    // mobilni dok
    if (dock) {
      var heroEnd = M.sceneTop + M.heroH - window.innerHeight * 0.35;
      var dOn = M.mobile && y > heroEnd;
      if (dOn !== dock.classList.contains("is-on")) {
        dock.classList.toggle("is-on", dOn);
        dock.setAttribute("aria-hidden", dOn ? "false" : "true");
        dock.querySelectorAll("a").forEach(function (a) { a.tabIndex = dOn ? 0 : -1; });
        document.body.classList.toggle("has-m-order", dOn);
      }
    }
    // footer: kružni logo izranja iza sekcije Kontakt (ista logika kao burger, obrnuto)
    if (footSun && M.footTop) {
      var fp = ease(clamp((Y + M.vh - M.footTop) / (M.vh * 0.8)));
      var fk = fp.toFixed(4);
      if (fk !== lastFoot) {
        lastFoot = fk;
        var inv = 1 - fp;
        footSun.style.transform = fp >= 1 ? "" : "translate3d(" + (-18 * inv).toFixed(2) + "%," + (-95 * inv).toFixed(2) + "%,0) rotate(" + (-22 * inv).toFixed(2) + "deg) scale(" + (1 - 0.18 * inv).toFixed(4) + ")";
      }
    }
    // blago "kašnjenje" sadržaja kroz ceo sajt (isti glatki skrol kao burger)
    var lag = Math.max(-90, Math.min(90, y - vy));
    if (Math.abs(lag - lastLag) > 0.05) { lastLag = lag; rootStyle.setProperty("--ss-lag", lag.toFixed(2) + "px"); }
    if (vy !== y) scheduleRender(); else lastTs = 0;   // nastavi dok se ne smiri
  }
  function scheduleRender() { if (!framePending) { framePending = true; requestAnimationFrame(render); } }

  function initScene() {
    scene = document.getElementById("smashScene");
    anchor = document.getElementById("smashAnchor");
    smash = document.getElementById("smash");
    cards = document.querySelector(".ss-index");
    tapesZone = document.querySelector(".ss-tapes");
    menu = document.getElementById("meni");
    l1 = document.querySelector(".ss-hero-title .ss-line--top");
    l2 = document.querySelector(".ss-hero-title .ss-line--bot");
    sticky = document.getElementById("stickyNav");
    dock = document.getElementById("mOrder");
    footSun = document.getElementById("footSun");
    if (!scene || !anchor || !smash || !cards || !tapesZone || !menu) return;
    var mt = null;
    var remeasure = function () { if (mt) cancelAnimationFrame(mt); mt = requestAnimationFrame(measure); };
    measure();
    var img = smash.querySelector("img");
    if (img && !img.complete) img.addEventListener("load", remeasure, { once: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
    window.addEventListener("load", remeasure);
    window.addEventListener("resize", remeasure);
    window.addEventListener("orientationchange", remeasure);
    if ("ResizeObserver" in window) {
      var ro = new ResizeObserver(remeasure);
      [scene, document.getElementById("pocetna"), menu].forEach(function (el) { if (el) ro.observe(el); });
    }
    if (RM.addEventListener) RM.addEventListener("change", remeasure);
  }

  /* ---------- Google mapa ---------- */
  function initMapGuard() {
    var fr = document.querySelector("[data-map]");
    if (!fr) return;
    fr.addEventListener("click", function () { fr.classList.add("is-active"); });
    fr.addEventListener("mouseleave", function () { fr.classList.remove("is-active"); });
  }
  function initMap() {
    initMapGuard();
    var f = document.querySelector("[data-map] iframe[data-src]");
    if (!f) return;
    // U Claude pregledu spoljne mape su blokirane: tamo ostaje stilizovana mapa.
    if (/claude|anthropic/i.test(location.hostname)) return;
    f.addEventListener("load", function () { f.classList.add("is-loaded"); }, { once: true });
    f.src = f.getAttribute("data-src");
  }

  /* =====================================================================
     GLATKO SKROLOVANJE (točkić miša i trackpad). Dodir na telefonu ostaje
     nativan (već je gladak), a animacije se na telefonu glačaju preko vy.
     ===================================================================== */
  var SS = { on: false, target: 0, cur: 0, running: false, last: 0, setY: -1 };
  function maxScroll() { return Math.max(0, document.documentElement.scrollHeight - window.innerHeight); }
  function ssLoop(ts) {
    var dt = SS.last ? Math.min(64, ts - SS.last) : 16.7;
    SS.last = ts;
    SS.cur += (SS.target - SS.cur) * (1 - Math.pow(1 - 0.1, dt / 16.7));
    if (Math.abs(SS.target - SS.cur) < 0.4) SS.cur = SS.target;
    SS.setY = Math.round(SS.cur * 100) / 100;
    window.scrollTo({ top: SS.cur, left: 0, behavior: "instant" });
    if (SS.cur !== SS.target) requestAnimationFrame(ssLoop);
    else { SS.running = false; SS.last = 0; }
  }
  function ssTo(y) {
    SS.target = clamp(y, 0, maxScroll());
    if (!SS.running) { SS.running = true; SS.cur = window.scrollY || 0; SS.last = 0; requestAnimationFrame(ssLoop); }
  }
  function canScrollInside(el, dy) {
    while (el && el !== document.body && el !== document.documentElement) {
      if (el.scrollHeight > el.clientHeight + 1) {
        var oy = getComputedStyle(el).overflowY;
        if ((oy === "auto" || oy === "scroll") && ((dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) || (dy < 0 && el.scrollTop > 0))) return true;
      }
      el = el.parentElement;
    }
    return false;
  }
  function initSmoothScroll() {
    var fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;                       // telefoni/tableti: nativni dodir
    SS.on = true;
    document.documentElement.classList.add("ss-smooth");
    window.addEventListener("wheel", function (e) {
      if (e.ctrlKey || e.defaultPrevented) return;                     // zum
      if (document.body.style.overflow === "hidden") return;           // otvoren meni
      var dy = e.deltaY;
      if (Math.abs(e.deltaX) > Math.abs(dy)) return;                   // vodoravno (tabovi)
      if (e.deltaMode === 1) dy *= 16; else if (e.deltaMode === 2) dy *= window.innerHeight;
      if (canScrollInside(e.target, dy)) return;
      e.preventDefault();
      if (!SS.running) SS.target = window.scrollY || 0;
      ssTo(SS.target + dy);
    }, { passive: false });
    // tastatura, klizač, pretraga: prekini glatko klizanje i sinhronizuj
    window.addEventListener("scroll", function () {
      if (SS.running && Math.abs((window.scrollY || 0) - SS.setY) > 3) { SS.running = false; SS.target = SS.cur = window.scrollY || 0; }
    }, { passive: true });
    ["mousedown", "keydown", "touchstart"].forEach(function (ev) {
      window.addEventListener(ev, function (e) {
        if (ev === "keydown" && !/^(Arrow|Page|Home|End| )/.test(e.key)) return;
        SS.running = false;
      }, { passive: true });
    });
    // unutrašnji linkovi (#meni, #kontakt…) idu istim glatkim kretanjem
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      var id = a.getAttribute("href").slice(1);
      var el = id ? document.getElementById(id) : null;
      if (!el) return;
      e.preventDefault();
      var sm = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      if (!SS.running) SS.target = window.scrollY || 0;
      ssTo(el.getBoundingClientRect().top + (window.scrollY || 0) - sm);
      if (history.replaceState) history.replaceState(null, "", "#" + id);
    });
  }

  /* ---------- skrol: jedan listener ---------- */
  function onScroll() {
    scheduleRender();
    if (tapesVisible) kick();
  }

  document.addEventListener("DOMContentLoaded", function () {
    paintStatus();
    setInterval(paintStatus, 60000);
    initReveal();
    initTabs();
    initDrawer();
    initTapes();
    initScene();
    initSmoothScroll();
    initMap();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", function () { if (!document.hidden && tapesVisible) kick(); });
  });
})();
