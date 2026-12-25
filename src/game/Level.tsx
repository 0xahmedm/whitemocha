import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { profile, sectionIds, sections } from "@/data/portfolio";
import { playHit, playQuack } from "./audio";
import { DuckModel } from "./DuckModel";
import { Developer, Exhibits, openSoon } from "./Exhibits";
import { fx } from "./fx";
import { PANELS, type OpenPanel } from "./panels";
import { Sign } from "./Sign";
import { game, useGame } from "./store";
import { protoBox, protoTexture, signTexture, TONES } from "./textures";
import {
  BLOCKS,
  GOLDEN_DUCK,
  HALF,
  JUMP_PADS,
  NPC,
  SHIP_IT,
  noRaycast,
  type Block,
  type HitHandler,
  type Vec3,
} from "./world";

/** A default-skybox gradient, because of course it is. */
function Sky() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { sun: { value: new THREE.Vector3(9, 15, 11).normalize() } },
        vertexShader: `varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: `varying vec3 vDir; uniform vec3 sun;
          void main() {
            vec3 d = normalize(vDir);
            vec3 zenith = vec3(0.16, 0.42, 0.78);
            vec3 horizon = vec3(0.78, 0.90, 0.97);
            vec3 below = vec3(0.50, 0.68, 0.84);
            vec3 c = d.y > 0.0 ? mix(horizon, zenith, pow(d.y, 0.55)) : mix(horizon, below, pow(-d.y, 0.5));
            float s = max(dot(d, sun), 0.0);
            c += vec3(1.0, 0.92, 0.72) * (smoothstep(0.9988, 0.9993, s) + pow(s, 60.0) * 0.28);
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  const mesh = useRef<THREE.Mesh>(null);
  useFrame(({ camera }) => mesh.current?.position.copy(camera.position));
  return (
    <mesh ref={mesh} material={material} raycast={noRaycast} renderOrder={-1}>
      <sphereGeometry args={[150, 32, 24]} />
    </mesh>
  );
}

/** Blocky clouds, one draw call. They circle the island, so none can drift through the level. */
function Clouds() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const puffs = useMemo(() => {
    let seed = 11;
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    return Array.from({ length: 13 }, () => {
      const a = r() * Math.PI * 2;
      const d = 58 + r() * 40;
      const y = -14 + r() * 44;
      return Array.from({ length: 4 }, (_, j) => ({
        x: Math.cos(a) * d + (j - 1.5) * 4 + r() * 2,
        y: y + r() * 1.6,
        z: Math.sin(a) * d + r() * 4,
        s: [5 + r() * 5, 1.6 + r() * 1.8, 4 + r() * 3] as const,
      }));
    }).flat();
  }, []);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    puffs.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(...p.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [puffs]);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.01;
  });
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, puffs.length]}
      raycast={noRaycast}
      frustumCulled={false}
    >
      <boxGeometry />
      <meshStandardMaterial
        color="#ffffff"
        roughness={1}
        emissive="#c9dcec"
        emissiveIntensity={0.75}
      />
    </instancedMesh>
  );
}

