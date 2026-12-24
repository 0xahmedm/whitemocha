import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { fxState, MAX_DECALS, MAX_PARTICLES } from "./fx";
import { missingTexture } from "./textures";
import { noRaycast } from "./world";

const dummy = new THREE.Object3D();
const Z = new THREE.Vector3(0, 0, 1);

export function Effects() {
  const group = useRef<THREE.Group>(null);
  const parts = useRef<THREE.InstancedMesh>(null);
  const decals = useRef<THREE.InstancedMesh>(null);
  const tracer = useRef<THREE.Mesh>(null);
  const checker = useMemo(missingTexture, []);

  useEffect(() => {
    fxState.group = group.current;
    return () => {
      fxState.group = null;
      fxState.particles = [];
      fxState.texts = [];
      fxState.tracers = [];
      fxState.decals = [];
    };
  }, []);

  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05);
    fxState.shake = Math.max(0, fxState.shake - dt * 1.8);

    const mesh = parts.current;
    if (mesh) {
      fxState.particles = fxState.particles.filter((p) => (p.life -= dt) > 0);
      fxState.particles.forEach((p, i) => {
        p.vel.y -= 14 * dt;
        p.pos.addScaledVector(p.vel, dt);
        if (p.pos.y < 0.06 && Math.abs(p.pos.x) < 27 && Math.abs(p.pos.z) < 27) {
          p.pos.y = 0.06;
          p.vel.set(p.vel.x * 0.6, -p.vel.y * 0.35, p.vel.z * 0.6);
        }
        dummy.position.copy(p.pos);
        dummy.rotation.set(p.life * 9, p.life * 7, 0);
        dummy.scale.setScalar(p.size * Math.min(1, (p.life / p.max) * 2.5));
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        mesh.setColorAt(i, p.color);
      });
      mesh.count = fxState.particles.length;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    if (decals.current && fxState.decalsDirty) {
      fxState.decalsDirty = false;
      fxState.decals.forEach((d, i) => {
        dummy.position.copy(d.pos).addScaledVector(d.normal, 0.012);
        dummy.quaternion.setFromUnitVectors(Z, d.normal);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        decals.current!.setMatrixAt(i, dummy.matrix);
      });
      decals.current.count = fxState.decals.length;
      decals.current.instanceMatrix.needsUpdate = true;
    }

    if (tracer.current) {
      const t = fxState.tracers.at(-1);
      tracer.current.visible = Boolean(t);
      if (t) {
        tracer.current.position.lerpVectors(t.from, t.to, 0.5);
        tracer.current.lookAt(t.to);
        tracer.current.scale.set(1, 1, t.from.distanceTo(t.to));
      }
      fxState.tracers = fxState.tracers.filter((x) => (x.life -= dt) > 0);
    }

    const now = performance.now() / 1000;
    fxState.texts = fxState.texts.filter(({ sprite, born, life }) => {
      const age = now - born;
      sprite.position.y += dt * 0.7;
      sprite.material.opacity = THREE.MathUtils.clamp((life - age) * 2.5, 0, 1);
      if (age < life) return true;
      sprite.removeFromParent();
      sprite.material.map?.dispose();
      sprite.material.dispose();
      return false;
    });
  });

  return (
    <group ref={group}>
      <instancedMesh
        ref={parts}
        args={[undefined, undefined, MAX_PARTICLES]}
        raycast={noRaycast}
        frustumCulled={false}
      >
        <boxGeometry />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
      <instancedMesh
        ref={decals}
        args={[undefined, undefined, MAX_DECALS]}
        count={0}
        raycast={noRaycast}
        frustumCulled={false}
      >
        <planeGeometry args={[0.24, 0.24]} />
        <meshBasicMaterial map={checker} toneMapped={false} />
      </instancedMesh>
      <mesh ref={tracer} visible={false} raycast={noRaycast}>
        <boxGeometry args={[0.025, 0.025, 1]} />
        <meshBasicMaterial color="#fff3c4" transparent opacity={0.8} toneMapped={false} />
      </mesh>
    </group>
  );
}
