'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

interface AnimatedNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
  locale?: string;
  showSign?: boolean;
}

function formatNumber(
  num: number,
  decimals: number,
  locale: string,
  prefix: string,
  suffix: string,
  showSign: boolean
): string {
  const safeNum = Number.isFinite(num) ? num : 0;
  const sign = showSign ? (safeNum > 0 ? '+' : safeNum < 0 ? '-' : '') : safeNum < 0 ? '-' : '';
  const absVal = Math.abs(safeNum);
  const formatted = absVal.toLocaleString(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${sign}${prefix}${formatted}${suffix}`;
}

export default function AnimatedNumber({
  value,
  prefix = '',
  suffix = '',
  decimals = 2,
  className = '',
  locale = 'en-US',
  showSign = false,
}: AnimatedNumberProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const prevValueRef = useRef<number>(Number.isFinite(value) ? value : 0);

  useGSAP(
    () => {
      const el = spanRef.current;
      if (!el) return;

      const target = Number.isFinite(value) ? value : 0;
      const start = prevValueRef.current;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: reduce)', () => {
        el.textContent = formatNumber(target, decimals, locale, prefix, suffix, showSign);
        prevValueRef.current = target;
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (Math.abs(target - start) < 0.001) {
          el.textContent = formatNumber(target, decimals, locale, prefix, suffix, showSign);
          return;
        }
        const proxy = { val: start };
        gsap.to(proxy, {
          val: target,
          duration: 0.65,
          ease: 'power3.out',
          overwrite: true,
          onUpdate: () => {
            if (spanRef.current) {
              spanRef.current.textContent = formatNumber(
                proxy.val,
                decimals,
                locale,
                prefix,
                suffix,
                showSign
              );
            }
          },
          onComplete: () => {
            prevValueRef.current = target;
            if (spanRef.current) {
              spanRef.current.textContent = formatNumber(
                target,
                decimals,
                locale,
                prefix,
                suffix,
                showSign
              );
            }
          },
        });
      });

      return () => mm.revert();
    },
    { dependencies: [value, decimals, locale, prefix, suffix, showSign], scope: spanRef }
  );

  return (
    <span ref={spanRef} className={`tabular-nums ${className}`}>
      {formatNumber(value, decimals, locale, prefix, suffix, showSign)}
    </span>
  );
}
