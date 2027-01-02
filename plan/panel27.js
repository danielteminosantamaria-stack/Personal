/* 2027: paneles de Resumen, Total año y meses con lo previsto. Donde ya hay datos reales (datos.mes27.js) se comparan con la previsión;
   en cuanto un mes tiene movimientos, app.js enseña la página completa del mes, igual que en 2026. */
window.PlanPanel27 = function (U, PY) {
  "use strict";
  var esc = U.esc, eur = U.eur, pc = U.pc, sum = U.sum, CH = U.charts;
  var COL = { ing: "#2a5ca8", gas: "#a3173f", ah: "#1f7a4d" }, NOM = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  function card(t, b, n, w) { return '<div class="card' + (w ? " wide" : "") + '"><div class="chead"><h2>' + t + "</h2></div>" + b + (n ? '<p class="muted small cn">' + n + "</p>" : "") + "</div>"; }
  function table(cols, rows, foot) { return '<div class="table-wrap" data-nocx="1"><table class="p27"><thead><tr>' + cols.map(function (c, i) { return "<th" + (i ? ' class="num"' : "") + ">" + c + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.map(function (r) { return "<tr>" + r.map(function (c, i) { return "<td" + (i ? ' class="num"' : "") + ">" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody>" + (foot ? "<tfoot><tr>" + foot.map(function (c, i) { return "<th" + (i ? ' class="num"' : "") + ">" + c + "</th>"; }).join("") + "</tr></tfoot>" : "") + "</table></div>"; }
  function dif(real, prev, mas) { var d = real - prev; if (Math.abs(d) < 0.5) return "-"; return '<span class="' + ((d > 0) === mas ? "pos" : "neg") + '">' + (d > 0 ? "+" : "") + eur(d) + "</span>"; }
  var PEND = '<span class="muted">pendiente</span>', AVISO = "";
  function aviso() { AVISO = PY.modo() === "pre" ? "Lo previsto es el presupuesto de 2027 de tu hoja de Drive, del " + esc((PY.pre() || {}).f || "último cierre") + "." : 'Lo previsto sale de tus gastos de 2026 y de tus <a href="#/proyeccion/supuestos">datos de partida</a>: si los cambias, cambia aquí.'; }

  /* previsión por mes y por grupo; "real" es null si el mes no tiene movimientos */
  function datos(S26, S27) {
    aviso();
    var R = PY.previs(S26), G = [{ n: "Mensualidades del piso", v: R.mens, a: R.B.mens, p: "Mensualidades vivienda" }, { n: "Alquiler", v: R.alq, a: R.B.alq, p: "Alquiler" }].concat(R.gr.map(function (g, i) { return { n: g.n, v: g.v, a: R.B.g[i].v, g: R.B.g[i].orig }; }));
    function par(n) { var o = S27 ? S27.partidas.filter(function (x) { return x.n === n; })[0] : null; return o ? o.v : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; }
    G.forEach(function (g) {
      g.r = []; if (!S27) return; var m, gi = S27.grupos.indexOf(g.g), me = par("Mensualidades vivienda"), al = par("Alquiler");
      for (m = 0; m < 12; m++) g.r[m] = g.p ? par(g.p)[m] : gi < 0 ? 0 : S27.gt[gi][m] - (g.g === "Vivienda y hogar" ? me[m] + al[m] : 0);
    });
    return { R: R, G: G, n: S27 ? S27.ult : 0, S: S27, B: R.B };
  }
  function cab(t, s) { return "<h1>" + t + '</h1><p class="sub">' + s + "</p>"; }

  function mes(host, S26, S27, m) {
    var D = datos(S26, S27), R = D.R, ah = R.ing[m] - R.gas[m], h = cab(NOM[m] + " de 2027", "Todavía sin movimientos. De momento ves lo previsto; cuando se cierre el mes y me mandes los datos, aquí saldrá la página completa, como en 2026.");
    h += '<div class="kpis">' + CH.kp("Ingresos previstos", eur(R.ing[m]), "", "en 2026: " + eur(S26.ing[m])) + CH.kp("Gastos previstos", eur(R.gas[m]), "", "en 2026: " + eur(S26.gas[m])) + CH.kp("Ahorro previsto", eur(ah), ah >= 0 ? "pos" : "neg", "ingresos menos gastos") + CH.kp("Tasa de ahorro", pc(ah / R.ing[m] * 100), ah >= 0 ? "pos" : "neg", "en 2026: " + (S26.ing[m] ? pc(S26.ah[m] / S26.ing[m] * 100) : "-")) + CH.kp("Quieres invertir", eur(R.ah[m]), "", "plan de aportaciones") + CH.kp("Saldo tras invertir", eur(R.left[m]), R.left[m] >= 0 ? "pos" : "neg", R.left[m] >= 0 ? "te sobra" : "sale del efectivo") + "</div>";
    var L = D.G.filter(function (g) { return g.v[m] > 0.5 || g.a[m] > 0.5; }).sort(function (a, b) { return b.v[m] - a.v[m]; });
    h += '<div class="grid2">' + card("Gastos previstos por grupo", table(["Grupo", "Previsto", "Real", "Mismo mes de 2026"], L.map(function (g) { return [esc(g.n), eur(g.v[m]), PEND, eur(g.a[m])]; }), ["Total", eur(R.gas[m]), "-", eur(S26.gas[m])]), AVISO) +
      card("Previsto frente a " + NOM[m].toLowerCase() + " de 2026", CH.vbar(["Ingresos", "Gastos", "Ahorro"], [{ n: "Previsto 2027", c: COL.gas, v: [R.ing[m], R.gas[m], ah].map(Math.round) }, { n: "Real 2026", c: "#7fb0e8", v: [S26.ing[m], S26.gas[m], S26.ah[m]].map(Math.round) }], { labels: true, half: true, aria: "Previsto frente a 2026" }) + CH.legend([["Previsto 2027", COL.gas], ["Real 2026", "#7fb0e8"]])) + "</div>";
    host.innerHTML = h;
  }

  function resumen(host, S26, S27) {
    var D = datos(S26, S27), R = D.R, ah = R.ing.map(function (v, i) { return v - R.gas[i]; }), ti = sum(R.ing), tg = sum(R.gas), ME = NOM.map(function (x) { return x.slice(0, 3); });
    var h = '<div class="kpis">' + CH.kp("Ingresos previstos al mes", eur(ti / 12)) + CH.kp("Gastos previstos al mes", eur(tg / 12)) + CH.kp("Ahorro previsto al mes", eur((ti - tg) / 12), "pos") + CH.kp("Tasa de ahorro prevista", pc((ti - tg) / ti * 100), "pos") + CH.kp("Meses con datos", D.n + " de 12", "", "se rellena al actualizar") + "</div>";
    h += '<div class="grid2">' + card("Ingresos, gastos y ahorro previstos", CH.vbar(ME, [{ n: "Ingresos", c: COL.ing, v: R.ing.map(Math.round) }, { n: "Gastos", c: COL.gas, v: R.gas.map(Math.round) }, { n: "Ahorro", c: COL.ah, cf: function (v) { return v >= 0 ? COL.ah : "#c2570f"; }, v: ah.map(Math.round) }], { half: true, aria: "Previsto por mes" }) + CH.legend([["Ingresos", COL.ing], ["Gastos", COL.gas], ["Ahorro", COL.ah]])) +
      card("Gastos: previsto 2027 frente a real 2026", CH.vbar(ME, [{ n: "Previsto 2027", c: COL.gas, v: R.gas.map(Math.round) }, { n: "Real 2026", c: "#7fb0e8", v: S26.gas.map(Math.round) }], { half: true, aria: "Gastos previstos frente a 2026" }) + CH.legend([["Previsto 2027", COL.gas], ["Real 2026", "#7fb0e8"]])) + "</div>";
    h += card("Mes a mes: previsto y real", table(["Mes", "Ingresos previstos", "Ingresos reales", "Gastos previstos", "Gastos reales", "Ahorro previsto", "Ahorro real", "Diferencia de ahorro"], NOM.map(function (x, m) { var hay = m < D.n; return ['<a href="#/proyeccion/m' + (m + 1) + '">' + x + "</a>", eur(R.ing[m]), hay ? eur(S27.ing[m]) : PEND, eur(R.gas[m]), hay ? eur(S27.gas[m]) : PEND, eur(ah[m]), hay ? eur(S27.ah[m]) : PEND, hay ? dif(S27.ah[m], ah[m], true) : "-"]; }), ["Total", eur(ti), D.n ? eur(sum(S27.ing.slice(0, D.n))) : "-", eur(tg), D.n ? eur(sum(S27.gas.slice(0, D.n))) : "-", eur(ti - tg), D.n ? eur(sum(S27.ah.slice(0, D.n))) : "-", D.n ? dif(sum(S27.ah.slice(0, D.n)), sum(ah.slice(0, D.n)), true) : "-"]), AVISO, 1);
    host.innerHTML = h;
  }

  /* las dos previsiones de 2027, una al lado de la otra */
  function dos(S26) {
    var a = PY.previs(S26, "pre"), b = PY.previs(S26, "med"), on = PY.modo();
    function f(n, x, y, mas, neg) { var t = neg ? "<b>" + n + "</b>" : n; return [t, eur(x), eur(y), dif(x, y, mas)]; }
    var F = [f("Ingresos", sum(a.ing), sum(b.ing), true, 1), f("Mensualidades del piso", sum(a.mens), sum(b.mens), false), f("Alquiler", sum(a.alq), sum(b.alq), false)].concat(a.gr.map(function (g, i) { return f(esc(g.n), sum(g.v), sum(b.gr[i].v), false); }), [f("Gastos", sum(a.gas), sum(b.gas), false, 1), f("Ahorro", sum(a.ing) - sum(a.gas), sum(b.ing) - sum(b.gas), true), f("Quieres invertir", sum(a.ah), sum(b.ah), true)]);
    return card("Tus dos previsiones de 2027", table(["Concepto", "Tu presupuesto" + (on === "pre" ? " (en uso)" : ""), "Según 2026" + (on === "med" ? " (en uso)" : ""), "Diferencia"], F, ["Lo que sobra o falta", eur(sum(a.left)), eur(sum(b.left)), dif(sum(a.left), sum(b.left), true)]), "Totales del año. «Tu presupuesto» es el de la hoja; «Según 2026» repite lo que gastaste el año pasado con la subida de precios.");
  }
  function total(host, S26, S27) {
    var D = datos(S26, S27), R = D.R, ti = sum(R.ing), tg = sum(R.gas), ta = sum(R.ah), i26 = sum(S26.ing), g26 = sum(S26.gas), n = D.n, h = cab("Total de 2027", n ? "Previsión del año y lo que llevas en " + n + (n > 1 ? " meses." : " mes.") : "Previsión del año. Lo real se irá sumando mes a mes.");
    h += '<div class="kpis">' + CH.kp("Ingresos previstos", eur(ti), "", dif(ti, i26, true) + " frente a 2026") + CH.kp("Gastos previstos", eur(tg), "", dif(tg, g26, false) + " frente a 2026") + CH.kp("Ahorro previsto", eur(ti - tg), "pos", pc((ti - tg) / ti * 100) + " de lo que entra") + CH.kp("Quieres invertir", eur(ta), "", eur(ta / 12) + " al mes") + CH.kp("Lo que sobra o falta", eur(ti - tg - ta), ti - tg - ta >= 0 ? "pos" : "neg", ti - tg - ta >= 0 ? "queda en efectivo" : "saldría del efectivo") + "</div>";
    var L = D.G.slice().sort(function (a, b) { return sum(b.v) - sum(a.v); });
    function rl(a) { return n ? eur(sum(a.slice(0, n))) : PEND; }
    var F = [["<b>Ingresos</b>", eur(ti), rl(n ? S27.ing : []), n ? dif(sum(S27.ing.slice(0, n)), sum(R.ing.slice(0, n)), true) : "-", eur(i26), dif(ti, i26, true)]].concat(L.map(function (g) { return [esc(g.n), eur(sum(g.v)), rl(g.r), n ? dif(sum(g.r.slice(0, n)), sum(g.v.slice(0, n)), false) : "-", eur(sum(g.a)), dif(sum(g.v), sum(g.a), false)]; })).concat([["<b>Gastos</b>", eur(tg), rl(n ? S27.gas : []), n ? dif(sum(S27.gas.slice(0, n)), sum(R.gas.slice(0, n)), false) : "-", eur(g26), dif(tg, g26, false)]]);
    h += '<div class="grid2 g27">' + card("Previsto, real y 2026", table(["Concepto", "Previsto", "Real", "Real − previsto", "2026", "Previsto − 2026"], F, ["Ahorro", eur(ti - tg), n ? eur(sum(S27.ah.slice(0, n))) : "-", "", eur(i26 - g26), dif(ti - tg, i26 - g26, true)]), "Real − previsto compara solo los meses con datos. " + AVISO) + (PY.pre() ? dos(S26) : "") +
      card("En qué se irá el dinero", CH.donut(L.filter(function (g) { return sum(g.v) > 0; }).map(function (g, i) { return { n: g.n, v: Math.round(sum(g.v)), c: ["#6a4ce2", "#257de0", "#f2a600", "#00b894", "#ee7fac", "#f47230", "#a98af0", "#9aa3b2", "#c0392b", "#14a38b"][i % 10] }; }), "Gastos previstos")) + "</div>";
    host.innerHTML = h;
  }
  return { mes: mes, resumen: resumen, total: total };
};
