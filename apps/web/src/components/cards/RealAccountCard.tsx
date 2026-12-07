'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  CreditCard,
  Pencil,
  ShieldCheck,
  Banknote,
  PiggyBank,
  TrendingUp,
  Briefcase,
  Building2,
} from 'lucide-react';

gsap.registerPlugin(useGSAP);

interface RealAccountCardProps {
  account: any;
  variant?: 'full' | 'compact';
  onEdit?: (acc: any) => void;
  onManualPayrollDeposit?: (id: string) => void;
  onPayDebt?: (debt: any) => void;
}

function getLastFour(id: string | undefined, fallbackName: string): string {
  const seed = id || fallbackName || '0000';
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return String(1000 + (hash % 9000));
}

function EmvChip({ tone = 'silver' }: { tone?: 'gold' | 'silver' }) {
  const gradId = tone === 'gold' ? 'emvGold' : 'emvSilver';
  return (
    <svg
      viewBox="0 0 42 30"
      className="w-9 h-6.5 shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          {tone === 'gold' ? (
            <>
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="50%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </>
          )}
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="40" height="28" rx="5" fill={`url(#${gradId})`} stroke="rgba(0,0,0,0.35)" strokeWidth="1" />
      <path
        d="M1 10.5 H14 M1 19.5 H14 M28 10.5 H41 M28 19.5 H41 M14 1 V29 M28 1 V29 M14 15 H28"
        stroke="rgba(0,0,0,0.32)"
        strokeWidth="1"
        fill="none"
      />
    </svg>
  );
}

function ContactlessIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="w-4 h-4 opacity-70 hq-card-text-muted shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <path d="M5.5 7.2a4.5 4.5 0 0 1 0 5.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8.8 5.2a7.5 7.5 0 0 1 0 9.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M12.2 3.3a10.5 10.5 0 0 1 0 13.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function getCardFinish(account: any) {
  if (account.isChildAccount) {
    return {
      background: 'linear-gradient(135deg, #172540 0%, #1F345C 55%, #0F192D 100%)',
      borderColor: 'rgba(125, 211, 252, 0.32)',
      badgeLabel: account.parentalControls?.isFrozen ? 'Pausada' : 'Infantil',
      chipTone: 'silver' as const,
      isCash: false,
      showNetwork: false,
      typeLabel: `Niño: ${account.childName || 'Hijo/a'}`,
    };
  }

  switch (account.type) {
    case 'CREDIT_CARD':
      return {
        background: 'linear-gradient(135deg, #171618 0%, #26221C 50%, #0D0C0D 100%)',
        borderColor: 'rgba(245, 158, 11, 0.36)',
        badgeLabel: 'CRÉDITO',
        chipTone: 'gold' as const,
        isCash: false,
        showNetwork: true,
        typeLabel: 'Tarjeta de Crédito',
      };
    case 'PAYROLL':
      return {
        background: 'linear-gradient(135deg, #07231C 0%, #0E3C30 52%, #051813 100%)',
        borderColor: 'rgba(16, 185, 129, 0.36)',
        badgeLabel: 'NÓMINA',
        chipTone: 'silver' as const,
        isCash: false,
        showNetwork: true,
        typeLabel: 'Cuenta de Nómina',
      };
    case 'SAVINGS':
      return {
        background: 'linear-gradient(135deg, #0E2326 0%, #173A3E 52%, #081619 100%)',
        borderColor: 'rgba(45, 212, 191, 0.32)',
        badgeLabel: 'AHORRO',
        chipTone: 'gold' as const,
        isCash: false,
        showNetwork: false,
        typeLabel: 'Cuenta de Ahorros',
      };
    case 'CASH':
      return {
        background: 'linear-gradient(135deg, #2D2018 0%, #422D21 55%, #1E140F 100%)',
        borderColor: 'rgba(217, 119, 6, 0.36)',
        badgeLabel: 'EFECTIVO',
        chipTone: 'silver' as const,
        isCash: true,
        showNetwork: false,
        typeLabel: 'Efectivo / Caja',
      };
    case 'INVESTMENT':
      return {
        background: 'linear-gradient(135deg, #181B22 0%, #272C38 52%, #101217 100%)',
        borderColor: 'rgba(148, 163, 184, 0.32)',
        badgeLabel: 'INVERSIÓN',
        chipTone: 'silver' as const,
        isCash: false,
        showNetwork: false,
        typeLabel: 'Inversión / Portafolio',
      };
    default:
      return {
        background: 'linear-gradient(135deg, #1B1918 0%, #2C2723 52%, #12100E 100%)',
        borderColor: 'rgba(245, 158, 11, 0.24)',
        badgeLabel: 'DÉBITO',
        chipTone: 'silver' as const,
        isCash: false,
        showNetwork: true,
        typeLabel: (account.type || 'BANCO').replace('_', ' '),
      };
  }
}

