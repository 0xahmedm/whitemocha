import { useMemo, useRef, type ReactNode } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import * as THREE from "three";
import { projectById, type ProjectId } from "@/data/portfolio";
import { DuckModel } from "./DuckModel";
import { fx } from "./fx";
import { devLines, pick } from "./jokes";
import { playHit } from "./audio";
import { openPanel } from "./controls";
import { Sign } from "./Sign";
import { game, useGame } from "./store";
import { protoBox, protoTexture, signTexture } from "./textures";
import { parseBoard, solve, type Dir } from "./tilt";
import { PEDESTAL, PEDESTALS, player, type HitHandler, type Pedestal, type Vec3 } from "./world";

type BoxProps = {
  at?: Vec3;
  size: Vec3;
  color: string;
  glow?: boolean;
  rough?: number;
  metal?: number;
} & Omit<ThreeElements["mesh"], "scale" | "position">;

function Box({ at, size, color, glow, rough = 0.6, metal = 0, ...rest }: BoxProps) {
  return (
    <mesh castShadow receiveShadow {...rest} position={at ?? [0, 0, 0]}>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        roughness={rough}
        metalness={metal}
        emissive={glow ? color : "#000000"}
        emissiveIntensity={glow ? 1.4 : 0}
      />
    </mesh>
  );
}

/* Cyber Salvage: a vault door, guarded by a scrap robot on patrol */
function Salvage() {
  const bot = useRef<THREE.Group>(null);
  const wheel = useRef<THREE.Group>(null);
  const eye = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (bot.current) {
      bot.current.position.x = Math.sin(t * 0.7) * 1.25;
      bot.current.rotation.y = Math.cos(t * 0.7) > 0 ? 0.6 : -0.6;
      bot.current.position.y = Math.abs(Math.sin(t * 6)) * 0.05;
    }
    if (eye.current) eye.current.position.x = Math.sin(t * 2.3) * 0.12;
    if (wheel.current) wheel.current.rotation.z = Math.sin(t * 0.5) * 3;
  });
  return (
    <group>
      <Box at={[0, 1.5, -1]} size={[3.4, 3, 1]} color="#4b5563" metal={0.4} rough={0.45} />
      <mesh position={[0, 1.5, -0.42]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[1.1, 1.1, 0.25, 40]} />
        <meshStandardMaterial color="#aab4c0" metalness={0.6} roughness={0.3} />
      </mesh>
      <group ref={wheel} position={[0, 1.5, -0.22]}>
        <mesh>
          <torusGeometry args={[0.45, 0.06, 10, 32]} />
          <meshStandardMaterial color="#e3b341" metalness={0.7} roughness={0.3} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <Box
            key={i}
            size={[0.9, 0.08, 0.08]}
            color="#e3b341"
            metal={0.7}
            rough={0.3}
            rotation-z={(i * Math.PI) / 3}
          />
        ))}
      </group>
      {[-1.45, 1.45].map((x) => (
        <Box key={x} at={[x, 2.75, -0.47]} size={[0.2, 0.2, 0.08]} color="#35e0c2" glow />
      ))}
      <group ref={bot} position-z={1.1}>
        <Box at={[0, 0.2, 0]} size={[0.8, 0.35, 0.7]} color="#2b2f36" />
        <Box at={[0, 0.8, 0]} size={[0.7, 0.8, 0.55]} color="#d8703a" />
        <Box at={[0, 1.45, 0]} size={[0.6, 0.4, 0.5]} color="#c9ced6" metal={0.4} />
        <group ref={eye}>
          <Box at={[0, 1.46, 0.26]} size={[0.18, 0.12, 0.04]} color="#ff3b30" glow />
        </group>
        <Box at={[0.5, 0.95, 0.3]} size={[0.18, 0.18, 0.8]} color="#2b2f36" />
        <Box at={[-0.48, 0.85, 0]} size={[0.16, 0.6, 0.2]} color="#c9ced6" />
      </group>
    </group>
  );
}

