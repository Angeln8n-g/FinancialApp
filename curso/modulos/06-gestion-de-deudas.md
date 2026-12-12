---
id: "06"
order: 6
slug: "gestion-de-deudas"
title: "Gestión de deudas y estrategias de salida (Avalancha y Bola de Nieve)"
subtitle: "Comprende el costo real del interés, domina fechas de corte y pago, y ejecuta un plan ordenado de amortización en HogarIQ."
durationMinutes: 30
level: "Intermedio"
hogariqRoutes: ["/dashboard/commitments", "/dashboard"]
sourceIds: ["S7", "S9", "S10", "S11", "S12", "S14", "S16"]
---

# Gestión de deudas y estrategias de salida (Avalancha y Bola de Nieve)

El crédito bien utilizado puede facilitar proyectos importantes, pero cuando las cuotas se acumulan sin estrategia, los intereses reducen la capacidad de ahorro del hogar y generan estrés permanente `[S7]`, `[S12]`. En este módulo aprenderás a evaluar tu nivel de endeudamiento, entender la mecánica de las tarjetas de crédito y comparar objetivamente los métodos **Avalancha** y **Bola de Nieve** aplicándolos paso a paso en **HogarIQ**.

---

## Objetivos de aprendizaje

- Evaluar tu carga mensual de deuda frente a tus ingresos netos para prevenir sobreendeudamiento `[S7]`, `[S9]`.
- Diferenciar con claridad **fecha de corte**, **fecha límite de pago**, **pago mínimo** y **pago para no generar intereses** `[S14]`, `[S16]`.
- Comparar el **Método Avalancha** (`AVALANCHE`) y el **Método Bola de Nieve** (`SNOWBALL`) para elegir la estrategia más conveniente para tu hogar `[S7]`, `[S12]`.
- Registrar deudas, configurar alertas, seleccionar estrategias y abonar pagos vinculados en `/dashboard/commitments` y `/dashboard`.

---

## Lección 1: Capacidad de endeudamiento y el costo del pago mínimo

No toda deuda tiene el mismo impacto. Antes de asumir o reestructurar obligaciones, conviene vigilar la relación entre las cuotas mensuales de deuda y tus ingresos netos `[S7]`, `[S9]`, `[S10]`. Cuando las cuotas superan un margen prudente del ingreso mensual, cualquier imprevisto desestabiliza el presupuesto del hogar `[S7]`, `[S10]`.

El mayor riesgo en tarjetas de crédito y préstamos de consumo es limitarse al **pago mínimo**:

- El pago mínimo cubre principalmente intereses acumulados y una fracción muy pequeña del capital `[S16]`.
- Pagar solo el mínimo prolonga la deuda durante años y multiplica el costo total pagado por intereses compuestos `[S7]`, `[S16]`.
- En tarjetas de crédito, distinguir dos fechas evita costos innecesarios `[S16]`:
  1. **Día de corte (`cutoffDay`)**: cierra el estado de cuenta del periodo mensual; las compras posteriores pasan al ciclo siguiente.
  2. **Día límite de pago (`paymentDueDay`)**: fecha máxima para abonar el saldo del ciclo anterior sin cargos por mora ni intereses de financiamiento.

> **Principio clave:** Siempre que sea posible, paga el **total facturado al corte** de tus tarjetas antes de la fecha límite para usar el crédito como medio de pago sin pagar intereses `[S14]`, `[S16]`. Si ya arrastras saldo financiado, detén nuevos consumos en esa tarjeta mientras aplicas un plan de amortización `[S12]`.

---

## Lección 2: Método Avalancha vs. Método Bola de Nieve

Cuando tienes más de una deuda activa, pagar montos extra de forma desordenada diluye el avance. Existen dos estrategias probadas que funcionan bajo una misma regla base: **pagar al menos el mínimo en todas tus deudas y concentrar todo tu excedente mensual en una sola deuda objetivo** `[S7]`, `[S12]`. Al liquidar la primera, liberas su cuota y la sumas al pago de la siguiente.

| Criterio | Método Avalancha (`AVALANCHE`) | Método Bola de Nieve (`SNOWBALL`) |
| :--- | :--- | :--- |
| **Orden de prioridad** | De la deuda con **mayor tasa de interés anual** a la de menor tasa `[S7]`, `[S12]`. | De la deuda con **menor saldo pendiente** a la de mayor saldo `[S12]`. |
| **Ventaja principal** | **Ahorra la mayor cantidad de dinero en intereses** y suele acortar matemáticamente el tiempo total `[S7]`. | **Genera victorias rápidas** al eliminar cuentas pequeñas pronto, reforzando la motivación `[S12]`. |
| **Cuándo elegirlo** | Cuando tienes diferencias altas de tasas de interés (por ejemplo, tarjeta al `36%` frente a préstamo al `12%`). | Cuando tienes varias deudas pequeñas dispersas y necesitas impulso emocional para mantener la disciplina `[S12]`. |

### Ejemplo comparativo

