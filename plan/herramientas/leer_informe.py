#!/usr/bin/env python3
"""Lee el "Informe completo" del portal de Renta 4 (PDF, tipo Agregado) y
regenera plan/datos.cartera.js.

Uso:   python3 plan/herramientas/leer_informe.py informePatrimonio.pdf [--mes 2027-01]

También guarda la foto del mes en plan/datos.aportes.js (seguimiento de aportaciones).

Conserva el bloque "plan" (aportaciones) y los costes de Cardumen del archivo
actual. Avisa de cualquier posición que no sepa clasificar: en ese caso añade
una línea en CLAS (más abajo) y vuelve a ejecutarlo.
"""
import json, re, sys, os
import pdfplumber

DEST = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "datos.cartera.js")

# (texto que debe contener el nombre en mayúsculas, nombre limpio, clase, grupo)
# clase: rv renta variable, rf renta fija y monetario, cr capital riesgo, ef efectivo
CLAS = [
    ("AMUNDI FLOATING RATE", "Amundi Floating Rate Euro Corp", "rf", "RF corto plazo"),
    ("ULTRASHORT", "iShares EUR Ultrashort Bond", "rf", "RF corto plazo"),
    ("RENTA 4 RENTA FIJA 6 MESES", "Renta 4 Renta Fija 6 Meses", "rf", "Monetario"),
    ("RENTA 4 RENTA FIJA", "Renta 4 Renta Fija R", "rf", "RF corto plazo"),
    ("BUY & HOLD LUXEMBOURG", "Buy & Hold Luxembourg 2 (monetario)", "rf", "Monetario"),
    ("CORE S&P", "iShares Core S&P 500", "rv", "EEUU"),
    ("MSCI WORLD MOMENTUM", "Xtrackers MSCI World Momentum", "rv", "Global"),
    ("INVESCO QQQ", "Invesco QQQ (Nasdaq 100)", "rv", "EEUU"),
    ("FIDELITY S&P 500 INDE \"P\" (EURHDG)", "Fidelity S&P 500 Index (EUR cubierto)", "rv", "EEUU"),
    ("FIDELITY S&P 500", "Fidelity S&P 500 Index (EUR)", "rv", "EEUU"),
    ("VANGUARD GB ST", "Vanguard Global Stock Index", "rv", "Global"),
    ("VANGUARD EM MK", "Vanguard Emerging Markets Stock Index", "rv", "Emergentes"),
    ("FIDELITY MSCI WORLD", "Fidelity MSCI World Index", "rv", "Global"),
    ("AMUNDI MSCI EMU", "Amundi MSCI EMU ESG", "rv", "Europa"),
    ("CARDUMEN OPPORTUNITY", "Cardumen Opportunity Fund I", "cr", "Capital riesgo"),
    ("CARDUMEN DEEPTECH", "Cardumen DeepTech Fund II", "cr", "Capital riesgo"),
]
# rentabilidad anualizada a 3 y 5 años (%) que da Fondotop (Morningstar) en Tus fondos y planes > Rentabilidad, leída el 27/12/2026.
# Los ETF se leen de la ficha de cada ETF (Tu cuenta > ETFs > pinchar el ETF > Rentabilidad). Invesco QQQ no da 3 ni 5 años en su ficha y el capital riesgo aún no tiene 3 años; quedan sin dato.
RENT_FECHA = "25/12/2026"  # cambiar al actualizar RENT; la web enseña esta fecha
RENT = {
    "Renta 4 Renta Fija 6 Meses": [2.84, 2.24],
    "Renta 4 Renta Fija R": [3.05, 1.45],
    "Buy & Hold Luxembourg 2 (monetario)": [2.79, 2.28],
    "Fidelity S&P 500 Index (EUR)": [18.13, 11.76],
    "Fidelity S&P 500 Index (EUR cubierto)": [14.67, 7.85],
    "Vanguard Global Stock Index": [17.21, 10.94],
    "Vanguard Emerging Markets Stock Index": [17.49, 7.29],
    "Fidelity MSCI World Index": [17.22, 10.97],
    "Amundi MSCI EMU ESG": [15.02, 9.82],
    # ETF: ficha del valor en el portal (pestaña Rentabilidad, a 25/12/2026), en euros
    "Amundi Floating Rate Euro Corp": [3.17, 2.50],
    "iShares Core S&P 500": [17.90, 11.72],
    "Xtrackers MSCI World Momentum": [19.33, 9.83],
    "iShares EUR Ultrashort Bond": [3.02, None],
}
# coste aportado de los fondos de capital riesgo (el informe no lo trae)
COSTES = {"Cardumen Opportunity Fund I": 19600, "Cardumen DeepTech Fund II": 13000}
PLAN_DEFECTO = [
    {
        "n": "Fidelity MSCI World Index",
        "k": "rv",
        "v": 558.33,
        "f": "125 € a la semana + 16,66 € al mes",
        "p": "Fidelity MSCI World Index"
    },
    {
        "n": "Fidelity S&P 500 Index (EUR)",
        "k": "rv",
        "v": 325,
        "f": "75 € a la semana",
        "p": "Fidelity S&P 500 Index (EUR)"
    },
    {
        "n": "Amundi MSCI EMU ESG",
        "k": "rv",
        "v": 216.67,
        "f": "50 € a la semana",
        "p": "Amundi MSCI EMU ESG"
    },
    {
        "n": "Vanguard Emerging Markets Stock Index",
        "k": "rv",
        "v": 50,
        "f": "50 € al mes",
        "p": "Vanguard Emerging Markets Stock Index"
    },
    {
        "n": "Vanguard Global Stock Index",
        "k": "rv",
        "v": 50,
        "f": "50 € al mes",
        "p": "Vanguard Global Stock Index"
    },
    {
        "n": "Renta 4 Renta Fija 6 Meses (monetario)",
        "k": "rf",
        "v": 1000,
        "f": "1.000 € al mes",
        "p": "Renta 4 Renta Fija 6 Meses"
    },
    {
        "n": "Fondo de emergencia (ahora a Renta 4 Renta Fija 6 Meses)",
        "k": "rf",
        "e": 1,
        "v": 300,
        "f": "300 € al mes, al fondo monetario",
        "p": "Renta 4 Renta Fija 6 Meses"
    }
]


