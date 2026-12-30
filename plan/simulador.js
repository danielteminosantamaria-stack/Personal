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
  var EMB = false;
  function tabs(act) {
    if (EMB) return '<div class="ctl vsub"><div class="cg"><small>17G · Torres Dúo Bulevar</small><div class="seg">' + [["vivienda", "Plan", "plan"], ["decidir", "Decidir y simular", "decidir"]].map(function (t) { return '<a href="#/patrimonio/' + t[0] + '" class="' + (t[2] === act ? "on" : "") + '">' + t[1] + "</a>"; }).join("") + "</div></div></div>";
    return '<div class="mtabs" role="tablist">' + [["plan", "Plan"], ["decidir", "Decidir y simular"]].map(function (t) { return '<a role="tab" href="#/vivienda/' + t[0] + '" class="' + (t[0] === act ? "on" : "") + '">' + t[1] + "</a>"; }).join("") + "</div>";
  }
  function head(sub) { return EMB ? "" : '<div class="phead"><small>Planes</small><h1>Vivienda 17G · Torres Dúo Bulevar</h1><p>' + sub + "</p></div>"; }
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
    var hasta = S.M && S.M.nombres ? S.M.nombres[S.cer - 1].slice(0, 3) + " 2026" : "";
    h += '<div class="kpis">' + CH.kp("Pagado hasta hoy", eur(cq.pagado), "", "reserva, firma y " + cq.pag + " de 24 cuotas") + CH.kp("Te falta por pagar", eur(falta), "neg", cq.pend + " cuotas (" + eur(pend) + ") + escritura (" + eur(PE) + ") + gastos (~" + eur(GE) + ")") +
      CH.kp("Cuota de la hipoteca", eur(base.qB + base.qA), base.pct <= 35 ? "pos" : "neg", pc(base.pct, 0) + " de tus ingresos" + (base.qA ? " (incluye " + eur(base.qA) + " a la familia)" : "")) +
      CH.kp("Patrimonio a fin de 2031", eur(base.pat), "pos", "cartera, ahorro y piso menos deuda, con la cartera al " + f1(H.rent || 0) + " % anual") + "</div>";

    var segsAll = [{ n: "Hipoteca del banco", v: H.cap, c: C_B }, { n: "Préstamo familiar (tipo 0 %)", v: H.capA, c: C_G }, { n: "Tu cartera", v: base.uc, c: C_A }, { n: "Del ahorro de estos meses", v: resto, c: C_GR }], segs = segsAll.filter(function (x) { return x.v > 0; });
    var tot = sum(segs.map(function (x) { return x.v; })) || 1;
    var bar = '<div class="ybar">' + segs.map(function (s) { return '<span style="width:' + (s.v / tot * 100).toFixed(2) + "%;background:" + s.c + '" data-tip="' + at(s.n + ": " + eur(s.v) + " (" + pc(s.v / tot * 100, 0) + ")") + '" tabindex="0"></span>'; }).join("") + "</div>";
    var lst = segsAll.map(function (s) { return '<div class="hb"><span>' + esc(s.n) + '</span><div class="t"><span style="width:' + (s.v / tot * 100).toFixed(1) + "%;background:" + s.c + '"></span></div><em>' + (s.v > 0 ? eur(s.v) : "0 € · sin tramo") + " · " + pc(s.v / tot * 100, 0) + "</em></div>"; }).join("");
    var ESCP = escList(), chips = ESCP.map(function (x, i) { var nm = esc(x.n || "Opción " + (i + 1)) + " (" + eur(x.cf) + " familia, " + eur(x.cb) + " banco)"; return sameOpt(x) ? '<span class="pill">En uso: ' + nm + "</span>" : '<button class="btn ghost" type="button" data-use="' + i + '">Usar ' + nm + "</button>"; }).join(" ");
    var c1 = card("De dónde sale el dinero de la escritura", bar + lst + '<p class="muted small" style="margin:12px 0 6px">Cambia el reparto entre familia y banco con una de tus opciones, o ajústalo a tu gusto en <a href="#/patrimonio/decidir">Decidir y simular</a>:</p><div class="chips">' + chips + "</div>", "Escritura de " + eur(PE) + " más ~" + eur(GE) + " de gastos en " + lab(e) + ". Las " + cq.pend + " cuotas que quedan salen de tus ingresos hasta " + lab(P.mm - 1) + ". Según el contrato, los gastos de escritura, registro, AJD e IVA son tuyos; plusvalía y obra nueva los paga la promotora." + (e < P.mm - 1 ? " Ojo: el contrato exige tener pagado todo el precio para recibir las llaves, así que si escrituras antes de esa fecha las " + (P.mm - 1 - e) + " cuotas que queden (" + eur((P.mm - 1 - e) * 2337.5) + ") hay que adelantarlas junto a la escritura." : ""));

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
    ev.push([5, "Jun 2027", "Fin de obra previsto según el contrato (2.º trimestre de 2027). Desde el aviso tienes 30 días para recibir las llaves y formalizar la hipoteca; el plazo máximo de entrega es el 1.er trimestre de 2028", 0]);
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
    host.innerHTML = head("Dónde estás, cuánto te falta y si el plan aguanta. Para cambiar de opción o simular, ve a «Decidir y simular».") + tabs("plan") + '<div id="vp">' + h + "</div>";
    document.getElementById("vp").addEventListener("click", function (ev) { var b = ev.target.closest && ev.target.closest("button[data-use]"); if (!b) return; var x = escList()[+b.getAttribute("data-use")]; if (x) { applyOpt(x); plan(host); } });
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
  function seq(a, b, st) { var o = [], v; for (v = a; v <= b + 1e-9; v += st) o.push(Math.round(v * 100) / 100); return o; }
  var LST = { cb: [seq(0, 300000, 10000), function (v) { return eur(v); }], cf: [seq(0, 200000, 10000), function (v) { return eur(v); }], tae: [seq(1.5, 6, 0.25), function (v) { return f1(v) + " %"; }], pl: [[10, 15, 20, 25, 30, 35], function (v) { return v + " años"; }], pf: [[1, 2, 3, 4, 5, 7, 10, 15], function (v) { return v + " años"; }], vin: [[0, 100, 200, 300, 400, 500, 600, 800, 1000], function (v) { return v ? eur(v) + " al año" : "Sin vinculación"; }], ap: [[0, 0.25, 0.5, 0.75, 1, 1.5, 2], function (v) { return f1(v) + " %"; }] };
  function selF(id, k, cur) { var L = LST[k], vs = L[0].slice(), c = +cur || 0; if (vs.indexOf(c) < 0) { vs.push(c); vs.sort(function (a, b) { return a - b; }); } return '<select id="' + id + '">' + vs.map(function (v) { return '<option value="' + v + '"' + (v === c ? " selected" : "") + ">" + L[1](v) + "</option>"; }).join("") + "</select>"; }
  function rng(id, label, min, max, step, val) { return '<div class="cr"><label class="cl" for="' + id + '">' + label + '</label><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"><span class="cv" id="' + id + '-o"></span></div>'; }
  function badge(c, t) { return '<span class="badge ' + c + '">' + t + "</span>"; }
  function pctCol(p, hi, mid) { return p > hi ? "var(--rd)" : p > mid ? "var(--am)" : "var(--gnd)"; }
  function row(l, v, cls) { return '<div class="row"><span class="rl">' + l + '</span><span class="' + (cls || "rv") + '">' + v + "</span></div>"; }
  function sgn(v) { return (v >= 0 ? "+" : "-") + eur(Math.abs(v)); }
  function dvb(v, mx) { var w = mx ? Math.min(50, Math.abs(v) / mx * 50) : 0; return '<span class="dvb"><i style="' + (v >= 0 ? "left" : "right") + ":50%;width:" + w.toFixed(1) + "%;background:" + (v >= 0 ? C_POS : C_NEG) + '"></i></span>'; }
  function sameOpt(e) { var H = PY.loadH(); return e.cb === H.cap && e.tae === H.tae && e.pl === H.plazo && e.cf === H.capA && e.pf === H.plazoA; }
  function applyOpt(e) { var H2 = PY.loadH(); H2.cap = e.cb; H2.tae = e.tae; H2.plazo = e.pl; H2.capA = e.cf; H2.plazoA = e.pf; H2.uc = null; PY.saveH(H2); }
  function wret(key) { var C = window.CARTERA, nu = 0, de = 0; if (!C || !C.pos) return null; C.pos.forEach(function (p) { if (p[key] != null) { nu += p.v * p[key]; de += p.v; } }); return de ? Math.round(nu / de * 10) / 10 : null; }

  function decidir(host) {
    var P = PY.loadP(), H0 = PY.loadH(), ESC = escList(), ing0 = P.s1 + P.s2 + (P.ex + P.ot) / 12, ingf1 = (ing0 - P.s2) / ing0, need = PE + GE;
    var Z = store("plan_sim", null); if (!Z || Z.v !== 1) Z = { v: 1, ex: 200, lump: 20000, ly: 3, mode: "plazo", r: 5, tax: 19, T: 10, com: 0 };
    var K = store("plan_spl", null); if (!K || K.v !== 1) K = { v: 1, pl: 0, met: "cuota", maxp: 35, mint: 0, col: 3 };
    if (!K.pl) K.pl = [20, 25, 30].indexOf(H0.plazo) >= 0 ? H0.plazo : 25;
    var OPT = [], tmr = null, r3 = wret("r3"), r5 = wret("r5");
    function ovE(e, extra) {
      var o = { H: { cap: e.cb, tae: e.tae, plazo: e.pl, capA: e.cf, plazoA: e.pf, uc: null, cost: PY.loadH().cost + (e.vin || 0) / 12 } }; extra = extra || {};
      if (extra.dtae) o.H.tae += extra.dtae; if (extra.ingf) o.ingf = extra.ingf; return o;
    }
    var inRows = OF.map(function (f) { return "<tr><td>" + f[1] + "</td>" + ESC.map(function (e, i) { return '<td class="num">' + (f[2] ? '<input id="o-' + i + "-" + f[0] + '" value="' + esc(e[f[0]] == null ? "" : e[f[0]]) + '">' : selF("o-" + i + "-" + f[0], f[0], e[f[0]] == null ? 0 : e[f[0]])) + "</td>"; }).join("") + "</tr>"; }).join("");
    var nav = '<div class="qnav">' + [["s-opc", "Opciones y ofertas"], ["s-spl", "Split familiar"], ["s-pesa", "Qué decisión pesa más"], ["s-opt", "Mejor combinación"], ["s-sim", "Amortizar o invertir"], ["s-bus", "Buscar ofertas"]].map(function (x) { return '<button type="button" class="btn ghost" data-go="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div>";
    var rb = '<div class="card rentbar"><div class="chead"><h2>Qué rentabilidad supones para tu cartera</h2></div><div class="rbrow"><div><label for="z-r">Rentabilidad (% al año)</label><input id="z-r" inputmode="decimal" value="' + esc(H0.rent) + '"></div><div class="seg" id="z-pre"><button type="button" data-rent="0">0 %</button>' + (r5 != null ? '<button type="button" data-rent="' + r5 + '">Tu pasado a 5 años (' + f1(r5) + " %)</button>" : "") + (r3 != null ? '<button type="button" data-rent="' + r3 + '">A 3 años (' + f1(r3) + " %)</button>" : "") + '<button type="button" data-rent="7">7 %</button></div></div><p class="muted small cn">Es la misma de Patrimonio y Próximos años. Con 0 % solo cuenta lo que aportas, y entonces siempre compensa usar más cartera y pedir menos banco. Cuanto más alta, más compensa quedarte con la cartera y financiar. Todas las comparaciones de esta pantalla la usan.</p></div>';
    var inp = '<div class="form sm">' + field("z-ex", "Pago extra cada mes a la hipoteca (€)", Z.ex) + field("z-lump", "Pago extra único (€)", Z.lump) + field("z-ly", "Lo haces en el año n de la hipoteca", Z.ly) + field("z-com", "Comisión de amortización (%)", Z.com, "En hipotecas fijas puede ser del 0 al 2 %. Mira tu contrato") +
      field("z-tax", "Impuesto sobre la ganancia (%)", Z.tax, "El ahorro en España tributa entre el 19 y el 28 %") + field("z-T", "Horizonte (años)", Z.T) +
      '<div><label>Pago único: qué reduces</label><div class="seg" id="z-mode"><button type="button" data-v="plazo" class="' + (Z.mode === "plazo" ? "on" : "") + '">Plazo</button><button type="button" data-v="cuota" class="' + (Z.mode === "cuota" ? "on" : "") + '">Cuota</button></div></div></div>';
    var casa = '<details class="how"><summary>Datos de la casa y fechas</summary><div class="form sm">' + field("h-cost", "Comunidad, IBI y seguro del hogar (€ al mes)", H0.cost, "Supuesto: ajústalo con los recibos reales") + field("h-uc", "Cartera que usarías para la casa (€)", H0.uc == null ? "" : H0.uc, "Vacío: lo que falta tras banco y familiar") + selMes("h-ent", "Entrega y firma de hipoteca", H0.ent, 24) + selMes("h-fin", "Último mes de alquiler", H0.fin, 24) + "</div></details>";
    var buscar = '<div class="card"><div class="chead"><h2>Buscar ofertas reales</h2></div><div class="grid2 bq"><div><p class="muted small" style="margin:0 0 6px">Pide a cada banco una oferta por escrito (FEIN) y apunta aquí sus datos como una opción más. Fíjate en:</p><ul class="ins"><li>El TAE con vinculación y cuánto te cuesta al año mantenerla.</li><li>Si el tipo es fijo, mixto o variable, y cuándo se revisa.</li><li>Comisión de apertura y de amortización anticipada.</li><li>Cuánto financia sobre el valor de tasación (lo habitual es hasta el 80 %).</li></ul></div>' +
      '<div><p class="muted small" style="margin:0 0 6px">Con tus datos para rellenar un comparador:</p><div class="copyb" id="cp-txt"></div><p style="margin:8px 0 0"><button class="btn ghost" type="button" id="cp-btn">Copiar datos</button> <a class="btn ghost" href="https://www.helpmycash.com/" target="_blank" rel="noopener">HelpMyCash</a> <a class="btn ghost" href="https://www.iahorro.com/" target="_blank" rel="noopener">iAhorro</a> <a class="btn ghost" href="https://www.bde.es/" target="_blank" rel="noopener">Banco de España</a></p></div></div><p class="muted small cn">Los comparadores se abren en otra pestaña y no se conectan con esta web: no tienen una API abierta. Lo que averigües, anótalo arriba como opción y la web calcula el coste real, el estrés y el patrimonio de cada una.</p></div>';
    var spl = '<div id="s-spl"><div class="card"><div class="chead"><h2>Hipoteca split: familiar y banco</h2></div><div class="ib"><b>Estructura:</b> tramo A, préstamo familiar a tipo 0 % con cuota libre; tramo B, hipoteca del banco. Mueve los deslizadores: cambian la opción «En uso» y todo se recalcula, incluido tu patrimonio en 2031.</div>' +
      '<div class="grid2 sblk"><div><p class="sec2">Tramo A · préstamo familiar (tipo 0 %)</p><div class="blk"><div class="blkt">' + badge("b-tl", "Sin intereses") + " Devolución a la familia</div>" + rng("sp-capA", "Capital tramo A", 0, 200000, 5000, H0.capA) + rng("sp-plazoA", "Plazo de devolución", 1, 15, 1, H0.plazoA) + '<div class="mini"><div><small>Cuota mensual</small><b id="sp-qA">-</b></div><div><small>Fin de la devolución</small><b id="sp-fA">-</b></div></div></div></div>' +
      '<div><p class="sec2">Tramo B · hipoteca del banco</p><div class="blk"><div class="blkt">' + badge("b-bl", "Con intereses") + " Desde la firma</div>" + rng("sp-capB", "Capital tramo B", 0, 300000, 5000, H0.cap) + rng("sp-plazoB", "Plazo hipoteca", 5, 35, 1, H0.plazo) + rng("sp-tae", "TAE hipoteca", 1, 7, 0.1, H0.tae) + '<div class="mini"><div><small>Cartera que pones</small><b id="sp-uc">-</b></div><div><small>Financias del total</small><b id="sp-fin">-</b></div></div></div></div></div>' +
      '<div class="grid2" id="sp-out"></div>' +
      '<p class="sec2">Comparativa de escenarios · familia y banco</p><div class="ctl2"><div class="seg" id="sp-plz"><button type="button" data-p="20">20 años</button><button type="button" data-p="25">25 años</button><button type="button" data-p="30">30 años</button></div><div class="seg" id="sp-met"><button type="button" data-m="cuota">Cuota total</button><button type="button" data-m="pat">Patrimonio 2031</button><button type="button" data-m="int">Intereses del banco</button></div></div>' +
      '<p class="muted small" style="margin:8px 0 10px" id="esc-note"></p><div class="table-wrap"><table id="esc-table" class="esc"></table></div></div></div>';
    host.innerHTML = head("Compara opciones de financiación y ofertas de bancos con tus números, y mira qué decisión te deja más patrimonio en 2031.") + tabs("decidir") + '<div id="vd">' + nav + rb +
      '<div id="s-opc"><div class="card"><div class="chead"><h2>Opciones de financiación</h2><div class="ctl"><button class="btn ghost" id="o-add" type="button">Añadir en blanco</button></div></div><div class="chips" style="margin:0 0 10px"><span class="muted small" style="align-self:center">Añadir con un clic:</span><button class="btn ghost" type="button" data-add="solo">Solo banco</button><button class="btn ghost" type="button" data-add="f50">Familia 50.000 €</button><button class="btn ghost" type="button" data-add="f100">Familia 100.000 €</button><button class="btn ghost" type="button" data-add="f150">Familia 150.000 €</button><button class="btn ghost" type="button" data-add="mejor">La mejor combinación</button><button class="btn ghost" type="button" data-add="dup">Duplicar la última</button></div><div class="table-wrap"><table class="etab otab" data-nocx="1"><thead><tr><th></th>' + ESC.map(function (e, i) { return '<th class="num"><i class="sw" style="background:' + OC[i % 5] + '"></i>Opción ' + (i + 1) + "</th>"; }).join("") + "</tr></thead><tbody>" + inRows + '</tbody><tbody id="d-out"></tbody><tfoot id="d-ft"></tfoot></table></div><div id="d-sum"></div><div id="d-evo"></div></div></div>' +
      spl + '<div id="s-pesa"><div class="card"><div class="chead"><h2>Qué decisión pesa más</h2></div><div id="s-pesa-b"></div></div></div>' +
      '<div id="s-opt"><div class="card"><div class="chead"><h2>Mejor combinación para tu patrimonio</h2></div><div class="form sm">' + field("k-maxp", "Cuota máxima sobre tus ingresos (%)", K.maxp, "El banco suele pedir menos del 35 %") + field("k-mint", "Ahorro mínimo en el mes más apretado (€)", K.mint, "0 = no puedes quedarte en negativo ningún mes") + field("k-col", "Colchón mínimo en cartera tras la escritura (meses)", K.col, "Meses de gastos y cuotas que quieres tener a mano") + '</div><div id="s-opt-b"></div></div></div>' +
      casa + '<div id="s-sim"><div class="card"><div class="chead"><h2>Amortizar o invertir</h2></div>' + inp + '<div id="d-sim"></div></div></div><div id="d-cp"></div><div id="s-bus">' + buscar + "</div></div>";
    var vd = document.getElementById("vd");
    function eRead() { ESC.forEach(function (e, i) { OF.forEach(function (f) { var el = document.getElementById("o-" + i + "-" + f[0]); if (!el) return; e[f[0]] = f[2] ? el.value : num("o-" + i + "-" + f[0]); }); e.pl = Math.max(1, e.pl); e.pf = Math.max(1, e.pf); }); save("plan_esc27", ESC); }
    function rentNow() { return num("z-r"); }
    function setr(id, v) { var e = document.getElementById(id); if (e) e.textContent = v; }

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
      document.getElementById("d-ft").innerHTML = "<tr><td></td>" + R.map(function (r, i) { return '<td class="num">' + (sameOpt(r.e) ? '<span class="pill">En uso</span>' : '<button class="btn ghost" type="button" data-use="' + i + '">Usar esta</button>') + (R.length > 1 ? ' <button class="btn ghost" type="button" data-del="' + i + '">Quitar</button>' : "") + "</td>"; }).join("") + "</tr>";
      function pick(k, min) { return R.slice().sort(function (a, b) { return min ? a[k] - b[k] : b[k] - a[k]; })[0]; }
      function nm(r) { return "«" + esc(r.e.n || "Opción " + (R.indexOf(r) + 1)) + "»"; }
      var c = pick("coste", true), q = R.slice().sort(function (a, b) { return (a.o.qB + a.o.qA) - (b.o.qB + b.o.qA); })[0], p = pick("pat", false), t = R.slice().sort(function (a, b) { return b.s1.tight - a.s1.tight; })[0];
      document.getElementById("d-sum").innerHTML = '<ul class="ins" style="margin-top:10px"><li>Menos coste total: ' + nm(c) + " (" + eur(c.coste) + ").</li><li>Cuota más baja: " + nm(q) + " (" + eur(q.o.qB + q.o.qA) + " al mes).</li><li>Más patrimonio en 2031: " + nm(p) + " (" + eur(p.pat) + ").</li><li>Mejor si falla un sueldo: " + nm(t) + " (mes más apretado " + eur(t.s1.tight) + ").</li></ul><p class=\"muted small cn\">Sombreado gris: el mejor valor de cada fila. Edita los números de cada opción o añade las ofertas de los bancos: se recalcula al momento. «Usar esta» la aplica a todo el plan.</p>";
      var lb = R[0].o.m.map(function (o, i) { return lab(i); });
      var ser = R.map(function (r, i) { return { n: r.e.n || "Opción " + (i + 1), c: OC[i % 5], v: r.o.m.map(function (o) { return Math.round(o.pat); }), nodots: true }; });
      document.getElementById("d-evo").innerHTML = '<h3 class="h3s" style="margin:14px 0 4px">Cómo evoluciona tu patrimonio con cada opción</h3>' + CH.lines(lb, ser, { names: lb, w: 700, h: 230, aria: "Patrimonio por opción" }) + CH.legend(ser.map(function (x) { return [x.n, x.c]; })) + '<p class="muted small cn">Patrimonio neto mes a mes (2027 a 2031): cartera, ahorro y piso menos deuda, con la rentabilidad que has puesto arriba.</p>';
    }

    function split() {
      var H = PY.loadH(), b = scen(null), tae = H.tae, taeS = f1(tae.toFixed(1)), tot = b.qA + b.qB, col = tae <= 3 ? "#185FA5" : tae <= 4 ? "#BA7517" : "#A32D2D", bd = tae <= 3.05 ? "b-bl" : tae <= 4.05 ? "b-am" : "b-rd", fin = H.cap + H.capA;
      setr("sp-capA-o", eur(H.capA)); setr("sp-plazoA-o", H.plazoA + " años"); setr("sp-capB-o", eur(H.cap)); setr("sp-plazoB-o", H.plazo + " años"); setr("sp-tae-o", taeS + " %");
      setr("sp-qA", H.capA === 0 ? "Sin tramo A" : eur(b.qA) + " al mes"); setr("sp-fA", H.capA === 0 ? "-" : lab(H.ent + H.plazoA * 12));
      setr("sp-uc", eur(b.uc)); setr("sp-fin", eur(fin) + " (" + pc(fin / need * 100, 0) + ")");
      var sob = fin + b.uc - need;
      document.getElementById("sp-out").innerHTML = '<div class="card card-ok"><h3>' + badge(bd, "TAE " + taeS + " % · " + H.plazo + " años") + "</h3>" + row("Tramo A (familiar)", H.capA === 0 ? "0 €" : eur(b.qA) + " · " + H.plazoA + " años") + row("Hipoteca del banco", eur(b.qB), "rv-r") + '<div class="row" style="padding-top:6px"><span class="rl"><b>Cuota total mensual</b></span><span style="font-size:19px;font-weight:700;color:' + col + '">' + eur(tot) + "</span></div>" + '<div class="row"><span class="rl">Sobre tus ingresos</span><b style="color:' + pctCol(b.pct, 40, 30) + '">' + pc(b.pct, 1) + "</b></div></div>" +
        '<div class="card"><h3>Coste y efecto a medio plazo</h3>' + row("Intereses del banco", eur(b.it), "rv-r") + row("Total que devuelves (capital e intereses)", eur(H.capA + H.cap + b.it)) + row("Coste extra sobre el capital", pc(H.cap + H.capA ? b.it / (H.cap + H.capA) * 100 : 0, 0), "rv-r") + row("Mes más apretado desde la escritura", eur(b.tight)) + row("Ahorro al mes en 2030", eur(b.a30)) + '<div class="row" style="padding-top:6px"><span class="rl"><b>Patrimonio a fin de 2031</b></span><span style="font-size:19px;font-weight:700;color:' + C_POS + '">' + eur(b.pat) + "</span></div>" + (sob > 1 ? '<p class="muted small cn">Financias ' + eur(sob) + " más de lo que necesitas: ese dinero se queda como ahorro libre.</p>" : "") + "</div>";
      var TAES = [2.5, 3, 3.5, 4, 4.5, 5], TOTAL = fin > 0 ? fin : 250000, CAPS = [0, 50000, 75000, 100000, 125000, 150000, 175000, 200000].filter(function (x) { return x <= TOTAL; }), plazo = K.pl, met = K.met, h = "", tabAct = Math.round(tae * 10) / 10, vals = [], cells = [];
      Array.prototype.forEach.call(document.querySelectorAll("#sp-plz button"), function (x) { var on = +x.getAttribute("data-p") === plazo; x.classList.toggle("on", on); });
      Array.prototype.forEach.call(document.querySelectorAll("#sp-met button"), function (x) { x.classList.toggle("on", x.getAttribute("data-m") === met); });
      CAPS.forEach(function (ca) {
        var cb = Math.max(0, TOTAL - ca), qA = ca === 0 ? 0 : Math.ceil(ca / (H.plazoA * 12)), r = [];
        TAES.forEach(function (x) {
          var qB = cb === 0 ? 0 : qH(cb, x, plazo), tt = qA + qB, p = b.ing ? tt / b.ing * 100 : 0, it = cb === 0 ? 0 : qB * plazo * 12 - cb, pat = null;
          if (met === "pat") pat = scen({ H: { cap: cb, capA: ca, tae: x, plazo: plazo, uc: null } }).pat;
          var v = met === "pat" ? pat : met === "int" ? it : tt; vals.push(v); r.push({ ca: ca, cb: cb, x: x, tt: tt, p: p, it: it, pat: pat, v: v });
        });
        cells.push(r);
      });
      var bv = met === "pat" ? Math.max.apply(null, vals) : Math.min.apply(null, vals);
      h += "<thead><tr><th>Tramo A (0 %)</th>" + TAES.map(function (x) { return '<th class="num" style="color:' + (x <= 3 ? "#59B0FF" : x <= 4 ? "#FAC775" : "#ff8f8f") + '">TAE ' + f1(x) + " %</th>"; }).join("") + "</tr></thead><tbody>";
      cells.forEach(function (r) {
        var rowAct = r[0].ca === H.capA;
        h += '<tr class="' + (rowAct ? "ract" : "") + '"><td><b>' + (r[0].ca === 0 ? "Sin tramo A" : r[0].ca / 1000 + "k familia + " + r[0].cb / 1000 + "k banco") + "</b></td>";
        r.forEach(function (c) {
          var on = rowAct && Math.abs(c.x - tabAct) < 0.01 && plazo === H.plazo, main, sub;
          if (met === "pat") { main = eur(c.pat); sub = sgn(c.pat - b.pat); } else if (met === "int") { main = eur(c.it); sub = "cuota " + eur(c.tt); } else { main = eur(c.tt); sub = pc(c.p, 1) + " de los ingresos"; }
          var best = c.v === bv && !on ? " best" : "";
          h += '<td class="num cell' + (on ? " on" : "") + best + '" data-ca="' + c.ca + '" data-t="' + c.x + '" tabindex="0" title="Cuota ' + eur(c.tt) + " (" + pc(c.p, 1) + " de los ingresos) · Intereses del banco: " + eur(c.it) + '"><b style="color:' + (on ? "#fff" : met === "cuota" ? pctCol(c.p, 40, 33) : "inherit") + '">' + main + "</b><br><small>" + sub + "</small></td>";
        });
        h += "</tr>";
      });
      document.getElementById("esc-table").innerHTML = h + "</tbody>";
      document.getElementById("esc-note").textContent = "Financiación total de " + eur(TOTAL) + " repartida entre familia y banco, hipoteca a " + plazo + " años y devolución familiar en " + H.plazoA + " años. " + (met === "pat" ? "Patrimonio a fin de 2031 con la rentabilidad de arriba, y debajo la diferencia con tu opción actual. " : met === "int" ? "Intereses que pagas al banco en total. " : "Cuota mensual total. ") + "Gris: la mejor celda. Pulsa una celda para aplicarla a tu plan.";
    }

    function tools() {
      var el = document.getElementById("s-pesa-b"), eo = document.getElementById("s-opt-b"); if (!el || !eo) return;
      var base = scen(null), H = base.H, rent = H.rent, L = [];
      function add(n, ov) { L.push({ n: n, s: scen(ov) }); }
      if (H.cap >= 25000) add("Poner 25.000 € más de tu cartera en la entrada", { H: { cap: H.cap - 25000, uc: base.uc + 25000 } });
      if (base.uc >= 25000) add("Poner 25.000 € menos de cartera (más hipoteca)", { H: { cap: H.cap + 25000, uc: base.uc - 25000 } });
      if (H.cap >= 50000) add("Que la familia ponga 50.000 € más (menos banco)", { H: { capA: H.capA + 50000, cap: H.cap - 50000, uc: base.uc } });
      if (H.capA >= 50000) add("Que la familia ponga 50.000 € menos (más banco)", { H: { capA: H.capA - 50000, cap: H.cap + 50000, uc: base.uc } });
      if (H.capA > 0 && H.plazoA < 10) add("Devolver a la familia en 10 años", { H: { plazoA: 10 } });
      if (H.plazo > 10) add("Hipoteca 5 años más corta", { H: { plazo: H.plazo - 5 } });
      if (H.plazo < 35) add("Hipoteca 5 años más larga", { H: { plazo: Math.min(35, H.plazo + 5) } });
      add("Negociar el TAE: 0,5 puntos menos", { H: { tae: Math.max(0, H.tae - 0.5) } });
      add("TAE 1 punto más alto", { H: { tae: H.tae + 1 } });
      add("Aportar 200 € más al mes a la cartera", { ac: 200 });
      add("Gastar 200 € menos al mes", { gx: -200 });
      add("Ingresos 10 % más altos", { ingf: 1.1 });
      add("Rentabilidad de la cartera 2 puntos más", { H: { rent: rent + 2 } });
      if (rent >= 2) add("Rentabilidad de la cartera 2 puntos menos", { H: { rent: rent - 2 } });
      if (H.vr !== 2) add("El piso se revaloriza un 2 % al año", { H: { vr: 2 } });
      L.forEach(function (x) { x.dp = x.s.pat - base.pat; x.dq = (x.s.qB + x.s.qA) - (base.qB + base.qA); x.dt = x.s.tight - base.tight; });
      L.sort(function (a, b) { return Math.abs(b.dp) - Math.abs(a.dp); });
      var mx = Math.max.apply(null, L.map(function (x) { return Math.abs(x.dp); }).concat([1])), top = L[0];
      el.innerHTML = '<p style="margin:0 0 8px">Con tu opción en uso llegas a <b>' + eur(base.pat) + "</b> de patrimonio a fin de 2031 (rentabilidad " + f1(rent) + " % al año). Cada fila cambia <b>solo una cosa</b> y muestra cuánto se mueve ese número. Ordenado de más a menos efecto.</p>" +
        '<div class="table-wrap"><table class="pesa"><thead><tr><th>Decisión</th><th class="num">Patrimonio 2031</th><th class="num">Cuota al mes</th><th class="num">Mes más apretado</th></tr></thead><tbody>' + L.map(function (x) { return "<tr><td>" + x.n + '</td><td class="num">' + dvb(x.dp, mx) + '<span class="' + (x.dp >= 0 ? "pos" : "neg") + '">' + sgn(x.dp) + '</span></td><td class="num">' + (Math.abs(x.dq) < 1 ? "igual" : sgn(x.dq)) + '</td><td class="num">' + (Math.abs(x.dt) < 1 ? "igual" : sgn(x.dt)) + "</td></tr>"; }).join("") + "</tbody></table></div>" +
        '<p class="muted small cn">La palanca que más mueve tu patrimonio es «' + esc(top.n.charAt(0).toLowerCase() + top.n.slice(1)) + '» (' + sgn(top.dp) + "). Lo que más depende de ti es lo que ahorras y lo que rinde tu cartera; lo del banco (TAE y plazo) pesa menos de lo que parece, pero afecta a la cuota todos los meses.</p>";
      // mejor combinación
      var c0 = base.M.cart0, banks = [], ca, cb, pls = [15, 20, 25, 30], cons = { maxp: K.maxp, mint: K.mint, col: K.col };
      for (cb = 0; cb <= 275000; cb += 25000) banks.push(cb);
      function search(r) {
        var res = [];
        [0, 25000, 50000, 75000, 100000, 125000, 150000].forEach(function (a) { banks.forEach(function (b2) { var u = need - a - b2; if (u < 0 || u > c0) return; pls.forEach(function (pl) {
          if (b2 === 0 && pl !== pls[0]) return;
          var s = scen({ H: { capA: a, cap: b2, uc: u, plazo: pl, rent: r } }), colch = cons.col * (s.M.R.vida + s.qB + s.qA + s.H.cost);
          if (s.pct <= cons.maxp && s.tight >= cons.mint && s.cartE >= colch) res.push({ a: a, b: b2, u: u, pl: pl, s: s });
        }); }); });
        res.sort(function (x, y) { return y.s.pat - x.s.pat; }); return res;
      }
      var R = search(rent); OPT = R.slice(0, 5);
      var cur = '<tr class="ract"><td>' + eur(H.capA) + "</td><td>" + eur(H.cap) + "</td><td>" + eur(base.uc) + '</td><td>' + H.plazo + ' años</td><td class="num">' + eur(base.qA + base.qB) + '</td><td class="num">' + pc(base.pct, 0) + '</td><td class="num">' + eur(base.tight) + '</td><td class="num"><b>' + eur(base.pat) + '</b></td><td class="num"><span class="pill">Tu opción</span></td></tr>';
      var tr = OPT.map(function (x, i) { var d = x.s.pat - base.pat; return "<tr><td>" + eur(x.a) + "</td><td>" + eur(x.b) + "</td><td>" + eur(x.u) + "</td><td>" + x.pl + ' años</td><td class="num">' + eur(x.s.qA + x.s.qB) + '</td><td class="num">' + pc(x.s.pct, 0) + '</td><td class="num">' + eur(x.s.tight) + '</td><td class="num' + (i === 0 ? " best" : "") + '"><b>' + eur(x.s.pat) + '</b> <small class="' + (d >= 0 ? "pos" : "neg") + '">' + sgn(d) + '</small></td><td class="num"><button class="btn ghost" type="button" data-opt="' + i + '">Usar</button></td></tr>'; }).join("");
      var alt = [0, 3, 5, 7].map(function (r) { var q = search(r)[0]; return "<tr><td>" + f1(r) + ' %</td><td>' + (q ? eur(q.a) + " familia, " + eur(q.b) + " banco, " + eur(q.u) + " cartera, " + q.pl + " años" : "Ninguna cumple tus condiciones") + '</td><td class="num">' + (q ? "<b>" + eur(q.s.pat) + "</b>" : "-") + "</td></tr>"; }).join("");
      eo.innerHTML = '<p class="muted small" style="margin:8px 0">Prueba combinaciones de préstamo familiar, hipoteca, cartera que pones y plazo, con el TAE de tu opción en uso (' + f1(H.tae) + ' %), y te enseña las que más patrimonio dejan en 2031 sin pasarte de tus límites.</p>' +
        '<div class="table-wrap"><table><thead><tr><th>Familia</th><th>Banco</th><th>Cartera</th><th>Plazo</th><th class="num">Cuota</th><th class="num">Esfuerzo</th><th class="num">Mes apretado</th><th class="num">Patrimonio 2031</th><th></th></tr></thead><tbody>' + cur + tr + "</tbody></table></div>" + (OPT.length ? "" : '<p class="muted small cn">Ninguna combinación cumple esas condiciones: sube el esfuerzo máximo o baja el colchón.</p>') +
        '<h3 class="h3s" style="margin:16px 0 4px">La mejor combinación según lo que rinda tu cartera</h3><div class="table-wrap"><table><thead><tr><th>Rentabilidad</th><th>Mejor combinación con tus límites</th><th class="num">Patrimonio 2031</th></tr></thead><tbody>' + alt + '</tbody></table></div><p class="muted small cn">Si la mejor combinación cambia mucho con la rentabilidad, la decisión depende de algo que no controlas: en ese caso suele ser más sensato quedarte con colchón y poder amortizar después.</p>';
    }

    function sims() {
      Z.ex = num("z-ex"); Z.lump = num("z-lump"); Z.ly = Math.max(1, num("z-ly")); Z.com = num("z-com"); Z.r = rentNow(); var Hr = PY.loadH(); Hr.rent = Z.r; PY.saveH(Hr); Z.tax = num("z-tax"); Z.T = Math.max(1, Math.min(Hr.plazo, num("z-T"))); save("plan_sim", Z);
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
      h += '<div class="grid2 sm2"><div><h3 class="h3s">Amortizar antes</h3>' + kA + '<p class="muted small cn">Cada euro que amortizas rinde el TAE de la hipoteca (' + f1(tae) + ' %), sin riesgo. Cuanto antes, más intereses evitas.</p></div><div><h3 class="h3s">Amortizar o invertir</h3>' + kB + '<p class="muted small cn">Mismo dinero en las dos opciones (' + eur(put) + '). Invertir compensa solo si la cartera rinde más de ' + pc(beNeed, 1) + ' bruto al año de forma sostenida. Es una estimación, no una promesa.' + (Z.r === 0 ? " Con rentabilidad 0 % invertir nunca compensa: cámbiala arriba." : "") + "</p></div></div>";
      document.getElementById("d-sim").innerHTML = h;
      var ing0b = base.M.ing0;
      var sh = [["Ingresos −10 %", { ingf: 0.9 }], ["Ingresos −20 %", { ingf: 0.8 }], ["Gastos +300 € al mes", { gx: 300 }], ["Cartera −25 %", { cartf: 0.75 }], ["Entrega 6 meses tarde", { H: { ent: H.ent + 6, fin: H.fin + 6 } }], ["Todo a la vez: tipo +2, ingresos −10 %, gastos +200", { H: { tae: tae + 2 }, ingf: 0.9, gx: 200 }]];
      var tr = sh.map(function (x) { var s = scen(x[1]), k2 = s.pct > 45 || s.tight < -500 ? 0 : s.pct > 40 || s.tight < 0 ? 1 : 2; return "<tr><td>" + x[0] + '</td><td class="num">' + eur(s.tight) + '</td><td class="num">' + eur(s.pat) + '</td><td class="num">' + (s.pat - base.pat >= 0 ? "+" : "") + eur(s.pat - base.pat) + '</td><td class="num">' + dot(k2) + (k2 === 2 ? "Aguanta" : k2 === 1 ? "Justo" : "No aguanta") + "</td></tr>"; }).join("");
      document.getElementById("d-cp").innerHTML = '<details class="how"><summary>Pruebas de estrés sobre la opción en uso</summary><div class="table-wrap"><table><thead><tr><th>Escenario</th><th class="num">Mes más apretado</th><th class="num">Patrimonio 2031</th><th class="num">Frente al plan</th><th class="num">Resultado</th></tr></thead><tbody>' + tr + "</tbody></table></div></details>";
      document.getElementById("cp-txt").textContent = "Compra de vivienda nueva de " + eur(PRECIO) + ". Hipoteca de " + eur(cap) + " a " + pl + " años (" + pc(cap / PRECIO * 100, 0) + " del precio). Ingresos del hogar: " + eur(ing0b) + " al mes. Firma de la hipoteca: " + lab(H.ent) + ".";
    }
    function heavy(now) { clearTimeout(tmr); if (now) tools(); else tmr = setTimeout(tools, 300); }
    function all(now) { rows(); split(); sims(); heavy(now); }
    function readSliders() { var H = PY.loadH(); H.capA = num("sp-capA"); H.plazoA = Math.max(1, num("sp-plazoA")); H.cap = num("sp-capB"); H.plazo = Math.max(1, num("sp-plazoB")); H.tae = num("sp-tae"); PY.saveH(H); }
    vd.addEventListener("input", function (e) {
      var id = e.target.id;
      if (/^o-\d/.test(id)) { eRead(); all(); } else if (id === "z-r") all(); else if (/^z-/.test(id)) sims();
      else if (/^sp-/.test(id)) { readSliders(); all(); }
      else if (/^k-/.test(id)) { K.maxp = num("k-maxp"); K.mint = num("k-mint"); K.col = num("k-col"); save("plan_spl", K); heavy(); }
      else if (/^h-/.test(id)) { var Hh = PY.loadH(); Hh.cost = num("h-cost"); var u = String(document.getElementById("h-uc").value).trim(); Hh.uc = u === "" ? null : num("h-uc"); PY.saveH(Hh); all(); }
    });
    vd.addEventListener("change", function (e) { var id = e.target.id; if (id === "h-ent" || id === "h-fin") { var Hh = PY.loadH(); Hh[id === "h-ent" ? "ent" : "fin"] = +e.target.value; PY.saveH(Hh); all(); } });
    function syncSliders() { var H = PY.loadH(); [["sp-capA", H.capA], ["sp-plazoA", H.plazoA], ["sp-capB", H.cap], ["sp-plazoB", H.plazo], ["sp-tae", H.tae]].forEach(function (x) { document.getElementById(x[0]).value = x[1]; }); }
    vd.addEventListener("click", function (e) {
      var c = e.target.closest && e.target.closest("td.cell");
      if (c) { var H = PY.loadH(), ca = +c.getAttribute("data-ca"), tot = H.cap + H.capA || 250000; H.capA = ca; H.cap = Math.max(0, tot - ca); H.tae = +c.getAttribute("data-t"); H.plazo = K.pl; H.uc = null; PY.saveH(H); syncSliders(); all(); return; }
      var b = e.target.closest && e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-go")) { var t0 = document.getElementById(b.getAttribute("data-go")); if (t0 && t0.scrollIntoView) t0.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
      if (b.hasAttribute("data-rent")) { document.getElementById("z-r").value = b.getAttribute("data-rent"); all(); return; }
      if (b.hasAttribute("data-p")) { K.pl = +b.getAttribute("data-p"); save("plan_spl", K); split(); return; }
      if (b.hasAttribute("data-m")) { K.met = b.getAttribute("data-m"); save("plan_spl", K); split(); return; }
      if (b.hasAttribute("data-opt")) { var x0 = OPT[+b.getAttribute("data-opt")], Ho = PY.loadH(); if (x0) { Ho.capA = x0.a; Ho.cap = x0.b; Ho.plazo = x0.pl; Ho.uc = null; PY.saveH(Ho); syncSliders(); all(true); } return; }
      if (b.hasAttribute("data-add")) {
        if (ESC.length >= 5) { b.textContent = "Máximo 5 opciones: quita alguna"; return; } eRead();
        var kd = b.getAttribute("data-add"), Hn = PY.loadH(), n0 = ESC.length + 1, np = Hn.plazo || 25, ne = null, last = ESC[ESC.length - 1];
        function fam(cf) { var cb = Math.max(0, Math.ceil((need - cf - 37954) / 10000) * 10000); return { n: cf ? "Familia " + cf / 1000 + "k" : "Solo banco", cb: cb, tae: Hn.tae, pl: np, cf: cf, pf: Hn.plazoA || 5, vin: 0, ap: 0 }; }
        if (kd === "solo") ne = fam(0); else if (kd === "f50") ne = fam(50000); else if (kd === "f100") ne = fam(100000); else if (kd === "f150") ne = fam(150000);
        else if (kd === "mejor") { var q = OPT[0]; if (!q) { b.textContent = "Calculando, vuelve a pulsar"; return; } ne = { n: "Mejor combinación", cb: q.b, tae: Hn.tae, pl: q.pl, cf: q.a, pf: Hn.plazoA || 5, vin: 0, ap: 0 }; }
        else if (kd === "dup" && last) ne = JSON.parse(JSON.stringify(last)), ne.n = (last.n || "Opción") + " (copia)";
        if (ne) { ESC.push(ne); save("plan_esc27", ESC); decidir(host); }
        return;
      }
      if (b.id === "o-add") { if (ESC.length < 5) { eRead(); ESC.push({ n: "Oferta " + (ESC.length + 1), cb: 150000, tae: 3.5, pl: 25, cf: 0, pf: 5, vin: 0, ap: 0 }); save("plan_esc27", ESC); decidir(host); } return; }
      if (b.hasAttribute("data-del")) { eRead(); ESC.splice(+b.getAttribute("data-del"), 1); save("plan_esc27", ESC); decidir(host); return; }
      if (b.hasAttribute("data-use")) { eRead(); applyOpt(ESC[+b.getAttribute("data-use")]); decidir(host); return; }
      if (b.id === "cp-btn") { var t = document.getElementById("cp-txt").textContent; try { navigator.clipboard.writeText(t); b.textContent = "Copiado"; } catch (er) { b.textContent = "Selecciona y copia el texto"; } return; }
      var m = b.closest("#z-mode"); if (m) { Z.mode = b.getAttribute("data-v"); Array.prototype.forEach.call(m.children, function (x2) { x2.classList.toggle("on", x2 === b); }); sims(); }
    });
    all(true);
    if (CH.tipOn) CH.tipOn();
  }

  function page(host, sub, S2, emb) {
    S = S2; EMB = !!emb;
    if (sub === "decidir") decidir(host); else plan(host);
  }
  return { page: page };
};
