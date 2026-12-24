import { useEffect, useRef, useState } from "react";
import { ArrowUp, Pause, Trophy } from "lucide-react";
import { projects } from "@/data/portfolio";
import { input, pause } from "./controls";
import { LogIcon } from "./Editor";
import { achievements, pick, reloadLines } from "./jokes";
import { reload } from "./Player";
import { BOSS_HP, DUCKS_TO_BOSS, MAG, useGame } from "./store";

function Crosshair() {
  const hit = useGame((s) => s.hitTick);
  const shots = useGame((s) => s.shots);
  return (
    <div className="hud-cross" aria-hidden>
      <div key={`s${shots}`} className={shots ? "hud-cross-lines hud-kick" : "hud-cross-lines"}>
        <i />
        <i />
        <i />
        <i />
      </div>
      {hit > 0 && <div key={`h${hit}`} className="hud-hit" />}
    </div>
  );
}

function Stats() {
  const fps = useRef<HTMLElement>(null);
  const ducks = useGame((s) => s.ducks);
  const seen = useGame((s) => s.seenProjects.length);
  useEffect(() => {
    let frames = 0;
    let last = performance.now();
    let id = requestAnimationFrame(function tick(now) {
      frames++;
      if (now - last > 500) {
        if (fps.current)
          fps.current.textContent = String(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <dl className="hud-stats">
      <div>
        <dt>FPS</dt>
        <dd ref={fps}>60</dd>
      </div>
      <div>
        <dt>Projects inspected</dt>
        <dd>
          {seen}/{projects.length}
        </dd>
      </div>
      <div>
        <dt>Ducks debugged</dt>
        <dd>{ducks}</dd>
      </div>
    </dl>
  );
}

function Objective() {
  const boss = useGame((s) => s.boss);
  const hp = useGame((s) => s.bossHp);
  const ducks = useGame((s) => s.ducks);
  if (boss === "alive")
    return (
      <div className="hud-boss">
        <strong>THE DEADLINE</strong>
        <div
          className="hud-bar"
          role="progressbar"
          aria-label="THE DEADLINE health"
          aria-valuenow={hp}
          aria-valuemax={BOSS_HP}
        >
          <span style={{ width: `${(hp / BOSS_HP) * 100}%` }} />
        </div>
        <p>You can't die. This is a portfolio.</p>
      </div>
    );
  const left = DUCKS_TO_BOSS - ducks;
  return (
    <p className="hud-objective">
      {boss === "dead"
        ? "Deadline survived. Look around, the ducks respect you now."
        : ducks === 0
          ? "Shoot a target or an exhibit to open it. Or a duck. We know."
          : `${left} more duck${left === 1 ? "" : "s"} until something notices`}
    </p>
  );
}

function ConsoleFeed() {
  const logs = useGame((s) => s.logs);
  return (
    <ol className="hud-feed">
      {logs.slice(-3).map((l) => (
        <li key={l.id}>
          <LogIcon level={l.level} />
          {l.text}
        </li>
      ))}
    </ol>
  );
}

function Ammo() {
  const ammo = useGame((s) => s.ammo);
  return (
    <button
      className="hud-ammo"
      onClick={reload}
      tabIndex={-1}
      aria-label={`${ammo} of ${MAG} rounds. Reload`}
    >
      <b>{ammo}</b>
      <span>/ {MAG}</span>
    </button>
  );
}

/** Unity developers will feel this one. */
function ReloadDialog() {
  const reloading = useGame((s) => s.reloading);
  const [line, setLine] = useState(reloadLines[0]!);
  useEffect(() => {
    if (reloading) setLine(pick(reloadLines));
  }, [reloading]);
  if (!reloading) return null;
  return (
    <div className="hud-reload" role="status">
      <strong>Hold on...</strong>
      <p>{line}</p>
      <div className="hud-bar">
        <span className="hud-fill" />
      </div>
    </div>
  );
}

export function Toast() {
  const toast = useGame((s) => s.toast);
  if (!toast) return null;
  const a = achievements[toast];
  return (
    <div className="hud-toast" role="status" key={toast}>
      <Trophy aria-hidden />
      <div>
        <strong>{a.name}</strong>
        <span>{a.desc}</span>
      </div>
    </div>
  );
}

function TouchControls() {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const pad = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const r = pad.current!.getBoundingClientRect();
    let x = (e.clientX - r.left - r.width / 2) / (r.width / 2);
    let y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    input.stick = { x, y };
    setKnob({ x, y });
  };
  const end = () => {
    input.stick = { x: 0, y: 0 };
    setKnob({ x: 0, y: 0 });
  };
  useEffect(() => end, []);
  return (
    <>
      <div
        ref={pad}
        className="hud-stick"
        aria-label="Move"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e);
        }}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <i style={{ transform: `translate(${knob.x * 36}px, ${knob.y * 36}px)` }} />
      </div>
      <button className="hud-jump" aria-label="Jump" onPointerDown={() => (input.jump = true)}>
        <ArrowUp aria-hidden />
      </button>
    </>
  );
}

export function Hud() {
  const drag = useGame((s) => s.look === "drag");
  const [coarse] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  return (
    <div className={coarse ? "hud hud-touch" : "hud"}>
      {!drag && <Crosshair />}
      <Stats />
      <Objective />
      <ConsoleFeed />
      <Ammo />
      <ReloadDialog />
      {drag && (
        <button className="hud-pause" onClick={pause} aria-label="Pause">
          <Pause aria-hidden />
        </button>
      )}
      {drag && !coarse && <p className="hud-draghint">Drag to look. Click to shoot.</p>}
      {coarse && <TouchControls />}
    </div>
  );
}
