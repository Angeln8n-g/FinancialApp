'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  ExternalLink,
  Headphones,
  LayoutGrid,
  LayoutList,
  ListChecks,
  Sparkles,
} from 'lucide-react';
import type { ChecklistItem, CourseAudioScript, QuizQuestion } from '@/lib/curso';
import { COURSE_STAGES } from '@/lib/curso-stages';
import AudioScriptPlayer from './AudioScriptPlayer';
import ChecklistWidget from './ChecklistWidget';
import QuizWidget from './QuizWidget';
import { useCourseProgressState } from './CourseProgressBar';
import ModuleVisualGuideSection from './visual-guides/ModuleVisualGuideSection';
import { getVisualGuideMeta } from './visual-guides/ModuleVisualDiagrams';

export type ModuleWorkspaceTab = 'study' | 'audio' | 'visual' | 'practice' | 'all';

export interface SidebarModuleItem {
  id: string;
  order: number;
  slug: string;
  title: string;
  durationMinutes: number;
  checklistCount: number;
  quizCount: number;
}

export interface ModuleWorkspaceClientProps {
  currentModule: {
    id: string;
    order: number;
    slug: string;
    title: string;
    subtitle: string;
    durationMinutes: number;
    checklist: ChecklistItem[];
    quiz: QuizQuestion[];
    audioScript: CourseAudioScript | null;
  };
  allModules: SidebarModuleItem[];
  articleNode: React.ReactNode;
}