def num(s):
    return float(s.replace(".", "").replace(",", "."))


def clasifica(nombre):
    n = nombre.upper().replace("“", '"').replace("”", '"')
    for clave, limpio, k, g in CLAS:
        if clave in n:
            return limpio, k, g
    print("AVISO: sin clasificar:", nombre, "(la pongo como renta variable, Otros)")
    return nombre.title(), "rv", "Otros"


def texto(pdf):
    return [p.extract_text() or "" for p in pdf.pages]


def secciones(t):
    """Devuelve las líneas de cada bloque del informe agregado."""
    full = "\n" + t[1]
    def bloque(ini, fin):
        a = full.index(ini); b = full.index(fin, a + 1)
        return full[a:b]
    return {
        "etf": bloque("\nETFs\n", "\nFondos de inversión\n"),
        "fon": bloque("\nFondos de inversión\n", "\nFondos de Capital Riesgo\n"),
        "cr": bloque("\nFondos de Capital Riesgo\n", "\nSaldo en EUR\n"),
        "sal": full[full.index("\nSaldo en EUR\n"):],
    }


def parsea(bloque):
    """Filas del bloque: une líneas partidas y se queda con las que acaban en importes."""
    out, buf = [], ""
    for l in (x.strip() for x in bloque.split("\n")):
        if not l or l.startswith(("TOTAL", "Descripción", "ETFs", "Fondos", "liquidativo", "Valoración", "divisa", "EUR %")):
            continue
        buf = (buf + " " + l).strip()
        if re.search(r"(?:-?\d[\d.]*,\d+\s+){3}-?\d[\d.]*,\d+\s*$", buf):
            out.append(buf)
            buf = ""
    return out


def valor_eur(linea):
    """Valoración EUR de una fila: el penúltimo importe (el último es el porcentaje)."""
    nums = re.findall(r"-?\d[\d.]*,\d+", linea)
    return num(nums[-2])


def unidades(linea):
    """Participaciones o títulos de una fila y su precio en EUR (valoración EUR ÷ participaciones)."""
    u, precio, vdiv, veur, _ = [num(x) for x in linea.split()[-5:]]
    if min(abs(u * precio - vdiv), abs(u * precio - veur)) > max(1.0, veur * 0.01):
        sys.exit("No cuadran participaciones x precio en: " + linea)
    return u, veur / u


