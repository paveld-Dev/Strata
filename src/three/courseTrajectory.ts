import * as THREE from 'three';

export type ParkourAction =
  | 'overlook'
  | 'idle'
  | 'run'
  | 'sprint'
  | 'jump'
  | 'climb'
  | 'vault'
  | 'wallRun'
  | 'balance'
  | 'slide'
  | 'rest';

export interface CourseSample {
  position: THREE.Vector3;
  yaw: number;
  roll: number;
  pitch: number;
  action: ParkourAction;
  groundY: number;
  cameraPosition: THREE.Vector3;
  cameraLookAt: THREE.Vector3;
  cameraFov: number;
  activeZoneIndex: number;
  arcDistance: number;
}

interface KeyWaypoint {
  p: number;
  pos: [number, number, number];
  action: ParkourAction;
  groundY: number;
  jumpArc?: number;
  roll?: number;
  camOffset: [number, number, number];
  lookOffset: [number, number, number];
  fov: number;
  zone: number;
}

// Deterministic, continuous 135-meter architectural parkour course
// Every platform in ParkourWorld.ts is anchored directly to these exact coordinates.
export const COURSE_WAYPOINTS: KeyWaypoint[] = [
  // 01. HERO — The Starting Point (0.00 -> 0.11)
  { p: 0.00, pos: [0, 2.0, 2.0], action: 'overlook', groundY: 2.0, camOffset: [-2.45, 1.34, -3.45], lookOffset: [0.85, 1.02, 0.2], fov: 40, zone: 0 },
  { p: 0.025, pos: [0, 2.0, 0.2], action: 'run', groundY: 2.0, camOffset: [6.8, 2.2, 1.2], lookOffset: [0, 1.25, -2.5], fov: 46, zone: 0 },
  { p: 0.072, pos: [0, 2.0, -7.6], action: 'sprint', groundY: 2.0, camOffset: [8.8, 2.6, 0.2], lookOffset: [0, 1.3, -2.5], fov: 50, zone: 0 },
  // Hero Leap across the chasm
  { p: 0.11, pos: [0, 2.6, -13.6], action: 'jump', groundY: 2.6, jumpArc: 2.3, camOffset: [8.5, 3.0, 1.0], lookOffset: [0, 1.2, -1.5], fov: 50, zone: 1 },

  // 02. ABOUT US — The Ascent (0.11 -> 0.24)
  { p: 0.135, pos: [0, 2.6, -17.5], action: 'run', groundY: 2.6, camOffset: [8.0, 3.6, 2.5], lookOffset: [-0.5, 1.6, -2.0], fov: 46, zone: 1 },
  // Hop to Plinth II
  { p: 0.165, pos: [-1.2, 4.4, -21.2], action: 'jump', groundY: 4.4, jumpArc: 1.5, camOffset: [7.8, 3.8, 3.5], lookOffset: [-0.2, 1.5, -1.8], fov: 46, zone: 1 },
  { p: 0.185, pos: [-1.2, 4.4, -24.2], action: 'sprint', groundY: 4.4, camOffset: [7.4, 4.0, 3.6], lookOffset: [0.0, 1.8, -1.6], fov: 45, zone: 1 },
  // Vertical Mantle / Climb up architectural fin
  { p: 0.212, pos: [0, 7.4, -26.5], action: 'climb', groundY: 7.4, jumpArc: 0.6, camOffset: [8.2, 3.4, 4.8], lookOffset: [0, 1.3, -1.8], fov: 46, zone: 1 },
  { p: 0.24, pos: [0, 7.4, -31.6], action: 'sprint', groundY: 7.4, camOffset: [9.0, 4.6, 5.2], lookOffset: [0.5, 1.2, -2.8], fov: 47, zone: 2 },

  // 03. SERVICES — Navigate the Possibilities (0.24 -> 0.40)
  // Service 01: Gap Leap to Sky-Bridge 1
  { p: 0.278, pos: [1.4, 7.6, -37.2], action: 'jump', groundY: 7.6, jumpArc: 2.0, camOffset: [9.5, 5.8, 5.5], lookOffset: [0.2, 1.1, -2.0], fov: 46, zone: 2 },
  // Service 02: Speed Vault over barrier
  { p: 0.30, pos: [1.4, 7.6, -39.6], action: 'run', groundY: 7.6, camOffset: [9.2, 5.4, 4.8], lookOffset: [0, 1.1, -1.5], fov: 46, zone: 2 },
  { p: 0.322, pos: [1.4, 7.6, -42.4], action: 'vault', groundY: 7.6, jumpArc: 1.35, camOffset: [8.6, 4.6, 4.2], lookOffset: [0.3, 1.1, -2.0], fov: 47, zone: 2 },
  // Service 03: Horizontal Wall-Run on cantilevered wall (tilted 28 deg inward)
  { p: 0.34, pos: [2.35, 8.35, -45.2], action: 'wallRun', groundY: 8.35, jumpArc: 0.5, roll: 0.46, camOffset: [8.0, 3.8, 4.5], lookOffset: [0, 1.0, -2.5], fov: 50, zone: 2 },
  { p: 0.365, pos: [2.35, 8.35, -51.0], action: 'wallRun', groundY: 8.35, roll: 0.46, camOffset: [8.4, 4.0, 4.5], lookOffset: [-0.8, 1.0, -2.2], fov: 49, zone: 2 },
  // Service 04: Precision Balance Beam
  { p: 0.382, pos: [0, 8.6, -54.0], action: 'jump', groundY: 8.6, jumpArc: 1.1, camOffset: [7.6, 4.4, 5.0], lookOffset: [0, 1.1, -2.5], fov: 45, zone: 2 },
  { p: 0.405, pos: [0, 8.6, -59.5], action: 'balance', groundY: 8.6, camOffset: [7.2, 3.2, 4.6], lookOffset: [0, 1.2, -2.5], fov: 45, zone: 3 },

  // 04. OUR PROCESS — Overcoming Complexity (0.405 -> 0.56)
  // Discover: Monolith Gate
  { p: 0.432, pos: [0, 8.6, -63.8], action: 'sprint', groundY: 8.6, camOffset: [8.4, 2.8, 2.8], lookOffset: [0, 1.2, -2.0], fov: 48, zone: 3 },
  // Strategize: Staggered Plinths
  { p: 0.45, pos: [-1.4, 9.2, -67.0], action: 'jump', groundY: 9.2, jumpArc: 1.2, camOffset: [8.6, 3.4, 3.4], lookOffset: [0.3, 1.2, -2.0], fov: 48, zone: 3 },
  { p: 0.468, pos: [1.2, 9.8, -70.4], action: 'jump', groundY: 9.8, jumpArc: 1.2, camOffset: [8.6, 3.0, 3.2], lookOffset: [-0.2, 1.1, -2.2], fov: 48, zone: 3 },
  // Design: Lintel Slide
  { p: 0.482, pos: [0, 9.8, -72.8], action: 'run', groundY: 9.8, camOffset: [7.8, 2.0, 2.5], lookOffset: [0, 0.9, -2.0], fov: 47, zone: 3 },
  { p: 0.502, pos: [0, 9.8, -76.8], action: 'slide', groundY: 9.8, camOffset: [7.4, 1.6, 2.4], lookOffset: [0, 0.7, -2.2], fov: 49, zone: 3 },
  // Develop: Double Hurdle Vault
  { p: 0.522, pos: [0, 9.8, -79.8], action: 'vault', groundY: 9.8, jumpArc: 1.35, camOffset: [8.2, 2.4, 2.6], lookOffset: [0, 1.2, -2.0], fov: 50, zone: 3 },
  { p: 0.538, pos: [0, 9.8, -83.2], action: 'vault', groundY: 9.8, jumpArc: 1.35, camOffset: [8.4, 2.6, 2.8], lookOffset: [0, 1.3, -2.2], fov: 50, zone: 3 },
  // Deliver: Ascending Ramp Launch
  { p: 0.56, pos: [0, 10.8, -88.8], action: 'jump', groundY: 10.8, jumpArc: 1.2, camOffset: [8.0, 3.2, 4.2], lookOffset: [0, 1.3, -3.5], fov: 46, zone: 4 },

  // 05. PORTFOLIO — The Achievement Gallery (0.56 -> 0.72)
  { p: 0.60, pos: [0, 10.8, -94.0], action: 'run', groundY: 10.8, camOffset: [7.8, 2.8, 4.6], lookOffset: [-0.8, 1.4, -3.2], fov: 44, zone: 4 },
  { p: 0.65, pos: [0, 11.0, -100.0], action: 'run', groundY: 11.0, camOffset: [-7.8, 2.8, 4.6], lookOffset: [0.8, 1.4, -3.2], fov: 44, zone: 4 },
  { p: 0.72, pos: [0, 10.8, -107.8], action: 'sprint', groundY: 10.8, camOffset: [7.8, 3.2, 4.8], lookOffset: [0, 1.8, -3.0], fov: 46, zone: 5 },

  // 06. BUSINESS IMPACT — The Summit Ziggurat Climb (0.72 -> 0.84)
  { p: 0.75, pos: [4.2, 13.2, -111.5], action: 'sprint', groundY: 13.2, camOffset: [9.2, 3.6, 4.5], lookOffset: [-1.5, 1.8, -2.0], fov: 48, zone: 5 },
  { p: 0.785, pos: [4.8, 16.4, -117.5], action: 'climb', groundY: 16.4, camOffset: [8.6, 4.4, -4.5], lookOffset: [-2.0, 1.8, 0.5], fov: 49, zone: 5 },
  { p: 0.818, pos: [0.0, 19.8, -121.2], action: 'sprint', groundY: 19.8, camOffset: [5.5, 4.8, -8.5], lookOffset: [0, 1.6, 2.0], fov: 49, zone: 5 },
  { p: 0.84, pos: [-3.2, 21.6, -119.5], action: 'jump', groundY: 21.6, jumpArc: 1.1, camOffset: [-8.5, 3.4, 3.8], lookOffset: [0.5, 1.3, -2.5], fov: 44, zone: 6 },

  // 07. TESTIMONIALS — The Checkpoint (0.84 -> 0.92)
  { p: 0.88, pos: [-2.2, 21.6, -123.0], action: 'rest', groundY: 21.6, camOffset: [-7.2, 2.5, 4.2], lookOffset: [0.4, 1.1, -1.5], fov: 42, zone: 6 },
  { p: 0.92, pos: [0.0, 21.6, -126.2], action: 'run', groundY: 21.6, camOffset: [-6.8, 2.6, 4.4], lookOffset: [0, 1.4, -2.5], fov: 44, zone: 7 },

  // 08. CONTACT — The Final Destination (0.92 -> 1.00)
  { p: 0.96, pos: [0.0, 23.4, -130.5], action: 'climb', groundY: 23.4, camOffset: [5.4, 2.8, 4.8], lookOffset: [0, 1.5, -2.0], fov: 45, zone: 7 },
  { p: 1.00, pos: [0.0, 23.4, -133.2], action: 'overlook', groundY: 23.4, camOffset: [4.6, 2.5, -5.2], lookOffset: [0, 0.2, 16.0], fov: 48, zone: 7 },
];

