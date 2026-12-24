import '@fontsource/vt323/latin.css'
import '@fontsource-variable/ibm-plex-sans/index.css'
import { useSession } from '../store/session.ts'
import '../cv/cv.css'
import { Boot } from './Boot.tsx'
import { Desktop } from './Desktop.tsx'
import { Login } from './Login.tsx'
import './os.css'

/** Interface affichée sur la dalle, en vrai HTML : texte net, sélectionnable, accessible. */
export function ScreenContent({ compact }: { compact: boolean }) {
  const phase = useSession((s) => s.phase)

  return (
    <div className={compact ? 'os os--compact' : 'os'}>
      {phase === 'boot' && <Boot />}
      {(phase === 'login' || phase === 'unlocking') && <Login />}
      {phase === 'desktop' && <Desktop compact={compact} />}
      <div className="os-scanlines" aria-hidden="true" />
    </div>
  )
}
