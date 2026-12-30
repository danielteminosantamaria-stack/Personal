#!/usr/bin/env python3
"""Rentabilidad a 1 mes, del año (YTD) y anualizada a 3 y 5 años de los productos de la cartera, desde la hoja "Copia de 1 - Monetarios".

Uso:  python3 -I plan/herramientas/leer_fondos.py valores.json [otro_rango.json ...]

Cada JSON es la respuesta del conector de Google Sheets ({"values": [[...]]}) de un rango que empieza en la fila 1
("'1- Monetarios'!A1:AZ200" y "'1- Monetarios'!AZ1:DO200"). Los rangos se pegan por columnas, en orden.
Solo se usa un fondo si su ISIN está en ISIN y su precio se parece al del último informe de Renta 4 (datos.aportes.js):
así no se cuelan los datos de otra clase del mismo fondo. Escribe plan/datos.fondos.js.
"""
import json, os, re, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
ISIN = {
    "LU1681041114": "Amundi Floating Rate Euro Corp",
    "ES0176954008": "Renta 4 Renta Fija R",
    "ES0128520006": "Renta 4 Renta Fija 6 Meses",
    "IE00B5BMR087": "iShares Core S&P 500",
    "IE00BL25JP72": "Xtrackers MSCI World Momentum",
    "IE0031786142": "Vanguard Emerging Markets Stock Index",
}


def pct(t):
    m = re.search(r"-?\d+(?:[.,]\d+)?", t or "")
    return float(m.group(0).replace(",", ".")) if m else None


def main(rutas):
    filas = []
    for r in rutas:
        v = json.load(open(r, encoding="utf-8"))["values"]
        ancho = max(len(x) for x in v)
        if not filas:
            filas = [x + [""] * (ancho - len(x)) for x in v]
        else:
            # el primer rango termina en la columna con la que empieza el segundo
            filas = [(a[:51] + [""] * (51 - len(a[:51]))) + b + [""] * (ancho - len(b)) for a, b in zip(filas, v)]
    grupo, col, g = {}, {}, ""
    for i, (a, b) in enumerate(zip(filas[0], filas[1])):
        g = a or g
        if g.startswith("Rentabilidad Acumulada"):
            if b == "1 M": col["m"] = i
            elif b == "3 A": col["r3"] = i
            elif b == "5 A": col["r5"] = i
            elif re.fullmatch(r"20\d\d", b): col["y"], anio = i, b
    c_vl = filas[1].index("Precio VL"); c_f = filas[1].index("Fecha")
    t = open(os.path.join(AQUI, "..", "datos.aportes.js"), encoding="utf-8").read()
    foto = json.loads(t[t.index("APORTES = ") + 10:t.rindex("]") + 1])[-1]
    out = {}
    for f in filas[2:]:
        n = ISIN.get(f[0])
        if not n: continue
        vl = float(re.search(r"[\d.]+,\d+", f[c_vl]).group(0).replace(".", "").replace(",", "."))
        px = foto["u"].get(n, [0, None])[1]
        if px is None or abs(vl / px - 1) > 0.05:
            print(f"AVISO: {n}: precio {vl} en la hoja y {px} en el informe. No lo uso."); continue
        m, y = pct(f[col["m"]]), pct(f[col["y"]])
        if m is None or y is None: print("AVISO: sin dato:", n); continue
        out[n] = {"m": m, "y": y, "f": f[c_f]}
        for k in ("r3", "r5"):
            v = pct(f[col[k]])
            if v is not None: out[n][k] = v
    faltan = [n for n in foto["u"] if n not in out]
    with open(os.path.join(AQUI, "..", "datos.fondos.js"), "w", encoding="utf-8") as fh:
        fh.write('/* Rentabilidad a 1 mes (m), del año (y) y anualizada a 3 y 5 años (r3, r5), en %, y fecha del precio (f). De la hoja "Copia de 1 - Monetarios"; lo genera herramientas/leer_fondos.py */\n'
                 "window.FONDOS = " + json.dumps({"anio": anio, "r": out}, ensure_ascii=False, indent=1) + ";\n")
    print("Con dato:", len(out)); [print("  ", n, x) for n, x in out.items()]
    print("Sin dato en la hoja:", ", ".join(faltan))


if __name__ == "__main__":
    if len(sys.argv) < 2: sys.exit(__doc__)
    main(sys.argv[1:])
