import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  BookMarked,
  Clock,
  GraduationCap,
  Headphones,
  HelpCircle,
  Layers,
  ListChecks,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import PublicHeader from '@/components/curso/PublicHeader';
import CourseProgressBar, {
  CourseProgressModuleMeta,
} from '@/components/curso/CourseProgressBar';
import MarkdownRenderer from '@/components/curso/MarkdownRenderer';
import CourseCampusClient, {
  ContinueCourseHeroCta,
} from '@/components/curso/CourseCampusClient';
import { getAllModuleSummaries, getCourseReferences } from '@/lib/curso';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Curso de Finanzas Personales y del Hogar | HogarIQ',
  description:
    'Aprende a organizar las finanzas de tu hogar paso a paso en 8 módulos organizados en 3 etapas con audio narrado, Modo Presentación, guías visuales y práctica real en HogarIQ.',
};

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
        {/* Hero del Campus */}
        <section
          className="border-b py-10 sm:py-12"
          style={{
            backgroundImage: 'var(--ambient-top)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-7">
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
                <span>3 Etapas • Lectura, Audio, Guías Visuales y Práctica en HogarIQ</span>
              </div>

              <h1
                className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight leading-tight"
                style={{ color: 'var(--foreground)' }}
              >
                Curso de Finanzas Personales y del Hogar
              </h1>

              <p
                className="text-base sm:text-lg leading-relaxed"
                style={{ color: 'var(--foreground-muted)' }}
              >
                Domina el presupuesto familiar, el margen diario, el fondo de emergencia, la
                salida de deudas y la protección patrimonial en 8 módulos guiados con narración en
                audio, Modo Presentación, guías visuales descargables y respaldo de 16 fuentes
                institucionales verificadas.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <ContinueCourseHeroCta modules={modules} />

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
                  <span>Galería Visual</span>
                </a>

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
              </div>
            </div>

            {/* Métricas rápidas unificadas */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              <div
                className="rounded-2xl border p-4"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  boxShadow: 'var(--card-shadow)',
                }}
              >
                <div
                  className="flex items-center gap-2 text-xs font-medium mb-1"
                  style={{ color: 'var(--foreground-muted)' }}
                >
                  <Layers className="w-4 h-4" style={{ color: 'var(--primary)' }} />
                  <span>Estructura</span>
                </div>
                <p className="text-lg font-extrabold tabular-nums" style={{ color: 'var(--foreground)' }}>
                  3 etapas • {modules.length} mód.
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
                <div
                  className="flex items-center gap-2 text-xs font-medium mb-1"
                  style={{ color: 'var(--foreground-muted)' }}
                >
                  <Clock className="w-4 h-4" style={{ color: 'var(--primary)' }} />
                  <span>Estudio guiado</span>
                </div>
                <p className="text-lg font-extrabold tabular-nums" style={{ color: 'var(--foreground)' }}>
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
                <div
                  className="flex items-center gap-2 text-xs font-medium mb-1"
                  style={{ color: 'var(--foreground-muted)' }}
                >
                  <Headphones className="w-4 h-4" style={{ color: 'var(--primary)' }} />
                  <span>Audio narrado</span>
                </div>
                <p className="text-lg font-extrabold tabular-nums" style={{ color: 'var(--foreground)' }}>
                  ~{totalAudioMinutes} min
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
                <div
                  className="flex items-center gap-2 text-xs font-medium mb-1"
                  style={{ color: 'var(--foreground-muted)' }}
                >
                  <ListChecks className="w-4 h-4" style={{ color: 'var(--primary)' }} />
                  <span>Práctica guiada</span>
                </div>
                <p className="text-lg font-extrabold tabular-nums" style={{ color: 'var(--foreground)' }}>
                  {modules.reduce((acc, m) => acc + m.checklist.length, 0)} pasos
                </p>
              </div>

              <div
                className="rounded-2xl border p-4 col-span-2 lg:col-span-1"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  boxShadow: 'var(--card-shadow)',
                }}
              >
                <div
                  className="flex items-center gap-2 text-xs font-medium mb-1"
                  style={{ color: 'var(--foreground-muted)' }}
                >
                  <HelpCircle className="w-4 h-4" style={{ color: 'var(--primary)' }} />
                  <span>Autoevaluaciones</span>
                </div>
                <p className="text-lg font-extrabold tabular-nums" style={{ color: 'var(--foreground)' }}>
                  {modules.reduce((acc, m) => acc + m.quiz.length, 0)} preguntas
                </p>
              </div>
            </div>

            {/* Barra de progreso global */}
            <CourseProgressBar modules={progressMeta} />
          </div>
        </section>

        {/* Campus unificado por pestañas */}
        <CourseCampusClient
          modules={modules}
          totalAudioMinutes={totalAudioMinutes}
          libraryTitles={{
            glosario: references.glosario?.title ?? 'Glosario Financiero y de HogarIQ',
            fuentes: references.fuentes?.title ?? 'Fuentes Verificadas y Fundamento Financiero',
            guiones: references.guionesGuia?.title ?? 'Guía de Locución y Guiones de Audio',
            readme: references.readme?.title ?? 'Guía Metodológica del Curso HogarIQ',
          }}
          libraryNodes={{
            glosario: references.glosario ? (
              <MarkdownRenderer
                markdown={references.glosario.contentMarkdown}
                skipFirstH1={true}
                citationHrefBase="#fuentes"
              />
            ) : null,
            fuentes: references.fuentes ? (
              <MarkdownRenderer
                markdown={references.fuentes.contentMarkdown}
                skipFirstH1={true}
                citationHrefBase="#fuentes"
              />
            ) : null,
            guiones: references.guionesGuia ? (
              <MarkdownRenderer
                markdown={references.guionesGuia.contentMarkdown}
                skipFirstH1={true}
                citationHrefBase="#fuentes"
              />
            ) : null,
            readme: references.readme ? (
              <MarkdownRenderer
                markdown={references.readme.contentMarkdown}
                skipFirstH1={true}
                citationHrefBase="#fuentes"
              />
            ) : null,
          }}
        />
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
          <p>HogarIQ • Curso de Finanzas Personales y del Hogar en español neutro.</p>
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
            <Link
              href="/login"
              className="hover:underline font-semibold"
              style={{ color: 'var(--primary-text)' }}
            >
              Iniciar Sesión
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