Imagina dos deudas con capacidad extra total de `100 unidades monetarias` al mes por encima de los mínimos:
- **Deuda A**: saldo de `400 unidades monetarias` al `14%` anual.
- **Deuda B**: saldo de `1,200 unidades monetarias` al `32%` anual.

Con **Avalancha**, atacas primero la **Deuda B** (`32%`) para frenar el interés más costoso. Con **Bola de Nieve**, liquidas primero la **Deuda A** (`400`) en pocos meses para liberar flujo y moral antes de concentrar todo en la **Deuda B**. Ambas estrategias superan ampliamente pagar mínimos sin plan `[S12]`.

---

## Lección 3: Negociación y prevención de recaídas

Si tus cuotas actuales superan tu capacidad real de pago, busca acuerdos formales con la entidad acreedora antes de caer en mora `[S7]`, `[S12]`: consolidar tasas altas en una cuota fija menor o reestructurar plazos solo funciona si **no vuelves a usar las líneas de crédito liberadas** `[S12]`.

Además, construir paralelamente al menos una reserva semilla de emergencia (Módulo 4) evita que un imprevisto te obligue a endeudarte otra vez en pleno plan de salida `[S11]`, `[S12]`.

---

## Práctica guiada en HogarIQ

### Paso 1: Revisa o registra tus deudas en `/dashboard/commitments`
1. Ingresa a **`/dashboard/commitments`** y revisa la sección de **Deudas**.
2. Si ya registraste tarjetas de crédito desde `/dashboard` usando `Tarjeta de Crédito (Vinculada como Deuda)`, aparecerán aquí automáticamente vinculadas.
3. Para préstamos personales, financiamiento vehicular u otras obligaciones propias (`OWED_BY_ME`), haz clic en añadir nueva deuda e ingresa:
   - **Nombre / Acreedor** (por ejemplo, `Préstamo Personal Banco` o `Tarjeta Principal`).
   - **Monto total original**, **saldo pendiente actual** y **tasa de interés anual (%)**.
   - **Día de corte mensual** (`cutoffDay`, del `1` al `31`), **día límite de pago** (`paymentDueDay`, del `1` al `31`) y **pago mínimo regular**.
   - **Estrategia de Mitigación / Amortización**: elige **`Avalancha (Mayor Interés)`** (`AVALANCHE`), **`Bola de Nieve (Menor Saldo)`** (`SNOWBALL`) o **`Personalizado`** (`CUSTOM`).
   - **Fecha Meta para Saldar** y **Pago Mensual Proyectado**: al indicar una fecha objetivo, HogarIQ sugiere automáticamente el abono mensual necesario.
   - **Alertas Automáticas**: define cuántos días antes deseas recibir recordatorio (por defecto `3` días) para sincronizarlo con tus recordatorios del hogar.

> **Nota de alcance actual:** En la versión actual de HogarIQ, el módulo de deudas gestiona obligaciones propias (`OWED_BY_ME`). El seguimiento de préstamos por cobrar a terceros (`OWED_TO_ME`) se encuentra `[Planificado / En desarrollo]`.

### Paso 2: Registra abonos reales con `PayDebtModal`
1. Cuando realices un pago o abono a una deuda o tarjeta vinculada, haz clic en **Abonar / Pagar** sobre la deuda en `/dashboard/commitments` (o desde la tarjeta en `/dashboard`).
2. En `PayDebtModal`, revisa la casilla **`Descontar este abono de una cuenta bancaria o efectivo`** (activa por defecto) y selecciona la cuenta de origen y el monto (por ejemplo, `$150 (USD o equivalente en tu moneda local)`).
3. Comprende cómo impacta en tus saldos y reportes para evitar duplicaciones:
   - Cuando la casilla **`Descontar este abono de una cuenta bancaria o efectivo`** permanece marcada, HogarIQ descuenta el importe de la cuenta origen generando una transacción de tipo **`EXPENSE`** (`Abono Deuda: ...`), y simultáneamente reduce el saldo pendiente de la deuda y actualiza el saldo de la tarjeta de crédito vinculada.
   - **Cómo evitar el doble conteo en tarjetas de crédito:** Si durante el mes **ya registraste como gastos individuales** las compras pagadas con esa tarjeta, mantener marcada la deducción en `PayDebtModal` creará un segundo `EXPENSE` al pagarla. En ese escenario, desmarca **`Descontar este abono de una cuenta bancaria o efectivo`** al registrar el abono de la deuda y utiliza **`Transferir`** en `/dashboard` desde tu cuenta bancaria hacia la cuenta de la tarjeta (o bien controla los consumos de la tarjeta directamente mediante su saldo adeudado sin duplicar gastos individuales).

---

## Errores frecuentes y cómo evitarlos

