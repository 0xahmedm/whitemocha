import { useState, type ReactNode } from "react";
import {
  Box,
  ChevronDown,
  CircleAlert,
  Folder,
  Info,
  Lock,
  Pause,
  Play,
  TriangleAlert,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { education, profile, projects, sectionIds } from "@/data/portfolio";
import { setMuted } from "./audio";
import { isTouch, openPanel, play } from "./controls";
import { achievementIds, revealAchievement } from "./jokes";
import { PANELS, type OpenPanel } from "./panels";
import { game, useGame, type LogLevel } from "./store";

const ICONS = { log: Info, warn: TriangleAlert, error: CircleAlert };

export function LogIcon({ level }: { level: LogLevel }) {
  const Icon = ICONS[level];
  return <Icon className={`ed-log-icon ed-log-${level}`} aria-hidden />;
}

export function MuteButton() {
  const muted = useGame((s) => s.muted);
  return (
    <button
      className="ed-tool"
      aria-pressed={muted}
      onClick={() => {
        setMuted(!muted);
        game.set({ muted: !muted });
      }}
    >
      {muted ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
      {muted ? "Quacks off" : "Quacks on"}
    </button>
  );
}

/** A hierarchy folder. The name opens its window; with children, the arrow folds them out. */
function FolderRow({
  id,
  count,
  startOpen = false,
  children,
}: {
  id: OpenPanel;
  count?: string;
  startOpen?: boolean;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(startOpen);
  const { title, color } = PANELS[id];
  return (
    <li>
      <div className="ed-row">
        {children ? (
          <button
            className="ed-fold"
            aria-expanded={open}
            aria-label={`Toggle ${title.toLowerCase()} list`}
            onClick={() => setOpen(!open)}
          >
            <ChevronDown className={open ? "" : "-rotate-90"} aria-hidden />
          </button>
        ) : (
          <span className="ed-fold" />
        )}
        <button
          className="ed-node"
          onClick={() => openPanel({ open: id, project: null, achievement: null })}
        >
          <Folder style={{ color }} aria-hidden />
          {title}
          {count && <span className="ed-count">{count}</span>}
        </button>
      </div>
      {children && open && <ul>{children}</ul>}
    </li>
  );
}

function Hierarchy() {
  const unlocked = useGame((s) => s.unlocked);
  return (
    <aside className="ed-pane ed-hierarchy" aria-label="Hierarchy">
      <h2 className="ed-tab">Hierarchy</h2>
      <ul className="ed-tree">
        <li className="ed-scene">SampleScene*</li>
        {sectionIds.map((id) =>
          id === "projects" ? (
            <FolderRow key={id} id={id} startOpen>
              {projects.map((p) => (
                <li key={p.id}>
                  <button
                    className="ed-node ed-child"
                    onClick={() => openPanel({ open: "projects", project: p.id })}
                  >
                    <Box aria-hidden />
                    {p.name}
                  </button>
                </li>
              ))}
            </FolderRow>
          ) : (
            <FolderRow key={id} id={id} />
          ),
        )}
        <FolderRow id="achievements" count={`${unlocked.length}/${achievementIds.length}`}>
          {achievementIds.map((id) => {
            const { on, name } = revealAchievement(id, unlocked);
            return (
              <li key={id}>
                <button
                  className="ed-node ed-child"
                  data-locked={!on}
                  aria-label={on ? name : "Locked achievement"}
                  onClick={() => openPanel({ open: "achievements", achievement: id })}
                >
                  {on ? <Trophy aria-hidden /> : <Lock aria-hidden />}
                  {name}
                </button>
              </li>
            );
          })}
        </FolderRow>
        <FolderRow id="victory" />
        <li className="ed-inert">Duck (Clone)</li>
        <li className="ed-inert">Duck (Clone) (1)</li>
        <li className="ed-inert">Duck (Clone) (Clone)</li>
      </ul>
    </aside>
  );
}

function Fields({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="ed-fields">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function ProfileInspector() {
  return (
    <aside className="ed-pane ed-inspector" aria-label="Inspector">
      <h2 className="ed-tab">Inspector</h2>
      <div className="ed-head">
        <Box aria-hidden />
        <div>
          <strong>{profile.name}</strong>
          <span>Tag: {profile.title}</span>
        </div>
      </div>
      <section>
        <h3>Transform</h3>
        <Fields
          rows={[
            ["Position", "New Cairo, Egypt"],
            ["Rotation", "0, 0, 0 (stands upright)"],
            ["Scale", "Junior, scaling up"],
          ]}
        />
      </section>
      <section>
        <h3>Game Developer (Script)</h3>
        <Fields
          rows={[
            ["Engines", "Unity, Unreal Engine"],
            ["Languages", "C#, C++, Python, Java"],
            ["Trained At", "ITI, Game Programming"],
            ["Degree", `Computer Science, ${education[0]!.org}`],
            ["Bugs", "Yes, but documented"],
          ]}
        />
      </section>
      <section>
        <h3>Contact (Script)</h3>
        <div className="ed-links">
          <a href={`mailto:${profile.email}`}>Email</a>
          {profile.socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
              {s.label}
            </a>
          ))}
        </div>
      </section>
    </aside>
  );
}

function Console() {
  const logs = useGame((s) => s.logs);
  return (
    <section className="ed-pane ed-console" aria-label="Console">
      <h2 className="ed-tab">Console</h2>
      <ol>
        {[...logs].reverse().map((l) => (
          <li key={l.id}>
            <LogIcon level={l.level} />
            {l.text}
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The start and pause screen: a parody game editor wrapped around the live level. */
export function Editor() {
  const paused = useGame((s) => s.phase === "paused");
  const touch = isTouch();
  return (
    <div className="ed-shell">
      <header className="ed-title">WhiteMocha - SampleScene* - Hireable 2026.3 LTS</header>
      <nav className="ed-toolbar" aria-label="Toolbar">
        <MuteButton />
        <div className="ed-transport">
          <button className="ed-tool" onClick={play} aria-label={paused ? "Resume" : "Play"}>
            <Play aria-hidden />
          </button>
          <span className="ed-tool" data-on={paused} aria-hidden>
            <Pause />
          </span>
        </div>
        <a className="ed-tool" href={`${import.meta.env.BASE_URL}cv`}>
          Plain CV, no ducks
        </a>
      </nav>
      <Hierarchy />
      <main className="ed-view">
        <div className="ed-hero">
          <h1>{profile.name}</h1>
          <p>
            {paused
              ? "Paused. The ducks are waiting politely."
              : "Game developer. This is my portfolio. It has a duck problem."}
          </p>
          <button className="ed-play" onClick={play}>
            <Play aria-hidden />
            {paused ? "Resume" : "Play"}
          </button>
          <p className="ed-keys">
            {touch ? (
              "Left thumb moves, right thumb looks, tap anything to shoot it"
            ) : (
              <>
                <kbd>WASD</kbd> move <kbd>Mouse</kbd> aim and shoot <kbd>Space</kbd> jump{" "}
                <kbd>R</kbd> reload <kbd>Esc</kbd> pause
              </>
            )}
          </p>
        </div>
      </main>
      <ProfileInspector />
      <Console />
    </div>
  );
}
