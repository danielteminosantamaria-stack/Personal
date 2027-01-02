(function () {
  "use strict";
  var app = document.getElementById("app"), D = null, PM = null, SM = null, PP = null, PN = null, PH = null, PT = null, PY = null, S27 = null, P27 = null, AN = null, VV = null, DEC = null, PX = null;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function grp(t) { return t.replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function eur(v, d) { v = Math.round(v * 1e4) / 1e4; /* evita que una misma suma salga con 1 € de diferencia */ var t = Math.abs(v).toFixed(d || 0).split("."); return (v < 0 && +Math.abs(v).toFixed(d || 0) ? "-" : "") + grp(t[0]) + (t[1] ? "," + t[1] : "") + " €"; }
  function pc(v, d) { var t = Math.abs(v).toFixed(d == null ? 1 : d).split("."); return (v < 0 && +Math.abs(v).toFixed(d == null ? 1 : d) ? "-" : "") + grp(t[0]) + (t[1] ? "," + t[1] : "") + "%"; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function kpi(l, v, c) { return '<div class="kpi"><small>' + l + '</small><b class="' + (c || "") + '">' + v + "</b></div>"; }
  function store(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} if (DEC) { DEC.mira(); } }
  function prog(l, v, mx, col, right, go) { var p = mx ? Math.max(0, Math.min(100, v / mx * 100)) : 0; return '<div class="prg"' + (go ? ' data-go="' + go + '" tabindex="0"' : "") + '><div class="pt"><span>' + l + "</span><em>" + right + '</em></div><div class="t"><span style="width:' + p.toFixed(1) + "%;background:" + col + '"></span></div></div>'; }

  var OZ = null;
  function pmInit() {
    var U = function () { return { esc: esc, eur: eur, pc: pc, sum: sum, store: store, save: save, charts: PM.charts, D: D, S: SM, S27: S27, an: function () { return AN; }, py: function () { return PY; }, vv: function () { return VV; } }; };
    if (!PM && window.PlanMeses) PM = window.PlanMeses({ esc: esc, eur: eur, pc: pc, sum: sum, store: store, save: save });
    SM = PM && D.mes ? PM.derive(D.mes) : null; S27 = PM && window.PLAN_MES_27 ? PM.derive(window.PLAN_MES_27) : null; if (PM) PM.anio(2026);
    if (!PM) return;
    if (!PN && window.PlanPaginas) PN = window.PlanPaginas(U());
    if (!PT && window.PlanPatrimonio) PT = window.PlanPatrimonio(U());
    if (!PH && window.PlanHerramientas) PH = window.PlanHerramientas(U());
    if (!PP && window.PlanPlanificacion) PP = window.PlanPlanificacion(U());
    if (!PY && window.PlanProyeccion) PY = window.PlanProyeccion(U());
    if (!P27 && PY && window.PlanPanel27) P27 = window.PlanPanel27(U(), PY);
    if (!OZ && PY && window.PlanOptimizador) OZ = window.PlanOptimizador(U(), PY);
    if (!AN && PY && window.PlanAnos) AN = window.PlanAnos(U(), PY);
    if (!PX && PY && PT && SM && window.PlanPanel && DEC) { var u2 = U(); u2.S27 = S27; PX = window.PlanPanel(u2, PY, PT, DEC); }
    if (!VV && PY && window.PlanVivienda) VV = window.PlanVivienda(U(), PY);
  }
  function sinDatos(t) { app.innerHTML = '<div class="card"><p style="margin:0">' + t + "</p></div>"; }

  // ---------- hoy ----------
  function tile(h, ic, c, k, t, s) { return '<a class="tile" href="' + h + '" style="--c:' + c + '"><i aria-hidden="true">' + ic + '</i><span><small>' + k + "</small><b>" + t + "</b><span>" + s + "</span></span></a>"; }
  function ins(t, big, cls, txt, go) { return '<div class="ins"' + (go ? ' data-go="' + go + '" tabindex="0"' : "") + '><small>' + t + '</small><b class="' + cls + '">' + big + "</b><span>" + txt + "</span></div>"; }
  function home() {
    pmInit();
    var S = SM, M = D.mes, hasP = !!(S && S.hasP), h = "", c = S ? S.cer : 0, byK = PT ? PT.byK() : null, T = PT ? PT.total() : 0;
    var gas = 0, ing = 0, ah = 0, tasa = 0, sc = 0, ic = 0, left = 0, nec = 0, cap = 0, sip = 0, over = null;
    if (hasP && c) {
      gas = sum(S.gas.slice(0, c)) / c; ing = sum(S.ing.slice(0, c)) / c; ah = ing - gas; tasa = ing ? ah / ing * 100 : 0;
      sc = sum(S.si.slice(0, c)); ic = sum(S.ing.slice(0, c)); left = sum(S.left.slice(0, c)); sip = sum(S.siP.slice(0, c));
      nec = sum(S.nec.slice(0, c)); cap = sum(S.cap.slice(0, c));
      S.pp.forEach(function (p) { var d = sum(p.v.slice(0, c)) - sum(p.b.slice(0, c)); if (!over || d > over.d) over = { n: p.n, d: d, v: sum(p.v.slice(0, c)), b: sum(p.b.slice(0, c)) }; });
    }
    var emer = PH ? PH.metasList()[0] : null;
    h += '<div class="hero"><h1>Planificación <em>económica</em></h1><p>Tu situación real en un solo sitio: lo que ganas y gastas cada mes, lo que tienes, la vivienda y lo que viene.</p><div class="herokpi">' +
      (T ? "<div data-go=\"#/patrimonio\" tabindex=\"0\"><small>Patrimonio</small><b>" + eur(T) + "</b></div>" : "") + (hasP ? "<div data-go=\"#/resumen\" tabindex=\"0\"><small>Ahorro medio al mes</small><b>" + eur(ah) + "</b></div><div data-go=\"#/resumen\" tabindex=\"0\"><small>Tasa de ahorro</small><b>" + pc(tasa) + "</b></div>" : "") +
      (emer && PT.gasto() ? "<div data-go=\"#/patrimonio/aportaciones\" tabindex=\"0\"><small>Fondo de emergencia</small><b>" + (emer.actual / PT.gasto()).toFixed(1).replace(".", ",") + " meses</b></div>" : "") + "</div></div>";
    if (hasP) {
      h += '<h2 class="sec">Lo que destaca</h2><div class="insg">' +
        (over ? ins("Mayor desvío del presupuesto", esc(over.n), "neg", "+" + eur(over.d) + " sobre lo presupuestado (" + eur(over.v) + " frente a " + eur(over.b) + ").", "#/resumen") : "") + "</div>";
      h += '<div class="grid2"><div class="card"><h2>Ingresos, gastos y ahorro</h2><div id="hch"></div></div><div class="card"><h2>Cómo va el año</h2>' +
        prog("Ahorro e inversión", sc, Math.max(sc, sip), "var(--pos)", eur(sc) + " de " + eur(sip), "#/resumen") +
        (emer ? prog("Fondo de emergencia (efectivo y monetario)", emer.actual, Math.max(emer.meta, emer.actual), "#14a38b", eur(emer.actual) + " de " + eur(emer.meta) + (emer.actual < emer.meta && emer.mes > 0 ? " · a " + eur(emer.mes) + " al mes, en " + Math.ceil((emer.meta - emer.actual) / emer.mes) + " meses" : emer.actual >= emer.meta ? " · cubierto" : ""), "#/patrimonio/aportaciones") : "") +
        (byK ? prog("Renta variable sobre el patrimonio", byK.rv, Math.max(T, 1), "var(--azul)", eur(byK.rv) + " (" + pc(byK.rv / T * 100, 0) + ")", "#/patrimonio") : "") + "</div></div>";
    }
    h += '<h2 class="sec">Secciones</h2><div class="tiles">' +
      tile("#/resumen", "€", "#a3173f", "Cada mes", "Mes a mes", "ingresos, gastos, presupuesto y ahorro") +
      tile("#/patrimonio", "◎", "#1f7a4d", "Lo que tienes", "Patrimonio", "tu cartera, posiciones y aportaciones") +
      tile("#/patrimonio/vivienda", "⌂", "#14a38b", "Compra", "Vivienda 17G", "entrega " + esc(D.piso.entrega) + ", pagos e hipoteca") + "</div>";
    if (S) h += '<h2 class="sec">Ir a un mes</h2>' + PM.tabs(S, -2);
    h += '<p class="foot">Datos reales de tu hoja de Drive (' + esc(D.fuente) + ") y del portal de Renta 4 (" + (window.CARTERA ? esc(window.CARTERA.fecha) : "") + "). Orientativo, no es asesoramiento personalizado.</p>";
    app.innerHTML = h;
    if (hasP && PM.charts) {
      var n = S.cer, lab = M.meses.slice(0, n);
      document.getElementById("hch").innerHTML = PM.charts.lines(lab, [{ n: "Ingresos", c: "#2a5ca8", v: S.ing.slice(0, n) }, { n: "Gastos", c: "#a3173f", v: S.gas.slice(0, n) }, { n: "Ahorro", c: "#1f7a4d", v: S.ing.slice(0, n).map(function (x, i) { return Math.round((x - S.gas[i]) * 100) / 100; }) }], { w: 700, half: true, aria: "Ingresos, gastos y ahorro por mes" }) + PM.charts.legend([["Ingresos", "#2a5ca8"], ["Gastos", "#a3173f"], ["Ahorro", "#1f7a4d"]]);
    }
  }

  // ---------- mes a mes ----------
  function resumenMes(idx) {
    app.innerHTML = '<p class="crumb"><a href="#/resumen">2026</a></p>' + (PM ? PM.tabs(SM, idx) : "") + '<div id="mhost"></div>';
    var host = document.getElementById("mhost");
    if (!SM) { host.innerHTML = '<div class="card"><p style="margin:0">Faltan los datos mensuales (<code>datos.mes.js</code>).</p></div>'; return; }
    PM.mes(host, SM, idx);
  }
  /* Resumen del año: reúne lo que antes estaba en «Resumen» y «Total año», sin repetir. Cada sección: [nombre, [[título de la tarjeta, 1 si va a todo el ancho]]] */
  var REAL = [["El año", [["Ingresos, gastos y ahorro"], ["De los ingresos a lo que queda, en el año"], ["A dónde va cada euro que entra (% de los ingresos)"], ["Lectura sincera"]]],
    ["Gastos", [["Gastos por grupo y mes"], ["Qué parte del gasto es fija y cuál depende de ti"], ["Partidas mes a mes", 1]]],
    ["Presupuesto", [["Presupuesto frente a real por mes", 1], ["Lo que haces mal: te pasas"], ["Lo que haces bien: te quedas corto"]]],
    ["Ahorro e inversión", [["Ahorro e inversión"], ["Saldo tras ahorrar e invertir"], ["Ahorro acumulado del año"], ["Lo que has invertido frente a lo que te ha sobrado"]]]];
  function tarjetas(cajas) { var m = {}; cajas.forEach(function (b) { Array.prototype.forEach.call(b.querySelectorAll(".card"), function (c) { var t = c.querySelector("h2"); if (t && !m[t.textContent.trim()]) m[t.textContent.trim()] = c; }); }); return m; }
  function secciones(plan, m) {
    plan.forEach(function (s) {
      var L = s[1].filter(function (t) { return m[t[0]]; }), h, g; if (!L.length) return;
      h = document.createElement("h2"); h.className = "sec"; h.textContent = s[0]; g = document.createElement("div"); g.className = "anu";
      L.forEach(function (t) { m[t[0]].classList.toggle("ancha", !!t[1]); g.appendChild(m[t[0]]); }); app.appendChild(h); app.appendChild(g);
    });
  }
  function anual(S, plan, dentro) {
    var a = document.createElement("div"), b = document.createElement("div"), k, c = S.cer, n = S.ult, ah = sum(S.ing.slice(0, c)) - sum(S.gas.slice(0, c));
    PM.general(a, S); if (PY) PY.total(b, S);
    k = b.querySelector(".kpis"); k.children[1].insertAdjacentHTML("afterend", PM.charts.kp("Ingresos menos gastos", eur(ah), ah >= 0 ? "pos" : "neg", eur(ah / c) + " al mes · " + pc(ah / sum(S.ing.slice(0, c)) * 100)));
    k.classList.add("k5"); if (!dentro) app.appendChild(k); var q = app.children.length; secciones(plan, tarjetas([a, b])); if (dentro) app.insertBefore(k, app.children[q + 1]);
  }
  function resumen(sub) {
    pmInit();
    if (!SM) { sinDatos("Faltan los datos mensuales (datos.mes.js)."); return; }
    if (sub === "total") { location.replace("#/resumen"); return; }
    var mm = /^m(\d{1,2})$/.exec(sub || "");
    if (mm && +mm[1] >= 1 && +mm[1] <= 12) { resumenMes(+mm[1] - 1); return; }
    app.innerHTML = "<h1>2026</h1>" + PM.tabs(SM, -1);
    anual(SM, REAL);
  }

  // ---------- el resto de secciones ----------
  /* Vivienda es una pestaña de Patrimonio; los enlaces antiguos llevan allí */
  function viviendaPage(sub) { location.replace("#/patrimonio/" + ({ decidir: 1, split: 1, simulador: 1 }[sub] ? "decidir" : "vivienda")); }
  /* qué previsión de 2027 se usa; al cambiarla se rehace la página y se sigue en el mismo apartado */
  function selPrev() { if (!PY.pre()) return ""; var md = PY.modo(); return '<div class="ctl octl oprev"><div class="cg"><small>Previsión</small><div class="seg" role="group" aria-label="Previsión de 2027">' + [["pre", "Tu presupuesto"], ["med", "Según 2026"]].map(function (o) { return '<button type="button" data-prev="' + o[0] + '" aria-pressed="' + (o[0] === md) + '" class="' + (o[0] === md ? "on" : "") + '">' + o[1] + "</button>"; }).join("") + "</div></div></div>"; }
  app.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-prev]"); if (!b) return; var on = app.querySelector(".vs-bar .on"); window.VS_SIG = on ? on.textContent : null; save("plan_prev27", b.getAttribute("data-prev")); var y = window.scrollY; route(); window.scrollTo(0, y); });
  function proyeccionPage(sub) { pmInit(); if (sub === "hipoteca") { location.replace("#/patrimonio/decidir"); return; } if (!PY || !SM || !P27) { sinDatos("No se ha podido cargar la proyección."); return; }
    PM.anio(2027);
    var V = S27 || { M: SM.M, ult: 0, cer: 0 }, mm = /^m(\d{1,2})$/.exec(sub || ""), i = mm ? +mm[1] - 1 : -1, crumb = '<p class="crumb"><a href="#/proyeccion">2027</a></p>', full = S27 && S27.cer > 0;
    if (i >= 0 && i < 12) { app.innerHTML = crumb + PM.tabs(V, i) + (i < V.ult ? "" : selPrev()) + '<div id="mhost"></div>'; var mh = document.getElementById("mhost"); if (i < V.ult) PM.mes(mh, S27, i); else P27.mes(mh, SM, S27, i); }
    else if (sub && sub !== "supuestos" && sub !== "optimizador") { location.replace("#/proyeccion"); return; }
    else {
      /* una sola página: indicadores, previsión, lo que llevas (cuando hay meses cerrados) y supuestos; al cambiar un supuesto se rehace lo demás sin recargar */
      app.innerHTML = '<h1>2027</h1>' + (S27 ? "" : '<p class="sub">Todavía no hay meses cerrados: ves lo previsto. Se irá rellenando con los datos de cada mes.</p>') + PM.tabs(V, -1) + selPrev();
      var kk = document.createElement("div"), fo = document.createElement("div"), m = null, oz = OZ.monta(SM, S27); kk.className = "kpis k5"; app.appendChild(kk); app.appendChild(fo);
      PY.supuestos(fo, SM, function (pc27) {
        var pa = document.createElement("div"), pb = document.createElement("div"), t; P27.resumen(pa, SM, S27); P27.total(pb, SM, S27);
        kk.innerHTML = pb.querySelector(".kpis").innerHTML; t = tarjetas([pa, pb, pc27]);
        if (!m) m = t; else Object.keys(t).forEach(function (k) { m[k].innerHTML = t[k].innerHTML; });
        oz.pinta();
      });
      /* los supuestos quedan plegados al final del optimizador: son sus datos de partida */
      var dt = document.createElement("details"), fc = fo.firstElementChild; dt.className = "card odt"; dt.open = sub === "supuestos"; dt.innerHTML = "<summary>Datos de partida: sueldos, piso, alquiler, aportación y subida de precios</summary>"; fc.className = "odf"; dt.appendChild(fc);
      if (PY.modo() === "pre") dt.insertBefore(Object.assign(document.createElement("p"), { className: "muted small cn", textContent: "Estos datos solo se usan en la previsión «Según 2026». Los de «Tu presupuesto» salen de tu hoja de Drive: cámbialos allí y pídeme que actualice la web. La subida de precios sí se usa en las dos desde 2028." }), fc);
      m.opA = oz.C.a; m.opB = oz.C.b; m.opC = oz.C.c; m.opD = oz.C.d; m.opE = dt;
      secciones([["Previsión mes a mes", [["Ingresos, gastos y ahorro previstos"], ["Cómo termina cada mes de 2027"], ["Gastos mes a mes en 2027"], ["Gastos: previsto 2027 frente a real 2026"], ["Mes a mes: previsto y real", 1]]], ["Previsión por concepto", [["Previsto, real y 2026", 1], ["Tus dos previsiones de 2027", 1], ["En qué se irá el dinero"], ["Lectura rápida"]]], ["Optimizador", [["opA", 1], ["opB", 1], ["opC"], ["opD"], ["opE", 1]]]], m);
      app.removeChild(fo);
      if (full) anual(S27, REAL.map(function (x) { return [x[0] === "El año" ? "Lo que llevas" : x[0], x[1]]; }), true);
    }
    if (PM.charts.tipOn) PM.charts.tipOn();
  }
  function anosPage(sub) { pmInit(); if (AN && SM) AN.page(app, sub, SM); else sinDatos("No se ha podido cargar la proyección por años."); }
  function patrimonioPage(sub) { pmInit(); if (PT) PT.page(app, sub); else sinDatos("No se ha podido cargar la página de patrimonio."); }
  function panelPage() { location.replace("#/patrimonio/resumen"); } /* el Panel se quitó de la web (1/1/2027); PX.datos() lo sigue usando el informe mensual */
  window.PLAN_API = function () { pmInit(); return { X: PX, S: SM, S27: S27, PT: PT, PY: PY, eur: eur, pc: pc, sum: sum, DEC: DEC }; };
  function futuroPage(sub) { pmInit(); if (PH) PH.page(app, sub, {}); else sinDatos("No se ha podido cargar la página de futuro."); }

  function route() {
    if (!D) return;
    if (!(location.hash || "").replace(/^#\/?/, "")) { location.replace("#/patrimonio/resumen"); return; }
    var parts = (location.hash || "#/").replace(/^#\/?/, "").split("/"), h = parts[0], on = h || "", viv = h === "patrimonio" && (parts[1] === "vivienda" || parts[1] === "decidir");
    Array.prototype.forEach.call(document.querySelectorAll("#nav a"), function (a) { a.classList.toggle("on", a.getAttribute("data-n") === on); });
    app.classList.toggle("mgrid", h === "resumen" || (h === "proyeccion" && !/^(hipoteca)$/.test(parts[1] || "")) || h === "anos" || (h === "patrimonio" && !viv));
    ({ panel: panelPage, resumen: resumen, vivienda: viviendaPage, proyeccion: proyeccionPage, anos: anosPage, patrimonio: patrimonioPage,
      jubilacion: function () { location.replace("#/"); }, herramientas: function () { location.replace("#/"); }, futuro: function () { location.replace("#/"); }, cartera: function () { location.replace("#/patrimonio"); } }[h] || function () { location.replace("#/resumen"); })(parts[1]);
    if (h === "resumen" || (h === "patrimonio" && !viv && parts[1] !== "futuro" && parts[1] !== "cartera") || (h === "proyeccion" && S27 && ((parts[1] === "total" && S27.cer > 0) || (/^m\d+$/.test(parts[1] || "") && +parts[1].slice(1) <= S27.ult)))) { var w = null; Array.prototype.forEach.call(app.children, function (e) { if (e.tagName === "DIV" && !e.className) w = e; }); while (w && w.children.length === 1 && w.firstElementChild.tagName === "DIV" && !w.firstElementChild.className) w = w.firstElementChild; if (w && w.tagName === "DIV" && !w.className) w.classList.add("mcols"); }
    window.scrollTo(0, 0);
  }
  function start() {
    route();
    var tt = document.createElement("button"); tt.className = "totop"; tt.type = "button"; tt.setAttribute("aria-label", "Volver arriba"); tt.textContent = "↑";
    tt.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); }); document.body.appendChild(tt);
    window.addEventListener("scroll", function () { tt.classList.toggle("on", window.scrollY > 700); }, { passive: true });
  }
  function go(e) { var t = e.target.closest && e.target.closest("[data-go]"); if (!t) return; if (e.type === "keydown" && e.key !== "Enter") return; location.hash = t.getAttribute("data-go"); }
  document.addEventListener("click", go); document.addEventListener("keydown", go);
  window.addEventListener("hashchange", route);
  if (!window.FIN) { app.innerHTML = '<p class="err">No se han podido cargar los datos.</p>'; return; }
  /* rentabilidad a 3 y 5 años: manda la hoja de fondos del Drive (datos.fondos.js) en los productos que están en ella; el resto, la del portal */
  if (window.CARTERA && window.FONDOS) window.CARTERA.pos.forEach(function (p) { var x = window.FONDOS.r[p.n]; if (!x) return; if (x.r3 != null) p.r3 = x.r3; if (x.r5 != null) p.r5 = x.r5; });
  D = window.FIN; D.mes = window.PLAN_MES || null;
  if (D.mes) D.fuente = "Drive, hoja Finanzas mensuales (Cash Flow Summary, presupuesto mensual y categorías)";
  DEC = window.DECISIONES && window.PlanDecisiones ? window.PlanDecisiones(store, save, route) : null;
  start();
})();
