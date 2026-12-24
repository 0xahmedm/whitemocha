import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { playQuack, playThud, playVictory } from "./audio";
import { openPanel } from "./controls";
import { DuckModel, HATS } from "./DuckModel";
import { fx } from "./fx";
import { duckLines, duckLogs, pick } from "./jokes";
import { BOSS_HP, DUCKS_TO_BOSS, game, useGame } from "./store";
import { COLLIDERS, GRAVITY, HALF, player, type HitHandler } from "./world";

const COUNT = 9;
const DUCK_R = 0.6;

type Duck = {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  yaw: number;
  spin: number;
  scale: number;
  timer: number;
  state: "walk" | "launched" | "gone";
};

/** Obstacles a duck has to walk around: everything except the floor itself. */
const OBSTACLES = COLLIDERS.slice(1);

function blocked(x: number, z: number) {
  return OBSTACLES.some(
    (c) =>
      x + DUCK_R > c.min[0] &&
      x - DUCK_R < c.max[0] &&
      z + DUCK_R > c.min[2] &&
      z - DUCK_R < c.max[2],
  );
}

function place(d: Duck) {
  for (let i = 0; i < 40; i++) {
    const x = (Math.random() - 0.5) * 30;
    const z = -14 + Math.random() * 30;
    if (blocked(x, z) || Math.hypot(x - player.pos.x, z - player.pos.z) < 4) continue;
    d.pos.set(x, 0, z);
    break;
  }
  d.vel.set(0, 0, 0);
  d.yaw = Math.random() * Math.PI * 2;
  d.spin = 0;
  d.scale = 0.001;
  d.timer = 1 + Math.random() * 3;
  d.state = "walk";
}

export function Ducks() {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const ducks = useMemo(
    () =>
      Array.from({ length: COUNT }, () => {
        const d: Duck = {
          pos: new THREE.Vector3(),
          vel: new THREE.Vector3(),
          yaw: 0,
          spin: 0,
          scale: 1,
          timer: 0,
          state: "walk",
        };
        place(d);
        return d;
      }),
    [],
  );

  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05);
    const t = clock.elapsedTime;
    ducks.forEach((d, i) => {
      const g = refs.current[i];
      if (!g) return;
      d.timer -= dt;
      if (d.state === "walk") {
        d.scale = Math.min(1, d.scale + dt * 3);
        const speed = 1.3;
        const nx = d.pos.x + Math.sin(d.yaw) * speed * dt;
        const nz = d.pos.z + Math.cos(d.yaw) * speed * dt;
        if (blocked(nx, nz) || Math.abs(nx) > 17 || nz < -15 || nz > 18) {
          d.yaw += dt * 5;
        } else {
          d.pos.x = nx;
          d.pos.z = nz;
        }
        if (d.timer < 0) {
          d.timer = 1.5 + Math.random() * 3;
          d.yaw += (Math.random() - 0.5) * 2.4;
        }
        d.pos.y = Math.abs(Math.sin(t * 6 + i)) * 0.14;
        g.rotation.set(0, d.yaw, Math.sin(t * 6 + i) * 0.12);
      } else if (d.state === "launched") {
        d.vel.y -= GRAVITY * dt;
        d.pos.addScaledVector(d.vel, dt);
        d.spin += dt * 14;
        g.rotation.set(d.spin, d.yaw, d.spin * 0.6);
        const overIsland = Math.abs(d.pos.x) < HALF && Math.abs(d.pos.z) < HALF;
        if ((d.pos.y < 0.2 && d.vel.y < 0 && overIsland) || d.pos.y < -20) {
          if (overIsland)
            fx.burst(d.pos.clone().setY(0.5), ["#ffcf24", "#fff1a8", "#f2701d"], 22, 5);
          d.state = "gone";
          d.timer = 2.5 + Math.random() * 2;
        }
      } else if (d.timer < 0) {
        place(d);
      }
      g.visible = d.state !== "gone";
      g.position.copy(d.pos);
      g.scale.setScalar(d.scale);
    });
  });

  const hit =
    (i: number): HitHandler =>
    (h, dir) => {
      const d = ducks[i]!;
      if (d.state === "gone") return;
      const airborne = d.state === "launched";
      playQuack(airborne ? 1.7 : 0.95 + Math.random() * 0.4);
      fx.burst(h.point, ["#ffcf24", "#fff1a8"], 10, 4);
      d.state = "launched";
      d.vel.set(dir.x * 7, 9 + Math.random() * 2, dir.z * 7);
      if (airborne) {
        fx.text(d.pos.clone().setY(d.pos.y + 1.6), "JUGGLED!", 1.3);
        return;
      }
      fx.text(d.pos.clone().setY(d.pos.y + 1.9), pick(duckLines), 1.1);
      const s = game.get();
      const count = s.ducks + 1;
      game.set({ ducks: count });
      if (count % 2 === 1) game.log(...pick(duckLogs));
      game.unlock("duck");
      if (count >= DUCKS_TO_BOSS && s.boss === "none") {
        game.log("error", "THE DEADLINE moved up. It is today. It is here.");
        game.set({ boss: "alive", bossHp: BOSS_HP });
      }
    };

  return ducks.map((_, i) => (
    <group
      key={i}
      ref={(g) => {
        refs.current[i] = g;
      }}
      userData={{ hit: hit(i) }}
    >
      <DuckModel hat={HATS[i % HATS.length]!} />
    </group>
  ));
}

