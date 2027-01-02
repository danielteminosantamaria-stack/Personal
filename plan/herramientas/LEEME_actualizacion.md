# Actualizar los datos de la web desde la hoja de Drive

La web no lee la hoja: usa una copia (`plan/datos.mes.js`). Se regenera con `actualizar_datos.py`,
que recibe un JSON temporal con los valores de la hoja y se niega a escribir si algo no cuadra con
los totales de la propia hoja. **No guardes ese JSON en el repositorio** (la web es pública).

## Hoja
Drive, "Finanzas mensuales", id `1uJc_pWrvfgeXQAuxXDgI6f1AZYdspzrghqLhU4YRavE`.

| Qué | Pestaña y rango | Notas |
|---|---|---|
| Ingresos y gastos reales | `Cash Flow Summary`, filas desde la 23 hasta donde acaben las partidas, columnas B a Q | Fila 23: meses (D a O = ene a dic). Col. B = partida. Las filas sin nombre son subtotales de grupo. Orden de grupos: Vivienda y hogar, Supermercado, Transporte, Salud y deporte, Personal, Ocio viajes y suscripciones, Formación, Otros. Fila "Income" y fila "Expenses" = totales de la hoja. |
| Ahorro e inversión real | `Cash Flow Summary`, filas "Fondo de emergencia" y "Cartera a largo plazo" (bloque de ahorro e inversión) | Dos filas de 12 meses |
| Saldo | `Cash Flow Summary`, fila "Left Over" | Sirve para comprobar que ingresos, gastos y ahorro cuadran |
| Presupuesto | `Input: Monthly Budget`, columnas D en adelante (un mes por columna) | Ingresos, gastos por partida, ahorro e inversión; filas de totales "Income" y "Expenses" |
| Necesidades o caprichos | `Set Up: Categories` | Partidas marcadas como Needs (las demás son Wants) |

## Nombres de partida (hoja a web)
`Basuras/Tasa municipal` a `Basuras y tasa municipal`, `Otras` (en Vivienda) a `Otras del hogar`,
`Mantenimiento - Taller` a `Mantenimiento taller`, `Peluqueria` a `Peluquería`, `Laser` a `Láser`.
El resto se llama igual. Si aparece una partida nueva, se añade tal cual (la web la recoge sola;
la clasificación necesidad o capricho sale de `necesidades`).

## Formato del JSON
Está documentado al principio de `actualizar_datos.py`. Los dos sueldos van por separado
(`Sueldo neto 1` y `Sueldo neto 2`); el script los publica sumados como `Sueldos netos`.

