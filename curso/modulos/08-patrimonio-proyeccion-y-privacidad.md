---
id: "08"
order: 8
slug: "patrimonio-proyeccion-y-privacidad"
title: "Patrimonio neto, proyección de liquidez y soberanía de datos"
subtitle: "Evalúa la salud estructural de tu hogar a 30–60 días, simula escenarios antes de decidir y protege tu privacidad financiera."
durationMinutes: 30
level: "Avanzado"
hogariqRoutes: ["/dashboard/patrimony", "/dashboard", "/dashboard/reports", "/privacy"]
sourceIds: ["S1", "S2", "S4", "S5", "S10", "S16"]
---

# Patrimonio neto, proyección de liquidez y soberanía de datos

Superar el día a día y controlar los presupuestos mensuales es solo la primera mitad del camino; la segunda mitad consiste en medir si tu riqueza neta crece año tras año, anticipar tensiones de liquidez con 30 a 60 días de ventaja y resguardar tus datos y credenciales frente a fraudes `[S1]`, `[S10]`, `[S16]`. En este módulo final integrarás todo el ecosistema de **HogarIQ**: patrimonio, simulación **"What-If"**, reportes ejecutivos, canales opcionales de automatización y control total de tu privacidad.

---

## Objetivos de aprendizaje

- Calcular e interpretar tu **patrimonio neto**, **patrimonio neto líquido**, **ratio de solvencia** y **ratio deuda/activo** `[S4]`, `[S10]`.
- Simular recortes de gastos o ingresos adicionales mediante el **`Simulador de Escenarios ("What-If")`** en `/dashboard` antes de asumir decisiones importantes `[S2]`, `[S10]`.
- Analizar la distribución de gastos, la **Pista de Aterrizaje (`Runway`)** a 30/60 días y los reportes exportables en `/dashboard/reports` `[S5]`, `[S10]`.
- Configurar canales opcionales (correo IMAP y Bot de Telegram con sus consideraciones reales) y ejercer tus derechos de portabilidad y eliminación definitiva en `/privacy` `[S1]`, `[S16]`.

---

## Lección 1: El balance patrimonial familiar (Activos vs. Pasivos)

Muchas personas evalúan su éxito económico únicamente por su nivel de ingresos o el bien que acaban de financiar, sin medir qué parte realmente les pertenece libre de deuda `[S2]`, `[S10]`. El indicador integral de largo plazo es el **Patrimonio Neto**:

```text
Patrimonio Neto = Total de Activos - Total de Pasivos
```

- **Activos líquidos**: efectivo, cuentas bancarias y reservas de fácil conversión inmediata.
- **Activos fijos o de inversión**: bienes inmuebles (`REAL_ESTATE`), vehículos (`VEHICLE`), inversiones (`INVESTMENT`), criptoactivos (`CRYPTO`) u otros bienes relevantes (`CASH_OTHER`).
- **Pasivos**: todas las deudas pendientes del hogar (tarjetas de crédito, préstamos personales, financiamiento vehicular o hipotecario). Si un bien inmueble vale `120,000 unidades monetarias` pero tiene una deuda vinculada de `80,000 unidades monetarias`, tu valor neto real (`netEquity`) en ese bien es `40,000 unidades monetarias`.

Complementan este balance dos indicadores estructurales:
1. **Ratio de solvencia (`Activos / Pasivos`)**: muestra cuántas veces tus bienes cubren tus obligaciones totales `[S10]`.
2. **Ratio deuda/activo (`Pasivos / Activos`)**: refleja qué proporción de lo que posees está financiada con deuda; cuanto menor sea este porcentaje a lo largo del tiempo, mayor es la autonomía del hogar `[S4]`, `[S5]`.

---

## Lección 2: Proyección de flujo de caja a 30–60 días y simulación "What-If"