/** THE DEADLINE. Hops at you, shoves you around, and grows halfway through. */
function DeadlineFight() {
  const root = useRef<THREE.Group>(null);
  const b = useMemo(
    () => ({
      pos: new THREE.Vector3(0, 32, -9),
      vel: new THREE.Vector3(),
      ground: false,
      timer: 1.4,
      squash: 0,
      size: 3.4,
      target: 3.4,
      yaw: 0,
      crept: false,
      dying: 0,
    }),
    [],
  );

  useFrame((_, raw) => {
    const g = root.current;
    if (!g) return;
    const dt = Math.min(raw, 0.05);
    const { phase, open, bossHp } = game.get();
    if (phase !== "playing" || open) return;

    b.squash = Math.max(0, b.squash - dt * 4);
    b.size += (b.target - b.size) * (1 - Math.exp(-5 * dt));

    if (bossHp <= 0) {
      b.dying += dt;
      g.position.y += dt * (2 + b.dying * 14);
      g.rotation.y += dt * (4 + b.dying * 20);
      if (b.dying > 1.7) {
        fx.burst(
          g.position.clone().setY(9),
          ["#e5533d", "#ffcf24", "#1f9d6b", "#2f7fd6", "#e23b8e", "#ffffff"],
          320,
          13,
          0.24,
        );
        fx.shake(0.7);
        playVictory();
        game.log("log", "Build succeeded. 0 errors, 214 warnings. Ship it.");
        game.unlock("shipped");
        game.set({ boss: "dead" });
        setTimeout(() => {
          const s = game.get();
          if (s.phase === "playing" && !s.open) openPanel({ open: "victory" });
        }, 1900);
      }
      return;
    }

    b.vel.y -= GRAVITY * 1.1 * dt;
    b.pos.addScaledVector(b.vel, dt);
    const dx = player.pos.x - b.pos.x;
    const dz = player.pos.z - b.pos.z;
    const dist = Math.hypot(dx, dz) || 1;
    const turn = Math.atan2(dx, dz) - b.yaw;
    b.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-4 * dt));

    if (b.pos.y <= 0) {
      if (!b.ground) {
        b.ground = true;
        b.squash = 1;
        b.timer = 0.75;
        playThud();
        fx.shake(THREE.MathUtils.clamp(1 - dist / 24, 0.1, 0.8));
        fx.burst(b.pos.clone().setY(0.3), ["#e9e6df", "#c3beb3"], 26, 7, 0.2);
        if (dist < 7.5) {
          const push = (1 - dist / 9) * 24;
          player.vel.x += (dx / dist) * push;
          player.vel.z += (dz / dist) * push;
          player.vel.y = Math.max(player.vel.y, 7);
        }
      }
      b.pos.y = 0;
      b.vel.set(0, 0, 0);
      b.timer -= dt;
      if (b.timer < 0) {
        const reach = Math.min(6.5, Math.max(0, dist - 2.5));
        b.vel.set((dx / dist) * reach, 10.5, (dz / dist) * reach);
        b.ground = false;
      }
    }
    b.pos.x = THREE.MathUtils.clamp(b.pos.x, -14, 14);
    b.pos.z = THREE.MathUtils.clamp(b.pos.z, -13, 18);

    g.position.copy(b.pos);
    g.rotation.set(0, b.yaw, 0);
    const s = b.squash;
    g.scale.set(b.size * (1 + s * 0.22), b.size * (1 - s * 0.28), b.size * (1 + s * 0.22));
  });

  const hit: HitHandler = (h) => {
    const s = game.get();
    if (s.bossHp <= 0) return;
    const hp = s.bossHp - 1;
    game.set({ bossHp: hp });
    b.squash = Math.max(b.squash, 0.45);
    playQuack(0.42 + (hp / BOSS_HP) * 0.25);
    fx.burst(h.point, ["#ffb020", "#fff1a8"], 10, 5);
    const above = () => b.pos.clone().setY(b.pos.y + b.size * 1.75);
    if (hp <= BOSS_HP / 2 && !b.crept) {
      b.crept = true;
      b.target = 4.6;
      fx.text(above(), "SCOPE CREEP!", 3, 2.4);
      game.log("warn", "Scope creep: THE DEADLINE is now 35% larger.");
    } else if (hp === 0) {
      fx.text(above(), "fine. ship it.", 2.6, 2.4);
    } else if (hp % 5 === 0) {
      fx.text(
        above(),
        pick([
          "one more feature?",
          "can you make it pop?",
          "is it multiplayer yet?",
          "quick call?",
        ]),
        2.2,
      );
    }
  };

  return (
    <group ref={root} position={[0, 32, -9]} userData={{ hit }}>
      <DuckModel hat="tie" color="#ff9d1c" angry />
    </group>
  );
}

export function Boss() {
  const alive = useGame((s) => s.boss === "alive");
  return alive ? <DeadlineFight /> : null;
}