/* Night Shift Taxi: a cab that will not stop circling the wrong building */
function Taxi() {
  const cab = useRef<THREE.Group>(null);
  const windows = useMemo(
    () =>
      [-1, 0, 1].flatMap((x) =>
        [0, 1, 2, 3].map((y) => ({ x: x * 0.32, y: 0.55 + y * 0.6, lit: (x + y * 2) % 3 !== 0 })),
      ),
    [],
  );
  useFrame(({ clock }) => {
    if (!cab.current) return;
    const a = -clock.elapsedTime * 0.9;
    cab.current.position.set(Math.cos(a) * 1.75, 0, Math.sin(a) * 1.75);
    cab.current.rotation.y = -a;
  });
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={0.02} receiveShadow>
        <ringGeometry args={[1.2, 2.3, 48]} />
        <meshStandardMaterial color="#2d3139" roughness={0.9} />
      </mesh>
      <Box at={[0, 1.4, 0]} size={[1.25, 2.8, 1.25]} color="#38325c" />
      {[0, 1, 2, 3].map((side) => (
        <group key={side} rotation-y={(side * Math.PI) / 2}>
          {windows.map((w, i) => (
            <Box
              key={i}
              at={[w.x, w.y, 0.63]}
              size={[0.2, 0.3, 0.02]}
              color={w.lit ? "#ffd873" : "#211d3a"}
              glow={w.lit}
              castShadow={false}
            />
          ))}
        </group>
      ))}
      <group ref={cab}>
        <Box at={[0, 0.34, 0]} size={[0.62, 0.3, 1.3]} color="#ffc21a" rough={0.35} />
        <Box at={[0, 0.62, 0.05]} size={[0.54, 0.3, 0.7]} color="#20242b" rough={0.2} />
        <Box at={[0, 0.79, 0.05]} size={[0.56, 0.05, 0.6]} color="#ffc21a" />
        <Box at={[0, 0.88, 0.05]} size={[0.26, 0.13, 0.12]} color="#fff6d6" glow />
        {[-0.2, 0.2].map((x) => (
          <Box key={x} at={[x, 0.36, 0.66]} size={[0.13, 0.09, 0.02]} color="#fff2b8" glow />
        ))}
        {[-0.3, 0.3].flatMap((x) =>
          [-0.4, 0.4].map((z) => (
            <mesh key={`${x}${z}`} position={[x, 0.17, z]} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.16, 0.16, 0.1, 16]} />
              <meshStandardMaterial color="#15171b" />
            </mesh>
          )),
        )}
      </group>
    </group>
  );
}

/* ESCCTRL: two keycaps being pressed by nobody */
function Keycaps() {
  const a = useRef<THREE.Group>(null);
  const b = useRef<THREE.Group>(null);
  const [esc, ctrl] = useMemo(
    () => [
      signTexture([{ text: "ESC", size: 96, color: "#ffffff" }], 256, 256),
      signTexture([{ text: "CTRL", size: 84, color: "#2a2e36" }], 256, 256),
    ],
    [],
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 1.4;
    const press = (x: number) => -0.45 * Math.max(0, Math.sin(x)) ** 6;
    if (a.current) a.current.position.y = press(t);
    if (b.current) b.current.position.y = press(t - 1.1);
  });
  const cap = (ref: typeof a, x: number, color: string, map: THREE.Texture) => (
    <group position={[x, 0, 0]} rotation={[0.35, 0, 0]}>
      <Box at={[0, 0.35, 0]} size={[1.5, 0.5, 1.5]} color="#1d2026" />
      <group ref={ref}>
        <mesh position-y={1.1} rotation-y={Math.PI / 4} castShadow>
          <cylinderGeometry args={[0.98, 1.3, 1, 4]} />
          <meshStandardMaterial color={color} roughness={0.5} flatShading />
        </mesh>
        <mesh position-y={1.612} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[1.25, 1.25]} />
          <meshStandardMaterial map={map} transparent roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
  return (
    <group position={[0, 0.4, 0]}>
      {cap(a, -1.15, "#e5533d", esc!)}
      {cap(b, 1.15, "#e9e6df", ctrl!)}
    </group>
  );
}

