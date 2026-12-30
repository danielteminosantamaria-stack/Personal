#!/usr/bin/env python3
"""Genera plan/datos.mes.js a partir de los valores leidos de la hoja de Drive "Finanzas mensuales".

Los datos NO se guardan en el repositorio (la web es publica): quien actualiza (una persona o la tarea
programada mensual) lee la hoja, escribe un JSON temporal y lanza:

    python3 actualizar_datos.py /ruta/entrada.json [--cerrado N] [--anio 2027] [--dry]

Con --anio 2027 escribe plan/datos.mes27.js (paneles de 2027) y no toca los datos de 2026.

Formato de entrada.json (12 valores por partida, enero a diciembre, importes en euros, sin signo):
{
 "ingresos":  {"Sueldo neto 1": [...], "Sueldo neto 2": [...], "Charlas": [...], "Propinas": [...], "Cashback": [...]},
 "gastos":    {"Grupo": {"Partida": [...]}},
 "tot_ing":   [12 totales de ingresos de Cash Flow Summary],
 "tot_gas":   [12 totales de gastos de Cash Flow Summary],
 "ahorro":    {"Fondo de emergencia": [...], "Cartera a largo plazo": [...]},
 "saldo":     [12 valores de "Left Over" de la hoja, para comprobar],
 "presupuesto": {"ingresos": {...misma forma...}, "gastos": {...misma forma...}, "ahorro": {...},
                 "tot_ing": [...], "tot_gas": [...]},
 "necesidades": ["Partida", ...]     # partidas clasificadas como Needs en Set Up: Categories
}
Los dos sueldos se publican sumados ("Sueldos netos"): la web es publica y no debe mostrar el de cada persona.
Si algo no cuadra con los totales de la hoja, el script se detiene sin escribir nada.
"""
import json, os, sys, statistics, datetime

MESES = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"]
NOMBRES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"]
SUELDOS = ("Sueldo neto 1", "Sueldo neto 2")

def r2(x): return round(x, 2)
def fail(msg): print("ERROR:", msg, file=sys.stderr); sys.exit(1)
def doce(a, nombre):
    a = [float(x or 0) for x in a]
    if len(a) != 12: fail("%s no tiene 12 valores" % nombre)
    return a
def merge(ing, nombre):
    out = {}; s = [0.0] * 12; hay = False
    for k, v in ing.items():
        v = doce(v, nombre + " " + k)
        if k in SUELDOS: s = [r2(a + b) for a, b in zip(s, v)]; hay = True
        else: out[k] = v
    res = {}
    if hay: res["Sueldos netos"] = s
    res.update(out)
    return res
def suma_grupos(g, m): return r2(sum(doce(v, p)[m] for grp in g.values() for p, v in grp.items()))

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args: fail("falta la ruta de entrada.json")
    dry = "--dry" in sys.argv
    forz = None
    anio = int(sys.argv[sys.argv.index("--anio") + 1]) if "--anio" in sys.argv else 2026
    if "--cerrado" in sys.argv: forz = int(sys.argv[sys.argv.index("--cerrado") + 1])
    d = json.load(open(args[0]))
    ing = merge(d["ingresos"], "ingresos")
    gas = {g: {p: doce(v, p) for p, v in pr.items()} for g, pr in d["gastos"].items()}
    ahorro = {k: doce(v, k) for k, v in d["ahorro"].items()}
    P = d["presupuesto"]
    pi = merge(P["ingresos"], "presupuesto ingresos")
    pg = {g: {p: doce(v, p) for p, v in pr.items()} for g, pr in P["gastos"].items()}
    pa = {k: doce(v, k) for k, v in P["ahorro"].items()}
    tot_ing, tot_gas, saldo = doce(d["tot_ing"], "tot_ing"), doce(d["tot_gas"], "tot_gas"), doce(d["saldo"], "saldo")
    # --- comprobaciones contra la hoja ---
    for m in range(12):
        si = r2(sum(v[m] for v in ing.values())); sg = suma_grupos(gas, m)
        if abs(si - tot_ing[m]) > .02 or abs(sg - tot_gas[m]) > .02: fail("mes %d no cuadra: ingresos %s/%s, gastos %s/%s" % (m + 1, si, tot_ing[m], sg, tot_gas[m]))
        lo = r2(tot_ing[m] - tot_gas[m] - sum(v[m] for v in ahorro.values()))
        if abs(lo - saldo[m]) > .02: fail("saldo mes %d no cuadra: %s/%s" % (m + 1, lo, saldo[m]))
    ptot_ing, ptot_gas = doce(P["tot_ing"], "pres tot_ing"), doce(P["tot_gas"], "pres tot_gas")
    hasta = 0
    for m in range(12):
        a = r2(sum(v[m] for v in pi.values())); b = suma_grupos(pg, m)
        if a or b or ptot_ing[m] or ptot_gas[m]: hasta = m + 1
        if abs(a - ptot_ing[m]) > .02 or abs(b - ptot_gas[m]) > .02: fail("presupuesto mes %d no cuadra: %s/%s, %s/%s" % (m + 1, a, ptot_ing[m], b, ptot_gas[m]))
    # --- ultimo mes con movimientos y ultimo mes cerrado ---
    ultimo = max([m + 1 for m in range(12) if tot_ing[m] or tot_gas[m]] or [0])
    if not ultimo: fail("la hoja no tiene movimientos")
    if forz is not None: cerrado = forz
    else:
        hoy = datetime.date.today(); fin = datetime.date(anio, ultimo, 28) + datetime.timedelta(days=5)
        pasado = hoy >= datetime.date(fin.year, fin.month, 1)
        previos = [tot_ing[m] for m in range(ultimo - 1) if tot_ing[m]]
        completo = (not previos) or tot_ing[ultimo - 1] >= 0.5 * statistics.median(previos)
        cerrado = ultimo if (pasado and completo) else ultimo - 1
    necesarias = set(d.get("necesidades", []))
    tipo = {p: ("N" if p in necesarias else "C") for g in list(gas.values()) + list(pg.values()) for p in g}
    out = {"anio": anio, "meses": MESES, "nombres": NOMBRES, "ingresos": ing, "gastos": gas, "ultimo": ultimo, "cerrado": cerrado,
           "presupuesto": {"ingresos": pi, "gastos": pg, "ahorro": pa, "hasta": hasta}, "ahorro": ahorro, "tipo": tipo}
    dest = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "datos.mes.js" if anio == 2026 else "datos.mes%d.js" % (anio % 100))
    txt = "/* Datos mensuales de la hoja Finanzas mensuales (Cash Flow Summary, presupuesto y categorias). Generado por herramientas/actualizar_datos.py */\nwindow.PLAN_MES%s=" % ("" if anio == 2026 else "_%d" % (anio % 100)) + json.dumps(out, ensure_ascii=False) + ";\n"
    print("OK: ultimo mes con datos = %s, cerrado = %s, presupuesto hasta = %s" % (NOMBRES[ultimo - 1], cerrado, hasta))
    if dry: return
    open(dest, "w").write(txt); print("Escrito", os.path.normpath(dest))
main()
