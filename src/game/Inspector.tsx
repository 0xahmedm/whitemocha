import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ExternalLink, Github, Mail, Play, X } from "lucide-react";
import * as THREE from "three";
import {
  awards,
  education,
  experience,
  profile,
  projectById,
  projects,
  sections,
  skills,
  type Project,
  type ProjectId,
} from "@/data/portfolio";
import { playUiClose, playUiOpen } from "./audio";
import { closePanel } from "./controls";
import { ExhibitModel } from "./Exhibits";
import { achievements, type AchievementId } from "./jokes";
import { game, useGame } from "./store";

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

function Victory() {
  const shots = useGame((s) => s.shots);
  const ducks = useGame((s) => s.ducks);
  const unlocked = useGame((s) => s.unlocked);
  return (
    <>
      <p className="in-lead">
        You beat THE DEADLINE in {shots} shots and debugged {ducks} ducks. That is more than most
        sprints manage.
      </p>
      <h3 className="in-h">Loot dropped: one game developer</h3>
      <ContactLinks />
      <h3 className="in-h">
        Achievements {unlocked.length}/{Object.keys(achievements).length}
      </h3>
      <ul className="in-achievements">
        {(Object.keys(achievements) as AchievementId[]).map((id) => (
          <li key={id} data-on={unlocked.includes(id)}>
            <strong>{unlocked.includes(id) ? achievements[id].name : "???"}</strong>
            <span>{achievements[id].desc}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

const TITLES = {
  projects: "Projects",
  experience: "Experience",
  skills: "Skills",
  contact: "Contact",
  victory: "Shipped it",
};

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
    if (open === "victory") return;
    const s = game.get();
    if (s.seenSections.includes(open)) return;
    const next = [...s.seenSections, open];
    game.set({ seenSections: next });
    if (next.length === 4) game.unlock("reader");
  }, [open]);

  const color = open === "victory" ? "#ffcf24" : sections[open].color;
  return (
    <div className="in-overlay" onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div
        ref={box}
        className="in-window"
        role="dialog"
        aria-modal="true"
        aria-label={TITLES[open]}
        tabIndex={-1}
        style={{ ["--sec" as string]: color }}
      >
        <header>
          <h2>{TITLES[open]}</h2>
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
          {open === "victory" && <Victory />}
        </div>
      </div>
    </div>
  );
}
