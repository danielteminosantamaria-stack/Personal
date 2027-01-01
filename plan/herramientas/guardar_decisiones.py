#!/usr/bin/env python3
"""Publica las decisiones de Daniel (plan/datos.decisiones.js).

    python3 guardar_decisiones.py entrada.json [--fecha D/M/AAAA] [--ruta]

entrada.json es lo que copia el botón «Copiar para Claude» ({hip, sup, opciones, obj}); se puede dejar fuera lo que no cambie.
Sube la versión sola: cada navegador carga la nueva al abrir la web. --ruta vuelve a fijar la ruta del año (hace falta Playwright):
solo al empezar el año o si Daniel lo pide, porque sirve de referencia fija.
Después: subir ?v= de datos.decisiones.js en plan/index.html, commit y push."""
import json, os, sys, datetime, asyncio
AQ = os.path.dirname(os.path.abspath(__file__)); DEST = os.path.join(AQ, "..", "datos.decisiones.js")
HK = ["cap", "tae", "plazo", "capA", "plazoA", "ent", "fin", "xt", "ig", "vr", "rent"]


def lee():
    if not os.path.exists(DEST):
        return {"v": 0}
    t = open(DEST, encoding="utf-8").read(); return json.loads(t[t.index("DECISIONES = ") + 13:t.rindex("}") + 1])


def escribe(d):
    with open(DEST, "w", encoding="utf-8") as f:
        f.write("/* Decisiones publicadas. hip: vivienda (importes, TAE, plazos; ent y fin = meses desde enero de 2027). sup: supuestos de 2027. opciones: hipotecas guardadas.\n   obj: objetivos del semáforo. ruta: patrimonio previsto a fin de cada mes desde dic 2026, fijo durante el año. Lo genera herramientas/guardar_decisiones.py */\n"
                "window.DECISIONES = " + json.dumps(d, ensure_ascii=False, indent=1) + ";\n")


async def ruta():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]); pg = await b.new_page()
        await pg.goto("file://" + os.path.abspath(os.path.join(AQ, "..", "index.html")) + "#/patrimonio/resumen"); await pg.wait_for_timeout(800)
        r = await pg.evaluate("PLAN_API().PT.ruta().pat"); await b.close(); return r


if __name__ == "__main__":
    if len(sys.argv) < 2: sys.exit(__doc__)
    e = json.load(open(sys.argv[1], encoding="utf-8")); d = lee()
    for k in ("hip", "sup", "opciones", "obj", "sim"):
        if k in e: d[k] = e[k]
    h = d["hip"]
    if any(not isinstance(h.get(k, 0), (int, float)) or h.get(k, 0) < 0 for k in HK) or not 0 < h["plazo"] <= 40 or h["tae"] > 15: sys.exit("Revisa los datos de la hipoteca: " + json.dumps(h))
    d["v"] = d.get("v", 0) + 1; hoy = datetime.date.today()
    d["f"] = sys.argv[sys.argv.index("--fecha") + 1] if "--fecha" in sys.argv else f"{hoy.day}/{hoy.month}/{hoy.year}"
    escribe(d)
    if "--ruta" in sys.argv: d["ruta"] = asyncio.run(ruta()); escribe(d)
    print("Decisiones v%s guardadas el %s" % (d["v"], d["f"]), "| ruta:", d.get("ruta", [None])[0], "a", d.get("ruta", [None])[-1])
