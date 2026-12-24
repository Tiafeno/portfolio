import { useSession } from '../store/session.ts'
import { CV_PDF } from '../data/cv.ts'
import { CvWindow } from './CvWindow.tsx'

export function Desktop() {
  const logout = useSession((s) => s.logout)

  return (
    <div className="desktop">
      <div className="menubar">
        <strong>TF</strong>
        <a href={CV_PDF} download>
          Télécharger le PDF
        </a>
        <button type="button" onClick={logout}>
          Fermer la session
        </button>
      </div>
      <CvWindow />
    </div>
  )
}
