import '@fontsource/vt323/latin.css'
import '@fontsource-variable/ibm-plex-sans/index.css'
import { useGaze } from '../store/gaze.ts'
import { useQuality } from '../store/quality.ts'
import { useSession } from '../store/session.ts'
import '../cv/cv.css'
import { Boot } from './Boot.tsx'
import { Desktop } from './Desktop.tsx'
import { Login } from './Login.tsx'
import './os.css'

/** Interface affichée sur la dalle, en vrai HTML : texte net, sélectionnable, accessible. */
export function ScreenContent({ compact }: { compact: boolean }) {
  const phase = useSession((s) => s.phase)

  const looksAtFrame = useGaze((s) => {
    const target = s.zoomed ?? s.hovered
    // Le sticky note est collé près de la dalle : elle reste nette quand on le lit.
    return target !== null && target !== 'note'
  }) && phase !== 'desktop'
  // Le flou de la 3D n'atteint pas ce HTML : on l'imite quand un cadre est au point.
  const blurred = useQuality((s) => s.lens) && looksAtFrame

  return (
    <div className={`os ${compact ? 'os--compact' : ''} ${blurred ? 'os--blurred' : ''}`}>
      {phase === 'boot' && <Boot />}
      {(phase === 'login' || phase === 'unlocking') && <Login />}
      {phase === 'desktop' && <Desktop compact={compact} />}
      <div className="os-scanlines" aria-hidden="true" />
    </div>
  )
}
