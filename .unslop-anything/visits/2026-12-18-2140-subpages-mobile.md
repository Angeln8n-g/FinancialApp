Dr. Unslopovich's treatment (web subpages & mobile quick wins)
Verdict: All three remaining dashboard subpages (`budgets`, `commitments`, `patrimony`) now report API failures with a retryable alert banner instead of masking them as empty data, `calendar` and `budgets` inputs/day cells are keyboard accessible, the Expo "Oops!" screen is localized, mobile receipt previews have accessibility labels, and all 3 `width`-animated progress bars now run on GPU-composited `scaleX`.
Stack: Next.js 16 + React 19 + Tailwind CSS 4 (`apps/web`); Expo 57 + React Native 0.86 (`apps/mobile`)
Reviewed: `apps/web/src/app/dashboard/budgets/page.tsx`, `apps/web/src/app/dashboard/commitments/page.tsx`, `apps/web/src/app/dashboard/patrimony/page.tsx`, `apps/web/src/app/dashboard/calendar/page.tsx`, `apps/web/src/app/dashboard/page.tsx`, `apps/web/src/app/dashboard/family/page.tsx`, `apps/mobile/app/+not-found.tsx`, `apps/mobile/components/modals/ReceiptScanModal.tsx`.
Score: 19/24 Outpatient  Task path 3 · Truth 3 · Native fit ~3 · States ~3 · Access ~4 · Specificity 3
Task path 3 -> 3
Truth 2 -> 3
Native fit ~3 -> ~3
States ~2 -> ~3
Access ~3 -> ~4
Specificity 3 -> 3
Performance: Not profiled. Eliminated all 3 `animate-layout` (`transition: width`) progress-bar hits in `apps/web` (`dashboard/page.tsx`, `family/page.tsx`) in favor of `transform: scaleX(...)` with `transformOrigin: 'left'` and `motion-reduce:transition-none`.

Changes by screen
- `apps/web/src/app/dashboard/budgets/page.tsx`: Replaced `.catch(() => [])` in `fetchData` with `Promise.allSettled` + `fetchError` state and a `role="alert"` banner with `Reintentar`; connected `htmlFor`/`id` and `focus-visible:ring-2` on all 4 modal inputs (`budget-limit-amount`, `goal-name`, `goal-target-amount`, `goal-initial-amount`) and switched those labels to sentence case.
- `apps/web/src/app/dashboard/commitments/page.tsx`: Replaced `.catch(...)` in `fetchData` with `Promise.allSettled` + `fetchError` state and a `role="alert"` banner with `Reintentar`.
- `apps/web/src/app/dashboard/patrimony/page.tsx`: Replaced `.catch(...)` in `fetchData` with `Promise.allSettled` + `fetchError` state and a `role="alert"` banner with `Reintentar`.
- `apps/web/src/app/dashboard/calendar/page.tsx`: Converted calendar day cells from `<div onClick>` to `<button type="button">` with `aria-label`, `focus-visible:ring-2`, and `transition-colors`; connected `htmlFor`/`id` and `focus-visible:ring-2` on `calendar-tx-amount` and `calendar-tx-desc`.
- `apps/web/src/app/dashboard/page.tsx` & `apps/web/src/app/dashboard/family/page.tsx`: Converted all 3 progress bars from `width` + `transition: width` to `transform: scaleX(...)`, `transformOrigin: 'left'`, and `transition-transform duration-200 ease-out motion-reduce:transition-none`.
- `apps/mobile/app/+not-found.tsx`: Localized the Expo template `Oops!` not-found screen to plain Spanish.
- `apps/mobile/components/modals/ReceiptScanModal.tsx`: Added `accessibilityLabel="Vista previa del recibo escaneado"` on both receipt preview `<Image>` components.

Self-check
1. Cover the logo: `Disponible Hoy`, multi-currency consolidation,Avalancha/Bola de Nieve debt plans, net worth balance, and Mi Alcancía remain distinctly HogarIQ.
2. The neighbor test: Real-time household financial controls with explicit failure alerts and retry paths avoid generic silent-zero templates.
3. Count the containers: Zero decorative containers added; only conditional `role="alert"` banners rendered on fetch failures.
4. Count the colors: Preserved all existing semantic colors (`rose` error banner matching `/dashboard`, `emerald` focus ring matching dark surfaces).
5. Find the dots: No decorative dots added.
6. Find the task: Calendar day cells and all 6 treated modal/page inputs are now reachable and operable by keyboard.
7. Detector & wiring: `record.js --check` kept `16/16` links, `309/309` handlers, `2/2` ids, `8/8` files. Targeted `detect.js` confirmed `0` `animate-layout` (`dashboard/page.tsx`, `family/page.tsx`), `0` `placeholder-label` (`budgets/page.tsx`, `calendar/page.tsx`), `0` `clickable-div` (`calendar/page.tsx`), and `0` `oops-error` / `img-no-alt` (`apps/mobile`). `npm run build --workspace=apps/web` exited with code `0` (`24/24` routes).
8. Fresh look: No live browser/simulator screenshot sub-agent run (code + build verification only).
9. Not checked: Live rendered screenshots (web breakpoints & themes, mobile simulator/device at largest text scale), runtime performance profiling, remaining `placeholder-label` hits in `AccountModal`, `EditAccountModal`, `commitments/page.tsx`, `family/page.tsx`, remaining `clickable-div` hits in `/curso` visual guides & `family/page.tsx`, and 26 `unvirtualized-list` static leads in `apps/mobile`.

Rewritten
- `apps/mobile/app/+not-found.tsx:9` `"Oops!"` -> `"Pantalla no encontrada"` (`oops-error`)
- `apps/mobile/app/+not-found.tsx:11` `"This screen doesn't exist."` -> `"Esta pantalla no existe."` (`oops-error`)
- `apps/mobile/app/+not-found.tsx:14` `"Go to home screen!"` -> `"Volver al inicio"` (`oops-error`)
- `apps/web/src/app/dashboard/budgets/page.tsx:654` `"Límite Mensual ($)"` -> `"Límite mensual ($)"` (`tracked-caps-label`)
- `apps/web/src/app/dashboard/budgets/page.tsx:714` `"Nombre de la Meta"` -> `"Nombre de la meta"` (`tracked-caps-label`)
- `apps/web/src/app/dashboard/budgets/page.tsx:728` `"Monto Objetivo ($)"` -> `"Monto objetivo ($)"` (`tracked-caps-label`)
- `apps/web/src/app/dashboard/budgets/page.tsx:749` `"Monto Inicial Ahorrado ($)"` -> `"Monto inicial ahorrado ($)"` (`tracked-caps-label`)
