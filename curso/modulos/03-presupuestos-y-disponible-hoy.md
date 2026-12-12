---
id: "03"
order: 3
slug: "presupuestos-y-disponible-hoy"
title: "Presupuestos realistas y \"Disponible Hoy\""
subtitle: "Diseña límites mensuales sostenibles por categoría y decide cada compra diaria con tu margen real libre de culpa."
durationMinutes: 30
level: "Intermedio"
hogariqRoutes: ["/dashboard", "/dashboard/budgets"]
sourceIds: ["S2", "S6", "S10", "S14", "S15", "S16"]
---

# Presupuestos realistas y "Disponible Hoy"

Tener dinero en la cuenta bancaria a mitad de mes no significa que todo ese saldo pueda gastarse libremente. Si olvidas el alquiler, los servicios, las suscripciones o las cuotas que vencerán antes de tu próximo ingreso, puedes caer en una falsa sensación de holgura `[S6]`, `[S14]`. En este módulo aprenderás a construir un presupuesto realista y a tomar decisiones diarias con el indicador **"Disponible Hoy"** de **HogarIQ**.

---

## Objetivos de aprendizaje

- Clasificar los egresos del hogar en gastos fijos obligatorios, variables necesarios y discrecionales `[S6]`, `[S15]`.
- Aplicar la regla orientativa `50/30/20` como referencia flexible adaptada al costo de vida de tu familia `[S6]`, `[S10]`.
- Interpretar correctamente el cálculo de **"Disponible Hoy"** (y su desglose **"Disponible Libre de Culpa"**) junto con sus estados `Saludable`, `Ajustado` y `Atención`.
- Configurar y ajustar presupuestos mensuales por categoría en `/dashboard/budgets` contemplando suscripciones comprometidas.

---

## Lección 1: Anatomía de un presupuesto familiar realista

Un presupuesto no es una camisa de fuerza para prohibirte disfrutar; es un plan anticipado para asignar cada unidad de ingreso a lo que más valor tiene para tu hogar antes de que el mes transcurra `[S6]`, `[S10]`. Para que funcione, conviene dividir tus salidas en tres bloques `[S6]`, `[S15]`:

1. **Gastos fijos obligatorios**: compromisos indispensables que se repiten con montos previsibles (vivienda, servicios básicos, alimentación esencial, transporte necesario y cuotas mínimas de deuda).
2. **Gastos variables necesarios**: desembolsos necesarios cuyo monto fluctúa según el consumo o imprevistos menores (reposición del hogar, salud cotidiana, combustible).
3. **Gastos discrecionales**: salidas opcionales ligadas al estilo de vida y ocio (salidas a comer, entretenimiento, compras no urgentes).

> **Regla orientativa 50 / 30 / 20:** Como punto de partida general, muchos programas de educación financiera sugieren destinar alrededor de **50%** de tus ingresos netos a necesidades esenciales, **30%** a gastos discrecionales o estilo de vida y **20%** a ahorro y amortización acelerada de deudas `[S6]`, `[S10]`. Si el costo de vivienda en tu ciudad eleva las necesidades al `60%` o `65%`, ajusta los porcentajes a tu realidad sin renunciar a apartar un porcentaje fijo para ahorro `[S15]`.

---

## Lección 2: Por qué el saldo bancario engaña y cómo se calcula el margen diario

Imagina que hoy es día 10 del mes y tu cuenta muestra `900 unidades monetarias`. A simple vista parece un monto cómodo. Pero si entre el día 12 y el día 28 vencen `420 unidades monetarias` de vivienda, `90` de servicios, `40` de suscripciones y `150` de una cuota de tarjeta, el dinero verdaderamente disponible para los `20 días` restantes es `200 unidades monetarias` —es decir, **`10 unidades monetarias` por día** `[S14]`, `[S16]`.

Ese cálculo resuelve la pregunta financiera más importante de cada jornada: *"¿Puedo hacer esta compra hoy sin comprometer mis pagos del resto del mes?"* `[S2]`, `[S10]`.

La fórmula práctica es directa:

```text
Disponible Libre de Culpa = Saldo Líquido Operativo - Compromisos Pendientes del Mes
Disponible Hoy = Disponible Libre de Culpa / Días Restantes del Mes
```

Cuando incorporas este criterio antes de comprar, evitas financiar gastos cotidianos con tarjeta de crédito al final de la quincena `[S16]`.

---

## Lección 3: Seguimiento dinámico por categorías y ritmo de consumo