Mientras el patrimonio neto mira la solidez estructural, la **Pista de Aterrizaje (`Runway`)** y la **proyección de flujo de caja** responden a una pregunta táctica vital: *"¿Cuántos meses resistiría nuestro hogar con la liquidez actual y en qué día exacto de los próximos 30 o 60 días podríamos enfrentar un bache de efectivo?"* `[S5]`, `[S10]`.

Probar decisiones financieras en un simulador antes de ejecutarlas en la vida real evita errores costosos `[S2]`, `[S10]`:

- ¿Cuánto mejora tu saldo al día `+30` o `+60` si recortas un `15%` de tus gastos variables?
- ¿Qué impacto tiene generar un ingreso adicional temporal de `200 unidades monetarias` para cubrir un pico de pagos?

---

## Lección 3: Ciberseguridad financiera, automatización segura y soberanía de datos

La digitalización financiera aporta comodidad, pero exige hábitos activos de protección contra fraudes y pérdida de privacidad `[S1]`, `[S16]`:

1. **Nunca compartas tu contraseña bancaria principal con aplicaciones externas**: cuando conectes alertas por correo electrónico, utiliza **contraseñas de aplicación específicas (`App Passwords`)** dedicadas y revocables, nunca tu clave principal `[S16]`.
2. **Desconfía de enlaces urgentes o solicitudes de códigos por mensajería**: ninguna institución legítima solicita claves completas ni códigos de verificación por mensajes no solicitados `[S16]`.
3. **Exige portabilidad y control de tus datos**: tus registros financieros pertenecen a tu familia. Debes poder exportarlos en formatos abiertos (`JSON` o `CSV`) y eliminar tu cuenta definitivamente cuando lo decidas `[S1]`.

---

## Práctica guiada en HogarIQ

### Paso 1: Construye tu balance en `/dashboard/patrimony`
1. Ingresa a **`/dashboard/patrimony`**.
2. Observa que tus cuentas líquidas y deudas registradas ya se integran automáticamente en el cálculo de `Patrimonio Neto`, `Patrimonio Neto Líquido`, `Ratio de Solvencia` y `Deuda / Activo`.
3. Haz clic en añadir un **Activo** para registrar bienes no reflejados en cuentas corrientes (por ejemplo, `VEHICLE`, `REAL_ESTATE`, `INVESTMENT`, `CRYPTO` o `CASH_OTHER`), vinculando si corresponde la deuda asociada para calcular su patrimonio neto real (`netEquity`).
4. Cuando cambie el valor de mercado de una inversión o propiedad, registra una nueva **Valoración** (`UpdateValuationModal`) para conservar el historial de plusvalía o depreciación sin perder registros previos.

### Paso 2: Usa el **`Simulador de Escenarios ("What-If")`** dentro de `/dashboard`
1. Vuelve a **`/dashboard`** y desplázate al bloque **`Flujo de Caja Predictivo & Salud Familiar`**.
2. Revisa tu puntuación **`Salud Financiera`** (`/100`), tu **`Pista de Aterrizaje (Runway)`** en meses, tu **`Saldo al Día +30`** (o cambia el selector a **`60 Días`**) y las **`Recomendaciones personalizadas del Asesor HogarIQ`**.
3. En la sección **`Simulador de Escenarios ("What-If")`**:
   - Mueve el control **`Recorte de Gastos Variables:`** (de `0%` a `40%`, en pasos de `5%`).
   - Mueve el control **`Ingreso Adicional Estimado:`** (por ejemplo, `+$150 (USD o equivalente en tu moneda local)`).
   - Observa en el gráfico comparativo cómo la barra simulada supera a la base actual y cuánto capital adicional sumarás a fin de mes, o usa **`Restablecer`** para probar otra hipótesis.

### Paso 3: Analiza reportes y proyecciones en `/dashboard/reports`
1. Navega a **`/dashboard/reports`**.
2. Inspecciona la distribución porcentual de tus gastos por categoría y la **`Proyección de Flujo de Caja & Pista de Aterrizaje`** con horizonte de `30` o `60` días.
3. Utiliza **`Exportar CSV / Excel`** para respaldo en hoja de cálculo o **`Informe PDF`** para abrir la vista ejecutiva imprimible del hogar.

