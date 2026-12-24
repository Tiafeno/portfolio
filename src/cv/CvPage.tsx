import '@fontsource/vt323/latin.css'
import '@fontsource-variable/ibm-plex-sans/index.css'
import { CV_PDF } from '../data/cv.ts'
import { Credits, Education, Experiences, Profile, Projects, Skills } from './sections.tsx'
import './cv.css'
import './page.css'

/** CV en page classique : rapide, lisible sur téléphone et par les lecteurs d'écran. */
export function CvPage({ standalone = false }: { standalone?: boolean }) {
  return (
    <div className="page">
      <nav aria-label="Actions">
        {!standalone && <a href="#">Voir la version 3D</a>}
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
      <footer className="cv-doc">{!standalone && <Credits />}</footer>
    </div>
  )
}
