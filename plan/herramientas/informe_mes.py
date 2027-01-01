#!/usr/bin/env python3
"""Informe mensual de Daniel en PDF (una página A4).

    python3 informe_mes.py salida.pdf [--mes 2027-01]

Usa los datos ya cargados en la web: lanzarlo después de leer_informe.py y actualizar_datos.py. Sin --mes, el del último informe de Renta 4.
El PDF se manda por el chat; NO se guarda en el repositorio, que es público. Hace falta Playwright y Chrome."""
import asyncio, os, sys
AQ = os.path.dirname(os.path.abspath(__file__))


async def main(sal, mes):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]); pg = await b.new_page(viewport={"width": 1400, "height": 1000})
        err = []; pg.on("pageerror", lambda e: err.append(str(e)))
        await pg.goto("file://" + os.path.abspath(os.path.join(AQ, "..", "index.html")) + "#/patrimonio/resumen"); await pg.wait_for_timeout(900)
        await pg.add_script_tag(path=os.path.join(AQ, "informe.js"))
        mes = mes or await pg.evaluate("APORTES[APORTES.length-1].m")
        alto = await pg.evaluate("m => informeMes(m)", mes); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(200)
        if err: sys.exit("Error: " + "; ".join(err))
        if alto > 297: sys.exit(f"No cabe en una página ({alto:.0f} mm): recorta informe.js.")
        await pg.pdf(path=sal, width="210mm", height="297mm", print_background=True); await b.close()
        print(f"Informe de {mes}: {sal} ({alto:.0f} mm de 297)")


if __name__ == "__main__":
    if len(sys.argv) < 2: sys.exit(__doc__)
    asyncio.run(main(sys.argv[1], sys.argv[3] if "--mes" in sys.argv else None))