Establecer un presupuesto a inicio de mes sirve de poco si no vigilas su ritmo de avance a mitad de camino `[S6]`, `[S15]`. Si llevas `10 días` de un mes de `30 días` (`33%` del tiempo), pero ya consumiste el `70%` del presupuesto de `Comida`, tienes una señal temprana para moderar compras o compensar partidas antes de cerrar en déficit `[S15]`.

También es vital considerar los **pagos recurrentes comprometidos** dentro de cada categoría: si asignaste `100 unidades monetarias` a `Suscripciones` y ya tienes `60 unidades monetarias` comprometidas en servicios activos que aún no se cobran este mes, tu margen real restante para nuevas suscripciones es `40`, no `100`.

---

## Práctica guiada en HogarIQ

### Paso 1: Lee tu indicador **"Disponible Hoy"** en `/dashboard`
1. En la fila principal de tarjetas KPI de `/dashboard`, observa la primera tarjeta: **`Disponible Hoy`**.
2. Revisa la cifra diaria (`$/día`), el resumen inferior **`Mes libre`** y la etiqueta de estado actual:
   - **`Saludable`**: cuentas con margen diario holgado tras cubrir compromisos.
   - **`Ajustado`**: tus compromisos absorben gran parte de la liquidez; conviene cuidar gastos variables.
   - **`Atención`**: tus compromisos pendientes igualan o superan el margen cómodo; prioriza solo gastos esenciales.
3. Haz clic en **`Detalle`** (o en el icono superior derecho de esa tarjeta) para desplegar el desglose transparente de cálculo:
   - **`1. Saldo Líquido Operativo`** (cuentas bancarias y efectivo)
   - **`2. Compromisos Pendientes`** (desglosado en Suscripciones, Deudas próximas y Recordatorios pendientes)
   - **`3. Disponible Libre de Culpa`** dividido entre los días restantes del ciclo mensual.

### Paso 2: Crea presupuestos mensuales por categoría en `/dashboard/budgets`
1. Navega a **`/dashboard/budgets`** desde la barra de navegación.
2. En la parte superior verás el bloque **`Salud Presupuestaria del Hogar`** con los días restantes del mes, el monto total presupuestado, lo gastado y el margen diario global.
3. Haz clic en el botón para crear un nuevo presupuesto mensual, selecciona una de las categorías disponibles de tu hogar (por ejemplo, `Comida`, `Transporte`, `Servicios` o `Suscripciones`) y define el límite mensual en unidades monetarias (por ejemplo, `$400 (USD o equivalente en tu moneda local)` para `Comida`).
4. Observa cómo HogarIQ calcula automáticamente:
   - El **gasto real del mes** acumulado en esa categoría.
   - El **porcentaje consumido** sin tope artificial (si excedes `100%`, verás la alerta de sobrepresupuesto).
   - El **margen diario restante** para no pasarte del límite antes de fin de mes.
   - El **impacto de suscripciones comprometidas** vinculadas a esa categoría.

> **Nota sobre categorías y periodos:** Actualmente HogarIQ inicializa cinco categorías base al crear el hogar (`Comida`, `Transporte`, `Servicios`, `Suscripciones`, `Ahorros`, más `Nómina` cuando aplica) y calcula los presupuestos sobre el ciclo mensual en curso. La creación o edición de categorías personalizadas y de presupuestos semanales o anuales desde la interfaz se encuentra `[Planificado / En desarrollo]`.

### Paso 3: Simula un ajuste inmediato
Si algún presupuesto supera el `80%` antes del día 20 del mes, edita el límite solo si reflejaba un subcálculo real (por ejemplo, subestimaste el gasto de alimentación familiar); si el límite era correcto, reduce el ritmo de gasto en esa categoría apoyándote en el margen diario mostrado en `/dashboard/budgets`.

---

## Errores frecuentes y cómo evitarlos

- **Confundir `Disponible Hoy` con el saldo total de la cuenta**: El saldo total ignora pagos pendientes; `Disponible Hoy` ya los descontó para proteger tus compromisos del mes.
- **Crear presupuestos irreales ("cero ocio")**: Un presupuesto demasiado estricto genera frustración y abandono en pocas semanas. Incluye una partida moderada para gastos discrecionales `[S6]`, `[S15]`.
- **Subir el límite presupuestario cada vez que te pasas sin compensar en otra categoría**: Si aumentas `Comida` en `50 unidades monetarias`, decide de qué otra partida variable saldrá ese ajuste para no romper tu equilibrio global.
- **Olvidar que el saldo líquido excluye líneas de crédito**: El crédito de una tarjeta no aumenta tu `Saldo Líquido Operativo` `[S14]`, `[S16]`.