### Paso 4: Canales opcionales y privacidad en `/privacy`
1. **Correo Automático (`EmailSyncModal` en `/dashboard`)**: Si deseas automatizar la lectura de alertas bancarias entrantes, selecciona tu proveedor (`Gmail`, `Outlook`, `iCloud`, `Yahoo` o `Otro Servidor IMAP`), genera una **Contraseña de Aplicación (`App Password`)** en tu proveedor de correo —HogarIQ la cifra antes de guardarla— y prueba el simulador antes de activar la escucha en vivo.
2. **Bot de Telegram (`Bot Telegram` en `/dashboard`)**: Puedes vincular Telegram desde `QuickEntryBar` para registrar movimientos rápidos por mensaje. *Nota de transparencia:* la vinculación del chat de Telegram en el servidor actual reside en memoria (`telegramChatLinks`), por lo que si el servidor se reinicia será necesario volver a enviar el enlace `/start` desde el modal.
3. **Privacidad, exportación y baja en `/privacy` y `Mi Cuenta y Privacidad`**: Visita **`/privacy`** para revisar las garantías de cero comercialización, cifrado PBKDF2/SHA-512 y derecho al olvido. Desde el modal **`Mi Cuenta y Privacidad`** (accesible desde tu perfil en la barra de navegación) puedes:
   - Descargar toda tu información financiera en formato **`JSON`** portable.
   - Ejecutar la eliminación definitiva de tu cuenta confirmando tu contraseña.

> **Visión de evolución (`[Planificado / En desarrollo]`):** Capacidades como el asistente conversacional con modelos locales (`Ollama` + `RAG` / `pgvector`), la sincronización móvil offline bidireccional con `WatermelonDB` y la autenticación por `biometría` forman parte de la hoja de ruta futura y se encuentran actualmente `[Planificado / En desarrollo]`.

---

## Errores frecuentes y cómo evitarlos

- **Buscar el `Simulador de Escenarios ("What-If")` dentro de `/dashboard/reports`**: Los controles interactivos `"What-If"` residen en `/dashboard` dentro de `Flujo de Caja Predictivo & Salud Familiar`, mientras que `/dashboard/reports` concentra la analítica de distribución, proyección de flujo a 30/60 días y exportación CSV/PDF.
- **Confundir el valor bruto de un bien financiado con patrimonio neto**: Un vehículo valorado en `15,000 unidades monetarias` con una deuda vinculada de `12,000` aporta `3,000` de patrimonio neto real, no `15,000` `[S10]`.
- **Ingresar tu contraseña principal de correo en lugar de una App Password al configurar IMAP**: Usa siempre contraseñas específicas de aplicación revocables `[S16]`.
- **No realizar copias de respaldo periódicas**: Descargar tu `JSON` o `CSV` cada trimestre garantiza soberanía completa sobre tu historial financiero `[S1]`.

---

## Checklist de acción

- [ ] Registrar tus activos relevantes en `/dashboard/patrimony` vinculando cualquier deuda asociada y comprobar tu `Patrimonio Neto` y `Ratio de Solvencia`.
- [ ] Probar al menos dos combinaciones en el `Simulador de Escenarios ("What-If")` dentro de `/dashboard` para medir el impacto de recortar gastos variables a 30 y 60 días.
- [ ] Generar una exportación `CSV` o revisar el `Informe PDF` del hogar en `/dashboard/reports`.
- [ ] Revisar `/privacy` y descargar una copia `JSON` de respaldo desde `Mi Cuenta y Privacidad` (y si activas `Correo Automático`, usar exclusivamente una `App Password`).

---

## Autoevaluación

