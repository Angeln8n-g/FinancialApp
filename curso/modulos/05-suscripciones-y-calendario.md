---
id: "05"
order: 5
slug: "suscripciones-y-calendario"
title: "Suscripciones, gastos hormiga y calendario financiero"
subtitle: "Detecta fugas silenciosas en pagos recurrentes, calcula su impacto anualizado y sincroniza tus cobros con tus días de ingreso."
durationMinutes: 25
level: "Intermedio"
hogariqRoutes: ["/dashboard/commitments", "/dashboard/calendar"]
sourceIds: ["S6", "S10", "S15"]
---

# Suscripciones, gastos hormiga y calendario financiero

Muchas familias no pierden liquidez por una sola compra grande, sino por decenas de pequeños cobros automáticos y gastos cotidianos que pasan inadvertidos `[S15]`. Una suscripción olvidada de `12 unidades monetarias` al mes parece insignificante hoy, pero al sumarse con otras cuatro plataformas y pequeños gastos diarios puede absorber más de `1,000 unidades monetarias` al año `[S6]`, `[S15]`. En este módulo aprenderás a auditar tus fugas silenciosas y a dominar el calendario de cobros en **HogarIQ**.

---

## Objetivos de aprendizaje

- Identificar el impacto real mensual y anualizado de suscripciones recurrentes y gastos hormiga `[S6]`, `[S15]`.
- Aplicar una metodología práctica de auditoría para cancelar, pausar o consolidar servicios subutilizados `[S10]`, `[S15]`.
- Sincronizar tus fechas de cobro y recordatorios con tus ciclos de ingreso para evitar descubiertos o retrasos `[S6]`, `[S10]`.
- Gestionar suscripciones (`WEEKLY`, `MONTHLY`, `YEARLY`), cobro automático con protección de saldo y recordatorios en `/dashboard/commitments` y `/dashboard/calendar`.

---

## Lección 1: El costo oculto de las suscripciones y los gastos hormiga

Cuando un servicio se cobra automáticamente cada semana, mes o año, deja de activar la sensación consciente de pagar `[S15]`. Algo similar sucede con los **gastos hormiga**: pequeños desembolsos frecuentes (cafés diarios, entregas a domicilio, compras impulsivas, comisiones evitables) que individualmente no alarman, pero acumulados erosionan tu capacidad de ahorro `[S15]`.

Evaluar cualquier gasto recurrente requiere **anualizarlo** `[S6]`, `[S15]`:

| Gasto o suscripción | Monto por periodo | Frecuencia | Costo anualizado |
| :--- | :---: | :---: | :---: |
| Plataforma de entretenimiento | `12` | Mensual | `144 unidades monetarias` |
| Servicio de almacenamiento o app | `5` | Mensual | `60 unidades monetarias` |
| Gimnasio o club poco utilizado | `35` | Mensual | `420 unidades monetarias` |
| Gasto hormiga cotidiano | `4` | 5 veces/semana | `1,040 unidades monetarias` |

> **Regla práctica de auditoría:** Pregúntate cada trimestre por cada cargo recurrente: *"¿Lo utilicé al menos dos veces en el último mes y volvería a contratarlo hoy a este precio?"* Si la respuesta es no, cancélalo o pásalo a un plan compartido o rotativo `[S10]`, `[S15]`.

---

## Lección 2: Sincronización de cobros con tu calendario de ingresos

No basta con que tus ingresos mensuales superen a tus gastos mensuales; también importa **el orden temporal** en el que entran y salen del banco `[S6]`, `[S10]`.

Si tu nómina llega los días `15` y `30`, pero la mayoría de tus suscripciones, servicios y cuotas se cobran entre los días `1` y `5`, puedes sufrir tensión de liquidez durante la primera quincena aunque cierres el mes en positivo `[S6]`. Visualizar todos tus compromisos en un calendario mensual permite:

1. **Detectar semanas congestionadas** antes de que ocurran.
2. **Distribuir fechas de cobro** o reservar saldo suficiente antes de cada vencimiento.
3. **Evitar cargos por rechazo o sobregiro** gracias a alertas anticipadas `[S10]`.

---

## Lección 3: Automatización con salvaguardas

Automatizar pagos recurrentes ahorra tiempo y reduce olvidos, siempre que mantengas dos controles:

- **Vinculación con categoría presupuestaria**: toda suscripción debe reflejarse dentro de tu presupuesto mensual (por ejemplo, `Suscripciones` o `Servicios`) para no falsear tu margen disponible `[S6]`.
- **Protección ante saldo insuficiente**: si la cuenta asociada no tiene fondos suficientes en la fecha de cobro, el sistema debe advertirlo para que decidas si fondear la cuenta o pausar el servicio en lugar de quedar en saldo negativo inadvertido.

---

## Práctica guiada en HogarIQ

### Paso 1: Inventaria tus pagos recurrentes en `/dashboard/commitments`
1. Ingresa a **`/dashboard/commitments`** y ubica la sección de **Suscripciones**.
2. Observa los totales superiores que calcula HogarIQ automáticamente:
   - **Consumo Mensual** (`totalMonthlyConsumption`)
   - **Consumo Anualizado** (`totalAnnualConsumption`)
3. Haz clic en crear una nueva suscripción y registra tus cargos recurrentes reales (streaming, telefonía, gimnasio, almacenamiento, transporte recurrente):
   - **Nombre** y **Costo** (por ejemplo, `$15 (USD o equivalente en tu moneda local)`).
   - **Periodicidad**: elige entre **`WEEKLY`** (semanal), **`MONTHLY`** (mensual) o **`YEARLY`** (anual).
   - **Próxima fecha de cobro** (`nextBillingDate`).
   - **Cuenta** desde la que se cobra y **Categoría** correspondiente (por ejemplo, `Suscripciones` o `Servicios`).
   - **Deducción automática**: actívala si deseas que el programador horario de HogarIQ registre el movimiento cuando llegue la fecha. Si la cuenta no tiene saldo suficiente al momento del cobro automático, HogarIQ detiene la deducción y registra la alerta (`SUBSCRIPTION_FAILED_FUNDS`) para proteger tu saldo.

### Paso 2: Programa recordatorios vinculados o independientes
1. En la misma pantalla `/dashboard/commitments` (o desde el botón **`Nuevo Recordatorio`** en `/dashboard`), crea recordatorios para pagos próximos que no se debitan automáticamente (como facturas variables de electricidad, agua o mantenimiento).
2. También puedes crear un recordatorio directamente desde una suscripción o deuda existente para mantener su fecha visible en el panel **`Próximos Vencimientos y Pagos`**.

### Paso 3: Audita tu flujo en `/dashboard/calendar`
1. Abre **`/dashboard/calendar`** y revisa la vista mensual día por día.
2. Utiliza el filtro por cuenta si deseas analizar una tarjeta o cuenta bancaria específica.
3. Haz clic en cualquier día del calendario para inspeccionar los movimientos realizados y los recordatorios programados para esa fecha, o para registrar un movimiento pendiente directamente en ese día.
4. Verifica luego en `/dashboard` cómo las suscripciones y recordatorios pendientes se descuentan automáticamente dentro del desglose **`2. Compromisos Pendientes`** de **`Disponible Hoy`**.

---

## Errores frecuentes y cómo evitarlos

- **Evaluar las suscripciones por su cuota mensual y no por su costo anual**: Un cargo mensual pequeño multiplicado por 12 suele revelar oportunidades inmediatas de ahorro `[S15]`.
- **Olvidar suscripciones de cobro anual (`YEARLY`)**: Si no las registras en `/dashboard/commitments`, llegan por sorpresa y desequilibran el presupuesto del mes en que se cobran `[S6]`.
- **Dejar activas pruebas gratuitas que se vuelven de pago**: Crea un recordatorio en `/dashboard/calendar` o `/dashboard` dos días antes de que termine el periodo de prueba.
- **No vincular cada suscripción a su cuenta real de cobro**: Mantener la cuenta correcta asegura que las deducciones automáticas y el control de fondos reflejen tu banco real.

