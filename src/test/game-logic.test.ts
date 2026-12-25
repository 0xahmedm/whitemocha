import { describe, expect, it } from "vitest";
import { projects } from "@/data/portfolio";
import { parseBoard, slide, solve, type Dir } from "@/game/tilt";
import { achievementIds, achievements, revealAchievement } from "@/game/jokes";
import { COLLIDERS, movePlayer, PEDESTALS, PLAYER, SPAWN, type Collider } from "@/game/world";

const floor: Collider = { min: [-50, -1, -50], max: [50, 0, 50] };
const run = (
  p: { x: number; y: number; z: number },
  v: { x: number; y: number; z: number },
  extra: Collider[],
  n = 60,
) => {
  let grounded = false;
  for (let i = 0; i < n; i++) {
    v.y -= 20 / 60;
    grounded = movePlayer(p, v, 1 / 60, [floor, ...extra]);
  }
  return grounded;
};

describe("tilt solver", () => {
  it("slides blocks until a wall or another block stops them", () => {
    const b = parseBoard(["RB...", ".....", ".....", ".....", "....G"]);
    expect(slide(b, b.start, "right")).toEqual([3, 4]);
    expect(slide(b, b.start, "down")).toEqual([20, 21]);
  });

  it("finds a path that really ends on the goal", () => {
    const b = parseBoard(["R....", "...#.", ".#..#", "BG.B.", "#...#"]);
    const steps = solve(b)!;
    expect(steps).toHaveLength(10);
    let blocks = b.start;
    for (const s of steps.slice(1)) blocks = slide(b, blocks, s.dir as Dir);
    expect(blocks[0]).toBe(b.goal);
  });

  it("returns null when there is no solution", () => {
    expect(solve(parseBoard(["R#G", "##.", "..."]))).toBeNull();
  });
});

describe("player collision", () => {
  it("lands on the floor", () => {
    const p = { x: 0, y: 3, z: 0 };
    expect(run(p, { x: 0, y: 0, z: 0 }, [])).toBe(true);
    expect(p.y).toBe(0);
  });

  it("is stopped by a wall", () => {
    const p = { x: 0, y: 0, z: 0 };
    const wall: Collider = { min: [2, 0, -5], max: [3, 3, 5] };
    const v = { x: 0, y: 0, z: 0 };
    for (let i = 0; i < 60; i++) {
      v.x = 7;
      run(p, v, [wall], 1);
    }
    expect(p.x).toBeCloseTo(2 - PLAYER.radius);
  });

  it("steps up onto a pedestal without jumping", () => {
    const p = { x: 0, y: 0, z: 0 };
    const v = { x: 0, y: 0, z: 0 };
    for (let i = 0; i < 40; i++) {
      v.x = 7;
      run(p, v, [{ min: [2, 0, -5], max: [9, 0.4, 5] }], 1);
    }
    expect(p.x).toBeGreaterThan(3);
    expect(p.y).toBeCloseTo(0.4);
  });
});

describe("achievements", () => {
  it("gives nothing away until an achievement is unlocked", () => {
    for (const id of achievementIds) {
      const hidden = JSON.stringify(revealAchievement(id, []));
      expect(hidden).not.toContain(achievements[id].name);
      expect(hidden).not.toContain(achievements[id].desc);
      expect(revealAchievement(id, [id])).toEqual({ on: true, ...achievements[id] });
    }
  });
});

describe("level", () => {
  it("gives every project exactly one exhibit", () => {
    expect(PEDESTALS.map((p) => p.id).sort()).toEqual(projects.map((p) => p.id).sort());
  });

  it("does not spawn the player inside a block", () => {
    const [x, , z] = SPAWN;
    const inside = COLLIDERS.slice(1).filter(
      (c) => x > c.min[0] - 0.5 && x < c.max[0] + 0.5 && z > c.min[2] - 0.5 && z < c.max[2] + 0.5,
    );
    expect(inside).toEqual([]);
  });
});