### Pregunta 1: Si un hogar posee activos totales por `50,000 unidades monetarias` y pasivos por `20,000 unidades monetarias`, ¿cuál es su patrimonio neto?
- A) `70,000 unidades monetarias`.
- B) `30,000 unidades monetarias`.
- C) `20,000 unidades monetarias`.
- D) `2.5 unidades monetarias`.

**Respuesta correcta:** B
**Explicación:** El patrimonio neto resulta de restar los pasivos totales al total de activos (`50,000 - 20,000 = 30,000`) `[S10]`.

### Pregunta 2: ¿En qué ruta de HogarIQ se encuentra el `Simulador de Escenarios ("What-If")` con controles deslizantes de recorte de gastos e ingreso adicional?
- A) En `/dashboard`, dentro del componente `Flujo de Caja Predictivo & Salud Familiar`.
- B) En `/login`, antes de iniciar sesión.
- C) Únicamente en `/privacy`.
- D) En `/dashboard/calendar`.

**Respuesta correcta:** A
**Explicación:** El `Simulador de Escenarios ("What-If")` forma parte del panel `Flujo de Caja Predictivo & Salud Familiar` en `/dashboard`, mientras que `/dashboard/reports` ofrece distribución de gastos, proyección de flujo a 30/60 días y exportación CSV/PDF.

### Pregunta 3: ¿Qué medida de seguridad debes aplicar al conectar `Correo Automático` (IMAP) en HogarIQ?
- A) Compartir tu contraseña bancaria por mensaje público.
- B) Desactivar toda verificación en dos pasos en tu correo.
- C) Crear y utilizar una Contraseña de Aplicación (`App Password`) dedicada y revocable desde la configuración de seguridad de tu proveedor de correo.
- D) Reenviar todos los correos a terceros desconocidos.

**Respuesta correcta:** C
**Explicación:** El uso de `App Passwords` revocables protege tu credencial principal de correo electrónico y permite revocar el acceso de forma granular cuando lo desees `[S16]`.

### Pregunta 4: ¿Qué derechos prácticos puedes ejercer directamente en HogarIQ respecto a tus datos financieros?
- A) Ninguno; los datos no pueden descargarse ni borrarse.
- B) Exportar tus registros completos en `JSON` o `CSV` y solicitar la eliminación definitiva de tu cuenta y registros desde `Mi Cuenta y Privacidad` (`/privacy`).
- C) Solo cambiar el color de las tarjetas sin exportar datos.
- D) Transferir tus contraseñas a anuncios personalizados.

**Respuesta correcta:** B
**Explicación:** HogarIQ implementa portabilidad (`JSON` en `Mi Cuenta y Privacidad` y `CSV` en `/dashboard/reports`) y baja definitiva en cascada conforme a las garantías detalladas en `/privacy` `[S1]`.

---

## Fuentes consultadas

- **[S1]** OCDE — *OECD Recommendation on Financial Literacy*: https://legalinstruments.oecd.org/en/instruments/OECD-LEGAL-0461
- **[S2]** OCDE / INFE — *OECD/INFE 2023 International Survey of Adult Financial Literacy*: https://www.oecd.org/en/publications/oecd-infe-2023-international-survey-of-adult-financial-literacy_8ce94e2c-en.html
- **[S4]** Banco Mundial — *Financial Inclusion Overview & Financial Sector Topic*: https://www.worldbank.org/en/topic/financialsector
- **[S5]** Banco Mundial — *The Global Findex Database*: https://www.worldbank.org/en/publication/globalfindex
- **[S10]** FLEC / Gobierno de EE. UU. — *MyMoney Five — Protect & Tools*: https://www.mymoney.gov/protect
- **[S16]** CMF Educa — *Protégete de los fraudes financieros*: https://www.cmfeduca.cl/educa/621/w3-article-52008.html

---

**Fin del recorrido:** [Volver al índice del curso](../README.md) | [Consultar glosario](../glosario.md) | [Ver catálogo de fuentes](../fuentes.md)
