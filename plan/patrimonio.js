/* Patrimonio: dashboard de la cartera real, informe y análisis, proyección y planes de futuro.
   Datos: informe completo (agregado) del portal de Renta 4, leído con herramientas/leer_informe.py. */
window.PlanPatrimonio = function (U) {
  "use strict";
  var esc = U.esc, eur = U.eur, pc = U.pc, sum = U.sum, store = U.store, save = U.save, CH = U.charts, D = U.D;
  var COL = { rv: "#2a5ca8", rf: "#1f7a4d", cr: "#8a5cc7", ef: "#f2a600" };
  var NOM = { rv: "Renta variable", rf: "Renta fija y monetario", cr: "Capital riesgo", ef: "Efectivo" };
  var ORD = ["rv", "rf", "cr", "ef"];
  var GCOL = { "EEUU": "#2a5ca8", "Global": "#00b894", "Emergentes": "#f47230", "Europa": "#8a5cc7" };

  var C = window.CARTERA || { fecha: "", pos: [], plan: [], dist: { geo: [], activo: [] }, evo: [] }, POS = C.pos, FECHA = C.fecha;
  function plk(k) { return sum(C.plan.filter(function (x) { return x.k === k && !x.e; }).map(function (x) { return x.v; })); }
  var PLAN = { rv: plk("rv"), rf: plk("rf"), ef: sum(C.plan.filter(function (x) { return x.e || x.k === "ef"; }).map(function (x) { return x.v; })) };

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
  function hb(items, total) {
    var mx = Math.max.apply(null, items.map(function (i) { return i.v; }).concat([1])), t = total || sum(items.map(function (i) { return i.v; }));
    return items.map(function (it) { return '<div class="hb" data-tip="' + at(it.n + ": " + eur(it.v) + " (" + pc(it.v / t * 100) + ")") + '" tabindex="0"><span>' + esc(it.n) + (it.sub ? '<br><small class="muted">' + esc(it.sub) + "</small>" : "") + '</span><div class="t"><span style="width:' + (it.v / mx * 100).toFixed(1) + "%;background:" + it.c + '"></span></div><em>' + pc(it.v / t * 100) + "</em></div>"; }).join("");
  }
  function evoSvg(evo) {
    var W = 700, H = 210, pl = 44, pr = 14, pt = 14, pb = 28, v = evo.map(function (e) { return e[1]; }), lo = Math.floor(Math.min.apply(null, v)), hi = Math.ceil(Math.max.apply(null, v));
    function x(i) { return pl + i / (evo.length - 1) * (W - pl - pr); }
    function y(q) { return pt + (hi - q) / ((hi - lo) || 1) * (H - pt - pb); }
    var o = "", q;
    for (q = lo; q <= hi; q++) o += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(q).toFixed(1) + '" y2="' + y(q).toFixed(1) + '" stroke="#ece9ee"/><text x="' + (pl - 6) + '" y="' + (y(q) + 4).toFixed(1) + '" font-size="11.5" fill="#6b6570" text-anchor="end">' + q + "</text>";
    ["ene", "abr", "jul", "oct"].forEach(function (m, i) { var d = i * 91 / 359; o += '<text x="' + (pl + d * (W - pl - pr)).toFixed(1) + '" y="' + (H - 8) + '" font-size="11.5" fill="#6b6570">' + m + "</text>"; });
    function xd(e) { var p = e[0].split("/"), d = new Date(2026, +p[1] - 1, +p[0]), ini = new Date(2026, 0, 1); return pl + Math.round((d - ini) / 864e5) / 359 * (W - pl - pr); }
    o += '<polyline fill="none" stroke="#a3173f" stroke-width="2.5" stroke-linejoin="round" points="' + evo.map(function (e) { return xd(e).toFixed(1) + "," + y(e[1]).toFixed(1); }).join(" ") + '"/>';
    evo.forEach(function (e) { o += '<circle cx="' + xd(e).toFixed(1) + '" cy="' + y(e[1]).toFixed(1) + '" r="4" fill="#a3173f" data-tip="' + at(e[0] + "/2026: " + String(e[1]).replace(".", ",")) + '" tabindex="0"/>'; });
    return '<svg class="ch" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Evolución en 2026, índice base 100">' + o + "</svg>";
  }
  function badge(c, t) { return '<span class="badge ' + c + '">' + t + "</span>"; }
  function num(id) { var e = document.getElementById(id); return e ? (parseFloat(String(e.value).replace(",", ".")) || 0) : 0; }
  function field(id, label, v) { return '<div><label for="' + id + '">' + label + '</label><input id="' + id + '" inputmode="decimal" value="' + esc(v) + '"></div>'; }
  function gasto() { var S = U.S, t = 0; if (!S || !S.hasP || !S.cer) return 0; S.grupos.forEach(function (g, gi) { if (g !== "Vivienda y hogar") t += sum(S.gt[gi].slice(0, S.cer)) / S.cer; }); return t; }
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
    t.innerHTML = '<div class="kpis" id="dk"></div>' + '<div class="grid2">' + card("d1", "Por clase de activo") + (C.evo && C.evo.length > 2 ? card("d2", "Evolución en 2026", "", "Índice que da el informe del portal (base 100 el 1 de enero). Pasa el ratón por un punto para ver el valor.") : card("d2", "Reparto geográfico")) + "</div>" +
      '<div class="g3">' + card("d4", "Peso de cada posición", "", "Sin contar el efectivo. Pasa el ratón por una barra para ver el detalle.") + card("d8", "Agregado por categoría") + (C.dist && C.dist.geo && C.dist.geo.length ? card("d7", "Reparto geográfico", "", "Tal como lo da el informe del portal. Incluye el capital riesgo y el efectivo en Otros, por eso Otros pesa tanto.") : "") + "</div>" + card("i3", "Todas las posiciones", "", NOTA_POS) +
      "";
    document.getElementById("dk").innerHTML = CH.kp("Patrimonio total", eur(m.T), "", "informe del portal, " + FECHA, "#/patrimonio") + CH.kp("Renta variable", eur(K.rv), "", pc(K.rv / m.T * 100) + " del total", "#/patrimonio") + CH.kp("Renta fija y monetario", eur(K.rf), "", pc(K.rf / m.T * 100) + " del total") + CH.kp("Capital riesgo", eur(K.cr), "", pc(K.cr / m.T * 100) + " del total, ilíquido") + CH.kp("Efectivo", eur(K.ef), "", pc(K.ef / m.T * 100) + " del total") + CH.kp("Liquidez accesible", eur(m.liq), "pos", "renta fija, monetario y efectivo");
    document.getElementById("d1-b").innerHTML = CH.donut(ORD.map(function (k) { return { n: NOM[k], v: K[k], c: COL[k] }; }).filter(function (i) { return i.v > 0; }), "Patrimonio");
    (function () {
      var d1 = document.getElementById("d1-b"), cur = "";
      function mark() { Array.prototype.forEach.call(d1.querySelectorAll("[data-tip]"), function (n) { var nm = (n.getAttribute("data-tip") || "").split(": ")[0]; n.classList.toggle("sel", !!cur && nm === cur); }); }
      d1.addEventListener("click", function (e) {
        var n = e.target.closest ? e.target.closest("[data-tip]") : null; if (!n) return;
        var nm = (n.getAttribute("data-tip") || "").split(": ")[0], f = document.getElementById("f-c"); if (!f || ORD.map(function (k) { return NOM[k]; }).indexOf(nm) < 0) return;
        cur = cur === nm ? "" : nm; f.value = cur; f.dispatchEvent(new Event("change")); mark();
        var z = document.getElementById("i3"); if (z && cur && z.scrollIntoView) z.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
      var fc = null; setTimeout(function () { fc = document.getElementById("f-c"); if (fc) fc.addEventListener("change", function () { cur = fc.value; mark(); }); }, 0);
    })();
    if (C.evo && C.evo.length > 2) {
      var e0 = C.evo[0][1], e1 = C.evo[C.evo.length - 1][1], rt = (e1 / e0 - 1) * 100;
      document.getElementById("d2-b").innerHTML = '<p style="margin:0 0 6px"><b>' + (rt >= 0 ? "+" : "") + pc(rt) + "</b> en lo que va de 2026 según el informe.</p>" + evoSvg(C.evo);
    } else document.getElementById("d2-b").innerHTML = "";
    if (document.getElementById("d7")) document.getElementById("d7-b").innerHTML = hb(C.dist.geo.map(function (g) { return { n: g[0], v: g[1], c: g[0] === "Otros" ? "#b9b4bd" : "#2a5ca8" }; }));
    (function () {
      var MS = { "Amundi Floating Rate Euro Corp": "EUR Corporate Bond - Short Term", "iShares Core S&P 500": "RV USA Cap. Grande Blend", "Xtrackers MSCI World Momentum": "RV Global Cap. Grande Growth", "Invesco QQQ (Nasdaq 100)": "RV USA Cap. Grande Growth", "Renta 4 Renta Fija R": "RF Diversificada Corto Plazo EUR", "Buy & Hold Luxembourg 2 (monetario)": "RF Flexible EUR", "Renta 4 Renta Fija 6 Meses": "Mercado Monetario Estable EUR", "Vanguard Emerging Markets Stock Index": "RV Global Emergente",
        "Fidelity S&P 500 Index (EUR)": "RV USA Cap. Grande Blend*", "Fidelity S&P 500 Index (EUR cubierto)": "RV USA Cap. Grande Blend*", "Fidelity MSCI World Index": "RV Global Cap. Grande Blend*", "Vanguard Global Stock Index": "RV Global Cap. Grande Blend*", "Amundi MSCI EMU ESG": "RV Zona Euro Cap. Grande*", "iShares EUR Ultrashort Bond": "Sin categoría en tu hoja*", "Cardumen Opportunity Fund I": "Capital riesgo (sin categoría)", "Cardumen DeepTech Fund II": "Capital riesgo (sin categoría)" };
      var host = document.getElementById("d4-b"), agg = {};
      POS.forEach(function (p) { if (p.k === "ef") return; var c = (MS[p.n] || "Sin categoría*").replace(/\*$/, ""); agg[c] = (agg[c] || 0) + val(p); });
      host.innerHTML = hb(POS.filter(function (p) { return p.k !== "ef"; }).slice().sort(function (a, b) { return val(b) - val(a); }).slice(0, 10).map(function (p) { var c = MS[p.n] || "Sin categoría*", k = c.replace(/\*$/, ""); return { n: p.n, v: val(p), c: COL[p.k], sub: c }; }), m.T) + CH.legend(ORD.filter(function (k) { return k !== "ef"; }).map(function (k) { return [NOM[k], COL[k]]; })) + '<p class="muted small cn" style="margin:8px 0 0">Debajo de cada producto va su categoría Morningstar (de tu hoja de fondos). Las marcadas con * no están en la hoja y las he asignado por equivalencia.</p>';
      document.getElementById("d8-b").innerHTML = hb(Object.keys(agg).map(function (k) { var o = null; POS.forEach(function (p) { if (!o && p.k !== "ef" && (MS[p.n] || "Sin categoría*").replace(/\*$/, "") === k) o = p; }); var st = Object.keys(MS).some(function (n) { return MS[n].replace(/\*$/, "") === k && /\*$/.test(MS[n]); }); return { n: k + (st ? "*" : ""), v: agg[k], c: COL[o.k] }; }).sort(function (x, y) { return y.v - x.v; }), m.T) + '<p class="muted small cn" style="margin:8px 0 0">Suma de los productos de cada categoría Morningstar. Con * las categorías que no están en tu hoja y he asignado por equivalencia.</p>';
    })();
  }

  /* ------------------------------------------------------------------ INFORME */
  function checks(m) {
    var K = m.K, c = [];
    c.push({ l: m.rvInv < 25 ? "am" : m.rvInv < 50 ? "bl" : "gn", t: "Peso de la renta variable", d: "La renta variable es el " + pc(K.rv / m.T * 100) + " del patrimonio y el " + pc(m.rvInv) + " de lo invertido en renta variable y renta fija. Con horizonte largo es una cifra baja: el crecimiento depende sobre todo de lo que aportes." + (m.rvInv < 25 ? " El plan de aportaciones va corrigiéndolo poco a poco." : ""), b: pc(m.rvInv, 0) + " de lo invertido" });
    c.push({ l: m.top1 > 20 ? "rd" : m.top1 > 12 ? "am" : "gn", t: "Concentración", d: "La mayor posición es " + m.top.n + " con " + pc(m.top1) + " del patrimonio. Las tres mayores suman el " + pc(m.top3) + ".", b: pc(m.top1, 0) + " en una posición" });
    c.push({ l: K.cr / m.T > 0.25 ? "am" : "gn", t: "Capital riesgo", d: "Cardumen pesa el " + pc(K.cr / m.T * 100) + " y no se puede rescatar cuando quieras. Son dos fondos del mismo gestor. Conviene tener claro el calendario de desembolsos pendientes y de devoluciones.", b: pc(K.cr / m.T * 100, 0) + " ilíquido" });
    var exceso = m.gas ? K.ef - 6 * m.gas : 0, lq = m.gas ? m.liq / m.gas : 0;
    c.push({ l: m.gas && m.cob < 6 ? "am" : "gn", t: "Fondo de emergencia", d: "Entre efectivo (" + eur(K.ef) + ") y monetario hay unos " + (m.gas ? m.cob.toFixed(1).replace(".", ",") : "-") + " meses de tu gasto medio sin vivienda (" + eur(m.gas) + "), frente al objetivo de seis. Contando toda la renta fija de corto plazo, la liquidez cubre unos " + lq.toFixed(0) + " meses. Las aportaciones de " + eur(PLAN.ef + PLAN.rf) + " al mes a Renta 4 Renta Fija 6 Meses (1.000 € de renta fija más 300 € del fondo de emergencia) van cerrando la diferencia." + (exceso > 0 ? " Por encima de seis meses quedan " + eur(exceso) + " sin destino claro." : ""), b: m.gas ? m.cob.toFixed(1).replace(".", ",") + " meses" : "-" });
    c.push({ l: m.small >= m.rvN / 2 ? "am" : "gn", t: "Renta variable fragmentada", d: "La renta variable está repartida en " + m.rvN + " posiciones y " + m.small + " valen menos de 1.000 €. El S&P 500 aparece en " + m.sp + " líneas (ETF, fondo en euros y fondo cubierto).", b: m.rvN + " posiciones" });
    c.push({ l: m.usP > 60 ? "am" : "gn", t: "Exposición a EEUU", d: "El " + pc(m.usP) + " de la renta variable es de EEUU (S&P 500 y Nasdaq 100). Emergentes y Europa suman solo el " + pc(m.otras) + ".", b: pc(m.usP, 0) + " de la renta variable" });
    c.push({ l: "bl", t: "Renta fija", d: "Toda la renta fija es de corto plazo o flotante (Amundi Floating Rate, iShares Ultrashort, Renta 4 Renta Fija, monetarios). Tiene poco riesgo de tipos y una rentabilidad limitada. Cumple bien como colchón de liquidez.", b: eur(K.rf) });
    var pl = m.cr1 - m.cr0;
    c.push({ l: "gn", t: "Plusvalía latente de Cardumen", d: "Según el portal, Cardumen vale " + eur(m.cr1) + " frente a " + eur(m.cr0) + " de coste: " + eur(pl) + " (" + pc(pl / m.cr0 * 100) + "). Es una valoración del gestor, no un precio de mercado.", b: "+" + eur(pl) });
    return c;
  }
  function diag(t) {
    var m = metrics(), K = m.K, cs = checks(m), cls = { gn: "b-gn", am: "b-am", rd: "b-rd", bl: "b-bl" }, ok = cs.filter(function (x) { return x.l === "gn"; }).length, at2 = cs.filter(function (x) { return x.l === "am" || x.l === "rd"; }).length;
    t.innerHTML = '<div class="card"><div class="chead"><h2>Diagnóstico</h2><div class="ctl"><button class="btn ghost" id="imp" type="button">Imprimir o guardar PDF</button></div></div><p style="margin:0 0 6px">De ' + cs.length + " puntos revisados, " + ok + " están bien y " + at2 + " merecen atención.</p><div id=\"i1-b\"></div></div>" +
      card("i2", "Ideas para valorar", "", "Son ideas para pensar, no recomendaciones. Cada una depende de tus objetivos, de la fiscalidad de los traspasos y de los costes.");
    document.getElementById("i1-b").innerHTML = cs.map(function (x) { return '<div class="rowx" style="align-items:flex-start;margin:10px 0"><div style="min-width:90px">' + badge(cls[x.l], x.l === "gn" ? "Bien" : x.l === "bl" ? "Dato" : x.l === "rd" ? "Revisar" : "Atención") + '</div><div style="flex:1"><b>' + esc(x.t) + "</b><br><span class=\"muted\">" + esc(x.d) + "</span></div></div>"; }).join("");
    var id = [];
    if (m.rvInv < 50) id.push("Subir el peso de la renta variable con las aportaciones nuevas en lugar de vender renta fija. El plan actual dedica " + eur(PLAN.rv) + " al mes a renta variable y " + eur(PLAN.rf) + " a renta fija.");
    if (m.gas && K.ef > 6 * m.gas) id.push("Decidir qué hacer con " + eur(K.ef - 6 * m.gas) + " de efectivo que superan seis meses de gasto.");
    if (m.sp > 2) id.push("Reunir el S&P 500 en una sola línea (hoy hay " + m.sp + "), o decidir cuánto va cubierto y cuánto sin cubrir, para simplificar el seguimiento.");
    if (m.usP > 60) id.push("Revisar si quieres más peso en Europa y emergentes: ahora son el " + pc(m.otras, 0) + " de la renta variable.");
    id.push("Seguir la posición de " + m.top.n + " (" + pc(m.top1, 0) + " del patrimonio): es de bajo riesgo, pero concentra mucho en un único ETF.");
    id.push("Anotar el capital pendiente de desembolsar en Cardumen y las fechas previstas de distribución, para saber la liquidez real.");
    document.getElementById("i2-b").innerHTML = '<ul class="ins">' + id.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
    document.getElementById("imp").addEventListener("click", function () { window.print(); });
  }
  function resumen(t) { t.innerHTML = '<div id="r1"></div>'; dash(document.getElementById("r1")); posiciones(null, "wide"); /* El diagnóstico y las ideas (diag) ya no se muestran en la web: van como texto en Claude al subir los informes mensuales */ }
  var NOTA_POS = "A 3 y 5 años: rentabilidad anualizada en euros que da el portal a 25/12/2026. n.d.: sin dato (el Invesco QQQ no lo da en su ficha, el iShares Ultrashort aún no tiene 5 años y el capital riesgo aún no tiene 3).";
  function posiciones(t, embed) {
    var m = metrics(), K = m.K;
    if (!embed) t.innerHTML = card("i3", "Todas las posiciones", "", "A 3 y 5 años: rentabilidad anualizada en euros que da el portal a 25/12/2026. n.d.: sin dato (el Invesco QQQ no lo da en su ficha, el iShares Ultrashort aún no tiene 5 años y el capital riesgo aún no tiene 3).");
    var GES = [[/amundi/i, "Amundi", "#0b6ea8"], [/cardumen/i, "Cardumen", "#6b3fa0"], [/renta 4/i, "Renta 4", "#a3173f"], [/ishares/i, "iShares", "#1a1a1a"], [/buy & hold/i, "Buy & Hold", "#2d7a4f"], [/xtrackers/i, "Xtrackers", "#0a3d91"], [/invesco/i, "Invesco", "#1f5fbf"], [/fidelity/i, "Fidelity", "#2e8b3d"], [/vanguard/i, "Vanguard", "#8c1c1c"]];
    function ges(n) { var r = ["Otra", "#777"]; GES.forEach(function (g) { if (g[0].test(n)) r = [g[1], g[2]]; }); return r; }
    function ini(g) { var w = g.split(/[ &]+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[1][0] : g.slice(0, 2)).toUpperCase(); }
    var DOM = { "Amundi": "amundi.com", "Renta 4": "renta4.es", "iShares": "ishares.com", "Buy & Hold": "buyandhold.es", "Xtrackers": "dws.com", "Invesco": "invesco.com", "Fidelity": "fidelityinternational.com", "Vanguard": "vanguard.com" };
    function logo(g, c) { var d = DOM[g], i = esc(ini(g)); return '<span class="gl' + (d ? " gi" : "") + '" style="background:' + c + '" title="' + esc(g) + '">' + (d ? '<img src="https://www.google.com/s2/favicons?sz=128&domain=' + encodeURIComponent(d) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.className=\'gl\';this.parentNode.textContent=\'' + i + '\'">' : i) + "</span>"; }
    var all = POS.filter(function (p) { return p.k !== "ef"; }).slice().sort(function (a, b) { return val(b) - val(a); }).map(function (p) { var g = ges(p.n); return { p: p, g: g[0], c: g[1] }; });
    all.push({ ef: 1, g: "Efectivo", c: "#999" });
    function uniq(f) { var o = []; all.forEach(function (x) { var v = f(x); if (v && o.indexOf(v) < 0) o.push(v); }); return o; }
    function sel(id, lbl, vals) { return '<label class="fl"><span class="muted small">' + lbl + '</span><select id="' + id + '"><option value="">Todas</option>' + vals.map(function (v) { return '<option value="' + esc(v) + '">' + esc(v) + "</option>"; }).join("") + "</select></label>"; }
    var host = document.getElementById("i3-b");
    host.innerHTML = '<div class="fbar">' + sel("f-g", "Gestora", uniq(function (x) { return x.g; })) + sel("f-t", "Tipo", uniq(function (x) { return x.ef ? "Efectivo" : x.p.t; })) + sel("f-c", "Clase", uniq(function (x) { return x.ef ? NOM.ef : NOM[x.p.k]; })) + sel("f-z", "Grupo", uniq(function (x) { return x.ef ? "Efectivo" : x.p.g; })) + '<input id="f-q" type="search" placeholder="Buscar posición"></div><div id="f-t-out"></div>';
    function draw() {
      var fg = document.getElementById("f-g").value, ft = document.getElementById("f-t").value, fc = document.getElementById("f-c").value, fz = document.getElementById("f-z").value, q = document.getElementById("f-q").value.toLowerCase(), tv = 0, tp = 0;
      var rows = all.filter(function (x) {
        var n = x.ef ? "Saldo en cuenta" : x.p.n, t = x.ef ? "Efectivo" : x.p.t, c = x.ef ? NOM.ef : NOM[x.p.k], z = x.ef ? "Efectivo" : x.p.g;
        return (!fg || x.g === fg) && (!ft || t === ft) && (!fc || c === fc) && (!fz || z === fz) && (!q || n.toLowerCase().indexOf(q) >= 0);
      }).map(function (x) {
        var v = x.ef ? K.ef : val(x.p); tv += v; tp += v / m.T * 100;
        if (x.ef) return ['<span class="pn">' + logo("Efectivo", x.c) + "<span>Saldo en cuenta</span></span>", "Efectivo", NOM.ef, "Efectivo", "", "", eur(v), pc(v / m.T * 100)];
        var p = x.p;
        return ['<span class="pn">' + logo(x.g, x.c) + "<span>" + esc(p.n) + '<small class="muted"> ' + esc(x.g) + "</small></span></span>", esc(p.t), esc(NOM[p.k]), esc(p.g), p.r3 != null ? pc(p.r3) : "n.d.", p.r5 != null ? pc(p.r5) : "n.d.", eur(v), pc(v / m.T * 100)];
      });
      document.getElementById("f-t-out").innerHTML = table(embed === true ? ["Posición", "A 3 años", "A 5 años", "Valor", "Peso"] : ["Posición", "Tipo", "Clase", "Grupo", "A 3 años", "A 5 años", "Valor", "Peso"], embed === true ? rows.map(function (r) { return [r[0], r[4], r[5], r[6], r[7]]; }) : rows, '<tfoot><tr><th colspan="' + (embed === true ? 3 : 6) + '">' + (rows.length === all.length ? "Total" : "Suma de lo filtrado (" + rows.length + ")") + '</th><th class="num">' + eur(tv) + '</th><th class="num">' + pc(tp, 1) + "</th></tr></tfoot>");
    }
    ["f-g", "f-t", "f-c", "f-z"].forEach(function (id) { document.getElementById(id).addEventListener("change", draw); });
    document.getElementById("f-q").addEventListener("input", draw);
    draw();
  }

  /* ------------------------------------------------------------------ APORTACIONES */
  function tasaP(p, modo) { if (!p || modo === "0") return 0; var r3 = p.r3, r5 = p.r5; if (modo === "3") return r3 != null ? r3 : 0; var r = r5 != null ? r5 : (r3 != null ? r3 : null); if (r == null) return 0; return modo === "5m" && p.k === "rv" ? r - 4 : r; }
  function rentaComp() { var r = store("plan_rent", 0); return typeof r === "number" ? r : 0; }
  function proy(t, modo) {
    var PM = modo === "proy";
    var P = store("plan_dproy4", { anos: 10, mult: 1, real: false }), apBase = PLAN.rv + PLAN.rf + PLAN.ef, S = U.S, hasP = !!(S && S.hasP), M = hasP ? S.M : null, nm = hasP ? Object.keys(M.ahorro) : [], aport = hasP ? sum(M.ahorro[nm[0]].slice(0, S.ult)) + sum(M.ahorro[nm[nm.length - 1]].slice(0, S.ult)) : 0, INF = 2;
    function byName(n) { var r = null; POS.forEach(function (p) { if (p.n === n) r = p; }); return r; }
    function tasa(p, modo) { if (!p || modo === "0") return 0; var r3 = p.r3, r5 = p.r5; if (modo === "3") return r3 != null ? r3 : 0; var r = r5 != null ? r5 : (r3 != null ? r3 : null); if (r == null) return 0; return modo === "5m" && p.k === "rv" ? r - 4 : r; }
    function pots(modo, mu) {
      mu = mu == null ? P.mult : mu;
      var o = [], ef = 0;
      POS.forEach(function (p) { if (p.k === "ef") ef += val(p); else o.push({ n: p.n, b: val(p), r: p.k === "cr" ? 0 : tasa(p, modo), c: 0, ap: 0 }); });
      o.push({ n: "Efectivo", b: ef, r: 0, c: 0, ap: 0, ef: 1 });
      C.plan.forEach(function (x) { var q = null; o.forEach(function (z) { if (x.p ? z.n === x.p : z.ef && x.k === "ef") q = z; }); if (q) q.c += x.v * mu; });
      return o;
    }
    function sim(anos, modo, mu) {
      var o = pots(modo, mu), out = [sum(o.map(function (z) { return z.b; }))], m;
      o.forEach(function (z) { z.g = Math.pow(1 + z.r / 100, 1 / 12) - 1; });
      for (m = 1; m <= anos * 12; m++) { o.forEach(function (z) { z.b = z.b * (1 + z.g) + z.c; z.ap += z.c; }); out.push(sum(o.map(function (z) { return z.b; }))); }
      sim.last = o; return out;
    }
    function at12(modo, anos) { return sim(anos, modo)[anos * 12]; }
    function dfl(v, anos) { return P.real ? v / Math.pow(1 + INF / 100, anos) : v; }
    var ap = apBase * P.mult, ESC = [["5m", "Pesimista", "#c0392b"], ["5", "Base", "#a3173f"], ["3", "Optimista", "#00b894"]];
    function notaR() { return (P.real ? "<b>Euros de hoy</b>: cada cifra futura se descuenta por la inflación (" + String(INF).replace(".", ",") + " % anual) para decirte cuánto poder de compra tendrá. Ejemplo: " + eur(100000) + " dentro de " + P.anos + " años equivalen a unos " + eur(Math.round(100000 / Math.pow(1 + INF / 100, P.anos) / 100) * 100) + " de hoy." : "<b>Euros de cada año</b>: es el saldo que verás en la cuenta ese año, con los precios de entonces. Con una inflación del " + String(INF).replace(".", ",") + " % anual parte de la subida es solo inflación; para ver cuánto podrás comprar, cambia a «Euros de hoy»."); }
    function opts(id, items, cur) { return '<div class="seg" role="group" id="' + id + '">' + items.map(function (i) { return '<button type="button" class="' + (String(cur) === String(i[0]) ? "on" : "") + '" data-v="' + i[0] + '">' + i[1] + "</button>"; }).join("") + "</div>"; }
    function row(l, h) { return '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:6px 0"><span class="muted small" style="min-width:92px">' + l + "</span>" + h + "</div>"; }
    var full = '<div class="pwrap">' + card("ap1", "Tu plan de aportaciones real") +
      card("seg", "Seguimiento de aportaciones desde 2027", "", "Empezamos el seguimiento en enero de 2027. Apunta cada mes lo que aportas de verdad (cartera y emergencia juntas) y verás cuánto llevas frente a lo previsto. Los importes se guardan en este navegador.") +
      '<div class="card"><div class="chead"><h2>Proyección de tu patrimonio</h2></div>' +
      '<div class="prow">' + row("Plazo", opts("dp-p", [[3, "3 años"], [5, "5 años"], [7, "7 años"], [10, "10 años"]], P.anos)) + row("Aportaciones", opts("dp-m", [[0.75, "75 %"], [1, "Las de hoy"], [1.25, "125 %"], [1.5, "150 %"]], P.mult)) + row("Importes", opts("dp-r", [["n", "Euros de cada año"], ["r", "Euros de hoy"]], P.real ? "r" : "n")) + "</div>" +
      '<p class="muted small cn" id="dp-note" style="margin:8px 0 0">' + notaR() + "</p>" +
      '<div class="scn" id="pk"></div>' +
      '<details class="how"><summary>Cómo se calculan los tres escenarios</summary><p class="muted small cn" style="margin:8px 0 0">Cada producto crece con su propia rentabilidad anualizada pasada, en euros y sin impuestos. <b>Base</b>: la de los últimos 5 años. <b>Pesimista</b>: la de 5 años restando 4 puntos a la renta variable. <b>Optimista</b>: la de 3 años. Lo que ya tienes y lo que aportas crecen igual; el efectivo, Cardumen y los productos sin dato, al 0 %. No se repetirá igual. "Euros de hoy" descuenta una inflación de ' + INF + " % anual (supuesto); lo aportado se muestra siempre en euros de cada momento.</p></details></div>" +
      '<div class="grid2">' + card("pc", "Evolución") + card("pt", "Por plazos") + "</div>" + card("pa", "Aportar más o menos", opts("dp-s", ESC.map(function (e) { return [e[0], e[1]]; }), P.sc || "5")) + card("pp", "Producto a producto") + "</div>";
    var cut = full.indexOf('<div class="card"><div class="chead"><h2>Proyección de tu patrimonio');
    t.innerHTML = PM ? '<div class="pwrap">' + full.slice(cut) : full.slice(0, cut) + "</div>";
    var mm = metrics(), metaE = 6 * mm.gas, actE = mm.cob * mm.gas, mesE = PLAN.ef + PLAN.rf, pcE = metaE ? Math.min(100, actE / metaE * 100) : 0, falta = Math.max(0, metaE - actE);
    var COL = ["#2a5ca8", "#4a7fc7", "#6f9ad6", "#93b4e2", "#b7cdee", "#1f7a4d"], grp = [], gi = {};
    C.plan.forEach(function (x) { var k = x.p || x.n; if (gi[k] == null) { gi[k] = grp.length; grp.push({ n: k, v: 0, f: [] }); } grp[gi[k]].v += x.v; grp[gi[k]].f.push(String(x.f).replace(", al fondo monetario", " de emergencia")); });
    grp.sort(function (a, b) { return b.v - a.v; });
    var split = grp.map(function (g, k) { return [g.n, g.v, COL[Math.min(k, COL.length - 1)], g.f.join(" + ")]; });
    var rvA = 0; C.plan.forEach(function (x) { if (x.k === "rv") rvA += x.v; });
    var CLS = [["Va a renta variable", rvA, "#2a5ca8"], ["Va a monetario (incluye emergencia)", apBase - rvA, "#1f7a4d"]];
    var emc = '<div style="margin:10px 0"><div class="card"><h2>Adónde va cada mes</h2><div class="ybar">' + CLS.map(function (x) { return '<span style="width:' + (x[1] / apBase * 100).toFixed(2) + "%;background:" + x[2] + '"></span>'; }).join("") + "</div>" +
      CLS.map(function (x) { return '<div class="rowx" style="justify-content:space-between;margin:5px 0"><span><i class="sw" style="background:' + x[2] + '"></i> ' + esc(x[0]) + "</span><span>" + pc(x[1] / apBase * 100, 0) + " · " + eur(x[1]) + " al mes</span></div>"; }).join("") + '<div style="height:10px"></div>' +
      table(["Producto", "Aportación al mes", "Peso", "Rent. anualizada 5 años"], split.map(function (x) { var pp = byName(x[0]); return ['<i class="sw" style="background:' + x[2] + '"></i> ' + esc(x[0]) + '<br><small class="muted">' + esc(x[3]) + "</small>", eur(x[1]), pc(x[1] / apBase * 100, 0), pp && pp.r5 != null ? pc(pp.r5) : "n.d."]; }), '<tfoot><tr><th>Total previsto</th><th class="num">' + eur(apBase) + '</th><th class="num">100 %</th><th class="num"></th></tr></tfoot>') +
      "</div></div>";
    var pl = '<p style="margin:0 0 4px">Aportas <b>' + eur(apBase) + "</b> al mes (" + eur(apBase * 12) + " al año). Abajo ves a qué producto va cada parte y con qué frecuencia.</p>";
    function rfmt(r) { return r != null ? pc(r) : "n.d."; }
    if (!PM) document.getElementById("ap1-b").innerHTML = emc;
    function seguimiento() {
      var el = document.getElementById("seg-b"); if (!el) return;
      var MES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"], A = store("plan_ap27", []);
      if (!(A instanceof Array)) A = [];
      function calc() {
        var acu = 0, pre = 0, n = 0, rows = MES.map(function (m, i) {
          var v = A[i], has = v != null && v !== "" && !isNaN(+v); pre += apBase; if (has) { acu += +v; n++; }
          var dif = has ? +v - apBase : null;
          return [m.slice(0, 3) + " 2027", eur(apBase), '<input type="number" min="0" step="50" inputmode="decimal" data-m="' + i + '" value="' + (has ? v : "") + '" placeholder="pendiente">', has ? '<span class="' + (dif >= 0 ? "pos" : "neg") + '">' + (dif >= 0 ? "+" : "") + eur(dif) + "</span>" : "-", has ? eur(acu) : "-"];
        });
        return { rows: rows, acu: acu, n: n, prev: apBase * n };
      }
      function draw() {
        var c = calc(), dif = c.acu - c.prev;
        el.innerHTML = '<div class="kpis" style="grid-template-columns:repeat(2,minmax(0,1fr))">' + CH.kp("Aportado en 2027", eur(c.acu), "", c.n ? c.n + (c.n === 1 ? " mes apuntado" : " meses apuntados") : "todavía sin meses apuntados") + CH.kp("Frente a lo previsto", c.n ? (dif >= 0 ? "+" : "") + eur(dif) : "-", c.n ? (dif >= 0 ? "pos" : "neg") : "", "sobre los meses apuntados") + "</div>" +
          table(["Mes", "Previsto", "Aportado", "Diferencia", "Acumulado"], c.rows);
        Array.prototype.forEach.call(el.querySelectorAll("input[data-m]"), function (inp) {
          inp.addEventListener("change", function () { var i = +inp.getAttribute("data-m"); A[i] = inp.value === "" ? null : +inp.value; save("plan_ap27", A); draw(); });
        });
      }
      draw();
    }
    function desglose() {
      var el = document.getElementById("ad-b"); if (!el) return;
      var tot0 = sum(POS.map(function (p) { return p.v; })), evo = C.evo || [], idxL = evo.length ? evo[evo.length - 1][1] : 100, rt = idxL - 100, n = hasP ? S.ult : 0, k;
      var kc = nm[nm.length - 1], ke = nm[0], ac = hasP ? M.ahorro[kc].slice(0, n) : [], ae = hasP ? M.ahorro[ke].slice(0, n) : [], apC = sum(ac), apE = sum(ae), apT = apC + apE;
      var endIdx = [], prv = 100, fl = 0, last;
      for (k = 0; k < n; k++) { last = null; evo.forEach(function (e) { if (+e[0].split("/")[1] === k + 1) last = e[1]; }); endIdx[k] = last != null ? last : prv; prv = endIdx[k]; }
      for (k = 0; k < n; k++) { var pv = k ? endIdx[k - 1] : 100, mid = (pv + endIdx[k]) / 2; fl += (ac[k] + ae[k]) * idxL / mid; }
      var v0 = (tot0 - fl) / (idxL / 100), gan = tot0 - v0 - apT;
      function wr(key) { var nu = 0, de = 0, tt = 0; POS.forEach(function (p) { tt += p.v; if (p[key] != null) { nu += p.v * p[key]; de += p.v; } }); return { r: de ? nu / de : null, cov: tt ? de / tt * 100 : 0 }; }
      var w3 = wr("r3"), w5 = wr("r5"), sg = function (v) { return (v >= 0 ? "+" : "") + pc(v); };
      var kp = '<div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr))">' + (hasP ? CH.kp("Aportado en 2026", eur(apT), "", eur(apC) + " a cartera y " + eur(apE) + " a emergencia (" + n + " meses de la hoja)") : "") + CH.kp("Valor ahora", eur(tot0), "", "a " + esc(FECHA) + ", a valor de mercado") +
        CH.kp("Rentabilidad acumulada 2026", sg(rt), rt >= 0 ? "pos" : "neg", "del 1 de enero al " + esc(FECHA.slice(0, 5)) + ", según el informe") + (hasP ? CH.kp("Ganancia estimada 2026", (gan >= 0 ? "+" : "") + eur(gan), gan >= 0 ? "pos" : "neg", "valor ahora menos lo aportado y lo que tenías en enero (estimado: " + eur(v0) + ")") : "") +
        CH.kp("Rentabilidad anualizada a 3 años", w3.r == null ? "n.d." : pc(w3.r), "", "media ponderada, " + pc(w3.cov, 0) + " de la cartera con dato") + CH.kp("Rentabilidad anualizada a 5 años", w5.r == null ? "n.d." : pc(w5.r), "", "media ponderada, " + pc(w5.cov, 0) + " de la cartera con dato") + "</div>";
      var g1 = "", g2 = '<div class="card"><div class="chead"><h2>Rentabilidad acumulada en 2026</h2></div>' + evoSvg(evo) + '<p class="muted small cn">Índice base 100 del 1 de enero. Es la rentabilidad de la cartera sin contar tus aportaciones.</p></div>';
      if (hasP) {
        var lb = M.meses.slice(0, n);
        g1 = '<div class="card"><div class="chead"><h2>Aportaciones de 2026 mes a mes</h2></div>' + CH.vbar(lb, [{ n: "Cartera a largo plazo", c: "#2a5ca8", v: ac }, { n: "Fondo de emergencia", c: "#14a38b", v: ae }], { stack: true, w: 700, h: 250, half: true, aria: "Aportaciones por mes" }) + CH.legend([["Cartera a largo plazo", "#2a5ca8"], ["Fondo de emergencia", "#14a38b"]]) + '<p class="muted small cn">Lo que anotas en la hoja como ahorro e inversión. Los meses altos (junio, diciembre) son aportaciones extra.</p></div>';
      }
      var acu = 0, mrows = hasP ? lb.map(function (m, i) { acu += ac[i] + ae[i]; return [m, eur(ac[i]), eur(ae[i]), eur(ac[i] + ae[i]), eur(acu)]; }) : [];
      var rowsP = POS.slice().sort(function (a, b) { return b.v - a.v; }).map(function (p) { var pp = C.plan.filter(function (x) { return x.p === p.n; }), ap = sum(pp.map(function (x) { return x.v; })); return [esc(p.n), eur(p.v), pc(p.v / tot0 * 100, 1), p.r3 != null ? pc(p.r3) : "n.d.", p.r5 != null ? pc(p.r5) : "n.d."]; });
      el.innerHTML = kp + '<div class="grid2">' + g1 + g2 + "</div>" + (hasP ? '<details class="how"><summary>Aportaciones mes a mes en tabla</summary>' + table(["Mes", "Cartera", "Emergencia", "Total", "Acumulado"], mrows, '<tfoot><tr><th>Total</th><th class="num">' + eur(apC) + '</th><th class="num">' + eur(apE) + '</th><th class="num">' + eur(apT) + '</th><th class="num"></th></tr></tfoot>') + "</details>" : "") +
        '<h3 class="h3s" style="margin:14px 0 4px">Qué tienes en cada producto</h3>' + table(["Producto", "Valor ahora", "Peso", "Rent. 3 años", "Rent. 5 años"], rowsP, '<tfoot><tr><th>Total</th><th class="num">' + eur(tot0) + '</th><th class="num">100 %</th><th class="num">' + (w3.r == null ? "n.d." : pc(w3.r)) + '</th><th class="num">' + (w5.r == null ? "n.d." : pc(w5.r)) + "</th></tr></tfoot>");
    }
    if (!PM) seguimiento();
    function run() {
      save("plan_dproy4", P);
      var n = P.anos * 12, hoy = sim(0, "0")[0], bs = dfl(at12("0", P.anos), P.anos);
      function tir(fv) { var lo = -0.02, hi = 0.05, g, k, v, f; for (k = 0; k < 60; k++) { g = (lo + hi) / 2; f = Math.pow(1 + g, n); v = hoy * f + (Math.abs(g) < 1e-9 ? ap * n : ap * (f - 1) / g); if (v > fv) hi = g; else lo = g; } return (Math.pow(1 + g, 12) - 1) * 100; }
      function wavg(modo, key) { var o = pots(modo), nu = 0, de = 0; o.forEach(function (z) { var w = key === "b" ? z.b : z.c; nu += w * z.r; de += w; }); return de ? nu / de : 0; }
      var pk = '<div class="scc" style="border-top-color:#2a5ca8"><small>Solo lo ahorrado</small><b>' + eur(bs) + '</b><em>' + (P.real ? "en euros de hoy" : "sin rentabilidad") + '</em><span>Rentabilidad anual: 0,0 %</span></div>';
      pk += ESC.map(function (e) { var fv = at12(e[0], P.anos), v = dfl(fv, P.anos); return '<div class="scc" style="border-top-color:' + e[2] + '"><small>' + e[1] + '</small><b class="' + (e[1] === "Base" ? "pos" : "") + '">' + eur(v) + '</b><em>+' + eur(v - bs) + ' sobre lo ahorrado</em><span>Rentabilidad anual del conjunto: <strong>' + pc(tir(fv)) + '</strong></span><span class="muted">Tu cartera de hoy: ' + pc(wavg(e[0], "b")) + ' · Lo que aportas: ' + pc(wavg(e[0], "c")) + "</span></div>"; }).join("");
      document.getElementById("pk").innerHTML = '<p class="muted small" style="margin:0 0 8px">Hoy tienes ' + eur(hoy) + " y aportarás " + eur(ap * n) + " en " + P.anos + " años (" + eur(ap) + " al mes). Patrimonio estimado al final:</p><div class=\"scg\">" + pk + "</div>";
      var lab = [], i, ser = [{ n: "Solo lo ahorrado", c: "#2a5ca8", v: [], nodots: true }].concat(ESC.map(function (e) { return { n: e[1], c: e[2], v: [], nodots: true, k: e[0] }; }));
      for (i = 0; i <= P.anos; i++) { lab.push(i ? String(i) : "Hoy"); }
      ser.forEach(function (x) { var arr = sim(P.anos, x.k || "0"); for (i = 0; i <= P.anos; i++) x.v.push(Math.round(dfl(arr[i * 12], i))); });
      document.getElementById("pc-b").innerHTML = CH.lines(lab, ser, { aria: "Evolución del patrimonio por años y escenario" }) + CH.legend(ser.map(function (x) { return [x.n, x.c]; })) + '<p class="muted small" style="margin:8px 0 0">El eje inferior son los años desde hoy.</p>';
      document.getElementById("pt-b").innerHTML = table(["Plazo", "Aportado", "Solo lo ahorrado", "Pesimista", "Base", "Optimista"], [3, 5, 7, 10].map(function (a) { return ["En " + a + " años", eur(ap * a * 12), eur(dfl(at12("0", a), a)), eur(dfl(at12("5m", a), a)), "<b>" + eur(dfl(at12("5", a), a)) + "</b>", eur(dfl(at12("3", a), a))]; }));
      var rr = {}; ESC.forEach(function (e) { rr[e[0]] = {}; pots(e[0]).forEach(function (z) { rr[e[0]][z.n] = z.r; }); });
      var rrows = pots("5").filter(function (z) { return z.b > 0 || z.c > 0; }).sort(function (x, y) { return y.b - x.b; }).map(function (z) { return [esc(z.n), eur(z.b), z.c ? eur(z.c) : "-", pc(rr["5m"][z.n]), '<span class="gry">' + pc(rr["5"][z.n]) + "</span>", pc(rr["3"][z.n])]; });
      var prHtml = '<p class="muted small" style="margin:0 0 8px">Rentabilidad anualizada que se supone para cada producto en cada escenario (la que ha dado en el pasado). 0,0 % significa efectivo, Cardumen o producto sin histórico suficiente.</p>' + table(["Producto", "Valor hoy", "Aportas al mes", "Pesimista", "Base", "Optimista"], rrows);
      var res = {}; ESC.forEach(function (e) { sim(P.anos, e[0]); res[e[0]] = sim.last; });
      var rows = res["5"].filter(function (z) { return z.c > 0; }).map(function (z, k) { var f = function (m) { return eur(dfl(res[m].filter(function (y) { return y.n === z.n; })[0].b, P.anos)); }; return [esc(z.n), eur(z.c), eur(z.ap), f("5m"), "<b>" + f("5") + "</b>", f("3")]; });
      (function () {
        var sc = P.sc || "5", T0 = apBase, st = [-1000, -500, 0, 500, 1000, 1500].map(function (d) { return T0 + d; }).filter(function (v) { return v >= 500; }), ref = null, scn = "";
        ESC.forEach(function (e) { if (e[0] === sc) scn = e[1]; });
        var vals = st.map(function (T) { return [3, 5, 7, 10].map(function (a) { return dfl(sim(a, sc, T / apBase)[a * 12], a); }); });
        st.forEach(function (T, i) { if (T === T0) ref = vals[i]; });
        var up = null; st.forEach(function (T, i) { if (T === T0 + 500) up = vals[i][3] - ref[3]; });
        var rows = st.map(function (T, i) { var hoy = T === T0; return [(hoy ? "<b>" : "") + eur(T) + " al mes" + (hoy ? " (hoy)</b>" : ""), eur(T * 120), eur(vals[i][0]), eur(vals[i][1]), eur(vals[i][2]), eur(vals[i][3]), hoy ? "-" : '<span class="' + (vals[i][3] >= ref[3] ? "pos" : "neg") + '">' + (vals[i][3] >= ref[3] ? "+" : "") + eur(vals[i][3] - ref[3]) + "</span>"]; });
        document.getElementById("pa-b").innerHTML = '<p style="margin:0 0 8px">' + (up != null ? "Cada <b>500 € más al mes</b> suman unos <b>" + eur(up) + "</b> a 10 años en el escenario " + esc(scn) + "." : "") + "</p>" +
          table(["Aportación", "Aportado en 10 años", "A 3 años", "A 5 años", "A 7 años", "A 10 años", "Frente a hoy (10 años)"], rows) +
          '<p class="muted small cn" style="margin:8px 0 0">Mismo reparto entre productos que tu plan; solo cambia el importe total. Escenario ' + esc(scn) + ", " + (P.real ? "en euros de hoy" : "en euros de cada año") + ". Más abajo ves si tu capacidad de ahorro aguanta esas aportaciones según lo que decidas en vivienda.</p>";
      })();
      document.getElementById("pp-b").innerHTML = '<p class="muted small" style="margin:0 0 8px">A ' + P.anos + " años, solo los productos a los que aportas (incluye lo que ya tienes en cada uno).</p>" + table(["Producto", "Al mes", "Aportarás", "Pesimista", "Base", "Optimista"], rows) + '<details class="how"><summary>Rentabilidad que se supone en cada producto y escenario</summary>' + prHtml + "</details>";
    }
    function bind(id, fn) { Array.prototype.forEach.call(document.querySelectorAll("#" + id + " button"), function (b) { b.addEventListener("click", function () { fn(b.getAttribute("data-v")); Array.prototype.forEach.call(document.querySelectorAll("#" + id + " button"), function (x) { x.classList.toggle("on", x === b); }); ap = apBase * P.mult; run(); }); }); }
    bind("dp-s", function (v) { P.sc = v; }); bind("dp-p", function (v) { P.anos = +v; }); bind("dp-m", function (v) { P.mult = +v; }); bind("dp-r", function (v) { P.real = v === "r"; var nt = document.getElementById("dp-note"); if (nt) nt.innerHTML = notaR(); });
    if (PM) run();
  }

  /* ------------------------------------------------------------------ página */
  var TABS = [["resumen", "Resumen"], ["aportaciones", "Aportaciones"], ["futuro", "Proyecciones"]];
  function futuro(t) { var an = U.an && U.an(); if (an && U.S) an.cartera(t, U.S); else t.innerHTML = '<div class="card"><p style="margin:0">Faltan los datos mensuales para proyectar.</p></div>'; }
  /* ------------------------------------------------------------------ CAPACIDAD DE INVERSIÓN */
  function capacidad(t) {
    var PYm = U.py && U.py(), S = U.S;
    if (!PYm || !PYm.model || !S) { t.innerHTML = ""; return; }
    var DEF = [{ n: "Split familiar", cb: 150000, tae: 3, pl: 25, cf: 100000, pf: 5 }, { n: "Solo banco", cb: 250000, tae: 3, pl: 30, cf: 0, pf: 5 }, { n: "Banco y familiar a 10 años", cb: 200000, tae: 3, pl: 25, cf: 50000, pf: 10 }];
    var ESC = store("plan_esc27", null); if (!ESC || !ESC.length) ESC = DEF;
    var K = store("plan_cap27", { o: -1, e: "5", x: 0 }); if (K.o >= ESC.length) K.o = -1;
    var H0 = PYm.loadH(), MN = PYm.MN, SC = [["5m", "Pesimista"], ["5", "Base"], ["3", "Optimista"]], XS = [0, 250, 500, 750, 1000, 1500, 2000], ap0 = PLAN.rv + PLAN.rf + PLAN.ef;
    function rate(modo) { var nu = 0, de = 0; POS.forEach(function (p) { var v = val(p); de += v; if (p.k !== "cr" && p.k !== "ef") nu += v * tasaP(p, modo); }); return de ? nu / de : 0; }
    function rateC(modo) { var nu = 0, de = 0; C.plan.forEach(function (x) { var q = null; POS.forEach(function (p) { if (p.n === x.p) q = p; }); de += x.v; nu += x.v * (q ? tasaP(q, modo) : 0); }); return de ? nu / de : 0; }
    function mod(e, x, modo) {
      var o = { H: { rent: Math.round(rate(modo) * 100) / 100 }, rentC: Math.round(rateC(modo) * 100) / 100, ac: x };
      if (e) { o.H.cap = e.cb; o.H.tae = e.tae; o.H.plazo = e.pl; o.H.capA = e.cf; o.H.plazoA = e.pf; o.H.uc = null; o.H.cost = H0.cost + (e.vin || 0) / 12; }
      return PYm.model(S, o);
    }
    function lab(i) { return MN[i % 12].slice(0, 3) + " " + String(2027 + Math.floor(i / 12)).slice(2); }
    function sm(m, f, a, b) { var r = 0, i; for (i = a; i < b; i++) r += f(m[i]); return r; }
    function resum(M) {
      var m = M.m, ing = sm(m, function (o) { return o.ing; }, 0, 60), apo = sm(m, function (o) { return o.aport; }, 0, 60), sob = sm(m, function (o) { return o.ahorro; }, 0, 60), def = m.filter(function (o) { return o.ahorro < o.aport - 0.5; }).length, l = m[59], ent = Math.min(59, (M.H.ent || 0) + 1);
      return { m: m, tasa: ing ? apo / ing * 100 : 0, cap: sob / 60, def: def, cart: l.cart, pat: l.pat, cuota: m[Math.min(59, M.H.ent || 0)].cuotaB + m[Math.min(59, M.H.ent || 0)].cuotaA, capEnt: m[ent].ahorro, tasaEnt: m[ent].ing ? m[ent].aport / m[ent].ing * 100 : 0, tasaMax: m[ent].ing ? m[ent].ahorro / m[ent].ing * 100 : 0, minEnt: Math.min.apply(null, m.slice(ent).map(function (o) { return o.ahorro; })) };
    }
    function sel(id, items, cur) { return '<label class="fl"><span class="muted small">' + items[0] + '</span><select id="' + id + '">' + items[1].map(function (i) { return '<option value="' + esc(i[0]) + '"' + (String(i[0]) === String(cur) ? " selected" : "") + ">" + esc(i[1]) + "</option>"; }).join("") + "</select></label>"; }
    t.innerHTML = card("cp", "Capacidad de inversión según la vivienda"); var NT = "Qué parte de tus ingresos te queda cada mes para invertir tras vivir y pagar la vivienda, frente a lo que aportas. Usa los ingresos, la vida diaria y la hipoteca de tu proyección de 2027 y la opción de vivienda que elijas aquí.";
    var host = document.getElementById("cp-b");
    function draw() {
      var e = K.o >= 0 ? ESC[K.o] : null, R = resum(mod(e, K.x, K.e)), R0 = resum(mod(e, 0, K.e)), m = R.m, i, y;
      var ctl = '<div class="fbar">' + sel("cp-o", ["Opción de vivienda", [[-1, "La que tienes activa en Vivienda"]].concat(ESC.map(function (x, j) { return [j, x.n || "Opción " + (j + 1)]; }))], K.o) + sel("cp-e", ["Escenario de rentabilidad", SC.map(function (x) { return [x[0], x[1] + " (cartera de hoy " + pc(rate(x[0])) + ", aportaciones " + pc(rateC(x[0])) + ")"]; })], K.e) + sel("cp-x", ["Subir la aportación", XS.map(function (x) { return [x, x ? "+" + eur(x) + " al mes" : "Sin subirla (" + eur(ap0) + ")"]; })], K.x) + "</div>";
      var kp = '<div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr))">' + CH.kp("Aportación al mes", eur(ap0 + K.x), "", K.x ? "tu plan de " + eur(ap0) + " más " + eur(K.x) : "tu plan actual") +
        CH.kp("Tasa de inversión media 2027 a 2031", pc(R.tasa), "", "aportación ÷ ingresos" + (K.x ? "; sin subirla " + pc(R0.tasa) : "")) + CH.kp("Capacidad media al mes", eur(R.cap), R.cap >= ap0 + K.x ? "pos" : "neg", "ingresos menos vida diaria y vivienda") +
        CH.kp("Meses en que no llegas", String(R.def) + " de 60", R.def ? "neg" : "pos", R.def ? "te toca tirar del efectivo o de la cartera" : "la capacidad cubre la aportación todos los meses") +
        CH.kp("Cartera a finales de 2031", eur(R.cart), "", K.x ? "+" + eur(R.cart - R0.cart) + " por subir la aportación" : "con el escenario " + esc(SC.filter(function (x) { return x[0] === K.e; })[0][1].toLowerCase())) + CH.kp("Patrimonio neto a finales de 2031", eur(R.pat), "pos", K.x ? "+" + eur(R.pat - R0.pat) + " frente a no subirla" : "con la casa y sus deudas") + "</div>";
      var labs = m.map(function (o, j) { return lab(j); }), pct = function (v) { return pc(v, 0); };
      var g1 = CH.lines(labs, [{ n: "Capacidad de inversión", c: "#2a5ca8", nodots: true, v: m.map(function (o) { return Math.round(o.ahorro); }) }, { n: "Tu aportación", c: "#a3173f", nodots: true, dash: true, v: m.map(function (o) { return Math.round(o.aport); }) }], { aria: "Capacidad de inversión y aportación cada mes", half: true }) + CH.legend([["Capacidad de inversión (€ al mes)", "#2a5ca8"], ["Tu aportación", "#a3173f"]]);
      var g2 = CH.lines(labs, [{ n: "Tasa de inversión", c: "#a3173f", nodots: true, v: m.map(function (o) { return o.ing ? Math.round(o.aport / o.ing * 1000) / 10 : 0; }) }, { n: "Capacidad ÷ ingresos", c: "#2a5ca8", nodots: true, dash: true, v: m.map(function (o) { return o.ing ? Math.round(o.ahorro / o.ing * 1000) / 10 : 0; }) }], { aria: "Tasa de inversión de cada mes", half: true, fmt: pct }) + CH.legend([["Tasa de inversión (aportación ÷ ingresos)", "#a3173f"], ["Lo máximo que podrías invertir (capacidad ÷ ingresos)", "#2a5ca8"]]);
      var yr = [];
      for (y = 0; y < 5; y++) { var a = y * 12, b = a + 12, ing = sm(m, function (o) { return o.ing; }, a, b), vv = sm(m, function (o) { return o.viv; }, a, b), ah = sm(m, function (o) { return o.ahorro; }, a, b), apo = sm(m, function (o) { return o.aport; }, a, b); yr.push([String(2027 + y), eur(ing / 12), eur(vv / 12), eur(ah / 12), eur(apo / 12), pc(ing ? apo / ing * 100 : 0), '<span class="' + (ah >= apo ? "pos" : "neg") + '">' + (ah >= apo ? "+" : "") + eur((ah - apo) / 12) + "</span>"]); }
      var tY = table(["Año", "Ingresos al mes", "Vivienda al mes", "Capacidad al mes", "Aportación al mes", "Tasa de inversión", "Sobra o falta al mes"], yr);
      var cmp = [[null, "Activa en Vivienda"]].concat(ESC.map(function (x, j) { return [x, x.n || "Opción " + (j + 1)]; })).map(function (z, j) { var Rz = resum(mod(z[0], K.x, K.e)), sel2 = (j === 0 && K.o < 0) || (j > 0 && K.o === j - 1), lb = Rz.m[59].libre; return [(sel2 ? "<b>" : "") + esc(z[1]) + (sel2 ? "</b>" : ""), eur(Rz.cuota), eur(Rz.capEnt), pc(Rz.tasaMax), eur(Math.max(0, Math.floor(Rz.minEnt / 50) * 50)), '<span class="' + (Rz.def ? "neg" : "pos") + '">' + Rz.def + "</span>", eur(Rz.pat)]; });
      var tC = table(["Opción de vivienda", "Cuota al mes", "Capacidad tras escriturar", "Tasa máxima", "Aportación máxima", "Meses sin llegar", "Patrimonio neto 2031"], cmp);
      var tX = table(["Aportación", "Tasa de inversión media", "Meses sin llegar", "Cartera 2031", "Patrimonio neto 2031", "Frente a no subirla"], XS.map(function (x) { var Rx = resum(mod(e, x, K.e)); return [(x === K.x ? "<b>" : "") + eur(ap0 + x) + " al mes" + (x ? " (+" + eur(x) + ")" : " (hoy)") + (x === K.x ? "</b>" : ""), pc(Rx.tasa), '<span class="' + (Rx.def ? "neg" : "pos") + '">' + Rx.def + "</span>", eur(Rx.cart), eur(Rx.pat), x ? '<span class="pos">+' + eur(Rx.pat - R0.pat) + "</span>" : "-"]; }));
      var mx = Math.max(0, Math.floor(R.minEnt / 50) * 50);
      host.innerHTML = '<p class="muted small cn" style="margin:0 0 8px">' + NT + "</p>" + ctl + kp + '<div class="grid2">' + '<div class="card"><div class="chead"><h2>Capacidad y aportación mes a mes</h2></div>' + g1 + "</div>" + '<div class="card"><div class="chead"><h2>Tasa de inversión de cada mes</h2></div>' + g2 + "</div></div>" +
        '<h3 class="h3s" style="margin:14px 0 4px">Año a año</h3>' + tY + '<p class="muted small cn" style="margin:8px 0 0">Mientras pagas la mensualidad de obra y el alquiler a la vez, la capacidad baja; al escriturar cambia al pasar a pagar la cuota de la hipoteca. Desde la escritura, la aportación más alta que aguantarías todos los meses sin tirar del efectivo ronda los <b>' + eur(mx) + "</b> al mes con esta opción.</p>" +
        '<h3 class="h3s" style="margin:14px 0 4px">Qué cambia según la decisión de vivienda</h3>' + tC + '<h3 class="h3s" style="margin:14px 0 4px">Qué pasa si subes la aportación</h3>' + tX +
        '<p class="muted small cn" style="margin:8px 0 0">La tasa de inversión es lo que aportas dividido entre tus ingresos de cada mes. Subir la aportación mejora la cartera con el tiempo, pero si supera la capacidad de un mes ese mes sale del efectivo libre. Rentabilidad única para toda la cartera según el escenario, sin impuestos.</p>';
      if (CH.tipOn) CH.tipOn();
      [["cp-o", function (v) { K.o = +v; }], ["cp-e", function (v) { K.e = v; }], ["cp-x", function (v) { K.x = +v; }]].forEach(function (c) { document.getElementById(c[0]).addEventListener("change", function () { c[1](this.value); save("plan_cap27", K); draw(); }); });
    }
    draw();
  }

  function proyecciones(h) {
    h.innerHTML = '<div id="pj1"></div><div id="pj3" style="margin-top:12px"></div><h2 class="h2s" style="margin:18px 0 8px">Año a año hasta 2031, con la casa</h2><div id="pj2"></div>';
    proy(document.getElementById("pj1"), "proy"); capacidad(document.getElementById("pj3")); futuro(document.getElementById("pj2"));
  }
  function page(app, sub) {
    var key = TABS.some(function (x) { return x[0] === sub; }) ? sub : "resumen";
    app.innerHTML = head("Patrimonio", "Mi patrimonio real", "Tu cartera de Renta 4 en un solo sitio, a " + FECHA + ", a valor de mercado.") +
      '<div class="mtabs" role="tablist">' + TABS.map(function (x) { return '<a role="tab" href="#/patrimonio/' + x[0] + '" class="' + (x[0] === key ? "on" : "") + '" aria-selected="' + (x[0] === key) + '">' + x[1] + "</a>"; }).join("") + "</div>" +
      '<div class="rowx" style="margin:0 0 12px;justify-content:flex-end" id="ptog">' + tipoCr() + '</div><div id="ptab"></div>' +
      '<p class="foot">Datos del informe completo del portal de Renta 4 a ' + FECHA + ' (archivo datos.cartera.js, no se actualizan solos). Orientativo, no es asesoramiento personalizado.</p>';
    var h = document.getElementById("ptab");
    function go() { CH.tipOn(); ({ resumen: resumen, posiciones: posiciones, aportaciones: function (x) { proy(x, "ap"); }, futuro: proyecciones })[key](h); }
    document.getElementById("ptog").addEventListener("click", function (e) { var c = e.target.getAttribute && e.target.getAttribute("data-cr"); if (!c) return; var s = sty(); s.cr = c; save("plan_dash", s); document.getElementById("ptog").innerHTML = tipoCr(); go(); });
    go();
  }
  return { page: page, total: function () { return tot(); }, gasto: gasto, byK: byK, plan: PLAN, fecha: FECHA };
};
