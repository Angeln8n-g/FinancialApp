# Guías Visuales y Modo Presentación — Curso HogarIQ

Esta guía reúne el catálogo de **8 guías visuales interactivas** del **Curso de Finanzas Personales y del Hogar con HogarIQ**, combinando **8 ilustraciones editoriales en alta resolución (`apps/web/public/images/curso/guias/*.jpg`)** y **8 infografías vectoriales SVG adaptables a los 5 temas de HogarIQ**.

Todas las imágenes y diagramas se visualizan directamente en la **Galería de Guías Visuales** (`/curso#guias-visuales`), dentro de cada módulo (`/curso/[slug]#guia-visual`) y en el **Modo Presentación** sincronizado con los guiones de audio.

---

## Propósito pedagógico

Combinar **lectura estructurada**, **exposición en audio** y **apoyo visual** reduce la carga cognitiva al explicar reglas financieras clave y acelera la transición hacia el uso real de HogarIQ:

- **Comprensión inmediata:** fórmulas como `Disponible Libre de Culpa`, el árbol anti-doble conteo o el ciclo de tarjeta de crédito se entienden de un vistazo.
- **Adaptación automática a los 5 temas:** las infografías utilizan las variables de color del sistema de diseño de HogarIQ, manteniendo contraste legible en modo oscuro y modo claro.
- **Sincronización con la narración en audio:** al activar el **Modo Presentación** en cualquier módulo (`/curso/[slug]`), cada capítulo del guion (`[00:00]`, `[00:55]`, etc.) despliega su lámina visual junto con las notas del expositor y el diagrama del módulo.
- **Descargables e imprimibles:** cada módulo incluye tanto la **ilustración editorial (`.jpg`)** como la **infografía con fórmulas (`.svg`)** descargables para presentaciones, clases o recordatorio familiar.

---

## Catálogo de las 8 guías visuales y archivos de imagen

| Módulo | Guía visual integrada | Ilustración editorial (`apps/web/public/images/curso/guias/`) | Concepto central ilustrado | Rutas de HogarIQ |
| :---: | :--- | :--- | :--- | :--- |
| **01** | **Mapa de los 3 bolsillos del hogar** | `01-diagnostico-y-cuentas.jpg` | Separación entre liquidez operativa, ahorro/reserva y línea de crédito + consolidación en `Moneda Base` (11 divisas en web) | `/login`, `/dashboard` |
| **02** | **Árbol de decisión anti-doble conteo** | `02-registro-de-movimientos.jpg` | Clasificación rápida entre `Ingreso`, `Gasto` y `Transferencia` + los 5 canales de captura rápida de HogarIQ | `/dashboard`, `/dashboard/calendar` |
| **03** | **Anatomía de "Disponible Hoy"** | `03-presupuestos-y-disponible-hoy.jpg` | Desglose visual `Saldo Líquido − Compromisos = Disponible Libre de Culpa ÷ Días`, estados (`Saludable`, `Ajustado`, `Atención`) y referencia `50 / 30 / 20` | `/dashboard`, `/dashboard/budgets` |
| **04** | **Escalera de resiliencia financiera** | `04-fondo-de-emergencia-y-metas.jpg` | Secuencia "Págate a ti primero" + escalones del Fondo de Emergencia (`1`, `3` y `6 meses` de gastos esenciales) separados de metas con fecha | `/dashboard/budgets`, `/dashboard` |
| **05** | **Calendario de cobros y efecto anualizado** | `05-suscripciones-y-calendario.jpg` | Contraste temporal entre días de nómina y concentración de cobros + multiplicador anual de suscripciones y gastos hormiga | `/dashboard/commitments`, `/dashboard/calendar` |
| **06** | **Ciclo de tarjeta y Avalancha vs. Bola de Nieve** | `06-gestion-de-deudas.jpg` | Línea temporal entre `Día de Corte` y `Día Límite de Pago`, comparativa de estrategias (`AVALANCHE` vs. `SNOWBALL`) y regla de `PayDebtModal` | `/dashboard/commitments`, `/dashboard` |
| **07** | **Ecosistema familiar y control parental** | `07-finanzas-familiares-y-educacion-infantil.jpg` | Circuito adulto (`ADMIN`, `COLLABORATOR`, `VIEWER`, gastos `50/50` y `Split`) y circuito infantil (`Límites` → `Mi Alcancía con Objetivos`) | `/dashboard/family`, `/dashboard`, `/login` |
| **08** | **Balanza patrimonial y mapa del ecosistema** | `08-patrimonio-proyeccion-y-privacidad.jpg` | Relación `Activos − Pasivos = Patrimonio Neto`, ubicación del `Simulador What-If` en `/dashboard`, reportes en `/dashboard/reports` y soberanía en `/privacy` | `/dashboard/patrimony`, `/dashboard`, `/dashboard/reports`, `/privacy` |

---

## Esquema resumido del recorrido visual

```text
[01] 3 Bolsillos + Moneda Base  ──►  [02] Árbol Ingreso / Gasto / Transferencia
                                                      │
[04] Escalera de Emergencia     ◄──  [03] Fórmula "Disponible Hoy" + 50/30/20
              │
              ▼
[05] Calendario + Costo Anual   ──►  [06] Ciclo Tarjeta + Avalancha / Bola de Nieve
                                                      │
[08] Patrimonio + What-If       ◄──  [07] Hogar 50/50 + Mi Alcancía Infantil
```

---

## Cómo usar el Modo Presentación sincronizado

1. Abre cualquier módulo en `/curso/[slug]` (por ejemplo, [Módulo 01: Diagnóstico financiero](../modulos/01-diagnostico-y-cuentas.md)).
2. En el bloque **Guion y narración en audio**, pulsa **`Modo Presentación`** para abrir el escenario de láminas sincronizado con cada capítulo cronometrado.
3. Usa los botones **Anterior / Siguiente** (o las flechas `←` y `→` del teclado) para avanzar de lámina y **`Escuchar capítulo`** para narrar el guion automáticamente mientras proyectas la guía visual.
4. Si prefieres consultar el diagrama por separado o guardarlo, desplázate a la sección **Guía visual del módulo** y haz clic en **`Descargar diagrama (.svg)`**.

---

## Recursos relacionados

- [Volver al índice del curso](../README.md)
- [Guía de locución y guiones de audio](../guiones/README.md)
- [Fuentes verificadas del curso](../fuentes.md)
- [Glosario financiero y de HogarIQ](../glosario.md)