export default function RealAccountCard({
  account,
  variant = 'full',
  onEdit,
  onManualPayrollDeposit,
  onPayDebt,
}: RealAccountCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const lastFour =
    account.lastFourDigits && /^\d{4}$/.test(String(account.lastFourDigits))
      ? String(account.lastFourDigits)
      : getLastFour(account.id, account.name);
  const finish = getCardFinish(account);

  const isPayroll = account.type === 'PAYROLL';
  const isCreditCard = account.type === 'CREDIT_CARD';
  const hasPayrollConfig = isPayroll && account.payrollAmount && Number(account.payrollAmount) > 0;
  const linkedDebt = account.debts && account.debts.length > 0 ? account.debts[0] : null;
  const hasDrawer = variant === 'full' && (isPayroll || (isCreditCard && linkedDebt));

  useGSAP(
    () => {
      const card = cardRef.current;
      if (!card) return;

      const mm = gsap.matchMedia();
      mm.add('(hover: hover) and (prefers-reduced-motion: no-preference)', () => {
        gsap.set(card, { transformPerspective: 900 });
        const rotX = gsap.quickTo(card, 'rotationX', { duration: 0.35, ease: 'power2.out' });
        const rotY = gsap.quickTo(card, 'rotationY', { duration: 0.35, ease: 'power2.out' });

        const onMove = (e: PointerEvent) => {
          const rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
          card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
          rotY((px - 0.5) * 9);
          rotX((0.5 - py) * 7);
        };

        const onLeave = () => {
          rotX(0);
          rotY(0);
          card.style.setProperty('--mx', '75%');
          card.style.setProperty('--my', '20%');
        };

        card.addEventListener('pointermove', onMove, { passive: true });
        card.addEventListener('pointerleave', onLeave, { passive: true });

        return () => {
          card.removeEventListener('pointermove', onMove);
          card.removeEventListener('pointerleave', onLeave);
        };
      });

      return () => mm.revert();
    },
    { scope: cardRef }
  );

  const balanceNum = Number(account.balance || 0);
  const currency = account.currency || 'USD';
  const isCompact = variant === 'compact';

  const utilizationPct =
    linkedDebt && Number(linkedDebt.totalAmount) > 0
      ? Math.min(100, Math.round((Number(linkedDebt.remainingAmount) / Number(linkedDebt.totalAmount)) * 100))
      : 0;

  return (
    <div className="space-y-0">
      {/* Realistic Physical Card Face */}
      <div
        ref={cardRef}
        style={{
          background: finish.background,
          borderColor: finish.borderColor,
        }}
        className={`hq-real-card border group ${
          hasDrawer ? 'rounded-b-md' : ''
        } ${isCompact ? 'p-3.5' : 'p-4 sm:p-4.5'}`}
      >
        {/* Guilloché subtle SVG arcs */}
        <svg
          viewBox="0 0 320 180"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.09] z-0"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <circle cx="290" cy="20" r="120" fill="none" stroke="#FFFFFF" strokeWidth="1" />
          <circle cx="290" cy="20" r="150" fill="none" stroke="#FFFFFF" strokeWidth="0.75" />
          <circle cx="290" cy="20" r="180" fill="none" stroke="#FFFFFF" strokeWidth="0.5" />
        </svg>

        {/* Cash stitched wallet inner frame */}
        {finish.isCash && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 rounded-xl border border-dashed border-amber-200/20 z-0"
          />
        )}

        <div className="relative z-10 flex flex-col justify-between gap-3">
          {/* Top Row: Chip / Emblem + Name + Edit & Network */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {finish.isCash ? (
                <div className="w-9 h-6.5 rounded-md bg-amber-500/20 border border-amber-300/30 flex items-center justify-center text-amber-200 shrink-0">
                  <Banknote className="w-4 h-4" />
                </div>
              ) : account.type === 'SAVINGS' ? (
                <div className="w-9 h-6.5 rounded-md bg-teal-400/20 border border-teal-300/30 flex items-center justify-center text-teal-200 shrink-0">
                  <PiggyBank className="w-4 h-4" />
                </div>
              ) : account.type === 'INVESTMENT' ? (
                <div className="w-9 h-6.5 rounded-md bg-slate-200/15 border border-slate-300/30 flex items-center justify-center text-slate-200 shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
              ) : (
                <EmvChip tone={finish.chipTone} />
              )}

              {!finish.isCash && !isCompact && <ContactlessIcon />}

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="text-xs sm:text-[13px] font-bold hq-card-text-primary hq-card-emboss truncate">
                    {account.name}
                  </p>
                  <span className="hq-card-chip-badge px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-white/10 border border-white/20 text-white/90 shrink-0">
                    {finish.badgeLabel}
                  </span>
                </div>
                <p className="text-[10px] hq-card-text-muted truncate mt-0.5">
                  {account.isChildAccount ? (
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-sky-300 inline" />
                      {finish.typeLabel}
                    </span>
                  ) : account.institutionName ? (
                    `${account.institutionName} • ${finish.typeLabel}`
                  ) : (
                    finish.typeLabel
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(account)}
                  className="opacity-85 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-lg bg-black/30 hover:bg-black/50 hq-card-text-primary border border-white/15 transition-all cursor-pointer"
                  title="Configurar cuenta"
                  aria-label={`Configurar ${account.name}`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}

              {finish.showNetwork && (
                <div className="flex items-center -space-x-1.5 pl-0.5" aria-hidden="true">
                  <span className="w-4 h-4 rounded-full bg-rose-500/85 border border-black/20" />
                  <span className="w-4 h-4 rounded-full bg-amber-400/85 border border-black/20" />
                </div>
              )}
            </div>
          </div>

          {/* Middle & Bottom Row: Masked Card Digits + Currency + Balance */}
          <div className="flex items-end justify-between gap-3 pt-1">
            <div className="space-y-0.5 min-w-0">
              <p className="font-mono text-[11px] sm:text-xs tracking-[0.16em] hq-card-text-subtle tabular-nums hq-card-emboss">
                {finish.isCash ? `CAJA •••• ${lastFour}` : `•••• •••• •••• ${lastFour}`}
              </p>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider hq-card-text-muted">
                {isPayroll && <Briefcase className="w-2.5 h-2.5 text-emerald-300" />}
                {isCreditCard && <CreditCard className="w-2.5 h-2.5 text-amber-300" />}
                {!isPayroll && !isCreditCard && !finish.isCash && (
                  <Building2 className="w-2.5 h-2.5 opacity-75" />
                )}
                <span>{currency}</span>
              </span>
            </div>

            <div className="text-right shrink-0">
              <span className="block text-[9px] uppercase tracking-wider hq-card-text-subtle">
                {isCreditCard ? 'Saldo Actual' : 'Saldo Disponible'}
              </span>
              <p
                className={`font-display font-extrabold tabular-nums tracking-tight hq-card-emboss ${
                  isCompact ? 'text-base' : 'text-lg sm:text-xl'
                } ${balanceNum < 0 ? 'text-rose-300' : 'hq-card-text-primary'}`}
              >
                {balanceNum < 0 ? '-' : ''}$
                {Math.abs(balanceNum).toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Functional Drawer for Payroll / Credit Card Linked Debt */}
      {hasDrawer && (
        <div className="mint-card rounded-t-none border-t-0 px-3.5 py-2.5 space-y-2 text-[11px]">
          {isPayroll && (
            <div className="flex items-center justify-between gap-2">
              <div className="text-slate-300 flex items-center gap-1.5 min-w-0">
                {hasPayrollConfig ? (
                  <span className="truncate">
                    Fijo:{' '}
                    <strong className="text-emerald-400 font-semibold tabular-nums">
                      ${Number(account.payrollAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </strong>{' '}
                    <span className="text-slate-400">
                      (
                      {account.payrollFrequency === 'BIWEEKLY'
                        ? `quincenal • días ${account.payrollDay1 || 15} y ${account.payrollDay2 || 30}`
                        : `mensual • día ${account.payrollDay1 || 30}`}
                      )
                    </span>
                  </span>
                ) : (
                  <span className="text-amber-400 font-medium">Sin monto fijo configurado</span>
                )}
              </div>

              {hasPayrollConfig && onManualPayrollDeposit && (
                <button
                  type="button"
                  onClick={() => onManualPayrollDeposit(account.id)}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-[10px] font-semibold transition-all cursor-pointer shrink-0"
                  title="Abonar el sueldo de nómina en esta cuenta inmediatamente"
                >
                  + Cobrar Nómina
                </button>
              )}
            </div>
          )}

          {isCreditCard && linkedDebt && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-slate-300">
                <span>
                  Límite:{' '}
                  <strong className="text-slate-100 font-semibold tabular-nums">
                    ${Number(linkedDebt.totalAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </strong>
                </span>
                <span className="text-rose-400 font-semibold tabular-nums">
                  Deuda: ${Number(linkedDebt.remainingAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span className="tabular-nums">Utilización: {utilizationPct}%</span>
                  {linkedDebt.minimumPayment && (
                    <span className="tabular-nums">
                      Mínimo: ${Number(linkedDebt.minimumPayment).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  )}
                </div>
                <div className="w-full h-1.5 rounded-full bg-[var(--input-bg)] border border-[var(--border)] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      utilizationPct > 70
                        ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                        : 'bg-gradient-to-r from-emerald-500 to-amber-400'
                    }`}
                    style={{ width: `${utilizationPct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
                <span className="tabular-nums">
                  {linkedDebt.cutoffDay ? `Corte: día ${linkedDebt.cutoffDay}` : ''}
                  {linkedDebt.cutoffDay && linkedDebt.paymentDueDay ? ' • ' : ''}
                  {linkedDebt.paymentDueDay ? `Límite: día ${linkedDebt.paymentDueDay}` : ''}
                </span>
                <div className="flex items-center gap-1.5">
                  <Link
                    href="/dashboard/commitments"
                    className="px-2 py-0.5 rounded-lg bg-[var(--surface-hover)] hover:bg-[var(--surface-active)] text-slate-300 border border-[var(--border)] transition-colors"
                  >
                    Detalles
                  </Link>
                  {onPayDebt && (
                    <button
                      type="button"
                      onClick={() => onPayDebt(linkedDebt)}
                      className="px-2 py-0.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 font-semibold transition-all cursor-pointer"
                      title="Abonar a esta tarjeta de crédito"
                    >
                      Abonar Tarjeta
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
