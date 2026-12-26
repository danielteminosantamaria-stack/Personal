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
    var C = window.CARTERA, cap0 = 0, ap0 = 0, sinViv = 0;
    if (C) { C.pos.forEach(function (x) { cap0 += x.v; }); C.plan.forEach(function (x) { ap0 += x.v; }); }
    if (S) S.grupos.forEach(function (g, gi) { if (g !== "Vivienda y hogar") sinViv += sum(S.gt[gi].slice(0, c)) / c; });
    var cartReal = cap0, cartMes = r0(ap0);
    var rr = store("plan_rent", 0), def = { cap: r0(cap0), mes: cartMes, rent: typeof rr === "number" ? rr : 0, edad: J.edadRetiro, ret: 4, obj: Math.max(500, Math.round(sinViv / 100) * 100) || 2000 };
    var P = store("plan_jub3", def), view = "esc", rv = "cap";
    host.innerHTML = head("Objetivo a largo plazo", "Jubilación en " + esc(J.destino), "Tienes " + n0 + " años. Cuánto capital reunirás, qué renta te dará y si cubre el gasto que quieres tener. Parte de tus datos reales y puedes cambiar todo. Orientativo.") +
      '<div class="card" id="jp"><div class="chead"><h2>Supuestos</h2><div class="ctl"><button class="btn ghost" id="jreset" type="button">Volver a datos reales</button></div></div><div class="form">' +
      field("jc", "Capital invertido hoy (€)", P.cap, "Por defecto, lo aportado a cartera en 2026") + field("jm", "Aportación mensual (€)", P.mes, "Por defecto, tu media mensual real a cartera") +
      field("jr", "Rentabilidad anual real (%)", P.rent, "Después de inflación") + field("jq", "Retirada anual sostenible (%)", P.ret, "Regla del 4 % por defecto") +
      field("jo", "Gasto mensual objetivo al jubilarte (€ de hoy)", P.obj, "Por defecto, tu gasto medio sin vivienda") + "</div>" +
      '<label for="je" style="display:block;margin-top:8px">Edad de retiro: <b id="jev"></b> años</label><input id="je" type="range" min="' + (n0 + 5) + '" max="75" value="' + P.edad + '" style="width:100%">' +
      '<p class="muted small cn" style="margin:8px 0 0">Valores de partida: capital = tu patrimonio real (' + eur(cartReal) + '), aportación = tu plan mensual actual (' + eur(cartMes) + '), rentabilidad real = 0 % (solo cuenta lo que ahorras), gasto objetivo = tu gasto medio sin vivienda' + (S ? " (" + eur(sinViv) + ")" : "") + ".</p></div>" +
      '<div class="kpis" id="jk"></div>' + card("jobj", "Objetivo de renta", "") +
      card("jevo", "Evolución del capital", seg("v", [["esc", "Escenarios"], ["base", "Base y aportado"], ["tabla", "Tabla"]], "esc"), "Las otras dos líneas prueban 2 puntos menos (sin bajar de 0 %) y 2 puntos más que tu supuesto. La línea punteada es el capital necesario para tu objetivo.") +
      card("jret", "Después de retirarte", "", "Se retira cada mes el gasto objetivo y el resto sigue invertido a la rentabilidad real.") +
      card("jsens", "Sensibilidad: renta mensual según aportación y edad de retiro", "", "Verde: cubre tu objetivo. Naranja: cubre más de la mitad. Rojo: menos de la mitad.") +
      '<p class="foot">Cálculo con aportación y rentabilidad constantes, en euros de hoy. Los mercados no se comportan así: usa las cifras como orden de magnitud. No es asesoramiento personalizado.</p>';

    function fv(age, r, A, K) { var n = Math.max(0, (age - n0) * 12), rm = Math.pow(1 + r, 1 / 12) - 1; return K * Math.pow(1 + rm, n) + (rm ? A * (Math.pow(1 + rm, n) - 1) / rm : A * n); }
    function need(age, r, K, cneed) { var n = Math.max(1, (age - n0) * 12), rm = Math.pow(1 + r, 1 / 12) - 1, g = Math.pow(1 + rm, n); return rm ? Math.max(0, (cneed - K * g) * rm / (g - 1)) : Math.max(0, (cneed - K) / n); }

    function run() {
      var K = num("jc"), A = num("jm"), r = num("jr") / 100, q = num("jq") / 100, ob = num("jo"), ed = num("je");
      document.getElementById("jev").textContent = ed;
      P = { cap: K, mes: A, rent: num("jr"), ret: num("jq"), obj: ob, edad: ed }; save("plan_jub3", P); save("plan_rent", +(P.rent) || 0);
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
        h = table(["Edad", "Aportado", "2 puntos menos", "Tu supuesto", "2 puntos más"], rows);
      } else {
        var ser = view === "base" ? [{ n: "Capital estimado", c: GR, v: base }, { n: "Lo aportado", c: GRIS, v: apo, dash: true, nodots: true }] : [{ n: "2 puntos más", c: VD, v: opt, nodots: true }, { n: "Tu supuesto", c: GR, v: base, nodots: true }, { n: "2 puntos menos", c: CAT[1], v: pes, nodots: true }, { n: "Lo aportado", c: GRIS, v: apo, dash: true, nodots: true }];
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


  return { jubilacion: jubilacion, toc: toc };
};
