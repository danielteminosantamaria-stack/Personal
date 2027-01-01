/* Patrimonio: dashboard de la cartera real, informe y análisis, proyección y planes de futuro.
   Datos: informe completo (agregado) del portal de Renta 4, leído con herramientas/leer_informe.py. */
window.PlanPatrimonio = function (U) {
  "use strict";
  var esc = U.esc, eur = U.eur, pc = U.pc, sum = U.sum, store = U.store, save = U.save, CH = U.charts, D = U.D;
  var COL = { rv: "#2b5fb3", rf: "#17897a", cr: "#8e6cc8", ef: "#dd9a22" };
  var NOM = { rv: "Renta variable", rf: "Renta fija y monetario", cr: "Capital riesgo", ef: "Efectivo" };
  var ORD = ["rv", "rf", "cr", "ef"];
  var ND = '<span class="nd">n.d.</span>';
  var GCOL = { "EEUU": "#2b5fb3", "Global": "#00b894", "Emergentes": "#f47230", "Europa": "#8e6cc8" };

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
    var W = ancho(0.5), H = 150, pl = 34, pr = 58, pt = 14, pb = 28, v = evo.map(function (e) { return e[1]; }), lo = Math.floor(Math.min.apply(null, v)), hi = Math.ceil(Math.max.apply(null, v));
    function x(i) { return pl + i / (evo.length - 1) * (W - pl - pr); }
    function y(q) { return pt + (hi - q) / ((hi - lo) || 1) * (H - pt - pb); }
    var o = "", q, YR = +FECHA.slice(6), ini = new Date(YR, 0, 1), LD = evo[evo.length - 1][0].split("/"), DT = Math.max(1, Math.round((new Date(YR, +LD[1] - 1, +LD[0]) - ini) / 864e5));
    for (q = lo; q <= hi; q += hi - lo > 4 ? 2 : 1) o += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(q).toFixed(1) + '" y2="' + y(q).toFixed(1) + '" stroke="#f0eff3"/><text x="' + (pl - 6) + '" y="' + (y(q) + 4).toFixed(1) + '" font-size="11.5" fill="#6b6570" text-anchor="end">' + q + "</text>";
    (DT > 200 ? [["ene", 0], ["abr", 3], ["jul", 6], ["oct", 9]] : DT > 60 ? [0, 1, 2, 3, 4, 5, 6].map(function (n) { return [["ene", "feb", "mar", "abr", "may", "jun", "jul"][n], n]; }) : [["ene", 0]]).forEach(function (z) { var m = z[0], d = Math.round((new Date(YR, z[1], 1) - ini) / 864e5) / DT; if (d > 1) return; o += '<text x="' + (pl + d * (W - pl - pr)).toFixed(1) + '" y="' + (H - 8) + '" font-size="11.5" fill="#6b6570">' + m + "</text>"; });
    function xd(e) { var p = e[0].split("/"), d = new Date(YR, +p[1] - 1, +p[0]); return pl + Math.round((d - ini) / 864e5) / DT * (W - pl - pr); }
    var PT = evo.map(function (e) { return xd(e).toFixed(1) + "," + y(e[1]).toFixed(1); }), ue = evo[evo.length - 1];
    o += '<defs><linearGradient id="evg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#851a2e" stop-opacity=".2"/><stop offset="1" stop-color="#851a2e" stop-opacity="0"/></linearGradient></defs><polygon fill="url(#evg)" points="' + xd(evo[0]).toFixed(1) + "," + y(lo).toFixed(1) + " " + PT.join(" ") + " " + xd(ue).toFixed(1) + "," + y(lo).toFixed(1) + '"/>';
    o += '<polyline fill="none" stroke="#851a2e" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="' + PT.join(" ") + '"/><circle cx="' + xd(ue).toFixed(1) + '" cy="' + y(ue[1]).toFixed(1) + '" r="5" fill="#851a2e" stroke="#fff" stroke-width="2"/><text x="' + (xd(ue) + 10).toFixed(1) + '" y="' + (y(ue[1]) + 4).toFixed(1) + '" style="fill:#0a0a0a;font-weight:600">' + String(ue[1]).replace(".", ",") + "</text>";
    evo.forEach(function (e) { o += '<circle class="ep" cx="' + xd(e).toFixed(1) + '" cy="' + y(e[1]).toFixed(1) + '" r="9" fill="#851a2e" fill-opacity=".35" stroke="#851a2e" data-tip="' + at(e[0] + "/" + YR + ": " + String(e[1]).replace(".", ",")) + '" tabindex="0"/>'; });
    return '<svg class="ch" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Evolución en ' + YR + ', índice base 100">' + o + "</svg>";
  }
  function badge(c, t) { return '<span class="badge ' + c + '">' + t + "</span>"; }
  function num(id) { var e = document.getElementById(id); return e ? (parseFloat(String(e.value).replace(",", ".")) || 0) : 0; }
  function field(id, label, v) { return '<div><label for="' + id + '">' + label + '</label><input id="' + id + '" inputmode="decimal" value="' + esc(v) + '"></div>'; }
  function gasto() { var S = U.S, t = 0; if (!S || !S.hasP || !S.cer) return 0; S.grupos.forEach(function (g, gi) { if (g !== "Vivienda y hogar") t += sum(S.gt[gi].slice(0, S.cer)) / S.cer; }); return t; }
  function tipoCr() { return '<div class="seg" role="group"><button type="button" data-cr="mercado" class="' + (sty().cr === "mercado" ? "on" : "") + '">A valor del portal</button><button type="button" data-cr="coste" class="' + (sty().cr === "coste" ? "on" : "") + '">A coste</button></div>'; }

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
  function fdF() { var f = Object.keys(FD.r).map(function (n) { return FD.r[n].f; }).sort(function (a, b) { return a.split("/").reverse().join("") < b.split("/").reverse().join("") ? -1 : 1; }); return f.length ? ", a " + (f[0] === f[f.length - 1] ? "" : f[0] + " o ") + f[f.length - 1] : ""; }
  function dash(t) {
    var m = metrics(), K = m.K;
    t.innerHTML = '<div class="grid2">' + card("d1", "Por clase de activo", "", "</p><div class=\"ctl crd\"><div class=\"cg\"><small>Cardumen</small>" + tipoCr() + "</div></div><p hidden>") + (C.evo && C.evo.length > 2 ? card("d2", "Evolución en " + FECHA.slice(6), "", "") : card("d2", "Reparto geográfico")) + "</div>" +
      '<div class="g3" id="g3">' + card("d4", "Peso de cada posición", "", "") + "<div>" + card("d8", "Agregado por categoría", "", "Porcentaje sobre el total de la cartera.") + (C.dist && C.dist.geo && C.dist.geo.length ? card("d7", "Reparto geográfico", "", "Porcentajes del informe del portal; Otros incluye el capital riesgo y el efectivo. El informe no da la zona de cada producto: al pulsar una zona ves los que invierten en ella según su tipo de fondo.") : "") + "</div></div>";
    document.getElementById("d1-b").innerHTML = CH.donut(ORD.map(function (k) { return { n: NOM[k], v: K[k], c: COL[k] }; }).filter(function (i) { return i.v > 0; }), "Patrimonio");
    if (C.evo && C.evo.length > 2) {
      var e0 = C.evo[0][1], e1 = C.evo[C.evo.length - 1][1], rt = (e1 / e0 - 1) * 100;
      document.getElementById("d2-b").innerHTML = '<p class="evt"><b class="' + (rt >= 0 ? "pos" : "neg") + '">' + (rt >= 0 ? "+" : "") + pc(rt) + "</b><span>en lo que va de " + FECHA.slice(6) + " según el informe</span></p>" + evoSvg(C.evo);
    } else document.getElementById("d2-b").innerHTML = "";
    cartera3(m.T);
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
  function resumen(t) { t.innerHTML = '<div id="r1"></div>'; dash(document.getElementById("r1")); /* El diagnóstico y las ideas (diag) ya no se muestran en la web: van como texto en Claude al subir los informes mensuales */ }
  /* Posiciones, categorías y zonas: las tres tarjetas comparten un mismo filtro */
  var GES = [[/amundi/i, "Amundi", "#0b6ea8"], [/cardumen/i, "Cardumen", "#6b3fa0"], [/renta 4/i, "Renta 4", "#a3173f"], [/ishares/i, "iShares", "#1a1a1a"], [/buy & hold/i, "Buy & Hold", "#2d7a4f"], [/xtrackers/i, "Xtrackers", "#0a3d91"], [/invesco/i, "Invesco", "#1f5fbf"], [/fidelity/i, "Fidelity", "#2e8b3d"], [/vanguard/i, "Vanguard", "#8c1c1c"]];
  var DOM = { "Amundi": "amundi.com", "Renta 4": "renta4.es", "iShares": "ishares.com", "Buy & Hold": "buyandhold.es", "Xtrackers": "dws.com", "Invesco": "invesco.com", "Fidelity": "fidelityinternational.com", "Vanguard": "vanguard.com" };
  function logo(p) {
    var g = p.k === "ef" ? ["Efectivo", "#999"] : ["Otra", "#777"]; if (p.k !== "ef") GES.forEach(function (x) { if (x[0].test(p.n)) g = [x[1], x[2]]; });
    var w = g[0].split(/[ &]+/).filter(Boolean), i = esc((w.length > 1 ? w[0][0] + w[1][0] : g[0].slice(0, 2)).toUpperCase()), d = DOM[g[0]];
    return '<span class="gl' + (d ? " gi" : "") + '" style="background:' + g[1] + '" title="' + esc(g[0]) + '">' + (d ? '<img src="https://www.google.com/s2/favicons?sz=128&domain=' + encodeURIComponent(d) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.className=\'gl\';this.parentNode.textContent=\'' + i + '\'">' : i) + "</span>";
  }
  /* categoría Morningstar de tu hoja de fondos; con * las asignadas por equivalencia */
  var MS = { "Amundi Floating Rate Euro Corp": "EUR Corporate Bond - Short Term", "iShares Core S&P 500": "RV USA Cap. Grande Blend", "Xtrackers MSCI World Momentum": "RV Global Cap. Grande Growth", "Invesco QQQ (Nasdaq 100)": "RV USA Cap. Grande Growth*", "Renta 4 Renta Fija R": "RF Diversificada Corto Plazo EUR", "Buy & Hold Luxembourg 2 (monetario)": "RF Flexible EUR*", "Renta 4 Renta Fija 6 Meses": "Mercado Monetario Estable EUR", "Vanguard Emerging Markets Stock Index": "RV Global Emergente",
    "Fidelity S&P 500 Index (EUR)": "RV USA Cap. Grande Blend*", "Fidelity S&P 500 Index (EUR cubierto)": "RV USA Cap. Grande Blend*", "Fidelity MSCI World Index": "RV Global Cap. Grande Blend*", "Vanguard Global Stock Index": "RV Global Cap. Grande Blend*", "Amundi MSCI EMU ESG": "RV Zona Euro Cap. Grande*", "iShares EUR Ultrashort Bond": "Sin categoría en tu hoja*", "Cardumen Opportunity Fund I": "Capital riesgo (sin categoría)", "Cardumen DeepTech Fund II": "Capital riesgo (sin categoría)" };
  /* rentabilidad a 1 mes y del año, de la hoja de fondos (datos.fondos.js) */
  var FD = window.FONDOS || { anio: "", r: {} };
  /* ficha de Morningstar de cada producto: el identificador es el que usan las hojas de fondos y ETF del Drive (columnas URL y LEGACY_URL). Solo la clase exacta que hay en cartera */
  var MSID = { "Amundi Floating Rate Euro Corp": "0P0001D3B0", "iShares EUR Ultrashort Bond": "0P0001OWZS", "iShares Core S&P 500": "0P0000X1TM", "Xtrackers MSCI World Momentum": "0P00016NER", "Invesco QQQ (Nasdaq 100)": "0P00002D82", "Renta 4 Renta Fija R": "F00000PUJZ", "Renta 4 Renta Fija 6 Meses": "F00000410P", "Vanguard Emerging Markets Stock Index": "F0GBR06TSA" };
  function enl(n, t) { var i = MSID[n]; if (!i) return t; return '<a class="msl" target="_blank" rel="noopener" title="Abrir la ficha en Morningstar" href="' + (n === "Invesco QQQ (Nasdaq 100)" ? "https://lt.morningstar.com/xgnfa0k0aw/snapshot/snapshot.aspx?tab=0&amp;Id=" + i + "&amp;ClientFund=0&amp;BaseCurrencyId=EUR&amp;CurrencyId=EUR&amp;LanguageId=es-ES" : "https://global.morningstar.com/es/inversiones/fondos/" + i + "/cotizacion") + '">' + t + "</a>"; }
  function rc(p, k) { if (p.k === "ef") return "-"; var x = FD.r[p.n]; if (!x) return ND; return '<span class="' + (x[k] > 0 ? "pos" : x[k] < 0 ? "neg" : "") + '" title="A ' + esc(x.f) + '">' + (x[k] > 0 ? "+" : "") + pc(x[k]) + "</span>"; }
  function catDe(p) { return p.k === "ef" ? "Efectivo" : (MS[p.n] || "Sin categoría*").replace(/\*$/, ""); }
  /* zonas en las que invierte sobre todo cada producto, según su grupo en el portal (el informe no da la zona por producto) */
  function zonas(p) { return p.k === "cr" || p.k === "ef" ? ["Otros"] : p.k === "rf" ? ["Euro Zona"] : ({ "EEUU": ["USA / Canadá"], "Europa": ["Euro Zona"], "Emergentes": ["Asia", "Latino-américa"], "Global": ["USA / Canadá", "Euro Zona", "Japón", "UK", "Europa no Euro"] }[p.g] || ["Otros"]); }
  function cartera3(T) {
    var F = { k: "", g: "", t: "", c: "", z: "" }, sinO = false, d4 = document.getElementById("d4-b"), d8 = document.getElementById("d8-b"), d7 = document.getElementById("d7-b"), d1 = document.getElementById("d1-b");
    var L = POS.slice().sort(function (a, b) { return val(b) - val(a); });
    function pasa(p, no) { return (no === "k" || !F.k || p.k === F.k) && (no === "g" || !F.g || p.g === F.g) && (no === "t" || !F.t || p.t === F.t) && (no === "c" || !F.c || catDe(p) === F.c) && (no === "z" || !F.z || zonas(p).indexOf(F.z) >= 0); }
    function seg(id, items, cur) { return '<div class="ctl"><div class="seg" role="group">' + items.map(function (i) { return '<button type="button" data-' + id + '="' + i[0] + '" aria-pressed="' + (cur === i[0]) + '" class="' + (cur === i[0] ? "on" : "") + '">' + i[1] + "</button>"; }).join("") + "</div></div>"; }
    /* fila de botones con su rótulo; solo salen las opciones que tienen algún producto con los demás filtros */
    function grupo(id, lbl, todas) {
      var vistos = {}; L.forEach(function (p) { if (p.k !== "cr" && p.k !== "ef" && pasa(p, id)) vistos[p[id]] = (vistos[p[id]] || 0) + val(p); }); if (F[id] && !vistos[F[id]]) vistos[F[id]] = 0;
      var ks = Object.keys(vistos).sort(function (a, b) { return vistos[b] - vistos[a]; });
      if (!ks.length) return "";
      return '<div class="cg"><small>' + lbl + '</small><div class="seg" role="group">' + [["", todas]].concat(ks.map(function (k) { return [k, k]; })).map(function (i) { return '<button type="button" data-g="' + id + '" data-v="' + esc(i[0]) + '" aria-pressed="' + (F[id] === i[0]) + '" class="' + (F[id] === i[0] ? "on" : "") + '">' + esc(i[1]) + "</button>"; }).join("") + "</div></div>";
    }
    function plan(p) { return sum(C.plan.filter(function (x) { return x.p === p.n; }).map(function (x) { return x.v; })); }
    function fila(t, key, lbl, v, mx, c, txt) { return '<button type="button" class="fr' + (F[t] === key ? " on" : F[t] ? " off" : "") + '" data-f="' + t + '" data-v="' + esc(key) + '" aria-pressed="' + (F[t] === key) + '"><span>' + esc(lbl) + '</span><span class="t"><i style="width:' + (mx ? v / mx * 100 : 0).toFixed(1) + "%;background:" + c + '"></i></span><em>' + txt + "</em></button>"; }
    function draw() {
      var R = L.filter(function (p) { return pasa(p); }), mx = val(L[0]), sv = sum(R.map(val)), act = [];
      if (F.k) act.push(["k", NOM[F.k]]); if (F.g) act.push(["g", F.g]); if (F.t) act.push(["t", F.t]); if (F.c) act.push(["c", F.c]); if (F.z) act.push(["z", F.z]);
      d4.innerHTML = '<div class="ctl fpos"><div class="cg"><small>Clase</small><div class="seg" role="group">' + [["", "Todas"], ["rv", "Renta variable"], ["rf", "Renta fija"], ["cr", "Capital riesgo"], ["ef", "Efectivo"]].map(function (i) { return '<button type="button" data-k="' + i[0] + '" aria-pressed="' + (F.k === i[0]) + '" class="' + (F.k === i[0] ? "on" : "") + '">' + i[1] + "</button>"; }).join("") + "</div></div>" + grupo("t", "Tipo", "Todos") + grupo("g", "Mercado", "Todos") + "</div>" + (act.length ? '<div class="fchips">' + act.map(function (a) { return '<button type="button" class="fchip" data-q="' + a[0] + '" title="Quitar filtro">' + esc(a[1]) + " ✕</button>"; }).join("") + "</div>" : "") +
        '<div class="table-wrap" data-nocx="1"><table class="pos3"><thead><tr><th>Posición</th><th>Tipo</th><th>Mercado</th><th>Peso</th><th></th><th class="num">Valor</th><th class="num" title="Lo que aportas cada mes a este producto">Aportas</th><th class="num">1 mes</th><th class="num">Año ' + esc(FD.anio) + '</th><th class="num">A 3 años</th><th class="num">A 5 años</th></tr></thead><tbody>' +
        R.map(function (p) { var v = val(p), r = function (x) { return p.k === "ef" ? "-" : x != null ? pc(x) : ND; }; return '<tr><td>' + enl(p.n, '<span class="pn" title="' + esc(p.n + " · " + catDe(p)) + '">' + logo(p) + "<span><span class=\"pnn\">" + esc(p.n) + "</span><small" + (/\*$/.test(MS[p.n] || "") ? ' title="Categoría asignada por equivalencia: el producto no está en tu hoja"' : "") + ">" + esc(catDe(p)) + "</small></span></span>") + "</td><td>" + esc(p.t) + "</td><td>" + esc(p.g) + '</td><td class="bw"><span class="t"><i style="width:' + (v / mx * 100).toFixed(1) + "%;background:" + COL[p.k] + '"></i></span></td><td class="num">' + pc(v / T * 100) + '</td><td class="num">' + eur(v) + '</td><td class="num">' + (plan(p) ? eur(plan(p)) : "-") + '</td><td class="num">' + rc(p, "m") + '</td><td class="num">' + rc(p, "y") + '</td><td class="num">' + r(p.r3) + '</td><td class="num">' + r(p.r5) + "</td></tr>"; }).join("") +
        (R.length ? "" : '<tr><td colspan="11" class="muted">Ningún producto cumple los filtros a la vez.</td></tr>') + '</tbody><tfoot><tr><th colspan="4">' + (act.length ? "Suma de lo filtrado (" + R.length + " de " + L.length + ")" : "Total") + '</th><th class="num">' + pc(sv / T * 100) + '</th><th class="num">' + eur(sv) + '</th><th class="num">' + eur(sum(R.map(plan))) + '</th><th colspan="4"></th></tr></tfoot></table></div>' + CH.legend(ORD.map(function (k) { return [NOM[k], COL[k]]; }));
      var agg = {}, col = {}, est = {}; L.forEach(function (p) { if (!pasa(p, "c")) return; var c = catDe(p); agg[c] = (agg[c] || 0) + val(p); col[c] = COL[p.k]; if (/\*$/.test(MS[p.n] || (p.k === "ef" ? "" : "*"))) est[c] = 1; });
      var ks = Object.keys(agg).sort(function (a, b) { return agg[b] - agg[a]; }), m8 = agg[ks[0]] || 1;
      d8.innerHTML = seg("k", [["", "Todas"], ["rv", "Renta variable"], ["rf", "Renta fija"], ["cr", "Capital riesgo"]], F.k) + (ks.length ? ks.map(function (k) { return fila("c", k, k, agg[k], m8, col[k], pc(agg[k] / T * 100)); }).join("") : '<p class="muted small">Sin categorías con estos filtros.</p>');
      if (d7) {
        var G = C.dist.geo.filter(function (g) { return !(sinO && g[0] === "Otros"); }), tg = sinO ? sum(G.map(function (g) { return g[1]; })) : 100, mg = Math.max.apply(null, G.map(function (g) { return g[1]; }));
        d7.innerHTML = seg("o", [["", "Toda la cartera"], ["1", "Sin Otros"]], sinO ? "1" : "") + G.map(function (g) { return fila("z", g[0], g[0], g[1], mg, g[0] === "Otros" ? "#b9b4bd" : "#2b5fb3", pc(g[1] / tg * 100)); }).join("");
      }
      Array.prototype.forEach.call(d1.querySelectorAll("[data-tip]"), function (n) { n.classList.toggle("sel", !!F.k && (n.getAttribute("data-tip") || "").split(": ")[0] === NOM[F.k]); });
    }
    d1.addEventListener("click", function (e) {
      var n = e.target.closest && e.target.closest("[data-tip]"); if (!n) return; var nm = (n.getAttribute("data-tip") || "").split(": ")[0], k = "";
      ORD.forEach(function (x) { if (NOM[x] === nm) k = x; }); if (!k) return; F.k = F.k === k ? "" : k; F.c = F.g = F.t = ""; draw();
    });
    document.getElementById("g3").addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-f")) { var t = b.getAttribute("data-f"), v = b.getAttribute("data-v"); F[t] = F[t] === v ? "" : v; }
      else if (b.hasAttribute("data-k")) { F.k = b.getAttribute("data-k"); F.c = F.g = F.t = ""; }
      else if (b.hasAttribute("data-g")) { F[b.getAttribute("data-g")] = b.getAttribute("data-v"); F.c = ""; }
      else if (b.hasAttribute("data-o")) { sinO = !!b.getAttribute("data-o"); if (sinO && F.z === "Otros") F.z = ""; }
      else if (b.hasAttribute("data-q")) F[b.getAttribute("data-q")] = "";
      else return;
      draw();
    });
    draw();
  }

  /* ------------------------------------------------------------------ APORTACIONES */
  /* escenarios con tasa fija por tipo de activo (% anual); Cardumen y efectivo, 0 % */
  var TFIJA = { p: { rv: 2, rf: 1.5 }, b: { rv: 6, rf: 2 }, o: { rv: 9, rf: 2.5 } };
  function tasaP(p, modo) { if (!p || modo === "0") return 0; if (TFIJA[modo]) return TFIJA[modo][p.k] || 0; var r3 = p.r3, r5 = p.r5; if (modo === "3") return r3 != null ? r3 : 0; var r = r5 != null ? r5 : (r3 != null ? r3 : null); if (r == null) return 0; return r; }
  function rentaComp() { var r = store("plan_rent", 0); return typeof r === "number" ? r : 0; }
  function proy(t, modo) {
    var PM = modo === "proy";
    var P = store("plan_dproy4", { anos: 10, mult: 1, real: false }), apBase = PLAN.rv + PLAN.rf + PLAN.ef, S = U.S, hasP = !!(S && S.hasP), M = hasP ? S.M : null, nm = hasP ? Object.keys(M.ahorro) : [], aport = hasP ? sum(M.ahorro[nm[0]].slice(0, S.ult)) + sum(M.ahorro[nm[nm.length - 1]].slice(0, S.ult)) : 0, INF = 2;
    function byName(n) { var r = null; POS.forEach(function (p) { if (p.n === n) r = p; }); return r; }
    function tasa(p, modo) { if (!p || modo === "0") return 0; var r3 = p.r3, r5 = p.r5; if (modo === "3") return r3 != null ? r3 : 0; var r = r5 != null ? r5 : (r3 != null ? r3 : null); if (r == null) return 0; return modo === "5m" && p.k === "rv" ? r - 4 : r; }
    var full = '<div class="pwrap">' + card("seg", "Tus aportaciones: plan y seguimiento desde 2027", "", "Se calcula solo con el informe de Renta 4 de cada mes: participaciones nuevas de cada producto por su precio medio del mes, más lo que cambia el saldo de la cuenta. Lo aportado es una estimación: puede variar unos euros respecto al importe exacto, y los intereses o dividendos cobrados cuentan como saldo. Rent. 5 años: rentabilidad anualizada de cada producto.") + "</div>";
    t.innerHTML = full;
    var mm = metrics(), metaE = 6 * mm.gas, actE = mm.cob * mm.gas, mesE = PLAN.ef + PLAN.rf, pcE = metaE ? Math.min(100, actE / metaE * 100) : 0, falta = Math.max(0, metaE - actE);
    var COL = ["#2b5fb3", "#4a7fc7", "#6f9ad6", "#93b4e2", "#b7cdee", "#17897a"], grp = [], gi = {};
    C.plan.forEach(function (x) { var k = x.p || x.n; if (gi[k] == null) { gi[k] = grp.length; grp.push({ n: k, v: 0, f: [] }); } grp[gi[k]].v += x.v; grp[gi[k]].f.push(String(x.f).replace(", al fondo monetario", " de emergencia")); });
    grp.sort(function (a, b) { return b.v - a.v; });
    var split = grp.map(function (g, k) { return [g.n, g.v, COL[Math.min(k, COL.length - 1)], g.f.join(" + ")]; });
    var rvA = 0; C.plan.forEach(function (x) { if (x.k === "rv") rvA += x.v; });
    var CLS = [["Va a renta variable", rvA, "#2b5fb3"], ["Va a monetario (incluye emergencia)", apBase - rvA, "#17897a"]];
    function rfmt(r) { return r != null ? pc(r) : "n.d."; }
    function seguimiento() {
      var el = document.getElementById("seg-b"); if (!el) return;
      var A = aportesMes(), F = A.F, ult = F.length ? F[F.length - 1] : null, Y = Math.max(2027, ult ? +ult.m.slice(0, 4) : 2027);
      function sg(v) { return Math.abs(v) < 0.5 ? "-" : '<span class="' + (v > 0 ? "pos" : "neg") + '">' + (v > 0 ? "+" : "") + eur(v) + "</span>"; }
      var acu = 0, prev = 0, pr = {}, hechos = Object.keys(A.m).filter(function (k) { return k >= "2027-01"; }).sort(), last = hechos.length ? A.m[hechos[hechos.length - 1]] : null;
      hechos.forEach(function (k) { Object.keys(A.m[k].p).forEach(function (n) { pr[n] = (pr[n] || 0) + A.m[k].p[n]; }); });
      var y, i; for (y = 2027; y <= Y; y++) for (i = 0; i < 12; i++) {
        var k = y + "-" + (i < 9 ? "0" : "") + (i + 1), d = A.m[k];
        if (d) { acu += d.tot; prev += apBase * d.nm; }
      }
      var sal = 0; hechos.forEach(function (k) { sal += A.m[k].sal; });
      function sw(c) { return '<i class="sw" style="background:' + c + '"></i>'; }
      /* productos del plan más los que hayan tenido movimiento sin estar en él */
      var L = split.map(function (x) { return { n: x[0], v: x[1], f: x[3] }; });
      Object.keys(pr).forEach(function (n) { if (Math.abs(pr[n]) >= 0.5 && !L.some(function (x) { return x.n === n; })) L.push({ n: n, v: 0, f: "fuera del plan" }); });
      var mxA = Math.max.apply(null, L.map(function (x) { return x.v; }).concat([1]));
      var fp = L.map(function (x) { var pp = byName(x.n), rv = pp && pp.k === "rv"; return [sw(rv ? CLS[0][2] : pp && pp.k === "cr" ? "#8e6cc8" : CLS[1][2]) + enl(x.n, '<span class="pnn">' + esc(x.n) + "</span>") + "<small>" + esc(x.f) + "</small>", x.v ? eur(x.v) : "-", x.v ? '<span class="mb"><i style="width:' + (x.v / mxA * 100).toFixed(1) + "%;background:" + (rv ? CLS[0][2] : CLS[1][2]) + '"></i></span><span class="mp">' + pc(x.v / apBase * 100, 0) + '</span>' : "-", pp && pp.r5 != null ? pc(pp.r5) : "n.d.", last ? sg(last.p[x.n] || 0) : "-", last ? "<b>" + eur(pr[x.n] || 0) + "</b>" : "-"]; });
      fp.push([sw("#dd9a22") + "Saldo en cuenta<small>lo que sube o baja</small>", "-", "-", "-", last ? sg(last.sal) : "-", last ? "<b>" + eur(sal) + "</b>" : "-"]);
      var pie = '<tfoot><tr><th>Total</th><th class="num">' + eur(apBase) + '</th><th class="num">100%</th><th></th><th class="num">' + (last ? eur(last.tot) : "-") + '</th><th class="num">' + (last ? eur(acu) : "-") + "</th></tr></tfoot>";
      el.innerHTML = '<div class="kpis" style="grid-template-columns:repeat(5,minmax(0,1fr))">' + CH.kp("Plan al mes", eur(apBase), "", eur(apBase * 12) + " al año") + CH.kp("Acumulado aportado", eur(acu), "", "desde enero de 2027") + CH.kp("Acumulado previsto", eur(prev), "", hechos.length ? "a " + eur(apBase) + " al mes" : "empieza con el informe de enero") + CH.kp("Diferencia", last ? (acu >= prev ? "+" : "") + eur(acu - prev) : "-", last ? (acu >= prev ? "pos" : "neg") : "", "aportado menos previsto") + CH.kp("Último mes", last ? eur(last.tot) : "-", "", last ? "del " + esc(last.desde) + " al " + esc(last.f) : "punto de partida: informe del " + esc(ult ? ult.f : FECHA)) + "</div>" +
        '<div class="apb"><div class="ybar">' + CLS.map(function (x) { return '<span style="width:' + (x[1] / apBase * 100).toFixed(2) + "%;background:" + x[2] + '"></span>'; }).join("") + "</div><div>" + CLS.map(function (x) { return "<span>" + sw(x[2]) + esc(x[0]) + ": <b>" + pc(x[1] / apBase * 100, 0) + "</b> · " + eur(x[1]) + " al mes</span>"; }).join("") + "</div></div>" +
        '<div class="segg uno" data-nocx="1"><div>' + table(["Producto", "Plan al mes", "Peso", "Rent. 5 años", "Último mes", "Acumulado"], fp, pie) + "</div></div>";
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
        g1 = '<div class="card"><div class="chead"><h2>Aportaciones de 2026 mes a mes</h2></div>' + CH.vbar(lb, [{ n: "Cartera a largo plazo", c: "#2b5fb3", v: ac }, { n: "Fondo de emergencia", c: "#14a38b", v: ae }], { stack: true, w: 700, h: 250, half: true, aria: "Aportaciones por mes" }) + CH.legend([["Cartera a largo plazo", "#2b5fb3"], ["Fondo de emergencia", "#14a38b"]]) + '<p class="muted small cn">Lo que anotas en la hoja como ahorro e inversión. Los meses altos (junio, diciembre) son aportaciones extra.</p></div>';
      }
      var acu = 0, mrows = hasP ? lb.map(function (m, i) { acu += ac[i] + ae[i]; return [m, eur(ac[i]), eur(ae[i]), eur(ac[i] + ae[i]), eur(acu)]; }) : [];
      var rowsP = POS.slice().sort(function (a, b) { return b.v - a.v; }).map(function (p) { var pp = C.plan.filter(function (x) { return x.p === p.n; }), ap = sum(pp.map(function (x) { return x.v; })); return [esc(p.n), eur(p.v), pc(p.v / tot0 * 100, 1), p.r3 != null ? pc(p.r3) : "n.d.", p.r5 != null ? pc(p.r5) : "n.d."]; });
      el.innerHTML = kp + '<div class="grid2">' + g1 + g2 + "</div>" + (hasP ? '<details class="how"><summary>Aportaciones mes a mes en tabla</summary>' + table(["Mes", "Cartera", "Emergencia", "Total", "Acumulado"], mrows, '<tfoot><tr><th>Total</th><th class="num">' + eur(apC) + '</th><th class="num">' + eur(apE) + '</th><th class="num">' + eur(apT) + '</th><th class="num"></th></tr></tfoot>') + "</details>" : "") +
        '<h3 class="h3s" style="margin:14px 0 4px">Qué tienes en cada producto</h3>' + table(["Producto", "Valor ahora", "Peso", "Rent. 3 años", "Rent. 5 años"], rowsP, '<tfoot><tr><th>Total</th><th class="num">' + eur(tot0) + '</th><th class="num">100 %</th><th class="num">' + (w3.r == null ? "n.d." : pc(w3.r)) + '</th><th class="num">' + (w5.r == null ? "n.d." : pc(w5.r)) + "</th></tr></tfoot>");
    }
    if (!PM) seguimiento();
  }

  /* ------------------------------------------------------------------ página */
  var TABS = [["resumen", "Resumen"], ["evolucion", "Evolución mensual"], ["aportaciones", "Aportaciones"], ["cartera", "Proyección cartera"], ["vivienda", "Vivienda"], ["futuro", "Proyección patrimonio"]];
  /* ------------------------------------------------------------------ GRÁFICOS DE PROYECCIÓN */
  function kk0(v) { return Math.abs(v) >= 1e6 ? String(+(v / 1e6).toFixed(2)).replace(".", ",") + " M" : !v ? "0" : Math.round(v / 1000) + " k"; }
  /* ancho real en píxeles de una parte (0 a 1) de la página, descontando márgenes de tarjeta: así el dibujo y la letra van a escala 1 */
  function ancho(f) { var a = document.getElementById("app"), w = (a ? a.clientWidth : 1200) - 64; return Math.max(480, Math.round(w * f - 56)); }
  function escala(lo, hi, n) { var s = (hi - lo) / n || 1, p = Math.pow(10, Math.floor(Math.log(s) / Math.LN10)), f = s / p, st = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p, a = Math.floor(lo / st) * st, b = Math.ceil(hi / st) * st, t = [], x; for (x = a; x <= b + st / 2; x += st) t.push(Math.round(x)); return t; }
  /* líneas con banda opcional, importe final junto a cada línea y detalle de todas al pasar el ratón.
     ticks: [[índice, texto]]; series: {n, c, v, w (grosor), dash}; banda: {lo, hi, c} */
  function glin(o) {
    var W = o.W || ancho(0.5), H = o.H || 220, pl = 46, pr = o.pr || 158, pt = 14, pb = 28, all = [], n = o.series[0].v.length;
    /* una serie que se dispara (o.corta) no manda en la escala: sale por arriba y su etiqueta lo dice */
    o.series.forEach(function (s) { if (!s.corta) all = all.concat(s.v); });
    var cid = "gl" + (glin.n = (glin.n || 0) + 1), T = escala(Math.min.apply(null, all), Math.max.apply(null, all), H > 250 ? 7 : 5), lo = T[0], hi = T[T.length - 1];
    function x(i) { return pl + i / (n - 1) * (W - pl - pr); }
    function y(v) { return pt + (hi - v) / (hi - lo) * (H - pt - pb); }
    function pts(v) { return v.map(function (q, i) { return x(i).toFixed(1) + "," + y(q).toFixed(1); }); }
    var g = T.map(function (t) { return '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(t).toFixed(1) + '" y2="' + y(t).toFixed(1) + '" stroke="#f0eff3"/><text x="' + (pl - 8) + '" y="' + (y(t) + 4).toFixed(1) + '" text-anchor="end">' + kk0(t) + "</text>"; }).join("");
    g += o.ticks.map(function (t) { return '<text x="' + x(t[0]).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="' + (t[0] ? "middle" : "start") + '">' + t[1] + "</text>"; }).join("");
    if (o.banda) g += '<polygon fill="' + o.banda.c + '" fill-opacity=".13" points="' + pts(o.banda.hi).concat(pts(o.banda.lo).reverse()).join(" ") + '"/>';
    g += '<clipPath id="' + cid + '"><rect x="' + pl + '" y="' + (pt - 3) + '" width="' + (W - pl - pr) + '" height="' + (H - pt - pb + 6) + '"/></clipPath>';
    o.series.slice().sort(function (a, b) { return (a.w || 0) - (b.w || 0); }).forEach(function (s) { g += '<polyline' + (s.corta ? ' clip-path="url(#' + cid + ')"' : "") + ' fill="none" stroke="' + s.c + '" stroke-width="' + (s.w || 1.75) + '" stroke-linejoin="round" stroke-linecap="round" stroke-opacity="' + (s.w || !o.banda ? 1 : 0.7) + '"' + (s.dash ? ' stroke-dasharray="5 5"' : "") + ' points="' + pts(s.v).join(" ") + '"/>'; });
    /* etiquetas finales separadas para que no se pisen */
    var E = o.series.map(function (s) { return { s: s, y: s.corta ? pt : y(s.v[n - 1]) }; }).sort(function (a, b) { return a.y - b.y; }), gap = 17, i;
    E.forEach(function (e, k) { e.l = k ? Math.max(e.y, E[k - 1].l + gap) : e.y; });
    var ex = E[E.length - 1].l - (H - pb); if (ex > 0) for (i = E.length - 1; i >= 0; i--) E[i].l = Math.min(E[i].l, H - pb - (E.length - 1 - i) * gap);
    E.forEach(function (e) { var X = W - pr; g += (e.s.corta ? '<path d="M' + (X - 5) + " " + (pt + 5) + "L" + X + " " + (pt - 4) + "L" + (X + 5) + " " + (pt + 5) + 'Z" fill="' + e.s.c + '"/>' : '<circle cx="' + X + '" cy="' + e.y.toFixed(1) + '" r="4" fill="' + e.s.c + '" stroke="#fff" stroke-width="1.5"/>') + '<line x1="' + (X + 6) + '" y1="' + e.y.toFixed(1) + '" x2="' + (X + 14) + '" y2="' + e.l.toFixed(1) + '" stroke="' + e.s.c + '"/><text class="' + (e.s.w > 2.5 ? "f" : "") + '" x="' + (X + 18) + '" y="' + (e.l + 4).toFixed(1) + '">' + esc(e.s.e || e.s.n) + ' <tspan class="v">' + eur(e.s.v[n - 1]) + "</tspan></text>"; });
    var paso = (W - pl - pr) / (n - 1);
    for (i = 0; i < n; i++) g += '<g class="hv"><rect x="' + (x(i) - paso / 2).toFixed(1) + '" y="' + pt + '" width="' + paso.toFixed(1) + '" height="' + (H - pt - pb) + '" fill="transparent" data-lado="1" data-tip="' + at(o.labs[i] + o.series.slice().sort(function (a, b) { return b.v[n - 1] - a.v[n - 1]; }).map(function (s) { return "\n" + s.n + ": " + eur(s.v[i]); }).join("")) + '"/><line x1="' + x(i).toFixed(1) + '" x2="' + x(i).toFixed(1) + '" y1="' + pt + '" y2="' + (H - pb) + '"/>' + o.series.map(function (s) { var q = y(s.v[i]); return q < pt - 3 ? "" : '<circle class="hp" cx="' + x(i).toFixed(1) + '" cy="' + q.toFixed(1) + '" r="3.5" fill="' + s.c + '" stroke="#fff" stroke-width="1.5"/>'; }).join("") + "</g>";
    return '<svg class="gx" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(o.aria) + '">' + g + "</svg>";
  }
  /* barras apiladas con el total arriba y el peso dentro de cada tramo */
  function gapi(o) {
    var W = o.W || ancho(0.5), H = o.H || 220, pl = 46, pr = 8, pt = 24, pb = 28, n = o.cats.length, tot = o.cats.map(function (c, i) { return sum(o.series.map(function (s) { return Math.max(0, s.v[i]); })); }), T = o.pct ? [0, 25, 50, 75, 100] : escala(0, Math.max.apply(null, tot), 5), hi = T[T.length - 1], pasoX = (W - pl - pr) / n, bw = Math.min(o.W ? o.bw || 96 : 58, pasoX * (n > 8 ? 0.84 : 0.62));
    function y(v) { return pt + (hi - v) / hi * (H - pt - pb); }
    var g = T.map(function (t) { return '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(t).toFixed(1) + '" y2="' + y(t).toFixed(1) + '" stroke="#f0eff3"/><text x="' + (pl - 8) + '" y="' + (y(t) + 4).toFixed(1) + '" text-anchor="end">' + (o.pct ? t + " %" : kk0(t)) + "</text>"; }).join("");
    o.cats.forEach(function (c, i) {
      var cx = pl + pasoX * (i + 0.5), ac = 0, tip = at(c + "\nTotal: " + eur(tot[i]) + o.series.map(function (s) { return "\n" + s.n + ": " + eur(s.v[i]) + " (" + pc(s.v[i] / tot[i] * 100, 0) + ")"; }).join(""));
      o.series.forEach(function (s) { var v = Math.max(0, s.v[i]); if (v < 1) return; if (o.pct) v = v / tot[i] * 100; var a = y(ac), b = y(ac + v), h = Math.max(1, a - b - 2); ac += v; g += '<rect x="' + (cx - bw / 2).toFixed(1) + '" y="' + b.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="2" fill="' + s.c + '" data-tip="' + tip + '"/>' + (h > (o.pct ? 13 : 17) ? '<text class="in" x="' + cx.toFixed(1) + '" y="' + (b + h / 2 + 4).toFixed(1) + '" text-anchor="middle"' + (s.o ? ' style="fill:#222"' : "") + ">" + pc(Math.max(0, s.v[i]) / tot[i] * 100, 0) + "</text>" : ""); });
      g += '<text class="f" x="' + cx.toFixed(1) + '" y="' + (y(o.pct ? 100 : tot[i]) - 7).toFixed(1) + '" text-anchor="middle">' + kk0(tot[i]) + '</text><text x="' + cx.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + c + "</text>";
    });
    return '<svg class="gx" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(o.aria) + '">' + g + "</svg>";
  }

    /* Aportaciones de cada mes, calculadas comparando los informes de Renta 4 (datos.aportes.js) */
    function aportesMes() {
      var F = (window.APORTES || []).slice().sort(function (a, b) { return a.m < b.m ? -1 : 1; }), out = {};
      F.forEach(function (f, i) {
        if (!i) return; var a = F[i - 1], p = {}, inv = 0;
        Object.keys(a.u).concat(Object.keys(f.u)).forEach(function (n) {
          if (p[n] != null) return; var x = a.u[n], y = f.u[n], v;
          if ((a.c && a.c[n] != null) || (f.c && f.c[n] != null)) v = ((f.c || {})[n] || 0) - ((a.c || {})[n] || 0);
          else { var du = (y ? y[0] : 0) - (x ? x[0] : 0); v = Math.abs(du) < 1e-6 ? 0 : du * (x && y ? (x[1] + y[1]) / 2 : (y || x)[1]); }
          p[n] = v; inv += v;
        });
        var q = a.m.split("-"), r = f.m.split("-"), nm = (+r[0] - +q[0]) * 12 + (+r[1] - +q[1]);
        out[f.m] = { inv: inv, sal: f.s - a.s, tot: inv + f.s - a.s, p: p, nm: nm, f: f.f, desde: a.f };
      });
      return { F: F, m: out };
    }

  /* ------------------------------------------------------------------ EVOLUCIÓN MENSUAL: una columna por informe de Renta 4 (datos.aportes.js), con la ruta del año y los ingresos y gastos de la hoja */
  function evolucion(h) {
    var A = aportesMes(), F = A.F, E = store("plan_evo", { y: 0, g: "k", pct: 0 }), ruta = (window.DECISIONES || {}).ruta || [], KD = {}, FM = {};
    var MN = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    if (!F.length) { h.innerHTML = '<div class="card"><p style="margin:0">Aún no hay ningún informe cargado.</p></div>'; return; }
    F.forEach(function (f) { Object.keys(f.k || {}).forEach(function (n) { KD[n] = f.k[n]; }); }); POS.forEach(function (p) { KD[p.n] = p.k; });
    /* con Cardumen «a coste» en Resumen, aquí también, y la ruta baja lo mismo para poder comparar */
    var cst = sty().cr === "coste", aj = 0; function vf(f, n) { return cst && f.c && f.c[n] != null ? f.c[n] : f.u[n][0] * f.u[n][1]; }
    Object.keys(F[0].u).forEach(function (n) { aj += F[0].u[n][0] * F[0].u[n][1] - vf(F[0], n); });
    F.forEach(function (f, i) {
      var c = { rv: 0, rf: 0, cr: 0, ef: f.s }, v = { "Saldo en cuenta": f.s }; Object.keys(f.u).forEach(function (n) { v[n] = vf(f, n); c[KD[n] || "rv"] += v[n]; });
      var o = FM[f.m] = { f: f.f, c: c, v: v, t: f.f === FECHA ? tot() : c.rv + c.rf + c.cr + c.ef, a: A.m[f.m] };
      if (i) { o.d = o.t - FM[F[i - 1].m].t; o.mer = o.d - o.a.tot; var b = FM[F[i - 1].m].t + o.a.tot / 2; o.r = b > 0 ? o.mer / b * 100 : 0; }
    });
    KD["Saldo en cuenta"] = "ef";
    var Y1 = Math.max(2027, +F[F.length - 1].m.slice(0, 4)), Y = E.y >= 2027 && E.y <= Y1 ? E.y : Y1, L = [], i;
    for (i = 0; i <= 12; i++) { var y = i ? Y : Y - 1, m = i ? i : 12, k = y + "-" + (m < 10 ? "0" : "") + m, S = y === 2026 ? U.S : y === 2027 ? U.S27 : null, rt = ruta[(y - 2027) * 12 + m]; L.push({ k: k, n: MN[m - 1] + " " + y, s: MN[m - 1].slice(0, 3) + (i ? "" : " " + String(y).slice(2)), o: FM[k] || null, rt: rt == null ? null : rt - aj, h: S && m <= S.cer ? [S.ing[m - 1], S.gas[m - 1]] : null }); }
    var R = L.filter(function (x) { return x.o; }), N = R.filter(function (x) { return x.o.a && x !== L[0]; }), u = FM[F[F.length - 1].m], ini = F[0], rA = 1; N.forEach(function (x) { rA *= 1 + x.o.r / 100; });
    function sg(v) { return Math.abs(v) < 0.5 ? "0 €" : '<span class="' + (v > 0 ? "pos" : "neg") + '">' + (v > 0 ? "+" : "") + eur(v) + "</span>"; }
    function sp(v) { return '<span class="' + (v > 0.004 ? "pos" : v < -0.004 ? "neg" : "") + '">' + (v > 0 ? "+" : "") + pc(v, 2) + "</span>"; }
    function st(f) { return sum(N.map(f)); }
    function seg(id, items, cur) { return '<div class="seg" role="group">' + items.map(function (q) { return '<button type="button" data-e="' + id + '" data-v="' + q[0] + '" aria-pressed="' + (cur === q[0]) + '" class="' + (cur === q[0] ? "on" : "") + '">' + q[1] + "</button>"; }).join("") + "</div>"; }
    function caja(t, b, n, ctl) { return '<div class="card"><div class="chead"><h2>' + t + "</h2>" + (ctl ? '<div class="ctl">' + ctl + "</div>" : "") + "</div>" + b + (n ? '<p class="muted small cn">' + n + "</p>" : "") + "</div>"; }
    /* barras reales apiladas; los meses que faltan, en hueco con lo que pide la ruta */
    function barras() {
      var W = ancho(1), H = 224, pl = 46, pr = 8, pt = 26, pb = 28, T = escala(0, Math.max.apply(null, L.map(function (x) { return Math.max(x.o ? x.o.t : 0, x.rt || 0); })), 5), hi = T[T.length - 1], px = (W - pl - pr) / L.length, bw = Math.min(64, px * 0.66);
      function yy(v) { return pt + (hi - v) / hi * (H - pt - pb); }
      var g = T.map(function (t) { return '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy(t).toFixed(1) + '" y2="' + yy(t).toFixed(1) + '" stroke="#f0eff3"/><text x="' + (pl - 8) + '" y="' + (yy(t) + 4).toFixed(1) + '" text-anchor="end">' + kk0(t) + "</text>"; }).join("");
      L.forEach(function (x, j) {
        var cx = pl + px * (j + 0.5), x0 = (cx - bw / 2).toFixed(1), o = x.o, ac = 0, top = o ? o.t : x.rt;
        var tip = at(x.n + (o ? "\nPatrimonio: " + eur(o.t) + ORD.map(function (q) { return "\n" + NOM[q] + ": " + eur(o.c[q]) + " (" + pc(o.c[q] / o.t * 100, 0) + ")"; }).join("") : "\nSin informe todavía") + (x.rt != null ? "\nRuta del año: " + eur(x.rt) : ""));
        if (o) ORD.forEach(function (q) { var v = Math.max(0, o.c[q]); if (v < 1) return; var a = yy(ac), b = yy(ac + v), hh = Math.max(1, a - b - 2); ac += v; g += '<rect x="' + x0 + '" y="' + b.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hh.toFixed(1) + '" rx="2" fill="' + COL[q] + '" data-tip="' + tip + '"/>' + (hh > 17 ? '<text class="in" x="' + cx.toFixed(1) + '" y="' + (b + hh / 2 + 4).toFixed(1) + '" text-anchor="middle"' + (q === "ef" ? ' style="fill:#222"' : "") + ">" + pc(v / o.t * 100, 0) + "</text>" : ""); });
        else if (x.rt != null) g += '<rect x="' + x0 + '" y="' + yy(x.rt).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + (yy(0) - yy(x.rt)).toFixed(1) + '" rx="2" fill="#f7f6f8" stroke="#b9b4bd" stroke-dasharray="4 4" data-tip="' + tip + '"/>';
        if (o && x.rt != null && j) g += '<line x1="' + (cx - bw / 2 - 5).toFixed(1) + '" x2="' + (cx + bw / 2 + 5).toFixed(1) + '" y1="' + yy(x.rt).toFixed(1) + '" y2="' + yy(x.rt).toFixed(1) + '" stroke="#111" stroke-width="2"/>';
        if (top != null) g += '<text class="' + (o ? "f" : "") + '" x="' + cx.toFixed(1) + '" y="' + (yy(o && x.rt != null ? Math.max(top, x.rt) : top) - 8).toFixed(1) + '" text-anchor="middle">' + kk0(top) + "</text>";
        g += '<text x="' + cx.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + x.s + "</text>";
      });
      return '<svg class="gx" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Patrimonio de cada mes de ' + Y + '">' + g + "</svg>" + CH.legend(ORD.map(function (q) { return [NOM[q], COL[q]]; }).concat(ruta.length ? [["Lo que pide la ruta del año", "#b9b4bd"]] : []));
    }
    /* de dónde viene el cambio de cada mes: lo que pones tú y lo que da el mercado */
    function motivos() {
      var W = ancho(1), H = 165, pl = 46, pr = 8, pt = 20, pb = 28, vs = [0]; N.forEach(function (x) { vs.push(x.o.a.tot, x.o.mer); });
      var T = escala(Math.min.apply(null, vs), Math.max.apply(null, vs), 4), lo = T[0], hi = T[T.length - 1], px = (W - pl - pr) / 12, bw = Math.min(30, px * 0.36);
      function kk(v) { return !v ? "0" : Math.abs(v) < 1000 ? String(v) : String(+(v / 1000).toFixed(1)).replace(".", ",") + " k"; }
      function yy(v) { return pt + (hi - v) / (hi - lo || 1) * (H - pt - pb); }
      var g = T.map(function (t) { return '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy(t).toFixed(1) + '" y2="' + yy(t).toFixed(1) + '" stroke="' + (t ? "#eceaee" : "#8d8792") + '"/><text x="' + (pl - 8) + '" y="' + (yy(t) + 4).toFixed(1) + '" text-anchor="end">' + kk(t) + "</text>"; }).join("");
      L.slice(1).forEach(function (x, j) {
        var cx = pl + px * (j + 0.5);
        if (x.o && x.o.a) [[x.o.a.tot, "#2b5fb3", -bw - 1], [x.o.mer, "#17897a", 1]].forEach(function (q) { var a = yy(Math.max(0, q[0])), b = yy(Math.min(0, q[0])); g += '<rect x="' + (cx + q[2]).toFixed(1) + '" y="' + a.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(1, b - a).toFixed(1) + '" rx="2" fill="' + q[1] + '" data-tip="' + at(x.n + "\nAportado: " + eur(x.o.a.tot) + "\nMercado: " + eur(x.o.mer) + "\nCambio: " + eur(x.o.d)) + '"/>'; });
        g += '<text x="' + cx.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + x.s + "</text>";
      });
      return '<svg class="gx" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Aportado y mercado cada mes">' + g + "</svg>" + CH.legend([["Aportado (o retirado)", "#2b5fb3"], ["Mercado", "#17897a"]]);
    }
    /* clases o productos en filas, meses en columnas */
    function detalle() {
      var ns = {}, ult = R[R.length - 1].o, pr0 = R[0].o, K = E.g === "k", v = function (o, n) { return (K ? o.c[n] : o.v[n]) || 0; }, filas;
      if (K) filas = ORD.slice(); else { R.forEach(function (x) { Object.keys(x.o.v).forEach(function (n) { ns[n] = 1; }); }); filas = Object.keys(ns).sort(function (a, b) { return ORD.indexOf(KD[a] || "rv") - ORD.indexOf(KD[b] || "rv") || v(ult, b) - v(ult, a); }); }
      var cab = [K ? "Clase de activo" : "Producto"].concat(R.map(function (x) { return x.s; })), dos = R.length > 1; if (dos) cab.push("Cambio en " + Y);
      return '<div data-nocx="1">' + table(cab, filas.map(function (n) {
        return ['<i class="sw" style="background:' + COL[K ? n : KD[n] || "rv"] + '"></i>' + esc(K ? NOM[n] : n)].concat(R.map(function (x) { var q = v(x.o, n); return E.pct ? pc(q / x.o.t * 100) : q ? eur(q) : "-"; }), dos ? [E.pct ? sp(v(ult, n) / ult.t * 100 - v(pr0, n) / pr0.t * 100) : sg(v(ult, n) - v(pr0, n))] : []);
      }), "<tfoot><tr><th>Total</th>" + R.map(function (x) { return '<th class="num">' + (E.pct ? "100%" : eur(x.o.t)) + "</th>"; }).join("") + (dos ? '<th class="num">' + (E.pct ? "" : sg(ult.t - pr0.t)) + "</th>" : "") + "</tr></tfoot>") + "</div>";
    }
    var filas = L.map(function (x, j) {
      var o = x.o, n = o && o.a && j; return [x.n + (o ? "<small>informe del " + esc(o.f) + "</small>" : ""), o ? "<b>" + eur(o.t) + "</b>" : "-", n ? sg(o.d) : "-", n ? sg(o.a.tot) : "-", n ? sg(o.mer) : "-", n ? sp(o.r) : "-", x.rt == null ? "-" : eur(x.rt), o && j && x.rt != null ? sg(o.t - x.rt) : "-", x.h ? eur(x.h[0]) : "-", x.h ? eur(x.h[1]) : "-", x.h ? sg(x.h[0] - x.h[1]) : "-"];
    });
    var HJ = L.slice(1).filter(function (x) { return x.h; }), pie = [N.length ? "Total " + Y : "", "", N.length ? sg(st(function (x) { return x.o.d; })) : "", N.length ? sg(st(function (x) { return x.o.a.tot; })) : "", N.length ? sg(st(function (x) { return x.o.mer; })) : "", N.length ? sp((rA - 1) * 100) : "", "", "", HJ.length ? eur(sum(HJ.map(function (x) { return x.h[0]; }))) : "", HJ.length ? eur(sum(HJ.map(function (x) { return x.h[1]; }))) : "", HJ.length ? sg(sum(HJ.map(function (x) { return x.h[0] - x.h[1]; }))) : ""];
    var anos = []; for (i = 2027; i <= Y1; i++) anos.push([i, String(i)]);
    var hay = !!u.a, v0 = FM[ini.m].t, ap = sum(F.slice(1).map(function (f) { return FM[f.m].a.tot; }));
    h.innerHTML = '<div class="evm"><div class="kpis" style="grid-template-columns:repeat(4,minmax(0,1fr))">' + CH.kp("Patrimonio", eur(u.t), "", "informe del " + esc(u.f)) + CH.kp("Cambio del último mes", hay ? (u.d > 0 ? "+" : "") + eur(u.d) : "-", hay ? (u.d >= 0 ? "pos" : "neg") : "", hay ? pc(u.d / (u.t - u.d) * 100) + " sobre el anterior" : "con el informe de enero") + CH.kp("De ello, aportado", hay ? eur(u.a.tot) : "-", "", hay ? "mercado: " + (u.mer > 0 ? "+" : "") + eur(u.mer) : "con el informe de enero") + CH.kp("Desde el inicio", hay ? (u.t >= v0 ? "+" : "") + eur(u.t - v0) : "-", hay ? (u.t >= v0 ? "pos" : "neg") : "", hay ? eur(ap) + " aportado y " + eur(u.t - v0 - ap) + " de mercado" : "punto de partida: " + esc(ini.f)) + "</div>" +
      caja("Patrimonio mes a mes", barras(), "En hueco, los meses sin informe, con lo que pide la ruta que se fijó a principios de año. En los meses con informe, la raya negra marca la ruta.", anos.length > 1 ? seg("y", anos, Y) : "") +
      (N.length ? caja("Por qué cambia cada mes", motivos(), "Aportado: participaciones nuevas por su precio medio más lo que varía el saldo en cuenta. Mercado: el resto del cambio.") : "") +
      caja("Mes a mes en cifras", '<div data-nocx="1">' + table(["Mes", "Patrimonio", "Cambio", "Aportado", "Mercado", "Rentab. del mes", "Ruta del año", "Frente a la ruta", "Ingresos", "Gastos", "Ahorro"], filas, N.length || HJ.length ? "<tfoot><tr>" + pie.map(function (x, j) { return "<th" + (j ? ' class="num"' : "") + ">" + x + "</th>"; }).join("") + "</tr></tfoot>" : "") + "</div>", "Patrimonio, del informe de Renta 4 (Cardumen " + (cst ? "a coste" : "a valor del portal") + ", como en Resumen). Ingresos y gastos, de tu hoja de finanzas. El ahorro y lo aportado no tienen por qué coincidir: el ahorro cuenta todo lo que no gastas y lo aportado, solo lo que llega a Renta 4. Rentabilidad del mes aproximada, sin contar lo que aportas.") +
      caja("En qué está cada mes", detalle(), "", seg("g", [["k", "Por clase"], ["p", "Por producto"]], E.g) + seg("pct", [[0, "Euros"], [1, "Porcentajes"]], E.pct)) + "</div>";
    h.onclick = function (ev) { var b = ev.target.closest && ev.target.closest("[data-e]"); if (!b || !h.contains(b)) return; var q = b.getAttribute("data-e"), v = b.getAttribute("data-v"); E[q] = q === "g" ? v : +v; save("plan_evo", E); evolucion(h); };
    if (h._an) window.removeEventListener("plan-ancho", h._an);
    h._an = function () { if (!document.body.contains(h)) { window.removeEventListener("plan-ancho", h._an); return; } evolucion(h); };
    window.addEventListener("plan-ancho", h._an);
    if (CH.tipOn) CH.tipOn();
  }

  /* ------------------------------------------------------------------ PROYECCIONES: un solo cálculo, con la opción de vivienda elegida arriba */
  function proyecciones(h, solo) {
    var PYm = U.py && U.py(), S = U.S;
    if (!PYm || !PYm.model || !S) { if (!h) return null; h.innerHTML = '<div class="card"><p style="margin:0">Faltan los datos mensuales para proyectar.</p></div>'; return; }
    var DEF = [{ n: "Padres y banco", cb: 150000, tae: 3.65, pl: 25, cf: 100000, pf: 5 }, { n: "Solo banco", cb: 250000, tae: 3.65, pl: 30, cf: 0, pf: 5 }, { n: "Padres a 10 años", cb: 200000, tae: 3.65, pl: 25, cf: 50000, pf: 10 }];
    var VL = U.vv && U.vv(), L = VL && VL.opciones ? VL.opciones() : store("plan_esc27", null); if (!L || !L.length) L = DEF; /* las mismas que «Tus opciones guardadas» de Vivienda */
    var H0 = PYm.loadH(), MN = PYm.MN, T0 = PYm.t0(), OFF = T0 % 12, Y0 = 2027 + (T0 - OFF) / 12, NM = (Y0 - 2027) * 12 + 240, ap0 = PLAN.rv + PLAN.rf + PLAN.ef, OC = ["#257de0", "#f47230", "#00b894", "#dd9a22", "#ee7fac", "#6a4ce2"];
    var SC = [["p", "Pesimista", "#d9822b"], ["b", "Base", "#a3173f"], ["o", "Optimista", "#17897a"], ["5", "Anualizada 5 años", "#6a4ce2"], ["3", "Anualizada 3 años", "#257de0"]];
    function escOk(q) { if (q.esc !== 2) { q.esc = 2; q.sc = "b"; } if (!SC.some(function (e) { return e[0] === q.sc; })) q.sc = "b"; }
    function tasaTxt(k) { var t = TFIJA[k], n = function (v) { return String(v).replace(".", ",") + " %"; }; return t ? "renta variable al " + n(t.rv) + " anual y renta fija y monetario al " + n(t.rf) : "cada producto con su rentabilidad anualizada de los últimos " + k + " años" + (k === "5" ? " (3 si no tiene dato a 5)" : ""); }
    var CERO = "; Cardumen y efectivo, al 0 %";
    var act = -1, OP = L.map(function (e, i) { if (act < 0 && e.cb === H0.cap && e.tae === H0.tae && e.pl === H0.plazo && e.cf === H0.capA && (!e.cf || e.pf === H0.plazoA)) act = i; return { n: e.n || "Opción " + (i + 1), e: e }; });
    if (act < 0) { OP.unshift({ n: "La que usas ahora", e: null }); act = 0; } else OP[act].e = null;
    OP.forEach(function (o, i) { o.c = OC[i % 6]; });
    var P = store("plan_proy5", { n: "", lim: 1, anos: 10, real: 0, sc: "b", ap: ap0, v: "res" }), io = act; escOk(P);
    OP.forEach(function (o, i) { if (o.n === P.n) io = i; });
    /* si en Vivienda se ha elegido otra, se empieza por ella */
    var HU = [H0.cap, H0.tae, H0.plazo, H0.capA, H0.plazoA].join("/"); if (!solo && P.hu !== HU) { P.hu = HU; io = act; P.n = OP[act].n; save("plan_proy5", P); }
    var APS = [-1000, -500, 0, 500, 1000, 1500].map(function (d) { return ap0 + d; }).filter(function (v) { return v >= 500; }); if (APS.indexOf(P.ap) < 0) P.ap = ap0;
    function dfl(v) { return v; } /* importes en euros de cada año, sin descontar inflación */

    /* casa: ingresos, vida, vivienda y capacidad de cada mes (modelo común). No depende de la rentabilidad. */
    var memo = {};
    /* posición en la serie mensual del 31 de diciembre del año nº a (la serie empieza en la fecha del último informe) */
    function ix(a) { return a ? a * 12 - OFF : 0; }
    function casa(i) {
      if (memo[i]) return memo[i]; var e = OP[i].e, H = {};
      if (e) H = { cap: e.cb, tae: e.tae, plazo: e.pl, capA: e.cf, plazoA: e.pf, uc: null, cost: H0.cost + (e.vin || 0) / 12 };
      return (memo[i] = PYm.model(S, { n: NM, H: H }));
    }
    /* cartera: cada producto con su rentabilidad; la entrada de la casa sale primero del efectivo y el monetario */
    function simula(i, sc, ap, ok) {
      ok = ok || { lim: P.lim, casa: 1, todo: P.lim }; /* todo: se aporta la capacidad entera de cada mes, sin tope */
      var M = casa(i), ef = 0, z = [], k, y, cart = [], pat = [], libre = 0, falta = 0, Y = [], ent = M.H.ent;
      POS.forEach(function (p) { if (p.k === "ef") ef += val(p); else z.push({ n: p.n, k: p.k, b: val(p), r: p.k === "cr" ? 0 : tasaP(p, sc), w: 0, ap: 0 }); });
      z.push({ n: "Efectivo", k: "ef", b: ef, r: 0, w: 0, ap: 0 });
      C.plan.forEach(function (x) { z.forEach(function (q) { if (x.p ? q.n === x.p : q.k === "ef" && x.k === "ef") q.w += x.v / ap0; }); });
      z.forEach(function (q) { q.g = Math.pow(1 + q.r / 100, 1 / 12) - 1; });
      function tot() { return sum(z.map(function (q) { return q.b; })); }
      function saca(imp, f) { var g = z.filter(f), t = sum(g.map(function (q) { return q.b; })), u = Math.min(t, imp); if (t > 0) g.forEach(function (q) { q.b -= u * q.b / t; }); return imp - u; }
      var ini0 = z.map(function (q) { return q.b; });
      /* patrimonio = solo la cartera (con el efectivo que sobra o falta). La casa y su deuda no cuentan. */
      cart.push(tot()); pat.push(tot());
      for (y = (T0 - OFF) / 12; y < NM / 12; y++) {
        var k0 = y * 12 < T0 ? OFF : 0, nm = 12 - k0, ms = M.m.slice(y * 12 + k0, y * 12 + 12), cap = sum(ms.map(function (o) { return o.ahorro; })) / nm, real = ok.todo ? sum(ms.map(function (o) { return Math.max(0, o.ahorro); })) / nm : ok.lim ? Math.max(0, Math.min(ap, cap)) : ap, r = { y: 2027 + y, c0: tot(), ing: sum(ms.map(function (o) { return o.ing; })) / nm, viv: sum(ms.map(function (o) { return o.viv; })) / nm, vida: sum(ms.map(function (o) { return o.vida; })) / nm, cap: cap, ap: real, uso: 0, n: nm };
        for (k = k0; k < 12; k++) {
          var o = ms[k - k0], rm = ok.todo ? Math.max(0, o.ahorro) : real;
          z.forEach(function (q) { q.b = q.b * (1 + q.g) + rm * q.w; q.ap += rm * q.w; });
          libre += o.ahorro - rm;
          if (ok.casa && y * 12 + k === ent) { var f = saca(M.uc, function (q) { return q.k === "ef"; }); f = saca(f, function (q) { return q.k === "rf"; }); f = saca(f, function (q) { return q.k === "rv"; }); r.uso = M.uc - f; falta = Math.max(0, f - libre); libre += M.H.cap + M.H.capA + r.uso - M.need; }
          cart.push(tot()); pat.push(tot() + libre);
        }
        r.z = z.map(function (q) { return q.b; }); r.c1 = tot(); r.libre = libre; r.pat = pat[pat.length - 1]; r.deuda = ms[nm - 1].deuda; r.rend = r.c1 - r.c0 - real * nm + r.uso; Y.push(r);
      }
      return { M: M, cart: cart, pat: pat, Y: Y, z: z, ini: ini0, falta: falta };
    }
    function tasaMedia(sc, key) { var a = 0, b = 0; if (key === "c") C.plan.forEach(function (x) { var q = null; POS.forEach(function (p) { if (p.n === x.p) q = p; }); b += x.v; a += x.v * (q ? tasaP(q, sc) : 0); }); else POS.forEach(function (p) { var v = val(p); b += v; if (p.k !== "cr" && p.k !== "ef") a += v * tasaP(p, sc); }); return b ? a / b : 0; }
    function med(R, a) { var y = R.Y.slice(0, a); return sum(y.map(function (r) { return r.ap * r.n; })) / sum(y.map(function (r) { return r.n; })); }
    function sgn(v, base) { return Math.abs(v) < 1 ? "-" : '<span class="' + (v > 0 ? "pos" : "neg") + '">' + (v > 0 ? "+" : "") + eur(v) + "</span>"; }
    function seg(id, l, items, cur) { return '<div class="cg"><small>' + l + '</small><div class="seg" role="group">' + items.map(function (i) { return '<button type="button" data-p="' + id + '" data-v="' + esc(i[0]) + '" aria-pressed="' + (String(cur) === String(i[0])) + '" class="' + (String(cur) === String(i[0]) ? "on" : "") + '">' + esc(i[1]) + "</button>"; }).join("") + "</div></div>"; }
    function caja(t, b, n, ctl) { return '<div class="card"><div class="chead"><h2>' + t + "</h2>" + (ctl ? '<div class="ctl">' + ctl + "</div>" : "") + "</div>" + b + (n ? '<p class="muted small cn">' + n + "</p>" : "") + "</div>"; }
    var EP = [[0, "Euros"], [1, "Porcentajes"]];
    /* leyenda; en porcentajes, con el peso exacto de cada parte cada año */
    function ley(cats, sr, on) {
      if (!on) return CH.legend(sr.map(function (x) { return [x.n, x.c]; }));
      var T = cats.map(function (c, i) { return sum(sr.map(function (x) { return Math.max(0, x.v[i]); })); });
      return '<div class="table-wrap pct" data-nocx="1">' + table([""].concat(cats.length > 8 ? cats.map(function (c) { return c.replace(/^20/, ""); }) : cats), sr.map(function (x) { return ['<i class="sw" style="background:' + x.c + '"></i>' + x.n.replace("Renta fija y monetario", "Renta fija")].concat(cats.map(function (c, i) { return T[i] ? pc(Math.max(0, x.v[i]) / T[i] * 100, 0) : "-"; })); })) + "</div>";
    }
    var VS = [["res", "Resultado"], ["ano", "Año a año"], ["mas", "Aportar más o menos"], ["cap", "Capacidad y tasa de inversión"]];
    if (!VS.some(function (v) { return v[0] === P.v; })) P.v = "res";

    /* ---- Proyección cartera: solo la cartera, a 1, 2, 3, 4, 5 y 10 años ---- */
    function medio() {
      var Q = store("plan_pcart", { a: 5, sc: "b", ap: ap0, real: 0 }); escOk(Q); if (APS.indexOf(Q.ap) < 0) Q.ap = ap0; 
      var OK = { lim: 0, casa: 0 }, a = Q.a, RS = SC.map(function (e) { return simula(act, e[0], Q.ap, OK); }), js = SC.map(function (e) { return e[0]; }).indexOf(Q.sc), R = RS[js], scn = SC[js][1], y = R.Y.slice(0, a), fin = Y0 - 1 + a;
      function f(v, q) { return dfl(v, q); }
      function kk(r, k) { var t = 0; r.z.forEach(function (b, j) { if (R.z[j].k === k) t += b; }); return t; }
      var hoyZ = { z: R.ini }, hoy = R.cart[0], v = f(R.cart[ix(a)], a), ap = sum(y.map(function (r) { return r.ap * r.n; })), rend = sum(y.map(function (r) { return r.rend; })), ult = y[a - 1];
      var ctl = '<div class="card pyc"><div class="ctl">' + seg("a", "Plazo", [1, 2, 3, 4, 5, 10].map(function (n) { return [n, n + (n > 1 ? " años" : " año")]; }), a) + seg("sc", "Rentabilidad", SC, Q.sc) + '</div><div class="ctl">' + seg("ap", "Plan al mes", APS.map(function (x) { return [x, eur(x)]; }), Q.ap) + "</div></div>";
      var frase = "Tu cartera de hoy más " + eur(Q.ap) + " al mes con tu reparto actual entre productos. No resta lo que saques para la casa (" + eur(simula(act, "b", ap0, { lim: 1, casa: 1 }).M.uc) + "): eso está en Proyección patrimonio. Escenario " + scn.toLowerCase() + ": " + tasaTxt(Q.sc) + CERO + ".";
      var kp = '<div class="kpis" style="grid-template-columns:repeat(5,minmax(0,1fr))">' + CH.kp("Cartera a finales de " + fin, eur(v), "pos", "entre " + eur(f(RS[0].cart[ix(a)], a)) + " y " + eur(f(RS[2].cart[ix(a)], a))) + CH.kp("Cartera hoy", eur(hoy), "", "a " + esc(FECHA)) + CH.kp("Aportarás", eur(ap), "", eur(ap / ix(a)) + " al mes de media") + CH.kp("Rentabilidad que suma", "+" + eur(rend), "", "escenario " + scn.toLowerCase()) + CH.kp("Peso de la renta variable", pc(kk(hoyZ, "rv") / hoy * 100, 0) + " → " + pc(kk(ult, "rv") / ult.c1 * 100, 0), "", "de hoy a " + fin) + "</div>";
      var eje = ["Hoy"].concat(y.map(function (r) { return String(r.y); })), ps = [hoyZ].concat(y), KS = ["rf", "rv", "cr", "ef"];
      var s2 = KS.map(function (k) { return { n: NOM[k], c: COL[k], o: k === "ef", v: ps.map(function (r, q) { return Math.round(f(kk(r, k), q)); }) }; });
      var b = "", hecha = caja("De qué estará hecha", gapi({ H: a > 5 ? 290 : 220, W: ancho(0.44), cats: eje, series: s2, pct: Q.pct, aria: "Cartera por clase de activo cada año" }) + ley(eje, s2, Q.pct), "A 31 de diciembre de cada año, escenario " + scn.toLowerCase() + ".", seg("pct", "", EP, Q.pct || 0));
      /* aportar otras cantidades: referencia, el plan de hoy */
      var CN = APS.slice(); if (Q.otra > 0 && CN.indexOf(Q.otra) < 0) CN.push(Q.otra); if (CN.indexOf(Q.ap) < 0) CN.push(Q.ap); CN.sort(function (m, n) { return n - m; });
      var XC = CN.map(function (t) { return { t: t, R: simula(act, Q.sc, t, OK) }; }), XR = XC.filter(function (x) { return x.t === ap0; })[0];
      function apo(t) { return t * ix(a); }
      /* una barra por cantidad: lo que ya hay, lo que se pone y lo que renta; la línea marca dónde llega el plan */
      var fp = XR.R.cart[ix(a)], tm = Math.max.apply(null, XC.map(function (x) { return x.R.cart[ix(a)]; })), hito = Math.max(Math.ceil((hoy + 1) / 50000), Math.round(fp / 50000)) * 50000, anB = ancho(1) * 0.5;
      function cuando(c) { for (var q = 0; q < c.length; q++) if (c[q] >= hito) return q ? MN[(q - 1 + OFF) % 12].slice(0, 3).toLowerCase() + " " + (Y0 + Math.floor((q - 1 + OFF) / 12)) : "ya"; return "después de " + (Y0 + 19); }
      function trozo(v, c, n, cl) { var w = Math.max(0, v) / tm * 100, cabe = w / 100 * anB > 38, k = Math.round(v / 1000) + " k"; return w <= 0 ? "" : '<span class="' + (cl || "") + '" style="width:' + w.toFixed(2) + "%;background:" + c + '" data-tip="' + at(n + ": " + eur(v)) + '" tabindex="0">' + (cabe ? k : "") + "</span>" + (cabe || cl !== "z" ? "" : "<em>" + k + "</em>"); }
      var u5 = simula(act, Q.sc, ap0 + 500, OK).cart[ix(a)] - fp, pu = 500 * ix(a);
      b += '<div class="card"><div class="chead"><h2>¿Y si aportas más o menos?</h2><div class="ctl"><div class="cg"><small>Probar otra cantidad al mes</small><input id="pc-otra" type="number" min="0" step="50" placeholder="ej. 2750" value="' + (Q.otra || "") + '"></div></div></div>' +
        '<p class="pyf">Cada <b>500 € más al mes</b> suman <b>' + eur(u5) + "</b> a finales de " + fin + ": " + eur(pu) + " los pones tú y " + eur(u5 - pu) + " los da la rentabilidad.</p>" +
        '<div class="otr" data-nocx="1"><div class="oh"><span>Aportas al mes</span><span>De qué se compone tu cartera a finales de ' + fin + '</span><span>Tendrías</span><span>Frente a tu plan</span><span>Llegas a ' + eur(hito) + "</span></div>" +
        XC.map(function (x) {
          var t = x.R.cart[ix(a)], me = x.t === ap0, d = t - fp;
          return '<div class="or' + (me ? " on" : "") + '"><span class="oa"><b>' + eur(x.t) + "</b>" + (me ? '<i class="pill">Tu plan</i>' : "") + '</span><span class="ob"><span class="ot">' + trozo(hoy, "#d5d0da", "Lo que ya tienes", "k") + trozo(apo(x.t), "#2b5fb3", "Lo que pones tú") + trozo(t - hoy - apo(x.t), "#17897a", "Rentabilidad", "z") + '</span><i class="om" style="left:' + (fp / tm * 100).toFixed(2) + '%"></i></span><span class="num"><b>' + eur(t) + '</b></span><span class="num ' + (me ? "" : d > 0 ? "pos" : "neg") + '">' + (me ? "-" : (d > 0 ? "+" : "−") + eur(Math.abs(d))) + '</span><span class="num">' + cuando(x.R.cart) + "</span></div>";
        }).join("") + "</div>" + CH.legend([["Lo que ya tienes", "#d5d0da"], ["Lo que pones tú", "#2b5fb3"], ["Lo que da la rentabilidad", "#17897a"]]) +
        '<p class="muted small cn">La línea discontinua marca dónde llega tu plan. Escenario ' + scn.toLowerCase() + ", con tu reparto actual entre productos. No comprueba si puedes permitirte cada cantidad: eso lo ves en Proyección patrimonio.</p></div>";
      b += '<div class="grid2 pyh">' + hecha + caja("Año a año", table(["Año", "Empiezas con", "Aportas", "Rentabilidad", "Terminas con", "Pesimista a optimista"], y.map(function (r, q) {
        return [String(r.y), eur(f(r.c0, q)), "+" + eur(f(r.ap * r.n, q + 1)), "+" + eur(f(r.rend, q + 1)), "<b>" + eur(f(r.c1, q + 1)) + "</b>", eur(f(RS[0].Y[q].c1, q + 1)) + " a " + eur(f(RS[2].Y[q].c1, q + 1))];
      })), "A 31 de diciembre de cada año, escenario " + scn.toLowerCase() + ".") + "</div>";
      var ord = R.z.map(function (q, j) { return j; }).filter(function (j) { return R.ini[j] > 0 || R.z[j].w > 0; }).sort(function (m, n) { return ult.z[n] - ult.z[m]; });
      b += caja("Producto a producto a finales de " + fin, '<div data-nocx="1">' + table(["Producto", "Hoy", "Aportas al mes", "Rent. supuesta", "Pesimista", "Base", "Optimista", "Anual. 5 años", "Anual. 3 años", "Peso hoy", "Peso en " + fin], ord.map(function (j) {
        var q = R.z[j]; return ['<i class="sw" style="background:' + COL[q.k] + '"></i>' + enl(q.n, '<span class="pnn">' + esc(q.n) + "</span>"), eur(R.ini[j]), q.w ? eur(ap / ix(a) * q.w) : "-", pc(q.r)].concat(RS.map(function (r, s) { return (s === js ? "<b>" : "") + eur(f(r.Y[a - 1].z[j], a)) + (s === js ? "</b>" : ""); }), [pc(R.ini[j] / hoy * 100), pc(ult.z[j] / ult.c1 * 100)]);
      })) + "</div>", "Rentabilidad supuesta en el escenario " + scn.toLowerCase() + ": " + tasaTxt(Q.sc) + CERO + (TFIJA[Q.sc] ? "." : " y lo mismo los productos sin dato. Sale de tu hoja de fondos o, si no está, del portal, y no tiene por qué repetirse."));
      h.innerHTML = '<div class="pyw">' + ctl + '<p class="pyf">' + frase + "</p>" + kp + b + '</div>';
      if (CH.tipOn) CH.tipOn();
      h.onclick = function (ev) { var t = ev.target.closest && ev.target.closest("[data-p]"); if (!t || !h.contains(t)) return; var k = t.getAttribute("data-p"), x = t.getAttribute("data-v"); Q[k] = k === "sc" ? x : +x; save("plan_pcart", Q); medio(); };
      h.onchange = function (ev) { if (ev.target.id !== "pc-otra") return; var x = Math.round(+ev.target.value); Q.otra = x > 0 && x <= 50000 ? x : 0; save("plan_pcart", Q); medio(); };
    }
    if (solo === "ruta") { var RR = simula(act, "b", ap0, { lim: 1, casa: 1 }), y0 = RR.Y[0], fz = { rv: 0, rf: 0, cr: 0, ef: 0 }; y0.z.forEach(function (b, j) { fz[RR.z[j].k] += b; }); fz.ef += y0.libre; fz.t = fz.rv + fz.rf + fz.cr + fz.ef; return { pat: RR.pat.slice(0, ix(1) + 1).map(Math.round), fin: fz, anio: y0.y, falta: RR.falta }; }
    if (h._an) window.removeEventListener("plan-ancho", h._an);
    h._an = function () { if (!document.body.contains(h)) { window.removeEventListener("plan-ancho", h._an); return; } if (solo) medio(); else draw(); };
    window.addEventListener("plan-ancho", h._an);
    if (solo) { medio(); return; }

    function draw() {
      var O = OP[io], a = P.anos, scn = SC.filter(function (x) { return x[0] === P.sc; })[0][1], R = simula(io, P.sc, P.ap), eje = [], i, b = "";
      for (i = 0; i <= a; i++) eje.push(i ? String(Y0 - 1 + i) : "Hoy");
      function anual(arr) { var v = []; for (var q = 0; q <= a; q++) v.push(Math.round(dfl(arr[ix(q)], q))); return v; }
      var ctl = '<div class="card pyc"><div class="ctl">' + seg("o", "Vivienda", OP.map(function (o, j) { return [j, o.n + (j === act ? " (en uso)" : "")]; }), io) + "</div>" +
        '<div class="ctl">' + seg("lim", "Aportación", [[1, "Lo que puedas pagar"], [0, "Siempre el plan"]], P.lim) + (P.lim ? "" : seg("ap", "Plan al mes", APS.map(function (v) { return [v, eur(v)]; }), P.ap)) + '<a class="edo" href="#/patrimonio/vivienda">Cambiar opciones de vivienda</a></div>' +
        '<div class="ctl">' + seg("anos", "Plazo", [[3, "3 años"], [5, "5 años"], [7, "7 años"], [10, "10 años"], [15, "15 años"], [20, "20 años"]], a) + seg("sc", "Rentabilidad", SC, P.sc) + "</div></div>";
      var m0 = med(R, a), corto = R.Y.slice(0, a).filter(function (r) { return r.cap < P.ap - 0.5; }).length;
      var frase = "Con <b>" + esc(O.n) + "</b>, " + (R.M.H.ent < T0 ? "la escritura ya está hecha" : R.M.uc ? "sacas " + eur(R.M.uc) + " de la cartera en " + MN[R.M.H.ent % 12].toLowerCase() + " de " + (2027 + Math.floor(R.M.H.ent / 12)) + " para la escritura" + (R.falta > 0.5 ? '. <b class="neg">Te faltarían ' + eur(R.falta) + "</b>, aun contando la rentabilidad: Cardumen no se puede vender" : "") : "no tocas la cartera en la escritura") + (P.lim ? " y cada mes aportas toda tu capacidad: " + eur(m0) + " de media." : (corto ? " y en " + corto + " de " + a + " años tu capacidad no llega a los " + eur(P.ap) + " al mes. " + "Lo que falta sale de tu efectivo." : " y tu capacidad cubre los " + eur(P.ap) + " al mes todos los años.")) + " Escenario " + scn.toLowerCase() + ": " + tasaTxt(P.sc) + CERO + ".";
      function etapas() {
        var m = R.M.m, H = R.M.H, E = [], k, fB = H.ent + H.plazo * 12 - 1, fA = H.ent + H.plazoA * 12 - 1, hasta = H.cap || H.capA ? Math.max(H.cap ? fB : 0, H.capA ? fA : 0) : H.ent;
        for (k = T0; k <= hasta; k++) {
          var o = m[k] || { mens: 0, alq: 0, cuotaB: H.cap && k <= fB ? R.M.qB : 0, cuotaA: H.capA && k <= fA ? R.M.qA : 0 }, v = [o.mens, o.alq, o.cuotaB, o.cuotaA], c = v.map(Math.round).join("/"), u = E[E.length - 1];
          if (u && u.c === c) u.b = k; else E.push({ c: c, a: k, b: k, v: v });
        }
        function f(k) { return MN[k % 12].toLowerCase() + " " + (2027 + Math.floor(k / 12)); }
        var N = [["Cuotas del piso", "#8fb3e8"], ["Alquiler", "#a98af0"], ["Hipoteca del banco", "#c8553d"], ["Tus padres", "#dd9a22"]];
        return '<div class="card etp"><div class="chead"><h2>Lo que pagas de casa cada mes con ' + esc(O.n) + '</h2></div><div class="etg" style="grid-template-columns:repeat(' + E.length + ',minmax(0,1fr))">' + E.map(function (e) { return "<div><small>" + f(e.a) + (e.b > e.a ? " a " + f(e.b) : "") + "</small><b>" + eur(sum(e.v)) + "</b>" + e.v.map(function (q, j) { return q > 0.5 ? '<span class="scl"><span><i class="sw" style="background:' + N[j][1] + '"></i>' + N[j][0] + "</span><u>" + eur(q) + "</u></span>" : ""; }).join("") + "</div>"; }).join("") + "</div></div>";
      }
      if (P.v === "res") {
        b += etapas();
        var RS = SC.map(function (e) { return simula(io, e[0], P.ap); }), R00 = simula(io, "0", P.ap), base0 = dfl(R00.pat[ix(a)], a);
        /* la deuda de la casa va aparte: sin descontarla, pedir más al banco parecería siempre mejor */
        function des(X) { var q = X.Y[a - 1], li = Math.abs(q.libre) < 0.5 ? 0 : q.libre; return (P.lim ? "" : sl("Sin invertir", eur(li))) + sl("Deuda casa", q.deuda > 0.5 ? "−" + eur(q.deuda) : "0 €") + sl("Restándola", eur(q.pat - q.deuda)); }
        function sl(t, v) { return '<span class="scl"><span>' + t + "</span><u>" + v + "</u></span>"; }
        b += '<div class="scg"><div class="scc" style="--c:#7c8798"><small><i></i>Sin rentabilidad</small><b>' + eur(base0) + "</b>" + sl("Rentab.", "0 €") + des(R00) + "</div>" +
          SC.map(function (e, j) { var v = RS[j].pat[ix(a)]; return '<div class="scc' + (e[0] === P.sc ? " on" : "") + '" style="--c:' + e[2] + '"><small><i></i>' + e[1] + "</small><b>" + eur(v) + "</b>" + sl("Rentab.", "+" + eur(v - base0)) + des(RS[j]) + "</div>"; }).join("") + "</div>";
        var RO = OP.map(function (o, j) { return simula(j, P.sc, P.ap); });
        var s1 = [{ n: "Optimista", c: SC[2][2], v: anual(RS[2].pat) }, { n: "Base", c: SC[1][2], v: anual(RS[1].pat) }, { n: "Pesimista", c: SC[0][2], v: anual(RS[0].pat) }, { n: SC[3][1], e: "Anual. 5 años", c: SC[3][2], v: anual(RS[3].pat) }, { n: SC[4][1], e: "Anual. 3 años", c: SC[4][2], v: anual(RS[4].pat) }, { n: "Sin rentabilidad", e: "Sin rentab.", c: "#7c8798", dash: 1, v: anual(R00.pat) }], Yh = [{ z: R.ini, libre: 0 }].concat(R.Y.slice(0, a)), neg = Yh.some(function (q) { return q.libre < -1; });
        function bar(f) { return Yh.map(function (q, k) { return Math.round(dfl(f(q), k)); }); }
        function cls(k) { return bar(function (q) { var t = 0; q.z.forEach(function (b, j) { if (R.z[j].k === k) t += b; }); return Math.max(0, t + (k === "ef" ? q.libre : 0)); }); }
        var s2 = ["rf", "rv", "cr", "ef"].map(function (k) { return { n: NOM[k], c: COL[k], o: k === "ef", v: cls(k) }; });
        s1.forEach(function (x) { if (x.n === scn) x.w = 3.2; });
        var s3 = s1[4], resto = Math.max.apply(null, s1.filter(function (x) { return x !== s3; }).map(function (x) { return x.v[a]; })); if (P.sc !== "3" && s3.v[a] > resto * 1.35) s3.corta = 1;
        var gw = a > 10 ? ancho(1) : 0; /* a más de 10 años, los dos gráficos van a todo el ancho */
        b += '<div class="grid2 pyg' + (gw ? " pyl" : "") + '">' + caja("Tu patrimonio según la rentabilidad", glin({ W: gw, H: gw ? 320 : 240, labs: eje.map(function (q, k) { return k ? "Diciembre de " + q : q; }), ticks: eje.map(function (q, k) { return [k, q]; }).filter(function (q) { return a <= 5 || q[0] % 2 === 0; }), series: s1, banda: { hi: s1[0].v, lo: s1[2].v, c: SC[1][2] }, aria: "Patrimonio por escenario" }), "Vivienda: " + esc(O.n) + ". La banda va del escenario pesimista al optimista." + (s3.corta ? " «Anualizada 3 años» se sale de la escala, para que se distingan las demás: llegaría a " + eur(s3.v[a]) + "." : "")) + caja("De qué estará hecho", gapi({ W: gw, bw: 40, cats: eje, series: s2, pct: P.pct, aria: "Patrimonio por clase de activo" }) + ley(eje, s2, P.pct), "A 31 de diciembre, escenario " + scn.toLowerCase() + ". El efectivo incluye lo que ahorras y no inviertes." + (neg ? " Cuando falta efectivo para aportar el plan, se resta." : ""), seg("pct", "", EP, P.pct || 0)) + "</div>";
        b += caja("Comparación de las opciones, a " + a + " años", '<div data-nocx="1" class="cmp">' + table(["Opción", "Al banco", "A tus padres", "Casa al mes", "De tu cartera", "Aportas al mes", "Patrimonio", "Deuda", "Restando la deuda", "Diferencia"], OP.map(function (o, j) { var r = RO[j], x = r.M.m[Math.min(NM - 1, r.M.H.ent)], H = r.M.H, t = o.n + (j === act ? " (en uso)" : ""), ne = function (q) { return q.Y[a - 1].pat - q.Y[a - 1].deuda; };
          return ['<i class="sw" style="background:' + o.c + '"></i>' + (j === io ? "<b>" + esc(t) + "</b>" : esc(t)) + "<small>" + (H.cap ? eur(H.cap) + " al " + String(H.tae).replace(".", ",") + " %, " + H.plazo + " años" : "sin hipoteca") + "</small>", x.cuotaB ? eur(x.cuotaB) : "-", x.cuotaA ? eur(x.cuotaA) : "-", eur(x.cuotaB + x.cuotaA), eur(r.M.uc), eur(med(r, a)), eur(r.Y[a - 1].pat), eur(r.Y[a - 1].deuda), "<b>" + eur(ne(r)) + "</b>", j === act ? "-" : sgn(ne(r) - ne(RO[act]))]; })) + "</div>",
          "Escenario " + scn.toLowerCase() + ", en euros de cada año, sin descontar inflación. Debajo de cada opción, su hipoteca. «Casa al mes» es lo que pagas desde la escritura; cuando terminas con tus padres, queda solo lo del banco. Para comparar, mira «Restando la deuda»: la casa es la misma en todas, así que cuenta lo que tendrías después de restar lo que aún debes. Las opciones se cambian en <a href=\"#/patrimonio/decidir\">Vivienda</a>.");
      } else if (P.v === "ano") {
        var Ra = simula(io, "p", P.ap), Rc = simula(io, "o", P.ap);
        b += caja("Año a año con " + esc(O.n), '<div data-nocx="1">' + table(["Año", "Casa al mes", "Capacidad al mes", "Aportas al mes", "Aportas al año", "Usas para la casa", "Rentabilidad del año"].concat(P.lim ? [] : ["Cartera", "Ahorro sin invertir"], ["Patrimonio", "Debes de la casa"], P.lim ? ["Pesimista a optimista"] : []), R.Y.slice(0, a).map(function (r, q) { return [String(r.y), eur(r.viv), '<span class="' + (r.cap < (P.lim ? 0 : P.ap - 0.5) ? "neg" : "pos") + '">' + eur(r.cap) + "</span>", eur(r.ap), eur(r.ap * r.n), r.uso ? '<span class="neg">−' + eur(r.uso) + "</span>" : "-", "+" + eur(r.rend)].concat(P.lim ? [] : [eur(r.c1), eur(Math.abs(r.libre) < 0.5 ? 0 : r.libre)], ["<b>" + eur(r.pat) + "</b>", r.deuda > 0.5 ? eur(r.deuda) : "-"], P.lim ? [eur(Ra.Y[q].pat) + " a " + eur(Rc.Y[q].pat)] : []); })) + "</div>", "A 31 de diciembre. Patrimonio = tu cartera más lo que ahorras y no inviertes; la casa no cuenta. Casa al mes = alquiler, cuotas del piso, hipoteca y devolución a tus padres, de media en el año. Capacidad = ingresos menos vida diaria y casa, de media en el año (en el actual, en los meses que quedan), en euros de cada año" + (P.lim ? ". Aportas toda la capacidad, así que no queda ahorro sin invertir." : "; en rojo si no llega a tu plan de " + eur(P.ap) + "."));
      } else if (P.v === "mas") {
        var OM = { lim: P.lim, casa: 1 }, rf = simula(io, P.sc, ap0, OM);
        var filas = APS.map(function (T) { var r = simula(io, P.sc, T, OM), d = r.pat[ix(a)] - rf.pat[ix(a)], n = r.Y.slice(0, a).filter(function (x) { return x.cap < T - 0.5; }).length; return [(!P.lim && T === P.ap ? "<b>" : "") + eur(T) + (T === ap0 ? " (tu plan)" : "") + (!P.lim && T === P.ap ? "</b>" : ""), eur(med(r, a)), '<span class="' + (n ? "neg" : "pos") + '">' + n + " de " + a + "</span>"].concat([3, 5, 7, 10, 15, 20].map(function (y) { return eur(dfl(r.pat[ix(y)], y)); }), [T === ap0 ? "-" : sgn(d)]); });
        if (P.lim) filas.push(["<b>Toda tu capacidad</b>", eur(med(R, a)), "-"].concat([3, 5, 7, 10, 15, 20].map(function (y) { return eur(R.pat[ix(y)]); }), [sgn(R.pat[ix(a)] - rf.pat[ix(a)])]));
        b += caja("Aportar más o menos con " + esc(O.n), table(["Plan al mes", "Aportas de media", "Años en que no llegas", "Patrimonio a 3 años", "A 5 años", "A 7 años", "A 10 años", "A 15 años", "A 20 años", "Frente a tu plan, a " + a + " años"], filas), (P.lim ? "Lo que no inviertes se queda en efectivo, así que la diferencia es solo la rentabilidad que ganas o pierdes. Subir el plan solo cuenta los años en que tu capacidad lo permite. Si quieres ver el efecto de aportarlo siempre, elige «Siempre el plan» arriba." : "Aquí se aporta siempre el plan completo: los años en que no llegas, la diferencia sale de tu efectivo.") + " Escenario " + scn + ", en euros de cada año, sin descontar inflación.");
      } else if (P.v === "cap") {
        var mm = R.M.m.slice(T0, T0 + ix(a)), labs = mm.map(function (o) { return MN[o.mm].slice(0, 3) + " " + String(o.y).slice(2); }), apm = mm.map(function (o, q) { return P.lim ? Math.max(0, o.ahorro) : R.Y[Math.floor((q + OFF) / 12)].ap; }), pct = function (v) { return pc(v, 0); };
        b += '<div class="grid2 pyg">' + caja("Capacidad y aportación de cada mes", CH.lines(labs, [{ n: "Capacidad", c: "#2b5fb3", nodots: true, v: mm.map(function (o) { return Math.round(o.ahorro); }) }, { n: "Aportación", c: "#a3173f", nodots: true, v: apm.map(Math.round) }], { aria: "Capacidad y aportación", half: true }) + CH.legend([["Capacidad (lo que te queda tras vivir y pagar la vivienda)", "#2b5fb3"], ["Aportación", "#a3173f"]])) +
          caja("Tasa de inversión de cada mes", CH.lines(labs, [{ n: "Máximo posible", c: "#2b5fb3", nodots: true, v: mm.map(function (o) { return o.ing ? Math.round(o.ahorro / o.ing * 1000) / 10 : 0; }) }, { n: "Tasa de inversión", c: "#a3173f", nodots: true, v: mm.map(function (o, q) { return o.ing ? Math.round(apm[q] / o.ing * 1000) / 10 : 0; }) }], { aria: "Tasa de inversión", half: true, fmt: pct }) + CH.legend([["Máximo posible (capacidad ÷ ingresos)", "#2b5fb3"], ["Tasa de inversión (aportación ÷ ingresos)", "#a3173f"]])) + "</div>";
        b += caja("Media de cada año", '<div data-nocx="1">' + table(["Año", "Ingresos al mes", "Vida diaria", "Vivienda", "Capacidad", "Aportas", "Tasa de inversión"].concat(P.lim ? [] : ["Sobra o falta frente al plan"]), R.Y.slice(0, a).map(function (r) { return [String(r.y), eur(r.ing), eur(r.vida), eur(r.viv), eur(r.cap), eur(r.ap), pc(r.ing ? r.ap / r.ing * 100 : 0)].concat(P.lim ? [] : [sgn(r.cap - P.ap)]); })) + "</div>", "En euros de cada año, media al mes.");
      }
      h.innerHTML = '<div class="pyw">' + ctl + '<p class="pyf">' + frase + "</p>" + '<div class="seg vs-bar" role="group" aria-label="Secciones">' + VS.map(function (v) { return '<button type="button" data-p="v" data-v="' + v[0] + '" aria-pressed="' + (P.v === v[0]) + '" class="' + (P.v === v[0] ? "on" : "") + '">' + v[1] + "</button>"; }).join("") + "</div>" + b +
        '<details class="how"><summary>Cómo se calcula</summary><p class="muted small cn" style="margin:8px 0 0">El cálculo parte del informe de Renta 4 del " + esc(FECHA) + " y se rehace entero con cada informe y cada mes que se carga de la hoja: los meses cerrados de 2027 usan tus ingresos y gastos reales, y los años siguientes parten de tus 12 últimos meses. Rentabilidades, sin impuestos: " + SC.map(function (e) { return "<b>" + e[1] + "</b>, " + tasaTxt(e[0]); }).join("; ") + ". Cardumen, el efectivo y los productos sin dato, al 0 %. Las tres primeras son supuestos prudentes; las anualizadas salen de tu hoja de fondos (o del portal) y no tienen por qué repetirse. La entrada de la casa sale primero del efectivo y del monetario, y después de la renta variable. «Lo que puedas pagar» aporta cada mes toda tu capacidad de ese mes. Con «Siempre el plan», lo que sobra se queda en efectivo al 0 %. Los ingresos suben un ' + String(H0.ig || 0).replace(".", ",") + " % al año y la vida diaria un " + String(PYm.loadP().infl).replace(".", ",") + " %: se cambian en <a href=\"#/anos\">supuestos</a> y en la página 2027.</p></details></div>";
      if (CH.tipOn) CH.tipOn();
    }
    h.onclick = function (ev) {
      var t = ev.target.closest && ev.target.closest("[data-p]"); if (!t || !h.contains(t)) return; var k = t.getAttribute("data-p"), v = t.getAttribute("data-v");
      if (k === "o") { io = +v; P.n = OP[io].n; } else P[k] = k === "sc" || k === "v" ? v : +v;
      save("plan_proy5", P); draw();
    };
    draw();
  }
  function vivienda(h, sub) { var v = U.vv && U.vv(); if (v && U.S) v.page(h, sub, U.S, true); else h.innerHTML = '<div class="card"><p style="margin:0">No se ha podido cargar la vivienda.</p></div>'; }
  function page(app, sub) {
    var dec = sub === "decidir", key = dec ? "vivienda" : TABS.some(function (x) { return x[0] === sub; }) ? sub : "resumen";
    app.innerHTML = head("Patrimonio", "Patrimonio", "") +
      '<div class="mtabs" role="tablist">' + TABS.map(function (x) { return '<a role="tab" href="#/patrimonio/' + x[0] + '" class="' + (x[0] === key ? "on" : "") + '" aria-selected="' + (x[0] === key) + '">' + x[1] + "</a>"; }).join("") + "</div>" +
      '<div id="ptab"></div>' +
      '<p class="foot">Datos del informe completo del portal de Renta 4 a ' + FECHA + ' (archivo datos.cartera.js, no se actualizan solos). Orientativo, no es asesoramiento personalizado.</p>';
    var h = document.getElementById("ptab");
    function go() { CH.tipOn(); ({ resumen: resumen, aportaciones: function (x) { proy(x, "ap"); }, cartera: function (x) { proyecciones(x, true); }, futuro: function (x) { proyecciones(x); }, evolucion: evolucion, vivienda: function (x) { vivienda(x, dec ? "decidir" : "plan"); } })[key](h); }
    /* Cardumen a valor del portal o a coste: el selector está bajo «Por clase de activo» y vale para todas las pestañas */
    h.addEventListener("click", function (e) { var c = e.target.getAttribute && e.target.getAttribute("data-cr"); if (!c) return; var q = sty(); q.cr = c; save("plan_dash", q); go(); });
    go();
  }
  return { page: page, aportes: aportesMes, ruta: function () { return proyecciones(null, "ruta"); }, total: function () { return tot(); }, gasto: gasto, byK: byK, plan: PLAN, fecha: FECHA };
};
