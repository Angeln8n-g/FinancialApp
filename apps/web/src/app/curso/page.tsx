import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Clock,
  ExternalLink,
  GraduationCap,
  Headphones,
  Layers,
  ListChecks,
  HelpCircle,
  BookMarked,
  Library,
  Compass,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import PublicHeader from '@/components/curso/PublicHeader';
import CourseProgressBar, {
  CourseProgressModuleMeta,
  ModuleStatusBadge,
} from '@/components/curso/CourseProgressBar';
import MarkdownRenderer, { InlineMarkdown } from '@/components/curso/MarkdownRenderer';
import { getAllModuleSummaries, getCourseReferences } from '@/lib/curso';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Curso de Finanzas Personales y del Hogar | HogarIQ',
  description:
    'Aprende a organizar las finanzas de tu hogar paso a paso en 8 módulos prácticos con fuentes verificadas y guías reales en HogarIQ.',
};

function formatRouteLabel(route: string): string {
  const labels: Record<string, string> = {
    '/login': 'Acceso (/login)',
    '/privacy': 'Privacidad (/privacy)',
    '/dashboard': 'Panel Principal (/dashboard)',
    '/dashboard/budgets': 'Presupuestos y Metas (/dashboard/budgets)',
    '/dashboard/commitments': 'Deudas y Suscripciones (/dashboard/commitments)',
    '/dashboard/calendar': 'Calendario (/dashboard/calendar)',
    '/dashboard/family': 'Familia (/dashboard/family)',
    '/dashboard/patrimony': 'Patrimonio (/dashboard/patrimony)',
    '/dashboard/reports': 'Reportes (/dashboard/reports)',
  };
  return labels[route] ?? route;
}

