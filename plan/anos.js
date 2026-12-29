/* Próximos años (2027 a 2031): un solo modelo para toda la web.
   Los supuestos de la casa (hipoteca, TAE, plazo, tramo familiar, cartera usada) se guardan en un único sitio
   y alimentan esta sección, Patrimonio, Hipoteca y ahorro, Vivienda y Segunda vivienda. */
window.PlanAnos = function (U, PY) {
  "use strict";
  var esc = U.esc, eur = U.eur, pc = U.pc, sum = U.sum, CH = U.charts;
  var MN = PY.MN, YS = [2027, 2028, 2029, 2030, 2031];
  var C_ING = "#2a5ca8", C_POS = "#1f7a4d", C_NEG = "#c2570f", C_VIV = "#6a4ce2", C_ALQ = "#a98af0", C_CAR = "#a3173f", C_PAT = "#1c1c26";
  var TABS = [["resumen", "Resumen 5 años"]].concat(YS.map(function (y) { return [String(y), String(y)]; }));

  function r0(v) { return Math.round(v); }
  function num(id) { var e = document.getElementById(id); return e ? (parseFloat(String(e.value).replace(",", ".")) || 0) : 0; }
  function field(id, label, val, hint) { return '<div><label for="' + id + '">' + label + '</label><input id="' + id + '" inputmode="decimal" value="' + esc(val) + '"' + (hint ? ' title="' + esc(hint) + '"' : "") + "></div>"; }
  function selMes(id, label, val, n) {
    var o = "", i; for (i = 0; i < n; i++) o += '<option value="' + i + '"' + (i === val ? " selected" : "") + ">" + MN[i % 12] + " " + (2027 + Math.floor(i / 12)) + "</option>";
    return '<div><label for="' + id + '">' + label + '</label><select id="' + id + '">' + o + "</select></div>";
  }
  function card(title, body, note) { return '<div class="card"><div class="chead"><h2>' + title + "</h2></div>" + body + (note ? '<p class="muted small cn">' + note + "</p>" : "") + "</div>"; }
  function table(cols, rows, cls) {
    return '<div class="table-wrap"><table' + (cls ? ' class="' + cls + '"' : "") + "><thead><tr>" + cols.map(function (c, i) { return "<th" + (i ? ' class="num"' : "") + ">" + c + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c, i) { return "<td" + (i ? ' class="num"' : "") + ">" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }
  function lab(i) { return MN[i % 12] + " " + (2027 + Math.floor(i / 12)); }

  /* ---- agregados por año ---- */
  function year(M, y) {
    var a = M.m.filter(function (o) { return o.y === y; }), f = a[0], l = a[a.length - 1], prev = y === 2027 ? null : M.m[(y - 2027) * 12 - 1];
    function s(k) { return sum(a.map(function (o) { return o[k]; })); }
    var r = { y: y, a: a, ing: s("ing"), vida: s("vida"), mens: s("mens"), alq: s("alq"), cuotaB: s("cuotaB"), intB: s("intB"), capB: s("capB"), cuotaA: s("cuotaA"), cost: s("cost"), viv: s("viv"), aport: s("aport"), uso: s("uso"), rend: s("rend"), ahorro: s("ahorro"), left: s("left") };
    r.gas = r.vida + r.viv; r.tasa = r.ing ? r.ahorro / r.ing * 100 : 0;
    r.cart0 = prev ? prev.cart : M.cart0; r.cart1 = l.cart; r.libre1 = l.libre; r.valor1 = l.valor; r.deuda1 = l.deuda; r.deudaB1 = l.deudaB; r.deudaA1 = l.deudaA; r.pat1 = l.pat;
    r.pat0 = prev ? prev.pat : M.cart0 + 67787.5; r.f = f;
    return r;
  }
  function hitos(M) {
    var H = M.H, o = [];
    o.push([11, "Última mensualidad de obra", "Noviembre de 2027, la 24.ª y última (desde diciembre de 2025)"]);
    o.push([H.ent, "Entrega y escritura del piso", "Efectivo total de la operación " + eur(M.need) + ": banco " + eur(H.cap) + ", familiar " + eur(H.capA) + ", cartera " + eur(M.uc) + (M.need - H.cap - H.capA - M.uc > 0 ? ", ahorro corriente " + eur(M.need - H.cap - H.capA - M.uc) : M.need - H.cap - H.capA - M.uc < 0 ? ". Sobran " + eur(H.cap + H.capA + M.uc - M.need) + " que pasan a efectivo libre" : "")]);
    o.push([H.fin, "Último mes de alquiler", "Desde el mes siguiente solo pagas la casa"]);
    if (H.capA > 0) o.push([H.ent + H.plazoA * 12, "Acaba la devolución al tramo familiar", "Se libera " + eur(M.qA) + " al mes"]);
    return o.filter(function (h) { return h[0] < 60; }).sort(function (a, b) { return a[0] - b[0]; });
  }

  /* ---- panel de supuestos (compartido) ---- */
  function panel(host, M, onChange) {
    var H = M.H;
    host.insertAdjacentHTML("afterbegin", card("Supuestos de la casa y de la cartera",
      '<div class="form">' + field("a-cap", "Hipoteca del banco (€)", H.cap) + field("a-tae", "TAE (%)", H.tae) + field("a-pl", "Plazo (años)", H.plazo) + field("a-ca", "Préstamo familiar sin interés (€)", H.capA, "0 si no hay") + field("a-pa", "Devolución familiar (años)", H.plazoA) +
      field("a-uc", "Cartera que usarías para la casa (€)", H.uc == null ? "" : H.uc, "Vacío: lo que falta tras banco y familiar. Se descuenta de tu cartera en el mes de la escritura") + selMes("a-ent", "Entrega y escritura", H.ent, 36) + selMes("a-fin", "Último mes de alquiler", H.fin, 36) +
      field("a-cost", "Comunidad, IBI y seguro (€ al mes)", H.cost) + field("a-rent", "Rentabilidad anual de la cartera (%)", H.rent, "0 significa que solo cuenta lo que aportas") + field("a-ig", "Subida anual de ingresos (%)", H.ig) + field("a-vr", "Revalorización anual de la vivienda (%)", H.vr) + "</div>" +
      '<p class="muted small cn">Estos supuestos son los mismos que usan <a href="#/proyeccion/hipoteca">Hipoteca y ahorro</a>, <a href="#/vivienda">Vivienda</a>, <a href="#/proyeccion/segunda">Segunda vivienda</a> y <a href="#/patrimonio/futuro">Patrimonio hasta 2031</a>: si cambias uno aquí, cambia en todas. Los ingresos y gastos de vida se editan en <a href="#/proyeccion/gastos">Gastos de 2027</a>.</p>', ""));
    host.addEventListener("input", function (e) { if (/^a-/.test(e.target.id)) onChange(); });
    host.addEventListener("change", function (e) { if (/^a-/.test(e.target.id)) onChange(); });
  }
  function readPanel() {
    var H = PY.loadH();
    H.cap = num("a-cap"); H.tae = num("a-tae"); H.plazo = Math.max(1, num("a-pl")); H.capA = num("a-ca"); H.plazoA = Math.max(1, num("a-pa"));
    H.uc = String(document.getElementById("a-uc").value).trim() === "" ? null : num("a-uc");
    H.ent = +document.getElementById("a-ent").value; H.fin = +document.getElementById("a-fin").value; H.cost = num("a-cost"); H.rent = num("a-rent"); H.ig = num("a-ig"); H.vr = num("a-vr");
    PY.saveH(H);
  }

  /* ---- resumen ---- */
  function resumen(M) {
    var Y = YS.map(function (y) { return year(M, y); }), last = Y[4], h = "", H = M.H;
    var tm = sum(Y.slice(1).map(function (r) { return r.tasa; })) / 4;
    h += '<div class="kpis">' + CH.kp("Patrimonio a finales de 2031", eur(last.pat1), "pos", "cartera + efectivo libre + casa − deudas") + CH.kp("Cartera a finales de 2031", eur(last.cart1), "", "hoy " + eur(M.cart0) + (M.uc ? ", tras usar " + eur(M.uc) + " en la casa" : "")) +
      CH.kp("Deuda de la casa en 2031", eur(last.deuda1), "", "banco " + eur(last.deudaB1) + ", familiar " + eur(last.deudaA1)) + CH.kp("Tasa de ahorro media 2028 a 2031", pc(tm, 0), tm >= 20 ? "pos" : tm >= 0 ? "" : "neg", "ahorro incluye amortizar la hipoteca") + "</div>";
    var rows = [
      ["Ingresos"].concat(Y.map(function (r) { return eur(r.ing); })), ["Vida diaria"].concat(Y.map(function (r) { return eur(r.vida); })),
      ["Mensualidades del piso y alquiler"].concat(Y.map(function (r) { return eur(r.mens + r.alq); })), ["Hipoteca y devolución familiar"].concat(Y.map(function (r) { return eur(r.cuotaB + r.cuotaA); })), ["Comunidad, IBI y seguro"].concat(Y.map(function (r) { return eur(r.cost); })),
      ["<b>Ahorro del año</b>"].concat(Y.map(function (r) { return '<span class="' + (r.ahorro < 0 ? "neg" : "") + '">' + eur(r.ahorro) + "</span>"; })), ["Tasa de ahorro"].concat(Y.map(function (r) { return '<span class="' + (r.tasa >= 20 ? "pos" : r.tasa < 0 ? "neg" : "") + '">' + pc(r.tasa, 0) + "</span>"; })),
      ["Aportado a la cartera"].concat(Y.map(function (r) { return eur(r.aport); })), ["Uso de cartera para la casa"].concat(Y.map(function (r) { return r.uso ? '<span class="neg">−' + eur(r.uso) + "</span>" : "-"; })),
      ["<b>Cartera a 31 de diciembre</b>"].concat(Y.map(function (r) { return eur(r.cart1); })), ["Efectivo libre acumulado"].concat(Y.map(function (r) { return '<span class="' + (r.libre1 < 0 ? "neg" : "") + '">' + eur(r.libre1) + "</span>"; })),
      ["Valor de la vivienda"].concat(Y.map(function (r) { return eur(r.valor1); })), ["Deuda de la casa"].concat(Y.map(function (r) { return eur(r.deuda1); })), ["<b>Patrimonio neto</b>"].concat(Y.map(function (r) { return eur(r.pat1); }))
    ];
    h += card("Los cinco años de un vistazo", table([""].concat(YS.map(String)), rows), "Ahorro = ingresos menos vida diaria y vivienda (incluye capital que amortizas y lo que aportas a la cartera). Patrimonio neto = cartera + efectivo libre acumulado + valor de la casa menos la deuda. Antes de la escritura la casa cuenta por lo ya pagado (" + eur(M.m[0].valor - M.m[0].mens) + " a finales de 2026).");
    var labs = M.m.map(function (o) { return lab(o.i); });
    h += card("Cartera y patrimonio neto mes a mes", CH.lines(labs, [{ n: "Patrimonio neto", c: C_PAT, v: M.m.map(function (o) { return r0(o.pat); }), nodots: true }, { n: "Cartera", c: C_CAR, v: M.m.map(function (o) { return r0(o.cart); }), nodots: true }], { aria: "Cartera y patrimonio", names: labs }) + CH.legend([["Patrimonio neto", C_PAT], ["Cartera", C_CAR]]),
      "En " + lab(H.ent) + " la cartera baja " + eur(M.uc) + " por la escritura, mientras el patrimonio neto sube porque entra la casa.");
    h += card("Tasa de ahorro por año", CH.vbar(YS.map(String), [{ n: "Tasa de ahorro", c: C_POS, cf: function (v) { return v < 0 ? C_NEG : v >= 20 ? C_POS : "#f2a600"; }, v: Y.map(function (r) { return r.tasa; }) }], { labels: true, aria: "Tasa de ahorro por año" }) + CH.legend([["20 % o más", C_POS], ["Menos de 20 %", "#f2a600"], ["Negativa", C_NEG]]), "");
    h += card("Fechas que cambian el año", '<ul class="ins">' + hitos(M).map(function (x) { return "<li>" + lab(x[0]) + ": " + x[1] + ". " + x[2] + ".</li>"; }).join("") + "</ul>", "");
    return h;
  }

  /* ---- año ---- */
  function anual(M, y) {
    var r = year(M, y), H = M.H, h = "", ev = hitos(M).filter(function (x) { return 2027 + Math.floor(x[0] / 12) === y; });
    var d = r.cart1 - r.cart0;
    h += '<div class="kpis">' + CH.kp("Ingresos de " + y, eur(r.ing), "", eur(r.ing / 12) + " al mes") + CH.kp("Gastos de " + y, eur(r.gas), "", "vida " + eur(r.vida) + ", vivienda " + eur(r.viv)) + CH.kp("Ahorro del año", eur(r.ahorro), r.ahorro >= 0 ? "pos" : "neg", "tasa de ahorro " + pc(r.tasa, 0)) +
      CH.kp("Cartera a 31 de diciembre", eur(r.cart1), d >= 0 ? "pos" : "neg", (d >= 0 ? "+" : "") + eur(d) + " en el año") + CH.kp("Patrimonio neto", eur(r.pat1), "pos", (r.pat1 - r.pat0 >= 0 ? "+" : "") + eur(r.pat1 - r.pat0) + " en el año") + "</div>";
    var labs = r.a.map(function (o) { return MN[o.mm]; });
    h += card("Dónde va el dinero cada mes", CH.vbar(labs, [{ n: "Vida diaria", c: C_ING, v: r.a.map(function (o) { return r0(o.vida); }) }, { n: "Mensualidades del piso", c: C_VIV, v: r.a.map(function (o) { return r0(o.mens); }) }, { n: "Alquiler", c: C_ALQ, v: r.a.map(function (o) { return r0(o.alq); }) }, { n: "Hipoteca del banco", c: "#00b894", v: r.a.map(function (o) { return r0(o.cuotaB); }) }, { n: "Devolución familiar", c: "#f2a600", v: r.a.map(function (o) { return r0(o.cuotaA); }) }, { n: "Comunidad, IBI, seguro", c: "#9aa3b2", v: r.a.map(function (o) { return r0(o.cost); }) }], { stack: true, aria: "Gastos de " + y }) +
      CH.legend([["Vida diaria", C_ING], ["Mensualidades", C_VIV], ["Alquiler", C_ALQ], ["Hipoteca", "#00b894"], ["Familiar", "#f2a600"], ["Comunidad, IBI, seguro", "#9aa3b2"]]), "Con TAE " + String(H.tae).replace(".", ",") + " % y " + H.plazo + " años, la cuota del banco es " + eur(M.qB) + " al mes.");
    var intro = ev.length ? '<ul class="ins">' + ev.map(function (x) { return "<li>" + lab(x[0]) + ": " + x[1] + ". " + x[2] + ".</li>"; }).join("") + "</ul>" : '<p class="muted small" style="margin:0">Sin hitos este año.</p>';
    h += card("Lo que pasa en " + y, intro, "");
    var hip = r.cuotaB ? '<div class="kpis">' + CH.kp("Cuota del banco en el año", eur(r.cuotaB), "", "intereses " + eur(r.intB) + ", capital " + eur(r.capB)) + CH.kp("Devolución familiar", eur(r.cuotaA), "", r.cuotaA ? "sin intereses" : "sin pagos este año") + CH.kp("Deuda a 31 de diciembre", eur(r.deuda1), "", "banco " + eur(r.deudaB1) + ", familiar " + eur(r.deudaA1)) + "</div>" : '<p class="muted small" style="margin:0">Todavía no pagas hipoteca este año.</p>';
    h += card("Hipoteca en " + y, hip, "");
    h += card("Cómo cambia tu cartera en " + y, table(["Concepto", "Importe"], [["Cartera a 1 de enero", eur(r.cart0)], ["Aportaciones del año", "+" + eur(r.aport)], ["Rentabilidad supuesta (" + String(H.rent).replace(".", ",") + " %)", "+" + eur(r.rend)], ["Usada para la casa", r.uso ? '<span class="neg">−' + eur(r.uso) + "</span>" : "-"], ["<b>Cartera a 31 de diciembre</b>", "<b>" + eur(r.cart1) + "</b>"]]), "Esta es la misma cifra que ves en Patrimonio, pestaña Hasta 2031.");
    h += card("Mes a mes de " + y, table(["Mes", "Ingresos", "Vida", "Vivienda", "Ahorro", "Cartera", "Patrimonio"], r.a.map(function (o) { return [MN[o.mm], eur(o.ing), eur(o.vida), eur(o.viv), '<span class="' + (o.ahorro < 0 ? "neg" : "") + '">' + eur(o.ahorro) + "</span>", eur(o.cart), eur(o.pat)]; })), "");
    return h;
  }

  function page(host, sub, S) {
    var key = TABS.some(function (t) { return t[0] === sub; }) ? sub : "resumen";
    host.innerHTML = '<div class="phead"><small>Planes</small><h1>Próximos años: 2027 a 2031</h1><p>Un solo modelo para toda la web: lo que cambies aquí cambia en Patrimonio, en Hipoteca y en Vivienda.</p></div>' +
      '<div class="mtabs" role="tablist">' + TABS.map(function (t) { return '<a role="tab" href="#/anos/' + t[0] + '" class="' + (t[0] === key ? "on" : "") + '" aria-selected="' + (t[0] === key) + '">' + t[1] + "</a>"; }).join("") + "</div>";
    var box = document.createElement("div"); host.appendChild(box);
    var out = document.createElement("div"); box.appendChild(out);
    function run() { var M = PY.model(S); out.innerHTML = key === "resumen" ? resumen(M) : anual(M, +key); if (CH.tipOn) CH.tipOn(); return M; }
    var M0 = PY.model(S);
    panel(box, M0, function () { readPanel(); run(); });
    run();
  }

  /* ---- Patrimonio: cartera proyectada hasta 2031 ---- */
  function cartera(host, S) {
    var M = PY.model(S), Y = YS.map(function (y) { return year(M, y); }), H = M.H, labs = M.m.map(function (o) { return lab(o.i); });
    var h = '<div class="kpis">' + CH.kp("Cartera hoy", eur(M.cart0), "", (window.CARTERA ? window.CARTERA.fecha : "") + ", informe de Renta 4", "#/patrimonio") + CH.kp("Uso para la casa", eur(M.uc), M.uc ? "neg" : "", M.uc ? "en " + lab(H.ent) : "no usas cartera") + CH.kp("Cartera a finales de 2031", eur(Y[4].cart1), "pos", "con " + String(H.rent).replace(".", ",") + " % anual supuesto") + CH.kp("Patrimonio neto en 2031", eur(Y[4].pat1), "pos", "con la casa y sus deudas") + "</div>";
    h += card("Cartera a 31 de diciembre de cada año", table(["Año", "Cartera 1 enero", "Aportaciones", "Rentabilidad", "Usada para la casa", "Cartera 31 diciembre", "Patrimonio neto"], Y.map(function (r) { return [String(r.y), eur(r.cart0), "+" + eur(r.aport), "+" + eur(r.rend), r.uso ? '<span class="neg">−' + eur(r.uso) + "</span>" : "-", "<b>" + eur(r.cart1) + "</b>", eur(r.pat1)]; })), "Aportaciones: " + eur(M.P.cart) + " a cartera y " + eur(M.P.eme) + " a fondo de emergencia cada mes (de Gastos de 2027). Cambia la cartera usada para la casa, la rentabilidad o las fechas en Próximos años y se actualiza aquí.");
    h += card("Evolución mensual", CH.lines(labs, [{ n: "Cartera", c: C_CAR, v: M.m.map(function (o) { return r0(o.cart); }), nodots: true }], { aria: "Cartera proyectada", names: labs }) + CH.legend([["Cartera", C_CAR]]), "La bajada es la escritura de " + lab(H.ent) + ": " + eur(M.uc) + " salen de la cartera.");
    host.innerHTML = h + '<p class="muted small" style="margin:10px 0 0"><a href="#/anos">Ver los cinco años y cambiar los supuestos</a></p>';
    if (CH.tipOn) CH.tipOn();
  }

  return { page: page, cartera: cartera, year: year };
};
