/* Vivienda: una calculadora (hipoteca, ayuda de los padres y cartera) con cuotas y porcentajes sobre los ingresos.
   Usa el modelo único de proyeccion.js (model con overrides), así que todo cuadra con Patrimonio y Próximos años. */
window.PlanVivienda = function (U, PY) {
  "use strict";
  var esc = U.esc, eur = U.eur, pc = U.pc, sum = U.sum, store = U.store, save = U.save, CH = U.charts;
  var MN = PY.MN, qH = PY.qH, PE = PY.PE, GE = PY.GE, PRECIO = 374000;
  var C_POS = "#17897a", C_NEG = "#c2570f", C_A = "#2b5fb3", C_G = "#dd9a22", C_V = "#6a4ce2", C_GR = "#9aa3b2", C_B = "#c8553d", C_AL = "#a98af0";
  var OC = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac"];
  var S = null;
  function at(s) { return esc(s).replace(/\n/g, "&#10;"); }
  function num(id) { var e = document.getElementById(id); return e ? (parseFloat(String(e.value).replace(",", ".")) || 0) : 0; }
  function field(id, label, val, hint) { return '<div><label for="' + id + '">' + label + '</label><input id="' + id + '" inputmode="decimal" value="' + esc(val) + '"' + (hint ? ' title="' + esc(hint) + '"' : "") + "></div>"; }
  function card(title, body, note, ctl) { return '<div class="card"><div class="chead"><h2>' + title + '</h2><div class="ctl">' + (ctl || "") + "</div></div>" + body + (note ? '<p class="muted small cn">' + note + "</p>" : "") + "</div>"; }
  function lab(i) { return MN[i % 12] + " " + (2027 + Math.floor(i / 12)); }
  function selMes(id, label, val, n) { var o = "", i; for (i = 0; i < n; i++) o += '<option value="' + i + '"' + (i === val ? " selected" : "") + ">" + lab(i) + "</option>"; return '<div><label for="' + id + '">' + label + '</label><select id="' + id + '">' + o + "</select></div>"; }
  function dot(k) { return '<span style="color:' + (k === 2 ? C_POS : k === 1 ? "#b97800" : C_NEG) + ';font-weight:700">' + (k === 2 ? "✓" : k === 1 ? "!" : "✗") + "</span> "; }
  function f1(v) { return String(v).replace(".", ","); }

  function escList() {
    var E = store("plan_esc27", null);
    if (!E || !E.length) E = [{ n: "Padres y banco", cb: 150000, tae: 3.65, pl: 25, cf: 100000, pf: 5 }, { n: "Solo banco", cb: 250000, tae: 3.65, pl: 30, cf: 0, pf: 5 }, { n: "Padres a 10 años", cb: 200000, tae: 3.65, pl: 25, cf: 50000, pf: 10 }];
    /* los tres ejemplos del principio se nombran como las demás, con importe y plazo */
    E.forEach(function (x) { if (["Padres y banco", "Solo banco", "Padres a 10 años"].indexOf(x.n) >= 0) x.n = nombre(x); });
    return E;
  }
  function nombre(x) { return x.cf ? "Padres " + eur(x.cf) + " en " + x.pf + " años" : "Solo banco a " + x.pl + " años"; }

  function contrato() {
    var P = PY.loadP(), H = PY.loadH(), cq = PY.cuotas(S), e = H.ent, hasta = S.M && S.M.nombres ? S.M.nombres[S.cer - 1].slice(0, 3) + " 2026" : "hoy";
    var ev = [["Nov 2025", "Reserva y firma del contrato: " + eur(37400), 1], ["Dic 2025 a " + hasta, cq.pag + " cuotas pagadas de " + eur(2337.5) + " = " + eur(cq.pag * 2337.5), 1]];
    if (cq.pend) ev.push(["Hasta " + lab(P.mm - 1), cq.pend + " cuotas pendientes = " + eur(cq.pendC), 0]);
    ev.push(["Jun 2027", "Fin de obra previsto en el contrato (2.º trimestre de 2027)", 0], ["Sep 2027", "Entrega prevista, unos tres meses después. La promotora puede adelantarla o retrasarla seis meses, con el 1.er trimestre de 2028 como máximo. Desde el aviso tienes 30 días para la hipoteca y las llaves", 0], [lab(e), "Escritura (" + eur(PE) + ") y gastos (~" + eur(GE) + ")" + (+H.xt ? " y otros (" + eur(+H.xt) + ")" : ""), 0]);
    return '<details class="how"><summary>Pagos y fechas del contrato: pagado ' + eur(cq.pagado) + ", falta " + eur(cq.pendC + NEED) + '</summary><div class="table-wrap"><table data-nocx="1"><thead><tr><th>Cuándo</th><th>Qué pasa</th><th>Estado</th></tr></thead><tbody>' + ev.map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td><td>" + (r[2] ? dot(2) + "Hecho" : "Pendiente") + "</td></tr>"; }).join("") + '</tbody></table></div><p class="muted small cn">Según el contrato, los gastos de escritura, registro, AJD e IVA son tuyos; plusvalía y obra nueva los paga la promotora. Para recibir las llaves también hay que tener pagados los cambios pactados y los anticipos de la comunidad: ponlos en «Fechas y otros gastos».' + (e < P.mm - 1 ? " Ojo: el contrato exige tener pagado todo el precio para recibir las llaves, así que si escrituras antes de " + lab(P.mm - 1) + " las " + (P.mm - 1 - e) + " cuotas que queden (" + eur((P.mm - 1 - e) * 2337.5) + ") hay que adelantarlas junto a la escritura." : "") + "</p></details>";
  }

  function sameOpt(e) { var H = PY.loadH(); return e.cb === H.cap && e.tae === H.tae && e.pl === H.plazo && e.cf === H.capA && e.pf === H.plazoA; }
  function applyOpt(e) { var H2 = PY.loadH(); H2.cap = e.cb; H2.tae = e.tae; H2.plazo = e.pl; H2.capA = e.cf; H2.plazoA = e.pf; H2.uc = null; PY.saveH(H2); }
  /* ------------------------------------------------------------------ CALCULADORA: una sola página */
  var NEED = PE + GE, TAES = [2, 2.5, 3, 3.5, 4, 4.5], PLZ = [15, 20, 25, 30], PADC = [25000, 50000, 75000, 100000, 125000, 150000], PADP = [3, 5, 7, 10, 15];
  function cuotaP(c, a) { return c > 0 ? c / (a * 12) : 0; }
  /* todo lo que depende de una combinación, con los ingresos y la vida diaria de la previsión, sin subidas */
  function calcula(cb, tae, pl, cf, pf, D) {
    var r = { cb: cb, tae: tae, pl: pl, cf: cf, pf: pf };
    r.uc = Math.max(0, NEED - cb - cf); r.qB = cb > 0 ? qH(cb, tae, pl) : 0; r.qA = cuotaP(cf, pf); r.int = r.qB * pl * 12 - cb;
    r.casa = r.qB + r.qA; r.casa2 = (pf >= pl ? r.qA : r.qB); var e = PY.loadH().ent; r.inv = D.ing - D.en(e) - r.casa; r.inv2 = D.ing - D.en(e + Math.min(cf > 0 ? pf : pl, pl) * 12) - r.casa2; r.pct = D.ing ? (r.qB + r.qA) / D.ing * 100 : 0;
    return r;
  }
  function calc(host) {
    var P = PY.loadP(), H = PY.loadH(), M0 = PY.model(S), D = { ing: M0.ing0, vida: M0.R.vida, inf: +P.infl || 0, en: function (i) { return this.vida * Math.pow(1 + this.inf / 100, Math.floor(i / 12)); } /* vida diaria en el mes i: sube cada enero, igual que en Proyección patrimonio */ }, FO = PY.fondo(S), CART = FO.disp, PLAN = P.cart + P.eme;
    var V = store("plan_viv", { g: "cuota", p: "cuota" });
    NEED = PY.needH(H);
    /* los tres orígenes del dinero suman siempre lo que cuesta la escritura */
    if (H.uc != null || H.cap + H.capA > NEED) { H.uc = null; H.cap = Math.max(0, Math.min(H.cap, Math.floor((NEED - H.capA) / 1000) * 1000)); PY.saveH(H); }
    function pct(v) { return D.ing ? pc(v / D.ing * 100, 1) : "-"; }
    function e2(v) { return v.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" }) + " €"; }
    function ctrl(id, l, min, max, st, u) { return '<div class="vc"><label for="v-' + id + '">' + l + '</label><input type="range" id="v-' + id + '" min="' + min + '" max="' + max + '" step="' + st + '"><span class="vn"><input type="text" inputmode="decimal" id="n-' + id + '" aria-label="' + l + '"><i>' + u + "</i></span></div>"; }
    host.innerHTML = '<div id="vv"><div class="vtop"><div class="vizq"><div class="card"><div class="chead"><h2>Elige cómo lo haces</h2></div>' +
      '<p class="muted small vh" id="v-need"></p><div class="ybar" id="v-bar"></div>' +
      '<h3><i class="sw" style="background:' + C_B + '"></i>Hipoteca del banco</h3>' + ctrl("cap", "Importe", 0, 287000, 1000, "€") + ctrl("tae", "TAE", 1, 7, 0.05, "%") + ctrl("pl", "Plazo", 5, 35, 1, "años") +
      '<h3><i class="sw" style="background:' + C_G + '"></i>Ayuda de tus padres, sin intereses</h3>' + ctrl("capA", "Importe", 0, 200000, 1000, "€") + ctrl("plA", "La devuelves en", 1, 20, 1, "años") +
      '<h3><i class="sw" style="background:' + C_A + '"></i>Tu cartera</h3>' + ctrl("uc", "Importe", 0, Math.ceil(CART / 1000) * 1000, 1000, "€") +
      '<p class="muted small cn">Si tus padres ponen más, baja la hipoteca. Si cambias la hipoteca, cambia lo que sale de tu cartera, y al revés.</p>' +
      '<details class="how"><summary>Fechas y otros gastos</summary><div class="form sm">' + selMes("h-ent", "Tienes el piso desde", H.ent, 24) + field("h-xt", "Cambios pactados, muebles y otros (€)", +H.xt || 0) + "</div></details></div>" +
      '<div class="card"><div class="chead"><h2>Lo que te cuesta la casa en total</h2></div><div id="v-tot"></div></div></div>' +
      '<div class="vder"><div class="kpis" id="v-kp"></div><div class="card"><div class="chead"><h2>En qué se van tus ingresos cada mes</h2></div><div id="v-fas"></div></div></div></div>' +
      '<div class="card"><div class="chead"><h2>Qué parte de tus ingresos va a cada cosa, año a año</h2><div class="ctl" id="v-ac"></div></div><div id="v-ano"></div></div>' +
      '<div class="card"><div class="chead"><h2>Con y sin ayuda de tus padres</h2></div><div id="v-pad"></div></div>' +
      '<div class="grid2"><div class="card"><div class="chead"><h2 id="v-gt"></h2><div class="ctl" id="v-gc"></div></div><div id="v-g"></div></div><div class="card"><div class="chead"><h2>Devolver a tus padres</h2><div class="ctl" id="v-pc"></div></div><div id="v-p"></div></div></div>' +
      '<div class="card"><div class="chead"><h2>Tus opciones guardadas</h2><div class="ctl"><button type="button" class="btn ghost" id="v-save">Guardar la de ahora</button></div></div><div id="v-esc"></div></div>' +
      '<div id="v-con"></div></div>';
    var root = document.getElementById("vv");
    function $(id) { return document.getElementById(id); }

    function sync() {
      var X = { cap: H.cap, tae: H.tae, pl: H.plazo, capA: H.capA, plA: H.plazoA, uc: Math.max(0, NEED - H.cap - H.capA) }, k;
      for (k in X) { $("v-" + k).value = X[k]; if (document.activeElement !== $("n-" + k)) $("n-" + k).value = k === "tae" ? f1(X[k]) : Math.round(X[k]).toLocaleString("es-ES", { useGrouping: "always" }); }
    }
    function pon(k, v) {
      if (!isFinite(v)) { pinta(); return; }
      function lim(a, b) { return Math.max(a, Math.min(b, v)); }
      var uc = Math.max(0, NEED - H.cap - H.capA);
      if (k === "cap") H.cap = Math.min(lim(0, NEED), NEED - H.capA);
      else if (k === "capA") { H.capA = lim(0, 200000); H.cap = Math.max(0, Math.round(NEED - uc - H.capA)); }
      else if (k === "uc") H.cap = Math.round(Math.max(0, NEED - H.capA - lim(0, CART)));
      else if (k === "tae") H.tae = Math.round(lim(0, 12) * 100) / 100; else if (k === "pl") H.plazo = Math.round(lim(1, 40)); else if (k === "plA") H.plazoA = Math.round(lim(1, 30));
      H.uc = null; PY.saveH(H); pinta();
    }
    function seg2(id, items, cur) { return '<div class="seg">' + items.map(function (i) { return '<button type="button" data-' + id + '="' + i[0] + '" aria-pressed="' + (cur === i[0]) + '" class="' + (cur === i[0] ? "on" : "") + '">' + i[1] + "</button>"; }).join("") + "</div>"; }

    function pinta() {
      sync(); var XT = +H.xt || 0;
      $("v-need").textContent = "En la escritura hay que pagar " + eur(NEED) + ": " + eur(PE) + " del piso, unos " + eur(GE) + " de gastos" + (XT ? " y " + eur(XT) + " de cambios, muebles y otros" : "") + ". Reparte de dónde sale:";
      var R = calcula(H.cap, H.tae, H.plazo, H.capA, H.plazoA, D), hayA = R.cf > 0, e = H.ent;
      $("v-bar").innerHTML = [[R.cb, C_B, "Hipoteca"], [R.cf, C_G, "Tus padres"], [R.uc, C_A, "Tu cartera"]].filter(function (x) { return x[0] > 0; }).map(function (x) { var p = x[0] / NEED * 100; return '<span style="width:' + p.toFixed(2) + "%;background:" + x[1] + '" data-tip="' + at(x[2] + ": " + eur(x[0])) + '">' + (p > 9 ? pc(p, 0) : "") + "</span>"; }).join("");
      $("v-kp").innerHTML = CH.kp("Hipoteca", e2(R.qB), "", pct(R.qB) + " de tus ingresos") + CH.kp("Devolución a tus padres", hayA ? e2(R.qA) : "0 €", "", hayA ? pct(R.qA) + " durante " + R.pf + " años" : "sin ayuda") + CH.kp("Total casa al mes", e2(R.casa), R.pct <= 35 ? "" : "neg", pct(R.casa) + " de tus ingresos") + CH.kp("Queda para invertir", e2(R.inv), R.inv >= 0 ? "pos" : "neg", pct(R.inv) + " de tus ingresos");

      /* etapas: meses seguidos en los que se paga lo mismo; en cuanto hay piso ya no hay alquiler */
      var nA = R.pf * 12, nB = R.cb > 0 ? R.pl * 12 : 0, F = [], fin = e + Math.max(nB, hayA ? nA : 0), k0 = PY.t0();
      for (var z0 = k0; z0 < fin; z0++) {
        var g = { o: z0 < P.mm ? P.mens : 0, al: z0 <= H.fin ? P.alq : 0, b: z0 >= e && z0 < e + nB ? R.qB : 0, a: hayA && z0 >= e && z0 < e + nA ? R.qA : 0, i: z0, f: z0 }, an = F[F.length - 1];
        if (an && an.o === g.o && an.al === g.al && an.b === g.b && an.a === g.a) an.f = z0; else F.push(g);
      }
      function nom(x) { return x.b || x.a ? (x.b && x.a ? "Hipoteca y devolución a tus padres" : x.b ? "Solo hipoteca" : "Solo devolución a tus padres") + (x.o ? ", y cuotas de obra" : "") : x.o && x.al ? "Alquiler y cuotas del piso" : x.al ? "Solo alquiler" : "Cuotas del piso"; }
      function dur(m) { var a = Math.floor(m / 12), r = m % 12; return (a ? a + (a === 1 ? " año" : " años") : "") + (a && r ? " y " : "") + (r ? r + (r === 1 ? " mes" : " meses") : ""); }
      $("v-fas").innerHTML = CH.legend([["Alquiler", C_AL], ["Cuotas del piso", "#8fb3e8"], ["Hipoteca", C_B], ["Tus padres", C_G], ["Vida diaria", "#c6cbd4"], ["Para invertir", C_POS]]) + F.map(function (x) {
        var t = x.b + x.a + x.al + x.o, vd = D.en(x.i), q = D.ing - vd - t, bs = [[x.al, C_AL, "Alquiler"], [x.o, "#8fb3e8", "Cuotas del piso"], [x.b, C_B, "Hipoteca"], [x.a, C_G, "Tus padres"], [vd, "#c6cbd4", "Vida diaria"], [Math.max(0, q), C_POS, "Para invertir"]].filter(function (y) { return y[0] > 0; }), tb = sum(bs.map(function (y) { return y[0]; }));
        return '<div class="eta"><div class="eh"><div><b>' + nom(x) + "</b><small>" + lab(x.i) + " a " + lab(x.f) + " · " + dur(x.f - x.i + 1) + '</small></div><div class="er"><span>Casa <b>' + eur(t) + "</b> · " + pct(t) + '</span><span>Para invertir <b class="' + (q >= 0 ? "pos" : "neg") + '">' + eur(q) + "</b> · " + pct(q) + '</span></div></div><div class="eb">' +
          bs.map(function (y) { var p = y[0] / tb * 100; return '<span style="width:' + p.toFixed(2) + "%;background:" + y[1] + '"' + (y[1] === C_POS ? ' class="w"' : "") + ' data-tip="' + at(y[2] + ": " + eur(y[0]) + " (" + pct(y[0]) + ")") + '">' + (p > 6.5 ? "<b>" + eur(y[0]) + "</b><small>" + pct(y[0]) + "</small>" : "") + "</span>"; }).join("") + "</div></div>";
      }).join("");
      /* avisos: solo lo que no va bien */
      var A = [], col = 6 * (D.en(e) + R.casa), s1 = R.inv - P.s2;
      var h7 = D.ing - D.vida - P.mens - P.alq, qn = P.mm - 1 - e;
      if (P.mm > 0 && h7 < PLAN) A.push([h7 < 0 ? 0 : 1, "Hasta " + lab(P.mm - 1) + " quedan " + eur(h7) + " al mes para invertir: tu plan de " + eur(PLAN) + " se pasa en " + eur(PLAN - h7) + "."]);
      if (qn > 0) A.push([1, "Si firmas en " + lab(e) + ", quedan " + qn + " cuotas de obra sin pagar y hay que adelantarlas: " + eur(qn * P.mens) + " más en la escritura, que no están en el reparto."]);
      FO = PY.fondo(S); CART = FO.disp;
      if (R.uc > CART) A.push([0, "No llegas: necesitas " + eur(R.uc) + " de tu cartera y en " + lab(e) + " tendrías " + eur(CART) + " disponibles (" + eur(FO.hoy) + " que puedes vender hoy, sin Cardumen, más " + eur(FO.ahorro) + " que ahorrarías hasta entonces). Faltan " + eur(R.uc - CART) + "."]);
      if (R.pct > 35) A.push([R.pct > 40 ? 0 : 1, "Hipoteca y padres son el " + pc(R.pct, 1) + " de tus ingresos. Los bancos suelen pedir menos del 35 %."]);
      if (R.inv < PLAN) A.push([R.inv < 0 ? 0 : 1, "Con la casa, quedan " + eur(R.inv) + " al mes para invertir, " + eur(PLAN - R.inv) + " menos que tu plan de " + eur(PLAN) + (hayA && R.inv2 > R.inv ? ". Al terminar con tus padres serían " + eur(R.inv2) : "") + "."]);
      if (s1 < 0) A.push([s1 < -500 ? 0 : 1, "Con un solo sueldo faltarían " + eur(-s1) + " al mes" + (R.uc < CART ? "; tu cartera tras la escritura los cubriría " + Math.floor((CART - R.uc) / -s1) + " meses" : "") + "."]);
      if (R.uc <= CART && CART - R.uc < col) A.push([1, "Tras la escritura te quedan " + eur(CART - R.uc) + " disponibles, menos de seis meses de gastos (" + eur(col) + ")."]);
      $("v-fas").innerHTML += A.length ? '<ul class="ins va">' + A.map(function (x) { return "<li>" + dot(x[0]) + x[1] + "</li>"; }).join("") + "</ul>" : '<p class="cn">' + dot(2) + "Con estos números el plan aguanta: cuota por debajo del 35 %, colchón suficiente y sin bajar tu inversión.</p>";
      $("v-fas").innerHTML += '<p class="muted small cn">Con tus ingresos previstos de ' + eur(D.ing) + " al mes, sin subidas. La vida diaria es de " + eur(D.vida) + " en 2027 y sube un " + f1(D.inf) + " % al año: cada etapa enseña la de su primer año.</p>";

      /* año a año: suma de los meses de cada año */
      var YF = Math.min(2038, Math.max(2032, 2027 + Math.floor((e + (hayA ? nA : 0)) / 12) + 1)), YA = [], yy, k;
      for (yy = 2027; yy <= YF; yy++) {
        var z = { y: yy, b: 0, a: 0, o: 0 };
        for (k = (yy - 2027) * 12; k < (yy - 2026) * 12; k++) { if (k < P.mm) z.o += P.mens; if (k <= H.fin) z.o += P.alq; if (k >= e && k < e + nB) z.b += R.qB; if (hayA && k >= e && k < e + nA) z.a += R.qA; }
        z.t = z.b + z.a + z.o; z.i = D.ing * 12; z.v = D.en((yy - 2027) * 12) * 12; z.q = z.i - z.v - z.t; YA.push(z);
      }
      var vp = V.a === "pct"; $("v-ac").innerHTML = seg2("va", [["eur", "Euros"], ["pct", "% ingresos"]], vp ? "pct" : "eur");
      function cy(v, i, c) { return '<td class="num">' + (Math.abs(v) < 0.5 ? "-" : (c ? '<span class="' + (v >= 0 ? "pos" : "neg") + '">' : "") + (vp ? pc(v / i * 100, 1) : eur(v)) + (c ? "</span>" : "")) + "</td>"; }
      var T = { y: "Total" }; ["b", "a", "o", "t", "i", "v", "q"].forEach(function (q) { T[q] = sum(YA.map(function (x) { return x[q]; })); });
      $("v-ano").innerHTML = '<div class="table-wrap"><table data-nocx="1" class="vya"><thead><tr><th>Año</th><th class="num">Ingresos</th><th class="num">Hipoteca</th><th class="num">Padres</th><th class="num">Alquiler y obra</th><th class="num">Total casa</th><th class="num">Vida diaria</th><th class="num">Para invertir</th><th class="num">Para invertir al mes</th></tr></thead><tbody>' + YA.concat([T]).map(function (x) { var n = x === T ? YA.length * 12 : 12; return '<tr class="' + (x === T ? "ract" : "") + '"><td>' + x.y + '</td><td class="num">' + eur(x.i) + "</td>" + cy(x.b, x.i) + cy(x.a, x.i) + cy(x.o, x.i) + cy(x.t, x.i) + cy(x.v, x.i) + cy(x.q, x.i, 1) + '<td class="num">' + eur(x.q / n) + "</td></tr>"; }).join("") + '</tbody></table></div><p class="muted small cn">Hipoteca, padres, alquiler y obra, vida diaria y lo que queda para invertir suman el 100 % de los ingresos. Firma en ' + lab(e) + "; no incluye lo que sacas de la cartera ese mes (" + eur(R.uc) + ").</p>";

      /* con y sin padres: misma cartera, interés y plazos */
      var CF = [0, 50000, 100000, 150000]; if (CF.indexOf(R.cf) < 0) CF.push(R.cf); CF.sort(function (a, b) { return a - b; });
      var C = CF.map(function (f) { return f === R.cf ? R : calcula(Math.max(0, Math.round(NEED - R.uc - f)), R.tae, R.pl, f, R.pf, D); }), base0 = C[0];
      function fila(n, f, b) { return "<tr><td>" + n + "</td>" + C.map(function (c) { return '<td class="num' + (c === R ? " von" : "") + '">' + (b ? "<b>" : "") + f(c) + (b ? "</b>" : "") + "</td>"; }).join("") + "</tr>"; }
      function ep(v) { return eur(v) + " · " + pct(v); }
      $("v-pad").innerHTML = '<div class="table-wrap"><table data-nocx="1" class="vpa"><thead><tr><th></th>' + C.map(function (c) { return '<th class="num' + (c === R ? " von" : "") + '">' + (c.cf ? "Padres " + eur(c.cf) : "Sin ayuda") + "</th>"; }).join("") + "</tr></thead><tbody>" +
        fila("Hipoteca que pides", function (c) { return eur(c.cb); }) + fila("Cuota del banco", function (c) { return ep(c.qB); }) + fila("Cuota a tus padres, " + R.pf + " años", function (c) { return c.qA ? ep(c.qA) : "-"; }) + fila("Total casa al mes", function (c) { return ep(c.casa); }, 1) +
        fila("Para invertir mientras devuelves", function (c) { return '<span class="' + (c.inv >= 0 ? "pos" : "neg") + '">' + ep(c.inv) + "</span>"; }) + fila("Para invertir después", function (c) { return c.cf ? '<span class="' + (c.inv2 >= 0 ? "pos" : "neg") + '">' + ep(c.inv2) + "</span>" : "igual"; }) +
        fila("Intereses que pagas al banco", function (c) { return eur(c.int); }) + fila("Te ahorras frente a no tener ayuda", function (c) { return c.cf ? '<span class="pos">' + eur(base0.int - c.int) + "</span>" : "-"; }) +
        "</tbody><tfoot><tr><td></td>" + C.map(function (c) { return '<td class="num' + (c === R ? " von" : "") + '">' + (c === R ? '<span class="pill">Elegida</span>' : '<button type="button" class="btn ghost" data-cf="' + c.cf + '">Elegir</button>') + "</td>"; }).join("") + "</tr></tfoot></table></div>" +
        '<p class="muted small cn">Todas con ' + eur(R.uc) + " de tu cartera, hipoteca al " + f1(R.tae) + " % a " + R.pl + " años y devolución a tus padres en " + R.pf + " años. El porcentaje es sobre tus ingresos.</p>";

      /* tablas de cuotas */
      function val(q, it, m) { return m === "pct" ? pct(q) : m === "int" ? eur(it) : eur(q); }
      $("v-gt").textContent = "Hipoteca de " + eur(R.cb); $("v-gc").innerHTML = seg2("g", [["cuota", "Cuota"], ["pct", "% ingresos"], ["int", "Intereses"]], V.g); $("v-pc").innerHTML = seg2("pp", [["cuota", "Cuota"], ["pct", "% ingresos"]], V.p);
      var tL = TAES.slice(), pL = PLZ.slice(), cL = PADC.slice(), aL = PADP.slice(); function mete(L, v) { if (v > 0 && L.indexOf(v) < 0) { L.push(v); L.sort(function (a, b) { return a - b; }); } }
      mete(tL, R.tae); mete(pL, R.pl); mete(cL, R.cf); mete(aL, R.pf);
      $("v-g").innerHTML = '<div class="table-wrap"><table data-nocx="1" class="vg"><thead><tr><th>TAE</th>' + pL.map(function (p) { return '<th class="num">' + p + " años</th>"; }).join("") + "</tr></thead><tbody>" + tL.map(function (t) { return "<tr><td>" + f1(t) + " %</td>" + pL.map(function (p) { var q = R.cb ? qH(R.cb, t, p) : 0, on = t === R.tae && p === R.pl; return '<td class="num vcl' + (on ? " on" : "") + '" tabindex="0" data-t="' + t + '" data-n="' + p + '">' + val(q, q * p * 12 - R.cb, V.g) + "</td>"; }).join("") + "</tr>"; }).join("") + '</tbody></table></div><p class="muted small cn">' + (V.g === "int" ? "Intereses totales hasta el final de la hipoteca." : "Al mes, solo la hipoteca.") + " Pulsa una casilla para elegirla.</p>";
      $("v-p").innerHTML = '<div class="table-wrap"><table data-nocx="1" class="vg"><thead><tr><th>Te dejan</th>' + aL.map(function (p) { return '<th class="num">' + p + " años</th>"; }).join("") + "</tr></thead><tbody>" + cL.map(function (c) { return "<tr><td>" + eur(c) + "</td>" + aL.map(function (p) { var on = c === R.cf && p === R.pf; return '<td class="num vcl' + (on ? " on" : "") + '" tabindex="0" data-c="' + c + '" data-n="' + p + '">' + val(cuotaP(c, p), 0, V.p) + "</td>"; }).join("") + "</tr>"; }).join("") + '</tbody></table></div><p class="muted small cn">Al mes, sin intereses. Pulsa una casilla para elegirla: la hipoteca se ajusta.</p>';

      /* coste total */
      var cq = PY.cuotas(S), tt = PRECIO + GE + XT + R.int;
      function r3(n, v, b) { return "<tr><td>" + (b ? "<b>" + n + "</b>" : n) + '</td><td class="num">' + (b ? "<b>" : "") + eur(v) + (b ? "</b>" : "") + '</td><td class="num">' + pc(v / tt * 100, 0) + "</td></tr>"; }
      $("v-tot").innerHTML = '<table data-nocx="1"><thead><tr><th></th><th class="num">Importe</th><th class="num">Del total</th></tr></thead><tbody>' + r3("Precio del piso", PRECIO) + r3("Gastos de compra", GE) + (XT ? r3("Cambios, muebles y otros", XT) : "") + r3("Intereses del banco", R.int) + r3("Total", tt, 1) + '</tbody></table><p class="muted small cn">De ese total ya has pagado ' + eur(cq.pagado) + " y quedan " + eur(cq.pendC) + " en cuotas de obra. Al banco le devuelves " + eur(R.cb + R.int) + (hayA ? " y a tus padres " + eur(R.cf) : "") + ".</p>";

      /* opciones guardadas: las que compara Proyección patrimonio */
      var ESC = escList();
      $("v-esc").innerHTML = '<div class="table-wrap"><table data-nocx="1"><thead><tr><th>Opción</th><th class="num">Banco</th><th class="num">Padres</th><th class="num">Al mes</th><th class="num">Intereses</th><th></th></tr></thead><tbody>' + ESC.map(function (x, i) { var c = calcula(x.cb, x.tae, x.pl, x.cf, x.pf, D); return "<tr><td>" + esc(x.n || "Opción " + (i + 1)) + "<small>" + f1(x.tae) + " % a " + x.pl + " años" + (x.cf ? ", padres en " + x.pf : "") + '</small></td><td class="num">' + eur(x.cb) + '</td><td class="num">' + (x.cf ? eur(x.cf) : "-") + '</td><td class="num">' + eur(c.qB + c.qA) + '</td><td class="num">' + eur(c.int) + '</td><td class="num vbt">' + (sameOpt(x) ? '<span class="pill">Elegida</span>' : '<button type="button" class="btn ghost" data-use="' + i + '">Elegir</button>') + (ESC.length > 1 ? ' <button type="button" class="btn ghost" data-del="' + i + '" aria-label="Quitar">×</button>' : "") + "</td></tr>"; }).join("") + '</tbody></table></div><p class="muted small cn">Son las que puedes comparar en <a href="#/patrimonio/futuro">Proyección patrimonio</a>.</p>';
      $("v-save").disabled = ESC.length >= 8 || ESC.some(sameOpt); $("v-save").textContent = ESC.some(sameOpt) ? "Ya está guardada" : ESC.length >= 8 ? "Máximo 8: quita una" : "Guardar la de ahora";
      var ab = $("v-con").firstChild && $("v-con").firstChild.open; $("v-con").innerHTML = contrato(); $("v-con").firstChild.open = !!ab;
      if (CH.tipOn) CH.tipOn();
    }
    function nume(s) { return parseFloat(String(s).replace(/\s|€|%/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".")); }
    root.addEventListener("input", function (ev) { var id = ev.target.id; if (/^v-/.test(id) && ev.target.type === "range") pon(id.slice(2), +ev.target.value); });
    root.addEventListener("change", function (ev) {
      var id = ev.target.id; if (/^n-/.test(id)) { var v = nume(ev.target.value); ev.target.blur(); pon(id.slice(2), v); }
      else if (/^h-/.test(id)) { if (id === "h-xt") { var u0 = Math.max(0, NEED - H.cap - H.capA); H.xt = Math.max(0, num(id)); NEED = PY.needH(H); if (H.cap + H.capA > NEED) H.cap = Math.max(0, NEED - H.capA - u0); } else { H.ent = +ev.target.value; H.fin = H.ent - 1; } PY.saveH(H); pinta(); }
    });
    root.addEventListener("keydown", function (ev) { if (ev.key === "Enter" && ev.target.classList.contains("vcl")) ev.target.click(); });
    root.addEventListener("click", function (ev) {
      var t = ev.target.closest && ev.target.closest(".vcl,button"); if (!t) return;
      function d(k) { return t.getAttribute("data-" + k); }
      if (d("t") != null) { H.tae = +d("t"); H.plazo = +d("n"); PY.saveH(H); pinta(); }
      else if (d("c") != null) { H.plazoA = +d("n"); pon("capA", +d("c")); }
      else if (d("cf") != null) pon("capA", +d("cf"));
      else if (d("g")) { V.g = d("g"); save("plan_viv", V); pinta(); } else if (d("va")) { V.a = d("va"); save("plan_viv", V); pinta(); } else if (d("pp")) { V.p = d("pp"); save("plan_viv", V); pinta(); }
      else if (d("use") != null) { applyOpt(escList()[+d("use")]); H = PY.loadH(); pinta(); }
      else if (d("del") != null) { var E = escList(); E.splice(+d("del"), 1); save("plan_esc27", E); pinta(); }
      else if (t.id === "v-save") { var E2 = escList(); E2.push({ n: H.capA ? "Padres " + eur(H.capA) + " en " + H.plazoA + " años" : "Solo banco a " + H.plazo + " años", cb: H.cap, tae: H.tae, pl: H.plazo, cf: H.capA, pf: H.plazoA, vin: 0, ap: 0 }); save("plan_esc27", E2); pinta(); }
    });
    pinta();
  }

  function page(host, sub, S2) { S = S2; calc(host); }
  return { page: page, opciones: escList };
};