/* Range Protocol: a headset, and a magazine that finds the gun by proximity */
function RangeVR() {
  const mag = useRef<THREE.Group>(null);
  const targets = useRef<THREE.Group>(null);
  const headset = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const k = THREE.MathUtils.smoothstep((t * 0.45) % 1, 0.25, 0.6);
    if (mag.current) mag.current.position.set(-0.13, 0.35 + k * 0.62, 1.1 - k * 0.55);
    if (headset.current) headset.current.position.y = 2.35 + Math.sin(t * 1.3) * 0.1;
    targets.current?.children.forEach((c, i) => {
      c.scale.setScalar(THREE.MathUtils.clamp(Math.sin(t * 1.6 + i * 2.1) * 3, 0.001, 1));
    });
  });
  return (
    <group>
      <group ref={headset} position={[0, 2.35, 0]}>
        <Box size={[1.7, 0.9, 0.7]} color="#eceef1" rough={0.35} />
        <Box at={[0, 0, 0.36]} size={[1.5, 0.7, 0.06]} color="#1b1e24" rough={0.15} />
        {[-0.45, 0.45].map((x) => (
          <Box key={x} at={[x, 0.05, 0.4]} size={[0.16, 0.16, 0.03]} color="#46b4ff" glow />
        ))}
        <mesh position-z={-0.55} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.78, 0.09, 10, 32]} />
          <meshStandardMaterial color="#2b2f36" />
        </mesh>
      </group>
      <group position={[0, 1.15, 0.5]} rotation-y={Math.PI / 2}>
        <Box size={[0.24, 0.24, 1.3]} color="#2b2f36" metal={0.5} rough={0.35} />
        <Box at={[0, -0.3, -0.42]} size={[0.2, 0.5, 0.26]} color="#3f4650" rotation-x={-0.2} />
      </group>
      <group ref={mag}>
        <Box size={[0.22, 0.5, 0.16]} color="#46b4ff" glow />
      </group>
      <group ref={targets}>
        {(
          [
            [-1.8, 1.3, -1],
            [1.8, 1.7, -1.1],
            [1.5, 0.7, 0.9],
          ] as Vec3[]
        ).map((p) => (
          <group key={p.join()} position={p}>
            {[0.42, 0.28, 0.13].map((r, i) => (
              <mesh key={r} position-z={i * 0.02} rotation-x={Math.PI / 2}>
                <cylinderGeometry args={[r, r, 0.05, 28]} />
                <meshStandardMaterial color={i === 1 ? "#ffffff" : "#e5533d"} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}

/* Haven Strike: a bomb site made of crates, plus the obligatory peeker */
function Haven() {
  const enemy = useRef<THREE.Group>(null);
  const spike = useRef<THREE.Group>(null);
  const site = useMemo(
    () => signTexture([{ text: "C", size: 200, color: "#ffffff" }], 256, 256, "#c46a43"),
    [],
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (enemy.current)
      enemy.current.position.x =
        0.3 + THREE.MathUtils.clamp(Math.sin(t * 1.5) * 2.4, -0.1, 1) * 1.15;
    if (spike.current) spike.current.rotation.y = t * 2;
  });
  return (
    <group>
      <Box at={[-0.9, 1.4, -1.2]} size={[2.6, 2.8, 0.5]} color="#d9b98a" />
      <mesh position={[-0.9, 1.7, -0.94]}>
        <planeGeometry args={[1.3, 1.3]} />
        <meshStandardMaterial map={site} />
      </mesh>
      <Box at={[-0.1, 0.65, 0.1]} size={[1.3, 1.3, 1.3]} color="#4f7d73" />
      <Box at={[-0.1, 1.33, 0.1]} size={[1.36, 0.08, 1.36]} color="#3a5f57" />
      <Box at={[-1.5, 0.45, 0.3]} size={[0.9, 0.9, 0.9]} color="#8b5e3c" />
      <group ref={enemy} position-z={-0.75}>
        <mesh position-y={0.85} castShadow>
          <capsuleGeometry args={[0.3, 0.9, 6, 16]} />
          <meshStandardMaterial color="#b3322a" />
        </mesh>
        <Box at={[0, 1.35, 0.24]} size={[0.42, 0.13, 0.14]} color="#111318" rough={0.1} />
        <Box at={[0.12, 0.95, 0.45]} size={[0.1, 0.12, 0.7]} color="#2b2f36" />
      </group>
      <group ref={spike} position={[1.4, 0, 1.3]}>
        <mesh position-y={0.45} castShadow>
          <coneGeometry args={[0.26, 0.9, 5]} />
          <meshStandardMaterial color="#2b2f36" flatShading />
        </mesh>
        <Box at={[0, 0.7, 0]} size={[0.2, 0.09, 0.2]} color="#3be8d0" glow />
      </group>
    </group>
  );
}

/* Tilt: the board really is being solved by breadth-first search (see tilt.ts) */
const TILT = parseBoard(["R....", "...#.", ".#..#", "BG.B.", "#...#"]);
const LEAN: Record<Dir, [x: number, z: number]> = {
  up: [-0.28, 0],
  down: [0.28, 0],
  left: [0, 0.28],
  right: [0, -0.28],
};

function Tilt() {
  const steps = useMemo(() => solve(TILT) ?? [], []);
  const board = useRef<THREE.Group>(null);
  const pieces = useRef<(THREE.Mesh | null)[]>([]);
  const pos = (i: number) => (i - 2) * 0.62;
  useFrame(({ clock }, dt) => {
    if (!steps.length) return;
    const step =
      steps[
        Math.min(Math.floor((clock.elapsedTime / 0.95) % (steps.length + 2)), steps.length - 1)
      ]!;
    const k = 1 - Math.exp(-9 * Math.min(dt, 0.05));
    const [lx, lz] = step.dir ? LEAN[step.dir] : [0, 0];
    if (board.current) {
      board.current.rotation.x += (0.55 + lx - board.current.rotation.x) * k;
      board.current.rotation.z += (lz - board.current.rotation.z) * k;
    }
    step.blocks.forEach(([x, y], i) => {
      const m = pieces.current[i];
      if (!m) return;
      m.position.x += (pos(x) - m.position.x) * k;
      m.position.z += (pos(y) - m.position.z) * k;
    });
  });
  return (
    <group>
      <mesh position-y={0.7} castShadow>
        <cylinderGeometry args={[0.18, 0.7, 1.4, 24]} />
        <meshStandardMaterial color="#3b4048" />
      </mesh>
      <group ref={board} position-y={1.65} rotation-x={0.55}>
        <Box size={[3.5, 0.2, 3.5]} color="#efe7d6" />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Box at={[s * 1.68, 0.22, 0]} size={[0.14, 0.3, 3.5]} color="#7a5230" />
            <Box at={[0, 0.22, s * 1.68]} size={[3.5, 0.3, 0.14]} color="#7a5230" />
          </group>
        ))}
        {[...TILT.walls].map((i) => (
          <Box
            key={i}
            at={[pos(i % 5), 0.3, pos(Math.floor(i / 5))]}
            size={[0.6, 0.4, 0.6]}
            color="#7a5230"
          />
        ))}
        <mesh
          position={[pos(TILT.goal % 5), 0.112, pos(Math.floor(TILT.goal / 5))]}
          rotation-x={-Math.PI / 2}
        >
          <ringGeometry args={[0.14, 0.26, 32]} />
          <meshBasicMaterial color="#e5533d" />
        </mesh>
        {TILT.start.map((c, i) => (
          <mesh
            key={i}
            ref={(m) => {
              pieces.current[i] = m;
            }}
            position={[pos(c % 5), 0.32, pos(Math.floor(c / 5))]}
            castShadow
          >
            <boxGeometry args={[0.52, 0.42, 0.52]} />
            <meshStandardMaterial color={i === 0 ? "#e5533d" : "#2f7fd6"} roughness={0.35} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* EyeDentify: it follows you. Everywhere. */
function Eye() {
  const ball = useRef<THREE.Group>(null);
  const scan = useRef<THREE.Mesh>(null);
  const look = useMemo(() => new THREE.Vector3(), []);
  const goal = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock, camera }, dt) => {
    const b = ball.current;
    if (!b) return;
    b.getWorldPosition(look);
    goal.position.copy(look);
    goal.lookAt(camera.position);
    // convert the world-space look direction into the pedestal's local space
    const parent = b.parent!.getWorldQuaternion(new THREE.Quaternion()).invert();
    b.quaternion.slerp(parent.multiply(goal.quaternion), 1 - Math.exp(-6 * Math.min(dt, 0.05)));
    if (scan.current) scan.current.position.y = 1.9 + Math.sin(clock.elapsedTime * 1.5) * 1.3;
  });
  return (
    <group>
      <mesh position-y={0.3} castShadow>
        <cylinderGeometry args={[0.6, 0.9, 0.6, 32]} />
        <meshStandardMaterial color="#3b4048" />
      </mesh>
      <group ref={ball} position-y={1.9}>
        <mesh castShadow>
          <sphereGeometry args={[1.3, 48, 32]} />
          <meshStandardMaterial color="#fbf6f0" roughness={0.15} />
        </mesh>
        {(
          [
            [0.62, 1.16, "#1d6f8f"],
            [0.5, 1.21, "#37a7c9"],
            [0.27, 1.275, "#0c0f13"],
          ] as const
        ).map(([r, z, color]) => (
          <mesh key={color} position-z={z} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[r, r, 0.05, 48]} />
            <meshStandardMaterial color={color} roughness={0.1} />
          </mesh>
        ))}
        <mesh position={[0.15, 0.16, 1.32]}>
          <sphereGeometry args={[0.08, 16, 12]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
      <mesh ref={scan} rotation-x={Math.PI / 2}>
        <torusGeometry args={[1.65, 0.025, 8, 64]} />
        <meshBasicMaterial color="#34e39a" toneMapped={false} />
      </mesh>
    </group>
  );
}

/* The Great Duck War: a tank. Driven by exactly who you think. */
function DuckTank() {
  const turret = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (turret.current) turret.current.rotation.y = Math.sin(clock.elapsedTime * 0.8) * 0.8;
  });
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box at={[s * 1.05, 0.42, 0]} size={[0.55, 0.7, 3.2]} color="#2f3329" />
          {[-1.1, -0.37, 0.37, 1.1].map((z) => (
            <mesh key={z} position={[s * 1.34, 0.38, z]} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.27, 0.27, 0.06, 20]} />
              <meshStandardMaterial color="#7d8a57" />
            </mesh>
          ))}
        </group>
      ))}
      <Box at={[0, 0.8, 0]} size={[1.7, 0.65, 2.9]} color="#66733f" />
      <group ref={turret} position-y={1.3}>
        <mesh castShadow>
          <cylinderGeometry args={[0.75, 0.9, 0.55, 24]} />
          <meshStandardMaterial color="#7d8a57" />
        </mesh>
        <mesh position={[0, 0.05, 1.4]} rotation-x={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.12, 0.14, 1.5, 16]} />
          <meshStandardMaterial color="#4d5730" />
        </mesh>
        <group position={[0, 0.22, -0.1]} scale={1.15}>
          <DuckModel hat="helmet" angry />
        </group>
      </group>
    </group>
  );
}

