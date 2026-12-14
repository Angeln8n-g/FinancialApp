'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Download,
  Eye,
  EyeOff,
  Headphones,
  Image as ImageIcon,
  Layers,
  Maximize2,
  Mic,
  Minimize2,
  MonitorPlay,
  Pause,
  Play,
  Presentation,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import type { CourseAudioScript } from '@/lib/curso';
import { InlineMarkdown } from './MarkdownRenderer';
import ModuleVisualDiagram, { getVisualGuideMeta } from './visual-guides/ModuleVisualDiagrams';

export interface AudioScriptPlayerProps {
  script: CourseAudioScript;
}

type PlaybackStatus = 'idle' | 'playing' | 'paused';

const SPEED_OPTIONS = [0.85, 1, 1.15, 1.25, 1.5] as const;

function pickPreferredSpanishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;
  const spanishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('es'));
  if (spanishVoices.length === 0) return voices[0] ?? null;

  const naturalPreferred = spanishVoices.find((v) =>
    /(natural|neural|google|microsoft|sabina|dalia|helena|elena|jorge|alvaro|monica|paulina)/i.test(
      v.name
    )
  );
  if (naturalPreferred) return naturalPreferred;

  const neutralLang = spanishVoices.find((v) =>
    /^(es-419|es-us|es-mx|es-es|es-co)$/i.test(v.lang)
  );
  return neutralLang ?? spanishVoices[0];
}

