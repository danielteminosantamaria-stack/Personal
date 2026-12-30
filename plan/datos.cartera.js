/* Cartera real: informe completo (agregado) del portal de Renta 4.
   Se genera con herramientas/leer_informe.py a partir del PDF. Para cambiar el plan de aportaciones edita "plan".
   n nombre, t tipo, k clase (rv renta variable, rf renta fija y monetario, cr capital riesgo, ef efectivo), g grupo, v valor de mercado, c coste (solo capital riesgo).
   dist: reparto por tipo de activo y geográfico que da el informe. evo: evolución (índice base 100 desde el 1 de enero) que da el informe. */
window.CARTERA = {
 "fecha": "26/12/2026",
 "rfecha": "25/12/2026",
 "plan": [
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
 ],
 "pos": [
  {
   "n": "Amundi Floating Rate Euro Corp",
   "t": "ETF",
   "k": "rf",
   "g": "RF corto plazo",
   "v": 26860.34,
   "r3": 3.17,
   "r5": 2.5
  },
  {
   "n": "iShares EUR Ultrashort Bond",
   "t": "ETF",
   "k": "rf",
   "g": "RF corto plazo",
   "v": 15028.86,
   "r3": 3.02
  },
  {
   "n": "iShares Core S&P 500",
   "t": "ETF",
   "k": "rv",
   "g": "EEUU",
   "v": 5198.9,
   "r3": 17.9,
   "r5": 11.72
  },
  {
   "n": "Xtrackers MSCI World Momentum",
   "t": "ETF",
   "k": "rv",
   "g": "Global",
   "v": 2701.3,
   "r3": 19.33,
   "r5": 9.83
  },
  {
   "n": "Invesco QQQ (Nasdaq 100)",
   "t": "ETF",
   "k": "rv",
   "g": "EEUU",
   "v": 1903.42
  },
  {
   "n": "Renta 4 Renta Fija R",
   "t": "Fondo",
   "k": "rf",
   "g": "RF corto plazo",
   "v": 16186.99,
   "r3": 3.05,
   "r5": 1.45
  },
  {
   "n": "Buy & Hold Luxembourg 2 (monetario)",
   "t": "Fondo",
   "k": "rf",
   "g": "Monetario",
   "v": 5174.64,
   "r3": 2.79,
   "r5": 2.28
  },
  {
   "n": "Fidelity S&P 500 Index (EUR)",
   "t": "Fondo",
   "k": "rv",
   "g": "EEUU",
   "v": 1164.45,
   "r3": 18.13,
   "r5": 11.76
  },
  {
   "n": "Renta 4 Renta Fija 6 Meses",
   "t": "Fondo",
   "k": "rf",
   "g": "Monetario",
   "v": 1000.0,
   "r3": 2.84,
   "r5": 2.24
  },
  {
   "n": "Fidelity S&P 500 Index (EUR cubierto)",
   "t": "Fondo",
   "k": "rv",
   "g": "EEUU",
   "v": 648.1,
   "r3": 14.67,
   "r5": 7.85
  },
  {
   "n": "Vanguard Global Stock Index",
   "t": "Fondo",
   "k": "rv",
   "g": "Global",
   "v": 608.19,
   "r3": 17.21,
   "r5": 10.94
  },
  {
   "n": "Vanguard Emerging Markets Stock Index",
   "t": "Fondo",
   "k": "rv",
   "g": "Emergentes",
   "v": 586.66,
   "r3": 17.49,
   "r5": 7.29
  },
  {
   "n": "Fidelity MSCI World Index",
   "t": "Fondo",
   "k": "rv",
   "g": "Global",
   "v": 440.82,
   "r3": 17.22,
   "r5": 10.97
  },
  {
   "n": "Amundi MSCI EMU ESG",
   "t": "Fondo",
   "k": "rv",
   "g": "Europa",
   "v": 202.18,
   "r3": 15.02,
   "r5": 9.82
  },
  {
   "n": "Cardumen Opportunity Fund I",
   "t": "Capital riesgo",
   "k": "cr",
   "g": "Capital riesgo",
   "v": 21944.13,
   "c": 19600
  },
  {
   "n": "Cardumen DeepTech Fund II",
   "t": "Capital riesgo",
   "k": "cr",
   "g": "Capital riesgo",
   "v": 13766.83,
   "c": 13000
  },
  {
   "n": "Saldo en cuenta",
   "t": "Efectivo",
   "k": "ef",
   "g": "Efectivo",
   "v": 12066.65
  }
 ],
 "dist": {
  "activo": [
   [
    "Renta Variable",
    72.56
   ],
   [
    "Renta Fija",
    27.44
   ]
  ],
  "geo": [
   [
    "Euro Zona",
    27.29
   ],
   [
    "USA / Canadá",
    19.23
   ],
   [
    "Asia",
    0.69
   ],
   [
    "Japón",
    0.65
   ],
   [
    "Latino-américa",
    0.4
   ],
   [
    "Europa no Euro",
    4.42
   ],
   [
    "UK",
    5.04
   ],
   [
    "Otros",
    42.28
   ]
  ]
 },
 "evo": [
  [
   "01/01",
   100.02
  ],
  [
   "31/01",
   100.61
  ],
  [
   "28/02",
   100.84
  ],
  [
   "31/03",
   100.45
  ],
  [
   "30/04",
   100.88
  ],
  [
   "09/05",
   101.42
  ],
  [
   "31/05",
   102.76
  ],
  [
   "30/06",
   102.84
  ],
  [
   "08/07",
   103.71
  ],
  [
   "31/07",
   106.01
  ],
  [
   "31/08",
   106.39
  ],
  [
   "30/09",
   105.91
  ],
  [
   "09/10",
   105.52
  ],
  [
   "31/10",
   104.53
  ],
  [
   "30/11",
   104.51
  ],
  [
   "26/12",
   104.84
  ]
 ]
};
