# Curso de Finanzas Personales y del Hogar con HogarIQ

Bienvenido al **Curso de Finanzas Personales y del Hogar HogarIQ**, un programa educativo gratuito diseñado para **personas, parejas y familias** que desean ordenar su economía cotidiana, reducir el estrés financiero y construir estabilidad patrimonial paso a paso usando **HogarIQ** como herramienta práctica.

> **Enfoque universal y en español neutro:** Todo el contenido de este curso está redactado en español neutro, sin depender de leyes tributarias, bancarias o monedas de un único país. Los ejemplos numéricos utilizan `unidades monetarias` o importes orientativos como `$100 (USD o equivalente en tu moneda local)`. En la aplicación web de HogarIQ puedes seleccionar entre **11 monedas** (`USD`, `EUR`, `DOP`, `MXN`, `COP`, `ARS`, `CLP`, `PEN`, `GBP`, `BRL` y `USDT`) y consolidar tus saldos en tiempo real.

---

## Formato del curso y decisión de plataforma

Este curso se entrega bajo una **arquitectura de doble capa con fuente única de verdad**:

1. **Currículo canónico en Markdown (`curso/`)**: Contiene la guía general, la bibliografía verificada, el glosario práctico, los 8 módulos completos (lecciones, práctica guiada, listas de verificación y autoevaluaciones), los **8 guiones de exposición en audio (`curso/guiones/`)** y el catálogo de **guías visuales (`curso/guias-visuales/`)**.
2. **Portal web interactivo (`/curso` y `/curso/[slug]`) y portada pública (`/`)**: La aplicación web de HogarIQ renderiza de forma estática estos módulos con reproductor de narración en audio por capítulos, **Modo Presentación sincronizado** con láminas y teleprompter, **8 guías visuales SVG** descargables y adaptables a los 5 temas, seguimiento de progreso local, listas interactivas y cuestionarios con retroalimentación inmediata.

---

## Cómo aprovechar este curso

1. **Avanza en orden**: Cada módulo toma entre **25 y 30 minutos** y combina fundamentos financieros respaldados por fuentes internacionales (`[S1]` a `[S16]`) con ejercicios reales dentro de HogarIQ.
2. **Aplica de inmediato**: Completa la sección **Práctica guiada en HogarIQ** usando tu propio hogar financiero (puedes abrir la aplicación web en `/login` o `/dashboard`).
3. **Valida lo aprendido**: Marca cada paso de la **Checklist de acción** y responde la **Autoevaluación** al final de cada módulo.
4. **Consulta los apoyos**: Si encuentras un término nuevo, revisa el [Glosario financiero y de HogarIQ](./glosario.md) y la [Bibliografía y fuentes verificadas](./fuentes.md).

---

## Ruta de aprendizaje en 3 etapas (8 módulos)

### Etapa 01 — Fundamentos del Hogar Financiero

| Orden | Módulo | Nivel | Lectura | Audio | Guía visual | Rutas de HogarIQ |
| :---: | :--- | :---: | :---: | :---: | :--- | :--- |
| 01 | [Diagnóstico financiero y estructura de cuentas del hogar](./modulos/01-diagnostico-y-cuentas.md) | Inicial | 25 min | [~7 min](./guiones/01-diagnostico-y-cuentas.md) | Los 3 bolsillos + Moneda Base | `/login`, `/dashboard` |
| 02 | [Registro inteligente de movimientos y control del flujo diario](./modulos/02-registro-de-movimientos.md) | Inicial | 25 min | [~7 min](./guiones/02-registro-de-movimientos.md) | Árbol anti-doble conteo | `/dashboard`, `/dashboard/calendar` |

### Etapa 02 — Control Mensual, Resiliencia y Liquidez

| Orden | Módulo | Nivel | Lectura | Audio | Guía visual | Rutas de HogarIQ |
| :---: | :--- | :---: | :---: | :---: | :--- | :--- |
| 03 | [Presupuestos realistas y "Disponible Hoy"](./modulos/03-presupuestos-y-disponible-hoy.md) | Intermedio | 30 min | [~7 min](./guiones/03-presupuestos-y-disponible-hoy.md) | Anatomía de *Disponible Hoy* | `/dashboard`, `/dashboard/budgets` |
| 04 | [Fondo de emergencia y metas de ahorro compartidas](./modulos/04-fondo-de-emergencia-y-metas.md) | Intermedio | 25 min | [~7 min](./guiones/04-fondo-de-emergencia-y-metas.md) | Escalera de resiliencia | `/dashboard/budgets`, `/dashboard` |
| 05 | [Suscripciones, gastos hormiga y calendario financiero](./modulos/05-suscripciones-y-calendario.md) | Intermedio | 25 min | [~7 min](./guiones/05-suscripciones-y-calendario.md) | Calendario y efecto anualizado | `/dashboard/commitments`, `/dashboard/calendar` |

