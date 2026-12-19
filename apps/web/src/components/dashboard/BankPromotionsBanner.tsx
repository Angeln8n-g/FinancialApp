'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  Tag,
  Percent,
  CreditCard,
  Clock,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  X,
  CalendarPlus,
  ArrowRight,
  Layers,
  Award,
  Gift,
  RefreshCw,
  FlaskConical,
  Mail,
} from 'lucide-react';
import { getCurrencySymbol } from '@/lib/currency';
import { useCurrency } from '@/components/CurrencyProvider';

export interface BankPromotionItem {
  id: string;
  bankName: string;
  title: string;
  merchant?: string | null;
  categoryHint?: string | null;
  promoType: 'CASHBACK' | 'DISCOUNT' | 'POINTS' | 'INSTALLMENTS' | 'BONUS';
  benefitValue?: number | string | null;
  benefitUnit?: string;
  maxBenefitCap?: number | string | null;
  minSpend?: number | string | null;
  currency?: string | null;
  cardHint?: string | null;
  opportunityProposal: string;
  estimatedSavings?: number | string | null;
  validUntil?: string | null;
  rawSnippet?: string | null;
  sourceSubject?: string | null;
  sourceFrom?: string | null;
  status: string;
  account?: {
    id: string;
    name: string;
    type: string;
    currency: string;
    institutionName?: string | null;
    lastFourDigits?: string | null;
  } | null;
}

interface BankPromotionsBannerProps {
  promotions: BankPromotionItem[];
  onUpdateStatus: (id: string, status: 'USED' | 'DISMISSED') => Promise<void>;
  onCreateReminder: (id: string) => Promise<void>;
  hasLiveEmailSync?: boolean;
  scanningPromos?: boolean;
  scanFeedback?: string | null;
  onScanPromotions?: () => Promise<void>;
  onOpenSimulator?: () => void;
  onOpenEmailConnect?: () => void;
}

function formatBenefitBadge(promo: BankPromotionItem, defaultCurrency = 'USD') {
  const val = promo.benefitValue != null ? Number(promo.benefitValue) : null;
  const sym = getCurrencySymbol(promo.currency || promo.account?.currency || defaultCurrency);

  if (promo.promoType === 'POINTS') {
    return val ? `${val}X PUNTOS` : 'PUNTOS EXTRA';
  }
  if (promo.promoType === 'INSTALLMENTS') {
    return val ? `${val} CUOTAS 0%` : '0% INTERÉS';
  }
  if (promo.promoType === 'CASHBACK') {
    if (val && promo.benefitUnit === 'FIXED') return `${sym}${val} CASHBACK`;
    return val ? `${val}% CASHBACK` : 'CASHBACK';
  }
  if (promo.promoType === 'DISCOUNT') {
    if (val && promo.benefitUnit === 'FIXED') return `-${sym}${val}`;
    return val ? `${val}% DCTO` : 'DESCUENTO';
  }
  if (val && promo.benefitUnit === 'FIXED') return `BONO ${sym}${val}`;
  return val ? `BONO ${val}%` : 'BONO';
}

function getExpiryMeta(validUntil?: string | null) {
  if (!validUntil) return null;
  const target = new Date(validUntil);
  if (Number.isNaN(target.getTime())) return null;
  const daysLeft = Math.ceil((target.getTime() - Date.now()) / (24 * 3600 * 1000));
  if (daysLeft < 0) return { label: 'Expirada', urgent: true };
  if (daysLeft === 0) return { label: 'Vence hoy', urgent: true };
  if (daysLeft <= 3) return { label: `Vence en ${daysLeft}d`, urgent: true };
  if (daysLeft <= 10) return { label: `${daysLeft} días restantes`, urgent: false };
  return {
    label: `Hasta ${target.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}`,
    urgent: false,
  };
}

function PromoTypeIcon({ type }: { type: BankPromotionItem['promoType'] }) {
  switch (type) {
    case 'CASHBACK':
      return <Percent className="w-4 h-4 text-amber-400 shrink-0" />;
    case 'POINTS':
      return <Award className="w-4 h-4 text-sky-400 shrink-0" />;
    case 'INSTALLMENTS':
      return <Layers className="w-4 h-4 text-emerald-400 shrink-0" />;
    case 'BONUS':
      return <Gift className="w-4 h-4 text-amber-400 shrink-0" />;
    default:
      return <Tag className="w-4 h-4 text-emerald-400 shrink-0" />;
  }
}

