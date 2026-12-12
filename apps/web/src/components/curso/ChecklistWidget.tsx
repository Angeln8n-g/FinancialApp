'use client';

import React from 'react';
import { Check, CheckCircle2, ListChecks } from 'lucide-react';
import { ChecklistItem } from '@/lib/curso';
import { InlineMarkdown } from './MarkdownRenderer';
import {
  saveModuleProgress,
  useCourseProgressState,
} from './CourseProgressBar';

export interface ChecklistWidgetProps {
  moduleSlug: string;
  items: ChecklistItem[];
}

export default function ChecklistWidget({ moduleSlug, items }: ChecklistWidgetProps) {
  const { progressMap, mounted } = useCourseProgressState();

  const completedIds = new Set(
    mounted ? progressMap[moduleSlug]?.completedChecklistIds ?? [] : []
  );

  const validCompletedCount = items.filter((item) => completedIds.has(item.id)).length;
  const allCompleted = items.length > 0 && validCompletedCount === items.length;

  const toggleItem = (itemId: string) => {
    saveModuleProgress(moduleSlug, (prev) => {
      const current = new Set(prev.completedChecklistIds ?? []);
      if (current.has(itemId)) {
        current.delete(itemId);
      } else {
        current.add(itemId);
      }
      return {
        ...prev,
        completedChecklistIds: Array.from(current),
      };
    });
  };

  if (items.length === 0) return null;

  return (
    <section
      id="checklist-de-accion"
      aria-labelledby="checklist-heading"
      className="rounded-2xl border p-5 sm:p-6 scroll-mt-24"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: allCompleted ? 'var(--primary-border)' : 'var(--border)',
        boxShadow: 'var(--card-shadow)',
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--primary-muted)',
              borderColor: 'var(--primary-border)',
              color: 'var(--primary)',
            }}
          >
            <ListChecks className="w-5 h-5" strokeWidth={1.9} />
          </div>
          <div>
            <h2
              id="checklist-heading"
              className="font-display text-lg sm:text-xl font-bold"
              style={{ color: 'var(--foreground)' }}
            >
              Checklist de acción
            </h2>
            <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
              Marca cada paso práctico a medida que lo apliques en tu hogar y en HogarIQ.
            </p>
          </div>
        </div>

        <span
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border tabular-nums self-start sm:self-center"
          style={{
            backgroundColor: allCompleted ? 'var(--primary-muted)' : 'var(--surface-elevated)',
            borderColor: allCompleted ? 'var(--primary-border)' : 'var(--border)',
            color: allCompleted ? 'var(--primary-text)' : 'var(--foreground-muted)',
          }}
        >
          {allCompleted && <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.2} />}
          <span>
            {validCompletedCount} de {items.length} completados
          </span>
        </span>
      </div>

      <ul className="space-y-2.5">
        {items.map((item) => {
          const isChecked = completedIds.has(item.id);
          return (
            <li key={item.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={isChecked}
                onClick={() => toggleItem(item.id)}
                className="w-full text-left flex items-start gap-3 p-3.5 rounded-xl border transition-colors cursor-pointer"
                style={{
                  backgroundColor: isChecked ? 'var(--primary-muted)' : 'var(--surface-elevated)',
                  borderColor: isChecked ? 'var(--primary-border)' : 'var(--border)',
                }}
              >
                <span
                  className="w-5 h-5 mt-0.5 rounded-md border flex items-center justify-center shrink-0 transition-colors"
                  style={{
                    backgroundColor: isChecked ? 'var(--primary)' : 'var(--surface)',
                    borderColor: isChecked ? 'var(--primary)' : 'var(--border-hover)',
                    color: isChecked ? 'var(--primary-foreground)' : 'transparent',
                  }}
                >
                  <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
                </span>
                <span
                  className={`text-sm leading-relaxed transition-colors ${
                    isChecked ? 'line-through opacity-85' : ''
                  }`}
                  style={{
                    color: isChecked ? 'var(--foreground-muted)' : 'var(--foreground)',
                  }}
                >
                  <InlineMarkdown text={item.text} disableLinks={true} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
