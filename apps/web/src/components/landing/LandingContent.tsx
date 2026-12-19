'use client';

import React, { useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Download,
  EyeOff,
  Gauge,
  GraduationCap,
  Headphones,
  Landmark,
  LayoutDashboard,
  Lock,
  LogIn,
  PiggyBank,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import Logo from '@/components/Logo';

interface CapabilityCard {
  id: string;
  title: string;
  badge: string;
  description: string;
  routeHint: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

interface CourseModulePreview {
  order: string;
  slug: string;
  title: string;
  focus: string;
  durationMinutes: number;
  audioMinutes: number;
  level: string;
  imageSrc: string;
}

const CAPABILITIES: CapabilityCard[] = [
  {
    id: 'cuentas',
    title: 'Cuentas y Nómina Automática',
    badge: '6 tipos de cuenta',
    description:
      'Centraliza efectivo (CASH), cuentas bancarias (BANK_ACCOUNT), nómina (PAYROLL), ahorros (SAVINGS), tarjetas (CREDIT_CARD) e inversiones (INVESTMENT). Configura depósitos quincenales o mensuales y opera con 11 divisas en la web (12 en servidor).',
    routeHint: '/dashboard',
    icon: Wallet,
  },
  {
    id: 'disponible-hoy',
    title: 'Disponible Hoy y Presupuestos',
    badge: 'Margen diario real',
    description:
      'Calcula tu Disponible Hoy descontando compromisos pendientes del saldo líquido entre los días restantes del mes, con estados Saludable, Ajustado y Atención. Controla límites mensuales por categoría y margen diario.',
    routeHint: '/dashboard/budgets',
    icon: Gauge,
  },
  {
    id: 'entrada-ocr',
    title: 'Entrada Rápida, OCR Local y CSV',
    badge: 'Auditoría completa',
    description:
      'Registra movimientos en lenguaje natural mediante reglas deterministas, extrae datos de recibos con OCR local (tesseract.js) o importa extractos CSV. Cada edición o anulación conserva historial con motivo obligatorio.',
    routeHint: '/dashboard',
    icon: ScanLine,
  },
  {
    id: 'metas-alcancia',
    title: 'Metas de Ahorro y Mi Alcancía',
    badge: 'Ahorro separado',
    description:
      'Define metas de ahorro con monto y fecha objetivo vinculadas a tus cuentas reales sin mezclarlas con el gasto operativo. Las cuentas infantiles cuentan con la experiencia dedicada Mi Alcancía.',
    routeHint: '/dashboard/budgets',
    icon: PiggyBank,
  },
  {
    id: 'deudas-suscripciones',
    title: 'Deudas y Suscripciones',
    badge: 'Avalancha y Bola de Nieve',
    description:
      'Planifica el pago de deudas con estrategias Avalancha, Bola de Nieve o Personalizada, fechas de corte y alertas. Gestiona suscripciones semanales, mensuales o anuales con cobro automático y salvaguarda de fondos insuficientes.',
    routeHint: '/dashboard/commitments',
    icon: CreditCard,
  },
  {
    id: 'familia-parental',
    title: 'Colaboración Familiar y Control Parental',
    badge: 'Split 50/50',
    description:
      'Invita miembros al hogar con roles ADMIN, COLLABORATOR, VIEWER y DEPENDENT. Divide gastos compartidos 50/50 entre adultos y supervisa cuentas infantiles con límites diarios, mesadas, bloqueo de categorías y pausa.',
    routeHint: '/dashboard/family',
    icon: Users,
  },
  {
    id: 'patrimonio-simulador',
    title: 'Patrimonio, Proyección y Simulador',
    badge: 'Escenarios What-If',
    description:
      'Registra activos y pasivos vinculados para conocer tu patrimonio neto en /dashboard/patrimony. Evalúa proyecciones a 30–60 días y usa el Simulador de Escenarios ("What-If") en /dashboard; exporta CSV o PDF en /dashboard/reports.',
    routeHint: '/dashboard/patrimony',
    icon: TrendingUp,
  },
  {
    id: 'offline-imap',
    title: 'Resiliencia Offline e IMAP Cifrado',
    badge: 'Tiempo real',
    description:
      'Continúa registrando movimientos sin conexión mediante la cola local (localStorage) que sincroniza al recuperar la red. Recibe actualizaciones en tiempo real y vincula correo bancario IMAP con credenciales cifradas.',
    routeHint: '/dashboard/calendar',
    icon: RefreshCw,
  },
];

const COURSE_MODULES: CourseModulePreview[] = [
  {
    order: '01',
    slug: 'diagnostico-y-cuentas',
    title: 'Diagnóstico financiero y estructura de cuentas del hogar',
    focus: 'Liquidez vs. crédito, cuentas reales y moneda base',
    durationMinutes: 25,
    audioMinutes: 7,
    level: 'Inicial',
    imageSrc: '/images/curso/guias/01-diagnostico-y-cuentas.webp',
  },
  {
    order: '02',
    slug: 'registro-de-movimientos',
    title: 'Registro inteligente de movimientos y control del flujo diario',
    focus: 'Entrada rápida, OCR de recibos, CSV y conciliación',
    durationMinutes: 25,
    audioMinutes: 7,
    level: 'Inicial',
    imageSrc: '/images/curso/guias/02-registro-de-movimientos.webp',
  },
  {
    order: '03',
    slug: 'presupuestos-y-disponible-hoy',
    title: 'Presupuestos realistas y "Disponible Hoy"',
    focus: 'Gastos fijos, variables, margen diario y alertas',
    durationMinutes: 30,
    audioMinutes: 7,
    level: 'Intermedio',
    imageSrc: '/images/curso/guias/03-presupuestos-y-disponible-hoy.webp',
  },
  {
    order: '04',
    slug: 'fondo-de-emergencia-y-metas',
    title: 'Fondo de emergencia y metas de ahorro compartidas',
    focus: 'Reserva de liquidez y aportes con fecha objetivo',
    durationMinutes: 25,
    audioMinutes: 7,
    level: 'Intermedio',
    imageSrc: '/images/curso/guias/04-fondo-de-emergencia-y-metas.webp',
  },
  {
    order: '05',
    slug: 'suscripciones-y-calendario',
    title: 'Suscripciones, gastos hormiga y calendario financiero',
    focus: 'Pagos recurrentes, cobro automático y calendario mensual',
    durationMinutes: 25,
    audioMinutes: 7,
    level: 'Intermedio',
    imageSrc: '/images/curso/guias/05-suscripciones-y-calendario.webp',
  },
  {
    order: '06',
    slug: 'gestion-de-deudas',
    title: 'Gestión de deudas y estrategias de salida (Avalancha y Bola de Nieve)',
    focus: 'Métodos Avalancha y Bola de Nieve, corte y pago',
    durationMinutes: 30,
    audioMinutes: 7,
    level: 'Intermedio',
    imageSrc: '/images/curso/guias/06-gestion-de-deudas.webp',
  },
  {
    order: '07',
    slug: 'finanzas-familiares-y-educacion-infantil',
    title: 'Finanzas en pareja, familia y educación financiera infantil',
    focus: 'Roles del hogar, Split 50/50 y control parental',
    durationMinutes: 30,
    audioMinutes: 7,
    level: 'Avanzado',
    imageSrc: '/images/curso/guias/07-finanzas-familiares-y-educacion-infantil.webp',
  },
  {
    order: '08',
    slug: 'patrimonio-proyeccion-y-privacidad',
    title: 'Patrimonio neto, proyección de liquidez y soberanía de datos',
    focus: 'Balance neto, Simulador What-If, reportes y privacidad',
    durationMinutes: 30,
    audioMinutes: 8,
    level: 'Avanzado',
    imageSrc: '/images/curso/guias/08-patrimonio-proyeccion-y-privacidad.webp',
  },
];

function subscribeToStorage(callback: () => void) {
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}

function getSessionSnapshot(): boolean {
  try {
    return Boolean(localStorage.getItem('hogariq_token'));
  } catch {
    return false;
  }
}

function getServerSessionSnapshot(): boolean {
  return false;
}

export default function LandingContent() {
  const hasSession = useSyncExternalStore(
    subscribeToStorage,
    getSessionSnapshot,
    getServerSessionSnapshot
  );

  const totalCourseMinutes = COURSE_MODULES.reduce((acc, mod) => acc + mod.durationMinutes, 0);
  const totalAudioMinutes = COURSE_MODULES.reduce((acc, mod) => acc + mod.audioMinutes, 0);

  return (
    <main className="flex-1 flex flex-col">
      {/* Hero Section */}
      <section
        className="relative overflow-hidden border-b"
        style={{
          borderColor: 'var(--border)',
          backgroundImage: 'var(--ambient-top)',
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy & CTAs */}
            <div className="lg:col-span-7 space-y-6">
              <div
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--primary-muted)',
                  borderColor: 'var(--primary-border)',
                  color: 'var(--primary-text)',
                }}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={1.9} />
                <span>Método Práctico para Personas y Familias</span>
              </div>

              <h1
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12]"
                style={{ color: 'var(--foreground)' }}
              >
                Domina las finanzas de tu hogar con claridad, método y privacidad
              </h1>

              <p
                className="text-base sm:text-lg leading-relaxed max-w-2xl"
                style={{ color: 'var(--foreground-muted)' }}
              >
                Aprende a ordenar tus cuentas, calcular tu margen diario real con{' '}
                <strong style={{ color: 'var(--foreground)' }}>Disponible Hoy</strong>, salir de deudas y
                construir patrimonio familiar con un curso gratuito de 8 módulos respaldado por organismos
                internacionales y aplicado paso a paso en HogarIQ.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                <Link
                  href="/curso"
                  className="glow-button inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-bold shadow-sm"
                >
                  <BookOpen className="w-4 h-4 shrink-0" strokeWidth={2} />
                  <span>Explorar el Curso Gratuito</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
                </Link>

                <Link
                  href={hasSession ? '/dashboard' : '/login'}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-semibold border transition-colors"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground)',
                  }}
                >
                  {hasSession ? (
                    <>
                      <LayoutDashboard className="w-4 h-4 shrink-0" strokeWidth={1.9} />
                      <span>Ir al Dashboard</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4 shrink-0" strokeWidth={1.9} />
                      <span>Iniciar Sesión / Crear Hogar</span>
                    </>
                  )}
                </Link>
              </div>

              <div
                className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium"
                style={{ color: 'var(--foreground-subtle)' }}
              >
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <CheckCircle2 className="w-4 h-4 text-[var(--success)]" strokeWidth={1.9} />
                  8 módulos ({totalCourseMinutes} min + {totalAudioMinutes} min audio)
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <CheckCircle2 className="w-4 h-4 text-[var(--success)]" strokeWidth={1.9} />
                  Guías visuales + Modo Presentación
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[var(--success)]" strokeWidth={1.9} />
                  11 divisas y privacidad garantizada
                </span>
              </div>
            </div>

            {/* Hero Visual Card: Resumen Operativo */}
            <div className="lg:col-span-5">
              <div className="mint-card p-6 sm:p-7 space-y-5">
                <div className="flex items-center justify-between gap-3 pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center border"
                      style={{
                        backgroundColor: 'var(--primary-muted)',
                        borderColor: 'var(--primary-border)',
                        color: 'var(--primary)',
                      }}
                    >
                      <Gauge className="w-5 h-5" strokeWidth={1.9} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--foreground-subtle)' }}>
                        Panel en HogarIQ
                      </p>
                      <h2 className="text-sm font-bold" style={{ color: 'var(--foreground)' }}>
                        Disponible Hoy
                      </h2>
                    </div>
                  </div>
                  <span
                    className="px-2.5 py-1 rounded-full text-xs font-semibold border"
                    style={{
                      backgroundColor: 'var(--primary-muted)',
                      borderColor: 'var(--primary-border)',
                      color: 'var(--primary-text)',
                    }}
                  >
                    Saludable
                  </span>
                </div>

                <div className="space-y-3">
                  <div
                    className="p-4 rounded-xl border space-y-1.5"
                    style={{
                      backgroundColor: 'var(--surface-elevated)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    <div className="flex items-center justify-between text-xs" style={{ color: 'var(--foreground-muted)' }}>
                      <span>Fórmula de liquidez diaria</span>
                      <span className="tabular-nums font-semibold" style={{ color: 'var(--primary-text)' }}>
                        Saludable / Ajustado / Atención
                      </span>
                    </div>
                    <p className="text-sm font-semibold tabular-nums" style={{ color: 'var(--foreground)' }}>
                      (Saldo líquido − Compromisos del mes) ÷ Días restantes
                    </p>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--foreground-subtle)' }}>
                      Conoce cuánto puedes gastar hoy sin comprometer tus pagos fijos ni tus metas de ahorro.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div
                      className="p-3.5 rounded-xl border space-y-1"
                      style={{
                        backgroundColor: 'var(--surface-elevated)',
                        borderColor: 'var(--border)',
                      }}
                    >
                      <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--foreground-subtle)' }}>
                        <GraduationCap className="w-3.5 h-3.5 text-[var(--primary)]" strokeWidth={1.9} />
                        <span>Curso guiado</span>
                      </div>
                      <p className="text-lg font-bold tabular-nums" style={{ color: 'var(--foreground)' }}>
                        8 Módulos
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--foreground-muted)' }}>
                        Audio, guías visuales y quiz
                      </p>
                    </div>

                    <div
                      className="p-3.5 rounded-xl border space-y-1"
                      style={{
                        backgroundColor: 'var(--surface-elevated)',
                        borderColor: 'var(--border)',
                      }}
                    >
                      <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--foreground-subtle)' }}>
                        <Landmark className="w-3.5 h-3.5 text-[var(--primary)]" strokeWidth={1.9} />
                        <span>Proyección</span>
                      </div>
                      <p className="text-lg font-bold tabular-nums" style={{ color: 'var(--foreground)' }}>
                        30–60 días
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--foreground-muted)' }}>
                        Con Simulador What-If
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  className="pt-3 border-t flex items-center justify-between text-xs"
                  style={{ borderColor: 'var(--border)', color: 'var(--foreground-muted)' }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[var(--primary)]" strokeWidth={1.9} />
                    PBKDF2-SHA512 y exportación JSON
                  </span>
                  <Link href="/privacy" className="font-semibold hover:underline" style={{ color: 'var(--primary-text)' }}>
                    Ver privacidad
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sección #como-funciona: Capacidades Reales Verificadas */}
      <section id="como-funciona" className="py-16 sm:py-20 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-3">
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--primary-text)',
              }}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--primary)]" strokeWidth={2} />
              <span>Capacidades Activas en HogarIQ</span>
            </div>
            <h2
              className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight"
              style={{ color: 'var(--foreground)' }}
            >
              Cómo funciona HogarIQ en tu vida financiera diaria
            </h2>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--foreground-muted)' }}>
              Cada módulo de la plataforma responde a una necesidad real de administración personal y familiar,
              sin funciones ficticias ni promesas sin respaldo.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <article key={cap.id} className="mint-card mint-card-hover p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0"
                        style={{
                          backgroundColor: 'var(--primary-muted)',
                          borderColor: 'var(--primary-border)',
                          color: 'var(--primary)',
                        }}
                      >
                        <Icon className="w-5 h-5" strokeWidth={1.85} />
                      </div>
                      <span
                        className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border tabular-nums"
                        style={{
                          backgroundColor: 'var(--surface-elevated)',
                          borderColor: 'var(--border)',
                          color: 'var(--foreground-muted)',
                        }}
                      >
                        {cap.badge}
                      </span>
                    </div>

                    <h3 className="text-base font-bold leading-snug" style={{ color: 'var(--foreground)' }}>
                      {cap.title}
                    </h3>

                    <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--foreground-muted)' }}>
                      {cap.description}
                    </p>
                  </div>

                  <div
                    className="pt-3 border-t flex items-center justify-between text-[11px] font-medium"
                    style={{ borderColor: 'var(--border)', color: 'var(--foreground-subtle)' }}
                  >
                    <span>Ruta: {cap.routeHint}</span>
                    <span style={{ color: 'var(--primary-text)' }}>Activa</span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sección Puente con el Curso (8 Módulos) */}
      <section id="ruta-curso" className="py-16 sm:py-20 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <div
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--primary-muted)',
                  borderColor: 'var(--primary-border)',
                  color: 'var(--primary-text)',
                }}
              >
                <GraduationCap className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Currículo Completo • 3 Etapas • Lectura, Audio y Guías Visuales</span>
              </div>
              <h2
                className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight"
                style={{ color: 'var(--foreground)' }}
              >
                De los conceptos esenciales al dominio patrimonial
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--foreground-muted)' }}>
                Avanza por 3 etapas progresivas con lecciones en español neutro, 16 fuentes
                verificadas, narración en audio con Modo Presentación, ilustraciones e infografías
                SVG descargables, checklists y autoevaluaciones.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/curso#guias-visuales"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border transition-colors"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--foreground)',
                }}
              >
                <Sparkles className="w-4 h-4 text-[var(--primary)]" strokeWidth={1.9} />
                <span>Ver Guías Visuales</span>
              </Link>
              <Link
                href="/curso"
                className="glow-button inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold"
              >
                <span>Abrir Portal del Curso</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {COURSE_MODULES.map((mod) => (
              <Link
                key={mod.slug}
                href={`/curso/${mod.slug}`}
                className="mint-card mint-card-hover overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div
                    className="relative aspect-[16/9] w-full overflow-hidden border-b"
                    style={{
                      backgroundColor: 'var(--surface-elevated)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={mod.imageSrc}
                      alt={`Módulo ${mod.order}: ${mod.title}`}
                      width={1200}
                      height={675}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span
                      className="absolute top-2.5 left-2.5 text-[11px] font-extrabold px-2 py-0.5 rounded-lg border tabular-nums shadow-sm"
                      style={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--primary-border)',
                        color: 'var(--primary-text)',
                      }}
                    >
                      Módulo {mod.order}
                    </span>
                  </div>

                  <div className="p-4 space-y-2">
                    <div
                      className="flex items-center justify-between gap-2 text-[11px] font-medium tabular-nums"
                      style={{ color: 'var(--foreground-subtle)' }}
                    >
                      <span className="inline-flex items-center gap-1">
                        <CalendarClock className="w-3 h-3" strokeWidth={1.8} />
                        {mod.durationMinutes} min
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Headphones className="w-3 h-3 text-[var(--primary)]" strokeWidth={1.9} />
                        Audio ~{mod.audioMinutes} min
                      </span>
                    </div>

                    <h3
                      className="text-sm font-bold leading-snug group-hover:underline"
                      style={{ color: 'var(--foreground)' }}
                    >
                      {mod.title}
                    </h3>

                    <p className="text-xs leading-relaxed" style={{ color: 'var(--foreground-muted)' }}>
                      {mod.focus}
                    </p>
                  </div>
                </div>

                <div
                  className="px-4 py-3 border-t flex items-center justify-between text-xs font-semibold"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <span style={{ color: 'var(--foreground-subtle)' }}>Nivel: {mod.level}</span>
                  <span className="inline-flex items-center gap-1" style={{ color: 'var(--primary-text)' }}>
                    <span>Estudiar</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Sección Privacidad y Soberanía de Datos */}
      <section id="privacidad" className="py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mint-card p-7 sm:p-10 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b" style={{ borderColor: 'var(--border)' }}>
              <div className="max-w-2xl space-y-2.5">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--primary-muted)',
                    borderColor: 'var(--primary-border)',
                    color: 'var(--primary-text)',
                  }}
                >
                  <ShieldCheck className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>Privacidad y Soberanía de Datos</span>
                </div>
                <h2
                  className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight"
                  style={{ color: 'var(--foreground)' }}
                >
                  Tus registros financieros pertenecen únicamente a tu hogar
                </h2>
                <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--foreground-muted)' }}>
                  HogarIQ aplica controles verificables de seguridad y portabilidad para que nunca pierdas el control
                  sobre tu información familiar.
                </p>
              </div>

              <Link
                href="/privacy"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border shrink-0 transition-colors"
                style={{
                  backgroundColor: 'var(--surface-elevated)',
                  borderColor: 'var(--border)',
                  color: 'var(--foreground)',
                }}
              >
                <ShieldCheck className="w-4 h-4 text-[var(--primary)]" strokeWidth={1.9} />
                <span>Política de Privacidad</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div
                className="p-4 rounded-xl border space-y-2"
                style={{ backgroundColor: 'var(--surface-elevated)', borderColor: 'var(--border)' }}
              >
                <Lock className="w-5 h-5 text-[var(--primary)]" strokeWidth={1.85} />
                <h3 className="text-sm font-bold" style={{ color: 'var(--foreground)' }}>
                  Cifrado PBKDF2-SHA512
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--foreground-muted)' }}>
                  Las contraseñas se protegen mediante derivación segura PBKDF2-SHA512 y sesiones autenticadas con JWT.
                </p>
              </div>

              <div
                className="p-4 rounded-xl border space-y-2"
                style={{ backgroundColor: 'var(--surface-elevated)', borderColor: 'var(--border)' }}
              >
                <EyeOff className="w-5 h-5 text-[var(--primary)]" strokeWidth={1.85} />
                <h3 className="text-sm font-bold" style={{ color: 'var(--foreground)' }}>
                  Cero Comercialización
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--foreground-muted)' }}>
                  No vendemos, alquilamos ni compartimos tus movimientos, hábitos o compras con anunciantes ni terceros.
                </p>
              </div>

              <div
                className="p-4 rounded-xl border space-y-2"
                style={{ backgroundColor: 'var(--surface-elevated)', borderColor: 'var(--border)' }}
              >
                <Download className="w-5 h-5 text-[var(--primary)]" strokeWidth={1.85} />
                <h3 className="text-sm font-bold" style={{ color: 'var(--foreground)' }}>
                  Exportación Completa JSON
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--foreground-muted)' }}>
                  Descarga una copia íntegra de tus cuentas, movimientos y presupuestos en formato JSON universal.
                </p>
              </div>

              <div
                className="p-4 rounded-xl border space-y-2"
                style={{ backgroundColor: 'var(--surface-elevated)', borderColor: 'var(--border)' }}
              >
                <Trash2 className="w-5 h-5 text-[var(--danger)]" strokeWidth={1.85} />
                <h3 className="text-sm font-bold" style={{ color: 'var(--foreground)' }}>
                  Eliminación en 1 Clic
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--foreground-muted)' }}>
                  Ejerce tu derecho al olvido desde tu perfil y purga tu cuenta y datos financieros definitivamente.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="mt-auto border-t py-10"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <Logo size="sm" showText={true} />
              <p className="text-xs max-w-md leading-relaxed" style={{ color: 'var(--foreground-muted)' }}>
                Plataforma educativa y operativa para la gestión financiera personal y familiar en español neutro.
              </p>
            </div>

            <nav aria-label="Enlaces del pie de página" className="flex flex-wrap items-center gap-5 text-xs font-semibold">
              <Link href="/curso" className="hover:underline" style={{ color: 'var(--primary-text)' }}>
                Curso Gratuito
              </Link>
              <Link
                href={hasSession ? '/dashboard' : '/login'}
                className="hover:underline"
                style={{ color: 'var(--foreground)' }}
              >
                {hasSession ? 'Ir al Dashboard' : 'Iniciar Sesión'}
              </Link>
              <Link href="/privacy" className="hover:underline" style={{ color: 'var(--foreground-muted)' }}>
                Privacidad y Soberanía
              </Link>
              <a href="#como-funciona" className="hover:underline" style={{ color: 'var(--foreground-muted)' }}>
                Cómo funciona
              </a>
            </nav>
          </div>

          <div
            className="pt-5 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] leading-relaxed"
            style={{ borderColor: 'var(--border)', color: 'var(--foreground-subtle)' }}
          >
            <p>
              <strong>Nota de transparencia:</strong> Todas las capacidades presentadas en esta portada corresponden a
              funciones activas y verificadas en HogarIQ. Cualquier capacidad futura de la hoja de ruta (como modelos de
              lenguaje locales o almacenamiento local avanzado) permanece en estado{' '}
              <span className="font-semibold" style={{ color: 'var(--foreground-muted)' }}>
                [Planificado / En desarrollo]
              </span>{' '}
              y no se presenta como disponible hoy.
            </p>
            <p className="shrink-0 tabular-nums">© 2026 HogarIQ</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
