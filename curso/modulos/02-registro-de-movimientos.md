---
id: "02"
order: 2
slug: "registro-de-movimientos"
title: "Registro inteligente de movimientos y control del flujo diario"
subtitle: "Captura ingresos, gastos y transferencias sin fricción, evita el doble conteo y mantén trazabilidad auditada."
durationMinutes: 25
level: "Inicial"
hogariqRoutes: ["/dashboard", "/dashboard/calendar"]
sourceIds: ["S2", "S6", "S10", "S15"]
---

# Registro inteligente de movimientos y control del flujo diario

Un diagnóstico inicial pierde vigencia en pocos días si no se actualiza con los movimientos cotidianos. Sin embargo, muchas personas abandonan el hábito de anotar gastos porque les resulta lento o confuso `[S2]`, `[S15]`. En este módulo aprenderás a distinguir correctamente ingresos, gastos y transferencias entre cuentas propias, y a dominar los cinco métodos de registro rápido que ofrece **HogarIQ**.

---

## Objetivos de aprendizaje

- Comprender por qué el registro oportuno reduce fugas de dinero y mejora las decisiones cotidianas `[S2]`, `[S15]`.
- Diferenciar con exactitud un **ingreso**, un **gasto** y una **transferencia entre cuentas propias** para no distorsionar tus totales mensuales `[S6]`, `[S10]`.
- Utilizar las herramientas reales de captura de HogarIQ: entrada manual, atajos de teclado, barra **Express (Lenguaje Natural)**, escaneo OCR de recibos, importación CSV y cola sin conexión.
- Corregir o anular errores mediante edición y anulación auditada sin destruir el historial del hogar.

---

## Lección 1: El poder del registro diario y la fricción mínima

La investigación internacional sobre hábitos financieros demuestra que las personas que monitorean activamente sus flujos de efectivo toman mejores decisiones de consumo y mantienen mayor control sobre su liquidez `[S2]`, `[S10]`. La clave no es anotar con formatos complejos, sino **reducir la fricción al momento de registrar** `[S15]`.

Cuando dejas pasar varios días sin registrar compras pequeñas en efectivo o con tarjeta, ocurren dos problemas frecuentes:

1. **Olvido selectivo**: recuerdas las compras grandes, pero omites múltiples desembolsos menores que terminan desequilibrando el mes `[S15]`.
2. **Sensación de descontrol**: al revisar el saldo bancario semanas después, el dinero disponible no coincide con lo que esperabas tener `[S6]`.

Establecer una rutina de **30 segundos al día** —o apoyarse en lectura de recibos e importación de extractos— convierte el control financiero en un hábito sostenible `[S6]`, `[S15]`.

---

## Lección 2: Ingreso, gasto y transferencia entre cuentas propias

Para que tus reportes mensuales reflejen la realidad de tu hogar, cada movimiento debe clasificarse según su efecto real en el patrimonio líquido `[S6]`, `[S10]`:

| Tipo de movimiento | Qué ocurre con el dinero del hogar | Ejemplo cotidiano |
| :--- | :--- | :--- |
| **Ingreso (`INCOME`)** | Entra dinero nuevo desde fuera del hogar. | Depósito de salario, cobro de un servicio independiente o reembolso externo. |
| **Gasto (`EXPENSE`)** | Sale dinero del hogar a cambio de un bien o servicio. | Supermercado, transporte público, factura de electricidad o compra en farmacia. |
| **Transferencia (`TRANSFER`)** | El dinero cambia de ubicación entre dos cuentas del mismo hogar. | Mover `150 unidades monetarias` de tu cuenta de nómina a tu cuenta de ahorros o retirar efectivo de un cajero hacia tu billetera. |

> **Regla de oro contra el doble conteo:** Si mueves `$200 (USD o equivalente en tu moneda local)` desde tu cuenta bancaria a tu cuenta de ahorros y lo registras como un *gasto*, tus reportes mostrarán que gastaste más de la cuenta. Y si al pagar una tarjeta de crédito desde tu cuenta bancaria lo registras como gasto por segunda vez (después de haber registrado ya las compras hechas con la tarjeta), estarás duplicando tus egresos. Usa siempre **`Transferir`** entre cuentas propias o el botón de abono de deuda correspondiente.

---

## Lección 3: Conciliación periódica y corrección auditada

Incluso con gran disciplina, es normal cometer un error de captura, olvidar un recibo o necesitar corregir un monto `[S6]`. En finanzas familiares, la transparencia es tan importante como la exactitud:

