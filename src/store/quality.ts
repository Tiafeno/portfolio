import { create } from 'zustand'

const FULL_DPR = Math.min(window.devicePixelRatio, 2)

/**
 * Définition réduite. Le mot de passe du sticky note doit rester lisible : une petite fenêtre,
 * qui compte déjà peu de pixels, ne descend pas sous 1.
 */
const reducedDpr = (dpr: number) =>
  Math.min(FULL_DPR, Math.min(window.innerWidth, window.innerHeight) < 600 ? 1 : dpr)

/**
 * Paliers de qualité, du plus beau au plus léger. `lens` : flou de profondeur et ombres de
 * contact. `softLight` : lumière de la pièce étalée sur plusieurs sources, lueur de la dalle.
 * L'interface de l'écran, en HTML, reste nette à tous les paliers.
 */
const LEVELS = [
  { lens: true, softLight: true, dpr: FULL_DPR },
  { lens: false, softLight: true, dpr: FULL_DPR },
  { lens: false, softLight: false, dpr: reducedDpr(1) },
  { lens: false, softLight: false, dpr: reducedDpr(0.8) },
  { lens: false, softLight: false, dpr: reducedDpr(0.65) },
]
const LAST = LEVELS.length - 1

/** En dessous, inutile de descendre palier par palier. */
const VERY_SLOW_FPS = 15

/** On ne remonte jamais : un effet qui va et vient se remarque plus qu'un effet absent. */
export const useQuality = create(() => ({ level: 0, ...LEVELS[0] }))

export function lowerQuality(fps: number) {
  const { level } = useQuality.getState()
  if (level === LAST) return
  const next = fps < VERY_SLOW_FPS ? LAST : level + 1
  useQuality.setState({ level: next, ...LEVELS[next] })
}
