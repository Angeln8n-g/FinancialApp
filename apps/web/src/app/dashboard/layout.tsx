import React from 'react';
import PageMotionShell from '@/components/motion/PageMotionShell';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PageMotionShell>{children}</PageMotionShell>;
}