- **Conciliación semanal**: dedica 10 minutos cada fin de semana a comparar el saldo de tus cuentas en tu app bancaria y billetera frente al saldo mostrado en HogarIQ.
- **Trazabilidad en lugar de borrado silencioso**: en un hogar compartido, eliminar movimientos sin explicación genera dudas. Por eso HogarIQ registra un historial auditable cuando editas un movimiento (exigiendo un motivo de edición) o lo anulas lógicamente (exigiendo un motivo de anulación y revirtiendo automáticamente el saldo de la cuenta afectada).

---

## Práctica guiada en HogarIQ

Abre `/dashboard` en HogarIQ y prueba las distintas vías disponibles para registrar movimientos según cada situación cotidiana:

### 1. Registro tradicional y atajos de teclado
En el panel superior **Control Financiero Familiar** de `/dashboard` tienes tres botones directos que también responden a atajos de teclado (cuando no estás escribiendo en un campo):
- **`Gasto`** (tecla `G`): registra compras o pagos salientes indicando monto, cuenta, categoría y descripción.
- **`Ingreso`** (tecla `I`): registra entradas nuevas de dinero en la cuenta receptora.
- **`Transferir`** (tecla `T`): mueve saldo entre dos cuentas propias (por ejemplo, de `Nómina Principal` a `Cuenta de Ahorros`) sin alterar los totales de ingresos ni gastos del mes.

### 2. Barra de Entrada Rápida: modo `Express (Lenguaje Natural)` y `Manual`
Justo debajo del panel principal verás la barra de **Entrada Rápida**:
- En la pestaña **`Express (Lenguaje Natural)`**, escribe una frase natural con concepto, monto y pista de cuenta, por ejemplo:
  - `Almuerzo 14.50 tarjeta`
  - `Supermercado 65 efectivo`
  - `Cena 40 tarjeta 50/50` *(para marcar un gasto compartido con tu pareja)*
- Mientras escribes, HogarIQ evalúa la frase mediante su motor heurístico de reglas y muestra los chips de **`Detectado:`** (monto, descripción, categoría sugerida, cuenta y, si aplica, etiqueta `50/50 Pareja`). Presiona `Enter` o haz clic en **`Registrar`**.
- Si prefieres seleccionar campos directamente sin escribir frases, cambia a la pestaña **`Manual`** en la misma barra.

### 3. Escaneo local de recibos (`Escanear Ticket`)
1. Haz clic en **`Escanear Ticket`** en el panel superior de `/dashboard`.
2. En el modal actual, puedes seleccionar uno de los **3 recibos de muestra** para probar el analizador de texto o cargar una imagen de comprobante: al subir un archivo en la interfaz web se abre una **vista previa editable prellenada** procesada por `/api/ocr/parse` (mientras que la extracción óptica directa desde imagen mediante `POST /api/ocr/parse-image` con `tesseract.js` está implementada a nivel de API en el backend).
3. Verifica y ajusta comercio, fecha, impuestos, total, cuenta y categoría antes de confirmar el registro.

### 4. Importación masiva de extractos (`Importar Extracto`)
1. Haz clic en **`Importar Extracto`** en `/dashboard`.
2. Carga un archivo CSV de tu banco o pega filas de movimientos.
3. Revisa la auto-categorización previa en pantalla y confirma para importar varios movimientos en lote sin capturarlos uno por uno.

### 5. Registro sin conexión y revisión en `/dashboard/calendar`
- Si registras un movimiento desde el formulario principal de `/dashboard` mientras pierdes conexión a internet, HogarIQ lo guarda automáticamente en la **cola local sin conexión** de tu navegador y lo sincroniza en cuanto recuperas red.
- En `/dashboard/calendar` puedes visualizar tus movimientos día por día y hacer clic en cualquier fecha para añadir un ingreso o gasto directamente en ese día.
- Si te equivocas en un registro en `/dashboard`, utiliza el icono de **editar** (indicando el motivo del cambio) o **anular** (indicando la razón de anulación para revertir el saldo manteniendo la auditoría).

---

## Errores frecuentes y cómo evitarlos

