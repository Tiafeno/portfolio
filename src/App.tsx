import { Component, lazy, Suspense, useSyncExternalStore, type ReactNode } from 'react'
import { CvPage } from './cv/CvPage.tsx'
import { CV_HASH, cv } from './data/cv.ts'
import { hoverFrame, leaveFrames, toggleFrame, useGaze, type FrameName } from './store/gaze.ts'
import { useSession } from './store/session.ts'

const Experience = lazy(() => import('./scene/Experience.tsx'))

const FRAMES: { name: FrameName; label: string }[] = [
  { name: 'photo', label: `Regarder la photo de ${cv.name}` },
  { name: 'certificate', label: 'Regarder le certificat HarvardX' },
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
    return this.state.failed ? <CvPage standalone /> : this.props.children
  }
}

export default function App() {
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash)
  const reading = useSession((s) => s.phase === 'desktop')

  const zoomed = useGaze((s) => s.zoomed)

  if (hash === CV_HASH) return <CvPage />

  return (
    <FallbackToCv>
      <main className="stage">
        <h1 className="visually-hidden">
          {cv.name}, {cv.title}
        </h1>
        {!reading && (
          <>
            <a className="skip-intro" href={CV_HASH}>
              Voir le CV sans l’intro
            </a>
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
          </>
        )}
        <Suspense
          fallback={
            <p className="loading" role="status">
              Chargement…
            </p>
          }
        >
          <Experience />
        </Suspense>
      </main>
    </FallbackToCv>
  )
}
