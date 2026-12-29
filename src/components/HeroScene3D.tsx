import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildArchitecturalScene } from './hero3d/buildArchitecturalScene';

const HERO_SHOWCASE_IMAGE = '/src/assets/images/hero_residence_day_clean_1798420978711.jpg';

export type HeroLightingMode = 'day' | 'dusk';

interface HeroScene3DProps {
  mode: HeroLightingMode;
}

const _camTarget = new THREE.Vector3();
const _baseCamPos = new THREE.Vector3();

function detectWebGLCapabilities(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const testCanvas = document.createElement('canvas');
    const gl2 = testCanvas.getContext('webgl2');
    const gl = gl2 || testCanvas.getContext('webgl');
    if (!gl) {
      return { supported: false, isSoftwareGl: false };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

export const HeroScene3D: React.FC<HeroScene3DProps> = ({ mode }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const targetDuskRef = useRef<number>(mode === 'dusk' ? 1 : 0);
  const [webglAvailable, setWebglAvailable] = useState(true);

  useEffect(() => {
    targetDuskRef.current = mode === 'dusk' ? 1 : 0;
  }, [mode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { supported, isSoftwareGl } = detectWebGLCapabilities();
    if (!supported) {
      setWebglAvailable(false);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglAvailable(false);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.appendChild(renderer.domElement);

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.5, 130);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    pmremGenerator.dispose();

    const maxAnisotropy = isSoftwareGl
      ? 1
      : Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const archScene = buildArchitecturalScene(maxAnisotropy, isSoftwareGl);
    archScene.scene.environment = envRenderTarget.texture;
    archScene.scene.environmentIntensity = 0.72;

    if (!isSoftwareGl) {
      renderer.compile(archScene.scene, camera);
    }

    // Responsive camera framing helper
    let currentWidth = width;
    const updateCameraLayout = (w: number, h: number) => {
      currentWidth = w;
      const safeH = Math.max(h, 1);
      camera.aspect = w / safeH;
      if (w < 640) {
        camera.fov = 44;
        _baseCamPos.set(9.2, 5.2, 16.8);
        _camTarget.set(0.35, 2.35, 0.1);
      } else if (w < 1024) {
        camera.fov = 39;
        _baseCamPos.set(10.2, 5.2, 14.8);
        _camTarget.set(1.15, 1.85, -0.85);
      } else {
        camera.fov = 35;
        _baseCamPos.set(10.6, 5.05, 13.6);
        _camTarget.set(2.35, 1.8, -1.85);
      }
      camera.updateProjectionMatrix();
    };
    updateCameraLayout(width, height);

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let parallaxX = 0;
    let parallaxY = 0;
    let currentDusk = targetDuskRef.current;

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerTargetX = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTargetY = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const handlePointerLeave = () => {
      pointerTargetX = 0;
      pointerTargetY = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.round(entry.contentRect.width), 1);
        const h = Math.max(Math.round(entry.contentRect.height), 1);
        renderer.setSize(w, h, false);
        updateCameraLayout(w, h);
      }
    });
    resizeObserver.observe(container);

    let isInViewport = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isInViewport = entry.isIntersecting;
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick() {
      if (disposed) return;

      const now = performance.now();
      const rawDelta = (now - lastTime) / 1000;
      lastTime = now;
      const delta = Math.min(rawDelta, 0.1);

      if (!isInViewport || document.hidden) {
        if (isSoftwareGl) {
          frameId = window.setTimeout(tick, 180);
        } else {
          frameId = requestAnimationFrame(tick);
        }
        return;
      }

      if (!prefersReducedMotion) {
        elapsed += delta;
      }

      // Smooth Day <-> Dusk interpolation
      currentDusk = THREE.MathUtils.damp(currentDusk, targetDuskRef.current, 3.6, delta);
      renderer.toneMappingExposure = THREE.MathUtils.lerp(1.06, 1.2, currentDusk);

      // Smooth pointer parallax interpolation
      const parallaxFactor = currentWidth < 640 ? 0.35 : 1.0;
      parallaxX = THREE.MathUtils.damp(parallaxX, pointerTargetX * parallaxFactor, 4.2, delta);
      parallaxY = THREE.MathUtils.damp(parallaxY, pointerTargetY * parallaxFactor, 4.2, delta);

      const breatheY = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.48) * 0.09;
      const breatheX = prefersReducedMotion ? 0 : Math.cos(elapsed * 0.32) * 0.12;

      camera.position.set(
        _baseCamPos.x + parallaxX * 1.15 + breatheX,
        _baseCamPos.y - parallaxY * 0.48 + breatheY,
        _baseCamPos.z - parallaxX * 0.45
      );
      camera.lookAt(
        _camTarget.x + parallaxX * 0.18,
        _camTarget.y - parallaxY * 0.08,
        _camTarget.z
      );

      archScene.update(currentDusk, elapsed);
      archScene.scene.environmentIntensity = THREE.MathUtils.lerp(0.74, 0.34, currentDusk);

      renderer.render(archScene.scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    // Initial render + start loop
    archScene.update(currentDusk, 0);
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      archScene.dispose();
      envRenderTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!webglAvailable) {
    return (
      <div className="relative w-full h-full overflow-hidden bg-slate-900">
        <img
          src={HERO_SHOWCASE_IMAGE}
          alt="Contemporary glass, limestone, and cedar luxury residence represented by Kestrel Realty Group"
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover transition-all duration-500 ${
            mode === 'dusk' ? 'brightness-75 contrast-105 saturate-110' : 'brightness-100'
          }`}
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="w-full h-full select-none pointer-events-none"
    />
  );
};
