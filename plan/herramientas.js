/* Herramientas de planificación: objetivos, previsión del año, qué pasa si y hitos.
   Todo parte de los datos reales de la hoja (window.PLAN_MES) y de los supuestos que ya usan las demás páginas. */
window.PlanHerramientas = function (U) {
  "use strict";
  var esc = U.esc, eur = U.eur, pc = U.pc, sum = U.sum, store = U.store, save = U.save, CH = U.charts, D = U.D, S = U.S;
  var CAT = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
  var AZ = "#2a5ca8", GR = "#a3173f", VD = "#1f7a4d", GRIS = "#9aa3b2";
  var MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  var hasP = !!(S && S.hasP), c = S ? S.cer : 1;

  function at(s) { return esc(s).replace(/\n/g, "&#10;"); }
  function r0(v) { return Math.round(v); }
  function seg(key, opts, cur) { return '<div class="seg" role="group">' + opts.map(function (o) { return '<button type="button" data-k="' + key + '" data-v="' + o[0] + '" aria-pressed="' + (o[0] === cur) + '" class="' + (o[0] === cur ? "on" : "") + '">' + o[1] + "</button>"; }).join("") + "</div>"; }
  function card(id, title, ctl, note) { return '<div class="card" id="' + id + '"><div class="chead"><h2>' + title + '</h2><div class="ctl" id="' + id + '-c">' + (ctl || "") + '</div></div><div class="cb" id="' + id + '-b"></div>' + (note ? '<p class="muted small cn">' + note + "</p>" : "") + "</div>"; }
  function head(eyebrow, title, sub) { return '<div class="phead"><small>' + eyebrow + "</small><h1>" + title + "</h1><p>" + sub + "</p></div>"; }
  function table(cols, rows) { return '<div class="table-wrap"><table><thead><tr>' + cols.map(function (x, i) { return "<th" + (i ? ' class="num"' : "") + ">" + x + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.map(function (r) { return "<tr>" + r.map(function (x, i) { return "<td" + (i ? ' class="num"' : "") + ">" + x + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>"; }
  function prog(l, v, mx, col, right) { var p = mx ? Math.max(0, Math.min(100, v / mx * 100)) : 0; return '<div class="prg"><div class="pt"><span>' + l + "</span><em>" + right + '</em></div><div class="t"><span style="width:' + p.toFixed(1) + "%;background:" + col + '"></span></div></div>'; }
  function num(el) { return parseFloat(String(el.value).replace(",", ".")) || 0; }
  function addMonths(d, n) { var x = new Date(d.getFullYear(), d.getMonth() + n, 1); return x; }
  function fdate(d) { return MES[d.getMonth()] + " " + d.getFullYear(); }
  function dur(meses) { meses = Math.round(meses); if (meses <= 0) return "ya"; var y = Math.floor(meses / 12), m = meses % 12; return (y ? y + (y === 1 ? " año" : " años") : "") + (y && m ? " y " : "") + (m ? m + (m === 1 ? " mes" : " meses") : ""); }
  function sinVivienda() { var t = 0; if (S) S.grupos.forEach(function (g, gi) { if (g !== "Vivienda y hogar") t += sum(S.gt[gi].slice(0, c)) / c; }); return t; }
  function realAhorro() {
    if (!hasP) return { emer: 0, cart: 0, mEmer: 0, mCart: 0 };
    var nm = Object.keys(S.M.ahorro), e = S.M.ahorro[nm[0]], k = S.M.ahorro[nm[nm.length - 1]];
    return { emer: sum(e.slice(0, S.ult)), cart: sum(k.slice(0, S.ult)), mEmer: sum(e.slice(0, c)) / c, mCart: sum(k.slice(0, c)) / c };
  }

  /* ---------------------------------------------------------------- OBJETIVOS */
  function carteraK() {
    var o = { rv: 0, rf: 0, cr: 0, ef: 0, mon: 0, plan: 0, planRf: 0, planEf: 0 }, C = window.CARTERA;
    if (C) { C.pos.forEach(function (p) { o[p.k] += p.v; if (p.g === "Monetario") o.mon += p.v; }); C.plan.forEach(function (x) { o.plan += x.v; if (x.k === "rf") o.planRf += x.v; if (x.k === "ef") o.planEf += x.v; }); }
    o.tot = o.rv + o.rf + o.cr + o.ef; return o;
  }
  function metasDef() {
    var k = carteraK(), sv = sinVivienda() || 2500;
    return [
      { n: "Fondo de emergencia (6 meses de gasto sin vivienda)", meta: Math.max(1000, Math.round(sv * 6 / 100) * 100), actual: r0(k.ef + k.mon), mes: r0(k.planEf + k.planRf), rent: 0 },
      { n: "Patrimonio de 200.000 €", meta: 200000, actual: r0(k.tot), mes: r0(k.plan), rent: 0 },
      { n: "Independencia financiera (gasto sin vivienda por 25 años)", meta: Math.round(sv * 12 * 25 / 1000) * 1000, actual: r0(k.tot), mes: r0(k.plan), rent: 0 }
    ];
  }
  function metasList() { return store("plan_metas2", metasDef()); }
  function monthsTo(g) {
    var rm = Math.pow(1 + (g.rent || 0) / 100, 1 / 12) - 1, b = g.actual, n = 0;
    if (b >= g.meta) return 0;
    if (!(g.mes > 0) && !(rm > 0 && b > 0)) return null;
    while (b < g.meta && n < 1200) { b = b * (1 + rm) + g.mes; n++; }
    return n >= 1200 ? null : n;
  }
  function objetivos(host) {
    var metas = metasList(), hoy = new Date();
    host.innerHTML = '<div class="card"><div class="chead"><h2>Tus objetivos</h2><div class="ctl"><button class="btn ghost" id="oadd" type="button">Añadir objetivo</button><button class="btn ghost" id="oreset" type="button">Volver a datos reales</button></div></div><p class="muted small" style="margin:0">Cada objetivo calcula cuándo lo alcanzas con tu aportación mensual. Los valores de partida salen de tu patrimonio real, tu plan de aportaciones y tu gasto medio sin vivienda. Cambia cualquier cifra y se recalcula al salir de la casilla.</p></div><div id="olist"></div>' +
      '<div class="card" id="oresumen"><div class="chead"><h2>Cuándo llegas a cada uno</h2></div><div class="cb" id="oresumen-b"></div></div>';
    function draw() {
      var list = document.getElementById("olist"), h = "";
      metas.forEach(function (g, i) {
        var n = monthsTo(g), p = g.meta ? g.actual / g.meta * 100 : 0, fecha = n == null ? null : addMonths(hoy, n);
        h += '<div class="card" data-i="' + i + '"><div class="chead"><h2><input class="ti" data-f="n" value="' + esc(g.n) + '" aria-label="Nombre del objetivo"></h2><div class="ctl"><button class="btn ghost" data-del="' + i + '" type="button" aria-label="Quitar objetivo">Quitar</button></div></div>' +
          '<div class="form"><div><label>Meta (€)</label><input data-f="meta" inputmode="decimal" value="' + g.meta + '"></div><div><label>Ahorrado hoy (€)</label><input data-f="actual" inputmode="decimal" value="' + g.actual + '"></div><div><label>Aportación mensual (€)</label><input data-f="mes" inputmode="decimal" value="' + g.mes + '"></div><div><label>Rentabilidad anual (%)</label><input data-f="rent" inputmode="decimal" value="' + g.rent + '"></div></div>' +
          prog("Progreso", g.actual, Math.max(g.meta, g.actual), g.actual >= g.meta ? VD : AZ, eur(g.actual) + " de " + eur(g.meta) + " (" + pc(p, 0) + ")") +
          '<div class="kpis">' + CH.kp("Faltan", eur(Math.max(0, g.meta - g.actual)), g.actual >= g.meta ? "pos" : "") + CH.kp("Llegas en", n == null ? "no llegas" : dur(n), n == null ? "neg" : "", n == null ? "con esta aportación" : "a este ritmo") + CH.kp("Fecha estimada", fecha ? fdate(fecha) : "sin fecha", "", g.rent ? "con " + pc(g.rent, 1) + " anual" : "sin rentabilidad") + "</div>" +
          '<div class="cb" id="otr' + i + '"></div></div>';
      });
      list.innerHTML = h || '<div class="card"><p class="muted" style="margin:0">Todavía no hay objetivos. Añade el primero.</p></div>';
      metas.forEach(function (g, i) {
        var n = monthsTo(g), el = document.getElementById("otr" + i); if (!el || n === 0) return;
        var span = Math.min(n == null ? 120 : n, 480), step = span > 60 ? 12 : span > 24 ? 3 : 1, rm = Math.pow(1 + (g.rent || 0) / 100, 1 / 12) - 1, b = g.actual, pts = [], lab = [], k;
        for (k = 0; k <= span; k++) { if (k % step === 0 || k === span) { pts.push(r0(b)); var dd = addMonths(hoy, k); lab.push(MES[dd.getMonth()] + "-" + String(dd.getFullYear()).slice(2)); } b = b * (1 + rm) + g.mes; }
        el.innerHTML = CH.lines(lab, [{ n: "Ahorrado", c: AZ, v: pts, nodots: pts.length > 14 }, { n: "Meta", c: "#1c1c26", v: pts.map(function () { return r0(g.meta); }), dash: true, nodots: true, w: 1.5 }], { aria: "Trayectoria hacia el objetivo " + g.n }) + CH.legend([["Ahorrado", AZ], ["Meta", "#1c1c26"]]);
      });
      var rows = metas.map(function (g) { var n = monthsTo(g); return [esc(g.n), eur(g.meta), eur(g.actual), n == null ? "no llegas" : dur(n), n == null ? "-" : fdate(addMonths(hoy, n))]; });
      document.getElementById("oresumen-b").innerHTML = rows.length ? table(["Objetivo", "Meta", "Hoy", "Llegas en", "Fecha"], rows) : '<p class="muted">Sin objetivos.</p>';
    }
    var list = document.getElementById("olist");
    list.addEventListener("change", function (e) {
      var t = e.target, box = t.closest("[data-i]"), f = t.getAttribute("data-f"); if (!box || !f) return;
      var g = metas[+box.getAttribute("data-i")]; g[f] = f === "n" ? t.value : num(t); save("plan_metas2", metas); draw();
    });
    list.addEventListener("click", function (e) { var d = e.target.getAttribute && e.target.getAttribute("data-del"); if (d != null) { metas.splice(+d, 1); save("plan_metas2", metas); draw(); } });
    document.getElementById("oadd").addEventListener("click", function () { metas.push({ n: "Nuevo objetivo", meta: 10000, actual: 0, mes: 200, rent: 0 }); save("plan_metas2", metas); draw(); });
    document.getElementById("oreset").addEventListener("click", function () { metas = metasDef(); save("plan_metas2", metas); draw(); });
    CH.tipOn(); draw();
  }

  /* ---------------------------------------------------------------- PREVISIÓN DEL AÑO */
  function prevision(host) {
    if (!hasP) { host.innerHTML = '<div class="card"><p class="muted">Faltan los datos mensuales de la hoja.</p></div>'; return; }
    var M = S.M, avg = function (a) { return sum(a.slice(0, c)) / c; }, P = store("plan_prev", { base: "media", extraG: 0, extraI: 0, view: "mes" });
    host.innerHTML = '<div class="card"><div class="chead"><h2>Supuestos para los meses que faltan</h2></div><div class="form"><div><label>Base de previsión</label><div id="pb">' + seg("b", [["media", "Media de meses cerrados"], ["pres", "Presupuesto"]], P.base) + '</div></div><div><label for="pxg">Gasto extra hasta fin de año (€)</label><input id="pxg" inputmode="decimal" value="' + P.extraG + '"></div><div><label for="pxi">Ingreso extra hasta fin de año (€)</label><input id="pxi" inputmode="decimal" value="' + P.extraI + '"></div></div><p class="muted small cn" style="margin:8px 0 0">Los meses con datos completos (enero a ' + M.meses[c - 1].toLowerCase() + ') son reales. Los demás se estiman. El gasto o ingreso extra se suma en diciembre (paga extra, viaje, regalos...).</p></div>' +
      '<div class="kpis" id="pk"></div>' + card("pgr", "Mes a mes", seg("v", [["mes", "Ingresos y gastos"], ["acu", "Saldo acumulado"], ["tabla", "Tabla"]], P.view), "Los meses marcados con asterisco son previsión.");
    function run() {
      P.extraG = num(document.getElementById("pxg")); P.extraI = num(document.getElementById("pxi")); save("plan_prev", P);
      var mI = avg(S.ing), mG = avg(S.gas), mS = avg(S.si), ing = [], gas = [], si = [], m;
      for (m = 0; m < 12; m++) {
        if (m < c) { ing.push(S.ing[m]); gas.push(S.gas[m]); si.push(S.si[m]); continue; }
        var bud = P.base === "pres" && m < S.hasta;
        ing.push(bud ? (S.pi[m] || mI) : mI); gas.push(bud ? (S.pg[m] || mG) : mG); si.push(bud ? (S.siP[m] || mS) : mS);
      }
      ing[11] += P.extraI; gas[11] += P.extraG;
      var left = ing.map(function (x, i) { return Math.round((x - gas[i] - si[i]) * 100) / 100; }), tI = sum(ing), tG = sum(gas), tS = sum(si), tL = sum(left), ac = 0;
      var lab = M.meses.map(function (x, i) { return i < c ? x : x + "*"; }), acu = left.map(function (v) { ac += v; return r0(ac); });
      document.getElementById("pk").innerHTML = CH.kp("Ingresos del año", eur(tI), "", "real hasta " + M.meses[c - 1].toLowerCase()) + CH.kp("Gastos del año", eur(tG)) + CH.kp("Ahorro e inversión", eur(tS), "", pc(tI ? tS / tI * 100 : 0) + " de los ingresos") + CH.kp("Saldo tras ahorrar", eur(tL), tL >= 0 ? "pos" : "neg", tL >= 0 ? "sobra a fin de año" : "has gastado e invertido más de lo ingresado");
      var el = document.getElementById("pgr-b");
      if (P.view === "tabla") el.innerHTML = table(["Mes", "Ingresos", "Gastos", "Ahorro e inversión", "Saldo"], M.nombres.map(function (nn, i) { return [nn + (i < c ? "" : " (previsión)"), eur(ing[i]), eur(gas[i]), eur(si[i]), '<span class="' + (left[i] >= 0 ? "pos" : "neg") + '">' + eur(left[i]) + "</span>"]; }).concat([["<b>Total</b>", "<b>" + eur(tI) + "</b>", "<b>" + eur(tG) + "</b>", "<b>" + eur(tS) + "</b>", "<b>" + eur(tL) + "</b>"]]));
      else if (P.view === "acu") el.innerHTML = CH.lines(lab, [{ n: "Saldo acumulado", c: GR, v: acu }], { names: M.nombres, hi: c - 1, aria: "Saldo acumulado del año" }) + CH.legend([["Saldo acumulado", GR]]);
      else el.innerHTML = CH.vbar(lab, [{ n: "Ingresos", c: AZ, v: ing.map(r0) }, { n: "Gastos", c: GR, v: gas.map(r0) }], { aria: "Ingresos y gastos por mes" }) + CH.legend([["Ingresos", AZ], ["Gastos", GR]]);
    }
    ["pxg", "pxi"].forEach(function (id) { document.getElementById(id).addEventListener("input", run); });
    document.getElementById("pb").addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (b) { P.base = b.getAttribute("data-v"); document.getElementById("pb").innerHTML = seg("b", [["media", "Media de meses cerrados"], ["pres", "Presupuesto"]], P.base); run(); } });
    document.getElementById("pgr").addEventListener("click", function (e) { var b = e.target.closest("[data-k=v]"); if (b) { P.view = b.getAttribute("data-v"); document.getElementById("pgr-c").innerHTML = seg("v", [["mes", "Ingresos y gastos"], ["acu", "Saldo acumulado"], ["tabla", "Tabla"]], P.view); run(); } });
    CH.tipOn(); run();
  }

  /* ---------------------------------------------------------------- ¿Y SI...? */
  function quesi(host) {
    if (!hasP) { host.innerHTML = '<div class="card"><p class="muted">Faltan los datos mensuales de la hoja.</p></div>'; return; }
    var J = store("plan_jub2", { rent: 5, edad: D.jubilacion.edadRetiro }), n0 = D.jubilacion.edadActual, anos = Math.max(1, (J.edad || D.jubilacion.edadRetiro) - n0), r = (J.rent || 5) / 100, rm = Math.pow(1 + r, 1 / 12) - 1;
    var gr = [], pct = {}, extra = 0, total = 0;
    S.grupos.forEach(function (g, gi) { if (g === "Vivienda y hogar") return; var av = sum(S.gt[gi].slice(0, c)) / c; if (av >= 10) { gr.push({ g: g, av: av }); pct[g] = 0; total += av; } });
    host.innerHTML = '<div class="card"><div class="chead"><h2>Mueve tus gastos y mira el efecto</h2><div class="ctl"><button class="btn ghost" data-p="rec" type="button">Recortar un 10 % lo no esencial</button><button class="btn ghost" data-p="cero" type="button">Dejar como está</button></div></div><p class="muted small" style="margin:0 0 8px">Cada barra es el gasto medio mensual de ese grupo (enero a ' + S.M.meses[c - 1].toLowerCase() + '). Arrastra para subirlo o bajarlo. La vivienda no se toca: son compromisos fijos. Lo que ahorras se supone invertido.</p><div id="qs"></div>' +
      '<div class="rowx" style="margin-top:12px"><label for="qex" style="flex:1">Inversión extra al mes (€)</label><input id="qex" inputmode="decimal" value="0" style="max-width:140px"></div></div><div class="kpis" id="qk"></div>' + card("qtb", "Efecto por grupo", "", "Verde: ahorras. Rojo: gastas más.") + card("qob", "Efecto en tus objetivos", "", "Con lo que ahorrarías de más, cuánto antes llegas a cada objetivo (página Objetivos).");
    var box = document.getElementById("qs");
    box.innerHTML = gr.map(function (x, i) { return '<div class="sl"><label for="q' + i + '">' + esc(x.g) + ' <small class="muted">(' + eur(x.av) + '/mes)</small></label><input id="q' + i + '" type="range" min="-50" max="50" step="5" value="0" data-g="' + i + '"><b id="qv' + i + '">0 %</b></div>'; }).join("");
    function run() {
      extra = num(document.getElementById("qex"));
      var rows = [], ahorro = 0;
      gr.forEach(function (x, i) { var p = +document.getElementById("q" + i).value; pct[x.g] = p; var d = -x.av * p / 100; ahorro += d; document.getElementById("qv" + i).textContent = (p > 0 ? "+" : "") + p + " %"; rows.push({ n: x.g, d: d, p: p, av: x.av }); });
      var inv = ahorro + extra, ing = sum(S.ing.slice(0, c)) / c, base = sum(S.si.slice(0, c)) / c, tasa0 = ing ? base / ing * 100 : 0, tasa1 = ing ? (base + inv) / ing * 100 : 0;
      var g = Math.pow(1 + rm, anos * 12), cap = rm ? inv * (g - 1) / rm : inv * anos * 12;
      document.getElementById("qk").innerHTML = CH.kp("Ahorro extra al mes", eur(inv), inv >= 0 ? "pos" : "neg", eur(inv * 12) + " al año") + CH.kp("Tasa de ahorro", pc(tasa1), "", "antes " + pc(tasa0)) + CH.kp("Capital extra a los " + (J.edad || 65), eur(cap), cap >= 0 ? "pos" : "neg", "al " + pc(r * 100, 1) + " anual real") + CH.kp("Renta mensual extra", eur(cap * 0.04 / 12), "", "con el 4 % de retirada");
      document.getElementById("qtb-b").innerHTML = table(["Grupo", "Gasto medio", "Cambio", "Efecto al mes"], rows.map(function (x) { return [esc(x.n), eur(x.av), (x.p > 0 ? "+" : "") + x.p + " %", '<span class="' + (x.d > 0.5 ? "pos" : x.d < -0.5 ? "neg" : "") + '">' + (x.d > 0 ? "+" : "") + eur(x.d) + "</span>"]; }).concat(extra ? [["Inversión extra", "", "", '<span class="pos">+' + eur(extra) + "</span>"]] : []).concat([["<b>Total</b>", "<b>" + eur(total) + "</b>", "", "<b>" + (inv > 0 ? "+" : "") + eur(inv) + "</b>"]]));
      var metas = metasList(), hoy = new Date();
      document.getElementById("qob-b").innerHTML = metas.length ? table(["Objetivo", "Antes", "Con el cambio", "Adelantas"], metas.map(function (m) { var a = monthsTo(m), m2 = { n: m.n, meta: m.meta, actual: m.actual, mes: Math.max(0, m.mes + inv), rent: m.rent }, b = monthsTo(m2); return [esc(m.n), a == null ? "no llegas" : fdate(addMonths(hoy, a)), b == null ? "no llegas" : fdate(addMonths(hoy, b)), a != null && b != null ? '<span class="' + (a - b > 0 ? "pos" : "") + '">' + (a - b > 0 ? dur(a - b) : "nada") + "</span>" : (b != null ? "pasa a llegar" : "-")]; })) : '<p class="muted">No hay objetivos definidos.</p>';
    }
    box.addEventListener("input", run); document.getElementById("qex").addEventListener("input", run);
    host.querySelector(".chead .ctl").addEventListener("click", function (e) { var b = e.target.getAttribute && e.target.getAttribute("data-p"); if (!b) return; gr.forEach(function (x, i) { var el = document.getElementById("q" + i); el.value = b === "cero" ? 0 : (["Ocio, viajes y suscripciones", "Personal", "Formación", "Otros"].indexOf(x.g) >= 0 ? -10 : 0); }); run(); });
    run();
  }

  /* ---------------------------------------------------------------- HITOS */
  function hitos(host) {
    var hoy = new Date(), P = D.piso, sp = store("plan_split", {}), pA = sp.plazoA || 5, pB = sp.plazoB || 25, J = D.jubilacion;
    var m = /(\d)\D*trimestre de (\d{4})/i.exec(P.entrega || ""), ent = m ? new Date(+m[2], +m[1] * 3 - 1, 1) : new Date(2028, 2, 1);
    var it = [
      { d: new Date(2027, 9, 1), n: "Última mensualidad de obra", t: "24 mensualidades desde noviembre de 2025", c: CAT[1] },
      { d: ent, n: "Entrega del piso y escritura", t: esc(P.entrega) + ". IVA y gastos de escritura", c: CAT[0] },
      { d: addMonths(ent, pA * 12), n: "Fin de la devolución del tramo A", t: "Préstamo familiar a " + pA + " años, tipo 0 %", c: CAT[2] },
      { d: addMonths(ent, pB * 12), n: "Hipoteca pagada", t: "Tramo B a " + pB + " años", c: CAT[5] },
      { d: new Date(hoy.getFullYear() + J.edadRetiro - J.edadActual, 0, 1), n: "Retiro a los " + J.edadRetiro + " años", t: "Jubilación en " + esc(J.destino) + " (aprox.)", c: GR }
    ];
    metasList().forEach(function (g) { var n = monthsTo(g); if (n != null) it.push({ d: addMonths(hoy, n), n: g.n, t: "Objetivo, a tu ritmo actual", c: CAT[6] }); });
    it.sort(function (a, b) { return a.d - b.d; });
    var fin = it[it.length - 1].d, tot = Math.max(1, (fin - hoy) / 2629800000);
    host.innerHTML = '<div class="card"><div class="chead"><h2>Próximos hitos</h2></div><p class="muted small" style="margin:0 0 10px">Fechas calculadas con tus datos: la ficha del piso, el split de la hipoteca y tus objetivos. El retiro es aproximado (año de calendario).</p><div class="hit">' +
      it.map(function (x) { var meses = (x.d - hoy) / 2629800000, past = meses <= 0; return '<div class="hi' + (past ? " pas" : "") + '"><i style="background:' + x.c + '"></i><div class="hm"><b>' + esc(x.n) + "</b><span>" + x.t + '</span></div><div class="hd"><b>' + fdate(x.d) + "</b><span>" + (past ? "ya pasó" : "dentro de " + dur(meses)) + '</span></div><div class="ht"><span style="left:' + Math.min(100, Math.max(0, meses / tot * 100)).toFixed(1) + "%;background:" + x.c + '"></span></div></div>'; }).join("") + "</div></div>";
  }

  /* ---------------------------------------------------------------- PÁGINA */
  var TABS = [["objetivos", "Objetivos"], ["jubilacion", "Jubilación"], ["hitos", "Calendario"], ["prevision", "Previsión del año"], ["quesi", "¿Y si...?"]];
  function page(app, sub, ext) {
    var key = TABS.some(function (t) { return t[0] === sub; }) ? sub : "objetivos";
    app.innerHTML = head("Futuro", "Objetivos, jubilación y decisiones", "Cuándo llegas a cada meta, la jubilación, las fechas que vienen, cómo cerrarás el año y qué pasa si cambias tus gastos. Parte de tus datos reales y no supone rentabilidades: puedes poner una tú si quieres probar.") +
      '<div class="mtabs" role="tablist">' + TABS.map(function (t) { return '<a role="tab" href="#/futuro/' + t[0] + '" class="' + (t[0] === key ? "on" : "") + '" aria-selected="' + (t[0] === key) + '">' + t[1] + "</a>"; }).join("") + '</div><div id="htab"></div>' +
      '<p class="foot">Cálculos orientativos con tus datos y supuestos editables. No es asesoramiento personalizado.</p>';
    var h = document.getElementById("htab");
    ({ objetivos: objetivos, jubilacion: ext && ext.jubilacion ? ext.jubilacion : objetivos, prevision: prevision, quesi: quesi, hitos: hitos })[key](h);
  }
  return { page: page, metasList: metasList, monthsTo: monthsTo };
};
