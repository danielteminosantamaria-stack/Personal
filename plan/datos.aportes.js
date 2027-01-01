/* Una foto por mes del informe de Renta 4: m mes, f fecha del informe, s saldo en cuenta, u producto: [participaciones, precio en EUR], c coste del capital riesgo, k clase de cada producto.
   La genera herramientas/leer_informe.py. Aportación = participaciones nuevas x precio medio + variación del saldo. */
window.APORTES = [
 {
  "m": "2026-12",
  "f": "26/12/2026",
  "s": 12066.65,
  "u": {
   "Amundi Floating Rate Euro Corp": [
    236.0,
    113.815
   ],
   "iShares EUR Ultrashort Bond": [
    2658.0,
    5.654199
   ],
   "iShares Core S&P 500": [
    7.0,
    742.7
   ],
   "Xtrackers MSCI World Momentum": [
    34.0,
    79.45
   ],
   "Invesco QQQ (Nasdaq 100)": [
    3.0,
    634.473333
   ],
   "Renta 4 Renta Fija R": [
    1299.618635,
    12.455185
   ],
   "Buy & Hold Luxembourg 2 (monetario)": [
    5004.003,
    1.0341
   ],
   "Fidelity S&P 500 Index (EUR)": [
    68.012,
    17.121243
   ],
   "Renta 4 Renta Fija 6 Meses": [
    77.801389,
    12.853241
   ],
   "Fidelity S&P 500 Index (EUR cubierto)": [
    53.505,
    12.112887
   ],
   "Vanguard Global Stock Index": [
    9.39,
    64.769968
   ],
   "Vanguard Emerging Markets Stock Index": [
    2.05,
    286.17561
   ],
   "Fidelity MSCI World Index": [
    29.974,
    14.706746
   ],
   "Amundi MSCI EMU ESG": [
    0.57982,
    348.694422
   ],
   "Cardumen Opportunity Fund I": [
    400.0,
    54.860325
   ],
   "Cardumen DeepTech Fund II": [
    13000.0,
    1.058987
   ]
  },
  "c": {
   "Cardumen Opportunity Fund I": 19600,
   "Cardumen DeepTech Fund II": 13000
  },
  "k": {
   "Amundi Floating Rate Euro Corp": "rf",
   "iShares EUR Ultrashort Bond": "rf",
   "iShares Core S&P 500": "rv",
   "Xtrackers MSCI World Momentum": "rv",
   "Invesco QQQ (Nasdaq 100)": "rv",
   "Renta 4 Renta Fija R": "rf",
   "Buy & Hold Luxembourg 2 (monetario)": "rf",
   "Fidelity S&P 500 Index (EUR)": "rv",
   "Renta 4 Renta Fija 6 Meses": "rf",
   "Fidelity S&P 500 Index (EUR cubierto)": "rv",
   "Vanguard Global Stock Index": "rv",
   "Vanguard Emerging Markets Stock Index": "rv",
   "Fidelity MSCI World Index": "rv",
   "Amundi MSCI EMU ESG": "rv",
   "Cardumen Opportunity Fund I": "cr",
   "Cardumen DeepTech Fund II": "cr"
  }
 }
];
