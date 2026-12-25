import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ExternalLink, Github, Mail, Play, Trophy, X } from "lucide-react";
import * as THREE from "three";
import {
  awards,
  education,
  experience,
  profile,
  projectById,
  projects,
  skills,
  type Project,
  type ProjectId,
} from "@/data/portfolio";
import { playUiClose, playUiOpen } from "./audio";
import { closePanel } from "./controls";
import { DuckModel, type Hat } from "./DuckModel";
import { ExhibitModel } from "./Exhibits";
import { achievementIds, revealAchievement, type AchievementId } from "./jokes";
import { isSection, PANELS } from "./panels";
import { BOSS_HP, DUCKS_TO_BOSS, game, useGame } from "./store";

function Turntable({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.35;
  });
  return <group ref={ref}>{children}</group>;
}

class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Media({ project }: { project: Project }) {
  const [shot, setShot] = useState(project.images ? 0 : -1);
  const [broken, setBroken] = useState<string[]>([]);
  const images = (project.images ?? []).filter((i) => !broken.includes(i.src));
  const image = images[shot];
  return (
    <div className="in-media">
      <div className="in-stage">
        {image ? (
          <img
            src={image.src}
            alt={image.alt}
            onError={() => setBroken((b) => [...b, image.src])}
          />
        ) : (
          <Quiet>
            <Canvas
              dpr={[1, 1.5]}
              camera={{ position: [0, 3.2, 7.6], fov: 38 }}
              onCreated={({ camera }) => camera.lookAt(0, 1.45, 0)}
            >
              <hemisphereLight args={["#ffffff", "#8a93a3", 1.6]} />
              <directionalLight position={[4, 7, 6]} intensity={2.2} />
              <Turntable>
                <ExhibitModel id={project.id} />
              </Turntable>
            </Canvas>
          </Quiet>
        )}
      </div>
      {images.length > 0 && (
        <div className="in-thumbs">
          {images.map((img, i) => (
            <button
              key={img.src}
              aria-pressed={shot === i}
              onClick={() => setShot(i)}
              aria-label={`Show ${img.alt}`}
            >
              <img src={img.src} alt="" loading="lazy" />
            </button>
          ))}
          <button aria-pressed={!image} onClick={() => setShot(-1)}>
            3D
          </button>
        </div>
      )}
    </div>
  );
}

