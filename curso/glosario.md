# Glosario Financiero y de HogarIQ

Este glosario reúne los términos esenciales de finanzas personales y del hogar utilizados en el curso junto con los conceptos propios de la interfaz de **HogarIQ**, redactados en español neutro para consulta rápida.

---

## A - D

- **Activo**: Todo bien o recurso con valor económico que posee una persona o familia, como efectivo, cuentas bancarias, ahorros, inversiones, vehículos o bienes inmuebles. En HogarIQ se gestionan en `/dashboard/patrimony`.
- **Anulación lógica (`void`)**: Registro reversible que cancela el impacto contable de una transacción equivocada sin borrar su rastro de auditoría. En HogarIQ exige indicar un motivo (`voidReason`) y restaura el saldo correspondiente.
- **Categorías del hogar**: Etiquetas que agrupan tus movimientos para analizar en qué se gasta el dinero. Al crear un hogar en HogarIQ se inicializan 5 categorías base (`Comida`, `Transporte`, `Servicios`, `Suscripciones`, `Ahorros`) y, si corresponde, `Nómina`. *(La creación o edición de categorías personalizadas desde la interfaz web se encuentra `[Planificado / En desarrollo]`.)*
- **Control parental**: Conjunto de reglas aplicables a cuentas infantiles (`DEPENDENT`) en `/dashboard/family` para fijar límite por compra (`Máximo por Compra`), límite diario (`Límite Diario`) y pausa temporal de la cuenta (`isFrozen`), además de gestionar solicitudes de dinero extra (`AllowanceRequest`). *(La configuración desde la interfaz de umbral de aprobación automática y bloqueo de categorías específicas se encuentra `[Planificado / En desarrollo]`.)*
- **Cuenta operativa (liquidez)**: Dinero disponible de uso inmediato, como cuentas corrientes, cuentas de nómina o efectivo en caja, distinto del crédito disponible en una tarjeta.
- **Deuda vinculada**: En HogarIQ, cuando creas una cuenta de tipo `Tarjeta de Crédito`, la plataforma genera automáticamente un registro paralelo en `/dashboard/commitments` para vigilar límite de crédito, día de corte, día límite de pago y estrategia de amortización.
- **Disponible Hoy** *(y desglose **Disponible Libre de Culpa**)*: Indicador principal en `/dashboard` que resta tus compromisos pendientes del mes (suscripciones, deudas próximas y recordatorios impagos) de tu saldo líquido operativo y divide el resultado entre los días restantes del mes. Muestra los estados **`Saludable`**, **`Ajustado`** o **`Atención`**.

---

## E - M

- **Entrada Rápida (`QuickEntryBar`)**: Barra en `/dashboard` con modo `Express (Lenguaje Natural)` y modo `Manual` que interpreta texto como `"Almuerzo 15 tarjeta 50/50"` mediante reglas deterministas para prellenar monto, cuenta, categoría y gasto compartido.
- **Fondo de emergencia**: Reserva de dinero líquido y accesible destinada exclusivamente a cubrir gastos esenciales ante imprevistos (emergencias médicas, reparaciones urgentes o pérdida temporal de ingresos). Se recomienda construirla de forma gradual hacia 3 a 6 meses de gastos básicos.
- **Fecha de corte vs. fecha límite de pago**: La **fecha de corte** marca el cierre del ciclo de facturación de una tarjeta de crédito; la **fecha límite de pago** es el último día para abonar al menos el saldo del periodo anterior sin recargos por mora ni intereses adicionales.
- **Gastos fijos, variables y discrecionales**:
  - *Fijos obligatorios*: Compromisos regulares imprescindibles (vivienda, servicios básicos, alimentación esencial, cuotas de deuda).
  - *Variables necesarios*: Compras necesarias cuyo monto cambia cada mes (combustible, transporte, reposición del hogar).
  - *Discrecionales*: Ocio, entretenimiento y compras opcionales.
