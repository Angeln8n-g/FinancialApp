import type { Metadata } from 'next';
import PublicHeader from '@/components/curso/PublicHeader';
import LandingContent from '@/components/landing/LandingContent';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'HogarIQ — Finanzas Personales y del Hogar con Claridad y Privacidad',
  description:
    'Domina las finanzas de tu hogar con claridad, método y privacidad. Explora el curso gratuito de 8 módulos y gestiona cuentas, Disponible Hoy, metas, deudas y patrimonio en HogarIQ.',
};

export default function HomePage() {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}
    >
      <PublicHeader activeRoute="landing" />
      <LandingContent />
    </div>
  );
}