APORTES = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "datos.aportes.js")


def mes_de(fecha, forzado=None):
    """Mes al que pertenece un informe. Hasta el día 10 cuenta como cierre del mes anterior."""
    if forzado:
        return forzado
    d, m, y = (int(x) for x in fecha.split("/"))
    if d <= 10:
        m -= 1
        if m == 0:
            m, y = 12, y - 1
    return f"{y}-{m:02d}"


def guarda_foto(fecha, uds, pos, forzado=None, ruta=APORTES):
    """Guarda la foto del mes (participaciones, precio y saldo). La web calcula las aportaciones comparando fotos."""
    fotos = []
    if os.path.exists(ruta):
        t = open(ruta, encoding="utf-8").read()
        fotos = json.loads(t[t.index("APORTES = ") + 10:t.rindex("]") + 1])
    mes = mes_de(fecha, forzado)
    previa = [f for f in fotos if f["m"] < mes]
    nueva = {"m": mes, "f": fecha, "s": round(sum(p["v"] for p in pos if p["k"] == "ef"), 2),
             "u": {n: [round(u, 6), round(px, 6)] for n, (u, px) in uds.items()},
             "c": {p["n"]: p["c"] for p in pos if p["k"] == "cr" and "c" in p},
             "k": {p["n"]: p["k"] for p in pos if p["k"] != "ef"}}
    if previa:
        a = max(previa, key=lambda f: f["m"])
        for n in nueva["c"]:
            if n in a["u"] and n in nueva["u"] and nueva["c"][n] == a["c"].get(n):
                v0, v1 = (x[0] * x[1] for x in (a["u"][n], nueva["u"][n]))
                if abs(v1 / v0 - 1) > 0.1:
                    print(f"AVISO: {n} pasa de {v0:,.0f} a {v1:,.0f}. Si hubo una llamada de capital, actualiza COSTES y vuelve a lanzarlo.")
    fotos = sorted([f for f in fotos if f["m"] != mes] + [nueva], key=lambda f: f["m"])
    with open(ruta, "w", encoding="utf-8") as fh:
        fh.write("/* Una foto por mes del informe de Renta 4: m mes, f fecha del informe, s saldo en cuenta, u producto: [participaciones, precio en EUR], c coste del capital riesgo, k clase de cada producto.\n"
                 "   La genera herramientas/leer_informe.py. Aportación = participaciones nuevas x precio medio + variación del saldo. */\n"
                 "window.APORTES = " + json.dumps(fotos, ensure_ascii=False, indent=1) + ";\n")
    print("Foto de aportaciones guardada en el mes", mes, "| meses:", ", ".join(f["m"] for f in fotos))


def evolucion(page):
    """Evolución del gráfico (índice base 100): lee la línea azul del PDF.
    Devuelve [["dd/mm", valor], ...] con un punto por cada vértice de la línea."""
    azul = [l for l in page.lines if l.get("stroking_color") and tuple(round(c, 2) for c in l["stroking_color"]) == (0.07, 0.45, 0.68)]
    if not azul:
        return []
    eje = {}
    for w in page.extract_words():
        if re.fullmatch(r"\d{2,3}(,\d)?", w["text"]) and w["x1"] < 50 and 500 < w["top"] < 700:
            eje[num(w["text"])] = (w["top"] + w["bottom"]) / 2
    if len(eje) < 2:
        return []
    (v1, y1), (v2, y2) = max(eje.items()), min(eje.items())
    k = (v1 - v2) / (y1 - y2)
    seg = sorted(azul, key=lambda l: l["pts"][0][0])
    pts = [seg[0]["pts"][0]] + [l["pts"][1] for l in seg]
    x0, x1 = pts[0][0], pts[-1][0]
    import datetime
    ejes = re.findall(r"(\d{2})/(\d{2})/(\d{2})", page.extract_text() or "")
    f0, f1 = (datetime.date(2000 + int(y), int(m), int(d)) for d, m, y in (ejes[0], ejes[-1]))
    out = []
    for x, y in pts:
        dia = round((x - x0) / (x1 - x0) * (f1 - f0).days)
        f = f0 + datetime.timedelta(days=dia)
        out.append([f.strftime("%d/%m"), round(v2 + (y - y2) * k, 2)])
    return out


