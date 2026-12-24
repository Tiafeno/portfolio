import { cv, MODEL_CREDIT } from '../data/cv.ts'

export function Profile() {
  return (
    <>
      <h1>{cv.name}</h1>
      <p className="cv-title">
        {cv.title} · {cv.seniority}
      </p>
      <p className="cv-lead">{cv.summary}</p>
      <h2>Contact</h2>
      <ContactLinks />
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

export function Education() {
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

function ContactLinks() {
  const { email, phone, phoneLabel } = cv.contact
  return (
    <ul className="contact">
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
