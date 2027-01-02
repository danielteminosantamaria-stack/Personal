/* Pestañas mensuales de "Resumen y patrimonio": un panel por mes con todas las vistas y gráficos.
   Sin librerías: SVG y HTML propios. Se inicia desde app.js con las utilidades compartidas. */
window.PlanMeses = function (U) {
  "use strict";
  var esc = U.esc, eur = U.eur, pc = U.pc, sum = U.sum, store = U.store, save = U.save;

  // Colores por entidad (orden fijo): azul, naranja, aqua, amarillo, magenta, verde, violeta, rojo
  var CAT = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
  var C_ING = "#2a5ca8", C_GAS = "#a3173f", C_PREV = "#9aa3b2", C_MEDIA = "#7fb0e8", C_POS = "#1f7a4d", C_NEG = "#c2570f";
  var SHORT = { "Vivienda y hogar": "Vivienda", "Ocio, viajes y suscripciones": "Ocio y viajes", "Salud y deporte": "Salud", "Supermercado": "Súper", "Formación": "Formación", "Transporte": "Transp.", "Personal": "Personal", "Otros": "Otros" };
  var DIM = "#575761";

  function r2(x) { return Math.round(x * 100) / 100; }
  function k(v) { var a = Math.abs(v), s = a >= 1e6 ? (a / 1e6).toFixed(1).replace(".", ",") + " M" : a >= 1000 ? (a / 1000).toFixed(a >= 10000 ? 0 : 1).replace(".", ",") + " k" : String(Math.round(a)); return (v < 0 ? "-" : "") + s; }
  function at(s) { return esc(s).replace(/\n/g, "&#10;"); }
  function nice(min, max, n) {
    var span = (max - min) || 1, raw = span / n, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p, s = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p, lo = Math.floor(min / s) * s, hi = Math.ceil(max / s) * s, t = [], v;
    for (v = lo; v <= hi + s / 2; v += s) t.push(+v.toFixed(6));
    return t;
  }
  function legend(items) { return '<div class="leg">' + items.map(function (i) { return '<span><i style="background:' + i[1] + '"></i>' + esc(i[0]) + "</span>"; }).join("") + "</div>"; }

  // ---------- tooltip común ----------
  var tip = null;
  function ensureTip() {
    if (tip) return;
    tip = document.createElement("div"); tip.id = "ptip"; tip.setAttribute("role", "tooltip"); document.body.appendChild(tip);
    function show(e) {
      var t = e.target.closest ? e.target.closest("[data-tip]") : null;
      if (!t) { tip.style.display = "none"; return; }
      tip.textContent = t.getAttribute("data-tip"); tip.style.display = "block";
      var x = e.clientX, y = e.clientY;
      if (e.type === "focusin") { var r = t.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top; }
      var w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = Math.max(6, Math.min(window.innerWidth - w - 6, x + 14)) + "px";
      tip.style.top = Math.max(6, y - h - 12 < 6 ? y + 18 : y - h - 12) + "px";
      /* en los gráficos de líneas que suben, el cuadro va arriba y al lado de la raya, donde no tapa nada */
      if (t.hasAttribute("data-lado")) { var q = t.getBoundingClientRect(), c = q.left + q.width / 2, sv = t.ownerSVGElement.getBoundingClientRect(); tip.style.left = (c - w - 14 > sv.left - 20 ? c - w - 14 : c + 14) + "px"; tip.style.top = Math.max(6, q.top - 4) + "px"; }
    }
    document.addEventListener("mousemove", show); document.addEventListener("focusin", show);
    document.addEventListener("click", show); document.addEventListener("scroll", function () { tip.style.display = "none"; }, true);
  }

  // ---------- datos derivados ----------
  var RT = "resumen", AN27 = false;
  /* año que se está viendo: cambia los enlaces */
  function anio(a) { AN27 = a === 2027; RT = AN27 ? "proyeccion" : "resumen"; }
  function derive(M) {
    var fuentes = Object.keys(M.ingresos), grupos = Object.keys(M.gastos), partidas = [], m, gi;
    grupos.forEach(function (g, gi) { Object.keys(M.gastos[g]).forEach(function (p) { var v = M.gastos[g][p]; if (sum(v) > 0) partidas.push({ n: p, g: g, gi: gi, v: v }); }); });
    var S = { M: M, fuentes: fuentes, grupos: grupos, partidas: partidas, ing: [], gas: [], ah: [], gt: grupos.map(function () { return []; }), cer: M.cerrado, ult: M.ultimo };
    for (m = 0; m < 12; m++) {
      S.ing[m] = r2(sum(fuentes.map(function (f) { return M.ingresos[f][m]; })));
      S.gas[m] = r2(sum(partidas.map(function (p) { return p.v[m]; })));
      S.ah[m] = r2(S.ing[m] - S.gas[m]);
      for (gi = 0; gi < grupos.length; gi++) S.gt[gi][m] = r2(sum(partidas.filter(function (p) { return p.gi === gi; }).map(function (p) { return p.v[m]; })));
    }
    S.avg = function (arr) { return sum(arr.slice(0, S.cer)) / Math.max(1, S.cer); };
    var P = M.presupuesto, tipo = M.tipo || {}, z12 = function () { var a = [], q; for (q = 0; q < 12; q++) a.push(0); return a; };
    S.hasP = !!P; S.hasta = P ? P.hasta : 0; S.pp = []; S.nec = []; S.cap = []; S.pi = []; S.pg = []; S.pgt = grupos.map(function () { return []; }); S.si = []; S.siP = []; S.left = []; S.leftP = [];
    if (P) {
      grupos.forEach(function (g, gi) {
        var u = {}; Object.keys(M.gastos[g] || {}).forEach(function (p) { u[p] = 1; }); Object.keys(P.gastos[g] || {}).forEach(function (p) { u[p] = 1; });
        Object.keys(u).forEach(function (p) {
          var v = (M.gastos[g] || {})[p] || z12(), b = (P.gastos[g] || {})[p] || z12();
          if (sum(v) + sum(b) > 0) S.pp.push({ n: p, g: g, gi: gi, v: v, b: b, t: tipo[p] === "N" ? "N" : "C" });
        });
      });
      for (m = 0; m < 12; m++) {
        S.pi[m] = r2(sum(Object.keys(P.ingresos).map(function (f) { return P.ingresos[f][m]; })));
        S.pg[m] = r2(sum(S.pp.map(function (p) { return p.b[m]; })));
        for (gi = 0; gi < grupos.length; gi++) S.pgt[gi][m] = r2(sum(S.pp.filter(function (p) { return p.gi === gi; }).map(function (p) { return p.b[m]; })));
        S.nec[m] = r2(sum(S.pp.filter(function (p) { return p.t === "N"; }).map(function (p) { return p.v[m]; })));
        S.cap[m] = r2(sum(S.pp.filter(function (p) { return p.t === "C"; }).map(function (p) { return p.v[m]; })));
        S.si[m] = r2(sum(Object.keys(M.ahorro).map(function (k2) { return M.ahorro[k2][m]; })));
        S.siP[m] = r2(sum(Object.keys(P.ahorro).map(function (k2) { return P.ahorro[k2][m]; })));
        S.left[m] = r2(S.ing[m] - S.gas[m] - S.si[m]);
        S.leftP[m] = r2(S.pi[m] - S.pg[m] - S.siP[m]);
      }
    }
    return S;
  }

  // ---------- componentes gráficos ----------
  function vbar(cats, series, o) {
    o = o || {};
    var W = o.w === 1000 ? ANCHO(1) : o.w || CWID(), H = o.w ? (o.h || 260) : CHH(o.h || 260), pl = 44, pr = 8, pt = 16, pb = 28, all = [], i, j, tot = [];
    if (o.stack) { for (i = 0; i < cats.length; i++) tot.push(sum(series.map(function (s) { return s.v[i]; }))); all = tot.concat([0]); }
    else series.forEach(function (s) { all = all.concat(s.v); });
    var tk = nice(Math.min.apply(null, all.concat([0])), Math.max.apply(null, all.concat([0])), 4), lo = tk[0], hi = tk[tk.length - 1];
    function y(v) { return pt + (hi - v) / ((hi - lo) || 1) * (H - pt - pb); }
    var gw = (W - pl - pr) / cats.length, ns = o.stack ? 1 : series.length, bw = Math.min(o.stack ? 44 : o.labels && cats.length <= 4 ? 56 : 34, gw * 0.78 / ns - 2);
    var g = "";
    tk.forEach(function (t) { g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(t).toFixed(1) + '" y2="' + y(t).toFixed(1) + '" stroke="' + (t === 0 ? "#b9b4bd" : "#ece9ee") + '"/><text x="' + (pl - 6) + '" y="' + (y(t) + 4).toFixed(1) + '" font-size="11" fill="' + DIM + '" text-anchor="end">' + k(t) + "</text>"; });
    var bars = "", lbl = "";
    cats.forEach(function (c, ci) {
      var cx = pl + gw * ci + gw / 2;
      if (o.stack) {
        var acc = 0;
        series.forEach(function (s) {
          var v = s.v[ci]; if (!(v > 0)) return;
          var y1 = y(acc + v), y0 = y(acc), h = Math.max(0, y0 - y1 - 2);
          bars += '<rect x="' + (cx - bw / 2).toFixed(1) + '" y="' + y1.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="2" fill="' + s.c + '" data-tip="' + at(c + " · " + s.n + ": " + eur(v) + "\nTotal del mes: " + eur(tot[ci])) + '" tabindex="0"' + (o.go ? ' data-go="#/' + RT + '/m' + (ci + 1) + '"' : "") + "/>";
          acc += v;
        });
      } else {
        series.forEach(function (s, si) {
          var v = s.v[ci], x = cx - (ns * (bw + 2) - 2) / 2 + si * (bw + 2), yy = y(Math.max(v, 0)), h = Math.max(1, Math.abs(y(v) - y(0)));
          bars += '<rect x="' + x.toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3" fill="' + (s.cf ? s.cf(v) : s.c) + '" data-tip="' + at(c + " · " + s.n + ": " + eur(v)) + '" tabindex="0"' + (o.go ? ' data-go="#/' + RT + '/m' + (ci + 1) + '"' : "") + "/>";
          /* si la cifra chocaría con la de la barra anterior, se aparta una línea */
          var ly = v >= 0 ? yy - 4 : yy + h + 3, tx = x + bw / 2, tw = String(k(v)).length * 3.6;
          if (o.labels && bw > 20 && o._u && o._u.s === (v >= 0) && tx - tw < o._u.x + 2 && Math.abs(ly - o._u.y) < 13) ly = o._u.y + (v >= 0 ? -13 : 13);
          if (o.labels && bw > 20) o._u = { x: tx + tw, y: ly, s: v >= 0 };
          if (o.labels && bw > 20) lbl += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + ly.toFixed(1) + '"' + (v >= 0 ? "" : ' dominant-baseline="hanging"') + ' font-size="10.5" fill="' + DIM + '" text-anchor="middle">' + k(v) + "</text>";
        });
      }
      if (!o.step || ci % o.step === 0 || ci === cats.length - 1 && cats.length % o.step === 1) lbl += '<text x="' + cx.toFixed(1) + '" y="' + (H - 8) + '" font-size="11.5" fill="' + DIM + '" text-anchor="middle">' + esc(c) + "</text>";
    });
    return '<svg class="ch' + (o.w ? " wide" : "") + '" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(o.aria || "Gráfico de barras") + '">' + g + bars + lbl + "</svg>";
  }

  /* ancho real en píxeles (media página o entera) y alto fijo: así los gráficos no crecen con la pantalla */
  function ANCHO(f) { var a = document.getElementById("app"), w = (a ? a.clientWidth : 1200) - 64; return Math.max(400, Math.round(w * f - 56)); }
  function CWID() { var a = document.getElementById("app"); return ANCHO(a && !a.classList.contains("mgrid") ? 1 : 0.5); }
  function CHH() { return 176; }
  function lines(labels, series, o) {
    o = o || {};
    var W = o.w || CWID(), H = o.w ? 260 : CHH(260), pl = 48, pr = 14, pt = 14, pb = 28, all = [], n = labels.length;
    series.forEach(function (s) { s.v.forEach(function (v) { if (v != null) all.push(v); }); });
    var tk = nice(Math.min.apply(null, all.concat([0])), Math.max.apply(null, all.concat([0])), 4), lo = tk[0], hi = tk[tk.length - 1];
    function y(v) { return pt + (hi - v) / ((hi - lo) || 1) * (H - pt - pb); }
    function x(i) { return n > 1 ? pl + i / (n - 1) * (W - pl - pr) : (pl + W - pr) / 2; }
    var out = "";
    tk.forEach(function (t) { out += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(t).toFixed(1) + '" y2="' + y(t).toFixed(1) + '" stroke="' + (t === 0 ? "#b9b4bd" : "#ece9ee") + '"/><text x="' + (pl - 6) + '" y="' + (y(t) + 4).toFixed(1) + '" font-size="11" fill="' + DIM + '" text-anchor="end">' + (o.fmt ? o.fmt(t) : k(t)) + "</text>"; });
    if (o.hi != null && o.hi < n) out += '<rect x="' + (x(o.hi) - 14).toFixed(1) + '" y="' + pt + '" width="28" height="' + (H - pt - pb) + '" fill="#a3173f" opacity=".07" rx="6"/>';
    labels.forEach(function (l, i) { if (n > 12) { var stp = Math.ceil(n / 8); if (i !== n - 1 && (i % stp || n - 1 - i < stp * 0.7)) return; } out += '<text x="' + x(i).toFixed(1) + '" y="' + (H - 8) + '" font-size="11.5" fill="' + (i === o.hi ? "#a3173f" : DIM) + '" font-weight="' + (i === o.hi ? 700 : 400) + '" text-anchor="middle">' + esc(l) + "</text>"; });
    series.forEach(function (s) {
      var pts = [], dots = "";
      s.v.forEach(function (v, i) { if (v == null) return; pts.push(x(i).toFixed(1) + "," + y(v).toFixed(1)); dots += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="' + (i === o.hi ? 5 : 3.5) + '" fill="' + (s.hollow && s.hollow(i) ? "#fff" : s.c) + '" stroke="' + (s.hollow && s.hollow(i) ? s.c : "#fff") + '" stroke-width="2"/>'; });
      out += '<polyline fill="none" stroke="' + s.c + '" stroke-width="' + (s.w || 2.5) + '" stroke-linejoin="round" stroke-linecap="round" points="' + pts.join(" ") + '"' + (s.dash ? ' stroke-dasharray="6 4"' : "") + "/>" + (s.nodots ? "" : dots);
    });
    var cw = n > 1 ? (W - pl - pr) / (n - 1) : 60;
    labels.forEach(function (l, i) {
      var t = (o.names ? o.names[i] : l) + series.map(function (s) { return s.v[i] == null ? "" : "\n" + s.n + ": " + (o.fmt ? o.fmt(s.v[i]) : eur(s.v[i])); }).join("");
      out += '<rect x="' + (x(i) - cw / 2).toFixed(1) + '" y="' + pt + '" width="' + cw.toFixed(1) + '" height="' + (H - pt - pb) + '" fill="transparent" data-tip="' + at(t) + '" tabindex="0"/>';
    });
    return '<svg class="ch' + (o.half ? " half" : "") + '" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(o.aria || "Gráfico de líneas") + '">' + out + "</svg>";
  }

  function donut(items, centro) {
    var tot = sum(items.map(function (i) { return i.v; })), R = 88, sw = 26, Cc = 2 * Math.PI * R, st = 0, arcs = "";
    items.forEach(function (it) {
      var len = it.v / tot * Cc, gap = items.length > 1 ? 2 : 0, d = Math.max(0.5, len - gap);
      arcs += '<circle cx="110" cy="110" r="' + R + '" fill="none" stroke="' + it.c + '" stroke-width="' + sw + '" stroke-dasharray="' + d.toFixed(2) + " " + (Cc - d).toFixed(2) + '" stroke-dashoffset="' + (-st).toFixed(2) + '" transform="rotate(-90 110 110)" data-tip="' + at(it.n + ": " + eur(it.v, 2) + " (" + pc(it.v / tot * 100) + ")") + '" tabindex="0"/>';
      st += len;
    });
    var svg = '<svg viewBox="0 0 220 220" class="dn" role="img" aria-label="Gráfico circular">' + arcs + '<text x="110" y="104" text-anchor="middle" font-size="11" fill="' + DIM + '">' + esc(centro || "Total") + '</text><text x="110" y="126" text-anchor="middle" font-size="19" font-weight="700" fill="#1c1c26">' + eur(tot) + "</text></svg>";
    var lg = '<div class="dl">' + items.map(function (it) { return '<div data-tip="' + at(it.n + ": " + eur(it.v, 2)) + '"><i style="background:' + it.c + '"></i><span>' + esc(it.n) + "</span><b>" + eur(it.v) + "</b><em>" + pc(it.v / tot * 100) + "</em></div>"; }).join("") + "</div>";
    return '<div class="donutwrap">' + svg + lg + "</div>";
  }

  function hbars(items) {
    var mx = Math.max.apply(null, items.map(function (i) { return i.v; }).concat([1])), tot = sum(items.map(function (i) { return i.v; }));
    return items.map(function (it) { return '<div class="hb" data-tip="' + at(it.n + ": " + eur(it.v, 2) + " (" + pc(it.v / tot * 100) + ")") + '" tabindex="0"><span>' + esc(it.n) + '</span><div class="t"><span style="width:' + (it.v / mx * 100).toFixed(1) + "%;background:" + it.c + '"></span></div><em>' + eur(it.v) + "</em></div>"; }).join("");
  }

  function treemap(items) {
    var W = 700, H = 320, out = [], tot = sum(items.map(function (i) { return i.v; }));
    function split(list, x, y, w, h) {
      if (!list.length) return;
      if (list.length === 1) { out.push({ it: list[0], x: x, y: y, w: w, h: h }); return; }
      var t = sum(list.map(function (i) { return i.v; })), acc = 0, kk = 0;
      while (kk < list.length - 1) { if (kk > 0 && acc + list[kk].v > t / 2) break; acc += list[kk].v; kk++; }
      var f = acc / t, a = list.slice(0, kk), b = list.slice(kk);
      if (w >= h) { split(a, x, y, w * f, h); split(b, x + w * f, y, w * (1 - f), h); } else { split(a, x, y, w, h * f); split(b, x, y + h * f, w, h * (1 - f)); }
    }
    split(items.slice().sort(function (p, q) { return q.v - p.v; }), 0, 0, W, H);
    var svg = out.map(function (r) {
      var big = r.w > 78 && r.h > 38, w2 = Math.max(0, r.w - 3), h2 = Math.max(0, r.h - 3), nm = r.it.n.length > r.w / 7 ? r.it.n.slice(0, Math.max(3, Math.floor(r.w / 7) - 1)) + "…" : r.it.n;
      return '<rect x="' + (r.x + 1.5).toFixed(1) + '" y="' + (r.y + 1.5).toFixed(1) + '" width="' + w2.toFixed(1) + '" height="' + h2.toFixed(1) + '" rx="5" fill="' + r.it.c + '" data-tip="' + at(r.it.n + ": " + eur(r.it.v, 2) + " (" + pc(r.it.v / tot * 100) + ")") + '" tabindex="0"/>' +
        (big ? '<text x="' + (r.x + 9).toFixed(1) + '" y="' + (r.y + 20).toFixed(1) + '" font-size="12" font-weight="700" fill="#fff" style="paint-order:stroke;stroke:rgba(0,0,0,.35);stroke-width:2.5px" pointer-events="none">' + esc(nm) + '</text><text x="' + (r.x + 9).toFixed(1) + '" y="' + (r.y + 36).toFixed(1) + '" font-size="12" fill="#fff" style="paint-order:stroke;stroke:rgba(0,0,0,.35);stroke-width:2.5px" pointer-events="none">' + eur(r.it.v) + "</text>" : "");
    }).join("");
    return '<svg class="ch" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Mapa de rectángulos">' + svg + "</svg>";
  }

  function tabla(items, tot) {
    return '<div class="table-wrap"><table><thead><tr><th>Concepto</th><th class="num">Importe</th><th class="num">Peso</th></tr></thead><tbody>' +
      items.map(function (i) { return '<tr><td><i class="sw" style="background:' + i.c + '"></i>' + esc(i.n) + '</td><td class="num">' + eur(i.v, 2) + '</td><td class="num">' + pc(i.v / tot * 100) + "</td></tr>"; }).join("") +
      '</tbody><tfoot><tr><th>Total</th><th class="num">' + eur(tot, 2) + '</th><th class="num">100%</th></tr></tfoot></table></div>';
  }

  function waterfall(S, m) {
    var steps = [{ n: "Ingresos", v: S.ing[m], t: "tot", c: C_ING }], run = S.ing[m], W = CWID(), H = 194, pl = 44, pr = 8, pt = 16, pb = 44;
    S.grupos.forEach(function (g, gi) { if (S.gt[gi][m] > 0) steps.push({ n: g, v: -S.gt[gi][m], c: CAT[gi % 8] }); });
    steps.push({ n: S.ah[m] >= 0 ? "Ahorro" : "Déficit", v: S.ah[m], t: "tot", c: S.ah[m] >= 0 ? C_POS : C_NEG });
    var lv = [0, S.ing[m]], pos = 0, i;
    steps.forEach(function (s) { if (s.t !== "tot") { pos += s.v; lv.push(S.ing[m] + pos); } });
    var tk = nice(Math.min.apply(null, lv.concat([0])), Math.max.apply(null, lv), 4), lo = tk[0], hi = tk[tk.length - 1];
    function y(v) { return pt + (hi - v) / ((hi - lo) || 1) * (H - pt - pb); }
    var gw = (W - pl - pr) / steps.length, bw = Math.min(54, gw - 8), out = "";
    tk.forEach(function (t) { out += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(t).toFixed(1) + '" y2="' + y(t).toFixed(1) + '" stroke="' + (t === 0 ? "#b9b4bd" : "#ece9ee") + '"/><text x="' + (pl - 6) + '" y="' + (y(t) + 4).toFixed(1) + '" font-size="11" fill="' + DIM + '" text-anchor="end">' + k(t) + "</text>"; });
    run = 0;
    steps.forEach(function (s, idx) {
      var a, b, cx = pl + gw * idx + gw / 2, lab = SHORT[s.n] || s.n;
      if (s.t === "tot") { a = 0; b = s.v; if (idx === 0) run = s.v; } else { a = run; b = run + s.v; run = b; }
      var top = y(Math.max(a, b)), h = Math.max(1.5, Math.abs(y(a) - y(b)));
      out += '<rect x="' + (cx - bw / 2).toFixed(1) + '" y="' + top.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3" fill="' + s.c + '" data-tip="' + at(s.n + ": " + (s.v < 0 && s.t !== "tot" ? "-" : "") + eur(Math.abs(s.v), 2)) + '" tabindex="0"/>';
      out += '<text x="' + cx.toFixed(1) + '" y="' + (top - 4).toFixed(1) + '" font-size="10.5" fill="' + DIM + '" text-anchor="middle">' + k(s.v) + "</text>";
      out += '<text x="' + cx.toFixed(1) + '" y="' + (H - 26 + (idx % 2 ? 16 : 0)) + '" font-size="11" fill="' + DIM + '" text-anchor="middle">' + esc(lab.length > 11 ? lab.slice(0, 10) + "…" : lab) + "</text>";
      if (idx < steps.length - 1 && s.t !== "tot") out += "";
    });
    return '<svg class="ch wf" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Cascada de ingresos a ahorro">' + out + "</svg>";
  }

  function diverging(items, la, lb) {
    la = la || "Este mes"; lb = lb || "Media mensual";
    var mx = Math.max.apply(null, items.map(function (i) { return Math.abs(i.d); }).concat([1]));
    return items.map(function (i) {
      var w = Math.abs(i.d) / mx * 50, up = i.d > 0;
      return '<div class="dv" data-tip="' + at(i.n + "\n" + la + ": " + eur(i.v, 2) + "\n" + lb + ": " + eur(i.avg, 2) + "\nDiferencia: " + (up ? "+" : "") + eur(i.d, 2)) + '" tabindex="0"><span>' + esc(i.n) + '</span><div class="t"><u></u><b style="' + (up ? "left:50%" : "right:50%") + ";width:" + w.toFixed(1) + "%;background:" + (up ? C_NEG : "#257de0") + '"></b></div><em class="' + (up ? "neg" : "pos") + '">' + (up ? "▲ +" : "▼ ") + eur(i.d) + "</em></div>";
    }).join("");
  }

  /* Partidas por meses. "med": color según se aparte de su media (granate, más; verde, menos); "imp": más oscuro cuanto más dinero. hi: mes que se está viendo.
     Los grupos salen cerrados, con su total; al pulsar uno se abren sus partidas (MAB recuerda cuáles mientras no se recargue) */
  var MAB = {};
  function heat(S, hi, mode) {
    var n = S.ult, M = S.M, h = "", lastG = -1;
    var rows = S.partidas.filter(function (r) { return sum(r.v.slice(0, n)) > 0; }).sort(function (a, b) { return a.gi - b.gi || sum(b.v) - sum(a.v); });
    var gmx = Math.max.apply(null, S.gt.map(function (r) { return Math.max.apply(null, r.slice(0, n)); }).concat([1])), gs = rows.map(function (r) { return r.g; }).filter(function (g, i, a) { return a.indexOf(g) === i; }), todo = gs.every(function (g) { return MAB[g]; });
    function num(v) { return eur(v).replace(/\s*€/, ""); }
    function cl(i) { return ' class="num' + (i === hi ? " cur" : "") + '"'; }
    function celdas(nom, v, a) {
      return v.slice(0, n).map(function (v, i) {
        var d = v - a, o = 0, c = "163,23,63", tip = nom + " · " + M.nombres[i] + ": " + eur(v, 2) + "\nSu media: " + eur(a, 2) + "\nDiferencia: " + (d > 0 ? "+" : "") + eur(d, 2);
        if (mode === "imp") o = v > 0 ? 0.06 + 0.74 * Math.sqrt(v / gmx) : 0;
        else if (v > 0 && Math.abs(d) >= 10 && Math.abs(d) >= a * 0.1) { o = 0.1 + 0.6 * Math.min(1, Math.abs(d) / Math.max(a * 1.5, 80)); if (d < 0) { c = "23,137,122"; o = Math.min(o, 0.42); } }
        return "<td" + cl(i) + '><span class="hv" style="' + (o ? "background:rgba(" + c + "," + o.toFixed(2) + ")" + (o > 0.56 ? ";color:#fff" : "") : "") + '" data-tip="' + at(tip) + '">' + (v > 0 ? num(v) : '<i class="nd">·</i>') + "</span></td>";
      }).join("") + '<td class="num md">' + num(a) + '</td><td class="num">' + num(sum(v.slice(0, n))) + "</td>";
    }
    h += '<div class="table-wrap" data-nocx="1"><table class="mapa"><thead><tr><th><button type="button" class="mtd" data-todo="' + (todo ? 0 : 1) + '">' + (todo ? "Cerrar todo" : "Abrir todo") + "</button></th>" + M.meses.slice(0, n).map(function (mm, i) { return "<th" + cl(i) + "><span>" + mm + "</span></th>"; }).join("") + '<th class="num">Media</th><th class="num">Total</th></tr></thead><tbody>';
    rows.forEach(function (r) {
      if (r.gi !== lastG) { lastG = r.gi; h += '<tr class="gh" data-mg="' + esc(r.g) + '"><td><button type="button" class="mgb" aria-expanded="' + !!MAB[r.g] + '"><i class="fl"></i><i class="sw" style="background:' + CAT[r.gi % 8] + '"></i>' + esc(r.g) + "</button></td>" + celdas(r.g, S.gt[r.gi], S.avg(S.gt[r.gi])) + "</tr>"; }
      h += '<tr class="mpa"' + (MAB[r.g] ? "" : " hidden") + ' data-de="' + esc(r.g) + '"><td>' + esc(r.n) + "</td>" + celdas(r.n, r.v, S.avg(r.v)) + "</tr>";
    });
    return h + "</tbody><tfoot><tr><th>Total</th>" + S.gas.slice(0, n).map(function (q, i) { return "<th" + cl(i) + ">" + num(q) + "</th>"; }).join("") + '<th class="num md">' + num(S.avg(S.gas)) + '</th><th class="num">' + num(sum(S.gas.slice(0, n))) + "</th></tr></tfoot></table></div>" + (mode === "imp" ? legend([["Poco dinero", "rgba(163,23,63,.12)"], ["Mucho dinero", "rgba(163,23,63,.8)"]]) : legend([["Por encima de su media", "rgba(163,23,63,.55)"], ["Lo habitual", "#efeef2"], ["Por debajo de su media", "rgba(23,137,122,.42)"]]));
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest(".mapa"); if (!t) return; var b = e.target.closest(".mtd"), g = e.target.closest("tr.gh"); if (!b && !g) return;
    var G = t.querySelectorAll("tr.gh"); if (b) Array.prototype.forEach.call(G, function (x) { MAB[x.getAttribute("data-mg")] = b.getAttribute("data-todo") === "1"; }); else { var k = g.getAttribute("data-mg"); MAB[k] = !MAB[k]; }
    Array.prototype.forEach.call(G, function (x) { x.querySelector(".mgb").setAttribute("aria-expanded", String(!!MAB[x.getAttribute("data-mg")])); });
    Array.prototype.forEach.call(t.querySelectorAll("tr.mpa"), function (x) { x.hidden = !MAB[x.getAttribute("data-de")]; });
    var td = t.querySelector(".mtd"), all = Array.prototype.every.call(G, function (x) { return MAB[x.getAttribute("data-mg")]; }); td.textContent = all ? "Cerrar todo" : "Abrir todo"; td.setAttribute("data-todo", all ? "0" : "1");
  });

  // ---------- tarjetas con controles ----------
  function seg(key, opts, cur) {
    return '<div class="seg" role="group">' + opts.map(function (o) { return '<button type="button" data-k="' + key + '" data-v="' + o[0] + '" aria-pressed="' + (o[0] === cur) + '" class="' + (o[0] === cur ? "on" : "") + '">' + o[1] + "</button>"; }).join("") + "</div>";
  }
  var uid = 0;
  function mount(host, title, controls, render, note) {
    var id = "c" + (++uid), state = {}, el = document.createElement("div");
    controls.forEach(function (c) { state[c.k] = c.def; });
    el.className = "card" + (/partida|Lectura|calor|^Presupuesto frente a real$/i.test(title) ? " wide" : ""); el.innerHTML = '<div class="chead"><h2>' + title + '</h2><div class="ctl"></div></div><div class="cb"></div>' + (note ? '<p class="muted small cn">' + note + "</p>" : "");
    host.appendChild(el);
    var ctl = el.querySelector(".ctl"), body = el.querySelector(".cb");
    function draw() { ctl.innerHTML = controls.map(function (c) { var q = seg(c.k, c.opts, state[c.k]); return controls.length > 1 ? '<div class="cg"><small>' + (c.l || (c.k === "v" ? "Ver como" : "Agrupar")) + "</small>" + q + "</div>" : q; }).join(""); body.innerHTML = render(state); }
    el.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-k]"); if (b && el.contains(b)) { state[b.getAttribute("data-k")] = b.getAttribute("data-v"); draw(); } });
    draw();
    return el;
  }
  function kp(l, v, cls, sub, go) { return '<div class="kpi"' + (go ? ' data-go="' + go + '" tabindex="0" title="Ver detalle"' : "") + '><small>' + l + '</small><b class="' + (cls || "") + '">' + v + "</b>" + (sub ? '<em class="ks">' + sub + "</em>" : "") + "</div>"; }
  function delta(cur, ref, name, upGood) {
    if (ref == null) return "";
    if (!ref) return cur ? "sin referencia en " + name : "";
    var d = (cur - ref) / Math.abs(ref) * 100, up = d > 0.05, dn = d < -0.05;
    if (!up && !dn) return "= que " + name;
    var good = up === upGood;
    return '<span class="' + (good ? "pos" : "neg") + '">' + (up ? "▲ " : "▼ ") + pc(Math.abs(d)) + "</span> vs " + name;
  }

  // ---------- patrimonio por mes (se guarda solo en este navegador) ----------

  // ---------- pestañas ----------
  function tabs(S, active) {
    var h = '<div class="mtabs" role="tablist" aria-label="Meses"><a role="tab" href="#/' + RT + '" class="' + (active === -1 ? "on" : "") + '" aria-selected="' + (active === -1) + '">Resumen</a>';
    var names = S ? S.M.meses : ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"], i;
    for (i = 0; i < 12; i++) {
      var emp = S && i >= S.ult, inc = S && i >= S.cer && i < S.ult;
      h += '<a role="tab" href="#/' + RT + '/m' + (i + 1) + '" class="' + (active === i ? "on " : "") + (emp ? "emp" : "") + '" aria-selected="' + (active === i) + '"' + (inc ? ' title="Mes incompleto en la hoja"' : "") + (emp ? ' title="Sin movimientos todavía"' : "") + ">" + names[i] + (inc ? ' <sup>·</sup>' : "") + "</a>";
    }
    return h + "</div>";
  }

  // ---------- extras del resumen general ----------
  function general(host, S) {
    ensureTip();
    var meses = S.M.meses.slice(0, S.ult), n = S.ult;
    var ahv = S.ah.slice(0, n);
    var head = document.createElement("h2"); head.className = "sec"; head.textContent = "Análisis del año mes a mes"; host.appendChild(head);

    mount(host, "Ingresos, gastos y ahorro", [{ k: "v", def: "barras", opts: [["barras", "Barras"], ["lineas", "Líneas"]] }], function (s) {
      if (s.v === "lineas") return lines(meses, [{ n: "Ingresos", c: C_ING, v: S.ing.slice(0, n) }, { n: "Gastos", c: C_GAS, v: S.gas.slice(0, n) }, { n: "Ahorro", c: C_POS, v: ahv }], { names: S.M.nombres, aria: "Ingresos, gastos y ahorro por mes" }) + legend([["Ingresos", C_ING], ["Gastos", C_GAS], ["Ahorro", C_POS]]);
      return vbar(meses, [{ n: "Ingresos", c: C_ING, v: S.ing.slice(0, n) }, { n: "Gastos", c: C_GAS, v: S.gas.slice(0, n) }, { n: "Ahorro", c: C_POS, cf: function (v) { return v >= 0 ? C_POS : C_NEG; }, v: ahv }], { labels: false, go: true, aria: "Ingresos, gastos y ahorro por mes" }) + legend([["Ingresos", C_ING], ["Gastos", C_GAS], ["Ahorro (naranja si es negativo)", C_POS]]);
    }, S.M.nombres[S.ult - 1] + (S.ult > S.cer ? " está incompleto: solo entran los movimientos que haya en la hoja hasta la última actualización." : " ya está cerrado.") + " Pulsa una barra para ver ese mes.");

    var more = document.createElement("div"); more.className = "mgrid";
    mount(more, "Ahorro acumulado del año", [], function () {
      var acc = 0, v = ahv.map(function (a) { acc += a; return r2(acc); });
      return lines(meses, [{ n: "Ahorro acumulado", c: C_POS, v: v, hollow: function (i) { return i >= S.cer; } }], { names: S.M.nombres, aria: "Ahorro acumulado" }) + '<p class="muted small">Círculo hueco: mes incompleto.</p>';
    });

    mount(host, "Gastos por grupo y mes", [{ k: "v", def: "apilado", opts: [["apilado", "Apilado"], ["lineas", "Líneas"], ["calor", "Calor"]] }], function (s) {
      var ser = S.grupos.map(function (g, gi) { return { n: g, c: CAT[gi % 8], v: S.gt[gi].slice(0, n) }; });
      if (s.v === "lineas") return lines(meses, ser, { names: S.M.nombres, aria: "Gasto por grupo" }) + legend(ser.map(function (x) { return [x.n, x.c]; }));
      if (s.v === "calor") {
        var mx = Math.max.apply(null, ser.map(function (x) { return Math.max.apply(null, x.v); }).concat([1]));
        return '<div class="table-wrap"><table class="heat"><thead><tr><th>Grupo</th>' + meses.map(function (mm) { return '<th class="num">' + mm + "</th>"; }).join("") + '</tr></thead><tbody>' + ser.map(function (x) { return "<tr><td><i class=\"sw\" style=\"background:" + x.c + '"></i>' + esc(x.n) + "</td>" + x.v.map(function (v, i) { var a = v > 0 ? 0.08 + 0.85 * v / mx : 0; return '<td class="num hc" style="background:rgba(163,23,63,' + a.toFixed(2) + ");color:" + (a > 0.5 ? "#fff" : "#1c1c26") + '" data-tip="' + at(x.n + " · " + S.M.nombres[i] + ": " + eur(v, 2)) + '">' + (v > 0 ? k(v) : "·") + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
      }
      return vbar(meses, ser, { stack: true, go: true, aria: "Gasto por grupo y mes" }) + legend(ser.map(function (x) { return [x.n, x.c]; }));
    });

    mount(more, "Partidas mes a mes", [{ k: "m", def: "med", opts: [["med", "Frente a su media"], ["imp", "Por importe"]] }], function (s) { return heat(S, -1, s.m); }, "En euros. Pulsa un grupo para ver sus partidas. En «Frente a su media», cuanto más intenso el color, más se aparta esa partida de su media mensual; se deja sin color si la diferencia es menor de 10 € o del 10 %.");

    if (S.hasP) generalExtra(host, S, more);
    var det = document.createElement("details"); det.className = "more"; det.innerHTML = "<summary>Más detalle: " + more.children.length + " gráficos más</summary>"; det.appendChild(more); host.appendChild(det);
  }


  // ---------- presupuesto, ahorro e inversión, necesidades y caprichos ----------
  var C_NEC = "#257de0", C_CAP = "#f47230";
  function dev(real, bud, upGood) {
    var d = real - bud; if (Math.abs(d) < 0.5) return "-";
    return '<span class="' + ((d > 0) === upGood ? "pos" : "neg") + '">' + (d > 0 ? "▲ +" : "▼ ") + eur(d) + "</span>";
  }
  function devp(real, bud, upGood) {
    if (!bud) return "-"; var d = (real - bud) / bud * 100; if (Math.abs(d) < 0.05) return "=";
    return '<span class="' + ((d > 0) === upGood ? "pos" : "neg") + '">' + (d > 0 ? "+" : "") + pc(d, 0) + "</span>";
  }
  function budBars(items) {
    var mx = Math.max.apply(null, items.map(function (i) { return Math.max(i.real, i.bud); }).concat([1]));
    return items.map(function (i) {
      var d = i.real - i.bud, up = d > 0.5, dn = d < -0.5, good = i.up ? up : dn;
      return '<div class="bvr" data-tip="' + at(i.n + "\nReal: " + eur(i.real, 2) + "\nPresupuesto: " + eur(i.bud, 2) + "\nDesvío: " + (d > 0 ? "+" : "") + eur(d, 2)) + '" tabindex="0"><span>' + esc(i.n) + '</span><div class="t"><i style="width:' + (i.real / mx * 100).toFixed(1) + "%;background:" + i.c + '"></i><u style="left:' + (i.bud / mx * 100).toFixed(1) + '%"></u></div><em><span class="' + (up || dn ? (good ? "pos" : "neg") : "") + '">' + (up ? "▲ " : dn ? "▼ " : "") + "</span>" + eur(i.real) + " <small>de " + eur(i.bud) + "</small></em></div>";
    }).join("");
  }
  function pbars(items, base) {
    var mx = Math.max.apply(null, items.map(function (i) { return Math.abs(i.v); }).concat([1]));
    return items.map(function (i) { return '<div class="hb" data-tip="' + at(i.n + ": " + eur(i.v, 2) + " (" + pc(i.v / base * 100) + " de los ingresos)") + '" tabindex="0"><span>' + esc(i.n) + '</span><div class="t"><span style="width:' + (Math.abs(i.v) / mx * 100).toFixed(1) + "%;background:" + i.c + '"></span></div><em>' + pc(i.v / base * 100) + "</em></div>"; }).join("");
  }

  // Partidas ordenadas por grupo, con subtotal; las que no tienen gasto van juntas en una línea
  function porBloques(S, m, tabla) {
    var gs = S.grupos.map(function (g, gi) {
      var ps = S.pp.filter(function (p) { return p.gi === gi && (p.v[m] > 0 || p.b[m] > 0); }).map(function (p) { return { n: p.n, r: p.v[m], b: p.b[m] }; }).sort(function (a, b) { return b.r - a.r || b.b - a.b; });
      return { n: g, c: CAT[gi % 8], r: S.gt[gi][m], b: S.pgt[gi][m], ps: ps };
    }).filter(function (g) { return g.ps.length; }).sort(function (a, b) { return b.r - a.r; });
    if (tabla) return '<div class="table-wrap" data-nocx="1"><table class="pgt"><thead><tr><th>Partida</th><th class="num">Real</th><th class="num">Presupuesto</th><th class="num">Desvío</th><th class="num">%</th></tr></thead><tbody>' + gs.map(function (g) {
      return '<tr class="gh"><td><i class="sw" style="background:' + g.c + '"></i>' + esc(g.n) + '</td><td class="num">' + eur(g.r) + '</td><td class="num">' + eur(g.b) + '</td><td class="num">' + dev(g.r, g.b, false) + '</td><td class="num">' + devp(g.r, g.b, false) + "</td></tr>" +
        g.ps.map(function (p) { return "<tr><td>" + esc(p.n) + '</td><td class="num">' + eur(p.r) + '</td><td class="num">' + eur(p.b) + '</td><td class="num">' + dev(p.r, p.b, false) + '</td><td class="num">' + devp(p.r, p.b, false) + "</td></tr>"; }).join("");
    }).join("") + "</tbody></table></div>";
    return '<div class="pgs">' + gs.map(function (g) {
      var con = g.ps.filter(function (p) { return p.r > 0; }), sin = g.ps.filter(function (p) { return !(p.r > 0); });
      var mx = Math.max.apply(null, con.map(function (p) { return Math.max(p.r, p.b); }).concat([1]));
      return '<section class="pg"><div class="pgr h"><span><i class="sw" style="background:' + g.c + '"></i>' + esc(g.n) + "</span><span></span><span>" + eur(g.r) + "</span><span>" + eur(g.b) + "</span><span>" + dev(g.r, g.b, false) + "</span></div>" +
        con.map(function (p) { return '<div class="pgr"><span>' + esc(p.n) + '</span><span class="t"><i style="width:' + (p.r / mx * 100).toFixed(1) + "%;background:" + g.c + '"></i><u style="left:' + (p.b / mx * 100).toFixed(1) + '%"></u></span><span>' + eur(p.r) + "</span><span>" + eur(p.b) + "</span><span>" + dev(p.r, p.b, false) + "</span></div>"; }).join("") +
        (sin.length ? '<p class="pg0">Sin gasto este mes: ' + sin.map(function (p) { return esc(p.n) + " (" + eur(p.b) + ")"; }).join(", ") + "</p>" : "") + "</section>";
    }).join("") + '</div><p class="muted small cn">Columnas: gasto real, presupuesto y desvío. La barra es lo gastado, a escala dentro de cada grupo, y la marca vertical es el presupuesto.</p>';
  }
  function mesPresupuesto(host, S, m, inc) {
    var nom = S.M.nombres[m];
    mount(host, "Presupuesto frente a real", [], function () {
      var res = [["Ingresos", S.pi[m], S.ing[m], true], ["Gastos", S.pg[m], S.gas[m], false], ["Ahorro e inversión", S.siP[m], S.si[m], true], ["Saldo tras ahorrar", S.leftP[m], S.left[m], true]];
      var head = '<div class="pres">' + res.map(function (r) { return "<div><small>" + r[0] + "</small><b>" + eur(r[2]) + "</b><em>de " + eur(r[1]) + " · " + (Math.abs(r[2] - r[1]) < 0.5 ? "en presupuesto" : dev(r[2], r[1], r[3])) + "</em></div>"; }).join("") + "</div>";
      return head + porBloques(S, m);
    }, inc ? "Mes incompleto: el real de ingresos y el saldo no son comparables todavía." : "");
  }

  function mesNecesidades(host, S, m) {
    var nec = S.nec[m], cap = S.cap[m], tot = nec + cap;
    mount(host, "Necesidades y caprichos", [{ k: "v", def: "donut", opts: [["donut", "Circular"], ["ing", "Sobre ingresos"]] }], function (s) {
      if (!tot) return '<p class="muted">Sin gastos este mes.</p>';
      var avN = sum(S.nec.slice(0, S.cer)) / Math.max(1, sum(S.nec.slice(0, S.cer)) + sum(S.cap.slice(0, S.cer))) * 100;
      if (s.v === "ing") {
        var ing = S.ing[m]; if (!ing) return '<p class="muted">Sin ingresos este mes.</p>';
        return pbars([{ n: "Necesidades", v: nec, c: C_NEC }, { n: "Caprichos", v: cap, c: C_CAP }, { n: "Ahorro e inversión", v: S.si[m], c: CAT[2] }], ing) + '<p class="muted small" style="margin:10px 0 0">Saldo tras ahorrar: <b class="' + (S.left[m] >= 0 ? "pos" : "neg") + '">' + eur(S.left[m]) + "</b> (" + pc(S.left[m] / ing * 100) + " de los ingresos).</p>";
      }
      if (s.v === "tabla") {
        var h = '<div class="table-wrap"><table><thead><tr><th>Concepto</th><th class="num">Importe</th><th class="num">Peso</th></tr></thead><tbody>';
        [["N", "Necesidades", C_NEC, nec], ["C", "Caprichos", C_CAP, cap]].forEach(function (t) {
          h += '<tr class="gh"><td><i class="sw" style="background:' + t[2] + '"></i><b>' + t[1] + '</b></td><td class="num"><b>' + eur(t[3], 2) + '</b></td><td class="num"><b>' + pc(t[3] / tot * 100) + "</b></td></tr>";
          S.pp.filter(function (p) { return p.t === t[0] && p.v[m] > 0; }).sort(function (a, b) { return b.v[m] - a.v[m]; }).forEach(function (p) { h += "<tr><td style=\"padding-left:28px\">" + esc(p.n) + '</td><td class="num">' + eur(p.v[m], 2) + '</td><td class="num">' + pc(p.v[m] / tot * 100) + "</td></tr>"; });
        });
        return h + "</tbody></table></div>";
      }
      return donut([{ n: "Necesidades", v: nec, c: C_NEC }, { n: "Caprichos", v: cap, c: C_CAP }].filter(function (i) { return i.v > 0; }), "Gasto del mes") + '<p class="muted small" style="margin:8px 0 0">Necesidades: ' + pc(nec / tot * 100) + " del gasto este mes, frente a " + pc(avN) + " de media. Según la clasificación de tu hoja.</p>";
    });
  }

  function mesAhorro(host, S, m, inc) {
    var M = S.M, P = M.presupuesto, names = Object.keys(M.ahorro);
    mount(host, "Ahorro e inversión del mes", [], function () {
      var cols = [CAT[2], CAT[0]], its = names.map(function (n, i) { return { n: n, c: cols[i % 2], real: M.ahorro[n][m], bud: P.ahorro[n][m], up: true }; });
      var cart = names[names.length - 1], emer = names[0], ing = S.ing[m], tasa = ing ? S.si[m] / ing * 100 : 0, tp = S.pi[m] ? S.siP[m] / S.pi[m] * 100 : 0;
      return '<p class="muted small" style="margin:0 0 8px">La barra es lo aportado y la marca vertical es el presupuesto.</p>' + budBars(its) +
        '<div class="kpis">' + kp("Cartera acumulada en el año", eur(sum(M.ahorro[cart].slice(0, m + 1))), "", "hasta " + M.nombres[m].toLowerCase()) + kp("Fondo de emergencia acumulado", eur(sum(M.ahorro[emer].slice(0, m + 1))), "", "hasta " + M.nombres[m].toLowerCase()) +
        kp("Tasa de ahorro e inversión", ing ? pc(tasa) : "-", "", "Presupuesto: " + pc(tp) + (inc ? "<br>mes incompleto" : "")) + "</div>";
    });
  }

  function generalExtra(host, S, more) {
    var M = S.M, n = S.ult, nb = S.hasta, cer = S.cer, meses = M.meses.slice(0, n), mb = M.meses.slice(0, nb);
    var h = document.createElement("h2"); h.className = "sec"; h.textContent = "Presupuesto, ahorro y reparto"; host.appendChild(h);

    mount(host, "Presupuesto frente a real por mes", [
      { k: "c", def: "gas", opts: [["gas", "Gastos"], ["ing", "Ingresos"], ["si", "Ahorro e inversión"]] }
    ], function (s) {
      var bud = s.c === "gas" ? S.pg : s.c === "ing" ? S.pi : S.siP, real = s.c === "gas" ? S.gas : s.c === "ing" ? S.ing : S.si, upGood = s.c !== "gas", nom = s.c === "gas" ? "Gastos" : s.c === "ing" ? "Ingresos" : "Ahorro e inversión";
      if (s.v === "tabla") return '<div class="table-wrap"><table><thead><tr><th>Mes</th><th class="num">Presupuesto</th><th class="num">Real</th><th class="num">Desvío</th><th class="num">%</th></tr></thead><tbody>' + mb.map(function (mm, i) { return "<tr><td>" + M.nombres[i] + (i >= cer ? ' <span class="tag">incompleto</span>' : "") + '</td><td class="num">' + eur(bud[i]) + '</td><td class="num">' + eur(real[i]) + '</td><td class="num">' + dev(real[i], bud[i], upGood) + '</td><td class="num">' + devp(real[i], bud[i], upGood) + "</td></tr>"; }).join("") +
        "</tbody><tfoot><tr><th>Ene a " + M.meses[cer - 1].toLowerCase() + '</th><th class="num">' + eur(sum(bud.slice(0, cer))) + '</th><th class="num">' + eur(sum(real.slice(0, cer))) + '</th><th class="num">' + dev(sum(real.slice(0, cer)), sum(bud.slice(0, cer)), upGood) + '</th><th class="num">' + devp(sum(real.slice(0, cer)), sum(bud.slice(0, cer)), upGood) + "</th></tr></tfoot></table></div>";
      return vbar(mb, [{ n: "Presupuesto", c: C_MEDIA, v: bud.slice(0, nb) }, { n: nom, c: s.c === "ing" ? C_ING : s.c === "si" ? CAT[2] : C_GAS, v: real.slice(0, nb) }], { w: 1000, h: 170, aria: "Presupuesto frente a real por mes" }) + legend([["Presupuesto", C_MEDIA], [nom, s.c === "ing" ? C_ING : s.c === "si" ? CAT[2] : C_GAS]]);
    });

    var names = Object.keys(M.ahorro), cart = names[names.length - 1], emer = names[0];
    mount(more, "Ahorro e inversión", [{ k: "v", def: "apilado", opts: [["apilado", "Por mes"], ["acu", "Acumulado"]] }], function (s) {
      var tc = sum(M.ahorro[cart].slice(0, n)), te = sum(M.ahorro[emer].slice(0, n)), ic = sum(S.ing.slice(0, cer)), sc = sum(S.si.slice(0, cer));
      var kps = '<div class="kpis">' + kp("Aportado a cartera", eur(tc), "", "en lo que va de año") + kp("Fondo de emergencia", eur(te), "", "en lo que va de año") + kp("Media mensual", eur(sc / cer), "", "ahorro e inversión, meses cerrados") + kp("Tasa de ahorro e inversión", ic ? pc(sc / ic * 100) : "-", "", "sobre ingresos, meses cerrados") + "</div>";
      var a = 0, b = 0, ac = meses.map(function (x, i) { a += M.ahorro[cart][i]; return r2(a); }), ae = meses.map(function (x, i) { b += M.ahorro[emer][i]; return r2(b); });
      if (s.v === "acu") return kps + lines(meses, [{ n: "Cartera", c: CAT[2], v: ac }, { n: "Fondo de emergencia", c: CAT[0], v: ae }, { n: "Total", c: C_GAS, v: ac.map(function (x, i) { return r2(x + ae[i]); }) }], { names: M.nombres, aria: "Ahorro e inversión acumulados" }) + legend([["Cartera", CAT[2]], ["Fondo de emergencia", CAT[0]], ["Total", C_GAS]]);
      return kps + vbar(meses, [{ n: "Cartera a largo plazo", c: CAT[2], v: M.ahorro[cart].slice(0, n) }, { n: "Fondo de emergencia", c: CAT[0], v: M.ahorro[emer].slice(0, n) }], { stack: true, aria: "Ahorro e inversión por mes" }) + legend([["Cartera a largo plazo", CAT[2]], ["Fondo de emergencia", CAT[0]]]);
    }, AN27 ? "" : "Junio incluye una aportación extra a cartera.");

    mount(more, "Saldo tras ahorrar e invertir", [{ k: "v", def: "barras", opts: [["barras", "Por mes"], ["acu", "Acumulado"]] }], function (s) {
      var lf = S.left.slice(0, n), cl = sum(S.left.slice(0, cer)), a = 0, ac = lf.map(function (x) { a += x; return r2(a); });
      var txt = '<p class="muted small" style="margin:0 0 6px">Ingresos menos gastos, ahorro e inversión. En los meses cerrados (ene a ' + M.meses[cer - 1].toLowerCase() + ') suma <b class="' + (cl >= 0 ? "pos" : "neg") + '">' + eur(cl) + "</b>" + (cl < 0 ? ": has gastado e invertido más de lo que has ingresado." : ".") + "</p>";
      if (s.v === "acu") return txt + lines(meses, [{ n: "Saldo acumulado", c: C_GAS, v: ac }], { names: M.nombres, aria: "Saldo acumulado" });
      return txt + vbar(meses, [{ n: "Saldo", c: C_POS, cf: function (v) { return v >= 0 ? C_POS : C_NEG; }, v: lf }], { labels: true, aria: "Saldo tras ahorrar por mes" }) + legend([["Positivo", C_POS], ["Negativo", C_NEG]]);
    });

    if (false) mount(more, "Necesidades y caprichos por mes", [{ k: "v", def: "apilado", opts: [["apilado", "Por mes"], ["donut", "Año"]] }], function (s) {
      var nn = S.nec.slice(0, n), cc = S.cap.slice(0, n);
      if (s.v === "donut") return donut([{ n: "Necesidades", v: sum(S.nec.slice(0, cer)), c: C_NEC }, { n: "Caprichos", v: sum(S.cap.slice(0, cer)), c: C_CAP }], "Ene a " + M.meses[cer - 1].toLowerCase());
      return vbar(meses, [{ n: "Necesidades", c: C_NEC, v: nn }, { n: "Caprichos", c: C_CAP, v: cc }], { stack: true, aria: "Necesidades y caprichos por mes" }) + legend([["Necesidades", C_NEC], ["Caprichos", C_CAP]]);
    }, "Clasificación de tu hoja (Needs y Wants): vivienda, supermercado, transporte, gimnasio, yoga y tenis cuentan como necesidades.");

    mount(host, "Cumplimiento del presupuesto por partida", [], function (s) {
      var its = S.pp.map(function (p) { var r = sum(p.v.slice(0, cer)), b = sum(p.b.slice(0, cer)); return { n: p.n, v: r, avg: b, d: r2(r - b), gi: p.gi }; }).filter(function (i) { return Math.abs(i.d) >= 1; }).sort(function (a, b) { return b.d - a.d; });
      if (!its.length) return '<p class="muted">Sin desvíos relevantes.</p>';
      return legend([["Por encima del presupuesto", C_NEG], ["Por debajo del presupuesto", "#257de0"]]) + diverging(its, "Real", "Presupuesto");
    }, "Suma de ene a " + M.meses[cer - 1].toLowerCase() + " (meses cerrados) frente a lo presupuestado en tu hoja. Las partidas con presupuesto y sin gasto salen por debajo.");
  }

  // ---------- panel de un mes ----------
  function mes(host, S, m) {
    ensureTip();
    var M = S.M, nom = M.nombres[m], hasData = m < S.ult, inc = m >= S.cer && m < S.ult, prev = m > 0 && m - 1 < S.ult ? m - 1 : null;
    var head = document.createElement("div");
    head.innerHTML = "<h1>" + nom + " de " + (AN27 ? 2027 : 2026) + "</h1>";
    host.appendChild(head);

    if (!hasData) {
      host.insertAdjacentHTML("beforeend", '<p class="sub">Todavía no hay movimientos de este mes en la hoja.</p><div class="card"><p style="margin:0">Cuando añadas los movimientos de ' + nom.toLowerCase() + " en tu hoja y se actualicen los datos de la web, aquí aparecerán los KPI, el reparto de gastos, la cascada, la comparación con la media y todo el detalle por partida.</p></div>");
      return;
    }
    head.insertAdjacentHTML("beforeend", '<p class="sub">' + (inc ? "Mes incompleto en la hoja (faltan movimientos, sobre todo ingresos): las cifras son parciales y no entran en las medias. " : "Mes cerrado. ") + "Las medias son de ene a " + M.meses[Math.max(0, S.cer - 1)].toLowerCase() + " (" + S.cer + " meses cerrados).</p>");

    var ing = S.ing[m], gas = S.gas[m], ah = S.ah[m], tasa = ing ? ah / ing * 100 : 0, aI = S.avg(S.ing), aG = S.avg(S.gas), aA = S.avg(S.ah), aT = aI ? aA / aI * 100 : 0, pn = prev != null ? M.meses[prev] : null;
    host.insertAdjacentHTML("beforeend", '<div class="kpis">' +
      kp("Ingresos", eur(ing), "", delta(ing, prev != null ? S.ing[prev] : null, pn, true) + (prev != null ? '<br>' : "") + delta(ing, aI, "la media", true)) +
      kp("Gastos", eur(gas), "", delta(gas, prev != null ? S.gas[prev] : null, pn, false) + (prev != null ? '<br>' : "") + delta(gas, aG, "la media", false)) +
      kp("Ahorro", eur(ah), ah >= 0 ? "pos" : "neg", "Media: " + eur(aA), "#/" + RT + (AN27 ? "/resumen" : "")) +
      kp("Tasa de ahorro", ing ? pc(tasa) : "-", tasa >= 0 ? "pos" : "neg", "Media: " + pc(aT)) +
      (S.hasP ? kp("Ahorrado e invertido", eur(S.si[m]), "", "Presupuesto: " + eur(S.siP[m])) + kp("Saldo tras invertir", eur(S.left[m]), S.left[m] >= 0 ? "pos" : "neg", "Media: " + eur(S.avg(S.left))) : "") + "</div>");

    // 1. Este mes frente al anterior y a la media
    mount(host, "Frente al mes anterior y a la media", [], function (s) {
      var rows = [["Ingresos", ing, prev != null ? S.ing[prev] : null, aI], ["Gastos", gas, prev != null ? S.gas[prev] : null, aG], ["Ahorro", ah, prev != null ? S.ah[prev] : null, aA]];
      var ser = [{ n: nom, c: C_GAS, v: rows.map(function (r) { return r[1]; }) }];
      if (prev != null) ser.push({ n: M.nombres[prev], c: C_PREV, v: rows.map(function (r) { return r[2]; }) });
      ser.push({ n: "Media mensual", c: C_MEDIA, v: rows.map(function (r) { return r[3]; }) });
      return vbar(["Ingresos", "Gastos", "Ahorro"], ser, { labels: true, aria: "Comparación del mes" }) + legend(ser.map(function (x) { return [x.n, x.c]; }));
    });

    if (S.hasP && m < S.hasta) mesPresupuesto(host, S, m, inc);

    // 3. Cascada
    mount(host, "De ingresos a ahorro", [], function () { return waterfall(S, m) + '<p class="muted small">Cada barra resta lo gastado en un grupo a los ingresos hasta llegar al ahorro (o déficit) del mes.</p>'; });

    if (S.hasP) mesAhorro(host, S, m, inc);

    // 4. Ingresos por fuente
    var fu = S.fuentes.map(function (f, i) { return { n: f, v: M.ingresos[f][m], c: CAT[i % 8] }; }).filter(function (i) { return i.v > 0; }).sort(function (a, b) { return b.v - a.v; });
    if (fu.length) mount(host, "Ingresos por fuente", [{ k: "v", def: "donut", opts: [["donut", "Circular"], ["barras", "Barras"]] }], function (s) {
      return s.v === "barras" ? hbars(fu) : s.v === "tabla" ? tabla(fu, ing) : donut(fu, "Ingresos");
    });

    // 5. Diferencia con la media por partida
    mount(host, "Por encima o por debajo de tu media", [], function (s) {
      var its = S.partidas.map(function (p) { var a = S.avg(p.v); return { n: p.n, v: p.v[m], avg: a, d: r2(p.v[m] - a) }; }).filter(function (i) { return Math.abs(i.d) >= 1; }).sort(function (a, b) { return b.d - a.d; });
      if (!its.length) return '<p class="muted">Sin diferencias relevantes.</p>';
      var top6 = its.filter(function (i) { return i.d > 0; }).slice(0, 6).concat(its.filter(function (i) { return i.d < 0; }).slice(-6));
      return legend([["Más que la media", C_NEG], ["Menos que la media", "#257de0"]]) + diverging(top6);
    }, "Compara cada partida con su media mensual de los meses cerrados. Se muestran las 6 mayores subidas y las 6 mayores bajadas; la tabla las incluye todas.");

    // 6. Evolución con el mes marcado
    mount(host, "Evolución del año con este mes marcado", [{ k: "s", def: "todo", opts: [["todo", "Todo"], ["ing", "Ingresos"], ["gas", "Gastos"], ["ah", "Ahorro"], ["acu", "Acumulado"]] }], function (s) {
      var n = S.ult, lab = M.meses.slice(0, n), all = { ing: { n: "Ingresos", c: C_ING, v: S.ing.slice(0, n) }, gas: { n: "Gastos", c: C_GAS, v: S.gas.slice(0, n) }, ah: { n: "Ahorro", c: C_POS, v: S.ah.slice(0, n) } }, acc = 0;
      var ser = s.s === "todo" ? [all.ing, all.gas, all.ah] : s.s === "acu" ? [{ n: "Ahorro acumulado", c: C_POS, v: S.ah.slice(0, n).map(function (a) { acc += a; return r2(acc); }) }] : [all[s.s]];
      return lines(lab, ser, { hi: m, names: M.nombres, aria: "Evolución del año" }) + legend(ser.map(function (x) { return [x.n, x.c]; }));
    });

    // 7. Detalle por partida (ordenable)
    mount(host, "Detalle por partida", [{ k: "o", def: "imp", opts: [["imp", "Por importe"], ["dif", "Por diferencia con la media"], ["var", "Por cambio vs mes anterior"], ["grp", "Por grupo"]] }], function (s) {
      var tot = gas, rows = S.partidas.map(function (p) { var a = S.avg(p.v), pv = prev != null ? p.v[prev] : null; return { p: p, v: p.v[m], a: a, d: p.v[m] - a, pv: pv, dv: pv == null ? 0 : p.v[m] - pv }; }).filter(function (r) { return r.v > 0 || r.pv > 0; });
      rows.sort(s.o === "dif" ? function (x, y) { return y.d - x.d; } : s.o === "var" ? function (x, y) { return y.dv - x.dv; } : s.o === "grp" ? function (x, y) { return x.p.gi - y.p.gi || y.v - x.v; } : function (x, y) { return y.v - x.v; });
      function dc(v) { return Math.abs(v) < 0.5 ? "-" : '<span class="' + (v > 0 ? "neg" : "pos") + '">' + (v > 0 ? "▲ +" : "▼ ") + eur(v) + "</span>"; }
      return '<div class="table-wrap"><table><thead><tr><th>Partida</th><th>Grupo</th><th class="num">' + nom + '</th><th class="num">Peso</th><th class="num">Media</th><th class="num">vs media</th><th class="num">vs ' + (pn || "anterior") + "</th></tr></thead><tbody>" +
        rows.map(function (r) { return '<tr><td><i class="sw" style="background:' + CAT[r.p.gi % 8] + '"></i>' + esc(r.p.n) + "</td><td>" + esc(SHORT[r.p.g] || r.p.g) + '</td><td class="num">' + eur(r.v, 2) + '</td><td class="num">' + (tot ? pc(r.v / tot * 100) : "-") + '</td><td class="num">' + eur(r.a, 2) + '</td><td class="num">' + dc(r.d) + '</td><td class="num">' + (prev == null ? "-" : dc(r.dv)) + "</td></tr>"; }).join("") +
        '</tbody><tfoot><tr><th colspan="2">Total</th><th class="num">' + eur(gas, 2) + '</th><th class="num">100%</th><th class="num">' + eur(aG, 2) + '</th><th class="num">' + (function () { var d = gas - aG; return Math.abs(d) < 0.5 ? "-" : (d > 0 ? "+" : "") + eur(d); })() + '</th><th class="num">' + (prev == null ? "-" : (function () { var d = gas - S.gas[prev]; return (d > 0 ? "+" : "") + eur(d); })()) + "</th></tr></tfoot></table></div>";
    });

    // 8. Mapa de calor del año con la columna del mes
    mount(host, "Este mes dentro del año", [{ k: "m", def: "med", opts: [["med", "Frente a su media"], ["imp", "Por importe"]] }], function (s) { return heat(S, m, s.m); }, "En euros. Pulsa un grupo para ver sus partidas. La columna sombreada es el mes que estás viendo. En «Frente a su media», cuanto más intenso el color, más se aparta esa partida de su media mensual; se deja sin color si la diferencia es menor de 10 € o del 10 %.");

    // 9. Lectura rápida
    /* lo que está bien y lo que está mal, en dos bloques por columna: tasas sobre los ingresos del mes y desvíos en euros.
       Referencias: inversión, mínimo del 20 % (regla 50/30/20); piso y alquiler, máximo del 35 %; el resto, su propia media del año. */
    var TB = [], TM = [], EB = [], EM = [], conP = S.hasP && m < S.hasta, bg = conP ? S.pg[m] : aG, dg = gas - bg, falta = [" de más", " de menos"];
    function tasaR(n, v, ok, ref) { (ok ? TB : TM).push([n, pc(v), ref]); }
    if (!inc && ing > 0) {
      var par = function (n) { var o = S.partidas.filter(function (p) { return p.n === n; })[0]; return o ? o.v : null; }, me = par("Mensualidades vivienda"), al = par("Alquiler"), piso = (me ? me[m] : 0) + (al ? al[m] : 0), pisoA = (me ? S.avg(me) : 0) + (al ? S.avg(al) : 0), tr = [];
      if (S.hasP) { var ti = S.si[m] / ing * 100; tasaR("Inversión", ti, ti >= 20, "mínimo 20%"); }
      tasaR("Ahorro", tasa, Math.round(tasa * 10) >= Math.round(aT * 10), "tu media " + pc(aT));
      if (piso > 0) tasaR("Piso y alquiler", piso / ing * 100, piso / ing <= 0.35, "máximo 35%");
      S.grupos.forEach(function (g, gi) {
        var viv = g === "Vivienda y hogar", v = (S.gt[gi][m] - (viv ? piso : 0)) / ing * 100, a = aI ? (S.avg(S.gt[gi]) - (viv ? pisoA : 0)) / aI * 100 : 0;
        if (v < 0.5 && a < 1) return; tr.push([viv ? "Suministros y hogar" : g === "Ocio, viajes y suscripciones" ? "Ocio y viajes" : g, v, a]);
      });
      tr.sort(function (x, y) { return y[1] - x[1]; }).forEach(function (x) { tasaR(esc(x[0]), x[1], Math.round(x[1] * 10) <= Math.round(x[2] * 10), "tu media " + pc(x[2])); });
      if (S.hasP && Math.abs(S.left[m]) > 0.5) (S.left[m] > 0 ? EB : EM).push(["Saldo tras invertir", eur(S.left[m]), S.left[m] > 0 ? "te sobra" : "sale del efectivo"]);
      if (conP && S.siP[m] > 0) { var di = S.si[m] - S.siP[m]; (di >= -0.5 ? EB : EM).push(["Inversión", eur(S.si[m]), Math.abs(di) < 0.5 ? "lo previsto" : eur(Math.abs(di)) + falta[di > 0 ? 0 : 1]]); }
      if (aI && Math.abs(ing / aI - 1) >= 0.03) (ing > aI ? EB : EM).push(["Ingresos", eur(ing), eur(Math.abs(ing - aI)) + (ing > aI ? " sobre" : " bajo") + " tu media"]);
    }
    if (Math.abs(dg) >= 1 && (!inc || dg > 0)) (dg > 0 ? EM : EB).push(["Gasto total", eur(gas), eur(Math.abs(dg)) + falta[dg > 0 ? 0 : 1]]);
    var des = (conP ? S.pp.map(function (p) { return { n: p.n, v: p.v[m], d: p.v[m] - p.b[m] }; }) : S.partidas.map(function (p) { return { n: p.n, v: p.v[m], d: p.v[m] - S.avg(p.v) }; })).filter(function (x) { return x.v > 0.5; }).sort(function (a, b) { return b.d - a.d; });
    des.filter(function (x) { return x.d >= 40; }).slice(0, 4).forEach(function (x) { EM.push([esc(x.n), eur(x.v), eur(x.d) + falta[0]]); });
    if (!inc) des.filter(function (x) { return x.d <= -20; }).reverse().slice(0, 4).forEach(function (x) { EB.push([esc(x.n), eur(x.v), eur(-x.d) + falta[1]]); });
    function blq(t, a) { return a.length ? "<h4>" + t + "</h4>" + a.map(function (x) { return '<div class="bmr"><span>' + x[0] + "</span><b>" + x[1] + "</b><small>" + x[2] + "</small></div>"; }).join("") : ""; }
    function bm(t, c, T, E, vacio) { return '<div><h3 class="' + c + '">' + t + "</h3>" + (T.length + E.length ? blq("Tasas sobre tus ingresos", T) + blq("En euros, frente a " + (conP ? "tu presupuesto" : "tu media"), E) : '<p class="muted small cn">' + vacio + "</p>") + "</div>"; }
    var ic = document.createElement("div"); ic.className = "card wide"; ic.innerHTML = '<h2>Lectura rápida</h2><div class="bym">' + bm("Está bien", "pos", TB, EB, inc ? "El mes está incompleto: lo sabremos al cerrarlo." : "Nada destacable este mes.") + bm("Está mal", "neg", TM, EM, "Nada destacable este mes.") + '</div><p class="muted small cn">' + (inc ? "Mes incompleto: de momento solo se avisa de los excesos de gasto." : "Piso y alquiler: el 35% es el máximo que se suele aconsejar; las mensualidades son parte del precio de tu casa, no un gasto perdido. Inversión: el 20% es la regla 50/30/20. Las demás tasas se comparan con tu media del año.") + "</p>"; host.appendChild(ic);

    // Orden claro por secciones
    (function () {
      var kids = Array.prototype.slice.call(host.children), map = {}, used = {};
      kids.forEach(function (e) { var h2 = e.querySelector && e.querySelector("h2"); if (h2 && e.classList.contains("card")) map[h2.textContent.trim()] = e; });
      var plan = [
        ["Cómo va el mes", ["Lectura rápida", "Presupuesto frente a real"]],
        ["En qué se va el dinero", ["Frente al mes anterior y a la media", "Por encima o por debajo de tu media", "Detalle por partida"]],
        ["Ahorro e ingresos", ["Ahorro e inversión del mes", "De ingresos a ahorro", "Ingresos por fuente", "Evolución del año con este mes marcado"]],
        ["Este mes dentro del año", ["Este mes dentro del año"]]
      ];
      plan.forEach(function (sec) {
        var any = sec[1].some(function (t) { return map[t]; });
        if (!any) return;
        if (sec[0]) { var hh = document.createElement("h2"); hh.className = "sec"; hh.textContent = sec[0]; host.appendChild(hh); }
        sec[1].forEach(function (t) { if (map[t]) { host.appendChild(map[t]); used[t] = 1; } });
      });
      Object.keys(map).forEach(function (t) { if (!used[t]) host.appendChild(map[t]); });
    })();

  }


  return { derive: derive, anio: anio, tabs: tabs, general: general, mes: mes, charts: { lines: lines, vbar: vbar, legend: legend, tipOn: ensureTip, donut: donut, kp: kp, waterfall: waterfall } };
};
