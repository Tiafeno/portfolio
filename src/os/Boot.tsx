import { AUTO_ADVANCE } from '../store/session.ts'

export function Boot() {
  return (
    <div className="boot" role="status">
      <div className="monogram" aria-hidden="true">
        TF
      </div>
      <p>Démarrage…</p>
      <div className="progress" aria-hidden="true">
        <span style={{ animationDuration: `${AUTO_ADVANCE.boot!.after - 300}ms` }} />
      </div>
    </div>
  )
}