export default function AudioScriptPlayer({ script }: AudioScriptPlayerProps) {
  const [status, setStatus] = useState<PlaybackStatus>('idle');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [rate, setRate] = useState<number>(1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState<string>('');
  const [isScriptOpen, setIsScriptOpen] = useState<boolean>(false);
  const [isPresentationOpen, setIsPresentationOpen] = useState<boolean>(false);
  const [presentationTab, setPresentationTab] = useState<'illustration' | 'diagram' | 'keypoints'>(
    'diagram'
  );
  const [showTeleprompter, setShowTeleprompter] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showProductionCues, setShowProductionCues] = useState<boolean>(true);
  const [copiedMode, setCopiedMode] = useState<'none' | 'clean'>('none');
  const [speechUnavailable, setSpeechUnavailable] = useState<boolean>(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const sessionTokenRef = useRef<number>(0);
  const rateRef = useRef<number>(rate);
  const voiceUriRef = useRef<string>(selectedVoiceUri);
  const voicesRef = useRef<SpeechSynthesisVoice[]>(voices);

  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  useEffect(() => {
    voiceUriRef.current = selectedVoiceUri;
  }, [selectedVoiceUri]);

  useEffect(() => {
    voicesRef.current = voices;
  }, [voices]);

  useEffect(() => {
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
    if (!synth) {
      const timer = globalThis.setTimeout(() => setSpeechUnavailable(true), 0);
      return () => globalThis.clearTimeout(timer);
    }

    const syncVoices = () => {
      const available = synth.getVoices();
      const spanishFirst = [
        ...available.filter((v) => v.lang.toLowerCase().startsWith('es')),
        ...available.filter((v) => !v.lang.toLowerCase().startsWith('es')),
      ];
      setVoices(spanishFirst);
      setSelectedVoiceUri((prev) => {
        if (prev && spanishFirst.some((v) => v.voiceURI === prev)) return prev;
        const preferred = pickPreferredSpanishVoice(spanishFirst);
        return preferred?.voiceURI ?? '';
      });
    };

    const initTimer = globalThis.setTimeout(syncVoices, 0);
    synth.addEventListener?.('voiceschanged', syncVoices);

    return () => {
      globalThis.clearTimeout(initTimer);
      synth.removeEventListener?.('voiceschanged', syncVoices);
      sessionTokenRef.current += 1;
      synth.cancel();
    };
  }, []);

  const stopPlayback = useCallback(() => {
    sessionTokenRef.current += 1;
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
    synth?.cancel();
    setStatus('idle');
  }, []);

  const speakFromIndex = useCallback(
    (startIndex: number) => {
      const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
      if (!synth) {
        setSpeechUnavailable(true);
        return;
      }

      const playSegment = (index: number) => {
        if (index < 0 || index >= script.segments.length) {
          stopPlayback();
          return;
        }

        sessionTokenRef.current += 1;
        const mySession = sessionTokenRef.current;
        synth.cancel();

        const segment = script.segments[index];
        setActiveIndex(index);
        setStatus('playing');

        const utterance = new SpeechSynthesisUtterance(segment.spokenText);
        utterance.lang = 'es-419';
        utterance.rate = rateRef.current;

        const currentVoices = voicesRef.current;
        const chosenVoice =
          currentVoices.find((v) => v.voiceURI === voiceUriRef.current) ??
          pickPreferredSpanishVoice(currentVoices);
        if (chosenVoice) {
          utterance.voice = chosenVoice;
          utterance.lang = chosenVoice.lang;
        }

        utterance.onend = () => {
          if (sessionTokenRef.current !== mySession) return;
          const nextIndex = index + 1;
          if (nextIndex < script.segments.length) {
            playSegment(nextIndex);
          } else {
            setStatus('idle');
          }
        };

        utterance.onerror = () => {
          if (sessionTokenRef.current !== mySession) return;
          setStatus('idle');
        };

        synth.speak(utterance);
      };

      playSegment(startIndex);
    },
    [script.segments, stopPlayback]
  );

  const handlePlayPause = () => {
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
    if (!synth) {
      setSpeechUnavailable(true);
      return;
    }

    if (status === 'playing') {
      synth.pause();
      setStatus('paused');
      return;
    }

    if (status === 'paused') {
      synth.resume();
      setStatus('playing');
      return;
    }

    speakFromIndex(activeIndex);
  };

  const handleSelectSegment = (index: number, autoPlay: boolean) => {
    setActiveIndex(index);
    if (autoPlay || status === 'playing') {
      speakFromIndex(index);
    } else if (status === 'paused') {
      stopPlayback();
    }
  };

  const handlePrevSegment = useCallback(() => {
    const target = Math.max(0, activeIndex - 1);
    setActiveIndex(target);
    if (status === 'playing') {
      speakFromIndex(target);
    } else if (status === 'paused') {
      stopPlayback();
    }
  }, [activeIndex, status, speakFromIndex, stopPlayback]);

  const handleNextSegment = useCallback(() => {
    const target = Math.min(script.segments.length - 1, activeIndex + 1);
    setActiveIndex(target);
    if (status === 'playing') {
      speakFromIndex(target);
    } else if (status === 'paused') {
      stopPlayback();
    }
  }, [activeIndex, script.segments.length, status, speakFromIndex, stopPlayback]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!isPresentationOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const targetTag = (event.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (targetTag === 'input' || targetTag === 'textarea' || targetTag === 'select') return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNextSegment();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrevSegment();
      } else if (event.key === 'Escape' && !document.fullscreenElement) {
        setIsPresentationOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPresentationOpen, handleNextSegment, handlePrevSegment]);

  const handleToggleFullscreen = async () => {
    const el = stageRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
      }
    } catch {
      // Fallback silently if fullscreen is restricted
    }
  };

  const handleRateChange = (nextRate: number) => {
    setRate(nextRate);
    rateRef.current = nextRate;
    if (status === 'playing') {
      speakFromIndex(activeIndex);
    }
  };

  const handleVoiceChange = (nextUri: string) => {
    setSelectedVoiceUri(nextUri);
    voiceUriRef.current = nextUri;
    if (status === 'playing') {
      speakFromIndex(activeIndex);
    }
  };

  const cleanVoiceoverText = useMemo(() => {
    return script.segments
      .map((seg) => `[${seg.timecode}] ${seg.title}\n\n${seg.spokenText}`)
      .join('\n\n---\n\n');
  }, [script.segments]);

  const handleCopyCleanScript = async () => {
    try {
      await navigator.clipboard.writeText(cleanVoiceoverText);
      setCopiedMode('clean');
      window.setTimeout(() => setCopiedMode('none'), 2200);
    } catch {
      setCopiedMode('none');
    }
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([script.rawMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `guion-modulo-${script.id}-${script.slug}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const activeSegment = script.segments[activeIndex] ?? script.segments[0];
  const visualMeta = getVisualGuideMeta(script.slug);
  const progressPct = Math.round(((activeIndex + 1) / script.segments.length) * 100);
  const spanishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('es'));
  const voiceSelectList = spanishVoices.length > 0 ? spanishVoices : voices.slice(0, 8);

  if (script.segments.length === 0) return null;

  return (
    <section
      id="guion-de-audio"
      aria-labelledby="audio-script-heading"
      className="rounded-2xl border p-5 sm:p-6 scroll-mt-24 space-y-5"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: status === 'playing' ? 'var(--primary-border)' : 'var(--border)',
        boxShadow: 'var(--card-shadow)',
      }}
    >
      {/* Cabecera */}
      <div
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b"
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
            <Headphones className="w-5 h-5" strokeWidth={1.9} />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="audio-script-heading"
                className="font-display text-lg sm:text-xl font-bold"
                style={{ color: 'var(--foreground)' }}
              >
                Guion y narración en audio
              </h2>
              <span
                className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border tabular-nums"
                style={{
                  backgroundColor: 'var(--primary-muted)',
                  borderColor: 'var(--primary-border)',
                  color: 'var(--primary-text)',
                }}
              >
                Episodio {script.id} • ~{script.estimatedAudioMinutes} min
              </span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--foreground-muted)' }}>
              Escucha la exposición narrada por capítulos en tu navegador o utiliza este guion de
              locución ({script.wordCount} palabras • tono: {script.tone}) para presentar o grabar
              el módulo.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPresentationOpen((prev) => !prev)}
            aria-expanded={isPresentationOpen}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer"
            style={{
              backgroundColor: isPresentationOpen ? 'var(--primary)' : 'var(--primary-muted)',
              borderColor: 'var(--primary-border)',
              color: isPresentationOpen ? 'var(--primary-foreground)' : 'var(--primary-text)',
            }}
          >
            <Presentation className="w-3.5 h-3.5 shrink-0" />
            <span>{isPresentationOpen ? 'Cerrar presentación' : 'Modo Presentación'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyCleanScript}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--foreground)',
            }}
          >
            {copiedMode === 'clean' ? (
              <>
                <Check className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                <span>Texto copiado</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                <span>Copiar locución</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--foreground)',
            }}
          >
            <Download className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
            <span>Descargar guion (.md)</span>
          </button>

          <button
            type="button"
            onClick={() => setIsScriptOpen((prev) => !prev)}
            aria-expanded={isScriptOpen}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer"
            style={{
              backgroundColor: isScriptOpen ? 'var(--primary-muted)' : 'var(--surface-elevated)',
              borderColor: isScriptOpen ? 'var(--primary-border)' : 'var(--border)',
              color: isScriptOpen ? 'var(--primary-text)' : 'var(--foreground)',
            }}
          >
            <span>{isScriptOpen ? 'Ocultar guion' : 'Ver guion completo'}</span>
            {isScriptOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Controles de reproducción */}
      <div
        className="rounded-xl border p-4 space-y-4"
        style={{
          backgroundColor: 'var(--surface-elevated)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={handlePlayPause}
              disabled={speechUnavailable}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-foreground)',
              }}
            >
              {status === 'playing' ? (
                <>
                  <Pause className="w-4 h-4 shrink-0" />
                  <span>Pausar audio</span>
                </>
              ) : status === 'paused' ? (
                <>
                  <Play className="w-4 h-4 shrink-0" />
                  <span>Continuar</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 shrink-0" />
                  <span>Escuchar capítulo</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrevSegment}
              disabled={activeIndex === 0}
              aria-label="Capítulo anterior"
              className="w-9 h-9 rounded-xl border flex items-center justify-center transition-opacity hover:opacity-85 disabled:opacity-40 cursor-pointer"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--foreground)',
              }}
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleNextSegment}
              disabled={activeIndex >= script.segments.length - 1}
              aria-label="Capítulo siguiente"
              className="w-9 h-9 rounded-xl border flex items-center justify-center transition-opacity hover:opacity-85 disabled:opacity-40 cursor-pointer"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--foreground)',
              }}
            >
              <SkipForward className="w-4 h-4" />
            </button>

            {status !== 'idle' && (
              <button
                type="button"
                onClick={stopPlayback}
                aria-label="Detener narración"
                className="w-9 h-9 rounded-xl border flex items-center justify-center transition-opacity hover:opacity-85 cursor-pointer"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--foreground-muted)',
                }}
              >
                <Square className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Velocidad */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-medium" style={{ color: 'var(--foreground-muted)' }}>
                Velocidad:
              </span>
              <div
                className="inline-flex rounded-lg border p-0.5"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
              >
                {SPEED_OPTIONS.map((spd) => {
                  const selected = rate === spd;
                  return (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => handleRateChange(spd)}
                      className="px-2 py-0.5 rounded-md text-[11px] font-semibold tabular-nums transition-colors cursor-pointer"
                      style={{
                        backgroundColor: selected ? 'var(--primary-muted)' : 'transparent',
                        color: selected ? 'var(--primary-text)' : 'var(--foreground-muted)',
                      }}
                    >
                      {spd}x
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selector de voz */}
            {voiceSelectList.length > 0 && (
              <label className="inline-flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--foreground-muted)' }}>
                <Volume2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--primary)' }} />
                <span className="sr-only">Voz de narración</span>
                <select
                  aria-label="Voz de narración"
                  value={selectedVoiceUri}
                  onChange={(e) => handleVoiceChange(e.target.value)}
                  className="max-w-[180px] rounded-lg border px-2 py-1 text-[11px] font-medium truncate"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground)',
                  }}
                >
                  {voiceSelectList.map((voice) => (
                    <option key={voice.voiceURI} value={voice.voiceURI}>
                      {voice.name} ({voice.lang})
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        </div>

        {/* Estado actual y capítulos */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="px-2 py-0.5 rounded-md font-mono font-bold tabular-nums shrink-0"
                style={{
                  backgroundColor: 'var(--primary-muted)',
                  color: 'var(--primary-text)',
                }}
              >
                {activeSegment.timecode}
              </span>
              <span className="font-semibold truncate" style={{ color: 'var(--foreground)' }}>
                {activeSegment.title}
              </span>
            </div>
            <span className="text-[11px] tabular-nums shrink-0" style={{ color: 'var(--foreground-muted)' }}>
              Capítulo {activeIndex + 1} de {script.segments.length}
              {status === 'playing' ? ' • Reproduciendo' : status === 'paused' ? ' • En pausa' : ''}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {script.segments.map((seg, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => handleSelectSegment(idx, false)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isActive ? 'var(--primary-muted)' : 'var(--surface)',
                    borderColor: isActive ? 'var(--primary-border)' : 'var(--border)',
                    color: isActive ? 'var(--primary-text)' : 'var(--foreground-muted)',
                  }}
                >
                  <span className="font-mono tabular-nums font-semibold">{seg.timecode}</span>
                  <span className="truncate max-w-[190px]">{seg.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {speechUnavailable && (
          <p className="text-xs leading-relaxed" style={{ color: 'var(--foreground-muted)' }}>
            Tu navegador no expone síntesis de voz local, pero puedes desplegar, copiar o descargar
            el guion completo para narrarlo o grabarlo externamente.
          </p>
        )}
      </div>

      {/* Modo Presentación sincronizado con audio y guía visual */}
      {isPresentationOpen && (
        <div
          ref={stageRef}
          id="modo-presentacion"
          aria-label="Escenario de Modo Presentación sincronizado con audio"
          className={`rounded-2xl border overflow-hidden space-y-0 ${
            isFullscreen ? 'p-4 sm:p-6 flex flex-col justify-between overflow-y-auto' : ''
          }`}
          style={{
            backgroundColor: 'var(--background)',
            borderColor: 'var(--primary-border)',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          {/* Barra superior de progreso */}
          <div className="w-full h-1.5" style={{ backgroundColor: 'var(--surface-elevated)' }}>
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${progressPct}%`,
                backgroundColor: 'var(--primary)',
              }}
            />
          </div>

          <div className="p-4 sm:p-6 space-y-5">
            {/* Cabecera de lámina */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold uppercase tracking-wider border tabular-nums"
                  style={{
                    backgroundColor: 'var(--primary-muted)',
                    borderColor: 'var(--primary-border)',
                    color: 'var(--primary-text)',
                  }}
                >
                  Lámina {activeIndex + 1} de {script.segments.length}
                </span>
                <span
                  className="px-2 py-0.5 rounded-lg font-mono text-xs font-bold tabular-nums border"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground)',
                  }}
                >
                  {activeSegment.timecode}
                </span>
                <span className="text-xs font-medium" style={{ color: 'var(--foreground-muted)' }}>
                  Usa ← / → para cambiar de lámina
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  className="inline-flex rounded-xl border p-0.5"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setPresentationTab('illustration')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer"
                    style={{
                      backgroundColor:
                        presentationTab === 'illustration'
                          ? 'var(--primary-muted)'
                          : 'transparent',
                      color:
                        presentationTab === 'illustration'
                          ? 'var(--primary-text)'
                          : 'var(--foreground-muted)',
                    }}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Ilustración</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPresentationTab('diagram')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer"
                    style={{
                      backgroundColor:
                        presentationTab === 'diagram' ? 'var(--primary-muted)' : 'transparent',
                      color:
                        presentationTab === 'diagram'
                          ? 'var(--primary-text)'
                          : 'var(--foreground-muted)',
                    }}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Infografía SVG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPresentationTab('keypoints')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer"
                    style={{
                      backgroundColor:
                        presentationTab === 'keypoints' ? 'var(--primary-muted)' : 'transparent',
                      color:
                        presentationTab === 'keypoints'
                          ? 'var(--primary-text)'
                          : 'var(--foreground-muted)',
                    }}
                  >
                    <MonitorPlay className="w-3.5 h-3.5" />
                    <span>Lámina del capítulo</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowTeleprompter((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-medium border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground-muted)',
                  }}
                >
                  <Mic className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                  <span>{showTeleprompter ? 'Ocultar teleprompter' : 'Ver teleprompter'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
                  className="w-8 h-8 rounded-xl border flex items-center justify-center cursor-pointer"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground)',
                  }}
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-3.5 h-3.5" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setIsPresentationOpen(false)}
                  aria-label="Cerrar modo presentación"
                  className="w-8 h-8 rounded-xl border flex items-center justify-center cursor-pointer"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground-muted)',
                  }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Escenario principal (Lámina + Teleprompter opcional) */}
            <div
              className={`grid grid-cols-1 ${
                showTeleprompter ? 'lg:grid-cols-12' : ''
              } gap-5 items-start`}
            >
              {/* Columna visual */}
              <div className={`${showTeleprompter ? 'lg:col-span-7' : ''} space-y-3`}>
                <div
                  className="rounded-2xl border p-4 sm:p-5 space-y-3.5"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                  }}
                >
                  <div className="space-y-1">
                    <p
                      className="text-[11px] font-bold uppercase tracking-wider"
                      style={{ color: 'var(--primary-text)' }}
                    >
                      Módulo {script.id} • {script.title}
                    </p>
                    <h3
                      className="font-display text-lg sm:text-2xl font-extrabold leading-snug"
                      style={{ color: 'var(--foreground)' }}
                    >
                      {activeSegment.title}
                    </h3>
                  </div>

                  {activeSegment.visualCue && (
                    <div
                      className="rounded-xl border px-3.5 py-2.5 flex items-start gap-2 text-xs"
                      style={{
                        backgroundColor: 'var(--primary-muted)',
                        borderColor: 'var(--primary-border)',
                        color: 'var(--foreground)',
                      }}
                    >
                      <MonitorPlay
                        className="w-4 h-4 mt-0.5 shrink-0"
                        style={{ color: 'var(--primary)' }}
                      />
                      <span>
                        <strong style={{ color: 'var(--primary-text)' }}>En pantalla:</strong>{' '}
                        <InlineMarkdown text={activeSegment.visualCue} disableLinks={true} />
                      </span>
                    </div>
                  )}

                  {presentationTab === 'illustration' && visualMeta ? (
                    <div
                      className="rounded-xl border overflow-hidden"
                      style={{
                        backgroundColor: 'var(--surface-elevated)',
                        borderColor: 'var(--border)',
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={visualMeta.imageSrc}
                        alt={`${visualMeta.badge}: ${visualMeta.title}`}
                        className="w-full h-auto block"
                      />
                    </div>
                  ) : presentationTab === 'diagram' ? (
                    <div
                      className="rounded-xl border overflow-hidden p-1.5 sm:p-2"
                      style={{
                        backgroundColor: 'var(--surface-elevated)',
                        borderColor: 'var(--border)',
                      }}
                    >
                      <ModuleVisualDiagram slug={script.slug} />
                    </div>
                  ) : (
                    <div className="space-y-2.5 pt-1">
                      {activeSegment.paragraphs.slice(0, 4).map((para, idx) => {
                        const cleanPara = para.replace(/^[-*]\s+/, '');
                        return (
                          <div
                            key={idx}
                            className="rounded-xl border p-3.5 flex items-start gap-2.5"
                            style={{
                              backgroundColor: 'var(--surface-elevated)',
                              borderColor: 'var(--border)',
                            }}
                          >
                            <span
                              className="w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums"
                              style={{
                                backgroundColor: 'var(--primary-muted)',
                                color: 'var(--primary-text)',
                              }}
                            >
                              {idx + 1}
                            </span>
                            <p
                              className="text-xs sm:text-sm leading-relaxed"
                              style={{ color: 'var(--foreground)' }}
                            >
                              <InlineMarkdown
                                text={cleanPara}
                                citationHrefBase="#fuentes-consultadas"
                              />
                            </p>
                          </div>
                        );
                      })}
                      {visualMeta && (
                        <p className="text-[11px] pt-1" style={{ color: 'var(--foreground-muted)' }}>
                          Infografía asociada: <strong style={{ color: 'var(--foreground)' }}>{visualMeta.title}</strong>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Teleprompter sincronizado */}
              {showTeleprompter && (
                <div
                  className="lg:col-span-5 rounded-2xl border p-4 sm:p-5 space-y-3"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b" style={{ borderColor: 'var(--border)' }}>
                    <span
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                      style={{ color: 'var(--primary-text)' }}
                    >
                      <Mic className="w-3.5 h-3.5" />
                      <span>Teleprompter del capítulo</span>
                    </span>
                    <span className="text-[11px] tabular-nums" style={{ color: 'var(--foreground-muted)' }}>
                      ~{script.targetPaceWpm} pal/min
                    </span>
                  </div>

                  {activeSegment.voiceDirection && (
                    <p
                      className="text-xs rounded-lg border px-3 py-2 leading-relaxed"
                      style={{
                        backgroundColor: 'var(--surface-elevated)',
                        borderColor: 'var(--border)',
                        color: 'var(--foreground-muted)',
                      }}
                    >
                      <strong style={{ color: 'var(--foreground)' }}>Dirección vocal:</strong>{' '}
                      <InlineMarkdown text={activeSegment.voiceDirection} disableLinks={true} />
                    </p>
                  )}

                  <div
                    className="space-y-2.5 text-sm leading-7 max-h-[340px] overflow-y-auto pr-1"
                    style={{ color: 'var(--foreground)' }}
                  >
                    {activeSegment.paragraphs.map((para, pIdx) => {
                      const clean = para.replace(/^[-*]\s+/, '');
                      return (
                        <p key={pIdx}>
                          <InlineMarkdown text={clean} citationHrefBase="#fuentes-consultadas" />
                        </p>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Navegación inferior de láminas */}
            <div
              className="pt-3 border-t flex flex-wrap items-center justify-between gap-3"
              style={{ borderColor: 'var(--border)' }}
            >
              <button
                type="button"
                onClick={handlePrevSegment}
                disabled={activeIndex === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-opacity hover:opacity-85 disabled:opacity-40 cursor-pointer"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--foreground)',
                }}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Lámina anterior</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePlayPause}
                  disabled={speechUnavailable}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--primary-foreground)',
                  }}
                >
                  {status === 'playing' ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pausar narración</span>
                    </>
                  ) : status === 'paused' ? (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Continuar narración</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Narrar desde esta lámina</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={handleNextSegment}
                disabled={activeIndex >= script.segments.length - 1}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-opacity hover:opacity-85 disabled:opacity-40 cursor-pointer"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--primary-border)',
                  color: 'var(--primary-text)',
                }}
              >
                <span>Siguiente lámina</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Vista desplegable del guion completo */}
      {isScriptOpen && (
        <div className="space-y-4 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium" style={{ color: 'var(--foreground-muted)' }}>
              Guion cronometrado listo para exposición oral, grabación de pódcast o teleprompter.
            </p>
            <button
              type="button"
              onClick={() => setShowProductionCues((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer"
              style={{
                backgroundColor: 'var(--surface-elevated)',
                borderColor: 'var(--border)',
                color: 'var(--foreground-muted)',
              }}
            >
              {showProductionCues ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                  <span>Ocultar indicaciones vocales</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                  <span>Mostrar indicaciones vocales</span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-3">
            {script.segments.map((seg, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={seg.id}
                  className="rounded-xl border p-4 sm:p-5 space-y-3 transition-colors"
                  style={{
                    backgroundColor: isActive ? 'var(--surface-elevated)' : 'var(--surface)',
                    borderColor: isActive ? 'var(--primary-border)' : 'var(--border)',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="px-2 py-0.5 rounded-md font-mono text-xs font-bold tabular-nums border shrink-0"
                        style={{
                          backgroundColor: 'var(--primary-muted)',
                          borderColor: 'var(--primary-border)',
                          color: 'var(--primary-text)',
                        }}
                      >
                        {seg.timecode}
                      </span>
                      <h3
                        className="font-display text-sm sm:text-base font-bold"
                        style={{ color: 'var(--foreground)' }}
                      >
                        {seg.title}
                      </h3>
                    </div>

                    {!speechUnavailable && (
                      <button
                        type="button"
                        onClick={() => handleSelectSegment(idx, true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-opacity hover:opacity-85 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--surface)',
                          borderColor: 'var(--border)',
                          color: 'var(--primary-text)',
                        }}
                      >
                        <Play className="w-3 h-3" />
                        <span>Escuchar bloque</span>
                      </button>
                    )}
                  </div>

                  {showProductionCues && (seg.voiceDirection || seg.visualCue) && (
                    <div
                      className="rounded-lg border px-3 py-2.5 space-y-1.5 text-xs"
                      style={{
                        backgroundColor: 'var(--primary-muted)',
                        borderColor: 'var(--primary-border)',
                        color: 'var(--foreground-muted)',
                      }}
                    >
                      {seg.voiceDirection && (
                        <p className="flex items-start gap-2 leading-relaxed">
                          <Mic
                            className="w-3.5 h-3.5 mt-0.5 shrink-0"
                            style={{ color: 'var(--primary)' }}
                          />
                          <span>
                            <strong style={{ color: 'var(--foreground)' }}>Dirección vocal:</strong>{' '}
                            <InlineMarkdown text={seg.voiceDirection} disableLinks={true} />
                          </span>
                        </p>
                      )}
                      {seg.visualCue && (
                        <p className="flex items-start gap-2 leading-relaxed">
                          <MonitorPlay
                            className="w-3.5 h-3.5 mt-0.5 shrink-0"
                            style={{ color: 'var(--primary)' }}
                          />
                          <span>
                            <strong style={{ color: 'var(--foreground)' }}>
                              Apoyo visual sugerido:
                            </strong>{' '}
                            <InlineMarkdown text={seg.visualCue} disableLinks={true} />
                          </span>
                        </p>
                      )}
                    </div>
                  )}

                  <div className="space-y-2.5 text-sm leading-7" style={{ color: 'var(--foreground)' }}>
                    {seg.paragraphs.map((para, pIdx) => {
                      const isBullet = /^[-*]\s+/.test(para);
                      if (isBullet) {
                        const cleanBullet = para.replace(/^[-*]\s+/, '');
                        return (
                          <p key={pIdx} className="flex items-start gap-2 pl-2">
                            <span
                              className="w-1.5 h-1.5 rounded-full mt-2.5 shrink-0"
                              style={{ backgroundColor: 'var(--primary)' }}
                            />
                            <span>
                              <InlineMarkdown
                                text={cleanBullet}
                                citationHrefBase="#fuentes-consultadas"
                              />
                            </span>
                          </p>
                        );
                      }
                      return (
                        <p key={pIdx}>
                          <InlineMarkdown
                            text={para}
                            citationHrefBase="#fuentes-consultadas"
                          />
                        </p>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