function Projects() {
  const selected = useGame((s) => s.project) ?? projects[0]!.id;
  const seen = useGame((s) => s.seenProjects);
  const project = projectById(selected);
  useEffect(() => {
    const s = game.get();
    if (s.seenProjects.includes(selected)) return;
    const next = [...s.seenProjects, selected];
    game.set({ seenProjects: next });
    if (next.length === projects.length) game.unlock("curator");
  }, [selected]);
  return (
    <div className="in-projects">
      <ul className="in-list" aria-label="All projects">
        {projects.map((p) => (
          <li key={p.id}>
            <button aria-pressed={p.id === selected} onClick={() => game.set({ project: p.id })}>
              <strong>{p.name}</strong>
              <span>{p.category}</span>
              {seen.includes(p.id) && <em aria-label="inspected">✓</em>}
            </button>
          </li>
        ))}
      </ul>
      <article className="in-detail" key={project.id}>
        <Media project={project} />
        <h3>{project.name}</h3>
        <p className="in-sub">{project.category}</p>
        <ul className="in-tags">
          {project.tech.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <ul className="in-points">
          {project.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        {(project.play || project.github) && (
          <div className="in-actions">
            {project.play && (
              <a className="in-btn in-primary" href={project.play} target="_blank" rel="noreferrer">
                <Play aria-hidden /> Play on itch.io
              </a>
            )}
            {project.github && (
              <a className="in-btn" href={project.github} target="_blank" rel="noreferrer">
                <Github aria-hidden /> Source code
              </a>
            )}
          </div>
        )}
        <p className="in-quip">// {project.quip}</p>
      </article>
    </div>
  );
}

type Entry = (typeof experience)[number];

function Entries({ title, items }: { title: string; items: Entry[] }) {
  const open = (id: ProjectId) => game.set({ open: "projects", project: id });
  return (
    <section className="in-section">
      <h3>{title}</h3>
      {items.map((e) => (
        <article key={e.role} className="in-entry">
          <p className="in-when">{e.years}</p>
          <div>
            <h4>{e.role}</h4>
            <p>{e.org}</p>
            <p className="in-sub">{e.place}</p>
            {e.projectIds.map((id) => (
              <div key={id} className="in-nested">
                <strong>{projectById(id).name}</strong>
                <p>{projectById(id).points[0]}</p>
                <button className="in-btn" onClick={() => open(id)}>
                  Open project
                </button>
              </div>
            ))}
          </div>
        </article>
      ))}
    </section>
  );
}

function Experience() {
  return (
    <>
      <Entries title="Experience" items={experience} />
      <Entries title="Education" items={education} />
      <section className="in-section">
        <h3>Awards</h3>
        <ul className="in-awards">
          {awards.map((a) => (
            <li key={a.event + a.year}>
              <strong>{a.award}</strong>
              <span>
                {a.event}, {a.institution}, {a.year}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function Skills() {
  return (
    <>
      <p className="in-lead">No percentage bars. Nobody is 87% C#.</p>
      <dl className="in-skills">
        {skills.map((g) => (
          <div key={g.group}>
            <dt>{g.group}</dt>
            <dd>
              {g.items.map((i) => (
                <span key={i}>{i}</span>
              ))}
            </dd>
          </div>
        ))}
        <div>
          <dt>Spoken Languages</dt>
          <dd>
            {profile.languages.map((l) => (
              <span key={l.name}>
                {l.name} ({l.level.toLowerCase()})
              </span>
            ))}
          </dd>
        </div>
      </dl>
    </>
  );
}

function ContactLinks() {
  return (
    <div className="in-contact">
      <a className="in-btn in-primary" href={`mailto:${profile.email}`}>
        <Mail aria-hidden /> {profile.email}
      </a>
      {profile.socials.map((s) => (
        <a key={s.label} className="in-btn" href={s.href} target="_blank" rel="noreferrer">
          <ExternalLink aria-hidden /> {s.label}: {s.handle}
        </a>
      ))}
    </div>
  );
}

function Contact() {
  return (
    <>
      <p className="in-lead">{profile.summary}</p>
      <p className="in-sub">{profile.location}</p>
      <ContactLinks />
      <p className="in-quip">// Replies faster than a domain reload.</p>
    </>
  );
}

/** Every trophy is a duck. The hat is a small clue about what you did to earn it. */
const TROPHY_HATS: Record<AchievementId, Hat> = {
  duck: "none",
  reader: "headset",
  curator: "tophat",
  gravity: "helmet",
  critic: "tie",
  golden: "tophat",
  shipped: "tie",
  reload: "cone",
};

function Achievements() {
  const unlocked = useGame((s) => s.unlocked);
  const selected = useGame((s) => s.achievement) ?? unlocked[0] ?? achievementIds[0]!;
  const { on, name, desc } = revealAchievement(selected, unlocked);
  return (
    <div className="in-projects">
      <ul className="in-list" aria-label="All achievements">
        {achievementIds.map((id) => {
          const a = revealAchievement(id, unlocked);
          return (
            <li key={id}>
              <button
                aria-pressed={id === selected}
                onClick={() => game.set({ achievement: id })}
                data-locked={!a.on}
              >
                <strong>{a.name}</strong>
                <span>{a.desc}</span>
                {a.on && <em aria-label="unlocked">✓</em>}
              </button>
            </li>
          );
        })}
      </ul>
      <article className="in-detail">
        <div className="in-stage in-trophy" data-locked={!on}>
          <Quiet>
            <Canvas
              dpr={[1, 1.5]}
              camera={{ position: [0, 1.5, 4], fov: 34 }}
              onCreated={({ camera }) => camera.lookAt(0, 0.8, 0)}
            >
              <hemisphereLight args={["#ffffff", "#8a93a3", 1.6]} />
              <directionalLight position={[4, 7, 6]} intensity={2.2} />
              <Turntable>
                <DuckModel
                  hat={on ? TROPHY_HATS[selected] : "none"}
                  color={on && selected === "golden" ? "#ffb300" : "#ffcf24"}
                />
              </Turntable>
            </Canvas>
          </Quiet>
          {!on && <b aria-hidden>?</b>}
        </div>
        <h3>{name}</h3>
        <p className="in-sub">
          {on ? desc : "Still locked. It will explain itself when it happens."}
        </p>
        <p className="in-quip">
          // {unlocked.length} of {achievementIds.length} unlocked
        </p>
      </article>
    </div>
  );
}

function Victory() {
  const shots = useGame((s) => s.shots);
  const ducks = useGame((s) => s.ducks);
  const boss = useGame((s) => s.boss);
  const hp = useGame((s) => s.bossHp);
  const unlocked = useGame((s) => s.unlocked);
  const left = Math.max(DUCKS_TO_BOSS - ducks, 1);
  return (
    <>
      <p className="in-lead">
        {boss === "dead" &&
          `You beat THE DEADLINE in ${shots} shots and debugged ${ducks} ducks. That is more than most sprints manage.`}
        {boss === "alive" &&
          `THE DEADLINE is here, with ${hp} of ${BOSS_HP} health left. Reading this does not slow it down, but it is polite enough to wait.`}
        {boss === "none" &&
          `Nothing has shipped yet. Debug ${left} more duck${left === 1 ? "" : "s"} and THE DEADLINE will come to you.`}
      </p>
      <h3 className="in-h">
        {boss === "dead"
          ? "Loot dropped: one game developer"
          : "Or take the loot early: one game developer"}
      </h3>
      <ContactLinks />
      <h3 className="in-h">
        Achievements {unlocked.length}/{achievementIds.length}
      </h3>
      <ul className="in-achievements">
        {achievementIds.map((id) => {
          const a = revealAchievement(id, unlocked);
          return (
            <li key={id} data-on={a.on}>
              <strong>{a.name}</strong>
              <span>{a.desc}</span>
            </li>
          );
        })}
      </ul>
      <div className="in-actions">
        <button
          className="in-btn"
          onClick={() => game.set({ open: "achievements", achievement: null })}
        >
          <Trophy aria-hidden /> Open achievements
        </button>
      </div>
    </>
  );
}

export function Inspector() {
  const open = useGame((s) => s.open)!;
  const playing = useGame((s) => s.phase === "playing");
  const box = useRef<HTMLDivElement>(null);
  const close = () => {
    playUiClose();
    closePanel();
  };
  const closeRef = useRef(close);
  closeRef.current = close;

  useEffect(() => {
    playUiOpen();
    box.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "KeyE") closeRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!isSection(open)) return;
    const s = game.get();
    if (s.seenSections.includes(open)) return;
    const next = [...s.seenSections, open];
    game.set({ seenSections: next });
    if (next.length === 4) game.unlock("reader");
  }, [open]);

  const shipped = useGame((s) => s.boss === "dead");
  const { color } = PANELS[open];
  const title = open === "victory" && shipped ? "Shipped It" : PANELS[open].title;
  return (
    <div className="in-overlay" onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div
        ref={box}
        className="in-window"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        style={{ ["--sec" as string]: color }}
      >
        <header>
          <h2>{title}</h2>
          <button className="in-btn" onClick={close}>
            {playing ? "Back to the ducks" : "Close"} <kbd>E</kbd>
            <X aria-hidden />
          </button>
        </header>
        <div className="in-body" key={open}>
          {open === "projects" && <Projects />}
          {open === "experience" && <Experience />}
          {open === "skills" && <Skills />}
          {open === "contact" && <Contact />}
          {open === "achievements" && <Achievements />}
          {open === "victory" && <Victory />}
        </div>
      </div>
    </div>
  );
}
