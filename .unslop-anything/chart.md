# Chart

Stack: Next.js 16.5.0 + React 19.3.1 + Tailwind CSS 4 (`apps/web`); Expo 57 + Expo Router + React Native 0.86 (`apps/mobile`)
Platforms: web (desktop and mobile web), iOS, Android
Visits: on

## Top tasks
1. Registrar gastos, ingresos o transferencias al instante (`/dashboard` via `QuickEntryBar`, atajos `G`/`I`/`T`, OCR de recibos y CSV).
2. Consultar **Disponible Hoy**, saldo consolidado multidivisa y flujo de caja familiar (`/dashboard`, `/dashboard/budgets`).
3. Planificar compromisos, deudas, suscripciones, metas y patrimonio compartido (`/dashboard/commitments`, `/dashboard/patrimony`, `/dashboard/family`).

## Users and context
Familias, parejas y cuentas infantiles gestionando presupuestos compartidos y cuentas personales con privacidad local. Uso diario rápido desde móvil o escritorio al momento de gastar, y revisión semanal/mensual en familia.

## Brand
- Color: Sistema multi-tema de 5 paletas en `apps/web/src/app/globals.css` y `DESIGN.md`: `warm-espresso` predeterminado (`#120F0D` fondo, `#1A1613` superficie, `#F59E0B` acento ámbar), `warm-copper` (`#EA580C`), `warm-olive` (`#EAB308`), `warm-ivory` claro (`#F6F3EC` fondo, `#B45309` acento) y `mint` original (`#0A1128`, `#10B981`). Semántica contable invariable: ingreso `#10B981`/`#059669`, gasto `#F43F5E`/`#DC2626`, alerta `#F59E0B`/`#B45309`.
- Type: `Geist` (UI/cuerpo), `Plus Jakarta Sans` (títulos display) y `Geist Mono` + `tabular-nums` obligatorio en cifras monetarias, porcentajes y fechas (`apps/web/src/app/layout.tsx`).
- Keep: Los 5 temas cálidos/mint documentados en `DESIGN.md`, la semántica contable invariable, los atajos `G`/`I`/`T` en escritorio y la prohibición de emojis Unicode en el chrome operativo (`lucide-react` / `lucide-react-native`).
- Style: none

## Accepted
- `invented-stat` en `/curso` (`apps/web/src/components/curso/**`): los números y gráficos de las lecciones y diagramas son ejemplos didácticos ilustrativos del curso educativo, no métricas de producto; aprobado por el usuario, 2026-12-18.

## Off limits
- Ninguna (todo el proyecto es revisable).
