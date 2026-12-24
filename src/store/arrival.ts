import { MathUtils } from 'three'
import { prefersReducedMotion } from '../lib/media.ts'
import { useSession } from './session.ts'

/** Instant où la lampe s'allume, en secondes : l'écran de chargement a fini de s'effacer. */
const LAMP_ON = 0.9
/** Durée de l'avancée de la caméra, en secondes. */
const APPROACH = 3.8
/** Clarté de la pièce avant l'allumage. */
const DUSK = 0.22

/** Le temps ne revient jamais à zéro : l'arrivée ne se joue qu'une fois par visite. */
let time = 0

/**
 * Arrivée dans la pièce, lue à chaque image. `lamp` et `room` : part de la lumière, de 0 à 1.
 * `distance` : recul restant de la caméra, de 1 à 0.
 */
export const arrival = { lamp: 0, room: DUSK, distance: 1 }

/** L'ampoule prend, faiblit un instant, puis chauffe. */
function lampAt(seconds: number) {
  if (seconds >= 1.1) return 1
  if (seconds < 0) return 0
  if (seconds < 0.08) return 0.55
  if (seconds < 0.17) return 0.15
  return MathUtils.lerp(0.4, 1, MathUtils.smoothstep(seconds, 0.17, 1.1))
}

export function advanceArrival(delta: number) {
  if (arrival.lamp === 1 && arrival.distance === 0) return
  const { phase } = useSession.getState()
  // Sur une machine très lente, l'arrivée ne doit pas laisser la connexion dans le noir.
  const skip = prefersReducedMotion() || (phase !== 'off' && phase !== 'boot')
  // Borné : une saccade au démarrage ne doit pas faire sauter la scène.
  time = skip ? Infinity : time + Math.min(delta, 0.25)
  arrival.lamp = lampAt(time - LAMP_ON)
  arrival.room = MathUtils.lerp(DUSK, 1, arrival.lamp)
  arrival.distance = (1 - Math.min(time / APPROACH, 1)) ** 3
}
