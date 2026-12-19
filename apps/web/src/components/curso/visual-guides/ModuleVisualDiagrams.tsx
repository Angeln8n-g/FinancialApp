'use client';

import React from 'react';

export interface VisualGuideMetadata {
  moduleId: string;
  slug: string;
  badge: string;
  title: string;
  subtitle: string;
  imageSrc: string;
  svgAriaLabel: string;
  takeaways: string[];
}

export const VISUAL_GUIDE_CATALOG: Record<string, VisualGuideMetadata> = {
  'diagnostico-y-cuentas': {
    moduleId: '01',
    slug: 'diagnostico-y-cuentas',
    badge: 'Guía visual 01',
    title: 'Mapa de los 3 bolsillos y consolidación multimoneda',
    subtitle:
      'Separa con claridad tu liquidez operativa, tus reservas de ahorro y tus líneas de crédito antes de planificar.',
    imageSrc: '/images/curso/guias/01-diagnostico-y-cuentas.webp',
    svgAriaLabel:
      'Diagrama de los tres bolsillos financieros del hogar: liquidez operativa, ahorro o reserva, y línea de crédito vinculados en la Moneda Base de HogarIQ.',
    takeaways: [
      'La liquidez operativa y el ahorro son dinero propio; el límite de crédito es dinero prestado.',
      'Configura tus gastos fijos únicamente sobre tus ingresos fijos confiables, nunca sobre bonos inciertos.',
      'Elige tu Moneda Base en /dashboard entre las 11 divisas de la interfaz web para ver un saldo consolidado real.',
    ],
  },
  'registro-de-movimientos': {
    moduleId: '02',
    slug: 'registro-de-movimientos',
    badge: 'Guía visual 02',
    title: 'Árbol de decisión anti-doble conteo y 5 canales de captura',
    subtitle:
      'Clasifica cada movimiento en segundos según si entra, sale o solo cambia de cuenta dentro de tu hogar.',
    imageSrc: '/images/curso/guias/02-registro-de-movimientos.webp',
    svgAriaLabel:
      'Árbol de decisión para diferenciar Ingreso, Gasto y Transferencia entre cuentas propias, junto con los cinco métodos de registro de HogarIQ.',
    takeaways: [
      'Retirar efectivo de un cajero o mover dinero a ahorros siempre es una Transferencia, nunca un Gasto.',
      'Los atajos G, I, T y la barra Express (Lenguaje Natural) reducen el registro diario a menos de 30 segundos.',
      'Edita o anula errores con motivo auditado en lugar de crear movimientos ficticios en sentido contrario.',
    ],
  },
  'presupuestos-y-disponible-hoy': {
    moduleId: '03',
    slug: 'presupuestos-y-disponible-hoy',
    badge: 'Guía visual 03',
    title: 'Anatomía de "Disponible Hoy" y referencia 50 / 30 / 20',
    subtitle:
      'Entiende por qué el saldo del banco engaña y cómo HogarIQ protege tus compromisos antes de calcular tu margen diario.',
    imageSrc: '/images/curso/guias/03-presupuestos-y-disponible-hoy.webp',
    svgAriaLabel:
      'Fórmula visual de Disponible Libre de Culpa y Disponible Hoy en HogarIQ con estados Saludable, Ajustado y Atención, más barra orientativa 50 30 20.',
    takeaways: [
      'Disponible Libre de Culpa resta a tu Saldo Líquido Operativo las suscripciones, deudas próximas y recordatorios del mes.',
      'Los estados Saludable, Ajustado y Atención traducen tu margen diario en una señal inmediata antes de comprar.',
      'Adapta la regla orientativa 50 / 30 / 20 a tu costo de vida sin renunciar a proteger un porcentaje de ahorro.',
    ],
  },
  'fondo-de-emergencia-y-metas': {
    moduleId: '04',
    slug: 'fondo-de-emergencia-y-metas',
    badge: 'Guía visual 04',
    title: 'Escalera de resiliencia: Fondo de Emergencia vs. Metas con fecha',
    subtitle:
      'Aplica "págate a ti primero", avanza por escalones alcanzables y evita mezclar tu colchón de seguridad con proyectos.',
    imageSrc: '/images/curso/guias/04-fondo-de-emergencia-y-metas.webp',
    svgAriaLabel:
      'Escalera de construcción del fondo de emergencia de uno a seis meses de gastos esenciales, separada de las metas de ahorro con fecha objetivo.',
    takeaways: [
      'Calcula tu fondo de emergencia sobre gastos esenciales mensuales, empezando por una meta semilla de 1 mes.',
      'Mantén la reserva de emergencia en alta liquidez y bajo riesgo; repón el colchón si una urgencia te obliga a usarlo.',
      'Registra aportes vinculados en /dashboard/budgets desde tu cuenta real el mismo día que recibes tu ingreso.',
    ],
  },
  'suscripciones-y-calendario': {
    moduleId: '05',
    slug: 'suscripciones-y-calendario',
    badge: 'Guía visual 05',
    title: 'Calendario de flujo mensual y multiplicador anualizado',
    subtitle:
      'Visualiza cómo pequeños cobros acumulados drenan el año y por qué importa alinear vencimientos con tus días de nómina.',
    imageSrc: '/images/curso/guias/05-suscripciones-y-calendario.webp',
    svgAriaLabel:
      'Línea de tiempo mensual comparando días de nómina frente a cobros concentrados y gráfico de impacto anualizado de suscripciones y gastos hormiga.',
    takeaways: [
      'Anualizar cada suscripción y gasto hormiga revela fugas superiores a 1,000 unidades monetarias al año.',
      'Sincroniza vencimientos en /dashboard/calendar para evitar baches de liquidez entre tus días de depósito.',
      'La deducción automática en /dashboard/commitments detiene el cobro y alerta si la cuenta no tiene saldo suficiente.',
    ],
  },
  'gestion-de-deudas': {
    moduleId: '06',
    slug: 'gestion-de-deudas',
    badge: 'Guía visual 06',
    title: 'Ciclo de tarjeta de crédito y Avalancha vs. Bola de Nieve',
    subtitle:
      'Domina las fechas sin intereses, elige tu método de amortización y aplica la regla correcta al abonar en PayDebtModal.',
    imageSrc: '/images/curso/guias/06-gestion-de-deudas.webp',
    svgAriaLabel:
      'Línea del ciclo de tarjeta con Día de Corte y Día Límite de Pago, comparativa entre Método Avalancha y Método Bola de Nieve, y advertencia de PayDebtModal.',
    takeaways: [
      'Pagar el total facturado entre el Día de Corte y el Día Límite evita intereses y recargos por mora.',
      'Avalancha prioriza la tasa anual más alta para ahorrar dinero; Bola de Nieve prioriza el menor saldo para sumar impulso.',
      'Si ya registraste compras individuales de la tarjeta como gastos, desmarca la deducción en PayDebtModal y usa Transferir.',
    ],
  },
  'finanzas-familiares-y-educacion-infantil': {
    moduleId: '07',
    slug: 'finanzas-familiares-y-educacion-infantil',
    badge: 'Guía visual 07',
    title: 'Ecosistema familiar: Split 50/50 y circuito Mi Alcancía',
    subtitle:
      'Coordina acuerdos transparentes entre adultos por roles y acompaña la educación financiera infantil con límites seguros.',
    imageSrc: '/images/curso/guias/07-finanzas-familiares-y-educacion-infantil.webp',
    svgAriaLabel:
      'Diagrama del hogar colaborativo en HogarIQ mostrando roles adultos con división cincuenta cincuenta y el circuito parental hacia Mi Alcancía infantil.',
    takeaways: [
      'Combina visibilidad en obligaciones comunes con roles claros (ADMIN, COLLABORATOR o VIEWER) en /dashboard/family.',
      'Etiqueta gastos compartidos 50/50 desde la barra Express o formularios y liquida diferencias sin cuentas mentales.',
      'Los límites diarios/por compra, mesadas y metas en Mi Alcancía persisten en base de datos; misiones y matching son experimentales en memoria.',
    ],
  },
  'patrimonio-proyeccion-y-privacidad': {
    moduleId: '08',
    slug: 'patrimonio-proyeccion-y-privacidad',
    badge: 'Guía visual 08',
    title: 'Balanza patrimonial, Simulador What-If y soberanía de datos',
    subtitle:
      'Integra patrimonio neto, proyección de liquidez a 30–60 días y protección de credenciales en el mapa completo de HogarIQ.',
    imageSrc: '/images/curso/guias/08-patrimonio-proyeccion-y-privacidad.webp',
    svgAriaLabel:
      'Balanza de Activos menos Pasivos igual a Patrimonio Neto y mapa de rutas entre /dashboard/patrimony, Simulador What-If en /dashboard, /dashboard/reports y /privacy.',
    takeaways: [
      'Un bien financiado aporta al Patrimonio Neto únicamente su valor de mercado menos la deuda vinculada.',
      'El Simulador de Escenarios ("What-If") vive en /dashboard; /dashboard/reports concentra proyecciones y exportación CSV/PDF.',
      'Usa siempre Contraseñas de Aplicación (App Passwords) para IMAP y descarga respaldos JSON desde Mi Cuenta y Privacidad.',
    ],
  },
};

