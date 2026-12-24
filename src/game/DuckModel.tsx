import * as THREE from "three";

const sphere = new THREE.SphereGeometry(1, 24, 18);
const cone = new THREE.ConeGeometry(1, 1, 20);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 24);
const box = new THREE.BoxGeometry(1, 1, 1);
const beakMat = new THREE.MeshStandardMaterial({ color: "#f2701d", roughness: 0.45 });
const eyeMat = new THREE.MeshStandardMaterial({ color: "#16181c", roughness: 0.15 });
const whiteMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.4 });
const blackMat = new THREE.MeshStandardMaterial({ color: "#23262d", roughness: 0.5 });
const redMat = new THREE.MeshStandardMaterial({ color: "#d8402f", roughness: 0.6 });
const bodyMats = new Map<string, THREE.MeshStandardMaterial>();

function bodyMat(color: string) {
  let m = bodyMats.get(color);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.32,
      metalness: color === "#ffb300" ? 0.75 : 0,
    });
    bodyMats.set(color, m);
  }
  return m;
}

export type Hat = "none" | "cone" | "tophat" | "tie" | "headset" | "helmet";
export const HATS: Hat[] = ["none", "cone", "tophat", "tie", "headset", "none", "helmet", "tie"];

/** A rubber duck about 1.2 m tall, facing +Z, sitting on y = 0. */
export function DuckModel({
  hat = "none",
  color = "#ffcf24",
  angry = false,
}: {
  hat?: Hat;
  color?: string;
  angry?: boolean;
}) {
  const body = bodyMat(color);
  return (
    <group>
      <mesh
        geometry={sphere}
        material={body}
        position={[0, 0.42, 0]}
        scale={[0.46, 0.42, 0.6]}
        castShadow
      />
      <mesh
        geometry={cone}
        material={body}
        position={[0, 0.62, -0.56]}
        rotation-x={-0.95}
        scale={[0.22, 0.42, 0.16]}
        castShadow
      />
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          geometry={sphere}
          material={body}
          position={[s * 0.42, 0.48, -0.06]}
          rotation-x={0.25}
          scale={[0.1, 0.22, 0.36]}
          castShadow
        />
      ))}
      <mesh geometry={sphere} material={body} position={[0, 0.98, 0.26]} scale={0.32} castShadow />
      <mesh
        geometry={sphere}
        material={beakMat}
        position={[0, 0.93, 0.6]}
        scale={[0.17, 0.05, 0.18]}
      />
      <mesh
        geometry={sphere}
        material={beakMat}
        position={[0, 0.87, 0.57]}
        scale={[0.13, 0.04, 0.14]}
      />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 1.05, 0.52]}>
          <mesh geometry={sphere} material={eyeMat} scale={0.055} />
          <mesh
            geometry={sphere}
            material={whiteMat}
            position={[0.015, 0.02, 0.045]}
            scale={0.018}
          />
          {angry && (
            <mesh
              geometry={box}
              material={blackMat}
              position={[0, 0.09, 0.02]}
              rotation-z={s * 0.5}
              scale={[0.17, 0.04, 0.05]}
            />
          )}
        </group>
      ))}
      {hat === "cone" && (
        <group position={[0, 1.24, 0.22]} rotation-x={-0.12}>
          <mesh
            geometry={cone}
            material={beakMat}
            position-y={0.22}
            scale={[0.17, 0.48, 0.17]}
            castShadow
          />
          <mesh geometry={box} material={beakMat} scale={[0.4, 0.04, 0.4]} />
          <mesh geometry={cyl} material={whiteMat} position-y={0.17} scale={[0.115, 0.08, 0.115]} />
        </group>
      )}
      {hat === "tophat" && (
        <group position={[0, 1.27, 0.22]} rotation-x={-0.1}>
          <mesh geometry={cyl} material={blackMat} scale={[0.32, 0.03, 0.32]} />
          <mesh
            geometry={cyl}
            material={blackMat}
            position-y={0.2}
            scale={[0.2, 0.38, 0.2]}
            castShadow
          />
          <mesh geometry={cyl} material={redMat} position-y={0.06} scale={[0.205, 0.07, 0.205]} />
        </group>
      )}
      {hat === "tie" && (
        <group position={[0, 0.62, 0.57]} rotation-x={-0.35}>
          <mesh geometry={box} material={redMat} scale={[0.1, 0.08, 0.05]} />
          <mesh
            geometry={cone}
            material={redMat}
            position={[0, -0.2, 0.02]}
            scale={[0.1, 0.34, 0.03]}
          />
        </group>
      )}
      {hat === "headset" && (
        <group position={[0, 1.0, 0.26]}>
          <mesh material={blackMat}>
            <torusGeometry args={[0.35, 0.03, 8, 24, Math.PI]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh
              key={s}
              geometry={cyl}
              material={redMat}
              position-x={s * 0.34}
              rotation-z={Math.PI / 2}
              scale={[0.12, 0.08, 0.12]}
            />
          ))}
        </group>
      )}
      {hat === "helmet" && (
        <mesh position={[0, 1.02, 0.24]} rotation-x={-0.15} castShadow>
          <sphereGeometry args={[0.36, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#5d6b3c" roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}
