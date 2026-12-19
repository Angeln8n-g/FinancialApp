'use client';

import React, { useId } from 'react';
import { useTheme } from '@/components/ThemeProvider';

interface FinancialHealthOrb3DProps {
  score: number;
  status?: 'HEALTHY' | 'MODERATE' | 'CRITICAL';
  size?: number;
  label?: string;
}

export default function FinancialHealthOrb3D({
  score,
  status,
  size = 84,
  label,
}: FinancialHealthOrb3DProps) {
  const { currentTheme } = useTheme();
  const uid = useId().replace(/:/g, '');

  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
  const resolvedStatus =
    status ||
    (clampedScore >= 75 ? 'HEALTHY' : clampedScore >= 50 ? 'MODERATE' : 'CRITICAL');

  const statusHex =
    resolvedStatus === 'CRITICAL'
      ? '#F43F5E'
      : resolvedStatus === 'MODERATE'
      ? '#F59E0B'
      : currentTheme.threeSecondaryHex || '#10B981';

  const isLight = Boolean(currentTheme.isLight);
  const strokeWidth = Math.max(5, Math.round(size * 0.085));
  const center = size / 2;
  const radius = center - strokeWidth - 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clampedScore / 100);
  const coreRadius = Math.max(10, radius - strokeWidth * 0.75);

  const trackColor = isLight ? 'rgba(28, 25, 23, 0.12)' : 'rgba(255, 255, 255, 0.12)';
  const textColor = isLight ? '#1C1917' : '#FFFFFF';
  const coreGradId = `orb-core-${uid}`;
  const ringGradId = `orb-ring-${uid}`;

  return (
    <div
      style={{ width: size, height: size }}
      className="relative inline-flex items-center justify-center shrink-0 select-none"
      role="img"
      aria-label={`Salud financiera: ${label ?? `${clampedScore}%`}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="block overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={coreGradId} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={statusHex} stopOpacity={isLight ? 0.28 : 0.34} />
            <stop offset="65%" stopColor={currentTheme.surfaceHex} stopOpacity={isLight ? 0.96 : 0.92} />
            <stop offset="100%" stopColor={currentTheme.bgHex} stopOpacity={0.98} />
          </radialGradient>
          <linearGradient id={ringGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={currentTheme.threePrimaryHex} />
            <stop offset="100%" stopColor={statusHex} />
          </linearGradient>
        </defs>

        {/* Inner metallic sphere backdrop */}
        <circle
          cx={center}
          cy={center}
          r={coreRadius}
          fill={`url(#${coreGradId})`}
        />

        {/* Track ring */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />

        {/* Progress arc */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={`url(#${ringGradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${center} ${center})`}
          className="transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none"
        />
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="text-xs font-extrabold tabular-nums tracking-tight"
          style={{ color: textColor }}
        >
          {label ?? `${clampedScore}%`}
        </span>
      </div>
    </div>
  );
}
