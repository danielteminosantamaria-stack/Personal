/* 2026: las páginas largas se dividen en secciones con un selector arriba, para ver una cosa cada vez sin bajar. */
(function () {
  var busy = false, mo, t;
  var CORTO = { "Cómo va el mes": "El mes", "En qué se va el dinero": "En qué se va", "Ahorro e ingresos": "Ahorro e ingresos", "Este mes dentro del año": "En el año", "Análisis del año mes a mes": "Año mes a mes", "Presupuesto, ahorro y reparto": "Presupuesto y reparto" };
  var TOTAL = [["Resumen", ["A dónde va cada euro", "De los ingresos a lo que queda", "Lectura sincera"]], ["Hábitos", ["Lo que haces mal", "Qué parte del gasto es fija", "Cómo termina cada mes"]], ["Inversión", ["Lo que has invertido"]], ["Partidas", ["Todas las partidas del año"]]];
  function titulo(e) { var h = e.querySelector && e.querySelector("h2"); return h ? h.textContent.trim() : ""; }
  function pintar(host, secs, ancla) {
    var bar = document.createElement("div"); bar.className = "seg vs-bar"; bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Secciones");
    var cur = 0;
    function mostrar() {
      Array.prototype.forEach.call(bar.children, function (b, i) { b.classList.toggle("on", i === cur); b.setAttribute("aria-pressed", String(i === cur)); });
      secs.forEach(function (s, i) { s.els.forEach(function (e) { e.classList.toggle("vs-h", cur !== secs.length && i !== cur); }); });
    }
    secs.concat([{ name: "Todo" }]).forEach(function (s, i) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = s.name;
      b.addEventListener("click", function () { cur = i; mostrar(); }); bar.appendChild(b);
    });
    ancla.parentNode.insertBefore(bar, ancla); mostrar();
  }
  function run() {
    if (busy) return; busy = true; if (mo) mo.disconnect();
    try {
      var h = location.hash || ""; if (!/^#\/(resumen|proyeccion\/)/.test(h)) return;
      var app = document.getElementById("app"); if (!app) return;
      var host = app.querySelector(".mcols"), secs = [], kids, cur, first = null;
      if (host && /\/total/.test(h)) {
        if (host.querySelector(":scope > .vs-bar")) return; host.setAttribute("data-vs", "1");
        kids = Array.prototype.slice.call(host.children);
        TOTAL.forEach(function (t) { var els = kids.filter(function (e) { var x = titulo(e); return t[1].some(function (p) { return x.indexOf(p) === 0; }); }); if (els.length) { secs.push({ name: t[0], els: els }); if (!first) first = els[0]; } });
        if (secs.length > 1) pintar(host, secs, first);
        return;
      }
      host = host || app; if (host.querySelector(":scope > .vs-bar")) return;
      kids = Array.prototype.slice.call(host.children);
      kids.forEach(function (e) {
        if (e.tagName === "H2" && e.classList.contains("sec")) { cur = { name: CORTO[e.textContent.trim()] || e.textContent.trim(), els: [e] }; secs.push(cur); if (!first) first = e; e.classList.add("vs-t"); }
        else if (cur) cur.els.push(e);
      });
      var det = host.querySelector(":scope > details.more");
      if (det) { det.open = true; det.classList.add("vs-det"); var ix = -1; secs.forEach(function (s, i) { if (s.els.indexOf(det) >= 0) ix = i; }); if (ix >= 0) { secs[ix].els.splice(secs[ix].els.indexOf(det), 1); } secs.push({ name: "Más detalle", els: [det] }); }
      Array.prototype.forEach.call(host.querySelectorAll(":scope > nav.toc"), function (n) { n.classList.add("vs-t"); });
      if (secs.length > 1) { host.setAttribute("data-vs", "1"); pintar(host, secs, first); }
    } finally { busy = false; if (mo) mo.observe(document.body, { childList: true, subtree: true }); }
  }
  function soon() { clearTimeout(t); t = setTimeout(run, 80); }
  mo = new MutationObserver(soon); mo.observe(document.body, { childList: true, subtree: true });
  window.addEventListener("hashchange", soon); run();
})();
