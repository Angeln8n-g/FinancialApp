import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock,
  ExternalLink,
  Headphones,
  LayoutGrid,
  ShieldCheck,
} from 'lucide-react';
import PublicHeader from '@/components/curso/PublicHeader';
import MarkdownRenderer, { InlineMarkdown } from '@/components/curso/MarkdownRenderer';
import CourseProgressBar, {
  CourseProgressModuleMeta,
} from '@/components/curso/CourseProgressBar';
import ModuleWorkspaceClient, {
  SidebarModuleItem,
} from '@/components/curso/ModuleWorkspaceClient';
import { getAllModules, getModuleBySlug } from '@/lib/curso';
import { getStageForOrder } from '@/lib/curso-stages';

export const dynamic = 'force-static';
export const dynamicParams = false;

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const modules = getAllModules();
  return modules.map((mod) => ({ slug: mod.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const mod = getModuleBySlug(slug);
  if (!mod) {
    return {
      title: 'Módulo no encontrado | Curso HogarIQ',
    };
  }
  return {
    title: `Módulo ${mod.id}: ${mod.title} | Curso HogarIQ`,
    description: mod.subtitle || `Aprende ${mod.title} en el curso práctico de HogarIQ.`,
  };
}

function formatRouteButtonLabel(route: string): string {
  const labels: Record<string, string> = {
    '/login': 'Ir a Acceso (/login)',
    '/privacy': 'Ver Privacidad (/privacy)',
    '/dashboard': 'Abrir Panel Principal en HogarIQ App',
    '/dashboard/budgets': 'Abrir Presupuestos y Metas en HogarIQ App',
    '/dashboard/commitments': 'Abrir Compromisos y Deudas en HogarIQ App',
    '/dashboard/calendar': 'Abrir Calendario en HogarIQ App',
    '/dashboard/family': 'Abrir Familia en HogarIQ App',
    '/dashboard/patrimony': 'Abrir Patrimonio en HogarIQ App',
    '/dashboard/reports': 'Abrir Reportes en HogarIQ App',
  };
  return labels[route] ?? `Abrir ${route} en HogarIQ App`;
}

export default async function CursoModulePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const allModules = getAllModules();
  const currentIndex = allModules.findIndex((m) => m.slug === slug);

  if (currentIndex === -1) {
    notFound();
  }

  const mod = allModules[currentIndex];
  const stage = getStageForOrder(mod.order);
  const prevMod = currentIndex > 0 ? allModules[currentIndex - 1] : null;
  const nextMod =
    currentIndex < allModules.length - 1 ? allModules[currentIndex + 1] : null;

  const progressMeta: CourseProgressModuleMeta[] = allModules.map((m) => ({
    slug: m.slug,
    title: m.title,
    checklistCount: m.checklist.length,
    quizCount: m.quiz.length,
  }));

  const sidebarItems: SidebarModuleItem[] = allModules.map((m) => ({
    id: m.id,
    order: m.order,
    slug: m.slug,
    title: m.title,
    durationMinutes: m.durationMinutes,
    checklistCount: m.checklist.length,
    quizCount: m.quiz.length,
  }));

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundColor: 'var(--background)',
        color: 'var(--foreground)',
      }}
    >
      <PublicHeader activeRoute="modulo" />

      <main className="flex-1">
        {/* Cabecera compacta del Módulo */}
        <section
          className="border-b py-7 sm:py-9"
          style={{
            backgroundImage: 'var(--ambient-top)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
            {/* Breadcrumb */}
            <nav
              aria-label="Ruta de navegación"
              className="flex items-center gap-1.5 text-xs flex-wrap"
              style={{ color: 'var(--foreground-muted)' }}
            >
              <Link href="/" className="hover:underline">
                Inicio
              </Link>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              <Link href="/curso" className="hover:underline">
                Curso
              </Link>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              <span>{stage.number}</span>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              <span className="font-semibold tabular-nums" style={{ color: 'var(--primary-text)' }}>
                Módulo {mod.id}
              </span>
            </nav>

            {/* Título y Metadatos */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="px-2.5 py-0.5 rounded-lg text-xs font-bold tabular-nums border"
                  style={{
                    backgroundColor: 'var(--primary-muted)',
                    borderColor: 'var(--primary-border)',
                    color: 'var(--primary-text)',
                  }}
                >
                  Módulo {mod.id} de {String(allModules.length).padStart(2, '0')}
                </span>
                <span
                  className="px-2.5 py-0.5 rounded-lg text-xs font-medium border"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground-muted)',
                  }}
                >
                  {stage.number}: {stage.title}
                </span>
                <span
                  className="px-2.5 py-0.5 rounded-lg text-xs font-medium border"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground-muted)',
                  }}
                >
                  Nivel: {mod.level}
                </span>
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-medium border tabular-nums"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground-muted)',
                  }}
                >
                  <Clock className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                  <span>{mod.durationMinutes} min</span>
                </span>
                {mod.audioScript && (
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-medium border tabular-nums"
                    style={{
                      backgroundColor: 'var(--primary-muted)',
                      borderColor: 'var(--primary-border)',
                      color: 'var(--primary-text)',
                    }}
                  >
                    <Headphones className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                    <span>Audio ~{mod.audioScript.estimatedAudioMinutes} min</span>
                  </span>
                )}
              </div>

              <h1
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight"
                style={{ color: 'var(--foreground)' }}
              >
                <InlineMarkdown text={mod.title} disableLinks={true} />
              </h1>

              {mod.subtitle && (
                <p
                  className="text-base sm:text-lg leading-relaxed max-w-3xl"
                  style={{ color: 'var(--foreground-muted)' }}
                >
                  <InlineMarkdown
                    text={mod.subtitle}
                    citationHrefBase="#fuentes-consultadas"
                  />
                </p>
              )}
            </div>

            {/* Accesos directos a HogarIQ App */}
            <div className="flex flex-wrap items-center gap-2">
              {mod.hogariqRoutes.map((route) => {
                const isDashboard = route.startsWith('/dashboard');
                return (
                  <Link
                    key={route}
                    href={route}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-opacity hover:opacity-85"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--border)',
                      color: 'var(--foreground)',
                    }}
                  >
                    <span>{formatRouteButtonLabel(route)}</span>
                    {isDashboard && (
                      <ExternalLink
                        className="w-3 h-3 shrink-0"
                        style={{ color: 'var(--primary)' }}
                      />
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Barra de progreso */}
            <CourseProgressBar modules={progressMeta} currentSlug={mod.slug} />
          </div>
        </section>

        {/* Espacio de trabajo por pestañas + sidebar de 8 módulos */}
        <ModuleWorkspaceClient
          currentModule={{
            id: mod.id,
            order: mod.order,
            slug: mod.slug,
            title: mod.title,
            subtitle: mod.subtitle,
            durationMinutes: mod.durationMinutes,
            checklist: mod.checklist,
            quiz: mod.quiz,
            audioScript: mod.audioScript,
          }}
          allModules={sidebarItems}
          articleNode={
            <MarkdownRenderer
              markdown={mod.contentMarkdown}
              skipFirstH1={true}
              citationHrefBase="#fuentes-consultadas"
            />
          }
        />

        {/* Navegación Anterior / Siguiente */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-10">
          <nav
            aria-label="Navegación entre módulos"
            className="pt-6 border-t grid grid-cols-1 sm:grid-cols-2 gap-4"
            style={{ borderColor: 'var(--border)' }}
          >
            {prevMod ? (
              <Link
                href={`/curso/${prevMod.slug}`}
                className="rounded-2xl border p-4 sm:p-5 flex items-center gap-3 transition-colors group"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  boxShadow: 'var(--card-shadow)',
                }}
              >
                <div
                  className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: 'var(--border)',
                    color: 'var(--primary)',
                  }}
                >
                  <ArrowLeft className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span
                    className="text-[11px] font-semibold uppercase tracking-wide block tabular-nums"
                    style={{ color: 'var(--foreground-subtle)' }}
                  >
                    Módulo {prevMod.id} • Anterior
                  </span>
                  <span
                    className="text-sm font-bold truncate block group-hover:underline"
                    style={{ color: 'var(--foreground)' }}
                  >
                    <InlineMarkdown text={prevMod.title} disableLinks={true} />
                  </span>
                </div>
              </Link>
            ) : (
              <Link
                href="/curso"
                className="rounded-2xl border p-4 sm:p-5 flex items-center gap-3 transition-colors group"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  boxShadow: 'var(--card-shadow)',
                }}
              >
                <div
                  className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: 'var(--border)',
                    color: 'var(--primary)',
                  }}
                >
                  <LayoutGrid className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span
                    className="text-[11px] font-semibold uppercase tracking-wide block"
                    style={{ color: 'var(--foreground-subtle)' }}
                  >
                    Campus del curso
                  </span>
                  <span
                    className="text-sm font-bold truncate block group-hover:underline"
                    style={{ color: 'var(--foreground)' }}
                  >
                    Volver a todos los módulos
                  </span>
                </div>
              </Link>
            )}

            {nextMod ? (
              <Link
                href={`/curso/${nextMod.slug}`}
                className="rounded-2xl border p-4 sm:p-5 flex items-center justify-between gap-3 transition-colors group sm:text-right"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--primary-border)',
                  boxShadow: 'var(--card-shadow)',
                }}
              >
                <div className="min-w-0 flex-1">
                  <span
                    className="text-[11px] font-semibold uppercase tracking-wide block tabular-nums"
                    style={{ color: 'var(--primary-text)' }}
                  >
                    Siguiente • Módulo {nextMod.id}
                  </span>
                  <span
                    className="text-sm font-bold truncate block group-hover:underline"
                    style={{ color: 'var(--foreground)' }}
                  >
                    <InlineMarkdown text={nextMod.title} disableLinks={true} />
                  </span>
                </div>
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--primary-foreground)',
                  }}
                >
                  <ArrowRight className="w-4 h-4" />
                </div>
              </Link>
            ) : (
              <Link
                href="/curso"
                className="rounded-2xl border p-4 sm:p-5 flex items-center justify-between gap-3 transition-colors group sm:text-right"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--primary-border)',
                  boxShadow: 'var(--card-shadow)',
                }}
              >
                <div className="min-w-0 flex-1">
                  <span
                    className="text-[11px] font-semibold uppercase tracking-wide block"
                    style={{ color: 'var(--primary-text)' }}
                  >
                    Has llegado al final del currículo
                  </span>
                  <span
                    className="text-sm font-bold truncate block group-hover:underline"
                    style={{ color: 'var(--foreground)' }}
                  >
                    Ver resumen y progreso en /curso
                  </span>
                </div>
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--primary-foreground)',
                  }}
                >
                  <BookOpen className="w-4 h-4" />
                </div>
              </Link>
            )}
          </nav>
        </div>
      </main>

      <footer
        className="border-t py-8"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
        }}
      >
        <div
          className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
          style={{ color: 'var(--foreground-muted)' }}
        >
          <p>
            HogarIQ • Módulo {mod.id}: <InlineMarkdown text={mod.title} disableLinks={true} />
          </p>
          <div className="flex items-center gap-4">
            <Link href="/curso" className="hover:underline">
              Campus del Curso
            </Link>
            <Link href="/privacy" className="inline-flex items-center gap-1 hover:underline">
              <ShieldCheck className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
              <span>Privacidad</span>
            </Link>
            <Link
              href="/dashboard"
              className="hover:underline font-semibold"
              style={{ color: 'var(--primary-text)' }}
            >
              Abrir HogarIQ App
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
