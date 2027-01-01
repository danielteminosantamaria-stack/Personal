/* Planificación de la vivienda y proyección de cartera (portado del artefacto "Finanzas · Planificación").
   Vivienda: flujo de pagos, hipoteca split, impacto en finanzas. Cartera: proyección y reparto en fondos iShares. */
window.PlanPlanificacion = function (U) {
  "use strict";
  var esc = U.esc, store = U.store, save = U.save, sum = U.sum, CH = U.charts;

  var INGR = 7340, ACT_VIV = 3193, ACT_AHO = 2300, ACT_INV = 2000, ACT_EMERG = 300, ACT_ALQ = 791, ACT_OBRA = 2337, ACT_GAR = 65, SUELDOS = 7000, BASEN = "ene a may";
  var Sx = U.S, Dx = U.D;
  var MN = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
  function fmt(n) { var r = Math.round(Math.abs(n)); return (n < 0 && r ? "-" : "") + String(r).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €"; }
  function fmtP(n) { return n.toFixed(1).replace(".", ",") + " %"; }
  /* tipo mensual equivalente a la TAE */
  function rTAE(t) { return Math.pow(1 + t / 100, 1 / 12) - 1; }
  function qH(c, t, a) { if (c <= 0) return 0; if (t === 0) return c / (a * 12); var r = rTAE(t), n = a * 12; return c * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1); }
  function $(root, id) { return root.querySelector("#" + id); }
  function set(root, id, v) { var e = $(root, id); if (e) e.textContent = v; }
  function html(root, id, v) { var e = $(root, id); if (e) e.innerHTML = v; }
  function rng(id, label, min, max, step, val, out) { return '<div class="cr"><label class="cl" for="' + id + '">' + label + '</label><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"><span class="cv" id="' + out + '"></span></div>'; }
  function tabsHtml(base, items, active) { return '<div class="mtabs" role="tablist">' + items.map(function (i) { return '<a role="tab" href="#/' + base + "/" + i[0] + '" class="' + (i[0] === active ? "on" : "") + '" aria-selected="' + (i[0] === active) + '">' + i[1] + "</a>"; }).join("") + "</div>"; }
  function row(l, v, cls) { return '<div class="row"><span class="rl">' + l + '</span><span class="' + (cls || "rv") + '">' + v + "</span></div>"; }
  function badge(c, t) { return '<span class="badge ' + c + '">' + t + "</span>"; }
  function pctCol(p, hi, mid) { return p > hi ? "var(--rd)" : p > mid ? "var(--am)" : "var(--gnd)"; }

  // ---------- estado (se guarda solo en este navegador) ----------
  var S0 = store("plan_split", {}), H0 = store("plan_hip27", null);
  if (H0 && H0.v === 1) S0 = { capA: H0.capA, plazoA: H0.plazoA, capB: H0.cap, plazoB: H0.plazo, tae: H0.tae };
  var ST = { capA: S0.capA != null ? S0.capA : 100000, plazoA: S0.plazoA || 5, capB: S0.capB != null ? S0.capB : 150000, plazoB: S0.plazoB || 25, tae: S0.tae || 3 };
  function cuotaA() { return ST.capA === 0 ? 0 : Math.ceil(ST.capA / (ST.plazoA * 12)); }
  function persistST() { save("plan_split", ST); var H = store("plan_hip27", null); if (H && H.v === 1) { H.capA = ST.capA; H.plazoA = ST.plazoA; H.cap = ST.capB; H.plazo = ST.plazoB; H.tae = ST.tae; save("plan_hip27", H); } }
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
  CATS.forEach(function (c) { c.r0 = c.real; });
  var MAPC = { rest: ["Restaurantes"], viaj: ["Viajes"], supe: ["Supermercado"], gaso: ["Gasolina"], salu: ["Farmacia", "Fisio", "Podólogo", "Otras salud"], ropa: ["Ropa", "Peluquería", "Cosmética"], spor: ["Gimnasio", "Yoga"], susc: ["Suscripciones"], util: ["Agua", "Luz", "Gas", "Internet", "Basuras y tasa municipal"], otro: ["Otras del hogar", "Hogar y mantenimiento", "Transporte público", "Impuesto de circulación", "ITV", "Cursos", "Libros", "Regalos y celebraciones", "Mantenimiento taller", "Láser", "Tatuajes"] };
  var BASE = "hoja";
  function hojaOk() { return !!(Sx && Sx.hasP); }
  function applyBase() {
    if (BASE === "hoja" && hojaOk()) {
      var c = Sx.cer, avg = function (a) { return sum(a.slice(0, c)) / c; }, pp = function (n) { var x = Sx.pp.filter(function (p) { return p.n === n; })[0]; return x ? avg(x.v) : 0; };
      INGR = Math.round(avg(Sx.ing)); SUELDOS = Math.round(avg(Sx.M.ingresos["Sueldos netos"] || [0]));
      ACT_ALQ = Math.round(pp("Alquiler")); ACT_OBRA = Math.round(pp("Mensualidades vivienda")); ACT_GAR = Math.round(pp("Garage")); ACT_VIV = ACT_ALQ + ACT_OBRA + ACT_GAR;
      var nm = Object.keys(Sx.M.ahorro); ACT_INV = Math.round(avg(Sx.M.ahorro[nm[nm.length - 1]]) / 10) * 10; ACT_EMERG = Math.round(avg(Sx.M.ahorro[nm[0]]) / 10) * 10; ACT_AHO = ACT_INV + ACT_EMERG;
      CATS.forEach(function (k) { k.real = Math.round(sum(MAPC[k.id].map(pp))); });
      BASEN = "ene a " + Sx.M.meses[c - 1].toLowerCase();
    } else {
      INGR = 7340; SUELDOS = 7000; ACT_ALQ = 791; ACT_OBRA = 2337; ACT_GAR = 65; ACT_VIV = 3193; ACT_INV = 2000; ACT_EMERG = 300; ACT_AHO = 2300; BASEN = "ene a may";
      CATS.forEach(function (k) { k.real = k.r0; });
    }
    var C = window.CARTERA;
    if (C) { var rv = 0, ef = 0; C.plan.forEach(function (x) { if (x.k === "ef") ef += x.v; else rv += x.v; }); ACT_INV = Math.round(rv); ACT_EMERG = Math.round(ef); ACT_AHO = ACT_INV + ACT_EMERG; }
  }
  applyBase();
  var BUD = store("plan_budget", {});
  CATS.forEach(function (c) { if (BUD[c.id] == null) BUD[c.id] = c.real; });
  // =====================================================================
  //  VIVIENDA
  // =====================================================================
  function vivienda(host, sub, legacy) {
    CH.tipOn();
    var key = ["flujo", "split", "finanzas"].indexOf(sub) >= 0 ? sub : "flujo";
    host.innerHTML = '<div class="hdr2"><div><div class="hdr2t">Torres Dúo Bulevar · Burgos</div><div class="hdr2s">Piso 17G · Garaje 218 · Trastero 232 · Entrega ' + esc(Dx && Dx.piso ? Dx.piso.entrega : "~2027") + '</div></div><div class="hdr2st"><div><small>Precio total</small><b>374.000 €</b></div><div><small>Financiación</small><b>250.000 €</b></div><div><small>Ingresos hogar</small><b>' + fmt(INGR) + '/mes</b></div></div></div>' +
      tabsHtml("vivienda", [["resumen", "Resumen"], ["simulador", "Simulador"], ["flujo", "Flujo de pagos"], ["split", "Hipoteca split"], ["finanzas", "Impacto en finanzas"]], key) + '<div id="ptab"></div>';
    var t = host.querySelector("#ptab");
    if (key === "flujo") tabFlujo(t); else if (key === "split") tabSplit(t); else tabFinanzas(t);
  }

  // ---------- flujo de pagos ----------
  function cuotasPag() {
    var now = new Date(), d = Math.max(0, Math.min(24, (now.getFullYear() - 2025) * 12 + now.getMonth() - 11 + 1));
    if (hojaOk()) { var x = Sx.pp.filter(function (p) { return p.n === "Mensualidades vivienda"; })[0], k, n = 1; if (x) { for (k = 0; k < Sx.cer; k++) if (x.v[k] > 0) n++; return Math.min(24, n); } }
    return d;
  }
  function tabFlujo(t) {
    function tl(fecha, color, titulo, bdg, texto, last) {
      return '<div class="tl"' + (last ? ' style="margin-bottom:0"' : "") + '><div class="tld">' + fecha + '</div><div><div class="tldot" style="background:' + color + '"></div>' + (last ? "" : '<div class="tlline"></div>') + '</div><div><div class="tlt">' + titulo + " " + bdg + '</div><div class="tlx">' + texto + "</div></div></div>";
    }
    var CU = 2337.5, pag = cuotasPag(), pend = 24 - pag, pagado = 37400 + pag * CU, falta = pend * CU + 280500 + 7454, ent = esc(Dx && Dx.piso ? Dx.piso.entrega : "~2027"), hasta = hojaOk() && Sx.M && Sx.M.nombres ? Sx.M.nombres[Sx.cer - 1] : "";
    t.innerHTML = '<div class="kpis">' + CH.kp("Pagado hasta hoy", fmt(pagado), "", "reserva, firma y " + pag + " cuotas") + CH.kp("Te falta por pagar", fmt(falta), "neg", pend + " cuotas, escritura y gastos") + CH.kp("Cuotas de obra", pag + " de 24", "", pend ? "quedan " + pend + " hasta noviembre de 2027" : "todas pagadas") + CH.kp("Pagas cada mes", fmt(ACT_VIV), "neg", fmtP(ACT_VIV / INGR * 100) + " de los ingresos") + "</div>" +
      '<div class="grid2"><div class="card"><h3>Lo que pagas cada mes</h3>' + row("Alquiler", fmt(ACT_ALQ)) + row("Cuota de obra", fmt(ACT_OBRA)) + row("Garaje", fmt(ACT_GAR)) + '<div class="row"><span class="rl"><b>Total vivienda</b></span><span style="font-size:17px;font-weight:700;color:var(--rd)">' + fmt(ACT_VIV) + "</span></div>" + row("Sobre tus ingresos", fmtP(ACT_VIV / INGR * 100), "rv-r") + "</div>" +
      '<div class="card"><h3>Cuotas de obra pagadas</h3><div id="fx-prog"></div></div></div>' +
      '<p class="sec2">Calendario de pagos' + (hasta ? " (datos de la hoja hasta " + esc(hasta) + ")" : "") + '</p><div class="card">' +
      tl("Nov 2025", "#185FA5", "Reserva + 10 % firma de contrato", badge("b-bl", "Pagado"), "5.500 € de reserva + 31.900 € a la firma = 37.400 € · 18.700 € por persona") +
      tl("Dic 25 → Nov 27", "#BA7517", "15 % en 24 cuotas", pend ? badge("b-am", "En curso: " + pag + " de 24") : badge("b-bl", "Pagado"), fmt(CU) + "/mes · Total " + fmt(CU * 24) + " · pagado " + fmt(pag * CU) + ", pendiente " + fmt(pend * CU)) +
      tl("2.º trim. 2027", "#888", "Fin de obra previsto", badge("b-gr", "Previsto"), "Según el contrato. Al avisarte, tienes 30 días para recibir las llaves y formalizar la hipoteca. Para recibirlas hay que tener pagado todo el precio, así que las cuotas que queden se adelantan junto a la escritura") +
      tl(ent, "#888", "Escritura y entrega de llaves", badge("b-gr", "Pendiente"), "280.500 € con IVA (255.000 € + 25.500 €) más gastos estimados de ~7.454 € (a tu cargo: escritura, registro, AJD e IVA; la plusvalía, la obra nueva y la división horizontal los paga la promotora). Plazo máximo de entrega según contrato: 1.er trimestre de 2028; no es condición esencial") +
      tl("Tras la escritura", "#1D9E75", "Financiación split", badge("b-tl", "Pendiente"), fmt(ST.capA) + " a tipo 0 % + " + fmt(ST.capB) + " de hipoteca bancaria a " + ST.plazoB + " años", true) + "</div>" +
      cardx("fx-cash", "Salidas de caja mensuales hasta la entrega", segx("v", [["mes", "Por mes"], ["acu", "Acumulado"], ["tabla", "Por año"]], "mes"), "Alquiler, cuotas de obra y garaje desde la reserva hasta la entrega. El alquiler se supone hasta el final del primer trimestre indicado como entrega.") +
      '<p class="sec2" id="fl-title"></p><div class="grid2"><div class="card"><h3>Desglose</h3><div id="fl-des"></div></div><div class="card"><h3>Distribución</h3><div id="fl-dis"></div></div></div>';
    renderFlujo(t);
    extraFlujo(t);
  }
  function renderFlujo(t) {
    var capB = ST.capB, plazoB = ST.plazoB, tae = ST.tae, intB = qH(capB, tae, plazoB) * plazoB * 12 - capB, gastos = 7454, capT = ST.capA + capB, total = 374000 + gastos + intB, efectivo = Math.max(0, 280500 + gastos - capT), prev = 93500;
    var pPrev = Math.round(prev / total * 100), pEf = Math.round(efectivo / total * 100), pCap = Math.round(capT / total * 100), pIG = Math.round((intB + gastos) / total * 100), cuota = cuotaA() + qH(capB, tae, plazoB), ratio = cuota / INGR * 100;
    set(t, "fl-title", "Coste total de la operación (TAE " + String(tae).replace(".", ",") + " % · " + plazoB + " años · " + String(capB).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €)");
    html(t, "fl-des", row("Precio de la vivienda + IVA", "374.000 €") + row("Gastos de escritura (estimados: AJD 1,5 % y notaría)", "~" + fmt(gastos)) + row("Pagado antes de la escritura (reserva, firma y 24 cuotas)", fmt(prev)) + row("Tu efectivo al escriturar (280.500 € + gastos - financiación)", fmt(efectivo)) + row("Intereses hipoteca " + (capB / 1000).toFixed(0) + "k / " + plazoB + " años TAE " + String(tae).replace(".", ",") + " %", "~" + fmt(intB), "rv-r") +
      '<div class="row" style="padding-top:6px"><span class="rl"><b>Total estimado</b></span><span style="font-size:17px;font-weight:700;color:var(--azul)">~' + fmt(total) + '</span></div>' +
      '<div class="row"><span class="rl"><b>Cuota total / ingreso mensual</b></span><span><b style="color:' + pctCol(ratio, 40, 30) + '">' + fmtP(ratio) + '</b> <span class="muted small">' + fmt(cuota) + " / " + fmt(INGR) + "</span></span></div>");
    function bar(l, v, p, c) { return '<div style="margin-bottom:11px"><div class="bl"><span>' + l + "</span><span>" + v + '</span></div><div class="bb"><div class="b" style="width:' + p + "%;background:" + c + '"></div></div></div>'; }
    html(t, "fl-dis", bar("Pagado antes de la escritura (" + pPrev + " %)", fmt(prev), pPrev, "#185FA5") + bar("Tu efectivo al escriturar (" + pEf + " %)", fmt(efectivo), Math.min(pEf, 90), "#7fb0e8") + bar("Capital split (" + pCap + " %)", fmt(capT), Math.min(pCap, 90), "#1D9E75") + bar("Intereses + gastos (" + pIG + " %)", "~" + fmt(intB + gastos), Math.min(pIG, 90), "#A32D2D"));
  }

  // ---------- hipoteca split ----------
  var ESC_PLAZO = [20, 25, 30].indexOf(ST.plazoB) >= 0 ? ST.plazoB : 25;
  function tabSplit(t) {
    t.innerHTML = '<div class="ib"><b>Estructura:</b> ambos tramos activos desde el año 1. Tramo A: préstamo familiar a tipo 0 % con cuota libre. Tramo B: hipoteca bancaria.</div>' +
      '<div class="grid2 sblk"><div><p class="sec2">Tramo A · préstamo familiar (tipo 0 %)</p><div class="blk"><div class="blkt">' + badge("b-tl", "Sin intereses") + " Devolución a la familia</div>" +
      rng("sp-capA", "Capital tramo A", 0, 200000, 5000, ST.capA, "sp-capA-o") + rng("sp-plazoA", "Plazo de devolución", 1, 10, 1, ST.plazoA, "sp-plazoA-o") +
      '<div class="mini"><div><small>Cuota mensual</small><b id="sp-qA">-</b></div><div><small>Fin de la devolución</small><b id="sp-fA">-</b></div></div></div></div>' +
      '<div><p class="sec2">Tramo B · hipoteca bancaria</p><div class="blk"><div class="blkt">' + badge("b-bl", "Con intereses") + " Desde el año 1</div>" +
      rng("sp-capB", "Capital tramo B", 20000, 250000, 5000, ST.capB, "sp-capB-o") + rng("sp-plazoB", "Plazo hipoteca", 10, 35, 1, ST.plazoB, "sp-plazoB-o") + rng("sp-tae", "TAE hipoteca", 1, 7, 0.1, ST.tae, "sp-tae-o") + "</div></div></div>" +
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
    extraSplit(t);
  }

  // ---------- impacto en finanzas ----------
  function tabFinanzas(t) {
    t.innerHTML = '<p class="sec2">Ingresos reales del hogar (promedio ' + BASEN + ' 2026)</p><div class="card"><div class="pr"><div class="av" style="background:#E1F5EE;color:#085041">Σ</div><div><b>Sueldos netos</b></div><div class="prv" style="color:var(--azul)">' + fmt(SUELDOS) + '</div></div><div class="pr"><div class="av" style="background:#f1efe8;color:#5f5e5a">+</div><div><b>Variable</b></div><div class="prv" style="color:var(--mut)">' + (BASE === "hoja" && hojaOk() ? "" : "~") + fmt(INGR - SUELDOS) + '</div></div><div class="pr" style="border-bottom:0"><div class="av" style="background:#E6F1FB;color:#0C447C">Σ</div><div><b>Total</b></div><div class="prv" style="color:#0C447C;font-size:20px">' + fmt(INGR) + '</div></div></div>' +
      '<p class="sec2">Vivienda · antes y después <span class="syn">sincronizado con la hipoteca split</span></p><div class="tae-row"><span class="muted small"><b>Escenario TAE:</b></span><div class="seg" id="fn-tae"><button type="button" data-t="3">TAE 3 %</button><button type="button" data-t="4">TAE 4 %</button><button type="button" data-t="5">TAE 5 %</button></div></div>' +
      '<div class="grid3"><div class="card"><h3>' + badge("b-rd", "Situación actual") + "</h3>" + row("Alquiler", fmt(ACT_ALQ), "rv-r") + row("Mensualidades obra", fmt(ACT_OBRA), "rv-r") + row("Garaje", fmt(ACT_GAR), "rv-r") + '<div class="row" style="padding-top:5px"><span class="rl"><b>Total vivienda</b></span><span style="font-size:16px;font-weight:700;color:var(--rd)">' + fmt(ACT_VIV) + '</span></div>' + row("% ingresos", fmtP(ACT_VIV / INGR * 100), "rv-r") + row("Inversión en cartera", fmt(ACT_INV)) + row("Fondo de emergencia", fmt(ACT_EMERG)) + row("Total ahorro e inversión", "<b>" + fmt(ACT_AHO) + "</b>") + '</div><div class="card card-ok" id="fn-post"></div><div class="card" style="border:1.5px solid var(--gn)" id="fn-f2"></div></div>' +
      '<p class="sec2">Gastos reales ' + BASEN + ' 2026 y presupuesto futuro <span class="syn">' + (BASE === "hoja" && hojaOk() ? "datos de tu hoja" : "datos del artefacto") + '</span></p><div class="bhead"><span class="muted small">Mueve los controles para repartir el dinero liberado entre gastos e inversión.</span><span><button class="btn ghost sm" id="fn-reset" type="button">Valores reales</button> <button class="btn ghost sm" id="fn-bump" type="button" style="border-color:var(--am);color:var(--am)">+15 % todos</button></span></div>' +
      '<div class="card" style="margin-bottom:10px"><div class="brow bh"><div></div><div>Categoría</div><div>Presupuesto</div><div class="r">Real al mes</div><div class="r">Futuro</div><div class="r">Δ</div></div><div id="cat-rows"></div></div>' +
      '<div class="darkp"><div><small>Dinero liberado</small><b id="lib-total" style="color:#9FE1CB">-</b><em>frente a la situación actual</em></div><div><small>Inversión y ahorro actual</small><b style="color:#9FE1CB">' + fmt(ACT_AHO) + '</b><em>' + fmt(ACT_INV) + ' cartera + ' + fmt(ACT_EMERG) + ' emergencia</em></div><div><small>Ya asignado a gastos</small><b id="asig-gastos" style="color:#FAC775">-</b><em>del dinero liberado</em></div><div><small>Inversión futura mensual</small><b id="inv-result" style="color:#9FE1CB">-</b><em>cartera + emergencia</em></div><div><small>Tasa de ahorro</small><b id="tasa-result" style="color:#9FE1CB">-</b><em>sobre ingresos del hogar</em></div><div><small>% liberado a gastos</small><b id="pct-gastos" style="color:#FAC775">-</b><em>ampliar categorías</em></div><div><small>% liberado a inversión</small><b id="pct-inv" style="color:#9FE1CB">-</b><em>aumentar cartera</em></div></div>' +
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
      extraFinanzas(t);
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
  //  EXTRAS: gráficos y análisis añadidos a las pestañas de vivienda
  // =====================================================================
  var C8 = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
  function atx(x) { return esc(x).replace(/\n/g, "&#10;"); }
  function segx(key, opts, cur) { return '<div class="seg" role="group">' + opts.map(function (o) { return '<button type="button" data-k="' + key + '" data-v="' + o[0] + '" aria-pressed="' + (o[0] === cur) + '" class="' + (o[0] === cur ? "on" : "") + '">' + o[1] + "</button>"; }).join("") + "</div>"; }
  function tablex(cols, rows) { return '<div class="table-wrap"><table><thead><tr>' + cols.map(function (c, i) { return "<th" + (i ? ' class="num"' : "") + ">" + c + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.map(function (r) { return "<tr>" + r.map(function (c, i) { return "<td" + (i ? ' class="num"' : "") + ">" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>"; }
  function cardx(id, title, ctl, note) { return '<div class="card" id="' + id + '"><div class="chead"><h2>' + title + '</h2><div class="ctl" id="' + id + '-c">' + (ctl || "") + '</div></div><div class="cb" id="' + id + '-b"></div>' + (note ? '<p class="muted small cn">' + note + "</p>" : "") + "</div>"; }
  function balB(cap, tae, plazo, k) { var r = rTAE(tae), q = qH(cap, tae, plazo), b = cap * Math.pow(1 + r, k * 12) - (r ? q * (Math.pow(1 + r, k * 12) - 1) / r : q * k * 12); return Math.max(0, b); }

  // ---- flujo: progreso del pago a plazos y salidas de caja mensuales ----
  function extraFlujo(t) {
    var now = new Date(), pag = cuotasPag(), pend = 24 - pag;
    function pr(l, v, mx, col, right) { var p = mx ? Math.max(0, Math.min(100, v / mx * 100)) : 0; return '<div class="prg"><div class="pt"><span>' + l + "</span><em>" + right + '</em></div><div class="t"><span style="width:' + p.toFixed(1) + "%;background:" + col + '"></span></div></div>'; }
    $(t, "fx-prog").innerHTML = pr("Cuotas pagadas", pag, 24, "var(--azul)", pag + " de 24 (" + Math.round(pag / 24 * 100) + " %)") + pr("Dinero de las cuotas", pag * 2337.5, 56100, "#7fb0e8", fmt(pag * 2337.5) + " de " + fmt(56100)) + row("Pendiente", fmt(pend * 2337.5) + " · " + pend + " cuotas", pend ? "rv-r" : "rv-g") + row("Última cuota", "noviembre de 2027");
    var labels = [], rows = [], i, y = 2025, m = 10, cum = 0, acu = [], hoyI = null;
    for (i = 0; i < 29; i++) {
      var oo = i >= 1 && i < 25 ? ACT_OBRA : 0, total = ACT_ALQ + oo + ACT_GAR;
      labels.push(MN[m] + " " + String(y).slice(2)); rows.push({ y: y, a: ACT_ALQ, o: oo, g: ACT_GAR }); cum += total; acu.push(Math.round(cum));
      if (y === now.getFullYear() && m === now.getMonth()) hoyI = i;
      m++; if (m > 11) { m = 0; y++; }
    }
    var view = "mes";
    function draw() {
      var el = $(t, "fx-cash-b");
      if (view === "tabla") {
        var by = {}; rows.forEach(function (r) { var b = by[r.y] || (by[r.y] = { a: 0, o: 0, g: 0, n: 0 }); b.a += r.a; b.o += r.o; b.g += r.g; b.n++; });
        var tr = Object.keys(by).map(function (k) { var b = by[k]; return [k + " (" + b.n + " meses)", fmt(b.a), fmt(b.o), fmt(b.g), "<b>" + fmt(b.a + b.o + b.g) + "</b>"]; });
        var tt = rows.reduce(function (s0, r) { return s0 + r.a + r.o + r.g; }, 0); tr.push(["<b>Total</b>", "", "", "", "<b>" + fmt(tt) + "</b>"]);
        el.innerHTML = tablex(["Año", "Alquiler", "Mensualidades obra", "Garaje", "Total"], tr);
      } else if (view === "acu") {
        el.innerHTML = CH.lines(labels, [{ n: "Acumulado", c: C8[1], v: acu, nodots: true }], { hi: hoyI, aria: "Salidas de caja acumuladas" }) + CH.legend([["Acumulado", C8[1]]]);
      } else {
        el.innerHTML = CH.vbar(labels, [{ n: "Alquiler", c: C8[0], v: rows.map(function (r) { return r.a; }) }, { n: "Mensualidades de obra", c: C8[1], v: rows.map(function (r) { return r.o; }) }, { n: "Garaje", c: C8[2], v: rows.map(function (r) { return r.g; }) }], { stack: true, step: 4, aria: "Salidas de caja por mes" }) + CH.legend([["Alquiler", C8[0]], ["Mensualidades de obra", C8[1]], ["Garaje", C8[2]]]);
      }
    }
    $(t, "fx-cash").addEventListener("click", function (e) { var b = e.target.closest("[data-k]"); if (b) { view = b.getAttribute("data-v"); $(t, "fx-cash-c").innerHTML = segx("v", [["mes", "Por mes"], ["acu", "Acumulado"], ["tabla", "Por año"]], view); draw(); } });
    draw();
  }

  // ---- split: ahorro frente a hipoteca completa y evolución de cuotas y deuda ----
  var SPV = "cuota";
  function extraSplit(t) {
    var ex = $(t, "sp-extra");
    if (!ex) { ex = document.createElement("div"); ex.id = "sp-extra"; t.appendChild(ex); ex.innerHTML = '<p class="sec2">Qué te aporta el split</p><div class="kpis" id="sx-k" style="margin-top:0"></div>' + cardx("sx-ev", "Evolución año a año", segx("v", [["cuota", "Cuota mensual"], ["deuda", "Deuda pendiente"], ["tabla", "Tabla"]], "cuota"), "El eje muestra los años desde la firma de la hipoteca. La cuota del tramo A desaparece al terminar su devolución.");
      $(t, "sx-ev").addEventListener("click", function (e) { var b = e.target.closest("[data-k]"); if (b) { SPV = b.getAttribute("data-v"); extraSplit(t); } }); }
    var capA = ST.capA, capB = ST.capB, pz = ST.plazoB, tae = ST.tae, qa = cuotaA(), qb = qH(capB, tae, pz), total = capA + capB;
    var qFull = qH(total, tae, pz), intFull = qFull * pz * 12 - total, intSplit = qb * pz * 12 - capB, ahorroInt = intFull - intSplit;
    $(t, "sx-k").innerHTML = CH.kp("Intereses que ahorras", fmt(ahorroInt), ahorroInt > 0 ? "pos" : "", "frente a una hipoteca de " + fmt(total) + " al " + fmtP(tae)) + CH.kp("Cuota con el split", fmt(qa + qb), "", "los primeros " + (capA ? ST.plazoA : 0) + " años") + CH.kp("Cuota hipoteca completa", fmt(qFull), "", "sin préstamo familiar") + CH.kp("Cuota tras devolver el tramo A", fmt(qb), qb < qFull ? "pos" : "", "ahorras " + fmt(Math.max(0, qFull - qb)) + " al mes desde entonces");
    $(t, "sx-ev-c").innerHTML = segx("v", [["cuota", "Cuota mensual"], ["deuda", "Deuda pendiente"], ["tabla", "Tabla"]], SPV);
    var ys = [], k; for (k = 1; k <= pz; k++) ys.push(k);
    var A = ys.map(function (y) { return y <= ST.plazoA && capA ? Math.round(qa) : 0; }), B = ys.map(function () { return Math.round(qb); });
    var dA = ys.map(function (y) { return Math.round(Math.max(0, capA - qa * 12 * y)); }), dB = ys.map(function (y) { return Math.round(balB(capB, tae, pz, y)); });
    var lab = ys.map(function (y) { return String(y); }), el = $(t, "sx-ev-b");
    if (SPV === "tabla") el.innerHTML = tablex(["Año", "Tramo A", "Hipoteca B", "Cuota total", "% ingresos", "Deuda pendiente"], ys.map(function (y, i) { return ["Año " + y, fmt(A[i]), fmt(B[i]), "<b>" + fmt(A[i] + B[i]) + "</b>", fmtP((A[i] + B[i]) / INGR * 100), fmt(dA[i] + dB[i])]; }));
    else if (SPV === "deuda") el.innerHTML = CH.lines(lab, [{ n: "Deuda total", c: C8[1], v: dA.map(function (v, i) { return v + dB[i]; }), nodots: true }, { n: "Tramo A", c: C8[2], v: dA, nodots: true }, { n: "Hipoteca B", c: C8[0], v: dB, nodots: true }], { aria: "Deuda pendiente por año" }) + CH.legend([["Deuda total", C8[1]], ["Tramo A", C8[2]], ["Hipoteca B", C8[0]]]);
    else el.innerHTML = CH.vbar(lab, [{ n: "Tramo A (familiar)", c: C8[2], v: A }, { n: "Hipoteca B", c: C8[0], v: B }], { stack: true, step: pz > 15 ? 2 : 1, aria: "Cuota mensual por año" }) + CH.legend([["Tramo A (familiar)", C8[2]], ["Hipoteca B", C8[0]]]);
  }

  // ---- finanzas: reparto mensual antes y después, real frente a futuro ----
  function extraFinanzas(t, inv, L) {
    var ex = $(t, "fn-extra");
    if (!ex) { ex = document.createElement("div"); ex.id = "fn-extra"; t.appendChild(ex); ex.innerHTML = '<p class="sec2">Hoy frente a después de la compra</p><div class="card" id="fx-rep"></div>' + cardx("fx-cat", "Gasto por categoría: real frente a presupuesto futuro", segx("v", [["barras", "Barras"], ["tabla", "Tabla"]], "barras"), "Solo categorías recurrentes. Se excluyen vivienda y partidas puntuales como el dentista.");
      $(t, "fx-cat").addEventListener("click", function (e) { var b = e.target.closest("[data-k]"); if (b) { FXV = b.getAttribute("data-v"); extraFinanzas(t, inv, L); } }); }
    var tr = CATS.reduce(function (s0, c) { return s0 + c.real; }, 0), tb = CATS.reduce(function (s0, c) { return s0 + BUD[c.id]; }, 0), cH = qH(ST.capB, ST.tae, ST.plazoB), cT = cuotaA() + cH, invF = Math.max(0, ACT_AHO + Math.max(0, ACT_VIV - cT) - Math.max(0, tb - tr));
    function stack(lab, parts) {
      var tot = parts.reduce(function (s0, p) { return s0 + p[1]; }, 0), mx = Math.max(tot, INGR), gap = INGR - tot;
      return '<div class="stk"><div class="stl"><b>' + lab + "</b><span>" + fmt(tot) + " de " + fmt(INGR) + " de ingresos" + (gap < -1 ? ' · <b class="neg">sin cubrir ' + fmt(-gap) + "</b>" : "") + '</span></div><div class="stb">' + parts.map(function (p) { return '<i style="width:' + (p[1] / mx * 100).toFixed(2) + "%;background:" + p[2] + '" data-tip="' + atx(p[0] + ": " + fmt(p[1]) + " (" + fmtP(p[1] / INGR * 100) + " de los ingresos)") + '" tabindex="0"></i>'; }).join("") + (gap > 1 ? '<i style="width:' + (gap / mx * 100).toFixed(2) + '%;background:#e6e3e8" data-tip="' + atx("Libre: " + fmt(gap)) + '" tabindex="0"></i>' : "") + "</div></div>";
    }
    var hoy = [["Vivienda", ACT_VIV, C8[1]], ["Gastos corrientes", tr, C8[0]], ["Inversión y fondo de emergencia", ACT_AHO, C8[2]]], fut = [["Vivienda", cT, C8[1]], ["Gastos corrientes", tb, C8[0]], ["Inversión y fondo de emergencia", invF, C8[2]]];
    $(t, "fx-rep").innerHTML = '<p class="muted small" style="margin:0 0 10px">Cómo se reparten los ingresos medios del hogar. La parte gris es lo que queda libre; el aviso rojo indica gasto que esta página no recoge (por ejemplo, partidas puntuales).</p>' + stack("Hoy", hoy) + stack("Tras la compra (con tu presupuesto)", fut) + CH.legend([["Vivienda", C8[1]], ["Gastos corrientes", C8[0]], ["Inversión y fondo de emergencia", C8[2]], ["Libre", "#e6e3e8"]]);
    $(t, "fx-cat-c").innerHTML = segx("v", [["barras", "Barras"], ["tabla", "Tabla"]], FXV);
    var el = $(t, "fx-cat-b"), its = CATS.slice().sort(function (a, b) { return b.real - a.real; });
    if (FXV === "tabla") el.innerHTML = tablex(["Categoría", "Real al mes", "Presupuesto", "Diferencia"], its.map(function (c) { var d = BUD[c.id] - c.real; return [esc(c.name), fmt(c.real), fmt(BUD[c.id]), '<span class="' + (d > 0 ? "neg" : d < 0 ? "pos" : "") + '">' + (d > 0 ? "+" : "") + fmt(d) + "</span>"]; }).concat([["<b>Total</b>", "<b>" + fmt(tr) + "</b>", "<b>" + fmt(tb) + "</b>", "<b>" + (tb - tr > 0 ? "+" : "") + fmt(tb - tr) + "</b>"]]));
    else el.innerHTML = CH.vbar(its.map(function (c) { return ({ rest: "Restaur.", viaj: "Viajes", supe: "Súper", gaso: "Gasolina", salu: "Salud", ropa: "Ropa", spor: "Deporte", susc: "Suscrip.", util: "Suministros", otro: "Otros" })[c.id]; }), [{ n: "Real al mes", c: "#9aa3b2", v: its.map(function (c) { return c.real; }) }, { n: "Presupuesto futuro", c: C8[1], v: its.map(function (c) { return BUD[c.id]; }) }], { aria: "Gasto por categoría real y presupuesto" }) + CH.legend([["Real al mes", "#9aa3b2"], ["Presupuesto futuro", C8[1]]]);
  }
  var FXV = "barras";

  return { vivienda: vivienda };
};
