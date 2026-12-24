import { useEffect, useRef, useState, type FormEvent } from 'react'
import { cv } from '../data/cv.ts'
import { isTouch, prefersReducedMotion } from '../lib/media.ts'
import { useFloppy } from '../store/floppy.ts'
import { leaveFrames } from '../store/gaze.ts'
import { useSession } from '../store/session.ts'

const HINT_AFTER = 2

export function Login() {
  const unlocking = useSession((s) => s.phase === 'unlocking')
  const failedAttempts = useSession((s) => s.failedAttempts)
  const floppyInserted = useFloppy((s) => s.inserted)
  const submitPassword = useSession((s) => s.submitPassword)
  const [password, setPassword] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const panel = useRef<HTMLFormElement>(null)

  useEffect(() => {
    // preventScroll : le champ vit dans un élément transformé en 3D.
    // Au doigt, on n'ouvre pas le clavier virtuel sans y être invité.
    if (!isTouch()) input.current?.focus({ preventScroll: true })
  }, [])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (submitPassword(password)) {
      // On a pu taper le mot de passe sans quitter le sticky note des yeux.
      leaveFrames()
      return
    }
    setPassword('')
    input.current?.focus({ preventScroll: true })
    if (!prefersReducedMotion()) {
      panel.current?.animate(
        { translate: ['0', '-14px', '12px', '-8px', '5px', '0'] },
        { duration: 380, easing: 'ease-out' },
      )
    }
  }

  return (
    <div className="login">
      <form ref={panel} className="window login-panel" onSubmit={handleSubmit}>
        <div className="titlebar">
          <span>Ouverture de session</span>
        </div>
        <div className="login-body">
          <div className="monogram" aria-hidden="true">
            TF
          </div>
          <p className="login-name">{cv.name}</p>
          {unlocking ? (
            <p className="login-welcome" role="status">
              Bienvenue !
            </p>
          ) : (
            <>
              <label htmlFor="password">Mot de passe</label>
              <div className="login-row">
                <input
                  ref={input}
                  id="password"
                  type="password"
                  autoComplete="off"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  aria-describedby="login-message"
                />
                <button type="submit">Entrer</button>
              </div>
              <p id="login-message" className="login-message" role="alert">
                {failedAttempts >= HINT_AFTER
                  ? 'Indice : lisez le papier jaune'
                  : failedAttempts > 0
                    ? 'Mot de passe incorrect.'
                    : floppyInserted && 'Disquette « Projets » insérée'}
              </p>
            </>
          )}
        </div>
      </form>
    </div>
  )
}