export default function CursoIndexPage() {
  const modules = getAllModuleSummaries();
  const references = getCourseReferences();

  const totalMinutes = modules.reduce((acc, mod) => acc + mod.durationMinutes, 0);
  const totalHoursText = `${Math.floor(totalMinutes / 60)} h ${totalMinutes % 60} min`;
  const totalAudioMinutes = modules.reduce(
    (acc, mod) => acc + (mod.audioDurationMinutes ?? 0),
    0
  );

  const progressMeta: CourseProgressModuleMeta[] = modules.map((mod) => ({
    slug: mod.slug,
    title: mod.title,
    checklistCount: mod.checklist.length,
    quizCount: mod.quiz.length,
  }));

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundColor: 'var(--background)',
        color: 'var(--foreground)',
      }}
    >
      <PublicHeader activeRoute="curso" />

      <main className="flex-1">
        {/* Hero del Curso */}
        <section
          className="border-b py-10 sm:py-14"
          style={{
            backgroundImage: 'var(--ambient-top)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="max-w-3xl space-y-4">
              <div
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border"
                style={{
                  backgroundColor: 'var(--primary-muted)',
                  borderColor: 'var(--primary-border)',
                  color: 'var(--primary-text)',
                }}
              >
                <GraduationCap className="w-4 h-4 shrink-0" strokeWidth={1.9} />
                <span>Currículo práctico en español neutro • Multimoneda</span>
              </div>

              <h1
                className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight leading-tight"
                style={{ color: 'var(--foreground)' }}
              >
                Curso de Finanzas Personales y del Hogar
              </h1>

              <p
                className="text-base sm:text-lg leading-relaxed"
                style={{ color: 'var(--foreground-muted)' }}
              >
                Domina el presupuesto familiar, el margen diario, el fondo de emergencia, la
                salida de deudas y la protección patrimonial mediante 8 módulos guiados con
                ejercicios reales en la aplicación HogarIQ y respaldo de organismos internacionales.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {modules[0] && (
                  <Link
                    href={`/curso/${modules[0].slug}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-95 shadow-sm"
                    style={{
                      backgroundColor: 'var(--primary)',
                      color: 'var(--primary-foreground)',
                    }}
                  >
                    <BookOpen className="w-4 h-4 shrink-0" strokeWidth={2} />
                    <span>Comenzar por el Módulo 1</span>
                    <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
                  </Link>
                )}

                <a
                  href="#glosario"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground)',
                  }}
                >
                  <BookMarked className="w-4 h-4 shrink-0" style={{ color: 'var(--primary)' }} />
                  <span>Glosario y Fuentes</span>
                </a>

                {references.guionesGuia && (
                  <a
                    href="#guiones"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--border)',
                      color: 'var(--foreground)',
                    }}
                  >
                    <Headphones className="w-4 h-4 shrink-0" style={{ color: 'var(--primary)' }} />
                    <span>Guiones de Audio ({totalAudioMinutes} min)</span>
                  </a>
                )}

                {references.guiasVisuales && (
                  <a
                    href="#guias-visuales"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--border)',
                      color: 'var(--foreground)',
                    }}
                  >
                    <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--primary)' }} />
                    <span>Guías Visuales y Presentación</span>
                  </a>
                )}
              </div>
            </div>

            {/* Métricas rápidas */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              <div
                className="rounded-2xl border p-4"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  boxShadow: 'var(--card-shadow)',
                }}
              >
                <div className="flex items-center gap-2 text-xs font-medium mb-1" style={{ color: 'var(--foreground-muted)' }}>
                  <Layers className="w-4 h-4" style={{ color: 'var(--primary)' }} />
                  <span>Módulos</span>
                </div>
                <p className="text-xl font-extrabold tabular-nums" style={{ color: 'var(--foreground)' }}>
                  {modules.length} módulos
                </p>
              </div>

              <div
                className="rounded-2xl border p-4"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  boxShadow: 'var(--card-shadow)',
                }}
              >
                <div className="flex items-center gap-2 text-xs font-medium mb-1" style={{ color: 'var(--foreground-muted)' }}>
                  <Clock className="w-4 h-4" style={{ color: 'var(--primary)' }} />
                  <span>Duración total</span>
                </div>
                <p className="text-xl font-extrabold tabular-nums" style={{ color: 'var(--foreground)' }}>
                  {totalHoursText}
                </p>
              </div>

              <div
                className="rounded-2xl border p-4"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  boxShadow: 'var(--card-shadow)',
                }}
              >
                <div className="flex items-center gap-2 text-xs font-medium mb-1" style={{ color: 'var(--foreground-muted)' }}>
                  <ListChecks className="w-4 h-4" style={{ color: 'var(--primary)' }} />
                  <span>Práctica guiada</span>
                </div>
                <p className="text-xl font-extrabold tabular-nums" style={{ color: 'var(--foreground)' }}>
                  {modules.reduce((acc, m) => acc + m.checklist.length, 0)} pasos
                </p>
              </div>

              <div
                className="rounded-2xl border p-4"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  boxShadow: 'var(--card-shadow)',
                }}
              >
                <div className="flex items-center gap-2 text-xs font-medium mb-1" style={{ color: 'var(--foreground-muted)' }}>
                  <HelpCircle className="w-4 h-4" style={{ color: 'var(--primary)' }} />
                  <span>Autoevaluaciones</span>
                </div>
                <p className="text-xl font-extrabold tabular-nums" style={{ color: 'var(--foreground)' }}>
                  {modules.reduce((acc, m) => acc + m.quiz.length, 0)} preguntas
                </p>
              </div>
            </div>

            {/* Barra de progreso global */}
            <CourseProgressBar modules={progressMeta} />
          </div>
        </section>

        {/* Listado de Módulos */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2
                className="font-display text-2xl font-bold tracking-tight"
                style={{ color: 'var(--foreground)' }}
              >
                Ruta de aprendizaje paso a paso
              </h2>
              <p className="text-sm mt-1" style={{ color: 'var(--foreground-muted)' }}>
                Cada módulo incluye teoría financiera respaldada, guion de audio con Modo
                Presentación, guía visual SVG, práctica real en HogarIQ, checklist interactivo y
                autoevaluación con explicaciones.
              </p>
            </div>
            <span
              className="text-xs font-medium"
              style={{ color: 'var(--foreground-subtle)' }}
            >
              Los enlaces a <code className="font-mono">/dashboard</code> abren la aplicación HogarIQ
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {modules.map((mod) => {
              const metaForBadge: CourseProgressModuleMeta = {
                slug: mod.slug,
                title: mod.title,
                checklistCount: mod.checklist.length,
                quizCount: mod.quiz.length,
              };

              return (
                <article
                  key={mod.slug}
                  className="rounded-2xl border p-5 sm:p-6 flex flex-col justify-between gap-5 transition-colors"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    boxShadow: 'var(--card-shadow)',
                  }}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span
                          className="px-2.5 py-0.5 rounded-lg text-xs font-bold tabular-nums border"
                          style={{
                            backgroundColor: 'var(--primary-muted)',
                            borderColor: 'var(--primary-border)',
                            color: 'var(--primary-text)',
                          }}
                        >
                          Módulo {mod.id}
                        </span>
                        <span
                          className="px-2.5 py-0.5 rounded-lg text-xs font-medium border"
                          style={{
                            backgroundColor: 'var(--surface-elevated)',
                            borderColor: 'var(--border)',
                            color: 'var(--foreground-muted)',
                          }}
                        >
                          {mod.level}
                        </span>
                      </div>

                      <ModuleStatusBadge meta={metaForBadge} />
                    </div>

                    <div>
                      <h3
                        className="font-display text-lg sm:text-xl font-bold leading-snug"
                        style={{ color: 'var(--foreground)' }}
                      >
                        <Link
                          href={`/curso/${mod.slug}`}
                          className="hover:underline underline-offset-4"
                        >
                          <InlineMarkdown text={mod.title} disableLinks={true} />
                        </Link>
                      </h3>
                      {mod.subtitle && (
                        <p
                          className="text-sm mt-1.5 leading-relaxed"
                          style={{ color: 'var(--foreground-muted)' }}
                        >
                          <InlineMarkdown text={mod.subtitle} disableLinks={true} />
                        </p>
                      )}
                    </div>

                    {mod.objectives.length > 0 && (
                      <ul
                        className="space-y-1 text-xs leading-relaxed pt-1"
                        style={{ color: 'var(--foreground-muted)' }}
                      >
                        {mod.objectives.slice(0, 2).map((obj, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span
                              className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                              style={{ backgroundColor: 'var(--primary)' }}
                            />
                            <span className="line-clamp-2">
                              <InlineMarkdown text={obj} disableLinks={true} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {mod.hogariqRoutes.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {mod.hogariqRoutes.map((route) => {
                          const isDashboard = route.startsWith('/dashboard');
                          return (
                            <Link
                              key={route}
                              href={route}
                              title={
                                isDashboard
                                  ? `Abrir en HogarIQ App (${route})`
                                  : `Ir a ${route}`
                              }
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border transition-opacity hover:opacity-85"
                              style={{
                                backgroundColor: 'var(--surface-elevated)',
                                borderColor: 'var(--border)',
                                color: 'var(--foreground-muted)',
                              }}
                            >
                              <span>{formatRouteLabel(route)}</span>
                              {isDashboard && (
                                <ExternalLink
                                  className="w-2.5 h-2.5 shrink-0"
                                  style={{ color: 'var(--primary)' }}
                                />
                              )}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div
                    className="pt-4 border-t flex items-center justify-between gap-3 flex-wrap"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <div
                      className="flex items-center gap-3 text-xs tabular-nums"
                      style={{ color: 'var(--foreground-muted)' }}
                    >
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                        {mod.durationMinutes} min
                      </span>
                      {mod.audioDurationMinutes !== null && (
                        <span className="inline-flex items-center gap-1">
                          <Headphones className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                          Audio ~{mod.audioDurationMinutes} min
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                        Guía visual
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <ListChecks className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                        {mod.checklist.length} pasos
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <HelpCircle className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                        {mod.quiz.length} preguntas
                      </span>
                    </div>

                    <Link
                      href={`/curso/${mod.slug}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-opacity hover:opacity-90"
                      style={{
                        backgroundColor: 'var(--primary)',
                        color: 'var(--primary-foreground)',
                      }}
                    >
                      <span>Estudiar módulo</span>
                      <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Material de Referencia del Curso (Guías Visuales, Guiones, Glosario, Fuentes y Guía) */}
        {(references.guiasVisuales ||
          references.guionesGuia ||
          references.glosario ||
          references.fuentes ||
          references.readme) && (
          <section
            className="border-t py-10 sm:py-12"
            style={{ borderColor: 'var(--border)' }}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
              <div>
                <h2
                  className="font-display text-2xl font-bold tracking-tight"
                  style={{ color: 'var(--foreground)' }}
                >
                  Biblioteca de referencia del curso
                </h2>
                <p className="text-sm mt-1" style={{ color: 'var(--foreground-muted)' }}>
                  Consulta en cualquier momento el glosario en español neutro, las fuentes
                  institucionales verificadas y la guía metodológica.
                </p>
              </div>

              <div className="space-y-4">
                {references.guiasVisuales && (
                  <details
                    id="guias-visuales"
                    className="rounded-2xl border p-5 sm:p-6 scroll-mt-24 group"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--border)',
                      boxShadow: 'var(--card-shadow)',
                    }}
                  >
                    <summary className="flex items-center justify-between gap-3 cursor-pointer list-none">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: 'var(--primary-muted)',
                            borderColor: 'var(--primary-border)',
                            color: 'var(--primary)',
                          }}
                        >
                          <Sparkles className="w-4 h-4" strokeWidth={1.9} />
                        </div>
                        <div>
                          <h3
                            className="font-display text-base sm:text-lg font-bold"
                            style={{ color: 'var(--foreground)' }}
                          >
                            {references.guiasVisuales.title}
                          </h3>
                          <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
                            8 infografías SVG adaptables a los 5 temas y visor sincronizado con el audio
                          </p>
                        </div>
                      </div>
                      <span
                        className="text-xs font-semibold px-3 py-1 rounded-full border"
                        style={{
                          backgroundColor: 'var(--surface-elevated)',
                          borderColor: 'var(--border)',
                          color: 'var(--primary-text)',
                        }}
                      >
                        Desplegar guías visuales
                      </span>
                    </summary>

                    <div
                      className="mt-5 pt-5 border-t"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <MarkdownRenderer
                        markdown={references.guiasVisuales.contentMarkdown}
                        skipFirstH1={true}
                        citationHrefBase="#fuentes"
                      />
                    </div>
                  </details>
                )}

                {references.guionesGuia && (
                  <details
                    id="guiones"
                    className="rounded-2xl border p-5 sm:p-6 scroll-mt-24 group"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--border)',
                      boxShadow: 'var(--card-shadow)',
                    }}
                  >
                    <summary className="flex items-center justify-between gap-3 cursor-pointer list-none">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: 'var(--primary-muted)',
                            borderColor: 'var(--primary-border)',
                            color: 'var(--primary)',
                          }}
                        >
                          <Headphones className="w-4 h-4" strokeWidth={1.9} />
                        </div>
                        <div>
                          <h3
                            className="font-display text-base sm:text-lg font-bold"
                            style={{ color: 'var(--foreground)' }}
                          >
                            {references.guionesGuia.title}
                          </h3>
                          <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
                            Guía de locución, ritmo, pronunciación y catálogo de los 8 episodios (~{totalAudioMinutes} min)
                          </p>
                        </div>
                      </div>
                      <span
                        className="text-xs font-semibold px-3 py-1 rounded-full border"
                        style={{
                          backgroundColor: 'var(--surface-elevated)',
                          borderColor: 'var(--border)',
                          color: 'var(--primary-text)',
                        }}
                      >
                        Desplegar guía de audio
                      </span>
                    </summary>

                    <div
                      className="mt-5 pt-5 border-t"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <MarkdownRenderer
                        markdown={references.guionesGuia.contentMarkdown}
                        skipFirstH1={true}
                        citationHrefBase="#fuentes"
                      />
                    </div>
                  </details>
                )}

                {references.glosario && (
                  <details
                    id="glosario"
                    className="rounded-2xl border p-5 sm:p-6 scroll-mt-24 group"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--border)',
                      boxShadow: 'var(--card-shadow)',
                    }}
                  >
                    <summary className="flex items-center justify-between gap-3 cursor-pointer list-none">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: 'var(--primary-muted)',
                            borderColor: 'var(--primary-border)',
                            color: 'var(--primary)',
                          }}
                        >
                          <BookMarked className="w-4 h-4" strokeWidth={1.9} />
                        </div>
                        <div>
                          <h3
                            className="font-display text-base sm:text-lg font-bold"
                            style={{ color: 'var(--foreground)' }}
                          >
                            {references.glosario.title}
                          </h3>
                          <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
                            Definiciones claras en español neutro y equivalencias en HogarIQ
                          </p>
                        </div>
                      </div>
                      <span
                        className="text-xs font-semibold px-3 py-1 rounded-full border"
                        style={{
                          backgroundColor: 'var(--surface-elevated)',
                          borderColor: 'var(--border)',
                          color: 'var(--primary-text)',
                        }}
                      >
                        Desplegar glosario
                      </span>
                    </summary>

                    <div
                      className="mt-5 pt-5 border-t"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <MarkdownRenderer
                        markdown={references.glosario.contentMarkdown}
                        skipFirstH1={true}
                        citationHrefBase="#fuentes"
                      />
                    </div>
                  </details>
                )}

                {references.fuentes && (
                  <details
                    id="fuentes"
                    className="rounded-2xl border p-5 sm:p-6 scroll-mt-24 group"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--border)',
                      boxShadow: 'var(--card-shadow)',
                    }}
                  >
                    <summary className="flex items-center justify-between gap-3 cursor-pointer list-none">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: 'var(--primary-muted)',
                            borderColor: 'var(--primary-border)',
                            color: 'var(--primary)',
                          }}
                        >
                          <Library className="w-4 h-4" strokeWidth={1.9} />
                        </div>
                        <div>
                          <h3
                            className="font-display text-base sm:text-lg font-bold"
                            style={{ color: 'var(--foreground)' }}
                          >
                            {references.fuentes.title}
                          </h3>
                          <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
                            Referencias verificadas de OCDE, Banco Mundial, CFPB, CNMV/Banco de España, CONDUSEF y CMF
                          </p>
                        </div>
                      </div>
                      <span
                        className="text-xs font-semibold px-3 py-1 rounded-full border"
                        style={{
                          backgroundColor: 'var(--surface-elevated)',
                          borderColor: 'var(--border)',
                          color: 'var(--primary-text)',
                        }}
                      >
                        Desplegar fuentes
                      </span>
                    </summary>

                    <div
                      className="mt-5 pt-5 border-t"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <MarkdownRenderer
                        markdown={references.fuentes.contentMarkdown}
                        skipFirstH1={true}
                        citationHrefBase="#fuentes"
                      />
                    </div>
                  </details>
                )}

                {references.readme && (
                  <details
                    id="guia"
                    className="rounded-2xl border p-5 sm:p-6 scroll-mt-24 group"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--border)',
                      boxShadow: 'var(--card-shadow)',
                    }}
                  >
                    <summary className="flex items-center justify-between gap-3 cursor-pointer list-none">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: 'var(--primary-muted)',
                            borderColor: 'var(--primary-border)',
                            color: 'var(--primary)',
                          }}
                        >
                          <Compass className="w-4 h-4" strokeWidth={1.9} />
                        </div>
                        <div>
                          <h3
                            className="font-display text-base sm:text-lg font-bold"
                            style={{ color: 'var(--foreground)' }}
                          >
                            {references.readme.title}
                          </h3>
                          <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
                            Estructura pedagógica, alcance multimoneda y guía de aprovechamiento
                          </p>
                        </div>
                      </div>
                      <span
                        className="text-xs font-semibold px-3 py-1 rounded-full border"
                        style={{
                          backgroundColor: 'var(--surface-elevated)',
                          borderColor: 'var(--border)',
                          color: 'var(--primary-text)',
                        }}
                      >
                        Desplegar guía
                      </span>
                    </summary>

                    <div
                      className="mt-5 pt-5 border-t"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <MarkdownRenderer
                        markdown={references.readme.contentMarkdown}
                        skipFirstH1={true}
                        citationHrefBase="#fuentes"
                      />
                    </div>
                  </details>
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer
        className="border-t py-8"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs" style={{ color: 'var(--foreground-muted)' }}>
          <p>
            HogarIQ • Curso de Finanzas Personales y del Hogar en español neutro.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:underline">
              Inicio
            </Link>
            <Link href="/curso" className="hover:underline">
              Curso
            </Link>
            <Link href="/privacy" className="inline-flex items-center gap-1 hover:underline">
              <ShieldCheck className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
              <span>Privacidad</span>
            </Link>
            <Link href="/login" className="hover:underline font-semibold" style={{ color: 'var(--primary-text)' }}>
              Iniciar Sesión
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