function resolveTabFromHash(hash: string): ModuleWorkspaceTab | null {
  const clean = hash.replace(/^#/, '').toLowerCase();
  if (clean === 'guion-de-audio' || clean === 'modo-presentacion') return 'audio';
  if (clean === 'guia-visual') return 'visual';
  if (clean === 'checklist-de-accion' || clean === 'autoevaluacion') return 'practice';
  if (clean === 'fuentes-consultadas' || clean === 'contenido') return 'study';
  if (clean === 'ver-todo') return 'all';
  return null;
}

export default function ModuleWorkspaceClient({
  currentModule,
  allModules,
  articleNode,
}: ModuleWorkspaceClientProps) {
  const [activeTab, setActiveTab] = useState<ModuleWorkspaceTab>('study');
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const { progressMap, mounted } = useCourseProgressState();

  const visualMeta = getVisualGuideMeta(currentModule.slug);

  useEffect(() => {
    const syncHash = () => {
      const targetTab = resolveTabFromHash(window.location.hash);
      if (targetTab) {
        setActiveTab(targetTab);
      }
    };
    const timer = globalThis.setTimeout(syncHash, 0);
    window.addEventListener('hashchange', syncHash);
    return () => {
      globalThis.clearTimeout(timer);
      window.removeEventListener('hashchange', syncHash);
    };
  }, []);

  const currentProgress = mounted ? progressMap[currentModule.slug] : undefined;
  const doneChecklist = currentProgress?.completedChecklistIds?.length ?? 0;
  const doneQuiz = currentProgress?.quizAnswers
    ? Object.keys(currentProgress.quizAnswers).length
    : 0;
  const totalPractice = currentModule.checklist.length + currentModule.quiz.length;
  const donePractice = Math.min(totalPractice, doneChecklist + doneQuiz);

  const showAudio = activeTab === 'audio' || activeTab === 'all';
  const showVisual = activeTab === 'visual' || activeTab === 'all';
  const showStudy = activeTab === 'study' || activeTab === 'all';
  const showPractice = activeTab === 'practice' || activeTab === 'all';

  const selectTab = (tab: ModuleWorkspaceTab) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      const hashMap: Record<ModuleWorkspaceTab, string> = {
        study: '#contenido',
        audio: '#guion-de-audio',
        visual: '#guia-visual',
        practice: '#checklist-de-accion',
        all: '#ver-todo',
      };
      window.history.replaceState(null, '', hashMap[tab]);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Sidebar de navegación de los 8 módulos */}
        <aside
          aria-label="Índice de módulos del curso"
          className="lg:col-span-3 lg:sticky lg:top-[84px] space-y-3"
        >
          {/* Toggle en móvil */}
          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            className="w-full lg:hidden rounded-2xl border px-4 py-3 flex items-center justify-between text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--foreground)',
            }}
          >
            <span className="inline-flex items-center gap-2">
              <LayoutGrid className="w-4 h-4" style={{ color: 'var(--primary)' }} />
              <span>Ruta del curso (Módulo {currentModule.id} de 08)</span>
            </span>
            {mobileNavOpen ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          <div
            className={`${
              mobileNavOpen ? 'block' : 'hidden'
            } lg:block rounded-2xl border p-4 space-y-4`}
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              boxShadow: 'var(--card-shadow)',
            }}
          >
            <div
              className="flex items-center justify-between pb-3 border-b"
              style={{ borderColor: 'var(--border)' }}
            >
              <span
                className="text-xs font-extrabold uppercase tracking-wider"
                style={{ color: 'var(--primary-text)' }}
              >
                Ruta del curso
              </span>
              <Link
                href="/curso"
                className="text-[11px] font-semibold hover:underline"
                style={{ color: 'var(--foreground-muted)' }}
              >
                Ver Campus
              </Link>
            </div>

            <div className="space-y-4">
              {COURSE_STAGES.map((stage) => {
                const stageItems = allModules.filter((m) => stage.moduleOrders.includes(m.order));
                return (
                  <div key={stage.id} className="space-y-1.5">
                    <p
                      className="text-[10px] font-bold uppercase tracking-wider px-2"
                      style={{ color: 'var(--foreground-subtle)' }}
                    >
                      {stage.number} • {stage.title}
                    </p>
                    <ul className="space-y-1">
                      {stageItems.map((item) => {
                        const isCurrent = item.slug === currentModule.slug;
                        const prog = mounted ? progressMap[item.slug] : undefined;
                        const itemDone =
                          (prog?.completedChecklistIds?.length ?? 0) +
                          (prog?.quizAnswers ? Object.keys(prog.quizAnswers).length : 0);
                        const itemTotal = item.checklistCount + item.quizCount;
                        const isComplete = itemTotal > 0 && itemDone >= itemTotal;

                        return (
                          <li key={item.slug}>
                            <Link
                              href={`/curso/${item.slug}`}
                              aria-current={isCurrent ? 'page' : undefined}
                              className="flex items-start gap-2 px-2.5 py-2 rounded-xl text-xs transition-colors border"
                              style={{
                                backgroundColor: isCurrent
                                  ? 'var(--primary-muted)'
                                  : 'transparent',
                                borderColor: isCurrent
                                  ? 'var(--primary-border)'
                                  : 'transparent',
                                color: isCurrent
                                  ? 'var(--primary-text)'
                                  : 'var(--foreground-muted)',
                              }}
                            >
                              {isComplete ? (
                                <CheckCircle2
                                  className="w-3.5 h-3.5 mt-0.5 shrink-0"
                                  style={{ color: '#10b981' }}
                                />
                              ) : (
                                <Circle
                                  className="w-3.5 h-3.5 mt-0.5 shrink-0"
                                  style={{
                                    color: isCurrent
                                      ? 'var(--primary)'
                                      : 'var(--foreground-subtle)',
                                  }}
                                />
                              )}
                              <span className="min-w-0 leading-snug">
                                <span className="font-bold tabular-nums mr-1">{item.id}.</span>
                                <span
                                  className={isCurrent ? 'font-bold' : 'font-medium'}
                                  style={{
                                    color: isCurrent ? 'var(--foreground)' : undefined,
                                  }}
                                >
                                  {item.title}
                                </span>
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>

            <div
              className="pt-3 border-t space-y-1.5"
              style={{ borderColor: 'var(--border)' }}
            >
              <Link
                href="/curso#guias-visuales"
                className="flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-medium border transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: 'var(--surface-elevated)',
                  borderColor: 'var(--border)',
                  color: 'var(--foreground)',
                }}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                  <span>Galería Visual</span>
                </span>
                <ArrowRight className="w-3 h-3" />
              </Link>
              <Link
                href="/dashboard"
                className="flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold border transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: 'var(--primary-muted)',
                  borderColor: 'var(--primary-border)',
                  color: 'var(--primary-text)',
                }}
              >
                <span>Abrir HogarIQ App</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </aside>

        {/* Área principal de estudio por pestañas */}
        <div className="lg:col-span-9 space-y-6 min-w-0">
          {/* Barra pegajosa de pestañas del módulo */}
          <div
            className="sticky top-[68px] z-20 rounded-2xl border p-2 flex flex-wrap items-center justify-between gap-2 backdrop-blur-md"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              boxShadow: 'var(--card-shadow)',
            }}
          >
            <div
              role="tablist"
              aria-label="Modos de estudio del módulo"
              className="flex flex-wrap items-center gap-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'study'}
                onClick={() => selectTab('study')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                style={{
                  backgroundColor: activeTab === 'study' ? 'var(--primary)' : 'transparent',
                  color:
                    activeTab === 'study'
                      ? 'var(--primary-foreground)'
                      : 'var(--foreground-muted)',
                }}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Estudiar</span>
              </button>

              {currentModule.audioScript && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'audio'}
                  onClick={() => selectTab('audio')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: activeTab === 'audio' ? 'var(--primary)' : 'transparent',
                    color:
                      activeTab === 'audio'
                        ? 'var(--primary-foreground)'
                        : 'var(--foreground-muted)',
                  }}
                >
                  <Headphones className="w-3.5 h-3.5" />
                  <span>Audio y Presentación</span>
                </button>
              )}

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'visual'}
                onClick={() => selectTab('visual')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                style={{
                  backgroundColor: activeTab === 'visual' ? 'var(--primary)' : 'transparent',
                  color:
                    activeTab === 'visual'
                      ? 'var(--primary-foreground)'
                      : 'var(--foreground-muted)',
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Guía Visual</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'practice'}
                onClick={() => selectTab('practice')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                style={{
                  backgroundColor: activeTab === 'practice' ? 'var(--primary)' : 'transparent',
                  color:
                    activeTab === 'practice'
                      ? 'var(--primary-foreground)'
                      : 'var(--foreground-muted)',
                }}
              >
                <ListChecks className="w-3.5 h-3.5" />
                <span>Práctica y Quiz</span>
                {totalPractice > 0 && (
                  <span
                    className="px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums"
                    style={{
                      backgroundColor:
                        activeTab === 'practice'
                          ? 'rgba(0,0,0,0.18)'
                          : 'var(--surface-elevated)',
                      color:
                        activeTab === 'practice'
                          ? 'var(--primary-foreground)'
                          : 'var(--primary-text)',
                    }}
                  >
                    {donePractice}/{totalPractice}
                  </span>
                )}
              </button>
            </div>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'all'}
              onClick={() => selectTab(activeTab === 'all' ? 'study' : 'all')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer"
              style={{
                backgroundColor:
                  activeTab === 'all' ? 'var(--primary-muted)' : 'var(--surface-elevated)',
                borderColor:
                  activeTab === 'all' ? 'var(--primary-border)' : 'var(--border)',
                color:
                  activeTab === 'all' ? 'var(--primary-text)' : 'var(--foreground-muted)',
              }}
            >
              <LayoutList className="w-3.5 h-3.5" />
              <span>Ver todo</span>
            </button>
          </div>

          {/* 1. Audio y Presentación (permanece montado para no cortar la narración al cambiar de pestaña) */}
          {currentModule.audioScript && (
            <div className={showAudio ? 'block' : 'hidden'}>
              <AudioScriptPlayer script={currentModule.audioScript} />
            </div>
          )}

          {/* 2. Guía Visual */}
          <div className={showVisual ? 'block' : 'hidden'}>
            <ModuleVisualGuideSection
              moduleSlug={currentModule.slug}
              moduleId={currentModule.id}
            />
          </div>

          {/* 3. Contenido de Estudio (Lecciones + Práctica en HogarIQ + Fuentes) */}
          <div id="contenido" className={showStudy ? 'space-y-6' : 'hidden'}>
            {/* Tarjeta de contexto visual compacta cuando estás solo en Estudiar */}
            {activeTab === 'study' && visualMeta && (
              <div
                className="rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  boxShadow: 'var(--card-shadow)',
                }}
              >
                <div
                  className="w-full sm:w-44 aspect-[16/9] rounded-xl overflow-hidden border shrink-0"
                  style={{ borderColor: 'var(--border)' }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={visualMeta.imageSrc}
                    alt={`${visualMeta.badge}: ${visualMeta.title}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <span
                    className="text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: 'var(--primary-text)' }}
                  >
                    Resumen multimedia del módulo
                  </span>
                  <h2
                    className="font-display text-base font-bold leading-snug"
                    style={{ color: 'var(--foreground)' }}
                  >
                    {visualMeta.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {currentModule.audioScript && (
                      <button
                        type="button"
                        onClick={() => selectTab('audio')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer"
                        style={{
                          backgroundColor: 'var(--primary-muted)',
                          borderColor: 'var(--primary-border)',
                          color: 'var(--primary-text)',
                        }}
                      >
                        <Headphones className="w-3.5 h-3.5" />
                        <span>
                          Escuchar o Presentar (~{currentModule.audioScript.estimatedAudioMinutes}{' '}
                          min)
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => selectTab('visual')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer"
                      style={{
                        backgroundColor: 'var(--surface-elevated)',
                        borderColor: 'var(--border)',
                        color: 'var(--foreground)',
                      }}
                    >
                      <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                      <span>Ver infografía y descargas</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            <article
              className="rounded-2xl border p-5 sm:p-8"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                boxShadow: 'var(--card-shadow)',
              }}
            >
              {articleNode}
            </article>

            {activeTab === 'study' && (
              <div
                className="rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                style={{
                  backgroundColor: 'var(--primary-muted)',
                  borderColor: 'var(--primary-border)',
                }}
              >
                <div>
                  <p className="text-sm font-bold" style={{ color: 'var(--foreground)' }}>
                    ¿Terminaste de leer el módulo?
                  </p>
                  <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
                    Valida lo aprendido completando tu Checklist de acción y la Autoevaluación (
                    {donePractice}/{totalPractice}).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => selectTab('practice')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--primary-foreground)',
                  }}
                >
                  <ListChecks className="w-4 h-4" />
                  <span>Ir a Práctica y Quiz</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* 4. Práctica y Evaluación */}
          <div className={showPractice ? 'space-y-6' : 'hidden'}>
            <ChecklistWidget
              moduleSlug={currentModule.slug}
              items={currentModule.checklist}
            />
            <QuizWidget
              moduleSlug={currentModule.slug}
              questions={currentModule.quiz}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
