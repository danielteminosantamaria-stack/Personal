/* Listas y tablas largas: se enseñan las primeras filas y el resto se despliega con un botón (se aplica a toda la web). */
(function () {
  var LIM = 8, MIN = 11, busy = false, mo;
  function plegar(rows, tipo) {
    if (rows.length < MIN || rows[0].parentNode.getAttribute("data-cx")) return;
    var par = rows[0].parentNode, last = rows[rows.length - 1], btn = document.createElement(tipo === "tr" ? "tr" : "div"), n = rows.length - LIM, open = false, i;
    par.setAttribute("data-cx", "1");
    for (i = LIM; i < rows.length; i++) rows[i].classList.add("cx-h");
    var b = document.createElement("button"); b.type = "button"; b.className = "cx-btn";
    function txt() { b.textContent = open ? "Ver menos" : "Ver las " + n + " restantes"; }
    txt();
    b.addEventListener("click", function () { open = !open; for (var k = LIM; k < rows.length; k++) rows[k].classList.toggle("cx-h", !open); txt(); });
    if (tipo === "tr") { var td = document.createElement("td"); td.colSpan = 50; td.style.textAlign = "center"; td.appendChild(b); btn.className = "cx-row"; btn.appendChild(td); last.parentNode.insertBefore(btn, last.nextSibling); }
    else { btn.className = "cx-wrap"; btn.appendChild(b); par.insertBefore(btn, last.nextSibling); }
  }
  function run() {
    if (busy) return; busy = true; if (mo) mo.disconnect();
    try {
      Array.prototype.forEach.call(document.querySelectorAll("tbody"), function (tb) {
        if (tb.getAttribute("data-cx") || (tb.closest && tb.closest("[data-nocx],#f-t-out,#seg"))) return;
        var rows = Array.prototype.filter.call(tb.children, function (r) { return r.tagName === "TR" && !r.classList.contains("gh") && !r.classList.contains("cx-row"); });
        plegar(rows, "tr");
      });
      Array.prototype.forEach.call(document.querySelectorAll(".dv, .hb"), function (r) {
        var p = r.parentNode; if (!p || p.getAttribute("data-cx") || p.id === "d4-b" || p.id === "d8-b") return;
        plegar(Array.prototype.filter.call(p.children, function (c) { return c.classList.contains("dv") || c.classList.contains("hb"); }), "div");
      });
    } finally { busy = false; if (mo) mo.observe(document.body, { childList: true, subtree: true }); }
  }
  var t; function soon() { clearTimeout(t); t = setTimeout(run, 60); }
  mo = new MutationObserver(soon); mo.observe(document.body, { childList: true, subtree: true });
  window.addEventListener("hashchange", soon); run();
})();
