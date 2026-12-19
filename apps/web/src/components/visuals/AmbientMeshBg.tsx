'use client';

import React from 'react';
import { useTheme } from '@/components/ThemeProvider';

interface AmbientMeshBgProps {
  className?: string;
}

export default function AmbientMeshBg({ className = '' }: AmbientMeshBgProps) {
  const { currentTheme } = useTheme();
  const primary = currentTheme.threePrimaryHex;
  const secondary = currentTheme.threeSecondaryHex;
  const opacity = currentTheme.isLight ? 0.14 : 0.22;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div
        className="absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none"
        style={{
          opacity,
          backgroundImage: `radial-gradient(60% 110% at 15% 15%, ${primary} 0%, transparent 65%), radial-gradient(55% 100% at 85% 80%, ${secondary} 0%, transparent 68%)`,
        }}
      />
    </div>
  );
}
