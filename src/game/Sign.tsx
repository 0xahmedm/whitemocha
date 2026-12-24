import type * as THREE from "three";
import type { Vec3 } from "./world";

/** A flat sign that reads correctly from both sides. */
export function Sign({ map, at, size }: { map: THREE.Texture; at: Vec3; size: [number, number] }) {
  return (
    <group position={at}>
      {[0, Math.PI].map((yaw) => (
        <mesh key={yaw} rotation-y={yaw}>
          <planeGeometry args={size} />
          <meshBasicMaterial map={map} transparent toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
