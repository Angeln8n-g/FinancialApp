'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import { Award, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';

export const COURSE_PROGRESS_STORAGE_KEY = 'hogariq_course_progress';
export const COURSE_PROGRESS_EVENT = 'hogariq-course-progress-updated';

export interface ModuleProgress {
  completedChecklistIds: string[];
  quizAnswers: Record<string, 'A' | 'B' | 'C' | 'D'>;
  quizCorrectCount?: number;
  quizTotal?: number;
  updatedAt?: string;
}

export type CourseProgressMap = Record<string, ModuleProgress>;

export interface CourseProgressModuleMeta {
  slug: string;
  title: string;
  checklistCount: number;
  quizCount: number;
}

export function loadCourseProgress(): CourseProgressMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(COURSE_PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    return parsed as CourseProgressMap;
  } catch {
    return {};
  }
}

export function saveModuleProgress(slug: string, updater: (prev: ModuleProgress) => ModuleProgress): void {
  if (typeof window === 'undefined') return;
  try {
    const current = loadCourseProgress();
    const existing: ModuleProgress = current[slug] ?? {
      completedChecklistIds: [],
      quizAnswers: {},
    };
    const nextModule = updater(existing);
    const nextMap: CourseProgressMap = {
      ...current,
      [slug]: {
        ...nextModule,
        updatedAt: new Date().toISOString(),
      },
    };
    localStorage.setItem(COURSE_PROGRESS_STORAGE_KEY, JSON.stringify(nextMap));
    window.dispatchEvent(new CustomEvent(COURSE_PROGRESS_EVENT));
  } catch {
    // Ignorar errores de almacenamiento (modo privado o cuota excedida)
  }
}

export function clearAllCourseProgress(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(COURSE_PROGRESS_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(COURSE_PROGRESS_EVENT));
  } catch {
    // Ignorar errores de almacenamiento
  }
}

export function computeModuleStats(
  meta: CourseProgressModuleMeta,
  progress: ModuleProgress | undefined
): {
  checklistDone: number;
  checklistTotal: number;
  quizDone: number;
  quizTotal: number;
  percent: number;
  isCompleted: boolean;
  isStarted: boolean;
} {
  const checklistDone = Math.min(
    progress?.completedChecklistIds?.length ?? 0,
    meta.checklistCount
  );
  const quizDone = Math.min(
    Object.keys(progress?.quizAnswers ?? {}).length,
    meta.quizCount
  );
  const totalUnits = meta.checklistCount + meta.quizCount;
  const completedUnits = checklistDone + quizDone;
  const percent = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;
  const isCompleted = totalUnits > 0 && completedUnits === totalUnits;
  const isStarted = completedUnits > 0;

  return {
    checklistDone,
    checklistTotal: meta.checklistCount,
    quizDone,
    quizTotal: meta.quizCount,
    percent,
    isCompleted,
    isStarted,
  };
}

function subscribeCourseProgress(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onCustom = () => onStoreChange();
  const onStorage = (e: StorageEvent) => {
    if (e.key === COURSE_PROGRESS_STORAGE_KEY || e.key === null) {
      onStoreChange();
    }
  };

  window.addEventListener(COURSE_PROGRESS_EVENT, onCustom);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(COURSE_PROGRESS_EVENT, onCustom);
    window.removeEventListener('storage', onStorage);
  };
}