GEO = ["Euro Zona", "USA / Canadá", "Asia", "Japón", "Latino-américa", "Europa no Euro", "UK", "Otros"]
ACT = ["Renta Variable", "Renta Fija"]


def distribucion(p3):
    def toma(nombres):
        o = []
        for nm in nombres:
            q = re.search(re.escape(nm) + r"\s+(\d[\d.]*,\d+)%", p3)
            if q:
                o.append([nm, num(q.group(1))])
        return o
    return {"activo": toma(ACT), "geo": toma(GEO)}


def main(ruta, mes=None):
    with pdfplumber.open(ruta) as pdf:
        t = texto(pdf)
        evo = evolucion(pdf.pages[0])
    if "Informe completo" not in t[0] or "Agregado" not in t[0]:
        sys.exit("Este PDF no parece el Informe completo agregado del portal.")
    m = re.findall(r"(\d{2})/(\d{2})/(\d{2})", t[0])
    d, mo, y = m[-1]
    fecha = f"{d}/{mo}/20{y}"
    s = secciones(t)
    pos, uds = [], {}
    for tipo, clave, etiqueta in (("ETF", "etf", "ETF"), ("Fondo", "fon", "Fondo"), ("Capital riesgo", "cr", "Capital riesgo")):
        for nombre_bruto in parsea(s[clave]):
            limpio, k, g = clasifica(nombre_bruto)
            pos.append({"n": limpio, "t": etiqueta, "k": k, "g": g, "v": round(valor_eur(nombre_bruto), 2)})
            uds[limpio] = unidades(nombre_bruto)
    sal = re.search(r"Liquidado/Disponible\s+(-?\d[\d.]*,\d+)", s["sal"])
    if sal:
        pos.append({"n": "Saldo en cuenta", "t": "Efectivo", "k": "ef", "g": "Efectivo", "v": num(sal.group(1))})
    for p in pos:
        if p["n"] in COSTES:
            p["c"] = COSTES[p["n"]]
        if p["n"] in RENT:
            r3, r5 = RENT[p["n"]]
            if r3 is not None: p["r3"] = r3
            if r5 is not None: p["r5"] = r5
    total = round(sum(p["v"] for p in pos), 2)
    tt = re.search(r"PATRIMONIO TOTAL\s+(\d[\d.]*,\d+)", t[0])
    if tt and abs(num(tt.group(1)) - total) > 1:
        sys.exit(f"No cuadra: suma de posiciones {total} frente a {tt.group(1)} del informe. Revisa el PDF.")
    dist = distribucion(t[2])
    # plan actual
    plan = PLAN_DEFECTO
    if os.path.exists(DEST):
        try:
            viejo = open(DEST, encoding="utf-8").read()
            a = viejo.index("plan:"); b = viejo.index("pos:")
            plan = json.loads(re.sub(r"(\w+):", r'"\1":', viejo[a + 5:b].strip().rstrip(",")))
        except Exception:
            pass
    cab = """/* Cartera real: informe completo (agregado) del portal de Renta 4.
   Se genera con herramientas/leer_informe.py a partir del PDF. Para cambiar el plan de aportaciones edita "plan".
   n nombre, t tipo, k clase (rv renta variable, rf renta fija y monetario, cr capital riesgo, ef efectivo), g grupo, v valor de mercado, c coste (solo capital riesgo).
   dist: reparto por tipo de activo y geográfico que da el informe. evo: evolución (índice base 100 desde el 1 de enero) que da el informe. */
"""
    cuerpo = "window.CARTERA = " + json.dumps({"fecha": fecha, "rfecha": RENT_FECHA, "plan": plan, "pos": pos, "dist": dist, "evo": evo}, ensure_ascii=False, indent=1) + ";\n"
    open(DEST, "w", encoding="utf-8").write(cab + cuerpo)
    guarda_foto(fecha, uds, pos, mes)
    print(f"Cartera a {fecha}: {len(pos)} posiciones, total {total:,.2f} €".replace(",", "X").replace(".", ",").replace("X", "."))
    print("Evolución:", evo[-1] if evo else "no leída", "| geográfica:", sum(x[1] for x in dist["geo"]), "%")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[3] if len(sys.argv) > 3 and sys.argv[2] == "--mes" else None)