## Pasos
1. Leer los rangos con el conector de Google Sheets y construir `/tmp/entrada.json`.
2. `python3 plan/herramientas/actualizar_datos.py /tmp/entrada.json --dry` (debe decir OK).
3. Lanzarlo sin `--dry`, abrir la web con Playwright (file://) y comprobar que no hay errores.
4. Subir `?v=` de `datos.mes.js` en `plan/index.html`, commit y push a `main`.
El último mes se marca como cerrado solo si ya pasó y tiene al menos la mitad del ingreso mediano
de los meses anteriores; se puede forzar con `--cerrado N`.

## Cartera real (Patrimonio)

La cartera está en `plan/datos.cartera.js` (fecha, posiciones, plan de aportaciones, reparto geográfico y evolución del año). Se genera a partir del "Informe completo" agregado del portal de Renta 4 (PDF):

    python3 plan/herramientas/leer_informe.py informePatrimonio.pdf

El script comprueba que la suma de posiciones cuadra con el patrimonio total del informe, conserva el plan de aportaciones y el coste de Cardumen, y avisa si aparece una posición nueva sin clasificar (en ese caso se añade una línea en la lista CLAS del script). Después hay que subir `?v=` de `datos.cartera.js` en `plan/index.html`, probar con Playwright, commit y push. Todas las páginas (Hoy, Patrimonio, Futuro) leen de ese archivo.

## Qué se actualiza solo
Todo lo que se ve se calcula en el navegador a partir de dos archivos: `plan/datos.mes.js` (hoja de Drive) y
`plan/datos.cartera.js` (informe de Renta 4). Al regenerarlos se actualizan, sin tocar código: Hoy (cifras, barras y fondo de
emergencia), Mes a mes (todos los meses y el total), Patrimonio (diagnóstico, ideas, ratios, proyecciones y rentabilidades),
Próximos años, Proyección 2027 e hipoteca y Vivienda (todo usa un único modelo con la cartera real como punto de partida).
Los supuestos que escribes en la web (hipoteca, cartera para la casa, sueldos de 2027...) se guardan en el navegador y se
conservan al actualizar los datos.
Los elementos con borde al pasar el ratón (cifras de Hoy, barras de los gráficos de meses, cifras de Patrimonio) son enlaces:
al pulsarlos llevan a la pantalla con el detalle.

## Seguimiento de aportaciones (automático)
`leer_informe.py` guarda además una foto del mes en `plan/datos.aportes.js`: participaciones, precio y saldo. La web compara
cada foto con la anterior: aportación = participaciones nuevas x precio medio de los dos informes + variación del saldo.
- Punto de partida: informe del 26/12/2026 (mes 2026-12).
- Un informe con fecha del 1 al 10 se guarda como cierre del mes anterior. Para forzar el mes: `--mes 2027-01`.
- Repetir un mes sustituye su foto. Si falta un mes, el siguiente recoge los dos y se compara con el doble de lo previsto.
- Capital riesgo: no se mira por participaciones sino por `COSTES`. Si hay llamada de capital, actualizar `COSTES` antes.
- Subir también `?v=` de `datos.aportes.js` en `plan/index.html`.

## Paneles de 2027
La página 2027 tiene Previsión, Resumen, Total año y los 12 meses. Mientras un mes no tiene datos enseña lo previsto. Para cargar
datos reales: mismo JSON con los valores de 2027 y `actualizar_datos.py /tmp/entrada.json --anio 2027`. Escribe
`plan/datos.mes27.js` (subir su `?v=`). Un mes con movimientos pasa a la página completa, igual que en 2026.

## Recálculo mensual de las proyecciones
Con cada actualización se cargan las dos cosas: informe de Renta 4 (`leer_informe.py`) y hoja (`actualizar_datos.py --anio 2027`).
Sin tocar código, todas las proyecciones (cartera, patrimonio, vivienda, próximos años) pasan a:
- arrancar en la fecha del informe (`t0` en `proyeccion.js`; hasta el día 10 cuenta como cierre del mes anterior) y proyectar solo los meses que quedan;
- usar ingresos y gastos reales en los meses cerrados de 2027, y desde 2028 los 12 últimos meses (reales más previstos).
Revisar a mano en cada actualización, porque el PDF no lo trae: `RENT` y `RENT_FECHA` (rentabilidad a 3 y 5 años de cada producto),
`COSTES` (llamadas de capital de Cardumen) y `plan` en `datos.cartera.js` si cambian las aportaciones.

## Rentabilidad a 1 mes y del año (tabla de posiciones)
Sale de la hoja "Copia de 1 - Monetarios" (id `1BEau51M3rb5KIORD7ZK1xkPumevAPEy80cC_6qIiqAQ`, solo lectura). Guardar los rangos
`'1- Monetarios'!A1:AZ200` y `'1- Monetarios'!AZ1:DO200` en dos JSON y lanzar `python3 -I plan/herramientas/leer_fondos.py a.json b.json`
después de `leer_informe.py` (compara precios con el informe). Si se añade un producto a la hoja, poner su ISIN en el script. Subir `?v=` de `datos.fondos.js`.

La rentabilidad a 3 y 5 años (y con ella todas las proyecciones) sale también de esa hoja en los productos que están en ella; `RENT` en
`leer_informe.py` solo se usa para los demás. Decidido por el usuario el 30/12/2026.

## Panel, decisiones e informe mensual
- **Panel** (`plan/panel.js`): quitado de la web a petición de Daniel (1/1/2027). Sus ocho indicadores se siguen calculando para el informe mensual.
- **Decisiones** (`plan/datos.decisiones.js`): hipoteca, supuestos de 2027, opciones y objetivos del semáforo. Daniel los cambia en la web, pulsa
  «Copiar para Claude» y pega el texto en el chat: guardar el JSON en /tmp, `guardar_decisiones.py entrada.json`, subir `?v=`, commit y push.
  La `ruta` del año no se toca salvo en enero (`--ruta`) o si él lo pide.
- **Planes de aportación**: el real por producto está en `plan` de `datos.cartera.js` (Aportaciones, Panel e informe). El de la previsión de 2027 y Vivienda se escribe en la página 2027 (`sup.cart` y `sup.eme`), y cada simulador recuerda el suyo. Daniel los quiere separados (1/1/2027): no unificarlos.
- **Informe mensual** (`informe_mes.py salida.pdf`): una página A4, al final de cada actualización. Se manda por el chat; no se sube al repositorio.
- **Evolución mensual** (pestaña de Patrimonio): no hay que tocarla. Añade un mes por cada foto de `datos.aportes.js` y toma ingresos y gastos de `datos.mes27.js`. Para 2028 habrá que añadir el año en `evolucion()` (`S`).
Orden de cada mes: `actualizar_datos.py`, `leer_fondos.py`, `leer_informe.py`, comprobar la web, `informe_mes.py`, commit y push.

## Enlaces a Morningstar
Al pulsar un producto se abre su ficha. El identificador está en `MSID` (`patrimonio.js`) y sale de las hojas FONDOS, ETF UCITS y ETF USA del Drive (enlace de la columna Nombre).
Al añadir un producto nuevo a la cartera o a la hoja, poner ahí su identificador tras comprobar que el precio coincide con el del informe (misma clase).

## Optimizador de 2027

`plan/optimizador.js` (2027 › Resumen › Optimizador) no necesita mantenimiento: usa `datos.mes.js` (2026), los supuestos y, en cuanto hay meses
en `datos.mes27.js`, los gastos reales. Suelo de cada partida = su tercer mes más bajo de 2026. Si aparece una partida nueva que se pueda ajustar, añadirla a `AJ`.

## Dos previsiones de 2027

La página 2027 tiene un selector (`plan_prev27` en el navegador) que manda en toda la web:
- **Tu presupuesto** (por defecto): el de la hoja, pestaña «Input: Monthly Budget», columnas P a AA. Está en `plan/datos.pres27.js`; si Daniel lo cambia, leer `B21:AA740` y
  lanzar `guardar_presupuesto.py valores.json`. Cuando `datos.mes27.js` trae los 12 meses de presupuesto, se usa ese.
- **Según 2026**: los gastos reales de 2026 más la subida de precios, con los datos de partida del Optimizador. Daniel quiere conservar las dos (2/1/2027).
2027 se registra en la misma hoja «Finanzas mensuales»: para leer Cash Flow Summary, el filtro `B20` tiene que estar en 2027.
