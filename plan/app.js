(function () {
  "use strict";
  var app = document.getElementById("app"), D = null;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function eur(v, d) { return (v < 0 ? "-" : "") + Math.abs(v).toLocaleString("es-ES", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }) + " €"; }
  function pc(v, d) { return v.toLocaleString("es-ES", { minimumFractionDigits: d == null ? 1 : d, maximumFractionDigits: d == null ? 1 : d }) + "%"; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function num(id) { var e = document.getElementById(id); return e ? (parseFloat(String(e.value).replace(",", ".")) || 0) : 0; }
  function kpi(l, v, c) { return '<div class="kpi"><small>' + l + '</small><b class="' + (c || "") + '">' + v + "</b></div>"; }
  function store(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function b64(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }

  // ---------- acceso con contraseña ----------
  function decrypt(pw) {
    var E = window.PLAN_ENC, enc = new TextEncoder();
    return crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveKey"]).then(function (k) {
      return crypto.subtle.deriveKey({ name: "PBKDF2", salt: b64(E.salt), iterations: E.it, hash: "SHA-256" }, k, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    }).then(function (key) { return crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(E.iv) }, key, b64(E.ct)); })
      .then(function (buf) { return JSON.parse(new TextDecoder().decode(buf)); });
  }
  function gate(msg) {
    document.getElementById("nav").style.display = "none";
    app.innerHTML = '<div class="gate"><div class="card"><h1>Planificación económica</h1><p class="muted">Introduce la contraseña para ver tus datos.</p><form id="gf"><input type="password" id="gp" autocomplete="current-password" placeholder="Contraseña" aria-label="Contraseña"><div class="err" id="ge">' + esc(msg || "") + '</div><button class="btn" type="submit" style="width:100%;margin-top:6px">Entrar</button></form></div></div>';
    document.getElementById("gp").focus();
    document.getElementById("gf").addEventListener("submit", function (e) {
      e.preventDefault();
      var pw = document.getElementById("gp").value;
      decrypt(pw).then(function (d) { try { sessionStorage.setItem("plan_pw", pw); } catch (x) {} D = d; start(); }, function () { document.getElementById("ge").textContent = "Contraseña incorrecta."; });
    });
  }

  // ---------- inicio ----------
  function tile(h, ic, c, k, t, s) { return '<a class="tile" href="' + h + '" style="--c:' + c + '"><i aria-hidden="true">' + ic + '</i><span><small>' + k + "</small><b>" + t + "</b><span>" + s + "</span></span></a>"; }
  function resumenCalc() {
    var c = D.cerrados, ing = sum(D.ingresos.slice(0, c)) / c, gas = sum(D.gastos.slice(0, c)) / c;
    return { ing: ing, gas: gas, ah: ing - gas, tasa: ing ? (ing - gas) / ing * 100 : 0 };
  }
  function home() {
    var r = resumenCalc(), P = store("plan_pat", defPat()), tot = sum(P.map(function (x) { return +x.v || 0; }));
    app.innerHTML = '<div class="hero"><h1>Planificación económica</h1><p>Tu situación a largo plazo en un solo sitio: ahorro, jubilación en ' + esc(D.jubilacion.destino) + ', vivienda y cartera.</p><div class="herokpi">' +
      '<div><small>Ahorro medio al mes</small><b>' + eur(r.ah) + "</b></div><div><small>Tasa de ahorro</small><b>" + pc(r.tasa) + "</b></div><div><small>Patrimonio anotado</small><b>" + eur(tot) + "</b></div><div><small>Años hasta el retiro</small><b>" + (D.jubilacion.edadRetiro - D.jubilacion.edadActual) + "</b></div></div></div>" +
      '<div class="tiles">' + tile("#/resumen", "€", "#a3173f", "Hoy", "Resumen y patrimonio", "ingresos, gastos y lo que tienes") +
      tile("#/jubilacion", "⌛", "#2a5ca8", "Objetivo", "Jubilación en " + esc(D.jubilacion.destino), "retiro a los " + D.jubilacion.edadRetiro + " años") +
      tile("#/vivienda", "⌂", "#14a38b", "Compra", "Vivienda 17G e hipoteca", "entrega " + esc(D.piso.entrega)) +
      tile("#/cartera", "▤", "#8a5cc7", "Inversión", "Cartera personal", "posiciones y reparto") + "</div>" +
      '<p class="foot">Datos de tu Drive (' + esc(D.fuente) + "). Orientativo, no es asesoramiento personalizado.</p>";
  }

  // ---------- resumen y patrimonio ----------
  function defPat() { return [{ n: "Efectivo para la compra del piso", v: D.piso.efectivo }, { n: "Fondo de emergencia", v: 0 }, { n: "Inversiones", v: 0 }, { n: "Otros", v: 0 }]; }
  function resumen() {
    var c = D.cerrados, r = resumenCalc(), mx = Math.max.apply(null, D.ingresos.concat(D.gastos)), gmax = D.grupos[0][1];
    var bars = D.meses.map(function (m, i) { return '<div class="m"><div class="pair"><div class="b i" style="height:' + (D.ingresos[i] / mx * 100) + '%" title="Ingresos ' + eur(D.ingresos[i]) + '"></div><div class="b g" style="height:' + (D.gastos[i] / mx * 100) + '%" title="Gastos ' + eur(D.gastos[i]) + '"></div></div><small>' + m + "</small></div>"; }).join("");
    var hb = D.grupos.map(function (g) { return '<div class="hb"><span>' + esc(g[0]) + '</span><div class="t"><span style="width:' + (g[1] / gmax * 100) + '%"></span></div><em>' + eur(g[1]) + "</em></div>"; }).join("");
    var det = D.detalle.map(function (d) { return "<tr><td>" + esc(d[0]) + '</td><td class="num">' + eur(d[1]) + '</td><td class="num">' + eur(d[1] / c) + "</td></tr>"; }).join("");
    app.innerHTML = "<h1>Resumen y patrimonio</h1><p class=\"sub\">Meses cerrados: " + c + " de 2026. " + esc(D.fuente) + "</p>" +
      '<div class="kpis">' + kpi("Ingresos medios al mes", eur(r.ing)) + kpi("Gastos medios al mes", eur(r.gas)) + kpi("Ahorro medio al mes", eur(r.ah), r.ah >= 0 ? "pos" : "neg") + kpi("Tasa de ahorro", pc(r.tasa), r.tasa >= 0 ? "pos" : "neg") + "</div>" +
      '<div class="card"><h2>Ingresos y gastos por mes</h2><div class="bars">' + bars + '</div><div class="leg"><span><i style="background:var(--azul)"></i>Ingresos</span><span><i style="background:var(--gran)"></i>Gastos</span></div><p class="muted small">El último mes de la serie está incompleto y no entra en las medias.</p></div>' +
      '<div class="grid2"><div class="card"><h2>En qué gastas</h2>' + hb + '</div><div class="card"><h2>Partidas principales</h2><div class="table-wrap"><table><thead><tr><th>Partida</th><th class="num">Total</th><th class="num">Al mes</th></tr></thead><tbody>' + det + "</tbody></table></div></div></div>" +
      '<div class="card"><h2>Patrimonio</h2><p class="muted small" style="margin-top:0">Anota tus saldos. Se guardan solo en este navegador.</p><div id="pat"></div><p style="margin:10px 0 0"><button class="btn ghost" id="patadd" type="button">Añadir partida</button></p><p style="font-size:20px;margin:14px 0 0"><b id="pattot"></b></p></div>';
    var P = store("plan_pat", defPat());
    function draw() {
      document.getElementById("pat").innerHTML = P.map(function (x, i) { return '<div class="rowx" style="margin:6px 0"><input data-n="' + i + '" value="' + esc(x.n) + '" aria-label="Concepto"><input data-v="' + i + '" inputmode="decimal" value="' + esc(x.v) + '" style="max-width:150px;text-align:right" aria-label="Importe en euros"><button class="x" data-d="' + i + '" type="button" aria-label="Quitar">×</button></div>'; }).join("");
      document.getElementById("pattot").textContent = "Total: " + eur(sum(P.map(function (x) { return +x.v || 0; })));
    }
    draw();
    var box = document.getElementById("pat");
    box.addEventListener("change", function (e) { var t = e.target; if (t.hasAttribute("data-n")) P[t.getAttribute("data-n")].n = t.value; if (t.hasAttribute("data-v")) P[t.getAttribute("data-v")].v = parseFloat(String(t.value).replace(",", ".")) || 0; save("plan_pat", P); draw(); });
    box.addEventListener("click", function (e) { var d = e.target.getAttribute && e.target.getAttribute("data-d"); if (d != null) { P.splice(d, 1); save("plan_pat", P); draw(); } });
    document.getElementById("patadd").addEventListener("click", function () { P.push({ n: "Nueva partida", v: 0 }); save("plan_pat", P); draw(); });
  }

  // ---------- jubilación ----------
  function line(pts, W, H, col, fx, fy) { return '<polyline fill="none" stroke="' + col + '" stroke-width="2.5" stroke-linejoin="round" points="' + pts.map(function (p) { return fx(p[0]).toFixed(1) + "," + fy(p[1]).toFixed(1); }).join(" ") + '"/>'; }
  function jubilacion() {
    var J = D.jubilacion, S = store("plan_jub", { cap: 0, mes: 300, rent: 5, edad: J.edadRetiro, ret: 4 });
    app.innerHTML = "<h1>Jubilación en " + esc(J.destino) + "</h1><p class=\"sub\">Tienes " + J.edadActual + " años. Mueve las cifras y mira cuánto podrías tener al retirarte. Orientativo.</p>" +
      '<div class="card"><div class="form"><div><label for="jc">Capital invertido hoy (€)</label><input id="jc" inputmode="decimal" value="' + S.cap + '"></div><div><label for="jm">Aportación mensual (€)</label><input id="jm" inputmode="decimal" value="' + S.mes + '"></div><div><label for="jr">Rentabilidad anual real (%)</label><input id="jr" inputmode="decimal" value="' + S.rent + '"></div><div><label for="jq">Retirada anual sostenible (%)</label><input id="jq" inputmode="decimal" value="' + S.ret + '"></div></div>' +
      '<label for="je">Edad de retiro: <b id="jev"></b> años</label><input id="je" type="range" min="' + (J.edadActual + 5) + '" max="75" value="' + S.edad + '"><p class="muted small">Rentabilidad real = después de inflación. Con 5 % real, un reparto amplio de renta variable y renta fija es una hipótesis razonable, no una promesa.</p></div>' +
      '<div class="kpis" id="jk"></div><div class="card"><h2>Evolución del capital</h2><div id="jch"></div></div><div class="card"><h2>Por edades</h2><div class="table-wrap"><table><thead><tr><th>Edad</th><th class="num">Capital estimado</th><th class="num">Aportado</th></tr></thead><tbody id="jt"></tbody></table></div></div>' +
      '<p class="foot">Cálculo con aportación mensual constante y rentabilidad constante. Los mercados no se comportan así: usa la cifra como orden de magnitud.</p>';
    function run() {
      var K = num("jc"), A = num("jm"), r = num("jr") / 100, ed = num("je"), q = num("jq") / 100, n0 = J.edadActual;
      document.getElementById("jev").textContent = ed; save("plan_jub", { cap: K, mes: A, rent: num("jr"), edad: ed, ret: num("jq") });
      var rm = Math.pow(1 + r, 1 / 12) - 1;
      function fv(age) { var n = Math.max(0, (age - n0) * 12); return K * Math.pow(1 + rm, n) + (rm ? A * (Math.pow(1 + rm, n) - 1) / rm : A * n); }
      var cap = fv(ed), ap = K + A * (ed - n0) * 12;
      document.getElementById("jk").innerHTML = kpi("Capital a los " + ed, eur(cap)) + kpi("Renta mensual estimada", eur(cap * q / 12)) + kpi("Has aportado", eur(ap)) + kpi("Lo genera el mercado", eur(cap - ap), cap - ap >= 0 ? "pos" : "neg");
      var W = 700, H = 240, pl = 8, pb = 22, pts = [], pa = [], a;
      for (a = n0; a <= ed; a++) { pts.push([a, fv(a)]); pa.push([a, K + A * (a - n0) * 12]); }
      var my = Math.max(cap, 1), fx = function (x) { return pl + (x - n0) / Math.max(1, ed - n0) * (W - pl - 8); }, fy = function (y) { return H - pb - y / my * (H - pb - 10); };
      var ticks = "", step = Math.max(1, Math.round((ed - n0) / 7));
      for (a = n0; a <= ed; a += step) ticks += '<text x="' + fx(a).toFixed(1) + '" y="' + (H - 5) + '" font-size="11" fill="#575761" text-anchor="middle">' + a + "</text>";
      document.getElementById("jch").innerHTML = '<svg class="ch" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Capital estimado por edad"><line x1="0" x2="' + W + '" y1="' + (H - pb) + '" y2="' + (H - pb) + '" stroke="#e4e0e6"/>' + line(pa, W, H, "#9aa3b2", fx, fy) + line(pts, W, H, "#a3173f", fx, fy) + ticks + '</svg><div class="leg"><span><i style="background:#a3173f"></i>Capital estimado</span><span><i style="background:#9aa3b2"></i>Lo aportado</span></div>';
      document.getElementById("jt").innerHTML = [40, 50, 60, ed].filter(function (x, i, y) { return x > n0 && x <= ed && y.indexOf(x) === i; }).sort(function (x, y) { return x - y; }).map(function (x) { return "<tr><td>" + x + ' años</td><td class="num">' + eur(fv(x)) + '</td><td class="num">' + eur(K + A * (x - n0) * 12) + "</td></tr>"; }).join("");
    }
    ["jc", "jm", "jr", "jq", "je"].forEach(function (id) { document.getElementById(id).addEventListener("input", run); });
    run();
  }

  // ---------- vivienda ----------
  function vivienda() {
    var P = D.piso, S = store("plan_hip", { imp: P.hipoteca, anos: 25, tipo: 3 });
    app.innerHTML = "<h1>Vivienda 17G e hipoteca</h1><p class=\"sub\">Torres Dúo Bulevar, Burgos. " + esc(P.regimen) + ".</p>" +
      '<div class="kpis">' + kpi("Efectivo disponible", eur(P.efectivo)) + kpi("Hipoteca en estudio", eur(P.hipoteca)) + kpi("Colchón tras escriturar", eur(P.colchon)) + kpi("Entrega prevista", esc(P.entrega)) + "</div>" +
      '<div class="card"><h2>Simulador de hipoteca</h2><div class="form"><div><label for="hi">Importe (€)</label><input id="hi" inputmode="decimal" value="' + S.imp + '"></div><div><label for="ha">Plazo (años)</label><input id="ha" inputmode="decimal" value="' + S.anos + '"></div><div><label for="ht">Tipo de interés anual (%)</label><input id="ht" inputmode="decimal" value="' + S.tipo + '"></div></div></div>' +
      '<div class="kpis" id="hk"></div><div class="card"><h2>Deuda pendiente por año</h2><div id="hch"></div></div>' +
      '<div class="card"><h2>Hitos</h2><div class="table-wrap"><table><tbody><tr><td>Contrato de compraventa</td><td>' + esc(P.firma) + '</td></tr><tr><td>Titularidad</td><td>' + esc(P.regimen) + "</td></tr><tr><td>Entrega prevista</td><td>" + esc(P.entrega) + "</td></tr><tr><td>Aportación mensual a la vivienda</td><td>" + eur(D.jubilacion.aporteVivienda) + "</td></tr></tbody></table></div></div>" +
      '<p class="foot">Cuota con sistema francés (cuota constante). No incluye comisiones, seguros vinculados ni cambios de tipo.</p>';
    function run() {
      var M = num("hi"), n = num("ha") * 12, r = num("ht") / 1200;
      save("plan_hip", { imp: M, anos: num("ha"), tipo: num("ht") });
      var cu = n > 0 ? (r ? M * r / (1 - Math.pow(1 + r, -n)) : M / n) : 0, tot = cu * n;
      document.getElementById("hk").innerHTML = kpi("Cuota mensual", eur(cu)) + kpi("Cada uno al 50%", eur(cu / 2)) + kpi("Intereses totales", eur(tot - M)) + kpi("Total a devolver", eur(tot));
      var pts = [], bal = M, y;
      for (y = 0; y <= n / 12; y++) { pts.push([y, bal]); for (var k = 0; k < 12 && bal > 0; k++) bal = Math.max(0, bal * (1 + r) - cu); }
      var W = 700, H = 220, pb = 22, my = Math.max(M, 1), yrs = Math.max(1, n / 12), fx = function (x) { return 8 + x / yrs * (W - 16); }, fy = function (v) { return H - pb - v / my * (H - pb - 10); };
      var t = ""; for (y = 0; y <= yrs; y += Math.max(1, Math.round(yrs / 6))) t += '<text x="' + fx(y).toFixed(1) + '" y="' + (H - 5) + '" font-size="11" fill="#575761" text-anchor="middle">' + y + "</text>";
      document.getElementById("hch").innerHTML = '<svg class="ch" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Deuda pendiente por año"><line x1="0" x2="' + W + '" y1="' + (H - pb) + '" y2="' + (H - pb) + '" stroke="#e4e0e6"/>' + line(pts, W, H, "#14a38b", fx, fy) + t + '</svg><p class="muted small">Eje horizontal: años desde la firma de la hipoteca.</p>';
    }
    ["hi", "ha", "ht"].forEach(function (id) { document.getElementById(id).addEventListener("input", run); });
    run();
  }

  // ---------- cartera ----------
  function cartera() {
    var P = store("plan_cart", []);
    app.innerHTML = "<h1>Cartera personal</h1><p class=\"sub\">Anota tus posiciones y mira el reparto. Se guardan solo en este navegador.</p>" +
      '<div class="card"><div id="cl"></div><p style="margin:10px 0 0"><button class="btn ghost" id="cadd" type="button">Añadir posición</button></p></div><div class="kpis" id="ck"></div><div class="card"><h2>Reparto</h2><div id="cb"></div></div>' +
      '<p class="foot">La cuenta de IBKR conectada no muestra posiciones abiertas ahora mismo, por eso empieza vacía.</p>';
    function draw() {
      var t = sum(P.map(function (x) { return +x.v || 0; }));
      document.getElementById("cl").innerHTML = P.length ? P.map(function (x, i) { return '<div class="rowx" style="margin:6px 0"><input data-n="' + i + '" value="' + esc(x.n) + '" placeholder="Nombre" aria-label="Nombre"><input data-i="' + i + '" value="' + esc(x.i || "") + '" placeholder="ISIN" style="max-width:150px" aria-label="ISIN"><input data-v="' + i + '" inputmode="decimal" value="' + esc(x.v) + '" style="max-width:140px;text-align:right" aria-label="Importe en euros"><button class="x" data-d="' + i + '" type="button" aria-label="Quitar">×</button></div>'; }).join("") : '<p class="muted">Todavía no hay posiciones.</p>';
      document.getElementById("ck").innerHTML = kpi("Valor total", eur(t)) + kpi("Posiciones", P.length);
      var mx = Math.max.apply(null, P.map(function (x) { return +x.v || 0; }).concat([1]));
      document.getElementById("cb").innerHTML = P.length && t ? P.map(function (x) { var v = +x.v || 0; return '<div class="hb"><span>' + esc(x.n || "Sin nombre") + '</span><div class="t"><span style="width:' + (v / mx * 100) + '%;background:var(--gran)"></span></div><em>' + pc(v / t * 100) + "</em></div>"; }).join("") : '<p class="muted">Añade posiciones para ver el reparto.</p>';
    }
    draw();
    var box = document.getElementById("cl");
    box.addEventListener("change", function (e) { var t = e.target, g = function (a) { return t.getAttribute(a); }; if (t.hasAttribute("data-n")) P[g("data-n")].n = t.value; if (t.hasAttribute("data-i")) P[g("data-i")].i = t.value.toUpperCase().trim(); if (t.hasAttribute("data-v")) P[g("data-v")].v = parseFloat(String(t.value).replace(",", ".")) || 0; save("plan_cart", P); draw(); });
    box.addEventListener("click", function (e) { var d = e.target.getAttribute && e.target.getAttribute("data-d"); if (d != null) { P.splice(d, 1); save("plan_cart", P); draw(); } });
    document.getElementById("cadd").addEventListener("click", function () { P.push({ n: "", i: "", v: 0 }); save("plan_cart", P); draw(); });
  }

  // ---------- router ----------
  function route() {
    if (!D) return;
    var h = (location.hash || "#/").replace(/^#\/?/, "").split("/")[0], on = h || "";
    Array.prototype.forEach.call(document.querySelectorAll("#nav a"), function (a) { a.classList.toggle("on", a.getAttribute("data-n") === on); });
    ({ resumen: resumen, jubilacion: jubilacion, vivienda: vivienda, cartera: cartera }[h] || home)();
    window.scrollTo(0, 0);
  }
  function start() { document.getElementById("nav").style.display = ""; route(); }
  window.addEventListener("hashchange", route);
  var saved = null; try { saved = sessionStorage.getItem("plan_pw"); } catch (e) {}
  if (!window.crypto || !crypto.subtle) { app.innerHTML = '<p class="err">Este navegador no permite el cifrado necesario. Abre la página con https.</p>'; return; }
  if (saved) decrypt(saved).then(function (d) { D = d; start(); }, function () { gate(); }); else gate();
})();
