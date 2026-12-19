'use client';

import React, { useState, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Wallet, TrendingUp, TrendingDown, ShieldCheck, Info } from 'lucide-react';
import AnimatedNumber from '@/components/motion/AnimatedNumber';

gsap.registerPlugin(useGSAP);

interface SafeToSpendData {
  liquidBalance?: number;
  pendingCommitments?: number;
  safeToSpendMonth?: number;
  safeToSpendDaily?: number;
  daysRemaining?: number;
  daysInMonth?: number;
  healthStatus?: 'HEALTHY' | 'MODERATE' | 'CRITICAL';
  breakdown?: {
    pendingRemindersTotal?: number;
    pendingSubscriptionsTotal?: number;
    upcomingDebtsTotal?: number;
  };
}

interface KPICardsProps {
  summary: {
    totalBalance?: number | string;
    monthlyIncome?: number | string;
    monthlyExpense?: number | string;
    baseCurrency?: string;
    safeToSpend?: SafeToSpendData;
  };
  selectedCurrency?: string;
  onCurrencyChange?: (currency: string) => void;
}

export default function KPICards({ summary, selectedCurrency = 'USD', onCurrencyChange }: KPICardsProps) {
  const [showBreakdown, setShowBreakdown] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-kpi-card]', {
          y: 12,
          autoAlpha: 0,
          duration: 0.36,
          stagger: 0.055,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
        });
      });
      return () => mm.revert();
    },
    { scope: gridRef }
  );

  const baseCurrency = summary.baseCurrency || selectedCurrency;
  const currencySymbols: Record<string, string> = {
    USD: '$',
    EUR: '€',
    DOP: 'RD$',
    MXN: '$',
    COP: '$',
    ARS: '$',
    CLP: '$',
    PEN: 'S/',
    GBP: '£',
    BRL: 'R$',
    CAD: '$',
    USDT: '₮',
  };
  const sym = currencySymbols[baseCurrency] || '$';

  const balance = Number(summary.totalBalance || 0);
  const income = Number(summary.monthlyIncome || 0);
  const expense = Number(summary.monthlyExpense || 0);
  const netSavings = income - expense;

  const sts = summary.safeToSpend;
  const safeDaily = sts?.safeToSpendDaily ?? 0;
  const safeMonth = sts?.safeToSpendMonth ?? 0;
  const daysRemaining = sts?.daysRemaining ?? 1;
  const healthStatus = sts?.healthStatus || 'HEALTHY';
  const liquidBalance = sts?.liquidBalance ?? balance;
  const commitments = sts?.pendingCommitments ?? 0;

  const statusColors = {
    HEALTHY: {
      border: 'border-emerald-500/30',
      badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      badgeText: 'Saludable',
    },
    MODERATE: {
      border: 'border-amber-500/30',
      badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      badgeText: 'Ajustado',
    },
    CRITICAL: {
      border: 'border-rose-500/30',
      badge: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
      badgeText: 'Atención',
    },
  }[healthStatus];

  return (
    <div ref={gridRef} className="space-y-3">
      {/* Selector de Moneda de Consolidación */}
      {onCurrencyChange && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="text-[11px] font-medium text-slate-400">
            Vista consolidada multidivisa con tasas de cambio en tiempo real
          </span>
          <div className="flex items-center gap-1.5 bg-[var(--surface)] border border-[var(--border)] px-2.5 py-1 rounded-xl text-xs shadow-sm">
            <span className="text-[11px] text-slate-400 font-medium">Moneda Base:</span>
            <select
              value={baseCurrency}
              onChange={(e) => onCurrencyChange(e.target.value)}
              className="bg-transparent text-emerald-400 font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-md px-1 cursor-pointer text-xs"
              aria-label="Moneda base"
            >
              <option value="USD" className="bg-[#101A36] text-slate-100">USD ($)</option>
              <option value="EUR" className="bg-[#101A36] text-slate-100">EUR (€)</option>
              <option value="DOP" className="bg-[#101A36] text-slate-100">DOP (RD$)</option>
              <option value="MXN" className="bg-[#101A36] text-slate-100">MXN ($)</option>
              <option value="COP" className="bg-[#101A36] text-slate-100">COP ($)</option>
              <option value="ARS" className="bg-[#101A36] text-slate-100">ARS ($)</option>
              <option value="CLP" className="bg-[#101A36] text-slate-100">CLP ($)</option>
              <option value="PEN" className="bg-[#101A36] text-slate-100">PEN (S/)</option>
              <option value="GBP" className="bg-[#101A36] text-slate-100">GBP (£)</option>
              <option value="BRL" className="bg-[#101A36] text-slate-100">BRL (R$)</option>
              <option value="USDT" className="bg-[#101A36] text-slate-100">USDT (₮)</option>
            </select>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
        {/* 1. Safe-to-Spend (Disponible Real Diario) */}
        <div
          data-kpi-card
          className={`mint-card mint-card-hover p-5 relative overflow-hidden transition-all duration-200 min-w-0 ${statusColors.border} ${
            showBreakdown ? 'ring-1 ring-emerald-500/50' : ''
          }`}
        >
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
                  Disponible Hoy
                </span>
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${statusColors.badge}`}
                >
                  {statusColors.badgeText}
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-1 min-w-0">
                <span className="text-lg text-slate-400 font-medium">{sym}</span>
                <AnimatedNumber
                  value={safeDaily}
                  decimals={2}
                  className="font-display text-2xl 2xl:text-3xl font-bold text-slate-100 tracking-tight"
                />
                <span className="text-xs text-slate-400 font-medium">/ día</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowBreakdown(!showBreakdown)}
              title="Ver desglose de compromisos del mes"
              aria-label="Ver desglose de compromisos del mes"
              className="w-10 h-10 rounded-xl bg-[var(--surface-hover)] hover:bg-[var(--surface-active)] border border-[var(--border)] flex items-center justify-center text-emerald-400 shadow-sm transition-colors cursor-pointer shrink-0"
            >
              <ShieldCheck className="w-5 h-5" />
            </button>
          </div>
          <div className="mt-3 pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs text-slate-400">
            <span className="truncate">
              Mes libre: <AnimatedNumber value={safeMonth} prefix={sym} decimals={0} />
            </span>
            <button
              type="button"
              onClick={() => setShowBreakdown(!showBreakdown)}
              className="text-[11px] text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 cursor-pointer"
            >
              <Info className="w-3 h-3" />
              {showBreakdown ? 'Ocultar' : 'Detalle'}
            </button>
          </div>
        </div>

        {/* 2. Balance Consolidado */}
        <div data-kpi-card className="mint-card mint-card-hover p-5 relative overflow-hidden min-w-0">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--primary)]/50 to-transparent" />
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                Balance Total
              </span>
              <div className="mt-2 flex items-baseline gap-1 min-w-0">
                <span className="text-lg text-slate-400 font-medium">{sym}</span>
                <AnimatedNumber
                  value={balance}
                  decimals={2}
                  className="font-display text-2xl 2xl:text-3xl font-bold text-slate-100 tracking-tight"
                />
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[var(--surface-hover)] border border-[var(--border)] flex items-center justify-center text-[var(--primary)] shadow-sm shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs text-slate-400">
            <span>Ahorro neto mes</span>
            <AnimatedNumber
              value={netSavings}
              prefix={sym}
              decimals={2}
              showSign={true}
              className={`font-semibold ${netSavings >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}
            />
          </div>
        </div>

        {/* 3. Ingresos del Mes */}
        <div data-kpi-card className="mint-card mint-card-hover p-5 relative overflow-hidden min-w-0">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/45 to-transparent" />
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <span className="text-[11px] font-medium text-emerald-400 uppercase tracking-wider">
                Ingresos Mes
              </span>
              <div className="mt-2 flex items-baseline gap-1 min-w-0">
                <span className="text-lg text-emerald-500 font-medium">+{sym}</span>
                <AnimatedNumber
                  value={income}
                  decimals={2}
                  className="font-display text-2xl 2xl:text-3xl font-bold text-emerald-300 tracking-tight"
                />
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-sm shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs text-slate-400">
            <span>Entradas</span>
            <span className="text-emerald-400/80 font-medium">Flujo positivo</span>
          </div>
        </div>

        {/* 4. Gastos del Mes */}
        <div data-kpi-card className="mint-card mint-card-hover p-5 relative overflow-hidden min-w-0">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-rose-400/45 to-transparent" />
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <span className="text-[11px] font-medium text-rose-400 uppercase tracking-wider">
                Gastos Mes
              </span>
              <div className="mt-2 flex items-baseline gap-1 min-w-0">
                <span className="text-lg text-rose-500 font-medium">-{sym}</span>
                <AnimatedNumber
                  value={expense}
                  decimals={2}
                  className="font-display text-2xl 2xl:text-3xl font-bold text-rose-300 tracking-tight"
                />
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shadow-sm shrink-0">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs text-slate-400">
            <span>Salidas</span>
            <span className="text-slate-400 font-medium">Consumo mensual</span>
          </div>
        </div>
      </div>

      {/* Desglose explicativo de Safe-to-Spend al expandir */}
      {showBreakdown && sts && (
        <div className="mint-card p-4 border border-[var(--border)] animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-semibold text-slate-200 uppercase tracking-wide">
                ¿Cómo se calcula tu Disponible Real ({baseCurrency})?
              </span>
            </div>
            <span className="text-xs text-slate-400">
              Quedan <strong className="text-slate-200">{daysRemaining} días</strong> en el ciclo mensual
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3 text-xs">
            <div className="p-3 rounded-lg bg-[var(--input-bg)] border border-[var(--border)]">
              <span className="text-slate-400 block mb-1">1. Saldo Líquido Operativo</span>
              <span className="text-base font-bold text-slate-100 tabular-nums">
                {sym}{liquidBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-[10px] text-slate-500 block mt-1">Cuentas bancarias y efectivo</span>
            </div>

            <div className="p-3 rounded-lg bg-[var(--input-bg)] border border-rose-500/20">
              <span className="text-rose-400 block mb-1">2. Compromisos Pendientes</span>
              <span className="text-base font-bold text-rose-300 tabular-nums">
                -{sym}{commitments.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-[10px] text-slate-500 block mt-1">
                Suscripciones ({sym}{sts.breakdown?.pendingSubscriptionsTotal?.toFixed(0) || '0'}), Deudas ({sym}
                {sts.breakdown?.upcomingDebtsTotal?.toFixed(0) || '0'}), Recordatorios ({sym}
                {sts.breakdown?.pendingRemindersTotal?.toFixed(0) || '0'})
              </span>
            </div>

            <div className="p-3 rounded-lg bg-[var(--input-bg)] border border-emerald-500/20">
              <span className="text-emerald-400 block mb-1">3. Disponible Libre de Culpa</span>
              <span className="text-base font-bold text-emerald-300 tabular-nums">
                {sym}{safeMonth.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-[10px] text-slate-400 block mt-1">
                = <strong className="text-emerald-300">{sym}{safeDaily.toFixed(2)}/día</strong> hasta fin de mes
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