- **Duplicar gastos al pagar una tarjeta cuyos consumos individuales ya fueron registrados**: Recuerda que `PayDebtModal` con la opción **`Descontar este abono de una cuenta bancaria o efectivo`** activa crea una transacción `EXPENSE` en la cuenta origen. Si ya registraste cada compra de la tarjeta como gasto del mes, desmarca esa opción y usa **`Transferir`** desde tu banco hacia la tarjeta para mover el dinero sin inflar el consumo mensual.
- **Olvidar la diferencia entre fecha de corte y fecha límite de pago**: Pagar el día de corte pensando que es el límite, o dejar pasar el límite por no activar recordatorios, genera intereses evitables `[S16]`.
- **Elegir `Avalancha` pero abandonarlo por impaciencia**: Si necesitas ver cuentas cerradas pronto para mantener el impulso, `Bola de Nieve` es preferible a un plan óptimo en papel que se abandona a los dos meses `[S12]`.
- **Volver a endeudar la tarjeta apenas baja el saldo**: Un plan de salida requiere congelar compras financiadas hasta recuperar equilibrio `[S7]`, `[S12]`.

---

## Checklist de acción

- [ ] Listar todas las deudas y tarjetas activas en `/dashboard/commitments` con su saldo pendiente y tasa de interés anual real.
- [ ] Configurar `cutoffDay`, `paymentDueDay`, pago mínimo y alertas automáticas en cada obligación.
- [ ] Seleccionar tu estrategia principal (`Avalancha` o `Bola de Nieve`) y fijar una fecha meta realista para tu deuda prioritaria.
- [ ] Registrar el próximo pago o abono mediante el modal de abono (`PayDebtModal`) verificando que actualice tanto la cuenta origen como la deuda.

---

## Autoevaluación

### Pregunta 1: ¿Cuál es la diferencia esencial entre el Método Avalancha y el Método Bola de Nieve?
- A) El Método Avalancha prioriza pagar primero la deuda con mayor tasa de interés anual para ahorrar más en intereses; el Método Bola de Nieve prioriza el menor saldo pendiente para lograr victorias rápidas.
- B) El Método Avalancha consiste en dejar de pagar las deudas pequeñas.
- C) El Método Bola de Nieve solo aplica a compras en efectivo.
- D) Ambos ordenan las deudas alfabéticamente por nombre del banco.

**Respuesta correcta:** A
**Explicación:** La estrategia `AVALANCHE` optimiza el ahorro financiero atacando la tasa más alta, mientras que `SNOWBALL` prioriza el saldo más bajo para consolidar motivación `[S7]`, `[S12]`.

### Pregunta 2: ¿Por qué conviene registrar tus tarjetas de crédito vinculadas con su `Día de Corte` y `Día Límite de Pago` en HogarIQ?
- A) Para que el banco perdone automáticamente las compras del mes.
- B) Para vigilar el cierre de facturación y pagar antes de la fecha límite evitando intereses y cargos por mora.
- C) Para convertir la deuda en un ingreso mensual.
- D) Para eliminar el límite de crédito de la tarjeta.

**Respuesta correcta:** B
**Explicación:** Conocer ambas fechas y activar alertas preventivas en `/dashboard/commitments` evita retrasos, recargos y acumulación de intereses `[S14]`, `[S16]`.

### Pregunta 3: ¿Qué ocurre si pagas únicamente el pago mínimo de una tarjeta de crédito mes tras mes mientras sigues acumulando saldo?
- A) Liquidarás la deuda en dos meses sin intereses.
- B) La mayor parte del pago se destina a intereses, alargando la deuda y elevando drásticamente el costo total pagado.
- C) La tasa de interés baja automáticamente a `0%`.
- D) El banco convierte la tarjeta en una cuenta de ahorros.

**Respuesta correcta:** B
**Explicación:** El pago mínimo amortiza una porción mínima del capital y mantiene vigente el interés compuesto sobre el saldo restante `[S7]`, `[S16]`.

---

## Fuentes consultadas

- **[S7]** Plan de Educación Financiera (CNMV y Banco de España) — *Finanzas para Todos: Cómo gestionar mis deudas*: https://www.finanzasparatodos.es/c-mo-gestionar-mis-deudas
- **[S9]** Banco de España — *Portal del Cliente Bancario — Educación Financiera*: https://clientebancario.bde.es/pcb/es/
- **[S10]** FLEC / Gobierno de EE. UU. — *MyMoney Five — Borrow*: https://www.mymoney.gov/borrow
- **[S11]** Consumer Financial Protection Bureau (CFPB) — *An Essential Guide to Building an Emergency Fund*: https://www.consumerfinance.gov/an-essential-guide-to-building-an-emergency-fund/
- **[S12]** Consumer Financial Protection Bureau (CFPB) — *Toma el control de tus deudas / Cómo reducir deudas*: https://www.consumerfinance.gov/archive/blog/how-reduce-your-debt/
- **[S14]** Federal Deposit Insurance Corporation — *Money Smart for Adults*: https://www.fdic.gov/resources/consumers/money-smart/teach-money-smart/money-smart-for-adults.html
- **[S16]** CMF Educa — *¿Cómo funciona una Tarjeta de Crédito?*: https://www.cmfeduca.cl/educa/621/w3-article-27792.html

---

**Siguiente paso:** [Módulo 7: Finanzas en pareja, familia y educación financiera infantil](./07-finanzas-familiares-y-educacion-infantil.md) | [Volver al índice](../README.md)
