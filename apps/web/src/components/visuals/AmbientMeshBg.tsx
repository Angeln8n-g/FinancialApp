'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useTheme } from '@/components/ThemeProvider';

interface AmbientMeshBgProps {
  className?: string;
}

export default function AmbientMeshBg({ className = '' }: AmbientMeshBgProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentTheme } = useTheme();
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const themeRef = useRef({
    primary: new THREE.Color(currentTheme.threePrimaryHex),
    secondary: new THREE.Color(currentTheme.threeSecondaryHex),
    isLight: Boolean(currentTheme.isLight),
  });

  useEffect(() => {
    themeRef.current.primary.set(currentTheme.threePrimaryHex);
    themeRef.current.secondary.set(currentTheme.threeSecondaryHex);
    themeRef.current.isLight = Boolean(currentTheme.isLight);
  }, [currentTheme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let timer: THREE.Timer | null = null;
    let observer: IntersectionObserver | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let scene: THREE.Scene | null = null;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    try {
      const width = container.clientWidth || 800;
      const height = container.clientHeight || 120;

      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'low-power',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.setClearColor(0x000000, 0);

      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      container.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      const uniforms = {
        uTime: { value: 0 },
        uPrimary: { value: themeRef.current.primary.clone() },
        uSecondary: { value: themeRef.current.secondary.clone() },
        uOpacity: { value: themeRef.current.isLight ? 0.08 : 0.14 },
      };

      const geometry = new THREE.PlaneGeometry(2, 2);
      const material = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position.xy, 0.0, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uPrimary;
          uniform vec3 uSecondary;
          uniform float uOpacity;
          varying vec2 vUv;

          void main() {
            float wave1 = sin(vUv.x * 3.8 + uTime * 0.45) * 0.5 + 0.5;
            float wave2 = cos(vUv.x * 6.2 - vUv.y * 2.5 - uTime * 0.3) * 0.5 + 0.5;
            float band = smoothstep(0.0, 0.85, wave1 * 0.65 + wave2 * 0.35);
            float edgeFade = smoothstep(0.0, 0.35, vUv.x) * smoothstep(1.0, 0.65, vUv.x);
            float vertFade = smoothstep(0.0, 0.4, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
            vec3 col = mix(uPrimary, uSecondary, wave2 * 0.4);
            float alpha = band * edgeFade * vertFade * uOpacity;
            gl_FragColor = vec4(col, alpha);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      });

      const quad = new THREE.Mesh(geometry, material);
      scene.add(quad);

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

      resizeObserver = new ResizeObserver(() => {
        if (!renderer || !container) return;
        const w = container.clientWidth || 1;
        const h = container.clientHeight || 1;
        renderer.setSize(w, h);
      });
      resizeObserver.observe(container);

      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      } else {
        const animate = () => {
          if (!isVisible || !renderer || !scene || !timer) return;
          timer.update();
          const dt = Math.min(timer.getDelta(), 0.05);
          uniforms.uTime.value = timer.getElapsed();
          uniforms.uPrimary.value.lerp(themeRef.current.primary, Math.min(1, dt * 6));
          uniforms.uSecondary.value.lerp(themeRef.current.secondary, Math.min(1, dt * 6));
          const targetOp = themeRef.current.isLight ? 0.08 : 0.14;
          uniforms.uOpacity.value += (targetOp - uniforms.uOpacity.value) * Math.min(1, dt * 6);
          renderer.render(scene, camera);
        };
        renderer.setAnimationLoop(animate);
      }

      return () => {
        observer?.disconnect();
        resizeObserver?.disconnect();
        timer?.dispose();
        if (renderer) renderer.setAnimationLoop(null);
        geometry.dispose();
        material.dispose();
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
  }, []);

  if (webglUnavailable) return null;

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    />
  );
}