### Etapa 03 — Deudas, Familia y Patrimonio Sostenible

| Orden | Módulo | Nivel | Lectura | Audio | Guía visual | Rutas de HogarIQ |
| :---: | :--- | :---: | :---: | :---: | :--- | :--- |
| 06 | [Gestión de deudas y estrategias de salida (Avalancha y Bola de Nieve)](./modulos/06-gestion-de-deudas.md) | Intermedio | 30 min | [~7 min](./guiones/06-gestion-de-deudas.md) | Ciclo tarjeta + Avalancha/Bola | `/dashboard/commitments`, `/dashboard` |
| 07 | [Finanzas en pareja, familia y educación financiera infantil](./modulos/07-finanzas-familiares-y-educacion-infantil.md) | Avanzado | 30 min | [~7 min](./guiones/07-finanzas-familiares-y-educacion-infantil.md) | Split 50/50 + Mi Alcancía | `/dashboard/family`, `/dashboard`, `/login` |
| 08 | [Patrimonio neto, proyección de liquidez y soberanía de datos](./modulos/08-patrimonio-proyeccion-y-privacidad.md) | Avanzado | 30 min | [~8 min](./guiones/08-patrimonio-proyeccion-y-privacidad.md) | Balanza + Mapa del ecosistema | `/dashboard/patrimony`, `/dashboard`, `/dashboard/reports`, `/privacy` |

**Duración total estimada:** 220 minutos (3 horas y 40 minutos de estudio y práctica guiada), complementados con **~57 minutos de exposición narrada en audio** (8 episodios en [`curso/guiones/`](./guiones/README.md)) y **8 guías visuales** (ilustraciones + infografías SVG en [`curso/guias-visuales/`](./guias-visuales/README.md)).

---

## Transparencia técnica: funciones activas vs. en desarrollo

Para que tu aprendizaje corresponda exactamente con la aplicación que utilizas hoy, este curso distingue de forma transparente las capacidades reales de HogarIQ de aquellas que pertenecen a la hoja de ruta futura:

- **Funciones activas hoy en HogarIQ**: cuentas operativas y tarjetas de crédito vinculadas, nómina automática quincenal o mensual, cálculo de **"Disponible Hoy"** / **"Disponible Libre de Culpa"**, entrada rápida por lenguaje natural con parser heurístico de reglas, escaneo OCR local de recibos, importación CSV, cola sin conexión en navegador, presupuestos mensuales por categoría, metas de ahorro, deudas con estrategias Avalancha y Bola de Nieve, suscripciones con cobro automático, calendario financiero, hogar colaborativo con división 50/50 y control parental con "Mi Alcancía", patrimonio neto, **`Simulador de Escenarios ("What-If")`** en `/dashboard`, reportes con proyección de flujo a 30/60 días en `/dashboard/reports`, sincronización bancaria por correo IMAP y exportación/eliminación de datos en `/privacy`.
- **Notas de persistencia actual**:
  - La vinculación del **Bot de Telegram** para entrada rápida se mantiene actualmente en memoria del servidor, por lo que puede requerir volver a vincularse tras un reinicio del servidor.
  - Las funciones experimentales de **misiones con recompensa y matching de ahorro infantil** operan en memoria del servidor y no garantizan persistencia ante reinicios.
- **Capacidades futuras `[Planificado / En desarrollo]`**:
  - Asistente conversacional con modelos LLM locales (`Ollama`) y búsqueda contextual (`RAG` / `pgvector`) `[Planificado / En desarrollo]`.
  - Sincronización bidireccional completa con base de datos local (`WatermelonDB`) `[Planificado / En desarrollo]`.
  - Autenticación biométrica móvil (`biometría`) y creación de categorías personalizadas desde la interfaz `[Planificado / En desarrollo]`.

---

## Recursos complementarios

- [Guías visuales y Modo Presentación (8 infografías)](./guias-visuales/README.md)
- [Guía de locución y guiones de audio (8 episodios)](./guiones/README.md)
- [Fuentes verificadas del curso](./fuentes.md)
- [Glosario financiero y de HogarIQ](./glosario.md)
