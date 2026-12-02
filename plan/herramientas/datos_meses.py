# Datos mensuales 2026 de la hoja Finanzas mensuales (Cash Flow Summary), leidos el 02/12/2026.
# Doce valores por partida (ene a dic). Nov y dic aun sin movimientos en la hoja.
import json, sys
def z(*a): return list(a) + [0.0] * (12 - len(a))
ING = {
 "Sueldo neto 1": z(5858,5000,5325,4834,4914,7050,5289,4922,4855,0),
 "Sueldo neto 2": z(2000,2000,2000,2359,2300,2300,2300,2300,2300,0),
 "Charlas":       z(0,0,0,478,0,0,0,51.30,0,0),
 "Propinas":      z(130,0,100,0,323,0,120,0,120,31.05),
 "Cashback":      z(0,0,0,0,0,0,0,0,472.27,85.09),
}
GAS = {
 "Vivienda y hogar": {
  "Mensualidades vivienda": z(2337,2337,2337,2337.5,2337,2337.5,2337.5,2337.5,2337.5,2337.5),
  "Alquiler": z(792,791,791,791,791,791,791,791.82,820.33,820.33),
  "Agua": z(0,0,0,0,0,0,27.94,0,0,27.15),
  "Luz": z(0,217.23,30.10,25,0,0,27.88,33.18,0,73.56),
  "Gas": z(0,0,0,62,0,41,54.46,43.66,0,0),
  "Internet": z(0,0,0,0,0,0,27,27,27,0),
  "Basuras y tasa municipal": z(0,0,0,0,0,107,0,0,0,0),
  "Otras del hogar": z(55,143.03,0,12,43.65,15.98,38.87,34,78.49,4),
  "Hogar y mantenimiento": z(0,0,0,0,0,78,0,0,0,0)},
 "Supermercado": {"Supermercado": z(144,292.06,216.06,229.31,286.66,368.34,255.96,298.89,193.12,98.47)},
 "Transporte": {
  "Gasolina": z(113,68,57.25,326.65,203,124.81,155.42,371.60,159.52,91.68),
  "Transporte público": z(65,16.55,0,0,0,8.75,160.98,11.96,0,0),
  "Garage": z(65,65,65,65,65,65,65,65,65,65),
  "Impuesto de circulación": z(0,0,0,0,0,0,0,0,145,0),
  "Mantenimiento taller": z(0,0,0,0,0,0,0,0,0,277),
  "ITV": z(0,0,0,0,0,0,60.51,60.51,0,0)},
 "Salud y deporte": {
  "Gimnasio": z(732,0,0,0,0,31.80,160,162,252.10,162),
  "Yoga": z(40,58,40,40,40,40,40,0,40,40),
  "Fisio": z(0,0,0,60,0,0,0,0,0,0),
  "Podólogo": z(0,0,0,60,0,0,0,0,0,0),
  "Dentista": z(95,0,0,0,1772,0,0,0,0,0),
  "Otras salud": z(0,0,70,0,0,0,0,250,0,0)},
 "Personal": {
  "Ropa": z(0,0,242.66,0,27,57,0,143.87,286.84,0),
  "Peluquería": z(15,151.50,0,46.50,15,76.50,31.50,31.50,101.50,16.50),
  "Cosmética": z(87,75.64,0,0,10.50,47,36.83,16.98,41.13,235.15),
  "Farmacia": z(135,60,224.44,113.41,182.03,156.45,48.63,94.51,101.24,59),
  "Láser": z(0,0,0,0,0,0,0,0,0,102),
  "Tatuajes": z(0,0,0,0,0,0,0,0,0,140)},
 "Ocio, viajes y suscripciones": {
  "Suscripciones": z(67,66.77,86.76,103,71.77,76.77,93.75,117.66,88.76,33),
  "Viajes": z(1373,100,683.04,510,616.42,33.20,0,1282.96,721.34,624.52),
  "Restaurantes": z(238,320.43,262.31,681.57,193.40,153.30,234.30,514.16,236.67,115.62)},
 "Formación": {"Cursos": z(0,0,945.25,0,0,0,0,0,0,0), "Libros": z(0,0,8.75,0,0,0,0,0,0,0)},
 "Otros": {"Regalos y celebraciones": z(0,0,0,0,0,0,0,10,0,0)},
}
# Los dos sueldos se publican sumados (la web es publica y no debe mostrar el sueldo de cada persona)
ING["Sueldos netos"] = [round(a + b, 2) for a, b in zip(ING.pop("Sueldo neto 1"), ING.pop("Sueldo neto 2"))]
# Totales por mes de la hoja, para comprobar que las partidas cuadran
TOT_ING = z(7988,7000,7425,7671,7537,9350,7709,7273.30,7747.27,116.14)
TOT_GAS = z(6353,4762.21,6059.62,5462.94,6654.43,4609.40,4647.53,6698.76,5695.54,5322.48)
def r2(x): return round(x, 2)
ok = True
for m in range(12):
    si = r2(sum(v[m] for v in ING.values())); sg = r2(sum(v[m] for g in GAS.values() for v in g.values()))
    if abs(si - TOT_ING[m]) > .02 or abs(sg - TOT_GAS[m]) > .02:
        ok = False; print("NO CUADRA mes", m + 1, si, TOT_ING[m], sg, TOT_GAS[m], file=sys.stderr)
if not ok: sys.exit(1)
out = {"meses": ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"],
       "nombres": ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"],
       "ingresos": ING, "gastos": GAS, "ultimo": 10, "cerrado": 9}
if __name__ == "__main__":
    import os
    dest = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "datos.mes.js")
    open(dest, "w").write("/* Datos mensuales 2026 (hoja Finanzas mensuales, Cash Flow Summary). Generado por herramientas/datos_meses.py */\nwindow.PLAN_MES=" + json.dumps(out, ensure_ascii=False) + ";\n")
    print("Escrito", os.path.normpath(dest))
