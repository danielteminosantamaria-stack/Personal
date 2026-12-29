/* Vivienda: resumen del plan, alternativas de financiación y simulador (amortizar, estrés, cuánta cartera usar).
   Usa el modelo único de proyeccion.js (model con overrides), así que todo cuadra con Patrimonio y Próximos años. */
window.PlanVivienda = function (U, PY) {
  "use strict";
  var esc = U.esc, eur = U.eur, pc = U.pc, sum = U.sum, store = U.store, save = U.save, CH = U.charts;
  var MN = PY.MN, qH = PY.qH, PE = PY.PE, GE = PY.GE;
  var C_POS = "#1f7a4d", C_NEG = "#c2570f", C_A = "#2a5ca8", C_G = "#f2a600", C_V = "#6a4ce2", C_GR = "#9aa3b2", C_B = "#00b894";
  var S = null;
  function at(s) { return esc(s).replace(/\n/g, "&#10;"); }
  function num(id) { var e = document.getElementById(id); return e ? (parseFloat(String(e.value).replace(",", ".")) || 0) : 0; }
  function field(id, label, val, hint) { return '<div><label for="' + id + '">' + label + '</label><input id="' + id + '" inputmode="decimal" value="' + esc(val) + '"' + (hint ? ' title="' + esc(hint) + '"' : "") + "></div>"; }
  function card(title, body, note, ctl) { return '<div class="card"><div class="chead"><h2>' + title + '</h2><div class="ctl">' + (ctl || "") + "</div></div>" + body + (note ? '<p class="muted small cn">' + note + "</p>" : "") + "</div>"; }
  function lab(i) { return MN[i % 12] + " " + (2027 + Math.floor(i / 12)); }
  function tabs(act) {
    return '<div class="mtabs" role="tablist">' + [["resumen", "Resumen"], ["simulador", "Simulador"], ["flujo", "Flujo de pagos"], ["split", "Hipoteca split"], ["finanzas", "Impacto en finanzas"]].map(function (t) {
      return '<a role="tab" href="#/vivienda/' + t[0] + '" class="' + (t[0] === act ? "on" : "") + '">' + t[1] + "</a>"; }).join("") + "</div>";
  }
  function head() { return '<div class="phead"><small>Planes</small><h1>Vivienda 17G · Torres Dúo Bulevar</h1><p>Cómo pagas el piso, de dónde sale el dinero y qué pasa si cambian los tipos, los ingresos o la entrega.</p></div>'; }
  function dot(k) { return '<span style="color:' + (k === 2 ? C_POS : k === 1 ? "#b97800" : C_NEG) + ';font-weight:700">' + (k === 2 ? "✓" : k === 1 ? "!" : "✗") + "</span> "; }

  function scen(ov) {
    var M = PY.model(S, ov), m = M.m, H = M.H, e = H.ent, i, mn = 1e12, ing = M.ing0;
    for (i = e; i < 60; i++) mn = Math.min(mn, m[i].ahorro);
    return { M: M, m: m, H: H, qB: M.qB, qA: M.qA, ing: ing, tight: mn, a30: sum(m.slice(36, 48).map(function (a) { return a.ahorro; })) / 12, pat: m[59].pat, deuda: m[59].deuda, cartE: m[e].cart, uc: M.uc,
      it: M.qB * H.plazo * 12 - H.cap, pct: ing ? (M.qB + M.qA) / ing * 100 : 0, pct2: ing ? M.qB / ing * 100 : 0, vida: M.R.vida };
  }
  function escList() {
    var E = store("plan_esc27", null);
    if (!E || !E.length) E = [{ n: "Split familiar", cb: 150000, tae: 3, pl: 25, cf: 100000, pf: 5 }, { n: "Solo banco", cb: 250000, tae: 3, pl: 30, cf: 0, pf: 5 }, { n: "Banco y familiar a 10 años", cb: 200000, tae: 3, pl: 25, cf: 50000, pf: 10 }];
    return E;
  }
  function ovE(e) { return { H: { cap: e.cb, tae: e.tae, plazo: e.pl, capA: e.cf, plazoA: e.pf, uc: null } }; }

  /* ------------------------------------------------------------------ RESUMEN */
  function resumen(host) {
    var P = PY.loadP(), base = scen(null), H = base.H, e = H.ent, need = PE + GE, ahAct = P.cart + P.eme, h = "";
    var cq = PY.cuotas(S), pend = cq.pendC, falta = pend + need, resto = Math.max(0, need - H.cap - H.capA - base.uc);
    h += '<div class="kpis">' + CH.kp("Precio del piso", eur(374000), "", "garaje y trastero incluidos") + CH.kp("Te falta por pagar", eur(falta), "neg", cq.pend + " cuotas (" + eur(pend) + ") + escritura (" + eur(PE) + ") + gastos (~" + eur(GE) + ")") +
      CH.kp("Cuota de la hipoteca", eur(base.qB + base.qA), base.pct <= 35 ? "pos" : "neg", pc(base.pct, 0) + " de tus ingresos" + (base.qA ? " (incluye " + eur(base.qA) + " a la familia)" : "")) +
      CH.kp("Patrimonio a fin de 2031", eur(base.pat), "pos", "cartera, ahorro y piso menos deuda") + "</div>";

    // de dónde sale el dinero
    var segs = [{ n: "Hipoteca del banco", v: H.cap, c: C_B }, { n: "Préstamo familiar", v: H.capA, c: C_G }, { n: "Tu cartera", v: base.uc, c: C_A }, { n: "Del ahorro de estos meses", v: resto, c: C_GR }].filter(function (x) { return x.v > 0; });
    var tot = sum(segs.map(function (x) { return x.v; })) || 1;
    var bar = '<div class="ybar">' + segs.map(function (s) { return '<span style="width:' + (s.v / tot * 100).toFixed(2) + "%;background:" + s.c + '" data-tip="' + at(s.n + ": " + eur(s.v) + " (" + pc(s.v / tot * 100, 0) + ")") + '" tabindex="0"></span>'; }).join("") + "</div>";
    var lst = segs.map(function (s) { return '<div class="hb"><span>' + esc(s.n) + '</span><div class="t"><span style="width:' + (s.v / tot * 100).toFixed(1) + "%;background:" + s.c + '"></span></div><em>' + eur(s.v) + " · " + pc(s.v / tot * 100, 0) + "</em></div>"; }).join("");
    var c1 = card("De dónde sale el dinero de la escritura", bar + lst, "Escritura de " + eur(PE) + " más ~" + eur(GE) + " de gastos en " + lab(e) + ". Las " + cq.pend + " cuotas que quedan (" + eur(pend) + ") salen de tus ingresos hasta " + lab(P.mm - 1) + ".");

    // semáforo
    var tae2 = scen({ H: { tae: H.tae + 2 } }), s1 = scen({ ingf: (base.M.ing0 - P.s2) / base.M.ing0 }), ch = [];
    var colch = 6 * (base.vida + base.qB + base.qA + H.cost);
    ch.push([base.pct <= 35 ? 2 : base.pct <= 40 ? 1 : 0, "Esfuerzo: la cuota es el " + pc(base.pct, 0) + " de tus ingresos (el banco suele pedir menos del 35 %)."]);
    ch.push([base.tight >= ahAct ? 2 : base.tight >= 0 ? 1 : 0, "Mes más apretado desde la escritura: te quedan " + eur(base.tight) + " para ahorrar, frente a " + eur(ahAct) + " que ahorras ahora."]);
    ch.push([base.cartE >= colch ? 2 : base.cartE >= colch / 2 ? 1 : 0, "Colchón: tras la escritura tu cartera es de " + eur(base.cartE) + ", y seis meses de vida y cuotas son " + eur(colch) + "."]);
    ch.push([tae2.pct <= 40 ? 2 : tae2.pct <= 45 ? 1 : 0, "Si el tipo sube 2 puntos (" + String(H.tae + 2).replace(".", ",") + " %), la cuota pasa a " + eur(tae2.qB + tae2.qA) + " y es el " + pc(tae2.pct, 0) + " de tus ingresos."]);
    ch.push([s1.tight >= 0 ? 2 : s1.tight >= -500 ? 1 : 0, "Con un solo sueldo, el mes más apretado sería de " + eur(s1.tight) + (s1.tight < 0 ? ": habría que tirar de la cartera." : ": llegas sin tocar la cartera.")]);
    var nOk = ch.filter(function (x) { return x[0] === 2; }).length;
    var c2 = card("¿Aguanta tu plan?", '<ul class="ins">' + ch.map(function (x) { return "<li>" + dot(x[0]) + x[1] + "</li>"; }).join("") + "</ul>", nOk + " de " + ch.length + " comprobaciones en verde. Las pruebas completas están en el Simulador.");
    h += '<div class="grid2">' + c1 + c2 + "</div>";

    // calendario
    var ev = [[0, "Hoy", "Has pagado " + eur(cq.pagado) + " (reserva, firma y " + cq.pag + " de 24 cuotas)" + (S.M && S.M.nombres ? ". Datos de la hoja hasta " + S.M.nombres[S.cer - 1] : "")], [P.mm - 1, lab(P.mm - 1), "Última cuota de obra de " + eur(P.mens) + ". Desde entonces dejas de pagarla"], [e, lab(e), "Escritura y llaves: " + eur(PE + GE) + ", de los que financias " + eur(H.cap + H.capA) + " y pones " + eur(base.uc) + " de cartera"], [H.fin, lab(H.fin), "Último mes de alquiler (" + eur(P.alq) + ")"]];
    if (H.capA > 0) ev.push([e + H.plazoA * 12, lab(e + H.plazoA * 12), "Terminas de devolver el préstamo familiar. Se liberan " + eur(base.qA) + " al mes"]);
    ev.push([e + H.plazo * 12, lab(e + H.plazo * 12), "Última cuota de la hipoteca"]);
    ev.sort(function (a, b) { return a[0] - b[0]; });
    h += card("Calendario del plan", '<div class="table-wrap"><table><thead><tr><th>Cuándo</th><th>Qué pasa</th></tr></thead><tbody>' + ev.map(function (r) { return "<tr><td>" + r[1] + "</td><td>" + r[2] + "</td></tr>"; }).join("") + "</tbody></table></div>", "Las fechas salen de los supuestos de «Hipoteca y ahorro». Cámbialos allí o prueba otras opciones más abajo.");

    // patrimonio
    var lb = base.m.map(function (o, i) { return lab(i); });
    var ct = card("Cómo evoluciona tu dinero con este plan", CH.lines(lb, [{ n: "Patrimonio neto", c: C_POS, v: base.m.map(function (o) { return Math.round(o.pat); }), nodots: true }, { n: "Cartera", c: C_A, v: base.m.map(function (o) { return Math.round(o.cart); }), nodots: true }, { n: "Deuda de la hipoteca", c: C_NEG, v: base.m.map(function (o) { return Math.round(o.deuda); }), nodots: true }], { names: lb, aria: "Patrimonio, cartera y deuda" }) +
      CH.legend([["Patrimonio neto", C_POS], ["Cartera", C_A], ["Deuda de la hipoteca", C_NEG]]), "La cartera baja en " + lab(e) + " por lo que uses como entrada. El patrimonio suma cartera, ahorro acumulado y valor del piso menos la deuda.");
    h += ct;

    // alternativas
    var E = escList(), cols = [{ n: "Tu plan actual", s: base, cur: true }];
    E.forEach(function (x, j) { if (x.cb === H.cap && x.tae === H.tae && x.pl === H.plazo && x.cf === H.capA && x.pf === H.plazoA) return; cols.push({ n: x.n || "Escenario", s: scen(ovE(x)), e: x, j: j }); });
    function best(k, min) { var v = cols.map(function (c) { return c.s[k]; }), b = min ? Math.min.apply(null, v) : Math.max.apply(null, v); var same = v.every(function (x) { return Math.abs(x - v[0]) < 1; }); return function (c) { return !same && c.s[k] === b && cols.length > 1 ? " best" : ""; }; }
    var rows = [["Hipoteca del banco", function (c) { return eur(c.s.H.cap); }, null], ["Préstamo familiar", function (c) { return c.s.H.capA ? eur(c.s.H.capA) + " a " + c.s.H.plazoA + " años" : "sin tramo"; }, null], ["Cuota total", function (c) { return eur(c.s.qB + c.s.qA); }, null], ["Cuota sobre tus ingresos", function (c) { return pc(c.s.pct, 0); }, best("pct", true)],
      ["Cartera que usas", function (c) { return eur(c.s.uc); }, best("uc", true)], ["Intereses del banco", function (c) { return eur(c.s.it); }, best("it", true)], ["Mes más apretado", function (c) { return eur(c.s.tight); }, best("tight", false)], ["Ahorro al mes en 2030", function (c) { return eur(c.s.a30); }, best("a30", false)], ["Cartera tras la escritura", function (c) { return eur(c.s.cartE); }, best("cartE", false)], ["Deuda a fin de 2031", function (c) { return eur(c.s.deuda); }, best("deuda", true)], ["Patrimonio a fin de 2031", function (c) { return eur(c.s.pat); }, best("pat", false)]];
    var tb = '<div class="table-wrap"><table class="etab"><thead><tr><th></th>' + cols.map(function (c, i) { return '<th class="num">' + esc(c.n) + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.map(function (r) { return "<tr><td>" + r[0] + "</td>" + cols.map(function (c) { return '<td class="num' + (r[2] ? r[2](c) : "") + '">' + r[1](c) + "</td>"; }).join("") + "</tr>"; }).join("") + '</tbody><tfoot><tr><td></td>' + cols.map(function (c) { return '<td class="num">' + (c.cur ? "En uso" : '<button class="btn ghost" type="button" data-use="' + c.j + '">Usar este</button>') + "</td>"; }).join("") + "</tr></tfoot></table></div>";
    var win = cols.slice().sort(function (a, b) { return b.s.pat - a.s.pat; })[0], low = cols.slice().sort(function (a, b) { return a.s.pct - b.s.pct; })[0];
    h += card("Alternativas de financiación", tb, "Sombreado gris: el mejor valor de cada fila. Con tus supuestos, «" + esc(win.n) + "» deja más patrimonio en 2031 y «" + esc(low.n) + "» es la que menos cuota pide. Edita los escenarios en «Hipoteca y ahorro». «Usar este» lo aplica a todo el plan.");
    host.innerHTML = head() + tabs("resumen") + '<div id="vr">' + h + "</div>";
    document.getElementById("vr").addEventListener("click", function (ev2) {
      var b = ev2.target.closest && ev2.target.closest("[data-use]"); if (!b) return;
      var x = E[+b.getAttribute("data-use")], H2 = PY.loadH(); H2.cap = x.cb; H2.tae = x.tae; H2.plazo = x.pl; H2.capA = x.cf; H2.plazoA = x.pf; H2.uc = null; PY.saveH(H2); resumen(host);
    });
    if (CH.tipOn) CH.tipOn();
  }

  /* ------------------------------------------------------------------ SIMULADOR */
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
  function simulador(host) {
    var P = PY.loadP(), H0 = PY.loadH();
    var Z = store("plan_sim", null); if (!Z || Z.v !== 1) Z = { v: 1, ex: 200, lump: 20000, ly: 3, mode: "plazo", r: 5, tax: 19, T: 10, com: 0 };
    var inp = '<div class="form sm">' + field("z-ex", "Pago extra cada mes a la hipoteca (€)", Z.ex) + field("z-lump", "Pago extra único (€)", Z.lump) + field("z-ly", "Lo haces en el año n de la hipoteca", Z.ly) + field("z-com", "Comisión de amortización (%)", Z.com, "En hipotecas fijas puede ser del 0 al 2 %, en variables suele ser menos. Mira tu contrato") +
      field("z-r", "Rentabilidad si lo inviertes (% al año)", Z.r) + field("z-tax", "Impuesto sobre la ganancia (%)", Z.tax, "El ahorro en España tributa entre el 19 y el 28 %") + field("z-T", "Horizonte de la comparación (años)", Z.T) +
      '<div><label>Pago único: qué reduces</label><div class="seg" id="z-mode"><button type="button" data-v="plazo" class="' + (Z.mode === "plazo" ? "on" : "") + '">Plazo</button><button type="button" data-v="cuota" class="' + (Z.mode === "cuota" ? "on" : "") + '">Cuota</button></div></div></div>';
    host.innerHTML = head() + tabs("simulador") + '<div id="vz">' + card("Tu hipoteca de partida", '<p class="muted small cn" id="z-base"></p>' + inp, "El banco, el TAE y el plazo son los de tu plan (" + "cámbialos en «Hipoteca y ahorro»). Lo que pongas aquí no modifica el resto de la web.") + '<div id="z-out"></div></div>';
    var out = document.getElementById("z-out");
    function run() {
      Z.ex = num("z-ex"); Z.lump = num("z-lump"); Z.ly = Math.max(1, num("z-ly")); Z.com = num("z-com"); Z.r = num("z-r"); Z.tax = num("z-tax"); Z.T = Math.max(1, Math.min(H0.plazo, num("z-T"))); save("plan_sim", Z);
      var base = scen(null), H = base.H, h = "", cap = H.cap, tae = H.tae, pl = H.plazo;
      document.getElementById("z-base").textContent = "Hipoteca de " + eur(cap) + " al " + String(tae).replace(".", ",") + " % a " + pl + " años: cuota de " + eur(base.qB) + " al mes.";
      // A. amortización anticipada
      var A0 = amort(cap, tae, pl, 0, 0, 0, "plazo"), A1 = amort(cap, tae, pl, Z.ex, Z.lump, Z.ly, Z.mode), com = Z.lump * Z.com / 100, ahorro = A0.it - A1.it - com, acorta = (A0.n - A1.n) / 12;
      var kA = '<div class="kpis">' + CH.kp("Intereses que te ahorras", eur(ahorro), ahorro > 0 ? "pos" : "", "de " + eur(A0.it) + " a " + eur(A1.it) + (com ? ", tras " + eur(com) + " de comisión" : "")) + CH.kp("Terminas antes", acorta.toFixed(1).replace(".", ",") + " años", "pos", "en " + lab(H.ent + A1.n - 1) + " en vez de " + lab(H.ent + A0.n - 1)) +
        CH.kp("Cuota después del pago único", eur(A1.qEnd), "", Z.mode === "cuota" ? "bajas la cuota y mantienes el plazo" : "mantienes la cuota y acortas el plazo") + CH.kp("Dinero extra aportado", eur(Z.ex * A1.n + Z.lump), "", "para ahorrar " + eur(ahorro) + " de intereses") + "</div>";
      var ys = [], i; for (i = 0; i <= pl; i++) ys.push(i === 0 ? "Inicio" : "Año " + i);
      var d0 = [cap].concat(A0.by).map(Math.round), d1 = [cap].concat(A1.by).map(Math.round);
      h += card("Amortizar antes: cuánto ahorras y cuánto acortas", kA + CH.lines(ys, [{ n: "Sin pagos extra", c: C_GR, v: d0, nodots: true }, { n: "Con tus pagos extra", c: C_POS, v: d1, nodots: true }], { names: ys, aria: "Deuda pendiente" }) + CH.legend([["Sin pagos extra", C_GR], ["Con tus pagos extra", C_POS]]), "Cada euro que amortizas te «rinde» el TAE de la hipoteca (" + String(tae).replace(".", ",") + " %), sin riesgo y sin impuestos. Cuanto antes lo hagas, más intereses evitas.");

      // B. amortizar vs invertir
      var T = Z.T, rm = Z.r / 1200, fv = 0, put = 0, k;
      for (k = 1; k <= T * 12; k++) { fv = fv * (1 + rm) + Z.ex; put += Z.ex; if (Z.lump && k === Z.ly * 12) { fv += Z.lump; put += Z.lump; } }
      var gain = Math.max(0, fv - put), net = fv - gain * Z.tax / 100, dA = A1.by[T - 1] === undefined ? 0 : A1.by[T - 1], dB = A0.by[T - 1] === undefined ? 0 : A0.by[T - 1];
      var posA = -dA - com, posB = net - dB, dif = posB - posA;
      var beNeed = Z.tax >= 100 ? 0 : tae / (1 - Z.tax / 100);
      var kB = '<div class="kpis">' + CH.kp("Si amortizas", eur(posA), "", "deuda pendiente a " + T + " años: " + eur(dA)) + CH.kp("Si inviertes", eur(posB), posB > posA ? "pos" : "", "cartera neta " + eur(net) + " menos deuda " + eur(dB)) + CH.kp(dif >= 0 ? "Ganas invirtiendo" : "Ganas amortizando", eur(Math.abs(dif)), dif >= 0 ? "pos" : "neg", "a " + T + " años con un " + String(Z.r).replace(".", ",") + " % anual") + CH.kp("Rentabilidad necesaria", pc(beNeed, 1), "", "bruta al año para empatar con amortizar") + "</div>";
      h += card("Amortizar o invertir", kB, "Las dos opciones mueven el mismo dinero (" + eur(put) + "). Invertir solo compensa si la cartera rinde más de " + pc(beNeed, 1) + " bruto al año de forma sostenida, porque amortizar da " + String(tae).replace(".", ",") + " % seguro. Con la rentabilidad que pongas arriba el resultado es una estimación, no una promesa.");

      // C. estrés
      var ing0 = base.M.ing0, pls = [
        ["Tu plan", null], ["Tipo +1 punto", { H: { tae: tae + 1 } }], ["Tipo +2 puntos", { H: { tae: tae + 2 } }], ["Tipo +3 puntos", { H: { tae: tae + 3 } }],
        ["Ingresos −10 %", { ingf: 0.9 }], ["Ingresos −20 %", { ingf: 0.8 }], ["Pierdes un sueldo", { ingf: (ing0 - P.s2) / ing0 }], ["Gastos +300 € al mes", { gx: 300 }],
        ["Cartera −25 %", { cartf: 0.75 }], ["Entrega 6 meses tarde", { H: { ent: H.ent + 6, fin: H.fin + 6 } }], ["Todo a la vez: tipo +2, ingresos −10 %, gastos +200", { H: { tae: tae + 2 }, ingf: 0.9, gx: 200 }]];
      var sr = pls.map(function (p) { var s = scen(p[1]); return { n: p[0], s: s }; }), b0 = sr[0].s, ahAct = P.cart + P.eme;
      function sem(s) { var k = s.pct > 45 || s.tight < -500 ? 0 : s.pct > 40 || s.tight < 0 ? 1 : 2; return dot(k) + (k === 2 ? "Aguanta" : k === 1 ? "Justo" : "No aguanta"); }
      var tr = sr.map(function (x) { var s = x.s; return "<tr><td>" + esc(x.n) + '</td><td class="num">' + eur(s.qB + s.qA) + '</td><td class="num">' + pc(s.pct, 0) + '</td><td class="num">' + eur(s.tight) + '</td><td class="num">' + eur(s.pat) + '</td><td class="num">' + (x.n === "Tu plan" ? "" : (s.pat - b0.pat >= 0 ? "+" : "") + eur(s.pat - b0.pat)) + '</td><td class="num">' + sem(s) + "</td></tr>"; }).join("");
      h += card("Pruebas de estrés: qué pasa si salen mal las cosas", '<div class="table-wrap"><table><thead><tr><th>Escenario</th><th class="num">Cuota</th><th class="num">% de ingresos</th><th class="num">Mes más apretado</th><th class="num">Patrimonio 2031</th><th class="num">Frente a tu plan</th><th class="num">Resultado</th></tr></thead><tbody>' + tr + "</tbody></table></div>",
        "Aguanta: cuota por debajo del 40 % de tus ingresos y todos los meses con ahorro positivo. Justo: algún mes en negativo o cuota entre el 40 y el 45 %. Los tipos solo suben si la hipoteca es variable o se revisa. Hoy ahorras " + eur(ahAct) + " al mes.");

      // D. cuánta cartera usar
      var need = PE + GE, ucs = [0, 25000, 50000, 75000, 100000, 125000], c0 = base.M.cart0;
      var dr = ucs.map(function (u) { var cb = Math.max(0, need - H.capA - u), s = scen({ H: { cap: cb, uc: u, rent: Z.r } }); return { u: u, cb: cb, s: s, ok: u <= c0 }; });
      var bp = Math.max.apply(null, dr.filter(function (x) { return x.ok; }).map(function (x) { return x.s.pat; }));
      var td = dr.map(function (x) { var s = x.s; return "<tr><td>" + eur(x.u) + (x.ok ? "" : " (más que tu cartera)") + '</td><td class="num">' + eur(x.cb) + '</td><td class="num">' + eur(s.qB) + '</td><td class="num">' + pc(s.pct, 0) + '</td><td class="num">' + eur(s.it) + '</td><td class="num">' + eur(s.cartE) + '</td><td class="num">' + eur(s.a30) + '</td><td class="num' + (x.ok && s.pat === bp ? " best" : "") + '">' + eur(s.pat) + "</td></tr>"; }).join("");
      var cu = CH.vbar(dr.map(function (x) { return eur(x.u); }), [{ n: "Patrimonio a fin de 2031", c: C_POS, v: dr.map(function (x) { return Math.round(x.s.pat); }) }], { labels: true, aria: "Patrimonio según cartera usada" });
      h += card("Cuánta cartera poner y cuánta hipoteca pedir", cu + '<div class="table-wrap"><table><thead><tr><th>Cartera que usas</th><th class="num">Hipoteca</th><th class="num">Cuota banco</th><th class="num">% ingresos</th><th class="num">Intereses</th><th class="num">Cartera que te queda</th><th class="num">Ahorro 2030</th><th class="num">Patrimonio 2031</th></tr></thead><tbody>' + td + "</tbody></table></div>",
        "Con una rentabilidad de la cartera del " + String(Z.r).replace(".", ",") + " % al año (la que pones arriba). Se mantiene el préstamo familiar (" + eur(H.capA) + ") y la hipoteca cubre lo que falta hasta " + eur(need) + ". Usar menos cartera te da más colchón y rentabilidad si la cartera rinde más que el " + String(tae).replace(".", ",") + " % de la hipoteca; usar más baja la cuota. Tu cartera hoy: " + eur(c0) + ".");

      // E. plazo
      var pz = [15, 20, 25, 30].map(function (p) { return { p: p, s: scen({ H: { plazo: p, rent: Z.r } }) }; }), bpz = Math.max.apply(null, pz.map(function (x) { return x.s.pat; }));
      h += card("Plazo de la hipoteca", '<div class="table-wrap"><table><thead><tr><th>Plazo</th><th class="num">Cuota banco</th><th class="num">% ingresos</th><th class="num">Intereses</th><th class="num">Mes más apretado</th><th class="num">Patrimonio 2031</th></tr></thead><tbody>' +
        pz.map(function (x) { return "<tr><td>" + x.p + " años</td>" + '<td class="num">' + eur(x.s.qB) + '</td><td class="num">' + pc(x.s.pct, 0) + '</td><td class="num">' + eur(x.s.it) + '</td><td class="num">' + eur(x.s.tight) + '</td><td class="num' + (x.s.pat === bpz ? " best" : "") + '">' + eur(x.s.pat) + "</td></tr>"; }).join("") + "</tbody></table></div>",
        "Con la cartera rindiendo un " + String(Z.r).replace(".", ",") + " % al año. Un plazo más corto paga menos intereses pero sube la cuota. Un plazo largo te deja margen y puedes amortizar cuando quieras sin cambiar el contrato.");
      out.innerHTML = h; if (CH.tipOn) CH.tipOn();
    }
    document.getElementById("vz").addEventListener("input", function (e) { if (/^z-/.test(e.target.id)) run(); });
    document.getElementById("z-mode").addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (!b) return; Z.mode = b.getAttribute("data-v"); Array.prototype.forEach.call(this.children, function (x) { x.classList.toggle("on", x === b); }); run(); });
    run();
  }

  function page(host, sub, S2) {
    S = S2;
    if (sub === "simulador") simulador(host); else resumen(host);
  }
  return { page: page };
};
