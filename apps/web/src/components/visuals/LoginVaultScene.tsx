'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useTheme } from '@/components/ThemeProvider';

interface LoginVaultSceneProps {
  className?: string;
}

export default function LoginVaultScene({ className = '' }: LoginVaultSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentTheme } = useTheme();
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const themeTargetsRef = useRef({
    primary: new THREE.Color(currentTheme.threePrimaryHex),
    secondary: new THREE.Color(currentTheme.threeSecondaryHex),
    bg: new THREE.Color(currentTheme.threeBgHex),
    metal: new THREE.Color(currentTheme.threeMetalHex),
    isLight: Boolean(currentTheme.isLight),
  });

  useEffect(() => {
    themeTargetsRef.current.primary.set(currentTheme.threePrimaryHex);
    themeTargetsRef.current.secondary.set(currentTheme.threeSecondaryHex);
    themeTargetsRef.current.bg.set(currentTheme.threeBgHex);
    themeTargetsRef.current.metal.set(currentTheme.threeMetalHex);
    themeTargetsRef.current.isLight = Boolean(currentTheme.isLight);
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
      const width = container.clientWidth || 600;
      const height = container.clientHeight || 600;

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.setClearColor(0x000000, 0);

      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      container.appendChild(renderer.domElement);

      scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 0.3, 6.8);

      // Lighting rig
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
      scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
      keyLight.position.set(4, 5, 5);
      scene.add(keyLight);

      const rimLight = new THREE.PointLight(
        themeTargetsRef.current.primary.clone(),
        18,
        18,
        2
      );
      rimLight.position.set(-3.2, 2.2, 2.8);
      scene.add(rimLight);

      const fillLight = new THREE.PointLight(
        themeTargetsRef.current.secondary.clone(),
        12,
        18,
        2
      );
      fillLight.position.set(3.4, -2.4, 2.2);
      scene.add(fillLight);

      // Subtle custom GLSL backdrop gradient wave plane
      const bgPlaneGeo = new THREE.PlaneGeometry(16, 12, 1, 1);
      const bgUniforms = {
        uTime: { value: 0 },
        uBg: { value: themeTargetsRef.current.bg.clone() },
        uPrimary: { value: themeTargetsRef.current.primary.clone() },
        uSecondary: { value: themeTargetsRef.current.secondary.clone() },
        uLightMode: { value: themeTargetsRef.current.isLight ? 1.0 : 0.0 },
      };

      const bgShaderMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: bgUniforms,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uBg;
          uniform vec3 uPrimary;
          uniform vec3 uSecondary;
          uniform float uLightMode;
          varying vec2 vUv;

          void main() {
            vec2 p = vUv - 0.5;
            float dist = length(p);
            float wave = sin(vUv.x * 4.5 + uTime * 0.35) * cos(vUv.y * 3.5 - uTime * 0.25) * 0.5 + 0.5;
            float radial = smoothstep(0.75, 0.05, dist);
            vec3 glow = mix(uPrimary, uSecondary, wave * 0.45);
            float strength = radial * (uLightMode > 0.5 ? 0.14 : 0.20);
            vec3 col = mix(uBg, glow, strength);
            float alpha = radial * 0.42;
            gl_FragColor = vec4(col, alpha);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      });

      const bgPlane = new THREE.Mesh(bgPlaneGeo, bgShaderMat);
      bgPlane.position.set(0, 0, -3.5);
      scene.add(bgPlane);

      // Sculpture Group
      const vaultGroup = new THREE.Group();
      vaultGroup.position.y = 0.55;
      scene.add(vaultGroup);

      // 1. Sculpted dark-metallic core
      const coreGeo = new THREE.IcosahedronGeometry(1.15, 1);
      const coreMat = new THREE.MeshStandardMaterial({
        color: themeTargetsRef.current.isLight ? 0x2c241d : 0x161210,
        metalness: 0.85,
        roughness: 0.25,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      vaultGroup.add(coreMesh);

      // 2. Wireframe architectural cage
      const cageGeo = new THREE.IcosahedronGeometry(1.26, 1);
      const cageMat = new THREE.MeshBasicMaterial({
        color: themeTargetsRef.current.primary.clone(),
        wireframe: true,
        transparent: true,
        opacity: 0.38,
      });
      const cageMesh = new THREE.Mesh(cageGeo, cageMat);
      vaultGroup.add(cageMesh);

      // 3. Two counter-rotating machined torus rings
      const ring1Geo = new THREE.TorusGeometry(1.85, 0.032, 16, 96);
      const ring1Mat = new THREE.MeshStandardMaterial({
        color: themeTargetsRef.current.metal.clone(),
        metalness: 0.9,
        roughness: 0.22,
      });
      const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
      ring1.rotation.set(Math.PI / 3, 0.3, 0);
      vaultGroup.add(ring1);

      const ring2Geo = new THREE.TorusGeometry(2.22, 0.022, 14, 96);
      const ring2Mat = new THREE.MeshStandardMaterial({
        color: themeTargetsRef.current.secondary.clone(),
        metalness: 0.86,
        roughness: 0.28,
      });
      const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
      ring2.rotation.set(-Math.PI / 4, -0.5, 0.4);
      vaultGroup.add(ring2);

      // 4. Single-draw-call InstancedMesh of 48 orbital metallic nodes
      const nodeCount = 48;
      const nodeGeo = new THREE.OctahedronGeometry(0.045, 0);
      const nodeMat = new THREE.MeshStandardMaterial({
        color: themeTargetsRef.current.primary.clone(),
        metalness: 0.85,
        roughness: 0.2,
      });
      const nodesMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
      vaultGroup.add(nodesMesh);

      const nodeData = Array.from({ length: nodeCount }, (_, i) => {
        const angle = (i / nodeCount) * Math.PI * 2;
        const radius = 2.45 + (i % 3) * 0.28;
        const speed = 0.18 + (i % 5) * 0.04;
        const yOffset = Math.sin(i * 1.7) * 0.75;
        const tilt = (i % 4) * 0.22 - 0.33;
        const scale = 0.7 + (i % 4) * 0.22;
        return { angle, radius, speed, yOffset, tilt, scale };
      });

      const dummy = new THREE.Object3D();
      const targetCoreColor = new THREE.Color();
      const pointerTarget = new THREE.Vector2(0, 0);
      const pointerCurrent = new THREE.Vector2(0, 0);

      const onPointerMove = (e: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        pointerTarget.set(
          THREE.MathUtils.clamp(nx, -1, 1),
          THREE.MathUtils.clamp(ny, -1, 1)
        );
      };

      const onPointerLeave = () => {
        pointerTarget.set(0, 0);
      };

      container.addEventListener('pointermove', onPointerMove, { passive: true });
      container.addEventListener('pointerleave', onPointerLeave, { passive: true });

      const updateNodes = (elapsed: number) => {
        for (let i = 0; i < nodeCount; i++) {
          const d = nodeData[i];
          const a = d.angle + elapsed * d.speed;
          const x = Math.cos(a) * d.radius;
          const z = Math.sin(a) * d.radius;
          const y = d.yOffset + Math.sin(elapsed * 0.8 + i) * 0.14;
          dummy.position.set(x, y * Math.cos(d.tilt) - z * Math.sin(d.tilt) * 0.2, z);
          dummy.rotation.set(elapsed * 0.6 + i, elapsed * 0.4, 0);
          dummy.scale.setScalar(d.scale);
          dummy.updateMatrix();
          nodesMesh.setMatrixAt(i, dummy.matrix);
        }
        nodesMesh.instanceMatrix.needsUpdate = true;
      };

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
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
      resizeObserver.observe(container);

      const syncThemeColors = (lerpFactor: number) => {
        const targets = themeTargetsRef.current;
        rimLight.color.lerp(targets.primary, lerpFactor);
        fillLight.color.lerp(targets.secondary, lerpFactor);
        cageMat.color.lerp(targets.primary, lerpFactor);
        ring1Mat.color.lerp(targets.metal, lerpFactor);
        ring2Mat.color.lerp(targets.secondary, lerpFactor);
        nodeMat.color.lerp(targets.primary, lerpFactor);
        bgUniforms.uBg.value.lerp(targets.bg, lerpFactor);
        bgUniforms.uPrimary.value.lerp(targets.primary, lerpFactor);
        bgUniforms.uSecondary.value.lerp(targets.secondary, lerpFactor);
        bgUniforms.uLightMode.value = targets.isLight ? 1.0 : 0.0;
        targetCoreColor.setHex(targets.isLight ? 0x2c241d : 0x161210);
        coreMat.color.lerp(targetCoreColor, lerpFactor);
      };

      if (prefersReducedMotion) {
        syncThemeColors(1);
        updateNodes(0.5);
        renderer.render(scene, camera);
      } else {
        const animate = () => {
          if (!isVisible || !renderer || !scene || !timer) return;
          timer.update();
          const dt = Math.min(timer.getDelta(), 0.05);
          const elapsed = timer.getElapsed();

          syncThemeColors(Math.min(1, dt * 6));
          bgUniforms.uTime.value = elapsed;

          pointerCurrent.lerp(pointerTarget, Math.min(1, dt * 4));
          camera.position.x = pointerCurrent.x * 0.45;
          camera.position.y = 0.3 + pointerCurrent.y * 0.3;
          camera.lookAt(0, 0.1, 0);

          coreMesh.rotation.y += dt * 0.22;
          coreMesh.rotation.x = Math.sin(elapsed * 0.35) * 0.14;
          cageMesh.rotation.y -= dt * 0.16;
          cageMesh.rotation.z += dt * 0.08;

          ring1.rotation.z += dt * 0.32;
          ring1.rotation.x = Math.PI / 3 + Math.sin(elapsed * 0.4) * 0.1;
          ring2.rotation.z -= dt * 0.24;
          ring2.rotation.y = -0.5 + Math.cos(elapsed * 0.3) * 0.12;

          updateNodes(elapsed);
          renderer.render(scene, camera);
        };
        renderer.setAnimationLoop(animate);
      }

      return () => {
        container.removeEventListener('pointermove', onPointerMove);
        container.removeEventListener('pointerleave', onPointerLeave);
        observer?.disconnect();
        resizeObserver?.disconnect();
        timer?.dispose();

        if (renderer) {
          renderer.setAnimationLoop(null);
        }

        scene?.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.geometry) {
            mesh.geometry.dispose();
          }
          if (mesh.material) {
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            for (const mat of mats) {
              for (const val of Object.values(mat)) {
                if ((val as THREE.Texture)?.isTexture) {
                  (val as THREE.Texture).dispose();
                }
              }
              mat.dispose();
            }
          }
        });
        nodesMesh.dispose();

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

  if (webglUnavailable) {
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center overflow-hidden ${className}`}
        aria-hidden="true"
      >
        <div
          className="w-64 h-64 rounded-full blur-3xl opacity-30"
          style={{ backgroundColor: currentTheme.accentHex }}
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full select-none ${className}`}
      aria-hidden="true"
    />
  );
}
