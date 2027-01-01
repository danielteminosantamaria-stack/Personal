/* Total del año, proyección de gastos 2027 y escenarios de hipoteca.
   Todo se calcula en el navegador con los datos de la hoja (window.PLAN_MES). Los supuestos se guardan solo en este navegador. */
window.PlanProyeccion = function (U) {
  "use strict";
  var esc = U.esc, eur = U.eur, pc = U.pc, sum = U.sum, store = U.store, save = U.save, CH = U.charts;
  var CAT = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647", "#7a7f8c"];
  var C_ING = "#2a5ca8", C_POS = "#1f7a4d", C_NEG = "#c2570f", C_VIV = "#6a4ce2", C_ALQ = "#a98af0";
  var MN = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
  var FIJOS = ["Garage", "Suscripciones", "Gimnasio", "Yoga", "Seguros", "Internet", "Luz", "Gas", "Agua", "Basuras y tasa municipal", "Impuesto de circulación", "ITV", "Tenis", "Suscripciones educativas", "Cuotas"];
  var MENS = "Mensualidades vivienda", ALQ = "Alquiler";

  function AN(f) { var a = document.getElementById("app"); return Math.max(340, Math.round(((a ? a.clientWidth : 1200) - 64) * f - 56)); }
  function at(s) { return esc(s).replace(/\n/g, "&#10;"); }
  function r0(v) { return Math.round(v); }
  function num(id) { var e = document.getElementById(id); return e ? (parseFloat(String(e.value).replace(",", ".")) || 0) : 0; }
  function card(title, body, note, ctl) { return '<div class="card"><div class="chead"><h2>' + title + '</h2><div class="ctl">' + (ctl || "") + "</div></div>" + body + (note ? '<p class="muted small cn">' + note + "</p>" : "") + "</div>"; }
  function seg(key, opts, cur) { return '<div class="seg" role="group">' + opts.map(function (o) { return '<button type="button" data-k="' + key + '" data-v="' + o[0] + '" aria-pressed="' + (String(o[0]) === String(cur)) + '" class="' + (String(o[0]) === String(cur) ? "on" : "") + '">' + o[1] + "</button>"; }).join("") + "</div>"; }
  function kp(l, v, cls, sub) { return CH.kp(l, v, cls, sub); }
  function hbRow(l, v, mx, col, right, tip) { return '<div class="hb" data-tip="' + at(tip || l) + '" tabindex="0"><span>' + esc(l) + '</span><div class="t"><span style="width:' + Math.max(1, Math.min(100, mx ? Math.abs(v) / mx * 100 : 0)).toFixed(1) + "%;background:" + col + '"></span></div><em>' + right + "</em></div>"; }
  /* tipo mensual equivalente a la TAE */
  function rTAE(t) { return Math.pow(1 + t / 100, 1 / 12) - 1; }
  function qH(c, t, a) { if (c <= 0) return 0; if (t === 0) return c / (a * 12); var r = rTAE(t), n = a * 12; return c * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1); }
  function field(id, label, val, hint) { return '<div><label for="' + id + '">' + label + '</label><input id="' + id + '" inputmode="decimal" value="' + esc(val) + '"' + (hint ? ' title="' + esc(hint) + '"' : "") + "></div>"; }
  function selMes(id, label, val, desde, n) {
    var o = "", i; for (i = 0; i < n; i++) { var a = 2027 + Math.floor((desde + i) / 12), m = (desde + i) % 12; o += '<option value="' + i + '"' + (i === val ? " selected" : "") + ">" + MN[m] + " " + a + "</option>"; }
    return '<div><label for="' + id + '">' + label + '</label><select id="' + id + '">' + o + "</select></div>";
  }

  /* ------------------------------------------------------------------ datos base 2026 */
  function base(S) {
    var n = S.ult, M = S.M, out = { n: n }, gi;
    out.ing = sum(S.ing.slice(0, n)); out.gas = sum(S.gas.slice(0, n));
    out.si = []; for (var m = 0; m < 12; m++) out.si[m] = sum(Object.keys(M.ahorro).map(function (k) { return M.ahorro[k][m]; }));
    out.siT = sum(out.si.slice(0, n)); out.left = out.ing - out.gas - out.siT;
    function pv(name) { var p = S.partidas.filter(function (x) { return x.n === name; })[0]; return p ? p.v : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; }
    out.mens = pv(MENS); out.alq = pv(ALQ);
    out.g = S.grupos.map(function (g, i) {
      var v = []; for (var q = 0; q < 12; q++) { v[q] = S.gt[i][q]; if (g === "Vivienda y hogar") v[q] -= out.mens[q] + out.alq[q]; }
      return { n: g === "Vivienda y hogar" ? "Suministros y hogar" : g, orig: g, gi: i, v: v, t: sum(v.slice(0, n)) };
    });
    return out;
  }

  /* ------------------------------------------------------------------ TOTAL DEL AÑO */
  function total(host, S) {
    var B = base(S), n = B.n, M = S.M, h = "";
    var viv = sum(B.mens.slice(0, n)) + sum(B.alq.slice(0, n)), resto = B.gas - viv, ah = B.siT, left = B.left;
    var tasa = B.ing ? ah / B.ing * 100 : 0, nDef = 0, m;
    for (m = 0; m < n; m++) if (S.ing[m] - S.gas[m] - B.si[m] < 0) nDef++;
    h += "<h1>Total de " + ((S.M && S.M.anio) || 2026) + "</h1><p class=\"sub\">" + n + " meses de la hoja. Todo el año en un vistazo: de dónde viene el dinero, a dónde va y qué va bien o mal.</p>";
    h += '<div class="kpis">' + kp("Ingresos del año", eur(B.ing), "", eur(B.ing / n) + " al mes") + kp("Gastos del año", eur(B.gas), "", eur(B.gas / n) + " al mes") +
      kp("Ahorro e inversión", eur(ah), "pos", pc(tasa) + " de lo que entra") + kp("Lo que sobra o falta", eur(left), left >= 0 ? "pos" : "neg", left >= 0 ? "después de gastar y ahorrar" : "salió de otra fuente (caja o fondo)") + "</div>";

    // 1. por cada 100 euros
    var segs = [{ n: "Vivienda (piso y alquiler)", v: viv, c: C_VIV }];
    B.g.forEach(function (g) { if (g.t > 0) segs.push({ n: g.n, v: g.t, c: CAT[g.gi % 8] }); });
    segs.push({ n: "Ahorro e inversión", v: ah, c: C_POS });
    var den = Math.max(B.ing, B.gas + ah), mark = B.ing / den * 100;
    var bar = '<div class="ybar">' + segs.map(function (s) { return '<span style="width:' + (s.v / den * 100).toFixed(2) + "%;background:" + s.c + '" data-tip="' + at(s.n + ": " + eur(s.v) + " (" + pc(s.v / B.ing * 100) + " de los ingresos)") + '" tabindex="0"></span>'; }).join("") + (den > B.ing ? '<i class="ymark" style="left:' + mark.toFixed(2) + '%"><u>Ingresos</u></i>' : "") + "</div>";
    var lst = segs.map(function (s) { return hbRow(s.n, s.v, B.ing, s.c, pc(s.v / B.ing * 100), s.n + ": " + eur(s.v)); }).join("");
    h += card("A dónde va cada euro que entra (% de los ingresos)", bar + lst + '<p class="muted small cn">' + (den > B.ing ? "La barra pasa de los ingresos: gastas y ahorras " + eur(den - B.ing) + " más de lo que entra (" + (-left < 0 ? "" : "descuadre ") + eur(-left) + ")." : "Te quedan " + eur(left) + " sin asignar.") + "</p>", "");

    // 2. cascada del año
    var S2 = { ing: [B.ing], ah: [B.ing - B.gas], grupos: S.grupos, gt: S.grupos.map(function (g, i) { return [sum(S.gt[i].slice(0, n))]; }) };
    h += card("De los ingresos a lo que queda, en el año", CH.waterfall ? CH.waterfall(S2, 0) : "", "Cada barra baja desde los ingresos lo que gastas en ese grupo. El último valor es ingresos menos gastos, antes de contar lo que mandas a inversión.");

    // 3. bien y mal frente a presupuesto
    var rows = (S.pp || []).map(function (p) { var r = sum(p.v.slice(0, n)), b = sum(p.b.slice(0, n)); return { n: p.n, r: r, b: b, d: r - b }; }).filter(function (x) { return x.r + x.b > 0; });
    var over = rows.filter(function (x) { return x.d > 25; }).sort(function (a, b) { return b.d - a.d; }), under = rows.filter(function (x) { return x.d < -25; }).sort(function (a, b) { return a.d - b.d; });
    var mxd = Math.max.apply(null, over.concat(under).map(function (x) { return Math.abs(x.d); }).concat([1]));
    function dlist(a, col, sg) { return a.map(function (x) { return hbRow(x.n, x.d, mxd, col, sg + eur(Math.abs(x.d)), x.n + "\nReal: " + eur(x.r) + "\nPresupuesto: " + eur(x.b)); }).join(""); }
    var sOver = sum(rows.filter(function (x) { return x.d > 0; }).map(function (x) { return x.d; })), sUnder = sum(rows.filter(function (x) { return x.d < 0; }).map(function (x) { return -x.d; }));
    h += '<div class="grid2"><div class="card"><div class="chead"><h2>Lo que haces mal: te pasas</h2></div>' + dlist(over, C_NEG, "+") + '<p class="muted small cn">Sumando todas las partidas que se pasan: ' + eur(sOver) + " por encima del presupuesto.</p></div>" +
      '<div class="card"><div class="chead"><h2>Lo que haces bien: te quedas corto</h2></div>' + dlist(under, C_POS, "-") + '<p class="muted small cn">Sumando las partidas que se quedan por debajo: ' + eur(sUnder) + " de margen.</p></div></div>";

    // 4. fijo / variable / vivienda por mes
    var fijoM = [], varM = [], vivM = [], tM = [], ahM = [];
    for (m = 0; m < n; m++) {
      var f = 0, v = 0; S.partidas.forEach(function (p) { if (p.n === MENS || p.n === ALQ) return; if (FIJOS.indexOf(p.n) >= 0) f += p.v[m]; else v += p.v[m]; });
      fijoM.push(f); varM.push(v); vivM.push(B.mens[m] + B.alq[m]); tM.push(S.ing[m] ? B.si[m] / S.ing[m] * 100 : 0); ahM.push(S.ing[m] - S.gas[m] - B.si[m]);
    }
    var labs = M.meses.slice(0, n), fTot = sum(fijoM), vTot = sum(varM);
    h += card("Qué parte del gasto es fija y cuál depende de ti", CH.vbar(labs, [{ n: "Vivienda (piso y alquiler)", c: C_VIV, v: vivM }, { n: "Otros fijos (suministros, garaje, suscripciones, gimnasio)", c: "#7fb0e8", v: fijoM }, { n: "Variables (viajes, restaurantes, ropa, súper, salud)", c: "#f2a600", v: varM }], { stack: true, aria: "Gasto fijo y variable por mes" }) +
      CH.legend([["Vivienda", C_VIV], ["Otros fijos", "#7fb0e8"], ["Variables", "#f2a600"]]),
      "En el año: vivienda " + pc(sum(vivM) / B.gas * 100, 0) + " del gasto, otros fijos " + pc(fTot / B.gas * 100, 0) + " y variables " + pc(vTot / B.gas * 100, 0) + ". Lo variable es donde puedes recortar sin cambiar de casa: " + eur(vTot / n) + " al mes.");

    // 5. saldo mensual y ahorro acumulado
    var acu = [], run = 0; for (m = 0; m < n; m++) { run += B.si[m]; acu.push(run); }
    var libre = [], rl = 0; for (m = 0; m < n; m++) { rl += ahM[m]; libre.push(rl); }
    h += card("Cómo termina cada mes", CH.vbar(labs, [{ n: "Lo que sobra o falta", c: C_POS, cf: function (v) { return v >= 0 ? C_POS : C_NEG; }, v: ahM }], { labels: true, aria: "Saldo de cada mes" }) +
      '<p class="muted small cn">Verde: sobró dinero después de gastar y ahorrar. Naranja: faltó. ' + nDef + " de " + n + " meses terminan en negativo.</p>", "");
    h += card("Lo que has invertido frente a lo que te ha sobrado", CH.lines(labs, [{ n: "Ahorro e inversión acumulado", c: C_POS, v: acu }, { n: "Saldo libre acumulado", c: C_NEG, v: libre }], { names: M.nombres.slice(0, n), aria: "Acumulados" }) + CH.legend([["Ahorro e inversión acumulado", C_POS], ["Saldo libre acumulado", C_NEG]]),
      "Si la línea naranja baja, estás sosteniendo el ahorro con dinero de otra parte.");

    // 6. tabla completa
    var trs = ""; var gcol = {};
    B.g.forEach(function (g) {
      if (g.t <= 0) return;
      trs += '<tr class="gh"><td><i class="sw" style="background:' + CAT[g.gi % 8] + '"></i>' + esc(g.n) + '</td><td class="num">' + eur(g.t) + '</td><td class="num">' + pc(g.t / B.ing * 100) + '</td><td class="num">' + eur(g.t / n) + "</td></tr>";
      S.partidas.filter(function (p) { return p.gi === g.gi && p.n !== MENS && p.n !== ALQ; }).sort(function (a, b) { return sum(b.v) - sum(a.v); }).forEach(function (p) { var t = sum(p.v.slice(0, n)); if (t > 0) trs += "<tr><td>&nbsp;&nbsp;" + esc(p.n) + '</td><td class="num">' + eur(t) + '</td><td class="num">' + pc(t / B.ing * 100) + '</td><td class="num">' + eur(t / n) + "</td></tr>"; });
    });
    trs = '<tr class="gh"><td><i class="sw" style="background:' + C_VIV + '"></i>Vivienda (piso y alquiler)</td><td class="num">' + eur(viv) + '</td><td class="num">' + pc(viv / B.ing * 100) + '</td><td class="num">' + eur(viv / n) + "</td></tr><tr><td>&nbsp;&nbsp;Mensualidades del piso</td><td class=\"num\">" + eur(sum(B.mens.slice(0, n))) + '</td><td class="num">' + pc(sum(B.mens.slice(0, n)) / B.ing * 100) + '</td><td class="num">' + eur(sum(B.mens.slice(0, n)) / n) + "</td></tr><tr><td>&nbsp;&nbsp;Alquiler</td><td class=\"num\">" + eur(sum(B.alq.slice(0, n))) + '</td><td class="num">' + pc(sum(B.alq.slice(0, n)) / B.ing * 100) + '</td><td class="num">' + eur(sum(B.alq.slice(0, n)) / n) + "</td></tr>" + trs;
    h += card("Todas las partidas del año", '<div class="table-wrap"><table><thead><tr><th>Partida</th><th class="num">Total del año</th><th class="num">% de ingresos</th><th class="num">Al mes</th></tr></thead><tbody>' + trs + '</tbody><tfoot><tr><th>Gastos totales</th><th class="num">' + eur(B.gas) + '</th><th class="num">' + pc(B.gas / B.ing * 100) + '</th><th class="num">' + eur(B.gas / n) + "</th></tr></tfoot></table></div>", "");

    // 7. lectura sincera
    var top5 = S.partidas.map(function (p) { return { n: p.n, t: sum(p.v.slice(0, n)) }; }).sort(function (a, b) { return b.t - a.t; });
    var ins = [];
    ins.push((viv / B.gas > 0.5 ? "Más de la mitad de lo que gastas (" + pc(viv / B.gas * 100, 0) + ") es vivienda" : "El " + pc(viv / B.gas * 100, 0) + " de lo que gastas es vivienda") + ", y es el compromiso que ya tienes cerrado. El resto, " + eur(resto / n) + " al mes, es lo que tú decides.");
    ins.push(left >= 0 ? "Ahorras " + pc(tasa, 0) + " de lo que entra y, después de gastar y ahorrar, aún te sobran " + eur(left) + ". " + nDef + " de " + n + " meses cierran en negativo." : "Ahorras " + pc(tasa, 0) + " de lo que entra, pero " + nDef + " de " + n + " meses cierran en negativo y el año acaba en " + eur(left) + ": el ahorro se financia en parte con dinero que no sale de la nómina.");
    if (over[0]) ins.push("La partida que más se pasa es " + esc(over[0].n) + " (+" + eur(over[0].d) + " sobre presupuesto), seguida de " + over.slice(1, 4).map(function (x) { return "" + esc(x.n) + ""; }).join(", ") + ".");
    ins.push("Gasto variable: " + eur(vTot) + " al año. Un 10 % de recorte aquí son " + eur(vTot * 0.1) + " al año sin tocar nada fijo.");
    ins.push("Presupuesto total del año: " + eur(sum(S.pg.slice(0, n))) + " frente a " + eur(B.gas) + " reales (" + (B.gas > sum(S.pg.slice(0, n)) ? "+" : "") + eur(B.gas - sum(S.pg.slice(0, n))) + ").");
    h += '<div class="card"><h2>Lectura sincera</h2><ul class="ins">' + ins.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul></div>";

    var wrap = document.createElement("div"); wrap.innerHTML = h; host.appendChild(wrap);
    if (CH.tipOn) CH.tipOn();
  }

  /* ------------------------------------------------------------------ PROYECCIÓN 2027 */
  var DEF = { s1: 5000, s2: 2300, ex: 3000, ot: 1500, cart: 2200, eme: 300, mens: 2337.5, mm: 11, alq: 820, alqpc: 0, infl: 2.5, o: {} };
  function calc(P, B, S) {
    var R = { gr: [], mens: [], alq: [], ing: [], ah: [], gas: [], left: [] }, m;
    B.g.forEach(function (g) {
      var t26 = sum(g.v), ann = P.o[g.n] != null && P.o[g.n] !== "" ? +P.o[g.n] : g.t * (1 + P.infl / 100), v = [];
      for (m = 0; m < 12; m++) v[m] = t26 > 0 ? ann * Math.max(0, g.v[m]) / sum(g.v.map(function (x) { return Math.max(0, x); })) : ann / 12;
      R.gr.push({ n: g.n, gi: g.gi, v: v, ann: ann, t26: g.t, auto: g.t * (1 + P.infl / 100) });
    });
    for (m = 0; m < 12; m++) {
      R.mens[m] = m < P.mm ? P.mens : 0; R.alq[m] = P.alq * (1 + P.alqpc / 100);
      R.ing[m] = P.s1 + P.s2 + (P.ex + P.ot) / 12; R.ah[m] = P.cart + P.eme;
      R.gas[m] = R.mens[m] + R.alq[m] + sum(R.gr.map(function (g) { return g.v[m]; }));
      R.left[m] = R.ing[m] - R.gas[m] - R.ah[m];
    }
    R.vida = sum(R.gr.map(function (g) { return sum(g.v); })) / 12;
    return R;
  }

  function tabGastos(host, S, B) {
    var P = loadP();
    var inp = '<div class="form sm">' + field("p-s1", "Sueldo 1 al mes (€)", P.s1) + field("p-s2", "Sueldo 2 al mes (€)", P.s2) + field("p-ex", "Pagas extra al año (€)", P.ex, "En 2026 hubo extras, como junio y diciembre") + field("p-ot", "Charlas, propinas y devoluciones al año (€)", P.ot) +
      field("p-cart", "Aportación a cartera al mes (€)", P.cart) + field("p-eme", "Fondo de emergencia al mes (€, al monetario Renta 4)", P.eme) + field("p-mens", "Mensualidad del piso (€)", P.mens) + field("p-mm", "Mensualidades en 2027 (enero a noviembre = 11)", P.mm) +
      field("p-alq", "Alquiler al mes (€)", P.alq) + field("p-alqpc", "Subida del alquiler (%)", P.alqpc) + field("p-infl", "Subida de precios del resto (%)", P.infl) + "</div>";
    var grp = '<details class="how"><summary>Ajustar el gasto de cada grupo en 2027</summary><div class="form sm" id="p-grp">' + B.g.filter(function (g) { return g.t > 0; }).map(function (g, i) { return field("pg" + i, esc(g.n) + " en 2027 (€ al año)", P.o[g.n] != null ? P.o[g.n] : "", "Déjalo vacío para usar 2026 más la subida de precios. 2026: " + eur(g.t)); }).join("") + "</div></details>";
    host.insertAdjacentHTML("beforeend", card("Supuestos de 2027", inp + grp, "", '<button class="btn ghost" id="p-reset" type="button">Volver a los datos reales</button>') + '<div id="p-out"></div>');
    var out = document.getElementById("p-out"), gnames = B.g.filter(function (g) { return g.t > 0; }).map(function (g) { return g.n; });
    function run() {
      P.s1 = num("p-s1"); P.s2 = num("p-s2"); P.ex = num("p-ex"); P.ot = num("p-ot"); P.cart = num("p-cart"); P.eme = num("p-eme"); P.mens = num("p-mens"); P.mm = Math.max(0, Math.min(12, r0(num("p-mm")))); P.alq = num("p-alq"); P.alqpc = num("p-alqpc"); P.infl = num("p-infl");
      gnames.forEach(function (nm, i) { var el = document.getElementById("pg" + i); if (el.value.trim() === "") delete P.o[nm]; else P.o[nm] = num("pg" + i); });
      save("plan_py27", P);
      var R = calc(P, B, S), g26 = B.gas, i26 = B.ing, G = sum(R.gas), I = sum(R.ing), A = sum(R.ah), L = I - G - A, h = "";
      h += '<div class="kpis">' + kp("Ingresos 2027", eur(I), "", "2026: " + eur(i26)) + kp("Gastos 2027", eur(G), "", "2026: " + eur(g26) + " (" + (G - g26 >= 0 ? "+" : "") + eur(G - g26) + ")") + kp("Ahorro e inversión", eur(A), "pos", pc(A / I * 100) + " de ingresos") + kp("Lo que sobra o falta", eur(L), L >= 0 ? "pos" : "neg", "después de gastar y ahorrar") + "</div>";
      var series = [{ n: "Mensualidades del piso", c: C_VIV, v: R.mens }, { n: "Alquiler", c: C_ALQ, v: R.alq }].concat(R.gr.map(function (g) { return { n: g.n, c: CAT[g.gi % 8], v: g.v }; }));
      var cg = card("Gastos mes a mes en 2027", CH.vbar(MN, series, { stack: true, w: AN(0.594), h: 180, half: true, aria: "Gastos de 2027" }) + CH.legend(series.map(function (s) { return [s.n, s.c]; })), "Las mensualidades llegan hasta noviembre. En diciembre de 2027 desaparece el mayor gasto del año: " + eur(P.mens) + " menos.");
      var cs = card("Cómo termina cada mes de 2027", CH.vbar(MN, [{ n: "Lo que sobra o falta", c: C_POS, cf: function (v) { return v >= 0 ? C_POS : C_NEG; }, v: R.left }], { labels: true, w: AN(0.41), h: 180, half: true, aria: "Saldo de 2027" }), "Después de gastar y de aportar " + eur(P.cart + P.eme) + " al mes a cartera y fondo de emergencia.");
      var tr = R.gr.map(function (g) { var d = g.ann - g.t26; return "<tr><td><i class=\"sw\" style=\"background:" + CAT[g.gi % 8] + '"></i>' + esc(g.n) + '</td><td class="num">' + eur(g.t26) + '</td><td class="num">' + eur(g.ann) + '</td><td class="num"><span class="' + (d > 0 ? "neg" : "pos") + '">' + (d >= 0 ? "+" : "") + eur(d) + "</span></td></tr>"; }).join("");
      var m26 = sum(B.mens.slice(0, B.n)), a26 = sum(B.alq.slice(0, B.n)), m27 = sum(R.mens), a27 = sum(R.alq);
      tr = "<tr><td><i class=\"sw\" style=\"background:" + C_VIV + '"></i>Mensualidades del piso</td><td class="num">' + eur(m26) + '</td><td class="num">' + eur(m27) + '</td><td class="num"><span class="pos">' + eur(m27 - m26) + "</span></td></tr><tr><td><i class=\"sw\" style=\"background:" + C_ALQ + '"></i>Alquiler</td><td class="num">' + eur(a26) + '</td><td class="num">' + eur(a27) + '</td><td class="num"><span class="' + (a27 - a26 > 0 ? "neg" : "pos") + '">' + (a27 - a26 >= 0 ? "+" : "") + eur(a27 - a26) + "</span></td></tr>" + tr;
      var ct = card("2026 frente a 2027", '<div class="table-wrap"><table><thead><tr><th>Grupo</th><th class="num">2026</th><th class="num">2027</th><th class="num">Diferencia</th></tr></thead><tbody>' + tr + '</tbody><tfoot><tr><th>Total gastos</th><th class="num">' + eur(g26) + '</th><th class="num">' + eur(G) + '</th><th class="num">' + (G - g26 >= 0 ? "+" : "") + eur(G - g26) + "</th></tr></tfoot></table></div>", "");
      var ins = [];
      ins.push("Fuera del piso y del alquiler, 2027 te cuesta " + eur(R.vida) + " al mes para vivir (suministros, súper, transporte, salud, ocio).");
      ins.push("En diciembre de 2027 pagas solo alquiler y vida: gastos de unos " + eur(R.alq[11] + R.vida) + " al mes, frente a " + eur(R.mens[0] + R.alq[0] + R.vida) + " de enero a noviembre.");
      ins.push("Si mantienes la aportación de " + eur(P.cart + P.eme) + " al mes, en 2027 te " + (L >= 0 ? "sobran " + eur(L) + " al año; ese es tu margen real de imprevistos." : "faltan " + eur(-L) + " al año, que saldrían de tu efectivo."));
      if (L < 0) ins.push("Con estos supuestos el año sale en negativo: toca recortar variables o subir ingresos.");
      var cl = '<div class="card"><h2>Lectura rápida</h2><ul class="ins">' + ins.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul></div>";
      h += '<div class="grid2 g27">' + cg + cs + "</div>" + '<div class="grid2 g27b">' + ct + cl + "</div>";
      out.innerHTML = h; if (CH.tipOn) CH.tipOn();
    }
    host.addEventListener("input", function (e) { if (/^p-|^pg/.test(e.target.id)) run(); });
    document.getElementById("p-reset").addEventListener("click", function () { save("plan_py27", null); location.reload(); });
    run();
  }

  /* ------------------------------------------------------------------ HIPOTECA Y AHORRO */
  function tabHipoteca(host, S, B) {
    var P = store("plan_py27", null); if (!P || P.v !== 2) P = JSON.parse(JSON.stringify(DEF)); P.v = 2; if (!P.o) P.o = {};
    var R = calc(P, B, S), vida = R.vida, ingM = P.s1 + P.s2 + (P.ex + P.ot) / 12, S0 = store("plan_split", {});
    var H = loadH();
    var CAPS = [100000, 125000, 150000, 175000, 200000, 250000], TAES = [2, 2.5, 3, 3.5, 4, 4.5];
    var inp = '<div class="form">' + field("h-cap", "Hipoteca del banco (€)", H.cap) + field("h-tae", "TAE (%)", H.tae) + field("h-pl", "Plazo (años)", H.plazo) + field("h-ca", "Préstamo familiar, tramo sin interés (€)", H.capA, "0 si no hay") + field("h-pa", "Devolución familiar (años)", H.plazoA) +
      field("h-cost", "Comunidad, IBI y seguro del hogar (€ al mes)", H.cost, "Supuesto: ajústalo con los recibos reales") + field("h-uc", "Cartera que usarías para la casa (€)", H.uc == null ? "" : H.uc, "Vacío: lo que falta tras banco y familiar. Baja tu cartera en Patrimonio en ese mes") + selMes("h-ent", "Entrega y firma de hipoteca", H.ent, 0, 24) + selMes("h-fin", "Último mes de alquiler", H.fin, 0, 24) + "</div>";
    host.insertAdjacentHTML("beforeend", card("Supuestos de la hipoteca", inp + '<p class="muted small cn">Ingresos y gasto de vida salen de la proyección de 2027: ' + eur(ingM) + " de ingresos al mes y " + eur(vida) + " al mes de vida sin piso ni alquiler. Cámbialos en la pestaña de gastos. La cuota se calcula con cuota constante y el TAE como tipo anual. <a href=\"#/patrimonio/decidir\">Prueba amortizar, estrés de tipos y plazos en el Simulador</a>.</p>", "") + '<div class="card" id="e-card"><div class="chead"><h2>Comparar escenarios de financiación</h2><div class="ctl"><button class="btn ghost" id="e-add" type="button">Añadir escenario</button></div></div><div id="e-box"></div><div id="e-res"></div></div><div id="h-out"></div>');
    var out = document.getElementById("h-out");
    var ESC = store("plan_esc27", null);
    if (!ESC || !ESC.length) ESC = [{ n: "Padres y banco", cb: 150000, tae: 3.65, pl: 25, cf: 100000, pf: 5 }, { n: "Solo banco", cb: 250000, tae: 3.65, pl: 30, cf: 0, pf: 5 }, { n: "Padres a 10 años", cb: 200000, tae: 3.65, pl: 25, cf: 50000, pf: 10 }];
        function eHtml() {
      var cols = ESC.map(function (e, i) {
        function f(k, lab, v) { return '<div><label for="e-' + i + "-" + k + '">' + lab + '</label><input id="e-' + i + "-" + k + '" inputmode="decimal" value="' + esc(v) + '"></div>'; }
        return '<div class="ecol">' + f("n", "Nombre", e.n) + f("cb", "Hipoteca del banco (€)", e.cb) + f("tae", "TAE (%)", e.tae) + f("pl", "Plazo (años)", e.pl) + f("cf", "Préstamo familiar (€)", e.cf) + f("pf", "Devolución familiar (años)", e.pf) +
          '<div class="rowx"><button class="btn ghost" type="button" data-use="' + i + '">Usar arriba</button>' + (ESC.length > 1 ? '<button class="btn ghost" type="button" data-del="' + i + '">Quitar</button>' : "") + "</div></div>";
      }).join("");
      document.getElementById("e-box").innerHTML = '<div class="ecols">' + cols + "</div>";
    }
    function eRead() {
      ESC.forEach(function (e, i) { function g(k) { return document.getElementById("e-" + i + "-" + k); } e.n = g("n").value; e.cb = num("e-" + i + "-cb"); e.tae = num("e-" + i + "-tae"); e.pl = Math.max(1, num("e-" + i + "-pl")); e.cf = num("e-" + i + "-cf"); e.pf = Math.max(1, num("e-" + i + "-pf")); });
      save("plan_esc27", ESC);
    }
    function eCalc() {
      var cost = num("h-cost"), sAct = P.cart + P.eme;
      return ESC.map(function (e) {
        var qB = qH(e.cb, e.tae, e.pl), qA = e.cf > 0 ? e.cf / (e.pf * 12) : 0, it = qB * e.pl * 12 - e.cb;
        return { n: e.n || "Escenario", e: e, qB: qB, qA: qA, it: it, tot: 374000 + GE + it, ef: Math.max(0, PE + GE - e.cb - e.cf), a1: ingM - vida - qB - qA - cost, a2: ingM - vida - qB - cost, sAct: sAct, fin: e.cb + e.cf };
      });
    }
    function eRes() {
      var R = eCalc(), cl = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac"];
      function best(k, min) { var v = R.map(function (r) { return r[k]; }), b = min ? Math.min.apply(null, v) : Math.max.apply(null, v); return function (r) { return r[k] === b && R.length > 1 ? " best" : ""; }; }
      var rows = [["Financiación total", function (r) { return eur(r.fin); }, null], ["Cuota del banco", function (r) { return eur(r.qB); }, best("qB", true)], ["Devolución familiar", function (r) { return r.qA ? eur(r.qA) + " (" + r.e.pf + " años)" : "sin tramo"; }, null],
        ["Tu efectivo al escriturar", function (r) { return eur(r.ef); }, best("ef", true)], ["Intereses totales", function (r) { return eur(r.it); }, best("it", true)], ["Coste total de la operación", function (r) { return eur(r.tot); }, best("tot", true)],
        ["Ahorro posible al mes mientras devuelves el tramo familiar", function (r) { return eur(r.a1); }, best("a1", false)], ["Ahorro posible al mes después", function (r) { return eur(r.a2); }, best("a2", false)], ["% de ingresos que ahorras después", function (r) { return pc(ingM ? r.a2 / ingM * 100 : 0, 0); }, null]];
      var tb = '<div class="table-wrap"><table class="etab"><thead><tr><th></th>' + R.map(function (r, i) { return '<th class="num"><i class="sw" style="background:' + cl[i % 5] + '"></i>' + esc(r.n) + "</th>"; }).join("") + "</tr></thead><tbody>" +
        rows.map(function (rw) { return "<tr><td>" + rw[0] + "</td>" + R.map(function (r) { return '<td class="num' + (rw[2] ? rw[2](r) : "") + '">' + rw[1](r) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
      var ch = CH.vbar(R.map(function (r) { return r.n; }), [{ n: "Ahorro al mes con tramo familiar", c: "#f2a600", cf: function (v) { return v < 0 ? C_NEG : "#f2a600"; }, v: R.map(function (r) { return r.a1; }) }, { n: "Ahorro al mes después", c: C_POS, cf: function (v) { return v < 0 ? C_NEG : C_POS; }, v: R.map(function (r) { return r.a2; }) }], { labels: true, aria: "Ahorro por escenario" }) + CH.legend([["Con tramo familiar", "#f2a600"], ["Después de devolverlo", C_POS]]);
      document.getElementById("e-res").innerHTML = tb + ch + '<p class="muted small cn">Sombreado gris: el mejor valor de cada fila. Ahorro posible: ingresos menos vida diaria, cuotas y gastos de la casa. Efectivo al escriturar: 280.500 € más ~7.454 € de gastos menos lo financiado. Hoy ahorras ' + eur(P.cart + P.eme) + " al mes.</p>";
      if (CH.tipOn) CH.tipOn();
    }
    eHtml(); eRes();
    var ec = document.getElementById("e-card");
    ec.addEventListener("input", function (e) { if (/^e-\d/.test(e.target.id)) { eRead(); eRes(); } });
    ec.addEventListener("click", function (e) {
      var u = e.target.closest && e.target.closest("[data-use]"), d = e.target.closest && e.target.closest("[data-del]");
      if (e.target.id === "e-add") { if (ESC.length < 5) { eRead(); ESC.push({ n: "Escenario " + (ESC.length + 1), cb: 150000, tae: 3.5, pl: 25, cf: 0, pf: 5 }); save("plan_esc27", ESC); eHtml(); eRes(); } return; }
      if (d) { eRead(); ESC.splice(+d.getAttribute("data-del"), 1); save("plan_esc27", ESC); eHtml(); eRes(); return; }
      if (u) { eRead(); var s = ESC[+u.getAttribute("data-use")]; document.getElementById("h-cap").value = s.cb; document.getElementById("h-tae").value = s.tae; document.getElementById("h-pl").value = s.pl; document.getElementById("h-ca").value = s.cf; document.getElementById("h-pa").value = s.pf; run(); window.scrollTo({ top: document.getElementById("h-out").offsetTop - 20, behavior: "smooth" }); }
    });
    function run() {
      H.cap = num("h-cap"); H.tae = num("h-tae"); H.plazo = Math.max(1, num("h-pl")); H.capA = num("h-ca"); H.plazoA = Math.max(1, num("h-pa")); H.cost = num("h-cost"); H.uc = String(document.getElementById("h-uc").value).trim() === "" ? null : num("h-uc"); H.ent = +document.getElementById("h-ent").value; H.fin = +document.getElementById("h-fin").value;
      saveH(H);
      var qB = qH(H.cap, H.tae, H.plazo), qA = H.capA > 0 ? H.capA / (H.plazoA * 12) : 0, int = qB * H.plazo * 12 - H.cap, h = "";
      var s1 = ingM - vida - qB - qA - H.cost, s2 = ingM - vida - qB - H.cost, sAct = P.cart + P.eme;
      h += '<div class="kpis">' + kp("Cuota del banco", eur(qB), "", H.plazo + " años, TAE " + String(H.tae).replace(".", ",") + " %") + kp("Devolución familiar", eur(qA), "", H.capA > 0 ? "durante " + H.plazoA + " años" : "sin tramo familiar") +
        kp("Ahorro posible al mes (con familiar)", eur(s1), s1 >= sAct ? "pos" : s1 >= 0 ? "" : "neg", "ahora ahorras " + eur(sAct) + " al mes") + kp("Ahorro posible tras devolver el tramo familiar", eur(s2), s2 >= sAct ? "pos" : s2 >= 0 ? "" : "neg", pc(ingM ? s2 / ingM * 100 : 0) + " de ingresos") + "</div>";
      // línea temporal 2027 y 2028
      var lb = [], mens = [], alq = [], hip = [], fam = [], cos = [], ahor = [], i;
      for (i = 0; i < 24; i++) {
        var y = 2027 + Math.floor(i / 12), mm = i % 12, hay = i >= H.ent;
        lb.push(MN[mm] + (mm === 0 ? " " + String(y).slice(2) : ""));
        mens.push(y === 2027 && mm < P.mm ? P.mens : 0); alq.push(i <= H.fin ? P.alq * (1 + P.alqpc / 100) : 0); hip.push(hay ? qB : 0); fam.push(hay && i < H.ent + H.plazoA * 12 ? qA : 0); cos.push(hay ? H.cost : 0);
        ahor.push(ingM - vida - (mens[i] + alq[i] + hip[i] + fam[i] + cos[i]));
      }
      h += card("Lo que pagas de vivienda mes a mes, 2027 y 2028", CH.vbar(lb, [{ n: "Mensualidades del piso", c: C_VIV, v: mens }, { n: "Alquiler", c: C_ALQ, v: alq }, { n: "Hipoteca del banco", c: "#00b894", v: hip }, { n: "Devolución familiar", c: "#f2a600", v: fam }, { n: "Comunidad, IBI y seguro", c: "#9aa3b2", v: cos }], { stack: true, step: 2, aria: "Vivienda 2027 y 2028" }) +
        CH.legend([["Mensualidades", C_VIV], ["Alquiler", C_ALQ], ["Hipoteca", "#00b894"], ["Familiar", "#f2a600"], ["Comunidad, IBI, seguro", "#9aa3b2"]]),
        "Hay meses en los que pagas alquiler e hipoteca a la vez, entre la entrega y el fin del alquiler. Después, solo cuota y gastos de la casa.");
      h += card("Cuánto te queda cada mes para ahorrar", CH.vbar(lb, [{ n: "Ahorro posible", c: C_POS, cf: function (v) { return v >= sAct ? C_POS : v >= 0 ? "#f2a600" : C_NEG; }, v: ahor }], { step: 2, aria: "Ahorro posible" }) + CH.legend([["Igual o más que ahora", C_POS], ["Menos que ahora", "#f2a600"], ["Negativo", C_NEG]]),
        "Es lo que queda de los ingresos tras la vida diaria y la vivienda de cada mes. Compara con los " + eur(sAct) + " que ahorras hoy.");
      // matriz
      function celda(cap, tae) {
        var q = qH(cap, tae, H.mp), a = ingM - vida - q - qA - H.cost, a2 = ingM - vida - q - H.cost, it = q * H.mp * 12 - cap;
        var v = H.met === "cuota" ? q : H.met === "interes" ? it : H.met === "tasa" ? (ingM ? a / ingM * 100 : 0) : a, txt = H.met === "tasa" ? pc(v, 0) : eur(v);
        var cls = H.met === "ahorro" || H.met === "tasa" ? (a >= sAct ? "ok" : a >= 0 ? "mid" : "bad") : "";
        var sel = cap === H.cap && tae === H.tae && H.mp === H.plazo ? " sel" : "";
        return '<td class="num mc ' + cls + sel + '" data-cap="' + cap + '" data-tae="' + tae + '" data-tip="' + at("Hipoteca " + eur(cap) + " al " + String(tae).replace(".", ",") + " % a " + H.mp + " años\nCuota: " + eur(q) + "\nAhorro con tramo familiar: " + eur(a) + "\nAhorro tras devolverlo: " + eur(a2) + "\nIntereses totales: " + eur(it)) + '" tabindex="0">' + txt + "</td>";
      }
      var mx = '<div class="table-wrap"><table class="heat mtx"><thead><tr><th>Hipoteca \\ TAE</th>' + TAES.map(function (t) { return '<th class="num">' + String(t).replace(".", ",") + " %</th>"; }).join("") + "</tr></thead><tbody>" +
        CAPS.map(function (c) { return "<tr><td>" + eur(c) + "</td>" + TAES.map(function (t) { return celda(c, t); }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
      h += card("Escenarios: importe de la hipoteca y TAE", '<div class="ctl" style="margin-bottom:8px">' + seg("met", [["ahorro", "Ahorro al mes"], ["tasa", "% de ingresos"], ["cuota", "Cuota"], ["interes", "Intereses totales"]], H.met) + seg("mp", [[20, "20 años"], [25, "25 años"], [30, "30 años"]], H.mp) + "</div>" + mx,
        "Ahorro al mes = ingresos menos vida diaria, cuota del banco, devolución familiar y gastos de la casa. Verde: ahorras igual o más que hoy. Ámbar: ahorras menos. Rojo: no llegas. Pulsa una celda para aplicarla arriba.", "");
      // alquiler que desaparece
      h += '<div class="card"><h2>Lectura rápida</h2><ul class="ins"><li>Cuando acaban las mensualidades en noviembre de 2027 quedan libres ' + eur(P.mens) + " al mes. Con la hipoteca de " + eur(H.cap) + " la cuota es de " + eur(qB) + ", es decir, ocupa " + pc(qB / (P.mens || 1) * 100, 0) + " de lo que ahora va al piso.</li>" +
        "<li>Si además devuelves " + eur(qA) + " al mes a la familia durante " + H.plazoA + " años, tu ahorro posible es " + eur(s1) + " al mes; al terminar la devolución sube a " + eur(s2) + ".</li>" +
        "<li>Intereses totales con esta hipoteca: " + eur(int) + " en " + H.plazo + " años. Cada 0,5 puntos de TAE cambian la cuota en unos " + eur(qH(H.cap, H.tae + 0.5, H.plazo) - qB) + " al mes.</li>" +
        "<li>El mes más apretado de este periodo deja " + eur(Math.min.apply(null, ahor)) + ": es cuando se solapan alquiler e hipoteca.</li></ul></div>";
      out.innerHTML = h; if (CH.tipOn) CH.tipOn(); if (typeof eRes === "function") eRes();
    }
    host.addEventListener("input", function (e) { if (/^h-/.test(e.target.id)) run(); });
    host.addEventListener("change", function (e) { if (/^h-/.test(e.target.id)) run(); });
    host.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-k]"); if (b && b.parentNode.className.indexOf("seg") >= 0 && host.contains(b)) { var k = b.getAttribute("data-k"), v = b.getAttribute("data-v"); H[k] = k === "mp" ? +v : v; saveH(H); run(); return; }
      var c = e.target.closest && e.target.closest("[data-cap]"); if (c) { H.cap = +c.getAttribute("data-cap"); H.tae = +c.getAttribute("data-tae"); H.plazo = H.mp; document.getElementById("h-cap").value = H.cap; document.getElementById("h-tae").value = H.tae; document.getElementById("h-pl").value = H.plazo; saveH(H); run(); }
    });
    run();
  }


  /* ------------------------------------------------------------------ SEGUNDA VIVIENDA */
  function loadP() { var P = store("plan_py27", null); if (!P || P.v !== 2) P = JSON.parse(JSON.stringify(DEF)); P.v = 2; if (!P.o) P.o = {}; if (P.cart == null) P.cart = DEF.cart; return P; }
  /* plan real por producto (pestaña Aportaciones y Panel); el de la previsión de 2027 se escribe aparte */
  function planMes() { var C = window.CARTERA; return C && C.plan && C.plan.length ? Math.round(C.plan.reduce(function (s, x) { return s + x.v; }, 0)) : 2500; }
  /* dinero disponible para la escritura: lo que se puede vender hoy (sin capital riesgo) más lo que se ahorraría hasta la firma, sin rentabilidad */
  function fondo(S) {
    var H = loadH(), T = t0(), M = model(S), C = window.CARTERA, hoy = 0, ah = 0, i; C.pos.forEach(function (p) { if (p.k !== "cr") hoy += p.v; });
    for (i = T; i < H.ent; i++) ah += M.m[i].ahorro; return { hoy: hoy, ahorro: ah, disp: hoy + ah, uc: M.uc, ent: H.ent, hecha: H.ent < T, vida: M.R.vida, cuota: M.qB + M.qA };
  }
  var PE = 280500, GE = 7454, PRECIO = 374000, PAGADO0 = 67787.5;
  function loadH() {
    var S0 = store("plan_split", {}), H = store("plan_hip27", null), rr = store("plan_rent", 0);
    if (!H || H.v !== 1) H = { v: 1, cap: S0.capB != null ? S0.capB : 150000, tae: S0.tae || 3, plazo: S0.plazoB || 25, capA: S0.capA != null ? S0.capA : 100000, plazoA: S0.plazoA || 5, cost: 120, ent: 14, fin: 18, met: "ahorro", mp: 25 };
    if (H.uc === undefined) H.uc = null;
    H.fin = H.ent - 1; /* con el piso se acaba el alquiler */ H.cost = 0; /* comunidad, IBI y seguro: fuera de momento (1/1/2027) */
    if (H.ig == null) H.ig = 0;
    if (H.vr == null) H.vr = 0;
    H.rent = typeof rr === "number" ? rr : 0;
    return H;
  }
  /* guarda los supuestos de la casa en un solo sitio y los refleja en la página de Vivienda */
  function saveH(H) {
    save("plan_hip27", H); save("plan_rent", H.rent || 0);
    save("plan_split", { capA: H.capA, plazoA: H.plazoA, capB: H.cap, plazoB: H.plazo, tae: H.tae });
  }
  /* lo que hay que pagar en la escritura: resto del precio, gastos y, si los hay, cambios pactados, muebles y otros (H.xt) */
  function needH(H) { return PE + GE + (+H.xt || 0); }
  function ucGap(H) { return Math.max(0, needH(H) - H.cap - H.capA); }
  function ucEff(H) { return H.uc == null ? ucGap(H) : Math.max(0, H.uc); }

  /* ------------------------------------------------------------------ MODELO ÚNICO 2027 a 2031 (60 meses) */
  /* meses que ya han pasado desde enero de 2027 según la fecha del último informe de la cartera (hasta el día 10 cuenta como cierre del mes anterior) */
  function t0() { var f = String((window.CARTERA && window.CARTERA.fecha) || "").split("/"); if (f.length < 3) return 0; return Math.max(0, (+f[2] - 2027) * 12 + +f[1] - (+f[0] <= 10 ? 1 : 0)); }
  /* meses cerrados de 2027 de la hoja: ingresos y vida diaria (sin mensualidad del piso ni alquiler) */
  function reales() {
    var M = window.PLAN_MES_27, o = { n: 0, ing: [], vida: [] }, m; if (!M) return o; o.n = M.cerrado || 0;
    var vh = M.gastos["Vivienda y hogar"] || {}, me = vh[MENS] || [], al = vh[ALQ] || [];
    for (m = 0; m < o.n; m++) { o.ing[m] = sum(Object.keys(M.ingresos).map(function (k) { return M.ingresos[k][m] || 0; })); o.vida[m] = sum(Object.keys(M.gastos).map(function (g) { return sum(Object.keys(M.gastos[g]).map(function (p) { return M.gastos[g][p][m] || 0; })); })) - (me[m] || 0) - (al[m] || 0); }
    return o;
  }
  function model(S, ov) {
    var B = base(S), P = loadP(), H = loadH(), R = calc(P, B, S), NMo = (ov && ov.n) || 60, m = [], i, k, kk;
    ov = ov || {}; if (ov.H) { H = JSON.parse(JSON.stringify(H)); for (kk in ov.H) H[kk] = ov.H[kk]; }
    var ing0 = P.s1 + P.s2 + (P.ex + P.ot) / 12, qB = qH(H.cap, H.tae, H.plazo), qA = H.capA > 0 ? H.capA / (H.plazoA * 12) : 0;
    var need = needH(H), uc = ucEff(H), C = window.CARTERA, cart0 = C && C.pos ? sum(C.pos.map(function (x) { return x.v; })) : 0;
    ing0 *= (ov.ingf || 1); cart0 *= (ov.cartf || 1);
    var g = Math.pow(1 + H.rent / 100, 1 / 12) - 1, rb = rTAE(H.tae);
    var spl = ov.rentC != null, gC = spl ? Math.pow(1 + ov.rentC / 100, 1 / 12) - 1 : g, bH = cart0, bC = 0, bal = cart0, libre = 0, balB = H.cap, balA = H.capA, pag = PAGADO0, vidaM = []; for (k = 0; k < 12; k++) vidaM[k] = sum(R.gr.map(function (x) { return x.v[k]; }));
    /* con meses cerrados de 2027: ese mes usa lo real, y desde 2028 se parte de los 12 últimos meses (reales más previstos) */
    var T0 = t0(), RL = reales(), vidaN = vidaM.map(function (v, q) { return q < RL.n ? RL.vida[q] : v; }), ingN = RL.n ? ing0 * (12 - RL.n) / 12 + sum(RL.ing) * (ov.ingf || 1) / 12 : ing0;
    for (i = 0; i < NMo; i++) {
      var y = 2027 + Math.floor(i / 12), mm = i % 12, yi = y - 2027, hay = i >= H.ent, infl = Math.pow(1 + P.infl / 100, yi), o = { i: i, y: y, mm: mm };
      o.ing = yi === 0 ? (mm < RL.n ? RL.ing[mm] * (ov.ingf || 1) : ing0) : ingN * Math.pow(1 + H.ig / 100, yi); o.vida = vidaN[mm] * infl + (ov.gx || 0);
      o.mens = y === 2027 && mm < P.mm ? P.mens : 0; o.alq = i <= H.fin ? P.alq * (1 + P.alqpc / 100) : 0;
      o.cuotaB = 0; o.intB = 0; o.capB = 0;
      if (hay && balB > 0.5 && i < H.ent + H.plazo * 12) { o.cuotaB = qB; o.intB = balB * rb; o.capB = Math.min(balB, qB - o.intB); balB -= o.capB; }
      o.cuotaA = hay && balA > 0.5 && i < H.ent + H.plazoA * 12 ? Math.min(qA, balA) : 0; balA -= o.cuotaA;
      o.cost = hay ? H.cost * infl : 0;
      o.viv = o.mens + o.alq + o.cuotaB + o.cuotaA + o.cost;
      o.aport = i < T0 ? 0 : P.cart + P.eme + (ov.ac || 0); o.uso = 0;
      /* antes de la fecha del informe la cartera ya está contada en el saldo de partida */
      if (i < T0) o.rend = 0; else if (spl) { o.rend = bH * g + bC * gC; bH = bH * (1 + g); bC = bC * (1 + gC) + o.aport; bal = bH + bC; } else { o.rend = bal * g; bal = bal * (1 + g) + o.aport; }
      o.ahorro = o.ing - o.vida - o.viv; o.left = o.ahorro - o.aport; if (i >= T0) libre += o.left;
      if (i < H.ent) pag += o.mens;
      if (i === H.ent && i >= T0) { o.uso = uc; if (spl) { var tk = Math.min(bH, uc); bH -= tk; bC -= uc - tk; bal = bH + bC; } else bal -= uc; o.escr = H.cap + H.capA + uc - need; libre += o.escr; }
      o.cart = bal; o.libre = libre; o.valor = hay ? PRECIO * Math.pow(1 + H.vr / 100, (i - H.ent) / 12) : pag; o.deudaB = hay ? balB : 0; o.deudaA = hay ? balA : 0; o.deuda = o.deudaB + o.deudaA;
      o.pat = o.cart + o.libre + o.valor - o.deuda; m.push(o);
    }
    return { m: m, P: P, H: H, B: B, R: R, cart0: cart0, uc: uc, need: need, gap: ucGap(H), qB: qB, qA: qA, ing0: ing0 };
  }

  function tabSegunda(host, S, B) {
    var P = loadP(), H = loadH(), R = calc(P, B, S), vida = R.vida, ingM = P.s1 + P.s2 + (P.ex + P.ot) / 12;
    var Q = store("plan_seg27", null), MO = model(S);
    if (!Q || Q.v !== 1) Q = { v: 1, precio: 250000, ent: 30, gas: 11, tae: 3.5, pl: 25, ref: 0, op: 1, ini: 0, sh: 100, dti: 35, min: 500, mes: -1 };
    if (Q.pc == null) Q.pc = 0;
    var NM = 60;
    var inp = '<div class="form">' + field("q-precio", "Precio de la segunda vivienda (€)", Q.precio) + field("q-ent", "Entrada (% del precio)", Q.ent, "Para segunda vivienda los bancos suelen financiar entre el 60 % y el 80 %") + field("q-gas", "Impuestos y gastos de compra (%)", Q.gas, "Supuesto: obra nueva con IVA del 10 % y AJD ronda el 11 %. Confírmalo con la gestoría") +
      field("q-tae", "TAE de esta hipoteca (%)", Q.tae) + field("q-pl", "Plazo (años)", Q.pl) + field("q-ref", "Reforma o mobiliario (€)", Q.ref) + field("q-op", "Gastos anuales de la casa (% del precio)", Q.op, "IBI, comunidad y seguro") +
      field("q-ini", "Efectivo que ya tienes para esto (€)", Q.ini, "Aparte de lo que ahorres de aquí en adelante") + field("q-sh", "Parte del ahorro que destinas a la compra (%)", Q.sh, "100 % significa que todo lo que sobra tras vivir y pagar la vivienda va a esta casa") +
      field("q-dti", "Endeudamiento máximo del banco (% de ingresos)", Q.dti, "Los bancos suelen aceptar hasta el 35 %") + field("q-min", "Ahorro mínimo mensual tras comprar (€)", Q.min) + field("q-pc", "Parte de tu cartera proyectada que usarías (%)", Q.pc, "Se toma la cartera de cada mes de la proyección, ya descontado lo que uses para la primera casa") + "</div>" + '<div id="q-mes"></div>';
    host.insertAdjacentHTML("beforeend", card("Supuestos de la segunda vivienda", inp + '<p class="muted small cn">Se parte de la proyección de 2027 y de la hipoteca principal de Vivienda (Decidir y simular) (entrega, alquiler y cuotas). Ingresos al mes: ' + eur(ingM) + ". Vida diaria: " + eur(vida) + " al mes. Supuestos nuestros: cámbialos con tus cifras.</p>", "") + '<div id="q-out"></div>');
    var out = document.getElementById("q-out");
    function serie() {
      var ef = Math.max(0, needH(H) - H.cap - H.capA - ucEff(H)), a = [], i;
      for (i = 0; i < NM; i++) a.push(MO.m[i].ahorro);
      return { a: a, qB: MO.qB, qA: MO.qA, ef: ef };
    }
    function lab(i) { return MN[i % 12] + " " + (2027 + Math.floor(i / 12)); }
    function run() {
      Q.precio = num("q-precio"); Q.ent = num("q-ent"); Q.gas = num("q-gas"); Q.tae = num("q-tae"); Q.pl = Math.max(1, num("q-pl")); Q.ref = num("q-ref"); Q.op = num("q-op"); Q.ini = num("q-ini"); Q.sh = Math.max(0, Math.min(100, num("q-sh"))); Q.dti = num("q-dti"); Q.min = num("q-min"); Q.pc = Math.max(0, Math.min(100, num("q-pc")));
      var sel = document.getElementById("q-sel"); if (sel) Q.mes = +sel.value;
      save("plan_seg27", Q);
      var Sx = serie(), need = Q.precio * (Q.ent + Q.gas) / 100 + Q.ref, loan = Q.precio * (1 - Q.ent / 100), q2 = qH(loan, Q.tae, Q.pl), op = Q.precio * Q.op / 100 / 12;
      var cum = [], run0 = Q.ini, i;
      for (i = 0; i < NM; i++) { if (i === H.ent) run0 -= Sx.ef; cum.push(run0); run0 += Math.max(0, Sx.a[i]) * Q.sh / 100; }
      var dtiOk = ingM ? (Sx.qB + q2) / ingM * 100 : 100;
      var avC = MO.m.map(function (o) { return Q.pc / 100 * Math.max(0, o.cart); }), tot2 = cum.map(function (v, j) { return v + avC[j]; });
      function ok(k) { return k >= H.ent && tot2[k] >= need && (Sx.qB + q2) / ingM * 100 <= Q.dti && Sx.a[k] - q2 - op >= Q.min; }
      var first = -1; for (i = 0; i < NM; i++) if (ok(i)) { first = i; break; }
      var k = Q.mes >= 0 ? Q.mes : first, h = "";
      // fecha de compra seleccionable
      var opts = '<option value="-1"' + (Q.mes < 0 ? " selected" : "") + ">Lo antes posible</option>"; for (i = 0; i < NM; i++) opts += '<option value="' + i + '"' + (Q.mes === i ? " selected" : "") + ">" + lab(i) + "</option>";
      // por qué no antes
      var motivos = []; if (first < 0 || Q.mes >= 0) { var kk = k < 0 ? NM - 1 : k; if (tot2[kk] < need) motivos.push("Te faltan " + eur(need - tot2[kk]) + " de efectivo en " + lab(kk)); if (dtiOk > Q.dti) motivos.push("El endeudamiento bancario sería " + pc(dtiOk, 0) + " de tus ingresos, por encima del " + pc(Q.dti, 0)); if (kk < H.ent) motivos.push("Es anterior a la entrega del piso (" + lab(H.ent) + ")"); if (Sx.a[kk] - q2 - op < Q.min) motivos.push("Después de comprar ahorrarías " + eur(Sx.a[kk] - q2 - op) + " al mes, menos del mínimo de " + eur(Q.min)); }
      h += '<div class="kpis">' + kp("Efectivo necesario", eur(need), "", pc(Q.ent + Q.gas, 0) + " de " + eur(Q.precio) + (Q.ref ? " más reforma" : "")) + kp("Hipoteca nueva", eur(loan), "", "cuota " + eur(q2) + " al mes, TAE " + String(Q.tae).replace(".", ",") + " %") +
        kp("Fecha de compra", first >= 0 ? lab(first) : "Después de " + lab(NM - 1), first >= 0 ? "pos" : "neg", first >= 0 ? "cumple efectivo, endeudamiento y ahorro mínimo" : "con estos supuestos") + kp("Endeudamiento con las dos hipotecas", pc(dtiOk, 0), dtiOk <= Q.dti ? "pos" : "neg", "banco: " + eur(Sx.qB + q2) + " al mes de " + eur(ingM)) + "</div>";
      h += card("Cuándo puedes comprarla", '<div class="form" style="max-width:320px"><div><label for="q-sel">Mes de compra</label><select id="q-sel">' + opts + "</select></div></div>" +
        CH.lines(Array.apply(null, Array(NM)).map(function (_, j) { return lab(j); }), [{ n: "Efectivo acumulado", c: C_POS, v: tot2.map(function (v) { return Math.round(v); }) }, { n: "Efectivo necesario", c: C_NEG, dash: true, nodots: true, v: cum.map(function () { return Math.round(need); }) }], { aria: "Efectivo acumulado", names: Array.apply(null, Array(NM)).map(function (_, j) { return lab(j); }) }) + CH.legend([["Efectivo acumulado", C_POS], ["Efectivo necesario", C_NEG]]),
        "El efectivo acumulado suma lo que te sobra cada mes tras vivir y pagar la vivienda (cuota " + Q.sh + " % para esta casa)" + (Q.pc ? " más el " + pc(Q.pc, 0) + " de tu cartera proyectada" : "") + ". En " + lab(H.ent) + " se descuentan " + eur(Sx.ef) + " de tu efectivo al escriturar la primera vivienda; de tu cartera salen " + eur(MO.uc) + "." + (motivos.length ? " " + motivos.join(". ") + "." : ""));
      // tasas de ahorro por año
      var rowsT = "", y, base = [0, 0, 0, 0, 0], con = [0, 0, 0, 0, 0];
      for (y = 0; y < 5; y++) { var sb = 0, sc = 0; for (i = y * 12; i < y * 12 + 12; i++) { sb += Sx.a[i]; sc += Sx.a[i] - (k >= 0 && i >= k ? q2 + op : 0); } base[y] = sb; con[y] = sc; }
      var cs = base.map(function (v, y2) { var ingA = sum(MO.m.slice(y2 * 12, y2 * 12 + 12).map(function (o) { return o.ing; })); return [2027 + y2, v, v / ingA * 100, con[y2], con[y2] / ingA * 100]; });
      h += card("Tasa de ahorro de 2027 a 2031", '<div class="table-wrap"><table><thead><tr><th>Año</th><th class="num">Ahorro sin segunda vivienda</th><th class="num">Tasa</th><th class="num">Ahorro con segunda vivienda</th><th class="num">Tasa</th></tr></thead><tbody>' +
        cs.map(function (r) { return "<tr><td>" + r[0] + '</td><td class="num">' + eur(r[1]) + '</td><td class="num">' + pc(r[2], 0) + '</td><td class="num">' + eur(r[3]) + '</td><td class="num"><span class="' + (r[4] >= 20 ? "pos" : r[4] >= 0 ? "" : "neg") + '">' + pc(r[4], 0) + "</span></td></tr>"; }).join("") + "</tbody></table></div>" +
        CH.vbar(cs.map(function (r) { return String(r[0]); }), [{ n: "Tasa sin segunda vivienda", c: C_POS, v: cs.map(function (r) { return r[2]; }) }, { n: "Tasa con segunda vivienda", c: "#f2a600", v: cs.map(function (r) { return r[4]; }) }], { labels: true, aria: "Tasa de ahorro" }) + CH.legend([["Sin segunda vivienda", C_POS], ["Con segunda vivienda", "#f2a600"]]),
        (window.CARTERA && window.CARTERA.pos ? "Tu cartera de Renta 4 vale hoy " + eur(window.CARTERA.pos.reduce(function (s, x) { return s + x.v; }, 0)) + ": si usaras una parte como entrada, apúntala en «Efectivo que ya tienes para esto» y la fecha se adelanta. " : "") + (first < 0 && Q.mes < 0 ? "Elige un mes de compra para ver su efecto en el ahorro. " : "") + "Ahorro = ingresos menos vida diaria y vivienda (alquiler, mensualidades, hipoteca principal, cuota y gastos de la segunda casa). Incluye lo que hoy mandas a cartera y fondo de emergencia, por eso supera los " + eur(P.cart + P.eme) + " actuales. 2027 sin la entrega todavía; en " + lab(H.ent) + " llega la hipoteca principal.");
      out.innerHTML = h; if (CH.tipOn) CH.tipOn();
    }
    host.addEventListener("input", function (e) { if (/^q-/.test(e.target.id) && e.target.id !== "q-sel") run(); });
    host.addEventListener("change", function (e) { if (e.target.id === "q-sel") run(); });
    run();
  }

  function page(host, sub, S) {
    var B = base(S), act = "gastos";
    host.innerHTML = '<div class="phead"><small>Planes</small><h1>2027</h1><p>Un presupuesto realista del próximo año con lo que ya sabes de 2026, y cuánto ahorrarás cuando solo pagues la hipoteca.</p></div>';
    var box = document.createElement("div"); host.appendChild(box);
    if (act === "gastos") tabGastos(box, S, B); else if (act === "segunda") tabSegunda(box, S, B); else tabGastos(box, S, B);
    if (CH.tipOn) CH.tipOn();
  }

  function cuotas(S) {
    var B = base(S), n = 1, k; for (k = 0; k < S.cer; k++) if (B.mens[k] > 0) n++;
    var M27 = window.PLAN_MES_27, v27 = M27 && M27.gastos["Vivienda y hogar"] ? M27.gastos["Vivienda y hogar"][MENS] : null; if (v27) for (k = 0; k < M27.cerrado; k++) if (v27[k] > 0) n++;
    n = Math.min(24, n); return { pag: n, pend: 24 - n, pagado: 37400 + n * 2337.5, pendC: (24 - n) * 2337.5 };
  }
  function previs(S) { var B = base(S), R = calc(loadP(), B, S); R.B = B; return R; }
  return { planMes: planMes, fondo: fondo, t0: t0, previs: previs, cuotas: cuotas, total: total, page: page, model: model, loadH: loadH, saveH: saveH, loadP: loadP, ucEff: ucEff, ucGap: ucGap, needH: needH, qH: qH, MN: MN, PE: PE, GE: GE };
};