export default function BankPromotionsBanner({
  promotions,
  onUpdateStatus,
  onCreateReminder,
  hasLiveEmailSync = false,
  scanningPromos = false,
  scanFeedback = null,
  onScanPromotions,
  onOpenSimulator,
  onOpenEmailConnect,
}: BankPromotionsBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedPromo, setSelectedPromo] = useState<BankPromotionItem | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const { currency: defaultCurrency } = useCurrency();
  const [reminderDoneId, setReminderDoneId] = useState<string | null>(null);
  const [radarDismissed, setRadarDismissed] = useState(false);

  // Empty state: render visible Opportunity Radar strip so feature is always discoverable
  if (!promotions || promotions.length === 0) {
    if (radarDismissed) return null;

    return (
      <section
        data-gsap="reveal"
        aria-label="Radar de promociones bancarias por correo"
        className="mint-card relative overflow-hidden px-4 py-3.5 sm:px-5 border border-[var(--primary-border)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--primary)]/50 to-transparent"
        />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 min-w-0">
          <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bg-[var(--primary-muted)] border border-[var(--primary-border)] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-[var(--primary)] shrink-0" />
            </div>

            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs sm:text-[13px] font-bold text-slate-100">
                  Oportunidades y Promociones Bancarias
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                    hasLiveEmailSync
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-[var(--primary-muted)] text-[var(--primary-text)] border-[var(--primary-border)]'
                  }`}
                >
                  {hasLiveEmailSync && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  )}
                  {hasLiveEmailSync ? 'Escuchando promociones' : 'Radar de Promociones'}
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                {scanFeedback
                  ? scanFeedback
                  : hasLiveEmailSync
                  ? 'Aún no hay ofertas activas capturadas. Escanea los últimos 7 días de tu correo para detectar cashback o descuentos de tus bancos.'
                  : 'Conecta tu correo bancario para capturar promociones de cashback, descuentos y puntos con propuestas personalizadas de ahorro.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {hasLiveEmailSync && onScanPromotions ? (
              <button
                type="button"
                disabled={scanningPromos}
                onClick={onScanPromotions}
                className="px-3 py-1.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${scanningPromos ? 'animate-spin' : ''}`} />
                <span>{scanningPromos ? 'Escaneando...' : 'Escanear últimos 7 días'}</span>
              </button>
            ) : (
              onOpenEmailConnect && (
                <button
                  type="button"
                  onClick={onOpenEmailConnect}
                  className="px-3 py-1.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span>Conectar Correo</span>
                </button>
              )
            )}

            {onOpenSimulator && (
              <button
                type="button"
                onClick={onOpenSimulator}
                className="px-3 py-1.5 rounded-xl bg-[#162347] hover:bg-[#1D2D5A] border border-[#1E2B4D] text-slate-200 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
              >
                <FlaskConical className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Probar con Simulador</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setRadarDismissed(true)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-[#162347] transition-colors cursor-pointer"
              title="Ocultar por ahora"
              aria-label="Ocultar radar de promociones"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  const safeIndex = activeIndex % promotions.length;
  const promo = promotions[safeIndex];
  const sym = getCurrencySymbol(promo.currency || promo.account?.currency || defaultCurrency);
  const benefitLabel = formatBenefitBadge(promo, defaultCurrency);
  const expiryMeta = getExpiryMeta(promo.validUntil);
  const estSavings =
    promo.estimatedSavings != null ? Number(promo.estimatedSavings) : null;

  const handleStatusAction = async (id: string, status: 'USED' | 'DISMISSED') => {
    setBusyId(id);
    try {
      await onUpdateStatus(id, status);
      if (selectedPromo?.id === id) setSelectedPromo(null);
      setActiveIndex(0);
    } finally {
      setBusyId(null);
    }
  };

  const handleReminderAction = async (id: string) => {
    setBusyId(id);
    try {
      await onCreateReminder(id);
      setReminderDoneId(id);
      setTimeout(() => setReminderDoneId(null), 3500);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <section
        data-gsap="reveal"
        aria-label="Oportunidades y promociones bancarias detectadas por correo"
        className="mint-card relative overflow-hidden p-4 sm:p-5 border border-[var(--primary-border)]"
      >
        {/* Subtle top accent hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--primary)]/70 to-transparent"
        />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 min-w-0">
          {/* Left: Opportunity Badge + Copy */}
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-xl bg-[var(--primary-muted)] border border-[var(--primary-border)] flex items-center justify-center shrink-0 mt-0.5">
              <PromoTypeIcon type={promo.promoType} />
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[var(--primary)] text-[var(--primary-foreground)] tabular-nums">
                  <Sparkles className="w-3 h-3 shrink-0" />
                  {benefitLabel}
                </span>

                <span className="text-[11px] font-semibold text-slate-300 truncate">
                  {promo.bankName}
                  {promo.merchant ? ` · ${promo.merchant}` : ''}
                </span>

                {expiryMeta && (
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border tabular-nums ${
                      expiryMeta.urgent
                        ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    }`}
                  >
                    <Clock className="w-3 h-3 shrink-0" />
                    {expiryMeta.label}
                  </span>
                )}
              </div>

              <h3 className="text-sm sm:text-[15px] font-bold text-slate-100 leading-snug">
                {promo.title}
              </h3>

              <p className="text-xs text-slate-300 leading-relaxed">
                {promo.opportunityProposal}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                {promo.account && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0A1128] border border-[#1E2B4D] text-[11px] font-medium text-slate-200 tabular-nums">
                    <CreditCard className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                    <span className="truncate max-w-[200px]">
                      {promo.account.name}
                      {promo.account.lastFourDigits ? ` •••• ${promo.account.lastFourDigits}` : ''}
                    </span>
                  </span>
                )}

                {estSavings !== null && estSavings > 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-bold text-emerald-300 tabular-nums">
                    Ahorro est. ~{sym}
                    {estSavings.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                )}

                {promo.minSpend != null && Number(promo.minSpend) > 0 && (
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    Mínimo: {sym}
                    {Number(promo.minSpend).toLocaleString('en-US', { minimumFractionDigits: 0 })}
                  </span>
                )}

                {promo.maxBenefitCap != null && Number(promo.maxBenefitCap) > 0 && (
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    Tope: {sym}
                    {Number(promo.maxBenefitCap).toLocaleString('en-US', { minimumFractionDigits: 0 })}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right: Actions & Carousel Controls */}
          <div className="flex flex-wrap items-center gap-2 shrink-0 lg:justify-end">
            {hasLiveEmailSync && onScanPromotions && (
              <button
                type="button"
                disabled={scanningPromos}
                onClick={onScanPromotions}
                className="px-2.5 py-2 rounded-xl bg-[#162347] hover:bg-[#1D2D5A] border border-[#1E2B4D] text-slate-200 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60 transition-colors"
                title="Escanear correos de los últimos 7 días en busca de nuevas promociones"
              >
                <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${scanningPromos ? 'animate-spin' : ''}`} />
                <span>Escanear 7d</span>
              </button>
            )}

            {promotions.length > 1 && (
              <div className="inline-flex items-center gap-1 bg-[#0A1128] border border-[#1E2B4D] rounded-xl p-1">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + promotions.length) % promotions.length)
                  }
                  className="p-1 rounded-lg text-slate-300 hover:bg-[#162347] cursor-pointer"
                  aria-label="Promoción anterior"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-semibold text-slate-300 px-1.5 tabular-nums">
                  {safeIndex + 1}/{promotions.length}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % promotions.length)}
                  className="p-1 rounded-lg text-slate-300 hover:bg-[#162347] cursor-pointer"
                  aria-label="Siguiente promoción"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setSelectedPromo(promo)}
              className="px-3.5 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <span>Ver oportunidad</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>

            <button
              type="button"
              disabled={busyId === promo.id}
              onClick={() => handleStatusAction(promo.id, 'USED')}
              className="p-2 rounded-xl bg-[#162347] hover:bg-emerald-500/20 border border-[#1E2B4D] text-emerald-300 transition-colors cursor-pointer disabled:opacity-50"
              title="Marcar como aprovechada"
              aria-label="Marcar promoción como aprovechada"
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              disabled={busyId === promo.id}
              onClick={() => handleStatusAction(promo.id, 'DISMISSED')}
              className="p-2 rounded-xl bg-[#162347] hover:bg-rose-500/20 border border-[#1E2B4D] text-slate-300 hover:text-rose-300 transition-colors cursor-pointer disabled:opacity-50"
              title="Descartar promoción"
              aria-label="Descartar promoción"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Opportunity Detail Modal */}
      {selectedPromo && (
        <div className="fixed inset-0 bg-[#0A1128]/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="mint-card w-full max-w-lg p-5 sm:p-6 relative border border-[#1E2B4D] shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#1E2B4D]">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[var(--primary)] text-[var(--primary-foreground)] tabular-nums">
                    {formatBenefitBadge(selectedPromo, defaultCurrency)}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">
                    {selectedPromo.bankName}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-100 leading-snug">
                  {selectedPromo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPromo(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-[#162347] cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--primary-muted)] border border-[var(--primary-border)] space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--primary-text)]">
                Propuesta de Oportunidad Personalizada
              </span>
              <p className="text-xs text-slate-100 leading-relaxed">
                {selectedPromo.opportunityProposal}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#0A1128] border border-[#1E2B4D]">
                <span className="text-[10px] text-slate-400 block">Tarjeta Sugerida</span>
                <strong className="text-slate-100 block truncate mt-0.5">
                  {selectedPromo.account?.name || selectedPromo.cardHint || 'Tarjeta participante'}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-[#0A1128] border border-[#1E2B4D]">
                <span className="text-[10px] text-slate-400 block">Ahorro Estimado</span>
                <strong className="text-emerald-400 tabular-nums block mt-0.5">
                  {selectedPromo.estimatedSavings != null
                    ? `${getCurrencySymbol(selectedPromo.currency || selectedPromo.account?.currency || defaultCurrency)}${Number(selectedPromo.estimatedSavings).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                    : 'Según consumo'}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-[#0A1128] border border-[#1E2B4D]">
                <span className="text-[10px] text-slate-400 block">Comercio / Categoría</span>
                <strong className="text-slate-200 block truncate mt-0.5">
                  {selectedPromo.merchant || selectedPromo.categoryHint || 'Participantes'}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-[#0A1128] border border-[#1E2B4D]">
                <span className="text-[10px] text-slate-400 block">Vigencia</span>
                <strong className="text-amber-300 tabular-nums block mt-0.5">
                  {selectedPromo.validUntil
                    ? new Date(selectedPromo.validUntil).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Revisar condiciones'}
                </strong>
              </div>
            </div>

            {selectedPromo.rawSnippet && (
              <div className="p-3 rounded-xl bg-[#0A1128] border border-[#1E2B4D] space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Extracto del correo ({selectedPromo.sourceFrom || 'Banco'})
                </span>
                <p className="text-[11px] text-slate-300 leading-relaxed whitespace-pre-line">
                  {selectedPromo.rawSnippet}
                </p>
              </div>
            )}

            {reminderDoneId === selectedPromo.id && (
              <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Recordatorio creado en tu panel de Próximos Vencimientos.</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#1E2B4D]">
              <button
                type="button"
                disabled={busyId === selectedPromo.id}
                onClick={() => handleReminderAction(selectedPromo.id)}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#162347] hover:bg-[#1D2D5A] border border-[#1E2B4D] text-slate-100 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <CalendarPlus className="w-4 h-4 text-sky-400 shrink-0" />
                <span>Crear recordatorio</span>
              </button>

              <button
                type="button"
                disabled={busyId === selectedPromo.id}
                onClick={() => handleStatusAction(selectedPromo.id, 'USED')}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Marcar aprovechada</span>
              </button>

              <button
                type="button"
                disabled={busyId === selectedPromo.id}
                onClick={() => handleStatusAction(selectedPromo.id, 'DISMISSED')}
                className="px-3.5 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                Descartar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
