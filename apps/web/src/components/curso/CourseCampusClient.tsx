'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Clock,
  Compass,
  ExternalLink,
  Headphones,
  HelpCircle,
  Layers,
  Library,
  ListChecks,
  Presentation,
  Sparkles,
} from 'lucide-react';
import type { CourseModuleSummary } from '@/lib/curso';
import { COURSE_STAGES } from '@/lib/curso-stages';
import { InlineMarkdown } from './MarkdownRenderer';
import {
  CourseProgressModuleMeta,
  ModuleStatusBadge,
  useCourseProgressState,
} from './CourseProgressBar';
import { getVisualGuideMeta } from './visual-guides/ModuleVisualDiagrams';
import VisualGuidesGallery from './visual-guides/VisualGuidesGallery';

export type CampusTab = 'path' | 'visuals' | 'library';
export type LibrarySubTab = 'glosario' | 'fuentes' | 'guiones' | 'readme';

export interface CourseCampusClientProps {
  modules: CourseModuleSummary[];
  totalAudioMinutes: number;
  libraryNodes: {
    glosario: React.ReactNode;
    fuentes: React.ReactNode;
    guiones: React.ReactNode;
    readme: React.ReactNode;
  };
  libraryTitles: {
    glosario: string;
    fuentes: string;
    guiones: string;
    readme: string;
  };
}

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

