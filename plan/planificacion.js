/* Planificación de la vivienda y proyección de cartera (portado del artefacto "Finanzas · Planificación").
   Vivienda: flujo de pagos, hipoteca split, impacto en finanzas. Cartera: proyección y reparto en fondos iShares. */
window.PlanPlanificacion = function (U) {
  "use strict";
  var esc = U.esc, store = U.store, save = U.save, sum = U.sum, CH = U.charts;

  var INGR = 7340, ACT_VIV = 3193, ACT_AHO = 2300, ACT_INV = 2000, ACT_EMERG = 300;
  var MN = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
  function fmt(n) { var r = Math.round(Math.abs(n)); return (n < 0 && r ? "-" : "") + String(r).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €"; }
  function fmtP(n) { return n.toFixed(1).replace(".", ",") + " %"; }
  function qH(c, t, a) { if (c <= 0) return 0; if (t === 0) return c / (a * 12); var r = t / 100 / 12, n = a * 12; return c * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1); }
  function $(root, id) { return root.querySelector("#" + id); }
  function set(root, id, v) { var e = $(root, id); if (e) e.textContent = v; }
  function html(root, id, v) { var e = $(root, id); if (e) e.innerHTML = v; }
  function rng(id, label, min, max, step, val, out) { return '<div class="cr"><label class="cl" for="' + id + '">' + label + '</label><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"><span class="cv" id="' + out + '"></span></div>'; }
  function tabsHtml(base, items, active) { return '<div class="mtabs" role="tablist">' + items.map(function (i) { return '<a role="tab" href="#/' + base + "/" + i[0] + '" class="' + (i[0] === active ? "on" : "") + '" aria-selected="' + (i[0] === active) + '">' + i[1] + "</a>"; }).join("") + "</div>"; }
  function row(l, v, cls) { return '<div class="row"><span class="rl">' + l + '</span><span class="' + (cls || "rv") + '">' + v + "</span></div>"; }
  function badge(c, t) { return '<span class="badge ' + c + '">' + t + "</span>"; }
  function pctCol(p, hi, mid) { return p > hi ? "var(--rd)" : p > mid ? "var(--am)" : "var(--gnd)"; }

  // ---------- estado (se guarda solo en este navegador) ----------
  var S0 = store("plan_split", {});
  var ST = { capA: S0.capA != null ? S0.capA : 100000, plazoA: S0.plazoA || 5, capB: S0.capB != null ? S0.capB : 150000, plazoB: S0.plazoB || 25, tae: S0.tae || 3 };
  function cuotaA() { return ST.capA === 0 ? 0 : Math.ceil(ST.capA / (ST.plazoA * 12)); }
  function persistST() { save("plan_split", ST); }
  var CATS = [
    { id: "rest", icon: "🍽", name: "Restaurantes", real: 327, color: "#D85A30" },
    { id: "viaj", icon: "✈", name: "Viajes", real: 652, color: "#185FA5" },
    { id: "supe", icon: "🛒", name: "Supermercado", real: 236, color: "#1D9E75" },
    { id: "gaso", icon: "⛽", name: "Gasolina", real: 154, color: "#888780" },
    { id: "salu", icon: "🏥", name: "Salud y farmacia", real: 202, color: "#E24B4A" },
    { id: "ropa", icon: "👕", name: "Ropa y cuidado", real: 129, color: "#D4537E" },
    { id: "spor", icon: "🏋", name: "Gimnasio, yoga y deporte", real: 190, color: "#3B6D11" },
    { id: "susc", icon: "📱", name: "Suscripciones", real: 79, color: "#534AB7" },
    { id: "util", icon: "💡", name: "Suministros", real: 67, color: "#BA7517" },
    { id: "otro", icon: "📦", name: "Otros e imprevistos", real: 64, color: "#5F5E5A" }
  ];
  var BUD = store("plan_budget", {});
  CATS.forEach(function (c) { if (BUD[c.id] == null) BUD[c.id] = c.real; });
  var PR = (function () { var p = store("plan_proy", {}); return { aport: p.aport || 3200, rent: p.rent || 7, anos: p.anos || 20, ini: p.ini || 0 }; })();
  var FUNDS = [
    { id: "iwda", name: "iShares Core MSCI World UCITS ETF", ticker: "IWDA", isin: "IE00B4L5Y983", ter: 0.20, rent: 11.5, region: "Mundial desarrollado", color: "#185FA5" },
    { id: "cspx", name: "iShares Core S&P 500 UCITS ETF", ticker: "CSPX", isin: "IE00B5BMR087", ter: 0.07, rent: 13.2, region: "EE. UU. S&P 500", color: "#D85A30" },
    { id: "iema", name: "iShares Core MSCI EM IMI UCITS ETF", ticker: "IEMA", isin: "IE00BKM4GZ66", ter: 0.18, rent: 7.8, region: "Emergentes", color: "#1D9E75" },
    { id: "iqqq", name: "iShares Nasdaq 100 UCITS ETF", ticker: "CNDX", isin: "IE00B53SZB19", ter: 0.33, rent: 16.4, region: "EE. UU. tecnología", color: "#534AB7" },
    { id: "ieur", name: "iShares Core MSCI Europe UCITS ETF", ticker: "IMEU", isin: "IE00B4K48X80", ter: 0.12, rent: 8.3, region: "Europa", color: "#BA7517" },
    { id: "ijpa", name: "iShares Core MSCI Japan IMI UCITS ETF", ticker: "IJPA", isin: "IE00B4L5YX21", ter: 0.15, rent: 7.1, region: "Japón", color: "#D4537E" },
    { id: "iusv", name: "iShares S&P 500 Value UCITS ETF", ticker: "IUVL", isin: "IE00B4JNQZ49", ter: 0.20, rent: 10.8, region: "EE. UU. value", color: "#3B6D11" },
    { id: "iqqh", name: "iShares Edge MSCI World Momentum Factor UCITS ETF", ticker: "IWMO", isin: "IE00BP3QZ825", ter: 0.25, rent: 13.8, region: "Mundial momentum", color: "#8a9a00" },
    { id: "iwfq", name: "iShares MSCI World Quality Factor UCITS ETF", ticker: "IWFQ", isin: "IE00BD45HR39", ter: 0.30, rent: 12.1, region: "Mundial quality", color: "#0C447C" }
  ];
  var FP = store("plan_funds", {});
  FUNDS.forEach(function (f) { if (FP[f.id] == null) FP[f.id] = 0; });

  // =====================================================================
  //  VIVIENDA
  // =====================================================================
  function vivienda(host, sub, legacy) {
    CH.tipOn();
    var key = ["flujo", "split", "finanzas", "simulador"].indexOf(sub) >= 0 ? sub : "flujo";
    host.innerHTML = '<div class="hdr2"><div><div class="hdr2t">Torres Dúo Bulevar · Burgos</div><div class="hdr2s">Piso 17G · Garaje 218 · Trastero 232 · Entrega ~2027</div></div><div class="hdr2st"><div><small>Precio total</small><b>374.000 €</b></div><div><small>Financiación</small><b>250.000 €</b></div><div><small>Ingresos hogar</small><b>7.340 €/mes</b></div></div></div>' +
      tabsHtml("vivienda", [["flujo", "Flujo de pagos"], ["split", "Hipoteca split"], ["finanzas", "Impacto en finanzas"], ["simulador", "Simulador de hipoteca"]], key) + '<div id="ptab"></div>';
    var t = host.querySelector("#ptab");
    if (key === "flujo") tabFlujo(t); else if (key === "split") tabSplit(t); else if (key === "finanzas") tabFinanzas(t); else legacy(t);
  }

  // ---------- flujo de pagos ----------
  function tabFlujo(t) {
    function tl(fecha, color, titulo, bdg, texto, last) {
      return '<div class="tl"' + (last ? ' style="margin-bottom:0"' : "") + '><div class="tld">' + fecha + '</div><div><div class="tldot" style="background:' + color + '"></div>' + (last ? "" : '<div class="tlline"></div>') + '</div><div><div class="tlt">' + titulo + " " + bdg + '</div><div class="tlx">' + texto + "</div></div></div>";
    }
    t.innerHTML = '<p class="sec2">Situación actual de pagos de vivienda</p><div class="kpis">' +
      '<div class="kpi"><small>Alquiler mensual</small><b class="neg">791 €</b></div><div class="kpi"><small>Mensualidades obra</small><b class="neg">2.337 €</b></div><div class="kpi"><small>Garaje</small><b class="neg">65 €</b></div><div class="kpi"><small>Total vivienda al mes</small><b class="neg">3.193 €</b><em class="ks">43,5 % de los ingresos</em></div></div>' +
      '<p class="sec2">Calendario de pagos hasta la escritura</p><div class="card">' +
      tl("Nov 2025", "#185FA5", "Reserva + 10 % firma de contrato", badge("b-bl", "Pagado"), "5.500 € + 37.400 € = 42.900 € · 21.450 € por persona") +
      tl("Nov 25 → Oct 27", "#BA7517", "15 % en 24 mensualidades", badge("b-am", "En curso"), "2.337 €/mes · Total 56.100 € · 1.168 € por persona al mes") +
      tl("~2027", "#888", "IVA 75 % + gastos de escritura", badge("b-gr", "Pendiente"), "27.854 € · IVA 25.500 € + gastos 2.354 €") +
      tl("~2027 → 2057", "#1D9E75", "Financiación 250.000 € split", badge("b-tl", "Pendiente"), "100k a tipo 0 % + 150k de hipoteca bancaria · Año 1", true) +
      '</div><p class="sec2" id="fl-title"></p><div class="grid2"><div class="card"><h3>Desglose</h3><div id="fl-des"></div></div><div class="card"><h3>Distribución</h3><div id="fl-dis"></div></div></div>';
    renderFlujo(t);
  }
  function renderFlujo(t) {
    var capB = ST.capB, plazoB = ST.plazoB, tae = ST.tae, intB = qH(capB, tae, plazoB) * plazoB * 12 - capB, gastos = 40879, capT = ST.capA + capB, total = 374000 + gastos + intB;
    var pCap = Math.round(capT / total * 100), pIG = Math.round((intB + gastos) / total * 100), cuota = cuotaA() + qH(capB, tae, plazoB), ratio = cuota / INGR * 100;
    set(t, "fl-title", "Coste total de la operación (TAE " + String(tae).replace(".", ",") + " % · " + plazoB + " años · " + String(capB).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €)");
    html(t, "fl-des", row("Precio de la vivienda + IVA", "374.000 €") + row("Gastos de escritura e hipoteca", "~40.879 €") + row("Intereses hipoteca " + (capB / 1000).toFixed(0) + "k / " + plazoB + " años TAE " + String(tae).replace(".", ",") + " %", "~" + fmt(intB), "rv-r") +
      '<div class="row" style="padding-top:6px"><span class="rl"><b>Total estimado</b></span><span style="font-size:17px;font-weight:700;color:var(--azul)">~' + fmt(total) + '</span></div>' +
      '<div class="row"><span class="rl"><b>Cuota total / ingreso mensual</b></span><span><b style="color:' + pctCol(ratio, 40, 30) + '">' + fmtP(ratio) + '</b> <span class="muted small">' + fmt(cuota) + " / 7.340 €</span></span></div>");
    function bar(l, v, p, c) { return '<div style="margin-bottom:11px"><div class="bl"><span>' + l + "</span><span>" + v + '</span></div><div class="bb"><div class="b" style="width:' + p + "%;background:" + c + '"></div></div></div>'; }
    html(t, "fl-dis", bar("Entrada + pagos previos (33 %)", "126.854 €", 33, "#185FA5") + bar("Capital split (" + pCap + " %)", fmt(capT), Math.min(pCap, 90), "#1D9E75") + bar("Intereses + gastos (" + pIG + " %)", "~" + fmt(intB + gastos), Math.min(pIG, 90), "#A32D2D"));
  }

  // ---------- hipoteca split ----------
  var ESC_PLAZO = 20;
  function tabSplit(t) {
    t.innerHTML = '<div class="ib"><b>Estructura:</b> ambos tramos activos desde el año 1. Tramo A: préstamo familiar a tipo 0 % con cuota libre. Tramo B: hipoteca bancaria.</div>' +
      '<p class="sec2">Tramo A · préstamo familiar (tipo 0 %)</p><div class="blk"><div class="blkt">' + badge("b-tl", "Sin intereses") + " Devolución a la familia</div>" +
      rng("sp-capA", "Capital tramo A", 0, 200000, 5000, ST.capA, "sp-capA-o") + rng("sp-plazoA", "Plazo de devolución", 1, 10, 1, ST.plazoA, "sp-plazoA-o") +
      '<div class="mini"><div><small>Cuota mensual</small><b id="sp-qA">-</b></div><div><small>Fin de la devolución</small><b id="sp-fA">-</b></div></div></div>' +
      '<p class="sec2">Tramo B · hipoteca bancaria</p><div class="blk"><div class="blkt">' + badge("b-bl", "Con intereses") + " Desde el año 1</div>" +
      rng("sp-capB", "Capital tramo B", 20000, 250000, 5000, ST.capB, "sp-capB-o") + rng("sp-plazoB", "Plazo hipoteca", 10, 35, 1, ST.plazoB, "sp-plazoB-o") + rng("sp-tae", "TAE hipoteca", 1, 7, 0.1, ST.tae, "sp-tae-o") + "</div>" +
      '<div class="grid2" style="margin-top:14px"><div class="card card-ok" id="sp-esc"></div><div class="card" id="sp-cos"></div></div>' +
      '<p class="sec2">Comparativa de escenarios · split familiar frente a hipoteca bancaria</p><p class="muted small" style="margin:0 0 10px">Cuota total mensual (devolución familiar + hipoteca bancaria) para cada combinación. La cuota familiar usa el plazo de devolución de arriba. Pulsa una celda para aplicar ese escenario.</p>' +
      '<div class="seg" id="sp-plz" style="margin-bottom:10px"><button type="button" data-p="20">20 años</button><button type="button" data-p="25">25 años</button><button type="button" data-p="30">30 años</button></div>' +
      '<div class="table-wrap"><table id="esc-table" class="esc"></table></div><div class="escdet" id="esc-detail"></div>';
    t.addEventListener("input", function (e) {
      if (!/^sp-/.test(e.target.id)) return;
      ST.capA = +$(t, "sp-capA").value; ST.plazoA = +$(t, "sp-plazoA").value; ST.capB = +$(t, "sp-capB").value; ST.plazoB = +$(t, "sp-plazoB").value; ST.tae = +$(t, "sp-tae").value; persistST(); renderSplit(t);
    });
    t.addEventListener("click", function (e) {
      var p = e.target.closest("#sp-plz button"); if (p) { ESC_PLAZO = +p.getAttribute("data-p"); renderSplit(t); return; }
      var c = e.target.closest("[data-ca]"); if (c) { ST.capA = +c.getAttribute("data-ca"); ST.tae = +c.getAttribute("data-t"); $(t, "sp-capA").value = ST.capA; $(t, "sp-tae").value = ST.tae; persistST(); renderSplit(t); }
    });
    renderSplit(t);
  }
  function renderSplit(t) {
    var capA = ST.capA, qa = cuotaA(), capB = ST.capB, plazoB = ST.plazoB, tae = ST.tae, taeS = tae.toFixed(1).replace(".", ",");
    set(t, "sp-capA-o", fmt(capA)); set(t, "sp-plazoA-o", ST.plazoA + " años"); set(t, "sp-capB-o", fmt(capB)); set(t, "sp-plazoB-o", plazoB + " años"); set(t, "sp-tae-o", taeS + " %");
    set(t, "sp-qA", capA === 0 ? "Sin tramo A" : String(Math.round(qa)).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €/mes");
    var fd = new Date(2027, 0, 1); fd.setMonth(fd.getMonth() + ST.plazoA * 12); set(t, "sp-fA", capA === 0 ? "-" : MN[fd.getMonth()] + " " + fd.getFullYear());
    var q = qH(capB, tae, plazoB), tot = qa + q, int = q * plazoB * 12 - capB, col = tae <= 3 ? "#185FA5" : tae <= 4 ? "#BA7517" : "#A32D2D", bd = tae <= 3.05 ? "b-bl" : tae <= 4.05 ? "b-am" : "b-rd", pv = tot / INGR * 100;
    html(t, "sp-esc", '<h3>' + badge(bd, "TAE " + taeS + " % · " + plazoB + " años") + "</h3>" + row("Tramo A (familiar)", capA === 0 ? "0 €" : fmt(qa)) + row("Hipoteca bancaria", fmt(q), "rv-r") + '<div class="row" style="padding-top:6px"><span class="rl"><b>Cuota total mensual</b></span><span style="font-size:19px;font-weight:700;color:' + col + '">' + fmt(tot) + "</span></div>" + '<div class="row"><span class="rl">% sobre ingresos</span><b style="color:' + pctCol(pv, 40, 30) + '">' + fmtP(pv) + "</b></div>");
    html(t, "sp-cos", "<h3>Coste financiero total</h3>" + row("Capital tramo A", fmt(capA)) + row("Capital hipoteca (B)", fmt(capB)) + row("Intereses hipoteca (" + plazoB + " años, TAE " + taeS + " %)", fmt(int), "rv-r") + '<div class="row" style="padding-top:6px"><span class="rl"><b>Total pagado</b></span><span style="font-size:19px;font-weight:700;color:' + col + '">' + fmt(capA + capB + int) + "</span></div>" + row("Coste extra sobre el capital", fmt(int) + " (" + fmtP(int / (capA + capB) * 100) + ")", "rv-r"));
    // escenarios
    var TAES = [2.5, 3, 3.5, 4, 4.5, 5], CAPS = [0, 50000, 75000, 100000, 125000, 150000, 175000, 200000], TOTAL = 250000, plazo = ESC_PLAZO, tabAct = Math.round(tae * 10) / 10, h = "";
    Array.prototype.forEach.call(t.querySelectorAll("#sp-plz button"), function (b) { var on = +b.getAttribute("data-p") === plazo; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    h += "<thead><tr><th>Tramo A (0 %)</th>" + TAES.map(function (x) { return '<th class="num" style="color:' + (x <= 3 ? "#59B0FF" : x <= 4 ? "#FAC775" : "#ff8f8f") + '">TAE ' + String(x).replace(".", ",") + " %</th>"; }).join("") + "</tr></thead><tbody>";
    CAPS.forEach(function (ca) {
      var cb = Math.max(0, TOTAL - ca), qA = ca === 0 ? 0 : Math.ceil(ca / (ST.plazoA * 12)), rowAct = ca === capA;
      h += '<tr class="' + (rowAct ? "ract" : "") + '"><td><b>' + (ca === 0 ? "Sin tramo A" : ca / 1000 + "k familia + " + cb / 1000 + "k banco") + "</b></td>";
      TAES.forEach(function (x) {
        var on = rowAct && Math.abs(x - tabAct) < 0.01, qB = cb === 0 ? 0 : qH(cb, x, plazo), tt = qA + qB, p = tt / INGR * 100, it = cb === 0 ? 0 : qB * plazo * 12 - cb;
        h += '<td class="num cell' + (on ? " on" : "") + '" data-ca="' + ca + '" data-t="' + x + '" tabindex="0" title="Cuota ' + fmt(tt) + " (" + fmtP(p) + " de los ingresos) · Intereses B: " + fmt(it) + '"><b style="color:' + (on ? "#fff" : pctCol(p, 40, 33)) + '">' + fmt(tt) + '</b><br><small>' + p.toFixed(1).replace(".", ",") + " %</small></td>";
      });
      h += "</tr>";
    });
    $(t, "esc-table").innerHTML = h + "</tbody>";
    var cb2 = Math.max(0, TOTAL - capA), qA2 = capA === 0 ? 0 : Math.ceil(capA / (ST.plazoA * 12)), det = "";
    TAES.forEach(function (x) {
      var qB = cb2 === 0 ? 0 : qH(cb2, x, plazo), tt = qA2 + qB, p = tt / INGR * 100, it = cb2 === 0 ? 0 : qB * plazo * 12 - cb2, on = Math.abs(x - tabAct) < 0.01, lib = ACT_VIV - tt;
      det += '<div class="card' + (on ? " card-ok" : "") + '" data-ca="' + capA + '" data-t="' + x + '" style="cursor:pointer"><h3>' + badge(x <= 3.05 ? "b-bl" : x <= 4.05 ? "b-am" : "b-rd", "TAE " + String(x).replace(".", ",") + " % · " + plazo + " años") + (on ? ' <small class="pos">✓ activo</small>' : "") + "</h3>" +
        row("Cuota tramo A", capA === 0 ? "0 €" : fmt(qA2)) + row("Cuota hipoteca B", fmt(qB), "rv-r") + '<div class="row" style="padding-top:5px"><span class="rl"><b>Cuota total</b></span><span style="font-size:16px;font-weight:700;color:' + (x <= 3 ? "#185FA5" : x <= 4 ? "#BA7517" : "#A32D2D") + '">' + fmt(tt) + "</span></div>" +
        '<div class="row"><span class="rl">% ingresos</span><b style="color:' + pctCol(p, 40, 33) + '">' + p.toFixed(1).replace(".", ",") + " %</b></div>" + row("Intereses totales B", fmt(it), "rv-r") + row("Total pagado", fmt(capA + cb2 + it)) + '<div class="row"><span class="rl">Dinero liberado</span><b class="' + (lib > 0 ? "pos" : "neg") + '">' + fmt(lib) + "</b></div></div>";
    });
    html(t, "esc-detail", det);
  }

  // ---------- impacto en finanzas ----------
  function tabFinanzas(t) {
    t.innerHTML = '<p class="sec2">Ingresos reales del hogar (promedio ene a may 2026)</p><div class="card"><div class="pr"><div class="av" style="background:#E1F5EE;color:#085041">Σ</div><div><b>Sueldos netos</b></div><div class="prv" style="color:var(--azul)">7.000 €</div></div><div class="pr"><div class="av" style="background:#f1efe8;color:#5f5e5a">+</div><div><b>Variable</b></div><div class="prv" style="color:var(--mut)">~340 €</div></div><div class="pr" style="border-bottom:0"><div class="av" style="background:#E6F1FB;color:#0C447C">Σ</div><div><b>Total</b></div><div class="prv" style="color:#0C447C;font-size:20px">7.340 €</div></div></div>' +
      '<p class="sec2">Vivienda · antes y después <span class="syn">sincronizado con la hipoteca split</span></p><div class="tae-row"><span class="muted small"><b>Escenario TAE:</b></span><div class="seg" id="fn-tae"><button type="button" data-t="3">TAE 3 %</button><button type="button" data-t="4">TAE 4 %</button><button type="button" data-t="5">TAE 5 %</button></div></div>' +
      '<div class="grid3"><div class="card"><h3>' + badge("b-rd", "Situación actual") + "</h3>" + row("Alquiler", "791 €", "rv-r") + row("Mensualidades obra", "2.337 €", "rv-r") + row("Garaje", "65 €", "rv-r") + '<div class="row" style="padding-top:5px"><span class="rl"><b>Total vivienda</b></span><span style="font-size:16px;font-weight:700;color:var(--rd)">3.193 €</span></div>' + row("% ingresos", "43,5 %", "rv-r") + row("Inversión en cartera", "2.000 €") + row("Fondo de emergencia", "300 €") + row("Total ahorro e inversión", "<b>2.300 €</b>") + '</div><div class="card card-ok" id="fn-post"></div><div class="card" style="border:1.5px solid var(--gn)" id="fn-f2"></div></div>' +
      '<p class="sec2">Gastos reales ene a may 2026 y presupuesto futuro <span class="syn">datos del Excel</span></p><div class="bhead"><span class="muted small">Mueve los controles para repartir el dinero liberado entre gastos e inversión.</span><span><button class="btn ghost sm" id="fn-reset" type="button">Valores reales</button> <button class="btn ghost sm" id="fn-bump" type="button" style="border-color:var(--am);color:var(--am)">+15 % todos</button></span></div>' +
      '<div class="card" style="margin-bottom:10px"><div class="brow bh"><div></div><div>Categoría</div><div>Presupuesto</div><div class="r">Real al mes</div><div class="r">Futuro</div><div class="r">Δ</div></div><div id="cat-rows"></div></div>' +
      '<div class="darkp"><div><small>Dinero liberado</small><b id="lib-total" style="color:#9FE1CB">-</b><em>frente a la situación actual</em></div><div><small>Inversión y ahorro actual</small><b style="color:#9FE1CB">2.300 €</b><em>2.000 € cartera + 300 € emergencia</em></div><div><small>Ya asignado a gastos</small><b id="asig-gastos" style="color:#FAC775">-</b><em>del dinero liberado</em></div><div><small>Inversión futura mensual</small><b id="inv-result" style="color:#9FE1CB">-</b><em>cartera + emergencia</em></div><div><small>Tasa de ahorro</small><b id="tasa-result" style="color:#9FE1CB">-</b><em>sobre ingresos del hogar</em></div><div><small>% liberado a gastos</small><b id="pct-gastos" style="color:#FAC775">-</b><em>ampliar categorías</em></div><div><small>% liberado a inversión</small><b id="pct-inv" style="color:#9FE1CB">-</b><em>aumentar cartera</em></div></div>' +
      '<p class="sec2">Tu plan de inversión</p><div id="plan-result"></div>';
    function lib() { return Math.max(0, ACT_VIV - qH(ST.capB, ST.tae, ST.plazoB) - cuotaA()); }
    function rows() {
      html(t, "cat-rows", CATS.map(function (c) {
        var v = BUD[c.id], d = v - c.real;
        return '<div class="brow"><div class="bic" style="background:' + c.color + '22">' + c.icon + '</div><div><b>' + esc(c.name) + '</b></div><input type="range" min="0" max="' + Math.max(c.real * 2, 500) + '" step="10" value="' + v + '" data-c="' + c.id + '" aria-label="' + esc(c.name) + '"><div class="r muted small">' + fmt(c.real) + '</div><div class="r" id="bn-' + c.id + '" style="font-weight:700;color:' + c.color + '">' + fmt(v) + '</div><div class="r" id="bd-' + c.id + '" style="font-weight:600;color:' + (d > 20 ? "var(--rd)" : d < -10 ? "var(--gnd)" : "var(--mut)") + '">' + (d >= 0 ? "+" : "") + Math.round(d) + "€</div></div>";
      }).join(""));
    }
    function cards() {
      var capA = ST.capA, qa = cuotaA(), cH = qH(ST.capB, ST.tae, ST.plazoB), cT = qa + cH, libr = ACT_VIV - cT, pv = cT / INGR * 100, mA = (capA === 0 || qa === 0) ? 0 : Math.ceil(capA / qa), aA = mA === 0 ? "-" : (mA / 12).toFixed(1).replace(".", ",");
      var bd = { 3: "b-bl", 4: "b-am", 5: "b-rd" }[ST.tae] || "b-bl", tp = (ACT_AHO + Math.max(0, libr)) / INGR * 100, taeS = String(ST.tae).replace(".", ",");
      html(t, "fn-post", "<h3>" + badge(bd, "TAE " + taeS + " % · " + ST.plazoB + " años") + ' <small class="muted">sliders de la hipoteca split</small></h3>' + row("Alquiler + obra", "0 €", "rv-g") + row("Tramo A familiar", capA === 0 ? "0 €" : fmt(qa), "rv-r") + row("Hipoteca TAE " + taeS + " % (" + ST.plazoB + " años)", fmt(cH), "rv-r") +
        '<div class="row" style="padding-top:5px"><span class="rl"><b>Total vivienda</b></span><span style="font-size:16px;font-weight:700;color:' + (pv > 35 ? "var(--rd)" : "var(--gnd)") + '">' + fmt(cT) + "</span></div>" + row("% ingresos", fmtP(pv), pv > 35 ? "rv-r" : "rv-g") + row("Dinero liberado frente a hoy", (libr > 0 ? "+" : "") + fmt(libr) + "/mes", libr > 0 ? "rv-g" : "rv-r") + row("Tasa de ahorro potencial", "~" + fmtP(tp), "rv-g") +
        (mA > 0 ? '<p class="note">ℹ El tramo A termina en ' + aA + " años (" + mA + " meses)</p>" : ""));
      var l2 = ACT_VIV - cH, p2 = cH / INGR * 100, tp2 = (ACT_AHO + Math.max(0, l2)) / INGR * 100;
      html(t, "fn-f2", "<h3>" + badge("b-gn", "Fase 2 · solo hipoteca") + ' <small class="pos">' + (mA > 0 ? "tras " + aA + " años" : "desde el año 1") + "</small></h3>" + row("Alquiler + obra", "0 €", "rv-g") + row("Tramo A familiar", "0 € (cancelado)", "rv-g") + row("Hipoteca TAE " + taeS + " % (" + ST.plazoB + " años)", fmt(cH), "rv-r") +
        '<div class="row" style="padding-top:5px"><span class="rl"><b>Total vivienda</b></span><span style="font-size:16px;font-weight:700;color:' + (p2 > 25 ? "var(--azul)" : "var(--gnd)") + '">' + fmt(cH) + "</span></div>" + row("% ingresos", fmtP(p2), p2 > 25 ? "rv-b" : "rv-g") + row("Dinero liberado frente a hoy", "+" + fmt(l2) + "/mes", "rv-g") + row("Tasa de ahorro potencial", "~" + fmtP(tp2), "rv-g") + '<p class="note pos">↗ Liberación adicional frente a la fase 1: +' + fmt(qa) + "/mes</p>");
      Array.prototype.forEach.call(t.querySelectorAll("#fn-tae button"), function (b) { var on = +b.getAttribute("data-t") === Math.round(ST.tae); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    }
    function summary() {
      var L = lib(), tb = CATS.reduce(function (s, c) { return s + BUD[c.id]; }, 0), tr = CATS.reduce(function (s, c) { return s + c.real; }, 0), asig = Math.max(0, tb - tr), inv = Math.max(0, ACT_AHO + L - asig), pg = L > 0 ? Math.round(asig / L * 100) : 0;
      set(t, "lib-total", fmt(L) + "/mes"); set(t, "asig-gastos", fmt(asig)); set(t, "inv-result", fmt(inv) + "/mes"); set(t, "tasa-result", fmtP(inv / INGR * 100)); set(t, "pct-gastos", pg + " %"); set(t, "pct-inv", (L > 0 ? Math.max(0, 100 - pg) : 0) + " %");
      PR.aport = Math.min(5000, Math.max(500, Math.round(inv / 50) * 50)); save("plan_proy", PR);
      var pi = L > 0 ? (inv - ACT_AHO) / L * 100 : 0, tasa = inv / INGR * 100;
      html(t, "plan-result", '<div class="darkp" style="display:block"><div class="darkp" style="padding:0;background:none;margin:0 0 14px"><div><small>Extra a gastos frente a hoy</small><b style="color:#FAC775">+' + fmt(asig) + '</b></div><div><small>Inversión mensual</small><b style="color:#9FE1CB">' + fmt(inv) + '</b></div><div><small>Tasa de ahorro</small><b style="color:#9FE1CB">' + fmtP(tasa) + '</b></div><div><small>Del dinero liberado a inversión</small><b style="color:#9FE1CB">' + (L > 0 ? Math.round(Math.max(0, pi)) + " %" : "-") + '</b></div></div><a class="btn" style="background:#9FE1CB;color:#1a2a4a;border-color:#9FE1CB;display:inline-block;text-decoration:none" href="#/cartera/proyeccion">Usar ' + fmt(inv) + " en la proyección de cartera →</a></div>");
    }
    t.addEventListener("click", function (e) {
      var b = e.target.closest("#fn-tae button"); if (b) { ST.tae = +b.getAttribute("data-t"); persistST(); cards(); summary(); return; }
      if (e.target.id === "fn-reset") { CATS.forEach(function (c) { BUD[c.id] = c.real; }); save("plan_budget", BUD); rows(); summary(); }
      if (e.target.id === "fn-bump") { CATS.forEach(function (c) { BUD[c.id] = Math.round(c.real * 1.15 / 10) * 10; }); save("plan_budget", BUD); rows(); summary(); }
    });
    t.addEventListener("input", function (e) {
      var id = e.target.getAttribute && e.target.getAttribute("data-c"); if (!id) return;
      var c = CATS.filter(function (x) { return x.id === id; })[0], v = +e.target.value, d = v - c.real; BUD[id] = v; save("plan_budget", BUD);
      set(t, "bn-" + id, fmt(v)); var de = $(t, "bd-" + id); de.textContent = (d >= 0 ? "+" : "") + Math.round(d) + "€"; de.style.color = d > 20 ? "var(--rd)" : d < -10 ? "var(--gnd)" : "var(--mut)"; summary();
    });
    cards(); rows(); summary();
  }

  // =====================================================================
  //  CARTERA · PROYECCIÓN
  // =====================================================================
  function fE(n) { return n >= 1e6 ? (n / 1e6).toFixed(2).replace(".", ",") + " M€" : fmt(n); }
  function calcC(ap, r, a, ini) { var rm = r / 100 / 12, v = ini, d = [], m; for (m = 1; m <= a * 12; m++) { v = v * (1 + rm) + ap; if (m % 12 === 0) d.push(Math.round(v)); } return d; }

  function cartera(host, sub, legacy) {
    CH.tipOn();
    var key = sub === "proyeccion" ? "proyeccion" : "mi";
    host.innerHTML = tabsHtml("cartera", [["mi", "Mi cartera"], ["proyeccion", "Proyección y fondos"]], key) + '<div id="ptab"></div>';
    var t = host.querySelector("#ptab");
    if (key === "mi") legacy(t); else tabProyeccion(t);
  }
  function tabProyeccion(t) {
    t.innerHTML = "<h1>Proyección de la cartera</h1><p class=\"sub\">Cuánto podrías acumular con tu aportación mensual. Se guarda solo en este navegador. La aportación se sincroniza con el plan de inversión de Vivienda, Impacto en finanzas.</p>" +
      '<div class="card">' + rng("pr-aport", "Aportación al mes", 500, 5000, 50, PR.aport, "pr-aport-o") + rng("pr-rent", "Rentabilidad anual", 3, 12, 0.5, PR.rent, "pr-rent-o") + rng("pr-anos", "Horizonte", 5, 35, 1, PR.anos, "pr-anos-o") + rng("pr-ini", "Capital inicial", 0, 150000, 5000, PR.ini, "pr-ini-o") + "</div>" +
      '<p class="sec2">Resultado</p><div class="kpis"><div class="kpi"><small>Valor final de la cartera</small><b class="pos" id="vf">-</b><em class="ks" id="vf-s"></em></div><div class="kpi"><small>Total aportado</small><b id="ta">-</b></div><div class="kpi"><small>Interés compuesto</small><b style="color:var(--azul)" id="ti">-</b></div><div class="kpi"><small>Multiplicador</small><b class="pos" id="mx">-</b><em class="ks">€ final por € aportado</em></div></div>' +
      '<div class="card"><h2>Crecimiento patrimonial</h2><div id="ch-main"></div></div><p class="sec2">Hitos patrimoniales</p><div class="kpis" id="hitos"></div>' +
      '<div class="card"><h2>Comparativa de escenarios de aportación</h2><div id="ch-comp"></div></div><p class="sec2">Comparativa de rentabilidades</p><div class="grid3" id="comp-rent"></div>' +
      '<p class="sec2">Distribución en fondos indexados iShares UCITS</p><p class="muted small" style="margin:0 0 10px">Ajusta el porcentaje de cada fondo. El total debe sumar 100 %. Después puedes usar la rentabilidad ponderada en la proyección.</p>' +
      '<div class="card"><div class="frow fh"><div>Fondo iShares UCITS</div><div>Asignación</div><div class="r">Rent. hist.</div></div><div id="fund-rows"></div></div>' +
      '<div class="darkp"><div><small>Total asignado</small><b id="fund-total-pct">0 %</b></div><div><small>Rentabilidad media ponderada</small><b id="fund-rent-pond" style="color:#9FE1CB">-</b></div><div><small>TER medio ponderado</small><b id="fund-ter-pond" style="color:#FAC775">-</b></div><div><button class="btn" id="fund-apply" type="button" style="background:#9FE1CB;color:#1a2a4a;border-color:#9FE1CB">Usar rent. ponderada en la proyección ↑</button></div></div><p class="err" id="fund-msg"></p>' +
      '<p class="foot">Las rentabilidades históricas de los fondos son orientativas y proceden del artefacto original. Rentabilidades pasadas no garantizan resultados futuros. No es asesoramiento personalizado.</p>';
    html(t, "fund-rows", FUNDS.map(function (f) {
      return '<div class="frow"><div><b>' + esc(f.name) + '</b><div class="muted small">' + f.ticker + " · " + f.isin + " · TER " + String(f.ter).replace(".", ",") + " % · " + esc(f.region) + '</div></div><div class="fsl"><input type="range" min="0" max="100" step="5" value="' + FP[f.id] + '" data-f="' + f.id + '" aria-label="' + esc(f.ticker) + '"><span id="fp-' + f.id + '" style="color:' + f.color + '">' + FP[f.id] + ' %</span></div><div class="r" style="font-weight:600;color:' + (f.rent > 10 ? "var(--gnd)" : f.rent > 7 ? "var(--azul)" : "var(--mut)") + '">' + String(f.rent).replace(".", ",") + " %</div></div>";
    }).join(""));
    function legend(items) { return CH.legend(items); }
    function render() {
      var ap = PR.aport, r = PR.rent, a = PR.anos, ini = PR.ini;
      set(t, "pr-aport-o", fmt(ap)); set(t, "pr-rent-o", r.toFixed(1).replace(".", ",") + " %"); set(t, "pr-anos-o", a + " años"); set(t, "pr-ini-o", fmt(ini));
      var s = calcC(ap, r, a, ini), lb = s.map(function (_, i) { return "Año " + (i + 1); }), tA = s.map(function (_, i) { return ini + ap * 12 * (i + 1); }), vf = s[s.length - 1], ta = ini + ap * 12 * a, ti = vf - ta;
      set(t, "vf", fE(vf)); set(t, "vf-s", "aportados " + fE(ta)); set(t, "ta", fE(ta)); set(t, "ti", fE(ti)); set(t, "mx", (vf / Math.max(ta, 1)).toFixed(2).replace(".", ",") + " x");
      html(t, "hitos", [5, 10, 15, 20, 25, 30].filter(function (x) { return x <= a; }).concat(a).filter(function (v, i, arr) { return arr.indexOf(v) === i; }).sort(function (x, y) { return x - y; }).map(function (x) {
        var v = s[x - 1], apx = ini + ap * 12 * x; return '<div class="kpi"><small>Año ' + x + '</small><b style="color:var(--azul)">' + fE(v) + '</b><em class="ks">' + ((v - apx) / v * 100).toFixed(0) + " % interés</em></div>";
      }).join(""));
      html(t, "ch-main", CH.lines(lb, [{ n: "Capital aportado", c: "#85B7EB", v: tA, dash: true, nodots: true, w: 2 }, { n: "Valor de la cartera", c: "#185FA5", v: s, nodots: true }], { aria: "Crecimiento patrimonial" }) + legend([["Valor de la cartera", "#185FA5"], ["Capital aportado", "#85B7EB"]]));
      var ops = [1700, 2000, 2500, 3200, 4000], cols = ["#888780", "#85B7EB", "#5DCAA5", "#185FA5", "#27500A"];
      html(t, "ch-comp", CH.lines(lb, ops.map(function (op, i) { var on = op === Math.round(ap); return { n: fmt(op) + "/mes", c: cols[i], v: calcC(op, r, a, ini), nodots: true, dash: !on, w: on ? 3 : 1.8 }; }), { aria: "Comparativa por aportación" }) + legend(ops.map(function (op, i) { return [fmt(op) + "/mes", cols[i]]; })));
      html(t, "comp-rent", [{ r: 4, l: "4 % pesimista", b: "b-gr", c: "#888780" }, { r: 7, l: "7 % base", b: "b-bl", c: "#185FA5" }, { r: 10, l: "10 % optimista", b: "b-gn", c: "#27500A" }].map(function (x) {
        var sv = calcC(ap, x.r, a, ini), vv = sv[sv.length - 1], tv = ini + ap * 12 * a;
        return '<div class="card' + (x.r === 7 ? " card-ok" : "") + '"><h3>' + badge(x.b, x.l) + '</h3><div style="font-size:20px;font-weight:700;color:' + x.c + ';margin:5px 0">' + fE(vv) + '</div><div class="muted small">Multiplicador ' + (vv / Math.max(tv, 1)).toFixed(2).replace(".", ",") + "x</div></div>";
      }).join(""));
    }
    function fsum() {
      var tot = sum(FUNDS.map(function (f) { return FP[f.id]; }));
      var te = $(t, "fund-total-pct"); te.textContent = tot + " %"; te.style.color = tot === 100 ? "#9FE1CB" : tot > 100 ? "#ff8f8f" : "#FAC775";
      if (!tot) { set(t, "fund-rent-pond", "-"); set(t, "fund-ter-pond", "-"); return; }
      set(t, "fund-rent-pond", sum(FUNDS.map(function (f) { return f.rent * FP[f.id] / 100; })).toFixed(2).replace(".", ",") + " %");
      set(t, "fund-ter-pond", sum(FUNDS.map(function (f) { return f.ter * FP[f.id] / 100; })).toFixed(2).replace(".", ",") + " %");
    }
    t.addEventListener("input", function (e) {
      var id = e.target.id, f = e.target.getAttribute && e.target.getAttribute("data-f");
      if (f) { FP[f] = +e.target.value; save("plan_funds", FP); set(t, "fp-" + f, FP[f] + " %"); set(t, "fund-msg", ""); fsum(); return; }
      if (/^pr-/.test(id)) { PR.aport = +$(t, "pr-aport").value; PR.rent = +$(t, "pr-rent").value; PR.anos = +$(t, "pr-anos").value; PR.ini = +$(t, "pr-ini").value; save("plan_proy", PR); render(); }
    });
    $(t, "fund-apply").addEventListener("click", function () {
      var tot = sum(FUNDS.map(function (f) { return FP[f.id]; }));
      if (tot !== 100) { set(t, "fund-msg", "Asigna el 100 % entre los fondos para usar la rentabilidad ponderada (ahora suma " + tot + " %)."); return; }
      set(t, "fund-msg", ""); var rp = sum(FUNDS.map(function (f) { return f.rent * FP[f.id] / 100; }));
      PR.rent = Math.min(12, Math.max(3, Math.round(rp * 2) / 2)); save("plan_proy", PR); $(t, "pr-rent").value = PR.rent; render(); $(t, "pr-rent").scrollIntoView({ behavior: "smooth", block: "center" });
    });
    render(); fsum();
  }

  return { vivienda: vivienda, cartera: cartera };
};
