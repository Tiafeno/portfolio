import { CV_PDF } from '../data/cv.ts'
import { Credits, Education, Experiences, Profile, Projects, Skills } from './sections.tsx'

/**
 * CV en page classique : rapide, lisible sur téléphone et par les lecteurs d'écran.
 * `home` est l'adresse de la version 3D, absente si elle ne fonctionne pas.
 */
export function CvPage({ home }: { home?: string }) {
  return (
    <div className="page">
      <nav aria-label="Actions">
        {home && <a href={home}>Voir la version 3D</a>}
        <a href={CV_PDF} download>
          Télécharger le PDF
        </a>
      </nav>
      <main className="cv-doc">
        <Profile />
        <section>
          <Skills />
        </section>
        <section>
          <Experiences />
        </section>
        <section>
          <Projects />
        </section>
        <section>
          <Education />
        </section>
      </main>
      <footer className="cv-doc">{home && <Credits />}</footer>
    </div>
  )
}
