'use client';

import React, { useRef } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function PageMotionShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const shellRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = shellRef.current;
      if (!root) return;

      // Skip page choreography inside Kids Mode so playful styles remain intact
      if (root.querySelector('.kids-stage')) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const revealNodes = root.querySelectorAll<HTMLElement>('[data-gsap="reveal"]');
        const targets =
          revealNodes.length > 0
            ? Array.from(revealNodes)
            : Array.from(root.querySelectorAll<HTMLElement>('main > *')).slice(0, 8);

        if (targets.length === 0) return;

        gsap.from(targets, {
          y: 10,
          autoAlpha: 0,
          duration: 0.32,
          stagger: 0.045,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
        });
      });

      return () => mm.revert();
    },
    { scope: shellRef, dependencies: [pathname], revertOnUpdate: true }
  );

  return (
    <div ref={shellRef} className="relative min-h-screen flex-1 flex flex-col">
      {/* Subtle architectural top ambient wash synced to active theme */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-72 z-0 opacity-90 [.kids-stage_&]:hidden"
        style={{ background: 'var(--ambient-top)' }}
      />
      <div className="relative z-10 flex-1 flex flex-col">{children}</div>
    </div>
  );
}
