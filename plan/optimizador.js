/* 2027 › Optimizador: tope de gasto de cada mes para poder invertir lo que quieres, a partir de lo que pasó en 2026.
   Previsión de cada partida = su gasto en ese mes de 2026 con los supuestos de 2027. Suelo = su tercer mes más bajo de 2026 (algo que ya has hecho).
   El recorte se reparte entre las partidas ajustables en proporción a lo que cada una puede bajar. Vivienda, suministros, salud y fijos no se tocan. */
window.PlanOptimizador = function (U, PY) {
  "use strict";
  var esc = U.esc, eur = U.eur, pc = U.pc, sum = U.sum;
  var NOM = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  var AJ = ["Viajes", "Restaurantes", "Supermercado", "Ropa", "Peluquería", "Cosmética", "Láser", "Tatuajes", "Gasolina", "Transporte público", "Suscripciones", "Otras del hogar", "Hogar y mantenimiento", "Cursos", "Libros", "Regalos y celebraciones", "Tecnología"];
  var KEY = "plan_opt27", Q = U.store(KEY, null) || {};
  if (Q.m == null) { var h0 = new Date(); Q.m = h0.getFullYear() === 2027 ? h0.getMonth() : 0; }
  if (Q.modo !== "ano") Q.modo = "mes";

  function calcula(S26, S27) {
    var R = PY.previs(S26), P = PY.loadP(), B = R.B, O = Q.o != null ? Q.o : Math.round(P.cart + P.eme), cer = S27 ? S27.cer : 0, L = [], M = [], m;
    var pg = P.pre ? P.pre.gastos : null, LP = S26.partidas.slice();
    if (pg) S26.grupos.forEach(function (g, gi) { Object.keys(pg[g] || {}).forEach(function (n) { if (!LP.some(function (p) { return p.n === n; })) LP.push({ n: n, g: g, gi: gi, v: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }); }); });
    LP.forEach(function (p) {
      if (p.n === "Mensualidades vivienda" || p.n === "Alquiler") return;
      var inf = pg ? 1 + P.infl / 100 : B.g[p.gi].t ? R.gr[p.gi].ann / B.g[p.gi].t : 1, s = p.v.slice().sort(function (a, b) { return a - b; }), aj = AJ.indexOf(p.n) >= 0, suelo = Math.max(0, s[2]) * inf, real = S27 ? S27.partidas.filter(function (x) { return x.n === p.n; })[0] : null;
      var v = pg ? ((pg[p.g] || {})[p.n] || p.v.map(function () { return 0; })) : p.v.map(function (x, k) { var b = B.g[p.gi].v[k]; return b > 0 ? x * R.gr[p.gi].v[k] / b : 0; });
      L.push({ n: p.n, a: p.v, med: sum(p.v) / 12, v: v, aj: aj, red: v.map(function (x) { return aj ? Math.max(0, x - suelo) : 0; }), rec: [], real: real ? real.v : null });
    });
    for (m = 0; m < 12; m++) M.push({ m: m, a: S26.gas[m], ing: R.ing[m], prev: R.gas[m], red: sum(L.map(function (p) { return p.red[m]; })), cer: m < cer, hay: S27 && m < S27.ult, ri: S27 ? S27.ing[m] : 0, rg: S27 ? S27.gas[m] : 0 });
    /* hueco de cada mes, o del año entero repartido entre los meses que quedan */
    var hueco = -sum(M.map(function (o) { return (o.cer ? o.ri - o.rg : o.ing - o.prev) - O; })), posible = sum(M.map(function (o) { return o.cer ? 0 : o.red; })), lam = posible > 0 ? Math.max(0, Math.min(1, hueco / posible)) : 0;
    M.forEach(function (o) {
      var falta = Math.max(0, O - (o.ing - o.prev)), k = Q.modo === "ano" ? (o.cer ? 0 : lam) : (o.red > 0 ? Math.min(1, falta / o.red) : 0);
      L.forEach(function (p) { p.rec[o.m] = p.red[o.m] * k; });
      o.rec = o.red * k; o.tope = o.prev - o.rec; o.inv = o.cer ? o.ri - o.rg : o.ing - o.tope; o.dif = o.inv - O;
    });
    return { L: L, M: M, O: O, P: P, hueco: hueco, posible: posible };
  }

  function seg(k, lab, opts, cur) { return '<div class="cg"><small>' + lab + '</small><div class="seg" role="group" aria-label="' + lab + '">' + opts.map(function (o) { var on = String(o[0]) === String(cur); return '<button type="button" data-o="' + k + '" data-v="' + o[0] + '" aria-pressed="' + on + '" class="' + (on ? "on" : "") + '">' + o[1] + "</button>"; }).join("") + "</div></div>"; }
  function tabla(cols, rows, foot, cls) { return '<div class="table-wrap" data-nocx="1"><table class="p27 ' + (cls || "") + '"><thead><tr>' + cols.map(function (c, i) { return "<th" + (i ? ' class="num"' : "") + ">" + c + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.map(function (r) { return "<tr" + (r.at || "") + ">" + r.c.map(function (c, i) { return "<td" + (i ? ' class="num"' : "") + ">" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody>" + (foot ? "<tfoot><tr>" + foot.map(function (c, i) { return "<th" + (i ? ' class="num"' : "") + ">" + c + "</th>"; }).join("") + "</tr></tfoot>" : "") + "</table></div>"; }
  function baja(v) { return v > 0.5 ? '<span class="neg">−' + eur(v) + "</span>" : "-"; }
  function frente(d) { return Math.abs(d) < 0.5 ? '<span class="pos">justo</span>' : d > 0 ? '<span class="pos">sobran ' + eur(d) + "</span>" : '<span class="neg">faltan ' + eur(-d) + "</span>"; }
  function lista(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " y " + a[a.length - 1]; }

  function monta(S26, S27) {
    var C = {}; ["a", "b", "c", "d"].forEach(function (k) { C[k] = document.createElement("div"); C[k].className = "card"; });
    function pinta() {
      var D = calcula(S26, S27), M = D.M, L = D.L, O = D.O, o = M[Q.m], nom = NOM[Q.m], ult = S27 ? S27.ult : 0;
      var ops = [2000, 2500, 3000, Math.round(D.P.cart + D.P.eme), O].filter(function (x, i, t) { return t.indexOf(x) === i; }).sort(function (a, b) { return a - b; });
      var rec = sum(M.map(function (x) { return x.rec; })), pend = M.filter(function (x) { return !x.cer; }), recP = sum(pend.map(function (x) { return x.rec; })), enA = pend.length < 12 ? " en lo que queda de año" : " en el año", no = pend.filter(function (x) { return x.dif < -0.5; }), tot = sum(M.map(function (x) { return x.dif; })), f;
      if (Q.modo === "mes") f = "Para invertir <b>" + eur(O) + "</b> todos los meses hay que recortar <b>" + eur(recP) + "</b>" + enA + "." + (no.length ? " Ni así " + (no.length > 1 ? "llegan " : "llega ") + lista(no.map(function (x) { return NOM[x.m].toLowerCase(); })) + ": ahí tira de lo que sobra otros meses o aporta menos." : " Con esos topes llegas todos los meses.") + " Con ellos el año termina " + (tot >= 0 ? "con " + eur(tot) + " de sobra." : "a falta de " + eur(-tot) + ".");
      else f = D.hueco <= 0.5 ? "Invirtiendo <b>" + eur(O) + "</b> al mes el año ya cuadra sin recortar: sobran " + eur(-D.hueco) + "." : "Para invertir <b>" + eur(O) + "</b> al mes de media hay que recortar <b>" + eur(recP) + "</b>" + enA + ", en la misma proporción todos los meses." + (tot < -0.5 ? " No basta: faltarían " + eur(-tot) + "." : " Los meses flojos se pagan con los buenos, así que necesitas algo de efectivo por medio.");
      C.a.innerHTML = '<div class="chead"><h2>Optimizador de cada mes</h2></div><div class="ctl octl">' + seg("o", "Quieres invertir al mes", ops.map(function (x) { return [x, eur(x)]; }), O) + seg("modo", "Cuadrar", [["mes", "Cada mes por separado"], ["ano", "El año entero"]], Q.modo) + '</div><p class="pyf">' + f + "</p>" +
        tabla(["Mes", "Gastaste en 2026", "Previsto 2027", "Recorte", "Tope de gasto"].concat(ult ? ["Gasto real"] : [], ["Puedes invertir", "Frente a tu objetivo"]), M.map(function (x) {
          return { at: ' data-mes="' + x.m + '"' + (x.m === Q.m ? ' class="osel"' : ""), c: ['<button type="button" class="obt" data-o="m" data-v="' + x.m + '">' + NOM[x.m] + "</button>", eur(x.a), eur(x.prev), baja(x.rec), "<b>" + eur(x.tope) + "</b>"].concat(ult ? [x.hay ? '<span class="' + (x.rg > x.tope + 0.5 ? "neg" : "pos") + '">' + eur(x.rg) + "</span>" : "-"] : [], [eur(x.inv), frente(x.dif)]) };
        }), ["Año", eur(sum(S26.gas)), eur(sum(M.map(function (x) { return x.prev; }))), baja(rec), eur(sum(M.map(function (x) { return x.tope; })))].concat(ult ? [eur(sum(S27.gas.slice(0, ult)))] : [], [eur(sum(M.map(function (x) { return x.inv; }))), frente(tot)]), "otb") +
        '<p class="muted small cn">Pulsa un mes para ver sus partidas. Previsto = ' + (D.P.pre ? "tu presupuesto de 2027" : "lo que gastaste ese mes de 2026 con la subida de precios y tus pagos de 2027") + '. ' + (S27 && S27.cer ? "En los meses cerrados, lo que puedes invertir es lo real: ingresos menos gastos." : "Cuando se cierre un mes saldrá al lado el gasto real.") + "</p>";

      var A = L.filter(function (p) { return p.aj && (p.v[Q.m] > 0.5 || p.a[Q.m] > 0.5 || (ult > Q.m && p.real && p.real[Q.m] > 0.5)); }).sort(function (a, b) { return b.rec[Q.m] - a.rec[Q.m] || b.v[Q.m] - a.v[Q.m]; });
      var va = sum(A.map(function (p) { return p.v[Q.m]; })), fijo = o.prev - va, aa = sum(A.map(function (p) { return p.a[Q.m]; })), ra = sum(A.map(function (p) { return p.real ? p.real[Q.m] : 0; })), hay = ult > Q.m;
      function fila(n, a, me, v, r, real) { return [n, eur(a), me, eur(v), baja(r), "<b>" + eur(v - r) + "</b>"].concat(hay ? [eur(real)] : []); }
      var medF = sum(S26.gas) / 12 - sum(A.map(function (p) { return p.med; }));
      C.b.innerHTML = '<div class="chead"><h2>' + nom + ": tope de cada partida</h2></div>" + tabla(["Partida", nom + " de 2026", "Media al mes en 2026", "Previsto 2027", "Recorte", "Tope"].concat(hay ? ["Real"] : []), A.map(function (p) { return { c: fila(esc(p.n), p.a[Q.m], eur(p.med), p.v[Q.m], p.rec[Q.m], p.real ? p.real[Q.m] : 0) }; }).concat([{ at: ' class="ofi"', c: fila("Piso, alquiler, suministros, salud y otros fijos", S26.gas[Q.m] - aa, eur(medF), fijo, 0, o.rg - ra) }]),
        fila("Total de " + nom.toLowerCase(), o.a, eur(sum(S26.gas) / 12), o.prev, o.rec, o.rg).map(function (x) { return String(x).replace(/<\/?b>/g, ""); }), "otp") + '<p class="muted small cn">Ningún tope baja de tu tercer mes más barato de 2026 en esa partida: es algo que ya has hecho. El recorte se reparte según lo que puede bajar cada una.</p>';

      /* lectura del mes con lo que pasó en 2026 */
      var T = [], pun = L.filter(function (p) { return !p.aj && p.a[Q.m] > 200 && p.a[Q.m] > 0.4 * sum(p.a); }), alto = L.filter(function (p) { return p.aj && p.a[Q.m] > 100 && p.a[Q.m] > 1.5 * p.med; }).sort(function (a, b) { return (b.a[Q.m] - b.med) - (a.a[Q.m] - a.med); });
      var ord = S26.gas.slice().sort(function (a, b) { return b - a; }).indexOf(S26.gas[Q.m]) + 1;
      T.push("En 2026 fue tu " + ["", "segundo ", "tercer ", "cuarto ", "quinto ", "sexto "][ord <= 6 ? ord - 1 : 12 - ord] + "mes de " + (ord <= 6 ? "más" : "menos") + " gasto" + ": " + eur(o.a) + ", " + eur(Math.abs(o.a - sum(S26.gas) / 12)) + (o.a >= sum(S26.gas) / 12 ? " por encima" : " por debajo") + " de tu media.");
      alto.slice(0, 3).forEach(function (p) { T.push(esc(p.n) + ": " + eur(p.a[Q.m]) + ", frente a una media de " + eur(p.med) + " al mes."); });
      pun.forEach(function (p) { T.push("Puntual: " + esc(p.n) + ", " + eur(p.a[Q.m]) + (D.P.pre ? ". En tu presupuesto de este año has puesto " + eur(p.v[Q.m]) + " ese mes." : ". La previsión lo repite; si no vuelve, te ahorras " + eur(p.v[Q.m]) + " sin recortar nada.")); });
      if (o.cer) T.push("Mes cerrado: gastaste " + eur(o.rg) + " y el tope era " + eur(o.tope) + ".");
      else if (o.dif < -0.5 && Q.modo === "mes") T.push("Recortando todo lo que se puede aún faltan " + eur(-o.dif) + ": este mes invierte " + eur(Math.max(0, o.inv)) + " o completa con lo que sobre otros meses.");
      else if (o.rec < 0.5) T.push("No hace falta recortar: sobran " + eur(o.dif) + ", que puedes guardar para los meses malos.");
      C.c.innerHTML = '<div class="chead"><h2>Qué dice 2026 de ' + nom.toLowerCase() + '</h2></div><ul class="ins">' + T.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>";

      var Y = L.map(function (p) { return { n: p.n, r: sum(p.rec), v: sum(p.v) }; }).filter(function (p) { return p.r > 0.5; }).sort(function (a, b) { return b.r - a.r; }).slice(0, 8), mx = Y.length ? Y[0].r : 1;
      C.d.innerHTML = '<div class="chead"><h2>De dónde sale el recorte del año</h2></div>' + (Y.length ? Y.map(function (p) { return '<div class="hb odb" tabindex="0" data-tip="' + esc(p.n) + ": previsto " + eur(p.v) + ", recorte " + eur(p.r) + '"><span>' + esc(p.n) + '</span><div class="t"><span style="width:' + Math.max(1, p.r / mx * 100).toFixed(1) + '%;background:#a3173f"></span></div><b>' + eur(p.r) + " · " + pc(p.r / p.v * 100, 0) + "</b></div>"; }).join("") + '<p class="muted small cn">En euros y en porcentaje de lo previsto en esa partida' + (Y.length === 8 ? "; las ocho mayores" : "") + ".</p>" : '<p class="muted small cn">Con este objetivo no hace falta recortar nada.</p>');
    }
    function clic(e) {
      var b = e.target.closest("[data-o]"), t = b ? null : e.target.closest("[data-mes]"), k = b ? b.getAttribute("data-o") : t ? "m" : ""; if (!k) return;
      var v = b ? b.getAttribute("data-v") : t.getAttribute("data-mes"); Q[k] = k === "modo" ? v : +v; U.save(KEY, Q); pinta();
      if (b) { var n = C.a.querySelector('[data-o="' + k + '"][data-v="' + v + '"]'); if (n) n.focus({ preventScroll: true }); }
    }
    C.a.addEventListener("click", clic); pinta();
    return { C: C, pinta: pinta };
  }
  return { monta: monta, calcula: calcula };
};
