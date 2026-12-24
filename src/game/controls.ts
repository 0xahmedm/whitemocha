import { game } from "./store";

/**
 * Two ways to look around:
 *  - "lock": normal FPS mouse look with the pointer captured
 *  - "drag": drag to look, click/tap to shoot. Used on touch screens and anywhere
 *            the browser refuses pointer lock (embedded views, some privacy settings).
 */
export const input = {
  keys: new Set<string>(),
  stick: { x: 0, y: 0 },
  jump: false,
  lookX: 0,
  lookY: 0,
};

let everLocked = false;
const canvas = () => document.querySelector<HTMLCanvasElement>("#game-view canvas");
export const isTouch = () => window.matchMedia("(pointer: coarse)").matches;

function lockFailed() {
  const s = game.get();
  if (s.phase !== "playing" || s.open || document.pointerLockElement) return;
  if (everLocked) {
    // Browsers rate-limit re-locking right after Esc. Pausing lets the next click succeed.
    game.set({ phase: "paused" });
  } else {
    game.set({ look: "drag" });
  }
}

export function play() {
  input.keys.clear();
  game.set({ phase: "playing", open: null });
  if (isTouch()) {
    game.set({ look: "drag" });
    return;
  }
  const el = canvas();
  if (!el?.requestPointerLock) {
    lockFailed();
    return;
  }
  try {
    const request = el.requestPointerLock() as unknown as Promise<void> | undefined;
    request?.catch?.(lockFailed);
  } catch {
    lockFailed();
  }
  setTimeout(lockFailed, 700);
}

export function pause() {
  if (document.pointerLockElement) document.exitPointerLock();
  if (game.get().phase === "playing") game.set({ phase: "paused" });
}

export function openPanel(patch: Parameters<typeof game.set>[0]) {
  input.keys.clear();
  game.set(patch);
  if (document.pointerLockElement) document.exitPointerLock();
}

export function closePanel() {
  const { phase } = game.get();
  game.set({ open: null });
  if (phase === "playing") play();
}

export function bindControls() {
  const onLockChange = () => {
    if (document.pointerLockElement) {
      everLocked = true;
      game.set({ look: "lock" });
    } else {
      const s = game.get();
      input.keys.clear();
      if (s.phase === "playing" && !s.open && s.look === "lock") game.set({ phase: "paused" });
    }
  };
  const onDown = (e: KeyboardEvent) => {
    const s = game.get();
    if (e.code === "Escape") {
      if (s.open) closePanel();
      else if (s.phase === "playing" && s.look === "drag") pause();
      return;
    }
    if (s.phase !== "playing" || s.open) return;
    if (e.code === "Space" || e.code.startsWith("Arrow")) e.preventDefault();
    input.keys.add(e.code);
  };
  const onUp = (e: KeyboardEvent) => input.keys.delete(e.code);
  const onBlur = () => input.keys.clear();
  document.addEventListener("pointerlockchange", onLockChange);
  document.addEventListener("pointerlockerror", lockFailed);
  window.addEventListener("keydown", onDown);
  window.addEventListener("keyup", onUp);
  window.addEventListener("blur", onBlur);
  return () => {
    document.removeEventListener("pointerlockchange", onLockChange);
    document.removeEventListener("pointerlockerror", lockFailed);
    window.removeEventListener("keydown", onDown);
    window.removeEventListener("keyup", onUp);
    window.removeEventListener("blur", onBlur);
  };
}
