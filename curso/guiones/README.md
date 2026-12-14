# Guía de Locución y Guiones de Audio — Curso HogarIQ

Esta carpeta reúne los **8 guiones de exposición en audio** del **Curso de Finanzas Personales y del Hogar con HogarIQ**, redactados en **español neutro** y diseñados para leerse en voz alta con fluidez natural, tanto para grabación de estudio, pódcast educativo, narración de video tutorial o reproducción directa desde el portal web (`/curso/[slug]`).

---

## Cómo están estructurados los guiones

Cada archivo en `curso/guiones/` corresponde uno a uno con su módulo canónico en `curso/modulos/` y sigue una estructura uniforme por bloques cronometrados:

1. **Encabezado técnico (YAML frontmatter)**: identifica el módulo, duración estimada del audio, ritmo objetivo en palabras por minuto (`targetPaceWpm`), tono vocal, rutas de HogarIQ mencionadas y fuentes verificadas (`sourceIds`).
2. **Bloques con marca de tiempo (`## [MM:SS] Título del bloque`)**: dividen la exposición en segmentos manejables de 45 a 90 segundos para facilitar la grabación por tomas, la edición de audio y la navegación por capítulos en el reproductor web.
3. **Indicaciones de producción fuera del texto hablado**:
   - `> **Dirección vocal:**` sugiere ritmo, intención, pausas y énfasis para quien locuta.
   - `> **Apoyo visual sugerido:**` indica qué pantalla de HogarIQ o lámina conviene mostrar si el audio acompaña una presentación o video.
   - Estas indicaciones **no se leen en voz alta**; el reproductor web de HogarIQ las omite automáticamente al narrar y al copiar el texto limpio de locución.
4. **Prosa hablada natural**: frases más cortas que en un manual escrito, transiciones audibles, ejemplos numéricos fáciles de seguir al oído y llamadas a la acción claras hacia la práctica en HogarIQ.

---

## Convenciones de locución y pronunciación

- **Ritmo recomendado**: entre **135 y 145 palabras por minuto**, con una pausa breve de medio segundo al cambiar de idea y de un segundo completo al iniciar cada bloque.
- **Tono general**: cercano, sereno, práctico y libre de juicios. El objetivo es acompañar al oyente a ordenar la economía de su hogar sin tecnicismos innecesarios ni regaños.
- **Pronunciación sugerida de términos técnicos y de marca**:
  - **HogarIQ**: pronunciar *"Hogar I-Q"* (o *"Hogar I-Cu"*) de manera consistente en los 8 episodios.
  - **What-If**: pronunciar *"uát-if"* y acompañarlo siempre de su explicación en español (*"simulador de escenarios"*).
  - **OCR**: pronunciar letra por letra *"O-C-R"* (*reconocimiento óptico de recibos*).
  - **CSV**: pronunciar *"C-S-V"* (*archivo de extracto en columnas*).
  - **IMAP**: pronunciar *"I-MAP"* (*conexión segura de alertas por correo*).
  - **Runway**: acompañar siempre con su equivalente en español (*"pista de aterrizaje financiera"*).
  - **Split**: acompañar con su equivalente (*"división de gastos compartidos"*).
- **Cifras y divisas**: los guiones emplean `unidades monetarias` o importes orientativos como `$100 (USD o equivalente en tu moneda local)` para conservar validez en cualquier país. Si grabas para una audiencia de un país concreto, puedes adaptar la moneda manteniendo intactas las proporciones.

---

## Catálogo de guiones (8 episodios)

| Episodio | Módulo | Duración estimada | Archivo | Módulo escrito |
| :---: | :--- | :---: | :--- | :--- |
| 01 | Diagnóstico financiero y estructura de cuentas del hogar | ~7 min | [01-diagnostico-y-cuentas.md](./01-diagnostico-y-cuentas.md) | [Ver módulo 01](../modulos/01-diagnostico-y-cuentas.md) |
| 02 | Registro inteligente de movimientos y control del flujo diario | ~7 min | [02-registro-de-movimientos.md](./02-registro-de-movimientos.md) | [Ver módulo 02](../modulos/02-registro-de-movimientos.md) |
| 03 | Presupuestos realistas y "Disponible Hoy" | ~7 min | [03-presupuestos-y-disponible-hoy.md](./03-presupuestos-y-disponible-hoy.md) | [Ver módulo 03](../modulos/03-presupuestos-y-disponible-hoy.md) |
| 04 | Fondo de emergencia y metas de ahorro compartidas | ~7 min | [04-fondo-de-emergencia-y-metas.md](./04-fondo-de-emergencia-y-metas.md) | [Ver módulo 04](../modulos/04-fondo-de-emergencia-y-metas.md) |
| 05 | Suscripciones, gastos hormiga y calendario financiero | ~7 min | [05-suscripciones-y-calendario.md](./05-suscripciones-y-calendario.md) | [Ver módulo 05](../modulos/05-suscripciones-y-calendario.md) |
| 06 | Gestión de deudas y estrategias de salida (Avalancha y Bola de Nieve) | ~7 min | [06-gestion-de-deudas.md](./06-gestion-de-deudas.md) | [Ver módulo 06](../modulos/06-gestion-de-deudas.md) |
| 07 | Finanzas en pareja, familia y educación financiera infantil | ~7 min | [07-finanzas-familiares-y-educacion-infantil.md](./07-finanzas-familiares-y-educacion-infantil.md) | [Ver módulo 07](../modulos/07-finanzas-familiares-y-educacion-infantil.md) |
| 08 | Patrimonio neto, proyección de liquidez y soberanía de datos | ~8 min | [08-patrimonio-proyeccion-y-privacidad.md](./08-patrimonio-proyeccion-y-privacidad.md) | [Ver módulo 08](../modulos/08-patrimonio-proyeccion-y-privacidad.md) |

**Duración total estimada de exposición en audio:** 57 minutos (casi 1 hora de narración continua en 8 episodios).

---

## Uso en el portal web y en producción externa

- **Reproducción inmediata y Modo Presentación en navegador**: cada página `/curso/[slug]` incluye el panel interactivo **Guion y narración en audio**, con síntesis de voz por capítulos, ajuste de velocidad y un **Modo Presentación** sincronizado con las [guías visuales SVG](../guias-visuales/README.md) y teleprompter en vivo.
- **Grabación profesional o síntesis externa**: desde cada módulo web puedes copiar el texto limpio de locución (sin etiquetas ni indicaciones) o descargar el archivo Markdown completo para leerlo en teleprompter o procesarlo en tu estudio de audio.
- **Respaldo documental**: todas las afirmaciones financieras de los guiones respetan las fuentes verificadas en [fuentes.md](../fuentes.md) y el vocabulario definido en [glosario.md](../glosario.md).