function resolveTabFromHash(hash: string): { tab: CampusTab; lib?: LibrarySubTab } | null {
  const clean = hash.replace(/^#/, '').toLowerCase();
  if (clean === 'guias-visuales') return { tab: 'visuals' };
  if (clean === 'glosario') return { tab: 'library', lib: 'glosario' };
  if (clean === 'fuentes') return { tab: 'library', lib: 'fuentes' };
  if (clean === 'guiones') return { tab: 'library', lib: 'guiones' };
  if (clean === 'guia' || clean === 'biblioteca') return { tab: 'library', lib: 'readme' };
  if (clean === 'ruta') return { tab: 'path' };
  return null;
}

export function ContinueCourseHeroCta({
  modules,
}: {
  modules: CourseModuleSummary[];
}) {
  const { progressMap, mounted } = useCourseProgressState();

  const targetMod = (() => {
    if (!mounted || modules.length === 0) return modules[0] ?? null;
    for (const mod of modules) {
      const prog = progressMap[mod.slug];
      const doneSteps = prog?.completedChecklistIds?.length ?? 0;
      const doneQuiz = prog?.quizAnswers ? Object.keys(prog.quizAnswers).length : 0;
      const total = mod.checklist.length + mod.quiz.length;
      if (total === 0 || doneSteps + doneQuiz < total) {
        return mod;
      }
    }
    return modules[0] ?? null;
  })();

  const hasStartedAny =
    mounted &&
    Object.values(progressMap).some(
      (entry) =>
        (entry?.completedChecklistIds?.length ?? 0) > 0 ||
        (entry?.quizAnswers ? Object.keys(entry.quizAnswers).length > 0 : false)
    );

  if (!targetMod) return null;

  return (
    <Link
      href={`/curso/${targetMod.slug}`}
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-95 shadow-sm"
      style={{
        backgroundColor: 'var(--primary)',
        color: 'var(--primary-foreground)',
      }}
    >
      <BookOpen className="w-4 h-4 shrink-0" strokeWidth={2} />
      <span>
        {hasStartedAny
          ? `Continuar en Módulo ${targetMod.id}`
          : 'Comenzar por el Módulo 1'}
      </span>
      <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
    </Link>
  );
}

export default function CourseCampusClient({
  modules,
  totalAudioMinutes,
  libraryNodes,
  libraryTitles,
}: CourseCampusClientProps) {
  const [activeTab, setActiveTab] = useState<CampusTab>('path');
  const [libraryTab, setLibraryTab] = useState<LibrarySubTab>('glosario');
  const [stageFilter, setStageFilter] = useState<string>('all');

  useEffect(() => {
    const syncFromHash = () => {
      const resolved = resolveTabFromHash(window.location.hash);
      if (!resolved) return;
      setActiveTab(resolved.tab);
      if (resolved.lib) setLibraryTab(resolved.lib);
    };

    const timer = globalThis.setTimeout(syncFromHash, 0);
    window.addEventListener('hashchange', syncFromHash);
    return () => {
      globalThis.clearTimeout(timer);
      window.removeEventListener('hashchange', syncFromHash);
    };
  }, []);

  const handleTabClick = (nextTab: CampusTab) => {
    setActiveTab(nextTab);
    if (typeof window !== 'undefined') {
      const hashMap: Record<CampusTab, string> = {
        path: '#ruta',
        visuals: '#guias-visuales',
        library: `#${libraryTab}`,
      };
      window.history.replaceState(null, '', hashMap[nextTab]);
    }
  };

  const handleLibrarySubTab = (sub: LibrarySubTab) => {
    setLibraryTab(sub);
    if (typeof window !== 'undefined') {
      const hash = sub === 'readme' ? '#guia' : `#${sub}`;
      window.history.replaceState(null, '', hash);
    }
  };

  const stagesToRender =
    stageFilter === 'all'
      ? COURSE_STAGES
      : COURSE_STAGES.filter((st) => st.id === stageFilter);

  return (
    <div id="campus-del-curso" className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Navegación principal del Campus */}
      <div
        className="sticky top-[68px] z-20 rounded-2xl border p-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 backdrop-blur-md"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--card-shadow)',
        }}
      >
        <div role="tablist" aria-label="Secciones del Campus HogarIQ" className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'path'}
            onClick={() => handleTabClick('path')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            style={{
              backgroundColor: activeTab === 'path' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'path' ? 'var(--primary-foreground)' : 'var(--foreground-muted)',
            }}
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>Ruta de aprendizaje (8 módulos)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'visuals'}
            onClick={() => handleTabClick('visuals')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            style={{
              backgroundColor: activeTab === 'visuals' ? 'var(--primary)' : 'transparent',
              color:
                activeTab === 'visuals' ? 'var(--primary-foreground)' : 'var(--foreground-muted)',
            }}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Galería Visual y Descargas</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'library'}
            onClick={() => handleTabClick('library')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            style={{
              backgroundColor: activeTab === 'library' ? 'var(--primary)' : 'transparent',
              color:
                activeTab === 'library' ? 'var(--primary-foreground)' : 'var(--foreground-muted)',
            }}
          >
            <Library className="w-4 h-4 shrink-0" />
            <span>Biblioteca de Referencia</span>
          </button>
        </div>

        <span
          className="hidden lg:inline-flex items-center gap-1.5 px-3 text-xs font-medium tabular-nums"
          style={{ color: 'var(--foreground-subtle)' }}
        >
          <Headphones className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
          <span>~{totalAudioMinutes} min de narración • 8 guías visuales</span>
        </span>
      </div>

      {/* Pestaña 1: Ruta de Aprendizaje organizada en 3 Etapas */}
      <div
        id="ruta"
        role="tabpanel"
        className={activeTab === 'path' ? 'space-y-10' : 'hidden'}
      >
        {/* Filtro rápido por Etapa */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2
              className="font-display text-2xl font-bold tracking-tight"
              style={{ color: 'var(--foreground)' }}
            >
              Ruta progresiva en 3 etapas
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--foreground-muted)' }}>
              Cada módulo unifica lecciones escritas, narración en audio con Modo Presentación,
              guía visual descargable, práctica real en HogarIQ y autoevaluación.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStageFilter('all')}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer"
              style={{
                backgroundColor:
                  stageFilter === 'all' ? 'var(--primary-muted)' : 'var(--surface)',
                borderColor:
                  stageFilter === 'all' ? 'var(--primary-border)' : 'var(--border)',
                color:
                  stageFilter === 'all' ? 'var(--primary-text)' : 'var(--foreground-muted)',
              }}
            >
              Todas las etapas
            </button>
            {COURSE_STAGES.map((stage) => (
              <button
                key={stage.id}
                type="button"
                onClick={() => setStageFilter(stage.id)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer"
                style={{
                  backgroundColor:
                    stageFilter === stage.id ? 'var(--primary-muted)' : 'var(--surface)',
                  borderColor:
                    stageFilter === stage.id ? 'var(--primary-border)' : 'var(--border)',
                  color:
                    stageFilter === stage.id ? 'var(--primary-text)' : 'var(--foreground-muted)',
                }}
              >
                {stage.number}
              </button>
            ))}
          </div>
        </div>

        {/* Etapas con tarjetas enriquecidas */}
        {stagesToRender.map((stage) => {
          const stageModules = modules.filter((m) => stage.moduleOrders.includes(m.order));
          return (
            <section key={stage.id} className="space-y-4">
              <div
                className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="space-y-1">
                  <span
                    className="text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: 'var(--primary-text)' }}
                  >
                    {stage.number} • {stageModules.length} módulos
                  </span>
                  <h3
                    className="font-display text-xl font-bold tracking-tight"
                    style={{ color: 'var(--foreground)' }}
                  >
                    {stage.title}
                  </h3>
                  <p className="text-xs sm:text-sm" style={{ color: 'var(--foreground-muted)' }}>
                    {stage.subtitle}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {stageModules.map((mod) => {
                  const visualMeta = getVisualGuideMeta(mod.slug);
                  const metaForBadge: CourseProgressModuleMeta = {
                    slug: mod.slug,
                    title: mod.title,
                    checklistCount: mod.checklist.length,
                    quizCount: mod.quiz.length,
                  };

                  return (
                    <article
                      key={mod.slug}
                      className="rounded-2xl border overflow-hidden flex flex-col justify-between transition-colors"
                      style={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--border)',
                        boxShadow: 'var(--card-shadow)',
                      }}
                    >
                      <div>
                        {/* Cabecera visual del módulo */}
                        {visualMeta && (
                          <Link
                            href={`/curso/${mod.slug}`}
                            className="block relative aspect-[16/8.2] w-full overflow-hidden border-b group"
                            style={{
                              backgroundColor: 'var(--surface-elevated)',
                              borderColor: 'var(--border)',
                            }}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={visualMeta.imageSrc}
                              alt={`Módulo ${mod.id}: ${mod.title}`}
                              width={1200}
                              height={675}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                            />
                            <div className="absolute top-3 left-3 flex items-center gap-1.5">
                              <span
                                className="px-2.5 py-0.5 rounded-lg text-xs font-bold tabular-nums border shadow-sm"
                                style={{
                                  backgroundColor: 'var(--surface)',
                                  borderColor: 'var(--primary-border)',
                                  color: 'var(--primary-text)',
                                }}
                              >
                                Módulo {mod.id}
                              </span>
                              <span
                                className="px-2 py-0.5 rounded-lg text-[11px] font-medium border shadow-sm"
                                style={{
                                  backgroundColor: 'var(--surface)',
                                  borderColor: 'var(--border)',
                                  color: 'var(--foreground-muted)',
                                }}
                              >
                                {mod.level}
                              </span>
                            </div>
                            <div className="absolute top-3 right-3">
                              <ModuleStatusBadge meta={metaForBadge} />
                            </div>
                          </Link>
                        )}

                        <div className="p-5 space-y-3">
                          <div>
                            <h4
                              className="font-display text-lg font-bold leading-snug"
                              style={{ color: 'var(--foreground)' }}
                            >
                              <Link
                                href={`/curso/${mod.slug}`}
                                className="hover:underline underline-offset-4"
                              >
                                <InlineMarkdown text={mod.title} disableLinks={true} />
                              </Link>
                            </h4>
                            {mod.subtitle && (
                              <p
                                className="text-sm mt-1 leading-relaxed"
                                style={{ color: 'var(--foreground-muted)' }}
                              >
                                <InlineMarkdown text={mod.subtitle} disableLinks={true} />
                              </p>
                            )}
                          </div>

                          {mod.objectives.length > 0 && (
                            <ul
                              className="space-y-1 text-xs leading-relaxed"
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
                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                              {mod.hogariqRoutes.map((route) => {
                                const isDashboard = route.startsWith('/dashboard');
                                return (
                                  <Link
                                    key={route}
                                    href={route}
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
                      </div>

                      <div
                        className="px-5 py-3.5 border-t flex items-center justify-between gap-3 flex-wrap"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        <div
                          className="flex items-center gap-3 text-xs tabular-nums flex-wrap"
                          style={{ color: 'var(--foreground-muted)' }}
                        >
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                            {mod.durationMinutes} min
                          </span>
                          {mod.audioDurationMinutes !== null && (
                            <span className="inline-flex items-center gap-1">
                              <Headphones
                                className="w-3.5 h-3.5"
                                style={{ color: 'var(--primary)' }}
                              />
                              ~{mod.audioDurationMinutes} min
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <ListChecks
                              className="w-3.5 h-3.5"
                              style={{ color: 'var(--primary)' }}
                            />
                            {mod.checklist.length}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <HelpCircle
                              className="w-3.5 h-3.5"
                              style={{ color: 'var(--primary)' }}
                            />
                            {mod.quiz.length}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Link
                            href={`/curso/${mod.slug}#guion-de-audio`}
                            title="Abrir Audio y Modo Presentación"
                            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold border transition-opacity hover:opacity-85"
                            style={{
                              backgroundColor: 'var(--surface-elevated)',
                              borderColor: 'var(--border)',
                              color: 'var(--primary-text)',
                            }}
                          >
                            <Presentation className="w-3.5 h-3.5" />
                            <span>Presentar</span>
                          </Link>
                          <Link
                            href={`/curso/${mod.slug}`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-opacity hover:opacity-90"
                            style={{
                              backgroundColor: 'var(--primary)',
                              color: 'var(--primary-foreground)',
                            }}
                          >
                            <span>Estudiar</span>
                            <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Pestaña 2: Galería Visual y Descargas */}
      <div role="tabpanel" className={activeTab === 'visuals' ? 'block' : 'hidden'}>
        <VisualGuidesGallery />
      </div>

      {/* Pestaña 3: Biblioteca de Referencia con sub-pestañas limpias */}
      <section
        id="biblioteca"
        role="tabpanel"
        className={activeTab === 'library' ? 'space-y-5' : 'hidden'}
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2
              className="font-display text-2xl font-bold tracking-tight"
              style={{ color: 'var(--foreground)' }}
            >
              Biblioteca de referencia del curso
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--foreground-muted)' }}>
              Consulta el glosario en español neutro, las 16 fuentes institucionales verificadas, la
              guía de locución y la metodología completa.
            </p>
          </div>

          <div
            className="inline-flex flex-wrap rounded-xl border p-1 gap-1"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            {(
              [
                { id: 'glosario', label: 'Glosario', icon: BookMarked },
                { id: 'fuentes', label: 'Fuentes (16)', icon: Library },
                { id: 'guiones', label: 'Guía de Locución', icon: Headphones },
                { id: 'readme', label: 'Guía del Curso', icon: Compass },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const isSelected = libraryTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLibrarySubTab(item.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? 'var(--primary-muted)' : 'transparent',
                    color: isSelected ? 'var(--primary-text)' : 'var(--foreground-muted)',
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="rounded-2xl border p-5 sm:p-8"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <div id="glosario" className={libraryTab === 'glosario' ? 'block' : 'hidden'}>
            <h3
              className="font-display text-xl font-bold mb-4 pb-3 border-b"
              style={{ color: 'var(--foreground)', borderColor: 'var(--border)' }}
            >
              {libraryTitles.glosario}
            </h3>
            {libraryNodes.glosario}
          </div>

          <div id="fuentes" className={libraryTab === 'fuentes' ? 'block' : 'hidden'}>
            <h3
              className="font-display text-xl font-bold mb-4 pb-3 border-b"
              style={{ color: 'var(--foreground)', borderColor: 'var(--border)' }}
            >
              {libraryTitles.fuentes}
            </h3>
            {libraryNodes.fuentes}
          </div>

          <div id="guiones" className={libraryTab === 'guiones' ? 'block' : 'hidden'}>
            <h3
              className="font-display text-xl font-bold mb-4 pb-3 border-b"
              style={{ color: 'var(--foreground)', borderColor: 'var(--border)' }}
            >
              {libraryTitles.guiones}
            </h3>
            {libraryNodes.guiones}
          </div>

          <div id="guia" className={libraryTab === 'readme' ? 'block' : 'hidden'}>
            <h3
              className="font-display text-xl font-bold mb-4 pb-3 border-b"
              style={{ color: 'var(--foreground)', borderColor: 'var(--border)' }}
            >
              {libraryTitles.readme}
            </h3>
            {libraryNodes.readme}
          </div>
        </div>
      </section>
    </div>
  );
}