---

## Checklist de acción

- [ ] Abrir `/dashboard` y expandir el botón `Detalle` de la tarjeta `Disponible Hoy` para revisar los tres componentes de `Disponible Libre de Culpa`.
- [ ] Verificar el estado actual (`Saludable`, `Ajustado` o `Atención`) y anotar el margen diario disponible hasta fin de mes.
- [ ] Entrar a `/dashboard/budgets` y crear presupuestos mensuales para tus categorías principales (`Comida`, `Transporte`, `Servicios` y `Suscripciones`).
- [ ] Revisar a mitad de mes el porcentaje ejecutado frente a los días transcurridos y ajustar el ritmo de gastos variables si alguna partida supera el ritmo esperado.

---

## Autoevaluación

### Pregunta 1: ¿Qué resta HogarIQ a tu `Saldo Líquido Operativo` para obtener el `Disponible Libre de Culpa`?
- A) Únicamente el total de ahorros acumulados en metas.
- B) Los compromisos pendientes del mes (suscripciones, deudas próximas y recordatorios pendientes).
- C) El límite máximo de todas tus tarjetas de crédito.
- D) El promedio de gastos del año anterior.

**Respuesta correcta:** B
**Explicación:** En `/dashboard`, `Disponible Hoy` parte del `Saldo Líquido Operativo`, descuenta los compromisos pendientes del ciclo mensual y divide el `Disponible Libre de Culpa` entre los días restantes del mes.

### Pregunta 2: Si estás a día 10 de un mes de 30 días y ya consumiste el 75% de tu presupuesto de `Comida`, ¿qué indica esta señal?
- A) Que el presupuesto está funcionando exactamente al ritmo esperado.
- B) Que estás gastando más rápido que el avance del mes y debes moderar el ritmo diario o reequilibrar tu presupuesto para evitar déficit.
- C) Que debes dejar de registrar compras en esa categoría hasta el próximo mes.
- D) Que el saldo restante se duplicará automáticamente el día 15.

**Respuesta correcta:** B
**Explicación:** Comparar el porcentaje gastado contra los días transcurridos permite detectar desviaciones a tiempo y corregirlas antes de que afecten obligaciones fijas `[S6]`, `[S15]`.

### Pregunta 3: ¿Cómo conviene aplicar la regla `50/30/20` en un hogar con costos fijos más elevados?
- A) Abandonar todo presupuesto porque la regla no encaja al 100%.
- B) Cubrir las necesidades con crédito hasta que bajen al 50%.
- C) Usarla como referencia flexible, adaptando los porcentajes a los costos esenciales reales mientras se protege un porcentaje constante de ahorro.
- D) Eliminar la categoría de ahorro de forma permanente.

**Respuesta correcta:** C
**Explicación:** Las proporciones de la regla `50/30/20` son orientativas `[S6]`, `[S10]`; cada hogar debe ajustarlas a su nivel de ingresos y costo de vida manteniendo el hábito del ahorro.

---

## Fuentes consultadas

- **[S2]** OCDE / INFE — *OECD/INFE 2023 International Survey of Adult Financial Literacy*: https://www.oecd.org/en/publications/oecd-infe-2023-international-survey-of-adult-financial-literacy_8ce94e2c-en.html
- **[S6]** Plan de Educación Financiera (CNMV y Banco de España) — *Finanzas para Todos: Cómo elaborar un presupuesto*: https://www.finanzasparatodos.es/como-elaborar-un-presupuesto
- **[S10]** FLEC / Gobierno de EE. UU. — *MyMoney Five — Spend*: https://www.mymoney.gov/spend
- **[S14]** Federal Deposit Insurance Corporation — *Money Smart for Adults*: https://www.fdic.gov/resources/consumers/money-smart/teach-money-smart/money-smart-for-adults.html
- **[S15]** CONDUSEF — *Educa tu Cartera: Consejos para tu bolsillo*: https://webappsos.condusef.gob.mx/EducaTuCartera/consejos.html
- **[S16]** CMF Educa — *¿Cómo funciona una Tarjeta de Crédito?*: https://www.cmfeduca.cl/educa/621/w3-article-27792.html

---

**Siguiente paso:** [Módulo 4: Fondo de emergencia y metas de ahorro compartidas](./04-fondo-de-emergencia-y-metas.md) | [Volver al índice](../README.md)
