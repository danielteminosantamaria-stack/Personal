/* El texto de los gráficos mide siempre lo mismo en pantalla: --k = unidades del dibujo por píxel. */
(function () {
  var app = document.getElementById("app"), t;
  /* fechas del eje inferior: se ocultan las que se pisarían, conservando la primera y la última */
  function eje(s) {
    var T = Array.prototype.filter.call(s.querySelectorAll("text"), function (x) { return +x.getAttribute("y") > s.viewBox.baseVal.height - 14; }), fin = 1e9, prev = -1e9, i;
    if (T.length < 3) return;
    T.forEach(function (x) { x.style.display = ""; });
    var R = T.map(function (x) { return x.getBoundingClientRect(); }); fin = R[T.length - 1].left;
    for (i = 0; i < T.length; i++) { if (i && i < T.length - 1 && (R[i].left < prev + 3 || R[i].right > fin - 3)) T[i].style.display = "none"; else prev = R[i].right; }
  }
  function ajusta() {
    Array.prototype.forEach.call(app.querySelectorAll("svg[viewBox]"), function (s) {
      var w = s.getBoundingClientRect().width, k; if (!w) return; k = (s.viewBox.baseVal.width / w).toFixed(3);
      if (s.style.getPropertyValue("--k") !== k) s.style.setProperty("--k", k);
      if (s.classList.contains("ch") && !s.classList.contains("wf")) eje(s);
    });
  }
  new MutationObserver(ajusta).observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "open"] });
  window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(function () { window.dispatchEvent(new Event("plan-ancho")); ajusta(); }, 150); });
  window.addEventListener("load", ajusta); ajusta();
})();
