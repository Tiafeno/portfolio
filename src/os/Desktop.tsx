import { useSession } from '../store/session.ts'
import { CV_HASH, CV_PDF } from '../data/cv.ts'
import { CvWindow } from './CvWindow.tsx'

export function Desktop({ compact }: { compact: boolean }) {
  const logout = useSession((s) => s.logout)

  return (
    <div className="desktop">
      <div className="menubar">
        <strong>TF</strong>
        <a href={CV_PDF} download>
          {compact ? 'PDF' : 'Télécharger le PDF'}
        </a>
        <a href={CV_HASH}>Plein écran</a>
        <button type="button" onClick={logout}>
          {compact ? 'Quitter' : 'Fermer la session'}
        </button>
      </div>
      <CvWindow />
    </div>
  )
}
