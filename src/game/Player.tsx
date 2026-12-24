import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { playEmpty, playJump, playPad, playReloaded, playShot } from "./audio";
import { input, pause } from "./controls";
import { fx, fxState } from "./fx";
import { fallLogs, pick } from "./jokes";
import { game, MAG } from "./store";
import {
  GRAVITY,
  JUMP_PADS,
  movePlayer,
  noRaycast,
  player,
  PLAYER,
  SPAWN,
  type HitHandler,
} from "./world";

const WALK = 7;
const SPRINT = 10.5;
const RELOAD_MS = 1300;
const LOOK = 0.0021;
const CENTER = new THREE.Vector2(0, 0);

export function reload() {
  const s = game.get();
  if (s.reloading || s.ammo === MAG) return;
  game.set({ reloading: true });
  setTimeout(() => {
    playReloaded();
    game.set({ reloading: false, ammo: MAG });
    game.unlock("reload");
  }, RELOAD_MS);
}

export function Player() {
  const { camera, scene, gl } = useThree();
  const gun = useRef<THREE.Group>(null);
  const muzzle = useRef<THREE.Object3D>(null);
  const flash = useRef<THREE.Group>(null);
  const flashLight = useRef<THREE.PointLight>(null);
  const live = useRef({
    yaw: 0,
    pitch: 0.06,
    recoil: 0,
    dip: 0,
    lastShot: 0,
    bob: 0,
    grounded: true,
    eyeY: PLAYER.eye,
    intro: 0, // 0 = orbiting menu camera, 1 = in the player's head
    ray: new THREE.Raycaster(),
    wish: new THREE.Vector3(),
    menuPos: new THREE.Vector3(),
    eye: new THREE.Vector3(),
    quat: new THREE.Quaternion(),
    euler: new THREE.Euler(0, 0, 0, "YXZ"),
  });

  useEffect(() => {
    const g = gun.current;
    if (!g) return;
    camera.add(g);
    scene.add(camera);
    return () => {
      camera.remove(g);
    };
  }, [camera, scene]);

  useEffect(() => {
    const l = live.current;
    const el = gl.domElement;

    const shoot = (ndc: THREE.Vector2) => {
      const s = game.get();
      if (s.phase !== "playing" || s.open || s.reloading) return;
      const now = performance.now();
      if (now - l.lastShot < 110) return;
      if (s.ammo <= 0) {
        playEmpty();
        reload();
        return;
      }
      l.lastShot = now;
      l.recoil = 1;
      playShot();
      game.set({ shots: s.shots + 1, ammo: s.ammo - 1 });
      l.ray.setFromCamera(ndc, camera);
      l.ray.far = 90;
      const from = muzzle.current?.getWorldPosition(new THREE.Vector3()) ?? camera.position.clone();
      const dir = l.ray.ray.direction.clone();
      const hit = l.ray.intersectObjects(scene.children, true).find((h) => h.object.visible);
      fx.tracer(from, hit?.point ?? l.ray.ray.at(60, new THREE.Vector3()));
      if (s.ammo === 1) reload();
      if (!hit) return;
      let handler: HitHandler | undefined;
      for (let o: THREE.Object3D | null = hit.object; o && !handler; o = o.parent)
        handler = o.userData["hit"] as HitHandler | undefined;
      if (handler) {
        game.set({ hitTick: game.get().hitTick + 1 });
        handler(hit, dir);
      } else {
        fx.burst(hit.point, ["#ffffff", "#cfc9bd"], 5, 2.5, 0.07);
        if (hit.face)
          fx.decal(hit.point, hit.face.normal.clone().transformDirection(hit.object.matrixWorld));
      }
    };

    const look = (dx: number, dy: number, scale: number) => {
      l.yaw -= dx * scale;
      l.pitch = THREE.MathUtils.clamp(l.pitch - dy * scale, -1.5, 1.5);
    };
    const onMouseMove = (e: MouseEvent) => {
      // Some browsers occasionally report one huge bogus delta; ignore those.
      if (
        !document.pointerLockElement ||
        Math.abs(e.movementX) > 400 ||
        Math.abs(e.movementY) > 400
      )
        return;
      look(e.movementX, e.movementY, LOOK);
    };
    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 0 && document.pointerLockElement) shoot(CENTER);
    };

    // Drag mode: drag looks around, a quick tap shoots whatever was tapped.
    const drags = new Map<number, { x: number; y: number; sx: number; sy: number; t: number }>();
    const onPointerDown = (e: PointerEvent) => {
      const s = game.get();
      if (s.phase !== "playing" || s.look !== "drag" || document.pointerLockElement) return;
      drags.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY,
        sx: e.clientX,
        sy: e.clientY,
        t: performance.now(),
      });
    };
    const onPointerMove = (e: PointerEvent) => {
      const d = drags.get(e.pointerId);
      if (!d) return;
      look(e.clientX - d.x, e.clientY - d.y, 0.0045);
      d.x = e.clientX;
      d.y = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      const d = drags.get(e.pointerId);
      drags.delete(e.pointerId);
      if (
        !d ||
        performance.now() - d.t > 350 ||
        Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 10
      )
        return;
      const r = el.getBoundingClientRect();
      shoot(
        new THREE.Vector2(
          ((e.clientX - r.left) / r.width) * 2 - 1,
          1 - ((e.clientY - r.top) / r.height) * 2,
        ),
      );
    };
    const onCancel = (e: PointerEvent) => drags.delete(e.pointerId);
    const onKey = (e: KeyboardEvent) => {
      const s = game.get();
      if (s.phase !== "playing" || s.open) return;
      if (e.code === "KeyR") reload();
      if (e.code === "KeyP") pause();
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mousedown", onMouseDown);
    el.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey);

    if (import.meta.env.DEV) {
      // Playtest helpers for the browser console
      Object.assign(window, {
        __game: {
          store: game,
          player,
          shoot: () => shoot(CENTER),
          aim: (yaw: number, pitch: number) => Object.assign(l, { yaw, pitch }),
          aimAt: (x: number, y: number, z: number) => {
            const d = new THREE.Vector3(x, y, z).sub(camera.position).normalize();
            Object.assign(l, { yaw: Math.atan2(-d.x, -d.z), pitch: Math.asin(d.y) });
          },
          info: gl.info,
          scene,
        },
      });
    }
    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mousedown", onMouseDown);
      el.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey);
    };
  }, [camera, scene, gl]);

  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05);
    const l = live.current;
    const s = game.get();
    const active = s.phase === "playing" && !s.open;
    const { pos, vel } = player;
    const has = (...codes: string[]) => codes.some((c) => input.keys.has(c));

    if (active) {
      const fwd = Number(has("KeyW", "ArrowUp")) - Number(has("KeyS", "ArrowDown")) - input.stick.y;
      const side =
        Number(has("KeyD", "ArrowRight")) - Number(has("KeyA", "ArrowLeft")) + input.stick.x;
      const sin = Math.sin(l.yaw);
      const cos = Math.cos(l.yaw);
      l.wish.set(-sin * fwd + cos * side, 0, -cos * fwd - sin * side);
      if (l.wish.lengthSq() > 1) l.wish.normalize();
      l.wish.multiplyScalar(has("ShiftLeft", "ShiftRight") ? SPRINT : WALK);
      const k = 1 - Math.exp(-(l.grounded ? 13 : 3.5) * dt);
      vel.x += (l.wish.x - vel.x) * k;
      vel.z += (l.wish.z - vel.z) * k;

      if ((has("Space") || input.jump) && l.grounded) {
        vel.y = PLAYER.jump;
        l.grounded = false;
        playJump();
      }
      input.jump = false;
      vel.y -= GRAVITY * dt;
      const wasFalling = vel.y;
      const was = l.grounded;
      l.grounded = movePlayer(pos, vel, dt);
      if (l.grounded && !was && wasFalling < -6) l.dip = Math.min(0.35, -wasFalling * 0.02);

      for (const pad of JUMP_PADS) {
        if (
          l.grounded &&
          Math.abs(pos.y - pad.pos[1]) < 0.2 &&
          Math.hypot(pos.x - pad.pos[0], pos.z - pad.pos[2]) < 1.1
        ) {
          vel.y = pad.boost;
          l.grounded = false;
          playPad();
        }
      }
      if (pos.y < -28) {
        pos.set(SPAWN[0], 14, SPAWN[2]);
        vel.set(0, 0, 0);
        l.yaw = 0;
        l.pitch = 0;
        game.log(...pick(fallLogs));
        game.unlock("gravity");
      }
    }

    // Camera
    const speed = active ? Math.hypot(vel.x, vel.z) : 0;
    const stride = l.grounded ? Math.min(speed / WALK, 1.3) : 0;
    l.bob += dt * (1.6 + speed * 1.5);
    l.dip = Math.max(0, l.dip - dt * 1.6);
    l.recoil = Math.max(0, l.recoil - dt * 8);
    l.eyeY += (pos.y - l.eyeY) * (1 - Math.exp(-(Math.abs(pos.y - l.eyeY) > 0.6 ? 60 : 18) * dt));
    l.eye.set(pos.x, l.eyeY + PLAYER.eye + Math.sin(l.bob * 1.4) * 0.03 * stride - l.dip, pos.z);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = s.phase === "menu" ? 0 : 1;
    l.intro = reduced ? target : THREE.MathUtils.clamp(l.intro + (target ? dt : -dt) * 1.15, 0, 1);
    const shake = fxState.shake ** 2 * 0.09;
    const jitter = () => (Math.random() - 0.5) * 2 * shake;
    l.euler.set(l.pitch + l.recoil ** 2 * 0.012 + jitter(), l.yaw + jitter(), jitter());
    if (l.intro < 1) {
      const a = reduced ? 0.6 : 0.6 + Math.sin(clock.elapsedTime * 0.11) * 0.75;
      l.menuPos.set(Math.sin(a) * 27, 11.5, 2 + Math.cos(a) * 25);
      const k = THREE.MathUtils.smootherstep(l.intro, 0, 1);
      camera.position.copy(l.menuPos);
      camera.lookAt(0, -2.5, -1);
      l.quat.setFromEuler(l.euler);
      camera.quaternion.slerp(l.quat, k);
      camera.position.lerp(l.eye, k);
    } else {
      camera.position.copy(l.eye);
      camera.rotation.copy(l.euler);
    }
    const cam = camera as THREE.PerspectiveCamera;
    const fov = (l.intro < 1 ? 60 + 18 * l.intro : 78) + (speed > WALK + 1 ? 6 : 0);
    if (Math.abs(cam.fov - fov) > 0.05) {
      cam.fov += (fov - cam.fov) * (1 - Math.exp(-9 * dt));
      cam.updateProjectionMatrix();
    }

    // Weapon
    if (gun.current) {
      gun.current.visible = l.intro > 0.92;
      const r = l.recoil ** 1.5;
      const lower = s.reloading ? 1 : 0;
      const g = gun.current;
      const k = 1 - Math.exp(-14 * dt);
      g.userData["drop"] =
        ((g.userData["drop"] as number) ?? 0) + (lower - ((g.userData["drop"] as number) ?? 0)) * k;
      const drop = g.userData["drop"] as number;
      g.position.set(
        0.25 + Math.cos(l.bob * 0.7) * 0.012 * (0.3 + stride),
        -0.21 + Math.abs(Math.sin(l.bob * 0.7)) * 0.014 * (0.3 + stride) - drop * 0.12,
        -0.46 + r * 0.09,
      );
      g.rotation.set(r * 0.2 - drop * 0.7, drop * 0.25, r * 0.05 + drop * 0.5);
    }
    const lit = l.recoil > 0.72;
    if (flash.current) {
      flash.current.visible = lit;
      flash.current.rotation.z = Math.random() * Math.PI;
    }
    if (flashLight.current) flashLight.current.intensity = lit ? 7 : 0;
  });

  const part = (
    at: [number, number, number],
    size: [number, number, number],
    color: string,
    rx = 0,
  ) => (
    <mesh position={at} rotation-x={rx} raycast={noRaycast}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.42} metalness={0.15} />
    </mesh>
  );

  return (
    <group ref={gun} scale={0.52}>
      {part([0, 0, 0], [0.1, 0.14, 0.46], "#f08a24")}
      {part([0, 0.085, 0], [0.07, 0.03, 0.44], "#2c3038")}
      {part([0, 0.02, -0.3], [0.06, 0.07, 0.2], "#2c3038")}
      {part([0, 0.015, -0.42], [0.085, 0.09, 0.06], "#f08a24")}
      {part([0, -0.14, 0.12], [0.08, 0.2, 0.1], "#2c3038", 0.28)}
      {part([0, -0.12, -0.04], [0.06, 0.12, 0.09], "#ffcf24")}
      {part([0, 0.12, -0.18], [0.014, 0.04, 0.014], "#ffffff")}
      {part([0.052, 0.01, 0.02], [0.004, 0.05, 0.24], "#ffffff")}
      <object3D ref={muzzle} position={[0, 0.02, -0.5]} />
      <group ref={flash} position={[0, 0.02, -0.52]} visible={false}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation-z={(i * Math.PI) / 3} raycast={noRaycast}>
            <planeGeometry args={[0.34, 0.07]} />
            <meshBasicMaterial color="#fff0b0" toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
      <pointLight
        ref={flashLight}
        position={[0, 0.05, -0.7]}
        color="#ffc870"
        intensity={0}
        distance={7}
        decay={1.6}
      />
    </group>
  );
}
