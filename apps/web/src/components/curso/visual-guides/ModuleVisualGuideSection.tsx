'use client';

import React, { useRef, useState } from 'react';
import { CheckCircle2, Download, Image as ImageIcon, Layers, Maximize2, Sparkles, X } from 'lucide-react';
import ModuleVisualDiagram, { getVisualGuideMeta } from './ModuleVisualDiagrams';

export interface ModuleVisualGuideSectionProps {
  moduleSlug: string;
  moduleId: string;
}

const THEME_VARS = [
  '--background',
  '--surface',
  '--surface-elevated',
  '--border',
  '--primary',
  '--primary-muted',
  '--primary-border',
  '--primary-text',
  '--primary-foreground',
  '--foreground',
  '--foreground-muted',
  '--foreground-subtle',
] as const;

export function exportThemedSvg(svgEl: SVGSVGElement | null, filename: string): void {
  if (!svgEl || typeof window === 'undefined') return;
  const computed = window.getComputedStyle(document.documentElement);
  const resolvedVars = THEME_VARS.map((v) => {
    const val = computed.getPropertyValue(v).trim();
    return val ? `${v}:${val}` : '';
  })
    .filter(Boolean)
    .join(';');

  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('style', resolvedVars);
  clone.setAttribute('width', '1380');
  clone.setAttribute('height', '660');

  const serializer = new XMLSerializer();
  const svgString = `<?xml version="1.0" encoding="UTF-8"?>\n${serializer.serializeToString(clone)}`;
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function ModuleVisualGuideSection({
  moduleSlug,
  moduleId,
}: ModuleVisualGuideSectionProps) {
  const meta = getVisualGuideMeta(moduleSlug);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [viewMode, setViewMode] = useState<'both' | 'diagram' | 'illustration'>('both');
  const [isExpanded, setIsExpanded] = useState(false);

  if (!meta) return null;

  const handleDownloadSvg = () => {
    exportThemedSvg(svgRef.current, `guia-visual-modulo-${moduleId}-${moduleSlug}.svg`);
  };

  const handleDownloadImage = () => {
    if (typeof window === 'undefined') return;
    const link = document.createElement('a');
    link.href = meta.imageSrc;
    link.download = `ilustracion-modulo-${moduleId}-${moduleSlug}.jpg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <section
      id="guia-visual"
      aria-labelledby="visual-guide-heading"
      className="rounded-2xl border p-5 sm:p-6 scroll-mt-24 space-y-5"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--card-shadow)',
      }}
    >
      {/* Cabecera */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="flex items-start gap-3">
          <div
            className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5"
            style={{
              backgroundColor: 'var(--primary-muted)',
              borderColor: 'var(--primary-border)',
              color: 'var(--primary)',
            }}
          >
            <Sparkles className="w-5 h-5" strokeWidth={1.9} />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="visual-guide-heading"
                className="font-display text-lg sm:text-xl font-bold"
                style={{ color: 'var(--foreground)' }}
              >
                {meta.title}
              </h2>
              <span
                className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border"
                style={{
                  backgroundColor: 'var(--primary-muted)',
                  borderColor: 'var(--primary-border)',
                  color: 'var(--primary-text)',
                }}
              >
                {meta.badge}
              </span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--foreground-muted)' }}>
              {meta.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-xl border p-0.5"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border)',
            }}
          >
            <button
              type="button"
              onClick={() => setViewMode('both')}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer"
              style={{
                backgroundColor: viewMode === 'both' ? 'var(--primary-muted)' : 'transparent',
                color: viewMode === 'both' ? 'var(--primary-text)' : 'var(--foreground-muted)',
              }}
            >
              Vista completa
            </button>
            <button
              type="button"
              onClick={() => setViewMode('illustration')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer"
              style={{
                backgroundColor:
                  viewMode === 'illustration' ? 'var(--primary-muted)' : 'transparent',
                color:
                  viewMode === 'illustration' ? 'var(--primary-text)' : 'var(--foreground-muted)',
              }}
            >
              <ImageIcon className="w-3 h-3" />
              <span>Ilustración</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('diagram')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer"
              style={{
                backgroundColor: viewMode === 'diagram' ? 'var(--primary-muted)' : 'transparent',
                color: viewMode === 'diagram' ? 'var(--primary-text)' : 'var(--foreground-muted)',
              }}
            >
              <Layers className="w-3 h-3" />
              <span>Infografía</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--foreground)',
            }}
          >
            <Maximize2 className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
            <span>Ampliar</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadImage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--foreground)',
            }}
          >
            <Download className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
            <span>Imagen (.jpg)</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--foreground)',
            }}
          >
            <Download className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
            <span>Diagrama (.svg)</span>
          </button>
        </div>
      </div>

      {/* Ilustración editorial + Infografía vectorial adaptable al tema */}
      <div
        className={`grid grid-cols-1 ${
          viewMode === 'both' ? 'lg:grid-cols-12' : ''
        } gap-4 items-stretch`}
      >
        {(viewMode === 'both' || viewMode === 'illustration') && (
          <figure
            className={`${
              viewMode === 'both' ? 'lg:col-span-5' : ''
            } rounded-xl border overflow-hidden flex flex-col justify-between`}
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="w-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={meta.imageSrc}
                alt={`${meta.badge}: ${meta.title}`}
                width={1200}
                height={675}
                loading="lazy"
                decoding="async"
                className="w-full h-auto object-cover block"
              />
            </div>
            <figcaption
              className="px-3.5 py-2.5 text-[11.5px] leading-relaxed border-t"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--foreground-muted)',
              }}
            >
              <strong style={{ color: 'var(--foreground)' }}>Ilustración conceptual:</strong>{' '}
              {meta.subtitle}
            </figcaption>
          </figure>
        )}

        {(viewMode === 'both' || viewMode === 'diagram') && (
          <div
            className={`${
              viewMode === 'both' ? 'lg:col-span-7' : ''
            } rounded-xl border overflow-hidden p-2 sm:p-3 flex items-center`}
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border)',
            }}
          >
            <ModuleVisualDiagram slug={moduleSlug} svgRef={svgRef} />
          </div>
        )}
      </div>

      {/* Puntos clave */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {meta.takeaways.map((point, idx) => (
          <div
            key={idx}
            className="rounded-xl border p-3.5 flex items-start gap-2.5"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border)',
            }}
          >
            <CheckCircle2
              className="w-4 h-4 mt-0.5 shrink-0"
              style={{ color: 'var(--primary)' }}
              strokeWidth={2}
            />
            <p className="text-xs leading-relaxed" style={{ color: 'var(--foreground-muted)' }}>
              {point}
            </p>
          </div>
        ))}
      </div>

      {/* Modal de ampliación */}
      {isExpanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Vista ampliada: ${meta.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.78)' }}
          onClick={() => setIsExpanded(false)}
        >
          <div
            className="w-full max-w-6xl rounded-2xl border p-4 sm:p-6 space-y-4 max-h-[92vh] overflow-y-auto"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--primary-border)',
              boxShadow: 'var(--card-shadow)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <span
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: 'var(--primary-text)' }}
                >
                  {meta.badge} • Vista ampliada
                </span>
                <h3
                  className="font-display text-base sm:text-lg font-bold"
                  style={{ color: 'var(--foreground)' }}
                >
                  {meta.title}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadImage}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground)',
                  }}
                >
                  <Download className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                  <span>Descargar .jpg</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground)',
                  }}
                >
                  <Download className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                  <span>Descargar .svg</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsExpanded(false)}
                  aria-label="Cerrar vista ampliada"
                  className="w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground)',
                  }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div
                className="lg:col-span-5 rounded-xl border overflow-hidden"
                style={{
                  backgroundColor: 'var(--surface-elevated)',
                  borderColor: 'var(--border)',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={meta.imageSrc}
                  alt={`${meta.badge}: ${meta.title}`}
                  className="w-full h-auto block"
                />
              </div>
              <div
                className="lg:col-span-7 rounded-xl border p-2 sm:p-4"
                style={{
                  backgroundColor: 'var(--surface-elevated)',
                  borderColor: 'var(--border)',
                }}
              >
                <ModuleVisualDiagram slug={moduleSlug} />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
