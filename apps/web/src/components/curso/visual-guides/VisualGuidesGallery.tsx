'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Image as ImageIcon,
  Layers,
  Maximize2,
  Presentation,
  Sparkles,
  X,
} from 'lucide-react';
import ModuleVisualDiagram, {
  VISUAL_GUIDE_LIST,
  VisualGuideMetadata,
} from './ModuleVisualDiagrams';
import { exportThemedSvg } from './ModuleVisualGuideSection';

function triggerImageDownload(imageSrc: string, filename: string): void {
  if (typeof window === 'undefined') return;
  const link = document.createElement('a');
  link.href = imageSrc;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export default function VisualGuidesGallery() {
  const [galleryMode, setGalleryMode] = useState<'illustration' | 'diagram'>('illustration');
  const [activeModal, setActiveModal] = useState<VisualGuideMetadata | null>(null);
  const [modalTab, setModalTab] = useState<'illustration' | 'diagram'>('illustration');
  const modalSvgRef = useRef<SVGSVGElement | null>(null);

  const openModal = (guide: VisualGuideMetadata, initialTab: 'illustration' | 'diagram') => {
    setActiveModal(guide);
    setModalTab(initialTab);
  };

  return (
    <section
      id="guias-visuales"
      aria-labelledby="visual-gallery-heading"
      className="scroll-mt-24 space-y-6"
    >
      {/* Cabecera de la galería visual */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border"
            style={{
              backgroundColor: 'var(--primary-muted)',
              borderColor: 'var(--primary-border)',
              color: 'var(--primary-text)',
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>8 ilustraciones editoriales + 8 infografías SVG interactivas</span>
          </div>
          <h2
            id="visual-gallery-heading"
            className="font-display text-2xl font-bold tracking-tight"
            style={{ color: 'var(--foreground)' }}
          >
            Galería de Guías Visuales del Curso
          </h2>
          <p className="text-sm max-w-2xl" style={{ color: 'var(--foreground-muted)' }}>
            Explora visualmente los 8 módulos antes o durante tu estudio. Cambia entre las
            ilustraciones conceptuales y las infografías con fórmulas, amplía cualquier lámina o
            descarga los materiales en JPG y SVG.
          </p>
        </div>

        {/* Selector global de modo */}
        <div
          className="inline-flex rounded-xl border p-1 self-start md:self-auto"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <button
            type="button"
            onClick={() => setGalleryMode('illustration')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            style={{
              backgroundColor:
                galleryMode === 'illustration' ? 'var(--primary-muted)' : 'transparent',
              color:
                galleryMode === 'illustration' ? 'var(--primary-text)' : 'var(--foreground-muted)',
            }}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Ilustraciones (.jpg)</span>
          </button>
          <button
            type="button"
            onClick={() => setGalleryMode('diagram')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            style={{
              backgroundColor: galleryMode === 'diagram' ? 'var(--primary-muted)' : 'transparent',
              color: galleryMode === 'diagram' ? 'var(--primary-text)' : 'var(--foreground-muted)',
            }}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Infografías y fórmulas (.svg)</span>
          </button>
        </div>
      </div>

      {/* Cuadrícula de las 8 guías visuales */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {VISUAL_GUIDE_LIST.map((guide) => (
          <article
            key={guide.slug}
            className="rounded-2xl border overflow-hidden flex flex-col justify-between transition-colors"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              boxShadow: 'var(--card-shadow)',
            }}
          >
            {/* Visual preview clickable */}
            <div>
              <div
                className="relative border-b overflow-hidden group cursor-pointer"
                style={{
                  backgroundColor: 'var(--surface-elevated)',
                  borderColor: 'var(--border)',
                }}
                onClick={() => openModal(guide, galleryMode)}
              >
                {galleryMode === 'illustration' ? (
                  <div className="aspect-[16/9] w-full overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={guide.imageSrc}
                      alt={`${guide.badge}: ${guide.title}`}
                      width={1200}
                      height={675}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                ) : (
                  <div className="p-2.5">
                    <ModuleVisualDiagram slug={guide.slug} />
                  </div>
                )}

                {galleryMode === 'illustration' && (
                  <span
                    className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[11px] font-bold tabular-nums border shadow-sm"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--primary-border)',
                      color: 'var(--primary-text)',
                    }}
                  >
                    Módulo {guide.moduleId}
                  </span>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openModal(guide, galleryMode);
                  }}
                  aria-label={`Ampliar ${guide.title}`}
                  className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border shadow-sm cursor-pointer"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground)',
                  }}
                >
                  <Maximize2 className="w-3 h-3" style={{ color: 'var(--primary)' }} />
                  <span>Ampliar</span>
                </button>
              </div>

              <div className="p-5 space-y-2">
                <h3
                  className="font-display text-base sm:text-lg font-bold leading-snug"
                  style={{ color: 'var(--foreground)' }}
                >
                  {guide.title}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--foreground-muted)' }}>
                  {guide.subtitle}
                </p>
              </div>
            </div>

            <div
              className="px-5 py-3.5 border-t flex flex-wrap items-center justify-between gap-2"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    openModal(guide, galleryMode === 'illustration' ? 'diagram' : 'illustration')
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground)',
                  }}
                >
                  {galleryMode === 'illustration' ? (
                    <>
                      <Layers className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                      <span>Ver infografía</span>
                    </>
                  ) : (
                    <>
                      <ImageIcon className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                      <span>Ver ilustración</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    triggerImageDownload(
                      guide.imageSrc,
                      `ilustracion-modulo-${guide.moduleId}-${guide.slug}.jpg`
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground-muted)',
                  }}
                >
                  <Download className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                  <span>JPG</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/curso/${guide.slug}#guion-de-audio`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-opacity hover:opacity-85"
                  style={{
                    backgroundColor: 'var(--primary-muted)',
                    borderColor: 'var(--primary-border)',
                    color: 'var(--primary-text)',
                  }}
                >
                  <Presentation className="w-3.5 h-3.5" />
                  <span>Presentar</span>
                </Link>

                <Link
                  href={`/curso/${guide.slug}#guia-visual`}
                  className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                  style={{ color: 'var(--primary-text)' }}
                >
                  <span>Abrir</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Modal lightbox para inspección en gran formato */}
      {activeModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Vista ampliada: ${activeModal.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.78)' }}
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-5xl rounded-2xl border p-4 sm:p-6 space-y-4 max-h-[92vh] overflow-y-auto"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--primary-border)',
              boxShadow: 'var(--card-shadow)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: 'var(--primary-text)' }}
                >
                  {activeModal.badge} • Módulo {activeModal.moduleId}
                </span>
                <h3
                  className="font-display text-lg sm:text-xl font-bold"
                  style={{ color: 'var(--foreground)' }}
                >
                  {activeModal.title}
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--foreground-muted)' }}>
                  {activeModal.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Cerrar vista ampliada"
                className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer"
                style={{
                  backgroundColor: 'var(--surface-elevated)',
                  borderColor: 'var(--border)',
                  color: 'var(--foreground)',
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="inline-flex rounded-xl border p-0.5"
                style={{
                  backgroundColor: 'var(--surface-elevated)',
                  borderColor: 'var(--border)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setModalTab('illustration')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor:
                      modalTab === 'illustration' ? 'var(--primary-muted)' : 'transparent',
                    color:
                      modalTab === 'illustration'
                        ? 'var(--primary-text)'
                        : 'var(--foreground-muted)',
                  }}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Ilustración editorial</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModalTab('diagram')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor:
                      modalTab === 'diagram' ? 'var(--primary-muted)' : 'transparent',
                    color:
                      modalTab === 'diagram' ? 'var(--primary-text)' : 'var(--foreground-muted)',
                  }}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Infografía con fórmulas (SVG)</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    triggerImageDownload(
                      activeModal.imageSrc,
                      `ilustracion-modulo-${activeModal.moduleId}-${activeModal.slug}.jpg`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground)',
                  }}
                >
                  <Download className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                  <span>Descargar JPG</span>
                </button>

                {modalTab === 'diagram' && (
                  <button
                    type="button"
                    onClick={() =>
                      exportThemedSvg(
                        modalSvgRef.current,
                        `guia-visual-modulo-${activeModal.moduleId}-${activeModal.slug}.svg`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer"
                    style={{
                      backgroundColor: 'var(--surface-elevated)',
                      borderColor: 'var(--border)',
                      color: 'var(--foreground)',
                    }}
                  >
                    <Download className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                    <span>Descargar SVG</span>
                  </button>
                )}

                <Link
                  href={`/curso/${activeModal.slug}#guion-de-audio`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--primary-foreground)',
                  }}
                >
                  <Presentation className="w-3.5 h-3.5" />
                  <span>Abrir en Modo Presentación</span>
                </Link>
              </div>
            </div>

            <div
              className="rounded-xl border overflow-hidden p-2 sm:p-3"
              style={{
                backgroundColor: 'var(--surface-elevated)',
                borderColor: 'var(--border)',
              }}
            >
              {modalTab === 'illustration' ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={activeModal.imageSrc}
                  alt={`${activeModal.badge}: ${activeModal.title}`}
                  className="w-full h-auto rounded-lg block"
                />
              ) : (
                <ModuleVisualDiagram slug={activeModal.slug} svgRef={modalSvgRef} />
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {activeModal.takeaways.map((point, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border p-3 flex items-start gap-2"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: 'var(--border)',
                  }}
                >
                  <CheckCircle2
                    className="w-4 h-4 mt-0.5 shrink-0"
                    style={{ color: 'var(--primary)' }}
                  />
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--foreground-muted)' }}>
                    {point}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
