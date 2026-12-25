import * as THREE from "three";
import { sectionIds, sections, type ProjectId } from "@/data/portfolio";

export type Vec3 = [number, number, number];
export type Tone = "white" | "orange" | "dark" | "teal";
export type Block = { pos: Vec3; size: Vec3; tone: Tone; label?: string };
export type Collider = { min: Vec3; max: Vec3 };

export const HALF = 27; // the island is 54 x 54 metres
export const SPAWN: Vec3 = [0, 0, 20];
export const GRAVITY = 20;
export const PLAYER = { radius: 0.4, height: 1.8, eye: 1.65, step: 0.45, jump: 7.6 };

/** `pos` is the centre of the block's base, so y = 0 sits on the floor. */
export const BLOCKS: Block[] = [
  // The big sign at the back. Its top is a platform.
  { pos: [0, 0, -24.5], size: [27, 9, 2.6], tone: "dark" },
  // Perimeter: low enough to jump over, which is a mistake
  { pos: [-HALF + 0.3, 0, 0], size: [0.6, 1.1, HALF * 2], tone: "white" },
  { pos: [HALF - 0.3, 0, 0], size: [0.6, 1.1, HALF * 2], tone: "white" },
  { pos: [0, 0, HALF - 0.3], size: [HALF * 2 - 1.2, 1.1, 0.6], tone: "white" },
  { pos: [-20.1, 0, -HALF + 0.3], size: [12.6, 1.1, 0.6], tone: "white" },
  { pos: [20.1, 0, -HALF + 0.3], size: [12.6, 1.1, 0.6], tone: "white" },
  // Things to climb
  { pos: [-13, 0, 16], size: [2.6, 1.3, 2.6], tone: "orange", label: "TODO: ART" },
  { pos: [-15.6, 0, 16], size: [2.6, 2.6, 2.6], tone: "orange", label: "CUBE (17)" },
  { pos: [-15.6, 0, 18.6], size: [2.6, 3.9, 2.6], tone: "teal", label: "FINAL_v2_REAL" },
  { pos: [13.5, 0, 16], size: [2.8, 1.3, 2.8], tone: "teal", label: "TEMP (2 YRS)" },
  { pos: [16.3, 0, 17.4], size: [2.8, 2.6, 2.8], tone: "orange", label: "DO NOT SHIP" },
  { pos: [-8.5, 0, -7], size: [2.4, 1.3, 2.4], tone: "orange", label: "COVER?" },
  { pos: [8.5, 0, -7], size: [2.4, 1.3, 2.4], tone: "orange", label: "COVER!" },
];

export type Pedestal = { id: ProjectId; pos: Vec3; yaw: number };
const E = Math.PI / 2;
export const PEDESTALS: Pedestal[] = [
  { id: "taxi", pos: [-20.5, 0, 8.5], yaw: E },
  { id: "salvage", pos: [-20.5, 0, -1.5], yaw: E },
  { id: "haven", pos: [-20.5, 0, -11.5], yaw: E },
  { id: "tilt", pos: [-8, 0, -18], yaw: 0 },
  { id: "duck", pos: [8, 0, -18], yaw: 0 },
  { id: "range", pos: [20.5, 0, -11.5], yaw: -E },
  { id: "eyedentify", pos: [20.5, 0, -1.5], yaw: -E },
  { id: "escctrl", pos: [20.5, 0, 8.5], yaw: -E },
];
export const PEDESTAL = { size: 5.4, height: 0.4 };
export const NPC: Vec3 = [-4.8, 0, 12.5];
/** The "Ship It" target, next to Skills and Contact. */
export const SHIP_IT: Vec3 = [13.8, 0, 7.7];
export const JUMP_PADS: { pos: Vec3; boost: number }[] = [
  { pos: [0, 0, -19.5], boost: 21 },
  { pos: [13.5, 1.3, 16], boost: 13 },
];
export const GOLDEN_DUCK: Vec3 = [9, 9, -24.5];

const box = ([x, y, z]: Vec3, [w, h, d]: Vec3): Collider => ({
  min: [x - w / 2, y, z - d / 2],
  max: [x + w / 2, y + h, z + d / 2],
});

export const COLLIDERS: Collider[] = [
  { min: [-HALF, -3, -HALF], max: [HALF, 0, HALF] },
  ...BLOCKS.map((b) => box(b.pos, b.size)),
  ...PEDESTALS.map((p) => box(p.pos, [PEDESTAL.size, PEDESTAL.height, PEDESTAL.size])),
  ...[...sectionIds.map((id) => sections[id].position), SHIP_IT].map((p) =>
    box(p, [1.2, 3.4, 1.2]),
  ),
  box(NPC, [0.9, 1.9, 0.9]),
  // An invisible wall behind the big sign, so the jump pad drops you on top of it. Tradition.
  box([0, 9, -26.1], [27, 6, 0.6]),
];

type P3 = { x: number; y: number; z: number };

function overlaps(p: P3, c: Collider) {
  const r = PLAYER.radius;
  return (
    p.x + r > c.min[0] &&
    p.x - r < c.max[0] &&
    p.z + r > c.min[2] &&
    p.z - r < c.max[2] &&
    p.y + PLAYER.height > c.min[1] &&
    p.y < c.max[1]
  );
}

/** Moves the player (p = feet) one axis at a time against box colliders. Returns true when grounded. */
export function movePlayer(p: P3, v: P3, dt: number, colliders: Collider[] = COLLIDERS): boolean {
  const r = PLAYER.radius;
  for (const axis of ["x", "z"] as const) {
    const i = axis === "x" ? 0 : 2;
    const move = v[axis] * dt;
    if (!move) continue;
    p[axis] += move;
    for (const c of colliders) {
      if (!overlaps(p, c)) continue;
      const rise = c.max[1] - p.y;
      if (rise <= PLAYER.step && v.y <= 0.01) {
        const lifted = { x: p.x, y: c.max[1], z: p.z };
        if (!colliders.some((o) => overlaps(lifted, o))) {
          p.y = c.max[1];
          continue;
        }
      }
      p[axis] = move > 0 ? c.min[i]! - r : c.max[i]! + r;
      v[axis] = 0;
    }
  }
  let grounded = false;
  p.y += v.y * dt;
  for (const c of colliders) {
    if (!overlaps(p, c)) continue;
    if (v.y <= 0) {
      p.y = c.max[1];
      grounded = true;
    } else {
      p.y = c.min[1] - PLAYER.height;
    }
    v.y = 0;
  }
  return grounded;
}

/** Live player body, shared so ducks and the boss can see (and shove) the player. */
export const player = {
  pos: new THREE.Vector3(...SPAWN),
  vel: new THREE.Vector3(),
};

/** Things that can be shot register a handler on `userData.hit` of any ancestor object. */
export type HitHandler = (hit: THREE.Intersection, dir: THREE.Vector3) => void;
export const noRaycast = () => null;
