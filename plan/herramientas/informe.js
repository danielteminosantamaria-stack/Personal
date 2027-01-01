/* Contenido del informe mensual (una página A4). Lo inyecta informe_mes.py en la web ya cargada; no se publica ninguna página con él. */
window.informeMes = function (mes) {
  var A = window.PLAN_API(), R = A.X.datos(), eur = A.eur, pc = A.pc, sum = A.sum, H = A.PY.loadH(), C = window.CARTERA;
  var MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"], y = +mes.slice(0, 4), i = +mes.slice(5) - 1, S = y === 2026 ? A.S : A.S27;
  var COLS = { 2: "#1f7a4d", 1: "#d99a00", 0: "#c0392b", "-1": "#a9a5ae" };
  function sg(v) { return Math.abs(v) < 0.5 ? "0 €" : (v > 0 ? "+" : v < 0 ? "-" : "") + eur(Math.abs(v)); }
  function lab(k) { return A.PY.MN[k % 12].toLowerCase() + " de " + (2027 + Math.floor(k / 12)); }
  function tb(h, r) { return "<table><thead><tr>" + h.map(function (x, k) { return "<th" + (k ? ' class="n"' : "") + ">" + x + "</th>"; }).join("") + "</tr></thead><tbody>" + r.map(function (f) { return "<tr>" + f.map(function (x, k) { return "<td" + (k ? ' class="n"' : "") + ">" + x + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>"; }
  var k = '<div class="ik">' + R.L.map(function (x) { return '<div style="--e:' + COLS[x.e] + '"><small>' + x.n + "</small><b>" + x.v + "</b><em>" + x.o + "</em><em>" + x.s + "</em></div>"; }).join("") + "</div>";
  /* el mes: hoja de Drive */
  var bol = "", exc = [], n = S ? S.cer : 0;
  if (S && i < S.ult) {
    var mi = sum(S.ing.slice(0, n)) / n, mg = sum(S.gas.slice(0, n)) / n, ah = S.ing[i] - S.gas[i], ai = i ? S.ing[i - 1] : null, ag = i ? S.gas[i - 1] : null;
    bol = tb(["", MES[i], i ? MES[i - 1] : "", "media " + y], [["Ingresos", eur(S.ing[i]), i ? eur(ai) : "", eur(mi)], ["Gastos", eur(S.gas[i]), i ? eur(ag) : "", eur(mg)], ["Ahorro", eur(ah), i ? eur(ai - ag) : "", eur(mi - mg)], ["Tasa de ahorro", pc(ah / S.ing[i] * 100), i ? pc((ai - ag) / ai * 100) : "", pc((mi - mg) / mi * 100)]]);
    exc = S.partidas.map(function (p) { return { n: p.n, d: p.v[i] - sum(p.v.slice(0, n)) / n, v: p.v[i] }; }).filter(function (p) { return p.d > 40; }).sort(function (a, b) { return b.d - a.d; }).slice(0, 3);
    bol += '<p class="nt">' + (exc.length ? "Por encima de su media: " + exc.map(function (p) { return p.n + " (" + eur(p.v) + ", " + sg(p.d) + ")"; }).join("; ") + "." : "Ninguna partida se sale de lo habitual.") + "</p>";
  } else bol = '<p class="nt">La hoja de Drive aún no tiene cargado este mes.</p>';
  /* cartera */
  var F = A.PT.aportes().F, u = F[F.length - 1], a = F.length > 1 ? F[F.length - 2] : null, am = a ? A.PT.aportes().m[u.m] : null, NOM = { rv: "Renta variable", rf: "Renta fija y monetario", cr: "Capital riesgo", ef: "Efectivo" }, kd = {};
  C.pos.forEach(function (p) { kd[p.n] = p.k; });
  function cl(f) { var o = { rv: 0, rf: 0, cr: 0, ef: f.s }; Object.keys(f.u).forEach(function (q) { o[kd[q] || "rv"] += f.u[q][0] * f.u[q][1]; }); return o; }
  var c0 = a ? cl(a) : null, car = tb(["", "Valor", "Peso", c0 ? "Cambio" : ""], ["rv", "rf", "cr", "ef"].map(function (q) { return [NOM[q], eur(R.clases[q]), pc(R.clases[q] / R.total * 100), c0 ? sg(R.clases[q] - c0[q]) : ""]; }).concat([["Total", eur(R.total), "", c0 ? sg(R.cambio.tot) : ""]])), cam;
  if (a) {
    var G = Object.keys(u.u).filter(function (q) { return a.u[q]; }).map(function (q) { return { n: q, v: u.u[q][0] * u.u[q][1] - a.u[q][0] * a.u[q][1] - (am.p[q] || 0) }; }).sort(function (x, z) { return z.v - x.v; }), me = G[0], pe = G[G.length - 1];
    cam = "Aportado: " + eur(R.cambio.ap) + ". Mercado: " + sg(R.cambio.mer) + "." + (me.v > 0.5 ? " El que más suma: " + me.n + " (" + sg(me.v) + ")." : "") + (pe.v < -0.5 ? " El que más resta: " + pe.n + " (" + sg(pe.v) + ")." : "");
  } else {
    var fo = window.FONDOS ? Object.keys(window.FONDOS.r).filter(function (q) { return window.FONDOS.r[q].m != null && kd[q]; }).sort(function (x, z) { return window.FONDOS.r[z].m - window.FONDOS.r[x].m; }) : [];
    cam = "Primer informe: es el punto de partida, y el siguiente dirá cuánto pones tú y cuánto da el mercado." + (fo.length ? " En el último mes, el mejor de los que están en tu hoja es " + fo[0] + " (+" + pc(window.FONDOS.r[fo[0]].m) + ")." : "");
  }
  /* qué decidir: sale de los indicadores */
  var D = [], FO = R.fondo, gd = FO.vida + FO.cuota, mod = A.PY.model(A.S), k0 = A.PY.t0(), fy = mod.m.slice(k0, k0 + 12 - k0 % 12), cap = sum(fy.map(function (o) { return o.ahorro; })) / fy.length;
  if (!FO.hecha && FO.uc > FO.disp) { var ex = FO.uc - FO.disp + R.obj.colchon * gd, nc = Math.ceil((H.cap + ex) / 5000) * 5000; D.push([0, "<b>La escritura no está cubierta.</b> Faltan " + eur(FO.uc - FO.disp) + " para " + lab(FO.ent) + " con la opción guardada. Para llegar y conservar unos " + R.obj.colchon + " meses de gastos, la hipoteca tendría que ser de unos " + eur(nc) + ": " + eur(A.PY.qH(nc, H.tae, H.plazo)) + " al mes en vez de " + eur(FO.cuota - (H.capA ? H.capA / H.plazoA / 12 : 0)) + "."]); }
  else if (!FO.hecha && R.colchonDespues < R.obj.colchon) D.push([1, "<b>La escritura te deja con poco colchón:</b> " + R.colchonDespues.toFixed(1).replace(".", ",") + " meses de gastos."]);
  if (cap < R.plan - 50) D.push([1, "<b>El plan pide más de lo que ahorras.</b> Hasta diciembre de " + fy[0].y + " puedes ahorrar " + eur(cap) + " al mes de media y el plan es de " + eur(R.plan) + ". Decide si lo bajas o si la diferencia, " + eur(R.plan - cap) + " al mes, sale del saldo en cuenta (" + eur(R.clases.ef) + ")."]);
  if (R.L[1].e === 0 || R.L[1].e === 1) D.push([R.L[1].e, "<b>Aportas menos de lo previsto:</b> " + eur(R.aportado) + " frente a " + eur(R.previsto) + " en lo que va de año."]);
  if (R.L[0].e === 0 || R.L[0].e === 1) D.push([R.L[0].e, "<b>El patrimonio va por debajo de la ruta:</b> " + R.L[0].o + "."]);
  if (R.obj.rv == null || R.obj.iliq == null) D.push([-1, "<b>Falta tu cartera objetivo.</b> Hoy tienes " + pc(R.clases.rv / R.total * 100) + " en renta variable y " + pc(R.clases.cr / R.total * 100) + " en Cardumen. Sin un objetivo no se puede decir si es mucho o poco: dímelo por el chat y lo guardo."]);
  else [6, 5].forEach(function (q) { var x = R.L[q]; if (x.e < 2) D.push([x.e, "<b>" + x.n + ":</b> " + x.v + ", " + x.o + "."]); });
  if (S && S.hasP) { var ov = S.pp.map(function (p) { return { n: p.n, d: sum(p.v.slice(0, n)) - sum(p.b.slice(0, n)) }; }).sort(function (x, z) { return z.d - x.d; })[0]; if (ov && ov.d > 100) D.push([1, "<b>Gasto que más se pasa del presupuesto en " + y + ":</b> " + ov.n + ", " + sg(ov.d) + "."]); }
  D = D.slice(0, 5);
  document.body.innerHTML = '<div id="inf"><header><div><h1>Informe mensual</h1><p>' + MES[i].charAt(0).toUpperCase() + MES[i].slice(1) + " de " + y + '</p></div><p>Informe de Renta 4 del ' + C.fecha + "<br>Ingresos y gastos de la hoja Finanzas mensuales</p></header>" + k +
    '<div class="i2"><section><h2>El mes en tu bolsillo</h2>' + bol + "</section><section><h2>Tu cartera</h2>" + car + '<p class="nt">' + cam + "</p></section></div>" +
    '<section><h2>Qué va mal y qué decidir</h2><ul>' + (D.length ? D.map(function (x) { return '<li style="--e:' + COLS[x[0]] + '">' + x[1] + "</li>"; }).join("") : '<li style="--e:' + COLS[2] + '">Nada fuera de objetivo este mes.</li>') + "</ul></section>" +
    "<footer>Dinero para la escritura: lo que puedes vender hoy, sin Cardumen, más lo que ahorrarías hasta la firma, sin rentabilidad. Orientativo, no es asesoramiento personalizado.</footer></div>";
  var st = document.createElement("style"); st.textContent = "@page{size:A4;margin:0}html,body{background:#fff!important;margin:0!important;padding:0!important;display:block!important}#inf{width:210mm;box-sizing:border-box;padding:14mm 15mm 10mm;font:12px/1.55 Inter;color:#1c1a1f}#inf *{box-sizing:border-box}#inf header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #851a2e;padding-bottom:8px;margin-bottom:12px;position:static;width:auto;height:auto;background:none}#inf header p{margin:0;color:#625d68;text-align:right}#inf header div p{text-align:left;font-size:13px;color:#851a2e}#inf h1{font-size:22px;font-weight:600;margin:0;line-height:1.2}#inf h2{font-size:15px;font-weight:600;margin:22px 0 8px}#inf .ik{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}#inf .ik div{border:1px solid #e0dde3;border-left:4px solid var(--e);border-radius:8px;padding:8px 10px}#inf .ik small,#inf .ik em{display:block;font-style:normal;font-size:10.5px;line-height:1.4;color:#625d68}#inf .ik b{display:block;font-size:17px;font-weight:500;line-height:1.35}#inf .i2{display:grid;grid-template-columns:1fr 1fr;gap:20px}#inf table{width:100%;border-collapse:collapse;font-size:12px}#inf th{font-size:11px!important;font-weight:400;color:#625d68;text-align:left;border-bottom:1px solid #1c1a1f;padding:4px 3px;background:none}#inf td{border-bottom:1px solid #e6e3e9;padding:5px 3px}#inf .n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}#inf .nt{margin:7px 0 0;color:#4c4752}#inf ul{list-style:none;margin:0;padding:0}#inf li{border-left:4px solid var(--e);padding:3px 0 3px 10px;margin:0 0 8px}#inf li b{font-weight:600}#inf footer{margin-top:14px;padding-top:7px;border-top:1px solid #e0dde3;font-size:9.5px;color:#625d68}";
  document.head.appendChild(st);
  return document.getElementById("inf").getBoundingClientRect().height / 96 * 25.4;
};