function ProtoBlock({ pos, size, tone, label }: Block) {
  const geo = useMemo(() => protoBox(size), [size]);
  const map = useMemo(
    () =>
      label
        ? signTexture(
            [{ text: label, size: 84, color: "#ffffff" }],
            512,
            160,
            "rgba(20,24,30,0.78)",
            20,
          )
        : null,
    [label],
  );
  return (
    <group position={[pos[0], pos[1] + size[1] / 2, pos[2]]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial map={protoTexture(tone)} roughness={0.75} />
      </mesh>
      {map &&
        [0, 1, 2, 3].map((i) => (
          <group key={i} rotation-y={(i * Math.PI) / 2}>
            <mesh position={[0, size[1] / 2 - 0.55, size[2] / 2 + 0.01]}>
              <planeGeometry args={[size[0] * 0.8, size[0] * 0.25]} />
              <meshStandardMaterial map={map} transparent roughness={0.8} />
            </mesh>
          </group>
        ))}
    </group>
  );
}

function Island() {
  const geo = useMemo(() => protoBox([HALF * 2, 3, HALF * 2]), []);
  return (
    <group>
      <mesh geometry={geo} position-y={-1.5} receiveShadow>
        <meshStandardMaterial map={protoTexture("white")} roughness={0.85} />
      </mesh>
      <mesh position-y={-6} rotation-y={Math.PI / 4}>
        <cylinderGeometry args={[HALF * 1.36, HALF * 0.75, 6, 4]} />
        <meshStandardMaterial color={TONES.dark.base} roughness={1} flatShading />
      </mesh>
    </group>
  );
}

function BigSign() {
  const map = useMemo(
    () =>
      signTexture(
        [
          { text: profile.name, size: 210, color: "#ffffff" },
          {
            text: "Game Developer (level art pending)",
            size: 74,
            color: "#ffcf24",
            body: 600,
            gap: 20,
          },
        ],
        2048,
        560,
      ),
    [],
  );
  return (
    <mesh position={[0, 6.15, -23.17]}>
      <planeGeometry args={[19.5, 5.33]} />
      <meshBasicMaterial map={map} transparent toneMapped={false} />
    </mesh>
  );
}

/** A shootable target that opens a window. */
function Station({
  opens,
  label: title,
  hint,
  position,
  ink = "#ffffff",
}: {
  opens: OpenPanel;
  label: string;
  hint: string;
  position: Vec3;
  ink?: string;
}) {
  const { color } = PANELS[opens];
  const disc = useRef<THREE.Group>(null);
  const hitAt = useRef(-10);
  const label = useMemo(
    () =>
      signTexture(
        [
          { text: title, size: 120, color: ink },
          { text: hint, size: 58, color: ink, body: 500, gap: 8 },
        ],
        1024,
        300,
        color,
        36,
      ),
    [title, hint, ink, color],
  );
  useFrame(({ clock }) => {
    if (!disc.current) return;
    const since = performance.now() / 1000 - hitAt.current;
    const spin = since < 0.8 ? (1 - (1 - since / 0.8) ** 3) * Math.PI * 4 : 0;
    disc.current.rotation.x = spin;
    disc.current.position.y = 2.2 + Math.sin(clock.elapsedTime * 1.4 + position[0]) * 0.07;
  });
  const hit: HitHandler = (h) => {
    hitAt.current = performance.now() / 1000;
    playHit();
    fx.burst(h.point, [color, "#ffffff"], 18, 5);
    openSoon({ open: opens, project: null });
  };
  // Outer targets turn towards the spawn point
  const yaw = Math.atan2(-position[0], 20 - position[2]) * 0.8;
  return (
    <group position={position} rotation-y={yaw} userData={{ hit }}>
      <mesh position-y={0.1} castShadow receiveShadow>
        <boxGeometry args={[1.9, 0.2, 1.2]} />
        <meshStandardMaterial color="#2c3038" />
      </mesh>
      {[-1.42, 1.42].map((x) => (
        <mesh key={x} position={[x, 1.2, -0.05]} castShadow>
          <boxGeometry args={[0.12, 2.4, 0.12]} />
          <meshStandardMaterial color="#2c3038" />
        </mesh>
      ))}
      <mesh position={[0, 0.24, -0.05]}>
        <boxGeometry args={[2.95, 0.1, 0.12]} />
        <meshStandardMaterial color="#2c3038" />
      </mesh>
      <group ref={disc} position-y={2.2}>
        {[1.25, 0.95, 0.62, 0.3].map((r, i) => (
          <mesh key={r} rotation-x={Math.PI / 2} castShadow={i === 0}>
            <cylinderGeometry args={[r, r, 0.14 + i * 0.03, 48]} />
            <meshStandardMaterial color={i % 2 ? "#ffffff" : color} roughness={0.45} />
          </mesh>
        ))}
      </group>
      <Sign map={label} at={[0, 4.35, 0]} size={[4.3, 1.26]} />
    </group>
  );
}

function Stations() {
  const seen = useGame((s) => s.seenSections);
  const shipped = useGame((s) => s.boss === "dead");
  return (
    <>
      {sectionIds.map((id) => (
        <Station
          key={id}
          opens={id}
          label={sections[id].label}
          hint={seen.includes(id) ? "opened ✓" : sections[id].hint}
          position={sections[id].position}
        />
      ))}
      <Station
        opens="victory"
        label="SHIP IT"
        hint={shipped ? "shipped ✓" : "boss not included"}
        position={SHIP_IT}
        ink="#1d2026"
      />
    </>
  );
}

function JumpPads() {
  const arrows = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }) =>
    arrows.current.forEach((a) => {
      if (a) a.position.y = 0.35 + ((clock.elapsedTime * 1.4) % 1) * 0.9;
    }),
  );
  return JUMP_PADS.map(({ pos }, i) => (
    <group key={i} position={pos}>
      <mesh position-y={0.05} receiveShadow>
        <cylinderGeometry args={[1, 1.15, 0.1, 32]} />
        <meshStandardMaterial color="#e23b8e" roughness={0.4} />
      </mesh>
      <mesh position-y={0.11} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.6, 0.78, 32]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh
        ref={(m) => {
          arrows.current[i] = m;
        }}
        raycast={noRaycast}
      >
        <coneGeometry args={[0.3, 0.45, 4]} />
        <meshBasicMaterial color="#ff8cc4" transparent opacity={0.8} />
      </mesh>
    </group>
  ));
}

function GoldenDuck() {
  const ref = useRef<THREE.Group>(null);
  const found = useGame((s) => s.unlocked.includes("golden"));
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * (found ? 5 : 0.8);
  });
  const hit: HitHandler = (h) => {
    playQuack(1.6);
    fx.burst(h.point, ["#ffb300", "#fff1b8"], 40, 6);
    fx.text(
      new THREE.Vector3(GOLDEN_DUCK[0], GOLDEN_DUCK[1] + 2, GOLDEN_DUCK[2]),
      "you check the corners. respect.",
      1.4,
      3,
    );
    game.log("log", "Golden duck found. QA would like a word with you.");
    game.unlock("golden");
  };
  return (
    <group ref={ref} position={GOLDEN_DUCK} userData={{ hit }}>
      <DuckModel color="#ffb300" hat="tophat" />
    </group>
  );
}

export function Level() {
  return (
    <>
      <Sky />
      <Clouds />
      <Island />
      {BLOCKS.map((b, i) => (
        <ProtoBlock key={i} {...b} />
      ))}
      <BigSign />
      <Stations />
      <Exhibits />
      <Developer position={NPC} />
      <JumpPads />
      <GoldenDuck />
    </>
  );
}
