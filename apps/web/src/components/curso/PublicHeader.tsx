'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Logo from '@/components/Logo';
import ThemeModal from '@/components/modals/ThemeModal';
import { useTheme } from '@/components/ThemeProvider';
import {
  BookOpen,
  Compass,
  ShieldCheck,
  LogIn,
  LayoutDashboard,
  Palette,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react';

export interface PublicHeaderProps {
  activeRoute: 'landing' | 'curso' | 'modulo' | 'privacy';
}

function subscribeTokenStore(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: StorageEvent) => {
    if (e.key === 'hogariq_token' || e.key === null) {
      onStoreChange();
    }
  };
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}

function getTokenSnapshot(): boolean {
  try {
    return Boolean(localStorage.getItem('hogariq_token'));
  } catch {
    return false;
  }
}

function getServerTokenSnapshot(): boolean {
  return false;
}

export default function PublicHeader({ activeRoute }: PublicHeaderProps) {
  const { currentTheme } = useTheme();
  const hasToken = useSyncExternalStore(
    subscribeTokenStore,
    getTokenSnapshot,
    getServerTokenSnapshot
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);

  const howItWorksHref = activeRoute === 'landing' ? '#como-funciona' : '/#como-funciona';
  const isCursoActive = activeRoute === 'curso' || activeRoute === 'modulo';
  const isPrivacyActive = activeRoute === 'privacy';

  const ctaHref = hasToken ? '/dashboard' : '/login';
  const ctaLabel = hasToken ? 'Ir al Dashboard' : 'Iniciar Sesión';

  return (
    <>
      <header
        className="w-full sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'var(--surface-glass)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6 min-w-0">
            <Link
              href="/"
              className="flex items-center shrink-0 focus-visible:outline-2"
              aria-label="HogarIQ Inicio"
            >
              <Logo size="md" showText={true} compactBadge={true} />
            </Link>

            <nav
              aria-label="Navegación pública"
              className="hidden md:flex items-center gap-1 pl-4 border-l"
              style={{ borderColor: 'var(--border)' }}
            >
              <Link
                href={howItWorksHref}
                className="px-3 py-1.5 rounded-xl text-sm font-medium flex items-center gap-1.5 transition-colors nav-link-inactive"
              >
                <Compass className="w-4 h-4 shrink-0 nav-icon-inactive" strokeWidth={1.8} />
                <span>Cómo funciona</span>
              </Link>

              <Link
                href="/curso"
                aria-current={isCursoActive ? 'page' : undefined}
                className={`px-3 py-1.5 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-colors ${
                  isCursoActive ? 'nav-link-active' : 'nav-link-inactive'
                }`}
              >
                <BookOpen
                  className={`w-4 h-4 shrink-0 ${
                    isCursoActive ? 'nav-icon-active' : 'nav-icon-inactive'
                  }`}
                  strokeWidth={1.8}
                />
                <span>Curso</span>
              </Link>

              <Link
                href="/privacy"
                aria-current={isPrivacyActive ? 'page' : undefined}
                className={`px-3 py-1.5 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-colors ${
                  isPrivacyActive ? 'nav-link-active' : 'nav-link-inactive'
                }`}
              >
                <ShieldCheck
                  className={`w-4 h-4 shrink-0 ${
                    isPrivacyActive ? 'nav-icon-active' : 'nav-icon-inactive'
                  }`}
                  strokeWidth={1.8}
                />
                <span>Privacidad</span>
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowThemeModal(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--surface-elevated)',
                borderColor: 'var(--border)',
                color: 'var(--foreground-muted)',
              }}
              title={`Tema visual: ${currentTheme.name}`}
              aria-label="Cambiar tema visual"
            >
              <Palette className="w-4 h-4" style={{ color: 'var(--primary)' }} strokeWidth={1.8} />
              <span className="hidden lg:inline-flex items-center gap-1">
                {currentTheme.isLight ? (
                  <Sun className="w-3.5 h-3.5" strokeWidth={1.8} />
                ) : (
                  <Moon className="w-3.5 h-3.5" strokeWidth={1.8} />
                )}
                <span>Tema</span>
              </span>
            </button>

            <Link
              href={ctaHref}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-sm"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-foreground)',
              }}
            >
              {hasToken ? (
                <LayoutDashboard className="w-4 h-4 shrink-0" strokeWidth={2} />
              ) : (
                <LogIn className="w-4 h-4 shrink-0" strokeWidth={2} />
              )}
              <span>{ctaLabel}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-xl border transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--surface-elevated)',
                borderColor: 'var(--border)',
                color: 'var(--foreground)',
              }}
              aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div
            className="md:hidden border-t px-4 py-3 space-y-1.5"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            <Link
              href={howItWorksHref}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium nav-link-inactive"
            >
              <Compass className="w-4 h-4 nav-icon-inactive" strokeWidth={1.8} />
              <span>Cómo funciona</span>
            </Link>

            <Link
              href="/curso"
              onClick={() => setMobileOpen(false)}
              aria-current={isCursoActive ? 'page' : undefined}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                isCursoActive ? 'nav-link-active' : 'nav-link-inactive'
              }`}
            >
              <BookOpen
                className={`w-4 h-4 ${isCursoActive ? 'nav-icon-active' : 'nav-icon-inactive'}`}
                strokeWidth={1.8}
              />
              <span>Curso</span>
            </Link>

            <Link
              href="/privacy"
              onClick={() => setMobileOpen(false)}
              aria-current={isPrivacyActive ? 'page' : undefined}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                isPrivacyActive ? 'nav-link-active' : 'nav-link-inactive'
              }`}
            >
              <ShieldCheck
                className={`w-4 h-4 ${
                  isPrivacyActive ? 'nav-icon-active' : 'nav-icon-inactive'
                }`}
                strokeWidth={1.8}
              />
              <span>Privacidad</span>
            </Link>

            <div className="pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
              <Link
                href={ctaHref}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl text-sm font-semibold"
                style={{
                  backgroundColor: 'var(--primary)',
                  color: 'var(--primary-foreground)',
                }}
              >
                {hasToken ? (
                  <LayoutDashboard className="w-4 h-4 shrink-0" strokeWidth={2} />
                ) : (
                  <LogIn className="w-4 h-4 shrink-0" strokeWidth={2} />
                )}
                <span>{ctaLabel}</span>
              </Link>
            </div>
          </div>
        )}
      </header>

      <ThemeModal isOpen={showThemeModal} onClose={() => setShowThemeModal(false)} />
    </>
  );
}
