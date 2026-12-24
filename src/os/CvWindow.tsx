import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cv } from '../data/cv.ts'

function Profile() {
  return (
    <>
      <h1>{cv.name}</h1>
      <p className="cv-title">
        {cv.title} · {cv.seniority}
      </p>
      <p className="cv-lead">{cv.summary}</p>
      <h2>Langues</h2>
      <Tags items={cv.languages} />
    </>
  )
}

function Skills() {
  return (
    <>
      <h2>Compétences</h2>
      <Bullets items={cv.skills} />
      {cv.technologies.map((group) => (
        <section key={group.label}>
          <h2>{group.label}</h2>
          <Tags items={group.items} />
        </section>
      ))}
    </>
  )
}

function Experiences() {
  return cv.experiences.map((experience) => (
    <article key={experience.subject}>
      <h2>{experience.role}</h2>
      <p className="cv-meta">
        {experience.duration} · {experience.kind}
      </p>
      <h3>{experience.subject}</h3>
      {experience.context && <p>{experience.context}</p>}
      <Tags items={experience.stack} />
      <Bullets items={experience.tasks} />
    </article>
  ))
}

function Education() {
  return (
    <>
      <h2>Formation</h2>
      <h3>{cv.education.school}</h3>
      <p>{cv.education.detail}</p>
      <h2>Certifications</h2>
      {cv.certifications.map((certification) => (
        <section key={certification.title}>
          <h3>{certification.title}</h3>
          <p className="cv-meta">
            {certification.issuer} · {certification.year}
          </p>
          <Bullets items={certification.topics} />
        </section>
      ))}
    </>
  )
}

function Tags({ items }: { items: string[] }) {
  return (
    <ul className="tags">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="bullets">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

const TABS: { id: string; label: string; content: ReactNode }[] = [
  { id: 'profil', label: 'Profil', content: <Profile /> },
  { id: 'expertises', label: 'Expertises', content: <Skills /> },
  { id: 'experiences', label: 'Expériences', content: <Experiences /> },
  { id: 'formation', label: 'Formation', content: <Education /> },
]

export function CvWindow() {
  const [active, setActive] = useState(0)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const tab = TABS[active]

  function handleKeyDown(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const next = (active + step + TABS.length) % TABS.length
    setActive(next)
    buttons.current[next]?.focus({ preventScroll: true })
  }

  return (
    <section className="window cv-window" aria-label={`CV de ${cv.name}`}>
      <div className="titlebar">
        <span>CV – {cv.name}</span>
      </div>
      <div className="tabs" role="tablist" onKeyDown={handleKeyDown}>
        {TABS.map(({ id, label }, index) => (
          <button
            key={id}
            ref={(element) => {
              buttons.current[index] = element
            }}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={index === active}
            aria-controls="cv-panel"
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
          >
            {label}
          </button>
        ))}
      </div>
      {/* La clé remet le défilement en haut à chaque changement d'onglet */}
      <div
        key={tab.id}
        className="cv-panel"
        role="tabpanel"
        id="cv-panel"
        aria-labelledby={`tab-${tab.id}`}
        tabIndex={0}
      >
        {tab.content}
      </div>
    </section>
  )
}
