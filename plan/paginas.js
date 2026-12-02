/* Páginas con cálculo propio: jubilación, mi cartera y simulador de hipoteca.
   Usa los datos reales de la hoja (window.PLAN_MES) cuando existen. */
window.PlanPaginas = function (U) {
  "use strict";
  var esc = U.esc, eur = U.eur, pc = U.pc, sum = U.sum, store = U.store, save = U.save, CH = U.charts, D = U.D, S = U.S;
  var CAT = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
  var AZ = "#2a5ca8", GR = "#a3173f", VD = "#1f7a4d", GRIS = "#9aa3b2";

  function at(s) { return esc(s).replace(/\n/g, "&#10;"); }
  function num(id) { var e = document.getElementById(id); return e ? (parseFloat(String(e.value).replace(",", ".")) || 0) : 0; }
  function r0(v) { return Math.round(v); }
  function seg(key, opts, cur) { return '<div class="seg" role="group">' + opts.map(function (o) { return '<button type="button" data-k="' + key + '" data-v="' + o[0] + '" aria-pressed="' + (o[0] === cur) + '" class="' + (o[0] === cur ? "on" : "") + '">' + o[1] + "</button>"; }).join("") + "</div>"; }
  function card(id, title, ctl, note) { return '<div class="card" id="' + id + '"><div class="chead"><h2>' + title + '</h2><div class="ctl" id="' + id + '-c">' + (ctl || "") + '</div></div><div class="cb" id="' + id + '-b"></div>' + (note ? '<p class="muted small cn">' + note + "</p>" : "") + "</div>"; }
  function field(id, label, val, hint) { return '<div><label for="' + id + '">' + label + '</label><input id="' + id + '" inputmode="decimal" value="' + esc(val) + '"' + (hint ? ' title="' + esc(hint) + '"' : "") + "></div>"; }
  function kp(l, v, cls, sub) { return CH.kp(l, v, cls, sub); }
  function head(eyebrow, title, sub) { return '<div class="phead"><small>' + eyebrow + "</small><h1>" + title + "</h1><p>" + sub + "</p></div>"; }
  function on(box, fn) { box.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-k]"); if (b && box.contains(b)) fn(b.getAttribute("data-k"), b.getAttribute("data-v")); }); }
  function table(cols, rows, foot) {
    return '<div class="table-wrap"><table><thead><tr>' + cols.map(function (c, i) { return "<th" + (i ? ' class="num"' : "") + ">" + c + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c, i) { return "<td" + (i ? ' class="num"' : "") + ">" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody>" + (foot || "") + "</table></div>";
  }
  function prog(l, v, mx, col, right) { var p = mx ? Math.max(0, Math.min(100, v / mx * 100)) : 0; return '<div class="prg"><div class="pt"><span>' + l + "</span><em>" + right + '</em></div><div class="t"><span style="width:' + p.toFixed(1) + "%;background:" + col + '"></span></div></div>'; }

  function hasPx() { return !!(S && S.hasP); }
  /* ------------------------------------------------------------------ JUBILACIÓN */
  function jubilacion(host) {
    var J = D.jubilacion, n0 = J.edadActual, hasP = !!(S && S.hasP), c = S ? S.cer : 1;
    var cartNames = hasP ? Object.keys(S.M.ahorro) : [], cartKey = cartNames[cartNames.length - 1];
    var cartReal = hasP ? sum(S.M.ahorro[cartKey].slice(0, S.ult)) : 0;
    var cartMes = hasP ? Math.max(50, Math.round(cartReal / c / 50) * 50) : 300;
    var sinViv = 0;
    if (S) S.grupos.forEach(function (g, gi) { if (g !== "Vivienda y hogar") sinViv += sum(S.gt[gi].slice(0, c)) / c; });
    var def = { cap: r0(cartReal), mes: cartMes, rent: 5, edad: J.edadRetiro, ret: 4, obj: Math.max(500, Math.round(sinViv / 100) * 100) || 2000 };
    var P = store("plan_jub2", def), view = "esc", rv = "cap";
    host.innerHTML = head("Objetivo a largo plazo", "Jubilación en " + esc(J.destino), "Tienes " + n0 + " años. Cuánto capital reunirás, qué renta te dará y si cubre el gasto que quieres tener. Parte de tus datos reales y puedes cambiar todo. Orientativo.") +
      '<div class="card" id="jp"><div class="chead"><h2>Supuestos</h2><div class="ctl"><button class="btn ghost" id="jreset" type="button">Volver a datos reales</button></div></div><div class="form">' +
      field("jc", "Capital invertido hoy (€)", P.cap, "Por defecto, lo aportado a cartera en 2026") + field("jm", "Aportación mensual (€)", P.mes, "Por defecto, tu media mensual real a cartera") +
      field("jr", "Rentabilidad anual real (%)", P.rent, "Después de inflación") + field("jq", "Retirada anual sostenible (%)", P.ret, "Regla del 4 % por defecto") +
      field("jo", "Gasto mensual objetivo al jubilarte (€ de hoy)", P.obj, "Por defecto, tu gasto medio sin vivienda") + "</div>" +
      '<label for="je" style="display:block;margin-top:8px">Edad de retiro: <b id="jev"></b> años</label><input id="je" type="range" min="' + (n0 + 5) + '" max="75" value="' + P.edad + '" style="width:100%">' +
      '<p class="muted small cn" style="margin:8px 0 0">Valores de partida: capital = lo que has aportado a cartera este año' + (hasP ? " (" + eur(cartReal) + ")" : "") + ", aportación = tu media mensual real a cartera" + (hasP ? " (" + eur(cartMes) + ")" : "") + ", gasto objetivo = tu gasto medio sin vivienda" + (S ? " (" + eur(sinViv) + ")" : "") + ".</p></div>" +
      '<div class="kpis" id="jk"></div>' + card("jobj", "Objetivo de renta", "") + card("jfi", "Independencia financiera", "", "Capital con el que el mercado paga tu gasto sin que tengas que trabajar: gasto anual dividido entre la retirada sostenible.") +
      card("jevo", "Evolución del capital", seg("v", [["esc", "Escenarios"], ["base", "Base y aportado"], ["tabla", "Tabla"]], "esc"), "Los escenarios pesimista y optimista suman y restan 2 puntos a la rentabilidad real. La línea punteada es el capital necesario para tu objetivo.") +
      card("jret", "Después de retirarte", "", "Se retira cada mes el gasto objetivo y el resto sigue invertido a la rentabilidad real.") +
      card("jsens", "Sensibilidad: renta mensual según aportación y edad de retiro", "", "Verde: cubre tu objetivo. Naranja: cubre más de la mitad. Rojo: menos de la mitad.") +
      '<p class="foot">Cálculo con aportación y rentabilidad constantes, en euros de hoy. Los mercados no se comportan así: usa las cifras como orden de magnitud. No es asesoramiento personalizado.</p>';

    function fv(age, r, A, K) { var n = Math.max(0, (age - n0) * 12), rm = Math.pow(1 + r, 1 / 12) - 1; return K * Math.pow(1 + rm, n) + (rm ? A * (Math.pow(1 + rm, n) - 1) / rm : A * n); }
    function need(age, r, K, cneed) { var n = Math.max(1, (age - n0) * 12), rm = Math.pow(1 + r, 1 / 12) - 1, g = Math.pow(1 + rm, n); return rm ? Math.max(0, (cneed - K * g) * rm / (g - 1)) : Math.max(0, (cneed - K) / n); }

    function run() {
      var K = num("jc"), A = num("jm"), r = num("jr") / 100, q = num("jq") / 100, ob = num("jo"), ed = num("je");
      document.getElementById("jev").textContent = ed;
      P = { cap: K, mes: A, rent: num("jr"), ret: num("jq"), obj: ob, edad: ed }; save("plan_jub2", P);
      var cap = fv(ed, r, A, K), renta = cap * q / 12, ap = K + A * (ed - n0) * 12, cneed = q ? ob * 12 / q : 0, cob = ob ? renta / ob * 100 : 0, aN = need(ed, r, K, cneed);
      var ageOk = null, a; for (a = n0; a <= 90; a++) { if (fv(a, r, A, K) >= cneed) { ageOk = a; break; } }
      document.getElementById("jk").innerHTML = kp("Capital a los " + ed, eur(cap), "", "de los que has aportado " + eur(ap)) + kp("Renta mensual sostenible", eur(renta), "", "retirando el " + pc(q * 100, 1).replace(".", ",")) +
        kp("Cubre tu objetivo", pc(cob, 0), cob >= 100 ? "pos" : "neg", "objetivo " + eur(ob) + " al mes") + kp("Lo genera el mercado", eur(cap - ap), cap - ap >= 0 ? "pos" : "neg", pc(cap ? (cap - ap) / cap * 100 : 0, 0) + " del capital final");
      // objetivo
      var falta = Math.max(0, cneed - cap);
      document.getElementById("jobj-b").innerHTML = '<div class="insg" style="margin:0 0 6px">' +
        '<div class="ins"><small>Capital necesario</small><b>' + eur(cneed) + "</b><span>Para sacar " + eur(ob) + " al mes con el " + pc(q * 100, 1) + " anual.</span></div>" +
        '<div class="ins"><small>Aportación mensual necesaria</small><b class="' + (aN <= A ? "pos" : "neg") + '">' + eur(aN) + "</b><span>" + (aN <= A ? "Con tu aportación actual (" + eur(A) + ") llegas." : "Te faltan " + eur(aN - A) + " al mes sobre tu aportación actual.") + "</span></div>" +
        '<div class="ins"><small>Edad en la que lo alcanzas</small><b>' + (ageOk == null ? "después de los 90" : ageOk + " años") + "</b><span>" + (ageOk != null && ageOk <= ed ? "Antes de tu edad de retiro." : "Con este ritmo de aportación.") + "</span></div></div>" +
        prog("Capital reunido a los " + ed, cap, Math.max(cap, cneed), cob >= 100 ? VD : AZ, eur(cap) + " de " + eur(cneed)) +
        (falta ? '<p class="muted small" style="margin:6px 0 0">Faltan ' + eur(falta) + " de capital para cubrir tu objetivo a los " + ed + " años.</p>" : '<p class="small pos" style="margin:6px 0 0">Tu capital supera lo necesario en ' + eur(cap - cneed) + ".</p>");
      var gA = hasPx() ? sum(S.gas.slice(0, S.cer)) / S.cer : 0, fiA = q ? gA * 12 / q : 0, fiO = cneed, ageFi = null, a2;
      for (a2 = n0; a2 <= 90; a2++) { if (fv(a2, r, A, K) >= fiA) { ageFi = a2; break; } }
      document.getElementById("jfi-b").innerHTML = '<div class="kpis" style="margin-top:0">' + kp("Tu gasto actual", gA ? eur(gA) : "-", "", "media mensual real, vivienda incluida") + kp("Capital para vivir de rentas hoy", gA ? eur(fiA) : "-", "", "con tu gasto actual") + kp("Con tu gasto objetivo", eur(fiO), "", eur(ob) + " al mes") + kp("Lo alcanzas con tu gasto actual", gA ? (ageFi == null ? "después de los 90" : "a los " + ageFi + " años") : "-", ageFi != null && ageFi <= ed ? "pos" : "", "con tu aportación y rentabilidad") + "</div>";
      drawEvo(K, A, r, ed, cneed);
      // retiro
      var rm = Math.pow(1 + r, 1 / 12) - 1, bal = cap, pts = [], lab = [], yr, dur = null;
      for (yr = 0; yr <= 100 - ed; yr++) { pts.push(r0(bal)); lab.push(String(ed + yr)); var k; for (k = 0; k < 12; k++) { bal = bal * (1 + rm) - ob; if (bal <= 0 && dur == null) dur = ed + yr + (k + 1) / 12; if (bal < 0) bal = 0; } }
      document.getElementById("jret-b").innerHTML = '<div class="kpis">' + kp("Capital al retirarte", eur(cap)) + kp("Gasto mensual que retiras", eur(ob)) + kp("Dura hasta", dur == null ? "más de los 100" : "los " + Math.floor(dur) + " años", dur == null || dur >= 90 ? "pos" : "neg", dur == null ? "el capital no se agota" : "después se agota") + "</div>" +
        CH.lines(lab, [{ n: "Capital", c: AZ, v: pts, nodots: true }], { aria: "Capital durante la jubilación" }) + CH.legend([["Capital restante", AZ]]);
      // sensibilidad
      var edades = [55, 60, 65, 70].filter(function (x) { return x > n0; }), fs = [0.5, 0.75, 1, 1.25, 1.5, 2], hh = '<div class="table-wrap"><table class="heat"><thead><tr><th>Aportación mensual</th>' + edades.map(function (x) { return '<th class="num">' + x + " años</th>"; }).join("") + "</tr></thead><tbody>";
      fs.forEach(function (f) {
        var am = Math.round(A * f / 10) * 10;
        hh += "<tr><td><b>" + eur(am) + "</b>" + (f === 1 ? ' <span class="tag">actual</span>' : "") + "</td>" + edades.map(function (x) {
          var rn = fv(x, r, am, K) * q / 12, t = ob ? rn / ob : 0, col = t >= 1 ? "rgba(31,122,77,.85)" : t >= .5 ? "rgba(224,138,40,.8)" : "rgba(194,60,60,.75)";
          return '<td class="num hc' + (f === 1 && x === ed ? " cur" : "") + '" style="background:' + col + ';color:#fff" data-tip="' + at(x + " años · " + eur(am) + "/mes\nCapital: " + eur(fv(x, r, am, K)) + "\nRenta: " + eur(rn) + "/mes (" + pc(t * 100, 0) + " del objetivo)") + '" tabindex="0">' + eur(rn) + "</td>";
        }).join("") + "</tr>";
      });
      document.getElementById("jsens-b").innerHTML = hh + "</tbody></table></div>";
    }
    function drawEvo(K, A, r, ed, cneed) {
      var ages = [], i; for (i = n0; i <= ed; i++) ages.push(i);
      var f = function (rr) { return ages.map(function (a) { return r0(fv(a, rr, A, K)); }); }, base = f(r), pes = f(Math.max(0, r - 0.02)), opt = f(r + 0.02), apo = ages.map(function (a) { return r0(K + A * (a - n0) * 12); }), lab = ages.map(String);
      var b = document.getElementById("jevo-b"), h = "";
      if (view === "tabla") {
        var step = Math.max(1, Math.round(ages.length / 12)), rows = [];
        ages.forEach(function (a, j) { if (j % step === 0 || j === ages.length - 1) rows.push([a + " años", eur(apo[j]), eur(pes[j]), eur(base[j]), eur(opt[j])]); });
        h = table(["Edad", "Aportado", "Pesimista", "Base", "Optimista"], rows);
      } else {
        var ser = view === "base" ? [{ n: "Capital estimado", c: GR, v: base }, { n: "Lo aportado", c: GRIS, v: apo, dash: true, nodots: true }] : [{ n: "Optimista", c: VD, v: opt, nodots: true }, { n: "Base", c: GR, v: base, nodots: true }, { n: "Pesimista", c: CAT[1], v: pes, nodots: true }, { n: "Lo aportado", c: GRIS, v: apo, dash: true, nodots: true }];
        if (cneed) ser.push({ n: "Capital necesario", c: "#1c1c26", v: ages.map(function () { return r0(cneed); }), dash: true, nodots: true, w: 1.5 });
        h = CH.lines(lab, ser, { aria: "Evolución del capital por edad" }) + CH.legend(ser.map(function (s) { return [s.n, s.c]; }));
      }
      b.innerHTML = h;
    }
    ["jc", "jm", "jr", "jq", "jo", "je"].forEach(function (id) { document.getElementById(id).addEventListener("input", run); });
    on(document.getElementById("jevo"), function (k, v) { view = v; document.getElementById("jevo-c").innerHTML = seg("v", [["esc", "Escenarios"], ["base", "Base y aportado"], ["tabla", "Tabla"]], v); run(); });
    document.getElementById("jreset").addEventListener("click", function () { ["jc:cap", "jm:mes", "jr:rent", "jq:ret", "jo:obj", "je:edad"].forEach(function (p) { var s = p.split(":"); document.getElementById(s[0]).value = def[s[1]]; }); run(); });
    CH.tipOn(); run();
  }

  var DEF = [
      { t: "ETF", n: "Amundi Floating Rate Euro Corp", i: "LU1681041114", v: 26860.4 },
      { t: "ETF", n: "Xtrackers MSCI World Momentum", i: "IE00BL25JP72", v: 2511.94 },
      { t: "ETF", n: "Invesco QQQ Trust Series 1", i: "US46090E1038", v: 1700.95 },
      { t: "ETF", n: "iShares Core S&P 500", i: "IE00B5BMR087", v: 4895.76 },
      { t: "ETF", n: "iShares EUR Ultrashort Bond", i: "IE000RHYOR04", v: 15011.93 },
      { t: "Fondos", n: "Amundi MSCI EMU ESG", i: "LU0389811372", v: 50 },
      { t: "Fondos", n: "Fidelity MSCI World Index", i: "IE00BYX5NX33", v: 50 },
      { t: "Fondos", n: "Fidelity S&P 500 Index (EUR)", i: "IE00BYX5MX67", v: 600 },
      { t: "Fondos", n: "Fidelity S&P 500 Index (EUR cubierto)", i: "IE00BYX5N110", v: 606.9 },
      { t: "Fondos", n: "Vanguard Emerging Markets Stock Index", i: "IE0031786142", v: 550 },
      { t: "Fondos", n: "Vanguard Global Stock Index (orden pendiente)", i: "IE00B03HCZ61", v: 550 },
      { t: "Otros fondos", n: "Buy & Hold Luxembourg 2 (monetario)", i: "LU2842969151", v: 5000 },
      { t: "Otros fondos", n: "Fidelity S&P 500 Index (EUR)", i: "IE00BYX5MX67", v: 200 },
      { t: "Otros fondos", n: "Renta 4 Renta Fija, FI Clase R", i: "ES0176954008", v: 16121.3 },
      { t: "Capital riesgo", n: "Cardumen Opportunity Fund I, FCRE", i: "ES0116166002", v: 19600 },
      { t: "Capital riesgo", n: "Cardumen DeepTech Fund II, FCRE", i: "ES0116164007", v: 13000 },
      { t: "Efectivo", n: "Saldo en EUR", i: "", v: 10709.65 }
    ];
  var PLAN = [
      { n: "Fondo de emergencia", d: "Ahorro", v: 300, f: "Mensual" },
      { n: "Renta fija a 6 meses (fondo monetario)", d: "Renta fija", v: 1000, f: "Mensual" },
      { n: "Amundi MSCI EMU ESG Selection", d: "Renta variable", v: 50, f: "Semanal" },
      { n: "Fidelity MSCI World Index", d: "Renta variable", v: 125, f: "Semanal" },
      { n: "Fidelity S&P 500 Index", d: "Renta variable", v: 75, f: "Semanal" },
      { n: "Vanguard Emerging Markets Stock Index", d: "Renta variable", v: 50, f: "Mensual" }
    ];
  function mens(x) { return x.f === "Semanal" ? x.v * 52 / 12 : x.v; }
  /* ------------------------------------------------------------------ MI CARTERA */
  function cartera(host) {
    var hasP = !!(S && S.hasP), M = S ? S.M : null, names = hasP ? Object.keys(M.ahorro) : [], emK = names[0], caK = names[names.length - 1];

    var pos = store("plan_cart2", DEF), view = "mes", TIPOS = ["ETF", "Fondos", "Otros fondos", "Capital riesgo", "Efectivo", "Otros"];
    var cart = hasP ? sum(M.ahorro[caK].slice(0, S.ult)) : 0, emer = hasP ? sum(M.ahorro[emK].slice(0, S.ult)) : 0, efv = D.piso ? D.piso.efectivo : 0;
    host.innerHTML = head("Inversión", "Mi cartera", "Tu cartera real a 1 de diciembre de 2026 a precio de coste (sin plusvalías ni minusvalías), cómo se reparte y lo que has aportado este año.") +
      '<div class="kpis" id="ck"></div>' + card("cdon", "Dónde está tu patrimonio", seg("v", [["don", "Circular"], ["tabla", "Tabla"]], "don"), "Reparto de tu cartera por tipo de producto, a precio de coste.") +
      (hasP ? card("caps", "Aportaciones del año", seg("v", [["mes", "Por mes"], ["acu", "Acumulado"], ["tabla", "Tabla"]], "mes"), "Cartera a largo plazo y fondo de emergencia. Junio incluye una aportación extra. Octubre está incompleto.") : "") +
      card("cplan", "Plan de aportaciones", "", "Las aportaciones semanales se pasan a mes multiplicando por 52 y dividiendo entre 12. Ordenes periódicas con cargo a cuenta desde el 07/12/2026.") +
      '<div class="card" id="cpos"><div class="chead"><h2>Posiciones</h2><div class="ctl"><button class="btn ghost" id="cadd" type="button">Añadir posición</button></div></div><div id="cl"></div></div>' +
      '<p class="foot">Las posiciones se muestran a precio de coste (valor menos plusvalía, sin contar ganancias). Cardumen son los importes que has indicado. Los cambios que hagas aquí se guardan solo en este navegador.</p>';

    (function () {
      var tm = sum(PLAN.map(mens)), rv = sum(PLAN.filter(function (x) { return x.d === "Renta variable"; }).map(mens)), rf = 1000, em = 300;
      document.getElementById("cplan-b").innerHTML = '<div class="kpis" style="margin-top:0">' + kp("Total al mes", eur(tm), "", eur(tm * 12) + " al año") + kp("Renta variable", eur(rv), "", pc(rv / tm * 100, 0) + " del total") + kp("Renta fija a 6 meses", eur(rf), "", pc(rf / tm * 100, 0) + " del total") + kp("Fondo de emergencia", eur(em), "", pc(em / tm * 100, 0) + " del total") + "</div>" +
        table(["Destino", "Tipo", "Importe", "Frecuencia", "Equivale al mes"], PLAN.map(function (x) { return [esc(x.n), x.d, eur(x.v), x.f, eur(mens(x))]; }), "<tfoot><tr><th colspan=\"4\">Total</th><th class=\"num\">" + eur(tm) + "</th></tr></tfoot>") +
        CH.donut([{ n: "Renta variable", v: rv, c: CAT[0] }, { n: "Renta fija a 6 meses", v: rf, c: CAT[2] }, { n: "Fondo de emergencia", v: em, c: CAT[1] }], "Al mes");
    })();
    var vd = "don", va = "mes";
    function tot() { return sum(pos.map(function (x) { return +x.v || 0; })); }
    function draw() {
      var t = tot();
      function tsum(k) { return sum(pos.filter(function (x) { return x.t === k; }).map(function (x) { return +x.v || 0; })); }
      var inv = t - tsum("Efectivo");
      document.getElementById("ck").innerHTML = kp("Total cartera", eur(t), "", pos.length + " posiciones, a coste") + kp("Invertido", eur(inv), "", "sin efectivo") + kp("Capital riesgo", eur(tsum("Capital riesgo")), "", "Cardumen") + kp("Efectivo", eur(tsum("Efectivo")), "", "saldo en EUR");
      var items = TIPOS.map(function (k, i) { return { n: k, v: tsum(k), c: CAT[i % 8] }; }).filter(function (i) { return i.v > 0; }), tt = sum(items.map(function (i) { return i.v; }));
      document.getElementById("cdon-b").innerHTML = vd === "tabla" ? table(["Tipo", "Importe", "Peso"], items.map(function (i) { return [i.n, eur(i.v), pc(i.v / tt * 100)]; }), "<tfoot><tr><th>Total</th><th class=\"num\">" + eur(tt) + '</th><th class="num">100%</th></tr></tfoot>') : (tt ? CH.donut(items, "Cartera a coste") : '<p class="muted">Sin datos.</p>');
      if (hasP) {
        var n = S.ult, lab = M.meses.slice(0, n), a = M.ahorro[caK].slice(0, n), b = M.ahorro[emK].slice(0, n), el = document.getElementById("caps-b");
        if (va === "tabla") el.innerHTML = table(["Mes", "Cartera", "Emergencia", "Total"], lab.map(function (m, i) { return [M.nombres[i], eur(a[i]), eur(b[i]), eur(a[i] + b[i])]; }));
        else if (va === "acu") { var x = 0, y = 0, ac = a.map(function (v) { x += v; return Math.round(x); }), ae = b.map(function (v) { y += v; return Math.round(y); }); el.innerHTML = CH.lines(lab, [{ n: "Cartera", c: CAT[2], v: ac }, { n: "Fondo de emergencia", c: CAT[0], v: ae }], { names: M.nombres, aria: "Aportaciones acumuladas" }) + CH.legend([["Cartera", CAT[2]], ["Fondo de emergencia", CAT[0]]]); }
        else el.innerHTML = CH.vbar(lab, [{ n: "Cartera a largo plazo", c: CAT[2], v: a }, { n: "Fondo de emergencia", c: CAT[0], v: b }], { stack: true, aria: "Aportaciones por mes" }) + CH.legend([["Cartera a largo plazo", CAT[2]], ["Fondo de emergencia", CAT[0]]]);
      }
      var mx = Math.max.apply(null, pos.map(function (x) { return +x.v || 0; }).concat([1]));
      document.getElementById("cl").innerHTML = pos.length ? pos.map(function (x, i) { var v = +x.v || 0; return '<div class="rowx" style="margin:6px 0"><select data-t="' + i + '" aria-label="Tipo" style="max-width:130px">' + TIPOS.map(function (k) { return "<option" + (k === x.t ? " selected" : "") + ">" + k + "</option>"; }).join("") + '</select><input data-n="' + i + '" value="' + esc(x.n) + '" placeholder="Nombre" aria-label="Nombre"><input data-i="' + i + '" value="' + esc(x.i) + '" placeholder="ISIN" aria-label="ISIN" style="max-width:150px"><input data-v="' + i + '" inputmode="decimal" value="' + esc(x.v) + '" aria-label="Valor en euros" style="max-width:130px"><button class="btn ghost" data-d="' + i + '" type="button" aria-label="Quitar">×</button></div>'; }).join("") +
        '<div style="margin-top:12px">' + pos.map(function (x, i) { var v = +x.v || 0; return '<div class="hb" data-tip="' + at((x.n || "Sin nombre") + ": " + eur(v) + (t ? " (" + pc(v / t * 100) + ")" : "")) + '" tabindex="0"><span>' + esc(x.n || "Sin nombre") + '</span><div class="t"><span style="width:' + (v / mx * 100).toFixed(1) + "%;background:" + CAT[i % 8] + '"></span></div><em>' + (t ? pc(v / t * 100) : "-") + "</em></div>"; }).join("") + "</div>" : '<p class="muted" style="margin:0">Todavía no hay posiciones. Añade fondos, acciones o depósitos para ver su reparto.</p>';
    }
    var box = document.getElementById("cl");
    box.addEventListener("change", function (e) { var t = e.target, g = function (q) { return t.getAttribute(q); }; if (t.hasAttribute("data-t")) pos[g("data-t")].t = t.value; if (t.hasAttribute("data-n")) pos[g("data-n")].n = t.value; if (t.hasAttribute("data-i")) pos[g("data-i")].i = t.value.toUpperCase().trim(); if (t.hasAttribute("data-v")) pos[g("data-v")].v = parseFloat(String(t.value).replace(",", ".")) || 0; save("plan_cart2", pos); draw(); });
    box.addEventListener("click", function (e) { var d = e.target.getAttribute && e.target.getAttribute("data-d"); if (d != null) { pos.splice(d, 1); save("plan_cart2", pos); draw(); } });
    document.getElementById("cadd").addEventListener("click", function () { pos.push({ t: "Otros", n: "", i: "", v: 0 }); save("plan_cart2", pos); draw(); });
    on(document.getElementById("cdon"), function (k, v) { vd = v; document.getElementById("cdon-c").innerHTML = seg("v", [["don", "Circular"], ["tabla", "Tabla"]], v); draw(); });
    if (hasP) on(document.getElementById("caps"), function (k, v) { va = v; document.getElementById("caps-c").innerHTML = seg("v", [["mes", "Por mes"], ["acu", "Acumulado"], ["tabla", "Tabla"]], v); draw(); });
    CH.tipOn(); draw();
  }

  /* ------------------------------------------------------------------ SIMULADOR DE HIPOTECA */
  function hipoteca(host) {
    var Pz = D.piso, ingr = S && S.hasP ? sum(S.ing.slice(0, S.cer)) / S.cer : 7340;
    var P = store("plan_hip2", { imp: Pz.hipoteca, anos: 25, tipo: 3, extra: 0 }), view = "deuda", hip = {};
    host.innerHTML = head("Compra", "Simulador de hipoteca", "Torres Dúo Bulevar, Burgos. " + esc(Pz.regimen) + ". Cuota, intereses y cuánto ahorras si amortizas por adelantado cada mes.") +
      '<div class="card"><div class="chead"><h2>Condiciones</h2></div><div class="form">' + field("hi", "Importe (€)", P.imp) + field("ha", "Plazo (años)", P.anos) + field("ht", "Tipo de interés anual (%)", P.tipo) + field("hx", "Amortización extra al mes (€)", P.extra, "Reduce el plazo, la cuota no cambia") + "</div>" +
      '<p class="muted small cn" style="margin:6px 0 0">La amortización extra se aplica cada mes a capital y acorta el plazo manteniendo la cuota.</p></div>' +
      '<div class="kpis" id="hk"></div>' + card("hdeb", "Evolución de la deuda", seg("v", [["deuda", "Deuda pendiente"], ["split", "Capital e intereses"], ["tabla", "Tabla por año"]], "deuda"), "Eje horizontal: años desde la firma. Con amortización extra, la línea gris punteada es la deuda sin ella.") +
      card("hsens", "Cuota según tipo y plazo", "", "Importe " + eur(P.imp) + ". La celda marcada es tu simulación.") +
      '<p class="foot">Cuota con sistema francés (cuota constante). No incluye comisiones, seguros vinculados ni cambios de tipo. Orientativo.</p>';
    function cuota(M, n, r) { return n > 0 ? (r ? M * r / (1 - Math.pow(1 + r, -n)) : M / n) : 0; }
    function sim(M, n, r, ex) {
      var cu = cuota(M, n, r), bal = M, rows = [], mes = 0, intT = 0, y = 0, yi = 0, yc = 0;
      rows.push({ y: 0, bal: M, i: 0, c: 0 });
      while (bal > 0.005 && mes < n + 1) {
        var it = bal * r, cap = Math.min(bal, cu - it + ex); bal -= cap; intT += it; yi += it; yc += cap; mes++;
        if (mes % 12 === 0 || bal <= 0.005) { y++; rows.push({ y: y, bal: Math.max(0, bal), i: yi, c: yc }); yi = 0; yc = 0; }
      }
      return { cu: cu, meses: mes, int: intT, rows: rows };
    }
    function run() {
      var M = num("hi"), a = num("ha"), t = num("ht"), ex = num("hx"), n = Math.round(a * 12), r = t / 1200;
      P = { imp: M, anos: a, tipo: t, extra: ex }; save("plan_hip2", P);
      var A = sim(M, n, r, 0), B = ex > 0 ? sim(M, n, r, ex) : A;
      hip = { A: A, B: B };
      document.getElementById("hk").innerHTML = kp("Cuota mensual", eur(A.cu), "", pc(A.cu / ingr * 100, 0) + " de tus ingresos medios") + kp("Cada uno al 50%", eur(A.cu / 2)) + kp("Intereses totales", eur(B.int), "", ex > 0 ? "ahorras " + eur(A.int - B.int) : "sobre " + eur(M) + " prestados") + kp(ex > 0 ? "Plazo con amortización" : "Total a devolver", ex > 0 ? (Math.floor(B.meses / 12) + " años y " + (B.meses % 12) + " meses") : eur(A.cu * n), ex > 0 ? "pos" : "", ex > 0 ? "antes: " + a + " años (" + Math.round((n - B.meses) / 12 * 10) / 10 + " menos)" : "");
      var el = document.getElementById("hdeb-b"), rows = B.rows;
      if (view === "tabla") el.innerHTML = table(["Año", "Intereses", "Capital amortizado", "Deuda pendiente"], rows.slice(1).map(function (x) { return ["Año " + x.y, eur(x.i), eur(x.c), eur(x.bal)]; }));
      else if (view === "split") el.innerHTML = CH.vbar(rows.slice(1).map(function (x) { return String(x.y); }), [{ n: "Capital", c: CAT[2], v: rows.slice(1).map(function (x) { return Math.round(x.c); }) }, { n: "Intereses", c: CAT[1], v: rows.slice(1).map(function (x) { return Math.round(x.i); }) }], { stack: true, aria: "Capital e intereses por año" }) + CH.legend([["Capital", CAT[2]], ["Intereses", CAT[1]]]);
      else {
        var ys = []; for (var k = 0; k <= Math.ceil(n / 12); k++) ys.push(k);
        var f = function (R) { return ys.map(function (y) { var x = R.rows[y]; return x ? Math.round(x.bal) : 0; }); };
        var ser = [{ n: ex > 0 ? "Con amortización extra" : "Deuda pendiente", c: CAT[2], v: f(B), nodots: ys.length > 14 }]; if (ex > 0) ser.push({ n: "Sin amortización extra", c: GRIS, v: f(A), dash: true, nodots: true });
        el.innerHTML = CH.lines(ys.map(function (y) { return "Año " + y; }), ser, { aria: "Deuda pendiente por año" }) + CH.legend(ser.map(function (s) { return [s.n, s.c]; }));
      }
      var tipos = [t - 1, t - 0.5, t, t + 0.5, t + 1, t + 2].filter(function (x) { return x >= 0; }), plazos = [15, 20, 25, 30].concat([a]).filter(function (x, i, z) { return z.indexOf(x) === i; }).sort(function (x, y) { return x - y; });
      document.getElementById("hsens-b").innerHTML = '<div class="table-wrap"><table class="heat"><thead><tr><th>Tipo \\ Plazo</th>' + plazos.map(function (p) { return '<th class="num">' + p + " años</th>"; }).join("") + "</tr></thead><tbody>" + tipos.map(function (tp) {
        return "<tr><td><b>" + String(Math.round(tp * 100) / 100).replace(".", ",") + " %</b></td>" + plazos.map(function (p) {
          var cu = cuota(M, p * 12, tp / 1200), cur = Math.abs(tp - t) < 1e-9 && p === a, share = cu / ingr, col = share <= 0.12 ? "rgba(31,122,77,.85)" : share <= 0.2 ? "rgba(224,138,40,.8)" : "rgba(194,60,60,.75)";
          return '<td class="num hc' + (cur ? " cur" : "") + '" style="background:' + col + ';color:#fff" data-tip="' + at(String(tp).replace(".", ",") + " % a " + p + " años\nCuota: " + eur(cu) + "\nIntereses: " + eur(cu * p * 12 - M) + "\n" + pc(share * 100, 0) + " de tus ingresos") + '" tabindex="0">' + eur(cu) + "</td>";
        }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>";
      document.querySelector("#hsens .cn").textContent = "Importe " + eur(M) + ". Verde: la cuota es menos del 12 % de tus ingresos medios (" + eur(ingr) + "). Naranja: entre 12 y 20 %. Rojo: más del 20 %.";
    }
    ["hi", "ha", "ht", "hx"].forEach(function (id) { document.getElementById(id).addEventListener("input", run); });
    on(document.getElementById("hdeb"), function (k, v) { view = v; document.getElementById("hdeb-c").innerHTML = seg("v", [["deuda", "Deuda pendiente"], ["split", "Capital e intereses"], ["tabla", "Tabla por año"]], v); run(); });
    CH.tipOn(); run();
  }

  /* ------------------------------------------------------------------ índice de la página */
  function toc(root) {
    var old = root.querySelector(".toc"); if (old) old.remove();
    var cards = root.querySelectorAll(".card > .chead > h2, .card > h2, h2.sec"), items = [], first = null;
    Array.prototype.forEach.call(cards, function (h, i) {
      var tgt = h.classList.contains("sec") ? h : h.closest(".card"); if (!tgt) return; if (!first) first = tgt;
      tgt.id = tgt.id || "s" + i; tgt.style.scrollMarginTop = "130px"; items.push([tgt.id, h.textContent]);
    });
    if (items.length < 4 || !first) return;
    var nav = document.createElement("nav"); nav.className = "toc"; nav.setAttribute("aria-label", "En esta página");
    nav.innerHTML = "<span>En esta página</span>" + items.map(function (x) { return '<a href="#" data-t="' + x[0] + '">' + esc(x[1]) + "</a>"; }).join("");
    nav.addEventListener("click", function (e) { var a = e.target.closest("a"); if (!a) return; e.preventDefault(); var el = document.getElementById(a.getAttribute("data-t")); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); });
    first.parentNode.insertBefore(nav, first);
  }


  /* ------------------------------------------------------------------ PROYECCIÓN DEL PLAN */
  var RFISIN = { LU1681041114: 1, IE000RHYOR04: 1, ES0176954008: 1, LU2842969151: 1 };
  var BUCK = [
    { k: "rv", n: "Renta variable", c: CAT[0], rent: 6, ap: function () { return sum(PLAN.filter(function (x) { return x.d === "Renta variable"; }).map(mens)); } },
    { k: "rf", n: "Renta fija a corto plazo", c: CAT[2], rent: 2.5, ap: function () { return 1000; } },
    { k: "em", n: "Efectivo y fondo de emergencia", c: CAT[1], rent: 1.5, ap: function () { return 300; } },
    { k: "cr", n: "Capital riesgo (Cardumen)", c: CAT[3], rent: 0, ap: function () { return 0; } }
  ];
  function planProy(host) {
    var pos = store("plan_cart2", DEF), ini = { rv: 0, rf: 0, em: 0, cr: 0 };
    pos.forEach(function (x) { var v = +x.v || 0; if (x.t === "Efectivo") ini.em += v; else if (x.t === "Capital riesgo") ini.cr += v; else if (RFISIN[x.i]) ini.rf += v; else ini.rv += v; });
    var P = store("plan_pproy", { anos: 5, rv: 6, rf: 2.5, em: 1.5, cr: 0, view: "ano" });
    host.innerHTML = head("Inversión", "Proyección del plan de aportaciones", "Cómo crece tu cartera actual si sigues aportando cada mes lo que tienes programado: renta variable, renta fija a 6 meses y fondo de emergencia. Rentabilidades supuestas y editables, en euros de hoy.") +
      '<div class="card"><div class="chead"><h2>Supuestos</h2><button class="btn ghost" id="ppr" type="button">Valores por defecto</button></div><div class="form">' +
      field("pp-a", "Horizonte (años)", P.anos) + field("pp-rv", "Rentabilidad renta variable (% anual)", P.rv) + field("pp-rf", "Rentabilidad renta fija (% anual)", P.rf) + field("pp-em", "Rentabilidad efectivo (% anual)", P.em) + field("pp-cr", "Rentabilidad Cardumen (% anual)", P.cr) + "</div>" +
      '<p class="muted small cn" style="margin:8px 0 0">Punto de partida: tus posiciones de Mi cartera a coste. Aportación mensual: ' + eur(sum(BUCK.map(function (b) { return b.ap(); }))) + " (renta variable " + eur(BUCK[0].ap()) + ", renta fija 1.000 €, emergencia 300 €). Cardumen no recibe aportaciones nuevas y se deja a su coste salvo que indiques rentabilidad. El capital pendiente de desembolsar no se incluye.</p></div>" +
      '<div class="kpis" id="ppk"></div>' + card("ppc", "Evolución de la cartera", seg("v", [["ano", "Por destino"], ["tot", "Total y aportado"], ["tabla", "Tabla"]], P.view)) + card("ppe", "Tres escenarios", "", "Pesimista y optimista restan y suman 3 puntos a la rentabilidad de la renta variable y 1 punto a la de renta fija.") + card("pph", "Cuándo llegas a cada cifra", "", "") +
      '<p class="foot">Proyección con rentabilidades constantes, aportaciones a final de mes y sin impuestos ni comisiones. Los mercados no se comportan así: usa las cifras como orden de magnitud. No es asesoramiento personalizado.</p>';
    function sim(a, d) {
      var out = [], bal = { rv: ini.rv, rf: ini.rf, em: ini.em, cr: ini.cr }, aportado = 0, m, r = {};
      BUCK.forEach(function (b) { var rr = P[b.k] + (b.k === "rv" ? d * 3 : b.k === "rf" ? d : 0); r[b.k] = Math.pow(1 + rr / 100, 1 / 12) - 1; });
      out.push({ m: 0, bal: { rv: bal.rv, rf: bal.rf, em: bal.em, cr: bal.cr }, ap: 0 });
      for (m = 1; m <= a * 12; m++) {
        BUCK.forEach(function (b) { bal[b.k] = bal[b.k] * (1 + r[b.k]) + b.ap(); });
        aportado += sum(BUCK.map(function (b) { return b.ap(); }));
        out.push({ m: m, bal: { rv: bal.rv, rf: bal.rf, em: bal.em, cr: bal.cr }, ap: aportado });
      }
      return out;
    }
    function tot(s) { return s.bal.rv + s.bal.rf + s.bal.em + s.bal.cr; }
    function run() {
      P.anos = Math.max(1, Math.min(30, Math.round(num("pp-a")) || 5)); P.rv = num("pp-rv"); P.rf = num("pp-rf"); P.em = num("pp-em"); P.cr = num("pp-cr"); save("plan_pproy", P);
      var S0 = sim(P.anos, 0), end = S0[S0.length - 1], t0 = tot(S0[0]), tf = tot(end), gen = tf - t0 - end.ap;
      document.getElementById("ppk").innerHTML = kp("Hoy", eur(t0), "", "cartera a coste") + kp("En " + P.anos + (P.anos === 1 ? " año" : " años"), eur(tf), "pos", "valor estimado") + kp("Aportarás", eur(end.ap), "", eur(sum(BUCK.map(function (b) { return b.ap(); }))) + " al mes") + kp("Rentabilidad generada", eur(gen), gen >= 0 ? "pos" : "neg", pc(end.ap ? gen / end.ap * 100 : 0, 0) + " sobre lo aportado");
      var yrs = [], k; for (k = 0; k <= P.anos; k++) yrs.push(S0[k * 12]);
      var lab = yrs.map(function (y, i) { return i === 0 ? "Hoy" : "Año " + i; }), el = document.getElementById("ppc-b");
      if (P.view === "tabla") el.innerHTML = table(["Momento"].concat(BUCK.map(function (b) { return b.n; })).concat(["Total", "Aportado"]), yrs.map(function (y, i) { return [lab[i]].concat(BUCK.map(function (b) { return eur(y.bal[b.k]); })).concat(["<b>" + eur(tot(y)) + "</b>", eur(y.ap)]); }));
      else if (P.view === "tot") el.innerHTML = CH.lines(lab, [{ n: "Valor de la cartera", c: AZ, v: yrs.map(function (y) { return r0(tot(y)); }) }, { n: "Capital aportado (con el inicial)", c: GRIS, v: yrs.map(function (y) { return r0(t0 + y.ap); }), dash: true }], { aria: "Valor de la cartera y capital aportado" }) + CH.legend([["Valor de la cartera", AZ], ["Capital aportado (con el inicial)", GRIS]]);
      else el.innerHTML = CH.vbar(lab, BUCK.map(function (b) { return { n: b.n, c: b.c, v: yrs.map(function (y) { return r0(y.bal[b.k]); }) }; }), { stack: true, aria: "Cartera por destino" }) + CH.legend(BUCK.map(function (b) { return [b.n, b.c]; }));
      var pts = [1, 3, 5, 10].filter(function (a) { return a <= Math.max(P.anos, 5); });
      document.getElementById("ppe-b").innerHTML = table(["Plazo", "Pesimista", "Base", "Optimista"], pts.map(function (a) { return ["En " + a + (a === 1 ? " año" : " años")].concat([-1, 0, 1].map(function (d) { var s = sim(a, d); return eur(tot(s[s.length - 1])); })); }));
      var metas = [150000, 200000, 250000, 300000], rows = metas.map(function (m) { var hit = null, i; for (i = 0; i < S0.length; i++) { if (tot(S0[i]) >= m) { hit = S0[i].m; break; } } return hit; });
      var sx = sim(30, 0), rr = metas.map(function (m) { var i; for (i = 0; i < sx.length; i++) if (tot(sx[i]) >= m) return sx[i].m; return null; }), hoy = new Date();
      var MS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
      document.getElementById("pph-b").innerHTML = table(["Cifra", "Llegas en", "Fecha"], metas.map(function (m, i) { var n = rr[i]; if (n == null) return [eur(m), "más de 30 años", "-"]; var d = new Date(hoy.getFullYear(), hoy.getMonth() + n, 1), y = Math.floor(n / 12), mm = n % 12; return [eur(m), (y ? y + (y === 1 ? " año" : " años") : "") + (y && mm ? " y " : "") + (mm ? mm + (mm === 1 ? " mes" : " meses") : ""), MS[d.getMonth()] + " " + d.getFullYear()]; }));
    }
    ["pp-a", "pp-rv", "pp-rf", "pp-em", "pp-cr"].forEach(function (id) { document.getElementById(id).addEventListener("input", run); });
    document.getElementById("ppr").addEventListener("click", function () { var d = { anos: 5, rv: 6, rf: 2.5, em: 1.5, cr: 0 }; document.getElementById("pp-a").value = d.anos; document.getElementById("pp-rv").value = d.rv; document.getElementById("pp-rf").value = d.rf; document.getElementById("pp-em").value = d.em; document.getElementById("pp-cr").value = d.cr; run(); });
    on(document.getElementById("ppc"), function (k, v) { P.view = v; document.getElementById("ppc-c").innerHTML = seg("v", [["ano", "Por destino"], ["tot", "Total y aportado"], ["tabla", "Tabla"]], v); run(); });
    CH.tipOn(); run();
  }
  return { jubilacion: jubilacion, cartera: cartera, plan: planProy, hipoteca: hipoteca, toc: toc };
};