// Precompute cumulative arc distances for 100% foot-locked stride synchronization
const WAYPOINT_ARCS: number[] = [0];
for (let i = 1; i < COURSE_WAYPOINTS.length; i++) {
  const prev = COURSE_WAYPOINTS[i - 1].pos;
  const curr = COURSE_WAYPOINTS[i].pos;
  const dx = curr[0] - prev[0];
  const dy = curr[1] - prev[1];
  const dz = curr[2] - prev[2];
  WAYPOINT_ARCS.push(WAYPOINT_ARCS[i - 1] + Math.hypot(dx, dy, dz));
}

export const TOTAL_COURSE_ARC = WAYPOINT_ARCS[WAYPOINT_ARCS.length - 1];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

const _p0 = new THREE.Vector3();
const _p1 = new THREE.Vector3();
const _c0 = new THREE.Vector3();
const _c1 = new THREE.Vector3();
const _l0 = new THREE.Vector3();
const _l1 = new THREE.Vector3();

export function sampleCourseAt(progress: number, out: CourseSample): CourseSample {
  const p = THREE.MathUtils.clamp(progress, 0, 1);

  let idx = 0;
  for (let i = 0; i < COURSE_WAYPOINTS.length - 1; i++) {
    if (p >= COURSE_WAYPOINTS[i].p && p <= COURSE_WAYPOINTS[i + 1].p) {
      idx = i;
      break;
    }
  }
  if (p >= 1) idx = COURSE_WAYPOINTS.length - 2;

  const w0 = COURSE_WAYPOINTS[idx];
  const w1 = COURSE_WAYPOINTS[idx + 1];
  const span = Math.max(0.0001, w1.p - w0.p);
  const rawT = THREE.MathUtils.clamp((p - w0.p) / span, 0, 1);
  const smoothT = smoothstep(0, 1, rawT);

  _p0.set(w0.pos[0], w0.pos[1], w0.pos[2]);
  _p1.set(w1.pos[0], w1.pos[1], w1.pos[2]);

  // Linear XZ + ground Y, plus parabolic arc if jump/vault
  out.position.lerpVectors(_p0, _p1, rawT);
  const baseGroundY = THREE.MathUtils.lerp(w0.groundY, w1.groundY, rawT);
  out.groundY = baseGroundY;

  if (w1.jumpArc && w1.jumpArc > 0) {
    const parabola = 4 * rawT * (1 - rawT);
    out.position.y += parabola * w1.jumpArc;
  }

  // Forward yaw direction toward travel vector
  const dx = _p1.x - _p0.x;
  const dz = _p1.z - _p0.z;
  const horizLen = Math.hypot(dx, dz);
  if (horizLen > 0.05) {
    out.yaw = Math.atan2(dx, dz);
  } else {
    out.yaw = Math.PI; // -Z facing
  }

  // Smooth roll (for wall runs)
  out.roll = THREE.MathUtils.lerp(w0.roll ?? 0, w1.roll ?? 0, smoothT);
  out.pitch = 0;

  // Action determination
  out.action = w1.action;
  if (p <= 0.012) out.action = 'overlook';
  if (p >= 0.978) out.action = 'overlook';

  // Camera position & lookAt smoothly interpolated in world coordinates relative to course
  _c0.set(w0.pos[0] + w0.camOffset[0], w0.pos[1] + w0.camOffset[1], w0.pos[2] + w0.camOffset[2]);
  _c1.set(w1.pos[0] + w1.camOffset[0], w1.pos[1] + w1.camOffset[1], w1.pos[2] + w1.camOffset[2]);
  out.cameraPosition.lerpVectors(_c0, _c1, smoothT);

  _l0.set(w0.pos[0] + w0.lookOffset[0], w0.pos[1] + w0.lookOffset[1], w0.pos[2] + w0.lookOffset[2]);
  _l1.set(w1.pos[0] + w1.lookOffset[0], w1.pos[1] + w1.lookOffset[1], w1.pos[2] + w1.lookOffset[2]);
  out.cameraLookAt.lerpVectors(_l0, _l1, smoothT);

  out.cameraFov = THREE.MathUtils.lerp(w0.fov, w1.fov, smoothT);
  out.activeZoneIndex = rawT < 0.5 ? w0.zone : w1.zone;
  out.arcDistance = THREE.MathUtils.lerp(WAYPOINT_ARCS[idx], WAYPOINT_ARCS[idx + 1], rawT);

  return out;
}
