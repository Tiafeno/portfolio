import { cv, MODEL_CREDIT, PORTRAIT } from '../data/cv.ts'
import { projects } from '../data/projects.ts'

export function Profile() {
  return (
    <>
      <header className="cv-hero">
        <img src={PORTRAIT} alt={`Portrait de ${cv.name}, ${cv.title.toLowerCase()}`} width={144} height={144} />
        <div>
          <h1>{cv.name}</h1>
          <p className="cv-title">
            {cv.title} · {cv.seniority}
          </p>
          <p className="cv-lead">{cv.tagline}</p>
        </div>
      </header>
      <ContactLinks />
      <Tags items={cv.highlights} strong />
      <h2>Profil</h2>
      <p>{cv.summary}</p>
      <h2>Langues</h2>
      <Tags items={cv.languages} />
    </>
  )
}

export function Skills() {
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

export function Experiences() {
  return cv.experiences.map((experience) => (
    <article key={`${experience.role} ${experience.period}`}>
      <h2>{experience.role}</h2>
      <p className="cv-meta">
        {[experience.company, experience.period, experience.kind].filter(Boolean).join(' · ')}
      </p>
      {experience.subject && <h3>{experience.subject}</h3>}
      {experience.context && <p>{experience.context}</p>}
      {experience.stack.length > 0 && <Tags items={experience.stack} />}
      {experience.tasks.length > 0 && <Bullets items={experience.tasks} />}
    </article>
  ))
}

/** Liste des projets pour la version simple ; l'ordinateur les montre en icônes. */
export function Projects() {
  return (
    <>
      <h2>Projets</h2>
      {projects.map(({ name, client, period, description, stack, repository, url }) => (
        <section key={name} className="cv-project">
          <h3>{repository || url ? <a href={repository ?? url}>{name}</a> : name}</h3>
          <p className="cv-meta">
            {client} · {period}
          </p>
          <p>{description}</p>
          <Tags items={stack} />
        </section>
      ))}
    </>
  )
}

export function Education() {
  return (
    <>
      <h2>Formation</h2>
      {cv.education.map(({ school, detail }) => (
        <section key={school}>
          <h3>{school}</h3>
          <p>{detail}</p>
        </section>
      ))}
      <h2>Certifications</h2>
      {cv.certifications.map((certification) => (
        <section key={certification.title}>
          <h3>{certification.title}</h3>
          <p className="cv-meta">
            {[certification.issuer, certification.year].filter(Boolean).join(' · ')}
          </p>
          {certification.topics.length > 0 && <Bullets items={certification.topics} />}
        </section>
      ))}
    </>
  )
}

function ContactLinks() {
  const { email, phone, phoneLabel } = cv.contact
  return (
    <ul className="contact">
      <li>
        <a className="cv-button" href={`mailto:${email}`}>
          M’écrire
        </a>
      </li>
      <li>
        <a href={`mailto:${email}`}>{email}</a>
      </li>
      <li>
        <a href={`tel:${phone}`}>{phoneLabel}</a>
      </li>
    </ul>
  )
}

export function Credits() {
  const { title, author, source, license, licenseUrl } = MODEL_CREDIT
  return (
    <p className="credits">
      Modèle 3D : <a href={source}>« {title} »</a> par {author}, adapté, licence{' '}
      <a href={licenseUrl}>{license}</a>.
    </p>
  )
}

function Tags({ items, strong = false }: { items: string[]; strong?: boolean }) {
  return (
    <ul className={strong ? 'tags tags--strong' : 'tags'}>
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
