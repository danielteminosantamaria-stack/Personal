#!/usr/bin/env python3
"""Publica el presupuesto de 2027 de la hoja "Finanzas mensuales" en plan/datos.pres27.js (previsión «Tu presupuesto»).

    python3 guardar_presupuesto.py valores.json [--fecha D/M/AAAA]

valores.json: el rango 'Input: Monthly Budget'!B21:AA740 tal cual lo devuelve la API de Sheets ({"values": [[...]]}).
No guardar ese JSON en el repositorio. Los dos sueldos se publican sumados. Si algo no cuadra con los totales de la hoja, no escribe nada.
"""
import datetime, json, os, re, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
GR = {"Vivienda y hogar": ["Mensualidades vivienda", "Alquiler", "Agua", "Luz", "Gas", "Internet", "Basuras/Tasa municipal", "Otras", "Hogar y mantenimiento"],
      "Supermercado": ["Supermercado"],
      "Transporte": ["Gasolina", "Seguros", "Transporte público", "Garage", "Impuesto de circulación", "Mantenimiento - Taller", "ITV"],
      "Salud y deporte": ["Gimnasio", "Yoga", "Tenis", "Fisio", "Podólogo", "Ginecólogo", "Dentista", "Otras salud", "Tricólogo"],
      "Personal": ["Ropa", "Peluqueria", "Cosmética", "Farmacia", "Laser", "Tatuajes"],
      "Ocio, viajes y suscripciones": ["Suscripciones", "Viajes", "Restaurantes"],
      "Formación": ["Cursos", "Libros", "Cuotas", "Suscripciones educativas"],
      "Otros": ["Gastos imprevistos", "Impuestos y gestiones", "Otros seguros", "Regalos y celebraciones", "Tecnología", "Mascotas"]}
NOM = {"Basuras/Tasa municipal": "Basuras y tasa municipal", "Otras": "Otras del hogar", "Mantenimiento - Taller": "Mantenimiento taller", "Peluqueria": "Peluquería", "Laser": "Láser"}
AHO = {"Aporte fondo de emergencia - Revolut": "Fondo de emergencia", "Aporte cartera largo plazo": "Cartera a largo plazo"}

def fail(m): print("ERROR:", m, file=sys.stderr); sys.exit(1)
def n(x):
    x = re.sub(r"[€,\s]", "", str(x))
    try: return float(x) if x else 0.0
    except ValueError: return 0.0   # títulos, fechas y porcentajes

def main():
    a = sys.argv[1:]
    if not a: fail("falta valores.json")
    v = json.load(open(a[0], encoding="utf-8"))["values"]; F = {}
    cab = next(r for r in v if r and r[0] == "Year"); col = [i for i, x in enumerate(cab) if str(x) == "2027"]
    if len(col) != 12: fail("no encuentro las 12 columnas de 2027")
    fila = lambda r: [n(r[i]) if i < len(r) else 0.0 for i in col]
    for r in v:
        if r and r[0] and (r[0] not in F or any(fila(r))): F.setdefault(r[0], []).append((r[1] if len(r) > 1 else "", fila(r)))
    def una(k, tipo): return next((x for t, x in F.get(k, []) if t == tipo), [0.0] * 12)
    def tot(k): return next(x for t, x in F[k] if t == "")
    ing = {"Sueldos netos": [x + y for x, y in zip(una("Sueldo neto 1", "Income"), una("Sueldo neto 2", "Income"))]}
    for k in ("Charlas", "Propinas", "Cashback"): ing[k] = una(k, "Income")
    gas = {g: {NOM.get(p, p): una(p, "Expenses") for p in L} for g, L in GR.items()}
    gas = {g: {p: x for p, x in d.items() if any(x)} for g, d in gas.items()}
    aho = {AHO[k]: una(k, "Savings & Investments") for k in AHO}
    s = lambda d, m: sum(x[m] for x in d.values())
    for m in range(12):
        if abs(s(ing, m) - tot("Income")[m]) > .02: fail("ingresos del mes %d" % (m + 1))
        if abs(sum(s(d, m) for d in gas.values()) - tot("Expenses")[m]) > .02: fail("gastos del mes %d" % (m + 1))
        if abs(s(aho, m) - tot("Savings & Investments")[m]) > .02: fail("ahorro del mes %d" % (m + 1))
    f = a[a.index("--fecha") + 1] if "--fecha" in a else "%d/%d/%d" % (lambda h: (h.day, h.month, h.year))(datetime.date.today())
    out = {"f": f, "ingresos": ing, "gastos": gas, "ahorro": aho}
    with open(os.path.join(AQUI, "..", "datos.pres27.js"), "w", encoding="utf-8") as h:
        h.write("/* Presupuesto de 2027 de la hoja Finanzas mensuales: la previsión «Tu presupuesto». Lo escribe herramientas/guardar_presupuesto.py */\nwindow.PRES27 = " + json.dumps(out, ensure_ascii=False) + ";\n")
    print("OK enero: ingresos %.0f, gastos %.0f, ahorro %.0f" % (s(ing, 0), sum(s(d, 0) for d in gas.values()), s(aho, 0)))
main()
