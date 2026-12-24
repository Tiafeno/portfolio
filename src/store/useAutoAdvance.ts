import { useEffect } from 'react'
import { AUTO_ADVANCE, useSession } from './session.ts'

/** Fait défiler les phases minutées (allumage, démarrage, déverrouillage). */
export function useAutoAdvance() {
  const phase = useSession((s) => s.phase)
  const advance = useSession((s) => s.advance)

  useEffect(() => {
    const step = AUTO_ADVANCE[phase]
    if (!step) return
    const timer = setTimeout(advance, step.after)
    return () => clearTimeout(timer)
  }, [phase, advance])
}
