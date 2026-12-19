'use client';

import React, { useState, useRef, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import Logo from '@/components/Logo';
import { useTheme, THEMES } from '@/components/ThemeProvider';
import {
  ShieldCheck,
  CheckCircle2,
  Users,
  Lock,
  TrendingUp,
  Palette,
  ArrowRight,
  Home,
  BookOpen,
} from 'lucide-react';

gsap.registerPlugin(useGSAP);

const LoginVaultScene = dynamic(() => import('@/components/visuals/LoginVaultScene'), {
  ssr: false,
  loading: () => <div className="w-full h-full" aria-hidden="true" />,
});

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isDeleted = searchParams.get('deleted') === 'true';
  const { theme, currentTheme, setTheme } = useTheme();

  const pageRef = useRef<HTMLDivElement>(null);

  const [isRegister, setIsRegister] = useState(false);
  const [isChildAccount, setIsChildAccount] = useState(false);
  const [parentEmail, setParentEmail] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-login-reveal]', {
          y: 10,
          opacity: 0.92,
          duration: 0.35,
          stagger: 0.04,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      });
      return () => mm.revert();
    },
    { scope: pageRef }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isRegister && isChildAccount) {
      if (!parentEmail.trim() || !parentEmail.includes('@')) {
        setError('Debes ingresar el correo electrónico del padre o tutor que tendrá el control parental.');
        return;
      }
      if (parentEmail.trim().toLowerCase() === email.trim().toLowerCase()) {
        setError('El correo del padre o tutor debe ser diferente al correo de la cuenta de niño.');
        return;
      }
    }

    setLoading(true);

    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const payload = isRegister
        ? {
            email: email.trim(),
            password,
            fullName: fullName.trim(),
            isChildAccount,
            ...(isChildAccount ? { parentEmail: parentEmail.trim().toLowerCase() } : {}),
          }
        : { email: email.trim(), password };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        const msg = Array.isArray(data.message) ? data.message[0] : data.message;
        throw new Error(msg || 'Error en la solicitud');
      }

      localStorage.setItem('hogariq_token', data.accessToken);
      localStorage.setItem('hogariq_user', JSON.stringify(data.user));
      localStorage.setItem('hogariq_household', JSON.stringify(data.household));

      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      ref={pageRef}
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center p-4 sm:p-6 lg:p-10"
      style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}
    >
      {/* Mobile / background subtle 3D canvas */}
      <div className="lg:hidden pointer-events-none fixed inset-0 opacity-35 z-0">
        <LoginVaultScene />
      </div>

      <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left 7 cols: Interactive 3D Wealth Sculpture + Brand Story & Theme Switcher */}
        <div className="hidden lg:flex lg:col-span-7 flex-col justify-between min-h-[580px] rounded-3xl border border-[var(--border)] bg-[var(--surface)]/75 backdrop-blur-xl p-8 relative overflow-hidden shadow-2xl">
          {/* Interactive 3D Canvas */}
          <div className="absolute inset-0 z-0">
            <LoginVaultScene />
          </div>

          {/* Readability gradient scrim on left side */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1]"
            style={{
              background: currentTheme.isLight
                ? 'linear-gradient(90deg, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.45) 58%, rgba(255,255,255,0.08) 100%)'
                : 'linear-gradient(90deg, rgba(18,15,13,0.78) 0%, rgba(18,15,13,0.32) 60%, rgba(18,15,13,0.05) 100%)',
            }}
          />

          {/* Top Bar: Brand + Live Theme Preview */}
          <div data-login-reveal className="relative z-10 flex items-center justify-between gap-4">
            <Logo size="md" showText={true} showTagline={true} />

            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[var(--background)]/80 border border-[var(--border)] backdrop-blur-md">
              <Palette className="w-3.5 h-3.5 text-[var(--primary)] mr-1" />
              {THEMES.map((t) => {
                const active = theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id)}
                    title={t.name}
                    aria-label={`Tema ${t.name}`}
                    className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                      active ? 'scale-125 ring-2 ring-[var(--foreground)]/40' : 'opacity-75 hover:opacity-100 hover:scale-110'
                    }`}
                    style={{
                      backgroundColor: t.accentHex,
                      borderColor: t.isLight ? '#1C1917' : 'rgba(255,255,255,0.35)',
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Center-Bottom Editorial Copy + 3 Value Pillars */}
          <div className="relative z-10 max-w-md space-y-6 mt-auto pt-32">
            <div data-login-reveal className="space-y-3">
              <h1 className="font-display text-3xl xl:text-4xl font-extrabold tracking-tight leading-[1.12] text-slate-100">
                Claridad patrimonial para todo tu hogar.
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed max-w-prose">
                Controla liquidez diaria, cuentas, tarjetas, presupuestos y metas compartidas desde una bóveda financiera privada y en tiempo real.
              </p>
            </div>

            <div data-login-reveal className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl bg-[var(--background)]/75 border border-[var(--border)] backdrop-blur-md space-y-1">
                <Lock className="w-4 h-4 text-[var(--primary)]" />
                <p className="text-xs font-bold text-slate-100">Privacidad Local</p>
                <p className="text-[11px] text-slate-400 leading-snug">Soberanía total de tus datos.</p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--background)]/75 border border-[var(--border)] backdrop-blur-md space-y-1">
                <TrendingUp className="w-4 h-4 text-[var(--primary)]" />
                <p className="text-xs font-bold text-slate-100">Copiloto IA</p>
                <p className="text-[11px] text-slate-400 leading-snug">Proyección de flujo a 60 días.</p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--background)]/75 border border-[var(--border)] backdrop-blur-md space-y-1">
                <Users className="w-4 h-4 text-[var(--primary)]" />
                <p className="text-xs font-bold text-slate-100">Multi-Perfil</p>
                <p className="text-[11px] text-slate-400 leading-snug">Adultos, pareja e hijos.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 cols: Elevated Glass Auth Card */}
        <div className="lg:col-span-5 w-full max-w-md mx-auto">
          {/* Compact Theme Switcher for Mobile/Tablet */}
          <div data-login-reveal className="flex lg:hidden items-center justify-between mb-4 px-1">
            <Logo size="sm" showText={true} />
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
              <Palette className="w-3.5 h-3.5 text-[var(--primary)] mr-0.5" />
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  title={t.name}
                  aria-label={`Tema ${t.name}`}
                  className={`w-3.5 h-3.5 rounded-full border cursor-pointer ${
                    theme === t.id ? 'scale-125 ring-2 ring-[var(--foreground)]/40' : 'opacity-70'
                  }`}
                  style={{
                    backgroundColor: t.accentHex,
                    borderColor: t.isLight ? '#1C1917' : 'rgba(255,255,255,0.35)',
                  }}
                />
              ))}
            </div>
          </div>

          <div
            data-login-reveal
            className="mint-card p-6 sm:p-8 shadow-2xl relative overflow-hidden backdrop-blur-xl"
            style={{ backgroundColor: 'var(--surface-glass)' }}
          >
            {/* Subtle ambient corner glow */}
            <div
              aria-hidden="true"
              className="absolute -top-24 -right-24 w-48 h-48 rounded-full blur-3xl pointer-events-none opacity-60"
              style={{ backgroundColor: 'var(--glow-primary)' }}
            />

            <div className="flex flex-col items-center justify-center text-center mb-6 relative z-10">
              <Logo size="xl" showTagline={false} className="mb-3" />
              <h2 className="font-display text-lg font-bold text-slate-100 tracking-tight">
                {isRegister
                  ? isChildAccount
                    ? 'Cuenta de Niño con Control Parental'
                    : 'Crear Cuenta de Hogar'
                  : 'Iniciar Sesión'}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {isRegister
                  ? 'Configura tu acceso familiar seguro en segundos'
                  : 'Asistente Financiero Familiar'}
              </p>
            </div>

            {/* Banner de cuenta eliminada exitosamente */}
            {isDeleted && (
              <div className="mb-5 p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-emerald-300">Cuenta y datos eliminados con éxito</p>
                  <p className="text-[11px] text-emerald-200/80 mt-1 leading-relaxed">
                    Tu cuenta de usuario, membresía y todos los registros financieros han sido purgados de forma permanente de acuerdo con nuestras políticas de privacidad y soberanía de datos.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs text-center font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
              {isRegister && (
                <>
                  {/* Selector: ¿Es una cuenta para niño? */}
                  <div>
                    <label className="block text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-2">
                      ¿Qué tipo de cuenta deseas crear?
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setIsChildAccount(false)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-1 ${
                          !isChildAccount
                            ? 'bg-[var(--primary-muted)] border-[var(--primary-border)] text-[var(--primary-text)] shadow-sm'
                            : 'bg-[var(--input-bg)] border-[var(--border)] text-slate-400 hover:border-[var(--border-hover)]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <Users className="w-4 h-4 text-[var(--primary)]" />
                          {!isChildAccount && <span className="w-2 h-2 rounded-full bg-[var(--primary)]" />}
                        </div>
                        <span className="text-xs font-bold text-slate-100 mt-0.5">Cuenta Adulto</span>
                        <span className="text-[10px] text-slate-400 leading-tight">
                          Control total del hogar y finanzas
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsChildAccount(true);
                          if (email === 'angellafraga@gmail.con') {
                            setParentEmail('angellafraga@gmail.con');
                            setEmail('');
                            setPassword('');
                          }
                        }}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-1 ${
                          isChildAccount
                            ? 'bg-amber-500/15 border-amber-500/50 text-amber-300 shadow-sm'
                            : 'bg-[var(--input-bg)] border-[var(--border)] text-slate-400 hover:border-[var(--border-hover)]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <ShieldCheck className="w-4 h-4 text-amber-400" />
                          {isChildAccount && <span className="w-2 h-2 rounded-full bg-amber-400" />}
                        </div>
                        <span className="text-xs font-bold text-slate-100 mt-0.5">Cuenta para Niño</span>
                        <span className="text-[10px] text-slate-400 leading-tight">
                          Solo acceso infantil con control parental
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Si es cuenta para niño */}
                  {isChildAccount && (
                    <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3">
                      <div className="flex items-start gap-2.5">
                        <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <div className="text-[11px] text-amber-200/90 leading-relaxed">
                          <strong className="text-amber-300 block">Control Parental y Enlace Automático</strong>
                          Esta cuenta solo tendrá acceso a su propia <strong>Cuenta de Niño</strong> (alcancía, mesada y misiones) y quedará enlazada automáticamente al padre o tutor indicado.
                        </div>
                      </div>

                      <div>
                        <label htmlFor="login-parent-email" className="block text-xs font-semibold text-amber-300 mb-1.5">
                          Correo del padre o tutor (control parental) *
                        </label>
                        <input
                          id="login-parent-email"
                          type="email"
                          required={isChildAccount}
                          value={parentEmail}
                          onChange={(e) => setParentEmail(e.target.value)}
                          placeholder="padre.tutor@ejemplo.com"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--input-bg)] border border-amber-500/40 text-slate-100 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus:border-amber-400 transition-colors"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label htmlFor="login-full-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                      {isChildAccount ? 'Nombre del niño o hijo(a)' : 'Nombre completo'}
                    </label>
                    <input
                      id="login-full-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={isChildAccount ? 'Ej. Mateo Fraga' : 'Ej. Tu nombre'}
                      className="w-full px-4 py-2.5 rounded-xl bg-[var(--input-bg)] border border-[var(--border)] text-slate-100 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus:border-[var(--primary)] transition-colors"
                    />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="login-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                  {isRegister && isChildAccount ? 'Correo de la cuenta del niño' : 'Correo electrónico'}
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isRegister && isChildAccount ? 'nino@ejemplo.com' : 'correo@ejemplo.com'}
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--input-bg)] border border-[var(--border)] text-slate-100 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus:border-[var(--primary)] transition-colors"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Contraseña
                </label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--input-bg)] border border-[var(--border)] text-slate-100 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus:border-[var(--primary)] transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3 px-4 font-semibold rounded-xl text-sm transition-all cursor-pointer disabled:opacity-50 mt-6 shadow-sm flex items-center justify-center gap-2 ${
                  isRegister && isChildAccount
                    ? 'bg-amber-600 hover:bg-amber-500 text-white'
                    : 'glow-button'
                }`}
              >
                <span>
                  {loading
                    ? 'Procesando...'
                    : isRegister
                    ? isChildAccount
                      ? 'Crear Cuenta de Niño y Enlazar Padre'
                      : 'Crear Cuenta e Iniciar'
                    : 'Iniciar Sesión'}
                </span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <div className="mt-6 text-center text-xs text-slate-400 relative z-10">
              {isRegister ? (
                <p>
                  ¿Ya tienes cuenta?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegister(false);
                      setIsChildAccount(false);
                    }}
                    className="text-[var(--primary-text)] font-semibold hover:underline cursor-pointer ml-1"
                  >
                    Inicia Sesión
                  </button>
                </p>
              ) : (
                <p>
                  ¿No tienes cuenta?{' '}
                  <button
                    type="button"
                    onClick={() => setIsRegister(true)}
                    className="text-[var(--primary-text)] font-semibold hover:underline cursor-pointer ml-1"
                  >
                    Regístrate aquí
                  </button>
                </p>
              )}
            </div>
          </div>

          {/* Footer links: Inicio, Curso y Políticas de Privacidad */}
          <div data-login-reveal className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[var(--primary-text)] transition-colors py-1.5 px-2.5 rounded-lg hover:bg-[var(--surface)]/60"
            >
              <Home className="w-3.5 h-3.5 text-[var(--primary)]" />
              <span>Inicio</span>
            </Link>
            <Link
              href="/curso"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[var(--primary-text)] transition-colors py-1.5 px-2.5 rounded-lg hover:bg-[var(--surface)]/60"
            >
              <BookOpen className="w-3.5 h-3.5 text-[var(--primary)]" />
              <span>Curso de Finanzas</span>
            </Link>
            <Link
              href="/privacy"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[var(--primary-text)] transition-colors py-1.5 px-2.5 rounded-lg hover:bg-[var(--surface)]/60"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--primary)]" />
              <span>Políticas de Privacidad & Soberanía de Datos</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen flex items-center justify-center text-xs"
          style={{ backgroundColor: 'var(--background)', color: 'var(--foreground-muted)' }}
        >
          Cargando...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