const MODELS: Record<ProjectId, () => ReactNode> = {
  salvage: Salvage,
  taxi: Taxi,
  escctrl: Keycaps,
  range: RangeVR,
  haven: Haven,
  tilt: Tilt,
  eyedentify: Eye,
  duck: DuckTank,
};

export function ExhibitModel({ id }: { id: ProjectId }) {
  const Model = MODELS[id];
  return <Model />;
}

let opening = false;
/** Small delay so the hit feedback lands before the panel covers the screen. */
export function openSoon(patch: Parameters<typeof openPanel>[0]) {
  if (opening) return;
  opening = true;
  setTimeout(() => {
    opening = false;
    if (game.get().phase === "playing") openPanel(patch);
  }, 380);
}

function Exhibit({ id, pos, yaw }: Pedestal) {
  const project = projectById(id);
  const seen = useGame((s) => s.seenProjects.includes(id));
  const model = useRef<THREE.Group>(null);
  const hitAt = useRef(-10);
  const base = useMemo(() => protoBox([PEDESTAL.size, PEDESTAL.height, PEDESTAL.size]), []);
  const sign = useMemo(
    () =>
      signTexture(
        [
          { text: project.name, size: 92, color: "#ffffff" },
          {
            text: seen ? "inspected ✓" : "shoot to inspect",
            size: 44,
            color: seen ? "#8ff0c0" : "#ffcf24",
            body: 600,
            gap: 14,
          },
        ],
        1024,
        256,
        "#23272e",
        28,
      ),
    [project.name, seen],
  );
  useFrame(() => {
    if (!model.current) return;
    const t = performance.now() / 1000 - hitAt.current;
    const wobble = t < 0.6 ? Math.sin(t * 34) * Math.exp(-t * 7) : 0;
    model.current.scale.set(1 + wobble * 0.14, 1 - wobble * 0.18, 1 + wobble * 0.14);
  });
  const hit: HitHandler = (h) => {
    hitAt.current = performance.now() / 1000;
    playHit();
    fx.burst(h.point, ["#ffcf24", "#ffffff"], 14, 4);
    openSoon({ open: "projects", project: id });
  };
  return (
    <group position={pos} rotation-y={yaw} userData={{ hit }}>
      <mesh geometry={base} position-y={PEDESTAL.height / 2} receiveShadow castShadow>
        <meshStandardMaterial map={protoTexture(seen ? "teal" : "dark")} roughness={0.8} />
      </mesh>
      <group ref={model} position-y={PEDESTAL.height}>
        <ExhibitModel id={id} />
      </group>
      <Sign map={sign} at={[0, 4.75, 0]} size={[4.6, 1.15]} />
    </group>
  );
}

