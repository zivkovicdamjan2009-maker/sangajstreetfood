(function () {
  var form = document.getElementById("upit");
  if (!form) return;
  var btn = document.getElementById("upitBtn");
  var status = document.getElementById("upitStatus");
  var date = document.getElementById("upitDatum");
  if (date) {
    var t = new Date(); t.setMinutes(t.getMinutes() - t.getTimezoneOffset());
    date.min = t.toISOString().slice(0, 10);
  }
  function show(msg, isErr) {
    status.hidden = false;
    status.textContent = msg;
    status.classList.toggle("is-error", !!isErr);
  }
  form.addEventListener("submit", function (e) {
    if (!window.fetch || !window.URLSearchParams) return; // native submit fallback
    e.preventDefault();
    if (!form.reportValidity()) return;
    var data = new FormData(form);
    if (data.get("bot-field")) return;
    btn.disabled = true;
    var label = btn.textContent;
    btn.textContent = "Šaljem…";
    status.hidden = true;
    fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(data).toString()
    }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      window.location.href = form.getAttribute("action");
    }).catch(function () {
      btn.disabled = false;
      btn.textContent = label;
      show("Upit nije poslat. Proveri internet vezu i pokušaj ponovo.", true);
    });
  });
})();

/* lepljiva navigacija: pojavi se posle zaglavlja, sa povratkom na Šangaj */
(function () {
  var bar = document.getElementById("gSticky");
  if (!bar) return;
  var tick = false;
  function update() {
    tick = false;
    var on = (window.scrollY || 0) > 420;
    if (on === bar.classList.contains("is-on")) return;
    bar.classList.toggle("is-on", on);
    bar.setAttribute("aria-hidden", on ? "false" : "true");
    if (on) bar.removeAttribute("inert"); else bar.setAttribute("inert", "");
  }
  window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
  update();
  var b = bar.querySelector(".g-sticky-burger"), main = document.getElementById("burger");
  if (b && main) b.addEventListener("click", function () { main.click(); });
})();
