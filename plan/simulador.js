/* Vivienda en dos pantallas: PLAN (dónde estás y si aguanta) y DECIDIR (comparar opciones y ofertas, simular).
   Usa el modelo único de proyeccion.js (model con overrides), así que todo cuadra con Patrimonio y Próximos años. */
window.PlanVivienda = function (U, PY) {
  "use strict";
  var esc = U.esc, eur = U.eur, pc = U.pc, sum = U.sum, store = U.store, save = U.save, CH = U.charts;
  var MN = PY.MN, qH = PY.qH, PE = PY.PE, GE = PY.GE, PRECIO = 374000;
  var C_POS = "#1f7a4d", C_NEG = "#c2570f", C_A = "#2a5ca8", C_G = "#f2a600", C_V = "#6a4ce2", C_GR = "#9aa3b2", C_B = "#00b894", C_AL = "#a98af0";
  var OC = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac"];
  var S = null;
  function at(s) { return esc(s).replace(/\n/g, "&#10;"); }
  function num(id) { var e = document.getElementById(id); return e ? (parseFloat(String(e.value).replace(",", ".")) || 0) : 0; }
  function field(id, label, val, hint) { return '<div><label for="' + id + '">' + label + '</label><input id="' + id + '" inputmode="decimal" value="' + esc(val) + '"' + (hint ? ' title="' + esc(hint) + '"' : "") + "></div>"; }
  function card(title, body, note, ctl) { return '<div class="card"><div class="chead"><h2>' + title + '</h2><div class="ctl">' + (ctl || "") + "</div></div>" + body + (note ? '<p class="muted small cn">' + note + "</p>" : "") + "</div>"; }
  function lab(i) { return MN[i % 12] + " " + (2027 + Math.floor(i / 12)); }
  function selMes(id, label, val, n) { var o = "", i; for (i = 0; i < n; i++) o += '<option value="' + i + '"' + (i === val ? " selected" : "") + ">" + lab(i) + "</option>"; return '<div><label for="' + id + '">' + label + '</label><select id="' + id + '">' + o + "</select></div>"; }
  function tabs(act) {
    return '<div class="mtabs" role="tablist">' + [["plan", "Plan"], ["decidir", "Decidir y simular"]].map(function (t) { return '<a role="tab" href="#/vivienda/' + t[0] + '" class="' + (t[0] === act ? "on" : "") + '">' + t[1] + "</a>"; }).join("") + "</div>";
  }
  function head(sub) { return '<div class="phead"><small>Planes</small><h1>Vivienda 17G · Torres Dúo Bulevar</h1><p>' + sub + "</p></div>"; }
  function dot(k) { return '<span style="color:' + (k === 2 ? C_POS : k === 1 ? "#b97800" : C_NEG) + ';font-weight:700">' + (k === 2 ? "✓" : k === 1 ? "!" : "✗") + "</span> "; }
  function f1(v) { return String(v).replace(".", ","); }

  function scen(ov) {
    var M = PY.model(S, ov), m = M.m, H = M.H, e = H.ent, i, mn = 1e12, ing = M.ing0;
    for (i = e; i < 60; i++) mn = Math.min(mn, m[i].ahorro);
    return { M: M, m: m, H: H, qB: M.qB, qA: M.qA, ing: ing, tight: mn, a30: sum(m.slice(36, 48).map(function (a) { return a.ahorro; })) / 12, pat: m[59].pat, deuda: m[59].deuda, cartE: m[e].cart, uc: M.uc,
      it: M.qB * H.plazo * 12 - H.cap, pct: ing ? (M.qB + M.qA) / ing * 100 : 0, vida: M.R.vida };
  }
  function escList() {
    var E = store("plan_esc27", null);
    if (!E || !E.length) E = [{ n: "Split familiar", cb: 150000, tae: 3, pl: 25, cf: 100000, pf: 5 }, { n: "Solo banco", cb: 250000, tae: 3, pl: 30, cf: 0, pf: 5 }, { n: "Banco y familiar a 10 años", cb: 200000, tae: 3, pl: 25, cf: 50000, pf: 10 }];
    return E;
  }

  /* ------------------------------------------------------------------ PLAN */
  function plan(host) {
    var P = PY.loadP(), base = scen(null), H = base.H, e = H.ent, need = PE + GE, ahAct = P.cart + P.eme, cq = PY.cuotas(S), h = "";
    var pend = cq.pendC, falta = pend + need, resto = Math.max(0, need - H.cap - H.capA - base.uc);
    var hasta = S.M && S.M.nombres ? S.M.nombres[S.cer - 1] : "";
    h += '<div class="kpis">' + CH.kp("Pagado hasta hoy", eur(cq.pagado), "", "reserva, firma y " + cq.pag + " de 24 cuotas") + CH.kp("Te falta por pagar", eur(falta), "neg", cq.pend + " cuotas (" + eur(pend) + ") + escritura (" + eur(PE) + ") + gastos (~" + eur(GE) + ")") +
      CH.kp("Cuota de la hipoteca", eur(base.qB + base.qA), base.pct <= 35 ? "pos" : "neg", pc(base.pct, 0) + " de tus ingresos" + (base.qA ? " (incluye " + eur(base.qA) + " a la familia)" : "")) +
      CH.kp("Patrimonio a fin de 2031", eur(base.pat), "pos", "cartera, ahorro y piso menos deuda") + "</div>";

    var segs = [{ n: "Hipoteca del banco", v: H.cap, c: C_B }, { n: "Préstamo familiar", v: H.capA, c: C_G }, { n: "Tu cartera", v: base.uc, c: C_A }, { n: "Del ahorro de estos meses", v: resto, c: C_GR }].filter(function (x) { return x.v > 0; });
    var tot = sum(segs.map(function (x) { return x.v; })) || 1;
    var bar = '<div class="ybar">' + segs.map(function (s) { return '<span style="width:' + (s.v / tot * 100).toFixed(2) + "%;background:" + s.c + '" data-tip="' + at(s.n + ": " + eur(s.v) + " (" + pc(s.v / tot * 100, 0) + ")") + '" tabindex="0"></span>'; }).join("") + "</div>";
    var lst = segs.map(function (s) { return '<div class="hb"><span>' + esc(s.n) + '</span><div class="t"><span style="width:' + (s.v / tot * 100).toFixed(1) + "%;background:" + s.c + '"></span></div><em>' + eur(s.v) + " · " + pc(s.v / tot * 100, 0) + "</em></div>"; }).join("");
    var c1 = card("De dónde sale el dinero de la escritura", bar + lst, "Escritura de " + eur(PE) + " más ~" + eur(GE) + " de gastos en " + lab(e) + ". Las " + cq.pend + " cuotas que quedan salen de tus ingresos hasta " + lab(P.mm - 1) + ".");

    var tae2 = scen({ H: { tae: H.tae + 2 } }), s1 = scen({ ingf: (base.M.ing0 - P.s2) / base.M.ing0 }), ch = [];
    var colch = 6 * (base.vida + base.qB + base.qA + H.cost);
    ch.push([base.pct <= 35 ? 2 : base.pct <= 40 ? 1 : 0, "Esfuerzo: la cuota es el " + pc(base.pct, 0) + " de tus ingresos (el banco suele pedir menos del 35 %)."]);
    ch.push([base.tight >= ahAct ? 2 : base.tight >= 0 ? 1 : 0, "Mes más apretado desde la escritura: te quedan " + eur(base.tight) + " para ahorrar, frente a " + eur(ahAct) + " que ahorras ahora."]);
    ch.push([base.cartE >= colch ? 2 : base.cartE >= colch / 2 ? 1 : 0, "Colchón: tras la escritura tu cartera es de " + eur(base.cartE) + "; seis meses de vida y cuotas son " + eur(colch) + "."]);
    ch.push([tae2.pct <= 40 ? 2 : tae2.pct <= 45 ? 1 : 0, "Si el tipo sube 2 puntos (" + f1(H.tae + 2) + " %), la cuota pasa a " + eur(tae2.qB + tae2.qA) + " y es el " + pc(tae2.pct, 0) + " de tus ingresos."]);
    ch.push([s1.tight >= 0 ? 2 : s1.tight >= -500 ? 1 : 0, "Con un solo sueldo, el mes más apretado sería de " + eur(s1.tight) + (s1.tight < 0 ? ": habría que tirar de la cartera." : ": llegas sin tocar la cartera.")]);
    var nOk = ch.filter(function (x) { return x[0] === 2; }).length;
    var c2 = card("¿Aguanta tu plan?", '<ul class="ins">' + ch.map(function (x) { return "<li>" + dot(x[0]) + x[1] + "</li>"; }).join("") + "</ul>", nOk + " de " + ch.length + " comprobaciones en verde. Compara otras opciones en «Decidir y simular».");
    h += '<div class="grid2">' + c1 + c2 + "</div>";

    var ev = [[-3, "Nov 2025", "Reserva y firma del contrato: " + eur(37400), 1], [-2, "Dic 2025 a " + (hasta || "hoy"), cq.pag + " cuotas pagadas de " + eur(2337.5) + " = " + eur(cq.pag * 2337.5), 1]];
    if (cq.pend) ev.push([-1, "Hasta " + lab(P.mm - 1), cq.pend + " cuotas pendientes = " + eur(pend) + ". Luego dejas de pagarlas", 0]);
    ev.push([e, lab(e), "Escritura y llaves: " + eur(need) + ", de los que financias " + eur(H.cap + H.capA) + " y pones " + eur(base.uc) + " de cartera", 0], [H.fin, lab(H.fin), "Último mes de alquiler (" + eur(P.alq) + ")", 0]);
    if (H.capA > 0) ev.push([e + H.plazoA * 12, lab(e + H.plazoA * 12), "Terminas de devolver el préstamo familiar: se liberan " + eur(base.qA) + " al mes", 0]);
    ev.push([e + H.plazo * 12, lab(e + H.plazo * 12), "Última cuota de la hipoteca", 0]);
    ev.sort(function (a, b) { return a[0] - b[0]; });
    h += card("Calendario", '<div class="table-wrap"><table><thead><tr><th>Cuándo</th><th>Qué pasa</th><th>Estado</th></tr></thead><tbody>' + ev.map(function (r) { return "<tr><td>" + r[1] + "</td><td>" + r[2] + "</td><td>" + (r[3] ? dot(2) + "Hecho" : "Pendiente") + "</td></tr>"; }).join("") + "</tbody></table></div>",
      "Se actualiza con los meses que vas cerrando en la hoja" + (hasta ? " (ahora hasta " + esc(hasta) + ")" : "") + ". Las fechas futuras salen de los supuestos de «Decidir y simular».");

    var m36 = base.m.slice(0, 36), l36 = m36.map(function (o, i) { return lab(i); });
    var cpay = card("Lo que pagas de vivienda cada mes", CH.vbar(l36, [{ n: "Cuota de obra", c: C_V, v: m36.map(function (o) { return o.mens; }) }, { n: "Alquiler", c: C_AL, v: m36.map(function (o) { return o.alq; }) }, { n: "Hipoteca del banco", c: C_B, v: m36.map(function (o) { return o.cuotaB; }) }, { n: "Devolución familiar", c: C_G, v: m36.map(function (o) { return o.cuotaA; }) }, { n: "Comunidad, IBI y seguro", c: C_GR, v: m36.map(function (o) { return o.cost; }) }], { stack: true, step: 3, w: 700, h: 250, half: true, aria: "Vivienda por mes" }) +
      CH.legend([["Cuota de obra", C_V], ["Alquiler", C_AL], ["Hipoteca", C_B], ["Familiar", C_G], ["Comunidad, IBI, seguro", C_GR]]), "Los meses con alquiler e hipoteca a la vez son los más caros.");
    var lb = base.m.map(function (o, i) { return lab(i); });
    var cpat = card("Cómo evoluciona tu dinero", CH.lines(lb, [{ n: "Patrimonio neto", c: C_POS, v: base.m.map(function (o) { return Math.round(o.pat); }), nodots: true }, { n: "Cartera", c: C_A, v: base.m.map(function (o) { return Math.round(o.cart); }), nodots: true }, { n: "Deuda", c: C_NEG, v: base.m.map(function (o) { return Math.round(o.deuda); }), nodots: true }], { names: lb, w: 700, h: 250, half: true, aria: "Patrimonio, cartera y deuda" }) +
      CH.legend([["Patrimonio neto", C_POS], ["Cartera", C_A], ["Deuda", C_NEG]]), "La cartera baja en " + lab(e) + " por lo que uses de entrada.");
    h += '<div class="grid2">' + cpay + cpat + "</div>";
    host.innerHTML = head("Dónde estás, cuánto te falta y si el plan aguanta. Para cambiar de opción o simular, ve a «Decidir y simular».") + tabs("plan") + h;
    if (CH.tipOn) CH.tipOn();
  }

  /* ------------------------------------------------------------------ DECIDIR */
  function amort(cap, tae, pl, ex, lump, ly, mode) {
    var r = tae / 1200, q = qH(cap, tae, pl), bal = cap, it = 0, n = 0, qc = q, k, by = [], pay = 0;
    for (k = 1; k <= pl * 12 && bal > 0.5; k++) {
      var i = bal * r, pr = Math.min(bal, qc - i), x = ex + (lump && k === ly * 12 ? lump : 0);
      it += i; bal -= pr; pay += pr + i; n = k;
      if (x > 0) { x = Math.min(bal, x); bal -= x; pay += x; if (mode === "cuota" && lump && k === ly * 12 && bal > 0.5) qc = qH(bal, tae, pl - k / 12); }
      if (k % 12 === 0) by.push(bal);
    }
    while (by.length < pl) by.push(0);
    return { it: it, n: n, q: q, by: by, pay: pay, qEnd: qc };
  }
  var OF = [["n", "Nombre (banco u opción)", 1], ["cb", "Hipoteca del banco (€)"], ["tae", "TAE (%)"], ["pl", "Plazo (años)"], ["cf", "Préstamo familiar (€)"], ["pf", "Devolución familiar (años)"], ["vin", "Vinculación: coste al año (€)", 0, "Seguros, nómina y otros productos que te exige el banco para dar ese TAE"], ["ap", "Comisión de apertura (%)"]];

  function decidir(host) {
    var P = PY.loadP(), H0 = PY.loadH(), ESC = escList(), ing0 = P.s1 + P.s2 + (P.ex + P.ot) / 12, ingf1 = (ing0 - P.s2) / ing0;
    var Z = store("plan_sim", null); if (!Z || Z.v !== 1) Z = { v: 1, ex: 200, lump: 20000, ly: 3, mode: "plazo", r: 5, tax: 19, T: 10, com: 0 };
    function ovE(e, extra) {
      var o = { H: { cap: e.cb, tae: e.tae, plazo: e.pl, capA: e.cf, plazoA: e.pf, uc: null, cost: H0.cost + (e.vin || 0) / 12 } }; extra = extra || {};
      if (extra.dtae) o.H.tae += extra.dtae; if (extra.ingf) o.ingf = extra.ingf; return o;
    }
    function same(e) { return e.cb === H0.cap && e.tae === H0.tae && e.pl === H0.plazo && e.cf === H0.capA && e.pf === H0.plazoA; }
    var inRows = OF.map(function (f) { return "<tr><td>" + f[1] + "</td>" + ESC.map(function (e, i) { return '<td class="num"><input id="o-' + i + "-" + f[0] + '" ' + (f[2] ? "" : 'inputmode="decimal" ') + 'value="' + esc(e[f[0]] == null ? 0 : e[f[0]]) + '"' + (f[3] ? ' title="' + esc(f[3]) + '"' : "") + "></td>"; }).join("") + "</tr>"; }).join("");
    var inp = '<div class="form sm">' + field("z-ex", "Pago extra cada mes a la hipoteca (€)", Z.ex) + field("z-lump", "Pago extra único (€)", Z.lump) + field("z-ly", "Lo haces en el año n de la hipoteca", Z.ly) + field("z-com", "Comisión de amortización (%)", Z.com, "En hipotecas fijas puede ser del 0 al 2 %. Mira tu contrato") +
      field("z-r", "Rentabilidad de la cartera (% al año)", H0.rent, "0 = solo cuenta lo que aportas. Es la misma de Próximos años y de todo el plan") + field("z-tax", "Impuesto sobre la ganancia (%)", Z.tax, "El ahorro en España tributa entre el 19 y el 28 %") + field("z-T", "Horizonte (años)", Z.T) +
      '<div><label>Pago único: qué reduces</label><div class="seg" id="z-mode"><button type="button" data-v="plazo" class="' + (Z.mode === "plazo" ? "on" : "") + '">Plazo</button><button type="button" data-v="cuota" class="' + (Z.mode === "cuota" ? "on" : "") + '">Cuota</button></div></div></div>';
    var casa = '<details class="how"><summary>Datos de la casa y fechas</summary><div class="form sm">' + field("h-cost", "Comunidad, IBI y seguro del hogar (€ al mes)", H0.cost, "Supuesto: ajústalo con los recibos reales") + field("h-uc", "Cartera que usarías para la casa (€)", H0.uc == null ? "" : H0.uc, "Vacío: lo que falta tras banco y familiar") + selMes("h-ent", "Entrega y firma de hipoteca", H0.ent, 24) + selMes("h-fin", "Último mes de alquiler", H0.fin, 24) + "</div></details>";
    var buscar = '<div class="card"><div class="chead"><h2>Buscar ofertas reales</h2></div><div class="grid2 bq"><div><p class="muted small" style="margin:0 0 6px">Pide a cada banco una oferta por escrito (FEIN) y apunta aquí sus datos como una opción más. Fíjate en:</p><ul class="ins"><li>El TAE con vinculación y cuánto te cuesta al año mantenerla.</li><li>Si el tipo es fijo, mixto o variable, y cuándo se revisa.</li><li>Comisión de apertura y de amortización anticipada.</li><li>Cuánto financia sobre el valor de tasación (lo habitual es hasta el 80 %).</li></ul></div>' +
      '<div><p class="muted small" style="margin:0 0 6px">Con tus datos para rellenar un comparador:</p><div class="copyb" id="cp-txt"></div><p style="margin:8px 0 0"><button class="btn ghost" type="button" id="cp-btn">Copiar datos</button> <a class="btn ghost" href="https://www.helpmycash.com/" target="_blank" rel="noopener">HelpMyCash</a> <a class="btn ghost" href="https://www.iahorro.com/" target="_blank" rel="noopener">iAhorro</a> <a class="btn ghost" href="https://www.bde.es/" target="_blank" rel="noopener">Banco de España</a></p></div></div><p class="muted small cn">Los comparadores se abren en otra pestaña y no se conectan con esta web: no tienen una API abierta. Lo que averigües, anótalo arriba como opción y la web calcula el coste real, el estrés y el patrimonio de cada una.</p></div>';
    host.innerHTML = head("Compara opciones de financiación y ofertas de bancos con tus números, y simula qué pasa si cambian los tipos o los ingresos.") + tabs("decidir") + '<div id="vd">' +
      '<div class="card"><div class="chead"><h2>Opciones de financiación</h2><div class="ctl"><button class="btn ghost" id="o-add" type="button">Añadir opción u oferta</button></div></div><div class="table-wrap"><table class="etab otab"><thead><tr><th></th>' + ESC.map(function (e, i) { return '<th class="num"><i class="sw" style="background:' + OC[i % 5] + '"></i>Opción ' + (i + 1) + "</th>"; }).join("") + "</tr></thead><tbody>" + inRows + '</tbody><tbody id="d-out"></tbody><tfoot id="d-ft"></tfoot></table></div><div id="d-sum"></div></div>' +
      casa + '<div class="card"><div class="chead"><h2>Simular sobre la opción en uso</h2></div>' + inp + '<div id="d-sim"></div></div><div id="d-cp"></div><div id="d-buscar">' + buscar + "</div></div>";
    var vd = document.getElementById("vd");
    function eRead() { ESC.forEach(function (e, i) { OF.forEach(function (f) { var el = document.getElementById("o-" + i + "-" + f[0]); if (!el) return; e[f[0]] = f[2] ? el.value : num("o-" + i + "-" + f[0]); }); e.pl = Math.max(1, e.pl); e.pf = Math.max(1, e.pf); }); save("plan_esc27", ESC); }
    function rows() {
      var R = ESC.map(function (e) {
        var o = scen(ovE(e)), s2 = scen(ovE(e, { dtae: 2 })), s1 = scen(ovE(e, { ingf: ingf1 })), ap = e.cb * (e.ap || 0) / 100, vin = (e.vin || 0) * e.pl;
        return { e: e, o: o, s2: s2, s1: s1, coste: o.it + vin + ap, pat: o.pat - ap, ltv: e.cb / PRECIO * 100 };
      });
      var cl = R.length;
      function best(k, min) { var v = R.map(function (r) { return r[k]; }), b = min ? Math.min.apply(null, v) : Math.max.apply(null, v), eq = v.every(function (x) { return Math.abs(x - v[0]) < 1; }); return function (r) { return !eq && cl > 1 && r[k] === b ? " best" : ""; }; }
      function bo(k, min) { var v = R.map(function (r) { return r.o[k]; }), b = min ? Math.min.apply(null, v) : Math.max.apply(null, v), eq = v.every(function (x) { return Math.abs(x - v[0]) < 1; }); return function (r) { return !eq && cl > 1 && r.o[k] === b ? " best" : ""; }; }
      var lines = [["Financiación total (banco y familia)", function (r) { return eur(r.e.cb + r.e.cf); }, null], ["Banco sobre el precio del piso", function (r) { return pc(r.ltv, 0); }, null], ["Cuota del banco", function (r) { return eur(r.o.qB); }, bo("qB", true)], ["Devolución familiar", function (r) { return r.o.qA ? eur(r.o.qA) + " (" + r.e.pf + " años)" : "sin tramo"; }, null],
        ["Cuota total", function (r) { return "<b>" + eur(r.o.qB + r.o.qA) + "</b>"; }, null], ["Cuota sobre tus ingresos", function (r) { return pc(r.o.pct, 0); }, bo("pct", true)], ["Cartera que pones", function (r) { return eur(r.o.uc); }, null],
        ["Coste de financiarlo (intereses, vinculación, apertura)", function (r) { return "<b>" + eur(r.coste) + "</b>"; }, best("coste", true)],
        ["Mes más apretado desde la escritura", function (r) { return eur(r.o.tight); }, bo("tight", false)], ["Ahorro al mes en 2030", function (r) { return eur(r.o.a30); }, bo("a30", false)], ["Patrimonio a fin de 2031", function (r) { return "<b>" + eur(r.pat) + "</b>"; }, best("pat", false)],
        ["Cuota si el tipo sube 2 puntos", function (r) { return dot(r.s2.pct <= 40 ? 2 : r.s2.pct <= 45 ? 1 : 0) + eur(r.s2.qB + r.s2.qA) + " (" + pc(r.s2.pct, 0) + ")"; }, null],
        ["Mes más apretado con un solo sueldo", function (r) { return dot(r.s1.tight >= 0 ? 2 : r.s1.tight >= -500 ? 1 : 0) + eur(r.s1.tight); }, null]];
      document.getElementById("d-out").innerHTML = lines.map(function (l) { return "<tr><td>" + l[0] + "</td>" + R.map(function (r) { return '<td class="num' + (l[2] ? l[2](r) : "") + '">' + l[1](r) + "</td>"; }).join("") + "</tr>"; }).join("");
      document.getElementById("d-ft").innerHTML = "<tr><td></td>" + R.map(function (r, i) { return '<td class="num">' + (same(r.e) ? '<span class="pill">En uso</span>' : '<button class="btn ghost" type="button" data-use="' + i + '">Usar esta</button>') + (R.length > 1 ? ' <button class="btn ghost" type="button" data-del="' + i + '">Quitar</button>' : "") + "</td>"; }).join("") + "</tr>";
      function pick(k, min) { return R.slice().sort(function (a, b) { return min ? a[k] - b[k] : b[k] - a[k]; })[0]; }
      function nm(r) { return "«" + esc(r.e.n || "Opción " + (R.indexOf(r) + 1)) + "»"; }
      var c = pick("coste", true), q = R.slice().sort(function (a, b) { return (a.o.qB + a.o.qA) - (b.o.qB + b.o.qA); })[0], p = pick("pat", false), t = R.slice().sort(function (a, b) { return b.s1.tight - a.s1.tight; })[0];
      document.getElementById("d-sum").innerHTML = '<ul class="ins" style="margin-top:10px"><li>Menos coste total: ' + nm(c) + " (" + eur(c.coste) + ").</li><li>Cuota más baja: " + nm(q) + " (" + eur(q.o.qB + q.o.qA) + " al mes).</li><li>Más patrimonio en 2031: " + nm(p) + " (" + eur(p.pat) + ").</li><li>Mejor si falla un sueldo: " + nm(t) + " (mes más apretado " + eur(t.s1.tight) + ").</li></ul><p class=\"muted small cn\">Sombreado gris: el mejor valor de cada fila. Edita los números de cada opción o añade las ofertas de los bancos: se recalcula al momento. «Usar esta» la aplica a todo el plan.</p>";
    }
    function sims() {
      Z.ex = num("z-ex"); Z.lump = num("z-lump"); Z.ly = Math.max(1, num("z-ly")); Z.com = num("z-com"); Z.r = num("z-r"); H0.rent = Z.r; PY.saveH(H0); Z.tax = num("z-tax"); Z.T = Math.max(1, Math.min(H0.plazo, num("z-T"))); save("plan_sim", Z);
      var base = scen(null), H = base.H, cap = H.cap, tae = H.tae, pl = H.plazo, h = "";
      var A0 = amort(cap, tae, pl, 0, 0, 0, "plazo"), A1 = amort(cap, tae, pl, Z.ex, Z.lump, Z.ly, Z.mode), com = Z.lump * Z.com / 100, ahorro = A0.it - A1.it - com, acorta = (A0.n - A1.n) / 12, i, k;
      var ys = []; for (i = 0; i <= pl; i++) ys.push(i === 0 ? "Inicio" : "Año " + i);
      var kA = '<div class="kpis">' + CH.kp("Intereses que te ahorras", eur(ahorro), ahorro > 0 ? "pos" : "", "de " + eur(A0.it) + " a " + eur(A1.it)) + CH.kp("Terminas antes", f1(acorta.toFixed(1)) + " años", "pos", "en " + lab(H.ent + A1.n - 1) + " en vez de " + lab(H.ent + A0.n - 1)) + "</div>" +
        CH.lines(ys, [{ n: "Sin pagos extra", c: C_GR, v: [cap].concat(A0.by).map(Math.round), nodots: true }, { n: "Con tus pagos extra", c: C_POS, v: [cap].concat(A1.by).map(Math.round), nodots: true }], { names: ys, w: 700, h: 220, half: true, aria: "Deuda pendiente" }) + CH.legend([["Sin pagos extra", C_GR], ["Con tus pagos extra", C_POS]]);
      var T = Z.T, rm = Z.r / 1200, fv = 0, put = 0;
      for (k = 1; k <= T * 12; k++) { fv = fv * (1 + rm) + Z.ex; put += Z.ex; if (Z.lump && k === Z.ly * 12) { fv += Z.lump; put += Z.lump; } }
      var gain = Math.max(0, fv - put), net = fv - gain * Z.tax / 100, dA = A1.by[T - 1] === undefined ? 0 : A1.by[T - 1], dB = A0.by[T - 1] === undefined ? 0 : A0.by[T - 1];
      var posA = -dA - com, posB = net - dB, dif = posB - posA, beNeed = Z.tax >= 100 ? 0 : tae / (1 - Z.tax / 100);
      var kB = '<div class="kpis">' + CH.kp("Si amortizas", eur(posA), "", "deuda a " + T + " años: " + eur(dA)) + CH.kp("Si inviertes", eur(posB), posB > posA ? "pos" : "", "cartera neta " + eur(net) + " menos deuda " + eur(dB)) + CH.kp(dif >= 0 ? "Ganas invirtiendo" : "Ganas amortizando", eur(Math.abs(dif)), dif >= 0 ? "pos" : "neg", "a " + T + " años al " + f1(Z.r) + " %") + CH.kp("Rentabilidad necesaria", pc(beNeed, 1), "", "bruta al año para empatar") + "</div>";
      h += '<div class="grid2 sm2"><div><h3 class="h3s">Amortizar antes</h3>' + kA + '<p class="muted small cn">Cada euro que amortizas rinde el TAE de la hipoteca (' + f1(tae) + ' %), sin riesgo. Cuanto antes, más intereses evitas.</p></div><div><h3 class="h3s">Amortizar o invertir</h3>' + kB + '<p class="muted small cn">Mismo dinero en las dos opciones (' + eur(put) + '). Invertir compensa solo si la cartera rinde más de ' + pc(beNeed, 1) + ' bruto al año de forma sostenida. Es una estimación, no una promesa.' + (Z.r === 0 ? ' Con rentabilidad 0 % invertir nunca compensa: pon una rentabilidad en la casilla de arriba.' : '') + '</p></div></div>';
      document.getElementById("d-sim").innerHTML = h;
      var need = PE + GE, ucs = [0, 25000, 50000, 75000, 100000, 125000], c0 = base.M.cart0;
      var dr = ucs.map(function (u) { var cb = Math.max(0, need - H.capA - u); return { u: u, cb: cb, s: scen({ H: { cap: cb, uc: u } }), ok: u <= c0 }; });
      var bp = Math.max.apply(null, dr.filter(function (x) { return x.ok; }).map(function (x) { return x.s.pat; }));
      var td = dr.map(function (x) { var s = x.s; return "<tr><td>" + eur(x.u) + (x.ok ? "" : "*") + '</td><td class="num">' + eur(x.cb) + '</td><td class="num">' + eur(s.qB) + '</td><td class="num">' + eur(s.cartE) + '</td><td class="num' + (x.ok && s.pat === bp ? " best" : "") + '">' + eur(s.pat) + "</td></tr>"; }).join("");
      var pz = [15, 20, 25, 30].map(function (p) { return { p: p, s: scen({ H: { plazo: p } }) }; }), bpz = Math.max.apply(null, pz.map(function (x) { return x.s.pat; }));
      var tp = pz.map(function (x) { return "<tr><td>" + x.p + " años</td>" + '<td class="num">' + eur(x.s.qB) + '</td><td class="num">' + eur(x.s.it) + '</td><td class="num">' + eur(x.s.tight) + '</td><td class="num' + (x.s.pat === bpz ? " best" : "") + '">' + eur(x.s.pat) + "</td></tr>"; }).join("");
      var ing0b = base.M.ing0, sh = [["Ingresos −10 %", { ingf: 0.9 }], ["Ingresos −20 %", { ingf: 0.8 }], ["Gastos +300 € al mes", { gx: 300 }], ["Cartera −25 %", { cartf: 0.75 }], ["Entrega 6 meses tarde", { H: { ent: H.ent + 6, fin: H.fin + 6 } }], ["Todo a la vez: tipo +2, ingresos −10 %, gastos +200", { H: { tae: tae + 2 }, ingf: 0.9, gx: 200 }]];
      var tr = sh.map(function (x) { var s = scen(x[1]), k2 = s.pct > 45 || s.tight < -500 ? 0 : s.pct > 40 || s.tight < 0 ? 1 : 2; return "<tr><td>" + x[0] + '</td><td class="num">' + eur(s.tight) + '</td><td class="num">' + eur(s.pat) + '</td><td class="num">' + (s.pat - base.pat >= 0 ? "+" : "") + eur(s.pat - base.pat) + '</td><td class="num">' + dot(k2) + (k2 === 2 ? "Aguanta" : k2 === 1 ? "Justo" : "No aguanta") + "</td></tr>"; }).join("");
      document.getElementById("d-cp").innerHTML = '<div class="grid2 sm2"><div class="card"><div class="chead"><h2>Cuánta cartera poner</h2></div><div class="table-wrap"><table><thead><tr><th>Cartera</th><th class="num">Hipoteca</th><th class="num">Cuota</th><th class="num">Te queda</th><th class="num">En 2031</th></tr></thead><tbody>' + td + "</tbody></table></div>" +
        '<p class="muted small cn">Patrimonio a fin de 2031 con la cartera al ' + f1(Z.r) + ' % anual y el préstamo familiar de ' + eur(H.capA) + '. Usar menos cartera deja más colchón; usar más baja la cuota. *Más de lo que tienes (' + eur(c0) + ").</p></div>" +
        '<div class="card"><div class="chead"><h2>Plazo de la hipoteca</h2></div><div class="table-wrap"><table><thead><tr><th>Plazo</th><th class="num">Cuota</th><th class="num">Intereses</th><th class="num">Mes apretado</th><th class="num">En 2031</th></tr></thead><tbody>' + tp + '</tbody></table></div><p class="muted small cn">Más corto: menos intereses y más cuota. Más largo: más margen, y puedes amortizar cuando quieras.</p></div></div>' +
        '<details class="how"><summary>Más pruebas de estrés sobre la opción en uso</summary><div class="table-wrap"><table><thead><tr><th>Escenario</th><th class="num">Mes más apretado</th><th class="num">Patrimonio 2031</th><th class="num">Frente al plan</th><th class="num">Resultado</th></tr></thead><tbody>' + tr + "</tbody></table></div></details>";
      document.getElementById("cp-txt").textContent = "Compra de vivienda nueva de " + eur(PRECIO) + ". Hipoteca de " + eur(cap) + " a " + pl + " años (" + pc(cap / PRECIO * 100, 0) + " del precio). Ingresos del hogar: " + eur(ing0b) + " al mes. Firma de la hipoteca: " + lab(H.ent) + ".";
    }
    function all() { rows(); sims(); }
    vd.addEventListener("input", function (e) {
      var id = e.target.id;
      if (/^o-\d/.test(id)) { eRead(); all(); } else if (id === "z-r") all(); else if (/^z-/.test(id)) sims();
      else if (/^h-/.test(id)) { H0 = PY.loadH(); H0.cost = num("h-cost"); var u = String(document.getElementById("h-uc").value).trim(); H0.uc = u === "" ? null : num("h-uc"); PY.saveH(H0); all(); }
    });
    vd.addEventListener("change", function (e) { var id = e.target.id; if (id === "h-ent" || id === "h-fin") { H0 = PY.loadH(); H0[id === "h-ent" ? "ent" : "fin"] = +e.target.value; PY.saveH(H0); all(); } });
    vd.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button"); if (!b) return;
      if (b.id === "o-add") { if (ESC.length < 5) { eRead(); ESC.push({ n: "Oferta " + (ESC.length + 1), cb: 150000, tae: 3.5, pl: 25, cf: 0, pf: 5, vin: 0, ap: 0 }); save("plan_esc27", ESC); decidir(host); } return; }
      if (b.hasAttribute("data-del")) { eRead(); ESC.splice(+b.getAttribute("data-del"), 1); save("plan_esc27", ESC); decidir(host); return; }
      if (b.hasAttribute("data-use")) { eRead(); var x = ESC[+b.getAttribute("data-use")], H2 = PY.loadH(); H2.cap = x.cb; H2.tae = x.tae; H2.plazo = x.pl; H2.capA = x.cf; H2.plazoA = x.pf; H2.uc = null; H2.cost = H0.cost; PY.saveH(H2); decidir(host); return; }
      if (b.id === "cp-btn") { var t = document.getElementById("cp-txt").textContent; try { navigator.clipboard.writeText(t); b.textContent = "Copiado"; } catch (er) { b.textContent = "Selecciona y copia el texto"; } return; }
      var m = b.closest("#z-mode"); if (m) { Z.mode = b.getAttribute("data-v"); Array.prototype.forEach.call(m.children, function (x2) { x2.classList.toggle("on", x2 === b); }); sims(); }
    });
    all();
    if (CH.tipOn) CH.tipOn();
  }

  function page(host, sub, S2) {
    S = S2;
    if (sub === "decidir") decidir(host); else plan(host);
  }
  return { page: page };
};
