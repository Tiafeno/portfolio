import { Component, lazy, Suspense, useSyncExternalStore, type ReactNode } from 'react'
import { CornerLinks } from './CornerLinks.tsx'
import { CvPage } from './cv/CvPage.tsx'
import './cv/styles.css'
import { COPYRIGHT, CV_HASH, cv } from './data/cv.ts'
import { Loader } from './Loader.tsx'
import { hoverFrame, leaveFrames, toggleFrame, useGaze, type FrameName } from './store/gaze.ts'
import { insertFloppy, useFloppy } from './store/floppy.ts'
import { loadScene } from './store/loading.ts'
import { useSession } from './store/session.ts'

const Experience = lazy(() => loadScene(() => import('./scene/Experience.tsx')))

const FRAMES: { name: FrameName; label: string }[] = [
  { name: 'photo', label: `Regarder la photo de ${cv.name}` },
  { name: 'certificate', label: 'Regarder le certificat HarvardX' },
  { name: 'note', label: 'Regarder le papier du mot de passe' },
]

function subscribeToHash(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/** Sans WebGL, ou si la 3D échoue, le CV reste accessible. */
class FallbackToCv extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? <CvPage /> : this.props.children
  }
}

export default function App() {
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash)
  const reading = useSession((s) => s.phase === 'desktop')

  const zoomed = useGaze((s) => s.zoomed)
  const floppyWanted = useFloppy((s) => s.wanted)

  if (hash === CV_HASH) return <CvPage home="#" />

  return (
    <FallbackToCv>
      <main className="stage">
        <h1 className="visually-hidden">
          {cv.name}, {cv.title}
        </h1>
        <p className="visually-hidden">{cv.summary}</p>
        {!reading && (
          <>
            <CornerLinks />
            {/* Équivalents au clavier du clic sur les cadres */}
            {FRAMES.map(({ name, label }) => (
              <button
                key={name}
                type="button"
                className="visually-hidden"
                aria-pressed={zoomed === name}
                onFocus={() => hoverFrame(name)}
                onBlur={leaveFrames}
                onClick={() => toggleFrame(name)}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              className="visually-hidden"
              disabled={floppyWanted}
              onClick={insertFloppy}
            >
              Insérer la disquette des projets
            </button>
          </>
        )}
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
        <Loader />
        <p className="copyright">{COPYRIGHT}</p>
      </main>
    </FallbackToCv>
  )
}
