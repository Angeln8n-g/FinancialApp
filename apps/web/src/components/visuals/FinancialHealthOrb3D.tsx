'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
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
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentTheme } = useTheme();
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));

  const resolvedStatus =
    status ||
    (clampedScore >= 75 ? 'HEALTHY' : clampedScore >= 50 ? 'MODERATE' : 'CRITICAL');

  const getStatusHex = () => {
    if (resolvedStatus === 'CRITICAL') return '#F43F5E';
    if (resolvedStatus === 'MODERATE') return '#F59E0B';
    return currentTheme.threeSecondaryHex || '#10B981';
  };

  const stateRef = useRef({
    statusColor: new THREE.Color(getStatusHex()),
    accentColor: new THREE.Color(currentTheme.threePrimaryHex),
    isLight: Boolean(currentTheme.isLight),
    hovered: false,
    scoreRatio: clampedScore / 100,
  });

  useEffect(() => {
    const hex =
      resolvedStatus === 'CRITICAL'
        ? '#F43F5E'
        : resolvedStatus === 'MODERATE'
        ? '#F59E0B'
        : currentTheme.threeSecondaryHex || '#10B981';
    stateRef.current.statusColor.set(hex);
    stateRef.current.accentColor.set(currentTheme.threePrimaryHex);
    stateRef.current.isLight = Boolean(currentTheme.isLight);
    stateRef.current.scoreRatio = clampedScore / 100;
  }, [currentTheme, resolvedStatus, clampedScore]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let timer: THREE.Timer | null = null;
    let observer: IntersectionObserver | null = null;
    let scene: THREE.Scene | null = null;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(size, size);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      renderer.setClearColor(0x000000, 0);

      renderer.domElement.style.width = `${size}px`;
      renderer.domElement.style.height = `${size}px`;
      renderer.domElement.style.display = 'block';
      container.appendChild(renderer.domElement);

      scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 30);
      camera.position.set(0, 0, 4.1);

      const ambient = new THREE.AmbientLight(0xffffff, 0.85);
      scene.add(ambient);

      const key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(3, 4, 4);
      scene.add(key);

      const rim = new THREE.PointLight(stateRef.current.statusColor.clone(), 8, 12, 2);
      rim.position.set(-2.5, -1.8, 2.5);
      scene.add(rim);

      const orbGroup = new THREE.Group();
      scene.add(orbGroup);

      // Inner metallic core
      const coreGeo = new THREE.SphereGeometry(0.68, 28, 20);
      const coreMat = new THREE.MeshStandardMaterial({
        color: stateRef.current.isLight ? 0x292524 : 0x161413,
        metalness: 0.88,
        roughness: 0.22,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      orbGroup.add(coreMesh);

      // Precision tilted progress torus ring
      const arcAngle = Math.max(0.45, stateRef.current.scoreRatio * Math.PI * 2);
      const ringGeo = new THREE.TorusGeometry(1.06, 0.085, 16, 64, arcAngle);
      const ringMat = new THREE.MeshStandardMaterial({
        color: stateRef.current.statusColor.clone(),
        emissive: stateRef.current.statusColor.clone(),
        emissiveIntensity: 0.25,
        metalness: 0.78,
        roughness: 0.22,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.set(0.32, -0.25, 0);
      orbGroup.add(ringMesh);

      // Subtle outer halo track
      const haloGeo = new THREE.TorusGeometry(1.24, 0.022, 12, 64);
      const haloMat = new THREE.MeshStandardMaterial({
        color: stateRef.current.accentColor.clone(),
        metalness: 0.85,
        roughness: 0.3,
        transparent: true,
        opacity: 0.55,
      });
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.rotation.set(-0.4, 0.35, 0);
      orbGroup.add(haloMesh);

      const targetCore = new THREE.Color();

      const onEnter = () => {
        stateRef.current.hovered = true;
      };
      const onLeave = () => {
        stateRef.current.hovered = false;
      };
      container.addEventListener('pointerenter', onEnter);
      container.addEventListener('pointerleave', onLeave);

      timer = new THREE.Timer();
      timer.connect(document);

      let isVisible = true;
      observer = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.05 }
      );
      observer.observe(container);

      const syncColors = (alpha: number) => {
        rim.color.lerp(stateRef.current.statusColor, alpha);
        ringMat.color.lerp(stateRef.current.statusColor, alpha);
        ringMat.emissive.lerp(stateRef.current.statusColor, alpha);
        haloMat.color.lerp(stateRef.current.accentColor, alpha);
        targetCore.setHex(stateRef.current.isLight ? 0x292524 : 0x161413);
        coreMat.color.lerp(targetCore, alpha);
      };

      if (prefersReducedMotion) {
        syncColors(1);
        renderer.render(scene, camera);
      } else {
        const animate = () => {
          if (!isVisible || !renderer || !scene || !timer) return;
          timer.update();
          const dt = Math.min(timer.getDelta(), 0.05);
          const elapsed = timer.getElapsed();
          const speedMult = stateRef.current.hovered ? 2.4 : 1.0;

          syncColors(Math.min(1, dt * 6));
          ringMesh.rotation.z += dt * 0.65 * speedMult;
          haloMesh.rotation.z -= dt * 0.4 * speedMult;
          haloMesh.rotation.x = -0.4 + Math.sin(elapsed * 0.9) * 0.14;
          coreMesh.rotation.y += dt * 0.35 * speedMult;

          renderer.render(scene, camera);
        };
        renderer.setAnimationLoop(animate);
      }

      return () => {
        container.removeEventListener('pointerenter', onEnter);
        container.removeEventListener('pointerleave', onLeave);
        observer?.disconnect();
        timer?.dispose();
        if (renderer) renderer.setAnimationLoop(null);

        scene?.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (mesh.material) {
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            for (const m of mats) {
              m.dispose();
            }
          }
        });

        if (renderer) {
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
          renderer.dispose();
          renderer.forceContextLoss();
        }
      };
    } catch {
      setWebglUnavailable(true);
    }
  }, [size, clampedScore]);

  return (
    <div
      ref={containerRef}
      style={{ width: size, height: size }}
      className="relative inline-flex items-center justify-center shrink-0 select-none"
    >
      {webglUnavailable && (
        <div
          className="absolute inset-1 rounded-full border-4"
          style={{
            borderColor: `${currentTheme.accentHex}33`,
            borderTopColor: getStatusHex(),
          }}
        />
      )}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="text-xs font-extrabold tabular-nums tracking-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
        >
          {label ?? `${clampedScore}%`}
        </span>
      </div>
    </div>
  );
}
