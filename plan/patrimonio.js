/* Patrimonio: dashboard de la cartera real, informe y análisis, proyección y planes de futuro.
   Datos: informe completo del portal de Renta 4 (tres cuentas), leído el 26/12/2026. */
window.PlanPatrimonio = function (U) {
  "use strict";
  var esc = U.esc, eur = U.eur, pc = U.pc, sum = U.sum, store = U.store, save = U.save, CH = U.charts, D = U.D;
  var COL = { rv: "#2a5ca8", rf: "#1f7a4d", cr: "#8a5cc7", ef: "#f2a600" };
  var NOM = { rv: "Renta variable", rf: "Renta fija y monetario", cr: "Capital riesgo", ef: "Efectivo" };
  var ORD = ["rv", "rf", "cr", "ef"];
  var GCOL = { "EEUU": "#2a5ca8", "Global": "#00b894", "Emergentes": "#f47230", "Europa": "#8a5cc7" };
  var CCOL = ["#2a5ca8", "#f47230", "#00b894"];
  var FECHA = "26/12/2026";

  /* a: cuenta · k: clase · g: grupo · t: vehículo · v: valor de mercado según el portal · c: coste (solo Cardumen) */
  var POS = [
    { a: "CONJUNTA", n: "Amundi Floating Rate Euro Corp", t: "ETF", k: "rf", g: "RF corto plazo", v: 26860.34 },
    { a: "CONJUNTA", n: "iShares EUR Ultrashort Bond", t: "ETF", k: "rf", g: "RF corto plazo", v: 15028.86 },
    { a: "CONJUNTA", n: "Renta 4 Renta Fija 6 Meses", t: "Fondo", k: "rf", g: "Monetario", v: 1000 },
    { a: "CONJUNTA", n: "iShares Core S&P 500", t: "ETF", k: "rv", g: "EEUU", v: 5198.9 },
    { a: "CONJUNTA", n: "Xtrackers MSCI World Momentum", t: "ETF", k: "rv", g: "Global", v: 2701.3 },
    { a: "CONJUNTA", n: "Invesco QQQ (Nasdaq 100)", t: "ETF", k: "rv", g: "EEUU", v: 1903.42 },
    { a: "CONJUNTA", n: "Fidelity S&P 500 Index (EUR)", t: "Fondo", k: "rv", g: "EEUU", v: 870.32 },
    { a: "CONJUNTA", n: "Fidelity S&P 500 Index (EUR cubierto)", t: "Fondo", k: "rv", g: "EEUU", v: 648.1 },
    { a: "CONJUNTA", n: "Vanguard Global Stock Index", t: "Fondo", k: "rv", g: "Global", v: 608.19 },
    { a: "CONJUNTA", n: "Vanguard Emerging Markets Stock Index", t: "Fondo", k: "rv", g: "Emergentes", v: 586.66 },
    { a: "CONJUNTA", n: "Fidelity MSCI World Index", t: "Fondo", k: "rv", g: "Global", v: 440.82 },
    { a: "CONJUNTA", n: "Amundi MSCI EMU ESG", t: "Fondo", k: "rv", g: "Europa", v: 202.18 },
    { a: "CONJUNTA", n: "Saldo en cuenta", t: "Efectivo", k: "ef", g: "Efectivo", v: 12059.65 },
    { a: "CAPITALPRIVADO", n: "Cardumen Opportunity Fund I", t: "Capital riesgo", k: "cr", g: "Capital riesgo", v: 21944.13, c: 19600 },
    { a: "CAPITALPRIVADO", n: "Cardumen DeepTech Fund II", t: "Capital riesgo", k: "cr", g: "Capital riesgo", v: 13766.83, c: 13000 },
    { a: "CAPITALPRIVADO", n: "Saldo en cuenta", t: "Efectivo", k: "ef", g: "Efectivo", v: 7 },
    { a: "MARINA", n: "Renta 4 Renta Fija R", t: "Fondo", k: "rf", g: "RF corto plazo", v: 16186.99 },
    { a: "MARINA", n: "Buy & Hold Luxembourg 2 (monetario)", t: "Fondo", k: "rf", g: "Monetario", v: 5174.64 },
    { a: "MARINA", n: "Fidelity S&P 500 Index (EUR)", t: "Fondo", k: "rv", g: "EEUU", v: 294.13 }
  ];
  var CUENTAS = ["CONJUNTA", "CAPITALPRIVADO", "MARINA"];
  var PLAN = { rv: 1083.33 + 50, rf: 1000, ef: 300 }; /* 250 € a la semana en renta variable + 50 € al mes */

  function sty() { return store("plan_dash", { cr: "mercado" }); }
  function val(p) { return sty().cr === "coste" && p.c ? p.c : p.v; }
  function tot(f) { return sum(POS.filter(f || function () { return true; }).map(val)); }
  function byK() { var o = {}; ORD.forEach(function (k) { o[k] = tot(function (p) { return p.k === k; }); }); return o; }
  function head(e, t, s) { return '<div class="phead"><small>' + e + "</small><h1>" + t + "</h1><p>" + s + "</p></div>"; }
  function card(id, title, ctl, note) { return '<div class="card" id="' + id + '"><div class="chead"><h2>' + title + '</h2><div class="ctl">' + (ctl || "") + '</div></div><div class="cb" id="' + id + '-b"></div>' + (note ? '<p class="muted small cn">' + note + "</p>" : "") + "</div>"; }
  function table(cols, rows, foot) {
    return '<div class="table-wrap"><table><thead><tr>' + cols.map(function (c, i) { return "<th" + (i ? ' class="num"' : "") + ">" + c + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c, i) { return "<td" + (i ? ' class="num"' : "") + ">" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody>" + (foot || "") + "</table></div>";
  }
  function at(s) { return esc(s).replace(/\n/g, "&#10;"); }
  function hb(items) {
    var mx = Math.max.apply(null, items.map(function (i) { return i.v; }).concat([1])), t = sum(items.map(function (i) { return i.v; }));
    return items.map(function (it) { return '<div class="hb" data-tip="' + at(it.n + ": " + eur(it.v) + " (" + pc(it.v / t * 100) + ")") + '" tabindex="0"><span>' + esc(it.n) + '</span><div class="t"><span style="width:' + (it.v / mx * 100).toFixed(1) + "%;background:" + it.c + '"></span></div><em>' + pc(it.v / t * 100) + "</em></div>"; }).join("");
  }
  function badge(c, t) { return '<span class="badge ' + c + '">' + t + "</span>"; }
  function num(id) { var e = document.getElementById(id); return e ? (parseFloat(String(e.value).replace(",", ".")) || 0) : 0; }
  function field(id, label, v) { return '<div><label for="' + id + '">' + label + '</label><input id="' + id + '" inputmode="decimal" value="' + esc(v) + '"></div>'; }
  function gasto() { if (!D || !D.gastos || !D.cerrados) return 0; return sum(D.gastos.slice(0, D.cerrados)) / D.cerrados; }
  function tipoCr() { return '<div class="seg" role="group"><button type="button" data-cr="mercado" class="' + (sty().cr === "mercado" ? "on" : "") + '">Cardumen a valor del portal</button><button type="button" data-cr="coste" class="' + (sty().cr === "coste" ? "on" : "") + '">Cardumen a coste</button></div>'; }

  /* ------------------------------------------------------------------ cálculos comunes */
  function metrics() {
    var T = tot(), K = byK(), rvP = POS.filter(function (p) { return p.k === "rv"; }), us = sum(rvP.filter(function (p) { return p.g === "EEUU"; }).map(val)),
      sorted = POS.filter(function (p) { return p.k !== "ef"; }).slice().sort(function (a, b) { return val(b) - val(a); }),
      small = rvP.filter(function (p) { return val(p) < 1000; }).length, gas = gasto(), cr0 = sum(POS.filter(function (p) { return p.c; }).map(function (p) { return p.c; })), cr1 = sum(POS.filter(function (p) { return p.c; }).map(function (p) { return p.v; }));
    return { T: T, K: K, rvN: rvP.length, small: small, us: us, usP: K.rv ? us / K.rv * 100 : 0, top: sorted[0], top1: val(sorted[0]) / T * 100, top3: sum(sorted.slice(0, 3).map(val)) / T * 100, top5: sum(sorted.slice(0, 5).map(val)) / T * 100,
      liq: K.rf + K.ef, gas: gas, cob: gas ? (K.ef + tot(function (p) { return p.g === "Monetario"; })) / gas : 0, cr0: cr0, cr1: cr1, pos: POS.filter(function (p) { return p.k !== "ef"; }).length,
      rvInv: K.rv + K.rf ? K.rv / (K.rv + K.rf) * 100 : 0, otras: sum(rvP.filter(function (p) { return p.g === "Emergentes" || p.g === "Europa"; }).map(val)) / (K.rv || 1) * 100, sp: rvP.filter(function (p) { return /S&P/.test(p.n); }).length };
  }

  /* ------------------------------------------------------------------ DASHBOARD */
  function dash(t) {
    var m = metrics(), K = m.K;
    t.innerHTML = '<div class="kpis" id="dk"></div>' + '<div class="grid2">' + card("d1", "Por clase de activo") + card("d2", "Por cuenta") + "</div>" +
      '<div class="grid2">' + card("d3", "Renta variable por zona") + card("d4", "Peso de cada posición", "", "Sin contar el efectivo. Pasa el ratón por una barra para ver el detalle.") + "</div>" +
      card("d5", "Cuenta por clase de activo") + card("d6", "Concentración y liquidez");
    document.getElementById("dk").innerHTML = CH.kp("Patrimonio total", eur(m.T), "", "tres cuentas, " + FECHA) + CH.kp("Renta variable", eur(K.rv), "", pc(K.rv / m.T * 100) + " del total") + CH.kp("Renta fija y monetario", eur(K.rf), "", pc(K.rf / m.T * 100) + " del total") + CH.kp("Capital riesgo", eur(K.cr), "", pc(K.cr / m.T * 100) + " del total, ilíquido") + CH.kp("Efectivo", eur(K.ef), "", pc(K.ef / m.T * 100) + " del total") + CH.kp("Liquidez accesible", eur(m.liq), "pos", "renta fija, monetario y efectivo");
    document.getElementById("d1-b").innerHTML = CH.donut(ORD.map(function (k) { return { n: NOM[k], v: K[k], c: COL[k] }; }).filter(function (i) { return i.v > 0; }), "Patrimonio");
    document.getElementById("d2-b").innerHTML = CH.donut(CUENTAS.map(function (c, i) { return { n: c === "MARINA" ? "MARINA (autorizado)" : c, v: tot(function (p) { return p.a === c; }), c: CCOL[i] }; }), "Patrimonio");
    var gs = ["EEUU", "Global", "Emergentes", "Europa"].map(function (g) { return { n: g, v: tot(function (p) { return p.k === "rv" && p.g === g; }), c: GCOL[g] }; }).filter(function (i) { return i.v > 0; });
    document.getElementById("d3-b").innerHTML = CH.donut(gs, "Renta variable") + table(["Zona", "Posiciones", "Peso en renta variable"], gs.map(function (g) { return [esc(g.n), String(POS.filter(function (p) { return p.k === "rv" && p.g === g.n; }).length), pc(g.v / K.rv * 100)]; }));
    document.getElementById("d4-b").innerHTML = hb(POS.filter(function (p) { return p.k !== "ef"; }).slice().sort(function (a, b) { return val(b) - val(a); }).slice(0, 12).map(function (p) { return { n: p.n, v: val(p), c: COL[p.k] }; })) + CH.legend(ORD.filter(function (k) { return k !== "ef"; }).map(function (k) { return [NOM[k], COL[k]]; }));
    var rows = CUENTAS.map(function (c) { var f = function (k) { return tot(function (p) { return p.a === c && p.k === k; }); }, s = tot(function (p) { return p.a === c; }); return [esc(c === "MARINA" ? "MARINA (autorizado)" : c)].concat(ORD.map(function (k) { return f(k) ? eur(f(k)) : "-"; })).concat(["<b>" + eur(s) + "</b>", pc(s / m.T * 100)]); });
    document.getElementById("d5-b").innerHTML = table(["Cuenta"].concat(ORD.map(function (k) { return NOM[k]; })).concat(["Total", "Peso"]), rows, '<tfoot><tr><th>Total</th>' + ORD.map(function (k) { return '<th class="num">' + eur(K[k]) + "</th>"; }).join("") + '<th class="num">' + eur(m.T) + '</th><th class="num">100%</th></tr></tfoot>');
    document.getElementById("d6-b").innerHTML = '<div class="kpis" style="margin-top:0">' + CH.kp("Posición mayor", pc(m.top1), m.top1 > 15 ? "neg" : "pos", esc(m.top.n)) + CH.kp("Tres mayores", pc(m.top3), "", "del patrimonio") + CH.kp("Cinco mayores", pc(m.top5), "", "del patrimonio") + CH.kp("Posiciones", String(m.pos), "", "sin contar efectivo") + CH.kp("Cobertura de gastos", m.gas ? m.cob.toFixed(1).replace(".", ",") + " meses" : "-", "", m.gas ? "efectivo y monetario sobre " + eur(m.gas) + " de gasto medio" : "") + "</div>";
  }

  /* ------------------------------------------------------------------ INFORME */
  function checks(m) {
    var K = m.K, c = [];
    c.push({ l: m.rvInv < 25 ? "am" : m.rvInv < 50 ? "bl" : "gn", t: "Peso de la renta variable", d: "La renta variable es el " + pc(K.rv / m.T * 100) + " del patrimonio y el " + pc(m.rvInv) + " de lo invertido en renta variable y renta fija. Con horizonte largo es una cifra baja: el crecimiento depende sobre todo de lo que aportes." + (m.rvInv < 25 ? " El plan de aportaciones va corrigiéndolo poco a poco." : ""), b: pc(m.rvInv, 0) + " de lo invertido" });
    c.push({ l: m.top1 > 20 ? "rd" : m.top1 > 12 ? "am" : "gn", t: "Concentración", d: "La mayor posición es " + m.top.n + " con " + pc(m.top1) + " del patrimonio. Las tres mayores suman el " + pc(m.top3) + ".", b: pc(m.top1, 0) + " en una posición" });
    c.push({ l: K.cr / m.T > 0.25 ? "am" : "gn", t: "Capital riesgo", d: "Cardumen pesa el " + pc(K.cr / m.T * 100) + " y no se puede rescatar cuando quieras. Son dos fondos del mismo gestor. Conviene tener claro el calendario de desembolsos pendientes y de devoluciones.", b: pc(K.cr / m.T * 100, 0) + " ilíquido" });
    var exceso = m.gas ? K.ef - 6 * m.gas : 0, lq = m.gas ? m.liq / m.gas : 0;
    c.push({ l: m.gas && m.cob < 6 ? "am" : "gn", t: "Fondo de emergencia", d: "Entre efectivo (" + eur(K.ef) + ") y monetario hay unos " + (m.gas ? m.cob.toFixed(1).replace(".", ",") : "-") + " meses de tu gasto medio de " + eur(m.gas) + ", frente al objetivo de seis. Contando toda la renta fija de corto plazo, la liquidez cubre unos " + lq.toFixed(0) + " meses. Las aportaciones de 300 € al mes y de 1.000 € a renta fija a 6 meses van cerrando la diferencia." + (exceso > 0 ? " Por encima de seis meses quedan " + eur(exceso) + " sin destino claro." : ""), b: m.gas ? m.cob.toFixed(1).replace(".", ",") + " meses" : "-" });
    c.push({ l: m.small >= m.rvN / 2 ? "am" : "gn", t: "Renta variable fragmentada", d: "La renta variable está repartida en " + m.rvN + " posiciones y " + m.small + " valen menos de 1.000 €. El S&P 500 aparece en " + m.sp + " líneas (ETF, fondo en euros, fondo cubierto y la cuenta de MARINA).", b: m.rvN + " posiciones" });
    c.push({ l: m.usP > 60 ? "am" : "gn", t: "Exposición a EEUU", d: "El " + pc(m.usP) + " de la renta variable es de EEUU (S&P 500 y Nasdaq 100). Emergentes y Europa suman solo el " + pc(m.otras) + ".", b: pc(m.usP, 0) + " de la renta variable" });
    c.push({ l: "bl", t: "Renta fija", d: "Toda la renta fija es de corto plazo o flotante (Amundi Floating Rate, iShares Ultrashort, Renta 4 Renta Fija, monetarios). Tiene poco riesgo de tipos y una rentabilidad limitada. Cumple bien como colchón de liquidez.", b: eur(K.rf) });
    var pl = m.cr1 - m.cr0;
    c.push({ l: "gn", t: "Plusvalía latente de Cardumen", d: "Según el portal, Cardumen vale " + eur(m.cr1) + " frente a " + eur(m.cr0) + " de coste: " + eur(pl) + " (" + pc(pl / m.cr0 * 100) + "). Es una valoración del gestor, no un precio de mercado.", b: "+" + eur(pl) });
    return c;
  }
  function informe(t) {
    var m = metrics(), K = m.K, cs = checks(m), cls = { gn: "b-gn", am: "b-am", rd: "b-rd", bl: "b-bl" }, ok = cs.filter(function (x) { return x.l === "gn"; }).length, at2 = cs.filter(function (x) { return x.l === "am" || x.l === "rd"; }).length;
    t.innerHTML = '<div class="card"><div class="chead"><h2>Resumen</h2><div class="ctl"><button class="btn ghost" id="imp" type="button">Imprimir o guardar PDF</button></div></div>' +
      "<p>A " + FECHA + " tu patrimonio en las tres cuentas de Renta 4 es de <b>" + eur(m.T) + "</b>. El " + pc(K.rf / m.T * 100, 0) + " está en renta fija y monetario, el " + pc(K.cr / m.T * 100, 0) + " en capital riesgo, el " + pc(K.ef / m.T * 100, 0) + " en efectivo y solo el " + pc(K.rv / m.T * 100, 0) + " en renta variable. " +
      "Es una cartera con mucha liquidez y poco riesgo de mercado, con una parte importante en un activo ilíquido. De los " + cs.length + " puntos revisados, " + ok + " están bien y " + at2 + " merecen atención.</p></div>" +
      card("i1", "Diagnóstico") + card("i2", "Ideas para valorar", "", "Son ideas para pensar, no recomendaciones. Cada una depende de tus objetivos, de la fiscalidad de los traspasos y de los costes.") + card("i3", "Todas las posiciones");
    document.getElementById("i1-b").innerHTML = cs.map(function (x) { return '<div class="rowx" style="align-items:flex-start;margin:10px 0"><div style="min-width:130px">' + badge(cls[x.l], x.l === "gn" ? "Bien" : x.l === "bl" ? "Dato" : x.l === "rd" ? "Revisar" : "Atención") + '</div><div style="flex:1"><b>' + esc(x.t) + "</b><br><span class=\"muted\">" + esc(x.d) + "</span></div></div>"; }).join("");
    var id = [];
    if (m.rvInv < 50) id.push("Subir el peso de la renta variable con las aportaciones nuevas en lugar de vender renta fija. El plan actual dedica " + eur(PLAN.rv) + " al mes a renta variable y " + eur(PLAN.rf) + " a renta fija.");
    if (m.gas && K.ef > 6 * m.gas) id.push("Decidir qué hacer con " + eur(K.ef - 6 * m.gas) + " de efectivo que superan seis meses de gasto: aportarlo de golpe o escalonado a renta variable, o dejarlo para un objetivo concreto.");
    if (m.sp > 2) id.push("Reunir el S&P 500 en una sola línea (hoy hay " + m.sp + "), o decidir de forma explícita cuánto va cubierto y cuánto sin cubrir, para simplificar el seguimiento.");
    if (m.usP > 60) id.push("Revisar si quieres más peso en Europa y emergentes: ahora son el " + pc(m.otras, 0) + " de la renta variable. Las aportaciones a Vanguard Emerging y Amundi EMU ya apuntan en esa dirección.");
    id.push("Seguir la posición de " + m.top.n + " (" + pc(m.top1, 0) + " del patrimonio): es de bajo riesgo, pero concentra casi una cuarta parte de todo en un único ETF.");
    id.push("Anotar el capital pendiente de desembolsar en Cardumen y las fechas previstas de distribución, para que la proyección refleje la liquidez real.");
    id.push("Repasar si la cuenta de MARINA debe formar parte del análisis conjunto o por separado (tú eres autorizado, no titular).");
    document.getElementById("i2-b").innerHTML = '<ul class="ins">' + id.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
    var rows = POS.filter(function (p) { return p.k !== "ef"; }).slice().sort(function (a, b) { return val(b) - val(a); }).map(function (p) { return [esc(p.n), esc(p.a === "MARINA" ? "MARINA" : p.a), esc(p.t), esc(NOM[p.k]), esc(p.g), eur(val(p)), pc(val(p) / m.T * 100)]; });
    rows.push(["Saldos en cuenta", "Las tres", "Efectivo", NOM.ef, "Efectivo", eur(K.ef), pc(K.ef / m.T * 100)]);
    document.getElementById("i3-b").innerHTML = table(["Posición", "Cuenta", "Tipo", "Clase", "Grupo", "Valor", "Peso"], rows, '<tfoot><tr><th colspan="5">Total</th><th class="num">' + eur(m.T) + '</th><th class="num">100%</th></tr></tfoot>');
    document.getElementById("imp").addEventListener("click", function () { window.print(); });
  }

  /* ------------------------------------------------------------------ PROYECCIÓN */
  var DP = { anos: 10, rv: 6, rf: 2.5, ef: 1.5, cr: 0, arv: 1133, arf: 1000, aef: 300, mv: 0, brv: 1633, brf: 500, bef: 300, bmv: 6000 };
  function simP(p, a, d, B) {
    var K = byK(), bal = { rv: K.rv, rf: K.rf, ef: K.ef, cr: K.cr }, r = {}, c = B ? { rv: p.brv, rf: p.brf, ef: p.bef } : { rv: p.arv, rf: p.arf, ef: p.aef }, out = [], m, k, ap = 0;
    if (B) { bal.rv += p.bmv; bal.ef -= p.bmv; }
    ORD.forEach(function (k2) { var rr = p[k2] + (k2 === "rv" ? d * 3 : k2 === "rf" ? d : 0); r[k2] = Math.pow(1 + rr / 100, 1 / 12) - 1; });
    out.push({ m: 0, bal: { rv: bal.rv, rf: bal.rf, ef: bal.ef, cr: bal.cr }, ap: 0 });
    for (m = 1; m <= a * 12; m++) {
      for (k in bal) bal[k] = bal[k] * (1 + r[k]) + (c[k] || 0);
      ap += c.rv + c.rf + c.ef;
      out.push({ m: m, bal: { rv: bal.rv, rf: bal.rf, ef: bal.ef, cr: bal.cr }, ap: ap });
    }
    return out;
  }
  function tt(s) { return s.bal.rv + s.bal.rf + s.bal.ef + s.bal.cr; }
  function proy(t) {
    var P = store("plan_dproy", DP), k, K0 = byK();
    for (k in DP) if (P[k] == null) P[k] = DP[k];
    t.innerHTML = '<div class="card"><div class="chead"><h2>Supuestos</h2><button class="btn ghost" id="dr" type="button">Valores por defecto</button></div><div class="form">' + field("dp-a", "Horizonte (años)", P.anos) + field("dp-rv", "Renta variable (% anual)", P.rv) + field("dp-rf", "Renta fija (% anual)", P.rf) + field("dp-ef", "Efectivo (% anual)", P.ef) + field("dp-cr", "Cardumen (% anual)", P.cr) + "</div>" +
      '<h3 style="margin:14px 0 4px">Plan A: el que tienes ahora</h3><div class="form">' + field("dp-arv", "Renta variable al mes (€)", P.arv) + field("dp-arf", "Renta fija al mes (€)", P.arf) + field("dp-aef", "Emergencia al mes (€)", P.aef) + "</div>" +
      '<h3 style="margin:14px 0 4px">Plan B: simulación con más renta variable</h3><div class="form">' + field("dp-brv", "Renta variable al mes (€)", P.brv) + field("dp-brf", "Renta fija al mes (€)", P.brf) + field("dp-bef", "Emergencia al mes (€)", P.bef) + field("dp-bmv", "Pasar hoy de efectivo a renta variable (€)", P.bmv) + "</div>" +
      '<p class="muted small cn" style="margin:8px 0 0">Punto de partida: tu patrimonio real de hoy (' + eur(tot()) + "). Cardumen no recibe aportaciones nuevas y crece solo si indicas rentabilidad. El plan B mueve parte de la aportación de renta fija a renta variable y pasa efectivo a renta variable una sola vez. Es una simulación, no una recomendación.</p></div>" +
      '<div class="kpis" id="pk"></div>' + card("pc", "Evolución del patrimonio", "", "El eje inferior son los años desde hoy. Euros de hoy, sin impuestos ni comisiones.") + card("pe", "Tres escenarios", "", "Pesimista y optimista restan y suman 3 puntos a la rentabilidad de la renta variable y 1 punto a la de renta fija.") + card("pm", "Cómo queda la cartera dentro de " + P.anos + " años");
    function run() {
      P.anos = Math.max(1, Math.min(35, Math.round(num("dp-a")) || 10)); P.rv = num("dp-rv"); P.rf = num("dp-rf"); P.ef = num("dp-ef"); P.cr = num("dp-cr");
      P.arv = num("dp-arv"); P.arf = num("dp-arf"); P.aef = num("dp-aef"); P.brv = num("dp-brv"); P.brf = num("dp-brf"); P.bef = num("dp-bef"); P.bmv = Math.max(0, Math.min(K0.ef, num("dp-bmv"))); save("plan_dproy", P);
      var A = simP(P, P.anos, 0, false), B = simP(P, P.anos, 0, true), ea = A[A.length - 1], eb = B[B.length - 1], t0 = tt(A[0]);
      document.getElementById("pk").innerHTML = CH.kp("Hoy", eur(t0), "", "patrimonio real") + CH.kp("Plan A en " + P.anos + " años", eur(tt(ea)), "pos", "aportando " + eur(P.arv + P.arf + P.aef) + " al mes") + CH.kp("Plan B en " + P.anos + " años", eur(tt(eb)), "pos", "aportando " + eur(P.brv + P.brf + P.bef) + " al mes") + CH.kp("Diferencia B menos A", eur(tt(eb) - tt(ea)), tt(eb) >= tt(ea) ? "pos" : "neg", "potencial de mover el mix a renta variable");
      var yr = [], i; for (i = 0; i <= P.anos; i++) yr.push(i);
      var lab = yr.map(function (y) { return y ? String(y) : "Hoy"; });
      document.getElementById("pc-b").innerHTML = CH.lines(lab, [{ n: "Plan A", c: "#2a5ca8", v: yr.map(function (y) { return Math.round(tt(A[y * 12])); }), nodots: true }, { n: "Plan B", c: "#1f7a4d", v: yr.map(function (y) { return Math.round(tt(B[y * 12])); }), nodots: true }, { n: "Capital aportado plan A", c: "#9aa3b2", v: yr.map(function (y) { return Math.round(t0 + A[y * 12].ap); }), dash: true, nodots: true }], { aria: "Evolución del patrimonio, planes A y B, por años desde hoy" }) + CH.legend([["Plan A", "#2a5ca8"], ["Plan B", "#1f7a4d"], ["Capital aportado plan A", "#9aa3b2"]]);
      var pts = [1, 3, 5, 10, 20].filter(function (a) { return a <= Math.max(P.anos, 5); });
      document.getElementById("pe-b").innerHTML = table(["Plazo", "A pesimista", "A base", "A optimista", "B pesimista", "B base", "B optimista"], pts.map(function (a) { return ["En " + a + (a === 1 ? " año" : " años")].concat([false, true].reduce(function (acc, bb) { return acc.concat([-1, 0, 1].map(function (d) { var s = simP(P, a, d, bb); return eur(tt(s[s.length - 1])); })); }, [])); }));
      document.getElementById("pm-b").innerHTML = table(["Clase", "Hoy", "Plan A", "Plan B"], ORD.map(function (k2) { return [NOM[k2], eur(A[0].bal[k2]), eur(ea.bal[k2]) + " (" + pc(ea.bal[k2] / tt(ea) * 100, 0) + ")", eur(eb.bal[k2]) + " (" + pc(eb.bal[k2] / tt(eb) * 100, 0) + ")"]; }));
    }
    ["dp-a", "dp-rv", "dp-rf", "dp-ef", "dp-cr", "dp-arv", "dp-arf", "dp-aef", "dp-brv", "dp-brf", "dp-bef", "dp-bmv"].forEach(function (id) { document.getElementById(id).addEventListener("input", run); });
    document.getElementById("dr").addEventListener("click", function () { var m2 = { "dp-a": "anos", "dp-rv": "rv", "dp-rf": "rf", "dp-ef": "ef", "dp-cr": "cr", "dp-arv": "arv", "dp-arf": "arf", "dp-aef": "aef", "dp-brv": "brv", "dp-brf": "brf", "dp-bef": "bef", "dp-bmv": "bmv" }, id; for (id in m2) document.getElementById(id).value = DP[m2[id]]; run(); });
    run();
  }

  /* ------------------------------------------------------------------ PLANES DE FUTURO */
  var MS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  function futuro(t) {
    var G = store("plan_dgoals", [{ n: "Patrimonio de 150.000 €", obj: 150000, ano: 2028 }, { n: "Patrimonio de 250.000 €", obj: 250000, ano: 2031 }, { n: "Independencia financiera (gasto de 24.000 € al año por 25)", obj: 600000, ano: 2046 }]), P = store("plan_dproy", DP), k, hoy = new Date();
    for (k in DP) if (P[k] == null) P[k] = DP[k];
    t.innerHTML = '<div class="card"><div class="chead"><h2>Tus metas</h2><div class="ctl"><button class="btn ghost" id="ga" type="button">Añadir meta</button></div></div><p class="muted small" style="margin:0 0 8px">Edita el nombre, el importe y el año. Se calcula cuándo llegas con el plan A (actual) y con el plan B (más renta variable), y cuánto tendrías que aportar de más al mes para llegar a tiempo. Usa los supuestos de la pestaña Proyección.</p><div id="gl"></div></div>' +
      card("gm", "Hoja de ruta", "", "Orden orientativo según lo que muestran los datos. Ajusta según tus prioridades.") + card("gp", "Potencial a largo plazo", "", "Patrimonio estimado con el plan A, caso base, en distintos plazos.");
    function meses(plan, obj, extra) {
      var K0 = byK(), bal = { rv: K0.rv, rf: K0.rf, ef: K0.ef, cr: K0.cr }, r = {}, c = plan === "B" ? { rv: P.brv, rf: P.brf, ef: P.bef } : { rv: P.arv, rf: P.arf, ef: P.aef }, m, kk, s;
      if (plan === "B") { bal.rv += P.bmv; bal.ef -= P.bmv; }
      c = { rv: c.rv + (extra || 0), rf: c.rf, ef: c.ef };
      ORD.forEach(function (k2) { r[k2] = Math.pow(1 + P[k2] / 100, 1 / 12) - 1; });
      for (m = 0; m <= 600; m++) { s = bal.rv + bal.rf + bal.ef + bal.cr; if (s >= obj) return m; for (kk in bal) bal[kk] = bal[kk] * (1 + r[kk]) + (c[kk] || 0); }
      return null;
    }
    function extraNeeded(obj, ano) {
      var n = Math.max(1, (ano - hoy.getFullYear()) * 12 - hoy.getMonth()), lo = 0, hi = 20000, i, mid;
      if (meses("A", obj, 0) != null && meses("A", obj, 0) <= n) return 0;
      for (i = 0; i < 24; i++) { mid = (lo + hi) / 2; var q = meses("A", obj, mid); if (q != null && q <= n) hi = mid; else lo = mid; }
      return hi;
    }
    function fecha(n) { if (n == null) return "más de 50 años"; var d = new Date(hoy.getFullYear(), hoy.getMonth() + n, 1); return MS[d.getMonth()] + " " + d.getFullYear(); }
    function draw() {
      var T = tot();
      document.getElementById("gl").innerHTML = G.map(function (g, i) {
        var a = meses("A", g.obj, 0), b = meses("B", g.obj, 0), n = Math.max(1, (g.ano - hoy.getFullYear()) * 12 - hoy.getMonth()), ex = extraNeeded(g.obj, g.ano), okA = a != null && a <= n, okB = b != null && b <= n, pr = Math.min(100, T / g.obj * 100);
        return '<div class="card" style="margin:10px 0;box-shadow:none"><div class="rowx" style="margin:0 0 8px"><input data-g="n" data-i="' + i + '" value="' + esc(g.n) + '" aria-label="Nombre" style="flex:2"><input data-g="obj" data-i="' + i + '" inputmode="decimal" value="' + g.obj + '" aria-label="Importe" style="max-width:130px"><input data-g="ano" data-i="' + i + '" inputmode="numeric" value="' + g.ano + '" aria-label="Año" style="max-width:90px"><button class="btn ghost" data-gd="' + i + '" type="button" aria-label="Quitar">x</button></div>' +
          '<div class="prg" style="margin:6px 0"><div class="pt"><span>Hoy ' + eur(T) + " de " + eur(g.obj) + "</span><em>" + pc(pr, 0) + '</em></div><div class="t"><span style="width:' + pr.toFixed(1) + '%;background:#2a5ca8"></span></div></div>' +
          '<div class="grid3"><div><small class="muted">Plan A llega en</small><br><b>' + fecha(a) + "</b> " + badge(okA ? "b-gn" : "b-am", okA ? "A tiempo" : "Tarde") + "</div><div><small class=\"muted\">Plan B llega en</small><br><b>" + fecha(b) + "</b> " + badge(okB ? "b-gn" : "b-am", okB ? "A tiempo" : "Tarde") + "</div><div><small class=\"muted\">Para llegar en " + g.ano + " con el plan A</small><br><b>" + (ex > 0 ? "+" + eur(Math.ceil(ex / 10) * 10) + " al mes en renta variable" : "No hace falta aportar más") + "</b></div></div></div>";
      }).join("") || '<p class="muted">Añade una meta para ver cuándo llegas.</p>';
      var m = metrics(), ac = [];
      ac.push("Mantener las aportaciones automáticas: son lo que más pesa en el resultado a largo plazo.");
      if (m.rvInv < 50) ac.push("Elegir un peso objetivo de renta variable y ir acercándote con las aportaciones nuevas.");
      if (m.gas && m.K.ef > 6 * m.gas) ac.push("Darle destino al efectivo que supera seis meses de gasto.");
      ac.push("Simplificar la renta variable en pocas líneas (hoy " + m.rvN + ") cuando haya un motivo fiscal o de costes razonable.");
      ac.push("Actualizar esta página cuando cambie la cartera: las cifras de esta pestaña salen del informe del portal del " + FECHA + ".");
      document.getElementById("gm-b").innerHTML = '<ol class="ins">' + ac.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>";
      var pts = [5, 10, 15, 20, 25, 30]; document.getElementById("gp-b").innerHTML = table(["Plazo", "Patrimonio", "Aportado", "Generado"], pts.map(function (a) { var s = simP(P, a, 0, false), e = s[s.length - 1], t0 = tt(s[0]); return ["En " + a + " años", "<b>" + eur(tt(e)) + "</b>", eur(e.ap), eur(tt(e) - t0 - e.ap)]; }));
    }
    document.getElementById("gl").addEventListener("change", function (e) { var el = e.target, i = el.getAttribute("data-i"), f = el.getAttribute("data-g"); if (i == null) return; if (f === "n") G[i].n = el.value; else G[i][f] = parseFloat(String(el.value).replace(",", ".")) || 0; save("plan_dgoals", G); draw(); });
    document.getElementById("gl").addEventListener("click", function (e) { var d = e.target.getAttribute && e.target.getAttribute("data-gd"); if (d != null) { G.splice(d, 1); save("plan_dgoals", G); draw(); } });
    document.getElementById("ga").addEventListener("click", function () { G.push({ n: "Nueva meta", obj: 100000, ano: hoy.getFullYear() + 5 }); save("plan_dgoals", G); draw(); });
    draw();
  }

  /* ------------------------------------------------------------------ página */
  var TABS = [["dashboard", "Dashboard"], ["informe", "Informe y análisis"], ["proyeccion", "Proyección y potencial"], ["futuro", "Planes de futuro"]];
  function page(app, sub) {
    var key = TABS.some(function (x) { return x[0] === sub; }) ? sub : "dashboard";
    app.innerHTML = head("Patrimonio", "Mi patrimonio real", "Tus tres cuentas de Renta 4 en un solo sitio, con datos del informe del portal del " + FECHA + ". Valores de mercado, sin contar nada fuera de Renta 4.") +
      '<div class="mtabs" role="tablist">' + TABS.map(function (x) { return '<a role="tab" href="#/patrimonio/' + x[0] + '" class="' + (x[0] === key ? "on" : "") + '" aria-selected="' + (x[0] === key) + '">' + x[1] + "</a>"; }).join("") + "</div>" +
      '<div class="rowx" style="margin:0 0 12px;justify-content:flex-end" id="ptog">' + tipoCr() + '</div><div id="ptab"></div>' +
      '<p class="foot">Datos copiados del portal de Renta 4 (informe completo, tres cuentas). La cuenta MARINA es de otra persona y tú eres autorizado. Los datos no se actualizan solos. Cálculos orientativos con supuestos editables; no es asesoramiento personalizado.</p>';
    var h = document.getElementById("ptab");
    function go() { CH.tipOn(); ({ dashboard: dash, informe: informe, proyeccion: proy, futuro: futuro })[key](h); }
    document.getElementById("ptog").addEventListener("click", function (e) { var c = e.target.getAttribute && e.target.getAttribute("data-cr"); if (!c) return; var s = sty(); s.cr = c; save("plan_dash", s); document.getElementById("ptog").innerHTML = tipoCr(); go(); });
    go();
  }
  return { page: page };
};