export function Exhibits() {
  return PEDESTALS.map((p) => <Exhibit key={p.id} {...p} />);
}

/** Ahmed.fbx. Imported without an Animator, so: T-pose. */
export function Developer({ position }: { position: Vec3 }) {
  const root = useRef<THREE.Group>(null);
  const arms = useRef<(THREE.Group | null)[]>([]);
  const hitAt = useRef(-10);
  const line = useRef(0);
  const party = useGame((s) => s.boss === "dead");
  const tag = useMemo(
    () =>
      signTexture(
        [
          { text: "Ahmed.fbx", size: 60, color: "#ffffff" },
          {
            text: "⚠ Missing Animator",
            size: 34,
            color: "#ffcf24",
            body: 600,
            gap: 6,
          },
        ],
        512,
        160,
        "#23272e",
        24,
      ),
    [],
  );
  useFrame(({ clock }) => {
    const r = root.current;
    if (!r) return;
    const t = clock.elapsedTime;
    const since = performance.now() / 1000 - hitAt.current;
    const dx = player.pos.x - position[0];
    const dz = player.pos.z - position[2];
    r.rotation.y = Math.atan2(dx, dz) + (since < 0.7 ? (1 - since / 0.7) ** 2 * Math.PI * 4 : 0);
    r.position.y = position[1] + (party ? Math.abs(Math.sin(t * 7)) * 0.35 : 0);
    arms.current.forEach((a, i) => {
      if (a) a.rotation.z = party ? Math.sin(t * 9 + i * Math.PI) * 0.9 + (i ? -0.6 : 0.6) : 0;
    });
  });
  const hit: HitHandler = () => {
    hitAt.current = performance.now() / 1000;
    playHit();
    fx.text(
      new THREE.Vector3(position[0], 2.9, position[2]),
      devLines[line.current++ % devLines.length] ?? pick(devLines),
      1,
      2.6,
    );
    game.log("warn", "Ahmed.fbx has no Animator. T-posing with confidence.");
    game.unlock("critic");
  };
  const skin = "#c98f66";
  return (
    <group ref={root} position={position} userData={{ hit }}>
      {[-0.14, 0.14].map((x) => (
        <group key={x}>
          <Box at={[x, 0.42, 0]} size={[0.2, 0.8, 0.22]} color="#30405e" />
          <Box at={[x, 0.05, 0.05]} size={[0.22, 0.1, 0.34]} color="#f4f4f4" />
        </group>
      ))}
      <Box at={[0, 1.12, 0]} size={[0.52, 0.64, 0.3]} color="#2a2d33" />
      <Box at={[0, 1.18, 0.155]} size={[0.24, 0.2, 0.01]} color="#ffcf24" />
      {[1, -1].map((s, i) => (
        <group
          key={s}
          position={[s * 0.26, 1.34, 0]}
          ref={(g) => {
            arms.current[i] = g;
          }}
        >
          <Box at={[s * 0.22, 0, 0]} size={[0.42, 0.17, 0.2]} color="#2a2d33" />
          <Box at={[s * 0.55, 0, 0]} size={[0.3, 0.13, 0.14]} color={skin} />
        </group>
      ))}
      <Box at={[0, 1.68, 0]} size={[0.36, 0.4, 0.36]} color={skin} />
      <Box at={[0, 1.9, -0.02]} size={[0.4, 0.14, 0.42]} color="#1f1a17" />
      <Box at={[0, 1.76, -0.17]} size={[0.4, 0.3, 0.1]} color="#1f1a17" />
      {[-0.09, 0.09].map((x) => (
        <Box key={x} at={[x, 1.72, 0.185]} size={[0.06, 0.06, 0.02]} color="#111318" />
      ))}
      <Sign map={tag} at={[0, 2.45, 0]} size={[1.7, 0.53]} />
    </group>
  );
}
