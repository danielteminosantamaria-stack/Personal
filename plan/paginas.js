/* Páginas con cálculo propio: mi cartera y simulador de hipoteca.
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

  /* ------------------------------------------------------------------ índice de la página */
  function toc(root) {
    var old = root.querySelector(".toc"); if (old) old.remove();
    var cards = root.querySelectorAll(".card > .chead > h2, .card > h2, h2.sec"), items = [], first = null;
    Array.prototype.forEach.call(cards, function (h, i) {
      if (h.closest("details")) return;
      var tgt = h.classList.contains("sec") ? h : h.closest(".card"); if (!tgt) return; if (!first) first = tgt;
      tgt.id = tgt.id || "s" + i; tgt.style.scrollMarginTop = "130px"; items.push([tgt.id, h.textContent]);
    });
    if (items.length < 4 || !first) return;
    var nav = document.createElement("nav"); nav.className = "toc"; nav.setAttribute("aria-label", "En esta página");
    nav.innerHTML = "<span>En esta página</span>" + items.map(function (x) { return '<a href="#" data-t="' + x[0] + '">' + esc(x[1]) + "</a>"; }).join("");
    nav.addEventListener("click", function (e) { var a = e.target.closest("a"); if (!a) return; e.preventDefault(); var el = document.getElementById(a.getAttribute("data-t")); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); });
    first.parentNode.insertBefore(nav, first);
  }


  return { toc: toc };
};
