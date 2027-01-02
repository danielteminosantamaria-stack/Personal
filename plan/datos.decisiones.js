/* Decisiones publicadas. hip: vivienda (importes, TAE, plazos; ent y fin = meses desde enero de 2027). sup: supuestos de 2027. opciones: hipotecas guardadas.
   obj: objetivos del semáforo. ruta: patrimonio previsto a fin de cada mes desde dic 2026, fijo durante el año. Lo genera herramientas/guardar_decisiones.py */
window.DECISIONES = {
 "v": 4,
 "hip": {
  "cap": 125000,
  "tae": 3.65,
  "plazo": 30,
  "capA": 60000,
  "plazoA": 7,
  "ent": 18,
  "fin": 17,
  "xt": 0,
  "ig": 0,
  "vr": 0,
  "rent": 0
 },
 "sup": {
  "s1": 5000,
  "s2": 2300,
  "ex": 3000,
  "ot": 1500,
  "eme": 300,
  "mens": 2337.5,
  "mm": 11,
  "alq": 820,
  "alqpc": 0,
  "infl": 2.5,
  "o": {},
  "cart": 2000
 },
 "opciones": [
  {
   "n": "Padres 60.000 € en 7 años",
   "cb": 125000,
   "tae": 3.65,
   "pl": 30,
   "cf": 60000,
   "pf": 7
  },
  {
   "n": "Padres 75.000 € en 8 años",
   "cb": 75000,
   "tae": 3.65,
   "pl": 30,
   "cf": 75000,
   "pf": 8
  },
  {
   "n": "Padres y banco",
   "cb": 150000,
   "tae": 3.65,
   "pl": 25,
   "cf": 100000,
   "pf": 5
  },
  {
   "n": "Solo banco",
   "cb": 250000,
   "tae": 3.65,
   "pl": 30,
   "cf": 0,
   "pf": 5
  },
  {
   "n": "Padres a 10 años",
   "cb": 200000,
   "tae": 3.65,
   "pl": 25,
   "cf": 50000,
   "pf": 10
  }
 ],
 "obj": {
  "colchon": 6
 },
 "f": "1/1/2027",
 "ruta": [
  125482,
  127391,
  129306,
  131228,
  133157,
  135092,
  137035,
  138984,
  140939,
  142902,
  144872,
  146848,
  151169
 ],
 "sim": {
  "plan_proy5": 1500,
  "plan_pcart": 2500
 }
};
