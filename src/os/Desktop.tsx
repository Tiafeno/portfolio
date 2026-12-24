import { useEffect, useRef, useState } from 'react'
import { ejectFloppy } from '../store/floppy.ts'
import { useSession } from '../store/session.ts'
import { CV_HASH, CV_PDF } from '../data/cv.ts'
import { About } from './About.tsx'
import { CvWindow } from './CvWindow.tsx'
import { ProjectWindow } from './ProjectWindow.tsx'

export function Desktop() {
  const logout = useSession((s) => s.logout)
  /** Fenêtre ouverte par-dessus le CV : « À propos », ou le projet de ce rang. */
  const [dialog, setDialog] = useState<'about' | number | null>(null)
  const isOpen = dialog !== null
  const opener = useRef<Element>(null)

  function open(next: 'about' | number) {
    opener.current = document.activeElement
    setDialog(next)
  }
  const close = () => setDialog(null)

  // Après la fermeture seulement : tant qu'une fenêtre est ouverte, le CV refuse le focus.
  useEffect(() => {
    if (!isOpen && opener.current instanceof HTMLElement)
      opener.current.focus({ preventScroll: true })
  }, [isOpen])

  return (
    <div className="desktop">
      <div className="menubar">
        <strong>TF</strong>
        <a href={CV_PDF} download>
          Télécharger
        </a>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={dialog === 'about'}
          onClick={() => (dialog === 'about' ? close() : open('about'))}
        >
          À propos
        </button>
        <a className="menubar-end" href={CV_HASH} title="Plein écran" aria-label="Plein écran">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M1 6V1h5M10 1h5v5M15 10v5h-5M6 15H1v-5" />
          </svg>
        </a>
        <button
          type="button"
          onClick={() => {
            ejectFloppy()
            logout()
          }}
        >
          Déconnexion
        </button>
      </div>
      <div className="workspace">
        <div className="workspace-cv" inert={isOpen}>
          <CvWindow onOpenProject={open} />
        </div>
        {dialog === 'about' && <About onClose={close} />}
        {typeof dialog === 'number' && (
          <ProjectWindow index={dialog} onSelect={setDialog} onClose={close} />
        )}
      </div>
    </div>
  )
}
