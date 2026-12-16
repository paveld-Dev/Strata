import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundEngine } from '../audio/soundEngine';
import { ParkourCharacter } from '../three/ParkourCharacter';
import { ParkourWorld } from '../three/ParkourWorld';
import { createProceduralTextures } from '../three/proceduralTextures';
import { sampleCourseAt, type CourseSample } from '../three/courseTrajectory';

interface ParkourCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  collectedDiscoveries: string[];
  onDiscoverBeacon: (id: string) => void;
  onActionChange?: (action: string, zoneIndex: number) => void;
}

// Pre-allocated loop helpers (zero GC inside per-frame tick)
const _sample: CourseSample = {
  position: new THREE.Vector3(),
  yaw: Math.PI,
  roll: 0,
  pitch: 0,
  action: 'overlook',
  groundY: 2.0,
  cameraPosition: new THREE.Vector3(),
  cameraLookAt: new THREE.Vector3(),
  cameraFov: 44,
  activeZoneIndex: 0,
  arcDistance: 0,
};
const _camPos = new THREE.Vector3();
const _camLook = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const ParkourCanvas: React.FC<ParkourCanvasProps> = ({
  scrollProgressRef,
  collectedDiscoveries,
  onDiscoverBeacon,
  onActionChange,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const collectedRef = useRef(collectedDiscoveries);
  collectedRef.current = collectedDiscoveries;

  const onDiscoverRef = useRef(onDiscoverBeacon);
  onDiscoverRef.current = onDiscoverBeacon;

  const onActionRef = useRef(onActionChange);
  onActionRef.current = onActionChange;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const aspect = (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight);
    const camera = new THREE.PerspectiveCamera(44, aspect, 0.25, 280);

    // Studio IBL environment reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
    const world = new ParkourWorld(scene, textures, isSoftwareGl);
    const character = new ParkourCharacter(textures);
    scene.add(character.root);

    // Initialize at starting progress
    sampleCourseAt(scrollProgressRef.current, _sample);
    _camPos.copy(_sample.cameraPosition);
    _camLook.copy(_sample.cameraLookAt);
    camera.position.copy(_camPos);
    camera.lookAt(_camLook);
    camera.fov = _sample.cameraFov;
    camera.updateProjectionMatrix();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycast layer 1 for Discovery Beacons
    _raycaster.layers.set(1);

    let pointerParallaxX = 0;
    let pointerParallaxY = 0;
    let hoverRaycastTimer = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const nx = (e.clientX / w) * 2 - 1;
      const ny = -(e.clientY / h) * 2 + 1;
      pointerParallaxX = nx * 0.26;
      pointerParallaxY = ny * 0.16;

      // Throttled raycast hover cursor check
      const now = performance.now();
      if (now - hoverRaycastTimer > 90) {
        hoverRaycastTimer = now;
        _pointerNdc.set(nx, ny);
        _raycaster.setFromCamera(_pointerNdc, camera);
        const hits = _raycaster.intersectObjects(
          world.discoveryBeacons.map((b) => b.hitProxy),
          false,
        );
        document.body.style.cursor = hits.length > 0 ? 'pointer' : '';
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      _pointerNdc.set((e.clientX / w) * 2 - 1, -(e.clientY / h) * 2 + 1);
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(
        world.discoveryBeacons.map((b) => b.hitProxy),
        false,
      );
      if (hits.length > 0) {
        const discoveryId = hits[0].object.userData?.discoveryId as string | undefined;
        if (discoveryId) {
          world.markCollected(discoveryId);
          soundEngine.playDiscoveryChime();
          onDiscoverRef.current(discoveryId);
        }
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown);

    const handleResize = () => {
      const width = container.clientWidth || window.innerWidth;
      const height = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    let smoothedProgress = scrollProgressRef.current;
    let lastTime = performance.now();
    let frameId = 0;
    let disposed = false;
    let lastReportedAction = '';
    let lastReportedZone = -1;
    let prevAction = 'overlook';

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const targetProgress = scrollProgressRef.current;
      const prevProgress = smoothedProgress;
      smoothedProgress = THREE.MathUtils.damp(smoothedProgress, targetProgress, 7.5, dt);
      const scrollVelocity = (smoothedProgress - prevProgress) / dt;

      sampleCourseAt(smoothedProgress, _sample);

      // Sync collected state to 3D beacons & check proximity auto-discovery
      for (let i = 0; i < world.discoveryBeacons.length; i++) {
        const b = world.discoveryBeacons[i];
        if (collectedRef.current.includes(b.id)) {
          b.collected = true;
        } else if (b.worldPos.distanceTo(_sample.position) < 3.6) {
          b.collected = true;
          soundEngine.playDiscoveryChime();
          onDiscoverRef.current(b.id);
        }
      }

      // Trigger jump audio foley on upward transition
      if (_sample.action === 'jump' && prevAction !== 'jump') {
        soundEngine.playJump();
      }
      prevAction = _sample.action;

      if (_sample.action !== lastReportedAction || _sample.activeZoneIndex !== lastReportedZone) {
        lastReportedAction = _sample.action;
        lastReportedZone = _sample.activeZoneIndex;
        onActionRef.current?.(_sample.action, _sample.activeZoneIndex);
      }

      character.update(
        dt,
        _sample.position,
        _sample.groundY,
        _sample.yaw,
        _sample.roll,
        _sample.arcDistance,
        scrollVelocity,
        _sample.action,
        (intensity) => soundEngine.playFootstep(intensity),
      );

      world.update(dt, smoothedProgress, _sample.position);

      // Smoothly damp camera position, lookAt, and dynamic FOV
      const responsiveMobileZoom = window.innerWidth < 768 ? 1.28 : 1.0;
      _camPos.x = THREE.MathUtils.damp(_camPos.x, _sample.cameraPosition.x * responsiveMobileZoom + pointerParallaxX, 6.5, dt);
      _camPos.y = THREE.MathUtils.damp(_camPos.y, _sample.cameraPosition.y + pointerParallaxY * 0.5, 6.5, dt);
      _camPos.z = THREE.MathUtils.damp(_camPos.z, _sample.cameraPosition.z, 6.5, dt);

      _camLook.x = THREE.MathUtils.damp(_camLook.x, _sample.cameraLookAt.x, 7.5, dt);
      _camLook.y = THREE.MathUtils.damp(_camLook.y, _sample.cameraLookAt.y, 7.5, dt);
      _camLook.z = THREE.MathUtils.damp(_camLook.z, _sample.cameraLookAt.z, 7.5, dt);

      camera.position.copy(_camPos);
      camera.lookAt(_camLook);

      const speedBoostFov = Math.min(4.5, Math.abs(scrollVelocity) * 18);
      const targetFov = _sample.cameraFov + speedBoostFov + (window.innerWidth < 768 ? 8 : 0);
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 6, dt);
        camera.updateProjectionMatrix();
      }

      if (!contextLost) {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      document.body.style.cursor = '';
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      character.dispose();
      world.dispose();
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  if (webglUnavailable) {
    return (
      <div className="fixed inset-0 bg-[#F4F3EF] flex items-center justify-center pointer-events-none">
        <div className="w-full h-full bg-gradient-to-b from-[#EAE8E1] via-[#F4F3EF] to-[#E2DFD7]" />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-0"
    />
  );
};
