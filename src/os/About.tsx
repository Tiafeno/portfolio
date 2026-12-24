import { Credits } from '../cv/sections.tsx'
import { COPYRIGHT, cv } from '../data/cv.ts'
import { Dialog } from './Dialog.tsx'

/** Fenêtre « À propos », comme dans le menu pomme du Macintosh. */
export function About({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title="À propos" className="about" onClose={onClose}>
      <div className="about-body cv-doc">
        <p className="about-name">Portfolio de {cv.name}</p>
        <p>{COPYRIGHT}</p>
        <Credits />
        <button type="button" className="os-button" onClick={onClose}>
          OK
        </button>
      </div>
    </Dialog>
  )
}
