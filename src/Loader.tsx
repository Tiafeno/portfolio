import { useEffect, useState, type CSSProperties } from 'react'
import { CV_HASH, cv } from './data/cv.ts'
import { loadingStep, percentLoaded, useLoading } from './store/loading.ts'

/** Au-delà, on propose de lire le CV sans attendre la 3D. */
const SLOW_AFTER = 6000
/** Un peu plus que le fondu de `.loader--done`. */
const FADE = 900

/**
 * Écran de chargement : la pièce s'éclaire à mesure que les fichiers arrivent.
 * Son début est recopié dans index.html, pour s'afficher avant même l'arrivée du code.
 */
export function Loader() {
  const percent = useLoading(percentLoaded)
  const step = useLoading(loadingStep)
  const done = useLoading((s) => s.sceneReady)
  const [slow, setSlow] = useState(false)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    const timer = setTimeout(done ? setGone : setSlow, done ? FADE : SLOW_AFTER, true)
    return () => clearTimeout(timer)
  }, [done])

  if (gone) return null

  return (
    <div
      className={done ? 'loader loader--done' : 'loader'}
      style={{ '--loaded': percent / 100 } as CSSProperties}
    >
      <div className="loader-mac" aria-hidden="true">
        <div className="loader-screen">{percent}%</div>
        <div className="loader-slot" />
      </div>
      <p className="loader-name">{cv.name}</p>
      <div
        className="loader-bar"
        role="progressbar"
        aria-label="Chargement de la scène"
        aria-valuenow={percent}
      >
        <span />
      </div>
      <p className="loader-step" role="status">
        {step}…
      </p>
      <p className="loader-slow" role="status">
        {slow && !done && (
          <>
            La connexion semble lente. <a href={CV_HASH}>Lire le CV sans attendre</a>
          </>
        )}
      </p>
    </div>
  )
}