- **Gastos hormiga**: Pequeños desembolsos frecuentes y aparentemente inofensivos (cafés, envíos, antojos, comisiones evitables) que al sumarse durante el mes y el año representan una fuga importante de liquidez.
- **Liquidez**: Facilidad y rapidez con la que un activo puede convertirse en dinero disponible sin perder valor significativo.
- **Mesada (`Allowance`)**: Asignación periódica de dinero configurada por adultos en `/dashboard/family` para enseñar administración responsable a menores.
- **Método Avalancha (`AVALANCHE`)**: Estrategia de salida de deudas que concentra el pago extra en la deuda con **mayor tasa de interés anual**, pagando el mínimo en las demás, para minimizar el costo total en intereses.
- **Método Bola de Nieve (`SNOWBALL`)**: Estrategia de salida de deudas que concentra el pago extra en la deuda con **menor saldo pendiente**, pagando el mínimo en las demás, para lograr victorias rápidas y motivación constante.
- **Moneda base**: Divisa elegida en el selector superior de `/dashboard` para consolidar métricas globales usando tasas de cambio actualizadas. La interfaz web ofrece **11 monedas seleccionables** (`USD`, `EUR`, `DOP`, `MXN`, `COP`, `ARS`, `CLP`, `PEN`, `GBP`, `BRL` y `USDT`).

---

## N - Z

- **Nómina automática**: Configuración disponible al crear o editar una cuenta de tipo `Cuenta de Nómina` en `/dashboard` para depositar un monto fijo de forma mensual (`MONTHLY`) o quincenal (`BIWEEKLY`) según los días configurados.
- **OCR local de recibos**: Tecnología integrada (`Escanear Ticket` en `/dashboard`) que extrae texto de fotografías o imágenes de recibos de compra dentro del propio servidor de HogarIQ para sugerir comercio, fecha, total y categoría antes de guardar.
- **Pasivo**: Toda obligación financiera o deuda pendiente de pago (saldo de tarjetas de crédito, préstamos personales, financiamiento vehicular o hipotecario).
- **Patrimonio neto**: Diferencia entre el valor total de los **activos** del hogar y el total de sus **pasivos** (`Patrimonio Neto = Activos - Pasivos`). En `/dashboard/patrimony` también se muestra el **Patrimonio Neto Líquido**, el **ratio de solvencia** y el **ratio deuda/activo**.
- **Pista de Aterrizaje (`Runway`)**: Cantidad de meses que el saldo líquido actual del hogar podría cubrir los gastos mensuales habituales si se detuvieran los ingresos. Visible en el panel `Flujo de Caja Predictivo & Salud Familiar` de `/dashboard` y en `/dashboard/reports`.
- **Presupuesto mensual por categoría**: Límite máximo planificado para una categoría en el mes en curso dentro de `/dashboard/budgets`, que compara el gasto real acumulado con el margen diario restante.
- **Simulador de Escenarios (`"What-If"`)**: Herramienta interactiva ubicada dentro de `/dashboard` (en el bloque `Flujo de Caja Predictivo & Salud Familiar`) que permite mover controles de recorte de gastos variables (`0%` a `40%`) e ingreso adicional estimado para ver el impacto en el saldo proyectado a 30 o 60 días.
- **Sincronización por correo (`IMAP`)**: Conexión opcional en `/dashboard` (`Correo Automático`) que lee alertas bancarias entrantes mediante contraseñas de aplicación cifradas para sugerir o registrar movimientos automáticamente.
- **Split 50/50 (Gasto compartido)**: Etiqueta disponible en movimientos adultos (`[🤝 Compartido 50/50]`) que divide de manera equitativa el gasto entre los integrantes adultos del hogar y permite calcular y liquidar saldos pendientes en `/dashboard/family`.
- **Transferencia entre cuentas propias**: Movimiento de dinero de una cuenta del hogar a otra cuenta del mismo hogar (por ejemplo, de cuenta de nómina a cuenta de ahorros). Contablemente **no es un gasto ni un ingreso**, por lo que evita duplicar totales mensuales.

---

## Navegación

- [Volver al índice del curso](./README.md)
- [Consultar fuentes verificadas](./fuentes.md)
- [Comenzar con el Módulo 1](./modulos/01-diagnostico-y-cuentas.md)