- **Registrar un retiro de cajero automático como gasto**: Sacar dinero del banco hacia tu billetera es una **Transferencia** de `Cuenta Bancaria` a `Efectivo / Caja`. El gasto ocurrirá cuando pagues algo con ese efectivo `[S6]`.
- **No revisar la categoría sugerida tras escanear un recibo o importar un CSV**: La auto-categorización acelera el trabajo, pero verificarla en 5 segundos evita que compras de farmacia o transporte queden agrupadas en `Comida`.
- **Borrar o compensar un error creando movimientos falsos en sentido contrario**: Utiliza la función de edición o anulación auditada de HogarIQ para que el saldo y el historial del hogar sigan siendo claros y verificables.
- **Esperar a fin de mes para registrar decenas de recibos**: Cuanto más tiempo pasa, más recibos se pierden y menor es la utilidad de tu indicador diario `[S15]`.

---

## Checklist de acción

- [ ] Registrar al menos un gasto y una transferencia entre cuentas propias en `/dashboard` comprobando que la transferencia no infla tus gastos del mes.
- [ ] Probar la barra `Express (Lenguaje Natural)` escribiendo un gasto cotidiano y verificando los chips de detección antes de confirmar.
- [ ] Probar la herramienta `Escanear Ticket` o `Importar Extracto` para agilizar la captura de comprobantes.
- [ ] Revisar un movimiento en la lista de `Últimos Movimientos` y comprobar cómo funciona la edición con motivo o el calendario en `/dashboard/calendar`.

---

## Autoevaluación

### Pregunta 1: Retiras `$100 (USD o equivalente en tu moneda local)` de tu cuenta bancaria en un cajero para llevar dinero en tu billetera. ¿Cómo debes registrarlo en HogarIQ?
- A) Como un gasto en la categoría `Servicios` porque salió del banco.
- B) Como un ingreso en `Efectivo / Caja`.
- C) Como una `Transferencia` desde tu cuenta bancaria hacia tu cuenta de `Efectivo / Caja`.
- D) No debe registrarse hasta fin de año.

**Respuesta correcta:** C
**Explicación:** El dinero sigue perteneciendo al hogar y solo cambió de ubicación física. Registrarlo como transferencia actualiza ambos saldos sin distorsionar tus gastos mensuales `[S6]`.

### Pregunta 2: ¿Por qué HogarIQ exige indicar un motivo al editar o anular una transacción en lugar de borrarla sin rastro?
- A) Para impedir que los usuarios corrijan errores de captura.
- B) Para mantener transparencia y trazabilidad contable dentro del hogar mientras se revierte o ajusta el saldo correctamente.
- C) Porque solo se pueden editar movimientos una vez al año.
- D) Para enviar automáticamente el motivo a entidades externas.

**Respuesta correcta:** B
**Explicación:** La auditoría interna con motivo de edición o anulación protege la confianza en hogares compartidos y asegura que cada cambio en el saldo quede explicado.

### Pregunta 3: ¿Qué ventaja ofrece la barra `Express (Lenguaje Natural)` en `/dashboard`?
- A) Permite escribir una frase cotidiana con monto y medio de pago para detectar automáticamente cuenta, categoría y si es un gasto compartido `50/50`.
- B) Genera dinero extra automáticamente en la cuenta de ahorros.
- C) Elimina la necesidad de tener cuentas registradas en HogarIQ.
- D) Funciona únicamente para transacciones en efectivo.

**Respuesta correcta:** A
**Explicación:** La barra de Entrada Rápida reduce la fricción del registro diario `[S15]` al interpretar texto natural con reglas deterministas y mostrar una vista previa editable en chips antes de guardar.

---

## Fuentes consultadas

- **[S2]** OCDE / INFE — *OECD/INFE 2023 International Survey of Adult Financial Literacy*: https://www.oecd.org/en/publications/oecd-infe-2023-international-survey-of-adult-financial-literacy_8ce94e2c-en.html
- **[S6]** Plan de Educación Financiera (CNMV y Banco de España) — *Finanzas para Todos: Cómo elaborar un presupuesto*: https://www.finanzasparatodos.es/como-elaborar-un-presupuesto
- **[S10]** FLEC / Gobierno de EE. UU. — *MyMoney Five — Spend*: https://www.mymoney.gov/spend
- **[S15]** CONDUSEF — *Educa tu Cartera: Consejos para tu bolsillo*: https://webappsos.condusef.gob.mx/EducaTuCartera/consejos.html

---

**Siguiente paso:** [Módulo 3: Presupuestos realistas y "Disponible Hoy"](./03-presupuestos-y-disponible-hoy.md) | [Volver al índice](../README.md)