function getRawProgressSnapshot(): string {
  try {
    return localStorage.getItem(COURSE_PROGRESS_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

function getServerRawProgressSnapshot(): string {
  return '';
}

const subscribeMounted = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

export function useCourseProgressState(): {
  progressMap: CourseProgressMap;
  mounted: boolean;
} {
  const raw = useSyncExternalStore(
    subscribeCourseProgress,
    getRawProgressSnapshot,
    getServerRawProgressSnapshot
  );
  const mounted = useSyncExternalStore(
    subscribeMounted,
    getClientMounted,
    getServerMounted
  );

  const progressMap = useMemo<CourseProgressMap>(() => {
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return {};
      }
      return parsed as CourseProgressMap;
    } catch {
      return {};
    }
  }, [raw]);

  return { progressMap, mounted };
}

export function ModuleStatusBadge({ meta }: { meta: CourseProgressModuleMeta }) {
  const { progressMap, mounted } = useCourseProgressState();
  const stats = computeModuleStats(meta, mounted ? progressMap[meta.slug] : undefined);

  if (!mounted || !stats.isStarted) {
    return (
      <span
        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border tabular-nums"
        style={{
          backgroundColor: 'var(--surface-elevated)',
          borderColor: 'var(--border)',
          color: 'var(--foreground-muted)',
        }}
      >
        Sin iniciar
      </span>
    );
  }

  if (stats.isCompleted) {
    return (
      <span
        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border tabular-nums"
        style={{
          backgroundColor: 'var(--primary-muted)',
          borderColor: 'var(--primary-border)',
          color: 'var(--primary-text)',
        }}
      >
        <CheckCircle2 className="w-3 h-3 shrink-0" strokeWidth={2.2} />
        <span>Completado</span>
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border tabular-nums"
      style={{
        backgroundColor: 'var(--primary-muted)',
        borderColor: 'var(--primary-border)',
        color: 'var(--primary-text)',
      }}
    >
      <span>{stats.percent}% en curso</span>
    </span>
  );
}

export interface CourseProgressBarProps {
  modules: CourseProgressModuleMeta[];
  currentSlug?: string;
}

export default function CourseProgressBar({
  modules,
  currentSlug,
}: CourseProgressBarProps) {
  const { progressMap, mounted } = useCourseProgressState();
  const [confirmReset, setConfirmReset] = useState(false);

  let totalUnits = 0;
  let completedUnits = 0;
  let completedModules = 0;

  for (const mod of modules) {
    const stats = computeModuleStats(mod, mounted ? progressMap[mod.slug] : undefined);
    totalUnits += stats.checklistTotal + stats.quizTotal;
    completedUnits += stats.checklistDone + stats.quizDone;
    if (stats.isCompleted) {
      completedModules += 1;
    }
  }

  const globalPercent = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  const currentMeta = currentSlug
    ? modules.find((m) => m.slug === currentSlug)
    : undefined;
  const currentStats = currentMeta
    ? computeModuleStats(currentMeta, mounted ? progressMap[currentMeta.slug] : undefined)
    : null;

  return (
    <div
      className="rounded-2xl border p-4 sm:p-5"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--card-shadow)',
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--primary-muted)',
              borderColor: 'var(--primary-border)',
              color: 'var(--primary)',
            }}
          >
            {globalPercent === 100 ? (
              <Award className="w-5 h-5" strokeWidth={1.9} />
            ) : (
              <Sparkles className="w-5 h-5" strokeWidth={1.9} />
            )}
          </div>
          <div>
            <p className="text-sm font-bold" style={{ color: 'var(--foreground)' }}>
              {currentMeta ? 'Progreso del módulo y del curso' : 'Tu progreso en el curso'}
            </p>
            <p className="text-xs tabular-nums" style={{ color: 'var(--foreground-muted)' }}>
              {completedModules} de {modules.length} módulos completados •{' '}
              {completedUnits} de {totalUnits} actividades resueltas
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-center">
          {!currentMeta && mounted && completedUnits > 0 && (
            confirmReset ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    clearAllCourseProgress();
                    setConfirmReset(false);
                  }}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--danger)',
                    borderColor: 'var(--danger)',
                    color: '#FFFFFF',
                  }}
                >
                  Confirmar reinicio
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground-muted)',
                  }}
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer"
                style={{
                  backgroundColor: 'var(--surface-elevated)',
                  borderColor: 'var(--border)',
                  color: 'var(--foreground-muted)',
                }}
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>Reiniciar</span>
              </button>
            )
          )}

          <span
            className="text-lg font-extrabold tabular-nums"
            style={{ color: 'var(--primary-text)' }}
          >
            {globalPercent}%
          </span>
        </div>
      </div>

      {/* Barra global */}
      <div
        className="w-full h-2.5 rounded-full overflow-hidden border"
        style={{
          backgroundColor: 'var(--surface-elevated)',
          borderColor: 'var(--border)',
        }}
        role="progressbar"
        aria-valuenow={globalPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progreso global del curso"
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${globalPercent}%`,
            backgroundColor: 'var(--primary)',
          }}
        />
      </div>

      {/* Detalle del módulo actual */}
      {currentStats && (
        <div
          className="mt-3 pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums"
          style={{
            borderColor: 'var(--border)',
            color: 'var(--foreground-muted)',
          }}
        >
          <span>
            Este módulo:{' '}
            <strong style={{ color: 'var(--foreground)' }}>{currentStats.percent}%</strong>
          </span>
          <div className="flex items-center gap-4">
            <span>
              Checklist:{' '}
              <strong style={{ color: 'var(--foreground)' }}>
                {currentStats.checklistDone}/{currentStats.checklistTotal}
              </strong>
            </span>
            <span>
              Autoevaluación:{' '}
              <strong style={{ color: 'var(--foreground)' }}>
                {currentStats.quizDone}/{currentStats.quizTotal}
              </strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