export const VISUAL_GUIDE_LIST: VisualGuideMetadata[] = Object.values(VISUAL_GUIDE_CATALOG);

export function getVisualGuideMeta(slug: string): VisualGuideMetadata | null {
  return VISUAL_GUIDE_CATALOG[slug] ?? null;
}

interface DiagramProps {
  slug: string;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

export default function ModuleVisualDiagram({ slug, svgRef }: DiagramProps) {
  const meta = VISUAL_GUIDE_CATALOG[slug];
  const ariaLabel = meta?.svgAriaLabel ?? 'Guía visual del módulo';

  const sharedSvgProps = {
    ref: svgRef,
    viewBox: '0 0 920 440',
    role: 'img' as const,
    'aria-label': ariaLabel,
    className: 'w-full h-auto block select-none',
    xmlns: 'http://www.w3.org/2000/svg',
  };

  switch (slug) {
    case 'diagnostico-y-cuentas':
      return (
        <svg {...sharedSvgProps}>
          <title>{meta.title}</title>
          <rect x="0" y="0" width="920" height="440" rx="18" fill="var(--surface-elevated)" />

          {/* Encabezado */}
          <text x="36" y="42" fontFamily={FONT} fontSize="13" fontWeight="700" fill="var(--primary-text)">
            MÓDULO 01 • ARQUITECTURA INICIAL DEL DINERO EN CASA
          </text>
          <text x="36" y="68" fontFamily={FONT} fontSize="20" fontWeight="800" fill="var(--foreground)">
            Los 3 bolsillos del hogar — Liquidez real vs. Crédito
          </text>

          {/* Tarjeta 1: Liquidez */}
          <rect x="36" y="96" width="264" height="204" rx="16" fill="var(--surface)" stroke="rgba(16,185,129,0.55)" strokeWidth="2" />
          <rect x="56" y="114" width="128" height="24" rx="12" fill="rgba(16,185,129,0.16)" />
          <text x="120" y="130" textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="700" fill="#10b981">
            DINERO PROPIO
          </text>
          <text x="56" y="164" fontFamily={FONT} fontSize="17" fontWeight="800" fill="var(--foreground)">
            1. Liquidez Operativa
          </text>
          <text x="56" y="190" fontFamily={FONT} fontSize="12.5" fill="var(--foreground-muted)">
            • Cuenta de Nómina (PAYROLL)
          </text>
          <text x="56" y="212" fontFamily={FONT} fontSize="12.5" fill="var(--foreground-muted)">
            • Cuenta Bancaria / Débito
          </text>
          <text x="56" y="234" fontFamily={FONT} fontSize="12.5" fill="var(--foreground-muted)">
            • Efectivo / Caja menor
          </text>
          <rect x="56" y="252" width="224" height="32" rx="8" fill="var(--surface-elevated)" stroke="var(--border)" />
          <text x="168" y="272" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="700" fill="#10b981">
            + Suma al margen real de pago
          </text>

          {/* Tarjeta 2: Ahorro / Reserva */}
          <rect x="328" y="96" width="264" height="204" rx="16" fill="var(--surface)" stroke="var(--primary-border)" strokeWidth="2" />
          <rect x="348" y="114" width="144" height="24" rx="12" fill="var(--primary-muted)" />
          <text x="420" y="130" textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="700" fill="var(--primary-text)">
            PROTECCIÓN Y METAS
          </text>
          <text x="348" y="164" fontFamily={FONT} fontSize="17" fontWeight="800" fill="var(--foreground)">
            2. Ahorro o Reserva
          </text>
          <text x="348" y="190" fontFamily={FONT} fontSize="12.5" fill="var(--foreground-muted)">
            • Cuenta de Ahorros (SAVINGS)
          </text>
          <text x="348" y="212" fontFamily={FONT} fontSize="12.5" fill="var(--foreground-muted)">
            • Fondo de emergencia separado
          </text>
          <text x="348" y="234" fontFamily={FONT} fontSize="12.5" fill="var(--foreground-muted)">
            • Metas familiares protegidas
          </text>
          <rect x="348" y="252" width="224" height="32" rx="8" fill="var(--surface-elevated)" stroke="var(--border)" />
          <text x="460" y="272" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="700" fill="var(--primary-text)">
            Separado del gasto cotidiano
          </text>

          {/* Tarjeta 3: Crédito */}
          <rect x="620" y="96" width="264" height="204" rx="16" fill="var(--surface)" stroke="rgba(239,68,68,0.5)" strokeWidth="2" />
          <rect x="640" y="114" width="144" height="24" rx="12" fill="rgba(239,68,68,0.14)" />
          <text x="712" y="130" textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="700" fill="#ef4444">
            DINERO PRESTADO
          </text>
          <text x="640" y="164" fontFamily={FONT} fontSize="17" fontWeight="800" fill="var(--foreground)">
            3. Línea de Crédito
          </text>
          <text x="640" y="190" fontFamily={FONT} fontSize="12.5" fill="var(--foreground-muted)">
            • Tarjeta de Crédito vinculada
          </text>
          <text x="640" y="212" fontFamily={FONT} fontSize="12.5" fill="var(--foreground-muted)">
            • Día de corte y día límite
          </text>
          <text x="640" y="234" fontFamily={FONT} fontSize="12.5" fill="var(--foreground-muted)">
            • Saldo adeudado (nunca el límite)
          </text>
          <rect x="640" y="252" width="224" height="32" rx="8" fill="var(--surface-elevated)" stroke="var(--border)" />
          <text x="752" y="272" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="700" fill="#ef4444">
            − Genera obligación futura
          </text>

          {/* Flechas convergentes a Moneda Base */}
          <line x1="168" y1="300" x2="168" y2="334" stroke="var(--border)" strokeWidth="2" />
          <line x1="460" y1="300" x2="460" y2="334" stroke="var(--primary)" strokeWidth="2" />
          <line x1="752" y1="300" x2="752" y2="334" stroke="var(--border)" strokeWidth="2" />
          <line x1="168" y1="334" x2="752" y2="334" stroke="var(--primary-border)" strokeWidth="2" />

          {/* Barra inferior: Consolidación HogarIQ */}
          <rect x="36" y="346" width="848" height="66" rx="14" fill="var(--surface)" stroke="var(--primary-border)" strokeWidth="1.5" />
          <text x="58" y="373" fontFamily={FONT} fontSize="14" fontWeight="800" fill="var(--foreground)">
            Consolidación en /dashboard → Moneda Base (11 divisas en interfaz web)
          </text>
          <text x="58" y="396" fontFamily={FONT} fontSize="12.5" fill="var(--foreground-muted)">
            Ejemplo: 850 nómina + 150 efectivo = 1,000 liquidez operativa • −200 tarjeta = 800 posición neta real • Planifica sobre tu ingreso fijo.
          </text>
        </svg>
      );

    case 'registro-de-movimientos':
      return (
        <svg {...sharedSvgProps}>
          <title>{meta.title}</title>
          <rect x="0" y="0" width="920" height="440" rx="18" fill="var(--surface-elevated)" />

          <text x="36" y="42" fontFamily={FONT} fontSize="13" fontWeight="700" fill="var(--primary-text)">
            MÓDULO 02 • REGLA ANTI-DOBLE CONTEO
          </text>
          <text x="36" y="68" fontFamily={FONT} fontSize="20" fontWeight="800" fill="var(--foreground)">
            ¿Cómo registrar cada movimiento en HogarIQ?
          </text>

          {/* Nodo raíz */}
          <rect x="295" y="88" width="330" height="46" rx="12" fill="var(--primary-muted)" stroke="var(--primary-border)" strokeWidth="2" />
          <text x="460" y="116" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="800" fill="var(--primary-text)">
            ¿Qué ocurrió con el dinero del hogar?
          </text>

          {/* Conectores */}
          <line x1="460" y1="134" x2="460" y2="156" stroke="var(--primary)" strokeWidth="2" />
          <line x1="168" y1="156" x2="752" y2="156" stroke="var(--primary-border)" strokeWidth="2" />
          <line x1="168" y1="156" x2="168" y2="178" stroke="#10b981" strokeWidth="2" />
          <line x1="460" y1="156" x2="460" y2="178" stroke="#ef4444" strokeWidth="2" />
          <line x1="752" y1="156" x2="752" y2="178" stroke="var(--primary)" strokeWidth="2" />

          {/* Rama 1: Ingreso */}
          <rect x="36" y="178" width="264" height="126" rx="14" fill="var(--surface)" stroke="rgba(16,185,129,0.55)" strokeWidth="2" />
          <text x="56" y="206" fontFamily={FONT} fontSize="15" fontWeight="800" fill="#10b981">
            INGRESO (Tecla I)
          </text>
          <text x="56" y="229" fontFamily={FONT} fontSize="12.5" fontWeight="600" fill="var(--foreground)">
            Entra dinero nuevo desde fuera
          </text>
          <text x="56" y="253" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            Salario, honorarios, reembolsos.
          </text>
          <text x="56" y="286" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill="#10b981">
            Efecto: +Aumenta el total del hogar
          </text>

          {/* Rama 2: Gasto */}
          <rect x="328" y="178" width="264" height="126" rx="14" fill="var(--surface)" stroke="rgba(239,68,68,0.5)" strokeWidth="2" />
          <text x="348" y="206" fontFamily={FONT} fontSize="15" fontWeight="800" fill="#ef4444">
            GASTO (Tecla G)
          </text>
          <text x="348" y="229" fontFamily={FONT} fontSize="12.5" fontWeight="600" fill="var(--foreground)">
            Sale dinero por un bien o servicio
          </text>
          <text x="348" y="253" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            Comida, transporte, servicios, salud.
          </text>
          <text x="348" y="286" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill="#ef4444">
            Efecto: −Consume presupuesto mensual
          </text>

          {/* Rama 3: Transferencia */}
          <rect x="620" y="178" width="264" height="126" rx="14" fill="var(--surface)" stroke="var(--primary-border)" strokeWidth="2" />
          <text x="640" y="206" fontFamily={FONT} fontSize="15" fontWeight="800" fill="var(--primary-text)">
            TRANSFERENCIA (Tecla T)
          </text>
          <text x="640" y="229" fontFamily={FONT} fontSize="12.5" fontWeight="600" fill="var(--foreground)">
            Solo cambia entre cuentas propias
          </text>
          <text x="640" y="253" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            Retiro en cajero, pasar a ahorros.
          </text>
          <text x="640" y="286" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill="var(--primary-text)">
            Efecto: 0 en gastos (sin doble conteo)
          </text>

          {/* 5 canales de registro rápido */}
          <rect x="36" y="324" width="848" height="88" rx="14" fill="var(--surface)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="56" y="350" fontFamily={FONT} fontSize="13" fontWeight="800" fill="var(--foreground)">
            5 canales rápidos en HogarIQ (/dashboard y /dashboard/calendar):
          </text>

          <rect x="56" y="362" width="148" height="34" rx="8" fill="var(--surface-elevated)" stroke="var(--border)" />
          <text x="130" y="383" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill="var(--foreground)">
            1. Teclas G / I / T
          </text>

          <rect x="216" y="362" width="176" height="34" rx="8" fill="var(--primary-muted)" stroke="var(--primary-border)" />
          <text x="304" y="383" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill="var(--primary-text)">
            2. Express (Natural)
          </text>

          <rect x="404" y="362" width="148" height="34" rx="8" fill="var(--surface-elevated)" stroke="var(--border)" />
          <text x="478" y="383" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill="var(--foreground)">
            3. Escanear Ticket
          </text>

          <rect x="564" y="362" width="148" height="34" rx="8" fill="var(--surface-elevated)" stroke="var(--border)" />
          <text x="638" y="383" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill="var(--foreground)">
            4. Importar CSV
          </text>

          <rect x="724" y="362" width="140" height="34" rx="8" fill="var(--surface-elevated)" stroke="var(--border)" />
          <text x="794" y="383" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill="var(--foreground)">
            5. Offline + Diario
          </text>
        </svg>
      );

    case 'presupuestos-y-disponible-hoy':
      return (
        <svg {...sharedSvgProps}>
          <title>{meta.title}</title>
          <rect x="0" y="0" width="920" height="440" rx="18" fill="var(--surface-elevated)" />

          <text x="36" y="42" fontFamily={FONT} fontSize="13" fontWeight="700" fill="var(--primary-text)">
            MÓDULO 03 • CÁLCULO TRANSPARENTE EN /dashboard
          </text>
          <text x="36" y="68" fontFamily={FONT} fontSize="20" fontWeight="800" fill="var(--foreground)">
            Anatomía de &quot;Disponible Hoy&quot; (Disponible Libre de Culpa)
          </text>

          {/* Fórmula en 4 bloques */}
          <rect x="36" y="96" width="190" height="122" rx="14" fill="var(--surface)" stroke="rgba(16,185,129,0.55)" strokeWidth="2" />
          <text x="54" y="122" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill="#10b981">
            1. SALDO LÍQUIDO
          </text>
          <text x="54" y="154" fontFamily={FONT} fontSize="24" fontWeight="800" fill="var(--foreground)">
            900 u.m.
          </text>
          <text x="54" y="178" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            Bancos + efectivo
          </text>
          <text x="54" y="196" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            (sin líneas de crédito)
          </text>

          <text x="244" y="164" textAnchor="middle" fontFamily={FONT} fontSize="26" fontWeight="800" fill="var(--foreground-muted)">
            −
          </text>

          <rect x="262" y="96" width="206" height="122" rx="14" fill="var(--surface)" stroke="rgba(239,68,68,0.5)" strokeWidth="2" />
          <text x="280" y="122" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill="#ef4444">
            2. COMPROMISOS MES
          </text>
          <text x="280" y="154" fontFamily={FONT} fontSize="24" fontWeight="800" fill="var(--foreground)">
            700 u.m.
          </text>
          <text x="280" y="178" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            Suscripciones, deudas
          </text>
          <text x="280" y="196" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            y recordatorios pendientes
          </text>

          <text x="486" y="164" textAnchor="middle" fontFamily={FONT} fontSize="26" fontWeight="800" fill="var(--foreground-muted)">
            =
          </text>

          <rect x="504" y="96" width="186" height="122" rx="14" fill="var(--surface)" stroke="var(--primary-border)" strokeWidth="2" />
          <text x="522" y="122" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill="var(--primary-text)">
            3. LIBRE DE CULPA
          </text>
          <text x="522" y="154" fontFamily={FONT} fontSize="24" fontWeight="800" fill="var(--foreground)">
            200 u.m.
          </text>
          <text x="522" y="178" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            ÷ 20 días restantes
          </text>
          <text x="522" y="196" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            del ciclo mensual
          </text>

          <text x="708" y="164" textAnchor="middle" fontFamily={FONT} fontSize="22" fontWeight="800" fill="var(--primary)">
            →
          </text>

          <rect x="726" y="96" width="158" height="122" rx="14" fill="var(--primary-muted)" stroke="var(--primary)" strokeWidth="2" />
          <text x="805" y="124" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill="var(--primary-text)">
            DISPONIBLE HOY
          </text>
          <text x="805" y="160" textAnchor="middle" fontFamily={FONT} fontSize="26" fontWeight="800" fill="var(--foreground)">
            10 / día
          </text>
          <text x="805" y="186" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            Margen seguro diario
          </text>

          {/* Estados de salud */}
          <rect x="36" y="238" width="414" height="170" rx="14" fill="var(--surface)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="56" y="266" fontFamily={FONT} fontSize="14" fontWeight="800" fill="var(--foreground)">
            Semáforo de estado en /dashboard
          </text>

          <rect x="56" y="282" width="110" height="28" rx="8" fill="rgba(16,185,129,0.16)" />
          <text x="111" y="300" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="700" fill="#10b981">
            Saludable
          </text>
          <text x="178" y="300" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            Margen holgado tras compromisos
          </text>

          <rect x="56" y="320" width="110" height="28" rx="8" fill="rgba(245,158,11,0.18)" />
          <text x="111" y="338" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="700" fill="#f59e0b">
            Ajustado
          </text>
          <text x="178" y="338" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            Cuidar gastos variables del ciclo
          </text>

          <rect x="56" y="358" width="110" height="28" rx="8" fill="rgba(239,68,68,0.16)" />
          <text x="111" y="376" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="700" fill="#ef4444">
            Atención
          </text>
          <text x="178" y="376" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            Priorizar solo gastos esenciales
          </text>

          {/* Regla 50 / 30 / 20 */}
          <rect x="470" y="238" width="414" height="170" rx="14" fill="var(--surface)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="490" y="266" fontFamily={FONT} fontSize="14" fontWeight="800" fill="var(--foreground)">
            Referencia flexible 50 / 30 / 20
          </text>
          <text x="490" y="286" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            Ajusta porcentajes a tu ciudad sin eliminar el ahorro fijo.
          </text>

          {/* Barra segmentada */}
          <rect x="490" y="306" width="187" height="36" rx="8" fill="var(--primary)" />
          <text x="583" y="329" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="800" fill="var(--primary-foreground)">
            50% Esenciales
          </text>
          <rect x="683" y="306" width="110" height="36" rx="8" fill="var(--primary-muted)" stroke="var(--primary-border)" />
          <text x="738" y="329" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill="var(--primary-text)">
            30% Ocio
          </text>
          <rect x="799" y="306" width="65" height="36" rx="8" fill="rgba(16,185,129,0.22)" stroke="rgba(16,185,129,0.6)" />
          <text x="831" y="329" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="800" fill="#10b981">
            20%
          </text>

          <text x="490" y="368" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            En /dashboard/budgets revisa el % gastado frente a los días
          </text>
          <text x="490" y="386" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            transcurridos y el impacto de suscripciones comprometidas.
          </text>
        </svg>
      );

    case 'fondo-de-emergencia-y-metas':
      return (
        <svg {...sharedSvgProps}>
          <title>{meta.title}</title>
          <rect x="0" y="0" width="920" height="440" rx="18" fill="var(--surface-elevated)" />

          <text x="36" y="42" fontFamily={FONT} fontSize="13" fontWeight="700" fill="var(--primary-text)">
            MÓDULO 04 • RESILIENCIA Y AHORRO CON PROPÓSITO
          </text>
          <text x="36" y="68" fontFamily={FONT} fontSize="20" fontWeight="800" fill="var(--foreground)">
            Escalera del Fondo de Emergencia vs. Metas con fecha
          </text>

          {/* Barra superior: Págate a ti primero */}
          <rect x="36" y="88" width="848" height="48" rx="12" fill="var(--surface)" stroke="var(--primary-border)" strokeWidth="1.5" />
          <text x="56" y="117" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill="var(--primary-text)">
            Principio &quot;Págate a ti primero&quot;:
          </text>
          <text x="292" y="117" fontFamily={FONT} fontSize="13" fontWeight="600" fill="var(--foreground)">
            Ingreso llega → 1. Aporte a cuenta/meta en /dashboard/budgets → 2. Gastos del mes
          </text>

          {/* Escalera izquierda (3 niveles) */}
          <rect x="36" y="156" width="520" height="254" rx="16" fill="var(--surface)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="58" y="184" fontFamily={FONT} fontSize="15" fontWeight="800" fill="var(--foreground)">
            Fondo de Emergencia (sobre gastos esenciales)
          </text>
          <text x="58" y="204" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            Ejemplo con 1,000 u.m. de gastos esenciales al mes • Alta liquidez y bajo riesgo
          </text>

          {/* Escalón 1 */}
          <rect x="58" y="316" width="144" height="72" rx="10" fill="var(--primary-muted)" stroke="var(--primary-border)" strokeWidth="1.5" />
          <text x="130" y="340" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="800" fill="var(--primary-text)">
            Etapa 1: Semilla
          </text>
          <text x="130" y="360" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill="var(--foreground)">
            1 mes (1,000)
          </text>
          <text x="130" y="378" textAnchor="middle" fontFamily={FONT} fontSize="11" fill="var(--foreground-muted)">
            Frena imprevistos hoy
          </text>

          {/* Escalón 2 */}
          <rect x="220" y="268" width="144" height="120" rx="10" fill="var(--primary-muted)" stroke="var(--primary)" strokeWidth="1.5" />
          <text x="292" y="294" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="800" fill="var(--primary-text)">
            Etapa 2: Base
          </text>
          <text x="292" y="318" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill="var(--foreground)">
            3 meses (3,000)
          </text>
          <text x="292" y="344" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            Cubre urgencias médicas
          </text>
          <text x="292" y="362" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            o reparaciones mayores
          </text>

          {/* Escalón 3 */}
          <rect x="382" y="220" width="152" height="168" rx="10" fill="rgba(16,185,129,0.16)" stroke="rgba(16,185,129,0.6)" strokeWidth="2" />
          <text x="458" y="248" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="800" fill="#10b981">
            Etapa 3: Blindaje
          </text>
          <text x="458" y="274" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill="var(--foreground)">
            6 meses (6,000)
          </text>
          <text x="458" y="304" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            Estabilidad ante baja
          </text>
          <text x="458" y="322" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            de ingresos o cambio
          </text>
          <text x="458" y="340" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            laboral familiar
          </text>
          <text x="458" y="370" textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="700" fill="#10b981">
            Permanente: se repone
          </text>

          {/* Tarjeta derecha: Metas separadas */}
          <rect x="576" y="156" width="308" height="254" rx="16" fill="var(--surface)" stroke="var(--primary-border)" strokeWidth="1.5" />
          <text x="598" y="186" fontFamily={FONT} fontSize="15" fontWeight="800" fill="var(--foreground)">
            Metas con fecha objetivo
          </text>
          <text x="598" y="206" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            Separadas del fondo de emergencia
          </text>

          <rect x="598" y="224" width="264" height="52" rx="10" fill="var(--surface-elevated)" stroke="var(--border)" />
          <text x="614" y="246" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill="var(--foreground)">
            Mantenimiento del hogar
          </text>
          <text x="614" y="264" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            Fecha fija • Aporte mensual definido
          </text>

          <rect x="598" y="286" width="264" height="52" rx="10" fill="var(--surface-elevated)" stroke="var(--border)" />
          <text x="614" y="308" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill="var(--foreground)">
            Educación o vacaciones
          </text>
          <text x="614" y="326" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            Se disfruta sin tocar tu colchón
          </text>

          <rect x="598" y="348" width="264" height="44" rx="10" fill="var(--primary-muted)" stroke="var(--primary-border)" />
          <text x="730" y="368" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill="var(--primary-text)">
            Aportar desde cuenta real
          </text>
          <text x="730" y="384" textAnchor="middle" fontFamily={FONT} fontSize="11" fill="var(--foreground-muted)">
            Descuenta del saldo operativo al instante
          </text>
        </svg>
      );

    case 'suscripciones-y-calendario':
      return (
        <svg {...sharedSvgProps}>
          <title>{meta.title}</title>
          <rect x="0" y="0" width="920" height="440" rx="18" fill="var(--surface-elevated)" />

          <text x="36" y="42" fontFamily={FONT} fontSize="13" fontWeight="700" fill="var(--primary-text)">
            MÓDULO 05 • FUGAS SILENCIOSAS Y SINCRONIZACIÓN TEMPORAL
          </text>
          <text x="36" y="68" fontFamily={FONT} fontSize="20" fontWeight="800" fill="var(--foreground)">
            Impacto anualizado y calendario de liquidez mensual
          </text>

          {/* Izquierda: Barras anualizadas */}
          <rect x="36" y="94" width="440" height="316" rx="16" fill="var(--surface)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="58" y="124" fontFamily={FONT} fontSize="15" fontWeight="800" fill="var(--foreground)">
            El efecto multiplicador en 12 meses (52 semanas)
          </text>
          <text x="58" y="144" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            Montos pequeños parecen invisibles al mes, pero drenan el año:
          </text>

          {/* Barra 1 */}
          <text x="58" y="178" fontFamily={FONT} fontSize="12.5" fontWeight="600" fill="var(--foreground)">
            App / Nube (5 / mes)
          </text>
          <rect x="58" y="186" width="48" height="22" rx="6" fill="var(--primary-muted)" stroke="var(--primary-border)" />
          <text x="116" y="201" fontFamily={FONT} fontSize="12" fontWeight="700" fill="var(--primary-text)">
            60 u.m. / año
          </text>

          {/* Barra 2 */}
          <text x="58" y="232" fontFamily={FONT} fontSize="12.5" fontWeight="600" fill="var(--foreground)">
            Entretenimiento (12 / mes)
          </text>
          <rect x="58" y="240" width="96" height="22" rx="6" fill="var(--primary-muted)" stroke="var(--primary-border)" />
          <text x="164" y="255" fontFamily={FONT} fontSize="12" fontWeight="700" fill="var(--primary-text)">
            144 u.m. / año
          </text>

          {/* Barra 3 */}
          <text x="58" y="286" fontFamily={FONT} fontSize="12.5" fontWeight="600" fill="var(--foreground)">
            Gimnasio subutilizado (35 / mes)
          </text>
          <rect x="58" y="294" width="210" height="22" rx="6" fill="rgba(245,158,11,0.25)" stroke="#f59e0b" />
          <text x="278" y="309" fontFamily={FONT} fontSize="12" fontWeight="700" fill="#f59e0b">
            420 u.m. / año
          </text>

          {/* Barra 4 */}
          <text x="58" y="340" fontFamily={FONT} fontSize="12.5" fontWeight="600" fill="var(--foreground)">
            Gasto hormiga (4 × 5 días/semana)
          </text>
          <rect x="58" y="348" width="300" height="24" rx="6" fill="rgba(239,68,68,0.22)" stroke="#ef4444" />
          <text x="366" y="364" fontFamily={FONT} fontSize="12.5" fontWeight="800" fill="#ef4444">
            1,040 / año
          </text>

          {/* Derecha: Línea de tiempo mensual */}
          <rect x="496" y="94" width="388" height="316" rx="16" fill="var(--surface)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="518" y="124" fontFamily={FONT} fontSize="15" fontWeight="800" fill="var(--foreground)">
            Orden temporal en /dashboard/calendar
          </text>
          <text x="518" y="144" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            Evita semanas congestionadas antes de tu día de pago:
          </text>

          {/* Línea de mes Día 1 -> Día 30 */}
          <line x1="526" y1="210" x2="854" y2="210" stroke="var(--border)" strokeWidth="4" strokeLinecap="round" />

          {/* Zona roja días 1-5 */}
          <rect x="524" y="168" width="96" height="30" rx="8" fill="rgba(239,68,68,0.16)" stroke="rgba(239,68,68,0.55)" />
          <text x="572" y="187" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill="#ef4444">
            Días 1–5: Cobros
          </text>
          <circle cx="556" cy="210" r="7" fill="#ef4444" />

          {/* Nómina día 15 */}
          <circle cx="690" cy="210" r="8" fill="#10b981" />
          <rect x="636" y="226" width="108" height="28" rx="8" fill="rgba(16,185,129,0.16)" stroke="rgba(16,185,129,0.55)" />
          <text x="690" y="244" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill="#10b981">
            Día 15: Nómina
          </text>

          {/* Nómina día 30 */}
          <circle cx="844" cy="210" r="8" fill="#10b981" />
          <rect x="760" y="168" width="104" height="28" rx="8" fill="rgba(16,185,129,0.16)" stroke="rgba(16,185,129,0.55)" />
          <text x="812" y="186" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill="#10b981">
            Día 30: Nómina
          </text>

          {/* Salvaguarda HogarIQ */}
          <rect x="518" y="276" width="344" height="112" rx="12" fill="var(--surface-elevated)" stroke="var(--primary-border)" strokeWidth="1.5" />
          <text x="536" y="302" fontFamily={FONT} fontSize="13" fontWeight="800" fill="var(--primary-text)">
            Salvaguardas en /dashboard/commitments
          </text>
          <text x="536" y="324" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            • Periodicidades WEEKLY, MONTHLY y YEARLY
          </text>
          <text x="536" y="346" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            • Si falta saldo, detiene la deducción automática y alerta
          </text>
          <text x="536" y="368" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            • Se descuenta directo en &quot;Disponible Hoy&quot;
          </text>
        </svg>
      );

    case 'gestion-de-deudas':
      return (
        <svg {...sharedSvgProps}>
          <title>{meta.title}</title>
          <rect x="0" y="0" width="920" height="440" rx="18" fill="var(--surface-elevated)" />

          <text x="36" y="42" fontFamily={FONT} fontSize="13" fontWeight="700" fill="var(--primary-text)">
            MÓDULO 06 • ESTRATEGIA DE SALIDA DE DEUDAS
          </text>
          <text x="36" y="68" fontFamily={FONT} fontSize="20" fontWeight="800" fill="var(--foreground)">
            Ciclo de tarjeta sin intereses y Avalancha vs. Bola de Nieve
          </text>

          {/* Barra superior: Ciclo de Tarjeta */}
          <rect x="36" y="88" width="848" height="92" rx="14" fill="var(--surface)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="58" y="114" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill="var(--foreground)">
            Ciclo mensual de Tarjeta de Crédito (evita el pago mínimo)
          </text>
          <line x1="80" y1="148" x2="840" y2="148" stroke="var(--border)" strokeWidth="4" />
          <rect x="490" y="142" width="220" height="12" rx="6" fill="rgba(16,185,129,0.35)" />

          <circle cx="100" cy="148" r="7" fill="var(--foreground-muted)" />
          <text x="100" y="170" textAnchor="middle" fontFamily={FONT} fontSize="11" fill="var(--foreground-muted)">
            Inicio de ciclo
          </text>

          <circle cx="490" cy="148" r="8" fill="var(--primary)" />
          <text x="490" y="132" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill="var(--primary-text)">
            Día de Corte (cutoffDay)
          </text>
          <text x="490" y="170" textAnchor="middle" fontFamily={FONT} fontSize="11" fill="var(--foreground-muted)">
            Cierra el estado de cuenta
          </text>

          <circle cx="710" cy="148" r="8" fill="#10b981" />
          <text x="710" y="132" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill="#10b981">
            Día Límite (paymentDueDay)
          </text>
          <text x="710" y="170" textAnchor="middle" fontFamily={FONT} fontSize="11" fill="#10b981">
            Paga total facturado = 0% interés
          </text>

          {/* Comparativa Avalancha vs Bola de Nieve */}
          <rect x="36" y="198" width="414" height="148" rx="14" fill="var(--surface)" stroke="var(--primary-border)" strokeWidth="2" />
          <text x="58" y="226" fontFamily={FONT} fontSize="15" fontWeight="800" fill="var(--primary-text)">
            Método Avalancha (AVALANCHE)
          </text>
          <text x="58" y="250" fontFamily={FONT} fontSize="12.5" fontWeight="600" fill="var(--foreground)">
            Prioridad: mayor tasa de interés anual primero
          </text>
          <text x="58" y="274" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            1. Ataca Deuda B (1,200 al 32% anual) → ahorra más intereses
          </text>
          <text x="58" y="296" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            2. Luego suma su cuota a Deuda A (400 al 14% anual)
          </text>
          <text x="58" y="328" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill="#10b981">
            Ideal para minimizar el costo financiero total
          </text>

          <rect x="470" y="198" width="414" height="148" rx="14" fill="var(--surface)" stroke="var(--border)" strokeWidth="2" />
          <text x="492" y="226" fontFamily={FONT} fontSize="15" fontWeight="800" fill="var(--foreground)">
            Método Bola de Nieve (SNOWBALL)
          </text>
          <text x="492" y="250" fontFamily={FONT} fontSize="12.5" fontWeight="600" fill="var(--foreground)">
            Prioridad: menor saldo pendiente primero
          </text>
          <text x="492" y="274" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            1. Liquida rápido Deuda A (400) → victoria temprana
          </text>
          <text x="492" y="296" fontFamily={FONT} fontSize="12" fill="var(--foreground-muted)">
            2. Vuelca toda la cuota liberada hacia Deuda B (1,200)
          </text>
          <text x="492" y="328" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill="var(--primary-text)">
            Ideal para mantener disciplina y motivación
          </text>

          {/* Nota PayDebtModal */}
          <rect x="36" y="362" width="848" height="52" rx="12" fill="var(--primary-muted)" stroke="var(--primary-border)" strokeWidth="1.5" />
          <text x="58" y="384" fontFamily={FONT} fontSize="12.5" fontWeight="800" fill="var(--primary-text)">
            Regla clave en PayDebtModal (/dashboard/commitments):
          </text>
          <text x="58" y="403" fontFamily={FONT} fontSize="12" fill="var(--foreground)">
            Si ya registraste cada compra de la tarjeta como gasto del mes, desmarca &quot;Descontar de cuenta&quot; y usa Transferir para no duplicar gastos.
          </text>
        </svg>
      );

    case 'finanzas-familiares-y-educacion-infantil':
      return (
        <svg {...sharedSvgProps}>
          <title>{meta.title}</title>
          <rect x="0" y="0" width="920" height="440" rx="18" fill="var(--surface-elevated)" />

          <text x="36" y="42" fontFamily={FONT} fontSize="13" fontWeight="700" fill="var(--primary-text)">
            MÓDULO 07 • HOGAR COLABORATIVO EN /dashboard/family
          </text>
          <text x="36" y="68" fontFamily={FONT} fontSize="20" fontWeight="800" fill="var(--foreground)">
            Acuerdos entre adultos (Split 50/50) y circuito Mi Alcancía
          </text>

          {/* Circuito superior: Adultos */}
          <rect x="36" y="92" width="848" height="142" rx="16" fill="var(--surface)" stroke="var(--primary-border)" strokeWidth="1.5" />
          <text x="58" y="118" fontFamily={FONT} fontSize="14" fontWeight="800" fill="var(--primary-text)">
            1. Colaboración entre adultos — Roles y gastos compartidos
          </text>

          <rect x="58" y="134" width="218" height="80" rx="12" fill="var(--surface-elevated)" stroke="var(--border)" />
          <text x="74" y="158" fontFamily={FONT} fontSize="13" fontWeight="800" fill="var(--foreground)">
            Roles por permiso
          </text>
          <text x="74" y="178" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            ADMIN • COLLABORATOR
          </text>
          <text x="74" y="196" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            VIEWER (solo lectura)
          </text>

          <text x="296" y="180" textAnchor="middle" fontFamily={FONT} fontSize="22" fontWeight="800" fill="var(--primary)">
            →
          </text>

          <rect x="316" y="134" width="256" height="80" rx="12" fill="var(--primary-muted)" stroke="var(--primary-border)" />
          <text x="332" y="158" fontFamily={FONT} fontSize="13" fontWeight="800" fill="var(--primary-text)">
            Etiqueta 50/50 en Express
          </text>
          <text x="332" y="178" fontFamily={FONT} fontSize="12" fill="var(--foreground)">
            &quot;Supermercado 80 tarjeta 50/50&quot;
          </text>
          <text x="332" y="196" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            Reparto equitativo entre adultos
          </text>

          <text x="592" y="180" textAnchor="middle" fontFamily={FONT} fontSize="22" fontWeight="800" fill="var(--primary)">
            →
          </text>

          <rect x="612" y="134" width="250" height="80" rx="12" fill="var(--surface-elevated)" stroke="rgba(16,185,129,0.55)" />
          <text x="628" y="158" fontFamily={FONT} fontSize="13" fontWeight="800" fill="#10b981">
            Liquidación Split
          </text>
          <text x="628" y="178" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            Balance neto exacto en /family
          </text>
          <text x="628" y="196" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            Liquidación con transferencia opcional
          </text>

          {/* Circuito inferior: Educación infantil */}
          <rect x="36" y="252" width="848" height="160" rx="16" fill="var(--surface)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="58" y="278" fontFamily={FONT} fontSize="14" fontWeight="800" fill="var(--foreground)">
            2. Educación financiera infantil — Control parental y Mi Alcancía (DEPENDENT)
          </text>

          <rect x="58" y="294" width="248" height="96" rx="12" fill="var(--surface-elevated)" stroke="var(--border)" />
          <text x="74" y="318" fontFamily={FONT} fontSize="13" fontWeight="800" fill="var(--foreground)">
            Tutor define reglas
          </text>
          <text x="74" y="338" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            • Máximo por compra
          </text>
          <text x="74" y="356" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            • Límite diario y botón Pausar
          </text>
          <text x="74" y="374" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            • Mesada periódica persistida
          </text>

          <text x="328" y="346" textAnchor="middle" fontFamily={FONT} fontSize="22" fontWeight="800" fill="var(--primary)">
            →
          </text>

          <rect x="350" y="294" width="252" height="96" rx="12" fill="var(--primary-muted)" stroke="var(--primary-border)" />
          <text x="366" y="318" fontFamily={FONT} fontSize="13" fontWeight="800" fill="var(--primary-text)">
            Vista &quot;Mi Alcancía&quot;
          </text>
          <text x="366" y="338" fontFamily={FONT} fontSize="11.5" fill="var(--foreground)">
            • Disponible vs. Guardado
          </text>
          <text x="366" y="356" fontFamily={FONT} fontSize="11.5" fill="var(--foreground)">
            • Barra de límite diario
          </text>
          <text x="366" y="374" fontFamily={FONT} fontSize="11.5" fill="var(--foreground)">
            • Objetivos de ahorro propios
          </text>

          <text x="624" y="346" textAnchor="middle" fontFamily={FONT} fontSize="22" fontWeight="800" fill="var(--primary)">
            →
          </text>

          <rect x="646" y="294" width="216" height="96" rx="12" fill="var(--surface-elevated)" stroke="var(--border)" />
          <text x="662" y="318" fontFamily={FONT} fontSize="13" fontWeight="800" fill="var(--foreground)">
            Hábitos seguros
          </text>
          <text x="662" y="338" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            Aprende a decidir entre
          </text>
          <text x="662" y="356" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            deseos y metas con
          </text>
          <text x="662" y="374" fontFamily={FONT} fontSize="11.5" fill="#10b981" fontWeight="700">
            montos pequeños supervisados
          </text>
        </svg>
      );

    case 'patrimonio-proyeccion-y-privacidad':
    default:
      return (
        <svg {...sharedSvgProps}>
          <title>{meta?.title ?? 'Patrimonio neto y ecosistema HogarIQ'}</title>
          <rect x="0" y="0" width="920" height="440" rx="18" fill="var(--surface-elevated)" />

          <text x="36" y="42" fontFamily={FONT} fontSize="13" fontWeight="700" fill="var(--primary-text)">
            MÓDULO 08 • VISIÓN PATRIMONIAL Y SOBERANÍA DIGITAL
          </text>
          <text x="36" y="68" fontFamily={FONT} fontSize="20" fontWeight="800" fill="var(--foreground)">
            Balanza Patrimonial y mapa completo del ecosistema HogarIQ
          </text>

          {/* Balanza superior */}
          <rect x="36" y="92" width="260" height="114" rx="14" fill="var(--surface)" stroke="rgba(16,185,129,0.55)" strokeWidth="2" />
          <text x="56" y="118" fontFamily={FONT} fontSize="12" fontWeight="800" fill="#10b981">
            TOTAL DE ACTIVOS
          </text>
          <text x="56" y="144" fontFamily={FONT} fontSize="13" fontWeight="700" fill="var(--foreground)">
            Líquidos + Fijos / Inversión
          </text>
          <text x="56" y="166" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            Cuentas, inmueble, vehículo,
          </text>
          <text x="56" y="184" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            inversiones y valoraciones
          </text>

          <text x="316" y="156" textAnchor="middle" fontFamily={FONT} fontSize="28" fontWeight="800" fill="var(--foreground-muted)">
            −
          </text>

          <rect x="336" y="92" width="248" height="114" rx="14" fill="var(--surface)" stroke="rgba(239,68,68,0.5)" strokeWidth="2" />
          <text x="356" y="118" fontFamily={FONT} fontSize="12" fontWeight="800" fill="#ef4444">
            TOTAL DE PASIVOS
          </text>
          <text x="356" y="144" fontFamily={FONT} fontSize="13" fontWeight="700" fill="var(--foreground)">
            Todas tus obligaciones
          </text>
          <text x="356" y="166" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            Tarjetas, préstamos personales,
          </text>
          <text x="356" y="184" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            deudas vehiculares o hipotecas
          </text>

          <text x="604" y="156" textAnchor="middle" fontFamily={FONT} fontSize="28" fontWeight="800" fill="var(--primary)">
            =
          </text>

          <rect x="624" y="92" width="260" height="114" rx="14" fill="var(--primary-muted)" stroke="var(--primary)" strokeWidth="2" />
          <text x="644" y="118" fontFamily={FONT} fontSize="12" fontWeight="800" fill="var(--primary-text)">
            PATRIMONIO NETO REAL
          </text>
          <text x="644" y="144" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill="var(--foreground)">
            Riqueza libre de deuda
          </text>
          <text x="644" y="166" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            + Ratio de Solvencia (Act / Pas)
          </text>
          <text x="644" y="184" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            + Ratio Deuda / Activo
          </text>

          {/* Mapa de 4 rutas finales */}
          <text x="36" y="236" fontFamily={FONT} fontSize="14" fontWeight="800" fill="var(--foreground)">
            Mapa exacto de herramientas en HogarIQ:
          </text>

          <rect x="36" y="252" width="198" height="156" rx="14" fill="var(--surface)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="52" y="278" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill="var(--primary-text)">
            /dashboard/patrimony
          </text>
          <text x="52" y="302" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill="var(--foreground)">
            Patrimonio Neto
          </text>
          <text x="52" y="326" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            Activos, deudas ligadas
          </text>
          <text x="52" y="346" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            e historial de valoración
          </text>
          <text x="52" y="366" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            (netEquity real).
          </text>

          <rect x="252" y="252" width="198" height="156" rx="14" fill="var(--surface)" stroke="var(--primary-border)" strokeWidth="2" />
          <text x="268" y="278" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill="var(--primary-text)">
            /dashboard
          </text>
          <text x="268" y="302" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill="var(--foreground)">
            Simulador What-If
          </text>
          <text x="268" y="326" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            Recorte 0–40%, ingreso
          </text>
          <text x="268" y="346" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            extra, Runway y Salud
          </text>
          <text x="268" y="366" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            Financiera (/100).
          </text>

          <rect x="468" y="252" width="198" height="156" rx="14" fill="var(--surface)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="484" y="278" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill="var(--primary-text)">
            /dashboard/reports
          </text>
          <text x="484" y="302" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill="var(--foreground)">
            Reportes 30–60d
          </text>
          <text x="484" y="326" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            Distribución por gasto,
          </text>
          <text x="484" y="346" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            proyección de flujo y
          </text>
          <text x="484" y="366" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            exportación CSV / PDF.
          </text>

          <rect x="684" y="252" width="200" height="156" rx="14" fill="var(--surface)" stroke="rgba(16,185,129,0.55)" strokeWidth="1.5" />
          <text x="700" y="278" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill="#10b981">
            /privacy y Perfil
          </text>
          <text x="700" y="302" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill="var(--foreground)">
            Soberanía de Datos
          </text>
          <text x="700" y="326" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            App Passwords IMAP,
          </text>
          <text x="700" y="346" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            respaldo portable JSON
          </text>
          <text x="700" y="366" fontFamily={FONT} fontSize="11.5" fill="var(--foreground-muted)">
            y baja definitiva.
          </text>
        </svg>
      );
  }
}
