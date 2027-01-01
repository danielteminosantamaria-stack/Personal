/* Panel de inicio: ocho indicadores con su objetivo y semáforo, la ruta del año y las decisiones guardadas.
   Las decisiones publicadas están en datos.decisiones.js; las cambia herramientas/guardar_decisiones.py. */
window.PlanPanel = function (U, PY, PT, dec) {
  "use strict";
  var esc = U.esc, eur = U.eur, pc = U.pc, sum = U.sum, store = U.store, save = U.save;
  var COLS = { 2: "#1f7a4d", 1: "#d99a00", 0: "#c0392b", "-1": "#a9a5ae" }, TXT = { 2: "Bien", 1: "Atención", 0: "Mal", "-1": "Sin dato aún" };
  var MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  function sg(v) { return Math.abs(v) < 0.5 ? "0 €" : (v > 0 ? "+" : v < 0 ? "-" : "") + eur(Math.abs(v)); }
  function lab(i) { return PY.MN[i % 12].toLowerCase() + " " + (2027 + Math.floor(i / 12)); }
  function f1(v) { return v.toFixed(1).replace(".", ","); }
  function obj() { var o = store("plan_obj", {}) || {}; return { colchon: +o.colchon || 6, rv: o.rv == null || o.rv === "" ? null : +o.rv, iliq: o.iliq == null || o.iliq === "" ? null : +o.iliq }; }

  /* todo lo que enseña el panel; lo usa también el informe mensual */
  function datos() {
    var C = window.CARTERA, K = { rv: 0, rf: 0, cr: 0, ef: 0 }, O = obj(), S = U.S, S7 = U.S27, Dz = window.DECISIONES || {}, k;
    C.pos.forEach(function (p) { K[p.k] += p.v; }); var T = K.rv + K.rf + K.cr + K.ef;
    var A = PT.aportes(), F = A.F, ult = F[F.length - 1], ant = F.length > 1 ? F[F.length - 2] : null, am = ult ? A.m[ult.m] : null, FO = PY.fondo(S), plan = PY.planMes();
    function totF(f) { var t = f.s, n; for (n in f.u) t += f.u[n][0] * f.u[n][1]; return t; }
    var R = {}, L = []; R.total = T; R.clases = K; R.fondo = FO; R.plan = plan; R.obj = O; R.fecha = C.fecha; R.mes = ult ? ult.m : ""; R.L = L;
    /* 1 patrimonio frente a la ruta del año */
    var ruta = Dz.ruta || [], im = ult ? (+ult.m.slice(0, 4) - 2027) * 12 + +ult.m.slice(5) : 0, esp = ruta[im]; R.ruta = ruta; R.im = im;
    R.reales = F.map(function (f) { return { i: (+f.m.slice(0, 4) - 2027) * 12 + +f.m.slice(5), v: totF(f) }; });
    if (am) R.cambio = { tot: T - totF(ant), ap: am.tot, mer: T - totF(ant) - am.tot };
    L.push({ n: "Patrimonio", v: eur(T), e: esp == null || im === 0 ? -1 : T >= esp * 0.98 ? 2 : T >= esp * 0.95 ? 1 : 0, o: esp == null ? "sin ruta guardada" : im === 0 ? "punto de partida de la ruta" : "la ruta pide " + eur(esp), s: R.cambio ? sg(R.cambio.tot) + " en el mes: " + sg(R.cambio.ap) + " aportado, " + sg(R.cambio.mer) + " mercado" : "cambio del mes: con el informe de enero", go: "#/patrimonio/resumen" });
    /* 2 aportado en el año frente al plan */
    var he = Object.keys(A.m).filter(function (q) { return q >= "2027-01"; }), acu = 0, pre = 0; he.forEach(function (q) { acu += A.m[q].tot; pre += plan * A.m[q].nm; });
    R.aportado = acu; R.previsto = pre;
    L.push({ n: "Aportado en 2027", v: eur(acu), e: !he.length ? -1 : acu >= pre * 0.97 ? 2 : acu >= pre * 0.8 ? 1 : 0, o: he.length ? "el plan pide " + eur(pre) : "plan: " + eur(plan) + " al mes", s: he.length ? sg(acu - pre) + " frente al plan" : "empieza con el informe de enero", go: "#/patrimonio/aportaciones" });
    /* 3 tasa de ahorro: 2027 en cuanto haya meses cerrados */
    var Q = S7 && S7.cer ? S7 : S, n = Q.cer, ing = sum(Q.ing.slice(0, n)), gas = sum(Q.gas.slice(0, n)), ta = ing ? (ing - gas) / ing * 100 : 0, ne = ing ? plan * n / ing * 100 : 0, an = S7 && S7.cer ? 2027 : 2026;
    R.tasa = ta; R.ahorroMes = (ing - gas) / n; R.gastoMes = gas / n; R.ingMes = ing / n; R.anio = an;
    L.push({ n: "Tasa de ahorro", v: pc(ta), e: ta >= ne ? 2 : ta >= ne * 0.8 ? 1 : 0, o: "tu plan necesita " + pc(ne), s: eur(R.ahorroMes) + " al mes de media en " + an, go: an === 2027 ? "#/proyeccion/total" : "#/resumen/total" });
    /* 4 colchón */
    var liq = K.rf + K.ef, me = liq / R.gastoMes, des = Math.max(0, FO.disp - FO.uc), gd = FO.vida + FO.cuota, md = gd ? des / gd : 0; R.colchon = me; R.colchonDespues = md;
    L.push({ n: "Meses de colchón", v: f1(me), e: me >= O.colchon ? 2 : me >= O.colchon / 2 ? 1 : 0, o: "objetivo: " + O.colchon + " meses", s: "tras la escritura: " + f1(md) + " meses", go: "#/patrimonio/resumen" });
    /* 5 dinero para la escritura */
    var fal = FO.uc - FO.disp, cob = FO.uc ? FO.disp / FO.uc * 100 : 100;
    L.push({ n: "Dinero para la escritura", v: FO.hecha ? "Hecha" : pc(Math.min(999, cob), 0), e: FO.hecha ? 2 : fal > 0 ? 0 : md < O.colchon ? 1 : 2, o: FO.hecha ? "" : "necesitas " + eur(FO.uc) + " en " + lab(FO.ent), s: FO.hecha ? "" : fal > 0 ? "faltarían " + eur(fal) + " ahorrando al máximo" : "sobrarían " + eur(-fal), go: "#/patrimonio/vivienda" });
    /* 6 y 7 composición: objetivo propio o, si no hay, adónde te lleva el plan a fin de año */
    var X = PT.ruta(), fin = X.fin;
    R.fin = fin;
    var pi = K.cr / T * 100, pr = K.rv / T * 100;
    L.push({ n: "Sin liquidez (Cardumen)", v: pc(pi), e: O.iliq == null ? -1 : pi <= O.iliq ? 2 : pi <= O.iliq * 1.25 ? 1 : 0, o: O.iliq == null ? "sin objetivo marcado" : "máximo: " + pc(O.iliq, 0), s: "con tu plan, " + pc(fin.cr / fin.t * 100) + " a fin de " + X.anio, go: "#/patrimonio/resumen" });
    L.push({ n: "Renta variable", v: pc(pr), e: O.rv == null ? -1 : Math.abs(pr - O.rv) <= 5 ? 2 : Math.abs(pr - O.rv) <= 12 ? 1 : 0, o: O.rv == null ? "sin objetivo marcado" : "objetivo: " + pc(O.rv, 0), s: "con tu plan, " + pc(fin.rv / fin.t * 100) + " a fin de " + X.anio, go: "#/patrimonio/cartera" });
    /* 8 rentabilidad del año frente al monetario */
    var ev = C.evo || [], re = ev.length ? ev[ev.length - 1][1] - 100 : null, yy = C.fecha.slice(6), fo = window.FONDOS && window.FONDOS.anio === yy ? window.FONDOS.r["Renta 4 Renta Fija 6 Meses"] : null, rm = fo ? fo.y : null; R.rent = re; R.ref = rm;
    L.push({ n: "Rentabilidad " + yy, v: re == null ? "n.d." : (re > 0 ? "+" : "") + pc(re), e: re == null || rm == null ? -1 : re >= rm ? 2 : re >= 0 ? 1 : 0, o: rm == null ? "sin referencia de este año" : "monetario: " + (rm > 0 ? "+" : "") + pc(rm), s: "según el informe del " + C.fecha.slice(0, 5), go: "#/patrimonio/resumen" });
    return R;
  }

  function grafica(R) {
    var W = 760, H = 250, pl = 54, pr = 96, pt = 16, pb = 28, v = R.ruta, n = v.length; if (!n) return "";
    var re = R.reales.filter(function (x) { return x.i >= 0 && x.i < n; }), all = v.concat(re.map(function (x) { return x.v; })), lo = Math.floor(Math.min.apply(null, all) / 10000) * 10000, hi = Math.ceil(Math.max.apply(null, all) / 10000) * 10000, g = "", t;
    function x(i) { return pl + i * (W - pl - pr) / (n - 1); } function y(q) { return pt + (hi - q) / (hi - lo || 1) * (H - pt - pb); }
    for (t = lo; t <= hi; t += Math.max(10000, Math.ceil((hi - lo) / 40000) * 10000)) g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(t) + '" y2="' + y(t) + '" stroke="#eceaee"/><text x="' + (pl - 8) + '" y="' + (y(t) + 4) + '" text-anchor="end">' + Math.round(t / 1000) + " k</text>";
    v.forEach(function (q, i) { if (i % 2 === 0) g += '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + (i ? MES[i - 1].slice(0, 3) : "dic 26") + "</text>"; });
    g += '<path d="' + v.map(function (q, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(q).toFixed(1); }).join("") + '" fill="none" stroke="#a9a5ae" stroke-width="2" stroke-dasharray="5 4"/><text x="' + (x(n - 1) + 8) + '" y="' + (y(v[n - 1]) + 4) + '">' + eur(v[n - 1]) + "</text>";
    if (re.length > 1) g += '<path d="' + re.map(function (q, i) { return (i ? "L" : "M") + x(q.i).toFixed(1) + " " + y(q.v).toFixed(1); }).join("") + '" fill="none" stroke="#a3173f" stroke-width="2.5"/>';
    re.forEach(function (q) { g += '<circle cx="' + x(q.i) + '" cy="' + y(q.v) + '" r="5" fill="#a3173f" stroke="#fff" stroke-width="1.5"/>'; });
    v.forEach(function (q, i) { var r = re.filter(function (z) { return z.i === i; })[0]; g += '<rect x="' + (x(i) - 24) + '" y="' + pt + '" width="48" height="' + (H - pt - pb) + '" fill="transparent" data-tip="' + esc((i ? MES[i - 1] + " de 2027" : "diciembre de 2026")) + "&#10;Ruta: " + eur(q) + (r ? "&#10;Real: " + eur(r.v) : "") + '"/>'; });
    return '<svg class="ch" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Patrimonio real frente a la ruta de 2027">' + g + "</svg>" + U.charts.legend([["Ruta prevista", "#a9a5ae"], ["Real, con cada informe", "#a3173f"]]);
  }

  function page(app) {
    var R = datos(), H = PY.loadH(), Dz = window.DECISIONES || {}, O = store("plan_obj", {}) || {};
    function inp(id, l, v, ph) { return '<div><label for="' + id + '">' + l + '</label><input id="' + id + '" inputmode="decimal" value="' + (v == null ? "" : String(v).replace(".", ",")) + '" placeholder="' + ph + '"></div>'; }
    function fila(a, b) { return "<tr><td>" + a + '</td><td class="num">' + b + "</td></tr>"; }
    app.innerHTML = "<h1>Panel</h1><p class=\"sub\">Informe de Renta 4 del " + esc(R.fecha) + " · ingresos y gastos hasta " + MES[(R.anio === 2027 ? U.S27.cer : U.S.cer) - 1] + " de " + R.anio + '</p><div class="pks">' +
      R.L.map(function (k) { return '<div class="pk" data-go="' + k.go + '" tabindex="0" style="--e:' + COLS[k.e] + '"><div><small>' + k.n + '</small><span class="pe"><i></i>' + (k.e === -1 && /objetivo/.test(k.o) ? "Sin objetivo" : TXT[k.e]) + "</span></div><b>" + k.v + "</b><em>" + k.o + "</em><em>" + k.s + "</em></div>"; }).join("") + "</div>" +
      '<div class="pan2"><div class="card"><div class="chead"><h2>Tu patrimonio frente a la ruta de 2027</h2></div>' + grafica(R) + '<p class="muted small cn">La ruta se fijó el ' + esc(Dz.f || "") + ": tu cartera de partida, aportando lo que puedes hasta " + eur(R.plan) + " al mes, con la renta variable al 6 % y la renta fija al 2 %. No se mueve durante el año, para poder comparar.</p></div>" +
      '<div class="card"><div class="chead"><h2>Tus decisiones</h2></div><table data-nocx="1"><tbody>' + fila("Aportación al mes", eur(R.plan)) + fila("Hipoteca del banco", eur(H.cap) + (H.cap ? " · " + String(H.tae).replace(".", ",") + " % · " + H.plazo + " años" : "")) + fila("Ayuda de tus padres", H.capA ? eur(H.capA) + " · " + H.plazoA + " años" : "no") + fila("De tu cartera", eur(R.fondo.uc)) + fila("Piso desde", lab(H.ent)) + "</tbody></table>" +
      '<h3>Objetivos del semáforo</h3><div class="form sm">' + inp("o-colchon", "Meses de colchón", O.colchon, "6") + inp("o-rv", "Renta variable (%)", O.rv, "sin marcar") + inp("o-iliq", "Máximo sin liquidez (%)", O.iliq, "sin marcar") + '</div><p class="muted small cn" id="pan-g"></p></div></div>' +
      '<details class="how"><summary>Qué significa cada color</summary><p class="muted small cn">Patrimonio: bien si va como mucho un 2 % por debajo de la ruta; mal si es más de un 5 %. Aportado: bien desde el 97 % del plan; mal por debajo del 80 %. Ahorro: bien si llega a lo que pide tu plan; mal si no llega al 80 %. Colchón: renta fija, monetario y saldo entre tu gasto medio; mal por debajo de la mitad del objetivo. Escritura: mal si no llega; atención si llega pero te deja sin el colchón. Cuenta lo que puedes vender hoy, sin Cardumen, más lo que ahorrarías hasta la firma, sin rentabilidad. Renta variable: bien a menos de 5 puntos del objetivo; mal a más de 12. Rentabilidad: bien si gana al monetario (Renta 4 Renta Fija 6 Meses).</p></details>';
    estado();
    app.onchange = function (e) { var m = /^o-(\w+)$/.exec(e.target.id || ""); if (!m || !document.getElementById("pan-g")) return; var t = parseFloat(e.target.value.replace(",", ".")), o = store("plan_obj", {}) || {}; if (isFinite(t) && t >= 0) o[m[1]] = t; else delete o[m[1]]; save("plan_obj", o); page(app); };
    if (U.charts.tipOn) U.charts.tipOn();
  }
  function estado() { var g = document.getElementById("pan-g"), D = window.DECISIONES; if (g && D) g.textContent = dec.cambios() ? "Has cambiado algo que aún no está guardado en la web: usa el aviso del menú." : "Guardadas en la web el " + D.f + ": se ven igual en cualquier ordenador."; }
  return { page: page, datos: datos, estado: estado };
};

/* Decisiones guardadas en la web: se cargan en cada navegador cuando hay una versión nueva, y avisan si has cambiado algo. */
window.PlanDecisiones = function (store, save, alCambiar) {
  "use strict";
  var D = window.DECISIONES, HK = ["cap", "tae", "plazo", "capA", "plazoA", "ent", "fin", "xt", "ig", "vr", "rent"], PK = ["s1", "s2", "ex", "ot", "cart", "eme", "mens", "mm", "alq", "alqpc", "infl"], OK = ["n", "cb", "tae", "pl", "cf", "pf"];
  function toma(o, k) { var r = {}; k.forEach(function (x) { r[x] = o && o[x] != null ? o[x] : 0; }); return r; }
  function ahora() {
    var h = store("plan_hip27", null), p = store("plan_py27", null), e = store("plan_esc27", null), o = store("plan_obj", null) || {};
    var H = toma(h || D.hip, HK), P = toma(p || D.sup, PK); H.rent = store("plan_rent", 0) || 0; P.o = (p || D.sup).o || {};
    return { hip: H, sup: P, opciones: (e || D.opciones).map(function (x) { return toma(x, OK); }), obj: o };
  }
  function guardado() { var P = toma(D.sup, PK); P.o = D.sup.o || {}; return { hip: toma(D.hip, HK), sup: P, opciones: D.opciones.map(function (x) { return toma(x, OK); }), obj: D.obj || {} }; }
  function orden(o) { return o && typeof o === "object" && !Array.isArray(o) ? Object.keys(o).sort().reduce(function (r, k) { r[k] = orden(o[k]); return r; }, {}) : Array.isArray(o) ? o.map(orden) : o; }
  function cambios() { return !!D && JSON.stringify(orden(ahora())) !== JSON.stringify(orden(guardado())); }
  function aplica(forzar) {
    var h = { v: 1, uc: null, met: "ahorro", mp: 25, cost: 0 }, k, p = { v: 2 }; for (k in D.hip) h[k] = D.hip[k]; for (k in D.sup) p[k] = JSON.parse(JSON.stringify(D.sup[k]));
    save("plan_hip27", h); save("plan_rent", h.rent || 0); save("plan_split", { capA: h.capA, plazoA: h.plazoA, capB: h.cap, plazoB: h.plazo, tae: h.tae }); save("plan_py27", p); save("plan_esc27", D.opciones); var ob = store("plan_obj", null) || {}, od = JSON.parse(JSON.stringify(D.obj || {})); if (!forzar) for (k in ob) od[k] = ob[k]; save("plan_obj", od);
    ["plan_pcart", "plan_proy5"].forEach(function (q) { var x = store(q, null); if (x) { delete x.n; if (D.sim && D.sim[q]) x.ap = D.sim[q]; save(q, x); } });
    save("plan_dv", D.v);
  }
  if (D && store("plan_dv", 0) !== D.v) aplica();
  var box = document.createElement("div"); box.id = "dec"; box.hidden = true;
  box.innerHTML = '<b>Cambios sin guardar</b><p>Solo los ves en este navegador. Cópialos y pégamelos en el chat para guardarlos en la web.</p><button type="button" data-d="c">Copiar para Claude</button><button type="button" data-d="u">Deshacer</button>';
  var hd = document.querySelector("header.site .wrap"); if (hd) hd.appendChild(box);
  box.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button"); if (!b) return;
    if (b.getAttribute("data-d") === "u") { aplica(true); mira(); alCambiar(); return; }
    var t = "Guarda estas decisiones en la web de planificación:\n" + JSON.stringify(ahora());
    function ok() { b.textContent = "Copiado"; setTimeout(function () { b.textContent = "Copiar para Claude"; }, 2500); }
    function plan2() { var a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); ok(); } catch (x) {} a.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, plan2); else plan2();
  });
  var tm; function mira() { clearTimeout(tm); tm = setTimeout(function () { box.hidden = !cambios(); }, 50); }
  mira();
  return { cambios: cambios, mira: mira, ahora: ahora };
};
