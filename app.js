(function () {
  "use strict";
  var app = document.getElementById("app");
  var FIN = window.FIN, TR = window.TRAIN, MN = window.MENUS;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function eur(v, d) { return (v < 0 ? "-" : "") + Math.abs(v).toLocaleString("es-ES", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }) + " €"; }
  function n1(v) { return v == null ? "–" : String(v).replace(".", ","); }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function val(id) { return parseFloat(String(document.getElementById(id).value).replace(",", ".")) || 0; }
  function kpi(l, v, c) { return '<div class="kpi"><small>' + l + '</small><b class="' + (c || "") + '">' + v + "</b></div>"; }
  function foot(t) { return '<p class="foot">' + t + "</p>"; }

  // ---------- inicio ----------
  function home() {
    var c = FIN.cerrados, ing = sum(FIN.ingresos.slice(0, c)) / c, gas = sum(FIN.gastos.slice(0, c)) / c;
    var ex = TR.ex, up = ex.filter(function (e) { return e.obj[4] != null && e.obj[0] != null && e.obj[4] > e.obj[0]; }).length;
    var tot = MN.desayuno.length + MN.comida.length + MN.cena.length + MN.snack.length;
    app.innerHTML = '<div class="home"><h1>Panel personal</h1><p class="sub">Finanzas a largo plazo, entrenamiento y menús, con los datos de tu Drive.</p><div class="cards">' +
      '<a class="card" href="#/finanzas"><b>Finanzas</b><span class="big">' + eur(ing - gas) + '</span><p class="muted small">Diferencia media mensual entre ingresos y gastos (ene a sep 2026). Simuladores de hipoteca y jubilación.</p></a>' +
      '<a class="card" href="#/entrenamiento"><b>Entrenamiento</b><span class="big">' + ex.length + ' ejercicios</span><p class="muted small">' + esc(TR.plan) + '. ' + up + ' con subida de peso programada.</p></a>' +
      '<a class="card" href="caia/index.html"><b>CAIA Level I</b><span class="big">Estudio</span><p class="muted small">Temario con 221 lecciones, horas de estudio y resultados de test.</p></a>' +
      '<a class="card" href="#/menus"><b>Menús</b><span class="big">' + tot + ' recetas</span><p class="muted small">Catálogo por toma con macros y compositor del día frente a tu objetivo.</p></a></div>' +
      foot("Repositorio privado. Los datos proceden de tus hojas de Drive y se actualizan cuando se vuelven a cargar.") + "</div>";
  }

  // ---------- finanzas ----------
  function finanzas() {
    var c = FIN.cerrados, ing = sum(FIN.ingresos.slice(0, c)), gas = sum(FIN.gastos.slice(0, c)), dif = (ing - gas) / c, mx = Math.max.apply(null, FIN.ingresos.concat(FIN.gastos));
    var bars = FIN.meses.map(function (m, i) {
      return '<div class="m"><div class="pair"><div class="b i" style="height:' + (FIN.ingresos[i] / mx * 100) + '%" title="Ingresos ' + eur(FIN.ingresos[i]) + '"></div><div class="b g" style="height:' + (FIN.gastos[i] / mx * 100) + '%" title="Gastos ' + eur(FIN.gastos[i]) + '"></div></div><small>' + m + (i >= c ? "*" : "") + "</small></div>";
    }).join("");
    var gt = sum(FIN.grupos.map(function (g) { return g[1]; })), gmax = FIN.grupos[0][1];
    var hb = FIN.grupos.map(function (g) { return '<div class="hb"><span>' + esc(g[0]) + '</span><div class="t"><span style="width:' + (g[1] / gmax * 100) + '%"></span></div><em>' + eur(g[1]) + "</em></div>"; }).join("");
    var det = FIN.detalle.map(function (d) { return "<tr><td>" + esc(d[0]) + '</td><td class="num">' + eur(d[1]) + '</td><td class="num">' + eur(d[1] / 10) + "</td></tr>"; }).join("");
    var p = FIN.piso;
    app.innerHTML = '<h1>Finanzas</h1><p class="sub">' + esc(FIN.fuente) + "</p>" +
      '<div class="kpis">' + kpi("Ingresos medios al mes", eur(ing / c)) + kpi("Gastos medios al mes", eur(gas / c)) + kpi("Diferencia media al mes", eur(dif), dif >= 0 ? "pos" : "neg") + kpi("Tasa de ahorro", Math.round(dif / (ing / c) * 100) + " %") + kpi("Gastado en 2026 (hasta oct)", eur(sum(FIN.gastos))) + "</div>" +
      '<div class="grid2"><section class="card"><h2>Ingresos y gastos por mes</h2><div class="bars">' + bars + '</div><div class="legend"><span><i style="background:var(--brand)"></i>Ingresos</span><span><i style="background:var(--acc)"></i>Gastos</span></div><p class="muted small">* Octubre sin cerrar: los sueldos aún no están en la hoja. Las medias usan enero a septiembre.</p></section>' +
      '<section class="card"><h2>Gasto por grupo (ene a oct)</h2>' + hb + '<p class="muted small">Total ' + eur(gt) + ". La vivienda incluye las mensualidades de la compra y el alquiler.</p></section></div>" +
      '<h2 style="margin-top:22px">Mayores partidas</h2><div class="table-wrap"><table><thead><tr><th>Partida</th><th class="num">Total ene a oct</th><th class="num">Media mensual</th></tr></thead><tbody>' + det + "</tbody></table></div>" +
      '<h1 style="margin-top:30px;font-size:22px">Planificación a largo plazo</h1>' +
      '<div class="grid2"><section class="card"><h2>Piso 17G: financiación</h2><p class="muted small">' + esc(p.regimen) + ". Contrato firmado el " + esc(p.firma) + ". Entrega prevista: " + esc(p.entrega) + ". Efectivo disponible: " + eur(p.efectivo) + ".</p>" +
      '<div class="form"><div><label for="hi">Importe de la hipoteca (€)</label><input id="hi" inputmode="decimal" value="' + p.hipoteca + '"></div><div><label for="hy">Plazo (años)</label><input id="hy" inputmode="decimal" value="25"></div><div><label for="hr">Tipo de interés anual (%)</label><input id="hr" inputmode="decimal" value="2,5"></div></div>' +
      '<div class="result" id="hout"></div><p class="muted small">El plazo y el tipo son supuestos editables, no datos de una oferta. El colchón parte de tu cálculo (' + eur(p.colchon) + " con " + eur(p.hipoteca) + " de hipoteca) y se mueve euro a euro con el importe.</p></section>" +
      '<section class="card"><h2>Jubilación en ' + esc(FIN.jubilacion.destino) + '</h2><p class="muted small">Edad actual ' + FIN.jubilacion.edadActual + ", objetivo de retiro " + FIN.jubilacion.edadRetiro + ". Resultado en euros de hoy (descontada la inflación).</p>" +
      '<div class="form"><div><label for="ja">Capital invertido hoy (€)</label><input id="ja" inputmode="decimal" value="0"></div><div><label for="jm">Aportación mensual (€)</label><input id="jm" inputmode="decimal" value="500"></div><div><label for="jr">Rentabilidad anual (%)</label><input id="jr" inputmode="decimal" value="5"></div><div><label for="jf">Inflación anual (%)</label><input id="jf" inputmode="decimal" value="2"></div><div><label for="je">Edad de retiro</label><input id="je" inputmode="decimal" value="' + FIN.jubilacion.edadRetiro + '"></div></div>' +
      '<div class="result" id="jout"></div><p class="muted small">Capital y aportación son supuestos tuyos de partida, edítalos. Renta mensual con la regla del 4% anual. Es una proyección, no una garantía.</p></section></div>' +
      '<div class="note">Tu objetivo para Grecia depende de cuánto puedas aportar mientras sigues pagando la vivienda. Prueba cuánto cambia el resultado con 300, 500 o 800 € al mes.</div>';
    function mort() {
      var P = val("hi"), n = val("hy") * 12, r = val("hr") / 100 / 12, cuota = r ? P * r / (1 - Math.pow(1 + r, -n)) : (n ? P / n : 0);
      document.getElementById("hout").innerHTML = "Cuota mensual: <b>" + eur(cuota, 0) + "</b> · Intereses totales: " + eur(cuota * n - P) + " · Colchón tras la escritura: " + eur(p.colchon + (P - p.hipoteca)) + " · Cuota sobre ingresos medios: " + Math.round(cuota / (ing / c) * 100) + " %";
    }
    function jub() {
      var K = val("ja"), A = val("jm"), nom = val("jr") / 100, inf = val("jf") / 100, ed = val("je"), rr = (1 + nom) / (1 + inf) - 1, rm = Math.pow(1 + rr, 1 / 12) - 1;
      function fv(age) { var n = Math.max(0, (age - FIN.jubilacion.edadActual) * 12); return K * Math.pow(1 + rm, n) + (rm ? A * (Math.pow(1 + rm, n) - 1) / rm : A * n); }
      var cap = fv(ed), rows = [40, 50, 60, ed].filter(function (a, i, x) { return a > FIN.jubilacion.edadActual && x.indexOf(a) === i; }).sort(function (a, b) { return a - b; }).map(function (a) { return "<tr><td>" + a + ' años</td><td class="num">' + eur(fv(a)) + "</td></tr>"; }).join("");
      document.getElementById("jout").innerHTML = "Capital a los " + ed + ": <b>" + eur(cap) + "</b> · Renta mensual al 4%: <b>" + eur(cap * 0.04 / 12) + '</b><div class="table-wrap" style="margin-top:8px"><table><tbody>' + rows + "</tbody></table></div>";
    }
    ["hi", "hy", "hr"].forEach(function (id) { document.getElementById(id).addEventListener("input", mort); });
    ["ja", "jm", "jr", "jf", "je"].forEach(function (id) { document.getElementById(id).addEventListener("input", jub); });
    mort(); jub();
  }

  // ---------- entrenamiento ----------
  var TS = { s: null, up: false };
  function entrenamiento() {
    var ex = TR.ex, ses = [];
    ex.forEach(function (e) { if (ses.indexOf(e.s) < 0) ses.push(e.s); });
    if (!TS.s) TS.s = ses[0];
    var up = ex.filter(function (e) { return e.obj[0] != null && e.obj[4] != null && e.obj[4] > e.obj[0]; }).length, reg = ex.filter(function (e) { return e.hecho[0].some(function (x) { return x != null; }); }).length;
    app.innerHTML = "<h1>Entrenamiento</h1><p class=\"sub\">" + esc(TR.plan) + ". Fuente: tu hoja de Drive (pestaña Registro).</p>" +
      '<div class="kpis">' + kpi("Ejercicios en el plan", ex.length) + kpi("Con subida programada", up) + kpi("Con series registradas", reg) + kpi("Sesiones", ses.length) + "</div>" +
      '<div class="tabs" id="tt">' + ses.map(function (s) { var d = ex.filter(function (e) { return e.s === s; })[0].d; return '<button type="button" data-s="' + esc(s) + '" aria-pressed="' + (TS.s === s) + '">' + esc(s) + " · " + esc(d) + "</button>"; }).join("") + "</div>" +
      '<label style="max-width:260px"><input type="checkbox" id="tup" style="width:auto;margin-right:6px"' + (TS.up ? " checked" : "") + '>Solo ejercicios con subida programada</label><div id="tb" style="margin-top:10px"></div>' +
      '<div class="note">Peso objetivo por semana (S1 a S5) en kg. En naranja, la semana en la que sube. Una serie solo cuenta como hecha si tiene peso anotado en tu hoja; hoy solo hay series registradas de la semana 1. Si alguna vez no coinciden los días con tu rutina real, dímelo y lo ajusto.</div>';
    function draw() {
      var rows = ex.filter(function (e) { return e.s === TS.s && (!TS.up || (e.obj[0] != null && e.obj[4] != null && e.obj[4] > e.obj[0])); });
      document.getElementById("tb").innerHTML = '<div class="table-wrap"><table><thead><tr><th>Ejercicio</th><th>Series</th><th class="num">Base</th><th class="num">S1</th><th class="num">S2</th><th class="num">S3</th><th class="num">S4</th><th class="num">S5</th><th class="num">Mejor</th><th>Hecho sem. 1</th><th>Nota</th></tr></thead><tbody>' +
        rows.map(function (e) {
          var h = e.hecho[0].filter(function (x) { return x != null; });
          return "<tr><td><b>" + esc(e.n) + "</b>" + (e.w ? ' <span class="chip w">técnica</span>' : "") + "</td><td>" + esc(e.ser) + '</td><td class="num">' + (e.b && !isNaN(parseFloat(e.b)) ? n1(parseFloat(e.b)) : esc(e.b || "–")) + "</td>" +
            e.obj.map(function (o, i) { var u = i > 0 && o != null && e.obj[i - 1] != null && o > e.obj[i - 1]; return '<td class="num">' + (o == null ? "–" : (u ? '<span class="chip up">' + n1(o) + "</span>" : n1(o))) + "</td>"; }).join("") +
            '<td class="num">' + n1(e.best) + "</td><td>" + (h.length ? h.map(n1).join(" · ") : '<span class="muted">sin registro</span>') + '</td><td class="small muted">' + esc(e.nota) + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }
    document.querySelectorAll("#tt button").forEach(function (b) { b.addEventListener("click", function () { TS.s = b.getAttribute("data-s"); entrenamiento(); }); });
    document.getElementById("tup").addEventListener("change", function (ev) { TS.up = ev.target.checked; draw(); });
    draw();
  }

  // ---------- menús ----------
  var MS = { t: "desayuno", q: "", o: "todas", sort: "k", dir: 1 };
  var TOMAS = [["desayuno", "Desayunos"], ["comida", "Comidas"], ["cena", "Cenas"], ["snack", "Snacks"], ["otras", "Otras recetas"]];
  var OBJ = { k: 2400, p: 185 };
  function menus() {
    app.innerHTML = "<h1>Menús</h1><p class=\"sub\">Catálogo de tu hoja Ideas_Comidas_Catalogo, por tipo de toma.</p>" +
      '<section class="card"><h2>Compositor del día</h2><p class="muted small">Elige una receta por toma y mira cuánto te falta para el objetivo (mínimo ' + OBJ.k + " kcal y unos " + OBJ.p + " g de proteína).</p><div class=\"form\" id=\"comp\"></div><div id=\"cout\" class=\"result\"></div></section>" +
      '<div class="note small">Reglas que usas: ternera un día a la semana, pasta o arroz un día a la semana, atún siempre fresco y no repetir tortilla en desayuno y cena el mismo día.</div>' +
      '<div class="tabs" id="mt">' + TOMAS.map(function (t) { return '<button type="button" data-t="' + t[0] + '" aria-pressed="' + (MS.t === t[0]) + '">' + t[1] + "</button>"; }).join("") + "</div><div id=\"mb\"></div>";
    var sel = ["desayuno", "comida", "cena", "snack"].map(function (k, i) {
      return '<div><label for="c' + i + '">' + k.charAt(0).toUpperCase() + k.slice(1) + '</label><select id="c' + i + '"><option value="">(ninguna)</option>' + MN[k].filter(function (r) { return r.k != null; }).map(function (r, j) { return '<option value="' + j + '">' + esc(r.r.length > 70 ? r.r.slice(0, 70) + "…" : r.r) + " (" + r.k + " kcal)</option>"; }).join("") + "</select></div>";
    }).join("");
    document.getElementById("comp").innerHTML = sel;
    function comp() {
      var k = 0, p = 0, c = 0, g = 0;
      ["desayuno", "comida", "cena", "snack"].forEach(function (key, i) { var v = document.getElementById("c" + i).value; if (v !== "") { var r = MN[key].filter(function (x) { return x.k != null; })[+v]; k += r.k; p += r.p || 0; c += r.c || 0; g += r.g || 0; } });
      document.getElementById("cout").innerHTML = "<b>" + Math.round(k) + " kcal</b> · P " + Math.round(p) + " g · HC " + Math.round(c) + " g · G " + Math.round(g) + " g" +
        '<div class="meter' + (k > OBJ.k * 1.1 ? " over" : "") + '"><span style="width:' + Math.min(100, k / OBJ.k * 100) + '%"></span></div><div class="small muted">Kcal ' + Math.round(k / OBJ.k * 100) + " % del objetivo · te faltan " + Math.max(0, OBJ.k - Math.round(k)) + " kcal y " + Math.max(0, OBJ.p - Math.round(p)) + " g de proteína</div>";
    }
    for (var i = 0; i < 4; i++) document.getElementById("c" + i).addEventListener("change", comp);
    comp();
    function draw() {
      var b = document.getElementById("mb");
      if (MS.t === "otras") {
        var q = MS.q.toLowerCase(), rows = MN.otras.filter(function (r) { return !q || r.r.toLowerCase().indexOf(q) >= 0; });
        b.innerHTML = '<div class="tools"><div class="search"><label for="mq">Buscar</label><input id="mq" type="search" value="' + esc(MS.q) + '"></div></div><div class="table-wrap"><table><thead><tr><th>Receta</th><th>Tiempo</th><th>Raciones</th><th>Enlace</th></tr></thead><tbody>' + rows.map(function (r) { return "<tr><td><b>" + esc(r.r) + "</b></td><td>" + esc(r.t) + "</td><td>" + esc(r.ra) + "</td><td>" + (/^https:\/\//.test(r.u) ? '<a href="' + esc(r.u) + '" target="_blank" rel="noopener">Receta</a>' : "") + "</td></tr>"; }).join("") + "</tbody></table></div><p class=\"muted small\">Estas recetas no tienen macros calculados en tu hoja.</p>";
        document.getElementById("mq").addEventListener("input", function (e) { MS.q = e.target.value; var pos = e.target.selectionStart; draw(); var x = document.getElementById("mq"); x.focus(); x.setSelectionRange(pos, pos); });
        return;
      }
      var all = MN[MS.t], opts = ["todas"]; all.forEach(function (r) { if (r.o && opts.indexOf(r.o) < 0) opts.push(r.o); });
      var q2 = MS.q.toLowerCase(), list = all.filter(function (r) { return (MS.o === "todas" || r.o === MS.o) && (!q2 || r.r.toLowerCase().indexOf(q2) >= 0); });
      list = list.slice().sort(function (a, b2) { var x = a[MS.sort], y = b2[MS.sort]; if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1; return MS.sort === "r" ? MS.dir * String(x).localeCompare(y, "es") : MS.dir * (x - y); });
      function th(k, l, c) { return '<th class="' + (c || "") + '"><button type="button" data-k="' + k + '">' + l + (MS.sort === k ? (MS.dir > 0 ? " ↑" : " ↓") : "") + "</button></th>"; }
      b.innerHTML = '<div class="tools"><div class="search"><label for="mq">Buscar</label><input id="mq" type="search" value="' + esc(MS.q) + '"></div><div><label for="mo">Opción</label><select id="mo">' + opts.map(function (o) { return '<option value="' + esc(o) + '"' + (o === MS.o ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("") + "</select></div></div>" +
        '<div class="table-wrap"><table><thead><tr>' + th("r", "Receta") + "<th>Opción</th><th>Fuente</th>" + th("k", "Kcal", "num") + th("p", "Prot.", "num") + th("c", "HC", "num") + th("g", "Grasa", "num") + "<th>Enlace</th></tr></thead><tbody>" +
        list.map(function (r) { var long = r.r.length > 150; return "<tr><td>" + (long ? "<details><summary>" + esc(r.r.slice(0, 110)) + "…</summary>" + esc(r.r) + "</details>" : esc(r.r)) + '</td><td><span class="chip">' + esc(r.o) + '</span></td><td class="small muted">' + esc(r.f) + '</td><td class="num">' + n1(r.k) + '</td><td class="num">' + n1(r.p) + '</td><td class="num">' + n1(r.c) + '</td><td class="num">' + n1(r.g) + "</td><td>" + (/^https:\/\//.test(r.u) ? '<a href="' + esc(r.u) + '" target="_blank" rel="noopener">Ver</a>' : "") + "</td></tr>"; }).join("") + "</tbody></table></div><p class=\"muted small\">" + list.length + " recetas. s/d: sin dato en tu hoja.</p>";
      document.getElementById("mq").addEventListener("input", function (e) { MS.q = e.target.value; var pos = e.target.selectionStart; draw(); var x = document.getElementById("mq"); x.focus(); x.setSelectionRange(pos, pos); });
      document.getElementById("mo").addEventListener("change", function (e) { MS.o = e.target.value; draw(); });
      b.querySelectorAll("th button").forEach(function (x) { x.addEventListener("click", function () { var k = x.getAttribute("data-k"); if (MS.sort === k) MS.dir = -MS.dir; else { MS.sort = k; MS.dir = k === "r" ? 1 : -1; } draw(); }); });
    }
    document.querySelectorAll("#mt button").forEach(function (x) { x.addEventListener("click", function () { MS.t = x.getAttribute("data-t"); MS.o = "todas"; MS.q = ""; document.querySelectorAll("#mt button").forEach(function (y) { y.setAttribute("aria-pressed", y === x); }); draw(); }); });
    draw();
  }

  function route() {
    var h = (location.hash || "#/").replace(/^#\/?/, "").split("/")[0] || "";
    document.querySelectorAll("nav a").forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-n") === h); });
    window.scrollTo(0, 0);
    if (h === "finanzas") finanzas(); else if (h === "entrenamiento") entrenamiento(); else if (h === "menus") menus(); else home();
  }
  window.addEventListener("hashchange", route);
  route();
})();
