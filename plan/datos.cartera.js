/* Cartera real: informe completo del portal de Renta 4 (tres cuentas).
   Para actualizar: cambia la fecha y los importes (v) de cada posición. Cardumen lleva también el coste (c).
   a cuenta, n nombre, t tipo, k clase (rv renta variable, rf renta fija y monetario, cr capital riesgo, ef efectivo), g grupo, v valor de mercado. */
window.CARTERA = {
  fecha: "26/12/2026",
  plan: [
    { n: "Renta variable (250 € a la semana y 50 € al mes)", k: "rv", v: 1133.33 },
    { n: "Renta fija a 6 meses (fondo monetario)", k: "rf", v: 1000 },
    { n: "Fondo de emergencia", k: "ef", v: 300 }
  ],
  pos: [
      { a: "CONJUNTA", n: "Amundi Floating Rate Euro Corp", t: "ETF", k: "rf", g: "RF corto plazo", v: 26860.34 },
      { a: "CONJUNTA", n: "iShares EUR Ultrashort Bond", t: "ETF", k: "rf", g: "RF corto plazo", v: 15028.86 },
      { a: "CONJUNTA", n: "Renta 4 Renta Fija 6 Meses", t: "Fondo", k: "rf", g: "Monetario", v: 1000 },
      { a: "CONJUNTA", n: "iShares Core S&P 500", t: "ETF", k: "rv", g: "EEUU", v: 5198.9 },
      { a: "CONJUNTA", n: "Xtrackers MSCI World Momentum", t: "ETF", k: "rv", g: "Global", v: 2701.3 },
      { a: "CONJUNTA", n: "Invesco QQQ (Nasdaq 100)", t: "ETF", k: "rv", g: "EEUU", v: 1903.42 },
      { a: "CONJUNTA", n: "Fidelity S&P 500 Index (EUR)", t: "Fondo", k: "rv", g: "EEUU", v: 870.32 },
      { a: "CONJUNTA", n: "Fidelity S&P 500 Index (EUR cubierto)", t: "Fondo", k: "rv", g: "EEUU", v: 648.1 },
      { a: "CONJUNTA", n: "Vanguard Global Stock Index", t: "Fondo", k: "rv", g: "Global", v: 608.19 },
      { a: "CONJUNTA", n: "Vanguard Emerging Markets Stock Index", t: "Fondo", k: "rv", g: "Emergentes", v: 586.66 },
      { a: "CONJUNTA", n: "Fidelity MSCI World Index", t: "Fondo", k: "rv", g: "Global", v: 440.82 },
      { a: "CONJUNTA", n: "Amundi MSCI EMU ESG", t: "Fondo", k: "rv", g: "Europa", v: 202.18 },
      { a: "CONJUNTA", n: "Saldo en cuenta", t: "Efectivo", k: "ef", g: "Efectivo", v: 12059.65 },
      { a: "CAPITALPRIVADO", n: "Cardumen Opportunity Fund I", t: "Capital riesgo", k: "cr", g: "Capital riesgo", v: 21944.13, c: 19600 },
      { a: "CAPITALPRIVADO", n: "Cardumen DeepTech Fund II", t: "Capital riesgo", k: "cr", g: "Capital riesgo", v: 13766.83, c: 13000 },
      { a: "CAPITALPRIVADO", n: "Saldo en cuenta", t: "Efectivo", k: "ef", g: "Efectivo", v: 7 },
      { a: "MARINA", n: "Renta 4 Renta Fija R", t: "Fondo", k: "rf", g: "RF corto plazo", v: 16186.99 },
      { a: "MARINA", n: "Buy & Hold Luxembourg 2 (monetario)", t: "Fondo", k: "rf", g: "Monetario", v: 5174.64 },
      { a: "MARINA", n: "Fidelity S&P 500 Index (EUR)", t: "Fondo", k: "rv", g: "EEUU", v: 294.13 }
  ]
};
