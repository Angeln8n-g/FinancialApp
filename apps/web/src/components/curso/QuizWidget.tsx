'use client';

import React from 'react';
import {
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  XCircle,
  Trophy,
} from 'lucide-react';
import { QuizQuestion } from '@/lib/curso';
import { InlineMarkdown } from './MarkdownRenderer';
import {
  saveModuleProgress,
  useCourseProgressState,
} from './CourseProgressBar';

export interface QuizWidgetProps {
  moduleSlug: string;
  questions: QuizQuestion[];
}

export default function QuizWidget({ moduleSlug, questions }: QuizWidgetProps) {
  const { progressMap, mounted } = useCourseProgressState();

  const savedAnswers = mounted ? progressMap[moduleSlug]?.quizAnswers ?? {} : {};

  const answeredCount = questions.filter((q) => Boolean(savedAnswers[q.id])).length;
  const correctCount = questions.filter(
    (q) => savedAnswers[q.id] === q.correctAnswer
  ).length;
  const allAnswered = questions.length > 0 && answeredCount === questions.length;

  const selectOption = (questionId: string, letter: 'A' | 'B' | 'C' | 'D') => {
    saveModuleProgress(moduleSlug, (prev) => {
      const nextAnswers = {
        ...(prev.quizAnswers ?? {}),
        [questionId]: letter,
      };
      const nextCorrect = questions.filter(
        (q) => nextAnswers[q.id] === q.correctAnswer
      ).length;
      return {
        ...prev,
        quizAnswers: nextAnswers,
        quizCorrectCount: nextCorrect,
        quizTotal: questions.length,
      };
    });
  };

  const resetQuiz = () => {
    saveModuleProgress(moduleSlug, (prev) => ({
      ...prev,
      quizAnswers: {},
      quizCorrectCount: 0,
      quizTotal: questions.length,
    }));
  };

  if (questions.length === 0) return null;

  return (
    <section
      id="autoevaluacion"
      aria-labelledby="quiz-heading"
      className="rounded-2xl border p-5 sm:p-6 scroll-mt-24"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: allAnswered ? 'var(--primary-border)' : 'var(--border)',
        boxShadow: 'var(--card-shadow)',
      }}
    >
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-6 border-b"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--primary-muted)',
              borderColor: 'var(--primary-border)',
              color: 'var(--primary)',
            }}
          >
            <HelpCircle className="w-5 h-5" strokeWidth={1.9} />
          </div>
          <div>
            <h2
              id="quiz-heading"
              className="font-display text-lg sm:text-xl font-bold"
              style={{ color: 'var(--foreground)' }}
            >
              Autoevaluación del módulo
            </h2>
            <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
              Selecciona una respuesta para comprobar tu comprensión con retroalimentación inmediata.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border tabular-nums"
            style={{
              backgroundColor: allAnswered ? 'var(--primary-muted)' : 'var(--surface-elevated)',
              borderColor: allAnswered ? 'var(--primary-border)' : 'var(--border)',
              color: allAnswered ? 'var(--primary-text)' : 'var(--foreground-muted)',
            }}
          >
            {allAnswered && <Trophy className="w-3.5 h-3.5" strokeWidth={2} />}
            <span>
              {correctCount}/{questions.length} correctas
            </span>
          </span>

          {mounted && answeredCount > 0 && (
            <button
              type="button"
              onClick={resetQuiz}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--surface-elevated)',
                borderColor: 'var(--border)',
                color: 'var(--foreground-muted)',
              }}
              title="Reiniciar autoevaluación"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Reintentar</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {questions.map((q) => {
          const selected = savedAnswers[q.id];
          const isAnswered = Boolean(selected);
          const isCorrect = selected === q.correctAnswer;

          return (
            <div
              key={q.id}
              className="rounded-2xl border p-4 sm:p-5"
              style={{
                backgroundColor: 'var(--surface-elevated)',
                borderColor: 'var(--border)',
              }}
            >
              <p
                className="text-sm sm:text-[15px] font-semibold leading-relaxed mb-3.5"
                style={{ color: 'var(--foreground)' }}
              >
                <span
                  className="inline-block mr-2 px-2 py-0.5 rounded-md text-xs font-bold tabular-nums border"
                  style={{
                    backgroundColor: 'var(--primary-muted)',
                    borderColor: 'var(--primary-border)',
                    color: 'var(--primary-text)',
                  }}
                >
                  Pregunta {q.number}
                </span>
                <InlineMarkdown text={q.question} disableLinks={true} />
              </p>

              <div className="space-y-2" role="radiogroup" aria-label={`Pregunta ${q.number}`}>
                {q.options.map((opt) => {
                  const isThisSelected = selected === opt.letter;
                  const isThisCorrect = opt.letter === q.correctAnswer;

                  let bgColor = 'var(--surface)';
                  let borderColor = 'var(--border)';
                  let badgeBg = 'var(--surface-elevated)';
                  let badgeColor = 'var(--foreground-muted)';

                  if (isAnswered) {
                    if (isThisCorrect) {
                      bgColor = 'color-mix(in srgb, var(--success) 12%, var(--surface))';
                      borderColor = 'var(--success)';
                      badgeBg = 'var(--success)';
                      badgeColor = '#FFFFFF';
                    } else if (isThisSelected && !isThisCorrect) {
                      bgColor = 'color-mix(in srgb, var(--danger) 12%, var(--surface))';
                      borderColor = 'var(--danger)';
                      badgeBg = 'var(--danger)';
                      badgeColor = '#FFFFFF';
                    }
                  }

                  return (
                    <button
                      key={opt.letter}
                      type="button"
                      role="radio"
                      aria-checked={isThisSelected}
                      onClick={() => selectOption(q.id, opt.letter)}
                      className="w-full text-left flex items-start gap-3 p-3 rounded-xl border transition-colors cursor-pointer"
                      style={{
                        backgroundColor: bgColor,
                        borderColor,
                      }}
                    >
                      <span
                        className="w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums border"
                        style={{
                          backgroundColor: badgeBg,
                          borderColor: isAnswered && (isThisCorrect || isThisSelected) ? borderColor : 'var(--border)',
                          color: badgeColor,
                        }}
                      >
                        {opt.letter}
                      </span>

                      <span
                        className="text-sm leading-relaxed flex-1"
                        style={{ color: 'var(--foreground)' }}
                      >
                        <InlineMarkdown text={opt.text} disableLinks={true} />
                      </span>

                      {isAnswered && isThisCorrect && (
                        <CheckCircle2
                          className="w-4 h-4 shrink-0 mt-1"
                          style={{ color: 'var(--success)' }}
                          strokeWidth={2.2}
                        />
                      )}
                      {isAnswered && isThisSelected && !isThisCorrect && (
                        <XCircle
                          className="w-4 h-4 shrink-0 mt-1"
                          style={{ color: 'var(--danger)' }}
                          strokeWidth={2.2}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className="mt-4 p-3.5 rounded-xl border text-xs sm:text-sm leading-relaxed"
                  style={{
                    backgroundColor: isCorrect
                      ? 'color-mix(in srgb, var(--success) 10%, var(--surface))'
                      : 'color-mix(in srgb, var(--danger) 10%, var(--surface))',
                    borderColor: isCorrect ? 'var(--success)' : 'var(--danger)',
                    color: 'var(--foreground)',
                  }}
                >
                  <p className="font-bold mb-1 flex items-center gap-1.5">
                    {isCorrect ? (
                      <>
                        <CheckCircle2
                          className="w-4 h-4 shrink-0"
                          style={{ color: 'var(--success)' }}
                        />
                        <span>Respuesta correcta ({q.correctAnswer})</span>
                      </>
                    ) : (
                      <>
                        <XCircle
                          className="w-4 h-4 shrink-0"
                          style={{ color: 'var(--danger)' }}
                        />
                        <span>
                          Respuesta seleccionada: {selected}. La correcta es {q.correctAnswer}.
                        </span>
                      </>
                    )}
                  </p>
                  {q.explanation && (
                    <p style={{ color: 'var(--foreground-muted)' }}>
                      <InlineMarkdown
                        text={q.explanation}
                        citationHrefBase="#fuentes-consultadas"
                      />
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {allAnswered && (
        <div
          className="mt-6 p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--primary-muted)',
            borderColor: 'var(--primary-border)',
          }}
        >
          <div className="flex items-center gap-3">
            <Trophy className="w-5 h-5 shrink-0" style={{ color: 'var(--primary)' }} />
            <div>
              <p className="text-sm font-bold" style={{ color: 'var(--foreground)' }}>
                Autoevaluación completada: {correctCount} de {questions.length} aciertos
              </p>
              <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
                {correctCount === questions.length
                  ? 'Excelente dominio de los conceptos de este módulo.'
                  : 'Revisa las explicaciones anteriores o vuelve a intentarlo cuando desees.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
