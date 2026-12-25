import type { LogLevel } from "./store";

export const bootLogs: [LogLevel, string][] = [
  ["log", "Imported 1 game developer. Several ducks came with it."],
  ["warn", "Duck.cs(42): the variable 'quack' is assigned but its value is never used."],
  ["warn", "Level art not found. Using cubes."],
  ["error", "NullReferenceException: 'job' was not set to an instance of an object."],
];

export const loadingJokes = [
  "Importing rubber ducks. They refuse to be compressed.",
  "Why did the duck fail code review? Too many quack fixes.",
  "Compiling 4,096 shader variants of yellow.",
  'Asked the ducks for an ETA. They said "quack".',
  "Teaching the ducks about colliders. It's going badly.",
  "One duck is blocking the main thread. It won't move.",
];

export const duckLines = [
  "works on my machine",
  "it's a feature",
  "can't reproduce",
  "closed: won't fix",
  "just add a coroutine",
  "who wrote this? (me)",
  "GetComponent in Update",
  "TODO: remove duck",
  "it passed code review",
  "merge conflict!",
  "have you tried Rigidbody?",
  "I was load-bearing",
  "undefined quack",
  "we'll polish it later",
];

export const duckLogs: [LogLevel, string][] = [
  ["log", "Duck returned to object pool. It seems happy there."],
  ["log", "Rubber duck debugged. It did not explain the bug."],
  ["warn", "Duck destroyed while something was still talking to it."],
  ["log", "Garbage collector picked up 1 duck."],
  ["error", "QuackOverflowException: duck called itself."],
  ["warn", "Duck count went down. Duck morale unchanged."],
];

export const reloadLines = [
  "Reloading domain...",
  "Importing 1 of 4,096 bullets...",
  "Compiling scripts you didn't touch...",
  "Baking lighting for the magazine...",
  "Hold on (busy for 00:47)...",
];

export const devLines = [
  "I'm not broken. The Animator is.",
  "Please stop shooting the candidate.",
  "This is my best pose. My only pose.",
  "Walk cycle ships in the next update.",
  "I take code review better than bullets.",
  "The email button works, you know.",
];

export const fallLogs: [LogLevel, string][] = [
  ["error", "Player left the level. Known issue. Won't fix."],
  ["warn", "There was no floor collider there. There never was."],
  ["log", "Player explored the skybox and found it lacking."],
];

export type AchievementId =
  "duck" | "reader" | "curator" | "gravity" | "critic" | "golden" | "shipped" | "reload";

export const achievements: Record<AchievementId, { name: string; desc: string }> = {
  duck: { name: "Rubber Duck Debugging", desc: "Debug your first duck" },
  reader: { name: "Actually Read The Docs", desc: "Open all four sections" },
  curator: { name: "Completionist", desc: "Inspect all eight projects" },
  gravity: { name: "Out Of Bounds", desc: "Find the edge of the level design" },
  critic: { name: "Hostile Interviewer", desc: "Shoot the candidate" },
  golden: { name: "Pixel Hunter", desc: "Find the golden duck" },
  shipped: { name: "Shipped It", desc: "Survive THE DEADLINE" },
  reload: { name: "Script Assemblies", desc: "Sit through a domain reload" },
};

export const achievementIds = Object.keys(achievements) as AchievementId[];

/** What the player may see: locked achievements give nothing away, not even a hint. */
export const revealAchievement = (id: AchievementId, unlocked: readonly AchievementId[]) =>
  unlocked.includes(id)
    ? { on: true, ...achievements[id] }
    : { on: false, name: "???", desc: "Locked" };

export const pick = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)]!;
