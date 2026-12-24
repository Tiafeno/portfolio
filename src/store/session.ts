import { create } from 'zustand'
import { PASSWORD } from '../config.ts'

export type Phase = 'off' | 'boot' | 'login' | 'unlocking' | 'desktop'

/** Phases qui s'enchaînent seules, avec leur durée en millisecondes. */
export const AUTO_ADVANCE: Partial<Record<Phase, { next: Phase; after: number }>> = {
  // Le temps que la lampe s'allume et que la caméra s'approche.
  off: { next: 'boot', after: 2400 },
  boot: { next: 'login', after: 3200 },
  unlocking: { next: 'desktop', after: 1400 },
}

type Session = {
  phase: Phase
  failedAttempts: number
  /** Passe à la phase suivante, si la phase courante s'enchaîne seule. */
  advance: () => void
  /** Renvoie `true` si le mot de passe est accepté. */
  submitPassword: (value: string) => boolean
  /** Revient à l'écran de connexion. */
  logout: () => void
}

export const useSession = create<Session>()((set, get) => ({
  phase: 'off',
  failedAttempts: 0,
  advance: () => {
    const step = AUTO_ADVANCE[get().phase]
    if (step) set({ phase: step.next })
  },
  submitPassword: (value) => {
    if (get().phase !== 'login') return false
    if (value.trim().toLowerCase() !== PASSWORD.toLowerCase()) {
      set({ failedAttempts: get().failedAttempts + 1 })
      return false
    }
    set({ phase: 'unlocking', failedAttempts: 0 })
    return true
  },
  logout: () => {
    if (get().phase === 'desktop') set({ phase: 'login' })
  },
}))
