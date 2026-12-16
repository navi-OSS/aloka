import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createShrineTextures } from '../scene/textures';
import { createShrineMaterials } from '../scene/materials';
import { buildSandalwoodShrineArchitecture } from '../scene/architecture';
import { createShrineOfferings } from '../scene/offerings';
import { createSkyAndLighting } from '../scene/skyAndLighting';
import type { HoverTargetInfo, ShrineState, WorshipPosture } from '../types/shrine';

interface PosturePreset {
  pos: [number, number, number];
  yaw: number; // radians, 0 faces -Z (toward shrine)
  pitch: number; // radians, positive looks UPWARD
  fov: number;
}

const POSTURES: Record<WorshipPosture, PosturePreset> = {
  // Kneeling in the courtyard looking upward past the bottom-story sanctuary & Golden Canopy
  kneeling: {
    pos: [0, 0.96, 4.85],
    yaw: 0,
    pitch: 0.44,
    fov: 66,
  },
  // Standing back in the Meda Midula courtyard framing both stories cleanly
  courtyard: {
    pos: [0, 1.68, 7.15],
    yaw: 0,
    pitch: 0.24,
    fov: 58,
  },
  // Directly beneath the trusses gazing straight up at the 24 gilded lotus coffers (like photo 2)
  canopy: {
    pos: [-0.35, 1.15, 2.75],
    yaw: 0.04,
    pitch: 1.16, // ~66.5 deg steep upward look at Ran Viyana
    fov: 68,
  },
  // Contemplative upper balcony level near the lacquered balustrade & Liyawela frieze
  balcony: {
    pos: [2.4, 5.45, 3.9],
    yaw: 0.38,
    pitch: 0.12,
    fov: 56,
  },
};

// Reusable module-scope math helpers (zero GC inside animation loop)
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _mouse = new THREE.Vector2();

interface ShrineViewportProps {
  state: ShrineState;
  onInteract: (targetId: HoverTargetInfo['id']) => void;
  onHoverChange: (info: HoverTargetInfo | null) => void;
}

