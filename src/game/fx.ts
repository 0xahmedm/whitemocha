import * as THREE from "three";
import { signTexture } from "./textures";

/** Imperative effects API. <Effects /> owns the meshes; anything may call these. */
type Particle = {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  max: number;
  size: number;
  color: THREE.Color;
};
type FloatText = { sprite: THREE.Sprite; born: number; life: number };
type Tracer = { from: THREE.Vector3; to: THREE.Vector3; life: number };

export const MAX_PARTICLES = 500;
export const MAX_DECALS = 40;

export const fxState = {
  particles: [] as Particle[],
  texts: [] as FloatText[],
  tracers: [] as Tracer[],
  decals: [] as { pos: THREE.Vector3; normal: THREE.Vector3 }[],
  decalsDirty: false,
  shake: 0,
  group: null as THREE.Group | null,
};

const rand = (n: number) => (Math.random() - 0.5) * 2 * n;

export const fx = {
  burst(at: THREE.Vector3, colors: string[], count: number, speed = 5, size = 0.12) {
    for (let i = 0; i < count; i++) {
      if (fxState.particles.length >= MAX_PARTICLES) fxState.particles.shift();
      const life = 0.6 + Math.random() * 0.8;
      fxState.particles.push({
        pos: at.clone(),
        vel: new THREE.Vector3(rand(speed), Math.random() * speed * 1.2, rand(speed)),
        life,
        max: life,
        size: size * (0.6 + Math.random() * 0.8),
        color: new THREE.Color(colors[i % colors.length]),
      });
    }
  },
  text(at: THREE.Vector3, text: string, scale = 1, life = 1.8) {
    if (!fxState.group) return;
    const w = Math.min(1024, 90 + text.length * 27);
    const map = signTexture([{ text, size: 44, color: "#20242b" }], w, 96, "#ffffff", 48);
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map, depthTest: false, toneMapped: false }),
    );
    sprite.raycast = () => {};
    sprite.position.copy(at);
    sprite.renderOrder = 10;
    sprite.scale.set((w / 96) * 0.55 * scale, 0.55 * scale, 1);
    fxState.group.add(sprite);
    fxState.texts.push({ sprite, born: performance.now() / 1000, life });
  },
  tracer(from: THREE.Vector3, to: THREE.Vector3) {
    fxState.tracers.push({ from: from.clone(), to: to.clone(), life: 0.07 });
  },
  decal(pos: THREE.Vector3, normal: THREE.Vector3) {
    if (fxState.decals.length >= MAX_DECALS) fxState.decals.shift();
    fxState.decals.push({ pos: pos.clone(), normal: normal.clone() });
    fxState.decalsDirty = true;
  },
  shake(amount: number) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    fxState.shake = Math.min(1, fxState.shake + amount);
  },
};
