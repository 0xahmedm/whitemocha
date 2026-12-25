import { useSyncExternalStore } from "react";
import type { ProjectId, SectionId } from "@/data/portfolio";
import { achievements, type AchievementId } from "./jokes";
import { playAchievement } from "./audio";
import type { OpenPanel } from "./panels";

export type LogLevel = "log" | "warn" | "error";
export type LogEntry = { id: number; level: LogLevel; text: string };

export const MAG = 12;
export const DUCKS_TO_BOSS = 15;
export const BOSS_HP = 24;

type State = {
  phase: "menu" | "playing" | "paused";
  look: "lock" | "drag";
  open: OpenPanel | null;
  project: ProjectId | null;
  achievement: AchievementId | null;
  hitTick: number;
  shots: number;
  ammo: number;
  reloading: boolean;
  ducks: number;
  boss: "none" | "alive" | "dead";
  bossHp: number;
  logs: LogEntry[];
  unlocked: AchievementId[];
  toast: AchievementId | null;
  seenProjects: ProjectId[];
  seenSections: SectionId[];
  muted: boolean;
};

let state: State = {
  phase: "menu",
  look: "lock",
  open: null,
  project: null,
  achievement: null,
  hitTick: 0,
  shots: 0,
  ammo: MAG,
  reloading: false,
  ducks: 0,
  boss: "none",
  bossHp: BOSS_HP,
  logs: [],
  unlocked: [],
  toast: null,
  seenProjects: [],
  seenSections: [],
  muted: false,
};

const subs = new Set<() => void>();
let logId = 0;
const toastQueue: AchievementId[] = [];

function showNextToast() {
  const next = toastQueue.shift();
  game.set({ toast: next ?? null });
  if (!next) return;
  playAchievement();
  setTimeout(showNextToast, 3600);
}

export const game = {
  get: () => state,
  set: (p: Partial<State>) => {
    state = { ...state, ...p };
    subs.forEach((f) => f());
  },
  subscribe: (f: () => void) => {
    subs.add(f);
    return () => {
      subs.delete(f);
    };
  },
  log: (level: LogLevel, text: string) => {
    game.set({ logs: [...state.logs, { id: ++logId, level, text }].slice(-40) });
  },
  unlock: (id: AchievementId) => {
    if (state.unlocked.includes(id) || !achievements[id]) return;
    game.set({ unlocked: [...state.unlocked, id] });
    toastQueue.push(id);
    if (!state.toast) showNextToast();
  },
};

export function useGame<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(
    game.subscribe,
    () => sel(state),
    () => sel(state),
  );
}