---

## Checklist de acción

- [ ] Revisar los últimos 60 días de movimientos bancarios para detectar todas las suscripciones activas (`WEEKLY`, `MONTHLY` y `YEARLY`).
- [ ] Registrar tus suscripciones activas en `/dashboard/commitments` vinculándolas a su cuenta y categoría real.
- [ ] Cancelar al menos un servicio subutilizado o reducir un gasto hormiga identificando su ahorro anualizado.
- [ ] Inspeccionar el mes actual en `/dashboard/calendar` para confirmar que no hay fechas de cobro sin cobertura de saldo.

---

## Autoevaluación

### Pregunta 1: Si tienes una suscripción de `15 unidades monetarias` al mes y un gasto hormiga de `3 unidades monetarias` cinco veces por semana, ¿cuál es su impacto aproximado en un año (52 semanas)?
- A) `180 unidades monetarias` al año.
- B) `360 unidades monetarias` al año.
- C) `960 unidades monetarias` al año (`180` de la suscripción + `780` del gasto hormiga).
- D) `1,500 unidades monetarias` al año.

**Respuesta correcta:** C
**Explicación:** Anualizar cargos pequeños (`15 x 12 = 180` y `3 x 5 x 52 = 780`) revela cómo los hábitos cotidianos y las suscripciones suman casi `1,000 unidades monetarias` al año `[S15]`.

### Pregunta 2: ¿Qué ocurre en HogarIQ si una suscripción con deducción automática intenta cobrarse cuando la cuenta vinculada no tiene fondos suficientes?
- A) Crea dinero ficticio para pagar el servicio.
- B) Protege la cuenta evitando el cobro automático y registrando un aviso de fondos insuficientes para que tomes acción.
- C) Elimina todas las demás suscripciones del hogar.
- D) Transfiere automáticamente fondos desde otra cuenta sin permiso.

**Respuesta correcta:** B
**Explicación:** HogarIQ aplica una salvaguarda de fondos insuficientes (`SUBSCRIPTION_FAILED_FUNDS`) en la deducción automática para evitar saldos erróneos sin notificación.

### Pregunta 3: ¿Qué ventaja principal ofrece revisar `/dashboard/calendar` junto con `/dashboard/commitments`?
- A) Permite anticipar semanas con alta concentración de cobros y asegurar liquidez antes de cada vencimiento.
- B) Cambia automáticamente las tasas de interés de los bancos.
- C) Oculta los gastos variables del mes.
- D) Sustituye la necesidad de registrar ingresos.

**Respuesta correcta:** A
**Explicación:** Alinear los vencimientos diarios en el calendario con los días de ingreso evita desfases temporales de efectivo dentro del mismo mes `[S6]`, `[S10]`.

---

## Fuentes consultadas

- **[S6]** Plan de Educación Financiera (CNMV y Banco de España) — *Finanzas para Todos: Cómo elaborar un presupuesto*: https://www.finanzasparatodos.es/como-elaborar-un-presupuesto
- **[S10]** FLEC / Gobierno de EE. UU. — *MyMoney Five — Spend*: https://www.mymoney.gov/spend
- **[S15]** CONDUSEF — *Educa tu Cartera: Consejos para tu bolsillo*: https://webappsos.condusef.gob.mx/EducaTuCartera/consejos.html

---

**Siguiente paso:** [Módulo 6: Gestión de deudas y estrategias de salida (Avalancha y Bola de Nieve)](./06-gestion-de-deudas.md) | [Volver al índice](../README.md)
