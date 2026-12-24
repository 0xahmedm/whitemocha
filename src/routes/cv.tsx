import { createFileRoute } from "@tanstack/react-router";
import { awards, education, experience, profile, projects, skills } from "@/data/portfolio";

export const Route = createFileRoute("/cv")({
  head: () => ({ meta: [{ title: "CV: Ahmed Mahmoud, Game Developer" }] }),
  component: CvPage,
});

function CvPage() {
  return (
    <div className="cv">
      <main className="cv-page">
        <header>
          <h1>{profile.name}</h1>
          <p className="cv-role">{profile.title}</p>
          <p className="cv-summary">{profile.summary}</p>
          <div className="cv-links">
            <span>{profile.location}</span>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            {profile.socials.map((s) => (
              <a key={s.label} href={s.href}>
                {s.label}
              </a>
            ))}
          </div>
          <a className="cv-game" href={import.meta.env.BASE_URL}>
            Play this CV instead (contains ducks)
          </a>
        </header>

        {[
          { title: "Experience", items: experience },
          { title: "Education", items: education },
        ].map(({ title, items }) => (
          <section key={title}>
            <h2>{title}</h2>
            {items.map((e) => (
              <article className="cv-item" key={e.role}>
                <p className="cv-meta">{e.years}</p>
                <div>
                  <h3>{e.role}</h3>
                  <p>{e.org}</p>
                  <p className="cv-meta">{e.place}</p>
                </div>
              </article>
            ))}
          </section>
        ))}

        <section>
          <h2>Projects</h2>
          {projects.map((p) => (
            <article className="cv-item" key={p.id}>
              <p className="cv-meta">{p.tech.join(", ")}</p>
              <div>
                <h3>{p.name}</h3>
                <p className="cv-meta">{p.category}</p>
                <ul>
                  {p.points.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                {(p.play || p.github) && (
                  <p className="cv-links" style={{ marginTop: 6 }}>
                    {p.play && <a href={p.play}>Play on itch.io</a>}
                    {p.github && <a href={p.github}>Source code</a>}
                  </p>
                )}
              </div>
            </article>
          ))}
        </section>

        <section>
          <h2>Skills</h2>
          {skills.map((g) => (
            <div className="cv-item" key={g.group} style={{ paddingTop: 10 }}>
              <p className="cv-meta">{g.group}</p>
              <p>{g.items.join(", ")}</p>
            </div>
          ))}
          <div className="cv-item" style={{ paddingTop: 10 }}>
            <p className="cv-meta">Spoken Languages</p>
            <p>{profile.languages.map((l) => `${l.name} (${l.level.toLowerCase()})`).join(", ")}</p>
          </div>
        </section>

        <section>
          <h2>Awards</h2>
          {awards.map((a) => (
            <div className="cv-item" key={a.event + a.year} style={{ paddingTop: 10 }}>
              <p className="cv-meta">{a.year}</p>
              <p>
                <strong>{a.award}</strong>, {a.event}, {a.institution}
              </p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