export function ShrineViewport({
  state,
  onInteract,
  onHoverChange,
}: ShrineViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const callbacksRef = useRef({ onInteract, onHoverChange });
  callbacksRef.current = { onInteract, onHoverChange };

  const [contextLost, setContextLost] = useState(false);

  // Camera target refs synced when posture or bow changes
  const targetCamRef = useRef({
    x: POSTURES[state.posture].pos[0],
    y: POSTURES[state.posture].pos[1],
    z: POSTURES[state.posture].pos[2],
    yaw: POSTURES[state.posture].yaw,
    pitch: POSTURES[state.posture].pitch,
    fov: POSTURES[state.posture].fov,
  });

  const lastPostureRef = useRef<WorshipPosture>(state.posture);
  const lastBowRef = useRef<number>(state.bowTrigger);
  const bowTimerRef = useRef<number>(-1);

  useEffect(() => {
    if (lastPostureRef.current !== state.posture) {
      lastPostureRef.current = state.posture;
      const p = POSTURES[state.posture];
      targetCamRef.current = {
        x: p.pos[0],
        y: p.pos[1],
        z: p.pos[2],
        yaw: p.yaw,
        pitch: p.pitch,
        fov: p.fov,
      };
    }
  }, [state.posture]);

  useEffect(() => {
    if (lastBowRef.current !== state.bowTrigger) {
      lastBowRef.current = state.bowTrigger;
      bowTimerRef.current = 0;
    }
  }, [state.bowTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Software WebGL detection (used strictly for rendering cost & loop pacing)
    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // 2. Renderer initialization
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.cursor = 'grab';
    container.appendChild(canvas);

    // 3. Scene, Camera, Studio Environment Map
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      targetCamRef.current.fov,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      260,
    );

    const curCam = { ...targetCamRef.current };
    camera.position.set(curCam.x, curCam.y, curCam.z);
    _euler.set(curCam.pitch, curCam.yaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(_euler);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // 4. Build Procedural Textures, Materials, Architecture, Offerings, Sky
    const textures = createShrineTextures(renderer);
    const materials = createShrineMaterials(textures);
    const architecture = buildSandalwoodShrineArchitecture(materials);
    scene.add(architecture);

    const offerings = createShrineOfferings(materials, textures);
    scene.add(offerings.group);

    const skyAndLighting = createSkyAndLighting(scene, renderer, isSoftwareGl);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 5. Interaction State: Smooth Look-Around, WASD Courtyard Stepping & Raycasting
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let isDragging = false;
    let dragDistance = 0;
    let prevPointerX = 0;
    let prevPointerY = 0;
    let lastHoverTime = 0;
    let currentHoverId: string | null = null;
    const keys: Record<string, boolean> = {};

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      isDragging = true;
      dragDistance = 0;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
      canvas.style.cursor = 'grabbing';
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - prevPointerX;
        const dy = e.clientY - prevPointerY;
        prevPointerX = e.clientX;
        prevPointerY = e.clientY;
        dragDistance += Math.abs(dx) + Math.abs(dy);

        const sensitivity = 0.0038;
        targetCamRef.current.yaw += dx * sensitivity;
        targetCamRef.current.pitch = THREE.MathUtils.clamp(
          targetCamRef.current.pitch + dy * sensitivity,
          -0.55,
          1.42, // Allows looking almost straight up (81 deg) at the Golden Canopy!
        );
        return;
      }

      // Throttled hover raycast on layer 1 proxy hitboxes
      const now = performance.now();
      if (now - lastHoverTime < 65) return;
      lastHoverTime = now;

      const rect = canvas.getBoundingClientRect();
      _mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(_mouse, camera);
      const hits = raycaster.intersectObjects(offerings.interactables, false);
      if (hits.length > 0) {
        const info = hits[0].object.userData.hoverInfo as HoverTargetInfo | undefined;
        if (info) {
          canvas.style.cursor =
            info.id === 'lamps' || info.id === 'altar' || info.id === 'censer'
              ? 'pointer'
              : 'grab';
          if (currentHoverId !== info.id) {
            currentHoverId = info.id;
            callbacksRef.current.onHoverChange(info);
          }
          return;
        }
      }

      canvas.style.cursor = 'grab';
      if (currentHoverId !== null) {
        currentHoverId = null;
        callbacksRef.current.onHoverChange(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (isDragging) {
        isDragging = false;
        canvas.style.cursor = 'grab';
        try {
          canvas.releasePointerCapture(e.pointerId);
        } catch {
          // ignore if capture lost
        }
      }

      // Treat short tap/click as interactive ritual click
      if (dragDistance < 7) {
        const rect = canvas.getBoundingClientRect();
        _mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(_mouse, camera);
        const hits = raycaster.intersectObjects(offerings.interactables, false);
        if (hits.length > 0) {
          const info = hits[0].object.userData.hoverInfo as HoverTargetInfo | undefined;
          if (info) {
            callbacksRef.current.onInteract(info.id);
          }
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      // Gentle courtyard step forward/back along Z
      targetCamRef.current.z = THREE.MathUtils.clamp(
        targetCamRef.current.z + e.deltaY * 0.0035,
        2.25,
        8.8,
      );
    };

    const onKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };

    const onContextRestored = () => {
      setContextLost(false);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', onResize);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    // 6. Continuous Animation Loop with Software-WebGL afterDraw Pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const stateSync = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (stateSync === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const s = stateRef.current;

      // Keyboard courtyard walking (WASD / Arrow keys)
      const moveSpeed = 2.4 * delta;
      _forward.set(-Math.sin(curCam.yaw), 0, -Math.cos(curCam.yaw)).normalize();
      _right.set(Math.cos(curCam.yaw), 0, -Math.sin(curCam.yaw)).normalize();

      if (keys['KeyW'] || keys['ArrowUp']) {
        targetCamRef.current.x += _forward.x * moveSpeed;
        targetCamRef.current.z += _forward.z * moveSpeed;
      }
      if (keys['KeyS'] || keys['ArrowDown']) {
        targetCamRef.current.x -= _forward.x * moveSpeed;
        targetCamRef.current.z -= _forward.z * moveSpeed;
      }
      if (keys['KeyA'] || keys['ArrowLeft']) {
        targetCamRef.current.x -= _right.x * moveSpeed;
        targetCamRef.current.z -= _right.z * moveSpeed;
      }
      if (keys['KeyD'] || keys['ArrowRight']) {
        targetCamRef.current.x += _right.x * moveSpeed;
        targetCamRef.current.z += _right.z * moveSpeed;
      }

      // Clamp on open-air terrace while honoring the forbidden sanctum barrier
      targetCamRef.current.x = THREE.MathUtils.clamp(targetCamRef.current.x, -6.5, 6.5);
      targetCamRef.current.z = THREE.MathUtils.clamp(targetCamRef.current.z, 2.25, 8.8);

      // Devotional Bow (Vandana) kinematic envelope
      let bowOffsetY = 0;
      let bowOffsetPitch = 0;
      if (bowTimerRef.current >= 0) {
        bowTimerRef.current += delta;
        const duration = 3.2;
        if (bowTimerRef.current >= duration) {
          bowTimerRef.current = -1;
        } else {
          const t = bowTimerRef.current / duration;
          const envelope = Math.sin(t * Math.PI);
          const smooth = envelope * envelope;
          bowOffsetY = -0.34 * smooth;
          bowOffsetPitch = -0.62 * smooth;
        }
      }

      // Exponential damping on camera position, orientation & FOV
      const dampLambda = isSoftwareGl ? 18 : 6.5;
      curCam.x = THREE.MathUtils.damp(curCam.x, targetCamRef.current.x, dampLambda, delta);
      curCam.y = THREE.MathUtils.damp(curCam.y, targetCamRef.current.y, dampLambda, delta);
      curCam.z = THREE.MathUtils.damp(curCam.z, targetCamRef.current.z, dampLambda, delta);
      curCam.yaw = THREE.MathUtils.damp(curCam.yaw, targetCamRef.current.yaw, dampLambda * 1.4, delta);
      curCam.pitch = THREE.MathUtils.damp(curCam.pitch, targetCamRef.current.pitch, dampLambda * 1.4, delta);
      curCam.fov = THREE.MathUtils.damp(curCam.fov, targetCamRef.current.fov, dampLambda, delta);

      // Subtle living breath micro-motion in courtyard
      const breathY = Math.sin(elapsed * 0.85) * 0.008;

      camera.position.set(curCam.x, Math.max(0.45, curCam.y + bowOffsetY + breathY), curCam.z);
      _euler.set(
        THREE.MathUtils.clamp(curCam.pitch + bowOffsetPitch, -0.85, 1.44),
        curCam.yaw,
        0,
        'YXZ',
      );
      camera.quaternion.setFromEuler(_euler);

      if (Math.abs(camera.fov - curCam.fov) > 0.02) {
        camera.fov = curCam.fov;
        camera.updateProjectionMatrix();
      }

      // Advance sky, lighting, flames, incense smoke & lotus blooms
      skyAndLighting.update(elapsed, delta, s.timeOfDay);
      offerings.update(elapsed, delta, s.lampsLit, s.incenseLit, s.flowersOffered);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);

      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      offerings.dispose();
      skyAndLighting.dispose();
      materials.dispose();
      textures.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
        }
      });

      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full bg-[#0d0a07]">
      <div ref={mountRef} className="w-full h-full" />
      {contextLost && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0d0a07] text-[#f5efe6] p-6 text-center">
          <p className="font-display text-2xl mb-2">Sanctuary View Suspended</p>
          <p className="text-sm text-[#c7baa6]">
            Graphics context was interrupted. Reload the page to restore the 3D shrine.
          </p>
        </div>
      )}
    </div>
  );
}
