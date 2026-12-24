import '@fontsource/vt323/latin.css'
import '@fontsource-variable/ibm-plex-sans/index.css'
import { useSession } from '../store/session.ts'
import { Boot } from './Boot.tsx'
import { Desktop } from './Desktop.tsx'
import { Login } from './Login.tsx'
import './os.css'

/** Interface affichée sur la dalle, en vrai HTML : texte net, sélectionnable, accessible. */
export function ScreenContent() {
  const phase = useSession((s) => s.phase)

  return (
    <div className="os">
      {phase === 'boot' && <Boot />}
      {(phase === 'login' || phase === 'unlocking') && <Login />}
      {phase === 'desktop' && <Desktop />}
      <div className="os-scanlines" aria-hidden="true" />
    </div>
  )
}
