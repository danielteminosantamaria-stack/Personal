# Panel personal

Repositorio público (la web se publica con GitHub Pages). Panel con tres secciones (finanzas a largo plazo, entrenamiento y menús) hecho con datos de las hojas de Drive.

- `datos/finanzas.js`: hoja Finanzas mensuales (Cash Flow Summary 2026) y datos del piso y la jubilación.
- `datos/entrenamiento.js`: hoja Entrenamiento_Daniel_Plan_5_Semanas_v5.
- `datos/menus.js`: hoja Ideas_Comidas_Catalogo.

Para verlo en local, abre `index.html` en el navegador. No contiene datos de clientes.


- `plan/`: web de planificación económica a largo plazo (resumen y patrimonio con una pestaña por mes, jubilación en Grecia, vivienda 17G e hipoteca, cartera). Ya no lleva contraseña: lee `datos/finanzas.js` y `plan/datos.mes.js`. Saldos y cartera se guardan solo en el navegador.
- `plan/planificacion.js`: vivienda (flujo de pagos, hipoteca split, impacto en finanzas) y proyección de cartera con fondos iShares, portado del artefacto "Finanzas · Planificación".
- `plan/herramientas/actualizar_datos.py (ver LEEME_actualizacion.md)`: genera `plan/datos.mes.js` (detalle mensual por partida, presupuesto, ahorro e inversión y clasificación necesidades y caprichos de la hoja Finanzas mensuales). Los dos sueldos se publican sumados.
